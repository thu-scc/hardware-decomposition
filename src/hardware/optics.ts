import type {Blueprint} from '../core/blueprint.js'

export function optics(b:Blueprint){
  const ocp='ocp-1',screw=ocp+'/bolt'
  b.slot('main-1/aiom','AIOM 后置插槽','ocp','main-1')
  b.part(ocp,'OCP 双口网卡','ocp','main-1/aiom',{group:'network',description:'两个 SFP28 笼子。可以连同光模块和光纤一起移至工作台。'})
  b.toggle(screw,ocp,'旋松 OCP 防脱螺钉','锁紧 OCP 防脱螺钉')
  b.guard(screw,c=>{c.present(ocp,'先把网卡推入导轨');c.isolate()})
  b.rule('ocp',c=>{
    c.isolate()
    c.need(screw,'open','先旋松 OCP 防脱螺钉')
    if(!c.out)c.present('main-1','请先装好 AIOM 所在的主板')
  })
  for(const i of [1,2]){
    const id='sfp-'+i,bail=id+'/bail'
    b.slot(ocp+'/port'+i,'OCP · P'+i,'sfp',ocp)
    b.part(id,'SFP28 光模块 '+i,'sfp',ocp+'/port'+i,{group:'network',description:'先拔 LC，才能翻开拉环退出模块。合环后可以在桌上预接光纤。'})
    b.toggle(bail,id,'翻开光模块 '+i+' 拉环','合上光模块 '+i+' 拉环', {release:false})
    b.guard(bail,c=>{if(c.out)c.empty(id+'/lc','LC 插头挡住了拉环，先拔光纤')})
  }
  b.rule('sfp',c=>{
    if(c.out)c.empty(c.key+'/lc','先拔光纤，再操作模块拉环')
    c.need(c.key+'/bail',c.out?'open':'closed',c.out?'先翻开拉环':'先将拉环合上')
  })
  // The two rear switches use odd-numbered ports in the upper row.
  for(const [type,host,panel,ports] of [
    ['lc','sfp','光交换机 U41',[45,47]],
    ['lan','riser','以太网交换机 U40',[1,3]],
    ['ipmi','riser','以太网交换机 U40',[25]],
    ['dac','nic','IB 交换机 U42 前侧',[1]]
  ] as const){
    for(let i=1;i<=ports.length;i++){
      const id=type+'-'+i,owner=host+'-'+(type==='lc'?i:1)
      const name=type==='lc'?'LC 光纤 '+i:type==='lan'?'以太网线 '+i:type==='ipmi'?'IPMI 管理网线':'IB DAC'
      const port=type==='lc'?'lc':type==='lan'?'lan'+i:type==='ipmi'?'ipmi':'osfp'
      const near=owner+'/'+port,group=type==='ipmi'?'management':'network'
      const far='switch/'+id
      // Dedicated management bundle, same physical RJ45 connectors.
      const accepts=(end:string)=>type==='lan'||type==='ipmi'?['lan-'+end,'ipmi-'+end]:type+'-'+end
      const copper=type==='lan'||type==='ipmi'
      b.slot(near,b.name(owner)+' · '+port.toUpperCase(),accepts('near'),owner,
        copper?{preferredPeer:far,preferredKind:type+'-near'}:undefined)
      b.slot(far,panel+' · '+ports[i-1]+' 口',accepts('far'),undefined,
        copper?{preferredPeer:near,preferredKind:type+'-far'}:undefined)
      b.part(id+'/near',name+' 设备端',type+'-near',near,{group})
      b.part(id+'/far',name+' 交换机端',type+'-far',far,{group})
      b.cable(id,name,[id+'/near',id+'/far'],group)
    }
  }
  b.rule('lc-near',c=>{if(!c.out)c.need(c.to.split('/')[0]+'/bail','closed','先收拢光模块拉环')})
  for(const type of ['lan-near','ipmi-near','dac-near'])b.rule(type,c=>{
    if(!c.out)c.present(c.to.split('/')[0],'线缆到不了未就位的网卡')
  })
}
