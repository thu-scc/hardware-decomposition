import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { Blueprint, type Action, type World } from '../../src/core/blueprint.js'
import { execute } from '../../src/core/action.js'
import { plan, type Intent } from '../../src/core/planner.js'
import { h100 } from '../../src/hardware/h100.js'
import { machine } from '../../src/machines/as4125.js'
import { targets } from '../../src/machines/goals.js'

function station() {
  const b = new Blueprint()
  // A different card number verifies that the station follows the selected
  // assembly. These are the same cap and cable interfaces as on the server.
  const card = 'gpu-3'
  b.slot('pcie','PCIe','gpu')
  b.part(card,'H100','gpu','bench')
  b.slot(card + '/power','16 针','gpu-power',card)
  b.part('wire-23/pull','卡端供电','gpu-power','bench')
  for (const i of [1,2,3]) {
    b.slot(card + '/cap' + i, 'NVLink ' + i, 'cap', card)
    b.part('cap-' + i,'护盖 ' + i,'cap',card + '/cap' + i)
  }
  h100(b,card)
  const initial = b.start()
  function run(start: World, intent: Intent, goals = targets(b,start,intent,'h100')) {
    const r = plan(b,start,goals,intent)
    if (!r.ok) assert.fail(r.reason)
    let world = b.snapshot({...start})
    for (const step of r.steps) {
      const next = execute(b,world,step.action)
      assert.ok(next.ok,step.label)
      world = next.world
    }
    assert.deepEqual(world,r.result)
    return {world, actions:r.steps.map(s=>s.action)}
  }
  return {b,card,initial,run}
}

test('日常整机拆装保留 H100 总成，离机练习才有卡内零件', () => {
  for (const raid of [false,true]) {
    const {b,initial} = machine(raid)
    assert.equal(b.parts.has('h100/pcb'),false)
    assert.ok(targets(b,initial,'remove').every(a => !a.key.startsWith('h100/')))
  }
  const {b,initial,card} = station()
  const parts = [...b.parts.values()].filter(p => p.group === 'h100')
  assert.equal(parts.filter(p=>p.kind.endsWith('screw')).length,18)
  assert.equal(parts.length,23)
  const take: Action = {key:'h100/ear1',to:'bench'}
  for (const start of [b.snapshot({...initial,[card]:'pcie'}), b.snapshot({...initial,'wire-23/pull':card + '/power'})]) {
    const denied = execute(b,start,take)
    assert.equal(denied.ok,false)
    assert.equal(denied.world,start)
  }
})

test('拆到 PCB 保留散热器和焊接尾线，压架分两轮对角松压', () => {
  const {b,initial,run,card} = station()
  const {world,actions} = run(initial,'remove',[{key:'h100/pcb',to:'bench'}])
  const order = actions.map(a=>a.key)
  assert.deepEqual(order.slice(0,3),['cap-1','cap-2','cap-3'])
  assert.ok(order.indexOf('h100/bracket') < order.indexOf('h100/back'))
  assert.ok(order.indexOf('h100/back') < order.indexOf('h100/tension1'))
  assert.deepEqual(order.filter(k=>/^h100\/(tension|load)/.test(k)),[
    'h100/tension1','h100/tension2','h100/tension3','h100/tension4',
    'h100/load1','h100/load2','h100/load3','h100/load4',
  ])
  assert.equal(world['h100/spring'],'bench')
  assert.equal(world['h100/pcb'],'bench')
  assert.equal(world['h100/cooler'],initial['h100/cooler'])
  assert.equal(execute(b,world,{key:card,to:'pcie'}).ok,false)
  assert.equal(execute(b,world,{key:'h100/rim1',to:'h100/spring/hole1'}).ok,false)
})

test('压架半松时恢复快照，后续动作只取决于四个支点的预紧状态', () => {
  const {b,initial,run} = station()
  const start = run(initial,'remove',[{key:'h100/back',to:'bench'}]).world
  const wrong = execute(b,start,{key:'h100/tension3',to:'open'})
  assert.equal(wrong.ok,false)
  assert.ok(wrong.check.issues.every(p=>p.level==='procedure'))
  const partial = run(start,'remove',[{key:'h100/tension2',to:'open'}]).world
  assert.equal(partial['h100/load1'],initial['h100/load1'])
  assert.equal(partial['h100/tension1'],'open')
  assert.equal(partial['h100/tension3'],'closed')
  assert.equal(execute(b,partial,{key:'h100/load1',to:'bench'}).ok,false)
  const next = run(b.snapshot({...partial}),'remove',[{key:'h100/load1',to:'bench'}])
  assert.deepEqual(next.actions.map(a=>a.key),['h100/tension3','h100/tension4','h100/load1'])
})

test('H100 分组全拆后可从当前事实完整复装，保护盖单独选配', () => {
  const {b,card,initial,run} = station()
  const out = run(initial,'remove')
  for (const p of b.parts.values()) if (p.group === 'h100') assert.equal(out.world[p.id],'bench')
  const back = run(out.world,'assemble')
  const keys = back.actions.map(a=>a.key)
  assert.deepEqual(keys.slice(0,3),['h100/cooler','h100/pcb','h100/spring'])
  assert.ok(keys.indexOf('h100/load4') < keys.indexOf('h100/tension1'))
  assert.ok(keys.indexOf('h100/tension4') < keys.indexOf('h100/back'))
  for (const [key,place] of Object.entries(initial)) {
    if (key.startsWith('h100/')) assert.equal(back.world[key],place)
  }
  assert.equal(back.world[card],'bench')
  for (const i of [1,2,3]) assert.equal(back.world['cap-' + i],'bench')
  assert.equal(execute(b,back.world,{key:card,to:'pcie'}).ok,true)
})

for (const raid of [false,true]) test((raid ? '阵列卡' : '直连') + ' · H100 实训实例的分组拆装不改动已离机卡之外的部件', () => {
  const {b,initial} = machine(raid,true)
  assert.ok(b.parts.has('h100/pcb'))
  assert.equal(execute(b,initial,{key:'h100/ear1',to:'bench'}).ok,false)
  const bench = plan(b,initial,[{key:'gpu-1',to:'bench'}],'remove')
  if (!bench.ok) assert.fail(bench.reason)
  const out = plan(b,bench.result,targets(b,bench.result,'remove','h100'),'remove')
  if (!out.ok) assert.fail(out.reason)
  assert.equal(out.result['h100/cooler'],'bench')
  assert.equal(out.result['h100/pcb'],'bench')
  assert.equal(execute(b,out.result,{key:'gpu-1',to:'daughter-1/slot1'}).ok,false)
  assert.equal(execute(b,out.result,{key:'cap-1',to:'gpu-1/cap1'}).ok,false)
  const back = plan(b,out.result,targets(b,out.result,'assemble','h100'),'assemble')
  if (!back.ok) assert.fail(back.reason)
  for (const step of [...out.steps,...back.steps]) assert.ok(step.action.key.startsWith('h100/'))
  assert.deepEqual(back.result,bench.result)
  assert.equal(execute(b,back.result,{key:'gpu-1',to:'daughter-1/slot1'}).ok,true)
})
