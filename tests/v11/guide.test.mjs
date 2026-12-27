import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

test('螺丝刀跟随螺帽旋转，徒手动作保留引导，箭头不遮挡拾取',async t=>{
  const browser=await chromium.launch({channel:'chrome'})
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport:{width:1336,height:860},offline:true,reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.addInitScript(()=>{
    let create
    Object.defineProperty(window,'RackLabVisual',{
      set(factory){create=(...args)=>{
        const stage=factory(...args),draw=stage.render
        stage.render=world=>{window.world=world;draw(world)}
        return window.stage=stage
      }},
      get(){return create}
    })
  })
  await page.goto(new URL('../../dist/index.html?storage=raid',import.meta.url).href)
  await page.locator('[data-command=preset][data-id=bench]').click()
  const result=await page.evaluate(async()=>{
    const {stage,world}=window,key='cover-1/bolt1',loose={...world,[key]:'bench'}
    const canvas=document.querySelector('#scene')
    const proto=RackLabVendor.Jc.prototype,update=proto.updateMatrixWorld
    let scene
    proto.updateMatrixWorld=function(...args){
      if(this.children.length>1)scene=this
      return update.apply(this,args)
    }
    const sample=async (from,to,key,t)=>{
      const drawn=new Promise(resolve=>canvas.addEventListener('racklab-view',resolve,{once:true}))
      stage.transition(from,to,key,t)
      await drawn
      return [...document.querySelectorAll('.motion-guide > g')].map(g=>{
        const path=g.querySelector('path'),matrix=g.getScreenCTM()
        const p=path.getPointAtLength(8).matrixTransform(matrix)
        return {id:g.dataset.part,turn:g.dataset.turn,flow:g.dataset.flow,x:matrix.e,y:matrix.f,dy:matrix.b,
          orientation:Math.sign(matrix.a*matrix.d-matrix.b*matrix.c),
          passthrough:document.elementFromPoint(p.x,p.y)===canvas}
      })
    }
    stage.focus(key)
    const [manual]=await sample(world,loose,key,.32)
    const drivers=()=>scene.children.filter(n=>n.visible&&n.name.startsWith('Driver /'))
    const active=()=>drivers().map(n=>n.userData.fastener)
    const unscrew=active(),rotation=drivers()[0]?.quaternion.clone()
    const [later]=await sample(world,loose,key,.52)
    const turned=rotation?.angleTo(drivers()[0].quaternion)
    await sample(world,loose,key,.82)
    const travelling=active()
    const done=await sample(world,loose,key,1)
    const slot=world[key]
    stage.frameAction([slot],{instant:true,moving:[key],destination:slot,after:world})
    const [mount]=await sample(loose,world,key,.56)
    const install=active()
    stage.endAction()
    const cleared=!document.querySelector('.motion-guide')&&!drivers().length
    stage.render(world)
    const keys=Array.from({length:10},(_,i)=>'main-1/bolt'+(i+1))
    const batch={...world,...Object.fromEntries(keys.map(k=>[k,'bench']))}
    stage.frameAction(keys,{instant:true,moving:keys,destination:'bench',after:batch})
    const group=await sample(world,batch,keys[0],.36)
    const parallel=active().sort()
    stage.endAction()
    stage.render(world)
    const lid={...world,'cover-1':'bench'}
    stage.frameAction(['cover-1'],{instant:true,destination:'bench',after:lid})
    const [lift]=await sample(world,lid,'cover-1',.33)
    const byHand=active()
    stage.render(lid)
    const reset=!document.querySelector('.motion-guide')
    stage.endAction()
    const atStop={...world,chassis:'rack/extended','chassis/support':'open'}
    const release='chassis/release',pressed={...atStop,[release]:'open'}
    stage.render(atStop)
    stage.frameAction([release],{instant:true,destination:'open',after:pressed})
    const paddles=await sample(atStop,pressed,release,.5)
    return {unscrew,turned,travelling,install,parallel,byHand,manual,later,done,mount,cleared,group,lift,reset,paddles}
  })
  const {manual,later,done,mount,cleared,group,lift,reset}=result
  assert.deepEqual(result.unscrew,['cover-1/bolt1'])
  assert.ok(result.turned>.01,'工具应随螺帽转动')
  assert.deepEqual(result.travelling,[],'收纳螺钉前应退出螺丝刀')
  assert.deepEqual(result.install,result.unscrew)
  assert.deepEqual(result.parallel,Array.from({length:10},(_,i)=>'main-1/bolt'+(i+1)).sort())
  assert.deepEqual(result.byHand,[])
  assert.equal(manual.id,'cover-1/bolt1')
  assert.equal(manual.turn,'ccw')
  assert.equal(mount.turn,'cw')
  assert.equal(manual.orientation,-mount.orientation)
  assert.ok(manual.passthrough&&mount.passthrough)
  assert.ok(Math.hypot(manual.x-later.x,manual.y-later.y)>.5)
  assert.deepEqual(done,[])
  assert.ok(cleared&&reset)
  assert.ok(group.length>=2&&group.length<=4)
  for(const [i,mark] of group.entries())for(const other of group.slice(i+1))
    assert.ok(Math.hypot(mark.x-other.x,mark.y-other.y)>70)
  assert.equal(lift.id,'cover-1')
  assert.equal(lift.flow,'out')
  assert.equal(lift.turn,undefined)
  assert.equal(result.paddles.length,1,'侧面特写不应将对面的释放杆标记投在空白机壳上')
  assert.ok(result.paddles[0].dy>.8,'压下释放杆应向下指引')
  assert.deepEqual(errors,[])
})

