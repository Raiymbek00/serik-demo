const modal=$('#modal'),cover=$('#cover'),overlay=$('#overlay');
let page='',returnTo,prevTime=0,accum=0,playID=0;
const deck=(act,label,i)=>`<button class="pane" data-act="${act}">${ico(i)}${label}</button>`;
const go=(action,label,i='play')=>`<button data-act="${action}" class="go"><span>${ico(i)}${label}</span><em></em></button>`;
const close=`<button class="pane x" data-act="back" aria-label="${tr('close')}">${ico('close')}</button>`;
const row=(a,b)=>`<div class="line"><span>${a}</span><b>${b}</b></div>`;
const mini=(act,i,name)=>`<button class="pane" aria-label="${name}" data-act="${act}">${ico(i)}</button>`;
const coin='<img class="coin" src="/serik-demo/static/coin.svg" alt="">';
const leave=`<a class="leave" href="/serik-demo/#arcade">${ico('l')}${tr('exit')}</a>`;
const shop=`<a class="go shop" href="/serik-demo/#arcade"><span>${coin}${tr('shop')}</span><em></em></a>`;
function bonusLink(missions=[]){
 const ready=missions.filter(item=>!item.claimed&&item.progress>=item.goal);
 const amount=ready.reduce((sum,item)=>sum+item.reward,0);
 if(!amount)return '';
 return `<a href="/serik-demo/#missions" class="bonus">${tr('dailyBonus')} <span>+${format(amount)} ${coin}${ico('r')}</span></a>`
}
function updateSound(){
 $('#soundI').innerHTML=ico(save.sfx?'vol':'mute');
 $('#playI').innerHTML=ico(radio.active()?'pause':'play');
 $('#radio').classList.toggle('playing',radio.active());radio.sync();
}
function menuUpdate(){
 const m=modes[save.mode];$('#mode').textContent=m[0];$('#modeText').textContent=m[1];$('#modeIcon').innerHTML=ico(m[2]);
 $('#best').textContent=format(save.record[save.mode]);
 $('#balance').textContent=format(wallet.balance);
 $('.wallet').setAttribute('aria-label',`${tr('balance')} ${format(wallet.balance)} · ${tr('shop')}`);
 updateSound();
}
function showMenu(){
 stopLoop();clearKeys();phase='title';page='';cover.hidden=false;overlay.hidden=true;setModal(false);
 $('#hud').hidden=true;$('#pause').hidden=true;canvas.hidden=true;menuUpdate();radio.motor();
}
function showPlay(){
 overlay.hidden=true;setModal(false);page='';cover.hidden=true;canvas.hidden=false;$('#hud').hidden=false;
 $('#pause').hidden=false;radio.sync();startLoop()
}
function setModal(isModal){
 for(let el of [cover,$('#hud'),$('#topbtn')])el.inert=isModal
}
function openPage(kind,title,html,canClose=true){
 setModal(true);page=kind;overlay.hidden=false;modal.innerHTML=(canClose?close:'')+`<h2>${title}</h2>`+html;
 overlay.scrollTop=0;radio.motor();radio.sync();
}
function showHelp(){
 const instructions=tr(['raceHelp','timeHelp','lifeHelp'][save.mode]);
 const key=(...items)=>items.map(k=>`<kbd>${k}</kbd>`).join(' ');
 openPage('help',tr('help'),`<p><b>${modes[save.mode][0]}.</b> ${instructions}</p>
 <p>${tr('controls')}</p>
 ${row(tr('steer'),key('←','→','A','D'))}${row(tr('brake'),key('↓','S'))}${row(tr('hold'),key(tr('space'),'↑'))}${row(tr('pause'),key('Esc','P'))}
 <p>${tr('mobile')}</p><p class="terms">${coin} ${tr('terms')}</p>${go('start',tr('play'))}`)
}
function garage(init=false){
 if(init){selModel=save.model;selPaint=save.paint}
 const m=models[selModel];
 openPage('garage',tr('garage'),`<div class="select">${mini('modelL','l',tr('prevCar'))}<strong>${m.name}</strong>${mini('modelR','r',tr('nextCar'))}</div>
 <canvas id="carview"></canvas>
 <div class="swatches">${V.map((col,i)=>`<button class="${selPaint===i?'sel':''}" data-act="paint" data-index="${i}" aria-label="${tr('colors')[i]}" style="--color:${col}"></button>`).join('')}</div>
 <div class="perf"><div>${tr('speed')}<b>${m.speed} ${tr('kph')}</b></div><div>0–100 ${tr('kph')}<b>${decimal(-Math.log(1-48/m.speed)*m.speed/3.6/(.48*m.acc))} ${tr('sec')}</b></div><div>${tr('handling')}<b>${['8','7','10'][selModel]} / 10</b></div></div>
 ${go('apply',tr('select'),'garage')}`);
 studio()
}
function pause(){
 if(!['count','run'].includes(phase))return;
 returnTo=phase;phase='paused';stopLoop();clearKeys();
 openPage('pause',tr('pause'),`<p>${modes[save.mode][0]} · ${models[g.type].name}</p>
 ${row(tr('distance'),dist(g.z))}${row(tr('score'),format(g.points))}
 <div class="lower"><button class="pane" data-act="music">${tr('music')} ${ico(save.music?'vol':'mute')}</button><button class="pane" data-act="sound">${tr('effects')} ${ico(save.sfx?'vol':'mute')}</button></div>
 ${go('resume',tr('continue'))}<div class="lower">${deck('start',tr('restart'),'again')}${deck('title',tr('menu'),'home')}</div>${leave}`);
}
function resume(){phase=returnTo;showPlay()}

