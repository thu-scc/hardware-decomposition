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
    window.readJoints = names => names.map(key => joints.get(key).t);
    window.readCords = () => [1,2,3,4].map(i => joints.get('ac/'+i).t);
    window.example = () => ({step:re.step, busy:re.busy, kind:pending?.demo?.kind, pass:pending?.pass});
  `).replace('function followService(batch){', `function followService(batch){
    window.frameProbe = key => {
      const mark=targets.get(key), p=mark.g.localToWorld(mark.point.clone()).project(o);
      return { point:p.toArray(), distance:a.getDistance() };
    };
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
  const counts = { drive: 24, disk: 12, fan: 8, dimm: 24, gpuFeed: 8, gpu: 8 };
  const motions = {
    drive: ['handle', 'travel'], disk: ['ssd'], fan: ['travel'],
    dimm: [...hardware.dimm, 'travel'], gpuFeed: ['plug'], gpu: [...bolts, 'travel'],
  };
  const stages = [];
  // Installation reverses the physical stages, but still shows one part first.
  const playback = install ? steps.toReversed() : steps;
  const initial = install ? 1 : 0;
  for (const [index, { stage, level, role, peers, start, end }] of playback.entries()) {
    if (role === 'sample') {
      const rest = playback[index + 1];
      check(peers.length === 1 && rest?.role === 'rest' && rest.stage === stage && rest.level === level,
        stage + ' 示范后未在同一批继续');
      check(rest.peers.length && rest.peers.every(p => p.id !== peers[0].id), stage + ' 重复示范件');
    } else if (role === 'rest') {
      check(playback[index - 1]?.role === 'sample', stage + ' 未先示范');
    } else check(peers.length === 1 && !(stage in counts), stage + ' 未分段');
    const kind = stage === 'gpuFeed' ? 'gpu' : stage === 'disk' ? 'drive' : stage;
    const bank = tracks.filter(t => t.kind === kind && (stage !== 'disk' || joints.has(t.id + '/ssd')));
    const keys = motions[stage];
    const seen = new Set();
    const samples = keys ? 24 : 1;
    for (let i = 0; i < samples; i++) {
      const f = (i + 0.5) / samples;
      const time = install ? duration - end + f * (end - start) : start + f * (end - start);
      check(seek(time) && state.batchMotion.stage === stage && state.batchMotion.role === role, stage);
      if (!i) stages.push(state.batchMotion.stage);
      for (const [n, b] of resident.entries()) {
        check(pose(b).equals(home[n]) && !joints.get(b.bolt).t, stage + ' 移动了 ' + b.id);
      }
      for (const { id, node } of tracks) {
        check([...node.position, ...node.quaternion].every(Number.isFinite), stage + ' 位姿异常 ' + id);
      }
      const caption = document.querySelector('#batch-names').textContent;
      if (role) check(caption.includes(role === 'sample' ? '示范' : '其余 ' + peers.length), stage + ' 提示错误 ' + caption);
      if (!keys) continue;
      const active = state.batchMotion.activeIds;
      const sample = role === 'sample';
      const current = bank.filter(t => active.includes(t.id));
      const waiting = bank.filter(t => !active.includes(t.id));
      check(bank.length === counts[stage] && current.length === (sample ? 1 : counts[stage] - 1),
        stage + ' 动作数量错误 ' + active);
      check(current.length === active.length && active.length === peers.length && peers.every(p => active.includes(p.id)),
        stage + ' 高亮与动作不符');
      const stationary = sample ? initial : 1 - initial;
      // Inspect joint and travel values, so a correct caption cannot hide an early start.
      for (const key of keys) {
        const read = t => key === 'travel' ? t.part.t : joints.get(t.id + '/' + key).t;
        const value = read(current[0]);
        check(current.every(t => read(t) === value), stage + ' 未同步 ' + key);
        check(waiting.every(t => read(t) === stationary), stage + ' 非当前部件移动 ' + key);
        const lift = key === 'travel' && kind !== 'drive';
        if (value > 0 && value < 1 && (!lift || current.every(t => t.node.position.y > t.on.origin.y))) seen.add(key);
      }
      if (!hardware[kind]) continue;
      for (const { id, part, node, on } of bank) {
        const values = hardware[kind].map(key => joints.get(id + '/' + key).t);
        if (kind === 'gpu' && values[0] < 1) check(values.slice(1).every(x => x === 0), id + ' 未拔供电先松螺钉');
        if (values.some(x => x < 1)) check(part.t === 0 && node.position.equals(on.origin), id + ' 提前移动');
      }
    }
    for (const key of keys ?? []) check(seen.has(key), stage + ' ' + role + ' 未运动 ' + key);
  }
  seek(duration); // Let the renderer finish through its normal next animation frame.
  return stages;
}

