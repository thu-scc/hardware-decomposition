// Between two guided rack shots, the old table or carrier may lie
// outside the next cutaway. Retain that solid pose while the lens
// starts to move. Restore the real picking scene before projecting UI.
function lessonTransition(assembly){
 const sources=[assembly.workbench.sideCart,assembly.workbench.driveCart,assembly.workbench.plateCart,assembly.rackVisual,...assembly.parts.values()];
 const paints=new WeakMap();
 let held=[];
 function keep(){
  return sources.filter(n=>n.visible).map(node=>({
   node,at:node.position.clone(),turn:node.quaternion.clone()
  }));
 }
 function begin(previous){
  held=previous?.filter(({node})=>!node.visible)??[];
 }
 function fading(base){
  let paint=paints.get(base);
  if(!paint){
   paint=base.clone();paint.transparent=true;paint.forceSinglePass=true;
   paint.depthWrite=false;paints.set(base,paint);
  }
  return paint;
 }
 function show(item,alpha){
  const {node,at,turn}=item;
  item.here??=new I();item.here.copy(node.position);
  item.rotation??=turn.clone();item.rotation.copy(node.quaternion);
  node.position.copy(at);node.quaternion.copy(turn);node.visible=true;
  if(alpha>=1)return;
  if(!item.meshes){
   item.meshes=[];item.materials=new Map();
   const get=base=>{
    const paint=fading(base);
    item.materials.set(paint,base);return paint;
   };
   node.traverseVisible(mesh=>{
    if(!mesh.isMesh)return;
    const base=mesh.material;
    item.meshes.push({mesh,base,shadow:mesh.castShadow,fade:Array.isArray(base)?base.map(get):get(base)});
   });
  }
  for(const [paint,base] of item.materials)paint.opacity=base.opacity*alpha;
  for(const m of item.meshes){m.mesh.material=m.fade;m.mesh.castShadow=false}
 }
 function hide(item){
  const {node}=item;
  node.position.copy(item.here);node.quaternion.copy(item.rotation);node.visible=false;
  if(item.meshes)for(const m of item.meshes){m.mesh.material=m.base;m.mesh.castShadow=m.shadow}
 }
 function draw(progress,render){
  if(progress>=.74)held=[];
  if(!held.length)return render();
  for(let i=held.length-1;i>=0;i--)if(held[i].node.visible)held.splice(i,1);
  const alpha=1-Ze(progress,.14,.74);
  // Use the real meshes, with no second set of vertex or texture buffers.
  for(const item of held)show(item,alpha);
  try{return render()}finally{for(const item of held)hide(item)}
 }
 return {keep,begin,draw};
}

