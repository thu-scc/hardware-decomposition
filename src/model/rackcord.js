// Every connector has one logical joint. The remote end stays on the frame.
// Only the cabinet owns these long runs. The short service leads are retained
// for the unplugged, stand-alone workstation and for the wiring close-ups.
// Routes are measured from the base of the service node. Keep each
// AC boot on its own level as it moves across the other three feeds.
const supplyLanes=[-33,-54,-76,-12];
const rackLinks=[
 ...[1,2,3,4].map(n=>({id:'ac'+n,type:'ac',owner:'psu-'+n,name:'AC '+n,port:'PSU '+n,far:'PDU '+(n<3?'A':'B')+' · '+([1,4].includes(n)?12:13),nearKey:'ac/'+n,colour:0x26282e,r:4.75})),
 ...[1,2].map(n=>({id:'lan'+n,type:'lan',owner:'riser-1',name:'LAN '+n,port:'万兆电口 '+n,far:'U40 · '+(2*n-1)+' 口',nearKey:'riser-1/plug'+n,colour:n===1?0x286fbd:0x148695,r:2.79})),
 ...[1,2].map(n=>({id:'lc'+n,type:'lc',owner:'ocp-1',name:'LC '+n,port:'SFP28 · P'+n,far:'U41 · '+(43+2*n)+' 口',nearKey:'ocp-1/plug'+n,colour:n===1?0x23beba:0x47ccc8,r:1})),
 {id:'ipmi1',type:'lan',owner:'riser-1',name:'IPMI 管理网线',port:'IPMI',far:'U40 · 25 口',nearKey:'riser-1/plug3',colour:0xf08a28,r:2.79},
 {id:'ib',type:'ib',owner:'nic-1',name:'IB DAC',port:'CX-7 · OSFP',far:'U42 前侧 · 1 号笼',nearKey:'nic-1/plug',colour:0x25272e,r:4.45}
];
for(const item of rackLinks){
 item.farKey='patch/'+item.id+'/far';
 item.n=Number(item.id.at(-1))||1;
}
const rackLinkById=id=>rackLinks.find(x=>x.id===id);
function rackItem(s){
 if(!s.patch||!s.rack||s.step!==null||s.exploded||s.solo)return;
 const [id,side]=s.patch.split('/'),item=rackLinkById(id);
 if(item?.owner!==s.selected)return;
 const near=side==='near',key=near?item.nearKey:item.farKey;
 return {item,near,key,off:!!s.flags[key],side};
}
function rackAct(s){
 const value=rackItem(s);if(!value)return;
 const {item:d,near,key,off,side}=value;
 const label=(off?'接回':'拔出')+(near?d.port:d.far);
 return {key:'patch/'+d.id+'/'+side,flags:{[key]:+!off,...(near&&d.type!=='ac'?{[key.replace('/plug','/tab')]:0}:{}),...(!near&&d.type==='ac'?{['isolated/'+d.n]:+!off}:{})},safety:true,patch:true,label,title:label,part:d.owner,remove:!off};
}
// Group shortcuts may use the plug-only path only while no module,
// bail or fastener on the entire owner needs attention.
function plugOnly(s,item){
 const id=item.owner,f=s.flags;
 if(item.type==='ac'||s.removed.has(id))return false;
 if(item.type==='lc')return ![1,2].some(n=>f[id+'/bail'+n]||f[id+'/optic'+n])&&!f[id+'/bolt']&&!f[id+'/release'];
 if(item.type==='lan'&&(f[id+'/com']||f[id+'/vga']))return false;
 return (s.cursor[id]||0)<=(item.type==='lan'?4:2);
}
// An empty cage accepts its module only after the carrier is secure.
// The OSFP card also needs the temporary slot filler out of its way.
function rearSecured(s,id){
 const f=s.flags;
 if(s.removed.has(id))return false;
 if(id==='ocp-1')return !f[id+'/bolt']&&!f[id+'/release'];
 if(id==='nic-1')return !f[id+'/bolt']&&!f[id+'/lift']&&!f[id+'/blank'];
 return id==='riser-1';
}
// The other optical cage and the two internal D-sub jumpers do not
// occupy this mouth. Test only the selected port and its actual mount.
function outletBlock(s,item){
 const {owner:id,type,n}=item,f=s.flags;
 if(type==='lc'){
  // The LC socket is part of the module, including when it is on the mat.
  if(f[id+'/bail'+n])return '请先合上 P'+n+' 光模块的拉环。';
  if(f[id+'/optic'+n]||onMat(s,id))return;
 }
 if(s.removed.has(id))return '请先装回'+Dn(id)+'。';
 if(type==='ac'){
  if(!s.cursor[id])return;
  const pr=procedures.get(id);
  if(s.cursor[id]>=pr.split)return item.port+(f[id+'/engage']?
    ' 尚未锁定。请先按住面框推到底，再合上拉环。':' 已锁定。请合上拉环，再接回交流线。');
  return item.port+' 尚在拆卸中。请先装稳电源并合上拉环。';
 }
 if(rearSecured(s,id))return;
 return '请先装稳'+Dn(id)+'并复原接口。';
}
function rackBlock(s){
 const v=rackItem(s);if(!v)return null;
 const {item,near,off}=v;
 if(!near){
  if(item.type==='ac'&&off&&s.flags[item.nearKey])return '先接回 '+item.port+'，最后接回 PDU 端。';
  return null;
 }
 if(s.extended||s.railStage){
  const loose=s.removed.has('cover-1')||s.cursor['cover-1'];
  return '请先'+(loose?'盖好并锁紧上盖，':'')+'沿导轨将机箱推至两侧机耳贴合，再操作服务器端。';
 }
 if(item.type==='ac'&&!s.flags[item.farKey])return '请先断开 '+item.far+'，再操作 '+item.port+'。';
 if(item.type==='ac'&&!off&&!s.removed.has(item.owner))return null;
 return outletBlock(s,item)??null;
}
// A service port can be changed through its cable, the card or the rack.
// Skip only physically completed strokes in this direction. A missing
// plug has already cleared its push tab, which springs back by itself.
const rearHost=id=>id==='ocp-1'||id==='riser-1'||id==='nic-1';
const rearStroke=a=>/\/(?:tab[12]?|plug[12]?|bail[12]|optic[12]|cage[12]|jack[12]|port|com|vga)$/.test(a.key);
function nextRearStep(pr,flags,index){
 while(index<pr.ops.length){
  const a=pr.ops[index];
  if(!rearStroke(a))break;
  const clear=a.remove&&(a.key.includes('/tab')&&flags[a.key.replace('/tab','/plug')]||
   a.key.includes('/bail')&&flags[a.key.replace('/bail','/optic')]);
  if(!clear&&!Object.entries(a.flags).every(([k,value])=>(flags[k]||0)===value))break;
  index++;
 }
 return index%pr.ops.length;
}
function rearProgress(s,id,flags,back=s.cursor[id]>=procedures.get(id).split){
 const pr=procedures.get(id);
 return nextRearStep(pr,flags,back?pr.ops.findLastIndex(a=>!rearStroke(a))+1:0);
}
function serviceOperation(s,pr){
 if(!pr)return;
 const id=s.selected,i=s.cursor[id]||0;
 if(id.startsWith('drive-')&&s.step===null)return driveStep(s,id,pr,i);
 return pr.ops[rearHost(id)?nextRearStep(pr,s.flags,i):i];
}
function freeRackAdvance(state,next,id){
 if(!state.rack||!(state.extended||state.railStage)||state.step!==null||state.patch||!rearHost(id))return;
 const pr=procedures.get(id);
 for(let index=next.cursor[id];index>=pr.split;index=next.cursor[id]){
  const a=pr.ops[index];
  if(!/\/(jack[12]|port)$/.test(a.key))break;
  next.cursor[id]=nextRearStep(pr,next.flags,index+1);
 }
}
// On extension every server plug is parked. On return resume the
// external connections unless the user had started stripping the card.
// Separate workbench sessions own their own flags and rail position.
function resumeRackPorts(before,next){
 if(!before.rack||before.step!==null||next.step!==null||before.railLab||next.railLab||
    before.removed!==next.removed||before.flags!==next.flags)return;
 const out=next.rack&&!!(next.extended||next.railStage);
 if(out===!!(before.extended||before.railStage))return;
 for(const id of ['riser-1','ocp-1','nic-1']){
  const i=next.cursor[id]||0,refit=i>=procedures.get(id).split;
  if(out){
   if(refit){
    if(next.cursor===before.cursor)next.cursor={...next.cursor};
    freeRackAdvance(next,next,id);
   }
   continue;
  }
  if(!rearSecured(next,id))continue;
  if(i&&!refit&&(!next.rack||!plugOnly(next,rackLinks.find(item=>item.owner===id))))continue;
  const at=rearProgress(next,id,next.flags,true);
  if(at!==i)next.cursor={...next.cursor,[id]:at};
 }
}
// The receptacle stays in the cabinet when its lead is withdrawn.
// Intersect its aperture on the installed face, not the plug's moving
// bounding box. U42 faces into the cold aisle, opposite U40 and U41.
function rackSocket(s,pick){
 if(!s.rack||s.step!==null||s.solo||s.exploded||s.busy||s.railLab||s.fastRails)return;
 const ray=pick.hitRay();
 for(const item of rackLinks){
  const {id,farKey,nearKey,type}=item;
  if(s.flags[farKey]){
   const face=targets.get(farKey).face;
   const ib=type==='ib',ac=type==='ac',lc=type==='lc';
   if(inside(face,ib?-1:1,ib?10.4:ac?11.9:5.82,ib?6.74:ac?7.7:lc?2.94:5.92))return id+'/far';
  }
  if(type!=='ac'||!s.flags[nearKey]||s.extended||s.railStage||outletBlock(s,item))continue;
  // A service check on a PSU also points at the inlet.
  if(!s.patch&&s.selected===item.owner)continue;
  if(inside(targets.get('patch/'+id+'/near').face,1,11.4,7.36))return id+'/near';
 }
 function inside(face,sign,width,height){
  if(ray.direction.z*sign<.12)return false;
  const t=(face.z-ray.origin.z)/ray.direction.z;
  if(t<0||t>pick.hitDistance()+.6)return false;
  return Math.abs(ray.origin.x+ray.direction.x*t-face.x)<width&&
         Math.abs(ray.origin.y+ray.direction.y*t-face.y)<height;
 }
}
function rackLinkCamera(s,box){
 const {item,near,off,side}=rackItem(s),key='patch/'+item.id+'/'+side;
 const mark=targets.get(key),v=mark.g.localToWorld(mark.point.clone()),face=mark.face;
 const ib=item.type==='ib',ac=item.type==='ac',lc=item.type==='lc';
 // Look over the returning DAC leg at the CX-7 end. At a grazing
 // angle that leg hides both the blue pull tab and its hit surface.
 let yaw=near?ib?207:ac?156:lc?158:138:ib?154:ac?204:164;
 let tilt=near?ib?31:ac?34:lc?43:27:ib?31:ac?29:42;
 if(near&&item.type==='lan'&&item.n===1)yaw=222;
 if(!near&&lc){yaw=189;tilt=13}
 if(!near&&ib){yaw=29;tilt=-13}
 if(near&&ac&&item.n>2)yaw=204;
 if(near&&off&&ac){tilt=5;yaw=180}
 if(near&&off&&ib){tilt=27;yaw=199}
 if(near&&off&&item.type==='lan'){yaw=item.n===1?175:185;tilt=5}
 if(!near&&ac&&item.n>2)yaw=156;
 if(!near&&ac&&(item.n===2||item.n===3)){yaw=item.n===2?158:202;tilt=19}
 if(!near&&off&&ac){yaw=[204,165,190,156][item.n-1];tilt=35}
 if(!near&&off&&lc){yaw=188;tilt=25}
 if(!near&&off&&ib){yaw=55;tilt=-20}
 // With the transceiver on the cart, frame its empty socket closely
 // enough to pick. The parked LC head may be across the cabinet.
 if(lc&&near&&off&&!s.blocked&&face.distanceTo(v)>120)v.copy(face);
 const w=ib?123:ac?96:lc?64:62,h=ib?78:ac?65:43,d=ib?135:ac?98:73;
 const bounds=new ln().setFromCenterAndSize(v,new I(w,h,d));
 if(!s.blocked||!near)bounds.expandByPoint(face);
 box.copy(bounds);
 return {yaw:on(yaw),tilt:on(tilt)};
}
function rackLinksPanel(s){
 const {item,near,off}=rackItem(s),a=rackAct(s),where=near?'服务器端':item.type==='ac'?'PDU 端':'交换机端';
 const a11y=(side,flag)=>`<small>${side} · ${flag?'已拔':'已接'}</small>`;
 const note=item.type==='ac'?(s.flags[item.farKey]?'本路 PDU 端已断开。接线时先接电源模块，最后接 PDU。':'本路 PDU 端仍接入。关机并隔离上游供电后，先拔 PDU 端。')+'握住绝缘壳体，沿轴线操作。PDU 侧是 C14 公头，电源模块侧是 C13 母头。':
  item.type==='lan'?'握住水晶头护套。拔线时先压下弹片，插入时沿导向平推至弹片回弹。':
  item.type==='lc'?'双芯 LC 的两个插芯同时进退。压住双联弹片拔出，接回前确认极性和端面清洁。勿直视光口。':
  'U42 的 MQM9700-NS2R 从前侧端口进冷风，后侧电源排热风。交换机端为带散热鳍片的双口 OSFP。双股线从柜顶绕到机尾，平顶分支接单口 CX-7，另一股带防尘保护。先拉解锁环，再握住插壳沿轴线拔出。遇阻停手，勿硬拉线身。';
 const focus=off?'已断开':'已接入';
 return `<div class="panel-head"><button id="back">${Te('back')}部件清单</button><span class="status ${off?'out':''}">${focus}</span></div>
 <div class="panel-scroll patch-scroll">
 <h2>机柜线缆</h2><div class="patch-picker">${rackLinks.map(d=>`<button data-plug="${d.id}/${near?'near':'far'}" aria-pressed="${item===d}"><i style="background:#${d.colour.toString(16).padStart(6,'0')}"></i>${d.name}</button>`).join('')}</div>
 <div class="patch-ends">${['near','far'].map((side,j)=>`<button data-plug="${item.id}/${side}" aria-pressed="${near!==!!j}">${a11y(j?(item.type==='ac'?'PDU':'交换机'):'服务器',s.flags[j?item.farKey:item.nearKey])}<b>${j?item.far:item.port}</b></button>`).join('')}</div>
 <section class="live-op"><h3>${item.name} · ${where}</h3><p>${note}</p></section></div>
 <div class="actions">${s.blocked?`<p class="warning">${Te('info')}${s.blocked}</p>`:''}<div><button class="secondary" id="focus">${Te('focus')}定位</button><button id="toggle" class="primary" ${s.blocked||s.busy?'disabled':''}>${Te(off?'install':'remove')}${a.label}</button></div></div>`;
}
// Cubic uniform splines keep jacket tangents parallel to the strain relief.
// The arc normals are parallel-transported so a shallow S bend cannot flip.
function patchTube(root,colour,r,key,preformed=false,dense=false){
 // Keep the free vertical run at its cut length when a connector is
 // released. Both ends and the straight lead-ins stay on their own axis.
 const nominal={'patch/lan1/near':1342,'patch/lan2/near':1388,'patch/ipmi1/near':1570,
   'patch/lc1/near':1470,'patch/lc1/far':1470.5,'patch/lc2/near':1416,'patch/lc2/far':1417}[key];
 function dress(path){
  if(!nominal)return path;
  const samples=[path[0]],fall=[0];
  for(let j=1;j<path.length;j++){
   const a=path[j-1],b=path[j],count=Math.max(1,Math.ceil(Math.abs(b.y-a.y)/14));
   for(let k=1;k<=count;k++){
    const p=k===count?b:a.clone().lerp(b,k/count);
    samples.push(p);fall.push(p.y>160&&p.y<802?Math.sin(Math.PI*(p.y-160)/642)**2:0);
   }
  }
  // The enclosed raceway has a fixed depth. A freed copper patch
  // can bow farther than the fibres sharing the IB side of the frame.
  let lo=0,hi=dense?(key==='patch/ipmi1/near'?6:r===1?14:42):146;
  for(let i=0;i<13;i++){
   const a=(lo+hi)*.5;let length=0;
   for(let j=1;j<samples.length;j++){
    const p=samples[j-1],q=samples[j],x=q.x-p.x,y=q.y-p.y,z=q.z-p.z+a*(fall[j]-fall[j-1]);
    length+=Math.sqrt(x*x+y*y+z*z);
   }
   if(length>nominal)hi=a;else lo=a;
  }
  for(let j=0;j<samples.length;j++)samples[j].z+=fall[j]*(lo+hi)*.5;
  return samples;
 }
 const geo=new Ye(),rings=nominal?210:154,sides=r<=1?8:12,stride=sides+1;
 const mesh=sl(root,geo,kt(colour,.04,.52),0,0,0);mesh.userData.control=key;
 const pos=new Fe(new Float32Array(rings*stride*3),3),norm=new Fe(new Float32Array(rings*stride*3),3);
 geo.setAttribute('position',pos);geo.setAttribute('normal',norm);
 const index=[],circle=[];
 for(let j=0;j<=sides;j++)circle.push([Math.cos(j*2*Math.PI/sides),Math.sin(j*2*Math.PI/sides)]);
 for(let k=1;k<rings;k++)for(let j=0;j<sides;j++){
  const a=stride*(k-1)+j,b=a+stride;
  index.push(a,a+1,b,b,a+1,b+1);
 }
 geo.setIndex(index);
 // Both LC fibres share an endpoint. Choose by travelled distance
 // along the actual routed cable, including its vertical service loop.
 // The capped second IB branch belongs only to the switch connector.
 const whole=key!=='patch/ib/far';
 const distance=whole?new Float32Array(rings):null;
 const base=key.slice(0,key.lastIndexOf('/'));
 if(whole)mesh.userData.terminals=[
   {start:0,end:0,key:base+'/near'},{start:0,end:0,key:base+'/far'}
 ];
 const d=new I(),e=new I(),b=new I();
 const draw=pts=>{
  const path=preformed?pts:dress(ribbonPath(pts,7));
  // A loose cord can be gathered after the rack-side service loop has
  // been solved. Sweep and hit-test the resulting centreline just once.
  const samples=draw.gather?draw.gather(path):path,n=samples.length;
  if(n>rings)throw Error('Rack cable exceeds ring capacity');
  e.set(1,0,0);
  let len=0;
  for(let k=0;k<n;k++){
   const p=samples[k];if(k)len+=p.distanceTo(samples[k-1]);
   if(whole)distance[k]=len;
   d.subVectors(samples[Math.min(k+1,n-1)],samples[Math.max(k-1,0)]).normalize();
   if(Math.abs(e.dot(d))>.999)e.set(0,1,0);
   e.addScaledVector(d,-e.dot(d)).normalize();b.crossVectors(d,e).normalize();
   for(let j=0;j<stride;j++){
    const [c,s]=circle[j],u=e.x*c+b.x*s,v=e.y*c+b.y*s,w=e.z*c+b.z*s,t=k*stride+j;
    norm.setXYZ(t,u,v,w);pos.setXYZ(t,p.x+u*r,p.y+v*r,p.z+w*r);
   }
  }
  for(let j=n*stride;j<pos.count;j++)pos.setXYZ(j,...samples[n-1].toArray());
  geo.setDrawRange(0,(n-1)*sides*6);pos.needsUpdate=norm.needsUpdate=true;
  geo.computeBoundingBox();geo.computeBoundingSphere();
  if(whole){
   let cut=0;
   while(cut<n-1&&distance[cut]+distance[cut+1]<len)cut++;
   const [near,far]=mesh.userData.terminals;
   near.end=far.start=cut*sides*6;far.end=(n-1)*sides*6;
  }
  mesh.userData.mm=len;mesh.userData.route=samples;
 };
 return draw;
}
// Both legs climb behind the rack, rest over its rear roof beam and
// turn down into the cold-aisle OSFP. Sliding a return bend by half
// the plug displacement pays out the same cable length on both tangents.
function overheadDac([x,y,z],[u,v,w],spare,pull,move,end,dense=false){
 const slack=spare?0:(89*pull+55*move)/2;
 const back=spare?(dense?-795:-823):dense?-613:-692-slack;
 const lane=dense?(spare?-204:-163):spare?-144:-101;
 // Keep the rear riser in its channel. The cold-aisle return provides
 // the slack needed to withdraw the live node's end of the DAC.
 const front=510+79*end/2+(dense?slack:0);
 const lower=105,upper=118,r=100,roof=Yr+38.5;
 const points=[new I(x,y,z),new I(x,y,back+lower)];
 function sweep(count,point){
  for(let j=1;j<=count;j++)points.push(point(j/count));
 }
 if(dense&&!spare){
  // A horizontal sweep above the I/O panel meets the side channel.
  // Use two tangent quarter circles to keep the exhaust field clear.
  // When the rails extend, lead the DAC off to the inner side of the
  // runners after the rigid boot. Pay out the straight section there,
  // instead of stretching it down the centre of the service opening.
  const feed=Ze(z,-372,-55)*(1-Ze(Math.abs(x),40,240))*Ze(z-back-(x+214)*.5,40,120);
  const lift=feed*Math.max(0,Math.min(45,150-y));
  const side=fs(-214,-189,feed),bend=(x-side)*.5;
  const turn=back+bend*(1+feed);
  points[1].z=turn;
  if(feed>0){
   const start=z-32,span=Math.min(326,start-turn);
   points[1].z=start;
   sweep(9,t=>new I(fs(x,side,feed*Ze(t,0,1)),y+lift*Ze(t,0,1),start-span*t));
   if(start-span>turn+.01)points.push(new I(fs(x,side,feed),y+lift,turn));
  }
  sweep(14,t=>{
   const a=t*Math.PI/2;
   return new I(fs(x-bend*(1-Math.cos(a)),side,feed),y+lift*(1-Ze(t,0,1)),
    back+bend*fs(1-Math.sin(a),2-t,feed));
  });
  sweep(14,t=>{
   const a=t*Math.PI/2;
   return new I(side+bend*(1-Math.sin(a))*(1-feed),y+bend*(1-Math.cos(a)),
    back+bend*(1-Math.sin(a))*feed);
  });
  sweep(27,t=>new I(fs(side,lane,Ze(t,.64,.98)),fs(y+bend,roof-upper,t),back));
 }else{
  sweep(14,t=>{
   const a=t*Math.PI/2;
   return new I(x,y+lower*(1-Math.cos(a)),back+lower*(1-Math.sin(a)));
  });
  sweep(31,t=>new I(fs(x,lane,Ze(t,0,1)),fs(y+lower,roof-upper,t),back));
 }
 sweep(14,t=>{
  const a=t*Math.PI/2;
  return new I(lane,roof-upper*(1-Math.sin(a)),back+upper*(1-Math.cos(a)));
 });
 sweep(44,t=>{
  const depth=fs(back+upper,front,t);
  return new I(fs(lane,u,Ze(t,0,dense&&!spare ? .3 : 1)),fs(roof,v+2*r,Ze(depth,-271,433)),depth);
 });
 sweep(28,t=>new I(u,v+r*(1+Math.cos(t*Math.PI)),front+r*Math.sin(t*Math.PI)));
 points.push(new I(u,v,w));
 return points;
}
function cloneCordHead(source,parent,control){
 const q=source.clone(true),omit=[],tabs=[];
 q.traverse(node=>{
  if(node.userData.rackTail){omit.push(node);return}
  if(/\/tab[12]?$/.test(node.userData.control||''))tabs.push(node);
  // Keep the device-side identity on clones so the physical tab can
  // still be pressed during an individual card procedure.
  const panelKey=node.userData.control??node.parent?.userData.panelKey;
  node.userData={control,panelKey};
 });
 for(const node of omit)node.removeFromParent();
 q.position.set(0,0,0);q.rotation.set(0,0,0);q.visible=true;parent.add(q);
 return tabs;
}
// Infrastructure feeds stay connected during server removal. They belong
// to the fixed rack, not the nine removable server leads or their interlocks.
function switchPowerCords(frame,ports){
 // NVIDIA QM97xx installation manual, ACC001899: C14 to C15.
 const c13=iecCordHead(),c15=iecCordHead(true),cords=[];
 for(const u of [40,41,42])for(const feed of ['A','B']){
  const name='U'+u+' / '+feed;
  const {point,direction,psu}=ports['switch'+u+feed];
  const {point:outlet,number}=ports['pdu'+u+feed];
  const g=Xe(frame),supply=Xe(g,...point),pdu=Xe(g,...outlet);
  g.name=name+' — PSU '+psu+' / PDU '+feed+'-'+number;
  supply.rotation.set(0,direction>0?Math.PI:0,Math.PI/2,'YXZ');
  const coupler=u===42?'C15':'C13';
  supply.add((u===42?c15:c13).clone());pduPlug(pdu);
  const [x,y,z]=point,[a,b,c]=outlet,d=Math.sign(a);
  const end=z+direction*48.3;
  // Leave strain reliefs straight. The Arista pair drops below U40
  // before crossing the side rails. The C2P unit exits into the hot aisle.
  const lane=d*(u===40?326:349),h=u===40?688:744,front=u===40?175:240,loop=u===40?-764:-712;
  // With U39 populated no cable can cross below U40. Run along the
  // outside of the slides at switch height, then turn behind the PDUs.
  const rim=Tn+u*Mh;
  const path=ports.outletA1?(u===42?
    [[x,y,end],[x,y,end-35],[x,y,-515],[x,y,-655],[a,y,-674],[a,b,-674],[a,b,c-99]]:
    [[x,y,end],[x,y,end+17],[x,rim,front-41],[x,rim,front],[d*198,rim,front],
     [d*270,rim,front],[lane,rim,front],[lane,rim,front-68],
     [lane,rim,-448],[lane,rim,-603],[lane,b,-659],[a,b,-659],[a,b,c-94]]):u===42?
    [[x,y,end],[x,y,end-21],[x,y,-492],[x,y,-658],[x,y-61,-739],
     [x,756,-739],[x,636,-739],[a,563,-739],[a,b,-722],[a,b,c-130]]:
    [[x,y,end],[x,y,end+18],[x,y,front],[x,y-68,front+25],[x,h,front+25],
     [d*241,h,front+25],[lane,h,front+25],[lane,h,front-83],
     [lane,h,-255],[lane,h-12,-508],[lane,h-87,loop+46],[lane,b+80,loop],[lane,b,loop],[a,b,loop],[a,b,c-122]];
  path.push([a,b,c-70],[a,b,c-51.3]);
  const tone=feed==='A'?0x2468aa:0xc9681c;
  for(const [plug,depth] of [[supply,56],[pdu,59]]){
   const sleeve=hi(30,13,7,ctx=>{
    ctx.fillStyle=feed==='A'?'#2468aa':'#c9681c';ctx.fillRect(0,0,30,13);
    ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 3.53px Arial';
    for(const n of [7.5,22.5]){
     ctx.fillText('U'+u,n,4.02);ctx.fillText(feed+number,n,7.92);
     ctx.fillText(plug===supply?coupler:'C14',n,11.86);
    }
   });
   yt(plug,sleeve,0,0,-depth,4.94,12,'z',24);
   yt(plug,tone,0,0,-depth-7,4.94,1.55,'z',24);
  }
  const points=ribbonPath(path,8);
  sl(g,new Zr(new Qa(points),points.length,4.74,12,false),kt(0x292c33,.04,.55),0,0,0);
  Fo(g);
  cords.push({name,point,outlet,number,psu,direction,coupler,points});
 }
 return cords;
}
function cableHarness(frame,host,ports){
 const rack=Xe(frame),items=[],power=switchPowerCords(frame,ports),dense=!!ports.outletA1;
 for(const item of rackLinks){
  const {id,type,n,nearKey,farKey}=item,j=joints.get(nearKey);
  const nose=j.g,origin=nose.getWorldPosition(new I()),axis=nose.rotation.z;
  // Restoring the other workstation reapplies every joint's home pose.
  // Keep the far plug's travel in the joint itself, even on a cached path.
  const drive=t=>Ze(t,type==='ac'?0:.13,.76);
  const distance={ib:-79,ac:44,lc:29,lan:34}[type];
  const near=Xe(rack),far=joint(rack,farKey,...ports[id],(g,t)=>g.position.z-=drive(t)*distance);
  const nearId='patch/'+id+'/near',farId=farKey;
  j.g.traverse(obj=>{if(obj.userData.rackTail)obj.userData.control='lead/'+nearKey});
  const nearTabs=cloneCordHead(nose,near,nearId);near.rotation.z=axis;
  let farTabs=[],ends,spare;
  if(type==='ac')pduPlug(far);
  else if(type==='ib'){
   far.rotation.y=Math.PI;
   const q=rackIbPlug(far);farTabs=[q.tab];ends=q.ends;
   // Park B above the server outlets, with a clear vertical path to U42.
   spare=Xe(rack,-211,dense?137:-71+6*Mh,-528);spare.name='IB B / capped branch';
   const capped=Xe(spare);cloneCordHead(nose,capped,'patch/ib/far');capped.rotation.z=Math.PI/2;
   const secondStamp=hi(23,10,12,c=>{
    c.fillStyle='#edece8';c.fillRect(0,0,23,10);c.fillStyle='#292827';c.textAlign='center';
    for(const x of [5.75,17.25]){
     c.font='bold 3.36px sans-serif';c.fillText('B',x,4.59);
     c.font='1.87px monospace';c.fillText('400G',x,7.67);
    }
   });
   const red={frame:kt(0xa72732,.1,.46),rib:kt(0xcf3940,.1,.46)};
   const spareFinish=m=>m.userData.dacWrap?secondStamp:red[m.userData.dacLoop]||m;
   capped.traverse(v=>{if(v.isMesh)v.material=Array.isArray(v.material)?v.material.map(spareFinish):spareFinish(v.material)});
   C(capped,0x2b3640,0,0,29.83,12.1,24.64,61.68,.94);
   C(capped,0x3b4650,0,0,1.21,13.25,25.66,3.1,.35);
   C(capped,0x90a4b2,0,0,27,12.34,24.84,5,.63);
   // Clip the protected unused branch to the side rail, clear of the PDU.
   const support=Xe(rack,spare.position.x,spare.position.y,spare.position.z+27),rubber=kt(0x2e363b,.12,.68);
   support.name='IB B / parking clip';
   // Turn inside the PDU (x >= -241) before reaching across to the
   // inner face of the rear post at x = -268, z = -476.
   C(support,Rs,-8.3,-10,4,43.4,3.1,21,1);
   C(support,Rs,-24,-10,19,12,3.1,28,1);
   C(support,Rs,-36.5,-10,25,37,3.1,16,1);
   C(support,Rs,-55.93,1,25,2.1,25.1,17.7,.6);
   for(const side of xe){
    C(support,rubber,side*14.6,.1,0,3.45,17.3,11,.85);
    C(support,rubber,side*12.7,8.5,0,7.2,3.1,11,.68);
   }
   C(support,rubber,0,-7.1,0,27,1.5,11,.41);Fo(support);
  }else farTabs=cloneCordHead(nose,far,farKey);
  near.userData.control=nearId;far.userData.control=farId;
  const farJ=joints.get(farKey);
  farJ.duration=type==='ib'?1.15:.79;
  const serverTip=type==='ib'?[-5.01,3.85,-20]:type==='ac'?[0,11,-17]:type==='lc'?[0,2.78,-13]:[0,5.55,-12];
  const supplyTip=type==='ib'?[6,-5.3,-22]:type==='ac'?[0,10.2,-17]:serverTip;
  const face=origin.clone();
  targets.set(nearId,{g:near,point:new I(...serverTip),face});
  targets.set(farId,{g:far,point:new I(...supplyTip),face:new I(...ports[id])});
  const run=patchTube(rack,item.colour,item.r,nearId,type==='ib',dense);
  const second=type==='lc'||type==='ib'?patchTube(rack,type==='lc'?0x42d1c9:0x36383b,item.r,farId,type==='ib',dense):null;
  const prior={};
  const release=(nodes,t,out,tab=0)=>{
    const pressed=Math.max(tab,out?Ze(t,0,.16)*(1-Ze(t,.51,.81)):
     type==='ib'?0:Ze(t,.13,.23)*(1-Ze(t,.31,.43)));
    for(const g of nodes){
     if(type==='ib')g.position.z=(nearTabs.includes(g)?-13:0)-4.5*pressed;
     if(type==='lan'&&g.position.z===0)g.scale.y=(17.365*Math.sin(.188-.13*pressed)+.395*Math.cos(.188-.13*pressed)-.23)/3.5;
     else if(type==='lan'||type==='lc')g.rotation.x=type==='lan'?.188-.13*pressed:.217-.133*pressed;
    }
  };
  const pose=(s,ext,moving)=>{
   // A batch solves the workbench destination before its first frame.
   // Follow the actual jack joint until the card reaches that destination.
   const off=ext||s.railLab||type!=='lc'&&!moving&&s.removed.has(item.owner);
   const a=off?1:j.t,b=farJ.t;
   const button=joints.get(item.nearKey.replace('/plug','/tab'));
   const tab=off||button===j?0:button?.t??0;
   // The LC receptacle is on the transceiver. It can move independently
   // of the rail position, the OCP board and the remote switch port.
   if(type==='lc'){
    const mod=joints.get('ocp-1/optic'+n).g;
    rack.worldToLocal(mod.localToWorld(face.set(0,0,sfpFace)));
   }
   if(a===prior.a&&b===prior.b&&tab===prior.tab&&prior.face.equals(face))return;
   (prior.face??=new I()).copy(face);
   prior.tab=tab;
   prior.a=a;prior.b=b;
   const across=type==='lc'&&face.x>300;
   const pull=drive(across?2*a:a),end=drive(b),move=Ze(a,across?.38:.71,1);
   if(across&&move>0&&move<1){
    // The cart is beside the cabinet. Carry the freed head around
    // the rear post, along the same route as the detached transceiver.
    near.position.copy(origin);
    rackOpticPass(origin,face,false)(near.position,1-move,.08);
    near.position.y=fs(face.y,origin.y,move)+221*Ze(move,0,.28)*(1-Ze(move,.72,1));
   }else near.position.copy(face).lerp(origin,move);
   near.position.z-=pull*({ib:89,ac:72,lc:42,lan:45})[type];
   near.position.y+=({ib:55,ac:-110,lc:-29,lan:41})[type]*move;
   if(type==='ac')near.position.x+=(n<=2?-1:1)*move*13;
   release(nearTabs,a,j.target,tab);release(farTabs,b,farJ.target);
   const crossover=0;
   const tip=(p,x,y,z)=>new I(x,y,z).applyQuaternion(p.quaternion).add(p.position).toArray();
   if(type==='ac'){
    const [x,y,z]=tip(near,0,0,-48),[u,v,w]=tip(far,0,0,-51),side=Math.sign(u),outer=n===1||n===4;
    if(dense){
     // Each cord has a separate lane in the rear manager. Complete the
     // vertical fan-out before turning across the other three leads.
     // Keep the final bend behind the boot even during a cross-rack swap.
     const h=supplyLanes[n-1];
     // A run to the opposite PDU turns behind the four local runs.
     // Blend through the centre so the jacket never jumps between lanes.
     const crossRack=Ze(n<=2?u:-u,-40,40);
     const rackDepth=fs(-684-17*(n-1),n%2?-820:-840,crossRack);
     // When a module leaves with its lead attached, pay out the last
     // turn behind the moving strain relief, never back through the plug.
     const back=Math.min(rackDepth,w-42,z-129);
     // With the server on the bench, let the jacket drop onto the
     // mat and turn clear of the adjacent inlets before rising to the
     // PDU. Fade out the extra run as the loose plug returns to its rack.
     const bench=Ze(x,340,1190);
     if(bench){
      const lane=Math.min(z,92)-94-15*n,low=y-17,edge=Math.min(x-70,1300-18*n);
      const bend=(ax,ay,az,bx,by,bz)=>[fs(ax,bx,bench),fs(ay,by,bench),fs(az,bz,bench)];
      run([[x,y,z],[x,y,z-19],bend(x,y,z-67,x,low,lane+30),bend(x,h,back+30,x,low,lane),
       bend(x,h,back,x-50,low,lane),bend(x,h,back,edge,low,lane),bend(x,h,back,edge-105,low,lane-64),
       bend(x,h,back,edge-212,h,back+45),bend(x,h,back,edge-320,h,back),
       [u-side*62,h,back],[u,h,back],[u,v,back],[u,v,w-20],[u,v,w]]);
      return;
     }
     const bend=(u-x)*.3;
     run([[x,y,z],[x,y,z-19],[x,h,z-62],[x,h,Math.min(-581,z-86)],[x,h,back+25],[x,h,back],
       [x+Kg(bend,-36,36),h,back],[u-Kg(bend,-42,42),h,back],
       [u,h,back],[u,v,back],[u,v,w-20],[u,v,w]]);
     return;
    }
    const drop=[-564,-653,-655,-566][n-1]-34*pull-55*move-2*end,channel=outer?282:214,exit=outer?-692:-752;
    const down=side*(outer?148:69),mid=(down+side*channel)/2;
    run([[x,y,z],[x,y,z-18],[x,y,z-60],[x,y,exit+92],[x+side*4,y-4,exit],[down,y-148,exit],
     [down,drop+181,exit],[down,drop+61,exit],[down,drop,exit],[mid,drop-19,exit],
     [side*channel,drop,exit],[side*channel,drop+61,exit],[side*channel,v-204,exit],
     [side*channel,v-93,w-136],[u,v,w-136],[u,v,w-62],[u,v,w-15],[u,v,w]]);
   }else if(type==='ib'){
    for(const [i,p] of [near,spare].entries()){
     const points=overheadDac(tip(p,0,0,-38),tip(far,...ends[i]),i,pull,move,end,dense);
     (i?second:run)(points);
    }
   }else{
    const fibre=type==='lc',management=id==='ipmi1',sign=fibre||management?-1:1;
    for(const d of fibre?[-1,1]:[0]){
     const [x,y,z]=tip(near,d*3.125,fibre?-.51:-.7,fibre?-28.6:-27.4);
     const [u,v,w]=tip(far,-d*3.125,fibre?-.51:-.7,fibre?-28.6:-27.4);
     const lane=management?-179:sign*(fibre?231+(n===2?12:0):218+(n===2?10:0)),rear=management?-569:fibre?-661+n*17:-596-n*18;
     const bottom=Math.min(rear-3*pull-2*move-(fibre?172*Ze(x,255,331):0),fibre?z-97:Infinity);
     // The LC lanes are 17 mm apart. Withdrawing one plug must not
     // shift its pair of fibres into the neighbouring vertical run.
     const top=rear-(fibre?(dense?6:25):n===1?8:32)*end;
     const runHeight=management?78:(fibre?57:58)+(n-1)*15;
     const offset=d*1.32,farX=u+d*3.125,nearX=x-d*3.125;
     const shoulder=nearX+offset-(management?10:0);
     // A management lead patched across U40 to a business port passes
     // underneath the LAN bundle. Clear the loose boot at the end jack.
     const acrossBank=management?Ze(u,-30,70):0,lastJack=management?Ze(u,191,196):0;
     (d===1?second:run)([[x,y,z],[x,y,z-12],[x,y+16*crossover,z-27],
       [fs(shoulder,5,crossover),y+18*crossover,z-61+22*crossover],
       [fs(shoulder,8,crossover),runHeight+offset,bottom+55],
       [nearX+20*sign-35*crossover,runHeight+offset,bottom],[lane-sign*57,runHeight+offset,bottom+offset],
       [lane+offset,runHeight+4,bottom+offset],[lane+offset,runHeight+104,bottom+offset],[lane+offset,476,rear],[lane+offset,721,top],
       [lane+offset,v-86-125*acrossBank,top],[farX+offset+70*lastJack,v-16-125*acrossBank,top+20*acrossBank],
       [farX+offset+26*lastJack,v+offset*1.94,w-106],
       [farX-offset,v+offset*1.82,w-59],[u,v,w-25],[u,v,w-10],[u,v,w]]);
    }
   }
  };
  items.push({original:nose,pose,j,item,near,far});
 }
 function set(s,layer,moving){
  const trainingBay=s.rack&&s.step!==null&&s.extended&&!s.railLab;
  const show=s.rack&&!s.solo&&!s.exploded&&(!layer||!!s.patch)&&(s.step===null||trainingBay);
  rack.visible=!!show;
  for(const p of items){
   if(show){
    p.original.visible=false;p.pose(s,!!s.extended||!!s.railStage,moving);
   }else if(trainingBay)p.original.visible=false;
   else if(p.item.type==='ac')p.original.visible=p.j.t<1;
  }
 }
 return {set,rack,items,power};
}
