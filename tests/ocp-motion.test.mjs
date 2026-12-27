import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

async function open(t, reducedMotion) {
  const dir = mkdtempSync(join(tmpdir(), 'racklab-ocp-'));
  t.after(() => rmSync(dir, { recursive:true, force:true }));
  cpSync(new URL('../dist/', import.meta.url), dir, {recursive:true});
  const assets = join(dir, 'assets');
  const file = join(assets, readdirSync(assets).find(n => /^app\..+\.js$/.test(n)));
  writeFileSync(file, readFileSync(file, 'utf8')
    .replace('return {tick,restore};', `
      window.flight={duration,seek(t){elapsed=t;last=undefined;return tick()}};
      return {tick,restore};`)
    .replace('  function W() {', `
      window.optical={Ah,deskBatch,scene:l,Na,I,sfpPorts,sfpFace,joints,targets,cablePick,fastSelect,
        state:()=>re,op:()=>currentOp(re),ready:()=>!P&&!re.busy,
        hit(key,step){
          if(P||re.busy||currentOp(re)?.key!==step)return;
          const canvas=document.querySelector('#stage canvas'),box=canvas.getBoundingClientRect();
          const mark=targets.get(key),v=mark.g.localToWorld(mark.point.clone()).project(o);
          for(let r=0;r<14;r++)for(let i=0;i<16;i++){
            const x=Math.round((v.x+1)*_/2+r*Math.cos(i*Math.PI/8));
            const y=Math.round((1-v.y)*m/2+r*Math.sin(i*Math.PI/8));
            const id=p.pick(x,y,_,m),surface=p.surfaceKey();
            if(key.endsWith('/bolt')?surface!==key:key.includes('/jack')?openOutlet(re,p)?.end.insert.key!==key:
               !sfpSurface(key,surface,id==='ocp-1',p.hitPoint()))continue;
            if(document.elementFromPoint(x+box.left,y+box.top)===canvas)return [x+box.left,y+box.top];
          }
        }};
      function W() {`));
  const browser = await chromium.launch({channel:'chrome'});
  t.after(() => browser.close());
  const page = await browser.newPage({offline:true,reducedMotion,viewport:{width:1280,height:720}});
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  t.after(() => assert.deepEqual(errors, []));
  await page.goto(pathToFileURL(join(dir,'index.html')).href);
  await page.waitForFunction(() => window.optical);
  return page;
}

async function clickTarget(page,key,step=key) {
  const point=await page.waitForFunction(([key,step])=>{
    const pt=optical.hit(key,step),old=optical.last;
    // The same surface may still be at its previous pixel on the first
    // frame after selection. Never borrow a sample from the last click.
    const settled=pt&&old&&pt[0]===old[0]&&pt[1]===old[1];
    optical.last=settled?null:pt;
    return settled&&pt;
  },[key,step],{timeout:7000});
  await page.mouse.click(...await point.jsonValue());
}

test('实点蓝色手拧螺钉和逐颗面板可直接松紧网卡，双口保持连接', async t => {
  const page=await open(t,'reduce'),bolt='ocp-1/bolt';
  await page.evaluate(()=>{
    const {Ah,state}=optical;
    Ah.select('ocp-1');
    if(state().labels)Ah.toggleLabels();
    Ah.view('rear');
  });
  await clickTarget(page,bolt,'ocp-1/tab1');
  const selected=()=>page.evaluate(()=>[optical.state().fastKey,optical.op()?.key,optical.state().blocked]);
  assert.deepEqual(await selected(),[bolt,bolt,null]);
  await page.locator('#fast-turn').click({timeout:3000});
  assert.deepEqual(await selected(),[null,'ocp-1/release',null]);
  await page.locator('#fast-pick-1').click({timeout:3000});
  assert.deepEqual(await selected(),[bolt,bolt,null]);
  await page.evaluate(()=>{
    const {Ah,state,cablePick}=optical;
    Ah.togglePart();
    if(state().cursor['ocp-1']||Object.entries(state().flags).some(([k,v])=>v&&k.startsWith('ocp-1/')))
      throw Error('原位锁回后网卡或光口未复位');
    Ah.togglePart();
    if(!state().flags['ocp-1/tab1'])throw Error('未按住 P1');
    optical.fastSelect('ocp-1/bolt');
    if(state().flags['ocp-1/tab1']||optical.op()?.key!=='ocp-1/bolt')throw Error('选螺钉时未放开弹片');
    cablePick('ocp-1/optic2');
    if(!state().blocked?.includes('LC'))throw Error('单独拆模块应先拔本端 LC');
  });
  await page.locator('#fast-pick-1').click({timeout:3000});
  assert.deepEqual(await selected(),[bolt,bolt,null]);
  for(const side of ['#work-piece','#single-part']){
    if(side==='#single-part'){
      await page.evaluate(()=>{optical.Ah.reset();optical.Ah.select('ocp-1')});
      await page.locator('[data-work-screw="ocp-1/bolt"]').click();
    }
    assert.equal(await page.locator(side).textContent(),'单独抽出网卡');
    await page.locator(side).click();
    assert.deepEqual(await page.evaluate(()=>{
      const {removed,flags}=optical.state();
      return [removed.has('ocp-1'),...['plug1','bail1','optic1','plug2','bail2','optic2'].map(k=>!!flags['ocp-1/'+k])];
    }),[true,false,false,false,false,false,false],'选择手拧螺钉后，整卡操作也要保留两个端口');
  }
});

