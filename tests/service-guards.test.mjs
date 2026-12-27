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
  window.lab={Ah,deskBatch,deskSignature,jumpToStop,cablePick,deskLinks,deskGroups,resolveBatch,An,lessons,ov,
    blankPieces,blankControls,fastSelect,
    docking:()=>l.docking()||!!dockAction||!!P,
    delayedPan(){
      st('rear');
      const start=P.start;
      return [20,387,404].map(dt=>{
        cancelAnimationFrame(M);
        if(dt===387)L=0; // The renderer clock is reset on WebGL loss.
        St(start+dt);
        return P?Math.round(start+dt-P.start):null;
      });
    },
    platePoint(key){
      const p=blankControls.get(key).g.localToWorld(new I(4,1,-.55));
      const y=p.y,b=e.getBoundingClientRect();
      p.project(o);
      return [b.x+(p.x+1)*_/2,b.y+(1-p.y)*m/2,y];
    },
    state:()=>re,op:()=>currentOp(re),pass:()=>pending?.pass,distance:()=>a.getDistance(),walk:()=>walkKeys.size,
    go(lesson,phase,key){
      Ah.training(true,lesson,phase);
      for(let steps=0;currentOp(re)?.key!==key;steps++){
        if(steps>An.length)throw Error(lesson+' step not reached: '+key);
        if(!currentOp(re)||re.blocked)throw Error(re.blocked||lesson+' '+phase+' '+key);
        Ah.togglePart();
      }
    },
    ray(x,y){const q=Ot({clientX:x,clientY:y});return [p.pick(q.x,q.y,_,m),p.surfaceKey()]},
    socket(name,u=0,v=0,z=0){
      const {owner,local,width,height,depth}=harnessSockets.get(name);
      return owner.localToWorld(new I(u*width,v*height,z+depth).applyMatrix4(local.clone().invert()));
    },
    socketChecks(){
      const names=activeHarness.flatMap(h=>[h.id+'/a',
        ...captiveFanIds.includes(h.id)?[]:[h.id+'/b'],...h.branch?[h.id+'/branch']:[]]);
      for(const name of names){
        const end=cableBySurface.get(name);
        if(!end||!harnessSockets.has(name))throw Error('缺少座口或动作 '+name);
        const cases=[[0,0,1],[-.49,.49,1],[.45,-.48,1],[.52,.02,1],[0,-.515,1],[0,0,-1],[0,0,1,true],[0,0,1,false,-1.5]];
        for(const [i,[x,y,dir,seated,clearance=5]] of cases.entries()){
          const origin=this.socket(name,x+.04,y,dir*55),at=this.socket(name,x,y);
          const distance=origin.distanceTo(at),direction=at.sub(origin).normalize();
          const pick={surfaceKey:()=>'',hitRay:()=>({origin,direction}),hitDistance:()=>distance+clearance};
          const state={...re,flags:{[end.flag]:Number(!seated)}};
          const hit=fixedHarnessEnd(state,pick,null,l.parts,.3);
          if(hit!==(i<3?end:undefined))throw Error(name+' 案例 '+i+' 实际 '+hit?.flag);
        }
      }
      return [names.length,harnessSockets.size];
    },
    socketCenter(key){
      const at=this.socket(key).project(o),r=e.getBoundingClientRect();
      return [r.x+(1+at.x)*_/2,r.y+(1-at.y)*m/2];
    },
    port(jack){
      const [id,side]=jack.split('/'),item=rackLinkById(id);
      const flag=side==='near'?item.nearKey:item.farKey;
      const entry=side==='near'&&item.type!=='ac'&&cableByCode.get(flag).insert;
      const mark=targets.get(entry?entry.key:'patch/'+jack);
      const v=(entry?mark.g.localToWorld(mark.point.clone()):mark.face.clone()).project(o);
      const box=e.getBoundingClientRect();
      return {xy:[box.x+(1+v.x)*_/2,box.y+(1-v.y)*m/2],name:item.name,
        flags:rackLinks.flatMap(c=>[c.nearKey,c.farKey]).filter(k=>re.flags[k]),flag};
    },
    optical(n=1){
      const part=joints.get('ocp-1/optic'+n).g,bounds=new ln().setFromObject(part,true);
      const v=bounds.getCenter(new I()).project(o),rect=e.getBoundingClientRect();
      const xy=[rect.x+(1+v.x)*_/2,rect.y+(1-v.y)*m/2];
      const ports=[1,2].map(n=>['plug','bail','optic'].map(k=>+!!re.flags['ocp-1/'+k+n]).join(''));
      return {xy,ports,y:bounds.min.y,camera:[...o.position.toArray(),...a.target.toArray()],
        surface:this.ray(...xy)[1],key:currentOp(re)?.key};
    },
    camera:()=>[...o.position.toArray(),...a.target.toArray(),o.fov],
    datum(id){
      const part=l.parts.get(id),drive=joints.get(id+'/ssd')?.g;
      return {body:part.getWorldPosition(new I()).toArray(),drive:drive?.getWorldPosition(new I()).toArray(),
        parked:part.userData.parked===true,cart:l.workbench.driveCart.visible};
    },
    point(key=currentOp(re).key){
      const cap=nvCapInfo(key);
      if(cap){
        const root=re.flags[key]?joints.get(key).g:l.workbench.covers.find(c=>c.key===key).q;
        const v=new ln().setFromObject(root,true).getCenter(new I()).project(o),box=e.getBoundingClientRect();
        return [box.x+(1+v.x)*_/2,box.y+(1-v.y)*m/2];
      }
      const target=targets.get(key);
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
    for(const lesson of ['wiring','battery','riser']){
      const lift=lab.lessons.get(lesson).steps.find(op=>op.key==='daughter-1/lift');
      const leads=raid?'20、09、10':'09';
      check(lift?.text.includes('底面的 '+leads+' 号线均已脱离子板'),lesson+' 子板底面配线说明错误');
    }
    check(links.filter(([a,b])=>a==='wire-43'&&/^(nic|gpu)-/.test(b)).map(([,b])=>b).join()==='gpu-4','43 号线仅经过 S4 下方');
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
    cablePick('wire-43/pull');check(!state().blocked,'子板 STBY PWR 不在板卡下方');
    cablePick('wire-43/lift');check(state().blocked?.includes('H100 4'),'S4 挡住待机线主板端');
    for(const lesson of ['battery','riser']){
      for(const phase of ['out','back']){
        Ah.training(true,lesson,phase);
        const ids=lab.An.flatMap(op=>op.demo?op.demo.passes.flat().map(a=>a.part):[op.part]);
        check(!ids.includes('fan-1'),lesson+' 无需从架中抽出单个风扇');
        for(const id of ['wire-44','wire-45','raid-1'])
          check(ids.includes(id)===raid,lesson+' '+phase+' 课程依赖不符 '+id);
        Ah.training(false);
      }
      Ah.reset();deskBatch('out',lesson);
      check(!state().removed.has('fan-1'),lesson+' 无需从架中抽出单个风扇');
      check(state().removed.has('raid-1')===raid,lesson+' 阵列卡关联拆卸不符');
      for(const id of ['wire-44','wire-45'])check(!!state().flags[id+'/lift']===raid,lesson+' 阵列卡端未脱开');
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
      const requested=new Set([id]);
      if(id==='ocp-1'){
        // The bare card retains its ports. The group also includes both
        // optical modules and their LC plugs.
        const body={...s},cardLog=new Map();
        resolveBatch(body,new Set([id]),true,groups,deskLinks(groups),false,cardLog);
        if(cardLog.size||!body.flags[flag])throw Error('操作卡体改变光口 '+flag);
        requested.add(id+'/optic1');requested.add(id+'/optic2');
      }
      resolveBatch(q,new Set([id]),true,groups,deskLinks(groups),false,log,requested);
      if([...log.keys()].join()!==flag||q.cursor[id])throw Error(flag+' 多余动作 '+[...log.keys()]);
      deskBatch('back',id.split('-')[0]);
      if(state().flags[flag]||state().cursor[id]||state().removed.size)throw Error('没有复原 '+flag);
    }
  });
});

async function frame(page){
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
}

// Project the real mesh, then find a foreground fragment near its anchor.
// This uses mouse events so a misplaced overlay can fail the check.
async function hitSurface(page,key,surfaces=[key],ring=false){
  await frame(page);
  const xy=await page.evaluate(([key,keys,ring])=>{
    const [u,v]=lab.point(key);
    for(let r=0;r<=10;r+=.25)for(let i=0;i<24;i++){
      const x=u+r*Math.cos(i*Math.PI/12),y=v+r*Math.sin(i*Math.PI/12);
      if(!keys.includes(lab.ray(x,y)[1]))continue;
      const top=document.elementFromPoint(x,y);
      if(ring?top?.closest('#hotspot'):top?.matches('canvas'))return [x,y];
    }
  },[key,surfaces,ring]);
  assert.ok(xy,'未找到对应实物 '+key);
  await page.mouse.click(...xy);
  await frame(page);
}

test('机架里对准板卡操作时，实点 OSFP 拉环与插壳、五个空口都不跳到配线面板',async t=>{
  const page=await open(t);
  await page.setViewportSize({width:1440,height:900});
  await page.locator('#rack').click();
  await page.locator('.part-row[data-part="nic-1"]').click();
  await page.evaluate(()=>{if(lab.state().labels)lab.Ah.toggleLabels()});
  async function stroke(key){
    await frame(page);
    const {xy,active}=await page.evaluate(()=>({xy:lab.point(),active:lab.op()?.key}));
    assert.equal(active,key);
    await page.mouse.click(...xy);
    await frame(page);
    assert.equal(await page.evaluate(()=>lab.state().patch),null,'不应切换到机柜线缆 '+key);
  }
  await stroke('nic-1/tab');
  await stroke('nic-1/plug');
  assert.deepEqual(await page.evaluate(()=>['tab','plug'].map(k=>lab.state().flags['nic-1/'+k])),[0,1]);
  await page.evaluate(()=>{
    for(const name of ['lan1','lan2','lc1','lc2']){
      lab.Ah.patch(name+'/near');lab.Ah.togglePart();
    }
  });
  for(let i=0;i<5;i++)await page.locator('#slide').click();
  for(const [board,keys] of [['riser-1',['jack2','jack1']],['ocp-1',['jack2','jack1']],['nic-1',['port']]]){
    await page.evaluate(id=>lab.Ah.select(id,true),board);
    for(const key of keys){
      await stroke(board+'/'+key);
      const flag=board+'/plug'+(key==='port'?'':key.at(-1));
      assert.equal(await page.evaluate(k=>lab.state().flags[k],flag),0,flag);
    }
  }
});

