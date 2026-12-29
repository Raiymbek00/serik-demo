'use strict';
// Short original motifs. Timing is in quarter-second beats on the four-second move clock.
const motifs={
  nod:[[0,72],[1,76],[3,79],[6,72],[7,76],[9,81],[12,79]],
  bounce:[[0,60],[2,84],[5,76],[7,81],[9,76],[10.5,79],[12,72],[13,76],[14,72]],
  zigzag:[[0,65],[2,72],[4,67],[6,74],[8,69],[10,76],[12,72],[14,77]],
  samba:[[0,60],[.5,72],[1.5,76],[2,79],[3.5,76],[4,67],[5,72],[5.5,74],[7,76],[8,65],[9.5,77],[10,81],[11,79],[12,67],[13.5,74],[14,72]],
  glide:[[0,62],[1.5,69],[3,74],[5,77],[7,74],[8,65],[9.5,72],[11,76],[12,72],[14,69]],
  orbit:[[0,60],[2,67],[3,72],[4,76],[5,79],[6,84],[8,81],[10,76],[11,72],[12,69],[14,67]],
  rocket:[[0,48],[1,55],[2,60],[3,64],[4,67],[5,72],[5.5,76],[6,79],[6.5,84],[7,88],[9,86],[10,84],[12,79],[14,72]]
};
const muteIcon='<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9h4l5-5v16l-5-5H3ZM16 10l5 5m0-5-5 5"/></svg>';
let synth,notesOn=false;
const voices=new Set();
function toneButton(){
  if(!window.AudioContext)return '';
  return btn('sound',notesOn?'soundOff':'soundOn',notesOn?icon('volume-2'):muteIcon,'face-mode sound-control');
}
function toggleNotes(){
  if(!synth)synth=new AudioContext();
  notesOn=!notesOn;
  $('.sound-control').outerHTML=toneButton();
  stopNotes();
  if(notesOn){
    synth.resume().catch(()=>{stopNotes()});
    if(robot.move)playNotes(robot.move,robot.remainingMs);
    else chime(79,synth.currentTime);
  }
}
function chime(key,when){
  const oscillator=synth.createOscillator(),volume=synth.createGain();
  oscillator.frequency.value=440*2**((key-69)/12);
  oscillator.type=key<70?'triangle':'sine';
  volume.gain.setValueAtTime(0,when);
  volume.gain.linearRampToValueAtTime(.085,when+.015);
  volume.gain.exponentialRampToValueAtTime(.0001,when+.41);
  oscillator.connect(volume).connect(synth.destination);
  voices.add(oscillator);
  oscillator.onended=()=>{voices.delete(oscillator);volume.disconnect()};
  oscillator.start(when);
  oscillator.stop(when+.42);
}
function stopNotes(){
  for(const voice of voices)voice.stop();
  voices.clear();
}
function playNotes(move,remainingMs){
  stopNotes();
  if(!notesOn||!motifs[move]||document.hidden)return;
  const elapsed=(4000-remainingMs)/1000;
  for(const [beat,key] of motifs[move]){
    const delay=beat/4-elapsed;
    if(delay>=-.05)chime(key,synth.currentTime+Math.max(0,delay));
  }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopNotes()});

