// Solidigm D7-PS1010 3.84 TB, U.2 15 mm. Production form factor and interface:
// https://www.solidigm.com/products/data-center/d7/ps1010.html
// Top, bottom, front, flank and connector photographs of the 3.84 TB sample:
// https://www.servethehome.com/solidigm-d7-ps1010-review-a-fast-pcie-gen5-nvme-ssd/
// The artwork is drawn locally. No real serial, WWN or security ID is reproduced.
function diskModel(ssd,slot,nvme,labels){
  labels=labels||(diskModel.plates??={});
  if(!nvme)return sataDriveModel(ssd,slot,labels);
  const shell=kt(0x232429,.43,.48),trim=kt(0x33343a,.42,.46);
  const nickel=kt(0xc1c2c1,.53,.34),black=kt(0x17181c,.14,.54),gold=kt(0xeaba53,.52,.3);
  u2DriveBody(ssd,shell,trim,nickel,black,gold);
  ps1010Decals(ssd,labels);
}
function ps1010Decals(ssd,labels){
  function print(key,w,h,radius,draw){
    if(labels[key])return labels[key];
    const mat=Js(w,h,20,c=>{
      c.beginPath();c.roundRect(0,0,w,h,radius);c.clip();
      c.fillStyle='#f3f2f1';c.fillRect(0,0,w,h);
      const text=(v,x,y,size,max=w-x-1,weight=600,color='#232329',font='Arial, sans-serif')=>{
        c.font=weight+' '+size+'px '+font;c.fillStyle=color;c.fillText(v,x,y,max);
      };
      const matrix=(x,y,width,seed)=>{
        const n=18,t=width/n;
        c.fillStyle='#202126';
        for(let j=0;j<n;j++)for(let i=0;i<n;i++){
          seed=(Math.imul(1664525,seed)+1013904223)>>>0;
          if(i===0||j===n-1||(j===0?i%2===0:i===n-1?j%2===1:seed>>>31))
            c.fillRect(x+t*i,y+t*j,t+.015,t+.015);
        }
      };
      draw(c,text,matrix);
    },.035,.71);
    mat.alphaTest=.45;
    labels[key]=mat;return mat;
  }
  const plate=print('ps1010',50.3,70.7,2.25,(c,text,matrix)=>{
    const band=c.createLinearGradient(0,0,51,17);
    band.addColorStop(0,'#3612ca');band.addColorStop(1,'#5900e6');
    c.fillStyle=band;c.beginPath();c.moveTo(0,0);c.lineTo(50.3,0);c.lineTo(50.3,7.35);
    c.lineTo(41.9,15.95);c.lineTo(0,15.95);c.fill();
    // The two interlocking open chevrons are white ink on the violet field.
    c.lineWidth=.57;c.lineJoin='round';c.strokeStyle='#fff';
    for(let i=0;i<2;i++){
      c.save();c.translate(9.12,8.1);if(i)c.rotate(Math.PI);
      c.beginPath();c.moveTo(1.55,-2.5);c.lineTo(-.36,-2.5);c.lineTo(-2.95,.06);
      c.lineTo(-2.95,1.07);c.lineTo(-2.18,1.84);c.lineTo(-.62,1.84);
      c.lineTo(1.21,0);c.lineTo(-1.13,0);c.stroke();c.restore();
    }
    text('SOLIDIGM',13.53,9.7,4.45,25.15,700,'#fff');text('™',38.02,7.31,1.3,2,600,'#fff');
    text('D7-PS1010',1.35,20.36,3.31,24.45,700);
    text('FW:  G70YG100',26.25,20.10,1.65,21.5);
    text('3.84TB',1.35,24.27,2.85,14.22,700);
    text('Model: SB5PH27X038T',19.12,24.08,1.68,28.9);
    text('CAN ICES-3(A)/NMB-3(A)',1.35,27.10,1.46);
    text('KCC ID: X-X-XXX-XXXXXXX       SA: XXXXXXXX',1.35,29.33,1.44);
    text('RATED +3.3V  5mA    +12V  2.45A    solidigm.com      Made in China',1.35,31.58,1.39,47.75);
    c.fillStyle='#333237';c.fillRect(1,33.05,48.23,.32);
    matrix(4.38,35.4,4.06,1000);matrix(36.91,42.23,4.17,2551);matrix(3.53,47.79,4.81,3418);
    text('SSN:     RACKLAB-PS1010-038T',10.52,38.37,1.64);
    text('DUID:  0000D7PS10100384',13.76,43.36,1.53);
    text('           LAB DEMO UNIT',13.76,45.71,1.53);
    text('WWN:  0000000000000000     WO:  XXXXXXXX',10.52,50.83,1.56,38.4);
    text('Training sample',16,55.25,1.54);
    text('Solidigm   /   PCIe 5.0 ×4   /   NVMe',7.7,57.78,1.42);
    const foil=c.createLinearGradient(0,58.52,50,71);
    foil.addColorStop(0,'#65666a');foil.addColorStop(.68,'#a4a4a6');foil.addColorStop(1,'#77797c');
    c.fillStyle=foil;c.fillRect(0,58.52,50.3,12.18);
    text('KC   ⑳   UK   CE   FCC',2.2,64.57,4.5,36.1,700,'#2f3034');
    text('PCI EXPRESS',39.5,61.9,1.57,9.5);text('nvm express',39.5,64.45,1.74,9.5);
    text('△  VCCI    CAUTION: Hot surface. Do not touch.',2.18,68.55,1.63,45.94);
  });
  const top=(mat,y,z,w,h)=>{
    const m=Wr(ssd,mat,7.952,y,z,w,h);
    m.rotation.y=Math.PI/2;m.rotateZ(-Math.PI/2);
    return m;
  };
  top(plate,3.93,-5.36,50.3,70.7);
  const seal=print('ps1010-seal',12.1,9.92,1.1,(c,text)=>{
    text('DO NOT REMOVE',1.02,1.54,1.06,10.15);
    text('WARRANTY',2.23,7.68,1.15,8.3);
    text('TAMPER INDICATOR',.76,9.08,1.08,10.65);
  });
  for(const z of [-37.15,39.45]){
    const sticker=Wr(ssd,seal,7.95,-29.08,z,12.1,9.92);sticker.rotation.y=Math.PI/2;
    sticker.rotateZ(Math.PI);
  }
  const end=print('ps1010-end',9.4,5.5,.55,(c,text,matrix)=>{
    matrix(.45,.75,4.03,176);['PHCP','4096','003W','LAB'].forEach((v,j)=>text(v,5.12,1.46+j*1.01,1.02,3.96));
  });
  Wr(ssd,end,-.48,-1.12,49.092,9.4,5.5).rotation.z=Math.PI/2;
}
// Solidigm D3-S4620, SSDSC2KG038TZ. 2.5-inch / 7 mm class.
// https://www.solidigm.com/products/data-center/d3/s4620.html
// Production artwork: https://images.fusionww.com/Prod/Images/ProductCatalogImages/4512.png
// Side and end views: https://mouserstatic.com/images360/photobom378_54/spin/photobom378_54_01_09.jpg
// Underside and connector, same SSDSC2KG038TZ chassis, earlier Intel marking:
// https://serverpartdeals.com/cdn/shop/files/P1575396_800x800.png?v=1777563797
// https://serverpartdeals.com/cdn/shop/files/P1575404_800x800.png?v=1777563796
function sataDriveModel(ssd,slot,labels){
  const shell=kt(0xbec0c2,.47,.48),trim=kt(0xcacacf,.42,.43);
  const nickel=kt(0xd2d4d5,.64,.35),black=kt(0x18191c,.12,.57),gold=kt(0xe9b75a,.53,.33);
  const edge=kt(0x909295,.48,.44),dark=kt(0x44474b,.32,.47);
  const mountZ=[-37.15,39.45],bores=[],round=[];
  const sideBores=mountZ.map(z=>[-3.32,z,1.49]);
  for(const d of [-1,1])for(const z of mountZ)bores.push([z,30.86*d,1.515]);
  // Upper rim, end shoulders and radiused corners. Sketch coordinates are (Z,Y).
  const arc=(z,y,a)=>Array.from({length:7},(_,j)=>{
    const t=(a+j/6)*Math.PI/2;return [z+3.87*Math.cos(t),y+3.87*Math.sin(t)];
  });
  for(const [z,y,a] of [[45.18,31.055,0],[-47.28,31.055,1],[-47.28,-31.055,2],[45.18,-31.055,3]])
    round.push(...arc(z,y,a));
  const skin=(id,points,depth,x,material,holes=[])=>{
    const m=sl(ssd,u2Shape('4620:'+id,points,depth,holes),material,x,0,0);
    m.rotation.y=-Math.PI/2;return m;
  };
  // The long sides are separate pierced strips so the M3 side bores are open.
  // The cast underside continues to the outer lip.
  const recess=[[-51.15,17.62],[-44.5,17.62],[-44.5,16.54],[-42.1,16.54],
    [-41.65,16.09],[-41.65,13.42],[-42.1,12.97],[-44.5,12.97],[-44.5,2.56],
    [-42.1,2.56],[-41.65,2.11],[-41.65,-1.94],[-42.1,-2.39],[-44.5,-2.39],
    [-44.5,-23],[-42.1,-23],[-41.65,-23.45],[-41.65,-26.22],[-42.1,-26.67],
    [-44.5,-26.67],[-44.5,-27.19],[-51.15,-27.19]];
  const flat=[...round.slice(0,14),...recess,...round.slice(14)];
  // A single cached texture in casting coordinates. The faint broad streaks
  // and fine irregular grain stay on the metal, clear of the bores and tabs.
  if(!labels.d34620Alloy){
    labels.d34620Alloy=Js(100.2,69.85,10,c=>{
      const w=c.canvas.width,h=c.canvas.height,img=c.createImageData(w,h);
      let seed=1273;
      const noise=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296-.5);
      for(let j=0;j<h;j++){
        let roll=noise()*2.2;
        for(let i=0;i<w;i++){
          roll=.964*roll+noise()*1.7;
          const v=192+roll+noise()*11+1.9*Math.sin(i*.038+j*.01)+1.3*Math.cos(i*.016-j*.08);
          const k=(j*w+i)*4;
          img.data[k]=v;img.data[k+1]=v+1;img.data[k+2]=v+2;img.data[k+3]=255;
        }
      }
      c.putImageData(img,0,0);
    },.46,.51);
  }
  const base=skin('base',flat,.66,-5.66,labels.d34620Alloy,bores);
  if(!base.geometry.userData.rolled){
    const {position,uv}=base.geometry.attributes;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(position.getX(i)+51.15)/100.2,(position.getY(i)+34.925)/69.85);
    base.geometry.userData.rolled=true;
  }
  // Keep the outside strip just beyond the blind bottom bores. This leaves
  // 2.91 mm of clearance above each tab for the carrier's M3 screw.
  const body=[...round.slice(0,7),[45.18,32.53],[-47.28,32.53],
    ...round.slice(7,14),...recess,...round.slice(14,21),[-47.28,-32.53],[45.18,-32.53],...round.slice(21)];
  skin('core',body,5.525,-.135,shell,bores);
  const sideProfile=u2Shape('4620:side',[[-5.66,-47.28],[-.135,-47.28],[-.135,45.18],[-5.66,45.18]],2.395,sideBores);
  for(const d of [-1,1]){
    sl(ssd,sideProfile,shell,0,d===1?34.925:-32.53,0).rotation.x=Math.PI/2;
    for(const z of mountZ){
      yt(ssd,dark,-3.32,d*32.54,z,1.49,.04,'y');
      yt(ssd,dark,-3.435,d*30.86,z,1.515,.04,'x');
      const tab=[[3.22,4.065],[3.22,0]];
      for(let i=1;i<=12;i++)tab.push([3.22*Math.cos(i*Math.PI/12),-3.22*Math.sin(i*Math.PI/12)]);
      tab.push([-3.22,4.065]);
      const foot=skin('foot',tab,.105,-6.27,nickel,[[0,0,1.515]]);
      foot.scale.y=d;foot.position.set(-6.27,d*30.86,z);
    }
  }
  // Dark seam under the lid. Three visible Torx heads, fourth corner under label.
  const screws=[[-44.28,29.04],[-43.98,-28.31],[43.64,-27.95]];
  skin('seam',round,.099,-.036,edge);
  skin('cap',round,.500,.464,trim,screws.map(([z,y])=>[z,y,3.08]));
  const seat=sataTurning('4620:recess',[[3.08,-.036],[3.08,.464],[2.88,.39],[2.47,.028],[2.25,-.036],[3.08,-.036]]);
  const head=sataTurning('4620:button',[[0,-.036],[2.16,-.036],[2.11,.032],[1.83,.119],[1.52,.16],[0,.16]]);
  const socket=Array.from({length:36},(_,k)=>{
    const a=k*Math.PI/18,r=.85+.178*Math.cos(6*a);return [r*Math.cos(a),r*Math.sin(a)];
  });
  for(const [z,y] of screws){
    sl(ssd,seat,edge,0,y,z).rotation.z=-Math.PI/2;
    sl(ssd,head,nickel,0,y,z).rotation.z=-Math.PI/2;
    const recess=skin('torx',socket,.024,.18,dark);recess.position.set(.18,y,z);
  }
  // Actual production branding runs lengthwise with the connector on the right.
  // The two matrix patterns and all trace numbers are nonfunctional lab markings.
  const matrix=(c,x,y,w,seed)=>{
    c.fillStyle='#21222a';const s=w/18;
    for(let j=0;j<18;j++)for(let i=0;i<18;i++){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      if(!i||j===17||(j===0?!(i%2):i===17?j%2:seed>>>31))c.fillRect(x+i*s,y+j*s,s+.008,s+.008);
    }
  };
  if(!labels.d34620){
    const art=Js(100.2,69.85,19,c=>{
      const ink='#20222b',violet='#43228f';
      const text=(v,x,y,h,w,weight=500,col=ink)=>{
        c.font=weight+' '+h+'px Arial, sans-serif';c.fillStyle=col;c.fillText(v,x,y,w);
      };
      const line=(points,width,col=ink)=>{
        c.beginPath();points.forEach(([x,y],i)=>c[i?'lineTo':'moveTo'](x,y));
        c.strokeStyle=col;c.lineWidth=width;c.stroke();
      };
      const stripe=(x,y,w,h,seed)=>{
        c.fillStyle=ink;
        for(let p=x;p<x+w-.55;){
          seed=(Math.imul(seed,1664525)+1013904223)>>>0;
          const t=.096*(1+(seed>>>26)%4);c.fillRect(p,y,t,h);
          p+=t+.105*(1+(seed>>>17)%3);
        }
      };
      c.beginPath();c.moveTo(.79,4.31);c.quadraticCurveTo(.79,.83,4.25,.83);
      c.lineTo(77.18,.83);c.bezierCurveTo(65.42,45.3,49.24,55.1,.79,55.1);
      c.closePath();c.fillStyle='#f0efef';c.fill();
      c.beginPath();c.moveTo(.78,56.8);c.bezierCurveTo(50.18,56.8,67.26,46.93,78.96,.51);
      c.lineWidth=.78;c.strokeStyle=violet;c.stroke();
      text('SOLIDIGM™ D3-S4620 Series  3.84TB',3.6,4.65,3.08,59,700);
      stripe(3.63,6.18,30,2.54,928);stripe(3.63,11.9,17.1,2.47,807);
      text('SSN: RACKLAB-4620-038T',3.57,10.83,1.69,30);
      ['SA: AA001928B','PBA: LAB-038T','LBA 7,501,476,528','Pb-free 2LI'].forEach((v,j)=>text(v,3.57,16.45+2.57*j,1.65,18.55));
      matrix(c,23.22,15.99,5.63,4583);matrix(c,51.46,28.04,4.69,726);
      ['PSID:','XXXXXXXX','XXXXXXXX','XXXXXXXX','XXXXXXXX'].forEach((v,i)=>text(v,31,11.27+i*2.33,1.56,12.3));
      text('VDC          AMPS',45.6,7.53,1.66,18.7,700);
      text('+5V             0.8A',45.76,9.95,1.62,18.3);
      text('+5V/+12V  0.5A/0.2A',43.81,12.3,1.62,19.9);
      text('solidigm.com',47.6,19.71,1.87,14.1,700);text('FW: LAB SAMPLE',47.6,22.09,1.57,14.7);
      text('Model:          SSDSC2KG038TZ        WWN: 0000000000000000',3.57,27,1.71,57.3,600);
      text('2.5″ 6Gb/s SATA SSD 3.84T',14.03,29.45,1.71,35.1,600);
      text('Disclaimer:    WARRANTY VOID IF ANY LABEL',3.57,32.21,1.56,45.43);
      text('SCREW IS REMOVED OR BROKEN',14.17,34.44,1.55,34.04);
      text('Designed in USA, assembled in Taiwan.',3.57,36.74,1.55,44.74);
      c.strokeStyle=ink;c.lineWidth=.21;c.strokeRect(67.45,2.08,6.45,5.63);
      text('SERIAL',67.78,3.66,1.62,5.95,700);text('ATA',67.76,7.08,3.98,5.98,700);
      text('KC  CE',7.65,44.84,6.23,11.54,600);text('UK',24.8,41.88,3.52,5.88,800);text('CA',24.8,44.99,3.52,5.88,800);
      text('CAN ICES-3(A)/NMB-3(A)',31.45,41.39,1.66,25.15);
      text('R-R-sDM-25SSDD1V',31.45,43.96,1.64,23.6);
      line([[3.21,40.12],[3.6,44.65],[5.52,44.65],[5.96,40.12],[3.21,40.12]],.21);
      line([[2.77,39.59],[6.45,45.03]],.21);line([[6.45,39.59],[2.77,45.03]],.21);
      line([[2.98,45.87],[6.13,45.87]],.64);
      c.beginPath();c.arc(22.17,41.52,1.65,0,2*Math.PI);c.strokeStyle=ink;c.lineWidth=.32;c.stroke();
      line([[20.4,41.52],[23.91,41.52]],.4);text('RoHS',20.3,44.56,1.31,4.25);
      text('⑳',2.67,51.26,4.68,5.06,700);
      text('UR',8.31,48.68,2.83,4.4,800);text('VCCI',8.28,51.24,2.01,4.4,600);
      c.strokeStyle=ink;c.lineWidth=.25;c.strokeRect(8.02,49.39,4.97,2.3);
      text('P',14.14,51.38,5.8,4.2,800);
      c.beginPath();c.arc(21.93,49.1,2.4,.48,5.51);c.strokeStyle=ink;c.lineWidth=.33;c.stroke();
      line([[20.22,48.88],[21.82,50.19],[23.3,46.73]],.49);
      line([[25.95,47.75],[27.59,45.51],[29.23,47.75],[25.95,47.75]],.23);
      line([[25.84,51.2],[27.61,48.22],[29.38,51.2],[25.84,51.2]],.25);
      c.fillStyle='#efbb34';c.fill();text('!',27.32,50.81,2.0,1,700);
      text('Caution: Hot Surface, Do not touch the surface',2.43,53.48,1.26,32.7);
      const mark=[[80.73,39.3],[76.71,39.3],[73.36,42.68],[73.36,44.98],[74.21,45.83],[78.74,45.83],[80.75,43.84]];
      line(mark,.81,violet);line(mark.map(([x,y])=>[156.91-x,87.85-y]),.81,violet);
      text('SOLIDIGM',62.5,55.1,6.12,31.18,500,violet);text('™',93.52,55.13,1.51,1.78,600,violet);
    },.09,.66);
    art.alphaTest=.42;art.map.anisotropy=8;labels.d34620=art;
    labels.d34620Back=Js(9.52,5.8,21,c=>{
      c.fillStyle='#eeedec';c.fillRect(0,0,9.52,5.8);matrix(c,.57,1,3.7,1629);
      c.fillStyle='#343139';c.font='bold 1px monospace';
      ['PHYJ','0243','117B','PRODN'].forEach((t,i)=>c.fillText(t,4.78,1.57+i*1.02));
    },.035,.67);
  }
  Wr(ssd,labels.d34620,.515,0,-1.05,100.2,69.85).rotation.y=Math.PI/2;
  const back=Wr(ssd,labels.d34620Back,-6.36,0,30.29,9.52,5.8);
  back.rotation.y=-Math.PI/2;back.rotateZ(Math.PI);
  // Rear moulding wraps around the two blade roots with three anchoring tabs.
  // The mating socket reaches x=-.18 underneath this black insulating sheet.
  C(ssd,black,-.147,-4.785,-47.86,.024,44.79,6.56);
  C(ssd,black,-5.77,-4.8,-45.38,1.01,42.64,1.81);
  C(ssd,black,-3.09,-4.8,-44.62,5.78,43.11,.27);
  for(const [y,w] of [[14.75,3.39],[.08,4.75],[-24.82,3.53]])
    C(ssd,black,-3.62,y,-43.33,5.29,w,3.23,.32);
  // SATA-IO revision 3.5 figs. 28, 32–34, table 5. Plugs use only the
  // primary power and signal contacts of the universal backplane.
  const plug=Xe(ssd,-2.94,-4.8,-46.55),resin=kt(0x393e45,.17,.49);
  // A recessed tail behind each contact, with a moulded comb at its root.
  C(plug,black,0,0,1.01,5.05,36.75,1.58);
  C(plug,resin,.995,0,.11,3.06,36.75,.22);
  C(plug,resin,-1.8875,0,.11,1.275,36.75,.22);
  for(const [a,b] of [[-18.375,-16.365],[2.395,7.765],[16.365,18.375]])
    C(plug,resin,-.8925,(a+b)/2,.11,.715,b-a,.22);
  for(const [start,count] of [[-15.875,14],[8.255,6]])
    for(let j=0;j<count;j++)C(plug,resin,-.8925,start+(j+.5)*1.27,.11,.715,.29,.22);
  u2GuideEars(plug,black,nickel);
  for(const [id,lo,hi,key] of [['P',-16.695,3.875,3.875],['S',6.285,16.695,7.435]]){
    // Both long legs face the drive bottom. Their hooks flank a 2.41 mm air gap.
    const blade=u2Shape('sata:'+id,[[-.535,0],[-.535,-4.6],[-.235,-4.9],
      [.315,-4.9],[.615,-4.6],[.615,0]],hi-lo);
    sl(plug,blade,resin,0,hi,0).rotation.x=Math.PI/2;
    const hook=u2Shape('sata:hook',[[-.535,0],[-1.635,0],[-1.635,-4.60],
      [-1.335,-4.90],[-.235,-4.9],[-.535,-4.6]],1.15);
    sl(plug,hook,resin,0,key,0).rotation.x=Math.PI/2;
  }
  // Coined, chamfered tips: long grounds / pre-charge leads precede the
  // short pads by 0.50 mm. The P4/P12 springs also reach 0.50 mm farther.
  u2Lands((y,plane,wide,long)=>{
    if(!wide)return;
    const len=long?4.40:3.90;
    const land=u2Shape('sata:land'+len,[[.22,-.42],[-len+.13,-.42],[-len,-.29],
      [-len,.29],[-len+.13,.42],[.22,.42]],.08);
    sl(plug,land,gold,plane+.08,y,0).rotation.y=-Math.PI/2;
  });
}

