// A death belongs to the current game. Its playback clock is never written to the character save.
let playerDeathScene=null;
function warmPlayerDeathArt(cls){
 originalPlayerImage(PLAYER_DEATH_ART[cls].src);
 for(const suffix of ['hardcore','softcore','inst'])originalPlayerImage('assets/ui/youdied'+suffix+'.png');
 const cue=characterSound(cls,'death');if(cue){gameAudioLoad(cue);if(cue.endsWith('_1')&&GAME_SOUNDS[cue.slice(0,-1)+'2'])gameAudioLoad(cue.slice(0,-1)+'2');}
}
function beginPlayerDeathScene(corpse,lostGold){
 const art=PLAYER_DEATH_ART[hero.cls];
 const layer=document.createElement('div');layer.className='modal player-death-screen';ui.append(layer);
 playerDeathScene={art,at:clock,angle:hero.facingAngle??90,corpse,lostGold,shown:false,layer};
 modal=true;panelKind='death';
}
function drawPlayerDeath(c,x,y){
 const scene=playerDeathScene,art=scene.art,img=originalPlayerImage(art.src);
 if(!img?.naturalWidth)return;
 const angles=[135,225,315,45,90,180,270,0,112.5,157.5,202.5,247.5,292.5,337.5,22.5,67.5];
 let dir=0,best=Infinity;
 for(let i=0;i<art.directions;i++){const delta=Math.abs(((scene.angle-angles[i]+540)%360)-180);if(delta<best){dir=i;best=delta;}}
 const frame=Math.min(art.frames-1,Math.floor(Math.max(0,clock-scene.at)*25*art.rate/256));
 const sx=frame*art.cell,sy=dir*art.cell,scale=.85;
 drawOriginalUnitShadow(c,img,sx,sy,art.cell,art.anchorX,art.anchorY,x,y,scale);
 c.save();c.imageSmoothingEnabled=false;
 c.drawImage(img,sx,sy,art.cell,art.cell,Math.round(x-art.anchorX*scale),Math.round(y-art.anchorY*scale),art.cell*scale,art.cell*scale);
 c.restore();
}
function updatePlayerDeathScene(){
 const scene=playerDeathScene;
 if(!scene||scene.shown||clock-scene.at<scene.art.timingFrames*256/(25*scene.art.rate))return;
 scene.shown=true;
 const layer=scene.layer;
 const loss=scene.lostGold?'<img src="assets/ui/youdiedsoftcore.png" alt="You lost gold">':'';
 const deeds=hero.hc?originalBitmapText('Your deeds of valor will be remembered',16):'';
 layer.innerHTML='<div role="dialog" aria-label="You have died"><img src="assets/ui/youdiedhardcore.png" alt="You have died">'+loss+deeds+'<button type="button" aria-label="Press ESC to continue"><img src="assets/ui/youdiedinst.png" alt=""></button></div>';
 const button=layer.querySelector('button');button.onclick=continuePlayerDeath;button.focus?.({preventScroll:true});
}
function continuePlayerDeath(){
 if(!playerDeathScene?.shown)return;
 if(hero.dead)title();else returnFromDeath();
}
