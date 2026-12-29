'use strict';
// A running Flask instance may still serve the earlier cached HTML shell.
if(!document.querySelector('link[rel="manifest"]')){
  document.querySelector('meta[name="viewport"]').content='width=device-width, initial-scale=1, viewport-fit=cover';
  document.head.insertAdjacentHTML('beforeend',`<link rel="manifest" href="/serik-demo/static/serik.webmanifest?v=2" crossorigin="use-credentials">
    <link rel="apple-touch-icon" type="image/png" sizes="180x180" href="/serik-demo/static/serik-180.png?v=2">
    <meta name="apple-mobile-web-app-title" content="SERIK">
    <meta name="apple-mobile-web-app-capable" content="yes">
    <meta name="mobile-web-app-capable" content="yes">`);
}
if(navigator.standalone||matchMedia('(display-mode: standalone)').matches)
  document.documentElement.classList.add('installed');
// This file loads before the stylesheets so a saved dark theme never paints white first.
const erzhanTheme=(()=>{
  const root=document.documentElement;
  const themeColor=document.querySelector('meta[name="theme-color"]');
  const key='erzhan.theme';
  const motionKey='serik.backgroundMotion';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let reveal;
  function load(){
    try{return localStorage.getItem(key)==='dark'?'dark':'light'}
    catch{return 'light'}
  }
  function updateButton(){
    const button=document.querySelector('.theme-toggle');
    if(!button)return;
    const dark=root.dataset.theme==='dark';
    button.setAttribute('aria-checked',String(dark));
    button.title=dark?button.dataset.light:button.dataset.dark;
  }
  function apply(theme){
    root.dataset.theme=theme;
    if(themeColor)themeColor.content=themeColor.dataset[theme]||(theme==='dark'?'#090a0c':'#ffffff');
    updateButton();
  }
  function toggle(button){
    const next=root.dataset.theme==='dark'?'light':'dark';
    function change(){
      apply(next);
      try{localStorage.setItem(key,next)}catch{/* Keep the selection for this page. */}
    }
    if(!document.startViewTransition||reduced.matches||document.hidden){
      change();return;
    }
    reveal?.skipTransition();
    const bounds=button.getBoundingClientRect();
    const x=bounds.left+bounds.width/2, y=bounds.top+bounds.height/2;
    root.style.setProperty('--reveal-x',x+'px');
    root.style.setProperty('--reveal-y',y+'px');
    root.style.setProperty('--reveal-radius',Math.ceil(Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y)))+'px');
    const transition=document.startViewTransition(change);
    reveal=transition;
    transition.finished.finally(()=>{if(transition===reveal)reveal=null});
  }
  function createBackground(){
    const lights=[[3,20,13],[9,31,5],[5,43,7],[15,60,15],[2,76,6],[7,90,11],
      [28,12,5],[41,17,10],[68,13,6],[84,39,7],[94,24,5],[98,32,15],
      [91,55,12],[97,66,5],[95,85,11],[77,93,6],[49,86,8],[35,70,7]];
    // Reuse the same ribbon geometry on the dashboard and the robot stage.
    document.body.insertAdjacentHTML('afterbegin',`
      <div class="ambient" aria-hidden="true">
        <svg width="0" height="0" style="position:absolute" focusable="false">
          <defs>
            <linearGradient id="silk-ink" x1="0" y1="0" x2="1" y2="0">
              <stop stop-color="var(--wave-mint)"/>
              <stop offset=".47" stop-color="var(--wave-blue)"/>
              <stop offset="1" stop-color="var(--wave-lilac)"/>
            </linearGradient>
            <g id="silk" fill="none" stroke="url(#silk-ink)" stroke-linecap="round">
              <path stroke="none" fill="url(#silk-ink)" opacity=".21"
                d="M0 34C185 26 228 256 480 234S883 33 1060 85Q1150 105 1200 185
                   C1100 64 945 166 790 224S430 310 260 204S61 62 0 94Z"/>
              <path opacity=".68" d="M0 34C185 26 228 256 480 234S883 33 1060 85Q1150 105 1200 185"/>
              <path opacity=".48" d="M0 50C189 29 220 264 478 242S878 41 1061 98Q1150 122 1200 188"/>
              <path opacity=".38" d="M0 68C170 34 245 293 486 251S893 54 1065 106Q1150 138 1200 193"/>
              <path opacity=".34" d="M0 94C144 52 236 274 492 262S860 117 1036 131Q1137 136 1200 200"/>
              <path opacity=".28" d="M0 115C130 59 264 297 504 274S824 147 1030 147Q1142 153 1200 215"/>
            </g>
          </defs>
        </svg>
        <div class="ambient-wash"></div>
        <svg class="ribbon top-wave" viewBox="0 0 1200 320" preserveAspectRatio="none"><use href="#silk"/></svg>
        <svg class="ribbon low-wave" viewBox="0 0 1200 320" preserveAspectRatio="none"><use href="#silk"/></svg>
        ${lights.map(([x,y,s],i)=>
          `<i style="--x:${x}%;--y:${y}%;--size:${s}px;--delay:-${(i+1)*.73}s"></i>`).join('')}
      </div>`);
  }
  function applyMotion(on){
    root.classList.toggle('still-background',!on);
    document.querySelector('[data-do="ambient"]')?.setAttribute('aria-checked',String(on));
  }
  function loadMotion(){
    try{return localStorage.getItem(motionKey)!=='off'}catch{return true}
  }
  function toggleMotion(){
    const on=root.classList.contains('still-background');
    applyMotion(on);
    try{localStorage.setItem(motionKey,on?'on':'off')}catch{/* Current tab only. */}
  }
  function restore(){
    const saved=load();
    if(root.dataset.theme!==saved)apply(saved);
    applyMotion(loadMotion());
  }
  restore();
  window.addEventListener('storage',e=>{if(e.key===key||e.key===motionKey||e.key===null)restore()});
  window.addEventListener('pageshow',e=>{if(e.persisted)restore()});
  return {toggle,updateButton,toggleMotion,createBackground,
    get animated(){return !root.classList.contains('still-background')},
    get scrollBehavior(){return reduced.matches?'instant':'smooth'}};
})();

