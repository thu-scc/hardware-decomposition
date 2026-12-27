import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dir=mkdtempSync(join(tmpdir(),'racklab-bench-choices-'));
let browser;
before(async()=>{
  cpSync(new URL('../dist/',import.meta.url),dir,{recursive:true});
  const assets=join(dir,'assets');
  const file=join(assets,readdirSync(assets).find(name=>/^app\..+\.js$/.test(name)));
  writeFileSync(file,readFileSync(file,'utf8').replace('  function W() {',`
    window.benchTest={Ah,jumpToStop,deskSignature,procedures,get s(){return re},
      accessory(key){
        if(P||re.busy)return;
        const node=blankControls.get(key)?.g??l.workbench.covers.find(row=>row.key===key).q;
        const pos=new ln().setFromObject(node,true).getCenter(new I()).project(o);
        const r=e.getBoundingClientRect();
        for(const d of [0,1,-1,2,-2]){
          const x=Math.round((1+pos.x)*r.width/2)+d,y=Math.round((1-pos.y)*r.height/2);
          p.pick(x,y,r.width,r.height);
          if(p.surfaceKey()===key&&document.elementFromPoint(x+r.x,y+r.y)===e)return [x+r.x,y+r.y];
        }
      }};
    function W() {`));
  browser=await chromium.launch({channel:'chrome'});
});
after(async()=>{await browser?.close();rmSync(dir,{recursive:true,force:true})});

async function open(t,storage='raid'){
  const page=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1440,height:920}});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  t.after(async()=>{await page.close();assert.deepEqual(errors,[])});
  page.setDefaultTimeout(8000);
  await page.goto(pathToFileURL(join(dir,'index.html')).href+'?storage='+storage);
  await page.waitForFunction(()=>window.benchTest);
  return page;
}

test('点选单只保护盖或后窗 B 挡板后，左右两侧都只操作该附件',async t=>{
  const p=await open(t);
  const hit=async key=>{
    const point=await p.waitForFunction(key=>benchTest.accessory(key),key);
    await p.mouse.click(...await point.jsonValue());
  };
  await p.evaluate(()=>{
    const {Ah,jumpToStop}=benchTest;
    jumpToStop(2);
    if(benchTest.s.labels)Ah.toggleLabels();
    Ah.tableView(true);
  });
  await hit('bridge-1/cap1');
  const step=p.locator('#work-step');
  assert.match(await step.innerText(),/盖回.*NVLink A/);
  assert.equal(await p.locator('#work-choices [data-part-choice^="caps-"],#inspector [data-part-choice^="plates-"]').count(),0);
  await step.click();
  await hit('gpu-1/blankB');
  assert.match(await step.innerText(),/装入.*后窗 B/);
  await step.dispatchEvent('click');
  for(const selector of ['#work-step','#toggle'])assert.match(await p.locator(selector).innerText(),/锁紧.*后窗 B.*螺钉/);
  assert.equal(await p.locator('#work-piece:visible,#single-part').count(),0);
  const undo=p.locator('#work-choices [data-part-choice="plates-off"]');
  assert.match(await undo.innerText(),/取下.*后窗 B/);
  await undo.click();
  const read=()=>p.evaluate(()=>{
    const {s}=benchTest;
    return [s.removed.has('gpu-1'),...['bridge-1/cap1','gpu-1/blankA','gpu-1/bolt-1','gpu-1/blankB','gpu-1/bolt1'].map(k=>!!s.flags[k])];
  });
  assert.deepEqual(await read(),[true,true,false,true,false,true]);
  await p.evaluate(()=>benchTest.Ah.tableView(true));
  await hit('gpu-1/blankB');
  await step.dispatchEvent('click');
  await step.dispatchEvent('click');
  assert.deepEqual(await read(),[true,true,false,true,true,false]);
  // A fresh pick on the card body can still clear its accessories and
  // seat it. Until a bridge is installed there is only one way to undo it.
  await p.evaluate(()=>{
    const {Ah}=benchTest;
    Ah.select('gpu-1');Ah.singlePart();Ah.select('gpu-1');
  });
  assert.deepEqual(await read(),[false,false,false,true,false,true]);
  assert.equal(await p.locator('#work-piece').innerText(),'退回桌面');
  assert.equal(await p.locator('#work-choices [data-part-choice="prerequisites"]').count(),0);
});

