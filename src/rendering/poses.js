// Each pose is solved from the two world snapshots and a normalized clock.
// Animation never changes a connection and never moves the camera.
const slideZ = { 'rack/seated': 0, 'rack/middle': 370, 'rack/extended': 740,
  'rack/entry': 959, 'rack/aligned': 1181, bench: 1181 };
let version = 0, spread = false, previous;
// A shared PCIe slot has a second aperture at the rear when fitting a blank.
// Layered seats may also coincide (a cooler lies directly over a CPU).
// Keep these out of the ordinary pick list until the operator chooses a part.
const openings = new Map(), placementSeats = new Map();
const out = value => value === 'bench' || value === 'open';
const around = (u, a, b, c, d) => Ze(u, a, b) * (1 - Ze(u, c, d));
const normal = new Oe().quaternion;
function deskPoint(node, point) {
  return node.parent.worldToLocal(mat.localToWorld(point.clone()));
}
function toDesk(node, at, q, t, rise = 0) {
  if (!t) return;
  const target = deskPoint(node, at);
  if (rise && t < 1) {
    const high = node.getWorldPosition(new I());
    high.y += rise * Math.sin(t * Math.PI);
    node.position.copy(node.parent.worldToLocal(high));
  }
  node.position.lerp(target, t);
  if (q) {
    const rotation = node.parent.getWorldQuaternion(normal.clone()).invert().multiply(q);
    node.quaternion.slerp(rotation, t);
  }
}
// One datum for the open slot and for the electrical contact under a
// seated card. A live safety preview must not reopen an occupied slot.
function edgeContact({ kind, n }) {
  const x = kind === 'gpu' ? Ia[n - 1] + 13.5 : slotsX[kind === 'nic' ? 5 : 7];
  return new I(x, 59, -277);
}
const psuInlet = [-16.3, 2.8, -97];
function opening(id, frame, point, size, tolerance = .25, collection = openings) {
  if (!allSlots.has(id) || occupied.has(id)) return;
  const centre = point.isVector3 ? point : new I(...point);
  const box = new ln().setFromCenterAndSize(centre, new I(...size));
  frame.updateWorldMatrix(true, false);
  box.applyMatrix4(frame.matrixWorld);
  collection.set(id, { box, tolerance });
}
const frames = new Set([fanFrameId, frontFrameId]);
const frameOrder = [...geom.values()].sort((a, b) => +frames.has(b.id) - +frames.has(a.id));
// Keys here name mechanical pivots, not saved locations. Each spring belongs
// to its plug, including both independent branches of a Y harness.
const releaseFor = new Map();
for (const key of joints.keys()) {
  const match = /^(wire-\d+)\/(lift|liftA|liftB|pull)$/.exec(key);
  if (match) {
    const [, owner, end] = match;
    const branch = end === 'liftB' && joints.has(owner + '/clipC');
    const pad = owner + '/clip' + (branch ? 'C' : end === 'pull' || end === 'liftB' ? 'B' : 'A');
    if (joints.has(pad)) releaseFor.set(key, pad);
  }
  if (/^gpu-\d+\/plug$/.test(key)) releaseFor.set(key, key.replace('/plug', '/clip'));
}
const unplugged = .55;
// Separate the short removal from the transfer across the room. Both the
// lens and the mechanic use these clearances, in model millimetres.
const drawOut = { drive: 167, intake: 92, cage: 172, trim: 49, psu: 234, ocp: 163 };
const liftOut = { bridge: 19, battery: 9, dimm: 27, cpu: 108, fan: 99, sink: 51, blank: 124,
  cover: 84, gpu: 114, nic: 105, raid: 105, daughter: 66, main: 46, brace: 32, backplane: 45 };
