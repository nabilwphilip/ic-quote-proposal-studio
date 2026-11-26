/* ================= template thumbnails (sample data, never saved) ================= */
CMAP.__sample={id:'__sample',brand:'Sample Brand',brandAr:'علامة تجريبية',contact:'Client name',contactAr:'اسم العميل',phone:'+966 50 000 0000',email:'client@example.com',city:'Riyadh',area:'',soc:{},status:'Lead',industry:'food'};
function drawThumbs(){const base={...newDraft('__sample'),no:'IC-Q-0000-0001',client:'__sample',owner:me().id,lang:S.lang};
 TPL.forEach(x=>{const c=$('#th-'+x.id);if(!c)return;const pages=quotePages({...base,tpl:x.id});showPages(c,pages.slice(0,1));ro.observe(c)})}

/* ================= proposal builder ================= */
function newPD(qid){const q=quotes.find(x=>x.id===qid),c=q?q.client:clients[0]?.id;
 return{id:null,no:'—',client:c,quote:q?q.id:(quotes.find(x=>x.client===c)?.id||''),owner:cl(c)?.owner||me().id,goal:'opening',start:addDays(TODAY,7),weeks:4,notes:'',lang:q?q.lang:S.lang,status:'Draft',ai:null,src:null,v:0}}
V.proposal=()=>{const p=S.pd,qs=quotes.filter(q=>q.client===p.client),opts=clients.slice();if(p.client&&!opts.some(c=>c.id===p.client))opts.unshift(cl(p.client));
 return `${tabs()}<div class="split ${S.pane}"><div class="card"><h2>${t('brief')} ${p.src?`<span class="badge">${p.src==='claude'?t('byClaude'):t('byEngine')}</span>`:''}</h2>
 <label class="f mt2">${t('f_client')}<select data-p="client" ${p.id?'disabled':''}>${opts.map(c=>`<option value="${c.id}" ${c.id===p.client?'selected':''}>${esc(brandL(c,S.lang))}</option>`).join('')}</select></label>
 <label class="f mt2">${t('f_quote')}<select data-p="quote"><option value="">${t('noneYet')}</option>${qs.map(q=>`<option value="${q.id}" ${q.id===p.quote?'selected':''}>${esc(q.no)} · ${money(qTotal(q),S.lang)}</option>`).join('')}</select></label>
 <div class="fg mt2"><label class="f">${t('f_lang')}<select data-p="lang"><option value="en" ${p.lang==='en'?'selected':''}>English</option><option value="ar" ${p.lang==='ar'?'selected':''}>العربية</option></select></label>
 <label class="f">${t('f_goal')}<select data-p="goal">${GOALS.map(g=>`<option value="${g}" ${g===p.goal?'selected':''}>${t('G')[g]}</option>`).join('')}</select></label></div>
 <div class="fg mt2"><label class="f">${t('f_start')}<input type="date" data-p="start" value="${p.start}"></label><label class="f">${t('f_weeks')}<input type="number" min="3" max="12" data-p="weeks" value="${p.weeks}"></label></div>
 <label class="f mt2">${t('f_ainotes')}<textarea data-p="notes" maxlength="2000" placeholder="${t('ainotesPh')}">${esc(p.notes)}</textarea></label>
 <div class="row mt"><button class="btn pri" data-act="gen" id="genb">${ic('proposals')}${p.ai?t('regenAll'):t('gen')}</button>${p.ai?`<button class="btn" data-act="savep">${t('saveP')}</button><button class="btn" data-act="sendp">${t('markSent')}</button><button class="btn dark" data-act="pdfp">${ic('dl')}${t('pdf')}</button>`:''}</div>
 <div class="aistat ${p.ai?'ok':''}" id="aistat">${esc(p.ai?(p.msg||t('aiReady')):t('aiIdle'))}</div>
 ${p.ai?`<div class="sec-t">${t('regen')}</div><div class="chips">${Object.keys(SKEYS).map(k=>`<button class="chip" data-regen="${k}">${dd(S.lang,'SEC')[SECK.indexOf(k)]}</button>`).join('')}</div>`:''}
 <details class="prompt"><summary>${t('prompt')}</summary><pre id="ptxt">${esc(promptFor(p))}</pre></details>
 </div><div class="paper"><div class="bar2"><span id="pcount"></span>${p.ai?`<button class="btn sm dark" data-act="pdfp">${ic('dl')}${t('pdf')}</button>`:''}</div><div class="pages" id="pv"></div></div></div>`};
