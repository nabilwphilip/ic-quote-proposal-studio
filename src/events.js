/* ================= events ================= */
const setPath=(o,path,val)=>{const k=path.split('.');let r=o;for(let i=0;i<k.length-1;i++)r=r[isNaN(k[i])?k[i]:+k[i]];r[isNaN(k.at(-1))?k.at(-1):+k.at(-1)]=val};
const busy=async(btn,fn)=>{if(btn){if(btn.disabled)return;btn.disabled=true}try{return await fn()}finally{if(btn&&btn.isConnected)btn.disabled=false}};
document.addEventListener('click',async e=>{
 const lg=e.target.closest('[data-lang]');if(lg){setLang(lg.dataset.lang);return}
 const au=e.target.closest('[data-auth]');if(au){toLogin(au.dataset.auth);return}
 const pn=e.target.closest('[data-pane]');if(pn){S.pane=pn.dataset.pane;render();return}
 const rg=e.target.closest('[data-regen]');if(rg){S.pd.v++;generate(SKEYS[rg.dataset.regen]);return}
 const f=e.target.closest('[data-flt]');if(f){S.filter=f.dataset.flt;$$('[data-flt]').forEach(b=>b.classList.toggle('on',b===f));loadClientsPage(true);return}
 const tp=e.target.closest('[data-tpl]');if(tp){S.draft.tpl=tp.dataset.tpl;$$('.tpl').forEach(b=>b.classList.toggle('on',b===tp));drawQuote();return}
 const dl=e.target.closest('[data-del]');if(dl){S.draft.items.splice(+dl.dataset.del,1);$('#items').innerHTML=itemsHtml();drawQuote();return}
 if(e.target.id==='ovl'){closeO();return}
 const a=e.target.closest('[data-act]');if(!a)return;const act=a.dataset.act;
 try{
 if(act==='close')closeO();
 if(act==='theme'){S.theme={auto:'light',light:'dark',dark:'auto'}[S.theme];try{localStorage.setItem('ic-theme',S.theme)}catch(err){}applyTheme();$$('[data-act=theme]').forEach(b=>b.outerHTML=themeBtn());toast(t('theme_'+S.theme))}
 if(act==='logout'){await signOut();S.me=null;users=[];clients=[];CMAP={__sample:CMAP.__sample};quotes=[];QC={};proposals=[];closeO();toLogin()}
 if(act==='reboot')boot();
 if(act==='client')openClient(a.dataset.id);
 if(act==='addc')clientForm(null);
 if(act==='editc')clientForm(CMAP[a.dataset.id]);
 if(act==='delc'){if(!window.confirm(t('delConfirm')))return;await api(`clients?id=eq.${qv(a.dataset.id)}`,{method:'PATCH',body:{deleted_at:new Date().toISOString()}});delete CMAP[a.dataset.id];clients=clients.filter(c=>c.id!==a.dataset.id);closeO();await refreshLists();toast(t('deleted'));render()}
 if(act==='cmore')loadClientsPage(false);
 if(act==='newq'){if(!clients.length&&!a.dataset.c){toast(t('pickClient'));clientForm(null);return}closeO();if(a.dataset.c)await ensureClient(a.dataset.c);S.draft=newDraft(a.dataset.c);go('quote')}
 if(act==='openq'){closeO();await busy(a,async()=>{const q=await fullQuote(a.dataset.id);if(q){S.draft=structuredClone(q);go('quote')}})}
 if(act==='saveq')await busy(a,()=>saveQuote());
 if(act==='sendq')await busy(a,()=>saveQuote('Sent'));
 if(act==='pdfq')exportPdf('q');
 if(act==='pdfp')exportPdf('p');
 if(act==='newp'){if(!clients.length&&!a.dataset.c){toast(t('pickClient'));clientForm(null);return}closeO();let qid=a.dataset.q;
  if(qid==='cur'){if(!S.draft.id){toast(t('saveFirst'));return}qid=S.draft.id}
  if(qid)await fullQuote(qid);S.pd=newPD(qid);
  if(a.dataset.c){await ensureClient(a.dataset.c);S.pd.client=a.dataset.c;S.pd.owner=cl(a.dataset.c).owner;S.pd.quote=quotes.find(q=>q.client===a.dataset.c)?.id||'';if(S.pd.quote)await fullQuote(S.pd.quote)}
  go('proposal')}
 if(act==='openp'){closeO();await busy(a,async()=>{const p=await fullProposal(a.dataset.id);if(p){S.pd=p;go('proposal')}})}
 if(act==='gen'){S.pd.v++;generate()}
 if(act==='savep')await busy(a,()=>saveProposal());
 if(act==='sendp')await busy(a,async()=>{S.pd.status='Sent';if(await saveProposal())render()});
 }catch(err){fail(err)}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeO();if(e.key==='Enter'&&e.target.matches('tr.click'))openClient(e.target.dataset.id)});
