Object.assign(TOWN_VENDOR_STOCK,ACT23_COMBAT.vendors);
Object.assign(ORIGINAL_POPULATION_MISSILES,ACT23_COMBAT.missiles);
const act23BossRows=new Map(D2_DATA.MonStats.filter(r=>['ZakarumPriest','Vampire','GreaterMummy','PantherJavelin','FetishBlowgun','FetishShaman'].includes(r.AI)||['summoner','duriel','mephisto','councilmember1','councilmember2','councilmember3'].includes(r.Id)).map(r=>[r.Id,r]));
function campaignAIParam(row,n){
 const suffix=['','(N)','(H)'][act5Difficulty()];
 return Number(row['aip'+n+suffix]||0);
}
function campaignMonsterCast(e,target,slot,castPoint=target){
 const row=act23BossRows.get(e.baseId),skill=ACT23_COMBAT.skills[row['Skill'+slot]];
 const rank=Math.max(1,Number(row['Sk'+slot+'lvl'])+Number(ACT4_COMBAT_DATA.difficulties[act5Difficulty()].rules.MonsterSkillBonus));
 const mode=row['Sk'+slot+'mode'];
 e.lastMonsterSkill=Number(skill.Id);
 let emitted=false;
 startEnemyAction(e,target,ACT23_COMBAT.sequences[mode]?mode:mode.startsWith('seq_')?'S'+slot:mode,'cast',()=>{
  if(emitted||(target.hp<=0&&skill.skill!=='Resurrect2'))return;
  emitted=true;
  const name=skill.skill;
  if(name==='FetishInferno')act4BeginBreath(e,target,skill,rank);
  else if(name==='Resurrect2')enemyResurrect(e,target);
  else if(name==='MonTeleport'){if(passable(target.x,target.y)){e.x=target.x;e.y=target.y;e.enemyMove=null;e.enemyPath=null;}}else if(name==='ZakarumHeal'){
   const upper=Math.max(0,Math.min(100,d2BehaviorFormula(skill.calc2,name,rank,{},{})));
   const lower=Math.max(0,Math.min(upper,d2BehaviorFormula(skill.calc1,name,rank,{},{})));
   const pct=lower+Math.floor(Math.random()*(upper-lower));
   target.hp=Math.min(target.maxhp,target.hp+target.maxhp*pct/100);
  }else if(name==='Hydra'){
   for(let head=0;head<3;head++)originalSkillEntity('hydra',name,rank,{x:castPoint.x+(head-1)*13,y:castPoint.y+Math.abs(head-1)*8},
    {life:Number(skill.Param1||250)/25,head,owner:e,hostile:true,tick:head*.2});
  }else if(name==='Blizzard'||name==='MonBlizzard'){
   originalSkillEntity('blizzard',name,rank,target,{owner:e,hostile:true,life:4,radius:80});
  }else if(name==='VampireFirewall')bossMakeFirewall(e,target,rank);
  else if(name==='VampireMeteor'){
   const center=ACT23_COMBAT.missiles[skill.srvmissilea];
   originalSkillEntity('meteor',name,rank,target,{owner:e,hostile:true,life:Number(center.Range)/25,radius:(Number(skill.Param1)+(rank-1)*Number(skill.Param2))*area.navCell});
  }else if(name==='Weaken')act4CastCurse(target,name,rank,true);
  else if(['Frost Nova','PrimePoisonNova','MephFrostNova'].includes(name))act4Nova(e,skill,rank);
  else if(name==='PrimeBolt'){
   const count=rank+2,direction=Math.atan2(target.y-e.y,target.x-e.x);
   for(let i=0;i<count;i++){
    const angle=direction+(i-(count-1)/2)*Math.PI/32;
    act4Launch(e,{x:e.x+100*Math.cos(angle),y:e.y+100*Math.sin(angle)},skill.srvmissilea,rank,skill);
   }
  }else if(skill.srvmissile&&enemyMissileLineClear(e,target))act4Launch(e,target,skill.srvmissile,rank,skill);
 });
}
function act23BlizzardColdDamage(name,rank,variant){
 const skill=ACT23_COMBAT.skills[name];
 if(skill.EType==='cold')return act4Damage(skill,rank,true).cold;
 const center=ACT23_COMBAT.missiles[skill.srvmissilea];
 const first=ACT23_COMBAT.missiles[center.SubMissile1];
 const shard=ACT23_COMBAT.missiles[first.Missile.slice(0,-1)+(1+variant)];
 return act4Damage(shard,rank).cold;
}
function campaignVampireAI(e,target){
 const row=act23BossRows.get(e.baseId);
 if(row?.AI!=='Vampire')return false;
 const param=n=>campaignAIParam(row,n),flags=param(5),distance=dist(e,target)/area.navCell;
 const clear=enemyMissileLineClear(e,target);
 e.vampireDelay=Math.max(0,(e.vampireDelay||0)-1);
 if(e.hp<e.maxhp*.33)e.vampireRetreat=true;
 if(e.hp>=e.maxhp*.75)e.vampireRetreat=false;
 if(e.vampireRetreat&&distance<14){
  const d=spellDirection(target,e);enemySetMove(e,{x:e.x+8*area.navCell*d.x,y:e.y+8*area.navCell*d.y});return true;
 }
 if(clear&&dist(e,target)<=enemyMeleeReach(e,target)){
  if(enemyAIChance(param(1))){
   if((flags&1)&&enemyAIChance(31))campaignMonsterCast(e,target,enemyAIChance(50)?1:4);
   else startEnemyAction(e,target);
  }else if(enemyAIChance(33))enemySetMove(e,target);else enemyAIIdle(e,10);
  return true;
 }
 if(distance<param(3)&&enemyAIChance(param(2))){
  for(const [flag,slot] of [[2,2],[4,3]])if((flags&flag)&&!e.vampireDelay&&enemyAIChance(param(4))){campaignMonsterCast(e,target,slot);e.vampireDelay=11;return true;}
  if(clear&&(flags&1)&&distance<=20&&enemyAIChance(75)){campaignMonsterCast(e,target,enemyAIChance(50)?1:4);return true;}
 }
 if(distance>=param(3)||!clear)enemySetMove(e,target,{needsFiringLane:true});else enemyAIIdle(e,15);
 return true;
}
// AITHINK_Fn049_ZakarumPriest, retail 1.14d. Timers are simulation frames.
function campaignPriestAI(e,target){
 const row=act23BossRows.get(e.baseId);
 if(row?.AI!=='ZakarumPriest')return false;
 const param=n=>campaignAIParam(row,n),frame=enemyAIFrame(),clear=enemyMissileLineClear(e,target);
 if(clear&&dist(e,target)<=enemyMeleeReach(e,target)){
  if(row.Skill3&&e.hp<e.maxhp*.33&&frame>(e.priestTeleport||0)){
   e.priestTeleport=frame+4*param(5);
   const p={x:target.x+4*(target.x-e.x),y:target.y+4*(target.y-e.y)};
   if(passable(p.x,p.y)){campaignMonsterCast(e,p,3);return true;}
  }
  if(enemyAIChance(param(1))){startEnemyAction(e,target);return true;}
 }
 let wounded;
 for(const ally of area.enemies){
  if(ally===e||ally.hp<=0||ally.converted!==e.converted||! /^(cantor|zealot)\d+$/.test(ally.baseId)||dist(e,ally)>param(6)*area.navCell)continue;
  const fraction=ally.hp/ally.maxhp;
  if(fraction<=.6&&(!wounded||fraction<wounded.hp/wounded.maxhp))wounded=ally;
 }
 if(row.Skill1&&wounded&&enemyAIChance(25)){campaignMonsterCast(e,wounded,1);return true;}
 if(enemyAIChance(param(clear?4:1))){
  if(row.Skill4&&frame>(e.priestBlizzard||0)&&enemyAIChance(param(2))){e.priestBlizzard=frame+param(5);campaignMonsterCast(e,target,4);return true;}
  if(clear&&row.Skill2&&frame>(e.priestLightning||0)&&enemyAIChance(param(3))){e.priestLightning=frame+20;campaignMonsterCast(e,target,2);return true;}
 }
 if(enemyAIChance(30))enemySetMove(e,target);else enemyAIIdle(e,20);
 return true;
}
function campaignCouncilAI(e,target){
 const row=act23BossRows.get(e.baseId),frame=enemyAIFrame();
 if(!row||row.AI!=='HighPriest')return false;
 const melee=dist(e,target)<=enemyMeleeReach(e,target),cells=dist(e,target)/area.navCell;
 const escape=()=>{
  const away=spellDirection(target,e);
  enemySetMove(e,{x:e.x+away.x*6*area.navCell,y:e.y+away.y*6*area.navCell});
 };
 const lightning=()=>startEnemyAction(e,target,'S1','cast',()=>{
  if(target.hp>0&&enemyMissileLineClear(e,target))act4Launch(e,target,row.MissS1,1);
 });
 if(!e.councilEngaged&&melee){
  if(enemyAIChance(campaignAIParam(row,1))){e.councilEngaged=true;startEnemyAction(e,target);}else escape();
  return true;
 }
 if(!e.councilEngaged&&frame>(e.councilSkillReady||0)){
  let ally;
  if(enemyAIChance(campaignAIParam(row,2))){
   for(const other of area.enemies){
    if(!!other.converted!==!!e.converted||other.hp<=0||other.hp/other.maxhp>=.75||dist(e,other)>50*area.navCell)continue;
    if(!ally||other.hp/other.maxhp<ally.hp/ally.maxhp)ally=other;
   }
  }
  if(ally){
   e.councilSkillReady=frame+campaignAIParam(row,3);
   campaignMonsterCast(e,ally,2);return true;
  }
  if(dist(e,target)<campaignAIParam(row,8)*area.navCell&&enemyMissileLineClear(e,target)&&enemyAIChance(campaignAIParam(row,4))){
   // Game.exe uses the four signed subtile offsets at 0x6E490C and adds 100 frames after casting.
   const corner=Math.floor(Math.random()*4), offset=5*area.navCell;
   const point={x:target.x+(corner===1||corner===2?offset:-offset),y:target.y+(corner>=2?offset:-offset)};
   e.councilSkillReady=frame+100;
   campaignMonsterCast(e,target,1,point);return true;
  }
 }
 if(!e.councilEngaged){
  if(cells<Number(ACT23_COMBAT.missiles[row.MissS1].Range)-2&&enemyAIChance(campaignAIParam(row,5))){lightning();return true;}
  if(enemyAIChance(80)){enemySetMove(e,target);return true;}
  e.councilEngaged=true;
 }
 if(melee){
  if(enemyAIChance(campaignAIParam(row,7)))lightning();
  else if(enemyAIChance(campaignAIParam(row,6))){e.councilEngaged=false;escape();}
  else if(enemyAIChance(90))startEnemyAction(e,target);
  else enemyAIIdle(e,10);
 }else if(cells<6&&enemyAIChance(campaignAIParam(row,7)))lightning();
 else if(enemyAIChance(campaignAIParam(row,6))){e.councilEngaged=false;enemyAIIdle(e,10);}
 else enemySetMove(e,target);
 return true;
}
for(const [name,frames] of Object.entries(ACT23_COMBAT.sequences)){
 const events=frames.flatMap((f,i)=>f[2]?[{frame:i,type:f[2]}]:[]);
 if(name.startsWith('seq_duriel'))(ORIGINAL_ENEMY_AI_TIMING.duriel??={})[name]={frames:frames.length,rate:256,events};
 else ORIGINAL_ENEMY_AI_TIMING[name]={frames:frames.length,rate:256,events};
}
function durielAttack(e,target,slot){
 const row=act23BossRows.get('duriel'),skill=ACT23_COMBAT.skills[row['Skill'+slot]],mode=row['Sk'+slot+'mode'];
 const rank=Number(row['Sk'+slot+'lvl'])+Number(ACT4_COMBAT_DATA.difficulties[act5Difficulty()].rules.MonsterSkillBonus);
 const behavior=originalSkillBehavior(skill.skill,rank,{});
 e.lastMonsterSkill=Number(skill.Id);
 startEnemyAction(e,target,mode,'melee',(_,event)=>{
  if(target.hp<=0||dist(e,target)>enemyMeleeReach(e,target)+area.navCell||!enemyMissileLineClear(e,target,1))return;
  const anim=ACT23_COMBAT.sequences[mode][event.frame]?.[0]||'A1';
  const damage=enemyAttackDamage(e,anim)*(1+(behavior.calculations[0]||0)/100);
  if(originalAllyHurt(target,damage,'physical',{ranged:false})===false)return;
  if(skill.skill==='Smite'){
   const seconds=behavior.elementDurationSeconds||0;
   if(target===hero)hero.actionUntil=Math.max(hero.actionUntil||0,clock+seconds);
   else target.stun=Math.max(seconds,target.stun||0);
  }
 });
}
function ironWolfActive(){return !!merc&&hero.rogueProfile?.type==='ironWolf';}
function ironWolfRow(profile){
 const rows=ACT23_COMBAT.hirelings.filter(r=>Number(r.Id)===profile.variant);
 return rows.filter(r=>Number(r.Level)<=profile.level).pop()||rows[0];
}
function ironWolfOffers(){
 const rows=ACT23_COMBAT.hirelings.filter(r=>Number(r.Difficulty)===act5Difficulty()+1);
 const names=Object.values(ACT23_COMBAT.hireNames);
 return [...new Set(rows.map(r=>Number(r.Id)))].map(variant=>{
  const level=Math.min(hero.level,Math.max(15,hero.level-1)),name=names[Math.floor(Math.random()*names.length)];
  const profile={type:'ironWolf',variant,level,name,xp:0},row=ironWolfRow(profile);
  return {profile,price:Math.floor(Number(row.Gold)*(1+.15*Math.max(0,level-Number(row.Level))))};
 });
}
function ironWolfRoster(){
 const offers=ironWolfOffers();
 panel('Hire an Iron Wolf',offers.map(({profile,price},i)=>'<button data-iron-wolf="'+i+'">'+esc(profile.name)+' · '+esc(ironWolfRow(profile).Skill1)+' · '+price+' gold</button>').join(''));
 for(const b of $$('[data-iron-wolf]'))b.onclick=()=>hireRogue(offers[Number(b.dataset.ironWolf)]);
}
function ironWolfAttack(a,target,row,up){
 const attacks=[];
 for(let i=1;i<=3;i++){
  const name=row['Skill'+i],rank=Number(row['Level'+i]||0)+Math.floor(up*Number(row['LvlPerLvl'+i]||0)/32);
  if(!name||rank<1||name==='Frozen Armor'&&a.ironArmorUntil>clock)continue;
  attacks.push({name,rank,weight:Number(row['Chance'+i]||0)+Math.floor(up*Number(row['ChancePerLvl'+i]||0)/4)});
 }
 const skill=populationWeighted([...attacks,{weight:Number(row.DefaultChance)}],Math.random,s=>s.weight);
 if(!skill.name){if(dist(a,target)<80&&originalPetHitCheck(a,target))hit(target,allyMeleeDamage(a),'physical',false,a);return;}
 const behavior=originalSkillBehavior(skill.name,skill.rank,{});
 if(skill.name==='Frozen Armor'){a.ironArmorUntil=clock+behavior.durationSeconds;return;}
 const damage=behavior.elementalDamage;
 if(damage&&enemyMissileLineClear(a,target))shoot(a,target,rollRange(damage),damage.element,{owner:a,skillName:skill.name});
}
