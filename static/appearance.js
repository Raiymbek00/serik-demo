'use strict';
// Load before first paint so a saved accent and backdrop never flash their defaults.
const personalize=(()=>{
  const root=document.documentElement, storageKey='serik.look.1', folded='serik.folded.1';
  const colors={'blue':'#2762df','teal':'#008c83','purple':'#7852dc','rose':'#db407c','copper':'#ed5422','forest':'#39854d'};
  const scenes=['skyline','aurora','pond','breeze','ridge','orbit','tide','plain'];
  const stages=['lab','reef','sakura','room','lake','studio'];
  const legacyDefaults={color:colors.blue,scene:'ridge',stage:'room'};
  const defaults={color:'#526c59',scene:'plain',stage:'studio'};
  const art='<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><path d="M12 3a9 9 0 0 0 0 18h1.4c1.9 0 2.6-2 .9-3.7-1.5-1.6-.2-3.3 1.5-3.3h2.3c2 0 3-1.3 3-3C21.1 6.9 17 3 12 3Z"/><g fill="currentColor" stroke="none"><circle cx="7" cy="12.5" r="1.35"/><circle cx="9" cy="8.5" r="1.35"/><circle cx="13.3" cy="7" r="1.35"/><circle cx="17" cy="9.5" r="1.35"/></g></svg>';
  function load(){
    let data={};
    try{data=JSON.parse(localStorage.getItem(storageKey))||{}}catch{}
    // Replace only the original untouched defaults; keep any choices the user made.
    if(data.color===legacyDefaults.color&&data.scene===legacyDefaults.scene&&data.stage===legacyDefaults.stage){
      data={...data,...defaults};
      try{localStorage.setItem(storageKey,JSON.stringify(data))}catch{}
    }
    return {color:/^#[0-9a-f]{6}$/i.test(data.color)?data.color.toLowerCase():defaults.color,
      scene:scenes.includes(data.scene)?data.scene:defaults.scene,
      stage:stages.includes(data.stage)?data.stage:defaults.stage};
  }
  let state=load();
  function setColors(){
    const raw=state.color;
    const rgb=raw.slice(1).match(/../g).map(v=>parseInt(v,16));
    const lum=([r,g,b])=>.2126*(r/255)**2.2+.7152*(g/255)**2.2+.0722*(b/255)**2.2;
    function readable(rgb,target,white){
      let v=rgb.slice();
      while(white?lum(v)<target:lum(v)>target)v=v.map(x=>white?x+(255-x)*.054:x*.95);
      return '#'+v.map(n=>Math.round(n).toString(16).padStart(2,'0')).join('');
    }
    // Keep white labels legible even if the custom picker selects a very pale shade.
    root.style.setProperty('--swatch',raw);
    root.style.setProperty('--tone',readable(rgb,.172,false));
    root.style.setProperty('--deep',readable(rgb,.125,false));
    root.style.setProperty('--bright',readable(rgb,.39,true));
    root.dataset.scene=state.scene;root.dataset.stage=state.stage;
  }
  function foldStored(){
    try{root.classList.toggle('slim',localStorage.getItem(folded)==='yes')}catch{}
  }
  setColors();foldStored();
  window.addEventListener('storage',e=>{
    if(e.key===storageKey||!e.key){state=load();setColors();refresh()}
    if(e.key===folded||!e.key){foldStored();syncFold()}
  });
  function init(){
    Object.assign(words,{
      look:['Безендіру','Оформление','Appearance'],
      lookSkyline:['Астана','Астана','Astana'],lookPond:['Тоған','Пруд','Koi pond'],
      lookBreeze:['Самал','Бриз','Breeze'],lookAurora:['Шұғыла','Сияние','Aurora'],
      lookLab:['Зертхана','Лаборатория','Lab'],lookReef:['Маржан','Риф','Reef'],
      lookSakura:['Сакура','Сакура','Sakura'],lookMotion:['Анимация','Анимация','Motion'],
      lookFull:['Толық экранда көру','На весь экран','Full screen preview'],
      lookBack:['Артқа','Назад','Back'],
      lookAccent:['Негізгі түс','Цвет интерфейса','Accent color'],
      lookCustom:['Өз түсім','Свой цвет','Custom'],
      lookScene:['Бет фоны','Фон страницы','Page background'],
      lookStage:['Роботтың фоны','Фон робота','Robot backdrop'],
      lookReset:['Бастапқы түрі','Сбросить','Reset'],
      lookReady:['Дайын','Готово','Done'],
      lookPanel:['Мәзірді жинау','Свернуть панель','Collapse menu'],
      lookExpand:['Мәзірді ашу','Развернуть панель','Expand menu'],
      lookBlue:['Көк','Синий','Blue'],lookTeal:['Көгілдір','Бирюзовый','Teal'],
      lookPurple:['Күлгін','Фиолетовый','Violet'],lookRose:['Қызғылт','Розовый','Rose'],
      lookCopper:['Қызғылт сары','Оранжевый','Orange'],lookForest:['Жасыл','Зелёный','Green'],
      lookRidge:['Алатау','Алатау','Alatau'],lookOrbit:['Ғарыш','Космос','Orbit'],
      lookTide:['Толқын','Волны','Waves'],lookPlain:['Бір түс','Без узора','Solid'],
      lookRoom:['Бөлме','Комната','Room'],lookLake:['Көл','Озеро','Lake'],lookStudio:['Студия','Студия','Studio'],
    });
  }
  const name=id=>'look'+id[0].toUpperCase()+id.slice(1);
  const keyFold=()=>root.classList.contains('slim')?'lookExpand':'lookPanel';
  function foldButton(){
    const glyph='<svg viewBox="0 0 24 24" class="icon" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16m6-11-3 3 3 3"/></svg>';
    return btn('foldRail',keyFold(),glyph,'rail-switch');
  }
  function syncFold(){
    const b=document.querySelector('.rail-switch');if(!b)return;
    b.title=t(keyFold());b.setAttribute('aria-label',b.title);
  }
  function toggleRail(){
    root.classList.toggle('slim');
    try{localStorage.setItem(folded,root.classList.contains('slim')?'yes':'no')}catch{}
    syncFold();
  }

  const newPages=['skyline','aurora','pond','breeze'];
  const newStages=['lab','reef','sakura'];
  const isNewPage=id=>newPages.includes(id);
  const isNewStage=id=>newStages.includes(id);
  function drawing(id, mini=false){
    if(id==='skyline')return window.skylines.render(mini);
    if(isNewPage(id))return window.serikLandscape(id,mini);
    if(isNewStage(id))return window.robotWorlds.render(id,mini);
    return '';
  }
  function world(){
    return isNewStage(state.stage)?`<div class="stage-world" data-world="${state.stage}" aria-hidden="true">${drawing(state.stage)}</div>`:'';
  }
  function refreshLayer(){
    const layer=document.querySelector('body > .scenery');
    if(!layer)return;
    if(layer.dataset.view!==state.scene){
      layer.dataset.view=state.scene;
      const old=layer.querySelector('.live-view');
      if(old)old.remove();
      if(isNewPage(state.scene)){
        layer.insertAdjacentHTML('beforeend',`<div class="live-view">${drawing(state.scene)}</div>`);
      }
    }
    for(const stage of document.querySelectorAll('.stage')){
      const active=stage.querySelector(':scope > .stage-world');
      if(active?.dataset.world===state.stage)continue;
      active?.remove();
      if(isNewStage(state.stage))stage.insertAdjacentHTML('afterbegin',world());
    }
  }
  function profileSummary(){
    return `<span class="look-symbol">${art}</span><span class="look-text"><b>${t('look')}</b><small>${t(name(state.scene))} · ${t(name(state.stage))}</small></span>
      <span class="artwork art-${state.scene}" aria-hidden="true">${drawing(state.scene,true)}</span>${icon('chevron-right')}`;
  }
  const profile=()=>btn('look','look',profileSummary(),'profile-look');
  function save(patch){
    state={...state,...patch};setColors();refresh();
    try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{}
  }
  function refresh(){
    refreshLayer();
    const summary=document.querySelector('.profile-look');
    if(summary&&summary.dataset.key!==state.scene+state.stage){
      summary.innerHTML=profileSummary();
      summary.dataset.key=state.scene+state.stage;
    }
    const box=document.querySelector('.look-editor');
    if(!box)return;
    const tab=box.dataset.tab;
    for(const b of box.querySelectorAll('[data-pref]')){
      const pressed=String(state[b.dataset.pref]===b.dataset.value);
      if(b.getAttribute('aria-pressed')!==pressed)b.setAttribute('aria-pressed',pressed);
    }
    for(const b of box.querySelectorAll('[data-tab-button]')){
      b.setAttribute('aria-pressed',String(b.dataset.tabButton===tab));
    }
    box.querySelector('input').value=state.color;
    box.querySelector('.color-label').textContent=state.color.toUpperCase();
    box.querySelector('.custom-tone').classList.toggle('picked',!Object.values(colors).includes(state.color));
    const film=box.querySelector('.look-film');
    if(film.dataset.selected===state[tab])return;
    film.dataset.selected=state[tab];
    const viewport=box.querySelector('.sample-area');
    if(tab==='stage'){
      const source=document.querySelector('.my-device .stage');
      const preview=source.cloneNode(true);
      preview.querySelector('.device-caption')?.remove();
      viewport.replaceChildren(preview);
    }else if(isNewPage(state.scene)){
      viewport.innerHTML=`<div class="live-view">${drawing(state.scene)}</div>`;
    }else{
      const copy=document.querySelector('body > .scenery').cloneNode(true);
      // Reference the definitions on the main SVG so two previews never share IDs.
      copy.querySelectorAll('defs').forEach(n=>n.remove());
      viewport.replaceChildren(copy);
    }
    box.querySelector('.film-caption').textContent=t(name(state[tab]));
  }
  function options(values,kind){
    return values.map(id=>`<button type="button" data-pref="${kind}" data-value="${id}" aria-label="${t(name(id))}">
      <span class="artwork art-${id}" aria-hidden="true">${drawing(id,true)}${icon('check')}</span><span>${t(name(id))}</span></button>`).join('');
  }
  function open(){
    if(!document.querySelector('.my-device'))return;
    dialog('look',`<section class="look-editor" data-tab="scene">
      <div class="look-tabs">
        <button type="button" data-tab-button="scene">${icon('images')}${t('lookScene')}</button>
        <button type="button" data-tab-button="stage">${icon('monitor')}${t('lookStage')}</button>
      </div>
      <button type="button" class="look-film" title="${t('lookFull')}" aria-label="${t('lookFull')}">
        <span class="sample-area" aria-hidden="true"></span>
        <span class="film-caption"></span><span class="preview-action">${icon('maximize-2')}</span>
      </button>
      <div class="scene-row look-pages">${options(scenes,'scene')}</div>
      <div class="scene-row look-stages">${options(stages,'stage')}</div>
      <h3>${t('lookAccent')} <span class="color-label"></span></h3>
      <div class="color-row">${Object.entries(colors).map(([id,c])=>`<button style="--chip:${c}" data-pref="color" data-value="${c}" title="${t(name(id))}" aria-label="${t(name(id))}">${icon('check')}</button>`).join('')}
      <label class="custom-tone" title="${t('lookCustom')}">${icon('plus')}<input type="color" aria-label="${t('lookCustom')}"></label></div>
      <div class="look-actions"><button type="button" data-reset>${t('lookReset')}</button>
        <button type="button" class="look-motion" data-do="ambient" role="switch" aria-checked="${erzhanTheme.animated}"><span class="motion-indicator" aria-hidden="true"></span>${t('lookMotion')}</button>
        ${btn('close','lookReady',icon('check')+t('lookReady'),'primary')}</div>
      </section>`);
    const box=$('.look-editor',modal),film=$('.look-film',box);
    function enlarge(on){
      box.classList.toggle('enlarged',on);
      film.setAttribute('aria-expanded',String(on));
      film.title=t(on?'lookBack':'lookFull');
      film.setAttribute('aria-label',film.title);
      $('.preview-action',box).innerHTML=icon(on?'x':'maximize-2');
      film.focus({preventScroll:true});
    }
    const escape=e=>{
      if(box.classList.contains('enlarged')){e.preventDefault();enlarge(false)}
    };
    box.addEventListener('keydown',e=>{if(e.key==='Escape')escape(e)});
    modal.addEventListener('cancel',escape);
    modal.addEventListener('close',()=>modal.removeEventListener('cancel',escape),{once:true});
    box.addEventListener('click',e=>{
      const b=e.target.closest('[data-pref]');
      const tab=e.target.closest('[data-tab-button]');
      if(tab){box.dataset.tab=tab.dataset.tabButton;refresh()}
      if(b)save({[b.dataset.pref]:b.dataset.value});
      if(e.target.closest('.look-film'))enlarge(!box.classList.contains('enlarged'));
      if(e.target.closest('[data-reset]'))save(defaults);
    });
    box.querySelector('input').addEventListener('input',e=>save({color:e.target.value}));
    refresh();
  }


  function paintBackdrop(){
    const layer=document.createElement('div');
    layer.className='scenery';layer.setAttribute('aria-hidden','true');
    // Repeatable tree silhouettes and star positions keep scene changes stable.
    let seed=27189;
    const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
    const stars=Array.from({length:45},(_,i)=>`<i style="--x:${(rnd()*100).toFixed(2)}%;--y:${(rnd()*98).toFixed(2)}%;--r:${1+i%4}px;--d:-${(rnd()*7).toFixed(1)}s"></i>`).join('');
    const forest=Array.from({length:166},(_,i)=>{
      const x=10*i-25,y=705+52*Math.sin(x/207-1.3)+38*Math.sin(x/92);
      return `<use href="#fir-tree" transform="translate(${x} ${y.toFixed(1)}) scale(${(.25+rnd()*.85).toFixed(2)})"/>`;
    }).join('');
    const hills=`<svg class="hills" viewBox="0 0 1600 850" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
    <defs><path id="fir-tree" d="M0 -74 L-10 -45 -6 -47 -16 -25 -9 -28 -21 -4 -3 -8 -2 5 3 5 3 -8 21 -4 9 -28 16 -25 6 -47 10 -45Z"/>
    <linearGradient id="slope" x1="0" y1="0" x2=".12" y2="1"><stop stop-color="var(--mount)"/><stop offset="1" stop-color="var(--haze)"/></linearGradient>
    <linearGradient id="near-ridge" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--pine)"/><stop offset="1" stop-color="var(--wood)"/></linearGradient></defs>
    <g class="mountains">
      <path fill="var(--mist)" d="M0 287 42 274 94 193 133 236 150 226 266 337 403 303 528 337 719 227 1001 366 1217 295 1292 224 1343 290 1434 173 1465 221 1496 182 1512 200 1560 127 1600 169V850H0Z"/>
      <path fill="url(#slope)" d="M-10 240 46 299 80 275 111 327 147 312 230 443 353 407 442 305 568 431 748 330 938 430 1056 381 1192 500 1319 376 1342 382 1425 283 1456 302 1491 256 1503 264 1544 205 1600 254V850H-10Z"/>
      <path fill="var(--snow)" d="M94 193 65 242 86 231 90 250 104 225 127 246ZM1560 127 1523 184 1545 171 1551 192 1567 160 1587 176 1578 151ZM1544 205 1503 264 1528 248 1531 260 1548 233 1561 250 1563 239 1595 250ZM1425 283 1406 313 1421 304 1429 312 1434 304 1456 302Z"/>
      <path fill="var(--shade)" d="M1544 205 1550 249 1542 275 1562 264 1552 301 1573 288 1600 328V254ZM0 240 46 300 59 367 30 334 40 374 0 352Z"/>
    </g>
    <path fill="var(--ridge)" d="M-4 401Q78 391 187 501T547 528Q707 410 1021 486T1361 479Q1408 458 1506 404T1604 352V850H-4Z"/>
    <path fill="url(#near-ridge)" d="M0 526Q140 612 207 579T488 638Q634 700 850 644T1303 638Q1416 611 1509 516L1600 474V850H0Z"/>
    <g fill="var(--wood)">${forest}<path d="M0 652 Q74 653 149 693T310 710Q570 790 730 707T1111 723L1350 741Q1450 756 1600 729V850H0Z"/></g>
    <path fill="var(--fir)" d="M0 684 Q56 678 155 732T469 757 Q609 748 676 778T1015 793 Q1248 721 1385 762T1600 709V850H0Z"/>
    </svg>`;
    const flock=`<svg viewBox="0 0 150 55" class="flock" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="2">
      <path d="M9 22q11-5 20 3 4-12 13-15m9 24q8-4 14 1 3-6 9-7M103 14q8-2 13 3 5-8 11-8"/></svg>`;
    const lines=Array.from({length:19},(_,i)=>`<path d="M-120 ${470+i*12} C200 ${120-i*12} 412 ${780+i} 856 ${400+8*i} S1432 ${670-14*i} 1780 ${120+i*10}"/>`).join('');
    layer.innerHTML=`<div class="sky"></div><div class="sun-disc"></div>
      <div class="clouds"><span></span><span></span><span></span><span></span></div>
      <div class="starlight">${stars}</div>${hills}${flock}
      <div class="planet"><i></i></div><div class="orbits"><i></i><i></i><i></i><i></i></div>
      <svg class="water" viewBox="0 0 1600 850" preserveAspectRatio="none" fill="none" stroke="currentColor">${lines}</svg>`;
    document.body.prepend(layer);
    refreshLayer();
  }
  return {init,profile,world,foldButton,toggleRail,open,paintBackdrop};
})();


