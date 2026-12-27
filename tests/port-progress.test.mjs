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
    window.ports={Ah,deskBatch,deskSignature,operationGraph,jumpToStop,cablePick,currentOp,pieceAction,operate,rackBlock,openOutlet,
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
      const p1={...rack,patch:'lc1/near'};
      if(!rackBlock(p1)?.includes('拉环'))throw Error('未拦截桌上仍开环的 P1');
      if(rackBlock({...p1,flags:{...rack.flags,[id+'/bail1']:0}}))throw Error('桌上 P1 合环后仍不允许接光纤');
      if(!rackBlock({...rack,flags:{...rack.flags,[id+'/bail2']:1}})?.includes('拉环'))throw Error('未拦截开环的 P2');
      const home={...rack,...operate(rack,currentOp(rack))};
      check(home,4);check({...home,...operate(home,currentOp(home))},6);
      Ah.togglePart();check(state(),4);
      cablePick(id+'/plug1');
      if(!state().blocked?.includes('P1')||!state().blocked?.includes('拉环'))throw Error('未提示桌上 P1 仍开环');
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

  test(storage+' 只拔 COM 或 VGA 也能从转接板组装回，先接任一短线只续接另一根',async t=>{
    const page=await open(t,storage);
    for(const first of ['com','vga'])for(const pair of [false,true]){
      const before=await page.evaluate(({first,pair})=>{
        const {Ah,cablePick,jumpToStop,deskSignature,state,currentOp}=ports,id='riser-1';
        jumpToStop(3);
        const initial=deskSignature(state()),peer=first==='com'?'vga':'com';
        for(const key of pair?[first,peer,first]:[first]){
          cablePick(id+'/'+key);Ah.togglePart();
        }
        Ah.select(null);Ah.select(id);
        if(!state().flags[id+'/'+(pair?peer:first)]||state().flags[id+'/plug1']||state().flags[id+'/plug2'])
          throw Error('短线与外口状态不一致');
        if(pair&&currentOp(state())?.key!==id+'/'+peer)throw Error('没有续接 '+peer);
        return initial;
      },{first,pair});
      const back=page.locator('#inspector [data-scope="riser"][data-desk="back"]');
      assert.equal(await back.isDisabled(),false);
      await back.click();await page.waitForFunction(()=>ports.ready());
      assert.equal(await page.evaluate(()=>ports.deskSignature(ports.state())),before);
    }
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

  test(storage+' 两个 SFP28 可各自解锁、拆装和原位合环，只续接本端光纤',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,cablePick,jumpToStop,deskBatch,state,currentOp}=ports,id='ocp-1',head=id+'/';
      const flag=(name,n)=>!!state().flags[head+name+n];
      const tuple=n=>['plug','bail','optic'].map(k=>Number(flag(k,n))).join('');
      const select=(key,n)=>{
        if(!cablePick(head+key+n,true)||state().cableEnd!==head+key+n)throw Error('选取失败 '+key+n);
      };
      const step=(key,n,expect)=>{
        const before=tuple(3-n),op=currentOp(state());
        if(state().blocked||op?.key!==head+key+n)throw Error(key+n+' '+state().blocked+' '+op?.key);
        Ah.togglePart();
        if(tuple(n)!==expect||tuple(3-n)!==before)throw Error(key+n+' 操作串口 '+tuple(1)+' '+tuple(2));
      };
      for(const n of [1,2]){
        jumpToStop(0);select('bail',n);
        if(!state().blocked?.includes('P'+n))throw Error('光纤在位时允许翻环');
        select('plug',n);step('tab',n,'000');step('plug',n,'100');
        select('optic',n);step('bail',n,'110');
        // A blocked loose fibre in the scene must not steal the
        // active module. Its panel entry still explains the blocker.
        if(!cablePick(head+'plug'+n,true)||state().cableEnd!==head+'optic'+n||tuple(n)!=='110')
          throw Error('误点被挡的光纤后丢失正在操作的模块 P'+n);
        cablePick(head+'plug'+n);
        if(state().cableEnd!==head+'plug'+n||!state().blocked?.includes('拉环'))throw Error('开环时允许接光纤');
        select('bail',n);step('bail',n,'100');step('jack',n,'000');
        select('plug',n);step('tab',n,'000');step('plug',n,'100');
        select('bail',n);step('bail',n,'110');step('optic',n,'111');
        Ah.select(null);select('optic',n);step('bail',n,'101');
        Ah.select(null);select('optic',n);step('cage',n,'100');step('jack',n,'000');
        if(state().cursor[id]||state().removed.has(id))throw Error('模块归位后整卡未复位');
      }
      // A card resting on the mat can receive a pre-cabled module.
      // Neither motion should advance a card fastener or guide.
      deskBatch('out','ocp');
      const cursor=state().cursor[id];
      select('optic',1);step('bail',1,'101');
      select('plug',1);step('jack',1,'001');
      select('optic',1);step('cage',1,'000');
      if(state().cursor[id]!==cursor||!state().removed.has(id))throw Error('预接光纤或插模块推进了卡体操作');
      select('optic',1);
      if(!state().blocked?.includes('LC'))throw Error('桌面上允许带着光纤拔模块');
      Ah.select(null);Ah.select(id);
      for(let i=0;i<3;i++)Ah.togglePart();
      select('optic',2);step('bail',2,'101');
      if(!state().blocked?.includes('螺钉'))throw Error('网卡未锁紧时已允许插模块');
      Ah.select(null);Ah.select(id);Ah.togglePart();
      if(state().cursor[id]!==16||currentOp(state())?.key!==head+'cage2')throw Error('已合拉环被重播');
      jumpToStop(0);Ah.toggleRack();
      for(const n of [2,1]){
        const near='lc'+n+'/near',optic=head+'optic'+n;
        Ah.patch(near);Ah.togglePart();
        select('optic',n);step('bail',n,'110');step('optic',n,'111');
        if(state().patch||state().cableEnd!==optic)throw Error('移至桌面后仍选中机架光纤 P'+n);
        Ah.tableView(true);Ah.hitOptic(optic);
        if(state().benchChoice!==optic||tuple(n)!=='111'||tuple(3-n)!=='000')throw Error('机架旁点选模块错位 P'+n);
        Ah.hitOptic(optic);
        if(tuple(n)!=='111'||tuple(3-n)!=='000')throw Error('复点模块擅自改变拉环 P'+n);
        document.querySelector('#work-step:not([hidden])').click();
        if(tuple(n)!=='101'||tuple(3-n)!=='000')throw Error('机架旁单独合环错位 P'+n);
        step('cage',n,'100');
        if(state().patch!==near||state().cableEnd||state().blocked||currentOp(state()).key!=='patch/'+near)
          throw Error('机架未回到 P'+n+' 近端');
        Ah.togglePart();
        if(tuple(1)!=='000'||tuple(2)!=='000'||state().cursor[id])throw Error('机架接回 P'+n+' 未收尾');
      }
    });
  });

  test(storage+' 仅 P2 离笼也能全组还原，主板借还网卡时保留双口和各自拉环',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,cablePick,jumpToStop,deskBatch,state}=ports,id='ocp-1',head=id+'/';
      const snapshot=()=>JSON.stringify([state().cursor[id]||0,state().removed.has(id),
        Object.keys(state().flags).filter(k=>k.startsWith(head)&&state().flags[k]).sort()]);
      const advance=(name,n,count)=>{
        cablePick(head+name+n);
        for(let i=0;i<count;i++){
          if(state().blocked)throw Error(state().blocked);
          Ah.togglePart();
        }
      };
      jumpToStop(0);const original=snapshot();
      advance('plug',2,2);advance('optic',2,2);
      Ah.select(null);deskBatch('back','ocp');
      if(snapshot()!==original)throw Error('未单独回填 P2 '+snapshot());
      for(const count of [1,2,3]){
        jumpToStop(0);
        advance('plug',1,2);advance('optic',1,2);
        advance('plug',2,2);advance('optic',2,count);
        Ah.select(null);
        const before=snapshot();
        deskBatch('out','main');
        if(!state().removed.has(id))throw Error('未借走网卡');
        deskBatch('back','main');
        if(snapshot()!==before)throw Error('借还网卡改变了端口 '+before+' / '+snapshot());
        deskBatch('back','ocp');
        if(snapshot()!==original)throw Error('显式回装未收尾 '+snapshot());
      }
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

  test(storage+' 主板借还时，已回座的网卡和转接板继续接剩余端口',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,jumpToStop,deskBatch,currentOp,state}=ports;
      for(const [kind,index,next] of [
        ['ocp',16,'cage2'],['ocp',17,'jack2'],['riser',20,'jack2'],['riser',21,'jack1'],['nic',13,'port']
      ]){
        const id=kind+'-1',head=id+'/';
        jumpToStop(1);deskBatch('out',kind);Ah.select(id);
        for(let i=0;i<30&&state().cursor[id]!==index&&!state().blocked;i++)Ah.togglePart();
        if(state().cursor[id]!==index)throw Error('未到达 '+id+' '+index);
        const mounted=()=>Object.keys(state().flags).filter(k=>k.startsWith(head)&&state().flags[k]).sort().join();
        const before=mounted();
        Ah.select(null);deskBatch('out','main');deskBatch('back','main');Ah.select(id);
        if(state().cursor[id]!==index||currentOp(state())?.key!==head+next||before!==mounted())
          throw Error('借还后改动了 '+head+next+' '+state().cursor[id]+' '+mounted());
      }
    });
  });

  test(storage+' 主板离机时合上桌面单只模块的拉环，归还网卡只保留这一笼为空',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,cablePick,jumpToStop,deskBatch,currentOp,state}=ports,id='ocp-1',head=id+'/';
      for(const n of [1,2]){
        jumpToStop(0);
        // P1 was already detached before the loan. P2 is removed on
        // the mat, after the carrier has travelled with both links.
        if(n===2)deskBatch('out','main');
        for(const key of ['plug','optic']){
          cablePick(head+key+n);
          for(let i=0;i<2;i++){
            if(state().blocked)throw Error('无法拆下 '+key+n+' '+state().blocked);
            Ah.togglePart();
          }
        }
        Ah.select(null);
        if(n===1)deskBatch('out','main');
        for(const key of ['plug','bail','optic'])
          if(state().flags[head+key+(3-n)])throw Error('借道时误拆了另一口 '+key);
        cablePick(head+'optic'+n);
        if(state().blocked||!currentOp(state())?.sfpLoose)throw Error('离笼拉环被主板阻挡 '+state().blocked);
        Ah.togglePart();
        if(state().flags[head+'bail'+n]||!state().autoParts.has(id))throw Error('合上拉环却接管整张 OCP 网卡');
        Ah.select(null);deskBatch('back','main');Ah.select(id);
        const loose=Object.keys(state().flags).filter(k=>k.startsWith(head)&&state().flags[k]).sort().join();
        if(state().removed.has(id)||loose!==head+'optic'+n+','+head+'plug'+n||currentOp(state())?.key!==head+'cage'+n)
          throw Error('未保留单个工作台模块 '+loose);
      }
    });
  });

  test(storage+' 机尾面板独立选择 P2 模块，逐步按钮不操作 P1 或 AIOM 螺钉',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{ports.jumpToStop(0);ports.Ah.select('ocp-1')});
    const step=async key=>{
      const current=await page.evaluate(()=>[ports.currentOp(ports.state())?.key,ports.state().blocked]);
      assert.deepEqual(current,['ocp-1/'+key,null]);
      await page.locator('#toggle').press('Enter');
      await page.waitForFunction(()=>ports.ready());
    };
    await page.locator('#end-ocp-1-plug2').click();
    await step('tab2');await step('plug2');
    await page.locator('#end-ocp-1-optic2').click();
    await step('bail2');await step('optic2');
    const module=page.locator('#end-ocp-1-optic2');
    assert.match(await module.innerText(),/已取出/);
    await module.click();await step('bail2');await step('cage2');await step('jack2');
    assert.deepEqual(await page.evaluate(()=>Object.entries(ports.state().flags).filter(([k,v])=>v&&k.startsWith('ocp-1/'))),[]);
  });

  test(storage+' 只断外口时，反复拉出先让开外线，推回再按板卡续接 LAN、LC 和 DAC',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,jumpToStop,state,currentOp,deskSignature}=ports;
      jumpToStop(0);Ah.toggleRack();
      const initial=deskSignature(state());
      for(const name of ['lc2','ib','lan2','lc1','lan1']){Ah.patch(name+'/near');Ah.togglePart()}
      const cards=['ocp-1','riser-1','nic-1'];
      const waiting=id=>id+(id==='nic-1'?'/port':'/jack2');
      for(let repeat=0;repeat<2;repeat++)for(let stage=1;stage<=5;stage++){
        Ah.toggleExtended();
        if(state().railStage!==stage%5)throw Error('导轨没有按预期移动');
        for(const id of cards){
          Ah.select(id);
          const op=currentOp(state());
          if(stage<5){
            if(/\/(?:port|jack[12])$/.test(op.key))throw Error('伸轨时提示插回 '+op.key);
          }else if(op?.key!==waiting(id)||op.remove||state().blocked)
            throw Error('收轨后没有续接 '+id+' '+op?.key+' '+state().blocked);
        }
      }
      for(const id of cards){
        Ah.select(id);Ah.togglePart();
        if(id!=='nic-1'){
          if(currentOp(state())?.key!==id+'/jack1')throw Error('接回第二口后没有续接第一口 '+id);
          Ah.togglePart();
        }
      }
      if(deskSignature(state())!==initial)throw Error('外口全部复位后仍有未完成动作');
    });
  });

  test(storage+' 抽出机箱检修网卡后，收轨再接 LC，保留中止的光模块拆卸',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,cablePick,jumpToStop,state,currentOp}=ports,id='ocp-1',head=id+'/';
      const step=k=>{
        if(!state().selected)Ah.select(id);
        if(state().blocked||currentOp(state())?.key!==head+k)throw Error('无法执行 '+k+' '+state().blocked);
        Ah.togglePart();
      };
      for(const path of ['card','single','partial']){
        if(state().rack)Ah.toggleRack();
        jumpToStop(0);Ah.toggleRack();
        for(const name of ['lan1','lan2','lc1','lc2','ib']){
          Ah.patch(name+'/near');Ah.togglePart();
        }
        Ah.toggleExtended();Ah.toggleExtended();
        if(!state().rack||!state().extended)throw Error('未到检修止挡');
        if(path==='card'){
          for(const k of ['bail1','optic1','bail2','optic2','bolt','release','grip',
            'edge','seat','release','bolt','bail2','cage2','bail1','cage1'])step(k);
        }else if(path==='single'){
          cablePick(head+'optic2');
          for(const k of ['bail2','optic2','bail2','cage2'])step(k);
        }else step('bail1');
        if(!state().flags[head+'plug1']||!state().flags[head+'plug2'])throw Error('伸轨期间误接线');
        for(let i=0;i<3;i++)Ah.toggleExtended();
        Ah.select(id);
        if(path==='partial'){
          if(currentOp(state())?.key!==head+'optic1')throw Error('收轨时丢失未完成的拆卸');
          continue;
        }
        for(const n of [2,1]){
          if(currentOp(state())?.key!==head+'jack'+n)throw Error('收轨后没有续接 P'+n);
          Ah.patch('lc'+n+'/near');Ah.togglePart();Ah.select(id);
        }
        if(state().cursor[id]||state().flags[head+'plug1']||state().flags[head+'plug2'])throw Error('光纤未复位');
      }
    });
  });

  test(storage+' 39、40 号线先归还主板端，背板支架离机或未固定时只保留背板端',async t=>{
    const page=await open(t,storage);
    await page.evaluate(async()=>{
      const {Ah,state,currentOp,jumpToStop,deskBatch,deskSignature,cablePick}=ports,frame='bpframe-1';
      for(const id of ['wire-39','wire-40'])for(const mode of ['piece','loose','manual']){
        jumpToStop(4);
        if(mode==='loose'){
          deskBatch('back','bpframe');Ah.select(frame);
          for(let i=0;i<6;i++)Ah.togglePart();
          if(state().cursor[frame]!==6)throw Error('未松开全部支架螺钉');
          Ah.select(null);
        }
        const host=id+'/lift',remote=id+'/pull',before=state();
        const parked=deskSignature(before);
        for(let i=0;i<2;i++){
          Ah.hitPiece(id);
          if(state().selected!==id||currentOp(state())?.key!==id+'/carry'||!state().removed.has(id)||
             deskSignature(state())!==parked)throw Error('点选线身时提前归还线束 '+id);
        }
        await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
        const step=document.getElementById('work-step'),piece=document.getElementById('work-piece');
        if(!step.checkVisibility({visibilityProperty:true})||!piece.checkVisibility({visibilityProperty:true})||
           !step.textContent.includes('取回背板供电线')||
           piece.textContent!=='接回 BP_PWR'+(+id.slice(5)-38))throw Error('未指出主板端供电插座 '+id);
        if(mode==='manual'){
          step.click();
          if(currentOp(state())?.key!==id+'/a'||state().blocked)throw Error('未切换到可接的主板端');
          cablePick(remote);
          if(!state().blocked?.includes('支架'))throw Error('背板缺席时允许插头悬空接入');
          cablePick('');Ah.togglePart();
        }else piece.click();
        const after=state();
        const changed=Object.keys(before.flags).filter(k=>!!before.flags[k]!==!!after.flags[k]);
        if(after.removed.has(id)||after.removed.size!==before.removed.size-1||changed.join()!==host||
           !after.flags[remote]||after.cursor[id]!==6)throw Error('归还错误 '+id+' '+mode+' '+changed);
        Ah.select(null);Ah.select(id);
        if(currentOp(state())?.key!==id+'/b'||!state().blocked?.includes('支架'))throw Error('没有保留背板端');
        Ah.select(null);deskBatch('back','bpframe');Ah.select(id);
        if(!state().flags[remote]||currentOp(state())?.key!==id+'/b')throw Error('回装支架误接了预留端');
        if(id==='wire-39'&&state().removed.has('wire-40')){
          if(!state().blocked?.includes('40'))throw Error('整线应给下方线束留路');
          cablePick(remote);
        }
        if(state().blocked)throw Error('指定的背板端未开放 '+state().blocked);
        Ah.togglePart();
        if(state().flags[remote]||state().cursor[id])throw Error('背板端未完成');
      }
    });
  });

  test(storage+' 主板临时借用 Y 线后保留等卡端接回的方向，未手动复位的线仍可继续拆',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,state,currentOp,jumpToStop,deskBatch,cablePick}=ports;
      jumpToStop(3);
      if(state().flags['wire-20/pull'])for(const w of ['wire-20','wire-9','wire-10']){
        Ah.select(w);Ah.singlePart();
        if(!state().removed.has(w))throw Error('未清空 Y 线通道 '+w);
      }
      for(const n of [21,28]){
        const id='wire-'+n;
        Ah.select(id);Ah.singlePart();
        if(!state().removed.has(id))throw Error(id+' 整根未移出');
        Ah.select(id);Ah.togglePart();
        for(const end of n===21?['lift','liftB']:['liftB','lift']){
          cablePick(id+'/'+end);Ah.togglePart();
        }
        Ah.select(null);
      }
      for(let i=0;i<2;i++){
        deskBatch('out','main');
        if(!state().removed.has('main-1')||!state().removed.has('wire-21'))throw Error('未借走 Y 线');
        deskBatch('back','main');
        for(const n of [21,28]){
          const id='wire-'+n,plug='gpu-'+(n-20)+'/plug';
          Ah.select(id);
          if(currentOp(state())?.key!==plug||!state().blocked?.includes('H100')||!state().flags[plug]||
             state().flags[id+'/lift']||state().flags[id+'/liftB'])throw Error(id+' 不应重拆已复位的主板端');
        }
        Ah.select('wire-22');
        if(currentOp(state())?.key!=='wire-22/clipA'||state().blocked||state().openPorts.size)
          throw Error('相邻 Y 线应仍处在拆卸方向');
        Ah.select(null);
      }
      deskBatch('out','main');deskBatch('back','gpu');
      for(const n of [21,28])if(state().flags['gpu-'+(n-20)+'/plug']||state().cursor['wire-'+n])
        throw Error('明确回装显卡时未接好 16 针卡端');
    });
  });

  test(storage+' 后排空位允许留原插头，借还整架只接回其余插头，装风扇前逐口复查',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,jumpToStop,deskBatch,cablePick,state,currentOp,operationGraph,deskSignature}=ports;
      const frame='fanframe-1',guide=frame+'/guide';
      const check=(ok,why)=>{if(!ok)throw Error(why+' '+(state().blocked||'')+' '+currentOp(state())?.key)};
      const flip=wire=>{
        cablePick(wire+'/lift');
        check(!state().blocked&&currentOp(state())?.key===wire+'/a','主板端不可达');
        Ah.togglePart();Ah.select(null);
      };
      for(let slot=0;slot<4;slot++){
        jumpToStop(1);
        const fan='fan-'+(8-slot),a='wire-'+(29+slot*2),b='wire-'+(30+slot*2);
        const base=deskSignature(state());
        Ah.select(fan);Ah.singlePart();Ah.select(null);
        flip(a);
        const partial=deskSignature(state());
        const graph=operationGraph(true,state()),before=graph.owners.get(frame).find(n=>n.op.key===guide).prev;
        const seat=graph.owners.get(fan).find(n=>n.op.key===fan+'/seat');
        for(let j=29;j<=36;j++){
          const wire='wire-'+j,head=graph.owners.get(wire).find(n=>n.op.key===wire+'/a');
          const exposed=wire===a||wire===b;
          check(before.has(head)!==exposed&&seat.prev.has(head)===exposed,'插头与空位依赖不符 '+wire);
        }
        deskBatch('out','bpframe');
        check(state().removed.has(frame)&&state().openPorts.has(a+'/lift'),'没有保留空位下的单头');
        deskBatch('back','bpframe');
        check(deskSignature(state())===partial&&!state().openPorts.size,'归还支架时误动了原先单拔的端口');
        Ah.select(frame);Ah.singlePart();Ah.select(null);
        check(state().removed.has(frame)&&state().openPorts.has(a+'/lift'),'单件微抬时未记录原松头');
        deskBatch('back','fanframe');
        check(deskSignature(state())===partial&&!state().openPorts.size,'分组装架时误接原松头');
        const notice=document.querySelector('#desk-result:not([hidden]),#notice.shown')?.textContent;
        check(notice?.includes(a.slice(5)+' 号线')&&!notice.includes('托回风扇架'),'已落座仍提示托回整架 '+notice);
        Ah.select(frame);
        for(let i=0;i<7;i++)Ah.togglePart();
        check(state().removed.has(frame)&&state().openPorts.has(a+'/lift'),'逐步微抬时未记录原松头');
        Ah.select(frame);Ah.singlePart();Ah.select(null);
        check(deskSignature(state())===partial&&!state().openPorts.size,'单件装架时误接原松头');
        for(const count of [1,6,8,11]){
          Ah.select(frame);
          for(let i=0;i<count;i++){
            if(!state().selected)Ah.select(frame);
            Ah.togglePart();
          }
          deskBatch('back','fanframe');
          check(deskSignature(state())===partial&&!state().openPorts.size,'中途换分组回装误接 '+a+' @'+count);
        }
        flip(b);
        const both=deskSignature(state());
        deskBatch('out','fanframe');
        Ah.select(frame);Ah.singlePart();Ah.select(null);
        check(deskSignature(state())===both&&!state().openPorts.size,'从分组改用单件时状态不符');
        Ah.select(fan);check(state().blocked?.includes(a.slice(5)+' 号'),'漏检前一路');
        flip(a);Ah.select(fan);check(state().blocked?.includes(b.slice(5)+' 号'),'漏检后一路');
        deskBatch('back','fan');
        check(deskSignature(state())===base,'回装风扇前应接好最后一个插头');
      }
    });
  });

  test(storage+' 松开侧钉后接线须先稳住架体，归还借件保留原空位和原松头',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,jumpToStop,deskBatch,cablePick,state,deskSignature}=ports;
      const frame='fanframe-1',fan='fan-8',head='wire-29/lift';
      jumpToStop(1);Ah.select(fan);Ah.singlePart();
      cablePick(head);Ah.togglePart();Ah.select(null);
      Ah.select(frame);Ah.togglePart();
      const partial=deskSignature(state());
      deskBatch('back','wire');
      const note=document.querySelector('#desk-result:not([hidden]),#notice.shown')?.textContent;
      if(deskSignature(state())!==partial||!note?.includes('锁紧风扇架')||!note.includes('29 号线'))
        throw Error('在座未固定时线缆组误接主板端 '+note);
      deskBatch('out','backplane');
      if(!state().removed.has(frame))throw Error('没有借走整架');
      deskBatch('back','backplane');
      if(deskSignature(state())!==partial||state().borrowedMounts.size||state().openPorts.size)
        throw Error('把借架前已取下的风扇误判为新工序');
      Ah.select(frame);
      for(let i=0;i<4;i++)Ah.togglePart();
      deskBatch('back','wire');
      if(!state().flags[frame+'/guide']||state().flags[head]||state().openPorts.has(head))
        throw Error('架体微抬后仍无法主动接回 29 号');
    });
  });

  test(storage+' 悬空接头只能留在实际空位下，直接装架时也须接好其余通道',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,jumpToStop,deskBatch,cablePick,state,currentOp}=ports;
      const frame='fanframe-1';
      jumpToStop(1);Ah.select('fan-8');Ah.singlePart();Ah.select(null);
      deskBatch('out','fanframe');Ah.select(frame);Ah.togglePart();
      const plug=n=>{
        cablePick('wire-'+n+'/lift');
        if(state().blocked)throw Error(state().blocked);
        Ah.togglePart();Ah.select(null);
      };
      for(const n of [30,31,32,33,34,35])plug(n);
      Ah.select(frame);
      if(!currentOp(state())?.fanPlugs||currentOp(state()).flags['wire-36/lift']!==0)
        throw Error('风扇 5 仍在架内时不能带着松开的 36 号插头落架');
      plug(36);Ah.select(frame);
      if(currentOp(state())?.key!==frame+'/guide'||state().blocked)throw Error('风扇 8 空位未允许落架');
      for(let i=0;i<5;i++)Ah.togglePart();
      if(state().cursor[frame]||state().flags[frame+'/guide']||!state().flags['wire-29/lift'])
        throw Error('架未落到底或提前插回 29 号');
      plug(29);Ah.select('fan-8');
      if(state().blocked)throw Error(state().blocked);
      for(const n of [5,6,7]){Ah.select('fan-'+n);Ah.singlePart();Ah.select(null)}
      Ah.select(frame);Ah.singlePart();Ah.select(frame);Ah.togglePart();
      if(!currentOp(state())?.fanPlugs||Object.keys(currentOp(state()).flags).length!==8)
        throw Error('后排全空时漏接原先在位的八个插头');
      Ah.singlePart();
      for(let n=29;n<=36;n++)if(state().flags['wire-'+n+'/lift'])throw Error('装架后仍松脱 '+n);
    });
  });

  test(storage+' 线身按实际可达方向接回单端，移开遮挡后可从同一状态继续拆整线',async t=>{
    const page=await open(t,storage);
    const button=page.locator('#inspector #single-part');
    for(const n of storage==='raid'?[44,45]:[42]){
      const id='wire-'+n,end=id+(n===42?'/pull':'/lift'),other=id+(n===42?'/lift':'/pull');
      const before=await page.evaluate(({n,id,end,other})=>{
        const {Ah,state,currentOp,deskSignature,jumpToStop,cablePick}=ports;
        jumpToStop(1);
        if(n===42){Ah.select('fanframe-1');Ah.singlePart()}
        Ah.select(id);
        const hint=document.querySelector('#inspector .warning')?.innerText;
        if(!hint?.includes(n===42?'41 号':'风扇架'))throw Error(id+' 未指明整根拆线的遮挡物 '+hint);
        const prior=deskSignature(state());
        cablePick(end);
        for(let j=0;j<2&&!state().flags[end];j++)Ah.togglePart();
        cablePick(other);
        if(!state().blocked||!currentOp(state())?.remove)throw Error('独立选择另一端应保留其原有保护');
        cablePick('');
        if(currentOp(state())?.remove||!state().flags[end]||state().flags[other])throw Error('线身未指向唯一待接端');
        return prior;
      },{n,id,end,other});
      // Only one accessible end is loose. The step and whole-cable
      // plans are identical, so keep just the specific connector action.
      assert.equal(await button.count(),0);
      const step=page.locator('#work-step');
      assert.equal((await step.textContent()).trim(),(await page.locator('#inspector #toggle').textContent()).trim());
      await step.click();
      await page.waitForFunction(()=>ports.ready());
      assert.equal(await page.evaluate(()=>ports.deskSignature(ports.state())),before);
      await page.evaluate(({n,end})=>{
        const {Ah,state,currentOp,cablePick}=ports;
        cablePick(end);
        for(let j=0;j<2&&!state().flags[end];j++)Ah.togglePart();
        for(const part of [...(n===42?[]:['fanframe-1']),...(n===44?[]:['wire-44']),...(n===42?['wire-45','wire-41']:[])]){
          Ah.select(part);Ah.singlePart();
          if(!state().removed.has(part))throw Error(part+' 未移开');
        }
        cablePick(end);
        if(!state().flags[end]||currentOp(state())?.remove||state().blocked)throw Error('独立选择已拔的一头仍应允许接回');
      },{n,end});
      assert.equal(await button.innerText(),'拆下整线');
      assert.equal(await page.locator('#work-piece').innerText(),'拆下整线');
      await button.click();
      await page.waitForFunction(()=>ports.ready());
      assert.ok(await page.evaluate(id=>ports.state().removed.has(id),id));
    }
  });

  test(storage+' 只松一端时，线身可原样接回，下一端已露出时仍继续拆线',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,state,deskSignature,jumpToStop,cablePick,currentOp,pieceAction}=ports;
      const flip=flag=>{
        cablePick(flag);
        for(let i=0;i<2&&!state().flags[flag];i++)Ah.togglePart();
        if(!state().flags[flag])throw Error(flag+' 未拔开 '+state().blocked);
      };
      const cases=[[1,'wire-8/lift'],[1,'wire-9/lift'],[1,'wire-19/lift'],[1,'wire-43/pull'],
        [1,'gpu-1/plug'],[2,'wire-1/pull'],[1,'wire-29/lift']];
      for(const [stop,flag] of cases){
        jumpToStop(stop);
        if(flag==='wire-29/lift'){Ah.select('fan-8');Ah.singlePart();Ah.select(null)}
        const before=deskSignature(state());
        flip(flag);cablePick('');
        if(state().blocked||currentOp(state())?.flags[flag]!==0||pieceAction(state())!=='back')
          throw Error(flag+' 不应先要求移走其他部件 '+state().blocked);
        Ah.singlePart();
        if(deskSignature(state())!==before)throw Error(flag+' 接回后误动其他端口或共享游标');
      }
      jumpToStop(2);flip('wire-8/lift');cablePick('');
      if(state().blocked||currentOp(state())?.key!=='wire-8/clipB'||pieceAction(state())!=='out')
        throw Error('卡端已露出却改成回插主板端');
      Ah.singlePart();
      if(!state().removed.has('wire-8'))throw Error('未沿已打开的通路拆完整线');
    });
  });

  test(storage+' 43 号待机线保留主板插头，子板放平锁好前不得接回板端',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,state,jumpToStop,cablePick}=ports,board='daughter-1',wire='wire-43';
      const press=id=>{Ah.select(id);if(state().blocked)throw Error(state().blocked);Ah.togglePart();Ah.select(null)};
      const pending=()=>{
        cablePick(wire+'/pull');
        if(!state().blocked?.includes('放平并锁定'))throw Error('子板还未锁定就允许回插 43');
        Ah.select(null);
      };
      jumpToStop(3);
      if(state().removed.has(wire)||state().flags[wire+'/lift']||!state().flags[wire+'/pull'])
        throw Error('仅为移板而拆掉整根 43 号线');
      pending();
      cablePick(wire+'/lift');Ah.togglePart();Ah.togglePart();Ah.select(null);
      if(!state().flags[wire+'/lift'])throw Error('移板后不能处理独立的 JPW_STBY1');
      press(board);press(board);pending();
      for(const n of ['wire-10','wire-9','wire-20'])if(state().flags[n+'/pull']){
        if(state().removed.has(n)||state().flags[n+'/lift'])throw Error('移板误拆主板端 '+n);
        cablePick(n+'/pull');Ah.togglePart();Ah.select(null);
      }
      press(board);pending();press(board);
      cablePick(wire+'/pull');
      if(state().blocked)throw Error(state().blocked);
      Ah.togglePart();
      if(state().flags[wire+'/pull']||!state().flags[wire+'/lift'])throw Error('未单独接回待机线子板端');
    });
  });

  test(storage+' Y 线两端可原样接回，第三端有手位时仍能按线身继续拆',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,state,cablePick,currentOp,pieceAction,deskSignature,jumpToStop,deskBatch}=ports;
      const clear=cards=>{
        deskBatch('out','brace');deskBatch('out','bridge');
        for(const n of cards){Ah.select('gpu-'+n);Ah.singlePart()}
        Ah.select(null);
      };
      for(const [n,branch,cards] of [[21,'liftB',[2]],[25,'lift',[]],[28,'liftB',[5,6,7]]]){
        const id='wire-'+n,power='gpu-'+(n-20)+'/plug';
        jumpToStop(1);if(cards.length)clear(cards);
        const initial=deskSignature(state());
        for(const reverse of [false,true]){
          const pair=[id+'/'+branch,power];
          for(const flag of reverse?pair.reverse():pair){
            cablePick(flag);Ah.togglePart();Ah.togglePart();
            if(!state().flags[flag])throw Error('端点不可达 '+flag+' '+state().blocked);
          }
          Ah.select(null);Ah.select(id);
          if(state().blocked||pieceAction(state())!=='back'||currentOp(state()).flags[id+'/'+branch]!==0)
            throw Error('未先接回已松的主板分支 '+id);
          if(reverse)Ah.togglePart();
          Ah.singlePart();
          if(deskSignature(state())!==initial)throw Error('两端归位改变其他部件 '+id);
        }
      }
      jumpToStop(1);
      for(const key of ['gpu-5/plug','wire-25/lift']){cablePick(key);Ah.togglePart();Ah.togglePart()}
      clear([6]);Ah.select('wire-25');
      if(state().blocked||currentOp(state()).key!=='wire-25/clipB'||pieceAction(state())!=='out')
        throw Error('PWR12 已露出，应仍可沿拆卸方向解锁');
    });
  });

  test(storage+' 手动接回再拔开的插头不跟无关分组归还，另一自动端仍会接回',async t=>{
    const page=await open(t,storage);
    await page.evaluate(raid=>{
      const {Ah,state,deskBatch,jumpToStop,cablePick}=ports;
      const jobs=[['bpframe','bpframe-1','wire-39/pull','wire-40/pull']];
      if(raid)jobs.push(['raid','raid-1','wire-44/lift','wire-45/lift']);
      for(const [kind,support,...ends] of jobs)for(const flag of ends)for(const piece of [false,true]){
        jumpToStop(1);deskBatch('out',kind);Ah.select(support);Ah.singlePart();
        const peer=ends.find(k=>k!==flag);
        if(state().removed.has(support)||!ends.every(k=>state().autoParts.has(k)&&state().flags[k]))
          throw Error('没有独立装回支撑件 '+support);
        if(piece){Ah.select(flag.split('/')[0]);Ah.singlePart()}
        else{cablePick(flag);Ah.togglePart()}
        if(state().flags[flag]||state().autoParts.has(flag)||!state().autoParts.has(peer)||!state().flags[peer])
          throw Error('手动接回一端时没有独立交接 '+flag);
        cablePick(flag);
        for(let i=0;i<2&&!state().flags[flag];i++)Ah.togglePart();
        if(!state().flags[flag])throw Error('不能单独重新拔开 '+flag);
        Ah.select(null);deskBatch('out','psu');deskBatch('back','psu');
        if(!state().flags[flag]||state().flags[peer]||ends.some(k=>state().autoParts.has(k)))
          throw Error('装回电源时借用端与手动端混淆 '+flag);
      }
    },storage==='raid');
  });
}

