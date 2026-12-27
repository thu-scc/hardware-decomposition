import type {Stage} from '../rendering/index.js'
import type {Animation} from '../core/session.js'
import type {Playback} from '../interaction/view.js'
import type {Blueprint} from '../core/blueprint.js'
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
  animate(b:Blueprint,auto:boolean):Animation{
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    return async(from,to,step,index,total,group)=>{
      if(reduced)return
      const {key,to:destination}=step.action
      const duration=strokeDuration(b,group)
      const targets=group.map(({action:a})=>a.key!=='chassis'&&b.slots.has(a.to)?a.to:a.key)
      const moving=group.map(({action})=>action.key)
      const frameShot=()=>this.stage.frameAction(targets,{destination,moving,after:to})
      if(auto){
        this.current={title:shotTitle(b,from,group),done:index+1,total,paused:false}
        this.notify(this.current)
      }
      // Camera travel uses real time. Speed changes only advance the
      // mechanism once the complete group is framed and unobstructed.
      const reframe=auto||this.stage.guideOutOfView?.(key,destination)
      const travel=reframe?frameShot():0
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
