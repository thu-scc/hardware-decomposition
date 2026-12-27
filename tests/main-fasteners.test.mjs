import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dir=mkdtempSync(join(tmpdir(),'racklab-main-'));
let browser;
before(async()=>{
  cpSync(new URL('../dist/',import.meta.url),dir,{recursive:true});
  const assets=join(dir,'assets');
  const file=join(assets,readdirSync(assets).find(name=>/^app\..+\.js$/.test(name)));
  writeFileSync(file,readFileSync(file,'utf8').replace('  function W() {',`
    window.mainLab={Ah,cableByPart,deskBatch,deskSignature,jumpToStop,fastSelect,mainId,fanFrameId,frontFrameId,inletId,
      cablePick,inletKey,inletRouteKey,scene:l,bpFeeds,joints,I,state:()=>re,op:()=>currentOp(re),
      boardPosition:()=>{l.update(re,true);return l.parts.get(mainId).getWorldPosition(new I())}};
    function W() {`).replace('return {tick,restore};',`
    window.frameTrace={steps,duration,install,caption:step=>batchCaption(step,install),
      seek(ms){elapsed=ms;last=undefined;return tick()}};
    return {tick,restore};`));
  browser=await chromium.launch({channel:'chrome'});
});
after(async()=>{await browser?.close();rmSync(dir,{recursive:true,force:true})});

async function open(t,storage){
  const page=await browser.newPage({offline:true,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
  await page.goto(pathToFileURL(join(dir,'index.html')).href+'?storage='+storage);
  await page.waitForFunction(()=>window.mainLab);
  return page;
}

for(const storage of ['direct','raid'])test(storage+' 按主板螺孔分别判断手位，撤销和分组只补即将被遮挡的孔',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,jumpToStop,fastSelect,state,op,mainId,fanFrameId,inletId}=mainLab;
    const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+op()?.key+' '+(state().blocked||''))};
    const key=n=>mainId+'/bolt'+n;
    function expectOpen(...ids){
      Ah.select(mainId);
      for(let i=1;i<=10;i++){
        const btn=document.getElementById('fast-pick-'+i);
        check(btn&&btn.disabled===!ids.includes(i),'螺孔可用性错误 '+i);
      }
    }
    function turn(n){
      fastSelect(key(n));
      check(!state().blocked&&op().key===key(n),'无法选择 '+n);
      const loose=!!state().flags[key(n)];
      document.getElementById('fast-turn').click();
      check(!!state().flags[key(n)]!==loose,'未转动 '+n);
    }
    jumpToStop(1);expectOpen();
    Ah.select(fanFrameId);Ah.singlePart();expectOpen(2,3);
    check(op().key===key(2),'推荐步骤未跳过被 42 号线遮住的孔');
    turn(3);turn(2);expectOpen(2,3);
    check(state().blocked&&state().cursor[mainId]===2,'其他八孔尚被遮挡');
    turn(2);Ah.select(fanFrameId);
    check(state().blocked?.includes('3 号'),'仍可放回会压住 3 号孔的风扇架');
    deskBatch('back','fanframe');
    check(!state().cursor[mainId]&&!state().flags[key(3)]&&[...state().removed].join()==='cover-1','风扇架未复位或误动其他部件');

    jumpToStop(3);expectOpen(5,7);turn(7);turn(5);
    Ah.select(inletId);check(!state().blocked,'松一颗内侧螺钉就不能从 JIPMB1 拔线');
    deskBatch('out','fanframe');Ah.select(fanFrameId);
    check(state().removed.has(fanFrameId)&&!state().blocked,'内侧 5、7 号孔不应阻止风扇架复位');
    Ah.singlePart();
    check(!state().removed.has(fanFrameId)&&state().flags[key(5)]&&state().flags[key(7)],'风扇架误动子板下的螺孔');
    deskBatch('back','daughter');
    check(!state().removed.has('daughter-1')&&!state().cursor[mainId]&&!state().flags[key(7)]&&!state().flags[key(5)],'子板装回时挡住了松动螺钉');

    jumpToStop(4);expectOpen(1,2,3,4,5,6,7,8,9,10);
    turn(10);turn(8);turn(2);
    deskBatch('back','riser');
    check(!state().removed.has('riser-1')&&!state().flags[key(8)],'转接板遮住了 8 号孔');
    check(state().flags[key(2)]&&state().flags[key(10)]&&state().cursor[mainId]===2,'复位竖板时误收其他螺钉');
    deskBatch('back','main');
    check(!state().cursor[mainId]&&!state().flags[key(2)]&&!state().flags[key(10)],'主板组未收回剩余螺钉');
  });
});

