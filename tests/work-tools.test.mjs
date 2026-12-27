import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';

let browser;
before(async () => { browser = await chromium.launch({ channel: 'chrome' }); });
after(async () => { await browser?.close(); });

// Use the shipped UI throughout, including part selection and session changes.
async function open(t, storage = 'raid', reducedMotion = 'reduce') {
  const viewport = storage === 'direct' ? { width: 1024, height: 640 } : { width: 1366, height: 768 };
  const page = await browser.newPage({ offline: true, viewport, reducedMotion });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  t.after(async () => { await page.close(); assert.deepEqual(errors, []); });
  page.setDefaultTimeout(10_000);
  await page.goto(new URL('../dist/index.html?storage=' + storage, import.meta.url).href);
  const workspace = page.locator('.workspace');
  await workspace.locator('#stage canvas').waitFor();
  const panel = workspace.locator('#work-tools-panel');
  async function tools(selector) {
    await workspace.locator('#work-tools-toggle').click();
    await panel.waitFor();
    if (selector) await panel.locator(selector).click();
    return panel;
  }
  return { page, workspace, tools };
}

for (const storage of ['raid', 'direct']) {
  test(storage + ' · 左侧保留刚拆下的分组，装回风扇不合上先前打开的上盖', async t => {
    const { workspace, tools } = await open(t, storage);
    await tools('[data-work-stop="1"]');
    await workspace.locator('.marker button[data-pin^="fan-"]').click();
    await tools('[data-kind="fan"][data-work-batch="out"]');
    const fans = await tools();
    assert.ok(await fans.locator('[data-kind="fan"][data-work-batch="out"]').isDisabled());
    await fans.locator('[data-kind="fan"][data-work-batch="back"]').click();
    const menu = await tools();
    assert.equal(await menu.locator('[data-work-stop][aria-pressed="true"]').innerText(), '打开上盖');

    // The frame is a group of one. Its batch refit also seats its supports,
    // while the rest of the stripped machine must stay on the mat.
    await menu.locator('[data-work-stop="5"]').click();
    await workspace.locator('.marker button[data-pin="fanframe-1"]').click();
    await tools('[data-kind="fanframe"][data-work-batch="back"]');
    const frame = await tools();
    assert.ok(await frame.locator('[data-kind="fanframe"][data-work-batch="back"]').isDisabled());
    assert.ok(await frame.locator('[data-kind="all"][data-work-batch="back"]').isEnabled());
  });
}

test('从桌面查看一张 H100，退出单卡演示时保留所选卡和整机进度', async t => {
  const { workspace, tools } = await open(t);
  await tools('[data-work-stop="2"]');
  const overview = workspace.locator('#scene-overview');
  for (const label of ['机箱近景', '桌面总览']) {
    await workspace.locator('#view').click();
    assert.equal(await overview.innerText(), label);
    await overview.click();
  }
  await workspace.locator('.marker button[data-pin^="gpu-"]').click();
  const actions = workspace.locator('#work-action');
  await actions.waitFor();
  const before = await actions.innerText();
  assert.match(before, /H100 加速卡 \d+/);
  await tools('[data-work-tool="inspect"]');
  assert.ok(await actions.isHidden());
  await tools('[data-work-tool="inspect"]');
  await tools('[data-work-tool="card"]');
  await workspace.locator('#work-step').click();
  assert.match(await workspace.locator('#work-name').textContent(), /^02 \/ /);
  await tools('[data-work-tool="exit"]');
  await actions.waitFor();
  assert.equal(await actions.innerText(), before);
  const menu = await tools();
  assert.equal(await menu.locator('[data-work-stop="2"]').getAttribute('aria-pressed'), 'true');
});

test('从左侧进入内轨单练并返回机架，九路外线两端可独立选择和插拔', async t => {
  const { workspace, tools } = await open(t, 'direct');
  await workspace.locator('#rack').click();
  await tools('[data-work-tool="rails"]');
  assert.equal(await workspace.locator('[data-work-screw]').count(), 4);
  await tools('[data-work-tool="rails-back"]');
  assert.equal(await workspace.locator('#rack').getAttribute('aria-pressed'), 'true');

  const menu = await tools();
  const links = await menu.locator('[data-work-jack]').evaluateAll(buttons =>
    Object.fromEntries(buttons.map(b => [b.dataset.workJack, b.textContent.trim()])));
  const ids = ['ac1', 'ac2', 'ac3', 'ac4', 'lan1', 'lan2', 'lc1', 'lc2', 'ib'];
  assert.deepEqual(Object.keys(links).sort(), ids.flatMap(id => [id + '/near', id + '/far']).sort());
  const step = workspace.locator('#work-step');
  for (const id of ids) {
    // PDU first. The server-side AC plugs start disconnected on the bench.
    for (const side of ['far', 'near']) {
      const key = id + '/' + side, port = links[key];
      const jack = menu.locator('[data-work-jack="' + key + '"]');
      await jack.click();
      await step.waitFor();
      const reconnect = side === 'near' && id.startsWith('ac');
      assert.equal(await step.innerText(), (reconnect ? '接回' : '拔出') + port, key);
      await step.click();
      await tools();
      assert.equal(await jack.getAttribute('aria-pressed'), 'true', key);
      assert.equal(await jack.getAttribute('title'), reconnect ? '已接入' : '已拔下', key);
    }
  }
});

test('整机播放中从左侧查看实时依赖图，再直接切换到打开上盖', async t => {
  const { page, tools } = await open(t, 'raid', 'no-preference');
  await tools('[data-kind="all"][data-work-batch="out"]');
  const playing = await tools();
  assert.equal(await playing.locator('[data-work-batch]').count(), 0);
  assert.equal(await playing.locator('[data-work-stop]:enabled').count(), 6);
  await playing.locator('[data-work-tool="dag"]').click();
  const graph = page.locator('#flow-dialog');
  assert.match(await graph.locator('#flow-phase').innerText(), /拆下 · 第 \d+ \/ \d+ 批/);
  assert.ok(await graph.locator('[data-node][aria-current="step"]').count());
  await graph.getByRole('button', { name: '关闭依赖图' }).click();
  await tools('[data-work-stop="1"]');
  const stopped = await tools();
  assert.equal(await stopped.locator('[data-work-stop][aria-pressed="true"]').innerText(), '打开上盖');
  assert.ok(await stopped.locator('[data-kind="all"][data-work-batch="back"]').isEnabled());
});

for (const motion of ['no-preference','reduce']) {
  test(motion+' · 在视图区用回车连续操作，整件移出后焦点回到拆装菜单', async t => {
    const {page,workspace}=await open(t,'raid',motion);
    await workspace.locator('.marker button[data-pin="cover-1"]').click();
    const step=workspace.locator('#work-step');
    await step.focus();
    for (const label of ['卸下右侧上盖螺钉','同时按住两个释放按钮']) {
      await page.keyboard.press('Enter');
      await workspace.locator('#work-step:focus').filter({hasText:label}).waitFor();
    }
    await workspace.locator('#work-piece').focus();
    await page.keyboard.press('Enter');
    await workspace.locator('#work-tools-toggle:focus').waitFor();
    await page.keyboard.press('Enter');
    await workspace.locator('#work-tools-panel').waitFor();
    await page.keyboard.press('Escape');
    assert.ok(await workspace.locator('#work-tools-toggle:focus').count());
    assert.ok(await workspace.locator('#work-tools-panel').isHidden());
  });
}
