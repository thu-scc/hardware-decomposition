import { test, before, after } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const entry = new URL('../../dist/index.html',import.meta.url)
let browser
before(async()=>{browser=await chromium.launch({channel:'chrome'})})
after(async()=>{await browser?.close()})

async function open(t,storage,reducedMotion='reduce',viewport=storage==='raid'?{width:1440,height:900}:{width:1280,height:768}){
  const page=await browser.newPage({viewport,offline:true,reducedMotion})
  const errors=[]
  page.setDefaultTimeout(12000)
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))errors.push(r.url())})
  page.on('requestfailed',r=>errors.push('加载失败 '+r.url()))
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])})
  await page.goto(entry.href+'?storage='+storage)
  await page.locator('#scope option[value=gpu]').waitFor({state:'attached'})
  const click=selector=>page.locator(selector).first().click()
  const part=async id=>{
    await click('#pick-part')
    await click('#results [data-id="'+id+'"]')
    await page.locator('#work-action[data-part="'+id+'"]').waitFor({state:'visible'})
  }
  const act=id=>click('#work-choices [data-action="'+id+'"]')
  const preset=id=>click('[data-command=preset][data-id="'+id+'"]')
  const status=()=>page.locator('#part-status').innerText()
  const view=async id=>{
    await click('#view')
    await click('#views [data-id="'+id+'"]')
  }
  return {page,part,click,act,preset,status,view}
}

test('底栏统一切换六个视角，鼠标和键盘收起菜单时保留选中状态',async t=>{
  const {page,click,view,part}=await open(t,'raid')
  const names={iso:'服务器视角',rack:'机架视角',table:'工作台视角',front:'正面视角',rear:'背面视角',top:'俯视视角'}
  const trigger=page.locator('.dock #view'),menu=page.locator('#views')
  const check=async id=>{
    assert.equal(await trigger.getAttribute('aria-expanded'),'false')
    assert.equal(await menu.isHidden(),true)
    assert.equal(await trigger.textContent(),names[id])
    assert.deepEqual(await menu.locator('[aria-pressed=true]').evaluateAll(items=>items.map(item=>item.dataset.id)),[id])
  }
  assert.equal(await page.locator('.places, #server, #bench, #rack').count(),0)
  await check('iso')
  for(const id of Object.keys(names)){
    await view(id)
    await check(id)
  }
  await click('#view')
  await click('#zoom-in')
  await check('top')
  await click('#fit')
  await check('iso')

  await part('chassis')
  await trigger.press('Enter')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Escape')
  await check('iso')
  assert.equal(await trigger.evaluate(node=>node===document.activeElement),true)
  assert.equal(await page.locator('#work-action').isVisible(),true)
  for(const key of ['Enter','Tab','Tab','Enter'])await page.keyboard.press(key)
  await check('rack')
  assert.equal(await trigger.evaluate(node=>node===document.activeElement),true)
  await trigger.press('Space')
  await page.keyboard.press('Shift+Tab')
  await check('rack')

  await page.setViewportSize({width:320,height:568})
  assert.equal(await trigger.innerText(),names.rack)
  await click('#view')
  assert.equal(await trigger.getAttribute('aria-expanded'),'true')
  assert.deepEqual(await menu.locator('button span:visible').allInnerTexts(),Object.values(names))
  await click('#views [data-id=table]')
  await check('table')
})

test('分解视图可转到背面，重置和切换训练都恢复实际装配位置',async t=>{
  const {page,click,view}=await open(t,'raid')
  const spread=async expected=>assert.equal(await page.locator('#explode').getAttribute('aria-pressed'),String(expected))
  await click('#explode')
  await view('rear')
  await spread(true)
  await click('#reset')
  await spread(false)
  await page.locator('#cabinet-labels [data-link=bay]').waitFor()
  await click('#explode')
  await click('#train')
  await spread(false)
  await click('[data-command=task][data-id=battery]')
  await click('#explode')
  await click('#explore')
  await spread(false)
  await page.locator('#cabinet-labels [data-link=bay]').waitFor()
})