function unseatCell(node, u) {
  // Lift the left edge while the opposite side is still retained in BT1.
  const tilt = .28 * around(u, .12, .27, .39, .59);
  latch('battery-1/clip', around(u, 0, .13, .23, .35));
  latch('battery-1/spring', Ze(u, .12, .27));
  node.rotation.z -= tilt;
  node.position.x += 10 * (1 - Math.cos(tilt)) - 3.8 * Ze(u, .25, .39);
  node.position.y += 10 * Math.sin(tilt);
}
let occupied = new Map();
function place(before, after, action, progress) {
  version++;
  restoreLooms();
  previous = [before, after, action, progress];
  openings.clear();
  placementSeats.clear();
  const t = Kg(progress, 0, 1);
  const phase = id => {
    const a = +out(before[id]), b = +out(after[id]);
    return a === b ? a : fs(a, b, t);
  };
  const mounted = id => after[id] === 'bench' && t < 1 ? before[id] : after[id];
  alignGpuFeeds(phase, mounted);
  occupied = new Map();
  for (const item of items) {
    const at = mounted(item.id);
    if (at && at !== 'bench' && item.slots.length) occupied.set(at, item.id);
  }

  // The slide mouths stay at z=713 while the inner members clear them.
  // Only move sideways after BOTH members are completely outside the rack.
  const transfer = phase('chassis');
  const pull = Math.max(spread ? 740 : 0, fs(slideZ[before.chassis], slideZ[after.chassis], Ze(t, 0, 1)));
  const cross = Ze(transfer, .16, .85);
  const height = 135 * around(transfer, 0, .16, .7, 1);
  chassis.position.set(mat.position.x * cross, mat.position.y * Ze(transfer, .85, 1) + height,
    fs(pull, mat.position.z, Ze(transfer, .65, 1)));

  // Roll the low deck underneath first. The lift supports the server from
  // the service stop to the handoff; the team carries it across the aisle.
  const support = transfer ? 1 - Ze(transfer, .43, .89) : phase('chassis/support');
  const cartZ = transfer ? slideZ['rack/aligned'] : Math.max(pull, 740);
  liftCart.pose(fs(1860, cartZ, Ze(support, 0, .66)), fs(-320, height, Ze(support, .66, 1)));
  const detent = Math.abs(pull - 740);
  const pressed = phase('chassis/release');
  const released = before.chassis === 'rack/extended' && after.chassis !== before.chassis;
  const paddle = released ? 1 - Ze(detent, 18, 34) : Math.max(Ze(pressed, 0, 1),
    pull < 740 ? around(pull, 718, 727, 739, 740) : around(pull, 740, 741, 749, 757));
  for (const { id, d, i, kind, nodes, pivot } of railSet) {
    const loose = phase(id);
    pivot.position.set(0, 0, 0);
    pivot.quaternion.identity();
    if (kind === 'inner') {
      // A detached inner rail still has its paddle, but cannot release a
      // chassis in the rack. Click it as part of that actual rail instead.
      identifiers.set(nodes.lever, loose || transfer ? id : 'chassis/release');
      const bolt = n => {
        const hole = id + '/hole' + n, screw = occupied.get(hole);
        const bolthead = nodes.bolts[n - 1];
        bolthead.position.copy(bolthead.userData.at);
        bolthead.quaternion.identity();
        const weight = screw ? 1 - .999 * driverTurn(phase(screw), unthreaded) : 0;
        if (screw) bind(screw, nodes.bolts[n - 1]);
        return weight;
      };
      inner(d, 1 - Ze(loose, 0, .29), 1 - Ze(phase(id + '/slide'), 0, 1), bolt(1), bolt(2), paddle);
      for (const n of [1, 2]) {
        const slot = id + '/hole' + n, key = occupied.get(slot), bin = tray.get(key);
        if (bin && phase(key) > unthreaded) {
          // First clear the side lip vertically. A diagonal flight from
          // the left wall to the screw bin would cross the closed lid.
          const u = (phase(key) - unthreaded) / (1 - unthreaded), head = nodes.bolts[n - 1];
          head.position.y += 133 * Ze(u, 0, .27);
          toDesk(head, bin.position, bin.quaternion, Ze(u, .27, 1), 201);
        }
      }
    } else {
      const extend = transfer === 1 ? Ze(phase(id + '/middle'), 0, 1) : Math.min(1, pull / 370);
      outer(d, Ze(phase(id + '/lock'), 0, 1), 1,
        1 - .68 * Ze(phase(id + '/front'), 0, 1) - .32 * Ze(loose, 0, .16),
        1 - Ze(phase(id + '/reach'), 0, 1), 1 - Ze(phase(id + '/rear'), 0, 1),
        extend, pull >= 1080 ? null : pull);
    }
    if (loose) {
      const slide = kind === 'inner' ? nodes.rail : nodes.base;
      const step = (i - 1) * 40 + (kind === 'inner' ? -61 : 18);
      const turn = normal.clone().setFromAxisAngle(new I(0, 1, 0), Math.PI / 2);
      const at = new I(kind === 'inner' ? -4 : 47, kind === 'inner' ? 19 : -49.7,
        -1379 + step + slide.position.x + d * (kind === 'inner' ? 221 : 230));
      if (kind === 'inner') {
        pivot.position.y = 158 * Ze(loose, .29, .47);
        toDesk(pivot, at, turn, Ze(loose, .47, 1), 215);
      } else {
        // Collapse both stages, then slide the free rail out horizontally
        // through U20–23. Only turn it after the tail passes the handles.
        // Cross the front aisle before moving back to the rail shelf.
        const dest = deskPoint(pivot, at);
        pivot.position.set(
          dest.x * Ze(loose, .54, .86),
          156 * Ze(loose, .54, .68) + (dest.y - 156) * Ze(loose, .85, 1),
          865 * Ze(loose, .16, .54) + (dest.z - 865) * Ze(loose, .73, .96));
        pivot.quaternion.slerp(turn, Ze(loose, .55, .81));
      }
    }
    if (kind === 'inner') for (const [j, bolt] of nodes.bolts.entries()) {
      opening(id + '/hole' + (j + 1), nodes.rail, bolt.userData.at, [4, 6.5, 6.5], 1);
    }
  }

  // Apply only pivots with independent controls. Springs and shoulders
  // belong to their moving part, and return as soon as the stroke ends.
  for (const [key, j] of joints) {
    const id = controls.get(key);
    if (!id || !Object.hasOwn(after, id) || tray.has(key) || capBins.has(key) ||
      key.endsWith('/ssd') || key.endsWith('/filler') || key.includes('/optic')) continue;
    // A complete lead is carried only after its final crimp clears the pins.
    const ends = cableEnds.get(definitions.get(id)?.owner);
    const carry = ends?.length > 1 && (ends.every(k => before[k] === 'bench') || ends.every(k => after[k] === 'bench'));
    const u = phase(id), local = carry ? Math.min(1, u / unplugged) : u;
    const pad = releaseFor.get(key);
    const release = pad && before[id] !== after[id] && after[id] === 'bench';
    // Pull the tab before moving the boot. The nose cams over its own
    // shoulder during insertion. No simultaneous pair lifts the loom early.
    if (pad) latch(pad, release ? around(local, 0, .24, .56, .84) : 0);
    j.t = recesses.get(j.g)?.captive ? driverTurn(u) : Ze(local, release ? .27 : 0, 1);
    j.target = +out(after[id]);
    j.apply();
  }
  // In a live PSU trial the inlet still has AC after the internal pins clear.
  const running = phase('system') < .43 && patch.items.some(p => p.item.type === 'ac' &&
    phase(p.a) < .5 && phase(p.b) < .5 && phase(mounted(p.a).split('/')[0]) < .15);
  indicator.color.setHex(running ? 0x43ffc0 : 0x252e35);
  const pressPower = around(phase('system'), 0, .31, .62, 1);
  plunger.position.z = -.83 * pressPower;
  button.position.z = 366.95 + plunger.position.z;
  switchFace.opacity = .18 * pressPower;
  for (const p of frameOrder) {
    const { node, id, kind, n, base, angle, stow } = p;
    if (kind === 'blank' || kind === 'wire' || kind === 'jumper') continue;
    const slot = mounted(id);
    const anchor = slotFrames.get(slot);
    const u = phase(id);
    node.position.copy(anchor?.base || base);
    node.quaternion.copy(anchor?.angle || angle);
    if (kind === 'cover') {
      const press = after[id] === 'bench' ? around(u, 0, .07, .14, .25) : 0;
      latch('lid/release', press);
      latch('lid/release2', press);
      node.position.z -= lidStroke * Ze(u, .07, .24);
    }
    if (kind === 'drive') {
      const hand = phase(id + '/handle');
      latch(id + '/release', after[id + '/handle'] === 'open' ? around(hand, 0, .16, .62, 1) : 0);
      latch(id + '/slide', Ze(hand, .22, 1));
    }
    if (kind === 'psu') {
      latch(id + '/release', after[id] === 'bench' ? around(u, 0, .06, .19, .3) : 0);
      latch(id + '/handle', around(u, 0, .11, .5, .84));
    }
    if (kind === 'intake' || kind === 'fan') {
      const [a, b] = kind === 'fan' ? ['release', 'release2'] : ['left', 'right'];
      const pressed = after[id] === 'bench' ? around(u, 0, .08, .22, .34) : 0;
      latch(id + '/' + a, pressed);
      latch(id + '/' + b, pressed);
    }
    if (kind === 'cpu') moveSP5(node, anchor?.base || base, 0, 0, anchor?.n || n);
    if (kind === 'fanframe') node.position.y += fanFrameStroke * Ze(phase(fanGuide), 0, 1);
    if (kind === 'daughter') node.position.y += aomServiceRise(phase(daughterKey + 'prelift'));
    if (kind === 'ocp') joints.get(id + '/release').flex?.(154 * Ze(u, 0, .27));
    if (kind === 'fan') {
      const frame = geom.get(fanFrameId);
      const movement = frame.node.position.clone().sub(frame.base);
      node.position.add(movement);
      node.userData.trayHeight = movement.y;
    }
    if (kind === 'backplane' || kind === 'inlet') {
      const holder = geom.get(frontFrameId);
      node.position.sub(holder.base).applyQuaternion(holder.node.quaternion).add(holder.node.position);
      node.quaternion.premultiply(holder.node.quaternion);
    }
    if (kind === 'battery') unseatCell(node, u);
    if (u && stow) {
      const front = ['drive', 'intake', 'cage', 'trim'].includes(kind);
      const rear = kind === 'psu' || kind === 'ocp';
      const exit = rear && chassis.position.z < 400 && chassis.position.x < 300;
      const clearance = liftOut[kind] ?? 68;
      const low = kind === 'cover' ? .22 : kind === 'battery' ? .32 : .09;
      if (front || rear) {
        node.position.z += (rear ? -1 : 1) * drawOut[kind] * Ze(u, low, .5);
        if (exit) node.position.z -= 414 * Ze(u, .5, .65);
        node.position.y += 218 * Ze(u, exit ? .62 : .5, .72);
      } else {
        if (kind === 'main') node.position.z += 17 * Ze(u, 0, .1);
        if (kind === 'bpframe') node.position.z -= 36 * Ze(u, 0, .1);
        if (kind === 'dimm') {
          // The lower edge clears the PWM and data leads by 85 mm,
          // while the upper edge is still below the 126 mm power loop.
          // Pass through that gap after the vertical socket stroke.
          const bay = anchor?.n ?? n;
          node.position.y += 70 * Ze(u, low, .46) + 148 * Ze(u, .55, .71);
          if (bay >= 5 && bay <= 18) node.position.z += 20 * Ze(u, .41, .56);
        } else if (kind === 'cpu') {
          // Slide the whole carrier out of the upright SP5 guides before
          // turning it. Hold it just above the sidewall during transfer.
          node.position.y += clearance * Ze(u, low, .5) + 57 * Ze(u, .48, .62);
        } else {
          node.position.y += clearance * Ze(u, low, .5);
          if (kind !== 'cover' && kind !== 'backplane') node.position.y += (218 - clearance) * Ze(u, .5, .71);
        }
      }
      const transit = Ze(u, .6, 1);
      const corner = exit ? Ze(u, .74, .93) : 0;
      if (exit) {
        node.position.x = fs(node.position.x, 533, Ze(u, .64, .77));
        node.position.z = fs(node.position.z, stow.at.z + mat.position.z - chassis.position.z, corner);
      }
      let destination = stow;
      if (p.bottom) {
        // Present the actual bores while the disk is in the tray, including
        // before its first screw. Roll to the label side to remove the disk.
        const disk = occupied.get(id + '/disk');
        const free = disk ? Ze(phase(disk), 0, .3) : 1;
        const { at, q } = p.bottom;
        destination = { at: at.clone().lerp(stow.at, free), q: q.clone().slerp(stow.q, free) };
        destination.at.y += 49 * Math.sin(free * Math.PI);
      }
      if (kind === 'cpu') {
        const height = node.position.y;
        toDesk(node, destination.at, destination.q, Ze(u, .55, .92));
        node.position.y = fs(height, deskPoint(node, destination.at).y, Ze(u, .80, 1));
      } else toDesk(node, destination.at, destination.q, exit ? Ze(u, .76, 1) : transit, 207);
    }
    if (spread && !u) {
      const tier = { cover: 620, brace: 514, bridge: 408, gpu: 246, nic: 233, raid: 233,
        riser: 93, daughter: 107, fan: 173, sink: 185, dimm: 94, cpu: 84, main: 38 };
      node.position.y += tier[kind] || 0;
      if (kind === 'drive') node.position.z += 198;
      if (kind === 'intake') node.position.z += 382;
      if (kind === 'ocp' || kind === 'psu') node.position.z -= 241;
    }
  }
  for (const id of fanFrameModules) refreshTabs('fan', id);
  for (const { j, item, slot, q } of disks) {
    const id = item.id;
    const mount = mounted(id)?.split('/')[0];
    const u = geom.get(mount)?.bottom ? Kg((phase(id) - .3) / .7, 0, 1) : phase(id);
    const support = joints.get(mount + '/face')?.g || mat;
    if (support !== j.g.parent) support.add(j.g);
    j.g.quaternion.identity();
    j.t = Ze(u, 0, .53);
    j.apply();
    if (support === mat) {
      j.g.position.copy(slot);
      j.g.quaternion.copy(q);
    } else if (u) {
      if (item.kind === 'filler') j.g.position.x += 38 * j.t;
      toDesk(j.g, slot, q, Ze(u, .51, 1), 119);
    }
  }
  // The transceiver datum is on the movable card. The LC shoulder is
  // evaluated afterwards, so the card can leave with either port populated.
  const ocp = parts.get('ocp-1');
  for (const n of [1, 2]) {
    const id = 'sfp-' + n, optic = joints.get('ocp-1/optic' + n);
    const socket = Number(mounted(id)?.at(-1)) || n, u = phase(id);
    const [x, y, z] = sfpPorts[socket - 1];
    optic.g.position.copy(ocp.position).add(new I(x, y, z - 62 * Ze(u, .03, .52)));
    optic.g.quaternion.identity();
    optic.dust.visible = false;
    if (u) {
      optic.g.position.y += 53 * Ze(u, .52, .67);
      toDesk(optic.g, new I(-287 - 22 * (n - 1), 4.5, -700), normal, Ze(u, .59, 1), 285);
    }
    opening('ocp-1/port' + socket, ocp, [x, y, z], [13.3, 8.7, 3], 1);
    opening(id + '/lc', optic.g, [0, -.45, sfpFace], [12.3, 7.6, 2], 1);
  }
  for (const [j, pos] of sfpPorts.entries()) opening('ocp-1/port' + (j + 1), ocp, pos, [13.4, 8.8, 3], 1);
  solveAccessories(phase, mounted);
  solveCables(phase, mounted);
  if (lab) solveCard(id => cardPhase(id, phase(id)), mounted);
  solveDrivers(before, after, phase);
  solveSockets();
  changed();
}
function refresh() { if (previous) place(...previous); }

