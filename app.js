// ضع إعدادات مشروعك من Firebase هنا
const config={apiKey:"AIzaSyCUpD-JXENjApH0UbTb0SGmf95eHctpxVE",authDomain:"connect-8b5f3.firebaseapp.com",projectId:"connect-8b5f3",storageBucket:"connect-8b5f3.firebasestorage.app",messagingSenderId:"317730157874",appId:"1:317730157874:web:c47f3f3459f3d54246532b"};
const ADMIN_EMAIL="learoussi@gmail.com"; // الإيميل الوحيد للإدارة (يجب أن يكون مفعّلاً)
const isAdm=x=>!!x&&String(x.email||'').toLowerCase()===ADMIN_EMAIL;
const AUTH_ERR={'auth/user-not-found':'لا يوجد حساب بهذا الإيميل','auth/wrong-password':'كلمة السر غير صحيحة','auth/invalid-credential':'الإيميل أو كلمة السر غير صحيحة','auth/invalid-email':'صيغة الإيميل غير صحيحة','auth/too-many-requests':'محاولات كثيرة، حاول لاحقاً','auth/email-already-in-use':'هذا الإيميل مسجل مسبقاً','auth/weak-password':'كلمة السر ضعيفة (6 أحرف على الأقل)','auth/missing-password':'اكتب كلمة السر'};
firebase.initializeApp(config);
const auth=firebase.auth(),db=firebase.firestore(),F=firebase.firestore.FieldValue;
const $=s=>document.querySelector(s),v=s=>$(s).value.trim();
// الاسم الظاهر يُقارن بعد التنظيف: بدون فراغات زائدة وبأحرف صغيرة
const normName=s=>String(s||'').trim().replace(/\s+/g,' ').toLowerCase();
let signingUp=false;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);

// أيقونات (مسارات SVG)
const IC={
  pen:'M4 20l1-4L16 5l3 3L8 19z',
  img:'M4 6h16v13H4zM4 16l5-5 4 4 2-2 5 5M15 9.5a1.5 1.5 0 1 0 .1 0',
  users:'M9 4a4 4 0 1 0 .1 0M2 21c0-4 3-7 7-7s7 3 7 7M17 5a3 3 0 0 1 0 6M18 14c3 1 4 3 4 7',
  shield:'M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z',
  out:'M14 4h5v16h-5M10 8l-4 4 4 4M6 12h9',
  mute:'M4 9h4l5-4v14l-5-4H4zM17 9l5 6M22 9l-5 6',
  ban:'M5.6 5.6l12.8 12.8M12 3a9 9 0 1 0 .1 0',
  msg:'M4 5h16v11H9l-5 4z',
  user:'M12 11a4 4 0 1 0 .1 0M4 21c0-4 4-6 8-6s8 2 8 6',
  plus:'M12 5v14M5 12h14',
  ok:'M5 12l4 4 10-10',
  x:'M6 6l12 12M18 6L6 18',
  trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
};
const ico=d=>`<span class="gic"><svg viewBox="0 0 24 24"><path d="${d}"/></svg></span>`;
// صف قابل للنقر في القوائم
const gi=(a,id,d,t,sub='',cls='',end='')=>`<button class="gi ${cls}" data-a="${a}" data-id="${esc(id)}">${d?ico(d):''}<span class="gt"><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span>${end}</button>`;
// صف غير قابل للنقر (يحوي أزراراً)
const ritem=(inner,cls='')=>`<div class="gi ${cls}">${inner}</div>`;
const sec=(label,body)=>`<section>${label?`<h4 class="gl">${label}</h4>`:''}<div class="gcard">${body}</div></section>`;
const kv=(k,val)=>`<div class="gi"><span class="gt"><small>${k}</small><b>${val}</b></span></div>`;

const toast=t=>{$('#toast').textContent=t;setTimeout(()=>$('#toast').textContent='',3500)};
// إشعار داخل التطبيق ينزلق من الأعلى، ويفتح الشاشة المعنية عند الضغط عليه
function banner(t,a,id){
  const el=document.createElement('button');
  el.className='banner';
  el.innerHTML='<span class="bn-ic">🔔</span><span class="bn-t"></span>';
  el.querySelector('.bn-t').textContent=t;
  document.body.appendChild(el);
  requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('show')));
  const close=()=>{el.classList.remove('show');setTimeout(()=>el.remove(),500)};
  el.onclick=()=>{close();if(a&&A[a])A[a](id)};
  setTimeout(close,4500);
}
const notify=(t,a,id)=>{banner(t,a,id);if(localStorage.notif!=='off'&&document.hidden&&window.Notification?.permission==='granted')navigator.serviceWorker.ready.then(r=>r.showNotification('Connect',{body:t}))};
addEventListener('unhandledrejection',e=>toast('تعذّر: '+(e.reason?.code||e.reason?.message||'خطأ')));
document.documentElement.className=localStorage.theme==='light'?'light':'';
navigator.serviceWorker?.register('sw.js');
addEventListener('beforeinstallprompt',e=>{e.preventDefault();installer=e});

const B=(a,t,id='')=>`<button data-a="${a}" data-id="${esc(id)}">${t}</button>`;
const I=(a,d)=>`<button class="ic" data-a="${a}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg></button>`;
const av=p=>p?.startsWith('data:image/')?`<img class="av" src="${esc(p)}">`:'';
const face=p=>av(p)||'<span class="av">👤</span>';
const nm=id=>esc(U[id]?.name||'مستخدم محذوف');
const inp=(id,ph,type='text')=>`<input id="${id}" type="${type}" placeholder="${ph}">`;
const rel=id=>R.find(r=>r.ids.includes(id));

let me,U={},G=[],R=[],D=[],REP=[],BANS=new Set(),RET=30,INV=[],invF=true;
let tab='groups',subs=[],chatOff,installer,sub='in',adding=false,info=false,sheet=null;
let path,msgs={},reply=null;
let rec=null,micBusy=false,tick,tm;

