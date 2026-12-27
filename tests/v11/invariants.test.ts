import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import type { World } from '../../src/core/blueprint.js'
import { execute } from '../../src/core/action.js'
import { plan } from '../../src/core/planner.js'
import { Session } from '../../src/core/session.js'
import { machine } from '../../src/machines/as4125.js'
import { targets } from '../../src/machines/goals.js'

test('运行状态至少保留一路真实接通的交流输入，关机后可断开最后一路', () => {
  const {b,initial} = machine(true)
  const last = b.snapshot({...initial,'ac-1/far':'bench','ac-2/far':'bench','ac-3/far':'bench'})
  const disconnected = {...last,'ac-4/far':'bench'}
  assert.throws(()=>b.snapshot(disconnected),/至少需要一路完整交流供电/)
  assert.throws(()=>b.snapshot({...last,'ac-4/near':'bench'}),/至少需要一路完整交流供电/)
  assert.doesNotThrow(()=>b.snapshot({...disconnected,system:'open'}))
  assert.doesNotThrow(()=>b.snapshot({...last,'ac-4/near':'psu-1/ac','ac-1/near':'psu-4/ac'}))
})

for (const raid of [false,true]) {
  const version = raid ? '阵列卡' : '直连'
  test(version + ' · 整机逐个动作均可保存和恢复，允许空盘托和部分拆开的总成', () => {
    const {b,initial} = machine(raid)
    const session = new Session(b,initial)
    for (const intent of ['remove','assemble'] as const) {
      const r = plan(b,session.world,targets(b,session.world,intent),intent)
      if (!r.ok) assert.fail(r.reason)
      for (const step of r.steps) {
        const next = execute(b,session.world,step.action)
        assert.ok(next.ok,step.label)
        assert.doesNotThrow(()=>session.load({...next.world}),step.label)
      }
      assert.deepEqual(session.world,r.result)
    }
  })

  test(version + ' · 拒绝物理矛盾的快照，载入失败不替换当前世界', () => {
    const {b,initial} = machine(raid)
    const session = new Session(b,initial), original = session.world
    const reject = (changes: Record<string,string>) => {
      assert.throws(()=>session.load({...initial,...changes}), /硬件状态冲突/, JSON.stringify(changes))
      assert.equal(session.world,original)
    }
    reject({'main-1':'bench'})
    reject({'gpu-1':'bench'})
    reject({'gpu-1':'bench','wire-21/pull':'bench','gpu-1/bolt-1':'bench','gpu-1/bolt1':'bench'})
    reject({'gpu-1':'bench','wire-21/pull':'bench','bridge-1':'bench','bridge-2':'bench','bridge-3':'bench'})
    reject({'gpu-1':'bench','gpu-1/bolt-1':'bench','gpu-1/bolt1':'bench','bridge-1':'bench','bridge-2':'bench','bridge-3':'bench'})
    reject({'cap-1':'gpu-1/cap1'})
    reject({'daughter-1/prelift':'open'})
    reject({'daughter-1':'bench'})
    reject({'wire-1/pull':initial['wire-2/pull'],'wire-2/pull':initial['wire-1/pull']})
    reject({'cpu-1/rail':'open'})
    reject({'cpu-2':'bench'})
    reject({'sink-1':'bench'})
    reject({'fanframe-1/guide':'open'})
    reject({'fanframe-1':'bench'})
    reject({'wire-29/pull':'bench'})
    reject({'bpframe-1':'bench'})
    reject({'inlet-1/route':'open'})
    reject({'sfp-1/bail':'open'})
    reject({'riser-1':'bench'})
    reject({'psu-2':'bench'})
    reject({'ssd-21':'bench'})
    if (raid) reject({'wire-44/park':'open'})
  })

  test(version + ' · 保留卡上光模块、带纤离机和跨槽互换等合法状态', () => {
    const {b,initial} = machine(raid)
    const inspect = (key: string, to: string, s: World) => {
      const r = plan(b,s,[{key,to}],to === 'bench' ? 'remove' : 'assemble')
      if (!r.ok) assert.fail(r.reason)
      return b.snapshot(r.result)
    }
    const ocp = inspect('ocp-1','bench',initial)
    assert.equal(ocp['sfp-1'],initial['sfp-1'])
    assert.equal(ocp['lc-1/near'],initial['lc-1/near'])
    const noGpu = inspect('gpu-1','bench',ocp)
    const capped = inspect('cap-1','gpu-1/cap1',noGpu)
    assert.equal(capped['cap-1'],'gpu-1/cap1')
    // Slot membership, including rear fasteners and links, follows the
    // occupants. A different card identity is not evidence of damage.
    const exchanged = b.snapshot({...initial,'gpu-1':initial['gpu-2'],'gpu-2':initial['gpu-1']})
    assert.equal(exchanged['gpu-1'],'daughter-1/slot2')
  })
}

test('离机 H100 每一轮松压和逐颗取钉的快照均合法，缺 PCB 的压架不可载入', () => {
  const {b,initial} = machine(true,true)
  assert.throws(()=>b.snapshot({...initial,'h100/pcb':'bench'}),/硬件状态冲突/)
  let s = initial
  for (const intent of ['remove','assemble'] as const) {
    const r = plan(b,s,targets(b,s,intent,'h100'),intent)
    if (!r.ok) assert.fail(r.reason)
    for (const step of r.steps) {
      const next = execute(b,s,step.action)
      assert.ok(next.ok,step.label)
      s = b.snapshot(next.world)
    }
  }
})
