// A screen-space cue follows the same stroke in free play and in lessons.
// Keep the contact and direction in world space so a paused orbit, a resize
// or a tracking camera never creates motion of its own.
let guide = null;
function clearGuide() {
  guide?.layer.remove();
  guide = null;
}
function contactPoint(id, side) {
  // Use the actual toe, hook or grip. The centre of an adjustable slide
  // can be hundreds of millimetres from the hand that operates it.
  if (side) {
    const innerRail = inner.points(side), { base, rail } = inner.nodes[side];
    // The release paddle stays with the inner rail on the bench. Its
    // drawing coordinates already include the base height and slide.
    const grip = new I(...(id === 'chassis' ? innerRail.rear : innerRail.release));
    return rail.parent.localToWorld(grip.sub(base.position));
  }
  if (id === 'chassis/support') return liftCart.deck.localToWorld(new I(0, -15, 321));
  const rail = /^outer-([12])(?:\/(front|lock|rear|middle|reach))?$/.exec(id);
  if (rail) {
    const d = rail[1] === '1' ? -1 : 1, points = outer.points(d);
    const at = { lock: points.lock, rear: points.rearHooks[1], middle: points.mouth, reach: points.reach };
    if (rail[2] && previous[1]['outer-' + rail[1]] === 'bench')
      return targetBox(id)?.getCenter(new I()) ?? null;
    return outer.nodes[d].base.parent.localToWorld(new I(...(at[rail[2]] || points.frontHooks[1])));
  }
  const node = bindings.get(id), seat = recesses.get(node);
  if (seat) return node.localToWorld(seat.axis.clone().multiplyScalar(seat.depth));
  const box = targetBox(id);
  if (!box) return null;
  const p = box.getCenter(new I());
  if (hasGrip(id)) inspectTip(id, p);
  if (id === 'chassis' || /^drive-\d+$/.test(id)) p.z = box.max.z - 2;
  if (/^(psu|ocp)-\d+$/.test(id)) p.z = box.min.z + 3;
  return p;
}
function beginGuide(before, after, key, progress) {
  if (progress >= 1 || before === after) return clearGuide();
  if (guide?.before === before && guide.after === after) {
    guide.progress = progress;
    return;
  }
  clearGuide();
  const marks = [];
  // Ignore passive consequences such as the slide latch dropping back
  // into place. Only the commanded parts should receive an instruction.
  const moving = actionFrame?.moving.includes(key) ? actionFrame.moving : [key];
  for (const id of moving) {
    if (before[id] === after[id]) continue;
    // A socket can belong to a different drawing after a swap. Capture
    // its position before the first moving pose repopulates that socket.
    const entry = actionFrame?.entries.find(e => e.part === id);
    const slot = placementSeat(after[id])?.box.getCenter(new I());
    const release = out(after[id]) || id === 'chassis' && slideZ[after[id]] > slideZ[before[id]];
    const atMouth = id === 'chassis' && [before[id], after[id]].includes('rack/aligned') &&
      ![before[id], after[id]].includes('bench');
    for (const side of id === 'chassis/release' || atMouth ? [1, -1] : [0]) {
      const start = contactPoint(id, side);
      const home = (release && start) || slot || entry?.point || start;
      if (home) marks.push({ id, side, home, release, last: start, delta: new I() });
    }
  }
  if (!marks.length) return;
  // Spread the four preferred cues across a long row. The rest can fill
  // a gap if two preferred points coincide or are outside the view.
  if (marks.length > 4) {
    const priority = [0, 1, 2, 3].map(i => marks[Math.round((marks.length - 1) * i / 3)]);
    marks.sort((a, b) => +priority.includes(b) - +priority.includes(a));
  }
  const layer = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  layer.setAttribute('class', 'motion-guide');
  layer.setAttribute('aria-hidden', 'true');
  canvas.after(layer);
  guide = { before, after, marks, layer, progress };
}
function guideSymbol(layer, index) {
  if (layer.children[index]) return layer.children[index];
  const g = document.createElementNS(layer.namespaceURI, 'g');
  // A white keyline stays readable against dark PCBs and the bright case.
  // Both strokes share the same geometry and leave the centre unobscured.
  g.innerHTML = '<circle r="15"/><circle r="15"/><path/><path/>';
  layer.append(g);
  return g;
}
function projectGuide() {
  if (!guide) return;
  const { layer, marks, progress } = guide;
  // A part travelling to storage can pass behind the title or dock
  // while it is still on the canvas. Return the cue to its mounting
  // point before it crosses one of those overlays.
  if (guide.w !== width || guide.h !== height) {
    guide.w = width; guide.h = height;
    const origin = canvas.getBoundingClientRect();
    guide.blocks = [...canvas.closest('.workspace').querySelectorAll('.model-title,.dock')].map(el => {
      const r = el.getBoundingClientRect();
      return [r.left - origin.left, r.top - origin.top, r.right - origin.left, r.bottom - origin.top];
    });
  }
  const clear = (p, r) => p && guide.blocks.every(([x, y, x1, y1]) =>
    p.x < x - r || p.y < y - r || p.x > x1 + r || p.y > y1 + r);
  const shown = [], compact = marks.length > 2 || width < 520;
  const project = p => projectPoint(p.clone());
  const visible = (p, margin = 18) => p && p.x > margin && p.y > margin &&
    p.x < width - margin && p.y < height - margin;
  for (const m of marks) {
    const { id, home, release, delta } = m;
    const seat = recesses.get(bindings.get(id));
    const point = actionFrame?.entries.some(e => e.part === id && e.atSeat) ? home : contactPoint(id, m.side) || home;
    // In profile the far paddle would appear to be a second control on
    // the near wall. Show both when looking between the two runners.
    if (m.side && m.side * (camera.position.x - chassis.position.x) < -Math.abs(point.x - chassis.position.x)) continue;
    const u = release ? progress : 1 - progress;
    const screw = seat || id === 'ocp-1/bolt';
    const stop = turnEnd(id, seat);
    const away = screw && u > stop;
    // Use successive 3D positions, never the displacement of screen pixels.
    // Retain the last tangent during a latch hold or when playback pauses.
    if (m.last && point.distanceToSquared(m.last) > .0001) delta.subVectors(point, m.last).normalize();
    m.last = point;
    const start = project(point);
    let at = away ? null : start;
    // An outgoing part can leave the shot in a single frame. Pin the
    // mark to its seat before the arrowhead crosses the canvas edge.
    const margin = screw ? 72 : 54;
    // During a turn the cue belongs to the moving screw head. Falling
    // back to its original hole while the bit is engaged is misleading.
    if ((!screw || away || !visible(at)) && (!visible(at, margin) || !clear(at, margin))) {
      const seatPoint = project(home);
      if (!visible(at) || (visible(seatPoint, margin) && clear(seatPoint, 18))) at = seatPoint;
    }
    if (!visible(at) || shown.some(p => Math.hypot(p.x - at.x, p.y - at.y) < (compact ? 79 : 100))) continue;
    const g = guideSymbol(layer, shown.length);
    g.dataset.part = id;
    g.dataset.flow = release ? 'out' : 'in';
    let path, angle = 0, mirror = 1;
    if (screw) {
      // Show the turn as seen from the recess, even in a shared view
      // of opposing sidewalls. Keep the slot clear at inspection zoom.
      mirror = release ? -1 : 1;
      angle = 90 - driverTurn(u, stop) * 210;
      const depth = (away ? home : point).clone().applyMatrix4(camera.matrixWorldInverse).z;
      const r = Kg(Math.round(4.5 * height / (-2 * depth * Math.tan(on(camera.fov) / 2))), 20, 68);
      path = 'M0 ' + r + ' A' + r + ' ' + r + ' 0 1 1 ' + r + ' 0 m-7 -7 l7 7 7 -7';
      g.dataset.turn = mirror < 0 ? 'ccw' : 'cw';
    } else {
      delete g.dataset.turn;
      const end = projectPoint((at === start ? point : home).clone().addScaledVector(delta, 10));
      const dx = end ? end.x - at.x : 0, dy = end ? end.y - at.y : 0;
      if (id === 'system' || Math.hypot(dx, dy) < .15) {
        // A push directly into the view has no meaningful screen angle.
        path = id === 'system' || !release ? 'M-34 -7 L-27 0 -34 7 M34 -7 L27 0 34 7' :
          'M-27 -7 L-34 0 -27 7 M27 -7 L34 0 27 7';
      } else {
        angle = Math.atan2(dy, dx) * 180 / Math.PI;
        path = release ? 'M23 0 H49 M41 -8 L49 0 41 8' : 'M-49 0 H-23 M-31 -8 L-23 0 -31 8';
      }
    }
    for (const stroke of g.querySelectorAll('path')) stroke.setAttribute('d', path);
    const scale = compact ? .83 : 1;
    g.setAttribute('transform', `translate(${at.x} ${at.y}) rotate(${angle}) scale(${mirror * scale} ${scale})`);
    shown.push(at);
    if (shown.length === 4) break;
  }
  while (layer.children.length > shown.length) layer.lastElementChild.remove();
}
