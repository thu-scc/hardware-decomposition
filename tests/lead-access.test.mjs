import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dir=mkdtempSync(join(tmpdir(),'racklab-lead-access-'));
let browser;
before(async()=>{
  cpSync(new URL('../dist/',import.meta.url),dir,{recursive:true});
  const assets=join(dir,'assets');
  const file=join(assets,readdirSync(assets).find(name=>/^app\..+\.js$/.test(name)));
  const source=readFileSync(file,'utf8');
  writeFileSync(file,source.replace('return {tick,restore};',`
    window.transfer={steps,duration,seek(ms){elapsed=ms;last=undefined;return tick()}};
    return {tick,restore};`).replace('function applyBatchAction(q,op,log){',
    'function applyBatchAction(q,op,log){window.batchStroke?.(q,op);').replace('  for(const setBand of wraps)setBand();',
    '  h.paths=lanes.map(l=>l.path);for(const setBand of wraps)setBand();').replace('  function W() {',`
    window.access={Ah,deskBatch,operationGraph,deskSignature,jumpToStop,cablePick,leadAccess,yAccess,procedures,withRaid,fastSelect,gpuBridges,
      checkStroke:(q,op)=>ov({...q,selected:op.part,step:null,busy:true,playing:op,patch:null,
        cableEnd:op.park?op.key:op.cableDirect?cableBySurface.get(op.key)?.flag:null,fastKey:null}),
      harness,lessons,parts:l.parts,prepare:s=>l.update(s,true),
      screen(key){
        if(P||re.busy)return;
        const {g,point}=targets.get(key),v=g.localToWorld(point.clone()).project(o);
        const x=(1+v.x)*_/2,y=(1-v.y)*m/2,b=e.getBoundingClientRect();
        if(p.pick(x,y,_,m)!==key.split('/')[0])return;
        if(key.includes('/bolt')&&p.surfaceKey()!==key)return;
        if(document.elementFromPoint(x+b.left,y+b.top)===e)return [x+b.left,y+b.top];
      },
      clearsTray:id=>new ln().setFromObject(l.parts.get(id),true).min.z>postZ+10.47,
      standby:(a,b,t=0)=>{
        const id='wire-43',part=l.parts.get(id);
        joints.get(id+'/lift').apply(a);flexStandby(b);
        part.position.y=t*183;harness[42].poseStandby(t);l.root.updateMatrixWorld(true);
        return ['clipA','clipB'].map(key=>joints.get(id+'/'+key).g.rotation.x);
      },
      batteryLift(){
        const cell=l.parts.get('battery-1'),pose={position:cell.position.clone(),rotation:{}};
        batteryPose(pose,.5,re,false);
        return cell.parent.localToWorld(pose.position);
      },
      carry:(id,t)=>{
        const h=harness[Number(id.slice(5))-1],p=l.parts.get(id);
        p.position.set(0,0,0);h.follow(t);moveFoldedLead(id,p.position,t);
        flexTail();l.root.updateMatrixWorld(true);
      },
      state:()=>re,op:()=>currentOp(re),settle:()=>{l.update({...re,table:false},true);p.update()},
      target:key=>{const {g,point}=targets.get(key);return g.localToWorld(point.clone())},
      surface:(x,z)=>p.hitLine(x,z,'wire-43')};
    function W() {`).replace('visibleBounds: id => s.get(id)',`
    hitLine:(x,z,id)=>{
      p.set(new I(x,250,z),new I(0,-1,0));p.near=0;p.far=500;
      surface=null;face=-1;
      for(let j=0;j<used;j++){
        const b=blocks[j];
        for(let k=b.start;k<b.end;k++){
          const part=c[k];
          if(part.id!==id)continue;
          _.length=0;hitMesh(part.mesh);
          for(const hit of _)if(hit.distance<p.far){p.far=hit.distance;surface=part.mesh;face=hit.faceIndex}
        }
      }
      return surfaceKey();
    },
    visibleBounds: id => s.get(id)`));
  browser=await chromium.launch({channel:'chrome'});
});
after(async()=>{await browser?.close();rmSync(dir,{recursive:true,force:true})});

async function open(t,storage){
  const page=await browser.newPage({offline:true,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
  await page.goto(pathToFileURL(join(dir,'index.html')).href+'?storage='+storage);
  await page.waitForFunction(()=>window.access);
  return page;
}

for(const storage of ['direct','raid'])test(storage+' 开盖后分别操作 MCIO 主板端和待机线子板端，不联动另一端',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,jumpToStop,cablePick,op,state,withRaid,settle,surface,target}=access;
    const check=(v,msg)=>{if(!v)throw Error(msg+' '+(state().blocked||''))};
    function press(key){
      check(op()?.key===key&&!state().blocked,'插头未就绪 '+key);
      Ah.togglePart();
    }
    jumpToStop(1);Ah.select(null);settle();
    for(const [x,z,mark] of [[1.54,-140.26,'grip'],[0,-147.5,'clipB'],[3.85,-147.5,'b'],[-57.7,-120.6,'a'],[-57.5,-114,'clipA']]){
      check(surface(x,z)==='wire-43/'+mark,'43 号线表面归属 '+mark+' / '+surface(x,z));
    }
    for(const n of [8,18,9,19,...(withRaid?[10,20]:[]),43]){
      const id='wire-'+n,standby=n===43,flag=id+(standby?'/pull':'/lift'),other=id+(standby?'/lift':'/pull');
      const shell=id+(standby?'/b':'/a'),clip=id+(standby?'/clipB':'/clipA');
      cablePick(flag);settle();
      const fixed=target(id+(standby?'/a':'/b'));
      press(clip);press(shell);settle();
      check(state().flags[flag]&&!state().flags[other]&&!state().flags[clip]&&state().removed.size===1,'误动另一端 '+id);
      check(target(id+(standby?'/a':'/b')).distanceTo(fixed)<.001,'另一端随插头移动 '+id);
      press(shell);
      check(!state().flags[flag]&&!state().cursor[id],'接回后残留 '+id);
      cablePick(other);check(state().blocked,'未保护卡下或子板端 '+id);
    }
  });
});

for(const storage of ['direct','raid'])test(storage+' 仅同侧上一层折返段移开后才能操作下一层，装回复核下层主板端',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,jumpToStop,cablePick,leadAccess,state}=access;
    const check=(v,msg)=>{if(!v)throw Error(msg+' '+(state().blocked||''))};
    jumpToStop(2);
    const baseline=state().removed.size;
    cablePick('wire-8/lift');Ah.togglePart();Ah.togglePart();
    cablePick('wire-8/pull');Ah.togglePart();Ah.togglePart();
    cablePick('wire-7/lift');check(state().blocked?.includes('08'),'仅断开 08 两端不等于移走 08');
    cablePick('wire-7/pull');check(!state().blocked,'子板端未被折返段遮挡');
    for(const start of [0,10]){
      for(let rank=8;rank>0;rank--){
        const n=start+rank,id='wire-'+n;
        if(rank<8)check(leadAccess(id,id+'/lift').above.join()==='wire-'+(n+1),'上层关联错误 '+id);
        Ah.select(id);Ah.singlePart();
        check(state().removed.has(id)&&state().removed.size===baseline+9-rank,'单根拆线影响其他层 '+id);
      }
      Ah.select('wire-'+(start+8));check(state().blocked,'不能先盖回最上层');
      for(let rank=1;rank<=8;rank++){
        const n=start+rank,id='wire-'+n;
        Ah.select(id);Ah.singlePart();
        check(!state().removed.has(id)&&!state().cursor[id]&&state().removed.size===baseline+8-rank,'单根回装未完成 '+id);
        if(rank!==1)continue;
        cablePick(id+'/lift');Ah.togglePart();Ah.togglePart();
        Ah.select('wire-'+(n+1));check(state().blocked?.includes('主板端'),'下层仍松开就允许叠放 '+id);
        cablePick(id+'/lift');Ah.togglePart();
      }
    }
  });
});

for(const storage of ['direct','raid'])test(storage+' Y 线只动所选 8 针分支，回装板卡前只接回即将被遮挡的插头',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,jumpToStop,cablePick,deskBatch,op,state,yAccess}=access;
    const check=(v,msg)=>{if(!v)throw Error(msg+' '+(state().blocked||''))};
    const unplug=flag=>{
      cablePick(flag);check(!state().blocked&&op()?.flags[flag.endsWith('B')?flag.replace('liftB','clipB'):flag.replace('lift','clipA')],'未选中分支 '+flag);
      Ah.togglePart();check(!state().blocked,'解锁后被阻挡 '+flag);
      Ah.togglePart();check(state().flags[flag],'未拔出 '+flag);
    };
    jumpToStop(1);
    cablePick('wire-27/liftB');check(state().blocked?.includes('H100'),'在位卡仍挡住供电插头');
    jumpToStop(2);
    const baseline=state().removed.size;
    for(let n=21;n<=28;n++){
      const id='wire-'+n,{card}=yAccess(id,id+'/lift');
      for(const suffix of ['liftB','lift']){
        const flag=id+'/'+suffix,other=id+(suffix==='lift'?'/liftB':'/lift');
        unplug(flag);
        check(!state().flags[other]&&state().flags[card+'/plug']&&state().removed.size===baseline,'误动另一支或卡端 '+flag);
        Ah.togglePart();check(!state().flags[flag]&&!state().removed.has('daughter-1'),'主板端未能独立接回 '+flag);
      }
    }
    unplug('wire-27/lift');unplug('wire-27/liftB');cablePick(null);
    check(op()?.move===1&&state().blocked?.includes('子板'),'整线仍须越过子板前缘');
    jumpToStop(2);unplug('wire-27/liftB');
    Ah.select('gpu-7');Ah.singlePart();
    check(!state().removed.has('gpu-7')&&state().flags['wire-27/liftB'],'另一条通路仍可接线');
    Ah.select('gpu-6');Ah.singlePart();
    check(state().removed.has('gpu-6')&&state().flags['wire-27/liftB'],'未保护最后一条插头通路');
    jumpToStop(2);unplug('wire-27/liftB');unplug('wire-25/lift');
    deskBatch('back','gpu');
    check(!state().flags['wire-27/liftB']&&!state().cursor['wire-27'],'装卡后遗留卡下插头');
    check(state().flags['wire-25/lift']&&state().cursor['wire-25'],'装卡误接了仍可触及的手动插头');
    cablePick('wire-25/lift');check(!state().blocked,'卡间通路被错误封锁');Ah.togglePart();
    check(!state().cursor['wire-25'],'手动接回游标残留');
  });
});

for(const storage of ['direct','raid'])test(storage+' 子板螺钉按对应卡位独立拆回，锁柄与整板另受保护',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,jumpToStop,gpuBridges,fastSelect,state,op,deskBatch}=access;
    const board='daughter-1',key=n=>board+'/bolt'+n,check=(ok,msg)=>{if(!ok)throw Error(msg+' '+(state().blocked||''))};
    const pick=n=>document.querySelector('#fast-pick-'+n);
    function open(slot){
      for(const id of ['brace-1',...gpuBridges(slot),'gpu-'+slot]){
        Ah.select(id);Ah.singlePart();
        check(state().removed.has(id),'未移开 '+id);
      }
    }
    for(const [i,slot] of [4,6,1,8].entries()){
      const n=i+1,gpu='gpu-'+slot;
      jumpToStop(1);fastSelect(key(n));
      check(state().blocked?.includes('H100 '+slot)&&pick(n).disabled,'在位卡未遮挡 '+n);
      open(slot);
      Ah.select(board);
      check(!state().blocked&&op().key===key(n),'未选择可达螺钉 '+n);
      for(let j=1;j<=4;j++)check(pick(j).disabled===(n!==j),'错误关联其他卡位 '+j);
      pick(n).click();document.querySelector('#fast-turn').click();
      check(state().flags[key(n)]&&state().cursor[board]===1&&!state().flags[board+'/lock'],'未单独卸下 '+n);
      check(!pick(n).disabled,'下颗受阻时无法回到刚卸下的螺钉 '+n);
      Ah.select(gpu);Ah.singlePart();
      check(state().removed.has(gpu),'未装回螺钉就封住孔位 '+n);
      Ah.select('gpu-2');check(!state().blocked,'中央锁仍固定时不应锁住其他卡的操作');
      Ah.select(board);pick(n).click();document.querySelector('#fast-turn').click();
      check(!state().cursor[board]&&!state().flags[key(n)],'锁回后子板仍处于松动状态 '+n);
      Ah.select(gpu);Ah.singlePart();
      check(!state().removed.has(gpu),'锁回螺钉后仍无法插入 '+gpu);
    }
    jumpToStop(2);
    for(const n of [3,4,2,1]){fastSelect(key(n));Ah.togglePart()}
    check(op().key===board+'/lock'&&state().blocked&&!state().flags[board+'/prelift'],'线束未断就可以移板');
    deskBatch('back','gpu');
    check(!state().cursor[board]&&[1,2,3,4].every(n=>!state().flags[key(n)]),'装卡时遗漏部分螺钉');
    jumpToStop(1);open(8);fastSelect(key(4));Ah.togglePart();
    deskBatch('back','daughter');
    check(!state().cursor[board]&&!state().flags[key(4)]&&state().removed.has('gpu-8'),'反向操作扩大为整组回装');
  });
});

