'use strict';
const micArt='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6"/></svg>';
const paletteArt='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c4 0-1-6 4-6h2a4 4 0 0 0 4-4c0-5-5-8-10-8Z"/><path stroke-width="3.5" d="M7 11h0m4-4h0m5 1h0"/></svg>';
const defaults={shell:'#ffffff',iris:'',custom:'',intensity:100,mode:'flow',speaker:0,lamp:''};
let preferences={...defaults};
const device=(()=>{
  let draft;
  const colours={shell:['#ffffff','#b4e6ff','#89edcf','#c4b5ff','#ffbcd7','#ffcf91','#536075'],
    iris:['','#64ffed','#64ccff','#b696ff','#ff6ea4','#ffdc46','#96ff84'],
    custom:['#31efd0','#4abfff','#8a59ff','#ff529e','#ffa12c','#ffe89e','#62ed65']};
  const phaseArt={
    listening:'<rect x="30" y="10" width="40" height="80" rx="20" fill="currentColor"/><circle cx="43" cy="27" r="8" fill="white"/>',
    thinking:'<circle cx="50" cy="49" r="20" fill="currentColor"/>',
    joy:'<path d="M10 64Q50 6 90 64" stroke="currentColor" stroke-width="16" stroke-linecap="round" fill="none"/>',
    gentle:'<path d="M13 50Q32 28 70 35Q82 37 86 28" stroke="currentColor" stroke-width="14" stroke-linecap="round" fill="none"/>'
  };
  function eyePair(mood,style=preferences){
    const shape=phaseArt[mood]||(mood==='happy'&&style.iris?phaseArt.joy:null);
    if(shape)return `<svg viewBox="0 0 100 100" aria-hidden="true" class="eye em-${mood}">${shape}</svg>`.repeat(2);
    return eyes(({heart:'love',surprise:'wow',sleepy:'sleep'})[mood]||mood);
  }
  function decorate(bot,style=preferences,active=true){
    if(!bot)return;
    const image=$('img',bot);
    if(!$('.shell-tint',bot))image.insertAdjacentHTML('afterend','<i class="shell-tint"></i><i class="led-base"></i>');
    bot.style.setProperty('--shell',style.shell);
    bot.classList.toggle('coloured-eyes',!!style.iris);
    bot.classList.toggle('asleep',!active);
    bot.style.setProperty('--iris',style.iris||'#49fff1');
    bot.style.setProperty('--power-led',active?style.intensity/100:0);
    bot.dataset.rhythm=style.mode;
    bot.classList.toggle('dimmed',!active||style.intensity<100);
    bot.style.setProperty('--ambient-lamp',style.custom||'var(--bloom,#42e7db)');
    if(style.custom){
      if(bot.dataset.manual!==style.custom||!$('.manual-trim',bot)){
        $('.led-trim',bot)?.remove();
        bot.insertAdjacentHTML('beforeend',luminousTrim('classic',[style.custom,style.custom,style.custom]));
        $('.led-trim',bot).classList.add('manual-trim');
        bot.dataset.manual=style.custom;
      }
    }else{
      if(bot.dataset.manual){
        $('.manual-trim',bot)?.remove();
        delete bot.dataset.manual;
        if(bot.dataset.lamp!=='classic'&&!$('.led-trim',bot))bot.insertAdjacentHTML('beforeend',luminousTrim(bot.dataset.lamp));
      }
      const needOverlay=bot.dataset.lamp==='classic'&&(style.intensity!==100||style.mode!=='flow');
      if(needOverlay&&!$('.led-trim',bot))bot.insertAdjacentHTML('beforeend',luminousTrim('classic'));
      if(!needOverlay&&bot.dataset.lamp==='classic')$('.led-trim',bot)?.remove();
    }
  }
  function syncBot(bot,style=preferences,mood=robot.expression||robot.mood,light=robot.light){
    if(!bot)return;
    const eyesBox=$('.visor',bot);
    const id=mood+'/'+style.iris;
    if(eyesBox.dataset.look!==id){
      eyesBox.innerHTML=eyePair(mood,style);
      eyesBox.dataset.look=id;
    }
    if(bot.dataset.lamp!==light)dressBot(bot,light);
    decorate(bot,style,robot.powered);
  }
  const model=()=>`<div class="bot"><img src="/serik-demo/static/erzhan.png" alt="SERIK"><div class="visor"></div></div>`;
  const voiceCTA=()=>btn('voice','voicePanel',micArt+t('speakNow'),'primary open-voice');
  const profileCTA=()=>`<a class="soft" href="#profile">${paletteArt}${t('profile')}</a>`;
  function heading(){
    const phone=page==='phone';
    return `<div class="heading personal-head"><h1>${t(phone?'phonePanel':'profile')}</h1>${phone?profileCTA():
      `<a class="soft" href="#phone">${phoneIcon}${t('phonePanel')}</a>`}</div>`;
  }
  function togglePower(){
    const active=robot.powered;
    return `<button data-do="robotPower" class="robot-power" role="switch" aria-checked="${active}" aria-label="${t(active?'robotOff':'robotOn')}">
      ${icon('power')} ${t(active?'robotOff':'robotOn')}</button>`;
  }
  function swatches(key){
    return `<div class="tints" data-colour="${key}">${colours[key].map(value=>`<button type="button" class="tint ${value?'':'original'}"
      title="${value||t('automatic')}" aria-label="${value||t('automatic')}" data-do="colour:${key}:${value}" style="--colour:${value||'var(--panel)'}">${value?icon('check'):icon('settings-2')}</button>`).join('')}
      <label class="custom-tint" title="${t('palette')}">${icon('plus')}<input type="color" data-pick="${key}" value="${draft[key]||'#36ffdc'}" aria-label="${t('palette')}"></label></div>`;
  }
  function form(){
    const preferred=!robot.powered&&preferences.lamp?preferences.lamp:robot.light;
    const lamp=choicesFor('light').includes(preferred)?preferred:'classic';
    draft={...preferences,lamp:preferences.custom?'classic':lamp};
    return `<section class="card my-device">
      <div class="stage">${stageLighting()}<div class="glow"></div><div class="orbit"><span></span></div>
        <i class="star s1"></i><i class="star s2"></i><i class="star s3"></i>
        <div class="row device-caption"><b>SERIK</b><span>${icon('battery-full')}${robot.battery}%</span></div>
        ${model()}</div>
      <div class="device-meta">
        <div class="row identity"><span class="avatar">${esc(user.name[0].toUpperCase())}</span>
        <div><b>${esc(user.name)}</b><small>${t(user.role)} · @${esc(user.login)}</small></div>${amount(wallet.balance)}</div>
        ${personalize.profile()}
        <label class="personal-name">${t('name')}<input id="profile-name" form="profile-form" name="name" required maxlength="30" pattern=".*\\S.*" value="${esc(user.name)}"></label>
        <div class="device-line"><div><strong>${t('device')}</strong><small>${t('viaDemo')}</small></div>${togglePower()}</div>
        <div class="device-actions">${voiceCTA()}${false?btn('pair','pair',phoneIcon+t('pair'),'soft'):`<a class="soft" href="#phone">${phoneIcon}${t('openPanel')}</a>`}</div>
        ${!laptop&&!document.documentElement.classList.contains('installed')&&/iPhone|iPad|iPod/.test(navigator.userAgent)?
          `<details class="ios-install"><summary>${t('iosHome')}</summary><p>${t('iosSteps')}</p><p>${t('iosHost')}</p></details>`:''}
        <div class="voice-select"><label for="speaker">${t('voiceName')}</label>
          <select id="speaker">${Array.from({length:6},(_,i)=>`<option value="${i}" ${i===draft.speaker?'selected':''}>${t('voiceNumber')} ${i+1}</option>`).join('')}</select>
          ${btn('voiceTest','voiceTest',icon('volume-2'),'square')}</div>
        <small class="test-status" role="status"></small>
      </div>
    </section>
    <section class="card appearance">
      <div class="row appearance-head"><h2>${paletteArt}${t('styleRobot')}</h2><div class="mini-look" aria-hidden="true">${model()}</div></div>
      <form data-form="profile" id="profile-form">
        <fieldset><legend>${t('chassis')}</legend>${swatches('shell')}</fieldset>
        <fieldset><legend>${t('iris')}</legend>${swatches('iris')}</fieldset>
        <fieldset class="lamp-editor"><legend>${t('band')}</legend>
        <div class="lamp-presets">${choicesFor('light').map(k=>`<button type="button" data-do="lamp:${k}"><i style="background:linear-gradient(100deg,${lampColors[k].join(',')})"></i>${t(k)}</button>`).join('')}
          <a href="#arcade" data-lights>${bagIcon}${t('viewLights')}</a></div>
        ${swatches('custom')}</fieldset>
        <div class="segment rhythms">${['solid','flow','pulse'].map(m=>btn('rhythm:'+m,m,t(m))).join('')}</div>
        <label class="slider strip-level"><span>${icon('sun')}${t('intensity')}<output>${draft.intensity}%</output></span>
        <input id="strip-level" type="range" min="0" max="100" value="${draft.intensity}" style="--progress:${draft.intensity}%"></label>
        <div class="device-actions">${btn('restoreStyle','restoreStyle',t('restoreStyle'),'soft')}<button class="primary">${icon('check')}${t('save')}</button></div>
      </form></section>`;
  }
  function refresh(){
    if(!$('.my-device'))return;
    syncBot($('.my-device .bot'),draft,robot.expression||robot.mood,draft.lamp);
    syncBot($('.mini-look .bot'),draft,robot.expression||robot.mood,draft.lamp);
    for(const group of all('.tints')){
      const key=group.dataset.colour;
      group.querySelectorAll('.tint').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do.split(':')[2]===draft[key])));
      group.querySelector('.custom-tint').classList.toggle('picked',!!draft[key]&&!colours[key].includes(draft[key]));
      if(draft[key])group.querySelector('input').value=draft[key];
    }
    all('.rhythms button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do==='rhythm:'+draft.mode)));
    all('.lamp-presets button').forEach(b=>b.setAttribute('aria-pressed',String(!draft.custom&&b.dataset.do==='lamp:'+draft.lamp)));
    const level=$('#strip-level');
    level.value=draft.intensity;
    level.style.setProperty('--progress',draft.intensity+'%');
    $('.strip-level output').textContent=draft.intensity+'%';
    $('.my-device .open-voice').disabled=!robot.powered;
  }
  function sync(){
    const power=$('.robot-power');
    if(power&&power.getAttribute('aria-checked')!==String(robot.powered))power.outerHTML=togglePower();
    if(page==='profile'&&$('.my-device')){
      syncBot($('.my-device .bot'),draft,robot.expression||robot.mood,draft.lamp);
      syncBot($('.mini-look .bot'),draft,robot.expression||robot.mood,draft.lamp);
      $('.my-device .open-voice').disabled=!robot.powered;
    }
    if(!robot.powered&&$('.chat-panel',modal))modal.close();
    document.body.classList.toggle('standby',!robot.powered);
    all('.hero [data-do^="mood:"],.hero .shortcuts button,.hero .open-voice,.talk-target,.hero .face-mode,.move .arrow,#speed,.power .switch,#brightness,.projectctrl [data-do=display]').forEach(b=>b.disabled=!robot.powered);
  }
  function pick(key,value){
    draft[key]=value;
    if(key==='custom'){draft.lamp='classic';if(!draft.intensity)draft.intensity=100}
    if(key==='lamp'){draft.custom='';if(!draft.intensity)draft.intensity=100}
    refresh();
  }
  function restore(){
    draft={...defaults,lamp:'classic',speaker:draft.speaker};refresh();
  }
  async function save({name}){
    const data=await api('profile',{name,profile:{...draft}});
    preferences=data.profile;robot=data.robot;user.name=data.name;
    if(page==='profile')render();
    toast(t('profileSaved'));
  }
  async function power(){
    release();
    await command('powered',!robot.powered);
    projector=robot.project==='on';
    if(!projector)endShow(true);
    if($('.projector'))refreshProjector();
    sync();
  }
  document.addEventListener('input',e=>{
    if(e.target.dataset.pick)pick(e.target.dataset.pick,e.target.value);
    if(e.target.id==='strip-level')pick('intensity',Number(e.target.value));
    if(e.target.id==='speaker')draft.speaker=Number(e.target.value);
  });
  document.addEventListener('click',e=>{
    if(e.target.closest('[data-lights]')){shopKind='light';selected=categories.light.items[0]}
  });
  return {form,model,voiceCTA,profileCTA,heading,refresh,sync,pick,save,power,restore,eyePair,syncBot,decorate,togglePower};
})();

