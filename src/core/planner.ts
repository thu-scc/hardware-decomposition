import {Blueprint, type World, type Action, type Problem} from './blueprint.js'
import {execute,describe,inspect} from './action.js'

export type Goal=Action // 'mounted' accepts any compatible position, 'filled' any compatible occupant
export type Step={action:Action;label:string;needs:number[];from?:string}
export type Plan={ok:true;steps:Step[];result:World;removals:string[];start:World}
export type Failure={ok:false;reason:string}
export type Intent='assemble'|'remove'
type Trial={action:Action;label:string;from:string;reads:Set<string>;writes:string[]}
const token=(a:Action)=>a.key+'→'+a.to

export function satisfied(b:Blueprint,s:World,a:Goal) {
  if(a.to==='filled')return b.occupancy(s).has(a.key)
  if(a.to==='mounted')return !!s[a.key]&&s[a.key]!=='bench'
  return s[a.key]===a.to
}

function dependencies(trials:Trial[]):Step[]{
  const last=new Map<string,number>(),readers=new Map<string,Set<number>>()
  return trials.map(({action,label,from,reads,writes},n)=>{
    const needs=new Set<number>()
    for(const k of reads){
      if(last.has(k))needs.add(last.get(k)!)
    }
    for(const k of writes){
      if(last.has(k))needs.add(last.get(k)!)
      for(const i of readers.get(k)??[])needs.add(i)
      readers.delete(k)
      last.set(k,n)
    }
    for(const k of reads){
      if(writes.includes(k))continue
      if(!readers.has(k))readers.set(k,new Set())
      readers.get(k)!.add(n)
    }
    return {label,action,from,needs:[...needs]}
  })
}

// Reserve a distinct reachable jack for every other loose plug. A
// matched edge here is only a look-ahead, never a new world fact.
// The small groups with interchangeable leads (eight FAN headers)
// can otherwise strand a short lead and force a needless disconnection.
function leavesRoom(b:Blueprint,s:World,{key,to}:Action){
  const occupied=b.occupancy(s),assigned=new Map<string,string>()
  const free=b.candidates.get(to)!.filter(id=>id!==key&&s[id]==='bench')
  const possible=new Map(free.map(id=>[id,b.parts.get(id)!.slots.filter(slot=>
    slot!==to&&!occupied.has(slot)&&!inspect(b,s,{key:id,to:slot}).issues.some(x=>!x.choices.length))]))
  const place=(id:string,visited:Set<string>):boolean=>{
    for(const slot of possible.get(id)!){
      if(visited.has(slot))continue
      visited.add(slot)
      const previous=assigned.get(slot)
      if(!previous||place(previous,visited)){
        assigned.set(slot,id)
        return true
      }
    }
    return false
  }
  return free.every(id=>place(id,new Set()))
}