test('单独取回 25 号线后指定合盖，应接好仍可从卡间触及的 8 针分支',async t=>{
  const page=await open(t,'direct');
  await page.evaluate(()=>{
    const {Ah,jumpToStop,cablePick,state,deskBatch}=access;
    jumpToStop(4);cablePick('gpu-5/plug');Ah.togglePart();
    if(!state().flags['wire-25/lift']||state().removed.has('wire-25'))throw Error('未进入单线复位中间状态');
    deskBatch('back','cover');
    if(state().removed.has('cover-1')||state().flags['wire-25/lift']||state().flags['wire-25/liftB']||state().cursor['wire-25'])
      throw Error('上盖复位后仍有松动的 Y 线分支');
  });
});

for(const storage of ['direct','raid'])test(storage+' 19 号整线等后置转接板入座，COM 和 VGA 无需先接回',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,op,state,leadAccess}=access,id='wire-19',riser='riser-1';
    const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+op()?.key+' '+(state().blocked||''))};
    Ah.training(true,'riser','back');Ah.training(false);
    const inspect=()=>{
      Ah.select(id);
      check(state().blocked?.includes('JSLOT1')&&leadAccess(id,op()).crossing===riser,'未入座就允许布线');
      Ah.singlePart();check(state().removed.has(id),'整件按钮把 19 号线放到了空插槽上');
    };
    inspect();
    Ah.select(riser);
    for(let n=0;n<9&&!state().flags[riser+'/seat'];n++)Ah.togglePart();
    check(state().removed.has(riser)&&state().flags[riser+'/seat'],'未到对准槽口的临时状态');
    inspect();
    Ah.select(riser);Ah.togglePart();
    check(!state().removed.has(riser)&&state().flags[riser+'/com']&&state().flags[riser+'/vga'],'转接板未实际入座');
    Ah.select(id);
    check(!state().blocked,'已入座仍需先处理无关短线');
    Ah.singlePart();
    check(!state().removed.has(id)&&!state().cursor[id]&&state().flags[riser+'/com']&&state().flags[riser+'/vga'],'布线时联动了其他插头');
  });
});

for(const storage of ['direct','raid'])test(storage+' 桌面 H100 保护盖独立于主板、子板、横梁和 01 号线',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,op,state,deskBatch}=access;
    const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+op()?.key+' '+(state().blocked||''))};
    function choose(code){
      const button=document.querySelector('#work-choices [data-part-choice="'+code+'"]');
      check(button,'未提供 '+code);
      button.click();
    }
    function prepare(gpu){
      Ah.select('gpu-'+gpu);
      check(op()?.key==='gpu-'+gpu+'/fingers'&&!state().flags['gpu-'+gpu+'/blankA']&&!state().flags['gpu-'+gpu+'/blankB'],
        '取卡后自动加装了挡板或保护盖');
      choose('plates-on');choose('caps-on');
    }
    for(const [task,steps,gpu] of [['battery',0,1],['battery',10,1],['wiring',0,4]]){
      Ah.reset();Ah.training(true,task,'back');
      for(let i=0;i<steps;i++)Ah.togglePart();
      Ah.training(false);prepare(gpu);
      const removed=[...state().removed].sort().join(),flags={...state().flags};
      for(let i=0;i<3;i++){
        const key=op().key;
        check(!state().blocked&&/\/cap[12]$/.test(key)&&state().flags[key],'之前置条件拦截了桌面盖片');
        Ah.togglePart();check(!state().flags[key],'没有取下选中的盖片');
        flags[key]=0;
      }
      check([...state().removed].sort().join()===removed&&Object.keys(flags).every(k=>state().flags[k]===flags[k]),'盖片操作改变了机箱内的其他状态');
      for(const suffix of ['blankBoltB','blankB','blankBoltA','blankA','fingers']){
        check(op().key==='gpu-'+gpu+'/'+suffix&&!state().blocked,'提前拦住空挡板或桌面金手指');
        Ah.togglePart();
      }
      check(op().key==='gpu-'+gpu+'/seat'&&state().blocked,'直接越过缺失卡座或未接的卡下线束');
      Ah.togglePart();check(!state().flags[op().key]&&state().removed.has('gpu-'+gpu),'受阻仍可把卡放入空机箱');
      Ah.reset();Ah.training(true,task,'back');
      for(let i=0;i<steps;i++)Ah.togglePart();
      Ah.training(false);prepare(gpu);Ah.singlePart();Ah.select('gpu-'+gpu);
      check(state().removed.has('gpu-'+gpu)&&state().flags[op().key]&&/\/cap[12]$/.test(op().key)
        &&['A','B'].every(k=>state().flags['gpu-'+gpu+'/blank'+k]),'无法入槽时整件操作不应先拆下盖片或挡板');
      choose('caps-off');choose('plates-off');Ah.togglePart();
      check(op().key==='gpu-'+gpu+'/seat'&&state().blocked&&!state().flags[op().key],'手动操作应停在入槽之前');
    }
    Ah.reset();deskBatch('out','all');prepare(1);
    check(!state().blocked&&state().removed.has('main-1'),'主板在桌面时仍不能取盖');
    Ah.singlePart();
    check([1,2,3].every(n=>state().flags['bridge-'+n+'/cap1'])&&state().removed.has('gpu-1')&&state().removed.has('main-1'),'主板缺席时整件操作仍拆了盖片');
    Ah.select('gpu-1');choose('caps-off');choose('plates-off');Ah.togglePart();
    check(op().key==='gpu-1/seat'&&state().blocked&&!state().flags['gpu-1/blankA']&&!state().flags['gpu-1/blankB'],
      '后窗挡板被缺席的主板拦截或放行了无插槽的 H100');
    deskBatch('out','gpu');
    Ah.select('gpu-1');
    const plates=on=>['A','B'].every(side=>!!state().flags['gpu-1/blank'+side]===on);
    const caps=on=>[1,2,3].every(n=>!!state().flags['bridge-'+n+'/cap1']===on);
    check(plates(false)&&caps(false)&&state().removed.has('main-1'),'重复取卡自动安装了附件');
    choose('caps-on');check(caps(true)&&plates(false),'盖片操作带动了挡板');
    choose('plates-on');check(caps(true)&&plates(true),'未独立安装后窗挡板');
    choose('caps-off');check(caps(false)&&plates(true),'卸盖时改变了挡板');
    choose('plates-off');check(plates(false)&&caps(false)&&state().removed.has('gpu-1'),'卸挡板时移动了卡');
  });
});

test('折返排线先让出叠层再升高，留位卡、两只 8 针插头和余线均有保护',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>{
    const {Ah,jumpToStop,carry,harness,parts,state,prepare,target,cablePick,gpuBridges}=access;
    const check=(ok,msg)=>{if(!ok)throw Error(msg)};
    jumpToStop(2);Ah.select(null);
    const flags={...state().flags},removed=new Set(state().removed);
    const length=paths=>paths.reduce((sum,path)=>sum+path.reduce((v,p,k)=>v+(k?p.distanceTo(path[k-1]):0),0),0);
    for(const n of [18,17,16,15,8,7,6,5,4]){
      const id='wire-'+n;
      flags[id+'/lift']=flags[id+'/pull']=1;
      prepare({...state(),removed,flags,table:false});
      const y=harness.slice(20,28).map(h=>({h,length:length(h.paths),sockets:h.paths.map(line=>line[0].clone())}));
      const m=parts.get(id),near=target(id+'/a'),far=target(id+'/b');
      carry(id,.31);
      if(n%2===0){
        const a=target(id+'/a'),b=target(id+'/b');
        check(Math.abs(a.x-near.x)<10&&b.x-far.x>20,'两端刚性平移越过主板插座 '+id);
        check(Math.abs(m.position.y)<.01,'未腾出上层就开始提线 '+id);
      }
      for(const {h,length:home,sockets} of y){
        check(h.paths.every((line,k)=>line[0].distanceTo(sockets[k])<.001),h.id+' 主板端随排线移动');
        check(Math.abs(length(h.paths)/home-1)<.002,h.id+' 让位时拉长线身');
      }
      if(n===15||n===17){
        // With the preceding card still in its slot the left lip of the
        // return must clear its forward corner throughout the vertical lift.
        const limit=n===15?114.8:155.2;
        for(const t of [.4,.43,.46,.49,.52,.56,.6,.65,.7]){
          carry(id,t);
          const q=near.clone();
          m.traverseVisible(mesh=>{
            const p=mesh.geometry?.attributes.position;
            if(!p)return;
            for(let i=0;i<p.count;i+=4){
              q.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);
              if(q.z< -111||q.z> -96||q.y<65.6||q.y>154)continue;
              check(q.x>limit,id+' 进入相邻卡位 '+q.toArray());
            }
          });
        }
      }
      carry(id,1);check(Math.abs(m.position.y-183)<.01,'未移到机箱上方');
      carry(id,0);
      check(target(id+'/a').distanceTo(near)<.001&&target(id+'/b').distanceTo(far)<.001,'反向运动后两端未回到原位 '+id);
      for(const {h,length:home} of y)check(Math.abs(length(h.paths)-home)<.001,'撤销后未恢复余线 '+h.id);
      removed.add(id);
    }
    // One slot clear is sufficient for 18. The adjacent 27 harness still
    // has all three ends connected, so it can yield only along its slack.
    jumpToStop(1);
    for(const id of ['brace-1',...gpuBridges(8),'gpu-8']){Ah.select(id);Ah.singlePart()}
    for(const end of ['lift','pull']){cablePick('wire-18/'+end);Ah.togglePart();Ah.togglePart()}
    check(state().flags['wire-18/lift']&&state().flags['wire-18/pull']&&!state().flags['gpu-7/plug'],'未保留相邻显卡');
    prepare({...state(),table:false});
    const y7=harness[26],home=length(y7.paths),end=target('gpu-7/plug');
    carry('wire-18',.31);
    check(Math.abs(length(y7.paths)/home-1)<.002,'18 号线拉长了相邻的 27 号供电线');
    check(target('gpu-7/plug').distanceTo(end)<.001,'18 号线牵动了相邻显卡插头');
    carry('wire-18',0);
  });
});

for(const storage of ['direct','raid'])test(storage+' 横梁只需板卡入座且挡板锁紧，独立断开的卡端供电留待原任务',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,jumpToStop,state,op,fastSelect}=access;
    const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+op()?.key+' '+(state().blocked||''))};
    const cards=Array.from({length:8},(_,i)=>'gpu-'+(i+1));
    const unplug=()=>{
      for(const card of cards){
        Ah.select(card);
        for(const key of ['clip','plug']){
          check(!state().blocked&&op()?.key===card+'/'+key,'未露出供电端 '+card);
          Ah.togglePart();
        }
      }
    };
    const returned=()=>check([...state().removed].join()==='cover-1'&&cards.every(id=>state().flags[id+'/plug']),'误动卡端或自动合盖');
    jumpToStop(1);unplug();Ah.select('brace-1');Ah.singlePart();Ah.select('brace-1');
    check(state().removed.has('brace-1')&&!state().blocked,'放回横梁要求先接辅助供电');
    Ah.singlePart();returned();
    for(const kind of ['bridge','brace','main','daughter']){
      deskBatch('out',kind);check(state().removed.has(kind+'-1'),'未移开 '+kind);
      deskBatch('back',kind);returned();
    }
    deskBatch('out','brace');deskBatch('out','bridge');
    Ah.select('gpu-1');fastSelect('gpu-1/bolt1');Ah.togglePart();
    check(state().flags['gpu-1/bolt1'],'未松开挡板');
    Ah.select('brace-1');check(state().blocked?.includes('挡板'),'挡板未锁即放回横梁');

    jumpToStop(0);deskBatch('out','brace');unplug();deskBatch('back','brace');returned();
    deskBatch('back','cover');
    check(!state().removed.size&&!state().autoParts.size&&cards.every(id=>!state().flags[id+'/plug']),'明确请求合盖后仍有松动插头');
  });
});

for(const storage of ['direct','raid'])test(storage+' 明确归还上盖时，先接回 39、40 号供电线的每个松头',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,state,jumpToStop,deskBatch,deskSignature,cablePick,checkStroke}=access;
    const ends=['wire-39/lift','wire-39/pull','wire-40/lift','wire-40/pull'];
    jumpToStop(0);const home=deskSignature(state());
    for(let mask=1;mask<16;mask++){
      jumpToStop(1);
      const free=ends.filter((flag,i)=>mask&(1<<i));
      for(const flag of free){
        cablePick(flag);Ah.togglePart();Ah.togglePart();Ah.select(null);
        if(!state().flags[flag])throw Error('未拔出 '+flag);
      }
      let closed=false;
      const seen=[];
      window.batchStroke=(q,op)=>{
        if(op.key==='lid/home'){
          const why=checkStroke(q,op);if(why)throw Error(why);
          closed=true;
        }
        for(const flag of ends)if(op.flags[flag]===0){
          if(closed||!free.includes(flag)||seen.includes(flag))throw Error('多余或迟到的接线 '+flag);
          seen.push(flag);
        }
      };
      deskBatch('back','cover');delete window.batchStroke;
      if(!closed||seen.length!==free.length||deskSignature(state())!==home)throw Error('上盖归还不完整 '+mask);
    }
  });
});