// This pass covers fixed sheet metal. Real panels remain in the original
// hierarchy for service and selection. A translucent pass reuses their meshes
// without adding a second copy of the vertex buffers or changing shared paint.
function panelFades(chassis){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const shelf=cutGroups.get('fanShelf'),dividers=cutGroups.get('fanDividers');
 const leaves=[...cutGroups.keys()].filter(name=>name==='fanChannel'||name.startsWith('fanWall/'));
 const panels=['shell','rearShelf','fanShelf','ears','braceMounts','fanDividers',...leaves].map(name=>{
  const metal=cutGroups.get(name);
  // The shelf travels with the removable frame. Its silhouette must
  // follow the same transform and visibility all the way to the mat.
  // Each guide can be peeled back separately. Attach its translucent
  // copy outside both cut groups so the parent cannot suppress its fade.
  const nested=metal===dividers||metal.parent===dividers;
  const parent=nested||metal===shelf?shelf.parent:chassis.parent;
  return {metal,parent,nested,shown:true,t:1,layer:null,paints:null};
 });
 function copy(panel){
  const {metal}=panel,paints=new Map(),layer=Xe(panel.parent);
  layer.name='cutaway/'+panels.indexOf(panel);
  function paint(mat){
   if(!paints.has(mat)){
    const m=mat.clone();
    m.transparent=true;m.depthWrite=false;m.forceSinglePass=true;
    paints.set(mat,m);
   }
   return paints.get(mat);
  }
  // These cut groups are static in their parent's frame. Leave fasteners
  // and nested moving controls in the normal depth and hit-test passes.
  for(const mesh of metal.children){
   if(!mesh.isMesh||mesh.userData.joint||!mesh.visible)continue;
   const ghost=mesh.clone(false);
   if(panel.nested)for(let g=metal;g!==panel.parent;g=g.parent){
    g.updateMatrix();ghost.applyMatrix4(g.matrix);
   }
   ghost.material=Array.isArray(mesh.material)?mesh.material.map(paint):paint(mesh.material);
   ghost.userData={workSurface:true};ghost.castShadow=ghost.receiveShadow=false;
   layer.add(ghost);
  }
  panel.layer=layer;panel.paints=paints;
 }
 function draw(panel){
  const {metal,t,shown}=panel;
  const opaque=t===1&&shown;
  metal.visible=opaque;
  if(!opaque&&!panel.layer)copy(panel);
  if(!panel.layer)return;
  panel.layer.visible=!opaque;
  if(opaque)return;
  // At rest, a very faint silhouette gives orientation without screening
  // the latch or filling the opening with stacked translucent surfaces.
  const a=fs(.055,1,Ze(t,0,1));
  for(const [base,mat] of panel.paints)mat.opacity=base.opacity*a;
 }
 return {
  sync(solo){
   // Read the cut request before draw() replaces the opaque parent.
   const throughShelf=shelf.visible,throughGuides=throughShelf&&dividers.visible;
   for(const panel of panels){
    const shown=chassis.visible&&panel.metal.visible&&
      (!panel.nested||(panel.metal===dividers?throughShelf:throughGuides));
    if(solo){panel.t=1;panel.shown=true;if(panel.layer)panel.layer.visible=false;continue}
    panel.shown=shown;
    if(reduced.matches)panel.t=+shown;
    draw(panel);
   }
  },
  tick(dt){
   let active=false;
   for(const p of panels)if(Rr(p,+p.shown,dt/.34)){draw(p);active=true}
   return active;
  }
 };
}

// The live meshes include moving plug joints, deforming sleeves and translucent
// tape. Swap only their finishes so the cutaway follows those same poses.
function cableFades(parts){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const wires=parts.filter(p=>p.kind==='wire').map(({id,node})=>({id,node,t:1,shown:true}));
 const changing=new Set();
 function prepare(wire){
  const paints=wire.paints=new Map(),meshes=wire.meshes=[];
  function paint(base){
   if(!paints.has(base)){
    const m=base.clone();
    m.transparent=true;m.depthWrite=false;m.forceSinglePass=true;
    paints.set(base,m);
   }
   return paints.get(base);
  }
  wire.node.traverse(mesh=>{
   if(!mesh.isMesh)return;
   const {material,castShadow,renderOrder}=mesh;
   const faded=Array.isArray(material)?material.map(paint):paint(material);
   meshes.push({mesh,material,faded,castShadow,renderOrder});
  });
 }
 function draw(wire){
  const solid=wire.shown&&wire.t===1;
  if(!solid&&!wire.meshes)prepare(wire);
  if(wire.solid!==solid){
   wire.solid=solid;
   for(const {mesh,material,faded,castShadow,renderOrder} of wire.meshes){
    mesh.material=solid?material:faded;
    mesh.castShadow=solid&&castShadow;
    // Draw behind other translucent details, with normal depth testing
    // against opaque plugs. Never write the ghost into the depth buffer.
    mesh.renderOrder=solid?renderOrder:renderOrder-1;
   }
  }
  if(!solid){
   const alpha=fs(.10,1,Ze(wire.t,0,1));
   for(const [base,mat] of wire.paints)mat.opacity=base.opacity*alpha;
  }
 }
 return {
  sync(cuts,instant){
   for(const wire of wires){
    const {id,node}=wire;
    const shown=!node.visible||node.userData.parked||!cuts.has(id);
    const snap=instant||!node.visible||reduced.matches;
    if(wire.shown===shown&&(!snap||wire.t===+shown))continue;
    wire.shown=shown;
    // Hit tests follow the requested view immediately, including the
    // first frame of a reversal while the material is still translucent.
    node.userData.cutCable=!shown;
    if(snap)wire.t=+shown;
    if(wire.t===+shown)changing.delete(wire);else changing.add(wire);
    draw(wire);
   }
  },
  tick(dt){
   if(!changing.size)return false;
   for(const wire of changing){
    Rr(wire,+wire.shown,dt/.34);
    draw(wire);
    if(wire.t===+wire.shown)changing.delete(wire);
   }
   return true;
  }
 };
}
