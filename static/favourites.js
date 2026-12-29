'use strict';

window.favourites=(()=>{
  Object.assign(words,{
    favTitle:['Таңдаулы','Избранное','Favorites'],
    favEdit:['Таңдаулыны өңдеу','Настроить избранное','Edit favorites'],
    favHint:['Төрт әрекетке дейін таңдаңыз','Выберите до четырёх действий','Choose up to four actions'],
    favReset:['Бастапқы тізім','Сбросить','Reset'],
    favSaved:['Таңдаулы сақталды','Избранное сохранено','Favorites saved'],
    favActivities:['Күнделікті істер','Занятия','Activities'],
    favFocus:['Таймер','Таймер','Timer'],
    favProfile:['Профиль','Профиль','Profile'],
    favLook:['Түстер','Цвета','Colors'],
    favLookLong:['Көз түсі мен жарық','Цвет глаз и подсветка','Eyes and lighting'],
    favOn:['Қосылды','Включено','Activated']
  });
  const defaults=['move:nod','activity:breathe','activity:focusTime'];
  const max=4;
  const memory=new Map();
  const key=()=> 'serik.favourites.v1.'+user.login;
  const wave='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m8.7 11.4-3-5a1.5 1.5 0 0 1 2.6-1.5l3 5m0 0L8.6 5a1.5 1.5 0 0 1 2.6-1.5l2.9 5.1m0 0-1.5-2.7a1.5 1.5 0 0 1 2.6-1.5l4 7A7.2 7.2 0 0 1 7 19l-4-5.4a1.6 1.6 0 0 1 2.4-2L8 14.3 5.6 10a1.5 1.5 0 0 1 2.6-1.5M18 2.2a6.2 6.2 0 0 1 3.6 4.9M3 18a7 7 0 0 0 4.2 3.9"/></svg>';
  function catalog(){
    const items=new Map();
    function put(group,id,label,symbol,short=label,device=false){
      items.set(id,{id,label,short,group,symbol,device});
    }
    put('favActivities','activity:breathe',t('breathe'),'flower-2');
    put('favActivities','activity:focusTime',t('focusTime'),'timer',t('favFocus'));
    put('favActivities','activity:scenery',t('scenery'),'images');
    put('favActivities','activity:voice',t('speakNow'),'audio-lines',t('speakNow'),true);
    put('favActivities','profile',t('profile'),'user',t('favProfile'));
    put('favActivities','colors',t('favLookLong'),'settings-2',t('favLook'));
    for(const s of wallet.scenes)put('myScenes','scene:'+s.id,s.name,'play',s.name,true);
    for(const kind of ['move','mood','light']){
      const [group,symbol]=({move:['catMove','zap'],mood:['catMood','smile'],light:['catLight','sun']})[kind];
      for(const id of choicesFor(kind).filter(Boolean)){
        put(group,kind+':'+id,t(id),id==='nod'?'wave':symbol,t(id),true);
      }
    }
    return items;
  }
  function selection(items){
    let stored=memory.get(key());
    if(!stored)try{stored=JSON.parse(localStorage.getItem(key()))}catch{}
    const ids=Array.isArray(stored)?stored:defaults;
    return [...new Set(ids)].filter(id=>items.has(id)).slice(0,max);
  }
  function art(item){return item.symbol==='wave'?wave:icon(item.symbol)}
  function rows(compact){
    const items=catalog(), picked=selection(items);
    if(!picked.length)return `<button type="button" class="sfav-empty" data-sfav="edit">${icon('plus')}${t('add')}</button>`;
    return picked.map(id=>{
      const item=items.get(id);
      const off=item.device&&!robot.powered;
      const label=esc(item.label);
      return `<button type="button" class="sfav-entry" data-sfav-run="${esc(id)}"
        ${off?'disabled':''} aria-label="${label}" title="${off?t('offNotice'):label}">
        ${art(item)}<span>${esc(compact?item.short:item.label)}</span></button>`;
    }).join('');
  }
  function html(compact=false){
    if(!user||!wallet||!robot)return '';
    return `<section class="serik-favs${compact?' sfav-compact':''}" aria-label="${t('favTitle')}">
      <div class="sfav-caption"><strong>${t('favTitle')}</strong>
        <button type="button" class="sfav-edit" data-sfav="edit" aria-label="${t('favEdit')}" title="${t('favEdit')}">${icon('pencil')}</button>
      </div><div class="sfav-items">${rows(compact)}</div></section>`;
  }
  const previous=new WeakMap();
  function refresh(){
    if(!user||!wallet||!robot)return;
    for(const block of document.querySelectorAll('.serik-favs')){
      const list=block.querySelector('.sfav-items');
      const next=rows(block.classList.contains('sfav-compact'));
      if(previous.get(list)===next)continue;
      const active=list.contains(document.activeElement)?document.activeElement.dataset.sfavRun:null;
      list.innerHTML=next;
      previous.set(list,next);
      if(active)[...list.children].find(x=>x.dataset.sfavRun===active)?.focus({preventScroll:true});
    }
  }
  function edit(){
    const items=catalog();
    let picked=selection(items), group='', choices='';
    for(const item of items.values()){
      if(group!==item.group){
        group=item.group;
        choices+=`<h3>${t(group)}</h3>`;
      }
      choices+=`<button type="button" class="sfav-option" data-sfav-pick="${esc(item.id)}">
        ${art(item)}<span>${esc(item.label)}</span><i aria-hidden="true">${icon('check')}</i>
      </button>`;
    }
    dialog('favEdit',`<div class="sfav-editor">
      <div class="sfav-intro">${t('favHint')}<output aria-live="polite"></output></div>
      <div class="sfav-scroll">${choices}</div>
      <div class="sfav-footer"><button type="button" class="sfav-reset" data-sfav="reset">${t('favReset')}</button>
        ${btn('close','cancel',t('cancel'),'soft')}<button type="button" class="primary" data-sfav="save">${t('save')}</button>
      </div></div>`);
    const editor=modal.querySelector('.sfav-editor');
    function mark(){
      editor.querySelector('output').textContent=picked.length+' / '+max;
      for(const b of editor.querySelectorAll('[data-sfav-pick]')){
        const chosen=picked.includes(b.dataset.sfavPick);
        b.setAttribute('aria-pressed',String(chosen));
        b.disabled=!chosen&&picked.length>=max;
      }
    }
    mark();
    editor.addEventListener('click',e=>{
      const b=e.target.closest('button');
      if(!b)return;
      const id=b.dataset.sfavPick;
      if(b.dataset.sfav==='save'){
        const valid=catalog();
        picked=picked.filter(k=>valid.has(k));
        memory.set(key(),picked);
        try{localStorage.setItem(key(),JSON.stringify(picked))}catch{}
        modal.close();
        refresh();
        toast(t('favSaved'));
        return;
      }
      if(b.dataset.sfav==='reset')picked=[...defaults];
      else if(picked.includes(id))picked=picked.filter(k=>k!==id);
      else if(items.has(id)&&picked.length<max)picked.push(id);
      else return;
      mark();
    });
  }
  async function run(id){
    const item=catalog().get(id);
    if(!item){refresh();return}
    if(item.device&&!robot.powered){toast(t('offNotice'));return}
    const [kind,value]=id.split(':');
    if(kind==='activity'){
      if(value==='voice')return assistant.open();
      return companion.action(value);
    }
    if(kind==='profile'||kind==='colors'){
      const selector=kind==='profile'?'#profile-name':'#profile-form';
      if(page!=='profile'){
        location.hash='profile';
        // Profile rendering awaits the current server snapshot.
        const watch=new MutationObserver(()=>{
          if(page!=='profile'||document.querySelector(selector)){
            watch.disconnect();
            if(page==='profile')document.querySelector(selector)?.scrollIntoView({block:'center'});
          }
        });
        watch.observe(document.querySelector('main'),{childList:true,subtree:true});
        setTimeout(()=>watch.disconnect(),4000);
      }else document.querySelector(selector)?.scrollIntoView({block:'center'});
      return;
    }
    release();
    await command(kind,kind==='scene'?sceneValues(findScene(value)):value);
    if(kind==='scene'||kind==='mood')refreshCloset(true);
    if(page!=='home'&&page!=='phone')toast(t('favOn')+' · '+item.label);
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest('.serik-favs button');
    if(!b||b.disabled)return;
    if(b.dataset.sfav==='edit')edit();
    else if(b.dataset.sfavRun)run(b.dataset.sfavRun).catch(showError);
  });
  window.addEventListener('storage',e=>{
    if(user&&(!e.key||e.key===key())){memory.delete(key());refresh()}
  });
  return {html,refresh};
})();
