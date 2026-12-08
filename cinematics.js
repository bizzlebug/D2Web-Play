const CINEMATIC_VIDEO='RIW5LguE49Y';
// Playback ranges in seconds within the shared compilation.
const CINEMATIC_CHAPTERS=[
 ["THE SISTER'S LAMENT",0,421],
 ["DESERT JOURNEY",424,614],
 ["MEPHISTO'S JUNGLE",614,872],
 ["ENTER HELL",872,1080],
 ["TERROR'S END",1080,1266],
 ["SEARCH FOR BAAL",1266,1358.84],
 ["DESTRUCTION'S END",1358.84,1632]
];
let activeCinematic=null;
function cinematicLibrary(){
 const prior=document.activeElement;
 const heading='SELECT CINEMATICS';
 const bitmap=text=>originalBitmapText(text,16).replace(/(-?\d+(?:\.\d+)?)px/g,(_,n)=>Number(n)/3.26+'cqw');
 const buttons=CINEMATIC_CHAPTERS.map(([name],index)=>'<button type="button" aria-label="'+name+'" data-cinematic="'+index+'">'+bitmap(name)+'</button>').join('');
 panel(heading,'<nav class="cinematic-library" aria-label="Cinematics">'+buttons+'</nav>','cinematic-selector');
 const menu=document.querySelector('.cinematic-selector');
 menu.setAttribute('role','dialog');menu.setAttribute('aria-modal','true');menu.setAttribute('aria-label',heading);
 menu.querySelector('h2').innerHTML=bitmap(heading);
 const cancel=menu.querySelector('#close');cancel.innerHTML=bitmap('CANCEL');cancel.setAttribute('aria-label','Cancel');
 cancel.onclick=()=>{closePanel();prior?.focus();};
 for(const button of menu.querySelectorAll('[data-cinematic]'))button.onclick=()=>playCinematic(Number(button.dataset.cinematic));
 menu.querySelector('[data-cinematic]').focus({preventScroll:true});
}
function playCinematic(index,continueGame){
 if(activeCinematic)return;
 if(typeof window==='undefined')return continueGame?.();
 const [name,start,end]=CINEMATIC_CHAPTERS[index],prior=document.activeElement;
 const dialog=document.createElement('dialog');
 dialog.className='cinematic-player';
 dialog.setAttribute('aria-label',name);
 dialog.innerHTML='<div class="cinematic-screen"><div></div></div><footer><a target="_blank" rel="noopener">Watch on YouTube</a><button type="button"></button></footer>';
 dialog.querySelector('a').href='https://www.youtube.com/watch?v='+CINEMATIC_VIDEO+'&t='+Math.ceil(start)+'s';
 const button=dialog.querySelector('button');
 button.textContent=continueGame?'Skip cinematic':'Back to cinematics';
 const mount=dialog.querySelector('.cinematic-screen div');
 let player=null,timer=null,finished=false;
 function finish(){
  if(finished)return;
  finished=true;clearInterval(timer);window.removeEventListener('keydown',handleKey,true);
  player?.destroy();dialog.close();dialog.remove();activeCinematic=null;
  prior?.focus?.({preventScroll:true});syncOriginalMusic();syncAreaAmbience();return continueGame?.();
 }
 function handleKey(e){
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();finish();}
  else if(e.key!=='Tab'&&e.key!=='Enter'&&e.key!==' ')e.stopImmediatePropagation();
 }
 activeCinematic=dialog;document.body.append(dialog);dialog.showModal();button.focus();
 syncOriginalMusic();syncAreaAmbience();
 button.onclick=finish;dialog.oncancel=e=>{e.preventDefault();finish();};
 window.addEventListener('keydown',handleKey,true);
 function unavailable(){
  if(finished)return;
  dialog.classList.add('cinematic-unavailable');
  dialog.querySelector('.cinematic-screen').textContent='The YouTube player is unavailable. You can open the scene on YouTube or continue.';
 }
 function launch(){
  if(finished)return;
  player=new YT.Player(mount,{videoId:CINEMATIC_VIDEO,playerVars:{controls:0,disablekb:1,fs:0,autoplay:1,playsinline:1,rel:0,start:Math.ceil(start),end:Math.ceil(end),origin:location.origin},
   events:{onReady:event=>{
    if(gameAudioMuted)event.target.mute();
    event.target.playVideo();
    timer=setInterval(()=>{if(player?.getCurrentTime?.()>=end)finish();},250);
   },onStateChange:event=>{dialog.classList.toggle('cinematic-playing',event.data===1);if(event.data===0)finish();},onError:unavailable}});
 }
 if(window.YT?.Player)launch();
 else{
  window.onYouTubeIframeAPIReady=launch;
  let script=document.getElementById('cinematic-youtube-api');
  if(!script){script=document.createElement('script');script.id='cinematic-youtube-api';script.src='https://www.youtube.com/iframe_api';script.onerror=()=>{script.remove();activeCinematic?.dispatchEvent(new Event('playerunavailable'));};document.head.append(script);}
  dialog.addEventListener('playerunavailable',unavailable);
 }
}
