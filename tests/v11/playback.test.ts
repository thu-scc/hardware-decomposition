import {strict as assert} from 'node:assert'
import {test} from 'node:test'
import {Player} from '../../src/animation/player.js'
import {Session} from '../../src/core/session.js'
import type {Stage} from '../../src/rendering/index.js'
import {machine} from '../../src/machines/as4125.js'
import {targets} from '../../src/machines/goals.js'

for(const raid of [false,true]){
  test((raid?'阵列卡':'直连')+' · 实际播放按整组取景，2 倍速也等镜头就位，手动操作不抢镜',async t=>{
    const {b,initial}=machine(raid)
    const session=new Session(b,initial)
    let now=0,arrival=0,progress=1,ended=0
    t.mock.method(performance,'now',()=>now)
    Object.assign(globalThis,{
      matchMedia:()=>({matches:false}),
      requestAnimationFrame:(callback:FrameRequestCallback)=>queueMicrotask(()=>callback(now+=50))
    })
    const shots:string[][]=[],moving:string[][]=[],titles:string[]=[],totals=new Set<number>()
    const stage={
      frameAction(keys,options){
        assert.equal(progress,1,'上一组未收尾')
        assert.ok(options?.after,'安装镜头需要就位后的装配来计算实际占用范围')
        shots.push([...keys])
        moving.push([...(options?.moving??[])])
        progress=0
        arrival=now+485
        return 485
      },
      transition(_from,_to,_key,fraction){
        assert.ok(now>arrival,'动作提前开始')
        assert.ok(fraction>progress&&fraction<=1)
        progress=fraction
      },
      endAction(){ended++}
    } satisfies Partial<Stage>
    const player=new Player(stage as Stage,state=>{
      if(!state)return
      assert.equal(state.done,titles.length+1)
      totals.add(state.total)
      titles.push(state.title)
    })
    player.speed=2
    const animate=player.animate(b,true)
    const result=await session.auto(targets(b,session.world,'remove'),'remove',async()=>true,async(...args)=>{
      await animate(...args)
      assert.deepEqual(shots.at(-1),args[5].map(s=>s.action.key))
    })
    player.clear()
    assert.equal(result.status,'complete')
    assert.deepEqual([...totals],[shots.length])
    assert.equal(ended,1)
    assert.equal(progress,1)
    const offRack=shots.findIndex(x=>x.includes('chassis'))
    assert.deepEqual(shots.slice(0,offRack),[
      ['system'],['ac-1/near'],['ac-2/near','ac-3/near','ac-4/near'],
      ['lc-1/near'],['lc-2/near'],['lan-1/near'],['lan-2/near'],['ipmi-1/near'],['dac-1/near']
    ])
    assert.ok(!shots.flat().some(id=>id.endsWith('/far')))
    assert.match(titles[1],/PSU 1/)
    assert.match(titles[2],/3 根交流电源线/)
    const i=shots.findIndex(x=>x.includes('wire-7/pull'))
    assert.ok(i>=0)
    assert.deepEqual(shots.slice(i,i+4).map(x=>x.length),[2,2,14,14])
    for(const [j,part] of ['子板端 2','主板端 2','子板端 14','主板端 14'].entries())assert.ok(titles[i+j].includes(part))
    assert.match(titles[i],/S4/)
    assert.match(titles[i+2],/7 个槽位/)
    // The insertion camera looks at the empty socket but must preserve
    // the actual cable, not fade it out with the neighbouring routes.
    const start=shots.length
    titles.length=0
    const restore=await session.auto(targets(b,session.world,'assemble'),'assemble',async()=>true,async(...args)=>{
      await animate(...args)
      assert.deepEqual(moving.at(-1),args[5].map(s=>s.action.key))
    })
    assert.equal(restore.status,'complete')
    const ac=shots.findIndex((row,j)=>j>=start&&row.includes('psu-1/ac'))
    assert.deepEqual(moving[ac],['ac-1/near'])
    player.clear()
    const count=shots.length
    session.load(initial)
    progress=0
    const manual=await session.direct({key:'system',to:'open'},player.animate(b,false))
    assert.equal(manual.status,'complete')
    assert.equal(progress,1)
    assert.equal(shots.length,count)
  })
}
