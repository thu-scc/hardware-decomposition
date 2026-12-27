import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

test('按端示范、同端同步、整组换镜，机内布线课和工作台使用同一顺序', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'racklab-banks-'));
  t.after(() => rmSync(dir, {recursive:true,force:true}));
  cpSync(new URL('../dist/',import.meta.url),dir,{recursive:true});
  const assets=join(dir,'assets');
  const app=join(assets,readdirSync(assets).find(n=>/^app\..+\.js$/.test(n)));
  writeFileSync(app,readFileSync(app,'utf8').replace('  function W() {', `
    window.bankLab={deskBatch,lessons,Ah,read:()=>re,op:()=>currentOp(re),
      frameRackPass(step){
        l.tick(.4,.4,true);p.update();followService(re.batchMotion);
        Z(w.pose);o.updateMatrixWorld();o.updateProjectionMatrix();
        if(step.stage==='loom'){
          if(!l.parts.get(fanFrameId).visible)throw Error('移出线座时风扇架消失');
          const parked=[new ln().setFromObject(l.parts.get(fanFrameId),true)];
          for(const id of fanLoomIds){
            const node=l.parts.get(id);
            if(!re.removed.has(id)&&!node.visible)throw Error('风扇架上留存的线消失 '+id);
            if(step.peers[0].u<.999||!re.batchMotion.activeIds.includes(id))continue;
            const box=new ln().setFromObject(node,true);
            const v=box.getCenter(new I()).project(o);
            if(!node.visible||box.min.y<0||box.min.y>1||parked.some(b=>b.intersectsBox(box))||
               Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>1)
              throw Error('延长线未在工作车上分开放稳或在画面外 '+id+' '+box.min.y+' '+v.toArray());
            parked.push(box);
          }
          return;
        }
        for(const id of re.batchMotion.activeIds){
          const cap=step.stage==='gpuCaps';
          const key=cap?gpuCapKeys(+id.slice(4))[1]:id+'/'+(step.stage==='gpuBolts'?'bolt-1':step.bankEnd||'a');
          const mark=targets.get(key),v=mark.g.localToWorld(mark.point.clone()).project(o);
          const node=l.parts.get(id);
          if(!node.visible||cap&&!node.userData.parked||Math.max(Math.abs(v.x),Math.abs(v.y),Math.abs(v.z))>1)
            throw Error('机架镜头未对准 '+key+' '+v.toArray());
        }
      },
      visiblePlugs(ids){
        l.tick(.4,.4,true);p.update();followService(re.batchMotion);
        Z(w.pose);o.updateMatrixWorld();o.updateProjectionMatrix();
        return ids.filter(id=>{
          const mark=targets.get(id+'/b');
          const v=mark.g.localToWorld(mark.point.clone()).project(o);
          return p.pick((1+v.x)*_/2,(1-v.y)*m/2,_,m)!==id;
        });
      }};
    function W() {`).replace('return {tick,restore};', `
    window.bankMotion={steps,tracks,joints,install,duration,sampleClock,
      seek(at){elapsed=install?duration-at:at;last=undefined;tick()},
      finish(){elapsed=duration+1;last=undefined}};
    return {tick,restore};`));
  const browser=await chromium.launch({channel:'chrome'});
  t.after(()=>browser.close());
  const page=await browser.newPage({offline:true,reducedMotion:'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(15_000);
  for (const storage of ['direct','raid']) {
    await page.goto(pathToFileURL(join(dir,'index.html')).href+'?storage='+storage);
    await page.waitForFunction(()=>window.bankLab);
    await page.evaluate(()=>{performance.now=()=>1000});
    for(const install of [false,true]){
      await page.evaluate(install=>bankLab.deskBatch(install?'back':'out','wire'),install);
      await page.waitForFunction(install=>window.bankMotion?.install===install,install);
      await page.evaluate(checkBanks,storage);
      await page.evaluate(()=>bankMotion.finish());
      await page.waitForFunction(()=>!bankLab.read().busy);
    }
    assert.equal(await page.evaluate(()=>bankLab.read().removed.size),0);
    await page.emulateMedia({reducedMotion:'reduce'});
    for(const phase of ['out','back']){
      if(storage==='raid')for(const lesson of ['battery','riser']){
        await page.evaluate(([phase,lesson])=>{
          const {Ah,op,read}=bankLab;
          Ah.training(true,lesson,phase);
          while(op()?.demo?.kind!=='under'){
            if(!op()||read().blocked)throw Error(read().blocked??'未找到子板底面线');
            Ah.togglePart();
          }
        },[phase,lesson]);
        await page.emulateMedia({reducedMotion:'no-preference'});
        const passes=await page.evaluate(async()=>{
          const {Ah,op,read}=bankLab,passes=[],start=read().step;
          const expected=op().demo.bankPasses.map(p=>p.bankEnd);
          Ah.togglePart();
          let last;
          for(let i=0;i<200&&read().busy;i++){
            if(bankMotion!==last){
              last=bankMotion;
              if(last.steps.length!==1)throw Error('一个端点重复示范');
              const s=last.steps[0];
              last.seek((s.begin+s.finish)/2);
              if(last.joints.get('daughter-1/prelift').t!==1)throw Error('训练中提前落板');
              passes.push(s.bankEnd);
              last.finish();
            }
            await new Promise(requestAnimationFrame);
          }
          if(read().step!==start+1||read().blocked||passes.join()!==expected.join())
            throw Error('分端训练未完成 '+passes+' '+read().blocked);
          Ah.training(false);Ah.reset();
          return passes;
        });
        if(lesson==='battery')assert.deepEqual(passes,['b','b']);
        else assert.equal(passes.length,7);
        await page.emulateMedia({reducedMotion:'reduce'});
      }
      // Exercise all prerequisite guards and cursors, including starts
      // directly at installation and the sole 09 lead in direct mode.
      await page.evaluate(phase=>{
        const {Ah,read,op}=bankLab;
        Ah.training(true,'wiring',phase);
        while(op()){
          const {blocked,step}=read();
          if(blocked)throw Error(op().label+' '+blocked);
          Ah.togglePart();
          if(read().step!==step+1)throw Error('课程未推进 '+step);
        }
        if(phase==='back'&&(read().removed.size||Object.keys(read().cursor).some(k=>read().cursor[k])))
          throw Error('安装后仍有未完成步骤');
        Ah.training(false);Ah.reset();
      },phase);
    }
    await page.emulateMedia({reducedMotion:'no-preference'});
  }
  // Switching views mid-lesson extends the chassis on the rails. Socket
  // close-ups, repeats and the mobile service cart must all follow it.
  for(const group of ['fanPlug','loom','loomBack','power','gpuCaps','gpuBolts']){
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.evaluate(group=>{
      const {Ah,read,op}=bankLab;
      Ah.reset();Ah.training(true,'wiring',group==='gpuBolts'||group==='loomBack'?'back':'out');
      while(op()?.demo?.kind!==group.replace(/Back$/,'')){
        if(!op()||read().blocked)throw Error(read().blocked??group);
        Ah.togglePart();
      }
      Ah.toggleRack();
      if(!read().rack||read().railStage!==2)throw Error('机箱未完全拉出');
    },group);
    await page.emulateMedia({reducedMotion:'no-preference'});
    const roles=await page.evaluate(async()=>{
      const {Ah,read,frameRackPass}=bankLab;
      Ah.togglePart();
      let last;
      const roles=[];
      for(let i=0;read().busy&&i<60;i++){
        if(bankMotion!==last){
          last=bankMotion;
          for(const step of last.steps){
            if(step.bankEnd==='carry')continue;
            for(const u of step.stage==='loom'?[.41,.58,.62,.88,.9999]:[.5]){
              last.seek(step.begin+(step.finish-step.begin)*u);
              frameRackPass(step);
            }
            roles.push(step.role);
          }
          last.finish();
        }
        await new Promise(requestAnimationFrame);
      }
      if(read().busy)throw Error('成组动作未完成');
      Ah.training(false);
      return roles;
    });
    assert.deepEqual(roles,group==='power'?['sample','rest','sample','rest']:['sample','rest']);
  }
  assert.deepEqual(errors,[]);
});

