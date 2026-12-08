// Poison Nova: original 64-ray target table and Missiles.txt motion at 25 Hz.
const ORIGINAL_POISON_NOVA_OFFSETS=[[30,0],[29,2],[29,5],[28,8],[27,11],[26,14],[24,16],[23,19],[21,21],[19,23],[16,24],[14,26],[11,27],[8,28],[5,29],[2,29],[0,30],[-2,29],[-5,29],[-8,28],[-11,27],[-14,26],[-16,24],[-19,23],[-21,21],[-23,19],[-24,16],[-26,14],[-27,11],[-28,8],[-29,5],[-29,2],[-30,0],[-29,-2],[-29,-5],[-28,-8],[-27,-11],[-26,-14],[-24,-16],[-23,-19],[-21,-21],[-19,-23],[-16,-24],[-14,-26],[-11,-27],[-8,-28],[-5,-29],[-2,-29],[0,-30],[2,-29],[5,-29],[8,-28],[11,-27],[14,-26],[16,-24],[19,-23],[21,-21],[23,-19],[24,-16],[26,-14],[27,-11],[28,-8],[29,-5],[29,-2]];
function originalPoisonNovaRadius(age){return Math.min(30,Math.floor(Math.max(0,age)*25+1e-7))*12*.75*TILE/5/16;}
let originalPoisonNovaRingImage=null;
function drawOriginalPoisonNova(c,a){
 if(a.age>=30/25)return true;
 if(typeof ORIGINAL_POISON_NOVA_RING==='undefined'||typeof Image==='undefined')return false;
 if(!originalPoisonNovaRingImage){originalPoisonNovaRingImage=new Image();originalPoisonNovaRingImage.src=ORIGINAL_POISON_NOVA_RING.src;}
 if(!originalPoisonNovaRingImage.complete||!originalPoisonNovaRingImage.naturalWidth)return false;
 const f=ORIGINAL_POISON_NOVA_RING.frames[Math.min(29,Math.floor(Math.max(0,a.age)*25+1e-7))],p=project(a.x,a.y),scale=TILE/ORIGINAL_POISON_NOVA_RING.worldTile;
 c.save();c.imageSmoothingEnabled=false;c.globalCompositeOperation='lighter';
 c.drawImage(originalPoisonNovaRingImage,f.x,f.y,f.width,f.height,Math.round(p.x+f.offsetX*scale),Math.round(p.y+f.offsetY*scale),f.width*scale,f.height*scale);c.restore();return true;
}
// Native sentry AI/animation times are integer 25 Hz ticks. Damage context stays with the caster.
function originalTrapDecision(a,random=Math.random){
 const target=area.enemies.filter(e=>e.hp>0&&!(e.converted>0)).sort((x,y)=>dist(x,a)-dist(y,a))[0];
 if(!target)return {retry:a.name==='Death Sentry'?30:15};
 const range=({'Wake of Fire':15,'Wake of Inferno':13,'Death Sentry':16})[a.name]||25;
 if(a.name==='Death Sentry'){
  const corpse=area.enemies.find(e=>originalCorpseAvailable(e,'Death Sentry')&&e!==a.lastCorpse&&dist(e,target)<(10+a.n-1)/2*TILE/5);
  if(corpse)return {target,corpse};
  if(dist(a,target)>=range*TILE/5||random()>=.5)return {retry:1}; // Zero native idle delay advances at least one browser game tick.
 }else if(dist(a,target)>=range*TILE/5)return {retry:15};
 return {target};
}
function updateOriginalTrap(a,emit,skills=hero.skills,random=Math.random){
 if(areaId==='camp'||hero.dead||hero.hp<=0||!a.owner){a.life=0;return;}
 const now=Math.floor(a.age*25+1e-7),state=a.trapTiming||(a.trapTiming={think:25,pending:null});
 for(let guard=0;guard<1000&&a.life>0;guard++){
  if(state.pending){
   const p=state.pending;if(p.at>now)break;
   emit(p.target,p.corpse,p.breath?3:1);
   if(p.breath&&p.at<p.deadline){p.at+=3;continue;}
   state.pending=null;
   continue;
  }
  if(state.think>now)break;
  if(a.shots<=0){a.life=0;break;}
  const decision=originalTrapDecision(a,random),start=state.think;
  if(!decision.target){state.think+=decision.retry;continue;}
  a.shots--;a.trapAttackStart=start/25;a.trapTarget=decision.corpse||decision.target;
  const fire=a.name==='Wake of Fire',breath=a.name==='Wake of Inferno';
  const duration=15+(skills['Wake of Fire']||0),last=1+3*Math.ceil((duration-1)/3);
  a.trapAttackDuration=(breath?last+14:fire?2:15)/25;
  state.pending={...decision,at:start+(breath||fire||decision.corpse?1:2),breath,deadline:start+duration};
  if(decision.corpse)a.lastCorpse=decision.corpse;
  state.think=start+(breath?last+29:fire?17:30);
 }
}

/* Skill-specific simulation. Original Skills/Missiles parameters are preferred;
 * world distances are adapted to the browser map's tile scale (5 subtiles/tile).
 * This is not an emulation of Diablo II's frame-accurate collision engine. */