const head=(t,plus)=>{delete $('#title').dataset.a;$('#back').hidden=true;$('#title').textContent=t;$('#plus').hidden=!plus};
let skipPush=false;
const anim=(c='in')=>{const m=$('#view');m.className='';void m.offsetWidth;m.className=c;if(!skipPush&&(c==='in'||c==='fwd'||c==='gin')){try{history.pushState({a:1},'')}catch{}}};
// زر الرجوع في الهاتف: يغلق النافذة المفتوحة أولاً، ثم يرجع خطوة داخل التطبيق
window.addEventListener('popstate',()=>{skipPush=true;try{if(!$('#ov').hidden)hide();else A.back()}finally{skipPush=false}});
const show=f=>{$('#ov').className='';sheet=f;$('#ov').innerHTML='<div class="card">'+f()+'</div>';$('#ov').hidden=false};
const hide=()=>{sheet=null;$('#ov').hidden=true};
const back=a=>{$('#back').hidden=false;$('#back').dataset.a=a};
const sw=(a,t,on)=>`<button data-a="${a}" role="switch" aria-checked="${!!on}">${t}<span class="switch${on?' on':''}"><i></i></span></button>`;
const stop=()=>{if(rec){rec.discard=true;rec.stop()}chatOff?.();chatOff=null;info=false;hide();document.body.classList.remove('chat')};
const gr=()=>G.find(g=>'groups/'+g.id===path);
const title=()=>{const g=gr();if(g){$('#title').innerHTML=(av(g.photo)||'<span class="av">👥</span>')+esc(g.name);$('#title').dataset.a='info'}};
const refresh=()=>{if(sheet&&sheet.live)$('#ov .card').innerHTML=sheet()};

auth.onAuthStateChanged(async u=>{
  subs.forEach(f=>f());subs=[];stop();me=u;REP=[];BANS=new Set();
  document.body.classList.toggle('auth',!u);
  if(!u){$('#nav').innerHTML='';return login()}
  if((await db.doc('bans/'+u.uid).get()).exists){toast('هذا الحساب محظور');return auth.signOut()}
  if(!signingUp&&!(await db.doc('users/'+u.uid).get()).exists){toast('هذا الحساب غير مكتمل، أنشئ حساباً جديداً');return auth.signOut()}
  // بعد تغيير الإيميل: حرر القديم وسجل الجديد
  const p=db.doc(`users/${u.uid}/private/info`),old=(await p.get()).data()?.email;
  if(old&&old!==u.email){await db.doc('emails/'+old).delete();await db.doc('emails/'+u.email).set({uid:u.uid});await p.update({email:u.email})}
  subs.push(db.doc('settings/global').onSnapshot(s=>{RET=s.data()?.days??30;draw()},()=>{}));
  subs.push(db.collection('users').onSnapshot(s=>{U={};s.forEach(d=>U[d.id]=d.data());draw()}));
  let first=true,gf=true,rf=true;
  subs.push(db.collection('requests').where('ids','array-contains',u.uid).onSnapshot(s=>{
    R=s.docs.map(d=>({id:d.id,...d.data()}));
    if(!first&&s.docChanges().some(c=>c.type==='added'&&c.doc.data().to===u.uid))notify('طلب صداقة جديد','goreq');first=false;draw()}));
  subs.push(db.collection('invites').where('to','==',u.uid).onSnapshot(s=>{
    INV=s.docs.map(d=>({id:d.id,...d.data()}));
    if(!invF)s.docChanges().forEach(c=>{if(c.type==='added'&&!c.doc.metadata.hasPendingWrites){const i=c.doc.data();notify((U[i.from]?.name||'شخص')+' دعاك للانضمام إلى '+i.gname,'goinv',c.doc.id)}});
    invF=false;draw();
  }));
  if(isAdm(u)){
    subs.push(db.collection('reports').onSnapshot(s=>{
      REP=s.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>(b.at||0)-(a.at||0));
      if(!rf&&s.docChanges().some(c=>c.type==='added'))notify('بلاغ جديد');rf=false;draw()}));
    subs.push(db.collection('bans').onSnapshot(s=>{BANS=new Set(s.docs.map(d=>d.id));draw()}));
  }
  const last=s=>{const cur=chatOff?path:null;s.docChanges().forEach(c=>{const d=c.doc.data();if(c.type!=='removed'&&!c.doc.metadata.hasPendingWrites&&d.last&&d.last.by!==u.uid&&Date.now()-d.last.at<15000&&(d.members||d.ids).includes(u.uid)&&c.doc.ref.path!==cur)notify(d.name?'رسالة جديدة في '+d.name:'رسالة من '+(U[d.last.by]?.name||''))})};
  subs.push(db.collection('groups').onSnapshot(s=>{G=s.docs.map(d=>({id:d.id,members:[],pending:[],muted:[],banned:[],approval:false,...d.data()}));if(!gf)last(s);gf=false;draw()}));
  subs.push(db.collection('dms').where('ids','array-contains',u.uid).onSnapshot(s=>{D=s.docs.map(d=>({id:d.id,...d.data()}));last(s);draw()}));
  const N=(id,t,d)=>`<button data-a="tab" data-id="${id}" aria-label="${t}" title="${t}" class="${id===tab?'on':''}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg></button>`;
  $('#nav').innerHTML=N('groups','الرئيسية','M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10')+N('recent','الأخيرة','M12 7v5l3 2M12 3a9 9 0 1 0 .1 0')+N('search','بحث','M11 4a7 7 0 1 0 .1 0M16 16l5 5')+N('friends','الأصدقاء','M9 4a4 4 0 1 0 .1 0M2 21c0-4 3-7 7-7s7 3 7 7M17 5a3 3 0 0 1 0 6M18 14c3 1 4 3 4 7')+N('notes','الإشعارات','M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4')+N('set','حسابي','M12 3a5 5 0 1 0 .1 0M4 21c0-4 4-6 8-6s8 2 8 6')+(isAdm(me)?N('admin','الإدارة','M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z'):'');
});

function login(reg){
  head('');document.body.classList.add('auth');
  $('#view').innerHTML='<div class="welcome"><div class="rings"><i></i><i></i></div><h1>'+(reg?'أنشئ حسابك':'أهلاً بعودتك')+'</h1><p>'+(reg?'اختر يوزر ليجدك أصدقاؤك':'سجّل دخولك لتكمل محادثاتك')+'</p><div class="seg">'
  +`<button data-a="tolog" class="${reg?'':'on'}">دخول</button><button data-a="toreg" class="${reg?'on':''}">حساب جديد</button></div>`
  +(reg?inp('name','اسمك الظاهر')+inp('user','اليوزر (بالإنجليزية)'):'')+inp('email','الجيميل','email')+inp('pw','كلمة المرور','password')
  +(reg?inp('age','العمر','number')+'<select id="gender"><option>ذكر</option><option>أنثى</option></select>'+B('up','إنشاء الحساب'):B('in','دخول'))+'</div>';
}

