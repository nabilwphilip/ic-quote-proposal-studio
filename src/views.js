/* ================= auth screens ================= */
function authShell(inner){
 $('#app').hidden=true;$('#bnav').hidden=true;const a=$('#auth');a.hidden=false;
 document.documentElement.lang=S.lang;document.documentElement.dir=S.lang==='ar'?'rtl':'ltr';
 a.innerHTML=`<div class="auth">${themeBtn()}<div class="seg" role="group" aria-label="Language"><button data-lang="en" class="${S.lang==='en'?'on':''}">EN</button><button data-lang="ar" class="${S.lang==='ar'?'on':''}">العربية</button></div>
 <div class="auth-head"><img class="logo only-light" src="/assets/logo-dark-text.png" alt="Influence Craft"><img class="logo only-dark" src="/assets/logo.png" alt="Influence Craft"><p>${t('loginTag')}</p></div>
 <div class="auth-card">${inner}</div></div>`}
let authMode='login',authMsg='';
function toLogin(mode){authMode=mode||'login';
 if(authMode==='login')authShell(`<h1>${t('signIn')}</h1><form id="loginF" novalidate><label class="f">${t('email')}<input type="email" name="email" autocomplete="username" required dir="ltr"></label>
  <label class="f mt2">${t('password')}<input type="password" name="password" autocomplete="current-password" required dir="ltr"></label>
  <p class="aerr" id="aerr" role="alert">${esc(authMsg)}</p><button class="btn pri wide" type="submit">${t('signIn')}</button></form>
  <button class="linkb" data-auth="forgot">${t('forgot')}</button>`);
 else if(authMode==='forgot')authShell(`<h1>${t('forgot')}</h1><form id="forgotF"><label class="f">${t('email')}<input type="email" name="email" required dir="ltr"></label>
  <p class="aerr" id="aerr" role="alert"></p><button class="btn pri wide" type="submit">${t('sendReset')}</button></form><button class="linkb" data-auth="login">${t('backToLogin')}</button>`);
 else if(authMode==='setpw')authShell(`<h1>${t('setPw')}</h1><p class="note">${t('setPwSub')}</p><form id="pwF"><label class="f">${t('newPw')}<input type="password" name="password" minlength="8" autocomplete="new-password" required dir="ltr"></label>
  <p class="aerr" id="aerr" role="alert"></p><button class="btn pri wide" type="submit">${t('savePw')}</button></form>`);
 else if(authMode==='inactive')authShell(`<h1>${t('inactiveT')}</h1><p>${t('inactiveS')}</p><button class="btn wide mt" data-act="logout">${t('signOut')}</button>`);
 else if(authMode==='noprofile')authShell(`<h1>${t('inactiveT')}</h1><p>${t('noProfile')}</p><button class="btn wide mt" data-act="logout">${t('signOut')}</button>`);
 authMsg='';const f=$('#auth input');if(f)f.focus()}

/* ================= boot ================= */
async function boot(){
 $('#auth').hidden=true;$('#app').hidden=false;$('#view').innerHTML=`<p class="note">${t('loading')}</p>`;
 try{
  const w=await rpc('whoami');
  if(!w?.profile){toLogin('noprofile');return}
  S.me=mapUser(w.profile);S.org=w.org;
  if(!S.me.active){toLogin('inactive');return}
  const sell=['admin','sales'].includes(S.me.role);
  await Promise.all([loadUsers(),loadLookups(),loadQueue(),sell?loadRates():null,sell?loadClientIndex():null,sell?loadQuotes():null,sell?loadProposals():null,sell?loadDash():null]);
  $('#bnav').hidden=false;const h=location.hash.slice(1);S.view=navItems().includes(h)?h:homeView();render();
 }catch(e){if(e.status===401)return;$('#view').innerHTML=`<div class="card"><p>${esc(t('err',{m:e.message}))}</p><button class="btn" data-act="reboot">${t('retry')}</button></div>`}}
async function refreshLists(){try{await Promise.all([loadQuotes(),loadProposals(),loadDash()])}catch(e){fail(e)}}