test('主板起板仍须清空在位件，桌上竖板装配可独立进行到对准 JSLOT1 之前',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>{
    const {Ah,jumpToStop,fastSelect,state,op,mainId}=mainLab;
    const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+op()?.key+' '+(state().blocked||''))};
    jumpToStop(4);
    Ah.select('dimm-1');Ah.singlePart();
    check(!state().removed.has('dimm-1'),'未准备好已插内存');
    Ah.select(mainId);
    for(let i=0;i<10;i++){
      check(!state().blocked&&op().key.includes('/bolt'),'先要求取出内存');
      Ah.togglePart();
    }
    check(op().key===mainId+'/clear'&&state().blocked,'十孔全松即允许带件起板');
    Ah.togglePart();check(!state().flags[mainId+'/clear'],'受阻仍能移动主板');
    Ah.select('dimm-1');Ah.singlePart();Ah.select(mainId);Ah.togglePart();
    check(state().flags[mainId+'/clear'],'清空在位件后不能抬起主板');
    Ah.select('dimm-1');check(state().blocked,'已抬起时仍允许重新插内存');

    jumpToStop(5);
    const id='riser-1';
    Ah.select(id);
    for(const suffix of ['edge','bracket']){
      check(!state().blocked&&op().key===id+'/'+suffix,'主板在桌上时阻止竖板目检或装支架');
      Ah.togglePart();
    }
    fastSelect(id+'/bolt2');Ah.togglePart();
    check(!state().flags[id+'/bolt2']&&state().flags[id+'/bolt1']&&state().flags[id+'/bolt3'],'支架螺钉没有独立装回');
    Ah.singlePart();Ah.select(id);
    check(op().key===id+'/seat'&&state().blocked&&state().removed.has(id)&&!state().flags[id+'/seat'],'整件操作未停在对正之前');
    check([1,2,3].every(n=>!state().flags[id+'/bolt'+n]),'没装完三颗支架螺钉');
  });
});

for(const storage of ['direct','raid'])test(storage+' 进风测温插头拔开后仍挡住起板路径，十颗螺钉先拆也能再收线',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,state,op,mainId,inletId,cablePick,inletKey,inletRouteKey}=mainLab;
    const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+op()?.key+' '+(state().blocked||''))};
    deskBatch('out','main');Ah.select(mainId);Ah.singlePart();
    check(!state().removed.has(mainId)&&!state().cursor[mainId],'未固定主板');
    Ah.select(inletId);Ah.togglePart();
    check(state().flags[inletKey]&&!state().flags[inletRouteKey],'未把已断插头放到左侧壁');
    Ah.select(mainId);
    for(let i=0;i<10;i++){
      check(!state().blocked&&op().key.includes('/bolt'),'只有起板才需要先收回测温线');
      Ah.togglePart();
    }
    check(op().key===mainId+'/clear'&&state().blocked?.includes('收回进风测温线'),'放行了穿过插壳的位移');
    Ah.togglePart();check(!state().flags[mainId+'/clear'],'受阻仍可托起主板');
    cablePick(inletRouteKey);check(!state().blocked&&op().key===inletRouteKey,'松钉后不能重新收线');
    Ah.togglePart();Ah.select(mainId);
    check(state().flags[inletRouteKey]&&!state().blocked,'收好引线仍不能移动主板');
    const home=mainLab.boardPosition();
    Ah.togglePart();
    const shift=mainLab.boardPosition().sub(home);
    check(shift.z>=16&&shift.z<=17.8&&Math.abs(shift.y-5.2)<.001&&Math.abs(shift.x)<.001,
      '提板前移未同时避开后电源仓和前端 TB826 固定壳 '+shift.toArray());
    Ah.singlePart();check(state().removed.has(mainId),'未能移走主板');
  });
});