function draw(){
  badges();
  refresh();
  if(me&&info)return showInfo();
  if(me&&chatOff)title();
  if(!me||chatOff||document.activeElement?.tagName==='INPUT')return;
  let h='';
  head({recent:'الأخيرة',groups:'المجموعات',search:'بحث',friends:'الأصدقاء',set:'حسابي',admin:'الإدارة',notes:'الإشعارات'}[tab],tab==='groups');
  const person=id=>{const r=rel(id);return `<div class="row">${face(U[id]?.photo)}<div class="who"><b>${nm(id)}</b><small><bdi dir="ltr">@${esc(U[id]?.username)}</bdi></small></div>${!r?B('add','إضافة',id):r.ok?B('dm','مراسلة',id)+B('unf','إزالة',r.id):r.from===me.uid?B('unf','إلغاء الطلب',r.id):B('acc','قبول',r.id)+B('unf','رفض',r.id)}</div>`};

  if(tab==='groups')h=(adding?'<div class="sheet">'+inp('gname','اسم المجموعة')+B('newg','إنشاء')+'</div>':'')+inp('q','ابحث عن مجموعة')+G.map(g=>{
    const st=g.members.includes(me.uid)?B('open','دخول',g.id):g.banned.includes(me.uid)?'<small class="st">محظور</small>':g.pending.includes(me.uid)?'<small class="st">بانتظار الموافقة</small>':B('join','انضمام',g.id);
    return `<div class="row item">${av(g.photo)||'<span class="av">👥</span>'}<b>${esc(g.name)}</b>${st}</div>`}).join('');

  if(tab==='search')h=inp('q','اسم أو يوزر، أو الإيميل كاملاً')+B('mail','بحث بالإيميل')+Object.keys(U).filter(i=>i!==me.uid).map(i=>`<div class="item">${person(i)}</div>`).join('');

  if(tab==='friends'){
    const other=r=>r.ids.find(i=>i!==me.uid);
    const L={in:['الطلبات',R.filter(r=>!r.ok&&r.to===me.uid).map(other)],out:['المرسلة',R.filter(r=>!r.ok&&r.from===me.uid).map(other)],sug:['اقتراحات',Object.keys(U).filter(i=>i!==me.uid&&!rel(i)).slice(0,20)],fr:['أصدقائي',R.filter(r=>r.ok).map(other)]};
    h='<div class="seg subseg">'+Object.entries(L).map(([k,[t,a]])=>`<button data-a="sub" data-id="${k}" class="${k===sub?'on':''}">${t}${a.length?'<i class="cnt">'+a.length+'</i>':''}</button>`).join('')+'</div>'+(L[sub][1].map(person).join('')||'<p class="empty">لا يوجد أحد هنا</p>');
  }

  if(tab==='recent')h=recentIds().map(id=>G.find(g=>g.id===id&&g.members.includes(me.uid))).filter(Boolean).map(g=>`<button class="item-btn" data-a="open" data-id="${g.id}">${av(g.photo)||'<span class="av">👥</span>'}<b>${esc(g.name)}</b><small>${g.members.length} عضو</small></button>`).join('')||'<p class="empty">لم تدخل أي مجموعة بعد</p>';
  if(tab==='notes')h=notes().map(x=>`<button class="item-btn note" data-a="${x.a}" data-id="${esc(x.id)}">${x.t}<b>${x.n}</b></button>`).join('')||'<p class="empty">لا توجد إشعارات جديدة</p>';

  if(tab==='set'){const I_=U[me.uid]||{};
    const row=(a,t)=>`<button data-a="${a}">${t}</button>`;
    h=`<div class="hero">${face(I_.photo)}<h3>${esc(I_.name)}</h3><p dir="ltr">@${esc(I_.username)}</p></div><div class="list">`+row('myphoto','تغيير الصورة')+row('myname','تغيير الاسم')+'</div><div class="sheet">'+inp('cur','كلمة السر الحالية','password')+inp('npw','كلمة سر جديدة','password')+row('cpw','تغيير كلمة السر')+'</div><div class="sheet">'+inp('nmail','إيميل جديد','email')+row('cmail','تغيير الإيميل')+'</div><div class="list low">'+sw('theme','الوضع الليلي',!document.documentElement.classList.contains('light'))+sw('notif','الإشعارات',localStorage.notif!=='off'&&window.Notification?.permission==='granted')+row('install','تثبيت على الشاشة الرئيسية')+row('micperm','تفعيل الميكروفون')+'</div><div class="list">'+row('out','تسجيل الخروج')+'</div>'}

  if(tab==='admin'&&isAdm(me)){
    const L=[[1,'يوم'],[7,'أسبوع'],[30,'شهر'],[90,'٣ أشهر'],[365,'سنة'],[0,'دائماً']];
    const others=Object.keys(U).filter(i=>i!==me.uid);
    h=sec('مدة بقاء الرسائل',`<div class="pad"><p class="hint">تُحذف الرسائل تلقائياً بعد المدة المختارة، وتنطبق على كل المحادثات.<br>الإعداد الحالي: <b>${RET?'بعد '+RET+' يوم':'لا تُحذف أبداً'}</b></p><div class="seg">${L.map(([n,t])=>`<button data-a="setret" data-id="${n}" class="${RET===n?'on':''}">${t}</button>`).join('')}</div></div>`)
    +sec(`البلاغات (${REP.length})`,REP.length?REP.map(repCard).join(''):'<p class="empty">لا توجد بلاغات</p>')
    +sec(`الأشخاص (${others.length})`,others.map(i=>personAdmin(i)).join('')||'<p class="empty">لا يوجد أشخاص</p>')
    +sec(`المجموعات (${G.length})`,G.map(g=>ritem(`<span class="gt"><b>${esc(g.name)}</b><small>${g.members.length} عضو</small></span>${B('delg','حذف',g.id)}`)).join('')||'<p class="empty">لا توجد مجموعات</p>');
  }
  $('#view').className='';
  $('#view').innerHTML=h;
  requestAnimationFrame(()=>{slideInd($('#nav'));const sb=document.querySelector('[data-a="sub"]');if(sb)slideInd(sb.parentElement)});
}
// مؤشر متحرك ينزلق تحت التبويب النشط (شريط الأسفل وتبويبات الأعلى)
function slideInd(box){
  if(!box)return;
  box.style.position=box.style.position||'relative';
  let ind=box.querySelector(':scope>.ind');
  if(!ind){ind=document.createElement('span');ind.className='ind';box.prepend(ind)}
  const on=box.querySelector('.on');
  if(!on){ind.style.opacity=0;return}
  ind.style.opacity=1;
  const bx=box.getBoundingClientRect(),r=on.getBoundingClientRect();
  ind.style.width=r.width+'px';ind.style.height=r.height+'px';
  ind.style.transform=`translate(${r.left-bx.left}px,${r.top-bx.top}px)`;
}