// A pierced fold backed by the drive's silver mounting tabs. The tapered
// rings seat the four low-profile heads below the chassis guide clearance.
function sataBottomFlange(deck,side){
  const flange=u2Shape('sata:flange',[[-57,-2.7],[-55,-4.91],[46,-4.91],
    [47,-3.91],[47,4.99],[-57,4.99]],.95,[[-43.85,0,2.68],[32.75,0,2.68]]);
  const lip=sl(deck,flange,qn,-6.375,side*30.86,0);
  lip.rotation.y=-Math.PI/2;lip.scale.y=side;
  const seat=sataTurning('seat',[[1.64,-.95],[2.68,-.95],[2.68,0],[2.54,0],[1.64,-.86],[1.64,-.95]]);
  for(const z of [-43.85,32.75])sl(deck,seat,Ke,-7.325,side*30.86,z).rotation.z=Math.PI/2;
}
function sataTurning(name,profile){
  const id='sata:lathe:'+name;
  let geometry=Vr.get(id);
  if(!geometry){
    geometry=new $r(profile.map(p=>new it(...p)),16);
    Vr.set(id,geometry);
  }
  return geometry;
}
function sataBolt(deck,key,y,z){
  const bolt=joint(deck,key,-7.325,y,z,(g,p)=>{
    // Full thread travel at 0.5 mm per turn, then lift straight clear.
    const turn=Math.min(p/.62,1);
    g.rotation.z=Math.PI/2;g.rotation.y=turn*11*Math.PI;
    g.position.x-=turn*2.75+Math.max(0,(p-.62)/.38)*13.25;
    g.visible=p<.998;
  },[0,.15,0]);
  bolt.rotation.order='ZYX';bolt.rotation.z=Math.PI/2;
  sataScrewBody(bolt);
  // A right-hand, 0.5 mm pitch ridge, visible when removing the SSD.
  let thread=Vr.get('sata:thread');
  if(!thread){
    const xyz=[],faces=[];
    for(let i=0;i<=48;i++){
      const a=i*Math.PI/5,y=-3.42+i*.05;
      for(const [r,dy] of [[1.31,-.12],[1.465,0],[1.31,.12]])
        xyz.push(r*Math.cos(a),y+dy,-r*Math.sin(a));
      if(i)for(const k of [3*i-3,3*i-2])faces.push(k,k+3,k+4,k,k+4,k+1);
    }
    thread=new Ye();thread.setAttribute('position',new he(xyz,3));thread.setIndex(faces);
    thread.computeVertexNormals();Vr.set('sata:thread',thread);
  }
  sl(bolt,thread,Ln,0,0,0);
  target(deck,key+'/hole',-7.325,y,z);
}
function sataScrewBody(bolt){
  const shank=sataTurning('m3',[[0,-3.70],[1.14,-3.70],[1.35,-3.48],
    [1.35,-.91],[1.53,-.91],[2.38,-.10],[2.38,-.045],[0,-.045]]);
  sl(bolt,shank,Ce,0,0,0);
  // The cross is an opening with a dark floor, not a decal over the head.
  let face=Vr.get('sata:phillips');
  if(!face){
    const head=new Zs(),slot=new Gs();
    head.absarc(0,0,2.38,0,Math.PI*2,false);
    for(const [j,[u,v]] of [[-.35,1.69],[.35,1.69],[.35,.57],[.57,.35],[1.69,.35],
      [1.69,-.35],[.57,-.35],[.35,-.57],[.35,-1.69],[-.35,-1.69],[-.35,-.57],
      [-.57,-.35],[-1.69,-.35],[-1.69,.35],[-.57,.35],[-.35,.57]].entries())
      slot[j?'lineTo':'moveTo'](u,v);
    slot.closePath();head.holes.push(slot);
    face=new vs(head,{depth:.19,bevelEnabled:false,curveSegments:8});Vr.set('sata:phillips',face);
  }
  sl(bolt,face,Ln,0,-.045,0).rotation.x=-Math.PI/2;
  yt(bolt,Pe,0,-.032,0,1.79,.022,'y',16);
}

