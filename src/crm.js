/* ================= CRM: roles · brands with many contacts · review · tele-sales · meetings · insights ================= */
Object.assign(T.en,{
 nav_review:'Data review',t_review:'Data review',nav_calls:'Calls',t_calls:'Calls & WhatsApp',nav_meetings:'Meetings',t_meetings:'Meetings',nav_insights:'Insights',t_insights:'Team insights',
 nav_clients:'Brands',t_clients:'Brands',
 role_admin:'Admin',role_data_entry:'Data entry',role_auditor:'Data auditor',role_tele_sales:'Tele-sales',role_sales:'Sales',
 roleDesc_admin:'Everything + settings & reports',roleDesc_data_entry:'Collects & enters brand data',roleDesc_auditor:'Reviews data quality',roleDesc_tele_sales:'Calls, WhatsApp, books meetings',roleDesc_sales:'Meetings, quotations, proposals',
 ds_draft:'Draft',ds_submitted:'In review',ds_approved:'Approved',ds_rejected:'Needs fixes',ds_all:'All',
 cs_new:'New',cs_contacting:'Contacting',cs_reached:'Reached',cs_meeting_booked:'Meeting booked',cs_not_interested:'Not interested',cs_unreachable:'Unreachable',cs_do_not_contact:'Do not contact',
 quality:'Data quality',qualityS:'{n}/100',
 sec_brand:'Brand',sec_branches:'Branches & locations',sec_contacts:'Contacts',sec_social:'Social accounts',
 f_legal:'Legal name (as in CR)',f_cr:'Commercial registration (CR)',f_vat:'VAT number',f_web:'Website',f_sub:'Speciality',f_source:'Where did this lead come from?',f_notes2:'Internal notes',
 f_city2:'City *',f_district:'District',f_districtAr:'District (Arabic)',f_maps:'Google Maps link',f_main:'Main branch',f_branchName:'Branch name',
 addBranch:'+ Add branch',addContact:'+ Add contact',addPhone:'+ Phone',remove:'Remove',
 f_cname:'Full name *',f_cnameAr:'Name (Arabic)',f_crole:'Role',f_ctitle:'Job title',f_dm:'Decision maker',f_primary:'Primary contact',f_cemail:'Email',f_clang:'Prefers',f_best:'Best time',
 f_consent:'Agreed to WhatsApp messages',f_consentSrc:'How?',f_phone2:'Phone',f_wa:'WhatsApp',f_pprimary:'Primary',
 cr_owner:'Owner',cr_general_manager:'General manager',cr_marketing_manager:'Marketing manager',cr_branch_manager:'Branch manager',cr_operations:'Operations',cr_finance:'Finance',cr_agency:'Agency',cr_other:'Other',
 bt_any:'Any time',bt_morning:'Morning',bt_afternoon:'Afternoon',bt_evening:'Evening',
 cons_verbal:'Verbally',cons_written:'In writing',cons_inbound:'They contacted us',cons_form:'Website form',cons_other:'Other',
 src_google_maps:'Google Maps',src_instagram:'Instagram',src_tiktok:'TikTok',src_snapchat:'Snapchat',src_x:'X',src_website:'Website',src_referral:'Referral',src_event:'Event / exhibition',src_inbound:'Inbound',src_cold_list:'Cold list',src_sales_own:'Sales own network',src_other:'Other',src_unknown:'Unknown',
 saveDraft:'Save draft',saveSubmit:'Save & send for review',submitReview:'Send for review',saved2:'Saved',submitted2:'Sent for review',
 miss_industry:'Pick the industry or speciality',miss_city:'Add the city or a branch',miss_social:'Add at least one social account or website',miss_decision_maker:'Add a decision-maker contact with a valid phone',
 notReady:'Not ready for review yet:',locked:'This brand is in review or approved — only the auditor/admin can edit it now.',
 e_cr:'CR is 10 digits and starts with 1–7',e_vat:'VAT is 15 digits, starts and ends with 3',e_web:'Enter the brand\'s own domain (brand.sa) — not linktr.ee or a social link',e_maps:'Paste a Google Maps link (maps.app.goo.gl/… or google.com/maps/…)',
 e_name:'Enter the full name (2+ letters)',e_city:'Choose the city',e_phoneReq:'Add at least one phone',e_dupForm:'The same number is entered twice',e_consentSrc:'Say how they agreed',e_oneMain:'Only one main branch',e_onePrimary:'Only one primary contact',
 d_contact:'This number already belongs to {c}{b}',d_contactOther:'This number is already registered (with {o}).',d_pin:'This Google Maps location is already registered{b}',
 reviewQ:'Waiting for review',ageH:'{n}h waiting',overdue:'Overdue',enteredBy:'Entered by',reviewBtn:'Review',
 chk_active:'Business is active (posts / reviews in the last 3 months)',chk_social:'Social accounts open and belong to this brand',chk_phone:'Phone works and belongs to the decision maker',chk_location:'Location / branch is correct',chk_industry:'Industry & speciality are correct',
 approve:'Approve',reject:'Send back with reasons',reasonsT:'Why is it being sent back?',reviewNote:'Note to data entry',checklistNeed:'Tick every check before approving.',
 rr_wrong_phone:'Wrong / not working phone',rr_not_decision_maker:'Not the decision maker',rr_duplicate:'Duplicate',rr_closed_business:'Business closed',rr_wrong_industry:'Wrong industry',rr_wrong_location:'Wrong location',rr_missing_social:'Missing social',rr_fake_or_unverifiable:'Cannot be verified',rr_incomplete:'Incomplete',rr_other:'Other',
 approvedT:'Approved — assigned to {t}',approvedNoTele:'Approved — no tele-sales available, assign one from the brand',rejectedT:'Sent back to data entry',
 lastReview:'Last review',by:'by',history:'Timeline',noHistory:'Nothing yet.',
 q_due:'Due now',q_later:'Scheduled',q_booked:'Booked',q_closed:'Closed',attempts:'Attempts',nextAction:'Next action',lastContact:'Last contact',noneDue:'Nothing due — great job.',
 logT:'Log the call',kind_call:'Call',kind_whatsapp:'WhatsApp',kind_email:'Email',kind_meeting:'Meeting',kind_note:'Note',
 oc_no_answer:'No answer',oc_busy:'Busy',oc_wrong_number:'Wrong number',oc_not_interested:'Not interested',oc_call_back:'Call back later',oc_interested:'Interested',oc_meeting_booked:'Meeting booked',oc_message_sent:'Message sent',oc_replied:'Replied',oc_meeting_done:'Meeting done',oc_no_show:'No-show',oc_other:'Other',
 whenNext:'When to follow up',logSave:'Save',logged:'Logged',dnc:'Mark “do not contact”',
 waT:'WhatsApp message',waPick:'Message',waOpen:'Open WhatsApp',waNoConsent:'No WhatsApp consent recorded for this contact — make sure they agreed before messaging.',
 bookT:'Book a meeting',date:'Date',time:'Time',duration:'Duration',mins:'{n} min',mk_in_person:'In person',mk_online:'Online',mk_phone:'Phone',location:'Place / link',salesRep:'Sales rep',autoPick:'Auto (least busy, free at that time)',
 busy:'Busy',free:'Free',book:'Book meeting',booked:'Meeting booked with {s}',slotTaken:'That time is taken for this rep — pick another time or rep.',noSales:'No sales rep is free at that time.',
 m_upcoming:'Upcoming',m_toClose:'To close',m_closed:'Closed',ms_scheduled:'Scheduled',ms_done:'Done',ms_no_show:'No-show',ms_rescheduled:'Rescheduled',ms_cancelled:'Cancelled',
 mDone:'Done',mNoShow:'No-show',mCancel:'Cancel',mResched:'Reschedule',outcomeT:'Meeting outcome',outcomeNeed:'Write what happened (10+ characters)',newTime:'New date & time',
 remind:'WhatsApp reminder',confirmWa:'Send confirmation',noMeetings:'No meetings here.',
 assignT:'Assign',assignTele:'Tele-sales',assignSales:'Sales',assignSave:'Assign',assigned:'Assigned',none:'—',
 deal:'Deal',stage_new:'New',stage_contacting:'Contacting',stage_meeting_booked:'Meeting booked',stage_meeting_done:'Meeting done',stage_proposal:'Proposal sent',stage_negotiation:'Negotiation',stage_won:'Won',stage_lost:'Lost',
 r30:'30 days',r90:'90 days',r365:'12 months',funnelT:'Funnel',f_collected:'Collected',f_approved:'Approved',f_contacted:'Contacted',f_reached:'Reached',f_meetings_booked:'Meetings booked',f_meetings_done:'Meetings held',f_quotes_sent:'Quotations sent',f_won:'Won',
 slaT:'Needs attention now',sla_review_overdue:'Reviews waiting 24h+',sla_first_contact_overdue:'Approved, not called in 48h',sla_followups_overdue:'Overdue follow-ups',sla_unassigned:'Approved, unassigned',sla_meetings_to_close:'Meetings not closed',
 targetT:'Target',targetOf:'{a} of {b}',openPipe:'Open pipeline',setTarget:'Edit target',peopleT:'People',segT:'What converts best',segIndustry:'Industry',segCity:'City',segSource:'Source',
 col_entered:'Entered',col_appr:'Approved',col_rejRate:'Sent back',col_q:'Avg quality',col_reviews:'Reviews',col_revH:'Avg hours',col_calls:'Calls',col_wa:'WhatsApp',col_reached:'Reached',col_booked:'Booked',col_meet:'Meetings',col_done:'Held',col_ns:'No-show',col_qs:'Quotes',col_wonN:'Won',col_wonV:'Won value',col_brands:'Brands',
 reasonsRej:'Why data gets sent back',reasonsLost:'Why deals are lost',outcomesT:'Call outcomes',qualityT:'Data quality',q_high:'High (80+)',q_mid:'Medium',q_low:'Low (<50)',
 col_status2:'Status',col_quality:'Quality',col_assigned:'Assigned',col_contact:'Contact',myEntries:'Your entries',noAccessQuote:'Only sales can create quotations.',needOwner:'Assign a sales rep to this brand first.',
 queueBadge:'{n}',home:'Home',lostReason:'Reason',col_rate:'Booking rate',col_wait:'Waiting',col_person:'Name',autoNext:'Open the next lead after saving'});
