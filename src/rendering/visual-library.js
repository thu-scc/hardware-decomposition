const panelLead = harness.find(h => h.type === 'control'), bpFeeds = harness.filter(h => /^BP_PWR[12]$/.test(h.from));
const scene = new Jc(), root = Xe(scene), chassis = Xe(root), shell = Xe(chassis);
const parts = new Map(), rack = Xe(root), uprights = k_();
T_(shell, parts);
g_(shell, parts);
O_(shell, parts);
drawHarness(parts, shell);
buildFanFrame(shell, parts);
gpuBar(shell, parts);
serviceHardware(shell, parts);
riserHardware(shell, parts);
if (withRaid) raidCard(parts, shell);
installBlanks(shell, parts);
Fo(shell);
for (const [key, node] of parts) {
  Fo(node);
  node.userData.partId = key;
  chassis.add(node);
}
// Keep the four posts separate. Only the near post may obstruct a close
// inspection. Grouping happens before static meshes are batched by material.
const columns = new Map(), rackCrown = Xe(uprights);
rackCrown.userData.joint = true;
for (const node of [...uprights.children]) {
  const { x, z, y } = node.position;
  if (y > 850) { rackCrown.add(node); continue; }
  if (Math.abs(x) < 230 || Math.abs(z) < 285 || Math.abs(y) > 200) continue;
  const key = Math.sign(x) + '/' + Math.sign(z);
  if (!columns.has(key)) {
    const column = Xe(uprights);
    column.userData.joint = true;
    columns.set(key, column);
  }
  columns.get(key).add(node);
}
uprights.userData.joint = true;
rack.add(uprights);
const networkShelf = Xe(rack);
networkShelf.userData.joint = true;
const ports = { ...rackPower(rack, true), ...switchStack(networkShelf, true) };
Fo(rack);
const patch = cableHarness(rack, chassis, ports);
const installation = populateRack(rack, ports, patch);
const switchLamp = Xe(shell, -224.86, 35.5, 365.98);
const indicator = new Ui({ color: 0x43ffc0, toneMapped: false });
C(switchLamp, indicator, 0, 0, .14, 2.68, 1.53, .18, .08);
const plunger = shell.getObjectByName('front power button');
const button = Xe(shell, -229.9, 51.45, 366.95);
// Keep the original red plunger and its lettering visible through the hit disk.
const switchFace = new Ui({ color: 0xa92322, transparent: true, opacity: 0, depthWrite: false });
sl(button, new Za(3.39, 26), switchFace, 0, 0, 0);
const lab = items.some(p => p.id === 'h100/pcb') ? h100Station(root) : null;
if (lab) {
  lab.position.set(serviceDeskX + 42, rackFloor + 796, serviceDeskZ + 1534);
  const legs = Xe(lab);
  for (const x of [-315, 175]) for (const z of [-195, 195]) C(legs, 0x647b86, x, -402, z, 40, 788, 40, 3);
  Fo(legs);
}
const inner = buildInnerSlides(cutGroups.get('shell')), outer = buildOuterSlides(rack);
const liftCart = buildLiftCart(root);
for (const d of xe) {
  Fo(inner.nodes[d].base);
  Fo(outer.nodes[d].base);
}
const fastHardware = { parts: new Map() };
for (const key of joints.keys()) {
  if (!key.includes('/bolt')) continue;
  const id = key.startsWith('lid/') ? 'cover-1' : key.split('/')[0];
  if (!fastHardware.parts.has(id)) fastHardware.parts.set(id, { list: [] });
  fastHardware.parts.get(id).list.push({ key });
}
const desk = fixtureBoard(root, parts);
desk.table.position.set(serviceDeskX, 0, serviceDeskZ);
for (const j of joints.values()) j.apply();
for (const update of deskCordEnds) update(true);
const definitions = new Map(items.map(p => [p.id, p]));
const byDrawing = new Map(items.map(p => [p.mesh || p.id, p.id]));
const allSlots = new Set(items.flatMap(p => p.slots));
const physical = (key) => byDrawing.get(key) || (definitions.has(key) ? key : null);
const controls = new Map(), bindings = new Map(), identifiers = new WeakMap();
const boxes = new WeakMap();
const slotFrames = new Map();
const scratch = new ln();
function bounds(node, out = new ln()) {
  out.makeEmpty();
  node.updateWorldMatrix(true, true);
  node.traverseVisible(mesh => {
    if (!mesh.isMesh || mesh.userData.rackTail) return;
    const g = mesh.geometry;
    if (!g.boundingBox) g.computeBoundingBox();
    out.union(scratch.copy(g.boundingBox).applyMatrix4(mesh.matrixWorld));
  });
  return out;
}
function bind(id, node) {
  if (!id || !node) return;
  identifiers.set(node, id);
  bindings.set(id, node);
}
function assign(key, node) {
  const id = physical(key);
  if (id) {
    controls.set(key, id);
    bind(id, node);
  }
}
bind('chassis', shell);
bind('chassis/support', liftCart.deck);
identifiers.set(plunger, 'system');
bind('system', button);
for (const [key, node] of parts) assign(key, node);
for (const [key, j] of joints) assign(key, j.g);
for (const p of patch.items) {
  const { id, nearKey, farKey } = p.item;
  const key = 'patch/' + id + '/near';
  const base = id === 'ib' ? 'dac-1' : id.slice(0, -1) + '-' + id.at(-1);
  p.a = physical(key) || physical(nearKey) || base + '/near';
  p.b = physical(farKey) || base + '/far';
  bind(p.a, p.near);
  bind(p.b, p.far);
  controls.set(nearKey, p.a);
  controls.set(key, p.a);
  controls.set(farKey, p.b);
  p.original.visible = false;
}
const cableEnds = new Map();
for (const item of items) if (item.owner && item.slots.length) {
  if (!cableEnds.has(item.owner)) cableEnds.set(item.owner, []);
  cableEnds.get(item.owner).push(item.id);
}
const geom = new Map();
for (const [id, node] of parts) {
  const n = Number(id.split('-')[1]), kind = id.split('-')[0];
  const base = node.position.clone(), angle = node.quaternion.clone();
  const info = { id, n, kind, node, base, angle };
  geom.set(id, info);
  // In this drawing the daughterboard has single and double-width openings.
  // Coordinate meshes stay indexed by port number even after a card is moved.
  const port = {
    gpu: 'daughter-1/slot' + (n <= 4 ? n : n + 4), bridge: 'daughter-1/link' + n,
    dimm: 'main-1/dimm' + n, drive: 'cage-1/bay' + n, fan: 'fanframe-1/fan' + n,
    intake: 'cage-1/intake' + n,
    psu: 'chassis/psu' + n, cpu: 'main-1/cpu' + n, sink: 'main-1/sink' + n,
    nic: 'daughter-1/slot6', raid: 'daughter-1/slot8', ocp: 'main-1/aiom',
  }[kind];
  if (port) slotFrames.set(port, info);
}
const tray = new Map(desk.fast.map(({ key, q }) => [key, q]));
const capBins = new Map(desk.covers.map(({ key, q }) => [key, q]));
for (const q of [...tray.values(), ...capBins.values()]) q.visible = false;

