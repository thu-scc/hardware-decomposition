import {waves} from './waves.js'
import type {Blueprint,World,Action,Problem} from './blueprint.js'
import {execute} from './action.js'
import {plan,type Goal,type Intent,type Step} from './planner.js'

export type Result={status:'complete'|'cancelled'|'stale'|'interrupted'}|{status:'blocked';reason:string;problem?:Problem}
export type Animation=(from:World,to:World,step:Step,index:number,total:number,count:number)=>Promise<void>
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
  async direct(action:Action,animate?:Animation):Promise<Result>{
    return this.run([{action,label:'',needs:[]}],animate)
  }
  async auto(goals:readonly Goal[],intent:Intent,confirm:Confirm,animate?:Animation):Promise<Result>{
    const p=plan(this.model,this.#world,goals,intent)
    if(!p.ok)return {status:'blocked',reason:p.reason}
    if(p.removals.length&&!await confirm(p.removals))return {status:'cancelled'}
    if(this.#world!==p.start)return {status:'stale'}
    return this.run(p.steps,animate,true)
  }
  private async run(steps:Step[],animate?:Animation,batch=false):Promise<Result>{
    if(this.#running)return {status:'blocked',reason:'请先完成当前动作'}
    this.#running=true
    this.#takeover=false
    try{
      let i=0
      const groups=batch?waves(this.model,steps):steps.map(step=>[step])
      for(const group of groups){
        let next=this.#world
        for(const step of group){
          const result=execute(this.model,next,step.action)
          if(!result.ok){
            const problem=result.check.issues.find(issue=>issue.level==='physical')??result.check.issues[0]
            return {status:'blocked',reason:problem.reason,problem}
          }
          next=result.world
        }
        if(animate)await animate(this.#world,next,group[0],i,steps.length,group.length)
        this.#world=next
        i+=group.length
        if(this.#takeover)return {status:'interrupted'}
      }
      return {status:'complete'}
    }finally{this.#running=false}
  }
}
