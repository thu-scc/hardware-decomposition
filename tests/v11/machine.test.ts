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
import {psuTrial,supply} from '../../src/hardware/enclosure.js'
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
  test(name+' · 换槽后开机须保留原卡与当前槽，先完成双分支供电和固定再一次合盖',()=>{
    const p=plan(b,initial,[{key:'chassis',to:'bench'},...targets(b,initial,'remove','gpu')],'remove')
    assert.ok(p.ok)
    const start={key:'system',to:'closed'}
    for(const slot of [2,12]){
      const loose=get(p.result,'wire-21/lift')
      const seat='daughter-1/slot'+slot
      const s=move(loose,'gpu-1',seat)
      const reasons=inspect(b,s,start).issues.map(i=>i.reason)
      assert.ok(reasons.some(r=>r.includes('后窗')))
      assert.ok(reasons.some(r=>r.includes('供电线')))
      const power=plan(b,s,[start],'assemble')
      assert.ok(power.ok,!power.ok?power.reason:'')
      assert.equal(power.result['gpu-1'],seat)
      for(let n=2;n<=8;n++)assert.equal(power.result['gpu-'+n],'bench')
      const taken=b.occupancy(power.result)
      const plug=taken.get('gpu-1/power')!
      const wire=b.parts.get(plug)!.owner!
      for(const end of b.cables.get(wire)!.ends)assert.notEqual(power.result[end],'bench')
      assert.equal(power.result.system,'closed')
      assert.equal(power.steps.filter(x=>x.action.key==='cover-1').length,1)
      assert.ok(!power.steps.some(x=>x.action.key==='gpu-1'),'有已接好双分支的兼容线时不应挪卡')
    }
    const split=get(get(p.result,'wire-25/lift'),'wire-25/liftB')
    const pair=move(move(split,'gpu-1','daughter-1/slot9'),'gpu-2','daughter-1/slot11')
    const running=get(pair,'system','closed')
    for(const key of ['gpu-1','gpu-2'])assert.equal(running[key],pair[key])
    for(const n of [1,2])assert.ok(b.occupancy(running).has('gpu-'+n+'/power'))
    assert.equal(running['wire-25/lift'],'bench')
    assert.equal(running['wire-25/liftB'],'bench')
    const four=move(move(pair,'gpu-3','daughter-1/slot10'),'gpu-4','daughter-1/slot12')
    const boot=plan(b,four,[start],'assemble')
    assert.ok(boot.ok,!boot.ok?boot.reason:'')
    const fullBank=boot.result
    for(const id of ['gpu-1','gpu-2','gpu-3','gpu-4']){
      const moves:string[]=boot.steps.filter(step=>step.action.key===id).map(step=>step.action.to)
      const blocked=['daughter-1/slot9','daughter-1/slot10'].includes(four[id])
      assert.deepEqual(moves,blocked?['bench',four[id]]:[],'只让挡住两支 8 针的卡让路一次')
    }
    for(const n of [1,2,3,4])assert.equal(fullBank['gpu-'+n],four['gpu-'+n])
    assert.ok(b.occupancy(fullBank).has('main-1/gpu9'))
    assert.ok(b.occupancy(fullBank).has('main-1/gpu10'))

    // Now even the best lead needs access under the card. Clearing
    // the slot temporarily must not make the request forget that card.
    let bare=p.result
    for(let i=21;i<=28;i++)bare=get(bare,'wire-'+i+'/lift')
    const seat='daughter-1/slot2'
    const s=move(move(bare,'gpu-1',seat),'gpu-2','daughter-1/slot3')
    const repaired=plan(b,s,[start],'assemble')
    assert.ok(repaired.ok,!repaired.ok?repaired.reason:'')
    assert.equal(repaired.result['gpu-1'],seat)
    assert.equal(repaired.result.system,'closed')
    for(const n of [1,2]){
      assert.ok(b.occupancy(repaired.result).has('gpu-'+n+'/power'))
      for(const side of ['A','B'])assert.ok(b.occupancy(repaired.result).has('chassis/rear'+(n+1)+side))
    }
  })
  test(name+' · 整根 Y 线按当前显卡和可达空列连接，确认前不挪卡，开机保留可用接法',async()=>{
    const prep=plan(b,initial,[{key:'chassis',to:'bench'},...targets(b,initial,'remove','gpu')],'remove')
    assert.ok(prep.ok)
    const empty=get(get(prep.result,'wire-25/lift'),'wire-25/liftB')
    const whole=(s:World)=>choices(b,s,'wire-25').find(c=>c.label==='自动接好整根线')
    assert.equal(whole(empty),undefined,'没有在位卡时不能凭空选择一张桌上的卡')
    const slots=[9,10,11,12].map(n=>'daughter-1/slot'+n)
    for(const ids of [[8,4,7,2],[1,2,3,4]]){
      const cards=ids.map(n=>'gpu-'+n)
      const start=cards.reduce((s,key,i)=>move(s,key,slots[i]),empty)
      const cable=whole(start)!
      const session=new Session(b,start)
      const cancelled=await session.auto(cable.goals,'assemble',async items=>{
        assert.equal(items.length,2)
        return false
      })
      assert.equal(cancelled.status,'cancelled')
      assert.deepEqual(session.world,start)
      const wired=plan(b,start,cable.goals,'assemble')
      assert.ok(wired.ok)
      const moves=wired.steps.filter(x=>/^gpu-\d+$/.test(x.action.key)&&x.action.to==='bench')
      assert.deepEqual(moves.map(x=>x.action.key).sort(),cards.slice(0,2).sort())
      for(let i=1;i<=8;i++)assert.equal(wired.result['gpu-'+i],start['gpu-'+i])
      assert.equal(wired.result['wire-25/lift'],'main-1/gpu9')
      assert.equal(wired.result['wire-25/liftB'],'main-1/gpu10')
      assert.equal(wired.result['wire-25/pull'],cards[0]+'/power')
      for(const end of b.cables.get('wire-21')!.ends)assert.equal(wired.result[end],start[end])
      const partial=get(start,'wire-25/pull',cards[1]+'/power')
      for(const restored of [get(partial,'system','closed'),getViaMenu(partial)])
        assert.equal(restored['wire-25/pull'],partial['wire-25/pull'])
    }
    // If the first loom takes the closer column, only an over-length
    // route remains for S12. Keep both existing 16-pin assignments.
    let split=get(get(empty,'wire-26/lift'),'wire-26/liftB')
    for(const [i,n] of [8,4,7,2].entries())split=move(split,'gpu-'+n,slots[i])
    split=get(get(split,'wire-27/pull','gpu-4/power'),'wire-28/pull','gpu-7/power')
    const one=getViaMenu(split)
    assert.equal(one['wire-25/lift'],'main-1/gpu11')
    assert.equal(one['wire-25/pull'],'gpu-2/power')
    const two=choices(b,one,'wire-26').find(c=>c.label==='自动接好整根线')!
    const all=plan(b,one,two.goals,'assemble')
    assert.ok(all.ok)
    assert.equal(all.result['wire-26/lift'],'main-1/gpu9')
    assert.equal(all.result['wire-26/pull'],'gpu-8/power')
    assert.equal(all.result['wire-27/pull'],split['wire-27/pull'])
    assert.equal(all.result['wire-28/pull'],split['wire-28/pull'])
    // A completely loose lead must not take the final free column
    // from a preconnected card in the other bank.
    let partial=prep.result
    for(const n of [21,26])for(const end of ['lift','liftB'])partial=get(partial,'wire-'+n+'/'+end)
    for(const [i,n] of [8,4,7,2].entries())partial=move(partial,'gpu-'+n,slots[i])
    for(const [lead,card] of [[27,4],[28,7],[26,2]])partial=get(partial,'wire-'+lead+'/pull','gpu-'+card+'/power')
    const canConnect=(id:string)=>choices(b,partial,id).some(c=>c.label==='自动接好整根线')
    assert.equal(canConnect('wire-26'),true)
    assert.equal(canConnect('wire-21'),false)
    assert.equal(get(partial,'system','closed')['wire-26/pull'],'gpu-2/power')
    function getViaMenu(s:World){
      const p=plan(b,s,whole(s)!.goals,'assemble')
      assert.ok(p.ok)
      return p.result
    }
  })

  test(name+' · 补接整根 Y 线，不能借走已配对显卡的固定螺钉',()=>{
    const prep=plan(b,initial,[{key:'chassis',to:'bench'},...targets(b,initial,'remove','gpu')],'remove')
    assert.ok(prep.ok)
    for(const wire of ['wire-21','wire-23']){
      let s=get(get(prep.result,wire+'/lift'),wire+'/liftB')
      s=move(s,'gpu-1','daughter-1/slot1')
      s=move(s,'gpu-1/bolt-1','chassis/rear1A')
      s=move(s,'gpu-1/bolt1','chassis/rear1B')
      function connect(world:World){
        const link=choices(b,world,wire).find(c=>c.label==='自动接好整根线')!
        const p=plan(b,world,link.goals,'assemble')
        assert.ok(p.ok,!p.ok?p.reason:'')
        assert.equal(p.result['gpu-1/bolt-1'],'chassis/rear1A')
        assert.equal(p.result['gpu-1/bolt1'],'chassis/rear1B')
        return p
      }
      const easy=connect(move(s,'gpu-2','daughter-1/slot2'))
      assert.equal(easy.result[wire+'/pull'],'gpu-1/power')
      assert.ok(!easy.steps.some(st=>st.action.key.startsWith('gpu-1/bolt')))
      const first=move(s,'wire-22/pull','gpu-1/power')
      const pair=move(first,'gpu-2','daughter-1/slot2')
      const direct=get(pair,wire+'/pull','gpu-2/power')
      for(const key of ['gpu-1/bolt-1','gpu-1/bolt1','wire-22/pull'])assert.equal(direct[key],first[key])
      for(const hole of ['chassis/rear2A','chassis/rear2B'])assert.ok(b.occupancy(direct).has(hole))
      const both=connect(pair)
      assert.equal(both.result['wire-22/pull'],'gpu-1/power')
      assert.equal(both.result[wire+'/pull'],'gpu-2/power')
      const occupied=b.occupancy(both.result)
      for(const slot of ['chassis/rear2A','chassis/rear2B','daughter-1/link1','daughter-1/link2','daughter-1/link3'])
        assert.ok(occupied.has(slot),slot)
    }
  })

  test(name+' · 两列都挡一张卡时，优先移开未固定的卡，保留邻组接线、桥和紧固件',()=>{
    const prep=plan(b,initial,[{key:'chassis',to:'bench'},...targets(b,initial,'remove','gpu')],'remove')
    assert.ok(prep.ok)
    let s=prep.result
    for(const n of [21,24])for(const end of ['lift','liftB'])s=move(s,'wire-'+n+'/'+end,'bench')
    for(const n of [1,2,3])s=move(s,'gpu-'+n,'daughter-1/slot'+n)
    s=get(get(s,'wire-22/pull','gpu-2/power'),'wire-21/pull','gpu-1/power')
    const lead=choices(b,s,'wire-21').find(c=>c.label==='自动接好整根线')!
    for(const goals of [lead.goals,[{key:'system',to:'closed'}]]){
      const p=plan(b,s,goals,'assemble')
      assert.ok(p.ok,!p.ok?p.reason:'')
      assert.equal(p.result['wire-21/lift'],'main-1/gpu7')
      assert.equal(p.result['wire-21/liftB'],'main-1/gpu8')
      assert.deepEqual(p.steps.filter(st=>st.action.to==='bench').map(st=>st.action.key),['gpu-3'])
    }
  })

  test(name+' · 多列供电缺支时整组优化，S12 剩余列不可达也只让挡手显卡移开一次',()=>{
    const prep=plan(b,initial,[{key:'chassis',to:'bench'},...targets(b,initial,'remove','gpu')],'remove')
    assert.ok(prep.ok)
    const start=get(get(prep.result,'wire-26/lift'),'wire-27/lift')
    const cards=[8,4,7,2].map(i=>'gpu-'+i)
    const seat=(i:number)=>'daughter-1/slot'+(9+i)
    const three=cards.reduce((s,key,i)=>i?move(s,key,seat(i)):s,start)
    const four=move(three,cards[0],seat(0))
    const crossed=cards.slice(0,3).reduce((s,key,i)=>get(s,'wire-'+(26+i)+'/pull',key+'/power'),four)
    for(const s of [three,four,crossed]){
      const p=plan(b,s,[{key:'system',to:'closed'}],'assemble')
      assert.ok(p.ok)
      const shifts=p.steps.filter(x=>/^gpu-\d+$/.test(x.action.key)&&x.action.to==='bench')
      assert.deepEqual(shifts.map(x=>x.action.key).sort(),s===three?['gpu-4']:['gpu-4','gpu-7'])
      for(const card of cards)assert.equal(p.result[card],s[card])
      assert.ok(b.occupancy(p.result).has('gpu-2/power'))
      assert.notEqual(p.result['wire-25/pull'],'gpu-2/power')
      b.snapshot(p.result)
    }
  })
  test(name+' · 自动开机不接空槽的 Y 线，两根线争用空列时可改接已供电的线束',()=>{
    function disconnect(s:World,n:number){
      const goals=b.cables.get('wire-'+n)!.ends.map(key=>({key,to:'bench'}))
      const p=plan(b,s,goals,'remove')
      assert.ok(p.ok)
      return p.result
    }
    const empty=disconnect(initial,22)
    const running=get(empty,'system','closed')
    for(const end of b.cables.get('wire-22')!.ends)assert.equal(running[end],'bench')
    assert.equal(running['gpu-2'],'bench')
    let s=disconnect(disconnect(initial,21),25)
    s=move(s,'wire-23/pull','bench')
    s=move(s,'wire-21/pull','gpu-1/power')
    s=move(s,'wire-25/pull','gpu-3/power')
    const p=plan(b,s,[{key:'system',to:'closed'}],'assemble')
    assert.ok(p.ok,!p.ok?p.reason:'')
    assert.ok(p.removals.length>0)
    assert.equal(p.result['wire-23/pull'],'gpu-3/power')
    assert.equal(p.result['wire-25/pull'],'bench')
    for(let i=1;i<=8;i++)assert.equal(p.result['gpu-'+i],s['gpu-'+i])
  })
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
        assert.equal(retained.length,10)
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
  test(name+' · 上架时保留已在桌上随卡或随光模块的交叉跳纤',()=>{
    let s=get(get(initial,'lc-1/near'),'lc-2/near')
    s=move(move(s,'lc-1/near','sfp-2/lc'),'lc-2/near','sfp-1/lc')
    for(const card of [true,false]){
      let off=get(s,'ocp-1')
      if(!card){
        for(const i of [1,2]){
          const fibre='lc-'+(3-i)+'/near'
          off=get(get(off,fibre),'sfp-'+i)
          off=get(off,fibre,'sfp-'+i+'/lc')
        }
      }
      off=get(off,'chassis')
      const p=plan(b,off,targets(b,off,'assemble'),'assemble')
      assert.ok(p.ok,!p.ok?p.reason:'')
      assert.deepEqual(p.removals,[])
      assert.ok(!p.steps.some(({action})=>action.key.startsWith('lc-')))
      for(const i of [1,2])assert.equal(p.result['lc-'+i+'/near'],s['lc-'+i+'/near'])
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
    for(const id of ['ac-1','lan-1','ipmi-1','lc-1','dac-1']){
      const option=choices(b,initial,id).find(x=>x.label==='自动拆下整根线')
      assert.ok(option)
      const full=plan(b,initial,option.goals,'remove')
      assert.ok(full.ok)
      assert.equal(full.result[id+'/near'],'bench')
      assert.equal(full.result[id+'/far'],'bench')
    }
  })
  test(name+' · 机柜管理网独立成组，自动选口尊重已接的一端，同类空口再按用途选择',()=>{
    const ipmi='ipmi-1/near',lan='lan-1/near',mgmt='ipmi-1/far',biz='lan-1/far'
    const detached=[ipmi,lan,mgmt,biz].reduce((s,k)=>move(s,k,'bench'),initial)
    const attach=(s:World,group:string)=>{
      const p=plan(b,s,targets(b,s,'assemble',group),'assemble')
      assert.ok(p.ok,!p.ok?p.reason:'')
      return p.result
    }
    const restored=attach(detached,'management')
    assert.equal(restored[ipmi],'riser-1/ipmi')
    assert.equal(restored[mgmt],'switch/ipmi-1')
    assert.equal(restored[lan],'bench')
    assert.equal(restored[biz],'bench')
    const changed=move(detached,mgmt,initial[biz])
    const patched=attach(attach(changed,'network'),'management')
    assert.equal(patched[mgmt],initial[biz])
    for(const key of ['lan-1','lan-2','ipmi-1'])
      assert.equal(b.slots.get(patched[key+'/near'])!.preferredPeer,patched[key+'/far'])
    assert.equal(get(initial,'riser-1')[ipmi],'bench')
  })
  test(name+' · 直接带线拔整只电源只预演，自动拆卸先断该机侧插头，最后一路先关机',async()=>{
    const key='psu-4',goal={key,to:'bench'}
    const swapped=move(move(move(initial,'ac-1/near','bench'),'ac-4/near','bench'),'ac-1/near','psu-4/ac')
    const four=move(swapped,'ac-4/near','psu-1/ac')
    const last=['ac-4/near','ac-3/near','ac-2/near'].reduce((s,k)=>move(s,k,'bench'),four)
    const unplugged=move(four,'ac-1/far','bench')
    for(const [s,label] of [[four,'4 路供电 → 3 路'],[last,'模拟突然掉电'],
      [move(last,'system','open'),'待机供电中断'],[unplugged,'线缆受拉风险']] as const){
      const session=new Session(b,s),original=session.world
      assert.equal(psuTrial(b,s,key)?.title,label)
      let seen=0
      assert.equal((await session.direct(goal,undefined,async(from,preview,action,issue)=>{
        seen++
        assert.equal(from,original)
        assert.deepEqual(action,goal)
        assert.equal(preview[key],'bench')
        assert.equal(preview['ac-1/near'],'psu-4/ac')
        assert.equal(issue.level,s===unplugged?'procedure':'safety')
      })).status,'blocked')
      assert.equal(seen,1)
      assert.equal(session.world,original)
      const safe=plan(b,s,[goal],'remove')
      assert.ok(safe.ok)
      assert.deepEqual(safe.steps.map(x=>x.action.key),[...s===last?['system']:[],'ac-1/near',key])
      assert.equal(safe.result['ac-1/far'],s['ac-1/far'])
    }
  })
  test(name+' · 从电源仓试拔内存时只回退当前这一步，未断电和未松扣都参与判断',async()=>{
    for(const s of [get(initial,'psu-1'),get(initial,'cover-1')]){
      const session=new Session(b,s),before=session.world
      let seen=0
      const result=await session.direct({key:'dimm-18',to:'bench'},undefined,async(from,preview,_,issue,all)=>{
        seen++
        assert.equal(issue.level,supply(b,from).feeds?'safety':'physical')
        assert.ok(all.some(p=>p.choices.some(x=>x.key==='dimm-18/front')))
        assert.equal(preview['dimm-18'],'bench')
        assert.equal(preview['cover-1'],s['cover-1'])
        assert.equal(preview['psu-1'],s['psu-1'])
      })
      assert.equal(result.status,'blocked')
      assert.equal(seen,1)
      assert.equal(session.world,before)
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
  test(name+' · 带电插拔仅预览一次，有阻挡仍可试拔，自动路径先断电',async()=>{
    const slot='daughter-1/slot1',gpu='gpu-1'
    const install={key:gpu,to:slot},remove={key:gpu,to:'bench'}
    const bare=get(initial,gpu)
    const x=new Session(b,initial)
    const original=x.world
    let seen=0
    const blocked=await x.direct(remove,undefined,async(before,preview,a,problem,issues)=>{
      assert.equal(before,original)
      assert.equal(preview[a.key],'bench')
      assert.equal(preview['cover-1'],'chassis/cover')
      assert.ok(issues.some(p=>p.level==='physical'))
      assert.equal(problem.level,'safety')
      seen++
    })
    assert.equal(seen,1)
    assert.equal(x.world,original)
    assert.equal(blocked.status,'blocked')
    for(const [source,action] of [[bare,install],[move(bare,gpu,slot),remove]] as const){
      x.load(move(source,'ac-1/near','psu-1/ac'))
      const live=x.world
      assert.equal(supply(b,live).mode,'standby')
      const menu=choices(b,live,gpu)
      assert.equal(menu.filter(c=>!c.auto&&c.goals[0]?.to===action.to).length,1)
      let calls=0
      const result=await x.direct(action,async()=>assert.fail('不得提交带电动作'),async(before,preview,attempt,problem)=>{
        calls++
        assert.equal(problem.level,'safety')
        assert.equal(before,live)
        assert.equal(x.world,live)
        assert.equal(x.running,true)
        assert.equal(preview[gpu],attempt.to)
        assert.ok(Object.isFrozen(preview))
        assert.equal((await x.direct(action)).status,'blocked')
      })
      assert.equal(result.status,'blocked')
      assert.equal(calls,1)
      assert.equal(x.world,live)
      assert.equal(x.running,false)
      await assert.rejects(x.direct(action,undefined,async()=>{throw Error('预览中断')}),/预览中断/)
      assert.equal(x.world,live)
      assert.equal(x.running,false)
      const auto=await x.auto([action],action===install?'assemble':'remove',async()=>true,async(s,_,step)=>{
        if(step.action.key===gpu)assert.equal(supply(b,s).mode,'isolated')
      })
      assert.equal(auto.status,'complete')
      assert.equal(x.world[gpu],action.to)
      assert.equal(supply(b,x.world).mode,'isolated')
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
