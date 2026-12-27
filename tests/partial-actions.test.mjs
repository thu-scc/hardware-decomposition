import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dir = mkdtempSync(join(tmpdir(), 'racklab-partial-'));
let browser, page;
const errors = [];
before(async () => {
  cpSync(new URL('../dist/', import.meta.url), dir, { recursive: true });
  const assets = join(dir, 'assets');
  const file = join(assets, readdirSync(assets).find(name => /^app\..+\.js$/.test(name)));
  writeFileSync(file, readFileSync(file, 'utf8').replace('function W() {', `
    window.lab={Na,procedures,fastHardware,fastSelect,cableByPart,cablePick,currentOp,operate,pieceAction,
      browsingMat,Ah,jumpToStop,deskBatch,state:()=>re};
    function W() {`));
  browser = await chromium.launch({ channel:'chrome' });
  page = await browser.newPage({ offline:true, reducedMotion:'reduce' });
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(pathToFileURL(join(dir, 'index.html')).href + '?storage=direct');
  await page.waitForFunction(() => window.lab);
});
after(async () => {
  await browser?.close();
  rmSync(dir, { recursive:true, force:true });
  assert.deepEqual(errors, []);
});

test('手选螺钉反向转动只撤销该颗，不跨拆装方向或跳回保护盖', async () => {
  await page.evaluate(() => {
    const {Na, fastHardware, currentOp, operate, pieceAction} = lab;
    for (const id of ['cover-1','brace-1','sink-1','gpu-1','drive-21','fanframe-1','riser-1']) {
      const {pr, runs} = fastHardware.parts.get(id);
      for (const group of new Set(runs.values())) {
        const q = {...Na(), selected:id};
        const apply = op => Object.assign(q, operate(q, op));
        const first = group.steps.find(a => a.flag.includes('/bolt'));
        for (const op of pr.ops.slice(0, first.op.index)) apply(op);
        if(group.spare){
          const i=q.cursor[id];
          apply(first.op);
          q.fastKey=first.flag;
          const undo=currentOp(q);
          if(undo.flags[first.flag]!==1-first.value)throw Error('挡板未使用原孔');
          apply(undo);
          if(q.cursor[id]!==i||!q.removed.has(id))throw Error('挡板螺钉误推卡体');
          continue;
        }
        apply(currentOp(q));
        // At the last installation screw the whole procedure is finished.
        if (!group.spare && first.op.index + 2 < pr.ops.length) apply(currentOp(q));
        q.fastKey = first.flag;
        const reverse = currentOp(q);
        if (reverse.remove === group.remove || reverse.flags[first.flag] !== 1-first.value)
          throw Error(id + ' 无法反向操作 ' + first.flag);
        apply(reverse);
        q.fastKey = null;
        if (currentOp(q).key !== first.op.key || pieceAction(q) !== (group.remove?'out':'back'))
          throw Error(id + ' 反向后跳到 ' + q.cursor[id] + ' ' + currentOp(q).key);
      }
    }
  });
  assert.deepEqual(await page.evaluate(() => {
    lab.jumpToStop(1);
    lab.Ah.select('sink-1');
    lab.Ah.togglePart();
    for (const number of [6,5,6]) {
      document.querySelector('#fast-pick-'+number).click();
      document.querySelector('#fast-turn:enabled').click();
    }
    return [lab.state().cursor['sink-1'], lab.currentOp(lab.state()).key,
      document.querySelector('#single-part').innerText];
  }), [2, 'sink-1/bolt6', '拆下此件']);
});

