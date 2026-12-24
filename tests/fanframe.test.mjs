import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

test('风扇架可带线取放，机外拆分需先取下对应风扇，回装最后接主板端', async t => {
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
  assert.ok(await action.isEnabled(), '风扇仍在架内时可以拔主板端');
  await click('#toggle');
  await select('fanframe-1');
  assert.match(await action.innerText(), /拔下 FAN1–8/);
  await click('#single-part');
  await select('wire-29');
  assert.match(await page.locator('.status').innerText(), /随架取出/);
  assert.match(await page.locator('.actions .warning').innerText(), /风扇 4/);
  await click('#end-wire-29-lift');
  assert.ok(await action.isDisabled(), '风扇架未落位时不能接主板端');
  await piece('fan-4');
  await piece('wire-29');
  await select('fanframe-1');
  assert.match(await page.locator('.actions .warning').innerText(), /29 号风扇延长线/);
  await piece('wire-29');
  await piece('fan-4');
  await piece('fanframe-1');
  assert.equal(await page.locator('[data-stop][aria-pressed="true"]').innerText(), '打开上盖');
  for (const name of ['all','wiring']) {
    for (const phase of ['out','back']) {
      await click('#train');
      await click('[data-task="' + name + '"][data-phase="' + phase + '"]');
      const rows = await page.locator('.syllabus li').allTextContents();
      const list = (phase === 'out' ? rows : rows.reverse()).join(' ').replace(/\s+/g,' ');
      assert.match(list,/FAN1–8 主板端.*风扇架螺钉 × 4.*整架.*系统风扇 × 8.*风扇线座 × 8/);
      await click('#exit');
      await click('#reset');
    }
  }
  assert.deepEqual(errors, []);
});
