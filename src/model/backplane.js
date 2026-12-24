// BPN-NVME5-HS219N-S24, AS-4125GS-TNRT disassembly pp.13–14,
// and board drawings in MNL-2598 figs. 3-18/19. SFF-8639 receptacles accept either drive type.
function driveBackplane(n){
  const box=(...v)=>C(n,...v), resin=kt(0x22272c,.09,.6), gold=kt(0xcfa757,.59,.32);
  const pitch=Da, mid=-2.94, slot=i=>(i-11.5)*pitch+mid;
  const screws=[-195.2,-70.2,70.2,191.8];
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
    if(k%2)cut(x,24,3.48,k%4===3?36:28,1.1);
    else{
      cut(x,15,2.99,5,0.49);
      if(k!==4&&k!==16)cut(x,56,4.12,15.4,2.61);
    }
  }
  const geo=new vs(pcb,{depth:1.5,bevelEnabled:false,curveSegments:1});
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
      if(!rear){
        txt('SUPER',84,7.7,5.52,22);txt('BPN-NVME5-HS219N-S24',111,8.78,4.65,68);
        txt('REV 1.00',142,4.19,1.84);txt('DESIGNED IN USA',76,12.64,1.79);
        rect(-43,4,25.6,6.58,'#e7e9df');
        for(let j=0;j<52;j++)rect(-41.5+j*.43,4.65,.15+(j%3)*.08,2.56,'#2d332e');
        txt('WARRANTY VOID IF REMOVED',-41.3,9.71,1.49,22.1,'#252d2d');
      }else{
        for(let i=0;i<12;i++)txt('NVMe '+(2*i)+'/'+(2*i+1),-(mid+(2*i-11)*pitch)-6.6,61.5,1.66,13);
        g.textAlign='center';
        for(let i=0;i<6;i++)txt('SAS '+(4*i)+'–'+(4*i+3),-(mid+(4*i-10)*pitch),30.6,1.79,14.2);
      }
      rect(-213.6,78.81,427.2,.77,'#d6b563');
      g.restore();
    }
  },.19,.58);
  sl(n,geo,mask,0,0,244.3);
  // Stamped carrier channel, brass grounding lands and four captive heads.
  box(Re,0,83.86,243.4,430,1.4,5.2);
  box(qn,0,3.22,243.1,430,1.45,5.4);
  for(const d of Li)box(Ke,d*214.7,43.4,243.5,1.35,82,5.6);
  for(const x of screws){
    box(Re,x,79.25,243.6,13.2,8,1.4);
    box(gold,x,79.2,245.88,13.9,7.6,.2);
    yt(n,Ke,x,79.2,246.32,3.48,.75,'z',12);
    yt(n,qn,x,79.2,246.95,2.85,.79,'z',12);
    for(const d of Li)box(Xn,x,79.2,247.41,3.65,.63,.15).rotation.z=.79*d;
  }
  // The same physical receptacle accepts both 68-contact and 22-contact plugs.
  for(let i=0;i<24;i++)u2Socket(n,slot(i),resin,gold);
  // Rear connectors. Leave the physical socket in place when a lead is hidden.
  const ports=(x,y,w,h,depth,metal)=>{
    const front=244.3-depth,z=244.3-depth/2;
    box(Xn,x,y,244.23,w,h,.13);
    for(const d of Li){
      box(resin,x+d*(w/2-.48),y,z,.96,h,depth);
      box(resin,x,y+d*(h/2-.49),z,w-1.86,.98,depth);
      if(metal){
        box(Re,x+d*(w/2-.38),y,front+.78,.8,h-1.8,1.59);
        box(qn,x,y+d*(h/2-.52),front+.48,w-1,.83,1.03);
      }
    }
    if(metal){
      box(resin,x,y,z+.51,1.97,h-3.54,depth-1.01);
      box(gold,x,y,front+.94,1.21,h-4.26,.22);
      box(Ke,x,y+1.62,front+.86,2.03,.79,.55);
    }
  };
  for(let j=0;j<12;j++)ports(mid+(2*j-11)*pitch,38.2,8.22,26.9,10.2,true);
  for(let j=0;j<6;j++){
    const x=j===5?171:mid+(4*j-10)*pitch, y=[64,64,69,64,69,70][j];
    slimSocket(slimFrame(n,[x,y,240],true),4.3);
  }
  for(const x of [138,-2]){
    const socket=Xe(n,x,16,235.3);
    socket.rotation.set(0,Math.PI,-Math.PI/2);
    bpSocket(socket);
  }
}
