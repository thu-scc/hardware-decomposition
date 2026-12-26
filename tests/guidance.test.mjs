import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

async function open(t) {
  const browser = await chromium.launch({channel:'chrome'});
  t.after(() => browser.close());
  const page = await browser.newPage({offline:true, reducedMotion:'reduce', viewport:{width:1366,height:768}});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  t.after(() => assert.deepEqual(errors, []));
  page.setDefaultTimeout(10_000);
  await page.goto(new URL('../dist/index.html?storage=direct', import.meta.url).href);
  await page.locator('#stage canvas').waitFor();
  return page;
}

test('单独取出网卡和整机拆卸时，课程和退出后的网卡说明均兼容实际横梁位置', async t => {
  const page = await open(t);
  const click = s => page.locator(s).dispatchEvent('click');
  const note = /取出网卡无需改变 GPU 固定横梁的当前状态/;
  for (const task of ['all','nic']) {
    await click('#train');
    await click('[data-task="'+task+'"][data-phase="out"]');
    await page.evaluate(() => {
      for(let i=0;i<50;i++){
        if(document.querySelector('.course-step h3')?.innerText==='取出 ConnectX-7') return;
        document.querySelector('#toggle:enabled')?.click();
      }
      throw Error('未找到取出网卡步骤');
    });
    await page.keyboard.press('4');
    assert.match(await page.locator('.course-step p').innerText(), note);
    await click('#exit');
    assert.match(await page.locator('.live-op p').innerText(), note);
    await click('#back');
    await click('.part-row[data-part="brace-1"]');
    assert.equal(await page.locator('.status').innerText(), task==='all'?'已拆下':'已安装');
    assert.equal(await page.locator('.fast-grid .loose').count(),task==='all'?4:0);
  }
});

test('散热器手选螺钉与建议顺序分开显示，面板和模型均能试错和继续', async t => {
  const page = await open(t);
  const click = s => page.locator(s).dispatchEvent('click');
  const select = async () => {
    await click('.part-row[data-part^="sink-"]');
    await click('.numbers [data-part="sink-2"]');
  };
  await click('[data-stop="1"]');
  await select();
  await click('#toggle');
  for (const out of [true,false]) {
    if(!out){
      await select();
      for(let i=0;i<3;i++) await click('#toggle');
    }
    const verb=out?'松开':'锁紧', first=out?6:1, last=out?1:6;
    const label = n => verb+'散热器螺钉 '+n;
    const action = page.locator('#toggle');
    assert.equal(await action.innerText(),label(first));
    await click('#fast-pick-'+last);
    const note='当前选中 '+last+' 号，建议先'+verb+' '+first+' 号。';
    assert.equal(await page.locator('.fast-order').innerText(),note);
    await click('#fast-resume');
    assert.equal(await action.innerText(),label(first));
    assert.equal(await page.locator('.fast-order').count(),0);
    await click('#fast-pick-'+last);
    const ring=page.locator('#hotspot.manual-turn:visible');
    await ring.waitFor();
    assert.ok((await ring.getAttribute('aria-label')).includes(note));
    assert.ok((await action.innerText()).includes('手动'+verb));
    // The intervening synthetic turns take no time. Separate the two
    // physical clicks by more than the app's double-click guard.
    if(!out) await page.waitForTimeout(320);
    await (out?page.locator('#fast-turn'):ring).click();
    assert.ok((await page.locator('#notice.shown').innerText()).includes('已'+verb+' '+last+' 号，偏离推荐顺序'));
    for(let n=first;n!==last;n+=out?-1:1){
      assert.equal(await action.innerText(),label(n));
      assert.equal(await page.locator('.fast-order').count(),0);
      await click('#toggle');
    }
    assert.equal(await action.innerText(),out?'提起 CPU 2 散热器':'接回 CPU 2 风扇线');
    await click('#toggle');
    if(out) await click('#toggle');
  }
});