for(const storage of ['direct','raid'])test(storage+' 背板侧螺钉可独立操作，底脚只需让出风扇架，提架仍要清空前舱',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,jumpToStop,fastSelect,state,op,frontFrameId:id,fanFrameId,cablePick,inletKey}=mainLab;
    const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+op()?.key+' '+(state().blocked||''))};
    const key=n=>id+'/bolt'+n;
    function expectOpen(n){
      Ah.select(id);
      for(let i=1;i<=6;i++)check(document.getElementById('fast-pick-'+i)?.disabled===(i>n),'错误手位 '+i);
    }
    function turn(n){
      fastSelect(key(n));
      check(!state().blocked&&op().key===key(n),'无法选择 '+n);
      const loose=!!state().flags[key(n)];
      document.getElementById('fast-turn').click();
      check(!!state().flags[key(n)]!==loose,'未转动 '+n);
    }
    jumpToStop(1);expectOpen(2);turn(2);turn(1);expectOpen(2);
    check(state().cursor[id]===2&&state().blocked?.includes('风扇架'),'未让出底脚空间');
    Ah.select('drive-1');check(!state().blocked,'托架受侧孔误拦');
    cablePick(inletKey);Ah.togglePart();
    check(state().flags[inletKey],'侧孔挡住了测温插头');
    Ah.select(fanFrameId);Ah.singlePart();expectOpen(6);
    for(const n of [6,3,5,4])turn(n);
    Ah.select(id);check(op().key===id+'/grip'&&state().blocked,'带件提架');
    Ah.select(fanFrameId);check(state().blocked?.includes('底部'),'能盖住未锁定的底脚');
    deskBatch('back','fanframe');
    check(!state().removed.has(fanFrameId)&&state().cursor[id]===2,'未补齐四个底脚或动了侧孔');
    check(state().flags[key(1)]&&state().flags[key(2)]&&state().flags[inletKey],'误复位无关的插头或侧孔');
    expectOpen(2);turn(1);turn(2);
    check(!state().cursor[id],'未能原路恢复');
    turn(2);deskBatch('out','bpframe');
    check(state().removed.has(id),'侧孔取出后无法收线或移出整架');
    deskBatch('back','bpframe');
    check(!state().removed.has(id)&&!state().cursor[id]&&state().flags[inletKey],'背板组未回装或误接了此前独立拔开的插头');
    cablePick(inletKey);Ah.togglePart();check(!state().flags[inletKey],'手动插头未能复位');
  });
});

