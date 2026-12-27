import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dir=mkdtempSync(join(tmpdir(),'racklab-loose-'));
let browser;
before(async()=>{
  cpSync(new URL('../dist/',import.meta.url),dir,{recursive:true});
  const assets=join(dir,'assets');
  const file=join(assets,readdirSync(assets).find(name=>/^app\..+\.js$/.test(name)));
  writeFileSync(file,readFileSync(file,'utf8')
    .replace(' const related=[...new Set',' window.mountLog=log; const related=[...new Set')
    .replace('  function W() {',`
    window.mounts={Ah,deskBatch,jumpToStop,fastSelect,cablePick,withRaid,
      state:()=>re,op:()=>currentOp(re),signature:()=>deskSignature(re),
      bin(key){
        if(P||re.busy)return;
        const canvas=document.querySelector('#stage canvas'),r=canvas.getBoundingClientRect();
        let pos;
        l.root.traverseVisible(v=>{
          if(pos||!v.userData.binScrew||v.userData.control!==key)return;
          const at=new ln().setFromObject(v).getCenter(new I()).project(o);
          if(Math.abs(at.z)>1)return;
          for(const dx of [0,1,-1,2,-2]){
            const x=(1+at.x)*r.width/2+dx,y=(1-at.y)*r.height/2;
            p.pick(x,y,r.width,r.height);
            if(p.surfaceKey()===key&&p.binScrew()&&document.elementFromPoint(x+r.left,y+r.top)===canvas){
              pos=[x+r.left,y+r.top];return;
            }
          }
        });
        return pos;
      },
      turn(key){
        fastSelect(key);
        if(re.blocked||currentOp(re)?.key!==key)throw Error('无法取出 '+key+' '+re.blocked);
        Ah.togglePart();
        if(!re.flags[key])throw Error('未取出 '+key);
      },
      clean(original){
        if(deskSignature(re)!==original||re.autoParts.size||re.borrowedMounts.size||re.openPorts.size)
          throw Error('借件归还后状态不符 '+[...re.removed]+' '+[...re.autoParts]+' '+[...re.borrowedMounts.keys()]);
      }};
    function W() {`));
  browser=await chromium.launch({channel:'chrome'});
});
after(async()=>{await browser?.close();rmSync(dir,{recursive:true,force:true})});

async function open(t,storage){
  const page=await browser.newPage({offline:true,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
  await page.goto(pathToFileURL(join(dir,'index.html')).href+'?storage='+storage);
  await page.waitForFunction(()=>window.mounts);
  return page;
}

for(const storage of ['direct','raid'])test(storage+' 借还只松螺钉的在座总成，保留原孔和原先的拆装方向',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,jumpToStop,state,op,signature,turn,clean}=mounts;
    for(const [stop,key,kind] of [[1,'bpframe-1/bolt2','cage'],[1,'brace-1/bolt1-rear','gpu'],
      [1,'fanframe-1/bolt4','backplane'],[2,'daughter-1/bolt3','battery']]){
      jumpToStop(stop);turn(key);
      const id=key.split('/')[0],before=signature();
      deskBatch('out',kind);
      if(!state().removed.has(id)||!state().autoParts.has(id))throw Error('未借用 '+id);
      deskBatch('back',kind);clean(before);
      if(mountLog.has(key)||mountLog.steps.some(a=>a.flags[key]!==undefined))throw Error('回装时误拧 '+key);
    }
    jumpToStop(1);
    const fan='fanframe-1';
    Ah.select(fan);Ah.singlePart();Ah.select(fan);
    for(let i=0;i<4;i++)Ah.togglePart();
    if(state().removed.has(fan)||op()?.remove||!op()?.key.includes('/bolt'))throw Error('未停在架体回装中段');
    const before=signature(),key=op().key;
    deskBatch('out','backplane');deskBatch('back','backplane');clean(before);
    Ah.select(fan);
    if(op().key!==key||op().remove||state().blocked)throw Error('反向借件丢失装回进度');
    Ah.togglePart();if(state().flags[key])throw Error('无法接续拧回 '+key);
  });
});

