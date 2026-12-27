// AS-4125GS-TNRT • supplied 4U slides MCP-290-00057-0N • MNL-2614 figs. 2-3/4.
// Millimetres. The post faces, not the outside of the cabinet, define depth.
// Dimensions of the formed parts and the service stroke are illustrative.
function buildOuterSlides(parent) {
  const D=[-1,1], parts={}, height=89, holeX=232.55, pitch=22.225, lift=3.7;
  const frontFace=350,rearFace=-420,step=96.9,stroke=370, pivot=-263;
  const steel=kt(0xbac7d2,.59,.34),satin=kt(0x94a7b8,.59,.34),silver=kt(0xd9e1e7,.59,.34);
  const cool=kt(0x74879a,.59,.34),edge=kt(0xe7edf0,.59,.34),shade=kt(0x495968,.59,.34);
  const dark=kt(0x252d36,.14,.54),poly=kt(0x11171c,.14,.54),pad=kt(0xf1c13a,.14,.54);
  const moving=(p,name,x=0,y=0,z=0)=>{
    const g=Xe(p,x,y,z);g.name=name;g.userData.joint=true;return g;
  };
  const outline=(q,loop)=>{
    loop.forEach((v,i)=>i?q.lineTo(...v):q.moveTo(...v));q.closePath();return q;
  };
  const rounded=(q,u,v,w,h,b)=>{
    const l=u-w/2,r=u+w/2,a=v-h/2,t=v+h/2;
    q.moveTo(l+b,a);q.lineTo(r-b,a);q.quadraticCurveTo(r,a,r,a+b);
    q.lineTo(r,t-b);q.quadraticCurveTo(r,t,r-b,t);q.lineTo(l+b,t);
    q.quadraticCurveTo(l,t,l,t-b);q.lineTo(l,a+b);q.quadraticCurveTo(l,a,l+b,a);q.closePath();
    return q;
  };
  // Slotted sheet in the YZ plane. Mount every plate by its midplane.
  function web(g,m,x,z,loop,depth,holes=[],circles=[]) {
    const shape=outline(new Zs(),loop);
    for(const h of holes)shape.holes.push(rounded(new Gs(),...h));
    for(const [u,v,r] of circles){
      const q=new Gs();q.absarc(u,v,r,0,2*Math.PI,false);shape.holes.push(q);
    }
    const geo=new vs(shape,{depth,bevelEnabled:false,curveSegments:5});
    const mesh=sl(g,geo,m,x+depth/2,0,z);mesh.rotation.y=-Math.PI/2;return mesh;
  }
  // Zinc finish continues over the two faces of the stamped middle web.
  // Use a single map for both hands and leave the punched edges geometric.
  const zinc=Js(658,42.1,2.5,c=>{
    const g=c.createLinearGradient(0,0,32,47);
    for(const [t,col] of [[0,'#a4b3c1'],[.16,'#c5d0db'],[.37,'#b7c4cf'],
      [.6,'#c1ced7'],[.81,'#b7c6d1'],[1,'#a8b7c4']])g.addColorStop(t,col);
    c.fillStyle=g;c.fillRect(0,0,659,43);
    for(let j=0;j<2100;j++){
      c.fillStyle=j%2?'rgba(39,57,78,.046)':'rgba(243,249,252,.12)';
      c.fillRect((j*197.541)%696-38,(j*12.877)%42.1,4+(j*7.01)%36,.08+(j%5)*.028);
    }
  },.59,.34);
  const applyZinc=mesh=>{
    const a=mesh.geometry.attributes;
    for(let i=0;i<a.position.count;i++)a.uv.setXY(i,(a.position.getX(i)+315)/658,(a.position.getY(i)+21.05)/42.1);
  };
  const turn=(profile,n=16)=>new $r(profile.map(p=>new it(...p)),n);
  const dome=turn([[0,0],[3.38,0],[3.62,.22],[3.62,.47],[3.44,.76],[2.78,1.06],[1.5,1.22],[0,1.25]]);
  const rivet=(p,d,x,y,z,r=1)=>{
    const m=sl(p,dome,silver,d*x,y,z);m.rotation.z=-d*Math.PI/2;m.scale.setScalar(r);
    yt(p,shade,d*(x+1.245*r),y,z,.74*r,.085*r,'x',10);
  };
  const ball=turn([[0,-1],[.5878,-.809],[.951,-.309],[.951,.309],[.5878,.809],[0,1]],8);
  // The two cages move by half the relative travel of the adjoining members.
  function bearings(g,d,inner) {
    const radius=inner?1.39:1.21, x=inner?221.37:222.16, cy=inner?20.51:24.55;
    const n=28,dz=10;
    for (const k of D) {
      const y=k*cy;
      C(g,shade,d*(x+radius*.87),y,12,.44,1.83,280);
      for(const e of D)C(g,cool,d*(x-.42),y+e*.96,12,1.4,.25,280);
      for(let j=0;j<n;j++) {
        const z=12+(j-(n-1)/2)*dz;
        sl(g,ball,edge,d*x,y,z).scale.setScalar(radius);
        C(g,satin,d*(x-.31),y,z+4.9,1.72,1.92,4.3);
      }
    }
  }
  // Silk-screen of the PUSH tab. Arrows and front-view pictograms face
  // the correct way on the two handed front brackets.
  function label(d) {
    const m=Ks(47,47,8,c=>{
      const ink='#2b3540',red='#be322c',white='#f2f3ef';
      c.lineJoin='round';c.lineCap='round';
      const line=(points,fill='',color=ink,width=.42)=>{
        c.beginPath();points.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));
        if(fill){c.closePath();c.fillStyle=fill;c.fill()}
        c.lineWidth=width;c.strokeStyle=color;c.stroke();
      };
      c.fillStyle='#b4dae1';c.fillRect(0,0,47,47);
      c.lineWidth=.41;c.strokeStyle=ink;c.strokeRect(.3,.3,46.4,46.4);
      c.save();
      if(d<0){c.translate(47,0);c.scale(-1,1)}
      line([[20,11],[40,1.6],[44.5,4.3],[24.3,14.2]],white);
      line([[24.3,14.2],[44.5,4.3],[44.5,16.3],[24.3,26.5]],'#a4b1b9');
      line([[20,11],[24.3,14.2],[24.3,26.5],[20,22.7]],white);
      for(const u of [5.3,7,14.8])line([[25.2,u+9.6],[43.8,u+.3]],'',ink,.37);
      for(const u of [12.9,21.2]){
        line([[19.72,u],[22.1,u+1.5],[22.1,u+3.7],[19.72,u+2.2]],ink);
        line([[13,u+1.2],[17.1,u-1],[17.1,u-2.6],[20,u-.8],[17.1,u+3.3],
          [17.1,u+1.8],[13,u+4.05]],red,ink,.31);
      }
      c.restore();
      c.font='bold 3.35px Arial,sans-serif';c.fillStyle=ink;c.textAlign='center';
      c.fillText('PUSH',d>0?7.3:39.7,20.1,10.6);
      for(const a of D){
        c.save();c.translate(23.5,0);c.scale(a,1);
        line([[.6,28.5],[21.7,28.5],[21.7,45.4],[.6,45.4]],white);
        line([[13.9,28.8],[20.5,28.8],[20.5,45.2],[13.9,45.2]],'#70808d');
        for(let j=0;j<4;j++){
          c.fillStyle=ink;c.fillRect(15,29.58+j*4,2.1,2.1);
          c.fillStyle='#cfdee3';c.fillRect(18.4,29.58+j*4,1.2,2.1);
        }
        line([[2,42],[13.55,33.3],[13.55,37.45],[2,45]],'#a5b2bc');
        line([[4,32],[9.6,32],[9.6,30.5],[12.5,33.2],[9.6,35.7],[9.6,34.4],[4,34.4]],red,ink,.34);
        c.restore();
      }
    });
    return m;
  }
  // One hooked post flange. The vertical clearance at insertion is different
  // from the small clearance of the stem resting on the bottom of the hole.
  function shoe(parent,d,end) {
    const name=end>0?'front':'rear';
    const g=moving(parent,name+'-shoe'),stops=moving(g,name+'-anti-lift');
    const face=end>0?frontFace:rearFace;
    const z=t=>face+end*t;
    const plate=[[225.05,-41],[227.05,-43],[238.45,-43],[239.65,-41.8],[239.65,27.35],
      [238.35,28.65],[226.35,28.65],[225.05,27.35]];
    const punched=D.map(k=>[d*holeX,k*pitch-.35,8.55,9.46]);
    const bores=D.map(k=>[d*holeX,k*6.35,2.93]);
    bores.push([d*232.55,-37.9,2.52]);
    netSheet(g,steel,0,0,z(-3.49),plate.map(([x,y])=>[d*x,y]),punched,bores,1.42);
    // The fold behind the face, a hemmed window and two tapered reinforcing ribs.
    const wing=[[-4.2,28.65],[-69.2,28.65],[-71.4,26.45],[-71.4,25.8],
      [-91,25.8],[-93,23.8],[-93,-26.4],[-88,-26.7],[-84,-27.2],[-80.2,-28.8],
      [-76.7,-31.5],[-70.2,-37.84],[-65.7,-40.82],[-60.8,-42.44],[-55.7,-43],[-4.2,-43]];
    web(g,satin,d*230.43,face,wing.map(([u,v])=>[u*end,v]),1.4,
      [[-34*end,-31.65,27.4,7.2,2.25]]);
    // Rolled lower lip follows the change of section on each punched skirt.
    const tail=wing.slice(6);
    for(let j=0;j<tail.length-1;j++){
      const [u,y]=tail[j],[v,h]=tail[j+1],l=Math.hypot(v-u,h-y);
      C(g,steel,d*228.92,(y+h)/2+.55,z((u+v)/2),2.3,1.1,l+.1).rotation.x=-Math.atan2(h-y,end*(v-u));
    }
    C(g,silver,d*228.44,28.05,z(-36.7),3.85,1.2,65);
    C(g,shade,d*232.6,0,z(-36.35),3.02,34.6,64.3);
    // The rear side plate remains accessible after the adjustment slots
    // slide under the cover. Grip it to change the length of the tail.
    C(end>0?g:parent,steel,d*234.6,.67,z(-36.35),1.24,52.6,63.9,.55);
    for(const [u,w] of [[-9.58,10.7],[-64.1,7.9]]){
      C(g,satin,d*235.82,.67,z(u),1.2,51.9,w,.53);
      for(const k of D)rivet(g,d,236.42,14.45*k+.67,z(u),.54);
    }
    C(g,silver,d*236.02,26.08,z(-36.45),1.54,1.34,63.15);
    C(g,silver,d*236.02,-24.75,z(-36.45),1.54,1.34,63.15);
    for(const k of D){
      const y=k*pitch;
      // The folded steel hook takes the load on the lower edge of the hole.
      // The dark plunger fills the space above it, preventing accidental lift.
      const nose=[[-9.21,-.73],[2.35,-.73],[3.66,-1.09],[4.51,-2.11],[4.82,-3.22],
        [4.82,-6.63],[4.46,-7.56],[3.58,-8.07],[.54,-8.07],[.43,-7.8],
        [.43,-4.67],[-9.21,-4.67]];
      netSheet(g,steel,d*holeX,y,face,nose.map(([a,b])=>[a*end,b]),[],[],7.3,'x');
      for(const a of D) {
        const cheek=[[-7.2,-.94],[1.94,-.94],[3.15,-1.65],[3.15,-3.88],
          [2.26,-4.58],[-7.2,-4.58]];
        netSheet(g,silver,d*holeX+a*3.78,y,face,cheek.map(([b,c])=>[b*end,c]),[],[],.34,'x');
      }
      C(g,edge,d*holeX,y-4.51,z(4.84),6.64,3.25,.13,.06);
      C(g,cool,d*holeX,y-6.47,z(4.82),5.77,.42,.12);
      C(g,satin,d*holeX,y-2.87,z(-9.81),8.28,4.19,1.32,.29);
      // A narrow stem slides between the folded wing and the labelled
      // cover. Only the ribbed button face spans the full square opening.
      const button=[[4.48,-.46],[5.02,.08],[5.02,3.19],[4.58,3.78],[4.48,3.78]];
      netSheet(stops,dark,d*holeX,y,face,button.map(([a,b])=>[a*end,b]),[],[],6.54,'x');
      C(stops,poly,d*holeX,y+1.1,z(5.03),5.92,2.67,.26,.11);
      for(const h of [.39,1.2,2.01])C(stops,shade,d*holeX,y+h,z(5.21),5.22,.32,.26,.11);
      C(stops,dark,d*holeX,y+1.66,z(-3.5),2.51,4.18,16.2,.18);
      yt(stops,steel,d*holeX,y+1.66,z(-19.6),.88,16.3,'z',12);
      const sleeve=turn([[1.26,0],[1.26,10.9],[.92,10.9],[.92,0],[1.26,0]]);
      sl(g,sleeve,dark,d*holeX,y+1.66,z(-31.8)).rotation.x=end*Math.PI/2;
      C(g,cool,d*holeX,y+.17,z(-26.35),2.87,.48,10.9);
      C(g,dark,d*233.47,y-1.78,z(-65),2.05,5.32,8.4);
    }
    for(const k of D){
      const ring=turn([[3.88,0],[3.88,1.97],[3.43,2.31],[2.72,2.31],[2.54,2.1],[2.54,0],[3.88,0]],20);
      sl(g,ring,cool,d*holeX,k*6.35,z(-4.2)).rotation.x=-end*Math.PI/2;
    }
    yt(g,shade,d*holeX,-37.9,z(-4.48),3.73,.57,'z');
    yt(g,silver,d*holeX,-37.9,z(-3.66),2.39,1.35,'z');
    yt(g,cool,d*holeX,-37.9,z(-2.93),1.48,.16,'z',6);
    if(end>0)Wr(g,label(d),d*235.27,.55,z(-37.94),45.5,47.7).rotation.y=d*Math.PI/2;
    return {g,stops};
  }
  function outerMembers(fixed,tail,d) {
    // The outer ball race is rolled from both sides of a single heavy strip.
    web(fixed,satin,d*226.88,0,[[-312,-24.7],[344.2,-24.7],[344.2,24.7],[-312,24.7]],1.36,
       [[325.4,0,18.8,17.2,1.35],[294,0,17,10,1.4],[-297.4,0,15.8,11.9,1.6]]);
    for(const k of D) {
      const c=[[226.2,24.7],[226,25.25],[225.5,25.7],[224.9,25.8],[221.2,25.8],
        [220.51,25.59],[220.22,25.1],[220.22,23.44],[219.03,23.44],[219.03,25.1],
        [219.19,25.94],[219.69,26.6],[220.47,27.03],[221.2,27.19],[225.01,27.19],
        [225.94,27.04],[226.81,26.52],[227.35,25.71],[227.56,24.7]];
      netSheet(fixed,steel,0,0,16.1,c.map(([x,y])=>[d*x,k*y]),[],[],656.2);
      C(fixed,edge,d*219.15,k*25.61,16.1,.18,.36,656.1);
      C(fixed,shade,d*225.92,k*23.63,16.1,.49,1.27,655.66);
      C(fixed,steel,d*228.6,k*23.1,45.9,2.08,3.04,580.5);
      // Two hemmed edges capture the sliding plate at the rear.
      C(fixed,silver,d*230.22,k*25.5,15.65,5.4,1.3,487.9);
      C(fixed,cool,d*228.83,k*24.33,16.3,1.65,1.04,486.5);
    }
    // Spring catches the shoulder only when the slide reaches its stop.
    web(fixed,cool,d*225.53,0,[[64.2,-5.6],[73.82,-5.6],[73.82,-.6],
      [72.4,-.6],[65.48,-3.77],[64.2,-4.76]],1.35);
    // Stepped outer cover. The roots run under the two raised bands.
    const cover=[[-229.7,-23.02],[-228.1,-24.64],[268.88,-24.64],[271.5,-22.4],
      [271.5,22.4],[268.88,24.64],[-228.1,24.64],[-229.7,23.02]];
    web(fixed,satin,d*231.98,0,cover,1.28);
    const fold=[[232.61,-9.32],[233.12,-9.09],[233.64,-8.62],[233.9,-7.93],
      [233.92,8.3],[233.7,8.97],[233.08,9.51],[232.61,9.69]];
    for(const k of D) {
      netSheet(fixed,steel,0,k*15.04,20.28,fold.map(([x,y])=>[d*x,k*y]),[],[],499.86);
      C(fixed,edge,d*233.59,k*6.16,20.25,.38,.4,499.3).rotation.z=k*d*.74;
      C(fixed,shade,d*232.71,k*5.39,20.25,.16,.59,499.72);
      for(const z of [-211.1,-117.4,134.28,253.46])rivet(fixed,d,233.92,k*14.5,z,1);
    }
    // Slotted extension nests inside that cover. The slots go through the steel.
    const runner=[[-327,-24.4],[45,-24.4],[49.8,-19.6],[49.8,19.6],[45,24.4],[-327,24.4]];
    web(tail,steel,d*230.43,0,runner,1.4,
      [[-169,-15.66,307.3,7.82,3.91],[-169,15.66,307.3,7.82,3.91]]);
    const bead=[[-322.1,-1.4],[-321.27,-3.44],[-319.52,-5.17],[-317.46,-6.12],
      [-314.75,-6.44],[38.67,-6.44],[42.1,-4.5],[43.3,-2],[43.3,2],[42.1,4.5],
      [38.67,6.44],[-314.75,6.44],[-317.46,6.12],[-319.52,5.17],[-321.27,3.44],[-322.1,1.4]];
    web(tail,cool,d*229.25,0,bead,.96);
    web(tail,satin,d*231.19,0,bead,.12);
    for(const k of D){
      C(tail,silver,d*231.16,k*6.57,-138.55,.2,.44,352.6);
      C(tail,edge,d*231.19,k*20.04,-169,.13,.63,299.7);
      for(const z of [-211.1,-117.4]) {
        // Shoulder studs remain inside the long slots throughout the stroke.
        yt(fixed,cool,d*229.52,k*15.66,z,3.36,3.68,'x');
        yt(fixed,shade,d*228.38,k*15.66,z,5.15,.75,'x');
      }
    }
    const front=shoe(fixed,d,1),rear=shoe(tail,d,-1);
    return {frontShoe:front.g,rearShoe:rear.g,frontStops:front.stops,rearStops:rear.stops};
  }
  function movingMember(g,d) {
    const sheet=[[-315,-19.34],[-313.31,-21.03],[340.3,-21.03],[343,-18.33],
      [343,-5.05],[331,-5.05],[330,-4.05],[330,4.05],[331,5.05],[343,5.05],
      [343,18.33],[340.3,21.03],[-313.31,21.03],[-315,19.34]];
    const windows=[[-290,3.3,34.9,22.5,1.54],[-243,-3.5,10.19,12,1.03],
      [-228,-3.3,7.83,9.22,1.04],[313.28,0,14.05,10.27,.68],[294.2,0,13.77,3.75,.73]];
    for (const k of D)windows.push([306.3,k*8.8,8.7,4.58,.62],[333.9,k*12.1,9.1,7.5,1.14]);
    applyZinc(web(g,zinc,d*224.19,0,sheet,.98,windows,
      [[pivot,6.2,2.86],[-275.32,-12.7,1.34],[-254.2,-4,1.21],[284,0,1.26],[275,0,1.26]]));
    // Formed return on the outboard face. This is the surface exposed when
    // the chassis is pulled out past the front post.
    for(const k of D){
      C(g,satin,d*224.765,k*18.17,13,.17,2.06,648.6);
      C(g,edge,d*224.861,k*17.24,13,.05,.22,648.6);
      C(g,cool,d*224.745,k*19.68,13,.13,.45,648.6);
      C(g,silver,d*224.74,k*9.46,28.4,.12,.42,475.4);
      for(const z of [301.4,316.52])C(g,cool,d*224.782,k*8.8,z,.2,2.25,2.2);
    }
    // The rear-hand roundel is visible from the service aisle.
    const roundel=Ks(12.6,12.6,12,c=>{
      c.fillStyle='#f2f3ec';c.beginPath();c.arc(6.3,6.3,6.17,0,2*Math.PI);c.fill();
      c.fillStyle='#212a34';c.textAlign='center';c.font='bold 8.6px Arial,sans-serif';
      c.fillText(d>0?'R':'L',6.3,9.4,8.7);
    });
    roundel.alphaTest=.54;
    Wr(g,roundel,d*223.646,0,-204.4,12.6,12.6).rotation.y=-d*Math.PI/2;
    for(const k of D) {
      // Turned edges embrace the inner race, leaving space for its rolled lip.
      const fold=[[223.7,21.03],[223.43,21.56],[222.94,21.96],[220.98,21.96],
        [220.36,21.78],[219.98,21.35],[219.93,19.34],[218.96,19.34],[218.96,21.35],
        [219.08,21.92],[219.49,22.47],[220.13,22.88],[220.97,23.07],[222.94,23.07],
        [223.63,22.99],[224.22,22.57],[224.57,21.95],[224.68,21.03]];
      netSheet(g,steel,0,0,13.79,fold.map(([x,y])=>[x*d,k*y]),[],[],654.2);
      C(g,edge,d*219.07,k*21.48,13.79,.18,.22,654.16);
      C(g,cool,d*223.5,k*17.1,17.82,.4,1.6,645.74);
      C(g,silver,d*223.26,k*16.74,17.82,.09,.41,645.57);
      C(g,shade,d*223.58,k*18.58,17.82,.23,.7,645.58);
      C(g,satin,d*223.56,k*9.66,29,.28,.65,475.96);
      C(g,silver,d*223.44,k*9.24,29,.11,.26,475.9);
      // Pressed bumpers stop the cage at the flared entry.
      const clip=[[318.73,5.96],[323,5.96],[323,3.27],[340.94,3.27],[342.52,4.85],
        [342.52,16.23],[339.82,18.93],[315.42,18.93],[315.42,13.27],[318.73,13.27]];
      web(g,dark,d*223.31,0,clip.map(([z,y])=>[z,k*y]),.76,[[333.9,k*12.1,6.54,5.41,.84]]);
      C(g,shade,d*222.97,k*6.31,332.6,.12,.71,14.2);
      C(g,cool,d*223.18,k*7.77,307.2,.87,2.12,6.82);
      C(g,silver,d*223.41,k*10.82,313.43,.57,.51,11.23);
    }
    const tongue=[[304.08,-1.3],[306.92,-2.28],[320.28,-2.28],[320.28,2.28],[306.92,2.28],[304.08,1.3]];
    web(g,silver,d*223.38,0,tongue,.72);
    C(g,cool,d*223.34,0,321.7,.71,3.51,3.14);
    // The upper lip folds into the open mouth. It sits between the raised
    // shoulders of the inner lever until both sides are pressed down.
    const strike=[[339.98,4.82],[339.98,-1.92],[340.45,-2.39],[344.56,-2.39],
      [344.93,-1.97],[344.93,2.91],[343.28,4.82]];
    web(g,shade,d*223.03,0,strike,1.28);
    C(g,silver,d*223.7,-1.96,342.47,.16,.54,3.77,.07);
    for(const z of [284,275]){
      yt(g,shade,d*223.59,0,z,1.92,.44,'x',12);
      yt(g,silver,d*223.29,0,z,1.28,.33,'x',12);
    }
    C(g,satin,d*223.36,-4.04,-254.3,.67,5.5,9.16,.32);
    C(g,cool,d*223.4,-4.12,-235.8,.59,3,4.62);
    C(g,shade,d*223.3,-4.06,-254.3,.74,3.64,7.45);
    // Black, sprung rear lock on the aisle face. Its rearward toe rotates
    // upwards. The catch on the other face goes through the punched window.
    const lever=moving(g,'middle-lock',0,6.2,pivot);
    const blade=[[-37.21,-9.25],[-36.3,-10.72],[-33.3,-11.56],[-23.09,-10.99],
      [-18.05,-7.87],[-6.23,-4.7],[1.4,-3.88],[3.9,-2.15],[4.42,.1],
      [3.63,2.46],[1.32,4],[-2.29,4.19],[-18.63,1.28],[-24.01,-1.84],
      [-28.24,-4.17],[-35.03,-4.72],[-37.21,-5.6]];
    web(lever,dark,d*223.21,0,blade,.42,[[-12.7,-1.39,8.42,1.95,.92]],[[0,0,2.49]]);
    C(lever,poly,d*223.17,-7.81,-29.9,.52,7.45,12.79,.25);
    const yellow=[[-36.68,-6.71],[-35.8,-5.74],[-25.21,-5.74],[-24.27,-6.68],
      [-24.27,-10.91],[-25.18,-11.84],[-35.69,-11.84],[-36.68,-10.81]];
    web(lever,pad,d*222.91,0,yellow,.14);
    for(const j of [-34.5,-32.74,-28.3,-26.54])C(lever,cool,d*222.852,-8.74,j,.08,3.09,.45);
    C(lever,dark,d*224.9,-8.94,-29.6,2.45,4.1,4.82,.31);
    yt(lever,dark,d*223.57,-8.64,-30.06,.42,.57,'x',10);
    const pin=turn([[0,0],[2.29,0],[2.29,1.96],[3.15,1.96],[3.15,1.99],[2.85,2.04],[0,2.04]]);
    sl(g,pin,satin,d*224.91,6.2,pivot).rotation.z=d*Math.PI/2;
    yt(g,shade,d*222.91,6.2,pivot,1.81,.12,'x',16);
    yt(g,silver,d*222.905,6.2,pivot,.91,.15,'x',12);
    // The spring stays attached to the lower rivet while its free leg flexes.
    const {leaf:spring,flex}=slideLeaf(g,cool,d*223.55,-12.7,-275.32,29.6,.94,.19,1);
    spring.name='middle-spring';
    yt(g,satin,d*223.79,-12.7,-275.32,1.35,1.53,'x',12);
    yt(g,shade,d*223.17,-12.7,-275.32,2.38,.42,'x',12);
    return {lever,spring,flex};
  }
  for (const d of D) {
    const hand=d>0?'R':'L';
    const base=moving(parent,'outer-slide-'+hand);
    const fixed=moving(base,'front-member-'+hand);
    const tail=moving(base,'rear-member-'+hand);
    const middle=moving(base,'middle-slide-'+hand);
    const cage=moving(base,'outer-cage-'+hand);
    const race=moving(middle,'inner-cage-'+hand);
    const shoes=outerMembers(fixed,tail,d);
    const {lever,spring,flex}=movingMember(middle,d);
    bearings(cage,d,false);bearings(race,d,true);
    parts[d]={base,fixed,tail,middle,cage,race,lever,spring,flex,...shoes,front:fixed,rear:tail,lock:lever};
    Fo(base);
  }
  const unit=t=>Math.max(0,Math.min(1,t||0));
  const phase=(t,a,b)=>unit((t-a)/(b-a));
  function pose(side,lock,stow,front,reach,rear,extend,chassisZ) {
    const {base,tail,middle,cage,race,lever,flex,frontStops,rearStops}=parts[side];
    const f=unit(front),r=unit(rear),s=unit(stow),e=unit(extend);
    // First move sideways inside the posts, then feed the hooks through the
    // holes and lower the front. The rear is still raised on the front pivot.
    // Depress both plungers before lifting the shoe. Release only after
    // their noses clear the inboard surface of the 2.5 mm upright.
    frontStops.position.z=-8.6*phase(f,.4,.49)*(1-phase(f,.85,1));
    rearStops.position.z=8.6*phase(r,0,.12)*(1-phase(r,.85,1));
    const sideways=phase(f,0,.32),thread=phase(f,.32,.60),seat=phase(f,.60,.85);
    const feed=phase(r,0,.60),level=phase(r,.60,.85);
    const slack=(step-11.5)*(1-unit(reach))+11.5*(1-feed);
    const a=Math.asin(lift*seat*(1-level)/(frontFace-rearFace-slack));
    base.rotation.x=a;
    base.position.set(side*86*(sideways-1),height+lift*(1-seat)+frontFace*Math.sin(a),
      30*(thread-1)+frontFace*(1-Math.cos(a)));
    tail.position.z=slack;
    const travel=stroke*(1-s*(1-e));
    middle.position.z=travel;cage.position.z=travel/2;
    // The inboard cage rolls relative to the inner rail. Its front detent
    // holds it at the mouth after the chassis is lifted clear.
    // With no inner runner the cage is detained at the entry and travels
    // with the middle member, even while that empty member is retracted.
    const relative=chassisZ==null?stroke:Math.max(0,chassisZ-travel);
    race.position.z=Math.min(stroke,relative)/2;
    // Once the pawl clears the stationary shoulder it can spring back.
    const cam=phase(travel,348,355)*(1-phase(travel,369.63,370));
    // A seated inner member cams the rear catch clear as the slides nest.
    // On an empty, extended member the user must lift the pawl by hand.
    const liftByInner=chassisZ==null?0:(1-phase(relative,5,22))*phase(travel,345,366);
    const pressed=Math.max(cam,liftByInner,unit(lock)*phase(travel,349,365));
    lever.rotation.x=pressed*.343;
    const c=Math.cos(lever.rotation.x),sn=Math.sin(lever.rotation.x);
    flex(6.2-8.64*c+30.06*sn,pivot-8.64*sn-30.06*c);
  }
  pose.nodes=parts;
  // Return rack-local points. Do not depend on matrixWorld or camera updates.
  pose.points=side=>{
    const {base,middle,tail,lever,race,frontStops,rearStops}=parts[side],a=base.rotation.x,c=Math.cos(a),s=Math.sin(a);
    const pt=(x,y,z)=>[base.position.x+side*x,base.position.y+c*y-s*z,base.position.z+s*y+c*z];
    const l=lever.rotation.x,m=middle.position.z,t=tail.position.z;
    const toe=(v,u)=>pt(222.87,6.2+v*Math.cos(l)-u*Math.sin(l),pivot+m+v*Math.sin(l)+u*Math.cos(l));
    const hooks=(end,z)=>D.map(k=>pt(holeX,k*pitch-4.51,z+end*4.9));
    const stops=(end,z,group)=>D.map(k=>pt(holeX,k*pitch+1.2,z+end*5.34+group.position.z));
    return {
      shuttle:pt(221.37,-20.51,m+race.position.z+147),
      lock:toe(-8.71,-30.46),pivot:pt(222.87,6.2,pivot+m),
      stow:pt(223.05,0,329+m),mouth:pt(222.92,0,343+m),
      middle:pt(223.69,0,14+m),middleRear:pt(223.69,0,-315+m),
      outer:pt(227.55,0,0),center:pt(227.55,0,(-70+t)/2),
      extend:pt(223.05,0,329+m),front:pt(holeX,-2.1,frontFace+3.2),
      reach:pt(235.22,0,rearFace+38+t),rear:pt(holeX,-2.1,rearFace-3.2+t),
      frontHooks:hooks(1,frontFace),rearHooks:hooks(-1,rearFace+t),
      frontStops:stops(1,frontFace,frontStops),rearStops:stops(-1,rearFace+t,rearStops),
      frontPost:D.map(k=>[side*holeX,height+k*pitch,frontFace]),
      rearPost:D.map(k=>[side*holeX,height+k*pitch,rearFace]),
      label:pt(235.27,.55,frontFace-37.94)
    };
  };
  for(const side of D)pose(side,0,1,1,1,1,0);
  return pose;
}

