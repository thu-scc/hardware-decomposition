import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dir=mkdtempSync(join(tmpdir(),'racklab-clearance-'));
let browser;
before(async()=>{
  cpSync(new URL('../dist/',import.meta.url),dir,{recursive:true});
  const assets=join(dir,'assets');
  const app=join(assets,readdirSync(assets).find(f=>/^app\..+\.js$/.test(f)));
  // Expose the production solver and its clock only in the offline test copy.
  writeFileSync(app,readFileSync(app,'utf8')
    .replace('return { root: n, chassis:t,','return { root: n, chassis:t, rackVisual,')
    .replace('return {set,table,tray,fast,covers,','return {set,table,tray,fast,covers,sideCart,')
    .replace('  function W() {',`
      window.lab={scene:l,read:()=>re,Ah,joints,deskBatch,jumpToStop,cutGroups,I,inletSeat,
        box(id,axes){
          const node=typeof id==='string'?l.parts.get(id):id, bounds=new ln(), temp=new ln();
          node.updateWorldMatrix(true,true);
          node.traverseVisible(m=>{
            if(!m.isMesh)return;
            if(!m.geometry.boundingBox)m.geometry.computeBoundingBox();
            const world=axes?new ae().multiplyMatrices(axes,m.matrixWorld):m.matrixWorld;
            bounds.union(temp.copy(m.geometry.boundingBox).applyMatrix4(world));
          });
          if(bounds.isEmpty())throw Error('部件不可见 '+id);
          return bounds;
        }};
      function W() {`)
    .replace('return {tick,restore};',`
      window.motion={steps,duration,install,seek(time){elapsed=time;last=undefined;return tick()}};
      return {tick,restore};`));
  browser=await chromium.launch({channel:'chrome'});
});
after(async()=>{await browser?.close();rmSync(dir,{recursive:true,force:true})});

async function open(t,storage,reducedMotion){
  const page=await browser.newPage({offline:true,reducedMotion});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
  await page.goto(pathToFileURL(join(dir,'index.html')).href+'?storage='+storage);
  await page.waitForFunction(()=>window.lab);
  return page;
}

test('H100 在共同旋转坐标系中整批往返无交叠，机尾抽插通道不经过横梁和桥片',async t=>{
  const page=await open(t,'raid','no-preference');
  await page.evaluate(()=>{
    const {jumpToStop,deskBatch,scene,box,Ah}=lab;
    for(const install of [false,true]){
      jumpToStop(install?5:0);
      deskBatch(install?'back':'out','all');
      const {duration,steps,seek}=motion;
      const s=steps.find(s=>s.stage==='gpu'&&s.role==='rest');
      const ids=s.peers.map(p=>p.id);
      if(ids.length!==7||motion.install!==install)throw Error('未播放余下七张卡');
      const card=scene.parts.get(ids[0]);
      for(let i=1;i<128;i++){
        seek((install?duration-s.end:s.start)+(s.end-s.start)*i/128);
        // The seven cards roll together. A world-aligned box alone can
        // falsely report that two parallel slanted boards intersect.
        const axes=card.matrixWorld.clone().makeRotationFromQuaternion(card.quaternion.clone().invert());
        const bounds=ids.map(id=>box(id,axes));
        for(let a=0;a<ids.length;a++)for(let b=0;b<a;b++)
          if(bounds[a].intersectsBox(bounds[b]))throw Error([install,i,ids[a],ids[b]].join(' '));
      }
      seek(duration);
    }
    for(const id of ['ocp-1','psu-1']){
      jumpToStop(4);Ah.select(id);Ah.singlePart();
      const {duration,seek,steps}=motion;
      if(!motion.install||!steps.some(s=>s.stage===id.split('-')[0]))throw Error('未装回 '+id);
      const parked=['brace-1',...Array.from({length:12},(_,i)=>'bridge-'+(i+1))];
      for(let i=1;i<96;i++){
        seek(duration*i/96);
        const part=box(id);
        for(const fixed of parked)if(box(fixed).intersectsBox(part))throw Error(id+' 碰到 '+fixed);
      }
      seek(duration);
    }
  });
});