for(const storage of ['direct','raid'])test(storage+' 多组交叉归还保留手动松孔，主动接手或合盖时取消借用',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,jumpToStop,state,signature,turn,clean}=mounts;
    jumpToStop(1);turn('fanframe-1/bolt4');
    const before=signature();
    deskBatch('out','cage');deskBatch('out','fan');
    deskBatch('back','cage');
    if(!state().removed.has('fanframe-1'))throw Error('风扇还没装完就把未固定的架子送回机内');
    deskBatch('back','fan');clean(before);
    jumpToStop(1);turn('bpframe-1/bolt1');deskBatch('out','backplane');
    Ah.select('backplane-1');Ah.singlePart();Ah.select('bpframe-1');Ah.togglePart();
    if(state().removed.has('bpframe-1')||state().borrowedMounts.has('bpframe-1'))throw Error('手动接管支架后仍被标成借件');
    deskBatch('back','all');
    if(state().removed.size||state().borrowedMounts.size||state().cursor['bpframe-1'])throw Error('整机归还未完成');
    jumpToStop(1);turn('bpframe-1/bolt2');deskBatch('out','cage');deskBatch('back','cover');
    if(state().flags['bpframe-1/bolt2']||state().removed.size||state().borrowedMounts.size)throw Error('合盖前未收紧借件');
    jumpToStop(1);Ah.select('fanframe-1');Ah.singlePart();
    for(const i of [1,3,4,6,2,5])turn('bpframe-1/bolt'+i);
    deskBatch('out','backplane');deskBatch('back','backplane');
    if(state().cursor['bpframe-1']!==5||state().removed.size!==2)throw Error('推盘前没有保留一个固定点');
  });
});

test('S8 原孔松开时不补挡板、不重新锁钉，横梁回装不牵动已在桌面的线束',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>{
    const {Ah,deskBatch,jumpToStop,cablePick,state,signature,turn,clean}=mounts;
    jumpToStop(1);
    for(const k of ['wire-44/lift','wire-45/lift']){
      cablePick(k);
      for(let n=0;n<3&&!state().flags[k];n++)Ah.togglePart();
    }
    Ah.select('raid-1');Ah.togglePart();Ah.select(null);
    const home=signature(),key='raid-1/bolt';
    if(!state().flags[key])throw Error('S8 螺钉没有松开');
    deskBatch('out','battery');deskBatch('back','battery');clean(home);
    const strokes=mountLog.get(key);
    if(strokes?.length||mountLog.steps.some(a=>a.key==='raid-1/hole'||a.key.startsWith('raid-1/blank')))
      throw Error('多余的补位动作或误把 S8 重新锁紧');
    deskBatch('out','brace');deskBatch('out','cage');deskBatch('back','brace');
    if(!['wire-44','wire-45','fanframe-1','cage-1'].every(k=>state().removed.has(k))||!state().flags[key])
      throw Error('仅回横梁不应取回两个桌上线束或锁紧 S8');
    deskBatch('back','cage');clean(home);
    for(const [preset,hole] of [[2,'daughter-1/bolt4'],[3,'main-1/bolt7']]){
      jumpToStop(preset);turn(hole);
      const initial=signature();
      deskBatch('out','battery');deskBatch('out','cage');
      deskBatch('back','battery');deskBatch('back','cage');clean(initial);
      if(preset===3){
        deskBatch('out','fanframe');deskBatch('out','battery');
        if(state().flags['wire-44/park']||state().flags['wire-45/park'])throw Error('子板已移走，不应再次搬动两个插头');
        deskBatch('back','fanframe');deskBatch('back','battery');clean(initial);
      }
    }
  });
});

