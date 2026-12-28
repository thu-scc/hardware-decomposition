// Endpoints are real objects. A cable does not remember which port it used.
// The mechanical drawings provide the centre of each jack in its own frame.
const terminalSlots = new Map();
// Drawing coordinates are properties of the sockets, never of occupancy.
function socketNames(n) {
  if (n <= 20) return ['main-1/mcio' + n, n === 19 ? 'main-1/ra1' : 'daughter-1/mcio' + n];
  if (n <= 28) return ['main-1/gpu' + (n * 2 - 41), 'gpu-' + (n - 20) + '/power', 'main-1/gpu' + (n * 2 - 40)];
  if (n <= 38) return ['main-1/fan' + (n - 28), 'fanframe-1/socket' + [4,8,3,7,2,6,1,5][n - 29]];
  if (n <= 40) return ['main-1/bp' + (n - 38), 'backplane-1/power' + (n - 38)];
  if (n === 41) return ['main-1/sata', 'backplane-1/sata'];
  if (n === 42) return ['main-1/jf1', 'chassis/jp1'];
  if (n === 43) return ['main-1/stby', 'daughter-1/stby'];
  if (n === 44) return [withRaid ? 'raid-1/J17' : 'main-1/mcio10', 'backplane-1/nvme1'];
  return withRaid ? ['raid-1/J18', 'backplane-1/sasA', 'backplane-1/sasB'] : ['main-1/mcio20', 'backplane-1/nvme2'];
}
const fixedSockets = new Map();
for (const [key, socket] of harnessSockets) {
  const [id, end] = key.split('/');
  const slot = socketNames(Number(id.slice(5)))[['a','b','branch'].indexOf(end)];
  if (!slot || !allSlots.has(slot)) continue;
  terminalSlots.set(key, slot);
  const { owner, local, width, height, depth } = socket;
  const datum = local.clone().invert();
  const centre = new I().setFromMatrixPosition(datum);
  // The mating datum belongs to the lead. The visible lip of an MCIO
  // receptacle is 2.5 mm behind that datum, along its own insertion axis.
  const mouth = new I(0, 0, /\/(mcio\d+|ra1)$/.test(slot) ? -2.5 : depth).applyMatrix4(datum);
  const box = new ln().setFromCenterAndSize(new I(), new I(width, height, 4)).applyMatrix4(datum);
  fixedSockets.set(key, { owner, centre, mouth, size: box.getSize(new I()).toArray() });
}
const remote = new Map(), patchJacks = new Map(), patchTravel = new Map();
for (const [i, p] of patch.items.entries()) {
  const { type, id, n } = p.item;
  const port = type === 'ac' ? 'pdu/ac' + n : 'switch/' + p.b.split('/')[0];
  remote.set(port, ports[id]);
  // Stagger the two loose ends above and below each switch. Keep
  // the upper LC below the U42 feed and the RJ45 clear of both jacks.
  p.farRest = new I(...ports[id]);
  if (type === 'ac') p.farRest.x += Math.sign(p.farRest.x) * 44;
  if (type === 'lc') p.farRest.y += n === 1 ? 18 : -16;
  if (type === 'lan') p.farRest.y += n === 2 ? 28 : -32;
  p.local = p.origin.clone().sub(geom.get(p.item.owner).base);
  p.rot = p.near.quaternion.clone();
  const jack = type === 'lc' ? 'sfp-' + n + '/lc' : p.item.owner + '/' +
    (id === 'ipmi1' ? 'ipmi' : type === 'lan' ? 'lan' + n : type === 'ib' ? 'osfp' : 'ac');
  patchJacks.set(jack, p);
  if (type === 'lan') p.bank = ptgBanks[id === 'ipmi1' ? 2 : n - 1];
  // The housing extends well behind the small aperture. Keep its bounds
  // relative to the mating face, independent of where a loose lead rests.
  p.plugBox = bounds(p.near).translate(p.near.getWorldPosition(new I()).negate());
  patchTravel.set(p.a, { ib: -89, ac: -72, lc: -42, lan: -45 }[type]);
  patchTravel.set(p.b, { ib: 79, ac: -44, lc: -29, lan: -34 }[type]);
  p.pad = new I(serviceDeskX + deskW / 2 + 153 + 268 * (i % 2), mat.position.y + 15, 78 + 324 * Math.floor(i / 2));
  if (p.spare) p.peg = p.spare.position.clone();
  p.landings = [new I(-54, 0, 112), new I(54, 0, type === 'ib' ? -112 : 112), new I(-98, 0, 58)]
    .map(point => point.add(p.pad));
  for (const [leg, draw] of [p.run, p.second].entries()) if (draw) {
    const winding = coil(p, leg);
    draw.gather = path => gatherCord(path, winding, p.across, p.rise);
  }
  for (const m of patch.rack.children) if (m.isMesh && m.userData.control?.startsWith('patch/' + id + '/')) {
    m.userData.route = p.a.split('/')[0];
    bind(m.userData.route, m);
  }
}
const cart = Xe(root, serviceDeskX + deskW / 2 + 287, mat.position.y, 740);
C(cart, 0x68858a, 0, -11, 0, 559, 22, 1660, 5);
for (const d of xe) for (const z of [-781, 781]) C(cart, 0x5d6d77, d * 231, -405, z, 32, 785, 32, 3);
for (const d of xe) C(cart, 0x334751, d * 270, 4, 0, 14, 11, 1660, 2);
Fo(cart);
function routePatchCords(phase, mounted) {
  for (const [slot, position] of remote) opening(slot, root, position, [21, 15, 4], 1.4);
  // Contact springs belong to the jack, even when management and data
  // leads have traded places. Release them over the actual plug stroke.
  for (const bank of ptgBanks) bank.rotation.x = -ptgRJDeflection(45);
  for (const p of patch.items) {
    const { item, near, far, original, origin } = p;
    const { type, n } = item, a = phase(p.a), b = phase(p.b);
    const socket = mounted(p.a), remoteSlot = mounted(p.b);
    // The last plug must clear its socket before the whole run travels.
    // The same clock pays out the coil before seating the first plug.
    const free = Math.min(a, b), across = Ze(free, .58, 1);
    const pull = Ze(a, type === 'ac' ? 0 : .13, free ? .58 : .73), move = Ze(a, .63, 1);
    const end = Ze(b, type === 'ac' ? 0 : .13, free ? .58 : .75);
    if (type === 'lan' && patchJacks.has(socket))
      patchJacks.get(socket).bank.rotation.x = -ptgRJDeflection(-pull * patchTravel.get(p.a));
    original.visible = false;
    near.quaternion.copy(p.rot);
    // A released plug rests on the rack, independent of subsequent motion
    // of the chassis, card, transceiver or PSU that held its socket.
    if (move === 1) near.position.copy(origin);
    else {
      const owner = socket?.split('/')[0];
      if (type === 'lc') {
        const optical = joints.get('ocp-1/optic' + (Number(owner?.split('-')[1]) || n));
        optical.g.localToWorld(near.position.set(0, 0, sfpFace));
      } else {
        const host = geom.get(owner) || geom.get(item.owner);
        // The RJ45 latch orientation follows the socket, including the lower BMC port.
        const jack = patchJacks.get(socket) || p;
        host.node.localToWorld(near.position.copy(jack.local));
        if (jack !== p) near.quaternion.copy(jack.rot).slerp(p.rot, move);
      }
      // Clear the inlet and enter the cable's own lane before crossing
      // the other PSU cords. Keep the separate long transfer to the mat.
      const lateral = type === 'ac' && near.position.x < 300 ? Ze(move, .225, 1) : move;
      near.position.lerp(origin, lateral);
    }
    near.position.z += pull * patchTravel.get(p.a);
    // Park each pair on opposite sides of the jacks. The upper fibre
    // stays above the lower bend even when the two LC plugs swap ports.
    near.position.y += ({ ib: 55, ac: -78, lc: n === 1 ? -29 : 29, lan: item.id === 'ipmi1' ? -43 : n === 1 ? -31 : 41 })[type] * move;
    if (type === 'lc' && n === 2) near.position.x -= 12 * move;
    // Cross-patching the orange lead to an upper LAN jack takes it over
    // the adjacent latch before it drops into its own parking lane.
    const upper = item.id === 'ipmi1' && socket.startsWith('riser-1/lan');
    const crossover = upper ? Ze(near.position.x - 12 * move, 32.4, 35.8) * (1 - Ze(move, .32, .8)) : 0;
    if (upper) {
      near.position.x -= 22 * Ze(move, 0, .5) * (1 - Ze(move, .85, 1));
      near.position.y += 30 * Ze(move, 0, .2) * (1 - Ze(move, .71, 1));
    }
    if (type === 'lan') near.position.x += (item.id === 'ipmi1' ? -12 : n === 1 ? 9 : -7) * move;
    // Clear the vertical cable guides before lowering the plugs.
    if (type === 'ac') {
      near.position.x += (n <= 2 ? 1 : -1) * Ze(a, .62, .88) * 18;
      // Allow the boot to pass behind parked leads on its way across.
      near.position.z -= 26 * Ze(move, 0, .26) * (1 - Ze(move, .77, 1));
      near.position.y = fs(near.position.y, supplyLanes[n-1],
        Ze(move, 0, .3) * (1 - Ze(near.position.x, 300, 700)));
    }
    far.position.set(...(remote.get(remoteSlot) || ports[item.id]));
    if (b > .56) {
      // Clear the socket before moving sideways. When crossing to the
      // other PDU, pass behind the cable managers, not through them.
      const rest = Ze(b, .56, 1);
      const crossed = type === 'ac' && far.position.x * p.farRest.x < 0;
      const travel = 1 - rest, row = far.position.y;
      const deep = n % 2 === 0;
      far.position.lerp(p.farRest, crossed ? 1 - Ze(travel, .1, .75) : rest);
      if (item.id === 'ipmi1') {
        // When crossing the two port banks, pass below the row of
        // connected plugs. Adjacent jacks require no extra travel.
        const sweep = Ze(Math.abs(far.position.x - p.farRest.x), 45, 95) * Math.sin(Math.PI * rest);
        far.position.y -= 45 * sweep;
        far.position.z -= 10 * sweep;
      }
      if (crossed) {
        // Follow the cord's own shelf across the rack. Change height
        // at the posts, where the boot can clear the other three bends.
        const lift = Ze(travel, 0, .2), sweep = Ze(travel, .3, .5);
        far.position.y = fs(fs(p.farRest.y, supplyLanes[n-1], lift), row, Ze(travel, .6, .8));
        far.position.z -= (deep ? 100 * lift + 125 * sweep : 120 * sweep) * (1 - Ze(travel, .8, 1));
      } else if (type === 'ac' && deep && row !== p.farRest.y) {
        far.position.z -= 120 * Math.sin(Math.PI * rest);
      }
    }
    far.position.z += end * patchTravel.get(p.b);
    p.release(p.nearTabs, a, p.j.target);
    p.release(p.farTabs, b, joints.get(item.farKey).target);
    // The capped leg slides axially out of its fixed clip before the
    // disconnected harness crosses the aisle. Keep its jacket attached.
    if (p.spare) {
      p.spare.position.copy(p.peg);
      p.spare.position.z -= 52 * Ze(free, .32, .58);
    }
    // Solve the rack route before moving the plugs. The same transform
    // then carries the two ferrules and every point of the jacket.
    const pose = [...near.position.toArray(), ...far.position.toArray(), pull, move, end, across, crossover, p.spare?.position.z];
    if (!p.pose || pose.some((v, i) => v !== p.pose[i])) {
      p.pose = pose;
      p.across = across;
      p.rise = 340 * Math.sin(across * Math.PI);
      p.route(pull, move, end, crossover);
    }
    if (across) {
      near.quaternion.slerp(p.rot, across);
      near.position.lerp(p.landings[0], across).y += p.rise;
      far.position.lerp(p.landings[1], across).y += p.rise;
      if (p.spare) p.spare.position.lerp(p.landings[2], across).y += p.rise;
    }
  }
}
function coil(p, leg) {
  const { item: { type, n }, landings, pad } = p;
  const ib = type === 'ib', ac = type === 'ac', lc = type === 'lc';
  const d = lc ? leg ? 3.125 : -3.125 : 0;
  const tip = (which, node, x, y, z) => new I(x, y, z).applyQuaternion(node.quaternion).add(landings[which]);
  const a = ib && leg ? tip(2, p.spare, 0, 0, -38) :
    tip(0, p.near, d, ib || ac ? 0 : lc ? -.51 : -.7, ib ? -38 : ac ? -48 : lc ? -28.6 : -27.4);
  const b = ib ? tip(1, p.far, ...p.ends[leg]) :
    tip(1, p.far, -d, ac ? 0 : lc ? -.51 : -.7, ac ? -51 : lc ? -28.6 : -27.4);
  const knots = [a, a.clone().add(new I(0, 0, -26))];
  // The short AC leads make a U or one extra turn depending on
  // which of the two PDU outlets they reach from the installed PSU.
  const turns = ib ? 5 : ac ? (n === 1 || n === 4 ? .5 : 1.5) : 2.5;
  // Mean winding radii in mm, allowing for the two straight boots and
  // the extra length of the overhead DAC and the longer LC / LAN runs.
  const radius = ib ? 80.5 + leg : ac ? [86, 53, 56, 92.5][n - 1] : lc ? (n === 1 ? 81 : 78) : p.item.id === 'ipmi1' ? 88 : (n === 1 ? 73 : 76);
  for (let j = 0; j <= turns * 16; j++) {
    const theta = j * Math.PI / 8, t = j / (turns * 16);
    const r = radius + (ib ? 45 : 19) * (t - .5);
    knots.push(pad.clone().add(new I(-r * Math.cos(theta), -7 + leg * (ib ? 10 : 3) + 3 * t, -10 - r * Math.sin(theta))));
  }
  knots.push(b.clone().add(new I(0, 0, ib ? 26 : -26)), b);
  const curve = new Qa(knots);
  curve.arcLengthDivisions = 512;
  const points = curve.getSpacedPoints(192);
  // Excess slack bows out with the loops, never at the fixed ferrules.
  const slack = points.map((point, i) => point.clone().sub(a.clone().lerp(b, i / (points.length - 1))));
  const length = points.reduce((sum, point, i) => i ? sum + point.distanceTo(points[i - 1]) : sum, 0);
  return { points, slack, length };
}

