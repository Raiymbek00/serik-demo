'use strict';
const assistant={
 close(){},
 open(){dialog('voicePanel','<p>'+({kk:'Демо нұсқасы. Дауыстық көмекші тек ноутбукте жұмыс істейді.',ru:'Демоверсия. Голосовой помощник доступен в локальном приложении на ноутбуке.',en:'Demo mode. Voice is available in the local laptop app.'})[lang]+'</p>')},
 preview(){assistant.open()}
};
const serikDemo=(()=>{
 const state={"name": "Demo", "phoneStatus": "off", "profile": {"custom": "", "intensity": 100, "iris": "", "lamp": "", "mode": "flow", "shell": "#ffffff", "speaker": 0}, "reminders": [{"active": 1, "id": 1, "kind": "water", "time": "09:00", "title": ""}, {"active": 1, "id": 2, "kind": "walk", "time": "18:30", "title": ""}, {"active": 1, "id": 3, "kind": "rest", "time": "22:00", "title": ""}], "robot": {"battery": 86, "brightness": 85, "direction": "stop", "expression": "", "light": "classic", "mode": "demo", "mood": "happy", "move": "", "moveId": 0, "powered": true, "project": "off", "remainingMs": 0, "speed": 50}, "wallet": {"balance": 0, "best": [0, 0, 0], "earned": 0, "missions": [{"claimed": false, "goal": 1, "id": "race", "progress": 0, "reward": 15}, {"claimed": false, "goal": 5000, "id": "distance", "progress": 0, "reward": 25}, {"claimed": false, "goal": 2, "id": "variety", "progress": 0, "reward": 40}], "owned": [], "plays": 0, "prices": {"aurora": 140, "bolt": 60, "bounce": 35, "crystal": 220, "equalizer": 180, "fire": 110, "flower": 150, "glide": 120, "kitty": 45, "mint": 30, "music": 80, "nova": 135, "ocean": 80, "orbit": 160, "pixel": 70, "rainbow": 200, "rocket": 210, "sakura": 100, "samba": 90, "spiral": 95, "star": 25, "sunset": 55, "wink": 40, "zigzag": 65}, "scenes": []}},t={"best": 0, "days": ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28", "2026-12-29"], "entries": [], "habits": [], "prize": 20, "rounds": 5, "today": "2026-12-29", "won": false},r=state.robot,w=state.wallet;
 w.balance=500;
 try{Object.assign(w,JSON.parse(sessionStorage.getItem('serik.demo.wallet')))}catch{}
 const date=i=>{const d=new Date();d.setDate(d.getDate()+i);return new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)};
 t.today=date(0);t.days=Array.from({length:7},(_,i)=>date(i-6));
 let end=0,pattern='',seq=100;
 function award(n){w.earned+=n;w.balance+=n;return n}
 function request(path,d={}){
  const {action:a,value:v,id}=d;
  switch(path.split('?')[0]){
   case 'state':
    r.remainingMs=Math.max(0,end-Date.now());
    if(!r.remainingMs)r.move='';
    return state;
   case 'command':
    if(a==='scene')Object.assign(r,v);
    else if(['direction','powered','speed','move','light','mood','brightness','project'].includes(a))r[a]=v;
    if(a==='move'||a==='scene'){r.moveId++;end=Date.now()+4000;r.remainingMs=4000}
    if(!r.powered){r.direction='stop';r.project='off';r.move='';end=0}
    return r;
   case 'profile':state.name=d.name;state.profile=d.profile;return state;
   case 'reminders':{
    const row=state.reminders.find(x=>x.id===id);
    if(d.remove)state.reminders=state.reminders.filter(x=>x.id!==id);
    else if(row)row.active=!row.active;
    else if(/^([01]\d|2[0-3]):[0-5]\d$/.test(d.time))state.reminders.push({kind:'custom',...d,active:true,id:seq++});
    state.reminders.sort((x,y)=>x.time.localeCompare(y.time));return state;
   }
   case 'studio/save':w.scenes.push({...d,id:Date.now()});return w;
   case 'studio/delete':w.scenes=w.scenes.filter(x=>x.id!==id);return w;
   case 'bonus':{const m=w.missions.find(x=>x.id===id);if(m&&!m.claimed&&m.progress>=m.goal){m.claimed=true;award(m.reward)}return w}
   case 'shop/buy':if(!w.owned.includes(d.mood)&&w.balance>=w.prices[d.mood]){w.balance-=w.prices[d.mood];w.owned.push(d.mood)}return w;
   case 'mini/start':return {ticket:seq++};
   case 'mini/finish':return {reward:award(d.score>0?5:0)};
   case 'journal':return {entries:t.entries,more:false};
   case 'together':
    if(a==='feeling')t.entries=[{day:t.today,feeling:v,note:d.note??t.entries[0]?.note??''}];
    if(a==='forget')t.entries=[];
    if(a==='add')t.habits.push({title:d.title,days:[],id:seq++});
    if(a==='delete')t.habits=t.habits.filter(h=>h.id!==id);
    if(a==='mark')t.habits.find(h=>h.id===id).days=d.done?[t.today]:[];
    return t;
   case 'pattern':{
    if(a==='start')pattern='';
    const correct=d.answer===pattern,completed=pattern.length-2-(correct?0:1);
    if(a==='answer'&&(!correct||completed===t.rounds)){
     const reward=completed===t.rounds&&!t.won?award(t.prize):0;
     t.won||=!!reward;t.best=Math.max(t.best,completed);
     return {finished:true,completed,together:t,wallet:w,reward};
    }
    do{pattern+=Math.floor(Math.random()*4)}while(pattern.length<3);
    return {pattern,round:pattern.length-2,token:seq++};
   }
   default:throw Error('Demo');
  }
 }
 return (path,data)=>{
  const result=request(path,data);
  if(data)try{sessionStorage.setItem('serik.demo.wallet',JSON.stringify(w))}catch{}
  return structuredClone(result);
 };
})();
