import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dir=mkdtempSync(join(tmpdir(),'racklab-action-focus-'));
let browser;
before(async()=>{
  cpSync(new URL('../dist/',import.meta.url),dir,{recursive:true});
  const assets=join(dir,'assets');
  const file=join(assets,readdirSync(assets).find(name=>/^app\..+\.js$/.test(name)));
  writeFileSync(file,readFileSync(file,'utf8').replace('  function W() {',`
    window.focusTest={Ah,jumpToStop,deskBatch,get state(){return re},
      read(){
        return {part:re.selected,member:re.benchMember,choice:re.benchChoice,op:currentOp(re)?.key,
          name:document.getElementById('work-name').textContent,
          actions:[...workMenu.querySelectorAll('button')].filter(b=>!b.closest('[hidden]')).map(b=>b.textContent.trim()).filter(Boolean),
          signature:deskSignature(re)};
      },
      point(key){
        if(P||re.busy||l.docking())return;
        const cap=l.workbench.covers.find(row=>row.key===key);
        const mark=targets.get(key);
        const center=cap?new ln().setFromObject(cap.q,true).getCenter(new I()):mark.g.localToWorld(mark.point.clone());
        center.project(o);
        const box=e.getBoundingClientRect(),u=(1+center.x)*_/2,v=(1-center.y)*m/2;
        for(let r=0;r<=16;r+=.5)for(let i=0;i<16;i++){
          const x=u+r*Math.cos(i*Math.PI/8),y=v+r*Math.sin(i*Math.PI/8);
          p.pick(x,y,_,m);
          if(p.surfaceKey()===key&&document.elementFromPoint(x+box.x,y+box.y)===e)return [x+box.x,y+box.y];
        }
      }};
    function W() {`));
  browser=await chromium.launch({channel:'chrome'});
});
after(async()=>{await browser?.close();rmSync(dir,{recursive:true,force:true})});

for(const storage of ['raid','direct'])test(storage+' · 浮动菜单、右侧定位和 F 保留桌面附件、盘体与插头',async t=>{
  const page=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1440,height:920}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
  page.setDefaultTimeout(10000);
  await page.goto(pathToFileURL(join(dir,'index.html')).href+'?storage='+storage);
  await page.waitForFunction(()=>window.focusTest);
  await page.evaluate(()=>{if(focusTest.state.labels)focusTest.Ah.toggleLabels()});

  async function check(key,part,member,title){
    // Use the actual exposed surface. The accessory can share a part ID
    // with a card, carrier or another end of the same harness.
    const point=await page.waitForFunction(k=>focusTest.point(k),key);
    await page.mouse.click(...await point.jsonValue());
    const before=await page.evaluate(()=>focusTest.read());
    assert.deepEqual([before.part,before.member,before.choice],[part,member,part],key);
    assert.match(before.name,title);
    for(const control of ['#work-focus','f','#focus']){
      // Start from a preset so an ignored shortcut cannot pass by accident.
      await page.evaluate(()=>focusTest.Ah.view('top'));
      if(control==='f')await page.keyboard.press('f');
      else await page.locator(control).click();
      assert.equal(await page.evaluate(()=>focusTest.state.view),'free',key+' '+control);
      assert.deepEqual(await page.evaluate(()=>focusTest.read()),before,key+' '+control);
    }
  }

  await page.evaluate(()=>focusTest.jumpToStop(2));
  await check('bridge-1/cap1','gpu-1','bridge-1/cap1',/NVLink A 位保护盖/);
  await page.locator('#work-step').click();
  assert.deepEqual(await page.evaluate(()=>{
    const s=focusTest.state;
    return [s.removed.has('gpu-1'),...[1,2,3].map(i=>!!s.flags['bridge-'+i+'/cap1'])];
  }),[true,true,false,false]);

  await page.evaluate(()=>{
    const {Ah,jumpToStop}=focusTest;
    jumpToStop(0);Ah.select('drive-1');Ah.singlePart();Ah.tableView(true);
  });
  await check('drive-1/ssd','drive-1','drive-1/ssd',/U\.2 SSD/);
  await page.locator('#work-piece').click();
  assert.deepEqual(await page.evaluate(()=>{
    const s=focusTest.state;
    return [s.removed.has('drive-1'),!!s.flags['drive-1/ssd']];
  }),[true,false]);

  await page.evaluate(()=>focusTest.jumpToStop(4));
  await check('wire-39/a','wire-39','plug/wire-39/lift',/已选插头/);
  await page.evaluate(()=>{
    const {Ah,jumpToStop,deskBatch}=focusTest;
    jumpToStop(0);deskBatch('out','riser');Ah.tableView(true);
  });
  await check('riser-1/bracket','riser-1','riser-1/bracket',/转接板支架/);
});
