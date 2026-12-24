import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

test('旋具贴合实际螺槽，提起后随螺钉入盘，复位及换课时收起', async t => {
  const dir=mkdtempSync(join(tmpdir(),'racklab-drivers-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  cpSync(new URL('../dist/',import.meta.url),dir,{recursive:true});
  const assets=join(dir,'assets');
  const app=join(assets,readdirSync(assets).find(n=>/^app\..+\.js$/.test(n)));
  writeFileSync(app,readFileSync(app,'utf8').replace('  function W() {',`
    window.rig={scene:l,joints,I,Ah,tools:()=>l.drivers.stage.children.filter(m=>m.visible)};
    function W() {`).replace(' return {tick,restore};',`
    window.run={steps,desk,duration,seek(ms){elapsed=ms;last=undefined;return tick()}};
    return {tick,restore};`));
  const browser=await chromium.launch({channel:'chrome'});
  t.after(()=>browser.close());
  const page=await browser.newPage({offline:true,reducedMotion:'no-preference'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(join(dir,'index.html')).href);
  await page.waitForFunction(()=>window.rig);
  for(const install of [false,true]){
    await page.locator(install?'#desk-back':'#desk-out').dispatchEvent('click');
    const report=await page.evaluate(install=>{
      const {I,tools,joints}=rig;
      const {steps,duration,seek,desk}=run;
      const out=[];
      function verify(j,head){
        const tool=tools().find(m=>m.userData.fastener===j.key);
        if(!tool)throw Error('缺失旋具 '+j.key);
        const {axis,depth}=j.driver;
        const contact=head.localToWorld(axis.clone().multiplyScalar(depth));
        const direction=axis.clone().transformDirection(head.matrixWorld);
        const tip=tool.localToWorld(new I()),tangent=tool.localToWorld(new I(0,1,0)).sub(tip);
        if(tip.distanceTo(contact)>1e-5||tangent.dot(direction)<.99999)throw Error('旋具偏心 '+j.key);
        return tool.quaternion.clone();
      }
      for(const step of steps){
        if(!step.screw)continue;
        const {begin,end,j}=step.screw;
        const go=f=>{const t=begin+(end-begin)*f;seek(install?duration-t:t)};
        go(.42);
        const rotation=verify(j,j.g);
        go(.50);
        if(rotation.angleTo(verify(j,j.g))<.01)throw Error('旋具未随动 '+j.key);
        const bin=desk.fast.find(b=>b.key===j.key);
        if(bin){
          const reverse=step.stage.endsWith('Blank');
          go(reverse?.27:.73);
          if(!bin.q.visible||j.g.visible)throw Error('螺钉收纳交接错误 '+j.key);
          verify(j,bin.q);
        }
        out.push(step.stage);
      }
      const bracket=steps.find(s=>s.stage==='bpframe');
      const seen=new Set();
      for(let i=0;i<=200;i++){
        const t=bracket.begin+(bracket.finish-bracket.begin)*i/200;
        seek(install?duration-t:t);
        for(const tool of tools()){
          if(!/^bpframe-1\/bolt[3-6]$/.test(tool.userData.fastener))continue;
          seen.add(tool.userData.fastener);
          const low=tool.localToWorld(new I()),top=tool.localToWorld(new I(0,133,0));
          if(top.z>199&&top.z<249&&low.y<178&&top.y>=169)
            throw Error('起子撞到固定短板 '+tool.userData.fastener);
        }
      }
      if(seen.size!==4)throw Error('缺少底部螺钉示范');
      // Moving from five carrier columns into paired bins used to
      // cross adjacent handles for a few frames between pickup and drop.
      const bank=steps.find(s=>s.stage==='disk'&&s.role==='rest'&&s.spans.some(a=>a.key==='bolt1'));
      for(const turn of bank.spans.filter(a=>a.key?.startsWith('bolt'))){
        for(let i=0;i<=60;i++){
          const u=turn.at+(turn.until-turn.at)*(.68+i*.003);
          const ms=bank.begin+(bank.finish-bank.begin)*(u-bank.from)/(bank.to-bank.from);
          seek(install?duration-ms:ms);
          const axes=tools().map(m=>m.localToWorld(new I(0,65,0)));
          if(axes.length!==21)throw Error('SATA 旋具数 '+axes.length);
          for(let a=0;a<axes.length;a++)for(let b=0;b<a;b++){
            if(axes[a].distanceTo(axes[b])<15)throw Error('旋具手柄相碰 '+[turn.key,u,a,b]);
          }
        }
      }
      if(joints.get('ocp-1/bolt').driver)throw Error('蓝色手拧螺钉应留在原位');
      seek(duration);
      return out;
    },install);
    for(const key of ['cover','disk','fanframe','loom','gpu','cpu','sink','main','ioPlate'])assert.ok(report.includes(key),key);
    await page.locator('#batch-progress').waitFor({state:'detached'});
    assert.equal(await page.evaluate(()=>rig.tools().length),0);
  }
  const lab=await page.evaluate(()=>{
    const {Ah,joints,scene,tools,I}=rig;
    Ah.training(true,'h100','out');
    const samples=[];
    for(const key of ['h100/ear1','h100/rim1','h100/load1']){
      const j=joints.get(key);
      scene.drivers.clear();scene.drivers.begin([j]);
      j.t=.38;j.apply();scene.drivers.draw();
      const {node,axis,depth,bit}=j.driver;
      const p=node.localToWorld(axis.clone().multiplyScalar(depth));
      samples.push([bit,p.distanceTo(tools()[0].localToWorld(new I()))<1e-6]);
    }
    Ah.training(false);
    return [samples,tools().length];
  });
  assert.deepEqual(lab,[[['TX',true],['TX',true],['PH',true]],0]);
  assert.deepEqual(errors,[]);
});