test('机架视角标清五条对外连接与唯一实训机位，下架保留布线，切走清理标注',async t=>{
  const {page,view,preset}=await open(t,'direct')
  const bay=page.locator('#cabinet-labels [data-link=bay]')
  await bay.waitFor()
  assert.match(await bay.innerText(),/U20–23 · 实训节点/)
  const read=async title=>{
    await view('rack')
    await page.locator('#cabinet-labels [data-link=ib]').waitFor()
    const result=await page.locator('#cabinet-labels').evaluate(layer=>{
      const cards=[...layer.querySelectorAll('[data-link]:not([hidden])')]
      const boxes=cards.map(c=>c.getBoundingClientRect())
      const canvas=document.querySelector('#scene').getBoundingClientRect()
      const rects=['.model-title','.dock'].map(sel=>document.querySelector(sel).getBoundingClientRect())
      const overlaps=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
      return {
        ids:cards.map(c=>c.dataset.link).sort(),
        bad:boxes.filter((a,i)=>a.left<canvas.left||a.right>canvas.right||a.top<canvas.top||
          a.bottom>canvas.bottom||[...boxes.slice(i+1),...rects].some(b=>overlaps(a,b))).length,
        interactive:cards.some(c=>getComputedStyle(c).pointerEvents!=='none')||!!layer.querySelector('button'),
        labels:layer.innerText
      }
    })
    assert.deepEqual(result.ids,['bay','ib','ipmi','lan','lc','power-a','power-b'])
    assert.equal(result.bad,0,'标注不得相互覆盖、越界或挡住视图控件')
    assert.equal(result.interactive,false)
    for(const label of [title,'PDU A 供电','PDU B 供电','节点互联','业务网络','存储网络','IPMI 管理网','4 路聚合','4 路并行'])
      assert.ok(result.labels.includes(label),label)
  }
  await read('其余 8 台为固定节点')
  await preset('full')
  await read('空机位')
  await view('table')
  await page.locator('#cabinet-labels').waitFor({state:'hidden'})
})

