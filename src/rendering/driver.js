// Recesses belong to the drawings, not to the interchangeable screw IDs.
// Capture handedness at rest, before a screw can travel to the sorting mat.
const recesses = new WeakMap(), drivers = new Map();
function registerRecess(j) {
  const seat = driverSeat(j, { inner });
  if (seat) recesses.set(seat.node, seat);
}
for (const j of joints.values()) registerRecess(j);
for (const rail of railSet) if (rail.kind === 'inner') {
  for (const g of rail.nodes.bolts) registerRecess({ key: g.userData.control, g });
}

// Hold the head still while the bit seats and withdraws. The native travel
// to the tray starts at the same time in either direction of playback.
const unthreaded = .74;
function driverTurn(u, end = 1) {
  // The player supplies linear time. Limit acceleration to the
  // ends of the threaded stroke so a long thread stays readable mid-turn.
  const x = Kg((u / end - .1) / .75, 0, 1);
  const edge = .1;
  if (x < edge) return x * x / (2 * edge * (1 - edge));
  if (x > 1 - edge) return 1 - (1 - x) ** 2 / (2 * edge * (1 - edge));
  return (x - edge / 2) / (1 - edge);
}
function cardPhase(id, u) {
  if (id.startsWith('h100/tension')) return driverTurn(u);
  if (/^h100\/(ear|rim|load)/.test(id) && u < .5) return .5 * driverTurn(u, .5);
  return u;
}

function takeDriver(bit, opacity) {
  let pool = drivers.get(bit);
  if (!pool) drivers.set(bit, pool = { tools: [], used: 0 });
  const index = pool.used++;
  if (!pool.tools[index]) {
    const tool = index ? pool.tools[0].tool.clone() : driverMesh(bit);
    // The chassis and neighbouring tools may share the original material.
    const paints = new Map();
    const paint = original => {
      if (!paints.has(original)) {
        const m = original.clone();
        m.userData.driverAlpha ??= m.opacity;
        m.transparent = true;
        paints.set(original, m);
      }
      return paints.get(original);
    };
    tool.name = 'Driver / ' + bit;
    tool.traverse(m => {
      if (m.isMesh) m.material = Array.isArray(m.material) ? m.material.map(paint) : paint(m.material);
    });
    scene.add(tool); // Outside the pickable assembly and all focus bounds.
    pool.tools.push({ tool, paints });
  }
  const { tool, paints } = pool.tools[index];
  for (const m of paints.values()) m.opacity = m.userData.driverAlpha * opacity;
  tool.visible = true;
  return tool;
}

// The tool and the rotation cue share the threaded part of the stroke.
function turnEnd(id, seat) {
  if (!seat || seat.captive || id.startsWith('h100/tension')) return 1;
  return seat.card ? .5 : unthreaded;
}
function clearDrivers() {
  for (const pool of drivers.values()) {
    for (let i = 0; i < pool.used; i++) pool.tools[i].tool.visible = false;
    pool.used = 0;
  }
}
function solveDrivers(before, after, phase) {
  clearDrivers();
  if (spread || before === after) return;
  // A single animation may contain several independent, simultaneous turns.
  for (const { id } of items) {
    if (before[id] === after[id]) continue;
    const seat = recesses.get(bindings.get(id));
    if (!seat || !seat.node.visible) continue;
    const { node, axis, basis, depth, bit } = seat;
    const u = phase(id) / turnEnd(id, seat);
    if (u <= 0 || u >= 1) continue;
    const gain = around(u, 0, .1, .85, 1);
    const gap = (bit === 'offset' ? 2 : bit === 'compact' ? 3 : 7) * (1 - gain);
    const tool = takeDriver(bit, gain);
    tool.userData.fastener = id;
    node.getWorldQuaternion(tool.quaternion).multiply(basis);
    tool.position.copy(node.localToWorld(axis.clone().multiplyScalar(depth + gap)));
    if (bit === 'offset') {
      // Only the right-angle spindle turns. Keep the grip fixed to its holder.
      const gear = tool.getObjectByName('offset housing');
      gear.quaternion.copy(tool.quaternion).invert().multiply(node.parent.getWorldQuaternion(normal.clone())).multiply(basis);
      gear.rotateY((axis.z < 0 ? Math.PI : 0) - axis.z * .24);
    }
  }
}