function solveAccessories(phase, mounted) {
  // A screw is rendered either in the active hole or in a numbered pocket.
  // Resolve the identity of the screw occupying each hole anew after a swap.
  for (const [slot, drawing] of holes) {
    const fastener = joints.get(drawing);
    if (!fastener) continue;
    const id = occupied.get(slot);
    const u = id ? phase(id) : 1;
    fastener.g.quaternion.identity();
    latch(drawing, driverTurn(u, unthreaded));
    if (id) {
      fastener.g.visible = u < 1;
      bind(id, fastener.g);
      if (u > unthreaded && u < 1) {
        const bin = tray.get(definitions.get(id)?.mesh);
        if (bin) {
          fastener.g.visible = true;
          toDesk(fastener.g, bin.position, bin.quaternion, Ze(u, unthreaded, 1), 410);
        }
      }
    } else opening(slot, fastener.g.parent, fastener.home, [5.5, 5.5, 5.5], .92);
  }
  for (const screw of solids) {
    const bin = tray.get(screw.mesh || screw.id);
    if (!bin) continue;
    bin.visible = phase(screw.id) >= 1;
    if (bin.visible) bind(screw.id, bin);
  }
  for (const cap of allCaps) {
    const id = cap.id, slot = mounted(id), bin = capBins.get(cap.mesh);
    if (!bin) continue;
    bin.visible = phase(id) === 1;
    if (bin.visible) bind(id, bin);
  }
  for (const [key] of capBins) {
    const { id: gpu, j } = nvCapInfo(key), slot = gpu + '/cap' + (j + 1);
    const cap = occupied.get(slot), u = cap ? phase(cap) : 1;
    const pivot = joints.get(key);
    pivot.g.quaternion.identity();
    latch(key, 1 - Ze(u, 0, .41));
    if (cap) {
      bind(cap, pivot.g);
      const bin = capBins.get(definitions.get(cap)?.mesh);
      if (bin && u > .4 && u < 1) {
        pivot.g.visible = true;
        toDesk(pivot.g, bin.position, bin.quaternion, Ze(u, .4, 1), 89);
      }
    } else if (phase(gpu)) opening(slot, parts.get(gpu), pivot.home.clone().add(new I(0, 5, 0)), [7, 7, 46], .4);
  }
  for (const [i, plate] of allPlates.entries()) {
    const b = blankModels[i], u = phase(plate.id), slot = mounted(plate.id);
    if (!b) continue;
    const seat = spareLocations.get(slot) || b;
    const node = b.g;
    node.visible = true;
    node.position.set(seat.x, 108 + 157 * Ze(u, .04, .59), -364 - 43 * Ze(u, .46, .64));
    node.rotation.set(0, 0, 0);
    const at = new I(-1139 + 21 * i, 1.03, -666);
    const flat = normal.clone().setFromAxisAngle(new I(1, 0, 0), Math.PI / 2);
    toDesk(node, at, flat, Ze(u, .59, 1), 193);
    bind(plate.id, node);
  }
  const support = joints.get('riser-1/bracket');
  const u = phase('riser-1/bracket');
  if (u) {
    support.g.quaternion.identity();
    support.apply(Ze(u, 0, .41));
    toDesk(support.g, new I(-402, -4, -406), normal, Ze(u, .37, 1), 93);
  }
}