// A run has one server ticket. Resending its immutable result can only return the same receipt.
let pending=false;
async function racePost(endpoint,data){
 if(endpoint==='start')return {run:Date.now()};
 const result=structuredClone(wallet),reward=10;
 result.best[save.mode]=Math.max(result.best[save.mode],data.score);
 result.plays++;result.balance+=reward;result.earned+=reward;
 result.missions[0].progress=1;result.missions[1].progress+=data.distance;
 result.missions[2].progress=result.best.filter(Boolean).length;
 try{sessionStorage.setItem('serik.demo.wallet',JSON.stringify(result))}catch{}
 return {wallet:result,reward};
}
function unauthenticated(error){return [401,403].includes(error.status)}
async function requestRace(){
 pending=true;
 openPage('loading','NITRO RUSH',`<p role="status">${tr('loading')}</p>`,false);
 try{
   const {run}=await racePost('start',{mode:save.mode});
   if(!run)throw new Error('Missing race ticket');
   initRace(run);
   if(document.hidden)pause()
 }catch(error){
   phase='title';
   const login=unauthenticated(error);
   openPage('failed','NITRO RUSH',`<p role="alert">${tr(login?'login':'startFail')}</p>
     ${login?'':go('start',tr('retry'),'again')}${leave}`,false)
 }finally{pending=false}
}
function finish(){
 if(g.over)return;g.over=true;
 const win=g.z>=g.length;
 if(g.mode===0)g.points+=(6-g.place)*1000+Math.max(0,Math.round((110-g.t)*90));
 if(g.mode===1&&win)g.points+=Math.round(Math.max(g.left,0)*150);
 phase='done';stopLoop();clearKeys();radio.sfx('end');
 const title=g.mode===0?(g.place===1?'won':'finish'):(win?'done':g.mode===1?'timeout':'end');
 const rank=g.mode===0?row(tr('place'),g.place+' / 6')+row(tr('bestTime'),clock(Math.min(g.t,save.time||g.t))):'';
 g.result={run:g.run,score:g.points,distance:Math.floor(Math.min(g.length,g.z)),seconds:g.t};
 openPage('done',tr(title),`<span class="yellow"><span id="recordLabel">${tr('score')}</span> · ${format(g.points)}</span>
 <div id="receipt" aria-live="polite"></div>
 <div class="results">${rank}${row(tr('distance'),dist(Math.min(g.length,g.z)))}${row(tr('time'),clock(g.t))}${row(tr('passed'),g.passed)}${row(tr('record'),'<span id="confirmedBest">'+format(save.record[g.mode])+'</span>')}</div>
 <div id="nextActions" hidden>${shop}<div class="lower">${deck('start',tr('again'),'again')}${deck('title',tr('menu'),'home')}</div></div>`,false);
 collectReward()
}
async function collectReward(){
 if(pending||!g?.result||page!=='done')return;
 pending=true;
 const receipt=$('#receipt');
 receipt.innerHTML=`<p role="status">${tr('saving')}</p>`;
 $('#nextActions').hidden=true;
 try{
  const {reward,wallet:confirmed}=await racePost('finish',g.result);
  const isBest=save.record[g.mode]<g.points;
  Object.assign(wallet,confirmed);
  save.record=wallet.best;
  if(!g.mode&&(!save.time||save.time>g.t))save.time=g.t;
  store();
  $('#confirmedBest').textContent=format(save.record[g.mode]);
  if(isBest&&save.record[g.mode]===g.points)$('#recordLabel').textContent=tr('newBest');
  receipt.innerHTML=`<div class="reward">
    <div>${coin}<b id="earned">+${format(reward)}</b><strong>${tr(reward?'earned':'noReward')}</strong></div>
    <small>${tr('balance')} · ${format(wallet.balance)}</small>
    <small>${tr('conversion')}</small>
    ${g.result.distance<100?`<small>${tr('minDist')}</small>`:''}
  </div>${bonusLink(confirmed.missions)}`;
  g.result=null
 }catch(error){
  const rejected=[400,404,409,422].includes(error.status),login=unauthenticated(error);
  receipt.innerHTML=`<p role="alert">${tr(login?'login':rejected?'badResult':'saveFail')}</p>`+
    (login||rejected?'':deck('retryFinish',tr('retry'),'again'))
 }finally{
   pending=false;$('#nextActions').hidden=false
 }
}

