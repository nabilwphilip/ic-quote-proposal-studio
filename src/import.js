/* ================= Bulk import from Excel / CSV ================= */
Object.assign(T.en,{imp:'Import from Excel',impT:'Import brands from Excel or CSV',impTpl:'Download the template',impPick:'Choose an .xlsx or .csv file',impMax:'Up to 500 rows per file.',
 impParsing:'Reading the file…',impChecking:'Checking {a} of {b}…',impReady:'Ready',impErr:'Needs fixing',impDup:'Already exists',impRows:'{n} rows',
 impSummary:'{ok} ready · {dup} already exist · {bad} need fixing',impGo:'Import {n} ready rows',impSubmit:'Send them for review right away',impDone:'Imported {ok} of {n}',
 impFailed:'{n} rows were not imported',impReport:'Download the problem rows',impNone:'No rows found in the first sheet.',impTooMany:'The file has {n} rows — the limit is 500 per file.',
 impBadFile:'Could not read this file. Save it as .xlsx or .csv and try again.',row:'Row',issues:'Issues',impHelp:'Keep the header row as is. Required: brand, contact name, contact phone. Industry and city accept English, Arabic or the code.',
 impMissing:'Missing {f}',impUnknown:'Unknown {f}: {v}',impInFile:'Repeated in this file (row {r})'});
Object.assign(T.ar,{imp:'استيراد من Excel',impT:'استيراد العلامات من Excel أو CSV',impTpl:'تحميل القالب',impPick:'اختر ملف ‎.xlsx أو ‎.csv',impMax:'حتى ٥٠٠ صف في الملف.',
 impParsing:'جاري قراءة الملف…',impChecking:'جاري فحص {a} من {b}…',impReady:'جاهز',impErr:'يحتاج تصحيح',impDup:'موجود بالفعل',impRows:'{n} صف',
 impSummary:'{ok} جاهز · {dup} موجود بالفعل · {bad} يحتاج تصحيح',impGo:'استيراد {n} صف جاهز',impSubmit:'إرسالها للمراجعة مباشرة',impDone:'تم استيراد {ok} من {n}',
 impFailed:'{n} صف لم يُستورد',impReport:'تحميل الصفوف التي بها مشاكل',impNone:'لا توجد صفوف في الورقة الأولى.',impTooMany:'الملف به {n} صف — الحد الأقصى ٥٠٠ صف.',
 impBadFile:'تعذّرت قراءة الملف. احفظه بصيغة ‎.xlsx أو ‎.csv وحاول مرة أخرى.',row:'الصف',issues:'المشاكل',impHelp:'اترك صف العناوين كما هو. المطلوب: اسم العلامة واسم المسؤول ورقمه. النشاط والمدينة تُقبل بالعربي أو الإنجليزي أو الكود.',
 impMissing:'ناقص {f}',impUnknown:'{f} غير معروف: {v}',impInFile:'مكرر داخل الملف (الصف {r})'});

const IMP_COLS=['brand_name','brand_name_ar','industry','sub_industry','city','district','maps_url','instagram','tiktok','snapchat','x','website','cr_number','vat_number','source',
 'contact_name','contact_role','decision_maker','contact_phone','contact_phone2','contact_email','contact2_name','contact2_role','contact2_phone','notes'];
let XLSXP=null;
const loadXlsx=()=>XLSXP||(XLSXP=new Promise((ok,no)=>{if(window.XLSX)return ok(window.XLSX);const s=document.createElement('script');s.src='/assets/xlsx.mini.min.js';s.onload=()=>ok(window.XLSX);s.onerror=()=>{XLSXP=null;no(new Error('xlsx'))};document.head.appendChild(s)}));
const norm=s=>String(s??'').trim();
const keyOf=(list,v,names)=>{v=norm(v).toLowerCase();if(!v)return '';const hit=list.find(x=>[x.code,...names(x)].some(n=>String(n||'').toLowerCase()===v));return hit?hit.code:null};
const IND=()=>Object.entries(t('I')).map(([code])=>({code,en:T.en.I[code],ar:T.ar.I[code]}));
const yes=v=>/^(y|yes|true|1|نعم|اه|أيوه|ايوه|✓)$/i.test(norm(v));