test('机架分解留出中间卡位和立柱，已拆件、剖视与承托面保持对齐',async t=>{
  for(const storage of ['raid','direct']){
    const page=await open(t,storage,'reduce');
    await page.evaluate(()=>{
      const {scene,read,box,joints,jumpToStop,deskBatch,Ah}=lab;
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      const pose=change=>scene.update({...read(),...change},true);
      for(const railStage of [0,2]){
        pose({rack:true,extended:!!railStage,railStage,exploded:true});
        for(const id of scene.parts.keys())if(/^(gpu|bridge)-/.test(id)){
          const b=box(id);
          check(b.min.x>-225&&b.max.x<225,id+' 侵入机架立柱');
        }
        for(const [id,gpu] of [['nic-1','gpu-4'],['raid-1','gpu-5']])
          if(scene.parts.has(id))check(!box(id).intersectsBox(box(gpu)),id+' 侵入 '+gpu);
      }
      for(const i of [3,4,5]){
        jumpToStop(i);pose({exploded:true,table:false});
        check(box('daughter-1').min.y>Math.max(box('main-1').max.y,box('riser-1').max.y),'子板层级 '+i);
      }
      jumpToStop(5);
      for(const node of ['wire-37','wire-38',joints.get('riser-1/bracket').g])
        check(Math.abs(box(node).min.y-.26)<.02,'未落在台面 '+node);
      const brace=box('brace-1');
      check(brace.min.z>=-817&&brace.max.z<=-611,'横梁超出 08 区');
      const desk=scene.workbench;
      const mat=desk.table.children[0].children.find(m=>m.isMesh),solid=mat.material;
      desk.display({position:{y:-100}});
      check(desk.table.visible&&mat.material.transparent&&!mat.material.depthWrite,'仰视台面遮挡');
      desk.display({position:{y:100}});
      check(mat.material===solid,'俯视未恢复台面');
      pose({rack:true,extended:true,railStage:2,rackCards:true,table:false,step:1});
      desk.display({position:{y:-30}});
      check(desk.sideCart.visible,'训练仰视推车丢失');
      pose({rack:true,extended:true,railStage:2,step:null,table:true});
      desk.display({position:{y:-30}});
      check(desk.table.visible&&desk.table.position.x>1500&&!desk.sideCart.visible,'机架旁未留出独立工作台');
      check(box('dimm-1').min.x>340&&box('gpu-1').min.x>340,'散件穿过机架立柱');
      jumpToStop(1);
      pose({rack:true,extended:true,railStage:2,selected:'fan-1',removed:new Set(['cover-1','fan-1']),
        busy:true,playing:{part:'fan-1',key:'fan-1/seat'}});
      check(!scene.rackVisual.visible,'风扇座剖视仍显示立柱');
      jumpToStop(1);deskBatch('out','fanframe');Ah.select('wire-44');
      const ghost=scene.root.getObjectByName('cutaway/2');
      check(read().removed.has('fanframe-1')&&ghost?.parent===scene.parts.get('fanframe-1'),'风扇架剖视未随架移动');
      check(!ghost.parent.visible||box(ghost).min.z>750,'空机箱残留风扇架');
    });
  }
});

