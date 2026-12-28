import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'

test('自动取景保留插座和螺钉周围的操作空间，相邻接口共用镜头，整组接头不越界',async t=>{
  const browser=await chromium.launch({channel:'chrome'})
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport:{width:1440,height:900},offline:true,reducedMotion:'reduce'})
  // Observe the public renderer and its orbit without exposing test hooks in the app.
  await page.addInitScript(()=>{
    let create
    Object.defineProperty(window,'RackLabVisual',{
      set(factory){create=(...args)=>window.stageUnderTest=factory(...args)},
      get(){return create}
    })
  })
  await page.goto(new URL('../../dist/index.html?storage=raid',import.meta.url).href)
  await page.locator('#scope option[value="gpu"]').waitFor({state:'attached'})
  const {screw,plug,first,second,group,turns}=await page.evaluate(()=>{
    const stage=window.stageUnderTest
    const proto=RackLabVendor.Fg.prototype,update=proto.update
    let orbit
    proto.update=function(...args){orbit=this;return update.apply(this,args)}
    const canvas=document.querySelector('#scene').getBoundingClientRect()
    const top=document.querySelector('.model-title').getBoundingClientRect().bottom-canvas.top
    const bottom=document.querySelector('.dock').getBoundingClientRect().top-canvas.top
    function shot(...ids){
      stage.frameAction(ids,{instant:true})
      const height=2*orbit.getDistance()*Math.tan(orbit.object.fov*Math.PI/360)
      return {
        // Physical height visible between the controls, at the working plane.
        mm:height*(bottom-top)/canvas.height,
        pose:[...orbit.object.position.toArray(),...orbit.target.toArray()],
        yaw:orbit.getAzimuthalAngle(),
        visible:ids.filter(id=>{
          const p=stage.anchor(id)
          return p&&p.x>0&&p.x<canvas.width&&p.y>top&&p.y<bottom
        }).length
      }
    }
    const screw=shot('cover-1/bolt1'),plug=shot('wire-21/pull')
    const first=shot('lc-1/near'),second=shot('lc-2/near')
    const wires=Array.from({length:7},(_,i)=>'wire-'+(i+22))
    const group=shot(...wires.flatMap(id=>[id+'/lift',id+'/liftB']))
    const turns=[
      ['gpu-1/bolt-1','bridge-1','gpu-1'],
      ['wire-37/lift','sink-1/bolt6'],
      ['wire-7/pull','wire-7/lift'],
      ['wire-39/lift','wire-39/pull']
    ].flatMap(keys=>{
      const yaw=keys.map(id=>shot(id).yaw)
      return yaw.slice(1).map((angle,i)=>Math.cos(angle-yaw[i]))
    })
    return {screw,plug,first,second,group,turns}
  })
  for(const shot of [screw,plug,first,second]){
    assert.equal(shot.visible,1)
    assert.ok(shot.mm>185&&shot.mm<285,'工作区高度 '+shot.mm+' mm')
  }
  assert.ok(first.pose.every((n,i)=>Math.abs(n-second.pose[i])<.001),'相邻 LC 接口应保持同一机位')
  assert.equal(group.visible,14)
  assert.ok(turns.every(cosine=>cosine>.9),'同一区域的连续操作应从同一侧观察')
})

async function instrumentAssembly(t){
  const browser=await chromium.launch({channel:'chrome'})
  t.after(()=>browser.close())
  const page=await browser.newPage({viewport:{width:1280,height:768},offline:true,reducedMotion:'reduce'})
  await page.addInitScript(()=>{
    let create
    Object.defineProperty(window,'RackLabVisual',{
      set(factory){create=(...args)=>{
        const stage=factory(...args),draw=stage.render
        stage.render=world=>{window.pose=world;draw(world)}
        return window.stageUnderTest=stage
      }},
      get(){return create}
    })
  })
  await page.goto(new URL('../../dist/index.html?storage=direct',import.meta.url).href)
  await page.locator('#scope option[value=gpu]').waitFor({state:'attached'})
  await page.evaluate(()=>{
    const {Jc,Fg}=RackLabVendor
    const update=Fg.prototype.update,world=Jc.prototype.updateMatrixWorld
    Fg.prototype.update=function(...args){window.orbit=this;return update.apply(this,args)}
    Jc.prototype.updateMatrixWorld=function(...args){
      if(this.children.length>1)window.room=this
      return world.apply(this,args)
    }
  })
  return page
}