/* Illustrated landscapes. SVG is generated once per selection; only CSS runs during playback. */
;window.serikLandscape=(()=>{
  let serial=0;
  const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  function aurora(mini){
    const uid='polar'+(++serial);
    const stars=many(mini?20:82,i=>`<circle class="north-star" cx="${(i*313.3+9)%1200}" cy="${(i*i*11.7+12)%410}" r="${i%7===0?2.6:1.4}" fill="#fff" style="--d:-${i%10*.41}s"/>`);
    const pines=many(43,i=>`<use href="#${uid}pine" transform="translate(${i*29} ${538+21*Math.sin(i*.31)}) scale(${(.38+(i*11.13)%1).toFixed(2)})"/>`);
    return `<span class="north${mini?' scene-miniature':''}">
      <svg viewBox="0 0 1200 620" preserveAspectRatio="none" aria-hidden="true">
        <defs>
         <linearGradient id="${uid}sky" x2="0" y2="1"><stop stop-color="#111d55"/><stop offset=".52" stop-color="#425aa0"/><stop offset=".77" stop-color="#ac90ca"/><stop offset="1" stop-color="#ffcecd"/></linearGradient>
         <linearGradient id="${uid}glow" x2=".05" y2="1"><stop stop-color="#04e6e6" stop-opacity="0"/><stop offset=".44" stop-color="#63f8dc" stop-opacity=".53"/><stop offset=".87" stop-color="#84ffd1"/><stop offset="1" stop-color="#45cfd2" stop-opacity="0"/></linearGradient>
         <linearGradient id="${uid}glaze" x2="0" y2="1"><stop stop-color="#43578d"/><stop offset=".7" stop-color="#3f88b1"/><stop offset="1" stop-color="#213866"/></linearGradient>
         <path id="${uid}pine" d="M0-105 -14-70 -8-73 -19-49 -12-52 -24-22 -13-27 -33-4 -2-10 -2 5 3 5 3-10 32-4 13-27 23-22 12-52 19-49 8-73 14-70Z"/>
        </defs>
        <rect width="1200" height="620" fill="url(#${uid}sky)"/>
        <g>${stars}</g>
        <g class="northern-arc" fill="url(#${uid}glow)">
          <path d="M-220-185C0 62 231-106 411-63S711 29 1029-130L1390-200V28C1197 63 1196 227 999 169S815 138 683 240 396 231 289 185 123 145 10 216-120 250-220 208Z"/>
          <path opacity=".72" d="M-250-135C-42 120 194 56 341-2S700 74 835-9 1131 57 1400-90V130C1229 186 1196 277 998 216 797 153 649 361 424 278S175 267 68 299-186 177-250 271Z"/>
        </g>
        <path class="northern-light" fill="none" stroke="#94ffed" stroke-opacity=".55" stroke-width="7" d="M-270 208Q-80 360 68 247T363 198T755 181 1487 50"/>
        <path fill="#6064a1" d="M0 352 103 253 194 344 240 293 379 418 515 365 675 455 839 338 871 358 974 287 1038 337 1122 258 1200 302V620H0Z"/>
        <path fill="#c9e2fe" d="M103 253 45 309 91 283 83 305 111 280 140 290ZM1122 258 1072 305 1104 292 1093 311 1127 281 1143 293 1142 283 1183 292ZM240 293 212 326 233 319 244 330 241 310 282 331ZM974 287 933 316 961 307 978 321 976 303 1007 312Z"/>
        <path fill="#25386f" d="M0 315 48 352 84 343 185 398 257 365 396 427 542 443 718 427 814 464 937 373 1014 408 1200 322V620H0Z"/>
        <path fill="url(#${uid}glaze)" d="M0 471H1200V620H0Z"/>
        <g fill="#70e7dd" class="north-water">${many(29,i=>`<rect x="${(i*137)%1190}" y="${476+(i*17)%120}" width="${12+i*2}" height="2.3" rx="1.15"/>`)}</g>
        <path fill="#111f44" d="M0 509Q153 535 287 579T525 608L755 630L947 554Q1000 484 1200 500V620H0Z"/>
        <g fill="#111f44">${pines}</g>
        <path fill="#162950" d="M0 530 155 548 401 618 832 622 1059 538 1200 556V620H0Z"/>
      </svg>
      <span class="north-moon"></span>
      ${mini?'':`<i class="shooting-star"></i><i class="shooting-star second"></i>`}
      </span>`;
  }
  function koi(i){
    return `<svg viewBox="0 0 134 214" class="pond-koi koi-${i}" aria-hidden="true">
      <ellipse cx="75" cy="113" rx="34" ry="66" fill="#164e60" opacity=".17"/>
      <path class="p-tail" d="M60 144Q66 164 34 204L66 191 93 207Q71 166 74 144Z" fill="#fff2cd"/>
      <g fill="#ffcf98" class="p-fins"><path d="M42 62Q4 72 9 116Q32 112 49 88Z"/><path d="M92 62Q130 72 125 116Q102 112 85 88Z"/></g>
      <path fill="#fff5dc" d="M67 8C31 8 27 67 41 105L60 155Q67 165 74 155L93 105C107 67 103 8 67 8Z"/>
      <path fill="currentColor" d="M40 37Q47 8 66 8Q86 8 94 37Q82 34 76 50T52 44Q49 37 40 37ZM36 63Q54 41 73 70T93 102L87 123Q71 141 58 115T42 105Q35 78 36 63Z"/>
      <path d="M44 86Q46 71 55 72T68 95L61 111Q46 108 44 86ZM73 27Q80 24 86 39L79 41Z" fill="#32354d"/>
      <path d="M67 68Q50 94 65 137L76 107Z" fill="#fff5da" opacity=".7"/>
      <g fill="#142739"><circle cx="42" cy="40" r="4"/><circle cx="92" cy="40" r="4"/></g>
      <path d="M52 54Q61 62 82 54" fill="none" stroke="#dcb58d" stroke-width="2"/>
    </svg>`;
  }
  function plant(i){
    return `<svg viewBox="0 0 172 145" class="lily lily-${i}" aria-hidden="true">
      <ellipse cx="84" cy="81" rx="78" ry="58" fill="#144850" opacity=".27"/>
      <path fill="#3f9275" d="M70 65 13 42C-10 103 44 140 93 126S197 38 111 12Q59-2 25 28Z"/>
      <path fill="#7fbc76" d="M70 65 18 44C7 84 67 129 109 111T151 43Q104 1 28 29Z"/>
      <g fill="none" stroke="#c7e490" stroke-width="2" opacity=".5"><path d="M77 65 62 20M78 65 133 37M77 65 136 82M78 65 69 109M73 64 26 77"/></g>
      ${i%2?'':`<g transform="translate(82 58)">
        ${many(7,k=>`<path d="M0 5Q-26-15 0-43Q23-18 0 5Z" transform="rotate(${k*51})" fill="#f5a3bf" stroke="#ffe5e7" stroke-width="2"/>`)}
        ${many(6,k=>`<ellipse rx="9" ry="16" cy="-12" transform="rotate(${k*60})" fill="#ffe0e9"/>`)}
        <circle r="11" fill="#ffb949"/><circle r="7" fill="#ffe7a1"/></g>`}
    </svg>`;
  }
  function pond(mini){
    return `<span class="summer-pond${mini?' scene-miniature':''}"><span class="pond-light"></span>
      ${koi(0)}${koi(1)}${mini?'':koi(2)}${plant(0)}${plant(1)}${plant(2)}${plant(3)}
      ${mini?'':many(13,i=>`<i class="pond-ripple" style="left:${[5,94,12,31,79,81,91,2,61,42,18,62,87][i]}%;top:${[80,56,19,8,3,77,21,47,2,92,62,71,95][i]}%;--delay:-${i*1.59}s"></i>`)}
    </span>`;
  }
  function balloon(i){
    return `<svg viewBox="0 0 150 206" class="airship airship-${i}" aria-hidden="true">
      <path fill="none" stroke="#765047" stroke-width="3" d="M45 144 62 183H89L106 144M75 144V183"/>
      <path fill="currentColor" d="M75 4C-4 4-25 94 49 150L57 160H93L101 150C175 94 154 4 75 4Z"/>
      <path fill="#fff2ce" d="M75 4C16 4 18 95 63 159H87C132 95 134 4 75 4Z"/>
      <path fill="currentColor" d="M75 4C43 4 49 101 70 161H80C101 101 107 4 75 4Z"/>
      <path fill="#682955" opacity=".19" d="M134 40Q178 101 93 160H57L35 137Q136 96 134 40Z"/>
      <path fill="#87454a" d="M55 155H95L91 164H59ZM60 181H90L86 202H64Z"/>
      <path stroke="#f9b351" stroke-width="6" d="M59 184H91"/>
    </svg>`;
  }
  function breeze(mini){
    return `<span class="summer-wind${mini?' scene-miniature':''}">
      <i class="wind-sun"></i><i class="wind-cloud c-left"></i><i class="wind-cloud c-right"></i>
      <svg class="wind-hills" viewBox="0 0 1200 400" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#a5d5b8" d="M0 67Q209 44 330 160T721 146Q963 99 1200 0V400H0Z"/>
      <path fill="#79bb99" d="M0 25Q191 138 251 198T561 189Q809 148 945 194T1200 92V400H0Z"/>
      <path fill="#c6d870" d="M0 147Q227 62 498 268L757 222Q915 26 1200 132V400H0Z"/>
      <path fill="#62a778" d="M0 159Q211 227 305 343L793 361Q1011 154 1200 242V400H0Z"/>
      <path fill="#306e67" d="M0 347Q133 222 254 302T718 290Q860 266 998 338L1200 260V400H0Z"/>
      <g fill="#ffe489">${many(62,i=>`<ellipse cx="${(i*253)%1200}" cy="${290+(i*13)%100}" rx="${2+i%5}" ry="${1+i%3}"/>`)}</g></svg>
      ${balloon(0)}${balloon(1)}${balloon(2)}
      ${mini?'':many(10,i=>`<i class="wind-seed" style="top:${(i*47)%85}%;left:${(i*21)%96}%;--delay:-${i*1.24}s"></i>`)}
    </span>`;
  }
  return (id,mini=false)=>({aurora,pond,breeze})[id](mini);
})();



