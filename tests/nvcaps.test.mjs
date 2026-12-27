import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dir = mkdtempSync(join(tmpdir(), 'racklab-nvcaps-'));
let browser;
before(async () => {
  cpSync(new URL('../dist/', import.meta.url), dir, { recursive:true });
  const assets = join(dir, 'assets');
  const file = join(assets, readdirSync(assets).find(name => /^app\..+\.js$/.test(name)));
  // Read the real procedures, meshes and clock only in the temporary copy.
  writeFileSync(file, readFileSync(file, 'utf8')
    .replace('  function W() {', `
      window.lab={Ah,lessons,operate,Na,currentOp,gpuCapKeys,nvCapInfo,onMat,flowData,fastSelect,cardReady,
        deskBatch,jumpToStop,joints,parts:l.parts,get s(){return re}};
      function W() {`)
    .replace('return {tick,restore};', `
      window.motion={steps,duration,desk,tracks,seek(ms){elapsed=ms;last=undefined;return tick()}};
      return {tick,restore};`));
  browser = await chromium.launch({channel:'chrome'});
});
after(async () => {
  await browser?.close();
  rmSync(dir, {recursive:true,force:true});
});

async function open(t) {
  const page=await browser.newPage({offline:true,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
  await page.goto(pathToFileURL(join(dir,'index.html')).href);
  await page.waitForFunction(()=>window.lab);
  return page;
}

test('拆卡与换电池课程不自动加盖、补空槽，按就位、装桥、锁卡顺序回装', async t=>{
  const page=await open(t);
  const counts=await page.evaluate(()=>{
    const {lessons,operate,Na,onMat,nvCapInfo,gpuCapKeys}=lab;
    const keys=Array.from({length:8},(_,i)=>gpuCapKeys(i+1)).flat();
    return ['gpu','all','wiring','battery','riser'].map(id=>{
      const state=Na(),fit=new Set(),take=new Set();
      for(const row of lessons.get(id).steps)for(const op of row.demo?.passes.flat()??[row]){
        if(op.accessory||op.key?.includes('/blank'))throw Error(id+' 意外执行 '+op.key);
        const cap=nvCapInfo(op.key);
        if(cap){
          if(op.part!==cap.id||!onMat(state,cap.id)||!state.removed.has('bridge-'+cap.i))
            throw Error(id+' 保护盖位置错误 '+op.key);
          if(!!state.flags[op.key]===!!op.remove)throw Error(id+' 重复操作 '+op.key);
          (op.remove?fit:take).add(op.key);
        }
        if(op.part.startsWith('gpu-')&&op.key?.endsWith('/seat')&&keys.some(k=>state.flags[k]))
          throw Error(id+' 尚有保护盖就开始装卡');
        if(!op.remove&&op.part.startsWith('bridge-')&&op.move===-1){
          const first=2*Math.floor((+op.part.slice(7)-1)/3)+1;
          for(const n of [first,first+1]){
            const card='gpu-'+n;
            if(state.removed.has(card)||state.flags[card+'/seat'])throw Error(id+' 卡未就位先装桥 '+card);
            if(state.flags[card+'/plug']&&(!state.flags[card+'/bolt1']||!state.flags[card+'/bolt-1']))
              throw Error(id+' 装桥前已紧固 '+card);
          }
        }
        if(!op.remove&&/^gpu-\d+\/bolt/.test(op.key)){
          const first=3*Math.floor((+op.part.slice(4)-1)/2)+1;
          if([first,first+1,first+2].some(n=>state.removed.has('bridge-'+n)))
            throw Error(id+' 未装齐桥片先紧固 '+op.key);
        }
        if(!op.remove&&/^gpu-\d+\/plug/.test(op.key)&&!lab.cardReady(state,op.key.split('/')[0]))
          throw Error(id+' 未固定挡板先接回供电 '+op.key);
        Object.assign(state,operate(state,op));
      }
      if(state.removed.size||keys.some(k=>state.flags[k]))throw Error(id+' 未完全复位');
      return [fit.size,take.size];
    });
  });
  assert.deepEqual(counts,Array(5).fill([0,0]));
  await page.evaluate(()=>lab.Ah.training(true,'gpu','back'));
  await page.locator('#hotspot').waitFor({state:'visible'});
  assert.doesNotMatch(await page.locator('.course-step h3').innerText(),/保护盖|空槽挡板/);
  assert.deepEqual(await page.evaluate(()=>{
    const {Ah,parts,gpuCapKeys}=lab;
    const read=()=>gpuCapKeys(1).map(k=>lab.s.flags[k]||0);
    const card=parts.get('gpu-1'),start=[card.userData.parked,card.rotation.z,read()];
    Ah.training(false);Ah.select('gpu-1');
    document.querySelector('#work-choices [data-part-choice="caps-on"]').click();
    Ah.togglePart();
    const partial=read();
    Ah.singlePart();
    return [...start,partial,read(),lab.s.removed.has('gpu-1'),lab.s.removed.has('gpu-2')];
  }),[true,Math.PI/2,[0,0,0],[0,1,1],[0,0,0],false,false]);
});

test('单件回装先停在插槽内，三片桥压到位后才可逐颗锁紧并接回供电',async t=>{
  const page=await open(t);
  const trace=await page.evaluate(()=>{
    const {Ah,fastSelect}=lab;
    const piece=id=>{Ah.select(id);Ah.singlePart()};
    const read=()=>['bolt-1','bolt1','plug'].map(k=>lab.s.flags['gpu-1/'+k]||0);
    Ah.training(true,'gpu','back');Ah.training(false);
    Ah.select('bridge-1');
    const unseated=lab.s.blocked;
    piece('gpu-1');
    if(lab.s.removed.has('gpu-1'))throw Error('单件装回未停在插槽内');
    const states=[read()];
    piece('bridge-3');piece('bridge-1');
    Ah.select('bridge-2');Ah.togglePart(); // At the guide, still unseated.
    fastSelect('gpu-1/bolt-1');
    const missing=lab.s.blocked;
    if(document.querySelector('.status')?.textContent!=='待装桥')throw Error('应显示待装桥');
    document.querySelector('[data-dag]').click();
    const fix=document.querySelector('#flow-dialog [data-node="gpuBolts"][aria-pressed="true"]');
    if(!fix||!document.querySelector('#flow-dialog [data-from="bridge"][data-to="gpuBolts"]'))
      throw Error('应定位到装桥后的回装螺钉');
    document.querySelector('#flow-dialog').close();
    Ah.togglePart();states.push(read());
    piece('bridge-2');
    fastSelect('gpu-1/bolt-1');Ah.togglePart();states.push(read());
    Ah.singlePart();states.push(read());
    return {unseated,missing,states,peer:lab.s.cursor['gpu-2']||0,card:lab.s.cursor['gpu-1']};
  });
  assert.match(trace.unseated,/插到底/);
  assert.match(trace.missing,/桥 B.*NVLink/);
  assert.deepEqual(trace.states,[[1,1,1],[1,1,1],[0,1,1],[0,0,0]]);
  assert.equal(trace.peer,0);
  assert.equal(trace.card,0);
});

test('只拆一颗螺钉后可反向回装，批量回装可补齐手工拆下的桥片',async t=>{
  const page=await open(t);
  await page.evaluate(()=>{
    const {Ah,jumpToStop,deskBatch}=lab;
    const piece=id=>{Ah.select(id);Ah.singlePart()};
    const check=()=>{
      for(const id of ['gpu-1','gpu-2','bridge-1','bridge-2','bridge-3'])
        if(lab.s.removed.has(id)||lab.s.cursor[id])throw Error('未复位 '+id+' '+lab.s.cursor[id]);
      for(const key of ['bolt-1','bolt1','plug'])if(lab.s.flags['gpu-1/'+key])throw Error('未复位 '+key);
    };
    jumpToStop(1);
    for(const id of ['brace-1','bridge-1','bridge-2','bridge-3'])piece(id);
    Ah.select('gpu-1');
    for(let i=0;i<3;i++)Ah.togglePart();
    if(!lab.s.flags['gpu-1/bolt-1']||lab.s.flags['gpu-1/bolt1'])throw Error('应只卸下一颗螺钉');
    for(const id of ['bridge-2','bridge-3','bridge-1','gpu-1'])piece(id);
    check();
    for(const id of ['bridge-1','bridge-2','bridge-3','gpu-1','gpu-1','bridge-1'])piece(id);
    if(!lab.s.flags['gpu-1/bolt1']||lab.s.removed.has('bridge-1'))throw Error('未进入部分装桥状态');
    deskBatch('back','gpu');check();
    piece('bridge-3');
    if(!lab.s.removed.has('bridge-3'))throw Error('应能单独取下桥片');
    piece('bridge-3');check();
  });
});

test('预设不自动加盖，手动加盖后回装八卡会先取下实际装着的保护盖',async t=>{
  const page=await open(t);
  assert.deepEqual(await page.evaluate(()=>{
    const {gpuCapKeys,jumpToStop}=lab;
    const keys=Array.from({length:8},(_,i)=>gpuCapKeys(i+1)).flat();
    return [0,1,2,3,4,5,0].map(i=>{jumpToStop(i);return keys.filter(k=>lab.s.flags[k]).length});
  }),[0,0,0,0,0,0,0]);
  await page.emulateMedia({reducedMotion:'no-preference'});
  for(const install of [false,true]){
    if(install){
      await page.emulateMedia({reducedMotion:'reduce'});
      await page.evaluate(()=>{
        for(let n=1;n<=8;n++){
          lab.Ah.select('gpu-'+n);
          document.querySelector('#work-choices [data-part-choice="caps-on"]').click();
          if(!lab.gpuCapKeys(n).every(k=>lab.s.flags[k]))throw Error('加盖失败 '+n);
        }
      });
      await page.emulateMedia({reducedMotion:'no-preference'});
    }
    const result=await page.evaluate(install=>{
      const {deskBatch,flowData,joints}=lab;
      deskBatch(install?'back':'out','gpu');
      const {steps,duration,desk,seek,tracks}=motion;
      const order=install?steps.toReversed():steps;
      const stages=order.map(s=>s.stage);
      const samples=[];
      for(const step of order){
        if(install&&step.stage==='bridge'){
          seek(duration-(step.begin+step.finish)/2);
          for(const {id,part} of tracks.filter(t=>t.kind==='gpu')){
            if(part.t!==0||['bolt-1','bolt1','plug'].some(k=>joints.get(id+'/'+k).t!==1))
              throw Error('装桥时卡应已就位、未紧固且未接电 '+id);
          }
        }
        if(install&&step.stage==='gpuBolts'){
          seek(duration-(step.begin+step.finish)/2);
          if(tracks.some(t=>t.kind==='bridge'&&t.part.t!==0))throw Error('桥还在移动就开始紧固');
        }
        if(!['gpu','gpuCaps'].includes(step.stage))continue;
        for(const span of step.spans){
          if(step.stage==='gpu'&&span.key)continue;
          const f=((span.at+span.until)/2-step.from)/(step.to-step.from);
          const at=step.begin+(step.finish-step.begin)*f;
          seek(install?duration-at:at);
          const cards=tracks.filter(t=>t.kind==='gpu');
          if(step.stage==='gpuCaps'){
            if(cards.some(t=>t.part.t!==1||!t.node.userData.parked||Math.abs(t.node.rotation.z-Math.PI/2)>.001))
              throw Error('操作保护盖时板卡不在桌面');
            const n=desk.covers.filter(({key})=>joints.get(key).t>0&&joints.get(key).t<1).length;
            if(n!==step.peers.length)throw Error('保护盖未逐一动作 '+n);
            if(step.role==='sample')samples.push(span.key);
          }else if(desk.covers.some(({key})=>joints.get(key).t))throw Error('搬运时仍有保护盖');
          for(const {q,key} of desk.covers)if(q.visible===joints.get(key).g.visible)throw Error('保护盖数量异常 '+key);
        }
      }
      const {edges}=flowData(lab.s.batchMotion,install);
      seek(duration);
      return {samples,stages,edges};
    },install);
    assert.deepEqual(result.samples,install?['capA','capB','capC']:[]);
    const order=install?result.stages.toReversed():result.stages;
    assert.ok(order.lastIndexOf('bridge')<order.indexOf('gpu'));
    if(install){
      assert.ok(result.stages.lastIndexOf('bridge')<result.stages.indexOf('gpuBolts'));
      assert.ok(result.stages.lastIndexOf('gpuBolts')<result.stages.indexOf('gpuFeed'));
      for(const edge of ['gpu,bridge','bridge,gpuBolts','gpuBolts,gpuFeed'])
        assert.ok(result.edges.some(e=>e.join()===edge),edge);
    }
    if(install)assert.ok(order.lastIndexOf('gpu')<order.indexOf('gpuCaps'));
    else assert.ok(!order.includes('gpuCaps')&&!order.includes('gpuBlank'));
    assert.equal(result.edges.some(e=>e.join()==='gpuCaps,gpu'),install);
    await page.waitForFunction(()=>!lab.s.busy);
  }
});
