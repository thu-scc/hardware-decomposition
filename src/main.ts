import {machine} from './machines/as4125.js'
import {targets,groupNames} from './machines/goals.js'
import {actionIntent,choices,completedAction,describePart,type Choice} from './machines/menu.js'
import {menuCommands,selection,type MenuCommand,type Selection} from './machines/placement.js'
import {execute} from './core/action.js'
import {Session,type Result,type Attempt} from './core/session.js'
import {plan,type Intent,type Goal,type Step} from './core/planner.js'
import {type World} from './core/blueprint.js'
import {createRackLabels} from './interaction/rack-labels.js'
import {createView,type Action,type Hint} from './interaction/view.js'
import {createStage,type Stage,type VisualItem} from './rendering/index.js'
import {Player} from './animation/player.js'
import {advance,lessonGoals,tasks,type Lesson} from './lessons/tasks.js'
import {supply} from './hardware/enclosure.js'

declare const MODEL_THUMBS:Record<string,string>
const raid=new URL(location.href).searchParams.get('storage')!=='direct'
const ui=createView((cmd,id)=>void dispatch(cmd,id).catch(error=>{console.error(error);ui.notice(String(error),'error')}))
const cabinetLabels=createRackLabels(ui.canvas)
const exploration=machine(raid)
let m=exploration
let session=new Session(m.b,m.initial)
let workspace:Session|undefined
let lesson:Lesson|undefined
let stage:Stage,player:Player
let selected:string|null=null
let demo=false,responding=false,speed=1
let illustration:AbortController|undefined
let afterStroke:{cmd:string;id:string}|undefined
let available:MenuCommand[]=[]
let placing:(Selection & {restore:ReturnType<Stage['saveView']>; socket?:string; framed:string[]})|undefined
let activePlan:Step[]|undefined
let recommended:Step[]=[]
let hints:{id:string;label:string}[]=[]
const thumbnail=(id:string)=>MODEL_THUMBS[id.split('-')[0]]
const labels:Record<string,string>={isolated:'交流输入已断开',standby:'待机供电',running:'运行中'}
const presets=[
  {id:'rack',label:'完整上架'},{id:'bench',label:'已下架'},
  {id:'open',label:'已开盖'},{id:'gpu',label:'取下加速卡'},
  {id:'full',label:'全部拆开'}
]
function attach(){
  const {b}=m
  const items:VisualItem[]=[...b.parts.values(),
    ...[...b.levers.values()].map(x=>({id:x.id,name:b.name(x.id),owner:x.owner,kind:'lever',slots:[]})),
    ...[...b.cables.values()].map(x=>({id:x.id,name:x.name,kind:'cable',slots:[],group:x.group}))]
  if(stage)stage.dispose()
  stage=createStage(ui.canvas,items,raid,id=>{
    if(session.running||responding)return
    if(!placing)select(id)
    else if(!id)void dispatch('cancel-place')
    else if(placing.targets.has(id))void dispatch('place',id)
  },(id,x,y)=>ui.hover(id&&!session.running&&!responding&&!placing?m.b.name(id):null,x,y))
  player=new Player(stage,ui.playback)
  player.speed=speed
  const groups=new Set(items.map(x=>x.group))
  ui.setup({tasks:tasks(m),presets,
    parts:items.map(i=>({id:i.id,label:i.name,description:i.id,thumbnail:thumbnail(i.id)})),
    groups:Object.entries(groupNames).filter(([id])=>groups.has(id)).map(([id,label])=>({id,label}))})
}
function replaceWorld(lab:boolean){
  if(m.lab!==lab){
    m=lab?machine(raid,true):exploration
    attach()
  }
}
function stopPlacement(){
  if(!placing)return
  placing=undefined
  stage.aimTargets([])
  ui.placement(null)
}
function startPlacement(items:Choice[]){
  const picking=selection(items)
  ui.menu(null);ui.hints([]);ui.hover(null)
  stage.highlight(picking.mode==='slot'?picking.subject:selected)
  const ids=[...picking.targets.keys()]
  const multiplePorts=picking.mode==='part'&&items.some(item=>item.goals[0].to!==picking.subject)
  const socket=picking.mode==='part'&&!multiplePorts?picking.subject:undefined
  // Loose ends may be split between a rack and a cart several metres
  // away. Keep the rack legible and name the off-camera coils separately.
  const patch=picking.mode==='part'&&ids.every(id=>/^(ac|lan|lc|dac)-\d+\/(near|far)$/.test(id))
  // Never project the inlet of a PSU or transceiver resting on the
  // bench onto another unit in the rack, even if both accept this lead.
  const inlets=picking.mode==='slot'&&ids.every(id=>/^(sfp-\d+\/lc|psu-\d+\/ac|drive-\d+\/disk)$/.test(id))
  const parked=patch?ids.filter(id=>m.b.cables.get(m.b.parts.get(id)!.owner!)!.ends.every(k=>session.world[k]==='bench')):
    inlets?ids.filter(id=>session.world[m.b.slots.get(id)!.owner!]==='bench'):[]
  const other=new Set(parked.length<ids.length?parked:[])
  const framed=ids.filter(id=>!other.has(id))
  placing={...picking,restore:placing?.restore??stage.saveView(),socket,framed}
  ui.placement({
    title:picking.mode==='slot'?'选择安装位置':patch?'选择要接入的线缆':'选择要安装的部件',
    subject:m.b.name(multiplePorts&&selected?selected:picking.subject),
    targets:ids.map(id=>{
      const slot=m.b.slots.get(id)
      const card=slot?.accepts.includes('gpu-power')&&slot.owner
      const label=card?m.b.name(id)+' · '+m.b.name(session.world[card]):m.b.name(id)
      const offsite=other.has(id)?(inlets?'工作台':'理线车'):undefined
      return {id,label,offsite,automatic:picking.targets.get(id)!.every(c=>c.auto)}
    })
  })
  stage.aimTargets(framed,placing.socket)
  ui.canvas.focus({preventScroll:true})
  refreshAnchors()
}
function cancelPlacement(){
  const restore=placing?.restore
  // Cancelling a picker is still the same selection and world. Keep
  // the safe retry offered by the failed attempt on this exact socket.
  const retry=available.find(item=>item.id==='recover')
  stopPlacement()
  select(selected,retry&&'run' in retry?retry.run:undefined)
  restore?.()
  refreshAnchors()
}
function showHardware(id:string,s:World){
  const {b}=m
  const detail=describePart(b,s,id)
  if(id==='system')detail.description='关闭系统后仍可能有待机供电。维护机内硬件前，先关机并断开全部交流输入。'
  if(id==='chassis'||id==='system'){
    const power=supply(b,s)
    detail.status=labels[power.mode]+' · '+power.feeds+' 路供电'+(id==='chassis'?' · '+b.name(s.chassis):'')
  }
  ui.hardware({...detail,thumbnail:thumbnail(id)})
  return detail
}
function select(id:string|null,retry?:Choice){
  stopPlacement()
  const {b}=m,s=session.world
  selected=id
  stage.highlight(id)
  ui.hover(null)
  available=[]
  if(!id){ui.menu(null);ui.hardware(null);return}
  const detail=showHardware(id,s)
  const raw=choices(b,s,id,!!lesson&&!demo)
  available=menuCommands(b,s,id,raw)
  if(retry)available.unshift({id:retry.id,label:retry.label,auto:true,run:retry})
  if(lesson&&!demo&&recommended.length){
    const next=recommended[0]
    if(next.action.key===id||raw.some(x=>x.goals[0].key===next.action.key&&x.goals[0].to===next.action.to)){
      const offer=(id:string,label:string,goals:Goal[])=>{
        available.push({id,label,auto:true,run:{id,label,goals,auto:true,intent:lesson!.phase==='assemble'?'assemble':'remove'}})
      }
      offer('sample','演示此动作 · '+next.label,[next.action])
      const subject=b.parts.get(next.action.key)
      // Consecutive stops of one server are mutually exclusive positions.
      // Only independent copies can be completed as one repeated action.
      if(subject&&!subject.transit){
        const kind=subject.kind
        const run:Goal[]=[]
        for(const step of recommended){
          if(b.parts.get(step.action.key)?.kind!==kind||run.some(g=>g.key===step.action.key))break
          run.push(step.action)
        }
        if(run.length>1)offer('repeat','同样完成本组 '+run.length+' 件',run)
      }
    }
  }
  const kind=b.parts.get(id)?.kind
  const noTarget=kind==='gpu-power'?'没有可达的空闲 16 针接口。请先检查机内的 H100 和主板供电座。':
    kind==='gpu-feed'?'没有可用的配对供电座。请检查主板及同列的两个 8 针座。':'当前没有可用的操作。'
  const note=raw.find(c=>c.blocked)?.blocked??noTarget
  const actions:Action[]=available.map(entry=>{
    const {id,label,auto}=entry
    const choice='run' in entry?entry.run:entry.pick[0]
    const goal=choice.goals[0]
    // During reassembly a lesson can still ask to undo a fastener.
    // Colour that stroke independently of the planner's overall intent.
    const direction=goal.key==='system'||goal.key==='chassis/support'?'control':
      id==='sample'||id==='repeat'?actionIntent(b,s,goal):choice.intent
    return {id,label,auto,direction}
  })
  // The cover, bracket or screws may make a real attempt impossible.
  // Offer the contact illustration separately from the safe removal plan.
  if(!lesson&&kind==='gpu'&&s[id]!=='bench'&&supply(b,s).feeds&&
     raw.some(c=>c.id==='direct|'+id+'=bench'&&c.blocked)){
    actions.push({id:'live-contact',label:'模拟带电拔卡',auto:false,direction:'risk'})
  }
  ui.menu({...detail,id,actions,note:actions.length?undefined:note})
  ui.anchor(stage.anchor(id))
}
function refresh(id:string|null=selected,clearOffscreen=false,retry?:Choice){
  const s=session.world
  stage.render(s)
  ui.header(raid?'raid':'direct',workspace?'train':'explore',speed)
  recommended=[]
  if(lesson){
    lesson=advance(m,s,lesson)
    const {phase,task}=lesson
    const done=phase==='complete'
    const p=plan(m.b,s,lessonGoals(m,s,lesson),phase==='assemble'?'assemble':'remove')
    if(p.ok)recommended=p.steps
    const label=phase==='remove'?'拆卸':done?'完成':'安装'
    ui.training({id:task.id,title:task.label+' · '+label,done:done?2:phase==='remove'?0:1,total:2,
      recommendation:done?'目标已达成':p.ok?recommended[0]?.label??'检查当前装配':p.reason,
      reason:task.description,demo})
  }else ui.training(null)
  for(const id of ['batch','preset-area'])document.getElementById(id)!.hidden=!!workspace
  hints=[]
  const occupied=m.b.occupancy(s)
  for(const p of m.b.parts.values()){
    if(p.kind==='gpu'&&s[p.id]==='bench'&&[1,2,3].some(i=>!occupied.has(p.id+'/cap'+i)))
      hints.push({id:p.id,label:'建议盖好 NVLink 保护盖'})
  }
  if(s['daughter-1']!=='bench')for(const slot of m.b.slots.values()){
    if(!slot.accepts.includes('blank')||occupied.has(slot.id))continue
    if(slot.id.endsWith('B')&&occupied.get(slot.id.slice(0,-1))?.startsWith('gpu-'))continue
    hints.push({id:slot.id,label:'建议补装后窗挡板'})
  }
  ui.hints([])
  // A reduced-motion commit can be the first frame at the new pose.
  // Test the new anchor only after rendering that state.
  if(clearOffscreen&&id){
    const p=stage.anchor(id)
    if(!p||p.x<0||p.y<0||p.x>ui.canvas.clientWidth||p.y>ui.canvas.clientHeight)id=null
  }
  select(id,retry)
}
let contactProjection:(()=>ReturnType<Stage['anchor']>)|undefined
function refreshAnchors(){
  if(contactProjection)ui.anchor(contactProjection())
  cabinetLabels(session.running||illustration||placing||selected?[]:stage.cabinetLabels())
  if(session.running||illustration)return
  if(placing){ui.project(id=>stage.targetPoint(id));return}
  if(selected){
    // The handle is at one end of the carrier. Keep the actual disk and
    // the neighbouring optical port accessible beside the action list.
    const nearby:string[]=[]
    if(/^drive-\d+$/.test(selected)&&session.world[selected]==='bench')nearby.push(selected+'/disk')
    if(selected==='ocp-1'||(/^sfp-\d+$/.test(selected)&&session.world[selected]!=='bench')){
      nearby.push('ocp-1/bolt','ocp-1/port1','ocp-1/port2')
      if(selected!=='ocp-1')nearby.push(selected+'/bail',selected+'/lc')
    }
    if(/^(psu-\d+(\/ac)?|ac-\d+(\/near)?)$/.test(selected))
      for(let i=1;i<=4;i++)nearby.push('psu-'+i+'/ac')
    const occupied=m.b.occupancy(session.world)
    const clear=nearby.flatMap(slot=>{
      const p=stage.targetPoint(occupied.get(slot)??slot)
      return p?[p]:[]
    })
    ui.anchor(stage.anchor(selected),clear)
  }
  if(!hints.length)return
  const points:Hint[]=[]
  for(const item of hints){
    const point=stage.anchor(item.id)
    if(point)points.push({...point,...item})
  }
  ui.hints(points)
}

