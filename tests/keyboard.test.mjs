import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

const entry = new URL('../dist/index.html', import.meta.url).href;

test('W/S 改变观察深度，A/D 和 Q/E 随视角移动，Shift 慢移，松键和失焦停止', async t => {
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline: true, reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(10_000);
  await page.goto(entry);
  const cover = page.locator('.part-pin[data-id="cover-1"]');
  await cover.waitFor({ state: 'attached' });

  // Approach the front: the two drive pins must move apart, not pan together.
  await page.keyboard.press('2');
  await page.locator('.part-pin[data-id="drive-5"]').waitFor({ state: 'attached' });
  // Both carriers can already be visible in the initial oblique view.
  // Wait for the front preset to project the two pins onto the same row.
  await page.waitForFunction(() => {
    const pin = n => document.querySelector('.part-pin[data-id="drive-' + n + '"]')?.getBoundingClientRect();
    return Math.abs(pin(5)?.y - pin(20)?.y) < 1;
  });
  const depth = await page.evaluate(async () => {
    const pinX = id => document.querySelector('.part-pin[data-id="drive-' + id + '"]').getBoundingClientRect().x;
    const sample = () => [pinX(5), pinX(20)];
    const samples = [sample()];
    for (const key of ['w','s']) {
      for (const type of ['keydown','keyup']) document.dispatchEvent(new KeyboardEvent(type, { key }));
      await new Promise(requestAnimationFrame);
      samples.push(sample());
    }
    return samples;
  });
  assert.ok(depth[1][0] < depth[0][0] - 1 && depth[1][1] > depth[0][1] + 1);
  assert.deepEqual(depth[2], depth[0]);

  // In top view, screen-up and forward must remain independent.
  await page.keyboard.press('4');
  await page.waitForFunction(() => !document.querySelector('.part-pin[data-id="drive-5"]'));
  const moves = await cover.evaluate(async pin => {
    const frame = () => new Promise(requestAnimationFrame);
    const point = () => {
      const { x, y, width, height } = pin.getBoundingClientRect();
      return [x + width / 2, y + height / 2];
    };
    const send = (type, key) => document.dispatchEvent(new KeyboardEvent(type, { key, shiftKey: key === 'E', cancelable: true }));
    async function tap(keys) {
      const start = point();
      for (const key of keys) send('keydown', key);
      for (const key of keys) send('keyup', key);
      await frame();
      return point().map((value, i) => value - start[i]);
    }
    const up = await tap('e'), down = await tap('q'), diagonal = await tap('ed');
    const slow = await tap('E'), cancelled = await tap('wasdqe');
    const left = await tap('a'), right = await tap('d');
    const held = [];
    send('keydown', 'e');
    for (let i = 0; i < 3; i++) { await frame(); held.push(point()[1]); }
    send('keyup', 'e');
    await frame();
    const released = point();
    send('keydown', 'd');
    await frame();
    window.dispatchEvent(new Event('blur'));
    const blurred = point();
    await frame();
    await frame();
    return { up, down, left, right, diagonal, slow, cancelled, held, released, blurred, rest: point() };
  });
  const { up, down, left, right, diagonal, slow, cancelled, held, released, blurred, rest } = moves;
  assert.ok(up[1] > 1 && down[1] < -1 && Math.abs(up[0]) < 0.2);
  assert.ok(left[0] > 1 && right[0] < -1 && Math.abs(left[1]) < 0.2);
  assert.ok(diagonal[0] < 0 && diagonal[1] > 0 && Math.abs(diagonal[0] + diagonal[1]) < 0.2);
  assert.ok(Math.abs(Math.hypot(...diagonal) - up[1]) < 0.2);
  assert.ok(Math.abs(slow[1] * 5 - up[1]) < 0.6);
  assert.deepEqual(cancelled, [0, 0]);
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
  await page.keyboard.type('wasdqe1l');
  assert.equal(await page.locator('input').inputValue(), 'wasdqe1l');
  assert.equal(await page.locator('#label-switch').getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#view span').innerText(), '立体视角');
  assert.deepEqual(errors, []);
});
