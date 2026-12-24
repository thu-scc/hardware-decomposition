import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

for (const mode of ['direct', 'raid']) {
  test(mode + ' 盘位核对与单项课按接线配置和实际插头状态显示', async t => {
    const browser = await chromium.launch({ channel: 'chrome' });
    t.after(() => browser.close());
    const page = await browser.newPage({ offline: true, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(new URL('../dist/index.html?storage=' + mode, import.meta.url).href);
    await page.locator('#stage canvas').waitFor();
    const raid = mode === 'raid';

    // Use the real plug controls. Reduced motion finishes each action synchronously.
    const result = await page.evaluate(raid => {
      const click = selector => {
        const button = document.querySelector(selector);
        if (!button || button.disabled) throw Error(selector + ' 不可用 ' + (document.querySelector('.warning')?.innerText ?? ''));
        button.click();
      };
      function select(kind, n) {
        if (!document.querySelector('.numbers.' + kind)) {
          document.querySelector('#back')?.click();
          click('.part-row[data-part^="' + kind + '-"]');
        }
        click('.numbers [data-part="' + kind + '-' + n + '"]');
      }
      function bay(slot) {
        select('drive', slot + 1);
        const spec = document.querySelector('.pathlabel').innerText;
        const check = document.querySelector('.live-op p').innerText;
        if (!check.includes(spec) && !(spec.includes('占位件') && check.includes('占位件')))
          throw Error('盘位 ' + slot + ' 核对与详情不符 ' + check + ' / ' + spec);
        return spec;
      }
      const initial = Array.from({ length: 24 }, (_, slot) => bay(slot));
      const readings = {};
      const tray = raid ? 0 : 20;
      bay(tray);
      for (let i = 0; i < 3; i++) click('#toggle');
      readings.unseated = document.querySelector('.pathlabel').innerText;
      click('#single-part');
      select('drive', tray + 1);
      readings.removed = document.querySelector('.pathlabel').innerText;
      click('#single-part');
      click('[data-stop="1"]');
      click('.part-row[data-part="fanframe-1"]');
      click('#desk-out[data-scope="fanframe"]');
      for (const wire of raid ? [44, 45] : [44, 45, 41]) {
        const slot = wire === 44 ? 0 : wire === 45 ? 2 : 20;
        const ends = wire === 41 ? ['liftA', 'liftB'] : ['lift', 'pull'];
        if (wire === 45 && raid) ends.push('liftB');
        for (const end of ends) {
          const button = '#end-wire-' + wire + '-' + end;
          select('wire', wire);
          click(button);
          click('#toggle'); // Unlock without moving the plug.
          click('#toggle');
          readings[wire + end] = bay(slot);
          select('wire', wire);
          click(button);
          click('#toggle');
          if (bay(slot) !== initial[slot]) throw Error(button + ' 接回后状态不符');
        }
        select('wire', wire);
        click('#single-part');
        readings[wire + 'off'] = bay(slot + 1);
        if (wire === 44 && bay(2) !== initial[2]) throw Error('44 号线影响其他盘组');
      }
      if (!raid) {
        readings.filler = bay(4);
        select('wire', 41);
        for (let i = 0; i < 3; i++) click('#toggle'); // Lay out, reconnect and check the board end.
        readings.partial = bay(21);
        select('wire', 41);
        click('#toggle');
        click('#toggle');
        readings.restored = bay(20);
      }
      click('#train');
      click('[data-task="' + (raid ? 'u2' : 'sata') + '"][data-phase="out"]');
      for (let i = 0; i < 3; i++) click('#toggle');
      const lesson = document.querySelector('.course-step p').innerText;
      return { initial, readings, lesson };
    }, raid);

    const { initial, readings, lesson } = result;
    for (const [i, text] of initial.entries()) {
      const expected = raid
        ? i < 2 ? /44 号线.*阵列卡 J17/ : /SAS 扩展器.*45 号线.*阵列卡 J18/
        : i < 2 ? /44 号线.*主板 P2-PCIe5B/ : i < 4 ? /45 号线.*主板 P1-PCIe5B/
        : i === 20 || i === 21 ? /41 号线.*主板 SATA0–1/ : /空托架.*占位件/;
      assert.match(text, expected, '盘位 ' + i + ' ' + text);
      if (!text.includes('占位件')) assert.match(text, /当前.*端已接/);
      assert.doesNotMatch(text, /未接|未连数据通道|已识盘/);
    }
    assert.ok(lesson.includes(initial[raid ? 0 : 20]), lesson);
    assert.match(readings.unseated, /托架已离座.*盘尾未接背板.*背板端已接/);
    assert.match(readings.removed, /盘体已取下.*盘尾未接背板.*背板端已接/);
    const host = raid ? '阵列卡' : '主板';
    for (const wire of [44, 45]) {
      assert.ok(readings[wire + 'lift'].includes(host + '端未接'));
      assert.ok(readings[wire + 'pull'].includes(host + '端已接'));
      if (wire !== 45 || !raid) assert.match(readings[wire + 'pull'], /背板端未接/);
      assert.match(readings[wire + 'off'], /已在桌面.*端未接/);
    }
    if (raid) {
      assert.match(readings['45pull'], /上行 A 未接.*上行 B 已接/);
      assert.match(readings['45liftB'], /上行 A 已接.*上行 B 未接/);
      assert.match(readings['45off'], /上行 A 未接.*上行 B 未接/);
    } else {
      assert.match(readings['41liftA'], /主板端未接.*背板端已接/);
      assert.match(readings['41liftB'], /主板端已接.*背板端未接/);
      assert.match(readings['41off'], /已在桌面.*主板端未接.*背板端未接/);
      assert.equal(readings.partial, readings['41liftB']);
      assert.equal(readings.restored, initial[20]);
      assert.equal(readings.filler, initial[4]);
    }
    assert.deepEqual(errors, []);
  });
}