test('子板借用已理开的 J17 或 J18，按原停放位置或用户最后一次操作归还',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>{
    const {Ah,state,deskBatch,deskSignature,jumpToStop,cablePick}=ports;
    const keys=['wire-44/park','wire-45/park'];
    function position(count){
      for(const key of [...keys].reverse().filter(k=>state().flags[k]).concat(keys.slice(0,count))){
        cablePick(key);
        if(state().blocked)throw Error(key+' '+state().blocked);
        Ah.togglePart();Ah.select(null);
      }
    }
    function check(expected){
      if(deskSignature(state())!==expected||keys.some(k=>state().openPorts.has(k)||state().autoParts.has(k)))
        throw Error('理线状态没有按端点恢复 '+keys.map(k=>+!!state().flags[k]));
    }
    for(const count of [1,2]){
      for(const group of ['daughter','battery','riser']){
        jumpToStop(2);position(count);
        const start=deskSignature(state());
        deskBatch('out',group);
        if(!state().removed.has('daughter-1')||keys.some(k=>!state().flags[k]))throw Error('没有避开子板');
        deskBatch('back',group);check(start);
      }
      jumpToStop(2);position(count);
      const start=deskSignature(state());
      deskBatch('out','fanframe');deskBatch('out','daughter');
      deskBatch('back','fanframe');deskBatch('back','daughter');check(start);
      // A new manual choice while the tray is off supersedes the old one.
      position(2-count);deskBatch('out','daughter');position(count);
      deskBatch('back','daughter');check(start);
      deskBatch('out','daughter');deskBatch('back','raid');
      if(state().removed.has('raid-1')||keys.some(k=>state().flags[k]||state().openPorts.has(k)))
        throw Error('装回 S8 时没有取回插头');
    }
  });
});