for(const storage of ['direct','raid'])test(storage+' 支架移出和放回时 39、40 号各芯收存余长，插头不拉伸也不落到主板上',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,jumpToStop,state,scene,bpFeeds,joints,I}=mainLab;
    jumpToStop(1);deskBatch('out','bpframe');Ah.select(null);
    scene.update({...state(),table:false},true);
    for(const lead of bpFeeds){
      const {id}=lead,cords=[];
      const a=joints.get(id+'/lift').g,b=joints.get(id+'/pull').g;
      scene.parts.get(id).traverse(m=>{
        if(m.isMesh&&m.geometry.type==='TubeGeometry'&&m.userData.control===id+'/carry')cords.push(m);
      });
      if(cords.length!==8||state().flags[id+'/lift']||!state().flags[id+'/pull'])throw Error('应留在主板端的八股线 '+id);
      const fixed=a.getWorldPosition(new I()),point=new I(),sample=new I(),prev=new I();
      let rest,head;
      for(let i=0;i<=36;i++){
        const frame=.01*Math.min(i,36-i);
        lead.poseBP(new I(),0,frame);lead.parkBP(0);
        if(a.getWorldPosition(point).distanceTo(fixed)>.001)throw Error('主板端被带动 '+id);
        head??=b.getWorldPosition(new I());
        const travel=head.z-b.getWorldPosition(point).z;
        if(i===18&&Math.abs(travel-74)>.01||i===36&&Math.abs(travel)>.01)throw Error('背板插壳行程 '+id+' '+travel);
        const now=cords.map(m=>{
          m.updateWorldMatrix(true,false);
          const pos=m.geometry.attributes.position;
          let length=0,start;
          for(let k=0;k<pos.count;k+=8){
            point.set(0,0,0);
            for(let j=0;j<7;j++)point.add(sample.fromBufferAttribute(pos,k+j));
            point.multiplyScalar(1/7).applyMatrix4(m.matrixWorld);
            if(k)length+=point.distanceTo(prev);
            else start=a.worldToLocal(point.clone());
            if(point.x>187&&point.z>56&&point.z<109&&point.y<16)throw Error('压到主板前缘 '+id+' '+point.toArray());
            prev.copy(point);
          }
          return {length,start,end:b.worldToLocal(point.clone())};
        });
        rest??=now;
        for(const [n,c] of now.entries()){
          const base=rest[n];
          if(Math.abs(c.length-base.length)>.15||c.start.distanceTo(base.start)>.001||c.end.distanceTo(base.end)>.001)
            throw Error('导线缩短或脱壳 '+[id,n,i,base.length,c.length]);
        }
      }
    }
  });
});

for(const storage of ['direct','raid'])test(storage+' 整组搬运主板双向在电源仓和 TB826 之间垂直通过',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>mainLab.jumpToStop(4));
  await page.emulateMedia({reducedMotion:'no-preference'});
  for(const mode of ['out','back']){
    await page.evaluate(mode=>{
      const {deskBatch,scene,mainId}=mainLab;
      deskBatch(mode,'main');
      const {steps,duration,install,seek}=frameTrace;
      const board=scene.parts.get(mainId),step=steps.find(v=>v.stage==='main');
      let samples=0;
      for(let i=0;i<=160;i++){
        const moment=step.begin+(step.finish-step.begin)*i/160;
        seek(install?duration-moment:moment);
        const {x,y,z}=board.position;
        // Both runs seek from the socket towards the mat. Once clear of
        // the side wall, the subsequent descent is over the workbench.
        if(y>178)break;
        if(y<8)continue;
        if(Math.abs(x)>.01||z<16||z>17.8)throw Error('垂直通道偏离 '+[mode,i,x,y,z]);
        samples++;
      }
      if(samples<4)throw Error('未采到起板中段 '+samples);
      seek(duration);
    },mode);
    await page.waitForFunction(()=>!mainLab.state().busy);
  }
});

test('临时拿走风扇架时 J18、J17 先后取回，落架后按原顺序理开原来的插头',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>mainLab.jumpToStop(3));
  await page.emulateMedia({reducedMotion:'no-preference'});
  for(const mode of ['out','back']){
    await page.evaluate(mode=>{
      const {deskBatch,joints,state}=mainLab;
      deskBatch(mode,'fanframe');
      const {steps,duration,install,seek,caption}=frameTrace;
      const order=install?steps.slice().reverse():steps;
      const jobs=order.filter(s=>s.stage==='unstow');
      const ids=jobs.map(s=>s.peers[0].id.slice(-2)).join(',');
      if(ids!==(install?'44,45':'45,44'))throw Error('插头交叠顺序错误 '+ids);
      const frame=order.findIndex(s=>s.stage==='fanFramePrep');
      if(frame===-1||(install?order.indexOf(jobs[0])<frame:order.indexOf(jobs[1])>frame))throw Error('插头与架子同时经过通道');
      for(const step of jobs){
        if(!caption(step).includes(install?'理开':'取回'))throw Error('指示方向错误 '+caption(step));
        const moment=(step.begin+step.finish)/2;
        seek(install?duration-moment:moment);
        if(joints.get('fanframe-1/guide').t>.001)throw Error('整架未落座即移动插头');
      }
      seek(duration);
      for(const id of ['wire-44','wire-45']){
        if(!state().flags[id+'/lift']||!!state().flags[id+'/park']!==install)throw Error('改变原来的离座或理线状态 '+id);
      }
    },mode);
    await page.waitForFunction(()=>!mainLab.state().busy);
  }
});