for(const cfg of ['direct','raid']){
  test(cfg+' · 离线 OCP 带纤移出，模块可选择拔出或重新插纤，带纤入笼',async t=>{
    const {page,part,act,click,status}=await open(t,cfg)
    await part('ocp-1')
    await act('auto|ocp-1=bench')
    await part('lc-1/near')
    assert.match(await status(),/SFP28.*LC/)
    await act('direct|lc-1/near=bench')
    const completed=page.locator('#notice[data-kind=complete]')
    assert.match(await completed.innerText(),/已拔下.*LC 光纤 1/)
    await part('sfp-1')
    const commands=()=>page.locator('#work-choices').innerText()
    assert.match(await commands(),/插入.*LC 光纤 1/)
    assert.match(await commands(),/拆下.*光模块 1/)
    const colours=await page.locator('#work-choices button').evaluateAll(nodes=>
      Object.fromEntries(nodes.map(n=>[n.dataset.action,[n.dataset.direction,getComputedStyle(n).backgroundColor]])))
    const put=colours['direct|lc-1/near=sfp-1/lc'],take=colours['auto|sfp-1=bench']
    assert.equal(put[0],'assemble')
    assert.equal(take[0],'remove')
    assert.notEqual(put[1],take[1])
    await act('direct|sfp-1/bail=open')
    await act('direct|sfp-1=bench')
    await part('sfp-1')
    await act('direct|sfp-1/bail=closed')
    await act('direct|lc-1/near=sfp-1/lc')
    assert.match(await completed.innerText(),/LC 光纤 1.*已接入.*SFP28/)
    await act('place|self')
    assert.equal(await completed.isVisible(),false)
    await click('#placements [data-id="ocp-1/port1"]')
    await click('#work-dismiss')
    await part('sfp-1')
    assert.match(await status(),/P1/)
    assert.doesNotMatch(await commands(),/先拔光纤/)
    assert.equal(await page.locator('#work-choices [data-action="direct|sfp-1=bench"]').count(),1)
    assert.equal(await page.locator('#work-choices [data-action="auto|sfp-1=bench"]').count(),1)
    assert.equal(await page.locator('#work-choices [data-action="direct|lc-1/near=bench"]').count(),1)
  })
  test(cfg+' · Q46 在首个动作之前提示，取消和 Esc 保持状态，确认后完成',async t=>{
    const {page,part,act,click,status}=await open(t,cfg)
    await part('gpu-1')
    await act('auto|gpu-1=bench')
    await click('#batch-install')
    await page.locator('#confirm[open]').waitFor()
    const warnings=await page.locator('#removals li').allInnerTexts()
    assert.equal(warnings.length,2)
    assert.ok(warnings.every(x=>x.includes('S2')))
    await page.keyboard.press('Escape')
    await part('gpu-1')
    assert.equal(await status(),'工作台')
    await click('#batch-install')
    await click('#cancel')
    await click('#batch-install')
    assert.deepEqual(await page.locator('#removals li').allInnerTexts(),warnings)
    await click('#proceed')
    await part('gpu-1')
    assert.match(await status(),/PCIe S/)
    await part('chassis')
    assert.match(await status(),/运行中/)
  })
  test(cfg+' · 两个世界快照独立，预设、全拆整装、训练、错误和接管',async t=>{
    const {page,part,act,click,preset,status,view}=await open(t,cfg)
    const checkRack=async()=>{
      for(const [id,remote] of [
        ['ac-1','PDU A · 12'],['ac-2','PDU A · 13'],['ac-3','PDU B · 13'],['ac-4','PDU B · 12'],
        ['lc-1','光交换机 U41 · 45 口'],['lc-2','光交换机 U41 · 47 口'],
        ['lan-1','以太网交换机 U40 · 1 口'],['lan-2','以太网交换机 U40 · 3 口'],['ipmi-1','以太网交换机 U40 · 25 口'],['dac-1','IB 交换机 U42 前侧 · 1 口']
      ]){
        await part(id)
        assert.equal(await status(),'未连接 · '+remote,id)
      }
    }
    await preset('full')
    await checkRack()
    await part('battery-1')
    assert.equal(await status(),'工作台')
    await view('table')
    assert.equal(await page.locator('#views [data-id=table]').getAttribute('aria-pressed'),'true')
    await click('#train')
    await click('[data-command=task][data-id=battery]')
    assert.equal(await page.locator('#views [data-id=iso]').getAttribute('aria-pressed'),'true')
    assert.doesNotMatch(await page.locator('#view').innerText(),/工作台/)
    await click('#demo')
    await page.locator('#recommendation.complete').waitFor()
    await click('#explore')
    await part('battery-1')
    assert.equal(await status(),'工作台')
    await click('#batch-install')
    await part('battery-1')
    assert.notEqual(await status(),'工作台')
    await part('chassis')
    assert.equal(await page.locator('#work-choices [data-action="direct|chassis=bench"]').count(),0)
    assert.equal(await page.locator('#work-choices [data-action="auto|chassis=bench"]').count(),1)
    assert.match(await status(),/运行中/)
    await click('#reset')
    await click('#batch-remove')
    await checkRack()
    await part('cover-1')
    assert.equal(await status(),'工作台')
  })
}
test('常速 WebGL 动画中暂停、移动相机、结束本次动作并接管',async t=>{
  const {page,click,part,status,view}=await open(t,'raid','no-preference')
  await click('#batch-remove')
  await click('#pause')
  await page.locator('#pause[data-command=resume]').waitFor()
  const before=await page.locator('#batch-count').innerText()
  await view('rack')
  await page.keyboard.down('KeyW')
  await page.waitForTimeout(180)
  await page.keyboard.up('KeyW')
  assert.equal(await page.locator('#batch-count').innerText(),before)
  await click('#takeover')
  await page.locator('#playback').waitFor({state:'hidden'})
  await part('chassis')
  assert.doesNotMatch(await status(),/运行中/)
  await part('gpu-1')
  assert.match(await status(),/PCIe S/)
})

