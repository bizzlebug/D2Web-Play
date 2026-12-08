function populationMissileMotion(record){return {speed:Number(record.Vel||14)*.75*TILE/5*25/16,life:Number(record.Range||40)/25};}
function populationMissileReach(record){const motion=populationMissileMotion(record);return motion.speed*Math.max(0,motion.life-1/25);}
// Native bodies, attack markers and projectile records; family decisions are
// browser adaptations pending the remaining original AI/modifier port.
function populationMissileAttack(e,target,mode,missile){
 const record=ORIGINAL_POPULATION_MISSILES[missile];if(!record)return false;
 startEnemyAction(e,target,mode,'ranged',()=>{
  if(target.hp<=0||inSeamTown(target)||!enemyMissileLineClear(e,target))return;
  const row=enemyAIRow(e),parts={physical:record.SrcDamage?enemyAttackDamage(e)*Number(record.SrcDamage)/128:bossRollRaw(record,'MinDamage','MaxDamage','MinLevDam','MaxLevDam',1)*2**Number(record.HitShift||8)/256};
  for(let i=1;i<=3;i++)if(row['El'+i+'Mode']===mode&&enemyAIChance(row['El'+i+'Pct'])){
   const type=({fire:'fire',ltng:'lightning',cold:'cold',pois:'poison'})[row['El'+i+'Type']];if(!type)continue;
   const ratios=act5Difficulty()?ACT4_COMBAT_DATA.difficulties[act5Difficulty()].ratios:D2_MONSTER_COMBAT.levels;
   const scale=Number(row.noRatio)?1:(ratios[e.level]?.DM||0)/100,min=Math.trunc(Number(row['El'+i+'MinD']||0)*scale),max=Math.trunc(Number(row['El'+i+'MaxD']||0)*scale);parts[type]=min+Math.floor(Math.random()*(max-min+1));if(type==='poison')parts.poisonFrames=Number(row['El'+i+'Dur']||0);
  }
  // Missile elemental values supplement native monster-source damage.
  if(missile==='vampirefireball'){parts.physical=0;parts.fire=bossRollRaw(record,'EMin','Emax','MinELev','MaxELev',bossMissileLevel(e,'VampireFireball'));}
  if(/^mummy(?:[1-4]|ex)$/.test(missile)||missile==='unholybolt1'){
   const element=missile==='unholybolt1'?'magic':'poison';
   parts[element]=bossRollRaw(record,'EMin','Emax','MinELev','MaxELev',1)*2**Number(record.HitShift||0)/(element==='poison'?1:256);
   if(element==='poison')parts.poisonFrames=Number(record.ELen);
  }
  shoot(e,target,0,'physical',{enemy:true,enemyTarget:target,owner:e,nativeMissile:missile,nativeDamage:e.monsterMods?.length?act4AttackElements(e,parts,record):parts,nativeMode:mode,born:clock,...populationMissileMotion(record)});
 });playEnemySound(e.name,'attack',e.id);return true;
}
function populationMissileImpact(b,target){
 const record=ORIGINAL_POPULATION_MISSILES[b.nativeMissile],e=b.owner;
 if(record.NextHit==='1'&&!acceptMissileHit(target,Number(record.NextDelay)))return;
 if(b.nativeMissile==='baal inferno' && target===hero && hero.mp>0){
  const percent=Math.max(1,Math.min(100,Number(record.sHitPar1)));
  hero.mp=Math.max(0,hero.mp-Math.max(1/256,Math.floor(hero.mp*256*percent/100)/256));
 }
 if(record.ToHit==='1'){
  const mode=b.nativeMode||'A1',attack=e.combatProfile?.attacks[mode],row=act23BossRows.get(e.baseId)||enemyAIRow(e),levelStats=D2_MONSTER_COMBAT.levels[e.level];
  const baseRating=attack?.attackRating??Math.trunc(Number(row[mode+'TH']||0)*(row.noRatio==='1'?1:Number(levelStats?.TH||0)/100));
  const ar=baseRating*(1+(e.combatProfile?.attackRatingPercent||0)/100),defense=target===hero?(hero.running?0:originalDefense()):allyShoutDefense(target),chance=Math.max(.05,Math.min(.95,2*ar/Math.max(1,ar+defense)*e.level/(e.level+(target.level||hero.level))));if(Math.random()>chance)return;
 }
 const current=area;for(const type of ['physical','fire','lightning','cold','magic'])if(b.nativeDamage[type]>0){if(originalAllyHurt(target,b.nativeDamage[type],type,{ranged:true})===false||area!==current||target.hp<=0)return;}
 if(b.nativeDamage.poison>0)bossApplyPoison(target,b.nativeDamage.poison/256,b.nativeDamage.poisonFrames);
 if((area.act>=2&&area.act<=4)||b.nativeDamage.chillFrames||b.nativeDamage.manaDrain)act4MissileStatus(b,target);
}
function decideGreaterMummyAI(e,target,row,distance,combat){
 const cell=TILE/5;
 if(combat&&enemyAIChance(row.aip1)){startEnemyAction(e,target,'A1');return;}
 if(distance<5*cell&&enemyMissileLineClear(e,target)&&enemyAIChance(row.aip1)&&populationMissileAttack(e,target,'A2',row.MissA2))return;
 const radament=e.baseId==='radament';
 const allies=area.enemies.filter(a=>{
  const mon=ACT23_COMBAT.populationMonsters[a.baseId];
  return a!==e&&!a.converted&&(mon?.lUndead==='1'||radament&&mon?.hUndead==='1')&&
   (radament&&!act5Difficulty()||!a.unique&&!a.superUnique)&&dist(a,e)<=(Number(row.aip5)+(radament?10:0))*cell;
 });
 const wounded=allies.find(a=>a.hp>0&&a.hp<a.maxhp);
 if(wounded&&enemyAIChance(row.aip3)){
  startEnemyAction(e,wounded,'S1','cast',()=>{if(wounded.hp>0&&!wounded.converted)wounded.hp=wounded.maxhp;});return;
 }
 const fallen=allies.find(enemyCorpseDead);
 if(fallen&&enemyAIChance(row.aip2)){startEnemyAction(e,fallen,'S1','cast',()=>enemyResurrect(e,fallen));return;}
 if(enemyAIChance(row.aip4)&&enemyMissileLineClear(e,target)&&populationMissileAttack(e,target,'S1','unholybolt1'))return;
 if(!allies.length||enemyAIChance(50))enemySetMove(e,target);else enemyAIIdle(e,6);
}
function decideFetishShaman(e,target,row,range){
 if(e.act4Breath)return;
 const param=n=>campaignAIParam(row,n),rank=Number(row.Sk1lvl)+Number(ACT4_COMBAT_DATA.difficulties[act5Difficulty()].rules.MonsterSkillBonus);
 if(range<rank&&!e.fetishCast){
  e.fetishCast=true;
  for(const ally of area.enemies)if(ally.packOwner===e.id&&ally.hp>0)ally.fetishCommand={target,attack:true};
  campaignMonsterCast(e,target,1);return;
 }
 e.fetishCast=false;
 let corpse,closest=param(5)*area.navCell;
 for(const ally of area.enemies){
  if(!enemyCorpseDead(ally)||ally.converted||(!param(2)&&ally.packOwner!==e.id)||param(2)<3&&(ally.combatProfile?.unique||ally.combatProfile?.champion))continue;
  const base=ACT23_COMBAT.populationMonsters[ally.baseId]?.BaseId;
  if(base!=='fetish1'&&(base!=='fetishblow1'||param(2)===1))continue;
  const d=dist(e,ally);if(d<=closest){corpse=ally;closest=d;}
 }
 if(corpse&&enemyAIChance(param(1))){
  if(closest<param(3)*area.navCell)campaignMonsterCast(e,corpse,3);else enemySetMove(e,corpse);
 }else if(enemyAIChance(param(4)))enemySetMove(e,target);else enemyAIIdle(e,10);
}
function decideDartOrJavelin(e,target,row,range,combat){
 const cell=area.navCell,clear=enemyMissileLineClear(e,target),param=n=>campaignAIParam(row,n);
 const retreat=steps=>{
  const d=spellDirection(target,e),p={x:e.x+steps*cell*d.x,y:e.y+steps*cell*d.y};
  if(!actorAreaWalkable(area,p.x,p.y,e))return false;
  enemySetMove(e,p,{stop:cell});return true;
 };
 if(row.AI==='PantherJavelin'){
  if(range<8&&enemyAIChance(param(4))&&retreat(16))return;
  if(range>param(6)-6&&enemyAIChance(param(1))){enemySetMove(e,target);return;}
  if(clear&&range<param(6)){
   if(enemyAIChance(param(2)))populationMissileAttack(e,target,'A1',row.MissA1);
   else enemyAIIdle(e,param(5));
   return;
  }
  let nearest;
  for(const other of area.enemies)if(other!==e&&other.hp>0&&act23BossRows.get(other.baseId)?.BaseId===row.BaseId&&(!nearest||dist(other,e)<dist(nearest,e)))nearest=other;
  if(nearest&&dist(nearest,e)>param(3)*cell)enemySetMove(e,nearest);else enemyAIIdle(e,param(5));
  return;
 }
 if(e.fetishCommand){const command=e.fetishCommand;e.fetishCommand=null;if(command.target.hp>0&&enemyMissileLineClear(e,command.target)){populationMissileAttack(e,command.target,'A1',row.MissA1);return;}}
 if(!combat&&range>param(1)){enemySetMove(e,target,{multiplier:1.5});return;}
 if((combat||range<6)&&enemyAIChance(param(2)))e.dartState=2;
 if(e.dartState===2){
  if(range<=12&&retreat(14))return;
  e.dartState=0;e.dartAttacks=0;
  if(range>12){enemyAIIdle(e,10);return;}
 }else if(e.dartState===1){
  e.dartState=0;e.dartAttacks=0;enemySetMove(e,target,{multiplier:1.5});return;
 }
 e.dartAttacks=(e.dartAttacks||0)+1;
 if(e.dartAttacks>3+Math.floor(Math.random()*3)){e.dartState=1;e.dartAttacks=0;}
 if(clear)populationMissileAttack(e,target,'A1',row.MissA1);else enemySetMove(e,target,{needsFiringLane:true});
}
function decidePopulationAI(e,target){
 const row=enemyAIRow(e),family=row.AI,distance=dist(e,target),combat=distance<=enemyMeleeReach(e,target)&&enemyMissileLineClear(e,target,1);
 if(area.act>=2&&decideRegionalMonster(e,target,family,distance/area.navCell,combat))return true;
 if(area.act>=2&&decideLaterMonster(e,target,family,distance,combat))return true;
 if(family==='FetishShaman'){decideFetishShaman(e,target,act23BossRows.get(e.baseId),distance/area.navCell);return true;}
 if(family==='PantherJavelin'||family==='FetishBlowgun'){decideDartOrJavelin(e,target,act23BossRows.get(e.baseId),distance/area.navCell,combat);return true;}
 if(area.act>=2&&typeof campaignVampireAI==='function'&&campaignVampireAI(e,target))return true;
 if(typeof campaignPriestAI==='function'&&campaignPriestAI(e,target))return true;
 if(family==='GreaterMummy'||e.name==='Radament'){const native=act23BossRows.get(e.baseId)||row;const params={...native};for(let n=1;n<=5;n++)params['aip'+n]=campaignAIParam(native,n);decideGreaterMummyAI(e,target,params,distance,combat);return true;}
 if(['QuillRat','CorruptArcher','SkeletonBow','SkeletonMage','Bighead','Vampire'].includes(family)){
  if(combat&&['QuillRat','Bighead','Vampire'].includes(family)){startEnemyAction(e,target,'A1');playEnemySound(e.name,'attack',e.id);return true;}
  const mode=row.MissA1?'A1':row.MissA2?'A2':'SC',missile=row['Miss'+mode]||(family==='Vampire'?'vampirefireball':null);
  const record=ORIGINAL_POPULATION_MISSILES[missile],reach=record?Math.min(24*TILE/5,populationMissileReach(record)):24*TILE/5;
  if(distance<reach&&enemyMissileLineClear(e,target)){
   if(distance<4*TILE/5&&['CorruptArcher','SkeletonBow','SkeletonMage'].includes(family)&&enemyAIChance(row.aip3||30)){const d=spellDirection(target,e);enemySetMove(e,{x:e.x+d.x*5*TILE/5,y:e.y+d.y*5*TILE/5},{stop:2});}
   else if(!populationMissileAttack(e,target,mode,missile))enemyAIIdle(e,15);
  }else enemySetMove(e,target,{stop:Math.min(10*TILE/5,reach*.75),needsFiringLane:true});return true;
 }
 if(family==='FoulCrowNest'){
  // Fixed nest stays anchored; children are capped for its entire lifetime.
  const limit=Number(row.aip3||6);if((e.nestChildren||0)>=limit){enemyAIIdle(e,25);return true;}
  startEnemyAction(e,target,'S1','cast',()=>{
   if((e.nestChildren||0)>=limit)return;
   const baseId=row.spawn,childRow=ORIGINAL_NATIVE_SKILL_DATA.monsters[baseId];if(!childRow)return;
   const name=D2_ACT1_POPULATIONS.monsters[baseId]?.name||childRow.NameStr.replace(/([a-z])([A-Z])/g,'$1 $2');
   for(let i=0;i<8;i++){const angle=i*Math.PI/4,p={x:e.x+Math.cos(angle)*4*TILE/5,y:e.y+Math.sin(angle)*4*TILE/5},child=makeEnemy(name,p,e.level,false,{baseId,spawnArea:e.spawnArea||areaId});if(!actorTerrainPassable(child,p.x,p.y)||!canStepAroundActors(child,p.x,p.y))continue;child.zone=e.zone;child.spawnArea=e.spawnArea;child.packOwner=e.id;area.enemies.push(child);e.nestChildren=(e.nestChildren||0)+1;break;}
  });return true;
 }return false;
}

