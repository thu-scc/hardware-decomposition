// H100 PCIe P1010. The three covers form part of both the spine and the
// backplate. Leave the corner open on both faces when a cover is removed.
const nvPocket={x:9.88,y:46.10,half:24.43};
const nvCapKeys=i=>['bridge-'+i+'/cap1','bridge-'+i+'/cap2'];
// Keep the organizer indexed by bridge and side. A card carries one
// cover from each of its pair's three bridge positions.
const gpuCapKeys=gpu=>bridgeKey.map((_,j)=>nvCapKeys(3*pairOf(gpu)+j+1)[(gpu-1)%2]);
function nvCapInfo(key){
 const match=/^bridge-(\d+)\/cap([12])$/.exec(key);
 if(!match)return null;
 const i=Number(match[1]),side=Number(match[2]),gpu=2*Math.floor((i-1)/3)+side,j=(i-1)%3;
 return {i,j,side,gpu,id:'gpu-'+gpu,key,z:bridgePositions[j],letter:bridgeKey[j]};
}
// The two sets of three covers are addressed by bridge position *and*
// card side. A loose cap and the shell it came off share only that key.
function chosenCap(s){
 if(s.step!==null||!s.benchMember||s.benchChoice!==s.selected||s.busy)return;
 const cap=nvCapInfo(s.benchMember);
 if(cap&&cap.id===s.selected&&onMat(s,cap.id))return cap;
}
function capOperation(s){
 const cap=chosenCap(s);
 if(!cap)return;
 const key=cap.key,fit=!s.flags[key],pr=procedures.get(cap.id);
 const op=pr.ops.find(a=>a.key===key&&a.remove===fit);
 // Preserve progress at the rear bracket. Moving one cover never moves
 // another cover or changes a screw's state, even in the reverse direction.
 let nextIndex=s.cursor[cap.id]??0;
 // Recheck this row from A if a hand undoes an earlier cap. Stop at
 // the phase boundary even though the reverse row uses the same keys.
 const floor=nextIndex<pr.split?0:pr.split;
 if(nvCapInfo(pr.ops[nextIndex]?.key))
  while(nextIndex>floor&&nvCapInfo(pr.ops[nextIndex-1].key))nextIndex--;
 return {...op,capDirect:true,nextIndex};
}
function pendingCap(s,op){
 if(!op?.part?.startsWith('gpu-')||op.remove||!onMat(s,op.part)||nvCapInfo(op.key))return;
 // A user can protect a card again after starting on its rear plates.
 // Before the next alignment return to just the remaining fitted cover.
 const cap=procedures.get(op.part).ops.find(a=>!a.remove&&nvCapInfo(a.key)&&s.flags[a.key]);
 if(cap)return {...cap,nextIndex:op.index};
}
function skipDoneCaps(id,index,flags){
 const {ops,split}=procedures.get(id);
 const boundary=index<split?split:ops.length;
 while(index<boundary&&nvCapInfo(ops[index].key)&&!!flags[ops[index].key]===ops[index].remove)index++;
 return index;
}
function nvWindows(points,base,corner=.39){
 const top=points[0][1],a=nvPocket.half;
 return [points[0],...bridgePositions.flatMap(z=>[
  [z-a,top],[z-a,base+corner],[z-a+corner,base],[z+a-corner,base],[z+a,base+corner],[z+a,top]
 ]),...points.slice(1)];
}
function nvSpine(g,mat,path,edge=18.295){
 // Match the UV coordinates of the full-length printed strip, trimming the
 // actual triangles. Leaving a transparent decal here would block picking.
 const outline=nvWindows([[-133.4,edge],[133.6,edge],[133.6,5.845],[-133.4,5.845]],nvPocket.x,.14);
 const geo=new vs(path(outline),{depth:.022,bevelEnabled:false});
 const {position,uv}=geo.attributes;
 for(let i=0;i<uv.count;i++)uv.setXY(i,(position.getX(i)+133.4)/267,(position.getY(i)-5.845)/12.45);
 sl(g,geo,mat,0,55.55,0).rotation.set(-Math.PI/2,0,-Math.PI/2);
}
function nvFingers(g,path,solid){
 // P1010 teardown: short bank toward the bracket. The unplated key goes
 // below the contact area. Gold wraps up to the chamfer, not over the edge.
 const substrate=kt(0x252429,.12,.57),edge=kt(0xc5ae79,.28,.48),black=kt(0x19191e,.18,.61);
 const contact=hi(1,6,32,c=>{
  c.fillStyle='#232328';c.fillRect(0,0,1,6);
  c.fillStyle='#37343a';c.fillRect(.4,2.7,.18,3.3);
  c.fillStyle='#403a36';c.beginPath();c.arc(.5,4.65,.24,0,7);c.fill();
  c.fillStyle='#19191c';c.beginPath();c.arc(.5,4.65,.11,0,7);c.fill();
  c.fillStyle='#996c33';c.fillRect(.11,.02,.78,2.96);
  c.fillStyle='#efc565';c.fillRect(.15,.04,.70,2.86);
  c.fillStyle='#ffe39c';c.fillRect(.19,.07,.2,2.75);c.fillRect(.19,.03,.62,.17);
  c.fillStyle='#d4a34b';c.fillRect(.35,2.91,.30,.18);
 });
 contact.metalness=.46;contact.roughness=.36;
 // A separate inner wall closes only the part of the carrier between
 // the fin stack and the three windows.
 for(const z of bridgePositions){
  C(g,black,11.20,46.45,z,1.86,.66,47.74);
  C(g,black,15.91,46.45,z,2.50,.66,47.74);
  C(g,substrate,13.5,46.88,z,1.62,1.56,42);
  for(const [lo,hiZ,first,n] of nvBanks){
   const a=z+lo,b=z+hiZ;
   const outline=[[a,47.66],[a,52.04],[a+.51,52.55],[b-.51,52.55],[b,52.04],[b,47.66]];
   solid(path(outline),1.62,substrate,14.31).rotation.y=-Math.PI/2;
   solid(path([[-.81,52.55],[.81,52.55],[.53,52.92],[-.53,52.92]]),hiZ-lo-1.02,edge,13.5,0,a+.51);
   for(const d of xe)Le(g,contact,13.5+d*nvHalf,50.09,z+first+(n-1)*nvPitch/2,n*nvPitch,4.87,d<0?'left':'right',n);
  }
  // Small plated returns beside the two open ends, behind the bridge socket.
  for(const d of xe){
   C(g,black,13.68,49.13,z+23.79*d,4.85,5.72,.61,.12);
   C(g,edge,13.53,51.95,z+23.66*d,3.81,.20,.68,.055);
  }
 }
}
// Origin is on the PCB centre plane at the bottom of the window. A real
// hollow saddle is open below, with a thumbnail relief along the rear skirt.
function nvCapMesh(){
 const g=new Oe(),resin=kt(0x29292e,.07,.61),inside=kt(0x1d1d21,.07,.65);
 const shape=new Zs(),profile=[[-3.45,.85],[-3.45,9.15],[-3.25,9.45],[4.61,9.45],[4.85,9.21],[4.85,1.24],
  [3.74,1.24],[3.74,8.21],[3.59,8.45],[-2.18,8.45],[-2.42,8.21],[-2.42,.85]];
 profile.forEach(([x,y],i)=>shape[i?'lineTo':'moveTo'](x,y));shape.closePath();
 sl(g,new vs(shape,{depth:48.38,bevelThickness:.064,bevelSize:.055,bevelSegments:2}),resin,0,0,-24.19);
 const lip=new Zs();
 [[-24.22,1.23],[-24.22,.50],[-23.84,.12],[-8.23,.12],[-7.66,.94],[7.66,.94],[8.23,.12],[23.84,.12],[24.22,.50],[24.22,1.23]]
 .forEach(([z,y],i)=>lip[i?'lineTo':'moveTo'](z,y));lip.closePath();
 sl(g,new vs(lip,{depth:1.18,bevelEnabled:false}),resin,4.90,0,0).rotation.y=-Math.PI/2;
 C(g,inside,3.98,.55,0,.56,.86,16.45,.085);
 // Internal guide ribs sit outside the contact rows, clear of the PCB.
 for(const d of xe)for(const k of xe)C(g,inside,d*1.83,5.24,k*21.15,1.5,6.43,1.03,.17);
 return g;
}
function nvCapHardware(parts){
 const sample=nvCapMesh();
 for(let i=1;i<=12;i++)for(const key of nvCapKeys(i)){
  const {id,z}=nvCapInfo(key),card=parts.get(id);
  const cap=joint(card,key,13.50,nvPocket.y,z,(node,t)=>{
   // The card lies backplate up. Clear the pocket along the edge, then
   // lift away from the mat without reaching into the next card's slot.
   node.position.y+=10.4*Ze(1-t,0,.64);
   node.position.x+=16*Ze(1-t,.64,1);
   node.visible=t>0;
  });
  cap.name=key;cap.add(sample.clone());cap.visible=false;
  joints.get(key).duration=.71;
  // When the cap is off, the target is on the exposed long bank. Once
  // fitted the very same action targets the moulded upper surface.
  targets.set(key,{g:card,get point(){
   return re.flags[key]?new I(14.25,55.61,z+4):new I(14.33,51.47,z+5.4);
  }});
 }
}
function nvCapAction(key,fit){
 const {gpu,letter}=nvCapInfo(key),name='GPU '+gpu+' · NVLink '+letter+' 位保护盖';
 return actionOp((fit?'盖回 ':'取下 ')+name,fit?
  '把离机的 H100 平放在防静电垫上，黑色背板朝上。将保护盖的长侧朝向背板，开口对准触点平直套入，检查边缘齐平。':
  '在防静电垫上扶稳 H100，握住保护盖两端，借背板侧凹口沿卡面平直取下。按卡号和桥位收好，三只都取下后再插卡。勿触摸触点。',key,{[key]:+fit});
}
function nvCapHit(key,hit,control,point,parts,flags){
 const {id,z}=nvCapInfo(key);
 if(control===key)return true;
 if(flags[key])return false;
 if(hit!==id)return false;
 const q=parts.get(id).worldToLocal(point.clone());
 return q.x>=nvPocket.x-.04&&q.x<=18.42&&q.y>=nvPocket.y-.04&&q.y<=55.65&&Math.abs(q.z-z)<nvPocket.half;
}
