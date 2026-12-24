import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

// The picking ray must reach the actual part. Merely projecting its anchor
// inside the viewport also succeeds when the entire view is a chassis wall.
test('底面线随托板升降，拆装时视线到达每只拉带和插壳', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'racklab-under-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  cpSync(new URL('../dist/', import.meta.url), dir, { recursive: true });
  const assets = join(dir, 'assets');
  const app = join(assets, readdirSync(assets).find(name => /^app\..+\.js$/.test(name)));
  const src = readFileSync(app, 'utf8');
  writeFileSync(app, src.replace('function followService(batch){', `function followService(batch){
    window.tracePlug = key => {
      const mark=targets.get(key), v=mark.g.localToWorld(mark.point.clone()).project(o);
      const hit=p.pick((1+v.x)*_/2,(1-v.y)*m/2,_,m);
      return {hit, surface:p.surfaceKey(), x:v.x, y:v.y};
    };`).replace('return {tick,restore};', `
    window.tray={steps,tracks,duration,joints,I,ln,jf,install,seek(t){
      elapsed=install?duration-t:t;last=undefined;return tick();
    }};
    return {tick,restore};`));
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true, reducedMotion: 'no-preference' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(pathToFileURL(join(dir, 'index.html')).href);
  await page.locator('#stage canvas').waitFor();
  await page.evaluate(() => { performance.now = () => 1000; });
  const wait = () => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  for (const install of [false, true]) {
    await page.locator(install ? '#desk-back' : '#desk-out').dispatchEvent('click');
    await wait();
    assert.equal(await page.evaluate(() => tray.install), install);
    if (!install) await page.evaluate(sampleBraid);
    const phases = ['underRaid', 'under', 'underB', 'aiom', 'power'];
    for (const stage of install ? phases.reverse() : phases) {
      const power = stage === 'power';
      const keys = power ? ['clipA', 'a', 'clipB', 'branch'] : ['clipB', 'b', 'clipA', 'a'];
      for (const i of install ? [3, 1] : [0, 1, 2, 3]) {
        const id = await page.evaluate(([stage, u]) => {
          const s = tray.steps.find(s => s.stage === stage && s.role !== 'rest');
          tray.seek(s.begin + (s.finish - s.begin) * u);
          return s.peers[0].id;
        }, [stage, [.055, .18, .32, .44][i]]);
        await wait();
        const key = id + '/' + keys[i];
        const hit = await page.evaluate(key => tracePlug(key), key);
        assert.ok(Math.abs(hit.x) < .8 && Math.abs(hit.y) < .8, key + ' 不在镜头中央');
        assert.equal(hit.hit, id, key + ' 被其他部件遮挡');
        assert.equal(hit.surface, key, key + ' 被线身或另一端遮挡');
      }
    }
    await page.evaluate(() => tray.seek(tray.install ? -1 : tray.duration + 1));
    await wait();
  }
  assert.deepEqual(errors, []);
});

// Test the moving, rendered sleeves in world coordinates, including pieces
// temporarily hidden by a cutaway. Each band is a twelve-sided oval.
function sampleBraid() {
  const { steps, tracks, joints, seek, I, ln, jf } = tray;
  const ids = ['wire-20', 'wire-9', 'wire-10'];
  const ray = new jf().ray, hit = new I();
  function crossed(a, b) {
    for (const tri of a) for (let i = 0; i < 3; i++) {
      const p = tri[i], q = tri[(i + 1) % 3];
      ray.origin.copy(p);
      ray.direction.subVectors(q, p);
      const distance = ray.direction.lengthSq();
      ray.direction.normalize();
      for (const face of b)
        if (ray.intersectTriangle(...face, false, hit) && hit.distanceToSquared(p) <= distance) return true;
    }
    return false;
  }
  const lengths = new Map();
  function braid(id) {
    const { node } = tracks.find(t => t.id === id);
    const mesh = node.children.find(m => m.isMesh && m.userData.joint);
    mesh.updateWorldMatrix(true, false);
    const { position } = mesh.geometry.attributes;
    let length = 0, last, prior;
    const bands = [];
    for (let i = 0; i < position.count; i += 13) {
      const ring = Array.from({ length: 13 }, (_, k) => new I().fromBufferAttribute(position, i + k).applyMatrix4(mesh.matrixWorld));
      const center = ring[0].clone().lerp(ring[6], .5);
      if (prior) {
        length += last.distanceTo(center);
        const faces = [];
        for (let k = 1; k <= 12; k++)
          faces.push([prior[k - 1], prior[k], ring[k]], [prior[k - 1], ring[k], ring[k - 1]]);
        bands.push({ box: new ln().setFromPoints([...prior, ...ring]), faces });
      }
      prior = ring;
      last = center;
    }
    if (!lengths.has(id)) lengths.set(id, length);
    if (!(Math.abs(lengths.get(id) - length) < .02)) throw Error(id + ' 护套长度变化 ' + length);
    return bands;
  }
  const phases = ['support', 'underRaid', 'under', 'underB'];
  const order = steps.filter(s => phases.includes(s.stage)).map(s => s.stage);
  if (order.join() !== phases.join()) throw Error('底面线层次错误 ' + order);
  for (const [index, stage] of phases.entries()) {
    const s = steps.find(s => s.stage === stage);
    for (let j = 0; j <= 18; j++) {
      const u = index ? .56 + .18 * j / 18 : .645 + .352 * j / 18;
      seek(s.begin + (s.finish - s.begin) * u);
      const active = ids.slice(Math.max(0, index - 1));
      if (!index) {
        const y = tracks.find(t => t.id === 'daughter-1').node.position.y;
        for (const id of active) if (Math.abs(joints.get(id + '/pull').g.position.y - y) > .001)
          throw Error(id + ' 插头与托板脱开');
      }
      const layers = active.map(braid);
      for (let i = 0; i < layers.length; i++) for (let k = i + 1; k < layers.length; k++)
        for (const a of layers[i]) for (const b of layers[k])
          if (a.box.intersectsBox(b.box) && (crossed(a.faces, b.faces) || crossed(b.faces, a.faces)))
            throw Error([stage, u, active[i], active[k]].join(' ') + ' 护套相交');
    }
  }
}
