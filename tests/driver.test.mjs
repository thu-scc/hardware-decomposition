import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

test('旋具贴合实际螺槽，短程退刀后仅螺钉入盘，复位及换课时收起', async t => {
  const dir=mkdtempSync(join(tmpdir(),'racklab-drivers-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  cpSync(new URL('../dist/',import.meta.url),dir,{recursive:true});
  const assets=join(dir,'assets');
  const app=join(assets,readdirSync(assets).find(n=>/^app\..+\.js$/.test(n)));
  writeFileSync(app,readFileSync(app,'utf8').replace('  function W() {',`
    window.rig={scene:l,joints,I,ln,Ah,tools:()=>l.drivers.stage.children.filter(m=>m.visible),
      checkSide(tip,normal){
        followService(re.batchMotion);
        Z(w.pose);o.updateMatrixWorld();o.updateProjectionMatrix();
        const margin=tip.clone().project(o);
        return o.position.clone().sub(tip).normalize().dot(normal)>.3&&
          Math.max(Math.abs(margin.x),Math.abs(margin.y))<.8;
      }};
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
      const {I,ln,tools,joints}=rig;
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
      function assertTurns(step,total){
        if(step.turns?.length!==total)throw Error('工具动作数不符 '+step.stage);
        for(const turn of step.turns){
          if(turn.end-turn.begin<600)throw Error('旋具动作过短 '+turn.j.key);
        }
      }
      const board=steps.find(s=>s.stage==='main');
      assertTurns(board,10);
      const sockets=new Set();
      for(const step of steps){
        if(!step.turns)continue;
        for(const {begin,end,j} of step.turns){
          const {axis,depth,node}=j.driver;
          let prev;
          for(const f of [.04,.11,.19,.57,.70,.78,.83,.87,.92,.97]){
            const time=begin+(end-begin)*f;
            seek(install?duration-time:time);
            const tool=tools().find(m=>m.userData.fastener===j.key);
            if(!tool)throw Error('缺失旋具 '+j.key);
            if(j.driver.bit==='offset'){
              const lip=rig.scene.parts.get('fanframe-1').localToWorld(new I(0,63.46,0)).y;
              for(const driver of tools()){
                const housing=driver.getObjectByName('offset housing');
                if(!housing)continue;
                sockets.add(driver.userData.fastener);
                housing.updateWorldMatrix(true,true);
                if(new ln().setFromObject(housing,true).max.y>=lip)throw Error('直角起子越过风扇架底沿 '+driver.userData.fastener);
              }
            }
            const tip=tool.localToWorld(new I());
            const seat=node.localToWorld(axis.clone().multiplyScalar(depth));
            const alpha=tool.getObjectByProperty('isMesh',true).material.opacity;
            if(f===.57&&axis.x&&['cover','brace','fanFramePrep','cage','bpframe'].includes(step.stage)&&
               !rig.checkSide(tip,axis.clone().transformDirection(node.matrixWorld)))
              throw Error('机箱侧壁挡住旋具 '+j.key);
            if(j.driver.bit==='compact'){
              // The right pair has to lift the screw between the power and
              // data runs before sliding it clear of the fixed apron.
              const right=seat.x>0,offset=tip.clone().sub(seat);
              const reach=right?48.7:9.2;
              if(Math.hypot(offset.x,offset.z)>.001||offset.y<-.001||offset.y>reach+.001||
                 f>=.78&&Math.abs(offset.y-reach)>.001)throw Error('底脚起子未沿孔轴退至走线空隙 '+[j.key,f,offset.y]);
            }else if(tip.distanceTo(seat)>12.1)throw Error('工具离开孔位 '+[j.key,f,tip.distanceTo(seat)]);
            if((f===.04||f===.97)&&alpha>.3||f===.57&&alpha<.99)throw Error('旋具出入场不平滑 '+[j.key,f,alpha]);
            if(prev&&f>.78&&tip.distanceTo(prev)>6)throw Error('退刀跳变 '+[j.key,f]);
            prev=tip;
          }
        }
      }
      if(sockets.size!==8)throw Error('未检查八组线座起子');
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
          const bounds=new ln().setFromObject(tool,true);
          if(bounds.min.z<249&&bounds.max.z>199&&bounds.min.y<178&&bounds.max.y>=169)
            throw Error('起子撞到固定短板 '+tool.userData.fastener);
          if(bounds.max.y>=(bounds.max.x<0?76.66:119.2))throw Error('底脚短柄侵入上方走线 '+tool.userData.fastener);
        }
      }
      if(seen.size!==4)throw Error('缺少底部螺钉示范');
      // Moving from five carrier columns into paired bins used to
      // cross adjacent handles for a few frames between pickup and drop.
      const bank=steps.find(s=>s.stage==='disk'&&s.role==='rest'&&s.spans.some(a=>a.key==='bolt1'));
      assertTurns(bank,4);
      for(const turn of bank.turns){
        for(let i=0;i<=60;i++){
          const u=turn.at+(turn.until-turn.at)*(.68+i*.003);
          const ms=turn.begin+(turn.end-turn.begin)*(u-turn.at)/(turn.until-turn.at);
          seek(install?duration-ms:ms);
          const axes=tools().map(m=>m.localToWorld(new I(0,65,0)));
          if(axes.length!==21)throw Error('SATA 旋具数 '+axes.length);
          for(let a=0;a<axes.length;a++)for(let b=0;b<a;b++){
            if(axes[a].distanceTo(axes[b])<15)throw Error('旋具手柄相碰 '+[turn.j.key,u,a,b]);
          }
        }
      }
      if(joints.get('ocp-1/bolt').driver)throw Error('蓝色手拧螺钉应留在原位');
      seek(duration);
      return out;
    },install);
    for(const key of ['cover','disk','fanFramePrep','loom','gpuBolts','cpu','sink','main','ioPlate'])assert.ok(report.includes(key),key);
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