test('逆序单拔线缆或 VGA 后，按实际剩余端点继续拆下整件', async () => {
  await page.evaluate(() => {
    const {Na, procedures, cableByPart, currentOp, operate, pieceAction} = lab;
    for (const id of ['wire-21','wire-39','wire-40','wire-41','wire-42','wire-43','wire-44','wire-45']) {
      const ends = cableByPart.get(id);
      for (const end of ends) {
        const q = {...Na(), selected:id, cableEnd:end.flag};
        // In the direct configuration, SlimSAS must clear JF1 before
        // grasping the jacket can continue to the other end.
        if (id === 'wire-42') q.removed.add('wire-41').add('fanframe-1');
        const apply = () => {
          const op = currentOp(q);
          if (!op.remove || Object.entries(op.flags).some(([key,v]) => q.flags[key] === v && v))
            throw Error(id + ' 重复或反向操作 ' + op.key);
          Object.assign(q, operate(q, op));
        };
        if (end.release) apply();
        apply();
        q.cableEnd = null;
        if (id === 'wire-42' && end.flag === id + '/pull') {
          const obstructed = {...q, removed:new Set(q.removed)};
          obstructed.removed.delete('wire-41');
          const op = currentOp(obstructed);
          if (op.remove || op.flags[end.flag] !== 0) throw Error('41 号线在位时应能单独插回 JP1');
        }
        if (!q.flags[end.flag] || !q.cursor[id] || pieceAction(q) !== 'out') throw Error(end.flag);
        for (let i=0; i<procedures.get(id).split && !q.removed.has(id); i++) apply();
        if (!q.removed.has(id) || !ends.every(e => q.flags[e.flag])) throw Error(id + ' 端点未完成');
      }
    }
  });
  await page.evaluate(() => {
    const {Ah, jumpToStop, deskBatch, cablePick, state} = lab;
    function remove(id, label='拆下此件') {
      const button = document.querySelector('#single-part:enabled');
      if (button?.innerText !== label || document.querySelector('#work-piece:not([hidden])')?.innerText !== label)
        throw Error(id + ' ' + button?.innerText + ' ' + state().blocked);
      button.click();
      if (!state().removed.has(id)) throw Error(id + ' 未移出');
    }
    jumpToStop(1);
    deskBatch('out','fanframe');
    for (const id of ['wire-44','wire-45']) { Ah.select(id); remove(id); }
    cablePick('wire-41/liftB'); Ah.togglePart();
    if (!state().flags['wire-41/clipB']) throw Error('未按下 SATA 锁片');
    cablePick('wire-41/liftA');
    if (state().flags['wire-41/clipB']) throw Error('切换端点时未松开 SATA 锁片');
    Ah.togglePart(); Ah.togglePart();
    if (!state().flags['wire-41/liftA'] || state().flags['wire-41/liftB']) throw Error('SATA 端点状态');
    remove('wire-41','拆下整线');
    jumpToStop(3);
    Ah.select('wire-9'); remove('wire-9');
    Ah.select('wire-19'); remove('wire-19');
    Ah.select('riser-1');
    for (let n=0; n<4; n++) Ah.togglePart();
    cablePick('riser-1/vga'); Ah.togglePart();
    if (!state().flags['riser-1/vga'] || state().flags['riser-1/com']) throw Error('VGA 端点状态');
    remove('riser-1','拆下后置 I/O 转接板');
  });
});

