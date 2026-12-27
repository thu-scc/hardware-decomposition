import {strict as assert} from 'node:assert'
import {test} from 'node:test'
import {execute,actions,inspect} from '../../src/core/action.js'
import {plan,satisfied} from '../../src/core/planner.js'
import {waves} from '../../src/core/waves.js'
import {Session} from '../../src/core/session.js'
import {machine} from '../../src/machines/as4125.js'
import {choices} from '../../src/machines/menu.js'
import {targets,groupNames} from '../../src/machines/goals.js'
import {tasks,lessonGoals,advance,type Lesson} from '../../src/lessons/tasks.js'
import {supply} from '../../src/hardware/enclosure.js'
import type {World,Action} from '../../src/core/blueprint.js'

for(const raid of [false,true]){
  const m=machine(raid),{b,initial}=m
  const name=raid?'阵列卡':'主板直连'
  function move(s:World,key:string,to:string){
    const r=execute(b,s,{key,to})
    assert.ok(r.ok,key+' '+r.check.issues[0]?.reason)
    return r.world
  }
  function get(s:World,key:string,to='bench'){
    const p=plan(b,s,[{key,to}],to==='bench'?'remove':'assemble')
    assert.ok(p.ok,!p.ok?p.reason:'')
    return p.result
  }
  test(name+' · 拆解与装配由同一执行器回放，任何步骤可接管，无无意义的二次拆除',()=>{
    let s=initial
    for(const intent of ['remove','assemble'] as const){
      const goals=targets(b,s,intent)
      const p=plan(b,s,goals,intent)
      assert.ok(p.ok,!p.ok?p.reason:'')
      assert.deepEqual(p.removals,[])
      let index=0
      for(const wave of waves(b,p.steps)){
        const start=s
        for(const step of wave){
          const {key,to}=step.action
          assert.ok(execute(b,start,step.action).ok,'并行操作提前依赖同一批的动作 '+key)
          if(intent==='assemble')assert.notEqual(to,'bench','不应重复拆下 '+key)
          s=move(s,key,to)
          index++
        }
        b.snapshot(s)
      }
      assert.equal(index,p.steps.length)
      assert.deepEqual(s,p.result)
      assert.ok(goals.every(g=>satisfied(b,s,g)))
      if(intent==='remove'){
        assert.ok([...b.parts.keys()].every(key=>s[key]==='bench'))
        assert.equal(b.occupancy(s).size,0)
      }
    }
    assert.equal(supply(b,s).mode,'running')
    assert.equal(s.chassis,'rack/seated')
    assert.equal(s['cover-1'],'chassis/cover')
    assert.equal(b.occupancy(s).size,b.occupancy(initial).size)
  })
  test(name+' · 各组可单独拆装，所有训练目标可达',()=>{
    for(const group of Object.keys(groupNames)){
      const r=plan(b,initial,targets(b,initial,'remove',group),'remove')
      assert.ok(r.ok,group)
      const a=plan(b,r.result,targets(b,r.result,'assemble',group),'assemble')
      assert.ok(a.ok,group+(!a.ok?a.reason:''))
    }
    for(const task of tasks(m)){
      if(task.id==='h100')continue
      let l:Lesson={task,phase:'remove'},s=initial
      for(const phase of ['remove','assemble'] as const){
        const p=plan(b,s,lessonGoals(m,s,l),phase)
        assert.ok(p.ok,task.label+' '+(!p.ok?p.reason:''))
        s=p.result
        l=advance(m,s,l)
      }
      assert.equal(l.phase,'complete',task.label)
    }
  })
  test(name+' · 带纤抽出 OCP，单独翻环和接纤，柜旁搬运不动已离机的线',()=>{
    let s=get(initial,'ocp-1')
    for(const i of [1,2]){
      const lc='lc-'+i+'/near',optic='sfp-'+i
      assert.equal(s[lc],optic+'/lc')
      assert.equal(s[optic],'ocp-1/port'+i)
      assert.equal(execute(b,s,{key:optic,to:'bench'}).ok,false)
      s=move(s,lc,'bench')
      const opts=choices(b,s,optic)
      assert.ok(opts.some(x=>x.goals[0].key===lc&&x.goals[0].to===optic+'/lc'))
      assert.ok(opts.some(x=>x.goals[0].key===optic&&x.goals[0].to==='bench'))
      s=move(s,optic+'/bail','open')
      s=move(s,optic,'bench')
      s=move(s,optic+'/bail','closed')
      s=move(s,lc,optic+'/lc')
      s=move(s,optic,'ocp-1/port'+i)
    }
    s=get(s,'chassis')
    assert.equal(s['lc-1/near'],'sfp-1/lc')
    assert.equal(s['lc-2/near'],'sfp-2/lc')
    for(const i of [1,2,3,4])assert.notEqual(s['ac-'+i+'/near'],'bench')
  })
  test(name+' · 空盘架能回仓，原盘仍独立留在桌面，SATA 与 NVMe 固定机构不同',()=>{
    for(const n of [1,21]){
      const tray='drive-'+n,ssd='ssd-'+n
      const s=get(initial,ssd)
      assert.equal(s[tray],'bench')
      if(n===1)assert.equal(s[tray+'/left'],'open')
      else for(let i=1;i<=4;i++)assert.equal(s[tray+'/bolt'+i],'bench')
      const back=get(s,tray,'cage-1/bay'+n)
      assert.equal(back[ssd],'bench')
      assert.equal(back[tray],'cage-1/bay'+n)
    }
  })
  test(name+' · Q46 整机装配对现有锁紧件逐一确认，取消不动任何接头',async()=>{
    const s=get(initial,'gpu-1'),x=new Session(b,s)
    let warned:readonly string[]=[]
    const result=await x.auto(targets(b,x.world,'assemble'),'assemble',async list=>{warned=list;return false})
    assert.equal(result.status,'cancelled')
    assert.deepEqual(x.world,s)
    assert.equal(warned.length,2)
    assert.ok(warned.every(text=>text.includes('S2')))
  })
  test(name+' · 从关机到待机相互独立，先合盖再接通交流电',()=>{
    const s=get(initial,'cover-1')
    assert.equal(supply(b,s).mode,'isolated')
    const p=plan(b,s,[{key:'system',to:'closed'}],'assemble')
    assert.ok(p.ok)
    assert.equal(p.steps[0].action.key,'cover-1')
    assert.equal(p.steps.filter(x=>x.action.to==='bench').length,0)
    assert.equal(supply(b,move(initial,'system','open')).mode,'standby')
  })
  test(name+' · 可达中间态随机游走，序列化重建后给出相同动作与阻挡原因',()=>{
    let s=get(initial,'battery-1'),seed=0x4215
    const keys=Object.keys(s)
    let done=0
    function pick<T>(xs:T[]){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return xs[seed%xs.length]}
    for(let i=0;i<2500;i++){
      const key=pick(keys)
      const action=pick(actions(b,s,key))
      if(!action)continue
      const r=execute(b,s,action)
      if(!r.ok){assert.equal(r.world,s);continue}
      s=r.world;done++
      const restored=b.snapshot(JSON.parse(JSON.stringify(s)))
      const options=(state:World)=>actions(b,state,key).map((a:Action)=>[a,inspect(b,state,a).issues])
      assert.deepEqual(options(restored),options(s))
    }
    assert.ok(done>100)
  })
}

