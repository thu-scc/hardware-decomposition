// One camera and one scene for the whole room. Draw only on a change, or
// while the operator is moving. The application owns the assembly clock.
const normalFov = 32;
const camera = new mn(normalFov, 1, 1, 20000);
// A single shot can include a plug a few mm away and printed labels
// several metres behind it. Preserve depth resolution across that range.
const renderer = new Ug({ canvas, antialias: true, alpha: true, stencil: true, logarithmicDepthBuffer: true, powerPreference: 'high-performance' });
renderer.setClearColor(0, 0);
renderer.toneMapping = Ic;
renderer.toneMappingExposure = .99;
const hdr = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
if (hdr) scene.environment = G_(renderer);
scene.environmentIntensity = .87;
for (const [colour, strength, x, y, z] of [[0xfffbf1, 2.35, -.5, 1, .58], [0xd3e8ff, 1.52, .5, .62, -1], [0xeaf5ff, .94, 1, .28, .82]]) {
  const light = new Ro(colour, strength);
  light.position.set(x, y, z);
  scene.add(light);
}
scene.add(new Yf(0xf4f8ff, 0xb9c4d2, hdr ? .68 : 2.5));
const orbit = new Fg(camera, canvas);
orbit.rotateSpeed = .67;
orbit.zoomSpeed = 1.25;
orbit.zoomToCursor = false;
orbit.minDistance = 1;
orbit.maxDistance = 11200;
orbit.touches.TWO = Ti.DOLLY_PAN;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const input = new AbortController(), signal = input.signal;
const keys = new Set(), ray = new jf(), ndc = new it();
let focusId = null, hovered = null, highlightId = null, pointer, flight, frame = 0, clock = 0;
let width = 1, height = 1, disposed = false, dirty = true, dirtyPick = true;
let currentView = 'iso', pickQueue = null;
const cameraVector = (yaw, tilt) => new I().setFromSphericalCoords(1, Math.PI / 2 - tilt, yaw);
const serverCentre = () => chassis.position.clone().add(new I(0, 89, 0));
function mark() {
  dirty = true;
  if (!disposed && !frame) frame = requestAnimationFrame(tick);
}
function tick(now) {
  frame = 0;
  if (disposed) return;
  const dt = Kg((now - clock) * .001 || 1 / 60, 0, .05);
  clock = now;
  if (flight) {
    const { start, end, time, duration, arc, crest } = flight;
    const t = Ze((now - time) / duration, 0, 1);
    camera.fov = fs(start.fov, end.fov, t);
    let pan = t, distance = fs(start.d, end.d, t);
    // Pull back during long transfers between close-ups. This keeps the
    // apparent travel speed bounded as the camera approaches a tiny socket.
    if (arc > .18) {
      const a = Math.sinh((1 - t) * arc) / start.d, b = Math.sinh(t * arc) / end.d;
      pan = b / (a + b);
      distance = Math.sinh(arc) / (a + b);
    }
    orbit.target.copy(start.c).lerp(end.c, pan);
    let tilt = fs(start.tilt, end.tilt, t);
    if (crest && tilt < crest) {
      // Opposite screw faces share a work area, but a low orbit from one
      // to the other can run through a neighbouring tray or the sidewall.
      tilt = fs(tilt, crest, Math.sin(Math.PI * t) ** 2);
    } else if (arc && tilt < on(30)) {
      // Cross the aisle above the mat, even when looking up at either end.
      const rise = Ze(start.c.distanceTo(end.c), 300, 870) * Math.sin(Math.PI * t) ** 2;
      tilt = fs(tilt, on(30), rise);
    }
    const direction = cameraVector(fs(start.yaw, end.yaw, t), tilt);
    camera.position.copy(orbit.target).addScaledVector(direction, distance);
    if (flight.path) flight.path(camera.position, t);
    if (t >= 1) flight = null;
    orbit.update();
    dirty = true;
  }
  if (keys.size) moveEye(now, dt);
  if (dirty) {
    dirty = false;
    camera.near = Kg(camera.position.distanceTo(orbit.target) * .0025, .12, 7);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    updateCutaway(dt);
    renderer.render(scene, camera);
    projectGuide();
    canvas.dispatchEvent(new Event('racklab-view'));
  }
  if (pickQueue && !pointer) {
    const { x, y } = pickQueue;
    pickQueue = null;
    const id = pick(x, y);
    canvas.style.cursor = id ? 'pointer' : 'grab';
    hovered = id;
    hover?.(id, x, y);
  }
  if (flight || keys.size || dirty) mark();
}
// Straight orbit interpolation can pass through the occupied U above
// the service bay. Route the eye through the open bay or around a post;
// the point of interest keeps moving continuously along the original pan.
function rackPassage(from, to, start, end) {
  const inBay = p => Math.abs(p.x) < 231 && p.y > 0 && p.y < 180 && p.z > -430 && p.z < 390;
  const post = id => /^outer-[12]\/front$/.test(id);
  const rear = p => p.z < -550 && Math.abs(p.x) < 230 && p.y > 0 && p.y < 250;
  if ((rear(from) && to.z > 530) || (rear(to) && from.z > 530)) {
    // Round the outside of the rack before approaching its opposite face.
    const entering = rear(to), front = entering ? from : to, back = entering ? to : from;
    const side = Math.sign(Math.abs(front.x) > 300 ? front.x : back.x) || 1;
    return (eye, t) => {
      const u = entering ? t : 1 - t;
      eye.x = fs(fs(front.x, side * 890, Ze(u, 0, .33)), back.x, Ze(u, .5, .9));
      eye.y = fs(front.y, back.y, u);
      eye.z = fs(fs(front.z, -1070, Ze(u, .24, .725)), back.z, Ze(u, .78, 1));
    };
  }
  const transfer = (mouth, bench) => mouth.z > 860 && Math.abs(mouth.x) < 300 && bench.x > 1000 && bench.z < 80;
  if (chassis.position.x > 300 && (transfer(from, to) || transfer(to, from))) {
    return (eye, t) => {
      const lift = Math.sin(Math.PI * t) ** 2;
      eye.copy(from).lerp(to, t);
      eye.z += 430 * lift;
      eye.y += 610 * lift;
    };
  }
  const a = inBay(from), b = inBay(to);
  const empty = chassis.position.x > 300;
  // With the server on the mat there is a clear path down the centre
  // aisle of its vacant bay. Do not arc out across the rear cable ducts.
  if ((a && b) || (empty && ((a && rear(to)) || (b && rear(from)))))
    return (eye, t) => eye.copy(from).lerp(to, t);
  // A manual action releases its frame before the next click. Detect
  // the close view at a front hook from the actual pivot as well.
  const nextRail = /^outer-([12])(?:\/reach)?$/.exec(actionFrame?.moving[0]);
  const hook = nextRail && outer.points(nextRail[1] === '1' ? -1 : 1).frontPost[0];
  const leavingPost = post(actionFrame?.previousPart) || !!hook && start.c.distanceTo(new I(...hook)) < 55;
  // Between seating the rail and engaging its front hook the user
  // can also reselect the hook from the catalogue in the front aisle.
  const approachingPost = post(actionFrame?.moving[0]) || (from.z > 845 && post(focusId));
  if (chassis.position.x > 300 && leavingPost !== approachingPost) {
    const near = leavingPost ? from : to, far = leavingPost ? to : from;
    const aisle = Math.sign(near.x) * 655;
    return (eye, t) => {
      const u = leavingPost ? t : 1 - t;
      eye.x = fs(fs(near.x, aisle, Ze(u, 0, .45)), far.x, Ze(u, .51, 1));
      eye.y = fs(near.y, far.y, u);
      eye.z = fs(near.z, far.z, Ze(u, 0, .79)) - (far.z < 0 ? 315 * Math.sin(Math.PI * u) ** 2 : 0);
    };
  }
  if (!a && !b) {
    if (empty && rear(from) !== rear(to) && /^outer-[12]/.test(focusId)) {
      const back = rear(from) ? from : to, side = back === from ? to : from;
      if (Math.abs(side.x) > 320 && side.z > -460) {
        // Stay outside the rear post until clear of the vertical looms.
        return (eye, t) => {
          const u = back === from ? t : 1 - t;
          eye.x = fs(back.x, side.x, Ze(u, 0, .62));
          eye.z = fs(fs(back.z, Math.min(-870, back.z), Ze(u, 0, .26)), side.z, Ze(u, .46, 1));
          eye.y = fs(back.y, side.y, u);
        };
      }
    }
    // Locating an inner runner on the opposite side of a loose case
    // can otherwise send the eye straight through its fitted cover.
    const across = (left, right) => left.x < chassis.position.x - 300 && right.x > chassis.position.x + 300;
    if (empty && /^inner-[12]/.test(focusId) && (across(from, to) || across(to, from))) {
      return (eye, t) => {
        eye.copy(from).lerp(to, t);
        eye.y += 340 * Math.sin(Math.PI * t);
      };
    }
    // An orbit between the mat and an extended node can swing behind
    // the rack face. Stay out in the aisle, including on narrow displays.
    if (chassis.position.x < 300 && chassis.position.z >= 740 && Math.min(from.z, to.z) > 455) {
      return (eye, t) => {
        const floor = Math.min(525, from.z, to.z);
        if (eye.z < floor + 75) {
          const weight = Ze(Math.min(t, 1 - t), 0, .13);
          eye.z = fs(eye.z, floor + Math.max(0, eye.z - floor + 75) ** 2 / 300, weight);
        }
      };
    }
    if (chassis.position.x > 300 && /^drive-\d+\/handle$/.test(actionFrame?.moving[0]) &&
        /^drive-\d+$/.test(actionFrame.previousPart) && actionFrame.moving.length > 1) {
      return (eye, t) => { eye.y += 185 * Math.sin(Math.PI * t); };
    }
    return;
  }
  const inner = a ? from : to, outerEye = a ? to : from;
  if (chassis.position.x > 300 && outerEye.z > 845) {
    // Stay between the two runners until the eye clears the rack mouth.
    const half = Math.max(167, Math.abs(inner.x));
    return eye => {
      const open = Ze(eye.z, 472, 845);
      eye.x = fs(Kg(eye.x, -half, half), eye.x, open);
      eye.y = fs(Kg(eye.y, Math.min(32, inner.y), Math.max(151, inner.y)), eye.y, open);
    };
  }
  const side = Math.sign(Math.abs(inner.x) > 125 ? inner.x : (a ? end : start).c.x) || 1;
  // Clear the parked DAC branch before crossing the side runner.
  return (eye, t) => {
    const u = a ? t : 1 - t;
    eye.x = fs(fs(inner.x, side * 490, Ze(u, .06, .43)), outerEye.x, Ze(u, .5, 1));
    eye.y = fs(fs(inner.y, 164, Ze(u, 0, .13)), outerEye.y, Ze(u, .37, 1));
    eye.z = fs(inner.z, outerEye.z, Ze(u, .24, .93));
  };
}
function navigate(c, yaw, tilt, d, instant = false, action = false, fov = normalFov) {
  const startDir = camera.position.clone().sub(orbit.target);
  const start = { c: orbit.target.clone(), fov: camera.fov, d: startDir.length(), yaw: Math.atan2(startDir.x, startDir.z),
    tilt: Math.asin(Kg(startDir.normalize().y, -1, 1)) };
  yaw = start.yaw + Math.atan2(Math.sin(yaw - start.yaw), Math.cos(yaw - start.yaw));
  tilt = Kg(tilt, -Math.PI / 2 + .001, Math.PI / 2 - .001);
  const end = { c, yaw, tilt, fov, d: Kg(d, orbit.minDistance, orbit.maxDistance) };
  const same = Math.abs(start.fov - fov) < .001 && start.c.distanceToSquared(c) < 1e-6 && Math.abs(start.d - end.d) < .001 &&
    Math.abs(start.yaw - yaw) < 1e-6 && Math.abs(start.tilt - tilt) < 1e-6;
  if (instant || motion.matches || same) {
    flight = null;
    camera.fov = fov;
    camera.updateProjectionMatrix();
    orbit.target.copy(c);
    camera.position.copy(c).addScaledVector(cameraVector(yaw, tilt), end.d);
    orbit.update();
    updateCutaway(1);
  } else {
    const turn = Math.abs(start.yaw - yaw);
    const span = 2 * Math.tan(on(camera.fov) / 2);
    const arc = action ? Math.acosh(1 + ((start.d - end.d) ** 2 +
      2.56 * c.distanceToSquared(start.c) / (span * span)) / (2 * start.d * end.d)) : 0;
    const crest = action && turn > on(85) && Math.max(start.d, end.d) < 1500 ? on(52) : 0;
    const duration = action ? Kg(185 + Math.max(arc * 104, turn * 269, Math.abs(start.tilt - tilt) * 260), 250, 1040) :
      Kg(280 + turn * 115 + Math.abs(Math.log(end.d / start.d)) * 88, 280, 820);
    // Locating a runner from the parts list crosses the very same
    // neighbouring machines as an animated service action.
    const runner = /^(outer|inner)-[12](?:\/|$)/.test(focusId);
    const path = (action || runner) && rackPassage(camera.position.clone(),
      c.clone().addScaledVector(cameraVector(yaw, tilt), end.d), start, end);
    const travel = path ? Math.max(duration, Kg(c.distanceTo(start.c) * .6 + 335, 385, 1030)) : duration;
    flight = { start, end, time: performance.now(), duration: travel, arc, crest, path };
  }
  mark();
  return flight?.duration ?? 0;
}
function fitBox(b, yaw, tilt, padding = 1.26, instant = false) {
  const forward = cameraVector(yaw, tilt), right = new I(Math.cos(yaw), 0, -Math.sin(yaw));
  const up = new I().crossVectors(forward, right), mid = b.getCenter(new I());
  const p = new I(), slope = Math.tan(on(normalFov) * .5);
  let d = 12;
  for (let i = 0; i < 8; i++) {
    p.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).sub(mid);
    const half = Math.max(Math.abs(p.dot(right)) / camera.aspect, Math.abs(p.dot(up)));
    d = Math.max(d, p.dot(forward) + padding * half / slope);
  }
  navigate(mid, yaw, tilt, d, instant);
}
function setView(view) {
  currentView = view;
  canvas.dispatchEvent(new CustomEvent('racklab-camera', { detail: {view, spread} }));
}
function view(mode, instant = false) {
  const box = (c, x, y, z) => new ln().setFromCenterAndSize(c, new I(x, y, z));
  if (mode === 'zoom-in' || mode === 'zoom-out') {
    beginManual();
    const delta = camera.position.clone().sub(orbit.target);
    navigate(orbit.target.clone(), Math.atan2(delta.x, delta.z), Math.asin(delta.y / delta.length()),
      delta.length() * (mode === 'zoom-in' ? .76 : 1.32), false, false, camera.fov);
    return;
  }
  endAction();
  if (spread && (mode === 'iso' || mode === 'rack' || mode === 'table')) {
    spread = false;
    refresh();
  }
  if (mode === 'explode') {
    spread = !spread;
    refresh();
    mode = 'iso';
  }
  setView(mode === 'fit' ? 'iso' : mode);
  focusId = null;
  if (currentView === 'table') {
    // Keep the foremost rows of leads and the rail shelf clear of the UI.
    // Use the available vertical space even when desktop scaling changes.
    const bounds = canvas.getBoundingClientRect();
    const workspace = canvas.closest('.workspace');
    const top = workspace?.querySelector('.model-title')?.getBoundingClientRect().bottom ?? bounds.top;
    const bottom = workspace?.querySelector('.dock')?.getBoundingClientRect().top ?? bounds.bottom;
    const inset = Math.max(top - bounds.top, bounds.bottom - bottom) + 8;
    const padding = Kg(height / Math.max(1, height - 2 * inset), 1.11, 1.72);
    return fitBox(box(desk.table.position.clone().add(new I(277, 63, lab ? 147 : -85)),
      deskW + 600, 190, deskD + (lab ? 716 : 204)), 0, on(76), padding, instant);
  }
  if (currentView === 'rack') {
    // Show the patching face, including both feeds above the crown and
    // the levelling feet. Reserve space below for the floating toolbar.
    const bottom = canvas.getBoundingClientRect().bottom -
      (canvas.closest('.workspace')?.querySelector('.dock')?.getBoundingClientRect().top ?? height);
    const inset = Math.min(.25, (bottom + 10) / height);
    return fitBox(box(new I(0, 165 - 1050 * inset, -34), 1050, 2220, 1260),
      on(164), on(8), 1.035 / (1 - inset), instant);
  }
  const c = serverCentre();
  if (spread) {
    const expanded = box(c.add(new I(0, 235, 0)), 820, 785, 1450);
    const [yaw, tilt] = { front: [0, 0], rear: [180, 1], top: [0, 89.9] }[currentView] || [-31, 33];
    return fitBox(expanded, on(yaw), on(tilt), 1.24, instant);
  }
  const size = box(c, 520, 212, 790);
  if (currentView === 'front') return fitBox(size, 0, 0, 1.35, instant);
  if (currentView === 'rear') {
    if (chassis.position.x < 300 && chassis.position.z > 0 && chassis.position.z <= slideZ['rack/extended']) {
      // Look down the open 4U bay. Backing up to fit a narrow window
      // would put the orbit through both PDUs and the adjacent servers.
      const extended = chassis.position.z === slideZ['rack/extended'];
      const distance = extended ? 470 : 375;
      const half = Math.max(294 / camera.aspect, 134);
      const fov = Math.max(normalFov, 2 * Math.atan(half / (distance - 22)) * 180 / Math.PI);
      return navigate(c.add(new I(0, 0, -371)), Math.PI, on(extended ? 7 : 5), distance, instant, true, fov);
    }
    // At eye level a cross-patched IEC cord lines up with the other
    // three strain reliefs. Stay just above their horizontal run.
    if (chassis.position.x < 300) {
      // Fix the eye position so a change of aspect ratio cannot put a
      // strain relief in front of the next jack. Aim a little lower to
      // keep hanging plugs clear of the toolbar without moving the eye.
      const distance = 1400, tilt = on(13);
      const half = 260 * 1.37 / camera.aspect;
      const fov = Math.max(normalFov, 2 * Math.atan(half / (distance - 407)) * 180 / Math.PI);
      c.addScaledVector(cameraVector(Math.PI, on(8.5)), distance)
        .addScaledVector(cameraVector(Math.PI, tilt), -distance);
      return navigate(c, Math.PI, tilt, distance, instant, false, fov);
    }
    return fitBox(size, Math.PI, .012, 1.37, instant);
  }
  if (currentView === 'top') return fitBox(size, 0, on(89.9), 1.29, instant);
  if (chassis.position.x < 300 && chassis.position.z < 400) {
    // The centre of the cold-aisle face remains centred between the
    // adjacent nodes. Looking down at the roof would show the node above.
    return fitBox(box(c.add(new I(0, 0, 290)), 610, 319, 232), on(-18), on(9), 1.3, instant);
  }
  fitBox(size, on(-30), on(26), 1.31, instant);
}
function targetBox(id) {
  if (!id) return;
  if (lab?.visible && id === 'gpu-1') return new ln().setFromCenterAndSize(
    lab.position.clone().add(new I(-94, 21, 0)), new I(645, 74, 421));
  if (id === 'chassis') return new ln().setFromCenterAndSize(serverCentre(), new I(482, 182, 785));
  const slot = openings.get(id);
  if (slot) return slot.box;
  const node = bindings.get(id);
  if (node) {
    let b = boxes.get(node);
    if (!b || b.version !== version) {
      b = bounds(node, b || new ln());
      b.version = version;
      boxes.set(node, b);
    }
    if (!b.isEmpty()) return b;
  }
  const end = cableEnds.get(id)?.[0];
  if (end && end !== id) return targetBox(end);
}
// The switch stack overlaps the server outline in plan view. Do not
// mistake U40–42 for the work bay when looking up a far-end connector.
function inChassis(local) {
  return Math.abs(local.x) < 270 && Math.abs(local.z) < 465 && Math.abs(local.y) < 400;
}
const ibFront = /^(dac-1\/far|switch\/dac-)/;
// Look past the released OSFP boot at the switch opening.
const ibAngles = [-44, -13];
// A patch cord can be moved to any RJ45 jack. Only a loose end on
// the loom uses its own numbered parking position.
function secondLan(id, destination) {
  if (!/^(lan|ipmi)-\d+\/near$/.test(id)) return false;
  const slot = destination && destination !== 'bench' ? destination : previous[1][id];
  return slot === 'bench' ? id !== 'lan-1/near' : slot !== 'riser-1/lan1';
}
function benchFibreAngle(id, destination) {
  const slot = destination && destination !== 'bench' ? destination : previous[1][id];
  const optic = slot?.split('/')[0];
  // On the mat the module is only 4.5 mm off the deck. Sight across
  // the strain relief, instead of looking along the two fibre jackets.
  if (previous[1][optic] === 'bench') return [optic === 'sfp-1' ? 143 : 217, 39];
  return [180, 10];
}
function patchAngles(id, onCart) {
  // A loose cable rests flat, but an empty inlet travels with the
  // PSU or transceiver. Face its mouth, including on the service mat.
  if (onCart && /^lc-\d+\/near$/.test(id) && previous[1][id] !== 'bench') return benchFibreAngle(id);
  if (onCart && patchTravel.has(id)) return previous[1][id] === 'bench' ? [0, 72] : [180, 7];
  if (onCart && patchJacks.has(id)) return [180, 7];
  if (ibFront.test(id)) return ibAngles;
  if (/^lc-\d+\/far$/.test(id) || id.startsWith('switch/lc-')) return [176, 8];
  if (/^((lan|ipmi)-\d+\/near|riser-1\/(lan\d+|ipmi))$/.test(id)) return [195, 16];
  // Sight between the parked RJ45 lead and the crossed LC pair. Use
  // the occupied cage, not the cable's number, to choose the approach.
  if (/^(lc-\d+\/near|sfp-\d+\/lc)$/.test(id))
    return id.startsWith('sfp-') || previous[1][id] === 'sfp-1/lc' ? [173, 16] : [170, 11];
  if (/^(?:ac-\d+\/near|psu-\d+\/ac)$/.test(id)) {
    const pulled = chassis.position.x < 300 && chassis.position.z > 0;
    // Each loose plug rests at a different level. Look between the
    // neighbouring jackets, even if the chassis has moved to the bench.
    if (id.startsWith('ac-') && previous[1][id] === 'bench') return [194, 7];
    if (!pulled && chassis.position.x < 300 && id.startsWith('psu-')) {
      const bay = previous[1][id.split('/')[0]];
      if (bay === 'chassis/psu1') return [185, 7];
      if (bay === 'chassis/psu3') return [186, 7];
    }
    return pulled ? [180, 6] : [186, 5];
  }
  if (remote.has(id) || id.endsWith('/far')) return [189, 10];
  return [180, 8];
}

