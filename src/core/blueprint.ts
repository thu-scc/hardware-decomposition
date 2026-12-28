// World contains only present facts. Ports are derived indexes, never a second
// place to update. A flexible cable has one independent entity per plug.
export type World = Readonly<Record<string,string>>
export type Level = 'physical'|'safety'|'procedure'
export type Action = Readonly<{key:string;to:string}>
export type PartOptions = {group?:string;batch?:string;description?:string;mesh?:string;fixed?:boolean;accessory?:boolean;transit?:boolean;travel?:(from:string,to:string)=>string;releaseFrom?:string}
export type Part = PartOptions & {id:string;name:string;kind:string;owner?:string;slots:string[]}
// A nearby cable endpoint is a routing preference, not an electrical
// pairing. It never changes which connections the user can make.
type SlotOptions = {requiresMountedOwner?:boolean;preferredPeer?:string;preferredKind?:string}
export type Slot = SlotOptions & {id:string;name:string;accepts:string[];owner?:string}
export type Lever = {id:string;owner:string;open:string;closed:string;release:boolean;face?:'front'|'rear'}
export type Cable = {id:string;name:string;ends:string[];group:string}
export type Problem = {reason:string;level:Level; choices:Action[]}
export type Rule = (c:Context)=>void

function register<T>(map:Map<string,T>,id:string,value:T) {
  if (!id || id === 'bench' || map.has(id)) throw Error('重复或无效的实体/位置 '+id)
  map.set(id,value)
}

export class Blueprint {
  readonly parts = new Map<string,Part>()
  readonly slots = new Map<string,Slot>()
  readonly levers = new Map<string,Lever>()
  readonly cables = new Map<string,Cable>()
  readonly rules = new Map<string,Rule[]>()
  readonly guards = new Map<string,Rule[]>()
  // Point-to-point sockets are paired by specification, never by cable id.
  readonly peers = new Map<string,string>()
  readonly candidates = new Map<string,string[]>()
  readonly checks:((s:World)=>void)[]=[]
  readonly labels = new Map<string,string>()
  private setup: Record<string,string> = Object.create(null)
  private readonly reverse = new WeakMap<World,ReadonlyMap<string,string>>()
  private readonly policies = new Map<string,Rule>()
  part(id:string,name:string,kind:string,at:string,options:PartOptions={}) {
    register(this.parts,id,{id,name,kind,...options,slots:[]})
    this.setup[id]=at
  }
  slot(id:string,name:string,accepts:string|string[],owner?:string,options:SlotOptions={}){
    register(this.slots,id,{...options,id,name,accepts:typeof accepts==='string'?[accepts]:accepts,owner})
  }
  toggle(key:string,owner:string,open:string,closed:string,{initial='closed',release=true,face}:{initial?:'open'|'closed';release?:boolean;face?:Lever['face']}={}){
    register(this.levers,key,{id:key,owner,open,closed,release,face})
    this.setup[key]=initial
  }
  cable(id:string,name:string,ends:string[],group='wire'){
    register(this.cables,id,{id,name,ends,group})
  }
  rule(kind:string,rule:Rule){this.rules.set(kind,[...this.rules.get(kind)??[],rule])}
  guard(key:string,rule:Rule){this.guards.set(key,[...this.guards.get(key)??[],rule])}
  policy(id:string,rule:Rule){register(this.policies,id,rule)}
  require(id:string,c:Context){
    const rule=this.policies.get(id)
    if(!rule)throw Error('未定义规则 '+id)
    rule(c)
  }
  name(id:string){
    return this.labels.get(id)??this.parts.get(id)?.name??this.slots.get(id)?.name??
      this.cables.get(id)?.name??this.levers.get(id)?.open??(id==='bench'?'工作台':id)
  }
  // Consume the machine's assembly recipe once. The running machine retains
  // no origin field or lookup table for "the slot this instance came from".
  start(): World {
    const byType=new Map<string,string[]>()
    for(const slot of this.slots.values()){
      this.candidates.set(slot.id,[])
      for(const type of slot.accepts){
        if(!byType.has(type))byType.set(type,[])
        byType.get(type)!.push(slot.id)
      }
    }
    for(const item of this.parts.values()){
      if(this.levers.has(item.id))throw Error('实体与机构重名 '+item.id)
      item.slots=[...byType.get(item.kind)??[]]
      for(const id of item.slots)this.candidates.get(id)!.push(item.id)
    }
    for(const cable of this.cables.values())for(const end of cable.ends){
      const item=this.parts.get(end)
      if(!item||item.owner)throw Error('线端未登记或重复 '+end)
      item.owner=cable.id
    }
    const initial=this.snapshot(this.setup)
    this.setup=Object.create(null)
    return initial
  }
  occupancy(s:World){
    const cached=this.reverse.get(s)
    if(cached)return cached
    const map=new Map<string,string>()
    for(const id of this.parts.keys()){
      const slot=s[id]
      if(slot==='bench')continue
      if(map.has(slot))throw Error('位置被重复占用 '+slot)
      map.set(slot,id)
    }
    if(Object.isFrozen(s))this.reverse.set(s,map)
    return map
  }
  snapshot(input:World):World {
    const s=Object.freeze({...input})
    if(Object.keys(s).length!==this.parts.size+this.levers.size)throw Error('快照实体数量不符')
    for(const p of this.parts.values()){
      if(!Object.hasOwn(s,p.id)||!(s[p.id]==='bench'&&!p.fixed||p.slots.includes(s[p.id])))throw Error('非法位置 '+p.id+' → '+s[p.id])
    }
    for(const key of this.levers.keys())if(!['open','closed'].includes(s[key]))throw Error('非法机构 '+key)
    this.occupancy(s)
    for(const check of this.checks)check(s)
    return s
  }
}