// A double-scissor service lift. All heights are absolute, with the
// non-slip pads defining the load plane. The base never rises with the deck.
function buildLiftCart(parent) {
  const blue=kt(0x396387,.43,.42),navy=kt(0x28435c,.39,.46),rubber=kt(0x252e36,.08,.73),
    yellow=kt(0xefaa27,.33,.43),amber=kt(0xbc721e,.38,.45),steel=kt(0xb9c6cf,.65,.32),
    zinc=kt(0x738698,.62,.37);
  const group=(g,name,x=0,y=0,z=0)=>{
    const node=Xe(g,x,y,z);
    node.name=name;node.userData.joint=true;
    return node;
  };
  const cart=group(parent,'Rack lift'),deck=group(cart,'Lift deck');
  const base=rackFloor+106,armLength=580,radius=31;
  const arms=[],hubs=[],pins=[];
  // The rear edge stops in front of the neighbouring 4U node. Casters sit
  // farther inboard to clear the low crossbar under the cold-aisle face.
  C(deck,blue,0,-15,0,396,20,642,3);
  for(const d of xe) {
    C(deck,rubber,d*151,-2.5,0,63,5,633,1.4);
    for(const z of [-235,0,235])
      C(deck,navy,d*151,-26.5,z,75,4,62,1.4);
    C(deck,blue,d*180,-43,0,14,38,615,2);
    C(deck,navy,d*187.1,-47,0,1,18,571,.46);
    C(cart,navy,d*145,base-20,0,59,26,613,3);
    C(cart,blue,d*180,base-7,0,14,41,613,2);
    C(cart,navy,d*187.1,base,0,1,18,571,.46);
    C(cart,blue,0,base-20,d*290,309,25,31,2);
    for(const end of xe){
      const x=d*148,z=224*end,axis=rackFloor+radius;
      yt(cart,zinc,x,rackFloor+70,z,24,7,'y',20);
      for(const k of xe)C(cart,zinc,x+k*16,axis+15,z,4,44,30,1.7);
      // Rotate the detailed hub. The smooth tyre is axisymmetric, so its
      // contact patch can remain tangent to the floor at every sample.
      yt(cart,rubber,x,axis,z,radius,26,'x',32);
      const hub=group(cart,'Lift caster hub',x,axis,z);
      for(const k of xe) {
        yt(hub,steel,k*13.6,0,0,21,1.6,'x',24);
        for(const h of xe)yt(hub,navy,k*14.47,0,h*14,3,.5,'x',12);
      }
      yt(cart,steel,x,axis,z,7.5,43,'x',8);
      hubs.push(hub);
    }
    for(const level of [0,1])for(const direction of xe){
      const arm=group(cart,'Lift arm',d*(145+direction*10));
      const half=armLength/2;
      const profile=[[-half-15,-6],[-half-7,-15],[half+7,-15],[half+15,-6],
        [half+15,6],[half+7,15],[-half-7,15],[-half-15,6]];
      netSheet(arm,direction>0?yellow:amber,0,0,0,profile,[],
        [[-half,0,7.5],[0,0,7.5],[half,0,7.5]],16,'x');
      for(const end of xe)C(arm,amber,d*8.1,0,end*151,.25,8,235,.1);
      arms.push({arm,level,direction});
    }
  }
  // Axles link the left and right sliders. In the middle tier opposite
  // leaves share their end pins. The cross-pivots stay on the centreline.
  for(const level of [0,.5,1,1.5,2])for(const end of level%1?[0]:xe){
    const axle=group(cart,'Lift pivot');
    yt(axle,zinc,0,0,0,7.4,357,'x',16);
    for(const d of xe){
      const slider=level===0||level===2;
      if(slider)yt(axle,rubber,d*168,0,0,12,8,'x',16);
      yt(axle,steel,d*(slider?188:165),0,0,11.6,4,'x',18);
      yt(axle,navy,d*(slider?192:169),0,0,7.1,4.6,'x',6);
    }
    pins.push({axle,level,end});
  }
  // Hydraulic cylinder from the floor frame to the rear centre axle.
  C(cart,navy,0,base-20,105,274,26,34,1.8);
  for(const d of xe)C(cart,blue,d*19,base,105,7,35,33,2.5);
  const ram=group(cart,'Lift cylinder',0,base,105),rod=group(ram,'Lift piston');
  yt(ram,steel,0,0,0,7.4,53,'x',16);
  yt(ram,navy,0,0,161,15.5,315,'z',18);
  yt(ram,zinc,0,0,317,17.5,14,'z',18);
  yt(rod,steel,0,0,-119,8.7,230,'z',18);
  yt(rod,zinc,0,0,0,13,25,'x',16);
  const warning=Ks(98,12,4,g=>{
    g.fillStyle='#f8c13e';g.fillRect(0,0,98,12);
    g.fillStyle='#26303a';
    for(let x=-12;x<110;x+=16){
      g.beginPath();g.moveTo(x,0);g.lineTo(x+8,0);g.lineTo(x,12);g.lineTo(x-8,12);g.fill();
    }
  });
  for(const d of xe)Wr(deck,warning,d*132,-15,321.15,98,12);
  Fo(cart);
  function pose(z,y){
    cart.position.z=z;deck.position.y=y;
    const rise=(y-47-base)/2,span=Math.sqrt(armLength**2-rise**2);
    const angle=Math.atan2(rise,span);
    for(const {arm,level,direction} of arms){
      arm.rotation.x=-direction*angle;
      arm.position.y=base+(level+.5)*rise;
    }
    for(const {axle,level,end} of pins)axle.position.set(0,base+level*rise,end*span/2);
    const run=-span/2-105;
    ram.rotation.x=-Math.atan2(rise,run);
    rod.position.z=Math.hypot(rise,run);
    for(const hub of hubs)hub.rotation.x=(z-1860)/radius;
  }
  pose(1860,-320);
  return {cart,deck,pose};
}
