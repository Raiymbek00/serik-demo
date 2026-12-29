// Motion is applied to the eye shapes so the preview and the dashboard use the same artwork.
const shopMoods=['kitty','pixel','spiral','nova','equalizer','crystal','star','wink','bolt','music','fire','flower'];
const bagIcon='<svg aria-hidden="true" viewBox="0 0 24 24" class="icon"><path d="M4 7h16l1 12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2L4 7ZM8 10V6a4 4 0 1 1 8 0v4"/></svg>';
const coinIcon='<img src="/serik-demo/static/coin.svg" class="coin" alt="">';
const eyeArt={
  star:'<path d="M46 9 Q50 2 54 9 L65 32 91 36 Q99 37 93 44 L74 62 79 89 Q80 96 73 92 L50 80 27 92 Q20 96 21 89 L26 62 7 44 Q1 37 9 36 L35 32Z"/><path fill="#fff8cb" d="M49 21 41 43 25 42 39 38Z"/>',
  wink:'<rect x="29" y="12" width="42" height="78" rx="21"/><circle fill="white" cx="44" cy="31" r="9"/>',
  winkRight:'<path d="M17 22 80 51 17 77" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>',
  bolt:'<path d="M45 4H83L58 39H91L22 97L40 58H9Z"/><path fill="white" d="M49 11h12L26 48Z"/>',
  music:'<path d="M42 15 88 6V28L57 36V72A23 18-18 1 1 42 57Z"/>',
  musicRight:'<path d="M25 20 86 9V69A16 14-12 1 1 74 55V35L38 41V79A16 14-12 1 1 25 65Z"/>',
  fire:'<path d="M25 91C-5 63 27 45 21 30Q38 38 38 50C51 32 40 23 55 3 55 26 78 26 73 50Q84 43 82 31C112 93 56 106 25 91Z"/><path fill="#ffdd62" d="M38 92Q20 77 49 50Q48 68 61 71L65 58Q85 102 38 92Z"/>',
  flower:`${[0,60,120,180,240,300].map(a=>`<ellipse cx="50" cy="23" rx="17" ry="20" transform="rotate(${a} 50 50)"/>`).join('')}<circle cx="50" cy="50" r="18" fill="#ffec82"/>`
};
let wallet, wardrobeStart=0, purchasing=false;
function premiumEyes(key){
  return [key,eyeArt[key+'Right']?key+'Right':key].map(k=>`<svg class="eye fx-${key}" aria-hidden="true" viewBox="0 0 100 100" fill="currentColor"><g>${eyeArt[k]}</g></svg>`).join('');
}
function collectibleFace(key){
  return `<span class="collectible fx-${key}" aria-hidden="true">${premiumEyes(key)}<i></i></span>`;
}
function amount(n){
  return `<span class="amount">${coinIcon}${n.toLocaleString(lang)}</span>`;
}
function shortage(cost){
  const n=cost-wallet.balance;
  if(lang==='ru'){
    const plural=new Intl.PluralRules('ru').select(n);
    return `Не хватает ${n} ${{one:'монеты',few:'монет',many:'монет',other:'монеты'}[plural]}`;
  }
  if(lang==='en'&&n===1)return 'You need 1 more coin';
  return t('needMore').replace('{n}',n);
}
function playLink(){
  return `<a href="/serik-demo/race.html?lang=${lang}" class="race-cta">${icon('play')}${t('racePlay')}</a>`;
}
const categories={
  mood:{label:'catMood',icon:'smile',items:shopMoods},
  move:{label:'catMove',icon:'zap',items:['bounce','zigzag','samba','glide','orbit','rocket']},
  light:{label:'catLight',icon:'sun',items:['mint','sunset','ocean','sakura','aurora','rainbow']}
};
const gift='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11h18V7H3zm2 0v10h14V11M12 7v14M12 7C2 8 5-3 10 3q2 2 2 4c10 1 7-10 2-4q-2 2-2 4"/></svg>';
const sparkle='<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m10 4 2.2 6.6L19 13l-6.8 2.3L10 22l-2.4-6.7L1 13l6.6-2.4ZM19 2v6m-3-3h6"/></svg>';
const categoryOf=id=>Object.keys(categories).find(k=>categories[k].items.includes(id));
const unlocked=kind=>categories[kind].items.filter(id=>wallet.owned.includes(id));
const choicesFor=kind=>[...({mood:moods,move:['','nod'],light:['classic']}[kind]),...unlocked(kind)];
const productArt=id=>shopMoods.includes(id)?collectibleFace(id):effectArt(id);
let selected='kitty', shopKind='mood';
function studioLink(){
  return `<a class="studio-link" href="#studio">${sparkle}${t('studio')}${icon('chevron-right')}</a>`;
}
function arcadeHeader(){
  const ready=wallet.missions.reduce((sum,m)=>sum+(m.progress>=m.goal&&!m.claimed?m.reward:0),0);
  return `<div class="heading arcade-title"><h1>${t('arcadeTitle')}</h1>
    <div class="heading-actions"><button class="mission-link${ready?' ready':''}" data-do="missions" title="${t('missions')}" aria-label="${t('missions')}">
    ${gift}<span>${t('dailyBonus')}</span>${ready?`<b>+${ready}</b>`:''}</button>
    <button class="balance" data-do="coinHelp" aria-label="${t('balance')} ${wallet.balance}. ${t('coinHelp')}" title="${t('coinHelp')}">
    <span class="balance-label">${t('balance')}</span>${amount(wallet.balance)}${icon('circle-help')}</button></div></div>`;
}
function shopTabs(){
  return `<div class="shop-tabs" role="group" aria-label="${t('shop')}">${Object.entries(categories).map(([k,c])=>`<button data-do="category:${k}" aria-pressed="${k===shopKind}">${icon(c.icon)}${t(c.label)}</button>`).join('')}</div>`;
}
function previewStage(){
  return `<div class="stage">
    ${stageLighting()}
    <div class="glow"></div><i class="star s1"></i><i class="star s2"></i><i class="star s3"></i><i class="star s4"></i>
    <div class="fitting-label">${icon('eye')}${t('previewMood')}</div><div class="orbit"><span></span></div>
    ${btn('pausePreview','pausePreview',icon('pause'),'pause-preview')}
    <div class="bot"><img src="/serik-demo/static/erzhan.png" alt="SERIK"><div class="visor"></div></div>
    </div>`;
}
function setPreview({mood,light,move}){
  const panel=$('.fitting .stage');
  if(!panel)return;
  const bot=$('.bot',panel);
  $('.visor',bot).innerHTML=eyes(mood);
  dressBot(bot,light,move,true);
  device.decorate(bot,{...preferences,custom:'',intensity:100,mode:'flow'});
}
function pausePreview(){
  const stage=$('.fitting .stage'), paused=stage.classList.toggle('freeze');
  setDancePaused($('.bot',stage),paused);
  const b=$('.pause-preview',stage);
  b.title=t(paused?'resumePreview':'pausePreview');
  b.setAttribute('aria-label',b.title);
  b.innerHTML=icon(paused?'play':'pause');
}
function arcade(){
  return `<section class="race-hero">
    <img src="/serik-demo/static/nitro.svg" class="nitro-title" alt="NITRO RUSH">
    <p><span>${t('heroText')}</span><b>${t('rate')}</b></p>${playLink()}
    ${btn('buddy:pattern','pattern',icon('gamepad-2')+t('pattern'),'pattern-link')}
  </section>
  ${window.smallgames.menu()}
  <div class="shop-label"><div class="shop-name"><h2>${bagIcon}${t('shopTitle')}</h2>
    <span class="counter" title="${t('unlocked')}"><strong>${wallet.owned.length} / ${Object.keys(wallet.prices).length}</strong></span></div>
    ${shopTabs()}${studioLink()}</div>
  <section class="shop">
    <div class="card fitting">${previewStage()}
      <div class="purchase" aria-live="polite">${purchaseControls()}</div>
    </div>
    <div class="shelf">${stock()}</div>
  </section>`;
}
function stock(){
  return categories[shopKind].items.map(m=>{
    const active=robot[shopKind]===m&&shopKind!=='move';
    const price=wallet.owned.includes(m)?`${icon('check')}${t(active?'inUse':'owned')}`:amount(wallet.prices[m]);
    return `<button data-do="try:${m}" class="offer sw-${m}" aria-pressed="${m===selected}">
      <span class="offer-art">${productArt(m)}</span>
      <span class="offer-info"><b>${t(m)}</b><span class="offer-cost">${price}</span></span></button>`;
  }).join('');
}
function purchaseControls(){
  const m=selected, price=wallet.prices[m], mine=wallet.owned.includes(m);
  const active=mine&&shopKind!=='move'&&m===robot[shopKind];
  const hint=mine?t('owned'):(wallet.balance<price?shortage(price):amount(price));
  return `<div><strong>${t(m)}</strong><small>${hint}</small></div>`+
    (active?`<a class="soft applied" href="#home">${icon('check')}${t('inUse')}</a>`:
    mine?btn('use:'+m,shopKind==='move'?'perform':'applyMood',shopKind==='move'?icon('play')+t('perform'):t('applyMood'),'primary'):
      `<button data-do="purchase:${m}" class="buy primary">${bagIcon}${t('buy')}</button>`);
}
function previewProduct(){
  setPreview({mood:robot.mood,light:robot.light,move:'',[shopKind]:selected});
}
function refreshShop(){
  if(page!=='arcade'||!$('.shop'))return;
  previewProduct();
  $('.purchase').innerHTML=purchaseControls();
  $('.shelf').innerHTML=stock();
  $('.counter strong').textContent=wallet.owned.length+' / '+Object.keys(wallet.prices).length;
  $('.heading').outerHTML=arcadeHeader();
  updateMissions();
}
function selectCategory(kind){
  shopKind=kind;
  selected=categories[kind].items[0];
  if(page!=='arcade'){location.hash='arcade';return}
  all('.shop-tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do==='category:'+kind)));
  refreshShop();
}
function showOffer(m){
  selected=m;
  previewProduct();
  $('.purchase').innerHTML=purchaseControls();
  all('.offer').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.do==='try:'+m)));
  const panel=$('.fitting');
  if(panel.getBoundingClientRect().top<0)panel.scrollIntoView({block:'start',behavior:erzhanTheme.scrollBehavior});
}
function showDetails(m){
  const price=wallet.prices[m],enough=wallet.balance>=price;
  const foot=enough?`<div class="price-row"><span>${t('costAfter')}</span>${amount(wallet.balance-price)}</div>
     <div class="actions">${btn('close','cancel',t('cancel'),'soft')}${btn('buy:'+m,'buyUse',t('buyUse'),'primary')}</div>`:
     `<p>${shortage(price)}. ${t('heroText')}</p>${playLink()}${btn('missions','missions',gift+t('missions'),'soft more-coins')}`;
  dialog(enough?'confirmBuy':'poor',`<div class="detail sw-${m}">
    <span class="offer-art">${productArt(m)}<b>${t(m)}</b></span>
    <div class="price-row"><span>${t('balance')}</span>${amount(wallet.balance)}</div>
    <div class="price-row"><span>${t('price')}</span>${amount(price)}</div>${foot}</div>`);
}
function showCoins(){
  dialog('coinTitle',`<p>${t('coinRule')}</p><p>${t('coinRule2')}</p>
    <div class="totals">
      <div class="price-row"><span>${t('raceCount')}</span><b>${wallet.plays}</b></div>
      <div class="price-row"><span>${t('earned')}</span>${amount(wallet.earned)}</div>
      <div class="price-row"><b>${t('balance')}</b>${amount(wallet.balance)}</div>
    </div>${playLink()}${btn('missions','missions',gift+t('missions'),'soft more-coins')}
    ${btn('buddy:pattern','pattern',icon('gamepad-2')+t('pattern')+' · '+amount(20),'soft more-coins')}`);
}
function missionList(){
  const labels={race:'missionRace',distance:'missionDistance',variety:'missionVariety'};
  return wallet.missions.map(({id,progress,goal,reward,claimed})=>{
    const ready=progress>=goal;
    const action=claimed?`<span class="claim-check">${icon('check')}${t('claimed')}</span>`:
      ready?btn('claim:'+id,'claim',t('claim')+' '+amount(reward),'primary'):amount(reward);
    return `<div class="mission"><div><strong>${t(labels[id])}</strong>
      <div class="progress"><progress max="${goal}" value="${progress}"></progress>${progress.toLocaleString(lang)} / ${goal.toLocaleString(lang)}</div></div>
      ${action}</div>`;
  }).join('')+`<div class="price-row"><b>${t('balance')}</b>${amount(wallet.balance)}</div>`;
}
function showMissions(){
  dialog('missions',`<div class="missions" aria-live="polite">${missionList()}</div><p>${t('missionNote')}</p>${playLink()}`);
}
function updateMissions(){
  const list=$('.missions',modal);
  if(list)list.innerHTML=missionList();
}
async function claimBonus(id,button){
  if(purchasing)return;
  purchasing=true;button.disabled=true;
  try{
    wallet=await api('bonus',{id});
    refreshShop();
    updateMissions();
    $('.missions')?.classList.add('paid');
    setTimeout(()=>$('.missions')?.classList.remove('paid'),720);
  }finally{purchasing=false;button.disabled=false}
}
async function buyItem(m,button){
  if(purchasing)return;
  purchasing=true;button.disabled=true;
  try{
    wallet=await api('shop/buy',{mood:m});
    if(modal.contains(button))modal.close();
    try{
      await applyItem(m);
      toast(t('gotMood'));
    }catch{
      toast(t('retryMood'));
    }
    refreshShop();
    refreshCloset(true);
  }finally{purchasing=false;button.disabled=false}
}
async function applyItem(m){
  const kind=categoryOf(m);
  await command(kind,m);
  if(mix)mix[kind]=m;
  if(kind==='move')location.hash='home';
  else refreshShop();
}
function moodBar(){
  const list=choicesFor('mood');
  const start=Math.max(0,Math.min(wardrobeStart,list.length-5));
  const pages=list.length>5?`<div class="mood-scroll">
    <button data-do="prevMoods" ${start===0?'disabled':''} aria-label="${t('prevMoods')}">${icon('arrow-left')}</button>
    <button data-do="moreMoods" ${start===list.length-5?'disabled':''} aria-label="${t('moreMoods')}">${icon('arrow-right')}</button></div>`:'';
  return `<div class="row"><h2>${icon('smile')}${t('mood')}</h2>
    ${pages}<a href="#arcade" class="store-link">${bagIcon}${t('shop')}${icon('chevron-right')}</a></div>
    <div class="choices">${list.slice(start,start+5).map(k=>`<button data-do="mood:${k}" aria-pressed="${robot.mood===k}">${shopMoods.includes(k)?collectibleFace(k):`<span>${face(k)}</span>`}${t(k)}</button>`).join('')}</div>`;
}
function refreshCloset(follow=false){
  const bar=$('.moods');
  if(!bar)return;
  if(follow){
    const idx=choicesFor('mood').indexOf(robot.mood);
    if(idx>=0)wardrobeStart=idx<5?0:Math.min(idx-2,unlocked('mood').length);
  }
  // A collection refresh may replace a focused key while another client is active.
  const zone=document.activeElement?.closest('.moods,.shortcuts');
  const action=zone && document.activeElement.dataset.do;
  bar.innerHTML=moodBar();
  refreshShortcuts();
  if(zone){
    const keys=[...zone.querySelectorAll('button:enabled, a[href]')];
    const same=keys.find(key=>key.dataset.do===action);
    (same || zone.querySelector('.choices button:enabled') || keys[0])?.focus({preventScroll:true});
  }
}
function updateCollection(data){
  if(!wallet||purchasing)return;
  const changed=JSON.stringify(wallet)!==JSON.stringify(data.wallet);
  const newlyActive=data.robot.mood!==robot.mood;
  const lampChanged=data.robot.light!==robot.light;
  if(changed)wallet=data.wallet;
  robot=data.robot;
  if(changed||newlyActive||lampChanged){
    refreshShop();refreshCloset(newlyActive);
    if(changed&&page==='studio')refreshStudio();
  }
}