const laterMonsterRows=new Map(D2_DATA.MonStats.map(r=>[r.Id,r]));
function decideLaterMonster(e,target,family,distance,melee){
 if(!['Goatman','Swarm','Wraith','Mummy','ClawViper','ClawViperEx','Scarab','ReanimatedHorde','CorruptLancer','Fetish','ZakarumZealot','PantherWoman','CorruptRogue','ThornHulk','SiegeBeast'].includes(family))return false;
 const row=laterMonsterRows.get(e.baseId),p=n=>campaignAIParam(row,n),roll=n=>enemyAIChance(p(n)),range=distance/area.navCell;
 if(['Goatman','Swarm','Wraith'].includes(family)){
  if(melee&&roll(3))startEnemyAction(e,target);
  else if(!melee&&roll(1))enemySetMove(e,target);
  else enemyAIIdle(e,p(2));
 }else if(family==='Mummy'){
  if(range>p(1)){if(roll(2))enemyWander(e,3);else enemyAIIdle(e,p(5));}
  else if(!melee)enemySetMove(e,target);
  else if(roll(3))startEnemyAction(e,target,roll(4)?'A1':'A2');
  else enemyAIIdle(e,p(5));
 }else if(family==='CorruptRogue'){
  if(range>20-3*act5Difficulty())enemySetMove(e,target,{run:true,multiplier:1+p(4)/100});
  else if(melee&&roll(3))startEnemyAction(e,target);
  else if(!melee&&roll(1)){if(roll(5))enemySetMove(e,target,{run:true,multiplier:1+p(4)/100});else enemySetMove(e,target);}
  else enemyAIIdle(e,p(2));
 }else if(family==='ReanimatedHorde'){
  const skill=ACT23_COMBAT.skills[row.Skill2];
  if(melee&&e.hordeCharge===target){
   e.hordeCharge=null;startEnemyAction(e,target,row.Sk2mode,'melee',()=>{
    e.lastMonsterSkill=Number(skill.Id);resolveEnemyMelee(e,target,'A1');
   });
  }else if(melee){if(roll(1))startEnemyAction(e,target);else enemyAIIdle(e,p(2));}
  else if(skill&&enemyMissileLineClear(e,target)&&(e.hordeCharge===target||(range>5&&range<p(3)&&roll(4)))){
   e.hordeCharge=target;enemySetMove(e,target,{multiplier:1+Number(skill.Param1)/100});
  }else{e.hordeCharge=null;if(roll(5)||roll(6))enemySetMove(e,target);else enemyAIIdle(e,p(7));}
 }else if(family==='CorruptLancer'){
  if(range>p(5)){e.lancerRush=true;enemySetMove(e,target,{run:true,multiplier:2});}
  else if(melee){
   if(!e.lancerRush&&!roll(2)){enemyAIIdle(e,p(3));return true;}
   e.lancerRush=false;const slot=[1,2,3].find(i=>row['Skill'+i]&&roll(i+5));
   if(!slot)startEnemyAction(e,target);
   else{
    const skill=ACT23_COMBAT.skills[row['Skill'+slot]],mode=row['Sk'+slot+'mode'];
    const rank=Number(row['Sk'+slot+'lvl'])+Number(ACT4_COMBAT_DATA.difficulties[act5Difficulty()].rules.MonsterSkillBonus);
    startEnemyAction(e,target,mode,'melee',(action,event)=>{
     e.lastMonsterSkill=Number(skill.Id);
     const hitMode=ACT23_COMBAT.sequences[mode]?.[event.frame]?.[0]||mode;
     if(!resolveEnemyMelee(e,target,hitMode)||target.hp<=0)return;
     const parts=act4Damage(skill,rank,true);
     for(const element of ['lightning','cold'])if(parts[element]>0)originalAllyHurt(target,parts[element],element,{ranged:false});
    });
   }
  }else if(roll(1)){if(roll(4))enemySetMove(e,target,{run:true,multiplier:2});else enemySetMove(e,target);}
  else enemyAIIdle(e,p(3));
 }else if(family==='Fetish'){
  const command=e.fetishCommand;e.fetishCommand=null;
  if(command?.target?.hp>0){e.fetishLoop=0;e.fetishState=0;enemySetMove(e,command.target,{multiplier:1.5});return true;}
  if(e.fetishState===1&&++e.fetishLoop>p(3)&&target.hp*100/target.maxhp>p(4)){e.fetishState=2;e.fetishLoop=0;}
  if(e.fetishState===2){
   if(range<=12){
    const dir=spellDirection(target,e),point={x:e.x+dir.x*14*area.navCell,y:e.y+dir.y*14*area.navCell};
    if(actorAreaWalkable(area,point.x,point.y,e))enemySetMove(e,point,{multiplier:1.5});
    else{e.fetishState=0;enemyAIIdle(e,10);}
   }else{if(++e.fetishLoop>1)e.fetishState=0;if(enemyAIChance(20))enemyWander(e,4);else enemyAIIdle(e,10);}
  }else if(!melee)enemySetMove(e,target,{multiplier:1.5});
  else{if(!e.fetishState){e.fetishState=1;e.fetishLoop=0;}if(roll(1))startEnemyAction(e,target);else enemyAIIdle(e,p(2));}
 }else if(family==='ZakarumZealot'){
  const runs=area.act===3&&target===hero&&laterQuests(3)[4]===3;
  if(runs||(!e.zealotRetreat&&e.hp*100/e.maxhp<p(3))){
   const d=spellDirection(target,e),point={x:e.x+8*area.navCell*d.x,y:e.y+8*area.navCell*d.y};
   e.zealotAttacked=false;
   if(actorAreaWalkable(area,point.x,point.y,e)){enemySetMove(e,point,{run:true});return true;}
   e.zealotRetreat=5;
  }
  if(e.zealotRetreat>0)e.zealotRetreat--;
  if(!melee){e.zealotAttacked=false;enemySetMove(e,target,{run:roll(4)});}
  else if(e.zealotAttacked&&!roll(1)){e.zealotAttacked=false;if(enemyAIChance(20))enemyWander(e,4);else enemyAIIdle(e,10);}
  else{e.zealotAttacked=true;startEnemyAction(e,target,roll(2)?'A2':'A1');}
 }else if(family==='PantherWoman'){
  if(melee){if(roll(2))startEnemyAction(e,target);else enemyAIIdle(e,p(4));}
  else if(roll(1))enemySetMove(e,target,{multiplier:1.75});
  else{
   let nearest;
   for(const ally of area.enemies)if(ally!==e&&ally.hp>0&&laterMonsterRows.get(ally.baseId)?.BaseId===row.BaseId&&(!nearest||dist(e,ally)<dist(e,nearest)))nearest=ally;
   if(nearest&&dist(e,nearest)>p(3)*area.navCell)enemySetMove(e,nearest,{multiplier:1.75});
   else if(enemyAIChance(25))enemyWander(e,3);else enemyAIIdle(e,p(4));
  }
 }else if(family==='Scarab'){
  if(!e.packOwner&&range<20&&roll(5))for(const ally of area.enemies){if(ally===e||ally.packOwner===e.id)ally.scarabCommand=true;}
  if(melee&&(e.scarabCommand||roll(1))){
   if(row.Skill1&&(e.scarabCommand||roll(4))){
    e.scarabCommand=false;
    startEnemyAction(e,target,row.Sk1mode,'melee',(action,event)=>{
     e.lastMonsterSkill=Number(ACT23_COMBAT.skills[row.Skill1].Id);
     resolveEnemyMelee(e,target,ACT23_COMBAT.sequences[row.Sk1mode]?.[event.frame]?.[0]||'A1');
    });
   }else startEnemyAction(e,target,roll(2)?'A1':'A2');
  }else if(!melee)enemySetMove(e,target,{multiplier:e.scarabCommand?2:1});
  else enemyAIIdle(e,p(3));
 }else if(family==='ClawViper'||family==='ClawViperEx'){
  const skill=ACT23_COMBAT.skills[row.Skill1];
  if(melee&&e.viperChargeTarget===target){
   e.viperChargeTarget=null;
   startEnemyAction(e,target,row.Sk1mode,'melee',()=>{e.lastMonsterSkill=Number(skill.Id);resolveEnemyMelee(e,target,'A1');});
  }else if(melee){if(roll(3))startEnemyAction(e,target,family==='ClawViperEx'?'A2':roll(4)?'A1':'A2');else enemyAIIdle(e,p(5));}
  else if(family==='ClawViperEx'&&range<p(7)&&roll(4)&&enemyMissileLineClear(e,target)){
   if(enemyAIFrame()>(e.viperShotAfter||0)&&populationMissileAttack(e,target,'A1',row.MissA1))e.viperShotAfter=enemyAIFrame()+p(8);
   else enemyAIIdle(e,p(5));
  }
  else if(skill&&range<p(2)&&enemyMissileLineClear(e,target)&&(e.viperChargeTarget===target||roll(1))){
   e.viperChargeTarget=target;enemySetMove(e,target,{multiplier:1+Number(skill.Param1)/100});
  }else{e.viperChargeTarget=null;if(enemyAIChance(50))enemySetMove(e,target);else enemyAIIdle(e,p(5));}
 }else if(family==='ThornHulk'){
  if(!melee){e.hulkCombo=0;enemySetMove(e,target);return true;}
  const attack=e.hulkCombo>0||roll(1);
  if(e.hulkCombo>0||(attack&&!(e.hulkRecovery>0)&&roll(4))){
   if(e.hulkCombo>0){if(--e.hulkCombo===0)e.hulkRecovery=3;}else e.hulkCombo=p(6);
   const skill=ACT23_COMBAT.skills[row.Skill1],rank=Number(row.Sk1lvl)+Number(ACT4_COMBAT_DATA.difficulties[act5Difficulty()].rules.MonsterSkillBonus);
   const action=startEnemyAction(e,target,'A2','melee',()=>{
    if(dist(e,target)>enemyMeleeReach(e,target)||!enemyMissileLineClear(e,target,1))return;
    e.lastMonsterSkill=Number(skill.Id);if(!resolveEnemyMelee(e,target,'A2'))return;
    const frenzy=originalSkillBehavior(row.Skill1,rank);
    e.frenzyRate=frenzy.auraStats.find(r=>r.stat==='attackrate')?.value||0;
    e.frenzyUntil=enemyAIFrame()+Math.round(25*frenzy.durationSeconds);
   });e.aiThinkAt=action.end+p(5);
  }else if(attack){e.hulkRecovery=Math.max(0,(e.hulkRecovery||0)-1);startEnemyAction(e,target,roll(2)?'A2':'A1');}
  else if(roll(3))enemyWander(e,4);else enemyAIIdle(e,15);
 }else{
  if(!e.riderId&&!e.converted)callSiegeRider(e,p(1));
  const skill=ACT23_COMBAT.skills[row.Skill1];
  if(skill&&(melee?roll(3):range<Number(skill.Param5)&&roll(5))){
   startEnemyAction(e,target,row.Sk1mode,'cast',()=>{
    e.lastMonsterSkill=Number(skill.Id);
    if(dist(hero,e)<Number(skill.Param5)*area.navCell)act4Shake(area,Number(skill.Param1),40*skill.Param2,40*skill.Param3,40*skill.Param4,0);
   });
  }else if(melee){if(roll(2))startEnemyAction(e,target);else enemyAIIdle(e,p(4));}
  else enemySetMove(e,target,{multiplier:enemyMissileLineClear(e,target)&&roll(6)?1+Math.min(127,p(7))/100:1});
 }
 return true;
}

