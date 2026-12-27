import {Blueprint, Context, type Action, type World} from './blueprint.js'

export function describe(b:Blueprint,s:World,{key,to}:Action) {
  const lever=b.levers.get(key)
  if(lever)return to==='open'?lever.open:lever.closed
  const p=b.parts.get(key)
  if(p?.travel)return p.travel(s[key],to)
  if(/^outer-\d+$/.test(key))return to==='bench'?'从机柜正面平抽取出'+p!.name:'将缩短的'+p!.name+'送入机柜，对准前柱'
  if(/^inner-\d+$/.test(key))return to==='bench'?'平移取下'+p!.name+'，避开机身挂钩':'将'+p!.name+'宽孔套入机身挂钩'
  if(p?.transit)return '移动'+p.name+' · '+b.name(s[key])+' → '+b.name(to)
  const verb=p?.owner?'拔下':p?.kind.includes('screw')?'卸下':'拆下'
  return to==='bench'?verb+b.name(key)+' · '+b.name(s[key]):(p?.owner?'插入':'安装')+b.name(key)+' → '+b.name(to)
}

export function inspect(b:Blueprint,s:World,a:Action) {
  const {key,to}=a
  const c=new Context(b,s,key,to)
  const p=b.parts.get(key)
  if(c.from===to)c.reject('已经在目标位置')
  else if(p){
    if(p.fixed)c.reject('固定部件不能单独移动')
    else if(to!=='bench'&&!p.slots.includes(to))c.reject('接口规格不兼容')
    else if(to!=='bench'){
      if(!p.transit&&c.from!=='bench')c.need(key,'bench','请先从当前安装位置取下')
      c.empty(to,b.name(to)+' 已被占用')
    }
    if(p.slots.includes(to)||to==='bench')for(const rule of b.rules.get(p.kind)??[])rule(c)
  }else if(!b.levers.has(key)||!['open','closed'].includes(to))c.reject('未知动作或机构')
  for(const rule of b.guards.get(key)??[])rule(c)
  return c
}

export function execute(b:Blueprint,s:World,a:Action) {
  const check=inspect(b,s,a)
  // A denied attempt may animate, but cannot commit a speculative state.
  if(check.issues.length)return {ok:false as const,world:s,check}
  const world=Object.freeze({...s,...check.changes})
  return {ok:true as const,world,check}
}

// Show every attainable socket, including temporarily blocked ones. A
// hard incompatibility is still reported if a caller attempts it directly.
function viable(b:Blueprint,s:World,a:Action){
  const slot=b.slots.get(a.to)
  if(slot?.requiresMountedOwner&&slot.owner&&s[slot.owner]==='bench')return false
  return !inspect(b,s,a).issues.some(issue=>!issue.choices.length)
}
export function actions(b:Blueprint,s:World,key:string):Action[]{
  const p=b.parts.get(key)
  if(p){
    if(p.fixed)return []
    if(p.transit)return [...p.slots,'bench'].filter(to=>to!==s[key]).map(to=>({key,to}))
    if(s[key]!=='bench')return [{key,to:'bench'}]
    const occupied=b.occupancy(s)
    return p.slots.filter(to=>!occupied.has(to)).map(to=>({key,to})).filter(a=>viable(b,s,a))
  }
  if(b.levers.has(key))return [{key,to:s[key]==='closed'?'open':'closed'}]
  if(b.cables.has(key))return b.cables.get(key)!.ends.flatMap(id=>actions(b,s,id))
  if(b.slots.has(key)){
    const occupant=b.occupancy(s).get(key)
    if(occupant)return actions(b,s,occupant)
    return (b.candidates.get(key)??[]).filter(k=>s[k]==='bench').map(k=>({key:k,to:key})).filter(a=>viable(b,s,a))
  }
  return []
}
