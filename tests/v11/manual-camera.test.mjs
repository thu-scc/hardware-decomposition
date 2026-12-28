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

test('斜视和俯视时，WASD 和 EQ 沿镜头的三条正交轴移动',async t=>{
  const {page,view,camera}=await open(t)
  for(const mode of ['table','top']){
    await view(mode)
    for(const [key,axis] of Object.entries({w:[0,0,-1],s:[0,0,1],a:[-1,0,0],d:[1,0,0],e:[0,1,0],q:[0,-1,0]})){
      const start=(await camera()).slice(0,3)
      const expected=await page.evaluate(v=>new RackLabVendor.I(...v).applyQuaternion(orbit.object.quaternion).toArray(),axis)
      await page.keyboard.down(key)
      await page.waitForFunction(p=>orbit.object.position.distanceTo(new RackLabVendor.I(...p))>.01,start)
      await page.keyboard.up(key)
      const end=await camera()
      const delta=start.map((v,i)=>end[i]-v)
      const cosine=delta.reduce((sum,v,i)=>sum+v*expected[i],0)/Math.hypot(...delta)
      assert.ok(cosine>.99999,mode+' '+key+' 与相机轴不一致 '+cosine)
    }
  }
})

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
  await page.setViewportSize({width:1024,height:604})
  await insert()
  await arc.waitFor({state:'visible'})
  assert.equal(await page.locator('#confirm[open]').count(),0)
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('操作已回退'))
  assert.deepEqual(await state(),loose)
  await page.waitForFunction(()=>document.getElementById('work-action').getBoundingClientRect().bottom <=
    document.getElementById('notice').getBoundingClientRect().top)
  // A cancelled placement must keep the safe recovery action. A real
  // press spans several frames and must not move the button on down.
  await action('place|self')
  await page.keyboard.press('Escape')
  await page.locator('#work-choices [data-action="recover"]').click({delay:125})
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

test('带线试拔 PSU 走完整个抽出行程，回退后仍可安全拆下同一只电源',async t=>{
  const {page,choose,action,state}=await open(t,'direct')
  await choose('psu-4')
  const start=await state()
  await page.emulateMedia({reducedMotion:'no-preference'})
  await action('direct|psu-4=bench')
  const mark=page.locator('#risk-mark:not(.electrical)')
  await mark.waitFor({state:'visible'})
  assert.match(await mark.innerText(),/4 路供电 → 3 路/)
  assert.match(await page.locator('#notice').innerText(),/仍接通市电/)
  assert.ok(await page.evaluate(()=>frames.some(([id,t])=>id==='psu-4'&&t===.5)))
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('操作已回退'))
  assert.deepEqual(await state(),start)
  await page.emulateMedia({reducedMotion:'reduce'})
  await action('auto|psu-4=bench')
  await page.waitForFunction(()=>pose['psu-4']==='bench')
  assert.deepEqual(await state(),{...start,'psu-4':'bench','ac-4/near':'bench'})
})

test('通过空电源仓直接点内存，带电试拔回退后保留原视角和已拆开的电源仓',async t=>{
  const {page,choose,action,state,camera}=await open(t)
  await page.setViewportSize({width:1280,height:720})
  await choose('psu-1')
  await action('direct|ac-1/near=bench')
  await action('direct|psu-1=bench')
  await page.waitForFunction(()=>pose['psu-1']==='bench')
  await page.keyboard.press('Escape')
  const start=await state()
  assert.equal(start.system,'closed')
  assert.notEqual(start['cover-1'],'bench')
  await page.mouse.click(450,340)
  await page.locator('#work-action[data-part="dimm-18"]').waitFor({state:'visible'})
  const eye=await camera()
  await action('direct|dimm-18=bench')
  await page.locator('#risk-mark.electrical').waitFor({state:'visible'})
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('操作已回退'))
  assert.match(await page.locator('#notice').innerText(),/带电插拔内存.*上盖.*卡扣/)
  assert.deepEqual(await state(),start)
  equalPose(eye,await camera())
  await page.locator('#work-choices [data-action="auto|dimm-18=bench"]').waitFor({state:'visible'})
})