test('保护盖只报本次补装数量，训练重复操作按整组报告拆装结果',async t=>{
  const {page,part,act,click}=await open(t,'raid')
  const feedback=()=>page.locator('#notice[data-kind=complete]:visible').innerText()
  await part('gpu-1')
  await act('auto|gpu-1=bench')
  await part('gpu-1')
  await act('place|cap')
  await click('#placements button:visible')
  await click('#work-choices [data-action*="filled"]')
  assert.match(await feedback(),/装上 2 个 NVLink 保护盖/)
  await click('#work-choices [data-action^="auto|cap-"]')
  assert.match(await feedback(),/取下 3 个 NVLink 保护盖/)
  await click('#train')
  await click('[data-command=task][data-id=front]')
  await part('intake-1')
  await act('repeat')
  assert.match(await feedback(),/本组已拆下 3 件/)
  await part('intake-1')
  await act('repeat')
  assert.match(await feedback(),/本组已装入 3 件/)
})

test('训练允许偏离，恢复完整装配后重新拆件会重新验收',async t=>{
  const {page,part,act,click}=await open(t,'direct')
  await click('#train')
  await click('[data-command=task][data-id=u2]')
  await part('drive-2')
  await act('direct|drive-2/handle=open')
  await page.locator('#notice[data-kind=suggestion]').waitFor()
  await click('#demo')
  await page.locator('#recommendation.complete').waitFor()
  assert.equal(await page.locator('#notice').isVisible(),false)
  await part('drive-1')
  await act('direct|drive-1/handle=open')
  assert.equal(await page.locator('#recommendation.complete').count(),0)
  await click('#demo')
  await page.locator('#recommendation.complete').waitFor()
})

test('暂停中的重置在原子动作边界生效',async t=>{
  const {page,click,part,status}=await open(t,'direct','no-preference')
  await click('#batch-remove')
  await click('#pause')
  await page.locator('#pause[data-command=resume]').waitFor()
  await click('#reset')
  await page.locator('#playback').waitFor({state:'hidden'})
  await part('chassis')
  assert.match(await status(),/运行中/)
})

for(const cfg of ['direct','raid'])test(cfg+' · 实点双路 SP5，装上 CPU 后原位置变为散热器安装位',async t=>{
  const {page,part,act,click,status,view}=await open(t,cfg,'reduce',{width:1440,height:900})
  for(const n of [1,2]){
    await part('cpu-'+n)
    await act('auto|cpu-'+n+'=bench')
    await page.keyboard.press('Escape')
  }
  for(const type of ['cpu','sink'])for(const n of [1,2]){
    const slot='main-1/'+type+n
    await page.keyboard.press('Escape')
    await view('top')
    // Native viewport coordinates inside the CPU carrier, outside its frame.
    await page.mouse.click(n===1?607:453,482)
    await page.locator('#work-action[data-part="'+slot+'"]').waitFor({state:'visible'})
    if(n===1){
      await act('place|self')
      assert.equal(await page.locator('#placement-title').innerText(),'选择要安装的部件')
      assert.equal(await page.locator('#placements button:visible').count(),2)
      await click('#placements [data-id="'+type+'-'+n+'"]')
    }else await act('direct|'+type+'-'+n+'='+slot)
    await page.keyboard.press('Escape')
    await part(type+'-'+n)
    if(type==='cpu'){
      for(const piece of ['rail','force','bolt'])await act('direct|cpu-'+n+'/'+piece+'=closed')
    }else assert.match(await status(),/散热器/)
  }
})

for(const cfg of ['direct','raid'])test(cfg+' · 所有课程在同一离线页面依次启动、验收并切换',async t=>{
  const {page,click}=await open(t,cfg)
  await click('#train')
  const list=await page.locator('#task-list button').evaluateAll(rows=>rows.map(row=>row.dataset.id))
  assert.equal(list.length,cfg==='raid'?23:22)
  for(const [index,id] of list.entries()){
    if(index)await click('#pick-task')
    await click((index?'#results':'#task-list')+' [data-command=task][data-id="'+id+'"]')
    assert.equal(await page.locator('#lesson').getAttribute('data-task'),id)
    await click('#demo')
    await page.locator('#recommendation.complete, #confirm[open], #notice[data-kind=error]:visible').first().waitFor()
    if(await page.locator('#confirm').isVisible())await click('#proceed')
    await page.locator('#recommendation.complete').waitFor()
    assert.equal(await page.locator('#task-count').innerText(),'2 / 2',id)
    assert.equal(await page.locator('#notice[data-kind=error]').isVisible(),false,id)
  }
})

