const radio=(()=>{
 let ac,master,fx,music,engine,filter,growl,rush,buffer,voices=[],pulse=0,next=0;
 function gain(value,out){const n=ac.createGain();n.gain.value=value;n.connect(out);return n}
 function filterAt(type,hz,out,q=.7){const n=ac.createBiquadFilter();n.type=type;n.frequency.value=hz;n.Q.value=q;n.connect(out);return n}
 function voice(type,freq,out){
   let n;
   if(type==='noise'){n=ac.createBufferSource();n.buffer=buffer;n.loop=true}
   else{n=ac.createOscillator();n.type=type;n.frequency.value=freq}
   n.connect(out);return n
 }
 function sound(type,f,d,v,dest,t,slide,cut,attack=.004){
   if(!ac)return;
   t=t||ac.currentTime;
   let e=gain(.0001,dest),n=voice(type,f,cut?filterAt(type==='noise'?'highpass':'lowpass',cut,e):e);
   e.gain.setValueAtTime(.0001,t);e.gain.linearRampToValueAtTime(v,t+attack);
   e.gain.exponentialRampToValueAtTime(.0001,t+d);
   if(slide)n.frequency.exponentialRampToValueAtTime(slide,t+d);
   n.start(t);n.stop(t+d+.02);return n
 }
 function init(){
  if(ac){if(ac.state==='suspended')ac.resume();return}
  try{ac=new (window.AudioContext||window.webkitAudioContext)()}catch{return}
  buffer=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);
  const a=buffer.getChannelData(0);
  for(let i=0;i<a.length;i++)a[i]=rnd()*2-1;
  master=ac.createDynamicsCompressor();master.connect(ac.destination);
  music=gain(0,master);fx=gain(0,master);engine=gain(0,fx);
  filter=filterAt('lowpass',600,engine,1.9);
  for(const [k,v] of [['sawtooth',1],['sawtooth',1.012],['triangle',.5],['square',2]]){
    let o=voice(k,50,gain(k==='square'?.12:.38,filter));o.start();voices.push([o,v])
  }
  growl=gain(0,fx);rush=voice('noise',0,filterAt('bandpass',900,growl,.55));rush.start();
  next=ac.currentTime+.05;sync();setInterval(seq,40);
 }
 function sync(){
  if(!ac)return;
  const t=ac.currentTime;
  music.gain.setTargetAtTime(!document.hidden&&save.music?(phase==='run'?.36:.23):0,t,.06);
  fx.gain.setTargetAtTime(!document.hidden&&save.sfx?.55:0,t,.02)
 }
 function seq(){
   if(!save.music||document.hidden||ac.state!=='running')return;
   const len=60/140/4;
   if(next<ac.currentTime)next=ac.currentTime+.02;
   while(next<ac.currentTime+.15){
    const t=next,j=pulse%16,bar=Math.floor(pulse/16)%16,
     root=[40,40,36,36,43,43,38,38][bar%8],hz=n=>440*2**((n-69)/12);
    if(j%4===0){
      sound('sine',163,.31,.83,music,t,42);
      sound('noise',0,.047,.09,music,t,0,5200)
    }
    if(j%8===4 || (bar%4===3&&j===15)){
      sound('noise',0,.26,.35,music,t,0,900);
      sound('triangle',190,.15,.29,music,t,86);
      sound('noise',0,.22,.11,music,t+.035,0,1600);
    }
    if(j%2===0||bar%4===3)sound('noise',0,j%4===2?.14:.07,j%4===2?.13:.05,music,t,0,7600);
    const b=hz(root-12+(j===7||j===10||j===14?12:0));
    if(j!==4&&j!==12){
      sound('sawtooth',b,.24,j%2?.31:.24,music,t,0,440);
      sound('sine',b,.22,.35,music,t);
    }
    if(j===0||j===8)for(let d of [0,7,root===40?15:16,26]){
       for(let c of [1,1.005])sound('sawtooth',hz(root+d)*c,1.15,.052,music,t,0,1020,.16)
    }
    if(j%2===0 || (bar>=8&&j===15)){
     const idx=(bar%4)*8+(j>>1),n=[76,71,79,71,78,71,74,71,76,71,83,71,79,74,78,71,76,72,79,72,81,72,79,72,78,74,81,74,83,81,78,74][idx];
     sound('square',hz(n),.34,bar<4?.043:.067,music,t,0,1700);
     sound('triangle',hz(n),.46,.11,music,t+.32);
     if(bar>=8 && j%4===0)sound('sawtooth',hz(n-12),.7,.13,music,t,0,1400,.04)
    }
    next+=len;pulse++
   }
 }
 function sfx(k){
  if(!ac)return;
  const tone=(f,d=.2,v=.3,t=0,type='sine',slide)=>sound(type,f,d,v,fx,ac.currentTime+t,slide);
  switch(k){
   case 'click':tone(470,.1,.2,0,'triangle',920);break;
   case 'hit':tone(141,.57,.9,0,'sine',28);sound('noise',0,.66,.65,fx);tone(90,.31,.45,0,'triangle',31);break;
   case 'tick':tone(493,.23,.3);break;
   case 'go':tone(986,.53,.42);break;
   case 'pick':tone(783,.18,.3);tone(1175,.25,.25,.065);tone(1568,.29,.2,.13);break;
   case 'pass':sound('noise',0,.46,.16,fx,0,0,1000,.045);tone(463,.23,.12,0,'sine',930);break;
   case 'boost':sound('noise',0,.86,.24,fx,0,0,400,.09);tone(65,.65,.5,0,'sine',290);break;
   case 'end':for(let [i,f] of [392,494,587,784,988,1175].entries())tone(f,.8,.32,i*.085,'triangle');break;
  }
 }
 function motor(){
   if(!ac)return;
   const t=ac.currentTime,run=phase==='run',v=run?g.speed*3.6:0;
   const rpm=v<58?34+v*1.67:v<108?80+(v-58)*1.15:v<164?87+(v-108):v<222?97+(v-164)*.88:115+(v-222)*.53;
   engine.gain.setTargetAtTime(run?.095+.045*(g.boost?1:0):0,t,.055);
   growl.gain.setTargetAtTime(run?(g.boost?.13:.035)*v/220:0,t,.1);
   filter.frequency.setTargetAtTime(350+v*2.2,t,.1);
   for(let [o,r] of voices)o.frequency.setTargetAtTime(r*rpm,t,.067);
 }
 return{init,sync,motor,sfx,active:()=>!!ac&&save.music}
})();