test('机架中待接回 LC 时可以重新松螺钉抽卡，离座或带电时不能拧螺钉', async t => {
  const page=await open(t,'reduce');
  await page.evaluate(()=>{
    const {Ah,state,op,fastSelect}=optical,id='ocp-1',bolt=id+'/bolt';
    const step=key=>{
      if(state().blocked||op()?.key!==id+'/'+key)throw Error('无法执行 '+key+' '+op()?.key+' '+state().blocked);
      Ah.togglePart();
    };
    Ah.toggleRack();Ah.patch('lc2/near');Ah.togglePart();
    Ah.select(id);Ah.singlePart();Ah.select(id);Ah.singlePart();Ah.select(id);
    if(op()?.key!==id+'/jack2')throw Error('未保留待接回的 P2 光纤');
    fastSelect(bolt);step('bolt');step('release');
    fastSelect(bolt);
    if(state().fastKey)throw Error('网卡已退出 AIOM 插座却能锁回');
    step('grip');
    if(!state().removed.has(id)||!state().flags[id+'/plug2']||state().flags[id+'/plug1'])
      throw Error('抽卡改变了光纤连接');
    Ah.select(id);Ah.singlePart();
    for(const side of ['far','near','far']){Ah.patch('ac1/'+side);Ah.togglePart()}
    fastSelect(bolt);
    if(!state().blocked?.includes('交流电'))throw Error('接通交流电后仍可松螺钉');
    Ah.togglePart();
    if(state().flags[bolt])throw Error('带电操作改变了螺钉');
  });
});

