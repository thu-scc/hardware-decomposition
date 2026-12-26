import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

test('整架可带风扇和线座取放，单风扇维修与主板端任意顺序兼容', async t => {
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
  assert.match(await page.locator('.actions .warning').innerText(), /风扇 8/);
  await piece('fan-8');
  await select('wire-29');
  await click('#end-wire-29-lift');
  assert.ok(await action.isEnabled(), '取走 8 号风扇后应能触及 29 号线');
  await click('#toggle');
  await select('fan-8');
  assert.ok(await action.isDisabled(), '主板端未接时不能放回风扇');
  await select('fanframe-1');
  assert.ok(await page.locator('#single-part').isEnabled(), '其余七只风扇可留在架内');
  for(let i=0;i<4;i++){
    assert.match(await action.innerText(), /卸下风扇架.*螺钉/);
    await click('#toggle');
  }
  assert.match(await action.innerText(), /微抬整架/);
  await click('#toggle');
  assert.match(await action.innerText(), /拔下剩余 7 个/);
  await click('#single-part');
  await select('wire-29');
  assert.match(await page.locator('.status').innerText(), /随架取出/);
  await click('#end-wire-29-lift');
  assert.ok(await action.isDisabled(), '架子放在工作台时不能接主板端');
  await piece('fan-8');
  await piece('fan-4');
  await piece('wire-29');
  await select('fanframe-1');
  assert.match(await page.locator('.actions .warning').innerText(), /29 号风扇延长线/);
  await piece('wire-29');
  await select('fan-4');
  assert.ok(await action.isEnabled(), '线座已固定，可在工作台放回风扇');
  await click('#single-part');
  await piece('fanframe-1');
  assert.equal(await page.locator('[data-stop][aria-pressed="true"]').innerText(), '打开上盖');
  // Hold the frame above the pins, then connect one plug by hand. The bank
  // must finish the other seven without disconnecting the first again.
  await select('fanframe-1');
  await click('#desk-out[data-scope="fanframe"]');
  await select('fanframe-1');
  assert.match(await action.innerText(), /托回整架/);
  await click('#toggle');
  assert.match(await action.innerText(), /接回 FAN1–8/);
  await select('wire-29');
  await click('#end-wire-29-lift');
  assert.match(await action.innerText(), /接回/);
  await click('#toggle');
  await select('fanframe-1');
  assert.match(await action.innerText(), /接回剩余 7 个/);
  assert.ok(await page.locator('#desk-back[data-scope="fanframe"]').isEnabled());
  await click('#desk-back[data-scope="fanframe"]');
  assert.equal(await page.locator('[data-stop][aria-pressed="true"]').innerText(), '打开上盖');
  // A group refit owns only the modules it removed. A manually parked
  // cartridge remains independent, even after all eight plugs are seated.
  await piece('fan-8');
  await select('fanframe-1');
  await click('#desk-out[data-scope="fanframe"]');
  await click('#desk-back[data-scope="fanframe"]');
  await select('fan-8');
  assert.match(await page.locator('#single-part').innerText(), /装回/);
  await click('#toggle'); // Aligned in the guide, still marked as removed.
  await select('wire-29');
  await click('#end-wire-29-lift');
  assert.ok(await action.isDisabled(), '已进入导槽的风扇仍遮挡插头');
  await select('fan-8');
  await click('#toggle');
  assert.equal(await page.locator('[data-stop][aria-pressed="true"]').innerText(), '打开上盖');
  for (const name of ['all','wiring','backplane','raid','battery','riser']) {
    for (const phase of ['out','back']) {
      await click('#train');
      await click('[data-task="' + name + '"][data-phase="' + phase + '"]');
      const rows = await page.locator('.syllabus li').allTextContents();
      const list = (phase === 'out' ? rows : rows.reverse()).join(' ').replace(/\s+/g,' ');
      if (['all','wiring','backplane'].includes(name))
        assert.match(list,/风扇架螺钉 × 4.*(?:微抬整架|定位销).*FAN1–8 主板端.*整架/,name);
      if (name === 'all' || name === 'wiring') assert.match(list,/整架.*系统风扇 × 8.*风扇线座 × 8/);
      else assert.doesNotMatch(list,/系统风扇 × 8|风扇线座 × 8/);
      await click('#exit');
      await click('#reset');
    }
  }
  assert.deepEqual(errors, []);
});
