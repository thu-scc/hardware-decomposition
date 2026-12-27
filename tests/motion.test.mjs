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
  `).replace('  function W() {', `
    window.serviceHit = key => {
      const mark=targets.get(key),world=mark.g.localToWorld(mark.point.clone());
      const depth=world.distanceTo(o.position),v=world.project(o);
      p.pick((1+v.x)*_/2,(1-v.y)*m/2,_,m);
      return {surface:p.surfaceKey(),near:depth-p.hitDistance(),x:v.x,y:v.y};
    };
    window.carriers = {
      selectBoard(){Ah.select('backplane-1',true,'backplane-1')},
      rackMat(){
        jumpToStop(5);
        rn({rack:true,extended:true,railStage:2,table:true},false,true);
        Ah.select('backplane-1');
      },
      rackView(target,eye){
        const center=new I(...target),delta=new I(...eye).sub(center);
        const shot={center,yaw:Math.atan2(delta.x,delta.z),tilt:Math.asin(delta.y/delta.length()),distance:delta.length(),fov:25};
        const pan=rackClearance(shot);
        return {same:pan===shot,height:center.y+Math.sin(pan.tilt)*pan.distance,scale:viewHeight(pan)/viewHeight(shot)};
      },
      start(phase){
        Ah.reset();
        Ah.training(true,'backplane',phase);
        for(let n=0;currentOp(re)?.demo?.kind!=='drive';n++){
          if(n>40||re.blocked)throw Error('盘托示范未出现 '+re.blocked);
          Ah.togglePart();
        }
        if(!re.rack)Ah.toggleRack();
      },
      centers(){
        return Array.from({length:24},(_,i)=>{
          const g=joints.get('drive-'+(i+1)+'/face').g;
          return g.getWorldPosition(new I()).toArray();
        });
      },
      status:()=>({part:re.selected,op:currentOp(re)?.key,step:re.step,blocked:re.blocked,
        rack:re.rack,busy:re.busy,removed:[...re.removed].filter(id=>id.startsWith('drive-'))}),
    };
  function W() {
  `).replace('function followService(batch){', `function followService(batch){
    window.frameProbe = key => {
      const mark=targets.get(key), p=mark.g.localToWorld(mark.point.clone()).project(o);
      return { point:p.toArray(), distance:a.getDistance() };
    };
  `).replace(end, `
    window.motion = { steps, duration, tracks, joints, blankPieces, state, batchClock,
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
  check(resident.length === 3, '三块预装挡板');
  const bolts = [...joints.keys()].filter(k => k.startsWith('gpu-1/bolt')).map(k => k.split('/')[1]);
  check(bolts.length > 0, 'GPU 固定螺钉');
  const hardware = { dimm: ['rear', 'front'], gpu: ['plug', ...bolts] };
  const diskType = id => joints.has(id + '/retainer1') ? 'U.2' : 'SATA';
  const counts = { drive: 24, 'U.2': 2, SATA: 22, fan: 8, dimm: 24, gpuFeed: 8, gpuBolts: 8, gpu: 8 };
  const motions = {
    drive: ['handle', 'travel'], fan: ['travel'],
    'U.2': ['face', 'retainer1', 'retainer-1', 'ssd'],
    SATA: ['bolt1', 'bolt2', 'bolt3', 'bolt4', 'face', 'ssd'],
    dimm: [...hardware.dimm, 'travel'], gpuFeed: ['plug'], gpuBolts: bolts, gpu: ['travel'],
  };
  const stages = [];
  // Installation reverses the physical stages, but still shows one part first.
  const playback = install ? steps.toReversed() : steps;
  const initial = install ? 1 : 0;
  const leads = new Map([
    ['lan-1', 'riser-1', '1'], ['lan-2', 'riser-1', '2'],
    ['fiber-1', 'ocp-1', '1'], ['fiber-2', 'ocp-1', '2'], ['dac-1', 'nic-1', ''],
  ].map(([id, host, n]) => [id, {
    plug: joints.get(host + '/plug' + n), tab: joints.get(host + '/tab' + n), expected: initial,
  }]));
  const rear = playback.filter(s => leads.has(s.peers[0].id)).map(s => s.peers[0].id);
  check(rear.length === leads.size && new Set(rear).size === leads.size, '机尾五路应分别演示 ' + rear);
  if (!install) check(rear.join() === [...leads.keys()].join(), '机尾拔线顺序错误 ' + rear);
  const tray = tracks.find(t => t.id === 'daughter-1');
  const cage = tracks.find(t => t.kind === 'fanframe');
  const fans = tracks.filter(t => t.kind === 'fan');
  const contents = tracks.filter(t => /^wire-(29|3[0-6])$/.test(t.id));
  check(cage && fans.length === 8 && contents.length === 8, '双排风扇架应有八只风扇、八条延长线');
  const order = steps.map(step => step.stage);
  for (const [a, b] of [
    ['lan', 'riser'], ['fiber', 'optics'], ['dac', 'nic'],
    ['fanFramePrep', 'fanPlug'], ['fanPlug', 'fanframe'], ['fanframe', 'fan'], ['fan', 'loom'],
    ['support', 'under'], ['under', 'daughter'], ['daughter', 'aiom'], ['daughter', 'power'],
  ]) {
    check(order.includes(a) && order.lastIndexOf(a) < order.indexOf(b), a + ' → ' + b);
  }
  for (const [index, { stage, level, role, peers, start, end }] of playback.entries()) {
    if (stage === 'signal') {
      const i = playback.slice(0, index).filter(s => s.stage === stage).length;
      const sequence = install ? ['carry','a','b'] : ['b','a','carry'];
      check(i < 6 && playback[index].bankEnd === sequence[i % 3], '同槽两端和取放顺序错误');
      check(role === (i < 3 ? 'sample' : 'rest') && peers.length === (i < 3 ? 2 : 14), '先示范一槽，其余七槽同步');
      if (playback[index].bankEnd === 'carry') check(playback[index].spans.every(s => !s.key), '移开同槽排线时又动了插头');
    } else if (role === 'sample') {
      const rest = playback[index + 1];
      check(peers.length === 1 && rest?.role === 'rest' && rest.stage === stage && rest.level === level,
        stage + ' 示范后未在同一批继续');
      check(rest.peers.length && rest.peers.every(p => p.id !== peers[0].id), stage + ' 重复示范件');
    } else if (role === 'rest') {
      check(playback[index - 1]?.role === 'sample', stage + ' 未先示范');
    } else if (playback[index].bankEnd === 'carry') {
      check(playback[index].spans.every(s => !s.key), stage + ' 插拔时不应移动整根线');
    } else check(peers.length === 1 && !(stage in counts), stage + ' 未分段');
    const kind = ['gpuFeed','gpuBolts'].includes(stage) ? 'gpu' : stage === 'disk' ? 'drive' : stage;
    const group = stage === 'disk' ? diskType(peers[0].id) : stage;
    const bank = tracks.filter(t => t.kind === kind && (stage !== 'disk' ||
      joints.has(t.id + '/ssd') && diskType(t.id) === group));
    const keys = motions[group];
    const seen = new Set();
    const lead = leads.get(peers[0].id);
    // The latch is fully depressed for only 2% of the stroke before withdrawal.
    const samples = lead ? 72 : keys || ['support','daughter','fanFramePrep','fanPlug','fanframe'].includes(stage) ? 24 : 1;
    let firstZ, firstAngle;
    for (let i = 0; i < samples; i++) {
      const f = (i + 0.5) / samples;
      const time = install ? duration - end + f * (end - start) : start + f * (end - start);
      check(seek(time) && state.batchMotion.stage === stage && state.batchMotion.role === role, stage);
      if (!i) stages.push(group);
      if (stage === 'fanframe') {
        for (const { id, node, part } of contents) {
          const delta = node.position.clone().sub(part.home).sub(cage.node.position);
          check(delta.length() < 1e-5 && !part.t && node.visible, id + ' 没有随整架移动');
          check(joints.get(id + '/lift').t === 1 &&
            !joints.get(id + '/pull').t && !joints.get(id + '/lock/b').t, id + ' 双端状态错误');
        }
      }
      if (['fanFramePrep','fanPlug','fanframe'].includes(stage)) {
        for (const {id, part, node} of fans) {
          const delta = node.position.clone().sub(part.home).sub(cage.node.position);
          check(!part.t && delta.length() < 1e-5, stage + ' 中风扇脱离整架 ' + id);
        }
      }
      if (stage === 'fanFramePrep') {
        check(!cage.part.t && contents.every(w => !joints.get(w.id + '/lift').t), '微抬时不可提前拔线');
      }
      if (stage === 'fanPlug')
        check(!cage.part.t && joints.get(cage.id + '/guide').t === 1, '应先微抬整架再接触主板端');
      if (stage === 'fan' || stage === 'loom')
        check(cage.part.t === 1 && cage.node.position.z > 750, '整架落桌前操作了 ' + stage);
      if (stage === 'loom')
        check(fans.every(f => f.part.t === 1 && f.node.userData.parked), '工作台拆线座前应移开风扇');
      for (const [id, other] of leads) {
        if (other !== lead) check(other.plug.t === other.expected && !other.tab.t, stage + ' 误动了 ' + id);
      }
      if (lead) {
        const { plug, tab } = lead;
        firstZ ??= plug.g.position.z;
        firstAngle ??= tab.g.rotation.x;
        if (install) {
          check(!tab.t, '回装时手动解锁 ' + tab.key);
          if (tab.g.rotation.x < firstAngle - .01) seen.add('spring');
        } else if (tab.t === 1 && !plug.t) seen.add('unlock');
        if (plug.t > .1 && plug.t < .9 && Math.abs(plug.g.position.z - firstZ) > 1) {
          check(plug.g.visible, '插头移动时不可见 ' + plug.key);
          seen.add('stroke');
        }
        if (i === samples - 1) {
          check(seen.has('stroke') && plug.t === 1 - initial && !tab.t, '插头行程不完整 ' + plug.key);
          check(install ? stage === 'dac' || seen.has('spring') : seen.has('unlock'), '解锁或回弹异常 ' + tab.key);
          lead.expected = 1 - initial;
        }
      }
      if (stage === 'support' || stage === 'under' || stage === 'daughter') {
        const { position, quaternion } = tray.node;
        check(quaternion.angleTo(tray.on.q) < 1e-6, '子板偏斜 ' + stage);
        if (stage !== 'daughter' || tray.travel < .4)
          check(Math.hypot(position.x - tray.on.origin.x, position.z - tray.on.origin.z) < 1e-6, '子板提前横移');
        if (stage === 'support') {
          for (const n of [20, 9, 10]) {
            const plug = joints.get('wire-' + n + '/pull').g;
            check(Math.abs(plug.position.y - position.y) < 1e-6, 'S6 插头未随板升降 ' + n);
          }
          if (position.y > tray.on.origin.y) check(joints.get('daughter-1/lock').t === 1, '子板锁柄尚未释放');
        } else check(joints.get('daughter-1/prelift').t === 1, '底面插头尚未让开');
      }
      for (const [n, b] of resident.entries()) {
        check(pose(b).equals(home[n]) && !joints.get(b.bolt).t, stage + ' 移动了 ' + b.id);
      }
      for (const { id, node } of tracks) {
        check([...node.position, ...node.quaternion].every(Number.isFinite), stage + ' 位姿异常 ' + id);
      }
      const caption = document.querySelector('#batch-names').textContent;
      if (stage === 'signal') {
        check(role === 'sample' ? caption.includes('示范') && peers.every(p => caption.includes(p.id.slice(5).padStart(2, '0'))) :
          caption.includes('其余 7 槽') && caption.includes('14 根同步'), '提示未标明当前排线组 ' + caption);
      } else if (role) check(caption.includes(role === 'sample' ? '示范' : '其余 ' + peers.length), stage + ' 提示错误 ' + caption);
      if (stage === 'disk') {
        const other = group === 'U.2' ? 'SATA' : 'U.2';
        check(caption.includes(group) && !caption.includes(other), '硬盘示范混用了两种固定方式 ' + caption);
        for (const { id } of tracks) {
          if (!joints.has(id + '/ssd') || diskType(id) !== other) continue;
          const still = stages.includes(other) ? 1 - initial : initial;
          check(motions[other].every(key => joints.get(id + '/' + key).t === still), '另一类硬盘同时移动 ' + id);
        }
      }
      if (!keys) continue;
      const active = state.batchMotion.activeIds;
      const sample = role === 'sample';
      const current = bank.filter(t => active.includes(t.id));
      const waiting = bank.filter(t => !active.includes(t.id));
      check(bank.length === counts[group] && current.length === (sample ? 1 : counts[group] - 1),
        stage + ' 动作数量错误 ' + active);
      check(current.length === active.length && active.length === peers.length && peers.every(p => active.includes(p.id)),
        stage + ' 高亮与动作不符');
      const stationary = sample ? initial : 1 - initial;
      if (stage === 'disk') {
        const values = keys.map(key => joints.get(current[0].id + '/' + key).t);
        check(values.every((v, n) => !n || !v || values[n - 1] === 1), '盘体和紧固件次序错误 ' + group + ' ' + values);
      }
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
    for (const stage of ['drive', 'U.2', 'SATA', 'fan', 'gpuFeed', 'gpuBolts', 'gpu', 'bridge', 'dimm']) {
      assert.equal(stages.filter(s => s === stage).length, 2, stage);
    }
    assert.equal(stages.filter(s => s === 'signal').length, 6);
    if (install) {
      const expected = removal.toReversed().filter(stage => stage !== 'bridge');
      expected.splice(expected.indexOf('gpuBolts'), 0, 'bridge', 'bridge');
      assert.deepEqual(stages, expected);
    }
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

test('综合训练开盖前依次拔下 LAN1、LAN2，合盖后直接推回原端口', async t => {
  const page = await openScene(t);
  for (const phase of ['out', 'back']) {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.locator('#train').click();
    await page.locator('[data-task="all"][data-phase="' + phase + '"]').click();
    const previous = await page.evaluate(() => {
      let previous;
      const count = document.querySelectorAll('.syllabus li').length;
      for (let i = 0; i < count; i++) {
        const title = document.querySelector('.course-step h3')?.textContent;
        if (!title || title.includes('LAN')) break;
        previous = title;
        document.querySelector('#toggle').click();
      }
      return previous;
    });
    const out = phase === 'out';
    assert.match(previous, out ? /断电与防静电/ : /装回上盖.*螺钉/);
    assert.match(await page.locator('.course-step h3').innerText(), out ? /断开 LAN1、LAN2/ : /接回 LAN2、LAN1/);
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    const trace = await page.evaluate(async () => {
      const keys = ['plug1', 'plug2', 'tab1', 'tab2'].map(k => 'riser-1/' + k);
      document.querySelector('#toggle').click();
      const frames = [];
      const deadline = performance.now() + 20000;
      while (example().busy && performance.now() < deadline) {
        frames.push(readJoints(keys));
        await new Promise(requestAnimationFrame);
      }
      return { frames, end: readJoints(keys) };
    });
    assert.ok(trace.frames.some(([a, b]) => a > 0 && a < 1 && b === 0), 'LAN1 未单独移动');
    assert.ok(trace.frames.some(([a, b]) => a === 1 && b > 0 && b < 1), 'LAN2 未单独移动');
    assert.ok(trace.frames.every(([a, b, x, y]) => (a === 1 || b === 0) && (out || (!x && !y))));
    assert.deepEqual(trace.end, out ? [1, 1, 0, 0] : [0, 0, 0, 0]);
    if (out) assert.match(await page.locator('.course-step h3').innerText(), /卸下上盖.*螺钉/);
    await page.locator('#exit').click();
    await page.locator('#reset').click();
  }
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

test('机架盘托首件不跳位，示范中退出只保留已完成的拆装',async t=>{
  const page=await openScene(t);
  for(const phase of ['out','back'])for(const pass of [1,2]){
    await page.emulateMedia({reducedMotion:'reduce'});
    const initial=await page.evaluate(phase=>{
      carriers.start(phase);
      return carriers.status();
    },phase);
    const out=phase==='out';
    assert.equal(initial.rack,true);
    assert.equal(initial.removed.length,out?0:24);
    await page.emulateMedia({reducedMotion:'no-preference'});
    const jump=await page.evaluate(()=>{
      const before=carriers.centers();
      document.querySelector('#toggle').click();
      motion.seek(0);
      return Math.max(...carriers.centers().map((p,i)=>Math.hypot(...p.map((a,j)=>a-before[i][j]))));
    });
    assert.ok(jump<1,'静止到起步的位移为 '+jump+' mm');
    if(pass===2){
      await page.evaluate(()=>motion.seek(motion.duration));
      await page.waitForFunction(()=>example().pass===2);
    }
    const stopped=await page.evaluate(()=>{
      motion.seek(motion.duration*.42);
      document.querySelector('#exit').click();
      return carriers.status();
    });
    assert.equal(stopped.busy,false);
    assert.equal(stopped.step,null);
    assert.equal(stopped.blocked,null);
    assert.equal(stopped.removed.length,out?pass-1:25-pass);
    const first=out?'drive-1':'drive-24';
    assert.equal(stopped.removed.includes(first),out===(pass===2));
    assert.equal(stopped.part,out?'drive-'+pass:'drive-'+(25-pass));
    assert.ok(stopped.op.startsWith(stopped.part+'/'));
  }
});

test('机架转场绕开上方交换机，入镜时不改变目标投影大小',async t=>{
  const page=await openScene(t);
  const result=await page.evaluate(()=>{
    // From the eight-card trolley to the rear PCIe fasteners. This ray
    // used to enter U40 before the server itself came into view.
    const view=carriers.rackView([162,162,407],[-177,1109,75]);
    const close=carriers.rackView([185,165,373],[210,346,275]);
    return {view,close};
  });
  assert.ok(result.view.height<845);
  assert.ok(Math.abs(result.view.scale-1)<.001);
  assert.equal(result.close.same,true);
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
      const deadline = performance.now() + 20000;
      while (example().busy && performance.now() < deadline) {
        frames.push(readJoints(keys));
        await new Promise(requestAnimationFrame);
      }
      return { frames, advanced: example().step - start, end: readJoints(keys) };
    }, phase === 'out' ? keys : keys.toReversed());
    const init = phase === 'out' ? 0 : 1, done = 1 - init;
    assert.equal(trace.advanced, 1);
    assert.ok(trace.frames.some(([a, b]) => a > 0 && a < 1 && b === init));
    assert.ok(trace.frames.some(([a, b]) => a === done && b > 0 && b < 1));
    for(let i=1;i<keys.length;i++){
      assert.ok(trace.frames.every(row=>row[i-1]===done||row[i]===init),'相邻手柄不能重叠，换边时须先收刀');
      assert.ok(trace.frames.some(row=>row[i]>0&&row[i]<1),'每颗螺钉均有连续行程');
    }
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
    for (const stage of ['drive', 'fan', 'gpuBolts', 'dimm']) {
      const [single, rest] = steps.filter(step => step.stage === stage);
      const key = single.peers[0].id + '/' + ({ drive:'release', fan:'release', gpuBolts:'bolt-1', dimm:'rear' })[stage];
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
  assert.equal(positions.length, 6);
  for (const [stage, role, x, y, z] of positions) {
    assert.ok(Math.max(Math.abs(x),Math.abs(y),Math.abs(z)) < 1, JSON.stringify({ stage, role, x, y, z }));
  }
});

test('机柜侧桌拆装背板时，镜头始终能看见正在移动的板身',async t=>{
  const page=await openScene(t);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(()=>carriers.rackMat());
  await page.emulateMedia({reducedMotion:'no-preference'});
  for(const install of [true,false]){
    if(!install)await page.evaluate(()=>carriers.selectBoard());
    await page.locator('#work-piece').dispatchEvent('click');
    const points=await page.evaluate(async install=>{
      const {steps,duration,seek}=motion,step=steps.find(s=>s.stage==='backplane');
      const travel=step.spans.find(s=>!s.key),views=[];
      for(const f of [.04,.12,.2,.4,.6,.8,.95]){
        const u=travel.at+(travel.until-travel.at)*(install?1-f:f);
        let low=step.begin,high=step.finish;
        for(let i=0;i<24;i++){
          const mid=(low+high)/2;
          if(motion.batchClock(step.peers[0],mid)<u)low=mid;
          else high=mid;
        }
        seek(install?duration-high:high);
        await new Promise(requestAnimationFrame);
        views.push(frameProbe('backplane-1/grip').point);
      }
      seek(duration);
      return views;
    },install);
    for(const xy of points)assert.ok(Math.max(...xy.map(Math.abs))<1,JSON.stringify(xy));
    await page.waitForFunction(()=>!carriers.status().busy);
  }
});

test('整机双向演示中两路 CPU 顶盖、风扇插头及背板支架底脚在真实视线内',async t=>{
  const page=await openScene(t);
  await page.setViewportSize({width:1366,height:768});
  for(const install of [false,true]){
    await page.locator(install?'#desk-back':'#desk-out').dispatchEvent('click');
    const views=await page.evaluate(async install=>{
      const {steps,duration,batchClock,seek}=motion,views=[];
      for(const step of install?steps.toReversed():steps){
        const keys=step.stage==='sink'?['plug','tim']:step.stage==='bpframe'?['bolt6']:[];
        for(const key of install?keys.toReversed():keys){
          const span=step.spans.find(s=>s.key===key),peer=step.peers[0];
          let low=step.begin,high=step.finish;
          for(let i=0;i<25;i++){
            const mid=(low+high)/2;
            if(batchClock(peer,mid)<(span.at+span.until)/2)low=mid;
            else high=mid;
          }
          seek(install?duration-high:high);
          await new Promise(requestAnimationFrame);
          const name=peer.id+'/'+key;
          views.push({name,...serviceHit(name)});
        }
      }
      seek(duration);
      return views;
    },install);
    assert.equal(views.length,5);
    for(const view of views){
      assert.ok(Math.max(Math.abs(view.x),Math.abs(view.y))<.78,JSON.stringify(view));
      assert.ok(view.near<12,JSON.stringify(view));
    }
    await page.locator('#batch-progress').waitFor({state:'detached'});
  }
});

test('风扇线先近看主板插头，再从下方看压片和线座，同组压片均可见', async t => {
  const page = await openScene(t);
  await page.locator('#desk-out').dispatchEvent('click');
  const samples = await page.evaluate(async () => {
    const samples=[];
    for(const step of motion.steps.filter(s => s.stage === 'fanPlug'||s.stage === 'loom')){
      const visible = node => {
        for(let n=node;n;n=n.parent)if(!n.visible)return false;
        return true;
      };
      for(const [u,op] of step.stage==='fanPlug'?[[.42,'a']]:[[.17,'lock/b'],[.47,'b']]){
        motion.seek(step.begin+(step.finish-step.begin)*(u-step.from)/(step.to-step.from));
        await new Promise(requestAnimationFrame);
        for(const id of motion.state.batchMotion.activeIds){
          const probe=frameProbe(id+'/'+op);
          const screw=motion.joints.get(id+'/lock/b').g;
          samples.push({op,id,role:step.role,point:probe.point,holder:visible(screw),
            fromBelow:motion.state.batchMotion.underside});
        }
      }
    }
    motion.seek(motion.duration);
    return samples;
  });
  assert.equal(samples.length,24);
  for(const row of samples){
    const {op,role,point:[x,y,z],holder,fromBelow}=row;
    assert.equal(fromBelow,op!=='a',JSON.stringify(row));
    if(fromBelow)assert.ok(holder,JSON.stringify(row));
    const margin=role==='sample'?.68:1;
    assert.ok(Math.abs(x)<margin && Math.abs(y)<margin && Math.abs(z)<1,JSON.stringify(row));
  }
});
