'use strict';
// Layered vector scenery. Each illustration has its own paint/clip IDs, even in the same page.
const landscapes=(()=>{
  let serial=0, scene='lakeSky', level=30, clock=false, shell, animationId, hideTimer;
  let context, volume, sources=[], sound=false;
  const scenes=['lakeSky','rainSky','nightSky'];
  function mountain(random,y,height,step){
    let d=`M-5 252`;
    for(let x=-5;x<1040;x+=step){
      const ridge=height*(.72+.25*Math.cos(x/54)+.16*Math.sin(x/19)+random()*.23);
      d+=`L${x} ${Math.round(y-ridge*(.32+Math.abs(495-x)/510))}`;
    }
    return d+'V254H-5Z';
  }
  function picture(style){
    const id='land-'+(++serial)+'-';
    const night=style==='nightSky',rain=style==='rainSky';
    const colors=night?['#080e33','#432e7e','#d583bc','#504189','#382f6a','#1c224c','#0a102c','#a67ccc','#141a46']:
      rain?['#294664','#82acbc','#d9e8e1','#88b0b9','#4f8592','#245469','#103646','#92c3cf','#1a465c']:
      ['#798eea','#f6a4b5','#ffe39a','#e78e92','#a0689b','#584577','#24224c','#ffbfa0','#745799'];
    let seed=319;
    const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
    const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
    const fill=k=>`url(#${id}${k})`;
    const gradient=(k,values)=>`<linearGradient id="${id+k}" x2="0" y2="1">${values.map((c,i)=>`<stop offset="${i/(values.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
    const ridge=[3,4,5].map((c,i)=>`<path fill="${colors[c]}" d="${mountain(rnd,235+i*8,115-i*18,16-i*4)}"/>`).join('');
    const trees=many(84,i=>{
      const x=i%2?rnd()*406:650+rnd()*350,base=273+Math.abs(490-x)*.23;
      const h=(22+rnd()*130)*Math.abs(x-510)/475;
      return `<use href="#${id}pine" transform="translate(${x.toFixed(0)} ${base.toFixed(0)}) scale(${(h/120).toFixed(2)})"/>`;
    });
    const stars=many(110,i=>`<circle cx="${Math.floor(rnd()*1000)}" cy="${Math.floor(rnd()*184)}" r="${i%11===0?1.6:.8}" opacity="${(.35+.65*rnd()).toFixed(1)}"/>`);
    const reflections=many(60,i=>{
      const y=254+rnd()*180,w=8+rnd()*65, x=550+(.5-rnd())*(y-205)*1.36;
      return `<path opacity="${(.14+rnd()*.59).toFixed(2)}" d="M${Math.round(x-w/2)} ${Math.round(y)}h${Math.round(w)}"/>`;
    });
    const ripples=many(86,i=>`<path opacity=".21" d="M${Math.round(1000*rnd())} ${Math.round(255+rnd()*180)}h${Math.round(rnd()*72+5)}"/>`);
    const clouds=many(8,i=>`<path d="M${Math.floor(rnd()*1000)-96} ${38+Math.floor(rnd()*125)}q25 -8 43 -6q25 -28 59 -3q24 -8 52 9Z"/>`);
    const drops=rain?many(132,i=>`<path d="M${Math.round(1080*rnd())} ${Math.round(rnd()*560)-95}l-4 13"/>`):'';
    return `<svg class="vista ${style}" viewBox="0 0 1000 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <defs>${gradient('sky',colors.slice(0,3))}${gradient('lake',colors.slice(7))}
        <radialGradient id="${id}halo"><stop stop-color="${night?'#b9cfff':'#fffadd'}" stop-opacity=".85"/><stop offset="1" stop-color="#ffe6d8" stop-opacity="0"/></radialGradient>
        <path id="${id}pine" d="M-2 0v-12h-24l13-22h-9l13-23h-9l13-27h-7L0-120l13 36H6l13 27h-9l13 23h-9l13 22H2V0Z"/>
        <path id="${id}bird" d="M-9-3Q-3-4 0 1Q3-4 10-3Q4-2 0 4Q-4-1-9-3Z"/>
      </defs>
      <rect width="1000" height="260" fill="${fill('sky')}"/>
      ${night?`<g fill="#fff" class="sky-stars">${stars}</g><path class="sky-shoot" d="M760 24l-85 44" stroke="#d4f4ff" stroke-width="1.3" stroke-linecap="round"/>`:''}
      <circle cx="550" cy="157" r="150" fill="${fill('halo')}" opacity="${rain?.45:.9}"/>
      ${rain?'':`<circle cx="550" cy="157" r="${night?29:43}" fill="${night?'#effbff':'#fffbcd'}"/>`}
      <g class="sky-clouds" fill="#f7faff" opacity="${night?.06:.28}">${clouds}</g>
      ${!rain&&!night?`<g class="sky-birds" fill="${colors[5]}"><use href="#${id}bird" x="453" y="131"/><use href="#${id}bird" x="420" y="114"/><use href="#${id}bird" x="492" y="112"/></g>`:''}
      ${ridge}
      <rect y="251" width="1000" height="189" fill="${fill('lake')}"/>
      <g class="sky-water" stroke="${night?'#d3e7ff':'#fff5d9'}" stroke-width="2" stroke-linecap="round">${ripples}${rain?'':reflections}</g>
      <path fill="${colors[5]}" d="M0 221Q198 230 459 267L344 275L391 280L0 337ZM1000 222L655 257L714 263L603 275L1000 317Z"/>
      <g fill="${colors[6]}">${trees}
        <path d="M0 331Q220 290 435 308L150 397L257 402L318 440H0ZM1000 335Q896 308 670 288L584 302L907 355L756 382L604 440H1000Z"/>
      </g>
      ${rain?`<g class="sky-rain" stroke="#ebfcff" opacity=".55" stroke-width="1.2">${drops}</g>`:''}
    </svg>`;
  }
  function open(){
    dialog('showNature',`<div class="nature-wrap">
      <div class="projection"><div class="scenic-image"></div><time hidden></time>
        <div class="scenic-hud"><button data-do="buddy:fullscreen" class="expand-view" aria-label="${t('display')}">${icon('maximize-2')}</button></div>
      </div>
      <div class="segment scenery-set">${scenes.map(s=>`<button data-do="buddy:view:${s}">${t(s)}</button>`).join('')}</div>
      <div class="audio-row">${btn('buddy:ambience','soundStart',muteIcon,'soft soundscape')}
        <input type="range" aria-label="${t('volumeLabel')}" value="${level}" min="0" max="100" class="scene-volume" style="--progress:${level}%">
        <button data-do="buddy:clock" class="soft clock-toggle" aria-pressed="${clock}">${icon('clock-3')}${t('showClock')}</button>
      </div>
      <p>${t('ambientInfo')}</p></div>`);
    shell=$('.nature-wrap',modal);
    const slider=$('.scene-volume',shell);
    slider.oninput=()=>{
      level=+slider.value;
      slider.style.setProperty('--progress',level+'%');
      if(volume)volume.gain.setTargetAtTime(level*.003,context.currentTime,.04);
    };
    $('.projection',shell).onpointermove=peek;
    $('.projection',shell).onpointerdown=peek;
    setScene(scene);
    showTime();
    animationId=setInterval(showTime,1000);
  }
  function showTime(){
    if(!shell)return;
    const time=$('time',shell);
    time.hidden=!clock;
    if(clock)time.textContent=new Date().toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  }
  function setScene(next){
    scene=next;
    $('.scenic-image',shell).innerHTML=picture(next);
    shell.querySelectorAll('.scenery-set button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.do.endsWith(':'+next))));
    if(sound)play();
  }
  function peek(){
    if(!shell)return;
    clearTimeout(hideTimer);
    const area=$('.projection',shell);
    area.classList.remove('quiet');
    if(area.classList.contains('full-view'))hideTimer=setTimeout(()=>area.classList.add('quiet'),2800);
  }
  function expand(){
    const area=$('.projection',shell);
    const full=area.classList.toggle('full-view');
    const b=$('.expand-view',area);
    b.setAttribute('aria-label',t(full?'exitView':'display'));
    b.innerHTML=icon(full?'x':'maximize-2');
    if(full)area.requestFullscreen?.().catch(()=>{});
    else if(document.fullscreenElement===area)document.exitFullscreen().catch(()=>{});
    peek();
  }
  document.addEventListener('fullscreenchange',()=>{
    if(shell&&!document.fullscreenElement&&$('.full-view',shell))expand();
  });
  function silence(){
    for(const node of sources){node.stop();node.disconnect()}
    sources=[];
    volume?.disconnect();volume=null;
  }
  // Filtered noise for wind, surf and rain. Two slow harmonic layers for the night sky.
  function play(){
    silence();
    if(!context)context=new AudioContext();
    context.resume().catch(()=>{});
    volume=context.createGain();
    volume.gain.value=0;
    volume.gain.setTargetAtTime(level*.003,context.currentTime,.1);
    volume.connect(context.destination);
    function wave(node,base,depth,rate){
      const gain=context.createGain(),mod=context.createOscillator(),amount=context.createGain();
      gain.gain.value=base;mod.frequency.value=rate;amount.gain.value=depth;
      mod.connect(amount).connect(gain.gain);mod.start();
      node.connect(gain).connect(volume);
      sources.push(mod);
    }
    if(scene==='nightSky'){
      [146.83,220,293.66,369.99,440].forEach((pitch,i)=>{
        const tone=context.createOscillator();
        tone.frequency.value=pitch;wave(tone,.084,.076,.038+i*.027);
        tone.start();sources.push(tone);
      });
    }else{
      const buffer=context.createBuffer(1,context.sampleRate*5,context.sampleRate);
      const samples=buffer.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
      const noise=context.createBufferSource(),filter=context.createBiquadFilter();
      noise.buffer=buffer;noise.loop=true;
      filter.type='lowpass';filter.frequency.value=scene==='rainSky'?6200:920;
      noise.connect(filter);
      if(scene==='rainSky')wave(filter,.48,.06,.08);
      else wave(filter,.68,.55,.145);
      noise.start();sources.push(noise);
    }
  }
  function action(key,id){
    if(!shell)return;
    if(key==='view')setScene(id);
    if(key==='clock'){
      clock=!clock;$('.clock-toggle',shell).setAttribute('aria-pressed',String(clock));showTime();
    }
    if(key==='fullscreen')expand();
    if(key==='ambience'){
      if(!window.AudioContext)throw Error('error');
      if(!sound)play();else silence();
      sound=!sound;
      const control=$('.soundscape',shell);
      control.innerHTML=sound?icon('volume-2'):muteIcon;
      control.title=t(sound?'soundStop':'soundStart');
      control.setAttribute('aria-label',control.title);
    }
  }
  function close(){
    if(!shell)return;
    if(document.fullscreenElement&&shell.contains(document.fullscreenElement))document.exitFullscreen().catch(()=>{});
    clearTimeout(hideTimer);clearInterval(animationId);
    silence();sound=false;shell=null;
    if(context){context.close().catch(()=>{});context=null}
  }
  return {picture,open,action,close};
})();

