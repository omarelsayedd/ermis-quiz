"use strict";
const paths={
 grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 history:'M3 12a9 9 0 1 0 2-5.7L3 9m0-5v5h5m4-2v5l3 2',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.3 2.7Q12 12.5 12 14m0 3h.01',
 audio:'M2 10v4m4-8v12m4-15v18m4-13v8m4-11v14m4-9v4',
 bubble:'M20.8 13a7 7 0 0 1-7 6H9l-6 3 1.5-5.6A8 8 0 0 1 10 3h3a8 8 0 0 1 7.8 10ZM8 11h.1m3.9 0h.1m3.9 0h.1',
 sliders:'M3 6h5m5 0h8M3 12h10m5 0h3M3 18h3m5 0h10M8 6a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M13 12a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M6 18a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
 language:'M2 5h12M8 2v3M4 8q3 6 8 8M12 5Q11 13 3 17m9 4 5-12 5 12m-8-4h6',
 users:'M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M8.5 3a4 4 0 1 0 .01 8 4 4 0 1 0-.01-8M16 4a4 4 0 0 1 0 7.5M18 15a4 4 0 0 1 4 4v2',
 trophy:'M6 3h12v6a6 6 0 0 1-12 0zM6 5H2q0 7 5 7M18 5h4q0 7-5 7m-5 3v4m-4 2h8m-6-2h4',
 book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5Q16 3 12 6v15',
 doc:'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zm0 0v6h6M8 12h8M8 16h6',
 play:'M7 4v16l13-8Z', check:'M4 12l5 5L20 6',x:'M6 6l12 12M18 6 6 18',
 review:'M3 6h13M3 11h8m-8 5h6m11 0a4 4 0 1 1-8 0 4 4 0 0 1 8 0m-1 3 3 3',
 retry:'M3 10A9 9 0 1 1 5 18M3 4v6h6',copy:'M9 8h12v13H9zM15 5V3H3v13h3',trash:'M3 6h18m-16 0 1 15h12l1-15M9 6V3h6v3m-5 4v7m4-7v7'
};
const icon=k=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const main=$('#main'),modal=$('#modal');
$$('i[data-icon]').forEach(i=>i.outerHTML=icon(i.dataset.icon));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;");
const rich=s=>esc(s).replace(/https?:\/\/[^\s]+/g,url=>'<a class="external" dir="ltr" href="'+url+'" target="_blank" rel="noopener noreferrer">'+url+'</a>');
const unitlabels=['الوحدة الأولى','الوحدة الثانية','الوحدة الثالثة','الوحدة الرابعة','الوحدة الخامسة','الاختبار النهائي'];
const themes=[['audio','#d64919','#ffebe2'],['bubble','#7243c6','#f0eaff'],['sliders','#087d6c','#dcf6ee'],['language','#3566c2','#e7efff'],['users','#ab6b0e','#fff2d3'],['trophy','#c84062','#ffe8ef']];
function unitIcon(i){const [k,t,b]=themes[i];return '<span class="ic" style="--tone:'+t+';--tint:'+b+'">'+icon(k)+'</span>'}
const track=(n,total)=>'<div class="track"><div style="width:'+(100*n/total)+'%"></div></div>';
const book=(n=1)=>'<a class="book" href="guide.pdf#page='+n+'" target="_blank" rel="noopener">'+icon('book')+(n===1?'كتاب التعليمات':'كتاب التعليمات · ص '+n)+'</a>';
const storageKey='mism3-ermis-v1';
let data={drafts:{},records:[],manual:''},available=true,mtimer,active=null,record=null,filter='all';
try{const saved=localStorage.getItem(storageKey);if(saved)data=JSON.parse(saved)}catch{available=false}
function store(){try{localStorage.setItem(storageKey,JSON.stringify(data));available=true}catch{available=false}}
function notify(s){$('#msg').textContent=s;$('#msg').className='show';clearTimeout(mtimer);mtimer=setTimeout(()=>$('#msg').className='',3200)}
function popup(title,contents){
 modal.innerHTML='<div class="spread"><h2 id="modalTitle">'+title+'</h2><button class="close" aria-label="إغلاق" data-close>'+icon('x')+'</button></div>'+contents;
 modal.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>modal.close());
 modal.showModal()
}
$('#help').onclick=()=>popup('دليل الاستخدام',
 '<p>اختر وحدة ثم أجب عن الأسئلة بالترتيب الذي يناسبك. يمكنك الانتقال إلى أي سؤال من فهرس الأرقام. اختر «استمع داخل الاختبار» لتشغيل المقطع. يمكنك الرجوع والتقديم خمس ثوانٍ وتغيير السرعة بين 0.5× و2×. يتذكر المشغّل المباشر سرعتك. إذا تعذر التشغيل المباشر يظهر مشغّل المصدر بأدواته الخاصة. يظل الرابط الأصلي متاحًا فوق المشغّل. تحتاج إلى اتصال بالإنترنت وصلاحية الوصول إلى التسجيل.</p>'+
 '<p>اكتب الإجابة فقط. بعد التسليم ترى الحروف الزائدة أو المختلفة بالأحمر والتصحيح بالأخضر. يرمز ␣ إلى مسافة مختلفة و↵ إلى سطر جديد. في أسئلة الاختيار المتعدد يجب أن تتطابق مجموعة الاختيارات كاملة.</p>'+
 '<p>الأسئلة من نسخ الاختبارات الخمسة والاختبار النهائي. مفتاح التدريب من ملف المراجعة ونتيجة الاختبار النهائي. تظهر التصحيحات الخمسة المستندة إلى الكتاب بعلامة منفصلة. السؤال التاسع في النهائي للمراجعة اليدوية ما لم تضف مفتاحًا له.</p>'+
 '<p>تُحفظ محاولاتك ومسوداتك في هذا المتصفح فقط. لن تُرسل الإجابات إلى منصة الاختبار.</p>'+book());