test('就地回装先稳住架子再装风扇，微抬和仅松螺钉两种状态分别接线',async t=>{
  const page=await open(t,'raid');
  for(const raised of [true,false]){
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(raised=>{
      const {Ah,jumpToStop,fanFrameId,cablePick,state}=mainLab;
      jumpToStop(1);Ah.select('fan-8');Ah.singlePart();
      function header(n){
        cablePick('wire-'+n+'/lift');Ah.togglePart();
        if(!state().flags['wire-'+n+'/lift'])throw Error('未能拔出 '+n);
      }
      if(!raised)header(29);
      Ah.select(fanFrameId);
      for(let i=0;i<(raised?5:1);i++)Ah.togglePart();
      if(raised){header(29);header(31)}
      Ah.select(null);
    },raised);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.evaluate(raised=>{
      const {deskBatch,joints}=mainLab;
      deskBatch('back','all');
      const {steps,seek,duration}=frameTrace;
      const order=steps.slice().reverse(),names=[...new Set(order.map(s=>s.stage))];
      const work=names.filter(n=>n.startsWith('fan')).join(',');
      const wanted=raised?'fanPlug,fanFramePrep,fan':'fanFramePrep,fanPlug,fan';
      if(work!==wanted)throw Error('就地回装错误顺序 '+work);
      const heads=order.filter(s=>s.stage==='fanPlug').flatMap(s=>s.peers.map(p=>p.id)).sort();
      if(heads.join(',')!==(raised?'fanPlug-29,fanPlug-31':'fanPlug-29'))throw Error('额外动了 '+heads);
      const fan=order.find(s=>s.stage==='fan');
      seek(duration-(fan.begin+fan.finish)/2);
      for(const key of ['fanframe-1/guide','fanframe-1/bolt1','wire-29/lift','wire-31/lift'])
        if(joints.get(key).t>.001)throw Error('风扇入架时尚未复位 '+key);
      seek(duration);
    },raised);
    await page.waitForFunction(()=>!mainLab.state().busy);
    assert.equal(await page.evaluate(()=>mainLab.state().removed.size),0);
  }
});

test('子板回装前理开手动取回的 J17/J18，锁定后再沿原路送回',async t=>{
  const page=await open(t,'raid');
  for(const onlyJ18 of [false,true]){
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(onlyJ18=>{
      const {Ah,jumpToStop,cablePick,deskBatch,state}=mainLab;
      jumpToStop(3);
      if(onlyJ18){cablePick('wire-45/park');Ah.togglePart();Ah.select(null)}
      else deskBatch('out','fanframe');
      const f=state().flags;
      if(!!f['wire-44/park']!==onlyJ18||f['wire-45/park'])throw Error('初始停放状态不对');
    },onlyJ18);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.evaluate(onlyJ18=>{
      const {deskBatch,joints,state}=mainLab;
      deskBatch('back','gpu');
      const {steps,seek,duration,caption}=frameTrace;
      const order=steps.slice().reverse();
      const ids=stage=>order.filter(s=>s.stage===stage).map(s=>s.peers[0].id.slice(-2)).join(',');
      if(ids('prepark')!==(onlyJ18?'45':'44,45')||ids('stow')!=='45,44')
        throw Error('理线和取回顺序错误 '+ids('prepark')+' / '+ids('stow'));
      for(const step of order.filter(s=>['prepark','daughter','under','support','stow'].includes(s.stage))){
        seek(duration-(step.begin+step.finish)/2);
        if(step.stage==='prepark'||step.stage==='stow'){
          const title=caption(step);
          if(!title.includes(step.stage==='prepark'?'理开':'取回'))throw Error(title);
          const n=step.peers[0].id.slice(-2),t=joints.get('wire-'+n+'/park').t;
          if(t<.2||t>.8)throw Error('接头没有按时移动 '+n+' '+t);
        }else for(const id of ['wire-44','wire-45'])
          if(joints.get(id+'/park').t<.999)throw Error(step.stage+' 期间未避让 '+id);
      }
      seek(duration);
      for(const id of ['wire-44','wire-45'])
        if(state().flags[id+'/park']||!state().flags[id+'/lift'])throw Error('错误回插 '+id);
    },onlyJ18);
    await page.waitForFunction(()=>!mainLab.state().busy);
  }
});

