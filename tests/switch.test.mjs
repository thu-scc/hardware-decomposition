import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

test('三台交换机各接两路 PDU，U42 朝向冷通道，双股 DAC 绕过柜顶且插拔时保持间距及弯曲半径',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'racklab-switches-'));
  t.after(()=>rmSync(dir,{recursive:true,force:true}));
  cpSync(new URL('../dist/',import.meta.url),dir,{recursive:true});
  const assets=join(dir,'assets');
  const app=join(assets,readdirSync(assets).find(n=>/^app\..+\.js$/.test(n)));
  writeFileSync(app,readFileSync(app,'utf8').replace('  function W() {',`
    window.fixture={I,ln,Ah,jumpToStop,links:l.patchwork,camera:o,targets,joints,state:()=>re,pan:()=>P,frame:W};
    function W() {`).replace(' return {set,table,sideCart,tray,fast,covers',`
    window.carts=[stand,sideCart];return {set,table,sideCart,tray,fast,covers`).replace(' return {pose,inner,outer};',`
    window.liftTable=support;return {pose,inner,outer};`));
  const browser=await chromium.launch({channel:'chrome'});
  t.after(()=>browser.close());
  const page=await browser.newPage({offline:true,reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(join(dir,'index.html')).href);
  await page.waitForFunction(()=>window.fixture);
  await page.locator('#rack').click();
  const gaps=await page.evaluate(()=>{
    const {ln,I,links:{rack}}=fixture,frame=rack.parent;
    const floor=new ln().setFromObject(frame,true).min.y;
    const fixtureGaps=[...window.carts,window.liftTable].map(g=>new ln().setFromObject(g,true).min.y-floor);
    const clip=rack.getObjectByName('IB B / parking clip');
    // The PDU case ends at x = -243.95 and z = -497. The post
    // starts at x = -268 and carries only the mounting flange.
    const p=new I();let pdu=Infinity,post=Infinity;
    clip.updateWorldMatrix(true,true);
    clip.traverse(m=>{
      if(!m.isMesh)return;
      const points=m.geometry.attributes.position;
      for(let k=0;k<points.count;k++){
        p.fromBufferAttribute(points,k).applyMatrix4(m.matrixWorld);
        pdu=Math.min(pdu,Math.max(p.x+243.95,p.z+497));
        post=Math.min(post,p.x+268);
      }
    });
    return {fixtureGaps,pdu,post};
  });
  assert.ok(gaps.fixtureGaps.every(d=>Math.abs(d)<.001),'支腿和脚轮应落在机柜地平面');
  assert.ok(gaps.pdu>=2&&gaps.post>=0&&gaps.post<.1,'备用分支支架应避开 PDU，贴合后立柱内侧');
  await page.evaluate(()=>fixture.Ah.patch('ib/far'));
  await page.getByText(/MQM9700-NS2R/).first().waitFor();
  for(const [index,off] of [false,true,false].entries()){
    const result=await page.evaluate(async()=>{
      await new Promise(requestAnimationFrame);
      await new Promise(requestAnimationFrame);
      const {I,links:{power,items,rack},camera,targets}=fixture;
      const {far}=items.find(p=>p.item.id==='ib');
      const mark=targets.get('patch/ib/far'),ndc=far.localToWorld(mark.point.clone()).project(camera);
      const wires=[];
      rack.traverse(m=>{if(m.userData.control?.startsWith('patch/ib')&&m.userData.route)wires.push(m.userData)});
      const separation=(a,b)=>{
        let gap=Infinity;
        for(let i=1;i<b.length;i++){
          const ab=b[i].clone().sub(b[i-1]),d=ab.lengthSq();
          if(!d)continue;
          for(const p of a){
            const t=p.clone().sub(b[i-1]).dot(ab)/d;
            gap=Math.min(gap,p.distanceTo(b[i-1].clone().lerp(b[i],Math.min(1,Math.max(0,t)))));
          }
        }
        return gap;
      };
      const outlets=[];
      for(const [i,{name,point,outlet,number,direction,coupler,points}] of power.entries()){
        const [x,y,z]=point,[a,b,c]=outlet;
        if(points[0].distanceTo(new I(x,y,z+direction*48.3))>.01||
           points.at(-1).distanceTo(new I(a,b,c-51.3))>.01)throw Error('电源线没有接在护套上 '+name);
        if(Math.sign(a)!==Math.sign(x)||Math.sign(a)!==(name.endsWith('A')?-1:1))throw Error('PDU 侧错误 '+name);
        for(const other of power.slice(i+1))if(separation(points,other.points)<9.48)throw Error('电源线交叉 '+name);
        for(const {route} of wires)if(separation(points,route)<9.19)throw Error('DAC 穿过电源线 '+name);
        outlets.push([name,number,direction,coupler]);
      }
      const branches=wires.map(({route,mm})=>{
        // The crossbars span z = -535…465, with a top face at 1054.45.
        // The only part below the roof in this span is the plug lead-in.
        const crown=route.filter(p=>p.z>=-535&&p.z<=465&&p.y>1023);
        if(!crown.some(p=>p.z<-485)||!crown.some(p=>p.z>405)||
           crown.some(p=>p.y-4.45<1054.45)||route.some(p=>Math.abs(p.x)+4.45>256))
          throw Error('DAC 未从柜顶跨过前后横梁');
        for(const p of route)if(Math.abs(p.z)<348&&p.y<1059)throw Error('DAC 穿入交换机区域');
        let radius=Infinity;
        for(let i=1;i<route.length-1;i++){
          const a=route[i-1],b=route[i],c=route[i+1],u=b.clone().sub(a),v=c.clone().sub(b);
          if(!u.lengthSq()||!v.lengthSq())continue;
          radius=Math.min(radius,a.distanceTo(c)/(2*Math.sin(u.angleTo(v))));
        }
        const end=far.worldToLocal(route.at(-1).clone());
        return mm>2790&&mm<2820&&radius>=89&&Math.abs(end.z+48)<.01&&Math.abs(Math.abs(end.x)-4.61)<.01;
      });
      return {outlets,branches,gap:separation(wires[0].route,wires[1].route),z:far.position.z,
        front:camera.position.z>far.position.z&&new I(0,0,1).transformDirection(far.matrixWorld).z<-.99,
        visible:Math.abs(ndc.x)<.9&&Math.abs(ndc.y)<.9};
    });
    assert.deepEqual(result.outlets,[
      ['U40 / A',6,1,'C13'],['U40 / B',6,1,'C13'],['U41 / A',4,1,'C13'],['U41 / B',4,1,'C13'],['U42 / A',1,-1,'C15'],['U42 / B',1,-1,'C15']
    ]);
    assert.deepEqual(result.branches,[true,true]);
    assert.ok(result.gap>=8.9);
    assert.ok(Math.abs(result.z-(off?434:355))<.01&&result.front&&result.visible);
    if(index<2)await page.locator('#toggle').dispatchEvent('click');
  }
  // A parked branch can block the pointer even with ample separation
  // between the two cable jackets. Exercise the actual server-end hotspot.
  await page.evaluate(()=>{
    const {Ah}=fixture;
    Ah.patch('ac1/far');Ah.togglePart();
    Ah.patch('ac1/near');
  });
  const hotspot=page.locator('#hotspot');
  const initial=await page.evaluate(()=>!!fixture.state().flags['ac/1']);
  await hotspot.click();
  await page.waitForFunction(off=>!fixture.state().busy&&!!fixture.state().flags['ac/1']!==off&&
    !document.querySelector('#hotspot').hidden,initial);
  const sweep=await page.evaluate(()=>{
    const {ln,joints,state,links:{items,rack}}=fixture;
    const clip=rack.getObjectByName('IB B / parking clip');
    const bounds=new ln().setFromObject(clip,true).expandByScalar(5);
    const box=new ln(),hits=[];
    for(const {item,j,pose,near,far} of items){
      const farJoint=joints.get(item.farKey),a=j.t,b=farJoint.t;
      for(let k=0;k<=12;k++){
        j.t=farJoint.t=k/12;
        pose(state(),false);
        for(const plug of [near,far])if(box.setFromObject(plug,true).intersectsBox(bounds))hits.push([item.id,k]);
      }
      j.t=a;farJoint.t=b;pose(state(),false);
    }
    return hits;
  });
  assert.deepEqual(sweep,[],'机柜接头不得碰到备用 DAC 及其支架');
  // The return leg runs between the viewer and the NIC. A projected
  // point alone would pass even if the pull tab were completely hidden.
  await page.evaluate(()=>fixture.Ah.patch('ib/near'));
  for(const off of [true,false]){
    // Reduced motion settles before the 290 ms double-click guard.
    await page.waitForTimeout(310);
    await hotspot.click({timeout:5000});
    await page.waitForFunction(off=>!fixture.state().busy&&!!fixture.state().flags['nic-1/plug']===off&&
      !document.querySelector('#hotspot').hidden,off,{timeout:5000});
  }
  await page.emulateMedia({reducedMotion:'no-preference'});
  const crossing=await page.evaluate(async()=>{
    const {Ah,pan,frame}=fixture;
    const next=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    Ah.patch('ib/near');await next();
    Ah.patch('ib/far');
    const motion=pan();
    if(motion?.route!=='nic-1')throw Error('未跟踪机架走线');
    motion.start=performance.now()-motion.duration*.46;
    await next();
    const {yaw,distance}=frame();
    return {yaw,distance};
  });
  assert.ok(crossing.yaw<0&&crossing.distance>3000,'从机架左侧观察跨越前后通道的 IB 线');
  await page.emulateMedia({reducedMotion:'reduce'});
  const half=await page.evaluate(()=>{
    const {Ah,state,links:{items}}=fixture;
    const act=(code,blocked)=>{
      Ah.patch(code);
      const button=document.querySelector('#toggle'),before=state().flags;
      if(button.disabled!==blocked||!!state().blocked!==blocked)throw Error(code+' '+state().blocked);
      Ah.togglePart();
      if(blocked&&state().flags!==before)throw Error('已拦截的操作改变了接线 '+code);
    };
    for(const {item} of items){
      const {id,type,nearKey,farKey}=item;
      if(type==='ac'){
        // All starting combinations (including the bench's parked PSU
        // end) must allow orderly isolation, reconnection and removal.
        if(!state().flags[farKey]){
          act(id+'/near',true);
          act(id+'/far',false);
        }
        if(state().flags[nearKey])act(id+'/near',false);
        act(id+'/far',false);
        Ah.toggleRack();
        if(state().rack||!state().flags[nearKey])throw Error('工作台未断电');
        Ah.toggleRack();
        if(!state().rack||state().flags[nearKey]||state().flags[farKey])throw Error('切换工作台改变机柜供电 '+id);
        Ah.toggleExtended();
        if(state().patch!==id+'/far'||state().blocked)throw Error('未先定位 '+item.far);
        act(id+'/near',true);
        if(!document.querySelector('.warning').textContent.includes(item.far))throw Error(id);
        act(id+'/far',false);
        Ah.toggleExtended();
        if(state().patch!==id+'/near'||state().blocked)throw Error('未定位 '+item.port);
        act(id+'/near',false);
        act(id+'/far',true);
        Ah.toggleRack();Ah.toggleRack();
        if(!state().flags[nearKey]||!state().flags[farKey]||!state().flags['isolated/'+item.n])throw Error(id);
      }else if(!state().flags[nearKey])act(id+'/near',false);
    }
    Ah.toggleExtended();
    act('lan1/near',true);
    return [state().railStage,state().blocked];
  });
  assert.equal(half[0],1);
  assert.match(half[1],/推至两侧机耳贴合/);
  assert.doesNotMatch(half[1],/上盖/);

  // The independent rack example may have the same cached routing
  // parameters before and after the bench has restored all joint homes.
  const gapsAfterSwap=await page.evaluate(async()=>{
    const {Ah,links:{items},jumpToStop,state,targets,joints}=fixture;
    Ah.reset();jumpToStop(5);Ah.toggleRack();
    for(const {item} of items){
      if(!state().flags[item.farKey]){
        Ah.patch(item.id+'/far');Ah.togglePart();
      }
      if(!state().flags[item.farKey])throw Error('未拔下 '+item.id);
    }
    const read=()=>items.map(({item,far})=>{
      if(!state().rack||!state().flags[item.farKey]||joints.get(item.farKey).t!==1)throw Error(item.id);
      return far.position.z-targets.get('patch/'+item.id+'/far').face.z;
    });
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    const before=read();
    Ah.toggleRack();
    if(state().rack||!state().removed.has('main-1'))throw Error('工作台丢失');
    Ah.toggleRack();
    await new Promise(requestAnimationFrame);
    return [before,read(),items.map(({item})=>({ac:-44,lan:-34,lc:-29,ib:79})[item.type])];
  });
  assert.equal(gapsAfterSwap[0].length,9);
  assert.deepEqual(gapsAfterSwap[0],gapsAfterSwap[2]);
  assert.deepEqual(gapsAfterSwap[1],gapsAfterSwap[2]);
  assert.deepEqual(errors,[]);
});