const answered=v=>Array.isArray(v)?v.length>0:typeof v==='string'&&v.trim().length>0;
const count=d=>d?d.indices.filter(i=>answered(d.val[i])).length:0;
const latest=u=>data.records.find(r=>r.u===u&&!r.partial);
function home(){
 const finished=units.filter((_,u)=>latest(u)).length;
 main.innerHTML=`<section class="hero"><div><div class="kicker"><b>ERMIS</b> · اللغة العربية</div><h1>تدريبات النسخ الصوتي</h1><p>اختر اختبارًا، ثم راجع إجاباتك حرفًا بحرف بعد التسليم.</p></div><img src="hero.svg" alt=""></section>
 <div class="spread titlebar"><h2>وحدات التدريب</h2><div class="completed">${track(finished,6)}<span>${finished} من 6 مكتملة</span></div></div>
 <section class="grid">${units.map((unit,i)=>{
 const d=(count(data.drafts[i])||data.drafts[i]?.partial)?data.drafts[i]:null,r=latest(i);
 return `<a class="card" href="#${d?'test/'+i:r?'result/'+r.id:'test/'+i}">
 <div class="spread"><span class="row unit">${unitIcon(i)}${unitlabels[i]}</span>
 <span class="status ${d?'wait':r?'good':''}">${d?'قيد الحل':r?'مكتمل':'لم يبدأ'}</span></div>
 <h3>${esc(unit.title)}</h3>
 <div class="spread bottom"><span class="count">${icon('doc')}${d?count(d)+' / '+d.indices.length+' '+(d.partial?'للمراجعة':''):unit.questions.length+' سؤالًا'}</span>
 <span class="start">${icon(d?'play':r?'review':'play')}${d?'تابع الحل':r?'راجع النتيجة':'ابدأ الاختبار'}</span></div></a>`
 }).join('')}</section>
 <div class="spread foot"><span class="note">${available?'تُحفظ محاولاتك تلقائيًا في هذا المتصفح.':'التخزين المحلي غير متاح. ستُفقد إجاباتك عند تحديث الصفحة.'}</span>${book()}</div>`
}
function historyView(){
 main.innerHTML=`<div class="spread titlebar"><h2>سجل النتائج</h2>${data.records.length?'<button class="link" id="clear">'+icon('trash')+'مسح السجل</button>':''}</div>
 <div class="list">${data.records.map(r=>{
 let s=stats(r);return `<a class="item" href="#result/${r.id}"><div class="row unit">${unitIcon(r.u)}<div>${unitlabels[r.u]} · ${r.partial?'تدريب على الأخطاء':units[r.u].title}<p class="meta">${new Date(r.id).toLocaleString('ar-EG-u-nu-latn',{dateStyle:'medium',timeStyle:'short'})}</p></div></div>
 <div class="row"><span class="badge ${s.fail.length?'wait':'good'}">${s.ok} من ${s.total} صحيحة</span>${s.unknown.length?'<span class="meta">+ مراجعة يدوية</span>':''}${icon('review')}</div></a>`}).join('')||`<div class="panel empty">${icon('history')}<h2>لا توجد نتائج بعد</h2><p class="note">بعد تسليم أي اختبار ستجد إجاباتك وتصحيحها هنا.</p><a href="#home" class="btn">اختيار اختبار</a></div>`}</div>`;
 if($('#clear'))$('#clear').onclick=()=>{
  popup('مسح سجل النتائج','<p>سيُحذف سجل المحاولات السابقة من هذا المتصفح. ستبقى مسوداتك المحفوظة.</p><div class="actions"><button class="btn danger" id="yes">مسح السجل</button><button class="btn alt" data-close>إلغاء</button></div>');
  $('#yes').onclick=()=>{data.records=[];store();modal.close();historyView()}
 }
}
function newTest(u,subset){
 let d={u,indices:subset||units[u].questions.map((_,i)=>i),partial:!!subset,val:{}};
 data.drafts[u]=d;store();return d
}
function start(u,subset){
 const go=()=>{newTest(u,subset);location.hash='test/'+u};
 if(data.drafts[u]&&count(data.drafts[u])>0){
  popup('توجد محاولة قيد الحل','<p>بدء تدريب جديد سيحذف مسودة هذا الاختبار فقط.</p><div class="actions"><button class="btn" id="resume">متابعة المسودة</button><button class="btn alt" id="again">بدء تدريب جديد</button></div>');
  $('#again').onclick=()=>{modal.close();go()};$('#resume').onclick=()=>{modal.close();location.hash='test/'+u}
 }else go()
}
function heading(u,review=false){
 const unit=units[u];
 return `<div class="quizHead"><div class="row"><a href="#home">الاختبارات</a> / <span>${unitlabels[u]}</span>${review?' / النتيجة':''}</div><h1>${unit.title}</h1>
 ${review?'':(unit.desc?'<details><summary>تعليمات الوحدة</summary><p class="note">'+rich(unit.desc)+'</p><button class="textLink" id="importAnswers">استيراد إجابات نصية من ملف TXT</button></details>':'')}
 </div>`
}
// Numbered Arabic examples from the supplied instructions (pages 14–46).
// The final assessment uses its own Drive links, irrespective of clip number.
const bookAudio = Object.freeze({
  1:'1LsHhRZvC1NZvoIyPik79YKb93holydn6',
  2:'14gI0TCvO-jnLvpTFItV7jo1iqwBRU4bT',
  3:'1VImxVCGb50r53eK4H1uLcA_6Baapo1hP',
  4:'1QNoK5XIlsyksRZP-OvhdrI9pl_QRgJ4e',
  5:'1Y3FkIEzOu7J7HpnwoDmkUsly8-M2b3Ja',
  6:'1_t5MqN_GPSNrDyuhmn8xyKNHsSTirnCP',
  7:'1SgGCs6IMa85dgoIYn1nogouni4GL058H',
  8:'15V8lvSdTBmH35ukztgfEUUlFuLj6-Knc',
  9:'1lp7rgyFvBUzqDOVHfGpWwd5C2Ig94pOv',
  10:'1iXuFPy_dKmoCKyzL09xHYhmBDKZmC0t5',
  12:'1xaHEmf7sUT6YURN1Emb-FlnCxuZ4KQtC',
  14:'1flV9j-IarNTTxPK-ij5X98sRJC3QAjBn',
  15:'1hreT4Obc369WuhVdVUSyiHGKTedfHnoN',
  16:'1UIdf9D8yqTpS4mdQmPIHYJ-xaJcKh25V'
});
function audioPanel(q){
 const hit=q.p.match(/^المقطع (\d+) .*?(https:\/\/[^\s]+)/);
 if(!hit)return '';
 const [,number,url]=hit;
 const drive=url.match(/^https:\/\/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)\/view(?:\?usp=drive_link)?$/);
 const training=/^https:\/\/ermis-training-audio-emtblb57ba-uc\.a\.run\.app\/c\/ar-[a-f0-9]+\/play$/.test(url);
 if(!drive&&!training)return '';
 const preview=id=>'https://drive.google.com/file/d/'+id+'/preview';
 const src=drive?preview(drive[1]):url;
 const other=training&&bookAudio[number]?preview(bookAudio[number]):'';
 const media=drive?'https://drive.usercontent.google.com/download?id='+drive[1]+'&export=download':url.slice(0,-5);
 return `<div class="listen" data-src="${esc(src)}" data-alt="${esc(other)}" data-drive="${drive?drive[1]:''}" data-media="${esc(media)}" data-num="${number}">
   <div class="listen-row"><button type="button" class="listen-toggle" aria-expanded="false">
    <span class="listen-symbol">${icon('play')}</span><span class="listen-label">استمع داخل الاختبار</span>
   </button><span class="listen-id">${icon('audio')} المقطع ${number}</span></div>
   <div class="listen-content" hidden>
    <div class="listen-stage"></div>
    <div class="listen-note" role="status"></div>
    <div class="listen-actions">
      <button type="button" class="textLink" data-play-action="direct">${icon('retry')} إعادة التحميل</button>
      <button type="button" class="textLink" data-play-action="source">مشغّل المصدر</button>
      ${other?'<button type="button" class="textLink" data-play-action="book">مشغّل الكتاب</button>':''}
    </div>
   </div>
 </div>`
}
const speeds=[0.5,0.75,1,1.25,1.5,1.75,2];
let speed=speeds.includes(data.speed)?data.speed:1;
const clipTime=(time,step,duration)=>Math.min(duration,Math.max(0,time+step));
function releasePlayer(box){
 const area=box.querySelector('.listen-stage');
 const audio=area.querySelector('audio');
 if(audio){
  audio.onloadedmetadata=audio.oncanplay=audio.onerror=audio.onratechange=null;
  audio.pause();
  audio.removeAttribute('src');
  audio.load()
 }
 area.replaceChildren()
}
function deactivatePlayer(box){
 if(!box)return;
 releasePlayer(box);
 box.querySelector('.listen-content').hidden=true;
 box.querySelector('.listen-toggle').setAttribute('aria-expanded','false');
 box.querySelector('.listen-label').textContent='استمع داخل الاختبار';
 box.querySelector('.listen-symbol').innerHTML=icon('play');
 box.classList.remove('playing');
}
function useDirectPlayer(box){
 const area=box.querySelector('.listen-stage'),note=box.querySelector('.listen-note');
 area.innerHTML=`<audio controls playsinline dir="ltr" aria-label="المقطع ${box.dataset.num}"></audio>
 <div class="listen-controls">
  <div class="listen-seek" dir="ltr">
   <button type="button" data-play-action="back" dir="rtl" disabled>رجوع ٥ ثوانٍ</button>
   <button type="button" data-play-action="forward" dir="rtl" disabled>تقديم ٥ ثوانٍ</button>
  </div>
  <label class="listen-speed">السرعة
   <select dir="ltr" aria-label="سرعة التشغيل">${speeds.map(rate=>'<option value="'+rate+'" '+(speed===rate?'selected':'')+'>'+rate+'×</option>').join('')}</select>
  </label>
 </div>`;
 const audio=area.querySelector('audio'),rate=area.querySelector('select');
 const current=()=>box.isConnected&&area.contains(audio);
 const sources=[box.dataset.media];
 // Use the quiz server for the seven public Drive IDs. Opening the HTML file
 // directly still supports direct media and the original embedded preview.
 if(box.dataset.drive&&/^https?:$/.test(location.protocol))sources.unshift('/clips/'+box.dataset.drive);
 let attempt=0;
 function next(){
   if(!current())return;
   const token=++attempt;
   const failed=()=>{if(current()&&token===attempt)next()};
   if(!sources.length){showPlayer(box,'source',true);return}
   audio.onerror=failed;
   audio.src=sources.shift();
   audio.play().catch(err=>{
     if(!current()||token!==attempt||err.name==='AbortError')return;
     if(err.name==='NotAllowedError')note.textContent='اضغط زر التشغيل للاستماع.';
     else failed()
   });
 }
 note.textContent='جارٍ تحميل المقطع…';
 audio.defaultPlaybackRate=speed;
 audio.playbackRate=speed;
 audio.preservesPitch=true;
 audio.onratechange=()=>{
   if(!current())return;
   const value=audio.playbackRate;
   if(!speeds.includes(value)){
     if(![...rate.options].some(o=>+o.value===value))rate.add(new Option(value+'×',String(value)));
   }else if(speed!==value){data.speed=speed=value;store()}
   rate.value=String(value);
 };
 rate.onchange=()=>{audio.defaultPlaybackRate=audio.playbackRate=+rate.value};
 audio.onloadedmetadata=audio.oncanplay=()=>{
   if(!current())return;
   if(Number.isFinite(audio.duration)&&audio.duration>0)area.querySelectorAll('[data-play-action]').forEach(b=>b.disabled=false);
   if(note.textContent==='جارٍ تحميل المقطع…')note.textContent='';
 };
 next();
}
function showPlayer(box,mode='direct',failed=false){
 const old=$('.listen.playing');
 if(old&&old!==box){
  const before=box.getBoundingClientRect().top;
  deactivatePlayer(old);
  const shift=box.getBoundingClientRect().top-before;
  if(shift)window.scrollBy(0,shift)
 }
 releasePlayer(box);
 const area=box.querySelector('.listen-stage'),note=box.querySelector('.listen-note');
 box.classList.add('playing');
 box.querySelector('.listen-toggle').setAttribute('aria-expanded','true');
 box.querySelector('.listen-label').textContent='إغلاق المشغّل';
 box.querySelector('.listen-symbol').innerHTML=icon('x');
 box.querySelector('.listen-content').hidden=false;
 box.querySelector('[data-play-action="direct"]').innerHTML=icon('retry')+(mode==='direct'?'إعادة التحميل':'تجربة المشغّل المباشر');
 box.querySelectorAll('.listen-actions button').forEach(b=>b.hidden=b.dataset.playAction===mode&&mode!=='direct');
 if(mode==='direct'){useDirectPlayer(box);return}
 const bookMode=mode==='book',url=bookMode?box.dataset.alt:box.dataset.src;
 const frame=document.createElement('iframe');
 frame.title='مشغّل المقطع '+box.dataset.num+(bookMode?' من كتاب التعليمات':'');
 frame.className=url.startsWith('https://drive.google.com/')?'drive-player':'training-player';
 frame.allow='autoplay; fullscreen';
 frame.referrerPolicy='strict-origin-when-cross-origin';
 frame.src=url;
 const busy=document.createElement('span');
 busy.textContent='جارٍ فتح المشغّل…';busy.setAttribute('role','status');
 frame.addEventListener('load',()=>busy.remove(),{once:true});
 area.replaceChildren(busy,frame);
 note.textContent=(failed?'تعذّر التشغيل المباشر. ':'')+'اضغط زر التشغيل هنا. أدوات التحكم المتاحة يحددها مشغّل '+(bookMode?'الكتاب':'المصدر')+'.';
}
main.addEventListener('click',e=>{
 const target=e.target.closest('.listen button');
 if(!target)return;
 const box=target.closest('.listen');
 if(target.classList.contains('listen-toggle')&&box.classList.contains('playing')){
  deactivatePlayer(box);return
 }
 const action=target.dataset.playAction;
 if(action==='forward'||action==='back'){
  const audio=box.querySelector('audio');
  if(audio&&Number.isFinite(audio.duration))audio.currentTime=clipTime(audio.currentTime,action==='forward'?5:-5,audio.duration);
  return
 }
 showPlayer(box,action)
});
window.addEventListener('pagehide',()=>deactivatePlayer($('.listen.playing')));