// The bounds of a parked part are measured without its world translation.
// The printed mat is in millimetres, with an independent footprint per item.
function footprint(node, rz = 0, rx = 0, omit = []) {
  const before = node.position.clone(), rot = node.quaternion.clone();
  const hidden = omit.filter(g => g?.visible);
  for (const g of hidden) g.visible = false;
  node.position.set(0, 0, 0);
  node.rotation.set(rx, 0, rz);
  const b = bounds(node);
  const centre = b.getCenter(new I()), q = node.quaternion.clone();
  const origin = node.getWorldPosition(new I());
  const offset = origin.sub(centre.setY(b.min.y - .3));
  node.position.copy(before);
  node.quaternion.copy(rot);
  for (const g of hidden) g.visible = true;
  return { offset, q };
}
for (const info of geom.values()) {
  const { id, node, n, kind } = info;
  const slot = desk.landing(kind, n);
  if (!slot) continue;
  const [x, z, rz, rx] = slot;
  const bypass = kind === 'gpu' ? gpuCapKeys(n).map(key => joints.get(key).g) : [];
  const roll = kind === 'drive' ? Math.PI / 2 : rz;
  const { offset, q } = footprint(node, roll, rx, bypass);
  info.stow = { at: offset.add(new I(x, 0, z)), q };
  if (kind === 'drive' && joints.has(id + '/bolt1')) {
    const reverse = footprint(node, -Math.PI / 2);
    info.bottom = { at: reverse.offset.add(new I(x, 0, z)), q: reverse.q };
  }
}
// Parts with flat benches or independent pivots. Keep the socket geometries
// on their supports and move the actual inserts between them.
const mat = desk.table;
mat.position.y = rackFloor + 788;
const latch = (key, t) => {
  const link = joints.get(key);
  if (!link) return;
  link.t = link.target = Kg(t, 0, 1);
  link.apply();
};
const spareLocations = new Map();
for (const b of blankPieces) {
  b.slotId = 'daughter-1/slot' + b.slot + (b.side > 0 ? 'B' : '');
  b.holeId = b.nic ? 'nic-1/hole' : b.id === 'raid-1' ? 'raid-1/hole' :
    'chassis/rear' + b.slot + (b.side < 0 ? 'A' : b.side > 0 ? 'B' : '');
  spareLocations.set(b.slotId, b);
}
const blankModels = [...blankPieces].sort((a, b) => +b.resident - +a.resident || +b.gpu - +a.gpu ||
  a.slot - b.slot || a.side - b.side);
