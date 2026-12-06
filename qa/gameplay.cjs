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
 p.on('console',m=>{if(/RO startup/.test(m.text())||['error','warning'].includes(m.type()))console.log('BROWSER',i,m.type(),m.text().slice(0,1000))});
 p.on('response',r=>{if(r.status()>=400)console.log('HTTP',i,r.status(),r.url().split('?')[0])});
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
 console.log('PASS independent authenticated lobby sessions');for(const p of pages){console.log('Startup state',JSON.stringify(await p.evaluate(()=>{const b=document.querySelector('#sp-play');return {button:b?.textContent,disabled:b?.disabled,classes:b?.className,splash:document.querySelector('#splash')?.className,character:document.querySelector('#charselect')?.className,worker:navigator.serviceWorker?.controller?.scriptURL}})));}
 const names=['QA'+tag+'A','QA'+tag+'B'];
 const failures=[];
 try{for(let i=0;i<2;i++){const sender=pages[i],receiver=pages[1-i],message='QA-chat-'+tag+'-'+i;const field=sender.getByPlaceholder('世界聊天',{exact:true});await field.fill(message,{timeout:15000});await field.locator('..').getByRole('button',{name:'送出',exact:true}).click({timeout:15000});await receiver.getByText(message,{exact:false}).waitFor({state:'visible',timeout:30000});console.log('PASS world chat direction',i,1-i)}}catch(e){failures.push('world chat');console.error('FAIL world chat',e.message)}

 async function stage(label,fn){try{await fn();console.log('PASS',label)}catch(e){failures.push(label);console.error('FAIL',label,e.message);}}
 await Promise.all(pages.map(async(p,i)=>{const start=Date.now();await p.locator('[data-sp-tab="guest"]').click({timeout:15000}).catch(()=>{});await p.waitForFunction(()=>{const c=document.querySelector('#charselect'),b=document.querySelector('#sp-play');return (c&&!c.classList.contains('hidden')&&c.getClientRects().length>0)||(b&&!b.disabled&&b.classList.contains('ready')&&b.getClientRects().length>0)},{},{timeout:120000});console.log('Startup ready wait ms',Date.now()-start);if(!(await p.locator('#charselect').isVisible()))await p.locator('#sp-play.ready').click({timeout:15000});await p.locator('#charselect').waitFor({state:'visible',timeout:60000});const create=p.locator('#charselect #btn-create');if(await create.isVisible()){await create.click({timeout:15000});}else{const empty=p.locator('#slots .slot').filter({hasNot:p.locator('.slot-name')}).first();await empty.dblclick({timeout:15000});}await p.locator('#cc-name').waitFor({state:'visible',timeout:30000});await p.locator('#cc-name').fill(names[i]);await p.locator('#cc-ok').click({timeout:60000});await p.locator('#slots .slot-name').filter({hasText:names[i]}).waitFor({timeout:60000});}));
 const p=pages[0];
 const snapshot=await p.evaluate(()=>Object.fromEntries(['ro-survivors.characters.v1','ro-survivors.account.v1','ro-survivors.achievements.v1','ro-survivors.pets.v1'].map(k=>[k,localStorage.getItem(k)])));
 assert.ok(snapshot['ro-survivors.characters.v1']?.includes(names[0]),'Actual character must be persisted');
 console.log('PASS actual character creation and local persistence');
 await stage('plaza movement',async()=>{for(const p of pages){await p.locator('#btn-play').click({timeout:60000});await p.locator('#lobby-ui').waitFor({timeout:120000});}
 const remote=pages[1].locator('.lobby-name.other').filter({hasText:names[0]});await remote.waitFor({timeout:60000});const before=await remote.evaluate(e=>({x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y}));await p.keyboard.down('d');await p.waitForTimeout(1800);await p.keyboard.up('d');await pages[1].waitForFunction(({name,before})=>{const e=[...document.querySelectorAll('.lobby-name.other')].find(e=>e.textContent.includes(name));if(!e)return false;const r=e.getBoundingClientRect();return Math.hypot(r.x-before.x,r.y-before.y)>8},{name:names[0],before},{timeout:20000});});
 await stage('party invitation backend and native reply',async()=>{const ids=await Promise.all(pages.map(q=>q.evaluate(async()=>{const {user}=await window.roPlazaClient();return user.id})));await pages[0].evaluate(async recipient=>{const {db,user}=await window.roPlazaClient();const r=await db.from('ro_party_invites').insert({sender:user.id,recipient});if(r.error)throw Error(r.error.message)},ids[1]);await pages[1].getByRole('button',{name:/^(接受|Aceptar|Accept)$/i}).click({timeout:30000});await pages[0].waitForFunction(async recipient=>{const {db,user}=await window.roPlazaClient();const r=await db.from('ro_party_invites').select('status').eq('sender',user.id).eq('recipient',recipient);return !r.error&&r.data.some(x=>x.status==='accepted')},ids[1],{timeout:30000});});
 await stage('native two-player party membership and leave',async()=>{for(let i=0;i<2;i++){const panel=pages[i].locator('#party-frame');await panel.locator('.pf-row').filter({hasText:names[1-i]}).waitFor({state:'visible',timeout:30000});assert.equal(await panel.locator('.pf-row').count(),2)}const ids=await Promise.all(pages.map(q=>q.evaluate(async()=>{const {user}=await window.roPlazaClient();return user.id})));await pages[1].evaluate(async sender=>{const {db,user}=await window.roPlazaClient();const r=await db.from('ro_party_invites').update({status:'closed'}).eq('sender',sender).eq('recipient',user.id).eq('status','accepted').select('id');if(r.error||!r.data.length)throw Error(r.error?.message||'No active party')},ids[0]);for(const q of pages)await q.locator('#party-frame .pf-row').first().waitFor({state:'hidden',timeout:30000});});
 await stage('private battle transport authorization and bidirectional delivery',async()=>{const ids=await Promise.all(pages.map(q=>q.evaluate(async()=>{const {user}=await window.roPlazaClient();return user.id})));const room=await pages[0].evaluate(async recipient=>{const {db,user}=await window.roPlazaClient();const inv=await db.from('ro_party_invites').insert({sender:user.id,recipient}).select('id').single();if(inv.error)throw Error(inv.error.message);return inv.data.id},ids[1]);await pages[1].getByRole('button',{name:/^(接受|Aceptar|Accept)$/i}).click({timeout:30000});const rid=await pages[0].evaluate(async ({room,recipient})=>{const {db,user}=await window.roPlazaClient();const r=await db.from('ro_party_rooms').insert({invite_id:room,leader:user.id,member:recipient,trip:{stage:'qa-transport'}}).select('id').single();if(r.error)throw Error(r.error.message);return r.data.id},{room,recipient:ids[1]});await pages[1].evaluate(async rid=>{const {db}=await window.roPlazaClient();const r=await db.from('ro_party_rooms').update({state:'ready'}).eq('id',rid).select('id');if(r.error||!r.data.length)throw Error(r.error?.message||'Ready failed')},rid);await Promise.all(pages.map(q=>q.evaluate(async rid=>{const {db}=await window.roPlazaClient();window.qaBattleReceived=[];const ch=window.qaBattleChannel=db.channel('ro-battle:'+rid,{config:{private:true,broadcast:{ack:true,self:false}}});ch.on('broadcast',{event:'qa-probe'},({payload})=>window.qaBattleReceived.push(payload));await new Promise((resolve,reject)=>ch.subscribe(status=>{if(status==='SUBSCRIBED')resolve();else if(status==='CHANNEL_ERROR'||status==='TIMED_OUT')reject(Error(status))}))},rid)));for(let i=0;i<2;i++){await pages[i].evaluate(async i=>{const r=await window.qaBattleChannel.send({type:'broadcast',event:'qa-probe',payload:{i}});if(r!=='ok')throw Error(r)},i);await pages[1-i].waitForFunction(i=>window.qaBattleReceived.some(x=>x.i===i),i,{timeout:15000})}});
 await stage('shared combat capability',async()=>{throw Error('Actual same-monster damage and reward synchronization not yet asserted');});
 await p.locator('#lobby-switch').click({timeout:30000}).catch(()=>{});await p.locator('#pb-exit').click({timeout:30000});await p.reload({waitUntil:'domcontentloaded',timeout:120000});await p.waitForFunction(()=>document.documentElement.classList.contains('ro-authenticated'),{},{timeout:60000});p.on('dialog',d=>d.accept());await p.getByRole('button',{name:'備份角色至雲端'}).click({timeout:60000});await p.getByText(/雲端備份成功/).waitFor({timeout:30000});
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
 assert.deepEqual(await q.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),Object.keys(snapshot)),snapshot);
 console.log('PASS cross-context actual character snapshot equality'); if(failures.length)throw Error('Failed stages: '+failures.join(', '));
 } catch(e){fs.mkdirSync('qa-artifacts',{recursive:true});fs.writeFileSync('qa-artifacts/error.txt',String(e.stack||e));for(let i=0;i<pages.length;i++){try{fs.writeFileSync('qa-artifacts/state-'+i+'.json',JSON.stringify(await pages[i].evaluate(()=>({url:location.pathname,overlays:['splash','charselect','btn-create','cc-name','lobby-ui'].map(id=>{const e=document.getElementById(id);return {id,visible:!!e?.getClientRects().length,classes:e?.className}})})),null,2))}catch{}}for(let i=0;i<pages.length;i++)await pages[i].screenshot({path:'qa-artifacts/page-'+i+'.png',timeout:15000,animations:'disabled'}).catch(()=>{});throw e}
 finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
