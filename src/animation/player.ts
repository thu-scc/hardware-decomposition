import type {Stage} from '../rendering/index.js'
import type {Animation} from '../core/session.js'
import type {Playback} from '../interaction/view.js'
import type {Blueprint} from '../core/blueprint.js'
import {describe} from '../core/action.js'

export class Player{
  speed=1
  paused=false
  private current:Playback|null=null
  private wake?:()=>void
  constructor(private stage:Stage,private notify:(state:Playback|null)=>void){}
  pause(paused:boolean){
    this.paused=paused
    if(this.current)this.notify({...this.current,paused})
    if(!paused)this.wake?.()
  }
  clear(){this.pause(false);this.current=null;this.notify(null)}
  animate(b:Blueprint,auto:boolean):Animation{
    let focusRegion=''
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    return async(from,to,step,index,total,count)=>{
      if(reduced)return
      const {key,to:destination}=step.action
      const name=step.label||describe(b,from,step.action)
      this.current={title:name+(count>1?' · 同组共 '+count+' 件':''),done:index,total,paused:false}
      if(auto)this.notify(this.current)
      const anchor=destination!=='bench'&&b.slots.has(destination)?destination:key
      const region=key.replace(/\d+/g,'')
      const guide=auto&&region!==focusRegion
      if(guide){
        const at=this.stage.anchor(anchor)
        if(!at||at.x<80||at.y<70||at.x>innerWidth-450||at.y>innerHeight-200)this.stage.focus(anchor)
        focusRegion=region
      }
      const duration=key==='chassis'?1550:count>1?840:/bolt|screw|hole/.test(key)?820:670
      let value=guide?-150:0
      await new Promise<void>(resolve=>{
        let last=performance.now()
        const frame=(now:number)=>{
          if(this.paused){
            this.wake=()=>{this.wake=undefined;last=performance.now();requestAnimationFrame(frame)}
            return
          }
          value+=Math.min(100,Math.max(0,now-last))*this.speed
          last=now
          const t=Math.max(0,Math.min(1,value/duration))
          this.stage.transition(from,to,key,t*t*(3-2*t))
          if(t<1)requestAnimationFrame(frame)
          else resolve()
        }
        requestAnimationFrame(frame)
      })
    }
  }
}
