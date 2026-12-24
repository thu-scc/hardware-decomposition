import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dir = mkdtempSync(join(tmpdir(), 'racklab-motion-'));
let browser;
before(async () => {
  // Only the temporary offline bundle exposes the clock. Use the real tick,
  // including its joint, mesh and progress updates, without waiting a minute.
  cpSync(new URL('../dist/', import.meta.url), dir, { recursive: true });
  const assets = join(dir, 'assets');
  const app = join(assets, readdirSync(assets).find(name => /^app\..+\.js$/.test(name)));
  const source = readFileSync(app, 'utf8');
  const end = /return\s*\{\s*tick,\s*restore\s*\};/g;
  assert.equal(source.match(end)?.length, 1, '定位批次动画时钟');
  writeFileSync(app, source.replace('function playExample(){', `function playExample(){
    window.readCords = () => [1,2,3,4].map(i => joints.get('ac/'+i).t);
    window.example = () => ({step:re.step, busy:re.busy, kind:pending?.demo?.kind, pass:pending?.pass});
  `).replace(end, `
    window.motion = { steps, duration, tracks, joints, blankPieces, state,
      seek(ms) { elapsed = ms; last = undefined; return tick(); }
    };
    $&`));
  browser = await chromium.launch({ channel: 'chrome' });
});
after(async () => {
  await browser?.close();
  rmSync(dir, { recursive: true, force: true });
});

async function openScene(t) {
  const page = await browser.newPage({ offline: true, reducedMotion: 'no-preference' });
  t.after(() => page.close());
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  t.after(() => assert.deepEqual(errors, []));
  page.setDefaultTimeout(10_000);
  await page.goto(pathToFileURL(join(dir, 'index.html')).href);
  await page.locator('#stage canvas').waitFor();
  return page;
}

function sampleBatch(install) {
  const { steps, duration, tracks, joints, blankPieces, state, seek } = window.motion;
  const check = (ok, message) => { if (!ok) throw Error(message); };
  const resident = blankPieces.filter(b => b.resident);
  const pose = ({ g }) => { g.updateWorldMatrix(true, false); return g.matrixWorld.clone(); };
  const home = resident.map(pose);
  check(resident.length === 4, '四块预装挡板');
  const bolts = [...joints.keys()].filter(k => k.startsWith('gpu-1/bolt')).map(k => k.split('/')[1]);
  check(bolts.length > 0, 'GPU 固定螺钉');
  const hardware = { dimm: ['rear', 'front'], gpu: ['plug', ...bolts] };
  const seen = new Set();
  const counts = { drive: 24, disk: 12, dimm: 24, gpuFeed: 8, gpu: 8 };
  const moving = x => x > 0 && x < 1;
  const stages = [];
  // Sample in playback order. Check the same mechanical constraints in reverse.
  for (const { stage, start, end } of install ? steps.toReversed() : steps) {
    const kind = stage === 'gpuFeed' ? 'gpu' : stage;
    const bank = tracks.filter(t => t.kind === kind);
    const keys = hardware[kind];
    const samples = keys ? 24 : 1;
    for (let i = 0; i < samples; i++) {
      const f = (i + 0.5) / samples;
      const time = install ? duration - end + f * (end - start) : start + f * (end - start);
      check(seek(time) && state.batchMotion.stage === stage, stage);
      if (!i) stages.push(state.batchMotion.stage);
      for (const [n, b] of resident.entries()) {
        check(pose(b).equals(home[n]) && !joints.get(b.bolt).t, stage + ' 移动了 ' + b.id);
      }
      for (const { id, node } of tracks) {
        check([...node.position, ...node.quaternion].every(Number.isFinite), stage + ' 位姿异常 ' + id);
      }
      if (!(stage in counts)) continue;
      const active = state.batchMotion.activeIds;
      const caption = document.querySelector('#batch-names').textContent;
      check(active.length === counts[stage] && caption.includes('× ' + counts[stage]), caption);
      if (stage === 'disk') check(active.every(id => joints.has(id + '/ssd')), '盘体阶段包含空托架');
      if (!keys) continue;
      check(bank.length === counts[stage], stage + ' 数量');
      for (const key of keys) {
        if (bank.every(t => moving(joints.get(t.id + '/' + key).t))) seen.add(key);
      }
      for (const { id, part, node, on } of bank) {
        const values = keys.map(key => joints.get(id + '/' + key).t);
        if (kind === 'gpu' && values[0] < 1) check(values.slice(1).every(x => x === 0), id + ' 未拔供电先松螺钉');
        if (values.some(x => x < 1)) check(part.t === 0 && node.position.equals(on.origin), id + ' 提前移动');
      }
      if (bank.every(t => moving(t.part.t) && t.node.position.y > t.on.origin.y)) seen.add(kind);
    }
  }
  for (const [kind, keys] of Object.entries(hardware)) {
    for (const key of [kind, ...keys]) check(seen.has(key), kind + ' 未同步运动 ' + key);
  }
  seek(duration); // Let the renderer finish through its normal next animation frame.
  return stages;
}

