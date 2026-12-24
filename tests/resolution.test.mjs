import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';

const entry = new URL('../dist/index.html', import.meta.url).href;
let browser;
before(async () => { browser = await chromium.launch({ channel: 'chrome' }); });
after(async () => { await browser?.close(); });

async function openScene(t, viewport, deviceScaleFactor, mobile = false) {
  const page = await browser.newPage({
    offline: true, viewport, deviceScaleFactor, isMobile: mobile, hasTouch: mobile,
  });
  t.after(() => page.close());
  const issues = [];
  page.on('pageerror', error => issues.push(error.message));
  t.after(() => assert.deepEqual(issues, []));
  page.setDefaultTimeout(10_000);
  await page.goto(entry);
  await page.locator('#stage canvas').waitFor();
  await page.evaluate(() => document.fonts.ready);
  return page;
}

// Read the actual WebGL buffer as well as the canvas attributes. Sample a wheel
// gesture on its first frame, before the short idle timer can mask a downscale.
function measure(page, wheel = false) {
  return page.locator('#stage canvas').evaluate(async (canvas, wheel) => {
    const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
    if (wheel) {
      const { x, y, width, height } = canvas.getBoundingClientRect();
      canvas.dispatchEvent(new WheelEvent('wheel', {
        clientX: x + width / 2, clientY: y + height / 2, deltaY: -40, cancelable: true,
      }));
    } else {
      await frame();
      await frame();
    }
    await frame();
    const gl = canvas.getContext('webgl2');
    const { width, height } = canvas.getBoundingClientRect();
    const scale = devicePixelRatio * visualViewport.scale;
    return {
      physical: [Math.floor(width * scale), Math.floor(height * scale)],
      canvas: [canvas.width, canvas.height],
      buffer: [gl.drawingBufferWidth, gl.drawingBufferHeight],
      error: gl.getError(),
    };
  }, wheel);
}

function checkNative(result) {
  assert.equal(result.error, 0);
  assert.deepEqual(result.canvas, result.physical);
  assert.deepEqual(result.buffer, result.physical);
}

test('高分屏静止、缩放、切换屏幕及整机拆装保持原生像素', async t => {
  const viewport = { width: 1512, height: 982 };
  const page = await openScene(t, viewport, 2);
  checkNative(await measure(page));
  checkNative(await measure(page, true));
  await page.mouse.move(440, 445);
  await page.mouse.down();
  await page.mouse.move(530, 510, { steps: 2 });
  checkNative(await measure(page));
  await page.mouse.up();

  // CDP changes DPR without dispatching the OS display-change notification.
  // Keep the CSS dimensions identical and deliver the browser resize event.
  const session = await page.context().newCDPSession(page);
  async function changeDisplay(deviceScaleFactor) {
    await session.send('Emulation.setDeviceMetricsOverride', {
      ...viewport, deviceScaleFactor, mobile: false,
    });
    await page.evaluate(() => window.dispatchEvent(new Event('resize')));
  }
  await changeDisplay(1);
  checkNative(await measure(page, true));
  await page.waitForFunction(() => {
    const c = document.querySelector('#stage canvas');
    return c.width >= c.clientWidth * 2 && c.height >= c.clientHeight * 2;
  });
  await changeDisplay(3);
  const dense = await measure(page);
  checkNative(dense);
  assert.ok(dense.buffer[0] * dense.buffer[1] > 8.4e6);
  await page.locator('#desk-out').dispatchEvent('click');
  checkNative(await measure(page));
  assert.ok(await page.locator('#explode').isDisabled(), '采样时正在整机拆装');
});

test('手机适配高像素比与双指缩放，超大画布限制显存占用', async t => {
  const page = await openScene(t, { width: 390, height: 844 }, 3.5, true);
  const session = await page.context().newCDPSession(page);
  const idle = await measure(page);
  checkNative(idle);
  await session.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1.25 });
  const zoomed = await measure(page);
  checkNative(zoomed);
  assert.ok(zoomed.buffer[0] > idle.buffer[0]);

  await session.send('Emulation.setPageScaleFactor', { pageScaleFactor: 3 });
  const large = await measure(page);
  assert.equal(large.error, 0);
  assert.deepEqual(large.buffer, large.canvas);
  const [width, height] = large.buffer;
  assert.ok(width > zoomed.buffer[0] && width * height <= 12 * 1024 ** 2);
  assert.ok(Math.abs(width / height - large.physical[0] / large.physical[1]) < 0.001);
});