// Goal-directed search. Missing predicates are expanded into candidate strokes.
// All trials are on immutable values. Only a complete plan may leave this module.
export function plan(b:Blueprint,start:World,goals:readonly Goal[],intent:Intent):Plan|Failure{
  let s=start,budget=Math.max(1800,goals.length*90),failure=''
  const trials:Trial[]=[],chain=new Set<string>()
  const undo=(state:World,n:number)=>{s=state;trials.length=n}
  function choose(options:Action[],reason:string){
    // Occupied candidates can be necessary. Prefer moving an occupant
    // with somewhere else to go over evicting an equally constrained part.
    const occupied=b.occupancy(s)
    function weight(a:Action){
      let cost=0
      const peer=b.peers.get(a.to),owner=b.parts.get(a.key)?.owner
      const slot=b.slots.get(a.to),nearby=slot?.preferredPeer
      if(nearby&&owner&&!occupied.has(a.to)){
        if(b.cables.get(owner)?.ends.some(end=>end!==a.key&&s[end]===nearby))cost-=2
        // A half-patched cord takes precedence over jacket colour. Reserve
        // its opposite port while placing other, fully loose cords.
        else if(slot.preferredKind){
          if(slot.preferredKind===b.parts.get(a.key)?.kind)cost--
          const plug=occupied.get(nearby),loom=plug&&b.parts.get(plug)?.owner
          if(loom&&b.cables.get(loom)?.ends.some(end=>s[end]==='bench'))cost+=2
        }
        if(!leavesRoom(b,s,a))cost+=7
      }
      if(peer&&owner){
        const otherEnd=b.cables.get(owner)!.ends.find(key=>key!==a.key)!
        if(s[otherEnd]===peer)cost-=5
        else if(s[otherEnd]!=='bench')cost+=100
        else if(occupied.has(peer))cost+=6
      }
      // Among equivalent free sockets, prefer access without a removal.
      // An impossible placement is still rejected by the normal rules.
      if(owner&&b.slots.has(a.to)&&!occupied.has(a.to)){
        // Prefer a harness whose other plugs are already seated.
        const ends=b.cables.get(owner)!.ends
        if(ends.length>2)cost+=ends.filter(id=>id!==a.key&&s[id]==='bench').length
        for(const issue of inspect(b,s,a).issues){
          if(!issue.choices.length)cost+=100
          else if(issue.choices.every(x=>x.to==='bench'))cost+=4
        }
      }
      const other=occupied.get(a.to)
      if(other&&a.to!==s[a.key]){
        cost+=10
        const movable=b.parts.get(other)?.slots.some(to=>!occupied.has(to)&&
          !inspect(b,s,{key:other,to}).issues.some(i=>!i.choices.length))
        if(!movable)cost+=10
      }
      if(s[a.key]!=='bench'&&a.to!=='bench'&&b.parts.has(a.key))cost+=30
      return cost
    }
    const ranked=options.map(a=>({a,cost:options.length>1?weight(a):0})).sort((x,y)=>x.cost-y.cost)
    for(const {a} of ranked){
      if(budget<=0)break
      const save=s,n=trials.length
      if(achieve(a))return true
      undo(save,n)
    }
    if(!failure)failure=reason
    return false
  }
  function mount(key:string):boolean{
    const part=b.parts.get(key),slots=part?.slots??[]
    const options=slots.map(to=>({key,to}))
    const reason='没有可用安装位 '+b.name(key)
    const cable=part?.owner&&b.cables.get(part.owner)
    if(cable&&cable.ends.length===2){
      const other=cable.ends.find(end=>end!==key)!
      const required=b.peers.get(s[other])
      const occupied=b.occupancy(s)
      const conflict=required&&occupied.get(required)
      if(required&&conflict&&slots.includes(required)&&slots.some(slot=>!occupied.has(slot))){
        // Two half-connected cables claim the same channel. Try releasing
        // either plug, counting the complete access path, not just the plug.
        const base=s,n=trials.length
        let best:{cost:number;state:World;tail:Trial[]}|undefined
        for(const end of [other,conflict]){
          if(achieve({key:end,to:'bench'})&&choose(options,reason)){
            const tail=trials.slice(n)
            const moved=new Set(tail.filter(x=>x.action.to==='bench'&&base[x.action.key]!=='bench').map(x=>x.action.key))
            const cost=moved.size*10000+tail.length
            if(!best||cost<best.cost)best={cost,state:s,tail}
          }
          undo(base,n)
        }
        if(best){s=best.state;trials.push(...best.tail);return true}
        return false
      }
    }
    return choose(options,reason)
  }
  function achieve(a:Goal):boolean{
    if(satisfied(b,s,a))return true
    const path=token(a)
    if(chain.has(path)||chain.size>100||--budget<0)return false
    chain.add(path)
    try{
      if(a.to==='mounted')return mount(a.key)
      if(a.to==='filled')return choose((b.candidates.get(a.key)??[]).map(key=>({key,to:a.key})),'缺少与 '+b.name(a.key)+' 兼容的部件')
      const seen=new Set<string>()
      // These bindings exist only while resolving a single action.
      // Include newly required occupants (e.g. a bridge's second card).
      const retain=new Map<string,Action>(),observed=new Set<string>()
      while(budget-->0){
        const displaced=Array.from(retain.values()).find(g=>!satisfied(b,s,g))
        if(displaced){
          if(!achieve(displaced))return false
          continue
        }
        if(satisfied(b,s,a))return true
        const result=execute(b,s,a)
        for(const g of result.check.retain)retain.set(g.key,g)
        if(result.ok){
          const writes=Object.keys(result.check.changes)
          if(b.parts.has(a.key))for(const slot of [s[a.key],a.to])if(slot!=='bench')writes.push('@'+slot)
          trials.push({action:a,label:describe(b,s,a),from:result.check.from,reads:result.check.reads,writes})
          s=result.world
          return true
        }
        const problems=result.check.issues
        const conflict=problems.find(p=>!p.choices.length)
        if(conflict){failure=b.name(a.key)+' · '+conflict.reason;return false}
        const next:Problem=problems[0]
        // Keep earlier reads too. After a temporary removal, the guard
        // may no longer read the harness it just finished connecting.
        for(const k of result.check.reads)observed.add(k)
        const signature=[...observed].map(k=>k+'='+(k[0]==='@'?b.occupancy(s).get(k.slice(1)):s[k])).join('|')
        if(seen.has(signature)){failure=b.name(a.key)+' · '+next.reason;return false}
        seen.add(signature)
        // Finish both forks while the cards are clear. Re-resolving
        // the entry bindings after each plug would reseat every blocker
        // just to take it out again for the neighbouring socket.
        const preparing=result.check.beforeRestore
        if(preparing.length&&preparing[0]===next.choices[0]){
          for(const g of preparing)if(!achieve(g))return false
        }else if(!choose(next.choices,next.reason))return false
      }
      return false
    }finally{chain.delete(path)}
  }

  // An explicitly rerouted cable can have a seated plug that makes
  // its new branch unreachable. Release only ends that this plan must
  // move anyway, before fitting a sibling. Keep 'mounted' ends intact.
  const rerouted=new Map<string,string[]>()
  for(const {key,to} of goals){
    const owner=b.parts.get(key)?.owner
    if(!owner||start[key]==='bench'||start[key]===to||!b.slots.has(to))continue
    rerouted.set(owner,[...rerouted.get(owner)??[],key])
  }
  // Repair only unsatisfied goals. If a later stroke invalidated an earlier
  // goal we verify it again; no successful prefix escapes on a conflict.
  for(let pass=0;pass<10;pass++){
    const missing=goals.filter(g=>!satisfied(b,s,g))
    if(!missing.length){
      const removals=new Map<string,string>(),furthest=new Map<string,string>()
      if(intent==='assemble')for(const {action:{key,to}} of trials){
        const part=b.parts.get(key)
        if(part&&start[key]!=='bench'&&to!==start[key]&&(to==='bench'||part.releaseFrom===start[key])){
          const origin=b.name(start[key])
          // A release can span several intermediate slide positions.
          // Confirm the furthest displacement, even if we later slide back.
          const farther=part.transit&&part.slots.indexOf(to)>part.slots.indexOf(furthest.get(key)??'')
          if(!removals.has(key)||to==='bench'||farther&&furthest.get(key)!=='bench'){
            if(part.transit)furthest.set(key,to)
            const path=part.transit?origin+' → '+b.name(to):origin
            removals.set(key,b.name(key)+' · '+path)
          }
        }
        if(to==='open'&&start[key]==='closed'&&b.levers.has(key)){
          const l=b.levers.get(key)!
          const cable=b.cables.get(l.owner)
          if(l.release&&(cable?cable.ends.some(k=>start[k]!=='bench'):start[l.owner]!=='bench'))
            removals.set(key,l.open)
        }
      }
      return {ok:true,start,steps:dependencies(trials),result:s,removals:[...removals.values()]}
    }
    const prev=s
    for(const g of goals){
      failure=''
      const owner=b.parts.get(g.key)?.owner
      if(owner&&rerouted.has(owner)&&!satisfied(b,s,g)){
        for(const key of rerouted.get(owner)!)if(s[key]===start[key]&&!achieve({key,to:'bench'}))
          return {ok:false,reason:failure||'无法断开 '+b.name(key)}
        rerouted.delete(owner)
      }
      if(!achieve(g))return {ok:false,reason:failure||'无法满足 '+b.name(g.key)+' 的操作条件'}
    }
    if(prev===s)break
  }
  return {ok:false,reason:'安装目标之间存在冲突，未执行任何操作'}
}
