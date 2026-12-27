import { test } from 'node:test'
import { strict as assert } from 'node:assert'
import { actions, execute, inspect } from '../../src/core/action.js'
import type { Action, World } from '../../src/core/blueprint.js'
import { plan } from '../../src/core/planner.js'
import { machine } from '../../src/machines/as4125.js'

function fixture(raid: boolean) {
  const { b, initial } = machine(raid)
  const direct = (s: World, key: string, to = 'bench') => {
    const r = execute(b, s, {key,to})
    assert.ok(r.ok, key + ' → ' + to + ' ' + r.check.issues.map(i => i.reason).join('、'))
    return r.world
  }
  const blocked = (s: World, key: string, to = 'bench') => {
    const r = execute(b, s, {key,to})
    assert.equal(r.ok, false, key + ' → ' + to)
    assert.equal(r.world, s)
    return r.check.issues
  }
  const auto = (key: string, to = 'bench', start = initial) => {
    const r = plan(b, start, [{key,to}], to === 'bench' || to === 'open' ? 'remove' : 'assemble')
    if (!r.ok) assert.fail(key + ' → ' + to + ' ' + r.reason)
    // Replay each stroke through the public, single-action entrance. A successful
    // plan must be executable from a fresh copy of just the starting facts.
    let s = b.snapshot({...start})
    for (const {action} of r.steps) s = direct(s, action.key, action.to)
    assert.deepEqual(s, r.result)
    assert.deepEqual(b.snapshot(s), s)
    return s
  }
  const at = (s: World, slot: string) => b.occupancy(s).get(slot)
  return {b,initial,direct,blocked,auto,at}
}

