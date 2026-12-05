import {createClient} from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/+esm';
const db=createClient('https://loppsqagbgtclziidpnw.supabase.co','sb_publishable_7WDQ1q0u53a3yMnF0wcxNw_gDmdr2_i',{auth:{storageKey:'ro-online-auth-v1'}});
const redirect='https://mm5566g2551.github.io/ro-survivors-github-page/';
const reg=document.querySelector('#sp-register'),login=document.querySelector('#sp-login');
const msg=(form,s)=>form.querySelector('.sp-error').textContent=s;
const check=r=>{if(r.error)throw r.error;return r.data};
const email=document.createElement('label');email.className='sp-field';email.textContent='電子郵件（帳號驗證及登入）';const input=document.createElement('input');input.type='email';input.name='email';input.required=true;input.autocomplete='email';email.append(input);reg.elements.username.closest('label').after(email);
login.elements.username.type='email';login.elements.username.removeAttribute('maxlength');login.elements.username.autocomplete='email';login.elements.username.placeholder='電子郵件';
for(const selector of ['.rq-head','.sp-check:has([name=questions])','#sp-rq-help','#sp-rq-declined','[data-questions]','#sp-upload','#sp-upload-note'])reg.querySelectorAll(selector).forEach(n=>{n.style.display='none'});
reg.elements.questions.checked=false;
document.querySelector('#sp-forgot').style.display='none';
const enable=()=>{for(const form of [reg,login]){const fs=form.querySelector('fieldset');if(fs.disabled)fs.disabled=false;for(const i of form.querySelectorAll('input')){i.style.userSelect='text';i.style.webkitUserSelect='text';i.style.pointerEvents='auto';i.style.touchAction='auto'}}document.querySelector('.sp-soon').style.display='none'};
new MutationObserver(enable).observe(document.querySelector('#splash'),{subtree:true,attributes:true,attributeFilter:['disabled']});enable();
let busy=false;
async function enter(session){if(!session)return;document.querySelector('[data-sp-tab="guest"]').click();const play=document.querySelector('#sp-play');if(!play.disabled)play.click();else msg(login,'已登入，請等待遊戲載入後按開始遊戲。')}
document.addEventListener('submit',async e=>{const form=e.target;if(form!==reg&&form!==login)return;e.preventDefault();e.stopImmediatePropagation();if(busy)return;busy=true;const button=form.querySelector('button[type=submit]');button.disabled=true;try{const p=form.elements.password.value;let data;if(form===reg){const name=form.elements.username.value.trim();if(!/^\\w{3,16}$/.test(name))throw Error('帳號名稱須為3至16個英數字或底線');if(p.length<8||p!==form.elements.password2.value)throw Error('密碼至少8字元，兩次輸入須一致');data=check(await db.auth.signUp({email:input.value.trim(),password:p,options:{emailRedirectTo:redirect,data:{nickname:name}}}));if(!data.session){msg(form,'請到電子郵件信箱完成驗證，再使用電子郵件登入。');return}}else{data=check(await db.auth.signInWithPassword({email:form.elements.username.value.trim(),password:p}))}msg(form,'登入成功');await enter(data.session)}catch(err){msg(form,err.message||'帳號服務連線失敗')}finally{busy=false;button.disabled=false}},true);
