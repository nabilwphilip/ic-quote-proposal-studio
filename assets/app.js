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

/* ================= i18n: interface ================= */
const T={en:{
nav_dashboard:'Dashboard',nav_clients:'Clients',nav_quotes:'Quotations',nav_proposals:'Proposals',nav_templates:'Templates',nav_team:'Sales team',admin:'Admin',
t_dashboard:'Dashboard',t_clients:'Clients',t_quotes:'Quotations',t_quote:'Quotation builder',t_proposals:'Proposals',t_proposal:'AI proposal builder',t_templates:'Templates & rate card',t_team:'Sales team',
roleAdmin:'Admin',roleSales:'Sales',seesAll:'Sees all data',seesOwn:'Sees own clients only',sample:'Sample data for the MVP review.',
hello:'Good evening, {n}',helloSub:'Here is where your deals stand today.',
k_pipe:'Open pipeline',k_pipe_s:'{n} quotations awaiting reply',k_won:'Won value',k_won_s:'{n} accepted quotations',k_win:'Win rate',k_win_s:'of quotations with a decision',k_cl:'Active clients',k_cl_s:'{n} added this week',
newq:'New quotation',newp:'New AI proposal',addc:'Add client',
byStage:'Pipeline by stage',clientsW:'clients',attention:'Needs your attention',
att_exp:'{no} expires in {d} days',att_expd:'Follow up with {b} before it lapses',att_draft:'{no} is still a draft',att_draftd:'Finish and send it to {b}',att_lead:'{b} has no quotation yet',att_leadd:'New lead, prepare a quotation',att_pd:'Proposal for {b} not sent',att_pdd:'Review the AI draft and send it',allClear:'All clear. Nothing is waiting on you.',
monthly:'Quoted vs won',monthlyS:'SAR, last 5 months · sample',quoted:'Quoted',wonL:'Won',leader:'Sales team performance',latest:'Latest quotations',viewAll:'View all',
St:{All:'All',Lead:'Lead',Proposal:'Proposal sent',Negotiation:'Negotiation',Won:'Won',Lost:'Lost'},
Qs:{Draft:'Draft',Sent:'Sent',Accepted:'Accepted',Rejected:'Rejected'},
col_no:'Number',col_client:'Client',col_total:'Total',col_status:'Status',col_owner:'Sales rep',open:'Open',proposal:'Proposal',
col_brand:'Brand',col_phone:'Phone',col_email:'Email',col_social:'Social links',col_city:'City',col_stage:'Stage',
search:'Search brand, contact, phone or email',noMatch:'No clients match.',ownOnly:'You only see clients assigned to you.',none:'None',
allQuotes:'All quotations across the team.',yourQuotes:'Your quotations only.',noQuotes:'No quotations yet.',
f_client:'Client',f_lang:'Document language',f_tpl:'Template',f_items:'Line items',f_addrate:'+ Add from rate card',f_custom:'+ Custom line',f_disc:'Discount %',f_valid:'Valid for (days)',f_terms:'Payment terms',f_notes:'Notes to client',
save:'Save',markSent:'Mark as sent',pdf:'Download PDF',buildP:'Build proposal',edit:'Edit',preview:'Preview',desc:'Description',qty:'Qty',price:'Unit price',remove:'Remove line',pagesN:'{n} A4 pages',pageN:'1 A4 page',
tpl_exec:'Executive',tpl_grad:'Gradient',tpl_min:'Minimal',
brief:'Campaign brief',f_quote:'Linked quotation (sets the cost)',noneYet:'None yet',f_goal:'Campaign goal',f_start:'Start date',f_weeks:'Duration (weeks)',f_ainotes:'Notes for Claude (offers, tone, must-mention)',ainotesPh:'e.g. Opening offer: free drink with every wrap in week 1',
gen:'Write with Claude',regenAll:'Rewrite all with Claude',saveP:'Save proposal',
aiIdle:'Claude writes the 9 sections in a fixed order from the client file, the brief and the linked quotation. Costs and numbers are calculated by the system, never invented.',
aiReady:'Draft ready. Click any text on the pages to edit it.',aiWorking:'Claude is writing the proposal in {l}. This usually takes 20–60 seconds.',aiEngine:'Draft made by the built-in engine because Claude is not available in this view.',aiDeclined:'Claude access was not allowed, so the built-in engine wrote this draft.',aiErr:'Claude could not finish ({c}). The built-in engine wrote this draft instead.',
byClaude:'Written by Claude',byEngine:'Built-in draft',prompt:'What Claude receives (for audit)',regen:'Rewrite section',stop:'Stop',
G:{opening:'Opening / launch',awareness:'Brand awareness',sales:'Sales & bookings',seasonal:'Seasonal (Ramadan / Eid)'},
pList:'Every proposal follows the same 9-section structure. Claude drafts it from the client file, the brief and the linked quotation; the rep edits before sending.',
noProps:'No proposals yet. Start one from a quotation or with “New AI proposal”.',col_goal:'Goal',col_lang:'Language',col_quote:'Linked quotation',
tplNote:'Admins manage the quotation templates, the proposal structure and the rate card every rep prices from. Prices are placeholders until the real rate card is loaded.',
rateCard:'Rate card (SAR, excl. VAT)',structure:'Proposal structure (locked order)',quoteTpl:'Quotation template',
col_clients:'Clients',col_quotes:'Quotations',col_won:'Won',col_pipe:'Open pipeline',teamNote:'In the full build, admins invite reps by email (Supabase Auth) and can reassign clients.',
contact:'Contact',location:'Location',stage:'Stage',assigned:'Assigned rep (admin only)',added:'Added',close:'Close',cancel:'Cancel',quotesH:'Quotations',proposalsH:'Proposals',
f_brand:'Brand name *',f_brandAr:'Brand name in Arabic',f_contact:'Contact name *',f_phone:'Phone *',f_email:'Email',f_industry:'Industry',f_city:'City',f_area:'District / area',f_owner:'Assign to rep',socialH:'Brand social links (handles)',saveClient:'Save client',
I:{food:'Restaurants & cafés',clinic:'Clinics & medical',beauty:'Beauty & care',retail:'Retail',other:'Other'},
saved:'{no} saved',sent:'{no} marked as sent',statusU:'Status updated',reassigned:'Client reassigned',cAdded:'Client added',checkEmail:'Check the email address',viewing:'Now viewing as {n}',saveFirst:'Save the quotation first',
pdfMaking:'Preparing your PDF…',pdfDone:'PDF saved',pdfDeclined:'Download cancelled',pdfFail:'Could not create the PDF',pdfNA:'Downloads are not available in this view',propSaved:'Proposal saved',regenDone:'Section rewritten',briefChanged:'Brief changed. Rewrite to refresh the draft.',
langEn:'English',langAr:'Arabic',mvp:'MVP'
},ar:{
nav_dashboard:'لوحة التحكم',nav_clients:'العملاء',nav_quotes:'عروض الأسعار',nav_proposals:'العروض الفنية',nav_templates:'القوالب',nav_team:'فريق المبيعات',admin:'مدير',
t_dashboard:'لوحة التحكم',t_clients:'العملاء',t_quotes:'عروض الأسعار',t_quote:'إنشاء عرض سعر',t_proposals:'العروض الفنية',t_proposal:'إنشاء عرض فني بالذكاء الاصطناعي',t_templates:'القوالب وقائمة الأسعار',t_team:'فريق المبيعات',
roleAdmin:'مدير',roleSales:'مبيعات',seesAll:'يرى كل البيانات',seesOwn:'يرى عملاءه فقط',sample:'بيانات تجريبية لمراجعة النسخة الأولية.',
hello:'مساء الخير، {n}',helloSub:'هذا وضع صفقاتك اليوم.',
k_pipe:'الصفقات المفتوحة',k_pipe_s:'{n} عروض بانتظار الرد',k_won:'قيمة الصفقات المكسوبة',k_won_s:'{n} عروض مقبولة',k_win:'نسبة الفوز',k_win_s:'من العروض المحسومة',k_cl:'العملاء النشطون',k_cl_s:'{n} أضيفوا هذا الأسبوع',
newq:'عرض سعر جديد',newp:'عرض فني جديد',addc:'إضافة عميل',
byStage:'المسار حسب المرحلة',clientsW:'عملاء',attention:'يحتاج انتباهك',
att_exp:'{no} ينتهي خلال {d} أيام',att_expd:'تابع مع {b} قبل انتهاء الصلاحية',att_draft:'{no} ما زال مسودة',att_draftd:'أكمله وأرسله إلى {b}',att_lead:'{b} بدون عرض سعر',att_leadd:'عميل جديد، جهّز له عرض سعر',att_pd:'لم يُرسل العرض الفني بعد: {b}',att_pdd:'راجع مسودة الذكاء الاصطناعي وأرسلها',allClear:'لا يوجد ما ينتظرك الآن.',
monthly:'المعروض مقابل المكسوب',monthlyS:'ر.س، آخر 5 أشهر · بيانات تجريبية',quoted:'المعروض',wonL:'المكسوب',leader:'أداء فريق المبيعات',latest:'أحدث عروض الأسعار',viewAll:'عرض الكل',
St:{All:'الكل',Lead:'عميل محتمل',Proposal:'تم إرسال عرض',Negotiation:'تفاوض',Won:'تم الفوز',Lost:'خسارة'},
Qs:{Draft:'مسودة',Sent:'مُرسل',Accepted:'مقبول',Rejected:'مرفوض'},
col_no:'الرقم',col_client:'العميل',col_total:'الإجمالي',col_status:'الحالة',col_owner:'مندوب المبيعات',open:'فتح',proposal:'عرض فني',
col_brand:'العلامة التجارية',col_phone:'الجوال',col_email:'البريد الإلكتروني',col_social:'حسابات التواصل',col_city:'المدينة',col_stage:'المرحلة',
search:'ابحث بالعلامة أو الاسم أو الجوال أو البريد',noMatch:'لا يوجد عملاء مطابقون.',ownOnly:'تظهر لك العملاء المسندون إليك فقط.',none:'لا يوجد',
allQuotes:'كل عروض الأسعار لفريق المبيعات.',yourQuotes:'عروض الأسعار الخاصة بك فقط.',noQuotes:'لا توجد عروض أسعار بعد.',
f_client:'العميل',f_lang:'لغة المستند',f_tpl:'القالب',f_items:'البنود',f_addrate:'+ إضافة من قائمة الأسعار',f_custom:'+ بند مخصص',f_disc:'الخصم %',f_valid:'صالح لمدة (أيام)',f_terms:'شروط الدفع',f_notes:'ملاحظات للعميل',
save:'حفظ',markSent:'تحديد كمُرسل',pdf:'تحميل PDF',buildP:'إنشاء عرض فني',edit:'تعديل',preview:'معاينة',desc:'الوصف',qty:'الكمية',price:'سعر الوحدة',remove:'حذف البند',pagesN:'{n} صفحات A4',pageN:'صفحة A4 واحدة',
tpl_exec:'تنفيذي',tpl_grad:'متدرّج',tpl_min:'بسيط',
brief:'ملخص الحملة',f_quote:'عرض السعر المرتبط (يحدد التكلفة)',noneYet:'لا يوجد بعد',f_goal:'هدف الحملة',f_start:'تاريخ البدء',f_weeks:'المدة (أسابيع)',f_ainotes:'ملاحظات لـClaude (عروض، أسلوب، نقاط إلزامية)',ainotesPh:'مثال: عرض الافتتاح مشروب مجاني مع كل ساندويتش في الأسبوع الأول',
gen:'اكتب بواسطة Claude',regenAll:'إعادة الكتابة بواسطة Claude',saveP:'حفظ العرض',
aiIdle:'يكتب Claude الأقسام التسعة بترتيب ثابت من ملف العميل وملخص الحملة وعرض السعر المرتبط. التكاليف والأرقام يحسبها النظام ولا تُخترع.',
aiReady:'المسودة جاهزة. اضغط على أي نص في الصفحات لتعديله.',aiWorking:'Claude يكتب العرض باللغة {l}. يستغرق ذلك عادة من 20 إلى 60 ثانية.',aiEngine:'كُتبت المسودة بالمحرك المدمج لأن Claude غير متاح في هذا العرض.',aiDeclined:'لم يُسمح بالوصول إلى Claude، فكتب المحرك المدمج هذه المسودة.',aiErr:'تعذر على Claude الإكمال ({c})، فكتب المحرك المدمج هذه المسودة.',
byClaude:'كتبه Claude',byEngine:'مسودة المحرك المدمج',prompt:'ما يتم إرساله إلى Claude (للمراجعة)',regen:'إعادة كتابة القسم',stop:'إيقاف',
G:{opening:'افتتاح / إطلاق',awareness:'الوعي بالعلامة',sales:'المبيعات والحجوزات',seasonal:'موسمي (رمضان / العيد)'},
pList:'كل عرض فني يتبع نفس الهيكل المكوّن من 9 أقسام. يكتبه Claude من ملف العميل وملخص الحملة وعرض السعر المرتبط، ثم يراجعه المندوب قبل الإرسال.',
noProps:'لا توجد عروض فنية بعد. ابدأ من عرض سعر أو من «عرض فني جديد».',col_goal:'الهدف',col_lang:'اللغة',col_quote:'عرض السعر المرتبط',
tplNote:'يدير المدير قوالب عروض الأسعار وهيكل العرض الفني وقائمة الأسعار التي يسعّر منها المندوبون. الأسعار مؤقتة حتى تُضاف قائمة الأسعار الفعلية.',
rateCard:'قائمة الأسعار (ر.س، بدون الضريبة)',structure:'هيكل العرض الفني (ترتيب ثابت)',quoteTpl:'قالب عرض السعر',
col_clients:'العملاء',col_quotes:'عروض الأسعار',col_won:'المكسوبة',col_pipe:'الصفقات المفتوحة',teamNote:'في النسخة الكاملة يدعو المدير المندوبين بالبريد الإلكتروني ويمكنه نقل العملاء بينهم.',
contact:'جهة الاتصال',location:'الموقع',stage:'المرحلة',assigned:'المندوب المسؤول (للمدير فقط)',added:'أضيف في',close:'إغلاق',cancel:'إلغاء',quotesH:'عروض الأسعار',proposalsH:'العروض الفنية',
f_brand:'اسم العلامة *',f_brandAr:'اسم العلامة بالعربية',f_contact:'اسم جهة الاتصال *',f_phone:'الجوال *',f_email:'البريد الإلكتروني',f_industry:'القطاع',f_city:'المدينة',f_area:'الحي / المنطقة',f_owner:'إسناد إلى مندوب',socialH:'حسابات العلامة على التواصل',saveClient:'حفظ العميل',
I:{food:'مطاعم ومقاهي',clinic:'عيادات ومراكز طبية',beauty:'تجميل وعناية',retail:'تجزئة',other:'أخرى'},
saved:'تم حفظ {no}',sent:'تم تحديد {no} كمُرسل',statusU:'تم تحديث الحالة',reassigned:'تم نقل العميل',cAdded:'تمت إضافة العميل',checkEmail:'تحقق من البريد الإلكتروني',viewing:'تعرض الآن بصفة {n}',saveFirst:'احفظ عرض السعر أولاً',
pdfMaking:'جاري تجهيز ملف PDF…',pdfDone:'تم حفظ ملف PDF',pdfDeclined:'تم إلغاء التحميل',pdfFail:'تعذر إنشاء ملف PDF',pdfNA:'التحميل غير متاح في هذا العرض',propSaved:'تم حفظ العرض',regenDone:'تمت إعادة كتابة القسم',briefChanged:'تغيّر الملخص. أعد الكتابة لتحديث المسودة.',
langEn:'الإنجليزية',langAr:'العربية',mvp:'نسخة أولية'
}};
const t=(k,v)=>{let s=T[S.lang][k]??T.en[k]??k;if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s};