function drawProposal(){const pv=$('#pv');if(!pv)return;const p=S.pd;
 if(!p.ai){pv.innerHTML=`<div class="pgw" style="width:100%;aspect-ratio:794/1123;display:grid;place-items:center;color:#5A6389;padding:30px;text-align:center">${esc(t('aiIdle'))}</div>`;$('#pcount').textContent='';return}
 const pages=proposalPages(p);showPages(pv,pages);ro.observe(pv);$('#pcount').textContent=t('pagesN',{n:pages.length})}
const propBody=p=>({quotation_id:p.quote||null,language:p.lang,goal:p.goal,start_date:p.start,weeks:Math.min(12,Math.max(3,+p.weeks||4)),notes:p.notes||null,content:p.ai||{},ai_source:p.src||null,status:p.status.toLowerCase()});
async function saveProposal(quiet){const p=S.pd;
 try{if(!p.id){const r=await api('proposals?select=*',{method:'POST',body:{client_id:p.client,...propBody(p)},prefer:'return=representation'});p.id=r[0].id;p.no=r[0].number;p.owner=r[0].owner_id}
  else await api(`proposals?id=eq.${qv(p.id)}`,{method:'PATCH',body:propBody(p)});
  await refreshLists();if(!quiet)toast(t('propSaved'));return true}
 catch(e){fail(e);return false}}
let generating=false;
async function generate(keys){const p=S.pd;if(generating)return;generating=true;const all=!keys;keys=keys||Object.values(SKEYS).flat();
 const st=$('#aistat'),btn=$('#genb');if(btn)btn.disabled=true;
 if(st){st.className='aistat';st.innerHTML=`<span class="spin"></span><span>${esc(t('aiWorking',{l:p.lang==='ar'?t('langAr'):t('langEn')}))}</span>`}
 try{if(!(await saveProposal(true)))return;
  try{const r=await invoke('generate-proposal',{proposal_id:p.id,sections:all?undefined:keys});p.ai={...(p.ai||{}),...r.content};p.src='claude';p.msg=t('aiReady')}
  catch(e){const fb=engine(p,p.v);p.ai={...(p.ai||{}),...clean(fb,keys,fb)};p.src=p.src||'engine';p.msg=e.code==='ai_not_configured'?t('aiNotConfigured'):t('aiErr',{c:e.code||e.message});
   await api(`proposals?id=eq.${qv(p.id)}`,{method:'PATCH',body:{content:p.ai,ai_source:p.src}})}
  if(!all)toast(t('regenDone'))}
 catch(e){fail(e)}
 finally{generating=false;if(S.pd===p&&S.view==='proposal')render()}}

/* ================= modals ================= */
async function openClient(id){const L=S.lang;let c=CMAP[id];if(!c)c=await ensureClient(id);if(!c)return;
 const qs=quotes.filter(q=>q.client===id),ps=proposals.filter(p=>p.client===id);
 $('#ovl').innerHTML=`<div class="drawer"><div class="row sp"><h2 style="font-size:22px">${esc(brandL(c,L))}</h2><button class="btn sm" data-act="close">${t('close')}</button></div>
 <div class="mt2">${pill(c.status,'St')} <span class="note">· ${t('I')[c.industry]||''} · ${t('added')} ${dstr(c.created||TODAY,L)}</span></div>
 <dl class="dl mt"><dt>${t('contact')}</dt><dd>${esc(contactL(c,L))}</dd><dt>${t('col_phone')}</dt><dd dir="ltr" style="text-align:start">${esc(c.phone)}</dd><dt>${t('col_email')}</dt><dd>${esc(c.email)}</dd><dt>${t('location')}</dt><dd>${esc(cityL(c.city,L))}${c.area?(L==='ar'?'، ':', ')+esc(areaL(c,L)):''}</dd><dt>${t('col_social')}</dt><dd>${socLinks(c.soc)}</dd><dt>${t('col_owner')}</dt><dd>${esc(uname(c.owner))}</dd></dl>
 <label class="f mt">${t('stage')}<select data-cs="${c.id}">${CST.map(s=>`<option value="${s}" ${s===c.status?'selected':''}>${t('St')[s]}</option>`).join('')}</select></label>
 ${isAdmin()?`<label class="f mt2">${t('assigned')}<select data-co="${c.id}">${users.filter(u=>u.active).map(u=>`<option value="${u.id}" ${u.id===c.owner?'selected':''}>${esc(uname(u.id))}</option>`).join('')}</select></label>`:''}
 <div class="row mt"><button class="btn pri" data-act="newq" data-c="${c.id}">${t('newq')}</button><button class="btn" data-act="newp" data-c="${c.id}">${t('newp')}</button><button class="btn" data-act="editc" data-id="${c.id}">${t('editClient')}</button>${isAdmin()?`<button class="btn" data-act="delc" data-id="${c.id}">${t('delClient')}</button>`:''}</div>
 <div class="sec-t">${t('quotesH')}</div>${qs.map(q=>`<div class="att"><div class="g"><b>${esc(q.no)}</b><small>${money(qTotal(q),L)}</small></div>${pill(q.status,'Qs')}<button class="btn sm" data-act="openq" data-id="${q.id}">${t('open')}</button></div>`).join('')||`<p class="note">${t('none')}</p>`}
 <div class="sec-t">${t('proposalsH')}</div>${ps.map(p=>`<div class="att"><div class="g"><b>${t('G')[p.goal]}</b><small>${esc(p.no)}</small></div><button class="btn sm" data-act="openp" data-id="${p.id}">${t('open')}</button></div>`).join('')||`<p class="note">${t('none')}</p>`}</div>`;
 $('#ovl').classList.add('show')}
