import type {Blueprint,Action,World} from '../core/blueprint.js'
import {describe,inspect,actions} from '../core/action.js'
import {connectGpuLead} from '../hardware/gpu-power.js'
import {psuTrial} from '../hardware/enclosure.js'
import {slideDirection,railOwner} from '../hardware/rails.js'
import type {Intent,Goal} from '../core/planner.js'

export type Choice={id:string;label:string;goals:Goal[];auto:boolean;intent:Intent}

export function actionIntent(b:Blueprint,s:World,{key,to}:Action):Intent{
  const outward=key==='chassis'?slideDirection(s.chassis,to)>0:
    to==='bench'||to==='open'||b.parts.get(key)?.releaseFrom===s[key]
  return outward?'remove':'assemble'
}

export function completedAction(b:Blueprint,before:World,after:World,goals:Goal[],subject:string|null){
  const {key}=goals[0],to=after[key]
  if(goals.length>1){
    if(subject&&b.parts.get(subject)?.kind==='gpu'&&
      goals.every(g=>b.parts.get(g.key)?.kind==='cap'||b.slots.get(g.key)?.accepts.includes('cap'))){
      const count=(s:World)=>[1,2,3].filter(n=>b.occupancy(s).has(subject+'/cap'+n)).length
      const delta=count(after)-count(before)
      return b.name(subject)+(delta>0?' 已装上 ':' 已取下 ')+Math.abs(delta)+' 个 NVLink 保护盖'
    }
    const owner=b.parts.get(key)?.owner
    if(owner&&b.cables.has(owner)&&goals.every(g=>b.parts.get(g.key)?.owner===owner)){
      return b.name(owner)+(to==='bench'?'已断开':'已接好')
    }
    const changed=goals.filter(g=>before[g.key]!==after[g.key])
    if(changed.length&&changed.every(g=>after[g.key]==='bench'))return '本组已拆下 '+changed.length+' 件'
    if(changed.length&&changed.every(g=>before[g.key]==='bench'))return '本组已装入 '+changed.length+' 件'
    return '本组已完成 '+goals.length+' 项操作'
  }
  if(key==='chassis')return '服务器已移至'+b.name(to)
  if(b.levers.has(key))return '已完成 · '+describe(b,before,{key,to})
  const plug=b.parts.get(key)?.owner
  if(to==='bench')return (plug?'已拔下':'已拆下')+b.name(key)+' · '+b.name(before[key])
  return b.name(key)+(plug?' 已接入 ':' 已装入 ')+b.name(to)
}

export function describePart(b:Blueprint,s:World,id:string){
  const p=b.parts.get(id),cable=b.cables.get(id),lever=b.levers.get(id),slot=b.slots.get(id)
  const loom=cable??(p?.owner?b.cables.get(p.owner):undefined)
  const attached=loom?.ends.some(key=>s[key]!=='bench')
  const storage=loom?.ends.some(key=>key.endsWith('/far'))?'理线车':b.name('bench')
  const location=(key:string)=>s[key]==='bench'?attached?'未连接':storage:b.name(s[key])
  const status=cable?attached?cable.ends.map(location).join(' · '):storage:
    lever?s[id]==='open'?'已打开':'已闭合':slot?b.name(b.occupancy(s).get(id)??'空闲'):location(id)
  return {name:b.name(id),status,description:p?.description??(slot?'选择兼容的零件。':cable?'各端可独立插拔。最后一端断开后整理整根线。':lever?'稳定的开合状态会在切换部件后保留。':'在模型旁选择操作，或用 F 聚焦观察。')}
}

