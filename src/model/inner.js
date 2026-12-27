// A bowed return spring with a fixed length. The eye stays on the rivet and
// the free end follows the lever pin. Solve the circular arc from its chord.
function slideLeaf(parent,material,x,y,z,length,width,thickness,bow) {
  const geometry=new Ni(thickness,width,length,1,1,22);
  const p=geometry.attributes.position,rest=p.clone();
  // Keep the undeformed coordinates on this mesh, outside static batching.
  geometry.setAttribute('rest',rest);
  const leaf=sl(parent,geometry,material,x,y,z);
  let lastY,lastZ;
  function flex(endY,endZ) {
    if(lastY===endY&&lastZ===endZ)return;
    lastY=endY;lastZ=endZ;
    const dy=endY-y,dz=endZ-z,chord=Math.hypot(dy,dz);
    let low=0,high=Math.PI;
    for(let i=0;i<18;i++){
      const a=(low+high)/2;
      if(length*Math.sin(a)>chord*a)low=a;else high=a;
    }
    const radius=length/(2*high),sag=Math.cos(high);
    for(let i=0;i<p.count;i++){
      const a=rest.getZ(i)/radius,h=rest.getY(i);
      const u=chord/2+(radius+bow*h)*Math.sin(a);
      const v=(bow*radius+h)*Math.cos(a)-bow*radius*sag;
      p.setXYZ(i,rest.getX(i),(u*dy+v*dz)/chord,(u*dz-v*dy)/chord);
    }
    p.needsUpdate=true;
    geometry.computeVertexNormals();
    geometry.computeBoundingBox();geometry.computeBoundingSphere();
  }
  return {leaf,flex};
}

