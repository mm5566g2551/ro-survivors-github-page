// One-time player reset after server account wipe; preserve unrelated origin storage.
const resetEpoch='ro-player-reset-20261206-v1';
if(localStorage.getItem(resetEpoch)!=='done'){
 for(const k of Object.keys(localStorage))if(k.startsWith('ro-survivors.')||k.startsWith('ro-local-recovery-')||['ro-online-auth-v1','ro-cloud-save-owner-v1','ro-auto-save-baseline-v1'].includes(k))localStorage.removeItem(k);
 localStorage.setItem(resetEpoch,'done');
 location.reload();
}
const callbackParams=new URLSearchParams(location.hash.slice(1));
const callbackError=callbackParams.get('error_description')||new URLSearchParams(location.search).get('error_description');
const dbPromise=import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm').then(({createClient})=>createClient('https://loppsqagbgtclziidpnw.supabase.co','sb_publishable_7WDQ1q0u53a3yMnF0wcxNw_gDmdr2_i',{auth:{storageKey:'ro-online-auth-v1'}}));
const redirect='https://mm5566g2551.github.io/ro-survivors-github-page/';
const reg=document.querySelector('#sp-register'),login=document.querySelector('#sp-login');
const msg=(form,s)=>form.querySelector('.sp-error').textContent=s;
const check=r=>{if(r.error)throw r.error;return r.data};
const email=document.createElement('label');email.className='sp-field';email.textContent='電子郵件（登入及找回密碼）';const input=document.createElement('input');input.type='email';input.name='email';input.required=true;input.autocomplete='email';email.append(input);reg.elements.username.closest('label').after(email);
login.elements.username.type='text';login.elements.username.removeAttribute('maxlength');login.elements.username.autocomplete='username';login.elements.username.placeholder='帳號名稱';login.querySelectorAll('.sp-note').forEach(n=>n.textContent='使用帳號及密碼登入');
for(const selector of ['.rq-head','.sp-check:has([name=questions])','#sp-rq-help','#sp-rq-declined','[data-questions]','#sp-upload','#sp-upload-note'])reg.querySelectorAll(selector).forEach(n=>{n.style.display='none'});
reg.elements.questions.checked=false;
document.querySelector('#sp-forgot').style.display='none';
const enable=()=>{for(const form of [reg,login]){const fs=form.querySelector('fieldset');if(fs.disabled)fs.disabled=false;for(const i of form.querySelectorAll('input')){i.style.userSelect='text';i.style.webkitUserSelect='text';i.style.pointerEvents='auto';i.style.touchAction='auto'}}document.querySelector('.sp-soon').style.display='none'};
new MutationObserver(enable).observe(document.querySelector('#splash'),{subtree:true,attributes:true,attributeFilter:['disabled']});enable();
let busy=false;
for(const form of [reg,login])for(const i of form.querySelectorAll('input'))for(const event of ['keydown','keyup','keypress'])i.addEventListener(event,e=>e.stopPropagation());
async function enter(session){if(!session)return;const db=await dbPromise;const {user}=check(await db.auth.getUser());if(!user||user.id!==session.user.id)throw Error('帳號驗證失敗');const row=check(await db.from('ro_saves').select('payload,updated_at').eq('user_id',user.id).maybeSingle());const local=localSnapshot(),owner=localStorage.getItem(saveOwnerKey);if(row&&!validSnapshot(row.payload))throw Error('雲端存檔格式異常');if(owner&&owner!==user.id)throw Error('本機角色屬於其他帳號，請先確認存檔');if(row&&JSON.stringify(local)!==JSON.stringify(row.payload)){if(owner||(()=>{try{const v=JSON.parse(local[saveKeys[0]]||'[]');return !Array.isArray(v)||v.some(x=>x!=null)}catch{return true}})())throw Error('本機與雲端進度不同，請先確認存檔，避免覆蓋');localStorage.setItem('ro-local-recovery-'+Date.now(),JSON.stringify({owner,payload:local}));for(const k of saveKeys){const v=row.payload[k];if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}localStorage.setItem(saveOwnerKey,user.id);rememberSaveBaseline(user.id,row.updated_at,row.payload);location.reload();return}if(row){localStorage.setItem(saveOwnerKey,user.id);rememberSaveBaseline(user.id,row.updated_at,row.payload)}else if(!owner){localStorage.setItem('ro-local-recovery-'+Date.now(),JSON.stringify({owner,payload:local}));localStorage.setItem(saveOwnerKey,user.id);const now=new Date().toISOString();check(await db.from('ro_saves').insert({user_id:user.id,payload:local,updated_at:now}));rememberSaveBaseline(user.id,now,local);}document.querySelector('[data-sp-tab="guest"]').click();document.documentElement.classList.add('ro-authenticated');saveBox.hidden=false;void connectOnline(session).catch(e=>{panel.hidden=false;online.textContent='已登入，但大廳連線失敗：'+e.message})}
document.addEventListener('submit',async e=>{const form=e.target;if(form!==reg&&form!==login)return;e.preventDefault();e.stopImmediatePropagation();if(busy)return;busy=true;const button=form.querySelector('button[type=submit]');button.disabled=true;try{const db=await dbPromise;const p=form.elements.password.value;let data;if(form===reg){const name=form.elements.username.value.trim();if(!/^\w{3,16}$/.test(name))throw Error('帳號名稱須為3至16個英數字或底線');if(p.length<8||p!==form.elements.password2.value)throw Error('密碼至少8字元，兩次輸入須一致');data=check(await db.auth.signUp({email:input.value.trim(),password:p,options:{emailRedirectTo:redirect,data:{nickname:name}}}));if(!data.session){msg(form,'帳號已建立，但伺服器仍要求郵件驗證，請聯絡管理員。');return}}else{const response=await fetch('https://loppsqagbgtclziidpnw.supabase.co/functions/v1/ro-username-login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:form.elements.username.value.trim(),password:p})});const tokens=await response.json();if(!response.ok)throw Error(tokens.error||'登入失敗');data=check(await db.auth.setSession(tokens))}msg(form,'登入成功');await enter(data.session);if(form===reg){online.textContent=online.textContent||'連線中…';}}catch(err){msg(form,err.message||'帳號服務連線失敗')}finally{busy=false;button.disabled=false}},true);

let channel=null;
const panel=document.createElement('div');panel.className='sp-note';panel.hidden=true;
const online=document.createElement('p');online.setAttribute('role','status');panel.append(online);
const log=document.createElement('div');log.style.cssText='max-height:100px;overflow:auto;overflow-wrap:anywhere';panel.append(log);
const chat=document.createElement('form');const body=document.createElement('input');body.placeholder='世界聊天';body.maxLength=500;body.required=true;const send=document.createElement('button');send.type='submit';send.className='ro-btn';send.textContent='送出';chat.append(body,send);panel.append(chat);
document.querySelector('[data-sp-pane="guest"]').append(panel);
async function connectOnline(session){
 const db=await dbPromise;const user=session.user;
 if(channel)await db.removeChannel(channel);
 panel.hidden=false;online.textContent='連線中…';
 const name=String(user.user_metadata?.nickname||'玩家').slice(0,24);
 check(await db.from('ro_profiles').upsert({user_id:user.id,nickname:name,last_seen:new Date().toISOString()}));
 async function messages(){const rows=check(await db.from('ro_messages').select('body,sender,created_at').is('recipient',null).order('created_at',{ascending:false}).limit(30));const ids=[...new Set(rows.map(r=>r.sender))];const profiles=ids.length?check(await db.from('ro_profiles').select('user_id,nickname').in('user_id',ids)):[];const names=new Map(profiles.map(p=>[p.user_id,p.nickname]));log.replaceChildren(...rows.reverse().map(r=>{const p=document.createElement('div');p.textContent=(names.get(r.sender)||'玩家')+'：'+r.body;return p}));log.scrollTop=log.scrollHeight}
 channel=db.channel('ro-lobby',{config:{presence:{key:user.id}}}).on('presence',{event:'sync'},()=>{online.textContent='線上玩家：'+Object.keys(channel.presenceState()).length}).on('postgres_changes',{event:'INSERT',schema:'public',table:'ro_messages'},()=>messages().catch(e=>online.textContent=e.message)).subscribe(async state=>{if(state==='SUBSCRIBED')await channel.track({online:true});else if(state==='CHANNEL_ERROR'||state==='TIMED_OUT')online.textContent='多人連線失敗，請重新登入'});
 chat.onsubmit=async e=>{e.preventDefault();send.disabled=true;try{check(await db.from('ro_messages').insert({sender:user.id,body:body.value.trim()}));body.value='';await messages()}catch(e){online.textContent=e.message}finally{send.disabled=false}};
 await messages();
}

const notice=document.createElement('p');notice.setAttribute('role','status');notice.style.cssText='padding:8px;color:#234c85;overflow-wrap:anywhere';document.querySelector('#splash .sp-logo').after(notice);
const resend=document.createElement('button');resend.type='button';resend.className='ro-btn';resend.textContent='重寄驗證信（舊帳號）';reg.append(resend);
resend.onclick=async()=>{if(!input.reportValidity())return;resend.disabled=true;try{const db=await dbPromise;check(await db.auth.resend({type:'signup',email:input.value.trim(),options:{emailRedirectTo:redirect}}));msg(reg,'驗證信已寄出，請查看信箱。')}catch(e){msg(reg,e.message)}finally{resend.disabled=false}};
async function restoreAccount(){if(callbackParams.get('type')==='recovery')return;try{const db=await dbPromise;if(callbackError){notice.textContent='驗證連結無效或已過期，請登入或重寄驗證信。';return}const {session}=check(await db.auth.getSession());if(session){const {user}=check(await db.auth.getUser());if(user.email_confirmed_at){notice.textContent='電子郵件已驗證，帳號已登入。';await enter(session)}}}catch(e){notice.textContent='帳號狀態確認失敗：'+e.message}}
queueMicrotask(restoreAccount);

const forgot=document.createElement('button');forgot.type='button';forgot.className='ro-btn';forgot.textContent='忘記密碼';login.append(forgot);
forgot.onclick=async()=>{const address=prompt('請輸入註冊時的電子郵件')?.trim();if(!address)return;forgot.disabled=true;try{const db=await dbPromise;check(await db.auth.resetPasswordForEmail(address,{redirectTo:redirect}));msg(login,'若帳號存在，將寄出密碼重設信。')}catch(e){msg(login,e.message)}finally{forgot.disabled=false}};
if(callbackParams.get('type')==='recovery'){dbPromise.then(async db=>{const {session}=check(await db.auth.getSession());if(!session)return;document.querySelector('[data-sp-tab="login"]').click();const reset=document.createElement('form');const p=document.createElement('input');p.type='password';p.minLength=8;p.required=true;p.autocomplete='new-password';p.placeholder='新密碼（至少8字元）';const b=document.createElement('button');b.type='submit';b.textContent='重設密碼';reset.append(p,b);login.after(reset);reset.onsubmit=async e=>{e.preventDefault();b.disabled=true;try{check(await db.auth.updateUser({password:p.value}));reset.remove();msg(login,'密碼已重設，請登入。');await db.auth.signOut()}catch(e){msg(login,e.message)}finally{b.disabled=false}}}).catch(e=>msg(login,e.message))}

dbPromise.then(db=>db.auth.onAuthStateChange((event,session)=>{if(!session||event==='SIGNED_OUT')document.documentElement.classList.remove('ro-authenticated')})).catch(()=>{});

window.roPlazaClient=async()=>{const db=await dbPromise;const {user}=check(await db.auth.getUser());return {db,user}};

const saveKeys=['ro-survivors.characters.v1','ro-survivors.account.v1','ro-survivors.achievements.v1','ro-survivors.pets.v1'];
const saveOwnerKey='ro-cloud-save-owner-v1';
const saveBox=document.createElement('div');saveBox.hidden=true;const saveStatus=document.createElement('p');saveBox.append(saveStatus);panel.append(saveBox);
function saveButton(label,fn){const b=document.createElement('button');b.type='button';b.className='ro-btn';b.textContent=label;b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){saveStatus.textContent='雲端存檔：'+e.message}finally{b.disabled=false}};saveBox.append(b)}
async function saveContext(){const {db,user}=await window.roPlazaClient();if(!user)throw Error('請先登入');return {db,user}}
function localSnapshot(){return Object.fromEntries(saveKeys.map(k=>[k,localStorage.getItem(k)]))}
function validSnapshot(p){return p&&saveKeys.every(k=>Object.hasOwn(p,k)&&(p[k]===null||typeof p[k]==='string'))}
saveButton('備份角色至雲端',async()=>{const {db,user}=await saveContext();const owner=localStorage.getItem(saveOwnerKey);if(owner&&owner!==user.id)throw Error('此裝置存檔屬於其他帳號，禁止上傳');const payload=localSnapshot();if(!payload[saveKeys[0]])throw Error('沒有角色存檔');const old=check(await db.from('ro_saves').select('updated_at').eq('user_id',user.id).maybeSingle());if(!confirm(old?'已有雲端存檔，確定以目前裝置進度取代？':'確定將目前裝置角色綁定至此帳號？'))return;const now=new Date().toISOString();if(old){const rows=check(await db.from('ro_saves').update({payload,updated_at:now}).eq('user_id',user.id).eq('updated_at',old.updated_at).select('user_id'));if(rows.length!==1)throw Error('雲端存檔已變更，請重新確認')}else check(await db.from('ro_saves').insert({user_id:user.id,payload,updated_at:now}));localStorage.setItem(saveOwnerKey,user.id);rememberSaveBaseline(user.id,now,payload);saveStatus.textContent='雲端備份成功：'+now});
saveButton('從雲端還原角色',async()=>{const {db,user}=await saveContext();const row=check(await db.from('ro_saves').select('payload,updated_at').eq('user_id',user.id).maybeSingle());if(!row||!validSnapshot(row.payload))throw Error('沒有相容的雲端存檔');if(!confirm('將先備份本機資料，再還原雲端角色並重新載入遊戲。確定？'))return;const previous=localSnapshot();const owner=localStorage.getItem(saveOwnerKey);localStorage.setItem('ro-local-recovery-'+Date.now(),JSON.stringify({owner,payload:previous}));try{for(const k of saveKeys){const v=row.payload[k];if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}localStorage.setItem(saveOwnerKey,user.id);rememberSaveBaseline(user.id,row.updated_at,row.payload)}catch(e){for(const k of saveKeys){if(previous[k]===null)localStorage.removeItem(k);else localStorage.setItem(k,previous[k])}throw e}location.reload()});

// Only sync explicitly bound saves, with optimistic concurrency and no silent overwrite.
const autoBaselineKey='ro-auto-save-baseline-v1';
let autoSaving=false;
function rememberSaveBaseline(userId,revision,payload){localStorage.setItem(autoBaselineKey,JSON.stringify({userId,revision,payload}))}
async function autoSave(){if(autoSaving||!document.documentElement.classList.contains('ro-authenticated')||!navigator.onLine)return;autoSaving=true;try{const baseline=JSON.parse(localStorage.getItem(autoBaselineKey)||'null');if(!baseline||localStorage.getItem(saveOwnerKey)!==baseline.userId)return;const payload=localSnapshot();if(!payload[saveKeys[0]]||!validSnapshot(payload)||JSON.stringify(payload)===JSON.stringify(baseline.payload))return;const {db,user}=await saveContext();if(user.id!==baseline.userId||localStorage.getItem(saveOwnerKey)!==user.id)return;const now=new Date().toISOString();const rows=check(await db.from('ro_saves').update({payload,updated_at:now}).eq('user_id',user.id).eq('updated_at',baseline.revision).select('user_id'));if(rows.length!==1){saveStatus.textContent='雲端進度已在其他裝置變更，自動存檔暫停，請手動確認。';return}rememberSaveBaseline(user.id,now,payload);saveStatus.textContent='自動存檔成功：'+now}catch(e){saveStatus.textContent='自動存檔等待重試：'+e.message}finally{autoSaving=false}}
setInterval(()=>void autoSave(),5000);
window.addEventListener('online',()=>void autoSave());
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')void autoSave()});

// Detect a cloud save on another device without overwriting existing local progress.
async function inspectCloudSave(expectedUser){try{const {db,user}=await saveContext();if(user.id!==expectedUser)return;const row=check(await db.from('ro_saves').select('payload,updated_at').eq('user_id',user.id).maybeSingle());if(!row||!validSnapshot(row.payload))return;const local=localSnapshot();const owner=localStorage.getItem(saveOwnerKey);if(owner===user.id&&JSON.stringify(local)===JSON.stringify(row.payload)){rememberSaveBaseline(user.id,row.updated_at,local);return}if(!owner&&!local[saveKeys[0]]){saveStatus.textContent='已找到此帳號的雲端角色，請按「從雲端還原角色」繼續遊戲。';return}saveStatus.textContent='此帳號已有雲端進度；請確認本機與雲端資料後再同步。'}catch(e){saveStatus.textContent='雲端進度檢查失敗：'+e.message}}