test('训练手动操作和演示都显示动作指引，接管后不留标记',async t=>{
  const browser=await chromium.launch({channel:'chrome'})
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport:{width:1280,height:768},offline:true,reducedMotion:'no-preference'})
  page.setDefaultTimeout(12000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(new URL('../../dist/index.html?storage=direct',import.meta.url).href)
  await page.locator('#train').click()
  await page.locator('[data-command=task][data-id=u2]').click()
  await page.locator('#pick-part').click()
  await page.locator('#results [data-id=drive-2]').click()
  await page.evaluate(()=>{
    window.seen=new Set()
    document.querySelector('#scene').addEventListener('racklab-view',()=>{
      const mark=document.querySelector('.motion-guide > g')
      if(mark)seen.add(mark.dataset.part)
    })
  })
  await page.locator('#work-choices [data-action="direct|drive-2/handle=open"]').click()
  await page.waitForFunction(()=>seen.has('drive-2/handle'))
  await page.locator('#notice[data-kind=suggestion]').waitFor()
  await page.evaluate(()=>seen.clear())
  await page.locator('#demo').click()
  await page.waitForFunction(()=>seen.size>0)
  await page.locator('#takeover').click()
  await page.locator('#playback').waitFor({state:'hidden'})
  assert.equal(await page.locator('.motion-guide').count(),0)
  assert.deepEqual(errors,[])
})

async function checkRailGuides(t,viewport,part,actions){
  const browser=await chromium.launch({channel:'chrome'})
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport,offline:true,reducedMotion:'no-preference'})
  page.setDefaultTimeout(15000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(new URL('../../dist/index.html?storage=raid',import.meta.url).href)
  await page.locator('[data-command=preset][data-id=bench]').click()
  await page.locator('#pick-part').click()
  await page.locator('#results [data-id="'+part+'"]').click()
  await page.evaluate(()=>{
    window.frames=[]
    document.querySelector('#scene').addEventListener('racklab-view',()=>{
      const guide=document.querySelector('.motion-guide')
      if(!guide)return
      const box=guide.getBoundingClientRect()
      frames.push([...guide.children].some(mark=>{
        const bounds=mark.getBoundingClientRect()
        return bounds.left>=box.left&&bounds.right<=box.right&&bounds.top>=box.top&&bounds.bottom<=box.bottom
      }))
    })
  })
  for(const action of actions){
    await page.evaluate(()=>{frames.length=0})
    await page.locator('#work-choices [data-action="direct|'+action+'"]').click()
    // The menu closes after a rail moves to storage outside this view.
    await page.waitForFunction(()=>frames.length>0&&!document.querySelector('.motion-guide'))
    const samples=await page.evaluate(()=>frames.slice())
    assert.ok(samples.every(Boolean),action+' 指引移出了视野')
  }
  assert.deepEqual(errors,[])
}

test('从工作台连续手动上架、拉出和承托，各段引导都在画面中',async t=>{
  await checkRailGuides(t,{width:1420,height:840},'chassis',[
    'chassis=rack/aligned','chassis=rack/entry','chassis=rack/extended','chassis/release=open',
    'chassis=rack/middle','chassis=rack/seated','chassis=rack/middle','chassis=rack/extended',
    'chassis/support=open','chassis/release=open'
  ])
})

for(const rail of ['inner-1','inner-2']){
  test(rail+' · 从挂钩滑槽特写连续拆内轨，镜头能找到画外的螺钉和轨身',async t=>{
    await checkRailGuides(t,{width:1280,height:768},rail+'/slide',[
      rail+'/bolt1=bench',rail+'/bolt2=bench',rail+'/slide=open',rail+'=bench'
    ])
  })
}