const repCard=r=>`<div class="rep"><div class="quote">${esc(r.text)}</div><p>بلّغ عنه: <b>${nm(r.uid)}</b> <bdi dir="ltr">@${esc(U[r.uid]?.username)}</bdi></p><p>المُبلِّغ: ${nm(r.by)}</p><div class="acts">${B('delm','حذف الرسالة',r.id)}${B('ban','حظر',r.uid)}${B('purge','حذف الحساب',r.uid)}${B('delr','تجاهل',r.id)}</div></div>`;
const personAdmin=i=>ritem(`<span class="gt"><b>${nm(i)}</b><small><bdi dir="ltr">@${esc(U[i]?.username)}</bdi>${BANS.has(i)?' · محظور':''}</small></span>${BANS.has(i)?B('unban','رفع الحظر',i):B('ban','حظر',i)}${B('purge','حذف الحساب',i)}`);

function notes(){
  const o=seen(),a=[];
  R.forEach(r=>{if(!r.ok&&r.to===me.uid)a.push({n:1,t:nm(r.from)+' أرسل لك طلب صداقة',a:'goreq',id:r.from});if(r.ok&&r.from===me.uid&&r.at&&!o['acc'+r.id])a.push({n:1,t:nm(r.to)+' قبل طلب صداقتك',a:'goacc',id:r.to})});
  G.filter(g=>g.owner===me.uid).forEach(g=>g.pending.forEach(i=>a.push({n:1,t:nm(i)+' يريد الانضمام إلى '+esc(g.name),a:'goinfo',id:g.id})));
  INV.forEach(i=>a.push({n:1,t:nm(i.from)+' دعاك للانضمام إلى '+esc(i.gname),a:'goinv',id:i.id}));
  if(isAdm(me)&&REP.length)a.push({n:REP.length,t:'بلاغات تنتظر مراجعتك',a:'goadmin',id:''});
  chats().forEach(c=>{const n=(c.last?.n||0)-(o[c.p]||0);if(n>0&&c.last.by!==me.uid)a.push({n,t:c.name?'رسائل جديدة في '+esc(c.name):'رسائل من '+nm(c.last.by),a:c.name?'open':'dm',id:c.name?c.id:c.last.by})});
  return a.filter(x=>localStorage['rd'+x.a+x.id]!=='1');
}
const recentIds=()=>{try{return JSON.parse(localStorage['recent'+me.uid]||'[]')}catch{return[]}};
const seen=()=>{try{return JSON.parse(localStorage['seen'+me.uid]||'{}')}catch{return{}}};
const mark=(k,n)=>{const o=seen();o[k]=n;try{localStorage['seen'+me.uid]=JSON.stringify(o)}catch{}};
const friendsOf=()=>R.filter(r=>r.ok&&r.ids.includes(me.uid)).map(r=>r.ids.find(x=>x!==me.uid)).filter(x=>U[x]).map(uid=>({uid,...U[uid]}));
const chats=()=>[...G.filter(g=>g.members.includes(me.uid)).map(g=>({...g,p:'groups/'+g.id})),...D.map(d=>({...d,p:'dms/'+d.id}))];
function badges(){
  if(!me)return;
  if(chatOff){const c=chats().find(c=>c.p===path);if(c?.last?.n&&seen()[path]!==c.last.n)mark(path,c.last.n)}
  const a=notes(),sum=f=>a.filter(f).reduce((t,x)=>t+x.n,0),v={notes:sum(()=>true),friends:sum(x=>x.a==='goreq'),groups:sum(x=>x.a==='open'),admin:sum(x=>x.a==='goadmin')};
  document.querySelectorAll('#nav button').forEach(b=>v[b.dataset.id]?b.dataset.n=v[b.dataset.id]:delete b.dataset.n);
}