for(const storage of ['direct','raid'])test(storage+' 桌上延长线先装盲插座和压片，再提示托回机架接主板端',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,state,cablePick,jumpToStop}=ports,frame='fanframe-1';
    for(const [i,slot] of [4,8,3,7,2,6,1,5].entries()){
      const id='wire-'+(29+i),plug=id+'/lift',seat=id+'/pull',lock=id+'/lock/b';
      const check=(ok,why)=>{if(!ok)throw Error(id+' '+why+' / '+state().blocked)};
      jumpToStop(1);
      for(const item of [frame,'fan-'+slot,id]){
        Ah.select(item);Ah.singlePart();
        check(state().removed.has(item),'未能独立拆下 '+item);
      }
      Ah.select(id);Ah.togglePart();cablePick(plug);
      check(!state().removed.has(id)&&state().flags[seat]&&state().flags[lock]&&
        state().blocked?.includes((29+i)+' 号线的盲插座从下方推入导槽'),'盲插座未就位却要求托架');
      cablePick(seat);Ah.togglePart();cablePick(plug);
      check(!state().flags[seat]&&state().flags[lock]&&state().blocked?.includes('拧紧 '+(29+i)+' 号线'),'漏报压片');
      cablePick(lock);Ah.togglePart();
      check(state().cableEnd===plug&&ports.currentOp(state()).key===id+'/a'&&!ports.currentOp(state()).remove,'刚锁住压片又提示拆线');
      check(!state().flags[lock]&&state().flags[plug]&&state().blocked?.includes('托回机箱上方'),'线座已固定仍阻止托架');
      Ah.select(frame);Ah.togglePart();cablePick(plug);
      check(!state().blocked,'微抬后不可接回');
      Ah.togglePart();check(!state().flags[plug],'主板端未插回');
    }
  });
});