test('近处设旋转中心后，远处的面板、U.2 和 SATA 标签不与金属底面交替闪烁',async t=>{
  const page=await instrumentAssembly(t)
  const preset=id=>page.locator('[data-command=preset][data-id='+id+']').click()
  await preset('rack')
  await page.waitForFunction(()=>window.room&&window.orbit)
  await page.evaluate(async()=>{
    const renderer=await new Promise(resolve=>{
      room.onAfterRender=r=>{delete room.onAfterRender;resolve(r)}
      stageUnderTest.view('front',true)
    })
    const gl=renderer.getContext(),{I,ln}=RackLabVendor
    window.checkPrint=(id,d,yaw,tilt)=>{
      let node
      room.traverse(n=>{if(n.userData.partId===id||n.userData.control===id)node=n})
      const target=new ln().setFromObject(node).getCenter(new I()),camera=orbit.object.clone()
      camera.position.setFromSphericalCoords(d,Math.PI/2-tilt,yaw).add(target)
      camera.lookAt(target)
      // Same projection on the workpiece. Change only the near clipping
      // plane, as happens when orbiting a much closer surface.
      function pixels(near){
        camera.near=near
        camera.updateProjectionMatrix()
        renderer.render(room,camera)
        const data=new Uint8Array(160*160*4)
        gl.readPixels((gl.drawingBufferWidth-160)>>1,(gl.drawingBufferHeight-160)>>1,
          160,160,gl.RGBA,gl.UNSIGNED_BYTE,data)
        return data
      }
      const close=pixels(.12),reference=pixels(d*.1)
      let changed=0,visible=0
      for(let i=0;i<close.length;i+=4){
        if(reference[i+3])visible++
        if(Math.max(...[0,1,2].map(c=>Math.abs(close[i+c]-reference[i+c])))>25)changed++
      }
      return {changed,visible}
    }
  })
  const check=async (...params)=>{
    const {changed,visible}=await page.evaluate(args=>checkPrint(...args),params)
    assert.ok(visible>20000,params[0]+' 应在取样区内')
    assert.ok(changed<visible*.01,params[0]+' 深度变化影响 '+changed+'/'+visible+' 像素')
  }
  await check('trim-1',195,-.17,.06)
  await preset('full')
  await page.waitForFunction(()=>pose['ssd-21']==='bench')
  for(const n of [1,21])await check('drive-'+n+'/ssd',390,-.54,1.23)
})

test('固定节点各有四组线，整根 DAC 收到工作台时支架留在原位，手动拉出可退出分解',async t=>{
  const page=await instrumentAssembly(t)
  await page.locator('#explode').click()
  await page.waitForFunction(()=>window.room&&window.orbit)
  const rack=await page.evaluate(()=>{
    const stage=stageUnderTest,I=RackLabVendor.I
    const nodes=room.getObjectByName('Fixed compute nodes').children
    const wiring=room.getObjectByName('Rack patching').children
    const clip=room.getObjectByName('IB B / parking clip')
    const spare=room.getObjectByName('IB B / capped branch')
    const position=node=>node.getWorldPosition(new I())
    const world=pose
    const attached={...world,'dac-1/near':'bench'},free={...attached,'dac-1/far':'bench'}
    const start=position(clip),origin=position(spare)
    let drift=0
    for(const t of [0,.4,.58,.75,1]){
      stage.transition(attached,free,'dac-1/far',t)
      drift=Math.max(drift,start.distanceTo(position(clip)))
    }
    const travel=origin.distanceTo(position(spare))
    const slide=[]
    let lid
    room.traverseVisible(n=>{if(n.userData.partId==='cover-1')lid=n})
    for(const t of [0,.5,1]){
      stage.transition(world,{...world,chassis:'rack/extended'},'chassis',t)
      slide.push(position(lid).z)
    }
    return {
      u:nodes.map(n=>n.userData.u).sort((a,b)=>a-b),
      branches:nodes.map(n=>wiring.filter(w=>w.userData.u===n.userData.u&&w.children.length).length),
      management:wiring.filter(w=>w.name.endsWith('/ IPMI')).map(w=>w.userData.port).sort((a,b)=>a-b),
      drift,travel,slide
    }
  })
  assert.deepEqual(rack.u,[4,8,12,16,24,28,32,36])
  assert.deepEqual(rack.branches,Array(8).fill(4))
  assert.deepEqual(rack.management,[27,29,31,33,35,37,39,41])
  assert.equal(rack.drift,0)
  assert.ok(rack.travel>2000)
  assert.deepEqual(rack.slide.map(z=>Math.round(z-rack.slide[0])),[0,370,740])
  assert.equal(await page.locator('#explode').getAttribute('aria-pressed'),'false')
})