for(const storage of ['direct','raid'])test(storage+' 多条独立松开的插头在相关分组往返后保留，主板复位不遗留借用件',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,jumpToStop,cablePick,state,op}=access;
    const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+op()?.key+' '+(state().blocked||''))};
    const flags=()=>Object.keys(state().flags).filter(key=>state().flags[key]).sort().join(',');
    const loose=['wire-8/lift','wire-18/lift','wire-43/pull','wire-9/lift','wire-25/lift',
      'wire-39/lift','wire-40/pull','sink-1/plug','riser-1/plug1','nic-1/plug','ocp-1/plug2','inlet-1/plug'];
    jumpToStop(1);
    for(const flag of loose){
      cablePick(flag);
      for(let i=0;i<3&&!state().flags[flag];i++){
        check(!state().blocked,'无法断开 '+flag);
        Ah.togglePart();
      }
      check(state().flags[flag],'未断开 '+flag);
    }
    Ah.select(null);
    const before=flags();
    for(const kind of ['main','bpframe','daughter','battery','fanframe','brace']){
      deskBatch('out',kind);check(state().removed.has(kind+'-1'),'未拆下 '+kind);
      deskBatch('back',kind);
      check([...state().removed].join()==='cover-1',kind+' 遗留 '+[...state().removed]);
      check(flags()===before,kind+' 插头状态改变 '+flags());
      check(!state().autoParts.size&&!state().openPorts.size,kind+' 残留自动装回任务');
    }
    for(const flag of loose){
      cablePick(flag);check(!state().blocked,'不能原路复位 '+flag);
      Ah.togglePart();check(!state().flags[flag],'接回失败 '+flag);
    }
    deskBatch('back','all');check(!state().removed.size&&!state().autoParts.size,'未全部还原');
  });
});

test('S8 留在桌面时，支架和横梁往返只恢复 44、45 号背板端',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>{
    const {deskBatch,jumpToStop,state}=access;
    for(const stop of [1,3]){
      jumpToStop(stop);
      if(stop===1)deskBatch('out','raid');else deskBatch('back','gpu');
      deskBatch('out','bpframe');
      if(stop===1)deskBatch('back','bpframe');
      else {deskBatch('back','fanframe');deskBatch('back','brace')}
      const s=state();
      if(!s.removed.has('raid-1')||s.removed.has('fanframe-1'))throw Error('误装 S8 或未复位风扇架');
      for(const id of ['wire-44','wire-45'])if(s.removed.has(id)||!s.flags[id+'/lift']||s.flags[id+'/pull']||s.flags[id+'/liftB'])
        throw Error('将 '+id+' 接到缺席的卡上或未接回背板端');
      deskBatch('back','all');
      if(state().removed.size||state().autoParts.size||state().openPorts.size)throw Error('未能完全恢复');
    }
  });
});

for(const storage of ['direct','raid'])test(storage+' 已移走板卡或子板时，其他分组往返保留卡端、底面线和原停放位置',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,jumpToStop,deskSignature,deskBatch,cablePick,withRaid,state}=access;
    function roundtrip(kind){
      const before=deskSignature(state());
      deskBatch('out',kind);
      if(!state().removed.has(kind+'-1'))throw Error('未拆下 '+kind);
      deskBatch('back',kind);
      if(before!==deskSignature(state())||state().autoParts.size||state().openPorts.size)
        throw Error(kind+' 错误恢复了先前停放或拔下的接头，或遗留借用件');
    }
    jumpToStop(2);
    for(const k of ['main','battery','riser'])roundtrip(k);
    jumpToStop(3);
    for(const k of ['main','fanframe','bpframe'])roundtrip(k);
    if(withRaid){
      cablePick('wire-45/park');Ah.togglePart();Ah.select(null);
      if(!state().flags['wire-44/park']||state().flags['wire-45/park'])throw Error('未单独取回 J18');
      roundtrip('fanframe');
    }
  });
});

for(const storage of ['direct','raid'])test(storage+' 桌面取回单根线束后点右侧端口，只接回指定分支',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {jumpToStop,deskBatch}=access;
    jumpToStop(1);deskBatch('out','wire');
  });
  // Route the lower loom before seating the overlying 39B.
  for(const [id,end] of [['wire-25','liftB'],['wire-27','lift'],['wire-40','lift'],['wire-39','pull']]){
    const before=await page.evaluate(id=>{
      const {state,Ah,op}=access;
      const s=state();
      if(!s.removed.has(id))throw Error('不在工作台上 '+id);
      Ah.hitPiece(id);
      if(state().blocked||op()?.move!==-1)throw Error(state().blocked||'没有取回动作 '+id);
      Ah.togglePart();
      if(state().removed.has(id)||s.removed.size!==state().removed.size+1)throw Error('取回件数不对 '+id);
      return {flags:s.flags,cursor:s.cursor,removed:[...s.removed].filter(x=>x!==id).sort()};
    },id);
    await page.locator('#end-'+id+'-'+end).click({timeout:3000});
    await page.locator('#toggle').press('Enter',{timeout:3000});
    const after=await page.evaluate(()=>{
      const s=access.state();
      return {flags:s.flags,cursor:s.cursor,removed:[...s.removed].sort()};
    });
    const key=id+'/'+end;
    assert.equal(before.flags[key],1,key);
    assert.equal(after.flags[key],0,key);
    before.flags[key]=0;
    assert.deepEqual(after.flags,before.flags,key);
    assert.deepEqual(after.removed,before.removed,key);
    delete before.cursor[id];delete after.cursor[id];
    assert.deepEqual(after.cursor,before.cursor,key);
  }
});

for(const storage of ['direct','raid'])test(storage+' 批量任务先松开手按锁片，借用线束不会变成手动留桌件',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,jumpToStop,deskBatch,cablePick,state,deskSignature}=access;
    for(const flag of ['wire-8/lift','wire-25/lift','wire-39/lift','gpu-1/plug','wire-43/pull']){
      jumpToStop(1);
      const before=deskSignature(state());
      cablePick(flag);
      if(state().blocked)throw Error(state().blocked);
      const key=access.op().key;
      Ah.togglePart();
      if(!state().flags[key]||state().flags[flag])throw Error('未停在锁片 '+flag);
      deskBatch('out','main');deskBatch('back','main');
      if(before!==deskSignature(state())||state().autoParts.size||state().openPorts.size)
        throw Error('未松手或遗漏了借用件 '+flag+' / '+[...state().removed]);
    }
  });
});

test('预备回装的 GPU 和转接板留在垫上，其他组的拆卸不碰保护盖和支架',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>{
    const {Ah,jumpToStop,deskBatch,state,deskSignature}=access;
    for(const [stop,id,kind,steps] of [[3,'gpu-1','battery',1],[4,'riser-1','main',2],[4,'drive-21','main',3]]){
      jumpToStop(stop);Ah.select(id);
      if(id==='gpu-1')document.querySelector('#work-choices [data-part-choice="caps-on"]').click();
      for(let i=0;i<steps;i++){
        if(state().blocked)throw Error(state().blocked);
        Ah.togglePart();
      }
      if(id==='gpu-1'&&(state().flags['bridge-1/cap1']||!state().flags['bridge-2/cap1']||!state().flags['bridge-3/cap1']))
        throw Error('未保留部分拆盖的 GPU');
      Ah.select(null);
      const before=deskSignature(state());
      const cursor=state().cursor[id];
      deskBatch('out',kind);
      if(!state().removed.has(kind+'-1')||state().cursor[id]!==cursor)throw Error('预备件被动过 '+id);
      deskBatch('back',kind);
      if(before!==deskSignature(state()))throw Error('预备动作未保留 '+id);
    }
  });
});

for(const storage of ['direct','raid'])test(storage+' 批量换向不重复拆装未动件，各中间步骤遵守单件手位',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,jumpToStop,state,checkStroke}=access;
    const strokes=[];
    function batch(mode,kind){
      strokes.length=0;
      window.batchStroke=(q,op)=>{
        if(!op.move&&!Object.keys(op.flags).some(k=>(q.flags[k]||0)!==op.flags[k]))return;
        strokes.push(op.key);
        const issue=checkStroke(q,op);
        if(issue)throw Error(mode+' '+kind+' '+op.key+' '+issue);
      };
      try{deskBatch(mode,kind)}finally{delete window.batchStroke}
    }
    jumpToStop(1);
    for(const id of ['bridge-9','fan-2']){
      Ah.select(id);Ah.togglePart();
      if(state().cursor[id]!==1)throw Error('未停在握持步骤 '+id);
    }
    Ah.select('cover-1');Ah.singlePart();
    if(state().removed.size)throw Error('机械状态正常却不能合盖');
    batch('back','all');
    if(strokes.length||state().cursor['bridge-9']||state().cursor['fan-2'])throw Error('合盖后重复拆装 '+strokes);
    batch('out','wire');
    if(!strokes.includes('sink-1/plug'))throw Error('散热器主板端未释放');
    batch('back','wire');
    jumpToStop(2);
    batch('out','main');batch('back','main');
    Ah.select('gpu-7');Ah.singlePart();
    if(state().removed.has('gpu-7')||!state().flags['gpu-7/bolt1'])throw Error('未停在等待另一张卡和桥片');
    batch('out','wire');
    if(!strokes.includes('gpu-7/body'))throw Error('未取回已入槽的 GPU');
    batch('back','all');
  });
});

for(const storage of ['direct','raid'])test(storage+' 交叉分组只转交暂时无插座的线端，归还后保留原先的手动方向',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,deskSignature,jumpToStop,withRaid,state,cablePick}=access;
    const run=(first,second,loose=[],pending=[])=>{
      jumpToStop(1);
      for(const flag of loose){
        cablePick(flag);
        for(let n=0;n<2&&!state().flags[flag];n++){
          if(state().blocked)throw Error(state().blocked);
          Ah.togglePart();
        }
        if(!state().flags[flag])throw Error('未拔出 '+flag);
      }
      Ah.select(null);
      const original=deskSignature(state());
      deskBatch('out',first);deskBatch('out',second);
      deskBatch('back',first);
      for(const flag of pending){
        const id=flag.split('/')[0],s=state();
        if(s.removed.has(id)||!s.flags[flag]||!s.autoParts.has(flag))
          throw Error('未留下待接端口 '+flag);
      }
      deskBatch('back',second);
      if(deskSignature(state())!==original||state().autoParts.size||state().openPorts.size)
        throw Error(first+' → '+second+' 往返后位置或操作方向有变化 '+loose);
    };
    run('main','cage',[],['wire-39/pull','wire-40/pull']);
    run('main','cage',['wire-40/pull'],['wire-39/pull']);
    run('battery','cage',['wire-39/lift']);
    run('daughter','battery',['wire-25/lift']);
    run('brace','bridge',['gpu-1/plug']);
    run('brace','gpu',['wire-25/lift']);
    if(withRaid)run('cage','raid',[],['wire-44/lift','wire-45/lift']);
  });
});

test('卡已入槽但 S8 螺钉松开时只回背板端，锁紧时不拔卡、不重接背板',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>{
    const {Ah,jumpToStop,deskBatch,state,checkStroke}=access;
    jumpToStop(1);deskBatch('out','cage');Ah.select('raid-1');Ah.togglePart();
    if(!state().flags['raid-1/bolt'])throw Error('未松开 S8 螺钉');
    const work=[];
    window.batchStroke=(q,op)=>{
      if(!op.move&&!Object.keys(op.flags).some(k=>(q.flags[k]||0)!==op.flags[k]))return;
      const issue=checkStroke(q,op);
      if(issue)throw Error(op.key+' '+issue);
      if(/^(raid-1|wire-44|wire-45)$/.test(op.part))work.push(op.key);
    };
    deskBatch('back','cage');
    for(const id of ['wire-44','wire-45']){
      const s=state();
      if(s.removed.has(id)||!s.flags[id+'/lift']||s.flags[id+'/pull']||s.flags[id+'/liftB'])throw Error('接错端 '+id);
    }
    work.length=0;
    deskBatch('back','raid');
    if(work[0]!=='raid-1/hole'||work.length!==3||!work.includes('wire-44/a')||!work.includes('wire-45/a'))
      throw Error('锁紧时多动或少动了部件 '+work);
    if(state().flags['raid-1/bolt']||state().flags['wire-44/lift']||state().flags['wire-45/lift'])throw Error('卡未锁紧或插头仍然松开');
  });
});

for(const storage of ['direct','raid'])test(storage+' 先接 Y 线的第一分支，再按整件装回，仅在挡板锁紧后接卡端',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,jumpToStop,deskBatch,cablePick,state,checkStroke}=access;
    jumpToStop(5);deskBatch('back','main');
    Ah.select('wire-25');Ah.togglePart();cablePick('wire-25/lift');Ah.togglePart();
    if(state().flags['wire-25/lift']||!state().flags['wire-25/liftB'])throw Error('未单接第一分支');
    Ah.select('wire-25');Ah.singlePart();
    if(state().flags['wire-25/liftB']||!state().flags['gpu-5/plug'])throw Error('第二分支或供电端错误');
    let count=0;
    window.batchStroke=(q,op)=>{
      if(!op.move&&!Object.keys(op.flags).some(k=>(q.flags[k]||0)!==op.flags[k]))return;
      if(op.key==='gpu-5/plug')count++;
      const issue=checkStroke(q,op);
      if(issue)throw Error(op.key+' '+issue);
    };
    deskBatch('back','all');
    if(count!==1||state().removed.size||state().flags['gpu-5/plug'])throw Error('未完成唯一一次接回');
  });
});