test('已拆到桌上的子板以真实 PCIe 槽提示试装失败，视野不跳回空机箱',async t=>{
  const {page,button,choose,action,place,state}=await open(t)
  await button('[data-command=preset][data-id=full]')
  const start=await state()
  await choose('gpu-1')
  await action('place|self')
  await place('daughter-1/slot1')
  const mark=page.locator('#risk-mark')
  await mark.waitFor({state:'visible'})
  const offset=await mark.evaluate(el=>{
    const p=stage.targetPoint('daughter-1/slot1'),m=new DOMMatrix(el.style.transform)
    return Math.hypot(p.x-m.m41,p.y-m.m42)
  })
  assert.ok(offset<2)
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('操作已回退'))
  assert.deepEqual(await state(),start)
})

test('完整上架时允许直接试拔带电显卡，镜头、装配和供电全部复原',async t=>{
  const {page,choose,action,camera,state}=await open(t,'direct')
  await choose('gpu-4')
  assert.equal(await page.locator('[data-action="direct|gpu-4=bench"]').count(),1)
  const source=await state(),start=await camera()
  assert.equal(source.system,'closed')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await action('direct|gpu-4=bench')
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
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('操作已回退'))
  assert.deepEqual(await state(),source)
  equalPose(start,await camera())
  assert.ok(await page.locator('#work-action[data-part="gpu-4"]').isVisible())
})

test('模拟中 Esc 或重置可安全退出，仍能继续点选实物',async t=>{
  const {page,choose,action,button,state}=await open(t)
  const source=await state()
  await choose('gpu-3')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await action('direct|gpu-3=bench')
  await page.locator('#risk-mark').waitFor({state:'visible'})
  await page.keyboard.press('Escape')
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('已退出模拟'))
  assert.deepEqual(await state(),source)
  await action('direct|gpu-3=bench')
  await page.locator('#risk-mark').waitFor({state:'visible'})
  await button('#reset')
  await page.waitForFunction(()=>pose['cover-1']==='chassis/cover'&&document.querySelector('#work-action').hidden)
  assert.deepEqual(await state(),source)
  await choose('gpu-6')
  await page.locator('[data-action="direct|gpu-6=bench"]').waitFor()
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
  await page.setViewportSize({width:1024,height:720})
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
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('操作已回退'))
  assert.deepEqual(await state(),before)
  await action('recover')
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

test('最后一路交流输入接在换位的 PSU 上，误拔回退的电弧落在真实空口',async t=>{
  const {page,choose,action,place,state,camera}=await open(t)
  const remove=async i=>{
    const key='ac-'+i+'/near'
    await choose(key)
    await action('direct|'+key+'=bench')
    await page.waitForFunction(k=>pose[k]==='bench',key)
  }
  await remove(4)
  await remove(1)
  await choose('ac-1/near')
  await action('place|self')
  await place('psu-4/ac')
  await remove(2)
  await remove(3)
  await choose('ac-1/near')
  const original=await state()
  assert.equal(original['ac-1/near'],'psu-4/ac')
  await action('direct|ac-1/near=bench')
  const arc=page.locator('#risk-mark.electrical')
  await arc.waitFor({state:'visible'})
  const point=await arc.evaluate(el=>{
    const m=new DOMMatrix(el.style.transform)
    return [m.m41,m.m42]
  })
  const pose=await camera()
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('操作已回退'))
  assert.deepEqual(await state(),original)
  await action('auto|ac-1/near=bench')
  await page.waitForFunction(()=>window.pose['ac-1/near']==='bench')
  equalPose(pose,await camera())
  const empty=await page.evaluate(()=>stage.targetPoint('psu-4/ac'))
  assert.ok(Math.hypot(empty.x-point[0],empty.y-point[1])<1)
})