test('装回用就位实物取景，起始空座不替代整块主板，测温线移动中保持实体',async t=>{
  const page=await instrumentAssembly(t)
  await page.locator('[data-command=preset][data-id=full]').click()
  await page.waitForFunction(()=>window.orbit&&window.room&&window.pose['main-1']==='bench')
  const board=await page.evaluate(async()=>{
    const stage=stageUnderTest,from=pose,to={...pose,'main-1':'chassis/main'}
    const slot='chassis/main'
    stage.frameAction([slot],{destination:slot,moving:['main-1'],after:to,instant:true})
    let part
    room.traverseVisible(n=>{if(n.userData.partId==='main-1')part=n})
    // A synchronous measurement must not move the board before its stroke.
    const start=part.getWorldPosition(new RackLabVendor.I())
    stage.transition(from,to,'main-1',1)
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const end=part.getWorldPosition(new RackLabVendor.I())
    const viewport=document.querySelector('#scene').getBoundingClientRect()
    const top=document.querySelector('.model-title').getBoundingClientRect().bottom
    const bottom=document.querySelector('.dock').getBoundingClientRect().top
    const point=new RackLabVendor.I()
    let corners=0,unframed=0
    part.traverseVisible(n=>{
      if(!n.isMesh)return
      const g=n.geometry
      if(!g.boundingBox)g.computeBoundingBox()
      const {min,max}=g.boundingBox
      for(let i=0;i<8;i++){
        point.set(i&1?min.x:max.x,i&2?min.y:max.y,i&4?min.z:max.z).applyMatrix4(n.matrixWorld).project(orbit.object)
        const y=viewport.y+viewport.height*(1-point.y)/2
        if(Math.abs(point.x)>1||y<top||y>bottom)unframed++
        corners++
      }
    })
    stage.endAction()
    return {corners,unframed,travel:start.distanceTo(end)}
  })
  assert.ok(board.travel>200,'预测就位姿态后应还原桌面起点')
  assert.ok(board.corners>100)
  assert.equal(board.unframed,0)
  await page.locator('[data-command=preset][data-id=open]').click()
  const result=await page.evaluate(async()=>{
    const stage=stageUnderTest,key='inlet-1/plug',to=pose,slot=to[key]
    const from={...to,[key]:'bench'}
    stage.render(from)
    stage.frameAction([slot],{destination:slot,moving:[key],after:to,instant:true})
    const positions=[]
    let count=0,faded=0,obstructions=0
    for(const t of [.56,.76,.965]){
      stage.transition(from,to,key,t)
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
      room.traverseVisible(n=>{
        if(n.isMesh&&n.material.stencilWrite&&n.material.opacity>=.2)obstructions++
        if(n.userData.control!==key)return
        positions.push(n.getWorldPosition(new RackLabVendor.I()))
        n.traverseVisible(m=>{
          if(!m.isMesh)return
          count++
          if(m.material.stencilWrite||m.material.opacity<.4)faded++
        })
      })
    }
    return {count,faded,slot,obstructions,travel:positions[0].distanceTo(positions.at(-1))}
  })
  assert.equal(result.slot,'main-1/jipmb1')
  assert.ok(result.count>=3)
  assert.ok(result.travel>1,'接头应朝插座移动')
  assert.equal(result.faded,0)
  assert.ok(result.obstructions>0)
})

