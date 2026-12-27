// BPN-NVME5-HS219N-S24, AS-4125GS-TNRT disassembly pp.13–14,
// and board drawings in MNL-2598 figs. 3-18/19. SFF-8639 receptacles accept either drive type.
const frontFrameId='bpframe-1',frontBoardId='backplane-1';
const inletId='inlet-1',inletKey=inletId+'/plug',inletRouteKey=inletId+'/route';
const frontFeet=[-185,-78,50,159],frontBoardHoles=[-195.2,-70.2,70.2,191.8];
// Seat coordinates are in the chassis frame. Both roots start at the origin.
const frontMounts={
  [frontFrameId]:[[-218.5,154.5,238,'x'],[218.5,154.5,238,'x'],...frontFeet.map(x=>[x,3.2,229,'y'])],
  [frontBoardId]:frontBoardHoles.map(x=>[x,79.2,245.8,'z'])
};
const frontBoltKey=(id,i)=>id+'/bolt'+(i+1);
function frontBackplaneOps(){
  // The probe stays on the bracket. Unplugging the board end leaves
  // the dressed lead in the chassis until a separate routing operation.
  define(inletId,[
    act('拔下 JIPMB1 进风测温线','找到主板外侧白座 JIPMB1。握住插壳垂直拔出，避开旁边的 JIPMB2。引线可先留在原位。',inletKey,{[inletKey]:1}),
    act('沿侧壁收回进风测温线','握住已脱开的插壳，沿机箱左壁将引线理回背板支架。不要拉扯芯线。',inletRouteKey,{[inletRouteKey]:1})
  ],[
    act('沿侧壁布放进风测温线','从支架的 FPB-TMP-004 沿左壁布线，避开风扇导向件，将白色插壳送到主板外侧 JIPMB1 上方。',inletRouteKey,{[inletRouteKey]:0}),
    act('接回 JIPMB1 进风测温线','核对外侧 JIPMB1 的防呆槽，握住插壳垂直压入到底。检查线束没有夹在机箱侧壁和风扇架之间。',inletKey,{[inletKey]:0})
  ]);
  for(const id of [frontFrameId,frontBoardId]){
    const frame=id===frontFrameId,grip=id+'/grip';
    function turn(i,out){
      const key=frontBoltKey(id,i),side=frame&&i<2;
      const site=side?(i?'右侧':'左侧'):frame?'底部左起第 '+(i-1)+' 颗':'左起第 '+(i+1)+' 颗';
      const guide=side?'面向机头辨认左右，从机箱外侧对准支架侧孔。':
        frame?'面向机头计数。将短柄十字起子从固定顶板后下方伸入，再对正底部折脚的螺钉孔。':
          '在防静电垫上固定支架。硬盘插座朝上，沿背板上缘找到金色焊盘。';
      return act((out?'卸下':'装回')+(frame?'支架':'背板')+site+'螺钉',guide+(out?
        '扶稳'+(frame?'支架':'板边')+'，用十字起子逆时针旋出螺钉，按原孔位收好。':
        '对齐孔位，放入原螺钉，顺时针拧紧。若有错位，先重新对正。'),key,{[key]:+out});
    }
    const order=frontMounts[id].map((_,i)=>i);
    define(id,[
      ...order.map(i=>turn(i,true)),
      frame?act('将支架连同背板提离机箱','确认背板线缆已断开，机箱两侧和底部共六颗螺钉已取下。双手托住支架两端，向机尾稍移，避开上方折边后竖直提起。将组件放在防静电垫上。',grip,{},1):
        act('从支架上取下背板','确认四颗板上螺钉都已取下。握住板边，沿垂直于板面的方向平稳提起，让背面的插座穿过支架开口。避免触碰插针。',grip,{},1)
    ],[
      frame?act('放回背板和支架','确认背板已固定，硬盘插座朝向机头。握住支架两端，避开上沿放入机箱，向机头推至底部四孔和两侧螺孔全部对齐。',grip,{},-1):
        act('将背板放回支架','让硬盘插座朝上，背面的信号和供电插座穿过支架下部开口。托住板边平放，对齐上缘四个安装孔。',grip,{},-1),
      ...order.reverse().map(i=>turn(i,false))
    ]);
  }
}
function frontBackplaneSurface(key,hit,action,point,mark,flags,ray){
  const [id,op]=key.split('/');
  if(op==='grip')return hit===id;
  if(!flags[key])return action===key;
  // An empty through hole may expose the chassis or mat. Test the ray against
  // its seat in local space, including when the assembly is flat on the bench.
  const axis=frontMounts[id][Number(op.slice(4))-1][3];
  const r=ray.clone().applyMatrix4(new ae().copy(mark.g.matrixWorld).invert());
  if(Math.abs(r.direction[axis])<1e-6)return false;
  const t=(mark.point[axis]-r.origin[axis])/r.direction[axis];
  if(t<=0||t>r.origin.distanceTo(mark.g.worldToLocal(point.clone()))+.08)return false;
  return r.at(t,new I()).distanceTo(mark.point)<1.86;
}
// Rear MCIO receptacle. Keep the keyed plug's shoulder and the picking
// plane at the same datum, with the contacts recessed behind the rim.
function nvmeBackplaneSocket(parent,x,resin,gold){
 const socket=Xe(parent,x,38.2,234.1);
 socket.rotation.y=Math.PI;
 registerSocket(socket,8.22,26.9);
 C(socket,Xn,0,0,-10.13,8.22,26.9,.13);
 for(const d of Li){
  C(socket,resin,d*3.63,0,-5.1,.96,26.9,10.2);
  C(socket,resin,0,d*12.96,-5.1,6.36,.98,10.2);
  C(socket,Re,d*3.73,0,-.78,.8,25.1,1.59);
  C(socket,qn,0,d*12.93,-.48,7.22,.83,1.03);
 }
 // Match the plug frame. Its two jaws close around this tongue. Each
 // row has 37 springs on a 0.6 mm pitch, meeting the pads at |Y|=1.085.
 const face=Xe(socket);face.rotation.z=Math.PI/2;
 C(face,resin,0,0,-5.61,23.36,1.92,9.18,.06);
 const spring=[[-9.82,.95],[-4.18,.95],[-3.78,1.005],[-3.24,1.005],[-2.62,.95],[-1.16,.95],
  [-1.12,1.018],[-2.62,1.018],[-3.24,1.085],[-3.78,1.085],[-4.18,1.018],[-9.82,1.018]];
 for(const d of Li){
  const pin=netSheet(face,gold,-10.8,0,0,spring.map(([z,y])=>[z,y*d]),[],[],.27,'x');
  for(let i=1;i<37;i++){const next=pin.clone();next.position.x+=.6*i;face.add(next)}
  // At rest the hooks sit behind these shoulders. Pulling the tab
  // retracts them by 0.31 mm so they pass under the inner ramps.
  netSheet(face,Re,d*3.43,0,0,[[-2.46,3.18],[-2.46,2.87],[-1.97,2.87],[-.31,3.15],[-.31,3.18]],[],[],1.81,'x');
 }
}
function driveBackplane(parts){
  const n=makePart(parts,frontBoardId),frame=makePart(parts,frontFrameId);
  frontCarrier(frame);
  frontCarrierLead(makePart(parts,inletId));
  frontFasteners(parts);
  // Use the exposed edge of the same folded rail in each orientation.
  targets.set(frontFrameId+'/grip',{g:frame,get point(){
    return new I(0,87.36,re.removed.has(frontFrameId)?246.5:234.5);
  }});
  target(n,frontBoardId+'/grip',0,75,245.8);
  const box=(...v)=>C(n,...v), resin=kt(0x22272c,.09,.6), gold=kt(0xcfa757,.59,.32);
  const pitch=Da, mid=-2.94, slot=i=>(i-11.5)*pitch+mid;
  const pcb=new Zs(), trace=(path,pts)=>{
    path.moveTo(...pts[0]);
    for(let k=1;k<pts.length;k++)path.lineTo(...pts[k]);
    path.closePath();
  };
  trace(pcb,[[-214,4],[214,4],[214,35],[211,38],[211,68],[205,68],[205,83],
    [34,83],[32,80],[-32,80],[-34,83],[-202,83],[-202,71],[-214,71]]);
  const cut=(x,y,w,h,b=0)=>{
    const hole=new Gs();
    trace(hole,[[x-w,y],[x-w,y+h-b],[x-w+b,y+h],[x+w-b,y+h],[x+w,y+h-b],[x+w,y]]);
    pcb.holes.push(hole);
  };
  for(let k=0;k<23;k++){
    const x=mid+(k-11)*pitch;
    // The expander option carries an unbroken pad for the SAS ASIC.
    if(withRaid&&(x>-108&&x<-48||x>20&&x<117))continue;
    if(k%2)cut(x,24,3.48,k%4===3?36:28,1.1);
    else{
      cut(x,15,2.99,5,0.49);
      if(k!==4&&k!==16)cut(x,56,4.12,15.4,2.61);
    }
  }
  for(const x of frontBoardHoles){
    const hole=new Gs();hole.absarc(x,79.2,1.86,0,Math.PI*2,false);pcb.holes.push(hole);
  }
  const geo=new vs(pcb,{depth:1.5,bevelEnabled:false,curveSegments:10});
  // One atlas for both faces. Keep the routed edges dark green.
  const {position:p,normal:norm,uv}=geo.attributes;
  for(let k=0;k<p.count;k++){
    const side=norm.getZ(k);
    if(Math.abs(side)<.5)uv.setXY(k,.002,.55);
    else uv.setXY(k,.5+Math.sign(side)*p.getX(k)/428,((side>0?80:0)+p.getY(k)-4)/160);
  }
  const mask=Js(428,160,6,g=>{
    const rect=(x,y,w,h,color)=>{g.fillStyle=color;g.fillRect(x,y,w,h)};
    const txt=(v,x,y,size,max=40,col='#d3dfce')=>{
      g.fillStyle=col;g.font='bold '+size+'px monospace';g.fillText(v,x,y,max);
    };
    rect(0,0,428,160,'#10382f');
    for(const rear of [false,true]){
      g.save();g.translate(214,rear?80:0);
      for(let i=0;i<24;i++){
        const x=(rear?-1:1)*slot(i);
        for(const d of [-1,1]){
          // Surface-mount lands follow the same 28/40 pattern as the spring contacts.
          if(!rear)u2Lands((y,plane,wide)=>{
            if(Math.sign(plane)!==d)return;
            const h=wide?.52:.4,v=84-(38.7+y)-h/2;
            rect(x+d*3.29-.72,v,1.44,h,'#b9b5a1');
            rect(x+d*3.03-.48,v+.055,.96,h-.11,'#dddcd4');
          });
          for(let j=0;j<4;j++){
            g.strokeStyle='#24614b';g.lineWidth=.16;
            g.beginPath();g.moveTo(x+d*(5+j*.32),19);
            g.lineTo(x+d*(5+j*.32),61+j*.6);g.lineTo(x+d*(1+j*.32),65+j*.6);g.stroke();
          }
        }
        for(let j=0;j<8;j++){
          const xx=x-7.4+j*2.08,yy=69+((i+j)%3)*.67;
          for(let row=0;row<3;row++){
            rect(xx,yy+row*2.07,1.61,.79,'#b9baac');
            rect(xx+.33,yy+row*2.07,.92,.79,(j+row)%4?'#1c2526':'#ab9476');
          }
        }
        txt('J'+(i+1),x-2,18.9,1.62);
        txt('R'+(121+3*i),x-7.2,68.56,1.44);
        rect(x-1.25,77.33,2.5,1.06,'#e1d5ad');
        rect(x+2,77.33,1.14,1.06,'#7cb297');
      }
      for(const [i,x] of frontBoardHoles.entries()){
        const width=i===1||i===2?24.8:12.8;
        rect((rear?-x:x)-width/2,1.14,width,7.57,'#d9b861');
      }
      if(!rear){
        txt('SUPER',84,7.7,5.52,22);txt(withRaid?'SAS EXP / NVMe  ·  LAB':'BPN-NVME5-HS219N-S24',111,8.78,4.65,68);
        txt('REV 1.00',142,4.19,1.84);txt('DESIGNED IN USA',76,12.64,1.79);
        rect(-43,4,25.6,6.58,'#e7e9df');
        for(let j=0;j<52;j++)rect(-41.5+j*.43,4.65,.15+(j%3)*.08,2.56,'#2d332e');
        txt('WARRANTY VOID IF REMOVED',-41.3,9.71,1.49,22.1,'#252d2d');
      }else{
        for(let i=0;i<(withRaid?1:12);i++)txt('NVMe '+(2*i)+'/'+(2*i+1),-(mid+(2*i-11)*pitch)-6.6,61.5,1.66,13);
        g.textAlign='center';
        if(withRaid){
          txt('UPLINK A',-(mid-6*pitch),30.6,1.95,16);txt('UPLINK B',-(mid-2*pitch),30.6,1.95,16);
          txt('SAS EXPANDER    /    SATA 02–23',-69,44,3.13,72);
        }else for(let i=0;i<6;i++)txt('SAS '+(4*i)+'–'+(4*i+3),-(mid+(4*i-10)*pitch),30.6,1.79,14.2);
      }
      rect(-213.6,78.81,427.2,.77,'#d6b563');
      g.restore();
    }
  },.19,.58);
  sl(n,geo,mask,0,0,244.3);
  // The same physical receptacle accepts both 68-contact and 22-contact plugs.
  for(let i=0;i<24;i++)u2Socket(n,slot(i),resin,gold);
  for(let j=0;j<(withRaid?1:12);j++)nvmeBackplaneSocket(n,mid+(2*j-11)*pitch,resin,gold);
  for(let j=0;j<6;j++){
    if(withRaid&&j!==1&&j!==2)continue;
    const x=j===5?171:mid+(4*j-10)*pitch, y=[64,64,69,64,69,70][j];
    slimSocket(slimFrame(n,[x,y,240],true),4.3);
  }
  if(withRaid){
    // Integrated teaching expander. The two x4 ports are upstream, not
    // eight single-drive sockets. All 22 SATA bays share those uplinks.
    const sink=kt(0x5c6670,.59,.39),ox=-77;
    box(resin,ox,40,243.62,30,30,1.32,.38);
    box(sink,ox,40,242.14,32,32,1.74,.28);
    for(let j=-8;j<=8;j++)box(sink,ox+j*1.86,40,238.25,.83,31.6,6.1,.13);
    for(const d of Li){
      for(const y of [25,55]){
        yt(n,Ce,ox+18*d,y,242.52,1.92,3.41,'z',16);
        yt(n,resin,ox+18*d,y,240.54,1.28,.62,'z',16);
      }
      for(let i=0;i<8;i++)box(qn,ox+19*d,29+i*3,243.74,2.75,1.1,.99,.12);
    }
    for(let i=0;i<3;i++){
      const x=36+i*32;
      box(resin,x,40,243.44,22,12,1.57,.28);
      for(const d of Li)for(let j=0;j<18;j++)box(qn,x-9.35+j*1.1,40+6.51*d,244.01,.42,1.43,.41);
    }
  }
  for(const x of [138,-2]){
    const socket=Xe(n,x,16,235.3);
    socket.rotation.set(0,Math.PI,-Math.PI/2);
    bpSocket(socket);
  }
}