// Original MonAI parameters are indexed from 1, distances in subtiles, delays in game frames.
function decideRegionalMonster(e,target,family,range,melee){
 const think=regionalMonsterAI[family];
 if(!think)return false;
 const row=laterMonsterRows.get(e.baseId),param=n=>campaignAIParam(row,n);
 think(e,target,{row,param,roll:n=>enemyAIChance(param(n)),range,melee,health:100*e.hp/e.maxhp});
 return true;
}
function regionalMode(e,target,mode){startEnemyAction(e,target,mode,'cast',()=>{});}
function regionalSkill(e,target,row,slot,resolve){
 const skill=ACT23_COMBAT.skills[row['Skill'+slot]];
 startEnemyAction(e,target,row['Sk'+slot+'mode'],'cast',()=>{
  e.lastMonsterSkill=Number(skill.Id);resolve(skill);
 });
}
const regionalMonsterAI={
 BloodHawk(e,t,{param,roll,range,melee}){
  const charging=e.hawkCharging;e.hawkCharging=false;
  if(melee&&(charging||roll(3)))startEnemyAction(e,t);
  else if(!melee&&roll(1)){e.hawkCharging=true;enemySetMove(e,t,{multiplier:1+param(5)/100});}
  else if(melee||range<=3){
   act5Flee(e,t,4);e.enemyMove.multiplier=1+param(4)/100;
   if(!actorAreaWalkable(area,e.enemyMove.target.x,e.enemyMove.target.y,e))startEnemyAction(e,t);
  }else if(roll(2)){enemyWander(e,4);e.enemyMove.multiplier=.5;}else enemyWander(e,3);
 },
 Vulture(e,t,{param,roll,range,melee}){
  if(e.vultureFlight>0){
   if(--e.vultureFlight&&range>=6&&100*t.hp/t.maxhp>=param(3)){enemySetMove(e,t,{stop:2*area.navCell});return;}
   if(!actorAreaWalkable(area,e.x,e.y,e)){e.vultureFlight=8;enemyWander(e,2);return;}
   e.vultureFlight=0;e.untargetable=false;regionalMode(e,t,'S2');return;
  }
  if(!e.packOwner&&range>12&&enemyAIChance(60)){e.vultureFlight=24+Math.floor(Math.random()*8);e.untargetable=true;regionalMode(e,t,'S1');}
  else if(melee&&roll(1))startEnemyAction(e,t);
  else if(!melee&&roll(5)){if(roll(4))enemyWander(e,6);else enemySetMove(e,t);}
  else enemyAIIdle(e,param(2));
 },
 SandRaider(e,t,{row,param,roll,range,melee,health}){
  const count=e.raiderTurns=(e.raiderTurns||0)+1,charge=param(5);
  if(count===charge){enemyAIIdle(e,Number(row.aidel)+1);return;}
  if(health<param(1)&&(e.raiderRegroups||0)<7){
   const ally=area.enemies.filter(a=>a!==e&&a.hp>0&&!a.converted).sort((a,b)=>dist(a,e)-dist(b,e))[0];
   e.raiderRegroups=(e.raiderRegroups||0)+1;if(ally){enemySetMove(e,ally);return;}
  }
  if(count<charge&&range>4&&roll(2))enemyWander(e,4);
  else if(melee&&count>charge&&row.Skill1){
   e.raiderTurns=0;regionalSkill(e,t,row,1,()=>regionalElementHit(e,t,row,'S1'));
  }else if(melee&&roll(3))startEnemyAction(e,t,roll(7)?'A2':'A1');
  else if(!melee&&(count>charge||roll(4)))enemySetMove(e,t);
  else{if(count>charge+Math.max(24-charge,6))e.raiderTurns=0;enemyAIIdle(e,15);}
 },
 Baboon(e,t,{row,param,roll,range,melee,health}){
  if(e.baboonRetreat>0&&health<=75){
   e.baboonRetreat--;if(melee&&enemyAIChance(33))startEnemyAction(e,t,roll(4)?'A1':'A2');
   else if(range<24)act5Flee(e,t,15);else enemyAIIdle(e,20);
  }else if(melee&&health<param(1)&&enemyAIChance(50)){
   e.baboonRetreat=2+Math.floor(Math.random()*5);act5Flee(e,t,15);
  }else if(!melee)enemySetMove(e,t,{multiplier:Math.min(2.2,Math.max(1,Number(row.Run)/Number(row.Velocity)||1))});
  else if(!e.baboonAttacked||roll(3)){e.baboonAttacked=true;startEnemyAction(e,t,roll(4)?'A1':'A2');}
  else if(roll(2)){e.baboonAttacked=false;enemyWander(e,3);}else enemyAIIdle(e,15);
 },
 BatDemon(e,t,{row,param,roll,range,melee,health}){
  if(!e.batState){e.batState='roost';e.batWait=0;regionalMode(e,t,'S3');}
  else if(e.batState==='roost'){
   if(e.batWait++>1&&(melee||range<7||(range<14&&health>50))){e.batState='active';regionalMode(e,t,'S2');}
   else regionalMode(e,t,'S4');
  }else if(health<param(1)){e.batState=null;act5Flee(e,t,15);}
  else if(!melee)enemySetMove(e,t);
  else if(roll(3)){const mode=roll(4)?'A2':'A1';startEnemyAction(e,t,mode,'melee',()=>regionalElementHit(e,t,row,mode));}
  else enemyAIIdle(e,10);
 },
 Mosquito(e,t,{row,param,roll,melee}){
  if(melee){
   if(!e.mosquitoLoops||roll(3)){
    e.mosquitoLoops=(e.mosquitoLoops||0)+1;
    if(row.Skill1&&roll(4))startMosquitoBites(e,t,row);else startEnemyAction(e,t);
   }else if(enemyAIChance(20)){act5Flee(e,t,10);e.mosquitoLoops=0;e.mosquitoWander=param(5)+1;}else enemyAIIdle(e,15);
  }else if(e.mosquitoWander>0){e.mosquitoWander--;enemyWander(e,4);e.enemyMove.multiplier=1.5;}
  else enemySetMove(e,t,{multiplier:2});
 },
 FrogDemon(e,t,{row,param,roll,range,melee}){
  if(!e.frogState){
   const submerged=range>12;e.frogState=submerged?'hidden':'active';e.untargetable=submerged;
   regionalSkill(e,t,row,submerged?1:2,()=>{});return;
  }
  if(e.frogState==='hidden'){
   e.hiddenTurns=(e.hiddenTurns||0)+1;
   if((range<param(8)||(range<20&&e.hiddenTurns>64))&&actorAreaWalkable(area,e.x,e.y,e)){
    e.frogState='active';e.untargetable=false;regionalSkill(e,t,row,2,()=>{});
   }else enemyAIIdle(e,12);
   return;
  }
  if((melee?roll(2):range<param(6)&&roll(5))&&enemyMissileLineClear(e,t)&&populationMissileAttack(e,t,'A2',row.MissA2))return;
  if(melee&&roll(1))startEnemyAction(e,t);
  else if(roll(melee?3:4))enemyWander(e,melee?3:4);
  else if(!melee&&range>=param(6))enemySetMove(e,t);else enemyAIIdle(e,param(7));
 },
 Arach(e,t,{row,param,roll,range,melee,health}){
  if(e.spiderRetreat&&health<=75){
   if(melee&&enemyAIChance(param(1)-25))startEnemyAction(e,t,'A1','melee',()=>regionalElementHit(e,t,row,'A1'));
   else if(range<param(4))act5Flee(e,t,4);else{e.spiderRetreat=false;enemyWander(e,12);}return;
  }
  e.spiderRetreat=false;
  if(!melee){if(e.spiderEngaged||roll(3)){e.spiderEngaged=true;enemySetMove(e,t);}else if(enemyAIChance(20))enemyWander(e,6);else enemyAIIdle(e,15);}
  else if(roll(1))startEnemyAction(e,t,'A1','melee',()=>regionalElementHit(e,t,row,'A1'));
  else if(health<param(5)){e.spiderRetreat=true;if(row.Skill1&&!(e.spiderLayUntil>enemyAIFrame()))regionalSkill(e,t,row,1,s=>{e.spiderTile=null;e.spiderLayUntil=enemyAIFrame()+Number(s.auralencalc);});else act5Flee(e,t,8);}
  else if(roll(2))enemyWander(e,4);else enemyAIIdle(e,15);
 },
 BaalTaunt(e,t,{row,param,range}){
  e.tauntNeutral=t.walking||attackProgress(t)>0||!enemyMissileLineClear(e,t)?0:(e.tauntNeutral||0)+1;
  if(e.tauntNeutral>param(2)){
   e.tauntNeutral=0;regionalSkill(e,t,row,1,skill=>{beginBaalTaunt(e,t,skill);playEntitySound(enemyAIChance(50)?'monster_baal_taunt_1':'monster_baal_taunt_2','taunt',e.id);});
  }else if(range>param(3)){const dest=nativeNearestFloor(area,t,e);e.x=dest.x;e.y=dest.y;enemyAIIdle(e,25);}
  else if(range<=param(1))enemyAIIdle(e,25);else enemySetMove(e,t);
 }
};
function regionalElementHit(e,t,row,mode){
 if(!resolveEnemyMelee(e,t,mode))return;
 const suffix=['','(N)','(H)'][act5Difficulty()];
 for(let i=1;i<=3;i++){
  const key='El'+i;if(row[key+'Mode']!==mode||!enemyAIChance(Number(row[key+'Pct'+suffix])))continue;
  const type={fire:'fire',ltng:'lightning',pois:'poison',cold:'cold'}[row[key+'Type']];if(!type)continue;
  const ratio=row.noRatio?1:(D2_MONSTER_COMBAT.levels[e.level]?.DM||0)/100;
  const amount=populationInt(Math.random,Math.floor(Number(row[key+'MinD'+suffix])*ratio),Math.floor(Number(row[key+'MaxD'+suffix])*ratio));
  if(type==='poison')bossApplyPoison(t,amount/256,Number(row[key+'Dur'+suffix]));else originalAllyHurt(t,amount,type,{ranged:false});
 }
}

