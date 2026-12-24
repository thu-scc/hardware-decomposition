import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

test('自动锁舌仅在拆卸时手动释放，保留把手、内存卡扣和压片螺钉操作', async t => {
  const dir = mkdtempSync(join(tmpdir(), 'racklab-latches-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  cpSync(new URL('../dist/', import.meta.url), dir, { recursive: true });
  const assets = join(dir, 'assets');
  const app = join(assets, readdirSync(assets).find(name => /^app\..+\.js$/.test(name)));
  const source = readFileSync(app, 'utf8');
  // Exercise the real solver, including AUTO deflection of the internal
  // catches. Reading only the final logical flags would miss a reverse pulse.
  writeFileSync(app, source.replace(/return\s*\{\s*tick,\s*restore\s*\};/, `
    window.motion={controls,steps,joints,duration,sampleClock,
      seek(ms){elapsed=ms;last=undefined;return tick()}};
    $&`).replace('function W() {', `
    window.lab={procedures,lessons,select:Ah.select,step:Ah.togglePart,
      piece:Ah.singlePart,state:()=>re,all:deskBatch};
    function W() {`));
  const browser = await chromium.launch({ channel: 'chrome' });
  t.after(() => browser.close());
  const page = await browser.newPage({ offline:true, reducedMotion:'no-preference' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(pathToFileURL(join(dir,'index.html')).href);
  await page.waitForFunction(() => window.lab);
  const idle = () => page.waitForFunction(() => !lab.state().busy);

  // Check all four PSUs and the grouped front-panel lesson at the source
  // of both reduced-motion and ordinary step-by-step procedures.
  await page.evaluate(() => {
    const check = (ok, msg) => { if (!ok) throw Error(msg); };
    for (const [id, p] of lab.procedures) {
      if (!/^(psu|fan|drive|intake|cover|battery|gpu|wire)-/.test(id)) continue;
      const back = p.ops.slice(p.split);
      for (const op of back) {
        for (const [key, value] of Object.entries(op.flags)) {
          check(!value || !/\/(release2?|left|right|clip[AB]?)$/.test(key), id + ' 装回时触发解锁 ' + op.label);
        }
      }
      if (id.startsWith('psu-')) {
        check(back.every(op => op.key !== id + '/release'), id + ' 装回不应要求点击释放片');
        check(back.some(op => op.flags[id + '/engage'] === 0 && op.text.includes('自动')), id);
      }
    }
    const front = lab.lessons.get('front');
    const back = front.steps[front.split];
    check(back.text.includes('自动扣紧') && back.demo.passes.flat().every(op => op.move === -1), '网罩直接推入');
  });

  // The full teardown and refit must diverge despite identical endpoints.
  for (const install of [false, true]) {
    const sample = await page.evaluate(install => {
      lab.all(install ? 'back' : 'out', 'all');
      const { controls, steps, joints, duration, seek } = motion;
      const at = (stage, u) => {
        const step = steps.find(s => s.stage === stage);
        const ms = step.clock ? motion.sampleClock(step.clock, u, 0) : step.begin + (step.finish - step.begin) * (u - step.from) / (step.to - step.from);
        seek(install ? duration - ms : ms);
        return step.peers[0].id;
      };
      const release = controls.filter(({ key }) =>
        /^(?:lid|psu-\d+|drive-\d+|fan-\d+|intake-\d+|gpu-\d+|wire-\d+|battery-1)\/(?:release2?|clip[AB]?|left|right)$/.test(key)
      ).map(c => c.key);
      const psu = at('psu', install ? .275 : .268);
      const button = joints.get(psu + '/release').g;
      const tongue = button.parent.getObjectByName('PSU spring latch');
      const row = {release, pad:button.position.x, tooth:tongue.position.x,
        controls:controls.map(c => c.key)};
      if (install) {
        at('psu', .085);
        row.latched = [button.position.x,tongue.position.x];
        const inspect = (stage,u,key) => {
          const joint = joints.get(at(stage,u) + '/' + key);
          return [joint.t,joint.g.rotation.x,joint.g.rotation.z];
        };
        row.grille = inspect('intake',.346,'left');
        row.fan = inspect('fan',.283,'release');
        row.standby = inspect('standby',.415,'clipA');
        at('cover',.47);
        row.lid = joints.get('lid/release').g.position.y;
      }
      seek(duration);
      return row;
    }, install);
    if (install) {
      assert.deepEqual(sample.release, []);
      assert.equal(sample.pad,-27.65);
      assert.ok(sample.tooth > sample.pad + 5, '推入时只让内部锁舌越过挡边');
      assert.deepEqual(sample.latched,[-27.65,-27.65]);
      for (const key of ['dimm-1/front','dimm-1/rear','drive-1/handle','drive-1/retainer1','wire-29/lock/b','daughter-1/lock','battery-1/tilt'])
        assert.ok(sample.controls.includes(key), key);
      for (const [name, [held,x,z]] of Object.entries({ grille:sample.grille, fan:sample.fan, standby:sample.standby })) {
        assert.equal(held,0,name);
        assert.ok(Math.hypot(x,z) > .02, name + ' 弹片应随插入被动让位');
      }
      assert.equal(sample.lid,0);
    } else {
      for (const key of ['psu-1/release','fan-1/release','intake-1/left','wire-43/clipA','wire-43/clipB','wire-44/clipA','wire-45/clipB','wire-1/clipB','gpu-1/clip','lid/release'])
        assert.ok(sample.release.includes(key), key);
      assert.ok(sample.pad > -23);
    }
    await idle();
  }
  // A quick individual refit also keeps the red pad still.
  await page.evaluate(() => { lab.select('psu-3'); lab.piece(); motion.seek(motion.duration); });
  await idle();
  assert.deepEqual(await page.evaluate(() => {
    lab.select('psu-3'); lab.piece();
    const keys = motion.controls.map(c => c.key).sort();
    motion.seek(motion.duration);
    return keys;
  }), ['psu-3/engage','psu-3/handle']);
  await idle();
  // Reverse after breaking contact but before the module leaves its guide.
  await page.emulateMedia({ reducedMotion:'reduce' });
  await page.evaluate(() => {
    lab.select('psu-2');
    for (let n = 0; n < 4; n++) lab.step();
  });
  await page.emulateMedia({ reducedMotion:'no-preference' });
  assert.equal(await page.evaluate(() => {
    lab.all('back','psu');
    const control = k => motion.controls.find(c => c.key === 'psu-2/' + k);
    const release = control('release'), engage = control('engage');
    motion.seek(motion.duration);
    return release.b === 1 && release.start >= engage.end;
  }), true, '先松开已按下的释放片，再推回电源');
  await idle();
  assert.deepEqual(errors, []);
});