test('1024×720 从换槽显卡反选一根桌上线和三根机内线，四个中心都不被工具栏挡住',async t=>{
  const {page,button,choose,action,place,camera,state}=await open(t,'direct')
  await page.setViewportSize({width:1024,height:720})
  await button('[data-command=preset][data-id=gpu]')
  await choose('gpu-8')
  await action('place|self')
  await place('daughter-1/slot1')
  await choose('wire-21')
  await action('auto|wire-21/lift=bench|wire-21/liftB=bench')
  await choose('wire-23/pull')
  await action('place|self')
  await place('gpu-8/power')
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('操作已回退'))
  const start=await camera(),world=await state()
  await action('place|self')
  await page.waitForFunction(()=>document.querySelectorAll('.mount-point:not([hidden])').length===4)
  const points=await page.locator('.mount-point').evaluateAll(nodes=>nodes.map(el=>{
    const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
    return {id:el.dataset.id,clear:[[0,0],[9,0],[-9,0],[0,9],[0,-9]].every(([dx,dy])=>
      document.elementFromPoint(x+dx,y+dy)?.closest('button')===el)}
  }))
  assert.ok(points.every(p=>p.clear),JSON.stringify(points))
  await page.keyboard.press('Escape')
  equalPose(start,await camera())
  assert.deepEqual(await state(),world)
})

test('定位后左侧实点 OCP 防脱螺钉、背板供电端、内存卡扣与两侧散热器紧固件',async t=>{
  const {page,button,choose,hit}=await open(t)
  await button('[data-command=preset][data-id=open]')
  for(const key of ['ocp-1/bolt','wire-39/pull','dimm-2/front','dimm-21/front','sink-1/bolt5','sink-2/bolt5']){
    await choose(key)
    await page.keyboard.press('Escape')
    await hit(key)
  }
})

test('托高子板后，底面插头松脱与重新定位时仍能点中接头，空座也可回插',async t=>{
  const {page,button,choose,hit,action,place}=await open(t)
  await button('[data-command=preset][data-id=open]')
  await choose('daughter-1/prelift')
  await action('auto|daughter-1/prelift=open')
  if(await page.locator('#confirm').isVisible())await button('#proceed')
  await page.waitForFunction(()=>pose['daughter-1/prelift']==='open')
  for(const n of [20,9,10]){
    const key='wire-'+n+'/pull'
    await choose(key)
    await page.keyboard.press('Escape')
    await hit(key)
    await action('direct|'+key+'=bench')
    await page.waitForFunction(k=>pose[k]==='bench',key)
    await page.keyboard.press('Escape')
    await hit(key)
    await page.keyboard.press('f')
    await page.keyboard.press('Escape')
    await hit(key)
  }
  for(const n of [10,9,20]){
    const key='wire-'+n+'/pull',slot='daughter-1/mcio'+n
    await choose(key)
    await action('place|self')
    await place(slot)
    await page.waitForFunction(([k,to])=>pose[k]===to,[key,slot])
    await page.keyboard.press('Escape')
    await hit(key)
  }
})

test('盘架、拉手、盘体、挡板和侧轨定位各自命中，不穿过通风孔或选到相邻部件',async t=>{
  const {page,button,choose,hit,action}=await open(t,'direct')
  await page.setViewportSize({width:1280,height:768})
  async function locate(id){
    await choose(id)
    await page.keyboard.press('Escape')
    await hit(id)
  }
  for(const id of ['inner-1','inner-2','outer-1/lock','outer-2/middle','chassis/release',
    'ssd-1','drive-1/left','drive-1/right','drive-21/bolt4','filler-5','drive-1/handle','drive-1'])await locate(id)
  await action('direct|drive-1/handle=open')
  await locate('drive-1')
  await action('direct|drive-1=bench')
  await locate('drive-1')
  await locate('ssd-1')
  await button('[data-command=preset][data-id=open]')
  for(const id of ['blank-1','blank-2','blank-3','blank-4'])await locate(id)
})

