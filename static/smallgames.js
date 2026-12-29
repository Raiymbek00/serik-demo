'use strict';
/* Four small, local games. A single dialog owns the active animation frame and controls. */
window.smallgames=(()=>{
  const keys=['snake','jump','sand','checkers'];
  const labels={
    snake:['Жылан','Змейка','Snake'],jump:['SERIK сапары','Путь SERIK','SERIK’s journey'],
    sand:['Құм әлемі','Песочница','Sand lab'],checkers:['Дойбы','Шашки','Checkers'],
    names:['Ойындар','Игры','Games'],
    aimSnake:['Алма жинаңыз','Собирайте яблоки','Collect apples'],
    aimJump:['Маякқа жетіңіз','Доберитесь до маяка','Reach the beacon'],
    aimSand:['Су, құм, от','Вода, песок, огонь','Water, sand, fire'],
    aimCheckers:['SERIK-пен сайыс','Партия с SERIK','Play against SERIK'],
    close:['Жабу','Закрыть','Close'],redo:['Қайта бастау','Начать заново','Restart'],
    pause:['Кідірту','Пауза','Pause'],paused:['Кідіріс','Пауза','Paused'],resume:['Жалғастыру','Продолжить','Resume'],
    play:['Бастау','Начать','Start'],won:['Жеңіс!','Победа!','You won!'],over:['Ойын аяқталды','Игра окончена','Game over'],
    lost:['SERIK жеңді','SERIK выиграл','SERIK wins'],draw:['Тең ойын','Ничья','Draw'],
    best:['Рекорд','Рекорд','Best'],left:['Солға','Влево','Left'],right:['Оңға','Вправо','Right'],
    up:['Жоғары','Вверх','Up'],down:['Төмен','Вниз','Down'],leap:['Секіру','Прыжок','Jump'],
    apples:['Алма','Яблоки','Apples'],coins:['Монеталар','Монеты','Coins'],
    life:['Мүмкіндік','Жизни','Lives'],materials:['Материалдар','Материалы','Materials'],
    yourMove:['Сіздің кезегіңіз','Ваш ход','Your move'],robotMove:['SERIK ойлануда…','SERIK думает…','SERIK is thinking…'],
    capture:['Тасты алу керек','Нужно взять шашку','Capture required'],
    again:['Тағы бір тасты алыңыз','Продолжите взятие','Capture again'],
    snakeTip:['Саусақпен сырғытыңыз немесе көрсеткілерді басыңыз. Қабырға мен құйрыққа соғылмаңыз.',
      'Смахивайте по полю или жмите стрелки. Не врезайтесь в стенки и хвост.',
      'Swipe the board or use the arrow keys. Avoid the walls and your tail.'],
    jumpTip:['← → жүру, бос орын — секіру. Қоңыздың үстіне секіріп өтіңіз.',
      '← → идти, пробел — прыжок. Приземляйтесь на жуков сверху.',
      '← → to move, space to jump. Stomp the beetles or hop over them.'],
    sandTip:['Саусағыңызбен өрнек салыңыз. Сыйлық алу үшін бес материалды қолданып, 20 секунд ойнаңыз.',
      'Рисуйте на поле. Попробуйте пять материалов и поиграйте 20 секунд.',
      'Drag to paint. Use five materials and play for 20 seconds.'],
    checkersTip:['Сіз ақ таспен ойнайсыз. Тасты, содан кейін белгіленген торды таңдаңыз. Алу міндетті.',
      'Вы играете светлыми. Выберите шашку и подсвеченную клетку. Бить обязательно.',
      'You play the light pieces. Select a piece and a highlighted square. You must capture if possible.'],
    clear:['Тазалау','Очистить','Clear'],grain:['Құм','Песок','Sand'],water:['Су','Вода','Water'],
    rock:['Тас','Камень','Stone'],wood:['Ағаш','Дерево','Wood'],flame:['От','Огонь','Fire'],
    dust:['Гүл','Цветы','Bloom'],eraser:['Өшіргіш','Ластик','Erase'],brush:['Қылқалам','Кисть','Brush'],
    light:['Ақ','Светлая','Light'],dark:['Қара','Тёмная','Dark'],king:['Би','Дамка','King'],
    daily:['Сыйлық алынды','Награда получена','Reward collected'],sec:['с','с','s']
  };
  const tr=k=>labels[k][{kk:0,ru:1,en:2}[lang]??0];
  const tones=['#bce7b2','#ffbf83','#ffc988','#b2cbc7'];
  const seq=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join('');
  const chip=(x,y,shade)=>`<g transform="translate(${x} ${y})">
    <ellipse cy="6" rx="20" ry="15" fill="${shade?'#13202a':'#af6335'}"/>
    <ellipse rx="20" ry="15" fill="${shade?'#374858':'#fff3d3'}"/>
    <ellipse rx="14" ry="10" fill="none" stroke="${shade?'#60707c':'#e5c08d'}" stroke-width="2"/></g>`;
  function cover(i){
    const motif=[
      `<path d="M-8 83H58Q78 83 78 63T58 43H48Q30 43 30 64T48 85H122Q142 85 142 65V58Q142 33 115 33H98" stroke="#206854" stroke-width="23" fill="none"/>
      <path d="M-4 83H18 M52 43H59M109 85H116M142 65V59" stroke="#59a568" stroke-width="21"/>
      <g class="sg-float"><rect x="69" y="15" width="48" height="36" rx="16" fill="#194c42"/>
      <circle cx="83" cy="26" r="6" fill="#fff"/><circle cx="81" cy="26" r="3"/>
      <circle cx="83" cy="40" r="6" fill="#fff"/><circle cx="81" cy="40" r="3"/>
      <path d="M70 33H60L55 30M60 33L55 36" stroke="#ce4426" stroke-width="2" fill="none"/></g>
      <g transform="translate(193 60)"><circle r="16" fill="#ed4b31"/><path d="M-1 -14q-3 -18 17 -17Q16 -17 -1 -14" fill="#31895a"/><circle cx="-6" cy="-6" r="4" fill="#ffb89e"/></g>`,
      `<circle cx="171" cy="34" r="23" fill="#ffebae"/><path d="M-20 77L34 34L76 70L109 50L139 67L221 24L260 66V120H-20" fill="#e38c63"/>
      <path d="M-20 110L59 64L110 92L196 54L260 99V120H-20" fill="#b46858"/>
      <path d="M0 97H74V120H0M159 71H240V120H159" fill="#254b55"/>
      <path d="M0 94H74M159 68H240" stroke="#5a926c" stroke-width="10"/>
      ${seq(3,n=>`<circle cx="${142+25*n}" cy="${27+5*n}" r="8" fill="#ed9e1e" stroke="#ffe77c" stroke-width="3"/>`)}
      <g class="sg-float"><path d="M50 68L85 61L71 91Z" fill="#fff1bd"/>
      <rect x="76" y="35" width="50" height="43" rx="14" fill="#fcf8e9"/>
      <rect x="84" y="43" width="38" height="24" rx="10" fill="#233745"/><path d="M98 52v7M112 52v7" stroke="#71e7d3" stroke-linecap="round" stroke-width="5"/></g>`,
      `<circle cx="66" cy="39" r="23" fill="#fff2bd"/>
      <path d="M0 65Q34 38 91 70T240 44V118H0" fill="#df753b"/>
      <path d="M0 85Q48 52 110 86Q170 109 240 67V120H0" fill="#ae452e"/>
      <path d="M0 112Q51 87 105 95T240 81V120H0" fill="#2f7b82"/>
      <path d="M0 118Q51 93 105 101T240 88" fill="none" stroke="#80c8ae" stroke-width="4"/>
      <g class="sg-float">${seq(28,n=>`<rect x="${133+(n*13)%43}" y="${6+n*2}" width="${n%4+2}" height="${n%4+2}" fill="${['#fff5c0','#ffd861','#c64c23'][n%3]}"/>`)}</g>`,
      `<g transform="translate(120 55) rotate(-14) skewX(10) translate(-120 -55)">
        ${seq(40,n=>`<rect x="${n%8*45-45}" y="${Math.floor(n/8)*34-25}" width="46" height="35" fill="${(n%8+Math.floor(n/8))%2?'#a2c3b9':'#54877c'}"/>`)}
        ${chip(20,56,true)}${chip(110,56,false)}${chip(65,22,true)}${chip(200,56,false)}${chip(155,89,true)}${chip(65,89,false)}
        <g class="sg-float">${chip(155,17,false)}</g></g>`][i];
    return `<svg viewBox="0 0 240 112" aria-hidden="true" preserveAspectRatio="xMidYMid slice" style="background:${tones[i]}">${motif}</svg>`;
  }
  function menu(){
    return `<section class="sg-menu" aria-label="${tr('names')}">${keys.map((k,i)=>`
      <button type="button" class="sg-launch" data-sg-game="${k}">
        ${cover(i)}<span><b>${tr(k)}</b><small>${tr('aim'+k[0].toUpperCase()+k.slice(1))}</small>${icon('play')}</span>
      </button>`).join('')}</section>`;
  }
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const button=(k,s,cls='')=>`<button type="button" class="${cls}" data-sg="${k}" aria-label="${tr(k)}" title="${tr(k)}">${s}</button>`;
  const direction=k=>button(k,icon('arrow-'+k),'sg-control');
  const round=(c,x,y,w,h,r,color)=>{c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
  const disk=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()};
  const ellipse=(c,x,y,rx,ry,color)=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,rx,ry,0,0,2*Math.PI);c.fill()};
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  let handle;
  function open(k){
    if(!keys.includes(k)||handle)return;
    const dialog=document.createElement('dialog');
    handle=dialog;dialog.className='sg-dialog sg-'+k;
    dialog.setAttribute('aria-labelledby','sg-title');
    document.body.append(dialog);
    const onClose=()=>dialog.close();
    let detach;
    function reset(){
      detach?.();
      const abort=new AbortController(), on=(target,name,fn,options={})=>target.addEventListener(name,fn,{...options,signal:abort.signal});
      let id=0, last=0, paused=false, ended=false, paid=false, statusText='';
      const ticket=Promise.resolve(window.gameRewards?.start(k)).catch(()=>null);
      const wide=k==='jump'||k==='sand';
      dialog.innerHTML=`<div class="sg-heading"><h2 id="sg-title">${tr(k)}</h2>
        ${button('pause',icon('pause'))}${button('redo','<svg class="icon" viewBox="0 0 24 24"><path d="M3 5v6h6M3 11a9 9 0 1 1 2 7"/></svg>')}${button('close',icon('x'))}
        </div><div class="sg-stats"><strong></strong><span></span></div>
        <div class="sg-field"><canvas tabindex="0" width="${wide?800:600}" height="${wide?460:600}" role="img" aria-label="${tr(k)}"></canvas>
        <div class="sg-message" hidden></div></div>
        <div class="sg-controls"></div><p class="sg-help">${tr(k+'Tip')}</p>
        <div class="sg-reward" role="status" hidden></div>`;
      const get=sel=>dialog.querySelector(sel),canvas=get('canvas'),ctx=canvas.getContext('2d'),controls=get('.sg-controls');
      const panel=get('.sg-message'),reward=get('.sg-reward'),pauseBtn=get('[data-sg="pause"]');
      const position=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height]};
      function stats(a,b=''){
        if(statusText===a+b)return;
        statusText=a+b;get('.sg-stats strong').textContent=a;get('.sg-stats span').textContent=b;
      }
      async function pay(score){
        if(paid||!score)return;
        paid=true;
        try{
          const key=await ticket;
          if(!key)return;
          const amount=await window.gameRewards.finish(key,score);
          if(!abort.signal.aborted&&amount>0){
            reward.innerHTML=`${coinIcon} +${Number(amount)} · ${tr('daily')}`;reward.hidden=false;
          }
        }catch{/* Game play can continue offline. */}
      }
      function message(title,action){
        panel.innerHTML=`<b role="status">${tr(title)}</b>${button(action,icon('play')+tr(action),'primary')}`;
        panel.hidden=false;
      }
      function finish(title,score){
        if(ended)return;
        ended=true;pauseBtn.disabled=true;message(title,'redo');pay(score);
      }
      const active=()=>!paused&&!ended;
      const play={snake,jump,sand,checkers}[k]({ctx,canvas,controls,on,position,stats,finish,pay,active});
      function pause(value){
        if(value===paused||ended)return;
        paused=value;last=0;play.release?.();
        if(value)message('paused','resume');else panel.hidden=true;
        const next=value?'resume':'pause';
        pauseBtn.innerHTML=icon(value?'play':'pause');pauseBtn.title=tr(next);pauseBtn.setAttribute('aria-label',tr(next));
      }
      on(dialog,'click',e=>{
        const action=e.target.closest('[data-sg]')?.dataset.sg;
        if(action==='close')onClose();
        else if(action==='redo')reset();
        else if(action==='pause'||action==='resume')pause(!paused);
        else if(active()&&action)play.click?.(action,e);
      });
      on(document,'keydown',e=>{
        if(e.code==='KeyP'){e.preventDefault();if(!e.repeat)pause(!paused);return}
        if(!active())return;
        if((e.code==='Space'||e.code==='Enter')&&e.target.closest('button'))return;
        if(e.target.matches('input'))return;
        if(play.key?.(e.code,true,e.repeat))e.preventDefault();
      });
      on(document,'keyup',e=>play.key?.(e.code,false,false));
      on(window,'blur',()=>{if(play.started())pause(true)});
      on(document,'visibilitychange',()=>{if(document.hidden&&play.started())pause(true)});
      on(window,'hashchange',onClose);
      on(window,'pagehide',onClose);
      function loop(t){
        const dt=last?Math.min(.06,(t-last)/1000):0;
        last=t;
        if(active())play.frame(dt);
        if(!ended)id=requestAnimationFrame(loop);
      }
      detach=()=>{abort.abort();cancelAnimationFrame(id)};
      loop(performance.now());
      if(dialog.open)canvas.focus({preventScroll:true});
    }
    dialog.addEventListener('close',()=>{detach?.();dialog.remove();handle=null},{once:true});
    reset();dialog.showModal();dialog.querySelector('canvas').focus({preventScroll:true});
  }
  document.addEventListener('click',e=>{
    const key=e.target.closest('[data-sg-game]')?.dataset.sgGame;
    if(key)open(key);
  });
  const arrows={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyS:'down',KeyA:'left',KeyD:'right'};

  function snake({ctx:c,canvas,controls,on,position,stats,finish,active}){
    const n=18,w=32,dirs={up:[0,-1],right:[1,0],down:[0,1],left:[-1,0]};
    let trail=[[8,9],[7,9],[6,9],[5,9]],food=[11,9],dir='right',queue=[],score=0,started=false;
    let clock=0,elapsed=0,touch,best=0,burst=[];
    const saved='serik.snake.'+(user?.id??'guest');
    try{best=Number(localStorage.getItem(saved))||0}catch{}
    controls.innerHTML=`${direction('left')}${direction('up')}${direction('down')}${direction('right')}`;
    function turn(next){
      if(!dirs[next]||queue.length>=2)return;
      if(!started&&next==='left'){trail.reverse();dir='left'}
      started=true;
      const a=dirs[queue.at(-1)||dir],b=dirs[next];
      if(a[0]*b[0]+a[1]*b[1]===0)queue.push(next);
    }
    on(canvas,'pointerdown',e=>{if(active()){canvas.setPointerCapture(e.pointerId);touch=position(e)}});
    on(canvas,'pointermove',e=>{
      if(!active()||!touch||!canvas.hasPointerCapture(e.pointerId))return;
      const p=position(e),dx=p[0]-touch[0],dy=p[1]-touch[1];
      if(Math.max(Math.abs(dx),Math.abs(dy))<32)return;
      turn(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up');
      touch=p;
    });
    on(canvas,'pointerup',()=>{touch=null});
    function advance(){
      dir=queue.shift()||dir;
      const [dx,dy]=dirs[dir],x=trail[0][0]+dx,y=trail[0][1]+dy;
      const eat=food[0]===x&&food[1]===y;
      if(x<0||y<0||x>=n||y>=n||trail.some(([a,b],i)=>x===a&&y===b&&(eat||i<trail.length-1))){
        finish('over',score);return;
      }
      trail.unshift([x,y]);
      if(!eat){trail.pop();return}
      score++;
      best=Math.max(score,best);
      try{localStorage.setItem(saved,String(best))}catch{}
      burst=Array.from({length:10},(_,i)=>({x,y,a:i*2*Math.PI/10,age:0}));
      const free=[];
      for(let i=0;i<n*n;i++)if(!trail.some(([a,b])=>a+b*n===i))free.push(i);
      if(!free.length){finish('won',score);return}
      const next=free[Math.floor(Math.random()*free.length)];
      food=[next%n,Math.floor(next/n)];
    }
    function frame(dt){
      elapsed+=dt;const delay=Math.max(.084,.20-.004*score);
      if(started){clock+=dt;if(clock>=delay){clock-=delay;advance()}}
      stats(tr('apples')+'  '+score,tr('best')+'  '+best);
      c.fillStyle='#e6f1c7';c.fillRect(0,0,600,600);
      for(let i=0;i<n;i++)for(let j=0;j<n;j++)if((i+j)%2)round(c,12+i*w,12+j*w,w,w,3,'#dbeaba');
      const mx=x=>28+x*w;
      const fx=mx(food[0]),fy=mx(food[1])+(reduce.matches?0:2*Math.sin(elapsed*5));
      disk(c,fx,fy,14,'#e85830');disk(c,fx-5,fy-4,3.8,'#ffc3a0');
      c.save();c.translate(fx+6,fy-16);c.rotate(-.7);ellipse(c,0,0,8,3.5,'#447320');c.restore();
      c.lineWidth=25;c.lineCap='round';c.lineJoin='round';c.strokeStyle='#1c6148';c.beginPath();
      trail.forEach(([x,y])=>c.lineTo(mx(x),mx(y)));c.stroke();
      for(let i=1;i<trail.length;i++)disk(c,mx(trail[i][0]),mx(trail[i][1]),9,i%2?'#2d855e':'#489a59');
      c.save();c.translate(...trail[0].map(mx));c.rotate(Math.atan2(dirs[dir][1],dirs[dir][0]));
      round(c,-18,-17,37,34,11,'#154f3c');
      for(const sy of [-8,8]){disk(c,5,sy,6,'white');disk(c,8,sy,3.3,'#194138')}
      c.restore();
      if(!reduce.matches)for(const p of burst){
        p.age+=dt;
        if(p.age<.45)disk(c,mx(p.x)+Math.cos(p.a)*p.age*89,mx(p.y)+Math.sin(p.a)*p.age*89,4-p.age*8,'#ee8c26');
      }
    }
    return {started:()=>started,frame,click:turn,key(code,down,repeat){
      if(!arrows[code])return false;
      if(down&&!repeat)turn(arrows[code]);return true;
    }};
  }

  function jump({ctx:c,canvas,controls,on,stats,finish,active}){
    const islands=[],coins=[],bugs=[],sparks=[];
    let checkpoint=0,score=0,lives=3,clock=0,started=false,cam=0,recover=0;
    let x=90,y=330,vx=0,vy=0,face=1,grace=.12,queued=0;
    const held=new Map();
    const heights=[352,280,310,235,298,222,260,345,276,320,252,191,248,302];
    let cursor=0;
    for(let i=0;i<heights.length;i++){
      const h=heights[i],w=i===0?360:i===13?330:160+(i%4)*30;
      islands.push({x:cursor,w,y:h});
      if(i&&i<13&&i%4)bugs.push({at:i,x:cursor+w/2,y:h-17,speed:(i%2?1:-1)*54});
      if(i<13)for(let j=0;j<3;j++)coins.push({x:i?cursor+w/2+41*(j-1):153+j*65,y:h-66-(j===1?24:0)});
      cursor+=w+75+(i%3)*21;
    }
    const goal=islands.at(-1).x+205;
    controls.innerHTML=`${direction('left')}${direction('right')}${button('leap',icon('arrow-up')+tr('leap'),'sg-control')}`;
    function press(id,key){
      if(!active())return;
      started=true;held.set(id,key);
      if(key==='leap')queued=.16;
    }
    function lift(id){
      held.delete(id);
    }
    on(controls,'pointerdown',e=>{
      const b=e.target.closest('.sg-control');if(!b)return;
      b.setPointerCapture(e.pointerId);press(e.pointerId,b.dataset.sg);
    });
    for(const name of ['pointerup','lostpointercapture','pointercancel'])on(controls,name,e=>lift(e.pointerId));
    on(canvas,'pointerdown',()=>{if(active()){started=true;queued=.16}});
    function burst(x,y,color){
      if(!reduce.matches)for(let i=0;i<12;i++)sparks.push({x,y,age:0,color,vx:(Math.random()-.5)*200,vy:-180*Math.random()});
    }
    function hurt(){
      if(recover>0&&y<490)return;
      if(--lives<=0){finish('over',score);return}
      const p=islands[checkpoint];x=p.x+46;y=p.y-22;vx=0;vy=0;cam=Math.max(0,x-235);
      grace=.13;recover=1.35;queued=0;
    }
    function step(dt){
      recover=Math.max(0,recover-dt);
      const buttons=[...held.values()],dir=Number(buttons.includes('right'))-Number(buttons.includes('left'));
      if(dir)face=dir;
      vx+=(dir*322-vx)*Math.min(1,dt*15);
      if(queued>0&&grace>0){vy=-595;grace=queued=0;burst(x,y+20,'#ffe890')}
      grace=Math.max(0,grace-dt);queued-=dt;
      const feet=y+22;
      vy+=1360*dt;y+=vy*dt;x=clamp(x+vx*dt,20,goal+25);
      for(const [index,p] of islands.entries()){
        if(x<p.x-12||x>p.x+p.w+12||feet>p.y+.1||y+22<p.y||vy<0)continue;
        vy=0;y=p.y-22;grace=.10;
        if(index%4===0)checkpoint=Math.max(index,checkpoint);
      }
      if(y>510){hurt();return}
      for(const coin of coins)if(!coin.got&&Math.hypot(x-coin.x,y-coin.y)<40){
        coin.got=true;score++;burst(coin.x,coin.y,'#ffef79');
      }
      for(const b of bugs){
        if(b.removed)continue;
        const p=islands[b.at];b.x+=b.speed*dt;
        if(b.x<p.x+26||b.x>p.x+p.w-26)b.speed*=-1;
        if(Math.abs(b.x-x)<33&&Math.abs(b.y-y)<36&&recover<=0){
          if(vy>0&&feet<b.y+2){b.removed=true;vy=-425;burst(b.x,b.y,'#ff9172')}
          else{hurt();return}
        }
      }
      for(const s of sparks){s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=420*dt;s.age+=dt}
      while(sparks.length&&sparks[0].age>.56)sparks.shift();
      cam+=(clamp(x-240,0,goal-610)-cam)*Math.min(1,dt*10);
      if(x>=goal-8&&y+22>=islands.at(-1).y-45)finish('won',score);
    }
    function draw(){
      const sky=c.createLinearGradient(0,0,0,460);
      sky.addColorStop(0,'#efb58e');sky.addColorStop(.55,'#ffddb0');sky.addColorStop(1,'#ffdda0');
      c.fillStyle=sky;c.fillRect(0,0,800,460);
      disk(c,621,127,61,'#fff5c3');
      for(let j=0;j<6;j++){
        const X=((j*240-cam*.13+clock*4)%1420+1420)%1420-135,Y=60+(j%4)*26;
        ellipse(c,X,Y,54,8,'#ffefd2');ellipse(c,X+16,Y-8,20,13,'#ffefd2');
      }
      for(let j=0;j<3;j++){
        c.fillStyle=['#eaa17d','#c67663','#875558'][j];
        c.beginPath();c.moveTo(0,460);
        const offset=cam*(.15+.14*j);
        for(let i=Math.floor(offset/69)-2;i<=(offset+800)/69+1;i++)c.lineTo(i*69-offset,225+j*57-Math.sin(i*2.1+j)*45-Math.cos(i*.91+j)*43);
        c.lineTo(800,460);c.fill();
      }
      c.save();c.translate(-cam,0);
      islands.forEach((p,i)=>{
        if(p.x+p.w<cam||p.x>cam+800)return;
        round(c,p.x+3,p.y,p.w-6,482-p.y,14,'#233d46');
        round(c,p.x,p.y,p.w,19,6,'#568269');
        round(c,p.x,p.y,p.w,6,3,'#a1c67e');
        for(let j=8;j<p.w-15;j+=22)round(c,p.x+j,p.y+24,j%4?14:8,16+j%29,5,'#2b5154');
        if(i&&i%4===0){
          round(c,p.x+24,p.y-70,4,70,2,'#443835');
          round(c,p.x+28,p.y-70,31,20,3,i<=checkpoint?'#76ead0':'#fff2ce');
        }
      });
      round(c,goal-9,155,18,147,7,'#f9edd9');round(c,goal-22,157,44,25,6,'#18464c');
      disk(c,goal,135,22,'#fff8ba');disk(c,goal,135,13,'#60e8cc');
      for(const a of coins)if(!a.got&&a.x>=cam-20&&a.x<cam+820){
        const cy=a.y+Math.sin(clock*4+a.x)*3,rx=7+5*Math.cos(clock*5+a.x);
        ellipse(c,a.x,cy,rx+2,14,'#c0711d');ellipse(c,a.x,cy-1,rx+1,13,'#fff395');
        ellipse(c,a.x,cy-1,rx*.66,10,'#f6b33c');
      }
      for(const b of bugs)if(!b.removed&&b.x>cam-50&&b.x<cam+850){
        disk(c,b.x-10,b.y+11,6,'#183440');disk(c,b.x+10,b.y+11,6,'#183440');
        round(c,b.x-19,b.y-17,38,29,13,'#d04a39');
        round(c,b.x-14,b.y-11,28,16,8,'#442b3b');
        for(const e of [-6,6])disk(c,b.x+e+Math.sign(b.speed)*3,b.y-3,3.5,'#ffbd5d');
      }
      for(const s of sparks)disk(c,s.x,s.y,Math.max(.1,5-8*s.age),s.color);
      c.save();c.translate(x,y);c.scale(face,1);c.rotate(clamp(vy/3400,-.22,.2));
      if(recover>0)c.globalAlpha=.55+.4*Math.cos(30*clock);
      disk(c,-12,16,6,'#213442');disk(c,12,16,6,'#213442');
      round(c,-20,-17,40,34,12,'#faf6e8');round(c,-14,-11,33,19,9,'#143d48');
      round(c,-6,-6,4,9,2,'#74ffde');round(c,7,-6,4,9,2,'#74ffde');
      round(c,-9,-26,18,11,5,'#efe3d1');disk(c,3,-21,4,'#17313c');
      round(c,-18,10,36,3,2,'#38c8ad');
      c.restore();c.restore();
      round(c,18,18,764,6,3,'#704d473f');round(c,18,18,764*x/goal,6,3,'#fff3c1');
    }
    return {started:()=>started,release:()=>{held.clear();queued=0},frame(dt){
      clock+=dt;
      const steps=Math.max(1,Math.ceil(dt*120));
      if(started)for(let i=0;i<steps&&active();i++)step(dt/steps);
      draw();stats(tr('coins')+'  '+score+' / '+coins.length,tr('life')+'  '+Math.max(lives,0));
    },key(code,down,repeat){
      const action=code==='Space'||arrows[code]==='up'?'leap':arrows[code];
      if(!['left','right','leap'].includes(action))return false;
      if(!down)lift(code);else if(!repeat)press(code,action);
      return true;
    }};
  }

  function sand({ctx:c,canvas,controls,on,position,stats,pay,active}){
    const w=200,h=115,N=w*h,temp=document.createElement('canvas');
    temp.width=w;temp.height=h;
    const tc=temp.getContext('2d'),img=tc.createImageData(w,h),data=img.data;
    const names=['eraser','grain','water','rock','wood','flame','dust'];
    const colors=['#182838','#efb755','#49a8e8','#93a6b6','#ab7548','#fa6630','#70bc67','#f2a6bd','#d7e3ea'];
    const rgb=colors.map(color=>[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)));
    const field=new Uint8Array(N),shade=new Uint8Array(N),updated=new Uint8Array(N),life=new Uint8Array(N);
    const used=new Set();
    let brush=1,radius=4,last=null,elapsed=0,acc=0,started=false,claimed=false;
    controls.innerHTML=`<div class="sg-materials">${[1,2,3,4,5,6,0].map((i)=>`<button type="button" data-mat="${i}" aria-pressed="${i===brush}" style="--paint:${colors[i]}"><i></i>${tr(names[i])}</button>`).join('')}</div>
      <div class="sg-brush"><label>${tr('brush')}<input type="range" min="1" max="11" value="4"></label>${button('clear',icon('trash-2')+tr('clear'))}</div>`;
    on(controls,'click',e=>{
      const key=e.target.closest('[data-mat]');if(!key)return;
      brush=Number(key.dataset.mat);
      for(const b of controls.querySelectorAll('[data-mat]'))b.setAttribute('aria-pressed',String(key===b));
    });
    const range=controls.querySelector('input');
    const resize=()=>{radius=Number(range.value);range.style.setProperty('--progress',(radius-1)*10+'%')};
    on(range,'input',resize);resize();
    function put(i,type){
      field[i]=type;
      life[i]=type===5?12+Math.floor(Math.random()*36):type===8?23:0;
      shade[i]=Math.random()*31;
      updated[i]=1;
    }
    function paint(x,y,r,type){
      for(let a=Math.max(0,y-r);a<=Math.min(h-1,y+r);a++)for(let b=Math.max(0,x-r);b<=Math.min(w-1,x+r);b++){
        if((a-y)**2+(b-x)**2>r*r)continue;
        const i=a*w+b;
        if(!type||!field[i]||type===3||type===4||(type===5&&field[i]===4))put(i,type);
      }
    }
    for(let x=0;x<w;x++){
      const base=100+Math.sin(x/17)*4-Math.max(0,18-Math.abs(x-47)*.64);
      for(let y=h-1;y>base;y--)put(y*w+x,1);
      if(x<87)for(let y=99;y>base;y--)if(base<94&&y>base+5)put(y*w+x,3);
    }
    for(let i=0;i<40;i++)paint(135+i,89+Math.floor(i*.35),2,3);
    function drag(e){
      if(!active()||!canvas.hasPointerCapture(e.pointerId))return;
      const [x,y]=position(e).map(n=>Math.floor(n/4));
      if(brush)used.add(brush);
      started=true;
      if(!last)last=[x,y];
      const steps=Math.max(1,Math.hypot(last[0]-x,last[1]-y));
      for(let i=0;i<=steps;i+=1)paint(Math.round(x+(last[0]-x)*i/steps),Math.round(y+(last[1]-y)*i/steps),radius,brush);
      last=[x,y];
    }
    on(canvas,'pointerdown',e=>{canvas.setPointerCapture(e.pointerId);last=null;drag(e)});
    on(canvas,'pointermove',drag);
    on(canvas,'lostpointercapture',()=>last=null);
    function shift(i,j){
      const a=field[i],b=field[j];
      if(b&&!(a===1&&b===2))return false;
      field[j]=a;field[i]=b;shade[j]=shade[i];life[j]=life[i];updated[j]=1;return true;
    }
    function step(){
      updated.fill(0);
      for(let y=h-1;y>=0;y--){
        const reverse=Math.random()<.5;
        for(let a=0;a<w;a++){
          const x=reverse?w-a-1:a,i=y*w+x,type=field[i];
          if(!type||type===3||type===4||type===7||updated[i])continue;
          const side=Math.random()<.5?-1:1;
          if(type===5||type===8){
            if(!y||!life[i]--){put(i,0);continue}
            if(type===5){
              for(const d of [w,-w,1,-1]){
                const j=i+d;
                if((d===1&&x===w-1)||(d===-1&&x===0))continue;
                if([4,6,7].includes(field[j])&&Math.random()<.35)put(j,5);
                if(field[j]===2){put(i,8);put(j,8);break}
              }
            }
            if(x+side>=0&&x+side<w&&Math.random()<.48&&shift(i,i-w+side))continue;
            shift(i,i-w);continue;
          }
          if(type===6){
            if(y&&field[i-w]===2&&Math.random()<.12){
              put(i-w,Math.random()<.14?7:6);
              if(x>0&&x<w-1&&Math.random()<.3)put(i-w+side,7);
              continue;
            }
            if(field[i+w]||y===h-1)continue;
          }
          if(y<h-1){
            if(shift(i,i+w))continue;
            if(x+side>=0&&x+side<w&&shift(i,i+w+side))continue;
            if(x-side>=0&&x-side<w&&shift(i,i+w-side))continue;
          }
          if(type===2){
            if(x+side>=0&&x+side<w&&shift(i,i+side))continue;
            if(x-side>=0&&x-side<w)shift(i,i-side);
          }
        }
      }
    }
    function render(){
      for(let i=0;i<N;i++){
        const type=field[i],tint=type===2?shade[i]*.23:type===0?Math.floor(i/w)*.12:shade[i]-15;
        const [r,g,b]=rgb[type],j=i*4;
        data[j]=r+tint;data[j+1]=g+tint+(type===5?life[i]*3:0);data[j+2]=b+tint;data[j+3]=255;
      }
      tc.putImageData(img,0,0);
      c.imageSmoothingEnabled=false;c.drawImage(temp,0,0,800,460);
      if(last){
        c.strokeStyle='#fff';c.lineWidth=1.8;c.beginPath();c.arc(last[0]*4,last[1]*4,radius*4,0,Math.PI*2);c.stroke();
      }
    }
    return {started:()=>started,release:()=>last=null,click:k=>{if(k==='clear')field.fill(0)},frame(dt){
      if(started)elapsed+=dt;
      acc+=dt;
      if(!dt||acc>=1/38){
        while(acc>=1/38){step();acc-=1/38}
        render();
      }
      stats(tr('materials')+'  '+used.size+' / 6',Math.floor(elapsed)+' '+tr('sec'));
      if(used.size>=5&&elapsed>=20&&!claimed){claimed=true;pay(5)}
    }};
  }

  // Russian draughts: compulsory captures, backward jumps by men, flying kings,
  // immediate promotion even during a combination. Search always extends a forced sequence.
  function checkers({ctx:c,canvas,controls,on,position,stats,finish,active}){
    const board=Array.from({length:64},(_,i)=>((i%8+(i>>3))%2)?(i<24?-1:i>=40?1:0):0);
    const size=75,empty=0,dirs=[[-1,-1],[1,-1],[-1,1],[1,1]],col=i=>i%8,row=i=>i>>3;
    const target=(x,y)=>x>=0&&x<8&&y>=0&&y<8?y*8+x:-1;
    const mid=i=>[size*(col(i)+.5),size*(row(i)+.5)];
    function legal(b,side,force=-1){
      const eat=[],step=[];
      for(let i=0;i<64;i++){
        if(force!==-1&&force!==i||b[i]*side<=0||Math.abs(b[i])>2)continue;
        const king=Math.abs(b[i])===2;
        for(const [dx,dy] of dirs){
          let victim=-1;
          for(let d=1;d<8;d++){
            const j=target(col(i)+dx*d,row(i)+dy*d);
            if(j===-1)break;
            if(b[j]!==empty){
              if(Math.abs(b[j])>2||b[j]*side>0||victim!==-1)break;
              victim=j;
              continue;
            }
            if(victim!==-1)eat.push({from:i,to:j,take:victim});
            else if(force===-1&&(king||dy===-side))step.push({from:i,to:j,take:-1});
            if(!king)break;
          }
        }
      }
      return eat.length?eat:step;
    }
    function apply(b,m){
      const value=b[m.from],side=Math.sign(value);
      b[m.to]=(row(m.to)===(side>0?0:7))?side*2:value;
      b[m.from]=0;
      if(m.take!==-1){
        b[m.take]=side*3;
        if(legal(b,side,m.to).length)return m.to;
        for(let i=0;i<64;i++)if(Math.abs(b[i])===3)b[i]=0;
      }
      return -1;
    }
    function evaluate(b){
      return b.reduce((s,v,i)=>s+(Math.abs(v)===3?0:-Math.sign(v)*(Math.abs(v)===2?293:100+(v<0?row(i):7-row(i))*5+(col(i)>1&&col(i)<6?4:0))),0);
    }
    function search(b,side,force,depth,alpha,beta){
      const moves=legal(b,side,force);
      if(!moves.length)return side*(10000+depth);
      if(depth<=0&&force===-1)return evaluate(b);
      let value=side<0?-Infinity:Infinity;
      for(const m of moves){
        const next=b.slice(),seq=apply(next,m);
        const score=search(next,seq<0?-side:side,seq,depth-Number(seq<0),alpha,beta);
        if(side<0){value=Math.max(value,score);alpha=Math.max(alpha,value)}
        else{value=Math.min(value,score);beta=Math.min(beta,value)}
        if(alpha>=beta)break;
      }
      return value;
    }
    function choose(){
      let best=-Infinity,pick;
      for(const m of options){
        const next=board.slice(),seq=apply(next,m);
        const score=search(next,seq<0?1:-1,seq,3,-Infinity,Infinity)+Math.random()*3;
        if(score>best){best=score;pick=m}
      }
      return pick;
    }
    let turn=1,select=-1,forced=-1,options=legal(board,1),move=null,delay=0,seen=new Map(),started=false;
    let cursor=40,keyboard=false,dirty=true,last=null,counter=0;
    const count=side=>board.filter(v=>Math.abs(v)<=2&&v*side>0).length;
    function update(){
      const info=turn<0?'robotMove':forced>=0?'again':options[0]?.take>=0?'capture':'yourMove';
      stats(tr(info),tr('light')+' '+count(1)+' · '+count(-1)+' '+tr('dark'));
      canvas.setAttribute('aria-label',tr(info)+' • '+String.fromCharCode(97+col(cursor))+(8-row(cursor)));
    }
    function makeMove(m){
      started=true;dirty=true;move={...m,elapsed:0,span:reduce.matches ? .01 : .20};
    }
    function endMove(){
      const prev=board[move.from];
      forced=apply(board,move);select=forced;
      if(forced<0)turn*=-1;
      counter=move.take>=0||Math.abs(prev)===1?0:counter+1;
      last=move;move=null;delay=.55;
      options=legal(board,turn,forced);dirty=true;
      if(!options.length){
        finish(turn<0?'won':'lost',turn<0?12:0);
        stats(tr(turn<0?'won':'lost'));return;
      }
      const state=board.join('')+':'+turn;
      if(forced<0){
        seen.set(state,(seen.get(state)||0)+1);
        if(seen.get(state)>=3||counter>=60){finish('draw',0);stats(tr('draw'));return}
      }
      update();
    }
    function selectSquare(i){
      if(turn<0||move||!active()||i===-1)return;
      const m=options.find(m=>m.from===select&&m.to===i);
      if(m){makeMove(m);return}
      if(forced<0)select=options.some(m=>m.from===i)?i:-1;
      dirty=true;update();
    }
    on(canvas,'click',e=>{keyboard=false;const [x,y]=position(e);selectSquare(target(Math.floor(x/size),Math.floor(y/size)))});
    function piece(x,y,v){
      const white=v>0;
      if(Math.abs(v)===3)c.globalAlpha=.20;
      disk(c,x,y+3,29,'#14393440');disk(c,x,y+2,28,white?'#c1925c':'#14222d');
      disk(c,x,y-3,28,white?'#ffefd4':'#384a54');disk(c,x,y-3,22,white?'#edc897':'#182d36');
      disk(c,x,y-2,20,white?'#f8e4c5':'#30404c');
      if(Math.abs(v)===2){
        c.fillStyle=white?'#bd722c':'#ffcb63';
        c.beginPath();c.moveTo(x-10,y+8);c.lineTo(x-14,y-11);c.lineTo(x-6,y-5);c.lineTo(x,y-15);c.lineTo(x+6,y-5);c.lineTo(x+14,y-11);c.lineTo(x+10,y+8);c.fill();
      }
      c.globalAlpha=1;
    }
    function draw(){
      for(let i=0;i<64;i++){
        const [x,y]=mid(i),dark=(col(i)+row(i))%2;
        c.fillStyle=select===i?'#eba55e':last&&(i===last.to||i===last.from)?'#87ab8d':dark?'#4a796f':'#ecdcbb';
        c.fillRect(x-size/2,y-size/2,size,size);
        if(turn>0&&!move){
          if(options.some(m=>m.from===select&&m.to===i)){disk(c,x,y,15,'#f1f7a7');disk(c,x,y,9,'#738345')}
          if(select<0&&options.some(m=>m.from===i))disk(c,x,y,33,'#c5ea8f');
        }
        if(board[i]&&move?.from!==i)piece(x,y,board[i]);
        if(keyboard&&cursor===i){c.strokeStyle='#e95427';c.lineWidth=5;c.strokeRect(x-35,y-35,70,70)}
      }
      if(move){
        const [x,y]=mid(move.from),[u,v]=mid(move.to),f=move.elapsed/move.span;
        piece(x+(u-x)*f,y+(v-y)*f-11*Math.sin(Math.PI*f),board[move.from]);
      }
    }
    update();
    return {started:()=>started,key(code,down,repeat){
      if(!down)return false;
      keyboard=true;dirty=true;
      if(code==='Space'||code==='Enter'){if(!repeat)selectSquare(cursor);return true}
      if(!arrows[code])return false;
      const vec={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]}[arrows[code]];
      const i=target(col(cursor)+vec[0],row(cursor)+vec[1]);
      if(i>=0)cursor=i;
      update();return true;
    },frame(dt){
      if(move){move.elapsed+=dt;dirty=true;if(move.elapsed>=move.span)endMove()}
      else if(turn<0&&(delay-=dt)<=0)makeMove(choose());
      if(dirty){draw();dirty=false}
    }};
  }
  return {menu};
})();