// AS-4125GS-TNRT included 4U kit MCP-290-00057-0N. Figs. 2-1, 2-2, 2-5 in MNL-2614.
// Distances are illustrative, in mm. The server front is +Z. L/R are read from the front.
function buildInnerSlides(parent) {
  const sides = [-1,1], bySide = {}, tau = Math.PI*2;
  const stations = [333,183,59,-88,-151,-253], holes = [225,41], faces = [221.4,220.95];
  const travel = 8, offset = 52, height = 89, hingeZ = -51, hingeY = -9, throwAngle = .125;
  const zinc = kt(0xc8d1d8,.59,.34), edge = kt(0xe3e7e9,.59,.34), satin = kt(0x9faebc,.59,.34);
  const shadow = kt(0x51606f,.59,.34), inset = kt(0x242d35,.59,.34), spring = kt(0x8798ab,.59,.34);
  const cap = kt(0x272c33,.12,.56), dark = kt(0x141b22,.12,.56);
  const moving = (p,x,y,z) => {const n = Xe(p,x,y,z); n.userData.joint = true; return n};
  const turn = (p,d,mat,x,y,z,profile,steps=24) =>
    sl(p,new $r(profile.map(v => new it(...v)),steps),mat,d*x,y,z).rotation.z = -d*Math.PI/2;
  const ring = (p,d,mat,x,y,z,r,inside,t) =>
    turn(p,d,mat,x,y,z,[[r-.14,0],[r,.1],[r,t-.11],[r-.14,t],[inside,t],[inside,0],[r-.14,0]],20);
  const outline = (path,pts) => {
    for (let i=0;i<pts.length;i++) i ? path.lineTo(...pts[i]) : path.moveTo(...pts[i]);
    path.closePath(); return path;
  };
  function rounded(s,u,v,w,h,b) {
    const l=u-w/2,r=u+w/2,a=v-h/2,t=v+h/2,q=new Gs();
    q.moveTo(l+b,a); q.lineTo(r-b,a); q.quadraticCurveTo(r,a,r,a+b);
    q.lineTo(r,t-b); q.quadraticCurveTo(r,t,r-b,t); q.lineTo(l+b,t);
    q.quadraticCurveTo(l,t,l,t-b); q.lineTo(l,a+b); q.quadraticCurveTo(l,a,l+b,a);
    q.closePath(); s.holes.push(q);
  }
  function bore(s,u,v,r) {
    const q = new Gs(); q.absarc(u,v,r,0,tau,false); s.holes.push(q);
  }
  // A single punched strip, including the two unused windows near its rear.
  const web = outline(new Zs(),[[-316,-15.36],[-314.72,-16.64],[344.6,-16.64],[344.6,16.64],
    [-314.72,16.64],[-316,15.36]]);
  for (const z of [...stations,-228]) for (const k of sides) rounded(web,z+4.4,k*11.5,10.8,8.5,.78);
  for (const z of [319.8,41,-57,-91,-251.4,-271.8,225]) bore(web,z,0,holes.includes(z)?4.54:4.18);
  for (const [z,y,w,h] of [[311.4,0,2.7,2.7],[61,0,6.4,3.55],[2,6.38,14.2,4.1],
       [-177.4,5.85,10.7,4.25],[234.6,0,5.7,6.3],[333.4,0,8.68,8.8]]) rounded(web,z,y,w,h,1.05);
  const webGeo = new vs(web,{depth:1.46,bevelEnabled:false,curveSegments:12});
  const coords=webGeo.attributes.position, uv=webGeo.attributes.uv;
  for (let j=0;j<coords.count;j++) uv.setXY(j,(coords.getX(j)+316)/660.6,(coords.getY(j)+16.64)/33.28);
  const finish=Js(660.6,33.28,5,(ctx)=>{
    const g=ctx.createLinearGradient(0,2,657,29);
    for(const [p,c] of [[0,'#b4bfc8'],[.18,'#cdd4db'],[.42,'#b7c4ce'],[.7,'#d5dce1'],[1,'#bac5ce']])g.addColorStop(p,c);
    ctx.fillStyle=g;ctx.fillRect(0,0,661,34);
    for(let i=1;i<1320;i++){
      ctx.fillStyle=i%2?'#2738450b':'#ffffff1a';
      ctx.fillRect((i*187.373)%693-30,(i*12.59)%33.28,2+(i*17.39)%33,.09+(i%4)*.043);
    }
    // The dark sheared edge and the bright burnished lip follow the real cut paths.
    const roll=ctx.createLinearGradient(0,0,0,33.28);
    for(const [v,c] of [[0,'#1b2d3c8c'],[.037,'#43526340'],[.13,'#23364600'],[.87,'#23364600'],[.97,'#43526335'],[1,'#243747a1']])
      roll.addColorStop(v,c);
    ctx.fillStyle=roll;ctx.fillRect(0,0,661,33.28);
    for(const hole of web.holes){
      const points=hole.getPoints(8);ctx.beginPath();
      points.forEach(({x,y},j)=>j?ctx.lineTo(x+316,16.64-y):ctx.moveTo(x+316,16.64-y));ctx.closePath();
      ctx.save();ctx.translate(0,.32);ctx.lineWidth=.94;ctx.strokeStyle='#ffffffac';ctx.stroke();ctx.restore();
      ctx.strokeStyle='#405369ce';ctx.lineWidth=.69;ctx.stroke();
    }
  },.59,.34);
  // Handed label from the 4U rail. Keep both pictograms upright when viewed from the outside.
  function decal(d) {
    const panel = Ks(88,33,9,g=>{
      const ink='#181d22', gold='#f4ca27', white='#f7f6ea', red='#bd2427';
      function path(points,fill,stroke=ink,w=.45) {
        g.beginPath();for(let j=0;j<points.length;j++)j?g.lineTo(...points[j]):g.moveTo(...points[j]);
        if(fill){g.closePath();g.fillStyle=fill;g.fill()}
        if(stroke){g.lineWidth=w;g.strokeStyle=stroke;g.stroke()}
      }
      function rect(x,y,w,h,r,fill){
        g.beginPath();g.roundRect(x,y,w,h,r);g.fillStyle=fill;g.fill();
      }
      function word(text,x,y,w,font){
        g.fillStyle=ink;g.font=font+' Arial,sans-serif';g.textAlign='center';g.fillText(text,x,y,w);
      }
      g.lineJoin='round';g.lineCap='round';
      rect(.08,.08,87.84,32.84,1.9,ink);
      const a=d>0?1:48.5,b=d>0?40:10.5;
      rect(a,1,38.5,31,1.34,gold);rect(b,1,37.5,31,1.34,gold);
      rect(d>0?78:1,1,9,31,1.34,gold);
      word(d>0?'R':'L',d>0?82.5:5.5,19.4,7.8,'bold 9px');
      g.save();g.translate(a,0);
      path([[2.1,14.6],[9.2,2.7],[16.3,14.6]],red,ink,.75);
      word('!',9.2,13,4.4,'bold 8.2px');
      path([[18,7.7],[28,4],[35,7.7],[25,11.6]],white);
      path([[18,7.7],[25,11.6],[25,14.3],[18,10.4]],'#99a0a5');
      path([[25,11.6],[35,7.7],[35,10.4],[25,14.3]],white);
      for(const k of [-1,1]){
        const x=26.6+8.6*k;
        g.beginPath();g.arc(x,4.4,1.65,0,tau);g.fillStyle=white;g.fill();g.stroke();
        path([[x-1.55,15.6],[x-1.55,8.8],[x-2,7.3],[x-1.1,6.3],[x+.97,6.3],
          [x+1.47,7.35],[x+1.47,15.6]],white);
        path([[x,8.4],[x-k*1.2,10.2],[x-k*3.3,10.3]],null,ink,.75);
      }
      word('CAUTION!',19.25,21.45,35,'bold 5.65px');
      word('Heavy chassis. Use a lift',19.25,25.75,35,'bold 2.73px');
      word('and adequate assistance.',19.25,29.35,35,'bold 2.73px');
      g.restore();
      g.save();g.translate(b,0);
      if(d<0){g.translate(37.5,0);g.scale(-1,1)}
      path([[1.7,14.2],[30.5,2.2],[35.5,4.5],[6.8,16.6]],white);
      path([[6.8,16.6],[35.5,4.5],[35.5,7.1],[6.8,19.4]],'#b3b8c1');
      path([[1.7,14.2],[6.8,16.6],[6.8,19.4],[1.7,16.95]],'#d2d6d8');
      path([[8.8,16.98],[32.2,7.12]],null,ink,.36);
      path([[10.6,16.18],[16.5,13.42],[21.6,11.67],[22.8,12.41],[14.9,15.72]],ink);
      path([[16.2,5.4],[16.2,10.18],[14.54,10.18],[17.6,13.3],[20.68,10.18],[19,10.18],[19,5.4]],red);
      path([[7.25,21.63],[11.89,18.15],[11.89,19.04],[19.64,15.59],[19.64,16.98],[11.89,20.52],[11.89,21.37]],red);
      g.restore();
      word('PRESS   DOWN',b+18.75,25.25,34,'bold 3.8px');
      word('then slide forward',b+18.75,29.6,33,'bold 3.05px');
    });
    panel.alphaTest=.55;
    return panel;
  }
  // 4 mm is the entire length of the countersunk screw, including the head.
  const headShape=new Zs();headShape.absarc(0,0,2.84,0,tau,false);
  const slot=[],w=.47;
  for(let j=0;j<4;j++)for(const [u,v] of [[2.42,-w],[2.42,w],[.94,w],[.64,.64],[w,.94]]){
    const c=Math.cos(j*Math.PI/2),s=Math.sin(j*Math.PI/2);slot.push([u*c-v*s,u*s+v*c]);
  }
  headShape.holes.push(outline(new Gs(),slot));
  const driveGeo=new vs(headShape,{depth:.77,curveSegments:12,bevelEnabled:false});
  // A three-turn helical crest, clockwise when the head advances into the chassis.
  const threadGeo = (()=>{
    const pos=[],indices=[],n=60;
    for(let i=0;i<=n;i++){
      const a=i*tau/22,h=-3.87+.7*i/22;
      for(const [r,k] of [[1.64,-.12],[1.96,0],[1.64,.12]])pos.push(r*Math.cos(a),h+k,-r*Math.sin(a));
      if(i<n)for(let k=0;k<2;k++){
        const j=i*3+k; indices.push(j,j+3,j+1,j+3,j+4,j+1);
      }
    }
    const m=new Ye();m.setAttribute('position',new he(pos,3));m.setIndex(indices);m.computeVertexNormals();return m;
  })();
  function screw(group,d,x,z) {
    const pivot=moving(group,d*x,0,z),body=Xe(pivot);
    body.rotation.z=-d*Math.PI/2;
    const section=[[0,-4],[1.48,-4],[1.66,-3.83],[1.66,-1.98],[1.96,-1.81],[3.9,-.16],
      [3.9,-.06],[3.78,0],[2.84,0],[2.84,-.78],[0,-.78]];
    sl(body,new $r(section.map(p=>new it(...p)),24),zinc,0,0,0);
    sl(body,threadGeo,satin,0,0,0);
    sl(body,driveGeo,edge,0,-.77,0).rotation.x=-Math.PI/2;
    yt(body,inset,0,-.8,0,2.72,.06,'y',20);
    return pivot;
  }
  for(const d of sides) {
    const base=moving(parent,0,height,0), rail=moving(base,0,0,0);
    base.name=d>0?'inner-slide-R':'inner-slide-L'; rail.name=base.name+'/runner';
    const fixed=Xe(base);
    // A pierced, lanced hook. Its rearward lip enters the opening first.
    // The rail then slides +Z, trapping the web under the overhanging lip.
    for(const z of stations)for(const k of sides){
      const y=k*11.5;
      const bend=[[218.5,.46],[220.74,.46],[221.12,.38],[221.51,.12],[221.75,-.25],
        [221.84,-.68],[221.84,-2],[220.82,-2],[220.82,-.91],[220.7,-.67],[220.5,-.55],[218.5,-.55]];
      netSheet(fixed,satin,0,y,z,bend.map(([x,u])=>[d*x,u]),[],[],7.24,'y');
      netSheet(fixed,zinc,d*221.33,y,z,[[-2,-3.62],[-5.74,-3.62],[-6.45,-3.18],
        [-7.2,-2.19],[-7.2,2.19],[-6.45,3.18],[-5.74,3.62],[-2,3.62]],[],[],1.02,'x');
      C(fixed,edge,d*221.86,y,z-1.18,.055,6.9,.48);
    }
    for(const z of holes)turn(fixed,d,shadow,216.72,0,z,[[2.1,0],[2.1,1.77],[1.99,1.77],[1.99,0],[2.1,0]]);
    sl(rail,webGeo,finish,d*219.75+.73,0,0).rotation.y=-Math.PI/2;
    // Roll formed races. Open ends and two return bends remain visible in section.
    for(const k of sides) {
      const fold=[[219.02,16.64],[219.13,17.38],[219.46,17.94],[219.93,18.47],[220.48,18.8],
        [221.06,18.97],[221.64,19],[222.14,18.92],[222.74,18.63],[222.43,17.51],
        [221.89,17.68],[221.44,17.69],[220.98,17.58],[220.65,17.32],[220.48,16.96],[220.48,16.64]];
      netSheet(rail,zinc,0,0,15.1,fold.map(([x,y])=>[d*x,k*y]),[],[],659);
      C(rail,satin,d*222.52,k*18.02,15.1,.21,.98,658.9).rotation.z=-d*k*.26;
      C(rail,edge,d*220.53,k*16.58,15.1,.08,.16,658.9);
      for(const z of [...stations,-228]){
        ring(rail,d,satin,220.48,k*11.5,z-3.65,1.47,.82,.26);
        yt(rail,shadow,d*220.53,k*11.5,z-3.65,.82,.1,'x',12);
      }
    }
    // End bumper, stop tongue and embossed orientation mark.
    C(rail,cap,d*220.83,0,346.25,3.5,37.92,3.5,.62);
    C(rail,dark,d*222.585,0,346,.14,31.8,1.58,.065);
    for(const k of sides)C(rail,shadow,d*222.59,k*15.62,346,.16,1.28,1.34);
    for(const [z,y,wid,h] of [[333.4,0,8.68,8.8],[2,6.38,14.2,4.1],[-177.4,5.85,10.7,4.25]]){
      const lip=[[219.02,-.5],[220.48,-.5],[221.91,-.31],[221.91,.32],[221.55,.47],[220.87,.47],[220.87,-.24],[219.02,-.4]];
      netSheet(rail,zinc,0,y,z,lip.map(([x,u])=>[d*x,wid*u]),[],[],h-.78,'y');
    }
    const mark=Ks(52,7,12,g=>{
      g.textAlign='center';g.textBaseline='middle';g.font='bold 5.38px Arial,sans-serif';
      for(const [off,c] of [[.32,'#f3f6f9'],[0,'#526372']]){
        g.fillStyle=c;g.fillText(d>0?'←  FRONT     R':'L     FRONT  →',26,3.5+off,51);
      }
    });
    mark.alphaTest=.32;
    Wr(rail,mark,d*220.55,0,270.5,52,7).rotation.y=d*Math.PI/2;
    Wr(rail,decal(d),d*220.545,0,118,88,33).rotation.y=d*Math.PI/2;
    // Front retainer with two pressed reinforcing beads. Leave the hook windows free.
    const retainer=moving(rail,0,0,0);
    retainer.name=base.name+'/retainer';
    const plate=outline(new Zs(),[[186,-6.18],[193,-6.18],[193,-10.92],[230.05,-10.92],[231.6,-9.3],
      [231.6,9.3],[230.05,10.92],[193,10.92],[193,6.18],[186,6.18]]);
    bore(plate,225,0,4.54);
    sl(retainer,new vs(plate,{depth:.86,bevelEnabled:false,curveSegments:6}),satin,d*220.91+.43,0,0).rotation.y=-Math.PI/2;
    C(retainer,spring,d*220.93,0,233.1,.86,5.32,3.02,.36);
    for(const k of sides){
      C(retainer,shadow,d*221.35,k*7.34,205.78,.12,1.83,23.18,.055);
      C(retainer,zinc,d*221.62,k*7.34,205.78,.54,1.46,22.92,.26);
      ring(retainer,d,shadow,221.34,k*7.09,224.1,2.31,1.46,.35);
      yt(retainer,zinc,d*221.62,k*7.09,224.1,1.47,.53,'x',14);
    }
    // Recesses match the head at both sheet thicknesses.
    const bolts = holes.map((z,j)=>{
      const x=faces[j],h=x-219.02;
      // A formed seat supports the runner on the sidewall under clamping load.
      turn(rail,d,satin,218.51,0,z,[[4.19,0],[4.76,.14],[5.27,.51],[2.12,.51],[2.12,0],[4.19,0]]);
      turn(rail,d,satin,x,0,z,[[4.54,-h],[4.54,-.13],[4.42,-.04],[4.08,-.04],
        [2.12,-1.85],[2.12,-h],[4.54,-h]]);
      const bolt=screw(rail,d,x,z);bolt.userData.control=slideKey(d,'bolt'+(j+1));return bolt;
    });
    // Downward actuation on both sides. The pin stays fixed in the runner.
    const lever=moving(rail,0,hingeY,hingeZ);
    lever.name=base.name+'/release';
    const blade=[[-19.6,-4.64],[-19.6,1.45],[-18.9,2.8],[-16.55,4.12],[9,5.91],
      [27.2,6.56],[27.2,9.61],[42.24,9.61],[42.24,11.1],[44.4,11.53],[68.5,10.43],
      [75.06,9.84],[75.93,9.25],[75.93,7.6],[75.37,7.04],[69.88,6.51],[37.2,3.1],
      [37.2,6.28],[34.88,6.28],[34.88,2.51],[11.38,-2.95],[-10.36,-5.42],[-10.36,-4.64]];
    netSheet(lever,spring,d*221.61,0,0,blade,[],[[0,0,3.08],[-15.1,.07,1.05],[48.4,7.34,1.03],[59.6,8.29,1.01]],.94,'x');
    const landing=[[49.4,5.2],[66.16,6.94],[68.02,7.64],[68.02,9.47],[66.86,10.14],[49.4,10.65],
      [49.4,9.47],[59.6,9.47],[60.96,9.05],[60.96,7.38],[59.6,6.89],[49.4,6.19]];
    netSheet(lever,zinc,d*222.27,0,0,landing,[],[],.38,'x');
    for(const [u,v] of [[-15.1,.07],[48.4,7.34],[59.6,8.29]])ring(lever,d,zinc,222.08,v,u,1.52,1.03,.29);
    yt(rail,satin,d*221.29,hingeY,hingeZ,3,1.62,'x',22);
    ring(rail,d,zinc,222.1,hingeY,hingeZ,4.15,2.58,.55);
    yt(rail,shadow,d*222.27,hingeY,hingeZ,2.6,.33,'x',22);
    yt(rail,zinc,d*222.35,hingeY,hingeZ,1.4,.43,'x',18);
    // The two raised shoulders straddle the middle-rail strike at full draw.
    // Both shoulders clear its underside when the front of the lever drops.
    const lug=[[11.5,1.8],[12.4,4.8],[17.9,8.1],[20.3,8.1],[20.3,2.6],
      [27.5,3.7],[27.5,9.35],[30.5,9.35],[36.8,5.1],[36.8,3.35]];
    netSheet(lever,satin,d*222.39,0,0,lug,[],[],.64,'x');
    for(const [u,v] of [[19.96,6.5],[27.82,7.2]])
      C(lever,edge,d*222.73,v,u,.07,2.8,.56);
    const {leaf:returnSpring,flex}=slideLeaf(rail,shadow,d*220.82,-12.1,-61.5,51.9,.84,.52,-1);
    returnSpring.name=base.name+'/return-spring';
    yt(rail,zinc,d*220.97,-12.1,-61.5,1.22,.95,'x',14);
    yt(lever,zinc,d*221.13,3.67,40.5,.71,.98,'x',14);
    bySide[d]={base,rail,lever,bolts,retainer,spring:returnSpring,flex};
    Fo(base);
  }
  function pose(side,align,slide,bolt1,bolt2,release) {
    const {rail,lever,bolts,flex}=bySide[side];
    const unit=t=>Math.min(1,Math.max(0,t||0));
    rail.position.set(side*offset*(1-unit(align)),0,travel*(unit(slide)-1));
    lever.rotation.x=throwAngle*unit(release);
    const a=lever.rotation.x,c=Math.cos(a),s=Math.sin(a);
    flex(hingeY+3.67*c-40.5*s,hingeZ+3.67*s+40.5*c);
    for(let j=0;j<2;j++){
      const t=unit(j?bolt2:bolt1), b=bolts[j];
      b.visible=t>0;
      // Present the screw along its axis, then engage a 0.7 mm pitch thread.
      const u=Math.max(0,(t-.44)/.56), depth=j?1.55:1.1;
      b.position.x=side*(faces[j]+13*Math.max(0,1-t/.44)+depth*(1-u));
      b.rotation.x=side*(.28-(depth/.7)*tau*u);
    }
  }
  pose.nodes=bySide;
  pose.points=side=>{
    const {rail,lever,bolts}=bySide[side], dx=rail.position.x, dz=rail.position.z;
    const point=(x,y,z)=>[side*x+dx,height+y,z+dz];
    const screwPoint=j=>point(bolts[j].visible?Math.abs(bolts[j].position.x):faces[j],0,holes[j]);
    const a=lever.rotation.x,c=Math.cos(a),s=Math.sin(a);
    return {
      align:point(220.54,11.5,63.4),slide:point(221.89,7.34,205.78),center:point(220.54,0,16),
      front:point(222.58,0,348),rear:point(220.48,0,-316),engraving:point(220.56,0,270.5),
      bolt1:screwPoint(0),bolt2:screwPoint(1),pivot:point(222.65,hingeY,hingeZ),
      release:point(222.46,hingeY+8.4*c-61*s,hingeZ+8.4*s+61*c),
      hooks:stations.flatMap(z=>sides.map(k=>[side*221.84,height+k*11.5,z-3.6]))
    };
  };
  for(const d of sides)pose(d,0,0,0,0,0);
  return pose;
}