async function contactWarning(id:string,key:string,slot:string,level:'procedure'|'safety'|'physical',message:string,live:boolean){
  contactProjection=()=>stage.contactAnchor(slot,key)??stage.targetPoint(id)??stage.anchor(key)
  try{await ui.risk(level,message,contactProjection(),live,illustration?.signal)}
  finally{contactProjection=undefined}
}

// Illustrate the hazardous instant on an unobstructed drawing. Replay a
// verified plan into local values to find the exact card and its real slot.
// No preparation or electrical change is ever sent to the live session.
async function illustrateContact(key:string){
  const {b}=m,source=session.world
  if(lesson||b.parts.get(key)?.kind!=='gpu'||source[key]==='bench'||!supply(b,source).feeds)return
  const preparation=plan(b,source,[{key,to:'bench'}],'remove')
  if(!preparation.ok){ui.notice(preparation.reason,'error');return}
  let from=source
  for(const {action} of preparation.steps){
    const next=execute(b,from,action)
    if(!next.ok)return
    if(action.key!==key){from=next.world;continue}
    const restore=stage.saveView()
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
    const fade=async(show:boolean)=>{
      if(!reduced)await ui.canvas.animate([{opacity:show?0:1},{opacity:show?1:0}],{duration:180,easing:'ease-in-out'}).finished
      ui.canvas.style.opacity=show?'':'0'
    }
    const message='H100 不支持带电插拔，可能损坏插槽或显卡。请关机并断开全部交流输入。'
    const {signal}=illustration=new AbortController()
    ui.menu(null);ui.hover(null);ui.hints([])
    try{
      ui.notice('带电拔卡模拟 · 示意图已移开上盖和固定件。按 Esc 退出。')
      await fade(false)
      if(signal.aborted)return
      stage.render(from)
      const reveal=async()=>{
        await fade(true)
        if(signal.aborted)return
        await new Promise<void>(resolve=>{
          const timer=setTimeout(resolve,reduced?350:580)
          signal.addEventListener('abort',()=>{clearTimeout(timer);resolve()},{once:true})
        })
      }
      await player.attempt(b,from,next.world,action,
        id=>contactWarning(id,key,from[key],'safety',message,true),{reveal,signal})
      await fade(false)
    }finally{
      try{
        refresh(key)
        restore(true)
        await fade(true)
      }finally{illustration=undefined}
      if(signal.aborted)ui.notice('已退出模拟，装配状态未改变。')
      else ui.notice('模拟结束，装配状态未改变。'+message,'error',true)
    }
    break
  }
}

