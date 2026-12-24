import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

test('顶栏速度跨模式保留，整机播放中调速不中断进度', async t => {
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true, reducedMotion: 'no-preference' });
  page.setDefaultTimeout(10_000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(new URL('../dist/index.html', import.meta.url).href);
  await page.locator('#stage canvas').waitFor();
  const trigger = page.locator('.app-header #speed');
  const menu = page.locator('#speed-menu');
  async function checkRate(value) {
    assert.ok(await trigger.isVisible() && await trigger.isEnabled());
    assert.equal(await trigger.locator('#speed-value').textContent(), value + '×');
    assert.equal(await menu.locator('[aria-checked=true]').getAttribute('data-rate'), String(value));
    assert.ok(await menu.isHidden());
  }
  await checkRate(1);
  assert.deepEqual(await menu.locator('[data-rate]').allTextContents(), ['0.25×', '0.5×', '1×', '2×']);
  await trigger.press('Enter');
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('Enter');
  await checkRate(.5);

  await page.locator('.part-row[data-part="cover-1"]').click();
  await trigger.click();
  await page.keyboard.press('Escape');
  await checkRate(.5);
  assert.ok(await page.locator('#speed:focus').count());
  assert.ok(await page.locator('.detail-batch [data-dag]').isVisible());
  assert.equal(await page.locator('#inspector [data-rate]').count(), 0);
  await page.locator('#back').click();
  await page.locator('#rack').click();
  await checkRate(.5);
  await trigger.click();
  await menu.locator('[data-rate="2"]').click();
  await page.locator('#bench').click();
  await page.locator('#train').click();
  await page.locator('[data-task="all"][data-phase="out"]').click();
  await checkRate(2);
  await trigger.click();
  await menu.locator('[data-rate="0.25"]').click();
  await page.locator('#exit').click();
  await checkRate(.25);

  await page.locator('#desk-out').click();
  await page.waitForFunction(() => document.querySelector('#batch-progress')?.value > 0);
  await checkRate(.25);
  assert.ok(await page.locator('.work-tools [data-dag]').isEnabled());
  // Advance the same progress bar by two equal intervals, one at each speed.
  const ratio = await page.locator('#batch-progress').evaluate(async bar => {
    let now = performance.now();
    const frame = () => new Promise(requestAnimationFrame);
    performance.now = () => now;
    try {
      await frame();
      const start = bar.value;
      now += 200;
      await frame();
      const slow = bar.value;
      document.querySelector('#speed').click();
      document.querySelector('[data-rate="2"]').click();
      now += 200;
      await frame();
      return (bar.value - slow) / (slow - start);
    } finally {
      delete performance.now;
    }
  });
  assert.ok(Math.abs(ratio - 8) < 1e-6, '2× 播放进度应为 0.25× 的八倍');
  await checkRate(2);
  assert.deepEqual(errors, []);
});