for(const cfg of ['direct','raid'])test(cfg+' · GPU 线端单入口，实景选接头、取消、换卡和占位更新',async t=>{
  const {page,part,act,click,preset,status}=await open(t,cfg)
  await preset('open')
  for(let i=21;i<=28;i++){
    await part('wire-'+i+'/pull')
    await act('direct|wire-'+i+'/pull=bench')
  }
  const menu=()=>page.locator('#work-choices button').allInnerTexts()
  const points=()=>page.locator('#placements button:visible').evaluateAll(items=>items.map(x=>x.dataset.id))
  await part('wire-21/pull')
  assert.deepEqual(await menu(),['安装'])
  await act('place|self')
  assert.equal(await page.locator('#work-action').isVisible(),false)
  assert.deepEqual(await points(),[1,2,3,4].map(n=>'gpu-'+n+'/power'))
  await page.keyboard.press('Escape')
  assert.equal(await status(),'未连接')
  assert.deepEqual(await points(),[])
  assert.deepEqual(await menu(),['安装'])
  await act('place|self')
  const marker=page.locator('#placements [data-id="gpu-3/power"]')
  await marker.hover()
  assert.match(await marker.innerText(),/H100 · 3 · 16 针 · PCIe S3/)
  await marker.click()
  assert.match(await status(),/H100 · 3 · 16 针/)
  await part('wire-24/pull')
  await act('place|self')
  assert.deepEqual(await points(),[1,2,4].map(n=>'gpu-'+n+'/power'))
  await click('[data-command=cancel-place]')
  assert.equal(await status(),'未连接')
  await part('wire-25/pull')
  await act('place|self')
  assert.deepEqual(await points(),[5,6,7].map(n=>'gpu-'+n+'/power'))
  await preset('gpu')
  assert.deepEqual(await points(),[])
  await part('wire-21/pull')
  assert.deepEqual(await menu(),[])
  assert.equal(await page.locator('#work-warning').isVisible(),true)
})

test('常速选位可重新取景，切换场景后不遗留原选项，密集内存点均可点击',async t=>{
  const {page,part,act,click,preset,view}=await open(t,'direct','no-preference')
  await preset('full')
  await part('dimm-1')
  await act('place|self')
  const framed=close=>page.waitForFunction(close=>{
    const row=document.querySelector('#placements')
    const points=[...row.children].filter(n=>!n.hidden).map(n=>n.getBoundingClientRect().x)
    const span=Math.max(...points)-Math.min(...points)
    return close?points.length===24&&span>row.clientWidth*.65:span<row.clientWidth*.5
  },close)
  await framed(true)
  await view('rack')
  await framed(false)
  await page.keyboard.press('KeyF')
  await framed(true)
  // Wait for the real camera to settle, then test the hit area of every marker.
  await page.locator('#placements button').last().hover()
  assert.deepEqual(await page.locator('#placements button').evaluateAll(nodes=>nodes.filter(n=>{
    const r=n.getBoundingClientRect()
    return !n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  }).map(n=>n.dataset.id)),[])
  await click('#train')
  assert.equal(await page.locator('#placement-guide').isVisible(),false)
  assert.equal(await page.locator('#placements button').count(),0)
})

test('从桌上 OCP 先选模块再选端口，关键前置拆件在选位后才征求确认',async t=>{
  const {page,part,act,click,preset,status}=await open(t,'raid')
  const choose=id=>click('#placements [data-id="'+id+'"]')
  await preset('full')
  for(const n of [1,2]){
    await part('sfp-'+n)
    await act('direct|sfp-'+n+'/bail=closed')
  }
  await part('ocp-1')
  await act('place|sfp')
  assert.equal(await page.locator('#placement-title').innerText(),'选择要安装的部件')
  await choose('sfp-2')
  assert.equal(await page.locator('#placement-title').innerText(),'选择安装位置')
  await choose('ocp-1/port1')
  await part('sfp-2')
  assert.match(await status(),/P1/)
  await preset('open')
  await part('gpu-1')
  await act('auto|gpu-1=bench')
  await part('bridge-1')
  await act('place|self')
  assert.equal(await page.locator('#confirm').isVisible(),false)
  await choose('daughter-1/link1')
  await act('recover')
  await page.locator('#confirm[open]').waitFor()
  assert.equal(await page.locator('#removals li').count(),2)
  await click('#cancel')
  await part('bridge-1')
  assert.equal(await status(),'工作台')
  await part('gpu-1')
  assert.equal(await status(),'工作台')
})

