import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dir=mkdtempSync(join(tmpdir(),'racklab-member-refit-'));
let browser;
before(async()=>{
  cpSync(new URL('../dist/',import.meta.url),dir,{recursive:true});
  const assets=join(dir,'assets');
  const file=join(assets,readdirSync(assets).find(name=>/^app\..+\.js$/.test(name)));
  writeFileSync(file,readFileSync(file,'utf8').replace('  function W() {',`
    window.memberTest={Ah,jumpToStop,cablePick,get s(){return re},
      signature:()=>deskSignature(re),complete:()=>deskSignature(re)===stopStates()[0].signature&&
        !re.autoParts.size&&!re.borrowedMounts.size&&!re.openPorts.size,
      card:id=>[cardSeated(re,id),cardReady(re,id),gpuRefitBolt(currentOp({...re,selected:id}))]};
    function W() {`));
  browser=await chromium.launch({channel:'chrome'});
});
after(async()=>{await browser?.close();rmSync(dir,{recursive:true,force:true})});

async function open(t,storage){
  const page=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1366,height:768}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
  page.setDefaultTimeout(12_000);
  await page.goto(pathToFileURL(join(dir,'index.html')).href+'?storage='+storage);
  await page.waitForFunction(()=>window.memberTest);
  return page;
}

const refitButton='#work-choices [data-part-choice="refit"]';
async function refit(p,id,stop){
  const before=await p.evaluate(({id,stop})=>{
    const {Ah,jumpToStop,signature}=memberTest;
    if(stop!==undefined)jumpToStop(stop);
    const start=signature();
    Ah.select(id,true);
    if(signature()!==start)throw Error('仅选择就改变了拆装状态 '+id);
    return [...memberTest.s.removed];
  },{id,stop});
  assert.ok(before.includes(id),id+' 未在桌面');
  const button=p.locator(refitButton);
  assert.equal(await button.count(),1,id);
  const label=await button.textContent();
  await button.click();
  const after=await p.evaluate(()=>[...memberTest.s.removed]);
  assert.ok(!after.includes(id),id+' 仍在桌面');
  assert.deepEqual(after.filter(k=>!before.includes(k)),[],id+' 装回时误拆其他部件');
  const count=before.length-after.length-1;
  if(count)assert.ok(label.includes(' '+count+' 件关联部件'),id+' 关联件数不符 '+label);
  return {label,returned:before.filter(k=>!after.includes(k)).sort()};
}
async function finish(p){
  await p.locator('#work-tools-toggle').click();
  await p.locator('#work-tools-panel [data-kind="all"][data-work-batch="back"]').click();
  assert.ok(await p.evaluate(()=>memberTest.complete()),'整机装回后有残留');
}