async function perform(goals:Goal[],intent:Intent,automatic:boolean,scope?:string){
  const extra=!!lesson&&!automatic&&!recommended.some(step=>goals.some(g=>g.key===step.action.key&&g.to===step.action.to))
  const source=session.world
  const original=selected
  const animate=player.animate(m.b,automatic)
  const move:typeof animate=(...params)=>{
    ui.menu(null);ui.hints([]);ui.hover(null)
    // A pause must describe the last completed group, not the state
    // before the entire repair (in particular, the number of live feeds).
    if(automatic&&original)showHardware(original,params[0])
    return animate(...params)
  }
  let illustrated=false,retry:Choice|undefined
  const attempt:Attempt=async(from,preview,action,problem)=>{
    illustrated=true
    ui.menu(null);ui.hints([]);ui.hover(null)
    const supplyState=supply(m.b,from)
    const live=problem.level==='safety'&&supplyState.feeds>0&&action.key!=='system'
    const kind=m.b.parts.get(action.key)?.kind
    const accelerator=kind==='gpu'||kind==='gpu-power'||kind==='gpu-feed'
    const cause=live&&accelerator?
      (supplyState.mode==='standby'?'关机后仍有待机供电。':'系统仍在运行。')+
      '带电插拔'+(kind==='gpu'?'显卡':' GPU 供电线')+'可能损坏接口，请关机并断开全部交流输入。':
      problem.reason
    const slot=m.b.slots.has(action.to)?action.to:from[action.key]
    await player.attempt(m.b,from,preview,action,
      id=>contactWarning(id,action.key,slot,problem.level,cause,live))
    ui.notice('操作已回退 · '+cause,'error',true)
  }
  let result:Result
  try{
    result=automatic?await session.auto(goals,intent,ui.confirm,move,steps=>{
      activePlan=steps
      if(!steps.length)ui.notice('已经满足这一目标')
    }):await session.direct(goals[0],move,attempt)
    if(result.status==='cancelled'||result.status==='stale'){demo=false;return false}
    if(result.status==='blocked'){
      if(illustrated){
        // Once the user has tried this particular slot, offer one safe
        // recovery right there. It belongs only to this transient menu.
        const {key,to}=goals[0]
        if(!lesson&&m.b.slots.has(to)&&!m.b.parts.get(key)?.transit&&plan(m.b,source,goals,intent).ok){
          retry={id:'recover',label:'按规范自动完成 · '+m.b.name(to),auto:true,intent,goals}
        }
        return false
      }
      const level=result.problem?.level??'physical'
      const anchor=stage.anchor(goals[0].key)??(original?stage.anchor(original):null)
      void ui.risk(level,result.reason,anchor,level==='safety'&&supply(m.b,source).feeds>0)
      return false
    }
    if(result.status==='interrupted')demo=false
    if(result.status==='complete'&&extra)ui.notice('这一步可以执行，但当前任务不需要。验收时请恢复完整装配。','suggestion')
    else if(result.status==='complete'&&source!==session.world&&!afterStroke&&!demo&&scope!=='all'){
      const message=scope?groupNames[scope]+(intent==='remove'?'已拆卸':'已装配'):
        completedAction(m.b,source,session.world,goals,original)
      ui.notice(message,'complete')
    }
    return result.status==='complete'
  }finally{
    activePlan=undefined
    player.clear()
    const far=original&&source[original]!==session.world[original]&&session.world[original]==='bench'
    // A filled aperture is no longer pickable. Bind the callout and F
    // to the plug or part now occupying it, even after a cross-patch.
    const seated=original&&m.b.slots.has(original)?m.b.occupancy(session.world).get(original):null
    refresh(retry?goals[0].to:seated??original,!!far,retry)
  }
}
function startTask(id:string){
  const task=tasks(m).find(t=>t.id===id)
  if(!task)return
  replaceWorld(id==='h100')
  session=new Session(m.b,m.initial)
  lesson={task,phase:'remove'}
  demo=false
  if(m.lab){
    const p=plan(m.b,m.initial,[{key:'gpu-1',to:'bench'}],'remove')
    if(p.ok)session.load(p.result)
  }
  refresh(null)
  stage.view('iso')
  if(m.lab)stage.focus('gpu-1')
}
function preset(id:string){
  let state=m.initial
  if(id!=='rack'){
    const goals:Goal[]=id==='full'?targets(m.b,state,'remove'):[{key:'chassis',to:'bench'}]
    if(id==='open')goals.push({key:'cover-1',to:'bench'})
    if(id==='gpu')goals.push(...targets(m.b,state,'remove','gpu'))
    const p=plan(m.b,state,goals,'remove')
    if(!p.ok){ui.notice(p.reason,'error');return}
    state=p.result
  }
  session.load(state)
  refresh(null)
  const mode=id==='full'?'table':'iso'
  stage.view(mode)
}
function dag(){
  let steps=activePlan??(lesson?recommended:undefined)
  if(!steps){
    if(placing){ui.notice('选定安装位置后才能确定这一步的依赖。');return}
    const scope=document.querySelector<HTMLSelectElement>('#scope')!.value
    const entry=available.find(x=>x.auto)??available[0]
    if(entry&&'pick' in entry&&entry.pick.length!==1){ui.notice('请先选择要安装的部件和位置。');return}
    const object=entry&&('run' in entry?entry.run:entry.pick[0])
    for(const mode of ['remove','assemble'] as const){
      const p=plan(m.b,session.world,object?.goals??targets(m.b,session.world,mode,scope),object?.intent??mode)
      if(p.ok&&p.steps.length){steps=p.steps;break}
    }
  }
  if(!steps?.length){ui.notice('当前没有待执行的动作');return}
  ui.graph(steps.map((s,i)=>({id:String(i+1),label:s.label,needs:s.needs.map(k=>String(k+1))})))
}
async function dispatch(cmd:string,id=''){
  if(cmd==='storage'&&raid===(id==='raid'))return
  if(cmd==='speed'){speed=Number(id);player.speed=speed;ui.header(raid?'raid':'direct',workspace?'train':'explore',speed);return}
  if(cmd==='camera'){stage.view(id);return}
  if(cmd==='frame-targets'){if(placing)stage.aimTargets(placing.framed,placing.socket);return}
  if(cmd==='focus'){
    if(placing)stage.aimTargets(placing.framed,placing.socket)
    else if(selected)stage.focus(selected)
    return
  }
  if(cmd==='graph'){dag();return}
  if(cmd==='pause'||cmd==='resume'){player.pause(cmd==='pause');return}
  if(cmd==='takeover'||cmd==='practice'){
    demo=false;session.takeover();player.takeover()
    if(!responding)refresh()
    return
  }
  if(responding||session.running){
    if((session.running||illustration)&&['reset','mode','storage','task','preset','part'].includes(cmd)){
      afterStroke={cmd,id}
      if(illustration){illustration.abort();return}
      demo=false
      session.takeover()
      player.takeover()
      ui.notice('当前动作完成后切换')
    }else if(illustration)ui.notice('按 Esc 退出风险模拟。')
    else ui.notice(session.running?'请先完成当前动作，或选择停止并接管。':'请先完成当前动作。')
    return
  }
  responding=true
  try{
    if(['action','place','remove','install','demo','mode','task','reset','preset'].includes(cmd))ui.notice('')
    if(placing&&cmd!=='place'&&cmd!=='cancel-place')stopPlacement()
    switch(cmd){
      case 'cancel-place':if(placing)cancelPlacement();break
      case 'place':{
        const options=placing?.targets.get(id)
        if(!options)break
        if(options.length>1){startPlacement(options);break}
        const [choice]=options
        const restore=placing?.restore,reverse=!!placing?.socket
        stopPlacement()
        // Pick a remote part, then show it entering the port the user
        // started from. Do not run the insertion over the camera flight.
        if(restore&&reverse&&!choice.auto)await restore()
        const start=session.world
        const completed=await perform(choice.goals,choice.intent,choice.auto)
        if(!completed&&choice.auto&&start===session.world)restore?.()
        break
      }
      case 'dismiss':select(null);break
      case 'part':select(id);stage.focus(id);break
      case 'storage':{
        const url=new URL(location.href)
        url.searchParams.set('storage',id)
        location.assign(url)
        break
      }
      case 'mode':
        if(id==='train'&&!workspace){workspace=session;session=new Session(m.b,m.initial)}
        if(id==='explore'&&workspace){
          replaceWorld(false)
          session=workspace;workspace=undefined;lesson=undefined;demo=false
        }
        refresh(null);stage.view('iso');break
      case 'task':if(workspace)startTask(id);break
      case 'reset':if(lesson)startTask(lesson.task.id);else preset('rack');break
      case 'preset':if(!workspace)preset(id);break
      case 'action':{
        if(id==='live-contact'&&selected){await illustrateContact(selected);break}
        const entry=available.find(x=>x.id===id)
        if(!entry)break
        if('pick' in entry)startPlacement(entry.pick)
        else{
          const before=session.world
          const done=await perform(entry.run.goals,entry.run.intent,entry.run.auto)
          if(!done&&entry.id==='recover'&&session.world===before)select(selected,entry.run)
        }
        break
      }
      case 'install':case 'remove':{
        if(workspace)break
        const mode=cmd==='remove'?'remove':'assemble'
        const before=session.world
        const completed=await perform(targets(m.b,before,mode,id),mode,true,id)
        if(completed&&before!==session.world&&id==='all'&&!afterStroke){
          select(null)
          if(mode==='remove')stage.view('table')
          else if(matchMedia('(prefers-reduced-motion: reduce)').matches)stage.view('iso')
        }
        break
      }
      case 'demo':
        if(!lesson)break
        demo=true;refresh(null)
        while(demo&&lesson.phase!=='complete'){
          const phase=lesson.phase
          if(!await perform(lessonGoals(m,session.world,lesson),phase,true)||phase===lesson.phase)break
        }
        demo=false;refresh(null);break
    }
  }finally{
    responding=false
    const pending=afterStroke
    afterStroke=undefined
    if(pending)await dispatch(pending.cmd,pending.id)
  }
}

document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&illustration){illustration.abort();return}
  if(document.querySelector('dialog[open]')||responding)return
  if(event.key==='Escape'){
    if(placing)cancelPlacement()
    else select(null)
  }
  if(placing&&event.code==='KeyF'&&!event.repeat){
    event.stopPropagation()
    stage.aimTargets(placing.framed,placing.socket)
  }
})
ui.canvas.addEventListener('racklab-view',refreshAnchors)
ui.canvas.addEventListener('racklab-camera',event=>{
  const {view,spread}=(event as CustomEvent<{view:string;spread:boolean}>).detail
  ui.camera(view,spread)
})
attach()
refresh()
