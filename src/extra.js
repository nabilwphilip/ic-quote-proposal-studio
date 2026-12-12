/* ================= validation, duplicates, returning clients, profile ================= */
Object.assign(T.en,{nav_profile:'My profile',t_profile:'My profile',
 f_country:'Country',f_x:'X (Twitter)',
 v_brand:'Enter the brand name',v_contact:'Enter the contact name',v_phone:'Enter a valid phone number (e.g. 05x xxx xxxx or +966 5x xxx xxxx)',
 v_email:'Enter a valid email (name@company.com)',v_social:'This {p} account is not valid',v_long:'One of the fields is too long',
 d_mine:'Already registered: {b}',d_other:'Already registered with {o}. Ask them or your admin to transfer the client.',d_brand:'A similar brand already exists{b}',
 d_open:'Open client',d_newq:'New quotation for them',d_block:'Fix the highlighted fields — duplicates are not allowed.',d_fix:'Fix the highlighted fields first.',cConflict:'Someone else changed this client. Close and open it again.',
 checking:'Checking…',offline:'No connection — nothing was saved. Check the internet and try again.',
 field_phone:'phone number',field_email:'email',
 visits:'Visits',visitN:'Visit {n}',newVisit:'New visit · quotation',propForVisit:'Proposal for this visit',noVisits:'No quotations yet — start the first visit.',otherProps:'Other proposals',
 returning:'Returning client',visitsCount:'{n} visits',
 prof_info:'Personal information',prof_name:'Full name *',prof_nameAr:'Name (Arabic)',prof_title:'Job title',prof_titleAr:'Job title (Arabic)',prof_phone:'Mobile',
 prof_role:'Role',prof_since:'Member since',prof_save:'Save profile',prof_saved:'Profile updated',prof_dupPhone:'This mobile number is already used by another team member',
 prof_pw:'Change password',prof_pw1:'New password',prof_pw2:'Confirm new password',prof_pwRule:'8+ characters with letters and numbers',prof_pwMismatch:'The two passwords do not match',prof_pwWeak:'Use 8+ characters with at least one letter and one number',
 prof_stats:'My numbers',prof_emailNote:'Email is your sign-in and can only be changed by an admin.',
 st_clients:'Clients',st_quotes:'Quotations',st_props:'Proposals',st_won:'Won value',cSaved:'Client updated'});
Object.assign(T.ar,{nav_profile:'ملفي الشخصي',t_profile:'ملفي الشخصي',
 f_country:'الدولة',f_x:'X (تويتر)',
 v_brand:'أدخل اسم العلامة التجارية',v_contact:'أدخل اسم المسؤول',v_phone:'أدخل رقم جوال صحيح (مثال 05x xxx xxxx أو ‎+966 5x xxx xxxx)',
 v_email:'أدخل بريدًا إلكترونيًا صحيحًا (name@company.com)',v_social:'حساب {p} غير صحيح',v_long:'أحد الحقول أطول من المسموح',
 d_mine:'مسجّل بالفعل: {b}',d_other:'مسجّل بالفعل لدى {o}. تواصل معه أو مع الأدمن لنقل العميل.',d_brand:'توجد علامة تجارية مشابهة{b}',
 d_open:'فتح العميل',d_newq:'عرض سعر جديد له',d_block:'صحّح الحقول المحددة — لا يُسمح بالتكرار.',d_fix:'صحّح الحقول المحددة أولاً.',cConflict:'قام شخص آخر بتعديل هذا العميل. أغلقه وافتحه مرة أخرى.',
 checking:'جاري التحقق…',offline:'لا يوجد اتصال — لم يتم حفظ أي شيء. تأكد من الإنترنت وحاول مرة أخرى.',
 field_phone:'رقم الجوال',field_email:'البريد',
 visits:'الزيارات',visitN:'الزيارة {n}',newVisit:'زيارة جديدة · عرض سعر',propForVisit:'عرض فني لهذه الزيارة',noVisits:'لا توجد عروض أسعار بعد — ابدأ أول زيارة.',otherProps:'عروض فنية أخرى',
 returning:'عميل عائد',visitsCount:'{n} زيارات',
 prof_info:'البيانات الشخصية',prof_name:'الاسم الكامل *',prof_nameAr:'الاسم (عربي)',prof_title:'المسمى الوظيفي',prof_titleAr:'المسمى الوظيفي (عربي)',prof_phone:'الجوال',
 prof_role:'الصلاحية',prof_since:'عضو منذ',prof_save:'حفظ الملف',prof_saved:'تم تحديث الملف الشخصي',prof_dupPhone:'رقم الجوال مستخدم بالفعل لعضو آخر في الفريق',
 prof_pw:'تغيير كلمة المرور',prof_pw1:'كلمة المرور الجديدة',prof_pw2:'تأكيد كلمة المرور',prof_pwRule:'8 أحرف أو أكثر تحتوي على حروف وأرقام',prof_pwMismatch:'كلمتا المرور غير متطابقتين',prof_pwWeak:'استخدم 8 أحرف أو أكثر تحتوي على حرف ورقم على الأقل',
 prof_stats:'أرقامي',prof_emailNote:'البريد هو اسم الدخول ولا يغيّره إلا الأدمن.',
 st_clients:'العملاء',st_quotes:'عروض الأسعار',st_props:'العروض الفنية',st_won:'قيمة المكسوب',cSaved:'تم تحديث بيانات العميل'});