test('关闭标注时，机架 18 个空插口能按实际落点逐一接回',async t=>{
  const page=await open(t);
  const ids=['ac1','ac4','ac2','ac3','lan2','lan1','lc2','lc1','ib'];
  await page.evaluate(ids=>{
    lab.Ah.toggleRack();
    if(lab.state().labels)lab.Ah.toggleLabels();
    for(const side of ['far','near'])for(const id of ids){
      const jack=id+'/'+side;
      lab.Ah.patch(jack);
      const {flags,flag}=lab.port(jack);
      if(!flags.includes(flag))lab.Ah.togglePart();
    }
  },ids);
  let count=18;
  for(const id of ids)for(const side of ['near','far']){
    const jack=id+'/'+side;
    await page.evaluate(jack=>lab.Ah.patch(jack),jack);
    await frame(page);
    const before=await page.evaluate(jack=>lab.port(jack),jack);
    assert.equal(before.flags.length,count--,jack);
    await page.mouse.move(...before.xy);
    await frame(page);
    const title=await page.locator('#hover-name').textContent();
    assert.ok(title.includes(before.name),jack+' 误标为 '+title);
    await page.waitForTimeout(305);
    await page.mouse.click(...before.xy);
    await frame(page);
    const after=await page.evaluate(jack=>lab.port(jack),jack);
    assert.deepEqual(after.flags,before.flags.filter(key=>key!==before.flag),jack);
  }
});

for(const storage of ['direct','raid'])test(storage+' 拾取机内空座时排除装配中、背面、越界与遮挡，实点八个 FAN 插座分别回装',async t=>{
  const page=await open(t,storage);
  const size=storage==='direct'?92:95;
  assert.deepEqual(await page.evaluate(()=>lab.socketChecks()),[size,size]);
  await page.evaluate(()=>{
    const {Ah,An,op,state}=lab;
    Ah.training(true,'backplane','back');
    for(let i=0;i<An.length&&!op()?.fanPlugs;i++)Ah.togglePart();
    if(!op()?.fanPlugs)throw Error('未到整架复接步骤');
    Ah.training(false);
    if(state().labels)Ah.toggleLabels();
  });
  for(let i=0;i<8;i++){
    const wire='wire-'+(29+i);
    await page.evaluate(w=>lab.cablePick(w+'/lift',true),wire);
    await frame(page);
    const xy=await page.evaluate(w=>lab.socketCenter(w+'/a'),wire);
    await page.mouse.move(...xy);
    await frame(page);
    assert.equal(await page.locator('#hover-name').textContent(),'FAN'+(i+1));
    await page.waitForTimeout(305);
    await page.mouse.click(...xy);
    await frame(page);
    const heads=await page.evaluate(()=>Array.from({length:8},(_,j)=>!!lab.state().flags['wire-'+(29+j)+'/lift']));
    assert.deepEqual(heads,heads.map((_,j)=>j>i));
  }
});

test('合并操作中退课会松开弹片，保留已拔端、已翻开的拉环与盘托把手',async t=>{
  const page=await open(t);
  for(const [lesson,entry,pass,resume] of [
    ['ocp','ocp-1/tab1',6,'ocp-1/tab2'],
    ['lid','lid/release',2,'lid/release'],
    ['fan','fan-1/release',2,'fan-1/release'],
    ['u2','drive-1/release',2,'drive-1/handle']
  ]){
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(([lesson,entry])=>{lab.Ah.reset();lab.go(lesson,'both',entry)},[lesson,entry]);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.locator('#toggle').click();
    await page.waitForFunction(pass=>lab.pass()===pass,pass);
    const result=await page.evaluate(()=>{
      document.querySelector('#exit').click();
      const {selected,flags,busy,step,blocked}=lab.state();
      const stem=selected==='cover-1'?'lid':selected;
      const held=Object.keys(flags).filter(k=>flags[k]&&k.startsWith(stem+'/')&&/\/(release2?|tab[12]?)$/.test(k));
      return [busy,step,blocked,held,lab.op()?.key,lab.optical().ports,!!flags['drive-1/handle']];
    });
    assert.deepEqual(result.slice(0,5),[false,null,null,[],resume]);
    if(lesson==='ocp')assert.deepEqual(result[5],['111','000']);
    if(lesson==='u2')assert.ok(result[6]);
  }
});

test('低倍后视下 P1 操作环覆盖 P2 时，按实际拉环、LC 空口和网线弹片切换',async t=>{
  const page=await open(t);
  for(const action of ['bail','optic','jack']){
    await page.evaluate(action=>{
      const {Ah,cablePick}=lab;Ah.reset();
      for(const n of [1,2]){
        cablePick('ocp-1/plug'+n,true);
        Ah.togglePart();Ah.togglePart();
      }
      cablePick(action==='jack'?'ocp-1/plug1':'ocp-1/optic1',true);
      if(action==='optic')Ah.togglePart();
      Ah.view('rear');
    },action);
    for(let i=0;i<3;i++){await frame(page);await page.evaluate(()=>lab.Ah.zoom(-1))}
    await hitSurface(page,'ocp-1/bail2',['ocp-1/bail2'],true);
    const state=await page.evaluate(()=>[lab.state().cableEnd,lab.optical().ports]);
    assert.deepEqual(state,['ocp-1/bail2',[action==='optic'?'110':'100','100']],action);
  }
  await page.evaluate(()=>{
    const {Ah}=lab;Ah.reset();Ah.toggleRack();
    for(const n of [2,1]){Ah.patch('lc'+n+'/near');Ah.togglePart()}
    Ah.view('rear');
  });
  await hitSurface(page,'ocp-1/jack2',['ocp-1/jack2'],true);
  assert.deepEqual(await page.evaluate(()=>[lab.state().patch,lab.optical().ports]),['lc2/near',['100','100']]);
  for(const [id,second] of [['ocp-1','lc2/near'],['riser-1','lan2/near']]){
    await page.evaluate(id=>{
      const {Ah,state}=lab;Ah.reset();if(!state().rack)Ah.toggleRack();
      if(state().labels)Ah.toggleLabels();
      Ah.select(id);Ah.togglePart();Ah.view('rear');
    },id);
    assert.equal(await page.evaluate(id=>lab.state().flags[id+'/tab1'],id),1);
    await hitSurface(page,id+'/tab2',['patch/'+second]);
    assert.deepEqual(await page.evaluate(id=>{
      const s=lab.state();return [s.patch,...['tab1','plug1','tab2','plug2'].map(key=>!!s.flags[id+'/'+key])];
    },id),[second,false,false,false,false]);
  }
});

test('网卡离机时定位仍指向桌上单只模块，归还主板后保留这只模块的插回方向',async t=>{
  const page=await open(t);
  for(const n of [1,2]){
    await page.evaluate(n=>{
      const {Ah,cablePick,deskBatch,state}=lab;Ah.reset();
      if(state().labels)Ah.toggleLabels();
      for(const key of ['plug','optic']){
        cablePick('ocp-1/'+key+n,true);Ah.togglePart();Ah.togglePart();
      }
      Ah.select(null);deskBatch('out','main');Ah.tableView(true);
    },n);
    await frame(page);
    const module=()=>page.evaluate(n=>lab.optical(n),n);
    await page.mouse.click(...(await module()).xy);
    if(n===1)await page.keyboard.press('f');
    else await page.locator('#focus').click();
    await frame(page);
    const pose=await module();
    assert.equal(pose.key,'ocp-1/bail'+n);
    assert.equal(pose.surface,'ocp-1/optic'+n);
    const box=await page.locator('#stage canvas').first().boundingBox();
    assert.ok(Math.abs(pose.xy[0]-box.x-box.width/2)<box.width*.12);
    await page.mouse.click(...pose.xy);
    await frame(page);
    assert.equal((await module()).ports[n-1],'111','定位后复点模块不应替用户合环');
    await page.locator('#work-step').click();await frame(page);
    assert.equal((await module()).ports[n-1],'101');
    const resume=await page.evaluate(()=>{
      const {Ah,deskBatch}=lab;
      Ah.select(null);deskBatch('back','main');Ah.select('ocp-1');
      return lab.op().key;
    });
    assert.equal(resume,'ocp-1/cage'+n);
  }
});

test('桌上两只 SFP28 分别抬起、合环和入笼，点错空笼的 LC 不切走镜头',async t=>{
  const page=await open(t);
  await page.evaluate(()=>{
    const {Ah,cablePick}=lab;
    for(const n of [1,2])for(const end of ['plug','optic']){
      cablePick('ocp-1/'+end+n,true);
      Ah.togglePart();Ah.togglePart();
    }
    Ah.tableView(true);
    if(lab.state().labels)Ah.toggleLabels();
  });
  await frame(page);
  const inspect=()=>page.evaluate(()=>lab.optical());
  const table=await inspect();
  assert.deepEqual(table.ports,['111','111']);
  assert.equal(table.surface,'ocp-1/optic1');
  for(const [i,next] of ['bail1','cage1','jack1'].entries()){
    if(i===0)await page.mouse.click(...table.xy);
    else{
      // These are intentional, consecutive presses in the same row.
      if(i===2)await page.waitForTimeout(310);
      await page.locator('#work-step').click();
    }
    await frame(page);
    const current=await inspect();
    assert.equal(current.key,'ocp-1/'+next);
    assert.deepEqual(current.ports,[['111','101','100'][i],'111']);
    if(i<2){
      assert.deepEqual(current.camera,table.camera);
      assert.ok(Math.abs(current.y-table.y-5)<.2);
    }
  }
  const ready=await inspect();
  await hitSurface(page,'ocp-1/plug2',['ocp-1/plug2','lead/lc2']);
  const denied=await inspect();
  assert.equal(denied.key,ready.key);
  assert.deepEqual(denied.ports,ready.ports);
  assert.deepEqual(denied.camera,ready.camera);
  await hitSurface(page,'ocp-1/plug1',['ocp-1/plug1','lead/lc1']);
  assert.deepEqual((await inspect()).ports,['100','111'],'选择游离插头时不应接回光纤');
  await hitSurface(page,'ocp-1/plug1',['ocp-1/plug1','lead/lc1']);
  assert.deepEqual((await inspect()).ports,['100','111'],'复点插头不能替用户选择接回');
  assert.match(await page.locator('#work-step').innerText(),/接回 P1/);
  await page.locator('#work-step').click();
  await frame(page);
  assert.deepEqual((await inspect()).ports,['000','111']);
});

