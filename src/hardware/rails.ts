import type {Blueprint, Context} from '../core/blueprint.js'
import {screws, freeHoles, secureHoles} from './server-parts.js'

// Stations along the common axis. The two intermediate hand-offs are held
// positions, not extra detents. Only the service stop locks both inner rails.
const stops = [
  ['rack/seated','机柜锁定位'],
  ['rack/middle','中轨伸出位'],
  ['rack/extended','中轨检修位'],
  ['rack/entry','内轨导入位'],
  ['rack/aligned','升降台对轨位'],
  ['bench','工作台'],
] as const
const index = (at:string) => stops.findIndex(([id])=>id===at)
const messages = [
  ['握住机耳水平拉出，带动两侧中轨','收回两侧中轨，推至机耳贴合锁定'],
  ['沿中轨拉到检修止挡，左右锁舌卡入','越过止挡后松开两杆，沿中轨平推'],
  ['压住两杆向外拉，越过止挡后松手','沿中轨推进，左右锁舌卡入检修止挡'],
  ['托稳机箱，将左右内轨平行抽出轨口','对准前端滚珠保持架，两侧内轨同时入槽'],
  ['确认两侧脱轨，将机箱转移到工作台','用升降台托起机箱，调平并对准左右轨口'],
]
const support='chassis/support', release='chassis/release'
const service='rack/extended'
export function railOwner(b:Blueprint,id:string){
  return /^(chassis|inner-\d+|outer-\d+)\//.test(id)?b.levers.get(id)?.owner??id:id
}
export function slideDirection(from:string,to:string){return index(to)-index(from)}
function motion(from:string,to:string){
  const a=index(from), z=index(to)
  if(Math.abs(a-z)===1)return messages[Math.min(a,z)][a<z?0:1]
  return to==='bench'?'下架并移到工作台':to==='rack/seated'?'推回机柜并锁定':'移至中轨检修位'
}

function untether(c:Context){
  c.isolate()
  for(const {ends} of c.b.cables.values()){
    const near=ends.find(k=>k.endsWith('/near')),far=ends.find(k=>k.endsWith('/far'))
    if(!near||!far||c.s[near]==='bench'||c.s[far]==='bench')continue
    // An optic may still be connected on a card that is already on the mat.
    let host=c.b.slots.get(c.s[near])?.owner
    while(host&&host!=='chassis'&&c.s[host]!=='bench')host=c.b.slots.get(c.s[host])?.owner
    if(host==='chassis')c.need(near,'bench','先断开服务器端的外线，避免脱轨时拉伤接头')
  }
}