for (const raid of [false,true]) {
  const version = raid ? '阵列卡' : '直连'

  test(version + ' · 换线后按实占插口清理起子通路，不能沿用原线号', () => {
    const {b,initial,auto,blocked,direct} = fixture(raid)
    const open=auto('cover-1')
    const moved={...open}
    for (const [a,z] of [[7,1],[8,2],[24,21],...(!raid?[[44,45]]:[])]) {
      for(const key of b.cables.get('wire-'+a)!.ends){
        const other=key.replace('wire-'+a,'wire-'+z)
        ;[moved[key],moved[other]]=[moved[other],moved[key]]
      }
    }
    const swapped=b.snapshot(moved)
    const needed=(key:string)=>blocked(swapped,key).flatMap(i=>i.choices.map(a=>a.key))
    assert.deepEqual(needed('main-1/bolt9').sort(),
      ['wire-1/lift','wire-1/pull','wire-2/lift','wire-2/pull','wire-21/lift','wire-21/liftB'].sort())
    if(!raid){
      assert.ok(needed('main-1/bolt1').includes('wire-45/lift'))
      assert.ok(!needed('main-1/bolt1').includes('wire-44/lift'))
    }
    const r=auto('main-1/bolt9','bench',swapped)
    direct(r,'main-1/bolt9','main-1/hole9')
    assert.equal(r['wire-24/lift'],swapped['wire-24/lift'])
    assert.equal(r['wire-7/lift'],swapped['wire-7/lift'])
  })

  test(version + ' · 子板外侧两颗螺钉先清理压在起子路径上的拉片', () => {
    const {initial,auto,blocked,direct}=fixture(raid)
    for(const [gpu,n,bolt] of [[1,2,3],[8,18,4]]){
      const id='daughter-1/bolt'+bolt
      const s=auto('gpu-'+gpu)
      assert.deepEqual(blocked(s,id).flatMap(x=>x.choices.map(a=>a.key)),['wire-'+n+'/pull'])
      const open=auto(id,'bench',s)
      assert.equal(open['wire-'+n+'/lift'],initial['wire-'+n+'/lift'])
      direct(open,id,initial[id])
    }
  })

  test(version + ' · 折返排线先拨开挡路的子板端，保留相邻主板插头', () => {
    const {initial,auto,blocked,direct}=fixture(raid)
    const open=auto('cover-1')
    for(const [n,over] of [[7,[8]],[2,[3,4]],[12,[13,14]],[17,[18]]] as const){
      const key='wire-'+n+'/lift'
      const tips=over.map(i=>'wire-'+i+'/pull')
      assert.deepEqual(blocked(open,key).flatMap(x=>x.choices.map(a=>a.key)),tips)
      const s=auto(key,'bench',open)
      for(const tip of tips)assert.equal(s[tip],'bench')
      for(const i of over)assert.equal(s['wire-'+i+'/lift'],initial['wire-'+i+'/lift'])
    }
    direct(open,'wire-8/lift')
  })

  test(version + ' · 机型本身决定接头数、分线和板端位置', () => {
    const {b,initial:s,at} = fixture(raid)
    assert.equal([...b.cables.keys()].filter(id => id.startsWith('wire-')).length, raid ? 44 : 43)
    assert.equal(b.cables.has('wire-10'), raid)
    assert.equal(b.cables.has('wire-20'), raid)
    assert.equal(b.cables.has('wire-41'), !raid)
    assert.equal(b.cables.get('wire-45')!.ends.length, raid ? 3 : 2)
    assert.equal(at(s, 'main-1/mcio10'), raid ? 'wire-10/lift' : 'wire-44/lift')
    assert.equal(at(s, 'main-1/mcio20'), raid ? 'wire-20/lift' : 'wire-45/lift')
    assert.equal(at(s, 'main-1/jipmb1'), 'inlet-1/plug')
    assert.equal(at(s, 'main-1/ra1'), 'wire-19/pull')
    for (const [id,cable] of b.cables) {
      for (const end of cable.ends) assert.equal(b.parts.get(end)?.owner, id)
    }
  })

  test(version + ' · 换 BT1 留下主板端、Y 线分支和背板端，子板底面仅在托稳时可操作', () => {
    const {initial:s,auto,direct,blocked,at} = fixture(raid)
    const lid = auto('cover-1')
    blocked(lid,'wire-9/pull')
    const picked = auto('battery-1')
    assert.equal(picked['daughter-1'], 'bench')
    for (const key of Object.keys(s)) {
      if (s[key].startsWith('main-1/') && key !== 'daughter-1' && key !== 'battery-1') {
        assert.equal(picked[key], s[key], key)
      }
      if (s[key].startsWith('backplane-1/')) assert.equal(picked[key],s[key],key)
    }
    assert.equal(picked['wire-43/pull'],'bench')
    assert.equal(picked['wire-43/lift'],s['wire-43/lift'])
    assert.equal(picked['fanframe-1'],s['fanframe-1'])
    if (raid) for (const n of [44,45]) assert.equal(picked['wire-' + n + '/park'],'open')
    let current = direct(picked,'battery-1',s['battery-1'])
    current = direct(current,'daughter-1',s['daughter-1'])
    assert.equal(current['daughter-1/prelift'],'open')
    blocked(current,'daughter-1/prelift','closed')
    // A supported board may return to the bench as long as no underside pin is engaged.
    const back = direct(current,'daughter-1')
    assert.equal(back['daughter-1'],'bench')
    current = direct(back,'daughter-1',s['daughter-1'])
    if (raid) blocked(current,'wire-20/pull','daughter-1/mcio20')
    for (const n of raid ? [10,9,20] : [9]) {
      const key = 'wire-' + n + '/pull'
      current = direct(current,key,s[key])
      assert.equal(at(current,s[key]),key)
      blocked(current,'daughter-1')
    }
    current = direct(current,'daughter-1/prelift','closed')
    current = direct(current,'daughter-1/lock','closed')
    blocked(current,'wire-9/pull')
  })

  test(version + ' · 拆背板只移走整架风扇和完整托盘，收好测温线', () => {
    const {initial:s,auto,direct,blocked} = fixture(raid)
    const unplugged = auto('inlet-1/plug')
    assert.equal(unplugged['fanframe-1'],s['fanframe-1'])
    assert.equal(unplugged['inlet-1/route'],'closed')
    blocked(unplugged,'inlet-1/route','open')
    const looseSide = direct(unplugged,'bpframe-1/bolt1')
    blocked(looseSide,'bpframe-1/bolt3')
    const r = auto('backplane-1','bench',looseSide)
    for (const key of ['fanframe-1','bpframe-1','backplane-1','wire-39/pull','wire-40/pull']) assert.equal(r[key],'bench')
    assert.equal(r['inlet-1/route'],'open')
    for (const key of ['wire-39/lift','wire-40/lift']) assert.equal(r[key],s[key])
    for (let i = 1; i <= 8; i++) {
      assert.equal(r['fan-' + i],s['fan-' + i])
      assert.equal(r['wire-' + (28+i) + '/lift'],'bench')
      assert.equal(r['wire-' + (28+i) + '/pull'],s['wire-' + (28+i) + '/pull'])
    }
    for (let i = 1; i <= 24; i++) {
      assert.equal(r['drive-' + i],'bench')
      const disk = s['ssd-' + i] ? 'ssd-' + i : 'filler-' + i
      assert.equal(r[disk],s[disk])
    }
  })

  test(version + ' · 风扇移位后，后排空位和架体微抬都可以露出主板针座', () => {
    const {initial:s,auto,direct,blocked,at} = fixture(raid)
    let w = auto('cover-1')
    blocked(w, 'wire-29/lift')
    w = direct(w,'fan-8')
    w = direct(w,'fan-1')
    w = direct(w,'fan-8',s['fan-1'])
    w = direct(w,'wire-29/lift')
    w = direct(w,'wire-30/lift')
    blocked(w,'fan-1',s['fan-8'])
    for (const n of [29,30]) w = direct(w,'wire-' + n + '/lift',s['wire-' + n + '/lift'])
    w = direct(w,'fan-1',s['fan-8'])
    assert.equal(at(w,'fanframe-1/fan8'),'fan-1')
    blocked(w,'wire-29/lift')
    w = auto('fanframe-1/guide','open',w)
    blocked(w,'fan-1')
    w = direct(w,'wire-29/lift')
    blocked(w,'fanframe-1/guide','closed')
    const bench = auto('fanframe-1','bench',w)
    blocked(bench,'wire-29/lock/b','open')
    const empty = direct(bench,'fan-4')
    const loose = direct(empty,'wire-29/lock/b','open')
    const separated = direct(loose,'wire-29/pull')
    blocked(separated,'fan-4',s['fan-4'])
    assert.equal(separated['fan-1'],s['fan-8'])
  })

  test(version + ' · IB、阵列卡、转接板和各根短线有互相独立的机械边界', () => {
    const {initial:s,auto} = fixture(raid)
    const ib = auto('nic-1')
    assert.equal(ib['brace-1'],s['brace-1'])
    assert.equal(ib['dac-1/near'],'bench')
    assert.equal(ib['dac-1/far'],s['dac-1/far'])
    if (raid) {
      const card = auto('raid-1')
      for (const n of [44,45]) {
        assert.equal(card['wire-'+n+'/lift'],'bench')
        assert.equal(card['wire-'+n+'/pull'],s['wire-'+n+'/pull'])
      }
      assert.equal(card['wire-45/liftB'],s['wire-45/liftB'])
      assert.equal(card['fanframe-1'],s['fanframe-1'])
    }
    const serial = auto('riser-1/com')
    assert.equal(serial['riser-1/vga'],s['riser-1/vga'])
    assert.equal(serial['riser-1'],s['riser-1'])
    const io = auto('riser-1','bench',serial)
    assert.equal(io['riser-1/bracket'],s['riser-1/bracket'])
    assert.equal(io['jumper-1/flange'],s['jumper-1/flange'])
    const removed = auto('jumper-1/flange','bench',io)
    for (const i of [1,2]) {
      assert.equal(removed['jumper-1/bolt'+i],'bench')
      assert.equal(removed['jumper-2/bolt'+i],s['jumper-2/bolt'+i])
    }
  })
}