test('整机动画同步开扣、断电、松螺钉、提起并逆序装回', async t => {
  const page = await openScene(t);
  let removal;
  for (const install of [false, true]) {
    await page.locator(install ? '#desk-back' : '#desk-out').dispatchEvent('click');
    const stages = await page.evaluate(sampleBatch, install);
    for (const stage of ['drive', 'disk', 'gpuFeed', 'gpu', 'dimm']) {
      assert.equal(stages.filter(s => s === stage).length, 1, stage);
    }
    if (install) assert.deepEqual(stages, removal.toReversed());
    else {
      assert.ok(stages.indexOf('gpuFeed') < stages.indexOf('gpu'));
      removal = stages;
    }
    await page.locator('#batch-progress').waitFor({ state: 'detached' });
    assert.equal(await page.locator('[data-stop][aria-pressed="true"]').innerText(), install ? '完整装机' : '完全拆开');
  }
});

test('仅核对首个盘位后，整组装回恢复初始状态', async t => {
  const page = await openScene(t);
  await page.locator('.part-row[data-part="drive-1"]').dispatchEvent('click');
  const action = page.locator('#toggle');
  assert.match(await action.innerText(), /核对.*盘位/);
  await action.dispatchEvent('click');
  assert.match(await action.innerText(), /释放钮/);
  await page.locator('#desk-back[data-scope="drive"]').dispatchEvent('click');
  await page.evaluate(() => window.motion?.seek(window.motion.duration));
  await page.locator('#batch-progress').waitFor({ state: 'detached' });
  assert.equal(await page.locator('[data-stop][aria-pressed="true"]').innerText(), '完整装机');
});

test('四路断电只点一次，先拔 AC 1，再同步拔掉其余三路', async t => {
  const page = await openScene(t);
  await page.locator('#train').click();
  await page.locator('[data-task="gpu"][data-phase="out"]').click();
  await page.locator('#toggle').dispatchEvent('click');
  assert.equal(await page.locator('.syllabus .current').count(), 1);
  assert.match(await page.locator('.course-step h3').innerText(), /断开四路交流电源/);
  const trace = await page.evaluate(async () => {
    document.querySelector('#toggle').click();
    const result = [];
    while (example().busy && result.length < 600) {
      result.push([example().step, ...readCords()]);
      await new Promise(requestAnimationFrame);
    }
    return { frames: result, last: readCords(), next: example().step };
  });
  assert.ok(trace.frames.some(([, a, b]) => a > 0 && a < 1 && b === 0));
  assert.ok(trace.frames.some(([, a, b]) => a === 1 && b > 0 && b < 1));
  assert.ok(trace.frames.every(([i, a, b, c, d]) => i === 1 && b === c && c === d && (!b || a === 1)));
  assert.deepEqual(trace.last, [1, 1, 1, 1]);
  assert.equal(trace.next, 2);
  assert.match(await page.locator('.course-step h3').innerText(), /断电与防静电/);
  assert.equal(await page.locator('.syllabus li').filter({ hasText: /NVLink 桥 × 3/ }).count(), 1);
});

test('NVLink 和 GPU 供电分两段示范，示范中仍可退出', async t => {
  const page = await openScene(t);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#train').click();
  await page.locator('[data-task="battery"][data-phase="out"]').click();
  await page.evaluate(() => {
    for (let i = 0; i < 20 && !document.querySelector('.course-step h3').textContent.includes('NVLink'); i++)
      document.querySelector('#toggle').click();
  });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  for (const [kind, count] of [['bridge', 12], ['gpuFeed', 8]]) {
    await page.locator('#toggle').dispatchEvent('click');
    for (const pass of [1, 2]) {
      await page.waitForFunction(pass => window.example?.().pass === pass, pass);
      const state = await page.evaluate(() => {
        const step = motion.steps[0];
        const result = [example().kind, step.peers.length];
        motion.seek(motion.duration);
        return result;
      });
      assert.deepEqual(state, [kind, pass === 1 ? 1 : count - 1]);
    }
    await page.waitForFunction(() => !example().busy);
  }
  await page.locator('#toggle').dispatchEvent('click');
  await page.keyboard.press('l');
  await page.locator('#exit').click();
  assert.equal(await page.locator('#exit').count(), 0);
  assert.equal(await page.evaluate(() => example().busy), false);
});