/* ================= i18n: documents ================= */
const D={en:{quotation:'QUOTATION',quotationT:'Quotation',quoteNo:'Quotation no.',date:'Date',validUntil:'Valid until',preparedBy:'Prepared by',preparedFor:'Prepared for',from:'From',
desc:'Description',qty:'Qty',unit:'Unit price',amount:'Amount',included:'Included',subtotal:'Subtotal',discount:'Discount',vat:'VAT 15%',total:'Total',totalInv:'Total investment',inclVat:'incl. 15% VAT',lines:'{n} line items · {i} influencers',
payTerms:'Payment terms',notes:'Notes',notesDef:'Every influencer visit is verified by a unique QR code and reported in IC CRM.',inclTitle:'Included in every campaign',inc:['Creators matched to your city and district','Every visit verified by a unique QR code','Content reviewed before publishing','Coverage tracked and reported in IC CRM'],
clientSig:'Client signature, stamp & date',icSig:'For Influence Craft',stamp:'Company stamp',agency:'Madain Al Karama Advertising Agency',cr:'CR 7052698193',loc:'Eastern Province, Saudi Arabia',page:'Page {a} of {b}',
eb:'Influencer campaign proposal',propNo:'Proposal no.',GN:{opening:'Opening campaign',awareness:'Awareness campaign',sales:'Sales campaign',seasonal:'Seasonal campaign'},
SEC:['Main cost & campaign objectives','SWOT analysis','Campaign goals','Campaign details','Influencer details','Expected results','Timeline','Investment','Next steps'],
inflW:'influencers',weeksW:'weeks',estViews:'est. views',objectives:'Campaign objectives',SW:{S:'Strengths',W:'Weaknesses',O:'Opportunities',T:'Threats'},
goal:'Goal',kpi:'KPI',target:'Target',concept:'Campaign concept',tier:'Tier',creators:'Creators',followers:'Followers',niche:'Niche',avgViews:'Avg views / video',TIER:{Nano:'Nano',Micro:'Micro',Macro:'Macro',Mega:'Mega'},FOL:{Nano:'Under 10K',Micro:'10K–100K',Macro:'100K–1M',Mega:'1M+'},
deliv:'Each creator: 1 branch visit, 1 video and stories',inflNote:'The named shortlist is shared through the IC CRM wishlist after approval; you choose creators without seeing their prices.',mix:'Creator mix',
R:['Estimated views','QR-verified visits','Videos published','Estimated engagements'],resNote:'Estimates use IC CRM averages per tier (last 10 TikTok posts, last 5 Snapchat and Instagram posts). They are planning figures, not guarantees; the final report shows delivered numbers.',
PH:['Kick-off & creator selection','Contracts & visit scheduling','Branch visits & publishing','Coverage collection','Final report'],wk:'Wk {n}',startEnd:'Start {a} · End {b}',
item:'Item',contactT:'Your contact',ready:'Ready to launch?',readyT:'Sign quotation {no} before {d} to lock your campaign dates.',calc:'Calculated',mini:'Proposal',miniQ:'Quotation',terms:'Payment terms'},
ar:{quotation:'عرض سعر',quotationT:'عرض سعر',quoteNo:'رقم العرض',date:'التاريخ',validUntil:'صالح حتى',preparedBy:'أعدّه',preparedFor:'مقدّم إلى',from:'من',
desc:'الوصف',qty:'الكمية',unit:'سعر الوحدة',amount:'المبلغ',included:'مشمول',subtotal:'المجموع الفرعي',discount:'الخصم',vat:'ضريبة القيمة المضافة 15%',total:'الإجمالي',totalInv:'إجمالي الاستثمار',inclVat:'شامل ضريبة القيمة المضافة 15%',lines:'{n} بنود · {i} مؤثر',
payTerms:'شروط الدفع',notes:'ملاحظات',notesDef:'تُوثّق كل زيارة مؤثر بكود QR فريد وتظهر في تقارير IC CRM.',inclTitle:'مشمول في كل حملة',inc:['مؤثرون من نفس مدينتك وحيّك','توثيق كل زيارة بكود QR فريد','مراجعة المحتوى قبل النشر','متابعة التغطية وتقريرها في IC CRM'],
clientSig:'توقيع العميل والختم والتاريخ',icSig:'عن Influence Craft',stamp:'ختم الشركة',agency:'وكالة مدائن الكرامة للدعاية والإعلان',cr:'س.ت 7052698193',loc:'المنطقة الشرقية، المملكة العربية السعودية',page:'صفحة {a} من {b}',
eb:'مقترح حملة مؤثرين',propNo:'رقم المقترح',GN:{opening:'حملة افتتاح',awareness:'حملة وعي بالعلامة',sales:'حملة مبيعات',seasonal:'حملة موسمية'},
SEC:['التكلفة الأساسية وأهداف الحملة','التحليل الرباعي (SWOT)','أهداف الحملة','تفاصيل الحملة','تفاصيل المؤثرين','النتائج المتوقعة','الجدول الزمني','الاستثمار (التكلفة الإجمالية)','الخطوات التالية'],
inflW:'مؤثر',weeksW:'أسابيع',estViews:'مشاهدات متوقعة',objectives:'أهداف الحملة',SW:{S:'نقاط القوة',W:'نقاط الضعف',O:'الفرص',T:'التهديدات'},
goal:'الهدف',kpi:'مؤشر الأداء',target:'المستهدف',concept:'فكرة الحملة',tier:'الفئة',creators:'عدد المؤثرين',followers:'المتابعون',niche:'المجال',avgViews:'متوسط المشاهدات',TIER:{Nano:'نانو',Micro:'مايكرو',Macro:'ماكرو',Mega:'ميجا'},FOL:{Nano:'أقل من 10K',Micro:'10K–100K',Macro:'100K–1M',Mega:'أكثر من 1M'},
deliv:'لكل مؤثر: زيارة للفرع + فيديو + ستوري',inflNote:'تُشارك قائمة المؤثرين بالأسماء عبر قائمة الترشيحات في IC CRM بعد الاعتماد، وتختار المؤثرين دون رؤية أسعارهم.',mix:'توزيع المؤثرين',
R:['مشاهدات متوقعة','زيارات موثّقة بكود QR','فيديوهات منشورة','تفاعلات متوقعة'],resNote:'التقديرات مبنية على متوسطات IC CRM لكل فئة (آخر 10 منشورات على تيك توك، وآخر 5 على سناب شات وإنستغرام). هي أرقام للتخطيط وليست ضمانًا، ويعرض التقرير النهائي الأرقام المنفّذة.',
PH:['الانطلاق واختيار المؤثرين','التعاقد وجدولة الزيارات','الزيارات والنشر','جمع التغطية','التقرير النهائي'],wk:'أسبوع {n}',startEnd:'البداية {a} · النهاية {b}',
item:'البند',contactT:'مسؤول التواصل',ready:'جاهزون للانطلاق؟',readyT:'وقّع عرض السعر {no} قبل {d} لتثبيت مواعيد حملتك.',calc:'محسوب',mini:'مقترح',miniQ:'عرض سعر',terms:'شروط الدفع'}};
const dd=(L,k,v)=>{let s=D[L][k];if(v)for(const x in v)s=s.split('{'+x+'}').join(v[x]);return s};