for(const storage of ['direct','raid']){
  test(storage+' 借用主板或支架后，进风线保留手动收线、布线和接回方向',async t=>{
    const page=await open(t,storage);
    await page.evaluate(raid=>{
      const {Ah,state,deskBatch,jumpToStop,cablePick,currentOp,deskSignature}=ports;
      const probe='inlet-1',key=probe+'/plug',route=probe+'/route';
      function plug(k){
        cablePick(k);
        if(state().blocked||currentOp(state())?.key!==k)throw Error(k+' '+state().blocked);
        Ah.togglePart();Ah.select(null);
      }
      function roundTrip(kind,action){
        const before=deskSignature(state());
        deskBatch('out',kind);
        if(!state().removed.has(kind+'-1'))throw Error('无法移出 '+kind);
        deskBatch('back',kind);Ah.select(probe);
        if(deskSignature(state())!==before||currentOp(state())?.key!==action||state().blocked)
          throw Error(kind+' 归还后误改进风线或方向 '+state().cursor[probe]);
        Ah.select(null);
      }
      jumpToStop(1);
      for(const id of ['fanframe-1','wire-44','wire-45',...raid?[]:['wire-41']]){
        Ah.select(id);Ah.singlePart();Ah.select(null);
        if(!state().removed.has(id))throw Error('未让出测温线路径 '+id);
      }
      plug(key);plug(route);
      roundTrip('bpframe',route);
      plug(route);
      roundTrip('main',key);roundTrip('bpframe',key);
      plug(key);
      if(state().flags[key]||state().flags[route])throw Error('未复位 JIPMB1');
    },storage==='raid');
  });

  test(storage+' 子板先归还时，保留仍在工作台的前舱和原先手动拔开的卡端',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,state,deskBatch,jumpToStop,deskSignature}=ports;
      for(const stop of [1,2])for(const group of ['bpframe','cage']){
        jumpToStop(stop);Ah.select('fanframe-1');Ah.singlePart();Ah.select(null);
        if(!state().removed.has('fanframe-1'))throw Error('未单独移开风扇架');
        const start=deskSignature(state());
        deskBatch('out','daughter');deskBatch('out',group);
        if(!state().removed.has(group+'-1')||!state().removed.has('daughter-1'))throw Error('未按序移出两组');
        deskBatch('back','daughter');
        if(state().removed.has('daughter-1')||!state().removed.has(group+'-1')||!state().removed.has('bpframe-1'))
          throw Error('装回子板时带回了仍在维修的前舱 '+group);
        deskBatch('back',group);
        if(deskSignature(state())!==start||state().autoParts.size||state().openPorts.size)
          throw Error('未精确还原手动拔头、理线或借用状态 '+group);
      }
    });
  });
}

