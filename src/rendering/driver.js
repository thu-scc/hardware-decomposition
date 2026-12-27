// Recesses belong to the drawings, not to the interchangeable screw IDs.
// Capture handedness at rest, before a screw can travel to the sorting mat.
const recesses = new WeakMap();
function registerRecess(j) {
  const seat = driverSeat(j, { inner });
  if (seat) recesses.set(seat.node, seat);
}
for (const j of joints.values()) registerRecess(j);
for (const rail of railSet) if (rail.kind === 'inner') {
  for (const g of rail.nodes.bolts) registerRecess({ key: g.userData.control, g });
}

// Keep the threaded stroke and the trip to the tray on separate clocks.
// Playing the same interval in reverse returns the screw to its seat.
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
