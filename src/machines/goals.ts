import type {World, Blueprint, Part} from '../core/blueprint.js'
import type {Goal,Intent} from '../core/planner.js'

export const groupNames:Record<string,string>={
  gpu:'GPU 与 NVLink',boards:'主板与子板',wire:'线缆',network:'网络与 I/O',processor:'CPU 与压框',
  memory:'DDR5 内存',cooling:'散热与风扇',storage:'盘架与存储',body:'机箱组件',power:'电源',rails:'导轨',fasteners:'紧固件'
}

// Priority is a tie-breaker for independent targets, never permission to
// bypass a precondition. Scripts and training have no separate transitions.
function priority(p:Part){
  const {kind:k,id}=p
  if(id==='chassis')return 120
  if(k==='ac-far')return 115
  if(k==='ac-near'||k.endsWith('-near')||k.endsWith('-far'))return 114
  if(id.startsWith('cover-'))return k==='cover'?110:111
  if(id.startsWith('brace-'))return k==='brace'?105:106
  if(k==='gpu-power'||k.startsWith('raid-head'))return 100
  if(k==='rear-screw'||k==='nic-screw'||k==='raid-screw')return 98
  if(k==='bridge')return 97
  if(k==='gpu'||k==='raid'||k==='nic')return 96
  if(k==='sfp')return 95
  if(k==='pcie-top'||k==='stby-board')return 94
  if(k==='pcie-root'||k==='stby-root')return 93
  if(k==='daughter')return 90
  if(k==='bottom-root'||k==='pcie-bottom')return 89
  if(k.startsWith('aiom-'))return 82
  if(k==='riser')return 80
  if(k==='dimm'||k==='fan'||k==='cooler-pwm')return 78
  if(k==='sink')return 75
  if(k==='fan-header')return 73
  if(k==='fanframe')return 72
  if(k==='fan-socket')return 71
  if(k==='inlet')return 69
  if(k.startsWith('tray-'))return 68
  if(k==='bp-mcio'||k==='bp-sas'||k==='bp-sata'||k==='direct-nvme'||k==='direct-sata')
    return id.startsWith('wire-41/')?64:id.startsWith('wire-45/')?65:66
  if(k==='panel-root'||k==='panel-jp1')return 63
  if(k==='bp-power'||k==='bp-root')return id.startsWith('wire-40/')?61:62
  if(k==='bpframe')return 58
  if(k==='backplane')return 57
  if(k==='cage')return 53
  if(k==='main')return 1
  if(p.group==='fasteners'){
    if(id.startsWith('main-')||id.startsWith('inner-'))return 10
    if(id.startsWith('daughter-'))return 91
    if(id.startsWith('fanframe-'))return 73
    if(id.startsWith('bpframe-'))return 59
    if(id.startsWith('backplane-'))return 57.5
    if(id.startsWith('cage-'))return 54
    if(id.startsWith('drive-'))return 67
    return 49
  }
  return 50
}

export function targets(b:Blueprint,s:World,intent:Intent,group='all'):Goal[]{
  const put=intent==='assemble',all=group==='all'
  // A server teardown leaves every infrastructure plug where it is.
  // Explicit cable operations can still remove an entire run.
  const list=[...b.parts.values()].filter(p=>!p.fixed&&(
    all ? put||!p.kind.endsWith('-far') : p.group===group||group==='wire'&&p.owner
  ))
  const goals:Goal[]=[]
  // An empty window is the goal, not the identity of a particular spare plate.
  const blankSlots=new Set([...b.slots.values()].filter(slot=>slot.accepts.length===1&&slot.accepts[0]==='blank'&&!slot.id.endsWith('B')).map(slot=>slot.id))
  const selected=new Set(list.map(p=>p.id))
  const add=(key:string,to:string)=>goals.push({key,to})
  if(!put&&all){
    add('system','open')
    for(const p of list.filter(p=>p.kind.endsWith('-near')))add(p.id,'bench')
    add('chassis','bench')
  }
  // Finish the loose assemblies while they are still in view. Keep the
  // installation priorities (including half-connected looms) unchanged.
  const order=(p:Part)=>{
    if(!put){
      if(p.kind==='gpu-feed')return 99
      if(p.kind==='blank')return 97.5
      if(p.kind==='nvme'||p.kind==='sata')return 67
      if(p.kind==='filler')return 66.5
    }
    return priority(p)
  }
  list.sort((x,y)=>(put?1:-1)*(order(x)-order(y)))
  for(const p of list){
    if(p.id==='chassis')continue
    if(put&&p.kind==='blank')continue
    add(p.id,!put||p.accessory?'bench':'mounted')
  }
  if(put){
    if(all||group==='body')for(const key of blankSlots)add(key,'filled')
    for(const lever of b.levers.values())if(lever.id!=='system'&&(all||selected.has(lever.owner)||selected.has(lever.id.split('/')[0])))add(lever.id,'closed')
    if(all){add('chassis','rack/seated');add('system','closed')}
  }
  const unique=[...new Map(goals.map(g=>[g.key,g])).values()]
  if(!put)return unique
  // Close stable mechanisms before their access is covered. This also avoids
  // unlocking the lid again to close an otherwise idle DIMM catch.
  const rank=(g:Goal)=>{
    if(g.key==='chassis')return 120
    if(g.key==='system')return 125
    const part=b.parts.get(g.key)
    if(part){
      // Return the server to the rack before patching the rear panel.
      if(all&&(part.kind.endsWith('-near')||part.kind.endsWith('-far')))
        return part.kind==='ac-far'?123:part.kind==='ac-near'?122:121
      // Reserve scarce data channels for a loaded tray before filling free
      // bays with otherwise interchangeable empty carriers or baffles.
      if(part.kind==='tray-sata'&&b.occupancy(s).get(part.id+'/disk')?.startsWith('ssd-'))return 67.5
      // Keep an already routed harness within reach of its card before
      // fully loose harnesses claim the remaining supply columns.
      if(part.kind==='gpu-feed'&&part.owner&&b.cables.get(part.owner)!.ends.some(key=>s[key]!=='bench'))return priority(part)-.1
      return priority(part)
    }
    const lever=b.levers.get(g.key)
    if(!lever)return 94
    if(g.key.includes('/park'))return 91
    if(g.key.includes('/lock/b'))return 71.5
    if(g.key==='daughter-1/prelift')return 90.1
    if(g.key==='daughter-1/lock')return 90.2
    const owner=b.parts.get(lever.owner)
    return owner?Math.min(103,Math.max(80,priority(owner)+.5)):103
  }
  return unique.sort((x,y)=>rank(x)-rank(y))
}
