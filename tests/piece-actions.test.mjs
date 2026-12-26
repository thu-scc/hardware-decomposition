import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dir = mkdtempSync(join(tmpdir(), 'racklab-piece-'));
let browser;
before(async () => {
  cpSync(new URL('../dist/', import.meta.url), dir, { recursive:true });
  const assets = join(dir, 'assets');
  const file = join(assets, readdirSync(assets).find(name => /^app\..+\.js$/.test(name)));
  // Read the actual part and joint positions only in this temporary build.
  writeFileSync(file, readFileSync(file, 'utf8').replace('  function W() {', `
    window.trayTest={Ah,piecePlan,state:()=>re};
    window.piecePose = (id,keys) => {
      const controls=keys.map(key=>joints.get(id+'/'+key));
      if(controls.every(j=>j.t===j.target))return [re.removed.has(id), ...controls.map(j=>j.t)];
    };
    function W() {`));
  browser = await chromium.launch({ channel:'chrome' });
});
after(async () => {
  await browser?.close();
  rmSync(dir, { recursive:true, force:true });
});

async function open(t, storage) {
  const page = await browser.newPage({ offline:true, reducedMotion:'reduce',
    viewport:storage==='direct'?{width:1402,height:877}:{width:1366,height:768} });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  t.after(async () => { await page.close(); assert.deepEqual(errors, []); });
  page.setDefaultTimeout(12_000);
  await page.goto(pathToFileURL(join(dir, 'index.html')).href+'?storage='+storage);
  await page.waitForFunction(() => window.piecePose);
  return page;
}
async function exitAt(page, lesson, phase, step, title) {
  await page.locator('#train').click();
  await page.locator('[data-task="'+lesson+'"][data-phase="'+phase+'"]').click();
  await page.evaluate(step => {
    for (let i=1; i<step; i++) document.querySelector('#toggle').click();
  }, step);
  assert.equal(await page.locator('.course-step h3').innerText(), title);
  await page.locator('#exit').click();
}
async function select(page, id) {
  if (await page.locator('#back').count()) await page.locator('#back').click();
  await page.locator('.part-row[data-part^="'+id.split('-')[0]+'-"]').click();
  const number = page.locator('.numbers [data-part="'+id+'"]');
  if (await number.count()) await number.click();
}
async function pose(page,id,...keys) {
  const settled = await page.waitForFunction(([id,keys]) => piecePose(id,keys), [id,keys]);
  return settled.jsonValue();
}

for(const storage of ['raid','direct'])test(storage+' · 取出的整托可原样装回，也可继续单步拆盘',async t=>{
  const p=await open(t,storage);
  await p.evaluate(()=>{
    const {Ah,piecePlan,state}=trayTest;
    const check=(ok,msg)=>{if(!ok)throw Error(msg)};
    for(const [id,steps] of [['drive-1',4],['drive-21',4],['drive-24',4],['drive-1',5],['drive-1',6],['drive-21',5]]){
      Ah.select(id);
      for(let i=0;i<steps;i++)Ah.togglePart();
      check(state().removed.has(id),'托架未抽出 '+id);
      Ah.select(null);Ah.tableView(true);Ah.hitPiece(id);
      const plan=piecePlan(state());
      check(plan?.install&&!plan.reason,'整托无法直接回装 '+id+' '+plan?.reason);
      check(![...plan.log.keys()].some(k=>/\/(ssd|retainer|bolt)/.test(k)),'擅自拆盘 '+id);
      Ah.hitPiece(id);
      check(!state().removed.has(id)&&!state().cursor[id]&&
        !Object.keys(state().flags).some(k=>k.startsWith(id+'/')&&state().flags[k]),'未恢复原装状态 '+id);
    }
    Ah.select('drive-1');
    for(let i=0;i<7;i++)Ah.togglePart();
    check(state().flags['drive-1/retainer1']&&!piecePlan(state()).install,'已松一侧卡扣时不能直接推入');
  });
});