Object.assign(T.ar,{
 nav_review:'مراجعة البيانات',t_review:'مراجعة البيانات',nav_calls:'الاتصالات',t_calls:'الاتصالات والواتساب',nav_meetings:'الاجتماعات',t_meetings:'الاجتماعات',nav_insights:'التقارير',t_insights:'تقارير الفريق',
 nav_clients:'العلامات التجارية',t_clients:'العلامات التجارية',
 role_admin:'مدير',role_data_entry:'إدخال بيانات',role_auditor:'مراجع بيانات',role_tele_sales:'تيلي سيلز',role_sales:'مبيعات',
 roleDesc_admin:'كل شيء + الإعدادات والتقارير',roleDesc_data_entry:'يجمع ويُدخل بيانات العلامات',roleDesc_auditor:'يراجع جودة البيانات',roleDesc_tele_sales:'اتصالات وواتساب وحجز اجتماعات',roleDesc_sales:'اجتماعات وعروض أسعار وعروض فنية',
 ds_draft:'مسودة',ds_submitted:'قيد المراجعة',ds_approved:'معتمد',ds_rejected:'يحتاج تصحيح',ds_all:'الكل',
 cs_new:'جديد',cs_contacting:'جاري التواصل',cs_reached:'تم الوصول',cs_meeting_booked:'اجتماع محجوز',cs_not_interested:'غير مهتم',cs_unreachable:'تعذّر الوصول',cs_do_not_contact:'لا تتواصل',
 quality:'جودة البيانات',qualityS:'{n}/100',
 sec_brand:'العلامة التجارية',sec_branches:'الفروع والمواقع',sec_contacts:'جهات الاتصال',sec_social:'حسابات السوشيال',
 f_legal:'الاسم القانوني (كما في السجل)',f_cr:'السجل التجاري',f_vat:'الرقم الضريبي',f_web:'الموقع الإلكتروني',f_sub:'التخصص',f_source:'من أين جاء هذا العميل؟',f_notes2:'ملاحظات داخلية',
 f_city2:'المدينة *',f_district:'الحي',f_districtAr:'الحي (عربي)',f_maps:'رابط خرائط جوجل',f_main:'الفرع الرئيسي',f_branchName:'اسم الفرع',
 addBranch:'+ إضافة فرع',addContact:'+ إضافة جهة اتصال',addPhone:'+ رقم',remove:'حذف',
 f_cname:'الاسم الكامل *',f_cnameAr:'الاسم (عربي)',f_crole:'الدور',f_ctitle:'المسمى الوظيفي',f_dm:'صاحب قرار',f_primary:'جهة الاتصال الأساسية',f_cemail:'البريد',f_clang:'يفضّل',f_best:'أنسب وقت',
 f_consent:'وافق على رسائل الواتساب',f_consentSrc:'كيف؟',f_phone2:'الرقم',f_wa:'واتساب',f_pprimary:'أساسي',
 cr_owner:'المالك',cr_general_manager:'مدير عام',cr_marketing_manager:'مدير تسويق',cr_branch_manager:'مدير فرع',cr_operations:'العمليات',cr_finance:'المالية',cr_agency:'وكالة',cr_other:'أخرى',
 bt_any:'أي وقت',bt_morning:'صباحاً',bt_afternoon:'ظهراً',bt_evening:'مساءً',
 cons_verbal:'شفهياً',cons_written:'كتابياً',cons_inbound:'هو من تواصل معنا',cons_form:'نموذج الموقع',cons_other:'أخرى',
 src_google_maps:'خرائط جوجل',src_instagram:'إنستجرام',src_tiktok:'تيك توك',src_snapchat:'سناب شات',src_x:'X',src_website:'الموقع',src_referral:'ترشيح',src_event:'فعالية / معرض',src_inbound:'تواصل وارد',src_cold_list:'قائمة باردة',src_sales_own:'علاقات السيلز',src_other:'أخرى',src_unknown:'غير محدد',
 saveDraft:'حفظ كمسودة',saveSubmit:'حفظ وإرسال للمراجعة',submitReview:'إرسال للمراجعة',saved2:'تم الحفظ',submitted2:'تم الإرسال للمراجعة',
 miss_industry:'اختر النشاط أو التخصص',miss_city:'أضف المدينة أو فرعاً',miss_social:'أضف حساب سوشيال أو موقعاً واحداً على الأقل',miss_decision_maker:'أضف جهة اتصال صاحبة قرار برقم صحيح',
 notReady:'غير جاهز للمراجعة بعد:',locked:'هذه العلامة قيد المراجعة أو معتمدة — التعديل الآن للمراجع أو الأدمن فقط.',
 e_cr:'السجل التجاري ١٠ أرقام ويبدأ من ١ إلى ٧',e_vat:'الرقم الضريبي ١٥ رقماً يبدأ وينتهي بـ ٣',e_web:'أدخل نطاق العلامة نفسها (brand.sa) — وليس linktr.ee أو رابط سوشيال',e_maps:'الصق رابط خرائط جوجل (maps.app.goo.gl/… أو google.com/maps/…)',
 e_name:'أدخل الاسم الكامل (حرفان على الأقل)',e_city:'اختر المدينة',e_phoneReq:'أضف رقماً واحداً على الأقل',e_dupForm:'نفس الرقم مكتوب مرتين',e_consentSrc:'حدّد طريقة الموافقة',e_oneMain:'فرع رئيسي واحد فقط',e_onePrimary:'جهة اتصال أساسية واحدة فقط',
 d_contact:'هذا الرقم مسجّل بالفعل لـ {c}{b}',d_contactOther:'هذا الرقم مسجّل بالفعل (لدى {o}).',d_pin:'موقع خرائط جوجل مسجّل بالفعل{b}',
 reviewQ:'بانتظار المراجعة',ageH:'منذ {n} ساعة',overdue:'متأخر',enteredBy:'أدخلها',reviewBtn:'مراجعة',
 chk_active:'النشاط قائم (منشورات / تقييمات خلال آخر ٣ أشهر)',chk_social:'الحسابات تفتح وتخص هذه العلامة',chk_phone:'الرقم يعمل ويخص صاحب القرار',chk_location:'الموقع / الفرع صحيح',chk_industry:'النشاط والتخصص صحيحان',
 approve:'اعتماد',reject:'إرجاع مع الأسباب',reasonsT:'لماذا يتم الإرجاع؟',reviewNote:'ملاحظة لمدخل البيانات',checklistNeed:'أكمل كل بنود التحقق قبل الاعتماد.',
 rr_wrong_phone:'رقم خطأ / لا يعمل',rr_not_decision_maker:'ليس صاحب القرار',rr_duplicate:'مكرر',rr_closed_business:'النشاط مغلق',rr_wrong_industry:'نشاط خطأ',rr_wrong_location:'موقع خطأ',rr_missing_social:'لا توجد حسابات',rr_fake_or_unverifiable:'لا يمكن التحقق',rr_incomplete:'بيانات ناقصة',rr_other:'أخرى',
 approvedT:'تم الاعتماد — أُسند إلى {t}',approvedNoTele:'تم الاعتماد — لا يوجد تيلي سيلز متاح، أسنده من صفحة العلامة',rejectedT:'أُعيد لمدخل البيانات',
 lastReview:'آخر مراجعة',by:'بواسطة',history:'السجل',noHistory:'لا شيء بعد.',
 q_due:'مستحق الآن',q_later:'مجدول',q_booked:'محجوز',q_closed:'مغلق',attempts:'المحاولات',nextAction:'الإجراء التالي',lastContact:'آخر تواصل',noneDue:'لا يوجد شيء مستحق — عمل رائع.',
 logT:'تسجيل المكالمة',kind_call:'اتصال',kind_whatsapp:'واتساب',kind_email:'بريد',kind_meeting:'اجتماع',kind_note:'ملاحظة',
 oc_no_answer:'لم يرد',oc_busy:'مشغول',oc_wrong_number:'رقم خطأ',oc_not_interested:'غير مهتم',oc_call_back:'اتصل لاحقاً',oc_interested:'مهتم',oc_meeting_booked:'تم حجز اجتماع',oc_message_sent:'تم الإرسال',oc_replied:'رد',oc_meeting_done:'تم الاجتماع',oc_no_show:'لم يحضر',oc_other:'أخرى',
 whenNext:'موعد المتابعة',logSave:'حفظ',logged:'تم التسجيل',dnc:'تعيين «لا تتواصل»',
 waT:'رسالة واتساب',waPick:'الرسالة',waOpen:'فتح واتساب',waNoConsent:'لا توجد موافقة واتساب مسجلة لجهة الاتصال — تأكد من موافقته قبل المراسلة.',
 bookT:'حجز اجتماع',date:'التاريخ',time:'الوقت',duration:'المدة',mins:'{n} دقيقة',mk_in_person:'حضوري',mk_online:'أونلاين',mk_phone:'هاتفي',location:'المكان / الرابط',salesRep:'مندوب المبيعات',autoPick:'تلقائي (الأقل ضغطاً والمتاح في هذا الوقت)',
 busy:'مشغول',free:'متاح',book:'احجز الاجتماع',booked:'تم حجز الاجتماع مع {s}',slotTaken:'هذا الوقت محجوز لهذا المندوب — اختر وقتاً أو مندوباً آخر.',noSales:'لا يوجد مندوب متاح في هذا الوقت.',
 m_upcoming:'القادمة',m_toClose:'بانتظار الإغلاق',m_closed:'المغلقة',ms_scheduled:'مجدول',ms_done:'تم',ms_no_show:'لم يحضر',ms_rescheduled:'أُعيدت جدولته',ms_cancelled:'أُلغي',
 mDone:'تم',mNoShow:'لم يحضر',mCancel:'إلغاء',mResched:'إعادة جدولة',outcomeT:'نتيجة الاجتماع',outcomeNeed:'اكتب ما حدث (١٠ أحرف على الأقل)',newTime:'التاريخ والوقت الجديد',
 remind:'تذكير واتساب',confirmWa:'إرسال التأكيد',noMeetings:'لا توجد اجتماعات هنا.',
 assignT:'الإسناد',assignTele:'تيلي سيلز',assignSales:'مبيعات',assignSave:'إسناد',assigned:'تم الإسناد',none:'—',
 deal:'الصفقة',stage_new:'جديدة',stage_contacting:'جاري التواصل',stage_meeting_booked:'اجتماع محجوز',stage_meeting_done:'تم الاجتماع',stage_proposal:'تم إرسال العرض',stage_negotiation:'تفاوض',stage_won:'مكسوبة',stage_lost:'خاسرة',
 r30:'٣٠ يوماً',r90:'٩٠ يوماً',r365:'١٢ شهراً',funnelT:'قمع التحويل',f_collected:'تم جمعها',f_approved:'معتمدة',f_contacted:'تم التواصل',f_reached:'تم الوصول',f_meetings_booked:'اجتماعات محجوزة',f_meetings_done:'اجتماعات تمت',f_quotes_sent:'عروض أسعار مرسلة',f_won:'مكسوبة',
 slaT:'يحتاج انتباهك الآن',sla_review_overdue:'مراجعات تنتظر +٢٤ ساعة',sla_first_contact_overdue:'معتمدة ولم يُتصل بها خلال ٤٨ ساعة',sla_followups_overdue:'متابعات متأخرة',sla_unassigned:'معتمدة وغير مُسندة',sla_meetings_to_close:'اجتماعات لم تُغلق',
 targetT:'التارجت',targetOf:'{a} من {b}',openPipe:'الصفقات المفتوحة',setTarget:'تعديل التارجت',peopleT:'الفريق',segT:'ما الذي يحقق نتائج أفضل',segIndustry:'النشاط',segCity:'المدينة',segSource:'المصدر',
 col_entered:'أدخل',col_appr:'اعتُمد',col_rejRate:'أُرجع',col_q:'متوسط الجودة',col_reviews:'مراجعات',col_revH:'متوسط الساعات',col_calls:'اتصالات',col_wa:'واتساب',col_reached:'وصل',col_booked:'حجز',col_meet:'اجتماعات',col_done:'تمت',col_ns:'لم يحضر',col_qs:'عروض',col_wonN:'مكسوب',col_wonV:'قيمة المكسوب',col_brands:'العلامات',
 reasonsRej:'لماذا تُرجع البيانات',reasonsLost:'لماذا نخسر الصفقات',outcomesT:'نتائج الاتصالات',qualityT:'جودة البيانات',q_high:'عالية (+٨٠)',q_mid:'متوسطة',q_low:'منخفضة (<٥٠)',
 col_status2:'الحالة',col_quality:'الجودة',col_assigned:'المسؤول',col_contact:'جهة الاتصال',myEntries:'إدخالاتك',noAccessQuote:'عروض الأسعار للمبيعات فقط.',needOwner:'أسند مندوب مبيعات لهذه العلامة أولاً.',
 queueBadge:'{n}',home:'الرئيسية',lostReason:'السبب',col_rate:'نسبة الحجز',col_wait:'الانتظار',col_person:'الاسم',autoNext:'افتح العميل التالي بعد الحفظ'});

/* ---------- roles & navigation ---------- */
const ROLES=['admin','data_entry','auditor','tele_sales','sales'];
const role=()=>S.me?.role;
const R=(...rs)=>rs.includes(role());
const NAVR={admin:['dashboard','review','clients','calls','meetings','quotes','proposals','insights','templates','team','profile'],
 data_entry:['clients','profile'],auditor:['review','clients','profile'],tele_sales:['calls','meetings','clients','profile'],sales:['dashboard','meetings','clients','quotes','proposals','profile']};
const navItems=()=>(NAVR[role()]||['profile']);
const homeView=()=>navItems()[0];
const roleL=r=>t('role_'+r);
Object.assign(ICONS,{review:'<path d="M9 11l2 2 4-4"/><path d="M20 12a8 8 0 1 1-16 0 8 8 0 0 1 16 0z"/>',calls:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
 meetings:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',insights:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
 wa:'<path d="M20 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.2A8.5 8.5 0 1 1 20 11.5z"/>',tel:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
 pin:'<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',link:'<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>'});

