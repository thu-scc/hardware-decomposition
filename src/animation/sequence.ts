import type {Blueprint,World} from '../core/blueprint.js'
import type {Step} from '../core/planner.js'
import {describe} from '../core/action.js'

// A shot describes the moved group, never just the first of many fasteners.
// Read the actual sockets from the start of the stroke, including after swaps.
export function shotTitle(b:Blueprint,from:World,group:readonly Step[]){
  const first=group[0],{key,to}=first.action
  const kind=b.parts.get(key)?.kind
  const label=first.label||describe(b,from,first.action)
  const n=group.length
  if(to!=='bench'&&to!=='open')return n===1?label:label+' 等 '+n+' 件'
  if(kind==='ac-near')return n>1?'从电源模块拔下 '+n+' 根交流电源线':'从 '+b.name(from[key])+'口拔下交流电源线'
  if(n===1&&kind==='lc-near')return '从 '+b.name(from[key].split('/')[0])+' 拔下 LC 光纤'
  if(n===1&&(kind==='lan-near'||kind==='ipmi-near'))
    return '从机尾 '+from[key].split('/')[1].toUpperCase()+' 拔下'+(kind==='ipmi-near'?'管理网线':'以太网线')
  if(kind==='dac-near')return '从 ConnectX-7 网卡拔下 IB DAC'
  if(kind==='pcie-top'||kind==='pcie-root'){
    const side=kind==='pcie-top'?'子板':'主板'
    const slots=new Set(group.map(({action})=>{
      const endpoint=from[action.key]
      const top=kind==='pcie-top'?endpoint:b.peers.get(endpoint)!
      return b.name(top).match(/S\d+/)?.[0]
    }))
    const which=slots.size===1?[...slots][0]:slots.size+' 个槽位'
    return which+' · 拉开拉片，拔下'+side+'端 '+n+' 个 PCIe 接头'
  }
  if(kind==='gpu-power'){
    const card=b.slots.get(from[key])?.owner
    const slot=card&&b.name(from[card])
    return (n===1?slot:n+' 张 GPU')+' · 按住锁舌，拔下 16 针供电插头'
  }
  if(kind==='gpu-feed'){
    const looms=new Set(group.map(({action})=>b.parts.get(action.key)?.owner))
    const name=looms.size===1?b.name(b.parts.get(key)!.owner!):looms.size+' 束 GPU 供电线'
    return name+' · 拔下主板端 '+n+' 个 8 针接头'
  }
  if(kind==='rear-screw'){
    const slots=new Set(group.map(({action})=>from[action.key].match(/rear(\d+)/)?.[1]))
    const gpu=[...slots].every(i=>b.occupancy(from).get('daughter-1/slot'+i)?.startsWith('gpu-'))
    if(gpu)return (slots.size===1?'S'+[...slots][0]:slots.size+' 张 GPU')+' · 卸下 '+n+' 颗后窗固定螺钉'
  }
  if(kind==='bridge'){
    const pairs=new Set(group.map(({action})=>Math.ceil(Number(from[action.key].match(/\d+$/)?.[0])/3)))
    return (pairs.size===1?'第 '+[...pairs][0]+' 对 GPU':pairs.size+' 对 GPU')+' · 垂直取下 '+n+' 片 NVLink 桥'
  }
  if(n===1)return label
  if(/^dimm-\d+\/(front|rear)$/.test(key)){
    const both=group.some(s=>s.action.key.endsWith('/rear'))&&group.some(s=>s.action.key.endsWith('/front'))
    const count=new Set(group.map(s=>s.action.key.split('/')[0])).size
    return '打开 '+count+' 个内存槽的'+(both?'两端':key.endsWith('/front')?'机头侧':'机尾侧')+'卡扣'
  }
  if(/^drive-\d+\/handle$/.test(key))return '按下释放按钮，打开 '+n+' 个托架拉手'
  if(/^drive-\d+\/(left|right)$/.test(key))return '拨开 U.2 托架的 '+n+' 处锁销'
  if(key.endsWith('/lock/b'))return '松开 '+n+' 个风扇座的压片'
  if(kind?.startsWith('screw-drive-'))return '卸下 SATA 托架的 '+n+' 颗盘底螺钉'
  if(kind?.includes('screw'))return '卸下 '+n+' 颗'+b.name(key).replace(/(固定)?螺钉.*$|\s*\d+$/g,'').replace(/^S\d+[AB]?\s*/,'后窗')+'固定螺钉'
  const titles:Record<string,string>={
    gpu:'沿插槽垂直提起 '+n+' 张 H100',fan:'捏住两侧释放片，取出 '+n+' 只风扇',
    dimm:'垂直取出 '+n+' 根 DDR5 内存',psu:'按下释放舌，抽出 '+n+' 个电源模块',
    'fan-header':'断开 '+n+' 个风扇主板端插头','fan-socket':'取下 '+n+' 个风扇盲插座',
    'ac-far':'断开 '+n+' 根交流电源线的 PDU 端',
    'tray-nvme':'沿导轨抽出 '+n+' 个硬盘托架','tray-sata':'沿导轨抽出 '+n+' 个硬盘托架',
    sata:'从托架取下 '+n+' 块 SATA 盘',nvme:'从托架取下 '+n+' 块 U.2 盘',
    filler:'取出 '+n+' 个托架占位件',blank:'取下 '+n+' 片 PCIe 挡板',intake:'松开两侧卡扣，取下 '+n+' 片进风网罩'
  }
  return (kind&&titles[kind])||label+' 等 '+n+' 件'
}

export function strokeDuration(b:Blueprint,group:readonly Step[]){
  const {key}=group[0].action,part=b.parts.get(key)
  if(key==='chassis')return group[0].action.to==='bench'||group[0].from==='bench'?1980:1420
  if(key==='chassis/support')return 1680
  if(/^(inner|outer)-\d+$/.test(key))return 1910
  if(/^outer-\d+\/(middle|front|reach|rear)$/.test(key)||key.endsWith('/slide'))return 1350
  if(part?.group==='fasteners'||/bolt|screw|hole|\/lock\/b/.test(key))return 1280
  if(part?.owner)return 1210
  if(b.levers.has(key))return 820
  return group.length>1?1180:1270
}