test('DDR5 卡扣属于物理插槽，交换两条内存后只允许从已释放的槽拔出', () => {
  const {b,auto,initial:s,direct,blocked} = fixture(true)
  let w = auto('cover-1')
  for (const i of [3,4]) {
    const id = 'dimm-' + i
    w = direct(w,id + '/front','open')
    blocked(w,id)
    w = direct(w,id + '/rear','open')
    w = direct(w,id)
  }
  const choices: Action[] = actions(b,w,'dimm-3')
  assert.deepEqual(new Set(choices.map(a=>a.to)),new Set([s['dimm-3'],s['dimm-4']]))
  w = direct(w,'dimm-3',s['dimm-4'])
  w = direct(w,'dimm-4',s['dimm-3'])
  w = direct(w,'dimm-3/front','closed')
  blocked(w,'dimm-4')
  assert.equal(direct(w,'dimm-3')['dimm-3'],'bench')
})

test('双路 SP5 均有独立压框，单颗弹簧螺钉的顺序问题归入操作规范', () => {
  const {b,auto,initial:s,direct,blocked} = fixture(true)
  let w = auto('wire-37/lift')
  const issues = blocked(w,'sink-1/bolt1','open')
  assert.ok(issues.length > 0 && issues.every(i => i.level === 'procedure'))
  w = direct(w,'sink-1/bolt6','open')
  blocked(w,'sink-1')
  blocked(w,'cpu-1/force','open')
  const r = auto('cpu-1','bench',w)
  for (const key of ['cpu-1/bolt','cpu-1/force','cpu-1/rail']) assert.equal(r[key],'open')
  for (const key of ['sink-2','wire-38/lift','cpu-2','cpu-2/rail']) assert.equal(r[key],s[key])
  assert.equal(inspect(b,r,{key:'cpu-1',to:s['cpu-1']}).issues.length,0)
})