/* ================= shell ================= */
const NAV=[['dashboard'],['clients'],['quotes'],['proposals'],['templates',1],['team',1],['profile']];/* superseded by NAVR in crm.js */
function go(v){S.view=v;S.pane='ed';if(location.hash.slice(1)!==v)history.replaceState(null,'','#'+v);render();window.scrollTo(0,0)}
function setLang(l){S.lang=l;try{localStorage.setItem('ic-lang',l)}catch(e){}if(S.me&&!$('#app').hidden)render();else toLogin(authMode)}
function render(){
 if(!S.me)return;const L=S.lang;document.documentElement.lang=L;document.documentElement.dir=L==='ar'?'rtl':'ltr';
 if(!['quote','proposal'].includes(S.view)&&!navItems().includes(S.view))S.view=homeView();
 if(['quote','proposal'].includes(S.view)&&!R('admin','sales'))S.view=homeView();
 if(S.view==='quote'&&!S.draft)S.view='quotes';if(S.view==='proposal'&&!S.pd)S.view='proposals';
 const cur={quote:'quotes',proposal:'proposals'}[S.view]||S.view,items=navItems().map(k=>[k]),bd=k=>{const n=badgeFor(k);return n?`<span class="nb">${n>99?'99+':n}</span>`:''};
 $('#nav').innerHTML=items.map(([k])=>`<a href="#${k}" class="${cur===k?'on':''}">${ic(k)}<span>${t('nav_'+k)}</span>${bd(k)}</a>`).join('');
 $('#bnav').innerHTML=items.filter(([k])=>k!=='profile'&&!['templates','team','insights'].includes(k)).slice(0,5).map(([k])=>`<a href="#${k}" class="${cur===k?'on':''}">${ic(k)}<span>${t('nav_'+k)}</span>${bd(k)}</a>`).join('');
 $('#me').innerHTML=`<a href="#profile" class="av" title="${t('nav_profile')}">${esc(initials(me().name))}</a><span><b>${esc(uname(me().id))}</b>${roleL(role())}</span><button class="x" data-act="logout" title="${t('signOut')}" aria-label="${t('signOut')}">${ic('out')}</button>`;
 $('#themeSlot').innerHTML=themeBtn();$('#who').innerHTML=`<a href="#profile" class="av sm" title="${t('nav_profile')}" aria-label="${t('nav_profile')}">${esc(initials(me().name))}</a><span class="wn">${esc(uname(me().id))} · ${roleL(role())}</span><button class="btn sm" data-act="logout">${t('signOut')}</button>`;
 $$('.top .seg button').forEach(b=>b.classList.toggle('on',b.dataset.lang===L));
 $('#ttl').textContent=t('t_'+S.view);
 $('#view').innerHTML=V[S.view]();
 if(S.view==='clients')loadClientsPage(true);
 if(S.view==='quote')drawQuote();
 if(S.view==='proposal')drawProposal();
 if(S.view==='templates')drawThumbs();
}

