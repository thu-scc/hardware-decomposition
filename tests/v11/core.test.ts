import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {Blueprint} from '../../src/core/blueprint.js'
import {actions,execute} from '../../src/core/action.js'
import {plan} from '../../src/core/planner.js'
import {Session} from '../../src/core/session.js'

function pair(){
  const b=new Blueprint()
  for(const n of ['a','b']){
    b.slot(n,'槽 '+n,'module')
    b.part('mod-'+n,'模块 '+n,'module',n)
  }
  b.toggle('lock','mod-a','解锁','锁定')
  b.guard('mod-a',c=>c.need('lock','open','先解锁'))
  const session=new Session(b,b.start())
  return {b,session}
}
test('双向命中同一个孔，阻挡不改变事实；禁止复用同一插座',async()=>{
  const {b,session:x}=pair(),s=x.world
  assert.equal((await x.direct({key:'mod-a',to:'bench'})).status,'blocked')
  assert.equal(x.world,s)
  assert.throws(()=>x.load({...s,'mod-b':'a'}),/重复占用/)
  assert.throws(()=>x.load({...s,'mod-b':'xx'}),/非法位置/)
  assert.equal((await x.direct({key:'mod-b',to:'bench'})).status,'complete')
  assert.deepEqual(actions(b,x.world,'b'),actions(b,x.world,'mod-b'))
})
test('Q46 只按开始时的事实预告，关闭弹窗零提交，确认后才开始',async()=>{
  const {session:x}=pair(),s=x.world
  const goal=[{key:'mod-b',to:'a'}]
  const seen:string[]=[]
  const answer=await x.auto(goal,'assemble',async rows=>{
    assert.equal(x.world,s)
    assert.deepEqual([...rows].sort(),['模块 b · 槽 b','解锁','模块 a · 槽 a'].sort())
    return false
  },async()=>assert.fail('取消后不应播放'))
  assert.equal(answer.status,'cancelled')
  assert.equal(x.world,s)
  assert.equal((await x.auto(goal,'assemble',async()=>true,async(_,__,step)=>{seen.push(step.label)})).status,'complete')
  assert.equal(x.world['mod-b'],'a');assert.equal(x.world['mod-a'],'bench')
  assert.equal(seen.length,4)
})
test('Q46 等待确认时世界变动，旧确认不能执行',async()=>{
  const {session:x}=pair()
  const answer=await x.auto([{key:'mod-b',to:'a'}],'assemble',async()=>{
    await x.direct({key:'lock',to:'open'})
    return true
  })
  assert.equal(answer.status,'stale')
  assert.equal(x.world['mod-b'],'b')
})
test('准备装回已经拆空的插座不弹窗；重复目标无副作用',async()=>{
  const {session:x}=pair()
  await x.direct({key:'mod-b',to:'bench'})
  const goal=[{key:'mod-b',to:'b'}]
  for(let n=0;n<2;n++)assert.equal((await x.auto(goal,'assemble',async()=>assert.fail())).status,'complete')
})
test('直接与计划使用同一入口，接管只提交当前动作',async()=>{
  const {b,session:x}=pair()
  const goal=[{key:'mod-a',to:'bench'}]
  const result=plan(b,x.world,goal,'remove')
  assert.ok(result.ok);assert.equal(result.steps.length,2)
  assert.deepEqual(result.steps[1].needs,[0])
  let current=x.world
  for(const step of result.steps){
    const r=execute(b,current,step.action)
    assert.ok(r.ok);current=r.world
  }
  assert.deepEqual(current,result.result)
  const stopped=await x.auto(goal,'remove',async()=>assert.fail(),async()=>x.takeover())
  assert.equal(stopped.status,'interrupted')
  assert.equal(x.world.lock,'open');assert.equal(x.world['mod-a'],'a')
})
test('完整计划无解时不能提交前缀，循环依赖给出冲突',async()=>{
  const {b,session:x}=pair(),s=x.world
  b.guard('lock',c=>c.need('mod-a','bench','先取下模块'))
  const answer=await x.auto([{key:'mod-b',to:'bench'},{key:'mod-a',to:'bench'}],'remove',async()=>assert.fail())
  assert.equal(answer.status,'blocked')
  assert.equal(x.world,s)
})