/* ================= formatting ================= */
const num=n=>Math.round(+n||0).toLocaleString('en-US');
const money=(n,L)=>L==='ar'?num(n)+' ر.س':'SAR '+num(n);
const short=n=>n>=1e6?(n/1e6).toFixed(1).replace(/\.0$/,'')+'M':n>=1e3?Math.round(n/1e3)+'K':String(Math.round(n));
const dstr=(d,L)=>new Date(d+'T12:00:00').toLocaleDateString(L==='ar'?'ar-SA-u-nu-latn-ca-gregory':'en-GB',{day:'numeric',month:'short',year:'numeric'});
const addDays=(d,n)=>{const x=new Date(d+'T12:00:00');x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
const CITY={Riyadh:'الرياض',Jeddah:'جدة',Dammam:'الدمام','Al Khobar':'الخبر',Dubai:'دبي',Makkah:'مكة',Madinah:'المدينة',Abha:'أبها',Jubail:'الجبيل','Al Ahsa':'الأحساء'};
const cityL=(c,L)=>L==='ar'?(CITY[c]||c):c;

/* ================= extra interface text ================= */
Object.assign(T.en,{signIn:'Sign in',signingIn:'Signing in…',email:'Email',password:'Password',forgot:'Forgot password?',sendReset:'Send reset link',backToLogin:'Back to sign in',resetSent:'If this email belongs to a team member, a reset link is on its way.',
 setPw:'Set your password',setPwSub:'Choose a password to finish setting up your account.',newPw:'New password (8+ characters)',savePw:'Save password',pwSaved:'Password saved',pwShort:'Use at least 8 characters',
 badLogin:'Email or password is not correct',loginTag:'Quotations and AI proposals for the Influence Craft sales team',inactiveT:'Your account is waiting for approval',inactiveS:'An admin needs to activate your account before you can see any data. Ask your manager, then sign in again.',
 noProfile:'Your account has no profile yet. Ask an admin to invite you again.',signOut:'Sign out',loading:'Loading…',loadMore:'Load more',ofTotal:'{a} of {b}',err:'Something went wrong: {m}',retry:'Try again',
 dupPhone:'A client with this phone number already exists in the company (it may belong to another rep).',conflict:'Someone else changed this quotation. Reload it and try again.',reload:'Reload',
 invite:'Invite team member',inviteSend:'Send invitation',invited:'Invitation sent to {e}',already:'This person is already a member',roleL:'Role',status:'Status',active:'Active',inactive:'Inactive',you:'you',
 editClient:'Edit client',delClient:'Delete client',delConfirm:'Delete this client? Their documents stay in the archive.',deleted:'Deleted',saveChanges:'Save changes',
 lockedClient:'The client of a saved quotation cannot be changed.',aiNotConfigured:'Claude is not connected yet (missing API key on the server), so the built-in engine wrote this draft.',
 noClientsYet:'No clients yet. Add your first client to start quoting.',pickClient:'Add a client first',monthlyS2:'SAR, last 6 months',rateSaved:'Price saved',teamNote2:'Invite people by email. They set their own password from the email link. Admins see everything; sales reps see only their own clients.',
 propNotSaved:'Save the brief first',upTitle:'Upload your own proposal',upHint:'Already have a ready proposal? Upload it as PDF, Word or PowerPoint (up to 20 MB). You can drop the file here.',upChoose:'Choose file',upDoing:'Uploading…',upDone:'Proposal file uploaded',upRemove:'Remove file',upRemoved:'File removed',upOpen:'Download',upTooBig:'The file is larger than 20 MB',upBadType:'Only PDF, Word (.docx) or PowerPoint (.pptx) files',upFile:'Uploaded file',upReplace:'Replace file',upOr:'or',upPanel:'This proposal is an uploaded file',upRmConfirm:'Remove the uploaded file from this proposal?',theme_auto:'Appearance: automatic',theme_light:'Appearance: light',theme_dark:'Appearance: dark'});
Object.assign(T.ar,{signIn:'تسجيل الدخول',signingIn:'جاري الدخول…',email:'البريد الإلكتروني',password:'كلمة المرور',forgot:'نسيت كلمة المرور؟',sendReset:'إرسال رابط الاستعادة',backToLogin:'العودة لتسجيل الدخول',resetSent:'إذا كان البريد لعضو في الفريق فسيصله رابط الاستعادة.',
 setPw:'تعيين كلمة المرور',setPwSub:'اختر كلمة مرور لإكمال إعداد حسابك.',newPw:'كلمة مرور جديدة (8 أحرف أو أكثر)',savePw:'حفظ كلمة المرور',pwSaved:'تم حفظ كلمة المرور',pwShort:'استخدم 8 أحرف على الأقل',
 badLogin:'البريد أو كلمة المرور غير صحيحة',loginTag:'عروض الأسعار والعروض الفنية بالذكاء الاصطناعي لفريق مبيعات Influence Craft',inactiveT:'حسابك بانتظار الموافقة',inactiveS:'يجب أن يفعّل المدير حسابك قبل أن تظهر لك أي بيانات. تواصل مع مديرك ثم سجّل الدخول مرة أخرى.',
 noProfile:'لا يوجد ملف لحسابك بعد. اطلب من المدير دعوتك مرة أخرى.',signOut:'تسجيل الخروج',loading:'جاري التحميل…',loadMore:'عرض المزيد',ofTotal:'{a} من {b}',err:'حدث خطأ: {m}',retry:'حاول مرة أخرى',
 dupPhone:'يوجد عميل بنفس رقم الجوال في الشركة (قد يكون لدى مندوب آخر).',conflict:'قام شخص آخر بتعديل عرض السعر. أعد تحميله وحاول مرة أخرى.',reload:'إعادة التحميل',
 invite:'دعوة عضو للفريق',inviteSend:'إرسال الدعوة',invited:'تم إرسال الدعوة إلى {e}',already:'هذا الشخص عضو بالفعل',roleL:'الدور',status:'الحالة',active:'نشط',inactive:'غير نشط',you:'أنت',
 editClient:'تعديل العميل',delClient:'حذف العميل',delConfirm:'حذف هذا العميل؟ تبقى مستنداته في الأرشيف.',deleted:'تم الحذف',saveChanges:'حفظ التعديلات',
 lockedClient:'لا يمكن تغيير عميل عرض سعر محفوظ.',aiNotConfigured:'Claude غير متصل بعد (مفتاح API غير مضاف على الخادم)، فكتب المحرك المدمج هذه المسودة.',
 noClientsYet:'لا يوجد عملاء بعد. أضف أول عميل لبدء عروض الأسعار.',pickClient:'أضف عميلاً أولاً',monthlyS2:'ر.س، آخر 6 أشهر',rateSaved:'تم حفظ السعر',teamNote2:'ادعُ الأعضاء بالبريد الإلكتروني، ويعيّنون كلمة المرور من رابط الدعوة. المدير يرى كل شيء، والمندوب يرى عملاءه فقط.',
 propNotSaved:'احفظ الملخص أولاً',upTitle:'ارفع العرض الفني بنفسك',upHint:'عندك عرض جاهز؟ ارفعه PDF أو Word أو PowerPoint (حتى 20 ميجابايت). ممكن تسحب الملف وتسيبه هنا.',upChoose:'اختر ملف',upDoing:'جاري الرفع…',upDone:'تم رفع ملف العرض',upRemove:'حذف الملف',upRemoved:'تم حذف الملف',upOpen:'تحميل',upTooBig:'حجم الملف أكبر من 20 ميجابايت',upBadType:'مسموح فقط بملفات PDF أو Word (.docx) أو PowerPoint (.pptx)',upFile:'ملف مرفوع',upReplace:'استبدال الملف',upOr:'أو',upPanel:'هذا العرض عبارة عن ملف مرفوع',upRmConfirm:'حذف الملف المرفوع من هذا العرض؟',theme_auto:'المظهر: تلقائي',theme_light:'المظهر: فاتح',theme_dark:'المظهر: داكن'});

/* ================= constants ================= */
const AVG={Nano:9000,Micro:38000,Macro:170000,Mega:650000};
const TPL=[{id:'exec',sw:'linear-gradient(#0A1038 0 60%,#1AA7EC 60% 66%,#fff 66%)'},{id:'grad',sw:'linear-gradient(120deg,#1F2F97,#1AA7EC,#4ADFDF)'},{id:'min',sw:'repeating-linear-gradient(#fff 0 7px,#1AA7EC 7px 8px)'}];
const CST=['Lead','Proposal','Negotiation','Won','Lost'],QST=['Draft','Sent','Accepted','Rejected'],GOALS=['opening','awareness','sales','seasonal'];
const TERMS={en:'50% on confirmation, 50% before the first influencer visit.',ar:'50% عند التأكيد، و50% قبل أول زيارة للمؤثرين.'};
const MONTHS={en:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],ar:['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']};

/* ================= cache (only what RLS lets this user see) ================= */
let users=[],rates=[],clients=[],CMAP={},quotes=[],QC={},proposals=[];
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
const low=s=>s?String(s).toLowerCase():s;
const mapUser=p=>({id:p.id,name:p.full_name||p.email,nameAr:p.full_name_ar||p.full_name||p.email,role:p.role,title:p.job_title||'',titleAr:p.job_title_ar||p.job_title||'',phone:p.phone||'',email:p.email,active:p.is_active,created:(p.created_at||'').slice(0,10)});
const mapClient=c=>{const soc={instagram:'',tiktok:'',snapchat:'',x:'',website:''};(c.client_social_links||[]).forEach(l=>{if(l.platform in soc)soc[l.platform]=l.handle});
 return{id:c.id,owner:c.owner_id,contact:c.contact_name,contactAr:c.contact_name_ar||'',brand:c.brand_name,brandAr:c.brand_name_ar||'',phone:c.phone,email:c.email||'',industry:c.industry,city:c.city||'',area:c.district||'',areaAr:c.district_ar||'',status:cap(c.stage),soc,created:(c.created_at||'').slice(0,10),notes:c.notes||'',country:(c.country||'SA').trim(),updatedAt:c.updated_at}};
const mapQuote=q=>({id:q.id,no:q.number,client:q.client_id,owner:q.owner_id,tpl:q.template_key,status:cap(q.status),date:q.issued_on,valid:q.valid_days,disc:+q.discount_pct,vat:+(q.vat_pct??15),lang:q.language,
 terms:{en:q.terms_en??'',ar:q.terms_ar??''},notes:{en:q.notes_en??'',ar:q.notes_ar??''},total:+q.total,version:q.version,brand:q.clients?.brand_name,brandAr:q.clients?.brand_name_ar,
 items:(q.quotation_items||[]).slice().sort((a,b)=>a.position-b.position).map(i=>({en:i.description_en,ar:i.description_ar||i.description_en,tier:cap(i.tier)||'',qty:+i.qty,price:+i.unit_price,rate:i.rate_item_id||null})),full:!!q.quotation_items});
const mapProp=p=>({id:p.id,no:p.number,client:p.client_id,quote:p.quotation_id||'',owner:p.owner_id,goal:p.goal,start:p.start_date,weeks:p.weeks,notes:p.notes||'',lang:p.language,status:cap(p.status),
 ai:p.content&&Object.keys(p.content).length?p.content:null,file:p.file_path?{path:p.file_path,name:p.file_name||'proposal',size:+p.file_size||0,mime:p.file_mime||''}:null,src:p.ai_source,version:p.version,brand:p.clients?.brand_name,brandAr:p.clients?.brand_name_ar,v:0});
const CLIENT_SEL='*,client_social_links(platform,handle)';
const QUOTE_LIST='id,number,client_id,owner_id,template_key,status,issued_on,valid_days,discount_pct,vat_pct,language,total,version,clients(brand_name,brand_name_ar)';
const PROP_LIST='id,number,client_id,quotation_id,owner_id,goal,start_date,weeks,notes,language,status,ai_source,version,file_path,file_name,file_size,file_mime,clients(brand_name,brand_name_ar)';
const putClient=c=>{CMAP[c.id]=c;const i=clients.findIndex(x=>x.id===c.id);if(i<0)clients.unshift(c);else clients[i]=c;return c};
async function loadUsers(){users=(await api('profiles?select=*&order=full_name'))?.map(mapUser)||[]}
async function loadRates(){rates=(await api('rate_card_items?select=*&order=sort_order'))?.map(r=>({id:r.id,code:r.code,en:r.name_en,ar:r.name_ar,tier:cap(r.tier)||'',price:+r.unit_price,active:r.is_active}))||[]}
async function loadClientIndex(){clients=(await api(`clients?select=${CLIENT_SEL}&deleted_at=is.null&order=last_activity_at.desc&limit=1000`)).map(mapClient);CMAP={};clients.forEach(c=>CMAP[c.id]=c)}
async function loadQuotes(){quotes=(await api(`quotations?select=${QUOTE_LIST}&deleted_at=is.null&order=issued_on.desc,created_at.desc&limit=300`)).map(mapQuote)}
async function loadProposals(){proposals=(await api(`proposals?select=${PROP_LIST}&deleted_at=is.null&order=updated_at.desc&limit=300`)).map(mapProp)}
async function loadDash(){S.dash=await rpc('dashboard_summary')}
async function ensureClient(id){if(!id||CMAP[id])return CMAP[id];const r=await api(`clients?select=${CLIENT_SEL}&id=eq.${qv(id)}`);return r?.[0]?putClient(mapClient(r[0])):null}
async function fullQuote(id){if(!id)return null;const r=await api(`quotations?select=*,quotation_items(*)&id=eq.${qv(id)}`);if(!r?.[0])return null;const q=mapQuote(r[0]);QC[id]=q;await ensureClient(q.client);return q}
async function fullProposal(id){const r=await api(`proposals?select=*&id=eq.${qv(id)}`);if(!r?.[0])return null;const p=mapProp(r[0]);if(p.quote)await fullQuote(p.quote);await ensureClient(p.client);return p}

