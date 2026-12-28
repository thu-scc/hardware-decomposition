import type {World, Blueprint, Part} from '../core/blueprint.js'
import {gpuAssembly} from '../hardware/gpu-power.js'
import type {Goal,Intent} from '../core/planner.js'

export const groupNames:Record<string,string>={
  gpu:'GPU 与 NVLink',boards:'主板与子板',wire:'线缆',network:'网络与 I/O',management:'IPMI 管理网线',processor:'CPU 与压框',
  memory:'DDR5 内存',cooling:'散热与风扇',storage:'盘架与存储',body:'机箱组件',power:'电源',rails:'导轨',fasteners:'紧固件'
}

// Low to high is the preferred order of installation. Disassembly walks
// the same work areas in reverse. These are preferences among requested
// targets only. The planner still derives every prerequisite from the
// current hardware, including for an individual repair.
const order = [
  'inner','inner-slide','screw-inner','outer','outer-front','outer-reach','outer-rear',
  'main','screw-main',
  // Front cage, its carrier and the runs under the fan wall.
  'cage','screw-cage','intake','trim','screw-trim',
  'backplane','screw-backplane','bpframe','screw-bpframe',
  'bp-lower','bp-upper','panel','sata-line','storage-lower','storage-upper',
  'inlet-route','inlet',
  'nvme','disk-latch','sata','screw-drive','filler','tray','handle',
  // Keep work at each processor together, with the DIMMs next to it.
  'cpu','cpu-frame','sink','sink-bolt','cooler-pwm','dimm','dimm-lock',
  'fan-socket','fan-clamp','fanframe','fan-header','fan-guide','screw-fanframe','fan',
  // Rear I/O, then the underside and top of the PCIe board.
  'rear-flange','screw-jumper','riser-bracket','screw-riser','riser','rear-lead','battery',
  'aiom','bottom-root','daughter','pcie-bottom','lower-board','board-lock','screw-daughter',
  'unpark','blank','blank-screw','raid','raid-screw','raid-head','nic','nic-screw',
  'stby-root','stby-board','pcie-root','pcie-top','gpu-feed',
  'cap','gpu','bridge','rear-screw','gpu-power',
  'brace','screw-brace','cover','screw-cover',
  'ocp','ocp-lock','sfp-bail','sfp','psu',
  'chassis','data','ac-near','ac-far','system'
]
const ranks = new Map(order.map((kind,i)=>[kind,i]))
const rank=(kind:string)=>ranks.get(kind)??0

function priority(b:Blueprint,s:World,p:Part,put:boolean){
  const {kind:k,id}=p
  // Locate a rear screw by its actual hole, even after fasteners have
  // been exchanged. A spare plate is handled with the other blanks.
  if(k==='rear-screw'){
    const hole=s[id].match(/^chassis\/rear(\d+)([AB]?)$/)
    if(hole){
      const host=b.occupancy(s).get('daughter-1/slot'+hole[1])
      if(!host||b.parts.get(host)?.kind!=='gpu')return rank('blank-screw')
    }
  }
  if(k==='gpu-feed'){
    // Half-routed Y leads must get their matching column before loose ones.
    const anchored=put&&p.owner&&b.cables.get(p.owner)!.ends.some(key=>s[key]!=='bench')
    return rank(k)-(anchored ? .1 : 0)
  }
  if(k==='bp-root'||k==='bp-power')return rank(p.owner==='wire-40'?'bp-lower':'bp-upper')
  if(k.startsWith('raid-head'))return rank('raid-head')
  if(k.startsWith('panel-'))return rank('panel')
  if(k==='direct-sata'||k==='bp-sata')return rank('sata-line')
  if(k==='bp-mcio'||k==='bp-sas'||k==='direct-nvme'){
    const ends=b.cables.get(p.owner!)!.ends
    const route=ends.map(key=>s[key]).find(pos=>pos!=='bench')
    const top=route?['main-1/mcio10','backplane-1/nvme1','raid-1/J17'].includes(route):p.owner==='wire-44'
    return rank(top?'storage-upper':'storage-lower')
  }
  if(k.startsWith('tray-')){
    // Reserve the two direct SATA channels for loaded carriers.
    const loaded=put&&k==='tray-sata'&&b.occupancy(s).get(id+'/disk')?.startsWith('ssd-')
    return rank('tray')-(loaded ? .1 : 0)
  }
  if(k.startsWith('rear-')&&k!=='rear-screw')return rank(k.endsWith('-flange')?'rear-flange':'rear-lead')
  if(k.startsWith('aiom-'))return rank('aiom')
  if(!k.startsWith('ac-')&&(k.endsWith('-far')||k.endsWith('-near')))return rank('data')
  // For removal, asking for the CPU expands its own cooler and spring
  // screws first, including when two coolers have changed places.
  if(!put&&k==='cpu')return rank('cooler-pwm')+.5
  return rank(k.replace(/-\d+$/,''))
}

