let phase='title',g=null,keys=new Set(),fingers=new Map(),selPaint=0,selModel=0;
const held=key=>keys.has(key)||Array.from(fingers.values()).includes(key);
const dist=n=>decimal(n/1000,2)+' '+tr('km');
const format=n=>Math.floor(n).toLocaleString(lang==='kk'?'ru-RU':lang);
function clock(n){const h=Math.floor(n*100);return Math.floor(h/6000)+':'+String(Math.floor(h/100)%60).padStart(2,'0')+'.'+String(h%100).padStart(2,'0')}
function initRace(run){
 let mode=save.mode;
 g={run,z:0,x:lane(1),cam:lane(1),type:save.model,mode,cars:[],items:[],sparks:[],t:0,pre:2.45,
   length:[4800,6000,Infinity][mode],next:1500,left:26.5,speed:0,steer:0,yaw:0,shake:0,safe:0,alert:0,
   zoom:0,place:6,bonus:0,points:0,combo:0,comboTime:0,passed:0,health:3,nitro:.84,boost:false,brake:false,
   spawn:137,pick:109,trafficID:0,gate:0,prevLane:3,over:false,pace:0};
 if(mode===0){
   [2,0,3,1,2].forEach((v,i)=>{
    let x=lane(v);
    g.cars.push({rival:true,x,target:x,z:[2,13,16,28,31][i],speed:0,type:[1,2,0,1,0][i],id:i,color:V[[2,5,1,3,4][i]],max:58.4+i*2.18,choose:2+i*.43,yaw:0})
   });
 }
 spawn();
 $('#progress').innerHTML='<s></s>'+(mode===0?'<b></b>'.repeat(5):'');
 $('#alert').textContent='';$('#count').textContent='';
 phase='count';clearKeys();showPlay();syncHud();drawGame();radio.sfx('tick');
}
function spawn(){
 while(g.spawn<g.z+375){
  const diff=clamp(g.z/4200),n=g.trafficID++,slow=24+rnd()*12;
  let index=(g.prevLane+1+Math.floor(rnd()*3))%4;
  g.prevLane=index;
  const extra=n>1&&rnd()<(g.mode===2?.26+.27*diff:.24);
  for(let j=0;j<(extra?2:1);j++){
   let row=j?(index+1+Math.floor(rnd()*3))%4:index;
   g.cars.push({x:lane(row),row,z:g.spawn+j*6,speed:slow,type:rnd()<.75?3:2,color:V[[7,3,6,4,2,1][Math.floor(rnd()*6)]],id:n%80})
  }
  g.spawn+=g.mode===2?72-27*diff+rnd()*37:78+rnd()*52
 }
 while(g.pick<g.z+340){
  const i=Math.floor(rnd()*4);
  for(let k=0;k<2;k++)g.items.push({x:lane(i),z:g.pick+14*k,charge:true});
  g.pick+=294+rnd()*130;
 }
}
function notify(msg,color='#ffe12b',s=1.15){
 $('#alert').textContent=msg;
 $('#alert').style.color=color;g.alert=s;
}
function ai(o,dt){
 const target=o.max+Math.sin(g.t*1.1+o.id)*1.9+(g.z-o.z>70?3:0);
 o.speed=Math.min(target,o.speed+dt*(13.6+o.id*.47));
 o.choose-=dt;
 if(o.choose<0){
  let best=-Infinity,bx=o.target;
  for(let i=0;i<4;i++){
    let x=lane(i),score=100-Math.abs(x-o.x)*2.6+15*rnd();
    if(Math.abs(x-o.x)>4)continue;
    for(let other of g.cars){
      if(o===other||Math.abs(other.x-x)>2.1)continue;
      let d=other.z-o.z;
      if(d>=-6&&d<55)score-=(other.rival?40:97)*(1-Math.max(d,0)/55);
    }
    if(Math.abs(g.z-o.z)<9&&Math.abs(g.x-x)<2.2)score-=100;
    if(score>best){best=score;bx=x}
  }
  o.target=bx;o.choose=.4+rnd()*.35;
 }
 const vx=clamp((o.target-o.x)*3.9,-6.2,6.2);o.x+=vx*dt;o.yaw=vx*.018;
 for(let car of g.cars)if(car!==o&&Math.abs(o.x-car.x)<1.7&&car.z-o.z>0&&car.z-o.z<7)
   o.speed=Math.min(o.speed,car.speed*.93)
}
function hit(a,wall=false){
 if(g.safe>0)return;
 g.speed*=wall?.78:.54;g.safe=wall?.7:1.48;g.shake=1;g.combo=0;
 if(!wall&&g.mode===2)g.health--;
 g.nitro=Math.max(0,g.nitro-.14);
 radio.sfx('hit');
 notify(caps(wall?'wall':g.mode===2?'life':'hit'),'#ff736a',.73);
 for(let i=0;i<24;i++)g.sparks.push({x:W*.5+a*H*.14,y:H*.72,u:(rnd()*.4+.12)*a,v:-rnd()*.85,age:0,c:rnd()>.4?'#ffca25':'#ff7631'});
}
function simulate(dt){
 if(phase==='count'){
   let prev=Math.ceil(g.pre);g.pre-=dt;
   if(g.pre<=0){phase='run';radio.sync();radio.sfx('go')}
   else if(prev!==Math.ceil(g.pre))radio.sfx('tick');
   return
 }
 if(phase!=='run')return;
 const spec=models[g.type],max=spec.speed/3.6;
 g.t+=dt;g.left-=dt;g.shake=Math.max(0,g.shake-dt*2.65);
 g.alert-=dt;g.safe-=dt;g.comboTime-=dt;
 if(g.comboTime<=0)g.combo=0;
 g.brake=held('brake');
 if(!held('nitro'))g.empty=false;
 const boost=held('nitro')&&!g.empty&&g.nitro>0&&!g.brake;
 if(boost&&!g.boost)radio.sfx('boost');
 g.boost=boost;
 if(boost){
  g.nitro=Math.max(0,g.nitro-dt*.323);
  if(!g.nitro)g.empty=true;
 }else g.nitro=Math.min(1,g.nitro+dt*.022);
 g.zoom=mix(g.zoom,+boost,1-Math.exp(-6*dt));
 if(g.brake)g.speed=Math.max(0,g.speed-31*dt);
 else if(boost)g.speed=Math.min(max+24,g.speed+(g.speed<max?32:24)*dt);
 else if(g.speed>max)g.speed=Math.max(max,g.speed-dt*10);
 else g.speed=Math.min(max,g.speed+dt*spec.acc*(1-.48*g.speed/max));
 const input=Number(held('right'))-Number(held('left'));
 g.steer=mix(g.steer,input,1-Math.exp(-dt*(input?11:16)));
 const d=g.speed*dt,curve=tangent(g.z+9)-tangent(g.z);
 g.z+=d;
 g.x+=dt*(g.steer*spec.handling*clamp(g.speed/15)-curve*g.speed*.48);
 if(Math.abs(g.x)>6.54){
   if(g.speed>21)hit(Math.sign(g.x),true);
   g.x=clamp(g.x,-6.48,6.48);
 }
 g.cam=mix(g.cam,g.x*.926,1-Math.exp(-dt*9));
 g.yaw=mix(g.yaw,.195*g.steer+curve*.53,1-Math.exp(-dt*11));
 for(let o of g.items)if(!o.taken&&o.z-g.z<3.55&&o.z>g.z-.6&&Math.abs(o.x-g.x)<1.37){
  o.taken=true;g.nitro=Math.min(1,g.nitro+.29);g.empty=false;g.bonus+=100;radio.sfx('pick');notify(caps('nitro')+' +100','#68fcff',.84);
 }
 for(let o of g.cars){
   if(o.rival)ai(o,dt);
   const prev=o.z-(g.z-d);
   o.z+=dt*o.speed;
   const rel=o.z-g.z,dx=Math.abs(o.x-g.x);
   if(!o.hit&&dx<1.76&&rel> -3.6&&rel<3.92&&g.safe<=0){
     if(rel>0||g.speed>o.speed){
       hit(o.x>g.x?1:-1);
       o.hit=true;
       if(o.rival)o.z=g.z+4.1;
     }
   }
   if(o.rival&&Math.abs(rel)>9)o.hit=false;
   if(!o.rival&&prev>=0&&rel<0&&!o.hit&&g.safe<=0){
     g.passed++;g.bonus+=50;
     if(dx<2.79){
      g.combo=Math.min(8,g.combo+1);g.comboTime=4;
      g.bonus+=250*g.combo;g.nitro=Math.min(1,g.nitro+.15);g.empty=false;g.left+=.75;
      radio.sfx('pass');
      notify(caps('near')+' +'+(g.mode===1?decimal(.75,2)+' '+caps('sec'):250*g.combo)+(g.combo>1?'  ×'+g.combo:''));
     }
   }
 }
 g.items=g.items.filter(o=>o.z>g.z-3&&!o.taken);
 g.cars=g.cars.filter(o=>o.rival||o.z>g.z-8);
 g.sparks=g.sparks.filter(b=>(b.age+=dt)<.52);
 spawn();
 g.place=1+g.cars.filter(o=>o.rival&&o.z>g.z).length;
 g.points=Math.floor(Math.min(g.z,g.length)*2)+g.bonus;
 if(g.mode===1&&g.z>=g.next&&g.next<g.length){
   g.next+=1500;g.left+=22;notify(caps('reached')+' +22 '+caps('sec'),'#57fff4',1.9);radio.sfx('go')
 }
 if(g.z>=g.length||g.health<=0||(g.mode===1&&g.left<=0))finish();
}
function hudText(selector,value){
 const node=$(selector),text=String(value);
 if(node.textContent!==text)node.textContent=text;
}
function syncHud(){
 const sprint=!g.mode,timed=g.mode===1;
 hudText('#count',phase==='count'?Math.ceil(g.pre):g.t<.72?caps('start'):'');
 if(g.alert<=0)hudText('#alert','');
 hudText('#km',Math.round(g.speed*3.6));
 hudText('#pct',Math.ceil(g.nitro*100)+'%');
 $('#boostbar').style.setProperty('--fill',g.nitro*100+'%');
 $('#tach').style.setProperty('--fill',Math.min(1,g.speed*3.6/models[g.type].speed)*100+'%');
 hudText('#value',sprint?g.place+' / 6':timed?decimal(Math.max(g.left,0))+' '+tr('sec'):format(g.points));
 $('#value').style.color=timed&&g.left<6?'#ff524c':'';
 hudText('#stat',sprint?caps('position'):timed?caps('remaining'):'♥ '.repeat(g.health)+'♡ '.repeat(3-g.health));
 hudText('#elapsed',clock(g.t));
 hudText('#remaining',timed?tr('stage')+' '+g.next/1500+' / 4':sprint?dist(Math.max(0,g.length-g.z)):dist(g.z));
 $('#progress s').style.width=(timed?(g.z%1500)/15:sprint?g.z/48:(g.z%1000)/10)+'%';
 if(sprint)all('#progress b').forEach((m,i)=>m.style.left=clamp(g.cars[i].z/g.length)*100+'%')
}