function open(p){
  stop();path=p;if(p.startsWith('groups/')){const id=p.slice(7),r=recentIds().filter(x=>x!==id);r.unshift(id);try{localStorage['recent'+me.uid]=JSON.stringify(r.slice(0,30))}catch{}}const g=gr();head(g?'المجموعة':'محادثة');
  document.body.classList.add('chat');title();
  back('back');
  requestAnimationFrame(()=>anim('gin'));
  $('#view').innerHTML='<div id="msgs"></div><div id="rp" hidden></div>'
   +'<div id="recb" hidden><i></i>يسجّل <b class="t">00:00</b><span>· اضغط الميكروفون للإرسال</span></div>'
   +'<div class="bar">'+I('send','M12 20V5M6 11l6-6 6 6')+I('mic','M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3')+'<div class="pill"><input id="text" placeholder="اكتب رسالة..."></div>'+I('cam','M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM9 8.5a1 1 0 1 0 .1 0M20 15l-5-5L5 20')+'</div>';
  reply=null;
  if(RET>0)db.collection(p+'/messages').where('at','<',Date.now()-RET*864e5-6e4).limit(200).get().then(q=>q.forEach(d=>d.ref.delete().catch(()=>{}))).catch(()=>{});
  chatOff=db.collection(p+'/messages').orderBy('at').limitToLast(50).onSnapshot(s=>{
    msgs={};
    $('#msgs').innerHTML=s.docs.map(d=>{
      const m=msgs[d.id]=d.data(),mine=m.uid===me.uid,u=U[m.uid]||{},c={};
      Object.values(m.re||{}).forEach(e=>c[e]=(c[e]||0)+1);
      const body=m.img?.startsWith('data:image/')?`<img src="${esc(m.img)}">`:m.audio?.startsWith('data:audio/')?`<audio controls src="${esc(m.audio)}"></audio>`:`<span class="txt">${esc(m.text)}</span>`;
      const gNick=path.startsWith('groups/')?gr()?.nicks?.[m.uid]:'';const head_=mine?'':`<button class="mwho" data-a="who" data-id="${m.uid}" aria-label="الملف">${face(u.photo)}</button>`;const nameLine=mine?'':`<span class="mname">${gNick?esc(gNick):nm(m.uid)}<small><bdi dir="ltr">@${esc(u.username)}</bdi></small></span>`;
      const chips=Object.entries(c).map(([e,n])=>`<button class="chip${m.re?.[me.uid]===e?' mine':''}" data-a="re" data-id="${d.id}">${esc(e)}${n>1?' '+n:''}</button>`).join('');
      return `<div class="mrow${mine?' me':''}" data-m="${d.id}">${head_}<div class="mcol">${nameLine}<div class="bubble">${m.reply?`<blockquote>${esc(m.reply)}</blockquote>`:''}${body}<time>${new Date(m.at).toLocaleTimeString('ar-u-nu-latn',{hour:'2-digit',minute:'2-digit'})}${m.edited?' · معدلة':''}</time>${chips}</div></div></div>`;
    }).join('');
    scrollTo(0,1e9)});
}

function showInfo(){
  const g=gr();if(!g||!g.members.includes(me.uid))return A.back();
  const own=g.owner===me.uid;
  head('إعدادات المجموعة');
  back('chat');
  $('#view').innerHTML=`<div class="hero">${av(g.photo)||'<span class="av">👥</span>'}<h3>${esc(g.name)}</h3><p>${g.members.length} عضو${own?' · أنت المنشئ':''}</p></div>`
  +sec('المجموعة',gi('rename','',IC.pen,'تغيير الاسم')+gi('photo','',IC.img,'تغيير الصورة')+gi('nick','',IC.users,'كنيتي في المجموعة',esc(g.nicks?.[me.uid]||'بدون كنية')))
  +sec('الأعضاء',gi('members','',IC.users,'الأعضاء',`${g.members.length} عضو`)
    +(own?gi('appr','',IC.shield,'موافقة المسؤول','الانضمام يحتاج قبولك','',`<span class="switch${g.approval?' on':''}"><i></i></span>`):''))
  +sec('الدعوات',gi('invlist','',IC.users,'دعوة أصدقاء',`${friendsOf().filter(f=>!g.members.includes(f.uid)).length} متاح`))
  +(own&&g.pending.length?sec('طلبات الانضمام',g.pending.map(i=>ritem(`${face(U[i]?.photo)}<span class="gt"><b>${nm(i)}</b><small><bdi dir="ltr">@${esc(U[i]?.username)}</bdi></small></span>${B('ok','قبول',i)}${B('no','رفض',i)}`)).join('')):'')
  +(own&&g.banned.length?sec('المحظورون من المجموعة',g.banned.map(i=>ritem(`${face(U[i]?.photo)}<span class="gt"><b>${nm(i)}</b></span>${B('gunban','رفع الحظر',i)}`)).join('')):'')
  +(own?'':sec('',gi('leave','',IC.out,'مغادرة المجموعة','','danger')))+(own||isAdm(me)?sec('',gi('delgroup','','M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13','حذف المجموعة','','danger')):'');
}

function memberList(){
  const g=gr();if(!g)return'';
  return `<h3>الأعضاء (${g.members.length})</h3><div class="gcard">`+g.members.map(i=>`<button class="gi" data-a="who" data-id="${i}">${face(U[i]?.photo)}<span class="gt"><b>${nm(i)}</b><small><bdi dir="ltr">@${esc(U[i]?.username)}</bdi>${i===g.owner?' · المنشئ':''}${g.muted.includes(i)?' · مكتوم':''}</small></span></button>`).join('')+'</div>'+`<div class="sbtns">${B('close','إغلاق')}</div>`;
}
memberList.live=true;

function profile(id){
  const g=gr(),u=U[id]||{},r=rel(id),own=g?.owner===me.uid,inG=!!g?.members.includes(id);
  const st=!r?'لا توجد علاقة':r.ok?'أصدقاء':r.from===me.uid?'طلب صداقة مُرسل':'طلب صداقة وارد';
  let acts='';
  if(id!==me.uid){
    if(r?.ok)acts+=gi('dm',id,IC.msg,'مراسلة');
    else if(!r)acts+=gi('add',id,IC.plus,'إضافة صديق');
    else if(r.to===me.uid)acts+=gi('acc',r.id,IC.ok,'قبول طلب الصداقة')+gi('unf',r.id,IC.x,'رفض الطلب','','danger');
  }
  if(own&&inG&&id!==me.uid)acts+=gi('mute',id,IC.mute,g.muted.includes(id)?'إلغاء الكتم':'كتم في المجموعة')+gi('gban',id,IC.ban,'حظر من المجموعة','','danger')+gi('kick',id,IC.out,'إزالة من المجموعة','','danger')+gi('delmsgs',id,'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13','حذف رسائله في المجموعة','','danger');
  return `<div class="hero">${face(u.photo)}<h3>${nm(id)}</h3><p dir="ltr">@${esc(u.username)}</p></div>`
   +sec('فحص الحساب',kv('الجنس',esc(u.gender||'غير محدد'))+kv('العلاقة بك',st)+(inG?kv('في هذه المجموعة',g.owner===id?'المنشئ':'عضو')+(g.muted.includes(id)?kv('الحالة','مكتوم في المجموعة'):''):''))
   +(acts?sec('إجراءات',acts):'')
   +`<div class="sbtns">${B('members','رجوع')}${B('close','إغلاق')}</div>`;
}