function focus(id) {
  endAction();
  if (id === 'rack' || id === 'chassis' || id === 'bench') return view(id === 'rack' ? 'rack' : id === 'bench' ? 'table' : 'iso');
  const box = targetBox(id)?.clone();
  if (!box) return;
  inspection = null;
  const c = box.getCenter(new I()), local = c.clone().sub(chassis.position);
  const onTable = c.x > 325, inServer = inChassis(local);
  const external = patchTravel.has(id) || patchJacks.has(id) || remote.has(id);
  const outerFace = /^(ocp|sfp|lan|ipmi|lc|dac|ac|psu|riser|nic)-|\/aiom|\/port\d|\/lc$/.test(id);
  const front = /^(drive|intake|trim)-|\/bay\d/.test(id);
  // The deck carries the chassis. Its top is completely covered at
  // the service stop, whereas the front lip is visible from below.
  if (id === 'chassis/support') {
    setView('rack');
    focusId = id;
    return navigate(contactPoint(id, 0), on(-26), on(-9), 1040);
  }
  const rail = /^(outer|inner)-([12])(?:\/(slide|middle|reach|lock))?$/.exec(id);
  const outerMember = rail?.[1] === 'outer';
  const stop = id === 'chassis/release';
  if (stop || (rail && previous[1][rail[1] + '-' + rail[2]] !== 'bench' &&
      (outerMember || rail[3] === 'slide'))) {
    // Look at the outside of the chosen rail. Looking across the rack
    // through a seated machine can put the far stop behind a whole GPU.
    const sign = rail?.[2] === '2' ? 1 : -1;
    const folded = previous[1].chassis !== 'bench' && !spread;
    const side = stop || !outerMember || !rail[3] || rail[3] === 'reach' || folded;
    const [a, b] = (side ? [sign * 87, 8] : actionAngles([{ id }], box, 'rack', undefined, id)).map(on);
    if (stop) c.copy(contactPoint(id, -1));
    if (rail?.[3] === 'reach') c.copy(contactPoint(id, 0));
    const d = Math.max(240, box.getSize(new I()).length() * 1.85);
    setView(inServer ? 'iso' : 'rack');
    focusId = id;
    inspectControl(id, box, c, a, b, d);
    return navigate(c, a, b, d);
  }
  // Use the actual seated axis. A rear captive screw and a top-down
  // fastener can belong to the very same object.
  // A drive's side clips and bottom screws are buried inside the
  // populated cage. Look down the channel of this specific bay, and
  // cut away only the intervening surfaces. The tray still has to
  // come out before its hardware can actually be operated.
  if (inServer && /^(?:drive-\d+\/(?:left|right|bolt\d+)|(?:ssd|filler)-\d+)$/.test(id)) {
    const latch = hasGrip(id), screw = id.includes('/bolt');
    if (latch) {
      inspectTip(id, c);
      box.setFromCenterAndSize(c, new I(6, 6, 6));
    }
    const yaw = screw ? on(-55) : 0, tilt = on(screw ? -25 : latch ? 39 : 0);
    const distance = screw || latch ? 233 : 306;
    setView('iso');
    focusId = id;
    inspectControl(id, box, c, yaw, tilt, distance);
    return navigate(c, yaw, tilt, distance);
  }
  const screw = recesses.get(bindings.get(id));
  if (screw && previous[1][id] !== 'bench') {
    screw.node.updateWorldMatrix(true, false);
    const axis = screw.axis.clone().transformDirection(screw.node.matrixWorld);
    // Look past the end cap of the T20 driver during a manual stroke.
    const [a, b] = (/^sink-\d+\/bolt/.test(id) ? [0, 81] :
      actionAngles([{ id, axis, point: c }], box, 'iso', undefined, id)).map(on);
    setView(inServer ? 'iso' : onTable ? 'table' : 'rack');
    focusId = id;
    if (previous[1][id] === 'main-1/hole8') {
      inspectControl(id, box, c, a, b, 390);
      return navigate(c, a, b, 390);
    }
    if (/^inner-/.test(id)) {
      inspectControl(id, box, c, a, b, 312);
      return navigate(c, a, b, 312);
    }
    return fitBox(box.expandByScalar(55), a, b, 1.4);
  }
  const kind = definitions.get(id)?.kind;
  // F on a seated connector uses its own approach side, including a
  // blind-mate socket that travelled to the bench with its fan carrier.
  const withFrame = kind === 'fan-header' && previous[1][id.replace('/lift', '/pull')] !== 'bench';
  if ((inServer && serviceEnd(id)) || (!inServer && withFrame)) {
    setView(inServer ? 'iso' : 'table');
    focusId = id;
    return frameServiceEnd(id, box);
  }
  const port = /^(fan-socket|pcie-bottom|bottom-root|aiom-root|bp-power|bp-sas|bp-mcio|bp-sata|rear-com|rear-vga|inlet)$/.test(kind);
  if (inServer && (kind === 'pcie-bottom' || bottomSocket.test(id)) && raisedTray()) {
    // A single detached plug stays under the board, beside its socket.
    setView('iso');
    focusId = id;
    return navigate(c, on(underTrayAngles[0]), on(underTrayAngles[1]), underTrayDistance);
  }
  // A released end is logically free even while the other end keeps
  // it inside the case. Frame the physical plug, including its approach.
  if ((inServer || (kind === 'fan-socket' && previous[1][id] !== 'bench')) &&
      (port || kind === 'pcie-top' || kind === 'stby-board' ||
        id === 'ocp-1/bolt' || id === 'inlet-1/route')) {
    const mode = inServer ? 'iso' : 'table';
    // A ribbon rerouted to another lane bends across the normal line
    // of sight. Its drawn terminal is a geometry reference only.
    const far = kind === 'pcie-top' && previous[1][id.replace('/pull', '/lift')];
    const rerouted = far && far !== 'bench' && far !== terminalSlots.get(id.split('/')[0] + '/a');
    const [a, b] = (rerouted ? [-32, 44] : kind === 'inlet' ? [0, 20] :
      actionAngles([{ id, point:c }], box, mode, undefined, id)).map(on);
    const d = Math.max(238, box.getSize(new I()).length() * 2.8);
    setView(mode);
    focusId = id;
    inspectControl(id, box, c, a, b, d);
    return navigate(c, a, b, d);
  }
  if (inServer && /^dimm-\d+\/(front|rear)$/.test(id)) {
    // Look beside, rather than along, the braid that crosses the clips.
    // Start on the same side as the normal memory shot.
    const d = 215;
    let yaw = 0, tilt = on(88);
    setView('iso');
    focusId = id;
    inspectControl(id, box, c, yaw, tilt, d);
    if (obstructions.size) {
      const mask = new Set(obstructions);
      const a = on(local.x > 0 ? 50 : -50), b = on(68);
      inspectControl(id, box, c, a, b, d);
      if (obstructions.size < mask.size) { yaw = a; tilt = b; }
      else { obstructions.clear(); for (const m of mask) obstructions.add(m); }
    }
    return navigate(c, yaw, tilt, d);
  }
  if (id === 'bpframe-1' && inServer) {
    setView('iso');
    focusId = id;
    return fitBox(box, Math.PI, on(58), 1.55);
  }
  const bolt = /bolt|hole/.test(id);
  let yaw = on(-14), tilt = on(64);
  if (/^rail\/(inner|outer)-/.test(id)) [yaw, tilt] = placementAngles([id], box, false).map(on);
  else if (onTable && !inServer && (/^ocp-1\/port[12]$/.test(id) ||
      (/^sfp-\d+(\/bail)?$/.test(id) && previous[1][id.split('/')[0]] !== 'bench'))) {
    yaw = Math.PI; tilt = on(7);
  }
  else if (onTable && !inServer) { yaw = 0; tilt = on(73); }
  else if (id === 'chassis/release' || /^outer-\d+\//.test(id) || /^inner-\d+\/slide$/.test(id)) {
    [yaw, tilt] = actionAngles([{ id }], box, 'rack', undefined, id).map(on);
    box.expandByScalar(24);
  }
  else if (ibFront.test(id)) [yaw, tilt] = ibAngles.map(on);
  else if (inServer && chassis.position.x < 300 && id === 'cover-1') { yaw = on(-9); tilt = on(33); }
  else if (bolt && Math.abs(local.x) > 212) { yaw = Math.sign(local.x) * on(83); tilt = on(15); }
  else if (outerFace && !/bolt/.test(id) || id.includes('/far')) { yaw = Math.PI + on(9); tilt = on(10); }
  else if (front && !bolt) { yaw = on(4); tilt = on(9); }
  else if (/^(dimm|wire|gpu|cpu|sink|bridge)-/.test(id)) { yaw = on(10); tilt = on(76); }
  if (inServer && /^gpu-\d+$/.test(id)) c.z = box.max.z - 60;
  if (inServer && /^nic-\d+$/.test(id)) c.y += 25;
  if (inServer && (/^drive-\d+$/.test(id) || /^psu-\d+$/.test(id) || id === 'ocp-1')) {
    c.z = front ? box.max.z - 6 : box.min.z + 8;
    // The centre of the AIOM face is occupied by its second LC plug.
    if (id === 'ocp-1') c.x -= 20;
    box.setFromCenterAndSize(c, new I(id === 'ocp-1' ? 130 : 115, 105, 38));
  }
  if (/^drive-\d+\/(left|right)$/.test(id)) {
    yaw = on(-71);
    tilt = on(34);
    inspectTip(id, c);
  }
  if (/^sfp-\d+\/bail$/.test(id)) {
    if (inServer) { yaw = on(175); tilt = on(14); }
    inspectTip(id, c);
  }
  connectorTip(id, c);
  const size = box.getSize(new I()).max(new I(35, 27, 38));
  box.setFromCenterAndSize(c, size);
  setView(inServer ? 'iso' : onTable ? 'table' : 'rack');
  focusId = id;
  if (inServer && id === 'main-1/jipmb1') return frameInlet(id, targetBox(id));
  if (inServer && (/^backplane-1\/power\d+$/.test(id) || /^daughter-1\/mcio\d+$/.test(id) && !bottomSocket.test(id))) {
    const paired = occupied.get(peerSlots.get(id));
    const rerouted = paired?.endsWith('/lift') && previous[1][paired] !== terminalSlots.get(paired.split('/')[0] + '/a');
    const [a,b] = (id.startsWith('backplane-') ? [-115,72] : rerouted ? [-22,44] : [0,59]).map(on);
    // The generic inspection envelope is wider than the neighbouring
    // ribbon. Use the lip of the real aperture to test its line of sight.
    inspectControl(id, targetBox(id), c, a, b, 238);
    return navigate(c, a, b, 238);
  }
  if (id === 'system') return fitBox(box.expandByScalar(24), 0, on(3), 1.5);
  if (external) {
    const [a, b] = patchAngles(id, onTable && !inServer);
    // Allow the matching hanging plug to be picked without moving
    // the camera away from the inlet.
    if (inServer && chassis.position.x < 300 && chassis.position.z === 0 && /^psu-\d+\/ac$/.test(id))
      return navigate(c, on(a), on(b), 850);
    return fitBox(box.expandByScalar(66), on(a), on(b), 1.48);
  }
  if (inServer && /^(psu|nic|sfp)-\d+$/.test(id)) {
    yaw = id.startsWith('nic-') ? on(186) : Math.PI;
    tilt = on(5);
  }
  if (inServer && /^inner-[12]$/.test(id)) {
    const side = id.endsWith('1') ? -1 : 1;
    inspection = id;
    obstructions.clear();
    const rail = id.replace('inner-', 'outer-');
    if (previous[1][rail] !== 'bench') obstructions.add(bindings.get(rail));
    // Frame the web behind the paddle. The latch itself is a separate
    // pick target and must not steal a click aimed at the runner body.
    box.min.z -= 2 * railWebOffset;
    return fitBox(box, on(side * 84), on(8), 1.12);
  }
  if (inServer && (/^cpu-\d+$/.test(id) || id === 'battery-1')) {
    const tilt = on(77), distance = 390;
    inspectThrough([id], [box], c.clone().addScaledVector(cameraVector(0, tilt), distance));
    if (id.startsWith('cpu-')) obstructions.add(bindings.get(id.replace('cpu-', 'sink-') + '/tim'));
    return navigate(c, 0, tilt, distance);
  }
  if (inServer && (isFanHeader(id) || coolerHeader(id))) return frameFanHeader(id, targetBox(id));
  if (inServer && isBoardFeed(id)) {
    // Both legs sit directly underneath a double-width accelerator.
    // Keep the eye above its shroud and the neighbouring branch in frame.
    const [yaw, tilt] = feedAngles(c).map(on), distance = 208;
    inspectControl(id, targetBox(id), c, yaw, tilt, distance);
    return navigate(c, yaw, tilt, distance);
  }
  fitBox(box, yaw, tilt, 1.6);
}
const railWebOffset = 59;
// The optical bail is hollow. Its centre points into the LC socket,
// whereas the joint landmark follows the middle of its moving crossbar.
const hasGrip = id => /^(drive-\d+\/(left|right)|sfp-\d+\/bail)$/.test(id);
function inspectTip(id, point) {
  const target = targets.get(definitions.get(id)?.mesh);
  if (target?.g) point.copy(target.g.localToWorld(target.point.clone()));
}
// Follow the live module through a port swap. The rear view sees the
// metal rim around the LC opening, even on a card moved to the mat.
// The midpoint of the two fibres falls in the gap between their boots.
function connectorTip(id, p) {
  // Even a released 8-pin boot beside its mate is covered by its wires.
  // Aim at the outer cheek so a click identifies the individual leg.
  if (definitions.get(id)?.kind === 'gpu-feed' && inChassis(p.clone().sub(chassis.position))) {
    p.x += Math.sign(p.x - chassis.position.x) * 5;
  }
  if (/^sfp-\d+$/.test(id)) {
    if (previous[1][id] !== 'bench') bindings.get(id).localToWorld(p.set(-5.1, 3.79, sfpFace + .2));
  } else if (/^lc-\d+\/(near|far)$/.test(id) && p.x > 325 && !inChassis(p.clone().sub(chassis.position))) {
    bindings.get(id).localToWorld(p.set(0, 1.9, -8));
  }
}
const benchTips = new Map([
  ['riser-1', [50.7,38.4,-257]],
  ['riser-1/bracket', [56.7,41.8,-214]],
  ['backplane-1', [4.3,38.1,254]],
  ['jumper-1/flange', [4.4,37.5,-361.3]],
  ['jumper-2/flange', [-31,36.8,-368.8]],
  ['wire-38/lift', [-1.1,3.9,1.9]],
]);
function anchor(id) {
  const box = targetBox(id);
  if (!box) return null;
  if (id === 'chassis/support' || (/^outer-\d+\/reach$/.test(id) && previous[1][id.split('/')[0]] !== 'bench'))
    return projectPoint(contactPoint(id, 0));
  if (id === 'chassis/release') {
    const side = camera.position.x < chassis.position.x ? -1 : 1;
    return projectPoint(contactPoint(id, side));
  }
  const p = box.getCenter(new I());
  if (hasGrip(id)) inspectTip(id, p);
  // The centre of the folded blank is in a through-vent. Its solid
  // lower web stays selectable when it lies flat on the mat, too.
  if (definitions.get(id)?.kind === 'blank') bindings.get(id).localToWorld(p.set(0, -29, -.55));
  if (/^inner-[12]$/.test(id) && previous[1][id] !== 'bench') p.z -= railWebOffset;
  // The fixed foot of the fascia remains exposed on the bench as
  // well as in the cage, even with an open lever and an SSD fitted.
  if (/^drive-\d+$/.test(id)) joints.get(id + '/face').g.localToWorld(p.set(0, -27, 60));
  const local = p.clone().sub(chassis.position);
  if (Math.abs(local.x) < 260 && Math.abs(local.z) < 420) {
    if (/^gpu-\d+$/.test(id)) {
      p.y = box.max.y - 5;
      p.z = box.max.z - 60;
    }
    if (/^nic-\d+$/.test(id)) p.y += 25;
    if (/^psu-\d+$/.test(id) || id === 'ocp-1') p.z = box.min.z + 3;
    if (id === 'ocp-1') p.x -= 20;
  }
  // Aim at a solid feature on each part. A bounding-box centre can
  // land on the thermal compound, the empty frame or the cable jacket.
  if (/^fan-\d+$/.test(id) && previous[1][id] !== 'bench')
    bindings.get(id).localToWorld(p.set(-8, 46, 10));
  if (id === 'fanframe-1') bindings.get(id).localToWorld(p.set(0, 166.45, 148));
  bindings.get(id)?.userData.leadPoint?.(p);
  // The fan lead travels with its cooler. The bracket and backplane
  // can reach the mat either alone or still attached to their frame.
  const loose = key => previous[1][key] === 'bench';
  const onMat = id === 'wire-38/lift' ? loose('sink-2') : loose(id) ||
    (id === 'riser-1/bracket' && loose('riser-1')) ||
    (id === 'backplane-1' && loose('bpframe-1'));
  if (onMat) {
    const tip = /^cpu-\d+$/.test(id) ? [-31,-1,-18] : benchTips.get(id);
    if (tip) bindings.get(id).localToWorld(p.set(...tip));
  }
  connectorTip(id, p);
  return projectPoint(p);
}
function projectPoint(p) {
  camera.updateMatrixWorld();
  p.project(camera);
  if (!Number.isFinite(p.x + p.y + p.z) || p.z < -1 || p.z > 1) return null;
  return { x: (p.x + 1) * width / 2, y: (1 - p.y) * height / 2 };
}

