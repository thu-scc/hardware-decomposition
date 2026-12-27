import type {Blueprint} from './blueprint.js'
import type {Step} from './planner.js'
import {removalGroups} from './removal-groups.js'

// Interchangeable screws face the camera according to the occupied hole.
// Keep the first demonstration per type, then work on one face at a time.
function screwFace({from,action:{to}}:Step){
  const hole=(to==='bench'?from:to)?.match(/^(brace|fanframe|cage|bpframe)-1\/hole(\d+)$/)
  if(!hole)return
  const n=Number(hole[2])
  if(hole[1]==='bpframe')return n===1?'left':n===2?'right':'bottom'
  return n<=2?'left':'right'
}

export function waves(b:Blueprint,steps:readonly Step[]):Step[][]{
  const key=(step:Step)=>{
    const {key,to}=step.action
    const part=b.parts.get(key)
    const type=part?.batch??part?.kind??key.replace(/\d+/g,'#')
    return type+'|'+(to==='bench'||to==='open'?'out':'in')
  }
  const {blocks,ordinary}=removalGroups(b,steps)
  const shown=new Set<string>(),done=new Set<number>(),result:Step[][]=[]
  const ready=(i:number)=>steps[i].needs.every(n=>done.has(n))
  while(done.size<steps.length){
    // Wait for every member of the stage, e.g. clear the second parked
    // RAID lead before opening the remaining 23 sets of DIMM catches.
    let batch:number[]|undefined
    for(const {stages,prerequisites} of blocks){
      if(!prerequisites.every(i=>done.has(i)))continue
      const stage=stages.find(group=>group.some(i=>!done.has(i)))
      if(stage&&stage.every(i=>done.has(i)||ready(i))){
        batch=stage.filter(i=>!done.has(i))
        break
      }
    }
    // A partial service plan may interleave two groups' prerequisites.
    // Split only if necessary, and still honour the original edges.
    batch??=[steps.findIndex((_,i)=>!done.has(i)&&ready(i))]
    const first=batch[0]
    if(first<0)throw Error('动作计划存在未解决的依赖')
    if(ordinary.has(first)){
      const type=key(steps[first])
      if(shown.has(type))for(let i=first+1;i<steps.length;i++){
        if(ordinary.has(i)&&!done.has(i)&&key(steps[i])===type&&ready(i))batch.push(i)
      }
      shown.add(type)
    }
    // Only separate opposite faces of a batch. Interchangeable fasteners
    // take their facing from the current hole, captive ones from the lever.
    const faces=new Map<string,Step[]>()
    for(const i of batch){
      const step=steps[i]
      const face=b.levers.get(step.action.key)?.face??screwFace(step)??'common'
      if(!faces.has(face))faces.set(face,[])
      faces.get(face)!.push(step)
    }
    result.push(...faces.values())
    for(const i of batch)done.add(i)
  }
  return result
}
