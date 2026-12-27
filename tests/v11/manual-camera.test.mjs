import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

async function open(t, storage='raid'){
  const browser=await chromium.launch({channel:'chrome'})
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport:{width:1440,height:900},offline:true,reducedMotion:'reduce'})
  page.setDefaultTimeout(9000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  t.after(()=>assert.deepEqual(errors,[]))
  await page.addInitScript(()=>{
    let create
    Object.defineProperty(window,'RackLabVisual',{
      set(factory){create=(...args)=>{
        const stage=factory(...args),draw=stage.render,move=stage.transition
        stage.render=world=>{window.pose=world;draw(world)}
        window.frames=[]
        stage.transition=(a,b,k,t)=>{window.frames.push([k,t]);move(a,b,k,t)}
        return window.stage=stage
      }},
      get(){return create}
    })
  })
  await page.goto(new URL('../../dist/index.html?storage='+storage,import.meta.url).href)
  await page.locator('#scope option[value=gpu]').waitFor({state:'attached'})
  await page.evaluate(()=>{
    const p=RackLabVendor.Fg.prototype,u=p.update
    p.update=function(...args){window.orbit=this;return u.apply(this,args)}
  })
  const button=selector=>page.locator(selector).first().click()
  const choose=async id=>{
    await button('#pick-part')
    await button('#results [data-id="'+id+'"]')
    await page.locator('#work-action[data-part="'+id+'"]').waitFor({state:'visible'})
  }
  const place=id=>button('#placements [data-id="'+id+'"]')
  const action=id=>button('#work-choices [data-action="'+id+'"]')
  const state=()=>page.evaluate(()=>window.pose)
  const view=async mode=>{
    await button('#view')
    await button('#views [data-id="'+mode+'"]')
  }
  const camera=()=>page.evaluate(()=>[...orbit.object.position.toArray(),...orbit.target.toArray()])
  const hit=async id=>{
    const [x,y]=await page.evaluate(key=>{
      const p=stage.targetPoint(key),r=document.querySelector('#scene').getBoundingClientRect()
      if(!p||p.x<0||p.x>r.width||p.y<0||p.y>=r.height)throw Error(key+' 不在视野内')
      return [p.x+r.x,p.y+r.y]
    },id)
    await page.mouse.click(x,y)
    await page.locator('#work-action[data-part="'+id+'"]').waitFor({state:'visible'})
  }
  return {page,choose,action,place,button,state,view,camera,hit}
}

test('自由探索中带电拔卡、装卡都会在接触点提示并退回原位，自动流程仍会隔离供电',async t=>{
  const {page,choose,action,place,state,button}=await open(t)
  const power=async()=>{
    await choose('ac-1/near')
    await action('place|self')
    await place('psu-1/ac')
    await page.waitForFunction(()=>pose['ac-1/near']==='psu-1/ac')
  }
  await button('[data-command=preset][data-id=open]')
  await choose('gpu-1')
  await action('auto|gpu-1=bench')
  await page.waitForFunction(()=>pose['gpu-1']==='bench')
  const insert=async()=>{
    await action('place|self')
    await place('daughter-1/slot1')
  }
  await choose('gpu-1')
  await insert()
  await page.waitForFunction(()=>pose['gpu-1']==='daughter-1/slot1')
  await power()
  await choose('gpu-1')
  const original=await state()
  assert.equal(original.system,'open')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await action('direct|gpu-1=bench')
  const arc=page.locator('#risk-mark.electrical')
  await arc.waitFor({state:'visible'})
  assert.match(await page.locator('#notice').innerText(),/带电插拔显卡/)
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('操作已回退'))
  assert.deepEqual(await state(),original)
  const travel=await page.evaluate(()=>frames.filter(([k])=>k==='gpu-1').map(([,t])=>t))
  assert.ok(Math.max(...travel)>0&&Math.max(...travel)<.5)
  assert.equal(travel.at(-1),0)
  await page.emulateMedia({reducedMotion:'reduce'})
  await action('auto|gpu-1=bench')
  await page.waitForFunction(()=>pose['gpu-1']==='bench')
  assert.equal((await state())['ac-1/near'],'bench')
  await power()
  await choose('gpu-1')
  const loose=await state()
  await insert()
  await arc.waitFor({state:'visible'})
  assert.equal(await page.locator('#confirm[open]').count(),0)
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('操作已回退'))
  assert.deepEqual(await state(),loose)
  await action('recover')
  await page.locator('#confirm[open]').waitFor({state:'visible'})
  await button('#cancel')
  assert.deepEqual(await state(),loose)
  await action('recover')
  await button('#proceed')
  await page.waitForFunction(()=>pose['gpu-1']==='daughter-1/slot1')
  assert.equal((await state())['ac-1/near'],'bench')
})

function equalPose(before,after){
  assert.equal(after.length,before.length)
  assert.ok(before.every((v,i)=>Math.abs(v-after[i])<.001),JSON.stringify({before,after}))
}