/* ================= views ================= */
const V={};
V.dashboard=()=>{const d=S.dash||{kpis:{},clients:{},stages:[],monthly:[],reps:[],attention:{}},L=S.lang,k=d.kpis||{};
 const stages=CST.map(s=>{const x=(d.stages||[]).find(z=>z.stage===s.toLowerCase());return{s,n:x?.count||0,v:+x?.value||0}}),mx=Math.max(1,...stages.map(x=>x.n));
 const att=[],A=d.attention||{},bn=r=>L==='ar'&&r.brand_name_ar?r.brand_name_ar:r.brand_name;
 (A.expiring||[]).forEach(r=>{const days=Math.round((new Date(r.valid_until+'T12:00:00')-new Date(TODAY+'T12:00:00'))/864e5);att.push({c:days<=3?'r':'y',h:t('att_exp',{no:r.number,d:Math.max(0,days)}),s:t('att_expd',{b:bn(r)}),act:'openq',id:r.id})});
 (A.drafts||[]).forEach(r=>att.push({c:'y',h:t('att_draft',{no:r.number}),s:t('att_draftd',{b:bn(r)}),act:'openq',id:r.id}));
 (A.leads_without_quote||[]).forEach(r=>att.push({c:'b',h:t('att_lead',{b:bn(r)}),s:t('att_leadd'),act:'newq',c2:r.id}));
 (A.proposal_drafts||[]).forEach(r=>att.push({c:'b',h:t('att_pd',{b:bn(r)}),s:t('att_pdd'),act:'openp',id:r.id}));
 const mon=(d.monthly||[]).map(m=>({l:MONTHS[L][+m.month.slice(5,7)-1],q:+m.quoted||0,w:+m.won||0})),mm=Math.max(1,...mon.map(m=>Math.max(m.q,m.w)));
 const reps=d.reps||[],rm=Math.max(1,...reps.map(r=>+r.pipeline+ +r.won));
 const recent=quotes.slice(0,5),dec=+k.decided||0;
 return `<div class="hello"><div><h2>${t('hello',{n:esc(uname(me().id).split(' ')[0])})}</h2><p>${t('helloSub')}</p></div>
 <div class="row"><button class="btn pri" data-act="newq">${ic('quotes')}${t('newq')}</button><button class="btn" data-act="newp">${ic('proposals')}${t('newp')}</button><button class="btn" data-act="addc">${t('addc')}</button></div></div>
 <div class="kpis">
  <div class="card kpi lead"><div class="k-t">${t('k_pipe')}</div><b>${mUI(k.pipeline,L)}</b><div class="k-s">${t('k_pipe_s',{n:k.pipeline_count||0})}</div></div>
  <div class="card kpi"><div class="k-t">${t('k_won')}</div><b>${mUI(k.won,L)}</b><div class="k-s">${t('k_won_s',{n:k.won_count||0})}</div></div>
  <div class="card kpi"><div class="k-t">${t('k_win')}</div><b>${dec?Math.round((k.won_count||0)/dec*100)+'%':'—'}</b><div class="k-s">${t('k_win_s')}</div></div>
  <div class="card kpi"><div class="k-t">${t('k_cl')}</div><b>${num(d.clients?.total)}</b><div class="k-s">${t('k_cl_s',{n:d.clients?.new_week||0})}</div></div></div>
 <div class="dgrid">
  <div class="card"><h2>${t('byStage')}</h2>${stages.map(x=>`<div class="stage"><span>${t('St')[x.s]}</span><div class="bar"><i style="width:${x.n/mx*100}%"></i></div><span class="v"><b>${num(x.n)}</b> ${t('clientsW')}<br>${money(x.v,L)}</span></div>`).join('')}</div>
  <div class="card"><h2>${t('attention')} <small>${att.length}</small></h2><div class="mt2">${att.slice(0,6).map(a=>`<button class="att attb" data-act="${a.act}" ${a.id?`data-id="${a.id}"`:''} ${a.c2?`data-c="${a.c2}"`:''}><span class="dot ${a.c}"></span><span class="g"><b>${esc(a.h)}</b><small>${esc(a.s)}</small></span></button>`).join('')||`<p class="note">${t('allClear')}</p>`}</div></div>
 </div>
 <div class="dgrid">
  <div class="card"><h2>${t('monthly')} <small>${t('monthlyS2')}</small></h2>
   <div class="chart" style="grid-template-columns:repeat(${mon.length||1},minmax(0,1fr))" role="img" aria-label="${t('monthly')}">${mon.map(m=>`<div class="c"><div class="bars"><i class="q" style="height:${m.q/mm*100}%" title="${t('quoted')} ${money(m.q,L)}"></i><i class="w" style="height:${Math.max(1,m.w/mm*100)}%" title="${t('wonL')} ${money(m.w,L)}"></i></div><span>${m.l}</span></div>`).join('')}</div>
   <div class="legend mt2"><span><i style="background:#C9D6F6"></i>${t('quoted')}</span><span><i style="background:#1AA7EC"></i>${t('wonL')}</span></div></div>
  ${isAdmin()?`<div class="card"><h2>${t('leader')}</h2>${reps.map(r=>`<div class="rep"><span class="av">${esc(initials(r.name))}</span><div><b>${esc(L==='ar'&&r.name_ar?r.name_ar:r.name)}</b><div class="bar mt2"><i style="width:${(+r.pipeline+ +r.won)/rm*100}%"></i></div></div><span class="rv"><b>${mUI(r.pipeline,L)}</b>${t('wonL')}: ${money(r.won,L)}</span></div>`).join('')||`<p class="note">${t('none')}</p>`}</div>`
  :`<div class="card"><h2>${t('latest')}</h2>${recent.slice(0,4).map(q=>`<button class="att attb" data-act="openq" data-id="${q.id}"><span class="g"><b>${esc(q.no)}</b><small>${esc(qBrand(q,L))} · ${money(qTotal(q),L)}</small></span>${pill(q.status,'Qs')}</button>`).join('')||`<p class="note">${t('noQuotes')}</p>`}</div>`}
 </div>
 ${isAdmin()?`<div class="card mt"><h2>${t('latest')} <a class="btn sm" href="#quotes">${t('viewAll')}</a></h2>${qTable(recent)}</div>`:''}`};
