// Geometry builders register pivots here. Each draw is a projection of the
// caller's world, so seeking backward does not require replaying any actions.
const { clamp: Kg, lerp: fs, smoothstep: Ze, degToRad: on } = fi;
const intakeNames = ['左侧', '中间', '右侧'];
const raidId = 'raid-1', fanGuide = 'fanframe-1/guide';
const joints = new Map(), targets = new Map();
function joint(parent, key, x, y, z, animate, tip = [0, 0, 0]) {
  const g = Xe(parent, x, y, z), home = g.position.clone();
  g.userData.joint = true;
  g.userData.control = key;
  const pivot = {
    g, key, home, t: 0, target: 0,
    apply(t = this.t) {
      this.pose = t;
      g.position.copy(home);
      animate(g, t);
    },
  };
  joints.set(key, pivot);
  target(g, key, ...tip);
  return g;
}
function target(g, key, x, y, z) {
  targets.set(key, { g, point: new I(x, y, z) });
}
function slotTarget(frame, card, id, seat) {
  target(frame, id + '/seat', ...seat);
}
const slideKey = (side, key) => 'rail/' + (side < 0 ? 'L' : 'R') + '/' + key;
