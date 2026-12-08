// Legacy Normal boss decision routines. World navigation/coordinate partitioning remains browser-adapted.
let originalBossMissiles=[],originalBossMakers=[],originalBossFlames=[];
function isOriginalActBoss(e){return ['Blood Raven','Andariel','The Countess'].includes(e.name)&&['bloodraven','andariel','corruptrogue3'].includes(e.baseId||d2MonsterXPProfile(e)?.baseId);}
function resetOriginalBossSkills(){resetBossDeathEffects();originalBossMissiles=[];originalBossMakers=[];originalBossFlames=[];}
// The quest updater runs every 20 simulation frames. Timeout 1 fires on
// every second update, and the tenth callback opens a standard town portal.
function dropAndarielQuestGems(boss){
 const chipped=['gcv','gcr','gcb','gcy','gcg','gcw','skc'];
 const standard=['gsv','gsr','gsb','gsy','gsg','gsw','sku'];
 for(const [index,pool] of [chipped,chipped,standard].entries()){
  const code=pool[d2Rand(Math.random,pool.length)];
  const item=generateItem(code,boss.level,{quality:'normal',identified:true});
  const position=nativeNearestFloor(area,{x:boss.x+(index-1)*24,y:boss.y-24});
  area.drops.push({type:'drop',name:itemLabel(item),item,...position,quest:'andariel'});
 }
}
let andarielPortalFrame=null;
let andarielKilledThisGame=false;
function updateAndarielQuestPortal(){
 if(andarielPortalFrame===null||enemyAIFrame()<andarielPortalFrame)return;
 andarielPortalFrame=null;
 if(areaId!=='cat4'||hero.dead)return;
 portal={area:'cat4',town:'camp',...nearestFloor(area,{x:hero.x,y:hero.y},hero)};
 playGameSound('portal_open');save();
}
function bossPoint(p){return{x:p.x,y:p.y};}
function bossUnits(){return[hero,partner,merc,...summons,...area.enemies.filter(e=>e.converted>0)].filter(a=>a&&a.hp>0&&!a.dead&&!a.trap&&!a.untargetable&&!inSeamTown(a));}
function bossHome(e){return e.bossHome??=(bossPoint(e));}
function bossMissileLevel(e,name){const r=enemyAIRow(e);for(let i=1;i<=8;i++)if(r['Skill'+i]===name)return Math.max(1,Number(r['Sk'+i+'lvl']||1));return 1;}
function bossRawRange(row,lo,hi,lowPrefix,highPrefix,level){
 const counts=[Math.min(7,level-1),Math.min(8,Math.max(0,level-8)),Math.min(6,Math.max(0,level-16)),Math.min(6,Math.max(0,level-22)),Math.max(0,level-28)];let min=Number(row[lo]||0),max=Number(row[hi]||0);
 counts.forEach((count,i)=>{min+=count*Number(row[lowPrefix+(i+1)]||0);max+=count*Number(row[highPrefix+(i+1)]||0);});return [min,max];
}
function bossRollRaw(row,lo,hi,lowPrefix,highPrefix,level){
 const [min,max]=bossRawRange(row,lo,hi,lowPrefix,highPrefix,level);
 return min+Math.floor(Math.random()*(max-min+1));
}
function bossMissileDamage(e,name,level=1){
 const r=ORIGINAL_BOSS_MISSILES[name],shift=2**Number(r.HitShift||0),poison=r.EType==='pois';
 const physical=r.SrcDamage?enemyAttackDamage(e)*Number(r.SrcDamage)/128:bossRollRaw(r,'MinDamage','MaxDamage','MinLevDam','MaxLevDam',level)*shift/256;
 const elemental=bossRollRaw(r,'EMin','Emax','MinELev','MaxELev',level)*shift/256;
 const length=Number(r.ELen||0)+Math.min(7,level-1)*Number(r.ELevLen1||0)+Math.min(8,Math.max(0,level-8))*Number(r.ELevLen2||0)+Math.max(0,level-16)*Number(r.ELevLen3||0);
 return{physical,fire:r.EType==='fire'?elemental:0,poisonPerFrame:poison?elemental:0,poisonFrames:length};
}
function bossShoot(e,target,name,level=1,origin=e,eventFrame=enemyAIFrame()){
 const r=ORIGINAL_BOSS_MISSILES[name],d=spellDirection(origin,target);originalBossMissiles.push({owner:e,name,level,x:origin.x,y:origin.y,dx:d.x,dy:d.y,born:eventFrame,updated:eventFrame,life:Number(r.Range||50)+Number(r.LevRange||0)*level,speed:Number(r.Vel||16)*.75*TILE/5,damage:bossMissileDamage(e,name,level)});
}
function bossPoisonResistance(a){
 if(a===hero)return resistance('poison');
 if(area.enemies.includes(a))return originalMonsterResistance(a,'poison');
 if(isOriginalShadow(a))return Math.min(100,(a.shadowBaseResist?.poison||0)+shadowBuffStat(a,'poisonresist')+shadowGear(a,'res-pois')+shadowGear(a,'res-all')+allyAuraStat(a,'poisonresist'));
 return Math.min(100,(a.nativeResist?.poison||0)+allyAuraStat(a,'poisonresist')+(['Raise Skeleton','Raise Skeletal Mage','Clay Golem','Blood Golem','Iron Golem','Fire Golem','Revive'].includes(a.skill)?skillStat('Summon Resist','passive_poisonresist'):0));
}
function bossApplyPoison(a,rate,frames,at=enemyAIFrame()){
 rate=Math.max(0,Math.trunc(rate*256*(1-bossPoisonResistance(a)/100))/256);frames=Math.max(0,Math.trunc(frames*(1-(a===hero?Math.min(75,gearPropertyTotal('res-pois-len')):0)/100)));
 if(rate>0&&frames>0&&(!a.bossPoison||rate>=a.bossPoison.rate))a.bossPoison={rate,until:at+frames,last:at};
}
function bossImpact(p,a){
 const r=ORIGINAL_BOSS_MISSILES[p.name];
 if(r.ToHit==='1'){
  const data=p.owner.combatProfile?.attacks.A1,ar=data?data.attackRating*(1+(p.owner.combatProfile.attackRatingPercent||0)/100):30+p.owner.level*15,def=a===hero?(hero.running?0:originalDefense()):allyShoutDefense(a),chance=Math.max(.05,Math.min(.95,2*ar/Math.max(1,ar+def)*p.owner.level/(p.owner.level+(a.level||hero.level))));if(Math.random()>chance)return;
 }
 const originalArea=area,landed=originalAllyHurt(a,p.damage.physical,'physical');if(area!==originalArea||landed===false||a.hp<=0||a.dead)return;
 if(p.damage.poisonPerFrame>0)bossApplyPoison(a,p.damage.poisonPerFrame,p.damage.poisonFrames,p.updated);
}
const BOSS_DIRECTION_X=[0,-1,-1,-1,0,1,1,1,0,-1,-2,-2,-2,-2,-2,-1,0,1,2,2,2,2,2,1,0,-3,-3,-3,0,3,3,3];
const BOSS_DIRECTION_Y=[-1,-1,0,1,1,1,0,-1,-2,-2,-2,-1,0,1,2,2,2,2,2,1,0,-1,-2,-2,-3,-3,0,3,3,3,0,-3];
const ANDARIEL_SPRAY_DIRECTIONS=[[27,14,15,3,99,7,21,22,31],[26,12,13,2,99,6,19,20,30],[25,10,11,1,99,5,17,18,29],[24,8,9,0,99,4,15,16,28],[31,22,23,7,99,3,13,14,27],[30,20,7,6,99,2,1,12,26],[29,18,19,5,99,1,9,10,25],[28,16,17,4,99,0,23,8,24]];
function bossDirection8(from,to){const angle=Math.atan2(to.y-from.y,to.x-from.x),directions=[[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1],[1,0]];let best=0,score=-Infinity;directions.forEach(([x,y],i)=>{const s=(Math.cos(angle)*x+Math.sin(angle)*y)/Math.hypot(x,y);if(s>score){score=s;best=i;}});return best;}
function startAndarielSpray(e,target){
 const locked=bossPoint(target),index=bossDirection8(e,locked),originIndices=[29,28,27,26,25,24,31,30];
 startEnemyAction(e,target,'seq_andarielspray','cast',(action,event)=>{
  const originIndex=originIndices[index],origin={x:e.x+BOSS_DIRECTION_X[originIndex]*TILE/5,y:e.y+BOSS_DIRECTION_Y[originIndex]*TILE/5},direction=ANDARIEL_SPRAY_DIRECTIONS[index][Math.max(0,Math.min(8,event.frame-4))];
  const aim=direction===99?origin:{x:origin.x+BOSS_DIRECTION_X[direction]*TILE/5,y:origin.y+BOSS_DIRECTION_Y[direction]*TILE/5};
  bossShoot(e,aim,'andarielspray',bossMissileLevel(e,'AndrialSpray'),e,action.start+event.tick);
 });
}
function bossValidSpawn(e,p){return actorTerrainPassable({name:'Zombie',baseId:'zombie2'},p.x,p.y)&&![...bossUnits(),...area.enemies].some(a=>a!==e&&a.hp>0&&dist(a,p)<actorRadius(a)+14);}
function startBloodRavenNest(e,target){
 // Native Nest resolves the monster's spawn offset at the caster; browser placement searches nearby free footprints.
 const origin=bossPoint(e);let point=null;for(let radius=1;radius<=5&&!point;radius++)for(let i=0;i<8;i++){const angle=i*Math.PI/4,p={x:origin.x+Math.cos(angle)*radius*TILE/5,y:origin.y+Math.sin(angle)*radius*TILE/5};if(bossValidSpawn(e,p)){point=p;break;}}
 if(!point){enemyAIIdle(e,15);return;}
 startEnemyAction(e,target,'seq_bloodravencast','cast',(action,event)=>{
  e.bossNestActive=false;e.nativeUninterruptible=false;if(!bossValidSpawn(e,point))return;
  const z=makeEnemy('Zombie',point,e.level,false,{baseId:'zombie2',spawnArea:e.spawnArea||areaId});z.noReward=true;z.bossSummonedBy=e.id;const spawn=action.start+event.tick;z.enemySpawnStarted=spawn/25;z.enemySpawnUntil=spawn+52;z.aiThinkAt=spawn+67;area.enemies.push(z);
 });e.bossNestActive=true;e.nativeUninterruptible=true;
}
function bossRangedAttack(e,target,quick=false){startEnemyAction(e,target,quick?'seq_brquickstrike':'A1','ranged',(a,event)=>{if(target.hp>0&&!inSeamTown(target)&&enemyMissileLineClear(e,target))bossShoot(e,target,'raven1',1,e,a.start+event.tick);});}
function bossCircle(e,target,multiplier=1.5){const d=spellDirection(target,e),sign=Math.random()<.5?-1:1;enemySetMove(e,{x:e.x-d.y*sign*4*TILE/5,y:e.y+d.x*sign*4*TILE/5},{multiplier,stop:2});}
function decideBloodRaven(e,target){
 const unit=TILE/5,home=bossHome(e);let distance=dist(e,target)/unit;const homeTarget=dist(home,target)/unit;
 if(distance>45){enemyAIIdle(e,5);return;}
 if(homeTarget>=50||dist(e,home)>50*unit)e.bossReturning=true;
 if(e.bossReturning&&dist(e,home)>5*unit){enemySetMove(e,home,{run:true,multiplier:2,stop:5*unit});return;}e.bossReturning=false;
 if(distance>20&&homeTarget<50){enemySetMove(e,target,{run:true,multiplier:2,stop:Math.max(Math.floor(distance/2),12)*unit});return;}
 e.bossSummonPressure=(e.bossSummonPressure||0)+3;
 if(distance>enemyMeleeReach(e,target)/unit&&(e.bossSummonAttempts||0)<8&&enemyAIChance(e.bossSummonPressure)){
  e.bossSummonPressure=0;e.bossSummonAttempts=(e.bossSummonAttempts||0)+1;startBloodRavenNest(e,target);return;
 }
 if(distance>5){
  if(enemyAIChance(5)&&homeTarget<50){enemySetMove(e,target,{run:true,multiplier:2,stop:12*unit});return;}
  if(enemyMissileLineClear(e,target)&&![3,19].includes(e.nativeAIState)&&enemyAIChance(80)){bossRangedAttack(e,target,enemyAIChance(40));return;}
  bossCircle(e,target);return;
 }
 if(distance<12&&enemyAIChance(30)){const d=spellDirection(target,e);enemySetMove(e,{x:e.x+d.x*(12-distance)*unit,y:e.y+d.y*(12-distance)*unit},{run:true,multiplier:2,stop:2});return;}
 bossRangedAttack(e,target);
}
function bossCastCountessNode(e){
 const nodes=e.mapAiNodes||[];if((e.bossMapCursor||0)>=nodes.length){if(nodes.length&&Math.abs(enemyAIFrame()-(e.bossLastMapCast||0))>700)e.bossMapCursor=0;return false;}
 const point=nodes[e.bossMapCursor||0];e.bossMapCursor=(e.bossMapCursor||0)+1;e.bossLastMapCast=enemyAIFrame();
 startEnemyAction(e,point,'A1','cast',(a,event)=>bossMakeFirewall(e,point,bossMissileLevel(e,'CountessFirewall'),a.start+event.tick));return true;
}
function decideCountess(e,target){
 const home=bossHome(e),unit=TILE/5;
 const homeRegion=originalCountessRegion(home),currentRegion=originalCountessRegion(e),targetRegion=originalCountessRegion(target);
 if(currentRegion!==homeRegion||targetRegion!==homeRegion||dist(e,home)>40*unit){
  if(dist(e,home)>unit){enemySetMove(e,home,{run:true,stop:unit});return;}
  if(dist(e,target)<25*unit&&bossCastCountessNode(e))return;enemyAIIdle(e,10);return;
 }
 if(bossCastCountessNode(e))return;
 if(dist(e,target)<=enemyMeleeReach(e,target)&&enemyMissileLineClear(e,target,1)){if(enemyAIChance(95)){startEnemyAction(e,target);return;}}
 else if(enemyAIChance(80)){enemySetMove(e,target,{run:true,multiplier:2});return;}enemyAIIdle(e,9);
}
function decideOriginalBossAI(e,target){
 if(laterPrimeAI(e,target)||campaignBossAI(e,target))return true;
 if(e.name==='Blood Raven'){decideBloodRaven(e,target);return true;}
 if(e.name==='The Countess'){decideCountess(e,target);return true;}
 if(e.name==='Andariel'){
  const r=enemyAIRow(e);if(dist(e,target)<=enemyMeleeReach(e,target)&&enemyMissileLineClear(e,target,1)){if(enemyAIChance(r.aip1))startAndarielSpray(e,target);else startEnemyAction(e,target);return true;}
  if(enemyAIChance(r.aip2)){enemyAIIdle(e,5);return true;}
  if(enemyMissileLineClear(e,target)&&enemyAIChance(r.aip3)){if(enemyAIChance(r.aip4))startAndarielSpray(e,target);else startEnemyAction(e,target,'A1','cast',(a,event)=>bossShoot(e,target,'andypoisonbolt',bossMissileLevel(e,'AndyPoisonBolt'),e,a.start+event.tick));return true;}
  enemySetMove(e,target);return true;
 }return false;
}
function bossMakeFirewall(e,point,level,born=enemyAIFrame()){
 if(inSeamTown(point))return;
 if(area.nativeCollisionFlags){const cell=area.navCell||TILE/5,x=Math.floor(point.x/cell),y=Math.floor(point.y/cell),k=y*area.navCols+x;if(x<0||y<0||x>=area.navCols||y>=area.navRows||(area.nativeCollisionFlags[k]&5)||area.navGrid[k])return;}else if(!passable(point.x,point.y))return;
 const d=spellDirection(e,point);for(const sign of [-1,1])originalBossMakers.push({owner:e,x:point.x,y:point.y,dx:-d.y*sign,dy:d.x*sign,level,born,updated:born,lastCell:null,life:7});
}
function bossTickPoison(){
 const frame=enemyAIFrame();for(const a of [hero,partner,merc,...summons,...area.enemies].filter(a=>a&&a.hp>0&&!a.dead)){
  const p=a.bossPoison;if(!p)continue;const end=Math.min(frame,p.until),ticks=Math.max(0,end-p.last);if(ticks){if(area.enemies.includes(a))hit(a,p.rate*ticks,'poisonTick',true,null);else a.hp=Math.max(a===hero?1:0,a.hp-p.rate*ticks);}p.last=end;if(frame>=p.until||a.hp<=0)a.bossPoison=null;
 }
}
function bossFlameDamage(a,damage){
 if(a===hero)return hurt(damage,'fire',false,{periodic:true,damageRate:41});
 if(isOriginalShadow(a)){const resistance=Math.min(100,(a.shadowBaseResist?.fire||0)+shadowBuffStat(a,'fireresist')+shadowGear(a,'res-fire')+shadowGear(a,'res-all')+allyAuraStat(a,'fireresist'));a.hp-=damage*(1-resistance/100);return;}
 originalAllyHurt(a,damage,'fire');
}
function updateOriginalBossSkills(){
 updateAndarielQuestPortal();updateCountessExplosionAudio();updateCountessChestEvent();const frame=enemyAIFrame(),currentArea=area;updateOriginalBossDeathEvents();updateBossDeathEffects();
 const targets=originalBossMissiles.length?bossUnits():[];
 for(const p of originalBossMissiles){
  const limit=Math.min(frame,p.born+p.life);for(let f=p.updated+1;f<=limit&&p.life>0;f++){
   const before=bossPoint(p),speed=p.speed*25/16/25,next={x:p.x+p.dx*speed,y:p.y+p.dy*speed};
   if(!enemyMissileLineClear(before,next)){p.life=0;break;}
   p.x=next.x;p.y=next.y;p.updated=f;
   const target=targets.find(a=>a.hp>0&&spellLineDistance(a,before,p)<actorRadius(a)+TILE/10);
   if(target){bossImpact(p,target);p.life=0;if(area!==currentArea)return;break;}
  }
  if(frame>=p.born+p.life)p.life=0;
 }
 originalBossMissiles=originalBossMissiles.filter(p=>p.life>0);
 for(const m of originalBossMakers){
  const limit=Math.min(frame,m.born+m.life);for(let f=m.updated+1;f<=limit&&m.life>0;f++){
   const next={x:m.x+m.dx*12*.75/16*TILE/5,y:m.y+m.dy*12*.75/16*TILE/5};if(!enemyMissileLineClear(m,next)){m.life=0;break;}
   m.x=next.x;m.y=next.y;m.updated=f;const key=Math.floor(m.x/(TILE/5))+','+Math.floor(m.y/(TILE/5));
   if(key!==m.lastCell){m.lastCell=key;originalBossFlames.push({owner:m.owner,x:m.x,y:m.y,level:m.level,born:f,updated:f,life:1000+m.level,damage:bossMissileDamage(m.owner,'countessfirewall',m.level).fire});}
  }
  if(frame>=m.born+m.life)m.life=0;
 }
 originalBossMakers=originalBossMakers.filter(m=>m.life>0);
 for(const flame of originalBossFlames){
  const end=Math.min(frame,flame.born+flame.life),ticks=Math.max(0,end-flame.updated);if(ticks){for(const a of bossUnits())if(dist(a,flame)<TILE/5+actorRadius(a)){bossFlameDamage(a,flame.damage*ticks);if(area!==currentArea)return;}flame.updated=end;}
  if(frame>=flame.born+flame.life)flame.life=0;
 }originalBossFlames=originalBossFlames.filter(a=>a.life>0);bossTickPoison();
}
const originalBossImages={};
function drawBossSprite(ctx,name,x,y,elapsed,dx=0,dy=1){
 const def=ORIGINAL_BOSS_MISSILE_ART[name];if(!def||typeof Image==='undefined')return false;let img=originalBossImages[name];if(!img){img=new Image();img.src=def.src;originalBossImages[name]=img;}if(!img.complete||!img.naturalWidth)return false;
 let dir=0;if(def.directions>1){const angle=Math.atan2((dx+dy)/2,dx-dy)*180/Math.PI,angles=[135,225,315,45,90,180,270,0,112.5,157.5,202.5,247.5,292.5,337.5,22.5,67.5,101.25,123.75,146.25,168.75,191.25,213.75,236.25,258.75,281.25,303.75,326.25,348.75,11.25,33.75,56.25,78.75];let best=Infinity;angles.slice(0,def.directions).forEach((a,i)=>{const delta=Math.abs(((angle-a+540)%360)-180);if(delta<best){best=delta;dir=i;}});}
 const frame=originalEffectFrame(def,elapsed),scale=.8;ctx.save();ctx.imageSmoothingEnabled=false;if(name!=='raven1'&&name!=='monstercorpseexplode'&&(!ORIGINAL_POPULATION_MISSILES[name]||ORIGINAL_POPULATION_MISSILES[name].Trans==='1'))ctx.globalCompositeOperation='lighter';if(name==='towermisttrail'||name==='towermistfade'){ctx.globalCompositeOperation='source-over';ctx.globalAlpha=(Number.isFinite(ctx.globalAlpha)?ctx.globalAlpha:1)*.5;}ctx.drawImage(img,frame*def.cell,dir*def.cell,def.cell,def.cell,Math.round(x-def.anchorX*scale),Math.round(y-def.anchorY*scale),def.cell*scale,def.cell*scale);ctx.restore();return true;
}
function drawOriginalBossSkills(ctx){drawBossDeathEffects(ctx);
 if(area.act===4)drawAct4QuestEffects(ctx);
 if(area.act4Flames?.length||area.act4DeathBlasts?.length)drawAct4Flames(ctx);
 if(area.deathMauls?.length)drawAct5DeathMauls(ctx);
 for(const blast of area.act5Detonations||[]){
  const age=enemyAIFrame()-blast.frame;
  if(age>=0){const p=project(blast.x,blast.y);drawBossSprite(ctx,blast.key,p.x,p.y,age/25);}
 }
 for(const m of originalBossMissiles){const p=project(m.x,m.y);drawBossSprite(ctx,m.name,p.x,p.y-12,(enemyAIFrame()-m.born)/25,m.dx,m.dy);}

}
function scheduleOriginalBossDeath(e){scheduleCountessDeathExplosion(e);
 if(e.pregnant){delete e.pregnant;act5HostWorm(e);}
 if(e.baseId?.startsWith('suicideminion')){
  const row=enemyAIRow(e),element=Number(row.aip1);
  const key=element===1?'suicidefireexplode':element>=2?'suicideiceexplode':'suicidecorpseexplode';
  (area.act5Detonations??=[]).push({x:e.x,y:e.y,key,frame:enemyAIFrame()+4,element,radius:Number(row.aip4)*area.navCell,damage:enemyAttackDamage(e)});
 }
 if(e.superUniqueId==='Siege Boss'&&!e.bossDeathHandled){
  e.bossDeathHandled=true;
  for(const other of area.enemies){
   if(other!==e&&other.hp>0&&!other.converted&&dist(other,e)<35*area.navCell)
    other.bossQuestDeathAt=enemyAIFrame()+25+Math.floor(Math.random()*100);
  }
  return;
 }
 if(e.bossDeathHandled||!['Blood Raven','Andariel'].includes(e.name))return;e.bossDeathHandled=true;scheduleBossDeathEffects(e);
 for(const other of area.enemies)if(other!==e&&other.hp>0&&!(other.converted>0)&&dist(other,e)<35*TILE/5&&(e.name!=='Blood Raven'||isOriginalUndead(other)))other.bossQuestDeathAt=enemyAIFrame()+(e.name==='Blood Raven'?25+Math.floor(Math.random()*100):1+Math.floor(Math.random()*50));
}
function updateOriginalBossDeathEvents(){
 if(area.deathMauls?.length)tickAct5DeathMauls(area);
 if(area.act5Detonations?.length){
  const now=enemyAIFrame();
  for(const blast of area.act5Detonations){
   if(blast.applied||now<blast.frame)continue;
   blast.applied=true;
   for(const target of bossUnits())if(dist(blast,target)<=blast.radius){
    originalAllyHurt(target,blast.damage,'physical');
    if(blast.element>0&&target.hp>0)originalAllyHurt(target,blast.damage,blast.element===1?'fire':'cold');
   }
  }
  area.act5Detonations=area.act5Detonations.filter(b=>now-b.frame<Number(ORIGINAL_POPULATION_MISSILES[b.key].Range));
 }
 const frame=enemyAIFrame();for(const e of area.enemies)if(e.hp>0&&e.bossQuestDeathAt!==undefined&&frame>=e.bossQuestDeathAt){
  if(e.nativeUninterruptible){e.bossQuestDeathAt=frame+3;continue;}delete e.bossQuestDeathAt;e.hp=0;noteEnemyDamage(e,0,'physical',true);playEnemySound(e.name,'death',e.id);
  if(!e.noReward)rollMonsterLoot(e).forEach((drop,i)=>area.drops.push({...drop,x:e.x+(i%3-1)*28,y:e.y+Math.floor(i/3)*26}));
 }
}

