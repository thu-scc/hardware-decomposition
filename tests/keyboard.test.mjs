import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const entry = new URL('../dist/index.html', import.meta.url).href;

test('WASD 随视角平移，松键、失焦和对话框停止移动', async t => {
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(10_000);
  await page.goto(entry);
  const cover = page.locator('.part-pin[data-id="cover-1"]');
  await cover.waitFor({ state: 'attached' });

  // Follow a projected point on the lid. Moving the camera up shifts it down.
  const moves = await cover.evaluate(async pin => {
    const frame = () => new Promise(requestAnimationFrame);
    const point = () => {
      const { x, y, width, height } = pin.getBoundingClientRect();
      return [x + width / 2, y + height / 2];
    };
    const send = (type, key) => document.dispatchEvent(new KeyboardEvent(type, { key, cancelable: true }));
    async function tap(keys) {
      const start = point();
      for (const key of keys) send('keydown', key);
      for (const key of keys) send('keyup', key);
      await frame();
      return point().map((value, i) => value - start[i]);
    }
    const up = await tap('w'), down = await tap('s'), diagonal = await tap('wd');
    await tap('4');
    document.getElementById('zoom-in').click();
    await frame();
    const left = await tap('a'), right = await tap('d');
    const held = [];
    send('keydown', 'w');
    for (let i = 0; i < 3; i++) { await frame(); held.push(point()[1]); }
    send('keyup', 'w');
    await frame();
    const released = point();
    send('keydown', 'd');
    await frame();
    window.dispatchEvent(new Event('blur'));
    const blurred = point();
    await frame();
    await frame();
    return { up, down, left, right, diagonal, held, released, blurred, rest: point() };
  });
  const { up, down, left, right, diagonal, held, released, blurred, rest } = moves;
  assert.ok(up[1] > 1 && down[1] < -1 && Math.abs(up[0]) < 0.2);
  assert.ok(left[0] > 1 && right[0] < -1 && Math.abs(left[1]) < 0.2);
  assert.ok(diagonal[0] < 0 && diagonal[1] > 0 && Math.abs(diagonal[0] + diagonal[1]) < 0.2);
  assert.ok(Math.abs(Math.hypot(...diagonal) - up[1]) < 0.2);
  assert.ok(held[2] > held[1] && held[1] > held[0]);
  assert.equal(released[1], held[2]);
  assert.ok(blurred[0] < released[0]);
  assert.deepEqual(rest, blurred);

  await page.keyboard.press('1');
  await page.locator('#guide').click();
  await page.keyboard.press('w');
  await page.keyboard.press('Escape');
  await page.keyboard.press('Control+a');
  await page.evaluate(() => document.body.appendChild(document.createElement('input')).focus());
  await page.keyboard.type('wasd1l');
  assert.equal(await page.locator('input').inputValue(), 'wasd1l');
  assert.equal(await page.locator('#label-switch').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#view span').innerText(), '立体视角');
  assert.deepEqual(errors, []);
});