test('RAID 风扇架离机，先还支架仅恢复子板仍在借用的卡端停放',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>{
    const {Ah,state,jumpToStop,deskBatch,deskSignature}=ports;
    const leads=['wire-44','wire-45'];
    for(const stop of [1,2])for(const alreadyOut of [[],leads.slice(0,1),leads]){
      jumpToStop(stop);deskBatch('out','fanframe');
      for(const id of alreadyOut){
        Ah.select(id);Ah.singlePart();Ah.select(null);
        if(!state().removed.has(id))throw Error('整束未留在桌上 '+alreadyOut);
      }
      const before=deskSignature(state());
      deskBatch('out','daughter');
      const loan=deskSignature(state()),portsBefore=[...state().openPorts.keys()].sort().join();
      deskBatch('out','bpframe');deskBatch('back','bpframe');
      if(deskSignature(state())!==loan||[...state().openPorts.keys()].sort().join()!==portsBefore)
        throw Error('还支架后没有恢复原停放方向 '+alreadyOut);
      for(const id of leads)if(!!state().flags[id+'/park']!==!alreadyOut.includes(id))
        throw Error('只应停放原先为子板理开的插头 '+id);
      deskBatch('back','daughter');
      if(deskSignature(state())!==before||state().autoParts.size||state().openPorts.size)
        throw Error('归还子板后改变了原先留桌的整束或手动松开的卡端 '+alreadyOut);
    }
  });
});

