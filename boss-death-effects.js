// Original client death controller timelines; independent client RNG cannot change combat/loot rolls.
let bossDeathControllers=[],bossDeathSprites=[],bossDeathPaths=[],bossDeathShake=null;
const bossDeathAudioLoops=new Map();
function deathFxRoll(c,bound){const value=BigInt(c.seed??73)*0x6ac690c5n+BigInt(c.carry??666);c.seed=Number(value&0xffffffffn);c.carry=Number(value>>32n);return bound>0?c.seed%bound:0;}
function bossDeathWallTime(){return typeof performance==='undefined'?Date.now():performance.now();}
function resetBossDeathEffects(){bossDeathControllers=[];bossDeathSprites=[];bossDeathPaths=[];bossDeathShake=null;for(const entry of bossDeathAudioLoops.values())try{entry.voice?.stop();}catch{}bossDeathAudioLoops.clear();}
function deathFxSound(name,context,loop=false){
 const group=ORIGINAL_BOSS_DEATH_SOUNDS[name];if(!group)return null;const sound=group.variants[deathFxRoll(context,group.variants.length)];if(!loop){playGameSound(sound);return null;}
 let entry=bossDeathAudioLoops.get(name);if(entry){entry.refs++;return name;}entry={refs:1,voice:null};bossDeathAudioLoops.set(name,entry);
 if(!gameAudioMuted&&gameAudioReady&&gameAudioContext){const epoch=gameAudioEpoch;gameAudioLoad(sound).then(buffer=>{if(!buffer||gameAudioMuted||epoch!==gameAudioEpoch||bossDeathAudioLoops.get(name)!==entry)return;try{const source=gameAudioContext.createBufferSource(),gain=gameAudioContext.createGain();source.buffer=buffer;source.loop=true;source.audioChannel='effect';gain.gain.value=GAME_SOUNDS[sound].volume;source.connect(gain);gain.connect(gameAudioContext.destination);entry.voice=source;entry.gain=gain;entry.fadeSeconds=group.fadeSeconds||0;if(entry.fadeSeconds){gain.gain.setValueAtTime(0,gameAudioContext.currentTime);gain.gain.linearRampToValueAtTime(GAME_SOUNDS[sound].volume,gameAudioContext.currentTime+entry.fadeSeconds);}gameAudioVoices.add(source);source.onended=()=>{gameAudioVoices.delete(source);source.disconnect();gain.disconnect();};source.start();}catch{}});}
 return name;
}
function deathFxReleaseSound(name){if(!name)return;const e=bossDeathAudioLoops.get(name);if(e&&--e.refs<=0){try{if(e.voice&&e.fadeSeconds&&e.gain&&gameAudioContext){const at=gameAudioContext.currentTime;e.gain.gain.cancelScheduledValues(at);e.gain.gain.setValueAtTime(e.gain.gain.value,at);e.gain.gain.linearRampToValueAtTime(0,at+e.fadeSeconds);e.voice.stop(at+e.fadeSeconds);}else e.voice?.stop();}catch{}bossDeathAudioLoops.delete(name);}}
function spawnBossDeathSprite(name,p,born,context,extra={}){
 const row=ORIGINAL_BOSS_DEATH_ROWS[name];if(!row)return null;const s={name,x:p.x,y:p.y,born,life:Number(row.Range||1),context,...extra};
 if(name==='brdeathlightninghit')s.phase=deathFxRoll(context,ORIGINAL_BOSS_MISSILE_ART[name].frames);
 if(row.TravelSound)s.sound=deathFxSound(row.TravelSound,context,ORIGINAL_BOSS_DEATH_SOUNDS[row.TravelSound]?.loop);bossDeathSprites.push(s);return s;
}
function scheduleBossDeathEffects(e){
 const frame=enemyAIFrame(),c={kind:e.name==='Blood Raven'?'raven':'andariel',x:e.x,y:e.y,born:frame,updated:frame-1,seed:hash(e.id+'/'+frame)>>>0,carry:666,countdown:50};bossDeathControllers.push(c);
 if(c.kind==='raven'){spawnBossDeathSprite('brdeathspirits1',c,frame,c);spawnBossDeathSprite('brdeathsmokes1',c,frame,c);}
}
function deathFxVector(c){let x=deathFxRoll(c,41)-20,y=deathFxRoll(c,41)-20;if(!x&&!y)x=deathFxRoll(c,41)+1;return{x,y};}
function spawnDeathFxPath(name,c,frame){const vector=deathFxVector(c),row=ORIGINAL_BOSS_DEATH_ROWS[name];const p={name,x:c.x,y:c.y,vector,born:frame,updated:frame,life:Number(row.Range),context:c};bossDeathPaths.push(p);if(row.TravelSound)deathFxSound(row.TravelSound,c);}
function andarielDeathIntensity(t){return t<30?1:t<85?Math.trunc((t-15)/4):t<300?12:12-Math.trunc((t-300)/4);}
function deathFxGroundClear(p){const cell=area.navCell||TILE/5,x=Math.floor(p.x/cell),y=Math.floor(p.y/cell);if(area.nativeCollisionFlags)return x>=0&&y>=0&&x<area.navCols&&y<area.navRows&&!(area.nativeCollisionFlags[y*area.navCols+x]&1)&&!area.navGrid[y*area.navCols+x];return passable(p.x,p.y);}
function spawnAndarielDebris(c,f,radius){
 const variant=deathFxRoll(c,3)+1;for(let attempt=0;attempt<4;attempt++){const x=deathFxRoll(c,radius*2+1)-radius,y=deathFxRoll(c,radius*2+1)-radius;if(x*x+y*y>radius*radius)continue;const p={x:c.x+x*TILE/5,y:c.y+y*TILE/5};if(!deathFxGroundClear(p))continue;spawnBossDeathSprite('andyfallingdebris'+variant,p,f,c,{z:radius===6?400:200,vz:radius===6?-50:-25,debris:true});break;}
}
function tickBossDeathController(c,f){
 const t=f-c.born;if(c.kind==='raven'){
  if(c.countdown===0){spawnDeathFxPath('brdeathlightningbolt',c,f);c.countdown=t<125?25:t<175?10:t<300?3:15;}c.countdown--;return;
 }
 if(t>10){const intensity=andarielDeathIntensity(t),width=7*intensity;for(let i=0;i<Math.min(width,8);i++)spawnBossDeathSprite('andycolumnfire',c,f,c,{offsetX:deathFxRoll(c,width)-Math.trunc(width/2),offsetY:deathFxRoll(c,width)-Math.trunc(width/2),z:-30,vz:deathFxRoll(c,6),az:3});
  if(t%2===0&&(intensity>=3||t%16===0)){const range=intensity<3?0:intensity<6?2:intensity<9?3:4,offset=()=>range?deathFxRoll(c,range)-Math.trunc(range/2):0;spawnBossDeathSprite('andycolumnfirebase',{x:c.x+offset()*TILE/5,y:c.y+offset()*TILE/5},f,c);}
 }
 if(t%25===0)spawnDeathFxPath('andyfirewallmaker',c,f);
 if(t===90)bossDeathShake={started:bossDeathWallTime(),context:c};
 if(t>115&&t<315){if(t>=201&&t<=224){spawnAndarielDebris(c,f,6);spawnAndarielDebris(c,f,6);}else if(t%4===0)spawnAndarielDebris(c,f,20);}
 if(t===315)deathFxSound('andariel_fire_end',c);
}
function updateBossDeathEffects(){
 const frame=enemyAIFrame();for(const c of bossDeathControllers){const life=c.kind==='raven'?375:350,end=Math.min(frame,c.born+life-1);for(let f=c.updated+1;f<=end;f++)tickBossDeathController(c,f);c.updated=end;}
 bossDeathControllers=bossDeathControllers.filter(c=>frame<c.born+(c.kind==='raven'?375:350));
 for(const p of bossDeathPaths){const end=Math.min(frame,p.born+p.life-1),row=ORIGINAL_BOSS_DEATH_ROWS[p.name];for(let f=p.updated+1;f<=end;f++){
   const length=Math.hypot(p.vector.x,p.vector.y);if(!length)break;const step=Number(row.Vel)*.75/16*TILE/5,next={x:p.x+p.vector.x/length*step,y:p.y+p.vector.y/length*step};if(!enemyMissileLineClear(p,next)){p.life=0;break;}p.x=next.x;p.y=next.y;p.updated=f;
   const cell=Math.floor(p.x/(TILE/5))+','+Math.floor(p.y/(TILE/5));if(cell!==p.lastCell){p.lastCell=cell;spawnBossDeathSprite(p.name==='brdeathlightningbolt'?'brdeathlightninghit':'andyfirewall',p,f,p.context,{dx:p.vector.x,dy:p.vector.y});}
   const elapsed=f-p.born;if(elapsed%(p.name==='brdeathlightningbolt'?3:4)===0){const turn=deathFxRoll(p.context,p.name==='brdeathlightningbolt'?2:4);if(p.name==='brdeathlightningbolt'||turn===0||turn===2){const{x,y}=p.vector,minus=turn===0;p.vector={x:Math.trunc(.75*(minus?x-y:x+y)),y:Math.trunc(.75*(minus?y+x:y-x))};}}
  }}bossDeathPaths=bossDeathPaths.filter(p=>p.life>0&&frame<p.born+p.life);
 for(const s of bossDeathSprites)if(!s.ended&&frame>=s.born+s.life){s.ended=true;deathFxReleaseSound(s.sound);const row=ORIGINAL_BOSS_DEATH_ROWS[s.name],at=s.born+s.life;if(s.debris)spawnBossDeathSprite('andydebrisexplosion'+(1+deathFxRoll(s.context,5)),s,at,s.context);else if(row.ExplosionMissile)spawnBossDeathSprite(row.ExplosionMissile,s,at,s.context);}
 bossDeathSprites=bossDeathSprites.filter(s=>!s.ended);
}
function bossDeathShakeOffset(at=bossDeathWallTime()){
 const questShake=area?.act===4&&act4QuestShakeOffset(at);
 if(questShake)return questShake;
 const shake=bossDeathShake;if(!shake)return{x:0,y:0};const elapsed=at-shake.started;if(elapsed>=1750){bossDeathShake=null;return{x:0,y:0};}const amount=Math.trunc(8*(elapsed<500?Math.max(0,elapsed)/500:elapsed<1250?1:(1750-elapsed)/500));return amount?{x:deathFxRoll(shake.context,2*amount)-amount,y:deathFxRoll(shake.context,2*amount)-amount}:{x:0,y:0};
}
function drawBossDeathEffects(ctx){
 const frame=enemyAIFrame();for(const s of bossDeathSprites){const p=project(s.x,s.y),age=Math.max(0,frame-s.born),x=s.offsetX||0,y=s.offsetY||0,z=(s.z||0)+age*(s.vz||0)+(s.az||0)*age*(age-1)/2;drawBossSprite(ctx,s.name,p.x+Math.floor((x-y)/2)*.8,p.y+(Math.floor((x+y)/4)-z)*.8,(age+(s.phase||0))/25,s.dx??0,s.dy??1);}
}