for(const storage of ['direct','raid'])test(storage+' 反向复位未离座件，只收紧松动处，不编排先拆出再装回',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,jumpToStop,deskBatch,deskSignature,state,checkStroke}=access;
    for(const [stop,id,n] of [[0,'cover-1',1],[1,'brace-1',2],[1,'sink-1',2],[1,'dimm-1',2],
      [1,'drive-1',2],[1,'psu-1',2],[3,'battery-1',1]]){
      jumpToStop(stop);
      const before=deskSignature(state());
      Ah.select(id);
      for(let i=0;i<n;i++){
        if(state().blocked)throw Error(id+' '+state().blocked);
        Ah.togglePart();
      }
      if(!state().cursor[id]||state().removed.has(id))throw Error('未能停在离座前 '+id);
      window.batchStroke=(q,op)=>{
        if(op.move)throw Error('不应转移 '+id+' / '+op.key);
        const issue=checkStroke(q,op);
        if(issue)throw Error('步骤不允许 '+op.key+' '+issue);
      };
      try{deskBatch('back',id.split('-')[0])}finally{delete window.batchStroke}
      if(deskSignature(state())!==before)throw Error('复位后状态不符 '+id);
    }
  });
});

for(const storage of ['direct','raid'])test(storage+' 侧孔在位维修不扣留整套前舱，只有六孔全空时才补一个抗推固定点',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,deskSignature,jumpToStop,fastSelect,state,checkStroke}=access;
    const frame='bpframe-1',fan='fanframe-1',key=i=>frame+'/bolt'+i;
    const check=(ok,label)=>{if(!ok)throw Error(label+' '+(state().blocked??''))};
    const turn=i=>{
      fastSelect(key(i));Ah.togglePart();
      check(state().flags[key(i)],'无法松开背板支架螺钉 '+i);
    };
    window.batchStroke=(q,op)=>{
      if(op.move||Object.keys(op.flags).some(k=>(q.flags[k]||0)!==op.flags[k]))
        check(!checkStroke(q,op),'越过手动依赖 '+op.key+' '+checkStroke(q,op));
    };
    jumpToStop(1);turn(1);
    const start=deskSignature(state());
    deskBatch('out','main');deskBatch('back','main');
    check(start===deskSignature(state()),'松一颗侧孔螺钉导致风扇架或数据线未归位');
    jumpToStop(3);
    for(const n of [5,7]){
      const k='main-1/bolt'+n;
      fastSelect(k);Ah.togglePart();check(state().flags[k],'无法松开主板孔 '+n);
    }
    const board=deskSignature(state());
    deskBatch('out','backplane');deskBatch('back','backplane');
    check(board===deskSignature(state()),'松开的主板内孔不应扣留前舱线缆或风扇架');
    for(const kind of ['drive','main']){
      jumpToStop(1);Ah.select(fan);Ah.singlePart();
      for(const i of [1,3,6,5,4,2])turn(i);
      deskBatch('out',kind);deskBatch('back',kind);
      check(state().removed.size===2&&state().removed.has(fan)&&state().removed.has('cover-1'),'误留或擅自归还其他件');
      check(state().cursor[frame]===5&&[1,2,3,4,5,6].filter(i=>state().flags[key(i)]).length===5,'推盘或插头前应只补一颗固定螺钉');
    }
  });
});

for(const storage of ['direct','raid'])test(storage+' 42 号 JP1 受风扇架覆盖，JF1 和整条线各有独立的通路',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,jumpToStop,cablePick,state,op,withRaid,operationGraph}=access;
    const id='wire-42',fan='fanframe-1',a=id+'/lift',b=id+'/pull';
    const check=(ok,label)=>{if(!ok)throw Error(label+' '+op()?.key+' '+(state().blocked??''))};
    for(const install of [false,true]){
      const graph=operationGraph(install);
      const [start,end]=(install?[id,fan]:[fan,id]).map(k=>graph.owners.get(k).find(n=>n.op.move));
      const seen=new Set([start]);for(const n of seen)for(const m of n.next)seen.add(m);
      check(seen.has(end),'操作图缺少取线通道');
      const frame=install?end:start,drop=install?start:end;
      const data=graph.owners.get(withRaid?'wire-44':'wire-41').find(n=>n.op.move);
      for(const n of graph.owners.get(id)){
        const deps=install?n.next:n.prev;
        check(deps.has(frame)===(n.op.key===id+'/b'),'JP1 应与风扇架取放单独相连');
        check(deps.has(data)===(withRaid?n===drop:n.op.key===id+'/a'),'整束或 JF1 的前置错误');
      }
    }
    jumpToStop(1);cablePick(b);
    check(state().blocked?.includes('风扇架'),'风扇架仍挡住 JP1');
    Ah.togglePart();check(!state().flags[b],'越过风扇架拔出了 JP1');
    cablePick(a);
    if(!withRaid)check(state().blocked?.includes('41 号'),'直连版 JF1 丢失了上方 SATA 遮挡');
    else{
      check(!state().blocked,'误将风扇架附加到 JF1');
      Ah.togglePart();check(state().flags[a]&&!state().flags[b],'JF1 不可单拔');
      cablePick(a);Ah.togglePart();check(!state().flags[a],'JF1 不可单插');
    }
    Ah.select(fan);Ah.singlePart();Ah.select(id);
    if(!withRaid)check(op()?.key===id+'/b'&&!state().blocked,'41 号在位时，线身应指向 JP1');
    cablePick(b);Ah.togglePart();
    check(state().flags[b]&&!state().flags[a],'JP1 必须能独立断开');
    Ah.select(fan);check(state().blocked?.includes('JP1'),'有松脱的 JP1 时仍能压回风扇架');
    deskBatch('back','fanframe');
    check(!state().removed.has(fan)&&!state().flags[b]&&!state().flags[a],'整架回装时没有先接回 JP1');
    if(!withRaid)return;
    Ah.select(fan);Ah.singlePart();
    for(const flag of [b,a]){cablePick(flag);Ah.togglePart()}
    Ah.select(null);Ah.select(id);
    check(state().flags[a]&&state().flags[b]&&!state().removed.has(id),'两端应可单拔');
    check(state().blocked?.includes('44 号'),'JP1 插壳不能穿过上方的 44 号线');
    Ah.select('wire-44');Ah.singlePart();Ah.select(id);Ah.togglePart();
    check(state().removed.has(id)&&state().removed.has('wire-44'),'通道腾空后仍无法移走排线');
    Ah.select('wire-44');check(state().blocked?.includes('42 号'),'先铺 44 会盖住 42 号通道');
    Ah.select(fan);check(state().blocked?.includes('42 号'),'允许在空通道上压回风扇架');
    deskBatch('back','fanframe');
    check(!state().removed.has(id)&&!state().removed.has('wire-44')&&!state().removed.has(fan),'未按顺序送回排线和风扇架');
    check(state().flags['wire-44/lift']&&!state().flags['wire-44/pull'],'只回风扇架却误插卡端或漏装背板端');
    check(state().flags[a]&&!state().flags[b],'只复位风扇架时只需接回 JP1');
    cablePick(a);Ah.togglePart();check(!state().flags[a],'单端无法接回 JF1');
  });
});

for(const storage of ['direct','raid'])test(storage+' 归还存储线和支架保留已拔的 JP1，装风扇架前先接回',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,deskSignature,jumpToStop,cablePick,state,op,withRaid,checkStroke}=access;
    const frame='fanframe-1',b='wire-42/pull',a='wire-42/lift';
    const move=id=>{
      const was=state().removed.has(id);
      Ah.select(id);Ah.singlePart();Ah.select(null);
      if(state().removed.has(id)===was)throw Error('意外阻止 '+id+' '+op()?.key+' '+state().blocked);
    };
    jumpToStop(1);const home=deskSignature(state());
    move(frame);cablePick(b);Ah.togglePart();Ah.select(null);
    const before=deskSignature(state());
    const lines=['wire-44',...(withRaid?[]:['wire-45','wire-41'])];
    for(const id of lines)move(id);
    for(const id of lines.reverse()){
      move(id);
      if(!state().flags[b]||state().flags[a])throw Error('归还 '+id+' 改变 42 号端点');
    }
    if(deskSignature(state())!==before)throw Error('单线往返后 JP1 的待办发生变化');
    const actions=[];
    window.batchStroke=(q,op)=>{
      if(![frame,'wire-42'].includes(op.part))return;
      const reason=checkStroke(q,op);if(reason)throw Error(op.key+' '+reason);
      actions.push(op.key);
    };
    deskBatch('out','bpframe');deskBatch('back','bpframe');
    if(actions.length||deskSignature(state())!==before)throw Error('支架借还改变 JP1 或风扇架 '+actions);
    deskBatch('back','fanframe');delete window.batchStroke;
    if(actions[0]!=='wire-42/b'||actions[1]!==frame+'/grip'||deskSignature(state())!==home)
      throw Error('装前先复位 JP1 失败 '+actions);
  });
});

test('RAID 托板时不提前送入整束，风扇架侧钉与抓握通道分开判断',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>{
    const {Ah,state,jumpToStop,deskBatch,deskSignature,checkStroke,operationGraph,op}=access;
    const frame='fanframe-1',board='daughter-1',keys=['wire-44/park','wire-45/park'];
    const actions=[];
    window.batchStroke=(q,step)=>{
      if(!step.move&&!Object.entries(step.flags??{}).some(([k,v])=>(q.flags[k]||0)!==v))return;
      const denied=checkStroke(q,step);
      if(denied)throw Error(step.key+' '+denied);
      actions.push(step.key);
    };
    for(const install of [false,true]){
      const nodes=operationGraph(install).owners.get(frame),guide=nodes.find(n=>n.op.key===frame+'/guide');
      const bolts=nodes.filter(n=>n.op.key.startsWith(frame+'/bolt'));
      if(bolts.length!==4||bolts.some(b=>!(install?guide.next:guide.prev).has(b)))throw Error('侧钉应与微抬行程直接相连');
    }
    jumpToStop(0);const full=deskSignature(state());
    for(const manual of [false,true]){
      jumpToStop(1);
      if(manual){
        deskBatch('out','fanframe');
        for(const id of ['wire-44','wire-45']){Ah.select(id);Ah.singlePart()}
      }else deskBatch('out','bpframe');
      deskBatch('out','daughter');
      Ah.select(board);Ah.togglePart();Ah.togglePart();
      if(!state().flags[board+'/prelift']||state().removed.has(board))throw Error('子板未到托稳位置');
      const held=deskSignature(state());
      for(const lead of ['wire-45','wire-44']){
        Ah.select(lead);
        if(!state().blocked||manual&&!state().blocked.includes('子板'))throw Error('托板时可手动放下整束 '+lead);
      }
      actions.length=0;deskBatch('back','fanframe');
      if(actions.length||deskSignature(state())!==held)throw Error('托板时提前接线 '+actions);
      deskBatch('back','cover');
      if(deskSignature(state())!==full||actions.indexOf(board+'/lock')>=actions.indexOf('wire-45/carry'))
        throw Error('未先落板锁定再布线');
    }
    jumpToStop(3);Ah.select(frame);
    for(let i=1;i<=4;i++){
      if(state().blocked||op().key!==frame+'/bolt'+i)throw Error('停放插头不遮挡外侧第 '+i+' 颗螺钉');
      Ah.togglePart();
    }
    if(!state().blocked?.includes('J18')||op().key!==frame+'/guide')throw Error('未保护微抬前的通道');
    actions.length=0;deskBatch('back','fanframe');
    if(actions.length!==4||!actions.every(k=>k.startsWith(frame+'/bolt'))||!keys.every(k=>state().flags[k]))
      throw Error('仅收紧四颗外侧螺钉不应取回插头 '+actions);
    jumpToStop(1);Ah.select(frame);
    for(let i=0;i<5;i++)Ah.togglePart();
    deskBatch('out','daughter');
    if(!state().flags[frame+'/guide']||!keys.every(k=>state().flags[k]))throw Error('架体未抬起或未停放接头');
    actions.length=0;deskBatch('back','fanframe');
    if(actions.slice(0,3).join()!==[keys[1],keys[0],frame+'/guide'].join()||state().cursor[frame])
      throw Error('落架前应先取回两个停放插头 '+actions);
    deskBatch('back','cover');
    if(deskSignature(state())!==full)throw Error('中断后未完成整机回装');
    for(const oneOnMat of [false,true]){
      jumpToStop(1);deskBatch('out','fanframe');
      if(oneOnMat){Ah.select('wire-44');Ah.singlePart()}
      deskBatch('out','daughter');
      const onMat=deskSignature(state());
      deskBatch('out','bpframe');deskBatch('back','bpframe');
      if(deskSignature(state())!==onMat||state().openPorts.size)throw Error('整架已离机时借用的线没有回到原停放位置');
      Ah.select(board);Ah.togglePart();Ah.togglePart();
      if(!state().flags[keys[1]]||!state().flags[board+'/prelift'])throw Error('未形成无架托板位置');
      const held=deskSignature(state());
      for(const kind of ['fanframe','bpframe','cage']){
        actions.length=0;deskBatch('out',kind);
        if(actions.length||deskSignature(state())!==held)throw Error('整架已离机时不应提前取回停放插头 '+kind);
      }
      deskBatch('back','all');
      if(deskSignature(state())!==full)throw Error('无法在无架托板后恢复整机');
    }
  });
});