/* ---------- lookups & queue ---------- */
let LK={cities:[],subs:[],tpls:[]},QU={};
async function loadLookups(){const [c,s,tp]=await Promise.all([api('cities?select=*&order=sort'),api('sub_industries?select=*&order=sort'),api('message_templates?select=*&is_active=eq.true&order=key')]);LK={cities:c||[],subs:s||[],tpls:tp||[]}}
async function loadQueue(){try{QU=await rpc('my_queue')||{}}catch(e){QU={}}}
const cityN=(code,L=S.lang)=>{const c=LK.cities.find(x=>x.code===code);return c?(L==='ar'?c.name_ar:c.name_en):''};
const subL=(code,L=S.lang)=>{const c=LK.subs.find(x=>x.code===code);return c?(L==='ar'?c.name_ar:c.name_en):''};
const badgeFor=k=>({review:QU.to_review,calls:QU.to_call,meetings:(QU.meetings_today||0)+(QU.meetings_to_close||0),clients:(QU.rejected||0)})[k]||0;
const dt=(x,L=S.lang,o)=>x?new Date(x).toLocaleString(L==='ar'?'ar-SA-u-nu-latn-ca-gregory':'en-GB',o||{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'—';
const hoursSince=x=>x?Math.max(0,Math.round((Date.now()-new Date(x))/36e5)):0;
const qBar=n=>`<span class="qbar ${n>=80?'hi':n>=50?'mid':'lo'}" title="${t('quality')} ${n}/100"><i style="width:${n}%"></i></span><b class="qn">${n}</b>`;
const sPill=(kind,v)=>`<span class="pill s-${kind}-${v}">${t(({ds:'ds_',cs:'cs_',ms:'ms_',stage:'stage_'})[kind]+v)}</span>`;
const e164=p=>String(p||'').replace(/\D/g,'');

const canWrite=c=>R('admin','auditor')||c.owner===me().id||c.tele===me().id||(c.createdBy===me().id&&['draft','rejected'].includes(c.st));

/* ---------- brands list ---------- */
S.filter='all';
V.clients=()=>{const sts=R('tele_sales')?['all','new','contacting','reached','meeting_booked','unreachable','not_interested']:['all','draft','submitted','rejected','approved'];
 if(!sts.includes(S.filter))S.filter='all';
 return `<div class="row sp"><input id="srch" type="search" placeholder="${t('search')}" value="${esc(S.search)}" style="max-width:420px" aria-label="${t('search')}"><div class="row">${R('admin','data_entry','auditor','sales')?`<button class="btn" data-act="imp">${ic('up')}${t('imp')}</button>`:''}${R('admin','data_entry','auditor','sales','tele_sales')?`<button class="btn pri" data-act="addc">${t('addc')}</button>`:''}</div></div>
 <div class="chips mt">${sts.map(s=>`<button class="chip ${S.filter===s?'on':''}" data-flt="${s}">${s==='all'?t('ds_all'):R('tele_sales')?t('cs_'+s):t('ds_'+s)}</button>`).join('')}</div>
 ${R('data_entry')?`<p class="note mt2">${t('myEntries')}</p>`:''}
 <div class="card mt" style="padding:6px 14px"><table class="stack"><thead><tr><th>${t('col_brand')}</th><th>${t('col_status2')}</th><th>${t('col_quality')}</th><th>${t('col_contact')}</th><th>${t('col_city')}</th><th>${t('col_assigned')}</th></tr></thead><tbody id="crows"><tr><td colspan="6" class="note">${t('loading')}</td></tr></tbody></table>
 <div class="row sp mt2" id="cmore"></div></div>`};
async function loadClientsPage(reset){const id=++cReq,cp=S.cp;if(reset){cp.offset=0;cp.rows=[]}
 const f=['deleted_at=is.null'],q=S.search.trim().toLowerCase().replace(/[*,()%\\]/g,' ').trim();
 if(q)f.push('search_text=ilike.'+qv('*'+q+'*'));
 if(S.filter!=='all')f.push((R('tele_sales')?'contact_state=eq.':'status=eq.')+S.filter);
 try{const r=await api(`clients?select=${CLIENT_SEL}&${f.join('&')}&order=updated_at.desc&limit=50&offset=${cp.offset}`,{count:true});
  if(id!==cReq||S.view!=='clients')return;const rows=r.rows.map(mapClient);rows.forEach(putClient);cp.rows=cp.rows.concat(rows);cp.total=r.total;cp.offset+=rows.length;rowsDraw()}
 catch(e){fail(e)}}
function rowsDraw(){const L=S.lang,cp=S.cp;if(!$('#crows'))return;
 $('#crows').innerHTML=cp.rows.map(c=>`<tr class="click" data-act="client" data-id="${c.id}" tabindex="0"><td><b>${esc(brandL(c,L))}</b><br><span class="note">${esc(t('I')[c.industry]||'')}${c.sub?' · '+esc(subL(c.sub)):''}</span></td>
  <td>${sPill('ds',c.st)}${c.st==='approved'?`<br>${sPill('cs',c.cstate)}`:''}</td><td class="nw">${qBar(c.quality)}</td>
  <td>${esc(contactL(c,L)||'—')}<br><span class="note" dir="ltr">${esc(c.phone||'')}</span></td><td>${esc(cityN(c.cityCode)||c.city||'—')}</td>
  <td class="note">${c.tele?esc(uname(c.tele)):''}${c.tele&&c.owner?' · ':''}${c.owner?esc(uname(c.owner)):''}${!c.tele&&!c.owner?esc(uname(c.createdBy)||''):''}</td></tr>`).join('')
  ||`<tr><td colspan="6" class="note">${S.search||S.filter!=='all'?t('noMatch'):t('noClientsYet')}</td></tr>`;
 $('#cmore').innerHTML=cp.total?`<span class="note">${t('ofTotal',{a:num(cp.rows.length),b:num(cp.total)})}</span>${cp.rows.length<cp.total?`<button class="btn sm" data-act="cmore">${t('loadMore')}</button>`:''}`:''}

/* ---------- full brand record ---------- */
const BRAND_FULL='*,client_social_links(platform,handle),branches(*),client_contacts(role,title,is_primary,is_decision_maker,contact_id,contacts(*,contact_phones(*)))';
async function loadBrand(id){const r=await api(`clients?select=${BRAND_FULL}&id=eq.${qv(id)}`);if(!r?.[0])return null;const x=r[0];putClient(mapClient(x));return x}
const toForm=x=>{const soc={};(x?.client_social_links||[]).forEach(l=>soc[l.platform]=l.handle);
 return{id:x?.id||null,updated_at:x?.updated_at||null,status:x?.status||'draft',brand_name:x?.brand_name||'',brand_name_ar:x?.brand_name_ar||'',legal_name:x?.legal_name||'',cr_number:x?.cr_number||'',vat_number:x?.vat_number||'',
  website:x?.website||'',industry:x?.industry||'food',sub_industry:x?.sub_industry||'',country:(x?.country||'SA').trim(),city_code:x?.city_code||'',source:x?.source||'',notes:x?.notes||'',owner_id:'',social:soc,
  branches:(x?.branches||[]).sort((a,b)=>b.is_main-a.is_main).map(b=>({id:b.id,name:b.name||'',name_ar:b.name_ar||'',city_code:b.city_code,district:b.district||'',district_ar:b.district_ar||'',maps_url:b.maps_url||'',is_main:b.is_main})),
  contacts:(x?.client_contacts||[]).sort((a,b)=>b.is_primary-a.is_primary||b.is_decision_maker-a.is_decision_maker).map(cc=>({id:cc.contact_id,full_name:cc.contacts?.full_name||'',full_name_ar:cc.contacts?.full_name_ar||'',role:cc.role,title:cc.title||'',
   is_primary:cc.is_primary,is_decision_maker:cc.is_decision_maker,email:cc.contacts?.email||'',language:cc.contacts?.language||'ar',best_time:cc.contacts?.best_time||'any',whatsapp_consent:!!cc.contacts?.whatsapp_consent,consent_source:cc.contacts?.consent_source||'',
   phones:(cc.contacts?.contact_phones||[]).sort((a,b)=>b.is_primary-a.is_primary).map(p=>({phone:p.phone,country:(p.country||'SA').trim(),is_whatsapp:p.is_whatsapp,is_primary:p.is_primary}))}))}};
const newContact=()=>({id:null,full_name:'',full_name_ar:'',role:'owner',title:'',is_primary:false,is_decision_maker:true,email:'',language:S.lang,best_time:'any',whatsapp_consent:false,consent_source:'',phones:[{phone:'',country:'SA',is_whatsapp:true,is_primary:true}]});
const newBranch=()=>({id:null,name:'',name_ar:'',city_code:'',district:'',district_ar:'',maps_url:'',is_main:false});

/* ---------- brand form (replaces the single-contact client form) ---------- */
let BF=null;
async function clientForm(c){
 if(c?.id){const x=await loadBrand(c.id);if(!x){toast(t('err',{m:'not found'}));return}BF=toForm(x);if(!canWrite(mapClient(x))){toast(t('locked'));return}}
 else{BF=toForm(null);BF.contacts=[Object.assign(newContact(),{is_primary:true})];BF.branches=[Object.assign(newBranch(),{is_main:true})]}
 drawBF(true)}
function drawBF(first){const b=BF,L=S.lang,o=(arr,cur,lab)=>arr.map(v=>`<option value="${v}" ${cur===v?'selected':''}>${esc(lab(v))}</option>`).join('');
 const fe=k=>`<small class="fe" data-fe="${k}" aria-live="polite"></small>`,v=k=>esc(b[k]||'');
 const subs=LK.subs.filter(s=>s.industry===b.industry),cities=LK.cities;
 const isDE=R('data_entry'),editable=!b.id||['draft','rejected'].includes(b.status)||R('admin','auditor','tele_sales','sales');
 const keep=first?0:($('#ovl .modal')?.scrollTop||0);
 $('#ovl').innerHTML=`<form class="modal wide2" id="bf" novalidate><div class="row sp"><h2 style="font-size:20px">${b.id?t('editClient'):t('addc')} ${b.id?sPill('ds',b.status):''}</h2><button type="button" class="btn sm" data-act="close">${t('cancel')}</button></div>
 ${b.status==='rejected'&&b.id?`<div class="warnbox mt2">${t('rejectedT')}: ${(CMAP[b.id]?.rej||[]).map(r=>t('rr_'+r)).join('، ')}${CMAP[b.id]?.revNote?` — ${esc(CMAP[b.id].revNote)}`:''}</div>`:''}
 <div class="sec-t">${t('sec_brand')}</div><div class="fg">
  <label class="f">${t('f_brand')}<input data-bf="brand_name" required maxlength="200" value="${v('brand_name')}">${fe('brand_name')}</label>
  <label class="f">${t('f_brandAr')}<input data-bf="brand_name_ar" dir="rtl" maxlength="200" value="${v('brand_name_ar')}"></label>
  <label class="f">${t('f_industry')}<select data-bf="industry">${o(Object.keys(t('I')),b.industry,k=>t('I')[k])}</select></label>
  <label class="f">${t('f_sub')}<select data-bf="sub_industry"><option value="">—</option>${o(subs.map(s=>s.code),b.sub_industry,subL)}</select>${fe('sub_industry')}</label>
  <label class="f">${t('f_legal')}<input data-bf="legal_name" maxlength="200" value="${v('legal_name')}"></label>
  <label class="f">${t('f_cr')}<input data-bf="cr_number" inputmode="numeric" dir="ltr" maxlength="10" placeholder="1010xxxxxx" value="${v('cr_number')}">${fe('cr_number')}</label>
  <label class="f">${t('f_vat')}<input data-bf="vat_number" inputmode="numeric" dir="ltr" maxlength="15" placeholder="3xxxxxxxxxxxxx3" value="${v('vat_number')}">${fe('vat_number')}</label>
  <label class="f">${t('f_web')}<input data-bf="website" dir="ltr" maxlength="200" placeholder="brand.sa" value="${v('website')}">${fe('website')}</label>
  <label class="f">${t('f_source')}<select data-bf="source"><option value="">—</option>${o(['google_maps','instagram','tiktok','snapchat','x','website','referral','event','inbound','cold_list','sales_own','other'],b.source,k=>t('src_'+k))}</select></label>
  ${isAdmin()&&!b.id?`<label class="f">${t('f_owner')}<select data-bf="owner_id"><option value="">—</option>${users.filter(u=>u.active&&['sales','admin'].includes(u.role)).map(u=>`<option value="${u.id}" ${b.owner_id===u.id?'selected':''}>${esc(uname(u.id))}</option>`).join('')}</select></label>`:''}
 </div>
 <div class="sec-t">${t('sec_social')}</div><div class="fg">${['instagram','tiktok','snapchat','x'].map(k=>`<label class="f">${k==='x'?t('f_x'):SOC_L[k]}<input data-bf="social.${k}" dir="ltr" maxlength="200" value="${esc(b.social[k]||'')}" placeholder="@brandname">${fe(k)}</label>`).join('')}</div>
 <div class="sec-t row sp">${t('sec_branches')}<button type="button" class="btn sm" data-act="bfadd" data-what="branch">${t('addBranch')}</button></div>
 ${b.branches.map((x,i)=>`<div class="rp"><div class="fg">
   <label class="f">${t('f_city2')}<select data-bf="branches.${i}.city_code"><option value="">—</option>${o(cities.map(c=>c.code),x.city_code,cityL)}</select>${fe(`branches.${i}.city_code`)}</label>
   <label class="f">${t('f_district')}<input data-bf="branches.${i}.district" maxlength="120" value="${esc(x.district)}"></label>
   <label class="f">${t('f_districtAr')}<input data-bf="branches.${i}.district_ar" dir="rtl" maxlength="120" value="${esc(x.district_ar)}"></label>
   <label class="f">${t('f_maps')}<input data-bf="branches.${i}.maps_url" dir="ltr" maxlength="1000" placeholder="https://maps.app.goo.gl/…" value="${esc(x.maps_url)}">${fe(`branches.${i}.maps_url`)}</label>
   <label class="f">${t('f_branchName')}<input data-bf="branches.${i}.name" maxlength="120" value="${esc(x.name)}"></label>
   <label class="ck"><input type="radio" name="bmain" data-bfmain="${i}" ${x.is_main?'checked':''}> ${t('f_main')}</label></div>
   <button type="button" class="lnk" data-act="bfdel" data-path="branches.${i}">${t('remove')}</button></div>`).join('')}
 <div class="sec-t row sp">${t('sec_contacts')}<button type="button" class="btn sm" data-act="bfadd" data-what="contact">${t('addContact')}</button></div>
 ${b.contacts.map((x,i)=>`<div class="rp"><div class="fg">
   <label class="f">${t('f_cname')}<input data-bf="contacts.${i}.full_name" maxlength="120" autocomplete="off" value="${esc(x.full_name)}">${fe(`contacts.${i}.full_name`)}</label>
   <label class="f">${t('f_cnameAr')}<input data-bf="contacts.${i}.full_name_ar" dir="rtl" maxlength="120" value="${esc(x.full_name_ar)}"></label>
   <label class="f">${t('f_crole')}<select data-bf="contacts.${i}.role">${o(['owner','general_manager','marketing_manager','branch_manager','operations','finance','agency','other'],x.role,k=>t('cr_'+k))}</select></label>
   <label class="f">${t('f_ctitle')}<input data-bf="contacts.${i}.title" maxlength="120" value="${esc(x.title)}"></label>
   <label class="f">${t('f_cemail')}<input data-bf="contacts.${i}.email" type="email" dir="ltr" maxlength="254" value="${esc(x.email)}">${fe(`contacts.${i}.email`)}</label>
   <label class="f">${t('f_clang')}<select data-bf="contacts.${i}.language"><option value="ar" ${x.language==='ar'?'selected':''}>العربية</option><option value="en" ${x.language==='en'?'selected':''}>English</option></select></label>
   <label class="f">${t('f_best')}<select data-bf="contacts.${i}.best_time">${o(['any','morning','afternoon','evening'],x.best_time,k=>t('bt_'+k))}</select></label>
   <div class="f"><span>&nbsp;</span><label class="ck"><input type="checkbox" data-bfck="contacts.${i}.is_decision_maker" ${x.is_decision_maker?'checked':''}> ${t('f_dm')}</label><label class="ck"><input type="radio" name="cprim" data-bfprim="${i}" ${x.is_primary?'checked':''}> ${t('f_primary')}</label></div>
   <div class="f"><label class="ck"><input type="checkbox" data-bfck="contacts.${i}.whatsapp_consent" ${x.whatsapp_consent?'checked':''}> ${t('f_consent')}</label>
    ${x.whatsapp_consent?`<select data-bf="contacts.${i}.consent_source" aria-label="${t('f_consentSrc')}"><option value="">${t('f_consentSrc')}</option>${o(['verbal','written','inbound','form','other'],x.consent_source,k=>t('cons_'+k))}</select>`:''}${fe(`contacts.${i}.consent_source`)}</div>
  </div>
  <div class="phones">${x.phones.map((p,j)=>`<div class="ph"><select data-bf="contacts.${i}.phones.${j}.country" aria-label="${t('f_country')}">${COUNTRIES.map(([k])=>`<option ${p.country===k?'selected':''}>${k}</option>`).join('')}</select>
    <input data-bf="contacts.${i}.phones.${j}.phone" inputmode="tel" dir="ltr" maxlength="30" placeholder="05x xxx xxxx" value="${esc(p.phone)}" aria-label="${t('f_phone2')}">
    <label class="ck"><input type="checkbox" data-bfck="contacts.${i}.phones.${j}.is_whatsapp" ${p.is_whatsapp?'checked':''}> ${t('f_wa')}</label>
    <label class="ck"><input type="radio" name="pp${i}" data-bfpp="${i}.${j}" ${p.is_primary?'checked':''}> ${t('f_pprimary')}</label>
    ${x.phones.length>1?`<button type="button" class="lnk" data-act="bfdel" data-path="contacts.${i}.phones.${j}">${t('remove')}</button>`:''}${fe(`contacts.${i}.phones.${j}`)}</div>`).join('')}
   ${fe(`contacts.${i}.phones`)}${x.phones.length<5?`<button type="button" class="btn sm" data-act="bfadd" data-what="phone" data-i="${i}">${t('addPhone')}</button>`:''}</div>
  ${b.contacts.length>1?`<button type="button" class="lnk" data-act="bfdel" data-path="contacts.${i}">${t('remove')}</button>`:''}</div>`).join('')}
 <label class="f mt">${t('f_notes2')}<textarea data-bf="notes" maxlength="2000">${v('notes')}</textarea></label>
 <div class="row mt2" id="bfmiss"></div><p class="aerr" id="cferr" role="alert"></p>
 <div class="row mt">${editable?(isDE||(!b.id&&R('data_entry'))?`<button class="btn" type="submit" data-mode="draft">${t('saveDraft')}</button><button class="btn pri" type="submit" data-mode="submit">${t('saveSubmit')}</button>`
   :`<button class="btn pri" type="submit" data-mode="save">${b.id?t('saveChanges'):t('saveClient')}</button>`):`<p class="note">${t('locked')}</p>`}<span class="note" id="cfchk"></span></div></form>`;
 $('#ovl').classList.add('show');if(first)$('#bf input')?.focus();else{const m=$('#ovl .modal');if(m)m.scrollTop=keep}
 bfMissing()}

/* missing-for-review hints shown live under the form */
function bfMissing(){const b=BF,m=[];if(!b)return;
 if(b.industry==='other'&&!b.sub_industry)m.push('industry');if(!b.city_code&&!b.branches.some(x=>x.city_code))m.push('city');
 if(!Object.values(b.social).some(x=>String(x||'').trim())&&!b.website)m.push('social');
 if(!b.contacts.some(c=>c.is_decision_maker&&c.phones.some(p=>phoneOk(normPhone(p.phone,p.country)))))m.push('decision_maker');
 const el=$('#bfmiss');if(el)el.innerHTML=m.length?`<span class="note">${t('notReady')}</span>${m.map(k=>`<span class="chip warn">${t('miss_'+k)}</span>`).join('')}`:''}

/* local validation mirrors the database rules */
function bfLocal(all){const b=BF,F=$('#bf');if(!F)return true;let ok=true;const set=(k,msg,bad,filled)=>{if(bad&&(all||filled)){setFe(F,k,msg,true);ok=false}else if(!bad)setFe(F,k,'',false)};
 set('brand_name',t('v_brand'),b.brand_name.trim().length<2,false);
 set('cr_number',t('e_cr'),!!b.cr_number&&!/^[1-7]\d{9}$/.test(b.cr_number),!!b.cr_number);
 set('vat_number',t('e_vat'),!!b.vat_number&&!/^3\d{13}3$/.test(b.vat_number),!!b.vat_number);
 set('website',t('e_web'),!!b.website&&(!handleOk('website',normHandle('website',b.website))||/(^|\.)(linktr\.ee|bio\.link|beacons\.ai|linkin\.bio|lnk\.bio|taplink\.cc|campsite\.bio|wa\.me|instagram\.com|tiktok\.com|snapchat\.com|x\.com|twitter\.com|facebook\.com|youtube\.com|google\.com|goo\.gl|salla\.sa|zid\.store|mystore\.com|linkedin\.com)$/i.test(normHandle('website',b.website))),!!b.website);
 ['instagram','tiktok','snapchat','x'].forEach(k=>{const x=b.social[k];set(k,t('v_social',{p:SOC_L[k]}),!!x&&!handleOk(k,normHandle(k,x)),!!x)});
 b.branches.forEach((x,i)=>{set(`branches.${i}.city_code`,t('e_city'),!x.city_code,false);
  set(`branches.${i}.maps_url`,t('e_maps'),!!x.maps_url&&!/^https:\/\/(www\.)?(google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps)(\/|\?|$)/i.test(x.maps_url.trim()),!!x.maps_url)});
 const seen={};
 b.contacts.forEach((x,i)=>{set(`contacts.${i}.full_name`,t('e_name'),x.full_name.trim().length<2,!!x.full_name);
  set(`contacts.${i}.email`,t('v_email'),!!x.email&&!emailOk(x.email.trim()),!!x.email);
  set(`contacts.${i}.consent_source`,t('e_consentSrc'),x.whatsapp_consent&&!x.consent_source,true);
  set(`contacts.${i}.phones`,t('e_phoneReq'),!x.phones.some(p=>p.phone.trim()),false);
  x.phones.forEach((p,j)=>{const n=normPhone(p.phone,p.country),dup=n&&seen[n];if(n)seen[n]=1;
   set(`contacts.${i}.phones.${j}`,dup?t('e_dupForm'):t('v_phone'),!!p.phone.trim()&&(!phoneOk(n)||dup),!!p.phone.trim())})});
 return ok}
const bfPayload=mode=>{const b=BF;return{id:b.id,updated_at:b.updated_at,brand_name:b.brand_name.trim(),brand_name_ar:b.brand_name_ar.trim()||null,legal_name:b.legal_name.trim()||null,cr_number:b.cr_number.trim()||null,vat_number:b.vat_number.trim()||null,
 website:b.website.trim()||null,industry:b.industry,sub_industry:b.sub_industry||null,country:b.country||'SA',city_code:b.city_code||(b.branches.find(x=>x.is_main)||b.branches[0])?.city_code||null,source:b.source||null,notes:b.notes.trim()||null,owner_id:b.owner_id||null,
 social:Object.fromEntries(Object.entries(b.social).filter(([,x])=>String(x||'').trim())),
 branches:b.branches.filter(x=>x.city_code||x.maps_url||x.district).map(x=>({...x,maps_url:x.maps_url.trim()||null})),
 contacts:b.contacts.map(x=>({...x,email:x.email.trim()||null,consent_source:x.whatsapp_consent?x.consent_source||null:null,phones:x.phones.filter(p=>p.phone.trim())})),submit:mode==='submit'}};
let bfTimer=null,bfSeq=0;
async function bfCheck(){if(!BF)return;const seq=++bfSeq;bfLocal(false);const p=bfPayload('check');const chk=$('#cfchk');if(chk)chk.textContent=t('checking');
 try{const d=await rpc('brand_check',{p});if(seq!==bfSeq||!$('#bf'))return;bfShowDups(d||[])}catch(e){}finally{if(chk&&seq===bfSeq)chk.textContent=''}}
function bfDupMsg(d){const b=d.brand?` · ${esc(d.brand)}`:'';
 if(d.field==='brand_name')return t('d_brand',{b:d.mine&&d.brand?': '+esc(d.brand):(d.owner?' · '+esc(d.owner):'')})+(d.mine&&d.id?` <button type="button" class="lnk" data-act="client" data-id="${esc(d.id)}">${t('d_open')}</button>`:'');
 if(d.field.startsWith('contacts.'))return d.mine?t('d_contact',{c:esc(d.contact||''),b}):t('d_contactOther',{o:esc(d.owner||'—')});
 if(d.field.includes('maps_url'))return t('d_pin',{b:d.mine?b:(d.owner?' · '+esc(d.owner):'')});
 return (d.mine?t('d_mine',{b:esc(d.brand||'')}):t('d_other',{o:esc(d.owner||'—')}))+(d.mine&&d.id?` <button type="button" class="lnk" data-act="client" data-id="${esc(d.id)}">${t('d_open')}</button>${R('admin','sales')?` <button type="button" class="lnk" data-act="newq" data-c="${esc(d.id)}">${t('d_newq')}</button>`:''}`:'')}
function bfShowDups(d){const F=$('#bf');if(!F)return;
 $$('#bf [data-fe]').forEach(el=>{if(el.dataset.dup){el.innerHTML='';el.classList.remove('bad','warn');el.dataset.dup=''}});
 d.forEach(x=>{const el=F.querySelector(`[data-fe="${x.field}"]`);if(!el)return;el.innerHTML=bfDupMsg(x);el.classList.add(x.hard?'bad':'warn');el.dataset.dup='1'})}
function bfErrPath(m){m=String(m||'');const [k,p]=m.split(':');if(p)return p;return({brand_required:'brand_name'})[k]||null}
function bfErrText(m){m=String(m||'');const [k,p]=m.split(':');
 if(k==='invalid'){if(p==='cr_number')return t('e_cr');if(p==='vat_number')return t('e_vat');if(p==='website')return t('e_web');if(/maps_url$/.test(p))return t('e_maps');if(/city_code$/.test(p))return t('e_city');if(/phones\.\d+$/.test(p))return t('v_phone');if(/email$/.test(p))return t('v_email');if(/full_name$/.test(p))return t('e_name');if(/consent_source$/.test(p))return t('e_consentSrc');if(SOC_L[p])return t('v_social',{p:SOC_L[p]});return t('d_fix')}
 return({brand_required:t('v_brand'),phone_required:t('e_phoneReq'),duplicate_in_form:t('e_dupForm'),one_main_branch:t('e_oneMain'),one_primary_contact:t('e_onePrimary'),locked:t('locked'),not_editable:t('locked')})[k]||errText({message:m,code:'22023'})}
async function submitBrand(mode,showErr){const F=$('#bf');showErr('');
 if(!bfLocal(true)){showErr(t('d_fix'));F.querySelector('[aria-invalid=true]')?.focus();return}
 try{const r=await rpc('save_brand',{p:bfPayload(mode)});BF=null;closeO();
  toast(r.status==='submitted'?t('submitted2'):t('saved2'));await ensureFresh(r.id);afterBrandChange()}
 catch(err){
  if(err.code==='23505'){const d=dupList(err);if(d.length){bfShowDups(d);showErr(t('d_block'));return}}
  if(err.code==='22023'&&err.message==='not_ready'){let m=[];try{m=JSON.parse(err.details||'[]')}catch(e){}showErr(t('notReady')+' '+m.map(k=>t('miss_'+k)).join(' · '));return}
  if(err.code==='22023'||err.code==='42501'){const k=bfErrPath(err.message);if(k){setFe(F,k,bfErrText(err.message),true);F.querySelector(`[data-fe="${k}"]`)?.scrollIntoView({block:'center'})}showErr(bfErrText(err.message));return}
  showErr(err.code==='40001'?t('cConflict'):errText(err))}}
async function ensureFresh(id){const r=await api(`clients?select=${CLIENT_SEL}&id=eq.${qv(id)}`);if(r?.[0])putClient(mapClient(r[0]))}
function afterBrandChange(){loadQueue().then(()=>{if(!$('#ovl').classList.contains('show'))render()});if(S.view==='clients')loadClientsPage(true);if(S.view==='review')loadReview();if(S.view==='calls')loadCalls()}

/* form events */
document.addEventListener('input',e=>{const x=e.target;if(!x.closest?.('#bf')||!BF)return;
 if(x.dataset.bf){setPath(BF,x.dataset.bf,x.value);if(x.dataset.bf==='industry'){BF.sub_industry='';drawBF()}clearTimeout(bfTimer);bfTimer=setTimeout(bfCheck,450);bfMissing()}});
document.addEventListener('change',e=>{const x=e.target;if(!x.closest?.('#bf')||!BF)return;
 if(x.dataset.bf){setPath(BF,x.dataset.bf,x.value);if(x.dataset.bf==='industry'){BF.sub_industry='';drawBF()}}
 if(x.dataset.bfck){setPath(BF,x.dataset.bfck,x.checked);if(/whatsapp_consent$/.test(x.dataset.bfck))drawBF()}
 if(x.dataset.bfmain!=null)BF.branches.forEach((b,i)=>b.is_main=i===+x.dataset.bfmain);
 if(x.dataset.bfprim!=null)BF.contacts.forEach((c,i)=>c.is_primary=i===+x.dataset.bfprim);
 if(x.dataset.bfpp){const [i,j]=x.dataset.bfpp.split('.').map(Number);BF.contacts[i].phones.forEach((p,k)=>p.is_primary=k===j)}
 bfMissing();clearTimeout(bfTimer);bfTimer=setTimeout(bfCheck,300)});
document.addEventListener('submit',e=>{const F=e.target;if(F.id!=='bf')return;e.preventDefault();e.stopImmediatePropagation();const btn=e.submitter||F.querySelector('[type=submit]');
 const err=F.querySelector('.aerr');busy(btn,()=>submitBrand(btn?.dataset.mode||'save',m=>{if(err)err.textContent=m}))},true);

/* ---------- review queue (auditor / admin) ---------- */
let RV=[];
V.review=()=>`<div class="row sp"><p class="note" style="margin:0">${t('reviewQ')}</p></div><div class="card mt" style="padding:6px 14px"><table class="stack"><thead><tr><th>${t('col_brand')}</th><th>${t('col_quality')}</th><th>${t('enteredBy')}</th><th>${t('col_wait')}</th><th></th></tr></thead><tbody id="rvrows"><tr><td colspan="5" class="note">${t('loading')}</td></tr></tbody></table></div>`;
async function loadReview(){try{const r=await api(`clients?select=${CLIENT_SEL}&deleted_at=is.null&status=eq.submitted&order=submitted_at.asc&limit=200`);RV=(r||[]).map(mapClient);RV.forEach(putClient);drawReview()}catch(e){fail(e)}}
function drawReview(){const L=S.lang;if(!$('#rvrows'))return;
 $('#rvrows').innerHTML=RV.map(c=>{const h=hoursSince(c.submittedAt);return `<tr class="click" data-act="review" data-id="${c.id}" tabindex="0"><td><b>${esc(brandL(c,L))}</b><br><span class="note">${esc(t('I')[c.industry]||'')}${c.sub?' · '+esc(subL(c.sub)):''} · ${esc(cityN(c.cityCode)||'')}</span></td>
  <td class="nw">${qBar(c.quality)}</td><td>${esc(uname(c.createdBy)||'—')}</td><td class="nw ${h>=24?'red':''}">${t('ageH',{n:num(h)})}${h>=24?` · ${t('overdue')}`:''}</td><td class="n"><button class="btn sm pri" data-act="review" data-id="${c.id}">${t('reviewBtn')}</button></td></tr>`}).join('')
  ||`<tr><td colspan="5" class="note">${t('noneDue')}</td></tr>`}
async function openReview(id){const x=await loadBrand(id);if(!x)return;const c=mapClient(x),L=S.lang,f=toForm(x);
 let dups=[];try{dups=(await rpc('brand_check',{p:{...bfPayloadFrom(f),brand_name:f.brand_name}}))||[]}catch(e){}
 $('#ovl').innerHTML=`<div class="drawer wide2"><div class="row sp"><h2 style="font-size:22px">${esc(brandL(c,L))} ${sPill('ds',c.st)}</h2><button class="btn sm" data-act="close">${t('close')}</button></div>
 <div class="mt2">${qBar(c.quality)} <span class="note">· ${t('enteredBy')} ${esc(uname(c.createdBy)||'—')} · ${t('ageH',{n:num(hoursSince(c.submittedAt))})}</span></div>
 ${dups.length?`<div class="warnbox mt">${dups.map(d=>bfDupMsg(d)).join('<br>')}</div>`:''}
 ${brandFacts(x)}
 <form id="rvF" class="card mt" data-id="${c.id}"><h2>${t('reviewBtn')}</h2>
  ${['active','social','phone','location','industry'].map(k=>`<label class="ck blk"><input type="checkbox" name="chk_${k}"> ${t('chk_'+k)}</label>`).join('')}
  <div class="sec-t">${t('reasonsT')}</div><div class="chips">${['wrong_phone','not_decision_maker','duplicate','closed_business','wrong_industry','wrong_location','missing_social','fake_or_unverifiable','incomplete','other'].map(r=>`<label class="chip ck"><input type="checkbox" name="r_${r}"> ${t('rr_'+r)}</label>`).join('')}</div>
  <label class="f mt2">${t('reviewNote')}<textarea name="note" maxlength="2000"></textarea></label>
  <p class="aerr" role="alert"></p><div class="row mt"><button class="btn pri" type="submit" data-d="approved">${t('approve')}</button><button class="btn" type="submit" data-d="rejected">${t('reject')}</button><button type="button" class="btn" data-act="editc" data-id="${c.id}">${t('editClient')}</button></div></form></div>`;
 $('#ovl').classList.add('show')}
const bfPayloadFrom=f=>{const keep=BF;BF=f;const p=bfPayload('check');BF=keep;return p};
document.addEventListener('submit',e=>{const F=e.target;if(F.id!=='rvF')return;e.preventDefault();e.stopImmediatePropagation();const btn=e.submitter,err=F.querySelector('.aerr'),fd=new FormData(F);
 const checks=Object.fromEntries(['active','social','phone','location','industry'].map(k=>[k,fd.has('chk_'+k)])),reasons=[...fd.keys()].filter(k=>k.startsWith('r_')).map(k=>k.slice(2)),d=btn?.dataset.d;
 if(d==='approved'&&Object.values(checks).some(x=>!x)){err.textContent=t('checklistNeed');return}
 if(d==='rejected'&&!reasons.length){err.textContent=t('reasonsT');return}
 busy(btn,async()=>{try{const r=await rpc('review_brand',{p_id:F.dataset.id,p_decision:d,p_reasons:reasons,p_note:fd.get('note')||null,p_checklist:checks});closeO();
  toast(d==='approved'?(r.tele_id?t('approvedT',{t:uname(r.tele_id)}):t('approvedNoTele')):t('rejectedT'));await ensureFresh(F.dataset.id);afterBrandChange()}catch(x){err.textContent=x.message==='not_ready'?t('notReady'):errText(x)}})},true);

/* facts block shared by drawer & review */
function brandFacts(x){const L=S.lang,c=mapClient(x),soc=x.client_social_links||[];
 const contacts=(x.client_contacts||[]).sort((a,b)=>b.is_primary-a.is_primary);
 return `<dl class="dl mt"><dt>${t('f_industry')}</dt><dd>${esc(t('I')[c.industry]||'')}${c.sub?' · '+esc(subL(c.sub)):''}</dd>
  ${c.legal||c.cr||c.vat?`<dt>${t('f_cr')}</dt><dd dir="ltr" style="text-align:start">${[c.legal&&esc(c.legal),c.cr&&'CR '+esc(c.cr),c.vat&&'VAT '+esc(c.vat)].filter(Boolean).join(' · ')}</dd>`:''}
  <dt>${t('col_social')}</dt><dd>${socLinks(c.soc)}${c.web?` <a class="soc" href="https://${esc(c.web)}" target="_blank" rel="noopener">${esc(c.web)}</a>`:''}</dd>
  <dt>${t('f_source')}</dt><dd>${c.source?t('src_'+c.source):'—'}</dd></dl>
 <div class="sec-t">${t('sec_branches')}</div>${(x.branches||[]).map(b=>`<div class="att"><div class="g"><b>${esc(cityN(b.city_code))}${b.district?' · '+esc(L==='ar'&&b.district_ar?b.district_ar:b.district):''}${b.is_main?` <span class="pill">${t('f_main')}</span>`:''}</b><small>${esc(b.name||'')}</small></div>${b.maps_url?`<a class="btn sm" href="${esc(b.maps_url)}" target="_blank" rel="noopener">${ic('pin')}</a>`:''}</div>`).join('')||'<p class="note">—</p>'}
 <div class="sec-t">${t('sec_contacts')}</div>${contacts.map(cc=>{const k=cc.contacts||{};return `<div class="ctc"><div><b>${esc(L==='ar'&&k.full_name_ar?k.full_name_ar:k.full_name||'')}</b> <span class="note">${t('cr_'+cc.role)}${cc.title?' · '+esc(cc.title):''}</span>${cc.is_decision_maker?` <span class="pill s-ds-approved">${t('f_dm')}</span>`:''}${cc.is_primary?` <span class="pill">${t('f_primary')}</span>`:''}
   ${k.email?`<br><a class="note" href="mailto:${esc(k.email)}">${esc(k.email)}</a>`:''}<br><span class="note">${t('f_best')}: ${t('bt_'+(k.best_time||'any'))} · ${k.language==='en'?'English':'العربية'}${k.whatsapp_consent?' · ✓ WhatsApp':''}</span></div>
   <div class="phs">${(k.contact_phones||[]).map(p=>`<div class="phr ${p.is_valid?'':'bad'}"><span dir="ltr">+${esc(p.phone_e164)}</span><a class="ibtn" href="tel:+${esc(p.phone_e164)}" title="${t('kind_call')}">${ic('tel')}</a>${p.is_whatsapp?`<button class="ibtn wa" data-act="wa" data-cid="${x.id}" data-k="${k.id}" data-p="${esc(p.phone_e164)}" title="WhatsApp">${ic('wa')}</button>`:''}</div>`).join('')}</div></div>`}).join('')||'<p class="note">—</p>'}`}

/* ---------- brand drawer ---------- */
async function openClient(id){const L=S.lang;let x;try{x=await loadBrand(id)}catch(e){fail(e);return}if(!x)return;const c=mapClient(x);
 const can=canWrite(c),ownerSet=!!c.owner;
 $('#ovl').innerHTML=`<div class="drawer wide2" data-cid="${c.id}"><div class="row sp"><h2 style="font-size:22px">${esc(brandL(c,L))}</h2><button class="btn sm" data-act="close">${t('close')}</button></div>
 <div class="mt2 row">${sPill('ds',c.st)} ${c.st==='approved'?sPill('cs',c.cstate):''} ${qBar(c.quality)}</div>
 ${c.st==='rejected'?`<div class="warnbox mt2">${t('rejectedT')}: ${c.rej.map(r=>t('rr_'+r)).join('، ')}${c.revNote?` — ${esc(c.revNote)}`:''}</div>`:''}
 <div class="row mt">
  ${can?`<button class="btn" data-act="editc" data-id="${c.id}">${t('editClient')}</button>`:''}
  ${c.createdBy===me().id&&['draft','rejected'].includes(c.st)||R('admin')&&['draft','rejected'].includes(c.st)?`<button class="btn pri" data-act="submitb" data-id="${c.id}">${t('submitReview')}</button>`:''}
  ${R('admin','auditor')&&c.st==='submitted'?`<button class="btn pri" data-act="review" data-id="${c.id}">${t('reviewBtn')}</button>`:''}
  ${R('admin','tele_sales','sales')&&c.st==='approved'&&c.cstate!=='do_not_contact'?`<button class="btn pri" data-act="logcall" data-id="${c.id}">${ic('calls')}${t('logT')}</button><button class="btn" data-act="bookm" data-id="${c.id}">${ic('meetings')}${t('bookT')}</button>`:''}
  ${R('admin','sales')&&c.st==='approved'?(ownerSet?`<button class="btn" data-act="newq" data-c="${c.id}">${t('newVisit')}</button>`:`<span class="note">${t('needOwner')}</span>`):''}
  ${isAdmin()?`<button class="btn" data-act="delc" data-id="${c.id}">${t('delClient')}</button>`:''}</div>
 ${isAdmin()&&c.st==='approved'?`<div class="row mt2 assign"><label class="f">${t('assignTele')}<select id="asT"><option value="">${t('none')}</option>${users.filter(u=>u.active&&u.role==='tele_sales').map(u=>`<option value="${u.id}" ${c.tele===u.id?'selected':''}>${esc(uname(u.id))}</option>`).join('')}</select></label>
   <label class="f">${t('assignSales')}<select id="asS"><option value="">${t('none')}</option>${users.filter(u=>u.active&&['sales','admin'].includes(u.role)).map(u=>`<option value="${u.id}" ${c.owner===u.id?'selected':''}>${esc(uname(u.id))}</option>`).join('')}</select></label>
   <button class="btn sm" data-act="assign" data-id="${c.id}">${t('assignSave')}</button></div>`:''}
 ${brandFacts(x)}
 <div class="sec-t">${t('history')}</div><div id="tl"><p class="note">${t('loading')}</p></div></div>`;
 $('#ovl').classList.add('show');drawTimeline(c)}
async function drawTimeline(c){const L=S.lang;try{
 const [acts,meets,revs,qs]=await Promise.all([api(`activities?select=*,contacts(full_name)&client_id=eq.${qv(c.id)}&order=created_at.desc&limit=40`),
  api(`meetings?select=*&client_id=eq.${qv(c.id)}&order=slot.desc&limit=20`).catch(()=>[]),api(`reviews?select=*&client_id=eq.${qv(c.id)}&order=created_at.desc&limit=10`).catch(()=>[]),
  R('admin','sales')?api(`quotations?select=${QUOTE_LIST}&client_id=eq.${qv(c.id)}&deleted_at=is.null&order=issued_on.desc&limit=20`).catch(()=>[]):Promise.resolve([])]);
 const ev=[];(acts||[]).forEach(a=>ev.push({at:a.created_at,h:`${t('kind_'+a.kind)} · ${t('oc_'+a.outcome)}`,s:[a.contacts?.full_name,a.phone?'+'+e164(a.phone):'',a.note,a.next_action_at?t('nextAction')+': '+dt(a.next_action_at):''].filter(Boolean).join(' · '),who:a.actor_id}));
 (revs||[]).forEach(r=>ev.push({at:r.created_at,h:`${t('reviewBtn')} · ${t('ds_'+r.decision)}`,s:[(r.reasons||[]).map(x=>t('rr_'+x)).join('، '),r.note].filter(Boolean).join(' — '),who:r.reviewer_id}));
 (meets||[]).forEach(m=>ev.push({at:m.created_at,h:`${t('kind_meeting')} · ${dt(String(m.slot).replace(/[\[\]()"]/g,'').split(',')[0])} · ${t('ms_'+m.status)}`,s:[uname(m.sales_id),m.location,m.outcome_note].filter(Boolean).join(' · '),who:m.booked_by}));
 (qs||[]).map(mapQuote).forEach(q=>ev.push({at:q.date+'T12:00:00',h:`${esc(q.no)} · ${money(q.total,L)}`,s:t('Qs')[q.status],who:q.owner,act:`<button class="btn sm" data-act="openq" data-id="${q.id}">${t('open')}</button>`}));
 ev.sort((a,b)=>new Date(b.at)-new Date(a.at));
 const el=$('#tl');if(el)el.innerHTML=ev.map(e=>`<div class="tli"><span class="dot b"></span><div class="g"><b>${e.h}</b><small>${esc(e.s||'')}${e.who?' — '+esc(uname(e.who)):''} · ${dt(e.at)}</small></div>${e.act||''}</div>`).join('')||`<p class="note">${t('noHistory')}</p>`}
 catch(e){const el=$('#tl');if(el)el.innerHTML=`<p class="aerr">${esc(errText(e))}</p>`}}
const slotStart=s=>{const m=String(s||'').match(/["\[(]?"?([^",]+)"?,/);return m?m[1]:null};

/* ---------- WhatsApp (click-to-chat with approved wording) ---------- */
function fillTpl(body,vars){return String(body).replace(/\{(\w+)\}/g,(m,k)=>vars[k]??m)}
async function openWa(cid,kid,phone,key,extra){const x=await loadBrand(cid);if(!x)return;const L=S.lang;const cc=(x.client_contacts||[]).find(z=>z.contact_id===kid)||{},k=cc.contacts||{};
 const lang=k.language||'ar',tpls=LK.tpls.filter(tp=>tp.language===lang),vars={contact:(lang==='ar'?k.full_name_ar||k.full_name:k.full_name)||'',brand:(lang==='ar'?x.brand_name_ar||x.brand_name:x.brand_name)||'',rep:uname(me().id,lang),...(extra||{})};
 const first=tpls.find(tp=>tp.key===(key||'intro'))||tpls[0];
 $('#ovl').innerHTML=`<form class="modal" id="waF" data-cid="${cid}" data-k="${kid}" data-p="${esc(phone)}"><div class="row sp"><h2 style="font-size:20px">${ic('wa')} ${t('waT')}</h2><button type="button" class="btn sm" data-act="close">${t('cancel')}</button></div>
  <p class="note" dir="ltr" style="text-align:start">+${esc(phone)} · ${esc(vars.contact)}</p>${k.whatsapp_consent?'':`<div class="warnbox">${t('waNoConsent')}</div>`}
  <label class="f mt2">${t('waPick')}<select id="waTpl">${tpls.map(tp=>`<option value="${tp.id}" ${tp.id===first?.id?'selected':''}>${esc(tp.title)}</option>`).join('')}</select></label>
  <textarea id="waBody" class="mt2" rows="7" dir="${lang==='ar'?'rtl':'ltr'}">${esc(first?fillTpl(first.body,vars):'')}</textarea>
  <div class="row mt"><button class="btn pri" type="submit">${ic('wa')}${t('waOpen')}</button></div></form>`;
 $('#ovl').classList.add('show');$('#waTpl').onchange=e=>{const tp=LK.tpls.find(z=>z.id===e.target.value);$('#waBody').value=tp?fillTpl(tp.body,vars):''}}
document.addEventListener('submit',e=>{const F=e.target;if(F.id!=='waF')return;e.preventDefault();e.stopImmediatePropagation();
 const body=$('#waBody').value;window.open(`https://wa.me/${e164(F.dataset.p)}?text=${encodeURIComponent(body)}`,'_blank','noopener');
 rpc('log_activity',{p:{client_id:F.dataset.cid,contact_id:F.dataset.k,phone:F.dataset.p,kind:'whatsapp',outcome:'message_sent',note:body.slice(0,300)}}).then(()=>{toast(t('logged'));loadQueue()}).catch(fail);closeO()},true);

/* ---------- log a call ---------- */
async function openLog(cid){const x=await loadBrand(cid);if(!x)return;const L=S.lang,c=mapClient(x),cts=(x.client_contacts||[]).sort((a,b)=>b.is_primary-a.is_primary);
 const opts=cts.flatMap(cc=>(cc.contacts?.contact_phones||[]).filter(p=>p.is_valid).map(p=>({k:cc.contact_id,p:p.phone_e164,l:`${cc.contacts.full_name} · +${p.phone_e164}`})));
 const nowLocal=new Date(Date.now()+864e5-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16);
 $('#ovl').innerHTML=`<form class="modal" id="logF" data-cid="${cid}"><div class="row sp"><h2 style="font-size:20px">${t('logT')} · ${esc(brandL(c,L))}</h2><button type="button" class="btn sm" data-act="close">${t('cancel')}</button></div>
  <p class="note">${sPill('cs',c.cstate)} · ${t('attempts')}: ${c.attempts}${c.lastC?' · '+t('lastContact')+': '+dt(c.lastC):''}</p>
  <label class="f mt2">${t('col_contact')}<select name="who">${opts.map((o,i)=>`<option value="${i}">${esc(o.l)}</option>`).join('')}</select></label>
  <div class="row mt2">${opts[0]?`<a class="btn" id="telNow" href="tel:+${esc(opts[0].p)}">${ic('tel')}${t('kind_call')}</a>`:''}</div>
  <div class="sec-t">${t('col_status2')}</div><div class="chips" role="radiogroup">${['no_answer','busy','wrong_number','call_back','interested','not_interested'].map(o=>`<label class="chip ck"><input type="radio" name="outcome" value="${o}" required> ${t('oc_'+o)}</label>`).join('')}</div>
  <label class="f mt2">${t('whenNext')}<input type="datetime-local" name="next" min="${new Date(Date.now()-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16)}" value=""></label>
  <label class="f mt2">${t('f_notes')}<textarea name="note" maxlength="2000"></textarea></label>
  <label class="ck mt2"><input type="checkbox" name="dnc"> ${t('dnc')}</label>
  <label class="ck mt2"><input type="checkbox" name="autonext" ${localStorage.getItem('ic-autonext')==='0'?'':'checked'}> ${t('autoNext')}</label>
  <p class="aerr" role="alert"></p><div class="row mt"><button class="btn pri" type="submit">${t('logSave')}</button><button type="button" class="btn" data-act="bookm" data-id="${cid}">${t('bookT')}</button></div></form>`;
 $('#ovl').classList.add('show');LOGOPTS=opts;
 $('#logF [name=who]').onchange=e=>{const o=opts[+e.target.value];const a=$('#telNow');if(a&&o)a.href='tel:+'+o.p}}
let LOGOPTS=[];
document.addEventListener('change',e=>{if(e.target.name==='outcome'&&e.target.closest('#logF')){const n=$('#logF [name=next]');if(e.target.value==='call_back'&&!n.value){n.value=new Date(Date.now()+864e5-new Date().getTimezoneOffset()*6e4).toISOString().slice(0,16)}n.required=e.target.value==='call_back'}});
document.addEventListener('submit',e=>{const F=e.target;if(F.id!=='logF')return;e.preventDefault();e.stopImmediatePropagation();const fd=new FormData(F),err=F.querySelector('.aerr'),o=LOGOPTS[+fd.get('who')]||{};
 if(!fd.get('outcome')){err.textContent=t('col_status2');return}
 busy(e.submitter,async()=>{try{await rpc('log_activity',{p:{client_id:F.dataset.cid,contact_id:o.k||null,phone:o.p||null,kind:'call',outcome:fd.get('outcome'),note:fd.get('note')||null,
  next_action_at:fd.get('next')?new Date(fd.get('next')).toISOString():null,do_not_contact:fd.has('dnc')}});
  const auto=fd.has('autonext');try{localStorage.setItem('ic-autonext',auto?'1':'0')}catch(z){}
  closeO();toast(t('logged'));await ensureFresh(F.dataset.cid);
  if(auto&&S.view==='calls'){await loadCalls();loadQueue().then(()=>render());const nx=CQ.find(c=>c.id!==F.dataset.cid&&['new','contacting','reached'].includes(c.cstate));if(nx)openLog(nx.id);else toast(t('noneDue'))}
  else afterBrandChange()}catch(x){err.textContent=x.message==='next_action_required'?t('whenNext'):errText(x)}})},true);

/* ---------- book a meeting ---------- */
async function openBook(cid){const x=await loadBrand(cid);if(!x)return;const L=S.lang,c=mapClient(x),cts=(x.client_contacts||[]).sort((a,b)=>b.is_primary-a.is_primary);
 const d0=new Date(Date.now()+864e5),ds=d0.toISOString().slice(0,10),times=[];for(let h=9;h<=21;h++)for(const m of [0,30])if(!(h===21&&m===30))times.push(`${String(h).padStart(2,'0')}:${m?'30':'00'}`);
 $('#ovl').innerHTML=`<form class="modal" id="bookF" data-cid="${cid}"><div class="row sp"><h2 style="font-size:20px">${t('bookT')} · ${esc(brandL(c,L))}</h2><button type="button" class="btn sm" data-act="close">${t('cancel')}</button></div>
  <div class="fg mt2"><label class="f">${t('date')}<input type="date" name="d" min="${new Date().toISOString().slice(0,10)}" value="${ds}" required></label>
   <label class="f">${t('time')}<select name="tm">${times.map(x=>`<option ${x==='12:00'?'selected':''}>${x}</option>`).join('')}</select></label>
   <label class="f">${t('duration')}<select name="min">${[30,45,60,90].map(n=>`<option value="${n}" ${n===45?'selected':''}>${t('mins',{n})}</option>`).join('')}</select></label>
   <label class="f">${t('kind_meeting')}<select name="kind">${['in_person','online','phone'].map(k=>`<option value="${k}">${t('mk_'+k)}</option>`).join('')}</select></label>
   <label class="f">${t('location')}<input name="loc" maxlength="500" value="${esc((x.branches||[]).find(b=>b.is_main)?.maps_url||'')}"></label>
   <label class="f">${t('col_contact')}<select name="k">${cts.map(cc=>`<option value="${cc.contact_id}">${esc(cc.contacts?.full_name||'')}</option>`).join('')}</select></label>
   <label class="f">${t('salesRep')}<select name="s"><option value="">${t('autoPick')}</option>${users.filter(u=>u.active&&u.role==='sales').map(u=>`<option value="${u.id}" ${c.owner===u.id?'selected':''}>${esc(uname(u.id))}</option>`).join('')}</select></label></div>
  <div id="avail" class="mt2"></div><p class="aerr" role="alert"></p><div class="row mt"><button class="btn pri" type="submit">${t('book')}</button></div></form>`;
 $('#ovl').classList.add('show');drawAvail()}
let AV=[];
async function drawAvail(){const F=$('#bookF');if(!F)return;const fd=new FormData(F),d=fd.get('d');if(!d)return;
 const from=new Date(d+'T00:00:00'),to=new Date(from.getTime()+864e5);
 try{AV=await rpc('sales_availability',{p_from:from.toISOString(),p_to:to.toISOString()})||[]}catch(e){AV=[]}
 const st=new Date(`${d}T${fd.get('tm')}:00`),en=new Date(st.getTime()+(+fd.get('min'))*6e4);
 const el=$('#avail');if(el)el.innerHTML=AV.map(s=>{const clash=(s.busy||[]).some(([a,b])=>new Date(a)<en&&new Date(b)>st);
  return `<div class="avr"><b>${esc(S.lang==='ar'&&s.name_ar?s.name_ar:s.name)}</b><span class="pill ${clash?'s-ds-rejected':'s-ds-approved'}">${clash?t('busy'):t('free')}</span><span class="note">${(s.busy||[]).map(([a,b])=>dt(a,S.lang,{hour:'2-digit',minute:'2-digit'})+'–'+dt(b,S.lang,{hour:'2-digit',minute:'2-digit'})).join(' · ')}</span></div>`}).join('')}
document.addEventListener('change',e=>{if(e.target.closest?.('#bookF'))drawAvail()});
document.addEventListener('submit',e=>{const F=e.target;if(F.id!=='bookF')return;e.preventDefault();e.stopImmediatePropagation();const fd=new FormData(F),err=F.querySelector('.aerr');
 const start=new Date(`${fd.get('d')}T${fd.get('tm')}:00`);
 busy(e.submitter,async()=>{try{const r=await rpc('book_meeting',{p:{client_id:F.dataset.cid,starts_at:start.toISOString(),minutes:+fd.get('min'),kind:fd.get('kind'),location:fd.get('loc')||null,contact_id:fd.get('k')||null,sales_id:fd.get('s')||null}});
  closeO();toast(t('booked',{s:uname(r.sales_id)}));await ensureFresh(F.dataset.cid);afterBrandChange();if(S.view==='meetings')loadMeetings()}
  catch(x){err.textContent=x.code==='23P01'||x.message==='slot_taken'?t('slotTaken'):x.message==='no_sales_available'?t('noSales'):x.message==='invalid:location'?t('location')+' (https://…)':x.message==='invalid:starts_at'?t('date')+' / '+t('time'):errText(x)}})},true);

/* ---------- tele-sales queue ---------- */
S.cq='due';let CQ=[];
V.calls=()=>`<div class="chips">${['due','later','booked','closed'].map(k=>`<button class="chip ${S.cq===k?'on':''}" data-cq="${k}">${t('q_'+k)}</button>`).join('')}</div>
 <div class="card mt" style="padding:6px 14px"><table class="stack"><thead><tr><th>${t('col_brand')}</th><th>${t('col_status2')}</th><th>${t('attempts')}</th><th>${t('nextAction')}</th><th>${t('col_contact')}</th><th></th></tr></thead><tbody id="cqrows"><tr><td colspan="6" class="note">${t('loading')}</td></tr></tbody></table></div>`;
async function loadCalls(){const f=['deleted_at=is.null','status=eq.approved'];if(!isAdmin())f.push('tele_id=eq.'+me().id);else f.push('tele_id=not.is.null');
 const soon=new Date(Date.now()+36e5).toISOString();
 if(S.cq==='due')f.push('contact_state=in.(new,contacting,reached)',`or=(next_action_at.is.null,next_action_at.lte.${soon})`);
 if(S.cq==='later')f.push('contact_state=in.(new,contacting,reached)',`next_action_at=gt.${soon}`);
 if(S.cq==='booked')f.push('contact_state=eq.meeting_booked');
 if(S.cq==='closed')f.push('contact_state=in.(not_interested,unreachable,do_not_contact)');
 try{const r=await api(`clients?select=${CLIENT_SEL}&${f.join('&')}&order=next_action_at.asc.nullsfirst,approved_at.asc&limit=200`);CQ=(r||[]).map(mapClient);CQ.forEach(putClient);drawCalls()}catch(e){fail(e)}}
function drawCalls(){const L=S.lang;if(!$('#cqrows'))return;
 $('#cqrows').innerHTML=CQ.map(c=>`<tr class="click" data-act="client" data-id="${c.id}" tabindex="0"><td><b>${esc(brandL(c,L))}</b><br><span class="note">${esc(t('I')[c.industry]||'')} · ${esc(cityN(c.cityCode)||'')}</span></td>
  <td>${sPill('cs',c.cstate)}</td><td class="n">${c.attempts}</td><td class="nw ${c.next&&new Date(c.next)<new Date()?'red':''}">${c.next?dt(c.next):'—'}</td>
  <td>${esc(contactL(c,L)||'')}<br><span class="note" dir="ltr">${esc(c.phone||'')}</span></td>
  <td class="n nw">${c.phone?`<a class="ibtn" href="tel:${esc(c.phone)}" title="${t('kind_call')}">${ic('tel')}</a>`:''}${['new','contacting','reached'].includes(c.cstate)?`<button class="btn sm pri" data-act="logcall" data-id="${c.id}">${t('logT')}</button>`:''}</td></tr>`).join('')
  ||`<tr><td colspan="6" class="note">${t('noneDue')}</td></tr>`}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-cq]');if(b){S.cq=b.dataset.cq;$$('[data-cq]').forEach(x=>x.classList.toggle('on',x===b));loadCalls()}});

/* ---------- meetings ---------- */
S.mq='upcoming';let MQ=[];
V.meetings=()=>`<div class="chips">${['upcoming','toClose','closed'].map(k=>`<button class="chip ${S.mq===k?'on':''}" data-mq="${k}">${t('m_'+k)}</button>`).join('')}</div><div id="mlist" class="mt"><p class="note">${t('loading')}</p></div>`;
const mStart=m=>new Date(m.starts||slotStart(m.slot)),mEnd=m=>new Date(m.ends);
async function loadMeetings(){const now=new Date().toISOString(),f=[];
 if(!isAdmin())f.push(`or=(sales_id.eq.${me().id},booked_by.eq.${me().id})`);
 if(S.mq==='upcoming')f.push('status=eq.scheduled');if(S.mq==='toClose')f.push('status=eq.scheduled');if(S.mq==='closed')f.push('status=neq.scheduled');
 try{let r=await api(`meetings?select=*,clients(brand_name,brand_name_ar),contacts(id,full_name,full_name_ar,language,contact_phones(phone_e164,is_whatsapp,is_primary))&${f.join('&')}&order=created_at.desc&limit=300`)||[];
  r.forEach(m=>{const p=String(m.slot).replace(/[\[\]()"]/g,'').split(',');m.starts=p[0];m.ends=p[1]});
  if(S.mq==='upcoming')r=r.filter(m=>new Date(m.ends)>=new Date()).sort((a,b)=>new Date(a.starts)-new Date(b.starts));
  if(S.mq==='toClose')r=r.filter(m=>new Date(m.ends)<new Date()).sort((a,b)=>new Date(a.starts)-new Date(b.starts));
  if(S.mq==='closed')r.sort((a,b)=>new Date(b.starts)-new Date(a.starts));
  MQ=r;drawMeetings()}catch(e){fail(e)}}
function drawMeetings(){const L=S.lang,el=$('#mlist');if(!el)return;
 el.innerHTML=MQ.map(m=>{const b=L==='ar'&&m.clients?.brand_name_ar?m.clients.brand_name_ar:m.clients?.brand_name||'',k=m.contacts||{},ph=(k.contact_phones||[]).find(p=>p.is_whatsapp)||{},mine=m.sales_id===me().id||isAdmin()||m.booked_by===me().id;
  return `<div class="card mrow"><div class="mt-when"><b>${dt(m.starts,L,{weekday:'short',day:'numeric',month:'short'})}</b><span>${dt(m.starts,L,{hour:'2-digit',minute:'2-digit'})}–${dt(m.ends,L,{hour:'2-digit',minute:'2-digit'})}</span></div>
   <div class="g"><b><button class="lnk" data-act="client" data-id="${m.client_id}">${esc(b)}</button></b><small>${esc(k.full_name||'')} · ${t('mk_'+m.kind)}${m.location?' · '+esc(m.location):''} · ${esc(uname(m.sales_id))}</small>${m.outcome_note?`<small>${esc(m.outcome_note)}</small>`:''}</div>
   <div class="row">${sPill('ms',m.status)}${m.status==='scheduled'&&mine?`${ph.phone_e164?`<button class="btn sm" data-act="wam" data-id="${m.id}">${ic('wa')}${S.mq==='upcoming'?t('confirmWa'):t('remind')}</button>`:''}
    ${new Date(m.starts)<new Date(Date.now()+9e5)?`<button class="btn sm pri" data-act="mdone" data-id="${m.id}">${t('mDone')}</button><button class="btn sm" data-act="mns" data-id="${m.id}">${t('mNoShow')}</button>`:''}
    <button class="btn sm" data-act="mres" data-id="${m.id}">${t('mResched')}</button><button class="btn sm" data-act="mcan" data-id="${m.id}">${t('mCancel')}</button>`:''}</div></div>`}).join('')||`<div class="card"><p class="note">${t('noMeetings')}</p></div>`}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-mq]');if(b){S.mq=b.dataset.mq;$$('[data-mq]').forEach(x=>x.classList.toggle('on',x===b));loadMeetings()}});
function meetingClose(id,status){const m=MQ.find(x=>x.id===id);if(!m)return;
 $('#ovl').innerHTML=`<form class="modal" id="mF" data-id="${id}" data-st="${status}"><div class="row sp"><h2 style="font-size:20px">${status==='rescheduled'?t('mResched'):t('outcomeT')}</h2><button type="button" class="btn sm" data-act="close">${t('cancel')}</button></div>
  ${status==='rescheduled'?`<label class="f mt2">${t('newTime')}<input type="datetime-local" name="when" required></label>`:''}
  <label class="f mt2">${t('f_notes')}<textarea name="note" maxlength="2000" ${status==='done'?'required minlength="10"':''} placeholder="${status==='done'?t('outcomeNeed'):''}"></textarea></label>
  <p class="aerr" role="alert"></p><div class="row mt"><button class="btn pri" type="submit">${t('save')}</button></div></form>`;$('#ovl').classList.add('show')}
document.addEventListener('submit',e=>{const F=e.target;if(F.id!=='mF')return;e.preventDefault();e.stopImmediatePropagation();const fd=new FormData(F),err=F.querySelector('.aerr'),st=F.dataset.st;
 if(st==='done'&&String(fd.get('note')||'').trim().length<10){err.textContent=t('outcomeNeed');return}
 busy(e.submitter,async()=>{try{await rpc('update_meeting',{p:{id:F.dataset.id,status:st,note:fd.get('note')||null,starts_at:fd.get('when')?new Date(fd.get('when')).toISOString():null}});closeO();toast(t('saved2'));loadMeetings();loadQueue()}
  catch(x){err.textContent=x.code==='23P01'||x.message==='slot_taken'?t('slotTaken'):x.message==='meeting_in_future'?t('m_upcoming'):errText(x)}})},true);

/* ---------- insights (admin) ---------- */
S.ir=30;let IR=null;
V.insights=()=>`<div class="row sp"><div class="chips">${[30,90,365].map(n=>`<button class="chip ${S.ir===n?'on':''}" data-ir="${n}">${t('r'+n)}</button>`).join('')}</div></div><div id="ins" class="mt"><p class="note">${t('loading')}</p></div>`;
async function loadInsights(){try{const to=new Date(),from=new Date(Date.now()-(S.ir-1)*864e5);IR=await rpc('team_report',{p_from:from.toISOString().slice(0,10),p_to:to.toISOString().slice(0,10)});drawInsights()}catch(e){const el=$('#ins');if(el)el.innerHTML=`<p class="aerr">${esc(errText(e))}</p>`}}
document.addEventListener('click',e=>{const b=e.target.closest?.('[data-ir]');if(b){S.ir=+b.dataset.ir;$$('[data-ir]').forEach(x=>x.classList.toggle('on',x===b));loadInsights()}});
function drawInsights(){const d=IR,L=S.lang,el=$('#ins');if(!el||!d)return;const F=d.funnel||{},steps=['collected','approved','contacted','reached','meetings_booked','meetings_done','quotes_sent','won'],mx=Math.max(1,F.collected||0,...steps.map(s=>F[s]||0));
 const tg=d.target||{},pct=tg.target?Math.min(100,Math.round(tg.won/tg.target*100)):0,sla=d.sla||{},P=d.people||[];
 const segT=(rows,lab)=>`<table class="mt2"><thead><tr><th></th><th class="n">${t('col_brands')}</th><th class="n">${t('col_meet')}</th><th class="n">${t('col_wonN')}</th><th class="n">${t('col_wonV')}</th></tr></thead><tbody>${(rows||[]).slice(0,8).map(r=>`<tr><td>${esc(lab(r.key))}</td><td class="n">${num(r.brands)}</td><td class="n">${num(r.meetings)}</td><td class="n">${num(r.won)}</td><td class="n">${money(r.won_value,L)}</td></tr>`).join('')||`<tr><td colspan="5" class="note">—</td></tr>`}</tbody></table>`;
 const reasons=(o,pre)=>{const e=Object.entries(o||{}).sort((a,b)=>b[1]-a[1]),m=Math.max(1,...e.map(x=>x[1]));return e.map(([k,n])=>`<div class="stage"><span>${esc(t(pre+k))}</span><div class="bar"><i style="width:${n/m*100}%"></i></div><span class="v"><b>${num(n)}</b></span></div>`).join('')||`<p class="note">—</p>`};
 const byRole=r=>P.filter(p=>p.role===r);
 const tbl=(rows,cols)=>rows.length?`<table class="stack mt2"><thead><tr><th>${t('col_person')}</th>${cols.map(c=>`<th class="n">${t(c[0])}</th>`).join('')}</tr></thead><tbody>${rows.map(p=>`<tr><td><b>${esc(L==='ar'&&p.name_ar?p.name_ar:p.name)}</b></td>${cols.map(c=>`<td class="n">${c[1](p)}</td>`).join('')}</tr>`).join('')}</tbody></table>`:'';
 const pc=(a,b)=>b?Math.round(a/b*100)+'%':'—';
 el.innerHTML=`<div class="kpis">
  <div class="card kpi lead"><div class="k-t">${t('targetT')}</div><b>${mUI(tg.won||0,L)}</b><div class="bar mt2"><i style="width:${pct}%"></i></div><div class="k-s">${t('targetOf',{a:pct+'%',b:money(tg.target||0,L)})} · ${t('openPipe')} ${money(tg.open_value||0,L)}</div>${isAdmin()?`<button class="lnk mt2" data-act="settarget">${t('setTarget')}</button>`:''}</div>
  ${['review_overdue','first_contact_overdue','followups_overdue','meetings_to_close'].map(k=>`<div class="card kpi"><div class="k-t">${t('sla_'+k)}</div><b class="${(sla[k]||0)>0?'red':''}">${num(sla[k]||0)}</b></div>`).join('')}</div>
 <div class="dgrid"><div class="card"><h2>${t('funnelT')}</h2>${steps.map((s,i)=>`<div class="stage"><span>${t('f_'+s)}</span><div class="bar"><i style="width:${(F[s]||0)/mx*100}%"></i></div><span class="v"><b>${num(F[s]||0)}</b>${i?` <small>${pc(F[s]||0,F[steps[i-1]]||0)}</small>`:''}</span></div>`).join('')}
   <p class="note mt2">${t('wonL')}: <b>${money(F.won_value||0,L)}</b></p></div>
  <div class="card"><h2>${t('qualityT')}</h2><div class="kpis k3">${['high','mid','low'].map(k=>`<div class="kp"><small>${t('q_'+k)}</small><b>${num(d.quality?.bands?.[k]||0)}</b></div>`).join('')}</div><p class="note mt2">${t('col_q')}: <b>${d.quality?.avg??'—'}</b>/100 · ${t('sla_unassigned')}: <b>${num(sla.unassigned||0)}</b></p>
   <h2 class="mt">${t('reasonsRej')}</h2>${reasons(d.reasons?.reject,'rr_')}</div></div>
 <div class="card mt"><h2>${t('peopleT')}</h2>
  ${tbl(byRole('data_entry'),[['col_entered',p=>num(p.entered)],['col_appr',p=>num(p.approved)],['col_rejRate',p=>pc(p.rejections,p.entered)],['col_q',p=>p.avg_quality??'—']])}
  ${tbl(byRole('auditor'),[['col_reviews',p=>num(p.reviews)],['col_revH',p=>p.review_hours??'—']])}
  ${tbl(byRole('tele_sales'),[['col_calls',p=>num(p.calls)],['col_wa',p=>num(p.whatsapps)],['col_reached',p=>num(p.reached)],['col_booked',p=>num(p.booked)],['col_rate',p=>pc(p.booked,p.reached)]])}
  ${tbl(P.filter(p=>['sales','admin'].includes(p.role)),[['col_meet',p=>num(p.meetings)],['col_done',p=>num(p.done)],['col_ns',p=>num(p.no_show)],['col_qs',p=>num(p.quotes_sent)],['col_wonN',p=>num(p.won)],['col_wonV',p=>money(p.won_value,L)]])}</div>
 <div class="card mt"><h2>${t('segT')}</h2><div class="dgrid"><div><h3>${t('segIndustry')}</h3>${segT(d.segments?.industry,k=>t('I')[k]||k)}</div><div><h3>${t('segCity')}</h3>${segT(d.segments?.city,k=>cityN(k)||t('src_unknown'))}</div></div>
  <h3 class="mt">${t('segSource')}</h3>${segT(d.segments?.source,k=>t('src_'+k))}</div>
 <div class="dgrid"><div class="card"><h2>${t('outcomesT')}</h2>${reasons(d.reasons?.outcomes,'oc_')}</div><div class="card"><h2>${t('reasonsLost')}</h2>${reasons(d.reasons?.lost,'lr_')}</div></div>`}
Object.assign(T.en,{lr_price:'Price',lr_timing:'Timing',lr_no_budget:'No budget',lr_competitor:'Went with a competitor',lr_no_response:'Stopped responding',lr_not_fit:'Not a fit',lr_in_house:'Doing it in-house',lr_other:'Other',targetPrompt:'New target (SAR)'});
Object.assign(T.ar,{lr_price:'السعر',lr_timing:'التوقيت',lr_no_budget:'لا توجد ميزانية',lr_competitor:'اختار منافساً',lr_no_response:'توقف عن الرد',lr_not_fit:'غير مناسب',lr_in_house:'ينفذها داخلياً',lr_other:'أخرى',targetPrompt:'التارجت الجديد (ريال)'});

/* ---------- actions ---------- */
document.addEventListener('click',async e=>{const a=e.target.closest?.('[data-act]');if(!a)return;const act=a.dataset.act;
 if(act==='bfadd'){if(!BF)return;if(a.dataset.what==='branch')BF.branches.push(newBranch());if(a.dataset.what==='contact')BF.contacts.push(newContact());
  if(a.dataset.what==='phone')BF.contacts[+a.dataset.i].phones.push({phone:'',country:'SA',is_whatsapp:true,is_primary:false});drawBF();return}
 if(act==='bfdel'){if(!BF)return;const p=a.dataset.path.split('.'),i=+p.pop();let o=BF;p.forEach(k=>o=o[isNaN(k)?k:+k]);o.splice(i,1);drawBF();bfCheck();return}
 if(act==='review'){e.stopImmediatePropagation();openReview(a.dataset.id);return}
 if(act==='submitb'){e.stopImmediatePropagation();busy(a,async()=>{try{await rpc('submit_brand',{p_id:a.dataset.id});toast(t('submitted2'));closeO();await ensureFresh(a.dataset.id);afterBrandChange()}
  catch(x){if(x.message==='not_ready'){let m=[];try{m=JSON.parse(x.details||'[]')}catch(z){}toast(t('notReady')+' '+m.map(k=>t('miss_'+k)).join(' · '))}else fail(x)}});return}
 if(act==='logcall'){e.stopImmediatePropagation();openLog(a.dataset.id);return}
 if(act==='bookm'){e.stopImmediatePropagation();openBook(a.dataset.id);return}
 if(act==='wa'){e.stopImmediatePropagation();openWa(a.dataset.cid,a.dataset.k,a.dataset.p);return}
 if(act==='wam'){const m=MQ.find(x=>x.id===a.dataset.id);if(!m)return;const k=m.contacts||{},ph=(k.contact_phones||[]).find(p=>p.is_whatsapp);const lang=k.language||'ar';
  openWa(m.client_id,k.id,ph?.phone_e164||'',S.mq==='upcoming'&&new Date(m.starts)-Date.now()>864e5?'meeting_confirm':'meeting_reminder',{date:dt(m.starts,lang,{weekday:'long',day:'numeric',month:'long'}),time:dt(m.starts,lang,{hour:'2-digit',minute:'2-digit'}),sales:uname(m.sales_id,lang),location:m.location||''});return}
 if(act==='mdone')meetingClose(a.dataset.id,'done');
 if(act==='mns')busy(a,async()=>{try{await rpc('update_meeting',{p:{id:a.dataset.id,status:'no_show'}});loadMeetings();loadQueue()}catch(x){fail(x)}});
 if(act==='mcan')meetingClose(a.dataset.id,'cancelled');
 if(act==='mres')meetingClose(a.dataset.id,'rescheduled');
 if(act==='assign'){e.stopImmediatePropagation();busy(a,async()=>{try{await rpc('assign_brands',{p_ids:[a.dataset.id],p_tele:$('#asT').value||null,p_owner:$('#asS').value||null});toast(t('assigned'));await ensureFresh(a.dataset.id);openClient(a.dataset.id);afterBrandChange()}catch(x){fail(x)}});return}
 if(act==='settarget'){const v=window.prompt(t('targetPrompt'),IR?.target?.target||50000);if(v==null)return;const n=Math.round(+String(v).replace(/[^\d.]/g,''));if(!(n>=0))return;
  try{await api(`organizations?id=eq.${qv(S.org.id)}`,{method:'PATCH',body:{sales_target:n}});loadInsights()}catch(x){fail(x)}}
},true);

/* routes that load their own data after render */
const _render=render;
render=function(){_render();if(S.view==='review')loadReview();if(S.view==='calls')loadCalls();if(S.view==='meetings')loadMeetings();if(S.view==='insights')loadInsights()};
