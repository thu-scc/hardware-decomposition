import type {Blueprint} from './blueprint.js'
import type {Step} from './planner.js'

type Operation = [family:string, unit:string, stage:number]
type Block = {stages:number[][]; prerequisites:number[]}

// Work along one rail at a time. Jumping across the chassis between
// every hook or screw would hide the relationship between the strokes.
function railOperation(key:string,install:boolean):Operation|undefined{
  const [side,op]=key.split('/')
  if(/^inner-\d+$/.test(side)){
    const stage=op==='slide'?1:op?.startsWith('bolt')?Number(op.slice(-1))+1:0
    return ['inner',side,install?stage:3-stage]
  }
  if(/^outer-\d+$/.test(side)&&(!op||op==='front'||op==='reach'||op==='rear')){
    const stage=op==='rear'?3:op==='reach'?2:op==='front'?1:0
    return ['outer',side,install?stage:3-stage]
  }
}

// A unit is the assembly being demonstrated. Read the occupied socket at
// the instant of removal, never an interchangeable part's serial number.
function operation(b:Blueprint,steps:readonly Step[],i:number):Operation|undefined{
  const {action:{key,to},from,needs}=steps[i]
  if(to!=='bench'&&to!=='open')return
  if(/^(inner|outer)-/.test(key))return railOperation(key,false)
  const part=b.parts.get(key),kind=part?.kind,loom=part?.owner
  const socket=from?.split('/')[0]
  if(kind==='pcie-top'||kind==='pcie-root'){
    const channel=from?.match(/\/mcio(\d+)$/)
    if(channel){
      // Adjacent A/B channels share a slot. Missing channel numbers
      // between the banks don't affect the pairing or the order.
      const n=Number(channel[1]),slot=Math.ceil(n/2)+(n>10?3:0)
      return ['signal',String(slot),kind==='pcie-top'?0:1]
    }
  }
  // The card has to leave between the 16-pin plug and the two board
  // plugs. Group each side of the Y separately to avoid a cyclic batch.
  if(loom&&(kind==='gpu-power'||kind==='gpu-feed'))return [kind,loom,0]
  if(kind==='blank'&&from)return ['blank',from,1]
  if(kind==='rear-screw'){
    const hole=from?.match(/^chassis\/rear(\d+)([AB]?)$/)
    if(hole){
      const seat='daughter-1/slot'+hole[1]+(hole[2]==='B'?'B':'')
      if(!hole[2]||steps.some(s=>s.from===seat&&b.parts.get(s.action.key)?.kind==='blank'))
        return ['blank',seat,0]
      return ['gpu-bolts',hole[1],0]
    }
  }
  if(kind==='bridge'){
    const link=from?.match(/\/link(\d+)$/)
    if(link)return ['links',String(Math.ceil(Number(link[1])/3)),0]
  }
  if(loom&&kind&&/-(near|far)$/.test(kind))return [kind.split('-')[0],loom,kind.endsWith('-far')?0:1]

  const owner=key.split('/')[0]
  if(/^drive-\d+\/handle$/.test(key))return ['tray',owner,0]
  if(part?.batch==='tray')return ['tray',key,1]
  if(/^drive-\d+\/(left|right)$/.test(key))return ['nvme',owner,0]
  if(kind?.startsWith('screw-drive-')&&socket)return ['sata',socket,0]
  if((kind==='sata'||kind==='nvme')&&socket)return [kind,socket,1]
  if(/^dimm-\d+\/(front|rear)$/.test(key))return ['memory',owner,0]
  if(kind==='dimm'&&from)return ['memory',from.replace(/^.*\/dimm/,'dimm-'),1]
  if(/^wire-\d+\/lock\/b$/.test(key))return ['socket',key,0]
  if(kind==='fan-socket'){
    const clamp=needs.map(n=>steps[n].action.key).find(id=>id.endsWith('/lock/b'))
    return ['socket',clamp??key,1]
  }

  // The six captive screws on each cooler have a prescribed diagonal
  // order. Never run the next cooler one turn behind the example.
  if(kind==='cooler-pwm'){
    const sink=steps.find(step=>b.parts.get(step.action.key)?.kind==='sink'&&step.needs.includes(i))
    if(sink)return [sink.action.key,sink.action.key,0]
  }
  const spring=key.match(/^sink-\d+\/bolt(\d+)$/)
  if(spring)return [owner,owner,7-Number(spring[1])]
  if(kind==='sink')return [key,key,7]
  if(kind?.startsWith('screw-jumper-'))return [kind.split('-')[1],owner,0]
  if(kind?.endsWith('-flange'))return [owner.split('-')[0],owner,1]
}

