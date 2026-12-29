'use strict';
const $ = (s, root=document) => root.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const user = JSON.parse(document.body.dataset.user);
const laptop = matchMedia('(min-width:851px)').matches;
const phoneIcon='<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18.5h2"/></svg>';
const modal = $('#modal'), main = $('main'), screenBox = $('#screen');
modal.addEventListener('close',()=>{
  if(!modal.open){assistant.close();landscapes.close();sessions.closed();modal.replaceChildren()}
});
const languages = {kk:"Қазақша",ru:"Русский",en:"English"};
let lang='kk';
try{lang=localStorage.getItem('erzhan.language')||'kk'}catch{/* Storage is optional. */}
if (!Object.keys(languages).includes(lang)) lang='kk';
const t = k => words[k][Object.keys(languages).indexOf(lang)];
const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const icon = name => `<svg class="icon" aria-hidden="true"><use href="/serik-demo/static/icons.svg#${name}"/></svg>`;
const btn = (action, label, content, cls='') => `<button type="button" class="${cls}" data-do="${action}" aria-label="${t(label)}" title="${t(label)}">${content}</button>`;
const title = (i,k) => `<h2><span class="symbol">${icon(i)}</span>${t(k)}</h2>`;
const toggle = (id, active, label) => `<button type="button" data-do="${id}" role="switch" aria-label="${esc(label)}" aria-checked="${!!active}" class="switch"></button>`;
const pages={home:'house',together:'heart',project:'projector',remind:'bell',arcade:'gamepad-2'};
personalize.init();
Object.assign(words,{
  iosHome:['SERIK-ті басты экранға қосу','Добавить SERIK на экран «Домой»','Add SERIK to Home Screen'],
  iosSteps:['iPhone-да пультті Safari арқылы ашыңыз. «Бөлісу» → «Басты экранға қосу» → «Қосу». Веб-қолданба ретінде ашуды таңдаңыз.','Откройте пульт в Safari на iPhone. Нажмите «Поделиться» → «На экран Домой». Если есть переключатель «Открывать как веб-приложение», включите его. Нажмите «Добавить».','Open the remote in Safari on iPhone. Tap Share → Add to Home Screen. Enable Open as Web App if shown, then tap Add.'],
  iosHost:['Демо','Демоверсия','Demo mode'],
  retryServer:['Қайта қосылу','Подключиться снова','Reconnect'],
  lostHost:['Сервермен байланыс жоқ','Нет связи с сервером','Server unavailable'],
  lostHint:['Ноутбук пен SERIK қосулы екенін және желіні тексеріңіз. Қайта қосылуға тырысып жатырмыз.','Проверьте сеть и убедитесь, что на ноутбуке запущен SERIK. Подключаемся автоматически.','Check the network and make sure SERIK is running on your laptop. Retrying automatically.'],
  newPin:['Телефонды қайта қосыңыз','Подключите телефон заново','Pair your phone again'],
  newPinHint:['Ноутбуктегі жаңа QR-кодты сканерлеңіз.','Откройте подключение телефона на ноутбуке и отсканируйте новый QR-код.','Open phone pairing on the laptop and scan a new QR code.'],
  remoteGreeting:['Сәлем','Привет','Hello'],
  serverOnline:['Демо','Деморежим','Demo mode'],
  serverOffline:['Сервер қолжетімсіз','Сервер недоступен','Server offline'],
  remoteGesture:['Қимылдар','Движения','Moves'],
  levelDown:['Баяулату','Медленнее','Slower'],
  levelUp:['Жылдамдату','Быстрее','Faster']
});
if(user?.role==='admin') pages.admin='shield-check';
const moods=['happy','calm','love','wow','sleep'];
let page, robot, reminders=[], management, toastTimer, direction='', motionTimer, pressed, connected=true;
let light=85, projector=false, photo='/serik-demo/static/lake.png', photoName='';
function toast(text){
  const box=$('#notice');
  box.textContent=text; box.classList.add('visible');
  clearTimeout(toastTimer); toastTimer=setTimeout(()=>box.classList.remove('visible'),2700);
}
async function api(path,data){return serikDemo(path,data)}
function showError(e){
  const message= t(Object.hasOwn(words,e.message)?e.message:'error');
  if(modal.open) $('.error',modal).textContent=message;
  else if($('.error',main)) $('.error',main).textContent=message;
  else toast(message);
}
function header(){
  const previous=$('nav [aria-current]')?.getBoundingClientRect();
  const activePage=page==='phone'?'home':page;
  const item=(id,ic,extra=false)=>{
    const name=t(id==='profile'?'favProfile':id);
    return `<a ${extra?'class="rail-extra"':''} href="#${!laptop&&id==='home'?'phone':id}" title="${name}" aria-label="${name}" ${activePage===id?'aria-current="page"':''}>${icon(ic)}<span>${name}</span></a>`;
  };
  const nav=Object.entries(pages).map(([k,i])=>item(k,i)).join('');
  $('header').innerHTML=`<div class="bar wrap">
    <div class="brand-row"><a href="#${laptop?'home':'phone'}" class="brand" aria-label="SERIK"><i class="robot-mark" aria-hidden="true"></i><span>SERIK <small>Demo</small></span></a>
      ${user?personalize.foldButton():''}</div>
    ${user?`<div class="rail-scroll"><nav>${nav}${item('studio','settings-2',true)}${item('profile','user',true)}</nav>${favourites.html()}</div>`:''}
    <div class="tools">
    <button type="button" data-do="theme" class="theme-toggle" role="switch" aria-label="${t('darkTheme')}"
      data-light="${t('useLight')}" data-dark="${t('useDark')}">${icon('sun')}${icon('moon')}</button>
    <div class="menu"><button class="trigger" data-do="menu" aria-expanded="false" aria-label="${t('language')}">${icon('globe')}${languages[lang]}${icon('chevron-down')}</button>
      <div class="dropdown" hidden>${Object.entries(languages).map(([k,l])=>`<button lang="${k}" data-do="lang:${k}">${l}${k===lang?icon('check'):''}</button>`).join('')}</div></div>
    ${user?`<div class="menu account"><button class="trigger" data-do="menu" aria-expanded="false" aria-label="${t('account')}"><span class="avatar">${esc(user.name[0].toUpperCase())}</span><span class="profile">${esc(user.name)}<small>${t(user.role)}</small></span>${icon('chevron-down')}</button>
      <div class="dropdown" hidden><strong>${esc(user.name)} · ${t(user.role)}</strong>
      ${btn('goProfile','profile',icon('user')+t('profile'))}
      ${btn('phonePanel','phonePanel',phoneIcon+t('phonePanel'))}
      ${false?btn('pair','pair',phoneIcon+t('pair')):''}
      ${document.body.dataset.external==='1'?'':`${user.role==='user'?btn('adminLogin','adminLogin',icon('shield-check')+t('adminLogin')):''}
      ${btn('switch','switchUser',icon('users')+t('switchUser'))}
      ${btn('logout','logout',icon('log-out')+t('logout'))}`}</div></div>`:''}</div></div>`;
  erzhanTheme.updateButton();
  const selected=$('nav [aria-current]');
  if(previous&&selected){
    const current=selected.getBoundingClientRect();
    selected.style.setProperty('--start-x',(previous.x-current.x+(previous.width-current.width)/2)+'px');
    selected.style.setProperty('--start-width',String(previous.width/current.width));
  }
}
function face(mood){
  const shapes={
    happy:'<path d="M12 25q5-10 10 0m12 0q5-10 10 0M25 30q3 4 6 0"/>',
    love:'<path fill="currentColor" stroke="none" d="M17 31L10 24C4 16 14 13 17 19C20 13 30 16 24 24ZM39 31L32 24C26 16 36 13 39 19C42 13 52 16 46 24Z"/><path d="M25 31q3 3 6 0"/>',
    calm:'<path d="M17 19v7m22-7v7M25 30q3 2 6 0"/>',
    wow:'<ellipse cx="17" cy="22" rx="3" ry="5"/><ellipse cx="39" cy="22" rx="3" ry="5"/><circle cx="28" cy="31" r="3"/>',
    sleep:'<path d="M11 23q6 7 12 0m10 0q6 7 12 0M26 31h4"/>'
  };
  return `<svg aria-hidden="true" class="face ${mood}" viewBox="0 0 56 46" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round">${shapes[mood]}</svg>`;
}
Object.assign(words,{
 tour:['Таныстыру','Презентация','Tour'],
 tourPlay:['Жалғастыру','Продолжить','Resume'],tourPause:['Кідірту','Пауза','Pause'],
 tourAgain:['Қайталау','Повторить','Replay'],tourBack:['Артқа','Назад','Back'],
 tourSound:['Дыбыс','Звук','Sound'],tourEvening:['Серікпен бір кеш','Вечер с Сериком','An evening with Serik'],
 tourFeel:[['Шаршадым','Жақсы өтті'],['Усталость','Хороший день'],['Tired','Good day']],
 tourJam:[['Бірге ойнайық!','Енді сіздің кезегіңіз','Сіздің әуеніңіз'],['Сыграем вместе?','Теперь ваша очередь','Ваша мелодия'],['Play along?','Your turn','Your melody']],
 tourViews:[['Көл','Таң','Ымырт'],['Озеро','Рассвет','Сумерки'],['Lake','Dawn','Dusk']],
 tourNotes:[['До','Ми','Соль','Ля'],['До','Ми','Соль','Ля'],['C','E','G','A']],
 tourMom:['Анама қоңырау шалу','Позвонить маме','Call Mom'],
 tourLines:[["Үйге қош келдіңіз! Менің атым — Серік.","Күніңіз қалай өтті?","Бір сәт тыныстайық.","Баяу дем алыңыз.","Енді дем шығарыңыз.","Сағат сегіз болды. Анаңызға қоңырау шалуды еске салуымды сұраған едіңіз.","Мына көл есіңізде ме?","Жарықты бәсеңдетейін. Қайырлы түн!"],["С возвращением! Я Серик.","Как прошёл день?","Давайте немного передохнём.","Вдох.","А теперь выдох.","Уже восемь. Вы просили напомнить, что пора позвонить маме.","Помните это озеро? Давайте покажу снимок на стене.","Приглушу свет. Спокойной ночи."],["Welcome home. I’m Serik.","How was your day?","Let’s take a moment.","Breathe in slowly.","And breathe out.","It’s eight o’clock. You asked me to remind you to call Mom.","Remember this lake? Let me put the picture up on the wall.","I’ll dim the lights. Good night."]]
});
function openTour(){
 release();
 const cuts=[0,5.7,11,23,30.5,39,45],cues=[0,5.7,11,13.8,18.5,23,30.5,39];
 const lines=t('tourLines'),duration=45;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const control=(action,label,art)=>'<button type="button" data-tour="'+action+'" aria-label="'+t(label)+'" title="'+t(label)+'">'+icon(art)+'</button>';
 modal.innerHTML=`<section class="serik-tour" aria-label="${t('tourEvening')}">
  <div class="film-set" aria-hidden="true">
   <div class="film-room"></div><div class="film-lake"></div><div class="film-beam"></div>
   <div class="film-ring"></div>${device.model()}
  </div>
  <div class="tour-head"><b>${t('tourEvening')}</b>${control('sound','tourSound','volume-2')}${control('close','close','x')}</div>
  <div class="film-copy"><div class="tour-caption" aria-live="polite"><h2></h2></div>
   <div class="film-choice">${t('tourFeel').map((s,i)=>`<button type="button" aria-pressed="false" data-tour="feel${i}">${icon(i?'smile':'moon')}${s}</button>`).join('')}</div>
   <div class="film-keys">${t('tourNotes').map((label,k)=>`<button type="button" data-tour="key${k}">${label}</button>`).join('')}</div>
   <div class="film-views">${t('tourViews').map((label,k)=>`<button type="button" aria-pressed="${!k}" data-tour="view${k}">${label}</button>`).join('')}</div>
   <div class="film-note">${icon('bell')} 20:00 · ${t('tourMom')}</div>
  </div>
  <div class="film-player">
   <div class="tour-timeline">${cuts.slice(1).map(()=>'<i></i>').join('')}</div>
   <div class="tour-foot"><time>0:00</time>${control('back','tourBack','chevron-right')}${control('toggle','tourPause','pause')}${control('next','next','chevron-right')}<span>0:45</span></div>
  </div>
 </section>`;
 const view=$('.serik-tour',modal),bot=$('.bot',view),toggle=$('[data-tour=toggle]',view);
 const bars=view.querySelectorAll('.tour-timeline i'),sound=$('[data-tour=sound]',view);
 const speech=new Audio('/serik-demo/static/serik-'+lang+'.mp3');
 let clock=0,start=0,frame,paused=false,scene=-1,cue=-1,feel=-1,spoken=true,enabled=true;
 const ctx=window.AudioContext?new AudioContext():null;
 const keys=[...view.querySelectorAll('.film-keys button')];
 let beat=-1,recording=[],music=false;
 const phrase=[0,1,2,3,2,1,0,2],palette=['#7be7ff','#ffb86e','#fc91cf','#b7adff'];
 function playKey(k,manual=false){
  const color=palette[k];
  view.style.setProperty('--note-color',color);
  if(scene===2)face(['joy','wow','love','listening'][k],color);
  if(!reduced){
   keys[k].animate([{background:color,scale:'1.1'},{scale:'1'}],{duration:420});
   if(scene===2)bot.animate([{translate:'0 0'},{translate:'0 -6%'},{translate:'0 0'}],{duration:380});
  }
  if(manual){recording.push(k);if(recording.length>8)recording.shift()}
  if(!ctx||!enabled||paused)return;
  const at=ctx.currentTime,hz=[261.63,329.63,392,440][k];
  for(const partial of [1,2,3]){
   const tone=ctx.createOscillator(),vol=ctx.createGain();
   tone.frequency.value=hz*partial*(scene===5?.5:1);
   tone.connect(vol);vol.connect(ctx.destination);
   vol.gain.setValueAtTime(.0001,at);
   vol.gain.exponentialRampToValueAtTime((scene===5?.036:.09)/(partial*partial),at+.015);
   vol.gain.exponentialRampToValueAtTime(.0001,at+1.6/partial);
   tone.start(at);tone.stop(at+1.7);
  }
 }
 function playAlong(){
  const index=Math.floor((clock-cuts[scene])/.5);
  if(index===beat||paused)return;
  beat=index;
  if(scene===5){
   if(index<recording.length)playKey(recording[index]);
   return;
  }
  if(index<8)playKey(phrase[index]);
  if(index>=8&&index<16&&$('h2',view).textContent!==t('tourJam')[1])$('h2',view).textContent=t('tourJam')[1];
  if(index>=16){
   if(index===16&&recording.length)$('h2',view).textContent=t('tourJam')[2];
   playKey(recording.length?recording[(index-16)%recording.length]:phrase[index-16]);
  }
 }
 function chord(i){
  if(!ctx||!enabled||paused||ctx.state!=='running')return;
  const now=ctx.currentTime;
  [[220,330,415],[277,415,554],[185,277,370],[554,659],[220,329,494,659],[185,277,329]][i].forEach((hz,j)=>{
   const oscillator=ctx.createOscillator(),amp=ctx.createGain(),at=now+j*.17;
   oscillator.frequency.value=hz;oscillator.connect(amp);amp.connect(ctx.destination);
   amp.gain.setValueAtTime(.0001,at);amp.gain.exponentialRampToValueAtTime(.028,at+.08);
   amp.gain.exponentialRampToValueAtTime(.0001,at+2.6);oscillator.start(at);oscillator.stop(at+2.7);
  });
 }
 function face(mood,color){device.syncBot(bot,{...defaults,iris:color,custom:color},mood,'classic')}
 function paint(){
  let i=0,j=0;
  while(i<5&&clock>=cuts[i+1])i++;
  while(j<cues.length-1&&clock>=cues[j+1])j++;
  const f=(clock-cuts[i])/(cuts[i+1]-cuts[i]);
  if(scene!==i){
   scene=i;view.dataset.scene=i;beat=-1;
   music=i===2&&feel===1;
   view.classList.toggle('jamming',music);
   speech.muted=!enabled||music;
   if(!music)chord(i);
   if(i===0){
    recording=[];feel=-1;
    view.dataset.picture='0';
    view.querySelectorAll('.film-views button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===0)));
   }
   if(music){recording=[];$('h2',view).textContent=t('tourJam')[0]}
   if(!reduced)$('.film-copy',view).animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:450});
   $('[data-tour=back]',view).disabled=!i;
   $('[data-tour=next]',view).disabled=i===5;
   if(i===1){feel=-1;recording=[]} if(i===4){view.dataset.picture='0';view.querySelectorAll('.film-views button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===0)))}
   view.querySelectorAll('.film-choice button').forEach(b=>b.setAttribute('aria-pressed','false'));
   face(['listening','wow','calm','joy','love','sleep'][i],['#77fff2','#ffcd82','#5cead6','#ffd499','#ff98b1','#bbabff'][i]);
  }
  if(cue!==j){cue=j;if(!music)$('h2',view).textContent=lines[j]}
  if(music||scene===5&&recording.length)playAlong();
  if(!reduced){
   const a=Math.max(0,Math.min(1,(clock-13.8)/9.2));
   view.style.setProperty('--pulse',.62+.38*Math.sin(a*Math.PI));
   view.style.setProperty('--arrival',i===0?1-.52*Math.pow(1-f,3):1);
   view.style.setProperty('--drift',1+f*.075);
   view.style.setProperty('--dim',i===5?1-f*.8:1);
  }
  const time='0:'+String(Math.floor(clock)).padStart(2,'0');
  if($('time',view).textContent!==time)$('time',view).textContent=time;
  bars.forEach((b,k)=>b.style.setProperty('--portion',k===i?f:k<i?1:0));
  const state=clock===duration?'tourAgain':paused?'tourPlay':'tourPause';
  if(toggle.dataset.state!==state){
   toggle.dataset.state=state;toggle.title=t(state);toggle.setAttribute('aria-label',t(state));
   toggle.innerHTML=state==='tourAgain'?t(state):icon(paused?'play':'pause');
  }
  view.classList.toggle('paused',paused);
 }
 speech.onerror=fallback;
 function tick(){
  if(!view.isConnected||!modal.open)return;
  if(!paused)clock=Math.min(duration,spoken&&!speech.ended?speech.currentTime:(performance.now()-start)/1000);
  if(speech.ended&&spoken)clock=duration;
  if(clock>=duration){clock=duration;paused=true}
  paint();if(!paused)frame=requestAnimationFrame(tick);
 }
 function fallback(){speech.pause();spoken=false;start=performance.now()-clock*1000}
 function run(seek=false){
  cancelAnimationFrame(frame);start=performance.now()-clock*1000;
  if(seek&&spoken)speech.currentTime=clock;
  if(paused){speech.pause();ctx?.suspend()}
  else{
   if(enabled)ctx?.resume();
   if(spoken&&speech.paused)speech.play().catch(e=>{if(e.name!=='AbortError')fallback()});
  }
  paint();if(!paused)frame=requestAnimationFrame(tick);
 }
 function audioState(){
  speech.muted=!enabled||music;sound.setAttribute('aria-pressed',String(enabled));
  if(enabled&&!paused)ctx?.resume();else ctx?.suspend();
 }
 view.onclick=e=>{
  const action=e.target.closest('[data-tour]')?.dataset.tour;
  if(!action)return;
  if(action==='close')return modal.close();
  if(action==='sound'){enabled=!enabled;audioState();return}
  if(action.startsWith('key')){playKey(Number(action.at(-1)),true);return}
  if(action.startsWith('view')){
   view.dataset.picture=action.at(-1); view.querySelector('h2').textContent=action==='view0'?lines[6]:t('tourViews')[Number(action.at(-1))];
   view.querySelectorAll('.film-views button').forEach((b,k)=>b.setAttribute('aria-pressed',String(String(k)===view.dataset.picture)));
   if(!reduced)$('.film-lake',view).animate([{opacity:.3},{opacity:1}],{duration:600});
   chord(4);return;
  }
  if(action.startsWith('feel')){
   feel=Number(action.at(-1));face(feel?'joy':'gentle',feel?'#ffb16c':'#91caff');
   view.querySelectorAll('.film-choice button').forEach((b,k)=>b.setAttribute('aria-pressed',String(k===feel)));
   chord(feel?1:2);
   if(!reduced)bot.animate([{translate:'0 0'},{translate:feel?'0 -7%':'0 3%'},{translate:'0 0'}],{duration:510});
   return;
  }
  if(action==='toggle'){
   const replay=clock>=duration;if(replay)clock=0;
   paused=!paused;run(replay);
  }else{clock=cuts[scene+(action==='next'?1:-1)];run(true)}
 };
 function visibility(){if(document.hidden){paused=true;run()}}
 document.addEventListener('visibilitychange',visibility);
 modal.addEventListener('close',()=>{
  cancelAnimationFrame(frame);speech.pause();ctx?.close();document.removeEventListener('visibilitychange',visibility);
 },{once:true});
 modal.showModal();audioState();run();
}




function stageLighting(){return personalize.world()}
const voiceWave='<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><g><path d="M2 11v2m4-6v10"/></g><g><path d="M10 3v18m4-13v8"/></g><g><path d="M18 5v14m4-9v4"/></g></svg>';
function hero(){
  return `<section class="card hero">
    <div class="stage">
      ${stageLighting()}
      <div class="readout">
        <strong translate="no">SERIK</strong>
        <span class="online" role="status"><b></b>${t(connected?'serverOnline':'serverOffline')}</span>
        <span class="telemetry">${icon('wifi')}<span class="battery" title="${t('battery')}"></span><span class="charge"></span></span>
        ${btn('tour','tour',icon('play')+t('tour'),'tour-start')}
      </div>
      <div class="footprint" aria-hidden="true"></div>
      <button type="button" data-do="voice" tabindex="-1" class="talk-target" aria-label="${t('voicePanel')}"></button>
      <div class="bot"><img src="/serik-demo/static/erzhan.png" width="1536" height="1024" fetchpriority="high" alt="SERIK"><div class="visor"></div></div>
      ${btn('voice','voicePanel',voiceWave+t('speakNow'),'primary open-voice')}
      <button type="button" data-do="robotPower" class="power-key" role="switch" aria-checked="${robot.powered}" aria-label="${t(robot.powered?'robotOff':'robotOn')}">${icon('power')}</button>
      ${btn('faceMode','faceMode',icon('maximize-2'),'face-mode')}
      ${toneButton()}
      <button class="end-motion" data-do="stop" aria-label="${t('stop')}" title="${t('stop')}" hidden></button>
    </div>
    <div class="moods">${moodBar()}</div>
  </section>`;
}
function slider(id, value, min=0){
  return `<label class="slider"><span>${icon(id==='speed'?'gauge':'sun')}${t(id)}<output>${value}%</output></span><input type="range" id="${id}" min="${min}" max="100" value="${value}" style="--progress:${100*(value-min)/(100-min)}%" aria-label="${t(id)}"></label>`;
}
const remoteKey = name => `<svg class="icon" aria-hidden="true"><use href="/serik-demo/static/serik-keys.svg#${name}"/></svg>`;
function motion(){
  return `<section class="card move"><div class="row" data-hint="${t('hold')}">${title('gamepad-2','move')}${btn('keys','keys',icon('keyboard'),'square')}</div>
    <div class="control"><div class="pad" role="group" aria-label="${t('move')}">
      ${['up','right','down','left'].map(k=>`<button class="arrow ${k}" data-move="${k}" aria-label="${t(k)}">${remoteKey('chevron-up')}</button>`).join('')}
      ${btn('stop','stop','<i></i>','stop')}
    </div><p class="hint">${t('hold')}</p></div>
    <div class="speed-row">${slider('speed',robot.speed,10)}
      <div class="steps">${btn('pace:-10','levelDown',remoteKey('minus'),'square')}${btn('pace:10','levelUp',remoteKey('plus'),'square')}</div>
    </div>
    <div class="shortcuts"></div></section>`;
}
function project(){
  const full=page==='project';
  return `<section class="card projector ${full?'wide':''}">
    <div class="row">${full?`<h2 dir="auto">${esc(photoName||t('sample'))}</h2>`:title('projector','project')}<div class="power"><span>${t(projector?'on':'off')}</span>${toggle("power",projector,t('project'))}</div></div>
    <div class="projectbody"><button class="preview" data-do="display" title="${t('display')}" aria-label="${t('display')}"><img width="1672" height="941" alt="${esc(photoName||t('sample'))}" src="${photo}" style="filter:brightness(${light}%)"><span>${icon('maximize-2')}</span></button>
    <div class="projectctrl">${slider('brightness',light,10)}
    <div class="actions">${btn('upload','upload',icon('image')+t('upload'),'soft')}
    ${full?btn('display','display',icon('maximize-2')+t('display'),'primary'):`<a href="#project" class="soft more">${t('open')}${icon('chevron-right')}</a>`}</div>
    <input type="file" id="upload" hidden accept="image/png,image/webp,image/jpeg">
    ${full?btn('buddy:scenery','showNature',icon('images')+t('showNature'),'soft show-nature'):''}
    ${full?`<p>${t('projectHelp')}</p><p>${t('privacy')}</p>${photoName?btn('reset','reset',t('reset'),'link'):''}`:''}
    </div></div></section>`;
}
function reminderCard(){
  const full=page==='remind';
  return `<section class="card reminders"><div class="row">${full?`<h2>${t('daily')}</h2>`:title('bell','remind')}
  ${full?btn('newReminder','newReminder',icon('plus')+t('add'),'primary'):`<a class="link" href="#remind">${t('all')}${icon("chevron-right")}</a>`}</div>
  ${full?`<p>${t('remindHelp')}</p>`:''}
  <div class="list">${reminders.slice(0,full?undefined:3).map(r=>{
    const name=r.title||t(r.kind);
    return `<div class="item"><span class="type ${r.kind}">${icon(({water:'glass-water',rest:'moon',walk:'sun',custom:'clock-3'})[r.kind])}</span>
    <strong>${esc(name)}</strong><time>${r.time}</time>${toggle('reminder:'+r.id,r.active,name)}
    ${full?btn('remove:'+r.id,'remove',icon('trash-2'),'square'):''}</div>`}).join('')||`<p>${t('none')}</p>`}</div>
    ${!full&&!reminders.length?btn('newReminder','newReminder',icon('plus')+t('add'),'soft'):''}</section>`;
}
function historyValue({action,value}){
  if(action==='powered')return t(value==='True'?'on':'off');
  const localize=k=>Object.hasOwn(words,k)?t(k):esc(k);
  if(action==='scene')return value.split(' / ').map(localize).join(' · ');
  if(['direction','mood','project','move','light'].includes(action))return localize(value);
  return esc(value)+(['speed','brightness'].includes(action)?'%':'');
}
function admin(){
  return `<section class="card"><div class="row">${title('users','users')}${btn('newUser','newUser',icon('plus')+t('add'),'primary')}</div>
  ${management.users.map(u=>`<div class="item"><span class="avatar">${esc(u.name[0].toUpperCase())}</span><strong>${esc(u.name)}<small>${esc(u.login)}</small></strong>${u.role==='admin'?t('admin'):btn('user:'+u.id,u.active?'block':'allow',t(u.active?'block':'allow'),'soft')}</div>`).join('')}</section>
  <section class="card"><div class="row">${title('clock-3','history')}</div>
  ${management.history.map(h=>`<div class="item log"><strong>${esc(h.actor)}</strong><span>${t(h.action)} · ${historyValue(h)}</span><time>${h.stamp.replace('T',' ')}</time></div>`).join('')||`<p>${t('emptyLog')}</p>`}</section>`;
}
function eyes(mood){
  if(mood==='happy')return '';
  if(shopMoods.includes(mood))return premiumEyes(mood);
  const shape={
    calm:'<rect x="34" y="13" width="32" height="74" rx="16" fill="currentColor"/>',
    wow:'<ellipse cx="50" cy="50" rx="32" ry="38" fill="none" stroke="currentColor" stroke-width="12"/>',
    sleep:'<path d="M12 44Q50 82 88 44" stroke-width="15" stroke-linecap="round" stroke="currentColor" fill="none"/>',
    love:'<path d="M50 90L13 53C-14 22 23 -7 50 22C77 -7 114 22 87 53Z" fill="currentColor"/>'
  };
  return ('<svg viewBox="0 0 100 100" aria-hidden="true" class="eye '+mood+'">'+shape[mood]+'</svg>').repeat(2);
}
function updateRobot(){
  device.sync();
  if(!$('.hero .bot'))return;
  const mood=robot.mood,expression=robot.expression||mood,visor=$('.hero .visor');
  if(visor.dataset.mood!==expression+'/'+preferences.iris){
    visor.innerHTML=device.eyePair(expression);
    visor.dataset.mood=expression+'/'+preferences.iris;
  }
  $('.stage').classList.toggle('beam',projector);
  $('.bot').dataset.move=direction||robot.direction;
  syncEffects();
  device.decorate($('.hero .bot'),preferences,robot.powered);
  all('.choices button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.do==='mood:'+mood));
  all('.arrow').forEach(b=>b.classList.toggle('active',b.dataset.move===direction));
  $('.hint').textContent=t(direction||'hold');
  $('.move .row').dataset.hint=t(direction||'hold');
  const online=$('.online');
  const key=$('.power-key');
  key.setAttribute('aria-checked',String(robot.powered));
  key.title=t(robot.powered?'robotOff':'robotOn');key.setAttribute('aria-label',key.title);
  all('.move .steps button,.move .quick button').forEach(b=>b.disabled=!robot.powered);
  online.classList.toggle('offline',!connected);
  const status=t(!connected?'serverOffline':robot.powered?'serverOnline':'robotAsleep');
  if(online.lastChild.textContent!==status)online.lastChild.textContent=status;
  const charge=$('.telemetry .charge');
  const level=robot.battery+'%';
  if(charge.textContent!==level){
    charge.textContent=level;
    $('.telemetry .battery').style.setProperty('--charge',level);
  }
}
function render(){
  document.documentElement.lang=lang;
  document.title='SERIK · '+t(user?({home:'panel',phone:'phonePanel'}[page]||page):'enter');
  header();
  if(!user){
    main.className='login';
    main.innerHTML=`<section class="card"><img class="loginbot" src="/serik-demo/static/erzhan.png" alt="SERIK"><h1>${t('enter')}</h1>${loginForm()}<p class="error" role="alert"></p></section>`;
    return;
  }
  main.className='wrap';
  const content={home:()=>hero()+motion()+favourites.html(true)+project()+reminderCard(),phone:()=>hero()+motion()+favourites.html(true)+
    `<section class="card phone-tools"><div class="row"><span>${t('serverOnline')}</span>${device.togglePower()}</div>
      <div class="device-actions"><a class="soft" href="#home">${icon('layout-dashboard')}${t('panel')}</a>
      <a class="soft" href="#profile">${paletteArt}${t('catLight')}</a></div></section>`,
    profile:device.form,together:companion.pageHTML,project,remind:reminderCard,admin,arcade,studio};
  const heading=['phone','profile'].includes(page)?device.heading():page==='together'?companion.heading():page==='studio'?studioHeader():page==='arcade'?arcadeHeader():`<div class="heading"><h1>${page==='home'?`${t('remoteGreeting')}, ${esc(user.name)}!`:t(page)}</h1><div class="heading-actions">${btn('demo','demo',icon('info')+t('demo'),'demo')}${false?btn('pair','pair',phoneIcon+t('pair'),'demo phone'):''}</div></div>`;
  main.innerHTML=heading+`<div class="grid ${page==='profile'?'personal':page==='phone'?'handset':page}">${content[page]()}</div>`;
  if(page==='profile')device.refresh();
  if(page==='arcade')previewProduct();
  if(page==='studio')bindRails();
  if(page==='together')companion.mount();
  sessions.drawMini();
  refreshCloset(true);
  updateRobot();
  // Enter once on navigation. Periodic state updates never replay the page animation.
  if(!['home','phone'].includes(page)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    all('main>.heading,.grid>.card,.grid>.race-hero,.shop-label,.shop>.fitting,.scene-library')
      .forEach((el,i)=>el.animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],
        {duration:330,delay:i*45,easing:'cubic-bezier(.18,.74,.24,1)',fill:'backwards'}));
  }
}
async function route(){
  assistant.close();closeFaceMode();stopNotes();release();modal.close();
  const target=location.hash==='#admin'?'home':location.hash.slice(1);
  page=target==='missions'?'arcade':(['studio','phone','profile'].includes(target)||Object.hasOwn(pages,target)?target:(!target&&!laptop?'phone':'home'));
  if(user){
    const snapshot=await api('state');
    ({robot,reminders,wallet}=snapshot);
    preferences=snapshot.profile||preferences;
    if(snapshot.name)user.name=snapshot.name;
    light=robot.brightness;projector=robot.project==='on';
    if(page==='admin')management=await api('admin');
    if(page==='together')await companion.load();
  }
  render(); window.scrollTo(0,0);

  if(target==='missions'&&user){
    history.replaceState(null,'','#arcade');
    showMissions();
  }
}

