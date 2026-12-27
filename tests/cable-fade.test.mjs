import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

// Exercise the actual meshes and picking index. A CSS transition or a
// transparent copy sitting on top of an opaque cable cannot pass this check.
test('线束特写和批量拆装保留周边线影，淡入淡出不遮挡插头或改变原件', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'racklab-wire-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  cpSync(new URL('../dist/', import.meta.url), dir, { recursive: true });
  const assets = join(dir, 'assets');
  const app = join(assets, readdirSync(assets).find(n => /^app\..+\.js$/.test(n)));
  writeFileSync(app, readFileSync(app, 'utf8').replace('  function W() {', `
    window.wiring = {Ah,scene:l,picker:p,panning:()=>!!P,busy:()=>re.busy,
      wire:n=>l.parts.get('wire-'+n),
      hit(key){
        const mark=targets.get(key),v=mark.g.localToWorld(mark.point.clone()).project(o);
        p.update();
        return [p.pick((1+v.x)*_/2,(1-v.y)*m/2,_,m),p.surfaceKey()];
      }};
    function W() {`).replace('return {tick,restore};', `
    window.cableBatch = {install,finish(){elapsed=duration+1;last=undefined},jump(stage,role) {
      const step=steps.find(s=>s.stage===stage&&(role==='carry'?s.bankEnd==='carry':s.role===role));
      const at=step.begin+(step.finish-step.begin)*.15;
      elapsed=install?duration-at:at;
      last=undefined;
      tick();
    }};
    return {tick,restore};`));
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline:true, reducedMotion:'reduce' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(pathToFileURL(join(dir, 'index.html')).href);
  await page.waitForFunction(() => window.wiring);
  await page.evaluate(() => {
    document.getElementById('desk-stop-1').click();
    wiring.Ah.select('fan-8');
    document.getElementById('single-part').click();
  });
  await page.emulateMedia({ reducedMotion:'no-preference' });
  const curves = await page.evaluate(() => {
    const { Ah, scene, wire, picker } = wiring;
    const originals = [];
    // Include transparent sleeves and the multi-material array connectors.
    for (const id of [1, 21, 44, 45]) wire(id).traverse(mesh => {
      if (mesh.isMesh) originals.push({ mesh, material:mesh.material, geometry:mesh.geometry,
        order:mesh.renderOrder, shadow:mesh.castShadow, opacity:[mesh.material].flat().map(m => m.opacity) });
    });
    wiring.restored = () => originals.every(({mesh, material, geometry, order, shadow}) =>
      mesh.material === material && mesh.geometry === geometry && mesh.castShadow === shadow && mesh.renderOrder === order);
    wiring.alpha = n => {
      const group = wire(n);
      let max = 0;
      group.traverseVisible(mesh => {
        if (mesh.isMesh) for (const m of [mesh.material].flat()) max = Math.max(max, m.opacity);
      });
      return max;
    };
    const { alpha } = wiring;
    const sample = () => Array.from({length:4}, () => { scene.tick(.09, .09, true); return alpha(21); });
    Ah.select('wire-29', true);
    const out = sample();
    picker.update();
    if (!picker.visibleBounds('wire-21').isEmpty() || picker.visibleBounds('wire-29').isEmpty() || alpha(29) !== 1)
      throw Error('淡化线抢占拾取或活动线被隐藏');
    for (const row of originals) {
      const {mesh, material, opacity} = row;
      if (mesh.castShadow || mesh.geometry !== row.geometry || mesh.material === material) throw Error('未隔离线影');
      for (const [i, m] of [mesh.material].flat().entries()) {
        if (m.depthWrite || !m.depthTest || !m.transparent || [material].flat()[i].opacity !== opacity[i] ||
          Math.abs(m.opacity - opacity[i] * out.at(-1)) > 1e-6) throw Error('线影材质或深度错误');
      }
    }
    const cache = originals.map(r => r.mesh.material);
    Ah.select('wire-21', true);
    scene.tick(.13);
    const mid = alpha(21);
    Ah.select('wire-29', true);
    if (alpha(21) !== mid || !(mid > out.at(-1) && mid < 1)) throw Error('切换目标时跳变');
    scene.tick(.14);
    if (cache.some((m,i) => m !== originals[i].mesh.material)) throw Error('重复分配材质');
    Ah.select('cover-1', true);
    const back = sample();
    if (!wiring.restored()) throw Error('返回后原材质、网格或投影状态改变');
    Ah.select('wire-29', true);
    return { out, back };
  });
  assert.ok(curves.out.every((v,i,a) => v < (a[i-1] ?? 1)) && curves.out.at(-1) > .04 && curves.out.at(-1) < .25);
  assert.ok(curves.back.every((v,i,a) => v > (a[i-1] ?? curves.out.at(-1))) && curves.back.at(-1) === 1);
  await page.waitForFunction(() => !wiring.panning());
  assert.deepEqual(await page.evaluate(() => wiring.hit('wire-29/a')), ['wire-29','wire-29/a']);

  await page.emulateMedia({ reducedMotion:'reduce' });
  const solo = await page.evaluate(() => {
    const { Ah, wire, alpha, restored } = wiring;
    Ah.inspect();
    const isolated = wire(29).visible && !wire(21).visible && restored();
    Ah.inspect();
    const faint = alpha(21);
    Ah.reset();
    return [isolated, faint, restored()];
  });
  assert.deepEqual(solo, [true, curves.out.at(-1), true]);

  await page.emulateMedia({ reducedMotion:'no-preference' });
  await page.evaluate(() => { performance.now = () => 1000; });
  for (const install of [false,true]) {
    await page.locator(install ? '#desk-back' : '#desk-out').dispatchEvent('click');
    await page.waitForFunction(install => window.cableBatch?.install === install, install);
    await page.evaluate(floor => {
      const { scene, alpha } = wiring;
      const { jump } = cableBatch;
      function check(stage, role, solid, faint) {
        jump(stage, role);
        scene.tick(.4);
        for (const i of solid) if (alpha(i) !== 1) throw Error(stage + ' 活动线被遮挡 ' + i);
        for (const i of faint) if (alpha(i) !== floor) throw Error(stage + ' 周边线未淡化 ' + i);
      }
      check('gpuFeed','rest',[21,22],[]);
      jump('gpuFeed','sample');
      scene.tick(.12);
      if (!(alpha(22) > floor && alpha(22) < 1)) throw Error('批量特写缺少过渡');
      check('gpuFeed','sample',[21],[22]);
      check('fanPlug','rest',[30,36],[29,21]);
      const example = cableBatch.install ? [1,2] : [7,8];
      // A group waiting on the mat is outside the chassis cutaway.
      check('signal','sample',example,cableBatch.install ? [21] : [3,21]);
      check('signal','rest',[3,4,17,18],cableBatch.install ? [1,2,21] : [21]);
      check('power','rest',[22,27],[37]);
      check('bp','carry',[39,40],[21]);
      check('under','sample',[9,10],[21]);
      check('nvme',undefined,[44],[45,21]);
      cableBatch.finish();
    }, curves.out.at(-1));
    await page.waitForFunction(() => !wiring.busy());
  }
  assert.deepEqual(errors, []);
});
