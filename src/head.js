/* Influence Craft · Quote & Proposal Studio
   Static front end. Talks to Supabase (Auth + PostgREST + Edge Functions) directly.
   Security lives in the database (RLS): this file never decides who may see what. */
(()=>{
'use strict';
const CFG=window.IC_CONFIG||{};
const LOGO='/assets/logo.png',ICON='/assets/icon.png';
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const todayISO=()=>{const d=new Date();return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10)};
let TODAY=todayISO();
const S={lang:'en',view:'dashboard',search:'',filter:'All',draft:null,pd:null,pane:'ed',me:null,org:null,dash:null,cp:{rows:[],total:0,offset:0,loading:false}};
try{const l=localStorage.getItem('ic-lang');if(l==='ar'||l==='en')S.lang=l}catch(e){}

/* ================= Supabase client (no SDK: small, fast, auditable) ================= */
const SK='ic-session';
let SESSION=null;try{SESSION=JSON.parse(localStorage.getItem(SK)||'null')}catch(e){}
const saveSession=s=>{SESSION=s;try{s?localStorage.setItem(SK,JSON.stringify(s)):localStorage.removeItem(SK)}catch(e){}};
const apiErr=(b,status)=>{const e=new Error(b?.msg||b?.message||b?.error_description||b?.detail||b?.error||('HTTP '+status));e.status=status;e.code=b?.code||b?.error_code||b?.error;e.details=b?.details||null;e.hint=b?.hint||null;return e};
const sessFrom=b=>({access_token:b.access_token,refresh_token:b.refresh_token,expires_at:b.expires_at||Math.floor(Date.now()/1000)+(+b.expires_in||3600),user:b.user||null});
async function authFetch(path,opts={}){
  const r=await fetch(CFG.url+'/auth/v1'+path,{...opts,headers:{apikey:CFG.key,'Content-Type':'application/json',...(opts.headers||{})}});
  const b=await r.json().catch(()=>({}));if(!r.ok)throw apiErr(b,r.status);return b}
const signIn=async(email,password)=>saveSession(sessFrom(await authFetch('/token?grant_type=password',{method:'POST',body:JSON.stringify({email,password})})));
let refreshing=null;
async function token(){
  if(!SESSION)return null;
  if(SESSION.expires_at-90>Date.now()/1000)return SESSION.access_token;
  refreshing=refreshing||authFetch('/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:SESSION.refresh_token})})
    .then(b=>saveSession(sessFrom(b))).catch(e=>{saveSession(null);throw e}).finally(()=>{refreshing=null});
  try{await refreshing}catch(e){return null}
  return SESSION?.access_token||null}
async function signOut(){try{const tk=await token();if(tk)await fetch(CFG.url+'/auth/v1/logout',{method:'POST',headers:{apikey:CFG.key,Authorization:'Bearer '+tk}})}catch(e){}saveSession(null)}
async function api(path,{method='GET',body,prefer,count}={}){
  const tk=await token();if(!tk){toLogin();throw apiErr({message:'signed_out'},401)}
  const h={apikey:CFG.key,Authorization:'Bearer '+tk,'Content-Type':'application/json'},p=[];
  if(prefer)p.push(prefer);if(count)p.push('count=exact');if(p.length)h.Prefer=p.join(',');
  const req=()=>fetch(CFG.url+'/rest/v1/'+path,{method,headers:h,body:body!==undefined?JSON.stringify(body):undefined});
  let r;try{r=await req()}catch(e){if(method!=='GET')throw e;await new Promise(z=>setTimeout(z,700));r=await req()}
  if(r.status===401){saveSession(null);toLogin();throw apiErr({message:'signed_out'},401)}
  const txt=await r.text();let b=null;try{b=txt?JSON.parse(txt):null}catch(e){}
  if(!r.ok)throw apiErr(b||{},r.status);
  if(count){const cr=r.headers.get('content-range');return{rows:b||[],total:cr&&cr.includes('/')?+cr.split('/')[1]:(b||[]).length}}
  return b}
const rpc=(f,args)=>api('rpc/'+f,{method:'POST',body:args||{}});
async function invoke(name,body){const tk=await token();
  const r=await fetch(CFG.url+'/functions/v1/'+name,{method:'POST',headers:{apikey:CFG.key,Authorization:'Bearer '+tk,'Content-Type':'application/json'},body:JSON.stringify(body)});
  const b=await r.json().catch(()=>({}));if(!r.ok)throw apiErr(b,r.status);return b}
const qv=v=>encodeURIComponent(v);
