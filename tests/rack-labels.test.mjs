import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';

const portrait = { width: 390, height: 844 };
let browser;
before(async () => { browser = await chromium.launch({ channel: 'chrome' }); });
after(async () => { await browser?.close(); });

async function checkLabels(page, part) {
  const labels = await page.evaluate(async () => {
    // Let the stage resize and the camera project the new anchors.
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    const controls = document.querySelector('.mount-controls').getBoundingClientRect();
    return Array.from(document.querySelectorAll('.marker button'), button => {
      const rect = button.getBoundingClientRect();
      const x = rect.x + rect.width / 2, y = rect.y + rect.height / 2;
      const overlap = rect.left < controls.right && rect.right > controls.left &&
        rect.top < controls.bottom && rect.bottom > controls.top;
      return { id: button.dataset.pin, x, y, overlap, hit: document.elementFromPoint(x, y) === button };
    });
  });
  assert.deepEqual(labels.filter(label => label.overlap || !label.hit), []);
  const target = labels.find(label => label.id.startsWith(part));
  assert.ok(target, '应显示 ' + part + ' 标注');
  return target;
}

for (const open of [false, true]) {
  test('手机机架模式旋转与归位后可点选' + (open ? '挡板' : '上盖'), async t => {
    const page = await browser.newPage({
      offline: true, reducedMotion: 'reduce', viewport: portrait, isMobile: true, hasTouch: true,
    });
    t.after(() => page.close());
    page.setDefaultTimeout(10_000);
    await page.goto(new URL('../dist/index.html', import.meta.url).href);
    await page.evaluate(() => document.fonts.ready);
    if (open) await page.locator('[data-stop="1"]').tap();
    await page.locator('#rack').tap();
    const slide = page.locator('#slide'), part = open ? 'blank-' : 'cover-';
    assert.equal(await slide.innerText(), open ? '按下两侧释放杆' : '拉出中轨');
    await checkLabels(page, part);
    await page.setViewportSize({ width: 360, height: 800 });
    await checkLabels(page, part);
    await page.setViewportSize({ width: 844, height: 390 });
    await checkLabels(page, part);
    await page.setViewportSize(portrait);
    await page.locator('#zoom-in').tap();
    await page.locator('#fit').tap();
    const { x, y } = await checkLabels(page, part);
    await page.touchscreen.tap(x, y);
    assert.match(await page.locator('.detail-heading h2').innerText(), open ? /空槽挡板/ : /机箱上盖/);
    if (!open) {
      await slide.tap();
      assert.match(await page.locator('#notice').innerText(), /请先拔下 LAN 1 服务器端/);
    }
  });
}