test('两颗 CPU 换座后，压框和导轨都保留实际载架，抽插途中不会从画面上沿消失',async t=>{
  const page=await instrumentAssembly(t)
  await page.locator('[data-command=preset][data-id=open]').click()
  await page.waitForFunction(()=>window.room&&window.pose)
  const result=await page.evaluate(()=>{
    const stage=stageUnderTest,{I,ln}=RackLabVendor
    const parts=new Map(),joints=new Map()
    room.traverse(n=>{
      if(n.userData.partId)parts.set(n.userData.partId,n)
      if(n.userData.control)joints.set(n.userData.control,n)
    })
    const world={...pose,'sink-1':'bench','sink-2':'bench','cpu-1':'main-1/cpu2','cpu-2':'main-1/cpu1'}
    const failures=[]
    for(const n of [1,2]){
      const frame='cpu-'+n,part='cpu-'+(3-n),chip=parts.get(part),slot=world[part]
      const force=frame+'/force',rail=frame+'/rail'
      world[frame+'/bolt']='open'
      for(const [key,to] of [[force,'open'],[rail,'open'],[part,'bench'],[part,slot],[rail,'closed'],[force,'closed']]){
        const next={...world,[key]:to}
        stage.render(world)
        stage.frameAction([to===slot?slot:key],{instant:true,destination:to,moving:[key],after:next})
        for(const u of [0,.25,.5,.6,.65,.7,.75,1]){
          stage.transition(world,next,key,to===slot?1-u:u)
          let visible=0
          chip.traverseVisible(m=>{
            if(!m.isMesh)return
            if(m.material.stencilWrite||m.material.opacity<.99)failures.push([key,to,u,'faded'])
            visible++
          })
          if(!visible)failures.push([key,to,u,'hidden'])
          if(key!==part)continue
          const box=new ln().setFromObject(chip)
          const centre=box.getCenter(new I()).project(orbit.object)
          if((u<=.6&&Math.abs(centre.x)>1)||centre.y>1)failures.push([key,to,u,'outside'])
          if(u===.5&&box.min.y<=new ln().setFromObject(joints.get(rail)).max.y)
            failures.push([key,to,u,'still inside rail'])
        }
        stage.endAction()
        world[key]=to
      }
    }
    return failures
  })
  assert.deepEqual(result,[])
})

test('背板供电线换插后线签不漂移，桌上张开的托架把手避开 SSD',async t=>{
  const page=await instrumentAssembly(t)
  await page.locator('[data-command=preset][data-id=open]').click()
  await page.evaluate(()=>{window.openMachine=pose})
  await page.locator('[data-command=preset][data-id=full]').click()
  await page.waitForFunction(()=>window.room&&window.pose?.['drive-21']==='bench')
  const result=await page.evaluate(()=>{
    const {I,ln}=RackLabVendor,stage=stageUnderTest
    const parts=new Map(),joints=new Map()
    room.traverse(n=>{
      if(n.userData.partId)parts.set(n.userData.partId,n)
      if(n.userData.control)joints.set(n.userData.control,n)
    })
    const box=node=>new ln().setFromObject(node)
    const gap=box(joints.get('drive-1/ssd')).min.z-box(parts.get('drive-21')).max.z
    const swap={...openMachine,
      'wire-39/lift':'main-1/bp2','wire-40/lift':'main-1/bp1',
      'wire-39/pull':'backplane-1/power2','wire-40/pull':'backplane-1/power1'}
    const tags=['wire-39','wire-40'].map(id=>parts.get(id).children.find(n=>!n.isMesh&&n.userData.control===id+'/carry'))
    const draw=()=>{
      stage.render(swap)
      return tags.map(n=>box(n).getCenter(new I()))
    }
    const start=draw()
    for(let i=0;i<10;i++)draw()
    const channel=new ln(),point=new I()
    for(const tag of tags)for(const m of tag.parent.children){
      if(!m.isMesh||m.userData.control!==tag.userData.control)continue
      const pos=m.geometry.attributes.position
      for(let i=0;i<pos.count;i++){
        point.fromBufferAttribute(pos,i)
        if(point.z>-35&&point.z<144)channel.expandByPoint(point)
      }
    }
    return {gap,drift:draw().map((p,i)=>p.distanceTo(start[i])),left:channel.min.x,right:channel.max.x}
  })
  assert.ok(result.gap>2,'托架与 SSD 的间隙 '+result.gap+' mm')
  assert.deepEqual(result.drift,[0,0])
  assert.ok(result.left>=209&&result.right<=216&&result.left<result.right,'背板供电线应留在右侧线槽内')
})