// Use the same live aperture for the camera, DOM marker and native ray.
// Never infer a missing socket from its owner's (often very large) bounds.
const aimed = new Set(), obstructions = new Set(), feedStrands = new Set();
let inspection = null;
const isFanHeader = id => definitions.get(id)?.kind === 'fan-header' || /^main-1\/fan[1-8]$/.test(id);
function inspectControl(id, box, centre, yaw, tilt, distance) {
  inspection = id;
  obstructions.clear();
  feedStrands.clear();
  const forward = cameraVector(yaw, tilt), right = new I(Math.cos(yaw), 0, -Math.sin(yaw));
  const up = new I().crossVectors(forward, right);
  const solids = new Set();
  const protect = node => node?.traverseVisible(m => { if (m.isMesh) solids.add(m); });
  // A loose plug and its socket need to remain usable in the same shot.
  // Follow the connected end across cable swaps, not the wire number.
  let rest, part = id === 'main-1/stby' ? 'wire-43/lift' : id;
  if (/^main-1\/mcio/.test(id)) {
    const paired = occupied.get(peerSlots.get(id) || (id === 'main-1/mcio19' ? 'main-1/ra1' : ''));
    if (paired?.endsWith('/pull')) {
      part = paired.replace('/pull', '/lift');
      rest = targetBox(part);
    }
  } else if (previous[1][id] === 'bench' && /^(pcie-top|pcie-root|bottom-root|aiom-root|direct-nvme)$/.test(definitions.get(id)?.kind)) {
    const mate = id.endsWith('/lift') ? id.replace('/lift', '/pull') : id.replace('/pull', '/lift');
    const at = previous[1][mate];
    const jack = at === 'main-1/ra1' ? 'main-1/mcio19' : peerSlots.get(at);
    if (jack) rest = placementSeat(jack)?.box;
  }
  protect(bindings.get(part));
  if (part.startsWith('wire-')) protect(parts.get(part.split('/')[0]));
  actionBlockers([{id, part, point:centre, box, rest}], centre.clone().addScaledVector(forward, distance),
    right, up, obstructions, solids);
}
// The same approach applies from the end, the socket and the picker.
function serviceEnd(id) {
  return /^(main-1\/(mcio\d+|stby|bp[12]|jf1|ra1)|raid-1\/J1[78])$/.test(id) ||
    /^(stby-root|bp-root|panel-root|pcie-root|bottom-root|aiom-root|direct-nvme|raid-head-.*)$/.test(definitions.get(id)?.kind);
}
const standbyAngles = [12, 26];
function frameStandby(id, box) {
  const [yaw, tilt] = standbyAngles.map(on), c = box.getCenter(new I()), distance = 238;
  inspectControl(id, box, c, yaw, tilt, distance);
  return navigate(c, yaw, tilt, distance, false, true);
}
function frameServiceEnd(id, box) {
  if (id === 'main-1/stby' || definitions.get(id)?.kind === 'stby-root') return frameStandby(id, box);
  const c = box.getCenter(new I()), d = 238;
  const kind = definitions.get(id)?.kind;
  if (/^(pcie-root|bottom-root|aiom-root|direct-nvme)$/.test(kind) || /^main-1\/mcio/.test(id)) {
    const lower = kind ? kind !== 'pcie-root' : /mcio(?:9|10|19|20)$/.test(id);
    // The freed far end folds across the cable's other cheek.
    const farFree = kind ? previous[1][id.replace('/lift', '/pull')] === 'bench' : !occupied.has(peerSlots.get(id));
    const [yaw, tilt] = (lower ? [120, 43] : [farFree ? -30 : 30, 43]).map(on);
    inspectControl(id, box, c, yaw, tilt, d);
    return navigate(c, yaw, tilt, d, false, true);
  }
  const side = c.x < chassis.position.x ? -1 : 1;
  const first = /^main-1\/bp/.test(id) ? [90, 26] : kind === 'bp-root' ? [0, 26] :
    id.startsWith('raid-1/') || kind?.startsWith('raid-head') ? [-111, 48] : [side * 20, 56];
  // Try direct views before making foreground metal translucent.
  const sight = new jf(), seat = placementSeat(id);
  let best;
  for (const angles of [first, [side * 90, 45], [-side * 90, 35], [0, 26], [180, 56], [0, 75], [90, 26], [-90, 75]]) {
    const [yaw, tilt] = angles.map(on);
    inspectControl(id, box, c, yaw, tilt, d);
    // An overhanging strain relief can obscure its own plug even
    // with no external obstruction. Test what a centre click will hit.
    sight.ray.origin.copy(c).addScaledVector(cameraVector(yaw, tilt), d);
    sight.ray.direction.copy(c).sub(sight.ray.origin).normalize();
    const hit = closestSurface(sight, obstructions);
    const clear = hit && hitId(hit) === id || seat && sight.ray.intersectBox(seat.box, point) &&
      point.distanceTo(sight.ray.origin) <= (hit?.distance ?? Infinity) + seat.tolerance;
    const cost = obstructions.size + (clear ? 0 : 100);
    if (!best || cost < best.cost) best = { yaw, tilt, cost, hidden: [...obstructions] };
    if (!cost) break;
  }
  obstructions.clear();
  for (const mesh of best.hidden) obstructions.add(mesh);
  return navigate(c, best.yaw, best.tilt, d, false, true);
}
function inspectPlugs(keys, boxes, mid, yaw, tilt, distance) {
  // The envelope of one long harness can contain all its neighbours.
  // Probe actual grip points and protect every candidate plug.
  inspection = keys[0];
  obstructions.clear();
  feedStrands.clear();
  const solids = new Set(), entries = keys.map((id, i) => {
    bindings.get(id)?.traverseVisible(m => { if (m.isMesh) solids.add(m); });
    return { id, part:id, point:boxes[i].getCenter(new I()), box:boxes[i] };
  });
  const forward = cameraVector(yaw, tilt), right = new I(Math.cos(yaw), 0, -Math.sin(yaw));
  actionBlockers(entries, mid.clone().addScaledVector(forward, distance),
    right, new I().crossVectors(forward, right), obstructions, solids);
}
function frameInlet(id, box) {
  const c = box.getCenter(new I()), yaw = 0, tilt = on(27), distance = 260;
  inspectControl(id, box, c, yaw, tilt, distance);
  return navigate(c, yaw, tilt, distance, false, true);
}
function frameFanHeader(id, box) {
  const pwm = coolerHeader(id);
  const c = box.getCenter(new I()), distance = pwm ? 230 : 190;
  const [yaw, tilt] = (pwm ? (c.x < chassis.position.x ? [150, 55] : [-150, 55]) : [165, 60]).map(on);
  inspectControl(id, box, c, yaw, tilt, distance);
  return navigate(c, yaw, tilt, distance, false, true);
}
function feedAngles(point) {
  return [point.x < chassis.position.x ? -90 : 90, 68];
}
const isBoardFeed = id => definitions.get(id)?.kind === 'gpu-feed' || /^main-1\/gpu\d+$/.test(id);
// A carrier must be withdrawn before receiving a disk. During selection
// indicate the accessible front of a seated tray, not its hidden interior.
function placementSeat(id, choosing = aimed.has(id)) {
  if (choosing && /^drive-\d+\/disk$/.test(id)) {
    const tray = id.split('/')[0];
    if (previous[1][tray] !== 'bench') {
      const face = joints.get(tray + '/face').g.localToWorld(new I(0, 0, 60));
      return { box:new ln().setFromCenterAndSize(face, new I(14, 65, 4)) };
    }
  }
  if (highlightId?.startsWith('blank-') && placementSeats.has(id)) return placementSeats.get(id);
  return openings.get(id) || placementSeats.get(id);
}
function contactAnchor(slot, key) {
  const localTrial = actionFrame?.entries.find(entry => entry.part === key && entry.atSeat);
  if (localTrial) return projectPoint(localTrial.point.clone());
  // The boot moves away from the live contacts. The inlet belongs to
  // the actual PSU (or PDU outlet), even when the leads were swapped.
  if (remote.has(slot)) return projectPoint(new I(...remote.get(slot)));
  if (slot.endsWith('/ac')) {
    const host = geom.get(slot.split('/')[0]);
    if (host) return projectPoint(host.node.localToWorld(new I(...psuInlet)));
  }
  // A filler uses the rear window of a PCIe seat, never its gold contacts.
  if (definitions.get(key)?.kind === 'blank') {
    // With reduced motion the loose plate stays on the mat throughout.
    const windowSeat = placementSeats.get(slot) ?? openings.get(slot);
    return windowSeat ? projectPoint(windowSeat.box.getCenter(new I())) : anchor(key);
  }
  const frame = slotFrames.get(slot);
  if (frame && ['gpu', 'nic', 'raid'].includes(frame.kind)) {
    return projectPoint(parts.get('daughter-1').localToWorld(edgeContact(frame)));
  }
  return null;
}
function targetPoint(id) {
  const seat = placementSeat(id);
  if (!seat) return anchor(id);
  const p = seat.box.getCenter(new I());
  // The released 8-pin boot covers the centre of its receptacle.
  // Project the visible outer rim, on the same side as the grip.
  if (/^main-1\/gpu\d+$/.test(id)) p.x += Math.sign(p.x - chassis.position.x) * 5;
  return projectPoint(p);
}
const bottomSocket = /^daughter-1\/mcio(?:9|10|20)$/;
const underTrayAngles = [240, -24], underTrayDistance = 170;
const raisedTray = () => previous[1]['daughter-1/prelift'] === 'open';
function placementAngles(ids, box, loose) {
  const all = pattern => ids.every(id => pattern.test(id));
  if (ids.length > 1 && all(/^main-1\/mcio(?!9$|10$|19$|20$)/)) return [-30, 43];
  if (loose && all(/^ocp-1\/port\d+$/)) return [180, 7];
  if (all(/^drive-\d+\/disk$/)) return loose ? [0, 72] : [0, chassis.position.x > 300 ? 16 : 4];
  if (ids.every(isFanHeader)) return [180, 52];
  if (ids.every(id => definitions.get(id)?.kind === 'bp-power' || /^backplane-1\/power/.test(id))) return [-115, 72];
  if (!loose && ids.every(isBoardFeed)) return feedAngles(box.getCenter(new I()));
  if (all(/^h100\/bracket\//)) return [90, 16];
  if (all(/^riser-1\/hole/)) return [-90, 16];
  if (all(/^riser-1\/mount/)) return [90, 18];
  if (all(/^gpu-\d+\/power$/)) return [0, 57];
  if (loose && all(/^sfp-\d+\/lc$/) && ids.every(id => previous[1][id.split('/')[0]] === 'bench'))
    return [150, 38];
  if (loose && all(/^(psu-\d+\/ac|sfp-\d+\/lc)$/)) return [180, 7];
  if (all(/^rail\/outer-/)) return [ids[0].endsWith('1') ? 21 : -21, 9];
  if (all(/^rack\//)) return [-18, 19];
  if (all(ibFront)) return ibAngles;
  if (all(/^chassis\/trim|^trim-\d+\/hole|^cage-1\/(bay|intake)/)) return [0, 8];
  if (all(/^(switch|pdu)\/|^chassis\/(psu|com|vga)|^jumper-\d+\/hole|\/aiom$|\/(ac|lc|osfp|ipmi|lan\d|port\d)$/)) return [180, 9];
  if (all(/^daughter-1\/slot/) && (highlightId?.startsWith('blank-') ||
      ids.every(id => !slotFrames.has(id)))) return [180, 12];
  if (all(bottomSocket)) {
    // Once the tray has been lifted, look into the service gap from below.
    return !loose && raisedTray() ? underTrayAngles : [0, 81];
  }
  if (all(/^daughter-1\/mcio|^main-1\/ra1$/)) return [0, 59];
  // Align the length of a small DIMM cluster with the wider screen axis.
  if (all(/^main-1\/dimm/) && box.max.x - box.min.x < 69 && width > height) return [90, 89];
  if (loose) return [0, 81];
  if (all(/^rail\/inner-|^(inner|brace|cover|cage|fanframe)-\d+\/hole|^bpframe-1\/hole[12]$/)) {
    const x = chassis.position.x;
    if (box.min.x > x || box.max.x < x) return [box.min.x > x ? 90 : -90, 12];
    // Both sidewalls must stay separated, including vertically paired holes.
    return [0, all(/^fanframe-/) ? 42 : 78];
  }
  if (all(/^chassis\/rear|^(nic|raid)-1\/hole$/)) return [180, 69];
  if (all(/^backplane-1\//)) return [180, 34];
  if (all(/^raid-1\/J/)) return [0, 27];
  if (all(/^riser-1\/.*-header$/)) return [-84, 45];
  if (all(/^main-1\/dimm|^daughter-1\/slot/)) return [0, 89];
  return [0, 82];
}
// A picker may have two levels (part, then port). Its single return
// pose lives only while the picker is open and has no hardware history.
function saveView() {
  // Reopening a picker while it is returning should keep the intended
  // view, not a transient point somewhere between the bench and rack.
  const end = flight?.end;
  const c = (end?.c ?? orbit.target).clone(), eye = camera.position.clone().sub(c);
  const yaw = end?.yaw ?? Math.atan2(eye.x, eye.z), tilt = end?.tilt ?? Math.asin(Kg(eye.y / eye.length(), -1, 1));
  const distance = end?.d ?? eye.length(), fov = end?.fov ?? camera.fov;
  const view = currentView, id = focusId, inspect = inspection, mask = closeup, exploded = spread;
  const blocked = [...obstructions], strands = [...feedStrands];
  return async (instant = false) => {
    if (spread !== exploded) { spread = exploded; refresh(); }
    focusId = id;
    inspection = inspect;
    closeup = mask;
    obstructions.clear();
    feedStrands.clear();
    for (const node of blocked) obstructions.add(node);
    for (const strand of strands) feedStrands.add(strand);
    setView(view);
    navigate(c, yaw, tilt, distance, instant, true, fov);
    // The presentation timestamp can trail performance.now() by a frame.
    // Wait for the returning flight itself, not a timer of equal duration.
    // A manual takeover or another view replaces that flight immediately.
    const returning = flight;
    while (returning && returning === flight && !disposed) {
      await new Promise(requestAnimationFrame);
    }
  };
}
let pickingSocket;
function aimTargets(ids, socket) {
  pickingSocket = socket;
  if (ids.length || actionFrame) endAction();
  // Completing the placement leaves the camera looking at the connector.
  // End its pick preference without closing the cutaway over the new plug.
  if (!ids.length && inspection && inspection === focusId) {
    aimed.clear();
    mark();
    return;
  }
  if (aimed.has(focusId)) focusId = null;
  aimed.clear();
  obstructions.clear();
  inspection = null;
  const group = new ln(), boxes = [];
  for (const id of ids) {
    const box = placementSeat(id, true)?.box || targetBox(id);
    if (!box || box.isEmpty() || aimed.has(id)) continue;
    aimed.add(id);
    boxes.push(box);
    group.union(box);
  }
  if (!aimed.size) { mark(); return; }
  const keys = [...aimed];
  const patchEnds = keys.every(id => patchTravel.has(id));
  const external = patchEnds || keys.every(id => patchJacks.has(id) || remote.has(id));
  // Include the empty port next to the parked plugs. A distant bench
  // must never force the entire aisle into the frame.
  const port = socket && placementSeat(socket)?.box;
  if (patchEnds && port && group.distanceToPoint(port.getCenter(new I())) < 565) {
    boxes.push(port);
    group.union(port);
  }
  const mid = group.getCenter(new I());
  const local = mid.clone().sub(chassis.position);
  const server = inChassis(local);
  const loose = !server && mid.x > 338;
  const cartEnds = patchEnds && loose;
  // An oblique view of the hanging IEC ends separates them from the
  // PCIe blanks of the fixed node behind them. Keep space for the boots
  // to approach the two outside inlets when the user chooses a jack.
  const acPlugs = patchEnds && !cartEnds && keys.every(id => /^ac-\d+\/near$/.test(id));
  const acInlets = keys.every(id => /^psu-\d+\/ac$/.test(id));
  const angles = cartEnds ? [0, 72] : acPlugs ? [180, 18] : acInlets ? [180, 13] :
    patchEnds && !keys.every(id => ibFront.test(id)) ? [180, 7] : placementAngles(keys, group, loose);
  const [yaw, tilt] = angles.map(on);
  const forward = cameraVector(yaw, tilt), right = new I(Math.cos(yaw), 0, -Math.sin(yaw));
  const up = new I().crossVectors(forward, right);
  const bounds = canvas.getBoundingClientRect(), workspace = canvas.closest('.workspace');
  const top = Math.max(...['.model-title', '#placement-guide'].map(selector =>
    (workspace?.querySelector(selector)?.getBoundingClientRect().bottom ?? bounds.top) - bounds.top));
  const bottom = bounds.bottom - (workspace?.querySelector('.dock')?.getBoundingClientRect().top ?? bounds.bottom);
  const slope = Math.tan(on(normalFov) * .5);
  // Reserve real screen space for the off-camera part list. Moving a
  // marker away from that list alone leaves its physical socket hidden.
  const list = workspace?.querySelector('.cart-options')?.getBoundingClientRect();
  const inset = list ? Math.min(width * .55, Math.max(0, list.right - bounds.left + 12)) : 0;
  const horizontal = slope * camera.aspect * Kg(1 - (80 + inset) / width, inset ? .28 : .68, .90);
  const vertical = slope * Kg(1 - 2 * (Math.max(top, bottom) + 23) / height, .31, .85);
  // Solve the perspective constraints per corner. The empty space between
  // widely separated groups must not contribute imaginary near corners.
  // Keep a whole power supply and its neighbours as landmarks, even
  // when there is a single matching plug or a very small LC ferrule.
  let distance = (acPlugs ? 139 : external ? 96 : 16) / Math.min(horizontal, vertical);
  if (acPlugs) distance = Math.max(distance, 918);
  if (server && keys.every(id => /^drive-\d+\/disk$/.test(id))) distance = Math.max(distance, 360);
  const approachBoxes = acInlets ? boxes.concat(boxes.map(b =>
    b.clone().translate(new I(0, 0, -112)).expandByScalar(16))) : boxes;
  const point = new I();
  for (const b of approachBoxes) for (let i = 0; i < 8; i++) {
    point.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).sub(mid);
    const radius = Math.max(Math.abs(point.dot(right)) / horizontal, Math.abs(point.dot(up)) / vertical);
    distance = Math.max(distance, point.dot(forward) + radius);
  }
  if (inset) mid.addScaledVector(right, -distance * slope * camera.aspect * inset / width);
  // Stay at the user's rear view if port and plugs already fit. In
  // particular don't turn the camera upside down to choose a hanging cord.
  const approach = acPlugs && port ? cameraVector(Math.PI, on(7)) : forward;
  if (external && !cartEnds && !flight && camera.getWorldDirection(new I()).dot(approach) < -.97 &&
      camera.position.distanceTo(mid) < Math.max(distance * 2, 1050) && boxes.every(box => {
        const p = projectPoint(box.getCenter(new I()));
        return p && p.x > inset + 60 && p.x < width - 60 && p.y > top + 46 && p.y < height - bottom - 46;
      }) && (!(acPlugs || acInlets) || keys.every(id => {
        // Test the visible surface before applying the pick assist for
        // empty jacks. An overlaid marker alone is not a clear view.
        const p = targetPoint(id);
        const surface = p && firstSurface(Math.floor(p.x), Math.floor(p.y));
        const hit = surface && hitId(surface);
        return hit === id || hit === id.split('/')[0];
      }))) { mark(); return; }
  setView(server ? 'iso' : loose ? 'table' : 'rack');
  focusId = keys[0];
  if (server && keys.length === 1 && keys[0] === 'main-1/jipmb1') return frameInlet(keys[0], boxes[0]);
  if (server && keys.length === 1 && (isFanHeader(keys[0]) || coolerHeader(keys[0]))) return frameFanHeader(keys[0], boxes[0]);
  if (server && keys.length === 1 && serviceEnd(keys[0])) return frameServiceEnd(keys[0], boxes[0]);
  if (server && (keys.every(isFanHeader) || keys.every(id =>
    definitions.get(id)?.kind === 'bp-power' || /^backplane-1\/power/.test(id)))) {
    distance = Math.max(distance, 238);
    inspectPlugs(keys, boxes, mid, yaw, tilt, distance);
  }
  if (server && keys.every(id => bottomSocket.test(id)) && raisedTray()) {
    return navigate(mid, yaw, tilt, Math.max(distance, underTrayDistance), false, true);
  }
  if (server && keys.every(isBoardFeed)) distance = Math.max(distance, 208);
  if (server && keys.every(id => /^(main|daughter)-1\/(mcio|gpu|ra1|stby)/.test(id))) {
    inspectThrough(keys, boxes, mid.clone().addScaledVector(forward, distance));
  }
  navigate(mid, yaw, tilt, distance, false, true);
}
// The eye can start inside a cable's bounds. In that case the ray exits
// behind the socket, even though the loom is between us and the socket.
function inspectThrough(keys, boxes, eye) {
  inspection = keys[0];
  obstructions.clear();
  feedStrands.clear();
  const feed = isBoardFeed(inspection);
  for (const node of sightObstacles(inspection, boxes, eye, feed ? 12 : 0)) {
    obstructions.add(node);
    if (feed && /^wire-2[1-8]$/.test(node.userData.partId)) {
      node.traverseVisible(mesh => { if (mesh.isMesh) feedStrands.add(mesh); });
    }
  }
}
function sightObstacles(id, boxes, eye, clearance) {
  const sight = ray.ray.clone(), centre = new I(), point = new I(), obstacles = new Set();
  const underTray = isBoardFeed(id) || id === 'battery-1' || id.startsWith('main-');
  sight.origin.copy(eye);
  for (const {id, kind, node} of geom.values()) {
    if (!/^(wire|gpu|bridge|sink|dimm|nic|raid)$/.test(kind) && !(kind === 'daughter' && underTray)) continue;
    const obstacle = targetBox(id)?.clone();
    if (!obstacle) continue;
    obstacle.expandByScalar(clearance);
    for (const b of boxes) {
      b.getCenter(centre);
      sight.direction.copy(centre).sub(eye).normalize();
      if (obstacle.containsPoint(eye) || (sight.intersectBox(obstacle, point) &&
          point.distanceToSquared(eye) < centre.distanceToSquared(eye))) {
        obstacles.add(node);
        break;
      }
    }
  }
  return obstacles;
}

// Keep the closest solid as the occluder. A work surface or a metal wall
// can block a click even if that surface has no action of its own.
const pickList = [], candidates = [], hit = [], point = new I();
const localRay = ray.ray.clone(), inverse = new ae();
function rebuildPickList() {
  let i = 0;
  root.updateMatrixWorld(true);
  root.traverseVisible(mesh => {
    // Multi-material meshes (e.g. the braided SAS jacket) have no
    // .visible flag on the array. They occlude and receive picks too.
    if (!mesh.isMesh || mesh.userData.ignorePick || mesh.material.visible === false) return;
    const g = mesh.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    const record = pickList[i] ??= { b: new ln() };
    record.mesh = mesh;
    record.b.copy(g.boundingBox).applyMatrix4(mesh.matrixWorld);
    i++;
  });
  pickList.length = i;
  dirtyPick = false;
}
function hitId(result) {
  const { object, faceIndex } = result;
  const terminal = object.userData.terminals?.find(r => 3 * faceIndex >= r.start && 3 * faceIndex < r.end)?.key;
  if (terminal && terminalSlots.has(terminal)) {
    const slot = terminalSlots.get(terminal);
    if (openings.has(slot)) return slot;
  }
  for (let n = object; n; n = n.parent) {
    if (identifiers.has(n)) return identifiers.get(n);
    const key = n.userData.control;
    if (controls.has(key)) return controls.get(key);
  }
  return null;
}
function intersectMesh(ray, mesh, hit) {
  const ranges = mesh.userData.pickRanges;
  if (ranges) {
    localRay.copy(ray.ray).applyMatrix4(inverse.copy(mesh.matrixWorld).invert());
    const geo = mesh.geometry;
    try {
      for (const r of ranges) if (localRay.intersectsBox(r.box)) {
        geo.setDrawRange(r.start, r.count);
        mesh.raycast(ray, hit);
      }
    } finally { geo.setDrawRange(0, Infinity); }
  } else mesh.raycast(ray, hit);
}
function firstSurface(x, y) {
  if (dirtyPick) rebuildPickList();
  camera.updateMatrixWorld();
  ray.setFromCamera(ndc.set(x / width * 2 - 1, 1 - y / height * 2), camera);
  return closestSurface(ray, fadeLevel);
}
function closestSurface(ray, hidden) {
  const eye = ray.ray.origin;
  candidates.length = 0;
  for (const record of pickList) {
    // repaint() briefly restores materials between two RAFs. The fade map
    // still describes the last presented frame during an input event.
    if (hidden.has(record.mesh) || !ray.ray.intersectBox(record.b, point)) continue;
    record.d = record.b.containsPoint(eye) ? 0 : point.distanceTo(eye);
    candidates.push(record);
  }
  candidates.sort((a, b) => a.d - b.d);
  let closest;
  hit.length = 0;
  for (const { mesh, d } of candidates) {
    if (closest && d > closest.distance) break;
    intersectMesh(ray, mesh, hit);
    for (const h of hit) if (h.distance >= camera.near && (!closest || h.distance < closest.distance)) closest = h;
    hit.length = 0;
  }
  return closest;
}
function pick(x, y) {
  const closest = firstSurface(x, y);
  let distance = closest?.distance ?? Infinity, chosen = closest && hitId(closest);
  const solid = chosen;
  // In placement mode the requested aperture wins over overlapping guides
  // and pins. Ordinary exploration still uses the closest solid as before.
  let target, nearest = Infinity;
  for (const id of aimed) {
    const seat = placementSeat(id);
    if (!seat || !ray.ray.intersectBox(seat.box, point)) continue;
    const d = point.distanceTo(camera.position);
    if (d < nearest) { nearest = d; target = id; }
  }
  if (target) return target;
  // A populated carrier is one candidate when choosing a bay. Picking
  // its SSD or lever outside the picker must remain independent.
  if (aimed.size && chosen) {
    if (aimed.has(chosen)) return chosen;
    const parent = definitions.get(chosen)?.owner || previous?.[1][chosen]?.split('/')[0];
    if (parent && aimed.has(parent)) return parent;
  }
  // A rear view can put a cord directly over its own strain relief.
  // Prefer the actual connector there, never a plug on a different
  // cable. The rest of the jacket still selects the whole cable.
  for (const end of cableEnds.get(chosen) ?? []) {
    if (!patchTravel.has(end)) continue;
    const box = targetBox(end);
    if (!box || !ray.ray.intersectsBox(box)) continue;
    const tip = targetPoint(end);
    if (tip && Math.hypot(x - tip.x, y - tip.y) <= 6) return end;
  }
  for (const [id, opening] of openings) {
    // A vacant bay is a virtual drop area. It must not swallow the
    // real plugs, keepers or smaller headers visible through the cutout.
    if (id.startsWith('chassis/psu') && solid && solid !== 'chassis' && solid !== 'rack') continue;
    if (id.startsWith('fanframe-1/fan') && /^(wire-|main-1\/fan|fanframe-1\/socket)/.test(chosen)) continue;
    // The rear aperture is an empty plane, not a solid wall. A real
    // connector visible through it must remain clickable from the aisle.
    if (id.startsWith('daughter-1/slot') && /^(wire|inlet|jumper)-/.test(chosen)) continue;
    // The crossbar screws use fixed case datums. With the bar on the
    // mat these virtual holes must not intercept a click into the bay.
    if (id.startsWith('brace-1/hole') && (out(previous[1]['brace-1']) || isBoardFeed(chosen))) continue;
    if (!ray.ray.intersectBox(opening.box, point)) continue;
    const d = point.distanceTo(camera.position);
    // The filler outline is empty space. A socket visible through
    // that outline under a raised tray is still the real pick surface.
    const throughWindow = bottomSocket.test(id) && /^daughter-1\/slot\d+B$/.test(chosen);
    if (d > (throughWindow ? closest?.distance ?? Infinity : distance) + opening.tolerance) continue;
    chosen = id;
    distance = d;
  }
  return chosen || null;
}
// A transparent obstructing member must also stop hiding the component
// from the hit test. Its position and all mechanical constraints stay intact.
const ghosts = new Map(), faded = new Map(), fadeLevel = new Map();
const ceilingMeshes = new Set();
for (const n of [networkShelf, rackCrown, ...rack.children.filter(n => n.name?.startsWith('U4')),
    ...installation.wiring.children.filter(n => n.userData.overhead)]) {
  n.traverse(m => { if (m.isMesh) ceilingMeshes.add(m); });
}
const routes = patch.rack.children.filter(m => m.userData.route);
// Cabinet furniture has no training state. Keep a per-node envelope so
// looking down on the service machine only ghosts levels in the way.
const neighbours = [...installation.nodes.children, ...installation.wiring.children,
  installation.uplinks].map(node => ({ node, box: bounds(node) }));
const cabinetRay = ray.ray.clone();
const manualSolids = new Set();
function protectManual(before, after) {
  manualSolids.clear();
  if (before === after || actionFrame) return;
  for (const id of Object.keys(after)) {
    if (before[id] === after[id]) continue;
    const owner = definitions.get(id)?.owner;
    const keep = m => { if (m.isMesh) manualSolids.add(m); };
    bindings.get(id)?.traverseVisible(keep);
    if (/^(wire|inlet|jumper)-/.test(owner)) parts.get(owner)?.traverseVisible(keep);
    for (const route of routes) if (identifiers.get(route) === owner) keep(route);
  }
}
// Keep progress separate from mesh materials. A pose update can restore or
// highlight a mesh while the camera is still easing past the obstruction.
function transparentCopy(material) {
  if (Array.isArray(material)) return material.map(transparentCopy);
  const copy = material.clone();
  copy.transparent = true;
  copy.depthWrite = false;
  // Composite one ghost surface per pixel. Otherwise 40 cooling fins or
  // eight servers above the subject would turn even a faint cutaway solid.
  const gl = renderer.getContext();
  copy.stencilWrite = true;
  copy.stencilFunc = gl.EQUAL;
  copy.stencilRef = 0;
  copy.stencilZPass = gl.INCR;
  return copy;
}
function setOpacity(material, original, factor) {
  if (Array.isArray(material)) material.forEach((m, i) => setOpacity(m, original[i], factor));
  else material.opacity = original.opacity * factor;
}
function updateCutaway(dt) {
  const delta = camera.position.clone().sub(orbit.target);
  const target = orbit.target, distance = delta.length();
  const projected = Math.hypot(delta.x, delta.z);
  const frame = Math.abs(target.x) < 338 && Math.abs(target.z) < 739 && distance < 3100;
  if (closeup && (distance > closeup.distance * 2 ||
      target.distanceTo(closeup.centre) > Math.max(24, closeup.distance * .42) ||
      camera.getWorldDirection(new I()).dot(closeup.axis) < .5)) closeup = null;
  const revealShot = actionFrame || closeup;
  // For an automatic close-up we have actual mesh intersections. The
  // broad aisle test is only for free orbit and chassis transfers.
  const inspectRack = !revealShot || actionFrame?.manual || /^chassis($|\/support$)/.test(focusId);
  const required = new Set(revealShot?.blockers);
  const fade = node => node?.traverseVisible(mesh => { if (mesh.isMesh) required.add(mesh); });
  const inspecting = inspection && inspection === focusId;
  const feed = inspecting && isBoardFeed(inspection);
  if (inspecting) {
    for (const node of obstructions) fade(node);
    // Connector housings share a parent with the crossing conductors.
    // An occupied neighbouring socket must still look occupied.
    const reveal = id => bindings.get(id)?.traverseVisible(mesh => required.delete(mesh));
    if (feed) {
      for (const [slot, id] of occupied) if (/^main-1\/gpu\d+$/.test(slot)) reveal(id);
      if (!aimed.size) reveal(isBoardFeed(highlightId) ? highlightId : focusId);
    } else if (!aimed.size) {
      reveal(occupied.get(focusId));
    }
  }
  // From above a racked chassis, U40–42 and the top rails otherwise fill
  // the entire viewport. Use the line of sight rather than a preset name,
  // so the cutaway also survives a manual orbit and a change in focus.
  if (frame && camera.position.y > 880 && target.y < 660) {
    const k = (930 - target.y) / delta.y;
    if (Math.abs(target.x + k * delta.x) < 540 && Math.abs(target.z + k * delta.z) < 780) {
      for (const m of ceilingMeshes) required.add(m);
    }
  }
  // Exploded layers sit in the clear aisle in front of U20–23. From
  // behind the rack the entire fixed stack is between us and those layers.
  if (spread && chassis.position.x < 300 && target.z > 380 && camera.position.z < 380) {
    const k = (380 - target.z) / delta.z;
    if (Math.abs(target.x + k * delta.x) < 320 && Math.abs(target.y + k * delta.y - 90) < 1040) fade(rack);
  }
  if (inspectRack && frame && (target.y < 750 || spread) && currentView !== 'rack' && chassis.position.x < 300) {
    cabinetRay.origin.copy(camera.position);
    cabinetRay.direction.copy(delta).normalize().negate();
    for (const {node, box} of neighbours) {
      if (spread && node.userData.u >= 24 ||
          (cabinetRay.intersectBox(box, point) && point.distanceToSquared(camera.position) < distance * distance)) fade(node);
    }
    if (camera.position.y > 900 && target.y < 660) {
      for (const m of routes) if (identifiers.get(m) === 'dac-1') required.add(m);
    }
  }
  if (inspectRack && frame && projected > 0) {
    for (const [key, node] of columns) {
      const [x, z] = key.split('/').map(Number);
      if (z > 0 && aimed.has('rail/outer-' + (x < 0 ? 1 : 2))) continue;
      const dx = x * 261 - target.x, dz = (z > 0 ? 374 : -444) - target.z;
      const lateral = Math.abs(dx * delta.z - dz * delta.x) / projected;
      const depth = (dx * delta.x + dz * delta.z) / projected;
      if (depth > 0 && depth < projected && lateral < Math.min(233, distance * .34)) fade(node);
    }
  }
  if (focusId && distance < 950 && !actionFrame) {
    const local = target.clone().sub(chassis.position);
    if (Math.abs(local.x) < 223 && Math.abs(local.z) < 359 && delta.y > 0 && local.y < 164) {
      if (!focusId.startsWith('cover-') && !out(previous?.[1]['cover-1'])) fade(parts.get('cover-1'));
      if (/^(wire|gpu|bridge|dimm|sink|daughter|cpu|main)-/.test(focusId) &&
          !out(previous?.[1]['brace-1'])) fade(parts.get('brace-1'));
    }
  }
  // This filter is last by design. A moving part can be attached to a
  // faded support, or rebound from a tray to another compatible opening.
  const keep = revealShot?.solids || manualSolids;
  if (actionFrame) {
    for (const id of actionFrame.moving) bindings.get(id)?.traverseVisible(m => {
      if (m.isMesh) keep.add(m);
    });
  }
  for (const mesh of required) if (keep.has(mesh) || manualSolids.has(mesh)) required.delete(mesh);
  const deltaFade = motion.matches ? 1 : Math.min(1, dt / .19);
  for (const mesh of new Set([...required, ...fadeLevel.keys()])) {
    const amount = fadeLevel.get(mesh) || 0;
    const next = keep.has(mesh) || manualSolids.has(mesh) ? 0 : required.has(mesh) ? Math.min(1, amount + deltaFade) : Math.max(0, amount - deltaFade);
    if (!next) {
      if (ghosts.has(mesh)) mesh.material = ghosts.get(mesh);
      ghosts.delete(mesh);
      fadeLevel.delete(mesh);
      continue;
    }
    fadeLevel.set(mesh, next);
    if (!ghosts.has(mesh)) ghosts.set(mesh, mesh.material);
    const source = ghosts.get(mesh);
    let copy = faded.get(mesh);
    if (!copy || copy.source !== source) {
      if (copy) for (const material of [copy.material].flat()) material.dispose();
      copy = {source, material: transparentCopy(source)};
      faded.set(mesh, copy);
    }
    mesh.material = copy.material;
    const opacity = feed && feedStrands.has(mesh) ? .37 : ceilingMeshes.has(mesh) ? .21 : .26;
    setOpacity(copy.material, source, fs(1, opacity, Ze(next, 0, 1)));
    if (next < 1) mark();
  }
}
const painted = new Map(), paints = new Map(), actionPaints = new Map();
function repaint() {
  for (const [mesh, material] of ghosts) mesh.material = material;
  ghosts.clear();
  for (const [mesh, material] of painted) mesh.material = material;
  painted.clear();
  const colours = actionFrame ? actionPaints : paints;
  const paint = original => {
    if (!original.emissive) return original;
    let mat = colours.get(original);
    if (!mat) {
      mat = original.clone();
      mat.emissive.setHex(actionFrame ? 0x449dff : 0x0368bf);
      mat.emissiveIntensity = actionFrame ? .18 : .35;
      colours.set(original, mat);
    }
    return mat;
  };
  const tint = m => {
    if (!m.isMesh || painted.has(m)) return;
    const original = m.material;
    painted.set(m, original);
    m.material = Array.isArray(original) ? original.map(paint) : paint(original);
  };
  if (actionFrame) {
    for (const id of actionFrame.moving) bindings.get(id)?.traverseVisible(tint);
  } else if (highlightId && highlightId !== 'rack') bindings.get(highlightId)?.traverseVisible(tint);
  mark();
}
function changed() {
  dirtyPick = true;
  repaint();
}
function mouse(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}
// Shift is a walking-speed modifier. Compensate for OrbitControls'
// built-in pan/rotate swap so dragging never changes meaning mid-walk.
const { LEFT: rotate, RIGHT: pan } = orbit.mouseButtons;
canvas.addEventListener('pointerdown', e => {
  const modified = e.ctrlKey || e.metaKey || e.shiftKey;
  orbit.mouseButtons.LEFT = modified ? pan : rotate;
  orbit.mouseButtons.RIGHT = modified ? rotate : pan;
}, { capture: true, signal });
canvas.addEventListener('pointerdown', e => {
  beginManual();
  pointer = { ...mouse(e), id: e.pointerId, button: e.button, dragged: !e.isPrimary };
  pickQueue = null;
  hover?.(null, 0, 0);
  canvas.style.cursor = 'grabbing';
}, { signal });
canvas.addEventListener('pointermove', e => {
  const at = mouse(e);
  if (pointer) {
    if (!pointer.dragged && Math.hypot(at.x - pointer.x, at.y - pointer.y) > 4) {
      pointer.dragged = true;
      showPivot();
    }
    return;
  }
  if (e.pointerType === 'touch') return;
  pickQueue = at;
  if (!frame) frame = requestAnimationFrame(tick);
}, { signal });
canvas.addEventListener('pointerup', e => {
  if (!pointer || pointer.id !== e.pointerId) return;
  const at = mouse(e), click = !pointer.dragged && pointer.button === 0 && Math.hypot(at.x - pointer.x, at.y - pointer.y) < 5;
  pointer = null;
  showPivot();
  canvas.style.cursor = 'grab';
  if (click) select(pick(at.x, at.y));
}, { signal });
canvas.addEventListener('pointercancel', () => { pointer = null; showPivot(); }, { signal });
canvas.addEventListener('pointerleave', () => {
  pickQueue = null;
  hovered = null;
  hover?.(null, 0, 0);
}, { signal });
canvas.addEventListener('dblclick', e => {
  const at = mouse(e), id = pick(at.x, at.y);
  if (id) focus(id);
}, { signal });
// OrbitControls consumes wheel events synchronously. Set the pivot first.
canvas.addEventListener('wheel', beginManual, { capture: true, passive: true, signal });
orbit.addEventListener('change', mark);
window.addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey || e.target?.closest?.('input,textarea,select,[contenteditable=true]') || document.querySelector('dialog[open]')) return;
  if (e.code === 'KeyF') {
    const id = highlightId || hovered;
    if (id && !e.repeat) focus(id);
    return;
  }
  if (e.key === 'Shift') fastWalk = true;
  if (!/^Key[WASDQE]$/.test(e.code) || e.repeat) return;
  if (!keys.size) {
    beginManual();
    clock = performance.now();
  }
  fastWalk = e.shiftKey;
  keys.add(e.code);
  showPivot();
  mark();
}, { signal });
window.addEventListener('keyup', e => {
  if (e.key === 'Shift') fastWalk = e.shiftKey;
  if (keys.delete(e.code) && !keys.size) stopWalk();
}, { signal });
window.addEventListener('blur', () => { pointer = null; stopWalk(); }, { signal });
function resize() {
  width = Math.max(1, canvas.clientWidth);
  height = Math.max(1, canvas.clientHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2, Math.sqrt(8294400 / (width * height))));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  if (actionFrame && !actionFrame.manual && !actionFrame.paused) fitAction(true);
  else if (aimed.size) aimTargets([...aimed], pickingSocket);
  mark();
}
const resizeObserver = new ResizeObserver(resize);
resizeObserver.observe(canvas);
resize();
view('iso', true);
function dispose() {
  disposed = true;
  pointer = null;
  stopWalk();
  input.abort();
  cancelAnimationFrame(frame);
  resizeObserver.disconnect();
  clearGuide();
  orbit.dispose();
  const resources = new Set([...paints.values(), ...actionPaints.values(), ...Array.from(faded.values(), entry => entry.material), ...painted.values(), ...ghosts.values()].flat());
  scene.traverse(n => {
    if (!n.isMesh) return;
    resources.add(n.geometry);
    for (const m of [n.material].flat()) {
      resources.add(m);
      if (m.map) resources.add(m.map);
    }
  });
  for (const resource of resources) resource.dispose();
  scene.environment?.dispose();
  renderer.dispose();
}
// A manual slide may skip frameAction, or the whole animation under
// reduced motion. Never let the exploded aisle offset replace a detent.
function foldForSlide(next) {
  if (spread && previous && previous[1].chassis !== next.chassis) {
    spread = false;
    setView(currentView);
  }
}
return {
  render(world) {
    clearGuide();
    foldForSlide(world);
    manualSolids.clear();
    place(world, world, null, 1);
    // A reduced-motion insertion can be committed before the next RAF.
    // Retire the pick mask for the old empty socket in the same turn.
    if (motion.matches && fadeLevel.size) updateCutaway(1);
  },
  transition(a, b, id, t) {
    if (id === 'chassis') foldForSlide(b);
    beginGuide(a, b, id, t);
    // A detached host has no valid installation path through the chassis.
    // Show the approach cue on its actual seat without moving a phantom part.
    if (actionFrame?.entries.some(e => e.atSeat && e.part === id)) { repaint(); return; }
    place(a, b, id, t);
    protectManual(a, b);
    trackStroke(t);
  },
  cabinetLabels() {
    if (focusId || flight || actionFrame || spread || aimed.size || highlightId || closeup) return [];
    const overview = currentView === 'rack';
    // The inner members are still running on the bearings at entry.
    const occupiedBay = chassis.position.x < 300 && chassis.position.z < 1080;
    if (!overview && (!occupiedBay || !['iso','front','rear'].includes(currentView))) return [];
    const labels = overview ? [...installation.labels] : [];
    const rear = camera.position.z < 0, side = rear ? -1 : 1;
    labels.push({id:'bay', title: occupiedBay ? 'U20–23 · 实训节点' : 'U20–23 · 空机位',
      detail: occupiedBay ? '其余 8 台为固定节点' : '实训节点已下架', color: '#246bef',
      point: [side * 229, 88, (occupiedBay ? chassis.position.z : 0) + side * 365] });
    return labels.flatMap(label => {
      const p = projectPoint(new I(...label.point));
      return p && p.x > 0 && p.y > 0 && p.x < width && p.y < height ? [{...label, ...p, overview}] : [];
    });
  },
  anchor, focus, view, dispose,
  saveView, aimTargets, targetPoint, contactAnchor, frameAction, guideOutOfView, suspendAction,
  endAction(keepView) { clearGuide(); clearDrivers(); playbackShot = null; endAction(keepView); },
  highlight(id) { if (id !== highlightId) { highlightId = id; repaint(); } },
};
