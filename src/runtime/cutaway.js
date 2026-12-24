// Only fixed sheet metal is faded. The real panels remain in the original
// hierarchy for service and selection. A translucent pass reuses their meshes
// without adding a second copy of the vertex buffers or changing shared paint.
function panelFades(chassis){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const panels=['shell','rearShelf','fanShelf','ears','braceMounts'].map(name=>{
  const metal=cutGroups.get(name);
  return {metal,shown:true,t:1,layer:null,paints:null};
 });
 function copy(panel){
  const {metal}=panel,paints=new Map(),layer=Xe(chassis.parent);
  layer.name='cutaway/'+panels.indexOf(panel);
  function paint(mat){
   if(!paints.has(mat)){
    const m=mat.clone();
    m.transparent=true;m.depthWrite=false;m.forceSinglePass=true;
    paints.set(mat,m);
   }
   return paints.get(mat);
  }
  // These cut groups are static in the local chassis frame. Leave fasteners
  // and nested moving controls in the normal depth and hit-test passes.
  for(const mesh of metal.children){
   if(!mesh.isMesh||mesh.userData.joint||!mesh.visible)continue;
   const ghost=mesh.clone(false);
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
   for(const panel of panels){
    const shown=chassis.visible&&panel.metal.visible;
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
