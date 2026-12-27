import type {Blueprint,Context} from '../core/blueprint.js'
import {gpuPositions as positions,gpuPowerProblem,feedObstructions,prepareGpuFeeds} from './gpu-power.js'
import {numbers,clearGpuSlots,boardFixed,secureHoles,daughter,indexOfSlot,activeSlot} from './server-parts.js'

const seat=(i:number)=>daughter+'/slot'+i
const windowHole=(i:number,side:string)=>i===6?'nic-1/hole':i===8&&side===''?'raid-1/hole':'chassis/rear'+i+side
const link=(i:number)=>daughter+'/link'+i
const pair=(i:number)=>Math.floor(positions.indexOf(i)/2)
const caps=(id:string)=>numbers(3).map(n=>id+'/cap'+n)
const links=(i:number)=>numbers(3).map(n=>link(pair(i)*3+n))

export function accelerators(b:Blueprint,raid:boolean){
  const rail=(c:Context)=>{c.lid();boardFixed(c)}
  const plateHole=(i:number,side:string)=>i===8&&!raid?'chassis/rear8':windowHole(i,side)
  function hardware(id:string,i:number,side:string){
    const hole=plateHole(i,side),name='S'+i+side
    b.slot(hole,name+' 固定孔','rear-screw','chassis')
    b.part(id,name+' 固定螺钉','rear-screw',hole,{group:'fasteners'})
  }
  const oneWide=[5,7,...raid?[]:[8],13]
  let counter=0
  function plate(slot:string,installed:boolean){
    const id='blank-'+(++counter)
    b.part(id,'PCIe 挡板 '+counter,'blank',installed?slot:'bench',{group:'body'})
    return id
  }
  for(const i of oneWide){
    b.slot(seat(i),'S'+i+' 后窗','blank','chassis')
    hardware(plate(seat(i),true)+'/bolt',i,'')
  }
  for(const [j,i] of positions.entries()){
    const id='gpu-'+(j+1),y='wire-'+(21+j)
    b.slot(seat(i),'PCIe S'+i,['gpu','blank'],daughter)
    b.slot(seat(i)+'B','S'+i+' 后窗 B','blank','chassis')
    b.part(id,'H100 · '+(j+1),'gpu',seat(i),{group:'gpu',description:'80 GB 双宽被动散热卡。装卡前先取下三只保护盖，待两张卡和三片桥都对齐再锁紧后窗。'})
    hardware(id+'/bolt-1',i,'A')
    hardware(id+'/bolt1',i,'B')
    plate(seat(i),false);plate(seat(i)+'B',false)
    for(const n of numbers(3)){
      const h=id+'/cap'+n
      b.slot(h,b.name(id)+' · NVLink '+n,'cap',id)
      b.part('cap-'+(j*3+n),'NVLink 保护盖 '+(j*3+n),'cap','bench',{group:'gpu',accessory:true})
    }
    b.slot(id+'/power',b.name(id)+' · 16 针','gpu-power',id,{requiresMountedOwner:true})
    b.part(y+'/pull',(21+j)+' 号线 · GPU 端','gpu-power',id+'/power',{group:'wire'})
    for(const [d,suffix] of ['lift','liftB'].entries()){
      const num=2*j+1+d,slot='main-1/gpu'+num
      // The drawing leaves GPU_PWR9/10 unused between the two banks.
      b.slot(slot,'GPU_PWR'+(num>8?num+2:num),'gpu-feed','main-1',{requiresMountedOwner:true})
      b.part(y+'/'+suffix,(21+j)+' 号线 · 分支 '+(d?'B':'A'),'gpu-feed',slot,{group:'wire'})
    }
    b.cable(y,(21+j)+' 号 GPU 供电 Y 线',[y+'/pull',y+'/lift',y+'/liftB'])
  }
  for(const i of numbers(12)){
    const name='卡对 '+Math.ceil(i/3)+' · 桥 '+('ABC'[(i-1)%3])
    b.slot(link(i),name,'bridge',daughter)
    b.part('bridge-'+i,'NVLink 桥 '+i,'bridge',link(i),{group:'gpu'})
  }
  plate(seat(6),false)
  if(raid)plate(seat(8),false)

  b.rule('blank',c=>{
    c.lid()
    const slot=activeSlot(c),i=Number(slot.match(/slot(\d+)/)?.[1])
    const side=positions.includes(i)?slot.endsWith('B')?'B':'A':''
    if(c.out)c.empty(plateHole(i,side),'先卸下挡板固定螺钉')
    else if(side==='B'&&c.at(seat(i))?.startsWith('gpu-'))c.empty(seat(i),'双宽卡占用相邻后窗')
  })
  // Only fitted cards need power. Follow the actual slot and harness
  // after cross-installation, including both forks of its supply lead.
  b.policy('gpu-ready',c=>{
    const cards=positions.map(i=>{
      const key=c.at(seat(i))
      return key&&b.parts.get(key)?.kind==='gpu'?key:undefined
    })
    if(!cards.some(Boolean))return
    const plugs=prepareGpuFeeds(c,cards)
    for(const [n,card] of cards.entries()){
      if(!card)continue
      const i=positions[n]
      c.retain.push({key:card,to:seat(i)})
      for(const side of ['A','B'])c.fill(plateHole(i,side),'开机前固定 S'+i+' 的两颗后窗螺钉','procedure')
      const expected=plugs.get(card),reason='开机前接好 S'+i+' 的 GPU 供电线'
      if(expected)c.need(expected,card+'/power',reason,'safety')
      else c.fill(card+'/power',reason,'safety')
      const plug=c.at(card+'/power'),lead=plug&&b.parts.get(plug)?.owner
      if(lead)for(const end of b.cables.get(lead)!.ends)c.present(end,'开机前接好 S'+i+' 的两路主板供电','safety')
    }
    // A temporary extraction disconnects the 16-pin end too. Restore
    // compatible existing connections after all cards are back in place,
    // before a fresh routing pass could treat those leads as unassigned.
    for (const [card, key] of plugs) {
      const to = card + '/power'
      if (c.s[key] === to) c.retain.push({key, to})
    }
    c.present('brace-1','开机前复位 GPU 固定横梁','procedure')
    secureHoles(c,'brace-1',4)
  })
  b.rule('gpu',c=>{
    rail(c)
    const i=indexOfSlot(activeSlot(c))
    c.need('brace-1','bench','先移走 GPU 固定横梁')
    if(c.out){
      c.empty(c.key+'/power','按住锁舌断开 16 针供电')
      for(const k of links(i))c.empty(k,'取下连接两张卡的 NVLink 桥')
      for(const side of ['A','B'])c.empty(plateHole(i,side),'先卸后窗固定螺钉')
    }else{
      secureHoles(c,daughter,4)
      c.empty(seat(i)+'B','请先卸下另一片后窗挡板')
      for(const k of caps(c.key))c.empty(k,'在工作台取下 NVLink 保护盖')
    }
  })
  b.rule('cap',c=>c.need(activeSlot(c).split('/')[0],'bench','保护盖只能在卡离机后取放'))
  b.rule('bridge',c=>{
    rail(c)
    const n=indexOfSlot(activeSlot(c)),p=Math.floor((n-1)/3)*2
    for(const i of positions.slice(p,p+2)){
      c.fill(seat(i),'先装入同组的两张 H100','physical','gpu')
      const card=c.at(seat(i))
      if(card&&b.parts.get(card)?.kind!=='gpu')c.empty(seat(i),'先取下后窗挡板')
      if(!c.out)for(const side of ['A','B'])c.empty(plateHole(i,side),'装桥前先松开两张卡的固定螺钉','procedure')
    }
  })
  b.rule('rear-screw',c=>{
    c.lid()
    const slot=activeSlot(c),i=Number(slot.match(/rear(\d+)/)?.[1])
    const card=c.at(seat(i))
    if(!c.out){
      if(card&&b.parts.get(card)?.kind==='gpu'){
        // A lone card cannot take a bridge. Tightening its screws must
        // not silently install a second card from the workbench.
        const mate=c.at(seat(positions[positions.indexOf(i)^1]))
        if(mate&&b.parts.get(mate)?.kind==='gpu')
          for(const k of links(i))c.fill(k,'先装好配对的三片 NVLink 桥，再固定卡','procedure')
      }else c.fill(seat(i)+(slot.endsWith('B')?'B':''),'先对齐后窗挡板')
    }
  })
  for(const kind of ['gpu-power','gpu-feed'])b.rule(kind,c=>{
    if(c.out)return
    const problem=gpuPowerProblem(b,c.s,b.parts.get(c.key)!.owner!,c)
    if(problem)c.issues.push(problem)
  })
  b.rule('gpu-power',c=>{
    c.lid()
    if(!c.out){
      const id=c.to.split('/')[0]
      if(c.s[id]!=='bench'){
        const i=indexOfSlot(c.s[id]), mate=positions[positions.indexOf(i)^1]
        // Fitting the second card's first screw can require adding
        // bridges, temporarily releasing screws on both cards. Keep
        // those bindings through a single auto-corrected plug as well.
        for(const n of [i,mate])for(const side of ['A','B']){
          const hole=plateHole(n,side), screw=c.at(hole)
          if(screw)c.retain.push({key:screw,to:hole})
          else if(n===i)c.fill(hole,'先固定后窗再接 GPU 供电','procedure')
        }
      }
    }
  })
  b.rule('gpu-feed',c=>{
    c.lid()
    c.present('main-1','先装回供电板所在的主板')
    c.need('brace-1','bench','先移开横跨主板供电插座的 GPU 固定横梁')
    if(c.s[daughter]!=='bench')boardFixed(c)
    const feed=activeSlot(c)
    clearGpuSlots(c,feedObstructions(feed),b.name(feed)+' 的锁舌')
  })
}
