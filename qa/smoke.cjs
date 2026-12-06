const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
(async()=>{
 const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
 const contexts=[], pages=[];
 const tag=crypto.randomBytes(5).toString('hex');
 const password=crypto.randomBytes(24).toString('hex');
 const url=process.env.QA_URL||'http://127.0.0.1:8080/';
 try {
 for(let i=0;i<2;i++){
 const c=await browser.newContext();contexts.push(c);const p=await c.newPage();pages.push(p);
 p.on('pageerror',e=>console.error('PAGE ERROR',e.message));
 p.on('requestfailed',r=>console.error('REQUEST FAILED',r.url().split('?')[0],r.failure()?.errorText));
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
 await p.locator('[data-sp-tab="register"]').click({timeout:90000});
 const form=p.locator('#sp-register');
 await form.locator('[name=username]').fill('qa'+tag+i);
 await form.locator('[name=email]').fill('qa'+tag+i+'@example.com');
 await form.locator('[name=password]').fill(password);
 await form.locator('[name=password2]').fill(password);
 await form.locator('button[type=submit]').click();
 await p.waitForFunction(()=>document.documentElement.classList.contains('ro-authenticated'),{},{timeout:60000});
 console.log('Registration passed for QA account',i); console.log('Resource timing',JSON.stringify(await p.evaluate(()=>performance.getEntriesByType('resource').sort((a,b)=>b.duration-a.duration).slice(0,15).map(r=>({path:new URL(r.name).pathname,ms:Math.round(r.duration),bytes:r.transferSize})))));
 }
 for(const p of pages) await p.waitForFunction(()=>{const n=[...document.querySelectorAll('[data-sp-pane="guest"] [role="status"]')].find(e=>/^線上玩家：\d+$/.test(e.textContent));return n&&n.getClientRects().length>0&&Number(n.textContent.split('：')[1])>=2},{},{timeout:60000});
 console.log('Two independent authenticated lobby sessions visible');
 const p=pages[0];
 await p.evaluate(()=>localStorage.setItem('ro-survivors.characters.v1',JSON.stringify([])));
 p.on('dialog',d=>d.accept());
 await p.getByRole('button',{name:'備份角色至雲端'}).click();
 await p.getByText(/雲端備份成功/).waitFor({timeout:30000});
 await Promise.all(contexts.map(c=>c.close()));
 const c=await browser.newContext();contexts.push(c);const q=await c.newPage();pages.push(q);
 await q.goto(url,{waitUntil:'domcontentloaded',timeout:120000});
 await q.locator('[data-sp-tab="login"]').click({timeout:90000});
 await q.locator('#sp-login [name=username]').fill('qa'+tag+'0@example.com');
 await q.locator('#sp-login [name=password]').fill(password);
 await q.locator('#sp-login button[type=submit]').click();
 await q.waitForFunction(()=>document.documentElement.classList.contains('ro-authenticated'),{},{timeout:60000});
 q.on('dialog',d=>d.accept());
 await Promise.all([q.waitForEvent('framenavigated',{timeout:30000}),q.getByRole('button',{name:'從雲端還原角色'}).click()]);
 assert.equal(await q.evaluate(()=>localStorage.getItem('ro-survivors.characters.v1')),'[]');
 console.log('Cross-context synthetic save round trip passed; real character and movement not tested');
 } catch(e){fs.mkdirSync('qa-artifacts',{recursive:true});for(let i=0;i<pages.length;i++)await pages[i].screenshot({path:'qa-artifacts/page-'+i+'.png',timeout:15000,animations:'disabled'}).catch(()=>{});throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
