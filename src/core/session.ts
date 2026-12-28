import {waves} from './waves.js'
import type {Blueprint,World,Action,Problem} from './blueprint.js'
import {actions,execute} from './action.js'
import {plan,type Goal,type Intent,type Step,type Plan} from './planner.js'

export type Result={status:'complete'|'cancelled'|'stale'|'interrupted'}|{status:'blocked';reason:string;problem?:Problem}
export type Animation=(from:World,to:World,step:Step,index:number,total:number,group:readonly Step[])=>Promise<void>
// The preview is render-only. It never enters the planner, occupancy
// cache for the live snapshot, or the committed state of this session.
export type Attempt=(from:World,preview:World,action:Action,problem:Problem,issues:readonly Problem[])=>Promise<void>
export type Confirm=(removals:readonly string[])=>Promise<boolean>

// The live snapshot can only be replaced by a validated load or one committed
// atomic stroke. The speculative result of a plan is never installed wholesale.
export class Session {
  #world:World
  #running=false
  #takeover=false
  constructor(readonly model:Blueprint,initial:World){
    this.#world=model.snapshot(initial)
  }
  get world(){return this.#world}
  get running(){return this.#running}
  takeover(){if(this.#running)this.#takeover=true}
  load(snapshot:World){
    if(this.#running)throw Error('当前动作尚未完成')
    this.#world=this.model.snapshot(snapshot)
  }
  async direct(action:Action,animate?:Animation,attempt?:Attempt):Promise<Result>{
    return this.run([[{action,label:'',needs:[]}]],animate,attempt)
  }
  async auto(goals:readonly Goal[],intent:Intent,confirm:Confirm,animate?:Animation,prepared?:(steps:Step[])=>void):Promise<Result>{
    if(this.#running)return {status:'blocked',reason:'请先完成当前动作'}
    const p=plan(this.model,this.#world,goals,intent)
    if(!p.ok)return {status:'blocked',reason:p.reason}
    const groups=this.schedule(p)
    prepared?.(p.steps)
    if(p.removals.length&&!await confirm(p.removals))return {status:'cancelled'}
    if(this.#world!==p.start)return {status:'stale'}
    return this.run(groups,animate)
  }
  // A DAG is a presentation optimisation. Validate its proposed reordering
  // before showing the prompt. A valid serial plan is always a safe fallback.
  private schedule(p:Plan):Step[][]{
    const groups=waves(this.model,p.steps)
    const serial=()=>p.steps.map(step=>[step])
    let current=p.start
    for(const group of groups)for(const step of group){
      const check=execute(this.model,current,step.action)
      if(!check.ok)return serial()
      current=check.world
    }
    return Object.keys(current).every(key=>current[key]===p.result[key])?groups:serial()
  }
  private async run(groups:Step[][],animate?:Animation,attempt?:Attempt):Promise<Result>{
    if(this.#running)return {status:'blocked',reason:'请先完成当前动作'}
    this.#running=true
    this.#takeover=false
    try{
      for(const [index,group] of groups.entries()){
        let next=this.#world
        for(const step of group){
          const result=execute(this.model,next,step.action)
          if(!result.ok){
            const {issues,changes}=result.check
            const problem=issues.find(p=>p.level==='safety')??issues[0]
            // Reachable controls and compatible, vacant seats support a reversible
            // attempt even with covers, fasteners or other dependencies in place.
            // Arbitrary IDs, conflicting occupancy and incompatible fits do not.
            if(attempt&&actions(this.model,this.#world,step.action.key).some(a=>a.to===step.action.to))
              await attempt(this.#world,Object.freeze({...this.#world,...changes}),step.action,problem,issues)
            return {status:'blocked',reason:problem.reason,problem}
          }
          next=result.world
        }
        if(animate)await animate(this.#world,next,group[0],index,groups.length,group)
        this.#world=next
        if(this.#takeover)return {status:'interrupted'}
      }
      return {status:'complete'}
    }finally{this.#running=false}
  }
}