function beginBaalTaunt(e,target,skill){
 const key=skill.srvmissilea,control=ACT23_COMBAT.missiles[key],cell=area.navCell;
 const x=Math.floor(target.x/cell),rng=d2Rng(x);
 const children=[1,2,3].filter(i=>control['SubMissile'+i]&&Number(control['Param'+(i+1)])>0);
 const index=children[Math.floor(rng()*children.length)];
 (area.tauntControls??=[]).push({e,x:target.x,y:target.y,cell,skill,control,index,rng,remaining:Number(control.Range),frame:enemyAIFrame()});
}
function tickRegionalEffects(frame){
 if(area.tauntControls?.length){
  for(const c of area.tauntControls){
   while(c.frame<=frame&&c.remaining>0){
    const left=c.remaining--;c.frame++;
    if(left<Number(c.control.Param1)||left%Number(c.control['Param'+(c.index+1)]))continue;
    const sub=ACT23_COMBAT.missiles[c.control['SubMissile'+c.index]],name=sub.HitSubMissile1;
    const bolt=ACT23_COMBAT.missiles[name],radius=Number(sub.sHitPar1);
    const origin={x:c.x,y:c.y},target={x:c.x+(Math.floor(c.rng()*(2*radius+1))-radius)*c.cell,y:c.y+(Math.floor(c.rng()*(2*radius+1))-radius)*c.cell};
    const kind=bolt.EType==='pois'?'poison':'lightning';
    const rank=bossMissileLevel(c.e,c.skill.skill);
    const damage=bossRollRaw(bolt,'EMin','Emax','MinELev','MaxELev',rank)*2**Number(bolt.HitShift)/(kind==='poison'?1:256);
    shoot(origin,target,0,kind,{enemy:true,owner:c.e,nativeMissile:name,nativeMode:'A1',nativeDamage:{[kind]:damage,poisonFrames:Number(bolt.ELen)},born:clock,...populationMissileMotion(bolt),...(kind==='poison'?{speed:0}:{})});
   }
  }
  area.tauntControls=area.tauntControls.filter(c=>c.remaining>0);
 }
 if(area.spiderGoo?.length){
  for(const patch of area.spiderGoo){
   if(frame<patch.start||frame>=patch.end)continue;
   for(const target of bossUnits())if(dist(target,patch)<area.navCell*Number(ACT23_COMBAT.missiles.spidergoo.Size)/2){
    target.spiderSlowedUntil=frame+Number(ACT23_COMBAT.skills.SpiderLay.calc4);
   }
  }
  area.spiderGoo=area.spiderGoo.filter(p=>p.end>frame);
 }
}
function trackSpiderLay(e,frame){
 const cell=area.navCell,x=Math.floor(e.x/cell),y=Math.floor(e.y/cell);
 if(!e.spiderTile||e.spiderTile.x!==x||e.spiderTile.y!==y){
  if(e.spiderTile){
   const start=frame+Number(ACT23_COMBAT.missiles.spidergoolay.Range);
   (area.spiderGoo??=[]).push({x:(e.spiderTile.x+.5)*cell,y:(e.spiderTile.y+.5)*cell,start,end:start+Number(ACT23_COMBAT.missiles.spidergoo.Range)});
  }
  e.spiderTile={x,y};
 }
}