for(const storage of ['raid','direct']){
  test(storage+' · 完全拆开后从实物菜单装回指定部件，保留独立子件及其他同类件',async t=>{
    const p=await open(t,storage);
    for(const [id,others] of [
      ['fan-3',['wire-31']],['battery-1',['main-1']],['dimm-1',['main-1']],
      ['bpframe-1',['backplane-1','cage-1']],['ocp-1',['main-1']]
    ]){
      const {returned}=await refit(p,id,5);
      assert.deepEqual(returned,[id,...others].sort(),id);
      if(id==='fan-3')assert.deepEqual(await p.evaluate(()=>{
        const {s}=memberTest;
        return ['wire-31/lift','wire-31/pull','wire-31/lock/b'].map(k=>!!s.flags[k]);
      }),[true,false,false]);
      if(id==='ocp-1')assert.ok(await p.evaluate(()=>[1,2].every(n=>
        memberTest.s.flags['ocp-1/optic'+n]&&memberTest.s.flags['ocp-1/plug'+n])));
    }
    await finish(p);
    // Picking the accessory or a separated carrier keeps its own destination.
    await p.evaluate(selector=>{
      const {Ah,cablePick,jumpToStop}=memberTest;
      jumpToStop(5);
      for(const [id,member] of [['gpu-1','bridge-1/cap1'],['drive-1','drive-1/carrier']]){
        Ah.select(id,true,member);
        if(memberTest.s.benchMember!==member||document.querySelector(selector))throw Error('误带回整件 '+member);
      }
      cablePick('ocp-1/optic1',true);
      if(memberTest.s.cableEnd!=='ocp-1/optic1'||document.querySelector(selector))throw Error('光模块误带回整卡');
    },refitButton);
    // Ordinary single-part work must not acquire a second installation command.
    await p.evaluate(()=>{memberTest.jumpToStop(4);memberTest.Ah.select('dimm-1',true)});
    assert.equal(await p.locator(refitButton).count(),0);
    await p.locator('#work-piece').click();
    assert.deepEqual(await p.evaluate(()=>['dimm-1','dimm-2'].map(id=>memberTest.s.removed.has(id))),[false,true]);
  });

  test(storage+' · 显卡只入槽所选一张，等待配对卡和桥片后才能锁紧并接电',async t=>{
    const p=await open(t,storage);
    for(const [stop,id] of [[5,'gpu-1'],[3,'gpu-8']]){
      const {returned,label}=await refit(p,id,stop);
      assert.match(label,/入槽/);
      assert.ok(returned.includes('daughter-1'));
      assert.deepEqual(returned.filter(k=>/^(gpu|bridge)-/.test(k)),[id]);
      assert.deepEqual(await p.evaluate(id=>memberTest.card(id),id),[true,false,true]);
      assert.ok(await p.evaluate(id=>['bolt1','bolt-1','plug'].every(k=>memberTest.s.flags[id+'/'+k]),id));
      await finish(p);
    }
  });

  test(storage+' · 装回风扇只接本窗口的插头，先固定松动的架体或压到底已对齐的风扇',async t=>{
    const p=await open(t,storage);
    for(const turns of [0,1,5]){
      await p.evaluate(turns=>{
        const {Ah,jumpToStop,cablePick}=memberTest;
        jumpToStop(1);
        for(const id of ['fan-8','fan-7']){Ah.select(id);Ah.singlePart()}
        for(const w of [29,30,31]){cablePick('wire-'+w+'/lift');Ah.togglePart()}
        if(turns){
          Ah.select('fanframe-1');
          for(let i=0;i<turns;i++)Ah.togglePart();
        }
        if(![29,30,31].every(w=>memberTest.s.flags['wire-'+w+'/lift']))throw Error('预期三个插头已拔下');
      },turns);
      assert.deepEqual((await refit(p,'fan-8')).returned,['fan-8']);
      assert.deepEqual(await p.evaluate(()=>{
        const {s}=memberTest;
        return [s.removed.has('fan-7'),...['wire-29/lift','wire-30/lift','wire-31/lift',
          'fanframe-1/guide','fanframe-1/bolt1'].map(k=>!!s.flags[k])];
      }),[true,false,false,true,false,false]);
    }
    await p.evaluate(()=>{
      const {Ah,jumpToStop}=memberTest;
      jumpToStop(1);
      for(const id of ['fanframe-1','fan-4']){Ah.select(id);Ah.singlePart()}
      Ah.select('fan-4');Ah.togglePart();
      if(!memberTest.s.flags['fan-4/seat'])throw Error('风扇未停在导槽中');
    });
    assert.deepEqual((await refit(p,'fanframe-1')).returned,['fan-4','fanframe-1']);
    await finish(p);
  });
}

for(const storage of ['direct','raid'])test(storage+' · 菜单预告实际停点，架体和风扇没有放稳时先定位',async t=>{
  const p=await open(t,storage);
  await p.evaluate(()=>{
    const {Ah,jumpToStop,signature}=memberTest;
    const item=key=>document.querySelector('#work-choices [data-part-choice="'+key+'"]');
    for(const [id,stop,text] of [['daughter-1',3,'托回子板，等待接线'],['gpu-1',2,'将显卡放入插槽']]){
      jumpToStop(stop);Ah.select(id,true);
      for(const key of ['work-piece','single-part']){
        const b=document.getElementById(key);
        if(!b||b.hidden||b.disabled||b.textContent!==text)throw Error(key+' '+id+' '+b?.textContent);
      }
      document.getElementById('work-piece').click();
      if(id==='daughter-1'?!memberTest.s.flags[id+'/prelift']:memberTest.card(id).join()!=='true,false,true')
        throw Error('实际停点与按钮不符 '+id);
    }
    for(const [from,id,count] of [['fanframe-1','fan-4',1],['fan-4','fanframe-1',4]]){
      jumpToStop(1);
      for(let i=0;i<count;i++){
        if(memberTest.s.selected!==from)Ah.select(from);
        Ah.togglePart();
      }
      Ah.select(id,true);
      const before=signature();
      if(item('prerequisites')||!item('obstruction'))throw Error('应该先完成 '+from);
      item('obstruction').click();
      if(memberTest.s.selected!==from||signature()!==before)throw Error('定位时误动 '+from);
    }
  });
});