test('OCP 带纤到桌上可实点接头和笼中模块，跨位置选 LC 不把机内接口投在机柜上',async t=>{
  const {page,button,choose,action,hit,place,state}=await open(t,'direct')
  await page.setViewportSize({width:1024,height:720})
  async function locate(id){
    await choose(id)
    await page.keyboard.press('Escape')
    await hit(id)
  }
  await choose('ocp-1')
  await action('auto|ocp-1=bench')
  await page.waitForFunction(()=>pose['ocp-1']==='bench')
  for(const id of ['lc-2/near','sfp-2','sfp-1','lc-1/near'])await locate(id)
  await action('direct|lc-1/near=bench')
  await page.keyboard.press('Escape')
  await hit('sfp-1/lc')
  await locate('sfp-1')
  await button('[data-command=preset][data-id=rack]')
  for(const n of [1,2]){
    await choose('lc-'+n+'/near')
    await action('direct|lc-'+n+'/near=bench')
    await locate('sfp-'+n)
  }
  await choose('sfp-1')
  await action('direct|sfp-1/bail=open')
  await action('direct|sfp-1=bench')
  await choose('sfp-1')
  await action('direct|sfp-1/bail=closed')
  await choose('lc-1/near')
  await action('place|self')
  assert.ok(await page.locator('.mount-point[data-id="sfp-2/lc"]').isVisible())
  assert.match(await page.locator('.cart-options [data-id="sfp-1/lc"]').innerText(),/工作台/)
  await place('sfp-1/lc')
  assert.equal((await state())['lc-1/near'],'sfp-1/lc')
  await locate('lc-1/near')
})

test('减少动态效果时，误装挡板的告警仍指向所选后窗，并保留桌上的挡板',async t=>{
  const {page,button,choose,action,place,state}=await open(t)
  await page.setViewportSize({width:1180,height:750})
  await button('[data-command=preset][data-id=gpu]')
  await choose('ac-1/near')
  await action('place|self')
  await place('psu-1/ac')
  await page.waitForFunction(()=>pose['ac-1/near']==='psu-1/ac')
  const before=await state()
  for(const slot of ['daughter-1/slot1','daughter-1/slot1B']){
    await choose('blank-5')
    await action('place|self')
    await place(slot)
    await page.locator('#risk-mark').waitFor({state:'visible'})
    const delta=await page.evaluate(slot=>{
      const p=stage.contactAnchor(slot,'blank-5')
      const at=new DOMMatrix(document.querySelector('#risk-mark').style.transform)
      return Math.hypot(at.m41-p.x,at.m42-p.y)
    },slot)
    assert.ok(delta<1)
    await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('操作已回退'))
    assert.deepEqual(await state(),before)
  }
})

test('交换机与 PDU 松端避开邻线，空口聚焦、换线和分支回点均命中实物',async t=>{
  const {page,button,choose,action,place,hit,state}=await open(t,'direct')
  await page.setViewportSize({width:1280,height:800})
  const esc=()=>page.keyboard.press('Escape')
  const locate=async id=>{await choose(id);await esc();await hit(id)}
  for(const [kind,n,m,slot] of [['lc',1,2,'switch/lc-2'],['lan',2,1,'switch/lan-1'],['ac',1,4,'pdu/ac4']]){
    await button('[data-command=preset][data-id=rack]')
    const a=kind+'-'+n+'/far',b=kind+'-'+m+'/far'
    await choose(b)
    await action('direct|'+b+'=bench')
    await esc()
    await hit(slot)
    await page.keyboard.press('f')
    await esc()
    await hit(slot)
    await locate(b)
    await choose(a)
    await action('direct|'+a+'=bench')
    await choose(a)
    await action('place|self')
    await place(slot)
    await page.waitForFunction(([id,s])=>pose[id]===s,[a,slot])
    assert.equal((await state())[b],'bench')
    await locate(b)
    await locate(a)
  }
  await button('[data-command=preset][data-id=gpu]')
  for(const id of ['wire-21/lift','wire-21/liftB','wire-28/lift','wire-28/liftB'])await locate(id)
  for(const id of ['wire-21/lift','wire-28/liftB']){
    await choose(id)
    await action('direct|'+id+'=bench')
    await locate(id)
  }
  await button('[data-command=preset][data-id=rack]')
  await choose('dac-1/far')
  await action('direct|dac-1/far=bench')
  await esc()
  await hit('switch/dac-1')
  await page.keyboard.press('f')
  await esc()
  await hit('switch/dac-1')
  await action('direct|dac-1/far=switch/dac-1')
  await page.waitForFunction(()=>pose['dac-1/far']==='switch/dac-1')
})