test('工作台及机架逐帧检查 OCP、SFP28 和 LC 的独立连接', async t => {
  const page = await open(t, 'no-preference');
  await page.evaluate(() => {
    const {scene,Na,I,sfpPorts,sfpFace,joints,targets} = optical;
    const id='ocp-1',card=scene.parts.get(id);
    const mod=n=>joints.get(id+'/optic'+n).g;
    const at=node=>node.getWorldPosition(new I());
    // Exercise the physical solver independently of the course order.
    // A second loose module must stay in its pocket while the card moves.
    for(const rack of [false,true])for(const install of [false,true])
      for(const mode of ['pair','loose','bench','installed']){
        const carrier=mode==='pair'||mode==='loose';
        const home={...Na(),rack,extended:false,table:true};
        const takeCard=s=>{
          s.removed.add(id);s.flags[id+'/bolt']=s.flags[id+'/release']=1;
        };
        if(mode==='bench')takeCard(home);
        if(mode==='loose')home.flags[id+'/optic2']=1;
        const loose={...home,removed:new Set(home.removed),flags:{...home.flags}};
        if(carrier)takeCard(loose);
        else loose.flags[id+'/optic1']=1;
        const before=install?loose:home,next=install?home:loose;
        scene.update(before,true);
        const fixed=at(mod(2)),origin=at(mod(1));
        scene.update({...next,busy:true,batchMotion:{before,install,log:new Map(),single:id}});
        for(let i=0;i<=60;i++){
          flight.seek(flight.duration*i/61);
          for(const n of [1,2]){
            const m=mod(n),p=rack?targets.get('patch/lc'+n+'/near').g:joints.get(id+'/plug'+n).g;
            const here=at(m),check=(v,label)=>{
              if(!v)throw Error([mode,rack,install,i,n,label].join(' '));
            };
            check(m.visible&&p.visible,'光模块或光纤消失');
            check(at(p).distanceTo(m.localToWorld(new I(0,0,sfpFace)))<.001,'LC 脱离模块');
            if(carrier&&(n===1||mode==='pair'))
              check(here.distanceTo(card.localToWorld(new I(...sfpPorts[n-1])))<.001,'模块脱离网卡');
            if(n===2&&mode!=='pair')check(here.distanceTo(fixed)<.001,'误移动 P2');
          }
        }
        if(at(mod(1)).distanceTo(origin)<300)throw Error('P1 没有完成搬运 '+mode);
      }
    // A loose lead returns to its cabinet clip around the rear post.
    // Exercise the continuous joint independently of animation speed.
    const mat={...Na(),rack:true,extended:false,table:true};
    mat.removed.add(id);
    mat.flags[id+'/optic1']=1;
    scene.update(mat,true);
    const lead=joints.get(id+'/plug1'),near=targets.get('patch/lc1/near').g;
    let crossed=false,last=at(near);
    for(let i=1;i<=180;i++){
      lead.t=i/180;lead.apply();scene.patchwork.set(mat,false,false);
      const p=at(near);
      if(p.distanceTo(last)>110)throw Error('桌面 LC 搬运跳帧 '+[i,p.distanceTo(last)]);
      if(p.x>195&&p.x<325){
        if(p.z>-760)throw Error('桌面 LC 穿过机架后柱 '+p.toArray());
        crossed=true;
      }
      last=p;
    }
    if(!crossed||last.x>180)throw Error('桌面 LC 未回到柜后线夹');
  });
});

test('实点桌上网卡的空笼可插回带光纤的模块，另一端口保持连接', async t => {
  const page = await open(t,'reduce');
  await page.evaluate(()=>{
    const {Ah,state}=optical;
    Ah.select('ocp-1');if(state().labels)Ah.toggleLabels();Ah.singlePart();
    if(!state().removed.has('ocp-1'))throw Error('未取出 OCP 网卡');
  });
  for(const n of [1,2]){
    const pick=kind=>page.evaluate(code=>optical.cablePick(code,true),'ocp-1/'+kind+n);
    const click=async kind=>{
      const key='ocp-1/'+kind+n;
      await clickTarget(page,key);
      await page.waitForFunction(key=>optical.ready()&&optical.op()?.key!==key,key,{timeout:4000});
    };
    await pick('plug');await click('tab');await click('plug');
    await pick('optic');await click('bail');
    await clickTarget(page,'ocp-1/optic'+n);
    assert.equal(await page.evaluate(()=>optical.op().key),'ocp-1/optic'+n,'点外壳不能替用户拔模块');
    await page.locator('#work-step').click();
    await page.waitForFunction(()=>optical.ready());
    await page.evaluate(()=>optical.Ah.togglePart());
    await page.waitForFunction(()=>optical.ready());
    await pick('plug');await click('jack');
    await pick('optic');await click('cage');
    await page.evaluate(()=>{
      const {removed,flags}=optical.state();
      if(!removed.has('ocp-1'))throw Error('点空笼时误装了整张网卡');
      for(const n of [1,2])for(const key of ['plug','bail','optic'])
        if(flags['ocp-1/'+key+n])throw Error('光口未恢复 '+key+n);
    });
  }
});