// On the way in the destination determines the unit. Closing catches
// follows insertion and each cooler is tightened on its own processor.
function installation(b:Blueprint,steps:readonly Step[],i:number):Operation|undefined{
  const {key,to}=steps[i].action
  if(to==='bench'||to==='open')return
  if(/^(inner|outer)-/.test(key))return railOperation(key,true)
  const part=b.parts.get(key),kind=part?.kind
  const owner=key.split('/')[0],seat=to.split('/')[0]
  if(kind==='pcie-top'||kind==='pcie-root'){
    const channel=Number(to.match(/\d+$/)?.[0])
    return ['signal-in',String(Math.ceil(channel/2)),kind==='pcie-root'?0:1]
  }
  if(kind==='gpu-feed')return ['feed-in',part!.owner!,key.endsWith('/liftB')?1:0]
  if(kind==='bridge')return ['links',String(Math.ceil(Number(to.match(/\d+$/)?.[0])/3)),0]
  const rear=to.match(/^chassis\/rear(\d+)([AB]?)$/)
  if(kind==='blank')return ['blanks-in',to,0]
  if(rear){
    const slot='daughter-1/slot'+rear[1]+(rear[2]==='B'?'B':'')
    if(!rear[2]||steps.some(s=>s.action.to===slot&&b.parts.get(s.action.key)?.kind==='blank'))
      return ['blanks-in',slot,1]
    return ['gpu-bolts',rear[1],0]
  }
  if(kind==='sata'||kind==='nvme')return [kind,seat,0]
  if(kind?.startsWith('screw-drive-'))return ['sata',seat,1]
  if(/^drive-\d+\/(left|right)$/.test(key))return ['nvme',owner,1]
  if(part?.batch==='tray')return ['tray',key,0]
  if(/^drive-\d+\/handle$/.test(key))return ['tray',owner,1]
  if(kind==='dimm')return ['memory',to.replace(/^.*\/dimm/,'dimm-'),0]
  if(/^dimm-\d+\/(front|rear)$/.test(key))return ['memory',owner,1]
  if(kind==='cpu')return ['processor',to,0]
  const frame=key.match(/^cpu-(\d+)\/(rail|force|bolt)$/)
  if(frame)return ['processor','main-1/cpu'+frame[1],1+['rail','force','bolt'].indexOf(frame[2])]
  const spring=key.match(/^sink-\d+\/bolt(\d+)$/)
  if(kind==='sink'||spring){
    const slot=kind==='sink'?to:steps.find(s=>s.action.key===owner)?.action.to
    if(slot)return ['processor',slot.replace('/sink','/cpu'),4+Number(spring?.[1]??0)]
    return [owner,owner,Number(spring![1])]
  }
  if(kind==='cooler-pwm')return ['processor','main-1/cpu'+(Number(to.match(/\d+$/)?.[0])-8),11]
}

// Keep each family at its first position in the plan. Demonstrate the
// fullest remaining unit first, then repeat each stage across the rest.
export function removalGroups(b:Blueprint,steps:readonly Step[]){
  const ordinary=new Set<number>(),blocks:Block[]=[]
  const families=new Map<string,{block:Block;units:Map<string,number[]>}>()
  // Keep the original grouping for repairs that also mount parts. The
  // transit from the rack to its service stop is part of a full strip.
  const installing=steps.some(({action:{key,to}})=>to!=='bench'&&b.parts.has(key)&&!b.parts.get(key)!.transit)
  const mixed=installing&&steps.some(s=>s.action.to==='bench'&&!b.parts.get(s.action.key)?.transit)
  const classify=installing?installation:operation
  const operations=steps.map((_,i)=>mixed?undefined:classify(b,steps,i))
  for(const [i,op] of operations.entries()){
    if(!op){ordinary.add(i);blocks.push({stages:[[i]],prerequisites:[]});continue}
    const [family,id]=op
    let series=families.get(family)
    if(!series){
      series={block:{stages:[],prerequisites:[]},units:new Map()}
      families.set(family,series)
      blocks.push(series.block)
    }
    if(!series.units.has(id))series.units.set(id,[])
    series.units.get(id)!.push(i)
  }
  for(const [family,{block,units}] of families){
    // A complete lower pair cannot be the example while a partial
    // upper pair still covers it. Find the units that can finish first
    // without relying on an action reserved for the repeat stage.
    const blocked=new Set<string>()
    for(const [unit,indices] of units)for(const i of indices)for(const n of steps[i].needs){
      const dependency=operations[n]
      if(dependency?.[0]===family&&dependency[1]!==unit)blocked.add(unit)
    }
    const entries=[...units].sort(([a,x],[z,y])=>Number(blocked.has(a))-Number(blocked.has(z))||y.length-x.length||
      // Demonstrate an exposed top fold (S4, then S12), never pull
      // the lowest pair through the anchored bank above it.
      (family==='signal'?(Number(z)-1)%4-(Number(a)-1)%4||Number(a)-Number(z):
        family==='gpu-bolts'||family==='links'?Number(a)-Number(z):0))
    const addStages=(indices:number[])=>{
      const stages:number[][]=[]
      for(const i of indices)(stages[operations[i]![2]]??=[]).push(i)
      for(const stage of stages)if(stage)block.stages.push(stage)
    }
    addStages(entries[0][1])
    addStages(entries.slice(1).flatMap(([,indices])=>indices))
    // Resolve shared access first so an unrelated clearance doesn't
    // interrupt the example or split the remaining units into subgroups.
    const members=new Set(block.stages.flat())
    const outside=new Set<number>()
    for(const i of members)for(const n of steps[i].needs)if(!members.has(n))outside.add(n)
    block.prerequisites=[...outside]
  }
  return {blocks,ordinary}
}