test('分处机柜与工作台的 PSU 分开选位，取消后仍能选择真正的机侧入口',async t=>{
  const {page,choose,action,hit,view,place,state,camera}=await open(t)
  await page.setViewportSize({width:1280,height:720})
  const esc=()=>page.keyboard.press('Escape')
  for(const id of ['ac-1/near','ac-4/near','psu-1']){
    await choose(id)
    await action('direct|'+id+'=bench')
    await page.waitForFunction(k=>pose[k]==='bench',id)
  }
  await esc()
  await view('rear')
  await hit('ac-1/near')
  const before=await state(),eye=await camera()
  await action('place|self')
  const loose=page.locator('.cart-options [data-id="psu-1/ac"]')
  assert.equal(await loose.innerText(),'工作台 · PSU 1 输入')
  assert.deepEqual(await page.locator('.mount-point:visible').evaluateAll(list=>list.map(b=>b.dataset.id)),['psu-4/ac'])
  await esc()
  equalPose(eye,await camera())
  assert.deepEqual(await state(),before)
  await action('place|self')
  await place('psu-4/ac')
  await page.waitForFunction(()=>pose['ac-1/near']==='psu-4/ac')
  assert.equal((await state())['psu-1'],'bench')
  await esc()
  await view('rear')
  for(const id of ['ac-1/near','ac-2/near','ac-3/near']){
    await hit(id)
    await esc()
  }
})

test('拉出检修后在背面左右转动仍能操作四个 PSU，选线再取消连同视角一起复原',async t=>{
  const {page,choose,action,view,hit,camera}=await open(t,'direct')
  await page.setViewportSize({width:1024,height:720})
  const esc=()=>page.keyboard.press('Escape')
  await choose('gpu-1')
  await action('auto|gpu-1=bench')
  await page.waitForFunction(()=>pose['gpu-1']==='bench'&&pose.chassis==='rack/extended')
  await esc()
  const lens=()=>page.evaluate(()=>orbit.object.fov)
  const normal=await lens()
  for(const dx of [-45,45]){
    await view('rear')
    await page.mouse.move(430,380)
    await page.mouse.down()
    await page.mouse.move(430+dx,388,{steps:7})
    await page.mouse.up()
    for(const n of [1,2,3,4]){
      await hit('psu-'+n+'/ac')
      await esc()
    }
  }
  await view('rear')
  await hit('psu-3/ac')
  const start=await camera(),fov=await lens()
  await action('place|self')
  await esc()
  equalPose(start,await camera())
  assert.equal(await lens(),fov)
  await esc()
  await hit('psu-3/ac')
  await page.keyboard.press('f')
  assert.equal(await lens(),normal)
  await esc()
  await hit('psu-3/ac')
})

test('机侧网线和光纤互换，拔开、只接一条和两条接好时均可回点实物',async t=>{
  const {page,choose,action,place,hit,state,button}=await open(t,'direct')
  await page.setViewportSize({width:1024,height:720})
  const esc=()=>page.keyboard.press('Escape')
  for(const [kind,n] of [['lan',2],['lc',1]]){
    await button('[data-command=preset][data-id=rack]')
    const keys=[n,3-n].map(i=>kind+'-'+i+'/near')
    const before=await state()
    for(const key of keys){
      await choose(key)
      await action('direct|'+key+'=bench')
      await page.waitForFunction(k=>pose[k]==='bench',key)
      await esc()
      await hit(before[key])
      await esc()
      await hit(key)
    }
    for(const [i,key] of keys.entries()){
      const slot=before[keys[1-i]]
      await choose(key)
      await action('place|self')
      await place(slot)
      await page.waitForFunction(([k,s])=>pose[k]===s,[key,slot])
      await esc()
      await hit(key)
      await page.keyboard.press('f')
      await esc()
      await hit(key)
    }
  }
})

test('单独拔下机内线，松端和空座各自可定位，恢复后仍能点中原来的实物',async t=>{
  const {page,choose,action,hit,place,state,button}=await open(t,'direct')
  await page.setViewportSize({width:1024,height:720})
  const esc=()=>page.keyboard.press('Escape')
  for(const [preset,ids] of [
    ['open',['inlet-1/plug','wire-39/pull','wire-37/lift']],
    ['gpu',['wire-8/pull','wire-12/pull','wire-21/lift','wire-25/lift','wire-25/liftB']]
  ]){
    await button('[data-command=preset][data-id='+preset+']')
    const before=await state()
    for(const id of ids){
      const slot=before[id]
      await choose(id)
      await esc()
      await hit(id)
      await action('direct|'+id+'=bench')
      await page.waitForFunction(k=>pose[k]==='bench',id)
      await esc()
      await hit(id)
      await esc()
      await hit(slot)
      await page.keyboard.press('f')
      await esc()
      await hit(slot)
      await choose(id)
      await esc()
      await hit(id)
      await action('place|self')
      await place(slot)
      await page.waitForFunction(([k,s])=>pose[k]===s,[id,slot])
      await esc()
      await hit(id)
      await esc()
    }
  }
})

