import {createClient} from 'npm:@supabase/supabase-js@2.49.4';
const ALLOWED=['https://ro-friends.kzsv2wygfg.workers.dev'];
const isAllowed=(o:string|null)=>!!o&&(ALLOWED.includes(o)||/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o));
const corsFor=(o:string|null)=>({'Access-Control-Allow-Origin':isAllowed(o)?o!:'null','Access-Control-Allow-Headers':'authorization, x-client-info, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin'});
Deno.serve(async req=>{
  const origin=req.headers.get('Origin');
  const cors=corsFor(origin);
  if(req.method==='OPTIONS')return new Response(null,{headers:cors});
  if(req.method!=='POST')return new Response(JSON.stringify({error:'Method not allowed'}),{status:405,headers:cors});
  if(!isAllowed(origin))return new Response(JSON.stringify({error:'Forbidden'}),{status:403,headers:cors});
  const reply=(v:unknown,status=200)=>new Response(JSON.stringify(v),{status,headers:cors});
  try{const {username,password}=await req.json();if(typeof username!=='string'||!/^\w{3,16}$/.test(username)||typeof password!=='string'||password.length>1024)return reply({error:'帳號或密碼錯誤'},401);const url=Deno.env.get('SUPABASE_URL')!;const admin=createClient(url,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}});const {data:email,error}=await admin.rpc('ro_login_email',{login_name:username});if(error||!email)return reply({error:'帳號或密碼錯誤'},401);const client=createClient(url,Deno.env.get('SUPABASE_ANON_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}});const {data,error:authError}=await client.auth.signInWithPassword({email,password});if(authError||!data.session)return reply({error:'帳號或密碼錯誤'},401);return reply({access_token:data.session.access_token,refresh_token:data.session.refresh_token});}catch{return reply({error:'登入服務暫時無法使用'},503)}
});
