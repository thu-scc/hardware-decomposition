import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

test('两种机型的盘位、线束、拉带和螺钉各自匹配，全拆后切到机架可保留两边状态', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'racklab-config-'));
  t.after(() => rmSync(dir,{ recursive:true, force:true }));
  cpSync(new URL('../dist/',import.meta.url),dir,{ recursive:true });
  const assets=join(dir,'assets');
  const app=join(assets,readdirSync(assets).find(n=>/^app\..+\.js$/.test(n)));
  writeFileSync(app,readFileSync(app,'utf8').replace('  function W() {', `
    window.lab={Ah,ln,scene:l,cutGroups,procedures,deskGroups,deskBatch,occupiedBays,isNvmeBay,
      activeHarness,lessons,currentOp,deskSignature,read:()=>re};
    function W() {`).replace(' return {tick,restore};',`
    window.transfer={steps,tracks,seek(ms){elapsed=ms;last=undefined;return tick()}};
    return {tick,restore};`));
  const browser=await chromium.launch({channel:'chrome'});
  t.after(()=>browser.close());
  const page=await browser.newPage({offline:true,reducedMotion:'reduce'});
  page.setDefaultTimeout(10_000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('requestfailed',r=>errors.push(r.url()));
  const click=selector=>page.locator(selector).dispatchEvent('click');
  await page.goto(pathToFileURL(join(dir,'index.html')).href);
  await page.waitForFunction(()=>window.lab);
  await click('#speed');
  await click('[data-rate="2"]');
  for (const mode of ['direct','raid']) {
    const raid=mode==='raid';
    await page.locator('[data-storage="'+mode+'"]').click();
    await page.waitForFunction(mode=>window.lab && new URL(location.href).searchParams.get('storage')===mode,mode);
    assert.equal(await page.locator('[data-storage][aria-pressed=true]').getAttribute('data-storage'),mode);
    assert.equal(await page.locator('#speed-value').innerText(),'2×');
    const unit=await page.evaluate(()=>{
      const {occupiedBays:bays,isNvmeBay,procedures,scene,activeHarness,lessons}=lab;
      const drives=bays.map(i=>procedures.get('drive-'+(i+1)).ops[0].text);
      return {nvme:bays.filter(isNvmeBay),sata:bays.filter(i=>!isNvmeBay(i)),
        drives,card:scene.parts.has('raid-1'),lesson:lessons.has('raid'),
        leads:[10,20,41,44,45].filter(n=>activeHarness.some(h=>h.id==='wire-'+n))};
    });
    assert.deepEqual(unit.nvme,raid?[0,1]:[0,1,2,3]);
    assert.deepEqual(unit.sata,raid?Array.from({length:22},(_,i)=>i+2):[20,21]);
    for (const [i,text] of unit.drives.entries()) {
      assert.match(text,raid?(i<2?/阵列卡 J17/:/扩展器.*阵列卡 J18/):i<4?/主板 P[12]-PCIe5B/:/主板 SATA0–1/);
    }
    assert.equal(unit.card,raid);
    assert.equal(unit.lesson,raid);
    assert.deepEqual(unit.leads,raid?[10,20,44,45]:[41,44,45]);

    await page.evaluate(()=>{
      const {scene,read,ln}=lab;
      const box=id=>new ln().setFromObject(scene.parts.get(id),true);
      scene.update({...read(),exploded:true},true);
      const top=Math.max(...['fanframe-1','daughter-1','wire-35'].map(id=>box(id).max.y));
      for(const id of ['wire-44','wire-45']){
        if(box(id).min.y<=top)throw Error('分解视图线束未越过风扇架和扩展子板 '+id);
      }
      scene.update(read(),true);
    });

    await click('[data-stop="1"]');
    await click('.part-row[data-part="fanframe-1"]');
    await click('#desk-out[data-scope="fanframe"]');
    await page.evaluate(()=>lab.Ah.select('wire-44',true));
    const end=raid?'pull':'lift';
    await click('#end-wire-44-'+end);
    assert.match(await page.locator('#end-wire-44-'+end).innerText(),/拉带解锁/);
    await click('#toggle');
    assert.match(await page.locator('#end-wire-44-'+end).innerText(),/已解锁/);
    await page.evaluate(()=>{lab.Ah.select('wire-42');lab.Ah.select('wire-44')});
    assert.match(await page.locator('#end-wire-44-'+end).innerText(),/拉带解锁/);
    assert.equal(await page.evaluate(()=>lab.read().cursor['wire-44']),0);
    if(!raid){
      await page.evaluate(()=>{
        for(const id of ['wire-44','wire-45']){lab.Ah.select(id);lab.Ah.singlePart()}
        lab.Ah.select('wire-41');
      });
      await page.emulateMedia({reducedMotion:'no-preference'});
      await click('#single-part');
      await page.evaluate(()=>{
        const {ln,scene}=lab,{steps,tracks,seek}=transfer;
        const step=steps.find(s=>s.stage==='sata'),wire=tracks.find(t=>t.id==='wire-41');
        const body=id=>new ln().setFromObject(scene.parts.get(id),true);
        // The captive inlet lead now reaches the motherboard. Including the
        // span in the rail AABB would fill all the empty space between them.
        const rail=new ln(),gpu=body('gpu-1');
        for(const node of scene.parts.get('bpframe-1').children){
          if(node!==lab.cutGroups.get('inletLead'))rail.expandByObject(node,true);
        }
        if(rail.isEmpty())throw Error('缺少支架本体');
        let raised=false;
        for(let i=0;i<100;i++){
          seek(step.begin+(step.finish-step.begin)*i/100);
          const box=body(wire.id);
          if(!wire.travel||wire.travel>=.4||box.max.y<85.43||box.min.y>177.25)continue;
          raised=true;
          if(box.max.z>=204||box.min.z<=gpu.max.z||box.intersectsBox(rail))
            throw Error('SATA 插头提起时未避开背板、固定顶板或 GPU '+i);
        }
        if(!raised)throw Error('未检查 SATA 抬升路径');
      });
      await page.emulateMedia({reducedMotion:'reduce'});
    }
    await page.evaluate(()=>lab.Ah.reset());
    await click('#desk-out');
    const tray=page.locator('.tray-count span');
    assert.deepEqual(await tray.allTextContents(),['螺丝盘 '+(raid?131:51)+' 颗','补位挡板 '+(raid?18:17)+' 颗','随件保留 23 颗']);
    const original=await page.evaluate(()=>lab.deskSignature(lab.read()));
    await click('#rack');
    assert.deepEqual(await page.evaluate(()=>[lab.read().rack,lab.read().removed.size,lab.read().extended,
      lab.scene.parts.get('cover-1').visible,lab.scene.parts.get('main-1').visible]),[true,0,false,true,true]);
    await page.evaluate(()=>{lab.Ah.patch('ib/far');lab.Ah.togglePart()});
    await click('#bench');
    assert.equal(await page.evaluate(()=>lab.deskSignature(lab.read())),original);
    await click('#rack');
    assert.equal(await page.evaluate(()=>lab.read().flags['patch/ib/far']),1);
    await click('#bench');
    await click('#desk-back');
    assert.equal(await page.locator('[data-stop][aria-pressed="true"]').innerText(),'完整装机');
    assert.equal(await tray.count(),0);
  }
  await page.emulateMedia({reducedMotion:'no-preference'});
  const fade=await page.evaluate(()=>{
    document.getElementById('desk-stop-1').click();
    const {scene,cutGroups,Ah}=lab;
    const levels=[];
    for(const id of ['wire-21','cover-1']){
      Ah.select(id,true);
      const ghost=scene.root.getObjectByName('cutaway/0');
      if(!ghost?.children.length||!ghost.children.every(m=>m.userData.workSurface&&!m.material.depthWrite))
        throw Error('淡化层遮挡了拾取或深度缓冲');
      for(let i=0;i<4;i++){
        scene.tick(.09);
        levels.push(cutGroups.get('shell').visible?1:ghost.children[0].material.opacity);
      }
    }
    return levels;
  });
  assert.ok(fade[0]<1&&fade[0]>fade[1]&&fade[1]>fade[2]&&fade[2]>fade[3]&&fade[3]>0);
  assert.ok(fade[3]<fade[4]&&fade[4]<fade[5]&&fade[5]<fade[6]&&fade[6]<fade[7]&&fade[7]===1);
  assert.deepEqual(errors,[]);
});