const COUNTRIES=[['SA','Saudi Arabia','السعودية'],['EG','Egypt','مصر'],['AE','UAE','الإمارات'],['KW','Kuwait','الكويت'],['QA','Qatar','قطر'],['BH','Bahrain','البحرين'],['OM','Oman','عُمان'],['JO','Jordan','الأردن']];
const SOC=['instagram','tiktok','snapchat','x','website'];
const SOC_L={instagram:'Instagram',tiktok:'TikTok',snapchat:'Snapchat',x:'X',website:'Website'};

/* --- mirrors of the database rules (instant feedback; the database stays the final judge) --- */
function normPhone(p,cc){let d=String(p||'').replace(/\D/g,'');if(!d)return'';if(d.startsWith('00'))d=d.slice(2);cc=cc||'SA';
 if((cc==='SA'||cc==='AUTO')&&/^05\d{8}$/.test(d))return'966'+d.slice(1);
 if(cc==='SA'&&/^5\d{8}$/.test(d))return'966'+d;
 if(cc==='SA'&&/^01[1-9]\d{7}$/.test(d))return'966'+d.slice(1);
 if(cc==='SA'&&/^(800|9200)\d{5,7}$/.test(d))return'966'+d;
 if((cc==='EG'||cc==='AUTO')&&/^01[0125]\d{8}$/.test(d))return'20'+d.slice(1);
 if(cc==='EG'&&/^1[0125]\d{8}$/.test(d))return'20'+d;
 if(cc==='EG'&&/^0[2-9]\d{7,8}$/.test(d))return'20'+d.slice(1);
 if(cc==='AE'&&/^05\d{8}$/.test(d))return'971'+d.slice(1);
 if(cc==='AE'&&/^0[2-9]\d{7}$/.test(d))return'971'+d.slice(1);
 if(/^9660\d{9}$/.test(d))return'966'+d.slice(4);
 if(/^200\d{9,10}$/.test(d))return'20'+d.slice(3);
 if(/^9710\d{8,9}$/.test(d))return'971'+d.slice(4);
 return d}
