// Same SVG eyes on the displays, the dashboard and the shop cards.
const kitten=`<path d="M36 17Q12 23 12 50Q12 78 36 83Q63 81 63 50Q63 19 36 17"/>
  <path fill="#143542" d="M37 26Q21 51 37 74Q51 51 37 26"/>
  <circle cx="25" cy="36" r="8" fill="white"/>
  <path d="M74 57L94 50M73 72L93 79" fill="none" stroke="#ffa5c6" stroke-width="9" stroke-linecap="round"/>`;
Object.assign(eyeArt,{
  kitty:`<g transform="translate(100 0) scale(-1 1)">${kitten}</g>`,
  kittyRight:kitten,
  pixel:`<path d="M5 25H16V14H39V25H61V14H84V25H95V54H84V65H73V76H62V87H38V76H27V65H16V54H5Z"/>
    <path fill="#ffbde9" d="M16 26H38V36H26V47H16Z"/><path fill="#ee2677" d="M39 65H62V55H84V65H73V76H62V87H39Z"/>`,
  spiral:`<path fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="11"
    d="M50 49C50 39 68 40 66 56C63 77 32 76 29 52C26 16 76 12 86 45C99 92 29 112 12 61C1 28 34-1 69 10"/>`,
  nova:`<circle cx="49" cy="53" r="32"/><path d="M27 64Q50 56 75 34Q83 52 73 68Q52 90 27 64" fill="#8967ff"/>
    <path fill="none" stroke="#ffdc86" stroke-width="8" stroke-linecap="round" d="M15 57C-31 118 112 45 91 31Q88 29 83 31"/>
    <path fill="#fff" d="M35 28L38 37L47 40L38 44L35 53L31 44L22 40L31 37ZM77 2L81 12L92 16L81 20L77 30L73 20L62 16L73 12Z"/>`,
  equalizer:['#64fff0','#58d1ff','#cc90ff','#ff75c8','#ffb965'].map((c,i)=>{
    const h=[45,72,90,58,34][i];
    return `<rect fill="${c}" x="${4+i*19}" y="${50-h/2}" width="15" height="${h}" rx="7"/>`;
  }).join(''),
  crystal:`<path d="M4 37L24 13H76L96 37L50 92Z"/>
    <path d="M4 37H96L50 92Z" fill="#4795ff"/><path d="M28 37H72L50 92Z" fill="#7deaff"/>
    <path d="M50 13L72 37H28Z" fill="white"/><path d="M24 13H50L28 37Z" fill="#d0ffff"/>
    <path d="M50 13H76L72 37Z" fill="#52b8f7"/><path d="M26 37L50 92L36 37Z" fill="#fff"/>`
});