test('从桌面点托架和背板螺钉仅操作原孔，换点同盘位的另一件不会装回整托',async t=>{
  const page=await open(t,'direct');
  for(const key of ['drive-21/bolt4','backplane-1/bolt4']){
    const count=await page.evaluate(key=>{
      const {Ah,jumpToStop,deskBatch,state}=lab;
      if(key.startsWith('drive-')){
        Ah.select('drive-21');
        for(let i=0;i<5;i++)Ah.togglePart();
      }else{
        jumpToStop(1);deskBatch('out','bpframe');
      }
      Ah.tableView(true);
      if(state().labels)Ah.toggleLabels();
      return state().removed.size;
    },key);
    await hitSurface(page,key);
    assert.deepEqual(await page.evaluate(()=>[lab.state().fastKey,lab.op().key]),[key,key]);
    // Keep consecutive physical turns outside the double-click guard.
    await page.waitForTimeout(310);
    await hitSurface(page,key);
    assert.deepEqual(await page.evaluate(key=>[lab.state().flags[key],lab.state().removed.size],key),[1,count]);
  }
  for(const id of ['drive-1','drive-21']){
    await page.evaluate(id=>{
      const {Ah,state}=lab;
      Ah.reset();Ah.select(id);Ah.singlePart();Ah.tableView(true);
      if(state().labels)Ah.toggleLabels();
    },id);
    await hitSurface(page,id+'/face',[id+'/face',id+'/handle']);
    await hitSurface(page,id+'/ssd');
    assert.ok(await page.evaluate(id=>lab.state().removed.has(id)&&lab.state().flags[id+'/ssd'],id));
    await hitSurface(page,id+'/ssd');
    assert.ok(await page.evaluate(id=>lab.state().flags[id+'/ssd'],id),'复点裸盘不应代为装盘');
    await page.locator('#work-piece').click();await frame(page);
    await page.evaluate(id=>{
      const s=lab.state();
      if(!s.removed.has(id)||s.flags[id+'/ssd']||!lab.datum(id).parked||
         Object.keys(s.flags).some(k=>s.flags[k]&&k.startsWith(id+'/')&&/bolt|retainer/.test(k)))
       throw Error('只应把盘体装好并固定在桌上的托架内');
    },id);
    await hitSurface(page,id+'/handle');
    await hitSurface(page,id+'/handle');
    assert.ok(await page.evaluate(id=>lab.state().removed.has(id),id));
    await page.locator('#work-piece').click();await frame(page);
    assert.ok(await page.evaluate(id=>!lab.state().removed.size&&!lab.state().cursor[id],id));
  }
});

test('左侧关机与防静电检查需单独确认，返回时连按或按住回车均不会跳步',async t=>{
  const page=await open(t);
  await page.evaluate(()=>{
    lab.Ah.training(true,'gpu','out');
    if(lab.state().labels)lab.Ah.toggleLabels();
  });
  const stroke=page.locator('#work-step');
  for(const i of [0,2]){
    const title=i?'检查断电与防静电':'确认系统完全关机';
    assert.equal(await stroke.innerText(),title);
    await page.evaluate(()=>lab.Ah.select('psu-4'));
    assert.match(await stroke.innerText(),/^返回/);
    if(i)await stroke.dblclick({delay:75});
    else{
      await stroke.focus();
      await page.keyboard.down('Enter');
      await page.keyboard.down('Enter');
      await page.keyboard.up('Enter');
    }
    assert.equal(await page.evaluate(()=>lab.state().step),i);
    assert.equal(await stroke.innerText(),title);
    await stroke.press('Enter');
    assert.equal(await page.evaluate(()=>lab.state().step),i+1);
    await frame(page);
    assert.equal(await stroke.isVisible(),true);
    assert.equal(await stroke.innerText(),await page.locator('#toggle').innerText());
    if(!i){
      assert.equal(await page.evaluate(()=>lab.op().key),'ac/1');
      await stroke.click();
    }
  }
});

test('桌面预备动作只检查或固定附件，载架、散热器、转接板和 AIOM 从原格连续入机',async t=>{
  const page=await open(t);
  await page.evaluate(()=>{
    lab.jumpToStop(5);
    lab.Ah.select('main-1');lab.Ah.singlePart();
    lab.deskBatch('back','jumper');
  });
  for(const [id,op] of [['cpu-2','guide'],['sink-2','seat'],['riser-1','seat'],['ocp-1','seat']]){
    const initial=await page.evaluate(id=>{
      lab.Ah.tableView(false);lab.Ah.select(id);return lab.datum(id).body;
    },id);
    for(let i=0;i<8;i++){
      const {parked,body,key,why}=await page.evaluate(id=>({
        ...lab.datum(id),key:lab.op()?.key,why:lab.state().blocked
      }),id);
      assert.ok(!why,id+' '+why);
      assert.ok(parked&&Math.hypot(body[0]-initial[0],body[2]-initial[2])<.01,id+' '+key);
      if(key===id+'/'+op)break;
      assert.ok(i<7,id+' 没有进入对准步骤');
      await page.locator('#work-step').dispatchEvent('click');
    }
    await page.emulateMedia({reducedMotion:'no-preference'});
    const stroke=await page.evaluate(id=>{
      const at=lab.datum(id).body;
      document.getElementById('work-step').click();
      const motion=lab.state().batchMotion;
      return [motion?.single,motion?.install,Math.hypot(...lab.datum(id).body.map((x,i)=>x-at[i]))];
    },id);
    assert.deepEqual(stroke.slice(0,2),[id,true]);
    assert.ok(stroke[2]<13,id+' 起步跳动 '+stroke[2]);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.waitForFunction(()=>!lab.state().busy);
    await page.evaluate(id=>{
      lab.Ah.select(id);
      if(lab.state().cursor[id])lab.Ah.singlePart();
      const next=id==='riser-1'?'vga':id==='ocp-1'?'bail2':null;
      if(next)lab.Ah.select(id);
      if(lab.state().removed.has(id)||(next?lab.op()?.key!==id+'/'+next:lab.state().cursor[id]))
        throw Error(id+' 未完成 '+lab.state().blocked);
    },id);
  }
});

test('裸板状态下误取未就位部件的螺钉只在原格轻抬，放回主板的握持点避开 FAN1',async t=>{
  const page=await open(t);
  await page.evaluate(()=>{
    lab.jumpToStop(5);
    if(lab.state().labels)lab.Ah.toggleLabels();
  });
  for(const id of ['daughter-1','drive-3','brace-1','main-1']){
    const before=await page.evaluate(id=>{
      lab.Ah.select(null);lab.Ah.tableView(true);
      return {at:lab.datum(id).body,sign:lab.deskSignature(lab.state())};
    },id);
    const key=id+(id==='brace-1'?'/bolt-1-front':id==='main-1'?'/bolt4':'/bolt1');
    await page.evaluate(k=>lab.fastSelect(k,true),key);await frame(page);
    const after=await page.evaluate(id=>({
      at:lab.datum(id).body,sign:lab.deskSignature(lab.state()),choice:lab.state().benchChoice
    }),id);
    assert.equal(after.choice,id);
    assert.equal(after.sign,before.sign);
    const delta=after.at.map((x,i)=>x-before.at[i]);
    assert.ok(Math.hypot(delta[0],delta[2])<.001&&delta[1]>0&&delta[1]<=12.01,JSON.stringify({id,delta}));
  }
  const ray=await page.evaluate(()=>lab.ray(...lab.point()));
  assert.equal(ray[0],'main-1');
  assert.doesNotMatch(ray[1],/^wire-/);
});

for(const mode of ['raid','direct'])test(mode+' CPU 压框打开时，39、40 号两根供电线都能实点主板端解锁、拔出和接回',async t=>{
  const page=await open(t,mode);
  await page.evaluate(()=>{
    const {Ah}=lab;
    lab.jumpToStop(5);
    if(lab.state().labels)Ah.toggleLabels();
    for(const id of ['main-1','cage-1','backplane-1','bpframe-1','wire-40','wire-39']){
      Ah.select(id);Ah.singlePart();
      if(lab.state().removed.has(id))throw Error('未就位 '+id);
    }
  });
  for(const id of ['wire-40','wire-39']){
    await page.evaluate(id=>lab.cablePick(id+'/lift',true),id);
    for(const [suffix,lock,out] of [['clipA',1,0],['a',0,1],['a',0,0]]){
      await frame(page);
      const key=id+'/'+suffix;
      const {pt,surface}=await page.evaluate(()=>{
        const pt=lab.point();return {pt,surface:lab.ray(...pt)[1]};
      });
      assert.equal(surface,key);
      await page.mouse.click(...pt);
      await frame(page);
      assert.deepEqual(await page.evaluate(id=>['clipA','lift','pull'].map(k=>+!!lab.state().flags[id+'/'+k]),id),[lock,out,0]);
      // Each stroke is aimed at nearly the same screen pixel.
      await page.waitForTimeout(310);
    }
  }
});

test('翻面后从螺钉盘取 SATA 底钉，选孔前后盘托都留在桌面原位',async t=>{
  const page=await open(t);
  await page.evaluate(()=>{
    lab.jumpToStop(5);
    if(lab.state().labels)lab.Ah.toggleLabels();
    lab.Ah.tableView(true);
  });
  await hitSurface(page,'drive-3/ssd');
  for(let i=0;i<3;i++)await page.locator('#work-step').dispatchEvent('click');
  await page.evaluate(()=>lab.Ah.tableView(true));await frame(page);
  const before=await page.evaluate(()=>lab.datum('drive-3').body);
  await page.evaluate(()=>lab.fastSelect('drive-3/bolt3',true));
  await frame(page);
  assert.equal(await page.evaluate(()=>lab.op()?.key),'drive-3/bolt3/hole');
  assert.deepEqual(await page.evaluate(()=>lab.datum('drive-3').body),before);
  await page.locator('#work-step').dispatchEvent('click');await frame(page);
  assert.deepEqual(await page.evaluate(()=>lab.datum('drive-3').body),before);
  assert.equal(await page.evaluate(()=>lab.state().flags['drive-3/bolt3']),0);
});

test('换手只选中另一只保护盖，卡上和收纳格复点都只移这一只',async t=>{
  const page=await open(t);
  const caps=['bridge-1/cap2','bridge-2/cap2','bridge-3/cap2'];
  const status=()=>page.evaluate(keys=>{
    const s=lab.state();
    return {live:keys.map(k=>Number(s.flags[k]||0)),member:s.benchMember,
      rest:Object.keys(s.flags).filter(k=>s.flags[k]&&!keys.includes(k)).sort(),removed:[...s.removed]};
  },caps);
  await page.evaluate(()=>{
    lab.jumpToStop(5);
    lab.Ah.select('gpu-2');
    document.querySelector('#work-choices [data-part-choice="caps-on"]').click();
    lab.Ah.select(null);lab.Ah.tableView(true);
    if(lab.state().labels)lab.Ah.toggleLabels();
  });
  await frame(page);
  const start=await status(),camera=await page.evaluate(()=>lab.camera());
  assert.deepEqual(start.live,[1,1,1]);
  await hitSurface(page,caps[0]);await hitSurface(page,caps[2]);
  assert.deepEqual(await status(),{...start,member:caps[2]});
  await hitSurface(page,caps[2]);
  let read=await status();
  assert.deepEqual(await page.evaluate(()=>lab.camera()),camera);
  assert.deepEqual(read.live,[1,1,0]);
  assert.deepEqual(read.rest,start.rest);assert.deepEqual(read.removed,start.removed);
  await page.evaluate(()=>lab.Ah.tableView(true));
  await hitSurface(page,caps[2]);
  assert.equal((await status()).member,caps[2]);
  await hitSurface(page,caps[2]);
  read=await status();
  assert.deepEqual(read.live,[1,1,1]);
  assert.deepEqual(read.rest,start.rest);assert.deepEqual(read.removed,start.removed);
});

