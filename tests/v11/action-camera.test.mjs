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
    assert.ok(shot.mm>110&&shot.mm<210,'工作区高度 '+shot.mm+' mm')
  }
  assert.ok(first.pose.every((n,i)=>Math.abs(n-second.pose[i])<.001),'相邻 LC 接口应保持同一机位')
  assert.equal(group.visible,14)
  assert.ok(turns.every(cosine=>cosine>.9),'同一区域的连续操作应从同一侧观察')
})