export function choices(b:Blueprint,s:World,id:string,practice=false):Choice[]{
  const results=new Map<string,Choice>(),occupancy=b.occupancy(s)
  // A pick on the handle and a pick on the rail expose the same next
  // steps, including moving the server while holding both releases.
  id=railOwner(b,id)
  const entity=b.parts.get(id),cable=b.cables.get(id),position=s[id]
  function push(goals:Goal[],label:string,auto:boolean,intent:Intent){
    const code=(auto?'auto':'direct')+'|'+goals.map(a=>a.key+'='+a.to).join('|')
    if(!results.has(code))results.set(code,{id:code,label,goals,auto,intent})
  }
  function offer(a:Action,auto=true,manual=true){
    const issues=inspect(b,s,a).issues
    const name=describe(b,s,a)
    const mode=actionIntent(b,s,a)
    // Prerequisites govern completion, not whether a person can try this stroke.
    const trial=a.to==='bench'&&b.parts.get(a.key)?.kind==='psu'?psuTrial(b,s,a.key):undefined
    if(manual)push([a],trial?(trial.powered?'模拟带电拔出整只电源（不拔线）':'模拟带线拔出整只电源'):name,false,mode)
    // One marker per slot, even when the planner can also isolate power.
    // A direct attempt at an exposed socket must not reopen the picker.
    const insert=b.slots.has(a.to)&&!b.parts.get(a.key)?.transit
    if(!practice&&auto&&issues.length&&!insert&&issues.every(p=>p.choices.length))
      push([a],trial?(trial.shutdown?'自动关机、拔线并拆下电源':'自动拔线并拆下电源'):'自动完成 · '+name,true,mode)
  }
  function fitting(socket:string,filter?:(id:string)=>boolean){
    for(const act of actions(b,s,socket))if(!filter||filter(act.key))offer(act,false)
  }
  function mechanisms(prefix:string){
    for(const key of b.levers.keys())if(key.startsWith(prefix+'/'))offer(actions(b,s,key)[0],false)
  }
  if(id==='chassis'){
    offer(actions(b,s,'system')[0])
    mechanisms(id)
    for(const action of actions(b,s,id)){
      const adjacent=Math.abs(slideDirection(s.chassis,action.to))===1
      if(adjacent||['bench','rack/seated','rack/extended'].includes(action.to))offer(action,true,adjacent)
    }
  }else{
    for(const a of actions(b,s,id))offer(a)
  }
  // Routing and parking do not have separate pickable solids. Expose
  // these actions on the physical cable and its plugs as well.
  const loom=cable?.id??entity?.owner
  if(loom)for(const lever of b.levers.values()){
    if(lever.owner===loom)offer(actions(b,s,lever.id)[0],false)
  }
  if(cable&&!practice){
    const plugs=cable.ends.filter(key=>s[key]!=='bench')
    const unseated=cable.ends.filter(key=>s[key]==='bench')
    if(plugs.length>1)push(plugs.map(key=>({key,to:'bench'})),'自动拆下整根线',true,'remove')
    if(unseated.length>1){
      const goals=b.parts.get(cable.ends[0])?.kind==='gpu-power'?connectGpuLead(b,s,cable.id):
        unseated.map(key=>({key,to:'mounted'}))
      if(goals.length)push(goals,'自动接好整根线',true,'assemble')
    }
  }
  if(entity){
    if(['dimm','cpu'].includes(entity.kind)){
      if(position!=='bench')mechanisms(entity.kind+'-'+position.match(/\d+$/)?.[0])
    }
    else if(id!=='chassis')mechanisms(id)
    if(id.startsWith('h100/load')&&position!=='bench'){
      const tension='h100/tension'+position.match(/\d+$/)?.[0]
      if(b.levers.has(tension))offer(actions(b,s,tension)[0])
    }
    if(entity.kind==='gpu'){
      if(position==='bench'){
        const sockets=[1,2,3].map(n=>id+'/cap'+n)
        const attached=sockets.map(slot=>occupancy.get(slot)).filter((key):key is string=>!!key)
        const spare=[...b.parts.values()].find(p=>p.kind==='cap'&&s[p.id]==='bench')
        for(const k of sockets){
          const cap=occupancy.get(k)
          if(cap)offer({key:cap,to:'bench'})
          else if(spare)offer({key:spare.id,to:k})
        }
        if(!practice&&attached.length>1)push(attached.map(key=>({key,to:'bench'})),'取下全部保护盖',true,'remove')
        if(!practice&&attached.length<2)push(sockets.map(key=>({key,to:'filled'})),'装上全部保护盖',true,'assemble')
      }else{
        const card=Number(position.match(/\d+$/)?.[0])
        const pair=Math.floor(([1,2,3,4,9,10,11,12].indexOf(card))/2)
        const port=id+'/power'
        if(occupancy.has(port))fitting(port)
        for(const k of [1,2,3]){
          const link='daughter-1/link'+(3*pair+k)
          if(occupancy.has(link))fitting(link)
        }
        for(const side of ['A','B'])if(occupancy.has('chassis/rear'+card+side))fitting('chassis/rear'+card+side)
      }
    }
    if(entity.kind==='sfp')fitting(id+'/lc')
    if(entity.kind==='ocp'){
      for(const i of [1,2])fitting('ocp-1/port'+i)
    }
    if(entity.kind.startsWith('tray-'))fitting(id+'/disk')
    if(entity.kind==='psu')fitting(id+'/ac')
    if(entity.kind==='nic')fitting(id+'/osfp')
    for(const socket of b.slots.values()){
      if(socket.owner===id&&socket.id.startsWith(id+'/hole')&&occupancy.has(socket.id))fitting(socket.id)
    }
    if(entity.owner&&!practice&&position!=='bench'){
      const ends=b.cables.get(entity.owner)!.ends.filter(k=>s[k]!=='bench')
      if(ends.length>1)push(ends.map(key=>({key,to:'bench'})),'自动拆下整根线',true,'remove')
    }
  }
  return [...results.values()]
}