for(const storage of ['direct','raid']){
  test(storage+' 单换 BT1 保留底面线主板端，归还子板时只提示接回托板端',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,state,jumpToStop,deskBatch,deskSignature,cablePick,op,operationGraph,withRaid}=access;
      const board='daughter-1',wires=withRaid?['wire-20','wire-9','wire-10']:['wire-9'];
      const check=(ok,label)=>{if(!ok)throw Error(label+' '+op()?.key+' '+(state().blocked||''))};
      const unplug=flag=>{cablePick(flag);Ah.togglePart();Ah.togglePart();Ah.select(null)};
      const loose=w=>!state().removed.has(w)&&state().flags[w+'/pull']&&!state().flags[w+'/lift'];
      for(const install of [false,true]){
        const graph=operationGraph(install),tray=graph.owners.get(board);
        const place=tray.find(n=>n.op.move),lower=tray.find(n=>n.op.key===board+'/prelift');
        for(const w of wires){
          const b=graph.ports.get(w+'/pull');
          check(install?b[0].prev.has(place)&&lower.prev.has(b.at(-1)):b[0].prev.has(lower)&&place.prev.has(b.at(-1)),w+' 未按托稳、底面接头、移板排次序');
          check(!place.prev.has(graph.owners.get(w).find(n=>n.op.move)),w+' 子板误要求整线离机');
        }
      }
      for(const prior of [false,true]){
        jumpToStop(1);if(prior)unplug('wire-9/lift');
        const stamp=deskSignature(state()),strokes=[];
        window.batchStroke=(_,a)=>{if(wires.includes(a.part))strokes.push(a.key)};
        deskBatch('out','battery');
        check(state().removed.has(board)&&state().removed.has('battery-1'),'未露出 BT1');
        for(const w of wires)check(!state().removed.has(w)&&state().flags[w+'/pull']&&
          !!state().flags[w+'/lift']===(prior&&w==='wire-9'),w+' 主板端被带走');
        deskBatch('back','battery');delete window.batchStroke;
        check(strokes.length===3*wires.length&&strokes.every(k=>/\/(clipB|b)$/.test(k)),'有额外线端操作 '+strokes);
        check(stamp===deskSignature(state())&&!state().autoParts.size&&!state().openPorts.size,'归还改变手动松脱或借用记录');
      }
      jumpToStop(3);
      check(wires.every(loose),'子板预设误拆主板端');
      Ah.select(board);Ah.togglePart();Ah.togglePart();
      check(state().blocked?.includes('子板端'),'底面未接即允许落板');
      for(const w of wires.slice().reverse()){
        const before=deskSignature(state());
        Ah.select(w);check(op()?.key===w+'/b'&&!op().remove,'回装时线身指向主板端');
        unplug(w+'/lift');
        check(state().flags[w+'/lift']&&state().flags[w+'/pull'],'未允许明确拔主板端');
        cablePick(w+'/lift');Ah.togglePart();Ah.select(null);
        check(loose(w),'主板端试插改变远端');
        Ah.select(w);Ah.singlePart();check(!state().flags[w+'/pull']&&!state().cursor[w]&&deskSignature(state())!==before,'线身未接回子板端');
      }
      Ah.select(board);check(!state().blocked&&op()?.key===board+'/prelift','底面接齐后不能落板');
    });
  });

  test(storage+' 19 号及 Y 线仅整根让位，子板离机仍可单独取还底面线',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,state,jumpToStop,deskBatch,deskSignature,cablePick,op,operationGraph,withRaid}=access;
      const wires=withRaid?['wire-20','wire-9','wire-10']:['wire-9'],id='wire-19';
      const check=(ok,label)=>{if(!ok)throw Error(label+' '+op()?.key+' '+(state().blocked||''))};
      for(const install of [false,true]){
        const graph=operationGraph(install),move=w=>graph.owners.get(w).find(n=>n.op.move);
        for(const k of [19,21,22,23,24,25,26,27,28]){
          const other='wire-'+k;
          for(const w of wires){
            const crossing=k===19||(w==='wire-20'?k>=25:w==='wire-10'?k<=24:k===23||k===24);
            for(const n of graph.owners.get(other)){
              const edges=install?n.next:n.prev;
              check(edges.has(move(w))===(crossing&&n===move(other)),[other,n.key,w,'错误跨线约束'].join(' '));
            }
          }
        }
      }
      jumpToStop(3);
      const trayOut=deskSignature(state());
      for(const kind of ['main','riser','backplane']){
        deskBatch('out',kind);check(state().removed.has(kind+'-1'),'未拆下 '+kind);
        deskBatch('back',kind);check(trayOut===deskSignature(state()),'顺带归还了停在桌上的子板 '+kind);
      }
      for(const end of ['lift','pull']){
        cablePick(id+'/'+end);Ah.togglePart();Ah.togglePart();
        check(state().flags[id+'/'+end],'单拔 19 号被线身约束');
      }
      Ah.select(null);Ah.select(id);
      check(op().move&&state().blocked?.includes(wires[0].slice(5).padStart(2,'0')+' 号'),'允许 19 号穿过底面线');
      for(const w of wires){Ah.select(w);Ah.singlePart();check(state().removed.has(w),'不能在子板离机时移走 '+w)}
      Ah.select(id);Ah.singlePart();check(state().removed.has(id),'通道已空仍不能移走 19');
      Ah.select(wires.at(-1));check(state().blocked?.includes('19 号'),'19 缺席时允许提前覆盖');
      Ah.select(id);Ah.singlePart();
      for(const w of wires.slice().reverse()){
        Ah.select(w);Ah.singlePart();
        check(!state().removed.has(w)&&!state().flags[w+'/lift']&&state().flags[w+'/pull'],w+' 应装回线身并等待子板');
      }
      check(state().removed.has('daughter-1'),'单件回装擅自带回子板');
    });
  });
}

for(const storage of ['direct','raid'])test(storage+' 底面线避开 BT1，托板、松放和整根搬运时保持长度与编织面连续',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,parts,harness,withRaid,jumpToStop,cablePick,settle,target,batteryLift}=access;
    jumpToStop(3);settle();
    const axis=batteryLift(),driver=target('main-1/bolt5');
    const wires=withRaid?['wire-20','wire-9','wire-10']:['wire-9'];
    for(const id of wires){
      const node=parts.get(id),lead=harness[+id.slice(5)-1];
      const mesh=node.children.find(m=>m.isMesh&&m.userData.joint);
      const point=node.position.clone(),start=target(id+'/a');
      node.traverseVisible(m=>{
        if(!m.isMesh)return;
        const attr=m.geometry.attributes.position;
        for(let i=0;i<attr.count;i++){
          point.fromBufferAttribute(attr,i).applyMatrix4(m.matrixWorld);
          if(point.y>driver.y&&Math.hypot(point.x-driver.x,point.z-driver.z)<4)
            throw Error(id+' 挡住主板第 5 孔的起子');
          if(point.y<axis.y-1.65)continue;
          if(Math.hypot(point.x-axis.x,point.z-axis.z)<11)throw Error(id+' 挡住 CR2032 上提轨迹');
        }
      });
      let original;
      function sample(previous){
        const attr=mesh.geometry.attributes.position;
        const face=[],other=point.clone(),prior=point.clone(),run=point.clone(),edge=point.clone();let length=0;
        for(let i=0;i<attr.count;i+=13){
          point.fromBufferAttribute(attr,i);other.fromBufferAttribute(attr,i+6);
          const axis=point.clone().sub(other).normalize();
          if(previous&&axis.dot(previous[face.length])<0)throw Error(id+' 编织面突然翻转');
          face.push(axis);point.lerp(other,.5);
          if(i){
            run.subVectors(point,prior);length+=run.length();
            // Even at the inside of a bend every longitudinal edge
            // advances to the next section instead of folding backwards.
            for(let k=0;k<12;k++){
              edge.fromBufferAttribute(attr,i+k).sub(other.fromBufferAttribute(attr,i+k-13));
              if(edge.dot(run)<=0)throw Error(id+' 套管在内弯反折 '+[i/13,k]);
            }
          }
          prior.copy(point);
        }
        original??=length;
        if(Math.abs(length-original)>.02)throw Error(id+' 线身被拉伸或缩短 '+length);
        return face;
      }
      let prior;
      for(let i=0;i<=48;i++){
        lead.follow(0,1-i/48);prior=sample(prior);
        if(target(id+'/a').distanceTo(start)>.001)throw Error(id+' 留在主板上的插头被带走');
      }
      cablePick(id+'/lift');Ah.togglePart();Ah.togglePart();Ah.select(null);settle();
      for(const tray of [0,1]){
        prior=null;
        for(let j=0;j<=120;j++){lead.follow(j/120,tray);prior=sample(prior)}
      }
      settle();
    }
  });
});

for(const storage of ['direct','raid']){
  test(storage+' 整架归还只补其覆盖的背板端、JP1 和被 SATA 遮住的 JF1，主板或卡端仍可单独接回',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,state,jumpToStop,deskBatch,deskSignature,cablePick,withRaid,checkStroke}=access;
      const frame='fanframe-1',data=['wire-44','wire-45',...(withRaid?[]:['wire-41'])];
      const reachable=['wire-44/lift','wire-45/lift',...(withRaid?['wire-42/lift']:['wire-41/liftA'])];
      const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+(state().blocked||''))};
      jumpToStop(0);const home=deskSignature(state());
      for(const wholePanel of [false,true]){
        jumpToStop(1);
        for(const id of [frame,...data,...(wholePanel?['wire-42']:[])]){
          Ah.select(id);Ah.singlePart();Ah.select(null);
          check(state().removed.has(id),'未移出 '+id);
        }
        if(!wholePanel)for(const flag of ['wire-42/lift','wire-42/pull']){
          cablePick(flag);Ah.togglePart();Ah.select(null);
          check(state().flags[flag],'未单拔 '+flag);
        }
        const played=[];
        window.batchStroke=(q,op)=>{
          if(!op.part.startsWith('wire-4'))return;
          const why=checkStroke(q,op);if(why)throw Error(op.key+' '+why);
          played.push(op.key);
        };
        deskBatch('back','fanframe');delete window.batchStroke;
        for(const id of [frame,...data,'wire-42'])check(!state().removed.has(id),'未归还线身 '+id);
        for(const flag of ['wire-44/pull','wire-45/pull','wire-42/pull',...(withRaid?['wire-45/liftB']:['wire-41/liftB','wire-42/lift'])])
          check(!state().flags[flag],'被遮住的接口未接 '+flag);
        if(!withRaid)check(played.includes('wire-42/a')&&played.indexOf('wire-42/a')<played.indexOf('wire-41/carry'),'必须先接回 JF1');
        const held=deskSignature(state());deskBatch('back','fanframe');
        check(deskSignature(state())===held,'重复装架改变端口记录');
        for(const flag of reachable){
          check(state().flags[flag],'自动接回了 '+flag);
          cablePick(flag);check(!state().blocked,'无法单独接回 '+flag);Ah.select(null);
        }
        deskBatch('back','cover');check(deskSignature(state())===home,'整机收尾未恢复');
      }
    });
  });
}

for(const storage of ['direct','raid']){
  test(storage+' 上层线束借道时只归还 39 和 40 线身，再接任一端都不影响另三端',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,state,jumpToStop,deskBatch,deskSignature,cablePick,withRaid,checkStroke}=access;
      const feeds=['wire-39','wire-40'],ends=feeds.flatMap(id=>[id+'/lift',id+'/pull']);
      const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+(state().blocked||''))};
      const take=id=>{Ah.select(id);Ah.singlePart();Ah.select(null);check(state().removed.has(id),'未取出 '+id)};
      jumpToStop(0);const home=deskSignature(state());
      for(const kind of ['daughter','fanframe']){
        jumpToStop(1);
        for(const id of ['fanframe-1','wire-44','wire-45',...(withRaid?[]:['wire-41'])])take(id);
        deskBatch('out','riser');
        if(withRaid&&!state().removed.has('wire-20'))take('wire-20');
        for(const id of feeds)take(id);
        const moved=[];
        window.batchStroke=(q,op)=>{
          if(!feeds.includes(op.part))return;
          const why=checkStroke(q,op);if(why)throw Error(why);
          moved.push(op.key);
        };
        deskBatch('back',kind);delete window.batchStroke;
        check(!state().removed.has(kind+'-1'),'目标件未归还');
        check(moved.length===2&&feeds.every(id=>moved.includes(id+'/carry')&&!state().removed.has(id)),'多接了供电线 '+moved);
        const stamp=deskSignature(state());deskBatch('back',kind);
        check(stamp===deskSignature(state())&&ends.every(k=>state().flags[k]),'重复操作改变了供电线端点');
        for(const flag of ends){
          cablePick(flag);check(!state().blocked,'归还后无法接回 '+flag);Ah.togglePart();Ah.select(null);
          check(!state().flags[flag]&&ends.every(k=>k===flag||state().flags[k]),'联动其他供电线端点');
          cablePick(flag);Ah.togglePart();Ah.togglePart();Ah.select(null);
          check(ends.every(k=>state().flags[k]),'无法原样断开 '+flag);
        }
        deskBatch('back','cover');
        check(deskSignature(state())===home,'明确合盖后仍未复位');
      }
    });
  });
}

