// AS-4125GS-TNRT: MNL-2614 figs. 1-5, 3-1 and the StorageReview installed close-up.
// The drawing shows a side attachment. EPEAT §7 specifies two screws at each
// end. Their spacing, the inner nut plates and the pads are illustrative.
Nr.splice(Nr.findIndex(v=>v.kind==='cover')+1,0,{kind:'brace',name:'GPU 固定横梁',count:1,spec:'冲孔折边钢梁 · 每端两颗螺钉',description:'横梁压在 GPU 靠机头的一端。两边的折耳落在机箱侧壁的缺口内，固定螺钉从侧面装入。梁顶的八个翻孔保持敞开。',tip:'按拆解说明第 7 节演示每端两颗螺钉。侧面孔距和底部衬垫为示意，操作前请核对实机。'});
const braceZ=-128,bracePitch=3.35,braceAxis=164.95;
const braceBolt=(dir,end)=>'brace-1/bolt'+dir+(end<0?'-rear':'-front');
// Continue the original lid guides on both sides of the two raised ears.
// The upper edge of the relieved wall is the bearing surface of the ears.
function braceWall(n,finish,d){
 const a=braceZ-19.5,b=braceZ+19.5;
 // Openings left by the six pairs of tabs struck out of the side panel.
 const slots=[333,183,59,-88,-151,-253].flatMap(z=>xe.map(k=>[z-4.08,89+k*11.5-88.7,7.06,7.38]));
 if(d<0)slots.push([348.5,39.5-88.7,5,13]);
 netSheet(n,finish,d*217.6,88.7,0,
   [[-368.5,-87.1],[368.5,-87.1],[368.5,87.1],[b+.46,87.1],[b,86.64],
    [b,83.53],[b-.47,83.06],[a+.47,83.06],[a,83.53],[a,86.64],[a-.46,87.1],[-368.5,87.1]],
   slots,[...fanFrameBores,[238,154.5-88.7,1.85],...cageHoles,...xe.map(k=>[braceZ+k*bracePitch,braceAxis-88.7,1.69]),[209.8,173.1-88.7,1.24],[225,89-88.7,2.16],[41,89-88.7,2.16]],1.8,'x');
 for(const [lo,hi] of [[-368,a],[b,141.35],[154.65,204]]){
  C(n,Re,d*217.34,175.1,(lo+hi)/2,2.12,1.45,hi-lo);
  C(n,qn,d*216.53,173.1,(lo+hi)/2,.5,3.3,hi-lo);
 }
}
function braceFastener(frame,d,k){
 const key=braceBolt(d,k),z=braceZ+k*bracePitch;
 const pivot=joint(frame,key,d*218.5,braceAxis,z,(node,t)=>{
  // A short turn against the threaded insert, then withdraw along the axis.
  node.rotation.x=d*(.32+5*Math.PI*Math.min(1,t/.68));
  node.position.x+=d*(1.55*Math.min(1,t/.68)+11.5*Ze(t,.68,1));
  node.visible=t<.99;
 });
 target(frame,key,d*219.91,braceAxis,z);
 const body=Xe(pivot);body.rotation.z=-d*Math.PI/2;
 const head=new Zs(),slot=new Gs(),w=.37;
 head.absarc(0,0,2.15,0,2*Math.PI,false);
 const cross=[[-w,-1.63],[w,-1.63],[w,-.59],[.59,-w],[1.63,-w],[1.63,w],[.59,w],[w,.59],
             [w,1.63],[-w,1.63],[-w,.59],[-.59,w],[-1.63,w],[-1.63,-w],[-.59,-w],[-w,-.59]];
 cross.forEach(([x,y],i)=>i?slot.lineTo(x,y):slot.moveTo(x,y));slot.closePath();head.holes.push(slot);
 const rim=[[1.28,0],[2.69,0],[2.83,.1],[2.83,.32],[2.71,.4],[2.52,.4],[2.49,1.03],
            [2.39,1.26],[2.15,1.41],[2.15,.69],[1.76,.69],[1.76,.54],[1.28,.54],[1.28,0]];
 sl(body,new $r(rim.map(p=>new it(...p)),24),Ce,0,0,0);
 sl(body,new vs(head,{depth:.72,curveSegments:12,bevelEnabled:false}),Ln,0,.69,0).rotation.x=-Math.PI/2;
 yt(body,Pe,0,.615,0,1.76,.15,'y',20);
 yt(body,Ce,0,-2.75,0,1.28,6.58,'y',20);
}
function gpuBar(frame,parts){
 frame=cutGroup(frame,'braceMounts');
 const g=makePart(parts,'brace-1',0,169,braceZ),tau=Math.PI*2;
 const sheet=new Zs(),side=209.25,lip=8.9,top=1.5,base=.26;
 const outline=[[-210.7,-6.46],[-side,-6.46],[-side,-lip],[side,-lip],[side,-6.46],[210.7,-6.46],
                [210.7,6.46],[side,6.46],[side,lip],[-side,lip],[-side,6.46],[-210.7,6.46]];
 outline.forEach(([x,z],i)=>i?sheet.lineTo(x,-z):sheet.moveTo(x,-z));sheet.closePath();
 const pierce=(x,z,r)=>{
  const cut=new Gs();cut.absarc(x,-z,r,0,tau,false);sheet.holes.push(cut);
 };
 const station=pixel=>(pixel-406)*.53;
 for(let i=0;i<21;i++)for(const d of xe)pierce(station(38+37.89*i),d*4.38,1.73);
 for(const p of [86,103,162,179,654,671,730,746])pierce(station(p),0,1.61);
 // The drawn upper wall and the reverse flare meet the cut on the same 24-gon.
 const section=[[4.49,top],[4.11,1.65],[3.57,2.28],[3.27,2.51],[3.22,3.07],[3.08,3.21],[2.63,3.21],
                [2.43,3.04],[2.43,1.05],[2.61,.61],[3.16,.25],[3.8,.17],[4.49,base]];
 const verts=[],faces=[],sides=24;
 for(const [r,y] of section)for(let j=0;j<sides;j++)verts.push(r*Math.cos(tau*j/sides),y,r*Math.sin(tau*j/sides));
 for(let row=0;row<section.length-1;row++)for(let j=0;j<sides;j++){
  const a=row*sides+j,b=row*sides+(j+1)%sides;
  faces.push(a,a+sides,b,b,a+sides,b+sides);
 }
 const collar=new Ye();collar.setAttribute('position',new he(verts,3));collar.setIndex(faces);collar.computeVertexNormals();
 for(const p of [26,216,291,366,442,518,594,787]){
  const x=station(p);pierce(x,0,4.49);sl(g,collar,Ln,x,0,0);
 }
 sl(g,new vs(sheet,{depth:top-base,bevelEnabled:false,curveSegments:12}),kt(0x929ba6,.59,.34),0,base,0).rotation.x=-Math.PI/2;
 // 70 px outside, 34 px between folds, on the unmarked 812 px factory photo.
 // The returns stop short of the end seats, leaving two open reliefs per end.
 for(const d of xe){
  const fold=[[lip,top],[9.22,1.62],[9.45,1.95],[9.63,3.02],[9.87,3.51],[10.30,3.86],[10.86,4],
              [16.8,4],[17.51,3.85],[18.08,3.44],[18.43,2.88],[18.55,2.21],[18.55,.04],
              [17.31,.04],[17.31,2.21],[17.17,2.58],[16.8,2.76],[10.86,2.76],[10.79,2.69],
              [10.63,1.66],[10.38,1.09],[9.97,.64],[9.45,.36],[lip,base]];
  netSheet(g,an,0,0,0,fold.map(([z,y])=>[d*z,y]),[],[],2*side,'x');
  // A short raised saddle turns down inside the wall. Its centre web clears
  // the two outside ears while the screw holes stay aligned through all layers.
  const bend=[[210.7,top],[211.11,1.79],[211.57,3.02],[212.05,3.65],[212.89,4],
              [214.88,4],[215.64,3.84],[216.22,3.46],[216.59,2.81],[216.7,2.18],
              [216.7,1.8],[215.46,1.8],[215.46,2.18],[215.29,2.58],[214.88,2.76],
              [212.89,2.76],[212.61,2.56],[212.23,1.37],[211.81,.76],[211.26,.4],[210.7,base]];
  netSheet(g,an,0,0,0,bend.map(([x,y])=>[d*x,y]),[],[],12.92);
  netSheet(g,an,d*216.08,0,0,[[-6.46,1.8],[6.46,1.8],[6.46,-6.42],[5.42,-7.46],[-5.42,-7.46],[-6.46,-6.42]],
    [],xe.map(k=>[k*bracePitch,braceAxis-169,1.61]),1.24,'x');
  for(const k of xe){
   const ear=[[side,10.86],[217.57,10.86],[218.26,11.55],[218.26,16.11],[217.57,16.8],[side,16.8]];
   netSheet(g,an,0,3.38,0,ear.map(([x,z])=>[d*x,k*z]),[],[],1.24,'y');
   const hex=Array.from({length:6},(_,j)=>[2.86*Math.cos(tau*j/6),2.86*Math.sin(tau*j/6)]);
   netSheet(g,Ce,d*214.15,braceAxis-169,k*bracePitch,hex,[],[[0,0,1.43]],2.62,'x');
   braceFastener(frame,d,k);
  }
 }
 // Seat on the rib peaks of the gold shroud, clear of the spine and hole rows.
 for(const x of Ia)for(const d of xe){
  C(g,Ce,x-6.7,-.48,d*7.66,22.7,1.48,2.26,.27);
  C(g,Pe,x-6.7,-3.2815,d*7.66,21.6,4.123,2.15,.28);
 }
 target(g,'brace-1/grip',0,2,0);target(frame,'brace-1/rest',-217.6,171.76,braceZ-13.8);
}
const beamScrew=(dir,end,out)=>{
 const key=braceBolt(dir,end),where=(dir<0?'左端':'右端')+(end<0?'靠机尾':'靠机头');
 return act((out?'卸下':'装回')+where+'的螺钉','面向机头辨认左右，在机箱侧面找到横梁'+where+'的固定点。'+(out?'扶稳横梁，逆时针卸下这颗螺钉，按原孔位收好。':'从侧面对准折耳原孔，确认没有夹住线束，顺时针装回这颗螺钉。'),key,{[key]:+out});
};
define('brace-1',[
 beamScrew(-1,1,true),beamScrew(-1,-1,true),beamScrew(1,1,true),beamScrew(1,-1,true),
 act('提起 GPU 固定横梁','确认两端共四颗螺钉都已取下。握住横梁两端，垂直抬起，避开 GPU 供电线。','brace-1/grip',{},1)
],[
 act('放回 GPU 固定横梁','检查板卡和线束已复位。衬垫朝下，将折舌贴着侧壁内面放入，两端折耳落入缺口，侧面四孔对齐。','brace-1/rest',{},-1),
 beamScrew(1,-1,false),beamScrew(1,1,false),beamScrew(-1,-1,false),beamScrew(-1,1,false)
]);