test('完整上架时可以单独观看带电风险，镜头、装配和供电全部复原',async t=>{
  const {page,choose,action,camera,state}=await open(t,'direct')
  await choose('gpu-4')
  assert.equal(await page.locator('[data-action="direct|gpu-4=bench"]').count(),0)
  const source=await state(),start=await camera()
  assert.equal(source.system,'closed')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await action('live-contact')
  const mark=page.locator('#risk-mark.electrical')
  await mark.waitFor({state:'visible'})
  const offset=async()=>page.evaluate(()=>{
    const point=stage.contactAnchor('daughter-1/slot4')
    const at=new DOMMatrix(document.querySelector('#risk-mark').style.transform)
    return Math.hypot(at.m41-point.x,at.m42-point.y)
  })
  assert.ok(await offset()<1)
  await page.mouse.move(525,400)
  await page.mouse.down({button:'right'})
  await page.mouse.move(590,430,{steps:3})
  await page.mouse.up({button:'right'})
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  assert.ok(await offset()<1)
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('模拟结束'))
  assert.deepEqual(await state(),source)
  equalPose(start,await camera())
  assert.ok(await page.locator('#work-action[data-part="gpu-4"]').isVisible())
})

test('模拟中 Esc 或重置可安全退出，仍能继续点选实物',async t=>{
  const {page,choose,action,button,state}=await open(t)
  const source=await state()
  await choose('gpu-3')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await action('live-contact')
  await page.waitForFunction(()=>pose['cover-1']==='bench')
  await page.keyboard.press('Escape')
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('已退出模拟'))
  assert.deepEqual(await state(),source)
  await action('live-contact')
  await page.waitForFunction(()=>pose['cover-1']==='bench')
  await button('#reset')
  await page.waitForFunction(()=>pose['cover-1']==='chassis/cover'&&document.querySelector('#work-action').hidden)
  assert.deepEqual(await state(),source)
  await choose('gpu-6')
  await page.locator('[data-action="live-contact"]').waitFor()
})

test('小窗口背面点中电源线的护套根部时选择同一条线的机侧插头',async t=>{
  const {page,view,hit}=await open(t)
  await page.setViewportSize({width:1024,height:768})
  await view('rear')
  for(const n of [1,2,3,4]){
    await hit('ac-'+n+'/near')
    await page.keyboard.press('Escape')
  }
})

test('上架拆下显卡后背板四个电源口都可点，聚焦后仍选中原口',async t=>{
  const {page,choose,action,state,view,hit}=await open(t)
  await choose('gpu-1')
  await action('auto|gpu-1=bench')
  await page.waitForFunction(()=>pose['gpu-1']==='bench')
  assert.equal((await state()).chassis,'rack/extended')
  for(const n of [1,2,3,4]){
    await page.keyboard.press('Escape')
    await view('rear')
    const port='psu-'+n+'/ac'
    await hit(port)
    await page.keyboard.press('f')
    await page.keyboard.press('Escape')
    await hit(port)
  }
})

test('先点 PSU 空口再反选线，机架和工作台均可原位取消、交叉接入并继续点选',async t=>{
  const {page,choose,action,place,button,state,view,camera,hit}=await open(t)
  const esc=()=>page.keyboard.press('Escape')
  const rear=async()=>{await esc();await view('rear')}
  for(const n of [1,4]){
    await choose('ac-'+n+'/near')
    await action('direct|ac-'+n+'/near=bench')
  }
  await rear()
  await hit('psu-4/ac')
  let start=await camera()
  await action('place|self')
  await esc()
  equalPose(start,await camera())
  await action('place|self')
  await place('ac-1/near')
  await page.locator('#work-action[data-part="ac-1/near"]').waitFor()
  assert.equal((await state())['ac-1/near'],'psu-4/ac')
  equalPose(start,await camera())
  await button('[data-command=preset][data-id=bench]')
  await choose('ac-4/far')
  await action('direct|ac-4/far=bench')
  await rear()
  await hit('psu-3/ac')
  start=await camera()
  await action('place|self')
  assert.ok(await page.locator('.cart-options [data-id="ac-4/near"]').isVisible())
  assert.equal(await page.locator('#placements [data-id]').count(),4)
  await esc()
  equalPose(start,await camera())
  await action('place|self')
  await place('ac-1/near')
  await page.locator('#work-action[data-part="ac-1/near"]').waitFor()
  equalPose(start,await camera())
  await esc()
  await hit('psu-4/ac')
  await esc()
  await hit('ac-1/near')
  await page.keyboard.press('f')
  await esc()
  await hit('ac-1/near')
})

test('反选需拆保护盖的显卡，取消额外操作后回到原空槽，换位装入后仍能点中卡身',async t=>{
  const {page,choose,action,place,button,state,view,camera,hit}=await open(t,'direct')
  const esc=()=>page.keyboard.press('Escape')
  await button('[data-command=preset][data-id=gpu]')
  await choose('gpu-1')
  await action('auto|gpu-1/cap1=filled|gpu-1/cap2=filled|gpu-1/cap3=filled')
  await esc()
  await view('top')
  await hit('daughter-1/slot1')
  const before=await state(),start=await camera()
  await action('place|self')
  await place('gpu-1')
  await page.locator('#confirm[open]').waitFor()
  await esc()
  await page.locator('#work-action[data-part="daughter-1/slot1"]').waitFor()
  equalPose(start,await camera())
  assert.deepEqual(await state(),before)
  await choose('gpu-8')
  await action('place|self')
  await place('daughter-1/slot2')
  await page.waitForFunction(()=>pose['gpu-8']==='daughter-1/slot2')
  await esc()
  await hit('gpu-8')
  await page.keyboard.press('f')
  await esc()
  await hit('gpu-8')
})