test('快速重开反选再取消，工作台 PSU 不会丢在机柜返回途中',async t=>{
  const {page,button,view,hit,camera,action}=await open(t)
  await page.setViewportSize({width:1366,height:768})
  await button('[data-command=preset][data-id=bench]')
  await view('rear')
  await hit('psu-4/ac')
  const start=await camera()
  await page.emulateMedia({reducedMotion:'no-preference'})
  await action('place|self')
  await page.waitForFunction(x=>Math.abs(orbit.object.position.x-x)>800,start[0])
  await button('[data-command=cancel-place]')
  // Reopen while the camera still has a long way to travel.
  await action('place|self')
  await page.keyboard.press('Escape')
  await page.waitForFunction(target=>orbit.object.position.distanceTo(
    orbit.object.position.clone().fromArray(target))<.001,start)
  equalPose(start,await camera())
  await page.keyboard.press('Escape')
  await hit('psu-4/ac')
})

test('RAID 配置的 43 号线在插入和松开后可分别聚焦，选位提供 JPW_STBY1',async t=>{
  const {page,button,choose,action,hit}=await open(t)
  await page.setViewportSize({width:1024,height:720})
  await button('[data-command=preset][data-id=gpu]')
  const id='wire-43/lift',slot='main-1/stby'
  const focusAndHit=async key=>{
    await choose(key)
    await page.keyboard.press('f')
    await page.keyboard.press('Escape')
    await hit(key)
  }
  await focusAndHit(id)
  await action('direct|'+id+'=bench')
  await page.waitForFunction(k=>pose[k]==='bench',id)
  await page.keyboard.press('Escape')
  await hit(id)
  await page.keyboard.press('Escape')
  await hit(slot)
  await focusAndHit(id)
  await action('place|self')
  await page.locator('#placements [data-id="'+slot+'"]').waitFor({state:'visible'})
  await page.keyboard.press('Escape')
  await focusAndHit(id)
})

test('工作台网卡自动合环装入模块后，可直接点击相邻的空口',async t=>{
  const {page,button,choose,action,place,hit,state}=await open(t)
  await page.setViewportSize({width:1280,height:800})
  await button('[data-command=preset][data-id=full]')
  await choose('ocp-1')
  await page.keyboard.press('Escape')
  await page.mouse.move(320,375)
  await page.mouse.down()
  await page.mouse.move(863,195,{steps:8})
  await page.mouse.up()
  await hit('ocp-1/port2')
  await page.keyboard.press('f')
  await page.keyboard.press('Escape')
  await hit('ocp-1/port2')
  const before=await state()
  await action('place|self')
  await button('[data-command=storage][data-id=raid]')
  assert.deepEqual(await state(),before)
  await place('sfp-1')
  await page.waitForFunction(()=>document.querySelector('#notice').textContent.includes('操作已回退'))
  assert.deepEqual(await state(),before)
  await action('recover')
  await page.waitForFunction(()=>pose['sfp-1']==='ocp-1/port2')
  assert.equal((await state())['sfp-1/bail'],'closed')
  await hit('ocp-1/port1')
})