for(const storage of ['direct','raid']){
  test(storage+' 测温线只须让出风扇架，收放不牵动数据线和供电端',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,jumpToStop,state,operationGraph,deskBatch,cablePick,deskSignature,currentOp}=ports;
      const plug='inlet-1/plug',route='inlet-1/route',frame='fanframe-1';
      function step(key){
        cablePick(key);
        if(state().blocked||currentOp(state())?.key!==key)throw Error(key+' '+state().blocked);
        Ah.togglePart();Ah.select(null);
      }
      for(const install of [false,true]){
        const graph=operationGraph(install),guide=graph.owners.get('inlet-1').find(n=>n.op.key===route);
        const blockers=[...(install?guide.next:guide.prev)].map(n=>n.op.part);
        if(!blockers.includes(frame)||blockers.some(id=>id.startsWith('wire-')))
          throw Error('进风线与数据线不共用穿线通道 '+blockers);
      }
      jumpToStop(1);
      step(plug);cablePick(route);
      if(!state().blocked?.includes('风扇架'))throw Error('未清空风扇导轨就收线');
      Ah.select(null);deskBatch('out','fanframe');step(route);
      const coiled=deskSignature(state());
      if(!state().flags[route]||state().removed.size!==2)throw Error('收线不应拆其他部件');
      for(const kind of ['bpframe','main']){
        deskBatch('out',kind);
        if(!state().removed.has(kind+'-1'))throw Error('未实际移出 '+kind);
        deskBatch('back',kind);
        if(deskSignature(state())!==coiled)throw Error('归还时改变已收好的测温线 '+kind);
      }
      deskBatch('back','fanframe');
      if(state().flags[route]||!state().flags[plug]||state().removed.size!==1)
        throw Error('托回风扇架应先沿壁布线，但不代接原先手拔的 JIPMB1');
      step(plug);
      if(state().flags[plug]||state().cursor['inlet-1'])throw Error('JIPMB1 未就位');
    });
  });
}

test('直连 41 两头各自插拔，只有整束与 45 号线按上下层取放',async t=>{
  const page=await open(t,'direct');
  await page.evaluate(()=>{
    const {Ah,jumpToStop,state,operationGraph,cablePick,currentOp,deskSignature,deskBatch}=ports;
    const w='wire-41',a=w+'/liftA',b=w+'/liftB',frame='fanframe-1';
    function check(ok,message){if(!ok)throw Error(message+' '+currentOp(state())?.key+' '+(state().blocked||''))}
    function press(k){
      const before=!!state().flags[k];cablePick(k);
      for(let i=0;i<2&&!!state().flags[k]===before;i++){
        check(!state().blocked,'被别的端点拦住 '+k);
        Ah.togglePart();
      }
      check(!!state().flags[k]!==before,'未改变端点 '+k);Ah.select(null);
    }
    function take(id){
      const was=state().removed.has(id);
      Ah.select(id);Ah.singlePart();Ah.select(null);
      check(state().removed.has(id)!==was,'没有搬动整件 '+id);
    }
    for(const install of [false,true]){
      const graph=operationGraph(install),move=id=>graph.owners.get(id).find(n=>n.op.move);
      const crossing=install?move(w).next:move(w).prev;
      check(crossing.has(move('wire-45')),'整线缺失上下层依赖');
      for(const k of [a,b])for(const node of graph.ports.get(k)){
        const adjacent=[...node.prev,...node.next];
        check(!adjacent.some(n=>n.id==='wire-45'),'单头错误依赖 45 号 '+k);
      }
    }
    jumpToStop(1);cablePick(b);
    check(state().blocked?.includes('风扇架'),'背板端未要求清空导轨');press(a);press(a);
    for(const loose of [[a],[b],[a,b]]){
      jumpToStop(1);take(frame);
      for(const key of loose)press(key);
      const start=deskSignature(state());
      if(loose.length===2){
        Ah.select(w);
        check(currentOp(state()).move&&state().blocked?.includes('45'),'上层整束在位时允许抽走 41');
      }
      deskBatch('out','bpframe');deskBatch('back','bpframe');
      check(deskSignature(state())===start,'支架借还改变 SATA 端点');
      for(const id of ['wire-44','wire-45','wire-45','wire-44'])take(id);
      check(deskSignature(state())===start,'整束回装改变原先的 SATA 松头');
      Ah.select(frame);
      check(!!state().blocked===loose.includes(b),'装架应只要求 41 的背板端');
      for(const key of loose)press(key);
      check(!state().flags[a]&&!state().flags[b]&&!state().cursor[w],'未准确复位');
    }
  });
});