function msgMenu(id){
  const m=msgs[id];if(!m)return;const mine=m.uid===me.uid;
  const it=(a,t,d,c='')=>`<button class="item-btn ${c}" data-a="${a}" data-id="${id}"><svg viewBox="0 0 24 24"><path d="${d}"/></svg>${t}</button>`;
  show(()=>'<div class="rx">'+['❤️','😂','😮','😢','🔥','👏'].map(e=>`<button data-a="re" data-id="${id}">${e}</button>`).join('')+'</div>'
  +it('rep_','رد','M9 7l-5 5 5 5M4 12h10a6 6 0 0 1 6 6v1')
  +(m.text?it('copy','نسخ','M9 9h11v11H9zM5 15H4V4h11v1'):'')
  +(mine&&m.text?it('edit','تعديل','M4 20l1-4L16 5l3 3L8 19z'):'')
  +(mine||gr()?.owner===me.uid?it('del','حذف','M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13','danger'):'')
  +(mine?'':it('rep','إبلاغ','M5 21V4h13l-3 4 3 4H5','danger')));
  $('#ov').className='center';
}
let press;
document.addEventListener('pointerdown',e=>{const m=e.target.closest('[data-m]');if(m&&!e.target.closest('button,audio'))press=setTimeout(()=>msgMenu(m.dataset.m),450)});
['pointerup','pointercancel','scroll'].forEach(n=>addEventListener(n,()=>clearTimeout(press),true));
document.addEventListener('contextmenu',e=>{const m=e.target.closest('[data-m]');if(m){e.preventDefault();clearTimeout(press);msgMenu(m.dataset.m)}});

async function send(data){
  await db.collection(path+'/messages').add({uid:me.uid,at:Date.now(),...(reply?{reply}:{}),...data});
  reply=null;if($('#rp'))$('#rp').hidden=true;
  await db.doc(path).set({last:{by:me.uid,at:Date.now(),n:F.increment(1)}},{merge:true});
}
// الصور تُضغط وتحفظ داخل Firestore (مجاناً)
function pick(done,size=800){const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>{const i=new Image();i.onload=()=>{const k=Math.min(1,size/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);done(c.toDataURL('image/jpeg',.6))};i.src=URL.createObjectURL(f.files[0])};f.click()}
async function gset(data,what){await db.doc(path).update(data);if(what)await send({text:'غيّر '+what})}

// ---- التسجيل الصوتي ----
const paintRec=on=>{
  const b=$('#recb'),m=$('[data-a=mic]');clearInterval(tick);
  if(b)b.hidden=!on;m?.classList.toggle('rec',on);
  if(on){const t0=Date.now();tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000),t=$('#recb .t');if(t)t.textContent=String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0')},500)}
};

