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
    .replace('  function W() {',`
      window.lab={scene:l,read:()=>re,Ah,joints,cablePick,deskBatch,jumpToStop,cutGroups,I,inletSeat,harness,ray:new jf().ray,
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

test('阵列卡版 JIPMB1 收放不擦碰机箱左壁或 42 号护套，两只 IDC 可分别保持断开',async t=>{
  const page=await open(t,'raid','reduce');
  await page.evaluate(()=>{
    const {I,scene,joints,Ah,read,jumpToStop}=lab;
    jumpToStop(1);
    for(const id of ['fanframe-1','wire-44','wire-45']){
      Ah.select(id);Ah.singlePart();Ah.select(null);
      if(!read().removed.has(id))throw Error('未清空走线通道 '+id);
    }
    const head=joints.get('inlet-1/plug'),guide=joints.get('inlet-1/route');
    const sleeve=scene.parts.get('wire-42').children.find(m=>m.isMesh&&m.userData.control==='wire-42/carry');
    const shell=[];
    head.g.traverse(m=>{
      if(!m.isMesh)return;
      const a=m.geometry.attributes.position;
      for(let i=0;i<a.count;i++)shell.push([m,new I().fromBufferAttribute(a,i)]);
    });
    if(!shell.length||!sleeve)throw Error('没有找到测温插壳或 42 号编织套');
    for(const lift of [0,1])for(const pull of [0,1]){
      const flags={...read().flags,'wire-42/lift':lift,'wire-42/pull':pull};
      scene.update({...read(),flags,table:false},true);
      const pos=sleeve.geometry.attributes.position,line=[];
      for(let i=0;i<pos.count;i+=17){
        line.push(new I().fromBufferAttribute(pos,i).lerp(new I().fromBufferAttribute(pos,i+8),.5)
          .applyMatrix4(sleeve.matrixWorld));
      }
      const point=new I(),ab=new I(),delta=new I();
      head.apply(1);
      for(let j=70;j<=130;j++){
        guide.apply(j/190);
        head.g.updateWorldMatrix(true,true);
        for(const [mesh,v] of shell){
          point.copy(v).applyMatrix4(mesh.matrixWorld);
          if(point.x< -216.7)throw Error('白色插壳穿过左侧板');
          for(let i=1;i<line.length;i++){
            const a=line[i-1],b=line[i];
            if(a.z<45||a.y>88)continue;
            ab.subVectors(b,a);delta.subVectors(point,a);
            const u=Math.min(1,Math.max(0,delta.dot(ab)/ab.lengthSq()));
            if(delta.addScaledVector(ab,-u).length()<2.63)
              throw Error('测温插壳擦到 42 号编织套 '+[lift,pull,j,i]);
          }
        }
      }
    }
  });
});

test('阵列卡版 44 号线出入前舱时不穿过尚未收回的测温线余圈',async t=>{
  const page=await open(t,'raid','no-preference');
  await page.evaluate(()=>{
    const {I,scene,cutGroups,jumpToStop,deskBatch}=lab;
    jumpToStop(1);deskBatch('out','bpframe');
    const {steps,seek}=motion,travel=steps.find(s=>s.stage==='nvme');
    const wires=cutGroups.get('inletLead').children.filter(m=>m.isMesh);
    const region=v=>v.x>=-205&&v.x<=-175&&v.y>68&&v.y<124&&v.z>=216&&v.z<=236;
    const v=new I(),b=new I();
    let comparisons=0;
    for(let i=0;i<=96;i++){
      seek(travel.start+(travel.end-travel.start)*i/96);
      scene.root.updateMatrixWorld(true);
      const loop=[];
      for(const m of wires){
        const a=m.geometry.attributes.position;
        for(let j=0;j<a.count;j+=7){
          v.fromBufferAttribute(a,j).lerp(b.fromBufferAttribute(a,j+3),.5).applyMatrix4(m.matrixWorld);
          if(region(v))loop.push(v.clone());
        }
      }
      scene.parts.get('wire-44').traverseVisible(m=>{
        const a=m.geometry?.attributes.position;if(!m.isMesh||!a)return;
        for(let j=0;j<a.count;j++){
          v.fromBufferAttribute(a,j).applyMatrix4(m.matrixWorld);
          if(!region(v))continue;
          comparisons+=loop.length;
          if(loop.some(c=>c.distanceToSquared(v)<.35**2))throw Error('44 号线蹭到测温线余圈 '+i);
        }
      });
    }
    if(!comparisons)throw Error('未覆盖前舱左侧的交错区');
  });
});

test('44、45 号编织套往返时内弯不折回，分支和整束均保持弧长',async t=>{
  for(const storage of ['direct','raid']){
    const page=await open(t,storage,'no-preference');
    await page.evaluate(storage=>{
      const {scene,deskBatch,jumpToStop,I}=lab;
      const centre=new I(),prior=new I(),segment=new I(),v=new I(),old=new I();
      const spoke=new I(),previous=new I();
      function check(mesh){
        const pos=mesh.geometry.attributes.position;
        let length=0;
        for(let k=0;k<pos.count;k+=19){
          centre.set(0,0,0);
          for(let i=0;i<18;i++)centre.add(v.fromBufferAttribute(pos,k+i));
          centre.divideScalar(18);
          spoke.fromBufferAttribute(pos,k).sub(centre).normalize();
          // Opposite spokes make the strip collapse halfway between two
          // rings, even if every edge still advances along the centreline.
          if(k&&spoke.dot(previous)<.75)throw Error('编织套截面扭转 '+[k/19,spoke.dot(previous)]);
          previous.copy(spoke);
          if(k){
            segment.subVectors(centre,prior);length+=segment.length();
            // An inside-out jacket has at least one longitudinal edge
            // travelling back through the previous ring at the elbow.
            for(let i=0;i<18;i++){
              v.fromBufferAttribute(pos,k+i);old.fromBufferAttribute(pos,k+i-19);
              if(!(v.sub(old).dot(segment)>0))throw Error('套管内侧反折 '+[k/19,i]);
            }
          }
          prior.copy(centre);
        }
        return length;
      }
      for(const install of [false,true]){
        jumpToStop(install?5:0);deskBatch(install?'back':'out','all');
        const {duration,steps,seek}=motion;
        const passes=steps.filter(s=>s.stage==='nvme'||s.stage==='sas');
        if(passes.length!==2||motion.install!==install)throw Error('未找到两束数据线的搬运行程');
        for(const pass of install?passes.reverse():passes){
          const id=pass.peers[0].id;
          const wires=scene.parts.get(id).children.filter(m=>m.isMesh&&m.userData.control===id+'/carry');
          if(wires.length!==(id==='wire-45'&&storage==='raid'?3:1))throw Error(id+' 缺少套管');
          const reference=[];
          for(let i=0;i<=96;i++){
            seek((install?duration-pass.end:pass.start)+(pass.end-pass.start)*i/96);
            for(const [k,m] of wires.entries()){
              const length=check(m);reference[k]??=length;
              if(!(Math.abs(length/reference[k]-1)<.011))throw Error(id+' 编织套长度变化 '+[i,k,length,reference[k]]);
            }
          }
        }
        seek(duration);
      }
    },storage);
  }
});

test('单独拔出 44、45 任一端，编织套从就位姿态连续起弯',async t=>{
  for(const storage of ['direct','raid']){
    const page=await open(t,storage,'reduce');
    await page.evaluate(()=>{
      const {jumpToStop,scene,joints,harness,I}=lab;
      jumpToStop(1);
      const v=new I(),opposite=new I(),origin=new I();
      for(const id of ['wire-44','wire-45']){
        const h=harness.find(h=>h.id===id);
        const jackets=scene.parts.get(id).children.filter(m=>m.isMesh&&m.userData.control===id+'/carry');
        if(jackets.length!==(h.branch?3:1))throw Error(id+' 缺少套管');
        for(const end of h.branch?['lift','pull','liftB']:['lift','pull']){
          const joint=joints.get(id+'/'+end);
          const rings=jackets.map(m=>{
            const pos=m.geometry.attributes.position;
            return {pos,prev:Array.from({length:pos.count/19},()=>new I())};
          });
          for(let i=0;i<=80;i++){
            joint.apply(i/80);h.poseRaid(origin,0,0,0);
            for(const {pos,prev} of rings)for(let k=0;k<prev.length;k++){
              v.fromBufferAttribute(pos,k*19).lerp(opposite.fromBufferAttribute(pos,k*19+9),.5);
              if(i&&v.distanceTo(prev[k])>1.2)throw Error(id+'/'+end+' 编织套跳动 '+[i,k,v.distanceTo(prev[k])]);
              prev[k].copy(v);
            }
          }
          joint.apply(0);h.poseRaid(origin,0,0,0);
        }
      }
    });
    await page.close();
  }
});

for(const storage of ['direct','raid'])test(storage+' 背板 MCIO 两排触片分别吻合，双钩缩回后能越过止挡',async t=>{
  const page=await open(t,storage,'reduce');
  await page.evaluate(storage=>{
    const {jumpToStop,joints,I,scene,ray}=lab;
    jumpToStop(1);scene.root.updateMatrixWorld(true);
    for(const id of storage==='raid'?['wire-44']:['wire-44','wire-45']){
      const clip=joints.get(id+'/clipB'),frame=clip.g.parent,socket=scene.parts.get('backplane-1');
      const inverse=frame.matrixWorld.clone().invert(),hit=new I();
      // Evaluate the actual metal faces in the plug frame. The spring
      // crest and gold finger should meet, with room between contacts.
      function section(node){
        node.updateWorldMatrix(true,true);
        const triangles=[];
        node.traverse(m=>{
          if(!m.isMesh)return;
          const map=inverse.clone().multiply(m.matrixWorld);
          const p=m.geometry.attributes.position,index=m.geometry.index;
          const point=k=>new I().fromBufferAttribute(p,index?index.getX(k):k).applyMatrix4(map);
          for(let i=0;i<(index?.count??p.count);i+=3){
            const a=point(i),b=point(i+1),c=point(i+2);
            if(Math.min(a.z,b.z,c.z)>-.8||Math.max(a.z,b.z,c.z)<-4.12||
               Math.min(a.x,b.x,c.x)>12||Math.max(a.x,b.x,c.x)<-12)continue;
            triangles.push([a,b,c]);
          }
        });
        return (x,y,z,sign)=>{
          ray.origin.set(x,y,z);ray.direction.set(0,sign,0);
          let first=Infinity;
          for(const [a,b,c] of triangles)if(ray.intersectTriangle(a,b,c,false,hit))first=Math.min(first,(hit.y-y)*sign);
          return y+first*sign;
        };
      }
      const seat=section(socket),plug=section(joints.get(id+'/pull').g);
      for(const side of [-1,1])for(let i=-18;i<=18;i++){
        const x=i*.6+.015,y=seat(x,side*1.15,-3.46,-side);
        if(Math.abs(y-side*1.085)>.001||Math.abs(plug(x,0,-3.46,side)-y)>.001||
           i<18&&Math.abs(seat(x+.29,side*1.15,-3.46,-side))>1)
          throw Error(id+' 背板端触片错位 '+[side,i]);
      }
      clip.apply(1);const held=section(frame);
      for(const x of [-3.43,3.43]){
        const lip=seat(x,2.55,-2.13,1);
        if(!(held(x,3.6,-3.44,-1)<lip&&lip<plug(x,3.6,-3.44,-1)))
          throw Error(id+' 锁钩未扣入或无法越过止挡 '+x);
      }
      clip.apply(0);
    }
  },storage);
});

test('直连 44、45 主板端的双面金手指进入插槽，锁钩可退出压窗',async t=>{
  const page=await open(t,'direct','reduce');
  await page.evaluate(()=>{
    const {jumpToStop,joints,I}=lab;
    jumpToStop(1);
    for(const id of ['wire-44','wire-45']){
      const head=joints.get(id+'/lift').g,clip=joints.get(id+'/clipA'),v=new I();
      const frame=head.children.find(m=>m.userData.terminal===id+'/a');
      for(const pressed of [0,1]){
        clip.apply(pressed);head.updateWorldMatrix(true,true);
        const local=frame.matrixWorld.clone().invert(),contacts=[new Set(),new Set()];
        let top=0;
        head.traverse(m=>{
          if(!m.isMesh)return;
          const pos=m.geometry.attributes.position;
          for(let i=0;i<pos.count;i++){
            v.fromBufferAttribute(pos,i).applyMatrix4(m.matrixWorld).applyMatrix4(local);
            if(v.z> -2.5)continue;
            // Below the rim, the two 37-pin springs leave a 1.58 mm slot.
            // The latch runs above their insulating wall, in the cover.
            if(v.y<2.52&&Math.abs(v.y)>.791)throw Error(id+' 插头穿过主板端子座');
            if(Math.abs(Math.abs(v.y)-.79)<.001)
              contacts[+(v.y>0)].add(Math.round(v.x/.6));
            top=Math.max(top,v.y);
          }
        });
        if(contacts.some(row=>row.size!==37))throw Error(id+' 双面金手指不完整');
        if(pressed?top>=3.23:top<=3.23)throw Error(id+' 锁钩未通过金属压窗');
      }
    }
  });
});

test('直连 44 号两端可按任一顺序拔插，主板端单拔时余线留在风扇导轨下',async t=>{
  const page=await open(t,'direct','reduce');
  await page.evaluate(()=>{
    const {scene,I,harness,joints,jumpToStop}=lab;
    jumpToStop(1);
    const wire=harness.find(h=>h.id==='wire-44');
    const jacket=scene.parts.get(wire.id).children.find(m=>m.isMesh&&m.userData.control===wire.id+'/carry');
    const geom=jacket.geometry.attributes.position,v=new I(),opposite=new I(),prev=new I();
    const rings=Array.from({length:geom.count/19},()=>new I());
    let baseLength;
    // Sweep the four edges of the two-plug state space, including the
    // first fraction of a millimetre where a second bow solution can snap.
    for(const [a,b,da,db] of [[0,0,1,0],[1,0,0,1],[1,1,-1,0],[0,1,0,-1]]){
      for(let j=0;j<=48;j++){
        const x=a+da*j/48,y=b+db*j/48;
        joints.get('wire-44/lift').apply(x);joints.get('wire-44/pull').apply(y);
        wire.poseRaid(new I(),0,0);
        let length=0,underRail=0;
        for(const [k,last] of rings.entries()){
          v.fromBufferAttribute(geom,19*k).lerp(opposite.fromBufferAttribute(geom,19*k+9),.5);
          if(k)length+=v.distanceTo(prev);
          if(baseLength&&v.distanceTo(last)>2)throw Error('44 号弯曲跳变 '+[x,y,k]);
          if(!y&&v.z>=124&&v.z<=160){
            if(v.y>49)throw Error('44 号余线冲入风扇架 '+[x,y,k]);
            underRail++;
          }
          prev.copy(v);last.copy(v);
        }
        baseLength??=length;
        if((!y&&!underRail)||!Number.isFinite(length)||Math.abs(length-baseLength)>1)
          throw Error('44 号线长或导轨通道异常 '+[x,y,length]);
      }
    }
  });
});

test('直连 45 号主板端半拔时编织套从风扇架右下折边和 19 号之间通过',async t=>{
  const page=await open(t,'direct','reduce');
  await page.evaluate(()=>{
    const {scene,I,harness,joints,jumpToStop}=lab;
    jumpToStop(1);
    const wire=harness.find(h=>h.id==='wire-45'),v=new I();
    const jacket=scene.parts.get(wire.id).children.find(m=>m.isMesh&&m.userData.control===wire.id+'/carry');
    const geom=jacket.geometry.attributes.position;
    const faces=[],previous=geom.clone(),hit=new I(),{ray}=lab;
    const crossing=v=>v.x>174&&v.x<209&&v.z>77&&v.z<94&&v.y>39;
    scene.parts.get('wire-19').traverseVisible(m=>{
      if(!m.isMesh)return;
      const {index,attributes:{position}}=m.geometry;
      for(let k=0;k<(index?.count??position.count);k+=3){
        const tri=[0,1,2].map(j=>new I().fromBufferAttribute(position,index?index.getX(k+j):k+j));
        if(tri.some(crossing))faces.push(tri);
      }
    });
    if(!faces.length)throw Error('未采样 19 号交叉段');
    // The 96 × 3.14 × 1.34 mm lip is part of the consolidated fan shelf.
    for(let j=0;j<=64;j++){
      joints.get('wire-45/lift').apply(j/64);
      wire.poseRaid(new I(),0,0);
      let near=0;
      for(let i=0;i<geom.count;i++){
        v.fromBufferAttribute(geom,i);
        if(j&&crossing(v)){
          ray.origin.fromBufferAttribute(previous,i);
          const d=ray.direction.subVectors(v,ray.origin).lengthSq();ray.direction.normalize();
          if(d&&faces.some(([a,b,c])=>ray.intersectTriangle(a,b,c,false,hit)&&hit.distanceToSquared(ray.origin)<=d))
            throw Error('45 号擦到 19 号 '+[j,...v.toArray()]);
        }
        if(v.x<107||v.x>203||v.z<90||v.z>105)continue;
        near++;
        if(v.y>=63.46&&v.y<=66.6&&v.z>=95.5&&v.z<=96.84)
          throw Error('45 号擦到右侧折边 '+[j,...v.toArray()]);
      }
      previous.copyArray(geom.array);
      if(!near)throw Error('未采样右侧折边');
    }
  });
});

test('39、40 号线往返工作台时保留弧长、分离八芯并贴合两端压接面',async t=>{
  for(const storage of ['direct','raid']){
    const page=await open(t,storage,'no-preference');
    await page.evaluate(()=>{
      const {scene,jumpToStop,deskBatch,joints,I}=lab;
      const p=new I(),old=new I(),v=new I(),last=new I(),axis=new I();
      // Bin the centreline samples in 2 mm cubes. Each jacket is 1.78 mm across.
      const neighbours=[];
      for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++)
        neighbours.push((x*4096+y)*4096+z);
      const feeds=['wire-39','wire-40'].map(id=>({
        id,wires:scene.parts.get(id).children.filter(m=>m.isMesh&&m.userData.control===id+'/carry')
      }));
      for(const install of [false,true]){
        jumpToStop(install?5:0);deskBatch(install?'back':'out','all');
        const {duration,steps,seek}=motion;
        const pass=steps.find(s=>s.stage==='bp'&&s.bankEnd==='carry'&&s.peers.length===2);
        if(!pass||motion.install!==install)throw Error('缺少两束同时取放的行程');
        for(let k=0;k<=64;k++){
          seek((install?duration-pass.end:pass.start)+(pass.end-pass.start)*k/64);
          scene.root.updateMatrixWorld(true);
          const cells=new Map();
          for(const {id,wires} of feeds){
            if(wires.length!==8)throw Error(id+' 未采样全部八根线芯');
            const a=new I(),b=new I();
            let length=0,radius=Infinity;
            for(const m of wires){
              const pos=m.geometry.attributes.position;
              for(let j=0;j<pos.count;j+=8){
                p.set(0,0,0);
                for(let f=0;f<7;f++)p.add(v.fromBufferAttribute(pos,j+f));
                p.divideScalar(7).applyMatrix4(m.matrixWorld);
                if(j===0)a.add(p);
                if(j===pos.count-8)b.add(p);
                if(j){
                  const span=axis.subVectors(p,old).length();axis.normalize();length+=span;
                  if(j>8)radius=Math.min(radius,span/Math.sqrt(Math.max(0,2*(1-axis.dot(last)))));
                  last.copy(axis);
                }
                old.copy(p);
                const cell=(Math.floor(p.x/2)*4096+Math.floor(p.y/2))*4096+Math.floor(p.z/2);
                if(id==='wire-39'){
                  if(!cells.has(cell))cells.set(cell,[]);
                  cells.get(cell).push(p.clone());
                }else for(const offset of neighbours){
                  const nearby=cells.get(cell+offset);
                  if(nearby?.some(q=>q.distanceToSquared(p)<1.74**2))throw Error('两道背板线交叠 '+k);
                }
              }
            }
            length/=8;
            if(!(length>575&&length<587&&radius>2))throw Error(id+' 线长或局部弯曲异常 '+[k,length,radius]);
            const tipA=joints.get(id+'/lift').g.localToWorld(new I(0,4.44,0));
            const tipB=joints.get(id+'/pull').g.localToWorld(new I(0,0,-4.44));
            if(a.divideScalar(8).distanceTo(tipA)>.04||b.divideScalar(8).distanceTo(tipB)>.04)
              throw Error(id+' 线束脱离压接面 '+[k,a.distanceTo(tipA),b.distanceTo(tipB)]);
          }
        }
        seek(duration);
      }
    });
  }
});

test('40 号单束归位先解锁 39 背板端，托起越过后接回，不动主板端',async t=>{
  for(const storage of ['direct','raid']){
    const page=await open(t,storage,'reduce');
    await page.evaluate(raid=>{
      const {jumpToStop,deskBatch,Ah,read,cablePick}=lab;
      const take=id=>{Ah.select(id);Ah.singlePart();Ah.select(null);if(!read().removed.has(id))throw Error('未取出 '+id)};
      jumpToStop(1);
      for(const id of ['fanframe-1','wire-44','wire-45',...raid?[]:['wire-41']])take(id);
      deskBatch('out','riser');
      if(raid&&!read().removed.has('wire-20'))take('wire-20');
      cablePick('wire-39/pull');Ah.togglePart();Ah.togglePart();Ah.select(null);
      take('wire-40');
      cablePick('wire-39/pull');Ah.togglePart();Ah.select(null);
      if(read().flags['wire-39/pull'])throw Error('未单独接回 39 背板端');
    },storage==='raid');
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.evaluate(()=>{
      const {deskBatch,joints,scene,I}=lab;
      deskBatch('back','fanframe');
      const {steps,duration,seek}=motion;
      const path=steps.filter(s=>['bp','bpRelease'].includes(s.stage)).reverse();
      if(path.map(s=>s.bankEnd||s.stage).join()!=='bpRelease,carry,b')throw Error('临时拔插顺序不对');
      const plug=joints.get('wire-39/pull'),latch=joints.get('wire-39/clipB');
      let height=0,unlocked=false;
      for(const pass of path)for(let k=0;k<=32;k++){
        seek(duration-pass.end+(pass.end-pass.start)*k/32);
        scene.root.updateMatrixWorld(true);
        if(latch.pose>.9)unlocked=true;
        if(!unlocked&&plug.pose>.3)throw Error('未解锁就拔出 39 背板端');
        if(joints.get('wire-39/lift').pose)throw Error('误拔 39 主板端');
        if(pass.bankEnd==='carry'){
          if(plug.pose<.999)throw Error('40 布线时背板端未让开');
          height=Math.max(height,plug.g.getWorldPosition(new I()).y);
        }
      }
      if(!unlocked||height<190||plug.pose>.001||latch.pose>.001)throw Error('未临时托起和接回 39 背板端 '+height);
      if(joints.get('wire-40/pull').pose<.999||joints.get('wire-40/lift').pose<.999)
        throw Error('误接 40 的独立端口');
      seek(duration);
    });
  }
});

test('40 号主板端单拔及复位，八芯弯曲仍在 19 号排线下方',async t=>{
  for(const storage of ['direct','raid']){
    const page=await open(t,storage,'reduce');
    await page.evaluate(()=>{
      const {scene,I,harness,joints,jumpToStop}=lab;
      jumpToStop(1);
      const feed=harness.find(h=>h.id==='wire-40'),v=new I(),p=new I(),prev=new I();
      const wires=scene.parts.get(feed.id).children.filter(m=>m.isMesh&&m.userData.control===feed.id+'/carry');
      const crossing=v=>v.x>=207.9&&v.x<=213&&v.z>=-91&&v.z<=-56;
      let floor=Infinity;
      scene.parts.get('wire-19').traverseVisible(m=>{
        if(!m.isMesh)return;
        const attr=m.geometry.attributes.position;
        for(let j=0;j<attr.count;j++){
          v.fromBufferAttribute(attr,j);
          if(crossing(v))floor=Math.min(floor,v.y);
        }
      });
      if(!Number.isFinite(floor)||wires.length!==8)throw Error('未覆盖 19 和 40 号交叉处');
      const lengths=[];
      for(let step=0;step<=64;step++){
        joints.get('wire-40/lift').apply(1-Math.abs(step-32)/32);
        feed.poseBP(new I(),0,0);feed.parkBP(0);
        let count=0;
        for(const [index,m] of wires.entries()){
          const pos=m.geometry.attributes.position;
          let len=0;
          for(let j=0;j<pos.count;j+=8){
            p.set(0,0,0);
            for(let i=0;i<7;i++){
              v.fromBufferAttribute(pos,j+i);p.add(v);
              if(!crossing(v))continue;
              count++;
              if(v.y>=floor)throw Error('BP_PWR2 顶入 19 号排线 '+[step,index,v.y,floor]);
            }
            p.divideScalar(7);
            if(j)len+=p.distanceTo(prev);prev.copy(p);
          }
          lengths[index]??=len;
          if(!Number.isFinite(len)||Math.abs(lengths[index]-len)>1)throw Error('40 号线芯突然伸缩 '+[step,index,len]);
        }
        if(!count)throw Error('40 号线移出原通道');
      }
    });
  }
});

test('平放的支架带动测温板，收好的线头离桌，已分开的盘体、托架及转接板只抬起选中件',async t=>{
  const page=await open(t,'raid','reduce');
  await page.evaluate(()=>{
    const {Ah,jumpToStop,deskBatch,scene,joints,I}=lab;
    const y=g=>g.getWorldPosition(new I()).y;
    const part=id=>scene.parts.get(id);
    const select=(id,member)=>{
      if(id)Ah.hitPiece(id,false,member);else Ah.select(null);
      scene.workbench.tick(.22);
    };
    const check=(g,height)=>{if(Math.abs(y(g)-height)>.01)throw Error([y(g),height].join(' != '))};
    jumpToStop(1);deskBatch('out','bpframe');Ah.tableView(true);
    const frame=part('bpframe-1'),board=part('backplane-1'),sensor=part('inlet-1');
    let base=y(frame);
    const point=new I();
    sensor.updateWorldMatrix(true,true);
    sensor.traverseVisible(m=>{
      if(!m.isMesh)return;
      const p=m.geometry.attributes.position;
      for(let i=0;i<p.count;i++)
        if(point.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld).y<0)throw Error('收好的进风线埋进桌面');
    });
    for(const rise of [12,0]){
      select(rise?'bpframe-1':null);
      for(const g of [frame,board,sensor])check(g,base+rise);
    }
    jumpToStop(5);
    for(const id of ['drive-1','drive-21','riser-1']){
      const key=id+(id==='riser-1'?'/bracket':'/ssd'),host=part(id),loose=joints.get(key).g;
      if(joints.get(key).t!==1)throw Error('未拆分 '+id);
      const h=y(host),l=y(loose);
      select(id,key);check(host,h);check(loose,l+12);
      select(id,id);check(host,h+12);check(loose,l);
      select(null);check(host,h);check(loose,l);
    }
  });
});

test('机架前后立柱不侵入电源、网卡与桥片的搬运路径',async t=>{
  for(const [id,extended] of [['psu-4',true],['nic-1',true],['bridge-1',true],['psu-2',false]]){
    const page=await open(t,'raid','reduce');
    await page.evaluate(([id,extended])=>{
      const {Ah,jumpToStop}=lab;
      jumpToStop(+extended);Ah.toggleRack();
      if(!extended){
        Ah.select('drive-24');
        for(let i=0;i<5;i++)Ah.togglePart();
        Ah.select(null);
      }
      if(id==='bridge-1'){Ah.select('brace-1');Ah.singlePart();Ah.select(null)}
      Ah.select(id);
    },[id,extended]);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.evaluate(id=>{
      const {Ah,box,scene}=lab;
      Ah.singlePart();
      const {duration,seek}=motion;
      let count=0;
      for(let i=0;i<151;i++){
        seek(duration*i/151);
        if(!scene.rackVisual.visible||!scene.parts.get(id).visible)continue;
        const {min,max}=box(id);count++;
        for(const [x,z,w,d] of [[258,325.5,14,49],[258,-395.5,14,49],[284,406,32,39],[284,-476,32,39]])
          if(min.x<x+w/2&&max.x>x-w/2&&min.z<z+d/2&&max.z>z-d/2)throw Error([id,i,x,z].join(' '));
      }
      if(!count)throw Error('未测得机架上的 '+id);
    },id);
    await page.close();
  }
});

for(const storage of ['direct','raid'])test(storage+' 同槽 A 排线仍在时，B 拉带露在折返边缘外，按住拉带可沿轴线拔出',async t=>{
  const page=await open(t,storage,'reduce');
  await page.evaluate(()=>{
    const {jumpToStop,scene,joints,Ah,I,ray,read,cablePick}=lab;
    const hit=new I(),at=new I();
    for(let slot=1;slot<=8;slot++){
      jumpToStop(1);
      const first=1+3*Math.floor((slot-1)/2);
      for(const part of ['brace-1',...[0,1,2].map(i=>'bridge-'+(first+i)),'gpu-'+slot]){
        Ah.select(part);Ah.singlePart();
      }
      const n=2*slot+(slot>4?2:0),id='wire-'+n,mate='wire-'+(n-1);
      if(!read().removed.has('gpu-'+slot)||read().removed.has(mate))throw Error('未保留同槽 A 排线 '+id);
      scene.root.updateMatrixWorld(true);
      const tab=joints.get(id+'/clipB').g,faces=[];
      // Include A's physical ribbon even if the service view cuts it away.
      scene.parts.get(mate).traverse(m=>{
        if(!m.isMesh)return;
        const p=m.geometry.attributes.position,index=m.geometry.index;
        const vertices=Array.from({length:p.count},(_,i)=>new I().fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld));
        const vertex=i=>vertices[index?index.getX(i):i];
        for(let i=0;i<(index?.count??p.count);i+=3)faces.push([vertex(i),vertex(i+1),vertex(i+2)]);
      });
      const check=()=>{
        tab.getWorldPosition(at);
        ray.direction.set(0,1,0);
        for(let j=-1;j<8;j++){
          ray.origin.copy(at);
          if(j>=0){ray.origin.x+=3.5*Math.cos(j*Math.PI/4);ray.origin.z+=3.5*Math.sin(j*Math.PI/4)}
          if(faces.some(([a,b,c])=>ray.intersectTriangle(a,b,c,false,hit)))
            throw Error(id+' 拉带上方被 '+mate+' 挡住');
        }
      };
      cablePick(id+'/pull');check();
      Ah.togglePart();check();
      Ah.togglePart();check();
      if(!read().flags[id+'/pull']||read().flags[mate+'/pull']||read().flags[id+'/lift'])
        throw Error(id+' 未能单独断开子板端');
    }
  });
});