function qTable(qs){const L=S.lang;if(!qs.length)return `<p class="note">${t('noQuotes')}</p>`;
 return `<table class="stack"><thead><tr><th>${t('col_no')}</th><th>${t('col_client')}</th><th class="n">${t('col_total')}</th><th>${t('col_status')}</th>${isAdmin()?`<th>${t('col_owner')}</th>`:''}<th></th></tr></thead><tbody>${qs.map(q=>`<tr><td class="nw"><b>${esc(q.no)}</b><br><span class="note">${dstr(q.date,L)} · ${t('tpl_'+q.tpl)} · ${q.lang==='ar'?'ع':'EN'}</span></td><td>${esc(qBrand(q,L))}</td><td class="n"><b>${mUI(qTotal(q),L)}</b></td>
 <td><select class="selS" data-qs="${q.id}" aria-label="${t('col_status')}">${QST.map(s=>`<option value="${s}" ${s===q.status?'selected':''}>${t('Qs')[s]}</option>`).join('')}</select></td>${isAdmin()?`<td>${esc(uname(q.owner))}</td>`:''}
 <td class="n"><button class="btn sm" data-act="openq" data-id="${q.id}">${t('open')}</button> <button class="btn sm" data-act="newp" data-q="${q.id}">${t('proposal')}</button></td></tr>`).join('')}</tbody></table>`}
V.clients=()=>`<div class="row sp"><input id="srch" type="search" placeholder="${t('search')}" value="${esc(S.search)}" style="max-width:420px" aria-label="${t('search')}"><button class="btn pri" data-act="addc">${t('addc')}</button></div>
 <div class="chips mt">${['All',...CST].map(s=>`<button class="chip ${S.filter===s?'on':''}" data-flt="${s}">${t('St')[s]}</button>`).join('')}</div>
 <div class="card mt" style="padding:6px 14px"><table class="stack"><thead><tr><th>${t('col_brand')}</th><th>${t('col_phone')}</th><th>${t('col_email')}</th><th>${t('col_social')}</th><th>${t('col_city')}</th><th>${t('col_stage')}</th>${isAdmin()?`<th>${t('col_owner')}</th>`:''}</tr></thead><tbody id="crows"><tr><td colspan="7" class="note">${t('loading')}</td></tr></tbody></table>
 <div class="row sp mt2" id="cmore"></div></div>`;