// MNL-2614 p.46, fig. 3-8 and the 05-SC97335 ABS insert:
// https://www.supermicro.com/manuals/superserver/4U/MNL-2614.pdf#page=46
// https://i.ebayimg.com/images/g/42wAAeSwTVxpYOzt/s-l1600.jpg
// All dimensions below are fitted to the carrier. The dummy and its hardware
// stay on the deck during service, with no SSD joint or loose screw targets.
function driveFiller(deck,nvme,pinX,pinZ,labels){
  const resin=kt(0xd9d6bf,.04,.63),rim=kt(0xe8e5d3,.04,.63),shade=kt(0xc4c1ac,.04,.63);
  const slab=(id,mat,x,depth,outline,holes=[])=>{
    const m=sl(deck,trayStamp('filler:'+id,outline,holes,depth),mat,x,0,0);
    m.rotation.y=-Math.PI/2;return m;
  };
  if(nvme){
    // MCP-220-00167-0B has an open centre, raised lip and four side sockets.
    // https://www.ebay.com/itm/255977730110 (views 1–4 and 9)
    const loop=(length,width,r)=>{
      const points=[];
      for(const [j,[a,b]] of [[1,1],[-1,1],[-1,-1],[1,-1]].entries())
        for(let i=0;i<=5;i++){
          const t=(j+i/5)*Math.PI/2;
          points.push([-5.55+a*(length/2-r)+r*Math.cos(t),b*(width/2-r)+r*Math.sin(t)]);
        }
      return points;
    };
    const window=loop(58.2,39.6,4.9);
    slab('frame',resin,-5.25,1.32,loop(87.8,69.6,1.2),[window]);
    slab('lip',rim,-2.24,3.01,loop(61.1,42.5,6.35),[window]);
    const wall=u2Shape('filler:rail',[[-5.25,-48.26],[-.52,-48.26],[-.52,37.16],[-5.25,37.16]],
      1.35,pinZ.map(z=>[pinX,z,1.36]));
    const lug=u2Shape('filler:lug',[[-5.25,-3.06],[-.52,-3.06],[-.52,3.06],[-5.25,3.06]],
      4.1,[[pinX,0,1.36]]);
    for(const s of Li){
      sl(deck,wall,resin,0,s>0?34.8:-33.45,0).rotation.x=Math.PI/2;
      for(const z of pinZ){
        sl(deck,lug,resin,0,s>0?33.45:-29.35,z).rotation.x=Math.PI/2;
        yt(deck,rim,-2.94,s*29.35,z,3.05,4.62,'x');
      }
      C(deck,resin,-2.89,0,-5.55+s*43.29,4.72,67.02,1.22,.22);
      yt(deck,shade,-5.225,s*10.9,30,3.07,.06,'x',24);
    }
    return;
  }

  // The six arched vents at each end turn the corner into the floor.
  // Keep the rear row well in front of the live backplane guideposts.
  const floor=[],bottom=-6.34,top=-4.94;
  for(const s of Li){
    const z=s<0?-49.4:37.86,wall=[[bottom,-33.45]],notches=[[z,-33.45]];
    for(let j=0;j<6;j++){
      const y=(j-2.5)*8.36,r=s<0?[3.3,2.88,1.58,1.58,2.88,3.3][j]:1.58;
      wall.push([bottom,y-r]);notches.push([z,y-r]);
      for(let k=0;k<=8;k++){
        const a=Math.PI*k/8,v=y-r*Math.cos(a);
        wall.push([-3.66+r*Math.sin(a),v]);
        notches.push([z-s*(1.44+r*Math.sin(a)),v]);
      }
      wall.push([bottom,y+r]);notches.push([z,y+r]);
    }
    wall.push([bottom,33.45],[6.18,33.45],[6.18,30.6],[5.8,30],[4.1,29.6],[3.62,28.9],
      [3.62,-28.9],[4.1,-29.6],[5.8,-30],[6.18,-30.6],[6.18,-33.45]);
    notches.push([z,33.45]);
    floor.push(...(s<0?notches:notches.reverse()));
    sl(deck,u2Shape('filler:vents'+s,wall,1.42),resin,0,0,s<0?z-1.42:z);
  }
  slab('floor',resin,top,top-bottom,floor);
  // Recessed sides with sloping inner walls and five transverse stiffeners.
  const rib=u2Shape('filler:rib',[[bottom,27.54],[bottom,34.8],[4.9,34.8],[4.9,31.4]],.98);
  const ramp=u2Shape('filler:ramp',[[bottom,27.05],[bottom,28.59],[4.9,32.45],[4.9,30.91]],62.2);
  for(const s of Li){
    sl(deck,ramp,resin,0,0,-36.65).scale.y=s;
    for(let j=-2;j<=2;j++)sl(deck,rib,shade,0,0,-6.04+j*10.35).scale.y=s;
    C(deck,rim,5.54,s*32.9,-5.55,1.28,3.8,62.2,.27);
    for(const [a,b] of [[-50.82,-36.65],[25.55,39.28]])
      C(deck,resin,-.08,s*34.125,(a+b)/2,12.52,1.35,b-a,.36);
    for(const z of pinZ){
      const y=s*30.86;
      yt(deck,resin,-2.19,y,z,2.55,5.5,'x',20);
      yt(deck,rim,.73,y,z,2.15,.34,'x',20);
      const screw=Xe(deck,-7.325,y,z);
      screw.rotation.z=Math.PI/2;sataScrewBody(screw);
    }
  }
  // Shallow mould impressions and raised material legend on the inside.
  if(!labels.filler){
    const marks=Js(49,55,10,c=>{
      c.lineWidth=.28;c.font='bold 2.6px Arial';c.textAlign='center';
      for(const [d,color] of [[.18,'#aaa791'],[0,'#efecdb']]){
        c.save();c.translate(d,d);c.fillStyle=c.strokeStyle=color;
        c.beginPath();c.roundRect(3.2,4.2,42.6,10,5);c.stroke();
        for(const x of [8.3,24.5,40.7]){
          c.beginPath();c.arc(x,27.2,4.93,0,2*Math.PI);c.stroke();
          for(let j=0;j<12;j++){
            c.save();c.translate(x,27.2);c.rotate(j*Math.PI/6);
            c.fillRect(-.14,3.18,.28,1.1);c.restore();
          }
        }
        c.fillText('05-SC97335-XX00C001',24.5,38.3);
        c.fillText('MATERIAL:ABS',24.5,43.1);
        c.restore();
      }
    },.04,.63);
    marks.alphaTest=.4;labels.filler=marks;
  }
  const mark=Wr(deck,labels.filler,top+.044,0,4,49,55);
  mark.rotation.y=Math.PI/2;mark.rotateZ(-Math.PI/2);
}