test('给离机 H100 补盖时重取 A 或 B，续做只补缺口，不能少盖或跨到回装',async t=>{
  const page=await open(t);
  const keys=['bridge-1/cap1','bridge-2/cap1','bridge-3/cap1'];
  for(const key of keys.slice(0,2)){
    await page.evaluate(()=>{
      const {Ah}=lab;
      lab.jumpToStop(1);
      for(const id of ['brace-1','bridge-1','bridge-2','bridge-3','gpu-1']){Ah.select(id);Ah.singlePart()}
      Ah.select('gpu-1');
      if(!lab.state().removed.has('gpu-1'))throw Error('未能移走 H100');
      document.querySelector('#work-choices [data-part-choice="caps-on"]').click();
      Ah.tableView(true);
      if(lab.state().labels)Ah.toggleLabels();
    });
    await hitSurface(page,key);await hitSurface(page,key);
    await page.evaluate(()=>lab.Ah.select('gpu-1'));
    const buttons=page.locator('#work-choices');
    assert.match(await buttons.innerText(),/装上 NVLink 保护盖 × 1/);
    assert.match(await buttons.innerText(),/取下 NVLink 保护盖 × 2/);
    await buttons.locator('[data-part-choice="caps-on"]').click();
    assert.ok(await page.evaluate(()=>lab.state().removed.has('gpu-1')));
    assert.deepEqual(await page.evaluate(keys=>keys.map(k=>lab.state().flags[k]),keys),[1,1,1]);
  }
});

test('选中处理器或内存后改点压框、导轨和卡扣，不替用户批量回装',async t=>{
  const page=await open(t,'direct');
  await page.evaluate(()=>{
    const {Ah}=lab;
    lab.jumpToStop(1);
    for(const id of ['sink-1','cpu-1','dimm-11']){Ah.select(id);Ah.singlePart()}
    if(lab.state().labels)Ah.toggleLabels();
    Ah.tableView(true);
  });
  for(const [id,points] of [['cpu-1',['force','rail']],['dimm-11',['rear','front','slot']]]){
    const start=await page.evaluate(id=>{
      if(!lab.state().removed.has(id))throw Error('未拆下 '+id);
      lab.Ah.select(id);return lab.deskSignature(lab.state());
    },id);
    for(const name of points){
      const key=id+'/'+name;
      await hitSurface(page,key);
      const result=await page.evaluate(()=>[lab.state().benchMember,lab.deskSignature(lab.state())]);
      assert.deepEqual(result,['socket/'+key,start],key);
    }
  }
  // Repeat with the motherboard itself on the mat. Its sockets must
  // not count as a second pick on the PCB, even after a board selection.
  const start=await page.evaluate(()=>{
    lab.jumpToStop(5);lab.Ah.tableView(true);lab.Ah.select('main-1');
    return lab.deskSignature(lab.state());
  });
  for(const key of ['cpu-1/force','cpu-1/rail','cpu-1/rail','dimm-11/rear','dimm-11/slot']){
    await hitSurface(page,key);
    const actual=await page.evaluate(start=>{
      const s=lab.state();
      return [s.selected,s.benchMember,lab.deskSignature(s)===start];
    },start);
    assert.deepEqual(actual,[key.split('/')[0],'socket/'+key,true],key);
  }
  for(let i=0;i<2;i++){
    const xy=await page.evaluate(()=>lab.point('main-1/carry'));
    assert.equal(await page.evaluate(xy=>lab.ray(...xy)[0],xy),'main-1');
    await page.mouse.click(...xy);await frame(page);
  }
  assert.ok(await page.evaluate(()=>lab.state().removed.has('main-1')));
  await page.locator('#work-piece').click();await frame(page);
  assert.deepEqual(await page.evaluate(()=>{
    const s=lab.state();
    return ['main-1','cpu-1','dimm-11','sink-1'].map(id=>s.removed.has(id));
  }),[false,true,true,true]);
});

test('转接板支架可单独贴回，不插板、不转动螺钉或连接相邻短线',async t=>{
  const page=await open(t);
  const key='riser-1/bracket';
  const initial=await page.evaluate(()=>{
    const {Ah}=lab;lab.jumpToStop(5);
    if(lab.state().labels)Ah.toggleLabels();
    Ah.select('riser-1');Ah.togglePart();
    return [lab.op().key,lab.state().flags];
  });
  assert.equal(initial[0],key);
  await hitSurface(page,key);
  const actual=await page.evaluate(()=>[lab.op().key,lab.state().flags,lab.state().removed.has('riser-1')]);
  assert.deepEqual(actual,['riser-1/bolt3',{...initial[1],[key]:0},true]);
  // Reopen the worktop between turns. Selecting the screw must not
  // pre-position the riser over JSLOT1 while still attaching its bracket.
  for(const n of [2,3,1]){
    const screw='riser-1/bolt'+n;
    const {old,next,active}=await page.evaluate(k=>{
      lab.Ah.select(null);lab.Ah.tableView(true);
      const old=lab.datum('riser-1');
      lab.fastSelect(k,true);
      return {old,next:lab.datum('riser-1'),active:lab.op().key};
    },screw);
    assert.equal(active,screw);
    assert.ok(next.parked);
    assert.deepEqual(next.body,old.body);
    await frame(page);
    await page.mouse.click(...await page.evaluate(()=>lab.point()));
    assert.equal(await page.evaluate(k=>lab.state().flags[k],screw),0);
    await page.waitForTimeout(300);
  }
  assert.equal(await page.evaluate(()=>lab.op().key),'riser-1/seat');
});

test('机架退课后重新选盘，翻面、开两侧扣、取出盘体都留在原车位',async t=>{
  const page=await open(t);
  const id='drive-1';
  const lesson=await page.evaluate(id=>{
    const {Ah}=lab;
    lab.go('all','out',id+'/face');
    Ah.toggleRack();
    if(lab.state().labels)Ah.toggleLabels();
    return lab.datum(id);
  },id);
  assert.ok(lesson.cart&&lesson.parked);
  const left=await page.evaluate(id=>{lab.Ah.training(false);return lab.datum(id)},id);
  assert.deepEqual(left,lesson);
  await page.evaluate(id=>{lab.Ah.tableView(true);lab.Ah.select(id);lab.Ah.togglePart()},id);
  await hitSurface(page,id+'/retainer1');
  assert.equal(await page.evaluate(()=>lab.op().key),id+'/retainer-1');
  await hitSurface(page,id+'/retainer-1');
  await hitSurface(page,id+'/ssd');
  const end=await page.evaluate(id=>[lab.datum(id),!!lab.state().flags[id+'/ssd']],id);
  assert.ok(end[0].cart&&end[0].parked&&end[1]);
  assert.ok(Math.abs(end[0].body[2]-lesson.body[2])<30);
  assert.ok(end[0].drive[2]>lesson.drive[2]+250);
});

test('换选后从压框、导轨、内存卡扣和空槽回到对应部件',async t=>{
  const page=await open(t);
  for(const [part,key] of [['cpu-1','force'],['cpu-1','rail'],['dimm-11','rear'],['dimm-11','slot']]){
    const target=part+'/'+key;
    await page.evaluate(([part,key])=>{
      const {Ah,state,jumpToStop}=lab;
      jumpToStop(1);
      if(part.startsWith('cpu-')){
        Ah.select('sink-1');Ah.singlePart();Ah.select(part);Ah.togglePart();
        if(key==='rail')Ah.togglePart();
      }else if(key==='slot'){
        Ah.select(part);Ah.singlePart();
      }
      Ah.select('main-1');Ah.view('top');
      if(state().labels)Ah.toggleLabels();
    },[part,key]);
    const joints=await page.evaluate(()=>lab.state().flags);
    await hitSurface(page,target);
    assert.equal(await page.evaluate(()=>lab.state().selected),part,target);
    assert.deepEqual(await page.evaluate(()=>lab.state().flags),joints);
  }
});

test('散热器成组操作的六个工具孔在宽屏下均能看见螺钉',async t=>{
  const page=await open(t);
  await page.setViewportSize({width:1920,height:1080});
  for(const phase of ['out','back']){
    await page.evaluate(phase=>{
      lab.Ah.training(false);lab.Ah.reset();
      lab.go('paste',phase,'sink-1/bolt'+(phase==='out'?6:1));
    },phase);
    await frame(page);
    for(let i=1;i<=6;i++){
      const key='sink-1/bolt'+i;
      assert.equal(await page.evaluate(k=>lab.ray(...lab.point(k))[1],key),key);
    }
  }
});

test('机尾缩远后，在 LAN1 的操作环内点击 LAN2 不会拔错或接错线',async t=>{
  const page=await open(t);
  for(const loose of [false,true]){
    await page.evaluate(loose=>{
      const {Ah,cablePick,state}=lab;
      Ah.reset();
      if(!state().labels)Ah.toggleLabels();
      if(loose)for(const n of [1,2]){
        cablePick('riser-1/plug'+n,true);Ah.togglePart();Ah.togglePart();
      }
      cablePick('riser-1/plug1',true);Ah.view('rear');
    },loose);
    await frame(page);
    for(let i=0;i<5;i++){
      await page.evaluate(()=>lab.Ah.zoom(-1));
      await frame(page);
    }
    const key=loose?'riser-1/jack2':'riser-1/tab2';
    await hitSurface(page,key,[key],true);
    assert.deepEqual(await page.evaluate(()=>{
      const s=lab.state();
      return [s.cableEnd,...['tab1','tab2','plug1','plug2'].map(k=>s.flags['riser-1/'+k]||0)];
    }),['riser-1/plug2',0,0,+loose,+loose]);
  }
});

