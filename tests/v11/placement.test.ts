import {strict as assert} from 'node:assert'
import {test} from 'node:test'
import {execute} from '../../src/core/action.js'
import {advance,lessonGoals,tasks,type Lesson} from '../../src/lessons/tasks.js'
import type {World} from '../../src/core/blueprint.js'
import {plan,type Goal,type Intent} from '../../src/core/planner.js'
import {machine,type Machine} from '../../src/machines/as4125.js'
import {targets} from '../../src/machines/goals.js'
import {choices,describePart} from '../../src/machines/menu.js'
import {menuCommands,selection} from '../../src/machines/placement.js'

for(const raid of [false,true]){
  const label=raid?'阵列卡':'直连'
  const base=machine(raid),{b,initial}=base
  const remove=(goals:Goal[])=>{
    const p=plan(b,initial,goals,'remove')
    if(!p.ok)assert.fail(p.reason)
    return b.snapshot(p.result)
  }
  const loose=remove(targets(b,initial,'remove'))
  const menu=(s:World,id:string,practice=false)=>menuCommands(b,s,id,choices(b,s,id,practice))
  function picker(s:World,id:string,group='self'){
    const installs=menu(s,id).filter(c=>c.id==='place|'+group)
    assert.equal(installs.length,1,id)
    const [c]=installs
    assert.ok('pick' in c)
    if(group==='self')assert.equal(c.label,'安装')
    return selection(c.pick)
  }
  test(label+' · 单件安装只给一个入口，目标为实物空位，反选时按实物选取',()=>{
    const counts:Record<string,number>={
      'dimm-1':24,'gpu-1':8,'fan-1':8,'drive-1':raid?2:4,'ssd-21':raid?22:2,
      'cap-1':24,'ocp-1':1,'sfp-1':2,'drive-21/bolt1':4,'wire-1/lift':16
    }
    for(const [id,n] of Object.entries(counts)){
      const options=picker(loose,id)
      assert.equal(options.mode,'slot')
      assert.equal(options.targets.size,n,id)
      for(const [slot,actions] of options.targets){
        assert.equal(actions.length,1)
        assert.deepEqual(actions[0].goals,[{key:id,to:slot}])
      }
    }
    assert.equal(picker(loose,'gpu-1','cap').targets.size,3)
    const parts=picker(loose,'main-1/dimm1')
    assert.equal(parts.mode,'part')
    assert.equal(parts.targets.size,24)
    const ready=b.snapshot({...loose,'sfp-1/bail':'closed','sfp-2/bail':'closed'})
    const modules=picker(ready,'ocp-1','sfp')
    assert.equal(modules.mode,'part')
    const ports=selection(modules.targets.get('sfp-2')!)
    assert.equal(ports.mode,'slot')
    assert.deepEqual([...ports.targets.keys()],['ocp-1/port1','ocp-1/port2'])
  })
  test(label+' · 空闲 Y 线按剩余双座选区，反向点卡口也不显示不可达线束',()=>{
    const pull=Array.from({length:8},(_,i)=>'wire-'+(i+21)+'/pull')
    const keys=[...pull,'wire-21/lift','wire-21/liftB']
    const s=remove(keys.map(key=>({key,to:'bench'})))
    assert.equal(describePart(b,s,'wire-21').status,'工作台')
    assert.equal(describePart(b,s,'wire-22').status,'未连接 · GPU_PWR3 · GPU_PWR4')
    assert.equal(s['gpu-2'],'bench') // S2 covers the first power column
    assert.deepEqual([...picker(s,'wire-21/pull').targets.keys()],[1,3,4].map(i=>'gpu-'+i+'/power'))
    assert.ok(!picker(s,'gpu-5/power').targets.has('wire-21/pull'))
    assert.deepEqual(menu(s,'wire-21').filter(c=>'pick' in c).map(c=>c.id),b.cables.get('wire-21')!.ends.map(id=>'place|'+id))
    assert.deepEqual(menu(loose,'wire-21/pull'),[])
  })
  test(label+' · 不让另一根 Y 线抢走半接线束的配对插座，正反向菜单一致',()=>{
    const keys=[...b.cables.get('wire-21')!.ends,'wire-22/lift']
    const s=remove(keys.map(key=>({key,to:'bench'})))
    for(const end of ['lift','liftB']){
      assert.deepEqual([...picker(s,'wire-21/'+end).targets.keys()],['main-1/gpu1','main-1/gpu2'])
    }
    assert.deepEqual([...picker(s,'wire-22/lift').targets.keys()],['main-1/gpu3'])
    assert.deepEqual(menu(s,'main-1/gpu3').map(c=>c.id),['direct|wire-22/lift=main-1/gpu3'])
  })
  test(label+' · 自由探索和训练的实物菜单保留手动尝试，安装候选不重复',()=>{
    for(const s of [initial,loose])for(const practice of [true,false]){
      for(const id of [...b.parts.keys(),...b.cables.keys(),...b.levers.keys(),...b.slots.keys()]){
        const buttons=menu(s,id,practice)
        assert.equal(new Set(buttons.map(x=>x.id)).size,buttons.length,id)
        const part=b.parts.get(id)
        if(part&&!part.fixed&&!part.transit&&s[id]!=='bench')
          assert.ok(buttons.some(c=>c.id==='direct|'+id+'=bench'),id)
        const destinations=new Set<string>()
        for(const button of buttons){
          for(const choice of 'pick' in button?button.pick:[button.run]){
            if(practice)assert.ok(!choice.auto)
            const goal=choice.goals[0]
            if(choice.goals.length!==1||!b.slots.has(goal.to)||b.parts.get(goal.key)?.transit)continue
            if(goal.key===id)assert.ok('pick' in button)
            assert.ok(!b.occupancy(s).has(goal.to))
            assert.ok(!destinations.has(goal.key+'='+goal.to),choice.id)
            destinations.add(goal.key+'='+goal.to)
          }
        }
      }
    }
  })
  test(label+' · 整机和每一课的原子步骤均可通过可见菜单与实景选位完成',()=>{
    function walk(m:Machine,s:World,goals:Goal[],intent:Intent,practice:boolean){
      const result=plan(m.b,s,goals,intent)
      assert.ok(result.ok,result.ok?'':result.reason)
      for(const {action} of result.steps){
        const {key,to}=action
        const list=menuCommands(m.b,s,key,choices(m.b,s,key,practice))
        const available=list.some(button=>{
          if('run' in button)return !button.run.auto&&button.run.goals.length===1&&
            button.run.goals[0].key===key&&button.run.goals[0].to===to
          const pick=selection(button.pick)
          const matches=pick.mode==='slot'&&pick.targets.get(to)
          return matches&&matches.length===1&&!matches[0].auto&&matches[0].goals[0].key===key
        })
        assert.ok(available,key+' → '+to)
        const next=execute(m.b,s,action)
        assert.ok(next.ok)
        s=next.world
      }
      return s
    }
    const phases=['remove','assemble'] as const
    let s=initial
    for(const phase of phases)s=walk(base,s,targets(b,s,phase),phase,false)
    for(const task of tasks(base)){
      const m=task.id==='h100'?machine(raid,true):base
      s=m.lab?walk(m,m.initial,[{key:'gpu-1',to:'bench'}],'remove',false):m.initial
      let lesson:Lesson={task,phase:'remove'}
      for(const phase of phases){
        s=walk(m,s,lessonGoals(m,s,lesson),phase,true)
        lesson=advance(m,s,lesson)
      }
      assert.equal(lesson.phase,'complete',task.id)
    }
  })
}