for(const storage of ['direct','raid'])test(storage+' 先拔插头再松孔，散热器和 CX-7 被借用后仍停在原步骤',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,jumpToStop,state,op,signature,turn,clean}=mounts;
    for(const [id,group,key] of [['sink-1','cpu','sink-1/bolt6'],['sink-2','cpu','sink-2/bolt3'],['nic-1','battery','nic-1/bolt']]){
      for(const reverse of [false,true]){
        jumpToStop(1);Ah.select(id);
        if(reverse){
          Ah.singlePart();Ah.select(id);
          for(let i=0;i<20&&!op()?.key.match(/\/(bolt|hole)/);i++)Ah.togglePart();
          if(op()?.remove||!op()?.key.match(/\/(bolt|hole)/))throw Error('未进入回装阶段 '+id);
        }else{
          Ah.togglePart();
          if(id==='nic-1'){Ah.togglePart();Ah.togglePart()}
          else turn(key);
        }
        const plug=id+'/plug';
        if(!state().flags[plug]||!state().flags[key])throw Error('未形成已拔插头和松孔状态 '+id);
        const before=signature(),cursor=state().cursor[id];
        deskBatch('out',group);deskBatch('back',group);clean(before);
        if(mountLog.steps.some(a=>a.flags[key]===0&&!a.key.includes('blank')||a.flags[plug]===0))
          throw Error('动作表误锁紧原孔或接入原插头 '+id);
        Ah.select(id);
        if(state().cursor[id]!==cursor||op()?.remove===reverse||state().blocked)throw Error('未恢复原先的操作方向 '+id);
      }
    }
  });
});

for(const storage of ['direct','raid'])test(storage+' 从桌面取螺钉时连续回装，合盖提示准确的横梁孔位',async t=>{
  const page=await open(t,storage);
  const first='brace-1/bolt-1-front',second='brace-1/bolt-1-rear';
  await page.evaluate(([a,b])=>{
    const {jumpToStop,Ah,turn}=mounts;
    jumpToStop(1);turn(a);turn(b);Ah.tableView(true);
  },[first,second]);
  const pick=await page.waitForFunction(k=>mounts.bin(k),first,{timeout:5500});
  await page.mouse.click(...await pick.jsonValue());
  await page.waitForFunction(k=>mounts.state().trayTurn===k,first,{timeout:3200});
  const intent=await page.evaluate(()=>[mounts.op().key,mounts.op().remove,document.querySelector('#single-part')?.innerText]);
  assert.deepEqual(intent,[first,false,'装回 GPU 固定横梁']);
  assert.equal(await page.locator('#work-piece').textContent(),intent[2]);
  const spot=page.locator('#hotspot');
  await spot.click({timeout:4500});
  await page.waitForFunction(k=>!mounts.state().flags[k]&&!mounts.state().busy,first,{timeout:4200});
  const after=await page.evaluate(()=>[mounts.op().key,mounts.op().remove,mounts.state().trayTurn]);
  assert.deepEqual(after,[second,false,null]);
  const hint=await page.evaluate(()=>{
    mounts.Ah.select('cover-1');return mounts.state().blocked;
  });
  assert.match(hint,/横梁.*2 号螺钉.*左端靠机尾/);
  await page.evaluate(()=>mounts.Ah.select('brace-1',true));
  await page.waitForTimeout(320); // two real clicks must clear the 290 ms repeat guard
  await spot.click({timeout:4500});
  await page.waitForFunction(k=>!mounts.state().flags[k]&&!mounts.state().busy,second,{timeout:4200});
  assert.equal(await page.evaluate(()=>{mounts.Ah.select('cover-1');return mounts.state().blocked}),null);
  await page.evaluate(key=>{
    const {Ah,op,state,turn,fastSelect}=mounts;
    turn(key);fastSelect(key,true);
    Ah.toggleRack();Ah.toggleRack();
    if(state().trayTurn!==key||op().remove||op().key!==key)throw Error('工作台回切后丢失回装方向');
    Ah.tableView(true);
    if(state().trayTurn||state().fastKey)throw Error('切到桌面总览时仍占用螺钉');
  },first);
  const alerts=await page.evaluate(()=>{
    const {Ah,jumpToStop,cablePick,state}=mounts;
    return ['wire-43/pull','gpu-1/plug','inlet-1/plug'].map(key=>{
      jumpToStop(1);cablePick(key);
      for(let i=0;i<3&&!state().blocked&&!state().flags[key];i++)Ah.togglePart();
      if(!state().flags[key])throw Error('未拔开 '+key);
      Ah.select('cover-1');
      return state().blocked;
    });
  });
  assert.match(alerts[0],/43 号线.*子板 STBY PWR/);
  assert.match(alerts[1],/21 号线.*H100 1.*16 针/);
  assert.match(alerts[2],/JIPMB1/);
});