test('隐藏标注后可直接点击 S8 缺口、电源插座与导轨和上盖',async t=>{
  const page=await open(t);
  for(const [lesson,phase,key] of [
    ['nic','back','nic-1/hole'],['raid','back','raid-1/hole'],
    ['raid','back','raid-1/edge'],['lid','out','lid/slide'],['psu','out','psu-1/input'],
    ...['pins','bay','rail','engage'].map(op=>['psu','back','psu-1/'+op]),
    ['lid','back','lid/home'],['lid','back','lid/bolt1'],['lid','back','lid/track'],
    ['wiring','back','fan-5/seat'],
    ['u2','out','drive-1/number'],['u2','back','drive-1/bay'],
    ['sata','out','drive-21/number'],['sata','back','drive-21/bay'],
    ['sata','back','drive-21/inspect'],['u2','back','drive-1/inspect']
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

test('机架布线时能在伸出的机箱内点中 J17、J18 和风扇盲插座',async t=>{
  const page=await open(t);
  for(const [lesson,key] of [['battery','wire-45/park'],['battery','wire-44/park'],['wiring','fan-5/seat']]){
    const step=await page.evaluate(([lesson,key])=>{
      lab.go(lesson,'back',key);
      if(!lab.state().rack)lab.Ah.toggleRack();
      if(lab.state().labels)lab.Ah.toggleLabels();
      if(!lab.state().rack||!lab.state().extended)throw Error('未拉出机箱');
      return lab.state().step;
    },[lesson,key]);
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

test('开盖即可拔插进风测温线，无需拆风扇、硬盘或支架，收放另计',async t=>{
  for(const storage of ['direct','raid']){
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,state,deskBatch,cablePick,op}=lab,key='inlet-1/plug',route='inlet-1/route';
      function check(ok,message){if(!ok)throw Error(message+' / '+state().blocked)}
      deskBatch('out','cover');
      cablePick(key);
      check(state().selected==='inlet-1'&&!state().blocked,'插头归属错误或被不相关的部件拦截');
      Ah.togglePart();
      check(state().flags[key]&&!state().flags[route]&&state().removed.size===1&&
        !state().cursor['bpframe-1'],'拔插头不应收线或启动支架拆解');
      cablePick(key);Ah.togglePart();
      check(!state().flags[key]&&!state().cursor['bpframe-1'],'单独复插后未恢复');
      Ah.reset();deskBatch('out','main');deskBatch('back','bpframe');
      const notice=document.querySelector('#desk-result')?.textContent;
      check(state().flags[key]&&notice?.includes('主板')&&notice.includes('JIPMB1'),'主板缺位时错误报告接妥');
      deskBatch('back','main');
      check(!state().flags[key]&&!state().cursor['bpframe-1'],'主板复位后漏接');
      for(const id of ['backplane','wiring'])for(const phase of ['out','back']){
        Ah.training(true,id,phase);
        const actions=lab.An.filter(a=>a.part==='inlet-1').map(a=>a.key);
        check(actions.join() === (phase==='out'?[key,route]:[route,key]).join(),'测温线步骤缺失或顺序错误');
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

test('收放测温线时点白色插壳只操作沿壁线束，再点才复插 JIPMB1',async t=>{
  for(const storage of ['direct','raid']){
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,state,deskBatch}=lab;
      deskBatch('out','bpframe');Ah.select('bpframe-1');Ah.singlePart();
      Ah.select('inlet-1',true);
      if(state().labels)Ah.toggleLabels();
    });
    const check=async(plug,route)=>{
      assert.deepEqual(await page.evaluate(()=>{
        const {flags,selected,blocked}=lab.state();
        return [selected,!!flags['inlet-1/plug'],!!flags['inlet-1/route'],!!blocked];
      }),['inlet-1',plug,route,false],storage);
    };
    const shell=async()=>{
      // Distinct presses, beyond the accidental double-click guard.
      await page.waitForTimeout(310);
      await hitSurface(page,'inlet-1/plug');
    };
    await check(true,true);
    await shell();await check(true,false);
    await shell();await check(false,false);
    await shell();await check(true,false);
    await page.evaluate(()=>lab.cablePick('inlet-1/route'));
    await shell();await check(true,true);
  }
});

test('空侧孔命中安装面，微抬标记落在随风扇架移动的导槽',async t=>{
  const page=await open(t);
  for(const [id,key] of [['bpframe-1','bolt1'],['fanframe-1','guide']]){
    const target=id+'/'+key;
    await page.evaluate(([id,target])=>{
      const {Ah,state,deskBatch,op}=lab;
      Ah.reset();deskBatch('out',id==='bpframe-1'?'bpframe':'cover');Ah.select(id,true);
      if(state().labels)Ah.toggleLabels();
      for(let i=0;op()?.key!==target;i++){
        if(i===10||state().blocked)throw Error(state().blocked||op()?.key);
        Ah.togglePart();
      }
    },[id,target]);
    await frame(page);
    await page.mouse.click(...await page.evaluate(()=>lab.point()));
    await frame(page);
    // The sixth and final screw closes the workbench selection.
    assert.deepEqual(await page.evaluate(key=>[lab.state().selected,!!lab.state().flags[key]],target),
      key==='guide'?[id,true]:[null,false]);
  }
});

test('分组先拆桥再拆卡，回装补齐桥片后只合上自动打开且已无阻挡的上盖',async t=>{
  const page=await open(t);
  await page.evaluate(()=>{
    const {Ah,state,jumpToStop}=lab;
    function batch(mode,kind){
      Ah.select(kind+'-1');
      const button=document.querySelector('[data-desk="'+mode+'"][data-scope="'+kind+'"]:enabled');
      if(!button)throw Error('无法操作 '+kind+' '+mode);
      button.click();
    }
    for(const [start,other,expected] of [[0,false,[]],[1,false,['cover-1']],[0,true,['cover-1','fan-1']]]){
      jumpToStop(start);
      batch('out','bridge');
      if(other){Ah.select('fan-1');Ah.singlePart()}
      batch('out','gpu');
      batch('back','gpu');
      const s=state();
      if([...s.removed].sort().join()!==expected.join()||s.autoParts.has('cover-1')!==other)
        throw Error('错误的上盖状态 '+[...s.removed]+' / '+[...s.autoParts]);
      if(!expected.length&&(s.cursor['cover-1']||s.flags['lid/slide']||s.flags['lid/bolt1']||s.flags['lid/bolt-1']))
        throw Error('盖板没有完全锁紧');
    }
    // Borrowing cards to reach the board only returns them to their
    // slots. A manually removed card and the separate bridge job stay out.
    jumpToStop(0);
    batch('out','bridge');
    for(const id of ['brace-1','gpu-1']){Ah.select(id);Ah.singlePart()}
    batch('out','daughter');
    batch('back','daughter');
    const waiting=state();
    const bridges=Array.from({length:12},(_,i)=>'bridge-'+(i+1));
    for(const id of ['cover-1','brace-1','gpu-1',...bridges])
      if(!waiting.removed.has(id))throw Error('提前回装 '+id);
    for(let i=2;i<=8;i++){
      const id='gpu-'+i;
      if(waiting.removed.has(id)||waiting.flags[id+'/seat']||
         !['bolt-1','bolt1','plug'].every(k=>waiting.flags[id+'/'+k]))
        throw Error('借用的显卡应入槽，等装齐三片桥后再锁紧和接电 '+id);
    }
    batch('back','gpu');
    if([...state().removed].sort().join()!=='brace-1,cover-1')throw Error('显卡整组回装不应代装手动取下的横梁');
    batch('back','brace');
    if(state().removed.size||state().autoParts.size)throw Error('横梁锁紧后应合上自动打开的上盖');
  });
});

test('风扇架仍在桌上时，线缆组回装说明待接插头，重复操作保留选择',async t=>{
  const page=await open(t);
  await page.evaluate(()=>{
    const {Ah,state,jumpToStop,deskBatch}=lab;
    const loose=()=>Array.from({length:8},(_,i)=>state().flags['wire-'+(29+i)+'/lift']).filter(Boolean).length;
    const notice=()=>document.querySelector('#desk-result:not([hidden]),#notice.shown')?.textContent;
    function back(){
      Ah.select('wire-29');
      document.querySelector('[data-desk="back"][data-scope="wire"]:enabled').click();
      const message=notice();
      if(!message?.includes('风扇架')||!message.includes('8 个风扇主板端')||loose()!==8)throw Error('未说明风扇引线待接 '+message);
    }
    deskBatch('out','fanframe');
    deskBatch('out','wire');
    back();
    back();
    if(state().selected!=='wire-29')throw Error('没有可执行的操作时丢失所选线缆');
    deskBatch('back','fanframe');
    if(loose()||state().removed.size)throw Error('风扇架回装遗漏插头或随件');
    jumpToStop(5);
    back();
    if(!notice()?.includes('H100'))throw Error('同时缺少卡和风扇架时未提示卡端');
  });
});

for(const storage of ['direct','raid'])test(storage+' 后窗备用挡板能从桌面逐块装回，保留卡、保护盖和同槽另一块挡板',async t=>{
  const page=await open(t,storage);
  const [keys,start]=await page.evaluate(()=>{
    const {Ah,blankPieces,jumpToStop,state,deskSignature}=lab;
    jumpToStop(5);
    for(const id of new Set(blankPieces.filter(b=>!b.resident).map(b=>b.id))){
      Ah.select(id);
      document.querySelector('#work-choices [data-part-choice="plates-on"]').click();
    }
    Ah.select(null);
    if(state().labels)Ah.toggleLabels();
    Ah.tableView(true);
    return [blankPieces.filter(p=>!p.resident).map(p=>p.plate),deskSignature(state())];
  });
  assert.equal(keys.length,storage==='raid'?18:17);
  for(const key of keys){
    // Start every stroke from the actual crease beside the ventilation
    // slots. A blue ring, a ray through the slot or panel controls cannot
    // substitute for the pick, including when the plate has risen 5 mm.
    for(const lift of [true,false]){
      await page.evaluate(([key,lift])=>{
        const {Ah,fastSelect,blankControls,state}=lab,b=blankControls.get(key);
        if(lift){fastSelect(b.bolt);Ah.togglePart()}
        Ah.select(null);Ah.tableView(true);
        if(!state().flags[b.bolt]||!!state().flags[key]!==lift)throw Error('挡板初态 '+key);
      },[key,lift]);
      await frame(page);
      const [x,y,height]=await page.evaluate(k=>lab.platePoint(k),key);
      await page.mouse.click(x,y);await frame(page);
      const [fast,x2,y2,h2]=await page.evaluate(k=>[lab.state().fastKey,...lab.platePoint(k)],key);
      assert.equal(fast,key);
      assert.ok(Math.abs(h2-height-(lift?0:5))<.01,key);
      await page.mouse.click(x2,y2);await frame(page);
      if(lift){
        // A loose plate in the slot may be removed OR secured in place.
        assert.ok(await page.evaluate(k=>lab.state().flags[k],key),key+' 复点误拔');
        assert.equal(await page.locator('[data-part-choice="plates-on"]:visible').first().isVisible(),true);
        await page.locator('#work-step').click();await frame(page);
      }
      assert.equal(await page.evaluate(k=>!!lab.state().flags[k],key),!lift,key);
    }
    assert.equal(await page.evaluate(key=>{
      const {Ah,fastSelect,blankControls,deskSignature,state}=lab;
      fastSelect(blankControls.get(key).bolt);Ah.togglePart();
      return deskSignature(state());
    },key),start,key);
  }
});

test('板卡课程不补挡板，桌上单独补位和撤回只用本槽的原螺钉',async t=>{
  const page=await open(t);
  for(const [lesson,id] of [['gpu','gpu-1'],['nic','nic-1'],['raid','raid-1']]){
    await page.evaluate(([lesson,id])=>{
      const {Ah,lessons,jumpToStop,blankPieces,state,deskSignature}=lab;
      const steps=lessons.get(lesson).steps.flatMap(step=>step.demo?.passes.flat()??[step]);
      if(steps.some(op=>op.accessory||op.key?.includes('/blank')))throw Error('换卡时出现多余动作');
      jumpToStop(2);Ah.select(id);
      const start=deskSignature(state());
      document.querySelector('#work-choices [data-part-choice="plates-on"]').click();
      for(const b of blankPieces.filter(b=>!b.resident)){
        const fits=b.id===id;
        if(!!state().flags[b.plate]!==fits||!!state().flags[b.bolt]===fits)throw Error('后窗误操作 '+b.plate);
      }
      document.querySelector('#work-choices [data-part-choice="plates-off"]').click();
      if(deskSignature(state())!==start)throw Error('取回卡体或丢失邻槽的螺钉');
    },[lesson,id]);
  }
});

test('机架电源锁止前误点机侧线头，保留压入动作和拉环位置',async t=>{
  const page=await open(t);
  // The independent rack example starts powered. Moving an intact,
  // unplugged workbench server to the rack would keep its AC inputs off.
  await page.evaluate(()=>lab.jumpToStop(5));
  await page.locator('#rack').click();
  await page.evaluate(()=>{
    const {Ah,state,op}=lab;
    for(let i=1;i<=4;i++){
      Ah.select('psu-4');
      if(!state().blocked?.includes('AC '+i))throw Error('未提示待断开的交流回路');
      Ah.patch('ac'+i+'/far');Ah.togglePart();Ah.select('psu-4');
      if(!state().blocked?.includes('PSU '+i+' 机侧'))throw Error('未提示机侧插头');
      Ah.patch('ac'+i+'/near');Ah.togglePart();
    }
    Ah.select('psu-4');
    for(let k=0;k<5;k++)Ah.togglePart();
    if(!state().removed.has('psu-4'))throw Error('未取出电源 '+state().blocked);
    Ah.tableView(true);Ah.select('psu-4');
    Ah.togglePart();Ah.togglePart();
    if(op()?.key!=='psu-4/rail')throw Error('尚未对准电源仓');
  });
  await frame(page);
  const hot=page.locator('#hotspot');
  await hot.click();await frame(page);
  for(const key of ['engage','handle']){
    await page.evaluate(()=>lab.Ah.patch('ac4/near'));await frame(page);
    assert.deepEqual(await page.evaluate(()=>[lab.op()?.key,lab.state().patch,lab.state().flags['ac/4']]),
      ['psu-4/'+key,null,1]);
    await hot.click();await frame(page);
  }
  assert.equal(await page.evaluate(()=>lab.state().cursor['psu-4']),0);
});

test('桌面复装时从直柱对位回到子板，并从竖起的空架回到原盘位',async t=>{
  const page=await open(t,'direct');
  for(const [id,key] of [['drive-5','bay'],['daughter-1','seat']]){
    await page.evaluate(id=>{
      const {Ah,jumpToStop,deskBatch,state}=lab;
      Ah.reset();jumpToStop(1);
      if(id.startsWith('drive-')){Ah.select(id);Ah.singlePart()}
      else deskBatch('out','daughter');
      Ah.tableView(true);Ah.select(id);Ah.togglePart();
      if(state().blocked)throw Error(state().blocked);
    },id);
    await frame(page);
    assert.equal(await page.evaluate(()=>lab.op()?.key),id+'/'+key);
    await page.locator('#hotspot').click();await frame(page);
    assert.notEqual(await page.evaluate(()=>lab.op()?.key),id+'/'+key);
  }
});

test('双口光模块复插后再次取出，松蓝色螺钉后可继续抽出 OCP 网卡',async t=>{
  const page=await open(t);
  for(const rack of [false,true])for(const first of [1,2]){
    const result=await page.evaluate(({rack,first})=>{
      const {Ah,state,cablePick,fastSelect}=lab;
      const id='ocp-1',key=id+'/bolt';
      Ah.reset();if(!!state().rack!==rack)Ah.toggleRack();
      function stroke(end,n){
        cablePick(id+'/'+end+n,true);
        Ah.togglePart();
        if(!state().patch)Ah.togglePart();
        Ah.select(null);
      }
      for(const n of [1,2]){stroke('plug',n);stroke('optic',n)}
      for(const n of [2,1])stroke('optic',n);
      for(const n of [first,3-first])stroke('optic',n);
      fastSelect(key);Ah.togglePart();Ah.select(null);Ah.select(id);
      const action=lab.op()?.key;
      Ah.singlePart();
      return [action,!!state().flags[key],state().removed.has(id)];
    },{rack,first});
    assert.deepEqual(result,['ocp-1/release',true,true],JSON.stringify({rack,first}));
  }
});

test('短窗口从工作区定位底线，两个插头都能在工具栏上方实点换选',async t=>{
  const page=await open(t);
  for(const [width,height] of [[1024,640],[1280,720]]){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>{
      const {Ah,op,state}=lab;
      Ah.reset();if(state().labels)Ah.toggleLabels();
      Ah.training(true,'riser','back');
      for(let i=0;op()?.key!=='daughter-1/seat';i++){
        if(i>30||!op()||state().blocked)throw Error('未到达子板上方');
        Ah.togglePart();
      }
      Ah.training(false);Ah.togglePart();
    });
    for(const id of ['wire-10','wire-9','wire-20']){
      await page.locator('#work-member').click();await frame(page);
      const stamp=await page.evaluate(()=>lab.deskSignature(lab.state()));
      for(const end of ['a','b']){
        const key=id+'/'+end;
        const [tip,toolbar]=await page.evaluate(k=>[lab.point(k),document.querySelector('.toolbar').getBoundingClientRect().top],key);
        assert.ok(tip[1]<toolbar-5,key+' 被工具栏遮住 '+[tip,toolbar]);
        await hitSurface(page,key,[key,id+'/clip'+end.toUpperCase()]);
        const hand=await page.evaluate(()=>[lab.state().benchMember,lab.deskSignature(lab.state())]);
        assert.deepEqual(hand,['plug/'+id+(end==='a'?'/lift':'/pull'),stamp]);
        assert.match(await page.locator('#work-action').innerText(),/已选插头/);
      }
      await page.locator('#work-piece').click();await frame(page);
    }
  }
});

test('支架六处松开只限制向背板插盘和接线，不挡住机尾四个电源仓',async t=>{
  const page=await open(t);
  await page.evaluate(()=>{
    const {Ah,state}=lab;
    lab.go('backplane','out','bpframe-1/grip');
    Ah.training(false);
    const loose=()=>!state().removed.has('bpframe-1')&&
      [1,2,3,4,5,6].every(n=>state().flags['bpframe-1/bolt'+n]);
    if(!loose())throw Error('未停在拆下六颗螺钉后');
    for(const n of [1,2,3,4]){
      const id='psu-'+n;
      Ah.select(id);Ah.singlePart();
      if(!state().removed.has(id))throw Error(id+' 未取出');
      Ah.tableView(true);Ah.select(id);Ah.singlePart();
      if(state().removed.has(id)||state().cursor[id]||!loose())throw Error(id+' 不能独立复位');
    }
    Ah.tableView(true);Ah.select('drive-1');Ah.singlePart();
    if(!state().removed.has('drive-1')||!loose())throw Error('支架松动时不能强行插盘');
  });
});

test('未锁紧的 H100 可再次提回桌面，若选中螺钉或已开始装桥则保持原步骤',async t=>{
  const page=await open(t);
  await page.evaluate(()=>{
    const {Ah,state,fastSelect,jumpToStop}=lab;
    const piece=id=>{Ah.select(id);Ah.singlePart()};
    const bolt='gpu-1/bolt1';
    jumpToStop(2);
    const off=state().cursor['gpu-1'];
    piece('gpu-1');
    const held=state().cursor['gpu-1'];
    if(!off||!held||state().removed.has('gpu-1')||!state().flags[bolt])throw Error('装卡后应先等桥');
    fastSelect(bolt);Ah.singlePart();
    if(state().cursor['gpu-1']!==held||!state().flags[bolt])throw Error('选螺钉不能搬卡');
    Ah.select(null);piece('gpu-1');
    if(!state().removed.has('gpu-1')||state().cursor['gpu-1']!==off)throw Error('未能退回桌面');
    piece('gpu-1');piece('gpu-2');
    Ah.select('bridge-1');Ah.togglePart();
    const guide=state().cursor['bridge-1'];
    piece('gpu-1');
    if(state().cursor['gpu-1']!==held||state().cursor['bridge-1']!==guide||
       !state().flags[bolt]||state().removed.has('gpu-1'))throw Error('桥正在导槽内');
  });
});

for(const storage of ['direct','raid'])test(storage+' 水平托稳后可原路退板，插入首个底部插头后锁住退板路径',async t=>{
  const page=await open(t,storage);
  await page.evaluate(wire=>{
    const {Ah,state}=lab,board='daughter-1',member=document.getElementById('work-member');
    const piece=document.getElementById('work-piece');
    lab.go('battery','back',board+'/seat');
    Ah.training(false);Ah.togglePart();
    if(state().cursor[board]!==9||member.hidden||piece.hidden||piece.textContent!=='退回桌面')
      throw Error('无底线时允许重新取放子板');
    piece.click();
    if(!state().removed.has(board)||!state().flags[wire+'/pull'])throw Error('子板未回桌或擅动底线');
    Ah.select(board);Ah.singlePart();member.click();
    if(state().cableEnd!==wire+'/pull')throw Error('未选中首个底面插头');
    Ah.togglePart();
    Ah.select(board);Ah.singlePart();
    if(state().removed.has(board)||state().flags[wire+'/pull'])throw Error('牵着线将板提离');
  },storage==='raid'?'wire-10':'wire-9');
});

test('直连机背板缺固定点时，41 号可单独退回桌面且不能向悬空背板施压',async t=>{
  const page=await open(t,'direct');
  await page.evaluate(()=>{
    const {Ah,state}=lab,id='wire-41';
    lab.go('backplane','out','bpframe-1/grip');Ah.training(false);
    const cursor=state().cursor[id];
    Ah.select(id);Ah.singlePart();
    if(!state().flags[id+'/liftB']||state().flags[id+'/liftA']||state().removed.has(id))throw Error('没有停在待插背板端');
    Ah.select(id);Ah.singlePart();
    if(!state().removed.has(id)||state().cursor[id]!==cursor)throw Error('SATA 线无法退回原格');
  });
});

test('从布线与转接板课直接退出，矮窗口仍可分别点中 10 号两端',async t=>{
  const page=await open(t);
  await page.setViewportSize({width:1024,height:576});
  for(const [lesson,rack] of [['wiring',false],['riser',false],['riser',true]]){
    if(lesson==='wiring')await page.setViewportSize({width:1366,height:768});
    await page.evaluate(([id,rack])=>{
      const {Ah,state}=lab;
      lab.go(id,'back','wire-10/a');
      if(state().labels)Ah.toggleLabels();
      if(rack)Ah.toggleRack();
      Ah.training(false);
    },[lesson,rack]);
    await frame(page);
    await page.setViewportSize({width:1024,height:576});
    await frame(page);
    const stamp=await page.evaluate(()=>lab.deskSignature(lab.state()));
    for(const end of ['a','b']){
      const key='wire-10/'+end;
      const gap=await page.evaluate(k=>document.querySelector('.toolbar').getBoundingClientRect().top-lab.point(k)[1],key);
      assert.ok(gap>8,lesson+' 10/'+end+' 被工具栏遮挡');
      await hitSurface(page,key,[key,'wire-10/clip'+end.toUpperCase()]);
      assert.equal(await page.evaluate(()=>lab.deskSignature(lab.state())),stamp);
    }
    await page.locator('#work-piece').click();
    assert.ok(await page.evaluate(()=>!lab.state().removed.has('wire-10')));
  }
});

test('相机在慢帧后继续当前过渡，不把漏掉的行程一次跳完',async t=>{
  const page=await open(t);
  await frame(page);
  await page.emulateMedia({reducedMotion:'no-preference'});
  assert.deepEqual(await page.evaluate(()=>lab.delayedPan()),[20,70,87]);
});

test('关闭标注后挂钩开口和左右空沉孔均可从中心点击，内轨四颗逐颗复位',async t=>{
  const page=await open(t,'direct');
  await page.setViewportSize({width:1024,height:576});
  const center=async key=>{
    await frame(page);
    const pt=await page.evaluate(k=>lab.point(k),key);
    await page.mouse.click(...pt);
    await frame(page);
  };
  await page.evaluate(()=>{
    lab.go('rack-in',undefined,'rail/L/align');
    if(lab.state().labels)lab.Ah.toggleLabels();
  });
  await center('rail/L/align');
  assert.equal(await page.evaluate(()=>lab.op().key),'rail/L/bolt1');
  await center('rail/L/bolt1');
  assert.equal(await page.evaluate(()=>lab.op().key),'rail/L/lock');
  await page.evaluate(()=>{lab.Ah.training(false);lab.Ah.reset()});
  if(!await page.evaluate(()=>lab.state().rack))await page.locator('#rack').click();
  await page.locator('#fast-rail-enter').click({timeout:4000});
  await page.evaluate(()=>{if(lab.state().labels)lab.Ah.toggleLabels()});
  const keys=['rail/L/bolt1','rail/L/bolt2','rail/R/bolt1','rail/R/bolt2'];
  for(const [i,key] of keys.entries()){
    await page.locator('#fast-rail-'+i).click();
    for(const expected of [0,1]){
      // Consecutive holes can be centred on the same pixel. Respect
      // the deliberate 290 ms double-click guard between operations.
      await page.waitForTimeout(305);
      await center(key);
      assert.deepEqual(await page.evaluate(keys=>keys.map(k=>+!!lab.state().flags[k]),keys),
        keys.map(k=>k===key?expected:1),key+' 复位 '+expected);
    }
  }
});

test('退课后 JF1 白色插头顶面命中 42 号 A 端，线身不截走点击',async t=>{
  const page=await open(t);
  await page.evaluate(()=>{
    lab.go('wiring','back','wire-42/carry');
    lab.Ah.training(false);
    if(lab.state().labels)lab.Ah.toggleLabels();
  });
  for(const [width,height] of [[1366,768],[1024,576],[1920,1080]]){
    await page.setViewportSize({width,height});await frame(page);
    assert.deepEqual(await page.evaluate(()=>lab.ray(...lab.point('wire-42/a'))),['wire-42','wire-42/a']);
  }
});


test('矮窗口中引导装回 AIOM 和子板底面的首根线时，定位环仍露在工具栏上方',async t=>{
  const page=await open(t,'direct');
  await page.setViewportSize({width:1024,height:576});
  for(const key of ['wire-19/a','wire-9/a']){
    await page.evaluate(key=>{
      lab.go('wiring','back',key);
      if(!lab.state().labels)lab.Ah.toggleLabels();
    },key);
    await frame(page);
    const gap=await page.evaluate(()=>{
      const ring=document.querySelector('#hotspot');
      return ring.hidden?-1:document.querySelector('.toolbar').getBoundingClientRect().top-ring.getBoundingClientRect().bottom;
    });
    assert.ok(gap>=0,key+' 定位环与工具栏相交 '+gap);
  }
});

test('在独立机架查看背面后，取消选择和装回主板都回到先前的桌面总览',async t=>{
  const page=await open(t);
  await page.setViewportSize({width:1366,height:768});
  await page.locator('#desk-stop-5').click();
  await frame(page);
  const prior=await page.evaluate(()=>lab.distance());
  for(const install of [false,true]){
    await page.evaluate(()=>lab.Ah.select('main-1'));
    await frame(page);
    await page.locator('#rack').click();
    await page.keyboard.press('3');await frame(page);
    await page.locator('#bench').click();await frame(page);
    assert.equal(await page.evaluate(()=>lab.state().selected),'main-1');
    if(install)await page.locator('#work-piece').click();
    else await page.keyboard.press('Escape');
    await frame(page);
    assert.deepEqual(await page.evaluate(()=>{
      const s=lab.state();
      return [s.view,s.table,s.selected,s.removed.has('main-1')];
    }),['top',true,null,!install]);
    assert.ok(Math.abs(await page.evaluate(()=>lab.distance())-prior)<1);
  }
});

test('切换工作台途中点击盘托，抵达后只执行一次，取消选择不补做旧动作',async t=>{
  const page=await open(t);
  for(const mode of ['step','install','cancel','inspect']){
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(()=>{
      const {Ah,state}=lab;
      Ah.reset();Ah.select('drive-2');
      for(let i=0;i<4;i++)Ah.togglePart();
      Ah.select(null);Ah.tableView(true);Ah.select('drive-2');
      Ah.toggleRack();
      if(!state().rack||state().cursor['drive-2']!==4)throw Error('未准备好侧桌托架');
    });
    await frame(page);
    await page.emulateMedia({reducedMotion:'no-preference'});
    const during=await page.evaluate(mode=>{
      const {Ah,state}=lab;
      Ah.toggleRack();
      const labels=state().labels;
      if(mode==='step'){
        Ah.singlePart();Ah.togglePart();Ah.togglePart();
      }else if(mode==='inspect')Ah.togglePart();
      else{
        Ah.togglePart();Ah.singlePart();
      }
      Ah.toggleLabels();
      if(state().labels===labels)throw Error('转场途中未切换标注');
      if(mode==='cancel')Ah.select(null);
      if(mode==='inspect')Ah.inspect();
      return [state().busy,state().cursor['drive-2']];
    },mode);
    assert.deepEqual(during,[false,4]);
    await page.waitForFunction(()=>!lab.docking()&&!lab.state().busy,null,{timeout:12000});
    const result=await page.evaluate(()=>{
      const s=lab.state();
      return [s.cursor['drive-2']||0,s.removed.has('drive-2'),!!s.flags['drive-2/bench']];
    });
    assert.equal(await page.evaluate(()=>!!lab.state().solo),mode==='inspect');
    assert.deepEqual(result,mode==='step'?[5,true,true]:mode==='install'?[0,false,false]:[4,true,false],mode);
  }
});


test('工作台实点转接板与支架可换选，先在桌面固定三钉，再入座并按需接线',async t=>{
  const page=await open(t);
  await page.evaluate(()=>{
    const {Ah,state,deskBatch}=lab;
    deskBatch('out','riser');Ah.tableView(true);
    if(state().labels)Ah.toggleLabels();
  });
  const pick=async (id,key)=>{
    await frame(page);
    const xy=await page.evaluate(([id,key])=>{
      const [u,v]=lab.point(key||id+'/grip');
      for(let r=0;r<24;r+=.5)for(let n=0;n<24;n++){
        const x=u+r*Math.cos(n*Math.PI/12),y=v+r*Math.sin(n*Math.PI/12);
        const [hit,surface]=lab.ray(x,y);
        if(hit===id&&surface===key&&document.elementFromPoint(x,y)?.matches('canvas'))return [x,y];
      }
    },[id,key]);
    assert.ok(xy,'未找到实物 '+(key||id));
    await page.mouse.click(...xy);await frame(page);
  };
  const id='riser-1',key=id+'/bracket',clickBoard=()=>pick(id,''),clickBracket=()=>pick(id,key);
  const read=()=>page.evaluate(()=>{
    const s=lab.state(),id='riser-1';
    return [s.benchMember,s.removed.has(id),...['bracket','bolt1','bolt2','bolt3','seat','com','vga','plug1','plug2'].map(k=>+!!s.flags[id+'/'+k])];
  });
  const detached=[true,1,1,1,1,0,1,1,1,1];
  await clickBoard();
  assert.deepEqual(await read(),[null,...detached]);
  await clickBracket();
  assert.deepEqual(await read(),[key,...detached]);
  assert.match(await page.locator('#work-action > span').innerText(),/支架/);
  await clickBoard();assert.deepEqual(await read(),[null,...detached]);
  await clickBracket();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await clickBracket();
  assert.deepEqual(await read(),[key,...detached]);
  await page.locator('#work-piece').click();
  await page.waitForFunction(()=>!lab.state().busy&&!lab.docking(),undefined,{timeout:25_000});
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.deepEqual((await read()).slice(1),[true,0,0,0,0,0,1,1,1,1]);
  await clickBoard();
  assert.match(await page.locator('#work-action').innerText(),/JSLOT1/);
  await clickBoard();
  assert.equal((await read())[1],true,'复点板体不得代为入座');
  assert.equal(await page.locator('#work-piece').innerText(),'装入 JSLOT1');
  await page.locator('#work-piece').click();await frame(page);
  assert.deepEqual((await read()).slice(1),[false,0,0,0,0,0,1,1,1,1]);
  await page.evaluate(()=>lab.Ah.select('riser-1'));
  assert.equal(await page.locator('#single-part').count(),0);
  await page.locator('#end-riser-1-plug1').click();
  await page.locator('#toggle').dispatchEvent('click');
  assert.deepEqual((await read()).slice(-4),[1,1,0,1]);
});

for(const storage of ['direct','raid'])test(storage+' 单件只回装网卡，已合环的光模块和独立线缆留在原位',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,cablePick,state}=lab;
    const check=(ok,why)=>{if(!ok)throw Error(why+' '+state().blocked)};
    const ports=()=>lab.optical().ports.join();
    deskBatch('out','ocp');Ah.tableView(true);
    Ah.hitOptic('ocp-1/optic2');Ah.hitOptic('ocp-1/optic2');
    check(ports()==='111,111','复点模块改变了拉环');
    document.querySelector('#work-step:not([hidden])').click();
    check(ports()==='111,101','P2 单独合环');
    Ah.hitPiece('ocp-1',false,'ocp-1');Ah.hitPiece('ocp-1',false,'ocp-1');
    check(state().removed.has('ocp-1')&&ports()==='111,101','复点网卡不应装回');
    document.querySelector('#work-piece:not([hidden])').click();
    check(!state().removed.has('ocp-1')&&!state().flags['ocp-1/bolt']&&ports()==='111,101','装裸卡带回光模块或光纤');
    Ah.select('ocp-1');Ah.singlePart();
    check(state().removed.has('ocp-1')&&ports()==='111,101','仅抽出网卡误动附件');
    Ah.select('ocp-1');Ah.singlePart();
    check(!state().removed.has('ocp-1')&&ports()==='111,101','再次装卡带回附件');
    cablePick('ocp-1/optic2');Ah.togglePart();
    check(ports()==='111,100','P2 模块带回 P1 或 LC');
    Ah.togglePart();check(ports()==='111,000','P2 光纤带回 P1');
    Ah.select(null);deskBatch('back','ocp');
    check(ports()==='000,000'&&!state().cursor['ocp-1'],'整组回装未还原');
    deskBatch('out','nic');Ah.select('nic-1');Ah.singlePart();
    check(!state().removed.has('nic-1')&&!state().flags['nic-1/bolt']&&state().flags['nic-1/plug'],'回装网卡误接 OSFP');
    Ah.select('nic-1');Ah.singlePart();
    check(lab.op()?.key==='nic-1/port'&&state().flags['nic-1/plug'],'重复点卡体误接 OSFP');
    Ah.togglePart();check(!state().cursor['nic-1']&&!state().flags['nic-1/plug'],'未能独立接回 OSFP');
  });
});

for(const storage of ['direct','raid'])test(storage+' · 空架可先入机，裸盘和螺钉留在桌面，重新取架后分两次装回',async t=>{
  const page=await open(t,storage);
  for(const id of ['drive-1','drive-21']){
    const base=await page.evaluate(id=>{
      const {Ah,state,datum}=lab;
      Ah.reset();
      const sign=lab.deskSignature(state());
      Ah.select(id);Ah.singlePart();Ah.tableView(true);
      if(state().labels)Ah.toggleLabels();
      return {sign,disk:datum(id).drive};
    },id);
    const carrier=()=>hitSurface(page,id+'/face',[id+'/face',id+'/handle']);
    const disk=()=>hitSurface(page,id+'/ssd');
    const commands=async label=>{
      for(const b of ['#work-piece','#single-part'])assert.match(await page.locator(b).innerText(),label);
    };
    await disk();await commands(/装入托架/);
    await carrier();await commands(/装回空托架/);
    await carrier();
    assert.ok(await page.evaluate(id=>lab.state().removed.has(id),id));
    await page.locator('#work-piece').click();await frame(page);
    const checkEmpty=async()=>{
      const read=await page.evaluate(id=>{
        const s=lab.state();
        return [s.removed.has(id),s.flags[id+'/ssd'],lab.datum(id).drive,
          [1,2,3,4].map(n=>!!s.flags[id+'/bolt'+n]),[1,-1].some(n=>s.flags[id+'/retainer'+n])];
      },id);
      assert.deepEqual(read,[false,1,base.disk,Array(4).fill(id==='drive-21'),false]);
      assert.ok(await page.locator('#desk-back').isEnabled());
    };
    await checkEmpty();
    await disk();await commands(/取出.*空托架/);
    await page.locator('#work-piece').click();await frame(page);
    assert.deepEqual(await page.evaluate(id=>[lab.datum(id).drive,!!lab.state().flags[id+'/ssd'],lab.datum(id).parked],id),[base.disk,true,true]);
    await disk();await disk();
    assert.ok(await page.evaluate(id=>lab.state().flags[id+'/ssd'],id));
    await page.locator('#work-piece').click();await frame(page);
    assert.deepEqual(await page.evaluate(id=>[lab.datum(id).parked,!!lab.state().flags[id+'/ssd']],id),[true,false]);
    await hitSurface(page,id+'/handle');await hitSurface(page,id+'/handle');
    assert.ok(await page.evaluate(id=>lab.state().removed.has(id),id));
    await page.locator('#work-piece').click();await frame(page);
    assert.equal(await page.evaluate(()=>lab.deskSignature(lab.state())),base.sign);
    // Also exercise the global command when there are no carriers left
    // on the mat, so the regular removed count would otherwise be zero.
    await page.evaluate(id=>{
      const {Ah}=lab;Ah.select(id);Ah.singlePart();Ah.tableView(true);
      Ah.hitPiece(id,false,id+'/carrier');Ah.singlePart();
    },id);
    await checkEmpty();
    await page.evaluate(scope=>lab.deskBatch('back',scope),id==='drive-1'?'drive':'all');
    assert.equal(await page.evaluate(()=>lab.deskSignature(lab.state())),base.sign);
  }
});

for(const storage of ['direct','raid'])test(storage+' 从整机递归取 BT1，单动盖、补位板和螺钉不接管被借走的卡',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,jumpToStop}=lab;
    jumpToStop(0);Ah.select('battery-1');
  });
  await page.locator('#work-choices [data-part-choice="prerequisites"]').click({timeout:4000});
  await page.evaluate(()=>{
    const {Ah,state,deskBatch,deskSignature,fastSelect,jumpToStop,blankPieces}=lab;
    const check=(ok,why)=>{if(!ok)throw Error(why+' '+state().blocked)};
    const choice=name=>{
      const b=document.querySelector('#work-choices [data-part-choice="'+name+'"]');
      check(b,'无可选动作 '+name);b.click();
    };
    const id='gpu-1',q=state(),start=deskSignature(q);
    check(q.removed.has('battery-1')&&q.removed.has('daughter-1'),'未按依赖取出电池');
    for(const n of [1,2,3,4,5,6,7,8,11,12,13,14,15,16,17,18]){
      const k='wire-'+n;
      check(q.flags[k+'/pull']&&!q.flags[k+'/lift']&&!q.removed.has(k),'误取主板端 '+k);
    }
    check(!Object.entries(q.flags).some(([k,v])=>v&&/\/(blank|cap)/.test(k)),'取卡后自动加盖或补板');
    Ah.select(id);choice('caps-on');Ah.togglePart();choice('caps-off');
    choice('plates-on');
    const plate=blankPieces.find(p=>p.id===id);
    fastSelect(plate.bolt);Ah.togglePart();choice('plates-off');
    check(deskSignature(state())===start&&state().autoParts.has(id),'操作附件改变卡的状态或归属');
    deskBatch('back','battery');
    const end=deskSignature(state());
    check(state().autoParts.size===0,'归还电池后残留临时部件');
    jumpToStop(0);
    check(deskSignature(state())===end,'回装后未复位');
  });
});

