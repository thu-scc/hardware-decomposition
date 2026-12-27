import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { actions, execute } from '../../src/core/action.js'
import { plan } from '../../src/core/planner.js'
import { machine } from '../../src/machines/as4125.js'
import { targets } from '../../src/machines/goals.js'

function fixture(raid: boolean) {
  const {b,initial} = machine(raid)
  let world = initial
  const move = (key: string, to = 'bench') => {
    const result = execute(b, world, {key,to})
    assert.ok(result.ok, key + ' · ' + result.check.issues[0]?.reason)
    world = b.snapshot(result.world)
  }
  const auto = (key: string, to = 'bench') => {
    const result = plan(b, world, [{key,to}], to === 'bench' || to === 'open' ? 'remove' : 'assemble')
    if (!result.ok) assert.fail(result.reason)
    for (const {action} of result.steps) move(action.key,action.to)
    return result.steps.map(step => step.action.key)
  }
  const beyondReach = (key: string, to: string) => {
    const denied = execute(b, world, {key,to})
    assert.equal(denied.ok,false)
    assert.equal(denied.world,world)
    assert.ok(denied.check.issues.some(i => i.level === 'physical' && /长度/.test(i.reason)))
    assert.ok(!actions(b,world,key).some(a => a.to === to))
    assert.ok(!actions(b,world,to).some(a => a.key === key))
    assert.throws(() => b.snapshot({...world,[key]:to}), /长度/)
  }
  auto('cover-1')
  return {b,initial,move,auto,beyondReach,get world() { return world }}
}

for (const raid of [false,true]) {
  const name = raid ? '阵列卡' : '直连'
  test(name+' · 两座拆下后从主板端发起装配，先给选定的线保留可达盲插座',()=>{
    const f=fixture(raid),{b,auto}=f
    auto('wire-29/pull')
    auto('wire-36/pull')
    const keys=auto('wire-29/lift','main-1/fan8')
    assert.ok(keys.indexOf('wire-29/pull')<keys.indexOf('fanframe-1'))
    assert.equal(f.world['wire-29/pull'],'fanframe-1/socket5')
    assert.equal(f.world['wire-36/pull'],'fanframe-1/socket4')
    const r=plan(b,f.world,targets(b,f.world,'assemble'),'assemble')
    if(!r.ok)assert.fail(r.reason)
    assert.equal(r.result['wire-29/lift'],'main-1/fan8')
    assert.equal(r.result['wire-36/lift'],'main-1/fan1')
  })

  test(name+' · 为远侧短线留出可达针座，保留已换插的 FAN7',()=>{
    const f=fixture(raid),{b,auto,move}=f
    auto('fanframe-1/guide','open')
    for(const n of [29,32,35])move('wire-'+n+'/lift')
    move('wire-29/lift','main-1/fan7')
    const p=plan(b,f.world,targets(b,f.world,'assemble'),'assemble')
    if(!p.ok)assert.fail(p.reason)
    assert.deepEqual(p.removals,[])
    assert.equal(p.result['wire-29/lift'],'main-1/fan7')
    assert.equal(p.result['wire-32/lift'],'main-1/fan1')
    assert.equal(p.result['wire-35/lift'],'main-1/fan4')
  })

  test(name + ' · 单独断开 FAN1 只取出当前后排风扇，侧钉已松时沿用微抬路径', () => {
    const f = fixture(raid), {move,auto,initial} = f
    assert.deepEqual(auto('wire-29/lift'), ['fan-8','wire-29/lift'])
    move('wire-29/lift',initial['wire-29/lift'])
    move('fan-1')
    move('fan-1',initial['fan-8'])
    assert.deepEqual(auto('wire-30/lift'), ['fan-1','wire-30/lift'])
    move('wire-30/lift',initial['wire-30/lift'])
    move('fan-1',initial['fan-8'])
    move('fanframe-1/bolt1')
    const raised = auto('wire-29/lift')
    assert.deepEqual(raised, ['fanframe-1/bolt2','fanframe-1/bolt3','fanframe-1/bolt4',
      'fanframe-1/guide','wire-29/lift'])
    assert.equal(f.world['fan-1'],initial['fan-8'])
  })

  test(name + ' · 散热器换位后短引线只能接到当前同侧的 FAN9 或 FAN10', () => {
    const f = fixture(raid), {move,auto,initial,beyondReach} = f
    move('wire-37/lift')
    move('wire-38/lift')
    beyondReach('wire-37/lift','main-1/fan10')
    beyondReach('wire-38/lift','main-1/fan9')
    auto('sink-1')
    auto('sink-2')
    move('sink-1',initial['sink-2'])
    move('sink-2',initial['sink-1'])
    beyondReach('wire-37/lift','main-1/fan9')
    beyondReach('wire-38/lift','main-1/fan10')
    auto('wire-37/lift','main-1/fan10')
    auto('wire-38/lift','main-1/fan9')
    assert.equal(f.world['sink-1'],initial['sink-2'])
  })

  test(name + ' · 盲插座换位后按实际跨度检查主板端，邻近针座可互换', () => {
    const f = fixture(raid), {b,move,auto,initial,beyondReach} = f
    auto('fanframe-1/guide','open')
    move('wire-29/lift')
    move('wire-36/lift')
    beyondReach('wire-29/lift','main-1/fan8')
    beyondReach('wire-36/lift','main-1/fan1')
    move('wire-30/lift')
    move('wire-29/lift','main-1/fan2')
    move('wire-30/lift','main-1/fan1')
    auto('fanframe-1')
    for (const id of ['fan-4','fan-5']) move(id)
    for (const n of [29,36]) {
      move('wire-' + n + '/lock/b','open')
      move('wire-' + n + '/pull')
    }
    move('wire-29/pull',initial['wire-36/pull'])
    move('wire-36/pull',initial['wire-29/pull'])
    for (const n of [29,36]) move('wire-' + n + '/lock/b','closed')
    move('fanframe-1',initial['fanframe-1'])
    beyondReach('wire-29/lift','main-1/fan1')
    beyondReach('wire-36/lift','main-1/fan8')
    move('wire-29/lift','main-1/fan8')
    move('wire-36/lift','main-1/fan1')
    const restore = plan(b,f.world,targets(b,f.world,'assemble'),'assemble')
    if (!restore.ok) assert.fail(restore.reason)
    assert.deepEqual(restore.removals,[])
    assert.equal(b.snapshot(restore.result)['wire-29/lift'],'main-1/fan8')
  })
}
