// Orbit around the surface under the centre of the *canvas*. The old target
// can be metres behind the user's eyes after flying from the rack to a plug.
// Re-solving depth along the optical axis changes neither the eye nor heading.
let sampleAt = 0, walkScale = 0;
function centrePivot() {
  const contact = firstSurface(width / 2, height / 2);
  const radius = Kg(contact?.distance ?? orbit.getDistance(), orbit.minDistance, orbit.maxDistance);
  orbit.target.copy(camera.position).addScaledVector(camera.getWorldDirection(new I()), radius);
  return radius;
}
function moveEye(now, dt) {
  // Only depth is sampled. Sliding past the edge of a connector must not
  // turn the camera, accelerate abruptly or drag the user sideways.
  const forward = camera.getWorldDirection(new I());
  // camera.up is the orbit's world pole. The screen's vertical axis
  // tilts with the lens, even when looking straight down at the bench.
  const movement = new I(+keys.has('KeyD') - +keys.has('KeyA'),
    +keys.has('KeyE') - +keys.has('KeyQ'),
    +keys.has('KeyS') - +keys.has('KeyW')).applyQuaternion(camera.quaternion);
  if (!movement.lengthSq()) return;
  if (!pointer && now >= sampleAt) {
    centrePivot();
    sampleAt = now + 115;
  }
  const radius = orbit.getDistance();
  const desired = Kg(radius * .86, 27, 2450);
  // Ease between inspection speeds, particularly when crossing a thin gap.
  walkScale = !walkScale ? desired : Kg(desired, walkScale * Math.exp(-dt * 6), walkScale * Math.exp(dt * 3));
  const step = movement.normalize().multiplyScalar(walkScale * dt * (fastWalk ? 2.15 : 1));
  camera.position.add(step);
  // Keep the same physical point centred while closing in. Allow walking
  // right past it without reversing the view or orbiting a point behind us.
  const distance = Kg(radius - step.dot(forward), orbit.minDistance, orbit.maxDistance);
  orbit.target.copy(camera.position).addScaledVector(forward, distance);
  orbit.update();
  dirty = true;
}
function showPivot() {
  canvas.parentElement.toggleAttribute('data-moving', !!keys.size || !!pointer?.dragged);
}
function beginManual() {
  // Pick against exactly what the user sees. Turning off a cutaway here
  // would replace the connector under the cursor with the GPU above it.
  flight = null;
  centrePivot();
  if (actionFrame) actionFrame.manual = true;
  sampleAt = performance.now() + 115;
}
let fastWalk = false;
function stopWalk() {
  keys.clear();
  walkScale = 0;
  fastWalk = false;
  showPivot();
}
