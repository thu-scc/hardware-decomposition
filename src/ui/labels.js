// Every confirmed surface keeps its own pin. Share one text leader for
// nearby peers with the same function, splitting cables and disk types.
function pinFamily(id){
 const [kind,k]=id.split('-');
 if(kind==='drive')return (isNvmeBay(+k-1)?'u2':'sata')+(driveLoaded(+k-1)?'Disk':'Tray');
 if(kind==='wire')return 'lead-'+(+k===37||+k===38?'cooling':deskNode(id));
 return kind;
}
const pinTitles={u2Disk:'U.2 SSD',u2Tray:'U.2 空托架',sataDisk:'SATA SSD',sataTray:'SATA 空托架',
 raid:'S8 阵列卡',nic:'CX-7 网卡',ocp:'OCP 光纤网卡',riser:'后置转接板',blank:'PCIe 挡板',brace:'GPU 横梁',
 'lead-under':'子板底面线','lead-cooling':'散热器引线'};
const smallTitles={inlet:'进风测温线',backplane:'背板',bpframe:'背板架',intake:'网罩',cage:'盘笼',battery:'纽扣电池',main:'主板',daughter:'子板',cover:'上盖',fanframe:'风扇架',gpu:'H100',bridge:'NVLink',
 dimm:'DDR5',sink:'散热器',raid:'阵列卡',nic:'CX-7',ocp:'OCP',riser:'转接板',blank:'挡板',brace:'横梁',
 fan:'风扇',psu:'电源',u2Tray:'U.2 空架',sataTray:'SATA 空架','lead-under':'底面线','lead-signal':'PCIe 线','lead-cooling':'散热器线'};
