import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

test('自由探索逐步操作保留键盘焦点，长按不连跳，手动换焦点不会被夺回', async t => {
  const browser = await chromium.launch({channel:'chrome'});
  t.after(()=>browser.close());
  const page = await browser.newPage({offline:true,reducedMotion:'no-preference',viewport:{width:1366,height:768}});
  const errors = [];
  page.on('pageerror',e=>errors.push(e.message));
  t.after(()=>assert.deepEqual(errors,[]));
  page.setDefaultTimeout(12_000);
  await page.goto(new URL('../dist/index.html?storage=direct',import.meta.url).href);
  await page.locator('#stage canvas').waitFor();
  const toggle=page.locator('#toggle');
  const waitForStep = text=>page.waitForFunction(label=>document.querySelector('#toggle:enabled')?.innerText.trim()===label,text);
  await page.locator('.part-row[data-part="cover-1"]').click();
  await page.locator('#focus').click();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  assert.equal(await page.locator('#toggle:focus').count(),1);
  await page.keyboard.down('Enter');
  await waitForStep('卸下右侧上盖螺钉');
  await page.keyboard.down('Enter');
  await page.keyboard.up('Enter');
  assert.equal(await page.locator('#toggle:enabled:focus').count(),1);
  assert.equal(await toggle.innerText(),'卸下右侧上盖螺钉');
  await page.keyboard.press('Enter');
  assert.ok(await toggle.isDisabled());
  await page.locator('#focus').focus();
  await page.locator('#toggle:enabled').waitFor();
  assert.equal(await page.locator('#focus:focus').count(),1);
  assert.equal(await page.locator('.fast-grid .loose').count(),2);

  await page.emulateMedia({reducedMotion:'reduce'});
  await page.locator('#reset').click();
  for(let i=0;i<2;i++) {
    await page.locator('.part-row[data-part^="drive-"]').click();
    await page.locator('.numbers [data-part="drive-22"]').click();
    if(!i) await page.locator('#single-part').click();
  }
  await page.emulateMedia({reducedMotion:'no-preference'});
  await toggle.focus();
  // Use keyboard.press rather than locator.press, which could refocus a new button.
  for(let i=0;i<12;i++) {
    const label=await toggle.innerText();
    assert.equal(await page.locator('#toggle:enabled:focus').count(),1,label);
    if(label==='装回底部螺钉 4 / 4') break;
    await page.keyboard.press('Enter');
    await page.waitForFunction(prev=>{
      const btn=document.querySelector('#toggle:enabled');
      return btn&&btn.innerText!==prev;
    },label);
  }
  assert.equal(await toggle.innerText(),'装回底部螺钉 4 / 4');
  assert.equal(await page.locator('.fast-grid .loose').count(),1);
  await page.keyboard.press('Enter');
  await waitForStep('将托架转回竖直');
  assert.equal(await page.locator('#toggle:enabled:focus').count(),1);
  assert.equal(await page.locator('.fast-grid .loose').count(),0);
});
