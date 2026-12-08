// Original archive music, streamed separately from short effects.
const ORIGINAL_MUSIC_TRACKS={title:'audio/music/title.wav',camp:'audio/music/rogue-encampment.wav'};
let originalMusic=null,originalMusicKey=null,originalMusicPending=false;
function originalMusicDesired(){
 if(typeof activeCinematic!=='undefined'&&activeCinematic)return null;
 if(typeof screen==='undefined')return null;
 if(screen==='title'||screen==='select')return 'title';
 return screen==='game'&&typeof areaId!=='undefined'&&areaId==='camp'?'camp':null;
}
function syncOriginalMusic(){
 if(typeof Audio==='undefined')return;
 const key=originalMusicDesired();
 if(key!==originalMusicKey){
  if(originalMusic){originalMusic.pause();originalMusic.removeAttribute('src');originalMusic.load();}
  originalMusicKey=key;originalMusic=null;originalMusicPending=false;
  if(key){originalMusic=new Audio(ORIGINAL_MUSIC_TRACKS[key]);originalMusic.loop=true;originalMusic.preload='none';originalMusic.volume=.32;}
 }
 if(!originalMusic)return;
 const allowed=typeof gameAudioReady!=='undefined'&&gameAudioReady&&!gameAudioMuted&&!(typeof document!=='undefined'&&document.hidden);
 if(!allowed){originalMusic.pause();return;}
 if(!originalMusic.paused||originalMusicPending)return;
 const voice=originalMusic;originalMusicPending=true;
 Promise.resolve(voice.play()).catch(()=>{}).finally(()=>{
  if(voice!==originalMusic){voice.pause();return;}
  originalMusicPending=false;
  if(gameAudioMuted||(typeof document!=='undefined'&&document.hidden))voice.pause();
 });
}
if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('visibilitychange',syncOriginalMusic);
 document.addEventListener('pointerdown',()=>setTimeout(syncOriginalMusic,0));
 document.addEventListener('keydown',()=>setTimeout(syncOriginalMusic,0));
 if(typeof setInterval==='function')setInterval(syncOriginalMusic,250);
}