const me=()=>S.me;
const isAdmin=()=>S.me?.role==='admin';
const vis=a=>a;
const cl=id=>CMAP[id]||{id,brand:'',brandAr:'',contact:'',phone:'',email:'',city:'',area:'',soc:{},status:'Lead',industry:'other'};
const U=id=>users.find(u=>u.id===id)||S.me||{id,name:'',nameAr:'',title:'',titleAr:'',phone:''};
const uname=(id,L=S.lang)=>{const u=U(id);return L==='ar'?u.nameAr:u.name};
const brandL=(c,L)=>L==='ar'&&c.brandAr?c.brandAr:c.brand;
const contactL=(c,L)=>L==='ar'&&c.contactAr?c.contactAr:c.contact;
const areaL=(c,L)=>L==='ar'&&c.areaAr?c.areaAr:(c.area||'');
const initials=n=>String(n||'?').split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase();
const tot=q=>{const sub=q.items.reduce((a,i)=>a+(+i.qty||0)*(+i.price||0),0),d=Math.round(sub*(+q.disc||0))/100,net=sub-d,vat=Math.round(net*(q.vat??15))/100;return{sub,d,net,vat,total:net+vat}};
const qTotal=q=>q.full?tot(q).total:q.total;
const qBrand=(q,L)=>{const c=CMAP[q.client];return c?brandL(c,L):(L==='ar'&&q.brandAr?q.brandAr:q.brand||'')};
const toast=m=>{const e=$('#toast');e.textContent=m;e.classList.add('show');clearTimeout(e._h);e._h=setTimeout(()=>e.classList.remove('show'),3600)};
const fail=e=>{console.error(e);if(e?.status===401)return;toast(errText(e))};
const pill=(s,map)=>`<span class="pill ${esc(s)}">${esc(t(map)[s]||s)}</span>`;
const ICONS={dashboard:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
clients:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.6.8 2.6 2.5 3 5.2"/>',
quotes:'<path d="M6 2.5h8l4.5 4.5V21H5.5V2.5zM14 2.5V7h4.5M8.5 12h7M8.5 16h7"/>',
proposals:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8zM19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
templates:'<path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5"/>',team:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4.2 4.2-6.5 8-6.5s7 2.3 8 6.5"/>',
money:'<path d="M3 7h18v10H3zM7 7v10M17 7v10"/><circle cx="12" cy="12" r="2"/>',trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H4.5a3 3 0 0 0 3.5 4M16 6h3.5a3 3 0 0 1-3.5 4M12 13v4M8 20h8"/>',pct:'<path d="M5 19L19 5"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',dl:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',out:'<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',up:'<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',profile:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="10" r="3"/><path d="M6.5 18.5c1.3-2.2 3.2-3.3 5.5-3.3s4.2 1.1 5.5 3.3"/>'};
const ic=k=>`<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;
const safeHandle=h=>String(h||'').replace(/^@/,'').replace(/[^\w.\-]/g,'');
const socLinks=s=>{const u={instagram:h=>'https://instagram.com/'+safeHandle(h),tiktok:h=>'https://www.tiktok.com/@'+safeHandle(h),snapchat:h=>'https://www.snapchat.com/add/'+safeHandle(h),x:h=>'https://x.com/'+safeHandle(h),website:h=>'https://'+String(h).replace(/^https?:\/\//,'').replace(/[\s"'<>]/g,'')},L={instagram:'IG',tiktok:'TikTok',snapchat:'Snap',x:'X',website:'Web'};
 return `<span class="soc">${Object.keys(L).filter(k=>s?.[k]).map(k=>`<a href="${esc(u[k](s[k]))}" target="_blank" rel="noopener noreferrer" title="${esc(s[k])}">${L[k]}</a>`).join('')||`<span class="note">${t('none')}</span>`}</span>`};
let DL=null;
const mUI=(n,L)=>L==='ar'?`${num(n)}<span class="cur">ر.س</span>`:`<span class="cur">SAR</span>${num(n)}`;
/* theme: auto (system) / light / dark */
S.theme='auto';try{const th=localStorage.getItem('ic-theme');if(th==='light'||th==='dark')S.theme=th}catch(e){}
const applyTheme=()=>{const r=document.documentElement;if(S.theme==='auto')r.removeAttribute('data-theme');else r.dataset.theme=S.theme;
 const m=document.querySelector('meta[name=theme-color]');if(m)m.content=(S.theme==='dark'||(S.theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches))?'#000000':'#F2F2F7'};
applyTheme();matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',applyTheme);
const TH_IC={auto:'<circle cx="12" cy="12" r="8"/><path d="M12 4v16a8 8 0 0 0 0-16z" fill="currentColor"/>',light:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',dark:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>'};
const themeBtn=()=>`<button class="ibtn" data-act="theme" title="${t('theme_'+S.theme)}" aria-label="${t('theme_'+S.theme)}"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${TH_IC[S.theme]}</svg></button>`;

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
  await Promise.all([loadUsers(),loadRates(),loadClientIndex(),loadQuotes(),loadProposals(),loadDash()]);
  $('#bnav').hidden=false;const h=location.hash.slice(1);S.view=V[h]&&!['quote','proposal'].includes(h)?h:'dashboard';render();
 }catch(e){if(e.status===401)return;$('#view').innerHTML=`<div class="card"><p>${esc(t('err',{m:e.message}))}</p><button class="btn" data-act="reboot">${t('retry')}</button></div>`}}
async function refreshLists(){try{await Promise.all([loadQuotes(),loadProposals(),loadDash()])}catch(e){fail(e)}}

/* ================= shell ================= */
const NAV=[['dashboard'],['clients'],['quotes'],['proposals'],['templates',1],['team',1],['profile']];
function go(v){S.view=v;S.pane='ed';if(location.hash.slice(1)!==v)history.replaceState(null,'','#'+v);render();window.scrollTo(0,0)}
function setLang(l){S.lang=l;try{localStorage.setItem('ic-lang',l)}catch(e){}if(S.me&&!$('#app').hidden)render();else toLogin(authMode)}
function render(){
 if(!S.me)return;const L=S.lang;document.documentElement.lang=L;document.documentElement.dir=L==='ar'?'rtl':'ltr';
 if(['templates','team'].includes(S.view)&&!isAdmin())S.view='dashboard';
 if(S.view==='quote'&&!S.draft)S.view='quotes';if(S.view==='proposal'&&!S.pd)S.view='proposals';
 const cur={quote:'quotes',proposal:'proposals'}[S.view]||S.view,items=NAV.filter(n=>!n[1]||isAdmin());
 $('#nav').innerHTML=items.map(([k,a])=>`<a href="#${k}" class="${cur===k?'on':''}">${ic(k)}<span>${t('nav_'+k)}</span>${a?`<span class="ad">${t('admin')}</span>`:''}</a>`).join('');
 $('#bnav').innerHTML=items.filter(([k])=>k!=='profile').map(([k])=>`<a href="#${k}" class="${cur===k?'on':''}">${ic(k)}<span>${t('nav_'+k)}</span></a>`).join('');
 $('#me').innerHTML=`<a href="#profile" class="av" title="${t('nav_profile')}">${esc(initials(me().name))}</a><span><b>${esc(uname(me().id))}</b>${isAdmin()?t('seesAll'):t('seesOwn')}</span><button class="x" data-act="logout" title="${t('signOut')}" aria-label="${t('signOut')}">${ic('out')}</button>`;
 $('#themeSlot').innerHTML=themeBtn();$('#who').innerHTML=`<a href="#profile" class="av sm" title="${t('nav_profile')}" aria-label="${t('nav_profile')}">${esc(initials(me().name))}</a><span class="wn">${esc(uname(me().id))} · ${isAdmin()?t('roleAdmin'):t('roleSales')}</span><button class="btn sm" data-act="logout">${t('signOut')}</button>`;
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
 <label class="f">${t('roleL')}<select name="role"><option value="sales">${t('roleSales')}</option><option value="admin">${t('roleAdmin')}</option></select></label><div style="align-self:end"><button class="btn pri" type="submit">${t('inviteSend')}</button></div></form><p class="note mt2">${t('teamNote2')}</p></div>
 <div class="card mt" style="padding:6px 14px"><table class="stack"><thead><tr><th>${t('col_owner')}</th><th>${t('roleL')}</th><th>${t('status')}</th><th class="n">${t('col_clients')}</th><th class="n">${t('col_pipe')}</th><th class="n">${t('col_won')}</th></tr></thead><tbody>${users.map(u=>{const r=reps.find(x=>x.id===u.id)||{};const self=u.id===me().id;return `<tr><td><b>${esc(uname(u.id))}</b>${self?` <span class="note">(${t('you')})</span>`:''}<br><span class="note" dir="ltr">${esc(u.email)}</span></td>
 <td><select class="selS" data-role="${u.id}" ${self?'disabled':''} aria-label="${t('roleL')}"><option value="sales" ${u.role==='sales'?'selected':''}>${t('roleSales')}</option><option value="admin" ${u.role==='admin'?'selected':''}>${t('roleAdmin')}</option></select></td>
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

/* ================= SVG decor (no text inside: safe to rasterise) ================= */
let uid=0;
const diaSvg=(c1='#1F2F97',c2='#1AA7EC')=>{const g='d'+(uid++);return `<svg viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${g}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect x="7" y="7" width="22" height="22" rx="5" transform="rotate(45 18 18)" fill="url(#${g})"/></svg>`};
const bulletSvg=()=>`<svg viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg"><rect x="3.5" y="3.5" width="9" height="9" rx="2" transform="rotate(45 8 8)" fill="#1AA7EC"/></svg>`;
const checkSvg=()=>`<svg viewBox="0 0 14 14" xmlns="http://www.w3.org/2000/svg"><circle cx="7" cy="7" r="7" fill="#E4F5FD"/><path d="M4 7.2l2 2 4-4.4" fill="none" stroke="#1AA7EC" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const decoSvg=(w,h,glow,stroke='#4ADFDF')=>{const g='g'+(uid++),cx=w*.78,cy=h*.2;const dm=(r,o,sw)=>`<rect x="${cx-r}" y="${cy-r}" width="${2*r}" height="${2*r}" rx="${r*.18}" transform="rotate(45 ${cx} ${cy})" fill="none" stroke="${stroke}" stroke-opacity="${o}" stroke-width="${sw}"/>`;
 return `<svg class="deco" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMaxYMin slice" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="${g}" cx="${cx/w}" cy="${cy/h}" r=".5"><stop offset="0" stop-color="${glow}" stop-opacity=".55"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs><rect width="${w}" height="${h}" fill="url(#${g})"/>${dm(70,.55,2)}${dm(120,.35,1.5)}${dm(175,.22,1.2)}${dm(235,.13,1)}</svg>`};

/* ================= pagination ================= */
function mkPage(cls,L,mini,foot){const el=document.createElement('div');el.className='pg '+cls;el.dir=L==='ar'?'rtl':'ltr';el.lang=L;
 el.innerHTML=`${mini?`<div class="pg-mini">${mini}</div>`:''}<div class="pg-body"></div><div class="pg-foot">${foot}<span class="pno"></span></div>`;return el}
function paginate(blocks,mk,L){const host=$('#mhost');host.innerHTML='';const pages=[];let body;
 const np=()=>{const p=mk(pages.length);host.appendChild(p);pages.push(p);body=$('.pg-body',p)};
 const over=()=>body.scrollHeight>body.clientHeight+1;
 const add=(html,cls)=>{const w=document.createElement('div');w.className='bk '+(cls||'');w.innerHTML=html;body.appendChild(w);return w};
 np();
 for(const b of blocks){
  if(b.rows){let w=add(`<table class="${b.tcls}"><thead>${b.head}</thead><tbody></tbody></table>`);let tb=$('tbody',w);
   if(over()&&body.children.length>1){w.remove();np();w=add(`<table class="${b.tcls}"><thead>${b.head}</thead><tbody></tbody></table>`);tb=$('tbody',w)}
   for(const r of b.rows){tb.insertAdjacentHTML('beforeend',r);if(over()&&tb.children.length>1){tb.lastElementChild.remove();np();w=add(`<table class="${b.tcls}"><thead>${b.head}</thead><tbody></tbody></table>`);tb=$('tbody',w);tb.insertAdjacentHTML('beforeend',r)}}
   continue}
  const w=add(b.h,b.cls);if(over()&&body.children.length>1){w.remove();np();body.appendChild(w)}}
 pages.forEach((p,i)=>$('.pno',p).textContent=dd(L,'page',{a:i+1,b:pages.length}));
 return pages}
function showPages(cont,pages){cont.innerHTML='';for(const p of pages){const w=document.createElement('div');w.className='pgw';w.appendChild(p);cont.appendChild(w)}fit(cont)}
function fit(cont){const cw=cont.clientWidth||794,s=Math.min(1,cw/794);$$('.pgw',cont).forEach(w=>{w.style.width=794*s+'px';w.style.height=1123*s+'px';w.firstChild.style.transform=`scale(${s})`})}
const ro=new ResizeObserver(es=>es.forEach(e=>fit(e.target)));

/* ================= quotation document ================= */
const footHtml=L=>`<span>influence-craft.com</span><span dir="ltr">+966 57 137 1606</span><span>${dd(L,'cr')}</span>`;
function quoteBlocks(q){const L=q.lang,c=cl(q.client)||{},x=tot(q),rep=U(q.owner),tpl=q.tpl;
 const valid=dstr(addDays(q.date,+q.valid||14),L),infl=q.items.filter(i=>i.tier).reduce((a,i)=>a+(+i.qty||0),0);
 const meta=[[dd(L,'quoteNo'),q.no],[dd(L,'date'),dstr(q.date,L)],[dd(L,'validUntil'),valid],[dd(L,'preparedBy'),uname(rep.id,L)]];
 const B=[];
 if(tpl==='exec'){B.push({cls:'bleed',h:`<div class="qx-hero">${decoSvg(400,170,'#1AA7EC')}<div class="qx-top"><img src="${LOGO}" alt=""><div class="qx-title"><div class="t">${dd(L,'quotation')}</div><div class="no">${esc(q.no)}</div></div></div></div><div class="qx-strip"></div>`});
  B.push({h:`<div class="meta4">${meta.map(m=>`<div><div class="lbl">${m[0]}</div><b>${esc(m[1])}</b></div>`).join('')}</div>`})}
 else if(tpl==='grad'){B.push({cls:'bleed',h:`<div class="qg-hero">${decoSvg(400,260,'#4ADFDF','#ffffff')}<div class="lgw"><img src="${LOGO}" alt=""><span class="no">${esc(q.no)}</span></div><div class="t">${dd(L,'quotationT')}</div><div class="qg-meta">${meta.map(m=>`<div><span>${m[0]}</span><b>${esc(m[1])}</b></div>`).join('')}</div></div>`})}
 else{B.push({cls:'bleed',h:`<div class="qm-top"><div class="wmk"><img src="${ICON}" alt="">INFLUENCE&nbsp;<span>CRAFT</span></div><div class="qm-meta">${meta.map(m=>`<span>${m[0]}</span><b>${esc(m[1])}</b>`).join('')}</div></div><div class="qm-title"><div class="t">${dd(L,'quotationT')}</div><div class="rl"></div></div>`})}
 B.push({h:`<div class="parties"><div class="pc"><div class="lbl">${dd(L,'preparedFor')}</div><div class="big">${esc(brandL(c,L))}</div><div>${esc(contactL(c,L))}</div><div dir="ltr" style="text-align:start">${esc(c.phone)}</div><div>${esc(c.email)}</div><div>${esc(cityL(c.city,L))}${c.area?(L==='ar'?'، ':', ')+esc(areaL(c,L)):''}</div></div>
  <div class="pc"><div class="lbl">${dd(L,'from')}</div><div class="big">Influence Craft</div><div>${dd(L,'agency')}</div><div>${dd(L,'cr')}</div><div>${dd(L,'loc')}</div><div dir="ltr" style="text-align:start">+966 57 137 1606</div></div>
  <div class="tc"><div class="lbl">${dd(L,'totalInv')}</div><div class="amt">${money(x.total,L)}</div><div class="sm">${dd(L,'inclVat')} · ${dd(L,'validUntil')} ${valid}</div><div class="sm" style="margin-top:10px">${dd(L,'lines',{n:q.items.length,i:infl})}</div></div></div>`});
 B.push({tcls:'qt',head:`<tr><th>#</th><th>${dd(L,'desc')}</th><th class="n">${dd(L,'qty')}</th><th class="n">${dd(L,'unit')}</th><th class="n">${dd(L,'amount')}</th></tr>`,
  rows:q.items.map((i,k)=>`<tr><td class="idx">${k+1}</td><td><b>${esc(i[L]||i.en)}</b></td><td class="n">${num(i.qty)}</td><td class="n">${money(i.price,L)}</td><td class="n"><b>${+i.price?money(i.qty*i.price,L):dd(L,'included')}</b></td></tr>`)});
 B.push({h:`<div class="strip">${dd(L,'inc').map(s=>`<div class="li">${checkSvg()}<span>${s}</span></div>`).join('')}</div>`});
 B.push({h:`<div class="tw"><div class="lcol"><div class="tbox"><div class="lbl">${dd(L,'payTerms')}</div>${esc(q.terms[L])}${q.notes[L]?`<div class="lbl" style="margin-top:8px">${dd(L,'notes')}</div>${esc(q.notes[L])}`:''}</div>
  <div class="sign"><div class="ln">${dd(L,'clientSig')}</div><div class="ln">${dd(L,'icSig')} · ${esc(uname(rep.id,L))}</div></div></div>
  <div class="tots"><div class="r"><span>${dd(L,'subtotal')}</span><b class="nw">${money(x.sub,L)}</b></div>${x.d?`<div class="r"><span>${dd(L,'discount')} (${+q.disc}%)</span><b class="nw">− ${money(x.d,L)}</b></div>`:''}<div class="r"><span>${dd(L,'vat')}</span><b class="nw">${money(x.vat,L)}</b></div><div class="gt"><span>${dd(L,'total')}</span><span class="nw">${money(x.total,L)}</span></div></div></div>`});
 return B}
function quotePages(q){const L=q.lang;const mini=`<span class="wm"><img src="${ICON}" alt="">${dd(L,'miniQ')} · ${esc(q.no)}</span><span>${esc(brandL(cl(q.client)||{},L))}</span>`;
 return paginate(quoteBlocks(q),i=>mkPage('q-'+q.tpl,L,i?mini:'',footHtml(L)),L)}
function drawQuote(){const pv=$('#pv');if(!pv)return;const pages=quotePages(S.draft);showPages(pv,pages);ro.observe(pv);$('#pcount').textContent=pages.length>1?t('pagesN',{n:pages.length}):t('pageN')}

/* ================= proposal: content engine ================= */
const SW={en:{
 food:{S:['New concept with a visual, shareable product that suits short video','Clear branch location, so creators can be matched to the same district','Owner involvement and fast decisions during launch','Signature items that create a “first bite” moment on camera'],W:['No reviews or social proof yet','Brand awareness starts from zero in {area}','Small owned social following','No content library to reuse in ads'],O:['Food is among the most watched content on TikTok and Snapchat in KSA','Weekend and evening dining peaks suit staggered visits','Seasonal moments (Ramadan, Founding Day) soon after launch','Creator videos become ready-made ad creative'],T:['Established competitors already nearby in {city}','Content clutter if every post lands on opening day','Price comparison by audiences','Creators whose audience lives in another city']},
 clinic:{S:['Licensed medical team that builds trust','Treatments with visible before-and-after outcomes','Modern branch experience in {area}','Clear service menu that converts to bookings'],W:['Strict health-advertising rules limit claims','Lower brand recall than older clinics','Booking flow not yet tied to campaign tracking','Few patient reviews online'],O:['Rising demand for cosmetic and dental care in {city}','Credible creators with Mawthooq licences','Discount codes link views to real bookings','Seasonal demand before Eid and weddings'],T:['Heavy competition from clinic chains','Regulatory risk if content is not reviewed','Audience distrust of paid medical posts','Price-led offers from competitors']},
 beauty:{S:['Highly visual services that photograph well','Premium in-branch experience','Strong repeat-visit potential','Location in {area}'],W:['Crowded category with look-alike salons','Limited social proof','Small owned following','Booking capacity limits at peak times'],O:['Beauty creators with engaged audiences in {city}','Pre-wedding and Eid seasons','UGC reels reused as ads','Bundles and first-visit offers'],T:['Discount wars with competitors','Inconsistent results hurting reviews','Audience fatigue in the category','Audiences outside the branch city']}},
ar:{
 food:{S:['مفهوم جديد بمنتج بصري جذاب يناسب الفيديوهات القصيرة','موقع فرع واضح يتيح اختيار مؤثرين من نفس الحي','مشاركة مباشرة من المالك وقرارات سريعة وقت الإطلاق','أصناف مميزة تصنع لحظة «أول قضمة» أمام الكاميرا'],W:['لا توجد تقييمات أو آراء عملاء حتى الآن','الوعي بالعلامة يبدأ من الصفر في {area}','عدد متابعين محدود على حسابات العلامة','لا توجد مكتبة محتوى جاهزة لإعادة الاستخدام في الإعلانات'],O:['محتوى الطعام من الأكثر مشاهدة على تيك توك وسناب شات في السعودية','ذروة الطلب في المساء وعطلة نهاية الأسبوع تناسب توزيع الزيارات','مواسم قريبة بعد الإطلاق مثل رمضان ويوم التأسيس','فيديوهات المؤثرين تصبح إعلانات جاهزة لاحقًا'],T:['منافسون معروفون قريبون في {city}','تكدّس المحتوى إذا نُشر كله يوم الافتتاح','مقارنة الأسعار من الجمهور','مؤثرون جمهورهم في مدينة أخرى']},
 clinic:{S:['فريق طبي مرخّص يعزز الثقة','علاجات بنتائج واضحة قبل وبعد','تجربة فرع حديثة في {area}','قائمة خدمات واضحة تتحول إلى حجوزات'],W:['قيود الإعلان الصحي تحدّ من الادعاءات','حضور أقل مقارنة بالعيادات الأقدم','مسار الحجز غير مرتبط بعد بتتبع الحملة','آراء المرضى على الإنترنت محدودة'],O:['طلب متزايد على خدمات التجميل والأسنان في {city}','مؤثرون موثوقون حاصلون على رخصة موثوق','أكواد الخصم تربط المشاهدات بحجوزات فعلية','طلب موسمي قبل العيد ومواسم الأعراس'],T:['منافسة قوية من سلاسل العيادات','مخاطر تنظيمية إذا لم يُراجع المحتوى','تشكّك الجمهور في الإعلانات الطبية المدفوعة','عروض أسعار منخفضة من المنافسين']},
 beauty:{S:['خدمات بصرية تظهر بشكل رائع في الصور والفيديو','تجربة راقية داخل الفرع','فرصة عالية لتكرار الزيارة','موقع مميز في {area}'],W:['قطاع مزدحم بصالونات متشابهة','آراء عملاء محدودة','عدد متابعين صغير','سعة حجز محدودة في أوقات الذروة'],O:['مؤثرات تجميل بجمهور متفاعل في {city}','مواسم ما قبل الأعراس والعيد','إعادة استخدام فيديوهات UGC كإعلانات','باقات وعروض للزيارة الأولى'],T:['حرب خصومات مع المنافسين','نتائج غير متسقة تؤثر على التقييمات','تشبّع الجمهور من محتوى القطاع','جمهور خارج مدينة الفرع']}}};
function ctx(p){const L=p.lang,c=cl(p.client)||{},q=QC[p.quote]||null,mix={};
 (q?q.items:[]).forEach(x=>{if(x.tier)mix[x.tier]=(mix[x.tier]||0)+(+x.qty||0)});if(!q){mix.Nano=10;mix.Micro=3}
 const infl=Object.values(mix).reduce((a,b)=>a+b,0),views=Object.entries(mix).reduce((a,[k,n])=>a+n*AVG[k],0),weeks=Math.min(8,Math.max(3,+p.weeks||4));
 return{L,c,q,t:q?tot(q):null,mix,infl,views,weeks,b:brandL(c,L),city:cityL(c.city,L)||'',area:areaL(c,L)||cityL(c.city,L),ind:SW.en[c.industry]?c.industry:'food',start:p.start,end:addDays(p.start,weeks*7-1)}}
const rot=(a,v,n=a.length)=>Array.from({length:n},(_,i)=>a[(i+v)%a.length]);
function engine(p,v=0){const x=ctx(p),L=x.L,b=x.b,n=x.infl,vw=short(x.views),ar=L==='ar',fill=s=>s.split('{area}').join(x.area).split('{city}').join(x.city);
 const sw=SW[L][x.ind],orders=x.ind==='clinic'?(ar?'حجوزات':'bookings'):(ar?'طلبات':'orders');
 const OBJ={opening:ar?[`تعريف جمهور ${x.area} بعلامة ${b} قبل أسبوع الافتتاح وخلاله`,`تحقيق ${n} زيارة موثّقة بكود QR من مؤثرين جمهورهم في ${x.city}`,`بناء مكتبة من ${n}+ فيديو حقيقي تعيد العلامة استخدامه`]:[`Make ${b} known across ${x.area} before and during opening week`,`Drive ${n} QR-verified visits from creators whose audience lives in ${x.city}`,`Build a library of ${n}+ authentic videos the brand can reuse`],
  awareness:ar?[`وصول ${b} إلى نحو ${vw} مشاهدة في ${x.city}`,`زيادة متابعي حسابات العلامة عبر إشارات المؤثرين`,`ترسيخ ${b} كاسم أول في فئته داخل ${x.city}`]:[`Put ${b} in front of about ${vw} views in ${x.city}`,`Grow the brand's own following through creator mentions`,`Position ${b} as a go-to name in its category in ${x.city}`],
  sales:ar?[`تحويل محتوى المؤثرين إلى ${orders} قابلة للتتبع بأكواد خصم خاصة`,`الوصول إلى نحو ${vw} مشاهدة من جمهور ${x.city}`,`إثبات العائد على الإنفاق في تقرير واحد من IC CRM`]:[`Turn creator content into trackable ${orders} with unique discount codes`,`Reach about ${vw} views from audiences in ${x.city}`,`Prove the return on spend in one IC CRM report`],
  seasonal:ar?[`جعل ${b} حاضرة في حديث الموسم داخل ${x.city}`,`توزيع ${n} زيارة موثّقة على أيام الموسم بدل يوم واحد`,`إبقاء ${b} في ذهن الجمهور طوال أسابيع الذروة`]:[`Own the season's conversation for ${b} in ${x.city}`,`Spread ${n} verified visits across the season, not one day`,`Keep ${b} top of mind through the peak weeks`]};
 const intro=ar?[`يعرض هذا المقترح حملة مؤثرين لمدة ${x.weeks} أسابيع لصالح ${b} في ${x.area}، ${x.city}. نختار كل مؤثر بناءً على أدائه الفعلي ومكان جمهوره، ونوثّق كل زيارة داخل الفرع، وتصل النتائج في تقرير واحد.`,`تدير Influence Craft حملة ${b} بالكامل عبر منصة IC CRM: اختيار المؤثرين بمتوسط مشاهداتهم الحقيقي، وزيارات موثّقة بكود QR، وتقرير واحد يوضح المخطط مقابل المنفّذ.`]:[`This proposal sets out a ${x.weeks}-week influencer campaign for ${b} in ${x.area}, ${x.city}. Every creator is chosen by real performance and by where their audience lives, every visit is verified at the branch, and results arrive in one report.`,`Influence Craft will run ${b}'s campaign end to end on IC CRM: creators selected by their real view averages, branch visits verified by QR, and a single report that shows planned versus delivered.`];
 const vw2=ar?'زيارات موثّقة بكود QR':'QR-verified visits';
 const goals=ar?[{goal:'الوعي',kpi:'إجمالي مشاهدات الفيديوهات',target:`${vw}+`},{goal:'الزيارات',kpi:vw2,target:`${n} / ${n}`},{goal:'المحتوى',kpi:'فيديوهات منشورة في موعدها',target:`${n}`},{goal:'التفاعل',kpi:'متوسط معدل التفاعل',target:'4%+'},p.goal==='sales'?{goal:'التحويل',kpi:'استخدام أكواد الخصم',target:'يُتتبع لكل مؤثر'}:{goal:'نمو العلامة',kpi:`متابعون جدد لحسابات ${b}`,target:'يُقاس من البداية'}]
  :[{goal:'Awareness',kpi:'Total video views',target:`${vw}+`},{goal:'Footfall',kpi:vw2,target:`${n} / ${n}`},{goal:'Content',kpi:'Videos published on schedule',target:`${n}`},{goal:'Engagement',kpi:'Average engagement rate',target:'4%+'},p.goal==='sales'?{goal:'Conversion',kpi:'Discount-code redemptions',target:'Tracked per creator'}:{goal:'Brand growth',kpi:`New followers on ${b}'s accounts`,target:'Baseline at kick-off'}];
 const concept=ar?[`«أول زيارة، ردّة فعل حقيقية»: يزور المؤثرون ${b} في ${x.area} ويصوّرون تجربتهم بصدق ويدعون جمهورهم المحلي لتجربتها.`,`«المفضّل الجديد في حيّك»: موجة من المؤثرين المحليين تعرض ${b} من زوايا مختلفة على مدى ${x.weeks} أسابيع، لتظهر العلامة مرارًا في محتوى جمهور ${x.city}.`]:[`“First visit, real reaction”: creators visit ${b} in ${x.area}, film their honest experience and invite their local audience to try it.`,`“Your neighbourhood's new favourite”: a wave of local creators shows ${b} from different angles across ${x.weeks} weeks, so the brand appears again and again in ${x.city} feeds.`];
 const plats=(ar?['سناب شات','تيك توك','إنستغرام']:['Snapchat','TikTok','Instagram']).join(ar?'، ':', ');
 const food=x.ind==='food',clinic=x.ind==='clinic';
 const points=ar?[{label:'المنصات',text:plats},{label:'الصيغ',text:food?'فلوق الزيارة، ردّة فعل أول قضمة، أبرز أصناف القائمة، ستوري مع وسم الموقع':'فلوق الزيارة، جولة في التجربة، عرض النتيجة، ستوري مع وسم الموقع'},{label:'الاستهداف',text:`مؤثرون جمهورهم في ${x.city}، مع تصفية حسب المدينة والحي في IC CRM`},{label:'الجدولة',text:'زيارات موزعة على أيام وأوقات مختلفة، وليست كلها في يوم واحد'},{label:'الإثبات',text:'كود QR فريد لكل مؤثر يسجّل وقت الزيارة والفرع'},{label:'الجودة',text:clinic?'مراجعة المحتوى الطبي قبل النشر، ومؤثرون حاصلون على رخصة موثوق فقط':'بريف واضح ومراجعة المحتوى قبل النشر'}]
  :[{label:'Platforms',text:plats},{label:'Formats',text:food?'Visit vlog, first-bite reaction, menu highlight, stories with location tag':'Visit vlog, experience walkthrough, result reveal, stories with location tag'},{label:'Targeting',text:`Creators whose audience is in ${x.city}, filtered by city and district in IC CRM`},{label:'Scheduling',text:'Visits spread across days and time slots, never all on one day'},{label:'Proof',text:'A unique QR code per creator records the time and branch of each visit'},{label:'Quality',text:clinic?'Medical content reviewed before publishing; Mawthooq-licensed creators only':'A clear brief and content review before anything is published'}];
 const niche={en:{food:'Food & restaurants, lifestyle',clinic:'Lifestyle, beauty, family',beauty:'Beauty, lifestyle, fashion'},ar:{food:'أكل ومطاعم، لايف ستايل',clinic:'لايف ستايل، تجميل، عائلة',beauty:'تجميل، لايف ستايل، موضة'}}[L][x.ind];
 const no=x.q?x.q.no:'',vd=x.q?dstr(addDays(x.q.date,x.q.valid),L):'',wk=x.weeks>3?2:1;
 const next=ar?[`اعتماد هذا المقترح وتوقيع عرض السعر ${no}${vd?' قبل '+vd:''}`,'سداد الدفعة الأولى لتأكيد مواعيد الحملة','اجتماع انطلاق خلال يومي عمل: البريف والعروض وتعليمات الفرع','اختيار المؤثرين من قائمة الترشيحات في IC CRM',`الإطلاق: تبدأ أول الزيارات في الأسبوع ${wk}`]
  :[`Approve this proposal and sign quotation ${no}${vd?' before '+vd:''}`,'Pay the first instalment to confirm the campaign dates','Kick-off call within 2 working days: brief, offers and branch rules','Choose your creators from the IC CRM wishlist shortlist',`Launch: first branch visits start in week ${wk}`];
 return{intro:intro[v%2],objectives:rot(OBJ[p.goal]||OBJ.opening,v%3),swot:{S:rot(sw.S,v,3).map(fill),W:rot(sw.W,v,3).map(fill),O:rot(sw.O,v,3).map(fill),T:rot(sw.T,v,3).map(fill)},goals,concept:concept[v%2],points,niche,next,
  closing:ar?`نحن جاهزون لنجعل حملة ${b} حملة تُقاس نتائجها بالأرقام.`:`We are ready to make ${b}'s campaign one you can measure in numbers.`}}
const SKEYS={overview:['intro','objectives'],swot:['swot'],goals:['goals'],details:['concept','points'],influencers:['niche'],next:['next','closing']};
const SECK=['overview','swot','goals','details','influencers','results','timeline','investment','next'];
function aiData(p){const x=ctx(p);return{brand:x.c.brand,brand_ar:x.c.brandAr||null,contact:x.c.contact,industry:x.c.industry,city:x.c.city,district:x.c.area,socials:x.c.soc,campaign_goal:p.goal,start_date:p.start,end_date:x.end,weeks:x.weeks,notes_from_sales_rep:p.notes||'',
 influencers_total:x.infl,influencer_mix:x.mix,estimated_views:x.views,qr_verified_visits_planned:x.infl,
 quotation:x.q?{number:x.q.no,total_incl_vat_sar:Math.round(x.t.total),valid_until:addDays(x.q.date,x.q.valid),items:x.q.items.map(i=>({item:i.en,qty:i.qty,unit_price_sar:i.price}))}:null}}
function promptFor(p,keys){const L=p.lang,lang=L==='ar'?'Arabic (Modern Standard Arabic, professional Saudi business tone; write numbers with Western digits)':'English (clear, professional, British spelling)';
 const shape={intro:'"intro": string, max 320 characters',objectives:'"objectives": array of exactly 3 strings, max 110 characters each',swot:'"swot": {"S":[3 strings],"W":[3 strings],"O":[3 strings],"T":[3 strings]}, each max 95 characters, specific to this brand, district, city and industry',goals:'"goals": array of exactly 5 objects {"goal": max 22 characters, "kpi": max 55 characters, "target": max 22 characters}; targets must use the numbers in DATA',concept:'"concept": string, max 250 characters, one memorable campaign idea',points:'"points": array of exactly 6 objects {"label": max 16 characters, "text": max 115 characters} covering platforms, content formats, audience targeting, visit scheduling, QR proof of visit, quality / compliance',niche:'"niche": string, max 40 characters, the creator niches to recruit',next:'"next": array of exactly 5 short next steps, max 95 characters each; the first one asks to sign the linked quotation before it expires',closing:'"closing": one sentence, max 150 characters'};
 const ks=keys||Object.values(SKEYS).flat();
 return `You write client proposals for Influence Craft, a Saudi influencer marketing agency. Its platform IC CRM picks creators by their real average views and by where their audience lives, verifies every branch visit with a unique QR code, and delivers one final report.
Write in ${lang}.
Use only the facts in DATA. Never invent prices, statistics, client history, testimonials or guarantees. Any number you mention must come from DATA. Forecasts are estimates.
Reply with only one JSON object with exactly these keys:
${ks.map(k=>shape[k]).join('\n')}
DATA:
${JSON.stringify(aiData(p),null,1)}`}
function clean(o,keys,fb){const out={};const s=(v,m)=>typeof v==='string'&&v.trim()?v.trim().slice(0,m):null;
 for(const k of keys){const v=o?.[k];
  if(k==='intro'||k==='concept'||k==='niche'||k==='closing')out[k]=s(v,400)??fb[k];
  else if(k==='objectives'||k==='next')out[k]=Array.isArray(v)&&v.filter(z=>s(z,200)).length>=3?v.map(z=>s(z,200)).filter(Boolean).slice(0,k==='next'?5:3):fb[k];
  else if(k==='swot'){out.swot={};for(const q of ['S','W','O','T'])out.swot[q]=Array.isArray(v?.[q])&&v[q].filter(z=>s(z,160)).length?v[q].map(z=>s(z,160)).filter(Boolean).slice(0,3):fb.swot[q]}
  else if(k==='goals')out.goals=Array.isArray(v)&&v.length>=3&&v.every(g=>s(g?.goal,60)&&s(g?.kpi,120)&&s(g?.target,60))?v.slice(0,5).map(g=>({goal:s(g.goal,60),kpi:s(g.kpi,120),target:s(g.target,60)})):fb.goals;
  else if(k==='points')out.points=Array.isArray(v)&&v.length>=4&&v.every(g=>s(g?.label,40)&&s(g?.text,200))?v.slice(0,6).map(g=>({label:s(g.label,40),text:s(g.text,200)})):fb.points}
 return out}

/* ================= proposal document ================= */
const E=(path,val,tag='span',cls='')=>`<${tag} class="${cls}" data-path="${path}" contenteditable="true" spellcheck="false">${esc(val)}</${tag}>`;
function secH(L,i,extra=''){return `<div class="ps-h"><span class="dia">${diaSvg()}<b>${i+1}</b></span><h2>${dd(L,'SEC')[i]}</h2><span class="rl"></span>${extra}</div>`}
function proposalBlocks(p){const x=ctx(p),L=x.L,a=p.ai,c=x.c,rep=U(p.owner),calc=`<span class="cb">${dd(L,'calc')}</span>`;
 const B=[];
 B.push({cls:'bleed',h:`<div class="pc-hero">${decoSvg(794,520,'#1AA7EC')}<img class="lg" src="${LOGO}" alt=""><div class="pc-mid"><div class="pc-eb">${dd(L,'eb')}</div><h1>${esc(x.b)}</h1><div class="pc-sub">${dd(L,'GN')[p.goal]} · ${esc(x.city)}${x.area&&x.area!==x.city?(L==='ar'?'، ':', ')+esc(x.area):''}</div></div>
  <div class="pc-meta"><div><span>${dd(L,'preparedFor')}</span><b>${esc(contactL(c,L))}</b></div><div><span>${dd(L,'preparedBy')}</span><b>${esc(uname(rep.id,L))}</b></div><div><span>${dd(L,'date')}</span><b>${dstr(TODAY,L)}</b></div><div><span>${dd(L,'propNo')}</span><b>${esc(p.no)}</b></div></div></div>`});
 B.push({h:`${secH(L,0)}<div class="s1"><div class="cost"><div class="lbl">${dd(L,'totalInv')}</div><div class="amt">${x.t?money(x.t.total,L):'—'}</div><div class="sm">${dd(L,'inclVat')}</div><div class="ch"><div><b>${x.infl}</b><span>${dd(L,'inflW')}</span></div><div><b>${x.weeks}</b><span>${dd(L,'weeksW')}</span></div><div><b>${short(x.views)}</b><span>${dd(L,'estViews')}</span></div></div></div>
  <div class="objs"><h3>${dd(L,'objectives')}</h3>${a.objectives.map((o,i)=>`<div class="ob">${bulletSvg()}${E('objectives.'+i,o)}</div>`).join('')}</div></div>`});
 B.push({h:`<div class="intro">${E('intro',a.intro,'div')}</div>`});
 B.push({h:`${secH(L,1)}<div class="swot">${['S','W','O','T'].map(k=>`<div class="sw ${k.toLowerCase()}"><div class="swh"><i>${k}</i><b>${dd(L,'SW')[k]}</b></div>${a.swot[k].map((s,i)=>`<div class="li"><i></i>${E(`swot.${k}.${i}`,s)}</div>`).join('')}</div>`).join('')}</div>`});
 B.push({h:`${secH(L,2)}<table class="ptab"><thead><tr><th>${dd(L,'goal')}</th><th>${dd(L,'kpi')}</th><th class="n">${dd(L,'target')}</th></tr></thead><tbody>${a.goals.map((g,i)=>`<tr><td><b>${E(`goals.${i}.goal`,g.goal)}</b></td><td>${E(`goals.${i}.kpi`,g.kpi)}</td><td class="n"><span class="tg">${E(`goals.${i}.target`,g.target)}</span></td></tr>`).join('')}</tbody></table>`});
 B.push({h:`${secH(L,3)}<div class="concept">${decoSvg(400,160,'#1AA7EC')}<div class="lbl">${dd(L,'concept')}</div><p>${E('concept',a.concept)}</p></div>`});
 B.push({h:`<div class="pts">${a.points.map((pt,i)=>`<div class="pt"><b>${E(`points.${i}.label`,pt.label)}</b>${E(`points.${i}.text`,pt.text,'div')}</div>`).join('')}</div>`});
 const tiers=Object.entries(x.mix).filter(([,n])=>n),cols={Nano:'#4ADFDF',Micro:'#1AA7EC',Macro:'#1F2F97',Mega:'#0A1038'};
 B.push({h:`${secH(L,4)}<table class="ptab"><thead><tr><th>${dd(L,'tier')}</th><th class="n">${dd(L,'creators')}</th><th>${dd(L,'followers')}</th><th>${dd(L,'niche')}</th><th class="n">${dd(L,'avgViews')}</th></tr></thead><tbody>${tiers.map(([k,n])=>`<tr><td><b>${dd(L,'TIER')[k]}</b></td><td class="n">${n}</td><td class="nw">${dd(L,'FOL')[k]}</td><td>${E('niche',a.niche)}</td><td class="n">~${short(AVG[k])}</td></tr>`).join('')}<tr><td><b>${dd(L,'total')}</b></td><td class="n"><b>${x.infl}</b></td><td colspan="3">${dd(L,'deliv')}</td></tr></tbody></table>
  <div class="mixw"><div class="mix">${tiers.map(([k,n])=>`<i style="display:block;width:${n/x.infl*100}%;background:${cols[k]}"></i>`).join('')}</div><div class="lg2">${tiers.map(([k,n])=>`<span><i style="background:${cols[k]}"></i>${dd(L,'TIER')[k]} ${Math.round(n/x.infl*100)}%</span>`).join('')}</div></div><div class="nt">${dd(L,'inflNote')}</div>`});
 B.push({h:`${secH(L,5,calc)}<div class="res4">${[short(x.views),x.infl,x.infl,short(x.views*.045)].map((v,i)=>`<div class="rt"><b>${v}</b><span>${dd(L,'R')[i]}</span></div>`).join('')}</div><div class="nt">${dd(L,'resNote')}</div>`});
 const w=x.weeks,ph=[[1,1],[1,2],[2,w-1],[w-1,w],[w,w]];
 B.push({h:`${secH(L,6,calc)}<div class="gantt"><div class="gr hd"><span></span><div class="trk" style="grid-template-columns:repeat(${w},1fr)">${Array.from({length:w},(_,i)=>`<span>${dd(L,'wk',{n:i+1})}</span>`).join('')}</div></div>${ph.map(([s,e],i)=>`<div class="gr"><span>${dd(L,'PH')[i]}</span><div class="trk" style="grid-template-columns:repeat(${w},1fr)"><i style="grid-column:${s}/${e+1}"></i></div></div>`).join('')}</div><div class="nt">${dd(L,'startEnd',{a:dstr(x.start,L),b:dstr(x.end,L)})}</div>`});
 if(x.q){B.push({h:`${secH(L,7,calc)}<table class="ptab"><thead><tr><th>${dd(L,'item')}</th><th class="n">${dd(L,'qty')}</th><th class="n">${dd(L,'amount')}</th></tr></thead><tbody>${x.q.items.map(i=>`<tr><td>${esc(i[L]||i.en)}</td><td class="n">${num(i.qty)}</td><td class="n">${+i.price?money(i.qty*i.price,L):dd(L,'included')}</td></tr>`).join('')}</tbody></table><div style="height:16px"></div><div class="tw"><div class="incl"><div class="lbl">${dd(L,'terms')}</div><div>${esc(x.q.terms[L])}</div><div class="nt">${dd(L,'quoteNo')} ${esc(x.q.no)} · ${dd(L,'validUntil')} ${dstr(addDays(x.q.date,x.q.valid),L)}</div></div><div class="tots"><div class="r"><span>${dd(L,'subtotal')}</span><b class="nw">${money(x.t.sub,L)}</b></div>${x.t.d?`<div class="r"><span>${dd(L,'discount')} (${x.q.disc}%)</span><b class="nw">− ${money(x.t.d,L)}</b></div>`:''}<div class="r"><span>${dd(L,'vat')}</span><b class="nw">${money(x.t.vat,L)}</b></div><div class="gt"><span>${dd(L,'total')}</span><span class="nw">${money(x.t.total,L)}</span></div></div></div>`})}
 else B.push({h:`${secH(L,7)}<p>—</p>`});
 B.push({h:`${secH(L,8)}<div class="steps">${a.next.map((s,i)=>`<div class="st"><span class="dia">${diaSvg('#1AA7EC','#4ADFDF')}<b>${i+1}</b></span>${E('next.'+i,s)}</div>`).join('')}</div>`});
 B.push({h:`<div class="endg"><div class="contact"><div class="lbl">${dd(L,'contactT')}</div><div class="nm">${esc(uname(rep.id,L))}</div><div>${esc(L==='ar'?rep.titleAr:rep.title)} · Influence Craft</div><div dir="ltr" style="text-align:start">${esc(rep.phone||'+966 57 137 1606')}</div><div>influence-craft.com</div></div>
  <div class="cta"><div class="lbl">${dd(L,'ready')}</div><div class="h">${E('closing',a.closing,'div')}</div><div class="sm" style="margin-top:8px">${x.q?dd(L,'readyT',{no:esc(x.q.no),d:dstr(addDays(x.q.date,x.q.valid),L)}):''}</div></div></div>`});
 return B}
function proposalPages(p){const L=p.lang;const mini=`<span class="wm"><img src="${ICON}" alt="">${dd(L,'mini')} · ${esc(brandL(cl(p.client)||{},L))}</span><span>${esc(p.no)}</span>`;
 return paginate(proposalBlocks(p),i=>mkPage('pp',L,i?mini:'',footHtml(L)),L)}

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
 if(cc==='SA'&&/^01[1-9]\d{6}$/.test(d))return'966'+d.slice(1);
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
const setFe=(F,k,html,bad)=>{const el=F.querySelector(`[data-fe="${k}"]`);if(!el)return;el.innerHTML=html||'';el.classList.toggle('bad',!!bad);const inp=F.querySelector(`[name="${k}"]`);if(inp)inp.setAttribute('aria-invalid',bad?'true':'false')};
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
  <p class="note" style="margin:4px 0 0">${esc(L==='ar'?u.titleAr||u.title:u.title)}${u.title?' · ':''}${isAdmin()?t('roleAdmin'):t('roleSales')}</p><p class="note" style="margin:2px 0 0" dir="ltr">${esc(u.email)}</p></div></div>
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
  <label class="f">${t('prof_role')}<input value="${isAdmin()?t('roleAdmin'):t('roleSales')}" disabled></label>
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

/* ================= PDF: render pages to canvas, write PDF ================= */
const SEG={};const segs=(txt,L)=>{try{const s=SEG[L]||(SEG[L]=new Intl.Segmenter(L,{granularity:'word'}));return[...s.segment(txt)].map(x=>({s:x.segment,i:x.index}))}catch(e){const o=[];let i=0;for(const w of txt.split(/(\s+)/)){o.push({s:w,i});i+=w.length}return o}};
function splitTop(s){const out=[];let d=0,cur='';for(const ch of s){if(ch==='(')d++;if(ch===')')d--;if(ch===','&&d===0){out.push(cur.trim());cur=''}else cur+=ch}if(cur.trim())out.push(cur.trim());return out}
const clear=c=>!c||c==='transparent'||/rgba\([^)]*,\s*0\)$/.test(c);
function gradFill(ctx,bg,x,y,w,h){const m=bg.match(/^linear-gradient\((.*)\)$/s);if(!m)return false;const parts=splitTop(m[1]);let ang=180;
 if(/deg$/.test(parts[0]))ang=parseFloat(parts.shift());else if(/^to /.test(parts[0]))ang={'to right':90,'to left':270,'to bottom':180,'to top':0}[parts.shift()]??180;
 const a=ang*Math.PI/180,Ln=Math.abs(w*Math.sin(a))+Math.abs(h*Math.cos(a)),cx=x+w/2,cy=y+h/2,dx=Math.sin(a)*Ln/2,dy=-Math.cos(a)*Ln/2;
 const g=ctx.createLinearGradient(cx-dx,cy-dy,cx+dx,cy+dy);
 const stops=parts.map(s=>{const mm=s.match(/^(.*?)\s+(-?[\d.]+)%(?:\s+(-?[\d.]+)%)?$/);return mm?[{c:mm[1],p:+mm[2]/100},...(mm[3]?[{c:mm[1],p:+mm[3]/100}]:[])]:[{c:s,p:null}]}).flat();
 stops.forEach((s,i)=>{if(s.p==null)s.p=stops.length>1?i/(stops.length-1):0});
 try{stops.forEach(s=>g.addColorStop(Math.min(1,Math.max(0,s.p)),s.c))}catch(e){return false}ctx.fillStyle=g;return true}
function svgImage(svg,w,h,sc){const c=svg.cloneNode(true);c.setAttribute('xmlns','http://www.w3.org/2000/svg');c.setAttribute('width',Math.ceil(w*sc));c.setAttribute('height',Math.ceil(h*sc));c.removeAttribute('class');
 const src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(c));return new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=src})}