for(const storage of ['direct','raid']){
  test(storage+' Y 形线先接任一主板口再选线身，手动装完显卡后恢复完整装机',async t=>{
    const page=await open(t,storage);
    const result=await page.evaluate(raid=>{
      const {Ah,jumpToStop,cablePick,currentOp,state,deskSignature,pieceAction}=ports;
      jumpToStop(0);
      const home=deskSignature(state());
      jumpToStop(2); // All eight Y cables remain in place, with their card ends out.
      const failure=[];
      const fit=id=>{Ah.select(id);Ah.singlePart();Ah.select(null)};
      for(let n=1;n<=8;n++){
        const id='wire-'+(20+n);
        for(const end of ['/lift','/liftB']){
          cablePick(id+end);Ah.togglePart();Ah.togglePart();Ah.select(null);
        }
        cablePick(id+(n%2?'/lift':'/liftB'));Ah.togglePart();Ah.select(null);
        Ah.select(id);Ah.togglePart();
        const s=state();
        if(s.cursor[id]!==10||currentOp(s)?.key!=='gpu-'+n+'/plug'||s.flags[id+'/lift']||s.flags[id+'/liftB'])
          failure.push([id,s.cursor[id],currentOp(s)?.key]);
        Ah.select(null);
      }
      // A group restore would mask a stale cable cursor. Fit every item by hand.
      for(let n=1;n<=8;n++)fit('gpu-'+n);
      for(let n=1;n<=12;n++)fit('bridge-'+n);
      for(let n=1;n<=8;n++)fit('gpu-'+n);
      fit('nic-1');cablePick('nic-1/plug');Ah.togglePart();Ah.select(null);
      if(raid){
        fit('raid-1');
        for(const end of ['wire-44/lift','wire-45/lift']){
          cablePick(end);Ah.togglePart();Ah.select(null);
        }
      }
      fit('brace-1');fit('cover-1');
      const same=deskSignature(state())===home;
      fit('cover-1');
      for(let n=21;n<=28;n++){
        const id='wire-'+n;
        Ah.select(id);
        if(state().cursor[id]||pieceAction(state())!=='out')failure.push([id,state().cursor[id],pieceAction(state())]);
        Ah.select(null);
      }
      return {failure,same};
    },storage==='raid');
    assert.deepEqual(result,{failure:[],same:true});
  });
}

for(const storage of ['direct','raid']){
  test(storage+' 支架暂借供电线背板端时，线身只提示可达的主板端',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,state,deskBatch,currentOp,cablePick,jumpToStop,deskSignature,pieceAction}=ports;
      const check=(ok,msg)=>{if(!ok)throw Error(msg+' '+currentOp(state())?.key+' '+state().blocked)};
      for(const id of ['wire-39','wire-40']){
        const a=id+'/lift',b=id+'/pull',clip=id+'/clipA';
        jumpToStop(1);const home=deskSignature(state());
        deskBatch('out','bpframe');
        for(const phase of ['away','loose']){
          if(phase==='loose'){Ah.select('bpframe-1');Ah.togglePart();Ah.select(null)}
          check(state().autoParts.has(b)&&!state().flags[a]&&state().flags[b],'未仅借用背板端');
          const before=deskSignature(state());
          cablePick(b);check(!currentOp(state()).remove&&state().blocked?.includes('支架'),'单点背板端时失去原方向或允许压入');
          cablePick('');
          check(!state().blocked&&currentOp(state()).key===clip&&pieceAction(state())==='out','线身没有指向主板端');
          Ah.togglePart();
          check(!state().blocked&&state().flags[clip]&&currentOp(state()).key===id+'/a','没有单独松开主板端卡扣');
          Ah.select(null);
          check(deskSignature(state())===before&&state().autoParts.has(b),'放开弹片改变了借用方向');
        }
        deskBatch('back','bpframe');
        check(deskSignature(state())===home,'仅按压后归还支架没有恢复原机');
        jumpToStop(1);deskBatch('out','bpframe');Ah.select(id);
        Ah.togglePart();Ah.togglePart();Ah.select(null);
        check(state().flags[b]&&state().flags[a]&&!state().flags[clip],'不能沿线身拔下主板端');
        deskBatch('back','bpframe');
        check(state().flags[a]&&!state().flags[b],'归还支架错误收回由用户拔下的主板端');
      }
    });
  });
}

test('直连仅开盖，选择 41 线身可先操作主板端，背板端仍受风扇架保护',async t=>{
  const page=await open(t,'direct');
  await page.evaluate(()=>{
    const {state,Ah,jumpToStop,deskSignature,currentOp,cablePick}=ports;
    const id='wire-41',a=id+'/liftA',b=id+'/liftB';
    jumpToStop(1);const home=deskSignature(state());
    cablePick(b);
    if(!state().blocked?.includes('风扇架'))throw Error('背板端失去保护');
    cablePick('');
    if(state().blocked||currentOp(state()).key!==id+'/clipA')throw Error('线身没有指向主板端');
    Ah.togglePart();
    if(!state().flags[id+'/clipA']||currentOp(state()).key!==id+'/a')throw Error('未松开主板端锁片');
    Ah.select(null);
    if(deskSignature(state())!==home)throw Error('松开弹片没有回到原状态');
    Ah.select(id);Ah.togglePart();Ah.togglePart();Ah.select(null);Ah.select(id);
    if(!state().flags[a]||state().flags[b]||state().blocked||currentOp(state()).remove||currentOp(state()).key!==id+'/a')
      throw Error('应只待接回主板端');
    Ah.togglePart();Ah.select(null);
    if(deskSignature(state())!==home)throw Error('主板端未复位');
    Ah.select('fanframe-1');Ah.singlePart();Ah.select(id);
    if(state().blocked||currentOp(state()).key!==id+'/clipB')throw Error('背板端通路恢复后未沿正常顺序');
  });
});


for(const storage of ['direct','raid'])test(storage+' 桌面逐步装好八只风扇线座后指向主板端，重选线身仍能拆座',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,state,cablePick,jumpToStop,currentOp,pieceAction,deskSignature}=ports;
    jumpToStop(5);
    for(let i=29;i<=36;i++){
      const id='wire-'+i,a=id+'/lift',b=id+'/pull',lock=id+'/lock/b';
      const check=(ok,msg)=>{if(!ok)throw Error(id+' '+msg+' '+currentOp(state())?.key+' '+state().blocked)};
      Ah.select(id);
      for(const key of [id+'/grip',id+'/b',lock]){
        check(!state().blocked&&currentOp(state()).key===key&&!currentOp(state()).remove,'线座回装步骤错误');
        Ah.togglePart();
      }
      const ready=deskSignature(state());
      check(state().cursor[id]===1&&state().cableEnd===a&&state().flags[a]&&!state().flags[b]&&!state().flags[lock],
        '压片拧好后未保持在架状态');
      check(!currentOp(state()).remove&&currentOp(state()).key===id+'/a'&&state().blocked&&pieceAction(state())!=='out',
        '下一步错误反向拆座');
      Ah.togglePart();check(deskSignature(state())===ready,'连续按下一步误松压片');
      cablePick('');
      check(currentOp(state()).key===lock&&currentOp(state()).remove&&pieceAction(state())==='out'&&!state().blocked,
        '重选线身不能独立松压片');
      Ah.togglePart();check(state().flags[lock],'未能主动松开压片');
      cablePick(lock);Ah.togglePart();check(deskSignature(state())===ready,'再次锁紧未复原');
      Ah.select(null);
    }
  });
});