test('换部件、细看或切换机架时释放手按锁片，保留螺钉和已拔端点', async () => {
  await page.evaluate(() => {
    const {Ah, jumpToStop, cablePick, state, currentOp} = lab;
    jumpToStop(1);
    for (const select of [()=>Ah.select('gpu-1'), ()=>cablePick('gpu-1/plug')]) {
      select(); Ah.togglePart();
      if (!state().flags['gpu-1/clip']) throw Error('未按下共享卡端锁舌');
      Ah.select('cover-1');
      if (state().flags['gpu-1/clip'] || state().cursor['gpu-1'] || state().cursor['wire-21'])
        throw Error('共享卡端锁舌未在两个面板同步释放');
    }
    for (const [id, key] of [['ocp-1','tab2'],['riser-1','tab2'],['nic-1','tab'],['wire-39','clipB']]) {
      const flag=id+'/'+key, end=lab.cableByPart.get(id).find(e=>e.catchKey===flag);
      cablePick(end.flag); Ah.togglePart();
      if (!state().flags[flag]) throw Error('未按下 '+flag);
      Ah.select('cover-1');
      if (state().flags[flag] || state().flags[end.flag]) throw Error('未松手 '+flag);
      cablePick(end.flag);
      if (currentOp(state()).key!==flag) throw Error('再次选择应先解锁 '+flag);
    }
    Ah.select('fan-1'); Ah.togglePart(); Ah.togglePart();
    if (!state().flags['fan-1/release2']) throw Error('未捏住两侧风扇锁片');
    Ah.toggleRack(); Ah.toggleRack();
    if (state().flags['fan-1/release'] || state().flags['fan-1/release2'] ||
        currentOp(state()).key!=='fan-1/release') throw Error('机架切换保留了手按状态');
    Ah.togglePart(); Ah.inspect(); Ah.inspect();
    if (currentOp(state()).key!=='fan-1/release') throw Error('细看后未释放风扇锁片');
    lab.deskBatch('out','fanframe');
    Ah.select('fan-4'); Ah.singlePart();
    cablePick('wire-29/lock/b'); Ah.togglePart(); Ah.select('cover-1');
    if (!state().flags['wire-29/lock/b'] || !state().flags['wire-29/lift']) throw Error('压片螺钉或插头被复位');
    jumpToStop(5);
    Ah.select('cover-1');
    if (!lab.browsingMat(state())) throw Error('未进入桌面选择');
    lab.fastSelect('lid/bolt-1');
    if (state().table || state().benchChoice || lab.browsingMat(state())) throw Error('桌面选择残留');
  });
});

test('H100 先装齐三片桥再锁紧，回装中撤销一颗无需再次拆桥', async () => {
  await page.evaluate(() => {
    const { Ah, jumpToStop, deskBatch, state, fastSelect, currentOp }=lab;
    const id='gpu-1',key=id+'/bolt-1';
    jumpToStop(1);
    deskBatch('out','brace');
    deskBatch('out','bridge');
    Ah.select(id);
    for(let i=0;i<4;i++)Ah.togglePart();
    fastSelect(key);
    if(!state().blocked?.includes('桥')||!document.querySelector('#fast-turn:disabled'))throw Error('漏装桥时允许锁紧');
    for(const n of [1,2,3]){
      Ah.select('bridge-'+n);
      Ah.singlePart();
    }
    Ah.select(id);
    for(const expected of [0,1,0]){
      fastSelect(key);
      const b=document.querySelector('#fast-turn:enabled');
      if(!b)throw Error((state().blocked||'无法回拧')+' '+currentOp(state()).key);
      b.click();
      if(state().flags[key]!==expected||lab.pieceAction(state())!=='back')throw Error('改变了安装方向');
    }
    deskBatch('back','all');
    if(state().removed.size)throw Error('未完全装回');
  });
});

test('回装途中试按另一端锁舌再松手，仍继续接回原来的插头',async()=>{
  await page.evaluate(()=>{
    const {Ah,deskBatch,cablePick,state,currentOp,pieceAction,jumpToStop}=lab;
    // An intentional refit leaves B waiting. A bracket-only loan instead
    // exposes A for removal, so use the actual partial installation here.
    for(const id of ['wire-39','wire-40']){
      jumpToStop(4);Ah.select(id);Ah.singlePart();Ah.select(id);
      const before=currentOp(state());
      if(before.remove||before.key!==id+'/b')throw Error('初始回装端错误 '+id);
      cablePick(id+'/lift');Ah.togglePart();
      if(!state().flags[id+'/clipA']||currentOp(state()).key!==id+'/a')throw Error('未按下主板端锁舌');
      Ah.select('cover-1');Ah.select(id);
      if(state().flags[id+'/clipA']||state().flags[id+'/lift']||!state().flags[id+'/pull'])throw Error('松手改变插头状态');
      if(currentOp(state()).key!==before.key||pieceAction(state())!=='back')throw Error('松手后改为拆线 '+id);
    }
    deskBatch('back','all');
  });
});
