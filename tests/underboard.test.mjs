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
    window.freePlug = {
      prepare(){
        Ah.reset();Ah.training(true,'battery','back');
        const group=An.findIndex(a=>a.demo?.passes.flat().some(op=>op.part==='wire-10'));
        for(let i=0;i<group;i++)Ah.togglePart();
        Ah.training(false);Ah.select('wire-10',true);
        Ah.togglePart(); // pick up the loom while the tray is supported
      },
      insert:Ah.togglePart,
      read:()=>({busy:re.busy,key:currentOp(re)?.key,pan:P?.route,
        lift:joints.get('wire-10/lift').t,pull:joints.get('wire-10/pull').t})
    };
    window.routeView = () => {
      p.update();followService(re.batchMotion);Z(w.pose);
      o.near=Math.max(.3,a.getDistance()*.025);o.far=a.getDistance()+6000;
      o.updateProjectionMatrix();o.updateMatrixWorld();l.workbench.display(o);
      return W();
    };
    window.tracePlug = key => {
      const mark=targets.get(key), v=mark.g.localToWorld(mark.point.clone()).project(o);
      const hit=p.pick((1+v.x)*_/2,(1-v.y)*m/2,_,m);
      return {hit, surface:p.surfaceKey(), x:v.x, y:v.y};
    };`).replace('return {tick,restore};', `
    window.tray={steps,tracks,duration,joints,I,ln,jf,install,
      time:(s,u)=>s.clock?sampleClock(s.clock,u,0):s.begin+(s.finish-s.begin)*(u-s.from)/(s.to-s.from),
      seek(t){elapsed=install?duration-t:t;last=undefined;return tick()}
    };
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
    await page.evaluate(sampleRoutes);
    const phases = ['wire-20', 'wire-9', 'wire-10', 'aiom', 'power'];
    for (const target of install ? phases.reverse() : phases) {
      const stage = target.startsWith('wire-') ? 'under' : target;
      const power = stage === 'power';
      const keys = power ? ['clipA', 'a', 'clipB', 'branch'] : ['clipB', 'b', 'clipA', 'a'];
      for (const i of install ? [3, 1] : [0, 1, 2, 3]) {
        const id = await page.evaluate(([stage, target, end, u]) => {
          const s = tray.steps.find(s => s.stage === stage && (!s.bankEnd || s.bankEnd === end) &&
            (stage === 'under' ? s.peers.some(p => p.id === target) : s.role !== 'rest'));
          tray.seek(tray.time(s, u));
          return stage === 'under' ? target : s.peers[0].id;
        }, [stage, target, keys[i | 1], [.055, .18, .32, .44][i]]);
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
  // Free operation publishes the destination flags before the insertion
  // finishes. Its camera must still follow A until it is physically seated.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(() => { delete performance.now; freePlug.prepare(); });
  await wait();
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await wait();
  const poses = await page.evaluate(async () => {
    const rows = [];
    freePlug.insert();
    do {
      await new Promise(requestAnimationFrame);
      rows.push(freePlug.read());
    } while (rows.length < 500 && (rows.at(-1).busy || rows.at(-1).pan));
    return rows;
  });
  const inserting = poses.filter(p => p.lift > .01 && p.lift < .99);
  assert.ok(inserting.length && inserting.every(p => p.key === 'wire-10/a' && !p.pan));
  const pan = poses.filter(p => p.pan);
  assert.ok(pan.length > 2 && pan.every(p => !p.lift && p.pull === 1));
  assert.equal(poses.at(-1).key, 'wire-10/b');
  assert.deepEqual(errors, []);
});

// Follow the real camera in each direction, including both handoffs of
// the branched SAS loom. Verify the support before, during and after each pan.
function sampleRoutes() {
  const { steps, tracks, seek, install } = tray;
  const board = tracks.find(t => t.id === 'daughter-1').node;
  const stages = new Set(['under', 'bp', 'signal', 'standby', 'power', 'panel', 'aiom', 'nvme', 'sas']);
  for (const step of install ? steps.toReversed() : steps) {
    const { stage, peers, frames = [] } = step;
    if (!stages.has(stage)) continue;
    const id = peers[0].id;
    // A carry or turn can add clock knots without adding a new port.
    const routes = frames?.filter(f => f.route) ?? [];
    if (!step.bankEnd && routes.length !== (stage === 'sas' ? 2 : 1)) throw Error(id + ' 缺少端点间运镜');
    const checkTray = () => {
      if (!stage.startsWith('under')) return;
      const { position: p, quaternion: q } = board;
      if (!board.visible || Math.max(Math.abs(p.x), Math.abs(p.y - 116), Math.abs(p.z),
        Math.abs(q.x), Math.abs(q.y), Math.abs(q.z)) > .001) throw Error(id + ' 子板未水平托稳');
    };
    for (let i = 0; i <= 12; i++) {
      seek(step.begin + (step.finish - step.begin) * i / 12);
      checkTray();
    }
    const pans = [];
    if (step.route) {
      // Start the pan from the actual wide repeat shot for the previous end.
      seek(install ? step.end + .1 : step.start - .1);
      routeView();
      pans.push(install ? [step.finish, step.end] : [step.start, step.begin]);
    }
    for (const frame of routes) {
      const prev = frames[frames.indexOf(frame) - 1];
      if (!prev) throw Error(id + ' 缺少运镜起点');
      pans.push([tray.time(step, prev.time), tray.time(step, frame.time)]);
    }
    for (const [start, end] of pans) {
      if (end - start < 750) throw Error(id + ' 端点间运镜过快');
      let last;
      for (let i = 0; i <= 20; i++) {
        seek(start + (end - start) * (install ? 20 - i : i) / 20);
        checkTray();
        const pose = routeView();
        if (last) {
          const yaw = pose.yaw - last.yaw;
          if (Math.abs(Math.atan2(Math.sin(yaw), Math.cos(yaw))) > .43 ||
            Math.abs(pose.tilt - last.tilt) > .25 || pose.center.distanceTo(last.center) > 110 ||
            Math.abs(Math.log(pose.distance / last.distance)) > .52) throw Error(id + ' 视角跳变 ' + i);
        }
        if (i === 10) {
          for (const suffix of ['a', 'b', ...(['sas', 'power'].includes(stage) ? ['branch'] : [])]) {
            const key = id + '/' + suffix, v = tracePlug(key);
            if (Math.max(Math.abs(v.x), Math.abs(v.y)) >= .92) throw Error(key + ' 运镜中景未展示整条线');
            if (stage.startsWith('under') && v.hit !== id) throw Error(key + ' 中景被遮挡 ' + v.hit);
          }
        }
        last = pose;
      }
    }
  }
}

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
  const phases = steps.filter(s => s.stage === 'support' || s.stage === 'under');
  const order = phases.filter(s => s.bankEnd === 'carry').map(s => s.peers[0].id);
  if (order.join() !== ids.join()) throw Error('底面线层次错误 ' + order);
  const active = ids.slice();
  for (const [index, s] of phases.entries()) {
    const stage = s.bankEnd ?? s.stage;
    for (let j = 0; j <= 18; j++) {
      const u = index ? s.from + (stage === 'carry' ? .18 : s.to-s.from) * j / 18 : .645 + .352 * j / 18;
      seek(tray.time(s, u));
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
    if (stage === 'carry') active.shift();
  }
}
