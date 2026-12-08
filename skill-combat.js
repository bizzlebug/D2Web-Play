// Support, weapon and defensive skills use installed Skills.txt parameters.
function combatSkill(name,n=rank(name)){return originalSkillBehavior(name,n,hero.skills,{characterLevel:hero.level,effectiveRanks:Object.fromEntries(allSkills().map(s=>[s.name,rank(s.name)]))})}
function skillStat(name,stat,kind='passiveStats'){if(!rank(name))return 0;return combatSkill(name)[kind]?.find(s=>s.stat===stat)?.value||0}
function buffStat(name,stat){const buff=hero.buffs[name];return buff?(buff.auraStats?buff.auraStats.find(s=>s.stat===stat)?.value||0:skillStat(name,stat,'auraStats')):0}
function currentAuraStat(stat){const s=skillDef(hero.activeSkill);return (s?.kind==='aura'&&rank(s.name)>0&&!HOSTILE_PALADIN_AURAS.has(s.name)?skillStat(s.name,stat,'auraStats'):0)+equipmentAuraStats(stat)+guardAuraStat(hero,stat)}
function rollRange(r){return r?(r.min+Math.random()*(r.max-r.min)):0}
function originalWeaponMastery(type=hero.weaponType){return ({sword:'Sword Mastery',axe:'Axe Mastery',club:'Mace Mastery',staff:'Mace Mastery',spear:'Spear Mastery',polearm:'Polearm Mastery',claw:'Claw Mastery',javelin:'Spear Mastery'})[type]||''}
function originalDefense(){if(hero.running||hero.buffs.Berserk)return 0;let bonus=((area?.act===4||act5Difficulty())?act4AuraStat(hero,'skill_armor_percent',true):0)+shrineBonus(6)+equippedSetProperties().filter(p=>p.code==='ac%').reduce((n,p)=>n+p.value,0)+skillStat('Iron Skin','skill_armor_percent')+currentAuraStat('skill_armor_percent')+(hero.form?skillStat(hero.form,'skill_armor_percent','auraStats'):0);for(const name of ['Frozen Armor','Shiver Armor','Chilling Armor','Shout'])bonus+=buffStat(name,'skill_armor_percent');if(hero.buffs['Cloak of Shadows'])bonus+=skillStat('Cloak of Shadows','item_armor_percent');if(hero.attackSkill==='Concentrate'&&attackProgress(hero)>0)bonus+=skillStat('Concentrate','skill_armor_percent','auraStats');if(hero.buffs['Holy Shield'])bonus+=combatSkill('Holy Shield').calculations[0]||0;if(act5CurseActive(hero,'Defense Curse')){const p=ACT5_ENEMY_DATA.curses['Defense Curse'];bonus-=p[4]+(hero.act5Curse.rank-1)*p[5];}return Math.max(0,Math.floor((Math.floor(gearStat('dex')/4)+hero.armor)*(1+bonus/100)))}
function originalMonsterResistance(e,element,source=hero){
 const field={physical:'ResDm',fire:'ResFi',cold:'ResCo',lightning:'ResLi',poison:'ResPo',magic:'ResMa'}[element];if(!field)return 0;
 let value=e.combatProfile?.resistances?.[element],lower=0;
 if(value==null){
  const row=D2_DATA.MonStats.find(r=>r.Id===d2MonsterXPProfile(e).baseId);
  const suffix=['','(N)','(H)'][act5Difficulty()];
  value=Number(row?.[field+suffix])||0;
 }
 const stat={physical:'damageresist',fire:'fireresist',cold:'coldresist',lightning:'lightresist',poison:'poisonresist',magic:'magicresist'}[element];
 if(e.curse){const b=originalSkillBehavior(e.curse.name,e.curse.rank||rank(e.curse.name)||1,hero.skills);lower+=b.auraStats.find(s=>s.stat===stat)?.value||0;}
 if(['fire','cold','lightning'].includes(element))lower+=enemyAuraStat(e,stat);
 value+=value>=100?Math.trunc(lower/5):lower;
 if(value<100&&element==='cold'){if(source===hero&&hero.cls===1)value-=d2ColdMasteryPiercePercent(rank('Cold Mastery'));else value-=source?.coldPierce||0;}
 if(value<100&&source===hero){
  const pierce={fire:'pierce-fire',cold:'pierce-cold',lightning:'pierce-ltng',poison:'pierce-pois'}[element];
  if(pierce)value-=gearPropertyTotal(pierce);
 }
 return Math.max(-100,Math.min(100,value));
}
function originalPlayerResistance(element){const stat={fire:'fireresist',cold:'coldresist',lightning:'lightresist',poison:'poisonresist'}[element];let value=(stat&&act5Difficulty()?EXPANSION_DIFFICULTY.resistancePenalty[act5Difficulty()]:0)+(hero.gearBonuses?.['res-'+({lightning:'ltng',poison:'pois'}[element]||element)]||0)+(hero.gearBonuses?.['res-all']||0);value+=((area?.act===4||act5Difficulty())?act4AuraStat(hero,stat,true):0)+(stat?10*(hero.campaignQuestDifficulties?.[5]?Object.values(hero.campaignQuestDifficulties[5]).filter(entry=>entry.flags.scrollUsed).length:Number(!!hero.act5Flags?.scrollUsed)):0)+skillStat('Natural Resistance',stat)+buffStat('Fade',stat)+currentAuraStat(stat);const resistSkill={fire:'Resist Fire',cold:'Resist Cold',lightning:'Resist Lightning'}[element],hard=hero.skills[resistSkill]||0,maxBonus=hero.activeSkill===resistSkill?hard:Math.floor(hard/2),maxProp={fire:'res-fire-max',cold:'res-cold-max',lightning:'res-ltng-max',poison:'res-pois-max'}[element];const protectedByPotion=(element==='poison'&&hero.buffs?.antidotePotion?.time>0)||(element==='cold'&&hero.buffs?.thawingPotion?.time>0);return Math.max(-100,Math.min(Math.min(95,75+maxBonus+gearPropertyTotal(maxProp)+(protectedByPotion?10:0)),value+shrineBonus(({fire:8,cold:9,lightning:10,poison:11})[element])+(protectedByPotion?50:0)))}
function skillWeaponError(name){
 const formError=originalFormSkillError(name);if(formError)return formError;
 const main=hero.equipment.main,off=hero.equipment.off;if(name==='Whirlwind'&&(!main||['bow','crossbow','unarmed'].includes(hero.weaponType)))return 'Whirlwind requires a melee weapon.';
 if(['Smite','Holy Shield'].includes(name)&&(!off||off.type==='weapon'))return 'This skill requires a shield.';
 if(name==='Poison Dagger'&&main?.weaponType!=='dagger'&&!/dagger|knife|kris|dirk|stiletto|blade/i.test(main?.base||''))return 'Poison Dagger requires a dagger.';
 if(name==='Double Throw'&&[main,off].some(v=>!originalThrowingWeapon(v)||Number.isFinite(v.quantity)&&v.quantity<=0))return 'Double Throw requires two throwing weapons.';if(['Double Swing','Frenzy','Double Throw','Dragon Claw'].includes(name)&&(!main||!off||off.type!=='weapon'))return 'This skill requires a weapon in each hand.';
 if(name==='Dragon Claw'&&[main,off].some(v=>v.weaponType!=='claw'))return 'Dragon Claw requires two claw weapons.';
 if(['Fists of Fire','Claws of Thunder','Blades of Ice'].includes(name)&&hero.weaponType!=='claw')return 'This charge-up skill requires a claw weapon.';
 if(['Hunger','Fire Claws'].includes(name)&&!hero.form)return 'Requires Werewolf or Werebear form.';
 return null;
}
function castSupportSkill(c){
 const {name,n,s,e,p,point,corpse}=c,b=combatSkill(name,n),calc=b.calculations,par=b.params;
 if(['Howl','Battle Cry','War Cry'].includes(name)){startOriginalBarbarianWave(name,n,b);spawnBarbarianShout(name);return true;}
 if(name==='Taunt'){const target=e&&dist(e,point)<35?e:null;if(originalBarbarianAiTarget(target)){target.taunt=Infinity;target.flee=0;target.curse={name,rank:n,time:Infinity};if(target.enemyAction)cancelEnemyAction(target);target.aiThinkAt=enemyAIFrame();}return true;}

 if(name==='Telekinesis'){const o=nearbyObjects().find(o=>dist(o,point)<35&&['waypoint','drop','portal','stash'].includes(o.type));if(o&&o.type==='drop'&&(!o.item||potionType(o.item))){pickup(o);return true;}if(o&&o.type!=='drop'){interact(o);return true;}if(e){hit(e,rollRange(b.elementalDamage),'lightning');knockback(e,25);}return true;}
 if(name==='Static Field'){for(const target of area.enemies)if(target.hp>0&&dist(target,hero)<(b.radiusSubtiles||5)*TILE/5){const damage=target.hp*.25*(1-originalMonsterResistance(target,'lightning')/100);const floor=act5Difficulty()?target.maxhp*EXPANSION_DIFFICULTY.staticMinimum[act5Difficulty()]/100:0;hit(target,Math.min(damage,Math.max(0,target.hp-floor)),'static');}effect(hero.x,hero.y,'burst','#ccc6ee',.35,(b.radiusSubtiles||5)*TILE/5);return true;}
 if(['Bone Wall','Bone Prison'].includes(name)){
  const center=name==='Bone Prison'?p:point,dir=spellDirection(hero,center),count=name==='Bone Prison'?12:8,mon=D2_DATA.MonStats.find(r=>r.Id===b.raw.summon),life=Number(mon?.minHP||20)*(1+(calc[0]||0)/100);
  for(let i=0;i<count;i++){const a=i*Math.PI*2/count,pos=name==='Bone Prison'?{x:center.x+Math.cos(a)*42,y:center.y+Math.sin(a)*42}:{x:center.x-dir.y*(i-3.5)*14,y:center.y+dir.x*(i-3.5)*14};if(passable(pos.x,pos.y))summons.push({id:'bone'+clock+i,name,skill:name,...pos,hp:life,maxhp:life,stationary:true,originalSummon:true,boneBarrier:true,originalLife:24,attackCD:1});}return true;
 }
 if(name==='Grim Ward')return startOriginalGrimWard(c,b);
 if(name==='Teleport'){const dest=area.navGrid?nativeNearestFloor(area,point,hero,false):nearestFloor(area,point);hero.x=dest.x;hero.y=dest.y;for(const a of [merc,...summons].filter(a=>a&&a.hp>0&&!a.trap&&!a.stationary&&!a.boneBarrier)){a.x=dest.x;a.y=dest.y;a.walking=false;}path=[];originalSkillEntity('visual',name,n,hero,{life:.7});return true;}
 if(name==='Whirlwind')return startWhirlwind(point,n);
 if(BARBARIAN_SHOUT_BUFFS.includes(name)){castShoutBuff(name,n,b);return true;}
 if(['Leap','Leap Attack'].includes(name))return startOriginalBarbarianLeap(c,b);
 if(['Charge','Dragon Flight'].includes(name)){
  const target=name==='Dragon Flight'||name==='Charge'||name==='Leap Attack'?e||point:point,dest=nearestFloor(area,target);
  if(name==='Dragon Flight'){hero.x=dest.x-18;hero.y=dest.y;if(e&&originalHitCheck(e,name)){const damage=originalKickDamage(name,n);hit(e,originalChargePhysical(e,damage),'physical');releaseOriginalCharges(e,damage);}return true;}
  hero.skillMotion={name,n,from:{x:hero.x,y:hero.y},to:dest,time:0,duration:name==='Whirlwind'?Math.max(.3,Math.min(1.5,dist(hero,dest)/200)):name==='Charge'?Math.max(.15,dist(hero,dest)/400):.65,target:e,tick:0,damage:weaponDamage()*(1+(calc[0]||0)/100)};path=[];return true;
 }
 if(['Werewolf','Werebear'].includes(name)){hero.form=hero.form===name?null:name;delete hero.buffs.Werewolf;delete hero.buffs.Werebear;if(hero.form)hero.buffs[name]={time:b.durationSeconds||40};recalc();return true;}
 if(s.kind==='aura'){hero.auraPulse=0;recalc();return true;}
 if(['Amplify Damage','Dim Vision','Weaken','Iron Maiden','Terror','Confuse','Life Tap','Attract','Decrepify','Lower Resist'].includes(name)){
  const radius=(b.radiusSubtiles||3)*TILE/5,attracted=name==='Attract'?e:null;for(const a of area.enemies)if(a.hp>0&&(name==='Attract'?a===attracted:dist(a,point)<radius)){if(a.monsterMods?.includes(38))continue;if(a.curse?.time>0&&(a.curse.name==='Attract'||name==='Attract'&&a.curse.name==='Confuse'||name==='Dim Vision'&&a.curse.name==='Confuse'))continue;if(a.boss&&['Terror','Dim Vision','Confuse','Attract'].includes(name))continue;a.curse={name,rank:n,time:b.durationSeconds||10};if(name==='Terror')a.flee=b.durationSeconds||10;if(name==='Dim Vision')a.blind=b.durationSeconds||10;}
  effect(point.x,point.y,'curse','#b485b2',.6,radius);return true;
 }
 if(['Howl','Taunt','Battle Cry','War Cry','Psychic Hammer','Mind Blast','Cloak of Shadows','Slow Missiles','Inner Sight'].includes(name)){
  const aimed=['Psychic Hammer','Mind Blast','Taunt'].includes(name),center=aimed?point:hero,r=aimed&&name!=='Mind Blast'?25:(b.radiusSubtiles||20)*TILE/5;
  for(const a of area.enemies)if(a.hp>0&&dist(a,center)<r){
   if(name==='Howl'&&!a.boss&&hero.level+n>a.level)a.flee=(par[5]+(n-1)*par[6])/25;
   if(name==='Taunt'&&!a.boss){a.taunt=10;a.curse={name,rank:n,time:10};}
   if(['Battle Cry','Inner Sight'].includes(name))a.curse={name,rank:n,time:b.durationSeconds||12};
   if(name==='War Cry'){hit(a,rollRange(b.physicalDamage),'physical');if(!a.boss)a.stun=(par[1]+(n-1)*par[2])/25;}
   if(name==='Psychic Hammer'){hit(a,rollRange(b.physicalDamage),'physical');hit(a,rollRange(b.elementalDamage),'magic');knockback(a,20);}
   if(name==='Mind Blast'){hit(a,rollRange(b.physicalDamage),'physical');if(!a.boss){a.stun=b.elementDurationSeconds||2;if(Math.random()<(d2BehaviorFormula('dm56',name,n,hero.skills)||0)/100)a.converted=(par[3]+Math.random()*par[4])/25;}}
   if(name==='Cloak of Shadows'){a.cloak={rank:n,time:b.durationSeconds||8};if(!a.boss)a.blind=b.durationSeconds||8;}
   if(name==='Slow Missiles'){a.slowMissiles=b.durationSeconds||12;a.slowMissileSpeed=b.auraStats.find(s=>s.stat==='skill_handofathena').value;}
  }if(name==='Cloak of Shadows')hero.buffs[name]={time:b.durationSeconds||8};if(name==='Mind Blast')originalSkillEntity('visual',name,n,center,{life:.64});else if(name==='War Cry')spawnBarbarianShout(name);else effect(center.x,center.y,'ring','#c1b998',.5,r);return true;
 }
 if(['Find Potion','Find Item'].includes(name)){if(!originalCorpseAvailable(corpse,name))return true;
  corpse.used=true;if(Math.random()<(calc[0]||0)/100){if(name==='Find Item')rollMonsterLoot(corpse,undefined,true).forEach((drop,i)=>area.drops.push({...drop,x:corpse.x+i*12,y:corpse.y}));else area.drops.push(originalFindPotion(corpse,b));}return true;
 }
 if(s.kind==='buff'&&!['Bone Wall','Bone Prison','Grim Ward'].includes(name)){
  if(['Frozen Armor','Shiver Armor','Chilling Armor'].includes(name))for(const other of ['Frozen Armor','Shiver Armor','Chilling Armor'])delete hero.buffs[other];
  if(name==='Fade')delete hero.buffs['Burst of Speed'];if(name==='Burst of Speed')delete hero.buffs.Fade;
  hero.buffs[name]={time:b.durationSeconds??1e9};if(['Bone Armor','Cyclone Armor'].includes(name))hero.buffs[name].remaining=(b.auraStats.find(v=>v.stat==='bonearmor')?.value||0)/256;
  recalc();effect(hero.x,hero.y,'ring','#b7c5d0',.5,35);return true;
 }
 if(s.kind!=='melee')return false;
 if(!e||e.hp<=0||dist(hero,e)>=75)return true;
 const charges=['Tiger Strike','Cobra Strike','Fists of Fire','Claws of Thunder','Blades of Ice','Phoenix Strike'];
 if(charges.includes(name)){if(!originalHitCheck(e,name))return true;hero.chargeSkills=hero.chargeSkills||{};const old=hero.chargeSkills[name];hero.chargeSkills[name]={count:Math.min(3,(old?.count||0)+1),time:15,rank:n};hit(e,weaponDamage(),'physical');effect(hero.x,hero.y,'ring',name==='Fists of Fire'?'#f69435':name==='Claws of Thunder'?'#d1e3ff':name==='Blades of Ice'?'#8ccef4':'#d7b156',.5,20);return true;}
 const strikeItem=['Double Swing','Dragon Claw','Frenzy'].includes(name)&&c.strikeIndex%2?hero.equipment.off:hero.equipment.main;
 let base=weaponDamage(strikeItem,name),percent=calc[0]||0,hits=1,connected=false,resolvedPhysical=0;
 if(['Zeal','Fury'].includes(name)){hits=Math.max(1,calc[0]||1);percent=calc[1]||0;}if(name==='Jab')hits=3;
 if(['Double Swing','Dragon Claw','Frenzy'].includes(name))hits=2;
 if(name==='Dragon Talon')hits=calc[0]||1;
 if(['Dragon Talon','Dragon Tail','Dragon Flight'].includes(name)){base=originalKickDamage(name,n);percent=0;}
 if(name==='Smite'){const row=D2_DATA.Armor.find(a=>a.code===hero.equipment.off?.code);base=((Number(row?.mindam)||1)+(Number(row?.maxdam)||3))/2;if(hero.buffs['Holy Shield'])base+=rollRange(combatSkill('Holy Shield').physicalDamage);base*=1+gearStat('str')/100;}
 if(['Power Strike','Charged Strike','Lightning Strike','Fire Claws','Poison Dagger','Rabies','Vengeance','Conversion'].includes(name))percent=0;
 if(name==='Maul')percent=0;
 const dmg=['Smite','Dragon Talon','Dragon Tail','Dragon Flight'].includes(name)?base*(1+percent/100):base*(100+originalWeaponEnhancedDamage(strikeItem,name)+percent)/(100+originalWeaponEnhancedDamage(strikeItem,name)),targets=name==='Fend'?[e,...area.enemies.filter(a=>a!==e&&a.hp>0&&dist(a,hero)<70)]:[e];
 if(name==='Fend')hits=targets.length;
 if(!c.repeatStrike&&hits>1){
  const timing=hero.actionTiming||originalPlayerActionTiming(name),events=timing.eventTimes||[],rollback=name==='Fend'?60:100;
  let elapsedTicks=Math.round(timing.eventTime*25),delay=0,cycle=originalRepeatCycle(timing,rollback,elapsedTicks);
  if(!timing.sequence)rewindHeroCombatVisual(timing,cycle);
  for(let j=1;j<hits;j++){const currentCycle=cycle;delay=events[j]!==undefined?events[j]-events[0]:delay+currentCycle.eventTime;elapsedTicks=currentCycle.startFrame+Math.round(currentCycle.eventTime*25);const nextCycle=j<hits-1?originalRepeatCycle(timing,rollback,elapsedTicks):null;
   queueHeroCombatAction(delay,()=>{const target=name==='Fend'?targets[j]:['Double Swing','Frenzy'].includes(name)?originalBarbarianNextTarget(e):e.hp>0&&dist(hero,e)<75?e:nearestEnemy(hero,75);if(target?.hp>0&&dist(hero,target)<75){castSupportSkill({...c,e:target,p:target,repeatStrike:true,strikeIndex:j});if(nextCycle&&!timing.sequence)rewindHeroCombatVisual(timing,nextCycle);}});
   hero.actionUntil=Math.max(hero.actionUntil||0,(heroCombatResolvingAt??clock)+delay+Math.max(0,currentCycle.duration-currentCycle.eventTime));if(nextCycle)cycle=nextCycle;
  }
 }hits=1;
 for(let i=0;i<hits;i++){const target=targets[i%targets.length]||e;if(target.hp<=0||!originalHitCheck(target,name,strikeItem))continue;connected=true;const rolled=['Smite','Dragon Talon','Dragon Tail','Dragon Flight'].includes(name)?dmg:originalCriticalDamage(dmg,strikeItem,name),physical=originalChargePhysical(target,rolled)+(name==='Bash'?(calc[1]||0):0),conversion=name==='Berserk'?1:['Concentrate','Frenzy'].includes(name)?Math.min(1,(calc[3]||0)/100):0;resolvedPhysical=physical*(1-conversion);if(conversion)hit(target,physical*conversion,'magic');if(conversion<1)hit(target,resolvedPhysical,'physical');itemHitEffects(target,resolvedPhysical,strikeItem);originalWeaponElementEffects(target);if(['Power Strike','Fire Claws','Poison Dagger','Rabies'].includes(name)){if(b.elementalDamage?.element==='poison')spellPoison(target,rollRange(b.elementalDamage)*25,b.elementDurationSeconds||2);else hit(target,rollRange(b.elementalDamage),b.elementalDamage?.element||'lightning');}}

 if(connected&&name==='Vengeance')for(const [i,element]of ['fire','cold','lightning'].entries())hit(e,base/(1+originalWeaponEnhancedDamage()/100)*(calc[i]||0)/100,element);
 if(name==='Charged Strike'){const count=3+Math.floor(n/5),baseAngle=Math.atan2(e.y-hero.y,e.x-hero.x);for(let i=0;i<count;i++){const angle=baseAngle+(i-(count-1)/2)*Math.PI/8;shoot(e,{x:e.x+Math.cos(angle)*100,y:e.y+Math.sin(angle)*100},rollRange(b.elementalDamage),'lightning',{charged:true,speed:67.5,life:3.08,skillName:'Charged Bolt',zigRemaining:0});}}
 if(name==='Lightning Strike'){if(connected)hit(e,rollRange(b.elementalDamage),'lightning');let last=e,seen=new Set([e]);for(let i=0;i<(calc[0]||n+2);i++){const next=area.enemies.find(a=>a.hp>0&&!seen.has(a)&&dist(a,last)<140);if(!next)break;seen.add(next);hit(next,rollRange(b.elementalDamage),'lightning');last=next;}}
 if(!connected)return true;
 if(name==='Sacrifice'){hero.hp-=dmg*(calc[1]||8)/100;if(hero.hp<=0)death();}
 if(['Bash','Smite'].includes(name))knockback(e,30);
 if(['Stun','Smite'].includes(name)&&!e.boss)e.stun=name==='Stun'?b.elementDurationSeconds:(calc[1]||15)/25;
 if(['Maul','Feral Rage','Frenzy'].includes(name))originalBuildChargeBuff(name,n,b);
 if(name==='Maul')e.stun=buffStat(name,'stunlength')/25;
 if(name==='Hunger')originalLifeSteal(e,resolvedPhysical*(1-originalMonsterResistance(e,'physical')/100),calc[1]||0,calc[2]||0);
 if(hero.buffs['Feral Rage'])originalLifeSteal(e,resolvedPhysical*(1-originalMonsterResistance(e,'physical')/100),buffStat('Feral Rage','lifedrainmindam'));
 if(name==='Dragon Tail')areaDamage(e,(b.radiusSubtiles||6)*TILE/5,dmg*(calc[0]||0)/100,'fire');
 if(name==='Conversion'&&!e.boss&&Math.random()<(calc[0]||0)/100)e.converted=b.durationSeconds||16;
 if(name==='Rabies')e.rabies={time:b.elementDurationSeconds||4,rate:e.poison};
 releaseOriginalCharges(e,resolvedPhysical);return true;
}
function releaseOriginalCharges(e,damage){
 for(const [name,ch]of Object.entries(hero.chargeSkills||{})){
  const b=combatSkill(name,ch.rank),count=ch.count;
  if(name==='Tiger Strike')continue;
  else if(name==='Cobra Strike'){const steal=(b.params[1]+(ch.rank-1)*b.params[2])/100;originalLifeSteal(e,damage*(1-originalMonsterResistance(e,'physical')/100),steal*100*(count===3?2:1),count>=2?steal*100*(count===3?2:1):0);}
  else if(name==='Phoenix Strike'){
   if(count===1)originalSkillEntity('meteor',name,ch.rank,e,{life:2.4,landing:2.4,radius:b.params[2]*TILE/5,damageMissile:'royalstrikemeteor',burnMissile:'royalstrikemeteorfire'});
   else if(count===2){let last=e,seen=new Set();for(let i=0;i<10&&last;i++){seen.add(last);hit(last,originalMissileDamage('royalstrikechainlightning',name,ch.rank),'lightning');const next=area.enemies.find(a=>a.hp>0&&!seen.has(a)&&dist(a,last)<150);if(next)originalSkillEntity('beam',name,ch.rank,last,{end:{x:next.x,y:next.y},life:.3,element:'lightning'});last=next;}}
   else for(let i=0;i<16;i++){const angle=i*Math.PI/8;spellMissile('Ice Bolt',ch.rank,e,{x:e.x+Math.cos(angle)*120,y:e.y+Math.sin(angle)*120},'cold',{damageOverride:originalMissileDamage('royalstrikechaosice',name,ch.rank),freeze:true});}
  }
  else{if(name==='Fists of Fire'&&count===3)originalSkillEntity('flame',name,ch.rank,e,{life:3,radius:35,element:'fire',burn:'fistsoffirefirewall'});if(name==='Claws of Thunder'&&count>=2){for(const stage of count===3?[2,3]:[2])for(let i=0;i<16;i++){const a=i*Math.PI/8;shoot(e,{x:e.x+Math.cos(a)*120,y:e.y+Math.sin(a)*120},originalMissileDamage(stage===3?'clawsofthunderbolt':'clawsofthundernova',name,ch.rank),'lightning',{charged:stage===3,skillName:stage===3?'Charged Bolt':'Nova',speed:120,life:1.5});}}const element=b.elementalDamage?.element||'fire',amount=rollRange(b.elementalDamage);hit(e,amount,element);if(count>=2&&name!=='Claws of Thunder')areaDamage(e,(b.params[1]||4)*TILE/5,amount,element);if(count===3&&element==='cold')originalColdEffect(e,b.elementDurationSeconds,true);}
 }hero.chargeSkills={};
}
function updateCombatSkills(dt){
 updateOriginalBarbarianWaves(dt);
 if(hero.skillMotion?.name==='Whirlwind')updateWhirlwind(dt);
 else if(hero.skillMotion){const m=hero.skillMotion;m.time+=dt;m.tick-=dt;const t=Math.min(1,m.time/m.duration),x=m.from.x+(m.to.x-m.from.x)*t,y=m.from.y+(m.to.y-m.from.y)*t;if(['Leap','Leap Attack'].includes(m.name)){hero.x=x;hero.y=y;hero.leapHeight=Math.sin(t*Math.PI)*35;}else moveTo(hero,x,y);if(m.name==='Whirlwind'&&m.tick<=0){m.tick=.2;const e=nearestEnemy(hero,65);if(e)hit(e,m.damage,'physical');}if(t>=1){if(['Leap','Leap Attack'].includes(m.name))resolveOriginalBarbarianLanding(m);else if(m.name==='Charge'&&m.target?.hp>0)hit(m.target,m.damage,'physical');hero.skillMotion=null;hero.leapHeight=0;}}
 for(const [name,ch]of Object.entries(hero.chargeSkills||{})){ch.time-=dt;if(ch.time<=0)delete hero.chargeSkills[name];}
 for(const e of area.enemies)if(e.cloak)e.cloak.time-=dt;
 for(const e of area.enemies)if(e.hp>0&&e.rabies){e.rabies.time-=dt;if(e.rabies.time<=0){e.rabies=null;continue;}for(const other of area.enemies)if(other!==e&&other.hp>0&&!other.rabies&&dist(other,e)<35){other.rabies={...e.rabies};spellPoison(other,e.rabies.rate,e.rabies.time);}}
}