test('工作台与机内同时有空托架，安装标记留在实际前脸，确认前可取消',async t=>{
  const {page,button,choose,action,place,state}=await open(t)
  await page.setViewportSize({width:1024,height:640})
  await button('[data-command=preset][data-id=full]')
  for(const n of [3,24]){
    await choose('drive-'+n)
    await action('place|self')
    await place('cage-1/bay'+n)
    if(n===3)await action('recover')
    await page.waitForFunction(i=>pose['drive-'+i]==='cage-1/bay'+i,n)
  }
  const before=await state()
  await choose('ssd-24')
  await action('place|self')
  await page.keyboard.press('f')
  for(const n of [3,24]){
    const inside=await page.evaluate(key=>{
      const p=stage.targetPoint(key),c=document.querySelector('#scene').getBoundingClientRect()
      const list=document.querySelector('.cart-options').getBoundingClientRect()
      const mark=document.querySelector('.mount-point[data-id="'+key+'"]').getBoundingClientRect()
      return p.x+c.left>list.right+12 &&
        Math.hypot(p.x+c.left-mark.x-mark.width/2,p.y+c.top-mark.y-mark.height/2)<2
    },'drive-'+n+'/disk')
    assert.ok(inside)
  }
  await place('drive-3/disk')
  await action('recover')
  await page.locator('#confirm[open]').waitFor()
  await button('#cancel')
  assert.deepEqual(await state(),before)
})

test('风扇架带着风扇移到桌上，主板端在风扇下仍可从侧面选中',async t=>{
  const {page,button,choose,action,hit}=await open(t,'direct')
  await button('[data-command=preset][data-id=open]')
  for(const id of ['wire-37','wire-38','fanframe-1']){
    await choose(id)
    await page.keyboard.press('Escape')
    await hit(id)
  }
  await action('auto|fanframe-1=bench')
  await page.waitForFunction(()=>pose['fanframe-1']==='bench')
  for(const n of [29,32,33,36]){
    const id='wire-'+n+'/lift'
    await choose(id)
    await page.keyboard.press('f')
    await page.keyboard.press('Escape')
    await hit(id)
  }
})

test('主板电池取出后，可直接点固定唇内的空座装回',async t=>{
  const {page,button,choose,action,hit}=await open(t,'direct')
  await page.setViewportSize({width:1024,height:720})
  await button('[data-command=preset][data-id=gpu]')
  await choose('battery-1')
  await action('auto|battery-1=bench')
  await page.waitForFunction(()=>pose['battery-1']==='bench')
  await page.keyboard.press('Escape')
  await hit('main-1/bt1')
  await page.keyboard.press('f')
  await page.keyboard.press('Escape')
  await hit('main-1/bt1')
  await action('direct|battery-1=main-1/bt1')
  await page.waitForFunction(()=>pose['battery-1']==='main-1/bt1')
  await page.keyboard.press('Escape')
  await hit('battery-1')
})

test('PCIe 跨槽换线后，单拔任一端都留在现用插座旁，可从空座点回松端',async t=>{
  const {page,button,choose,action,place,state,hit}=await open(t)
  await page.setViewportSize({width:1024,height:640})
  await button('[data-command=preset][data-id=gpu]')
  const before=await state()
  const keys=['wire-1/pull','wire-18/pull','wire-1/lift','wire-18/lift']
  const waitFor=(id,at)=>page.waitForFunction(([k,v])=>pose[k]===v,[id,at])
  const esc=()=>page.keyboard.press('Escape')
  for(const id of keys){
    await choose(id)
    const auto=await page.locator('#work-choices [data-action="auto|'+id+'=bench"]').count()
    await action((auto?'auto':'direct')+'|'+id+'=bench')
    await waitFor(id,'bench')
  }
  for(const i of [2,3,0,1]){
    const id=keys[i],slot=before[keys[i^1]]
    await choose(id)
    await action('place|self')
    await place(slot)
    await waitFor(id,slot)
  }
  const swapped=await state()
  for(const id of ['wire-1/pull','wire-1/lift']){
    const slot=swapped[id]
    await choose(id)
    await page.keyboard.press('f')
    await action('direct|'+id+'=bench')
    await waitFor(id,'bench')
    await esc()
    await hit(id)
    await esc()
    await hit(slot)
    await page.keyboard.press('f')
    await esc()
    await hit(id)
    await action('place|self')
    await place(slot)
    await waitFor(id,slot)
  }
  assert.deepEqual(await state(),swapped)
})