function solveCables(phase, mounted) {
  // The underside MCIO path first draws the free plug past the front
  // edge of the raised tray, then lifts both ends. Finish that stroke
  // before turning the braid into its flat desk pose, in either direction.
  const lowerExit = .55;
  for (const h of activeHarness) {
    const p = geom.get(h.id), { node, base, angle } = p;
    const ends = cableEnds.get(h.id) || [];
    const allOff = ends.length ? Math.min(...ends.map(phase)) : 0;
    const u = h.restCooler ? phase(h.device) : Ze(allOff, unplugged, 1);
    const carry = h.below ? Math.min(1, u / lowerExit) : u;
    const flat = Ze(u, h.below ? lowerExit : .34, .84);
    node.position.copy(base);
    node.quaternion.copy(angle);
    if (h.restCooler) {
      const owner = geom.get(h.device);
      node.position.add(owner.node.position).sub(owner.base);
      h.restCooler(Ze(u, .73, 1), 0);
      continue;
    }
    // First release the housing. Bend only the moving spans, and route the
    // entire loom to the mat only when every independent end is free.
    h.follow?.(carry, phase('daughter-1'));
    if (h.below) node.position.y += lowerCarryRise(carry);
    if (h.trayPose) {
      const frame = geom.get(fanFrameId);
      node.position.add(frame.node.position).sub(frame.base);
      h.trayPose(node.position, u);
    }
    h.poseRaid?.(new I(), u, 0, flat);
    h.poseStandby?.(u);
    h.moveSlim?.(new I(), u, 0);
    h.posePanel?.(new I(), u);
    h.poseBP?.(new I(), u, phase(frontFrameId));
    h.poseY?.(flat);
    h.parkLong?.(flat);
    h.parkBP?.(flat);
    h.parkPanel?.(flat);
    h.poseSlim?.(flat);
    if (spread && !u) node.position.y += 296;
    p.transfer = u;
  }
  flexStandby(joints.get('wire-43/pull').t);
  flexTail();
  for (const h of activeHarness) {
    const p = geom.get(h.id), u = p.transfer;
    if (!u || !p.stow) continue;
    let end = p.stow;
    if (u === 1 && p.flat) end = p.flat;
    else if (u > .6) {
      const [x, z, rz, rx] = desk.landing('wire', p.n);
      const flat = footprint(p.node, rz, rx);
      const at = p.stow.at.clone().lerp(flat.offset.add(new I(x, 0, z)), Ze(u, .6, .98));
      end = { at, q: flat.q };
      if (u === 1) p.flat = end;
    }

    if (!h.below) p.node.position.y += 188 * Ze(u, 0, .34);
    toDesk(p.node, end.at, end.q, Ze(u, h.below ? lowerExit : .29, 1), 200);
  }
  for (const id of jumperIds) {
    const p = geom.get(id), u = phase(id + '/flange');
    p.node.position.copy(p.base);
    p.node.quaternion.copy(p.angle);
    p.node.position.z += 36 * Ze(u, .04, .48);
    p.node.position.y += 199 * Ze(u, .48, .68);
    toDesk(p.node, p.stow.at, p.stow.q, Ze(u, .6, 1), 188);
  }
  fitLooms(phase, mounted);
  routePatchCords(phase, mounted);
}

