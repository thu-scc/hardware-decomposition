// One camera and one scene for the whole room. Draw only on a change, or
// while the operator is moving. The application owns the assembly clock.
const camera = new mn(32, 1, 1, 20000);
const renderer = new Ug({ canvas, antialias: true, alpha: true, stencil: true, powerPreference: 'high-performance' });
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
    const { start, end, time, duration, arc } = flight;
    const t = Ze((now - time) / duration, 0, 1);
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
    if (arc && tilt < on(30)) {
      // Cross the aisle above the mat, even when looking up at either end.
      const rise = Ze(start.c.distanceTo(end.c), 300, 870) * Math.sin(Math.PI * t) ** 2;
      tilt = fs(tilt, on(30), rise);
    }
    const direction = cameraVector(fs(start.yaw, end.yaw, t), tilt);
    camera.position.copy(orbit.target).addScaledVector(direction, distance);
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
function navigate(c, yaw, tilt, d, instant = false, action = false) {
  const startDir = camera.position.clone().sub(orbit.target);
  const start = { c: orbit.target.clone(), d: startDir.length(), yaw: Math.atan2(startDir.x, startDir.z),
    tilt: Math.asin(Kg(startDir.normalize().y, -1, 1)) };
  yaw = start.yaw + Math.atan2(Math.sin(yaw - start.yaw), Math.cos(yaw - start.yaw));
  tilt = Kg(tilt, -Math.PI / 2 + .001, Math.PI / 2 - .001);
  const end = { c, yaw, tilt, d: Kg(d, orbit.minDistance, orbit.maxDistance) };
  if (instant || motion.matches) {
    flight = null;
    orbit.target.copy(c);
    camera.position.copy(c).addScaledVector(cameraVector(yaw, tilt), end.d);
    orbit.update();
    updateCutaway(1);
  } else {
    const turn = Math.abs(start.yaw - yaw);
    const span = 2 * Math.tan(on(camera.fov) / 2);
    const arc = action ? Math.acosh(1 + ((start.d - end.d) ** 2 +
      2.56 * c.distanceToSquared(start.c) / (span * span)) / (2 * start.d * end.d)) : 0;
    const duration = action ? Kg(185 + Math.max(arc * 104, turn * 181, Math.abs(start.tilt - tilt) * 207), 250, 820) :
      Kg(280 + turn * 115 + Math.abs(Math.log(end.d / start.d)) * 88, 280, 820);
    flight = { start, end, time: performance.now(), duration, arc };
  }
  mark();
  return flight?.duration ?? 0;
}
function fitBox(b, yaw, tilt, padding = 1.26, instant = false) {
  const forward = cameraVector(yaw, tilt), right = new I(Math.cos(yaw), 0, -Math.sin(yaw));
  const up = new I().crossVectors(forward, right), mid = b.getCenter(new I());
  const p = new I(), slope = Math.tan(on(camera.fov) * .5);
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
      delta.length() * (mode === 'zoom-in' ? .76 : 1.32));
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
  if (currentView === 'rear') return fitBox(size, Math.PI, .012, 1.37, instant);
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
const ibAngles = [24, -10];
function focus(id) {
  endAction();
  if (id === 'rack' || id === 'chassis' || id === 'bench') return view(id === 'rack' ? 'rack' : id === 'bench' ? 'table' : 'iso');
  const box = targetBox(id)?.clone();
  if (!box) return;
  inspection = null;
  const c = box.getCenter(new I()), local = c.clone().sub(chassis.position);
  const onTable = c.x > 325, inServer = inChassis(local);
  const outerFace = /^(ocp|sfp|lan|lc|dac|ac|psu|riser|nic)-|\/aiom|\/port\d|\/lc$/.test(id);
  const front = /^(drive|intake|trim)-|\/bay\d/.test(id);
  const bolt = /bolt|hole/.test(id);
  let yaw = on(-14), tilt = on(64);
  if (/^rail\/(inner|outer)-/.test(id)) [yaw, tilt] = placementAngles([id], box, false).map(on);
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
  const size = box.getSize(new I()).max(new I(35, 27, 38));
  box.setFromCenterAndSize(c, size);
  setView(inServer ? 'iso' : onTable ? 'table' : 'rack');
  focusId = id;
  if (inServer && /^inner-[12]$/.test(id)) {
    const side = id.endsWith('1') ? -1 : 1;
    inspection = id;
    obstructions.clear();
    const rail = id.replace('inner-', 'outer-');
    if (previous[1][rail] !== 'bench') obstructions.add(bindings.get(rail));
    // Frame the web behind the paddle. The latch itself is a separate
    // pick target and must not steal a click aimed at the runner body.
    box.min.z -= 118;
    return fitBox(box, on(side * 84), on(8), 1.12);
  }
  if (inServer && (/^cpu-\d+$/.test(id) || id === 'battery-1')) {
    const tilt = on(77), distance = 390;
    inspectThrough([id], [box], c.clone().addScaledVector(cameraVector(0, tilt), distance));
    if (id.startsWith('cpu-')) obstructions.add(bindings.get(id.replace('cpu-', 'sink-') + '/tim'));
    return navigate(c, 0, tilt, distance);
  }
  if (inServer && isBoardFeed(id)) {
    // Both legs sit directly underneath a double-width accelerator.
    // Keep the eye above its shroud and the neighbouring branch in frame.
    const tilt = on(76), distance = 185;
    inspectThrough([id], [box], c.clone().addScaledVector(cameraVector(0, tilt), distance));
    return navigate(c, 0, tilt, distance);
  }
  fitBox(box, yaw, tilt, 1.6);
}
function inspectTip(id, point) {
  const target = targets.get(definitions.get(id)?.mesh);
  if (target?.g) point.copy(target.g.localToWorld(target.point.clone()));
}
function anchor(id) {
  const box = targetBox(id);
  if (!box) return null;
  if (id === 'chassis/release') {
    const side = camera.position.x < chassis.position.x ? -1 : 1;
    return projectPoint(contactPoint(id, side));
  }
  const p = box.getCenter(new I());
  if (/^drive-\d+\/(left|right)$/.test(id)) inspectTip(id, p);
  const local = p.clone().sub(chassis.position);
  if (Math.abs(local.x) < 260 && Math.abs(local.z) < 420) {
    if (/^drive-\d+$/.test(id)) p.z = box.max.z - 2;
    if (/^psu-\d+$/.test(id) || id === 'ocp-1') p.z = box.min.z + 3;
    if (id === 'ocp-1') p.x -= 20;
  }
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
const isBoardFeed = id => definitions.get(id)?.kind === 'gpu-feed' || /^main-1\/gpu\d+$/.test(id);
function placementSeat(id) {
  if (highlightId?.startsWith('blank-') && placementSeats.has(id)) return placementSeats.get(id);
  return openings.get(id) || placementSeats.get(id);
}
function targetPoint(id) {
  const seat = placementSeat(id);
  return seat ? projectPoint(seat.box.getCenter(new I())) : anchor(id);
}
function placementAngles(ids, box, loose) {
  const all = pattern => ids.every(id => pattern.test(id));
  if (all(/^h100\/bracket\//)) return [90, 16];
  if (all(/^riser-1\/hole/)) return [-90, 16];
  if (all(/^riser-1\/mount/)) return [90, 18];
  if (all(/^gpu-\d+\/power$/)) return [0, 57];
  if (all(/^rail\/outer-/)) return [ids[0].endsWith('1') ? 21 : -21, 9];
  if (all(/^rack\//)) return [-18, 19];
  if (all(ibFront)) return ibAngles;
  if (all(/^chassis\/trim|^trim-\d+\/hole|^cage-1\/(bay|intake)/)) return [0, 8];
  if (all(/^(switch|pdu)\/|^chassis\/(psu|com|vga)|^jumper-\d+\/hole|\/aiom$|\/(ac|lc|osfp|lan\d|port\d)$/)) return [180, 9];
  if (all(/^daughter-1\/slot/) && (highlightId?.startsWith('blank-') ||
      ids.every(id => !slotFrames.has(id)))) return [180, 12];
  if (all(/^daughter-1\/mcio(?:9|10|20)$/)) {
    // Once the tray has been lifted, look into the service gap from below.
    return !loose && parts.get('daughter-1').position.y > 90 ? [0, -37] : [0, 81];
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
function aimTargets(ids) {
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
    const box = placementSeat(id)?.box || targetBox(id);
    if (!box || box.isEmpty() || aimed.has(id)) continue;
    aimed.add(id);
    boxes.push(box);
    group.union(box);
  }
  if (!aimed.size) { mark(); return; }
  const keys = [...aimed], mid = group.getCenter(new I());
  const local = mid.clone().sub(chassis.position);
  const server = inChassis(local);
  const loose = !server && mid.x > 338;
  const [yaw, tilt] = placementAngles(keys, group, loose).map(on);
  const forward = cameraVector(yaw, tilt), right = new I(Math.cos(yaw), 0, -Math.sin(yaw));
  const up = new I().crossVectors(forward, right);
  const bounds = canvas.getBoundingClientRect(), workspace = canvas.closest('.workspace');
  const top = Math.max(...['.model-title', '#placement-guide'].map(selector =>
    (workspace?.querySelector(selector)?.getBoundingClientRect().bottom ?? bounds.top) - bounds.top));
  const bottom = bounds.bottom - (workspace?.querySelector('.dock')?.getBoundingClientRect().top ?? bounds.bottom);
  const slope = Math.tan(on(camera.fov) * .5);
  const horizontal = slope * camera.aspect * Kg(1 - 80 / width, .68, .90);
  const vertical = slope * Kg(1 - 2 * (Math.max(top, bottom) + 23) / height, .31, .85);
  // Solve the perspective constraints per corner. The empty space between
  // widely separated groups must not contribute imaginary near corners.
  let distance = 16 / Math.min(horizontal, vertical);
  const point = new I();
  for (const b of boxes) for (let i = 0; i < 8; i++) {
    point.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).sub(mid);
    const radius = Math.max(Math.abs(point.dot(right)) / horizontal, Math.abs(point.dot(up)) / vertical);
    distance = Math.max(distance, point.dot(forward) + radius);
  }
  setView(server ? 'iso' : loose ? 'table' : 'rack');
  focusId = keys[0];
  if (server && keys.every(isBoardFeed)) distance = Math.max(distance, 185);
  if (server && keys.every(id => /^(main|daughter)-1\/(mcio|gpu|ra1|stby)/.test(id))) {
    inspectThrough(keys, boxes, mid.clone().addScaledVector(forward, distance));
  }
  navigate(mid, yaw, tilt, distance);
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
    if (!mesh.isMesh || !mesh.material.visible || mesh.userData.ignorePick) return;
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
  candidates.length = 0;
  for (const record of pickList) {
    // repaint() briefly restores materials between two RAFs. The fade map
    // still describes the last presented frame during an input event.
    if (fadeLevel.has(record.mesh) || !ray.ray.intersectBox(record.b, point)) continue;
    record.d = record.b.containsPoint(camera.position) ? 0 : point.distanceTo(camera.position);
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
  for (const [id, opening] of openings) {
    if (!ray.ray.intersectBox(opening.box, point)) continue;
    const d = point.distanceTo(camera.position);
    if (d > distance + opening.tolerance) continue;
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
  if (frame && (target.y < 750 || spread) && currentView !== 'rack' && chassis.position.x < 300) {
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
  if (frame && projected > 0) {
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
  const tint = m => {
    if (!m.isMesh || painted.has(m) || Array.isArray(m.material) || !m.material.emissive) return;
    const original = m.material;
    let mat = colours.get(original);
    if (!mat) {
      mat = original.clone();
      mat.emissive.setHex(actionFrame ? 0x449dff : 0x0368bf);
      mat.emissiveIntensity = actionFrame ? .18 : .35;
      colours.set(original, mat);
    }
    painted.set(m, original);
    m.material = mat;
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
  else if (aimed.has(focusId)) aimTargets([...aimed]);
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
  },
  transition(a, b, id, t) {
    if (id === 'chassis') foldForSlide(b);
    beginGuide(a, b, id, t);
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
  aimTargets, targetPoint, frameAction, guideOutOfView, suspendAction,
  endAction(keepView) { clearGuide(); clearDrivers(); playbackShot = null; endAction(keepView); },
  highlight(id) { if (id !== highlightId) { highlightId = id; repaint(); } },
};