test('左右立柱方孔和机身挂钩分别命中，放入导轨后继续操作同一件',async t=>{
  const page=await instrumentAssembly(t)
  await page.locator('[data-command=preset][data-id=full]').click()
  for(const side of [1,2])for(const kind of ['outer','inner']){
    const id=kind+'-'+side,slot='rail/'+id
    const point=await page.evaluate(async slot=>{
      const stage=stageUnderTest
      stage.focus(slot)
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
      const at=stage.anchor(slot),rect=document.querySelector('#scene').getBoundingClientRect()
      return [at.x+rect.left,at.y+rect.top]
    },slot)
    await page.mouse.click(...point)
    const subject=()=>page.locator('#work-action').getAttribute('data-part')
    assert.equal(await subject(),slot)
    const act=key=>page.locator('#work-choices [data-action="direct|'+key+'"]').click({timeout:3000})
    await act(id+'='+slot)
    assert.equal(await subject(),id)
    await act(id+(kind==='outer'?'/front':'/slide')+'=closed')
    if(kind==='outer'){
      await act(id+'/reach=closed')
      await act(id+'/rear=closed')
      await act(id+'/middle=open')
    }
    await page.keyboard.press('Escape')
  }
})

test('PDU、LC 和网线换口时，移动中的护套避开相邻支路',async t=>{
  const page=await instrumentAssembly(t)
  await page.locator('[data-command=preset][data-id=rack]').click()
  await page.waitForFunction(()=>window.room&&window.pose?.['ac-4/far']==='pdu/ac4')
  const failures=await page.evaluate(()=>{
    const source=pose,paths=new Map(),bad=[]
    room.traverse(node=>{
      const data=node.userData
      if(data.mm&&/^patch\/(ac|lc|lan|ipmi)/.test(data.control))paths.set(data.control,data)
    })
    if(paths.size!==11)throw Error('Missing cable routes: '+paths.size)
    // Measure the rendered centre lines, including the return bends.
    const lead=(kind,n)=>kind==='lan'&&n===3?'ipmi-1':kind+'-'+n
    function check(kind,i,j,min){
      const group=n=>Array.from(paths).filter(([id])=>id.startsWith('patch/'+lead(kind,n).replace('-','')+'/'))
      for(const [a,A] of group(i))for(const [b,B] of group(j)){
        if(A.route.some(p=>B.route.some(q=>p.distanceToSquared(q)<min*min-.01)))bad.push([a,b])
      }
    }
    for(const [i,j] of [[1,4],[2,3],[1,3],[2,4]]){
      const a='ac-'+i+'/far',b='ac-'+j+'/far'
      for(const to of ['bench',source[a]]){
        stageUnderTest.render({...source,[a]:source[b],[b]:to})
        for(let n=1;n<=4;n++)for(let m=n+1;m<=4;m++)check('ac',n,m,9.5)
      }
    }
    // Check both legs of a swap. The first AC boot passes the parked
    // bend around 37%, the second sweeps past the first run around 7%.
    for(const [kind,diameter,num] of [['lc',2,2],['lan',5.58,3],['ac',9.5,4]]){
      for(const end of kind==='ac'?['far']:['near','far']){
        for(let i=1;i<=num;i++)for(let j=1;j<=num;j++){
          if(i===j)continue
          const a=lead(kind,i)+'/'+end,b=lead(kind,j)+'/'+end
          const free={...source,[a]:'bench',[b]:'bench'}
          const first={...free,[a]:source[b]},both={...first,[b]:source[a]}
          for(const [before,after,key] of [[free,first,a],[first,both,b]]){
            stageUnderTest.render(before)
            for(const progress of [.05,.07,.1,.12,.13,.14,.15,.16,.18,.21,.25,.3,.36,.37,.4,.5,.75,1]){
              stageUnderTest.transition(before,after,key,progress)
              if(kind==='lan'){
                for(const [u,v] of [[1,2],[1,3],[2,3]])check(kind,u,v,diameter)
              }else check(kind,i,j,diameter)
            }
            stageUnderTest.endAction()
          }
        }
      }
    }
    for(const to of ['switch/lc-1','switch/lc-2']){
      stageUnderTest.render({...source,'lc-1/far':to,'lc-2/far':'bench'})
      check('lc',1,2,2)
    }
    return bad
  })
  assert.deepEqual(failures,[])
})