function mechanism(key:string){
  if(key.startsWith('inner-'))return 'inner-slide'
  if(key.startsWith('outer-'))return 'outer-'+key.split('/')[1]
  if(key.startsWith('drive-'))return key.endsWith('/handle')?'handle':'disk-latch'
  if(key.startsWith('dimm-'))return 'dimm-lock'
  if(key.startsWith('cpu-'))return 'cpu-frame'
  if(key.startsWith('sink-'))return key.endsWith('/tim')?'sink':'sink-bolt'
  if(key.startsWith('ocp-'))return 'ocp-lock'
  if(key.startsWith('sfp-'))return 'sfp-bail'
  if(key.endsWith('/park'))return 'unpark'
  if(key.endsWith('/lock/b'))return 'fan-clamp'
  if(key==='fanframe-1/guide')return 'fan-guide'
  if(key==='inlet-1/route')return 'inlet-route'
  if(key==='daughter-1/prelift')return 'lower-board'
  if(key==='daughter-1/lock')return 'board-lock'
  return key
}

export function targets(b:Blueprint,s:World,intent:Intent,group='all'):Goal[]{
  const put=intent==='assemble',all=group==='all'
  // A server teardown leaves every infrastructure plug where it is.
  // Explicit cable operations can still remove an entire run.
  const list=[...b.parts.values()].filter(p=>!p.fixed&&(
    all ? put||!p.kind.endsWith('-far') : p.group===group||group==='wire'&&p.owner||group==='rails'&&p.kind.startsWith('screw-inner-')
  ))
  const goals:Goal[]=[]
  // An empty window is the goal, not the identity of a particular spare plate.
  const blankSlots=new Set([...b.slots.values()].filter(slot=>slot.accepts.length===1&&slot.accepts[0]==='blank'&&!slot.id.endsWith('B')).map(slot=>slot.id))
  const selected=new Set(list.map(p=>p.id))
  const add=(key:string,to:string)=>goals.push({key,to})
  if(!put&&all){
    add('system','open')
    for(const p of list.filter(p=>p.kind.endsWith('-near')))add(p.id,'bench')
  }
  if(!put&&(all||group==='rails')){
    add('chassis','bench')
    for(const i of [1,2])if(s['outer-'+i]!=='bench')add('outer-'+i+'/middle','closed')
  }
  const routing=put&&(all||group==='wire')?gpuAssembly(b,s):undefined
  // All eight 16-pin ends require their cards. Keep the same slot
  // assignment for a wiring-only batch and for the complete server.
  if(group==='wire'&&routing)for(const key of routing.keys()){
    const part=b.parts.get(key)!
    if(part.kind==='gpu')list.push(part)
  }
  const scores=new Map(list.map(p=>[p.id,priority(b,s,p,put)]))
  if(!put)list.sort((a,z)=>scores.get(z.id)!-scores.get(a.id)!)
  for(const p of list){
    if(p.id==='chassis')continue
    if(put&&p.kind==='blank')continue
    add(p.id,!put||p.accessory?'bench':routing?.get(p.id)??'mounted')
    if(!put&&all){
      if(p.kind==='daughter'&&b.levers.has('wire-45/park')){
        add('wire-45/park','closed')
        add('wire-44/park','closed')
      }
      if(p.id==='inlet-1/plug')add('inlet-1/route','open')
    }
  }
  if(put){
    if(all||group==='body')for(const key of blankSlots)add(key,'filled')
    for(const lever of b.levers.values()){
      // The detent and the service lift reset as the server passes the
      // stop. Manually stowing a loaded slide would force a second unload.
      if(/^(system|chassis\/(release|support)|outer-\d+\/(lock|middle))$/.test(lever.id))continue
      if(all||selected.has(lever.owner)||selected.has(lever.id.split('/')[0]))add(lever.id,'closed')
    }
    if(all){add('chassis','rack/seated');add('system','closed')}
  }
  const unique=[...new Map(goals.map(g=>[g.key,g])).values()]
  if(!put)return unique
  // An LC cable may still be plugged into a loose optic or a whole
  // detached card. Seat the server before reattaching that assembly,
  // otherwise the rail guard has to disconnect the live patch again.
  const tetheredOptic=all&&[1,2].some(i=>s['lc-'+i+'/near']!=='bench'&&s['lc-'+i+'/far']!=='bench')
  const score=(g:Goal)=>g.key==='chassis'&&tetheredOptic ? rank('ocp')-.5 :
    scores.get(g.key)??rank(g.to==='filled'?'blank':mechanism(g.key))
  return unique.sort((a,z)=>score(a)-score(z))
}
