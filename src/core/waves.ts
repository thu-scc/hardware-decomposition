import type {Blueprint} from './blueprint.js'
import type {Step} from './planner.js'

// Group only independent instances of the same operation. Show one example
// before the remaining parallel instances. The per-playback set dies here.
export function waves(b:Blueprint,steps:readonly Step[]):Step[][]{
  const key=(step:Step)=>{
    const {key,to}=step.action
    const part=b.parts.get(key)
    const type=part?.batch??part?.kind??key.replace(/\d+/g,'#')
    return type+'|'+(to==='bench'||to==='open'?'out':'in')
  }
  const shown=new Set<string>(),done=new Set<number>(),result:Step[][]=[]
  while(done.size<steps.length){
    const first=steps.findIndex((_,i)=>!done.has(i))
    const type=key(steps[first])
    const batch:number[]=[first]
    if(shown.has(type))for(let i=first+1;i<steps.length;i++){
      if(!done.has(i)&&key(steps[i])===type&&steps[i].needs.every(n=>done.has(n)))batch.push(i)
    }
    shown.add(type)
    result.push(batch.map(i=>steps[i]))
    for(const i of batch)done.add(i)
  }
  return result
}
