import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

async function openLesson(t, phase) {
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true, reducedMotion: 'no-preference' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  t.after(() => assert.deepEqual(errors, []));
  page.setDefaultTimeout(10_000);
  await page.goto(new URL('../dist/index.html', import.meta.url).href);
  await page.locator('#stage canvas').waitFor();
  await page.locator('#train').click();
  await page.locator(`[data-task="psu"][data-phase="${phase}"]`).click();
  await page.locator('#toggle').focus();
  return page;
}

test('电源安装用键盘逐步完成，动画后保留焦点和播报，长按不触发下一步', async t => {
  const page = await openLesson(t, 'back');
  const heading = await page.locator('.course-step h3[aria-live="polite"]').elementHandle();
  async function checkStep(step, title) {
    await page.waitForFunction(n => document.querySelector('.course-step progress')?.value === n, step);
    assert.deepEqual(await heading.evaluate(h => [h.isConnected, h.innerText]), [true, title]);
    assert.equal(await page.locator('#toggle:enabled:focus').count(), 1);
  }

  // Only focus once. Locator.press() would refocus the replacement button.
  await page.keyboard.down('Enter');
  await page.waitForTimeout(340); // Beyond the click debounce, still the same held key.
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await checkStep(2, '对准电源仓 1');
  await page.keyboard.press('Enter');
  await checkStep(3, '托住模块平推入仓');
  await page.waitForTimeout(340);

  await page.keyboard.down('Enter');
  assert.ok(await page.locator('#toggle').isDisabled());
  await page.keyboard.down('Enter');
  await checkStep(4, '推到底并听锁扣回弹');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  await checkStep(4, '推到底并听锁扣回弹');
  await page.keyboard.press('Enter');
  await checkStep(5, '检查锁定并收回拉环');

  await page.keyboard.down('Enter');
  await page.locator('.complete').waitFor();
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  assert.equal(await page.locator('#other-task:focus').count(), 1);
  await page.keyboard.press('Enter');
  await page.locator('#lesson-dialog[open]').waitFor();
});

test('多段示范中连按不跳步，切到速度按钮后不抢回焦点', async t => {
  const page = await openLesson(t, 'out');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(340);
  await page.keyboard.press('Space');
  assert.ok(await page.locator('#toggle').isDisabled());
  await page.keyboard.press('Enter');
  await page.locator('#speed').focus();
  await page.waitForFunction(() => document.querySelector('.course-step progress')?.value === 3);
  assert.equal(await page.locator('.course-step h3').innerText(), '检查断电与防静电');
  assert.equal(await page.locator('#speed:focus').count(), 1);
  assert.ok(await page.locator('#toggle').isEnabled());
});