let cReq=0;
async function loadClientsPage(reset){const id=++cReq,cp=S.cp;if(reset){cp.offset=0;cp.rows=[]}
 const f=['deleted_at=is.null'],q=S.search.trim().toLowerCase().replace(/[*,()%\\]/g,' ').trim();
 if(q)f.push('search_text=ilike.'+qv('*'+q+'*'));if(S.filter!=='All')f.push('stage=eq.'+S.filter.toLowerCase());
 try{const r=await api(`clients?select=${CLIENT_SEL}&${f.join('&')}&order=last_activity_at.desc&limit=50&offset=${cp.offset}`,{count:true});
  if(id!==cReq||S.view!=='clients')return;const rows=r.rows.map(mapClient);rows.forEach(putClient);cp.rows=cp.rows.concat(rows);cp.total=r.total;cp.offset+=rows.length;rowsDraw()}
 catch(e){fail(e)}}
function rowsDraw(){const L=S.lang,cp=S.cp;if(!$('#crows'))return;
 $('#crows').innerHTML=cp.rows.map(c=>`<tr class="click" data-act="client" data-id="${c.id}" tabindex="0"><td><b>${esc(brandL(c,L))}</b><br><span class="note">${esc(contactL(c,L))} · ${t('I')[c.industry]||''}</span></td><td class="nw" dir="ltr" style="text-align:start">${esc(c.phone)}</td><td>${esc(c.email)}</td><td>${socLinks(c.soc)}</td><td>${esc(cityL(c.city,L))}</td><td>${pill(c.status,'St')}</td>${isAdmin()?`<td>${esc(uname(c.owner))}</td>`:''}</tr>`).join('')
  ||`<tr><td colspan="7" class="note">${S.search||S.filter!=='All'?t('noMatch'):t('noClientsYet')} ${isAdmin()?'':t('ownOnly')}</td></tr>`;
 $('#cmore').innerHTML=cp.total?`<span class="note">${t('ofTotal',{a:num(cp.rows.length),b:num(cp.total)})}</span>${cp.rows.length<cp.total?`<button class="btn sm" data-act="cmore">${t('loadMore')}</button>`:''}`:''}
V.quotes=()=>`<div class="row sp"><p class="demo" style="margin:0">${isAdmin()?t('allQuotes'):t('yourQuotes')}</p><button class="btn pri" data-act="newq">${t('newq')}</button></div><div class="card mt" style="padding:6px 14px">${qTable(quotes)}</div>`;
V.proposals=()=>{const L=S.lang;return `<div class="row sp"><p class="demo" style="margin:0;max-width:760px">${t('pList')}</p><button class="btn pri" data-act="newp">${t('newp')}</button></div>
 <div class="card mt" style="padding:6px 14px">${proposals.length?`<table class="stack"><thead><tr><th>${t('col_no')}</th><th>${t('col_client')}</th><th>${t('col_goal')}</th><th>${t('col_lang')}</th><th>${t('col_status')}</th>${isAdmin()?`<th>${t('col_owner')}</th>`:''}<th></th></tr></thead><tbody>${proposals.map(p=>`<tr><td class="nw"><b>${esc(p.no)}</b></td><td><b>${esc(qBrand(p,L))}</b></td><td>${t('G')[p.goal]}${p.file?`<br><span class="note">${t('upFile')}</span>`:''}</td><td>${p.lang==='ar'?t('langAr'):t('langEn')}</td><td>${pill(p.status,'Qs')}</td>${isAdmin()?`<td>${esc(uname(p.owner))}</td>`:''}<td class="n"><button class="btn sm" data-act="openp" data-id="${p.id}">${t('open')}</button></td></tr>`).join('')}</tbody></table>`:`<p class="note">${t('noProps')}</p>`}</div>`};
V.templates=()=>`<p class="demo">${t('tplNote')}</p>
 <div class="thumbs">${TPL.map(x=>`<div class="card thumb"><h2>${t('tpl_'+x.id)} <small>${t('quoteTpl')}</small></h2><div class="pages" id="th-${x.id}"></div></div>`).join('')}</div>
 <div class="dgrid"><div class="card"><h2>${t('rateCard')}</h2><table class="mt2"><tbody>${rates.map(r=>`<tr><td>${esc(r[S.lang])}</td><td class="n" style="width:140px"><input type="number" min="0" step="50" data-rate="${r.id}" value="${r.price}" aria-label="${t('price')}" style="min-height:40px;text-align:end"></td></tr>`).join('')}</tbody></table></div>
 <div class="card"><h2>${t('structure')}</h2><ol class="order mt2">${D[S.lang].SEC.map(s=>`<li>${s}</li>`).join('')}</ol></div></div>`;