export function rails(b:Blueprint){
  for(const [id,name] of stops)if(id!=='bench')b.slot(id,name,'chassis')
  b.part('chassis','4U 服务器','chassis','rack/seated',{group:'body',transit:true,travel:motion,
    releaseFrom:'rack/seated',description:'握住前把手水平抽拉。到检修止挡后，用额定载荷足够的升降台承托机箱，多人协作，同时下压左右内轨释放杆。不要用机耳提起机箱。'})
  b.toggle(support,'chassis','推入升降台，调平并托住机箱底部','降低台面并撤出升降台',{release:false})
  b.toggle(release,'chassis','同时下压左右内轨释放杆','放开两侧释放杆，让锁舌复位',{release:false})
  b.labels.set(release,'左右内轨释放杆')
  b.labels.set(support,'升降台')
  // A lift is a handoff, not a powered service position. Never energize
  // the machine or reattach a live rack feed while it is in transit.
  for(const key of ['system',...Array.from({length:4},(_,i)=>'ac-'+(i+1)).flatMap(id=>[id+'/near',id+'/far'])]){
    b.guard(key,c=>{
      if(!c.out&&['rack/entry','rack/aligned'].includes(c.s.chassis))
        c.need('chassis',service,'先将机箱推到检修止挡，再操作供电','safety')
    })
  }
  for(const key of [release,support])b.guard(key,c=>{
    if(c.s.chassis!==service)c.reject('先将机箱停在检修止挡')
    if(key===support)c.need(release,'closed','先松开释放杆，让两侧止挡承重')
  })
  b.rule('chassis',c=>{
    const from=index(c.from),to=index(c.to)
    // Re-check on every leg, including reverse travel after a pause.
    if(Math.max(from,to)>2)untether(c)
    if(Math.abs(from-to)>1){
      const [next,name]=stops[from+Math.sign(to-from)]
      c.need('chassis',next,'先移至'+name)
      return
    }
    if(from===5){
      for(const i of [1,2]){
        const inner='inner-'+i,outer='outer-'+i
        c.present(inner,'先在机身装上内轨')
        c.need(inner+'/slide','closed','先沿侧壁向机头滑到位')
        secureHoles(c,inner,2)
        c.present(outer,'先将外轨送入机柜')
        c.need(outer+'/front','closed','先挂稳外轨前钩')
        c.need(outer+'/reach','closed','将外轨后段拉到后立柱')
        c.need(outer+'/rear','closed','先把后钩挂入同高方孔')
        c.need(outer+'/middle','open','将两侧中轨拉到止挡，使滚珠保持架位于前端')
        c.need(outer+'/lock','closed','松开中轨后端锁片，使中轨锁定')
      }
      c.set(support,'open')
    }
    if(from===2){
      if(to===3)c.need(support,'open','先调平升降台，托稳机箱')
      c.need(release,'open','同时下压左右内轨释放杆，再越过止挡')
      c.set(release,'closed')
    }
    if(from>to&&to<=1)c.present('cover-1','先盖好机箱上盖')
    if(to===1||to===5)c.set(support,'closed')
    if(to===0||from===0)for(const side of [1,2])c.set('outer-'+side+'/middle',to===0?'closed':'open')
  })

  for(const [n,side] of [[1,'左'],[2,'右']] as const){
    const inner='inner-'+n,slide=inner+'/slide',outer='outer-'+n
    const front=outer+'/front',lock=outer+'/lock',middle=outer+'/middle',rear=outer+'/rear',reach=outer+'/reach'
    const unloaded=(c:Context)=>c.need('chassis','bench','先用升降台托稳机箱并完全脱轨')
    b.slot('rail/'+inner,side+'内轨挂钩',inner,'chassis')
    b.part(inner,side+'内轨',inner,'rail/'+inner,{group:'rails',description:'对准侧壁两排挂钩，向机头滑入窄槽后用两颗平头螺钉固定。拆下时先卸螺钉，再向机尾滑回宽孔。'})
    b.labels.set(slide,side+'内轨挂钩滑槽')
    b.toggle(slide,inner,side+'内轨向机尾滑动，让挂钩退至宽孔',side+'内轨向机头滑入挂钩窄槽')
    b.guard(slide,c=>{
      unloaded(c)
      c.present(inner,'先将内轨宽孔套在机身挂钩上')
      freeHoles(c,inner,2)
    })
    b.rule(inner,c=>{
      unloaded(c)
      if(c.out){
        freeHoles(c,inner,2)
        c.need(slide,'open','沿侧壁向机尾滑回宽孔后才能向外取下')
      }else c.set(slide,'open')
    })
    screws(b,inner,side+'内轨',2,c=>{
      unloaded(c)
      c.present(inner,'先套入侧壁挂钩')
      c.need(slide,'closed','向机头滑动内轨，使两个螺孔对齐')
    })
    b.slot('rail/'+outer,side+'前立柱方孔',outer)
    b.part(outer,side+'外轨',outer,'rail/'+outer,{group:'rails',description:'先挂前柱，再拉出调节段，把后钩挂到同高方孔。空载时上抬中轨后端锁片才能收轨。拆卸时托住轨身，先摘后钩，再缩短后段，最后摘前钩。'})
    b.labels.set(front,side+'外轨前挂钩')
    b.toggle(front,outer,'托住'+side+'外轨，按住止退件，上提前钩并退出方孔',side+'前钩穿入前柱方孔，下挂锁稳')
    b.labels.set(lock,side+'中轨后端锁片')
    b.labels.set(middle,side+'中轨')
    b.labels.set(rear,side+'外轨后挂钩')
    b.labels.set(reach,side+'外轨伸缩段')
    b.toggle(lock,outer,'向上压住'+side+'中轨后端锁片','松开'+side+'中轨后端锁片',{release:false})
    b.toggle(middle,outer,'拉出'+side+'中轨至锁定，滚珠架停在前口','推过止挡，松开锁片并收回'+side+'中轨',{release:false})
    b.toggle(rear,outer,'按住止退件，上提'+side+'后钩，向柜内退出方孔',side+'后钩穿入同高方孔，向下落座')
    b.toggle(reach,outer,'保持前钩挂稳，缩回'+side+'外轨后段','沿长槽拉出'+side+'外轨后段至后柱')
    for(const key of [front,lock,middle,rear,reach])b.guard(key,c=>{
      unloaded(c)
      c.present(outer,'先把外轨送入机柜')
      if(key===front){
        c.need(reach,'open','先缩回外轨调节段')
        return
      }
      c.need(front,'closed','先把前钩挂入机柜前立柱')
      if(key===lock){
        c.need(middle,'open','先拉出中轨至止挡')
      }else if(key===middle){
        c.need(rear,'closed','后端挂牢后才可伸缩中轨')
        if(!c.out)c.need(lock,'open','先向上压住空载中轨的后端锁片')
        c.set(lock,'closed')
      }else if(key===rear){
        c.need(middle,'closed','收回空载中轨后再操作后钩')
        c.need(reach,'closed','先将可调后段拉到后立柱')
      }else c.need(rear,'open','先上提后钩，退出立柱方孔')
    })
    b.rule(outer,c=>{
      unloaded(c)
      if(c.out){
        c.need(middle,'closed','先解锁并收回中轨')
        c.need(rear,'open','从后立柱上提并退出后钩')
        c.need(reach,'open','收回可调段后再取下前钩')
        c.need(front,'open','托稳轨身，退出前柱方孔')
      }else{
        c.set(front,'open')
        c.set(reach,'open')
        c.set(rear,'open')
      }
    })
  }
}
