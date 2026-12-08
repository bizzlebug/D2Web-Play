// Original family decisions and 25 Hz action events; navigation uses the browser's footprint-aware paths.
function enemyAIFrame(){return Math.floor(clock*25+1e-7);}
function enemyAIRow(e){
 const baseId=e.baseId||d2MonsterXPProfile(e)?.baseId,row=ORIGINAL_NATIVE_SKILL_DATA.monsters[baseId]||{};
 if(!e.spawnArea||!act5Difficulty())return row;
 if(e.act4AIRow)return e.act4AIRow;
 const input=act4CombatInputs(baseId,e.spawnArea);
 return input?(e.act4AIRow={...row,...input.row.ai}):row;
}
function enemyAIChance(percent){return Math.random()*100<Number(percent||0);}
function enemyAIIdle(e,ticks){e.enemyMove=null;e.enemyPath=[];e.aiThinkAt=enemyAIFrame()+Math.max(1,ticks);}
const missileDoorCache=new WeakMap();
function enemyMissileLineClear(a,b,mask=4){
 const cell=area.navCell||TILE/5,steps=Math.max(1,Math.ceil(dist(a,b)/(cell/2)));
 // Sweep the complete segment, including steps shorter than a collision cell.
 const objects=area.objects||[];let cached=missileDoorCache.get(objects);
 if(!cached||cached.length!==objects.length){cached={length:objects.length,doors:objects.filter(o=>o.type==='door')};missileDoorCache.set(objects,cached);}
 for(const door of cached.doors){
  if(door.open)continue;
  let enter=0,leave=1;
  for(const [axis,size] of [['x',door.sizeX],['y',door.sizeY]]){
   const half=(size||1)*TILE/10,delta=b[axis]-a[axis],offset=door[axis]-a[axis];
   if(!delta){if(Math.abs(offset)>half)leave=-1;continue;}
   const u=(offset-half)/delta,v=(offset+half)/delta;
   enter=Math.max(enter,Math.min(u,v));leave=Math.min(leave,Math.max(u,v));
  }
  if(enter<=leave)return false;
 }
 for(let i=1;i<=steps;i++){const x=a.x+(b.x-a.x)*i/steps,y=a.y+(b.y-a.y)*i/steps;
  if(area.nativeCollisionFlags){const xx=Math.floor(x/cell),yy=Math.floor(y/cell),k=yy*area.navCols+xx;if(xx<0||yy<0||xx>=area.navCols||yy>=area.navRows||(area.nativeCollisionFlags[k]&mask)||(mask===1&&area.navGrid[k]))return false;}
  else if(!passable(x,y))return false;
 }return true;
}
function enemyMeleeReach(e,target){return Math.max(18,actorRadius(e)+actorRadius(target)+TILE/5);}
function enemyAITarget(e,active=null){
 let candidates=e.converted>0?area.enemies.filter(a=>a!==e&&a.hp>0&&!(a.converted>0)):[hero,partner,merc,...summons.filter(s=>!s.trap&&!s.untargetable),...(active?.converted||area.enemies).filter(a=>a!==e&&a.hp>0&&a.converted>0)];
 candidates=candidates.filter(a=>a&&a.hp>0&&!a.dead&&!inSeamTown(a));
 if(!(e.converted>0)){
  const attracted=(active?.attracted||area.enemies.filter(a=>a.hp>0&&a.curse?.name==='Attract')).filter(a=>a!==e&&a.hp>0&&a.curse?.name==='Attract'&&dist(a,e)<(combatSkill('Attract',a.curse.rank).radiusSubtiles||6)*TILE/5);
  if(attracted.length)candidates=attracted;else if(e.curse?.name==='Confuse')candidates.push(...area.enemies.filter(a=>a!==e&&a.hp>0));
  if(e.taunt>0&&candidates.includes(hero))return hero;
 }
 return candidates.sort((a,b)=>dist(a,e)-dist(b,e))[0]||null;
}
function enemyAnimationTiming(e,mode='A1'){
 const id=e.baseId||d2MonsterXPProfile(e)?.baseId,records=ORIGINAL_ENEMY_AI_TIMING[id]||{};
 const sequence=['seq_firehit','seq_mosquitoskill','seq_froghidden'].includes(mode)?ACT23_COMBAT.sequences[mode]:null;
 const sequenceTiming=sequence&&{frames:sequence.length,rate:records[sequence[0][0]]?.rate||256,events:sequence.flatMap((f,i)=>f[2]?[{frame:i,type:f[2]}]:[])};
 const record=records[mode]||sequenceTiming||ORIGINAL_ENEMY_AI_TIMING[mode]||records.A1||{frames:10,rate:256,events:[{frame:5,type:1}]};
 const slow=mode==='GH'||mode==='DT'?0:originalEnemySpeedPercent(e,mode)/100-1;
 const rate=Math.max(1,Math.trunc(record.rate*(mode==='GH'?.5:Math.max(.15,1+slow)))),schedule=shadowNativeAnimationSchedule(record.frames,rate,Array.from({length:record.frames},(_,i)=>record.events?.find(a=>a.frame===i)?.type||0));
 return {record,rate,mode,duration:schedule.endTicks/25,endTicks:schedule.endTicks,events:schedule.events.filter(a=>[1,2,4].includes(a.type)),eventTicks:schedule.events.filter(a=>[1,2,4].includes(a.type)).map(a=>a.tick)};
}
function cancelEnemyAction(e){if(e.bossNestActive){e.bossNestActive=false;e.nativeUninterruptible=false;}e.enemyAction=null;e.enemyMove=null;e.enemyPath=[];e.attackStarted=undefined;}
function noteEnemyDamage(e,damage,element,periodic,context={}){
 if(e.hp<=0&&e.monsterMods?.includes(18))(area.enchantedEvents??=[]).push({owner:e,missile:"coldunique",at:enemyAIFrame()+4});
 if(e.hp<=0&&e.monsterMods?.includes(9))(area.act4DeathBlasts??=[]).push({owner:e,at:enemyAIFrame()+4});
 if(e.hp<=0){e.deathAt=clock;preloadOriginalEnemyDeath(e.name,e.baseId);cancelEnemyAction(e);scheduleOriginalBossDeath(e);return;}
 if(periodic||damage<1||element==='poison'||element==='poisonTick'||e.frozen>0||e.nativeUninterruptible)return;
 const id=d2MonsterXPProfile(e).baseId,records=ORIGINAL_ENEMY_AI_TIMING[id];if(!records?.GH||!ORIGINAL_ENEMY_AI_BODY[id]?.canGH)return;
 if(!(e.stun>0)&&!originalHitRecoveryRoll(damage,e.maxhp,context.hitClass))return;
 if(e.monsterMods?.includes(17))(area.enchantedEvents??=[]).push({owner:e,missile:'lightunique',at:enemyAIFrame()+2});
 cancelEnemyAction(e);e.enemySpawnUntil=0;const timing=enemyAnimationTiming(e,'GH');e.enemyRecoveryStarted=clock;e.enemyRecoveryTiming=timing;e.enemyRecoveryUntil=enemyAIFrame()+timing.endTicks;e.aiThinkAt=e.enemyRecoveryUntil+Number(enemyAIRow(e).aidel||15);
}
function prepareEnemyAI(a){
 for(const e of a.enemies){if(isOriginalActBoss(e)){bossHome(e);if(typeof preloadBossEncounterArt==='function')preloadBossEncounterArt(e);}cancelEnemyAction(e);e.aiThinkAt=enemyAIFrame()+1;e.enemyRecoveryUntil=0;}
 if(a.enemyGroupsLinked)return;a.enemyGroupsLinked=true;
 // Browser map spawns lack native minion GUID links; assign a stable nearby shaman once.
 const shamans=a.enemies.filter(e=>enemyAIRow(e).AI==='FallenShaman');
 for(const e of a.enemies)if(enemyAIRow(e).AI==='Fallen'&&!e.boss&&!e.shamanOwner){const owner=shamans.filter(s=>dist(s,e)<=Number(enemyAIRow(s).aip4||24)*TILE/5).sort((x,y)=>dist(x,e)-dist(y,e))[0];if(owner)e.shamanOwner=owner.id;}
}
function startEnemyAction(e,target,mode='A1',kind='melee',resolve=null){
 const timing=enemyAnimationTiming(e,mode),frame=enemyAIFrame();
 beginAttackAnimation(e,target,kind);e.enemyVisualMode=mode;e.enemyVisualTiming=timing;e.attackDuration=timing.duration;e.walking=false;e.enemyMove=null;e.enemyPath=[];
 e.enemyAction={target,mode,kind,start:frame,events:timing.events.length?timing.events:[{tick:Math.max(1,Math.floor(timing.endTicks/2)),frame:0,type:1}],eventIndex:0,at:frame+(timing.eventTicks[0]??Math.max(1,Math.floor(timing.endTicks/2))),end:frame+timing.endTicks,resolve,emitted:false};
 e.aiThinkAt=frame+timing.endTicks+Number(enemyAIRow(e).aidel||15);e.cool=0;return e.enemyAction;
}
function enemyAttackDamage(e,mode='A1'){
 const data=e.combatProfile?.attacks[mode]||e.combatProfile?.attacks.A1;
 let damage=data?Math.floor(data.min+Math.random()*(data.max-data.min+1))*(1+(e.combatProfile.damagePercent||0)/100):(e.boss?5:1)+e.level*.4;
 if(e.bloodlustUntil>enemyAIFrame())damage*=1+Number(ACT5_ENEMY_DATA.overseerSkills['Overseer Whip'].Param6)/100;
 if(area.act===4||act5Difficulty())damage*=1+act4AuraStat(e,'damagepercent')/100;
 if(enemyAIChance(e.combatProfile?.criticalChance||0))damage*=2;
 if(e.curse)damage*=1+(originalSkillBehavior(e.curse.name,e.curse.rank||1,hero.skills).auraStats.find(s=>s.stat==='damagepercent')?.value||0)/100;
 return damage;
}
function resolveEnemyMelee(e,target,mode){
 if(!target||target.hp<=0||target.dead||inSeamTown(target)||dist(e,target)>enemyMeleeReach(e,target)+TILE/5||!enemyMissileLineClear(e,target,1))return;
 const data=e.combatProfile?.attacks[mode]||e.combatProfile?.attacks.A1,defense=target===hero?(hero.running?0:originalDefense()):area.enemies.includes(target)?originalMonsterDefense(target):allyShoutDefense(target),ar=data?data.attackRating*(1+((e.combatProfile.attackRatingPercent||0)+(area.act===4?act4AuraStat(e,'item_tohit_percent'):0))/100):30+e.level*15;
 const chance=Math.max(.05,Math.min(.95,2*ar/Math.max(1,ar+defense)*e.level/(e.level+(target.level||hero.level))));if(!(target===hero&&hero.running)&&Math.random()>chance)return;
 const damage=enemyAttackDamage(e,mode);playEnemySound(e.name,'weapon',e.id);const landed=originalAllyHurt(target,damage,'physical',{ranged:false,hitClass:ORIGINAL_COMBAT_BODY?.[d2MonsterXPProfile(e).baseId]?.hitClass});if(landed===false)return;
 if((area.act===4||e.monsterMods?.length)&&target.hp>0){act4ApplyMeleeElements(e,target);if(target.act4Curse?.effect==='leech'&&target.act4Curse.end>enemyAIFrame())e.hp=Math.min(e.maxhp,e.hp+damage*target.act4Curse.eventPercent/100);}
 const thorns=target===hero?currentAuraStat('thorns_percent')+originalSpiritStat(hero,'thorns_percent'):allyAuraStat(target,'thorns_percent')+originalSpiritStat(target,'thorns_percent');if(thorns)hit(e,damage*thorns/100,'physical',false,target);
 if(e.curse?.name==='Iron Maiden')hit(e,damage*(originalSkillBehavior('Iron Maiden',e.curse.rank||1,hero.skills).calculations[0]||0)/100,'physical',false,target);
 if(target===hero){if(hero.buffs['Frozen Armor'])e.stun=1;if(hero.buffs['Shiver Armor']){e.slow=3;hit(e,rollRange(combatSkill('Shiver Armor').elementalDamage),'cold');}}
 return true;
}
function enemySetMove(e,target,options={}){e.enemyMove={target,...options};e.enemyPath=[];e.enemyRepath=0;e.aiThinkAt=enemyAIFrame()+15;}
function enemyWander(e,radius=3){const angle=Math.random()*Math.PI*2;enemySetMove(e,{x:e.x+Math.cos(angle)*radius*TILE/5,y:e.y+Math.sin(angle)*radius*TILE/5},{stop:2});}
function updateEnemyMovement(e,dt){
 const move=e.enemyMove;if(!move)return;const target=move.target;if(!target||target.hp!==undefined&&target.hp<=0){e.enemyMove=null;return;}
 const stop=move.stop??enemyMeleeReach(e,target);if(dist(e,target)<=stop&&enemyMissileLineClear(e,target,1)&&(!move.needsFiringLane||enemyMissileLineClear(e,target))){e.enemyMove=null;return;}
 e.enemyRepath=(e.enemyRepath||0)-dt;
 if(e.enemyRepath<=0){e.enemyPath=findPath(target,e);e.enemyRepath=.6;}
 while(e.enemyPath?.length&&dist(e,e.enemyPath[0])<TILE/10)e.enemyPath.shift();const point=e.enemyPath?.[0];if(!point||inSeamTown(point))return;
 const d=dist(e,point);if(!d)return;const row=enemyAIRow(e),base=Number(move.run?row.Run:row.Velocity)||3;
 const speed=base*95/6*(move.multiplier||1)*originalEnemySpeedPercent(e,'WL')/100;
 const step=Math.min(d,speed*dt),before={x:e.x,y:e.y},vx=(point.x-e.x)/d,vy=(point.y-e.y)/d;moveTo(e,e.x+vx*step,e.y+vy*step);
 // All melee actors pursue the same target cell. Route around a blocking ally
 // instead of repeatedly walking into it and forming a stationary queue.
 if(dist(e,before)<step*.15){
  const side=e.enemyAvoidSide??=(hash(String(e.id))%2?1:-1);
  for(const angle of [side*Math.PI/4,-side*Math.PI/4,side*Math.PI/2,-side*Math.PI/2]){
   const nx=before.x+(vx*Math.cos(angle)-vy*Math.sin(angle))*step,ny=before.y+(vx*Math.sin(angle)+vy*Math.cos(angle))*step;
   if(inSeamTown({x:nx,y:ny})||!canStepAroundActors(e,nx,ny))continue;moveTo(e,nx,ny);break;
  }
 }
}
function enemyCorpseDead(e){return originalCorpseAvailable(e);}
function enemyShamanCorpse(e){
 const row=enemyAIRow(e),radius=Number(row.aip4||24)*TILE/5;
 return area.enemies.filter(a=>a!==e&&enemyCorpseDead(a)&&!a.boss&&!a.combatProfile?.unique&&!a.combatProfile?.champion&&dist(e,a)<=radius&&enemyMissileLineClear(e,a)&&/^fallen|^fallenshaman/.test(d2MonsterXPProfile(a).baseId)&&((e.boss&&!e.combatProfile?.champion)||a.shamanOwner===e.id)).sort((a,b)=>dist(e,a)-dist(e,b))[0]||null;
}
function enemyResurrect(e,corpse){
 if(!area.enemies.includes(corpse)||!enemyCorpseDead(corpse)||(e&&!enemyMissileLineClear(e,corpse))||!actorTerrainPassable(corpse,corpse.x,corpse.y))return;
 if([hero,partner,merc,...summons,...area.enemies].some(a=>a&&a!==corpse&&a.hp>0&&dist(a,corpse)<actorRadius(a)+actorRadius(corpse)))return;
 corpse.hp=corpse.maxhp;corpse.noReward=true;corpse.deathAt=undefined;corpse.used=false;corpse.poisonTime=corpse.poison=corpse.stun=corpse.frozen=corpse.slow=0;cancelEnemyAction(corpse);const rise=ORIGINAL_ENEMY_RECOVERY_ART[d2MonsterXPProfile(corpse).baseId]?.states.S1;corpse.enemySpawnStarted=clock;corpse.enemySpawnUntil=rise?enemyAIFrame()+shadowNativeAnimationSchedule(rise.frames,rise.rate,[]).endTicks:0;corpse.aiThinkAt=Math.max(enemyAIFrame(),corpse.enemySpawnUntil)+15;playEnemySound(corpse.name,'raise',corpse.id);
}
function enemyFallenFear(e,target){
 const corpse=area.enemies.slice().filter(a=>a!==e&&a.hp<=0&&a.deathAt!==undefined).sort((a,b)=>b.deathAt-a.deathAt).slice(0,4).find(a=>e.enemyFearSeen?.get(a)!==a.deathAt&&clock<a.deathAt+enemyAnimationTiming(a,'DT').duration&&dist(e,a)<15*TILE/5);
 if(!corpse)return false;(e.enemyFearSeen??=new Map()).set(corpse,corpse.deathAt);e.enemyPostFlee=true;const dir=spellDirection(target,e);enemySetMove(e,{x:e.x+dir.x*12*TILE/5,y:e.y+dir.y*12*TILE/5},{multiplier:1.5,stop:2});return true;
}
function decideEnemyAI(e,target){
 const row=enemyAIRow(e),family=row.AI||'Melee',distance=dist(e,target),combat=distance<=enemyMeleeReach(e,target)&&enemyMissileLineClear(e,target,1),param=n=>Number(row['aip'+n]||0),melee=(chance=100,choice=100)=>{if(enemyAIChance(chance)){const mode=enemyAIChance(choice)?'A1':'A2';startEnemyAction(e,target,mode);playEnemySound(e.name,'attack',e.id);return true;}return false;};
 if(typeof decideAct5EnemyAI==='function' && e.spawnArea?.startsWith('zone') && decideAct5EnemyAI(e,target))return;
 if(area.act>=2 && typeof decideAct4EnemyAI==='function' && (area.act===4||sharedCampaignFamilies.has(family)) && decideAct4EnemyAI(e,target))return;
 if(e.flee>0){const dir=spellDirection(e.fleeSource||target,e);enemySetMove(e,{x:e.x+dir.x*12*TILE/5,y:e.y+dir.y*12*TILE/5},{multiplier:1.5,stop:2});return;}
 if(e.taunt>0){if(combat)melee();else enemySetMove(e,target);return;}
 if(family==='Fallen'){
  if(enemyFallenFear(e,target))return;
  if(!combat){if(distance<=param(2)*TILE/5)enemySetMove(e,target);else if(enemyAIChance(30))enemyWander(e);else enemyAIIdle(e,10);return;}
  if(melee(e.enemyPostFlee?100:param(3),param(4))){e.enemyPostFlee=false;return;}enemyAIIdle(e,10);return;
 }
 if(family==='Skeleton'){if(combat){if(!melee(param(3),param(4)))enemyAIIdle(e,param(2));}else if(enemyAIChance(param(1)))enemySetMove(e,target);else enemyAIIdle(e,param(2));return;}
 if(family==='Zombie'){if(combat)melee(100,param(4));else if(areaId==='burial'||[3,19].includes(e.nativeAIState)||distance<param(2)*TILE/5&&enemyAIChance(param(1)))enemySetMove(e,target,{run:true});else enemyWander(e);return;}
 if(family==='FallenShaman'){
  if(combat&&melee(param(3)))return;
  const corpse=enemyShamanCorpse(e);if(corpse&&enemyAIChance(param(1))){startEnemyAction(e,corpse,'SHAMAN_SEQUENCE','cast',()=>enemyResurrect(e,corpse));playEnemySound(e.name,'cast',e.id);return;}
  if(distance<param(5)*TILE/5&&enemyMissileLineClear(e,target)&&enemyAIChance(param(2))){startEnemyAction(e,target,'SHAMAN_SEQUENCE','cast',()=>{if(target.hp>0&&!inSeamTown(target)&&enemyMissileLineClear(e,target))shoot(e,target,2+e.level*.4,'fire',{enemy:true,enemyTarget:target,speed:170});});playEnemySound(e.name,'cast',e.id);return;}
  if(enemyAIChance(param(3)))enemyWander(e);else enemyAIIdle(e,10);return;
 }
 if(family==='Brute'){if(combat){if(!melee(param(3),param(4)))enemyAIIdle(e,15);}else enemySetMove(e,target,{multiplier:1+(100-Math.max(40,e.hp/e.maxhp*100))/100});return;}
 if(family==='Smith'){if(combat)melee();else enemySetMove(e,target,{multiplier:1+(100-e.hp/e.maxhp*100)/200});return;}
 if(family==='Griswold'){if(combat){if(!melee(80))enemyAIIdle(e,10);}else if(enemyAIChance(50))enemySetMove(e,target);else enemyAIIdle(e,10);return;}
 if(decideOriginalBossAI(e,target))return;
 if(decidePopulationAI(e,target))return;
 // Unimplemented custom monster families retain native-timed melee fallback.
 if(combat)melee();else enemySetMove(e,target);
}
function updateOriginalEnemyAI(dt){
 if((area.act===4||area.enchantedEvents?.length||area.act4DeathBlasts?.length||(act5Difficulty()&&act4AuraSources().length)||area.act4Breathers?.size||hero.act4ManaCurse) && typeof tickAct4Combat==='function')tickAct4Combat(area);
 if(area.act5Throne && typeof tickAct5Throne==='function')tickAct5Throne(area);
 const frame=enemyAIFrame(),active={converted:area.enemies.filter(e=>e.hp>0&&e.converted>0),attracted:area.enemies.filter(e=>e.hp>0&&e.curse?.name==='Attract')},nearbyTargets=[hero,partner,merc,...summons,...active.converted,...active.attracted].filter(a=>a&&a.hp>0);
 tickRegionalEffects(frame);
 for(const e of area.enemies){
  if(e.hp<=0){if(e.enemyAction)cancelEnemyAction(e);if(e.reanimateAs!=null)raiseItemMinion(e);continue;}
  if(e.spiderLayUntil>frame)trackSpiderLay(e,frame);
  if(e.mountId)syncMountedImp(e);
  updateMonsterRecovery(e,dt);if(e.hp<=0)continue;
  const wasStunned=e.stun>0,wasConverted=e.converted>0;if(wasStunned&&e.enemyAction&&!e.nativeUninterruptible)cancelEnemyAction(e);
  e.cool=Math.max(0,(e.cool||0)-dt);for(const key of ['slow','frozen','taunt','slowMissiles','stun','flee','blind','converted'])e[key]=Math.max(0,(e[key]||0)-dt);
  if(!(e.flee>0))delete e.fleeSource;
  if(wasConverted&&!(e.converted>0))cancelEnemyAction(e);
  if(e.poisonTime>0){const time=Math.min(dt,e.poisonTime);e.poisonTime-=time;hit(e,e.poison*time,'poisonTick',true);if(e.hp<=0)continue;}
  if(e.taunt>0&&e.curse?.name!=='Taunt')e.taunt=0;
  if(e.curse){e.curse.time-=dt;if(e.curse.time<=0)e.curse=null;}
  if(e.stun>0&&!e.nativeUninterruptible){if(e.enemyAction)cancelEnemyAction(e);e.aiThinkAt=frame+1;continue;}
  if(frame<(e.enemySpawnUntil||0))continue;
  const action=e.enemyAction;
  if(action){refreshEnemyActionSpeed(e,action,frame);
   while(e.enemyAction===action&&action.eventIndex<action.events.length&&frame>=action.start+action.events[action.eventIndex].tick){const event=action.events[action.eventIndex++];action.emitted=true;if(action.resolve)action.resolve(action,event);else resolveEnemyMelee(e,action.target,action.mode);if(hero.dead)return;}
   if(e.hp<=0||e.enemyAction!==action)continue;
   if(frame<action.end)continue;e.enemyAction=null;
  }
  if(frame<(e.enemyRecoveryUntil||0))continue;
  if(!isOriginalActBoss(e)&&!(e.converted>0)&&e.curse?.name!=='Confuse'&&!nearbyTargets.some(a=>dist(a,e)<400)){e.enemyMove=null;continue;}
  const target=enemyAITarget(e,active);if(!target){e.enemyMove=null;continue;}
  if(e.name==='Andariel'&&!e.encounterAwake){if(dist(e,target)>300||!enemyMissileLineClear(e,target)){e.enemyMove=null;continue;}e.encounterAwake=true;}
  if(e.blind>0&&dist(e,target)>enemyMeleeReach(e,target)){e.enemyMove=null;continue;}
  if(!isOriginalActBoss(e)&&dist(e,target)>300&&!(e.taunt>0)){e.enemyMove=null;continue;}
  if(!e.encounterPlayed&&enemyEncounterAudible(e,target)){if(!enemySound(e.name,'encounter')||playEnemySound(e.name,'encounter',e.id))e.encounterPlayed=true;}
  if(e.cool<=0&&frame>=(e.aiThinkAt||0))decideEnemyAI(e,target);
  if(!e.enemyAction)updateEnemyMovement(e,dt);
 }
}

// Connected areas contain distant bosses; their taunts belong to nearby encounters.
function enemyEncounterAudible(enemy,target){return !inSeamTown(target)&&dist(enemy,target)<=300&&enemyMissileLineClear(enemy,target);}