function clientForm(c){const e=c||{soc:{}},v=k=>esc(e[k]||'');
 $('#ovl').innerHTML=`<form class="modal" id="cf" data-id="${e.id||''}"><div class="row sp"><h2 style="font-size:20px">${c?t('editClient'):t('addc')}</h2><button type="button" class="btn sm" data-act="close">${t('cancel')}</button></div>
 <div class="fg mt"><label class="f">${t('f_brand')}<input name="brand" required maxlength="200" value="${v('brand')}"></label><label class="f">${t('f_brandAr')}<input name="brandAr" dir="rtl" maxlength="200" value="${v('brandAr')}"></label>
 <label class="f">${t('f_contact')}<input name="contact" required maxlength="200" value="${v('contact')}"></label><label class="f">${t('f_contact').replace(' *','')} (ع)<input name="contactAr" dir="rtl" maxlength="200" value="${v('contactAr')}"></label>
 <label class="f">${t('f_phone')}<input name="phone" required placeholder="+966 5x xxx xxxx" inputmode="tel" dir="ltr" value="${v('phone')}"></label><label class="f">${t('f_email')}<input name="email" type="email" dir="ltr" value="${v('email')}"></label>
 <label class="f">${t('f_industry')}<select name="industry">${Object.entries(t('I')).map(([k,x])=>`<option value="${k}" ${e.industry===k?'selected':''}>${x}</option>`).join('')}</select></label><label class="f">${t('f_city')}<input name="city" placeholder="Riyadh" value="${v('city')}"></label>
 <label class="f">${t('f_area')}<input name="area" value="${v('area')}"></label><label class="f">${t('f_area')} (ع)<input name="areaAr" dir="rtl" value="${v('areaAr')}"></label>
 ${isAdmin()&&!c?`<label class="f">${t('f_owner')}<select name="owner">${users.filter(u=>u.active).map(u=>`<option value="${u.id}" ${u.id===me().id?'selected':''}>${esc(uname(u.id))}</option>`).join('')}</select></label>`:''}</div>
 <div class="sec-t">${t('socialH')}</div><div class="fg">${['instagram','tiktok','snapchat','website'].map(k=>`<label class="f">${{instagram:'Instagram',tiktok:'TikTok',snapchat:'Snapchat',website:'Website'}[k]}<input name="${k}" dir="ltr" value="${esc(e.soc?.[k]||'')}" placeholder="${k==='website'?'brand.sa':'brandname'}"></label>`).join('')}</div>
 <p class="aerr" id="cferr" role="alert"></p><div class="row mt"><button class="btn pri" type="submit">${c?t('saveChanges'):t('saveClient')}</button></div></form>`;
 $('#ovl').classList.add('show');$('#cf input').focus()}
const closeO=()=>{$('#ovl').classList.remove('show');$('#ovl').innerHTML=''};