async function impTemplate(){const X=await loadXlsx();const ex={brand_name:'Shawarma House',brand_name_ar:'بيت الشاورما',industry:'food',sub_industry:'shawarma',city:'Riyadh',district:'Olaya',
  maps_url:'https://maps.app.goo.gl/xxxx',instagram:'@shawarmahouse',tiktok:'',snapchat:'',x:'',website:'shawarmahouse.sa',cr_number:'1010123456',vat_number:'',source:'google_maps',
  contact_name:'Fahad Al Otaibi',contact_role:'owner',decision_maker:'yes',contact_phone:'0551234567',contact_phone2:'',contact_email:'fahad@shawarmahouse.sa',contact2_name:'',contact2_role:'',contact2_phone:'',notes:''};
 const ws=X.utils.json_to_sheet([ex],{header:IMP_COLS});const wb=X.utils.book_new();X.utils.book_append_sheet(wb,ws,'Brands');
 const ref=[['industry','code / English / عربي'],...IND().map(i=>[i.code,i.en+' / '+i.ar]),[],['city'],...LK.cities.map(c=>[c.code,c.name_en+' / '+c.name_ar]),[],['sub_industry'],...LK.subs.map(s=>[s.code,s.industry+' · '+s.name_en+' / '+s.name_ar]),
  [],['contact_role'],...['owner','general_manager','marketing_manager','branch_manager','operations','finance','agency','other'].map(r=>[r,T.en['cr_'+r]+' / '+T.ar['cr_'+r]]),[],['source'],...['google_maps','instagram','tiktok','snapchat','x','website','referral','event','inbound','cold_list','sales_own','other'].map(s=>[s,T.en['src_'+s]+' / '+T.ar['src_'+s]])];
 X.utils.book_append_sheet(wb,X.utils.aoa_to_sheet(ref),'Lists');X.writeFile(wb,'brands-import-template.xlsx')}

/* row → save_brand payload + local problems */
function impRow(r){const p=[],g=k=>norm(r[k]);
 const ind=keyOf(IND(),g('industry')||'other',i=>[i.en,i.ar]);if(ind===null)p.push(t('impUnknown',{f:t('f_industry'),v:g('industry')}));
 const sub=g('sub_industry')?keyOf(LK.subs.filter(s=>s.industry===(ind||'other')),g('sub_industry'),s=>[s.name_en,s.name_ar]):'';if(sub===null)p.push(t('impUnknown',{f:t('f_sub'),v:g('sub_industry')}));
 const city=g('city')?keyOf(LK.cities,g('city'),c=>[c.name_en,c.name_ar]):'';if(city===null)p.push(t('impUnknown',{f:t('f_city2').replace(' *',''),v:g('city')}));
 const src=g('source')?(['google_maps','instagram','tiktok','snapchat','x','website','referral','event','inbound','cold_list','sales_own','other'].includes(g('source').toLowerCase())?g('source').toLowerCase():null):'';
 if(src===null)p.push(t('impUnknown',{f:t('f_source'),v:g('source')}));
 const roleOf=v=>{v=norm(v).toLowerCase();if(!v)return 'other';const ok=['owner','general_manager','marketing_manager','branch_manager','operations','finance','agency','other'];
  return ok.find(o=>o===v||T.en['cr_'+o].toLowerCase()===v||T.ar['cr_'+o]===v)||null};
 if(!g('brand_name'))p.push(t('impMissing',{f:t('f_brand').replace(' *','')}));
 if(!g('contact_name'))p.push(t('impMissing',{f:t('f_cname').replace(' *','')}));
 if(!g('contact_phone'))p.push(t('impMissing',{f:t('f_phone2')}));
 const phones=(...ks)=>ks.map(k=>g(k)).filter(Boolean).map((ph,i)=>({phone:ph,country:/^\+?20|^01[0125]\d{8}$/.test(ph.replace(/\s/g,''))?'EG':'SA',is_whatsapp:true,is_primary:i===0}));
 const contacts=[];
 if(g('contact_name')||g('contact_phone')){const ro=roleOf(g('contact_role'));if(ro===null)p.push(t('impUnknown',{f:t('f_crole'),v:g('contact_role')}));
  contacts.push({full_name:g('contact_name'),role:ro||'other',is_primary:true,is_decision_maker:g('decision_maker')?yes(g('decision_maker')):true,email:g('contact_email')||null,language:'ar',best_time:'any',whatsapp_consent:false,phones:phones('contact_phone','contact_phone2')})}
 if(g('contact2_name')||g('contact2_phone')){const ro=roleOf(g('contact2_role'));if(ro===null)p.push(t('impUnknown',{f:t('f_crole'),v:g('contact2_role')}));
  contacts.push({full_name:g('contact2_name'),role:ro||'other',is_primary:false,is_decision_maker:false,email:null,language:'ar',best_time:'any',whatsapp_consent:false,phones:phones('contact2_phone')})}
 const social={};['instagram','tiktok','snapchat','x'].forEach(k=>{if(g(k))social[k]=g(k)});
 const pay={brand_name:g('brand_name'),brand_name_ar:g('brand_name_ar')||null,industry:ind||'other',sub_industry:sub||null,city_code:city||null,source:src||null,
  cr_number:g('cr_number').replace(/\D/g,'')||null,vat_number:g('vat_number').replace(/\D/g,'')||null,website:g('website')||null,notes:g('notes')||null,social,
  branches:city?[{city_code:city,district:g('district')||null,maps_url:g('maps_url')||null,is_main:true}]:[],contacts};
 // same rules as the database, so problems show before anything is sent
 if(pay.cr_number&&!/^[1-7]\d{9}$/.test(pay.cr_number))p.push(t('e_cr'));
 if(pay.vat_number&&!/^3\d{13}3$/.test(pay.vat_number))p.push(t('e_vat'));
 if(pay.website&&!handleOk('website',normHandle('website',pay.website)))p.push(t('e_web'));
 if(g('maps_url')&&!/^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps)(\/|\?|$)/i.test(g('maps_url')))p.push(t('e_maps'));
 Object.entries(social).forEach(([k,v])=>{if(!handleOk(k,normHandle(k,v)))p.push(t('v_social',{p:SOC_L[k]}))});
 contacts.forEach(c=>{if(c.full_name&&c.full_name.length<2)p.push(t('e_name'));if(c.email&&!emailOk(c.email))p.push(t('v_email'));
  c.phones.forEach(ph=>{if(!phoneOk(normPhone(ph.phone,ph.country)))p.push(t('v_phone')+' ('+ph.phone+')')});if(!c.phones.length)p.push(t('e_phoneReq'))});
 return{pay,p}}

