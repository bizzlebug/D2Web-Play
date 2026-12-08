// Legacy Shadow AI. Native distances are subtiles; this world's scale is TILE/5.
const SHADOW_CHARGES=['Tiger Strike','Cobra Strike','Fists of Fire','Claws of Thunder','Blades of Ice','Phoenix Strike'];
const SHADOW_BUFFS=['Burst of Speed','Fade','Blade Shield','Venom'];
const SHADOW_SENTRIES=['Charged Bolt Sentry','Wake of Fire','Lightning Sentry','Wake of Inferno','Death Sentry'];
let shadowOwnerTarget=null;
function shadowGameFrame(){return Math.floor((clock+1e-8)*25);}
function shadowScheduleThink(a,frame){a.shadowThinkFrame=frame;a.shadowThinkAt=frame/25;return frame;}
function shadowEnterNeutral(a,frame=shadowGameFrame()){
 const existing=Math.round((a.shadowThinkAt||0)*25);if(existing>frame)return existing;
 const mon=ORIGINAL_SHADOW_DATA.shadows.find(m=>m.Id===(a.skill==='Shadow Master'?'shadowmaster':'shadowwarrior')),delay=a.stun>0||a.shadowStunned?45:Math.max(1,Number(mon.aidel)||15);
 return shadowScheduleThink(a,frame+delay);
}
function shadowFinishAnimation(a){if(a.shadowNeutralEndFrame!=null&&shadowGameFrame()>=a.shadowNeutralEndFrame){const end=a.shadowNeutralEndFrame;a.shadowNeutralEndFrame=null;shadowEnterNeutral(a,end);}}
function isOriginalShadow(a){return a?.skill==='Shadow Warrior'||a?.skill==='Shadow Master';}
function shadowNative(name){return ORIGINAL_SHADOW_DATA.skills[D2_SKILL_BEHAVIOR_DATA[name]?.Id]||{};}
function shadowRandom(a){return (a.shadowRng||Math.random)();}
function shadowRoll(a,n){return d2Rand(a.shadowRng||Math.random,n);}
function shadowDistance(a,b){return b?dist(a,b)*5/TILE:Infinity;}
function shadowHostile(e){return !!(e&&e.hp>0&&!(e.converted>0)&&area.enemies.includes(e));}
function shadowGear(a,code,item){return Object.values(a.equipment||{}).filter(v=>v&&(v.type!=='weapon'||!item||v===item)).flatMap(v=>v.properties||[]).filter(p=>p.code===code).reduce((s,p)=>s+(Number(p.value)||0),0);}
function shadowRank(a,name){
 const base=a.shadowSkills?.[name]||0,id=D2_SKILL_BEHAVIOR_DATA[name]?.Id,row=D2_DATA.Skills.find(s=>String(s.Id)===String(id)),desc=D2_DATA.SkillDesc.find(s=>s.skilldesc===row?.skilldesc);let direct=0,bonus=0;
 for(const p of Object.values(a.equipment||{}).flatMap(v=>v.properties||[])){
  if(['skill','oskill'].includes(p.code)&&(p.param===name||D2_SKILL_ALIASES[p.param]===name||String(p.param)===String(id)))direct+=p.value||0;
  if(p.code==='allskills'||p.code==='ass'||p.code==='classskill'&&(String(p.param)==='6'||p.param==='ass')||p.code==='skilltab'&&desc&&Number(p.param)===48+Number(desc.SkillPage)-1)bonus+=p.value||0;
 }
 return base||direct?Math.max(0,base+direct+bonus+(a.shoutBuffs?.['Battle Command']?1:0)):0;
}
function shadowBehavior(a,name,n=shadowRank(a,name)){
 const levels=Object.fromEntries(Object.keys(a.shadowSkills||{}).map(k=>[k,shadowRank(a,k)]));
 return originalSkillBehavior(name,Math.max(1,n),a.shadowSkills,{characterLevel:a.level||hero.level,effectiveRanks:levels});
}
function shadowStat(a,name,stat,kind='passiveStats'){return shadowRank(a,name)?shadowBehavior(a,name)[kind]?.find(s=>s.stat===stat)?.value||0:0;}
function shadowBuffStat(a,stat){return Object.values(a.buffs||{}).reduce((v,b)=>v+(b.auraStats?.find(s=>s.stat===stat)?.value||0),0);}
function shadowEquipment(a){
 const monster=a.skill==='Shadow Master'?'shadowmaster':'shadowwarrior',n=a.rank,ilvl=Math.max(1,Math.min(99,(monster==='shadowmaster'?24:18)+(n-1)*(monster==='shadowmaster'?3:2))),slots={rarm:'main',larm:'off',tors:'body',head:'head',glov:'gloves',rrin:'ring1',lrin:'ring2',neck:'neck'};
 a.equipment={};a.shadowItemLevel=ilvl;
 for(const row of ORIGINAL_NATIVE_SKILL_DATA.equipment){if(row.monster!==monster||Number(row.level)>n)continue;
  const choices=[1,2,3].filter(i=>row['loc'+i]);if(!choices.length)continue;const i=choices[shadowRoll(a,choices.length)],slot=slots[row['loc'+i]];if(!slot||a.equipment[slot])continue;
  const code=row['item'+i]||hero.equipment?.[slot]?.code;if(!code||!D2_BASES[code])continue;
  const quality=({3:'superior',4:'magic',6:'rare'})[row['mod'+i]]||'normal';
  a.equipment[slot]=generateItem(code,ilvl,{quality,rng:a.shadowRng,identified:true});
 }
}
function initializeOriginalShadow(a){
 if(!isOriginalShadow(a)||a.shadowInitialized)return;a.shadowInitialized=true;a.shadowRng=d2Rng(Math.floor(Math.random()*4294967296));a.shadowSkills={Attack:1};a.buffs={};a.chargeSkills={};a.shadowActions=[];a.shadowBudget=0;a.shadowSkillGate=0;a.shadowNeutralEndFrame=null;shadowScheduleThink(a,shadowGameFrame()+20);
 const mon=ORIGINAL_NATIVE_SKILL_DATA.monsters[a.skill==='Shadow Master'?'shadowmaster':'shadowwarrior'];
 for(let i=1;i<=8;i++){const name=D2_SKILL_ALIASES[mon['Skill'+i]]||mon['Skill'+i];if(name)a.shadowSkills[name]=Number(mon['Sk'+i+'lvl']||1);}
 if(a.skill==='Shadow Master')for(const [name,r]of Object.entries(D2_SKILL_BEHAVIOR_DATA))if(r.charclass==='ass'&&r.pettype!=='shadowwarrior')a.shadowSkills[name]=Math.max(1,Math.min(24,Math.floor(a.rank/2)+Math.floor((hero.skills[name]||1)/2)));
 shadowEquipment(a);
 const b=combatSkill(a.skill,a.rank),baseHPFixed=Math.trunc(Number(mon.minHP)*256),bonusPercent=b.params[1]*Math.max(0,a.rank-1);
 a.maxhp=(baseHPFixed+Math.trunc(baseHPFixed*bonusPercent/100))/256;a.hp=a.maxhp;
 // Verified in this D2Game.dll: ESI stays fixed; only destination IDs advance.
 // Every aura destination uses calc[1] (+6C), every passive uses calc[1] (+A8).
 const added=a.rank>1,auraValue=added?d2BehaviorFormula(b.raw.aurastatcalc2,a.skill,a.rank,{}, {characterLevel:a.level})||0:0,passiveValue=added?d2BehaviorFormula(b.raw.passivecalc2,a.skill,a.rank,{}, {characterLevel:a.level})||0:0;
 const stat=s=>added&&b.auraStats.some(v=>v.stat===s)?auraValue:0;
 a.shadowStrength=stat('strength');a.shadowDexterity=stat('dexterity');a.shadowBaseDefense=Number(mon.AC||0);a.shadowArmorPercent=stat('skill_armor_percent');a.shadowBaseAR=Number(mon.A1TH||0)+stat('tohit');
 a.shadowBaseResist={physical:Number(mon.ResDm||0)};for(const [key,field,passive]of [['fire','ResFi','fireresist'],['cold','ResCo','coldresist'],['light','ResLi','lightresist'],['poison','ResPo','poisonresist']])a.shadowBaseResist[key]=Number(mon[field]||0)+(added&&b.passiveStats.some(v=>v.stat===passive)?passiveValue:0);
}
function refreshShadowWarriorSkills(a){for(const name of [hero.leftSkill||'Attack',hero.activeSkill||'Attack'])if(name==='Attack'||D2_SKILL_BEHAVIOR_DATA[name]?.charclass==='ass')a.shadowSkills[name]=Math.max(1,Math.floor(rank(name)/2)+Math.floor(a.rank/3));}
function shadowCanUse(a,name,target,{warrior=false,throttle=false}={}){
 if(name==='Attack')return !warrior&&shadowHostile(target);
 const r=D2_SKILL_BEHAVIOR_DATA[name],native=shadowNative(name),type=Number(native.aitype);if(!r||r.charclass!=='ass'||r.passive==='1'||r.pettype==='shadowwarrior'||!a.shadowSkills[name])return false;
 if(shadowGameFrame()<Math.round((a.shadowDelayUntil||0)*25)&&r.delay)return false;
 const melee=shadowDistance(a,target)<=5;
 if(warrior&&(melee?![4,13].includes(type):[4,13].includes(type)))return false;
 if(type===1&&a.buffs[name]?.time>0)return false;
 if([2,4,5,11,12,13].includes(type)&&!shadowHostile(target))return false;
 if(type===2&&(a.buffs[name]?.time>0||target?.cloak?.time>0))return false;
 if(r.progressive==='1'&&(a.chargeSkills[name]?.count||0)>=3)return false;
 if(name==='Dragon Claw'&&!(a.equipment.main?.weaponType==='claw'&&a.equipment.off?.weaponType==='claw'))return false;
 if(['Fists of Fire','Claws of Thunder','Blades of Ice'].includes(name)&&a.equipment.main?.weaponType!=='claw')return false;
 if(throttle){
  const cost=Math.floor(shadowBehavior(a,name).manaCost),frame=shadowGameFrame();
  if(shadowRoll(a,100)>100-Math.trunc(160*cost/100)||frame<a.shadowSkillGate)return false;
  if(a.shadowBudget<5||a.shadowBudget>2048)a.shadowBudget=5;
  if(shadowRoll(a,a.shadowBudget)>shadowRoll(a,100))return false;
  a.shadowBudget+=Math.trunc(cost*(320-a.rank)/(a.rank+100));
 }
 return true;
}
function shadowWarriorChoice(a,target){
 refreshShadowWarriorSkills(a);a.shadowBudget-=2;if(a.shadowBudget<0||a.shadowBudget>4096)a.shadowBudget=0;
 const left=hero.leftSkill||'Attack',right=hero.activeSkill||'Attack';let first=shadowRoll(a,2)?left:right;
 if(shadowDistance(a,target)<=5&&shadowRoll(a,100)<Math.max(5,60-2*a.rank))first='Attack';
 if(shadowCanUse(a,first,target,{warrior:true,throttle:true}))return first;
 const other=first!==left?left:right;if(shadowCanUse(a,other,target,{warrior:true,throttle:true}))return other;
 return 'Attack';
}
function shadowLineClear(from,to){if(!to)return false;const length=dist(from,to),steps=Math.max(1,Math.ceil(length/(TILE/5)));for(let i=1;i<steps;i++)if(!passable(from.x+(to.x-from.x)*i/steps,from.y+(to.y-from.y)*i/steps))return false;return true;}
function shadowMasterContext(a,target){
 const enemies=area.enemies.filter(shadowHostile),near=enemies.filter(e=>shadowDistance(a,e)<10),ownerNear=enemies.filter(e=>shadowDistance(hero,e)<10),ownerEnemy=enemies.slice().sort((x,y)=>dist(x,hero)-dist(y,hero))[0];
 return {enemies,near:near.length,ownerNear:ownerNear.length,ownerEnemy,density:enemies.filter(e=>shadowDistance(a,e)<32).length,nearest:Math.min(Infinity,...enemies.map(e=>shadowDistance(a,e))),distance:shadowDistance(a,target),life:100*a.hp/Math.max(1,a.maxhp),charges:Object.values(a.chargeSkills).reduce((n,c)=>n+c.count,0),trapCount:originalSpellEntities.filter(e=>e.trap&&e.life>0).length,clear:shadowLineClear(a,target)};
}
function shadowMasterScore(a,name,target,c=shadowMasterContext(a,target)){
 if(!shadowCanUse(a,name,target))return null;const r=D2_SKILL_BEHAVIOR_DATA[name],n=shadowNative(name),type=Number(n.aitype),b=shadowBehavior(a,name),el=b.elementalDamage?.element||'physical';
 let score=Math.trunc(originalMonsterResistance(target,el,a)/-10)+Math.floor(Number(r.reqlevel||0)/4)+shadowRank(a,name)+Number(n.aibonus||0),destination=target;
 const random=()=>shadowRoll(a,20),close=c.nearest<=5;
 if(type===1||type===10)return null; // Native combat buff path supplies self, rejected by UseShadowMasterSkill.
 if(type===2){score+=random()-(close?10:0);}
 else if(type===3){score+=random()+(c.trapCount>5?-2*c.trapCount:0)-(close?7:0)-(c.density<3?10:0)+3*(c.density-3);}
 else if(type===4){score+=10+(c.distance>20?-10:0)+(c.distance<=5?10:0);if(r.progressive==='1')score+=10+random();else score+=c.charges?4*(c.chargeBonus||0)+3+random():-10+random();}
 else if(type===5||type===11){if(!c.clear)return null;const missile=b.missiles[0],range=Number(missile?.Range||0);if(!r.srvmissile&&range&&c.distance>=range-1)return null;score+=random()-(close?5:0)-(c.distance<=5?5:0)-(c.charges?5:0)+(type===11?3*c.density:0);}
 else if(type===12){const profile=d2MonsterXPProfile(target),mon=ORIGINAL_NATIVE_SKILL_DATA.monsters[profile.baseId];if(mon&&Number(mon.Drain||0)<25)return null;score+=random()+10+(c.distance>20?-10:0)+(c.distance<=5?10:0)+(c.life<75?8:0)+(c.life<50?12:0);}
 else if(type===13){score+=10+(c.charges?c.chargeBonus||0:-5);if((c.life<50||c.near>3)&&c.ownerEnemy&&c.ownerNear<4&&shadowDistance(a,c.ownerEnemy)>5){destination=c.ownerEnemy;score+=20+random();}else{if(c.distance<5)return null;score+=(c.distance>18?10:0)+random();}}
 else return null;
 return {name,score,target:destination};
}
function shadowMasterCandidates(a,target){const c=shadowMasterContext(a,target),chain=[{name:'Attack',score:0,target}];c.chargeBonus=0;for(const name of Object.keys(a.shadowSkills).filter(n=>n!=='Attack').sort((x,y)=>Number(D2_SKILL_BEHAVIOR_DATA[x]?.Id)-Number(D2_SKILL_BEHAVIOR_DATA[y]?.Id))){if(D2_SKILL_BEHAVIOR_DATA[name]?.progressive==='1')c.chargeBonus+=a.chargeSkills[name]?.count||0;const candidate=shadowMasterScore(a,name,target,c);if(candidate&&candidate.score>chain.at(-1).score)chain.push(candidate);}return chain;}
function shadowFollow(a,target,dt,stop=4){
 if(dist(a,target)<=stop*TILE/5)return false;
 for(const door of area.objects||[])if(door.type==='door'&&!door.open&&dist(door,a)<TILE/2)door.open=true;
 let goal=target;
 if(!shadowLineClear(a,target)){
  if(!a.shadowPathGoal||dist(a.shadowPathGoal,target)>TILE/2||clock>=(a.shadowPathAt||0)){a.shadowPath=findPath(target,a);a.shadowPathGoal={x:target.x,y:target.y};a.shadowPathAt=clock+.5;}
  while(a.shadowPath?.length&&dist(a,a.shadowPath[0])<4)a.shadowPath.shift();if(!a.shadowPath?.length)return false;goal=a.shadowPath[0];
 }else{a.shadowPath=[];a.shadowPathGoal=null;}
 const d=dist(a,goal),speed=85*(1+(shadowBuffStat(a,'velocitypercent')+shadowGear(a,'move1')+shadowGear(a,'move2')+shadowGear(a,'move3'))/100),step=Math.min(d,dt*speed);
 moveTo(a,a.x+(goal.x-a.x)/d*step,a.y+(goal.y-a.y)/d*step);a.running=true;return true;
}
function originalShadowAI(a,dt){
 initializeOriginalShadow(a);if(a.hp<=0)return true;
 shadowFinishAnimation(a);
 if(a.shadowFollowOwner&&shadowGameFrame()>=Math.round((a.shadowActionUntil||0)*25))shadowFollow(a,hero,dt);
 if(a.shadowMoveTarget){if(!shadowHostile(a.shadowMoveTarget)||shadowDistance(a,a.shadowMoveTarget)<=5)a.shadowMoveTarget=null;else shadowFollow(a,a.shadowMoveTarget,dt,4);}
 if(shadowGameFrame()<Math.round((a.shadowThinkAt||0)*25)||shadowGameFrame()<Math.round((a.shadowActionUntil||0)*25))return true;
 const warrior=a.skill==='Shadow Warrior',leash=warrior?30:36;
 if(shadowDistance(a,hero)>leash||hero.dead){a.shadowMoveTarget=null;a.shadowFollowOwner=true;if(shadowDistance(a,hero)>60){const p=nearestFloor(area,hero);a.x=p.x;a.y=p.y;}else shadowFollow(a,hero,dt);return true;}
 let target=areaId==='camp'?null:area.enemies.filter(e=>shadowHostile(e)&&shadowDistance(a,e)<(warrior?40:36)).sort((x,y)=>dist(x,a)-dist(y,a))[0];
 if(!warrior&&shadowHostile(shadowOwnerTarget)&&shadowDistance(a,shadowOwnerTarget)<=36)target=shadowOwnerTarget;
 else if(!warrior&&target&&shadowDistance(a,target)>5){const nearestOwner=area.enemies.filter(e=>shadowHostile(e)&&shadowDistance(a,e)<36).sort((x,y)=>dist(x,hero)-dist(y,hero))[0];if(nearestOwner)target=nearestOwner;}
 if(!target){a.shadowMoveTarget=null;a.shadowFollowOwner=true;if(!warrior)for(const name of SHADOW_BUFFS){if(!a.shadowSkills[name]||a.buffs[name]?.time>0)continue;const conflict=name==='Fade'?a.buffs['Burst of Speed']:name==='Burst of Speed'?a.buffs.Fade:null;if(conflict&&shadowRoll(a,100)>=4)continue;if(shadowRoll(a,100)<60&&startShadowSkill(a,name,null))return true;}shadowFollow(a,hero,dt);shadowScheduleThink(a,shadowGameFrame()+25);return true;}
 a.shadowFollowOwner=false;
 if(a.shadowMoveTarget&&shadowDistance(a,target)>5)return true;a.shadowMoveTarget=null;
 if(warrior){const choice=shadowWarriorChoice(a,target);if(startShadowSkill(a,choice,target)){if(!a.shadowMoveTarget)a.shadowSkillGate=shadowGameFrame()+18+Math.floor(Number(D2_SKILL_BEHAVIOR_DATA[choice]?.delay||0)/3);return true;}}
 else{
  if(a.shadowRepeat>0&&shadowHostile(a.shadowRepeatTarget)){a.shadowRepeat--;if(startShadowSkill(a,'Blade Fury',a.shadowRepeatTarget))return true;}
  if(shadowDistance(a,target)<=5&&shadowRoll(a,100)<Math.max(5,60-2*a.rank)&&startShadowSkill(a,'Attack',target))return true;
  const c=shadowMasterContext(a,target);if(c.near>3&&shadowRoll(a,32)<2*c.near){if(shadowDistance(a,hero)>6)shadowFollow(a,hero,dt);else{const v=spellDirection(target,a);shadowFollow(a,{x:a.x+v.x*8*TILE/5,y:a.y+v.y*8*TILE/5},dt,0);}shadowScheduleThink(a,shadowGameFrame()+3);return true;}
  const chain=shadowMasterCandidates(a,target);for(let i=chain.length-1;i>=0;i--){const candidate=chain[i];if(shadowRoll(a,4)!==0&&startShadowSkill(a,candidate.name,candidate.target)){if(candidate.name==='Blade Fury'){a.shadowRepeat=25;a.shadowRepeatTarget=candidate.target;}return true;}}
 }
 if(!startShadowSkill(a,'Attack',target))shadowScheduleThink(a,shadowGameFrame()+15);return true;
}