test('只用视图区分别拔纤、拔模块、在笼外接纤并带纤插回，网卡留在桌上', async t => {
  const page=await open(t,'reduce');
  const choose=code=>page.locator('#work-choices [data-part-choice="'+code+'"]');
  const step=page.locator('#work-step');
  const cursor=await page.evaluate(()=>{
    const {Ah,state}=optical;
    if(state().labels)Ah.toggleLabels();
    Ah.select('ocp-1');Ah.singlePart();
    return state().cursor['ocp-1'];
  });
  for(const n of [1,2]){
    const port='ocp-1/',plug=port+'plug'+n,optic=port+'optic'+n;
    const check=async expected=>{
      const snapshot=await page.evaluate(n=>{
        const {removed,flags,cursor}=optical.state();
        const port=i=>['plug','bail','optic','tab'].map(k=>Number(!!flags['ocp-1/'+k+i])).join('');
        return [removed.has('ocp-1'),cursor['ocp-1'],port(n),port(3-n)];
      },n);
      assert.deepEqual(snapshot,[true,cursor,expected,'0000']);
    };
    await page.evaluate(()=>optical.Ah.select('ocp-1',true));
    await clickTarget(page,plug,port+'edge');
    assert.match(await step.innerText(),/LC 弹片/);
    assert.equal(await choose('optic').count(),0);
    await choose('lc').click({timeout:3000});
    await check('1000');
    await clickTarget(page,optic,port+'jack'+n);
    assert.match(await step.innerText(),/翻开.*拉环/);
    await clickTarget(page,optic,port+'bail'+n);
    await check('1000');
    assert.match(await choose('lc').innerText(),/接回光纤/);
    assert.match(await choose('optic').innerText(),/拔出光模块/);
    await choose('optic').click({timeout:3000});
    await check('1110');
    assert.match(await step.innerText(),/合上.*拉环/);
    await choose('lc').click({timeout:3000});
    await check('0010');
    assert.match(await step.innerText(),/带光纤插入/);
    // Keep a second press at the same coordinates outside the double-click guard.
    if(n===2)await page.waitForTimeout(310);
    await step.click({timeout:3000});
    await check('0000');
    assert.equal(await page.evaluate(()=>optical.state().benchChoice),'ocp-1');
  }
});

test('带纤模块只提供拔纤，两个端口都能分步操作或撤回开环', async t => {
  const page=await open(t,'reduce');
  await page.evaluate(()=>{
    const {Ah,cablePick,state}=optical,id='ocp-1';
    const button=name=>document.querySelector('#work-choices [data-part-choice="'+name+'"]');
    const run=name=>name==='step'?document.getElementById('work-step').click():button(name).click();
    for(const n of [1,2]){
      const plug=id+'/plug'+n,optic=id+'/optic'+n,bail=id+'/bail'+n;
      cablePick(optic,true);
      if(button('optic')||!state().blocked?.includes('LC'))throw Error('带纤时允许拔模块');
      run('lc');run('bail');
      if(!state().flags[plug]||!state().flags[bail]||state().flags[optic])throw Error('未单独开环');
      run('lc');
      if(state().flags[plug]||state().flags[bail]||state().flags[optic])throw Error('未合环接纤');
      run('step');run('step');
      if(!state().flags[plug])throw Error('弹片或拔纤分步失败');
      run('optic');run('optic');
      if(!state().flags[plug]||state().flags[bail]||state().flags[optic])throw Error('未把空模块装回');
      run('step');
      if(state().cursor[id]||state().flags[plug])throw Error('端口未完全复位');
    }
  });
});

test('光口快捷操作逐帧先开环再抽出、先合环再接纤，另一口不动',async t=>{
  const page=await open(t,'reduce');
  await page.evaluate(()=>{
    optical.Ah.select('ocp-1');optical.Ah.singlePart();
    optical.cablePick('ocp-1/plug2',true);
  });
  await page.emulateMedia({reducedMotion:'no-preference'});
  for(const [code,keys] of [['lc',['tab2','plug2']],['optic',['bail2','optic2']],['lc',['bail2','jack2']],['step',['cage2']]]){
    const path=await page.evaluate(code=>{
      const selector=code==='step'?'#work-step':'#work-choices [data-part-choice="'+code+'"]';
      document.querySelector(selector).click();
      return optical.state().batchMotion?.log.steps.map(a=>a.key.split('/').pop());
    },code);
    assert.deepEqual(path,keys);
    const caption=await page.locator('.actions .batch-range strong').textContent();
    assert.match(caption,/P2/);
    assert.doesNotMatch(caption,/OCP 双口光纤网卡/);
    await page.evaluate(code=>{
      const get=k=>optical.joints.get('ocp-1/'+k).t;
      for(let i=0;i<100;i++){
        flight.seek(flight.duration*i/100);
        if(['plug1','optic1','bail1'].some(k=>get(k)))throw Error('误动另一口');
        if(code==='optic'&&get('optic2')>0&&get('bail2')<.999)throw Error('先拔出了模块');
        if(code==='lc'&&get('bail2')>.001&&get('plug2')<.999)throw Error('开环接光纤');
      }
    },code);
    await page.waitForFunction(()=>optical.ready(),undefined,{timeout:7000});
  }
});