test('进风测温线四芯连续，先垂直脱开 JIPMB1，收回后随支架移动',async t=>{
  for(const storage of ['direct','raid']){
    const page=await open(t,storage,'reduce');
    await page.evaluate(()=>{
      const {I,inletSeat,cutGroups,joints,Ah,deskBatch,read}=lab;
      const key='inlet-1/plug',j=joints.get(key),route=joints.get('inlet-1/route'),plug=j.g;
      const wires=cutGroups.get('inletLead').children.filter(n=>n.isMesh);
      const seat=new I(...inletSeat);seat.y+=8.4;
      const check=(ok,msg)=>{if(!ok)throw Error(msg)};
      check(wires.length===4&&plug.position.distanceTo(seat)<.001,'主板接头未就位');
      // Each six-sided ring has a repeated seam. Opposite vertices give
      // its centre without assuming any particular roll of the conductor.
      function ring(p,k){
        return new I().fromBufferAttribute(p,k*7).lerp(new I().fromBufferAttribute(p,k*7+3),.5);
      }
      for(let i=0;i<=100;i++){
        j.apply(Math.min(i/28,1));route.apply(Math.max(0,(i-28)/72));
        if(i===28)check(plug.position.y-seat.y>6.2&&plug.position.x===seat.x&&
          plug.position.z===seat.z&&plug.quaternion.w===1,'离开壳口前侧扭');
        const row=wires.map(m=>m.geometry.attributes.position),n=row[0].count/7;
        for(const [a,p] of row.entries()){
          const start=new I(0,5.2,3.75-2.5*a).applyQuaternion(plug.quaternion).add(plug.position);
          check(ring(p,0).distanceTo(start)<.01&&ring(p,n-1).distanceTo(new I(-199+3.75-2.5*a,145.7,243))<.01,'端子脱线 '+i);
        }
        let length=0,prev;
        for(let k=0;k<n;k++){
          const center=new I();
          for(const p of row){
            const v=ring(p,k);
            check(Math.abs(v.distanceTo(new I().fromBufferAttribute(p,k*7))-.37)<.001,'线身塌陷 '+i+' / '+k);
            center.add(v);
          }
          center.multiplyScalar(.25);
          if(prev)length+=prev.distanceTo(center);
          prev=center;
        }
        check(Math.abs(length-800)<4,'收放改变线长 '+length);
      }
      check(plug.position.z>220,'白插壳未随支架收好');
      route.apply(0);j.apply(0);
      for(const part of ['main','bpframe','wire','all']){
        Ah.reset();deskBatch('out',part);
        check(read().flags[key]&&plug.position.z>220,'带线拆卸 '+part);
        check(read().removed.has('bpframe-1')===(part==='all'||part==='bpframe'),'误拆支架 '+part);
        deskBatch('back',part);
        check(!read().flags[key]&&plug.position.distanceTo(seat)<.001&&!read().removed.size,'未复接 '+part);
      }
    });
  }
});

test('分解和合并视图先留出测温插壳通道，关闭预览后接头和风扇架复位',async t=>{
  for(const storage of ['direct','raid']){
    const page=await open(t,storage,'no-preference');
    await page.evaluate(()=>{
      const {scene,read,joints,I,inletSeat}=lab;
      const tray=scene.parts.get('fanframe-1'),lead=joints.get('inlet-1/plug');
      const fan8=joints.get('wire-36/lift').g,home=fan8.position.clone();
      for(const exploded of [true,false]){
        scene.update({...read(),exploded});
        let crossing=false;
        for(let i=0;i<480;i++){
          const busy=scene.tick(.01),p=lead.g.position;
          const carrier=scene.parts.get('bpframe-1');
          // The stowed lead starts at z≈223 and the fan partitions
          // extend to z≈201. Keep both clear of the fixed front apron.
          if(carrier.position.z<-.01||carrier.position.y>0&&carrier.position.z<147||
            carrier.position.z>.01&&joints.get('bpframe-1/bolt1').g.visible)
            throw Error('收线后支架与风扇隔板、侧壁或顶板相交');
          if(tray.position.y>1&&fan8.position.x-home.x<10)
            throw Error('FAN8 未向内收起，抬架时会撞上 44 号线');
          if(lead.path>0&&lead.path<1&&p.z>103&&p.z<184){
            crossing=true;
            if(tray.position.y<18||joints.get('fanframe-1/bolt1').g.visible)
              throw Error('插壳经过风扇架时未留出通道 '+p.z);
          }
          if(!busy)break;
        }
        if(!crossing||read().flags['inlet-1/plug'])throw Error('分解未收放引线或改变了拆装状态');
      }
      const seat=new I(...inletSeat);seat.y+=8.4;
      if(tray.position.y||fan8.position.distanceTo(home)>.001||
        !joints.get('fanframe-1/bolt1').g.visible||lead.g.position.distanceTo(seat)>.001)
        throw Error('合并后未复位');
    });
  }
});
