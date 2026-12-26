import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dir=mkdtempSync(join(tmpdir(),'racklab-ports-'));
let browser;
before(async()=>{
  cpSync(new URL('../dist/',import.meta.url),dir,{recursive:true});
  const assets=join(dir,'assets');
  const file=join(assets,readdirSync(assets).find(name=>/^app\..+\.js$/.test(name)));
  writeFileSync(file,readFileSync(file,'utf8').replace('  function W() {',`
    window.ports={Ah,deskBatch,jumpToStop,cablePick,currentOp,pieceAction,operate,rackBlock,openOutlet,
      state:()=>re,ready:()=>!P&&!re.busy,
      hit(key,keys){
        const mark=targets.get(key),v=mark.g.localToWorld(mark.point.clone()).project(o);
        const r=document.querySelector('#stage canvas').getBoundingClientRect();
        for(let d=0;d<=8;d+=.5)for(let i=0;i<24;i++){
          const x=(v.x+1)*_/2+d*Math.cos(i*Math.PI/12),y=(1-v.y)*m/2+d*Math.sin(i*Math.PI/12);
          p.pick(x,y,_,m);
          if(keys.includes(p.surfaceKey()))return [x+r.left,y+r.top];
        }
      }
    };
    function W() {`));
  browser=await chromium.launch({channel:'chrome'});
});
after(async()=>{await browser?.close();rmSync(dir,{recursive:true,force:true})});
async function open(t,storage){
  const page=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1440,height:940}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
  await page.goto(pathToFileURL(join(dir,'index.html')).href+'?storage='+storage);
  await page.waitForFunction(()=>window.ports?.ready());
  return page;
}