// Sample the actual socket joints halfway through withdrawal or insertion.
// Each other head must still be at its last completed position.
function checkBanks(storage) {
  const {steps,tracks,joints,install,seek}=bankMotion;
  const playback=install?steps.toReversed():steps;
  const check=(ok,msg)=>{if(!ok)throw Error(storage+' '+(install?'装':'拆')+' '+msg)};
  const banks={signal:[16,'b','a'],power:[8,'a','branch'],bp:[2,'a','b']};
  if(storage==='raid')banks.under=[3,'b','a'];
  else {
    const low=playback.filter(s=>s.stage==='under');
    check(low.length===1&&low[0].peers[0].id==='wire-9'&&low[0].clock,'直连机型应单独处理 09 号线');
  }
  const flag={a:'lift',b:'pull',branch:'liftB'};
  for(const [stage,[count,first,second]] of Object.entries(banks)){
    const rows=playback.filter(s=>s.stage===stage);
    const ids=[...new Set(rows.flatMap(s=>s.peers.map(w=>w.id)))];
    const plan=bankLab.lessons.get('wiring').steps.find(a=>a.demo?.kind===stage&&a.remove!==install)?.demo;
    check(ids.length===count&&rows.length===plan?.passes.length,stage+' 线数或批数错误');
    const heads=install?[second,first]:[first,second];
    const order=heads.flatMap(end=>[end,end]);
    const carries=Array(stage==='under'?3:1).fill('carry');
    const expected=install?[...carries,...order]:[...order,...carries];
    if(stage==='signal'){
      expected.length=0;
      if(!install)expected.push('b','b');
      for(let rank=0;rank<8;rank++){
        if(install)expected.push('carry');
        expected.push('a');
        if(!rank)expected.push('a');
        if(!install)expected.push('carry');
      }
      if(install)expected.push('b','b');
    }
    check(rows.map(s=>s.bankEnd).join()===expected.join(),stage+' 跨端操作');
    check(rows.filter(s=>s.route).length===1&&rows.find(s=>s.route).bankEnd===heads[1]&&
      rows.every(s=>!s.frames?.some(f=>f.route)),stage+' 应整组只换一次镜头');
    const state=new Map(ids.map(id=>[id,{[first]:+install,[second]:+install,carry:+install}]));
    for(const [i,s] of rows.entries()){
      const end=s.bankEnd,carry=end==='carry';
      const active=s.peers.map(w=>w.id);
      const ops=plan.passes[i];
      check([...new Set(ops.map(op=>op.part))].join()===active.join()&&
        ops.every(op=>carry?!!op.move:!op.move&&[end,end==='a'?'clipA':'clipB'].includes(op.key.split('/')[1])),
        stage+' 课程和工作台顺序不符');
      if(stage==='signal'&&end!=='b'){
        const rank=Number(active[0].slice(5))%10;
        const firstLayer=rank===(install?1:8);
        if(!carry){
          const role=firstLayer?(rows.find(r=>r.bankEnd===end)===s?'sample':'rest'):'pair';
          check(s.role===role&&active.length===(firstLayer?1:2),'折返线须按层示范和分批');
        }else check(active.length===2,'应仅同步移动左右相同层的两根排线');
        for(const id of active){
          const index=Number(id.slice(5));
          check(index%10===rank,'不同层的折返段不能同时通过');
          if(firstLayer)continue;
          const prior=state.get('wire-'+(index+(install?-1:1)));
          check(prior.carry===+!install&&prior.a===+!install,'相邻折返段未让出主板端 '+id);
        }
      }else if(!carry){
        const sample=rows.find(r=>r.bankEnd===end)===s;
        check(s.role===(sample?'sample':'rest')&&active.length===(sample?1:count-1),stage+' 缺少该端示范');
      }
      if(stage==='signal'&&end==='b'&&s.role==='rest'){
        for(const f of [.01,.32,.55,.7,.95]){
          seek(s.begin+(s.finish-s.begin)*f);
          const hidden=bankLab.visiblePlugs(active);
          check(!hidden.length,'子板插头被邻线或板边遮挡 '+hidden.join()+' @ '+f);
        }
      }
      const stroke=s.spans.find(x=>x.key===flag[end]);
      const u=(stroke.at+stroke.until)/2;
      seek(s.clock?bankMotion.sampleClock(s.clock,u,0):s.begin+(s.finish-s.begin)*(u-s.from)/(s.to-s.from));
      for(const id of ids)for(const key of [first,second,'carry']){
        const actual=key==='carry'?tracks.find(t=>t.id===id).part.t:joints.get(id+'/'+flag[key]).t;
        const expected=end===key&&active.includes(id)?.5:state.get(id)[key];
        check(Math.abs(actual-expected)<.001,[stage,id,end,key,actual,expected].join(' '));
        if(key!=='carry'&&expected===.5)
          check(joints.get(id+(key==='a'?'/clipA':'/clipB')).t===+!install,id+' 未保持解锁或回装时错误解锁');
      }
      for(const id of active)state.get(id)[end]=+!install;
      if(stage==='under')check(joints.get('daughter-1/prelift').t===1,'子板未保持承托');
    }
  }
  for(const a of bankLab.lessons.get('backplane').steps.filter(a=>a.demo?.kind==='bp'))
    check(a.demo.passes.flat().every(op=>op.bpEndOnly&&!op.move),'更换背板不应动主板端');
}