function gatherCord(path, coil, t, lift) {
  if (t === 1) return coil.points;
  // Match by distance down the cord. The rack and cart drawings have
  // different numbers of rings and very different spacing at the bends.
  const arc = [0];
  for (let i = 1; i < path.length; i++) arc.push(arc[i - 1] + path[i].distanceTo(path[i - 1]));
  const length = arc.at(-1);
  let j = 1;
  const points = coil.points.map((end, i) => {
    const at = length * i / (coil.points.length - 1);
    while (j < arc.length - 1 && arc[j] < at) j++;
    const start = path[j - 1].clone().lerp(path[j], (at - arc[j - 1]) / (arc[j] - arc[j - 1] || 1));
    start.lerp(end, t).y += lift;
    return start;
  });
  if (!t) return points;
  // A straight blend shortens the lead where neighbouring bends cancel.
  // Keep this slack in the winding as it tightens during the transfer.
  const wanted = fs(length, coil.length, t), gap = new I(), tangent = new I();
  let lo = 0, hi = Math.min(1, 4 * Math.sqrt(t * (1 - t)));
  for (let k = 0; k < 10; k++) {
    const amount = (lo + hi) / 2;
    let span = 0;
    for (let i = 1; i < points.length; i++) {
      gap.subVectors(coil.slack[i], coil.slack[i - 1]);
      span += tangent.subVectors(points[i], points[i - 1]).addScaledVector(gap, amount).length();
    }
    if (span < wanted) lo = amount;
    else hi = amount;
  }
  for (let i = 1; i < points.length - 1; i++) points[i].addScaledVector(coil.slack[i], lo);
  return points;
}
// A screw's travel pivot belongs to the bore. Its numbered tray position
// and selectable identity stay with the screw when two screws trade places.
const cardPockets = new Map();
if (lab) for (const [key, j] of joints) if (/^h100\/(ear|load|rim)\d+$/.test(key)) {
  j.apply(1);
  cardPockets.set(key, j.g.position.clone());
  j.apply();
}
function solveCard(phase, mounted) {
  lab.visible = phase('gpu-1') === 1;
  const gpu = parts.get('gpu-1');
  gpu.visible = !lab.visible;
  bind('gpu-1', lab.visible ? lab.children[0] : gpu);
  if (!lab.visible) return;
  const axes = lab.children[0];
  // The board flips over after leaving the duct. Power and NVLink contacts
  // are soldered to that board, including when it is on the separate pad.
  const pcb = joints.get('h100/pcb');
  const onBoard = point => point.clone().sub(pcb.home);
  const power = bySocket.get('gpu-1/power');
  if (power) opening('gpu-1/power', pcb.g, onBoard(power.centre), power.size, .55);
  for (const [part, point, size] of [
    ['cooler', [5, 5, -45], [5, 81, 158]],
    ['pcb', [13.5, 5, -15], [3, 94, 230]],
    ['spring', [16, 5, -45], [3, 70, 65]],
    ['back', [18, 5, 0], [2, 96, 262]],
    ['bracket', [0, 5, -134], [38, 98, 3]],
  ]) opening('h100/' + part + '/seat', axes, point, size, .7, placementSeats);
  for (const [bank, part, count] of [['ear', 'bracket', 4], ['load', 'spring', 4], ['rim', 'back', 10]]) {
    const loose = Array.from({length: count}, (_, i) => 'h100/' + bank + (i + 1)).filter(id => mounted(id) === 'bench');
    for (let i = 1; i <= count; i++) {
      const key = 'h100/' + bank + i, slot = 'h100/' + part + '/hole' + i;
      const j = joints.get(key), occupant = occupied.get(slot), id = occupant || loose.shift();
      const tension = 'h100/tension' + i;
      const loosened = bank === 'load' ? .5 * phase(tension) : 0;
      const t = occupant ? fs(loosened, 1, phase(id)) : 1;
      latch(key, t);
      if (key !== id) {
        const travel = Ze(bank === 'load' ? 2 * t - 1 : t, .56, .87);
        j.g.position.addScaledVector(cardPockets.get(id).clone().sub(cardPockets.get(key)), travel);
      }
      bind(id, j.g);
      if (!occupant) opening(slot, joints.get('h100/' + part).g, j.home, [5.5, 5.5, 5.5], .7);
      if (bank === 'load') bindings.set(tension, j.g);
    }
  }
  for (let i = 1; i <= 3; i++) {
    const key = 'h100/cap' + i, slot = 'gpu-1/cap' + i, id = occupied.get(slot), j = joints.get(key);
    j.g.visible = !!id;
    if (id) {
      bind(id, j.g);
      latch(key, phase(id));
    } else opening(slot, pcb.g, onBoard(j.home).add(new I(0, 5, 0)), [6, 8, 42], .7);
  }
}

