import type {Stage} from '../rendering/index.js'
import type {Animation} from '../core/session.js'
import type {Playback} from '../interaction/view.js'
import type {Action,Blueprint,World} from '../core/blueprint.js'
import {shotTitle,strokeDuration} from './sequence.js'

export class Player{
  speed=1
  paused=false
  private current:Playback|null=null
  private wake?:()=>void
  private restore?:()=>number
  constructor(private stage:Stage,private notify:(state:Playback|null)=>void){}
  pause(paused:boolean){
    if(paused&&!this.paused&&this.current)this.restore=this.stage.suspendAction()
    this.paused=paused
    if(this.current)this.notify({...this.current,paused})
    if(!paused)this.wake?.()
  }
  takeover(){
    this.restore=undefined
    if(this.current)this.stage.endAction(true)
    this.pause(false)
  }
  clear(){
    if(this.current)this.stage.endAction(true)
    this.current=null
    this.restore=undefined
    this.pause(false)
    this.notify(null)
  }
  // Run the real mechanical path only as far as contact. Keep the same
  // interpolation on the way back so the plug or card returns to its seat
  // (or its pad), including when the user has exchanged identical parts.
  async attempt(b:Blueprint,from:World,preview:World,{key,to}:Action,contact:(id:string)=>Promise<void>,
      signal?:AbortSignal){
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    const inserting=b.slots.has(to)&&!b.parts.get(key)?.transit
    const target=inserting?to:key
    const travel=this.stage.frameAction([target],{destination:to,moving:[key],after:preview,contact:true,instant:reduced})
    const part=b.parts.get(key)
    // PCIe lift starts at .09. At .13 the contacts have travelled
    // about 3 mm of the 114 mm vertical stroke, in either direction.
    const card=part&&['gpu','nic','raid'].includes(part.kind)
    // The PSU clears the cage at .5. Stop before the transfer to the bench.
    const psu=part?.kind==='psu'&&!inserting
    const limit=psu ? .5 : card?(inserting ? .87 : .13):
      part?.owner?(inserting ? .87 : .28):(inserting ? .95 : .22)
    const move=(start:number,end:number,ms:number)=>new Promise<void>(resolve=>{
      let elapsed=0,last=performance.now()
      const frame=(now:number)=>{
        if(signal?.aborted){resolve();return}
        elapsed+=Math.min(55,Math.max(0,now-last))*this.speed
        last=now
        const t=Math.min(1,elapsed/ms)
        this.stage.transition(from,preview,key,start+(end-start)*t)
        if(t===1)resolve()
        else requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
    })
    try{
      if(travel)await new Promise<void>(resolve=>{
        const timer=setTimeout(resolve,travel)
        signal?.addEventListener('abort',()=>{clearTimeout(timer);resolve()},{once:true})
      })
      if(signal?.aborted)return
      const duration=psu?1360:inserting?860:390
      if(!reduced)await move(0,limit,duration)
      else if(psu)this.stage.transition(from,preview,key,limit)
      if(!signal?.aborted)await contact(reduced?target:key)
      if(!reduced)await move(limit,0,duration)
    }finally{
      this.stage.render(from)
      this.stage.endAction(true)
    }
  }
  animate(b:Blueprint,auto:boolean):Animation{
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    return async(from,to,step,index,total,group)=>{
      // With reduced motion there are no preceding animation poses.
      // Frame the last actual installation after an automatic repair.
      if(reduced&&auto){
        if(index+1===total&&b.slots.has(step.action.to)&&!b.parts.get(step.action.key)?.transit){
          this.stage.render(from)
          this.stage.frameAction([step.action.to],{moving:[step.action.key],destination:step.action.to,after:to,instant:true})
          this.stage.endAction(true)
        }
        return
      }
      const {key,to:destination}=step.action
      const duration=strokeDuration(b,group)
      const targets=group.map(({action:a})=>a.key!=='chassis'&&b.slots.has(a.to)?a.to:a.key)
      const moving=group.map(({action})=>action.key)
      const frameShot=()=>this.stage.frameAction(targets,{destination,moving,after:to,instant:reduced})
      if(auto){
        this.current={title:shotTitle(b,from,group),done:index+1,total,paused:false}
        this.notify(this.current)
      }
      // Camera travel uses real time. Speed changes only advance the
      // mechanism once the complete group is framed and unobstructed.
      const reframe=auto||this.stage.guideOutOfView?.(key,destination)
      const travel=reframe?frameShot():0
      if(reduced){
        if(reframe)this.stage.endAction(true)
        return
      }
      let last=performance.now(),arrive=last+travel
      let elapsed=auto?-(travel?120:65):0,drawn=0
      await new Promise<void>(resolve=>{
        const frame=(now:number)=>{
          if(this.paused){
            this.wake=()=>{
              this.wake=undefined
              last=arrive=performance.now()
              requestAnimationFrame(frame)
            }
            return
          }
          if(this.restore){
            const travel=this.restore()
            this.restore=undefined
            last=arrive=performance.now()+travel
            requestAnimationFrame(frame)
            return
          }
          // The renderer's flight uses the same RAF timestamps. Let it
          // present the last settled frame before counting the first stroke.
          if(now<=arrive){last=arrive;requestAnimationFrame(frame);return}
          elapsed+=Math.min(65,Math.max(0,now-last))*this.speed
          last=now
          const progress=Math.min(1,elapsed/duration)
          if(progress>drawn){
            // Joints and paths already ease their individual ranges. A
            // second whole-shot smoothstep compresses the actual release.
            this.stage.transition(from,to,key,progress)
            drawn=progress
          }
          if(elapsed<duration+(auto?70:0))requestAnimationFrame(frame)
          else resolve()
        }
        requestAnimationFrame(frame)
      })
      if(reframe&&!auto)this.stage.endAction(true)
    }
  }
}
