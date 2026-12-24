import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';

const dir = mkdtempSync(join(tmpdir(), 'racklab-item-'));
let browser;
before(async () => {
  // Expose pose measurements only in a temporary copy of the offline build.
  cpSync(new URL('../dist/', import.meta.url), dir, { recursive: true });
  const assets = join(dir, 'assets');
  const file = join(assets, readdirSync(assets).find(name => /^app\..+\.js$/.test(name)));
  writeFileSync(file, readFileSync(file, 'utf8').replace('  function W() {', `
    window.measurePart = (id,local) => {
      const node=l.parts.get(id);
      const point=local ? node.localToWorld(new I(...local)) : new ln().setFromObject(node,true).getCenter(new I());
      const p=point.project(o);
      const rect=e.getBoundingClientRect();
      return {pos:node.position.toArray(),rot:node.quaternion.toArray(),selected:re.selected,
        at:[rect.left+(1+p.x)*rect.width/2,rect.top+(1-p.y)*rect.height/2],
        camera:[...a.target.toArray(),...o.position.toArray()],near:o.near,fov:o.fov,table:re.table,view:re.view,
        parked:!!node.userData.parked,busy:re.busy,removed:[...re.removed],cursor:re.cursor[id]||0};
    };
    window.selectPart = id => Ah.select(id);
    window.rate = () => animationRate();
    function W() {`));
  browser = await chromium.launch({ channel: 'chrome' });
});
after(async () => {
  await browser?.close();
  rmSync(dir, { recursive: true, force: true });
});
async function open(t) {
  const p = await browser.newPage({ offline:true, viewport:{width:1440,height:920}, reducedMotion:'reduce' });
  const errors = [];
  p.on('pageerror', e => errors.push(e.message));
  t.after(async () => { await p.close(); assert.deepEqual(errors, []); });
  p.setDefaultTimeout(12_000);
  await p.goto(pathToFileURL(join(dir, 'index.html')).href);
  await p.waitForFunction(() => window.measurePart);
  return p;
}
const measure = (page, id='fan-1') => page.evaluate(id => measurePart(id), id);
const idle = page => page.waitForFunction(() => !measurePart('fan-1').busy);
const close = (a, b) => assert.ok(a.every((v,i) => Math.abs(v-b[i]) < .001), JSON.stringify({a,b}));

test('俯视推进可越过原旋转中心，微距仍可侧移、后退和归位', async t => {
  const p = await open(t);
  await p.locator('[data-stop="1"]').click();
  await p.locator('#label-switch').click();
  await p.keyboard.press('4');
  await p.waitForFunction(() => {
    const {view,camera}=measurePart('fan-1');
    return view==='top' && Math.hypot(camera[3]-camera[0],camera[5]-camera[2])<.1;
  });
  const top = await measure(p);
  // Start close to the motherboard. Even at the wheel's zoom limit,
  // forward travel must continue into the gap between the DIMM banks.
  await p.evaluate(() => {
    for(let i=0;i<32;i++)document.querySelector('#zoom-in').click();
  });
  await p.waitForFunction(() => measurePart('fan-1').near < 1);
  const before = await measure(p);
  await p.keyboard.down('w');
  await p.waitForFunction(y => measurePart('fan-1').camera[4] < y - 3, before.camera[1]);
  await p.keyboard.up('w');
  const inside = await measure(p);
  assert.ok(inside.camera[4] > inside.camera[1] && inside.near < 1);
  assert.equal(inside.fov,top.fov);
  assert.ok(await p.locator('.model-title').isHidden());
  close([inside.camera[3],inside.camera[5]],[before.camera[3],before.camera[5]]);
  await p.keyboard.press('d');
  const right = await measure(p);
  assert.ok(right.camera[3] > inside.camera[3]);
  await p.keyboard.press('s');
  assert.ok((await measure(p)).camera[4] > right.camera[4]);
  await p.keyboard.press('4');
  await p.waitForFunction(y => Math.abs(measurePart('fan-1').camera[4]-y)<.001,top.camera[4]);
  close((await measure(p)).camera,top.camera);
  assert.ok(await p.locator('.model-title').isVisible());

  // At the far limit S must neither move farther back nor freeze D and E.
  await p.evaluate(() => {
    for(let i=0;i<16;i++)document.querySelector('#zoom-out').click();
  });
  await p.waitForFunction(() => measurePart('fan-1').near > 600);
  const far = await measure(p);
  await p.evaluate(() => {
    for(const type of ['keydown','keyup'])
      for(const key of 'sde')document.dispatchEvent(new KeyboardEvent(type,{key}));
  });
  const moved = await measure(p);
  assert.ok(moved.camera[3]>far.camera[3] && moved.camera[5]<far.camera[5]);
  assert.ok(Math.abs(moved.camera[4]-far.camera[4]) < .01);
});