test('子板托起时保护双头，整机拆卸先移走子板，已停放的插头可给风扇架临时让路',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>{
    const {Ah,jumpToStop,deskBatch,state}=mainLab;
    jumpToStop(3);Ah.select('daughter-1');Ah.togglePart();Ah.togglePart();
    for(const kind of ['fanframe','bpframe','backplane']){
      deskBatch('out',kind);
      const s=state();
      if(s.removed.has('daughter-1')||!s.flags['daughter-1/prelift']||s.removed.has('fanframe-1')||
         !s.flags['wire-44/park']||!s.flags['wire-45/park'])throw Error('未保护悬空子板 '+kind);
    }
  });
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.evaluate(()=>{
    const {deskBatch,joints}=mainLab;
    deskBatch('out','all');
    const {steps,seek,duration}=frameTrace;
    const board=steps.find(s=>s.stage==='daughter'),retrieve=steps.find(s=>s.stage==='unstow');
    if(!board||!retrieve||board.end>retrieve.start)throw Error('先取回了挡住子板的接头');
    seek((board.begin+board.finish)/2);
    for(const id of ['wire-44','wire-45'])if(joints.get(id+'/park').t<.999)throw Error('子板移走时未避让 '+id);
    seek(duration);
  });
  await page.waitForFunction(()=>!mainLab.state().busy);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.evaluate(()=>{
    const {Ah,jumpToStop,deskBatch,cablePick,state}=mainLab;
    jumpToStop(3);deskBatch('out','fanframe');
    for(const id of ['wire-44','wire-45']){
      cablePick(id+'/park');Ah.togglePart();
      if(!state().flags[id+'/park'])throw Error('不能手动理开 '+id);
    }
    Ah.select(null);
  });
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.evaluate(()=>{
    const {deskBatch,joints,state}=mainLab;
    deskBatch('back','fanframe');
    const {steps,seek,duration}=frameTrace;
    const order=steps.slice().reverse(),ids=stage=>order.filter(s=>s.stage===stage).map(s=>s.peers[0].id.slice(-2)).join();
    if(ids('stow')!=='45,44'||ids('unstow')!=='44,45')throw Error('取回和重新停放双头的顺序错误');
    const frame=steps.find(s=>s.stage==='fanframe');
    seek(duration-(frame.begin+frame.finish)/2);
    for(const id of ['wire-44','wire-45']){
      if(joints.get(id+'/park').t>.001||!state().flags[id+'/park'])throw Error('托回架子时手位不正确 '+id);
    }
    seek(duration);
  });
  await page.waitForFunction(()=>!mainLab.state().busy);
});