// Colors are also used for the reflected light cast on the stage floor.
const lampColors={
  classic:['#1fcde0','#46fff6','#13d9d1'],
  mint:['#02c99a','#42ff79','#0cd6a4'],
  sunset:['#ff427d','#ff7a22','#ffdc34','#ff6626'],
  ocean:['#3324ff','#009aff','#52efff','#0879ff','#3431ff'],
  sakura:['#ff2888','#ff8abd','#ff4bdd','#ff2679'],
  aurora:['#b920ff','#3830fa','#11ebfc','#47ff74','#07dfa6'],
  rainbow:['#fc1755','#ff7403','#ffdf00','#12ed55','#08c2ff','#3b40ff','#cd20ff']
};
let paintSerial=0;
function lightGradient(id,colors){
  return `<linearGradient id="${id}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
}

// These coordinates trace the original 1536 x 1024 chassis. The white core and
// colored diffusion share the same contour, even on a small phone display.
function luminousTrim(light,colors=lampColors[light]){
  const id='glow'+(++paintSerial);
  const edge='M31 703C52 748 108 783 200 806S429 848 768 848C1107 848 1244 829 1336 806S1484 748 1505 703';
  return `<svg aria-hidden="true" class="led-trim" viewBox="0 0 1536 1024">
    <defs>${lightGradient(id,colors)}</defs>
    <g fill="none" stroke="url(#${id})" stroke-linecap="round">
      <path d="${edge}" stroke-width="70" class="led-haze"/>
      <path d="${edge}" stroke-width="30" class="led-halo"/>
      <path d="${edge}" stroke-width="21"/>
      <path d="${edge}" stroke="white" stroke-width="6" opacity=".72"/>
      <path d="${edge}" stroke="white" stroke-width="12" pathLength="100" class="led-sweep"/>
    </g>
  </svg>`;
}

const moveIcons={
  nod:`<path d="M108 24C89 14 97 1 107 8C116 -1 126 12 108 24Z" fill="#ff5b8d"/>
    <path d="M17 16L23 23L29 16M17 28L23 35L29 28"/>`,
  bounce:`<ellipse cx="65" cy="76" rx="37" ry="6" fill="#ffffff8c"/>
    <path d="M16 43V18M9 25L16 17L23 25M114 43V18M107 25L114 17L121 25"/>`,
  zigzag:`<path d="M3 32L14 44L3 56M16 32L27 44L16 56M111 32L122 44L111 56"/>
    <path d="M30 19H49M24 26H40" stroke-width="3"/>`,
  samba:`<path d="M16 40V20L30 14V22L16 28M115 31V11L126 7V15L115 19"/>
    <ellipse cx="11" cy="42" rx="7" ry="5" fill="currentColor"/><ellipse cx="110" cy="33" rx="7" ry="5" fill="currentColor"/>`,
  glide:`<path fill="#ffe881" stroke="#ffb735" stroke-width="2.5" d="M25 11C1 6 -4 46 30 39Q38 37 40 29Q16 35 25 11"/>
    <path d="M99 28H120M106 39H128M103 50H120"/>`,
  orbit:`<path d="M26 44C-44 115 173 28 113 26" stroke-width="6" stroke="#fff"/>
    <path d="M26 44C-44 115 173 28 113 26" stroke-width="3"/>
    <circle cx="12" cy="63" r="6" fill="#ffc64e" stroke="#fff" stroke-width="2"/>`,
  rocket:`<path fill="#ff9537" stroke="none" d="M38 52L53 84L66 53L78 81L92 52"/>
    <path d="M51 52L54 70L62 52M72 52L77 68L85 52" fill="#fff28f" stroke="none"/>
    <path d="M17 39V57M26 61V69M109 33V53M116 55V62"/>`
};

// Art for the shop and the combination editor. Each instance owns its SVG
// paints so a modal can repeat a card without depending on the original DOM.
function effectArt(id){
  const lamp=Object.hasOwn(lampColors,id);
  if(!lamp&&!Object.hasOwn(moveIcons,id))return '';
  const paint='token'+(++paintSerial);
  const shell=lightGradient(paint+'a',['#536474','#203443','#0a1725']);
  const ring=lamp?`<g fill="url(#${paint}a)">
      <ellipse cx="65" cy="53" rx="54" ry="22"/>
      <path d="M11 38H119V53H11Z"/><ellipse cx="65" cy="38" rx="54" ry="22" fill="#304352" stroke="#526473" stroke-width="2"/>
      <ellipse cx="65" cy="37" rx="43" ry="14" fill="#0e202f"/>
      <ellipse cx="65" cy="40" rx="37" ry="10" fill="var(--tint)"/>
    </g>
    <g stroke="url(#${paint})" fill="none">
      <path d="M11 43C11 71 119 71 119 43" stroke-width="7"/>
      <ellipse cx="65" cy="38" rx="54" ry="22" stroke-width="9" class="token-bloom"/>
      <ellipse cx="65" cy="38" rx="54" ry="22" stroke-width="6"/>
      <ellipse cx="65" cy="38" rx="54" ry="22" stroke="white" opacity=".58" stroke-width="1.6"/>
    </g>`:'';
  const mascot=lamp?'':`<g class="token-${id}">
      <rect x="24" y="16" width="82" height="58" rx="26" fill="#071723"/>
      <rect x="24" y="12" width="82" height="57" rx="26" fill="url(#${paint}a)" stroke="#ffffff35" stroke-width="2"/>
      <path d="M37 23Q42 17 55 17" fill="none" stroke="#ffffff4d" stroke-width="2.5" stroke-linecap="round"/>
      <g stroke="var(--shine)" fill="none" stroke-linecap="round" stroke-width="5" class="token-eyes">
        <path d="M40 40Q45 27 51 40M79 40Q85 27 90 40M59 49Q65 58 71 49"/>
      </g>
    </g>`;
  const marks=lamp?'':`<g class="token-marks" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${moveIcons[id]}</g>`;
  const behind=id==='rocket'||id==='glide';
  return `<svg class="effect-token sw-${id}" aria-hidden="true" viewBox="0 0 130 88">
    <defs>${shell}${lamp?lightGradient(paint,lampColors[id]):''}</defs>
    ${behind?marks:''}${mascot}${ring}${behind?'':marks}
  </svg>`;
}

const motionAccents={
  nod:`<path fill="#ff5386" d="M25 8C9 -3 6 14 25 23C44 14 40 -3 25 8M122 12C112 6 108 16 122 23C136 16 132 6 122 12"/>`,
  bounce:`<path stroke="#ffa619" d="M16 23V7M10 13L16 6L22 13M134 23V7M128 13L134 6L140 13"/>`,
  zigzag:`<path stroke="#0679ef" d="M19 9L10 17L19 25M32 9L23 17L32 25M131 9L140 17L131 25M118 9L127 17L118 25"/>`,
  samba:`<path fill="#fb488b" d="M17 4L34 1V8L22 11V21A7 5 -10 1 1 17 16Z"/>
    <path fill="#9a45f8" d="M118 8L139 4V23A5 4 -10 1 1 135 19V10L122 13V26A5 4 -10 1 1 118 22Z"/>`,
  glide:`<path fill="#ffb829" d="M23 3C-3 2 5 37 29 24Q33 21 34 17Q16 22 23 3"/>
    <path fill="#8273fd" d="M121 2L124 10L132 13L124 16L121 24L118 16L110 13L118 10ZM139 14L141 20L146 22L141 24L139 29L137 24L132 22L137 20Z"/>`,
  orbit:`<path stroke="#8c67ff" d="M12 47C-47 116 195 65 138 39" opacity=".8"/>
    <circle cx="8" cy="73" r="5" fill="#ffb92d" stroke="#fff" stroke-width="1.3"/>`,
  rocket:`<path fill="#ff6c31" d="M26 93L32 112L38 93M112 93L118 112L124 93"/>
    <path fill="#ffe54c" d="M29 93L32 105L35 93M115 93L118 105L121 93"/>
    <path stroke="#fffffff0" d="M4 68V81M10 83V90M146 66V81M140 83V89"/>`
};

// A pose is a time in seconds, horizontal and vertical displacement (percent
// of the chassis), tilt and uniform perspective scale. No eye or lamp needs
// its own copy of the motion path.
const danceSteps={
  nod:[[0],[.5,0,3,0,.94],[.9],[1.5,0,3,0,.94],[2],[2.6,-2,0,-6],[3.3,2,0,6],[4]],
  bounce:[[0],[.35,0,1,0,.97],[.84,0,-11,-3,.94],[1.33],[1.78,0,-9,3,.96],[2.23],[2.6,0,-7,-2,.97],[2.97],[3.28,0,-5,1,.99],[3.59],[3.8,0,-2],[4]],
  zigzag:[[0],[.5,-10,-3,-3,.84],[1,10,-5,3,.82],[1.5,-12,-4,-3,.82],[2,12,-2,3,.82],[2.5,-9,-3,-3,.87],[3,8,-3,3,.89],[3.5,-5,-2,-2,.94],[4]],
  samba:[[0],[.25,-3,0,-7,.94],[.5,0,-3],[.75,3,0,7,.94],[1],[1.25,-3,0,-7,.94],[1.5,0,-3],[1.75,3,0,7,.94],[2],[2.5,-5,-1,-9,.9],[2.75,0,-3],[3,5,-1,9,.9],[3.25],[3.5,0,-7,0,.97],[4]],
  glide:[[0],[.7,-8,-1,-4,.91],[.97,-6,0,0,.93],[1.7,1,-2,4,.91],[2,-1,0,0,.93],[2.7,8,-1,4,.91],[3,6,0,0,.93],[3.65,-1,-2,-4,.98],[4]],
  orbit:Array.from({length:33},(_,i)=>{
    const t=i*Math.PI/8, depth=1-Math.cos(t);
    return [i/8,8*Math.sin(t),-5*depth,Math.sin(t)*5,1-.098*depth];
  }),
  rocket:[[0],[.45,-1,2,-1,.98],[.62,1,2,1,.98],[.79,-1,2,-1,.98],[.96,1,2,1,.98],[1.13,-1,2,-1,.98],[1.3,0,2],[1.95,0,-14,0,.78],[2.35,0,-11,-3,.8],[2.8,0,-14,3,.79],[3.5],[3.76,0,-3],[4]]
};
// The face screen uses the same choreography from its own centered origin.
function danceFrames(move,center=-50){
  return danceSteps[move].map(([t,x=0,y=0,turn=0,scale=1],index)=>({
    offset:t/4,
    easing:move==='orbit'?'linear':move==='bounce'&&index>0?(index%2?'ease-out':'ease-in'):'ease-in-out',
    transform:`translate(${x+center}%,${y+center}%) rotate(${turn}deg) scale(${scale})`
  }));
}
const botDance=new WeakMap();
function setDancePaused(bot,paused){
  const animation=botDance.get(bot);
  if(!animation)return;
  if(paused)animation.pause();
  else animation.play();
}
function dressBot(bot,light='classic',move='',loop=false,elapsedMs=0){
  if(!bot)return;
  if(!Object.hasOwn(lampColors,light))light='classic';
  if(bot.dataset.lamp!==light){
    bot.dataset.lamp=light;
    bot.querySelector('.led-trim')?.remove();
    if(light!=='classic')bot.insertAdjacentHTML('beforeend',luminousTrim(light));
  }
  botDance.get(bot)?.cancel();
  botDance.delete(bot);
  bot.querySelector('.dance-fx')?.remove();
  delete bot.dataset.effect;
  if(!Object.hasOwn(danceSteps,move)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  bot.dataset.effect=move;
  bot.insertAdjacentHTML('beforeend',`<svg aria-hidden="true" viewBox="0 0 150 100" fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" class="dance-fx">${motionAccents[move]}</svg>`);
  const cue=bot.querySelector('.dance-fx');
  const elapsed=Math.min(4000,Math.max(0,elapsedMs||0));
  cue.style.animationDelay=`-${elapsed}ms`;
  cue.style.animationIterationCount=loop?'infinite':'1';
  const animation=bot.animate(danceFrames(move),{duration:4000,iterations:loop?Infinity:1,delay:-elapsed});
  botDance.set(bot,animation);
  if(bot.closest('.stage.freeze'))animation.pause();
  animation.onfinish=()=>{
    if(botDance.get(bot)!==animation)return;
    cue.remove();
    delete bot.dataset.effect;
    botDance.delete(bot);
  };
}
