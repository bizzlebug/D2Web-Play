// Shared native damage-state rules. All frame times use the original 25 Hz clock.
const missileNextHitFrame=new WeakMap();
function acceptMissileHit(target,delayFrames){
 if(!(delayFrames>0))return true;
 const frame=Math.floor(clock*25+1e-7);
 if(missileNextHitFrame.get(target)>frame)return false;
 missileNextHitFrame.set(target,frame+delayFrames);
 return true;
}
function originalHitRecoveryRoll(damage,maxhp,hitClass=0,random=Math.random){
 const fixed=Math.trunc(damage*256),hp=Math.trunc(maxhp*256),divisor=[2,6,10,11].includes(Number(hitClass))?8:Number(hitClass)===5?64:[4,8].includes(Number(hitClass))?32:16;
 if(fixed<256||fixed<Math.trunc(hp/divisor))return false;
 if(fixed<Math.trunc(hp/(divisor/2))&&random()<.5)return false;
 if(fixed<Math.trunc(hp/(divisor/4))&&random()<.25)return false;
 return true;
}
function originalPlayerHitClass(){
 const item=hero.equipment?.main,row=ORIGINAL_WEAPON_HIT_CLASSES[item?.code||whirlwindWeaponRow(item).code];
 return ({hth:1,'1hss':2,'1hsl':3,'2hss':4,'2hsl':5,'1ht':6,'2ht':7,club:8,staf:9,bow:10,xbow:11,claw:12})[row]||1;
}
function originalEnemySpeedPercent(e,mode='A1'){
 if(!e||!area?.enemies?.includes(e))return 100;
 if(['GH','DT','DD','SC'].includes(mode))return 100;
 const cold=e.slow>0?Number(enemyAIRow(e).coldeffect??-50):0,decrep=e.curse?.name==='Decrepify'?-50:0,moving=['WL','RN'].includes(mode);
 return Math.max(moving?25:15,Math.min(moving?10000:175,100+cold+decrep+(e.frenzyUntil>enemyAIFrame()?e.frenzyRate:0)+(e.bloodlustUntil>enemyAIFrame()?Number(ACT5_ENEMY_DATA.overseerSkills['Overseer Whip'][moving?'Param3':'Param4']):0)+enemyAuraStat(e,moving?'velocitypercent':'attackrate')+((area.act===4||act5Difficulty())?(act4AuraStat(e,moving?'velocitypercent':'attackrate')+(moving&&e.monsterMods?.includes(6)?Math.max(10,Math.min(100,Math.trunc(2048/Number(enemyAIRow(e).Velocity||1))-128)):0)):0)));
}
function refreshEnemyActionSpeed(e,a,frame){
 const timing=enemyAnimationTiming(e,a.mode),old=e.enemyVisualTiming;if(!old||timing.rate===old.rate)return;
 const progress=(frame-a.start)*old.rate/256;a.start=frame-progress*256/timing.rate;a.events=timing.events.length?timing.events:a.events;a.end=Math.ceil(a.start+timing.endTicks);a.at=Math.ceil(a.start+(a.events[a.eventIndex]?.tick??timing.endTicks));
 e.aiThinkAt=a.end+Number(enemyAIRow(e).aidel||15);e.enemyVisualTiming=timing;e.attackStarted=clock-progress*256/timing.rate/25;e.attackDuration=timing.duration;
}
function originalCorpseAvailable(e,skill=''){
 if(!e||e.hp>0||e.used||e.hidden||e.shattered||!area.enemies.includes(e))return false;
 const body=ORIGINAL_COMBAT_BODY[d2MonsterXPProfile(e).baseId];if(!body?.corpseSel)return false;
 if(e.deathAt!==undefined&&clock<e.deathAt+enemyAnimationTiming(e,'DT').duration)return false;
 if(skill==='Revive'&&(!body.revive||e.boss||e.combatProfile?.unique||e.combatProfile?.champion||enemyAIRow(e).switchai!=='1'))return false;
 if(skill==='Grim Ward'&&!body.soft)return false;
 return true;
}
