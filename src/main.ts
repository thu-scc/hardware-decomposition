import {machine} from './machines/as4125.js'
import {targets,groupNames} from './machines/goals.js'
import {choices,describePart,type Choice} from './machines/menu.js'
import {menuCommands,selection,type MenuCommand,type Selection} from './machines/placement.js'
import {Session,type Result} from './core/session.js'
import {plan,type Intent,type Goal,type Step} from './core/planner.js'
import {type World} from './core/blueprint.js'
import {createRackLabels} from './interaction/rack-labels.js'
import {createView,type Hint} from './interaction/view.js'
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
let afterStroke:{cmd:string;id:string}|undefined
let available:MenuCommand[]=[]
let placing:Selection|undefined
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
  },(id,x,y)=>ui.hover(id&&!session.running&&!placing?m.b.name(id):null,x,y))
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
  placing=picking
  ui.menu(null);ui.hints([]);ui.hover(null)
  stage.highlight(picking.mode==='slot'?picking.subject:selected)
  const ids=[...picking.targets.keys()]
  const multiplePorts=picking.mode==='part'&&items.some(item=>item.goals[0].to!==picking.subject)
  ui.placement({
    title:picking.mode==='slot'?'选择安装位置':'选择要安装的部件',
    subject:m.b.name(multiplePorts&&selected?selected:picking.subject),
    targets:ids.map(id=>{
      const slot=m.b.slots.get(id)
      const card=slot?.accepts.includes('gpu-power')&&slot.owner
      const label=card?m.b.name(id)+' · '+m.b.name(session.world[card]):m.b.name(id)
      return {id,label,automatic:picking.targets.get(id)!.every(c=>c.auto)}
    })
  })
  stage.aimTargets(ids)
  ui.canvas.focus({preventScroll:true})
  refreshAnchors()
}
function cancelPlacement(){
  stopPlacement()
  select(selected)
  if(selected)stage.focus(selected)
  refreshAnchors()
}
function select(id:string|null){
  stopPlacement()
  const {b}=m,s=session.world
  selected=id
  stage.highlight(id)
  ui.hover(null)
  available=[]
  if(!id){ui.menu(null);ui.hardware(null);return}
  const detail=describePart(b,s,id)
  if(id==='chassis'){
    const power=supply(b,s)
    detail.status=labels[power.mode]+' · '+power.feeds+' 路供电 · '+b.name(s.chassis)
  }
  ui.hardware({...detail,thumbnail:thumbnail(id)})
  const raw=choices(b,s,id,!!lesson&&!demo)
  available=menuCommands(b,s,id,raw)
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
  ui.menu({...detail,id,actions:available.map(({id,label,auto})=>({id,label,auto})),note:available.length?undefined:note})
  ui.anchor(stage.anchor(id))
}
function refresh(id:string|null=selected){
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
  select(id)
}
function refreshAnchors(){
  cabinetLabels(session.running||placing||selected?[]:stage.cabinetLabels())
  if(session.running)return
  if(placing){ui.project(id=>stage.targetPoint(id));return}
  if(selected)ui.anchor(stage.anchor(selected))
  if(!hints.length)return
  const points:Hint[]=[]
  for(const item of hints){
    const point=stage.anchor(item.id)
    if(point)points.push({...point,...item})
  }
  ui.hints(points)
}

async function perform(goals:Goal[],intent:Intent,automatic:boolean){
  const extra=!!lesson&&!automatic&&!recommended.some(step=>goals.some(g=>g.key===step.action.key&&g.to===step.action.to))
  const source=session.world
  const original=selected
  const animate=player.animate(m.b,automatic)
  const move:typeof animate=(...params)=>{
    ui.menu(null);ui.hints([]);ui.hover(null)
    return animate(...params)
  }
  let result:Result
  try{
    result=automatic?await session.auto(goals,intent,ui.confirm,move,steps=>{
      activePlan=steps
      if(!steps.length)ui.notice('已经满足这一目标')
    }):await session.direct(goals[0],move)
    if(result.status==='cancelled'||result.status==='stale'){demo=false;return false}
    if(result.status==='blocked'){
      const level=result.problem?.level??'physical'
      const anchor=stage.anchor(goals[0].key)??(original?stage.anchor(original):null)
      void ui.risk(level,result.reason,anchor,level==='safety'&&supply(m.b,source).feeds>0)
      return false
    }
    if(result.status==='interrupted')demo=false
    if(result.status==='complete'&&extra)ui.notice('这一步可以执行，但当前任务不需要。验收时请恢复完整装配。','suggestion')
    return result.status==='complete'
  }finally{
    activePlan=undefined
    player.clear()
    const far=original&&source[original]!==session.world[original]&&session.world[original]==='bench'
    const point=far?stage.anchor(original!):null
    const outside=!point||point.x<0||point.y<0||point.x>ui.canvas.clientWidth||point.y>ui.canvas.clientHeight
    // A filled rail aperture no longer exists as a pickable hole.
    // Keep the actual runner selected for the next slide/hook operation.
    const seated=original&&/^(rail|rack)\//.test(original)?m.b.occupancy(session.world).get(original):null
    refresh(far&&outside?null:seated??original)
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
  if(cmd==='speed'){speed=Number(id);player.speed=speed;ui.header(raid?'raid':'direct',workspace?'train':'explore',speed);return}
  if(cmd==='camera'){stage.view(id);return}
  if(cmd==='frame-targets'){if(placing)stage.aimTargets([...placing.targets.keys()]);return}
  if(cmd==='focus'){
    if(placing)stage.aimTargets([...placing.targets.keys()])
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
    if(session.running&&['reset','mode','storage','task','preset','part'].includes(cmd)){
      afterStroke={cmd,id}
      demo=false
      session.takeover()
      player.takeover()
      ui.notice('当前动作完成后切换')
    }else ui.notice('请先完成当前动作，或选择停止并接管。')
    return
  }
  responding=true
  try{
    if(placing&&cmd!=='place'&&cmd!=='cancel-place')stopPlacement()
    switch(cmd){
      case 'cancel-place':if(placing)cancelPlacement();break
      case 'place':{
        const options=placing?.targets.get(id)
        if(!options)break
        if(options.length>1){startPlacement(options);break}
        const [choice]=options
        stopPlacement()
        await perform(choice.goals,choice.intent,choice.auto)
        break
      }
      case 'dismiss':select(null);break
      case 'part':select(id);stage.focus(id);break
      case 'storage':{
        if(raid===(id==='raid'))break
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
        const entry=available.find(x=>x.id===id)
        if(!entry)break
        if('pick' in entry)startPlacement(entry.pick)
        else await perform(entry.run.goals,entry.run.intent,entry.run.auto)
        break
      }
      case 'install':case 'remove':{
        if(workspace)break
        const mode=cmd==='remove'?'remove':'assemble'
        const completed=await perform(targets(m.b,session.world,mode,id),mode,true)
        if(completed&&mode==='remove'&&id==='all'&&!afterStroke){
          select(null)
          stage.view('table')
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
  if(document.querySelector('dialog[open]')||responding)return
  if(event.key==='Escape'){
    if(placing)cancelPlacement()
    else select(null)
  }
  if(placing&&event.code==='KeyF'&&!event.repeat){
    event.stopPropagation()
    stage.aimTargets([...placing.targets.keys()])
  }
})
ui.canvas.addEventListener('racklab-view',refreshAnchors)
ui.canvas.addEventListener('racklab-camera',event=>{
  const {view,spread}=(event as CustomEvent<{view:string;spread:boolean}>).detail
  ui.camera(view,spread)
})
attach()
refresh()
