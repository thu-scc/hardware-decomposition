import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

test('逐件拆装两种硬盘，空架保留占位件，整机训练共用抽架步骤', async t => {
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(10_000);
  await page.goto(new URL('../dist/index.html?storage=direct', import.meta.url).href);
  await page.locator('#stage canvas').waitFor();

  for (const [slot, clips, screws] of [[1, 2, 0], [21, 0, 4], [3, 2, 0], [13, 0, 0]]) {
    for (const install of [false, true]) {
      await page.locator('.part-row[data-part^="drive-"]').dispatchEvent('click');
      await page.locator('.numbers [data-part="drive-' + slot + '"]').dispatchEvent('click');
      const ops = await page.evaluate(() => {
        const labels = [];
        for (let i = 0; i < 20; i++) {
          const button = document.querySelector('#toggle');
          if (!button) return labels;
          labels.push(button.innerText);
          button.click();
        }
        throw Error('托架未完成逐步拆装 ' + labels);
      });
      assert.equal(ops.filter(s => s.includes('蓝色卡扣')).length, clips);
      assert.equal(ops.filter(s => s.includes('底部螺钉')).length, screws);
      if (!clips && !screws) assert.match(ops.join(' '), /空托架/);
      assert.deepEqual(await page.locator('.tray-count span').allTextContents(),
        !install && screws ? ['螺丝盘 4 颗'] : []);
    }
    assert.equal(await page.locator('[data-stop][aria-pressed="true"]').innerText(), '完整装机');
  }

  for (const phase of ['out', 'back']) {
    await page.locator('#train').click();
    await page.locator('[data-task="all"][data-phase="' + phase + '"]').click();
    const list = (await page.locator('.syllabus li').allTextContents()).join(' ').replace(/\s+/g, ' ');
    assert.match(list, phase === 'out'
      ? /拆下硬盘托架 × 2.*掰开 U\.2 .*蓝色卡扣.*取出 U\.2 SSD.*卸下 SATA 托架底部螺钉 × 4.*取下 SATA SSD/
      : /装回 SATA 托架底部螺钉 × 4.*放入 U\.2 SSD.*扣回 U\.2 .*蓝色卡扣.*装回硬盘托架 × 2/);
    await page.evaluate(() => {
      for (const row of document.querySelectorAll('.syllabus li')) document.querySelector('#toggle').click();
    });
    await page.locator('.complete').waitFor();
    await page.locator('#exit').click();
    await page.locator('#reset').click();
  }
  assert.deepEqual(errors, []);
});
