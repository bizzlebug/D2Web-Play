// Installed expansion tables use distinct numeric namespaces for units, presets and skills.
const ACT4_UNIQUE_NAMES=new Map(Object.entries(ACT4_COMBAT_DATA.superUniques).map(([id,row])=>[row.name,id]));
Object.assign(D2_ACT1_POPULATIONS.levels,ACT4_COMBAT_DATA.levels);
Object.assign(D2_ACT1_POPULATIONS.monsters,ACT4_COMBAT_DATA.monsters);
Object.assign(D2_ACT1_POPULATIONS.superUniques,ACT4_COMBAT_DATA.superUniques);
Object.assign(D2_MONSTER_COMBAT.monsters,ACT4_COMBAT_DATA.combat);
Object.assign(ORIGINAL_ENEMY_AI_TIMING,ACT4_COMBAT_DATA.sequences);
Object.assign(ORIGINAL_POPULATION_MISSILES,ACT4_COMBAT_DATA.missiles);
Object.assign(GAME_SOUNDS,ACT4_COMBAT_DATA.soundDefs);
const difficultyMonsterRows=[new Map(),new Map(),new Map()];
function act4CombatInputs(baseId,spawnArea){
 if(!spawnArea)return null;
 const index=act5Difficulty(),difficulty=ACT4_COMBAT_DATA.difficulties[index];
 const levelId=spawnArea.startsWith('zone')?Number(spawnArea.slice(4)):originalAreaLevelID(spawnArea);
 if(levelId>=103&&levelId<=108){
  const level=difficulty.levels[levelId],row=difficulty.monsters[baseId];
  if(row)return {index,difficulty,row,baseLevel:index&&!row.boss?level.areaLevel:row.Level};
 }
 if(!index||!EXPANSION_DIFFICULTY.areaLevels[levelId])return null;
 const cache=difficultyMonsterRows[index];
 let row=cache.get(baseId);
 if(!row){
  const source=D2_DATA.MonStats.find(monster=>monster.Id===baseId);
  if(!source)return null;
  const suffix=index===1?'(N)':'(H)';
  row={};
  for(const field of ['Level','Exp','AC','ToBlock','A1MinD','A1MaxD','A1TH','A2MinD','A2MaxD','A2TH','S1MinD','S1MaxD','S1TH','ResDm','ResFi','ResCo','ResLi','ResPo','ResMa'])
   row[field]=Number(source[field+suffix]||0);
  row.minHP=Number(source['MinHP'+suffix]||0);
  row.maxHP=Number(source['MaxHP'+suffix]||0);
  for(const field of ['boss','noRatio','Crit','DamageRegen'])row[field]=Number(source[field]||0);
  row.ai={};
  for(const key of Object.keys(source))if(key.endsWith(suffix)&&/^(aip[1-8]|aidel|coldeffect|El[1-3](MinD|MaxD|Dur|Pct))\(/.test(key))
   row.ai[key.slice(0,-suffix.length)]=source[key];
  cache.set(baseId,row);
 }
 return {index,difficulty,row,baseLevel:row.boss?row.Level:EXPANSION_DIFFICULTY.areaLevels[levelId][index-1]||row.Level};
}
for(const [id,r] of Object.entries(ACT4_COMBAT_DATA.monsters)){
 if(r.name){D2_MONSTER_COMBAT.names[r.name]??=id;ENEMY_SOUND_IDS[r.name]??=ORIGINAL_POPULATION_SOUNDS[id];}
}
for(const [id,r] of Object.entries(ACT4_COMBAT_DATA.superUniques)){
 D2_EXPERIENCE.superUniqueClasses[r.name]=r.Class;
 D2_MONSTER_COMBAT.names[r.name]=r.Class;
 ENEMY_SOUND_IDS[r.name]??=ORIGINAL_POPULATION_SOUNDS[r.Class];
}

function act4Spawn(a,id,point,options={}){
 const r=ACT4_COMBAT_DATA.monsters[id];
 const actor={baseId:id,nativeCollisionSize:ORIGINAL_ACTOR_COLLISION_SIZES[id]||2};
 const landing=nativeNearestFloor(a,point,actor);
 const e=makeEnemy(options.name??r?.name??D2S(laterMonsterRows.get(id).NameStr),landing,a.level,!!options.boss,{...actor,spawnArea:a.id,...options});
 a.enemies.push(e);
 return e;
}
function assignMonsterAura(leader,id,rng){
 if(leader.monsterMods?.includes(30)){
  const choices=[['Might',6],['Holy Fire',6],['Blessed Aim',5],['Holy Freeze',7],['Conviction',8],['Fanaticism',8]];
  if(leader.level>=20)choices.push(['Holy Shock',8]);
  const [name,divisor]=id==='Lord De Seis'?choices[5]:choices[populationInt(rng,0,choices.length-1)];
  const rank=Math.max(1,Math.floor(leader.level/divisor));
  leader.act4Aura={name,rank,behavior:originalSkillBehavior(name,rank,{}),next:0};
 }
}
function act4SpawnUnique(a,id,point,options={}){
 const row=ACT4_COMBAT_DATA.superUniques[id];
 const rng=mapRandom(a.id+':'+id);
 const mods=act4SuperUniqueMods(row,act5Difficulty(),rng);
 const leader=act4Spawn(a,row.Class,point,{name:row.name,kind:'superunique',boss:true,superUniqueId:id,
  monsterMods:mods,rng,...options});
 assignMonsterAura(leader,id,rng);
 const count=populationInt(rng,row.MinGrp,row.MaxGrp)+(Number(row.MinGrp)>0?act5Difficulty():0);
 const minion=ACT4_COMBAT_DATA.monsters[row.Class].minion1||row.Class;
 for(let i=0;i<count;i++){
  const angle=i*Math.PI*2/count;
  act4Spawn(a,minion,{x:leader.x+3*a.navCell*Math.cos(angle),y:leader.y+3*a.navCell*Math.sin(angle)},
   {kind:'minion',packOwner:leader.id,rng});
 }
 return leader;
}
function act4SuperUniqueMods(row,difficulty,rng){
 const result=[row.Mod1,row.Mod2,row.Mod3].map(Number).filter(n=>n&&n!==24);
 for(let i=0;i<difficulty;i++){
  const choices=ACT4_COMBAT_DATA.uniqueModifiers[row.Class].filter(([mod,weights])=>!result.includes(mod)&&weights[difficulty]>0);
  if(!choices.length)break;
  result.push(populationWeighted(choices,rng,([,weights])=>weights[difficulty])[0]);
 }
 return result;
}
function populateAct4Enemies(a){
 if(a.act4Populated||a.levelId===103)return;
 for(const mark of a.scene.nativeObjects){
  if(mark.type!==1)continue;
  const id=ACT4_COMBAT_DATA.resolvedUnits[mark.resolvedId??mark.id];
  const p={x:mark.x*a.navCell,y:mark.y*a.navCell};
  if(id==='The Feature Creep')act4SpawnUnique(a,id,p);
  else if(id==='izual')act4Spawn(a,id,p,{boss:true});
  else if(ACT4_COMBAT_DATA.monsters[id]?.killable==='1')act4Spawn(a,id,p);
 }
 populateOriginalArea(a);
 a.act4Populated=true;
}

// ACT4Q3 Operate54/55/56 -> seal group; original quest callback selects superunique hcIdx 36+group.
const ACT4_SEAL_SPAWNS={392:[36,-12,-52],394:[37,-39,33],396:[38,32,16]};
function act4SpawnSealGuardian(a,seal){
 const def=ACT4_SEAL_SPAWNS[seal.objectId];
 if(!def)return null;
 const existing=a.enemies.find(e=>e.act4SealId===seal.objectId);
 if(existing)return existing;
 const [hcIdx,dx,dy]=def,id=Object.keys(ACT4_COMBAT_DATA.superIds).find(k=>ACT4_COMBAT_DATA.superIds[k]===hcIdx);
 return act4SpawnUnique(a,id,{x:seal.x+dx*a.navCell,y:seal.y+dy*a.navCell},{act4SealId:seal.objectId});
}
function act4SpawnDiablo(a){
 const existing=a.enemies.find(e=>e.baseId==='diablo');
 if(existing)return existing;
 const star=a.scene.nativeObjects.find(o=>o.type===2&&(o.resolvedId??o.id)===255);
 if(!star)throw Error('Missing Diablo star (Objects.txt 255) in Chaos Sanctuary');
 return act4Spawn(a,'diablo',{x:star.x*a.navCell+(a.regionOffset?.x||0),y:star.y*a.navCell+(a.regionOffset?.y||0)},{boss:true});
}
function act4Damage(record,rank,skill=false){
 const shift=2**Number(record.HitShift||0)/256;
 const parts={physical:bossRollRaw(record,skill?'MinDam':'MinDamage',skill?'MaxDam':'MaxDamage','MinLevDam','MaxLevDam',rank)*shift};
 const type={ltng:'lightning',mag:'magic',cold:'cold',fire:'fire',pois:'poison'}[record.EType];
 if(type)parts[type]=bossRollRaw(record,'EMin',skill?'EMax':'Emax',skill?'EMinLev':'MinELev',skill?'EMaxLev':'MaxELev',rank)*shift;
 return parts;
}
let act4AuraCache;
function act4AuraSources(){
 if(!area?.enemies)return [];
 const enemies=area.enemies;
 if(act4AuraCache?.array!==enemies||act4AuraCache.length!==enemies.length)
  act4AuraCache={array:enemies,length:enemies.length,list:enemies.filter(e=>e.act4Aura)};
 return act4AuraCache.list;
}
function act4AuraStat(actor,stat,hostile=false){
 let amount=0;
 for(const owner of act4AuraSources()){
  if(owner.hp<=0||owner.converted||actor.hp<=0)continue;
  const {name,behavior}=owner.act4Aura;
  if(dist(actor,owner)>behavior.radiusSubtiles*area.navCell)continue;
  const hostileAura=['Holy Freeze','Conviction'].includes(name);
  if(hostile!==hostileAura||hostile&&actor===owner)continue;
  const stats=owner===actor&&name==='Fanaticism'&&stat==='damagepercent'?behavior.passiveStats:behavior.auraStats;
  const next=stats.find(s=>s.stat===stat)?.value||0;
  if(hostile)amount=Math.min(amount,next);else amount=Math.max(amount,next);
 }
 return amount;
}
function act4ModDamage(e,element,rng=Math.random){
 const diff=act5Difficulty(),record=ACT4_COMBAT_DATA.difficulties[diff].ratios[e.level],c=D2_MONSTER_COMBAT.constants;
 const index=element==='spectral'?28:e.xpKind==='minion'?16+diff:28+diff;
 return populationInt(rng,Math.trunc(record.DM*c[index]/100),Math.trunc(record.DM*c[index+3]/100));
}
function act4AttackElements(e,damage,missile){
 const mods=e.monsterMods||[],blocked=missile?.NoUniqueMod==='1';
 if(!blocked&&mods.includes(27)){
  const type=['fire','lightning','magic','cold','poison'][populationInt(Math.random,0,4)];
  const n=act4ModDamage(e,'spectral');
  if(type==='poison'){damage.poison=(damage.poison||0)+n;damage.poisonFrames=40;}
  else{damage[type]=(damage[type]||0)+n;if(type==='cold')damage.chillFrames=40;}
 }
 if(!blocked&&mods.includes(9))damage.fire=(damage.fire||0)+act4ModDamage(e,'fire');
 if(!blocked&&mods.includes(17))damage.lightning=(damage.lightning||0)+act4ModDamage(e,'lightning');
 if(!blocked&&mods.includes(18)){damage.cold=(damage.cold||0)+act4ModDamage(e,'cold');damage.chillFrames=100+5*e.level;}
 if(!blocked&&mods.includes(36)){
  const d=act5Difficulty(),dm=ACT4_COMBAT_DATA.difficulties[d].ratios[e.level].DM,c=D2_MONSTER_COMBAT.constants;
  damage.cold=(damage.cold||0)+populationInt(Math.random,Math.trunc(dm*c[22+d]/100),Math.trunc(dm*c[25+d]/100));
  damage.chillFrames=150;
 }
 if(!blocked&&mods.includes(25))damage.manaDrain=act4ModDamage(e,'mana');
 if(!missile&&e.act4Aura){
  const aura=e.act4Aura.behavior;
  for(const [type,stat] of [['fire','fire'],['cold','cold'],['lightning','light']]){
   const min=aura.passiveStats.find(s=>s.stat===stat+'mindam')?.value,max=aura.passiveStats.find(s=>s.stat===stat+'maxdam')?.value;
   if(min&&max)damage[type]=(damage[type]||0)+populationInt(Math.random,min,max);
  }
 }
 return damage;
}
function act4ApplyMeleeElements(e,target){
 const parts=act4AttackElements(e,{});
 for(const type of ['fire','lightning','cold','magic'])if(parts[type])originalAllyHurt(target,parts[type],type,{ranged:false,periodic:true});
 if(parts.poison)bossApplyPoison(target,parts.poison/256,parts.poisonFrames);
 if(parts.chillFrames)target.act4ChilledUntil=enemyAIFrame()+parts.chillFrames;
 if(target===hero&&parts.manaDrain)hero.mp=Math.max(0,hero.mp-parts.manaDrain);
}
// Game.exe 1.14.1, MonCurseCast: the five displayed states at 0x6E47B8 and
// the corresponding five live effect handlers at 0x5CC86C are distinct.
const ACT4_KNIGHT_CURSES=['Amplify Damage','Weaken','Life Tap','Decrepify','Lower Resist'];
function act4CastCurse(target,name,rank,randomCast=false){
 const behavior=originalSkillBehavior(name,rank,{}),frame=enemyAIFrame();
 const effect=randomCast?['amplify','weaken','reflect','leech','decrepify'][ACT4_KNIGHT_CURSES.indexOf(name)]:'decrepify';
 const stats=effect==='amplify'?{damageresist:-100}:effect==='weaken'?{damagepercent:-50}:
  effect==='decrepify'?{damageresist:-50,damagepercent:-50,velocitypercent:randomCast?behavior.params[7]:-50,attackrate:randomCast?behavior.params[7]:-50}:{};
 for(const a of bossUnits())if(a.hp>0&&dist(a,target)<=behavior.radiusSubtiles*area.navCell)
  a.act4Curse={name,effect,rank,stats,end:frame+Math.round(behavior.durationSeconds*25),eventPercent:behavior.calculations[0]||0};
}
function act4CurseStat(actor,stat){
 const curse=actor?.act4Curse;
 return curse&&curse.end>enemyAIFrame()?curse.stats[stat]||0:0;
}
function act4MissileStatus(b,target){
 if(b.nativeMissile==='fingermagespider'&&target===hero){
  const skill=ACT4_COMBAT_DATA.skills.FingerMageSpider,rank=b.act4SkillRank||1;
  const frame=enemyAIFrame();
  hero.act4ManaCurse={last:frame,end:frame+Number(skill.Param1)+(rank-1)*Number(skill.Param2),rate:Number(skill.Param3)*rank/256};
 }
 if(b.nativeDamage.chillFrames)target.act4ChilledUntil=enemyAIFrame()+b.nativeDamage.chillFrames;
 if(target===hero&&b.nativeDamage.manaDrain)hero.mp=Math.max(0,hero.mp-b.nativeDamage.manaDrain);
}
function act4Launch(e,target,missile,rank,skill=null,extra={}){
 const r=ORIGINAL_POPULATION_MISSILES[missile];
 const damage=skill?.EType?act4Damage(skill,rank,true):act4Damage(r,rank);
 if(r.SrcDamage)damage.physical+=enemyAttackDamage(e)*Number(r.SrcDamage)/128;
 const options={enemy:true,owner:e,enemyTarget:target,nativeMissile:missile,nativeMode:'A1',
  act4SkillRank:rank,nativeDamage:act4AttackElements(e,damage,r),born:clock,...populationMissileMotion(r),...extra};
 shoot(e,target,0,'physical',options);
 if(e.monsterMods?.includes(29)&&r.NoMultiShot!=='1'){
  const dx=Math.sign(e.x-target.x)*area.navCell,dy=Math.sign(e.y-target.y)*area.navCell;
  for(const sign of [-1,1])shoot(e,{x:target.x+dy*sign,y:target.y-dx*sign},0,'physical',options);
 }
}
function act4Cast(e,target,slot,resolve){
 const row=enemyAIRow(e),name=row['Skill'+slot],skill=ACT4_COMBAT_DATA.skills[name];
 const rank=Number(row['Sk'+slot+'lvl'])+ACT4_COMBAT_DATA.difficulties[act5Difficulty()].rules.MonsterSkillBonus;
 e.lastMonsterSkill=Number(skill.Id);
 const cue=ACT4_COMBAT_DATA.skillSounds[name];
 if(cue)playGameSound(cue);
 let resolved=false;
 startEnemyAction(e,target,row['Sk'+slot+'mode'],'cast',()=>{
  if(!resolved){resolved=true;resolve(skill,rank);}
 });
}
function act4Nova(e,skill,rank){
 // SrvDo022 Nova enumerates the 64 directions around the caster.
 for(const [dx,dy] of ORIGINAL_POISON_NOVA_OFFSETS)
  act4Launch(e,{x:e.x+dx,y:e.y+dy},skill.srvmissilea,rank,skill);
}
// PATH_GetDirectionVector uses a 128-entry tangent lookup at 12-bit precision.
const ACT4_PATH_VECTORS=Array.from({length:128},(_,i)=>{
 const length=Math.hypot(i,127);
 return [Math.trunc(4096*i/length),Math.trunc(4096*127/length)];
});
const ACT4_BOLT_DIRECTIONS=[[1,0],[1,1],[0,1],[-1,1],[-1,0],[-1,-1],[0,-1],[1,-1]];
function act4FirestormPath(dx,dy,worldTargetX,index,life){
 const rng=d2Rng(worldTargetX+index);
 if(rng.bounded(100)<20)return null;
 const ax=Math.abs(dx),ay=Math.abs(dy);
 const main=ax>=2*ay?(dx>0?0:4):ay>=2*ax?(dy>0?2:6):dx>0?(dy>0?1:7):(dy>0?3:5);
 const steps=[];
 for(let i=0;i<Math.floor(life/2);i++){
  const index=rng.bounded(32),turn=index===31?1:index%3-1;
  steps.push(ACT4_BOLT_DIRECTIONS[(main+turn+8)%8]);
 }
 return steps;
}
function act4AimWallMaker(m,dx,dy){
 const major=Math.max(Math.abs(dx),Math.abs(dy));
 if(!major){m.vx=m.vy=0;return;}
 const [small,large]=ACT4_PATH_VECTORS[Math.trunc(127*Math.min(Math.abs(dx),Math.abs(dy))/major)];
 const dominantX=Math.abs(dx)>Math.abs(dy);
 m.vx=Math.floor(Math.sign(dx)*(dominantX?large:small)*m.velocity/256);
 m.vy=Math.floor(Math.sign(dy)*(dominantX?small:large)*m.velocity/256);
}
function act4WallMaker(e,target,skill,rank){
 const a=area,cell=a.navCell,prime=skill.skill==='PrimeFirewall',row=ACT4_COMBAT_DATA.missiles[skill.srvmissilea];
 const tx=Math.floor(target.x/cell),ty=Math.floor(target.y/cell),sx=Math.floor(e.x/cell),sy=Math.floor(e.y/cell);
 if((tx===sx&&ty===sy)||Math.max(Math.abs(tx-sx),Math.abs(ty-sy))>=100)return;
 const worldX=tx-Math.floor((a.regionOffset?.x||0)/cell)+a.scene.worldOrigin.x*5;
 const cx=prime?tx:sx,cy=prime?ty:sy,frame=enemyAIFrame(),key=row.SubMissile1;
 const life=prime?Number(row.Range):Math.min(77,Number(row.Range));
 const slow=row.CanSlow==='1'&&e.slowMissiles>0?(e.slowMissileSpeed??originalSkillBehavior('Slow Missiles',1,{}).auraStats[0].value):100;
 const velocity=Math.floor(Math.floor(Number(row.Vel)*256*slow/100)*.75);
 const makers=a.act4WallMakers??=[];
 for(let i=0,count=prime?2:rank;i<count;i++){
  const steps=prime?null:act4FirestormPath(tx-sx,ty-sy,worldX,i,life);
  const m={owner:e,rank,key,row,steps,stepIndex:0,velocity,life,prime,born:frame,updated:frame,
   px:(cx+.5)*65536,py:(cy+.5)*65536,x:(cx+.5)*cell,y:(cy+.5)*cell};
  if(steps)act4NextFirestormSegment(m);
  else act4AimWallMaker(m,prime?(ty-sy)*(i?-1:1):tx-sx,prime?(sx-tx)*(i?-1:1):ty-sy);
  makers.push(m);
 }
 if(prime)act4PlaceFlame(a,makers[makers.length-1],frame);
}
function act4NextFirestormSegment(m){
 const step=m.steps[m.stepIndex++];
 if(!step){m.finished=true;return;}
 m.endX=m.px+step[0]*2*65536;m.endY=m.py+step[1]*2*65536;
 act4AimWallMaker(m,step[0],step[1]);
}
function act4PlaceFlame(a,m,frame){
 const row=ACT4_COMBAT_DATA.missiles[m.key],shift=2**Number(row.HitShift||0);
 const physical=bossRawRange(row,'MinDamage','MaxDamage','MinLevDam','MaxLevDam',m.rank);
 const fire=bossRawRange(row,'EMin','Emax','MinELev','MaxELev',m.rank);
 const cx=Math.floor(m.px/65536),cy=Math.floor(m.py/65536);
 (a.act4Flames??=[]).push({x:(cx+.5)*a.navCell,y:(cy+.5)*a.navCell,cx,cy,owner:m.owner,key:m.key,
  damage:{physical:physical.map(n=>n*shift),fire:fire.map(n=>n*shift)},size:Number(row.Size),rate:Number(row.DamageRate),
  born:frame,updated:frame,expires:frame+Number(row.Range)+Number(row.LevRange||0)*m.rank});
}
function act4StepWallMaker(a,m,frame){
 // SrvDo12 first emits at the integer coordinate reached by the previous movement frame.
 if(m.moved)act4PlaceFlame(a,m,frame);
 const oldX=Math.floor(m.px/65536),oldY=Math.floor(m.py/65536);
 const reached=m.steps&&Math.max(Math.abs(m.endX-m.px),Math.abs(m.endY-m.py))<=Math.max(Math.abs(m.vx),Math.abs(m.vy));
 const px=reached?m.endX:m.px+m.vx,py=reached?m.endY:m.py+m.vy;
 const next={x:px/65536*a.navCell,y:py/65536*a.navCell};
 if(!enemyMissileLineClear(m,next)){m.finished=true;return;}
 Object.assign(m,{px,py,...next,updated:frame,moved:oldX!==Math.floor(px/65536)||oldY!==Math.floor(py/65536)});
 if(reached)act4NextFirestormSegment(m);
}
function act4FlameHits(fire,target,cell){
 const dx=Math.abs(fire.cx-Math.floor(target.x/cell)),dy=Math.abs(fire.cy-Math.floor(target.y/cell));
 const size=Math.max(1,Math.min(3,nativeActorSize(target)));
 if(fire.size===1)return size===1?dx+dy===0:size===2?dx+dy<=1:dx<=1&&dy<=1;
 // D2Common_10407 tests a size-two missile against a one-, two-, or three-subtile actor.
 return size===1?dx+dy<=1:size===2?dx+dy<=2:dx<=2&&dy<=2&&dx+dy<=3;
}
function act4UseDiabloSkill(e,target,slot){
 if(slot===5){
  const row=enemyAIRow(e),skill=ACT4_COMBAT_DATA.skills[row.Skill5];
  e.lastMonsterSkill=Number(skill.Id);
  e.act4Charge={target,skill,rank:Number(row.Sk5lvl)+ACT4_COMBAT_DATA.difficulties[act5Difficulty()].rules.MonsterSkillBonus,last:{x:e.x,y:e.y}};
  enemySetMove(e,target,{run:true,multiplier:Number(skill.calc1)/Number(row.Velocity||10)});
  return;
 }
 act4Cast(e,target,slot,(skill,rank)=>{
  if(slot===1){act4BeginBreath(e,target,skill,rank);}
  else if(slot===2){
   if(dist(e,target)>enemyMeleeReach(e,target)+area.navCell)return;
   originalAllyHurt(target,act4Damage(skill,rank,true).magic,'magic');
   target.act4ChilledUntil=enemyAIFrame()+Number(skill.ELen)+(rank-1)*Number(skill.ELevLen1||0);
  }else if(slot===3)act4Nova(e,skill,rank);
  else if(slot===4||slot===6)act4WallMaker(e,target,skill,rank);
  else if(slot===7){
   const positions=[[1,1],[1,-1],[-1,-1],[-1,1]].map(([x,y])=>({x:target.x+x*area.navCell,y:target.y+y*area.navCell}));
   if(!positions.every(p=>areaWalkable(area,p.x,p.y))||area.enemies.some(m=>m.act4PrisonTarget===target&&m.hp>0))return;
   positions.forEach((p,i)=>act4Spawn(area,'boneprison'+(i+1),p,{act4PrisonTarget:target,noReward:true}));
  }
 });
}
function act4BeginBreath(e,target,skill,rank){
 e.act4Breath={target,skill,rank,next:enemyAIFrame(),end:enemyAIFrame()+Number(skill.Param1)};
 (area.act4Breathers??=new Set()).add(e);
 e.aiThinkAt=e.act4Breath.end+1;
}
function act4TickBreath(e){
 const cast=e.act4Breath;
 if(!cast)return false;
 const frame=enemyAIFrame();
 while(cast.next<=Math.min(frame,cast.end)&&e.hp>0&&cast.target.hp>0){
  act4Launch(e,cast.target,cast.skill.srvmissilea,cast.rank,cast.skill);
  cast.next+=Math.max(1,Number(cast.skill.calc3)||1);
 }
 if(frame>=cast.end||e.hp<=0||cast.target.hp<=0){e.act4Breath=null;return false;}
 return true;
}
function emitEnchantedMissiles(e,missile){
 const cold=missile==='coldunique',row=EXPANSION_DIFFICULTY.enchantedMissiles[missile];
 ORIGINAL_POPULATION_MISSILES[missile]=row;
 const level=Math.max(1,Math.floor(e.level/2));
 const directions=cold?ORIGINAL_POISON_NOVA_OFFSETS:[[0,-1],[1,0],[0,1],[-1,0]];
 for(const [dx,dy] of directions)for(let variant=0;variant<(cold?1:2);variant++){
  const damage=act4Damage(row,level);
  if(cold)damage.chillFrames=Number(row.ELen||0)+(level-1)*Number(row.ELevLen1||0);
  shoot(e,{x:e.x+dx,y:e.y+dy},0,cold?'cold':'lightning',{
   enemy:true,owner:e,born:clock,nativeMissile:missile,nativeDamage:damage,
   skillName:cold?'Frost Nova':'Charged Bolt',charged:!cold,zigRemaining:variant*area.navCell,
   ...populationMissileMotion(row)
  });
 }
}
function tickAct4Combat(a){
 const frame=enemyAIFrame();
 const curse=hero.act4ManaCurse;
 if(curse){
  hero.mp=Math.max(0,hero.mp-Math.max(0,Math.min(frame,curse.end)-curse.last)*curse.rate);
  curse.last=frame;if(frame>=curse.end)delete hero.act4ManaCurse;
 }
 for(const owner of act4AuraSources()){
  if(owner.hp<=0||owner.converted)continue;
  const aura=owner.act4Aura,record=aura.behavior.elementalDamage;
  if(frame<aura.next||!record)continue;
  aura.next=frame+50;
  for(const target of bossUnits())if(dist(owner,target)<=aura.behavior.radiusSubtiles*a.navCell)
   originalAllyHurt(target,rollRange(record),record.element,{ranged:true,periodic:true});
 }
 if(a.enchantedEvents?.length){
  const pending=[];
  for(const event of a.enchantedEvents){
   if(frame<event.at){pending.push(event);continue;}
   if(event.missile==='lightunique'){
    if(event.owner.hp<=0||frame-(event.owner.lastEnchantedBolt??-10)<10)continue;
    event.owner.lastEnchantedBolt=frame;
   }
   emitEnchantedMissiles(event.owner,event.missile);
  }
  a.enchantedEvents=pending;
 }
 for(const blast of a.act4DeathBlasts||[])if(!blast.used&&frame>=blast.at){
  blast.used=true;
  const e=blast.owner,diff=act5Difficulty(),cfg=ACT4_COMBAT_DATA.difficulties[diff];
  const max=Math.floor(e.combatProfile.hpMax*cfg.rules.MonsterCEDamagePercent/100),min=Math.floor(max*.6);
  const damage=populationInt(Math.random,min,Math.max(min,max-1))*.25;
  for(const t of bossUnits())if(dist(t,e)<(diff+4)*a.navCell){
   originalAllyHurt(t,damage,'physical',{ranged:true});originalAllyHurt(t,damage,'fire',{ranged:true});
  }
 }
 if(a.act4DeathBlasts?.length)a.act4DeathBlasts=a.act4DeathBlasts.filter(f=>frame<f.at+20);
 for(const e of a.act4Breathers||[]){
  if(!act4TickBreath(e))a.act4Breathers.delete(e);
 }
 for(const m of a.act4WallMakers||[]){
  const limit=Math.min(frame,m.born+m.life);
  for(let f=m.updated+1;f<=limit&&!m.finished;f++)act4StepWallMaker(a,m,f);
 }
 if(a.act4WallMakers?.length)a.act4WallMakers=a.act4WallMakers.filter(m=>!m.finished&&frame<m.born+m.life);
 if(!a.act4Flames?.length)return;
 const targets=bossUnits();
 for(const fire of a.act4Flames){
  const until=Math.min(fire.expires-1,frame);
  if(until<=fire.updated)continue;
  const target=targets.find(t=>t.hp>0&&act4FlameHits(fire,t,a.navCell));
  if(target)for(let f=fire.updated+1;f<=until&&target.hp>0;f++){
   for(const [type,[min,max]] of Object.entries(fire.damage))if(max>0){
    const fixed=min+Math.floor(Math.random()*Math.max(1,max-min));
    originalAllyHurt(target,fixed/256,type,{ranged:true,periodic:true,damageRate:fire.rate});
    if(area!==a)return;
   }
  }
  fire.updated=until;
 }
 a.act4Flames=a.act4Flames.filter(f=>frame<f.expires);
}
function decideAct4Diablo(e,target,melee,range){
 if(e.act4Charge){
  const charge=e.act4Charge;
  if(melee){
   e.act4Charge=null;
   startEnemyAction(e,target,enemyAIRow(e).Sk5mode,'melee',()=>{
    if(target.hp>0&&dist(e,target)<=enemyMeleeReach(e,target)+area.navCell)
     originalAllyHurt(target,act4Damage(charge.skill,charge.rank,true).physical,'physical',{ranged:false});
   });
   return;
  }
  if(target===charge.target&&dist(e,charge.last)>area.navCell/2&&enemyMissileLineClear(e,target)){
   charge.last={x:e.x,y:e.y};enemySetMove(e,target,{run:true,multiplier:Number(charge.skill.calc1)/Number(enemyAIRow(e).Velocity||10)});return;
  }
  e.act4Charge=null;
 }
 // Fn051 weights for a Normal game, adjusted for distance, missile collision and party size.
 const clear=enemyMissileLineClear(e,target);
 const weights=melee?[0,0,40,70,0,40,24,40,15,0,0,0,0,0,0,0]:
  clear?[0,0,0,0,0,25,25,0,15,20,10,0,20,0,0,0]:[0,0,0,0,5,0,25,0,25,40,0,0,25,0,0,0];
 const count=bossUnits().filter(t=>dist(t,e)<64*area.navCell).length,home=e.act4Home??={x:e.x,y:e.y};
 if(melee){
  if(target.hp<target.maxhp*.2)weights[2]=50;
  if(target.act4ChilledUntil>enemyAIFrame()){weights[7]=0;weights[8]=0;}
  if(!clear){weights[5]=0;weights[6]=0;}
 }else{
  if(clear&&range>25){weights[10]=20;weights[5]=0;weights[8]-=5;}
  if(count<2){weights[9]=0;weights[6]=clear?weights[6]-10:0;if(!clear)weights[1]=25;}
  if(count>3&&clear)weights[6]+=5;
  if(dist(home,target)>85*area.navCell){weights[9]=10;weights[13]=clear?15:25;weights[12]=clear?10:15;weights[10]=0;}
  if(dist(home,target)>105*area.navCell){weights[9]=20;weights[14]=60;}
 }
 if(area.enemies.some(m=>m.act4PrisonTarget===target&&m.hp>0))weights[9]=0;
 if(portal?.area===area.id&&dist(home,portal)<85*area.navCell&&!area.enemies.some(m=>m.act4PrisonTarget===portal&&m.hp>0))weights[15]=melee?10:15;
 const action=populationWeighted(weights.map((_,index)=>index),Math.random,i=>weights[i]);
 if(action===1||action===12||action===14)enemySetMove(e,action===14?home:target);
 else if(action===2||action===3)startEnemyAction(e,target,action===2?'A1':'A2');
 else if(action===4)startEnemyAction(e,target,'S4','cast',()=>{});
 else if(action===15)act4UseDiabloSkill(e,portal,7);
 else {const slot=({5:1,6:3,7:2,8:4,9:7,10:5,13:6})[action];if(slot)act4UseDiabloSkill(e,target,slot);else enemyAIIdle(e,10);}
}
// These MonAi families occur in more than one act with the same skill dispatch.
const sharedCampaignFamilies=new Set(['SandMaggot','MaggotEgg','VileMother','SandLeaper','PinHead','VileDog','WillOWisp','FingerMage','Regurgitator','Megademon','OblivionKnight','AbyssKnight','DoomKnight']);
// Fn025: phase into movement after a missed attack decision; S1 readies the next attack.
function decideWillOWisp(e,target,melee,row){
 const roll=n=>enemyAIChance(campaignAIParam(row,n));
 const moving=e.wispState==='moving';
 if(moving){
  if(e.wispMoveTicks<=0 && (melee || roll(1))){
   e.wispState=melee?'melee':'cast';
   regionalMode(e,target,'S1');
   return;
  }
  e.wispMoveTicks--;
 }else{
  if(melee && (e.wispState==='melee'||roll(2))){
   e.wispState='idle';
   startEnemyAction(e,target,'A1');
   return;
  }
  if(!melee && enemyMissileLineClear(e,target) && (e.wispState==='cast'||roll(1))){
   e.wispState='idle';
   act4Cast(e,target,1,(skill,rank)=>act4Launch(e,target,row.MissC,rank,skill));
   return;
  }
  e.wispState='moving';
  e.wispMoveTicks=3;
 }
 if(roll(3))enemySetMove(e,target);else enemyWander(e,moving?6:4);
}
function decideAct4EnemyAI(e,target){
 const row=enemyAIRow(e),family=row.AI,cell=area.navCell,distance=dist(e,target);
 const range=distance/cell,melee=distance<=enemyMeleeReach(e,target)&&enemyMissileLineClear(e,target,1);
 const chance=n=>enemyAIChance(row['aip'+n]);
 if(e.act4Breath)return true;
 if(family==='Diablo'){decideAct4Diablo(e,target,melee,range);return true;}
 if(family==='Idle'){enemyAIIdle(e,25);return true;}
 if(family==='Izual'){
  if(e.act4Rest){enemyAIIdle(e,e.act4Rest);e.act4Rest=0;return true;}
  if((e.act4Swings||0)<=0&&(melee?!chance(1)&&chance(4):range<10&&chance(3))){
   act4Cast(e,target,1,(skill,rank)=>act4Nova(e,skill,rank));
   e.act4Rest=Number(row.aip5);e.act4Swings=Number(row.aip6);
  }else if(melee){e.act4Swings=Math.max(0,(e.act4Swings||0)-1);startEnemyAction(e,target);}
  else if(e.act4Swings>0||chance(2))enemySetMove(e,target);
  else if(range>10)enemyWander(e,6);else enemyAIIdle(e,Number(row.aidel));
  return true;
 }
 if(family==='Megademon'){
  if((melee||range<Number(row.Sk1lvl))&&enemyAIFrame()>(e.act4NextBreath||0)&&chance(melee?2:1)){
   e.act4NextBreath=enemyAIFrame()+Number(row.aip6);
   act4Cast(e,target,1,(skill,rank)=>act4BeginBreath(e,target,skill,rank));
  }else if(melee&&chance(3))startEnemyAction(e,target);
  else if(!melee&&chance(4))enemySetMove(e,target);
  else if(melee&&chance(5))enemyWander(e,3);else enemyAIIdle(e,melee?5:10);
  return true;
 }
 if(family==='FingerMage'){
  if(melee)startEnemyAction(e,target);
  else if(range<Number(row.aip5)&&chance(2)&&enemyMissileLineClear(e,target))
   act4Cast(e,target,1,(skill,rank)=>act4Launch(e,target,skill.srvmissilea,rank,skill,{act4Tracking:true}));
  else enemySetMove(e,target);
  return true;
 }
 if(family==='DoomKnight'){
  if(melee?chance(1):chance(3)){if(melee)startEnemyAction(e,target);else enemySetMove(e,target);}
  else enemyAIIdle(e,Number(row[melee?'aip2':'aip4']));
  return true;
 }
 if(family==='OblivionKnight'||family==='AbyssKnight'){
  if(family==='OblivionKnight'&&range<Number(row.aip1)){
   if(target.act4Curse?.name!=='Decrepify'||target.act4Curse.end<=enemyAIFrame()){
    e.act4NextCurse=enemyAIFrame()+Number(row.aip3);
    act4Cast(e,target,4,(skill,rank)=>act4CastCurse(target,skill.skill,rank));
   }else{const d=spellDirection(target,e);enemySetMove(e,{x:e.x+10*cell*d.x,y:e.y+10*cell*d.y},{stop:cell});}
  }else if(family==='AbyssKnight'&&melee){startEnemyAction(e,target);}
  else if(range<Number(row[family==='AbyssKnight'?'aip5':'aip2'])&&enemyMissileLineClear(e,target)){
   if(family==='OblivionKnight'&&enemyAIFrame()>(e.act4NextCurse||0)&&chance(4)){
    e.act4NextCurse=enemyAIFrame()+Number(row.aip3);
    act4Cast(e,target,6,(_,rank)=>act4CastCurse(target,ACT4_KNIGHT_CURSES[populationInt(Math.random,0,4)],rank,true));
   }else if(family==='AbyssKnight'||chance(5)){
    const slot=family==='OblivionKnight'&&chance(6)?3:1;
    act4Cast(e,target,slot,(skill,rank)=>act4Launch(e,target,skill.srvmissilea,rank,skill,{act4Tracking:slot===3}));
   }else enemyAIIdle(e,10);
  }else enemySetMove(e,target,{stop:4*cell,needsFiringLane:true});
  return true;
 }
 if(family==='VileMother'){
  const child=row.spawn;
  if((e.act4Brood||0)<Number(row.aip1)&&!e.converted&&chance(3)&&
    area.enemies.filter(m=>m.baseId===child&&m.hp>0&&dist(e,m)<25*cell).length<Number(row.aip2)){
   const d=spellDirection(e,target),p={x:e.x+3*cell*d.x,y:e.y+3*cell*d.y};
   if(areaWalkable(area,p.x,p.y)){
    act4Cast(e,target,1,()=>{act4Spawn(area,child,p,{packOwner:e.id});e.act4Brood=(e.act4Brood||0)+1;});
    return true;
   }
  }
  if(melee&&chance(4))startEnemyAction(e,target);
  else if(!melee&&chance(5))enemySetMove(e,target);
  else enemyAIIdle(e,Number(row.aip7));return true;
 }
 if(family==='Regurgitator'){
  const corpse=area.enemies.find(c=>originalCorpseAvailable(c)&&dist(c,e)<Number(row.aip6)*cell);
  if(corpse&&chance(melee?5:4)){
   if(dist(e,corpse)>2*cell)enemySetMove(e,{x:corpse.x,y:corpse.y},{stop:cell});
   else act4Cast(e,corpse,1,(skill)=>{if(originalCorpseAvailable(corpse)){corpse.used=true;corpse.hidden=true;e.hp=Math.min(e.maxhp,e.hp+corpse.maxhp*Number(skill.calc1)/100);e.act4Fed=true;}});
  }else if(e.act4Fed&&melee){const dir=spellDirection(target,e);enemySetMove(e,{x:e.x+8*cell*dir.x,y:e.y+8*cell*dir.y},{run:true});
  }else if(e.act4Fed&&enemyMissileLineClear(e,target)){
   e.act4Fed=false;populationMissileAttack(e,target,'A2',row.MissA2);
  }else if(melee&&chance(1))startEnemyAction(e,target);else if(!melee&&chance(3))enemySetMove(e,target);else enemyAIIdle(e,8);
  return true;
 }
 if(family==='SandMaggot'){
  if(melee&&chance(4))startEnemyAction(e,target);
  else if(range<15&&chance(2)&&enemyMissileLineClear(e,target))populationMissileAttack(e,target,'A2',row.MissA2);
  else if((e.act4Eggs||0)<Number(row.aip3)&&chance(1)){
   act4Cast(e,target,3,()=>{act4Spawn(area,row.spawn,{x:e.x+2*cell,y:e.y},{packOwner:e.id});e.act4Eggs=(e.act4Eggs||0)+1;});
  }else if(enemyAIChance(20))enemyWander(e,6);else enemyAIIdle(e,12);
  return true;
 }
 if(family==='MaggotEgg'){
  if(chance(2)){
   act4Cast(e,target,1,(skill,rank)=>{
    const count=rank<5?rank:Math.min(12,5+Math.floor((rank-5)/3));
    for(let i=0;i<count;i++)act4Spawn(area,row.spawn,{x:e.x+Math.cos(i*2*Math.PI/count)*2*cell,y:e.y+Math.sin(i*2*Math.PI/count)*2*cell},{packOwner:e.id,noReward:true});
    e.hp=0;e.deathAt=clock;e.used=true;
   });
  }else enemyAIIdle(e,Number(row.aip1));
  return true;
 }
 if(family==='PinHead'){
  if(melee&&(!e.act4Swung||chance(1))){
   e.act4Swung=true;
   if(chance(5))act4Cast(e,target,1,(skill,rank)=>{
    if(dist(e,target)<=enemyMeleeReach(e,target)+cell){
     originalAllyHurt(target,enemyAttackDamage(e)*(1+(Number(skill.Param3)+(rank-1)*Number(skill.Param4))/100),'physical',{ranged:false});
     const dir=spellDirection(e,target);moveTo(target,target.x+dir.x*cell,target.y+dir.y*cell);
    }
   });else startEnemyAction(e,target);
  }else if(!melee&&chance(3)){e.act4Swung=false;enemySetMove(e,target);}
  else enemyAIIdle(e,Number(row[melee?'aip2':'aip4']));
  return true;
 }
 if(family==='VileDog'){
  if(melee&&chance(1))startEnemyAction(e,target);
  else if(!melee&&chance(3))enemySetMove(e,target);else enemyAIIdle(e,melee?Number(row.aip2):10);
  return true;
 }
 if(family==='SandLeaper'){
  if(range<5&&chance(1))act4Cast(e,target,1,()=>{
   const dir=spellDirection(e,target),p={x:target.x+2*cell*dir.x,y:target.y+2*cell*dir.y};
   if(actorAreaWalkable(area,p.x,p.y,e)){e.x=p.x;e.y=p.y;}
  });else if(melee&&chance(2))startEnemyAction(e,target,'A2');
  else if(range>10||chance(3))enemySetMove(e,target);else if(chance(4))enemyWander(e,4);else enemyAIIdle(e,10);
  return true;
 }
 if(family==='TrappedSoul'){
  if(range>=5){e.act4Awake=false;enemyAIIdle(e,25);}
  else if(!e.act4Awake){e.act4Awake=true;startEnemyAction(e,target,'S2','cast',()=>{});}
  else if(melee&&(e.x-target.x)*(e.y-target.y)<=0){startEnemyAction(e,target,e.x>=target.x?'A1':'A2');e.aiThinkAt=enemyAIFrame()+35;}
  else startEnemyAction(e,target,'S1','cast',()=>{});
  return true;
 }
 if(family==='WillOWisp'){
  decideWillOWisp(e,target,melee,row);return true;
 }
 return false;
}
function drawAct4Flames(ctx){
 for(const blast of area.act4DeathBlasts||[])if(blast.used){const p=project(blast.owner.x,blast.owner.y);drawBossSprite(ctx,'monstercorpseexplode',p.x,p.y,(enemyAIFrame()-blast.at)/25);}
 for(const fire of area.act4Flames||[]){
  const p=project(fire.x,fire.y);
  drawBossSprite(ctx,fire.key,p.x,p.y,(enemyAIFrame()-fire.born)/25);
 }
 for(const maker of area.act4WallMakers||[]){
  const p=project(maker.x,maker.y);
  drawBossSprite(ctx,maker.row.Missile,p.x,p.y,(enemyAIFrame()-maker.born)/25);
 }
}
