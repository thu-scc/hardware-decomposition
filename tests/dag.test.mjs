import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { chromium } from 'playwright-core';

let browser;
before(async () => { browser = await chromium.launch({ channel: 'chrome' }); });
after(async () => { await browser?.close(); });

// Compare exact SVG intervals so even a short shared segment is detected.
// A point crossing or a shared branch at the same source/destination is fine.
function overlaps(edges) {
  const segments = [], conflicts = [];
  for (const { from, to, d } of edges) {
    const [move, x, y, ...commands] = d.match(/[a-z]|-?\d*\.?\d+/gi);
    assert.equal(move, 'M');
    assert.ok(commands.length && commands.length % 2 === 0, d);
    const point = [Number(x), Number(y)];
    for (let i = 0; i < commands.length; i += 2) {
      const axis = 'HV'.indexOf(commands[i]);
      assert.notEqual(axis, -1, d);
      const fixed = point[1 - axis], a = point[axis], b = Number(commands[i + 1]);
      point[axis] = b;
      const min = Math.min(a, b), max = Math.max(a, b);
      for (const s of segments) {
        if (s.axis !== axis || s.fixed !== fixed || s.from === from || s.to === to) continue;
        const lo = Math.max(min, s.min), hi = Math.min(max, s.max);
        if (lo < hi) conflicts.push(`${s.from}→${s.to} / ${from}→${to} ${axis ? 'x' : 'y'}=${fixed} [${lo}, ${hi}]`);
      }
      segments.push({ from, to, axis, fixed, min, max });
    }
  }
  return conflicts;
}

for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
  test(`${viewport.width}px H100 拆下与装回依赖图的独立连线不重叠，前置和后续对应实际操作`, async t => {
    const page = await browser.newPage({ viewport, offline: true, reducedMotion: 'reduce' });
    t.after(() => page.close());
    page.setDefaultTimeout(10_000);
    await page.goto(new URL('../dist/index.html', import.meta.url).href);
    await page.locator('.part-row[data-part="gpu-1"]').click();
    await page.locator('[data-dag]').click();
    const graph = page.locator('#flow-dialog'), conflicts = [];
    let removal;
    for (const install of [false, true]) {
      if (install) await graph.getByRole('button', { name: '装回', exact: true }).click();
      const edges = await graph.locator('path[data-from][data-to]').evaluateAll(paths =>
        paths.map(p => ({ ...p.dataset, d: p.getAttribute('d') })));
      const pairs = edges.map(({ from, to }) => install ? `${to}→${from}` : `${from}→${to}`).sort();
      assert.equal(new Set(pairs).size, pairs.length, '每条直接依赖只绘制一次');
      if (install) {
        // Align bridges before tightening. A loose optical module may
        // already carry its LC plug when it is inserted into the cage.
        const expected = removal.filter(e => !['cover→bridge', 'bridge→gpuFeed', 'gpuBolts→gpu', 'fiber→optics'].includes(e));
        assert.deepEqual(pairs, [...expected, 'gpuBolts→bridge', 'bridge→gpu'].sort());
      }
      else {
        for (const pair of ['cover→bridge', 'bridge→gpuFeed', 'gpuFeed→gpuBolts', 'gpuBolts→gpu', 'gpu→signal', 'gpu→gpuBlank', 'gpu→gpuCaps', 'fiber→optics', 'cover→nic', 'intake→cage', 'drive→bpframe']) {
          assert.ok(pairs.includes(pair), pair);
        }
        assert.ok(!pairs.some(e => /^(gpuBlank|gpuCaps|nicBlank|raidBlank|ioPlate|optics)→/.test(e)));
        removal = pairs;
      }
      conflicts.push(...overlaps(edges));

      for (const [node, prior, following] of [
        ['gpuBlank', 'H100', '无'],
        ['gpuCaps', 'H100', '无'],
        ['gpuBolts', 'H100 供电', install ? 'NVLink 桥' : 'H100'],
        ['bridge', install ? 'H100 挡板螺钉' : '上盖', install ? 'H100' : 'H100 供电'],
        ['nic', 'OSFP 直连线、上盖', install ? '网卡补位挡板、取回阵列卡端线束' : '网卡补位挡板、理开阵列卡端线束'],
        ['cage', '进风网罩、背板支架、前面板排线', '无'],
        ['inlet', '风扇架', '背板支架、主板'],
        ['bpframe', '托架与盘、背板供电线、进风传感器引线', '硬盘背板、硬盘笼'],
      ]) {
        await graph.locator(`[data-node="${node}"]`).click();
        const [prev, next] = await graph.locator('.flow-info span').allTextContents();
        const labels = text => text.split('、').sort();
        assert.deepEqual(labels(prev.replace(/^前置\s+/, '')), labels(install ? following : prior), node);
        assert.deepEqual(labels(next.replace(/^后续\s+/, '')), labels(install ? prior : following), node);
      }
    }
    assert.deepEqual(conflicts, []);
  });
}
