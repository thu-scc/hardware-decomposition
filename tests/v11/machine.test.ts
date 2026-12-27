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
          assert.ok(!key.endsWith('/far'),'整机拆装不应动机柜端 '+key)
          if(key.endsWith('/near'))assert.equal(start.chassis,'rack/seated',key)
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
        const retained=[...b.parts.keys()].filter(key=>key.endsWith('/far'))
        assert.equal(retained.length,9)
        assert.deepEqual([...b.occupancy(s)].sort(),retained.map(key=>[initial[key],key]).sort())
        assert.equal(supply(b,s).mode,'isolated')
      }
    }
    assert.equal(supply(b,s).mode,'running')
    assert.equal(s.chassis,'rack/seated')
    assert.equal(s['cover-1'],'chassis/cover')
    assert.equal(b.occupancy(s).size,b.occupancy(initial).size)
    for(const i of [1,2]){
      assert.equal(s['wire-'+(38+i)+'/lift'],'main-1/bp'+i)
      assert.equal(s['wire-'+(38+i)+'/pull'],'backplane-1/power'+i)
    }
  })
  test(name+' · 换插和半接的外线按现状保留机柜端，单独收线仍可拆两端',()=>{
    const start=b.snapshot({...initial,
      'ac-1/far':initial['ac-3/far'],'ac-3/far':initial['ac-1/far'],
      'lan-1/far':initial['lan-2/far'],'lan-2/far':initial['lan-1/far'],
      'lc-1/far':'bench','ac-2/far':'bench','ac-4/near':'bench'
    })
    const p=plan(b,start,targets(b,start,'remove'),'remove')
    assert.ok(p.ok)
    assert.ok(!p.steps.some(s=>s.action.key.endsWith('/far')))
    for(const k of b.parts.keys()){
      if(k.endsWith('/far'))assert.equal(p.result[k],start[k])
      if(k.endsWith('/near'))assert.equal(p.result[k],'bench')
    }
    const back=plan(b,p.result,targets(b,p.result,'assemble'),'assemble')
    assert.ok(back.ok)
    assert.deepEqual(back.steps.map(s=>s.action.key).filter(k=>k.endsWith('/far')).sort(),['ac-2/far','lc-1/far'])
    for(const id of ['ac-1','lan-1','lc-1','dac-1']){
      const option=choices(b,initial,id).find(x=>x.label==='自动拆下整根线')
      assert.ok(option)
      const full=plan(b,initial,option.goals,'remove')
      assert.ok(full.ok)
      assert.equal(full.result[id+'/near'],'bench')
      assert.equal(full.result[id+'/far'],'bench')
    }
  })
  test(name+' · 断开任一端都保护最后一路供电，已断电的线不重复拆',()=>{
    let s=move(initial,'ac-1/far','bench')
    s=move(s,'ac-2/near','bench')
    s=move(s,'ac-3/near','bench')
    assert.equal(supply(b,s).feeds,1)
    for(const key of ['ac-4/near','ac-4/far']){
      const denied=execute(b,s,{key,to:'bench'})
      assert.equal(denied.ok,false)
      assert.equal(denied.check.issues[0].level,'safety')
      assert.equal(denied.world,s)
    }
    const cover=get(s,'cover-1')
    assert.equal(cover['ac-1/near'],initial['ac-1/near'])
    assert.equal(cover['ac-4/near'],'bench')
    assert.equal(cover['ac-4/far'],initial['ac-4/far'])
    assert.equal(supply(b,cover).mode,'isolated')
    const restored=move(s,'ac-2/near',initial['ac-2/near'])
    assert.equal(supply(b,restored).feeds,2)
    assert.equal(supply(b,move(restored,'ac-4/near','bench')).feeds,1)
  })
  test(name+' · 从完整机器单独取下每件已装实物，按播放顺序回装并恢复供电',()=>{
    for(const {id,fixed,transit} of b.parts.values()){
      if(fixed||transit||initial[id]==='bench')continue
      let s=initial
      for(const intent of ['remove','assemble'] as const){
        const goals=intent==='remove'?[{key:id,to:'bench'}]:targets(b,s,intent)
        const result=plan(b,s,goals,intent)
        if(!result.ok)assert.fail(id+' '+intent+' '+result.reason)
        for(const batch of waves(b,result.steps)){
          for(const {action} of batch)s=move(s,action.key,action.to)
        }
        assert.deepEqual(b.snapshot(s),result.result,id)
        assert.ok(goals.every(g=>satisfied(b,s,g)),id)
      }
      assert.equal(s.system,'closed',id)
    }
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
    for(const i of [1,2,3,4]){
      assert.equal(s['ac-'+i+'/near'],'bench')
      assert.equal(s['ac-'+i+'/far'],initial['ac-'+i+'/far'])
    }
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

test('直连快照也按实际盘位检查 SATA 通道，空架互换不受限',()=>{
  const {b,initial:s}=machine(false)
  assert.throws(()=>b.snapshot({...s,'drive-21':s['drive-5'],'drive-5':s['drive-21']}),/没有 SATA/)
  b.snapshot({...s,'drive-6':s['drive-5'],'drive-5':s['drive-6']})
})
test('线身和插头均可收回和重新放线，实操不依赖虚拟机构目录',()=>{
  for(const raid of [false,true]){
    const {b,initial}=machine(raid)
    const levers=['inlet-1/route',...raid?['wire-44/park','wire-45/park']:[]]
    for(const key of levers){
      const owner=key.split('/')[0]
      const p=plan(b,initial,[{key,to:'open'}],'remove')
      assert.ok(p.ok)
      for(const hit of [owner,...b.cables.get(owner)!.ends]){
        for(const [s,to] of [[initial,'open'],[p.result,'closed']] as const){
          assert.ok(choices(b,s,hit,true).some(c=>!c.auto&&c.goals[0].key===key&&c.goals[0].to===to))
        }
      }
    }
  }
})

test('两个半接的 MCIO 占用同一通道时，比较拔哪端能保留更多已装硬件',()=>{
  for(const raid of [false,true]){
    const {b,initial}=machine(raid)
    let state=initial
    for(const key of ['wire-8/lift','wire-8/pull','wire-1/pull']){
      const r=plan(b,state,[{key,to:'bench'}],'remove')
      assert.ok(r.ok);state=r.result
    }
    const swapped=execute(b,state,{key:'wire-8/pull',to:'daughter-1/mcio1'})
    assert.ok(swapped.ok)
    const s=swapped.world
    const restore=plan(b,s,targets(b,s,'assemble'),'assemble')
    assert.ok(restore.ok)
    const moved=restore.steps.filter(x=>x.action.to==='bench').map(x=>x.action.key)
    assert.ok(moved.includes('wire-8/pull'))
    assert.ok(!moved.includes('wire-1/lift'))
    assert.ok(!moved.some(key=>b.parts.get(key)?.kind==='gpu'))
    assert.ok(restore.removals.some(x=>x.includes(b.name('wire-8/pull'))))
    b.snapshot(restore.result)
  }
})

test('完全关机后，断电和抽出盘架均先示范一件，再并行做余下同类动作',()=>{
  const {b,initial}=machine(true)
  const p=plan(b,initial,targets(b,initial,'remove'),'remove')
  assert.ok(p.ok)
  const batches=waves(b,p.steps)
  const sizes=(pattern:RegExp)=>batches.filter(group=>pattern.test(group[0].action.key)).map(group=>group.length)
  assert.deepEqual(sizes(/^ac-\d+\/near$/),[1,3])
  assert.deepEqual(sizes(/^drive-\d+$/),[1,23])
  assert.deepEqual(sizes(/^fan-\d+$/),[1,7])
})

test('两个方向的插槽菜单都排除对端已经接到其他通道的 MCIO',()=>{
  const {b,initial}=machine(true)
  const p=plan(b,initial,[{key:'wire-1/pull',to:'bench'},{key:'wire-2/pull',to:'bench'}],'remove')
  assert.ok(p.ok)
  const s=p.result
  const socket='daughter-1/mcio1'
  assert.deepEqual(actions(b,s,'wire-1/pull'),[{key:'wire-1/pull',to:socket}])
  assert.deepEqual(actions(b,s,socket),actions(b,s,'wire-1/pull'))
  assert.equal(execute(b,s,{key:'wire-2/pull',to:socket}).ok,false)
})

test('Q46 区分拉至中轨检修位和完全下架，明确提示操作方向',()=>{
  const {b,initial}=machine(true)
  const off=plan(b,initial,[{key:'gpu-1',to:'bench'}],'remove')
  assert.ok(off.ok)
  const back=plan(b,off.result,[{key:'chassis',to:'rack/seated'}],'assemble')
  assert.ok(back.ok)
  const s=back.result
  const p=plan(b,s,targets(b,s,'assemble'),'assemble')
  assert.ok(p.ok)
  assert.deepEqual(p.removals.filter(x=>x.startsWith('4U')),['4U 服务器 · 机柜锁定位 → 中轨检修位'])
  const down=plan(b,initial,[{key:'chassis',to:'bench'}],'assemble')
  assert.ok(down.ok)
  assert.deepEqual(down.removals.filter(x=>x.startsWith('4U')),['4U 服务器 · 机柜锁定位 → 工作台'])
})
