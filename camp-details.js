// Original sprite masks, scene placements and sounds with browser world adapters.
let originalUnitShadowMask=null;
function drawOriginalUnitShadow(c,img,sx,sy,cell,anchorX,anchorY,x,y,scale,shadowSlope=-.45){
 if(!originalUnitShadowMask)originalUnitShadowMask=document.createElement('canvas');const mask=originalUnitShadowMask;
 if(mask.width!==cell||mask.height!==cell){mask.width=cell;mask.height=cell;}const q=mask.getContext('2d');if(!q)return;
 q.clearRect(0,0,cell,cell);q.globalCompositeOperation='source-over';q.drawImage(img,sx,sy,cell,cell,0,0,cell,cell);q.globalCompositeOperation='source-in';q.fillStyle='#000';q.fillRect(0,0,cell,cell);q.globalCompositeOperation='source-over';
 c.save();c.imageSmoothingEnabled=false;c.globalAlpha=(Number.isFinite(c.globalAlpha)?c.globalAlpha:1)*.55;c.translate(x,y);c.transform(1,0,.7,shadowSlope,0,0);c.drawImage(mask,0,0,cell,cell,-anchorX*scale,-anchorY*scale,cell*scale,cell*scale);c.restore();
}
const campDetailImages=new Map();
function drawCampDetail(c,key,x,y,options={}){
 const d=ORIGINAL_CAMP_DETAIL_ART[key];if(!d||typeof Image==='undefined')return false;let img=campDetailImages.get(d.src);if(!img){img=new Image();img.src=d.src;campDetailImages.set(d.src,img);}if(!img.complete||!img.naturalWidth)return false;
 const frame=Math.floor(clock*d.rate*25/256)%d.frames,angles=[135,225,315,45,90,180,270,0],angle=options.angle??90;let dir=0,best=Infinity;angles.slice(0,d.directions).forEach((a,i)=>{const delta=Math.abs(((angle-a+540)%360)-180);if(delta<best){best=delta;dir=i;}});const scale=options.scale??.8;
 if(options.shadow)drawOriginalUnitShadow(c,img,frame*d.cell,dir*d.cell,d.cell,d.anchorX,d.anchorY,x,y,scale);
 c.save();c.imageSmoothingEnabled=false;if(key==='questBubble')c.globalCompositeOperation='lighter';c.drawImage(img,frame*d.cell,dir*d.cell,d.cell,d.cell,Math.round(x-d.anchorX*scale),Math.round(y-d.anchorY*scale),d.cell*scale,d.cell*scale);c.restore();return true;
}
function cainRescueGreetingPending(){
 return areaId==='camp'&&hero?.cain&&!hero.cainRescueGreetingHeard;
}
function campNpcQuestAvailable(name){
 if(!hero||townConversation===name)return false;const q=hero.quests;
 if(name==='Warriv')return !hero.townIntroductions?.Warriv||q[5]===3&&!hero.waypoints.includes('lut');
 if(name==='Akara')return q[0]===0||q[0]===2||q[2]===2||(q[1]===3&&q[2]===0);
 if(name==='Kashya')return q[1]===2||q[0]>=2&&q[1]===0;
 if(name==='Charsi')return q[4]===2||hero.level>=8&&q[4]===0;
 return name==='Deckard Cain'&&cainRescueGreetingPending();
}
function drawCampQuestBubble(c,o,x,y){
 if(o.zone==='lut'||!(area?.act===4?act4NpcQuestAvailable(o.id):campNpcQuestAvailable(o.id)))return;drawCampDetail(c,'questBubble',x,y);
 if(!modal){const p=project(mouse.x,mouse.y),d=ORIGINAL_CAMP_DETAIL_ART.questBubble,s=.8;if(p.x>=x-d.anchorX*s&&p.x<=x+(d.cell-d.anchorX)*s&&p.y>=y-d.anchorY*s&&p.y<=y-55){o.nativeHovered=true;o.nativeHoverPoint={...mouse};}}
}
function townNpcWorkAnchor(o){return o.id==='Charsi'&&o.townMode==='skill1'&&!o.walking&&townConversation!==o.id?o.townRoute?.find(p=>p.action===4):null;}
function campSoundGain(o,radius=450){return Math.max(0,1-dist(o,hero)/radius)**2;}
function stopCampNpcWork(o){for(const voice of gameAudioVoices)if(voice.audioEntity===o&&voice.audioEvent==='work'){try{voice.stop();}catch{}}}
function updateCampNpcSounds(o){
 const near=campSoundGain(o),sound=ORIGINAL_CAMP_NPC_SOUNDS[o.id];if(!sound)return;
 const previous=o.campAudioPosition,distance=previous?dist(o,previous):0;o.campAudioPosition={x:o.x,y:o.y};
 if(o.walking&&distance>0&&distance<50){o.campStepDistance=(o.campStepDistance||0)+distance;if(o.campStepDistance>=26){o.campStepDistance%=26;const prefix=sound.Footstep?.replace(/1$/,'');if(prefix&&near)playGameSound(prefix+(1+Math.floor(Math.random()*4)),{volume:near*.65});}}else o.campStepDistance=0;
 const working=o.id==='Charsi'&&o.townMode==='skill1'&&!o.walking&&townConversation!==o.id;
 if(!working){stopCampNpcWork(o);o.campWorkStarted=undefined;return;}
 if(o.campWorkStarted!==o.townModeAt){o.campWorkStarted=o.townModeAt;if(near)playGameSound('camp_charsi_work',{volume:near,entity:o,event:'work',allowed:()=>o.townMode==='skill1'&&!o.walking&&townConversation!==o.id&&campSoundGain(o)>0});}
}
function updateCampChickens(dt){
 for(const o of area.decor.filter(o=>o.kind==='chicken')){
  o.nativeCollisionSize=1;o.home??={x:o.x,y:o.y};o.walking=false;
  if(o.destination){const d=dist(o,o.destination);if(d<2){o.destination=null;o.nextMove=clock+1+Math.random()*3;}else{const step=Math.min(d,27*dt),dx=(o.destination.x-o.x)/d,dy=(o.destination.y-o.y)/d;const before={x:o.x,y:o.y};moveTo(o,o.x+dx*step,o.y+dy*step);if(dist(o,before)<.01){o.destination=null;o.nextMove=clock+1;}else{o.walking=true;o.facingAngle=Math.atan2(dy,dx)*180/Math.PI;}}}
  else if(clock>=(o.nextMove||0)){const angle=Math.random()*Math.PI*2,r=20+Math.random()*80,p={x:o.home.x+Math.cos(angle)*r,y:o.home.y+Math.sin(angle)*r};if(actorAreaWalkable(area,p.x,p.y,o))o.destination=p;o.nextMove=clock+1;}
  if(clock>=(o.nextCluck||0)){o.nextCluck=clock+5+Math.random()*9;const gain=campSoundGain(o,350);if(gain)playGameSound('camp_creature_chicken_'+(1+Math.floor(Math.random()*4)),{volume:gain});}
 }
}
const campFireLoops=new Map();
function syncCampFireSound(){
 for(const voice of gameAudioVoices)if(voice.audioEvent==='work'&&(gameplayBlocked()||voice.audioEntity?.walking||voice.audioEntity?.townMode!=='skill1'||campSoundGain(voice.audioEntity)<=0)){try{voice.stop();}catch{}}
 const allowed=typeof area!=='undefined'&&area&&typeof hero!=='undefined'&&hero&&screen==='game'&&hero.hp>0&&gameAudioReady&&!gameAudioMuted&&gameAudioContext?.state==='running';
 const fires=allowed?area.decor.filter(o=>['fire','woodenTorch'].includes(o.kind)):[],nearest=fires.reduce((v,o)=>Math.max(v,campSoundGain(o,360)),0),id='camp_object_fire_loop_torch';
 const active=campFireLoops.get(id);if(!nearest){if(active?.source){try{active.source.stop();}catch{}}campFireLoops.delete(id);return;}
 if(active?.gain){active.gain.gain.setTargetAtTime(nearest*.13,gameAudioContext.currentTime,.15);return;}if(active)return;
 const pending={epoch:gameAudioEpoch};campFireLoops.set(id,pending);gameAudioLoad(id).then(buffer=>{
  if(!buffer||campFireLoops.get(id)!==pending||pending.epoch!==gameAudioEpoch||gameAudioMuted){if(campFireLoops.get(id)===pending)campFireLoops.delete(id);return;}
  const source=gameAudioContext.createBufferSource(),gain=gameAudioContext.createGain();source.buffer=buffer;source.loop=true;source.audioChannel='camp';source.connect(gain);gain.connect(gameAudioContext.destination);gain.gain.value=nearest*.13;campFireLoops.set(id,{source,gain});gameAudioVoices.add(source);source.onended=()=>{gameAudioVoices.delete(source);if(campFireLoops.get(id)?.source===source)campFireLoops.delete(id);source.disconnect();gain.disconnect();};source.start();
 });
}
function updateCampDetails(dt){for(const o of area.objects.filter(o=>o.type==='npc'))updateCampNpcSounds(o);updateCampChickens(dt);syncCampFireSound();}
if(typeof setInterval==='function')setInterval(syncCampFireSound,350);