for(const storage of ['direct','raid'])test(storage+' 临时借用显卡只插回槽底，手动取下的桥片装齐后才接续挡板和供电',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,jumpToStop,state,signature,clean}=mounts;
    const pair=['gpu-1','gpu-2'],bridges=['bridge-1','bridge-2','bridge-3'];
    const remove=id=>{Ah.select(id);Ah.singlePart();if(!state().removed.has(id))throw Error('未移走 '+id)};
    function verify(id){
      const s=state();
      if(s.removed.has(id)||s.flags[id+'/seat']||!s.flags[id+'/plug']||!s.flags[id+'/bolt-1']||!s.flags[id+'/bolt1'])throw Error('卡未插到底，或提前固定 '+id);
      Ah.select(id);if(!state().blocked?.includes('桥'))throw Error('缺桥仍能拧紧 '+id);
    }
    jumpToStop(1);remove('brace-1');
    const base=signature();
    bridges.forEach(remove);Ah.select(pair[0]);
    for(let i=0;i<3;i++)Ah.togglePart();
    if(!state().flags['gpu-1/bolt-1'])throw Error('未松开先行挡板孔');
    deskBatch('out','battery');deskBatch('back','battery');
    if(!bridges.every(k=>state().removed.has(k))||state().removed.size!==5)throw Error('意外装入手动留桌的桥片或误留其他零件');
    if(mountLog.steps.some(a=>bridges.includes(a.part)||pair.includes(a.part)&&
        (a.key.startsWith(a.part+'/bolt')||a.key===a.part+'/plug')))throw Error('动作表仍含桥片、锁紧或供电');
    pair.forEach(verify);
    deskBatch('back','bridge');clean(base);
    const steps=mountLog.steps,last=steps.findLastIndex(a=>bridges.includes(a.part)&&a.move===-1);
    for(const id of pair){
      const bolt=steps.findIndex(a=>a.key.startsWith(id+'/bolt')),plug=steps.findIndex(a=>a.key===id+'/plug');
      if(last<0||bolt<=last||plug<=bolt)throw Error('桥、挡板和供电顺序错误 '+id);
    }
    bridges.forEach(remove);remove('gpu-1');
    deskBatch('out','battery');deskBatch('back','battery');
    if(!state().removed.has('gpu-1'))throw Error('手动拆下的配对卡也被装入');
    verify('gpu-2');deskBatch('back','gpu');clean(base);
    jumpToStop(1);
    const full=signature();remove('bridge-1');
    deskBatch('out','battery');deskBatch('back','battery');
    if(!state().removed.has('bridge-1')||!state().removed.has('brace-1')||state().removed.size!==3)throw Error('只缺桥 A 时应先复位另两片且暂缓横梁');
    deskBatch('back','bridge');clean(full);
    deskBatch('out','bridge');
    deskBatch('out','battery');deskBatch('back','battery');
    for(let i=1;i<=12;i++)if(!state().removed.has('bridge-'+i))throw Error('意外取回桥片 '+i);
    for(let i=1;i<=8;i++)verify('gpu-'+i);
    deskBatch('back','bridge');clean(full);
  });
});