function rr(ctx,x,y,w,h,r){ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x,y,w,h,Math.max(0,r));else ctx.rect(x,y,w,h)}
async function drawEl(ctx,el,ox,oy,sc){const cs=getComputedStyle(el);if(cs.display==='none'||cs.visibility==='hidden')return;
 const r=el.getBoundingClientRect(),x=r.left-ox,y=r.top-oy,w=r.width,h=r.height;
 ctx.save();const op=parseFloat(cs.opacity);if(op<1)ctx.globalAlpha*=op;
 const rad=Math.min(parseFloat(cs.borderTopLeftRadius)||0,w/2,h/2),bgc=cs.backgroundColor,bgi=cs.backgroundImage;
 if(w>0&&h>0){
  if(cs.boxShadow&&cs.boxShadow!=='none'&&(!clear(bgc)||bgi!=='none')){const sm=splitTop(cs.boxShadow)[0].match(/^(rgba?\([^)]*\))\s+(-?[\d.]+)px\s+(-?[\d.]+)px\s+([\d.]+)px/);
   if(sm){ctx.save();ctx.shadowColor=sm[1];ctx.shadowOffsetX=+sm[2]*sc;ctx.shadowOffsetY=+sm[3]*sc;ctx.shadowBlur=+sm[4]*sc;ctx.fillStyle=clear(bgc)?'#fff':bgc;rr(ctx,x,y,w,h,rad);ctx.fill();ctx.restore()}}
  if(!clear(bgc)){ctx.fillStyle=bgc;rr(ctx,x,y,w,h,rad);ctx.fill()}
  if(bgi&&bgi!=='none')for(const layer of splitTop(bgi).reverse())if(gradFill(ctx,layer,x,y,w,h)){rr(ctx,x,y,w,h,rad);ctx.fill()}
  const bs=['Top','Right','Bottom','Left'].map(s=>({w:parseFloat(cs['border'+s+'Width'])||0,c:cs['border'+s+'Color'],st:cs['border'+s+'Style']}));
  const vb=b=>b.w>0&&b.st!=='none'&&b.st!=='hidden'&&!clear(b.c);
  if(bs.every(b=>vb(b)&&b.w===bs[0].w&&b.c===bs[0].c)&&rad>0){const b=bs[0];ctx.lineWidth=b.w;ctx.strokeStyle=b.c;if(b.st==='dashed')ctx.setLineDash([5,4]);rr(ctx,x+b.w/2,y+b.w/2,w-b.w,h-b.w,rad-b.w/2);ctx.stroke();ctx.setLineDash([])}
  else if(bs.some(vb)){ctx.save();rr(ctx,x,y,w,h,rad);ctx.clip();const[T0,R0,B0,L0]=bs;if(vb(T0)){ctx.fillStyle=T0.c;ctx.fillRect(x,y,w,T0.w)}if(vb(B0)){ctx.fillStyle=B0.c;ctx.fillRect(x,y+h-B0.w,w,B0.w)}if(vb(L0)){ctx.fillStyle=L0.c;ctx.fillRect(x,y,L0.w,h)}if(vb(R0)){ctx.fillStyle=R0.c;ctx.fillRect(x+w-R0.w,y,R0.w,h)}ctx.restore()}}
 const tag=el.tagName.toLowerCase();
 if(tag==='img'){ctx.save();rr(ctx,x,y,w,h,rad);ctx.clip();try{ctx.drawImage(el,x,y,w,h)}catch(e){}ctx.restore();ctx.restore();return}
 if(tag==='svg'){if(w>0&&h>0){const img=await svgImage(el,w,h,sc);if(img)ctx.drawImage(img,x,y,w,h)}ctx.restore();return}
 if(cs.overflow!=='visible'){rr(ctx,x,y,w,h,rad);ctx.clip()}
 for(const n of el.childNodes){if(n.nodeType===1)await drawEl(ctx,n,ox,oy,sc);else if(n.nodeType===3)drawText(ctx,n,cs,ox,oy)}
 ctx.restore()}
