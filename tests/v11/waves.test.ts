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
  test(name+' · 横梁、风扇架、盘笼和背板支架按实际孔面拆装，换过螺钉仍能同面并行',()=>{
    const {b,initial}=machine(raid),state={...initial}
    const mounts=['brace-1','fanframe-1','cage-1','bpframe-1']
    for(const id of mounts){
      const a=id+'/bolt2',z=id+'/bolt3'
      state[a]=initial[z]
      state[z]=initial[a]
    }
    const start=b.snapshot(state)
    const off=plan(b,start,targets(b,start,'remove'),'remove')
    assert.ok(off.ok)
    const goals=targets(b,off.result,'assemble').map(g=>
      mounts.some(id=>g.key.startsWith(id+'/bolt'))?{key:g.key,to:start[g.key]}:g)
    const on=plan(b,off.result,goals,'assemble')
    assert.ok(on.ok)
    for(const p of [off,on]){
      const rows=waves(b,p.steps)
      for(const id of mounts){
        const bolts=rows.filter(row=>row.some(s=>s.action.key.startsWith(id+'/bolt')))
        const holes=bolts.map(row=>row.map(s=>s.action.to==='bench'?s.from:s.action.to))
        const expected=[[1],[2],id==='bpframe-1'?[3,4,5,6]:[3,4]]
        assert.deepEqual(holes[0],[id+'/hole1'])
        assert.deepEqual(holes.sort(),expected.map(row=>row.map(i=>id+'/hole'+i)))
      }
    }
  })

  test(name+' · 全拆先示范一组，再按阶段合做余件，整批前置都已完成',()=>{
    const {groups,kinds,keys,series}=strip(raid)
    const signal=series(kinds('pcie-top','pcie-root'),[2,2,14,14])
    assert.deepEqual(signal.map(group=>group[0].from?.split('/')[0]),['daughter-1','main-1','daughter-1','main-1'])
    assert.deepEqual(signal[0].map(s=>s.from),['daughter-1/mcio7','daughter-1/mcio8'])
    assert.deepEqual(signal[1].map(s=>s.from),['main-1/mcio7','main-1/mcio8'])
    const power=series(kinds('gpu-power'),[1,7])
    const bolts=series(s=>/^chassis\/rear\d+[AB]$/.test(s.from??''),[2,14])
    const bridges=series(kinds('bridge'),[3,9])
    const cards=series(kinds('gpu'),[1,7])
    const feeds=series(kinds('gpu-feed'),[2,14])
    const block=[...power,...bolts,...bridges,...cards,...feeds,...signal]
    const start=groups.indexOf(block[0])
    block.forEach((row,i)=>assert.equal(groups[start+i],row))
    assert.deepEqual(power[0].concat(feeds[0]).map(s=>s.action.key),['wire-21/pull','wire-21/lift','wire-21/liftB'])
    series(keys(/\/far$/),[])
    const ac=series(kinds('ac-near'),[1,3])
    assert.deepEqual(ac.map(row=>row.map(s=>s.action.key)),[
      ['ac-1/near'],['ac-2/near','ac-3/near','ac-4/near'],
    ])
    series(keys(/^blank-/),raid?[1,1,2,2]:[1,1,3,3])
    const rails=groups.filter(group=>group.some(keys(/^(inner|outer)-/)))
    assert.ok(rails.every(group=>group.length===1))
    const sides=[1,2]
    assert.deepEqual(rails.map(row=>row[0].action.key),[
      ...sides.flatMap(i=>['/lock','/middle'].map(post=>'outer-'+i+post)),
      ...sides.flatMap(i=>['/rear','/reach','/front',''].map(post=>'outer-'+i+post)),
      ...sides.flatMap(i=>['/bolt2','/bolt1','/slide',''].map(post=>'inner-'+i+post))
    ])
    const memory=series(keys(/^dimm-/),[2,1,46,23])
    series(keys(/^drive-\d+(\/handle)?$/),[1,1,23,23])
    series(s=>keys(/^drive-\d+\/bolt/)(s)||kinds('sata')(s),raid?[4,1,84,21]:[4,1,4,1])
    series(s=>keys(/^drive-\d+\/(left|right)$/)(s)||kinds('nvme')(s),raid?[2,1,2,1]:[2,1,6,3])
    if(!raid)series(kinds('filler'),[1,17])
    series(kinds('fan'),[1,7])
    const blind=series(s=>keys(/\/lock\/b$/)(s)||kinds('fan-socket')(s),[1,1,4,3,7])
    for(const row of blind.slice(2,4))assert.equal(new Set(row.map(s=>Number(s.action.key.split('/')[0].slice(5))%2)).size,1)
    series(keys(/^main-1\/bolt/),[1,9])
    const coolers=series(s=>keys(/^(sink|cpu)-/)(s)||kinds('cooler-pwm')(s),Array(24).fill(1))
    assert.equal(groups.indexOf(coolers[0]),groups.indexOf(memory[3])+1)
    for(const i of [1,2]){
      const id='sink-'+i,cpu='cpu-'+i
      assert.deepEqual(coolers.slice((i-1)*12,i*12).map(row=>row[0].action.key),
        ['wire-'+(36+i)+'/lift',...[6,5,4,3,2,1].map(n=>id+'/bolt'+n),id,cpu+'/bolt',cpu+'/force',cpu+'/rail',cpu])
    }
  })

  test(name+' · 换过整束线、螺钉、桥片和盘体后按实际占位演示',()=>{
    const {kinds,keys,series}=strip(raid,[
      ['wire-7/pull','wire-14/pull'],['wire-7/lift','wire-14/lift'],
      ['blank-1/bolt','gpu-1/bolt-1'],['gpu-1/bolt1','gpu-8/bolt1'],
      ['bridge-1','bridge-10'],['ssd-21','ssd-22'],['dimm-1','dimm-24'],
    ])
    const signals=series(kinds('pcie-top','pcie-root'),[2,2,14,14])
    const ids=(row:Step[])=>row.map(s=>s.action.key).sort()
    assert.deepEqual(ids(signals[0]),['wire-14/pull','wire-8/pull'])
    assert.deepEqual(ids(signals[1]),['wire-14/lift','wire-8/lift'])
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
  const first=plan(b,initial,[{key:'wire-7/pull',to:'bench'}],'remove')
  assert.ok(first.ok)
  const plugs=(row:Step[])=>row.some(s=>b.parts.get(s.action.key)?.kind.startsWith('pcie-'))
  assert.deepEqual(waves(b,first.steps).filter(plugs).flat().map(s=>s.action.key),['wire-7/pull'])
  const rest=plan(b,first.result,targets(b,first.result,'remove'),'remove')
  assert.ok(rest.ok)
  const top=waves(b,rest.steps).filter(row=>row.some(s=>b.parts.get(s.action.key)?.kind==='pcie-top'))
  assert.deepEqual(top[0].map(s=>s.from),['daughter-1/mcio17','daughter-1/mcio18'])
  assert.deepEqual(top.map(row=>row.length),[2,13])
})