function pinTitle(family,id,compact){
 return compact&&smallTitles[family]||pinTitles[family]||
  (family.startsWith('lead-')?batchNames[family.slice(5)]:es(id).name);
}
function pinIndex(id){
 const [k,v]=id.split('-');
 if(k==='jumper')return jumperPort(id);
 if(k==='intake')return intakeNames[v-1][0];
 if(k==='drive')return Sh(+v-1);
 if(k==='wire')return Sh(v);
 if(k==='dimm')return dimmName(+v).replace('-DIMM','·');
 if(k==='blank')return 'S'+blankHomes[v-1][2];
 if(k==='bridge')return String(Math.floor((+v-1)/3)+1)+bridgeKey[(+v-1)%3];
 return es(id).count>1?v:'';
}
function nv(stage,select){
 const layer=document.getElementById('labels'),tip=document.getElementById('hover-name');
 const calls=new Map(),pins=new Map(),svgNS='http://www.w3.org/2000/svg';
 const dots=document.createElement('div');
 dots.className='pin-layer';dots.setAttribute('aria-hidden','true');layer.append(dots);
 let anchors=[],state,hot=null,highlight=null;
 const hits=[],safe=[];
 let boundsKey,mountBottom;
 // These are fixed overlay controls, measured only when layout changes.
 function exclusions(w,h){
  const key=[w,h,state.rack,state.railStage,state.extended,state.selected,state.blocked,currentOp(state)?.key,state.busy,!!state.railLab,stage.className].join('/');
  if(boundsKey===key)return;
  boundsKey=key;safe.length=0;mountBottom=0;
  for(const item of ['.model-title','.mount-controls','.toolbar','#context-view']){
   const el=document.querySelector(item);
   if(!el.offsetWidth||item==='.model-title'&&state.selected)continue;
   let x=el.offsetLeft,y=el.offsetTop;
   if(item==='.toolbar'){x=(w-el.offsetWidth)/2;y+=el.closest('.dock').offsetTop}
   const box=[x-5,y-5,x+el.offsetWidth+5,y+el.offsetHeight+5];
   if(item==='.mount-controls')mountBottom=box[3];
   safe.push(box);
  }
 }
 const under=(boxes,x,y,dx,dy)=>boxes.some(b=>x+dx>=b[0]&&x-dx<=b[2]&&y+dy>=b[1]&&y-dy<=b[3]);
 function light(family){
  if(highlight===family)return;
  highlight=family;
  for(const [key,v] of calls)v.root.classList.toggle('hot',family===key);
  for(const v of pins.values())v.classList.toggle('lit',!!family&&v.dataset.family===family);
 }
 function marker(family){
  let c=calls.get(family);
  if(c)return c;
  const root=document.createElement('div'),button=document.createElement('button');
  root.className='marker';
  const svg=document.createElementNS(svgNS,'svg'),path=document.createElementNS(svgNS,'path');
  svg.setAttribute('aria-hidden','true');svg.append(path);root.append(svg,button);
  button.onpointerenter=()=>light(family);
  button.onpointerleave=()=>light(null);
  button.onfocus=()=>light(family);
  button.onblur=()=>light(null);
  button.onclick=()=>{
   const id=deskOwner(state,button.dataset.pin);
   select(id,!onMat(state,id),button.dataset.pin);
  };
  layer.insertBefore(root,dots);c={root,button,path};calls.set(family,c);
  return c;
 }
 function draw(){
  const w=stage.clientWidth,h=stage.clientHeight,small=w<935||h<490;
  exclusions(w,h);hits.length=0;
  const boxes=safe.slice();
  if(workRect)boxes.push(workRect);
  const portrait=w<585&&h>w*.76,phone=w<550||h<445;
  // Both portrait rows and side columns position labels by their centres.
  const halfHeight=small?13:15,baseTop=phone?78:h<510?83:112;
  const top=Math.max(baseTop,mountBottom+halfHeight);
  const bottom=h-(phone?76:h<510?94:126);
  // The safety preamble reuses the lid as a camera anchor only.
  const selected=currentOp(state)?.reminder?null:state.selected;
  const playing=!!state.batchMotion;
  const familyOf=id=>state.batchMotion?.stage==='drive'&&id.startsWith('drive-')?'drive':pinFamily(id);
  const visible=state.labels&&!state.solo&&(playing||browsingMat(state)||!(currentOp(state)?.key&&!state.blocked&&!state.exploded));
  const points=visible?anchors.filter(p=>p.x>=3&&p.x<=w-3&&p.y>=3&&p.y<=h-3&&!under(boxes,p.x,p.y,2,2)):[];
  const families=new Map(),live=new Set(),leaders=new Set();
  const dense=small||points.length>80;
  dots.classList.toggle('dense',dense);
  for(const p of points){
   const family=familyOf(p.id);
   if(!families.has(family))families.set(family,[]);
   families.get(family).push(p);
   live.add(p.id);
  }
  for(const [id,v] of pins)if(!live.has(id)){v.remove();pins.delete(id)}
  const entries=[];
  for(const [family,list] of families){
   const mean=list.reduce((v,p)=>v+p.x,0)/list.length;
   let best,score=-Infinity,area=0;
   for(const p of list){
    area+=p.area;
    const weight=p.id===selected?1e7:Math.log2(1+p.area)*8-Math.abs(mean-p.x)*.05+
      Math.abs(w*.5-p.x)*.09-Math.max(0,top-p.y,p.y-bottom)*.4;
    if(weight>score){best=p;score=weight}
   }
   // A plate occupies very few pixels beside a dual-slot card. Keep the
   // visible rear service points labelled on a pulled-out rack as well.
   const rear=state.rack&&state.extended&&['blank','nic','raid'].includes(family);
   entries.push({...best,family,size:list.length,rank:best.id===selected?1e9:rear?1e6+area:area});
  }
  const gap=small?30:35;
  const columns=Math.max(2,Math.floor((w-10)/88));
  // Use the spare gap above the model before dropping a portrait row.
  const rowTop=Math.max(baseTop,top-gap);
  const rows=portrait?Math.max(1,Math.floor((bottom-rowTop-w*.56)/2/gap)):Math.max(0,Math.floor((bottom-top)/gap)+1);
  const capacity=rows*(portrait?columns:1);
  // Reserve a text callout for each visible hardware category before
  // filling remaining space with cable functions and individual bay types.
  const kinds=new Set(),unique=[],extra=[];
  for(const q of entries.sort((a,b)=>b.rank-a.rank)){
   const kind=q.id.split('-')[0];
   (kinds.has(kind)?extra:unique).push(q);kinds.add(kind);
  }
  const chosen=unique.concat(extra).slice(0,capacity*2);
  chosen.sort((a,b)=>portrait?a.y-b.y:a.x-b.x);
  const split=portrait?Math.ceil(chosen.length/2):Math.max(chosen.length-capacity,Math.min(capacity,chosen.filter(q=>q.x<w/2).length));
  const keys=new Set(chosen.map(q=>q.family));
  for(const [key,c] of calls)if(!keys.has(key)){c.root.remove();calls.delete(key)}
  function place(q,x,y,side){
   const {family,id,size}=q,c=marker(family),name=pinTitle(family,id,small);
   const title=Dn(id),role=state.batchMotion?.role;
   const text=role==='sample'?'示范 · '+name+' '+pinIndex(id):
    role==='rest'?name+' ×'+state.batchMotion.activeIds.length:name+(size>1&&!playing?' ×'+size:'');
   c.button.disabled=playing;
   const width=small?92:128;
   const x0=x-(side<0?width:side?0:width/2);
   c.root.hidden=!!workRect&&under([workRect],x0+width/2,y,width/2,halfHeight);
   if(c.root.hidden)return;
   boxes.push([x0,y-halfHeight,x0+width,y+halfHeight]);
   if(c.button.textContent!==text)c.button.textContent=text;
   c.button.dataset.pin=id;c.button.title=title+(size>1?'，同类可见 '+size+' 件':'');
   c.button.setAttribute('aria-label','选择'+title);
   c.button.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate('+(side<0?'-100%':side===0?'-50%':'0')+',-50%)';
   c.root.classList.toggle('selected',id===selected);
   c.root.classList.toggle('compact',small);
   c.root.classList.toggle('hot',family===highlight);
   const reach=side===0||side*(q.x-x)>-12;
   const start=reach?'M'+(x+side*22)+' '+y+'v'+(q.y>y?16:-16):'M'+x+' '+y+'h'+Math.round(fi.clamp((q.x-x)*.3,-22,22));
   c.path.setAttribute('d',start+'L'+Math.round(q.x)+' '+Math.round(q.y));
   leaders.add(id);
  }
  for(const left of [true,false]){
   const col=left?chosen.slice(0,split):chosen.slice(split);
   if(!col.length)continue;
   if(portrait){
    const count=Math.ceil(col.length/columns);
    col.sort((a,b)=>a.x-b.x);
    const tracks=Array.from({length:Math.ceil(col.length/count)},(_,j)=>
      col.slice(j*count,(j+1)*count).sort((a,b)=>a.y-b.y));
    for(let row=0;row<count;row++){
     const list=tracks.map(a=>a[row]).filter(Boolean);
     const y=left?top+row*gap:bottom-(count-row-1)*gap;
     list.forEach((q,j)=>place(q,Math.round((j+.5)*w/list.length),y,0));
    }
    continue;
   }
   col.sort((a,b)=>a.y-b.y);
   const pitch=fi.clamp((bottom-top)/Math.max(1,col.length-1),gap,Math.min(h*.16,gap+15));
   let last=top-pitch;
   const inset=Math.min(w*.33,small?94:134);
   const aims=col.map((q,i)=>{
    const spread=(i-(col.length-1)/2)*Math.min(15,pitch/3);
    const y=fi.clamp(q.y+spread,last+pitch,bottom-(col.length-i-1)*pitch);
    last=y;
    return Math.round(y);
   });
   // A zoomed tray can extend into either label column. Find an ordered
   // arrangement that avoids covering the pin centres, without DOM reads.
   const near=points.filter(p=>(left?p.x:w-p.x)<inset+12);
   if(!playing&&near.length){
    const step=3,space=small?27:30,free=bottom-top-(col.length-1)*space;
    const slots=1+Math.max(0,Math.floor(free/step)),choices=[];
    let costs=new Float32Array(slots);
    for(let i=0;i<col.length;i++){
     const choice=new Int16Array(slots),next=new Float32Array(slots);
     let best=0;
     for(let j=0;j<slots;j++){
      const y=top+i*space+j*step;
      if(costs[j]<costs[best])best=j;
      choice[j]=best;
      let cost=costs[best]+Math.abs(aims[i]-y);
      for(const p of near){
       const dist=Math.abs(p.y-y);
       if(dist<(small?17:19))cost+=p.id===col[i].id?800:60;
       else if(dist<(small?22:24))cost+=9;
      }
      next[j]=cost;
     }
     choices.push(choice);costs=next;
    }
    let j=costs.indexOf(Math.min(...costs));
    for(let i=col.length-1;i>=0;i--){
     aims[i]=top+i*space+j*step;j=choices[i][j];
    }
   }
   col.forEach((q,i)=>place(q,left?inset:w-inset,aims[i],left?-1:1));
  }
  // Numeric pins are used only where the actual projected spacing permits.
  // They pass pointer gestures through to the ray-tested 3D surface.
  for(const p of points){
   const {id,x,y}=p,family=familyOf(id);
   let v=pins.get(id);
   if(!v){
    v=document.createElement('span');v.dataset.id=id;v.dataset.family=family;
    dots.append(v);pins.set(id,v);
   }
   let badge=playing?'':pinIndex(id);
   const half=badge.length*3.3+4.5;
   if(badge&&(w<700&&points.length>32||p.area<90||x<half||x>w-half||y<9||y>h-9||under(boxes,x,y,half+3,10)||points.some(a=>a!==p&&Math.abs(a.y-y)<18&&Math.abs(a.x-x)<half*2+1)))badge='';
   if(v.textContent!==badge)v.textContent=badge;
   // Dense unnumbered dots are only 4.5 px across. Their old 8 px
   // squares intercepted the neighbouring socket through empty corners.
   const radius=leaders.has(id)?dense?3.5:4.5:dense?2.25:3;
   if(!playing)hits.push({x,y,id,rx:badge?half:radius,ry:badge?7.5:radius,round:!badge});
   v.className='part-pin'+(badge?' indexed':leaders.has(id)?' pin-head':'')+
      (id===hot||id===selected?' active':'')+(family===highlight?' lit':'');
   v.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-50%)';
  }
 }
 return {
  render(s){
   if(s.batchMotion!==state?.batchMotion)anchors=[];
   state=s;tip.hidden=true;hot=highlight=null;draw()
  },
  pin(x,y){
   let d=Infinity,id=null;
   for(const q of hits){
    const dx=Math.abs(x-q.x),dy=Math.abs(y-q.y);
    if(dx>q.rx||dy>q.ry)continue;
    const r2=dx*dx+dy*dy;
    if(r2<d&&(!q.round||r2<=q.rx*q.rx)){d=r2;id=q.id}
   }
   return id;
  },
  project(list){anchors=list;if(state)draw()},
  hover(hit){
   const id=hit?.id??null;
   if(hot!==id){
    pins.get(hot)?.classList.remove('active');hot=id;
    pins.get(id)?.classList.add('active');light(id?pinFamily(id):null);
   }
   tip.hidden=!hit;
   if(!hit)return;
   tip.textContent=hit.title||Dn(id);
   const x=fi.clamp(hit.x+14,8,stage.clientWidth-tip.offsetWidth-8);
   tip.style.transform='translate('+x+'px,'+(hit.y>48?hit.y-42:hit.y+14)+'px)';
  }
 };
}
