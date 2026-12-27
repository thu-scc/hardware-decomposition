import type {Blueprint,Context,World} from '../core/blueprint.js'
import {boardFixed,numbers,screws,freeHoles,secureHoles} from './server-parts.js'

export const inputs=numbers(4).map(n=>'psu-'+n+'/ac')
// Rack outlet order follows the physical A/B strips, seen from the rear.
const pduOutlets=['A · 12','A · 13','B · 13','B · 12']

// Read the actual plug in each PSU, including after cross-patching. Rules
// use Context.at so the planner sees the same dependencies as the meter.
function liveInputs(s:World,at:(slot:string)=>string|undefined){
  const plugs:string[]=[]
  for(const slot of inputs){
    const plug=at(slot)
    if(plug&&s[slot.split('/')[0]]!=='bench'&&s[plug.split('/')[0]+'/far']!=='bench')plugs.push(plug)
  }
  return plugs
}
export const supply=(b:Blueprint,s:World)=>{
  const connected=b.occupancy(s)
  const feeds=liveInputs(s,slot=>connected.get(slot)).length
  return {feeds,mode:!feeds?'isolated':s.system==='closed'?'running':'standby'}
}
export function enclosure(b:Blueprint){
  const extend=(c:Context)=>{
    if(c.s.chassis==='rack/seated')c.need('chassis','rack/extended','先沿导轨拉出机箱，等待中轨锁定')
  }
  b.policy('isolate',c=>{
    c.need('system','open','先关闭系统，避免带载操作','safety')
    for(const plug of liveInputs(c.s,slot=>c.at(slot)))
      c.need(plug,'bench','关机后仍有待机供电，拔下电源模块端的交流线','safety')
  })
  b.policy('lid',c=>{
    c.need('cover-1','bench','先取下机箱上盖')
    c.isolate()
  })
  b.toggle('system','chassis','关闭系统','启动系统', {release:false})
  b.guard('system',c=>{
    if(!c.out){
      c.present('main-1','主板未安装','safety')
      for(const n of [1,2]){
        c.fill('main-1/cpu'+n,'处理器未就位','safety')
        c.fill('main-1/sink'+n,'安装散热器后再开机','safety')
        c.fill('main-1/fan'+(8+n),'开机前恢复散热器风扇供电','safety')
      }
      c.present('cover-1','开机前先装好上盖','procedure')
      for(const i of numbers(4)){
        c.fill('psu-'+i+'/ac','先接上电源模块的交流输入')
        c.present('ac-'+i+'/far','先接好 PDU 供电端')
      }
    }
  })
  b.slot('rack/seated','机柜锁定位','chassis')
  b.slot('rack/extended','中轨检修位','chassis')
  b.part('chassis','4U 服务器','chassis','rack/seated',{group:'body',transit:true,releaseFrom:'rack/seated',description:'在检修位可以打开上盖。完全脱轨前需断开外线，以升降台支撑机箱。'})
  b.rule('chassis',c=>{
    if(c.from==='rack/seated'&&c.to==='bench'||c.from==='bench'&&c.to==='rack/seated')
      c.need('chassis','rack/extended','先到达中轨锁定的检修位置')
    if(c.out){
      c.isolate()
      for(const {ends} of b.cables.values()){
        const near=ends.find(k=>k.endsWith('/near'))
        const far=ends.find(k=>k.endsWith('/far'))
        if(!near||!far||b.parts.get(near)?.kind==='ac-near'||c.s[near]==='bench'||c.s[far]==='bench')continue
        // Follow the *current* hosts. A patch plugged into a loose transceiver
        // or an OCP already on the mat does not tether the chassis.
        let host=b.slots.get(c.s[near])?.owner
        while(host&&host!=='chassis'&&c.s[host]!=='bench')host=b.slots.get(c.s[host])?.owner
        if(host==='chassis')c.need(near,'bench','搬到工作台前先断开外线，避免拉伤接头')
      }
    }
    if(c.to==='rack/seated')c.present('cover-1','先盖好机箱上盖')
    if(c.from==='bench'){
      for(const side of [1,2]){
        c.present('inner-'+side,'先在机身装上内轨')
        c.present('outer-'+side,'请先挂装外轨')
        secureHoles(c,'inner-'+side,2)
      }
    }
  })
  for(const [side,label] of [[1,'左'],[2,'右']] as const){
    for(const [type,suffix] of [['inner','内轨'],['outer','外轨']] as const){
      const id=type+'-'+side
      b.slot('rail/'+id,label+suffix+'固定位置',id,type==='inner'?'chassis':undefined)
      b.part(id,label+suffix,id,'rail/'+id,{group:'rails'})
      b.rule(id,c=>{
        c.need('chassis','bench','用升降台托住机箱，释放两侧止挡后脱轨')
        if(c.out&&type==='inner')freeHoles(c,id,2)
      })
      if(type==='inner')screws(b,id,label+suffix,2,c=>{
        c.need('chassis','bench','内轨需脱轨后再处理')
        c.present(id,'先将内轨滑入机箱挂钩')
      })
    }
  }
  b.slot('chassis/cover','机箱上盖导向槽','cover','chassis')
  b.part('cover-1','机箱上盖','cover','chassis/cover',{group:'body',description:'左右各一颗固定螺钉。按住两只释放按钮，沿导向槽滑开后抬起。'})
  b.rule('cover',c=>{
    extend(c)
    if(c.out)freeHoles(c,c.key,2)
    else for(const key of ['daughter-1/prelift','fanframe-1/guide','cpu-1/rail','cpu-2/rail','cpu-1/force','cpu-2/force']){
      if(c.s[key]==='open'&&c.s[b.levers.get(key)!.owner]!=='bench')c.need(key,'closed','先放平机内抬起的组件')
    }
    c.isolate()
  })
  screws(b,'cover-1','上盖',2,c=>{extend(c);c.present('cover-1','滑回上盖后才能固定');c.isolate()})
  b.slot('chassis/brace','横梁支座','brace','chassis')
  b.part('brace-1','GPU 固定横梁','brace','chassis/brace',{group:'gpu'})
  b.rule('brace',c=>{c.lid();if(c.out)freeHoles(c,c.key,4);else boardFixed(c)})
  screws(b,'brace-1','横梁',4)
  for(const i of numbers(4)){
    const id='psu-'+i,wire='ac-'+i
    b.slot('chassis/psu'+i,'电源仓 '+i,'psu','chassis')
    b.part(id,'电源模块 '+i,'psu','chassis/psu'+i,{group:'power',description:'抽出时按住释放舌。推入时锁舌会自动扣合。'})
    b.slot(id+'/ac','PSU '+i+' 输入','ac-near',id)
    b.slot('pdu/ac'+i,'PDU '+pduOutlets[i-1],'ac-far')
    b.part(wire+'/near','AC '+i+' 机侧','ac-near',id+'/ac',{group:'power'})
    b.part(wire+'/far','AC '+i+' 供电端','ac-far','pdu/ac'+i,{group:'power'})
    b.cable(wire,'交流电源线 '+i,[wire+'/near',wire+'/far'],'power')
  }
  b.rule('psu',c=>{if(c.out)c.empty(c.key+'/ac','先拔下本模块的交流输入');else c.present('main-1','先装回主板')})
  // Either end breaks a feed. A redundant input can be serviced live.
  const disconnect=(c:Context,peer:string)=>{
    if(c.s.system==='open'||c.s[peer]==='bench')return
    if(liveInputs(c.s,slot=>c.at(slot)).length===1)
      c.need('system','open','切断最后一路供电前先关机','safety')
  }
  b.rule('ac-near',c=>{
    if(c.out)disconnect(c,c.key.split('/')[0]+'/far')
    else c.present(c.to.split('/')[0],'电源模块未就位')
  })
  b.rule('ac-far',c=>{
    const peer=c.key.split('/')[0]+'/near'
    if(c.out)disconnect(c,peer)
    else c.present(peer,'先接好电源模块端，再接通 PDU','procedure')
  })
}