test('供电 Y 线换接时给半接线束保留另一支的插座',async t=>{
  const {page,part,click,act,preset,status}=await open(t,'raid')
  await preset('open')
  await part('wire-21')
  await click('#work-choices [data-action^="auto|wire-21/pull=bench"]')
  await part('wire-22/lift')
  await act('direct|wire-22/lift=bench')
  for(const [end,ports,to] of [['21/lift',[1,2],2],['21/liftB',[1],1],['22/lift',[3],3]]){
    await part('wire-'+end)
    await act('place|self')
    const options=await page.locator('#placements button:visible').evaluateAll(nodes=>nodes.map(n=>n.dataset.id))
    assert.deepEqual(options,ports.map(n=>'main-1/gpu'+n))
    await click('#placements [data-id="main-1/gpu'+to+'"]')
    assert.equal(await status(),'GPU_PWR'+to)
  }
})

test('目录定位后直接点画面中心，命中实训节点部件和交换机的真实端头',async t=>{
  const {page,part}=await open(t,'raid')
  const area=await page.locator('#scene').boundingBox()
  for(const id of ['dac-1/far','lc-2/far','ac-1/far','cpu-1','cpu-2','battery-1','inner-1','inner-2','ocp-1']){
    await part(id)
    assert.equal(await page.locator('#view').innerText(),id.endsWith('/far')?'机架视角':'服务器视角',id)
    await page.keyboard.press('Escape')
    await page.locator('#work-action').waitFor({state:'hidden'})
    await page.mouse.click(area.x+area.width/2,area.y+area.height/2)
    assert.equal(await page.locator('#work-action').getAttribute('data-part'),id)
    assert.ok(await page.locator('#work-action').isVisible(),id)
  }
})

test('走近、横移和偏心滚轮缩放后，左拖保持视野中心的实物不动',async t=>{
  const {page,view}=await open(t,'raid','reduce',{width:1440,height:900})
  // Observe the existing camera and scene through their constructors. Cast
  // an independent ray against visible triangles, not the controls' target.
  await page.evaluate(()=>{
    const {Fg,Jc,I,jf,it}=RackLabVendor
    const update=Fg.prototype.update,world=Jc.prototype.updateMatrixWorld
    Fg.prototype.update=function(...args){window.orbit=this;return update.apply(this,args)}
    Jc.prototype.updateMatrixWorld=function(...args){
      if(this.children.length>1)window.room=this
      return world.apply(this,args)
    }
    window.measure=reset=>{
      const camera=orbit.object, direction=camera.getWorldDirection(new I())
      camera.updateMatrixWorld()
      if(reset){
        const sight=new jf(),meshes=[]
        room.traverseVisible(m=>{
          if(m.isMesh&&!m.userData.ignorePick&&m.material.visible&&m.material.opacity>.4)meshes.push(m)
        })
        sight.setFromCamera(new it(0,0),camera)
        const first=sight.intersectObjects(meshes,false).find(x=>x.distance>=camera.near)
        window.surface=first.point.clone()
        window.initialDirection=direction
      }
      const p=surface.clone().project(camera)
      return {error:Math.hypot(p.x,p.y),turn:initialDirection.angleTo(direction),y:surface.y}
    }
  })
  await view('iso')
  await page.waitForFunction(()=>window.orbit&&window.room)
  const box=await page.locator('#scene').boundingBox(),x=box.x+box.width*.63,y=box.y+box.height*.57
  async function drag(){
    await page.mouse.move(x,y)
    const start=await page.evaluate(()=>measure(true))
    await page.mouse.down()
    await page.mouse.move(x+80,y-38,{steps:6})
    const moved=await page.evaluate(()=>measure(false))
    await page.mouse.up()
    assert.ok(moved.turn>.08,'左键应旋转')
    assert.ok(moved.error<.0001,'中心实物偏离光轴 '+moved.error)
    return start
  }
  await drag()
  await view('iso')
  for(const key of ['w','d','e']){
    await page.keyboard.down(key)
    await page.locator('#stage[data-moving]').waitFor()
    await page.waitForTimeout(key==='w'?270:70)
    await page.keyboard.up(key)
  }
  await page.mouse.move(x+140,y-90)
  await page.mouse.wheel(0,-260)
  await page.waitForTimeout(80)
  await page.keyboard.down('Shift')
  await drag()
  await page.keyboard.up('Shift')
  await view('top')
  await page.waitForTimeout(80)
  const top=await page.evaluate(()=>measure(true))
  assert.ok(top.y>155&&top.y<190,'俯视应该看到服务器顶盖，实际高度 '+top.y)
  assert.equal(await page.locator('#stage[data-moving]').count(),0)
})

