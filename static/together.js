'use strict';
const companion=(()=>{
  let data,busy=false,question=0,offset=0,revision=0;
  const today=()=>data.entries.find(entry=>entry.day===data.today);
  const done=()=>data.habits.filter(h=>h.days.includes(data.today)).length;
  function dateText(day,history=false){
    const date=new Date(day+'T12:00:00');
    // Some mobile browsers lack Kazakh month and weekday data.
    if(lang==='kk'){
      const months='қаңтар ақпан наурыз сәуір мамыр маусым шілде тамыз қыркүйек қазан қараша желтоқсан'.split(' ');
      const weekdays='жексенбі дүйсенбі сейсенбі сәрсенбі бейсенбі жұма сенбі'.split(' ');
      const short=date.getDate()+' '+months[date.getMonth()];
      return history?short+' '+date.getFullYear():short+', '+weekdays[date.getDay()];
    }
    return date.toLocaleDateString(lang,{day:'numeric',month:'long',...(history?{year:'numeric'}:{weekday:'long'})});
  }
  const levels=[1,2,3,4,5];
  // Single-colour line drawings with one moving detail per activity.
  const illustrations={
    breathe:`<g class="bloom">${Array.from({length:6},(_,i)=>`<ellipse transform="rotate(${i*60} 24 24)" rx="6" ry="10" cx="24" cy="15"/>`).join('')}</g>
      <circle fill="var(--main)" stroke="none" cx="24" cy="24" r="5"/>`,
    focusTime:`<circle cx="24" cy="27" r="16"/><path d="M19 5h10m-5 0v6m11 4 3-3m-2-2 4 4M11 27h2m22 0h2m-13 11v2"/>
      <g class="minute-hand" stroke="var(--main)" stroke-width="3"><path d="M24 27V17"/></g><circle cx="24" cy="27" r="2" fill="var(--main)" stroke="none"/>`,
    scenery:`<circle class="mini-sun" cx="28" cy="14" r="6" stroke="none" fill="var(--main)"/>
      <path d="m4 29 12-14 12 14m-4-5 10-5 10 10M5 33h38m-31 5h24m-17 5h10"/>`,
    habits:`<rect x="8" y="9" width="32" height="33" rx="6"/><path d="M16 5v8m16-8v8M8 18h32"/>
      <path class="tick-pop" stroke="var(--main)" stroke-width="3" d="m17 30 5 5 10-11"/>`,
    talk:`<path d="M8 32a16 16 0 0 1-3-9c0-9 8-16 19-16s19 7 19 16-8 16-19 16c-3 0-6-.6-8-1.5L6 42Z"/>
      <g class="tick-pop" fill="var(--main)" stroke="none">${[16,24,32].map(x=>`<circle cx="${x}" cy="23" r="2.3"/>`).join('')}</g>`,
    pattern:`<rect x="6" y="6" width="15" height="15" rx="4"/><circle class="sample-pad" fill="var(--main)" stroke="none" cx="34" cy="13.5" r="8.5"/>
      <path stroke-linejoin="round" d="M13.5 26 22 42H5Z"/><path d="m34 26 8 8-8 8-8-8z"/>`
  };
  const art=key=>`<svg class="activity-art" viewBox="0 0 48 48" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${illustrations[key]}</svg>`;
  function faceIcon(n){
    const mouth=['M16 32q6-9 12 0','M18 30h8','M15 29h14','M14 27q8 11 16 0','M13 26h18q-2 16-16 6Z'][n-1];
    const pupils=n===2?'M8 19q5 6 10 0M26 19q5 6 10 0':n===5?'M8 20q4-8 9 0M27 20q4-8 9 0':'M14 17v3M30 17v3';
    return `<span class="feel-icon f${n}"><svg viewBox="0 0 44 44" aria-hidden="true">
      <path d="${pupils}" stroke-width="3.6"/><path d="${mouth}" stroke-width="2.5" ${n===5?'fill="currentColor"':''}/>
      ${n===1?'<path d="M10 23q-7 10 0 10t0-10" fill="#e6ffff" stroke="none"/>':''}
      ${n>=4?'<path d="M7 25h4M33 25h4" stroke="#ff726a" stroke-width="3"/>':''}</svg></span>`;
  }
  function faces(selected,edit=false){
    return `<div class="feelings" role="group" aria-label="${t('pickFeeling')}">${levels.map(n=>{
      const content=faceIcon(n)+`<span>${t('feel'+n)}</span>`;
      return edit?`<label><input type="radio" name="value" required value="${n}" ${n===selected?'checked':''}>${content}</label>`:
        `<button data-do="buddy:feel:${n}" aria-pressed="${n===selected}">${content}</button>`;
    }).join('')}</div>`;
  }
  const answer=()=>t(today()?'reply'+today().feeling:'howFeel');
  function entryLink(){
    const key=today()?.note?'editNote':'addNote';
    const suggested=[null,'breathe','rain','talk','scenery','pattern'][today()?.feeling];
    const label=suggested==='rain'?'rainSky':suggested;
    return `<div class="checkin-links">${btn('buddy:note',key,icon('pencil')+t(key),'link note-link')}
      ${suggested?btn('buddy:'+suggested,label,icon('play')+t(label),'link suggestion'):''}</div>`;
  }
  function heading(){
    return `<div class="heading together-heading"><h1>${t('togetherTitle')}</h1>
      ${btn('buddy:diary','diary',icon('calendar-clock')+t('diary'),'soft')}</div>`;
  }
  function habitInfo(){
    return data.habits.length?`${t('doneToday')} · ${done()}/${data.habits.length}`:t('habitDesc');
  }
  function pageHTML(){
    const names=['breathe','focusTime','scenery','habits','talk','pattern'];
    const descriptions=[t('breatheDesc'),t('focusDesc'),t('sceneryDesc'),habitInfo(),t('talkDesc'),t('patternDesc')];
    return `<section class="card checkin">
      <div class="backdrop-art" aria-hidden="true"></div>
      <button class="host" data-do="buddy:talk" aria-label="${t('tapRobot')}" title="${t('tapRobot')}">
        <span class="bot"><img src="/serik-demo/static/erzhan.png" width="1536" height="1024" alt=""><span class="visor"></span></span>
      </button>
      <div class="day-info"><time>${dateText(data.today)}</time>
        <h2>${t('helloName').replace('{name}',()=>esc(user.name))}</h2>
        <p aria-live="polite">${answer()}</p>${faces(today()?.feeling)}${entryLink()}</div>
      </section>
      <h2>${t('activities')}</h2><section class="activity-list">
        ${names.map((key,i)=>`<button class="card activity" style="--index:${i}" data-do="buddy:${key}">
          <span class="activity-text"><b>${t(key)}</b><small>${descriptions[i]}</small></span>
          ${art(key)}${icon('chevron-right')}</button>`).join('')}
      </section>`;
  }
  // Reflect today's diary entry only on the companion screen.
  const feelingEyes={1:'sad',2:'sleep',3:'calm',4:'joy',5:'star'};
  function sadEyes(){
    return [false,true].map(mirror=>`<svg viewBox="0 0 100 100" class="eye" aria-hidden="true">
      <path transform="${mirror?'translate(100 0) scale(-1 1)':''}" d="M12 49Q49 50 82 19" stroke="currentColor" stroke-width="14" stroke-linecap="round" fill="none"/>
      ${mirror?'':'<path d="M21 60Q0 88 21 92Q42 88 21 60" fill="currentColor"/>'}
    </svg>`).join('');
  }
  function mount(){
    const bot=$('.host .bot');
    if(!bot)return;
    const visor=$('.visor',bot);
    const visual=feelingEyes[today()?.feeling]||robot.expression||robot.mood;
    if(visor.dataset.mood!==visual||visor.dataset.iris!==preferences.iris){
      visor.innerHTML=visual==='sad'?sadEyes():device.eyePair(visual);
      visor.dataset.mood=visual;
      visor.dataset.iris=preferences.iris;
    }
    if(bot.dataset.lamp!==robot.light)dressBot(bot,robot.light);
    device.decorate(bot,preferences,robot.powered);
  }
  function refresh(){
    if(!$('.day-info'))return;
    const feeling=today()?.feeling;
    all('.day-info .feelings button').forEach((b,i)=>b.setAttribute('aria-pressed',String(feeling===i+1)));
    $('.day-info time').textContent=dateText(data.today);
    $('.day-info p').textContent=answer();
    $('.checkin-links').outerHTML=entryLink();
    $('.activity[data-do="buddy:habits"] small').textContent=habitInfo();
    mount();
  }
  function react(feeling){
    const host=$('.host');
    if(!host)return;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
      host.animate(feeling<=2?[{transform:'translateY(0)'},{transform:'translateY(3%)'},{transform:'translateY(0)'}]:
        [{rotate:'0deg'},{rotate:'-5deg',transform:'translateY(-3%)'},{rotate:'4deg'},{rotate:'0deg'}],
        {duration:660,easing:'ease-in-out'});
    }
  }
  async function load(){
    const before=revision;
    const value=await api('together');
    if(before===revision&&!busy)data=value;
  }
  async function sync(){
    mount();
    if(busy)return;
    const old=data;
    await load();
    if(JSON.stringify(old)!==JSON.stringify(data))refresh();
  }
  async function change(action,body){
    if(busy)return false;
    busy=true;revision++;
    try{
      data=await api('together',{action,day:data.today,...body});
      refresh();return true;
    }catch(err){
      if(err.message==='nextDay'){data=await api('together');refresh()}
      throw err;
    }finally{busy=false;revision++}
  }
  function note(prompt=''){
    const entry=today(),answerText=(entry?.note||'')+(prompt?(entry?.note?'\n\n':'')+prompt+'\n':'');
    const initial=answerText.length<=500?answerText:entry.note;
    dialog('writeToday',`<form data-form="diary">
      ${faces(entry?.feeling,true)}
      <label>${t('noteHint')}<textarea name="note" rows="5" maxlength="500">${esc(initial)}</textarea></label>
      <small>${t('notePrivacy')}</small>
      <button class="primary">${icon('check')}${t('save')}</button></form>`);
    const box=$('textarea',modal);
    box.setSelectionRange(initial.length,initial.length);
    if(prompt)box.focus();
  }
  async function writeNote(input){
    const form=$('form[data-form=diary]');
    if(await change('feeling',{value:+input.value,note:input.note})&&form.isConnected){
      modal.close();toast(t('keepNote'));
    }
  }
  async function journal(pos,origin){
    const book=await api('journal?offset='+pos);
    if(!origin.isConnected||modal.contains(origin)&&!modal.open)return;
    if(!book.entries.length&&pos>0)return journal(pos-7,origin);
    offset=pos;
    dialog('diary',`<div class="journal">
      ${btn('buddy:note','writeToday',icon('pencil')+t('writeToday'),'primary')}
      ${book.entries.map(entry=>`<article><div class="row">${faceIcon(entry.feeling)}
        <div><b>${t('feel'+entry.feeling)}</b><time>${dateText(entry.day,true)}</time></div>
        ${btn('buddy:forget:'+entry.day,'remove',icon('trash-2'),'square')}</div>
        ${entry.note?`<p>${esc(entry.note)}</p>`:''}</article>`).join('')||`<p>${t('noNotes')}</p>`}
      <div class="row">${pos?btn('buddy:diary:'+(pos-7),'previous',icon('arrow-left')+t('previous'),'link'):''}
      ${book.more?btn('buddy:diary:'+(pos+7),'next',t('next')+icon('arrow-right'),'link'):''}</div>
      <small>${t('notePrivacy')}</small></div>`);
    modal.scrollTop=0;
  }
  function habits(){
    const count=data.habits.length,total=done();
    return `<div class="habit-summary"><div class="row"><b>${t('doneToday')}</b><strong>${total} / ${count}</strong></div>
      <div class="habit-meter"><i style="width:${total*100/(count||1)}%"></i></div>
      ${count?`<small>${total===count?t('allDone'):t('lastWeek')}</small>`:''}</div>
      <div class="habit-items">${data.habits.map(h=>{
        const checked=h.days.includes(data.today);
        return `<div class="habit-row">
          <button aria-pressed="${checked}" data-do="buddy:mark:${h.id}"><span class="checkmark">${icon('check')}</span>
            <span>${esc(h.title)}<span class="week">${data.days.map(day=>`<i class="${h.days.includes(day)?'filled':''}" title="${dateText(day)}"></i>`).join('')}</span></span></button>
          ${btn('buddy:delete:'+h.id,'remove',icon('trash-2'),'square')}</div>`;
      }).join('')}</div>`;
  }
  function habitDialog(){
    dialog('habits',`<div class="habit-area">${habits()}</div>
      <form data-form="habit"><label>${t('habitTitle')}
        <input name="title" required maxlength="48" pattern=".*\\S.*" placeholder="${t('habitSample')}"></label>
        <button class="primary">${icon('plus')}${t('add')}</button></form>
      <div class="habit-ideas"><small>${t('ideas')}</small>${['water','walk','callFriend'].map(k=>btn('buddy:idea:'+k,k,t(k),'soft')).join('')}</div>`);
  }
  async function addHabit({title}){
    const form=$('form[data-form=habit]');
    if(await change('add',{title})&&form?.isConnected){
      form.reset();$('.habit-area').innerHTML=habits();
      $('.error',modal).textContent='';
    }
  }
  function confirmDelete(key,id){
    const habit=key==='delete',text=habit?data.habits.find(h=>h.id===+id).title:dateText(id,true);
    dialog(habit?'habitRemove':'deleteNote',`<p class="delete-info">${esc(text)}</p>
      <div class="actions">${btn(habit?'buddy:habits':'buddy:diary:'+offset,'cancel',t('cancel'),'soft')}
      ${btn('buddy:confirm:'+id,'remove',t('remove'),'primary')}</div>`);
  }
  function talk(step){
    question=(question+step+12)%12;
    dialog('talk',`<div class="prompt-card">
        <small>${t('questionCard')} ${question+1} / 12</small>
        <img src="/serik-demo/static/erzhan.png" alt="SERIK">
        <strong aria-live="polite">${t('q'+question)}</strong>
      </div><div class="prompt-nav">${btn('buddy:prev','previous',icon('arrow-left'),'square')}
      ${btn('buddy:random','shuffle',shuffleIcon+t('shuffle'),'soft')}
      ${btn('buddy:next','next',icon('arrow-right'),'square')}</div>
      <p class="prompt-advice">${t('sayAnswer')}</p>
      ${btn('buddy:answer','writeToday',icon('pencil')+t('writeToday'),'primary journal-answer')}`);
  }
  async function action(key,id,b){
    switch(key){
      case 'breathe':case 'focusTime':return sessions.open(key);
      case 'resetTime':case 'duration':case 'startTime':return sessions.control(key,id);
      case 'audio':return activitySound.toggle();
      case 'scenery':return landscapes.open();
      case 'rain':landscapes.open();return landscapes.action('view','rainSky');
      case 'view':case 'ambience':case 'clock':case 'fullscreen':return landscapes.action(key,id);
      case 'talk':return talk(Math.floor(Math.random()*12));
      case 'prev':return talk(-1);
      case 'next':return talk(1);
      case 'random':return talk(Math.floor(Math.random()*11)+1);
      case 'answer':case 'pattern':
        await load();
        if(!b.isConnected||modal.contains(b)&&!modal.open||!data)return;
        return key==='answer'?note(t('q'+question)):gameIntro();
      case 'round':return startGame(b);
      case 'pad':return pressPad(id,b);
      case 'shop':modal.close();location.hash='arcade';return;
      case 'diary':return journal(+(id||0),b);
      case 'note':return note();
      case 'feel':
        if(await change('feeling',{value:+id})){react(+id);toast(t('keepNote'))}
        return;
      case 'habits':return habitDialog();
      case 'idea':return addHabit({title:t(id)});
      case 'mark':{
        const done=b.getAttribute('aria-pressed')!=='true';
        if(await change('mark',{id:+id,done})&&b.isConnected){
          $('.habit-area').innerHTML=habits();
          $('.error',modal).textContent='';
          $(`[data-do="buddy:mark:${id}"]`)?.focus({preventScroll:true});
        }
        return;
      }
      case 'delete':case 'forget':return confirmDelete(key,id);
      case 'confirm':{
        const dated=id.includes('-');
        if(await change(dated?'forget':'delete',dated?{day:id}:{id:+id})&&b.isConnected&&modal.open)
          return dated?journal(offset,b):habitDialog();
      }
    }
  }
  // Each displayed board owns one round. Closing the dialog invalidates its pending cues.
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const live=element=>modal.open&&element.isConnected;
  let round,answerDigits='';
  document.addEventListener('keydown',e=>{
    if(!modal.open||e.repeat||e.metaKey||e.ctrlKey||e.altKey||!/^[1-4]$/.test(e.key))return;
    const pad=$(`[data-do="buddy:pad:${+e.key-1}"]:enabled`,modal);
    if(pad){e.preventDefault();pad.click()}
  });
  function gameIntro(result){
    const victory=result?.completed===data.rounds;
    dialog('pattern',`<div class="game-overview">
      ${art('pattern')}
      ${result?`<strong>${t(victory?'patternWin':'patternFail')} ${result.completed}/${data.rounds}</strong>`:''}
      ${result?.reward?`<div class="payout">+ ${amount(result.reward)}</div>`:''}
      <p>${t('patternHelp')}</p>
      <div class="row"><b>${t('patternBest')} ${data.best}/${data.rounds}</b>
        ${data.won?`<span>${icon('check')}${t('dayPaid')}</span>`:amount(data.prize)}</div>
      <div class="session-actions">${activitySound.control()}
        ${result?btn('buddy:shop','shop',bagIcon+t('shop'),'soft'):''}
        ${btn('buddy:round',result?'replay':'beginSession',icon('play')+t(result?'replay':'beginSession'),'primary')}</div>
      </div>`);
  }
  async function startGame(b){
    b.disabled=true;
    try{
      const next=await api('pattern',{action:'start'});
      if(live(b))await playRound(next);
    }finally{b.disabled=false}
  }
  function cue(pad,i,duration){
    activitySound.note([329.63,392,493.88,659.26][i]);
    pad.classList.add('lit');
    setTimeout(()=>pad.classList.remove('lit'),duration);
  }
  async function playRound(next){
    round=next;answerDigits='';
    dialog('pattern',`<div class="pattern-board">
      <div class="row"><b>${t('level')} ${round.round} / ${data.rounds}</b>${activitySound.control()}</div>
      <strong aria-live="polite">${t('watchPattern')}</strong>
      <div class="pattern-pads">${['▲','●','■','◆'].map((shape,i)=>
        `<button data-do="buddy:pad:${i}" disabled><span>${shape}</span><small>${i+1}</small></button>`).join('')}</div>
      <div class="round-dots">${[...round.pattern].map(()=>'<i></i>').join('')}</div></div>`);
    const board=$('.pattern-board'),pads=all('.pattern-pads button');
    await wait(680);
    for(const digit of next.pattern){
      if(!live(board))return;
      cue(pads[digit],digit,410);
      await wait(640);
    }
    if(!live(board))return;
    $('strong',board).textContent=t('playPattern');
    pads.forEach(el=>el.disabled=false);
  }
  async function pressPad(digit,b){
    if(b.disabled||!round||answerDigits.length===round.pattern.length)return;
    const board=b.closest('.pattern-board');
    cue(b,digit,175);
    board.querySelectorAll('.round-dots i')[answerDigits.length].classList.add('filled');
    answerDigits+=digit;
    if(answerDigits.length<round.pattern.length)return;
    all('.pattern-pads button').forEach(el=>el.disabled=true);
    let next;
    try{next=await api('pattern',{action:'answer',answer:answerDigits,token:round.token})}
    catch(err){if(live(board))gameIntro();throw err}
    if(next.finished){
      data=next.together;revision++;wallet=next.wallet;
      refreshShop();refreshCloset();refresh();
    }
    if(!live(board))return;
    if(!next.finished)$('strong',board).textContent=t('matchPattern');
    await wait(next.finished?270:530);
    if(!live(board))return;
    if(!next.finished)return playRound(next);
    if(next.completed===data.rounds)[523,659,784,1046].forEach((hz,i)=>activitySound.note(hz,i*.12));
    gameIntro(next);
  }
  return {load,sync,heading,pageHTML,mount,action,addHabit,writeNote};
})();

