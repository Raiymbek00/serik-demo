
'use strict';
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t, PI=Math.PI, TAU=2*PI, rnd=Math.random;
const ico=name=>'<svg aria-hidden="true" class="icon"><use href="#i-'+name+'"/></svg>';
for(let i of all('[data-i]'))i.innerHTML=ico(i.dataset.i);
document.title='NITRO RUSH · SERIK';
$('.pane.exit').replaceChildren($('.pane.exit i'),' SERIK');
const V=['#ffcd15','#06daff','#ff3464','#dbfcff','#9758ff','#7cfa42','#ff6529','#465684'];
const models=[{name:'KAIRO GT',speed:251,acc:16,handling:10.6},{name:'VIPER X',speed:269,acc:13,handling:9.6},{name:'RIFT RS',speed:239,acc:19,handling:12.4}];

const modes=[
  [tr('sprint'),tr('sprintInfo'),'race'],
  [tr('timed'),tr('timedInfo'),'clock'],
  [tr('endless'),tr('endlessInfo'),'inf']
];
const wallet=JSON.parse(document.body.dataset.wallet);
try{Object.assign(wallet,JSON.parse(sessionStorage.getItem('serik.demo.wallet')))}catch{}
const storageKey='erzhan.race.v1.'+document.body.dataset.user;
const save={mode:0,model:0,paint:0,time:0,sfx:true,music:true,record:wallet.best};
try{
 const saved=JSON.parse(localStorage.getItem(storageKey)||'{}');
 for(const [key,item] of Object.entries({mode:modes,model:models,paint:V})){
   if(Number.isInteger(saved[key])&&item[saved[key]])save[key]=saved[key]
 }
 for(const key of ['sfx','music'])if(typeof saved[key]==='boolean')save[key]=saved[key];
 if(Number.isFinite(saved.time)&&saved.time>0)save.time=saved.time
}catch{}
function store(){
 const {mode,model,paint,time,sfx,music}=save;
 try{localStorage.setItem(storageKey,JSON.stringify({mode,model,paint,time,sfx,music}))}catch{}
}
for(const el of all('[data-tr]'))el.textContent=tr(el.dataset.tr);
for(const el of all('[data-label]')){
 el.title=tr(el.dataset.label);
 el.setAttribute('aria-label',el.title);
}