test('逐步拆下风扇，桌面原地提选，独立装回并保持其余风扇和镜头', async t => {
  const p = await open(t);
  assert.equal(await p.evaluate(() => rate()), .5);
  await p.locator('#speed').click();
  await p.locator('[data-rate="2"]').click();
  assert.equal(await p.evaluate(() => rate()), 1);
  await p.locator('[data-stop="1"]').click();
  await p.locator('#label-switch').click();
  const start = await measure(p);
  const select = id => p.locator('.part-row[data-part="'+id+'"]').click();
  const step = () => p.locator('#toggle').dispatchEvent('click');
  await select('fan-1');
  await step();
  await step();
  assert.equal((await measure(p)).cursor, 2);
  await p.emulateMedia({ reducedMotion:'no-preference' });
  await step();
  await idle(p);
  await p.waitForFunction(before => measurePart('fan-1').camera.every((v,i) => Math.abs(v-before[i])<.001), start.camera);
  const stored = await measure(p);
  assert.ok(stored.parked && stored.selected === null);
  assert.deepEqual(stored.removed, ['cover-1','fan-1']);
  assert.equal(stored.view,start.view);
  await p.emulateMedia({ reducedMotion:'reduce' });
  await select('fan-1');
  await p.locator('.numbers [data-part="fan-2"]').click();
  await p.locator('#single-part').click();
  await p.locator('#table-view').click();
  await p.waitForFunction(() => measurePart('fan-1').table && measurePart('fan-1').camera[4]>5000);
  const mat = await measure(p), peer = await measure(p,'fan-2');
  await p.mouse.click(...mat.at);
  await p.waitForFunction(y => measurePart('fan-1').pos[1]===y+12, mat.pos[1]);
  const held = await measure(p);
  close(held.camera,mat.camera);
  close(held.rot,mat.rot);
  close(held.pos,[mat.pos[0],mat.pos[1]+12,mat.pos[2]]);
  close((await measure(p,'fan-2')).pos,peer.pos);
  assert.ok(await p.locator('#hotspot').isHidden());
  await p.mouse.click(110,310);
  await p.waitForFunction(y => measurePart('fan-1').pos[1]===y, mat.pos[1]);
  assert.equal((await measure(p)).selected,null);
  close((await measure(p)).pos,mat.pos);
  await p.mouse.click(...mat.at);
  await p.emulateMedia({ reducedMotion:'no-preference' });
  await p.locator('#single-part').click();
  await idle(p);
  await p.waitForFunction(before => measurePart('fan-1').camera.every((v,i) => Math.abs(v-before[i])<.001), mat.camera);
  const back=await measure(p);
  close(back.pos,start.pos);
  assert.deepEqual(back.removed,['cover-1','fan-2']);
  assert.ok(back.table && back.view==='top' && !back.parked && !back.selected && !back.cursor);
  close((await measure(p,'fan-2')).pos,peer.pos);
  await p.emulateMedia({ reducedMotion:'reduce' });
  await p.locator('[data-stop="5"]').click();
  await select('fan-1');
  assert.ok(await p.locator('#single-part').isDisabled(), '缺少风扇架不能装回风扇');
});

test('关机、交流电源和防静电步骤误选后可返回原步骤，提示不指向上盖', async t => {
  const p = await open(t);
  for(const lesson of ['gpu','u2','memory']){
    await p.locator('#train').click();
    await p.locator('[data-task="'+lesson+'"][data-phase="out"]').click();
    for(const [index,label] of ['返回关机确认','返回交流电源线','返回断电与防静电检查'].entries()){
      const op = p.locator('#toggle'), title = await op.innerText();
      const before=await p.locator('.course-step h3').innerText();
      if(index===0){
        const text=lesson==='gpu'?'U.2 SSD':'SATA SSD';
        await p.locator('.marker button:visible').filter({hasText:text}).first().click();
      }else if(index===1){
        // Click the PSU fan grille alongside the AC input, as in issue #4.
        await p.waitForFunction(()=>measurePart('psu-2').camera[5] < -365);
        const grille=await p.evaluate(()=>measurePart('psu-2',[16.7,0,-92.4]).at);
        await p.mouse.click(...grille);
        assert.equal((await measure(p)).selected,'psu-2');
      }else{
        await p.evaluate(()=>selectPart('drive-1'));
      }
      const actions = p.locator('.actions');
      assert.ok(!(await actions.innerText()).includes('机箱上盖'));
      await actions.getByRole('button',{name:label}).click();
      assert.equal(await op.innerText(),title);
      assert.equal(await p.locator('.marker.selected [data-pin="cover-1"]').count(),0);
      assert.equal(await p.locator('.course-step h3').innerText(),before);
      assert.equal(await p.locator('.progress span').innerText(),'第 '+(index+1)+' 步');
      await op.dispatchEvent('click');
    }
    await p.evaluate(()=>selectPart('psu-2'));
    assert.match(await p.locator('.actions').innerText(), lesson==='u2'?/选择.*00/:/选择机箱上盖/);
    await p.locator('#reset').click();
  }
});
