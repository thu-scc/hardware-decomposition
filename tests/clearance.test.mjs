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
      window.lab={scene:l,read:()=>re,Ah,joints,deskBatch,jumpToStop,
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
      pose({rack:true,extended:true,railStage:2,rackCards:true,table:false});
      desk.display({position:{y:-30}});
      check(desk.sideCart.visible,'仰视推车丢失');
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
