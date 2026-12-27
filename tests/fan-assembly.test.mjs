import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dir=mkdtempSync(join(tmpdir(),'racklab-fan-assembly-'));
let browser;
before(async()=>{
  cpSync(new URL('../dist/',import.meta.url),dir,{recursive:true});
  const assets=join(dir,'assets');
  const file=join(assets,readdirSync(assets).find(name=>/^app\..+\.js$/.test(name)));
  const source=readFileSync(file,'utf8');
  writeFileSync(file,source.replace('  function W() {',`
    window.assembly={Ah,deskBatch,deskSignature,jumpToStop,cablePick,fanOnFrame,fanFrameId,fanFrameModules,fanLoomIds,
      fanGuide,fanFrameStroke,fanFrameContents,fanLoomFan,fanAccessFan,deskGroups,deskLinks,resolveBatch,procedures,An,
      state:()=>re,op:()=>currentOp(re),settle:(s=re)=>l.update(s,true),
      framePoint:(id,key)=>{
        if(P||re.busy)return;
        const {g,point}=targets.get(key),at=g.localToWorld(point.clone()).project(o);
        const canvas=document.querySelector('#stage canvas'),r=canvas.getBoundingClientRect();
        const cx=(1+at.x)*r.width/2,cy=(1-at.y)*r.height/2;
        for(const offset of [3,0,-3,6,-6]){
          const x=cx+offset,y=cy,hit=p.pick(x,y,r.width,r.height),surface=p.surfaceKey();
          if(id==='fan-4'?hit!==id||surface:hit!==fanFrameId||surface!==key)continue;
          if(document.elementFromPoint(x+r.x,y+r.y)===canvas)return [x+r.x,y+r.y];
        }
      },
      fanSeatSurface,seatPoint:()=>{
        if(P||re.busy)return;
        const {g,point}=targets.get('fan-1/seat'),at=g.localToWorld(point.clone()).project(o);
        const r=document.querySelector('#stage canvas').getBoundingClientRect();
        const x=(1+at.x)*r.width/2,y=(1-at.y)*r.height/2;
        if(p.pick(x,y,r.width,r.height)==='wire-35'&&p.surfaceKey()==='wire-35/b')return [x+r.x,y+r.y];
      },
      plugPoint:id=>{
        if(P||re.busy)return;
        const {g,point}=targets.get(id+'/a'),at=g.localToWorld(point.clone()).project(o);
        const canvas=document.querySelector('#stage canvas'),r=canvas.getBoundingClientRect();
        const cx=Math.round((1+at.x)*r.width/2),cy=Math.round((1-at.y)*r.height/2);
        for(let y=cy-5;y<=cy+5;y++)for(let x=cx-5;x<=cx+5;x++){
          if(p.pick(x,y,r.width,r.height)!==id||p.surfaceKey()!==id+'/a'||document.elementFromPoint(x+r.x,y+r.y)!==canvas)continue;
          return [x+r.x,y+r.y];
        }
      },
      leadBody:id=>{
        if(P||re.busy)return;
        const {g,point}=targets.get(id+'/grip'),at=g.localToWorld(point.clone()).project(o);
        const canvas=document.querySelector('#stage canvas'),r=canvas.getBoundingClientRect();
        const cx=Math.round((1+at.x)*r.width/2),cy=Math.round((1-at.y)*r.height/2);
        for(let y=cy-12;y<=cy+12;y++)for(let x=cx-18;x<=cx+18;x++){
          if(p.pick(x,y,r.width,r.height)!==id||p.surfaceKey()||document.elementFromPoint(x+r.x,y+r.y)!==canvas)continue;
          return [x+r.x,y+r.y];
        }
      },
      position:key=>(joints.get(key)?.g??l.parts.get(key)).getWorldPosition(new I())};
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
  await page.waitForFunction(()=>window.assembly);
  return page;
}

for(const storage of ['direct','raid'])test(storage+' 整架升起时主板头留在原位，任意拔插后按剩余数量继续',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,jumpToStop,cablePick,fanOnFrame,fanFrameId:id,fanFrameModules:fans,fanLoomIds:wires,
      fanGuide,fanFrameStroke,fanFrameContents,op,state,position,settle}=assembly;
    const check=(v,msg)=>{if(!v)throw Error(msg+' '+(state().blocked||''))};
    const press=()=>{check(!state().blocked,op()?.key);Ah.togglePart();settle()};
    const unplugged=()=>wires.filter(w=>state().flags[w+'/lift']).length;
    const end=w=>{cablePick(w+'/lift');check(op().key===w+'/a','未选中主板端');press()};
    jumpToStop(1);Ah.select(id);settle();
    const fixed=wires.map(w=>position(w+'/lift'));
    const following=[...fans,...wires.map(w=>w+'/pull')];
    const home=following.map(position);
    for(let i=1;i<=4;i++){
      check(op().key===id+'/bolt'+i,'固定件顺序');
      press();check(!unplugged()&&!state().flags[fanGuide],'螺钉未卸完已提架或拔线');
    }
    check(op().key===fanGuide,'微抬前未卸完螺钉');
    press();
    function held(){
      check(op().fanPlugs&&state().flags[fanGuide]&&!state().removed.has(id),'未微抬就接触插头');
      for(const [i,w] of wires.entries())check(position(w+'/lift').distanceTo(fixed[i])<.001,w+' 主板端随架移动');
      for(const [i,key] of following.entries()){
        const delta=position(key).sub(home[i]);
        check(Math.abs(delta.y-fanFrameStroke)+Math.abs(delta.x)+Math.abs(delta.z)<.001,key+' 未随架升起');
      }
    }
    held();
    end(wires[0]);end(wires[3]);
    Ah.select(id);check(op().key===wires[1]+'/a'&&Object.keys(op().flags).length===6,'未跳过两个已拔插头');
    press();check(unplugged()===8&&op().move===1,'八个插头未全部拔出');
    end(wires[7]);Ah.select(id);
    check(op().key===wires[7]+'/a'&&Object.keys(op().flags).length===1,'接回一只插头后仍能移架');
    end(wires[7]);Ah.select(id);check(op().move===1,'手动拔完不应重复整组动作');
    press();
    check(fanFrameContents.every(k=>fanOnFrame(state(),k)),'分离了不应拆下的模块或线束');
    Ah.select(id);press();
    check(state().flags[fanGuide]&&unplugged()===8,'整架接线前已落座');
    for(const w of [...wires].reverse())end(w);
    Ah.select(id);check(op().key===fanGuide,'手动接完应进入落座步骤');
    end(wires[0]);Ah.select(id);check(op().key===wires[0]+'/a','缺一只主板端仍可落座');
    press();
    check(op().key===fanGuide&&unplugged()===0,'接完后未进入落座步骤');
    for(const [i,w] of wires.entries())check(position(w+'/lift').distanceTo(fixed[i])<.001,w+' 回装后未对正针座');
    press();check(!state().flags[fanGuide]&&op().key===id+'/bolt4','未落座就固定');
    for(let i=0;i<4;i++)press();
    check(fanFrameContents.concat(id).every(k=>!state().cursor[k]&&!state().removed.has(k)),'回装残留');
  });
});

for(const storage of ['direct','raid'])test(storage+' 背板和主板只移开总成，单独拆线座只需对应风扇',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,deskSignature,jumpToStop,fanOnFrame,fanFrameId:id,fanFrameContents:children,
      fanLoomIds:wires,fanLoomFan,deskGroups,deskLinks,state}=assembly;
    const check=(v,msg)=>{if(!v)throw Error(msg+' '+(state().blocked||''))};
    const links=deskLinks(deskGroups());
    for(const w of wires){
      const needs=links.filter(([k,d])=>k===w&&d.startsWith('fan-')).map(([,d])=>d);
      check(needs.join()===fanLoomFan(w),w+' 与风扇座号不匹配');
    }
    for(const kind of ['fanframe','backplane','main','wire','all']){
      Ah.reset();deskBatch('out',kind);
      const full=kind==='wire'||kind==='all';
      check(state().removed.has(id)&&wires.every(w=>state().flags[w+'/lift']),kind+' 未拔完主板端');
      check(children.every(k=>full?state().removed.has(k):fanOnFrame(state(),k)),kind+' 部件关系错误');
      check(wires.every(w=>!!state().flags[w+'/pull']===full&&!!state().flags[w+'/lock/b']===full),kind+' 盲插座状态错误');
      deskBatch('back',kind);
      check(!state().removed.size&&!state().autoParts.size&&children.concat(id).every(k=>!state().cursor[k]),kind+' 回装未复位');
    }
    jumpToStop(1);deskBatch('out','fanframe');
    Ah.select(wires[0]);check(state().blocked?.includes('风扇 4'),'未提离模块就能拔出盲插座');
    Ah.select('fan-4');Ah.singlePart();
    Ah.select(wires[0]);check(!state().blocked,'已提离的风扇仍挡住线座');Ah.singlePart();
    check(children.filter(k=>state().removed.has(k)).sort().join()==='fan-4,wire-29','错拆其他模块');
    Ah.select('fan-4');check(state().blocked?.includes('29 号'),'线座缺失仍可插入风扇');
    Ah.hitPiece(id);Ah.hitPiece(id);
    check(state().blocked?.includes('29 号')&&[id,'fan-4',wires[0]].every(k=>state().removed.has(k))&&
      state().flags[wires[0]+'/pull']&&state().flags[wires[0]+'/lock/b'],'复点架体擅自装回已分离的线座或风扇');
    Ah.select(wires[0]);Ah.singlePart();
    for(const single of [false,true]){
      const wire=wires[0];
      Ah.select(wire);
      // Tightening by hand leaves the unplugged header selected until
      // the operator explicitly requests another removal by the sleeve.
      if(state().cableEnd===wire+'/lift'){
        check(state().blocked?.includes('托回机箱上方'),'压片就位后应先提示托架');
        assembly.cablePick('');
      }
      check(!state().blocked&&state().cursor[wire]===1&&assembly.op().key===wire+'/lock/b','复位压片后未恢复随架取出的状态');
      if(single)Ah.singlePart();
      else for(let i=0;i<3;i++)Ah.togglePart();
      check(state().removed.has(wire)&&state().removed.has(id),'重复取出延长线误操作了整架');
      Ah.select(wire);
      if(single)Ah.singlePart();
      else for(let i=0;i<3;i++)Ah.togglePart();
      check(state().cursor[wire]===1&&state().flags[wire+'/lift']&&!state().flags[wire+'/pull']&&!state().flags[wire+'/lock/b'],'重复装回时提前接了主板端');
    }
    Ah.select('fan-4');check(!state().blocked,'在工作台放稳整架应可装风扇');Ah.singlePart();
    deskBatch('back','fanframe');
    check([...state().removed].join()==='cover-1'&&children.every(k=>!state().cursor[k]),'单件检修后未能回装');
    Ah.select(id);Ah.singlePart();Ah.select('fan-4');Ah.singlePart();
    const before=deskSignature(state());
    Ah.hitPiece(id);Ah.hitPiece(id);
    check(state().selected===id&&deskSignature(state())===before,'复点架体擅自推进了整架回装');
    const whole=document.querySelector('#work-piece');
    check(!whole.closest('[hidden]')&&whole.textContent.trim()==='装回原位','缺少整架回装按钮');
    whole.click();
    check([...state().removed].join()==='cover-1,fan-4'&&state().cursor['fan-4']===assembly.procedures.get('fan-4').split&&
      !state().cursor[id]&&wires.every(w=>!state().flags[w+'/lift']),'回装整架带回了独立拆下的风扇或遗漏随架插头');
  });
});

test('分组操作遵循单件的临时支撑条件，保留手动对位和微抬进度',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>{
    const {Ah,deskBatch,jumpToStop,state,fanFrameId:id,fanFrameModules:fans,fanGuide}=assembly;
    const fan='fan-4',seat=fan+'/seat';
    const check=(v,msg)=>{if(!v)throw Error(msg)};
    for(const bench of [false,true]){
      jumpToStop(1);
      if(bench)deskBatch('out','fanframe');
      Ah.select(fan);Ah.singlePart();
      Ah.select(fan);Ah.togglePart();
      check(state().flags[seat],'未对准导槽');
      Ah.select(id);
      check(state().blocked?.includes('压到底'),'单件可搬动未就位风扇');
      deskBatch(bench?'back':'out','fanframe');
      if(!bench)deskBatch('out','backplane');
      check(state().flags[seat]&&state().removed.has(id)===bench,'分组搬动未就位风扇');
      Ah.select(fan);Ah.togglePart();
      check(!state().flags[seat]&&!state().removed.has(fan),'未能继续原对位动作');
      deskBatch(bench?'back':'out','fanframe');
      check(state().removed.has(id)!==bench,'就位后仍拦截整架');
    }
    jumpToStop(1);Ah.select(id);
    for(let i=0;i<5;i++)Ah.togglePart();
    deskBatch('out','fan');
    check(state().flags[fanGuide]&&!fans.some(k=>state().removed.has(k)),'整架悬空时分组抽出了风扇');
    deskBatch('out','wire');
    check(state().removed.has(id)&&fans.every(k=>state().removed.has(k)),'整架落桌后未能继续分离线座');
    deskBatch('back','all');
    check(!state().removed.size&&!state().flags[fanGuide],'整机回装遗漏');
  });
});

test('桌面上首次点留架的延长线，镜头对准匹配的盲插座压片',async t=>{
  const page=await open(t,'raid');
  await page.setViewportSize({width:1320,height:820});
  await page.evaluate(()=>{
    const {Ah,jumpToStop}=assembly;
    jumpToStop(1);Ah.tableView(true);
    Ah.select('fanframe-1');Ah.singlePart();
    Ah.select('fan-4');Ah.singlePart();
    Ah.tableView(true);
  });
  const point=await page.waitForFunction(()=>assembly.leadBody('wire-29'),null,{timeout:5000});
  await page.mouse.click(...await point.jsonValue());
  await page.waitForFunction(()=>assembly.op()?.key==='wire-29/lock/b'&&!document.querySelector('#hotspot').hidden,null,{timeout:5000});
  const spot=page.locator('#hotspot'),box=await spot.boundingBox();
  assert.ok(box.y>180&&box.y+box.height<697,'压片定位环与顶部或底部工具条重叠');
  await spot.click({timeout:3000});
  assert.equal(await page.evaluate(()=>assembly.op().key),'wire-29/b');
});

for(const labels of [false,true])test('仅操作微抬总成上的一只主板插头 · '+(labels?'定位环':'插壳实物'),async t=>{
  const page=await open(t,'raid');
  const run=async install=>{
    await page.evaluate(({install,labels})=>{
      const {Ah,An,op,state,fanFrameId}=assembly;
      Ah.training(true,'backplane',install?'back':'out');
      for(let i=0;i<An.length&&!op()?.fanPlugs;i++)Ah.togglePart();
      if(!op()?.fanPlugs||state().selected!==fanFrameId)throw Error('训练未到风扇主板端');
      Ah.training(false);
      if(state().labels!==labels)Ah.toggleLabels();
    },{install,labels});
    const snapshot=()=>page.evaluate(()=>{
      const {state,fanLoomIds}=assembly,s=state();
      return [s.selected,s.cableEnd,fanLoomIds.filter(id=>s.flags[id+'/lift']).length];
    });
    const tap=async()=>{
      if(labels)await page.locator('#hotspot').click({timeout:4500});
      else {
        const point=await page.waitForFunction(()=>assembly.plugPoint('wire-29'),null,{timeout:4500});
        await page.mouse.click(...await point.jsonValue());
      }
    };
    if(labels)await page.waitForFunction(()=>document.querySelector('#hotspot').title.includes('选择 FAN1'),null,{timeout:4500});
    await tap();
    assert.deepEqual(await snapshot(),['wire-29','wire-29/lift',install?8:0]);
    await tap();
    assert.deepEqual(await snapshot(),['wire-29','wire-29/lift',install?7:1]);
    const count=await page.evaluate(()=>{
      const {Ah,state,op,fanFrameId,fanLoomIds}=assembly;
      Ah.select(fanFrameId,true);
      if(op().key!=='wire-30/a'||Object.keys(op().flags).length!==7)throw Error('余下插头数量或目标错误');
      document.querySelector('#work-step').click();
      return fanLoomIds.filter(id=>state().flags[id+'/lift']).length;
    });
    assert.equal(count,install?0:8);
  };
  await run(false);await run(true);
});

test('风扇安装退出训练，点定位环和盲插配合面均继续装回，不改动线座压片',async t=>{
  const page=await open(t,'raid');
  await page.setViewportSize({width:1366,height:768});
  for(const labels of [true,false])for(const aligned of [false,true]){
    await page.evaluate(({labels,aligned})=>{
      const {Ah,fanSeatSurface,state}=assembly;
      for(const [wire,side] of [['wire-35','lock/b'],['wire-35','a'],['wire-29','b']]){
        if(fanSeatSurface('fan-1','fan-1/seat',wire,wire+'/'+side))throw Error('把不匹配的线端或螺钉当作风扇座');
      }
      Ah.reset();Ah.training(true,'fan','back');
      if(aligned)Ah.togglePart();
      Ah.training(false);
      if(state().labels!==labels)Ah.toggleLabels();
    },{labels,aligned});
    const point=await page.waitForFunction(()=>assembly.seatPoint(),null,{timeout:5000});
    if(labels)await page.locator('#hotspot').click({timeout:3500});
    else await page.mouse.click(...await point.jsonValue());
    const result=await page.evaluate(()=>{
      const s=assembly.state();
      return [s.selected,s.cursor['fan-1'],s.removed.has('fan-1'),!!s.flags['fan-1/seat'],!!s.flags['wire-35/lock/b'],s.cableEnd];
    });
    assert.deepEqual(result,[aligned?null:'fan-1',aligned?0:4,!aligned,!aligned,false,null]);
  }
});

test('布线课程退出后，复点风扇只选中，按文字核对风扇，实点压片螺钉可直接松开',async t=>{
  const page=await open(t,'raid');
  await page.setViewportSize({width:1366,height:768});
  for(const [id,key] of [['fan-4','fan-4/grip'],['wire-29','wire-29/lock/b']]){
    await page.evaluate(({id,key})=>{
      const {Ah,op,state,An}=assembly;
      Ah.reset();Ah.training(true,'wiring','out');
      for(let i=0;i<An.length&&state().selected!==id;i++)Ah.togglePart();
      if(state().selected!==id)throw Error('训练未到 '+id);
      Ah.training(false);
      if(state().labels)Ah.toggleLabels();
      if(op().key!==key||state().blocked)throw Error(op().key+' '+state().blocked);
    },{id,key});
    const tap=async()=>{
      const point=await page.waitForFunction(([id,key])=>assembly.framePoint(id,key),[id,key],{timeout:5500});
      await page.mouse.click(...await point.jsonValue());
    };
    if(id==='fan-4'){
      const snapshot=()=>page.evaluate(()=>[assembly.state().selected,assembly.op().key,assembly.deskSignature(assembly.state())]);
      const before=await snapshot();
      await tap();await tap();
      assert.deepEqual(await snapshot(),before);
      const step=page.locator('#work-step');
      assert.equal(await step.innerText(),'核对风扇 4');
      await step.click();
    }else await tap();
    const result=await page.evaluate(({id,key})=>{
      const s=assembly.state();
      return [s.selected,s.removed.has('fanframe-1'),s.cursor[id],!!s.flags[key],assembly.op().key];
    },{id,key});
    assert.deepEqual(result,id==='fan-4'?[id,true,1,false,id+'/release']:[id,true,2,true,id+'/b']);
  }
});

for(const storage of ['direct','raid'])test(storage+' 各后排风扇让出一对主板插头，前排盲座不代替后排手位',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,deskBatch,jumpToStop,fanAccessFan,fanLoomFan,cablePick,state,op}=assembly;
    const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+op()?.key+' '+(state().blocked||''))};
    const piece=id=>{Ah.select(id);check(!state().blocked,id);Ah.singlePart()};
    const plug=w=>{cablePick(w+'/lift');check(!state().blocked&&op().key===w+'/a',w);Ah.togglePart()};
    for(let i=0;i<4;i++){
      const a='wire-'+(29+2*i),b='wire-'+(30+2*i),front='fan-'+(4-i),rear='fan-'+(8-i);
      check(fanLoomFan(a)===front&&fanLoomFan(b)===rear&&fanAccessFan(a)===rear&&fanAccessFan(b)===rear,'手位与盲座对应错误');
      jumpToStop(1);piece(front);cablePick(a+'/lift');
      check(state().blocked?.includes('风扇 '+(8-i)),'仅取前排即能拔主板头');
      piece(rear);plug(a);plug(b);
      check(state().flags[a+'/lift']&&state().flags[b+'/lift'],'未拔两头');
      piece(front);check(!state().removed.has(front),'误拦前排落座');
      Ah.select(rear);check(state().blocked?.includes(a.slice(5)+' 号'),'首头仍松动');
      plug(a);Ah.select(rear);check(state().blocked?.includes(b.slice(5)+' 号'),'第二头仍松动');
      deskBatch('back','fan');
      check(!state().flags[b+'/lift']&&[...state().removed].join()==='cover-1','分组回装遗漏插头或风扇');
    }
  });
});

for(const storage of ['direct','raid'])test(storage+' 微抬后外侧主板头脱针即向内收，避让 44 / 45 号束线',async t=>{
  const page=await open(t,storage);
  await page.evaluate(storage=>{
    const {Ah,jumpToStop,fanFrameId,state,position,settle}=assembly;
    jumpToStop(1);Ah.select(fanFrameId);
    for(let i=0;i<5;i++)Ah.togglePart();
    settle();
    const left='wire-36/lift',right='wire-29/lift',l0=position(left),r0=position(right);
    for(const value of [.26,.4,.26,0]){
      const s=state();
      settle({...s,flags:{...s.flags,[left]:value,[right]:value}});
      const a=position(left).sub(l0),b=position(right).sub(r0),clear=value===.4;
      if(Math.abs(a.x-(clear?11:0))>.01||Math.abs(a.z-(clear?5:0))>.01||
         Math.abs(b.x-(clear&&storage==='direct'?-3:0))>.01||Math.abs(b.z)>.01||
         (clear?a.y<11.2||a.y>13:a.y>7.5))throw Error(JSON.stringify({value,a,b}));
    }
  },storage);
});