// SFF-8639 rev 2.2, figures 5-1..5-5 and table 6-1. All offsets
// measured from tongue datums A and B. Use one layout for both halves.
function u2Lands(emit){
  const row=(count,start,step,plane,wide,long,first=[])=>{
    for(let j=0;j<count;j++)
      emit(start+j*step,plane,wide,long.includes(j),first.includes(j));
  };
  row(15,-15.875,1.27,-.615,true,[2,3,5,8,9,10,11,12],[3,11]); // P15..P1
  row(6,3.08,.8,-1.635,false,[]);                              // E6..E1
  row(7,8.255,1.27,-.615,true,[0,3,6]);                       // S7..S1
  row(9,-15.72,.8,.615,false,[3,6]);                          // E25..E17
  row(21,-8.52,.8,.615,false,[0,3,6,9,12,14,17,20]);          // S28..S8
  row(10,8.28,.8,.615,false,[1,4,7]);                         // E16..E7
}
// Reuse each extrusion on the four NVMe carriers. Axes of the sketch
// are XY for the socket, XZ for the rails, ZY for the drive underside.
function u2Shape(id,outline,depth,bores=[]){
  const name='u2:'+id;
  let geom=Vr.get(name);
  if(!geom){
    const s=new Zs();
    outline.forEach(([x,y],j)=>s[j?'lineTo':'moveTo'](x,y));s.closePath();
    for(const [x,y,r] of bores){
      const h=new Gs();h.absarc(x,y,r,0,2*Math.PI,true);s.holes.push(h);
    }
    geom=new vs(s,{depth,bevelEnabled:false,curveSegments:8});Vr.set(name,geom);
  }
  return geom;
}
function u2TrayFlange(deck,side){
  // The folded shelf leaves the centre open. The four punched holes
  // line up with the unused M3 bottom bores, not the clip pivots.
  const rail=u2Shape('flange',[[-56,-2.7],[-54,-4.3],[42.8,-4.3],[42.8,4.3],[-53.5,4.3],[-56,2.1]],
    .8,[[-43.85,0,2.04],[32.75,0,2.04]]);
  sl(deck,rail,qn,-6.6,side*30.86,0).rotation.y=-Math.PI/2;
}
function u2DriveBody(ssd,shell,trim,nickel,black,gold){
  const box=(...v)=>C(ssd,...v),zs=[-37.15,39.45],mid=-1.05;
  const face=(geo,material,x,y=0,z=0)=>{
    const slab=sl(ssd,geo,material,x,y,z);slab.rotation.y=-Math.PI/2;return slab;
  };
  const edge=kt(0x101115,.29,.55),anodized=kt(0x282a30,.49,.42),resin=kt(0x454951,.15,.51);
  const round=(z,y,r=1.45)=>{
    const points=[];
    for(const [a,b,t] of [[1,1,0],[-1,1,1],[-1,-1,2],[1,-1,3]])
      for(let i=0;i<=4;i++){
        const angle=Math.PI*(t+i*.25)/2;
        points.push([mid+a*(z-r)+Math.cos(angle)*r,b*(y-r)+Math.sin(angle)*r]);
      }
    return points;
  };
  // The connector end has an offset cutaway at the height of the PCB.
  // The end shoulders clear the socket walls, the shroud clears its guideposts.
  const arm=[[-51.15,-32.39],[-51.15,-26.54],[-44.75,-26.54],[-44.75,16.94],
    [-51.15,16.94],[-51.15,32.39],[49.05,32.39],[49.05,-32.39]];
  face(u2Shape('ps:base',arm,3.60),shell,.36);
  box(shell,3.47,0,mid,6.22,64.78,100.2);
  box(kt(0x25653a,.28,.47),.265,-4.8,-47.15,.17,36.55,4.8);
  const wall=u2Shape('ps:wall',[[-6.49,-50.40],[-5.74,-51.15],[6.58,-51.15],[6.58,49.05],
    [-5.77,49.05],[-6.49,48.33],[-6.49,32.3],[-4.95,30.88],[-4.95,-31.82],
    [-6.49,-33.27]],2.535,zs.map(z=>[-3.6,z,1.43]));
  const shoe=u2Shape('ps:shoe',[[-6.51,-4.02],[6.43,-4.52],[6.43,4.52],[-6.51,4.02]],.04,[[-3.6,0,1.43]]);
  const footOutline=[[-4.07,4.064],[-4.07,0]];
  for(let i=1;i<=12;i++)footOutline.push([-4.07*Math.cos(Math.PI*i/12),-3.89*Math.sin(Math.PI*i/12)]);
  footOutline.push([4.07,4.064]);
  const foot=u2Shape('ps:foot',footOutline,.067,[[0,0,1.43]]);
  for(const d of [-1,1]){
    sl(ssd,wall,shell,0,d>0?34.925:-32.39,0).rotation.x=Math.PI/2;
    for(const z of zs){
      sl(ssd,shoe,nickel,0,d>0?34.965:-34.925,z).rotation.x=Math.PI/2;
      face(foot,nickel,-6.51,d*30.86,z).scale.y=d;
      yt(ssd,edge,-3.6,d*32.397,z,1.424,.021,'y',20);
      yt(ssd,edge,-3.263,d*30.86,z,1.426,.044,'x',20);
    }
  }
  // Fourteen deep, straight air channels. Leave the ends of the outside
  // channels short of the four bare aluminium mounting ears.
  const holes=[],mounts=[];
  for(const d of [-1,1])for(const z of zs)mounts.push([z,d*30.86,1.43]);
  for(let i=0;i<14;i++){
    const y=(i-6.5)*4.76,v=Math.abs(y),a=v>26?-32.75:-37.32,b=31.12;
    const h=i===0||i===13?1.31:1.52;
    holes.push([[a+.25,y-h],[b-.21,y-h],[b,y-h+.21],[b,y+h-.21],
      [b-.21,y+h],[a+.25,y+h],[a,y+h-.25],[a,y-h+.25]]);
  }
  face(trayStamp('ps:fins',arm,holes,3.27,mounts),anodized,-3.24);
  for(let i=-6;i<=6;i++){
    const y=i*4.76,start=Math.abs(i)===6?-32.86:-37.36;
    box(trim,-6.525,y,(31.1+start)/2,.035,1.28,31.1-start);
  }
  // At the mouth of the socket the plastic extends over the lower shell.
  box(resin,-5.80,-4.8,-45.67,.63,42.62,1.88,.14);
  box(resin,-5.80,.25,-44.39,.63,5.04,.85,.08);
  face(u2Shape('ps:seam',round(49.9,34.70),.19),edge,6.77);
  const bolts=[[-46.23,20.67,3.62],[35.65,20.67,3.62],...zs.map(z=>[z,-29.08,3.62])];
  face(u2Shape('ps:lid',round(50.04,34.84),1.13,bolts),trim,7.90);
  for(const [z,y] of bolts){
    yt(ssd,edge,6.93,y,z,3.60,.22,'x',28);
    yt(ssd,shell,7.10,y,z,3.11,.26,'x',24);
    yt(ssd,black,7.33,y,z,2.49,.45,'x',24);
    yt(ssd,edge,7.573,y,z,.85,.045,'x',12);
    for(let i=0;i<3;i++)box(edge,7.574,y,z,.046,.59,2.57).rotation.x=i*Math.PI/3;
  }
  for(const d of [-1,1])box(edge,5.39,d*30.65,49.066,1.87,1.74,.06);
  // Plug datum C is 8.45 mm ahead of the PCB face at full insertion.
  const plug=Xe(ssd,-2.94,-4.8,-46.55);
  C(plug,black,0,0,.98,5.05,36.75,1.64);
  C(plug,resin,0,0,.08,5.05,36.75,.16);
  // Chamfer on the nose and a 4.85 mm wide raised key on the P/S face.
  const blade=u2Shape('blade',[[-.535,0],[-.535,-4.6],[-.235,-4.9],[.235,-4.9],[.535,-4.6],[.535,0]],33.43);
  sl(plug,blade,resin,0,16.715,0).rotation.x=Math.PI/2;
  const key=u2Shape('key',[[-.53,0],[-1.555,0],[-1.555,-4.5],[-1.155,-4.9],[-.23,-4.9],[-.53,-4.6]],4.85);
  sl(plug,key,resin,0,7.505,0).rotation.x=Math.PI/2;
  u2GuideEars(plug,resin,nickel);
  u2Lands((y,plane,wide,long)=>{
    const span=long?4.4:3.9;
    const half=wide?.42:.225,tip=wide?.12:.08;
    const pad=u2Shape('ps:pad'+half+':'+span,[[.06,-half],[-span+tip,-half],[-span,-half+tip],
      [-span,half-tip],[-span+tip,half],[.06,half]],.08);
    sl(plug,pad,gold,plane>0?plane:plane+.08,y,0).rotation.y=-Math.PI/2;
  });
}
function u2GuideEars(plug,black,nickel){
  // The guide wells are open at the nose. Their blind ends are recessed
  // behind datum C, in the two end cutouts of the moulding.
  for(const d of [-1,1]){
    C(plug,black,0,d*20.965,-1.55,5.05,.8,6.7);
    for(const s of [-1,1])C(plug,black,s*2.125,d*19.47,-1.55,.8,2.19,6.7);
    C(plug,black,1.28,d*18.635,-1.55,.92,.52,6.7);
    C(plug,black,0,d*19.47,1.67,3.45,2.19,.26);
    C(plug,nickel,-2.548,d*19.47,-.99,.07,1.24,1.74);
  }
}
function u2Socket(n,x,resin,gold){
  // SFF-8639, figure 5-5. 8.15 mm vertical socket, 5.2 mm well.
  const g=Xe(n,x,38.7,245.8),box=(...v)=>C(g,...v);
  box(resin,0,0,1.475,5.52,44.73,2.95);
  box(resin,1.87,0,5.55,1.78,36.19,5.2);
  box(resin,-2.44,0,5.55,.64,36.19,5.2);
  for(const [a,b] of [[-18.095,2.60],[7.56,18.095]])box(resin,-1.55,(a+b)/2,5.55,1.14,b-a,5.2);
  for(const d of [-1,1]){
    box(resin,0,d*17.47,5.55,4.46,1.25,5.2);
    box(Re,0,d*22.365,1.10,3.34,.35,2.2);
    // Tapered blind-mate guideposts, centred on ±19.625 mm.
    const pin=u2Shape('guide',[[2.95,-.59],[8.65,-.59],[9.61,-.16],[9.61,.16],[8.65,.59],[2.95,.59]],1.9);
    sl(g,pin,resin,.95,d*19.625,0).rotation.y=-Math.PI/2;
  }
  u2Lands((y,plane,wide,long,first)=>{
    const d=Math.sign(plane),a=Math.abs(plane),w=wide?.4:.35;
    const z=first?6.75:6.25; // P4/P12 are 0.5 mm closer to the mouth.
    // A bent stamped leaf. Keep the tangent patch flat and both edges
    // solid. A seven-point section is shared across all 24 sockets.
    const path=[[a+.39,2.93],[a,z-.08],[a,z+.08],[a+.31,z+.74],
      [a+.41,z+.70],[a+.10,z],[a+.49,2.93]];
    const spring=u2Shape('leaf:'+plane+':'+w+':'+z,path.map(([u,v])=>[d*u,v]),w);
    sl(g,spring,gold,0,y+w/2,0).rotation.x=Math.PI/2;
  });
}