test('阵列卡 45 号线只遮挡 39、40 整束，四个供电端各自可断开和恢复',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>{
    const {Ah,state,op,operationGraph,jumpToStop,deskBatch,deskSignature,cablePick}=access;
    const check=(ok,label)=>{if(!ok)throw Error(label+' '+op()?.key+' '+(state().blocked||''))};
    const feeds=['wire-39','wire-40'],crossing='wire-45';
    for(const install of [false,true]){
      const graph=operationGraph(install),move=graph.owners.get(crossing).find(n=>n.op.move);
      for(const id of feeds)for(const n of graph.owners.get(id))
        check((install?n.next:n.prev).has(move)===!!n.op.move,'错误跨线依赖 '+n.key);
    }
    jumpToStop(1);deskBatch('out','riser');
    if(!state().removed.has('wire-20')){Ah.select('wire-20');Ah.singlePart();Ah.select(null)}
    check(state().removed.has('wire-19')&&state().removed.has('wire-20')&&!state().removed.has(crossing),'未仅保留上层 45');
    const before=deskSignature(state());
    for(const id of feeds){
      for(const end of ['/lift','/pull']){
        cablePick(id+end);
        check(!state().blocked,'单端不应要求移走 45');
        Ah.togglePart();Ah.togglePart();Ah.select(null);
        check(state().flags[id+end],'单头未拔下');
      }
      Ah.select(id);
      check(op()?.move===1&&state().blocked?.includes('45 号线'),'整束未被 45 遮挡');
      Ah.select(null);
      for(const end of ['/pull','/lift']){
        cablePick(id+end);Ah.togglePart();Ah.select(null);
        check(!state().flags[id+end],'单端未接回');
      }
      check(deskSignature(state())===before,'复插改变了其他线束或卡端停留位置');
    }
  });
});

for(const storage of ['direct','raid']){
  test(storage+' 在下层 40 尚未放回时取回 39 整线，先接主板端并保留手选插座能力',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,state,op,jumpToStop,cablePick}=access;
      const A='wire-39/lift',B='wire-39/pull';
      const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+op()?.key+' '+(state().blocked||''))};
      const fit=id=>{
        Ah.select(id);Ah.singlePart();
        check(!state().removed.has(id),'未放回 '+id);Ah.select(null);
      };
      for(const mode of ['piece','step','socket']){
        jumpToStop(5);
        for(const id of ['cage-1','backplane-1','bpframe-1','main-1'])fit(id);
        if(mode==='piece')fit('wire-39');
        else{
          Ah.select('wire-39');Ah.togglePart();
          check(op()?.key==='wire-39/a'&&!state().blocked,'取回后应指向主板');
          Ah.togglePart();
        }
        check(!state().flags[A]&&state().flags[B]&&state().removed.has('wire-40'),'39 整束提前封住 40');
        Ah.select('wire-39');
        check(state().blocked?.includes('40'),'未说明下层路径');
        if(mode==='socket'){
          cablePick(B);check(!state().blocked,'手选背板端仍被拦住');
          Ah.togglePart();check(!state().flags[B],'无法独立插入');
          cablePick(B);Ah.togglePart();Ah.togglePart();Ah.select(null);
        }
        fit('wire-40');
        if(mode==='socket'){cablePick(B);Ah.togglePart();Ah.select(null)}
        else fit('wire-39');
        for(const k of [A,B,'wire-40/pull','wire-40/lift'])
          check(!state().flags[k],'误留松头 '+k);
      }
    });
  });

  test(storage+' 40 整束只需托起 39 背板端，临时借还不会改变主板端或其他插头',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,state,op,operationGraph,jumpToStop,deskBatch,deskSignature,cablePick,checkStroke,withRaid}=access;
      const A='wire-39/lift',B='wire-39/pull',feed='wire-40';
      const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+op()?.key+' '+(state().blocked||''))};
      const take=id=>{Ah.select(id);Ah.singlePart();Ah.select(null);check(state().removed.has(id),'未移开 '+id)};
      const unplug=flag=>{
        cablePick(flag);check(!state().blocked,'独立端点被误拦 '+flag);
        Ah.togglePart();Ah.togglePart();Ah.select(null);check(state().flags[flag],'未拔出 '+flag);
      };
      const insert=flag=>{
        cablePick(flag);check(!state().blocked,'不能独立回插 '+flag);
        Ah.togglePart();Ah.select(null);check(!state().flags[flag],'未插回 '+flag);
      };
      const graph=operationGraph(false);
      for(const n of graph.owners.get(feed)){
        const other=[...n.prev].filter(p=>p.id==='wire-39');
        check(n.op.move?other.length===1&&other[0].op.key==='wire-39/b':!other.length,'把 39 整件或单头串入了 40 插头');
      }
      jumpToStop(0);const home=deskSignature(state());
      for(const side of ['on','unplug','stay']){
        jumpToStop(1);
        for(const id of ['fanframe-1','wire-44','wire-45',...(withRaid?[]:['wire-41'])])take(id);
        deskBatch('out','riser');if(withRaid&&!state().removed.has('wire-20'))take('wire-20');
        unplug(feed+'/lift');unplug(feed+'/pull');
        Ah.select(feed);check(op().move===1&&state().blocked?.includes('39 号'),'取 40 时未保护上层线束');Ah.select(null);
        unplug(B);take(feed);
        if(side!=='stay'){
          insert(B);Ah.select(feed);
          check(op().move===-1&&state().blocked?.includes('39 号'),'回装 40 时未保护上层线束');
          const graph=operationGraph(true,state()),body=graph.owners.get(feed).find(n=>n.op.move);
          const release=[...body.prev].find(n=>n.id==='wire-39');
          check(release?.op.remove&&release.op.key==='wire-39/b'&&[...release.prev].some(n=>n.op.key==='wire-39/clipB'),'装回路径漏掉临时松锁与拔头');
          Ah.select(null);
        }
        if(side==='unplug')unplug(A);
        const prior=state().cursor['wire-39']||0,actions=[];
        window.batchStroke=(q,op)=>{
          if(!['wire-39',feed].includes(op.part))return;
          const why=checkStroke(q,op);if(why)throw Error(why);
          actions.push(op.key);
        };
        deskBatch('back','fanframe');delete window.batchStroke;
        const expected=side==='stay'?[feed+'/carry']:['wire-39/clipB','wire-39/b',feed+'/carry','wire-39/b'];
        check(actions.join()===expected.join(),'借还先后或范围错误 '+actions);
        check(!state().removed.has(feed)&&!state().removed.has('fanframe-1')&&
          state().flags[feed+'/lift']&&state().flags[feed+'/pull'],'多接了 40 号插头');
        check(!!state().flags[A]===(side==='unplug')&&!!state().flags[B]===(side==='stay')&&
          (state().cursor['wire-39']||0)===prior,'改变了 39 号原状态');
        deskBatch('back','cover');check(deskSignature(state())===home,'合盖后未完全复位');
      }
    });
  });
}


for(const storage of ['direct','raid']){
  test(storage+' 43 号线两端独立，移板只借 STBY PWR，不借主板插头或整线',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,state,jumpToStop,deskBatch,deskSignature,cablePick,operationGraph,checkStroke,lessons}=access;
      const wire='wire-43',a=wire+'/lift',b=wire+'/pull',board='daughter-1';
      const check=(ok,label)=>{if(!ok)throw Error(label+' '+(state().blocked||''))};
      for(const install of [false,true]){
        const g=operationGraph(install),port=g.ports.get(b),lock=g.owners.get(board).find(n=>n.op.key===board+'/lock');
        check(install?port[0].prev.has(lock):lock.prev.has(port.at(-1)),'板锁与子板端次序');
        const needs=g.expand(new Set([install?b:board]));
        check(needs.has(install?board:b)&&!needs.has(a)&&!needs.has(wire),'错误展开整线 '+[...needs]);
      }
      for(const task of ['battery','riser','wiring']){
        const actions=lessons.get(task).steps.flatMap(op=>op.demo?.passes?.flat()??[op]).filter(op=>op.part===wire);
        check(actions.filter(op=>op.move).length===(task==='wiring'?2:0),task+' 的 43 号线搬运次数');
        if(task!=='wiring')check(actions.length===3&&actions.every(op=>op.portOnly===b),task+' 未仅处理子板端');
      }
      for(const group of ['battery','daughter','riser'])for(const prior of ['a','b','both','bench','none']){
        jumpToStop(['none','b'].includes(prior)?1:2);
        for(const flag of prior==='both'?[a,b]:prior==='a'?[a]:prior==='b'?[b]:[]){
          cablePick(flag);Ah.togglePart();Ah.togglePart();Ah.select(null);
          check(state().flags[flag],'未先单拔 '+flag);
        }
        if(prior==='bench'){
          Ah.select(wire);Ah.singlePart();Ah.select(null);
          check(state().removed.has(wire),'未先把 43 号放上工作台');
        }
        const before=deskSignature(state()),strokes=[];
        window.batchStroke=(q,op)=>{
          if(op.part!==wire)return;
          const reason=checkStroke(q,op);check(!reason,op.key+' '+reason);strokes.push(op.key);
        };
        deskBatch('out',group);
        check(state().removed.has(board)&&state().flags[b]&&state().removed.has(wire)===(prior==='bench'),group+' 移板状态');
        deskBatch('back',group);delete window.batchStroke;
        const expected=['a','none'].includes(prior)?[wire+'/clipB',wire+'/b',wire+'/b']:[];
        check(strokes.join()===expected.join(),group+' 多动插头 '+strokes);
        check(deskSignature(state())===before,group+' 未按原样归还 '+prior);
      }
    });
  });

  test(storage+' 43 号线的独立插拔保持四芯弧长，整线绕开折返段后才上升',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {jumpToStop,target,standby,parts}=access;
      jumpToStop(2);standby(0,0);
      const wire='wire-43',a=target(wire+'/a'),b=target(wire+'/b'),curves=[];
      parts.get(wire).traverse(m=>{if(m.geometry?.type==='TubeGeometry')curves.push(m.geometry)});
      const check=(ok,label)=>{if(!ok)throw Error(label)};
      check(curves.length===4,'待机线芯数');
      const length=g=>{
        const stride=g.parameters.radialSegments+1,pos=g.attributes.position;
        const point=a.clone(),v=a.clone(),prev=a.clone();
        let arc=0;
        for(let i=0;i<pos.count;i+=stride){
          point.set(0,0,0);
          for(let j=0;j<stride-1;j++)point.add(v.fromBufferAttribute(pos,i+j));
          point.divideScalar(stride-1);
          if(i)arc+=point.distanceTo(prev);
          prev.copy(point);
        }
        return arc;
      };
      // Both rockers must clear the stop while the last 0.2–0.5 mm of
      // overlap disappears. At full seating they release behind it.
      for(const [u,v,side] of [[.1,0,0],[0,.09,1]]){
        const angle=standby(u,v)[side];
        const low=6.26-1.145*Math.cos(angle)+5.845*Math.sin(angle);
        check(low>5.82,'待机线卡钩穿过止挡 '+side);
      }
      check(standby(0,0).every(angle=>!angle),'插到止挡后锁舌未回弹');
      const home=curves.map(length);
      for(let i=0;i<=10;i++)for(let j=0;j<=10;j++){
        standby(i/10,j/10);
        if(!i)check(target(wire+'/a').distanceTo(a)<.001,'主板端被带动');
        if(!j)check(target(wire+'/b').distanceTo(b)<.001,'子板端被带动');
        curves.forEach((g,k)=>check(Math.abs(length(g)-home[k])<.25,'线芯伸缩 '+[i,j,k]));
      }
      const pa=target(wire+'/a'),pb=target(wire+'/b'),span=pa.distanceTo(pb);
      check(pa.y-a.y>11&&Math.abs(pb.z-b.z-28)<.001&&Math.abs(pb.y-b.y)<.001,'插鼻或板边没有让开');
      let last=pa;
      for(let i=0;i<=160;i++){
        standby(1,1,i/160);
        const p=target(wire+'/a'),q=target(wire+'/b');
        check(Math.abs(p.distanceTo(q)-span)<.001&&last.distanceTo(p)<4,'成束搬运跳变或拉伸');
        if(p.y>58&&p.y<66)check(p.x>-29,'主板端穿过 08 号线折返段');
        last=p;
      }
      check(last.distanceTo(pa.clone().setY(pa.y+183))<.001,'脱离机箱后姿态错位');
    });
  });
}

