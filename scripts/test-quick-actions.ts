/**
 * [INPUT]: 隔离 Playwright、真实快捷操作组件与虚构的地区/浏览器 IPC。
 * [OUTPUT]: 启动地区、未知地区安全默认值以及异步结果不覆盖用户选择的回归。
 * [POS]: 不访问真实系统设置、浏览器资料或网络。
 * [PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
 */
import {strict as assert} from 'node:assert';
import type {Browser} from 'playwright-core';
export async function testQuickActions(browser:Browser,base:string){
 const context=await browser.newContext();
 await context.route('**/*',route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
 const page=await context.newPage();page.setDefaultTimeout(10000);
 try{
  const select=()=>page.getByRole('combobox',{name:'国家地区'});
  await page.goto(base+'/tests/identities.html?panel=quick&region=ph');
  await page.getByText('菲律宾 · 马尼拉',{exact:true}).waitFor();
  assert.match(await select().innerText(),/菲律宾 · 马尼拉/);
  await page.reload();
  await page.getByText('菲律宾 · 马尼拉',{exact:true}).waitFor();
  assert.match(await select().innerText(),/菲律宾 · 马尼拉/);
  await page.goto(base+'/tests/identities.html?panel=quick');
  await select().waitFor();
  await page.getByText('请选择国家地区',{exact:true}).waitFor();
  assert.equal(await page.getByRole('button',{name:'重置时区、语言'}).isDisabled(),true);
  assert.equal(await page.getByRole('button',{name:'切换浏览器指纹'}).isDisabled(),true);
  assert.equal(await page.getByRole('button',{name:'清理浏览器缓存'}).isEnabled(),true);
  await page.goto(base+'/tests/identities.html?panel=quick&region=ph&defer');
  await page.waitForFunction(()=>(window as any).identityFixture.pending.includes('browser_read'));
  await select().click();await page.getByRole('option',{name:'新加坡'}).click();
  await page.evaluate(async()=>{(window as any).identityFixture.release('browser_read');await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));});
  assert.match(await select().innerText(),/新加坡/);
  return 3;
 }finally{await context.close();}
}
