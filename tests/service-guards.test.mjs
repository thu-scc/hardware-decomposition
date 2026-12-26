import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dir=mkdtempSync(join(tmpdir(),'racklab-guards-'));
let browser;
before(async()=>{
  cpSync(new URL('../dist/',import.meta.url),dir,{recursive:true});
  const assets=join(dir,'assets');
  const file=join(assets,readdirSync(assets).find(name=>/^app\..+\.js$/.test(name)));
  writeFileSync(file,readFileSync(file,'utf8').replace('  function W() {',`
  window.lab={Ah,deskBatch,jumpToStop,cablePick,deskLinks,deskGroups,resolveBatch,An,lessons,ov,
    state:()=>re,op:()=>currentOp(re),distance:()=>a.getDistance(),walk:()=>walkKeys.size,
    go(lesson,phase,key){
      Ah.training(true,lesson,phase);
      for(let steps=0;currentOp(re)?.key!==key;steps++){
        if(steps>An.length)throw Error(lesson+' step not reached: '+key);
        if(!currentOp(re)||re.blocked)throw Error(re.blocked||lesson+' '+phase+' '+key);
        Ah.togglePart();
      }
    },
    ray(x,y){const q=Ot({clientX:x,clientY:y});return [p.pick(q.x,q.y,_,m),p.surfaceKey()]},
    point(){
      const target=targets.get(currentOp(re).key);
      const v=target.g.localToWorld(target.point.clone()).project(o);
      const box=e.getBoundingClientRect();
      return [box.x+(1+v.x)*_/2,box.y+(1-v.y)*m/2];
    }};
  function W() {`));
  browser=await chromium.launch({channel:'chrome'});
});
after(async()=>{await browser?.close();rmSync(dir,{recursive:true,force:true})});