function loginForm(){return ""}
function dialog(k, contents){
  release();
  modal.innerHTML=`<div class="row"><h2>${t(k)}</h2>${btn('close','close',icon('x'),'square')}</div>${contents}<div class="error" role="alert"></div>`;
  modal.showModal();
}
function closeMenus(){
  all('.dropdown').forEach(drop=>{drop.hidden=true;drop.previousElementSibling.setAttribute('aria-expanded','false')});
}
function refreshProjector(){
  const card=$('.projector');
  if(!card)return;
  const image=$('.preview img',card);
  if(image.getAttribute('src')!==photo){
    card.outerHTML=project();
  }else{
    $('.power span',card).textContent=t(projector?'on':'off');
    $('.power .switch',card).setAttribute('aria-checked',String(projector));
    const slider=$('#brightness',card);
    if(Number(slider.value)!==light){
      slider.value=light;
      slider.dispatchEvent(new Event('input',{bubbles:true}));
    }
  }
  $('.stage')?.classList.toggle('beam',projector);
}
function refreshReminders(next){
  // Keep existing switches in the DOM for focus, thumb movement and repeated taps.
  const sameRows=next.length===reminders.length&&next.every((r,i)=>r.id===reminders[i].id);
  reminders=next;
  const card=$('.reminders');
  if(!card)return;
  if(!sameRows){card.outerHTML=reminderCard();return}
  for(const r of next){
    $(`[data-do="reminder:${r.id}"]`,card)?.setAttribute('aria-checked',String(!!r.active));
  }
}
async function setReminder(data){
  const result=await api('reminders',data);
  modal.close();
  refreshReminders(result.reminders);
}
async function setUser(data){
  management=await api('users',data);
  modal.close(); render();
}
async function authenticate(data){
  await api('login',data);
  history.replaceState(null,'','/');
  location.reload();
}
// Each tab has its own sequence. Releasing a direction supersedes both its
// initial press and the keep-alive requests still in transit.
const driveTab=crypto.getRandomValues(new Uint32Array(4)).join('-');
let driveOrder=0;
async function command(action,value,phase){
  const packet={action,value};
  if(phase)Object.assign(packet,{phase,controller:driveTab,sequence:phase==='hold'?driveOrder:++driveOrder});
  let updated;
  try{updated=await api('command',packet,action==='direction'&&value==='stop')}
  catch(e){if(phase&&packet.sequence!==driveOrder)return;throw e}
  if(phase&&packet.sequence!==driveOrder)return;
  robot=updated;
  if(phase==='hold'&&robot.direction!==value){release();return}
  if(['light','scene'].includes(action))preferences={...preferences,custom:'',lamp:robot.light,intensity:preferences.intensity||100};
  updateRobot();
}
function start(d,source){
  if(!connected||direction||modal.open||!['home','phone'].includes(page)||!user||!robot?.powered||!screenBox.hidden)return;
  direction=d; pressed=source;
  updateRobot();
  const send=phase=>command('direction',d,phase).catch(e=>{release();showError(e)});
  send('start'); motionTimer=setInterval(()=>send('hold'),250);
}
function release(force=false){
  if(!direction && force!==true)return;
  clearInterval(motionTimer); direction=''; pressed=null;
  if(robot)robot.direction='stop';
  updateRobot();
  command('direction','stop',force===true?'stop':'release').catch(showError);
}
document.addEventListener('pointerdown',e=>{
  const arrow=e.target.closest('button[data-move]');
  if(arrow && e.button===0){
    arrow.setPointerCapture(e.pointerId);
    start(arrow.dataset.move,e.pointerId);
  }
});
for(const evt of ['pointerup','pointercancel','lostpointercapture']){
  document.addEventListener(evt,e=>{if(e.pointerId===pressed)release()});
}
window.addEventListener('blur',()=>release());
window.addEventListener('pagehide',()=>release());
document.addEventListener('visibilitychange',()=>{if(document.hidden)release()});
const shortcuts={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right'};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){closeMenus();endShow()}
  if(!user||!['home','phone'].includes(page)||modal.open||document.body.classList.contains('face-open')||!screenBox.hidden||e.target.matches('input')||e.ctrlKey||e.altKey||e.metaKey)return;
  if(e.code==='Space'&&(direction||!e.target.closest('button,a'))){e.preventDefault();if(!e.repeat)release(true);return}
  const d=shortcuts[e.code]||(e.code==='Enter'||e.code==='Space'?e.target.dataset.move:null);
  if(d){e.preventDefault();if(!e.repeat)start(d,e.code)}
});
document.addEventListener('keyup',e=>{if(e.code===pressed)release()});
document.addEventListener('input',e=>{
  if(!e.target.matches('#speed,#brightness'))return;
  const r=e.target;
  r.style.setProperty('--progress',100*(r.value-r.min)/(r.max-r.min)+'%');
  $('output',r.parentElement).textContent=r.value+'%';
  if(r.id==='brightness'){
    light=Number(r.value);
    $('.preview img').style.filter=`brightness(${light}%)`;
  }
});
document.addEventListener('change',async e=>{
  const r=e.target;
  if(r.id==='speed'||r.id==='brightness')command(r.id,Number(r.value)).catch(showError);
  if(r.id!=='upload'||!r.files.length)return;
  const f=r.files[0];
  if(!['image/jpeg','image/png','image/webp'].includes(f.type)||f.size>10485760)return toast(t('badFile'));
  const img=new Image();
  img.src=URL.createObjectURL(f);
  try{await img.decode()}catch{URL.revokeObjectURL(img.src);return toast(t('badFile'))}
  if(photoName)URL.revokeObjectURL(photo);
  photo=img.src; photoName=f.name;
  if($('.projector'))refreshProjector();
});
function endShow(remote=false){
  if(screenBox.hidden)return;
  if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});
  screenBox.hidden=true;
  screenBox.innerHTML='';
  projector=false;
  if(remote!==true)command('project','off').catch(showError);
  if($('.projector'))refreshProjector();
}
function showPhoto(){
  if(!robot.powered)throw Error('offNotice');
  release();
  projector=true;
  command('project','on').catch(showError);
  refreshProjector();
  screenBox.innerHTML=`<img src="${photo}" alt="${esc(photoName||t('sample'))}" style="filter:brightness(${light}%)">`;
  screenBox.hidden=false;
  screenBox.requestFullscreen?.().catch(()=>{});
}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)endShow()});
screenBox.addEventListener('click',endShow);
async function action(button){
  const [key,v,id]=button.dataset.do.split(':');
  switch(key){
    case 'tour':openTour();break;
    case 'theme':erzhanTheme.toggle(button);break;
    case 'look':personalize.open();break;
    case 'foldRail':personalize.toggleRail();break;
    case 'goProfile':location.hash='profile';break;
    case 'phonePanel':modal.close();location.hash='phone';break;
    case 'robotPower':await device.power();break;
    case 'pace':{
      const el=$('#speed');
      el.value=Math.max(10,Math.min(100,Number(el.value)+Number(v)));
      el.dispatchEvent(new Event('input',{bubbles:true}));
      await command('speed',Number(el.value)); break;
    }
    case 'colour':device.pick(v,id);break;
    case 'lamp':device.pick('lamp',v);break;
    case 'rhythm':device.pick('mode',v);break;
    case 'restoreStyle':device.restore();break;
    case 'voiceTest':await assistant.preview();break;
    case 'voice':await assistant.open();break;
    case 'chat':await assistant.action(v,id);break;
    case 'ambient':erzhanTheme.toggleMotion();break;
    case 'buddy':await companion.action(v,id,button);break;
    case 'webPhone':case 'webStart':case 'webStop':case 'webRenew':case 'webLan':case 'webUnpair':
    case 'pair':case 'getQr':case 'disconnect':case 'newPin':case 'chooseNetwork':
      break;break;
    case 'menu':{
      const drop=button.nextElementSibling;
      const open=drop.hidden; closeMenus();
      drop.hidden=!open; button.setAttribute('aria-expanded',String(open));break;
    }
    case 'lang':
      lang=v;
      try{localStorage.setItem('erzhan.language',lang)}catch{/* Keep the current page usable. */}
      release();render();break;
    case 'close':modal.close();break;
    case 'stop':release(true);toast(t('stopped'));break;
    case 'mood':await command('mood',v);break;
    case 'coinHelp':showCoins();break;
    case 'missions':showMissions();break;
    case 'claim':await claimBonus(v,button);break;
    case 'category':selectCategory(v);break;
    case 'pausePreview':pausePreview();break;
    case 'faceMode':openFaceMode();break;
    case 'sound':toggleNotes();break;
    case 'shortcuts':dialog('shortcuts',`<div class="quick expanded">${quickButtons(true)}</div>`);break;
    case 'launch':case 'playScene':
      if(modal.open)modal.close();
      if(key==='launch')await command('move',v);
      else await playScene(findScene(v));
      break;
    case 'prevMoods':case 'moreMoods':
      wardrobeStart=Math.max(0, Math.min(unlocked('mood').length,wardrobeStart+(key==='moreMoods'?5:-5)));
      refreshCloset();break;
    case 'try':showOffer(v);break;
    case 'purchase':showDetails(v);break;
    case 'buy':await buyItem(v,button);break;
    case 'use':await applyItem(v);toast(t('applied'));break;
    case 'demo':case 'keys':
      dialog(key,`<p>${t(key==='keys'?'keyHelp':'about')}</p>${btn('close','okay',t('okay'),'primary')}`);break;
    case 'upload':$('#upload').click();break;
    case 'display':showPhoto();break;
    case 'reset':URL.revokeObjectURL(photo);photo='/serik-demo/static/lake.png';photoName='';refreshProjector();break;
    case 'power':
      await command('project',projector?'off':'on');
      projector=robot.project==='on';refreshProjector();break;
    case 'switch':case 'adminLogin':dialog(key==='switch'?'switchUser':key,loginForm(key==='adminLogin'));break;

    case 'logout':await api('logout',{});location.reload();break;
    case 'newReminder':
      dialog(key,`<form data-form="reminders"><label>${t('title')}<input name="title" maxlength="80" required placeholder="${t('example')}" autofocus></label>
      <label>${t('time')} · ${t('daily')}<input type="time" value="12:00" name="time" required></label><button class="primary">${t('add')}</button></form>`);break;
    case 'reminder':await setReminder({id:Number(v)});break;
    case 'remove':dialog('confirm',`<p>${esc(reminders.find(r=>r.id==v).title||t(reminders.find(r=>r.id==v).kind))}</p><div class="actions">${btn('close','cancel',t('cancel'),'soft')}${btn('delete:'+v,'remove',t('remove'),'primary')}</div>`);break;
    case 'delete':await setReminder({id:Number(v), remove:true});break;
    case 'newUser':
      dialog(key,`<form data-form="users"><label>${t('name')}<input required name="name" maxlength="30" autofocus></label>
      <label>${t('login')}<input name="login" required maxlength="32" pattern="[^ ]+"></label>
      <label>${t('password')}<input type="password" name="password" required minlength="8" maxlength="128" placeholder="${t('min')}" autocomplete="new-password"></label>
      <button class="primary">${t('add')}</button></form>`);break;
    case 'user':await setUser({id:Number(v)});break;
    default:await studioAction(key,v,id);
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-do]');
  if(!['menu','ambient'].includes(b?.dataset.do))closeMenus();
  if(b)action(b).catch(showError);
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  const form=e.target, data=Object.fromEntries(new FormData(form));
  const submit=$('.primary',form);submit.disabled=true;
  ({login:authenticate,users:setUser,reminders:setReminder,scene:persistScene,diary:companion.writeNote,habit:companion.addHabit,profile:device.save,chat:assistant.submit})[form.dataset.form](data)
    .catch(showError).finally(()=>submit.disabled=false);
});
const notified=new Set();
function checkReminders(){
  if(!connected)return;
  const now=new Date();
  const hhmm=now.toTimeString().slice(0,5);
  if(modal.open||!screenBox.hidden||document.body.classList.contains('face-open'))return;
  const due=reminders.filter(r=>r.active&&r.time===hhmm&&!notified.has(now.toDateString()+r.id));
  if(due.length){
    due.forEach(r=>notified.add(now.toDateString()+r.id));
    dialog('reminder',due.map(r=>`<p>${hhmm} · ${esc(r.title||t(r.kind))}</p>`).join('')+btn('close','okay',t('okay'),'primary'));
  }
}
window.gameRewards = {
  async start(game) {
    try { return (await api('mini/start',{game})).ticket }
    catch { return null }
  },
  async finish(ticket,score) {
    if(!ticket)return 0;
    const {reward}=await api('mini/finish',{ticket,score});
    if(reward) await sync();
    return reward;
  }
};
// Reconnect with a fresh state read. Never queue or replay an action.
const linkDialog=document.createElement('dialog');
linkDialog.id='serik-link';
linkDialog.setAttribute('aria-labelledby','link-title');
linkDialog.innerHTML=`<img src="/serik-demo/static/serik-180.png" width="64" height="64" alt="">
  <h2 id="link-title"></h2><p></p><button type="button" class="primary"></button>`;