const phoneOk=n=>/^[1-9]\d{7,14}$/.test(n)&&(!/^966/.test(n)||/^966(5\d{8}|1[1-9]\d{7}|800\d{7}|9200\d{5})$/.test(n))&&(!/^20/.test(n)||/^20(1[0125]\d{8}|[2-9]\d{7,8})$/.test(n))&&(!/^971/.test(n)||/^971(5\d{8}|[2-9]\d{7}|800\d{2,9})$/.test(n));
const emailOk=e=>/^[A-Za-z0-9._%+'-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,24}$/.test(e)&&e.length<=254&&!/\.\./.test(e);
function normHandle(pl,h){let s=String(h||'').trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^(www\.|m\.|mobile\.|vm\.)/,'').replace(/[?#].*$/,'');
 if(pl==='website')return s.split('/')[0].replace(/:\d+$/,'');
 s=s.replace(/^(instagram\.com|instagr\.am|tiktok\.com|snapchat\.com|x\.com|twitter\.com|youtube\.com|youtu\.be)\//,'').replace(/^(add|@|c|user|channel)\//,'').replace(/^@/,'');return s.split('/')[0]}
const handleOk=(pl,n)=>!!n&&({instagram:/^[a-z0-9._]{1,30}$/.test(n)&&!/^\.|\.$|\.\./.test(n),tiktok:/^[a-z0-9._]{2,24}$/.test(n)&&!/\.$/.test(n),snapchat:/^[a-z][a-z0-9._-]{2,14}$/.test(n),x:/^[a-z0-9_]{1,15}$/.test(n),
 website:/^([a-z0-9\u00a1-\uffff]([a-z0-9\u00a1-\uffff-]*[a-z0-9\u00a1-\uffff])?\.)+[a-z\u00a1-\uffff]{2,24}$/.test(n)}[pl]??n.length<=200);

/* --- one place that turns any error into a clear sentence --- */
function errText(e){
 if(e instanceof TypeError||/Failed to fetch|NetworkError|Load failed/i.test(e?.message||''))return t('offline');
 if(e?.code==='23505'){const d=dupList(e);if(d.length)return d.map(x=>dupMsg(x)).join(' · ');return /profiles_org_phone/.test(e?.message||'')?t('prof_dupPhone'):t('dupPhone')}
 if(e?.code==='40001')return t('conflict');
 if(e?.code==='22023')return valMsg(e.message);
 return t('err',{m:e?.message||e})}
const dupList=e=>{try{const d=JSON.parse(e?.details||'[]');return Array.isArray(d)?d:[]}catch(x){return[]}};
const valMsg=m=>{m=String(m||'');if(m==='brand_required')return t('v_brand');if(m==='contact_required')return t('v_contact');if(m==='invalid_phone')return t('v_phone');if(m==='invalid_email')return t('v_email');
 if(m.startsWith('invalid_social:'))return t('v_social',{p:SOC_L[m.split(':')[1]]||m.split(':')[1]});if(m==='too_long')return t('v_long');if(m==='name_required')return t('v_contact');return m};
const fieldOf=m=>{m=String(m||'');return m==='brand_required'?'brand':m==='contact_required'?'contact':m==='invalid_phone'?'phone':m==='invalid_email'?'email':m.startsWith('invalid_social:')?m.split(':')[1]:null};
function dupMsg(d,withActions){
 if(d.field==='brand')return t('d_brand',{b:d.mine&&d.brand?': '+esc(d.brand):(d.owner?' · '+esc(d.owner):'')});
 const txt=d.mine?t('d_mine',{b:esc(d.brand||'')}):t('d_other',{o:esc(d.owner||'—')});
 return withActions&&d.mine&&d.id?`${txt} <button type="button" class="lnk" data-act="client" data-id="${esc(d.id)}">${t('d_open')}</button> <button type="button" class="lnk" data-act="newq" data-c="${esc(d.id)}">${t('d_newq')}</button>`:txt}

/* --- client form with live checks --- */
function clientForm(c){const e=c||{soc:{},country:'SA'},v=k=>esc(e[k]||''),L=S.lang;
 const fe=k=>`<small class="fe" data-fe="${k}" aria-live="polite"></small>`;
 $('#ovl').innerHTML=`<form class="modal" id="cf" data-id="${e.id||''}" data-upd="${esc(e.updatedAt||'')}" novalidate><div class="row sp"><h2 style="font-size:20px">${c?t('editClient'):t('addc')}</h2><button type="button" class="btn sm" data-act="close">${t('cancel')}</button></div>
 <div class="fg mt"><label class="f">${t('f_brand')}<input name="brand" required maxlength="200" autocomplete="organization" value="${v('brand')}">${fe('brand')}</label><label class="f">${t('f_brandAr')}<input name="brandAr" dir="rtl" maxlength="200" value="${v('brandAr')}"></label>
 <label class="f">${t('f_contact')}<input name="contact" required maxlength="200" autocomplete="name" value="${v('contact')}">${fe('contact')}</label><label class="f">${t('f_contact').replace(' *','')} (ع)<input name="contactAr" dir="rtl" maxlength="200" value="${v('contactAr')}"></label>
 <label class="f">${t('f_country')}<select name="country">${COUNTRIES.map(([k,en,ar])=>`<option value="${k}" ${(e.country||'SA')===k?'selected':''}>${L==='ar'?ar:en}</option>`).join('')}</select></label>
 <label class="f">${t('f_phone')}<input name="phone" required placeholder="05x xxx xxxx" inputmode="tel" autocomplete="tel" dir="ltr" maxlength="30" value="${v('phone')}">${fe('phone')}</label>
 <label class="f">${t('f_email')}<input name="email" type="email" dir="ltr" maxlength="254" autocomplete="email" value="${v('email')}">${fe('email')}</label>
 <label class="f">${t('f_industry')}<select name="industry">${Object.entries(t('I')).map(([k,x])=>`<option value="${k}" ${e.industry===k?'selected':''}>${x}</option>`).join('')}</select></label><label class="f">${t('f_city')}<input name="city" placeholder="Riyadh" maxlength="100" value="${v('city')}"></label>
 <label class="f">${t('f_area')}<input name="area" maxlength="100" value="${v('area')}"></label><label class="f">${t('f_area')} (ع)<input name="areaAr" dir="rtl" maxlength="100" value="${v('areaAr')}"></label>
 ${isAdmin()&&!c?`<label class="f">${t('f_owner')}<select name="owner">${users.filter(u=>u.active).map(u=>`<option value="${u.id}" ${u.id===me().id?'selected':''}>${esc(uname(u.id))}</option>`).join('')}</select></label>`:''}</div>
 <div class="sec-t">${t('socialH')}</div><div class="fg">${SOC.map(k=>`<label class="f">${k==='x'?t('f_x'):SOC_L[k]}<input name="${k}" dir="ltr" maxlength="200" value="${esc(e.soc?.[k]||'')}" placeholder="${k==='website'?'brand.sa':'@brandname or link'}">${fe(k)}</label>`).join('')}</div>
 <p class="aerr" id="cferr" role="alert"></p><div class="row mt"><button class="btn pri" type="submit">${c?t('saveChanges'):t('saveClient')}</button><span class="note" id="cfchk"></span></div></form>`;
 $('#ovl').classList.add('show');$('#cf input').focus()}

const cfData=F=>{const f=Object.fromEntries(new FormData(F)),soc={};SOC.forEach(k=>{const x=String(f[k]||'').trim();if(x)soc[k]=x});
 return{id:F.dataset.id||null,updated_at:F.dataset.upd||null,brand_name:String(f.brand||'').trim(),brand_name_ar:String(f.brandAr||'').trim()||null,contact_name:String(f.contact||'').trim(),contact_name_ar:String(f.contactAr||'').trim()||null,
  phone:String(f.phone||'').trim(),country:f.country||'SA',email:String(f.email||'').trim().toLowerCase()||null,industry:f.industry,city:String(f.city||'').trim()||null,district:String(f.area||'').trim()||null,district_ar:String(f.areaAr||'').trim()||null,
  owner_id:f.owner||null,social:soc}};
const setFe=(F,k,html,bad)=>{const el=F.querySelector(`[data-fe="${k}"]`);if(!el)return;el.innerHTML=html||'';el.classList.toggle('bad',!!bad);const inp=F.querySelector(`[name="${k}"]`)||F.querySelector(`[data-bf="${k}"]`)||F.querySelector(`[data-bf="${k}.phone"]`)||F.querySelector(`[data-bf="social.${k}"]`);if(inp)inp.setAttribute('aria-invalid',bad?'true':'false')};
/* format errors only for fields that have something typed (or all of them on submit) */
function cfLocal(F,p,all){let ok=true;const chk=(k,bad,msg,filled)=>{if(bad&&(all||filled)){setFe(F,k,msg,true);ok=false}else if(!bad)setFe(F,k,'',false)};
 chk('brand',!p.brand_name,t('v_brand'),false);chk('contact',!p.contact_name,t('v_contact'),false);
 chk('phone',!phoneOk(normPhone(p.phone,p.country)),t('v_phone'),!!p.phone);
 chk('email',!!p.email&&!emailOk(p.email),t('v_email'),!!p.email);
 SOC.forEach(k=>chk(k,!!p.social[k]&&!handleOk(k,normHandle(k,p.social[k])),t('v_social',{p:SOC_L[k]}),!!p.social[k]));
 return ok}
let cfTimer=null,cfSeq=0;
async function cfCheck(F){const p=cfData(F),seq=++cfSeq;if(!cfLocal(F,p,false))return;
 const q={id:p.id,phone:phoneOk(normPhone(p.phone,p.country))?p.phone:null,country:p.country,email:p.email&&emailOk(p.email)?p.email:null,brand:p.brand_name,social:p.social};
 if(!q.phone&&!q.email&&!Object.keys(q.social).length&&p.brand_name.length<3)return;
 const chk=$('#cfchk');if(chk)chk.textContent=t('checking');
 try{const d=await rpc('client_check',{p:q});if(seq!==cfSeq||!F.isConnected)return;showDups(F,d||[])}catch(e){}finally{if(chk&&seq===cfSeq)chk.textContent=''}}
function showDups(F,d){const by={};d.forEach(x=>{by[x.field]=x});
 ['phone','email',...SOC].forEach(k=>{if(by[k])setFe(F,k,dupMsg(by[k],true),true);else{const el=F.querySelector(`[data-fe="${k}"]`);if(el?.classList.contains('bad')&&el.dataset.dup)setFe(F,k,'',false)}
  const el=F.querySelector(`[data-fe="${k}"]`);if(el)el.dataset.dup=by[k]?'1':''});
 const b=F.querySelector('[data-fe="brand"]');if(b){if(by.brand){b.innerHTML=dupMsg(by.brand,true);b.classList.remove('bad');b.classList.add('warn')}else if(b.classList.contains('warn')){b.innerHTML='';b.classList.remove('warn')}}}
document.addEventListener('input',e=>{const F=e.target.closest?.('#cf');if(!F)return;clearTimeout(cfTimer);cfTimer=setTimeout(()=>cfCheck(F),450)});
document.addEventListener('change',e=>{const F=e.target.closest?.('#cf');if(F&&e.target.name==='country'){clearTimeout(cfTimer);cfCheck(F)}});

async function submitClient(F,showErr){const p=cfData(F);showErr('');
 if(!cfLocal(F,p,true)){showErr(t('d_fix'));F.querySelector('[aria-invalid=true]')?.focus();return}
 try{const r=await rpc('save_client',{p});
  const fresh=await api(`clients?select=${CLIENT_SEL}&id=eq.${qv(r.id)}`);putClient(mapClient(fresh[0]));
  closeO();toast(p.id?t('cSaved'):t('cAdded'));loadDash().then(()=>{if(S.view==='dashboard')render()}).catch(()=>{});if(S.view==='clients')loadClientsPage(true);
 }catch(err){
  if(err.code==='23505'){const d=dupList(err);if(d.length){showDups(F,d);showErr(t('d_block'));return}}
  if(err.code==='22023'){const k=fieldOf(err.message);if(k){setFe(F,k,valMsg(err.message),true);F.querySelector(`[name="${k}"]`)?.focus()}}
  showErr(err.code==='40001'?t('cConflict'):errText(err))}}

/* --- client drawer: every visit gets its own quotation and proposal --- */
async function openClient(id){const L=S.lang;let c=CMAP[id];if(!c)c=await ensureClient(id);if(!c)return;
 $('#ovl').innerHTML=`<div class="drawer" data-cid="${c.id}"><div class="row sp"><h2 style="font-size:22px">${esc(brandL(c,L))}</h2><button class="btn sm" data-act="close">${t('close')}</button></div>
 <div class="mt2">${pill(c.status,'St')} <span class="note" id="vcount"></span> <span class="note">· ${t('I')[c.industry]||''} · ${t('added')} ${dstr(c.created||TODAY,L)}</span></div>
 <dl class="dl mt"><dt>${t('contact')}</dt><dd>${esc(contactL(c,L))}</dd><dt>${t('col_phone')}</dt><dd dir="ltr" style="text-align:start"><a href="tel:+${esc(normPhone(c.phone,c.country))}">${esc(c.phone)}</a></dd><dt>${t('col_email')}</dt><dd>${c.email?`<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>`:'—'}</dd><dt>${t('location')}</dt><dd>${esc(cityL(c.city,L))}${c.area?(L==='ar'?'، ':', ')+esc(areaL(c,L)):''}</dd><dt>${t('col_social')}</dt><dd>${socLinks(c.soc)}</dd><dt>${t('col_owner')}</dt><dd>${esc(uname(c.owner))}</dd></dl>
 <label class="f mt">${t('stage')}<select data-cs="${c.id}">${CST.map(s=>`<option value="${s}" ${s===c.status?'selected':''}>${t('St')[s]}</option>`).join('')}</select></label>
 ${isAdmin()?`<label class="f mt2">${t('assigned')}<select data-co="${c.id}">${users.filter(u=>u.active).map(u=>`<option value="${u.id}" ${u.id===c.owner?'selected':''}>${esc(uname(u.id))}</option>`).join('')}</select></label>`:''}
 <div class="row mt"><button class="btn pri" data-act="newq" data-c="${c.id}">${t('newVisit')}</button><button class="btn" data-act="editc" data-id="${c.id}">${t('editClient')}</button>${isAdmin()?`<button class="btn" data-act="delc" data-id="${c.id}">${t('delClient')}</button>`:''}</div>
 <div class="sec-t">${t('visits')}</div><div id="visits"><p class="note">${t('checking')}</p></div></div>`;
 $('#ovl').classList.add('show');
 try{const [qs,ps]=await Promise.all([api(`quotations?select=${QUOTE_LIST}&client_id=eq.${qv(id)}&deleted_at=is.null&order=issued_on.asc,created_at.asc&limit=200`),api(`proposals?select=${PROP_LIST}&client_id=eq.${qv(id)}&deleted_at=is.null&order=created_at.asc&limit=200`)]);
  const box=$('#visits');if(!box||$('.drawer')?.dataset.cid!==id)return;
  const Q=(qs||[]).map(mapQuote),P=(ps||[]).map(mapProp);Q.forEach(q=>{if(!QC[q.id])QC[q.id]=q});
  $('#vcount').textContent=Q.length>1?'· '+t('returning')+' · '+t('visitsCount',{n:Q.length}):'';
  const prow=p=>`<div class="att"><div class="g"><b>${t('G')[p.goal]||p.goal}</b><small>${esc(p.no)}${p.file?' · '+t('upFile'):''}</small></div>${pill(p.status,'Qs')}<button class="btn sm" data-act="openp" data-id="${p.id}">${t('open')}</button></div>`;
  const used=new Set();
  const html=Q.slice().reverse().map((q,i)=>{const n=Q.length-i,mine=P.filter(p=>p.quote===q.id);mine.forEach(p=>used.add(p.id));
   return `<div class="visit"><div class="row sp"><b>${t('visitN',{n})}</b><span class="note">${dstr(q.date,L)}</span></div>
   <div class="att"><div class="g"><b>${esc(q.no)}</b><small>${money(q.total,L)}</small></div>${pill(q.status,'Qs')}<button class="btn sm" data-act="openq" data-id="${q.id}">${t('open')}</button></div>
   ${mine.map(prow).join('')||`<button class="btn sm mt2" data-act="newp" data-c="${c.id}" data-q="${q.id}">${t('propForVisit')}</button>`}</div>`}).join('');
  const rest=P.filter(p=>!used.has(p.id));
  box.innerHTML=(html||`<p class="note">${t('noVisits')}</p>`)+(rest.length?`<div class="sec-t">${t('otherProps')}</div>${rest.map(prow).join('')}`:'');
 }catch(e){const box=$('#visits');if(box)box.innerHTML=`<p class="aerr">${esc(errText(e))}</p>`}}

/* --- my profile --- */
V.profile=()=>{const u=me(),L=S.lang,k=S.dash?.kpis||{};
 const myQ=quotes.filter(q=>q.owner===u.id),myP=proposals.filter(p=>p.owner===u.id),myC=clients.filter(c=>c.owner===u.id);
 const won=myQ.filter(q=>q.status==='Accepted').reduce((a,q)=>a+(+qTotal(q)||0),0);
 return `<div class="pgrid">
 <div class="card"><div class="row" style="gap:16px;align-items:center"><span class="av lg">${esc(initials(u.name))}</span><div><h2 style="margin:0">${esc(uname(u.id))}</h2>
  <p class="note" style="margin:4px 0 0">${esc(L==='ar'?u.titleAr||u.title:u.title)}${u.title?' · ':''}${roleL(role())}</p><p class="note" style="margin:2px 0 0" dir="ltr">${esc(u.email)}</p></div></div>
  <div class="sec-t">${t('prof_stats')}</div><div class="kgrid">
   <div class="kp"><small>${t('st_clients')}</small><b>${num(myC.length)}</b></div><div class="kp"><small>${t('st_quotes')}</small><b>${num(myQ.length)}</b></div>
   <div class="kp"><small>${t('st_props')}</small><b>${num(myP.length)}</b></div><div class="kp"><small>${t('st_won')}</small><b>${money(won,L)}</b></div></div></div>
 <form class="card" id="profF" novalidate><h2>${t('prof_info')}</h2><div class="fg mt2">
  <label class="f">${t('prof_name')}<input name="full_name" required maxlength="120" autocomplete="name" value="${esc(u.name===u.email?'':u.name)}"><small class="fe" data-fe="full_name"></small></label>
  <label class="f">${t('prof_nameAr')}<input name="full_name_ar" dir="rtl" maxlength="120" value="${esc(u.nameAr===u.name?'':u.nameAr)}"></label>
  <label class="f">${t('prof_title')}<input name="job_title" maxlength="120" value="${esc(u.title)}"></label>
  <label class="f">${t('prof_titleAr')}<input name="job_title_ar" dir="rtl" maxlength="120" value="${esc(u.titleAr===u.title?'':u.titleAr)}"></label>
  <label class="f">${t('prof_phone')}<input name="phone" inputmode="tel" dir="ltr" maxlength="30" autocomplete="tel" placeholder="05x xxx xxxx" value="${esc(u.phone)}"><small class="fe" data-fe="phone"></small></label>
  <label class="f">${t('email')}<input value="${esc(u.email)}" dir="ltr" disabled><small class="note">${t('prof_emailNote')}</small></label>
  <label class="f">${t('prof_role')}<input value="${roleL(role())}" disabled></label>
  ${u.created?`<label class="f">${t('prof_since')}<input value="${dstr(u.created,L)}" disabled></label>`:''}</div>
  <p class="aerr" role="alert"></p><div class="row mt"><button class="btn pri" type="submit">${t('prof_save')}</button></div></form>
 <form class="card" id="myPwF" novalidate><h2>${t('prof_pw')}</h2><p class="note">${t('prof_pwRule')}</p><div class="fg mt2">
  <label class="f">${t('prof_pw1')}<input type="password" name="pw1" minlength="8" autocomplete="new-password" required></label>
  <label class="f">${t('prof_pw2')}<input type="password" name="pw2" minlength="8" autocomplete="new-password" required></label></div>
  <p class="aerr" role="alert"></p><div class="row mt"><button class="btn" type="submit">${t('prof_pw')}</button></div></form></div>`};

async function submitProfile(F,showErr){const f=Object.fromEntries(new FormData(F)),u=me();showErr('');
 const body={full_name:String(f.full_name||'').trim(),full_name_ar:String(f.full_name_ar||'').trim()||null,job_title:String(f.job_title||'').trim()||null,job_title_ar:String(f.job_title_ar||'').trim()||null,phone:String(f.phone||'').trim()||null};
 setFe(F,'full_name','',false);setFe(F,'phone','',false);
 if(!body.full_name){setFe(F,'full_name',t('v_contact'),true);return}
 if(body.phone&&body.phone!==u.phone&&!phoneOk(normPhone(body.phone,'AUTO'))){setFe(F,'phone',t('v_phone'),true);return}
 try{const r=await api(`profiles?id=eq.${qv(u.id)}&select=*`,{method:'PATCH',body,prefer:'return=representation'});
  if(r?.[0]){const m=mapUser(r[0]),i=users.findIndex(x=>x.id===u.id);if(i>=0)users[i]=m;else users.push(m);if(S.me&&S.me.id===u.id)Object.assign(S.me,r[0])}
  toast(t('prof_saved'));render()}
 catch(err){if(err.code==='23505'){setFe(F,'phone',t('prof_dupPhone'),true);return}if(err.code==='22023'&&err.message==='invalid_phone'){setFe(F,'phone',t('v_phone'),true);return}showErr(errText(err))}}
async function submitMyPw(F,showErr){const f=Object.fromEntries(new FormData(F));showErr('');const a=String(f.pw1||''),b=String(f.pw2||'');
 if(a.length<8||!/[A-Za-z\u0600-\u06FF]/.test(a)||!/\d/.test(a)){showErr(t('prof_pwWeak'));return}
 if(a!==b){showErr(t('prof_pwMismatch'));return}
 try{const tk=await token();await authFetch('/user',{method:'PUT',headers:{Authorization:'Bearer '+tk},body:JSON.stringify({password:a})});F.reset();toast(t('pwSaved'))}
 catch(err){showErr(errText(err))}}
