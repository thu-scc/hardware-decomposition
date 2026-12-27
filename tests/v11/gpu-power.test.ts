import { strict as assert } from 'node:assert'
import { test } from 'node:test'
import { actions, execute } from '../../src/core/action.js'
import type { Action, World } from '../../src/core/blueprint.js'
import { plan } from '../../src/core/planner.js'
import { machine } from '../../src/machines/as4125.js'
import { targets } from '../../src/machines/goals.js'

const pulls = Array.from({length:8}, (_,i) => 'wire-' + (21+i) + '/pull')
const ports = (ids: number[]) => ids.map(i => 'gpu-' + i + '/power')

for (const raid of [false,true]) {
  const name = raid ? '阵列卡' : '直连'
  const {b,initial} = machine(raid)
  function auto(s: World, goals: Action[], intent: 'assemble' | 'remove') {
    const r = plan(b,s,goals,intent)
    if (!r.ok) assert.fail(r.reason)
    return b.snapshot(r.result)
  }
  function move(s: World, key: string, to = 'bench') {
    const r = execute(b,s,{key,to})
    assert.ok(r.ok,r.check.issues[0]?.reason)
    return b.snapshot(r.world)
  }
  function reject(s: World, key: string, to: string, reason: RegExp) {
    assert.ok(!actions(b,s,key).some(a => a.to === to))
    assert.ok(!actions(b,s,to).some(a => a.key === key))
    const r = execute(b,s,{key,to})
    assert.equal(r.ok,false)
    assert.equal(r.world,s)
    assert.ok(r.check.issues.some(i => i.level === 'physical' && reason.test(i.reason)))
    assert.throws(() => b.snapshot({...s,[key]:to}),reason)
  }
  const loose = auto(initial,pulls.map(key => ({key,to:'bench'})),'remove')

  test(name + ' · Y 线按绕行长度筛选卡端和空插座，跨区和同区超长均拒绝', () => {
    assert.equal(b.name('main-1/gpu9'),'GPU_PWR11')
    assert.equal(b.name('main-1/gpu16'),'GPU_PWR18')
    for (const [i,key] of pulls.entries()) {
      const reachable = ports(i < 4 ? [1,2,3,4] : i === 4 ? [5,6,7] : [5,6,7,8])
      assert.deepEqual(actions(b,loose,key).map(a => a.to),reachable)
      assert.deepEqual(actions(b,loose,key.split('/')[0]).filter(a => a.key === key),actions(b,loose,key))
      for (const to of reachable) {
        assert.ok(actions(b,loose,to).some(a => a.key === key))
        move(loose,key,to)
      }
    }
    reject(loose,'wire-21/pull','gpu-8/power',/300 mm/)
    reject(loose,'wire-25/pull','gpu-8/power',/S12.*300 mm/)
  })

  test(name + ' · 任一支留在主板上都能限定走向，整线移走后允许跨区换列、两支互换', () => {
    for (const end of ['lift','liftB']) {
      const key = 'wire-21/' + end
      let s = move(loose,key)
      s = move(s,'wire-22/lift')
      reject(s,'wire-21/pull','gpu-8/power',/300 mm/)
      reject(s,key,'main-1/gpu3',/同一列/)
    }
    let s = loose
    for (const wire of ['wire-21','wire-28']) {
      for (const suffix of ['/lift','/liftB']) s = move(s,wire + suffix)
    }
    s = move(s,'wire-21/pull','gpu-8/power')
    for (const key of ['wire-21/lift','wire-21/liftB']) reject(s,key,'main-1/gpu1',/300 mm/)
    s = move(s,'wire-21/liftB','main-1/gpu15')
    s = move(s,'wire-21/lift','main-1/gpu16')
    s = move(s,'wire-28/lift','main-1/gpu1')
    s = move(s,'wire-28/liftB','main-1/gpu2')
    assert.deepEqual(actions(b,s,'wire-28/pull').map(a => a.to),ports([1,2,3,4]))
    const back = auto(s,targets(b,s,'assemble'),'assemble')
    assert.equal(back['wire-21/pull'],'gpu-8/power')
    assert.equal(back['wire-21/liftB'],'main-1/gpu15')
    assert.equal(back['wire-28/lift'],'main-1/gpu1')
  })

  test(name + ' · 先给换区后已接卡端的 Y 线留位，装回两束线不拆第三束', () => {
    const detached = ['wire-22','wire-25'].flatMap(id => b.cables.get(id)!.ends.map(key => ({key,to:'bench'})))
    const start = move(auto(initial,detached,'remove'),'wire-25/pull','gpu-2/power')
    const p = plan(b,start,targets(b,start,'assemble'),'assemble')
    if (!p.ok) assert.fail(p.reason)
    assert.deepEqual(p.removals,[])
    assert.equal(p.result['wire-25/pull'],'gpu-2/power')
    assert.equal(p.result['wire-22/pull'],'gpu-5/power')
  })

  test(name + ' · H100 换槽跟随现位置，离机不提供插接，自动计划可先补卡', () => {
    const swapped = b.snapshot({...loose,'gpu-1':loose['gpu-8'],'gpu-8':loose['gpu-1']})
    reject(swapped,'wire-21/pull','gpu-1/power',/300 mm/)
    move(swapped,'wire-21/pull','gpu-8/power')
    const back = auto(swapped,targets(b,swapped,'assemble'),'assemble')
    assert.equal(back['gpu-8'],loose['gpu-1'])
    assert.equal(back['gpu-1'],loose['gpu-8'])
    const off = auto(initial,targets(b,initial,'remove','gpu'),'remove')
    assert.deepEqual(actions(b,off,'wire-25/pull'),[])
    assert.deepEqual(actions(b,off,'gpu-5/power'),[])
    assert.equal(execute(b,off,{key:'wire-25/pull',to:'gpu-5/power'}).ok,false)
    const installed = auto(off,[{key:'wire-25/pull',to:'gpu-5/power'}],'assemble')
    assert.match(installed['gpu-5'],/^daughter-1\/slot(9|10|11)$/)
  })
}