test('同一支架的螺钉互换后，退出检查仍按实际孔位和工具通道判断', () => {
  const {auto,initial:s,direct,blocked,at} = fixture(true)
  let w = auto('cover-1')
  w = direct(w,'bpframe-1/bolt1')
  w = direct(w,'bpframe-1/bolt2')
  w = direct(w,'bpframe-1/bolt2',s['bpframe-1/bolt1'])
  blocked(w,'bpframe-1/bolt1',s['bpframe-1/bolt3'])
  assert.equal(at(w,'bpframe-1/hole1'),'bpframe-1/bolt2')
  assert.equal(at(w,'bpframe-1/hole2'),undefined)
})

test('直连整束 SATA 线移出后，装回风扇架按实际交叠关系一次补齐背板端', () => {
  const {b,auto,initial:s} = fixture(false)
  const w = auto('wire-41/liftA','bench',auto('wire-41/liftB'))
  const r = plan(b,w,[{key:'fanframe-1',to:s['fanframe-1']}],'assemble')
  if (!r.ok) assert.fail(r.reason)
  assert.deepEqual(r.steps.map(step=>step.action.to),
    ['backplane-1/sata','backplane-1/nvme2','backplane-1/nvme1','chassis/fanframe'])
})

test('阵列卡的 U.2 和 SAS 接头不能接错用途，MCIO 同规格整线可换通道', () => {
  const {auto,initial:s,direct,blocked} = fixture(true)
  let w = auto('cover-1')
  w = direct(w,'wire-44/lift')
  w = direct(w,'wire-45/lift')
  blocked(w,'wire-44/lift','raid-1/J18')
  blocked(w,'wire-45/lift','raid-1/J17')
  w = auto('daughter-1/prelift','open',w)
  for (const n of [20,9,10]) w = direct(w,'wire-' + n + '/pull')
  blocked(w,'wire-9/pull',s['wire-10/pull'])
  for (const n of [9,10]) w = direct(w,'wire-' + n + '/lift')
  w = direct(w,'wire-9/lift',s['wire-10/lift'])
  w = direct(w,'wire-10/lift',s['wire-9/lift'])
  w = direct(w,'wire-9/pull',s['wire-10/pull'])
  w = direct(w,'wire-10/pull',s['wire-9/pull'])
  assert.equal(w['wire-9/pull'],s['wire-10/pull'])
  assert.equal(w['wire-10/lift'],s['wire-9/lift'])
})
