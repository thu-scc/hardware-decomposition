import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

test('H100 独立拆装、三组螺钉、翻板与退出复位', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'racklab-h100-'));
  t.after(() => rmSync(dir, {recursive: true, force: true}));
  cpSync(new URL('../dist/', import.meta.url), dir, {recursive: true});
  const assets = join(dir, 'assets');
  const file = join(assets, readdirSync(assets).find(name => /^app\..+\.js$/.test(name)));
  writeFileSync(file, readFileSync(file, 'utf8').replace('  function W() {', `
    window.benchTest={joints,ln,Ah,camera:o,picker:p,scene:l,I,get state(){return re},get op(){return Th()}};
    function W() {`));
  const browser = await chromium.launch({channel: 'chrome'});
  t.after(() => browser.close());
  const errors=[];
  const page=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1360,height:850}});
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(join(dir,'index.html')).href);
  const click=selector=>page.locator(selector).evaluate(button=>button.click());
  const settle=()=>page.evaluate(async()=>{
    await new Promise(requestAnimationFrame);await new Promise(requestAnimationFrame);
  });
  const snapshot=()=>page.evaluate(()=>{
    const {selected,flags,removed,cursor,solo}=benchTest.state;
    return {selected,flags,removed:[...removed],cursor,solo};
  });
  const count=()=>page.evaluate(()=>[...benchTest.joints].filter(([key,j])=>key.startsWith('h100/')&&j.t===1).length);
  await click('[data-stop="1"]');
  await click('.part-row[data-part="gpu-1"]');
  await click('[data-part="gpu-5"]');
  const previous=await snapshot();
  assert.equal(previous.selected,'gpu-5');
  assert.ok(previous.removed.includes('cover-1'));
  assert.equal(await page.evaluate(()=>benchTest.joints.has('h100/pcb')),false);
  await click('#h100-lab');
  await settle();
  assert.match(await page.locator('.course-step p').innerText(), /封装.*勿据此拆解实卡/);
  const pose=()=>page.evaluate(()=>benchTest.camera.position.toArray().map(x=>Math.round(x)));
  const start=await pose();
  await page.keyboard.press('4');
  await settle();
  assert.notDeepEqual(await pose(),start);
  await page.keyboard.press('f');
  await settle();
  assert.deepEqual(await pose(),start);
  await page.keyboard.press('x');
  assert.equal(await page.evaluate(()=>benchTest.state.exploded),false);
  const out=['cap1','ear1','bracket','rim1','back','load1','spring','pcb','cooler'];
  // Sample the same joint and tool paths as the normal-speed player. Each
  // diagonal pair must finish its partial turn before any screw comes out.
  async function checkClamp() {
    await page.evaluate(() => {
      const {op,joints,scene:{drivers},I}=benchTest, {passes,captions}=op.demo;
      const tools=()=>drivers.stage.children.filter(m=>m.visible);
      if (passes.length!==8 || captions.length!==8) throw Error('压架需演示两轮对角操作');
      const screws=[1,2,3,4].map(i=>joints.get('h100/load'+i));
      const initial=screws.map(j=>j.t);
      for (const [i,pass] of passes.entries()) {
        const [a]=pass, j=screws[i%4], {node,axis,depth,origin}=j.driver;
        const from=j.t, to=a.flags[j.key];
        if (pass.length!==1 || a.key!==j.key || to!==(i<4?.5:+op.remove))
          throw Error('分次顺序错误 '+i);
        if (i%2) {
          const prev=screws[i%4-1].driver.origin;
          if (Math.abs(prev.y-origin.y)<60 || Math.abs(prev.z-origin.z)<55) throw Error('未走对角线');
        }
        drivers.clear(); drivers.begin([j]);
        const start=node.rotation.x;
        for (const fraction of [.25,.5,.75,1]) {
          j.t=from+(to-from)*fraction;
          j.apply(); drivers.draw();
          if (fraction===1) {
            if (tools().length) throw Error('一轮结束后仍有旋具');
          } else {
            const tip=tools()[0]?.localToWorld(new I());
            const contact=node.localToWorld(axis.clone().multiplyScalar(depth));
            if (tools().length!==1 || tip.distanceTo(contact)>1e-6) throw Error('旋具未贴合 '+i);
          }
        }
        if ((node.rotation.x-start)*(op.remove?1:-1)<=0) throw Error('拧动方向错误 '+i);
        if (i<4 && !(node.position.x>origin.x && node.position.distanceTo(origin)<1))
          throw Error('第一轮后螺钉未留在压架孔内');
      }
      drivers.clear();
      screws.forEach((j,i)=>{j.t=initial[i];j.apply()});
    });
  }
  async function advance(name){
    await settle();
    const status=await page.evaluate(()=>[benchTest.op.key,benchTest.state.blocked,
      document.querySelector('#toggle').disabled,document.querySelector('#hotspot').hidden]);
    assert.deepEqual(status,['h100/'+name,null,false,false]);
    if (name==='load1') await checkClamp();
    await click('#toggle');
  }
  for(const name of out)await advance(name);
  await settle();
  assert.equal(await count(),26);
  const check=await page.evaluate(()=>{
    const {joints,ln}=benchTest;
    const get=k=>joints.get('h100/'+k);
    const box=k=>new ln().setFromObject(get(k).g,true);
    const parts=['back','bracket','spring','pcb','cooler','cap1','cap2','cap3'].map(box);
    const low=Math.min(...parts.map(b=>b.min.y));
    const overlap=parts.some((b,i)=>parts.slice(i+1).some(c=>b.intersectsBox(c)));
    const rims=Array.from({length:9},(_,i)=>get('rim'+(i+2)));
    let gap=Infinity;
    for(let i=0;i<=100;i++){
      for(const j of rims)j.apply(i/100);
      for(const [n,j] of rims.entries())for(const k of rims.slice(n+1))
        gap=Math.min(gap,j.g.position.distanceTo(k.g.position));
    }
    return {overlap,low,gap,flipped:get('pcb').g.rotation.z};
  });
  assert.equal(check.overlap,false);
  assert.ok(check.low>=0,'部件应在垫面上方 '+check.low);
  assert.ok(check.gap>5,'同批螺钉相撞 '+check.gap);
  assert.equal(check.flipped,Math.PI);
  await click('#next-phase');
  for(const name of out.reverse())await advance(name);
  await settle();
  assert.equal(await count(),0);
  await click('#exit');
  assert.deepEqual(await snapshot(),previous);
  await click('#train');
  await click('[data-task="h100"][data-phase="back"]');
  await settle();
  assert.match(await page.locator('.course-step p').innerText(), /封装.*勿据此拆解实卡/);
  assert.equal(await count(),26);
  await advance('cooler');
  await click('#exit');
  assert.deepEqual(await snapshot(),previous);
  // Check actual intersections from the two end views. Both fins and
  // open gaps must exist, not just a striped texture or a hidden mesh.
  await click('#reset');
  for (const kind of ['gpu','sink']) {
    await page.evaluate(kind=>{
      benchTest.Ah.select(kind+'-1',true);
      if(!benchTest.state.solo)benchTest.Ah.inspect();
    },kind);
    for (const key of ['2','3']) {
      await page.keyboard.press(key);
      await settle();
      const sample=await page.evaluate(kind=>{
        const {camera,picker,scene,I}=benchTest;
        const part=scene.parts.get(kind+'-1');
        let gaps=0,solid=0;
        const lanes=kind==='gpu'?[-14,-11,-8,-5,-2]:[-27,-20,-13,13,20,27];
        for (const x of lanes) for(let j=0;j<119;j++){
          const v=part.localToWorld(new I(x,-24+j*.49,0)).project(camera);
          if(Math.max(Math.abs(v.x),Math.abs(v.y))>=1)throw Error('鳍片超出画面');
          const hit=picker.pick(1+v.x,1-v.y,2,2);
          if(hit===kind+'-1')solid++;
          else if(!hit)gaps++;
        }
        return {gaps,solid};
      },kind);
      assert.ok(sample.gaps>(kind==='gpu'?60:5),kind+key+' 风道被封死 '+JSON.stringify(sample));
      assert.ok(sample.solid>55,kind+key+' 缺少鳍片');
    }
    await click('#reset');
  }

  // Entering from a moving card must not save an unrestorable busy state.
  await page.evaluate(()=>{
    const {Ah}=benchTest;
    Ah.training(true,'gpu','back');Ah.training(false);
    // Skip the contact inspection. Bare GPUs now start without covers.
    Ah.togglePart();
  });
  await page.emulateMedia({reducedMotion:'no-preference'});
  const during=await page.evaluate(()=>{
    document.querySelector('#toggle').click();
    document.getElementById('h100-lab')?.click();
    return [benchTest.state.busy,benchTest.state.step];
  });
  assert.deepEqual(during,[true,null]);
  await page.waitForFunction(()=>!benchTest.state.busy);
  assert.ok(await page.locator('#h100-lab').isEnabled());
  assert.deepEqual(errors,[]);
});