function questionBody(q){return '<div class="prompt">'+rich(q.p)+'</div>'+audioPanel(q)+(q.rule?'<div class="rules">'+esc(q.rule)+'</div>':'<p class="sel" dir="ltr" style="text-align:right">'+q.sel+'</p>')}
function question(i,d){
 const q=units[d.u].questions[i],v=d.val[i];
 return `<section tabindex="-1" class="question" id="q${i}" aria-labelledby="num${i}"><div class="spread"><span id="num${i}" class="qlabel">السؤال ${i+1} من ${units[d.u].questions.length}</span><span id="done${i}" class="badge good ${answered(v)?'':'hide'}">${icon('check')}تمت الإجابة</span></div>
 ${questionBody(q)}
 ${q.opts.length?q.opts.map((o,j)=>`<label class="choice"><input data-i="${i}" type="${q.multi?'checkbox':'radio'}" name="q${i}" value="${j}" ${v?.includes(j)?'checked':''}><span dir="auto">${esc(o)}</span></label>`).join(''):
 `<div class="spread inputbar"><label for="ans${i}">إجابتك</label><span id="len${i}">${v?.length||0}/1000</span></div><textarea id="ans${i}" data-i="${i}" dir="auto" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" maxlength="1000" rows="2" placeholder="اكتب إجابتك هنا">${esc(v||'')}</textarea>`}
 </section>`
}
function jumps(d,cls){return '<div class="jumpgrid" id="jumps">'+d.indices.map(i=>'<button data-jump="'+i+'" aria-label="السؤال '+(i+1)+'" class="'+cls(i)+'">'+(i+1)+'</button>').join('')+'</div>'}
function bindJump(){
 $$('[data-jump]').forEach(b=>b.onclick=()=>jump(+b.dataset.jump));
 $('#toggleMap').onclick=()=>{$('#jumps').classList.toggle('hide');$('#toggleMap').setAttribute('aria-expanded',!$('#jumps').classList.contains('hide'))}
 if(matchMedia('(max-width:740px)').matches)$('#toggleMap').click()
}
function jump(i){
 const el=$('#q'+i);if(!el)return;
 if(el.classList.contains('hide'))setFilter('all');
 const opened=$('.listen.playing');if(opened&&!el.contains(opened))deactivatePlayer(opened);
 if(matchMedia('(max-width:740px)').matches){$('#jumps').classList.add('hide');$('#toggleMap').setAttribute('aria-expanded','false')}
 el.focus({preventScroll:true});el.scrollIntoView({block:'start'})
}
function readAnswers(raw,unit){
 const blocks=raw.replace(/\r\n?/g,'\n').split(/^Question \d+ of \d+\nComplete\n/m).slice(1);
 if(blocks.length!==unit.questions.length)return null;
 const values={};
 for(const [i,q] of unit.questions.entries()){
  if(!blocks[i].startsWith(q.p+'\n'))return null;
  const match=blocks[i].match(/\nقاعدة التصحيح:[^\n]*\n\n([^\n]+)\nYour answer/);
  if(!q.opts.length&&match&&match[1].length<=1000&&match[1].trim())values[i]=match[1]
 }
 return values
}
function importDialog(){
 const d=active;
 popup('استيراد إجابات نصية','<p>اختر ملف TXT المنسوخ من محاولة سابقة لنفس الوحدة. تُملأ خانات النص الفارغة فقط. حدّد الاختيارات بنفسك لأن هذه الملفات لا تنقل علامات التحديد.</p><p><input type="file" id="upload" accept=".txt,text/plain" style="width:100%" aria-label="ملف الاختبار"></p><p id="importStatus" role="status"></p><div class="actions"><button id="importApply" class="btn hide">استيراد</button><button class="btn alt" data-close>إلغاء</button></div>');
 const status=$('#importStatus'),apply=$('#importApply');
 $('#upload').onchange=async e=>{
  apply.classList.add('hide');
  const f=e.target.files[0];if(!f)return;
  try{
   if(f.size>2000000)throw Error();
   const vals=readAnswers(await f.text(),units[d.u]);
   if(!vals)throw Error();
   const ids=d.indices.filter(i=>!answered(d.val[i])&&vals[i]);
   if(!ids.length){status.textContent='لا توجد إجابات جديدة لخانات فارغة.';return}
   status.textContent='عدد الإجابات المتاحة للاستيراد '+ids.length;
   apply.classList.remove('hide');
   apply.onclick=()=>{ids.forEach(i=>d.val[i]=vals[i]);store();modal.close();quiz(d.u);notify('تم استيراد الإجابات النصية')}
  }catch{status.textContent='تعذر قراءة الملف أو لم تتطابق أسئلته مع هذه الوحدة.'}
 }
}

function quiz(u){
 deactivatePlayer($('.listen.playing'));
 const d=data.drafts[u]||newTest(u);active=d;
 main.innerHTML=heading(u)+`<div class="layout"><aside class="panel side">
 <div><div class="spread"><strong id="progress"></strong><button class="textLink" id="toggleMap" aria-expanded="true">${icon('grid')}الأسئلة</button><button class="mobile btn small send">تسليم</button></div>${track(count(d),d.indices.length)}</div>
 ${jumps(d,i=>answered(d.val[i])?'filled':'')}
 <div class="desktop"><button class="btn wide send">تسليم الاختبار</button></div>
 <div class="desktop note" id="saved"></div></aside>
 <div class="paper"><div class="note">${d.partial?'إعادة تدريب على الأسئلة الخاطئة فقط':'<span dir="ltr">Answer all '+d.indices.length+' questions before submitting.</span>'}${u===5&&d.indices.includes(8)&&!data.manual?' · السؤال 9 للمراجعة اليدوية.':''}</div>
 ${d.indices.map(i=>question(i,d)).join('')}
 <div class="bottomSubmit"><button class="btn send">تسليم الاختبار</button></div></div></div>`;
 bindJump();update();if($('#importAnswers'))$('#importAnswers').onclick=importDialog;
 $$('.send').forEach(b=>b.onclick=submit)
}
function update(i){
 const d=active,n=count(d);
 $('#progress').textContent=n+' من '+d.indices.length+' مكتمل';
 $('.side .track div').style.width=n/d.indices.length*100+'%';
 $('#saved').textContent=available?'الحفظ التلقائي مفعّل':'الحفظ غير متاح في هذا المتصفح';
 if(i!=null){
  const v=d.val[i];$('#done'+i).classList.toggle('hide',!answered(v));$('[data-jump="'+i+'"]').classList.toggle('filled',answered(v));
  if(typeof v==='string')$('#len'+i).textContent=v.length+'/1000'
 }
}
main.addEventListener('input',e=>{
 const el=e.target;if(!active||!el.matches('[data-i]'))return;
 const i=+el.dataset.i;
 if(el.tagName==='TEXTAREA')active.val[i]=el.value;
 else{
  const selected=$$('input[name="q'+i+'"]:checked'),q=units[active.u].questions[i];
  if(q.multi&&q.opts.at(-1).startsWith('لا شيء (لا أحدد')&&el.checked)
    selected.forEach(x=>{if(x!==el&&(+el.value===q.opts.length-1||+x.value===q.opts.length-1))x.checked=false});
  active.val[i]=selected.filter(x=>x.checked).map(x=>+x.value)
 }
 store();update(i)
});
function submit(){
 const d=active,missing=d.indices.filter(i=>!answered(d.val[i]));
 if(missing.length){
 popup('أسئلة لم تُجَب بعد','<p>أكمل جميع الأسئلة قبل التسليم. عدد الأسئلة المتبقية '+missing.length+'</p><div class="actions"><button id="nextMissing" class="btn">انتقل للسؤال '+(missing[0]+1)+'</button></div>');
 $('#nextMissing').onclick=()=>{modal.close();jump(missing[0])};return
 }
 popup('تسليم الاختبار؟','<p>أجبت عن جميع الأسئلة. بعد التسليم ستظهر النتيجة مع مقارنة كل إجابة بالمفتاح.</p><div class="actions"><button id="confirm" class="btn">تسليم وتصحيح</button><button class="btn alt" data-close>العودة للأسئلة</button></div>');
 $('#confirm').onclick=()=>{
 modal.close();d.id=Date.now();d.manual=data.manual;data.records.unshift(d);delete data.drafts[d.u];active=null;store();location.hash='result/'+d.id
 }
}
// Keep the submitted Unicode code points unchanged, including all spaces.
function compare(actual,expected){
 const a=Array.from(actual),b=Array.from(expected),m=a.length,n=b.length;
 const dist=Array.from({length:m+1},()=>new Uint16Array(n+1));
 for(let i=m;i>=0;i--)for(let j=n;j>=0;j--){
  dist[i][j]=i===m?n-j:j===n?m-i:a[i]===b[j]?dist[i+1][j+1]:1+Math.min(dist[i+1][j+1],dist[i+1][j],dist[i][j+1]);
 }
 const chunks=[];let i=0,j=0;
 while(i<m||j<n){
  let same=a[i]===b[j],left='',right='';
  if(same){left=a[i++];right=b[j++]}
  else if(i<m&&j<n&&dist[i][j]===1+dist[i+1][j+1]){left=a[i++];right=b[j++]}
  else if(i<m&&dist[i][j]===1+dist[i+1][j])left=a[i++];
  else right=b[j++];
  if(!chunks.length||chunks.at(-1).same!==same)chunks.push({same,left:'',right:'',pos:i-(left?1:0)+1});
  chunks.at(-1).left+=left;chunks.at(-1).right+=right;
 }
 return {cost:dist[0][0],chunks}
}
function key(r,i){
 let q=units[r.u].questions[i];return !q.a.length&&r.manual?[r.manual]:q.a
}
function verdict(r,i){
 let k=key(r,i);if(!k.length)return 'wait';
 let v=r.val[i];
 return (Array.isArray(v)?v.length===k.length&&v.every(x=>k.includes(x)):k.includes(v))?'good':'bad'
}
function stats(r){
 let ok=0,fail=[],unknown=[];
 for(const i of r.indices){const g=verdict(r,i);if(g==='good')ok++;else if(g==='bad')fail.push(i);else unknown.push(i)}
 const total=ok+fail.length;
 return {ok,total,fail,unknown,score:total?Math.round(ok/total*100):0}
}
function visible(s){return esc(s).replaceAll(' ','␣').replaceAll('\n','↵').replaceAll('\t','⇥').replaceAll('\u00a0','⍽').replace(/[\u200b-\u200f\ufeff]/g,'◌')}
function diffResult(v,keys){
 const {chunks,best}=keys.map(k=>({...compare(v,k),best:k})).sort((p,q)=>p.cost-q.cost)[0];
 const differences=chunks.filter(c=>!c.same);
 function piece(c,t){
 const s=c[t];if(!s||c.same)return esc(s);
 return '<mark class="'+(t==='right'?'ins':'')+'">'+visible(s)+'</mark>'
 }
 function name(s){return s===' '?'مسافة':s==='\n'?'سطر جديد':s==='ّ'?'شدة':s==='\t'?'علامة جدولة':'«<bdi>'+visible(s)+'</bdi>»'}
 function explain(d){
   let desc=!d.left?'ينقصك '+name(d.right):!d.right?'زائد '+name(d.left):'كتبت '+name(d.left)+' والمطلوب '+name(d.right);
   return '<div class="diffInfo">الموضع '+d.pos+' · '+desc+'</div>'
 }
 let info=explain(differences[0])+ (differences.length>1?'<details class="diffs" '+(differences.length<5?'open':'')+'><summary>باقي مواضع الاختلاف ('+(differences.length-1)+')</summary>'+differences.slice(1).map(explain).join('')+'</details>':'');
 return '<div class="meta">إجابتك</div><div class="response" dir="auto">'+chunks.map(c=>piece(c,'left')).join('')+'</div>'+
 '<div class="spread"><span class="meta">التصحيح</span><button class="textLink copy" data-text="'+esc(best)+'">'+icon('copy')+'نسخ التصحيح</button></div><div class="response" dir="auto">'+chunks.map(c=>piece(c,'right')).join('')+'</div>'+
 info+
 (chunks.some(c=>!c.same&&/\s/.test(c.left+c.right))?'<p class="note">␣ مسافة مختلفة · ↵ سطر جديد · ⍽ مسافة غير قابلة للكسر</p>':'')
}
function textReview(r,i,g){
 const v=r.val[i],a=key(r,i);
 if(!a.length){
 const rejected=['احنا عندنا أخبار الخفيفة اه عندنا أول خبر معانا هنا بيقول إيه','إحنا عندنا أخبار الخفيفة اه عندنا أول خبر معانا هنا بيقول إيه','إحنا عندنا أخبار الخفيفة آه عندنا أول خبر معانا هنا بيقول إيه'];
 return '<div class="meta">إجابتك</div><div class="response" dir="auto">'+esc(v)+'</div><p class="note">'+(rejected.includes(v)?'رفضت المنصة هذه الصيغة سابقًا. ':'')+'لم تتوفر إجابة معتمدة لهذا السؤال، لذلك لا يدخل في حساب الدرجة.</p><button class="textLink editkey">إضافة إجابة مرجعية شخصية</button>'
 }
 let out=g==='good'?'<div class="meta">إجابتك الصحيحة</div><div class="response" dir="auto">'+esc(v)+'</div>':diffResult(v,a);
 if(a.length>1)out+='<p class="note">يُقبل أيّ من '+a.map(x=>'<bdi>«'+esc(x)+'»</bdi>').join(' أو ')+'</p>';
 if(!units[r.u].questions[i].a.length)out+='<button class="textLink editkey">تعديل الإجابة المرجعية الشخصية</button>';
 return out
}
function choiceReview(r,i){
 const q=units[r.u].questions[i],v=r.val[i];
 return q.opts.map((o,k)=>{
 let yes=q.a.includes(k),picked=v.includes(k),status=yes?(picked?'اختيار صحيح':'فاتك هذا الاختيار'):picked?'اختيار زائد':'';
 return '<div class="choice static '+(yes?'good':picked?'bad':'')+'">'+(yes?icon('check'):picked?icon('x'):'')+'<span dir="auto">'+esc(o)+'</span><span class="hint">'+status+'</span></div>'
 }).join('')
}
function reviewItem(r,i){
 const q=units[r.u].questions[i],g=verdict(r,i);
 const source={review:'ملف المراجعة',verified:'نتيجة المنصة',book:'تصحيح من الكتاب · لم يُختبر مجددًا',pending:r.manual?'مرجع شخصي':'المفتاح غير متاح'}[q.source];
 return `<section tabindex="-1" id="q${i}" data-status="${g}" class="question">
 <div class="spread"><span class="qlabel">السؤال ${i+1}</span><span class="badge ${g}">${g==='good'?icon('check')+'صحيحة':g==='bad'?icon('x')+'خاطئة':icon('help')+'مراجعة يدوية'}</span></div>
 ${questionBody(q)}
 <div class="review">${q.opts.length?choiceReview(r,i):textReview(r,i,g)}</div>
 <div class="reviewFoot"><p>${esc(q.n)}</p><div class="spread"><span class="meta">${source}</span>${book(q.page)}</div></div>
 </section>`
}
function editKey(){
 const r=record;
 popup('مرجع السؤال التاسع','<p>أدخل النص الصحيح إذا حصلت عليه. يُطبّق هذا المرجع الشخصي على المحاولة الحالية والمحاولات القادمة، ويُحفظ على جهازك فقط.</p><textarea id="custom" placeholder="الإجابة المرجعية" dir="auto" maxlength="1000">'+esc(r.manual||'')+'</textarea><div class="actions"><button class="btn" id="set">حفظ وإعادة التصحيح</button>'+(r.manual?'<button class="btn alt" id="unset">حذف المرجع</button>':'')+'</div>');
 function apply(v){data.manual=v;r.manual=v;store();modal.close();results(r);jump(8)}
 $('#set').onclick=()=>{let t=$('#custom');if(!t.value.trim()){t.focus();return}apply(t.value)};
 if($('#unset'))$('#unset').onclick=()=>apply('')
}
function setFilter(g){
 const opened=$('.listen.playing');
 if(opened&&g!=='all'&&opened.closest('.question').dataset.status!==g)deactivatePlayer(opened);
 filter=g;
 $$('.question').forEach(el=>el.classList.toggle('hide',g!=='all'&&el.dataset.status!==g));
 $$('[data-filter]').forEach(el=>{el.classList.toggle('alt',el.dataset.filter!==g);el.setAttribute('aria-pressed',el.dataset.filter===g)})
}
function results(r){
 deactivatePlayer($('.listen.playing'));
 record=r;const s=stats(r);
 main.innerHTML=heading(r.u,true)+`<section class="panel resultHead">
 <div class="spread" style="flex-wrap:wrap"><div class="stats"><strong class="grade">${s.score}%</strong><b>${s.ok} من ${s.total} صحيحة</b>${r.partial?'<span class="status">تدريب الأخطاء</span>':''}</div>
 <div class="row" style="flex-wrap:wrap">${s.fail.length?'<button class="btn light" id="retry">'+icon('retry')+'تدرّب على الأخطاء</button>':''}<button id="reset" class="btn alt">إعادة الاختبار كاملًا</button></div></div>
 <p class="note">${s.unknown.length?'السؤال 9 خارج الدرجة حتى تضيف مرجعًا شخصيًا. ':''}${s.fail.length?'الأحمر يوضح الخطأ أو الزيادة، والأخضر يوضح المطلوب.':'كل الإجابات المصححة تطابق المفتاح.'}</p>
 <div class="actions"><button class="btn small" data-filter="all">الكل (${r.indices.length})</button>${s.fail.length?'<button class="btn small alt" data-filter="bad">الخاطئة ('+s.fail.length+')</button>':''}${s.ok?'<button class="btn small alt" data-filter="good">الصحيحة ('+s.ok+')</button>':''}${s.unknown.length?'<button class="btn small alt" data-filter="wait">مراجعة يدوية ('+s.unknown.length+')</button>':''}</div>
 </section>
 <div class="layout"><aside class="side panel"><div class="spread"><strong>مراجعة الإجابات</strong><button class="textLink" id="toggleMap" aria-expanded="true">${icon('grid')}الأسئلة</button></div>
 ${jumps(r,i=>verdict(r,i))}<a href="#home" class="desktop btn alt">كل الاختبارات</a></aside>
 <div class="paper">${r.indices.map(i=>reviewItem(r,i)).join('')}<div class="bottomSubmit"><a class="btn alt" href="#home">كل الاختبارات</a></div></div></div>`;
 bindJump();setFilter('all');
 $$('[data-filter]').forEach(b=>b.onclick=()=>setFilter(b.dataset.filter));
 $('#reset').onclick=()=>start(r.u);
 if($('#retry'))$('#retry').onclick=()=>start(r.u,s.fail);
 $$('.copy').forEach(b=>b.onclick=async()=>{
   try{await navigator.clipboard.writeText(b.dataset.text);notify('تم نسخ التصحيح')}
   catch{popup('نسخ التصحيح','<textarea readonly dir="auto">'+esc(b.dataset.text)+'</textarea>');modal.querySelector('textarea').select()}
 });
 if($('.editkey'))$('.editkey').onclick=editKey;
}
function route(){
 deactivatePlayer($('.listen.playing'));
 if(modal.open)modal.close();
 const [page,id]=location.hash.slice(1).split('/');active=null;record=null;
 $('#tests').classList.toggle('active',page!=='log');$('#log').classList.toggle('active',page==='log');
 const r=data.records.find(x=>x.id===+id);
 if(page==='test'&&Number.isInteger(+id)&&units[+id])quiz(+id);
 else if(page==='log')historyView();
 else if(page==='result'&&r)results(r);
 else home();
 main.focus({preventScroll:true});window.scrollTo(0,0);
 document.title=(main.querySelector('h1,h2')?.textContent||'التدريبات')+' | مِسمع'
}
window.addEventListener('hashchange',route);route();