for(const storage of ['direct','raid']){
  test(storage+' 取下 P1 模块后，实点 P2 光纤仍可拔插，机架与工作台逐口检查',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah}=ports;
      Ah.select('ocp-1');
      for(let i=0;i<4;i++)Ah.togglePart();
      Ah.select(null);Ah.view('rear');
      if(ports.state().labels)Ah.toggleLabels();
    });
    await page.waitForFunction(()=>ports.ready());
    const pos=await page.evaluate(()=>ports.hit('ocp-1/tab2',['ocp-1/tab2','ocp-1/plug2']));
    assert.ok(pos,'未命中 P2 实体');
    await page.mouse.click(...pos);
    await page.evaluate(()=>{
      const {Ah,state,currentOp,cablePick,rackBlock,operate,openOutlet}=ports,id='ocp-1';
      const end=id+'/plug2',held=['plug1','bail1','optic1'];
      const check=(q,i)=>{
        if(q.cursor[id]!==i||held.some(k=>!q.flags[id+'/'+k]))throw Error('P1 状态或光模块步骤丢失 '+q.cursor[id]+' / '+i);
      };
      if(state().cableEnd!==end||state().blocked)throw Error('P2 错误受阻 '+state().blocked);
      if(!state().flags[id+'/tab2'])Ah.togglePart();
      check(state(),5);Ah.togglePart();check(state(),6);
      const ray={hitRay:()=>({direction:{z:1}}),surfaceKey:()=>id+'/jack2'};
      if(openOutlet(state(),ray)?.flag!==end)throw Error('未识别 P2 空接口');
      const rack={...state(),rack:true,extended:false,railStage:0,patch:'lc2/near',cableEnd:null};
      if(rackBlock(rack))throw Error('机架错误拦截 P2');
      if(!rackBlock({...rack,patch:'lc1/near'})?.includes('P1'))throw Error('未拦截无模块的 P1');
      if(!rackBlock({...rack,flags:{...rack.flags,[id+'/bail2']:1}})?.includes('拉环'))throw Error('未拦截开环的 P2');
      const home={...rack,...operate(rack,currentOp(rack))};
      check(home,4);check({...home,...operate(home,currentOp(home))},6);
      Ah.togglePart();check(state(),4);
      cablePick(id+'/plug1');
      if(!state().blocked?.includes('P1'))throw Error('未提示 P1 模块缺失');
      Ah.select(null);Ah.select(id);
      if(currentOp(state()).key!==id+'/tab2')throw Error('重播了已拆下的 P1');
      for(const stroke of ['tab2','plug2','bail2','optic2','bolt','release','grip']){
        if(state().blocked||currentOp(state()).key!==id+'/'+stroke)throw Error('无法继续 '+stroke);
        Ah.togglePart();
      }
      if(!state().removed.has(id))throw Error('网卡未离机');
    });
  });

  test(storage+' 逐端回装 VGA、COM、LAN、LC 和 DAC，松开另一口锁片不改变方向',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,deskBatch,jumpToStop,cablePick,currentOp,pieceAction,state}=ports;
      function prepare(kind,index){
        const id=kind+'-1';
        jumpToStop(1);deskBatch('out',kind);Ah.select(id);
        for(let i=0;i<30&&state().cursor[id]!==index&&!state().blocked;i++)Ah.togglePart();
        if(state().cursor[id]!==index)throw Error('未到达 '+id+' '+index+' '+state().blocked);
        return id;
      }
      function socket(id,k,expected,tryLatch=false){
        Ah.select(null);cablePick(id+'/'+k,true);
        if(state().blocked)throw Error(k+' '+state().blocked);
        Ah.togglePart();
        if(tryLatch)Ah.togglePart();
        Ah.select(null);Ah.select(id);
        if(state().cursor[id]!==expected||state().flags[id+'/'+k]||state().flags[id+'/tab2']||
           expected&&pieceAction(state())!=='back')throw Error('错误回装方向 '+k+' '+state().cursor[id]);
      }
      const riser=prepare('riser',18);
      socket(riser,'vga',19);socket(riser,'com',20);socket(riser,'plug2',21,true);
      if(currentOp(state()).key!==riser+'/jack1')throw Error('松手后要求再拆 LAN2');
      socket(riser,'plug1',0);
      const ocp=prepare('ocp',17);
      socket(ocp,'plug2',18,true);
      if(currentOp(state()).key!==ocp+'/bail1')throw Error('P2 错误回退到拆卸');
      Ah.togglePart();Ah.togglePart();socket(ocp,'plug1',0);
      socket(prepare('nic',13),'plug',0);
      // Servicing LAN must not change the direction of a loose VGA lead.
      jumpToStop(3);cablePick(riser+'/vga');Ah.togglePart();Ah.select(null);
      const before=state().cursor[riser]||0;
      for(const k of ['plug1','plug2']){
        cablePick(riser+'/'+k);Ah.togglePart();Ah.togglePart();
        if(!state().flags[riser+'/'+k])throw Error('未拔出 '+k);
        Ah.togglePart();Ah.select(null);
        if(!state().flags[riser+'/vga']||state().flags[riser+'/'+k]||(state().cursor[riser]||0)!==before)
          throw Error('接回 LAN 时误改变 VGA 的流程方向');
      }
    });
  });

  test(storage+' 供电锁舌松手时清掉显卡按压步骤，保留 Y 形线主板分支的回装步骤',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,jumpToStop,cablePick,state,currentOp}=ports;
      for(const panel of ['gpu','wire']){
        jumpToStop(1);cablePick('wire-25/lift');Ah.togglePart();Ah.togglePart();
        cablePick('gpu-5/plug');Ah.togglePart();Ah.togglePart();Ah.togglePart();
        if(!state().flags['wire-25/lift']||state().cursor['wire-25']!==9)throw Error('未保留 25 号主板分支');
        if(panel==='gpu')Ah.select('gpu-5');
        Ah.togglePart();
        if(!state().flags['gpu-5/clip'])throw Error('未按下共享锁片');
        Ah.select(null);Ah.select('gpu-5');
        if(state().cursor['gpu-5']||state().flags['gpu-5/clip']||state().flags['gpu-5/plug']||
           state().cursor['wire-25']!==9||currentOp(state()).key!=='gpu-5/clip')throw Error('松手后指针不同步 '+panel);
        Ah.togglePart();
        if(!state().flags['gpu-5/clip']||state().flags['gpu-5/plug'])throw Error('跳过了按压步骤');
      }
      jumpToStop(1);
      for(const end of ['wire-25/lift','gpu-5/plug']){
        cablePick(end);Ah.togglePart();Ah.togglePart();
      }
      cablePick('wire-25/lift');Ah.togglePart();
      Ah.select(null);Ah.select('wire-25');Ah.togglePart();
      const waiting=()=>state().cursor['gpu-5']===26&&state().cursor['wire-25']===11;
      if(!waiting())throw Error('缺少卡端插入后的复查');
      for(const end of ['wire-25/lift','gpu-5/plug']){
        cablePick(end);Ah.togglePart();Ah.select(null);
        if(!waiting()||state().flags['gpu-5/clip']||state().flags['wire-25/clipA'])throw Error('单按锁舌跳过了复查 '+end);
      }
      Ah.select('wire-25');Ah.togglePart();
      if(state().cursor['wire-25']||state().cursor['gpu-5'])throw Error('共享锁舌检查未收尾');
    });
  });

  test(storage+' 借还主板时保留两根 LAN、同束供电线两端及 Y 线两支的独立断开状态',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,cablePick,jumpToStop,deskBatch,state}=ports;
      for(const [stop,owner,ends] of [
        [0,'riser-1',['plug1','plug2']],
        [1,'wire-39',['lift','pull']],
        [2,'wire-25',['lift','liftB']]
      ]){
        jumpToStop(stop);
        const keys=ends.map(k=>owner+'/'+k);
        for(const key of keys){
          if(!cablePick(key))throw Error('无法选择 '+key);
          for(let i=0;i<2&&!state().blocked&&!state().flags[key];i++)Ah.togglePart();
          if(!state().flags[key])throw Error('无法先拔下 '+key+' '+state().blocked);
          Ah.select(null);
        }
        deskBatch('out','main');
        if(!state().removed.has(owner))throw Error('未借走 '+owner);
        deskBatch('back','main');
        if(state().removed.has(owner)||keys.some(k=>!state().flags[k]))throw Error('归还时误接 '+owner);
      }
    });
  });
}