function drawText(ctx,node,cs,ox,oy){const txt=node.textContent;if(!txt.trim())return;
 ctx.font=`${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;ctx.fillStyle=cs.color;ctx.textBaseline='alphabetic';ctx.textAlign='left';ctx.direction=cs.direction;
 try{ctx.letterSpacing=cs.letterSpacing==='normal'?'0px':cs.letterSpacing}catch(e){}
 const L=node.parentElement.closest('[lang]')?.lang||'en',rg=document.createRange();
 for(const sg of segs(txt,L)){if(!sg.s.trim())continue;rg.setStart(node,sg.i);rg.setEnd(node,sg.i+sg.s.length);const rects=rg.getClientRects();if(!rects.length)continue;const b=rects[0];
  const m=ctx.measureText(sg.s),asc=m.fontBoundingBoxAscent??m.actualBoundingBoxAscent,des=m.fontBoundingBoxDescent??m.actualBoundingBoxDescent;
  const ty=b.top-oy+(b.height-(asc+des))/2+asc,tx=b.left-ox+(b.width-m.width)/2;ctx.fillText(sg.s,tx,ty)}}
async function pageCanvas(pg,sc){const cv=document.createElement('canvas');cv.width=Math.round(794*sc);cv.height=Math.round(1123*sc);const ctx=cv.getContext('2d');ctx.scale(sc,sc);ctx.fillStyle='#fff';ctx.fillRect(0,0,794,1123);
 const r=pg.getBoundingClientRect();await drawEl(ctx,pg,r.left,r.top,sc);return cv}
const pdfStr=s=>'<FEFF'+[...s].map(ch=>{const c=ch.codePointAt(0);if(c>0xffff){const h=Math.floor((c-0x10000)/0x400)+0xd800,l=(c-0x10000)%0x400+0xdc00;return h.toString(16).padStart(4,'0')+l.toString(16).padStart(4,'0')}return c.toString(16).padStart(4,'0')}).join('').toUpperCase()+'>';
async function buildPdf(canvases,title){const enc=new TextEncoder(),chunks=[],off=[];let len=0;const put=d=>{const b=typeof d==='string'?enc.encode(d):d;chunks.push(b);len+=b.length};
 const imgs=[];for(const c of canvases){const bl=await new Promise(r=>c.toBlob(r,'image/jpeg',.93));imgs.push({b:new Uint8Array(await bl.arrayBuffer()),w:c.width,h:c.height})}
 const n=imgs.length,W=595.28,H=841.89,obj=(id,s)=>{off[id]=len;put(`${id} 0 obj\n${s}\nendobj\n`)};
 put('%PDF-1.4\n');put(new Uint8Array([37,226,227,207,211,10]));
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');obj(2,`<< /Type /Pages /Kids [${imgs.map((_,i)=>`${4+i*3} 0 R`).join(' ')}] /Count ${n} >>`);obj(3,`<< /Title ${pdfStr(title)} /Author (Influence Craft) /Producer (IC Quote Studio) >>`);
 imgs.forEach((im,i)=>{const p=4+i*3,cs=`q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
  obj(p,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${p+2} 0 R >> >> /Contents ${p+1} 0 R >>`);
  obj(p+1,`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`);
  off[p+2]=len;put(`${p+2} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${im.w} /Height ${im.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.b.length} >>\nstream\n`);put(im.b);put('\nendstream\nendobj\n')});
 const total=4+n*3,xr=len;let x=`xref\n0 ${total}\n0000000000 65535 f \n`;for(let i=1;i<total;i++)x+=String(off[i]).padStart(10,'0')+' 00000 n \n';
 put(x);put(`trailer\n<< /Size ${total} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xr}\n%%EOF`);return new Blob(chunks,{type:'application/pdf'})}
async function fontsReady(){try{await Promise.all(['300','400','500','600','700'].flatMap(w=>[document.fonts.load(`${w} 16px Poppins`,'Aa1'),document.fonts.load(`${w} 16px "IBM Plex Sans Arabic"`,'عربي')]));await document.fonts.ready}catch(e){}}
async function exportPdf(kind){const busy=$('#busy');$('#busyt').textContent=t('pdfMaking');busy.classList.add('show');
 try{await fontsReady();const doc=kind==='q'?S.draft:S.pd;const pages=kind==='q'?quotePages(doc):proposalPages(doc);
  await Promise.all($$('img',$('#mhost')).map(i=>i.decode?i.decode().catch(()=>{}):0));
  const cvs=[];for(const pg of pages)cvs.push(await pageCanvas(pg,2.4));
  const c=cl(doc.client)||{},title=(kind==='q'?doc.no:doc.no)+' · '+brandL(c,doc.lang);
  const blob=await buildPdf(cvs,title);$('#mhost').innerHTML='';
  const fname=`${doc.no}-${(c.brand||'client').replace(/[^\w]+/g,'-')}-${doc.lang.toUpperCase()}.pdf`;
  busy.classList.remove('show');
  if(DL){try{await DL.save({filename:fname,data:blob});toast(t('pdfDone'))}catch(e){toast(e?.code==='declined'?t('pdfDeclined'):e?.code==='unavailable'||e?.code==='host_unavailable'?t('pdfNA'):t('pdfFail'))}}
  else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fname;document.body.appendChild(a);a.click();a.remove();toast(t('pdfDone'))}
 }catch(e){console.error(e);busy.classList.remove('show');toast(t('pdfFail'))}}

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
 if(act==='pickfile')$('#pfile')?.click();
 if(act==='dlfile')await busy(a,downloadProposalFile);
 if(act==='rmfile')await busy(a,removeProposalFile);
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
  if(a.dataset.c){await ensureClient(a.dataset.c);S.pd.client=a.dataset.c;S.pd.owner=cl(a.dataset.c).owner;S.pd.quote=(a.dataset.q&&a.dataset.q!=='cur'?a.dataset.q:'')||quotes.find(q=>q.client===a.dataset.c)?.id||'';if(S.pd.quote)await fullQuote(S.pd.quote)}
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
 if(x.id==='pfile'){const f=x.files?.[0];x.value='';uploadProposalFile(f);return}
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
 if(F.id==='cf')return busy(btn,()=>submitClient(F,showErr));
 if(F.id==='profF')return busy(btn,()=>submitProfile(F,showErr));
 if(F.id==='myPwF')return busy(btn,()=>submitMyPw(F,showErr));
});
document.addEventListener('dragover',e=>{const u=e.target.closest?.('#upl');if(u){e.preventDefault();u.classList.add('drag')}});
document.addEventListener('dragleave',e=>{const u=e.target.closest?.('#upl');if(u)u.classList.remove('drag')});
document.addEventListener('drop',e=>{const u=e.target.closest?.('#upl');if(!u)return;e.preventDefault();u.classList.remove('drag');uploadProposalFile(e.dataTransfer?.files?.[0])});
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
