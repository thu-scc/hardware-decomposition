import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dir = mkdtempSync(join(tmpdir(), 'racklab-placement-'));
let browser;
before(async () => {
  cpSync(new URL('../dist/', import.meta.url), dir, { recursive: true });
  const assets = join(dir, 'assets');
  const app = join(assets, readdirSync(assets).find(name => /^app\..+\.js$/.test(name)));
  writeFileSync(app, readFileSync(app, 'utf8').replace('  function W() {', `
    window.placement = { Ah, op:Th, I, ln, scene:l, camera:o, read:()=>re, panning:()=>!!P };
    function W() {`));
  browser = await chromium.launch({ channel: 'chrome' });
});
after(async () => {
  await browser?.close();
  rmSync(dir, { recursive: true, force: true });
});

async function open(t) {
  const page = await browser.newPage({ offline:true, reducedMotion:'reduce', viewport:{width:1280,height:800} });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  t.after(async () => { await page.close(); assert.deepEqual(errors, []); });
  page.setDefaultTimeout(20_000);
  await page.goto(pathToFileURL(join(dir, 'index.html')).href);
  await page.waitForFunction(() => window.placement);
  return page;
}

test('EPYC 拆卸完成后处理器平放在 11 号区，选中、取消和切换视角都不改变位置', async t => {
  const page = await open(t);
  const click = selector => page.locator(selector).dispatchEvent('click');
  await click('#train');
  await click('[data-task="cpu"][data-phase="out"]');
  const count = await page.locator('.course-step progress').evaluate(p => p.max);
  for (let step=1; step<count; step++) await click('#toggle');
  assert.match(await page.locator('.course-step h3').innerText(), /沿导轨抽出 CPU 1/);
  // Run the actual final lift through its last animation frame.
  await page.emulateMedia({ reducedMotion:'no-preference' });
  await click('#toggle');
  await page.locator('#next-phase').waitFor();
  await page.waitForFunction(() => !placement.panning());
  const pose = () => page.evaluate(async () => {
    await new Promise(requestAnimationFrame);
    const { scene, camera, ln, I, read } = placement;
    const node = scene.parts.get('cpu-1'), box = new ln().setFromObject(node,true);
    const center = box.getCenter(new I()), state = read();
    return { selected:state.selected, removed:state.removed.has('cpu-1'), parked:!!node.userData.parked,
      center:center.toArray(), bottom:box.min.y, rotation:node.quaternion.toArray(),
      projected:center.project(camera).toArray(), phase:state.phase, step:state.step };
  });
  const done = await pose();
  assert.ok(done.parked && done.removed && done.selected==='cpu-1' && done.step===count);
  assert.ok(done.bottom>=0 && done.bottom<1 && Math.abs(done.center[0]-377)<1 && Math.abs(done.center[2]-83)<1);
  assert.ok(done.projected.every(v => Math.abs(v)<1), '完成时镜头应能看到桌面上的处理器');
  assert.deepEqual(done.rotation, [0,0,0,1]);
  await page.emulateMedia({ reducedMotion:'reduce' });
  for (const key of ['4','1']) {
    await page.keyboard.press(key);
    assert.deepEqual((await pose()).center,done.center);
    await page.mouse.click(780,445);
    const cleared = await pose();
    assert.equal(cleared.selected, null);
    await page.locator('.marker button[data-pin="cpu-1"]').click();
    const selected = await pose();
    assert.equal(selected.selected,'cpu-1');
    for (const snapshot of [cleared,selected]) {
      assert.equal(snapshot.phase,'out');
      assert.equal(snapshot.step,count);
      assert.ok(snapshot.parked && snapshot.removed);
      assert.deepEqual(snapshot.center,done.center);
      assert.deepEqual(snapshot.rotation,done.rotation);
    }
  }
  await click('#next-phase');
  const install = await pose();
  assert.equal(install.phase,'back');
  assert.ok(!install.parked && install.removed && install.center[1]>150);
  assert.match(await page.locator('.course-step h3').innerText(), /核对载架方向/);
});