function originalCountessRegion(p){for(const part of area.scene?.parts||[]){const r=ORIGINAL_COUNTESS_REGIONS[part.scene.source];if(!r)continue;const x=Math.floor(p.x/TILE)-part.x,y=Math.floor(p.y/TILE)-part.y;if(x>=0&&y>=0&&x<r.cols&&y<r.rows)return r.labels[y*r.cols+x];}return -1;}

function originalBossGroundRenderObjects(){return originalBossFlames.map(f=>({...f,kind:'bossFlame',sort:f.x+f.y}));}
function drawOriginalBossGroundFlame(ctx,f,p){drawBossSprite(ctx,'countessfirewall',p.x,p.y,(enemyAIFrame()-f.born)/25);}

function preloadBossEncounterArt(e){
 if(typeof Image==='undefined')return;
 if(e.name==='Andariel'){
  for(const def of [ORIGINAL_ANDARIEL_STATES.attack,ORIGINAL_ANDARIEL_STATES.cast]){
   if(originalEnemyImages[def.src])continue;
   const img=new Image();img.src=def.src;originalEnemyImages[def.src]=img;img.decode?.().catch(()=>{});
  }
 }
 const names=e.name==='Andariel'?['andarielspray','andypoisonbolt']:e.name==='The Countess'?['monstercorpseexplode','towermisttrail','towermistfade']:[];
 for(const name of names){const def=ORIGINAL_BOSS_MISSILE_ART[name];if(!def||originalBossImages[name])continue;const img=new Image();img.src=def.src;originalBossImages[name]=img;img.decode?.().catch(()=>{});}
 if(e.name==='The Countess'&&typeof preloadOriginalEnemyDeath==='function')preloadOriginalEnemyDeath(e.name,e.baseId);
}
