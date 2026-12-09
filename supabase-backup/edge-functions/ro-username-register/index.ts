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
  try{
    const {username,password}=await req.json();
    if(typeof username!=='string'||!/^\w{3,16}$/.test(username))return reply({error:'帳號名稱須為3至16個英數字或底線'},400);
    if(typeof password!=='string'||password.length<8||password.length>128)return reply({error:'密碼至少8字元'},400);
    const url=Deno.env.get('SUPABASE_URL')!;
    const admin=createClient(url,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data:taken,error:e1}=await admin.rpc('ro_name_taken',{login_name:username});
    if(e1)return reply({error:'註冊服務暫時無法使用'},503);
    if(taken)return reply({error:'這個帳號名稱已被使用'},409);
    const email=username.toLowerCase()+'@players.ro-survivors.app';
    const {error:e2}=await admin.auth.admin.createUser({email,password,email_confirm:true,user_metadata:{nickname:username}});
    if(e2)return reply({error:/already|registered|exists/i.test(e2.message)?'這個帳號名稱已被使用':'註冊失敗：'+e2.message},400);
    const client=createClient(url,Deno.env.get('SUPABASE_ANON_KEY')!,{auth:{persistSession:false,autoRefreshToken:false}});
    const {data,error:e3}=await client.auth.signInWithPassword({email,password});
    if(e3||!data.session)return reply({error:'帳號已建立，請改用登入'},500);
    return reply({access_token:data.session.access_token,refresh_token:data.session.refresh_token});
  }catch{return reply({error:'註冊服務暫時無法使用'},503)}
});