// WEEE §6, items 6.1 and 6.2. The aperture, folded feet and relative screw
// positions follow the photos. Sheet thickness and hidden returns are illustrative.
function frontCarrier(g){
  const metal=kt(0xbac1c5,.59,.35),lip=kt(0xd1d6d8,.54,.34);
  const bosses=[[1.57,0],[2.74,0],[2.74,.42],[2.43,.78],[2.43,2.56],[2.17,2.82],[1.57,2.82],[1.57,0]];
  const barrel=new $r(bosses.map(p=>new it(...p)),24);
  // The two long punched edges carry different holes. Only the lower set
  // lines up with the board. The upper four collars remain on the frame.
  function rail(xList,bottom,top,z){
    const edge=[[-214.9,bottom]],holes=[];
    for(const x of xList){
      edge.push([x-10,bottom],[x-8.6,bottom-1.4],[x-8.6,bottom-7.6],[x-7.2,bottom-9],
        [x+7.2,bottom-9],[x+8.6,bottom-7.6],[x+8.6,bottom-1.4],[x+10,bottom]);
      const y=bottom-4;
      holes.push([x,y,1.65],[x+5.38,y+.6,1.38]);
      sl(g,barrel,Ce,x,y,z-.7).rotation.x=-Math.PI/2;
    }
    edge.push([214.9,bottom],[214.9,top],[-214.9,top]);
    if(xList===frontBoardHoles)for(const x of [-199,-87,19,117,198])holes.push([x,90,1.6]);
    netSheet(g,metal,0,0,z,edge,[],holes,1.4);
  }
  rail(frontBoardHoles,83.2,93.1,243.6);
  rail([-198,-71,71,194],164.1,168,239.4);
  C(g,lip,0,168.7,239,429.8,1.4,10,.23);
  C(g,an,0,167.12,234.65,161.1,1.86,1.3,.25);
  C(g,lip,0,87.36,240.5,430,1.54,12,.31);
  C(g,an,0,86.08,235.18,429.8,1.3,1.36,.23);
  for(const d of Li){
    // Uprights with stopped returns and one tapped chassis seat per side.
    const cheek=[[232.5,3.7],[233.6,2.6],[244.6,2.6],[246,4],[246,166.8],
      [244.4,168.4],[233.6,168.4],[232.5,167.3]];
    netSheet(g,an,d*215.12,0,0,cheek,[],[[238,154.5,1.78],[238,87.4,2.25]],1.36,'x');
    sl(g,barrel,Ce,d*214.44,154.5,238).rotation.z=d*Math.PI/2;
    const fold=[[214.78,86.8],[214.78,168],[199.5,168],[199.5,155.1],[203,155.1],
      [204.6,153.5],[204.6,140],[207.4,137.2],[207.4,112.4],[204.6,109.6],
      [204.6,98.7],[203.1,97.2],[198.6,97.2],[194.5,93.1],[194.5,86.8]];
    netSheet(g,metal,0,0,239.4,fold.map(([x,y])=>[d*x,y]),[],[],1.4);
    C(g,metal,d*211.75,43.2,243.6,6.1,80,1.4);
    C(g,lip,d*214.23,84.86,233.14,1.3,163.9,1.28,.23);
  }
  // The heads face up inside the chassis. Each foot projects towards the tail.
  const base=[[-215.1,235.9]];
  for(const x of frontFeet)base.push([x-11,235.9],[x-8.3,233.2],[x-8.3,224.1],[x-6.8,222.6],
    [x+6.8,222.6],[x+8.3,224.1],[x+8.3,233.2],[x+11,235.9]);
  base.push([215.1,235.9],[215.1,246.1],[-215.1,246.1]);
  netSheet(g,metal,0,2.5,0,base,[],frontFeet.map(x=>[x,229,1.86]),1.4,'y');
  C(g,lip,0,3.59,245.14,429.8,.78,1.81,.24);
  C(g,an,0,5.58,243.6,429.8,4.76,1.4);
  for(const x of [-184,-116,-51,27,91,165,206]){
    C(g,metal,x,4.05,239.15,9.1,1.7,4.54,.36);
    C(g,lip,x,5.14,239.64,6.7,.58,3.57,.25);
  }
}
// WEEE §6.1 shows the carrier after the inlet probe was unplugged. In the
// assembled AS-4125GS-TNRT the twisted lead follows the wall to the outboard
// header (ServerFlow FFyfwFmEtgQ 7:10, 14:11; MNL-2614 p. 15; FAQ 44912).
// The dressing of the service loop and colours are illustrative, not a pinout.
function frontCarrierLead(g){
  C(g,0x114636,-199,156.64,241,13.8,22.2,1.5,.32);
  C(g,In,-199,155.4,242.55,4.7,4.36,1.59,.23);
  for(const d of Li)for(let i=0;i<4;i++)C(g,an,-199+d*2.68,153.8+i,242.14,1.02,.42,.46);
  yt(g,Ce,-199,163.36,242.63,3.47,1.67,'z',20);
  for(const d of Li)C(g,Pe,-199,163.36,243.51,3.6,.62,.1).rotation.z=d*.78;
  C(g,0x314440,-199,148.2,243,12.6,5.7,2.36,.45);
  for(let i=0;i<4;i++)C(g,0x516561,-199+(i-1.5)*2.5,147.8,244.16,1.4,3.9,.37,.17);

  // Keep the large, flexible span separate from the metal rail bounds.
  g=cutGroup(g,'inletLead');
  const [x,y,z]=inletSeat,shoulder=8.4,tail=5.2,n=420;
  const strands=[0x854121,0x174c41,0x17191c,0xd6a535].map(color=>{
    const mesh=sl(g,new Zr(new Qa([new I(),new I(0,1,0)]),n,.37,6,false),kt(color,.08,.55),0,0,0);
    mesh.userData.joint=true;return mesh;
  });
  const start=new I(x,y+shoulder+tail,z),up=new I(0,1,0),side=new I(1,0,0);
  // Both joints drive one housing. A lone plug stroke clears the shroud.
  const plug=joint(g,inletKey,x,y+shoulder,z,update,[0,2.8,0]);
  joint(g,inletRouteKey,0,0,0,update);
  targets.set(inletRouteKey,targets.get(inletKey));
  const head=joints.get(inletKey),route=joints.get(inletRouteKey);
  function update(){
    head.path=.28*(head.pose??head.t)+.72*(route.pose??route.t);
    draw(plug,head.path);
  }
  const resin=0xf1ecdd,slot=[3.75,1.25,-1.25,-3.75];
  // Shoulder rests on the rim. Each pin enters a separate open contact pocket.
  netSheet(plug,resin,0,-3.1,0,[[-1.95,-5.45],[1.95,-5.45],[1.95,5.45],[-1.95,5.45]],
   slot.map(v=>[0,v,1.5,1.56]),[],6.2,'y');
  C(plug,resin,0,2.6,0,5.13,tail,11.85,.2);
  for(const v of slot){
    for(const d of Li)C(plug,0xba9b6d,d*.511,-2.48,v,.18,4.94,1.34);
    C(plug,0x776f5e,-2.58,2,v,.12,1.58,1.42);
    C(plug,0x423e35,0,tail,v,1.6,.08,1.54);
  }
  C(plug,0xddd7c9,-2.83,3.99,0,.59,1.31,9.61,.1);
  head.duration=.54;
  route.duration=1.34;
  let last;
  function draw(node,t){
    if(last===t){node.position.copy(at);return}
    last=t;
    // First clear the entire shroud. Feed the plug down the cable's own
    // guide path rather than interpolating through the DIMMs or fan wall.
    const lift=Ze(t,0,.26),drawn=fi.clamp((t-.28)/.72,0,1);
    // In the RAID layout the 44 harness swings below the deployed
    // service loop. Raise the loose turns, keeping the stowed height.
    const gather=Ze(drawn,.08,.94),cy=fs(withRaid?102:88,129,gather);
    const run=new Qa([start.clone().addScaledVector(up,9.4*lift),
      new I(x,34.3+6.1*lift,z),new I(-210.4,38+3.1*lift,-119),new I(-212.8,35,-103),
      // Climb along the outboard edge of JF1 and cross over TB826
      // below the fan frame's folded returns.
      new I(-213.5,31,-60),new I(-214.45,45,-30),new I(-214.4,52,6),new I(-214.4,54,45),
      new I(-214.4,58,88),new I(-213.5,60,133),new I(-213.1,57,165),new I(-213.1,54,182),new I(-212,51,197),
      new I(-208,55+8*gather,213),new I(-198,cy-6,219),new I(-191,cy+9,223+6*gather),new I(-184,cy+10,224+5*gather)]);
    const line=[],length=run.getLength();
    const steps=Math.max(1,Math.ceil((1-drawn)*94));
    for(let i=0;i<=steps;i++){
      const u=drawn+(1-drawn)*i/steps,p=run.getPointAt(Math.min(1,u));
      // Give the loose housing room above JF1 and below the PCIe harness.
      const open=Ze(drawn*length,4,34)*(1-Ze((u-drawn)*length,8,92));
      // Pass outboard of the centre return and the front NVMe bend.
      // Slimline runs higher here than the RAID configuration allows
      // beneath S6. Leave room for the full width of the white housing.
      const lane=-211-.94*Ze(p.z,86,135)+2.19*Ze(p.z,182,209);
      const height=withRaid?45+13*Ze(p.z,-103,-62):
        45+17*Ze(p.z,-109,-78)+4*Ze(p.z,53,100)*(1-Ze(p.z,154,193));
      // Follow the outboard gap below the first bend of the 42 sleeve.
      // The fixed run and the vertical JIPMB1 stroke do not move sideways.
      const bypass=withRaid?Ze(p.z,46,70)*(1-Ze(p.z,98,124)):0;
      p.x+=open*Math.max(0,fs(lane,-212.75,bypass)-p.x);
      p.y+=open*(Math.max(0,height-p.y)-3.75*bypass);
      line.push(p);
      if(drawn===1)break;
    }
    if(line.length===2&&line[0].distanceTo(line[1])<.1)line.pop();
    // Stow the wide housing inside the depth of the bracket. When the
    // frame is on its back, the two feet, not the plug, support its weight.
    line.push(new I(-176,cy+10,224+5*gather),new I(-170,cy+7,224+2*gather),new I(-168,cy,224));
    // Keep the tip pointing down until it clears the overlying S6 braid.
    const dir=line[1].clone().sub(line[0]).normalize().lerp(up,1-Ze(length*drawn,11,29)).normalize();
    if(drawn*length<34){
      const hold=1-Ze(drawn*length,24,34);
      line[1].lerp(line[0].clone().addScaledVector(dir,5.4),hold);
      line[2].y+=hold*Math.max(0,line[1].y+.6-line[2].y);
      line[3].y+=hold*Math.max(0,line[1].y-.7-line[3].y);
    }
    node.quaternion.setFromUnitVectors(up,dir);
    node.position.copy(line[0]).addScaledVector(dir,-tail);
    at.copy(node.position);
    leadAxis.set(0,0,1).applyQuaternion(node.quaternion);
    // Park the slack behind the cross rail. Wind the 80 cm lead into
    // taller loops as the free end comes forward. The three runs have
    // different depths and a constant total length, even on reverse seek.
    const end=[new I(-172,cy-8,232),new I(-191,cy-9,232),
      new I(-198,cy+5-12*gather,232),new I(-199,110+20*gather,238),new I(-199,137,243),new I(-199,145.7,243)];
    const span=ps=>ps.reduce((d,v,i)=>i?d+v.distanceTo(ps[i-1]):0,0);
    const need=800-span(line)-span([new I(-168,cy,232),...end]);
    const h=5.5+17*gather,w=need/6-Math.PI*h,loop=[];
    // Half a circle, a straight, and two quarter arcs form a racetrack.
    // The line enters and leaves at the left tangent (downward).
    for(let turn=0;turn<3;turn++){
      for(let i=0;i<=32;i++){
        if(turn&&i===0)continue;
        const a=i*Math.PI/16;
        const add=u=>loop.push(new I(-168+u+h*(1-Math.cos(a)),cy-h*Math.sin(a),224+(turn+i/32)*8/3));
        if(i<=8||i>24)add(0);
        if(i>=8&&i<=24)add(w);
        if(i===24)add(0);
      }
    }
    line.pop();
    const curve=new Qa([...line,...loop,...end]);
    curve.arcLengthDivisions=680;
    const path=curve.getSpacedPoints(n),U=new I(0,0,1).applyQuaternion(node.quaternion),V=new I(),T=new I();
    const wire=strands.map(()=>[]),B=new I(),A=new I(),offset=[.69,0,0,-.69],depth=[0,.69,-.69,0];
    let roll=0;
    for(let k=0;k<=n;k++){
      T.subVectors(path[Math.min(n,k+1)],path[Math.max(k-1,0)]).normalize();
      V.crossVectors(T,U).normalize();U.crossVectors(V,T);
      const wrap=Ze(k,0,3)*(1-Ze(k,n-9,n-2)),angle=Math.max(0,Math.min(n-18,k)-9)*.61;
      A.copy(U).multiplyScalar(Math.cos(angle)).addScaledVector(V,Math.sin(angle));
      B.crossVectors(T,A);
      if(k>=n-18){
        // Ease out of the helix once. Unwrap before blending so the
        // last few rings cannot jump a turn at the atan2 branch cut.
        const angle=Math.atan2(B.x,A.x);
        roll=angle+2*Math.PI*Math.round((roll-angle)/(2*Math.PI));
        const correction=roll*Ze(k,n-18,n-9);
        A.multiplyScalar(Math.cos(correction)).addScaledVector(B,Math.sin(correction));
        B.crossVectors(T,A);
      }
      for(let j=0;j<4;j++){
        const p=path[k].clone().addScaledVector(A,wrap*offset[j]).addScaledVector(B,wrap*depth[j]);
        if(wrap<1)p.addScaledVector(k===0?leadAxis:k<n/2?A:side,slot[j]*(1-wrap));
        wire[j].push(p);
      }
    }
    for(let j=0;j<4;j++)writeStrand(strands[j],wire[j],.37,6);
  }
  const at=new I(),leadAxis=new I();
  joints.get(inletKey).apply();
}

