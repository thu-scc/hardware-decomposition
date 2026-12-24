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
      window.lab={Ah,lessons,operate,Na,currentOp,gpuCapKeys,nvCapInfo,onMat,flowData,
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

test('H100 单卡和八卡课程在桌面逐一处理保护盖，全部取下后才开始装卡', async t=>{
  const page=await open(t);
  const counts=await page.evaluate(()=>{
    const {lessons,operate,Na,onMat,nvCapInfo,gpuCapKeys}=lab;
    const keys=Array.from({length:8},(_,i)=>gpuCapKeys(i+1)).flat();
    return ['gpu','all','wiring','battery','riser'].map(id=>{
      const state=Na(),fit=new Set(),take=new Set();
      for(const row of lessons.get(id).steps)for(const op of row.demo?.passes.flat()??[row]){
        const cap=nvCapInfo(op.key);
        if(cap){
          if(op.part!==cap.id||!onMat(state,cap.id)||!state.removed.has('bridge-'+cap.i))
            throw Error(id+' 保护盖位置错误 '+op.key);
          if(!!state.flags[op.key]===!!op.remove)throw Error(id+' 重复操作 '+op.key);
          (op.remove?fit:take).add(op.key);
        }
        if(op.part.startsWith('gpu-')&&op.key?.endsWith('/seat')&&keys.some(k=>state.flags[k]))
          throw Error(id+' 尚有保护盖就开始装卡');
        Object.assign(state,operate(state,op));
      }
      if(state.removed.size||keys.some(k=>state.flags[k]))throw Error(id+' 未完全复位');
      return [fit.size,take.size];
    });
  });
  assert.deepEqual(counts,[[3,3],[3,3],[24,24],[24,24],[24,24]]);
  await page.evaluate(()=>lab.Ah.training(true,'gpu','back'));
  await page.locator('#hotspot').waitFor({state:'visible'});
  assert.match(await page.locator('.course-step h3').innerText(),/取下 NVLink 保护盖 × 3/);
  assert.deepEqual(await page.evaluate(()=>{
    const {Ah,parts,gpuCapKeys}=lab;
    const read=()=>gpuCapKeys(1).map(k=>lab.s.flags[k]);
    const card=parts.get('gpu-1'),start=[card.userData.parked,card.rotation.z,read()];
    Ah.training(false);Ah.togglePart();
    const partial=read();
    Ah.singlePart();
    return [...start,partial,read(),lab.s.removed.has('gpu-1'),lab.s.removed.has('gpu-2')];
  }),[true,Math.PI/2,[1,1,1],[0,1,1],[0,0,0],false,false]);
});

test('切换装配状态和成组拆装时，24 只保护盖只在卡片平放后移动',async t=>{
  const page=await open(t);
  assert.deepEqual(await page.evaluate(()=>{
    const {gpuCapKeys,jumpToStop}=lab;
    const keys=Array.from({length:8},(_,i)=>gpuCapKeys(i+1)).flat();
    return [0,1,2,3,4,5,0].map(i=>{jumpToStop(i);return keys.filter(k=>lab.s.flags[k]).length});
  }),[0,0,24,24,24,24,0]);
  await page.emulateMedia({reducedMotion:'no-preference'});
  for(const install of [false,true]){
    const result=await page.evaluate(install=>{
      const {deskBatch,flowData,joints}=lab;
      deskBatch(install?'back':'out','gpu');
      const {steps,duration,desk,seek,tracks}=motion;
      const order=install?steps.toReversed():steps;
      const stages=order.map(s=>s.stage);
      const samples=[];
      for(const step of order){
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
    assert.deepEqual(result.samples,['capA','capB','capC']);
    const order=install?result.stages.toReversed():result.stages;
    assert.ok(order.lastIndexOf('bridge')<order.indexOf('gpu'));
    assert.ok(order.lastIndexOf('gpu')<order.indexOf('gpuCaps'));
    assert.ok(result.edges.some(e=>e.join()=== (install?'gpuCaps,gpu':'gpu,gpuCaps')));
    await page.waitForFunction(()=>!lab.s.busy);
  }
});