document.body.append(linkDialog);
let needsRoute=false,checking=false;
function linkLost(error){
  if(direction)release();
  connected=false;
  const denied=error?.status===403;
  $('#link-title',linkDialog).textContent=t(denied?'newPin':'lostHost');
  $('p',linkDialog).textContent=t(denied?'newPinHint':'lostHint');
  $('button',linkDialog).textContent=t('retryServer');
  if(!linkDialog.open)linkDialog.showModal();
}
function restored(){
  connected=true;
  if(linkDialog.open)linkDialog.close();
}
async function navigate(){
  needsRoute=true;
  try{
    await route();
    needsRoute=false;
    restored();
  }catch(error){
    if(error.unreachable||error.status===403||error.status>=500)linkLost(error);
    else{needsRoute=false;showError(error)}
  }finally{document.documentElement.classList.remove('launching')}
}
async function sync(){
  if(!user||!robot||direction||document.hidden)return;
  const before=robot,previous=wallet;
  try{
    const data=await api('state');
    if(direction||robot!==before||wallet!==previous||purchasing||pendingSave)return;
    restored();
    if(data.profile)preferences=data.profile;
    if(data.name&&data.name!==user.name){user.name=data.name;header()}
    updateCollection(data);
    if(previous!==wallet||before.powered!==robot.powered)favourites.refresh();
    if(page==='together'&&!modal.open)await companion.sync();
    if(!$('#brightness')?.matches(':active') && (projector!==(robot.project==='on')||light!==robot.brightness)){
      projector=robot.project==='on';light=robot.brightness;
      if(!projector)endShow(true);
      if($('#screen img'))$('#screen img').style.filter=`brightness(${light}%)`;
      if($('.projector'))refreshProjector();
    }
    if(JSON.stringify(reminders)!==JSON.stringify(data.reminders)){
      refreshReminders(data.reminders);
    }
    const speed=$('#speed');
    if(speed && !speed.matches(':active,:focus') && Number(speed.value)!==robot.speed){
      speed.value=robot.speed;
      speed.dispatchEvent(new Event('input',{bubbles:true}));
    }
  }catch(error){
    if(error.unreachable||error.status===403||error.status>=500)linkLost(error);
    else console.error(error);
  }
  updateRobot();
}
async function reconnect(){
  if(checking||document.hidden)return;
  checking=true;
  const button=$('button',linkDialog);
  button.disabled=true;
  try{await (needsRoute?navigate():sync())}
  finally{checking=false;button.disabled=false}
}
linkDialog.addEventListener('cancel',e=>e.preventDefault());
$('button',linkDialog).addEventListener('click',reconnect);
window.addEventListener('hashchange',navigate);

window.addEventListener('online',reconnect);
window.addEventListener('pageshow',e=>{if(e.persisted)reconnect()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!connected)reconnect()});
personalize.paintBackdrop();
sessions.init();
if(document.documentElement.classList.contains('installed'))document.documentElement.classList.add('launching');
async function poll(){
  try{await reconnect()}
  finally{setTimeout(poll,connected?(['home','phone','profile'].includes(page)?850:3000):3000)}
}
navigate().finally(()=>setTimeout(poll,1000));
setInterval(checkReminders,1500);
