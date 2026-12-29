'use strict';
// The editor is a local preview. Only the play button sends a scene to the simulator.
let mix, editingName='', pendingSave=false;
const shuffleIcon='<svg class="icon" viewBox="0 0 24 24"><path d="M3 6h2c7 0 7 12 14 12h2m-4-4 4 4-4 4M3 18h2q3 0 5-3m4-6q2-3 5-3h2m-4-4 4 4-4 4"/></svg>';
const sceneValues=({mood,move,light})=>({mood,move,light});
const findScene=id=>wallet.scenes.find(s=>s.id===Number(id));
const sceneText=s=>[s.mood,s.move,s.light].map(id=>t(id||'noMove')).join(' · ');
function initialMix(){
  const load=(k,alt)=>choicesFor(k).includes(robot[k])?robot[k]:alt;
  return {mood:load('mood','happy'),move:load('move','')||'nod',light:load('light','classic')};
}
function studioHeader(){
  return `<div class="heading"><h1>${t('studioTitle')}</h1>
    <a class="demo to-shop" href="#arcade">${bagIcon}${t('shop')}${amount(wallet.balance)}</a></div>`;
}
function studio(){
  if(!mix||Object.keys(mix).some(k=>!choicesFor(k).includes(mix[k])))mix=initialMix();
  return `<section class="card fitting composer">
    ${previewStage()}
    <output class="mix-caption" aria-live="polite" aria-atomic="true">${sceneText(mix)}</output>
    <div class="studio-tools">
      ${btn('shuffle','shuffle',shuffleIcon,'soft')}
      ${btn('saveScene','save',icon('plus')+t('save'),'soft save-scene')}
      ${btn('perform','perform',icon('play')+t('perform'),'primary')}
    </div>
    </section>
    <section class="card racks">${racks()}</section>
    <section class="scene-library">${library()}</section>`;
}
function tile(id){
  if(!id)return `<span class="still-art">${icon('pause')}</span>`;
  if(moods.includes(id))return `<span class="basic-art">${face(id)}</span>`;
  return productArt(id);
}
function racks(){
  return Object.entries(categories).map(([k,c])=>{
    const list=choicesFor(k);
    return `<div class="rack">
      <div class="row"><h2>${icon(c.icon)}${t(c.label)}</h2>
      ${unlocked(k).length<c.items.length?btn('category:'+k,'chooseMore',bagIcon+t('shop')+icon('chevron-right'),'link'):''}</div>
      <div class="rack-frame">
      ${btn('previous:'+k,'previous',icon('arrow-left'),'rail-prev')}
      <div class="rail" id="rail-${k}">${list.map(id=>`<button data-do="pick:${k}:${id}" aria-pressed="${mix[k]===id}" class="sw-${id}">
        <span class="offer-art">${tile(id)}</span><b>${t(id||'noMove')}</b></button>`).join('')}</div>
      ${btn('next:'+k,'next',icon('arrow-right'),'rail-next')}</div>
    </div>`;
  }).join('');
}
function sceneCard(s){
  return `<article class="card scene-card">
    <button class="scene-play" data-do="playScene:${s.id}" title="${t('perform')}">
      <span class="scene-icon sw-${s.mood}"><span class="offer-art">${tile(s.mood)}</span>${icon('play')}</span>
      <span><strong>${esc(s.name)}</strong><small>${sceneText(s)}</small></span>
    </button>
    ${btn('editScene:'+s.id,'editScene',icon('pencil'),'square')}
    ${btn('removeScene:'+s.id,'remove',icon('trash-2'),'square')}
    </article>`;
}
function library(){
  return `<h2>${sparkle}${t('myScenes')}<span>${wallet.scenes.length} / 12</span></h2>
    ${wallet.scenes.length?`<div class="scene-cards">${wallet.scenes.map(sceneCard).join('')}</div>`:
    `<button class="first-save" data-do="saveScene">${icon('plus')}<span>${t('freeMix')}</span></button>`}`;
}
function positionRail(rail){
  const left=rail.scrollLeft;
  rail.previousElementSibling.hidden=left<2;
  rail.nextElementSibling.hidden=left+rail.clientWidth>=rail.scrollWidth-2;
}
function centerChoice(k){
  const rail=$('#rail-'+k);
  const current=$('[aria-pressed=true]',rail);
  if(current)rail.scrollLeft=current.offsetLeft+(current.clientWidth-rail.clientWidth)/2;
  positionRail(rail);
}
function updateMix(){
  if(page!=='studio')return;
  all('.rail button').forEach(b=>{
    const [,k,id]=b.dataset.do.split(':');
    b.setAttribute('aria-pressed',String(id===mix[k]));
  });
  for(const k of Object.keys(categories))centerChoice(k);
  const caption=$('.composer .mix-caption');
  if(caption && caption.textContent!==sceneText(mix))caption.textContent=sceneText(mix);
  setPreview(mix);
}
function bindRails(){
  all('.rail').forEach(rail=>rail.addEventListener('scroll',()=>positionRail(rail),{passive:true}));
  updateMix();
}
// Mobile browsers can resize the viewport before app.js has finished loading.
let railFrame;
window.addEventListener('resize',()=>{
  cancelAnimationFrame(railFrame);
  railFrame=requestAnimationFrame(()=>document.querySelectorAll('.rail').forEach(positionRail));
});
function refreshStudio(){
  if(page!=='studio'||!$('.racks'))return;
  $('.heading').outerHTML=studioHeader();
  $('.racks').innerHTML=racks();
  $('.scene-library').innerHTML=library();
  bindRails();
}
function shuffle(){
  const pick=k=>{
    const pool=choicesFor(k).filter(id=>id&&id!==mix[k]);
    return pool.length?pool[Math.floor(Math.random()*pool.length)]:mix[k];
  };
  mix={mood:pick('mood'),move:pick('move'),light:pick('light')};
  editingName='';
  updateMix();
}
function openSave(){
  dialog('save',`<form data-form="scene">
    <div class="save-summary">${sparkle}${sceneText(mix)}</div>
    <label>${t('sceneTitle')}<input required maxlength="32" pattern=".*\\S.*" name="name" autofocus autocomplete="off" value="${esc(editingName)}" placeholder="${t('sceneExample')}"></label>
    <small class="overwrite" hidden>${t('sceneReplace')}</small>
    <div class="actions">${btn('close','cancel',t('cancel'),'soft')}<button class="primary">${icon('check')}${t('save')}</button></div>
  </form>`);
  const input=$('input',modal);
  const hint=()=>$('.overwrite',modal).hidden=!wallet.scenes.some(s=>s.name===input.value.trim());
  input.addEventListener('input',hint);
  hint();
  input.select();
}
async function persistScene({name}){
  if(pendingSave)return;
  pendingSave=true;
  const form=$('form',modal);
  try{
    wallet=await api('studio/save',{...mix,name:name.trim()});
    if(modal.contains(form))modal.close();
    editingName='';
    refreshStudio();
    toast(t('sceneSaved'));
  }finally{pendingSave=false}
}
async function playScene(s){
  if(!s)return;
  await command('scene',sceneValues(s));
  if(page!=='home')location.hash='home';
  else refreshCloset(true);
}
async function studioAction(key,v,id){
  switch(key){
    case 'previous':case 'next':{
      const rail=$('#rail-'+v);
      rail.scrollBy({left:(key==='next'?1:-1)*rail.clientWidth*.8,behavior:erzhanTheme.scrollBehavior});break;
    }
    case 'pick':mix[v]=id;updateMix();break;
    case 'shuffle':shuffle();break;
    case 'saveScene':openSave();break;
    case 'perform':await playScene(mix);break;
    case 'editScene':{
      const s=findScene(v);
      if(!s)return;
      mix=sceneValues(s);
      editingName=s.name;
      updateMix();
      $('.composer').scrollIntoView({behavior:erzhanTheme.scrollBehavior,block:'center'});break;
    }
    case 'removeScene':{
      const s=findScene(v);
      if(s)dialog('sceneRemove',`<p class="scene-name">${esc(s.name)}</p><div class="actions">${btn('close','cancel',t('cancel'),'soft')}${btn('deleteScene:'+s.id,'remove',t('remove'),'primary')}</div>`);
      break;
    }
    case 'deleteScene':{
      wallet=await api('studio/delete',{id:Number(v)});
      modal.close();refreshStudio();break;
    }
  }
}
function refreshShortcuts(){
  const line=$('.shortcuts');
  if(!line)return;
  line.innerHTML=`<button type="button" data-do="shortcuts" class="browse-moves">${icon('zap')}${t('remoteGesture')}${icon('chevron-right')}</button><div class="quick">${quickButtons()}</div>`;
}
function quickButtons(expanded=false){
  const moves=['nod',...unlocked('move')];
  const saved=wallet.scenes.map(s=>`<button data-do="playScene:${s.id}" title="${esc(s.name)}">${sparkle}<span>${esc(s.name)}</span></button>`);
  const launch=moves.map(id=>`<button data-do="launch:${id}">${icon('play')}<span>${t(id)}</span></button>`);
  const items=[...saved,...launch];
  if(expanded)return items.join('');
  const more=items.length>2?btn('shortcuts','shortcuts','•••','more-quick'):'';
  return items.slice(0,2).join('')+more;
}
let moveExpiry;
function syncEffects(){
  const bot=$('.hero .bot');
  if(!bot)return;
  const motion=robot.move||'', lamp=robot.light||'classic';
  const key=[lamp,motion,robot.moveId].join('/');
  if(bot.dataset.cue!==key){
    bot.dataset.cue=key;
    dressBot(bot,lamp,motion,false,4000-robot.remainingMs);
    playNotes(motion,robot.remainingMs);
    clearTimeout(moveExpiry);
    if(motion){
      const moveId=robot.moveId;
      moveExpiry=setTimeout(()=>{
        if(robot.moveId===moveId&&robot.move){
          robot.move='';robot.remainingMs=0;
          updateRobot();
        }
      },robot.remainingMs);
    }
    const stop=$('.end-motion');
    stop.hidden=!motion;
    if(motion)stop.innerHTML=icon('circle-stop')+t(motion);
  }
  syncFaceMode();
}