function startMosquitoBites(e,target,row){
 const skill=ACT23_COMBAT.skills[row.Skill1],rank=bossMissileLevel(e,row.Skill1);
 const count=populationInt(Math.random,Number(skill.calc1),Number(skill.calc2)-1);
 const action=startEnemyAction(e,target,row.Sk1mode,'melee',()=>{
  if(target.hp<=0||dist(e,target)>enemyMeleeReach(e,target)+area.navCell||!enemyMissileLineClear(e,target,1))return;
  e.lastMonsterSkill=Number(skill.Id);
  const roll=()=>bossRollRaw(skill,'MinDam','MaxDam','MinLevDam','MaxLevDam',rank);
  const physical=roll();originalAllyHurt(target,physical,'physical',{ranged:false});
  e.hp=Math.min(e.maxhp,e.hp+physical*Number(skill.calc3)/100);
  if(target.mp!==undefined)target.mp=Math.max(0,target.mp-roll());
  if(target.st!==undefined)target.st=Math.max(0,target.st-roll());
  bossApplyPoison(target,2*roll()/256,Number(skill.ELen));
 });
 const first=action.events[0],timing=e.enemyVisualTiming;
 const interval=Math.max(1,Math.round((first.frame-Number(skill.Param1))*256/timing.rate));
 action.events=Array.from({length:count},(_,i)=>({...first,tick:first.tick+i*interval}));
 action.end+=(count-1)*interval;e.aiThinkAt+=(count-1)*interval;e.attackDuration+=(count-1)*interval/25;
}