const holes = new Map(blankPieces.map(b => [b.holeId, b.bolt]));
const solids = items.filter(p => p.group === 'fasteners' && /\/bolt/.test(p.id));
for (const item of solids) {
  const partsOfKey = /^(.*)\/bolt(\d*)$/.exec(item.id);
  if (!partsOfKey || item.kind === 'rear-screw') continue;
  const id = partsOfKey[1], index = partsOfKey[2];
  holes.set(id + '/hole' + index, item.mesh || item.id);
}
const disks = [];
for (const item of items) {
  if (!/^(ssd|filler)-\d+$/.test(item.id)) continue;
  const j = joints.get(item.mesh);
  if (!j) continue;
  const i = Number(item.id.split('-')[1]) - 1;
  const g = j.g;
  const slot = new I(772 + (i % 6) * 79, 0, (i < 12 ? 70 : 1060) + Math.floor((i % 12) / 6) * 106);
  const flat = footprint(g, Math.PI / 2);
  disks.push({ j, item, slot: slot.add(flat.offset), q: flat.q });
}
const miscSlots = {
  battery: [cellTray[0], cellTray[2]], fanframe: [73, 955], bpframe: [-976, 1153, 0, -Math.PI / 2],
  backplane: [-490, 1153, 0, -Math.PI / 2],
};
for (const p of geom.values()) if (miscSlots[p.kind]) {
  const [x, z, rz, rx] = miscSlots[p.kind], flat = footprint(p.node, rz, rx);
  p.stow = { q: flat.q, at: flat.offset.add(new I(x, p.kind === 'battery' ? 3.2 : 0, z)) };
}
// The slide members are longer than the loose-parts bins. A raised rail
// shelf at the back leaves the entire printed lid area available for the lid.
const railShelf = Xe(mat, 0, 0, -1379);
C(railShelf, 0x758c94, 0, -12, 0, 958, 24, 192, 4);
for (const sign of xe) C(railShelf, 0x647b86, sign * 436, -402, 0, 35, 772, 35, 3);
Fo(railShelf);
const railSet = [];
for (const d of xe) {
  const i = d < 0 ? 1 : 2;
  for (const [kind, assembly] of [['inner', inner], ['outer', outer]]) {
    const id = kind + '-' + i, nodes = assembly.nodes[d], node = nodes.base;
    const moving = kind === 'inner' ? nodes.rail : node;
    bind(id, moving);
    if (kind === 'inner') {
      // Both paddles select the same two-handed operation. Keep the left
      // paddle as the shot anchor without taking over the entire slide.
      if (d > 0) identifiers.set(nodes.lever, 'chassis/release');
      else bind('chassis/release', nodes.lever);
      bind(id + '/slide', nodes.retainer);
    } else {
      bind(id + '/front', nodes.frontShoe);
      bind(id + '/lock', nodes.lever);
      bind(id + '/middle', nodes.middle);
      bind(id + '/rear', nodes.rearShoe);
      bind(id + '/reach', nodes.tail);
    }
    // The manufacturer-supplied bases keep their own assembly coordinates.
    // A separate parent carries the whole rail when it is off the rack.
    const pivot = Xe(moving.parent);
    pivot.add(moving);
    railSet.push({ id, d, i, kind, nodes, pivot });
    if (kind === 'inner') for (const [number, bolt] of nodes.bolts.entries()) {
      const key = id + '/bolt' + (number + 1);
      bolt.userData.at = bolt.position.clone();
      const bin = bolt.clone(true);
      bin.position.set(239 + 14 * (i - 1), 5.5, 554 + number * 18);
      bin.rotation.z = d * Math.PI / 2;
      bin.visible = false;
      mat.add(bin);
      tray.set(key, bin);
      bind(key, bolt);
    }
  }
}
const allCaps = items.filter(p => p.kind === 'cap');
const allPlates = items.filter(p => p.kind === 'blank');
for (const key of jumperIds) {
  const node = parts.get(key);
  bind(key + '/flange', node);
  bindings.set(key, node);
  for (const piece of node.children) if (piece.name.startsWith('PTG/')) bind(key, piece);
}
// The common lift transform is not the motherboard plug. A click on
// the jacket should still select the cable between the two housings.
identifiers.set(joints.get('wire-43/lift').g, 'wire-43');
bind('wire-43/lift', targets.get('wire-43/a').g);
bind('wire-43/pull', targets.get('wire-43/b').g);
// Actuators with no separate housing use the solid that moves with them.
for (const item of items) if (item.kind === 'lever' &&
  (!bindings.has(item.id) || !bindings.get(item.id).children.length)) {
  const body = targets.get(item.id)?.g;
  const host = body?.children.length ? body : bindings.get(item.id.split('/')[0]) || bindings.get(item.owner);
  if (host) bindings.set(item.id, host);
}
