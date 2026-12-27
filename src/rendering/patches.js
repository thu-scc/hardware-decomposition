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
const remote = new Map();
for (const [i, p] of patch.items.entries()) {
  const { type, id, n } = p.item;
  const port = type === 'ac' ? 'pdu/ac' + n : 'switch/' + p.b.split('/')[0];
  remote.set(port, ports[id]);
  p.local = p.origin.clone().sub(geom.get(p.item.owner).base);
  p.rot = p.near.quaternion.clone();
  p.pad = new I(serviceDeskX + deskW / 2 + 153 + 268 * (i % 2), mat.position.y + 15, 78 + 324 * Math.floor(i / 2));
  if (p.spare) p.peg = p.spare.position.clone();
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
  for (const p of patch.items) {
    const { item, near, far, original, origin, pad } = p;
    const { type, n } = item, a = phase(p.a), b = phase(p.b);
    const socket = mounted(p.a), remoteSlot = mounted(p.b);
    const pull = Ze(a, type === 'ac' ? 0 : .13, .73), move = Ze(a, .63, 1), end = Ze(b, 0, .75);
    const across = Ze(Math.min(a, b), .47, 1);
    const owner = socket?.split('/')[0];
    original.visible = false;
    near.quaternion.copy(p.rot);
    const face = origin.clone();
    if (type === 'lc') {
      const optical = joints.get('ocp-1/optic' + (Number(owner?.split('-')[1]) || n));
      optical.g.localToWorld(face.set(0, 0, sfpFace));
    } else {
      const host = geom.get(owner) || geom.get(item.owner);
      host.node.localToWorld(face.copy(p.local));
      if (type === 'lan' && socket && socket !== 'bench') {
        const index = +socket.at(-1) - 1;
        face.add(new I(...ptgLan[index])).sub(new I(...ptgLan[n - 1]));
        near.quaternion.copy(patch.items.find(q => q.item.type === 'lan' && q.item.n === index + 1).rot);
      }
    }
    near.position.copy(face).lerp(origin, move);
    near.position.z -= pull * ({ ib: 89, ac: 72, lc: 42, lan: 45 })[type];
    near.position.y += ({ ib: 55, ac: -110, lc: -29, lan: 41 })[type] * move;
    if (type === 'ac') near.position.x += (n <= 2 ? -1 : 1) * move * 13;
    far.position.set(...(remote.get(remoteSlot) || ports[item.id]));
    far.position.z -= end * ({ ib: -79, ac: 44, lc: 29, lan: 34 })[type];
    p.release(p.nearTabs, a, p.j.target);
    p.release(p.farTabs, b, joints.get(item.farKey).target);
    if (p.spare) p.spare.position.copy(p.peg);
    if (across) {
      const lift = 280 * Math.sin(across * Math.PI);
      near.position.lerp(pad.clone().add(new I(-54, 0, 112)), across).y += lift;
      far.position.lerp(pad.clone().add(new I(54, 0, type === 'ib' ? -112 : 112)), across).y += lift;
      if (p.spare) p.spare.position.lerp(pad.clone().add(new I(-98, 0, 58)), across).y += lift;
    }
    // Do not re-tessellate all nine jacket meshes on unrelated screw turns.
    const pose = [...near.position.toArray(), ...far.position.toArray(), pull, move, end, across];
    if (p.pose && pose.every((v, i) => v === p.pose[i])) continue;
    p.pose = pose;
    if (!across) p.route(pull, move, end);
    else coil(p);
  }
}
function coil(p) {
  const { near, far, spare, ends, item, pad, run, second } = p;
  const ib = item.type === 'ib', lc = item.type === 'lc';
  for (const i of (second ? [0, 1] : [0])) {
    const tip = (node, x, y, z) => new I(x, y, z).applyQuaternion(node.quaternion).add(node.position);
    const d = lc ? i ? 3.125 : -3.125 : 0;
    const nearTip = tip(ib && i ? spare : near, d, 0, ib ? -38 : item.type === 'ac' ? -48 : -28);
    const farTip = ib ? tip(far, ...ends[i]) : tip(far, -d, 0, item.type === 'ac' ? -51 : -28);
    const knots = [nearTip, nearTip.clone().add(new I(0, 0, -26))];
    for (let j = 0; j <= 16; j++) {
      const t = j * Math.PI / 4, radius = 67 + j * 1.48 + 5 * i;
      knots.push(pad.clone().add(new I(-radius * Math.cos(t), -7 + i * 6 + j * .83, -17 - radius * Math.sin(t))));
    }
    knots.push(farTip.clone().add(new I(0, 0, ib ? 26 : -26)), farTip);
    (i ? second : run)(ib ? knots : knots.map(v => v.toArray()));
  }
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
  const datum = socket.owner.localToWorld(socket.centre.clone());
  bySocket.set(slot, socket);
  if (!plug) continue;
  const list = wireEnds.get(wire) || [];
  list.push({ id, plug, socket, slot, datum });
  wireEnds.set(wire, list);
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
function fitLooms(phase, mounted) {
  for (const [wire, sockets] of wireEnds) {
    const host = parts.get(wire);
    const active = [];
    for (const { id, socket, slot, plug, datum } of sockets) {
      const at = mounted(id), destination = bySocket.get(at);
      if (!destination) continue;
      const movable = slot.startsWith('gpu-');
      const cooler = wire === 'wire-37' || wire === 'wire-38';
      if (at === slot && !movable && !cooler) continue;
      const start = movable ? chassis.localToWorld(datum.clone()) : socket.owner.localToWorld(socket.centre.clone());
      if (cooler) start.add(host.position);
      const delta = destination.owner.localToWorld(destination.centre.clone()).sub(start);
      delta.multiplyScalar(1 - Ze(phase(id), .32, .97));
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
    const deform = mesh => {
      if (heads.some(h => h.plug === mesh)) return;
      if (!mesh.isMesh) {
        for (const child of mesh.children) deform(child);
        return;
      }
      const geo = mesh.geometry, pos = geo.attributes.position;
      if (!pos || !mesh.visible) return;
      const inverse = mesh.matrixWorld.clone().invert();
      const local = heads.map(({centre, change}) => {
        const from = centre.clone().applyMatrix4(inverse);
        const offset = centre.clone().add(change).applyMatrix4(inverse).sub(from);
        return { from, offset };
      });
      stretched.push({ mesh, vertices: pos.array.slice(), ranges: mesh.userData.pickRanges });
      mesh.userData.pickRanges = null;
      const point = new I(), shift = new I();
      for (let i = 0; i < pos.count; i++) {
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