// Use one recessed head and three shank lengths across the removable front
// parts. Each screw turns about its local outward axis before withdrawal.
function frontFasteners(parts){
  const head=new Zs(),cross=new Gs();
  head.absarc(0,0,2.53,0,2*Math.PI,false);
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2,c=Math.cos(a),s=Math.sin(a);
    for(const [x,y] of [[1.92,-.42],[1.92,.42],[.87,.42],[.62,.62],[.42,.87]])
      cross[!i&&x===1.92&&y<0?'moveTo':'lineTo'](x*c-y*s,x*s+y*c);
  }
  cross.closePath();head.holes.push(cross);
  const crown=new vs(head,{depth:.83,bevelEnabled:false,curveSegments:10});
  const rim=new $r([[0,0],[3.15,0],[3.31,.12],[3.31,.39],[3.18,.51],[3.02,.51],
    [2.98,1.07],[2.8,1.39],[2.53,1.62],[2.53,.79],[0,.79]].map(p=>new it(...p)),28);
  const thread=new $r([[1.26,-.14],[1.52,0],[1.26,.14]].map(p=>new it(...p)),16);
  for(const [id,seats] of Object.entries(frontMounts)){
    const root=parts.get(id);
    for(const [i,[x,y,z,axis]] of seats.entries()){
      const key=frontBoltKey(id,i),sign=axis==='x'?Math.sign(x):1;
      const screw=joint(root,key,x,y,z,(node,t)=>{
        const turns=Math.min(1,t/.7);
        node.rotation[axis]=sign*(.27+i*.59+6*Math.PI*turns);
        node.position[axis]+=sign*(1.62*turns+10.4*Ze(t,.7,1));
        node.visible=t<.997;
      });
      joints.get(key).duration=.7;
      target(root,key,x,y,z);
      const body=Xe(screw),len=axis==='x'?6.5:axis==='y'?3.1:5.52;
      if(axis==='x')body.rotation.z=-sign*Math.PI/2;
      if(axis==='z')body.rotation.x=Math.PI/2;
      sl(body,rim,an,0,0,0);
      sl(body,crown,Ln,0,.79,0).rotation.x=-Math.PI/2;
      yt(body,Pe,0,.79,0,2.1,.04,'y',24);
      yt(body,Ce,0,-len/2,0,1.28,len,'y',20);
      for(let h=.38;h<len-.12;h+=.54)sl(body,thread,an,0,-h,0);
    }
  }
}
