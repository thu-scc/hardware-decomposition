import {strict as assert} from 'node:assert'
import {test} from 'node:test'
import {plan,type Step} from '../../src/core/planner.js'
import {waves} from '../../src/core/waves.js'
import {machine} from '../../src/machines/as4125.js'
import {targets} from '../../src/machines/goals.js'

function strip(raid:boolean,swaps:string[][]=[]){
  const {b,initial}=machine(raid),state={...initial}
  for(const [x,y] of swaps)[state[x],state[y]]=[state[y],state[x]]
  const start=b.snapshot(state)
  const p=plan(b,start,targets(b,start,'remove'),'remove')
  assert.ok(p.ok,!p.ok?p.reason:'')
  const groups=waves(b,p.steps)
  const index=new Map(p.steps.map((step,i)=>[step,i]))
  const done=new Set<number>()
  for(const group of groups){
    for(const step of group){
      assert.ok(step.needs.every(n=>done.has(n)),step.label)
      assert.ok(index.has(step)&&!done.has(index.get(step)!))
    }
    for(const step of group)done.add(index.get(step)!)
  }
  assert.equal(done.size,p.steps.length)
  assert.equal(groups.flat().length,p.steps.length)
  function series(match:(s:Step)=>boolean,widths:number[]){
    const rows=groups.filter(group=>group.some(match))
    assert.deepEqual(rows.map(group=>group.length),widths)
    const first=groups.indexOf(rows[0])
    for(const [i,row] of rows.entries()){
      assert.equal(row,groups[first+i],'示范与余件之间不插入其他操作')
      assert.ok(row.every(match),'同一批混入其他动作')
    }
    return rows
  }
  const kinds=(...names:string[])=>(s:Step)=>names.includes(b.parts.get(s.action.key)?.kind??'')
  const keys=(pattern:RegExp)=>(s:Step)=>pattern.test(s.action.key)
  return {groups,kinds,keys,series}
}

for(const raid of [false,true]){
  const name=raid?'阵列卡':'主板直连'
  test(name+' · 全拆先示范一组，再按阶段合做余件，整批前置都已完成',()=>{
    const {kinds,keys,series}=strip(raid)
    const signal=series(kinds('pcie-top','pcie-root'),[2,2,14,14])
    assert.deepEqual(signal.map(group=>group[0].from?.split('/')[0]),['daughter-1','main-1','daughter-1','main-1'])
    assert.deepEqual(signal[0].map(s=>s.from),['daughter-1/mcio1','daughter-1/mcio2'])
    assert.deepEqual(signal[1].map(s=>s.from),['main-1/mcio1','main-1/mcio2'])
    const power=series(kinds('gpu-power','gpu-feed'),[1,2,7,14])
    assert.deepEqual(power[0].concat(power[1]).map(s=>s.action.key),['wire-21/pull','wire-21/lift','wire-21/liftB'])
    assert.ok(power[2].every(kinds('gpu-power'))&&power[3].every(kinds('gpu-feed')))
    series(s=>/^chassis\/rear\d+[AB]$/.test(s.from??''),[2,14])
    series(kinds('bridge'),[3,9])
    series(kinds('gpu'),[1,7])
    const ac=series(kinds('ac-far','ac-near'),[1,1,3,3])
    assert.deepEqual(ac.map(row=>row.map(s=>s.action.key)),[
      ['ac-1/far'],['ac-1/near'],['ac-2/far','ac-3/far','ac-4/far'],['ac-2/near','ac-3/near','ac-4/near'],
    ])
    series(keys(/^blank-/),raid?[1,1,2,2]:[1,1,3,3])
    series(keys(/^(inner|outer)-/),[2,1,1,2,1,1])
    series(keys(/^dimm-/),[2,1,46,23])
    series(keys(/^drive-\d+(\/handle)?$/),[1,1,23,23])
    series(s=>keys(/^drive-\d+\/bolt/)(s)||kinds('sata')(s),raid?[4,1,84,21]:[4,1,4,1])
    series(s=>keys(/^drive-\d+\/(left|right)$/)(s)||kinds('nvme')(s),raid?[2,1,2,1]:[2,1,6,3])
    if(!raid)series(kinds('filler'),[1,17])
    series(kinds('fan'),[1,7])
    series(s=>keys(/\/lock\/b$/)(s)||kinds('fan-socket')(s),[1,1,7,7])
    series(keys(/^main-1\/bolt/),[1,9])
    const coolers=series(s=>keys(/^sink-/)(s)||kinds('cooler-pwm')(s),Array(16).fill(1))
    for(const i of [1,2]){
      const id='sink-'+i
      assert.deepEqual(coolers.slice((i-1)*8,i*8).map(row=>row[0].action.key),
        ['wire-'+(36+i)+'/lift',...[6,5,4,3,2,1].map(n=>id+'/bolt'+n),id])
    }
  })

  test(name+' · 换过整束线、螺钉、桥片和盘体后按实际占位演示',()=>{
    const {kinds,keys,series}=strip(raid,[
      ['wire-1/pull','wire-14/pull'],['wire-1/lift','wire-14/lift'],
      ['blank-1/bolt','gpu-1/bolt-1'],['gpu-1/bolt1','gpu-8/bolt1'],
      ['bridge-1','bridge-10'],['ssd-21','ssd-22'],['dimm-1','dimm-24'],
    ])
    const signals=series(kinds('pcie-top','pcie-root'),[2,2,14,14])
    const ids=(row:Step[])=>row.map(s=>s.action.key).sort()
    assert.deepEqual(ids(signals[0]),['wire-14/pull','wire-2/pull'])
    assert.deepEqual(ids(signals[1]),['wire-14/lift','wire-2/lift'])
    const bolts=series(s=>/^chassis\/rear\d+[AB]$/.test(s.from??''),[2,14])
    assert.deepEqual(ids(bolts[0]),['blank-1/bolt','gpu-8/bolt1'])
    assert.deepEqual(ids(series(kinds('bridge'),[3,9])[0]),['bridge-10','bridge-2','bridge-3'])
    const memory=series(keys(/^dimm-/),[2,1,46,23])
    const slot=memory[1][0].from!.replace('main-1/dimm','dimm-')
    assert.deepEqual(ids(memory[0]),[slot+'/front',slot+'/rear'])
    const sata=series(s=>keys(/^drive-\d+\/bolt/)(s)||kinds('sata')(s),raid?[4,1,84,21]:[4,1,4,1])
    assert.ok(sata[0].every(s=>s.from!.split('/')[0]===sata[1][0].from!.split('/')[0]))
  })
}

test('只拔一个子板接头时不补拆同槽另一头，续拆优先完整的槽',()=>{
  const {b,initial}=machine(true)
  const first=plan(b,initial,[{key:'wire-1/pull',to:'bench'}],'remove')
  assert.ok(first.ok)
  const plugs=(row:Step[])=>row.some(s=>b.parts.get(s.action.key)?.kind.startsWith('pcie-'))
  assert.deepEqual(waves(b,first.steps).filter(plugs).flat().map(s=>s.action.key),['wire-1/pull'])
  const rest=plan(b,first.result,targets(b,first.result,'remove'),'remove')
  assert.ok(rest.ok)
  const top=waves(b,rest.steps).filter(row=>row.some(s=>b.parts.get(s.action.key)?.kind==='pcie-top'))
  assert.deepEqual(top[0].map(s=>s.from),['daughter-1/mcio3','daughter-1/mcio4'])
  assert.deepEqual(top.map(row=>row.length),[2,13])
})
