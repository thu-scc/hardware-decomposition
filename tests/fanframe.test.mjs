import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

test('系统风扇先出后入，主板端按实际座号解锁，空架带线取放', async t => {
  const browser = await chromium.launch({ channel:'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline:true, reducedMotion:'reduce' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(10_000);
  await page.goto(new URL('../dist/index.html', import.meta.url).href);
  await page.locator('#stage canvas').waitFor();
  const click = selector => page.locator(selector).dispatchEvent('click');
  const select = async id => {
    if (await page.locator('#back').count()) await click('#back');
    const kind = id.split('-')[0];
    await click('.part-row[data-part^="' + kind + '-"]');
    if (kind !== 'fanframe') await click('.numbers [data-part="' + id + '"]');
  };
  const action = page.locator('#toggle');
  const piece = async id => {
    await select(id);
    assert.ok(await page.locator('#single-part').isEnabled(), id);
    await click('#single-part');
  };
  await click('[data-stop="1"]');
  await select('wire-29');
  await click('#end-wire-29-lock-b');
  assert.ok(await action.isDisabled(), '装机时不能松开底部压片');
  await click('#end-wire-29-lift');
  assert.ok(await action.isDisabled(), '风扇挡住主板端');
  assert.match(await page.locator('.actions .warning').innerText(), /风扇 4/);
  await piece('fan-4');
  await select('wire-29');
  await click('#end-wire-29-lift');
  assert.ok(await action.isEnabled(), '取走 4 号风扇后应能触及 29 号线');
  await click('#toggle');
  await select('fan-4');
  assert.ok(await action.isDisabled(), '主板端未接时不能放回风扇');
  await select('fanframe-1');
  assert.ok(await page.locator('#single-part').isDisabled(), '其余风扇仍挡住整架操作');
  await select('fan-1');
  await click('#desk-out[data-scope="fan"]');
  await select('fanframe-1');
  assert.match(await action.innerText(), /拔下 FAN1–8/);
  await click('#single-part');
  await select('wire-29');
  assert.match(await page.locator('.status').innerText(), /随架取出/);
  await click('#end-wire-29-lift');
  assert.ok(await action.isDisabled(), '风扇架未落位时不能接主板端');
  await piece('wire-29');
  await select('fanframe-1');
  assert.match(await page.locator('.actions .warning').innerText(), /29 号风扇延长线/);
  await piece('wire-29');
  await select('fan-4');
  assert.ok(await action.isDisabled(), '风扇架仍在工作台，不能先装风扇');
  await piece('fanframe-1');
  await select('fan-4');
  assert.ok(await action.isEnabled(), '风扇架和主板端恢复后可以装风扇');
  await click('#desk-back[data-scope="fan"]');
  assert.equal(await page.locator('[data-stop][aria-pressed="true"]').innerText(), '打开上盖');
  // Refit the metal first, then connect one plug by hand. The bank
  // must finish the other seven without disconnecting the first again.
  await select('fanframe-1');
  await click('#desk-out[data-scope="fanframe"]');
  await select('fanframe-1');
  for(let i=0;i<6;i++)await click('#toggle');
  assert.match(await action.innerText(), /接回 FAN1–8/);
  await select('wire-29');
  await click('#end-wire-29-lift');
  assert.match(await action.innerText(), /接回/);
  await click('#toggle');
  await select('fanframe-1');
  assert.match(await action.innerText(), /接回 FAN1–8/);
  assert.ok(await page.locator('#desk-back[data-scope="fanframe"]').isEnabled());
  await click('#desk-back[data-scope="fanframe"]');
  assert.equal(await page.locator('[data-stop][aria-pressed="true"]').innerText(), '打开上盖');
  // A group refit owns only the modules it removed. A manually parked
  // cartridge remains independent, even after all eight plugs are seated.
  await piece('fan-4');
  await select('fanframe-1');
  await click('#desk-out[data-scope="fanframe"]');
  await click('#desk-back[data-scope="fanframe"]');
  await select('fan-4');
  assert.match(await page.locator('#single-part').innerText(), /装回/);
  await click('#toggle'); // Aligned in the guide, still marked as removed.
  await select('wire-29');
  await click('#end-wire-29-lift');
  assert.ok(await action.isDisabled(), '已进入导槽的风扇仍遮挡插头');
  await select('fan-4');
  await click('#toggle');
  assert.equal(await page.locator('[data-stop][aria-pressed="true"]').innerText(), '打开上盖');
  for (const name of ['all','wiring','backplane','raid','battery','riser']) {
    for (const phase of ['out','back']) {
      await click('#train');
      await click('[data-task="' + name + '"][data-phase="' + phase + '"]');
      const rows = await page.locator('.syllabus li').allTextContents();
      const list = (phase === 'out' ? rows : rows.reverse()).join(' ').replace(/\s+/g,' ');
      assert.match(list,/系统风扇 × 8.*FAN1–8 主板端.*风扇架螺钉 × 4.*整架/,name);
      if (name === 'all' || name === 'wiring') assert.match(list,/整架.*风扇线座 × 8/);
      else assert.doesNotMatch(list,/风扇线座 × 8/);
      await click('#exit');
      await click('#reset');
    }
  }
  assert.deepEqual(errors, []);
});