test('批量图只记录真实动过的端点，跳过预先手动拔下的 MCIO 和风扇主板头',async t=>{
  const page=await open(t,'raid');
  for(const fan of [false,true]){
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(fan=>{
      const {Ah,deskBatch,jumpToStop,cablePick,state}=mainLab;
      jumpToStop(1);
      if(fan){Ah.select('fan-8');Ah.singlePart()}
      const key=fan?'wire-29/lift':'wire-8/lift';
      cablePick(key);
      for(let i=0;i<2&&!state().flags[key];i++)Ah.togglePart();
      if(!state().flags[key])throw Error('未拔出 '+key);
      Ah.select(null);
      if(!fan)deskBatch('out','battery');
    },fan);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.evaluate(fan=>{
      const {deskBatch,state}=mainLab;
      deskBatch(fan?'out':'back',fan?'bpframe':'battery');
      const s=state(),steps=s.batchMotion.log.steps;
      if(fan){
        const op=steps.find(o=>o.fanPlugs);
        if(!op||Object.keys(op.flags).length!==7||'wire-29/lift' in op.flags)
          throw Error('已拔下的 FAN1 仍计入分组拔头');
      }else{
        if(!s.flags['wire-8/lift']||steps.some(o=>!o.move&&(o.key==='wire-8/a'||o.key==='wire-8/clipA')))
          throw Error('图中误报接回手动松开的 08 号主板端');
        if(steps.some(o=>o.part==='wire-8'&&o.move)||!steps.some(o=>o.key==='wire-8/b'))
          throw Error('08 号应只接回子板端，线身始终留在机内');
      }
      frameTrace.seek(frameTrace.duration);
    },fan);
    await page.waitForFunction(()=>!mainLab.state().busy);
  }
});

for(const storage of ['direct','raid'])test(storage+' 支架无固定点时先布回数据线和主机端，任意一孔固定后再接背板端',async t=>{
  const page=await open(t,storage);
  await page.evaluate(async raid=>{
    const {Ah,deskBatch,deskSignature,jumpToStop,state,op,cablePick,fastSelect,frontFrameId:id,fanFrameId}=mainLab;
    const wires=raid?['wire-45','wire-44']:['wire-41','wire-45','wire-44'];
    const ends=[raid?'wire-45/liftB':'wire-41/liftB','wire-45/pull','wire-44/pull','wire-39/pull','wire-40/pull'];
    const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+op()?.key+' '+(state().blocked||''))};
    const bolt=n=>id+'/bolt'+n;
    function turn(n){
      const before=!!state().flags[bolt(n)];
      fastSelect(bolt(n));Ah.togglePart();Ah.select(null);
      check(!!state().flags[bolt(n)]!==before,'未转动支架螺钉 '+n);
    }
    function insert(key,allowed){
      cablePick(key);
      check(allowed?!state().blocked:state().blocked?.includes('支架'),'背板端固定条件错误 '+key);
      Ah.togglePart();Ah.select(null);
      check(!!state().flags[key]!==allowed,'背板端插入状态错误 '+key);
    }
    jumpToStop(1);deskBatch('out','bpframe');
    Ah.select(id);Ah.togglePart();Ah.select(null);
    check(!state().removed.has(id)&&[1,2,3,4,5,6].every(n=>state().flags[bolt(n)]),'未形成支架刚落位状态');
    for(const wire of wires){
      const parked=deskSignature(state());
      for(let i=0;i<2;i++){
        Ah.hitPiece(wire);
        check(state().selected===wire&&op()?.key===wire+'/carry'&&deskSignature(state())===parked,
          '点选线束时提前布线 '+wire);
      }
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const step=document.getElementById('work-step'),piece=document.getElementById('work-piece');
      check(step.checkVisibility({visibilityProperty:true})&&piece.checkVisibility({visibilityProperty:true})&&
        step.textContent.includes(wire.slice(5))&&
        piece.textContent==='接回 '+mainLab.cableByPart.get(wire)[0].name,'未指出布线时可接的主机端 '+wire);
      piece.click();Ah.select(null);
      const host=wire+(wire==='wire-41'?'/liftA':'/lift');
      check(!state().removed.has(wire)&&!state().flags[host],'未在主机端停稳 '+wire);
    }
    for(const flag of ends)insert(flag,false);
    for(const n of [2,5]){
      turn(n);
      for(const flag of ends)insert(flag,true);
      turn(n);
      for(const flag of ends){
        cablePick(flag);
        for(let i=0;i<2&&!state().flags[flag];i++)Ah.togglePart();
        check(state().flags[flag],'松开最后一颗螺钉后无法卸载 '+flag);
        Ah.select(null);insert(flag,false);
      }
    }
    deskBatch('back','fanframe');
    check(!state().removed.has(fanFrameId)&&[1,2].every(n=>state().flags[bolt(n)])&&
      [3,4,5,6].every(n=>!state().flags[bolt(n)]),'回架时应只补齐四个底脚固定点');
  },storage==='raid');
});