test('OCP 回到卡体入口，已接 LC 的离笼模块在主板借还中保持独立',async t=>{
  const page=await open(t);
  await page.evaluate(()=>{
    const {Ah,cablePick,state,deskBatch,jumpToStop}=lab;
    const id='ocp-1',p=id+'/plug2',m=id+'/optic2';
    const check=(ok,why)=>{if(!ok)throw Error(why+' '+state().blocked)};
    function run(key,n){
      cablePick(key);
      for(let i=0;i<n;i++){check(!state().blocked,key);Ah.togglePart()}
    }
    jumpToStop(0);
    for(const key of [p,m]){
      cablePick(key);
      document.querySelector('#work-choices [data-part-choice="card"]').click();
      check(!state().cableEnd&&!state().blocked&&document.querySelector('#work-piece').textContent.includes('抽出网卡'),'未返回网卡');
    }
    run(p,2);run(m,3);run(p,1);
    check(state().flags[m]&&!state().flags[p],'模块在笼外预接 LC 失败');
    deskBatch('out','main');
    check(state().autoParts.has(id)&&state().removed.has(id),'网卡未记入自动移出的部件');
    deskBatch('back','main');
    check(!state().removed.has(id)&&state().flags[m]&&!state().flags[p],'未能原样归还卡和外接模块');
    run(m,1);
    check(!state().flags[m]&&!state().flags[p]&&!state().cursor[id],'预接模块未入笼');
  });
});

test('分步或连盘抽出托架后，盘身不代选翻面、装回或拆盘',async t=>{
  const page=await open(t,'raid');
  for(const id of ['drive-1','drive-21'])for(const single of [true,false]){
    const before=await page.evaluate(({id,single})=>{
      const {Ah,state,jumpToStop}=lab;
      jumpToStop(0);
      if(state().labels)Ah.toggleLabels();
      Ah.select(id,true);
      if(single){
        for(let i=0;i<4;i++)document.getElementById('work-step').click();
      }else{
        document.querySelector('#work-choices [data-part-choice="drive-tray"]').click();
        Ah.tableView(true);Ah.select(id,true);
      }
      if(state().cursor[id]!==4||!state().removed.has(id))throw Error('未连盘抽出 '+id);
      return lab.deskSignature(state());
    },{id,single});
    for(let n=0;n<2;n++){
      await hitSurface(page,id+'/ssd');
      assert.equal(await page.evaluate(()=>lab.deskSignature(lab.state())),before,id+' 误动');
      assert.equal(await page.locator('#work-piece').innerText(),'连盘装回托架');
      assert.ok(await page.locator('#work-choices [data-part-choice="drive-disk"]').isVisible());
    }
  }
});