test('SATA 有盘架只能用两个通道，误占的空架可以让位，Q46 先列出而后执行',async()=>{
  const {b,initial}=machine(false),x=new Session(b,initial)
  for(const [key,to] of [['drive-7/handle','open'],['drive-7','bench'],['drive-22/handle','open'],['drive-22','bench'],['drive-7','cage-1/bay22']]){
    assert.equal((await x.direct({key,to})).status,'complete')
  }
  const state=x.world,goals=targets(b,state,'assemble')
  const result=plan(b,state,goals,'assemble')
  assert.ok(result.ok)
  assert.equal(result.steps.length,5)
  assert.deepEqual(result.removals,['硬盘托架 7 · 盘位 21'])
  assert.equal((await x.auto(goals,'assemble',async()=>false)).status,'cancelled')
  assert.equal(x.world,state)
  assert.equal((await x.auto(goals,'assemble',async()=>true)).status,'complete')
  assert.equal(x.world['drive-22'],'cage-1/bay22')
})
test('挡板重新利用，按空窗验收，不用身份限定收纳格',async()=>{
  for(const raid of [false,true]){
    const {b,initial}=machine(raid),x=new Session(b,initial)
    const off=await x.auto([{key:'gpu-1',to:'bench'},{key:'blank-1',to:'bench'}],'remove',async()=>false)
    assert.equal(off.status,'complete')
    assert.equal((await x.direct({key:'blank-1',to:'daughter-1/slot1'})).status,'complete')
    const p=plan(b,x.world,targets(b,x.world,'assemble'),'assemble')
    assert.ok(p.ok,!p.ok?p.reason:'')
    assert.ok(p.removals.some(x=>x.includes('挡板')))
  }
})
