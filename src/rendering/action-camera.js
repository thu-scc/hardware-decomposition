// A shot is a snapshot of the mechanical operation. Only the moving solids
// keep their live bindings. Never measure them again on the way to storage.
// The shot belongs to the current stroke. A manual preset can leave the
// shot without ending the stroke, including just before the Pause click.
let playbackShot = null, actionFrame = null, closeup = null;
const sp5Frame = /^cpu-(\d+)\/(?:force|rail)$/;
// The same menu can operate a rail metres away from the last selection.
// Keep a manual composition when it already includes the work. Do not
// leave the user looking at the empty mat while the server rolls away.
function guideOutOfView(id, to) {
  const mounting = allSlots.has(to);
  const external = patchJacks.has(to) || remote.has(to) || patchTravel.has(id);
  const rail = /^(chassis($|\/(support|release)$)|(outer|inner)-\d+)/.test(id);
  const bounds = canvas.getBoundingClientRect(), workspace = canvas.closest('.workspace');
  const top = (workspace?.querySelector('.model-title')?.getBoundingClientRect().bottom ?? bounds.top) - bounds.top;
  const bottom = (workspace?.querySelector('.dock')?.getBoundingClientRect().top ?? bounds.bottom) - bounds.top;
  const clipped = v => {
    const p = v && projectPoint(v.clone());
    return !p || p.x < 52 || p.x > width - 52 || p.y < top + 18 || p.y > bottom - 32;
  };
  // A projected centre can be right under the cursor while the head is
  // behind the cooler, or the opposite connector is behind the chassis.
  // Use the visible surface of the actual control, just as when picking.
  const needsAngle = (p, body) => {
    if (!p || clipped(p) || flight || spread) return true;
    const delta = camera.position.clone().sub(p);
    const span = delta.length() * 2 * Math.tan(on(camera.fov) / 2);
    const node = bindings.get(id);
    const screw = recesses.get(node);
    if (screw) {
      if (mounting || span > 420 || span < 128) return true;
      screw.node.updateWorldMatrix(true, false);
      const axis = screw.axis.clone().transformDirection(screw.node.matrixWorld);
      // The shank and the witness mark need headroom too. A nearby
      // screw can be visible just below the title while its bit is not.
      const reach = screw.bit === 'offset' ? 12 : screw.bit === 'compact' ? 37 :
        screw.bit === 'T20 deep' ? 177 : screw.bit === 'long' ? 164 : 112;
      // Looking straight down the driver hides the fastener under its
      // handle. An offset bit is already clear of the screw axis.
      const facing = delta.normalize().dot(axis);
      if (facing < .42 || (facing > .997 && screw.bit !== 'offset') ||
          clipped(p.clone().addScaledVector(axis, reach))) return true;
    }
    if (external && !(p.x > 338 && !inChassis(p.clone().sub(chassis.position)))) {
      const front = ibFront.test(mounting ? to : id);
      if (span < 135 || span > 940 || delta.normalize().z * (front ? 1 : -1) < .68) return true;
    }
    if (body) {
      const size = body.getSize(new I()).length();
      // The external-port check above already allows a wider view
      // for the full rear panel, including narrow desktop windows.
      if (size < 100 && (span < 42 || (!external && span > 630))) return true;
      if (size > span * 1.6) return true;
    }
    const screen = projectPoint(p.clone());
    const hit = firstSurface(screen.x, screen.y);
    if (!hit) return !mounting;
    if (mounting) return hit.distance + 5 < camera.position.distanceTo(p);
    for (let mesh = hit.object; mesh; mesh = mesh.parent) if (mesh === node) return false;
    return hitId(hit) !== id;
  };
  // A routing gesture sweeps between two distant endpoints. The CPU
  // carrier and a disk in a tray enter along a raised or inclined track.
  if (/^(wire-\d+\/park|inlet-1\/route|cpu-\d+|ssd-\d+)$/.test(id)) return true;
  if (!rail && !mounting) {
    // A menu can operate the opposite latch on a DIMM, or the other
    // end of a harness. The selected part can be metres from the stroke.
    const body = targetBox(id);
    const centre = hasGrip(id) ? contactPoint(id, 0) : body?.getCenter(new I());
    if (centre && isBoardFeed(id)) connectorTip(id, centre);
    return needsAngle(centre, body);
  }
  // An empty slot is only a few mm across. For upright cards include
  // the whole seated drawing and its vertical approach, as in playback.
  // A loose fastener is bound to its tray copy, which has no driver
  // recess. Use the destination bore before the first fitted pose.
  if (mounting && (holes.has(to) || drawOut[geom.get(id)?.kind] ||
      /^(gpu|nic|raid|dimm|blank|brace|daughter|main|riser)-\d+$/.test(id))) return true;
  const side = camera.position.x < chassis.position.x ? -1 : 1;
  if (id === 'chassis') {
    if (to === 'bench' || chassis.position.x > 300) return true;
    // After a transfer the whole room fits, but the bearing cage is
    // just a few pixels wide. Frame the mouth before the rails engage.
    const mouth = new I(side * 220, 89, 740);
    if (camera.position.distanceTo(mouth) * 2 * Math.tan(on(camera.fov) / 2) > 1350) return true;
    // Check both ends of the stroke, including the mouth of the race.
    return [chassis.position.z, slideZ[to]].some(z =>
      clipped(new I(0, 90, z + 380)) || clipped(new I(side * 220, 89, z - 309)));
  }
  if (id === 'chassis/support') return clipped(new I(0, -320, 2181)) || clipped(new I(0, 0, 1061));
  // A latch close-up can exclude the next screw or even the centre of
  // the loose rail. Check the mounted end of the stroke in both directions.
  if (mounting && !/^(inner|outer)-/.test(id)) {
    const aperture = placementSeat(to)?.box;
    return needsAngle(aperture?.getCenter(new I()), aperture);
  }
  if (/^(inner|outer)-\d+$/.test(id)) {
    // The full runner slides clear of both ends. A view fitted only to
    // the starting rail can lose it halfway across the rack.
    return true;
  }
  const grip = mounting ? placementSeat(to)?.box.getCenter(new I()) :
    contactPoint(id, id === 'chassis/release' ? side : 0);
  if (needsAngle(grip)) return true;
  const span = camera.position.distanceTo(grip) * 2 * Math.tan(on(camera.fov) / 2);
  if (id.endsWith('/middle')) return clipped(grip.clone().add(new I(0, 0, to === 'open' ? 370 : -370)));
  return span > 620 || (id === 'chassis/release' && Math.abs(camera.position.x - chassis.position.x) < 232);
}
function frameAction(ids, { instant = false, contact = false, destination, moving = ids, after } = {}) {
  if (spread) { spread = false; refresh(); }
  playbackShot = closeup = null;
  aimed.clear();
  inspection = null;
  const entries = [], group = new ln();
  // For insertion the empty aperture tells us *where*, but does not tell
  // us how much of the incoming board, cover or rail must fit in the shot.
  // Measure the real seated drawing synchronously, including swapped parts.
  // Never present or commit this temporary pose.
  const prior = previous;
  const mounting = after && prior && ids.some(id => allSlots.has(id) ||
    (after[id] === 'closed' && !targetBox(id)));
  const apertures = ids.map(id => placementSeat(id)?.box.clone());
  try {
    if (mounting) place(after, after, null, 1);
    for (const [i, id] of ids.entries()) {
      const part = moving[i] || id;
      const body = mounting ? targetBox(part)?.clone() : null;
      // Invalid attempts can target e.g. a PCIe slot on a detached board.
      // A normal seated pose would send the part to the empty chassis.
      const aperture = apertures[i];
      const atSeat = contact && mounting && aperture && (!body || !body.clone().expandByScalar(45).intersectsBox(aperture));
      const box = atSeat ? aperture : body || aperture || targetBox(id)?.clone();
      if (!box || box.isEmpty()) continue;
      const node = bindings.get(mounting && !atSeat ? part : id);
      const seat = recesses.get(node || joints.get(holes.get(id))?.g);
      seat?.node.updateWorldMatrix(true, false);
      const axis = seat?.axis.clone().transformDirection(seat.node.matrixWorld);
      const point = seat && node ? node.localToWorld(seat.axis.clone().multiplyScalar(seat.depth)) : box.getCenter(new I());
      if (!atSeat && hasGrip(part)) inspectTip(part, point);
      if (!atSeat && isBoardFeed(part)) connectorTip(part, point);
      entries.push({ id, part, box, axis, node, point, atSeat, seated: !!body && !atSeat });
      group.union(box);
    }
  } finally {
    if (mounting) place(...prior);
  }
  if (!entries.length) { endAction(); return 0; }
  // A loose plug can be behind a different obstruction from the empty
  // jack. Keep both in sight when a rejected insertion springs back.
  if (contact && mounting) for (const entry of entries) {
    const rest = targetBox(entry.part);
    if (!rest) continue;
    const p = rest.getCenter(new I()), kind = definitions.get(entry.part)?.kind;
    // The two levels on the drive backplane are farther apart than
    // adjacent board headers. A swapped lead can spring to either level.
    if (entry.box.distanceToPoint(p) < 60 || (kind === 'bp-power' && inChassis(p.sub(chassis.position))))
      entry.rest = rest.clone();
  }
  const centre = group.getCenter(new I()), local = centre.clone().sub(chassis.position);
  const server = inChassis(local);
  const view = server ? 'iso' : centre.x > 338 ? 'table' : 'rack';
  const first = entries[0].id;
  const trialPlug = contact && definitions.get(first)?.kind === 'psu' && occupied.get(first + '/ac');
  const extended = chassis.position.x < 300 && chassis.position.z >= 740;
  // A short live-contact stroke barely raises the card. Sight down its
  // own PCB, clear of the next cooler and the neighbouring NVLink pair.
  const [yaw, tilt] = (trialPlug ? [180 + Math.sign(local.x) * (extended ? 50 : 35), extended ? 15 : 37] :
    contact && /^gpu-\d+$/.test(moving[0]) ?
    [chassis.position.x < 300 ? -10 : 190, 68] :
    contact && definitions.get(moving[0])?.kind === 'bp-root' ? [90, 26] :
    contact && moving[0] === 'inlet-1/plug' ? [0, 20] :
    contact && coolerHeader(moving[0]) ? (local.x < 0 ? [150, 55] : [-150, 55]) :
    actionAngles(entries, group, view, destination, moving[0])).map(on);
  const boxes = entries.map(entry => actionBounds(entry, server));
  if (trialPlug) boxes.push(targetBox(trialPlug).clone().translate(new I(0, 0, -drawOut.psu)));
  for (const entry of entries) if (entry.rest) boxes.push(entry.rest);
  // When working on a power harness, preserve the sight line to its
  // neighbouring disconnected leg, including a non-default pairing.
  if (contact) for (const entry of entries) {
    if (!isBoardFeed(entry.part)) continue;
    const sibling = entry.part.endsWith('B') ? entry.part.slice(0, -1) : entry.part + 'B';
    if (previous[1][sibling] !== 'bench') continue;
    const mate = targetBox(sibling);
    if (mate && mate.distanceToPoint(entry.point) < 38) {
      entry.mate = mate.clone();
      boxes.push(entry.mate);
    }
  }
  // Unlike storage on the main bench, the flip and placement on the
  // H100 pad are the lesson. Keep both contact surfaces in the same shot.
  if (lab?.visible && /^h100\/(back|spring|pcb|cooler)$/.test(moving[0]))
    boxes.push(targetBox('gpu-1').clone());
  // Keep the fixed post and the moving catch in the same shot. The
  // opposite end of a telescoping rail is nearly a metre away.
  const rail = /^outer-([12])(?:\/(front|lock|middle|rear|reach))?$/.exec(moving[0]);
  if (rail && !(contact && rail[2] && prior[1]['outer-' + rail[1]] === 'bench')) {
    const d = rail[1] === '1' ? -1 : 1, pts = outer.points(d);
    const at = ([x, y, z], size) => new ln().setFromCenterAndSize(new I(x, y, z), new I(...size));
    const post = rail[2] === 'rear' || rail[2] === 'reach' ? pts.rearPost : pts.frontPost;
    const [x, , z] = post[0];
    const focus = !rail[2] ? at([d * 145, 89, 707], [206, 203, 1100]) :
      rail[2] === 'lock' ? at(pts.lock, [45, 60, 86]) :
      rail[2] === 'middle' ? at([d * 222, 89, 514], [78, 135, 492]) :
      rail[2] === 'reach' ? at([x, 89, z + 78], [75, 112, 226]) :
      at([x, 89, z], [75, 112, 76]);
    boxes[0] = entries[0].box = focus;
    entries[0].point = focus.getCenter(new I());
  }
  if (moving[0] === 'chassis' || moving[0] === 'chassis/support') {
    const body = (x, y, z) => new ln().setFromCenterAndSize(new I(x, y + 89, z), new I(482, 182, 785));
    if (moving[0] === 'chassis/support') {
      boxes.push(body(0, 0, 740), body(0, -410, 1860));
    } else if (destination === 'bench' || chassis.position.x > 300) {
      boxes.push(body(0, 0, 1181), body(0, 135, 1181), body(mat.position.x, 135, 1181),
        body(mat.position.x, mat.position.y, mat.position.z));
    } else if (Math.min(chassis.position.z, slideZ[destination]) >= 959) {
      // During the final handoff the two visible reference edges are
      // the end of the inner member and the ball cage, not the handles.
      boxes[0] = body(-80, 0, 756);
    } else boxes.push(body(0, 0, slideZ[destination] ?? 740));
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
  if (trialPlug) owners.add(definitions.get(trialPlug)?.owner);
  const solids = new Set(routes.filter(mesh => owners.has(identifiers.get(mesh))));
  const protect = node => node?.traverse(m => { if (m.isMesh) solids.add(m); });
  if (trialPlug) protect(bindings.get(trialPlug));
  if (rail && !['middle', 'lock'].includes(rail[2])) {
    const end = ['rear', 'reach'].includes(rail[2]) ? -1 : 1;
    protect(columns.get((rail[1] === '1' ? -1 : 1) + '/' + end));
  }
  for (const { part, node } of entries) {
    protect(node);
    protect(bindings.get(part));
    // The rail lifts the actual occupant of this socket. A carrier can
    // change sockets, and an empty frame must still work independently.
    const frame = sp5Frame.exec(part);
    if (frame) protect(bindings.get(occupied.get('main-1/cpu' + frame[1])));
  }
  // A lead is one continuous assembly even when just one boot is moving.
  // The live pose may rebind a plug or screw from its tray to a new seat.
  for (const id of owners) if (/^(wire|inlet|jumper)-/.test(id)) protect(parts.get(id));
  const routing = /^(wire-\d+\/park|inlet-1\/route)$/.test(first);
  playbackShot = actionFrame = { entries, boxes, yaw, tilt, view, solids, moving, blockers: new Set(), routing, server,
    previousPart: actionFrame?.moving[0],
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
  const { blockers, solids } = actionFrame;
  if (keepView && !flight && blockers.size && orbit.getDistance() < 850) {
    closeup = { blockers, solids, centre: orbit.target.clone(), distance: orbit.getDistance(),
      axis: camera.getWorldDirection(new I()) };
  }
  actionFrame = null;
  focusId = null;
  flight = null;
  repaint();
  updateCutaway(0);
}

function pwmAngles(point) {
  return point.x > chassis.position.x ? [-75, 52] : [60, 70];
}
function coolerHeader(id) {
  return definitions.get(id)?.kind === 'cooler-pwm' || /^main-1\/fan(9|10)$/.test(id);
}
function actionAngles(entries, group, view, destination, subject) {
  const { id: aperture, axis, seated } = entries[0], id = seated ? subject : aperture;
  const kind = definitions.get(id)?.kind;
  const multiple = entries.length > 1;
  // On insertion the target is the empty seat. Use the operation's
  // physical object for the approach side on both legs of a repair.
  const work = definitions.get(subject)?.kind ?? kind;
  if (id === 'chassis') {
    if (destination === 'bench' || chassis.position.x > 300) return [-12, 36];
    return [chassis.position.z >= 740 && slideZ[destination] >= 740 ? -69 : -53, 18];
  }
  if (id === 'chassis/support') return [-55, 16];
  if (id === 'chassis/release') return [-78, 13];
  if (id === 'system') return [9, 8];
  // The aisle behind a loose server is clear. On the slides that same
  // sightline runs through the next server, even with the lid removed.
  const onRails = chassis.position.x < 300;
  // Look into the two cages on the mat. From overhead the next empty
  // port is hidden by the PCB and the LC aperture by the bail.
  if (view === 'table' && /^lc-\d+\/near$/.test(subject)) return benchFibreAngle(subject, destination);
  if (view === 'table' && /^sfp-\d+(\/bail)?$/.test(subject)) return [180, 12];
  if (view === 'table' && subject === 'ocp-1/bolt') return [0, 72];
  if (!multiple && subject.endsWith('/near')) {
    if (subject.startsWith('ac-')) {
      const sign = entries[0].point.x < chassis.position.x ? 1 : -1;
      const extended = onRails && chassis.position.z >= 740;
      return [180 - sign * (extended ? 50 : 41), extended ? 15 : 24];
    }
    if (subject.startsWith('dac-')) return [165, 1];
    if (subject.startsWith('lc-')) return [210, 16];
    if (secondLan(subject, destination)) return [210, 8];
    return [160, 1];
  }
  if (/^h100\/(back|spring|pcb|cooler)$/.test(subject)) return [0, 70];
  if (subject === 'h100/bracket') return [66, 25];
  if (/^sink-\d+\/tim$/.test(id)) return [0, 73];
  if (ibFront.test(id)) return ibAngles;
  if (patchJacks.has(id) || /^(ac|lc|lan|ipmi|dac)-|^(pdu|switch)\//.test(id)) return [multiple ? 180 : 193, multiple ? 7 : 12];
  if (/^wire-\d+\/lock\/b$/.test(id)) return axis?.z < 0 ? [150, 7] : [29, 6];
  if (work === 'fan-socket') return multiple ? [90, 86] : [0, 82];
  if (axis) {
    // Keep the head and its threaded travel visible together. Opposed
    // sidewalls and parallel rows of carriers need a common view.
    if (/^drive-/.test(id)) return [30, 70];
    if (entries.some(other => other.axis && axis.dot(other.axis) < .9)) return [0, 59];
    if (Math.abs(axis.x) > .9 && /^(riser|cage)-/.test(id)) return [Math.sign(axis.x) * 78, 12];
    if (Math.abs(axis.x) > .9) return [Math.sign(axis.x) * 66, 25];
    if (id.startsWith('jumper-')) return [116, 43];
    if (Math.abs(axis.z) > .9) return [axis.z > 0 ? 27 : 153, 18];
    if (/^(gpu|nic|raid|blank)-/.test(id) || /^(rear|nic|raid)-screw$/.test(work)) return onRails ? [15, 53] : [163, 50];
    if (id.startsWith('sink-')) {
      // Look along the same side as this socket's PWM lead. At this
      // steep pitch even a small orbit can hide the inner screws.
      const right = entries[0].point.x > chassis.position.x;
      return [right ? -55 : 45, 88];
    }
    if (id.startsWith('cpu-')) return [0, 73];
    if (id.startsWith('bpframe-')) return [165, 52];
    if (/^(main|daughter)-/.test(id)) return [0, 70];
    return [10, 57];
  }
  if (/^jumper-\d+\/flange$/.test(id)) return [100, 53];
  if (/^drive-\d+\/(left|right)$/.test(id)) return [-71, 36];
  if (/^outer-/.test(id)) {
    const side = id.startsWith('outer-1') ? -1 : 1;
    if (/^outer-\d+$/.test(id)) return [-35, 16];
    if (id.endsWith('/lock')) return [-side * 80, 11];
    if (id.endsWith('/middle')) return [-side * 40, 18];
    if (id.endsWith('/rear')) return [-side * 135, 5];
    if (id.endsWith('/reach')) return [-side * 137, 8];
    return [-side * 200, 8];
  }
  if (/^inner-/.test(id)) return [id.startsWith('inner-1') ? -77 : 77, 19];
  // Keep the bench oriented through all the neighbouring strokes.
  // In particular don't orbit to the opposite end between the rear
  // screws, three bridges and card, or each time a PWM lead is touched.
  if (work === 'cooler-pwm') return pwmAngles(entries[0].point);
  if (work === 'fan') return [14, 80];
  if (work === 'fan-header') return multiple ? [-150, 69] : [165, 53];
  if (work === 'bridge') return onRails ? [15, 53] : [161, 53];
  if (work === 'gpu' || work === 'nic' || work === 'raid') return onRails ? [1, 70] : [161, 53];
  if (work === 'blank') return onRails ? [15, 53] : [161, 44];
  if (work === 'ocp') return [180, 2];
  if (work === 'bp-root') return [-115, 55];
  if (work === 'bp-power') return [-115, 72];
  if (work === 'panel-jp1') return [-155, 77];
  if (work === 'panel-root') return [-115, 85];
  if (work === 'stby-board') return [0, 33];
  if (work === 'stby-root') return standbyAngles;
  if (work === 'aiom-ra') return [-30, 52];
  if (work === 'pcie-bottom') {
    // Through the service gap above the rear wall, clear of the mat.
    const p = entries[0].point.clone().sub(chassis.position);
    if (!onRails && p.x < 0 && p.z > -270) return [208, -7];
    return [180, onRails ? -10 : -4];
  }
  if (work === 'gpu-feed') {
    if (entries.length > 2) return [0, 85];
    return feedAngles(entries[0].point);
  }
  if (subject === 'battery-1') return [-35, 68];
  if (subject === 'inlet-1/plug') return [18, 35];
  if (subject === 'inlet-1/route') return [37, 39];
  // When the fan frame rests on the mat, a low sightline can run
  // through its side wall halfway along an individual carrier's stroke.
  if (/^drive-\d+$/.test(subject)) return multiple ? [0, 16] : [32, 28];
  if (/^drive-\d+\/handle$/.test(subject)) return multiple ? [0, 16] : [32, 14];
  if (/^bp-(mcio|sas|sata)$/.test(work)) return [162, onRails ? 52 : 38];
  if (work === 'pcie-root') {
    if (entries.length > 2) return [0, 68];
    const x = group.getCenter(new I()).x - chassis.position.x;
    return Math.abs(x) > 115 ? [Math.sign(x) * 15, 62] : [0, 59];
  }
  if (work === 'pcie-top') {
    if (entries.length !== 2 || onRails) return [0, 59];
    // The two boots line up along Z. Look across the pair, from the
    // centre aisle at the side wall and from the outside at inner slots.
    const x = group.getCenter(new I()).x - chassis.position.x;
    return Math.abs(x) > 140 ? [-Math.sign(x) * 70, 32] : [Math.sign(x) * 38, 30];
  }
  if (/^raid-head/.test(work)) return [-111, 48];
  if (/^sfp-\d+\/bail$/.test(subject)) return [175, 14];
  if (allSlots.has(id)) return placementAngles(entries.map(e => e.id), group, view === 'table');
  if (view === 'table') return [5, 72];
  if (/^wire-\d+\/park$/.test(id)) return [-65, 49];
  if (id === 'bpframe-1') return [180, 58];
  if (id === 'cage-1') return [15, 28];
  if (/^(psu|ocp|sfp)-\d+$/.test(id)) return [multiple ? 175 : 158, 15];
  if (/^(drive|trim|intake|cage)-/.test(id)) return [multiple ? 0 : 9, 19];
  if (/^(sfp|psu|ocp|jumper|blank)-/.test(id)) return [multiple ? 180 : 194, 14];
  if (kind === 'bottom-root' || kind === 'aiom-root' || kind === 'direct-nvme') return [175, 73];
  if (kind === 'gpu-power') return multiple ? [0, 62] : [-42, 38];
  if (/^rear-(com|vga)/.test(kind)) return [-65, 35];
  if (/^(wire|inlet)-/.test(id)) return [9, 67];
  if (/^dimm-/.test(id)) return [0, 83];
  if (sp5Frame.test(id)) return [13, 58];
  if (/^cpu-/.test(id)) return [13, 40];
  return [-13, 56];
}

function actionBounds({ id: slot, part, box, axis, seated }, server) {
  const id = seated ? part : slot;
  const centre = box.getCenter(new I());
  if (axis) {
    // Leave room for the head to clear the seat and for its direction cue.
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
  if (rise && !axis) { centre.y += rise * .5; size.y += rise; }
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
  const top = (workspace?.querySelector('.model-title')?.getBoundingClientRect().bottom ?? bounds.top) - bounds.top;
  const bottom = bounds.bottom - (workspace?.querySelector('.dock')?.getBoundingClientRect().top ?? bounds.bottom);
  const slope = Math.tan(on(normalFov) / 2);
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
  // Keep the board edge, adjacent ports and neighbouring fasteners
  // visible even for a 4 mm head. Use a consistent scale across a row.
  const first = entries[0].part;
  const precision = entries[0].axis || definitions.get(first)?.kind === 'pcie-bottom' || /\/(bail|left|right)$|^h100\//.test(first);
  const work = definitions.get(first)?.kind;
  const field = /^(chassis\/release|outer-\d+\/(lock|rear|front)|inner-\d+\/slide)$/.test(first) ? 135 :
    first === 'system' ? 105 :
    /^(drive-\d+(\/handle)?|ac-\d+\/near)$/.test(first) ? 135 :
    work === 'cooler-pwm' ? 110 : work === 'fan-header' ? 123 :
    first === 'inlet-1/plug' || (!actionFrame.server && /^(lc-\d+\/near|sfp-\d+(\/bail)?)$/.test(first)) ? 112 :
    (work === 'fan-socket' || first.endsWith('/lock/b')) && entries.length === 1 ? 86 :
    work === 'gpu-feed' && entries.length <= 2 ? 86 :
    /^(bp-root|bp-power|panel-jp1|panel-root)$/.test(work) ? 130 :
    work === 'pcie-top' && entries.length === 2 ? 84 :
    work === 'pcie-root' && entries.length === 2 ? 110 :
    precision ? 184 : actionFrame.server ? 234 : 214;
  const context = field / Math.min(2 * horizontal, upper + lower);
  let distance = Math.max(fit * (first === 'chassis' ? 1 : 1.12), context);
  const delta = camera.position.clone().sub(orbit.target), d = delta.length();
  // Pan without zooming between similar shots. A wider group in the
  // same direction (e.g. the remaining tray screws) can keep that scale
  // as long as it fits. Never borrow the paused user's inspection view.
  const adjacent = !flight && !actionFrame.origin;
  const aligned = adjacent && delta.normalize().dot(forward) > .99999;
  const widerGroup = aligned && fit > distance * .5 && d < distance;
  if (adjacent && d >= fit * 1.025 && (Math.abs(d - distance) < distance * .15 || widerGroup)) distance = d;
  mid.addScaledVector(right, (left + rightmost) / 2).addScaledVector(up, (low + high + (lower - upper) * distance) / 2);
  // When working near an edge, use the spare width to show the inside of
  // the machine, not empty aisle. Respect all four perspective constraints.
  if (actionFrame.server && first !== 'chassis') {
    const inward = serverCentre().sub(mid), slack = Math.max(0, distance - fit);
    const dx = slack * horizontal * .54, dy = slack * Math.min(upper, lower) * .38;
    mid.addScaledVector(right, Kg(inward.dot(right) * .28, -dx, dx));
    mid.addScaledVector(up, Kg(inward.dot(up) * .21, -dy, dy));
  }
  // Spend half the extra space on holding a stationary shot, keeping
  // neighbouring sockets away from the edges and the controls.
  const shift = orbit.target.clone().sub(mid), margin = (distance - fit) * .39;
  let held = false;
  if (aligned &&
      d >= distance * .9 && d < distance * 1.18 && d - distance + margin + shift.dot(forward) >
        Math.max(Math.abs(shift.dot(right)) / horizontal, Math.abs(shift.dot(up)) / Math.min(upper, lower)) - .01) {
    mid.copy(orbit.target);
    distance = d;
    held = true;
  }
  // Look down the gap beside the fin stack. A narrow shift exposes
  // the centre pair without lining the driver handle up with its tip.
  if (/^sink-\d+\/bolt\d+$/.test(first)) {
    const hub = targetBox(first.split('/')[0]).getCenter(new I()), head = entries[0].point;
    const inner = /bolt[12]$/.test(first);
    mid.x = fs(hub.x, head.x, inner ? .67 : 0);
    mid.z = hub.z + (hub.z - head.z) * .15 + (inner ? 35 : 0);
    held = held && mid.distanceToSquared(orbit.target) < .01;
  }
  blockers.clear();
  actionBlockers(entries, mid.clone().addScaledVector(forward, distance), right, up, blockers);
  // A stationary camera can still need a transition to reveal a new socket.
  if (held && !fadeLevel.size && !blockers.size) instant = true;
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
  const forward = cameraVector(shot.yaw, shot.tilt);
  camera.position.copy(orbit.target).addScaledVector(forward, shot.distance);
  // The temperature lead travels along, then across, the slide. A clear
  // sightline to its starting point says nothing about the next crossmember.
  if (first.id === 'inlet-1/route') {
    const point = box.getCenter(new I());
    if (!shot.probedAt || shot.probedAt.distanceTo(point) > 4) {
      const right = new I(Math.cos(shot.yaw), 0, -Math.sin(shot.yaw));
      const up = new I().crossVectors(forward, right);
      actionBlockers([{ ...first, point, box }], camera.position, right, up, shot.blockers);
      shot.probedAt = point;
    }
  }
  orbit.update();
}

// Probe the actual triangles, not the envelope of a bent cable. An envelope
// can enclose both the connector and a large empty space above its socket.
// Accumulate blockers for the stroke so a moving lead never flickers in and out.
function actionBlockers(entries, eye, right, up, blockers, solids = actionFrame.solids) {
  if (/^(chassis|chassis\/support|system)$/.test(entries[0].id)) return;
  if (dirtyPick) rebuildPickList();
  const protectedMeshes = new Set(solids);
  const first = entries[0].id;
  if (isBoardFeed(first)) {
    for (const [slot, id] of occupied) if (isBoardFeed(slot)) {
      bindings.get(id)?.traverseVisible(m => { if (m.isMesh) protectedMeshes.add(m); });
    }
  }
  // Rays through the open centre of either SP5 frame must stop ahead
  // of the socket. Hitting its pin field also ghosts the batched PCB.
  const standOff = sp5Frame.test(first) ? 14 : 1.2;
  const sight = new jf(), hits = [];
  sight.ray.origin.copy(eye);
  const surface = new I();
  const probe = (point, box) => {
    sight.ray.direction.copy(point).sub(eye).normalize();
    // Stop at the near surface. The socket or panel behind a visible
    // latch isn't between the viewer and the latch.
    const near = box && sight.ray.intersectBox(box, surface);
    sight.far = eye.distanceTo(near || point) - standOff;
    let obscured = false;
    for (const { mesh, b } of pickList) {
      if (blockers.has(mesh) || protectedMeshes.has(mesh) || !sight.ray.intersectsBox(b)) continue;
      hits.length = 0;
      intersectMesh(sight, mesh, hits);
      if (hits.length) {
        blockers.add(mesh);
        obscured = true;
      }
    }
    return obscured;
  };
  for (const { box, point: centre, rest, mate } of entries) {
    if (mate) {
      const tip = mate.getCenter(new I());
      tip.x += 5 * Math.sign(tip.x - chassis.position.x);
      probe(tip, mate);
      probe(tip.clone().add(new I(0, -10, 0)));
    }
    if (rest) probe(rest.getCenter(new I()), rest);
    const size = box.getSize(new I()), span = Math.max(size.x, size.y, size.z);
    if (span > 165) {
      // Check the near face rather than tracing through a full length
      // rail or tray to a point hidden *inside* its own metal enclosure.
      sight.ray.direction.copy(centre).sub(eye).normalize();
      const surface = sight.ray.intersectBox(box, new I());
      if (surface) probe(surface);
      continue;
    }
    const blocked = probe(centre, box);
    // The STBY boot slides straight up between two folded ribbons.
    // Check the full stroke so the freed plug and socket both stay visible.
    if (definitions.get(entries[0].part)?.kind === 'stby-root') {
      for (const sign of [-1, 1]) {
        const offset = new I(0, sign * standbyStroke, 0);
        probe(centre.clone().add(offset), box.clone().translate(offset));
      }
    }
    // A plug can be visible while the lip directly below it is hidden
    // by the next folded ribbon. Test the exposed cheek and its socket
    // as well as the top of the release stroke, using the actual seat.
    if (isBoardFeed(first) || isFanHeader(first)) {
      const feed = isBoardFeed(first);
      let nearest = feed ? 11 : 46, lip;
      for (const [slot, socket] of bySocket) {
        if (!(feed ? isBoardFeed(slot) : isFanHeader(slot))) continue;
        const at = socket.owner.localToWorld(socket.mouth.clone());
        if (feed) at.x += 5 * Math.sign(at.x - chassis.position.x);
        const dist = at.distanceTo(centre);
        if (dist < nearest) { nearest = dist; lip = at; }
      }
      if (lip) {
        probe(lip.clone().add(new I(0, 2, 0)));
        if (feed) probe(lip.clone().add(new I(0, 7, 0)));
      }
    }
    const plug = coolerHeader(first) || isBoardFeed(first) || /^wire-\d+\/(lift|pull)/.test(entries[0].part);
    if (plug) probe(centre.clone().add(new I(0, 11, 0)));
    // A peripheral ray can miss the part altogether and make an entire
    // neighbouring casting translucent. Don't widen an already clear shot.
    if (!blocked || entries.length > 8) continue;
    const reach = Math.min(6, span * .24);
    for (const direction of [right, up]) for (const sign of [-1, 1]) probe(centre.clone().addScaledVector(direction, sign * reach), box);
  }
}
