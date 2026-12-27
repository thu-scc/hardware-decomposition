import type {World} from '../core/blueprint.js'
import type {Machine} from '../machines/as4125.js'
import {targets} from '../machines/goals.js'
import {satisfied,type Goal} from '../core/planner.js'

export type Task={id:string;label:string;target:string;description:string}
export type Lesson={task:Task;phase:'remove'|'assemble'|'complete'}

export function tasks(m:Machine):Task[]{
  const rows=[
    ['gpu','更换 H100','gpu-1','先断电并拆桥，复装时先装桥再固定后窗。'],
    ['h100','H100 本体拆装','h100/cooler','在工作台上分离挡板、背板、压架、PCB 和散热器。'],
    ['ocp','拆装 OCP 网卡','ocp-1','松开防脱螺钉，可带着模块和光纤抽出网卡。'],
    ['optic','更换 SFP28 光模块','sfp-1','先拔 LC 才能翻开拉环。装回时可先接纤。'],
    ['battery','更换纽扣电池','battery-1','托稳子板处理底部接头，保留能留在主板上的线。'],
    ['u2','更换 U.2 SSD','ssd-1','退出托架，在工作台解开两只侧面锁销。'],
    ['sata','更换 SATA SSD','ssd-21','退出托架，松开底面四颗螺钉。'],
    ['memory','更换 DDR5 内存','dimm-11','打开两端锁扣，对齐防呆缺口。'],
    ['fan','更换系统风扇','fan-1','捏住释放片，沿导向槽拔出。'],
    ['fanframe','拆装风扇架','fanframe-1','微抬总成，先从下方断开主板端。'],
    ['backplane','更换硬盘背板','backplane-1','整排抽出盘架，取出支架后再分离背板。'],
    ['sensor','拆装进风测温线','inlet-1/plug','单独拔插 JIPMB1，不需要先移走背板支架。'],
    ['cpu','更换 EPYC 处理器','cpu-1','按交叉顺序处理散热器，打开 SP5 压框。'],
    ['paste','更换导热硅脂','sink-1/tim','移走散热器后清洁接触面，重新涂布。'],
    ['nic','更换 ConnectX-7','nic-1','松开 DAC，移除后窗螺钉。GPU 横梁可以保留。'],
    ['raid','更换阵列卡','raid-1','分别处理 J17 与 J18，保留背板端。'],
    ['psu','更换电源模块','psu-1','断开该路交流线，按下释放片。推入后自动锁定。'],
    ['blank','更换 PCIe 挡板','blank-1','先卸螺钉，再握住挡板上端抽出。'],
    ['front','拆装进风网罩','intake-1','分开取下三片进风网罩。'],
    ['cover','拆装上盖','cover-1','取下两侧螺钉，同时按下两个释放钮。'],
    ['rails','服务器上下架','chassis','在检修止挡托住机箱，下压双杆脱轨。上抬锁片收中轨，分开拆装前后挂钩与机身内轨。'],
    ['wiring','机内接线','wire-1/pull','各端独立，拉带解锁后沿插合方向拔出。'],
    ['all','服务器完整拆装','chassis','关机后只拔服务器端，保留 PDU 和交换机上的接头。拆至维修边界，再装回上架。']
  ]
  return rows.filter(row=>row[0]!=='raid'||m.raid).map(([id,label,target,description])=>({id,label,target,description}))
}
export function lessonGoals(m:Machine,s:World,l:Lesson):Goal[]{
  if(l.phase==='complete')return []
  if(l.task.id==='h100')return targets(m.b,s,l.phase,'h100')
  if(l.phase==='assemble')return targets(m.b,s,'assemble')
  if(l.task.id==='all'||l.task.id==='rails')return targets(m.b,s,'remove',l.task.id)
  if(l.task.id==='wiring')return [...m.b.cables.values()].filter(x=>x.id.startsWith('wire-')||x.id==='inlet-1').flatMap(x=>x.ends.map(key=>({key,to:'bench'})))
  if(l.task.id==='front')return [1,2,3].map(i=>({key:'intake-'+i,to:'bench'}))
  return [{key:l.task.target,to:m.b.levers.has(l.task.target)?'open':'bench'}]
}
export function advance(m:Machine,s:World,l:Lesson):Lesson{
  const current:Lesson=l.phase==='complete'?{...l,phase:'assemble'}:l
  if(!lessonGoals(m,s,current).every(g=>satisfied(m.b,s,g)))return current
  return {...l,phase:l.phase==='remove'?'assemble':'complete'}
}
