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
 <div class="row mt"><button class="btn pri" data-act="gen" id="genb">${ic('proposals')}${p.ai?t('regenAll'):t('gen')}</button>${p.ai||p.file?`<button class="btn" data-act="savep">${t('saveP')}</button><button class="btn" data-act="sendp">${t('markSent')}</button>`:''}${p.ai?`<button class="btn dark" data-act="pdfp">${ic('dl')}${t('pdf')}</button>`:''}</div>
 ${uploadBlock(p)}
 <div class="aistat ${p.ai?'ok':''}" id="aistat">${esc(p.ai?(p.msg||t('aiReady')):t('aiIdle'))}</div>
 ${p.ai?`<div class="sec-t">${t('regen')}</div><div class="chips">${Object.keys(SKEYS).map(k=>`<button class="chip" data-regen="${k}">${dd(S.lang,'SEC')[SECK.indexOf(k)]}</button>`).join('')}</div>`:''}
 <details class="prompt"><summary>${t('prompt')}</summary><pre id="ptxt">${esc(promptFor(p))}</pre></details>
 </div><div class="paper"><div class="bar2"><span id="pcount"></span>${p.ai?`<button class="btn sm dark" data-act="pdfp">${ic('dl')}${t('pdf')}</button>`:''}</div><div class="pages" id="pv"></div></div></div>`};
const fsize=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
const fext=f=>(f.name.split('.').pop()||'').toUpperCase();
const fileCard=(f,big)=>`<div class="filec${big?' big':''}"><span class="fi">${esc(fext(f))}</span><span class="g"><b>${esc(f.name)}</b><small>${esc(fext(f))} · ${fsize(f.size)}</small></span><button class="btn sm" data-act="dlfile">${ic('dl')}${t('upOpen')}</button></div>`;
function uploadBlock(p){return `<div class="upl" id="upl"><div class="sec-t">${t('upTitle')}</div>${p.file?`${fileCard(p.file)}<div class="row mt2"><button class="btn sm" data-act="pickfile">${t('upReplace')}</button><button class="btn sm" data-act="rmfile">${t('upRemove')}</button></div>`:`<p class="note">${t('upHint')}</p><button class="btn" data-act="pickfile">${ic('up')}${t('upChoose')}</button>`}<input type="file" id="pfile" accept=".pdf,.docx,.pptx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation" hidden></div>`}
const UP_MIME={pdf:'application/pdf',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',pptx:'application/vnd.openxmlformats-officedocument.presentationml.presentation'};
async function storageFetch(path,opts={}){const tk=await token();if(!tk){toLogin();throw apiErr({message:'signed_out'},401)}
 const r=await fetch(CFG.url+'/storage/v1/'+path,{...opts,headers:{apikey:CFG.key,Authorization:'Bearer '+tk,...(opts.headers||{})}});
 if(!r.ok){const b=await r.json().catch(()=>({}));throw apiErr({message:b.message||b.error,code:b.statusCode||b.error},r.status)}return r}
let uploading=false;
async function uploadProposalFile(file){const p=S.pd;if(!file||uploading)return;
 const ext=(file.name.split('.').pop()||'').toLowerCase(),mime=UP_MIME[ext];
 if(!mime||(file.type&&file.type!==mime&&file.type!=='application/octet-stream')){toast(t('upBadType'));return}
 if(file.size>20*1048576){toast(t('upTooBig'));return}
 uploading=true;$('#busyt').textContent=t('upDoing');$('#busy').classList.add('show');
 try{if(!(await saveProposal(true)))return;
  const path=`${S.org.id}/${p.id}/${Date.now()}.${ext}`,old=p.file?.path;
  await storageFetch('object/proposal-files/'+path,{method:'POST',headers:{'Content-Type':mime,'x-upsert':'true','cache-control':'3600'},body:file});
  await api(`proposals?id=eq.${qv(p.id)}`,{method:'PATCH',body:{file_path:path,file_name:file.name.slice(0,200),file_size:file.size,file_mime:mime,file_uploaded_at:new Date().toISOString()}});
  if(old&&old!==path)storageFetch('object/proposal-files',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({prefixes:[old]})}).catch(()=>{});
  p.file={path,name:file.name,size:file.size,mime};await refreshLists();toast(t('upDone'))}
 catch(e){fail(e)}
 finally{uploading=false;$('#busy').classList.remove('show');if(S.pd===p&&S.view==='proposal')render()}}
async function downloadProposalFile(){const f=S.pd?.file;if(!f)return;
 const r=await storageFetch('object/authenticated/proposal-files/'+f.path);const blob=await r.blob();
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=f.name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
async function removeProposalFile(){const p=S.pd;if(!p.file||!window.confirm(t('upRmConfirm')))return;
 await api(`proposals?id=eq.${qv(p.id)}`,{method:'PATCH',body:{file_path:null,file_name:null,file_size:null,file_mime:null,file_uploaded_at:null}});
 storageFetch('object/proposal-files',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({prefixes:[p.file.path]})}).catch(()=>{});
 p.file=null;await refreshLists();toast(t('upRemoved'));render()}
function drawProposal(){const pv=$('#pv');if(!pv)return;const p=S.pd;
 if(!p.ai&&p.file){pv.innerHTML=`<div class="fpanel"><p class="note">${t('upPanel')}</p>${fileCard(p.file,true)}</div>`;$('#pcount').textContent='';return}
 if(!p.ai){pv.innerHTML=`<div class="pgw" style="width:100%;aspect-ratio:794/1123;display:grid;place-items:center;color:#5A6389;padding:30px;text-align:center">${esc(t('aiIdle'))}</div>`;$('#pcount').textContent='';return}
 const pages=proposalPages(p);showPages(pv,pages);ro.observe(pv);$('#pcount').textContent=t('pagesN',{n:pages.length});
 if(p.file)pv.insertAdjacentHTML('afterbegin',`<div class="fpanel sm">${fileCard(p.file)}</div>`)}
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
/* openClient / clientForm live in extra.js */
const closeO=()=>{$('#ovl').classList.remove('show');$('#ovl').innerHTML=''};