// The production loom drawings describe bends between two or three fixture
// datums. If a plug is seated in a different compatible jack, keep the metal
// and keyed housing rigid, and distribute the change along the flexible run.
// The deformation is a rendering pass over the current pose. Before posing
// again, return the shared strand buffers to the undistorted drawing.
const bySocket = new Map();
const wireEnds = new Map();
for (const [key, slot] of terminalSlots) {
  const [wire, side] = key.split('/');
  const suffix = wire === 'wire-41' ? (side === 'a' ? 'liftA' : 'liftB')
    : ({ a: 'lift', b: 'pull', branch: 'liftB' })[side];
  const id = wire + '/' + suffix, plug = bindings.get(id), socket = fixedSockets.get(key);
  bySocket.set(slot, socket);
  if (!plug) continue;
  // Socket and plug drawings share a terminal tag. Only the fixed socket
  // should pick an empty port after the detachable plug has moved away.
  plug.traverse(node => { delete node.userData.terminals; });
  const list = wireEnds.get(wire) || [];
  list.push({ id, plug, socket, slot });
  wireEnds.set(wire, list);
}
// The two keyed 8-pin drawings face opposite ways. Either physical branch
// can use either row. Bind the live branch to the matching rocker and keep
// the free half of the 13 mm fork beside its anchored mate when changing banks.
const gpuRuns = [];
for (const ends of wireEnds.values()) {
  const power = ends.find(end => definitions.get(end.id)?.kind === 'gpu-power');
  if (!power) continue;
  const pair = ends.filter(end => definitions.get(end.id)?.kind === 'gpu-feed');
  const seat = geom.get(power.slot.split('/')[0]);
  gpuRuns.push({ pair, power, seat, x: pair[0].socket.centre.x });
}
function alignGpuFeeds(phase, mounted) {
  for (const run of gpuRuns) {
    const { pair, power } = run;
    const anchor = pair.find(end => mounted(end.id) !== 'bench');
    const target = anchor && bySocket.get(mounted(anchor.id));
    const reverse = target && target.centre.z !== anchor.socket.centre.z;
    // Each drawing provides a reachable column/PCIe seat pair. Park a
    // loose end on the route of the remaining live socket, including when
    // the H100 has changed slots. Only a fully free loom goes to the mat.
    const card = mounted(power.id).split('/')[0];
    const seat = card !== 'bench' && slotFrames.get(mounted(card));
    const supply = target && gpuRuns.find(r => r.x === target.centre.x);
    const gpu = seat && gpuRuns.find(r => r.seat === seat);
    const boardRoute = supply || gpu || run, cardRoute = gpu || supply || run;
    const free = Math.min(phase(pair[0].id), phase(pair[1].id));
    const pull = phase(power.id), keep = 1 - Ze(Math.min(free, pull), unplugged, 1);
    // Release the keyed noses along their axes before moving sideways.
    const dx = (fs(boardRoute.x, cardRoute.x, Ze(free, .82, 1)) - run.x) * keep;
    power.gpuShift = (fs(cardRoute.seat.base.x, boardRoute.seat.base.x, Ze(pull, .82, 1)) - run.seat.base.x) * keep;
    for (const [i, end] of pair.entries()) {
      const id = pair[reverse ? 1 - i : i].id;
      controls.set(end.id, id);
      bind(id, end.plug);
      end.gpuShift = dx;
    }
  }
}
// Labels and sleeves can use the same cached geometry on several leads.
// A deformation must never write into another mesh's rest shape. Keep
// unique strand buffers in place: the cable solvers update them directly.
const sharedLoomBuffers = new WeakSet();
{
  const seen = new WeakSet();
  root.traverse(node => {
    const pos = node.geometry?.attributes.position;
    if (!pos) return;
    if (seen.has(pos)) sharedLoomBuffers.add(pos);
    seen.add(pos);
  });
}
const shifted = [], stretched = [];
function restoreLooms() {
  for (const { plug, position } of shifted) plug.position.copy(position);
  for (const { mesh, vertices, ranges } of stretched) {
    const geo = mesh.geometry;
    geo.attributes.position.array.set(vertices);
    geo.attributes.position.needsUpdate = true;
    mesh.userData.pickRanges = ranges;
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
  }
  stretched.length = shifted.length = 0;
}
// The long run is clipped to the right wall. Take up changes in length
// in the two legs of the front U bend, leaving the label and side run
// fixed. The two layers turn at different distances along the ribbon.
function redirectFeed(pos, stations, lower, board, front) {
  const ring = pos.count / stations.length;
  for (const [k, f] of stations.entries()) {
    const root = 1 - Ze(f, .014, .112);
    const turn = lower ? Kg((f - .56) / .34, 0, 1) : Kg((f - .52) / .25, 0, 1);
    const tip = lower ? Kg((f - .945) / .035, 0, 1) : Kg((f - .82) / .157, 0, 1);
    const dx = front.x * tip + (front.x - board.z) * .5 * (turn - tip);
    if (!root && !dx) continue;
    for (let i = k * ring; i < (k + 1) * ring; i++) {
      pos.setX(i, pos.getX(i) + dx);
      pos.setZ(i, pos.getZ(i) + board.z * root);
    }
  }
}
function fitLooms(phase, mounted) {
  for (const [wire, sockets] of wireEnds) {
    const host = parts.get(wire);
    const active = [];
    for (const { id, socket, slot, plug, gpuShift } of sockets) {
      if (gpuShift !== undefined) {
        if (gpuShift) active.push({ plug, delta: new I(gpuShift, 0, 0) });
        continue;
      }
      // A single unplugged ribbon end stays beside the live lane.
      // Return to the drawing's route only as the whole loom leaves.
      const mate = peerSlots.has(slot) && sockets.find(end => end.id !== id);
      const seat = mounted(id);
      const at = mate && seat === 'bench' ? peerSlots.get(mounted(mate.id)) : seat;
      const destination = bySocket.get(at);
      if (!destination) continue;
      const cooler = wire === 'wire-37' || wire === 'wire-38';
      if (at === slot && !cooler) continue;
      const start = socket.owner.localToWorld(socket.centre.clone());
      if (cooler) start.add(host.position);
      const delta = destination.owner.localToWorld(destination.centre.clone()).sub(start);
      const released = mate ? Math.min(phase(id), phase(mate.id)) : phase(id);
      delta.multiplyScalar(1 - Ze(released, .32, .97));
      if (delta.lengthSq() > .0001) active.push({ plug, delta });
    }
    if (!active.length) continue;
    const heads = sockets.map(({ plug }) => ({
      plug, centre: bounds(plug).getCenter(new I()),
      change: active.find(a => a.plug === plug)?.delta || new I(),
    }));
    // A fan lead's other end is permanently crimped to its heatsink.
    if (heads.length === 1) {
      const end = harness[Number(wire.slice(5)) - 1].points.at(-1);
      heads.push({ centre: host.localToWorld(new I(...end)), change: new I() });
    }
    host.updateWorldMatrix(true, true);
    const mainEnd = sockets.findIndex(end => end.slot.startsWith('main-1/bp'));
    const deform = mesh => {
      if (heads.some(h => h.plug === mesh)) return;
      if (!mesh.isMesh) {
        for (const child of mesh.children) deform(child);
        return;
      }
      const stations = mesh.userData.bpStation;
      if (!mesh.visible || !mesh.geometry.attributes.position || (mainEnd >= 0 && !stations)) return;
      if (sharedLoomBuffers.has(mesh.geometry.attributes.position)) mesh.geometry = mesh.geometry.clone();
      const geo = mesh.geometry, pos = geo.attributes.position;
      const inverse = mesh.matrixWorld.clone().invert();
      const local = heads.map(({centre, change}) => {
        const from = centre.clone().applyMatrix4(inverse);
        const offset = centre.clone().add(change).applyMatrix4(inverse).sub(from);
        return { from, offset };
      });
      stretched.push({ mesh, vertices: pos.array.slice(), ranges: mesh.userData.pickRanges });
      mesh.userData.pickRanges = null;
      const point = new I(), shift = new I();
      if (stations) {
        redirectFeed(pos, stations, wire === 'wire-40', local[mainEnd].offset, local[1 - mainEnd].offset);
      } else for (let i = 0; i < pos.count; i++) {
        point.fromBufferAttribute(pos, i);
        shift.set(0, 0, 0);
        let sum = 0;
        for (const { from, offset } of local) {
          const w = 1 / (4 + point.distanceToSquared(from)) ** 2;
          shift.addScaledVector(offset, w);
          sum += w;
        }
        point.addScaledVector(shift, 1 / sum);
        pos.setXYZ(i, point.x, point.y, point.z);
      }
      pos.needsUpdate = true;
      geo.computeBoundingBox();
      geo.computeBoundingSphere();
    };
    deform(host);
    for (const { plug, delta } of active) {
      shifted.push({ plug, position: plug.position.clone() });
      const endpoint = plug.getWorldPosition(new I()).add(delta);
      plug.position.copy(plug.parent.worldToLocal(endpoint));
    }
  }
}
