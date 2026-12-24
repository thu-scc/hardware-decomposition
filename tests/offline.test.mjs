import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';

const entry = new URL('../supermicro-training.html', import.meta.url).href;
let browser;
before(async () => { browser = await chromium.launch({ channel: 'chrome' }); });
after(async () => { await browser?.close(); });

for (const [device, width, height, mobile] of [
  ['桌面', 1440, 900, false],
  ['手机', 390, 844, true],
]) {
  test(`${device}离线拆装与 BT1 安装训练`, async (t) => {
    const page = await browser.newPage({
      viewport: { width, height }, isMobile: mobile, hasTouch: mobile,
      offline: true, reducedMotion: 'reduce',
    });
    t.after(() => page.close());
    page.setDefaultTimeout(10_000);
    const issues = [];
    page.on('pageerror', error => issues.push(error.message));
    page.on('websocket', socket => issues.push(socket.url()));
    page.on('request', request => {
      const url = request.url();
      if (url !== entry && !/^(data|blob):/.test(url)) issues.push(url);
    });
    const activate = selector => mobile ? page.locator(selector).tap() : page.locator(selector).click();
    const state = page.locator('[data-stop][aria-pressed="true"]');
    const tray = page.locator('.tray-count span');

    await page.goto(entry);
    await page.locator('#stage canvas').waitFor();
    assert.equal(await state.innerText(), '完整装机');
    assert.equal(await tray.count(), 0);

    await activate('#desk-out');
    assert.equal(await state.innerText(), '完全拆开');
    assert.deepEqual(await tray.allTextContents(), ['螺丝盘 71 颗', '补位挡板 17 颗', '随件保留 23 颗']);
    await activate('#desk-back');
    assert.equal(await state.innerText(), '完整装机');
    assert.equal(await tray.count(), 0);

    await activate('[data-dag]');
    const graph = page.locator('#flow-dialog');
    assert.equal(await graph.locator('[data-node="battery"]').innerText(), 'BT1 电池');
    const chain = ['support', 'under', 'underB', 'daughter', 'battery', 'main'];
    for (const [i, from] of chain.slice(0, -1).entries()) {
      const to = chain[i + 1];
      assert.equal(await graph.locator(`path[data-from="${from}"][data-to="${to}"]`).count(), 1, `${from} → ${to}`);
    }
    await activate('#flow-dialog [aria-label="关闭依赖图"]');

    const battery = '.part-row[data-part="battery-1"]';
    assert.match(await page.locator(battery).innerText(), /主板纽扣电池/);
    await activate(battery);
    const action = page.locator('#toggle');
    assert.match(await action.innerText(), /BT1.*弹片/);
    assert.ok(await action.isDisabled(), '完整装机时不能直接拆下电池');
    await activate('#back');
    await activate('#train');
    await activate('[data-task="battery"][data-phase="back"]');
    assert.match(await action.innerText(), /新 CR2032/);
    await activate('#toggle');
    for (const expected of [
      /正极朝上.*斜插/, /按下弹片/, /复核极性/, /核对四根直柱/, /斜托子板/,
      /10.*取回/, /10.*P2-PCIe5B/, /10.*子板/, /09.*取回/, /09.*P2-PCIe5A/, /09.*子板/,
      /放平子板/, /扳回.*锁柄/,
    ]) {
      assert.match(await action.innerText(), expected);
      assert.ok(await action.isEnabled());
      // 连续训练步骤用 DOM 事件推进，避免触发真实点按的防连击保护。
      await action.dispatchEvent('click');
    }
    assert.match(await action.innerText(), /装回.*螺钉/);
    assert.deepEqual(issues, []);
  });
}