test('未展开机架也能直接抽出带线网卡，并实点桌上模块接回机柜光纤', async t => {
  const page=await open(t,'reduce');
  await page.evaluate(()=>{
    const {Ah,state}=optical;
    Ah.toggleRack();Ah.select('ocp-1');
    if(state().labels)Ah.toggleLabels();
    if(!state().rack||state().extended||state().removed.size)throw Error('机柜初始状态错误');
  });
  await page.getByRole('button',{name:/单独抽出网卡/}).first().click({timeout:5000});
  await page.waitForFunction(()=>optical.ready()&&optical.state().removed.has('ocp-1'));
  await page.evaluate(()=>{
    const {Ah,cablePick,state}=optical;
    for(const n of [1,2])for(const key of ['plug','bail','optic'])
      if(state().flags['ocp-1/'+key+n])throw Error('抽卡时误拆光口 '+key+n);
    Ah.patch('lc1/near');Ah.togglePart();
    cablePick('ocp-1/optic1');Ah.togglePart();Ah.togglePart();Ah.togglePart();
    Ah.patch('lc1/near');
    if(!state().flags['ocp-1/optic1']||state().blocked)throw Error('未取下 P1 模块 '+state().blocked);
  });
  await clickTarget(page,'ocp-1/jack1','patch/lc1/near');
  await page.waitForFunction(()=>!optical.state().flags['ocp-1/plug1'],undefined,{timeout:4000});
  await page.evaluate(()=>{
    const {Ah,cablePick,state}=optical;
    cablePick('ocp-1/optic1');Ah.togglePart();
    if(state().flags['ocp-1/optic1']||!state().removed.has('ocp-1'))throw Error('机柜光纤未随模块回笼');
    Ah.select(null);Ah.select('ocp-1');Ah.singlePart();
    if(state().removed.has('ocp-1')||state().flags['ocp-1/plug1'])throw Error('整卡回装失败');
  });
});

test('桌上两只模块都已取出，选游离 LC 可以合环接回同一端，保持模块在笼外',async t=>{
  const page=await open(t,'reduce');
  for(const n of [1,2]){
    await page.evaluate(n=>{
      const {Ah,deskBatch,cablePick,state}=optical;
      Ah.reset();deskBatch('out','ocp');Ah.tableView(true);
      if(state().labels)Ah.toggleLabels();
      cablePick('ocp-1/plug'+n,true);
    },n);
    const menu=page.locator('#work-action');
    await page.locator('#work-line:not([hidden])').waitFor({timeout:5000});
    const button=menu.locator('[data-part-choice="lc"]');
    const label='P'+n+' · 合上拉环并接回光纤';
    assert.equal(await button.innerText(),label);
    assert.equal(await page.locator('#inspector [data-part-choice="lc"]').innerText(),label);
    assert.ok(await page.locator('#work-step').isHidden());
    assert.ok(!await page.locator('#notice.shown').count());
    await button.click();
    await page.waitForFunction(()=>optical.ready());
    assert.deepEqual(await page.evaluate(n=>{
      const {removed,flags}=optical.state();
      const port=i=>['plug','bail','optic'].map(key=>!!flags['ocp-1/'+key+i]);
      return [removed.has('ocp-1'),port(n),port(3-n)];
    },n),[true,[false,false,true],[true,true,true]]);
  }
});

test('减弱动画时双击拔纤选项，后一次点击不会拔出模块',async t=>{
  const page=await open(t,'reduce');
  await page.setViewportSize({width:1024,height:640});
  for(const bench of [false,true]){
    await page.evaluate(bench=>{
      const {Ah,cablePick}=optical;
      Ah.reset();Ah.select('ocp-1',true);
      if(bench){Ah.singlePart();Ah.select('ocp-1',true)}
      cablePick('ocp-1/plug1',true);
    },bench);
    await page.locator('#work-choices [data-part-choice="lc"]').dblclick({delay:70,timeout:5000});
    await page.waitForFunction(()=>optical.ready());
    assert.deepEqual(await page.evaluate(()=>{
      const {removed,flags}=optical.state();
      return [removed.has('ocp-1'),...['plug1','bail1','optic1','plug2','bail2','optic2'].map(k=>!!flags['ocp-1/'+k])];
    }),[bench,true,false,false,false,false,false]);
  }
});