document.addEventListener('focusout',e=>{const el=e.target.closest?.('[data-path]');if(!el||!S.pd?.ai)return;setPath(S.pd.ai,el.dataset.path,el.textContent.trim());S.pd.dirty=true;setTimeout(()=>{if(!document.activeElement?.closest?.('[data-path]'))drawProposal()},150)});
let sTimer=null;
document.addEventListener('input',e=>{const x=e.target;
 if(x.id==='srch'){S.search=x.value;clearTimeout(sTimer);sTimer=setTimeout(()=>loadClientsPage(true),250);return}
 if(x.dataset.k){const r=S.draft.items[+x.dataset.i];if(x.dataset.k==='txt'){r[S.draft.lang]=x.value;if(!r.rate&&!r.tier){const o=S.draft.lang==='ar'?'en':'ar';if(!r[o]||r[o]===r._last)r[o]=x.value;r._last=x.value}}else r[x.dataset.k]=+x.value;drawQuote();return}
 if(x.dataset.f&&x.tagName!=='SELECT'){const k=x.dataset.f;if(k==='terms'||k==='notes')S.draft[k][S.draft.lang]=x.value;else S.draft[k]=+x.value;drawQuote();return}
 if(x.dataset.p&&x.tagName!=='SELECT'){S.pd[x.dataset.p]=x.type==='number'?Math.min(12,Math.max(3,+x.value||4)):x.value;const pr=$('#ptxt');if(pr)pr.textContent=promptFor(S.pd);if(S.pd.ai&&(x.dataset.p==='start'||x.dataset.p==='weeks'))drawProposal();return}
});
document.addEventListener('change',async e=>{const x=e.target;
 try{
 if(x.id==='addrate'&&x.value){const r=rates.find(z=>z.id===x.value);S.draft.items.push(r?{en:r.en,ar:r.ar,tier:r.tier,qty:1,price:r.price,rate:r.id}:{en:S.draft.lang==='ar'?'بند مخصص':'Custom item',ar:'بند مخصص',tier:'',qty:1,price:0,rate:null});x.value='';$('#items').innerHTML=itemsHtml();drawQuote();return}
 if(x.dataset.f==='client'){S.draft.client=x.value;S.draft.owner=cl(x.value).owner;drawQuote();return}
 if(x.dataset.f==='lang'){S.draft.lang=x.value;render();return}
 if(x.dataset.qs){await api(`quotations?id=eq.${qv(x.dataset.qs)}`,{method:'PATCH',body:{status:x.value.toLowerCase()}});await refreshLists();await loadClientIndex();toast(t('statusU'));render();return}
 if(x.dataset.cs){await api(`clients?id=eq.${qv(x.dataset.cs)}`,{method:'PATCH',body:{stage:x.value.toLowerCase()}});CMAP[x.dataset.cs].status=x.value;await loadDash();render();openClient(x.dataset.cs);return}
 if(x.dataset.co){await api(`clients?id=eq.${qv(x.dataset.co)}`,{method:'PATCH',body:{owner_id:x.value}});CMAP[x.dataset.co].owner=x.value;await refreshLists();render();openClient(x.dataset.co);toast(t('reassigned'));return}
 if(x.dataset.rate){const v=Math.max(0,+x.value||0);await api(`rate_card_items?id=eq.${qv(x.dataset.rate)}`,{method:'PATCH',body:{unit_price:v}});rates.find(r=>r.id===x.dataset.rate).price=v;toast(t('rateSaved'));return}
 if(x.dataset.role){await api(`profiles?id=eq.${qv(x.dataset.role)}`,{method:'PATCH',body:{role:x.value}});await loadUsers();toast(t('statusU'));return}
 if(x.dataset.active){await api(`profiles?id=eq.${qv(x.dataset.active)}`,{method:'PATCH',body:{is_active:x.value==='1'}});await loadUsers();toast(t('statusU'));return}
 if(x.dataset.p==='client'){await ensureClient(x.value);S.pd.client=x.value;S.pd.owner=cl(x.value).owner;S.pd.quote=quotes.find(q=>q.client===x.value)?.id||'';if(S.pd.quote)await fullQuote(S.pd.quote);S.pd.ai=null;S.pd.src=null;render();return}
 if(['quote','goal','lang'].includes(x.dataset.p)){S.pd[x.dataset.p]=x.value;if(x.dataset.p==='quote'&&x.value)await fullQuote(x.value);
  if(S.pd.ai){if(x.dataset.p==='quote')drawProposal();else{S.pd.ai={...S.pd.ai,...engine(S.pd,S.pd.v)};S.pd.src='engine';S.pd.msg=t('briefChanged');render()}}
  const pr=$('#ptxt');if(pr)pr.textContent=promptFor(S.pd)}
 }catch(err){fail(err);if(x.dataset.qs||x.dataset.cs||x.dataset.co||x.dataset.role||x.dataset.active)render()}
});
document.addEventListener('submit',async e=>{const F=e.target;e.preventDefault();const f=Object.fromEntries(new FormData(F));const btn=F.querySelector('[type=submit]');const errEl=F.querySelector('.aerr');
 const showErr=m=>{if(errEl)errEl.textContent=m};
 if(F.id==='loginF')return busy(btn,async()=>{btn.textContent=t('signingIn');try{await signIn(String(f.email).trim(),String(f.password));await boot()}catch(err){authMsg=err.status===400?t('badLogin'):t('err',{m:err.message});toLogin('login')}});
 if(F.id==='forgotF')return busy(btn,async()=>{try{await authFetch('/recover?redirect_to='+qv(location.origin+'/'),{method:'POST',body:JSON.stringify({email:String(f.email).trim()})})}catch(err){}showErr('');F.innerHTML=`<p>${t('resetSent')}</p>`});
 if(F.id==='pwF')return busy(btn,async()=>{if(String(f.password).length<8){showErr(t('pwShort'));return}try{const tk=await token();await authFetch('/user',{method:'PUT',headers:{Authorization:'Bearer '+tk},body:JSON.stringify({password:String(f.password)})});toast(t('pwSaved'));await boot()}catch(err){showErr(t('err',{m:err.message}))}});
 if(F.id==='invF')return busy(btn,async()=>{try{await invoke('admin-users',{action:'invite',email:String(f.email).trim(),role:f.role,full_name:f.full_name||null,full_name_ar:f.full_name_ar||null,redirect_to:location.origin+'/'});F.reset();toast(t('invited',{e:f.email}))}catch(err){toast(err.code==='already_member'?t('already'):t('err',{m:err.message}))}});
 if(F.id==='cf')return busy(btn,async()=>{
  const em=String(f.email||'').trim();if(em&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){showErr(t('checkEmail'));return}
  const body={brand_name:f.brand.trim(),brand_name_ar:f.brandAr.trim()||null,contact_name:f.contact.trim(),contact_name_ar:f.contactAr.trim()||null,phone:f.phone.trim(),email:em||null,industry:f.industry,city:f.city.trim()||null,district:f.area.trim()||null,district_ar:f.areaAr.trim()||null};
  const id=F.dataset.id;
  try{let row;
   if(id){row=(await api(`clients?id=eq.${qv(id)}&select=id`,{method:'PATCH',body,prefer:'return=representation'}))[0];await api(`client_social_links?client_id=eq.${qv(id)}`,{method:'DELETE'})}
   else{if(f.owner)body.owner_id=f.owner;row=(await api('clients?select=id',{method:'POST',body,prefer:'return=representation'}))[0]}
   const links=['instagram','tiktok','snapchat','website'].map(k=>({client_id:row.id,platform:k,handle:k==='website'?String(f[k]||'').trim().replace(/^https?:\/\//,''):safeHandle(f[k])})).filter(l=>l.handle);
   if(links.length)await api('client_social_links',{method:'POST',body:links});
   const fresh=await api(`clients?select=${CLIENT_SEL}&id=eq.${qv(row.id)}`);putClient(mapClient(fresh[0]));
   closeO();await loadDash();toast(t('cAdded'));if(S.view==='clients')loadClientsPage(true);else if(S.view==='dashboard')render();
  }catch(err){showErr(err.code==='23505'?t('dupPhone'):t('err',{m:err.message}))}});
});
const route=()=>{const h=location.hash.slice(1);if(S.me&&V[h]&&!['quote','proposal'].includes(h)&&h!==S.view){S.view=h;render()}};
window.addEventListener('hashchange',route);
document.fonts?.ready.then(()=>{if(S.me&&['quote','proposal','templates'].includes(S.view))render()});
setInterval(()=>{TODAY=todayISO()},60000);

/* ================= start: handle e-mail links (invite / recovery), then sign-in state ================= */
(async()=>{
 if(!CFG.url||!CFG.key){document.body.innerHTML='<p style="padding:40px;font:16px sans-serif">Missing configuration (config.js).</p>';return}
 const h=new URLSearchParams(location.hash.slice(1));
 if(h.get('error_description')){authMsg=h.get('error_description');history.replaceState(null,'',location.pathname);toLogin('login');return}
 if(h.get('access_token')){
  saveSession(sessFrom({access_token:h.get('access_token'),refresh_token:h.get('refresh_token'),expires_at:+h.get('expires_at')||0,expires_in:+h.get('expires_in')||3600}));
  const type=h.get('type');history.replaceState(null,'',location.pathname);
  if(type==='invite'||type==='recovery'){toLogin('setpw');return}
 }
 if(SESSION&&await token())boot();else toLogin('login');
})();
})();