for(const storage of ['raid','direct'])test(storage+' 从工作区托起子板后，按层选择底面插头并回到原来的子板动作',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,op,state,jumpToStop,withRaid}=access;
    const board='daughter-1',member=document.getElementById('work-member');
    const wires=withRaid?['wire-20','wire-9','wire-10']:['wire-9'];
    function check(ok,what){if(!ok)throw Error([what,op()?.key,state().blocked,member.textContent].join(' '))}
    function choose(id){
      check(!member.hidden,'缺少转到 '+id+' 的入口');
      const before={...state().flags};
      member.click();
      check(state().selected===id&&!state().blocked,'未选中 '+id);
      check(Object.keys({...before,...state().flags}).every(k=>!!state().flags[k]===!!before[k]),'选件时误动接头');
    }
    jumpToStop(3);
    for(const install of [true,false]){
      Ah.select(board,true);Ah.singlePart();
      check(state().selected===board&&state().flags[board+'/prelift']&&!state().removed.has(board),'整件操作未在直柱上方交接');
      for(const id of install?wires.slice().reverse():wires){
        choose(id);
        check(state().cableEnd===id+'/pull','选错插头');
        if(!install){
          check(op().key===id+'/clipB','未先解开拉带');
          Ah.togglePart();
        }
        check(op().key===id+'/b'&&op().remove!==install,'插拔方向错误');
        Ah.togglePart();
        check(!!state().flags[id+'/pull']!==install&&!state().flags[id+'/lift'],'主板端被连带操作');
      }
      choose(board);
      Ah.singlePart();
      check(state().removed.has(board)!==install,'子板未到位');
      if(install)check(!state().cursor[board]&&!state().flags[board+'/prelift'],'子板未锁紧');
    }
  });
});

test('转接板课中途退出，三根整线仍在桌上时也可逐个定位、回装、落板',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>{
    const {Ah,state,op}=access,id='daughter-1',member=document.getElementById('work-member');
    Ah.training(true,'riser','back');
    for(let i=0;op()?.key!==id+'/seat';i++){
      if(i>30||!op()||state().blocked)throw Error('未找到托稳步骤 '+op()?.key);
      Ah.togglePart();
    }
    Ah.training(false);Ah.togglePart();
    for(const wire of ['wire-10','wire-9','wire-20']){
      if(member.hidden||!state().removed.has(wire))throw Error('无法从托板切到 '+wire);
      member.click();
      if(state().selected!==wire||state().benchChoice!==wire||!state().removed.has(wire))throw Error('未从原格选择 '+wire);
      Ah.singlePart();
      if(state().removed.has(wire)||state().flags[wire+'/pull']||state().flags[wire+'/lift'])throw Error('未回装 '+wire);
    }
    if(member.hidden)throw Error('未保留回到子板的入口');
    member.click();
    if(state().selected!==id||state().blocked)throw Error('无法继续落板 '+state().blocked);
    Ah.togglePart();
    if(state().flags[id+'/prelift']||op()?.key!==id+'/lock')throw Error('未沿直柱落板');
  });
});

test('折返 MCIO 离开卡槽上方后恢复自然长度，取回时保留两头的拔出行程',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>{
    const {Ah,deskBatch,jumpToStop,state,prepare,harness,parts,carry}=access;
    const ribbons=harness.slice(0,18).filter(h=>!h.below);
    const check=(ok,msg)=>{if(!ok)throw Error(msg)};
    // Measure along the middle of each laminated run. The black diagonal
    // strip joining the two runs is rigid and does not affect the change.
    function length(h,rear=false){
      let count=0,span=0;
      const p=h.cpuHead.position.clone(),q=p.clone(),last=p.clone();
      parts.get(h.id).traverse(m=>{
        const a=m.geometry?.attributes.position;
        if(!m.isMesh||!a||a.count<1500||a.count%76||rear&&a.getY(0)<40)return;
        count++;
        const side=p.clone(),previous=p.clone();
        for(let i=0;i<a.count;i+=76){
          // Same embossed ridge on opposite faces of the laminate.
          side.fromBufferAttribute(a,i+2).sub(q.fromBufferAttribute(a,i+73));
          if(i)check(side.dot(previous)>0,h.id+' 排线两面交叉 '+i/76);
          previous.copy(side);
          p.fromBufferAttribute(a,i).lerp(q.fromBufferAttribute(a,i+38),.5);
          if(i)span+=last.distanceTo(p);
          last.copy(p);
        }
      });
      check(count===(rear?1:2),h.id+' 未找到银色排线');
      return span;
    }
    jumpToStop(2);Ah.select(null);prepare({...state(),table:false});
    const home=new Map(ribbons.map(h=>[h.id,length(h)]));
    const rear=new Map(ribbons.map(h=>[h.id,length(h,true)]));
    check(home.size===16,'未覆盖两排折返线');
    const {clearsTray,target}=access;
    const fixed=new Map(ribbons.map(h=>[h.id,target(h.id+'/a')]));
    const loose=Object.fromEntries(ribbons.map(h=>[h.id+'/pull',1]));
    for(const lock of [0,.2,.5,.75,1,1,.75,.5,.2,0]){
      prepare({...state(),table:false,flags:{...state().flags,...loose,'daughter-1/lock':lock}});
      for(const h of ribbons){
        check(target(h.id+'/a').distanceTo(fixed.get(h.id))<.001,h.id+' 主板端跟随翻起');
        check(Math.abs(length(h)-home.get(h.id))<.01,h.id+' 翻起时长度变化');
        if(lock===1)check(clearsTray(h.id),h.id+' 未让开子板上提路径');
        if(!lock)check(!h.ioHead.rotation.x&&h.ioHead.position.z>12,h.id+' 落板后插头未回到待接位置');
      }
    }
    for(const h of ribbons){
      const {id}=h;
      const tail=()=>check(Math.abs(length(h,true)-rear.get(id))<.01,id+' 子板端线长变化');
      const intact=()=>{
        tail();check(Math.abs(length(h)-home.get(id))<.01,id+' 主板端线长变化');
      };
      prepare({...state(),table:false,flags:{...state().flags,[id+'/lift']:1}});intact();
      check(h.ioHead.position.length()<.001&&h.cpuHead.position.y>5,id+' 牵动子板插头');
      prepare({...state(),table:false,flags:{...state().flags,[id+'/pull']:1}});intact();
      check(h.cpuHead.position.length()<.001&&h.ioHead.position.z>12,id+' 牵动主板插头');
      prepare({...state(),table:false,flags:{...state().flags,[id+'/lift']:1,[id+'/pull']:1}});
      intact();
      const near=h.cpuHead.position.clone(),far=h.ioHead.position.clone();
      check(near.y>5&&far.z>12,id+' 两个插头尚未拔出');
      // Check the material while the two layers cross, including reverse
      // seeks in the narrow gap between the DIMMs and GPU power leads.
      for(const u of [0,.15,.2,.31,.39,.46,.5,.54,.6,.71,.82,.9,.97,1]){carry(id,u);intact()}
      check(Math.abs(length(h)-home.get(id))<.01,id+' 提起后仍压缩线身');
      for(const u of [.98,.86,.74,.52,.46,.31,.23,.15,0]){carry(id,u);intact()}
      check(near.distanceTo(h.cpuHead.position)<.001&&far.distanceTo(h.ioHead.position)<.001,id+' 原拔出行程丢失');
    }
    Ah.reset();deskBatch('out','all');prepare({...state(),table:true,selected:null});
    for(const h of ribbons){
      const {id}=h;
      check(state().removed.has(id)&&state().flags[id+'/lift']&&state().flags[id+'/pull'],id+' 误接回端点');
      check(Math.abs(length(h)-home.get(id))<.01,id+' 落桌后长度变化');
    }
  });
});

for(const storage of ['direct','raid'])test(storage+' 提板只借 16 个 PCIe 子板端，按原样归还手动操作的插头和整线',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,state,deskBatch,deskSignature,jumpToStop,operationGraph,harness,lessons,cablePick,checkStroke}=access;
    const board='daughter-1',wires=harness.slice(0,18).filter(h=>!h.below).map(h=>h.id);
    const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+(state().blocked||''))};
    check(wires.length===16,'两组 GPU 排线数量');
    for(const install of [false,true]){
      const g=operationGraph(install),lock=g.owners.get(board).find(n=>n.op.key===board+'/lock');
      for(const w of wires){
        const b=w+'/pull',port=g.ports.get(b),needs=g.expand(new Set([install?b:board]));
        check(install?port[0].prev.has(lock):lock.prev.has(port.at(-1)),w+' 插头与锁柄次序');
        check(needs.has(install?board:b)&&!needs.has(w+'/lift')&&!needs.has(w),w+' 误展开整线');
      }
    }
    for(const task of ['battery','riser','wiring']){
      const ops=lessons.get(task).steps.flatMap(op=>op.demo?.passes.flat()??[op]);
      for(const w of wires){
        const line=ops.filter(op=>op.part===w);
        if(task==='wiring')check(line.filter(op=>op.move).length===2,w+' 缺少整线拆装');
        else check(line.length===3&&line.every(op=>op.portOnly===w+'/pull'&&!op.move),task+' 多动 '+w);
      }
    }
    for(const group of ['battery','daughter','riser'])for(const prior of ['none','manual']){
      jumpToStop(prior==='none'?0:2);
      if(prior==='manual'){
        Ah.select('wire-18');Ah.singlePart();Ah.select(null);
        check(state().removed.has('wire-18'),'18 号未放桌');
        for(const flag of ['wire-8/lift','wire-1/pull','wire-17/lift','wire-17/pull']){
          cablePick(flag);Ah.togglePart();Ah.togglePart();Ah.select(null);
          check(state().flags[flag],'未先拔 '+flag);
        }
      }
      const before=deskSignature(state()),s=state(),strokes=[];
      window.batchStroke=(q,op)=>{
        if(!wires.includes(op.part))return;
        const reason=checkStroke(q,op);
        check(!reason&&!op.move&&/\/(clipB|b)$/.test(op.key),op.key+' '+reason);
        strokes.push(op.key);
      };
      deskBatch('out',group);
      check(state().removed.has(board),group+' 未移出子板');
      for(const w of wires){
        check(state().removed.has(w)===s.removed.has(w)&&state().flags[w+'/pull'],w+' 违规离机或未拔子板端');
        check(!!state().flags[w+'/lift']===!!s.flags[w+'/lift'],w+' 改变了主板端');
      }
      deskBatch('back',group);delete window.batchStroke;
      for(const w of wires){
        const line=strokes.filter(k=>k.startsWith(w+'/'));
        check(line.length===(s.flags[w+'/pull']?0:3),group+' 重复操作 '+w+' '+line);
      }
      check(before===deskSignature(state())&&!state().autoParts.size&&!state().openPorts.size,group+' 改变了原状态 '+prior+' '+deskSignature(state())+' vs '+before);
    }
    jumpToStop(3);
    for(const w of wires)check(!state().removed.has(w)&&state().flags[w+'/pull']&&!state().flags[w+'/lift'],'移出子板预设误动 '+w);
    const w='wire-8';
    cablePick(w+'/pull');check(state().blocked?.includes('锁定'),'允许插入缺席的子板');
    Ah.select(null);Ah.select(w);Ah.singlePart();
    check(state().removed.has(w),'未能在子板离机时继续取出整线');
    Ah.select(w);Ah.singlePart();
    check(!state().removed.has(w)&&state().flags[w+'/pull']&&!state().flags[w+'/lift'],'子板缺席时放回整线错误');
    deskBatch('back','all');check(!state().removed.size&&!state().cursor[w],'整机回装未完成');
  });
});