for(const raid of [false,true]){
  const label=raid?'阵列卡':'直连'
  test(label+' · 两列顶层各有一个已拔端时，先清空可触及的示范槽，不把余件留到盘笼之后',()=>{
    const {b,initial}=machine(raid)
    for(const [a,z] of [[7,17],[8,18],[7,18],[8,17]]){
      const loose=plan(b,initial,[a,z].map(i=>({key:'wire-'+i+'/pull',to:'bench'})),'remove')
      assert.ok(loose.ok)
      const strip=plan(b,loose.result,targets(b,loose.result,'remove'),'remove')
      assert.ok(strip.ok)
      const rows=waves(b,strip.steps)
      const pci=rows.filter(row=>row.some(s=>['pcie-top','pcie-root'].includes(b.parts.get(s.action.key)?.kind??'')))
      assert.deepEqual(pci.map(row=>row.length),[1,2,13,14])
      assert.equal(rows.indexOf(pci[3])-rows.indexOf(pci[0]),3)
      assert.ok(pci[1].every(s=>/^main-1\/mcio[78]$/.test(s.from!)))
    }
  })

  test(label+' · 整装先完成一套 SP5，供电主板端先于装卡，NVLink 先于锁紧螺钉',()=>{
    const {b,initial}=machine(raid)
    const off=plan(b,initial,targets(b,initial,'remove'),'remove')
    assert.ok(off.ok)
    const on=plan(b,off.result,targets(b,off.result,'assemble'),'assemble')
    assert.ok(on.ok)
    const rows=waves(b,on.steps)
    const position=(key:string)=>rows.findIndex(row=>row.some(s=>s.action.key===key))
    const first=position('cpu-1')
    assert.ok(first>=0)
    const processors=[1,2].flatMap(i=>{
      const cpu='cpu-'+i,sink='sink-'+i
      return [cpu,cpu+'/rail',cpu+'/force',cpu+'/bolt',sink,
        ...[1,2,3,4,5,6].map(n=>sink+'/bolt'+n),'wire-'+(36+i)+'/lift']
    })
    assert.deepEqual(rows.slice(first,first+24).map(row=>row.map(s=>s.action.key)),processors.map(k=>[k]))
    assert.equal(position('dimm-1'),first+24)
    const kinds=(...names:string[])=>rows.filter(row=>row.some(s=>names.includes(b.parts.get(s.action.key)?.kind??'')))
    const gpu=kinds('pcie-root','pcie-top','gpu-feed','gpu','bridge','gpu-power')
    assert.deepEqual(gpu.map(row=>row.length),[2,2,14,14,1,1,7,7,1,7,3,9,1,7])
    const bolts=rows.filter(row=>row.some(s=>/^chassis\/rear\d+[AB]$/.test(s.action.to)))
    assert.deepEqual(bolts.map(row=>row.length),[2,14])
    assert.equal(rows.indexOf(bolts[0]),rows.indexOf(gpu[11])+1)
    assert.equal(rows.indexOf(bolts[1])+1,rows.indexOf(gpu[12]))
  })
}
