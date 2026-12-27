import assert from 'node:assert/strict';
import {cpSync,mkdtempSync,readdirSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {after,before,test} from 'node:test';
import {pathToFileURL} from 'node:url';
import {chromium} from 'playwright-core';

const dir=mkdtempSync(join(tmpdir(),'racklab-seats-'));
let browser;
before(async()=>{
  cpSync(new URL('../dist/',import.meta.url),dir,{recursive:true});
  const assets=join(dir,'assets'),file=join(assets,readdirSync(assets).find(n=>/^app\..+\.js$/.test(n)));
  // Aim at the real mounting plane. The screw's target is on the crown,
  // slightly proud of that plane and no longer visible after removal.
  writeFileSync(file,readFileSync(file,'utf8').replace('  function W() {',`
    window.seatLab={
      ready:()=>!P&&!re.busy, Ah, fastSelect, fastResume, jumpToStop,
      options:()=>fastOptions(re), title:key=>fastTitle(re,key),
      state:()=>({selected:re.selected,flags:re.flags,op:currentOp(re)?.key,fast:re.fastKey}),
      bore(key){
        const mark=targets.get(key),point=mark.point.clone();
        point.x=Math.sign(point.x)*218.5;
        point.applyMatrix4(mark.g.matrixWorld).project(o);
        const r=e.getBoundingClientRect();
        return [r.left+(1+point.x)*r.width/2,r.top+(1-point.y)*r.height/2];
      }
    };
    function W() {`));
  browser=await chromium.launch({channel:'chrome'});
});
after(async()=>{await browser?.close();rmSync(dir,{recursive:true,force:true})});
async function open(t){
  const p=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1366,height:768}});
  const errors=[];
  p.on('pageerror',err=>errors.push(err.message));
  t.after(async()=>{await p.close();assert.deepEqual(errors,[])});
  p.setDefaultTimeout(15000);
  await p.goto(pathToFileURL(join(dir,'index.html')).href+'?storage=raid');
  await p.waitForFunction(()=>window.seatLab?.ready());
  return p;
}
async function settle(p){
  await p.waitForFunction(()=>seatLab.ready());
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
}

test('横梁相邻空孔可单选锁回，点选不转动邻孔，隐藏定位环后仍能完成',async t=>{
  const p=await open(t),first='brace-1/bolt-1-front',second='brace-1/bolt-1-rear';
  await p.evaluate(()=>{seatLab.jumpToStop(1);seatLab.Ah.select('brace-1',true)});
  await settle(p);
  await p.locator('#hotspot').click();
  await settle(p);
  const state=()=>p.evaluate(()=>seatLab.state());
  const before=await state();
  assert.equal(before.op,second);
  assert.equal(before.flags[first],1);
  assert.match(await p.evaluate(key=>seatLab.title(key),first),/GPU 固定横梁.*1 号螺钉.*左端靠机头.*已取下/);
  const bore=()=>p.evaluate(key=>seatLab.bore(key),first);
  await p.mouse.click(...await bore());
  await settle(p);
  const picked=await state();
  assert.equal(picked.fast,first);
  assert.equal(picked.op,first);
  assert.deepEqual(picked.flags,before.flags);
  assert.equal(await p.locator('#fast-pick-1').getAttribute('aria-pressed'),'true');
  assert.match(await p.locator('#hotspot').getAttribute('aria-label'),/装回左端靠机头/);
  await p.keyboard.press('l');
  await settle(p);
  assert.ok(await p.locator('#hotspot').isHidden());
  // The camera centres the new hole on the previous turn's screen pixel.
  // Keep both actual turns outside the double-click guard.
  await p.waitForTimeout(320);
  await p.mouse.click(...await bore());
  await settle(p);
  const locked=await state();
  assert.ok(!locked.flags[first]&&!locked.flags[second]);
  assert.equal(locked.selected,'brace-1');
  assert.equal(locked.op,first);
});

test('紧固件的可选状态、手动顺序提示与内轨标记共用面板规则',async t=>{
  const p=await open(t);
  const check=async()=>{
    const options=await p.evaluate(()=>seatLab.options());
    const controls=await p.locator('#inspector [data-fast-key]').evaluateAll(buttons=>buttons.map(b=>({
      key:b.dataset.fastKey,active:b.getAttribute('aria-pressed')==='true',disabled:b.disabled,
      label:b.querySelector('b').innerText,state:b.querySelector('small').innerText
    })));
    assert.deepEqual(options.items.map(({key,active,disabled,label,state})=>({key,active,disabled,label,state})),controls);
    assert.equal(options.resume,!!await p.locator('#fast-resume').count());
    return options;
  };
  await p.evaluate(()=>{seatLab.jumpToStop(1);seatLab.Ah.select('sink-2')});
  const start=await check();
  assert.equal(start.items.length,6);
  assert.ok(start.items.every(item=>item.disabled));
  await p.evaluate(()=>{seatLab.Ah.togglePart();seatLab.fastSelect('sink-2/bolt1')});
  const manual=await check();
  assert.equal(manual.items[0].active,true);
  assert.equal(manual.resume,true);
  assert.match(manual.note,/建议先松开 6 号/);
  await p.evaluate(()=>seatLab.fastResume());
  const next=await check();
  assert.equal(next.resume,false);
  assert.equal(next.items[5].active,true);
  assert.equal(next.note,'');
  await p.evaluate(()=>{seatLab.Ah.reset();seatLab.Ah.select('cover-1')});
  await p.locator('#fast-rail-enter').click();
  const rails=await check();
  assert.equal(rails.items.length,4);
  assert.ok(rails.items.every(item=>!item.off&&item.state==='已锁'));
  await p.locator('#hotspot').click();
  await settle(p);
  const opened=await check();
  assert.equal(opened.items[0].off,true);
  assert.equal(opened.items[0].action,'装入左前内轨螺钉');
  assert.ok(opened.items.slice(1).every(item=>!item.off));
  await p.locator('#fast-rail-exit').click();
  assert.equal((await check()).items.length,2);
});