// The rules declare missing facts and alternative ways to obtain them. They
// cannot write to s. Even planner probes go through the same rule evaluation.
export class Context {
  readonly issues:Problem[]=[]
  // Required occupants for this operation. Repairs may temporarily
  // move them, but must not make a prerequisite vacuously true.
  readonly retain:Action[]=[]
  // Deterministic preparations that share access to an obstructed area.
  // They still run as independent validated actions with separate DAG nodes.
  readonly beforeRestore:Action[]=[]
  readonly changes:Record<string,string>=Object.create(null)
  readonly reads=new Set<string>()
  readonly from:string
  readonly out:boolean
  readonly s:World
  constructor(readonly b:Blueprint,readonly world:World,readonly key:string,readonly to:string){
    this.from=world[key]
    this.out=to==='bench'||to==='open'
    this.changes[key]=to
    this.reads.add(key)
    this.s=new Proxy(world,{get:(target,k)=>{
      if(typeof k==='string')this.reads.add(k)
      return Reflect.get(target,k)
    }})
  }
  at(slot:string){
    this.reads.add('@'+slot)
    return this.b.occupancy(this.world).get(slot)
  }
  reject(reason:string,level:Level='physical'){this.issues.push({reason,level,choices:[]})}
  need(key:string,value:string,reason:string,level:Level='physical'){
    if(this.s[key]!==value)this.issues.push({reason,level,choices:[{key,to:value}]})
  }
  prepare(key:string,to:string,reason:string,level:Level='physical'){
    if(this.s[key]===to)return
    const action={key,to}
    this.beforeRestore.push(action)
    this.issues.push({reason,level,choices:[action]})
  }
  empty(slot:string,reason:string,level:Level='physical'){
    const key=this.at(slot)
    if(key)this.need(key,'bench',reason,level)
  }
  present(key:string,reason:string,level:Level='physical'){
    if(this.s[key]&&this.s[key]!=='bench')return
    const slots=this.b.parts.get(key)?.slots??[]
    this.issues.push({reason,level,choices:slots.map(to=>({key,to}))})
  }
  fill(slot:string,reason:string,level:Level='physical',kind?:string){
    const id=this.at(slot)
    if(id&&(!kind||this.b.parts.get(id)?.kind===kind))return
    const candidates=(this.b.candidates.get(slot)??[]).filter(k=>k!==this.key&&(!kind||this.b.parts.get(k)?.kind===kind))
    this.issues.push({reason,level,choices:candidates.map(key=>({key,to:slot}))})
  }
  set(key:string,value:string){
    if(!this.b.levers.has(key)||!['open','closed'].includes(value))throw Error('联动只能改变稳定机构 '+key)
    this.changes[key]=value
  }
  isolate(){this.b.require('isolate',this)}
  lid(){this.b.require('lid',this)}
}