test('背板支架未固定时，整件复位不受端点选择影响，仍可单步整理空托架', async t => {
  const p = await open(t,'direct');
  await exitAt(p,'backplane','back',4,'装回背板支架底部螺钉 × 4');
  assert.equal(await p.locator('.status').innerText(),'待固定');
  const whole = p.locator('#single-part'), step = p.locator('#toggle');
  const blocked = async () => {
    assert.equal(await whole.innerText(),'装回原位');
    assert.ok(await whole.isDisabled());
    assert.match(await p.locator('.actions .warning').innerText(),/固定硬盘背板支架/);
  };
  await select(p,'wire-39');
  for (const end of ['pull','lift','pull']) {
    await p.locator('#end-wire-39-'+end).click();
    await blocked();
    assert.equal(await step.isEnabled(),end==='lift');
    assert.deepEqual(await pose(p,'wire-39','lift','pull'),[false,0,1]);
  }
  await select(p,'drive-24');
  await blocked();
  assert.equal(await step.innerText(),'检查并转回空托架');
  await step.click();
  assert.equal(await step.innerText(),'对准 23 号盘位');
  assert.ok(await step.isDisabled());
  await blocked();

  await select(p,'bpframe-1');
  await whole.click();
  for (const [id,control] of [['wire-39',whole],['wire-40',step],['drive-24',whole],['drive-23',step]]) {
    await select(p,id);
    assert.ok(await step.isEnabled() && await whole.isEnabled(),id);
    assert.equal(await p.locator('.actions .warning').count(),0);
    await control.dispatchEvent('click');
    if (id==='drive-23') {
      assert.match(await step.innerText(),/对准 22 号盘位/);
      await whole.click();
    }
    if (id.startsWith('wire-')) assert.deepEqual(await pose(p,id,'lift','pull'),[false,0,0]);
    else assert.deepEqual(await pose(p,id,'bench','slide','handle'),[false,0,0,0]);
  }

  // A blocked manual choice must not block the normal reachable part of
  // a fan loom's procedure. It stops before disturbing the installed frame.
  await p.locator('[data-stop="1"]').click();
  await select(p,'fan-8');
  await whole.click();
  await select(p,'wire-29');
  await p.locator('#end-wire-29-lock-b').click();
  assert.ok(await step.isDisabled() && await whole.isEnabled());
  await whole.click();
  assert.deepEqual(await pose(p,'wire-29','lift','pull','lock/b'),[false,1,0,0]);
});

test('阵列卡和散热器取出后，整件按钮、动画与完成反馈只描述剩余动作', async t => {
  const p = await open(t,'raid');
  const whole = p.locator('#single-part'), status = p.locator('.status');
  const progress = p.locator('.detail-batch .batch-range span');
  for (const [lesson,id,step,total,label,pending,done,keys,from,to] of [
    ['raid','raid-1',11,1,'装入并固定 S8 空槽挡板','待装补位挡板','已固定补位挡板',['blank','bolt'],[0,1],[1,0]],
    ['paste','sink-1',10,2,'清除旧导热材料','待清理','已清除旧导热材料',['tim'],[0],[1]],
  ]) {
    await exitAt(p,lesson,'out',step,label);
    assert.equal(await status.innerText(),'已取出，'+pending);
    if(lesson==='raid'){
      for(const [width,height] of [[320,568],[390,844],[568,320],[740,360]]) {
        await p.setViewportSize({width,height});
        const clear = await status.evaluate(s=>{
          const a=s.getBoundingClientRect(), b=document.querySelector('#inspect-model').getBoundingClientRect();
          return a.right<=b.left||a.left>=b.right||a.bottom<=b.top||a.top>=b.bottom;
        });
        assert.ok(clear,'单件细看遮挡收尾状态 '+width);
      }
      await p.setViewportSize({width:390,height:844});
      await p.locator('#back').click();
      const card=p.locator('.part-row[data-part="raid-1"]');
      assert.ok(await card.evaluate(e=>{
        const a=e.getBoundingClientRect(),b=e.querySelector('.removed').getBoundingClientRect();
        return b.width>0&&b.left>=a.left&&b.right<=a.right;
      }));
      await p.setViewportSize({width:1366,height:768});
      await card.click();
    }
    assert.equal(await progress.innerText(),'已取出 1 / '+total);
    assert.equal(await whole.innerText(),label);
    assert.deepEqual(await pose(p,id,...keys),[true,...from]);

    await p.emulateMedia({reducedMotion:'no-preference'});
    const heading = await whole.evaluate(button => {
      button.click();
      return document.querySelector('.actions .batch-range strong').innerText;
    });
    assert.ok(heading.startsWith('正在'+label),heading);
    await p.locator('#batch-progress').waitFor({state:'detached'});
    assert.ok((await p.locator('#notice').textContent()).includes(done));
    await p.emulateMedia({reducedMotion:'reduce'});
    await select(p,id);
    assert.deepEqual(await pose(p,id,...keys),[true,...to]);
    assert.equal(await status.innerText(),'已拆下');
    assert.equal(await progress.innerText(),'已拆 1 / '+total);
    assert.equal(await whole.innerText(),'装回原位');
    if (lesson==='raid') assert.match(await p.locator('#fast-pick-1').innerText(),/锁在挡板/);
  }

  await exitAt(p,'raid','out',11,'装入并固定 S8 空槽挡板');
  await p.locator('#toggle').click();
  assert.equal(await status.innerText(),'已取出，待固定补位挡板');
  assert.equal(await whole.innerText(),'锁紧 S8 挡板螺钉');
  assert.deepEqual(await pose(p,'raid-1','blank','bolt'),[true,1,1]);
  await p.locator('#toggle').dispatchEvent('click');
  assert.deepEqual(await pose(p,'raid-1','blank','bolt'),[true,1,0]);
  assert.match(await p.locator('#notice').textContent(),/已固定补位挡板/);
});