for(const storage of ['direct','raid'])test(storage+' 子板在桌上时可反复单取底面线，托回子板后才接剩余端',async t=>{
  const page=await open(t,storage);
  await page.evaluate(raid=>{
    const {Ah,jumpToStop,state,currentOp,cablePick,pieceAction,deskSignature}=ports;
    const ids=raid?['wire-20','wire-9','wire-10']:['wire-9'];
    jumpToStop(3);
    const home=deskSignature(state());
    for(const id of ids){
      const parked=deskSignature(state()),a=id+'/lift',b=id+'/pull';
      const check=()=>{
        Ah.select(null);Ah.select(id);
        if(deskSignature(state())!==parked||state().blocked||pieceAction(state())!=='out'||
           currentOp(state())?.key!==id+'/clipA')throw Error('留在机内的线束不能再取 '+id);
        cablePick(b);
        if(!state().blocked?.includes('取回扩展子板'))throw Error('缺少子板仍可插 '+id);
        Ah.select(null);
      };
      const take=()=>{
        Ah.select(id);Ah.singlePart();
        if(!state().removed.has(id)||!state().flags[b])throw Error('无法单独取线 '+id);
        Ah.select(id);
      };
      take();Ah.singlePart();check();
      // The same state is reachable by returning the sleeve and explicitly
      // mating only the source, or by trying that source without moving it.
      take();Ah.togglePart();cablePick(a);Ah.togglePart();check();
      cablePick(a);Ah.togglePart();Ah.togglePart();
      if(!state().flags[a]||!state().flags[b])throw Error('不能独立拔开主板端 '+id);
      Ah.select(null);cablePick(a);Ah.togglePart();check();
      take();Ah.select(null);
    }
    for(const id of ids.slice().reverse()){Ah.select(id);Ah.singlePart()}
    if(home!==deskSignature(state()))throw Error('手动往返未回到同一预设');
    Ah.select('daughter-1');Ah.togglePart();Ah.togglePart();
    for(const id of ids.slice().reverse()){
      Ah.select(id);
      if(state().blocked||currentOp(state())?.key!==id+'/b'||pieceAction(state())!=='back')
        throw Error('支撑后未切换到底面接头 '+id);
      Ah.togglePart();
      if(state().cursor[id]||state().flags[id+'/pull'])throw Error('未接回底面端 '+id);
    }
  },storage==='raid');
});

for(const storage of ['direct','raid'])test(storage+' 单取 43 号后能先还主板端，子板在桌上、托起或未锁时可再取线',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,jumpToStop,state,currentOp,cablePick,pieceAction,deskSignature}=ports;
    const id='wire-43',board='daughter-1',a=id+'/lift',b=id+'/pull';
    function press(id){
      Ah.select(id);
      if(state().blocked)throw Error(state().blocked);
      Ah.togglePart();Ah.select(null);
    }
    function check(stage){
      const start=deskSignature(state());
      for(const manual of [false,true]){
        Ah.select(id);Ah.singlePart();Ah.select(null);
        if(!state().removed.has(id))throw Error(stage+'不能取出整条 43');
        Ah.select(id);
        if(manual){Ah.togglePart();cablePick(a);Ah.togglePart()}
        else Ah.singlePart();
        Ah.select(null);Ah.select(id);
        if(start!==deskSignature(state())||state().blocked||pieceAction(state())!=='out'||
            currentOp(state())?.key!==id+'/clipA')throw Error(stage+'未还到仅断开 STBY PWR 的状态');
        cablePick(b);
        if(!state().blocked?.includes('放平并锁定'))throw Error(stage+'允许提前插入 STBY PWR');
        Ah.select(null);
      }
    }
    jumpToStop(3);check('子板缺席');
    press(board);press(board);check('子板托起');
    for(const wire of ['wire-10','wire-9','wire-20'])if(state().flags[wire+'/pull']){
      cablePick(wire+'/pull');Ah.togglePart();Ah.select(null);
    }
    press(board);check('锁柄开启');
    press(board);cablePick(b);Ah.togglePart();Ah.select(null);
    const locked=deskSignature(state());
    if(state().flags[b]||state().cursor[id])throw Error('已锁定仍不能接回 STBY PWR');
    Ah.select(id);Ah.singlePart();Ah.select(id);Ah.singlePart();
    if(deskSignature(state())!==locked)throw Error('已锁定时整线回装漏接板端');
  });
});

for(const storage of ['direct','raid'])test(storage+' 待接端没有承接件时仍可重取 39、40 和每根 Y 线，不替用户处理缺席的端口',async t=>{
  const page=await open(t,storage);
  await page.evaluate(()=>{
    const {Ah,jumpToStop,state,currentOp,cablePick,deskSignature}=ports;
    const check=(ok,message)=>{if(!ok)throw Error(message+' '+state().blocked)};
    for(const n of [39,40,21,22,23,24,25,26,27,28]){
      jumpToStop(4);
      const id='wire-'+n,full=deskSignature(state()),y=n<29;
      for(let k=0;k<2;k++){
        Ah.select(id);Ah.singlePart();Ah.select(id);
        const held=deskSignature(state());
        check(!state().removed.has(id)&&!state().flags[id+'/lift']&&(!y||!state().flags[id+'/liftB']),
          '主板端未放回 '+id);
        check(state().blocked&&currentOp(state())?.key===(y?'gpu-'+(n-20)+'/plug':id+'/b'),'未保留最后一端 '+id);
        if(!y){
          cablePick(id+'/pull');Ah.togglePart();Ah.singlePart();
          check(held===deskSignature(state()),'指定悬空背板头却移走了整根线 '+id);
        }
        Ah.select(null);Ah.select(id);Ah.singlePart();
        check(state().removed.has(id)&&full===deskSignature(state()),'重取没有恢复原状态 '+id);
      }
    }
    // With the bracket in place, the lower feed still needs room.
    Ah.training(true,'wiring','back');Ah.training(false);
    const before=deskSignature(state());
    Ah.select('wire-39');Ah.singlePart();Ah.select('wire-39');
    check(state().blocked?.includes('40'),'先还 39 挡住了下层 40');
    Ah.singlePart();
    check(before===deskSignature(state()),'40 仍在桌上时不能撤回 39');
  });
});

test('托起子板或松开前舱支架后可撤回未接牢的 20、44、45，仍按层取放',async t=>{
  const page=await open(t,'raid');
  await page.evaluate(()=>{
    const {Ah,state,deskSignature,cablePick}=ports;
    const reach=(lesson,arrived)=>{
      Ah.reset();Ah.training(true,lesson,'out');
      for(let i=0;i<120&&!arrived(state());i++)Ah.togglePart();
      if(!arrived(state()))throw Error('未到达 '+lesson+' 的中间状态');
      Ah.training(false);Ah.select(null);
    };
    const retry=(id,port)=>{
      const start=deskSignature(state());
      Ah.select(id);Ah.singlePart();Ah.select(id);
      if(state().removed.has(id)||!state().blocked)throw Error('未暂停在受阻端 '+id);
      const mid=deskSignature(state());
      cablePick(id+'/'+port);Ah.togglePart();
      if(mid!==deskSignature(state()))throw Error('指定端口时越过机械约束 '+id);
      Ah.select(null);Ah.select(id);Ah.singlePart();
      if(start!==deskSignature(state()))throw Error('无法原路撤回 '+id+' '+state().blocked);
    };
    reach('battery',s=>s.flags['wire-10/pull']&&s.flags['daughter-1/prelift']&&!s.removed.has('daughter-1'));
    Ah.select('wire-20');Ah.singlePart();retry('wire-20','pull');
    reach('backplane',s=>s.cursor['bpframe-1']===6&&!s.removed.has('bpframe-1'));
    retry('wire-45','liftB');
    Ah.select('wire-45');Ah.singlePart();
    retry('wire-44','pull');
    reach('wiring',s=>s.removed.has('raid-1')&&s.removed.has('wire-45'));
    retry('wire-45','lift');
  });
});