function originalWeaponElementEffects(e){
if(hero.buffs.Enchant)hit(e,rollRange(combatSkill('Enchant',hero.buffs.Enchant.itemRank||rank('Enchant')).elementalDamage),'fire');
if(hero.buffs.Venom)spellPoison(e,rollRange(combatSkill('Venom',hero.buffs.Venom.itemRank||rank('Venom')).elementalDamage)*25,.4);
for(const aura of equippedItemAuras())if(['Holy Fire','Holy Freeze','Holy Shock'].includes(aura.name)){const b=aura.behavior;hit(e,rollRange(b.elementalDamage)*b.params[5],b.elementalDamage.element);}
if(['Holy Fire','Holy Freeze','Holy Shock'].includes(hero.activeSkill)){const b=combatSkill(hero.activeSkill);hit(e,rollRange(b.elementalDamage)*b.params[5],b.elementalDamage.element);}
}

function originalMonsterDefense(e){let flat=e.defense??e.level*12,percent=0;if(e.curse){const stats=originalSkillBehavior(e.curse.name,e.curse.rank||1,hero.skills).auraStats;flat+=stats.find(s=>s.stat==='armorclass')?.value||0;percent+=stats.find(s=>s.stat==='skill_armor_percent')?.value||0;}if(e.cloak?.time>0)percent+=e.cloak.defensePercent??combatSkill('Cloak of Shadows',e.cloak.rank).auraStats.find(s=>s.stat==='skill_armor_percent')?.value??0;percent+=enemyAuraStat(e,'skill_armor_percent');if(e.bloodlustUntil>enemyAIFrame())percent+=Number(ACT5_ENEMY_DATA.overseerSkills['Overseer Whip'].Param5);if(e.shoutUntil>enemyAIFrame())percent+=e.shoutDefense;return Math.max(0,flat*(1+percent/100));}