function clearKeys(){keys.clear();fingers.clear();all('[data-k]').forEach(el=>el.classList.remove('on'))}
function stopLoop(){cancelAnimationFrame(playID);playID=0}
function startLoop(){stopLoop();prevTime=performance.now();accum=0;playID=requestAnimationFrame(frame)}
function frame(t){
 let dt=clamp((t-prevTime)/1000,0,.125);prevTime=t;
 accum+=dt;
 while(accum>=1/120){simulate(1/120);accum-=1/120}
 // The starting grid is static until the countdown ends.
 if(phase!=='count')drawGame();
 syncHud();radio.motor();
 if(phase==='count'||phase==='run')playID=requestAnimationFrame(frame);
}
function back(){
 if(pending)return;
 if(page==='pause')resume();
 else if(page)showMenu();
 else pause()
}
async function action(k,b){
 if(pending)return;
 const wasPlaying=radio.active();
 radio.init();radio.sfx('click');
 switch(k){
  case 'start':await requestRace();break;
  case 'retryFinish':await collectReward();break;
  case 'prev':case 'next':save.mode=(save.mode+(k==='prev'?2:1))%3;menuUpdate();store();break;
  case 'title':showMenu();break;
  case 'garage':garage(true);break;
  case 'modelR':case 'modelL':selModel=(selModel+(k==='modelL'?2:1))%3;garage();break;
  case 'paint':selPaint=Number(b.dataset.index);garage();break;
  case 'apply':save.paint=selPaint;save.model=selModel;store();showMenu();break;
  case 'help':showHelp();break;
  case 'pause':pause();break;
  case 'resume':resume();break;
  case 'back':back();break;
  case 'music':save.music=!wasPlaying;store();if(page==='pause')b.innerHTML=tr('music')+' '+ico(save.music?'vol':'mute');break;
  case 'sound':save.sfx=!save.sfx;store();if(page==='pause')b.innerHTML=tr('effects')+' '+ico(save.sfx?'vol':'mute');break;
  case 'full':
   try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('#fullscreen').hidden=true}
   break;
 }
 updateSound()
}
const bindings={ArrowLeft:'left',ArrowRight:'right',ArrowDown:'brake',KeyS:'brake',KeyA:'left',KeyD:'right',Space:'nitro',ShiftLeft:'nitro',ShiftRight:'nitro',ArrowUp:'nitro',KeyW:'nitro'};
document.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(!e.repeat)back();return}
 if(['count','run'].includes(phase)){
  if(bindings[e.code]){e.preventDefault();keys.add(bindings[e.code])}
  return
 }
 if(e.repeat)return;
 if(e.code==='Enter'||e.code==='Space'){
  if(['A','BUTTON'].includes(e.target.tagName)&&e.target.offsetWidth)return;
  e.preventDefault();action(page==='garage'?'apply':phase==='paused'?'resume':'start')
 }else if(['ArrowLeft','ArrowRight'].includes(e.code)){
  const left=e.code==='ArrowLeft';
  if(!page)action(left?'prev':'next');
  if(page==='garage')action(left?'modelL':'modelR')
 }
});
document.addEventListener('keyup',e=>keys.delete(bindings[e.code]));
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-act]');if(!b)return;
 if(!overlay.hidden&&!overlay.contains(b))return;
 b.blur();action(b.dataset.act,b)
});
for(let b of all('[data-k]')){
 b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);fingers.set(e.pointerId,b.dataset.k);b.classList.add('on')});
 for(let type of ['pointerup','lostpointercapture','pointercancel'])b.addEventListener(type,e=>{fingers.delete(e.pointerId);b.classList.toggle('on',held(b.dataset.k))})
}
window.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('blur',()=>{clearKeys();pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();radio.sync()});
window.addEventListener('resize',()=>{resize();if(page==='garage')studio();if(g&&phase!=='title')drawGame()});
if(!document.fullscreenEnabled)$('#fullscreen').hidden=true;
if(!reduce)$('#dust').innerHTML=Array.from({length:40},()=>`<i style="top:${rnd()*76+16}%;left:${rnd()*92}%;animation-delay:-${rnd()*9}s;animation-duration:${rnd()*7+4}s"></i>`).join('');
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
resize();showMenu()