// A layered city at dusk. SVG resources are scoped per render so the picker
// and the full-size skyline can be present at once.
;window.skylines=(()=>{
  let serial=0;
  function render(mini=false){
    const id='astana-'+(++serial);
    const paint=n=>'url(#'+id+n+')';
    return `<span class="ast-view${mini?' ast-small':''}" aria-hidden="true">
      <span class="ast-light"></span>
      ${mini?'':`<span class="ast-haze"></span>
        <span class="ast-fly"><span class="ast-trail"></span>
        <svg viewBox="0 0 66 39" fill="currentColor"><path d="M3 13 13 13 19 17 31 16 20 2 26 1 45 15 56 15Q63 15 65 19Q64 22 55 22L45 22 25 37 19 37 31 23 17 22 8 28 3 27 8 20 0 19Z"/><path opacity=".65" d="M11 19H62L55 22 45 22 25 37 19 37 31 23 17 22 8 28 3 27Z" fill="var(--ast-side)"/><circle cx="23" cy="3" r="1.9" class="ast-beacon" fill="#fc7662"/></svg>
        </span>`}
      <svg class="ast-blocks" viewBox="0 0 1440 560" preserveAspectRatio="none" fill="none">
        <defs>
          <linearGradient id="${id}h" x2="0" y2="1">
            <stop stop-color="var(--ast-far)"/><stop offset="1" stop-color="var(--ast-dawn)"/>
          </linearGradient>
          <linearGradient id="${id}g" x2="0" y2="1">
            <stop stop-color="var(--ast-glass)"/><stop offset="1" stop-color="var(--ast-side)"/>
          </linearGradient>
          <pattern id="${id}grid" width="35" height="45" patternUnits="userSpaceOnUse">
            <path stroke="var(--ast-edge)" stroke-width="3" opacity=".33" d="M1 5h5m3 0h5m3 0h5m3 0h5M1 15h5m3 0h5m3 0h5m3 0h5M1 25h5m3 0h5m3 0h5m3 0h5M1 35h5m3 0h5m3 0h5m3 0h5"/>
            <path stroke="var(--ast-lamp)" stroke-width="3" d="M1 5h4m13 0h4M9 15h13M1 25h5M17 35h4m5 0h4"/>
          </pattern>
          <pattern id="${id}line" width="46" height="14" patternUnits="userSpaceOnUse">
            <path stroke="var(--ast-edge)" d="M0 3h46"/><path stroke="var(--ast-lamp)" d="M0 3h17" stroke-width="1.7"/>
          </pattern>
          <path id="${id}blocks" d="M0 322h21v-18h21v27h36v-57h47v44h27v-19h47v72h64V260h11v-12h37v44h35v56h53v-24h21v-31h31v42h89v-59h25v-20h22v25h37v62h98v-84h49v90h107v-58h38v-60h28v78h23v-34h61v47h64v-68h39v103h43v-60h37v-24h54v-35h34v77h39v-59h58v57h31v-44h39v41h45v-81h58v255H0Z"/>
          <path id="${id}near" d="M0 377h20v18h19v-40h29v18h14v-42h33v38h16v-21h24v-8h12v8h9v61h23v-24h29v49h40v-21h60v-55h62v54h37v-29h36v53h53v-35h91v-34h80v49h125v-75h46v43h35v30h69v-82h41v44h50v21h38v-88h32v60h51v-22h27v61h51v-25h33v-21h32v24h58v-17h15v-33h38v40h37v-26h69v133H0Z"/>
        </defs>
        <path fill="${paint('h')}" d="M0 241h28v-42h29v70h12v-57h40v52h19v-96h49v94h8v-71h52v37h74v-68h22v-51h38v139h87v-55h42v45h27V108h36v67h31v53h71v-95h60v110h38v-65h42v90h48v-72h25v-42h38v54h58v-79h28v96h32v-68h67v74h28v-71h58v83h32v-13h63v-76h36v-47h22v121h49v-49h27v74h25v-42h35v-68h53v328H0Z"/>
        <use href="#${id}blocks" fill="${paint('g')}"/>
        <use href="#${id}blocks" fill="${paint('line')}" opacity=".52"/>
        <g fill="var(--ast-side)">
          <path d="M-8 229 20 199v217H-8ZM91 137l15-9v275H91ZM122 192l20 8v194h-20ZM1417 62l30 36v320h-30ZM1330 207l21-18v231h-21Z"/>
        </g>
        <path fill="${paint('g')}" d="M91 137H72V122l19 15v252H72V122ZM106 128l13 15v272h-13ZM1390 98l27-36v362h-27ZM1320 219l10-12v201h-10Z"/>
        <path fill="${paint('line')}" d="M-8 229 20 199v217H-8ZM72 122l19 15v266H72ZM122 192l20 8v194h-20ZM1390 98l27-36v362h-27ZM1320 219l10-12v201h-10Z"/>
        <path stroke="var(--ast-lamp)" stroke-width="1.7" d="M74 125l16 13v158M107 132v210M1417 64l-26 35v291M1422 78v220"/>
        <path d="M1417 63V25M1407 78V49M80 127V96" stroke="var(--ast-glass)" stroke-width="2"/>
        <path class="ast-beacon" d="M1417 28v-4M80 96v-4" stroke="#f75e70" stroke-width="3.5"/>
        <path fill="var(--ast-side)" d="M1296 395q54-84 78-232 1 132 46 229Z"/>
        <path fill="var(--ast-tent)" d="M1296 395q54-84 78-232-3 113 2 229Z"/>
        <path d="M1378 126l-5 54m1-17q-16 132-55 228m55-228q-9 123-28 230m28-230q4 139 22 232m-22-232q-1 125 2 229" fill="none" stroke="var(--ast-edge)" stroke-width="1.5"/>
        <use href="#${id}near" fill="var(--ast-ink)"/>
        <use href="#${id}near" fill="${paint('grid')}"/>
        <path fill="var(--ast-water)" d="M0 462h1440v98H0Z"/>
        <path class="ast-reflect" fill="none" stroke-linecap="round" stroke-width="3" stroke="var(--ast-lamp)" opacity=".55" d="M9 494h24m21 0h22m3 7h54m-91 7h30m-91 6h39m59 0h60m-121 8h49m-70 10h31m52-1h37m-70 9h35m2 8h29m-126 3h54M1290 494h82m28 0h61m-150 10h21m2 9h26m14 0h39m-5 7h32m-139 0h17m28 7h45m-105 6h35m60 3h23m-63 5h16m-2 10h24m23 0h29"/>
        <path stroke="var(--ast-ink)" stroke-width="7" d="M36 484v76M174 484v76M1261 484v76M1398 484v76"/>
      </svg>
      <svg class="ast-monument" viewBox="0 0 124 386" fill="none">
        <defs>
          <radialGradient id="${id}gold" cx=".7" cy=".25" r=".84"><stop stop-color="#fffbd0"/><stop offset=".42" stop-color="#ffcc5d"/><stop offset=".73" stop-color="#d68637"/><stop offset="1" stop-color="#9e5b47"/></radialGradient>
        </defs>
        <ellipse cx="62" cy="375" rx="60" ry="10" fill="var(--ast-frame)"/>
        <path d="M63 368V102" stroke="var(--ast-side)" stroke-width="19"/>
        <path d="M63 368V102" stroke="var(--ast-edge)" stroke-width="7"/>
        <path d="M19 371Q93 233 12 46M105 371Q31 233 112 46M37 369Q79 220 42 60M87 369Q45 220 82 60" stroke="var(--ast-frame)" stroke-width="4"/>
        <circle cx="62" cy="56" r="42" fill="${paint('gold')}"/>
        <path d="M25 43q31-32 74 0M21 61q44-5 82 0M27 77q36 9 70 0M62 15q-36 43 0 82m0-82q36 43 0 82" stroke="#fff7bc" stroke-opacity=".45" stroke-width="1.5"/>
        <path d="M20 369Q90 205 10 27M104 369Q34 205 114 27M42 370Q89 206 23 47M82 370Q35 206 101 47M38 75q18 32 24 95 6-63 24-95M8 60q37 65 54 65t54-65M21 90q38 55 41 125 3-70 41-125M4 369h116" stroke="var(--ast-frame)" stroke-width="3.3" stroke-linecap="round"/>
        <path d="M45 181h34m-35-25h36m-36 132h36m-43 44h50m-57 22h64M62 15V4" stroke="var(--ast-frame)" stroke-width="3"/>
        <path d="M12 366Q64 291 62 201T16 44M112 366Q60 291 62 201T108 44" stroke="var(--ast-edge)" stroke-width="2"/>
      </svg>
      ${mini?'':`<span class="ast-road"><span class="ast-traffic"></span><span class="ast-traffic ast-return"></span></span>`}
    </span>`;
  }
  return {render};
})();

