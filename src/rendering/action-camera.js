// A shot is a snapshot of the mechanical operation. Only the moving solids
// keep their live bindings. Never measure them again on the way to storage.
// The shot belongs to the current stroke. A manual preset can leave the
// shot without ending the stroke, including just before the Pause click.
let playbackShot = null, actionFrame = null, closeup = null;
function frameAction(ids, { instant = false, destination, moving = ids } = {}) {
  if (spread) { spread = false; refresh(); }
  playbackShot = closeup = null;
  aimed.clear();
  inspection = null;
  const entries = [], group = new ln();
  for (const id of new Set(ids)) {
    const box = (placementSeat(id)?.box || targetBox(id))?.clone();
    if (!box || box.isEmpty()) continue;
    const node = bindings.get(id);
    // Empty holes retain the working axis of the screw pivot after the
    // corresponding screw has been rebound to its storage pocket.
    const seat = recesses.get(node || joints.get(holes.get(id))?.g);
    seat?.node.updateWorldMatrix(true, false);
    const axis = seat?.axis.clone().transformDirection(seat.node.matrixWorld);
    const point = seat && node ? node.localToWorld(seat.axis.clone().multiplyScalar(seat.depth)) : box.getCenter(new I());
    entries.push({ id, box, axis, node, point });
    group.union(box);
  }
  if (!entries.length) { endAction(); return 0; }
  const centre = group.getCenter(new I()), local = centre.clone().sub(chassis.position);
  const server = Math.abs(local.x) < 265 && Math.abs(local.z) < 460 && Math.abs(local.y) < 400;
  const view = server ? 'iso' : centre.x > 338 ? 'table' : 'rack';
  const first = entries[0].id;
  const [yaw, tilt] = actionAngles(entries, group, view, destination, moving[0]).map(on);
  const boxes = entries.map(entry => actionBounds(entry, server));
  if (first === 'chassis') {
    // Two distinct strokes. Frame the detent or the entire lifted crossing,
    // including the aisle in front of the rack, in either direction.
    const transfer = destination === 'bench' || chassis.position.x > 300;
    const body = (x, y, z) => new ln().setFromCenterAndSize(new I(x, y + 89, z), new I(482, 182, 785));
    boxes.push(body(0, 0, 740));
    if (transfer) boxes.push(body(0, 135, 1181), body(mat.position.x, 135, 1181),
      body(mat.position.x, mat.position.y, mat.position.z));
    else boxes.push(body(0, 0, 0));
  }
  // Demonstrate the first captive screw close up. The remaining five have
  // a diagonal release order, which is easier to follow in one fixed view.
  const sink = first.match(/^(sink-\d+)\/bolt/), last = actionFrame?.entries[0].id;
  if (sink && last?.startsWith(sink[1] + '/bolt') && (last !== first || actionFrame.boxes.length > 1)) {
    boxes.push(targetBox(sink[1]).clone().expandByScalar(10));
  }
  // Aim at the jack when inserting, but keep the actual moving lead
  // opaque. A swapped plug need not have the same number as its jack.
  const owners = new Set(moving.map(id => definitions.get(id)?.owner).filter(Boolean));
  const activeRoutes = new Set(routes.filter(mesh => owners.has(identifiers.get(mesh))));
  const strands = new Set();
  for (const id of owners) if (id.startsWith('wire-')) {
    parts.get(id)?.traverseVisible(m => { if (m.isMesh) strands.add(m); });
  }
  const routing = /^(wire-\d+\/park|inlet-1\/route)$/.test(first);
  playbackShot = actionFrame = { entries, boxes, yaw, tilt, view, activeRoutes, strands, blockers: new Set(), routing,
    follow: destination === 'bench' && !!(drawOut[geom.get(first)?.kind] || liftOut[geom.get(first)?.kind] ||
      /^(blank|sfp)-\d+$/.test(first)), offset: new I() };
  setView(view);
  focusId = first;
  repaint();
  return fitAction(instant);
}
// Pausing also stops a camera move. A paused user can inspect any other
// area. Resume from the saved shot, not the part's half-carried position.
function suspendAction() {
  const saved = playbackShot;
  flight = null;
  if (saved) saved.paused = true;
  return () => {
    if (!saved) return 0;
    saved.paused = false;
    const same = actionFrame === saved && !saved.manual && !flight &&
      orbit.target.distanceTo(saved.origin.clone().add(saved.offset)) < .01 &&
      Math.abs(orbit.getDistance() - saved.distance) < .01;
    if (same) return 0;
    if (spread) { spread = false; refresh(); }
    saved.manual = false;
    actionFrame = saved;
    focusId = saved.entries[0].id;
    setView(saved.view);
    repaint();
    return fitAction(false);
  };
}
function endAction(keepView = false) {
  if (!keepView) closeup = null;
  if (!actionFrame) return;
  // When a user keeps inspecting a buried header, don't put the heat sink
  // back between the eye and the pins. This mask belongs only to this view.
  const { blockers, strands } = actionFrame;
  if (keepView && !flight && blockers.size && orbit.getDistance() < 850) {
    closeup = { blockers, strands, centre: orbit.target.clone(), distance: orbit.getDistance(),
      axis: camera.getWorldDirection(new I()) };
  }
  actionFrame = null;
  focusId = null;
  flight = null;
  repaint();
  updateCutaway(0);
}