test('切换窗口宽度和速度后，操作指南和图标仍在首屏可点击',async t=>{
  const page = await open(t);
  const sizes = [
    [320,568],[336,568],[375,812],[390,844],[412,915],[915,412],[412,915],[414,896],[430,932],[444,960],
    [751,860],[961,860],[1031,860],[1121,860],[1201,860],
  ];
  for(const [width,height] of sizes) {
    await page.setViewportSize({width,height});
    await page.locator('#speed').click();
    await page.locator('[data-rate="'+(width%3===0?'2':'0.25')+'"]').click();
    const visible=await page.locator('#guide').evaluate(button=>{
      const r=button.getBoundingClientRect(),icon=button.querySelector('svg').getBoundingClientRect();
      return [r,icon].every(b=>b.left>=0&&b.right<=innerWidth&&b.width>0)&&
        button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
    });
    assert.ok(visible, String(width));
  }
  await page.locator('#guide').click();
  await page.locator('#help[open]').waitFor();
});

test('上盖双钮步骤在标注开关前后提示可用入口，切换和定位不改变进度', async t => {
  const page=await open(t);
  await page.setViewportSize({width:1402,height:877});
  const click=s=>page.locator(s).dispatchEvent('click');
  const control=page.locator('#toggle'), text=page.locator('.live-op p');
  const ring=page.locator('#hotspot'), rhs=ring.locator('.lid-pair');
  for(const hideFirst of [true,false]){
    await click('#reset');
    await click('.part-row[data-part="cover-1"]');
    if(hideFirst) await page.keyboard.press('l');
    await click('#toggle');
    await click('#toggle');
    if(!hideFirst){
      await rhs.waitFor({state:'visible'});
      assert.match(await text.innerText(),/点任一定位环/);
      await page.locator('#label-switch').click();
    }
    await ring.waitFor({state:'hidden'});
    await page.keyboard.press('f');
    assert.match(await text.innerText(),/定位环已隐藏。按 L .*同时按住两个释放按钮/);
    assert.doesNotMatch(await text.innerText(),/任一环|任一定位环/);
    assert.equal(await control.innerText(),'同时按住两个释放按钮');
    assert.equal(await page.locator('.fast-grid .loose').count(),2);
    if(hideFirst) {
      await page.keyboard.press('x');
      for(let i=0;i<2;i++){
        await page.keyboard.press('l');
        assert.ok(await control.isDisabled());
        assert.match(await text.innerText(),/按 X 合并视图/);
      }
      await page.keyboard.press('x');
      assert.match(await text.innerText(),/定位环已隐藏/);
      await control.click();
    } else {
      await page.keyboard.press('l');
      await rhs.waitFor({state:'visible'});
      assert.equal(await control.innerText(),'同时按住两个释放按钮');
      assert.match(await text.innerText(),/点任一定位环/);
      await ring.click();
    }
    assert.equal(await control.innerText(),'按住双钮，向机尾滑开');
  }
});

test('安装提示在挡板导槽和风扇盲插座附近避开实际定位环',async t=>{
  const page=await open(t);
  const click=id=>page.locator(id).dispatchEvent('click');
  for(const [width,height] of [[1366,768],[938,768],[390,932]]){
    await page.setViewportSize({width,height});
    for(const task of ['blank','fan']){
      await click('#train');
      await click('[data-task="'+task+'"][data-phase="back"]');
      if(task==='fan')await click('#toggle');
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
      const result=await page.evaluate(()=>{
        const box=id=>document.querySelector(id)?.getBoundingClientRect();
        const ring=box('#hotspot:not([hidden])'),note=box('#notice.shown'),stage=box('#stage');
        if(!ring||!note)return {ring:!!ring,note:!!note,stageHeight:stage.height};
        const clear=ring.right+10<=note.left||ring.left-10>=note.right||
          ring.bottom+10<=note.top||ring.top-10>=note.bottom;
        const inside=note.left>=stage.left&&note.right<=stage.right&&note.top>=stage.top&&note.bottom<=stage.bottom;
        return clear&&inside?true:{ring:ring.toJSON(),note:note.toJSON(),stage:stage.toJSON()};
      });
      assert.equal(result,true,width+' '+task+' '+JSON.stringify(result));
      await click('#exit');
    }
  }
});
