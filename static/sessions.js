'use strict';
const activitySound=(()=>{
  let ctx,enabled=false;
  function note(frequency,delay=0){
    if(!ctx||!enabled)return;
    const wave=ctx.createOscillator(),gain=ctx.createGain(),start=ctx.currentTime+delay;
    wave.frequency.value=frequency;
    gain.gain.setValueAtTime(0,start);
    gain.gain.linearRampToValueAtTime(.095,start+.018);
    gain.gain.exponentialRampToValueAtTime(.0001,start+.45);
    wave.connect(gain).connect(ctx.destination);
    wave.start(start);wave.stop(start+.48);wave.onended=()=>gain.disconnect();
  }
  function control(){
    if(!window.AudioContext)return '';
    return btn('buddy:audio',enabled?'soundStop':'soundStart',enabled?icon('volume-2'):muteIcon,'square session-sound');
  }
  function toggle(){
    if(!ctx)ctx=new AudioContext();
    enabled=!enabled;
    if(enabled){ctx.resume().catch(()=>{});note(523)}
    const button=$('.session-sound',modal);
    if(button)button.outerHTML=control();
  }
  return {note,control,toggle};
})();
const sessions=(()=>{
  const make=mins=>({total:mins*60000,left:mins*60000,until:0,phase:'ready'});
  const timers={breathe:make(1),focusTime:make(25)};
  let pulse,focusKey;
  const format=ms=>[Math.floor(Math.ceil(ms/1000)/60),Math.ceil(ms/1000)%60].map(n=>String(n).padStart(2,'0')).join(':');
  const current=()=>$('.session-view',modal)?.dataset.kind;
  function persist(){
    try{sessionStorage.setItem(focusKey,JSON.stringify(timers.focusTime))}catch{}
  }
  function init(){
    if(!user)return;
    focusKey='erzhan.timer.'+user.id;
    try{
      const cache=JSON.parse(sessionStorage.getItem(focusKey));
      if(cache&&Number.isFinite(cache.total)&&cache.total>=60000&&cache.total<=7200000&&
        Number.isFinite(cache.left)&&Number.isFinite(cache.until)&&['running','paused','done'].includes(cache.phase)){
        timers.focusTime=cache;
      }
    }catch{}
    drawMini();schedule();
  }
  function drawMini(){
    const focus=timers.focusTime;
    let chip=$('.mini-timer');
    if(focus.phase==='ready'||current()==='focusTime'&&modal.open){
      chip?.remove();return;
    }
    if(!chip){
      chip=document.createElement('button');
      chip.className='mini-timer';chip.dataset.do='buddy:focusTime';
      document.body.append(chip);
    }
    chip.classList.toggle('ended',focus.phase==='done');
    chip.innerHTML=icon(focus.phase==='done'?'circle-check':focus.phase==='paused'?'pause':'timer')+
      (focus.phase==='done'?t('completeSession'):format(focus.left));
    chip.title=t('focusTime');
  }
  function view(kind){
    const timer=timers[kind], breathing=kind==='breathe', ready=timer.phase==='ready',done=timer.phase==='done';
    const running=timer.phase==='running',label=running?'pauseSession':ready?'beginSession':done?'replay':'resumeSession';
    const dial=`<div class="session-dial ${breathing?'petal-dial':'focus-dial'}">
      ${breathing?`<div class="petals">${Array.from({length:8},(_,i)=>`<i style="--angle:${45*i}deg"></i>`).join('')}</div>`:''}
      <svg viewBox="0 0 200 200" aria-hidden="true"><circle pathLength="100" cx="100" cy="100" r="94"/><circle class="time-progress" pathLength="100" cx="100" cy="100" r="94"/></svg>
      <div><b class="clock-value"></b><span class="session-state" aria-live="polite"></span></div></div>`;
    const presets=breathing?[1,2,3]:[5,15,25];
    return `<div class="session-view" data-kind="${kind}">
      ${dial}
      <p class="session-tip">${t(done?(breathing?'niceSession':'completeSession'):breathing?'readyBreathe':'alarmHint')}</p>
      ${ready?`<div class="segment duration">${presets.map(m=>`<button data-do="buddy:duration:${m}" aria-pressed="${m*60000===timer.total}">${m} ${t('minuteUnit')}</button>`).join('')}
      ${breathing?'':`<label><input type="number" inputmode="numeric" id="custom-duration" min="1" max="120" required value="${timer.total/60000}" aria-label="${t('customMins')}">${t('minuteUnit')}</label>`}</div>`:''}
      <div class="session-actions">${activitySound.control()}
        ${!ready?btn('buddy:resetTime','restartSession',t('restartSession'),'soft'):''}
        ${btn('buddy:startTime',label,icon(running?'pause':'play')+t(label),'primary')}
      </div>
      ${!ready&&!breathing?btn('close',done?'endSession':'minimize',t(done?'endSession':'minimize'),'link shrink-clock'):''}</div>`;
  }
  function updateDial(kind){
    const timer=timers[kind],view=$('.session-view',modal);
    if(!view||kind!==current())return;
    const passed=timer.total-timer.left,second=(passed/1000)%10;
    $('.clock-value',view).textContent=format(timer.left);
    $('.time-progress',view).style.strokeDashoffset=100*passed/timer.total;
    const petals=$('.petals',view);
    const status=timer.phase==='done'?'completeSession':timer.phase==='paused'?'pauseSession':
      petals&&timer.phase==='running'?(second<4?'breatheIn':'breatheOut'):kind;
    const text=$('.session-state',view);
    if(text.textContent!==t(status))text.textContent=t(status);
    if(petals){
      const progress=second<4?second/4:1-(second-4)/6;
      petals.style.setProperty('--open',(1-Math.cos(Math.PI*progress))/2);
    }
  }
  function redraw(kind){
    const area=$('.session-view',modal);
    if(kind===current()&&area){
      area.outerHTML=view(kind);
      updateDial(kind);
    }
    drawMini();
  }
  function open(kind){
    dialog(kind,view(kind));updateDial(kind);drawMini();
  }
  function schedule(){
    clearInterval(pulse);
    const active=Object.values(timers).some(t=>t.phase==='running');
    if(active)pulse=setInterval(tick,timers.breathe.phase==='running'?100:350);
  }
  function tick(){
    for(const [kind,timer] of Object.entries(timers)){
      if(timer.phase!=='running')continue;
      const last=timer.left;
      timer.left=Math.max(0,Math.min(timer.total,timer.until-Date.now()));
      if(!timer.left){
        timer.phase='done';
        if(kind==='focusTime')persist();
        activitySound.note(523);activitySound.note(659,.14);activitySound.note(784,.28);
        redraw(kind);schedule();
      }else{
        updateDial(kind);
        if(kind==='focusTime'&&Math.ceil(last/1000)!==Math.ceil(timer.left/1000))drawMini();
      }
    }
  }
  function setDuration(mins){
    const kind=current();
    if(!kind||timers[kind].phase!=='ready'||!Number.isInteger(mins)||mins<1||mins>120)return;
    timers[kind]=make(mins);
    all('.duration button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do.endsWith(':'+mins))));
    if($('#custom-duration'))$('#custom-duration').value=mins;
    updateDial(kind);
  }
  function control(key,value){
    const kind=current(),timer=timers[kind];
    if(!timer)return;
    if(key==='duration')return setDuration(+value);
    if(key==='resetTime')timers[kind]=make(timer.total/60000);
    else if(timer.phase==='running'){
      tick();
      if(timer.phase==='running')timer.phase='paused';
    }else{
      const input=$('#custom-duration');
      if(input&&!input.reportValidity())return;
      if(input)timer.total=timer.left=Number(input.value)*60000;
      if(timer.phase==='done')timer.left=timer.total;
      timer.until=Date.now()+timer.left;timer.phase='running';
      activitySound.note(523);
    }
    if(kind==='focusTime')persist();
    redraw(kind);schedule();
  }
  function closed(){
    timers.breathe=make(timers.breathe.total/60000);
    if(timers.focusTime.phase==='done'&&current()==='focusTime'){timers.focusTime=make(timers.focusTime.total/60000);persist()}
    drawMini();schedule();
  }
  document.addEventListener('change',e=>{if(e.target.id==='custom-duration'&&e.target.validity.valid)setDuration(+e.target.value)});
  window.addEventListener('pageshow',e=>{if(e.persisted)tick()});
  return {init,open,control,closed,drawMini};
})();