let IMP=null;
function openImport(){IMP={rows:[],busy:false};
 $('#ovl').innerHTML=`<div class="modal wide2" id="impM"><div class="row sp"><h2 style="font-size:20px">${t('impT')}</h2><button type="button" class="btn sm" data-act="close">${t('close')}</button></div>
  <p class="note mt2">${t('impHelp')} ${t('impMax')}</p>
  <div class="row mt"><button class="btn" data-act="imptpl">${ic('dl')}${t('impTpl')}</button><label class="btn pri">${ic('up')}${t('impPick')}<input type="file" id="impFile" accept=".xlsx,.xls,.csv" hidden></label></div>
  <div id="impBody" class="mt"></div></div>`;
 $('#ovl').classList.add('show')}
async function impRead(file){const body=$('#impBody');body.innerHTML=`<p class="note">${t('impParsing')}</p>`;
 let X,rows;try{X=await loadXlsx();const wb=X.read(await file.arrayBuffer(),{type:'array'});rows=X.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:'',raw:false})}
 catch(e){body.innerHTML=`<p class="aerr">${t('impBadFile')}</p>`;return}
 rows=rows.map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[String(k).trim().toLowerCase().replace(/\s+/g,'_'),v]))).filter(r=>Object.values(r).some(v=>norm(v)));
 if(!rows.length){body.innerHTML=`<p class="aerr">${t('impNone')}</p>`;return}
 if(rows.length>500){body.innerHTML=`<p class="aerr">${t('impTooMany',{n:num(rows.length)})}</p>`;return}
 IMP.rows=rows.map((r,i)=>({n:i+2,raw:r,...impRow(r),st:'',dups:[]}));
 // repeats inside the file (phones, CR, socials, website, maps pin)
 const seen={};IMP.rows.forEach(x=>{const keys=[...x.pay.contacts.flatMap(c=>c.phones.map(p=>'ph:'+normPhone(p.phone,p.country))),x.pay.cr_number&&'cr:'+x.pay.cr_number,
   x.pay.website&&'web:'+normHandle('website',x.pay.website),...Object.entries(x.pay.social).map(([k,v])=>k+':'+normHandle(k,v)),...x.pay.branches.filter(b=>b.maps_url).map(b=>'map:'+b.maps_url)].filter(Boolean);
  keys.forEach(k=>{if(seen[k])x.p.push(t('impInFile',{r:seen[k]}));else seen[k]=x.n})});
 // ask the database about duplicates, 4 rows at a time
 let done=0;const todo=IMP.rows.filter(x=>!x.p.length);
 const tick=()=>{body.innerHTML=`<p class="note">${t('impChecking',{a:num(done),b:num(todo.length)})}</p><div class="bar"><i style="width:${todo.length?done/todo.length*100:100}%"></i></div>`};tick();
 const work=async()=>{while(todo.length){const x=todo.shift();try{x.dups=((await rpc('brand_check',{p:x.pay}))||[]).filter(d=>d.hard)}catch(e){x.p.push(errText(e))}done++;tick()}};
 const total=todo.length;await Promise.all([work(),work(),work(),work()]);done=total;
 IMP.rows.forEach(x=>x.st=x.p.length?'bad':x.dups.length?'dup':'ok');drawImp()}