function coolerHeader(id) {
  return definitions.get(id)?.kind === 'cooler-pwm' || /^main-1\/fan(9|10)$/.test(id);
}
function actionAngles(entries, group, view, destination, subject) {
  const { id, axis } = entries[0], kind = definitions.get(id)?.kind;
  const multiple = entries.length > 1;
  // On insertion the target is the empty seat. Use the operation's
  // physical object for the approach side on both legs of a repair.
  const work = definitions.get(subject)?.kind ?? kind;
  if (id === 'chassis') return destination === 'bench' || chassis.position.x > 300 ? [-12, 36] : [-56, 23];
  if (id === 'system') return [5, 6];
  if (/^(dac-1\/far|switch\/dac-)/.test(id)) return [24, -10];
  if (patchJacks.has(id) || /^(ac|lc|lan|dac)-|^(pdu|switch)\//.test(id)) return [multiple ? 180 : 205, multiple ? 6 : 14];
  if (/^wire-\d+\/lock\/b$/.test(id) || kind === 'fan-socket' || /^fanframe-1\/socket/.test(id))
    return multiple ? [-5, -78] : [axis?.z < 0 ? -142 : -38, -26];
  if (axis) {
    // Look obliquely along the bit. At normal incidence its grip would
    // completely cover a screw. Opposed sidewalls need one common view.
    if (entries.some(other => other.axis && axis.dot(other.axis) < .9)) return [0, 59];
    if (Math.abs(axis.x) > .9) return [Math.sign(axis.x) * 66, 25];
    if (Math.abs(axis.z) > .9) return [axis.z > 0 ? 27 : 153, 18];
    if (/^(gpu|nic|raid|blank)-/.test(id) || /^(rear|nic|raid)-screw$/.test(work)) return [163, 50];
    if (/^(sink|cpu)-/.test(id)) return [0, 73];
    if (/^(main|daughter|bpframe)-/.test(id)) return [0, 70];
    return [10, 57];
  }
  if (/^drive-\d+\/(left|right)$/.test(id)) return [-71, 36];
  if (/^(inner|outer)-/.test(id)) return [id.endsWith('-1') ? -77 : 77, 26];
  // Keep the bench oriented through all the neighbouring strokes.
  // In particular don't orbit to the opposite end between the rear
  // screws, three bridges and card, or each time a PWM lead is touched.
  if (coolerHeader(id)) return [0, 73];
  if (work === 'bridge' || work === 'gpu' || work === 'nic' || work === 'raid') return [161, 53];
  if (work === 'blank') return [161, 44];
  if (work === 'bp-root') return [162, 68];
  if (work === 'bp-power' || /^bp-(mcio|sas|sata)$/.test(work)) return [162, 38];
  if (work === 'pcie-root' || work === 'pcie-top') return [23, 61];
  if (/^raid-head/.test(work)) return [-111, 48];
  if (/^sfp-\d+\/bail$/.test(subject)) return [175, 14];
  if (allSlots.has(id)) return placementAngles(entries.map(e => e.id), group, view === 'table');
  if (view === 'table') return [5, 72];
  if (/^(wire-\d+\/park|inlet-1\/route)$/.test(id)) return [-65, 49];
  if (/^drive-\d+$/.test(id)) return [multiple ? 4 : 25, 14];
  if (/^(psu|ocp|sfp)-\d+$/.test(id)) return [multiple ? 175 : 158, 15];
  if (/^(drive|trim|intake|cage)-/.test(id)) return [multiple ? 0 : 9, 11];
  if (/^(sfp|psu|ocp|jumper|blank)-/.test(id)) return [multiple ? 180 : 194, 14];
  if (kind === 'bottom-root' || kind === 'aiom-root' || kind === 'direct-nvme') return [175, 73];
  if (kind === 'pcie-bottom') return [-84, -27];
  if (kind === 'aiom-ra') return [32, 49];
  if (kind === 'gpu-power') return multiple ? [0, 62] : [-42, 38];
  if (isBoardFeed(id)) return [0, 76];
  if (/^rear-(com|vga)/.test(kind)) return [-65, 35];
  if (/^(wire|inlet)-/.test(id)) return [9, 67];
  if (/^dimm-/.test(id)) return [0, 83];
  if (/^cpu-/.test(id)) return [13, 40];
  return [-13, 56];
}

function actionBounds({ id, box, axis }, server) {
  const centre = box.getCenter(new I());
  if (axis) {
    // Include the approach and the first few centimetres of the shank.
    const reach = id.includes('/lock/b') ? 12 : 32;
    return box.clone().expandByPoint(centre.addScaledVector(axis, reach)).expandByScalar(9);
  }
  if (id === 'chassis') return box;
  const size = box.getSize(new I());
  // Installation targets the socket. Reconstruct the seated plug there
  // so insertion gets the same oblique view and clearance as extraction.
  const jack = patchJacks.get(id);
  if (jack) {
    const plug = jack.plugBox.clone().translate(centre);
    plug.getCenter(centre);
    plug.getSize(size);
  }
  const stroke = patchTravel.get(jack ? jack.a : id);
  if (stroke) {
    centre.z += stroke / 2;
    size.z += Math.abs(stroke);
  }
  if (server && /^(drive|psu|ocp)-\d+$/.test(id)) {
    const front = id.startsWith('drive-');
    const stroke = drawOut[geom.get(id).kind];
    centre.z = front ? box.max.z + stroke / 2 : box.min.z - stroke / 2;
    size.z = stroke + 36;
  }
  const kind = geom.get(id)?.kind;
  if (coolerHeader(id)) {
    size.max(new I(41, 27, 43));
    centre.y += 5;
  }
  const rise = liftOut[kind] ?? (/^blank-\d+$/.test(id) ? liftOut.blank : 0);
  if (rise && !axis) { centre.y += rise * .34; size.y += rise * .68; }
  if (/^sfp-\d+$/.test(id)) { centre.z -= 31; size.z += 62; }
  if (/^jumper-\d+\/flange$/.test(id)) { centre.z += 18; size.z += 36; }
  if (/^(wire-\d+\/park|inlet-1\/route)$/.test(id)) size.max(new I(92, 116, 144));
  // Leave room for the handle to swing and the plug to clear its socket.
  const small = id === 'system' || /\/(front|rear|left|right|bail)$/.test(id);
  const span = small ? 21 : 29;
  size.max(new I(span, span * .8, span));
  if (/^(drive-\d+\/handle|cage-1\/bay)/.test(id)) size.z = 68;
  return new ln().setFromCenterAndSize(centre, size).expandByScalar(4);
}

function fitAction(instant) {
  const { boxes, yaw, tilt, entries, blockers } = actionFrame;
  const bounds = canvas.getBoundingClientRect(), workspace = canvas.closest('.workspace');
  const top = Math.max(...['.model-title', '.places'].map(selector =>
    (workspace?.querySelector(selector)?.getBoundingClientRect().bottom ?? bounds.top) - bounds.top));
  const bottom = bounds.bottom - (workspace?.querySelector('.dock')?.getBoundingClientRect().top ?? bounds.bottom);
  const slope = Math.tan(on(camera.fov) / 2);
  const horizontal = slope * camera.aspect * Kg(1 - 96 / width, .73, .86);
  const upper = slope * Kg(1 - 2 * (top + 27) / height, .28, .79);
  const lower = slope * Kg(1 - 2 * (bottom + 27) / height, .28, .79);
  const forward = cameraVector(yaw, tilt), right = new I(Math.cos(yaw), 0, -Math.sin(yaw));
  const up = new I().crossVectors(forward, right), group = new ln();
  for (const box of boxes) group.union(box);
  const mid = group.getCenter(new I()), p = new I();
  // Solve all four screen edges at each corner's perspective depth. Using
  // one enclosing box here wastes most of the frame on sparse parallel rows.
  let left = Infinity, rightmost = -Infinity, low = Infinity, high = -Infinity;
  for (const { min, max } of boxes) for (let i = 0; i < 8; i++) {
    p.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z).sub(mid);
    const x = p.dot(right), y = p.dot(up), z = p.dot(forward);
    left = Math.min(left, x - horizontal * z);
    rightmost = Math.max(rightmost, x + horizontal * z);
    low = Math.min(low, y - lower * z);
    high = Math.max(high, y + upper * z);
  }
  const fit = Math.max((rightmost - left) / (2 * horizontal), (high - low) / (upper + lower));
  // Prefer a common 210 mm working area for plugs and screws. Limit the
  // pullback for tiny parts and never crop a wider group or transfer.
  const context = 210 / Math.min(2 * horizontal, upper + lower);
  let distance = Math.max(fit, Math.min(fit * 2.6, context));
  const delta = camera.position.clone().sub(orbit.target), d = delta.length();
  // Pan without zooming between similar shots. A wider group in the
  // same direction (e.g. the remaining tray screws) can keep that scale
  // as long as it fits. Never borrow the paused user's inspection view.
  const adjacent = !flight && !actionFrame.origin;
  const aligned = adjacent && delta.normalize().dot(forward) > .99999;
  const widerGroup = aligned && fit > distance * .5 && d < distance;
  if (adjacent && d >= fit && (Math.abs(d - distance) < distance * .1 || widerGroup)) distance = d;
  mid.addScaledVector(right, (left + rightmost) / 2).addScaledVector(up, (low + high + (lower - upper) * distance) / 2);
  // Spend half the extra space on holding a stationary shot, keeping
  // neighbouring sockets away from the edges and the controls.
  const shift = orbit.target.clone().sub(mid), margin = (distance - fit) / 2;
  if (aligned &&
      d >= distance * .9 && d < distance * 1.18 && d - distance + margin + shift.dot(forward) >
        Math.max(Math.abs(shift.dot(right)) / horizontal, Math.abs(shift.dot(up)) / Math.min(upper, lower)) - .01) {
    mid.copy(orbit.target);
    distance = d;
    instant = true;
  }
  blockers.clear();
  actionBlockers(entries, mid.clone().addScaledVector(forward, distance), right, up, blockers);
  actionFrame.origin = mid.clone();
  actionFrame.distance = distance;
  return navigate(mid.add(actionFrame.offset), yaw, tilt, distance, instant, true);
}

