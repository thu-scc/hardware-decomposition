import type {Blueprint,World} from '../core/blueprint.js'
import {hasFreeSupplyRoute} from '../hardware/gpu-power.js'
import {railOwner} from '../hardware/rails.js'
import type {Choice} from './menu.js'

type Command = {id:string;label:string;auto?:boolean}
export type MenuCommand = Command & ({run:Choice}|{pick:Choice[]})
export type Selection = {mode:'part'|'slot';subject:string;targets:Map<string,Choice[]>}

// Filter by the actual exposed socket, independently of what a complete
// rebuild could make possible. Never infer a target from a part's serial.
function exposed(b:Blueprint,s:World,c:Choice){
  const {key,to}=c.goals[0]
  const slot=b.slots.get(to)!
  const occupied=b.occupancy(s)
  if(occupied.has(to))return false
  const kind=b.parts.get(key)?.kind
  if((kind==='gpu-power'||kind==='gpu-feed')&&!hasFreeSupplyRoute(b,s,key,to))return false
  if(kind==='cap'&&slot.owner&&s[slot.owner]!=='bench')return false
  if(kind==='blank'&&to.endsWith('B')&&occupied.get(to.slice(0,-1))?.startsWith('gpu-'))return false
  return true
}

const insertNames:Record<string,string>={
  sfp:'安装光模块',cap:'安装保护盖',nvme:'安装 U.2 硬盘',sata:'安装 SATA 硬盘',filler:'安装占位件',
  'lc-near':'接入光纤','ac-near':'接入电源线','dac-near':'接入 DAC'
}

// Keep executable commands and the automatic alternative separate from
// blocked attempts. Only a physical move into a slot opens the scene picker.
export function menuCommands(b:Blueprint,s:World,id:string,raw:Choice[]):MenuCommand[]{
  const menu:MenuCommand[]=[],groups=new Map<string,Choice[]>()
  id=railOwner(b,id)
  const cable=b.cables.get(id)
  for(const c of raw){
    if(c.blocked)continue
    const {key,to}=c.goals[0],p=b.parts.get(key)
    if(c.goals.length!==1||!p||p.transit||!b.slots.has(to)){
      menu.push({id:c.id,label:c.label,auto:c.auto,run:c})
      continue
    }
    if(!exposed(b,s,c))continue
    // A cable body may have multiple free plugs. A target is chosen per
    // plug, whereas a clicked socket already determines the destination.
    const group=id===key||b.slots.has(id)?'self':cable?key:p.kind
    if(!groups.has(group))groups.set(group,[])
    groups.get(group)!.push(c)
  }
  const install:MenuCommand[]=[]
  for(const [group,items] of groups){
    const first=items[0],key=first.goals[0].key
    if(items.length===1&&key!==id&&!cable){
      // An explicit empty slot and one fitting part are unambiguous.
      install.push({id:first.id,label:first.label,auto:first.auto,run:first})
      continue
    }
    const label=group==='self'||cable&&groups.size===1?'安装':
      cable?'安装 · '+b.name(key):insertNames[group]??'安装配件'
    install.push({id:'place|'+group,label,pick:items})
  }
  return [...install,...menu]
}

// A single scene selection can start from either end. If a parent has
// multiple free parts AND ports, select one physical part, then its port.
export function selection(items:readonly Choice[]):Selection{
  const first=items[0].goals[0]
  const byPart=items.some(c=>c.goals[0].key!==first.key)
  const targets=new Map<string,Choice[]>()
  for(const c of items){
    const target=c.goals[0][byPart?'key':'to']
    if(!targets.has(target))targets.set(target,[])
    targets.get(target)!.push(c)
  }
  return {mode:byPart?'part':'slot',subject:byPart?first.to:first.key,targets}
}