test('阵列卡的两个停放插头只让受阻的四条内存和四只机内风扇等待',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>{
    const {Ah,state,jumpToStop,cablePick,deskBatch}=mainLab;
    const left=['dimm-1','dimm-2','fan-3','fan-7'],right=['dimm-23','dimm-24','fan-2','fan-6'];
    function check(ids,port){
      for(const id of ids){
        Ah.select(id);
        const member=document.getElementById('work-member');
        if(port&&(!state().blocked?.includes(port)||member.hidden||!member.textContent.includes(port)))
          throw Error([id,state().blocked,member.textContent].join(' '));
        if(!port&&state().blocked)throw Error('无关位置被拦 '+id+' '+state().blocked);
        if(port){
          Ah.singlePart();
          if(state().removed.has(id))throw Error('穿过 '+port+' 移走了 '+id);
        }
        Ah.select(null);
      }
    }
    jumpToStop(3);
    check([...left,...right],'J18');
    check(['dimm-3','dimm-22','fan-1','fan-4','fan-5','fan-8']);
    Ah.select('dimm-1');document.getElementById('work-member').click();
    if(state().cableEnd!=='wire-45/park')throw Error('无法直接选择挡路的 J18');
    Ah.togglePart();Ah.select(null);check(left);check(right,'J17');
    cablePick('wire-44/park');Ah.togglePart();Ah.select(null);check(right);
    for(const id of [...left,...right]){
      Ah.select(id);Ah.singlePart();
      if(!state().removed.has(id))throw Error('让线后未能取下 '+id);
      Ah.select(id);Ah.singlePart();
      if(state().removed.has(id))throw Error('让线后未能装回 '+id);
    }
    deskBatch('out','fanframe');
    for(const id of ['wire-44','wire-45']){cablePick(id+'/park');Ah.togglePart();Ah.select(null)}
    if(!state().flags['wire-45/park'])throw Error('未能准备工作台拆架场景');
    check(['fan-2','fan-3','fan-6','fan-7']);
  });
});

test('整组风扇和内存往返时先逐只取回插头，移完再原样停放',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>mainLab.jumpToStop(3));
  await page.emulateMedia({reducedMotion:'no-preference'});
  for(const kind of ['fan','dimm'])for(const mode of ['out','back']){
    await page.evaluate(({mode,kind})=>{
      const {deskBatch,state,joints}=mainLab;
      deskBatch(mode,kind);
      const {steps,install,seek,duration,caption}=frameTrace;
      const order=install?steps.slice().reverse():steps;
      const path=order.filter(x=>['stow','unstow'].includes(x.stage)||x.stage===kind);
      const ids=path.map(x=>x.stage===kind?'*':x.peers[0].id.slice(-2)).join();
      if(!/^45,44,(?:\*,)+44,45$/.test(ids))throw Error(kind+' 顺序错误 '+ids);
      for(const step of path){
        const mid=(step.begin+step.finish)/2;
        seek(install?duration-mid:mid);
        if(step.stage===kind){
          for(const n of [44,45])if(joints.get('wire-'+n+'/park').t>.001)throw Error(kind+' 穿过 '+n+' 号线');
        }else if(!caption(step).includes(path.indexOf(step)<2?'取回':'理开'))throw Error('动作说明反向 '+caption(step));
      }
      seek(duration);
      for(const n of [44,45]){
        const key='wire-'+n+'/';
        if(!state().flags[key+'park']||state().flags[key+'pull']||state().flags[key+'liftB'])throw Error('改变了原先的插接状态');
      }
      if(state().removed.has(kind+'-1')===install)throw Error(kind+' 未完成 '+mode);
    },{mode,kind});
    await page.waitForFunction(()=>!mainLab.state().busy);
  }
});