// Follow the short working stroke, not the trip to the bench. For a
// rerouted plug the whole path is the work: keep it in view end to end.
// Recompute from the initial optical centre, never integrate screen deltas.
function trackStroke(progress) {
  const shot = actionFrame;
  if (!shot || shot.manual || shot.paused || flight || !(shot.follow || shot.routing)) return;
  if (!shot.routing && progress > .5) return;
  const first = shot.entries[0], box = targetBox(first.id);
  if (!box) return;
  const shift = box.getCenter(shot.offset).sub(first.box.getCenter(new I()));
  if (!shot.routing) shift.multiplyScalar(.32).clampLength(0, 66);
  orbit.target.copy(shot.origin).add(shift);
  camera.position.copy(orbit.target).addScaledVector(cameraVector(shot.yaw, shot.tilt), shot.distance);
  orbit.update();
}

// Probe the actual triangles, not the envelope of a bent cable. An envelope
// can enclose both the connector and a large empty space above its socket.
// Work only at the beginning of a shot and leave all mechanical pivots alone.
function actionBlockers(entries, eye, right, up, blockers) {
  if (entries[0].id === 'chassis' || entries[0].id === 'system') return;
  if (dirtyPick) rebuildPickList();
  const protectedMeshes = new Set(actionFrame.activeRoutes);
  for (const { node } of entries) node?.traverseVisible(m => { if (m.isMesh) protectedMeshes.add(m); });
  // The cooling fins and the overlapping braids cover not only the datum
  // but also the path above the plug. Open a window through the entire
  // obstructing assembly, keeping each moving housing opaque.
  const first = entries[0].id;
  if (coolerHeader(first)) {
    // The near lip crosses FAN9/10 half way through extraction even
    // when a ray to the seated connector fits through the slot.
    parts.get(fanFrameId)?.traverseVisible(m => { if (m.isMesh) blockers.add(m); });
  }
  if (isBoardFeed(first)) {
    for (const [slot, id] of occupied) if (isBoardFeed(slot)) {
      bindings.get(id)?.traverseVisible(m => { if (m.isMesh) protectedMeshes.add(m); });
    }
  }
  if (isBoardFeed(first) || /^(bottom-root|aiom-root|direct-nvme)$/.test(definitions.get(first)?.kind)) {
    const obstacles = sightObstacles(first, entries.map(e => e.box), eye, 12);
    for (const node of obstacles) node.traverseVisible(mesh => {
      if (mesh.isMesh && !protectedMeshes.has(mesh)) blockers.add(mesh);
    });
  }
  const sight = new jf(), hits = [];
  sight.ray.origin.copy(eye);
  const probe = point => {
    sight.far = eye.distanceTo(point) - 1.2;
    sight.ray.direction.copy(point).sub(eye).normalize();
    for (const { mesh, b } of pickList) {
      if (blockers.has(mesh) || protectedMeshes.has(mesh) || !sight.ray.intersectsBox(b)) continue;
      hits.length = 0;
      intersectMesh(sight, mesh, hits);
      if (hits.length) blockers.add(mesh);
    }
  };
  for (const { box, point: centre } of entries) {
    const size = box.getSize(new I()), span = Math.max(size.x, size.y, size.z);
    if (span > 165) continue;
    probe(centre);
    if (coolerHeader(first)) probe(centre.clone().add(new I(0, 12, 0)));
    if (entries.length > 8) continue;
    const reach = Math.min(6, span * .24);
    for (const direction of [right, up]) for (const sign of [-1, 1]) probe(centre.clone().addScaledVector(direction, sign * reach));
  }
}