test('点击黄色保护建议后，快速移到安装文字不会再点中建议',async t=>{
  const {page,button,choose}=await open(t,'direct')
  await page.setViewportSize({width:1024,height:720})
  await button('[data-command=preset][data-id=gpu]')
  await choose('gpu-8')
  await page.keyboard.press('Escape')
  await button('.hint[data-id="gpu-8"]')
  const label=page.locator('#work-choices [data-action="place|self"] span')
  const point=await label.evaluate(el=>{
    const rect=el.getBoundingClientRect(),x=rect.x+5,y=rect.y+rect.height/2
    return {x,y,hit:document.elementFromPoint(x,y)?.closest('button')?.dataset.action}
  })
  assert.equal(point.hit,'place|self')
  await page.mouse.click(point.x,point.y)
  await page.locator('#placements [data-id="daughter-1/slot1"]').waitFor()
})

test('机柜后视可点到四根松端，交叉接入后再定位仍选中对应的线',async t=>{
  const {page,button,view,hit,choose,action,place}=await open(t,'direct')
  await page.setViewportSize({width:1024,height:640})
  const esc=()=>page.keyboard.press('Escape')
  await button('[data-command=preset][data-id=rack]')
  await choose('chassis')
  await action('direct|system=open')
  await page.waitForFunction(()=>pose.system==='open')
  await esc()
  await view('rear')
  for(const n of [1,2,3,4]){
    const id='ac-'+n+'/near'
    await hit(id)
    await action('direct|'+id+'=bench')
    await page.waitForFunction(k=>pose[k]==='bench',id)
    await esc()
  }
  await view('rear')
  for(const n of [1,2,3,4]){
    await hit('ac-'+n+'/near')
    await esc()
  }
  await hit('psu-3/ac')
  await action('place|self')
  await place('ac-2/near')
  await page.waitForFunction(()=>pose['ac-2/near']==='psu-3/ac')
  for(const n of [1,3,4]){
    const id='ac-'+n+'/near'
    await choose(id)
    await esc()
    await hit(id)
    await esc()
  }
})

test('定位后实点工作台上的小件、支架和机内八只风扇',async t=>{
  const {page,button,choose,hit}=await open(t)
  await page.setViewportSize({width:1024,height:640})
  for(const [preset,ids] of [
    ['full',['cpu-1','cpu-2','wire-37','wire-38','fanframe-1','wire-38/lift','riser-1','riser-1/bracket','jumper-1/flange','jumper-2/flange','backplane-1']],
    ['open',Array.from({length:8},(_,i)=>'fan-'+(i+1))]
  ]){
    await button('[data-command=preset][data-id='+preset+']')
    for(const id of ids){
      await choose(id)
      await page.keyboard.press('Escape')
      await hit(id)
      await page.keyboard.press('Escape')
    }
  }
})

test('网线松开时仍能从已插的 LC 聚焦到空光口',async t=>{
  const {page,button,choose,hit,action}=await open(t,'direct')
  await page.setViewportSize({width:1024,height:640})
  await button('[data-command=preset][data-id=rack]')
  const esc=()=>page.keyboard.press('Escape')
  for(const [id,visible] of [['lan-2/near','lc-1/near'],['lc-1/near','sfp-1/lc']]){
    await choose(id)
    await action('direct|'+id+'=bench')
    await page.waitForFunction(k=>pose[k]==='bench',id)
    await esc()
    await hit(visible)
    await page.keyboard.press('f')
    await esc()
    await hit(visible)
    await esc()
  }
})

test('主板第八孔、借用的螺钉和旁边的 JSLOT1 能分别回点',async t=>{
  const {page,button,choose,action,place,hit}=await open(t,'direct')
  await page.setViewportSize({width:1024,height:640})
  await button('[data-command=preset][data-id=full]')
  const esc=()=>page.keyboard.press('Escape')
  const screw='main-1/bolt1'
  for(const [id,socket] of [['main-1','chassis/main'],[screw,'main-1/hole8']]){
    await choose(id)
    await action('place|self')
    await place(socket)
    await page.waitForFunction(([k,s])=>pose[k]===s,[id,socket])
    await esc()
  }
  await choose(screw)
  await esc()
  await hit(screw)
  await action('direct|'+screw+'=bench')
  await page.waitForFunction(k=>pose[k]==='bench',screw)
  await esc()
  await hit('main-1/hole8')
  await esc()
  await hit('main-1/jslot1')
})