/* SERIK's miniature worlds, drawn in stage coordinates. No external images or fetches. */
;window.robotWorlds=(()=>{
  let serial=0;
  function render(id,mini=false){
    const uid='rw'+(++serial)+'-';
    const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
    const paint=(name,colors,radial=false)=>{
      const tag=radial?'radialGradient':'linearGradient';
      return `<${tag} id="${uid+name}" ${radial?'':'x2="0" y2="1"'}>${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</${tag}>`;
    };
    const fill=name=>'url(#'+uid+name+')';
    const point=(x,y,scale=1)=>`translate(${x} ${y}) scale(${scale})`;
    const edges=art=>art+'<g transform="translate(1000 0) scale(-1 1)">'+art+'</g>';
    let seed=213;
    const rand=()=>((seed=seed*48271%2147483647)/2147483647);
    function lab(){
      const screens=edges(`
        <path d="M0 42L119 120V294L0 341Z" fill="#162740" stroke="#6780ae" stroke-width="3"/>
        <path d="M0 62L99 126V279L0 316Z" fill="#25457b" stroke="#3278b7" stroke-width="3"/>
        <g transform="translate(4 132) skewY(9)" fill="#69eeff">
          ${many(11,i=>`<rect x="${i*8}" y="${60-25*Math.cos(i)}" width="4" height="${25*Math.cos(i)+28}" rx="2" opacity="${.4+i*.05}"/>`)}
          <path stroke="#59d5f4" stroke-width="2" d="M0 102H82M0 111H40M57 111H82M0 120H36"/>
          <path class="rw-data" d="M0 94H86V96H0Z" fill="#fff"/>
        </g>
        <path fill="#263751" d="M127 0H184L213 68V240L188 284V327L130 355Z"/>
        <path fill="#405b86" d="M128 0H170L194 77V236L176 272V328L128 350Z"/>
        <path fill="none" stroke="#203154" stroke-width="14" d="M150 0V186L169 229V287"/>
        <path class="rw-lit" fill="none" stroke="#85f8ff" stroke-width="7" d="M150 0V186L169 229V287"/>
        <path d="M0 333L212 275V325L0 397Z" fill="#172741"/>
        <path d="M0 352L175 300M0 368L91 339" stroke="#749dd3" stroke-width="4"/>
        <path d="M177 0H340L275 37H194Z" fill="#19314c"/>
        <path d="M230 8H301L265 25H207Z" fill="#d7ffff"/>
        <path d="M0 406L188 338" stroke="#bcacff" stroke-width="4"/>
        <path d="M0 497L303 315M0 472L268 330M75 560L374 312" stroke="#17253d" stroke-width="3" opacity=".65"/>
        <path d="M44 554L112 499" stroke="#a69ffa" stroke-width="6"/>
      `);
      return `<defs>
        ${paint('bay',['#182943','#305083','#72b2d0'])}
        ${paint('floor',['#697cad','#314260','#101831'])}
        ${paint('gate',['#a4f5fa','#4360a4','#162451'],true)}
      </defs>
      <rect width="1000" height="560" fill="${fill('bay')}"/>
      <rect y="315" width="1000" height="245" fill="${fill('floor')}"/>
      ${screens}
      <g transform="translate(500 260)">
        <circle r="249" fill="${fill('gate')}" stroke="#6e8fcb" stroke-width="8"/>
        <circle r="233" stroke="#1e3860" fill="none" stroke-width="25"/>
        <circle class="rw-cw" r="230" stroke="#95f6ff" fill="none" stroke-width="6" stroke-dasharray="118 9 4 11 118 8 6 13"/>
        <circle class="rw-ccw" r="211" stroke="#e5faff" opacity=".65" fill="none" stroke-width="9" stroke-dasharray="2 13"/>
        <circle r="195" stroke="#c6a7ec" fill="none" stroke-width="2"/>
      </g>
      <ellipse cx="500" cy="412" rx="380" ry="98" fill="#152343" stroke="#8395c8" stroke-width="4"/>
      <ellipse class="rw-lit" cx="500" cy="410" rx="367" ry="89" fill="none" stroke="#59e9ff" stroke-width="8"/>
      <ellipse cx="500" cy="401" rx="355" ry="87" fill="${fill('floor')}" stroke="#defbff" stroke-width="3"/>
      <ellipse cx="500" cy="393" rx="307" ry="73" fill="none" stroke="#93ddff" opacity=".74" stroke-width="3"/>
      ${mini?'':many(19,i=>`<circle class="rw-dust" cx="${60+rand()*880}" cy="${60+rand()*304}" r="${1+rand()*3}" fill="#a4f7ff" style="animation-delay:-${rand()*6}s"/>`)}`;
    }
    function reef(){
      const fern=(x,y,rot,s,c)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path class="rw-kelp" d="M0 0Q-40-26-18-61T-10-147Q37-115 10-69T0 0" fill="${c}"/></g>`;
      const coral=(x,y,s,c)=>`<path transform="${point(x,y,s)}" d="M0 0Q-4-40 8-71T12-139 M5-63Q-43-72-45-112M-30-79Q-60-80-64-97 M4-26Q49-30 51-71M40-42Q70-43 76-65M11-106Q39-103 46-129M13-109Q-13-108-17-134" fill="none" stroke-linecap="round" stroke="${c}" stroke-width="13"/>`;
      const fish=(x,y,s,c,flip,d)=>`<g transform="translate(${x} ${y}) scale(${flip*s} ${s})">
        <g class="rw-swim" style="animation-delay:-${d}s">
          <path class="rw-fin" fill="${c}" d="M-20 0Q-52-31-51-14L-50 17Q-48 27-20 0"/>
          <path d="M-16-10L-7-22Q7-24 14-12L9 13Q-2 23-14 13Z" fill="${c}"/>
          <path d="M-32 0Q-5-34 32 0Q9 32-32 0" fill="${c}"/>
          <path d="M-16-13Q-18-4-13 12L-6 14Q-10-2-8-15ZM1-15Q-4-2 3 15L11 12Q4 1 11-13Z" fill="#fff5de"/>
          <circle cx="19" cy="-3" r="4" fill="#072951"/>
        </g>
      </g>`;
      return `<defs>
        ${paint('ocean',['#62e1da','#039dc4','#0a5b92','#08325a'])}
        ${paint('sand',['#b4edeb','#55b8c5','#137da3'])}
      </defs>
      <rect width="1000" height="560" fill="${fill('ocean')}"/>
      <g class="rw-rays" fill="#c0ffff">
        <path d="M180-20H324L2 455H-123ZM355-20H394L169 390H48ZM438-20H521L402 350H300ZM710-20H776L951 416H798ZM839-20H953L1100 285V463Z"/>
      </g>
      <g stroke="#dcfffd" fill="none" stroke-width="3" opacity=".51">
        ${many(5,i=>`<path transform="translate(${-rand()*135} ${-14+12*i})" d="M0 0q80 28 177 0t170 0t200 0t168 0t220 0t174 0t170 0"/>`)}
      </g>
      <path d="M0 263Q117 252 215 331T488 328T766 324Q887 270 1000 239V560H0Z" fill="#0d6090"/>
      ${edges(fern(154,371,-3,1,'#177a91')+fern(118,367,-22,1.2,'#105581')+fern(185,386,20,.86,'#197996'))}
      <path d="M0 410Q131 376 293 383T664 375T1000 377V560H0Z" fill="${fill('sand')}"/>
      <path d="M0 451Q164 411 403 454T999 439M-34 507Q240 450 423 494T1031 504" stroke="#dafbf1" stroke-width="11" opacity=".33" fill="none"/>
      ${fish(126,164,.88,'#ff863e',1,.4)}${fish(62,221,.61,'#ffbf4a',1,1.3)}${fish(907,190,1.08,'#ffa73b',-1,1.7)}${fish(814,146,.7,'#ffe58c',-1,3.4)}
      ${mini?'':many(21,i=>`<circle class="rw-bubble" cx="${i%2?780+rand()*209:12+rand()*212}" cy="${370-rand()*337}" r="${2+rand()*8}" fill="#ecfffe24" stroke="#d0ffff" stroke-width="1.4" style="animation-delay:-${rand()*9}s"/>`)}
      ${fern(46,410,-7,1.38,'#106c79')}${fern(75,420,9,1.46,'#1f978b')}${coral(137,427,.88,'#f5868e')}${coral(43,452,.9,'#ffb34d')}
      ${coral(913,414,1.18,'#ee715f')}${coral(839,431,.62,'#ffa76b')}${fern(939,438,23,1.45,'#218b9e')}${fern(945,441,4,.9,'#7ae1b5')}
      ${edges('<path d="M0 382Q51 354 80 426Q132 398 199 456Q101 512 0 508Z" fill="#134b71"/><path d="M0 390Q46 354 77 426Q107 413 134 422L99 435L42 406Z" fill="#21719a"/>')}
      ${fern(124,488,28,.68,'#57dec0')}${fern(139,468,-40,.76,'#169a99')}${fern(927,474,-16,.85,'#55ceca')}`;
    }
    function sakura(){
      const blossom=(x,y,r,c)=>`<g transform="${point(x,y,r)}">
        <path fill="${c}" d="M0-9Q16-33 18-12Q37-5 10 1Q33 20 14 20Q3 34-2 10Q-20 34-20 14Q-33-1-10-2Q-34-18-15-18Q-1-30 0-9"/>
        <circle r="3" fill="#fa8197"/></g>`;
      const cluster=(x,y,s)=>`<g transform="${point(x,y,s)}">
        <path d="M-89 8Q-94-31-43-45Q-29-81 17-47Q76-76 68-24Q116 7 77 35Q57 67 14 45Q-39 77-55 31Z" fill="#fc91ad"/>
        ${many(mini?4:18,i=>blossom(155*rand()-78,76*rand()-48,rand()*.73+.41,['#ffedf5','#ffb8cd','#ffd1da','#fdabc9'][i%4]))}
      </g>`;
      const pagoda=many(3,i=>`<g transform="${point(124,209+i*42,.68+.15*i)}">
        <path fill="#a5495b" d="M-45 0H45V66H-45Z"/>
        <path fill="#ffd899" d="M-38 5H-24V28H-38ZM-19 5H-5V28H-19ZM5 5H19V28H5ZM24 5H38V28H24Z"/>
        <path fill="#4d3954" d="M0-33Q-38 2-93-9Q-60 10-16 7Q34 9 93-9Q44-4 0-33"/>
        <path stroke="#ea987c" stroke-width="4" d="M-61 5H61"/>
      </g>`);
      return `<defs>
        ${paint('sky',['#edbad9','#ffe4cb','#fff3d2'])}
        ${paint('lake',['#f4bdc8','#9f98ca'])}
        ${paint('deck',['#d59494','#a45878'])}
      </defs>
      <rect width="1000" height="560" fill="${fill('sky')}"/>
      <circle cx="734" cy="127" r="93" fill="#fff2ca" opacity=".7"/>
      <circle cx="734" cy="127" r="70" fill="#fff7dc"/>
      <path fill="#fff" opacity=".44" d="M0 107H201Q270 70 285 101Q325 94 361 118H0ZM673 162Q792 112 856 153H1000V168Z"/>
      <path fill="#c0a0c0" d="M-10 184Q183 210 333 279Q526 252 630 143Q671 111 690 114Q788 216 1000 228V394H-10Z"/>
      <path fill="#fff7ee" d="M583 187Q649 117 671 114L690 114L751 164L710 153L729 191L683 162L656 179L663 161L644 174L648 155Z"/>
      <path fill="#947299" d="M0 228Q91 225 211 285T406 290Q670 326 794 256T1000 209V365H0Z"/>
      <path fill="#584460" d="M0 318Q185 271 272 313T680 296Q762 231 1000 281V378H0Z"/>
      <path d="M124 143V204" stroke="#683d54" stroke-width="5"/><circle cx="124" cy="154" r="5" fill="#6a4554"/>
      ${pagoda}
      <rect y="331" width="1000" height="120" fill="${fill('lake')}"/>
      ${many(mini?6:22,i=>`<path class="rw-ripple" d="M${rand()*1000} ${340+rand()*66}h${12+rand()*122}" stroke="#ffefd9" stroke-linecap="round" stroke-width="3.7" opacity=".62" style="animation-delay:-${rand()*6}s"/>`)}
      <rect y="403" width="1000" height="157" fill="${fill('deck')}"/>
      <path d="M0 404H1000M0 425H1000M0 458H1000M0 504H1000M138 405V425M223 458V505M772 425V458M645 504V560" stroke="#844460" stroke-width="4" fill="none" opacity=".79"/>
      <path fill="#53334a" d="M1000 455C940 438 937 341 952 275C948 231 920 192 869 168Q804 141 757 162L750 156Q827 136 849 147Q815 110 817 71L827 72Q842 181 923 173L949 211Q945 142 976 106L997 39L1000 119Q940 204 977 254L1000 210Q983 301 997 318ZM0 115L73 73Q154 74 222 49L301 17L310 20Q237 86 101 92L0 168Z"/>
      ${cluster(974,24,1.58)}${cluster(904,80,1.24)}${cluster(755,29,1.2)}${cluster(812,142,.74)}
      ${cluster(29,35,1.5)}${cluster(149,51,1.02)}${cluster(280,14,.86)}${cluster(37,125,.58)}
      ${mini?'':many(28,i=>`<g transform="translate(${i%2?740+rand()*288:rand()*305} 0)"><path class="rw-petal" fill="${i%3?'#fff0f6':'#fc8db2'}" d="M0 0Q-10-3-14 8Q-1 13 0 0" style="animation-delay:-${rand()*12}s;animation-duration:${7+rand()*5}s"/></g>`)}
      ${many(mini?4:27,i=>`<ellipse cx="${rand()*1000}" cy="${418+rand()*145}" fill="#ffd2de" rx="7" ry="2.8" opacity=".75"/>`)}`;
    }
    const scene={lab,reef,sakura}[id];
    return scene?`<svg class="rw-scene rw-${id} ${mini?'rw-mini':'rw-live'}" aria-hidden="true" focusable="false" viewBox="0 0 1000 560" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">${scene()}</svg>`:'';
  }
  return {render};
})();