function solveSockets() {
  // Use the near lip or guide pin. A large invisible hull over a vacant
  // assembly would intercept rays aimed at other parts inside the opening.
  const main = parts.get(mainId), riser = parts.get('riser-1'), cage = parts.get(cageId);
  opening('rack/seated', rack, [0, 87, 344], [404, 27, 6]);
  // A bare post is a mounting point for its rail, not a server stop.
  if (occupied.has('rail/outer-1') && occupied.has('rail/outer-2') && outer.nodes[1].middle.position.z > 369)
    opening('rack/extended', rack, outer.points(1).mouth, [20, 30, 36]);
  opening('chassis/cover', shell, [0, 176, 231], [390, 6, 9]);
  opening('chassis/brace', shell, [215, 164, -128], [10, 6, 30]);
  opening('chassis/main', shell, [0, 8, -38], [305, 7, 135]);
  opening('chassis/fanframe', shell, [0, 8, 147], [365, 9, 39]);
  opening('chassis/cage', shell, [0, 7, 329], [375, 9, 27]);
  opening('main-1/daughter', main, [156, 45, -164], [16, 13, 16]);
  // Match the PTG socket walls. Extending the aperture past the end
  // of the moulding makes the adjacent motherboard screw unreachable.
  opening('main-1/jslot1', main, [ptgEdge.x, 20.83, -146.9], [6.52, 5.66, 64.4]);
  opening('main-1/jipmb1', main, [inletSeat[0], inletSeat[1] + 8.4, inletSeat[2]], [5, 4, 12]);
  opening('riser-1/mount', riser, [58.47, 36, -221], [3, 8, 198]);
  opening('riser-1/com-header', riser, [48.61, 25.5, -303.8], [4, 7, 16]);
  opening('riser-1/vga-header', riser, [48.61, 14.8, -291.5], [4, 6, 17]);
  for (const jack of ['com', 'vga']) {
    const [x, y] = rearIO[jack];
    opening('chassis/' + jack, shell, [x, y, rearIO.face], [28, 12, 4]);
  }
  opening('cage-1/carrier', cage, [0, 87, 242], [385, 13, 12]);
  opening('bpframe-1/board', parts.get(frontFrameId), [0, 47, 246], [372, 53, 6]);
  for (let i = 1; i <= 3; i++) {
    opening('cage-1/intake' + i, cage, [intakeX(i - 1), 128, 362], [136, 72, 4]);
    if (i > 2) continue;
    const sign = i === 1 ? -1 : 1;
    opening('chassis/trim' + i, shell, [230 * sign, 30, 365], [16, 53, 6]);
    opening('rail/inner-' + i, shell, [220 * sign, 89, 98], [5, 28, 185]);
    opening('rail/outer-' + i, rack, outer.points(sign).frontPost[1], [12, 41, 10]);
  }
  for (const [id, p] of slotFrames) {
    const { kind, n, base } = p;
    if (occupied.has(id)) continue;
    if (kind === 'drive') opening(id, parts.get(cageId), [base.x, 43.5, 367.9], [16.5, 74, 2], 1);
    if (kind === 'psu') opening(id, shell, [base.x, 24, -365.5], [71, 39, 3], 1);
    if (kind === 'dimm') opening(id, parts.get(mainId), [base.x, mainY + 5.5, -4], [5.5, 4, 132], .64);
    if (kind === 'fan') opening(id, parts.get(fanFrameId), [base.x, 66, base.z], [94, 20, 69]);
    if (kind === 'cpu' || kind === 'sink') {
      const deferred = kind === 'sink' && !occupied.has('main-1/cpu' + n);
      opening(id, main, [base.x, mainY + 10, base.z], [64, 5, 74], .25, deferred ? placementSeats : openings);
    }
    if (kind === 'gpu' || kind === 'nic' || kind === 'raid') {
      opening(id, parts.get('daughter-1'), edgeContact(p), [9, 6, 90], 1);
    }
    if (kind === 'ocp') opening(id, shell, [base.x, base.y, -367], [88, 16, 3]);
    if (kind === 'bridge') {
      const pair = Math.floor((n - 1) / 3) * 2;
      const cards = [pair, pair + 1].map(i => occupied.get('daughter-1/slot' + (i < 4 ? i + 1 : i + 5)));
      // The bridge straddles both banks, even when the cards are exchanged
      // or raised vertically by the exploded view.
      const card = cards.find(key => key?.startsWith('gpu-'));
      const seat = base.clone();
      if (card) seat.y += parts.get(card).position.y - geom.get(card).base.y;
      // The bridge spans a pair. Until both cards are present there is
      // no physical bridge socket floating above an empty PCIe slot.
      const assembled = cards.every(key => key?.startsWith('gpu-'));
      opening(id, chassis, seat, [46, 12, 42], 1, assembled ? openings : placementSeats);
    }
  }
  for (const [id, p] of geom) {
    if (p.kind === 'drive') opening(id + '/disk', joints.get(id + '/face').g, [0, 0, -6], [14, 65, 96]);
    if (p.kind === 'psu') opening(id + '/ac', p.node, psuInlet, [28, 22, 3]);
  }
  for (const b of blankPieces) {
    if (b.side > 0 && occupied.get(b.slotId.slice(0, -1))?.startsWith('gpu-')) continue;
    opening(b.slotId, shell, [b.x, 108, -364], [b.w - 1, 104, 2], .25,
      openings.has(b.slotId) ? placementSeats : openings);
  }
  opening('nic-1/osfp', parts.get('nic-1'), cxPort, [19, 28, 4]);
  opening('riser-1/lan1', parts.get('riser-1'), ptgLan[0], [11, 13, 3]);
  opening('riser-1/lan2', parts.get('riser-1'), ptgLan[1], [11, 13, 3]);
  opening('riser-1/ipmi', parts.get('riser-1'), ptgLan[2], [11, 13, 3]);
  // BT1's fixed rim and spring are up to 5.71 mm above the PCB. The
  // empty seat starts at board level, not three millimetres below it.
  opening('main-1/bt1', parts.get(mainId), [bt1Datum[0], bt1Datum[1] + 3, bt1Datum[2]], [20, 6, 20]);
  for (const [key, slot] of terminalSlots) {
    const socket = fixedSockets.get(key);
    if (lab?.visible && slot === 'gpu-1/power') continue;
    if (socket) opening(slot, socket.owner, socket.mouth, socket.size, .55);
  }
}
