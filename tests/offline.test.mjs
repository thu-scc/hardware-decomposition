import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';

const entry = new URL('../dist/index.html', import.meta.url).href;
const assets = new URL('assets/', entry).href;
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
    page.on('requestfailed', request => issues.push(request.url() + ' ' + request.failure()?.errorText));
    page.on('websocket', socket => issues.push(socket.url()));
    page.on('request', request => {
      const url = request.url();
      if (url !== entry && !url.startsWith(assets) && !/^(data|blob):/.test(url)) issues.push(url);
    });
    const activate = selector => mobile ? page.locator(selector).tap() : page.locator(selector).click();
    const state = page.locator('[data-stop][aria-pressed="true"]');
    const tray = page.locator('.tray-count span');

    await page.goto(entry);
    await page.locator('#stage canvas').waitFor();
    const github = page.getByRole('link', { name: '在 GitHub 查看项目源码' });
    assert.equal(await github.getAttribute('href'), 'https://github.com/thu-scc/hardware-decomposition');
    await github.click({ trial: true });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await Promise.all(Array.from(document.images, image => image.decode()));
    });
    assert.equal(await page.locator('script[src]').count(), 2);
    assert.equal(await page.locator('link[rel="stylesheet"]').count(), 1);
    assert.equal(await page.locator('img.hardware').evaluateAll(list =>
      list.length > 0 && list.every(img => img.src.startsWith(new URL('assets/thumbnails/', location.href).href))), true);
    assert.equal(await state.innerText(), '完整装机');
    assert.equal(await tray.count(), 0);

    for (const pressed of ['true', 'false']) {
      await activate('#explode');
      assert.equal(await page.locator('#explode').getAttribute('aria-pressed'), pressed);
      assert.deepEqual(issues, []);
    }
    await activate('#desk-out');
    assert.equal(await state.innerText(), '完全拆开');
    assert.deepEqual(await page.locator('.work-tools [data-desk]').allTextContents(), ['全部拆下', '全部装回']);
    assert.deepEqual(await tray.allTextContents(), ['螺丝盘 153 颗', '随件保留 23 颗']);
    await activate('#desk-back');
    assert.equal(await state.innerText(), '完整装机');
    assert.equal(await tray.count(), 0);

    await activate('[data-dag]');
    const graph = page.locator('#flow-dialog');
    assert.equal(await graph.locator('[data-node="battery"]').innerText(), 'BT1 电池');
    assert.equal(await graph.locator('[data-node="hood"]').count(), 0);
    const chains = [
      ['support', 'under', 'daughter', 'battery', 'main'],
      ['daughter', 'aiom'], ['daughter', 'power'],
      ['drive', 'bpframe', 'backplane'],
      ['drive', 'disk'],
      ['bridge', 'gpuFeed', 'gpuBolts', 'gpu', 'gpuBlank'],
      ['raid', 'raidBlank'],
      ['cover', 'nic', 'nicBlank'],
      ['intake', 'cage'],
      ['fanFramePrep','fanPlug','fanframe','loom'], ['fan','loom'], ['fanframe', 'nvme', 'sas'], ['bp', 'bpframe', 'cage'],
      ['sas', 'raid', 'stow', 'support'], ['dac', 'nic'], ['fiber', 'optics'], ['lan', 'riser'],
    ];
    for (const chain of chains) {
      for (const [i, from] of chain.slice(0, -1).entries()) {
        const to = chain[i + 1];
        const edge = graph.locator(`path[data-from="${from}"][data-to="${to}"]`);
        assert.equal(await edge.count(), 1, `${from} → ${to}`);
      }
    }
    for(const [from,to] of [['brace','nic'],['optics','ocp'],['raidBlank','stow'],['gpuBlank','support'],['nicBlank','support']])
      assert.equal(await graph.locator(`path[data-from="${from}"][data-to="${to}"]`).count(),0,`${from} must not gate ${to}`);
    const rowSizes = await graph.locator('[data-node]').evaluateAll(nodes => {
      const rows = new Map();
      for (const { dataset: { row } } of nodes) rows.set(row, (rows.get(row) ?? 0) + 1);
      return Array.from(rows.values());
    });
    assert.ok(rowSizes.length > 0 && Math.max(...rowSizes) === 1, '同一批只演示一组关联动作');
    await activate('#flow-dialog [aria-label="关闭依赖图"]');

    await activate('.part-row[data-part="intake-1"]');
    const grilles = page.locator('.numbers [data-part^="intake-"]');
    assert.equal(await grilles.count(), 3);
    for (const [index, side] of [[1, '中间'], [2, '右侧'], [0, '左侧']]) {
      await activate('.numbers [data-part="intake-' + (index + 1) + '"]');
      assert.ok((await page.locator('.detail-heading h2').innerText()).includes(side));
    }
    await activate('#desk-out[data-scope="intake"]');
    await activate('.part-row[data-part="intake-1"]');
    await activate('#desk-back[data-scope="intake"]');
    assert.equal(await state.innerText(), '完整装机');

    await activate('.part-row[data-part="nic-1"]');
    await activate('#desk-out[data-scope="nic"]');
    assert.deepEqual(await tray.allTextContents(), ['螺丝盘 3 颗'], '单换 IB 卡只卸上盖和板卡螺钉，四颗 GPU 横梁螺钉留在机箱上');
    await activate('.part-row[data-part="nic-1"]');
    await activate('#desk-back[data-scope="nic"]');
    assert.equal(await state.innerText(), '完整装机');

    // Servicing the PCB clears the complete carriers, leaving all 24 disks attached.
    await activate('.part-row[data-part="backplane-1"]');
    assert.ok(await page.locator('#toggle').isDisabled());
    await activate('#desk-out[data-scope="backplane"]');
    assert.deepEqual(await tray.allTextContents(), ['螺丝盘 16 颗']);
    await activate('.part-row[data-part="drive-1"]');
    await activate('.numbers [data-part="drive-21"]');
    assert.ok(await page.locator('#toggle').isEnabled(), '背板移走后仍可操作已抽出的托架');
    await activate('#back');
    await activate('.part-row[data-part="backplane-1"]');
    await activate('#desk-back[data-scope="backplane"]');
    assert.equal(await state.innerText(), '完整装机');
    assert.equal(await tray.count(), 0);

    await activate('.part-row[data-part="drive-1"]');
    for (const [index, thumbnail] of [[1, 'drive'], [3, 'sata'], [13, 'sata'], [24, 'sata']]) {
      await activate('.numbers [data-part="drive-' + index + '"]');
      assert.match(await page.locator('.pathlabel').innerText(), index===1 ? /D7-PS1010.*J17/ : /D3-S4620.*扩展器.*J18/);
      assert.ok((await page.locator('#inspect-model img').getAttribute('src')).includes(thumbnail + '.'));
    }
    await activate('#back');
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
      /正极朝上.*斜插/, /按下弹片.*复核极性/, /核对四根直柱/, /水平托稳子板/,
      /接回子板底面线 10、09、20/,
      /垂直落板/, /扳回.*锁柄/,
    ]) {
      assert.match(await action.innerText(), expected);
      if ((await action.innerText()).includes('10、09')) {
        assert.match(await page.locator('.course-step p').innerText(), /09.*P2-PCIe5A_VPP.*10.*P2-PCIe5B.*20.*P1-PCIe5B.*10、09、20/);
      }
      assert.ok(await action.isEnabled());
      // 连续训练步骤用 DOM 事件推进，避免触发真实点按的防连击保护。
      await action.dispatchEvent('click');
    }
    assert.match(await action.innerText(), /装回.*螺钉/);
    assert.deepEqual(issues, []);
  });
}
