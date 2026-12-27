import type {Blueprint,Context} from '../core/blueprint.js'
import {numbers,freeHoles,secureHoles,activeSlot,screws} from './server-parts.js'

export function sataBay(raid:boolean,bay:string){
  return raid||bay==='cage-1/bay21'||bay==='cage-1/bay22'
}

export function drives(b:Blueprint,raid:boolean) {
  for(const i of numbers(24)){
    const id='drive-'+i,bay='cage-1/bay'+i,name='盘位 '+String(i-1).padStart(2,'0')
    const u2=i<=(raid?2:4),loaded=raid||u2||i===21||i===22
    const kind=u2?'nvme':'sata',tray='tray-'+kind
    b.slot(bay,name,tray,'cage-1')
    b.part(id,'硬盘托架 '+i,tray,bay,{group:'storage',batch:'tray',description:u2?'U.2 免工具托架。向外拨开前后两只蓝色锁销。':'SATA 托架。盘体由底面四颗螺钉固定。'})
    b.toggle(id+'/handle',id,'打开托架 '+i+' 拉手','压回托架 '+i+' 拉手', {release:false})
    b.slot(id+'/disk','托架 '+i+' · '+(u2?'U.2':'SATA'),u2?'nvme':loaded?'sata':'filler',id)
    const disk=loaded?'ssd-'+i:'filler-'+i
    b.part(disk,(loaded?u2?'Solidigm D7-PS1010':'Solidigm D3-S4620':'导风占位件')+' · '+i,loaded?kind:'filler',id+'/disk',{group:'storage'})
    if(u2)for(const [side,label] of [['left','左前'],['right','左后']]){
      const key=id+'/'+side
      b.toggle(key,id,'掰开'+label+'锁销','扣回'+label+'锁销', {release:false})
      b.guard(key,c=>c.need(id,'bench','先把托架抽到工作台'))
    }
    if(!u2&&loaded)screws(b,id,'托架 '+i,4,c=>{
      c.need(id,'bench','必须先抽出托架才能操作底面')
      c.fill(id+'/disk','先将 SATA SSD 放到托架内')
    })
  }
  for(const kind of ['nvme','sata','filler']){
    b.rule(kind,c=>{
      const id=activeSlot(c).split('/')[0]
      c.need(id,'bench','先把托架从盘笼取出')
      if(kind==='sata')freeHoles(c,id,4)
      if(kind==='nvme')for(const side of ['left','right'])c.need(id+'/'+side,'open','先掰开两只固定锁销')
    })
  }
  const tray=(c:Context)=>{
    const id=c.key
    c.need(id+'/handle','open','先弹开拉手')
    if(!c.out){
      for(const key of ['bpframe-1','backplane-1','cage-1'])c.present(key,'先安装盘笼和背板')
      const disk=c.at(id+'/disk')
      if(disk){
        const kind=b.parts.get(disk)?.kind
        if(kind==='sata')secureHoles(c,id,4)
        if(kind==='nvme')for(const side of ['left','right'])c.need(id+'/'+side,'closed','将两个锁销扣回')
        if(kind==='sata'&&!sataBay(raid,c.to))
          c.reject('直连机型只有 20 和 21 号位具备 SATA 数据通道')
      }
    }
  }
  b.rule('tray-nvme',tray)
  b.rule('tray-sata',tray)
}