async function open(t,storage='raid'){
  const page=await browser.newPage({offline:true,viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
  page.setDefaultTimeout(12_000);
  await page.goto(pathToFileURL(join(dir,'index.html')).href+'?storage='+storage);
  await page.waitForFunction(()=>window.lab);
  return page;
}

for(const storage of ['direct','raid'])test(storage+' 前舱、待机线和主板维护遵守相同的逐件和分组依赖',async t=>{
  const page=await open(t,storage);
  await page.evaluate(raid=>{
    const {Ah,state,jumpToStop,deskBatch,cablePick,deskLinks,deskGroups}=lab;
    const check=(ok,msg)=>{if(!ok)throw Error(msg+' / '+state().blocked)};
    const links=deskLinks(deskGroups());
    for(const id of ['gpu-4','nic-1'])check(links.some(([a,b])=>a==='wire-43'&&b===id),id);
    deskBatch('out','main');
    Ah.select('cage-1');
    check(state().blocked?.includes('网罩'),'硬盘笼仍需移开网罩');
    Ah.select('intake-1');Ah.singlePart();
    check(state().removed.has('intake-1'),'无主板应能单拆网罩');
    jumpToStop(5);
    for(const id of ['cage-1','intake-1','intake-2','intake-3']){
      Ah.select(id);Ah.singlePart();check(!state().removed.has(id),'无主板应能装回 '+id);
    }
    jumpToStop(1);
    deskBatch('out','nic');
    Ah.select('wire-43');
    check(state().blocked?.includes('H100 4'),'S4 挡住待机线');
    for(const lesson of ['battery','riser']){
      for(const phase of ['out','back']){
        Ah.training(true,lesson,phase);
        const ids=lab.An.flatMap(op=>op.demo?op.demo.passes.flat().map(a=>a.part):[op.part]);
        for(const id of ['fan-1','fanframe-1','wire-44','wire-45','raid-1'])
          check(ids.includes(id)===raid,lesson+' '+phase+' 课程依赖不符 '+id);
        Ah.training(false);
      }
      Ah.reset();deskBatch('out',lesson);
      for(const id of ['fan-1','fanframe-1','wire-44','wire-45','raid-1'])
        check(state().removed.has(id)===raid,lesson+' 关联拆卸不符 '+id);
      deskBatch('back',lesson);
      check(state().removed.size===0,lesson+' 复位遗留 '+[...state().removed]);
    }
    jumpToStop(1);
    Ah.select('nic-1');Ah.togglePart();Ah.togglePart();
    check(state().flags['nic-1/plug'],'IB DAC 未拔下');
    Ah.select('wire-21');deskBatch('out','wire');deskBatch('back','wire');
    check([...state().removed].join()==='cover-1','断开 IB 后回装遗漏网卡');
    for(const steps of [1,2]){
      jumpToStop(1);
      Ah.select('fan-1');
      for(let i=0;i<steps;i++)Ah.togglePart();
      Ah.select('wire-21');
      deskBatch('out','wire');deskBatch('back','wire');
      check([...state().removed].join()==='cover-1','仅核对过风扇，回装却遗留 '+[...state().removed]);
    }
    jumpToStop(1);
    Ah.select('gpu-1');check(!state().blocked,'卡端锁舌被横梁误拦');
    cablePick('gpu-1/plug');check(!state().blocked,'Y 线卡端被横梁误拦');
    Ah.togglePart();Ah.togglePart();
    check(state().flags['gpu-1/plug']===1,'未拔卡端');
    Ah.select('gpu-1');check(state().blocked?.includes('横梁'),'应阻止卡体拆出');
    deskBatch('out','wire');deskBatch('back','wire');
    check([...state().removed].join()==='cover-1','错误改变手动打开的盖板或留件 '+[...state().removed]);
    check(!state().flags['gpu-1/plug']&&!state().cursor['gpu-1'],'卡端未回接');
  },storage==='raid');
});

test('仅断开外口时，装回分组只接回离座的插头，不动螺钉或卡体',async t=>{
  const page=await open(t);
  await page.evaluate(()=>{
    const {Ah,state,cablePick,deskBatch,resolveBatch,deskGroups,deskLinks}=lab;
    for(const id of ['nic-1','riser-1','ocp-1'])for(const n of id==='nic-1'?['']:['1','2']){
      Ah.reset();
      const flag=id+'/plug'+n;
      cablePick(flag);Ah.togglePart();Ah.togglePart();
      const s=state(),q={...s},groups=deskGroups(),log=new Map();
      if(!q.flags[flag])throw Error('未能拔出 '+flag);
      resolveBatch(q,new Set([id]),true,groups,deskLinks(groups),false,log);
      if([...log.keys()].join()!==flag||q.cursor[id])throw Error(flag+' 多余动作 '+[...log.keys()]);
      deskBatch('back',id.split('-')[0]);
      if(state().flags[flag]||state().cursor[id]||state().removed.size)throw Error('没有复原 '+flag);
    }
  });
});

async function frame(page){
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
}

test('隐藏标注后可直接点击 S8 缺口、电源插座与导轨和上盖',async t=>{
  const page=await open(t);
  for(const [lesson,phase,key] of [
    ['raid','back','raid-1/edge'],['lid','out','lid/slide'],['psu','out','psu-1/input'],
    ...['pins','rail','engage'].map(op=>['psu','back','psu-1/'+op])
  ]){
    const step=await page.evaluate(([id,phase,k])=>{
      lab.go(id,phase,k);
      if(lab.state().labels)lab.Ah.toggleLabels();
      return lab.state().step;
    },[lesson,phase,key]);
    await frame(page);
    await page.mouse.click(...await page.evaluate(()=>lab.point()));
    assert.equal(await page.evaluate(()=>lab.state().step),step+1,key);
  }
});

test('螺孔、压框和空内存槽的蓝圈四边都能接受点击',async t=>{
  const page=await open(t);
  const misses=[];
  for(const [lesson,key] of [['backplane','backplane-1/bolt4'],['battery','daughter-1/bolt4'],
    ['cpu','cpu-1/rail'],['cpu','cpu-1/force'],['memory','dimm-11/slot']]){
    await page.evaluate(([id,k])=>lab.go(id,'back',k),[lesson,key]);
    await frame(page);
    const failures=await page.evaluate(()=>{
      const ring=document.getElementById('hotspot'),box=ring.getBoundingClientRect();
      const perform=ring.onclick;
      const misses=[];
      try{
        for(const [dx,dy] of [[10,0],[-10,0],[0,10],[0,-10]]){
          const clientX=box.x+box.width/2+dx,clientY=box.y+box.height/2+dy;
          let accepted=false;
          ring.onclick=()=>{accepted=true};
          document.elementFromPoint(clientX,clientY)?.dispatchEvent(new MouseEvent('click',{clientX,clientY,bubbles:true,detail:1}));
          if(!accepted)misses.push([lab.op()?.key,dx,dy,...lab.ray(clientX,clientY)]);
        }
      }finally{ring.onclick=perform}
      return misses;
    });
    misses.push(...failures);
  }
  assert.deepEqual(misses,[]);
});

test('演示时锁定冲突控件，WebGL 中断后保留步骤并能继续',async t=>{
  const page=await open(t);
  await page.emulateMedia({reducedMotion:'no-preference'});
  const snapshot=await page.evaluate(()=>{
    const get=id=>document.getElementById(id);
    lab.Ah.training(true,'lid','out');
    const gl=document.querySelector('#stage canvas').getContext('webgl2');
    window.loss=gl.getExtension('WEBGL_lose_context');
    const locked=get('explode').disabled&&get('rack').disabled;
    lab.Ah.togglePart();
    if(!lab.state().busy)lab.Ah.togglePart();
    const step=lab.state().step;
    const busy=lab.state().busy&&get('train').disabled&&get('inspector').getAttribute('aria-busy')==='true';
    loss.loseContext();
    return {step,busy,locked};
  });
  assert.ok(snapshot.busy&&snapshot.locked,JSON.stringify(snapshot));
  await page.waitForFunction(()=>document.querySelector('#stage[data-webgl=unavailable]')&&!lab.state().busy);
  assert.equal(await page.evaluate(()=>lab.state().step),snapshot.step+1);
  await page.evaluate(()=>loss.restoreContext());
  await page.waitForFunction(()=>!document.getElementById('stage').dataset.webgl);
  await frame(page);
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.deepEqual(await page.evaluate(()=>{
    lab.Ah.togglePart();
    return [lab.state().step,document.getElementById('inspector').getAttribute('aria-busy')];
  }),[snapshot.step+2,'false']);
});

test('切换视角终止键盘移动，依赖图在批量动作完成后恢复拆装切换',async t=>{
  const page=await open(t);
  assert.deepEqual(await page.evaluate(()=>{
    const send=()=>document.dispatchEvent(new KeyboardEvent('keydown',{key:'w',cancelable:true}));
    send();
    const down=lab.walk();
    window.dispatchEvent(new MouseEvent('contextmenu'));
    const menu=lab.walk();
    send();lab.Ah.view('top');
    return [down,menu,lab.walk()];
  }),[1,0,0]);
  await page.emulateMedia({reducedMotion:'no-preference'});
  const before=await page.evaluate(()=>{
    lab.deskBatch('out','cover');
    document.querySelector('[data-dag]').click();
    return !!document.querySelector('#flow-dialog .flow-toggle[hidden]');
  });
  assert.ok(before);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForFunction(()=>!lab.state().busy);
  const toggle=page.locator('#flow-dialog .flow-toggle button').last();
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-pressed'),'true');
  assert.ok(await page.locator('#flow-dialog [data-node]').count()>10);
});

test('键盘单件操作后保留焦点，单卡预设视角按 H100 自身取景',async t=>{
  const page=await open(t);
  await page.evaluate(()=>{lab.jumpToStop(1);lab.Ah.select('fan-1')});
  await page.locator('#single-part').focus();
  await page.keyboard.press('Enter');
  assert.ok(await page.locator('.part-row[data-part^="fan-"]:focus').count());
  await page.evaluate(()=>lab.go('psu','back','psu-1/engage'));
  await page.locator('#hotspot').waitFor({state:'visible'});
  await page.locator('#hotspot').focus();
  const step=await page.evaluate(()=>lab.state().step);
  await page.keyboard.down('Enter');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await frame(page);
  assert.equal(await page.evaluate(()=>lab.state().step),step+1);
  assert.ok(await page.locator('#toggle:focus,#hotspot:focus,.complete button:focus').count(),
    await page.evaluate(()=>document.activeElement.outerHTML.slice(0,120)));
  await page.evaluate(()=>lab.Ah.training(true,'h100','out'));
  for(const view of ['iso','top','front','rear']){
    await page.evaluate(v=>lab.Ah.view(v),view);
    await frame(page);
    const distance=await page.evaluate(()=>lab.distance());
    assert.ok(distance>250&&distance<850,view+' '+distance);
  }
});

test('背板支架引线可单独拔插，换板和线缆训练各只操作一次',async t=>{
  for(const storage of ['direct','raid']){
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,state,deskBatch,cablePick,op}=lab,key='bpframe-1/inlet';
      function check(ok,message){if(!ok)throw Error(message+' / '+state().blocked)}
      deskBatch('out','fanframe');
      const direct=lab.deskGroups()[0].ids.includes('wire-41');
      for(const n of direct?[44,45,41]:[44,45]){
        Ah.select('wire-'+n);Ah.singlePart();
      }
      cablePick(key);Ah.togglePart();
      check(state().flags[key]&&!state().removed.has('bpframe-1'),'插头应先脱开');
      cablePick(key);Ah.togglePart();
      check(!state().flags[key]&&!state().cursor['bpframe-1'],'单独复插后未恢复');
      Ah.reset();deskBatch('out','main');deskBatch('back','bpframe');
      const notice=document.querySelector('#desk-result')?.textContent;
      check(state().flags[key]&&notice?.includes('主板')&&notice.includes('JIPMB1'),'主板缺位时错误报告接妥');
      deskBatch('back','main');
      check(!state().flags[key]&&!state().cursor['bpframe-1'],'主板复位后漏接');
      for(const id of ['backplane','wiring'])for(const phase of ['out','back']){
        Ah.training(true,id,phase);
        check(lab.An.filter(a=>a.key===key).length===1,'测温线步骤缺失或重复');
        while(op()?.key!==key){
          check(op()&&!state().blocked,'无法操作 '+id+' '+phase);Ah.togglePart();
        }
        check(!state().blocked,'传感器被拦截');
        Ah.togglePart();
        check(!!state().flags[key]===(phase==='out'),'传感器状态错误');
        Ah.training(false);
      }
    });
  }
});