const A={
  toreg:()=>login(true),
  tolog:()=>login(),
  myphoto:()=>pick(photo=>db.doc('users/'+me.uid).update({photo}),200),
  myname:()=>show(()=>`<h3>تغيير الاسم</h3><input id="myn" value="${esc(U[me.uid]?.name)}" maxlength="40">`+B('savename','حفظ')+B('close','إلغاء')),
  savename:()=>{const name=v('#myn');if(name){hide();return db.doc('users/'+me.uid).update({name})}},
  goreq:()=>{sub='in';A.tab('friends')},
  async micperm(){try{const st=await navigator.mediaDevices.getUserMedia({audio:true});st.getTracks().forEach(t=>t.stop());toast('تم منح إذن الميكروفون')}catch(e){toast('الميكروفون مرفوض أو غير متاح')}},
  invlist:()=>{const g=gr();if(!g)return;show(()=>`<h3>دعوة صديق</h3>`+(friendsOf().filter(f=>!g.members.includes(f.uid)).map(f=>`<div class="item">${face(f.photo)}<b>${nm(f.uid)}</b>${B('invite','دعوة',f.uid)}</div>`).join('')||'<p class="empty">لا يوجد أصدقاء لدعوتهم</p>'))},
  nick:()=>{const g=gr();if(!g)return;show(()=>`<h3>كنيتك في المجموعة</h3>`+inp('nickv','اكتب كنيتك')+B('savenick','حفظ')+B('close','إلغاء'));$('#nickv').value=g.nicks?.[me.uid]||''},
  async savenick(){const t=v('#nickv').slice(0,30);hide();await gset({['nicks.'+me.uid]:t})},
  async delmsgs(id){const g=gr();if(!g||g.owner!==me.uid)return toast('هذا للمنشئ فقط');if(!confirm('حذف كل رسائل هذا العضو في المجموعة؟'))return;hide();const q=await db.collection(`groups/${g.id}/messages`).where('uid','==',id).get();await Promise.all(q.docs.map(d=>d.ref.delete()));toast('تم حذف الرسائل')},
  goinv:id=>{const i=INV.find(x=>x.id===id);if(!i)return toast('لم تعد الدعوة موجودة');show(()=>`<h3>دعوة للانضمام</h3><p>${nm(i.from)} يدعوك إلى <b>${esc(i.gname)}</b></p><div class="sbtns">${B('invok','انضمام',id)}${B('invno','رفض',id)}</div>`)},
  async invok(id){const i=INV.find(x=>x.id===id);if(!i)return;const b=db.batch();b.update(db.doc('groups/'+i.gid),{members:F.arrayUnion(me.uid)});b.delete(db.doc('invites/'+id));await b.commit();hide();toast('تم الانضمام إلى '+i.gname);A.tab('groups')},
  async invno(id){await db.doc('invites/'+id).delete();hide()},
  async invite(uid){const g=gr();if(!g)return;await db.doc('invites/'+g.id+'_'+uid).set({gid:g.id,gname:g.name,from:me.uid,to:uid,at:Date.now()});toast('أُرسلت الدعوة')},
  delgroup:async()=>{const g=gr();if(!g)return;if(!(g.owner===me.uid||isAdm(me)))return toast('هذا للمنشئ أو الإدارة فقط');await A.delg(g.id);path=null;A.back()},
  goacc:id=>{const r=rel(id);if(r)mark('acc'+r.id,1);return A.dm(id)},
  goinfo:id=>{path='groups/'+id;A.info()},
  goadmin:()=>A.tab('admin'),
  async in(){try{await auth.signInWithEmailAndPassword(v('#email').trim().toLowerCase(),v('#pw'))}catch(e){toast(AUTH_ERR[e.code]||'تعذر تسجيل الدخول')}},
  async up(){
    const u=v('#user').toLowerCase(),name=v('#name'),email=v('#email').toLowerCase(),pw=v('#pw'),age=+v('#age');
    const d={username:u,name,gender:v('#gender')};
    if(!/^[a-z0-9_]{3,20}$/.test(u))return toast('اليوزر: إنجليزي وأرقام و_ فقط (3 إلى 20)');
    if(!name)return toast('اكتب اسمك');
    if(!(age>=13))return toast('العمر 13 فأكثر');
    if(!/^[a-z0-9.]{3,30}@gmail\.com$/.test(email))return toast('لازم يكون جيميل صحيح (...@gmail.com)');
    if(pw.length<8)return toast('كلمة السر 8 أحرف على الأقل');
    if((await db.doc('names/'+u).get()).exists)return toast('اسم المستخدم محجوز');
    signingUp=true;
    let user;
    try{({user}=await auth.createUserWithEmailAndPassword(email,pw))}
    catch(e){signingUp=false;return toast(AUTH_ERR[e.code]||'تعذر إنشاء الحساب')}
    try{
      await db.runTransaction(async tx=>{
        const nref=db.doc('names/'+u);
        if((await tx.get(nref)).exists) throw new Error('taken');
        tx.set(nref,{uid:user.uid});
        tx.set(db.doc('users/'+user.uid),d);
        tx.set(db.doc(`users/${user.uid}/private/info`),{email,age});
        tx.set(db.doc('emails/'+email),{uid:user.uid});
      });
    }catch(e){
      await user.delete().catch(()=>{});
      signingUp=false;
      console.error('signup save failed',e);return toast(e.message==='taken'?'اسم المستخدم محجوز':'تعذر حفظ الحساب: '+(e.code||e.message));
    }
    signingUp=false;
  },
  tab:t=>{const order=['groups','recent','search','friends','notes','set','admin'];const dir=order.indexOf(t)>=order.indexOf(tab)?'fwd':'bwd';stop();tab=t;document.activeElement.blur();document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.id===t));draw();anim(dir);scrollTo(0,0)},
  sub:k=>{const o=['in','out','sug','fr'];const dir=o.indexOf(k)>=o.indexOf(sub)?'fwd':'bwd';sub=k;document.activeElement.blur();draw();anim(dir==='fwd'?'sfwd':'sbwd')},
  async mail(){const d=await db.doc('emails/'+(v('#q').toLowerCase()||'-')).get();if(!d.exists)return toast('لا يوجد');const n=U[d.data().uid];$('#q').value=n.username;$('#q').dispatchEvent(new Event('input',{bubbles:true}))},
  add:id=>db.doc(`requests/${me.uid}_${id}`).set({from:me.uid,to:id,ids:[me.uid,id],ok:false}),
  acc:id=>db.doc('requests/'+id).update({ok:true,at:Date.now()}),
  unf:id=>db.doc('requests/'+id).delete(),
  async dm(id){
    if(!rel(id)?.ok)return toast('لازم تكونوا أصدقاء حتى تتراسلوا');
    const ids=[me.uid,id].sort(),p='dms/'+ids.join('_');await db.doc(p).set({ids},{merge:true});open(p);anim('fwd');$('#title').innerHTML=face(U[id]?.photo)+nm(id);badges()},
  who:id=>{const f=()=>profile(id);f.live=true;show(f)},
  plus:()=>{adding=!adding;document.activeElement.blur();draw();$('#gname')?.focus()},
  async newg(){const name=v('#gname');if(!name)return toast('اكتب اسم المجموعة');try{await db.collection('groups').add({name:name.slice(0,40),photo:'',owner:me.uid,members:[me.uid],pending:[],muted:[],banned:[],approval:false,createdAt:Date.now()});$('#gname').value='';adding=false;document.activeElement.blur();toast('تم إنشاء المجموعة');draw()}catch(e){console.error('newg',e);toast('تعذر إنشاء المجموعة: '+(e.code||e.message))}},
  join:id=>db.doc('groups/'+id).update({[G.find(g=>g.id===id).approval?'pending':'members']:F.arrayUnion(me.uid)}),
  open:id=>{open('groups/'+id);anim('fwd');badges()},
  back:()=>{stop();draw();anim('bwd')},
  info:()=>{stop();info=true;document.body.classList.add('chat');showInfo();anim('fwd');scrollTo(0,0)},
  chat:()=>{open(path);anim('bwd')},
  close:()=>hide(),
  rep_:id=>{const m=msgs[id];reply=(m.text||(m.img?'صورة':'تسجيل صوتي')).slice(0,80);hide();$('#rp').hidden=false;$('#rp').innerHTML=esc(reply)+B('unreply','✕');$('#text').focus()},
  unreply:()=>{reply=null;$('#rp').hidden=true},
  copy:id=>{navigator.clipboard?.writeText(msgs[id].text);hide()},
  members:()=>show(memberList),
  leave:async()=>{await gset({members:F.arrayRemove(me.uid)});A.back()},
  rename:()=>{const n=prompt('الاسم الجديد');if(n)return gset({name:n},'اسم المجموعة إلى: '+n)},
  photo:()=>pick(p=>gset({photo:p},'صورة المجموعة'),200),
  appr:()=>gset({approval:!gr().approval}),
  ok:id=>gset({members:F.arrayUnion(id),pending:F.arrayRemove(id)}),
  no:id=>gset({pending:F.arrayRemove(id)}),
  kick:id=>{if(confirm('إزالة هذا العضو من المجموعة؟')){hide();return gset({members:F.arrayRemove(id),muted:F.arrayRemove(id)})}},
  mute:id=>gset({muted:gr().muted.includes(id)?F.arrayRemove(id):F.arrayUnion(id)}),
  gban:id=>{if(confirm('حظر هذا العضو من المجموعة؟ لن يستطيع الانضمام مجدداً حتى ترفع الحظر.')){hide();return gset({members:F.arrayRemove(id),pending:F.arrayRemove(id),muted:F.arrayRemove(id),banned:F.arrayUnion(id)})}},
  gunban:id=>gset({banned:F.arrayRemove(id)}),
  send:()=>{const t=v('#text');if(t){$('#text').value='';return send({text:t})}},
  cam:()=>pick(img=>send({img})),
  emoji:()=>{$('#text').value+='😊';$('#text').focus()},
  async mic(){
    if(rec){rec.stop();return}
    if(micBusy)return;
    if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return toast('المتصفح لا يدعم التسجيل. افتح التطبيق من رابط https في Chrome أو Safari');
    micBusy=true;
    let s=null;
    try{s=await navigator.mediaDevices.getUserMedia({audio:true})}
    catch(e){toast(e.name==='NotAllowedError'?'امنح الموقع إذن الميكروفون من إعدادات المتصفح':e.name==='NotFoundError'?'لم يُعثر على ميكروفون':'تعذّر تشغيل الميكروفون')}
    finally{micBusy=false}
    if(!s)return;
    const type=['audio/webm;codecs=opus','audio/webm','audio/mp4'].find(t=>MediaRecorder.isTypeSupported(t))||'';
    const opt={audioBitsPerSecond:24000};if(type)opt.mimeType=type;
    const parts=[],r=rec=new MediaRecorder(s,opt);
    r.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
    r.onstop=()=>{clearTimeout(tm);rec=null;s.getTracks().forEach(t=>t.stop());paintRec(false);
      if(r.discard)return;
      const blob=new Blob(parts,{type:r.mimeType||type||'audio/webm'});
      if(blob.size<1000)return toast('التسجيل قصير جداً');
      const f=new FileReader();f.onload=()=>send({audio:f.result});f.readAsDataURL(blob)};
    r.start();paintRec(true);
    tm=setTimeout(()=>{if(rec===r)r.stop()},120000);
  },
  re:(id,e)=>{hide();const k=e.split(' ')[0];return db.doc(`${path}/messages/${id}`).update({['re.'+me.uid]:msgs[id].re?.[me.uid]===k?F.delete():k})},
  edit:id=>show(()=>`<h3>تعديل الرسالة</h3><textarea id="etext" rows="3">${esc(msgs[id].text)}</textarea>`+B('save','حفظ',id)+B('close','إلغاء')),
  save:id=>{const t=v('#etext');if(t){hide();return db.doc(`${path}/messages/${id}`).update({text:t,edited:true})}},
  del:id=>{hide();return confirm('حذف الرسالة؟')&&db.doc(`${path}/messages/${id}`).delete()},
  async rep(id){hide();const m=msgs[id];await db.collection('reports').add({uid:m.uid,text:m.text||(m.img?'(صورة)':'(تسجيل صوتي)'),ref:`${path}/messages/${id}`,by:me.uid,at:Date.now()});toast('أُرسل البلاغ للإدارة')},
  theme:()=>{localStorage.theme=document.documentElement.classList.toggle('light')?'light':'dark';draw()},
  async notif(){if(!window.Notification)return toast('المتصفح لا يدعم الإشعارات');if(Notification.permission==='denied')return toast('الإشعارات مرفوضة، فعّلها من إعدادات الموقع في المتصفح');if(Notification.permission!=='granted'){const r=await Notification.requestPermission();if(r!=='granted')return toast('لم تُفعَّل الإشعارات');localStorage.notif=''}else localStorage.notif=localStorage.notif==='off'?'':'off';draw()},
  install:()=>installer?installer.prompt():toast('من قائمة المتصفح: إضافة إلى الشاشة الرئيسية'),
  out:()=>auth.signOut(),
  async cpw(){await reauth();await me.updatePassword(v('#npw'));toast('تم تغيير كلمة السر')},
  async cmail(){await reauth();await me.verifyBeforeUpdateEmail(v('#nmail').toLowerCase());toast('افتح رابط التأكيد في الإيميل الجديد ثم سجل الدخول به')},

  // ---- الإدارة ----
  setret:n=>db.doc('settings/global').set({days:+n}),
  async delg(id){if(!confirm('حذف المجموعة ورسائلها؟'))return;const q=await db.collection(`groups/${id}/messages`).get();await Promise.all(q.docs.map(d=>d.ref.delete()));await db.doc('groups/'+id).delete()},
  async ban(id){if(confirm('حظر هذا الحساب؟ لن يستطيع الدخول أو استخدام التطبيق.'))await db.doc('bans/'+id).set({at:Date.now()})},
  unban:id=>db.doc('bans/'+id).delete(),
  async purge(id){
    if(!confirm('حذف هذا الحساب نهائياً؟ سيُحذف ملفه وصداقاته وعضويته في المجموعات، ولن يستطيع الدخول.'))return;
    const u=U[id]||{},p=(await db.doc(`users/${id}/private/info`).get()).data()||{},b=db.batch();
    b.set(db.doc('bans/'+id),{at:Date.now()});
    if(u.username)b.delete(db.doc('names/'+u.username));
    if(p.email)b.delete(db.doc('emails/'+p.email));
    b.delete(db.doc(`users/${id}/private/info`));b.delete(db.doc('users/'+id));
    await b.commit();
    const rq=await db.collection('requests').where('ids','array-contains',id).get(),rb=db.batch();
    rq.docs.forEach(d=>rb.delete(d.ref));await rb.commit();
    for(const g of G.filter(g=>g.owner===id)){const ms=await db.collection(`groups/${g.id}/messages`).get();await Promise.all(ms.docs.map(d=>d.ref.delete()));await db.doc('groups/'+g.id).delete()}
    for(const g of G.filter(g=>g.owner!==id&&[...g.members,...g.pending].includes(id)))await db.doc('groups/'+g.id).update({members:F.arrayRemove(id),pending:F.arrayRemove(id),muted:F.arrayRemove(id)});
    toast('تم حذف الحساب من التطبيق');
  },
  async delm(id){const r=(await db.doc('reports/'+id).get()).data();if(r?.ref)await db.doc(r.ref).delete();await A.delr(id)},
  async delr(id){await db.doc('reports/'+id).delete()},
};
const reauth=()=>me.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(me.email,v('#cur')));
document.onclick=e=>{if(e.target.id==='ov')return hide();const b=e.target.closest('[data-a]');if(b){if(['goreq','goacc','goinfo','goinv','goadmin'].includes(b.dataset.a))localStorage['rd'+b.dataset.a+b.dataset.id]='1';A[b.dataset.a](b.dataset.id,b.textContent)}};
document.oninput=e=>{if(e.target.id==='q')document.querySelectorAll('.item').forEach(x=>x.hidden=!x.textContent.includes(e.target.value))};