test('整机拆装均先示范一件，其余同步开扣、断电、松螺钉和提起', async t => {
  const page = await openScene(t);
  let removal;
  for (const install of [false, true]) {
    await page.locator(install ? '#desk-back' : '#desk-out').dispatchEvent('click');
    const stages = await page.evaluate(sampleBatch, install);
    for (const stage of ['drive', 'disk', 'fan', 'gpuFeed', 'gpu', 'dimm']) {
      assert.equal(stages.filter(s => s === stage).length, 2, stage);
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

test('横梁四颗螺钉只占一步，先演示一颗再处理另外三颗', async t => {
  const page = await openScene(t);
  const keys = ['-1-front', '-1-rear', '1-front', '1-rear'].map(s => 'brace-1/bolt' + s);
  for (const phase of ['out', 'back']) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('#train').click();
    await page.locator('[data-task="gpu"][data-phase="' + phase + '"]').click();
    const row = page.locator('.syllabus li').filter({ hasText: /横梁螺钉/ });
    assert.equal(await row.count(), 1);
    assert.match(await row.innerText(), /× 4/);
    await page.evaluate(() => {
      for (let i = 0; i < 16 && !document.querySelector('.course-step h3').textContent.includes('横梁螺钉'); i++) {
        document.querySelector('#toggle').click();
      }
    });
    assert.match(await row.getAttribute('class'), /current/);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const trace = await page.evaluate(async keys => {
      document.querySelector('#toggle').click();
      const frames = [], start = example().step;
      while (example().busy && frames.length < 600) {
        frames.push(readJoints(keys));
        await new Promise(requestAnimationFrame);
      }
      return { frames, advanced: example().step - start, end: readJoints(keys) };
    }, phase === 'out' ? keys : keys.toReversed());
    const init = phase === 'out' ? 0 : 1, done = 1 - init;
    assert.equal(trace.advanced, 1);
    assert.ok(trace.frames.some(([a, b]) => a > 0 && a < 1 && b === init));
    assert.ok(trace.frames.some(([a, b]) => a === done && b > 0 && b < 1));
    assert.ok(trace.frames.every(([a, b, c, d]) => b === c && c === d && (a === done || b === init)));
    assert.deepEqual(trace.end, [done, done, done, done]);
    await page.locator('#exit').click();
    await page.locator('#reset').click();
  }
});

test('整机播放先对准示范件，重复时拉远，开扣前的转场不带动关节', async t => {
  const page = await openScene(t);
  await page.locator('#desk-out').dispatchEvent('click');
  const poses = await page.evaluate(async () => {
    const { steps, duration, joints, seek } = motion;
    const observations = [];
    for (const stage of ['drive', 'fan', 'gpu', 'dimm']) {
      const [single, rest] = steps.filter(step => step.stage === stage);
      const key = single.peers[0].id + '/' + ({ drive:'release', fan:'release', gpu:'bolt-1', dimm:'rear' })[stage];
      for (const step of [single, rest]) {
        seek(step.begin - 10);
        const before = joints.get(key).t;
        await new Promise(requestAnimationFrame);
        observations.push({ stage, role:step.role, before, ...frameProbe(key) });
      }
    }
    seek(duration);
    return observations;
  });
  for (let i = 0; i < poses.length; i += 2) {
    const sample = poses[i], rest = poses[i + 1];
    assert.equal(sample.before, 0, sample.stage);
    assert.ok(sample.point.every(x => Math.abs(x) < 1), JSON.stringify(sample));
    assert.ok(sample.distance < rest.distance * .8, JSON.stringify([sample, rest]));
  }
});

test('从单个盘架进入整组拆卸，镜头从机头跟到桌面 SSD', async t => {
  const page = await openScene(t);
  await page.locator('.part-row[data-part="drive-1"]').dispatchEvent('click');
  await page.locator('#toggle').dispatchEvent('click');
  await page.locator('#desk-out[data-scope="drive"]').dispatchEvent('click');
  const positions = await page.evaluate(async () => {
    const rows = [];
    for (const step of motion.steps) {
      if (!['drive','disk'].includes(step.stage)) continue;
      motion.seek(step.begin + 25);
      await new Promise(requestAnimationFrame);
      const key = step.peers[0].id + (step.stage === 'disk' ? '/face' : '/bay');
      rows.push([step.stage, step.role, ...frameProbe(key).point]);
    }
    motion.seek(motion.duration);
    return rows;
  });
  assert.equal(positions.length, 4);
  for (const [stage, role, x, y, z] of positions) {
    assert.ok(Math.max(Math.abs(x),Math.abs(y),Math.abs(z)) < 1, JSON.stringify({ stage, role, x, y, z }));
  }
});
