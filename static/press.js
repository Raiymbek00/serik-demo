'use strict';
(()=>{
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const race=!!document.querySelector('#scene');
  const controls='button,a[href],summary,input,select,textarea,[role="button"]';
  const compact='canvas,.sg-dialog,.pattern-board,#faceMode,#screen,.projection,.pad';
  const kicks=new Map();
  const waves=new Set();
  const fingers=new Map();
  const opts={capture:true,passive:true};
  let lastLabel;

  function kick(control){
    const icon=control.querySelector(':scope > .icon,:scope > .avatar,:scope > .symbol,:scope > i,:scope > img');
    if(!icon?.animate||control.matches('.theme-toggle,.talk-target,.preview'))return;
    // Animate the glyph only. Keep the button and its hit area in place.
    kicks.get(icon)?.cancel();
    const animation=icon.animate([
      {scale:'.8',offset:0},
      {scale:'1.22',offset:.38},
      {scale:'.95',offset:.7},
      {scale:'1',offset:1}
    ],{duration:365,easing:'ease-out'});
    kicks.set(icon,animation);
    animation.onfinish=animation.oncancel=()=>{
      if(kicks.get(icon)===animation)kicks.delete(icon);
    };
  }

  function remove(layer){
    layer.remove();waves.delete(layer);
    for(const [id,active] of fingers){
      if(active===layer)fingers.delete(id);
    }
  }
  function clear(){
    for(const layer of waves)remove(layer);
    for(const animation of kicks.values())animation.cancel();
    kicks.clear();fingers.clear();lastLabel=null;
  }
  function illuminate(layer,control,x,y){
    const {left,top,width,height}=control.getBoundingClientRect();
    const field=document.createElement('span');
    field.className='tap-field';
    Object.assign(field.style,{
      left:left+'px',top:top+'px',width:width+'px',height:height+'px',
      borderRadius:getComputedStyle(control).borderRadius
    });
    field.style.setProperty('--tx',(x-left)+'px');
    field.style.setProperty('--ty',(y-top)+'px');
    layer.append(field);
    kick(control);
  }
  function sparkle(layer,small,celebrate){
    const burst=document.createElement('span');
    burst.className='tap-origin';
    const ring=document.createElement('span');
    ring.className=celebrate?'tap-ring tap-celebrate':'tap-ring';
    burst.append(ring);
    const count=small?5:celebrate?10:8;
    const phase=Math.random()*Math.PI;
    for(let i=0;i<count;i++){
      const p=document.createElement('span');
      const angle=phase+2*Math.PI*i/count;
      const reach=(small?22:celebrate?56:43)*(.78+.32*Math.random());
      const size=(i%3===0?13:i%2===0?7:5)*(small ? .57 : 1);
      p.className='tap-spark';
      p.style.setProperty('--dx',Math.round(Math.cos(angle)*reach)+'px');
      p.style.setProperty('--dy',Math.round(Math.sin(angle)*reach)+'px');
      p.style.setProperty('--diameter',size+'px');
      p.style.setProperty('--delay',((i*17)%54)+'ms');
      burst.append(p);
    }
    layer.append(burst);
  }
  function pulse(target,x,y){
    // The remote uses key travel and a latched state, including for long presses.
    if(target.closest('.grid.home, .grid.handset'))return;
    const control=target.closest(controls);
    const small=race||!!target.closest(compact);
    const layer=document.createElement('div');
    layer.setAttribute('aria-hidden','true');
    layer.style.setProperty('--tap-x',x+'px');
    layer.style.setProperty('--tap-y',y+'px');
    if(reduced.matches){
      // A stationary focus mark only, without movement or flashes.
      layer.className='tap-mark';
    }else{
      layer.className=small?'tap-fx tap-mini':'tap-fx';
      if(!small&&control&&!control.disabled&&!control.matches('input,textarea,select,.talk-target,.preview')){
        illuminate(layer,control,x,y);
      }
      sparkle(layer,small,!control||control.matches('.choices button,[data-do^="buy"],[data-do^="claim"],[data-do^="heart"]'));
    }
    // Keep fixed coordinates relative to the viewport even when the original
    // button is re-rendered. Modal and fullscreen surfaces own their top layer.
    const full=document.fullscreenElement||document.webkitFullscreenElement;
    const host=target.closest('dialog[open]')||(full&&full!==document.documentElement?full:document.body);
    host.append(layer);
    waves.add(layer);
    if(waves.size>6)remove(waves.values().next().value);
    setTimeout(()=>remove(layer),reduced.matches?130:680);
    return layer;
  }
  if(window.PointerEvent){
    // Passive capture reaches empty space and held controls without touching
    // pointer capture, scrolling, direction ordering or a game's own handlers.
    document.addEventListener('pointerdown',e=>{
      if(!(e.target instanceof Element))return;
      const label=e.target.closest('label');
      // A label forwards a second click to its input. Remember only until
      // that activation, never suppress a later keyboard invocation.
      lastLabel=label&&label.control!==e.target?label.control:null;
      if(lastLabel){
        const input=lastLabel;
        setTimeout(()=>{if(lastLabel===input)lastLabel=null},700);
      }
      const layer=pulse(e.target,e.clientX,e.clientY);
      if(e.pointerType==='touch')fingers.set(e.pointerId,layer);
    },opts);
    for(const name of ['pointerup','pointercancel']){
      document.addEventListener(name,e=>{
        const layer=fingers.get(e.pointerId);
        if(layer&&e.type==='pointercancel')remove(layer);
        fingers.delete(e.pointerId);
      },opts);
    }
  }
  document.addEventListener('keydown',()=>{lastLabel=null},opts);
  document.addEventListener('click',e=>{
    if(!(e.target instanceof Element))return;
    // The pointer already painted its burst. Keyboard and assistive devices
    // instead activate a control by clicking with no pointer coordinates.
    if(window.PointerEvent&&e.isTrusted&&(e.detail>0||e.pointerType))return;
    if(e.isTrusted&&e.target===lastLabel){lastLabel=null;return}
    if(e.detail>0){pulse(e.target,e.clientX,e.clientY);return}
    const {left,top,width,height}=e.target.getBoundingClientRect();
    if(width&&height)pulse(e.target,left+width/2,top+height/2);
  },opts);
  reduced.addEventListener?.('change',clear);
  window.addEventListener('pagehide',clear);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
})();

