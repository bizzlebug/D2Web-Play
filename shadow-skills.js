// Shadow actions have their own queues, stats and projectiles. Never swap global hero.
function shadowNativeAnimationSchedule(frameCount,rate,markers=[],frameBonus=0){
 // Byte-verified SUNIT scheduler (6FC8D150), not player breakpoint shorthand.
 if(!rate)return {endTicks:1,events:[]};
 let tick=0,index=frameBonus,position=frameBonus*256+rate;const events=[];
 for(;position<frameCount*256;position+=rate){tick++;for(const end=Math.floor(position/256);index<=end&&index<144;index++){const type=markers[index]||0;if(type>=1&&type<=4)events.push({tick,frame:index,type});}}
 return {endTicks:Math.max(1,tick)+1,events};
}
function shadowAnimationMode(mode){return mode==='A1'?'KK':mode;}
function shadowActionTiming(a,name){
 const mon=ORIGINAL_SHADOW_DATA.shadows.find(m=>m.Id===(a.skill==='Shadow Master'?'shadowmaster':'shadowwarrior')),native=shadowNative(name),states=originalNativePlayerStates('Assassin','claw',a.equipment.main,a.equipment.off);
 let mode=name==='Attack'?'A2':native.monanim||native.anim||'A2';for(let i=1;i<=8;i++)if((D2_SKILL_ALIASES[mon['Skill'+i]]||mon['Skill'+i])===name){mode=mon['Sk'+i+'mode'];break;}
 const steps=ORIGINAL_SHADOW_DATA.sequences[mode]?.map(s=>({mode:shadowAnimationMode(s.mode),frame:Number(s.frame),event:Number(s.event)||0})),sequence=steps?{steps,frames:steps.length}:null;
 const key=originalAvailablePlayerMode(states,originalPlayerModeKey(sequence?steps[0].mode:shadowAnimationMode(mode))),def=states[key],record=sequence?states.hitRecovery.originalAnimData:def.originalAnimData||ORIGINAL_SHADOW_DATA.animData['AI'+shadowAnimationMode(mode)+'HT2'];
 const casting=mode==='SC'||!!sequence&&native.seqtrans==='SC',attackRate=!casting&&(!sequence&&['A1','A2'].includes(mode)||native.UseAttackRate==='1'),speed=casting?shadowGear(a,'cast1')+shadowGear(a,'cast2')+shadowGear(a,'cast3'):attackRate?shadowGear(a,'swing1',a.equipment.main)+shadowGear(a,'swing2',a.equipment.main)+shadowGear(a,'swing3',a.equipment.main):0;
 const effective=Math.trunc(120*speed/(120+speed)),rightWSM=Number(whirlwindWeaponRow(a.equipment.main).speed||0),leftWSM=a.equipment.off?.type==='weapon'?Number(whirlwindWeaponRow(a.equipment.off).speed||0):rightWSM,wsm=Math.trunc((rightWSM+leftWSM)/2),slow=(a.slow>0?50:0)+(a.curse?.name==='Decrepify'?50:0),percent=casting?Math.min(175,100+effective):attackRate?Math.max(15,Math.min(175,100+effective+shadowBuffStat(a,'attackrate')+allyAuraStat(a,'attackrate')-wsm-slow)):100;
 const rate=sequence&&!attackRate?256:Math.max(1,Math.floor((sequence?256:record.rate)*percent/100)),frames=sequence?sequence.frames:record.frames;
 const markers=sequence?steps.map(s=>s.event):Array.from({length:frames},(_,i)=>record.events.find(e=>e.frame===i)?.type||0),schedule=shadowNativeAnimationSchedule(frames,rate,markers),duration=schedule.endTicks/25,eventTimes=schedule.events.filter(e=>[1,2,4].includes(e.type)).map(e=>e.tick/25);
 return {key,record,sequence,rate,frames,duration,endTicks:schedule.endTicks,eventTime:eventTimes[0]??duration/2,eventTimes,startFrame:0};
}
function shadowQueue(a,delay,resolve){const atFrame=(a.shadowActionStartFrame??shadowGameFrame())+Math.max(0,Math.round(delay*25));a.shadowActions.push({atFrame,at:atFrame/25,resolve,area:areaId,generation:a.shadowActionGeneration||0});}
function shadowRangeRoll(a,range){return range?Math.max(0,range.min+shadowRandom(a)*(range.max-range.min)):0;}
function shadowWeaponDamage(a,name='Attack',hand=0,extraED=0){
 const item=hand?a.equipment.off:a.equipment.main,row=whirlwindWeaponRow(item),min=Number(item?.damageMin||1),max=Number(item?.damageMax||min),str=a.shadowStrength+shadowGear(a,'str'),dex=a.shadowDexterity+shadowGear(a,'dex');
 const mastery=item?.weaponType==='claw'?shadowStat(a,'Claw Mastery','passive_mastery_melee_dmg'):0,tiger=SHADOW_CHARGES.includes(name)?0:(a.chargeSkills['Tiger Strike']?.count||0)*(shadowBehavior(a,'Tiger Strike',a.chargeSkills['Tiger Strike']?.rank||1).calculations[0]||0);
 const offED=Object.values(a.equipment).filter(i=>i.type!=='weapon').flatMap(i=>i.properties||[]).filter(p=>p.code==='dmg%').reduce((s,p)=>s+(p.value||0),0),ed=str*Number(row.StrBonus||0)/100+dex*Number(row.DexBonus||0)/100+mastery+offED+allyAuraStat(a,'damagepercent')+originalSpiritStat(a,'damagepercent')+extraED+tiger;
 let damage=(min+Math.floor(shadowRandom(a)*(max-min+1)))*(1+ed/100);
 const crit=shadowStat(a,'Claw Mastery','passive_mastery_melee_crit')/100;if(shadowRandom(a)<crit||shadowRandom(a)<shadowGear(a,'deadly',item)/100)damage*=2;return Math.max(0,damage);
}
function shadowHitCheck(a,e,name='Attack',hand=0){
 const b=name==='Attack'?null:shadowBehavior(a,name),r=b?.raw||{},item=hand?a.equipment.off:a.equipment.main,bonus=r.ToHitCalc?d2BehaviorFormula(r.ToHitCalc,name,shadowRank(a,name),a.shadowSkills,{characterLevel:a.level,effectiveRanks:a.shadowSkills})||0:Number(r.ToHit||0)+(shadowRank(a,name)-1)*Number(r.LevToHit||0);
 const ar=(a.shadowBaseAR+shadowGear(a,'att',item))*(1+(bonus+shadowGear(a,'att%',item)+shadowStat(a,'Claw Mastery','passive_mastery_melee_th')+allyAuraStat(a,'item_tohit_percent')+originalSpiritStat(a,'item_tohit_percent'))/100),def=originalMonsterDefense(e),level=a.level||hero.level;
 return shadowRandom(a)<Math.max(.05,Math.min(.95,2*ar/Math.max(1,ar+def)*level/Math.max(1,level+e.level)));
}
function shadowKickDamage(a,name,n){
 const b=shadowBehavior(a,name,n),tiger=a.chargeSkills['Tiger Strike'],ed=(name==='Dragon Tail'?0:b.params[1]+(n-1)*b.params[2])+(tiger?tiger.count*(shadowBehavior(a,'Tiger Strike',tiger.rank).calculations[0]||0):0),attributes=Math.max(1,a.shadowStrength+a.shadowDexterity+shadowGear(a,'str')+shadowGear(a,'dex')-20),row=D2_BASES[a.equipment.boots?.code]||{};
 const low=Math.floor(attributes/4)*(1+ed/100)+Number(row.mindam||0)*(1+(ed+a.shadowStrength*Number(row.StrBonus||0)/100+a.shadowDexterity*Number(row.DexBonus||0)/100)/100),high=Math.floor(attributes/3)*(1+ed/100)+Number(row.maxdam||0)*(1+(ed+a.shadowStrength*Number(row.StrBonus||0)/100+a.shadowDexterity*Number(row.DexBonus||0)/100)/100);
 return Math.max(1,Math.floor(low+shadowRandom(a)*(Math.max(low,high)-low+1)));
}
function shadowHit(a,e,amount,element='physical',periodic=false){if(!shadowHostile(e))return 0;const dealt=Math.min(e.hp,Math.max(0,amount)*(1-originalMonsterResistance(e,element,a)/100));hit(e,amount,element,periodic,a);return dealt;}
function shadowSteal(a,e,physical,life,mana=0){const profile=d2MonsterXPProfile(e),mon=ORIGINAL_NATIVE_SKILL_DATA.monsters[profile.baseId],drain=Number(mon?.Drain||0)/100;a.hp=Math.min(a.maxhp,a.hp+physical*drain*life/100);}
function shadowPushEntity(a,kind,name,n,point,extra={}){return originalSkillEntity(kind,name,n,point,{shadowEffect:true,shadowCaster:a,shadowSkillRanks:{...a.shadowSkills},owner:a,element:shadowBehavior(a,name,n)?.elementalDamage?.element||'physical',...extra});}
function shadowMissile(a,name,n,from,to,extra={}){const d=spellDirection(from,to),row=D2_SKILL_MISSILES[extra.linkedMissile],coldFrames=row?Number(row.ELen||0)+Math.min(7,n-1)*Number(row.ELevLen1||0)+Math.min(8,Math.max(0,n-8))*Number(row.ELevLen2||0)+Math.max(0,n-16)*Number(row.ELevLen3||0):0;return shadowPushEntity(a,'missile',name,n,from,{dx:d.x,dy:d.y,speed:230,life:2,radius:10,hit:new Set(),coldDuration:coldFrames/25,nextHitDelay:row?.NextHit==='1'?Number(row.NextDelay||0)/25:0,...extra});}
function shadowSkillBlast(a,name,n,point,radius,range,element){for(const e of area.enemies)if(shadowHostile(e)&&dist(e,point)<radius)shadowHit(a,e,shadowRangeRoll(a,range),element);shadowPushEntity(a,'explosion',name,n,point,{life:.35,radius,element});}
function shadowReleaseCharges(a,e,physical){
 for(const [name,ch]of Object.entries(a.chargeSkills)){
  const n=Math.max(ch.rank,shadowRank(a,name)),b=shadowBehavior(a,name,n),count=ch.count,element=b.elementalDamage?.element||'fire';
  if(name==='Tiger Strike')continue;
  if(name==='Cobra Strike'){shadowSteal(a,e,physical,(b.params[1]+(n-1)*b.params[2])*(count===3?2:1));continue;}
  if(name==='Phoenix Strike'){
   if(count===1)shadowPushEntity(a,'meteor',name,n,e,{life:2.4,radius:b.params[2]*TILE/5,shadowMissile:'royalstrikemeteor',burn:'royalstrikemeteorfire'});
   else if(count===2){let last=e,seen=new Set();for(let i=0;i<10&&last;i++){seen.add(last);shadowHit(a,last,shadowMissileDamage(a,'royalstrikechainlightning',name,n),'lightning');const next=area.enemies.find(x=>shadowHostile(x)&&!seen.has(x)&&dist(x,last)<150);if(next)shadowPushEntity(a,'beam',name,n,last,{end:{x:next.x,y:next.y},element:'lightning',life:.3});last=next;}}
   else for(let i=0;i<16;i++){const angle=i*Math.PI/8;shadowMissile(a,name,n,e,{x:e.x+Math.cos(angle)*100,y:e.y+Math.sin(angle)*100},{element:'cold',sprite:'cold',linkedMissile:'royalstrikechaosice',damage:shadowMissileDamage(a,'royalstrikechaosice',name,n),freeze:true});}
   continue;
  }
  shadowHit(a,e,shadowRangeRoll(a,b.elementalDamage),element);
  if(name==='Claws of Thunder'&&count>=2){for(const stage of count===3?[2,3]:[2])for(let i=0;i<16;i++){const angle=i*Math.PI/8;shadowMissile(a,name,n,e,{x:e.x+Math.cos(angle)*100,y:e.y+Math.sin(angle)*100},{element:'lightning',sprite:stage===3?'charged':'nova',linkedMissile:stage===3?'clawsofthunderbolt':'clawsofthundernova',damage:shadowMissileDamage(a,stage===3?'clawsofthunderbolt':'clawsofthundernova',name,n),charged:stage===3});}}
  else if(count>=2)shadowSkillBlast(a,name,n,e,(b.params[1]||4)*TILE/5,b.elementalDamage,element);
  if(name==='Fists of Fire'&&count===3)shadowPushEntity(a,'flame',name,n,e,{life:3,radius:b.params[2]*TILE/5,burn:'fistsoffirefirewall',element:'fire'});
  if(name==='Blades of Ice'&&count===3)originalColdEffect(e,b.elementDurationSeconds,true);
 }
 a.chargeSkills={};
}
function shadowItemDamage(a,e,item,physical){
 const properties=Object.values(a.equipment).filter(v=>v.type!=='weapon'||v===item).flatMap(v=>v.properties||[]);
 for(const p of properties){const element=({'dmg-fire':'fire','dmg-cold':'cold','dmg-ltng':'lightning','dmg-pois':'poison'})[p.code];if(!element)continue;const amount=(p.min||0)+shadowRandom(a)*((p.max||0)-(p.min||0));if(element==='poison')spellPoison(e,amount*25/256,Number(p.param||0)/25);else{shadowHit(a,e,amount,element);if(element==='cold')originalColdEffect(e,Number(p.param||0)/25);}}
 if(a.buffs.Venom){const b=a.buffs.Venom.behavior;spellPoison(e,shadowRangeRoll(a,b.elementalDamage)*25,.4);}
 shadowSteal(a,e,physical,shadowGear(a,'lifesteal',item));
}
function shadowMelee(a,name,n,e,hand=0){
 if(!shadowHostile(e)||shadowDistance(a,e)>6||!shadowHitCheck(a,e,name,hand))return false;
 const b=name==='Attack'?null:shadowBehavior(a,name,n),kick=['Dragon Talon','Dragon Tail','Dragon Flight'].includes(name),item=hand?a.equipment.off:a.equipment.main;
 let damage=kick?shadowKickDamage(a,name,n):shadowWeaponDamage(a,name,hand,name==='Dragon Claw'?b.calculations[0]||0:0);
 if(SHADOW_CHARGES.includes(name)){const old=a.chargeSkills[name];a.chargeSkills[name]={count:Math.min(3,(old?.count||0)+1),rank:n,time:b.durationSeconds||15};const physical=shadowHit(a,e,damage,'physical');shadowItemDamage(a,e,item,physical);return true;}
 const fire=a.chargeSkills['Fists of Fire'];if(fire){const ratio=Math.min(100,3*Math.max(fire.rank,shadowRank(a,'Fists of Fire')))/100;shadowHit(a,e,damage*ratio,'fire');damage*=1-ratio;}
 const physical=shadowHit(a,e,damage,'physical');shadowItemDamage(a,e,item,physical);
 if(name==='Dragon Tail')shadowSkillBlast(a,name,n,e,(b.radiusSubtiles||6)*TILE/5,{min:physical*(b.calculations[0]||0)/100,max:physical*(b.calculations[0]||0)/100},'fire');
 shadowReleaseCharges(a,e,physical);return true;
}
function shadowMissileDamage(a,missile,name,n,skills=a.shadowSkills){
 const r=D2_SKILL_MISSILES[missile];if(!r)return 0;const tiers=[Math.min(7,n-1),Math.min(8,Math.max(0,n-8)),Math.min(6,Math.max(0,n-16)),Math.min(6,Math.max(0,n-22)),Math.max(0,n-28)];let min=Number(r.EMin||0),max=Number(r.Emax||0);tiers.forEach((count,i)=>{min+=count*Number(r['MinELev'+(i+1)]||0);max+=count*Number(r['MaxELev'+(i+1)]||0);});const synergy=r.EDmgSymPerCalc?d2BehaviorFormula(r.EDmgSymPerCalc,name,n,skills,{characterLevel:a.level,effectiveRanks:skills})||0:0;return (min+shadowRandom(a)*(max-min))*Math.pow(2,Number(r.HitShift||0)-8)*(1+synergy/100);
}
function shadowPlaceTrap(a,name,n,target){
 const traps=originalSpellEntities.filter(e=>e.trap&&e.life>0);if(traps.length>=5){traps[0].life=0;originalSpellEntities=originalSpellEntities.filter(e=>e.life>0);}
 const b=originalSkillBehavior(name,n,hero.skills,{characterLevel:hero.level}),point=nearestFloor(area,target||a),sentinel=name==='Blade Sentinel';
 shadowPushEntity(a,sentinel?'sentinel':'trap',name,n,point,{trap:true,owner:hero,shadowTrap:true,shadowSkillRanks:{...hero.skills},trapBehavior:b,life:sentinel?4+(n-1)*.48:Infinity,origin:{x:a.x,y:a.y},target:{x:point.x,y:point.y},leg:0,tick:.6,shots:name==='Wake of Fire'?5:name==='Death Sentry'?5+Math.floor((hero.skills['Fire Blast']||0)/3):name==='Charged Bolt Sentry'?5+Math.floor((hero.skills['Lightning Sentry']||0)/4):10});
}
function resolveShadowSkill(a,name,n,target){
 const b=name==='Attack'?null:shadowBehavior(a,name,n),type=Number(shadowNative(name).aitype);
 if(SHADOW_BUFFS.includes(name)){if(name==='Fade')delete a.buffs['Burst of Speed'];if(name==='Burst of Speed')delete a.buffs.Fade;a.buffs[name]={time:b.durationSeconds||1e9,rank:n,behavior:b,auraStats:b.auraStats};return;}
 if(name==='Cloak of Shadows'){a.buffs[name]={time:b.durationSeconds,rank:n,behavior:b,auraStats:b.passiveStats};for(const e of area.enemies)if(shadowHostile(e)&&dist(e,a)<b.radiusSubtiles*TILE/5){e.cloak={rank:n,time:b.durationSeconds,defensePercent:b.auraStats.find(v=>v.stat==='skill_armor_percent')?.value||0};if(!e.boss)e.blind=b.durationSeconds;}return;}
 if(SHADOW_SENTRIES.includes(name)||name==='Blade Sentinel'){shadowPlaceTrap(a,name,n,target);return;}
 if(name==='Fire Blast'){shadowPushEntity(a,'lob',name,n,a,{life:.55,origin:{x:a.x,y:a.y},target:{x:target.x,y:target.y},radius:35});return;}
 if(name==='Shock Web'){shadowPushEntity(a,'web',name,n,target,{life:3.6,radius:45,element:'lightning'});return;}
 if(name==='Mind Blast'||name==='Psychic Hammer'){
  for(const e of area.enemies)if(shadowHostile(e)&&(name==='Psychic Hammer'?e===target:dist(e,target)<(b.radiusSubtiles||3)*TILE/5)){shadowHit(a,e,shadowRangeRoll(a,b.physicalDamage),'physical');if(name==='Psychic Hammer'){shadowHit(a,e,shadowRangeRoll(a,b.elementalDamage),'magic');const v=spellDirection(a,e);moveTo(e,e.x+v.x*20,e.y+v.y*20);}else if(!e.boss){e.stun=Math.max(e.stun||0,b.elementDurationSeconds);const chance=d2BehaviorFormula('dm56',name,n,a.shadowSkills)||0;if(shadowRandom(a)<chance/100)e.converted=(b.params[3]+shadowRandom(a)*b.params[4])/25;}}
  shadowPushEntity(a,'visual',name,n,target,{life:.64});return;
 }
 if(name==='Blade Fury'){shadowMissile(a,name,n,a,target,{element:'physical',weapon:true,weaponFraction:b.weaponDamageFraction||.75,flatDamage:b.physicalDamage});return;}
 if(name==='Dragon Flight'){const v=spellDirection(target,a),p=nearestFloor(area,{x:target.x+v.x*3*TILE/5,y:target.y+v.y*3*TILE/5});a.x=p.x;a.y=p.y;shadowMelee(a,name,n,target);return;}
 if(name==='Attack'||type===4||type===12)shadowMelee(a,name,n,target);
}
function startShadowSkill(a,name,target){
 if(!isOriginalShadow(a)||a.hp<=0||shadowGameFrame()<Math.round((a.shadowActionUntil||0)*25)||name!=='Attack'&&!shadowCanUse(a,name,target))return false;
 const type=Number(shadowNative(name).aitype),melee=name==='Attack'||type===4||type===12;
 if(melee&&shadowDistance(a,target)>5){a.shadowMoveTarget=target;return true;}
 if(name!=='Attack'&&![1,2].includes(type)&&!shadowHostile(target))return false;
 const n=name==='Attack'?1:shadowRank(a,name),b=name==='Attack'?null:shadowBehavior(a,name,n),timing=shadowActionTiming(a,name);
 a.shadowActionGeneration=(a.shadowActionGeneration||0)+1;beginAttackAnimation(a,target,melee||name==='Dragon Flight'?'melee':'cast');a.attackSkill=name;a.actionTiming=timing;a.attackDuration=timing.duration;a.shadowActionStartFrame=shadowGameFrame();a.attackStarted=a.shadowActionStartFrame/25;a.shadowActionEndFrame=a.shadowActionStartFrame+timing.endTicks;a.shadowActionUntil=a.shadowActionEndFrame/25;shadowScheduleThink(a,0);a.walking=a.running=false;a.shadowMoveTarget=null;
 if(b?.castDelaySeconds)a.shadowDelayUntil=(shadowGameFrame()+Math.round(b.castDelaySeconds*25))/25;
 const events=timing.eventTimes.length?timing.eventTimes:[timing.eventTime];
 if(name==='Dragon Flight'){shadowQueue(a,events.at(-1),()=>resolveShadowSkill(a,name,n,target));}
 else if(name==='Dragon Claw'){for(let i=0;i<2;i++)shadowQueue(a,events[i]??timing.eventTime+i*timing.duration/2,()=>shadowMelee(a,name,n,target,i));}
 else if(name==='Dragon Talon'){const count=Math.max(1,Math.floor(b.calculations[0]||1)),cycle=originalRepeatCycle(timing,100);for(let i=0;i<count;i++)shadowQueue(a,timing.eventTime+i*cycle.eventTime,()=>{if(i>0){a.actionTiming={...timing,startFrame:cycle.startFrame};a.attackStarted=clock-cycle.eventTime;a.attackDuration=cycle.duration;}shadowMelee(a,name,n,target);});a.shadowActionEndFrame=Math.max(a.shadowActionEndFrame,a.shadowActionStartFrame+Math.round((timing.eventTime+(count-1)*cycle.eventTime+cycle.duration)*25));a.shadowActionUntil=a.shadowActionEndFrame/25;}
 else if(SHADOW_CHARGES.includes(name)&&timing.sequence){for(let i=0;i<events.length;i++)shadowQueue(a,events[i],()=>shadowMelee(a,name,n,target,i%2));}
 else shadowQueue(a,timing.eventTime,()=>resolveShadowSkill(a,name,n,target));
 a.shadowNeutralEndFrame=a.shadowActionEndFrame;return true;
}
function updateOriginalShadows(dt){
 for(const a of summons.filter(isOriginalShadow)){
  initializeOriginalShadow(a);if(a.hp<=0){a.shadowActions=[];continue;}
  for(const [name,b]of Object.entries(a.buffs)){b.time-=dt;if(b.time<=0)delete a.buffs[name];}
  for(const [name,ch]of Object.entries(a.chargeSkills)){ch.time-=dt;if(ch.time<=0)delete a.chargeSkills[name];}
  const ready=a.shadowActions.filter(x=>x.atFrame<=shadowGameFrame());a.shadowActions=a.shadowActions.filter(x=>x.atFrame>shadowGameFrame());for(const action of ready)if(action.area===areaId&&a.hp>0&&action.generation===(a.shadowActionGeneration||0))action.resolve();shadowFinishAnimation(a);
  if(a.buffs['Blade Shield']&&areaId!=='camp'){a.shadowShieldTick=(a.shadowShieldTick||0)-dt;if(a.shadowShieldTick<=0){a.shadowShieldTick=1;const n=a.buffs['Blade Shield'].rank,b=shadowBehavior(a,'Blade Shield',n);for(const e of area.enemies)if(shadowHostile(e)&&shadowDistance(a,e)<6)shadowHit(a,e,shadowWeaponDamage(a,'Blade Shield')*(b.weaponDamageFraction||.25)+shadowRangeRoll(a,b.physicalDamage),'physical',true);}}
 }
}
function shadowEntityBehavior(e){return e.trapBehavior||originalSkillBehavior(e.name,e.n,e.shadowSkillRanks,{characterLevel:e.shadowCaster.level,effectiveRanks:e.shadowSkillRanks});}
function shadowEntityDamage(e,target,scale=1){
 const a=e.shadowCaster,b=shadowEntityBehavior(e),el=e.element||b.elementalDamage?.element||'physical';
 if(e.weapon){if(!shadowHitCheck(a,target,e.name))return;const physical=shadowHit(a,target,shadowWeaponDamage(a,e.name)*(e.weaponFraction||1)+shadowRangeRoll(a,e.flatDamage),'physical');shadowItemDamage(a,target,a.equipment.main,physical);return;}
 const damage=e.damage??shadowRangeRoll(a,el==='physical'?b.physicalDamage:b.elementalDamage);
 if(el==='poison')spellPoison(target,damage*25,b.elementDurationSeconds);else shadowHit(a,target,damage*scale,el,true);
 if(el==='cold')originalColdEffect(target,e.coldDuration||b.elementDurationSeconds,e.freeze);
}
function updateShadowEntity(e,dt){
 const a=e.shadowCaster,b=shadowEntityBehavior(e);if(!a)return;
 if(e.kind==='trap'){
  updateOriginalTrap(e,(target,corpse=null,pulse=1)=>{
   if(corpse){if(corpse.hp<=0&&!corpse.used&&area.enemies.includes(corpse))corpseDetonation(corpse,.4+shadowRandom(a)*.4,(10+e.n-1)*TILE/5);return;}
  if(e.name==='Wake of Fire'){const d=spellDirection(e,target);shadowPushEntity(a,'firewave',e.name,e.n,e,{dx:d.x,dy:d.y,speed:110,life:1,element:'fire',trapBehavior:b,shadowSkillRanks:e.shadowSkillRanks});}
  else if(e.name==='Wake of Inferno'){const frames=pulse,d=spellDirection(e,target),length=(20+(e.shadowSkillRanks['Wake of Fire']||0))*TILE/5,end={x:e.x+d.x*length,y:e.y+d.y*length};shadowPushEntity(a,'beam',e.name,e.n,e,{end,life:frames/25,element:'fire'});for(const x of area.enemies)if(shadowHostile(x)&&spellLineDistance(x,e,end)<18)shadowEntityDamage(e,x,frames);}
  else if(e.name==='Charged Bolt Sentry'){const count=5+Math.floor((e.shadowSkillRanks['Shock Web']||0)/3);for(let i=0;i<count;i++)shoot(e,{x:target.x+(i-(count-1)/2)*20,y:target.y},shadowRangeRoll(a,b.elementalDamage),'lightning',{owner:a,skillName:'Charged Bolt',charged:true,speed:67.5,life:3.08,zigRemaining:0});}
  else{const d=spellDirection(e,target),end={x:e.x+d.x*25*TILE/5,y:e.y+d.y*25*TILE/5};shadowPushEntity(a,'beam',e.name,e.n,e,{end,life:.2,element:'lightning'});for(const x of area.enemies)if(shadowHostile(x)&&spellLineDistance(x,e,end)<12)shadowEntityDamage(e,x);}
  },e.shadowSkillRanks,()=>shadowRandom(a));
 }else if(e.kind==='sentinel'){
  const dest=e.leg?e.origin:e.target,d=spellDirection(e,dest);e.x+=d.x*110*dt;e.y+=d.y*110*dt;if(dist(e,dest)<8)e.leg=1-e.leg;
  e.hitTimes=e.hitTimes||new Map();for(const target of area.enemies)if(shadowHostile(target)&&dist(target,e)<20&&(e.hitTimes.get(target)||0)<=clock){e.hitTimes.set(target,clock+1);if(shadowHitCheck(a,target,e.name))shadowHit(a,target,shadowWeaponDamage(a,e.name)*.375+shadowRangeRoll(a,b.physicalDamage),'physical');}
 }else if(e.kind==='lob'){
  const t=Math.min(1,e.age/.55);e.x=e.origin.x+(e.target.x-e.origin.x)*t;e.y=e.origin.y+(e.target.y-e.origin.y)*t;if(e.life<=0)for(const target of area.enemies)if(shadowHostile(target)&&dist(target,e)<e.radius)shadowEntityDamage(e,target);
 }else if(e.kind==='web'||e.kind==='flame'){
  if(e.tick<=0){e.tick=e.kind==='web'?1:.2;for(const target of area.enemies)if(shadowHostile(target)&&dist(target,e)<e.radius){if(e.burn)shadowHit(a,target,shadowMissileDamage(a,e.burn,e.name,e.n,e.shadowSkillRanks)*5,e.element,true);else shadowEntityDamage(e,target);}}
 }else if(e.kind==='meteor'){
  if(e.life<=0){for(const target of area.enemies)if(shadowHostile(target)&&dist(target,e)<e.radius)shadowHit(a,target,shadowMissileDamage(a,e.shadowMissile,e.name,e.n,e.shadowSkillRanks),'fire');if(e.burn)shadowPushEntity(a,'flame',e.name,e.n,e,{life:(b.params[3]+(e.n-1)*b.params[4])/25,radius:e.radius,burn:e.burn,element:'fire',shadowSkillRanks:e.shadowSkillRanks});}
 }else if(e.kind==='missile'||e.kind==='firewave'){
  const before={x:e.x,y:e.y};e.x+=e.dx*e.speed*dt;e.y+=e.dy*e.speed*dt;if(!passable(e.x,e.y)){e.life=0;return;}
  for(const target of area.enemies)if(shadowHostile(target)&&!e.hit.has(target)&&spellLineDistance(target,before,e)<(e.kind==='firewave'?20+e.age*35:e.radius||10)&&acceptMissileHit(target,Math.round((e.nextHitDelay||0)*25))){e.hit.add(target);shadowEntityDamage(e,target);if(e.kind!=='firewave'){e.life=0;break;}}
 }
}
function shadowDefense(a){return (a.shadowBaseDefense+Object.values(a.equipment||{}).reduce((s,v)=>s+(v.defense||0),0))*(1+(a.shadowArmorPercent+shadowBuffStat(a,'item_armor_percent'))/100);}
function interruptShadowAction(a,mode='hitRecovery'){
 const states=originalNativePlayerStates('Assassin','claw',a.equipment.main,a.equipment.off),art=states[mode];if(!art)return false;
 const record=art.originalAnimData||art,speed=mode==='block'?shadowGear(a,'block1')+shadowGear(a,'block2')+shadowGear(a,'block3'):shadowGear(a,'balance1')+shadowGear(a,'balance2')+shadowGear(a,'balance3'),effective=Math.trunc(120*speed/(120+speed)),rate=Math.max(1,Math.trunc((record.rate||256)*(50+effective)/100)),schedule=shadowNativeAnimationSchedule(record.frames||art.frames,rate);
 a.shadowActionGeneration=(a.shadowActionGeneration||0)+1;a.shadowActions=[];a.shadowRepeat=0;a.shadowRepeatTarget=null;a.shadowMoveTarget=null;a.walking=a.running=false;a.pendingAttack=null;
 const frame=shadowGameFrame();a.actionTiming={key:mode,record,rate,frames:record.frames||art.frames,duration:schedule.endTicks/25,endTicks:schedule.endTicks,startFrame:0,eventTimes:[]};a.attackStarted=frame/25;a.attackDuration=schedule.endTicks/25;a.attackKind=mode;a.attackSkill=null;a.shadowActionEndFrame=frame+schedule.endTicks;a.shadowActionUntil=a.shadowActionEndFrame/25;a.shadowNeutralEndFrame=a.shadowActionEndFrame;shadowScheduleThink(a,0);return true;
}
function shadowNeedsRecovery(a,damage,element,hitClass=0){
 if(element==='poison'||damage<1||a.frozen>0)return false;if(a.stun>0)return true;
 const divisor=({OneHandSwingVsSmall:8,OneHandThrust:8,Bow:8,Crossbow:8,TwoHandSwingVsLarge:64,TwoHandSwingVsSmall:32,Club:32})[hitClass]||16,maxHP=Math.trunc(a.maxhp*256),fixed=Math.trunc(damage*256);if(fixed<Math.trunc(maxHP/divisor))return false;if(fixed<Math.trunc(maxHP/(divisor/2))&&shadowRoll(a,2)===0)return false;if(fixed<Math.trunc(maxHP/(divisor/4))&&shadowRoll(a,4)===0)return false;return true;
}
function shadowReceiveDamage(a,amount,element,hitClass=0){
 if(!a.shadowInitialized)initializeOriginalShadow(a);
 const block=shadowStat(a,'Weapon Block','passive_weaponblock');if(!a.walking&&!a.running&&a.equipment.main?.weaponType==='claw'&&a.equipment.off?.weaponType==='claw'&&shadowRoll(a,100)<block)return false;
 const native=({fire:'fire',cold:'cold',lightning:'light',poison:'poison',physical:'physical'})[element],stat=({fire:'fireresist',cold:'coldresist',lightning:'lightresist',poison:'poisonresist',physical:'damageresist'})[element],gear=({fire:'res-fire',cold:'res-cold',lightning:'res-ltng',poison:'res-pois',physical:'red-dmg%'})[element];
 const resistance=(a.shadowBaseResist[native]||0)+shadowBuffStat(a,stat)+shadowGear(a,gear)+(element==='physical'?0:shadowGear(a,'res-all'))+allyAuraStat(a,stat),cap=100;
 const damage=Math.max(0,amount)*(1-Math.max(-100,Math.min(cap,resistance))/100);a.hp-=damage;if(a.hp<=0){a.shadowActions=[];a.shadowRepeat=0;a.shadowNeutralEndFrame=null;}else if(shadowNeedsRecovery(a,damage,element,hitClass))interruptShadowAction(a);return true;
}
function drawOriginalShadow(c,a,x,y){return drawOriginalPlayer(c,x,y,'Assassin',{world:true,scale:1,weaponType:'claw',mainItem:a.equipment?.main,offhandItem:a.equipment?.off,offhand:false,angle:a.facingAngle,attack:attackProgress(a),actionTiming:a.actionTiming,actionElapsed:clock-(a.attackStarted||0),attackSkill:a.attackSkill,attackKind:a.attackKind,walk:a.walking,run:a.running});}
function resetShadowCombat(){shadowOwnerTarget=null;for(const a of summons.filter(isOriginalShadow)){a.shadowActions=[];a.shadowMoveTarget=null;a.shadowFollowOwner=false;a.shadowRepeat=0;a.shadowRepeatTarget=null;a.shadowActionUntil=0;a.shadowNeutralEndFrame=null;a.attackStarted=undefined;shadowScheduleThink(a,shadowGameFrame()+20);}}