V.team=()=>{const L=S.lang,d=S.dash||{},reps=d.reps||[];return `<div class="card"><h2>${t('invite')}</h2><form id="invF" class="fg mt2"><label class="f">${t('email')}<input type="email" name="email" required dir="ltr"></label><label class="f">${t('f_contact').replace(' *','')}<input name="full_name"></label><label class="f">${t('f_contact').replace(' *','')} (ع)<input name="full_name_ar" dir="rtl"></label>
 <label class="f">${t('roleL')}<select name="role">${ROLES.slice().reverse().map(r=>`<option value="${r}">${roleL(r)} — ${t('roleDesc_'+r)}</option>`).join('')}</select></label><div style="align-self:end"><button class="btn pri" type="submit">${t('inviteSend')}</button></div></form><p class="note mt2">${t('teamNote2')}</p></div>
 <div class="card mt" style="padding:6px 14px"><table class="stack"><thead><tr><th>${t('col_owner')}</th><th>${t('roleL')}</th><th>${t('status')}</th><th class="n">${t('col_clients')}</th><th class="n">${t('col_pipe')}</th><th class="n">${t('col_won')}</th></tr></thead><tbody>${users.map(u=>{const r=reps.find(x=>x.id===u.id)||{};const self=u.id===me().id;return `<tr><td><b>${esc(uname(u.id))}</b>${self?` <span class="note">(${t('you')})</span>`:''}<br><span class="note" dir="ltr">${esc(u.email)}</span></td>
 <td><select class="selS" data-role="${u.id}" ${self?'disabled':''} aria-label="${t('roleL')}">${ROLES.map(r=>`<option value="${r}" ${u.role===r?'selected':''}>${roleL(r)}</option>`).join('')}</select></td>
 <td><select class="selS" data-active="${u.id}" ${self?'disabled':''} aria-label="${t('status')}"><option value="1" ${u.active?'selected':''}>${t('active')}</option><option value="0" ${!u.active?'selected':''}>${t('inactive')}</option></select></td>
 <td class="n">${num(r.clients||0)}</td><td class="n"><b>${mUI(r.pipeline||0,L)}</b></td><td class="n">${money(r.won||0,L)}</td></tr>`}).join('')}</tbody></table></div>`};

/* ================= quotation builder ================= */
const rateItem=(code,qty)=>{const r=rates.find(x=>x.code===code);return r?{en:r.en,ar:r.ar,tier:r.tier,qty,price:r.price,rate:r.id}:null};
function newDraft(cid){const c=cid||clients[0]?.id;return{id:null,no:'—',client:c,owner:cl(c)?.owner||me().id,tpl:'exec',status:'Draft',date:TODAY,valid:14,disc:0,vat:+(S.org?.vat_pct??15),lang:S.lang,
 terms:{...TERMS},notes:{en:'',ar:''},items:[rateItem('nano',10),rateItem('micro',3),rateItem('mgmt',1),rateItem('report',1)].filter(Boolean),full:true}}
