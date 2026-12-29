'use strict';

// Uses the dashboard's robot snapshot. No extra polling or motor commands.
(() => {
  let display;
  const happy = '<svg class="eye happy" aria-hidden="true" viewBox="0 0 100 100"><path d="M10 64 C27 22 73 22 90 64" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round"/></svg>';
  const mouths = {
    wow: '<ellipse cx="50" cy="32" rx="15" ry="20"/>',
    kitty: '<path d="M10 19Q30 52 50 23Q70 52 90 19"/>',
    sleep: '<path d="M20 32Q50 42 80 32"/>',
    smile: '<path d="M10 17C28 50 72 50 90 17"/>'
  };

  function sparkles() {
    const points = [[11,19,1.7],[26,10,.7],[68,15,.9],[86,25,2.3],[94,54,.8],[81,77,1.1],
      [56,81,.8],[19,72,1],[8,53,1.2],[42,22,.55],[73,68,.55],[34,79,.55]];
    return points.map(([x,y,size],i) =>
      `<i style="left:${x}%;top:${y}%;width:${size}vmin;animation-delay:${-i*1.83}s"></i>`).join('');
  }

  function syncMove(view) {
    const {move, moveId, remainingMs} = robot;
    if (view.lastMove === moveId && view.move === move) return;
    view.animation?.cancel();
    view.lastMove = moveId;
    view.move = move;
    if (!Object.hasOwn(danceSteps,move) || view.reduced.matches) return;
    const left = Math.max(0, Math.min(4000, remainingMs ?? 4000));
    // A tablet may learn about a choreography mid-move. Start at the current phase.
    if (!left) return;
    const frames = danceFrames(move,0);
    view.animation=view.motion.animate(frames,{duration:4000,delay:left-4000});
  }

  window.syncFaceMode = function syncFaceMode() {
    if (!display || !robot) return;
    const {panel, pair, mouth} = display;
    const mood = robot.expression || robot.mood || 'happy';
    if(!robot.powered){window.closeFaceMode();return}
    if (panel.dataset.expression !== mood || panel.dataset.iris!==preferences.iris) {
      panel.dataset.expression = mood;
      panel.dataset.iris=preferences.iris;
      pair.innerHTML = mood === 'happy' ? happy.repeat(2) : device.eyePair(mood);
      pair.classList.toggle('coloured-eyes',!!preferences.iris);
      pair.style.setProperty('--iris',preferences.iris||'#49fff1');
      mouth.innerHTML = mouths[mood] || mouths.smile;
      // Borrow the exact hue used by both the preview and the shop.
      const iris = pair.querySelector('.eye');
      if (iris) panel.style.setProperty('--fc-iris', getComputedStyle(iris).color);
    }
    const color = robot.light || 'classic';
    const styleKey=[color,preferences.custom,preferences.intensity,preferences.mode].join('/');
    if (panel.dataset.styleKey !== styleKey) {
      panel.dataset.styleKey=styleKey;
      panel.dataset.illumination = color;
      const palette=preferences.custom?[preferences.custom,preferences.custom]:lampColors[color] || lampColors.classic;
      panel.querySelector('.fc-led').style.opacity=preferences.intensity/100;
      panel.dataset.rhythm=preferences.mode;
      const edge='M-20 24C305 90 695 90 1020 24';
      panel.style.setProperty('--fc-rim',palette[Math.floor(palette.length/2)]);
      panel.querySelector('.fc-led').innerHTML=`
        <defs>${lightGradient('fcSpectrum',palette)}</defs>
        <g fill="none" stroke="url(#fcSpectrum)">
          <path d="${edge}" stroke-width="28" class="fc-bloom"/>
          <path d="${edge}" stroke-width="10" class="fc-halo"/>
          <path d="${edge}" stroke-width="4"/>
          <path d="${edge}" stroke-width="1.2" stroke="#ffffffba"/>
          <path d="${edge}" stroke-width="2.75" stroke="#ffffffb0" pathLength="100" class="fc-ray"/>
        </g>`;
    }
    syncMove(display);
  };

  window.closeFaceMode = function closeFaceMode() {
    const view = display;
    if (!view) return;
    display = null;
    view.listeners.abort();
    clearTimeout(view.timer);
    if (document.fullscreenElement === view.panel) document.exitFullscreen().catch(() => {});
    view.panel.remove();
    document.body.classList.remove('face-open');
    for (const element of view.background) element.inert = false;
    if (view.previousFocus?.isConnected) view.previousFocus.focus({preventScroll:true});
  };

  window.openFaceMode = function openFaceMode() {
    if (display || !user || !robot) return;
    release();
    const panel=document.createElement('section');
    panel.id='faceMode';
    panel.tabIndex=-1;
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-modal','true');
    panel.setAttribute('aria-label','SERIK · '+t('mood'));
    panel.innerHTML=`
      <div class="fc-atmosphere" aria-hidden="true"></div>
      <div class="fc-sparkles" aria-hidden="true">${sparkles()}</div>
      <div class="fc-frame" aria-hidden="true">
        <div class="fc-motion"><div class="fc-breathe">
          <div class="fc-pair"></div>
          <svg class="fc-smile" viewBox="0 0 100 64" stroke-width="11" stroke="currentColor" stroke-linecap="round" fill="none"></svg>
          <i class="fc-blush"></i><i class="fc-blush"></i>
        </div></div>
      </div>
      <svg class="fc-led" aria-hidden="true" viewBox="0 0 1000 100" preserveAspectRatio="none"></svg>
      <button type="button" class="fc-close">${icon('x')}${t('close')}</button>`;
    const view=display={
      panel, motion:panel.querySelector('.fc-motion'), pair:panel.querySelector('.fc-pair'),
      mouth:panel.querySelector('.fc-smile'), previousFocus:document.activeElement,
      background:document.querySelectorAll('body > :is(header,main):not([inert])'),
      listeners:new AbortController(), reduced:matchMedia('(prefers-reduced-motion: reduce)')
    };
    const control=panel.querySelector('.fc-close');
    const options={signal:view.listeners.signal};
    function showControl(){
      panel.classList.remove('fc-idle');
      clearTimeout(view.timer);
      view.timer=setTimeout(()=>panel.classList.add('fc-idle'),3300);
    }
    function fullscreenChanged(){
      if(document.fullscreenElement===panel) view.entered=true;
      else if(view.entered) window.closeFaceMode();
    }
    for(const element of view.background)element.inert=true;
    document.body.append(panel);
    document.body.classList.add('face-open');
    window.syncFaceMode();
    control.addEventListener('click',window.closeFaceMode,options);
    panel.addEventListener('pointerdown',showControl,options);
    panel.addEventListener('pointermove',showControl,options);
    view.reduced.addEventListener('change',()=>view.animation?.cancel(),options);
    document.addEventListener('fullscreenchange',fullscreenChanged,options);
    window.addEventListener('pagehide',window.closeFaceMode,options);
    document.addEventListener('keydown',event=>{
      if(event.key==='Escape'){
        event.preventDefault();
        event.stopImmediatePropagation();
        window.closeFaceMode();
      }else if(event.key==='Tab'){
        event.preventDefault();
        showControl();
        control.focus();
      }
    },{...options,capture:true});
    panel.focus({preventScroll:true});
    showControl();
    // The fixed overlay works without browser fullscreen (including on iPhone).
    if(document.fullscreenEnabled && panel.requestFullscreen){
      panel.requestFullscreen().catch(()=>{});
    }
  };
})();