test('松开一颗上盖螺钉后切机架，独立样机与工作台分别保留接线和拆装进度', async t => {
  const page = await open(t);
  const click = selector => page.locator(selector).dispatchEvent('click');
  const state = () => page.evaluate(() => {
    const {rack,extended,cursor,flags,removed} = placement.read();
    return {rack,extended,cursor,flags,removed:[...removed]};
  });
  for (const unplugged of [false,true]) {
    await click('#reset');
    if (unplugged) {
      await click('.part-row[data-part="riser-1"]');
      await click('#end-riser-1-plug2');
      await click('#toggle');
      await click('#toggle');
      await click('#back');
    }
    const locked = await state();
    assert.equal(!!locked.flags['riser-1/plug2'],unplugged);
    await click('#rack');
    assert.equal((await state()).extended,false);
    await click('#slide');
    assert.match(await page.locator('#notice').innerText(),/请先拔下 LAN 1 服务器端/);
    await click('#bench');
    assert.deepEqual(await state(),locked);
    await click('.part-row[data-part="cover-1"]');
    await click('#toggle');
    const bench = await state();
    assert.equal(bench.flags['lid/bolt-1'],1);
    assert.equal(bench.cursor['cover-1'],1);
    await click('#rack');
    const notice = await page.locator('#notice').innerText();
    assert.match(notice,/独立机架样机.*LAN 1.*LC 1、LC 2、IB DAC.*工作台接线不变/);
    assert.equal(notice.includes('LAN 2'),!unplugged);
    const rack = await state();
    assert.ok(rack.rack && rack.extended);
    assert.equal(rack.flags['lid/bolt-1'],1);
    for (const key of ['riser-1/plug1','riser-1/plug2','ocp-1/plug1','ocp-1/plug2','nic-1/plug'])
      assert.equal(rack.flags[key],1);
    await click('.rack-patch');
    await click('[data-plug="ib/far"]');
    await click('#toggle');
    const changed = await state();
    assert.equal(changed.flags['patch/ib/far'],1);
    await click('#bench');
    assert.deepEqual(await state(),bench);
    await click('#rack');
    assert.deepEqual(await state(),changed);
    await click('#bench');
    assert.deepEqual(await state(),bench);
    await click('#fast-pick-1');
    await click('#fast-turn');
    const secured = await state();
    assert.equal(secured.flags['lid/bolt-1'],0);
    assert.equal(!!secured.flags['riser-1/plug2'],unplugged);
    assert.ok(!secured.flags['nic-1/plug'] && !secured.flags['ocp-1/plug1'] && !secured.flags['riser-1/plug1']);
  }
});

test('上盖训练中切换到拉出的机架，退出时回到工作台并保留未操作的五路外线', async t => {
  const page=await open(t);
  const click=selector=>page.locator(selector).dispatchEvent('click');
  for(const during of [false,true]){
    await page.emulateMedia({reducedMotion:'reduce'});
    await click('#train');
    await click('[data-task="lid"][data-phase="out"]');
    for(let i=0;i<4;i++) await click('#toggle');
    const flags=await page.evaluate(()=>placement.read().flags);
    assert.equal(flags['lid/bolt-1'],1);
    await click('#rack');
    assert.equal(await page.evaluate(()=>placement.read().extended),true);
    if(during) {
      await page.emulateMedia({reducedMotion:'no-preference'});
      await click('#toggle');
      assert.ok(await page.evaluate(()=>placement.read().busy));
    }
    await click('#exit');
    const state=await page.evaluate(()=>{
      const {flags,rack,step,busy}=placement.read();
      return {flags,rack,step,busy};
    });
    assert.ok(!state.rack&&!state.busy&&state.step===null);
    for(const key of ['riser-1/plug1','riser-1/plug2','ocp-1/plug1','ocp-1/plug2','nic-1/plug']){
      assert.equal(state.flags[key],flags[key]);
      assert.ok(!state.flags[key]);
    }
    assert.equal(state.flags['lid/bolt-1'],1);
    assert.match(await page.locator('#notice').innerText(),/返回工作台并保留接线/);
  }
});

test('开盖训练借用拉出的样机，机尾无工作台插头，实际接线步骤回到工作台',async t=>{
  const page=await open(t);
  await page.evaluate(()=>{
    const {Ah,read,scene:{patchwork},op}=placement;
    for(const lesson of ['raid','nic','all']){
      Ah.training(true,lesson,'back');
      const flags={...read().flags};
      Ah.toggleRack();
      if(!read().rack||!read().extended||patchwork.items.some(x=>x.original.visible))
        throw Error('拉出机箱带着原插头 '+lesson+' '+op()?.key);
      if(JSON.stringify(read().flags)!==JSON.stringify(flags))throw Error('改变了课堂接线');
      if(lesson==='raid'){
        Ah.toggleRack();
        if(read().rack||!patchwork.items.find(p=>p.item.id==='ib').original.visible)throw Error('工作台未恢复');
        continue;
      }
      for(let i=0;op()&&read().rack;i++){
        if(i>130||read().blocked)throw Error(read().blocked||'未回到工作台 '+lesson);
        Ah.togglePart();
      }
      if(read().rack||!op()||!document.getElementById('rack').disabled)throw Error('未先返回工作台 '+lesson);
      const before=read().step;
      Ah.togglePart();
      if(read().step!==before+1)throw Error('未进入下一项');
    }
  });
});
