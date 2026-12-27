import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

test('子板托起、移走与复装期间的线缆权限，背板只断开供电线的背板端', async t => {
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(new URL('../dist/index.html', import.meta.url).href);
  await page.locator('#stage canvas').waitFor();
  const click = selector => page.locator(selector).dispatchEvent('click');
  const wire = n => click('.numbers [data-part="wire-' + n + '"]');
  const openWires = () => click('.part-row[data-part^="wire-"]');
  const blocked = async pattern => {
    assert.ok(await page.locator('#toggle').isDisabled());
    assert.ok(await page.locator('#single-part').isDisabled());
    const warnings = await page.locator('.actions .warning').allTextContents();
    assert.ok(warnings.length > 0);
    for (const text of warnings) assert.match(text, pattern);
  };

  // Leave a lesson while the tray is in the operator's hands.
  await click('#train');
  await click('[data-task="battery"][data-phase="out"]');
  await page.evaluate(() => {
    for (const row of document.querySelectorAll('.syllabus li')) {
      if (document.querySelector('.course-step h3').textContent.includes('断开子板底面线')) return;
      document.querySelector('#toggle').click();
    }
    throw Error('未到达子板托起状态');
  });
  await click('#exit');
  assert.ok(await page.locator('#toggle').isEnabled());
  await wire(20);
  await click('#end-wire-20-pull');
  assert.ok(await page.locator('#toggle').isEnabled(), '托板后先操作 S8 端');
  await wire(9);
  await blocked(/20 号线/);
  await wire(10);
  await blocked(/20 号线/);
  await click('#end-wire-10-pull');
  await blocked(/20 号线/);
  // The lower braid and its tray socket stay screened. The vertical
  // motherboard plugs are outside the moving tray's projection.
  for (const n of [10, 19, 21, 28]) {
    await wire(n);
    const end = '#end-wire-' + n + '-lift';
    await click(end);
    assert.ok(await page.locator('#toggle').isEnabled(), n + ' 号线的主板头可单独拔插');
    await click('#toggle');
    await click('#toggle');
    assert.match(await page.locator(end).innerText(), /已拔/);
    await click('#toggle');
    assert.match(await page.locator(end).innerText(), /已接/);
  }
  // Leaving the lesson preserves a supported board. The three underside
  // plugs can all be pulled before any motherboard head or braid moves.
  for (const n of [20, 9, 10]) {
    await wire(n);
    await click('#end-wire-' + n + '-pull');
    for (let i = 0; i < 2; i++) {
      assert.ok(await page.locator('#toggle').isEnabled());
      await click('#toggle');
    }
    assert.match(await page.locator('#end-wire-' + n + '-pull').innerText(), /已拔/);
    assert.match(await page.locator('#end-wire-' + n + '-lift').innerText(), /已接/);
  }
  await click('#back');
  await click('.part-row[data-part="daughter-1"]');
  assert.ok(await page.locator('#toggle').isEnabled(), '只脱开底面插头即可提板');
  await click('#desk-out[data-scope="daughter"]');
  await openWires();
  await wire(19);
  await click('#end-wire-19-pull');
  for (let i = 0; i < 2; i++) await click('#toggle');
  await click('#back');
  await click('.part-row[data-part="daughter-1"]');
  await blocked(/接牢.*19 号/);
  await click('#desk-back[data-scope="daughter"]');
  await openWires();
  await wire(19);
  await blocked(/移走.*子板/);

  await click('#reset');
  await click('.part-row[data-part="backplane-1"]');
  await click('#desk-out[data-scope="backplane"]');
  await openWires();
  for (const n of [39, 40]) {
    await wire(n);
    assert.match(await page.locator('#end-wire-' + n + '-lift').innerText(), /已接/);
    assert.match(await page.locator('#end-wire-' + n + '-pull').innerText(), /已拔/);
    // The sleeve can release A. Selecting B itself must still refuse
    // to push the plug into an absent carrier.
    assert.ok(await page.locator('#toggle').isEnabled());
    await click('#end-wire-' + n + '-pull');
    assert.ok(await page.locator('#toggle').isDisabled());
    assert.ok(await page.locator('#single-part').isDisabled());
    assert.match((await page.locator('.actions .warning').allTextContents()).join(' '), /固定.*支架/);
  }
  await wire(19);
  await blocked(/移走.*子板/);
  assert.deepEqual(errors, []);
});