let originalSpellEntities=[],originalSpellSerial=0;
function resetOriginalSkills(){originalSpellEntities=[];if(typeof resetShadowCombat==='function')resetShadowCombat();}
function skillBehavior(name,n){return typeof combatSkill==='function'?combatSkill(name,n):typeof originalSkillBehavior==='function'?originalSkillBehavior(name,n,hero.skills):{};}
function spellDamage(name,n,component='elemental'){
 const behavior=skillBehavior(name,n),range=component==='physical'?behavior.physicalDamage:behavior.elementalDamage;
 if(range&&Number.isFinite(range.min)&&Number.isFinite(range.max)){let result=range.min+Math.random()*(range.max-range.min);if(name==='Blessed Hammer'&&hero.activeSkill==='Concentration')result*=1+currentAuraStat('damagepercent')/200;return result;}
 const known=typeof d2SkillDamageRange==='function'&&d2SkillDamageRange(name,n,hero.skills);
 return known?known.min+Math.random()*(known.max-known.min):0;
}
function originalMissileDamage(missile,name,n){
 const r=typeof D2_SKILL_MISSILES!=='undefined'?D2_SKILL_MISSILES[missile]:null;if(!r)return 0;
 const tiers=[Math.min(7,n-1),Math.min(8,Math.max(0,n-8)),Math.min(6,Math.max(0,n-16)),Math.min(6,Math.max(0,n-22)),Math.max(0,n-28)];
 let lo=Number(r.EMin)||0,hi=Number(r.Emax)||0;tiers.forEach((count,i)=>{lo+=count*(Number(r['MinELev'+(i+1)])||0);hi+=count*(Number(r['MaxELev'+(i+1)])||0);});
 const synergy=typeof d2BehaviorFormula==='function'&&r.EDmgSymPerCalc?d2BehaviorFormula(r.EDmgSymPerCalc,name,n,hero.skills)||0:0;
 return (lo+Math.random()*(hi-lo))*Math.pow(2,Number(r.HitShift||0)-8)*(1+synergy/100);
}
function originalSkillEntity(kind,name,n,p,extra={}){const a={kind,name,n,x:p.x,y:p.y,owner:Object.hasOwn(p,'owner')?p.owner:p.originalSummon||p===merc?p:hero,age:0,bornAt:heroCombatResolvingAt??clock,life:1,tick:0,hit:new Set(),id:++originalSpellSerial,...extra};originalSpellEntities.push(a);return a;}
function spellDirection(from,to){let x=to.x-from.x,y=to.y-from.y,d=Math.hypot(x,y)||1;return{x:x/d,y:y/d};}
function spellLineDistance(p,a,b){const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy,t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.y-a.y)*dy)/(len||1)));return Math.hypot(p.x-a.x-dx*t,p.y-a.y-dy*t);}
function spellPoison(e,rate,duration){if(e.hp<=0)return;if(typeof originalMonsterResistance==='function')rate*=1-originalMonsterResistance(e,'poison')/100;if(rate<=0)return;if(rate>=(e.poison||0)||e.poisonTime<=0){e.poison=rate;e.poisonTime=duration;}}
function spellHit(e,name,n,el,scale=1,periodic=false,source=hero){const b=skillBehavior(name,n);let damage=spellDamage(name,n)*scale;if(el==='poison'){const duration=Math.max(.4,b.elementDurationSeconds||Number(b.raw?.ELen||50)/25);spellPoison(e,damage*25,duration);}else {hit(e,damage,el,periodic,source);if(el==='cold')originalColdEffect(e,b.elementDurationSeconds,false);}}
function spellBlast(p,r,name,n,element,scale=1){for(const e of area.enemies)if(e.hp>0&&dist(e,p)<r)spellHit(e,name,n,element,scale);effect(p.x,p.y,'burst',element==='cold'?'#b9eaff':element==='poison'?'#5eb441':'#e58a40',.4,r);}
function spellMissile(name,n,from,to,element,opt={}){
 const d=spellDirection(from,to),missile=opt.missile||D2_SKILL_BEHAVIOR_DATA[name]?.srvmissile;
 const row=D2_SKILL_MISSILES[missile]||ACT23_COMBAT.missiles?.[missile];
 const speed=row?.Vel&&!Number(row.Accel)?sorceressMissileSpeed(Number(row.Vel)):230;
 const life=row?.Range?(Number(row.Range)+(n-1)*Number(row.LevRange||0))/25:2;
 return originalSkillEntity('missile',name,n,from,{dx:d.x,dy:d.y,speed,life,missile,element,radius:9,nextHitDelay:row?.NextHit==='1'?Number(row.NextDelay)/25:0,...opt});
}
function corpseDetonation(corpse,percent=.7+Math.random()*.5,radius=75){if(!originalCorpseAvailable(corpse,'Corpse Explosion'))return;corpse.used=true;for(const e of area.enemies)if(e.hp>0&&dist(e,corpse)<radius){hit(e,corpse.maxhp*percent/2,'physical');hit(e,corpse.maxhp*percent/2,'fire');}originalSkillEntity('explosion','Corpse Explosion',1,corpse,{life:.45,radius});}
function sorceressMissileSpeed(velocity){return velocity*.75*TILE/5/16*25;}
function startSorceressLightning(name,n,from,target,aim,jumps,visited){
 const direction=spellDirection(from,aim);
 return originalSkillEntity('lightningflight',name,n,from,{missile:name==='Lightning'?'lightningbolt':'chainlightning',origin:{x:from.x,y:from.y},dx:direction.x,dy:direction.y,target,jumps,visited,life:1,element:'lightning'});
}
function advanceSorceressLightning(a,dt){
 const before={x:a.x,y:a.y},step=sorceressMissileSpeed(30)*dt;
 if(a.target&&a.target.hp>0){const d=spellDirection(a,a.target);a.dx=d.x;a.dy=d.y;}
 const distance=a.target?Math.min(step,dist(a,a.target)):step;
 a.x+=a.dx*distance;a.y+=a.dy*distance;
 if(!enemyMissileLineClear(before,a)){a.life=0;return;}
 for(const enemy of area.enemies){
  if(enemy.hp<=0||a.visited.has(enemy)||spellLineDistance(enemy,before,a)>13)continue;
  const row=D2_SKILL_MISSILES[a.missile];
  if(row?.NextHit==='1'&&!acceptMissileHit(enemy,Number(row.NextDelay)))continue;
  a.visited.add(enemy);spellHit(enemy,a.name,a.n,'lightning');
  if(a.name==='Chain Lightning'){
   a.life=0;
   const next=area.enemies.filter(e=>e.hp>0&&!a.visited.has(e)&&dist(e,enemy)<20*TILE/5&&enemyMissileLineClear(enemy,e)).sort((l,r)=>dist(l,enemy)-dist(r,enemy))[0];
   if(next&&a.jumps>1)startSorceressLightning(a.name,a.n,enemy,next,next,a.jumps-1,a.visited);
   break;
  }
 }
}
function castOriginalSkill(c){
 const {name,n,s,point,p,e,corpse,el}=c,b=skillBehavior(name,n),d=spellDirection(hero,point);
 if(name==='Frozen Orb'){playGameSound('sorceress_glacialspike_1');originalSkillEntity('orb',name,n,hero,{missile:'frozenorb',dx:d.x,dy:d.y,speed:sorceressMissileSpeed(10),life:30/25,emit:0,angle:0});return true;}
 if(name==='Blessed Hammer'){originalSkillEntity('hammer',name,n,hero,{missile:'blessedhammer',cx:hero.x,cy:hero.y,life:4.8,angle:-Math.PI/2,radius:12});return true;}
 if(name==='Lightning'||name==='Chain Lightning'){
  const target=name==='Chain Lightning'?(e||nearestEnemy(point,65)):null;
  startSorceressLightning(name,n,hero,target,target||point,Math.max(1,Math.floor(b.calculations[0]||1)),new Set());
  playGameSound('sorceress_lightning_1');
  return true;
 }
 if(name==='Inferno'||name==='Arctic Blast'){
  // Each repeated cast refreshes a short continuous breath. No detached circular field.
  let a=originalSpellEntities.find(a=>a.kind==='breath'&&a.name===name);if(!a)a=originalSkillEntity('breath',name,n,hero,{life:.25});Object.assign(a,{dx:d.x,dy:d.y,life:.25,n,element:el,length:Math.max(55,(b.radiusSubtiles||12)*TILE/5)});hero.castCD=.08;return true;
 }
 if(name==='Fire Wall'){originalSkillEntity('wallflame',name,n,point,{dx:-d.y,dy:d.x,life:3.6,length:90+n*5,element:'fire'});return true;}
 if(name==='Blaze'){hero.buffs.Blaze={time:b.durationSeconds||5};return true;}
 if(name==='Meteor'){playGameSound('sorceress_meteor');originalSkillEntity('meteor',name,n,point,{missile:'meteorcenter',life:2.4,landing:2.4,radius:55});return true;}
 if(name==='Blizzard'){originalSkillEntity('blizzard',name,n,point,{missile:'blizzardcenter',life:4,radius:80});return true;}
 if(name==='Fissure'){originalSkillEntity('fissure',name,n,point,{life:3.2,radius:80,vents:[]});return true;}
 if(name==='Volcano'){originalSkillEntity('volcano',name,n,point,{life:6,radius:75});return true;}
 if(name==='Firestorm'){for(let i=-1;i<=1;i++)originalSkillEntity('firestream',name,n,hero,{missile:'firestorm',dx:d.x,dy:d.y,angle:i*.3,life:1.2,speed:90,trail:0,element:'fire'});return true;}
 if(name==='Tornado'||name==='Twister'){const count=name==='Twister'?3:1;for(let i=0;i<count;i++){let angle=(i-(count-1)/2)*.3;spellMissile(name,n,hero,{x:hero.x+d.x*Math.cos(angle)*100-d.y*Math.sin(angle)*100,y:hero.y+d.x*Math.sin(angle)*100+d.y*Math.cos(angle)*100},'physical',{kind:'wind',speed:100,life:2,stun:name==='Twister'?.4:0});}return true;}
 if(name==='Molten Boulder'){spellMissile(name,n,hero,point,'fire',{kind:'boulder',speed:75,life:2.2,radius:16});return true;}
 if(name==='Poison Nova'){originalSkillEntity('nova',name,n,hero,{life:30/25,maxRadius:originalPoisonNovaRadius(30/25),element:el});return true;}
 if(['Nova','Frost Nova'].includes(name)){const life=(name==='Nova'?13:14)/25;playGameSound(name==='Nova'?'sorceress_nova':'sorceress_frostnova');originalSkillEntity('nova',name,n,hero,{life,maxRadius:sorceressMissileSpeed(24)*life,sorcNova:true,element:el});return true;}
 if(name==='Shock Wave'){originalSkillEntity('cone',name,n,hero,{life:.5,dx:d.x,dy:d.y,element:'physical',maxRadius:120});return true;}
 if(name==='Corpse Explosion'){if(corpse)corpseDetonation(corpse,.7+Math.random()*.5,(b.radiusSubtiles||5)*TILE/5);return true;}
 if(name==='Poison Explosion'){if(originalCorpseAvailable(corpse,name)){corpse.used=true;originalSkillEntity('poisoncloud',name,n,corpse,{life:2,radius:55,element:'poison'});}return true;}
 if(name==='Poison Javelin'||name==='Plague Javelin'){spellMissile(name,n,hero,point,'physical',{poisonTrail:name==='Poison Javelin',poisonBurst:name==='Plague Javelin',trail:0,weapon:true,life:1.5});return true;}
 if(name==='Hydra'){for(let i=0;i<3;i++)originalSkillEntity('hydra',name,n,{x:point.x+(i-1)*13,y:point.y+Math.abs(i-1)*8},{life:10,tick:i*.2,head:i,owner:{mastery:{fire:hero.cls===1&&rank('Fire Mastery')?1.23+rank('Fire Mastery')*.07:1}}});return true;}
 if(['Charged Bolt Sentry','Lightning Sentry','Death Sentry','Wake of Fire','Wake of Inferno','Blade Sentinel'].includes(name)){
  let traps=originalSpellEntities.filter(a=>a.trap);if(traps.length>=5)originalSpellEntities.splice(originalSpellEntities.indexOf(traps[0]),1);
  originalSkillEntity(name==='Blade Sentinel'?'sentinel':'trap',name,n,point,{trap:true,owner:hero,life:name==='Blade Sentinel'?4+(n-1)*.48:Infinity,shots:name==='Wake of Fire'?5:name==='Death Sentry'?5+Math.floor((hero.skills['Fire Blast']||0)/3):name==='Charged Bolt Sentry'?5+Math.floor((hero.skills['Lightning Sentry']||0)/4):10,tick:.6,origin:{x:hero.x,y:hero.y},target:{...point},leg:0});return true;
 }
 if(name==='Shock Web'){originalSkillEntity('web',name,n,point,{life:3.6,radius:45,element:'lightning'});return true;}
 if(name==='Fire Blast'){spellMissile(name,n,hero,point,'fire',{kind:'lob',life:.55,target:{...point},origin:{x:hero.x,y:hero.y},radius:35});return true;}
 if(name==='Fist of the Heavens'){if(e){originalSkillEntity('lightningstrike',name,n,e,{life:.84});spellHit(e,name,n,'lightning');for(const target of area.enemies)if(target!==e&&target.hp>0&&isOriginalUndead(target)&&dist(target,e)<150)spellMissile('Holy Bolt',n,e,target,'magic',{damageOverride:originalMissileDamage('fistoftheheavensbolt',name,n)});}return true;}
 if(name==='Blade Fury')hero.castCD=(b.params[4]||5)/25;
 if(name==='Holy Bolt'){if(e&&isOriginalUndead(e))spellMissile(name,n,hero,e,'magic');else spellMissile(name,n,hero,point,'magic',{healMin:b.calculations[0],healMax:b.calculations[1]});return true;}
 if(['Hurricane','Armageddon','Thunder Storm'].includes(name)){hero.buffs[name]={time:b.durationSeconds||(name==='Thunder Storm'?32+n*8:10)};return true;}
 if(name==='Teeth'){const count=Math.min(24,n+1);for(let i=0;i<count;i++){let a=(i-(count-1)/2)*.09;spellMissile(name,n,hero,{x:hero.x+(d.x*Math.cos(a)-d.y*Math.sin(a))*100,y:hero.y+(d.x*Math.sin(a)+d.y*Math.cos(a))*100},'magic');}return true;}
 if(['Fire Bolt','Ice Bolt','Fire Ball','Ice Blast','Glacial Spike','Bone Spear','Bone Spirit'].includes(name)){spellMissile(name,n,hero,point,el,{pierce:name==='Bone Spear',homing:name==='Bone Spirit',splash:name==='Fire Ball'?40:name==='Glacial Spike'?30:0,freeze:['Ice Blast','Glacial Spike'].includes(name)});return true;}
 if(['Magic Arrow','Fire Arrow','Cold Arrow','Multiple Shot','Exploding Arrow','Ice Arrow','Guided Arrow','Immolation Arrow','Strafe','Freezing Arrow','Lightning Bolt','Lightning Fury','Double Throw','Blade Fury'].includes(name)){
  const count=name==='Multiple Shot'?Math.min(24,n+1):name==='Strafe'?Math.min(Math.floor(b.calculations[0]||4),Math.max(Math.floor(b.calculations[2]||2),area.enemies.filter(a=>a.hp>0&&dist(a,hero)<(b.radiusSubtiles||35)*TILE/5).length)):name==='Double Throw'?2:1;
  for(let i=0;i<count;i++){const emit=()=>{const throwingItem=name==='Double Throw'?(i?hero.equipment.off:hero.equipment.main):null;if(throwingItem&&!consumeOriginalThrow(throwingItem))return;let target=point;if(name==='Strafe')target=area.enemies.filter(a=>a.hp>0&&dist(a,hero)<250)[i%Math.max(1,area.enemies.filter(a=>a.hp>0&&dist(a,hero)<250).length)]||point;let angle=name==='Multiple Shot'?(i-(count-1)/2)*.07:0,aim=spellDirection(hero,target);spellMissile(name,n,hero,{x:hero.x+(aim.x*Math.cos(angle)-aim.y*Math.sin(angle))*150,y:hero.y+(aim.x*Math.sin(angle)+aim.y*Math.cos(angle))*150},el,{sprite:name==='Double Throw'?(/javelin/.test((i?hero.equipment.off:hero.equipment.main)?.weaponType||'')?'javelin':/knife|dagger/i.test((i?hero.equipment.off:hero.equipment.main)?.base||'')?'throwknife':'throwaxe'):null,weapon:true,weaponItem:name==='Double Throw'?(i?hero.equipment.off:hero.equipment.main):hero.equipment.main,nextHitDelay:name==='Multiple Shot'?4/25:0,pierceChance:name!=='Guided Arrow'&&hero.cls===0?skillStat('Pierce','skill_pierce')/100:0,weaponBonus:name==='Double Throw'?b.calculations[0]||0:name==='Guided Arrow'?b.calculations[0]||0:name==='Strafe'?b.calculations[1]||0:0,weaponScale:b.weaponDamageFraction||1,homing:name==='Guided Arrow',splash:['Exploding Arrow','Freezing Arrow','Immolation Arrow'].includes(name)?35:0,freeze:['Ice Arrow','Freezing Arrow'].includes(name),immolation:name==='Immolation Arrow',fury:name==='Lightning Fury',pierce:name==='Lightning Bolt'});};if(name==='Double Throw'&&i>0){const t=hero.actionTiming||originalPlayerActionTiming(name);queueHeroCombatAction(Math.max(0,(t.eventTimes[i]??t.eventTime)-t.eventTime),emit);}else if(name==='Strafe'&&i>0){const t=hero.actionTiming||originalPlayerActionTiming(name),delay=i*originalRepeatCycle(t,b.params[6]||50).eventTime;queueHeroCombatAction(delay,emit);hero.actionUntil=Math.max(hero.actionUntil||0,clock+delay+t.duration);}else emit();}return true;
 }
 if(s.kind==='summon'&&!['Bone Wall','Bone Prison'].includes(name)){originalSummon(c);return true;}
 return false;
}
function originalSummon(c){
 const {name,n,point,corpse}=c,b=skillBehavior(name,n),petType=b.raw?.pettype||name;
 if(['Raise Skeleton','Raise Skeletal Mage','Revive'].includes(name)){if(!originalCorpseAvailable(corpse,name))return false;corpse.used=true;}
 const groups=[['Clay Golem','Blood Golem','Iron Golem','Fire Golem'],['Oak Sage','Heart of Wolverine','Spirit of Barbs'],['Poison Creeper','Carrion Vine','Solar Creeper'],['Shadow Warrior','Shadow Master'],['Summon Spirit Wolf','Summon Dire Wolf','Summon Grizzly']];
 const group=groups.find(g=>g.includes(name));if(group)summons=summons.filter(a=>!group.includes(a.skill)||a.skill===name);
 const cap=Math.max(1,b.petMax||1),existing=summons.filter(a=>a.skill===name);if(existing.length>=cap)summons.splice(summons.indexOf(existing[0]),1);
 const mon=D2_DATA.MonStats?.find(r=>r.Id.toLowerCase()===String(b.raw?.summon||'').toLowerCase());
 const nativeStats=originalSummonBaseStats(name,n,b);let baseHP=nativeStats.hp;
 let hp=nativeStats.hp,damage=nativeStats.damage;const dmgBonus=b.passiveStats?.find(a=>a.stat==='damagepercent')?.value||b.auraStats?.find(a=>a.stat==='damagepercent')?.value||0;
 if(name==='Decoy')hp=hero.maxhp*((b.calculations?.[2]||50)/100)*(1+(b.calculations?.[0]||0)/100);
 if(name==='Revive'&&corpse){hp=corpse.maxhp*(1+(b.calculations?.[0]||200)/100);damage=(corpse.damage||2+corpse.level*.4)*(1+dmgBonus/100);}
 const at=corpse&&['Raise Skeleton','Raise Skeletal Mage','Revive'].includes(name)?corpse:point;const spawn=passable(at.x,at.y)?at:hero;
 const actorName=name==='Revive'&&corpse?corpse.name:/Skeleton|Mage/.test(name)?'Skeleton':name==='Decoy'?'Amazon':name==='Valkyrie'?'Valkyrie':/Shadow/.test(name)?'Assassin':name;
 const summon={id:Math.random(),name:actorName,skill:name,rank:n,x:spawn.x,y:spawn.y,hp,maxhp:hp,damage,level:nativeStats.level,defense:nativeStats.defense,attackRating:nativeStats.attackRating,nativeResist:nativeStats.nativeResist,attackCD:.2,element:'physical',stationary:name==='Decoy',petType,originalSummon:true};
 if(name==='Revive')summon.originalLife=(b.calculations?.[1]||4500)/25;
 if(name==='Decoy')summon.originalLife=(b.calculations?.[1]||250)/25;
 if(name==='Raven'){summon.remainingHits=(b.params?.[5]||12)+(n-1)*(b.params?.[6]||1);summon.untargetable=true;}
 if(name==='Raise Skeletal Mage'){summon.mageElement=['poison','cold','fire','lightning'][Math.floor(Math.random()*4)];summon.element=summon.mageElement;}
 if(name==='Iron Golem'&&c.golemDrop){const item=c.golemDrop.item;summon.equipment={[itemSlot(item)]:item};summon.x=c.golemDrop.x;summon.y=c.golemDrop.y;summon.defense+=item.defense||0;if(item.type==='weapon')summon.damage+=(item.damageMin+item.damageMax)/2||0;for(const [key,code]of Object.entries({fire:'res-fire',cold:'res-cold',light:'res-ltng',poison:'res-pois'}))summon.nativeResist[key]+=item.properties?.filter(p=>p.code===code||p.code==='res-all').reduce((a,p)=>a+(p.value||0),0)||0;area.drops=area.drops.filter(d=>d!==c.golemDrop);}
 if(isOriginalShadow(summon))initializeOriginalShadow(summon);summons.push(summon);recalc();
}
// Called once per companion before legacy AI. Ordinary melee companions retain it.
function originalSummonStep(a,dt){
 if(!a.originalSummon)return false;
 if(a.originalLife!==undefined){a.originalLife-=dt;if(a.originalLife<=0){a.hp=0;return true;}}
 if(a.skill==='Decoy')return true;
 if(isOriginalShadow(a))return originalShadowAI(a,dt);
 const follow=()=>{const d=dist(a,hero);if(d>55){moveTo(a,a.x+(hero.x-a.x)/d*dt*85*allyMovementMultiplier(a),a.y+(hero.y-a.y)/d*dt*85*allyMovementMultiplier(a));}if(d>400){a.x=hero.x+20;a.y=hero.y+20;}};
 if(['Oak Sage','Heart of Wolverine','Spirit of Barbs'].includes(a.skill)){follow();return true;}
 if(a.skill==='Carrion Vine'||a.skill==='Solar Creeper'){
  const corpse=area.enemies.find(e=>originalCorpseAvailable(e,a.skill)&&dist(e,a)<100);if(corpse&&a.attackCD<=0){beginAttackAnimation(a,corpse,'cast');corpse.used=true;const prop=a.skill==='Carrion Vine'?'hp':'mp',max=a.skill==='Carrion Vine'?'maxhp':'maxmp',b=skillBehavior(a.skill,a.rank);hero[prop]=Math.min(hero[max],hero[prop]+hero[max]*(d2BehaviorFormula('dm56',a.skill,a.rank,hero.skills)||4)/100);a.attackCD=3;}follow();return true;
 }
 if(a.skill==='Summon Dire Wolf'){
  const wasRaging=a.rageTime>0;a.rageTime=Math.max(0,(a.rageTime||0)-dt);if(wasRaging&&!a.rageTime&&a.baseDamage)a.damage=a.baseDamage;if(!a.rageTime){const corpse=area.enemies.find(e=>originalCorpseAvailable(e,a.skill)&&dist(e,a)<35);if(corpse){corpse.used=true;a.rageTime=20;a.baseDamage=a.baseDamage||a.damage;a.damage=a.baseDamage*2;}}else if(a.rageTime<=dt&&a.baseDamage)a.damage=a.baseDamage;return false;
 }
 if(!['Raven','Poison Creeper','Raise Skeletal Mage','Shadow Warrior','Shadow Master'].includes(a.skill))return false;
 const target=nearestEnemy(a,220);if(!target){follow();return true;}const d=dist(a,target);if(d>60&&a.skill!=='Raise Skeletal Mage'){moveTo(a,a.x+(target.x-a.x)/d*dt*85*allyMovementMultiplier(a),a.y+(target.y-a.y)/d*dt*85*allyMovementMultiplier(a));}
 if(a.attackCD>0)return true;
 if(a.skill==='Raven'&&d<65){a.attackCD=1.2;queueCompanionAction(a,target,'melee',enemy=>{hit(enemy,a.damage,'physical',false,a);enemy.blind=Math.max(enemy.blind||0,4);if(--a.remainingHits<=0)a.hp=0;});}
 if(a.skill==='Poison Creeper'&&d<85){a.attackCD=2;queueCompanionAction(a,target,'melee',enemy=>{spellHit(enemy,a.skill,a.rank,'poison');originalSkillEntity('poisoncloud',a.skill,a.rank,enemy,{life:1,radius:22,element:'poison'});});}
 if(a.skill==='Raise Skeletal Mage'){
  const level=Math.max(1,rank('Skeleton Mastery')+(a.rank<4?0:Math.floor((a.rank-2)/2))),kind={poison:1,cold:2,fire:3,lightning:4}[a.mageElement],damage=originalMissileDamage('necromage'+kind,'Raise Skeletal Mage',level);
  a.attackCD=1.5;queueCompanionAction(a,target,'cast',enemy=>spellMissile('Skeletal Mage',a.rank,a,enemy,a.mageElement,{damageOverride:damage,magePoisonDuration:kind===1?(500+250*(level-1))/25:0,coldDuration:kind===2?level:0}));
 }

 return true;
}
function isOriginalUndead(e){const profile=typeof d2MonsterXPProfile==='function'?d2MonsterXPProfile(e):null;const m=typeof D2_DATA!=='undefined'&&D2_DATA.MonStats?.find(r=>r.Id===profile?.baseId);return m?Number(m.hUndead)>0||Number(m.lUndead)>0:/Skeleton|Zombie|Corpsefire|Blood Raven/.test(e.name);}
function originalDamageOnMissile(a,e){
 if(a.damageOverride!==undefined){if(a.element==='poison')spellPoison(e,a.damageOverride*25,a.magePoisonDuration||2);else {hit(e,a.damageOverride,a.element,false,a.owner);if(a.coldDuration)originalColdEffect(e,a.coldDuration);}return;}
 if(a.weapon&&!originalHitCheck(e,a.name,a.weaponItem))return;
 if(a.weapon){const weapon=originalCriticalDamage((a.name==='Double Throw'?originalThrowDamage(a.weaponItem,a.name,a.weaponBonus||0):weaponDamage(a.weaponItem,a.name,a.weaponBonus||0)),a.weaponItem,a.name)*(a.weaponScale||1),conversion=a.name==='Magic Arrow'?Math.min(1,a.n/100):['Fire Arrow','Cold Arrow'].includes(a.name)?Math.min(1,(3+2*(a.n-1))/100):a.name==='Lightning Bolt'?1:0;if(conversion)hit(e,weapon*conversion,a.element==='physical'?'magic':a.element);if(conversion<1)hit(e,weapon*(1-conversion),'physical');itemHitEffects(e,weapon*(1-conversion),a.weaponItem);originalWeaponElementEffects(e);}
 if(a.name==='Poison Javelin'||a.name==='Plague Javelin'){originalSkillEntity('poisoncloud',a.name,a.n,e,{life:3,radius:a.poisonBurst?65:22,element:'poison'});}
 else if(a.element==='physical'){const damage=spellDamage(a.name,a.n,'physical');if(damage)hit(e,damage,'physical');}
 else spellHit(e,a.name,a.n,a.element,1,false,a.owner);
 if(a.freeze)originalColdEffect(e,skillBehavior(a.name,a.n).elementDurationSeconds,true);
 if(a.splash){for(const other of area.enemies)if(other!==e&&other.hp>0&&dist(other,e)<a.splash){spellHit(other,a.name,a.n,a.element,1,false,a.owner);if(a.freeze)originalColdEffect(other,skillBehavior(a.name,a.n).elementDurationSeconds,true);}originalSkillEntity('explosion',a.name,a.n,e,{life:.3,radius:a.splash,element:a.element});}
 if(a.immolation)originalSkillEntity('flame',a.name,a.n,e,{life:4,radius:25,element:'fire',burn:'immolationfire'});
 if(a.fury){for(const other of area.enemies.filter(o=>o!==e&&o.hp>0&&dist(o,e)<180).slice(0,a.n+1)){originalSkillEntity('beam',a.name,a.n,e,{end:{x:other.x,y:other.y},life:.25,element:'lightning'});spellHit(other,a.name,a.n,'lightning');}}
}
function updateOriginalSkills(dt){
 if(!hero||!area)return;
 if(hero.buffs.Blaze&&hero.walking){hero.originalBlazeTick=(hero.originalBlazeTick||0)-dt;if(hero.originalBlazeTick<=0){hero.originalBlazeTick=.14;originalSkillEntity('flame','Blaze',rank('Blaze'),hero,{missile:'blaze',life:3.6+Math.max(0,rank('Blaze')-1),radius:16,element:'fire'});}}
 for(const name of ['Hurricane','Armageddon','Thunder Storm'])if(hero.buffs[name]&&areaId!=='camp'){
  const b=hero.buffs[name];b.originalTick=(b.originalTick||0)-dt;if(b.originalTick<=0){const n=rank(name),data=skillBehavior(name,n);b.originalTick=name==='Hurricane'?(data.params?.[4]||20)/25:name==='Armageddon'?(data.params?.[4]||8)/25:(d2BehaviorFormula(data.raw?.perdelay,name,n,hero.skills)||125)/25;if(name==='Hurricane'){for(const e of area.enemies)if(e.hp>0&&dist(e,hero)<100)spellHit(e,name,n,'cold');originalSkillEntity('hurricane',name,n,hero,{life:.8,radius:100});}else if(name==='Thunder Storm'){const e=nearestEnemy(hero,200);if(e){spellHit(e,name,n,'lightning');originalSkillEntity('lightningstrike',name,n,e,{life:.3});}}else{let a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*100;originalSkillEntity('meteor',name,n,{x:hero.x+Math.cos(a)*r,y:hero.y+Math.sin(a)*r},{life:.6,landing:.6,radius:22});}}}
 const current=originalSpellEntities.slice();for(const a of current){a.age=a.kind==='trap'?Math.max(0,clock-a.bornAt):a.age+dt;a.life-=dt;a.tick-=dt;if(a.shadowEffect){updateShadowEntity(a,dt);continue;}
  if(a.kind==='lightningflight'){advanceSorceressLightning(a,dt);
  }else if(a.kind==='orb'){
   const next={x:a.x+a.dx*a.speed*dt,y:a.y+a.dy*a.speed*dt};
   if(enemyMissileLineClear(a,next)){a.x=next.x;a.y=next.y;}else a.life=0;
   a.emit-=dt;
   while(a.emit<=0&&a.life>0){a.emit+=.04;a.angle+=19/64*Math.PI*2;spellMissile('Frozen Orb',a.n,a,{x:a.x+Math.cos(a.angle)*100,y:a.y+Math.sin(a.angle)*100},'cold',{missile:'frozenorbbolt'});}
   if(a.life<=0){a.life=0;for(let i=0;i<16;i++){let angle=i*Math.PI/8;spellMissile('Frozen Orb',a.n,a,{x:a.x+Math.cos(angle)*100,y:a.y+Math.sin(angle)*100},'cold',{missile:'frozenorbnova'});}}
  }else if(a.kind==='hammer'){
   const before={x:a.x,y:a.y};a.angle+=dt*5;a.radius+=dt*45;a.x=a.cx+Math.cos(a.angle)*a.radius;a.y=a.cy+Math.sin(a.angle)*a.radius;
   for(const e of area.enemies)if(e.hp>0&&!a.hit.has(e)&&spellLineDistance(e,before,a)<15){a.hit.add(e);spellHit(e,a.name,a.n,'magic');}
   if(!passable(a.x,a.y))a.life=0;
  }else if(a.kind==='breath'){
   a.x=hero.x;a.y=hero.y;const end={x:a.x+a.dx*a.length,y:a.y+a.dy*a.length};for(const e of area.enemies)if(e.hp>0&&spellLineDistance(e,a,end)<16)spellHit(e,a.name,a.n,a.element,25*Math.max(0,Math.min(dt,a.life+dt)),true);
  }else if(['wallflame','flame','poisoncloud','web'].includes(a.kind)){
   if(a.tick<=0){a.tick=a.kind==='web'?1:.2;for(const e of area.enemies){if(e.hp<=0)continue;const touches=a.kind==='wallflame'?spellLineDistance(e,{x:a.x-a.dx*a.length/2,y:a.y-a.dy*a.length/2},{x:a.x+a.dx*a.length/2,y:a.y+a.dy*a.length/2})<16:dist(e,a)<a.radius;if(touches){if(a.burn)hit(e,originalMissileDamage(a.burn,a.name,a.n)*5,a.element,true);else spellHit(e,a.name,a.n,a.element,a.element==='poison'||a.kind==='web'?1:5,true);}}}
  }else if(a.kind==='meteor'){
   if(a.life<=0){if(a.hostile&&a.name==='VampireMeteor'){
    const skill=ACT23_COMBAT.skills[a.name],burn=ACT23_COMBAT.missiles.vampiremeteorfire;
    for(const unit of bossUnits())if(dist(unit,a)<a.radius)originalAllyHurt(unit,act4Damage(skill,a.n,true).fire,'fire',{ranged:true});
    originalSkillEntity('visual',a.name,a.n,a,{sprite:'meteorexplode',ground:true,life:Number(ACT23_COMBAT.missiles.vampiremeteorexp.Range)/25});
    originalSkillEntity('vampireMeteorFire',a.name,a.n,a,{owner:a.owner,life:Number(burn.Range)/25,radius:a.radius});
   }else if(a.damageMissile){for(const e of area.enemies)if(e.hp>0&&dist(e,a)<a.radius)hit(e,originalMissileDamage(a.damageMissile,a.name,a.n),'fire');}else if(a.name==='Meteor'){
    for(const enemy of area.enemies)if(enemy.hp>0&&dist(enemy,a)<a.radius)spellHit(enemy,a.name,a.n,'fire');
    playGameSound('sorceress_meteor_impact');
    originalSkillEntity('visual',a.name,a.n,a,{sprite:'meteorexplode',ground:true,life:16/25});
   }else spellBlast(a,a.radius,a.name,a.n,'fire');if(a.burnMissile)originalSkillEntity('flame',a.name,a.n,a,{life:(skillBehavior(a.name,a.n).params[3]+(a.n-1)*skillBehavior(a.name,a.n).params[4])/25,radius:a.radius,element:'fire',burn:a.burnMissile});if(a.name==='Armageddon')for(const e of area.enemies)if(e.hp>0&&dist(e,a)<a.radius)hit(e,spellDamage(a.name,a.n,'physical'),'physical');if(a.name==='Meteor')originalSkillEntity('flame','Meteor',a.n,a,{life:(90+15*(a.n-1))/25,radius:a.radius,element:'fire',burn:'meteorfire'});}
  }else if(a.kind==='vampireMeteorFire'){
   for(const unit of bossUnits())if(dist(unit,a)<a.radius)originalAllyHurt(unit,act4Damage(ACT23_COMBAT.missiles.vampiremeteorfire,a.n).fire*25*dt,'fire',{ranged:true});
  }else if(a.kind==='blizzard'){
   if(a.age>=(a.nextSound||0)){playGameSound('sorceress_blizzard_loop');a.nextSound=a.age+1.817;}
   if(a.tick<=0){a.tick=.16;let angle=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*a.radius;originalSkillEntity('icefall',a.name,a.n,{x:a.x+Math.cos(angle)*r,y:a.y+Math.sin(angle)*r},{hostile:a.hostile,owner:a.owner,life:.35,radius:19,variant:Math.floor(angle*4/(Math.PI*2)),sprite:['icefall1','icefall2','blizzard','blizzard'][Math.floor(angle*4/(Math.PI*2))]});}
  }else if(a.kind==='icefall'){
   if(a.life<=0){
    playGameSound('sorceress_blizzard_impact_1');
    const sprite=a.id%3?'iceimpact2':'iceimpact1';
    originalSkillEntity('visual',a.name,a.n,a,{sprite,life:ORIGINAL_EFFECT_META[sprite].frames/25,ground:true});
    if(a.hostile){for(const unit of bossUnits())if(dist(unit,a)<a.radius)originalAllyHurt(unit,act23BlizzardColdDamage(a.name,a.n,a.variant),'cold',{ranged:true});}
    else for(const e of area.enemies)if(e.hp>0&&dist(e,a)<a.radius)spellHit(e,a.name,a.n,'cold');
   }
  }else if(a.kind==='fissure'){
   if(a.tick<=0){a.tick=.3;let angle=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*a.radius;const v={x:a.x+Math.cos(angle)*r,y:a.y+Math.sin(angle)*r};originalSkillEntity('vent',a.name,a.n,v,{life:1.6,radius:22});for(const e of area.enemies)if(e.hp>0&&dist(e,v)<22)spellHit(e,a.name,a.n,'fire');}
  }else if(a.kind==='volcano'){
   if(a.tick<=0){a.tick=.24;let angle=Math.random()*Math.PI*2;spellMissile(a.name,a.n,a,{x:a.x+Math.cos(angle)*80,y:a.y+Math.sin(angle)*80},'fire',{life:.55,speed:150});for(const e of area.enemies)if(e.hp>0&&dist(e,a)<22){spellHit(e,a.name,a.n,'fire');hit(e,spellDamage(a.name,a.n,'physical'),'physical');}}
  }else if(a.kind==='firestream'){
   a.angle+=Math.sin(a.age*11+a.id)*dt*.9;const x=a.dx*Math.cos(a.angle)-a.dy*Math.sin(a.angle),y=a.dx*Math.sin(a.angle)+a.dy*Math.cos(a.angle);a.x+=x*a.speed*dt;a.y+=y*a.speed*dt;a.trail-=dt;if(a.trail<=0){a.trail=.1;originalSkillEntity('flame',a.name,a.n,a,{life:.4,radius:13,element:'fire'});}if(!passable(a.x,a.y))a.life=0;
  }else if(a.kind==='nova'||a.kind==='cone'){
   const radius=a.name==='Poison Nova'?originalPoisonNovaRadius(a.age):Math.min(a.maxRadius,a.sorcNova?a.age*sorceressMissileSpeed(24):a.age/.5*a.maxRadius);for(const e of area.enemies){if(e.hp<=0||a.hit.has(e)||dist(e,a)>radius)continue;if(a.kind==='cone'){let v=spellDirection(a,e);if(v.x*a.dx+v.y*a.dy<.75)continue;}if(a.name==='Poison Nova'&&!acceptMissileHit(e,Number(D2_SKILL_MISSILES.poisonnova.NextDelay)))continue;a.hit.add(e);spellHit(e,a.name,a.n,a.element);if(a.name==='Shock Wave')e.stun=Math.max(e.stun||0,1.6+.6*(a.n-1));}
  }else if(a.kind==='hydra'||a.kind==='trap'){
   const emit=(target,corpse=null,pulse=1)=>{
    if(corpse){if(originalCorpseAvailable(corpse,'Death Sentry'))corpseDetonation(corpse,.4+Math.random()*.4,(10+a.n-1)*TILE/5);return;}
    if(a.name==='Wake of Fire'){const dir=spellDirection(a,target);originalSkillEntity('firewave',a.name,a.n,a,{dx:dir.x,dy:dir.y,life:1,speed:110,element:'fire'});}
    else if(a.name==='Wake of Inferno'){const dir=spellDirection(a,target),length=(20+(hero.skills['Wake of Fire']||0))*TILE/5,end={x:a.x+dir.x*length,y:a.y+dir.y*length};originalSkillEntity('beam',a.name,a.n,a,{end,life:pulse/25,element:'fire'});for(const e of area.enemies)if(e.hp>0&&spellLineDistance(e,a,end)<18)spellHit(e,a.name,a.n,'fire',pulse,false,a.owner);}
    else if(a.name==='Charged Bolt Sentry'){const count=5+Math.floor((hero.skills['Shock Web']||0)/3);for(let i=0;i<count;i++)shoot(a,{x:target.x+(i-(count-1)/2)*20,y:target.y},spellDamage(a.name,a.n),'lightning',{owner:a.owner,skillName:a.name,charged:true,speed:67.5,life:3.08,zigRemaining:0});}
    else if(a.name==='Lightning Sentry'||a.name==='Death Sentry'){const dir=spellDirection(a,target),end={x:a.x+dir.x*250,y:a.y+dir.y*250};originalSkillEntity('beam',a.name,a.n,a,{end,life:.2,element:'lightning'});for(const e of area.enemies)if(e.hp>0&&spellLineDistance(e,a,end)<12)spellHit(e,a.name,a.n,'lightning',1,false,a.owner);}
    else if(a.hostile)shoot(a,target,act4Damage(ACT23_COMBAT.skills.Hydra,a.n,true).fire,'fire',{enemy:true,enemyTarget:target,skillName:'Hydra',missile:'hydra'});
    else spellMissile(a.name,a.n,a,target,'fire',a.kind==='hydra'?{missile:'hydra'}:{});
   };
   if(a.kind==='trap')updateOriginalTrap(a,emit);
   else{const target=a.hostile?bossUnits().filter(t=>dist(t,a)<220&&enemyMissileLineClear(a,t)).sort((u,v)=>dist(a,u)-dist(a,v))[0]:nearestEnemy(a,220);if(a.tick<=0&&target){
    a.tick=1.2;a.hydraAttackStart=a.age;
    a.hydraFacing=Math.atan2(target.y-a.y,target.x-a.x)*180/Math.PI;
    a.hydraTarget=target;
   }
   const timing=ORIGINAL_SUMMON_TIMING[['Hydra Left','Hydra Center','Hydra Right'][a.head]].attack;
   if(a.hydraTarget&&a.age-a.hydraAttackStart>=timing.eventFrame*256/(25*timing.rate)){
    if(a.hydraTarget.hp>0)emit(a.hydraTarget);
    a.hydraTarget=null;
   }}
  }else if(a.kind==='sentinel'){
   const dest=a.leg?a.origin:a.target,dir=spellDirection(a,dest);a.x+=dir.x*110*dt;a.y+=dir.y*110*dt;if(dist(a,dest)<8)a.leg=1-a.leg;
   for(const e of area.enemies)if(e.hp>0&&dist(e,a)<20){a.hitTimes=a.hitTimes||new Map();if((a.hitTimes.get(e)||0)<a.age){a.hitTimes.set(e,a.age+1);hit(e,weaponDamage()*.375+spellDamage(a.name,a.n,'physical'),'physical');}}
  }else if(a.kind==='lob'){
   const t=Math.min(1,a.age/.55);a.x=a.origin.x+(a.target.x-a.origin.x)*t;a.y=a.origin.y+(a.target.y-a.origin.y)*t;if(a.life<=0)spellBlast(a,a.radius,a.name,a.n,a.element);
  }else if(['missile','wind','boulder','firewave'].includes(a.kind)){
   const before={x:a.x,y:a.y};if(a.homing){const target=nearestEnemy(a,220);if(target){const dir=spellDirection(a,target);a.dx=dir.x;a.dy=dir.y;}}
   if(a.kind==='wind'){const angle=Math.sin(a.age*5+a.id)*dt*.8,dx=a.dx;a.dx=dx*Math.cos(angle)-a.dy*Math.sin(angle);a.dy=dx*Math.sin(angle)+a.dy*Math.cos(angle);}
   a.x+=a.dx*a.speed*dt;a.y+=a.dy*a.speed*dt;
   if(a.poisonTrail){a.trail-=dt;if(a.trail<=0){a.trail=.16;originalSkillEntity('poisoncloud',a.name,a.n,a,{life:2,radius:20,element:'poison'});}}
   if(a.missile?!enemyMissileLineClear(before,a):!passable(a.x,a.y)){a.life=0;continue;}
   if(a.name==='Holy Bolt'){for(const ally of [merc,...summons].filter(v=>v&&v.hp>0))if(spellLineDistance(ally,before,a)<14){const b=skillBehavior('Holy Bolt',a.n);ally.hp=Math.min(ally.maxhp,ally.hp+(b.calculations[0]||0)+Math.random()*((b.calculations[1]||0)-(b.calculations[0]||0)));a.life=0;break;}if(a.life<=0)continue;}
   const hitRadius=a.kind==='firewave'?20+a.age*35:a.radius||13;
   const left=Math.min(before.x,a.x)-hitRadius,right=Math.max(before.x,a.x)+hitRadius;
   const top=Math.min(before.y,a.y)-hitRadius,bottom=Math.max(before.y,a.y)+hitRadius;
   for(const e of area.enemies){if(e.x<left||e.x>right||e.y<top||e.y>bottom)continue;if(a.name==='Holy Bolt'&&!isOriginalUndead(e))continue;if(e.hp<=0||a.hit.has(e)||spellLineDistance(e,before,a)>hitRadius||!acceptMissileHit(e,Math.round((a.nextHitDelay||0)*25)))continue;a.hit.add(e);originalDamageOnMissile(a,e);if(a.stun)e.stun=Math.max(e.stun||0,a.stun);if(a.kind==='boulder'){knockback(e,18);hit(e,spellDamage(a.name,a.n,'physical'),'physical');}if(!a.pierce&&!(a.pierceChance>0&&Math.random()<a.pierceChance)&&!['wind','boulder','firewave'].includes(a.kind)){a.life=0;break;}}
   if(a.life<=0&&a.poisonBurst)originalSkillEntity('poisoncloud',a.name,a.n,a,{life:3,radius:65,element:'poison'});
  }
 }
 originalSpellEntities=originalSpellEntities.filter(a=>a.life>0);
}
function drawSpellSummon(ctx,a,p){
   const name=a.kind==='hydra'?['Hydra Left','Hydra Center','Hydra Right'][a.head||0]:a.name;
   const timing=a.kind==='hydra'?ORIGINAL_SUMMON_TIMING[name].attack:null;
   const progress=timing?(a.age-a.hydraAttackStart)*25*timing.rate/(256*timing.frames):0;
   return typeof drawOriginalSummon==='function'&&drawOriginalSummon(ctx,name,p.x,p.y,{time:a.age,attack:a.kind==='trap'?(a.trapAttackStart!==undefined&&a.age<a.trapAttackStart+a.trapAttackDuration?Math.max(.001,(a.age-a.trapAttackStart)/a.trapAttackDuration):0):progress>=0&&progress<1?Math.max(.001,progress):0,angle:a.kind==='hydra'?(a.hydraFacing||0):a.trapTarget?Math.atan2(a.trapTarget.y-a.y,a.trapTarget.x-a.x)*180/Math.PI:0,scale:.55});
}
function drawOriginalSkillEffects(ctx){
 for(const a of originalSpellEntities){
  if(a.kind==='hydra')continue;
  const p=project(a.x,a.y),vx=(a.dx??1)-(a.dy??0),vy=((a.dx??1)+(a.dy??0))/2;
  ctx.save();ctx.globalAlpha=a.name==='Poison Nova'?1:Math.min(1,a.life*6);
  const sprite=typeof originalEntityEffect==='function'?originalEntityEffect(a):a.name;
  const draw=(key,x=p.x,y=p.y,time=a.age,scale=.6,dx=vx,dy=vy)=>typeof drawOriginalSkillSprite==='function'&&drawOriginalSkillSprite(ctx,key,x,y,dx,dy,time,scale);
  let drawn=false;
  if(a.kind==='vampireMeteorFire')drawn=draw('firewall',p.x,p.y,a.age,.4);
  else if(a.kind==='meteor'){
   draw('meteortarget',p.x,p.y,a.age,.5);
   const fall=a.name==='Meteor'?Math.min(1,Math.max(0,a.life)*25/15):a.life;
   if(a.name==='Meteor'&&a.life>15/25){ctx.restore();continue;}
   const height=fall*145;
   draw('meteortail',p.x-height*.45,p.y-12-height,a.age,.6);
   drawn=draw('meteor',p.x-height*.45,p.y-12-height);
  }else if(a.kind==='lob'){
   const height=Math.sin(Math.min(1,a.age/.55)*Math.PI)*28;
   drawn=draw(sprite,p.x,p.y-12-height,a.age,.9);
  }else if(a.kind==='icefall')drawn=draw(sprite,p.x,p.y-12-Math.max(0,a.life)*100);
  else if(['orb','hammer','wind','missile','boulder','visual','explosion','lightningstrike','sentinel'].includes(a.kind)){
   drawn=!!sprite&&draw(sprite,p.x,p.y-(a.ground?0:12));
  }else if(a.kind==='lightningflight'){
   const start=project(a.origin.x,a.origin.y),length=Math.hypot(p.x-start.x,p.y-start.y);
   const count=Math.max(1,Math.ceil(Math.min(length,100)/14)),dx=(p.x-start.x)/(length||1),dy=(p.y-start.y)/(length||1);
   for(let i=0;i<count;i++)drawn=draw('lightning',p.x-i*14*dx,p.y-12-i*14*dy,a.age+i/25,.65,dx,dy)||drawn;
  }else if(a.kind==='beam'){
   const q=project(a.end.x,a.end.y),length=Math.hypot(q.x-p.x,q.y-p.y),steps=Math.max(1,Math.ceil(length/18));
   const beam=a.element==='fire'?'inferno':'lightning';
   for(let i=0;i<=steps;i++){const t=i/steps;drawn=draw(beam,p.x+(q.x-p.x)*t,p.y+(q.y-p.y)*t-12,a.age,.35,q.x-p.x,q.y-p.y)||drawn;}
  }else if(a.kind==='trap'||a.kind==='hydra'){
   drawn=drawSpellSummon(ctx,a,p);
  }else if(a.kind==='poisoncloud'){
   for(let i=0;i<7;i++){const ang=i*Math.PI/3,offset=i===6?0:a.radius*.55,q=project(a.x+Math.cos(ang)*offset,a.y+Math.sin(ang)*offset);drawn=draw('poisoncloud',q.x,q.y-2,a.age+i*.1,.65)||drawn;}
  }else if(a.kind==='wallflame'){
   for(let i=-4;i<=4;i++){const q=project(a.x+a.dx*a.length*i/8,a.y+a.dy*a.length*i/8);drawn=draw('firewall',q.x,q.y,a.age+Math.abs(i)*.04,.4)||drawn;}
  }else if(a.kind==='flame'&&a.burn==='meteorfire'&&a.name==='Meteor'){
   drawn=draw('meteorfire',p.x,p.y,a.age,.75);
   for(let i=0;i<8;i++){
    const angle=i*Math.PI/4+a.id,r=a.radius*(i%2?.65:.42),q=project(a.x+r*Math.cos(angle),a.y+r*Math.sin(angle));
    drawn=draw(i%2?'firestorm':'meteorfire',q.x,q.y,a.age+i*.07,.6)||drawn;
   }
  }else if(a.kind==='flame')drawn=draw(sprite,p.x,p.y,a.age,.4);
  else if(a.kind==='vent'){drawn=draw('fissure',p.x,p.y,a.age,.55);draw('fissuresmoke',p.x,p.y,a.age,.4);}
  else if(a.kind==='volcano'){drawn=draw('volcano',p.x,p.y,a.age,.65);draw('volcanofire',p.x,p.y,a.age,.65);}
  else if(a.kind==='breath'){
   const key=a.name==='Arctic Blast'?'arcticblast':'inferno',count=Math.max(3,Math.ceil(a.length/12));
   for(let i=1;i<=count;i++){const q=project(a.x+a.dx*a.length*i/count,a.y+a.dy*a.length*i/count);drawn=draw(key,q.x,q.y-12,a.age+(count-i)*.03,.45)||drawn;}
  }else if(a.kind==='firewave'){
   // Wake of Fire emits an expanding transverse wave, not a line of stationary fire.
   const width=14+a.age*50;for(let i=-3;i<=3;i++){const q=project(a.x-a.dy*width*i/3,a.y+a.dx*width*i/3);drawn=draw('firestorm',q.x,q.y,a.age,.4)||drawn;}
  }else if(a.sorcNova){
   const radius=Math.min(a.maxRadius,sorceressMissileSpeed(24)*a.age);
   for(const [x,y] of ORIGINAL_POISON_NOVA_OFFSETS){
    const norm=Math.hypot(x,y),q=project(a.x+x/norm*radius,a.y+y/norm*radius);
    drawn=draw(sprite,q.x,q.y-8,a.age,.85,x-y,(x+y)/2)||drawn;
   }
  }else if(a.kind==='nova'&&a.name==='Poison Nova'){
   drawn=drawOriginalPoisonNova(ctx,a);
  }else if(['nova','visualnova','cone','hurricane'].includes(a.kind)){
   const radius=a.kind==='hurricane'?a.radius:Math.min(a.maxRadius,a.sorcNova?a.age*sorceressMissileSpeed(24):a.age/.5*a.maxRadius);
   const count=a.kind==='cone'?5:16;for(let i=0;i<count;i++){let ang=a.kind==='cone'?Math.atan2(a.dy,a.dx)+(i-2)*.18:i*Math.PI/8;const q=project(a.x+Math.cos(ang)*radius,a.y+Math.sin(ang)*radius);drawn=draw(sprite,q.x,q.y-8,a.age,.45,Math.cos(ang)-Math.sin(ang),(Math.cos(ang)+Math.sin(ang))/2)||drawn;}
  }else if(a.kind==='web'){
   for(let i=0;i<5;i++){const ang=i*Math.PI*2/5,q=project(a.x+Math.cos(ang)*a.radius*.5,a.y+Math.sin(ang)*a.radius*.5);drawn=draw('shockweb',q.x,q.y,a.age+i*.1,.5)||drawn;}
  }
  // Small neutral markers while the exact asset loads. Never substitute another skill's art.
  if(!drawn&&!['blizzard','fissure','firestream'].includes(a.kind)){
   ctx.strokeStyle=a.element==='poison'?'#73aa4d':a.element==='cold'?'#9acbdd':a.element==='fire'?'#c47735':'#bcb9ab';ctx.lineWidth=1;
   if(['missile','lob','hammer'].includes(a.kind)){ctx.beginPath();ctx.moveTo(p.x-vx*3,p.y-12-vy*3);ctx.lineTo(p.x+vx*3,p.y-12+vy*3);ctx.stroke();}
   else{ctx.beginPath();ctx.ellipse(p.x,p.y-4,7,4,0,0,Math.PI*2);ctx.stroke();}
  }
  ctx.restore();
 }
 if(hero?.buffs?.['Blade Shield'])for(let i=0;i<4;i++){const angle=clock*3+i*Math.PI/2,q=project(hero.x+Math.cos(angle)*22,hero.y+Math.sin(angle)*22);drawOriginalSkillSprite(ctx,'bladeshield',q.x,q.y-15,Math.cos(angle),Math.sin(angle),clock,.7);}
}
function drawOriginalFlame(ctx,x,y,t,name='Fire Wall'){if(typeof drawOriginalSkillSprite==='function')return drawOriginalSkillSprite(ctx,name,x,y,1,0,Math.abs(t),.4);return false;}
