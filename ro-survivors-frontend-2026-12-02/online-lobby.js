const callbackParams=new URLSearchParams(location.hash.slice(1));
const callbackError=callbackParams.get('error_description')||new URLSearchParams(location.search).get('error_description');
const dbPromise=import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm').then(({createClient})=>createClient('https://loppsqagbgtclziidpnw.supabase.co','sb_publishable_7WDQ1q0u53a3yMnF0wcxNw_gDmdr2_i',{auth:{storageKey:'ro-online-auth-v1'}}));
const redirect='https://mm5566g2551.github.io/ro-survivors-github-page/';
const reg=document.querySelector('#sp-register'),login=document.querySelector('#sp-login');
const msg=(form,s)=>form.querySelector('.sp-error').textContent=s;
const check=r=>{if(r.error)throw r.error;return r.data};
const email=document.createElement('label');email.className='sp-field';email.textContent='電子郵件（登入及找回密碼）';const input=document.createElement('input');input.type='email';input.name='email';input.required=true;input.autocomplete='email';email.append(input);reg.elements.username.closest('label').after(email);
login.elements.username.type='email';login.elements.username.removeAttribute('maxlength');login.elements.username.autocomplete='email';login.elements.username.placeholder='電子郵件';
for(const selector of ['.rq-head','.sp-check:has([name=questions])','#sp-rq-help','#sp-rq-declined','[data-questions]','#sp-upload','#sp-upload-note'])reg.querySelectorAll(selector).forEach(n=>{n.style.display='none'});
reg.elements.questions.checked=false;
document.querySelector('#sp-forgot').style.display='none';
const enable=()=>{for(const form of [reg,login]){const fs=form.querySelector('fieldset');if(fs.disabled)fs.disabled=false;for(const i of form.querySelectorAll('input')){i.style.userSelect='text';i.style.webkitUserSelect='text';i.style.pointerEvents='auto';i.style.touchAction='auto'}}document.querySelector('.sp-soon').style.display='none'};
new MutationObserver(enable).observe(document.querySelector('#splash'),{subtree:true,attributes:true,attributeFilter:['disabled']});enable();
let busy=false;
for(const form of [reg,login])for(const i of form.querySelectorAll('input'))for(const event of ['keydown','keyup','keypress'])i.addEventListener(event,e=>e.stopPropagation());
async function enter(session){if(!session)return;const db=await dbPromise;const {user}=check(await db.auth.getUser());if(!user||user.id!==session.user.id)return;document.documentElement.classList.add('ro-authenticated');document.querySelector('[data-sp-tab="guest"]').click();try{await connectOnline(session)}catch(e){panel.hidden=false;online.textContent='已登入，但大廳連線失敗：'+e.message}}
document.addEventListener('submit',async e=>{const form=e.target;if(form!==reg&&form!==login)return;e.preventDefault();e.stopImmediatePropagation();if(busy)return;busy=true;const button=form.querySelector('button[type=submit]');button.disabled=true;try{const db=await dbPromise;const p=form.elements.password.value;let data;if(form===reg){const name=form.elements.username.value.trim();if(!/^\w{3,16}$/.test(name))throw Error('帳號名稱須為3至16個英數字或底線');if(p.length<8||p!==form.elements.password2.value)throw Error('密碼至少8字元，兩次輸入須一致');data=check(await db.auth.signUp({email:input.value.trim(),password:p,options:{emailRedirectTo:redirect,data:{nickname:name}}}));if(!data.session){msg(form,'帳號已建立，但伺服器仍要求郵件驗證，請聯絡管理員。');return}}else{data=check(await db.auth.signInWithPassword({email:form.elements.username.value.trim(),password:p}))}msg(form,'登入成功');await enter(data.session);if(form===reg){const play=document.querySelector('#sp-play');const start=()=>{if(!play.disabled&&play.classList.contains('ready')){watch.disconnect();play.click()}};const watch=new MutationObserver(start);watch.observe(play,{attributes:true,attributeFilter:['disabled','class']});start()}}catch(err){msg(form,err.message||'帳號服務連線失敗')}finally{busy=false;button.disabled=false}},true);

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
async function restoreAccount(){if(callbackParams.get('type')==='recovery')return;try{const db=await dbPromise;if(callbackError){notice.textContent='驗證連結無效或已過期，請登入或重寄驗證信。';return}const {session}=check(await db.auth.getSession());if(session){const {user}=check(await db.auth.getUser());if(user.email_confirmed_at){notice.textContent='電子郵件已驗證，帳號已登入。';if(callbackParams.get('type')==='signup'||callbackParams.has('access_token')){document.querySelector('[data-sp-tab="guest"]').click();const play=document.querySelector('#sp-play');const start=()=>{if(!play.disabled&&play.classList.contains('ready')){observer.disconnect();play.click()}};const observer=new MutationObserver(start);observer.observe(play,{attributes:true,attributeFilter:['disabled','class']});start()}await enter(session)}}}catch(e){notice.textContent='帳號狀態確認失敗：'+e.message}}
restoreAccount();

const forgot=document.createElement('button');forgot.type='button';forgot.className='ro-btn';forgot.textContent='忘記密碼';login.append(forgot);
forgot.onclick=async()=>{const address=login.elements.username.value.trim();if(!address){msg(login,'請先輸入電子郵件');return}forgot.disabled=true;try{const db=await dbPromise;check(await db.auth.resetPasswordForEmail(address,{redirectTo:redirect}));msg(login,'若帳號存在，將寄出密碼重設信。')}catch(e){msg(login,e.message)}finally{forgot.disabled=false}};
if(callbackParams.get('type')==='recovery'){dbPromise.then(async db=>{const {session}=check(await db.auth.getSession());if(!session)return;document.querySelector('[data-sp-tab="login"]').click();const reset=document.createElement('form');const p=document.createElement('input');p.type='password';p.minLength=8;p.required=true;p.autocomplete='new-password';p.placeholder='新密碼（至少8字元）';const b=document.createElement('button');b.type='submit';b.textContent='重設密碼';reset.append(p,b);login.after(reset);reset.onsubmit=async e=>{e.preventDefault();b.disabled=true;try{check(await db.auth.updateUser({password:p.value}));reset.remove();msg(login,'密碼已重設，請登入。');await db.auth.signOut()}catch(e){msg(login,e.message)}finally{b.disabled=false}}}).catch(e=>msg(login,e.message))}

dbPromise.then(db=>db.auth.onAuthStateChange((event,session)=>{if(!session||event==='SIGNED_OUT')document.documentElement.classList.remove('ro-authenticated')})).catch(()=>{});

window.roPlazaClient=async()=>{const db=await dbPromise;const {user}=check(await db.auth.getUser());return {db,user}};
