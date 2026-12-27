import type {Blueprint} from './blueprint.js'
import type {Step} from './planner.js'

type Operation = [family:string, unit:string, stage:number]
type Block = {stages:number[][]; prerequisites:number[]}

// A unit is the assembly being demonstrated. Read the occupied socket at
// the instant of removal, never an interchangeable part's serial number.
function operation(b:Blueprint,steps:readonly Step[],i:number):Operation|undefined{
  const {action:{key,to},from,needs}=steps[i]
  if(to!=='bench'&&to!=='open')return
  const part=b.parts.get(key),kind=part?.kind,loom=part?.owner
  const socket=from?.split('/')[0]
  if(kind==='pcie-top'||kind==='pcie-root'){
    const channel=from?.match(/\/mcio(\d+)$/)
    if(channel){
      // Adjacent A/B channels share a slot. Missing channel numbers
      // between the banks don't affect the pairing or the order.
      return ['signal',String(Math.ceil(Number(channel[1])/2)),kind==='pcie-top'?0:1]
    }
  }
  if(loom&&(kind==='gpu-power'||kind==='gpu-feed'))return ['power',loom,kind==='gpu-power'?0:1]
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
    if(sink)return ['cooler',sink.action.key,0]
  }
  const spring=key.match(/^sink-\d+\/bolt(\d+)$/)
  if(spring)return ['cooler',owner,7-Number(spring[1])]
  if(kind==='sink')return ['cooler',key,7]
  if(kind?.startsWith('screw-inner-')||kind?.startsWith('screw-jumper-'))return [kind.split('-')[1],owner,0]
  if(kind?.startsWith('inner-')||kind?.endsWith('-flange'))return [owner.split('-')[0],owner,1]
  if(kind?.startsWith('outer-'))return ['inner',owner.replace('outer-','inner-'),2]
}

// Keep each family at its first position in the plan. Demonstrate the
// fullest remaining unit first, then repeat each stage across the rest.
export function removalGroups(b:Blueprint,steps:readonly Step[]){
  const ordinary=new Set<number>(),blocks:Block[]=[]
  const families=new Map<string,{block:Block;units:Map<string,number[]>}>()
  // Keep the original grouping for repairs that also mount parts. The
  // transit from the rack to its service stop is part of a full strip.
  const installing=steps.some(({action:{key,to}})=>to!=='bench'&&b.parts.has(key)&&!b.parts.get(key)!.transit)
  const operations=steps.map((_,i)=>installing?undefined:operation(b,steps,i))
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
    const entries=[...units].sort(([a,x],[z,y])=>y.length-x.length||
      (family==='signal'||family==='gpu-bolts'||family==='links'?Number(a)-Number(z):0))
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