for(const storage of ['direct','raid'])test(storage+' 后窗 COM、VGA 可单独卸下两颗六角螺柱并带插座整线往返',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,state,op,deskBatch,deskSignature,fastSelect,prepare,target,parts}=access;
    const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+op()?.key+' '+(state().blocked||''))};
    const riser='riser-1',leads=['jumper-1','jumper-2'],home=deskSignature(state());
    const key=(i,k)=>leads[i]+'/'+k;
    const prep=()=>prepare({...state(),selected:null,table:true});
    const point=i=>target(key(i,'grip')),plug=i=>target(riser+(i?'/vga':'/com'));
    for(const [i,id] of leads.entries()){
      Ah.select(id);
      document.querySelector('#work-choices [data-part-choice="prerequisites"]').click();
      check(state().removed.has(id)&&!state().removed.has(leads[1-i])&&state().cursor[riser]===7,
        '只选一条短线却带走了邻座或拆了转接板支架');
      check(!state().flags[key(1-i,'bolt1')]&&!state().flags[key(1-i,'bolt2')],'邻座螺柱不应松动');
      deskBatch('back','jumper');check(deskSignature(state())===home,'单根短线未完整归还前置部件');
    }
    deskBatch('out','jumper');
    check(state().removed.has(riser)&&state().cursor[riser]===7&&['bolt1','bolt2','bolt3','bracket'].every(k=>!state().flags[riser+'/'+k]),'拆短线时不应拆开转接板支架');
    deskBatch('back','jumper');check(deskSignature(state())===home,'短线回装未将借位的整板放回');
    deskBatch('out','battery');
    check(!leads.some(id=>state().removed.has(id)||state().cursor[id]),'取电池时带走了后窗短线');
    Ah.select(leads[0]);check(state().blocked,'转接板仍在时可以卸下整线');
    prep();const initial=leads.map((id,i)=>[point(i),plug(i)]);
    deskBatch('out','riser');prep();
    check(state().removed.has(riser)&&leads.every((id,i)=>!state().removed.has(id)&&!state().cursor[id]&&
      point(i).distanceTo(initial[i][0])<.001&&Math.abs(plug(i).distanceTo(initial[i][1])-9.65)<.001),'拆转接板应仅拔下板端');
    const fixed=leads.map((id,i)=>[point(i),plug(i)]);
    for(const [i,id] of leads.entries()){
      const peer=1-i;
      Ah.select(id);check(!state().blocked,'转接板已移走，整线仍被拦截');
      fastSelect(key(i,'bolt2'));Ah.togglePart();
      check(state().flags[key(i,'bolt2')]&&!state().flags[key(i,'bolt1')]&&op().key===key(i,'bolt1'),'未独立卸下右侧六角螺柱');
      Ah.singlePart();prep();
      check(state().removed.has(id)&&!state().removed.has(leads[peer])&&parts.get(id).userData.parked,'未单独取下整根短线');
      check(state().flags[key(i,'bolt1')]&&state().flags[key(i,'bolt2')]&&!state().flags[key(peer,'bolt1')]&&!state().flags[key(peer,'bolt2')],'两套六角螺柱混用');
      check(point(i).distanceTo(fixed[i][0])>100&&Math.abs(point(i).distanceTo(plug(i))-fixed[i][0].distanceTo(fixed[i][1]))<.001,'机尾座、板端插头没有连同短线一起放上桌面');
      check(point(peer).distanceTo(fixed[peer][0])<.001&&plug(peer).distanceTo(fixed[peer][1])<.001,'另一条短线的位置发生了变化');
      Ah.select(riser);Ah.singlePart();Ah.select(riser);
      check(state().removed.has(riser)&&state().blocked&&op().key===riser+'/seat'&&!state().flags[riser+'/seat'],'短线未固定时允许转接板挡住后窗');
      Ah.select(id);Ah.singlePart();prep();
      check(!state().cursor[id]&&!state().removed.has(id)&&!state().flags[key(i,'bolt1')]&&!state().flags[key(i,'bolt2')]&&
        point(i).distanceTo(fixed[i][0])<.001&&plug(i).distanceTo(fixed[i][1])<.001,'整线装回后未对正位置或未锁紧');
    }
    deskBatch('out','jumper');
    check(leads.every(id=>state().removed.has(id)),'分组拆除未包含两根短线');
    deskBatch('back','riser');
    check(!state().removed.has(riser)&&leads.every(id=>!state().removed.has(id)&&!state().cursor[id]),'回装转接板没有先处理后窗短线');
    deskBatch('out','all');prep();
    check(leads.every(id=>state().removed.has(id)&&state().cursor[id]===3),'整机全拆遗漏后窗短线');
    deskBatch('back','all');check(deskSignature(state())===home,'整机装回后仍有短线或螺柱状态残留');
  });
});

test('裸画布点选 COM 非建议侧螺柱、另一颗及插座，只拆对应整线',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>{
    const {Ah,deskBatch,state}=access;
    deskBatch('out','riser');Ah.select('jumper-1',true);
    if(state().labels)Ah.toggleLabels();
  });
  const click=async key=>{
    const point=await page.waitForFunction(k=>access.screen(k),key,{timeout:10000});
    await page.mouse.click(...await point.jsonValue());
    // Refocusing puts consecutive screws at the same screen position.
    await page.waitForTimeout(310);
  };
  await click('jumper-1/bolt2');
  await page.waitForFunction(()=>access.op()?.key==='jumper-1/bolt2');
  for(const k of ['bolt2','bolt1']){
    const key='jumper-1/'+k;
    await click(key);
    await page.waitForFunction(k=>access.op()?.key!==k,key,{timeout:7000});
  }
  const snapshot=()=>page.evaluate(()=>({
    selected:access.state().selected,op:access.op()?.key,signature:access.deskSignature(access.state())
  }));
  const loose=await snapshot();
  assert.equal(loose.op,'jumper-1/grip');
  assert.equal(loose.selected,'jumper-1');
  // With either post available for refitting, tapping the socket body
  // must leave the lead in the window until its named action is chosen.
  for(let i=0;i<2;i++){
    await click('jumper-1/grip');
    assert.deepEqual(await snapshot(),loose);
  }
  assert.equal(await page.locator('#work-fast [data-work-screw]:visible').count(),2);
  const take=page.locator('#work-step:visible, #work-piece:visible');
  assert.equal(await take.count(),1,'相同的取出操作只应显示一次');
  assert.match(await take.innerText(),/取出 COM 插座和短线/);
  await take.click();
  await page.waitForFunction(()=>access.state().removed.has('jumper-1'));
  assert.deepEqual(await page.evaluate(()=>['jumper-1','jumper-2'].map(id=>access.state().cursor[id]||0)),[3,0]);
});

test('后窗短线沿原路退入机内再抬起，板端、插座和模压尾同行',async t=>{
  const page=await open(t,'raid');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.evaluate(()=>{
    const {jumpToStop,deskBatch,target,parts}=access;
    for(const install of [false,true]){
      jumpToStop(install?5:0);deskBatch(install?'back':'out','jumper');
      const {steps,duration,seek}=transfer;
      if(steps.some(s=>s.stage==='ioPlate'))throw Error('借出转接板时额外拆了支架');
      const runs=steps.filter(s=>s.stage==='jumper');
      if(runs.length!==2)throw Error('后窗短线没有分成两次搬运');
      for(const s of runs){
        const id=s.peers[0].id,port=id==='jumper-1'?'com':'vga';
        const mark=()=>target(id+'/grip'),plug=()=>target('riser-1/'+port);
        const tail=parts.get(id).getObjectByName('PTG/'+(port==='com'?'ends':'videoEnd'));
        if(!tail||s.turns?.length!==2||s.turns.some(turn=>turn.j.driver.bit!=='hex'))throw Error('缺少六角套筒或模压尾 '+id);
        let home,head,base,slid=false,raised=false;
        for(let i=0;i<95;i++){
          const at=s.start+(s.end-s.start)*(i+.5)/95;
          seek(install?duration-at:at);
          const p=mark(),q=plug().sub(p),r=tail.localToWorld(p.clone().set(0,0,0)).sub(p);
          if(!home){home=p;head=q;base=r}
          if(head.distanceTo(q)>.002||base.distanceTo(r)>.002)throw Error('翻起时插头或模压尾脱离短线 '+id);
          if(p.z-home.z>7&&p.y-home.y<.01)slid=true;
          if(p.y-home.y>1&&!raised){
            // The rim extends 0.58 mm past the grip. The COM opening
            // runs under the locking tongue in front of the rear shelf.
            if(!slid||p.z-.58<(port==='com'?-336.14:-350))throw Error('插座未让开后窗横板或锁扣座就向上提起 '+id);
            raised=true;
          }
        }
        if(!raised)throw Error('未演示短线搬运 '+id);
      }
    }
  });
});

test('单独取放 VGA 时，圆线、模压尾和插座都从 COM 排线旁通过',async t=>{
  const page=await open(t,'raid');
  for(const install of [false,true]){
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(install=>{
      const {Ah,jumpToStop,deskBatch}=access;
      jumpToStop(3);deskBatch('out','riser');
      Ah.select('jumper-2');
      if(install){Ah.singlePart();Ah.select('jumper-2')}
    },install);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.evaluate(install=>{
      const {Ah,target,parts}=access;
      Ah.singlePart();
      const {steps,duration,seek}=transfer,s=steps.find(s=>s.stage==='jumper');
      const sample=t=>seek(install?duration-t:t);
      sample(s.start+.01);
      const grip=id=>target('jumper-'+id+'/grip'),fixed=grip(1),start=grip(2);
      // At the start of the vertical lift, project the actual triangles
      // onto a 0.5 mm grid. Disjoint footprints clear the entire stroke.
      function footprint(id){
        const cells=new Set(),part=parts.get(id),p=fixed.clone();
        part.updateWorldMatrix(true,true);
        part.traverseVisible(m=>{
          if(!m.isMesh)return;
          const {index,attributes:{position:a}}=m.geometry;
          const points=Array.from({length:a.count},(_,i)=>{
            p.fromBufferAttribute(a,i).applyMatrix4(m.matrixWorld);
            return [Math.floor(2*p.x),Math.floor(2*p.z)];
          });
          for(let i=0;i<(index?.count??a.count);i+=3){
            const at=j=>points[index?index.getX(j):j];
            const [x,z]=at(i),[u,v]=at(i+1),[w,h]=at(i+2);
            for(let a=Math.min(x,u,w);a<=Math.max(x,u,w);a++)
              for(let b=Math.min(z,v,h);b<=Math.max(z,v,h);b++)cells.add(a*4096+b);
          }
        });
        return cells;
      }
      for(let i=1;i<=128;i++){
        sample(s.start+(s.end-s.start)*i/128);
        const p=grip(2);
        if(p.y-start.y<.1)continue;
        if(grip(1).distanceTo(fixed)>.001||p.y-start.y>35)throw Error('未在 COM 保持原位时采到上提行程');
        const com=footprint('jumper-1'),vga=footprint('jumper-2');
        if(!com.size||!vga.size||[...vga].some(cell=>com.has(cell)))throw Error('VGA 上提通道穿过 COM 排线');
        return;
      }
      throw Error('未采到 VGA 插座离开后窗的动作');
    },install);
  }
});

for(const storage of ['direct','raid'])test(storage+' 单件从可拔第一头递归到离槽，保留转接板支架和两路光口',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,operationGraph,state,deskSignature,deskBatch,jumpToStop}=access;
    const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+state().blocked)};
    const choose=code=>{
      const b=document.querySelector('#work-choices [data-part-choice="'+code+'"]');
      check(b,'没有 '+state().selected+' '+code);b.click();
    };
    const select=id=>{Ah.select(id);choose('prerequisites')};
    const riser='riser-1',card='ocp-1',main='main-1';
    const intact=()=>['bolt1','bolt2','bolt3','bracket'].every(k=>!state().flags[riser+'/'+k]);
    for(const back of [false,true]){
      const graph=operationGraph(back,state());
      const shift=graph.owners.get(main).find(n=>n.op.key===main+'/clear');
      for(const host of [riser,card]){
        const related=[...(back?shift.next:shift.prev)].filter(n=>n.id===host);
        check(related.length===1&&related[0].op.key===host+(back?'/seat':'/grip'),'主板依赖了附件 '+host);
      }
    }
    const home=deskSignature(state());
    select('nic-1');
    check(state().removed.has('nic-1')&&!state().removed.has('brace-1'),'取 CX-7 多拆了横梁');
    jumpToStop(1);select('gpu-1');
    check(state().removed.has('gpu-1')&&!state().removed.has('gpu-2'),'误取了相邻 H100');
    jumpToStop(0);select(riser);
    check(state().removed.has(riser)&&intact(),'单独提板时拆了支架');
    Ah.select(riser);choose('seat-board');
    check(!state().removed.has(riser)&&intact()&&['com','vga','plug1','plug2'].every(k=>state().flags[riser+'/'+k]),
      '连支架回装时操作了端口');
    jumpToStop(0);select('jumper-1');
    const before=deskSignature(state());
    deskBatch('out','main');
    check(state().removed.has(main)&&intact()&&[1,2].every(n=>!state().flags[card+'/optic'+n]&&!state().flags[card+'/plug'+n]),
      '取主板时误拆支架、光纤或模块');
    deskBatch('back','main');
    check(deskSignature(state())===before,'借还主板改变了原先留下的整板或 COM 短线');
    deskBatch('back','jumper');
    check(deskSignature(state())===home,'最后装回短线没有复位');
  });
});

for(const storage of ['direct','raid'])test(storage+' 画面单取子板底面整线只借托板工位，保留其余插头、测温线与散热器尾线',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,state,jumpToStop,deskSignature,deskBatch,checkStroke,withRaid}=access;
    const leads=withRaid?['wire-20','wire-9','wire-10']:['wire-9'];
    const frame='daughter-1',home=deskSignature(state());
    for(const [i,id] of leads.entries()){
      jumpToStop(0);Ah.select(id);
      const clicked=document.querySelector('#work-choices [data-part-choice="prerequisites"]');
      if(!clicked)throw Error('找不到单根前置入口 '+id);
      const errors=[];
      window.batchStroke=(q,step)=>{
        if(!step.move&&!Object.entries(step.flags??{}).some(([k,v])=>(q.flags[k]||0)!==v))return;
        const denied=checkStroke(q,step);
        if(denied)errors.push(step.key+' '+denied);
      };
      clicked.click();window.batchStroke=null;
      if(errors.length)throw Error(errors.join(', '));
      const q=state();
      if(q.removed.has(frame)||!q.flags[frame+'/prelift']||q.flags['inlet-1/plug']||
        q.flags['sink-1/plug']||q.flags['sink-2/plug'])throw Error('未停在托板工位或误拔了尾线 '+id);
      for(const [j,peer] of leads.entries()){
        if(q.removed.has(peer)!==(j<=i)||!!q.flags[peer+'/pull']!==(j<=i))throw Error('底面层序错误 '+peer);
      }
      const held=deskSignature(q);
      Ah.select('wire-8');
      document.querySelector('#work-choices [data-part-choice="prerequisites"]')?.click();
      if(deskSignature(state())!==held)throw Error('托板时整根上层排线仍可穿过子板');
      deskBatch('back','wire');
      if(deskSignature(state())!==home||state().autoParts.size)throw Error('底面排线回装残留 '+id);
    }
  });
});