test('播放时先切到工作台再点暂停，暂停立即停镜，继续先返回当前动作',async t=>{
  const {page,click,view}=await open(t,'raid','no-preference')
  await page.evaluate(()=>{
    const proto=RackLabVendor.Fg.prototype,update=proto.update
    proto.update=function(...args){window.orbit=this;return update.apply(this,args)}
  })
  await click('#batch-remove')
  // Detect arrival at the first operation independently of the chosen lens.
  await page.waitForFunction(()=>window.orbit&&document.querySelector('#batch-title').textContent==='关闭系统')
  const pose=()=>page.evaluate(()=>[...orbit.object.position.toArray(),...orbit.target.toArray()])
  await page.waitForFunction(()=>{
    const distance=orbit.getDistance()
    window.stableFrames=Math.abs(window.prevDistance-distance)<.01?window.stableFrames+1:0
    window.prevDistance=distance
    return window.stableFrames>=3
  })
  const first=await pose()
  await view('table')
  await page.waitForTimeout(135)
  await click('#pause')
  const stopped=await pose()
  await page.waitForTimeout(500)
  assert.deepEqual(await pose(),stopped)
  await click('#pause')
  await page.waitForFunction(saved=>[...orbit.object.position.toArray(),...orbit.target.toArray()].every((n,i)=>Math.abs(n-saved[i])<.1),first)
  assert.equal(await page.locator('#batch-title').textContent(),'关闭系统')
  await click('#takeover')
  await page.locator('#playback').waitFor({state:'hidden'})
})

test('下架训练逐段操作，入轨位仍有承托，不能把行程合并为多件',async t=>{
  const {page,part,act,click,view,status}=await open(t,'raid')
  await click('#train')
  await click('[data-command=task][data-id=rails]')
  await part('chassis')
  await act('direct|system=open')
  for(const id of ['ac-1/near','lc-1/near','lan-1/near','ipmi-1/near','dac-1/near']){
    await part(id)
    await act(['ipmi-1/near','dac-1/near'].includes(id)?'sample':'repeat')
  }
  await part('chassis')
  const count=id=>page.locator('#work-choices [data-action="'+id+'"]').count()
  assert.equal(await count('repeat'),0)
  await act('direct|chassis=rack/middle')
  await act('direct|chassis=rack/extended')
  assert.equal(await count('direct|chassis=rack/entry'),1)
  await act('direct|chassis/support=open')
  await act('direct|chassis/release=open')
  assert.equal(await count('repeat'),0)
  await act('direct|chassis=rack/entry')
  assert.match(await status(),/内轨导入位/)
  await page.keyboard.press('Escape')
  await view('rack')
  const bay=page.locator('#cabinet-labels.overview [data-link=bay]:visible')
  assert.match(await bay.innerText({timeout:3000}),/实训节点/)
  await part('chassis')
  await act('direct|chassis=rack/aligned')
  await act('direct|chassis=bench')
  await page.keyboard.press('Escape')
  await view('rack')
  assert.match(await bay.innerText({timeout:3000}),/空机位/)
})