function drawImp(){const rows=IMP.rows,c=k=>rows.filter(x=>x.st===k).length,L=S.lang;
 const dupTxt=d=>d.mine?(d.brand?t('d_mine',{b:esc(d.brand)}):t('d_contact',{c:esc(d.contact||''),b:''})):t('d_other',{o:esc(d.owner||'—')});
 $('#impBody').innerHTML=`<div class="row sp"><b>${t('impSummary',{ok:num(c('ok')),dup:num(c('dup')),bad:num(c('bad'))})}</b>
  <span class="row">${rows.some(x=>x.st!=='ok')?`<button class="btn sm" data-act="imprep">${t('impReport')}</button>`:''}</span></div>
  <div class="card mt2" style="padding:6px 14px;max-height:46vh;overflow:auto"><table class="stack"><thead><tr><th>${t('row')}</th><th>${t('col_brand')}</th><th>${t('col_contact')}</th><th>${t('col_status2')}</th><th>${t('issues')}</th></tr></thead><tbody>
  ${rows.map(x=>`<tr><td class="n">${x.n}</td><td><b>${esc(x.pay.brand_name||'—')}</b><br><span class="note">${esc(t('I')[x.pay.industry]||'')}${x.pay.city_code?' · '+esc(cityN(x.pay.city_code)):''}</span></td>
   <td>${esc(x.pay.contacts[0]?.full_name||'—')}<br><span class="note" dir="ltr">${esc(x.pay.contacts[0]?.phones[0]?.phone||'')}</span></td>
   <td><span class="pill ${x.st==='ok'?'s-ds-approved':x.st==='dup'?'s-ds-submitted':x.st==='done'?'s-ds-approved':'s-ds-rejected'}">${x.st==='ok'?t('impReady'):x.st==='dup'?t('impDup'):x.st==='done'?'✓':t('impErr')}</span></td>
   <td class="note">${[...x.p.map(esc),...x.dups.map(dupTxt)].join('<br>')||'—'}</td></tr>`).join('')}</tbody></table></div>
  ${c('ok')?`<div class="row mt">${R('data_entry')||R('admin')?`<label class="ck"><input type="checkbox" id="impSub" checked> ${t('impSubmit')}</label>`:''}<button class="btn pri" data-act="impgo">${t('impGo',{n:num(c('ok'))})}</button></div><div id="impProg" class="mt2"></div>`:''}`}
async function impGo(btn){const todo=IMP.rows.filter(x=>x.st==='ok'),sub=!!$('#impSub')?.checked,total=todo.length;let ok=0,done=0;
 const prog=()=>{const el=$('#impProg');if(el)el.innerHTML=`<div class="bar"><i style="width:${done/total*100}%"></i></div><p class="note">${t('impChecking',{a:num(done),b:num(total)})}</p>`};prog();
 const work=async()=>{while(todo.length){const x=todo.shift();try{await rpc('save_brand',{p:{...x.pay,submit:sub}});x.st='done';ok++}
  catch(e){x.st=e.code==='23505'?'dup':'bad';if(e.code==='23505')x.dups=dupList(e);else if(e.message==='not_ready'){let m=[];try{m=JSON.parse(e.details||'[]')}catch(z){}x.p.push(t('notReady')+' '+m.map(k=>t('miss_'+k)).join(' · '))}else x.p.push(bfErrText(e.message)||errText(e))}
  done++;prog()}};
 await Promise.all([work(),work(),work()]);drawImp();toast(t('impDone',{ok:num(ok),n:num(total)}));if(S.view==='clients')loadClientsPage(true);loadQueue()}
async function impReport(){const X=await loadXlsx();const bad=IMP.rows.filter(x=>x.st!=='ok'&&x.st!=='done');
 const rows=bad.map(x=>({row:x.n,issues:[...x.p,...x.dups.map(d=>d.mine?(d.brand||d.contact||'duplicate'):'duplicate ('+(d.owner||'')+')')].join(' | '),...x.raw}));
 const wb=X.utils.book_new();X.utils.book_append_sheet(wb,X.utils.json_to_sheet(rows,{header:['row','issues',...IMP_COLS]}),'Fix');X.writeFile(wb,'brands-import-problems.xlsx')}

document.addEventListener('change',e=>{if(e.target.id==='impFile'&&e.target.files?.[0])impRead(e.target.files[0])});
document.addEventListener('click',e=>{const a=e.target.closest?.('[data-act]');if(!a)return;const k=a.dataset.act;
 if(k==='imp'){e.stopImmediatePropagation();openImport()}
 if(k==='imptpl')impTemplate().catch(()=>toast(t('impBadFile')));
 if(k==='imprep')impReport();
 if(k==='impgo')busy(a,()=>impGo(a))},true);