for(const storage of ['raid','direct'])test(storage+' · 连盘抽出后可整托装回，也可单独拆盘',async t=>{
  const p=await open(t,storage);
  await p.evaluate(storage=>{
    const {Ah,deskSignature,procedures}=benchTest;
    const check=(valid,msg)=>{if(!valid)throw Error(msg)};
    const action=code=>{
      const query='[data-part-choice="drive-'+code+'"]';
      const button=document.querySelector('#work-choices '+query);
      check(button&&document.querySelector('#inspector '+query),'缺少左右共用操作 '+code);
      button.click();
    };
    for(const id of ['drive-1','drive-21']){
      const initial=deskSignature(benchTest.s);
      const held=()=>benchTest.s.removed.has(id)&&!benchTest.s.flags[id+'/ssd'];
      Ah.select(id);
      check(document.querySelector('#work-piece').textContent.includes('抽出托架并取下 SSD'),'整件拆卸没有标明会分离盘体');
      action('tray');
      check(held()&&benchTest.s.cursor[id]===4,'抽架时擅自拆盘 '+id);
      Ah.select(id);
      check(document.querySelector('#work-piece').textContent.includes('连盘装回托架'),'回装没有标明盘体会随架入仓');
      Ah.singlePart();
      check(deskSignature(benchTest.s)===initial,'整托回装后未复位 '+id);
      Ah.select(id);action('tray');Ah.select(id);action('disk');
      check(benchTest.s.flags[id+'/ssd']&&benchTest.s.cursor[id]===procedures.get(id).split,'没有单独拆盘 '+id);
      check(benchTest.s.removed.size===1,'误动了其他盘架 '+id);
      Ah.select(id,false,id+'/ssd');Ah.singlePart();
      check(held(),'装入 SSD 时还原了整托 '+id);
      Ah.select(id);Ah.singlePart();
      check(deskSignature(benchTest.s)===initial,'分开回装后未复位 '+id);
    }
    if(storage==='direct'){
      Ah.select('drive-8');
      check(!document.querySelector('#work-choices [data-part-choice^="drive-"]'),'占位空托架出现拆盘命令');
    }
  },storage);
});

for(const storage of ['direct','raid']){
  test(storage+' · 回装选项先检查空托架的导轨和转接板的后窗',async t=>{
    const page=await open(t,storage);
    await page.evaluate(()=>{
      const {Ah,jumpToStop}=benchTest;
      const button=code=>document.querySelector('#work-choices [data-part-choice="'+code+'"]');
      const missing=code=>{
        if(document.querySelector('[data-part-choice="'+code+'"]'))throw Error('不可达的操作仍可执行 '+code);
      };
      jumpToStop(5);
      for(const id of ['drive-1','drive-21']){
        Ah.select(id,true,id+'/ssd');
        missing('tray');
        if(!document.querySelector('#work-piece:not([hidden])')?.textContent.includes('将 SSD 装入托架'))
          throw Error('阻止了在桌上装盘 '+id);
        Ah.select(id,true,id+'/carrier');
        if(!button('ssd'))throw Error('空托架找不到对应盘 '+id);
      }
      for(const id of ['jumper-1','jumper-2']){
        jumpToStop(0);Ah.select(id);button('prerequisites').click();
        if(!benchTest.s.removed.has(id))throw Error('短线仍在后窗');
        Ah.select('riser-1',true);
        missing('seat-board');
        if(!button(id))throw Error('应能定位到待装短线 '+id);
      }
    });
  });
}