const tabs=()=>`<div class="tabs seg"><button data-pane="ed" class="${S.pane==='ed'?'on':''}">${t('edit')}</button><button data-pane="pv" class="${S.pane==='pv'?'on':''}">${t('preview')}</button></div>`;
V.quote=()=>{const d=S.draft,DL2=d.lang,opts=clients.slice();if(d.client&&!opts.some(c=>c.id===d.client))opts.unshift(cl(d.client));
 return `${tabs()}<div class="split ${S.pane}"><div class="card">
 <label class="f">${t('f_client')}<select data-f="client" ${d.id?'disabled':''}>${opts.map(c=>`<option value="${c.id}" ${c.id===d.client?'selected':''}>${esc(brandL(c,S.lang))}</option>`).join('')}</select></label>${d.id?`<p class="note">${t('lockedClient')}</p>`:''}
 <label class="f mt2">${t('f_lang')}<select data-f="lang"><option value="en" ${DL2==='en'?'selected':''}>English</option><option value="ar" ${DL2==='ar'?'selected':''}>العربية</option></select></label>
 <div class="sec-t">${t('f_tpl')}</div><div class="tpls">${TPL.map(x=>`<button class="tpl ${d.tpl===x.id?'on':''}" data-tpl="${x.id}"><i style="background:${x.sw}"></i><small>${t('tpl_'+x.id)}</small></button>`).join('')}</div>
 <div class="sec-t">${t('f_items')} <span class="note">(${DL2==='ar'?'العربية':'English'})</span></div><div id="items">${itemsHtml()}</div>
 <select id="addrate" aria-label="${t('f_addrate')}"><option value="">${t('f_addrate')}</option>${rates.filter(r=>r.active).map(r=>`<option value="${r.id}">${esc(r[S.lang])} · ${money(r.price,S.lang)}</option>`).join('')}<option value="_">${t('f_custom')}</option></select>
 <div class="fg mt"><label class="f">${t('f_disc')}<input type="number" min="0" max="100" data-f="disc" value="${d.disc}"></label><label class="f">${t('f_valid')}<input type="number" min="1" max="365" data-f="valid" value="${d.valid}"></label></div>
 <label class="f mt2">${t('f_terms')}<textarea data-f="terms" dir="${DL2==='ar'?'rtl':'ltr'}">${esc(d.terms[DL2])}</textarea></label>
 <label class="f mt2">${t('f_notes')}<textarea data-f="notes" dir="${DL2==='ar'?'rtl':'ltr'}">${esc(d.notes[DL2])}</textarea></label>
 <div class="row mt"><button class="btn pri" data-act="saveq">${t('save')}</button><button class="btn" data-act="sendq">${t('markSent')}</button><button class="btn dark" data-act="pdfq">${ic('dl')}${t('pdf')}</button><button class="btn" data-act="newp" data-q="cur">${t('buildP')}</button></div>
 </div><div class="paper"><div class="bar2"><span id="pcount"></span><button class="btn sm dark" data-act="pdfq">${ic('dl')}${t('pdf')}</button></div><div class="pages" id="pv"></div></div></div>`};
function itemsHtml(){const L=S.draft.lang;return S.draft.items.map((x,i)=>`<div class="it"><input data-i="${i}" data-k="txt" value="${esc(x[L])}" aria-label="${t('desc')}" dir="${L==='ar'?'rtl':'ltr'}" maxlength="300"><input type="number" min="0" data-i="${i}" data-k="qty" value="${x.qty}" aria-label="${t('qty')}"><input type="number" min="0" data-i="${i}" data-k="price" value="${x.price}" aria-label="${t('price')}"><button class="x" data-del="${i}" aria-label="${t('remove')}">×</button></div>`).join('')}
async function saveQuote(status){const d=S.draft;if(!d.client){toast(t('pickClient'));return false}
 const body={id:d.id,version:d.version,client_id:d.client,template_key:d.tpl,language:d.lang,status:(status||d.status).toLowerCase(),discount_pct:+d.disc||0,valid_days:+d.valid||14,
  terms_en:d.terms.en,terms_ar:d.terms.ar,notes_en:d.notes.en,notes_ar:d.notes.ar,
  items:d.items.map(i=>({rate_item_id:i.rate||null,description_en:i.en||i.ar||'-',description_ar:i.ar||null,tier:low(i.tier)||null,qty:+i.qty||0,unit_price:+i.price||0}))};
 try{const r=await rpc('save_quotation',{p:body});const q=await fullQuote(r.id);S.draft=structuredClone(q);await refreshLists();
  if(S.view==='quote'){render()}toast(t(status==='Sent'?'sent':'saved',{no:q.no}));return true}
 catch(e){fail(e);return false}}
