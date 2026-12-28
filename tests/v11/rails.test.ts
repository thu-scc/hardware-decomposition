import assert from 'node:assert/strict'
import {test} from 'node:test'
import {execute} from '../../src/core/action.js'
import type {World} from '../../src/core/blueprint.js'
import {plan} from '../../src/core/planner.js'
import {waves} from '../../src/core/waves.js'
import {machine} from '../../src/machines/as4125.js'
import {targets} from '../../src/machines/goals.js'
import {choices} from '../../src/machines/menu.js'
import {menuCommands} from '../../src/machines/placement.js'

for(const raid of [false,true]){
  const {b,initial}=machine(raid),label=raid?'阵列卡':'主板直连'
  const take=(s:World,key:string,to:string)=>{
    const r=execute(b,s,{key,to})
    assert.ok(r.ok,key+' → '+to+' '+r.check.issues.map(i=>i.reason).join(','))
    return b.snapshot(r.world)
  }
  const commands=(s:World,key:string)=>menuCommands(b,s,key,choices(b,s,key,true)).map(c=>c.id)
  const move=(s:World,to:string)=>{
    const p=plan(b,s,[{key:'chassis',to}],'remove')
    assert.ok(p.ok,!p.ok?p.reason:'')
    return b.snapshot(p.result)
  }
  test(label+' · 双杆解锁与升降台承托分开，检修止挡允许原路返回',()=>{
    assert.ok(!execute(b,initial,{key:'chassis',to:'rack/extended'}).ok)
    const at=move(initial,'rack/extended')
    assert.equal(at['outer-1/middle'],'open')
    assert.equal(at['chassis/release'],'closed')
    assert.ok(!execute(b,at,{key:'chassis',to:'rack/middle'}).ok)
    const held=take(at,'chassis/release','open')
    assert.ok(commands(held,'chassis/release').includes('direct|chassis=rack/middle'))
    const back=take(held,'chassis','rack/middle')
    assert.equal(back['chassis/release'],'closed')
    assert.deepEqual(take(back,'chassis','rack/seated'),initial)
    const entry=move(at,'rack/entry')
    assert.equal(entry['chassis/support'],'open')
    assert.equal(entry['chassis/release'],'closed')
    for(const id of ['ac-1/near','system'])assert.ok(!execute(b,entry,{key:id,to:initial[id]}).ok)
    const returned=take(entry,'chassis','rack/extended')
    assert.equal(returned['chassis/support'],'open')
    assert.ok(!execute(b,returned,{key:'chassis',to:'rack/entry'}).ok)
    const low=take(returned,'chassis/support','closed')
    assert.ok(!execute(b,take(low,'chassis/release','open'),{key:'chassis',to:'rack/entry'}).ok)
    const patched=take(entry,'lan-1/near',initial['lan-1/near'])
    assert.ok(!execute(b,patched,{key:'chassis',to:'rack/aligned'}).ok)
    const aligned=move(patched,'rack/aligned')
    assert.equal(aligned['lan-1/near'],'bench')
    assert.equal(aligned['lan-1/far'],initial['lan-1/far'])
    assert.deepEqual(take(aligned,'chassis','rack/entry'),entry)
    for(const k of ['outer-1/lock','outer-2/rear','inner-1/slide'])
      assert.ok(!execute(b,aligned,{key:k,to:'open'}).ok)
  })
  test(label+' · 两侧独立解锁收中轨，先摘后钩再缩轨，前钩退出后才可抽出',()=>{
    const desk=move(initial,'bench')
    for(const i of [1,2]){
      const id='outer-'+i,inner='inner-'+i
      let s=desk
      const check=(op:string,to:string)=>{
        assert.ok(commands(s,id).includes('direct|'+id+op+'='+to),id+op)
        s=take(s,id+op,to)
      }
      assert.ok(!execute(b,s,{key:id+'/middle',to:'closed'}).ok)
      assert.ok(!execute(b,s,{key:id+'/front',to:'open'}).ok)
      check('/lock','open')
      check('/middle','closed')
      assert.equal(s[id+'/lock'],'closed')
      assert.ok(!execute(b,s,{key:id+'/reach',to:'open'}).ok)
      check('/rear','open')
      check('/reach','open')
      assert.ok(!execute(b,s,{key:id,to:'bench'}).ok)
      check('/front','open')
      check('','bench')
      assert.equal(s['outer-'+(3-i)+'/middle'],'open')
      assert.ok(commands(s,id+'/front').includes('place|self'))
      assert.ok(commands(s,id+'/front').includes('direct|'+id+'/front=closed'))
      assert.ok(!execute(b,s,{key:id+'/front',to:'closed'}).ok)
      s=take(s,id,initial[id])
      assert.ok(!execute(b,s,{key:id+'/rear',to:'closed'}).ok)
      check('/front','closed')
      check('/reach','closed')
      check('/rear','closed')
      check('/middle','open')
      assert.deepEqual(s,desk)
      s=take(s,inner+'/bolt1','bench')
      assert.ok(!execute(b,s,{key:inner+'/slide',to:'open'}).ok)
      s=take(s,inner+'/bolt2','bench')
      assert.ok(!execute(b,s,{key:inner,to:'bench'}).ok)
      s=take(s,inner+'/slide','open')
      assert.ok(!execute(b,s,{key:inner+'/bolt1',to:initial[inner+'/bolt1']}).ok)
      assert.equal(take(s,inner,'bench')[inner],'bench')
    }
  })
  test(label+' · 上下架训练每一组都可从当前状态接管并重新装回，不动机柜端',()=>{
    let s=initial
    for(const mode of ['remove','assemble'] as const){
      const p=plan(b,s,targets(b,s,mode,mode==='remove'?'rails':'all'),mode)
      assert.ok(p.ok,!p.ok?p.reason:'')
      for(const group of waves(b,p.steps)){
        for(const {action:{key,to}} of group){
          assert.ok(!key.endsWith('/far'))
          assert.ok(commands(s,key).some(x=>x==='direct|'+key+'='+to||x==='place|self'),key)
          s=take(s,key,to)
        }
        const back=plan(b,s,targets(b,s,'assemble'),'assemble')
        assert.ok(back.ok,!back.ok?back.reason:'')
        assert.deepEqual(b.snapshot(back.result),initial)
      }
      assert.deepEqual(s,p.result)
    }
    assert.deepEqual(s,initial)
  })
}
