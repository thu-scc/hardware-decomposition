const on = fi.degToRad,
  { clamp: Kg, lerp: fs } = fi;
function yc(n, t) {
  if (n === "front") return { yaw: 0, tilt: 0 };
  if (n === "rear") return { yaw: Math.PI, tilt: 0 };
  if (n === "top") return { yaw: 0, tilt: Math.PI / 2 - 1e-5 };
  const e = Kg((t - 0.95) / 0.72, 0, 1);
  return { yaw: on(fs(35, 43, e)), tilt: on(fs(40, 32, e)) };
}
function Jg(n, t, e) {
  const i = t.getSize(new I()),
    s = t.getCenter(new I()),
    r = n.split("-")[0],
    o = fi.smoothstep(e, 5, 135);
  if(r==="wire"||r==="daughter"||r==="main"){t.setFromCenterAndSize(s,i.max(new I(170,64,165)));return {yaw:on(4),tilt:on(80)}}
  if(r==="dimm"){t.setFromCenterAndSize(s,new I(80,54,183));return {yaw:on(-12-40*o),tilt:on(83-55*o)}}
  if(r==="ocp"||r==="nic"&&o<.3){s.z=fs(t.min.z+6,s.z,o);t.setFromCenterAndSize(s,new I(163,128,fs(38,i.z+25,o)));return {yaw:on(181+o*26),tilt:on(5+o*25)}}
  if (r === "drive" || r === "psu") {
    const a = r === "drive";
    return (
      (s.z = fs(a ? t.max.z - 10 : t.min.z + 12, s.z, o)),
      t.setFromCenterAndSize(s, new I(a ? 185 : 260, 152, fs(44, i.z + 30, o))),
      { yaw: on((a ? 10 : 190) + 27 * o), tilt: on(9 + 22 * o) }
    );
  }
  return (
    t.setFromCenterAndSize(s, i.max(new I(220, 80, 190))),
    r === "nic"
      ? { yaw: on(-37 - 18 * o), tilt: on(49 - 12 * o) }
      : r === "cpu"
        ? { yaw: on(12), tilt: on(78 - 18 * o) }
        : r === "gpu"
          ? { yaw: on(26 + 14 * o), tilt: on(53 - 12 * o) }
          : { yaw: on(26), tilt: on(62 - (r === "fan" ? 32 : 21) * o) }
  );
}
function Qg(n, t, e, i, s, r, o, dock=0) {
  let a;
  if (typeof n == "string") a = yc(n, t.aspect);
  else if ("focus" in n) {
    const { box: M, extension: L } = o(n.focus);
    (a=re.solo?portrait(n.focus,M):browsingMat(re)?{yaw:on(8),tilt:on(61)}:cameraAtStep(n.focus,M,L)) || (n.focus === "cover-1"
      ? ((a = yc("iso", t.aspect)), M.expandByVector(new I(20, 48, 60)))
      : (a = Jg(n.focus, M, L)));
    s=[M];
  } else a = n;
  if(re.solo&&re.selected&&typeof n==='string'){
   s=[o(re.selected).box.expandByScalar(1.7)];
   // A wide lens peers obliquely into all but the centre of a long,
   // narrow duct. Use a long focal length only when sighting down it.
   if(n==='front'||n==='rear'){
    const kind=re.selected.split('-')[0];
    const axial={gpu:.64,sink:.94,nic:2.2,ocp:3.4,raid:4,riser:3.4}[kind];
    if(axial)a.fov=Math.max(axial,Math.min(5,.46/t.aspect));
   }
  }
  else if(re.rack&&!re.railLab&&typeof n==='string'&&!re.exploded){
   const z=[0,370,740,740,370][re.railStage]??(+re.extended)*740;
   if(re.table&&rackWorkbench(re)){
    s=[new ln(new I(serviceDeskX-deskW/2,-8,serviceDeskZ-deskD/2),
     new I(serviceDeskX+deskW/2,205,serviceDeskZ+deskD/2))];
    if(re.driveCart){
     const {x,z,w,d}=driveCartSpec;
     s.push(new ln(new I(x-w/2,-8,z-d/2),new I(x+w/2,96,z+d/2)));
    }
   }
   else if(n==='iso')s=[new ln(new I(-345,-174,-510),new I(345,365,498+z))];
   else s=[new ln(new I(-329,-993,-510),new I(329,1070,498+z))];
  }
  const { yaw: c, tilt: l } = a,
    h = new I().setFromSphericalCoords(1, Math.PI / 2 - l, c),
    u = new I(Math.cos(c), 0, -Math.sin(c)),
    p = new I().crossVectors(h, u),
    d = new ln();
  for (const M of s) d.union(M);
  const g = d.getCenter(new I()),
    _ = e < 570,
    m = Math.max(Math.min(_ ? 68 : 98, i * (_ ? 0.145 : 0.126)),Math.min(re.exploded||re.table?dock:0,i*.25)),
    fov = a.fov ?? 25, f = Math.tan(on(fov) / 2),
    S = f * t.aspect * (_ ? 0.89 : e < 830 ? 0.82 : 0.765),
    controls=re.solo?document.querySelector('.mount-controls'):null,
    top=controls?Math.min(i*.44,Math.max(m,controls.offsetTop+controls.offsetHeight+6)):m,
    E = f * (1 - (2 * top) / i),
    // A single part fits between the upper controls and the bottom toolbar.
    // Project the lower and upper edges at their actual perspective depths.
    // A loose harness needs space for both grips even when the mat
    // overview is closed. Keep its near end above the real dock edge.
    bottom = re.solo||n?.focus&&browsingMat(re)?f*(1-2*Math.min(i*.43,Math.max(m,dock+4))/i):E;
  let v = 1 / 0,
    T = 1 / 0,
    A = -1 / 0,
    w = -1 / 0;
  const P = new I();
  for (const { min: M, max: L } of s)
    for (let U = 0; U < 8; U++) {
      P.set(U & 1 ? M.x : L.x, U & 2 ? M.y : L.y, U & 4 ? M.z : L.z).sub(g);
      const z = P.dot(u),
        V = P.dot(p),
        k = P.dot(h);
      ((v = Math.min(v, z - k * S)),
        (w = Math.max(w, z + k * S)),
        (T = Math.min(T, V - k * bottom)),
        (A = Math.max(A, V + k * E)));
    }
  let y = Math.max((w - v) / (2 * S), (A - T) / (E + bottom));
  g.addScaledVector(u,(v+w)/2).addScaledVector(p,(A+T+(bottom-E)*y)/2);
  if (!isH100Lab(re)&&!n?.shot&&!(re.rack&&!re.railLab&&typeof n==='string')&&!re.solo&&l >= 0 && (typeof n == "string" || !("focus" in n)))
    for (let M = 0; M < 4; M++) {
      P.set(M & 1 ? r.min.x : r.max.x, r.min.y, M & 2 ? r.min.z : r.max.z).sub(
        g,
      );
      const L = Math.max(Math.abs(P.dot(u)) / t.aspect, Math.abs(P.dot(p)));
      y = Math.max(y, P.dot(h) + L / (f * 0.985));
    }
  // In a short landscape viewport, leave the active ring above the dock.
  // Reframe in the camera plane so the target stays on its physical feature.
  if(i<650&&n?.focus&&!browsingMat(re)&&!re.solo&&!re.exploded&&!re.blocked){
    const mark=actionMarker(re,currentOp(re));
    if(mark){
      const delta=mark.g.localToWorld(mark.point.clone()).sub(g),span=2*f*(y-delta.dot(h));
      if(span>0){
        const sy=i*.5-i*delta.dot(p)/span;
        const sx=e*.5+i*delta.dot(u)/span;
        const mount=re.rack?document.querySelector('.mount-controls'):null;
        const minY=mount&&sx+24>mount.offsetLeft?mount.offsetTop+mount.offsetHeight+25:40;
        const maxY=Math.max(i*.5,i-Math.max(74,dock+24));
        g.addScaledVector(p,(fi.clamp(sy,Math.min(minY,maxY),maxY)-sy)*span/i);
      }
    }
  }
  return { yaw: c, tilt: l, center: g, distance: y, fov };
}
function t_(n, t, e) {
  const i = fi.smoothstep(e, 0, 1),
    s = t.yaw - n.yaw;
  const fov=fs(n.fov,t.fov,i);
  // Interpolate the visible span, avoiding a zoom-out pulse as focal
  // length and camera distance change by very different factors.
  const longLens=Math.min(n.fov,t.fov)<6&&n.fov!==t.fov;
  const distance=longLens?fs(n.distance*Math.tan(on(n.fov)/2),
    t.distance*Math.tan(on(t.fov)/2),i)/Math.tan(on(fov)/2):fs(n.distance,t.distance,i);
  return {
    yaw: n.yaw + Math.atan2(Math.sin(s), Math.cos(s)) * i,
    tilt: fs(n.tilt, t.tilt, i),fov,distance,
    center: n.center.clone().lerp(t.center, i),
  };
}
// Pan in units of the visible height. A straight interpolation of world
// coordinates can rush past the destination when approaching a tiny plug.
// A circular arc in (target, visible height) zooms out for long traverses
// and reaches each subject with zero speed. Adjacent views stay close.
function frameGlide(from,to,fraction){
 const pose=t_(from,to,fraction);
 const arc=glideSpan(from,to);
 if(arc<.18)return pose;
 const u=fi.smoothstep(fraction,0,1);
 const a=Math.sinh((1-u)*arc)/viewHeight(from),b=Math.sinh(u*arc)/viewHeight(to);
 pose.center.copy(from.center).lerp(to.center,b/(a+b));
 pose.distance=Math.sinh(arc)/((a+b)*2*Math.tan(on(pose.fov)/2));
 // An underside inspection is useful at either end, never during
 // the crossing between the chassis and a distant part of the mat.
 const span=from.center.distanceTo(to.center);
 if(span>410&&Math.min(from.tilt,to.tilt)<on(14)){
  const over=Ze(span,410,1020)*Math.sin(Math.PI*u)**2;
  pose.tilt=fs(pose.tilt,Math.max(pose.tilt,on(27)),over);
 }
 return pose;
}
// The supported tray sits just inside the extended runners. During the
// orbit from the underside keep the eye inside the posts until the sight
// line clears their forward end. Preserve the projected working height.
function trayClearance(pose){
 const {center,tilt,yaw,distance}=pose;
 const side=Math.sin(yaw)*Math.cos(tilt);
 if(Math.abs(side)<.15||Math.abs(center.x)>180)return pose;
 const post=(Math.sign(side)*224-center.x)/side;
 const front=center.z+post*Math.cos(yaw)*Math.cos(tilt);
 const level=center.y+post*Math.sin(tilt);
 const risk=(1-Ze(front,434,555))*(1-Ze(level,106,178));
 if(!risk||distance<post*.75)return pose;
 const reach=post*(.92-.17*Math.exp((.75-distance/post)/.17));
 const near=fs(distance,reach,risk);
 return {...pose,distance:near,fov:Math.min(83,2*Math.atan(viewHeight(pose)/(2*near))*180/Math.PI)};
}
// On the way from the trolley to the chassis, shorten the viewing
// distance under the network shelf, keeping the same height in frame.
function rackClearance(pose){
 const {center,yaw,tilt,distance}=pose,sin=Math.sin(tilt);
 if(sin<=0||center.y>635)return pose;
 const rise=sin*distance;
 if(rise<530-center.y)return pose;
 const run=(964-center.y)*Math.cos(tilt)/sin;
 const x=center.x+Math.sin(yaw)*run,z=center.z+Math.cos(yaw)*run;
 const margin=Math.max(0,Math.abs(x)-356,Math.abs(z)-560);
 const headroom=818-center.y+margin*1.5;
 if(rise<=headroom*.74)return pose;
 const reference=Math.max(rise,sin*viewHeight(pose)/(2*Math.tan(on(12.5))));
 const reach=headroom*(1-.26*Math.exp(-(reference/headroom-.74)/.26));
 if(rise<=reach)return pose;
 const near=reach/sin;
 const angle=2*Math.atan(viewHeight(pose)/(2*near));
 return {...pose,distance:near,fov:Math.min(83,angle*180/Math.PI)};
}
function viewHeight(view){return 2*view.distance*Math.tan(on(view.fov)*.5)}
function glideSpan(from,to){
 const a=viewHeight(from),b=viewHeight(to);
 return Math.acosh(1+((a-b)**2+2.56*from.center.distanceToSquared(to.center))/(2*a*b));
}
function glideTime(from,to){
 const turn=Math.acos(fi.clamp(Math.cos(from.yaw-to.yaw),-1,1));
 return Math.min(1440,225+Math.max(glideSpan(from,to)*180,turn*345,Math.abs(from.tilt-to.tilt)*415));
}
const e_ = {
  fan: 1,
  sink: 2,
  gpu: 7,
  nic: 1,
  cpu: 1,
  drive: 11,
  psu: 2,
  cover: 1,
};
function n_(n, t, e, renderer, rack) {
  const i = new Map(),
    s = new Map(),
    r = new Map(),
    o = Array.from(t, ([v, T]) => {
      (T.traverse((y) => i.set(y, v)),
        s.set(v, new ln()),
        r.set(v, new ln().setFromObject(T)));
      const [A, w] = v.split("-"),
        P = A;
      return { id: v, kind: P, index: w, rank: Math.abs(Number(w) - (e_[P]??1)) };
    }).sort((v, T) => v.rank - T.rank),
    a = new Map(),
    c = [],
    l = [];
  function registerMesh(v,id){
    if (!(v instanceof Kt)||v.userData.workSurface) return;
    const T = Array.isArray(v.material)?v.material[0]:v.material;
    !T.visible ||
      (!T.depthWrite && !v.userData.clearGrip&&!v.userData.rackTail) ||
      ((v.castShadow = v.receiveShadow = T.depthWrite),
      v.geometry.boundingBox || v.geometry.computeBoundingBox(),
      a.set(v, { mesh: v, box: new ln(), id, owner:t.get(id), near: 0 }));
  }
  n.traverse(v=>registerMesh(v,i.get(v)??null));
  // The outgoing rack is visible for part of the transition. Do not
  // let its last frame change the destination of the camera glide.
  rack.traverse(v=>{const entry=a.get(v);if(entry)entry.rack=true});
  // Consecutive meshes share an assembly. Refit small blocks with the
  // picking bounds, preserving traversal order for coincident surfaces.
  const blocks=[];
  let used=0;
  function h() {
    previous=null;
    used=0;
    (n.updateMatrixWorld(!0), (c.length = l.length = 0));
    const activeInsert=re.step===null?null:currentOp(re)?.key;
    for (const v of s.values()) v.makeEmpty();
    n.traverseVisible((v) => {
      if(v.userData.cardLab&&!a.has(v))registerMesh(v,'gpu-1');
      const T = a.get(v);
      if (!T||T.owner?.userData.cutCable) return;
      const { id: A, mesh: w, box: P } = T;
      if(!w.geometry.boundingBox)w.geometry.computeBoundingBox();
      P.copy(w.geometry.boundingBox).applyMatrix4(w.matrixWorld);
      // A hidden length of cable can leave an empty dynamic buffer.
      // Its infinite corners do not form a valid camera target.
      if(!(P.min.x<=P.max.x&&P.min.y<=P.max.y&&P.min.z<=P.max.z))return;
      // Original S5/S7/S13 covers are independent selectable parts.
      ((!w.userData.deskLoose||w.userData.coverSlot||w.userData.slotPlate&&(re.step===null||activeInsert===w.userData.slotPlate)||re.table&&w.userData.binScrew||A?.startsWith('blank-'))&&c.push(T),
        A && !(diskCodes.has(w)&&looseSSD(re,A)) && s.get(A).union(P),
        (re.rack||!T.rack)&&!w.userData.rackTail&&(re.table||!w.userData.parked&&(A!=="cover-1"||re.solo)&&!w.userData.deskLoose&&!t.get(A)?.userData.parked) && l.push(P));
    });
    for(let j=0;j<c.length;){
      const b=blocks[used++]??={box:new ln(),start:0,end:0};
      b.start=j;
      b.box.copy(c[j++].box);
      while(j<c.length&&j-b.start<16&&c[j].id===c[b.start].id)b.box.union(c[j++].box);
      b.end=j;
    }
    if(re.table&&!re.rack&&!re.solo)l.push(new ln(new I(-deskW/2-4,-75,-deskD/2-7),new I(deskW/2+4,210,deskD/2+7)));
  }
  function u(v) {
    if(diskPicked(re,v)&&browsingMat(re))return {box:new ln().setFromObject(joints.get(v+'/ssd').g,true),extension:0};
    const module=benchOptic(re);
    if(module&&v===module.id)return {box:new ln().setFromObject(joints.get(module.optic).g,true),extension:0};
    const T = r.get(v).clone().applyMatrix4(t.get(v).parent.matrixWorld),
      A = s.get(v);
    return v === "cover-1"&&!browsingMat(re) || A.isEmpty()
      ? { box: T, extension: 0 }
      : { box: A.clone(), extension: A.min.distanceTo(T.min) };
  }
  const p = new jf(),
    d = new I(),
    g = [],
    _ = [];
  const localRay = p.ray.clone(), inverse = new ae();
  // Tight local bounds for dense batches. Keep triangle order and the
  // original raycast. Moving cables fall back to their live bounds.
  const spans=new WeakMap(),point=new I();
  function pickSpans(mesh){
    const {geometry:g}=mesh,source=mesh.userData.pickRanges;
    const pos=g.attributes.position,idx=g.index;
    const count=idx?.count??pos.count;
    if(count<384||g.drawRange.start||g.drawRange.count!==Infinity||mesh.isInstancedMesh)return source;
    let cached=spans.get(mesh);
    if(cached&&cached.pos===pos&&cached.version===pos.version&&cached.idx===idx&&cached.iv===idx?.version)return cached.list;
    if(cached&&source)return source;
    const list=cached?.list??[];
    let used=0;
    for(const part of source??[{start:0,count}]){
      if(part.box&&part.count<=384){list[used++]=part;continue}
      const end=part.start+part.count;
      for(let start=part.start;start<end;start+=144){
        const q=list[used++]??={box:new ln(),start,count:Math.min(144,end-start)};
        q.box.makeEmpty();
        for(let j=start;j<start+q.count;j++)q.box.expandByPoint(point.fromBufferAttribute(pos,idx?idx.getX(j):j));
      }
    }
    spans.set(mesh,{pos,version:pos.version,idx,iv:idx?.version,list});
    return list;
  }
  function hitMesh(mesh) {
    const ranges = pickSpans(mesh);
    if (!ranges) return mesh.raycast(p, _);
    localRay.copy(p.ray).applyMatrix4(inverse.copy(mesh.matrixWorld).invert());
    const geometry = mesh.geometry;
    try {
      for (const { box, start, count } of ranges) {
        if (!localRay.intersectsBox(box)) continue;
        geometry.setDrawRange(start, count);
        mesh.raycast(p, _);
      }
    } finally {
      geometry.setDrawRange(0, Infinity);
    }
  }
  let surface=null,face=-1;
  function surfaceKey(){
    const runs=surface?.userData.terminals;
    if(runs){
      const offset=3*face;
      let lo=0,hi=runs.length;
      while(lo<hi){
        const mid=(lo+hi)>>1,range=runs[mid];
        if(offset>=range.end)lo=mid+1;
        else if(offset<range.start)hi=mid;
        else return range.key;
      }
    }
    // Batching never flattens a moving group into its parent.
    for(let mesh=surface;mesh;mesh=mesh.parent){
      const key=mesh.userData.control??mesh.userData.terminal;
      if(key!==undefined)return key;
    }
    return '';
  }
  function m(v,required) {
    surface=null;
    (p.setFromCamera(v, e), (p.near = e.near), (p.far = e.far), (g.length = 0));
    for(let j=0;j<used;j++){
      const b=blocks[j];
      if(!p.ray.intersectsBox(b.box))continue;
      for(let k=b.start;k<b.end;k++){
        const A=c[k];
        if(!p.ray.intersectBox(A.box,d))continue;
        A.near=A.box.containsPoint(e.position)?0:d.distanceTo(e.position);
        g.push(A);
      }
    }
    if(required&&!g.some(hit=>hit.id===required))return null;
    g.sort((A, w) => A.near - w.near);
    let T = null;
    for (const A of g) {
      if (A.near > p.far) break;
      ((_.length = 0), hitMesh(A.mesh));
      for (const w of _){
        if(w.distance>=p.far)continue;
        if(A.mesh.userData.rackTail){
          // The illustration fades out before the next pocket. Invisible
          // tail triangles must not mask a screw or cable below them.
          const rgba=A.mesh.geometry.attributes.color,{a,b,c}=w.face;
          if(rgba.getW(a)+rgba.getW(b)+rgba.getW(c)<.54)continue;
        }
        p.far=w.distance;T=A.id;surface=A.mesh;face=w.faceIndex;
      }
    }
    return T;
  }
  const f = new it();
  function S(v, T, A, w) {
    return m(f.set((v * 2) / A - 1, 1 - (T * 2) / w));
  }
  // Resolve visible surfaces in a private, unlit ID pass. The proxies share
  // live geometry (including flexing wires) but never change the display
  // scene's materials, layers or transforms. ID zero is an occluder.
  const ids=new Map(o.map(({id},j)=>[id,j+1]));
  // The removable SSD and its carrier share a catalog entry. Try the
  // carrier first even when the parked SSD has a much larger visible face.
  const surfaces=[...ids.keys()],diskCodes=new WeakMap();
  for(const {id,kind} of o)if(kind==='drive'){
    const disk=joints.get(id+'/ssd')?.g;
    if(!disk)continue;
    const code=surfaces.push(id);
    disk.traverse(mesh=>diskCodes.set(mesh,code));
  }
  const maskScene=new Jc(),maskTarget=new Zn(1,1),flat=new Map(),proxies=new WeakMap();
  maskScene.matrixWorldAutoUpdate=false;
  let rgba=new Uint8Array(),edge=new Uint16Array();
  function readIds(width,height){
    for(const child of maskScene.children)child.visible=false;
    n.traverseVisible(mesh=>{
      if(!mesh.isMesh)return;
      const material=Array.isArray(mesh.material)?mesh.material[0]:mesh.material;
      if(!material?.visible||(!material.depthWrite&&!mesh.userData.clearGrip))return;
      let proxy=proxies.get(mesh);
      if(!proxy){
        const code=diskCodes.get(mesh)??ids.get(a.get(mesh)?.id)??0,side=material.side,key=code*4+side;
        let mat=flat.get(key);
        if(!mat){
          mat=new Ui({side,toneMapped:false});
          mat.color.setRGB((code&255)/255,(code>>8)/255,0);
          flat.set(key,mat);
        }
        proxy=new Kt(mesh.geometry,mat);
        proxies.set(mesh,proxy);maskScene.add(proxy);
      }
      proxy.visible=true;
      proxy.geometry=mesh.geometry;
      proxy.matrixWorld.copy(mesh.matrixWorld);
    });
    const size=width*height;
    if(edge.length<size){rgba=new Uint8Array(size*4);edge=new Uint16Array(size)}
    const target=renderer.getRenderTarget();
    try{
      maskTarget.setSize(width,height);
      renderer.setRenderTarget(maskTarget);
      renderer.render(maskScene,e);
      renderer.readRenderTargetPixels(maskTarget,0,0,width,height,rgba);
    }finally{
      renderer.setRenderTarget(target);
    }
  }
  function pixel(j){return rgba[4*j]|(rgba[4*j+1]<<8)}
  function visiblePatches(width,height){
    readIds(width,height);
    const patches=[null,...surfaces.map(id=>({id,left:width,right:0,top:height,bottom:0,sx:0,sy:0,count:0,points:[]}))];
    // Two sweeps measure distance from the nearest silhouette or occlusion
    // edge. Keep a separate interior candidate in each quadrant for narrow
    // strips, split carriers, holes in the fan frame and curved harnesses.
    for(let y=0,j=0;y<height;y++)for(let x=0;x<width;x++,j++){
      const code=pixel(j);
      if(!code)continue;
      const q=patches[code];
      q.left=Math.min(q.left,x);q.right=Math.max(q.right,x);
      q.top=Math.min(q.top,y);q.bottom=Math.max(q.bottom,y);
      q.sx+=x;q.sy+=y;q.count++;
      edge[j]=x&&y&&pixel(j-1)===code&&pixel(j-width)===code?
        1+Math.min(edge[j-1],edge[j-width]):1;
    }
    for(let y=height-1,j=width*height-1;y>=0;y--)for(let x=width-1;x>=0;x--,j--){
      const code=pixel(j);
      if(!code)continue;
      const q=patches[code];
      const inset=edge[j]=x+1<width&&y+1<height&&pixel(j+1)===code&&pixel(j+width)===code?
        Math.min(edge[j],1+Math.min(edge[j+1],edge[j+width])):1;
      const dx=x-q.sx/q.count,dy=y-q.sy/q.count;
      const slot=+(dx>0)+2*(dy>0),score=Math.min(12,inset)-(dx*dx+dy*dy)/q.count;
      const best=q.points[slot]??={score:-Infinity};
      if(score>best.score){best.x=x;best.y=y;best.score=score}
    }
    return patches;
  }
  const pins=new Map(),projected=new I(),lastView=new ae(),lastLens=new ae();
  // Batch playback uses only the current wave. Follow a previously exposed
  // surface while it remains visible, without rendering a mask every frame.
  const flying=new Map(),triPoint=new I(),triVertex=new I(),span=new I();
  let flightOwner=null;
  function trianglePoint(mesh,index){
    const {attributes:{position:pos},index:idx}=mesh.geometry;
    const offset=index*3;
    if(index<0||offset+2>=(idx?.count??pos.count))return false;
    triPoint.set(0,0,0);
    for(let j=offset;j<offset+3;j++)triPoint.add(triVertex.fromBufferAttribute(pos,idx?idx.getX(j):j));
    projected.copy(triPoint).multiplyScalar(1/3).applyMatrix4(mesh.matrixWorld);
    return true;
  }
  function flightAnchors(batch,width,height){
    if(flightOwner!==batch){flightOwner=batch;flying.clear()}
    const active=new Map(),groups=new Map(),result=[];
    for(const id of batch.activeIds??[]){
      if(active.has(id)||!s.has(id)||s.get(id).isEmpty())continue;
      const name=id==='wire-37'||id==='wire-38'?'cooling':deskNode(id);
      if(!groups.has(name))groups.set(name,[]);
      const item={id,score:-1,body:null,prior:flying.get(id)??pins.get(id)};
      groups.get(name).push(item);
      active.set(id,item);
    }
    if(!active.size)return result;
    // A cable's bounding-box centre is usually empty. Sample its live
    // triangles, using the longest mesh instead of a small end fitting.
    for(const entry of c){
      const item=active.get(entry.id);
      if(!item)continue;
      const score=entry.box.getSize(span).lengthSq()*(diskCodes.has(entry.mesh)?.01:1);
      if(score>item.score){item.body=entry;item.score=score}
    }
    function probe(id){
      projected.project(e);
      return Math.max(Math.abs(projected.x),Math.abs(projected.y),Math.abs(projected.z))<=1&&
        m(f.set(projected.x,projected.y),id)===id;
    }
    function locate({id,body,prior}){
      if(!body)return false;
      if(prior){
        const {mesh,local,triangle,version}=prior;
        if(version!==undefined&&version!==mesh.geometry.attributes.position.version){
          if(trianglePoint(mesh,triangle)&&probe(id))return true;
        }else if(probeAtLocal(mesh,local,id))return true;
      }
      const {mesh,box}=body;
      if(!id.startsWith('wire-')){
        box.getCenter(projected);
        if(probe(id))return true;
        box.getCenter(projected);
        const axis=id.startsWith('drive-')||id.startsWith('psu-')?'z':'y';
        projected[axis]=e.position[axis]>projected[axis]?box.max[axis]:box.min[axis];
        if(probe(id))return true;
      }
      const count=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3;
      for(const u of [.49,.24,.77,.93,.08]){
        if(trianglePoint(mesh,Math.floor(u*count))&&probe(id))return true;
      }
      return false;
    }
    function probeAtLocal(mesh,local,id){
      projected.copy(local).applyMatrix4(mesh.matrixWorld);
      return probe(id);
    }
    for(const peers of groups.values()){
      // Keep representative parts stable as their neighbours pass behind
      // them. Limit retries per family, even for a bank of 24 carriers.
      peers.sort((a,b)=>+flying.has(b.id)-+flying.has(a.id));
      let shown=0;
      for(const item of peers.slice(0,groups.size>3?3:5)){
        if(!locate(item))continue;
        const {id}=item,x=(1+projected.x)*width/2,y=(1-projected.y)*height/2;
        const local=p.ray.at(p.far,new I()).applyMatrix4(inverse.copy(surface.matrixWorld).invert());
        flying.set(id,{mesh:surface,local,triangle:face,version:surface.geometry.attributes.position.version});
        const {min,max}=item.body.box;
        let left=x,right=x,top=y,bottom=y;
        for(let k=0;k<8;k++){
          projected.set(k&1?min.x:max.x,k&2?min.y:max.y,k&4?min.z:max.z).project(e);
          if(Math.abs(projected.z)>1)continue;
          const px=fi.clamp((1+projected.x)*width/2,0,width),py=fi.clamp((1-projected.y)*height/2,0,height);
          left=Math.min(left,px);right=Math.max(right,px);top=Math.min(top,py);bottom=Math.max(bottom,py);
        }
        result.push({id,x,y,left,right,top,bottom,area:Math.max(1,(right-left)*(bottom-top))});
        if(++shown>=(groups.size>3?2:3))break;
      }
    }
    return result;
  }
  let previous=null;
  function E(v,T,A,quick=false){
    if(!v.labels||v.solo||isH100Lab(v)||!T||!A)return [];
    if(v.batchMotion)return flightAnchors(v.batchMotion,T,A);
    if(flightOwner){flightOwner=null;flying.clear()}
    // With the lid seated, a glimpse through the intake or exhaust grille
    // does not make an internal assembly a front/rear service point.
    const closed=!v.exploded&&!v.busy&&!v.transition&&!v.removed.has('cover-1')&&!v.flags['lid/slide'];
    function exposed(id){
      if(!closed||id==='cover-1'||v.removed.has(id)||t.get(id)?.userData.parked)return true;
      const bounds=s.get(id);
      if(id.startsWith('drive-'))return e.position.z>bounds.max.z;
      return /^(gpu|blank|nic|raid|ocp|psu)-/.test(id)&&e.position.z<bounds.min.z;
    }
    const result=[];
    if(quick){
      // Reproject only previously visible points. A turn or a moved part
      // may hide a pin. Verify the new first hit before drawing a leader.
      for(const [id,{mesh,local,anchor}] of pins){
        if(!exposed(id))continue;
        projected.copy(local).applyMatrix4(mesh.matrixWorld).project(e);
        if(Math.max(Math.abs(projected.x),Math.abs(projected.y),Math.abs(projected.z))>1)continue;
        const x=(1+projected.x)*T/2,y=(1-projected.y)*A/2;
        if(m(f.set(projected.x,projected.y),id)!==id)continue;
        const dx=x-anchor.x,dy=y-anchor.y;
        result.push({id,x,y,area:anchor.area,left:anchor.left+dx,right:anchor.right+dx,
          top:anchor.top+dy,bottom:anchor.bottom+dy});
      }
      return result;
    }
    if(previous&&previous.closed===closed&&previous.width===T&&previous.height===A&&lastView.equals(e.matrixWorld)&&lastLens.equals(e.projectionMatrix))
      return previous.result;
    // Cap readback size on high-DPI screens and supersample small displays.
    const scale=Math.min(2,Math.sqrt(720000/(T*A)),2048/Math.max(T,A));
    const width=Math.max(1,Math.round(T*scale)),height=Math.max(1,Math.round(A*scale)),sx=T/width,sy=A/height;
    const patches=visiblePatches(width,height);
    pins.clear();
    for(const q of patches){
      if(!q||q.count<4||pins.has(q.id)||!exposed(q.id))continue;
      const id=q.id;
      for(const hit of q.points.filter(Boolean).sort((a,b)=>b.score-a.score)){
        const x=(hit.x+.5)*sx,y=(height-hit.y-.5)*sy;
        if(m(f.set(x*2/T-1,1-y*2/A),id)!==id)continue;
        const local=p.ray.at(p.far,new I()).applyMatrix4(inverse.copy(surface.matrixWorld).invert());
        const anchor={id,x,y,left:q.left*sx,right:(q.right+1)*sx,top:(height-1-q.bottom)*sy,
          bottom:(height-q.top)*sy,area:q.count*sx*sy};
        pins.set(id,{mesh:surface,local,anchor});
        result.push(anchor);
        break;
      }
    }
    lastView.copy(e.matrixWorld);lastLens.copy(e.projectionMatrix);
    previous={width:T,height:A,closed,result};
    return result;
  }
  return { update: h, pick: S, surfaceKey, isDisk:()=>diskCodes.has(surface), binScrew:()=>!!surface?.userData.binScrew, panelKey:()=>surface?.userData.panelKey, hitDistance:()=>p.far, hitRay:()=>p.ray, hitPoint:()=>p.ray.at(p.far,new I()),
    contact:()=>surface&&{mesh:surface,local:surface.worldToLocal(p.ray.at(p.far,new I()))}, anchors: E, bodies: l, partBounds: u,
    visibleBounds: id => s.get(id) };
}
const ws = new I();
function dn(n, t, e, i, s, r) {
  const o = (2 * Math.PI * s) / 4,
    a = Math.max(r - 2 * s, 0),
    c = Math.PI / 4;
  (ws.copy(t), (ws[i] = 0), ws.normalize());
  const l = (0.5 * o) / (o + a),
    h = 1 - ws.angleTo(n) / c;
  return Math.sign(ws[e]) === 1 ? h * l : a / (o + a) + l + l * (1 - h);
}
class il extends Ni {
  constructor(t = 1, e = 1, i = 1, s = 2, r = 0.1) {
    const o = s * 2 + 1;
    if (
      ((r = Math.min(t / 2, e / 2, i / 2, r)),
      super(1, 1, 1, o, o, o),
      (this.type = "RoundedBoxGeometry"),
      (this.parameters = {
        width: t,
        height: e,
        depth: i,
        segments: s,
        radius: r,
      }),
      o === 1)
    )
      return;
    const a = this.toNonIndexed();
    ((this.index = null),
      (this.attributes.position = a.attributes.position),
      (this.attributes.normal = a.attributes.normal),
      (this.attributes.uv = a.attributes.uv));
    const c = new I(),
      l = new I(),
      h = new I(t, e, i).divideScalar(2).subScalar(r),
      u = this.attributes.position.array,
      p = this.attributes.normal.array,
      d = this.attributes.uv.array,
      g = u.length / 6,
      _ = new I(),
      m = 0.5 / o;
    for (let f = 0, S = 0; f < u.length; f += 3, S += 2)
      switch (
        (c.fromArray(u, f),
        l.copy(c),
        (l.x -= Math.sign(l.x) * m),
        (l.y -= Math.sign(l.y) * m),
        (l.z -= Math.sign(l.z) * m),
        l.normalize(),
        (u[f + 0] = h.x * Math.sign(c.x) + l.x * r),
        (u[f + 1] = h.y * Math.sign(c.y) + l.y * r),
        (u[f + 2] = h.z * Math.sign(c.z) + l.z * r),
        (p[f + 0] = l.x),
        (p[f + 1] = l.y),
        (p[f + 2] = l.z),
        Math.floor(f / g))
      ) {
        case 0:
          (_.set(1, 0, 0),
            (d[S + 0] = dn(_, l, "z", "y", r, i)),
            (d[S + 1] = 1 - dn(_, l, "y", "z", r, e)));
          break;
        case 1:
          (_.set(-1, 0, 0),
            (d[S + 0] = 1 - dn(_, l, "z", "y", r, i)),
            (d[S + 1] = 1 - dn(_, l, "y", "z", r, e)));
          break;
        case 2:
          (_.set(0, 1, 0),
            (d[S + 0] = 1 - dn(_, l, "x", "z", r, t)),
            (d[S + 1] = dn(_, l, "z", "x", r, i)));
          break;
        case 3:
          (_.set(0, -1, 0),
            (d[S + 0] = 1 - dn(_, l, "x", "z", r, t)),
            (d[S + 1] = 1 - dn(_, l, "z", "x", r, i)));
          break;
        case 4:
          (_.set(0, 0, 1),
            (d[S + 0] = 1 - dn(_, l, "x", "y", r, t)),
            (d[S + 1] = 1 - dn(_, l, "y", "x", r, e)));
          break;
        case 5:
          (_.set(0, 0, -1),
            (d[S + 0] = dn(_, l, "x", "y", r, t)),
            (d[S + 1] = 1 - dn(_, l, "y", "x", r, e)));
          break;
      }
  }
  static fromJSON(t) {
    return new il(t.width, t.height, t.depth, t.segments, t.radius);
  }
}
function i_(n, t = 1e-4) {
  t = Math.max(t, Number.EPSILON);
  const e = {},
    i = n.getIndex(),
    s = n.getAttribute("position"),
    r = i ? i.count : s.count;
  let o = 0;
  const a = Object.keys(n.attributes),
    c = {},
    l = {},
    h = [],
    u = ["getX", "getY", "getZ", "getW"],
    p = ["setX", "setY", "setZ", "setW"];
  for (let S = 0, E = a.length; S < E; S++) {
    const v = a[S],
      T = n.attributes[v];
    c[v] = new T.constructor(
      new T.array.constructor(T.count * T.itemSize),
      T.itemSize,
      T.normalized,
    );
    const A = n.morphAttributes[v];
    A &&
      (l[v] || (l[v] = []),
      A.forEach((w, P) => {
        const y = new w.array.constructor(w.count * w.itemSize);
        l[v][P] = new w.constructor(y, w.itemSize, w.normalized);
      }));
  }
  const d = t * 0.5,
    g = Math.log10(1 / t),
    _ = Math.pow(10, g),
    m = d * _;
  for (let S = 0; S < r; S++) {
    const E = i ? i.getX(S) : S;
    let v = "";
    for (let T = 0, A = a.length; T < A; T++) {
      const w = a[T],
        P = n.getAttribute(w),
        y = P.itemSize;
      for (let M = 0; M < y; M++) v += `${~~(P[u[M]](E) * _ + m)},`;
    }
    if (v in e) h.push(e[v]);
    else {
      for (let T = 0, A = a.length; T < A; T++) {
        const w = a[T],
          P = n.getAttribute(w),
          y = n.morphAttributes[w],
          M = P.itemSize,
          L = c[w],
          U = l[w];
        for (let z = 0; z < M; z++) {
          const V = u[z],
            k = p[z];
          if ((L[k](o, P[V](E)), y))
            for (let W = 0, Z = y.length; W < Z; W++) U[W][k](o, y[W][V](E));
        }
      }
      ((e[v] = o), h.push(o), o++);
    }
  }
  const f = n.clone();
  for (const S in n.attributes) {
    const E = c[S];
    if (
      (f.setAttribute(
        S,
        new E.constructor(
          E.array.slice(0, o * E.itemSize),
          E.itemSize,
          E.normalized,
        ),
      ),
      S in l)
    )
      for (let v = 0; v < l[S].length; v++) {
        const T = l[S][v];
        f.morphAttributes[S][v] = new T.constructor(
          T.array.slice(0, o * T.itemSize),
          T.itemSize,
          T.normalized,
        );
      }
  }
  return (f.setIndex(h), f);
}
