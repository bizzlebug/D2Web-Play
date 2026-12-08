// Normal expansion monster records from the installed MonStats, SuperUniques and Levels tables.
Object.assign(D2_ACT1_POPULATIONS.levels, ACT5_ENEMY_DATA.levels);
Object.assign(D2_ACT1_POPULATIONS.monsters, ACT5_ENEMY_DATA.monsters);
Object.assign(D2_ACT1_POPULATIONS.superUniques, ACT5_ENEMY_DATA.superUniques);
Object.assign(D2_MONSTER_COMBAT.monsters, ACT5_ENEMY_DATA.combat);
Object.assign(GAME_SOUNDS, ACT5_ENEMY_DATA.throneAudio.sounds);

function act5Spawn(a, baseId, point, options = {}) {
  const record = ACT5_ENEMY_DATA.monsters[baseId];
  const spot = nativeNearestFloor(a, {x:point.x, y:point.y});
  if(act5Difficulty()&&options.superUniqueId&&!options.act5Ancient){
    const row=ACT5_ENEMY_DATA.superUniques[options.superUniqueId];
    if(row)options={...options,monsterMods:rollPopulationModifiers(baseId,'superunique',[row.Mod1,row.Mod2,row.Mod3].map(Number).filter(Boolean),options.rng||Math.random)};
  }
  const enemy = makeEnemy(options.name || record.name, spot, a.level, !!options.boss, {
    baseId, nativeCollisionSize:ORIGINAL_ACTOR_COLLISION_SIZES[baseId]||2, spawnArea:a.id, ...options
  });
  if(enemy.monsterMods?.includes(30))assignMonsterAura(enemy,options.superUniqueId,options.rng||Math.random);
  a.enemies.push(enemy);
  return enemy;
}

function populateAct5Enemies(a) {
  if (a.id === 'zone109' || a.act5Populated) return;
  const level = Number(a.id.slice(4));
  const cell = a.navCell;
  const roster = ACT5_ENEMY_DATA.levels[level].mon;
  const rng = mapRandom(a.id + ':presets');
  populateOriginalArea(a);
  for (const o of a.scene.objects) {
    if (o.type !== 1) continue;
    const place = act5MonsterPlace(o);
    const point = {x:o.x*cell, y:o.y*cell};
    if (place === 'baalthrone') {
      const throne = act5Spawn(a, place, point, {noReward:true, untargetable:true});
      a.act5Throne = {throne, wave:0, stage:'wait', nextFrame:0, complete:false};
      continue;
    }
    if (place === 'baalcrab') {act5Spawn(a, place, point, {boss:true}); continue;}
    if (level === 124 && place === 'place_champion') {
      const su = ACT5_ENEMY_DATA.superUniques['Nihlathak Boss'];
      act5Spawn(a,su.Class,point,{name:su.name,superUniqueId:'Nihlathak Boss',boss:true,kind:'superunique'});
      continue;
    }
    // Outdoor DS1 markers choose the resident variant of their monster family.
    const family = ({place_imp:'imp', place_impgroup:'imp', place_minion:'minion',
      place_miniongroup:'minion', place_bloodlord:'bloodlord'})[place];
    if (family) {
      const id = roster.find(key=>key === family+'1' || ACT5_ENEMY_DATA.monsters[key]?.BaseId===family+'1');
      if (!id) continue;
      const row = ACT5_ENEMY_DATA.monsters[id];
      const count = place.endsWith('group') ? populationInt(rng,row.MinGrp,row.MaxGrp) : 1;
      for(let i=0;i<count;i++) act5Spawn(a,id,{x:point.x+i%3*cell,y:point.y+Math.floor(i/3)*cell},{rng});
    } else if (['evilhut','catapult1','catapult2','prisondoor'].includes(place)) {
      act5Spawn(a,place,point,{rng,noReward:place==='prisondoor'});
    }
  }
  a.act5Populated = true;
}

function startAct5Ancients(a) {
  if(a.enemies.some(e=>e.act5Ancient && e.hp>0))return false;
  const statues = a.scene.objects.filter(o=>o.type===1 && /^ancientstatue[123]$/.test(ACT5_ENEMY_DATA.presets[o.id]));
  if(statues.length!==3)return false;
  for(const statue of statues) {
    const id=ACT5_ENEMY_DATA.presets[statue.id].replace('statue','barb');
    const key='Ancient Barbarian '+id.slice(-1);
    const difficulty=act5Difficulty(),mods=[];
    for(let i=0;i<difficulty;i++){
      const pool=ACT5_ENEMY_DATA.ancientModifiers[id].filter(([mod,weights])=>!mods.includes(mod) && weights[difficulty]>0);
      if(pool.length)mods.push(populationWeighted(pool,Math.random,entry=>entry[1][difficulty])[0]);
    }
    act5Spawn(a,id,{x:statue.x*a.navCell,y:statue.y*a.navCell},{boss:true,kind:'superunique',superUniqueId:key,monsterMods:mods,act5Ancient:true,noReward:true});
  }
  return true;
}
function resetAct5Ancients(a) {
  for(let i=a.enemies.length-1;i>=0;i--) if(a.enemies[i].act5Ancient)a.enemies.splice(i,1);
}

function tickAct5Throne(a) {
  const state=a.act5Throne;
  if(!state || state.complete || enemyAIFrame()<state.nextFrame)return;
  const {throne}=state, cell=a.navCell;
  // AITHINK_Fn134: activate when the room is simulated, count hostiles within 64 subtiles.
  if(dist(hero,throne)>64*cell)return;
  if(a.enemies.some(e=>e!==throne && e.hp>0 && !e.converted && dist(e,throne)<64*cell))return;
  if(state.stage==='wait'){
    const skill=ORIGINAL_NATIVE_SKILL_DATA.internal['Baal Corpse Explode'];
    const rank=Number(enemyAIRow(throne).Sk2lvl);
    throne.lastMonsterSkill=Number(skill.Id);
    startEnemyAction(throne,throne,skill.monanim,'cast',()=>{
      const radius=cell*(Number(skill.Param5)+(rank-1)*Number(skill.Param6||0));
      for(const corpse of a.enemies)if(dist(corpse,throne)<=radius&&originalCorpseAvailable(corpse)){
        corpse.used=true;corpse.hidden=true;
      }
    });
    const taunts=ACT5_ENEMY_DATA.throneAudio.taunts;
    playGameSound(taunts[populationInt(Math.random,0,taunts.length-1)]);
    state.stage='summon';
    state.nextFrame=enemyAIFrame()+250;
    return;
  }
  if(state.wave===5) {
    state.complete=true;
    openAct5ChamberPortal(a);
    a.enemies.splice(a.enemies.indexOf(throne),1);
    return;
  }
  const key='Baal Subject '+(++state.wave), su=ACT5_ENEMY_DATA.superUniques[key];
  const p={x:throne.x,y:throne.y+13*cell};
  const skill=ORIGINAL_NATIVE_SKILL_DATA.internal['Baal Monster Spawn'];
  throne.lastMonsterSkill=Number(skill.Id);
  startEnemyAction(throne,p,skill.monanim,'cast',()=>{});
  playGameSound(ACT5_ENEMY_DATA.throneAudio.summon);
  const boss=act5Spawn(a,su.Class,p,{boss:true,kind:'superunique',name:su.name,superUniqueId:key,
    act5Wave:state.wave,monsterMods:[su.Mod1,su.Mod2,su.Mod3].map(Number).filter(Boolean)});
  const count=populationInt(Math.random,su.MinGrp,su.MaxGrp);
  for(let i=0;i<count;i++){
    const angle=Math.PI*2*i/count;
    const minion=ACT5_ENEMY_DATA.monsters[su.Class].minion1 || su.Class;
    act5Spawn(a,minion,{x:p.x+3*cell*Math.cos(angle),y:p.y+3*cell*Math.sin(angle)},
      {kind:'minion',act5Wave:state.wave,packOwner:boss.id});
  }
  state.stage='wait';
  state.nextFrame=enemyAIFrame()+100;
}
function act5MonsterPlace(o) {
  return o.type===1 ? (o.resolvedId===undefined ? ACT5_ENEMY_DATA.presets[o.id] : ACT5_ENEMY_DATA.resolvedUnits[o.resolvedId]) : '';
}

function act5Cast(e,target,slot,resolve) {
  const row=enemyAIRow(e), name=row['Skill'+slot];
  const id=ACT5_ENEMY_DATA.skills[name];
  if(id===undefined)throw Error('Missing Act V monster skill '+e.baseId+' / '+name);
  e.lastMonsterSkill=id;
  startEnemyAction(e,target,row['Sk'+slot+'mode'],'cast',resolve);
}

function act5BaalShot(e,target,slot) {
  const row=enemyAIRow(e), name=row['Skill'+slot], skill=ACT5_ENEMY_DATA.baalSpells[name];
  const missile=skill.srvmissilea, record=ACT5_ENEMY_DATA.missiles[missile];
  const damage=bossRollRaw(skill,'EMin','EMax','EMinLev','EMaxLev',Number(row['Sk'+slot+'lvl']))*2**Number(skill.HitShift)/256;
  const elemental={mag:'magic',cold:'cold',fire:'fire'}[skill.EType];
  const launch=to=>shoot(e,to,damage,elemental,{enemy:true,owner:e,enemyTarget:target,nativeMissile:missile,
    nativeMode:'A1',nativeDamage:{[elemental]:damage},born:clock,...populationMissileMotion(record)});
  if(missile==='baal nova') {
    for(let i=0;i<64;i++){const angle=i*Math.PI/32;launch({x:e.x+Math.cos(angle),y:e.y+Math.sin(angle)});}
  } else launch(target);
}

function decideAct5Baal(e,target) {
  const cell=area.navCell, d=dist(e,target)/cell;
  const inMelee=dist(e,target)<=enemyMeleeReach(e,target);
  const clear=enemyMissileLineClear(e,target), clone=e.baseId==='baalclone';
  const home=e.bossHome??={x:e.x,y:e.y};
  const targets=bossUnits().filter(unit=>dist(unit,e)<64*cell);
  // AIBAAL_RollRandomAiParam and AIBAAL_RollRandomAiParamForNonCollidingUnit, Normal.
  const weights=inMelee?[0,75,0,0,0,0,0,0,20,30,150,10,10,45,40,0]:
    clear?[0,125,5,5,5,0,5,0,40,40,0,70,80,40,20,0]:[0,125,20,20,20,0,20,0,80,70,0,0,0,0,0,0];
  weights[1]+=100-e.hp*100/e.maxhp;
  if(inMelee) {
    if(target.hp*3<target.maxhp)weights[10]+=50;
    if(!clear){weights[11]=0;weights[12]=0;weights[13]=0;}
  } else if(clear){
    if(d>35){weights[6]=15;weights[13]=0;}
    if(d>25){weights[14]=30;weights[11]=0;}
    if(targets.length<2){weights[8]=0;weights[11]=Math.max(0,weights[11]-10);}
    if(targets.length>3)weights[13]+=25;
    if(!clone && !area.enemies.some(m=>m.baalOwner===e && m.baseId==='baalclone' && m.hp>0))
      weights[15]=Math.max(0,10*(2-(e.baalCopies||0)));
    if(dist(target,home)>75*cell){weights[2]=0;weights[3]=25;weights[6]+=25;weights[14]+=35;}
    if(dist(target,home)>100*cell)weights[5]=60;
  }
  let roll=Math.random()*weights.reduce((sum,v)=>sum+v,0);
  const action=weights.findIndex(weight=>(roll-=weight)<0);
  if(action===1)enemyAIIdle(e,35);
  else if(action===2||action===4||action===6)enemyWander(e,action===4?16:12);
  else if(action===3||action===5)enemySetMove(e,action===5?home:target);
  else if(action===8){
    const slot=(target!==hero||target.maxhp>target.maxmp)?6:7;
    act5Cast(e,target,slot,()=>{const name=enemyAIRow(e)['Skill'+slot],rank=Number(enemyAIRow(e)['Sk'+slot+'lvl']);
      const params=ACT5_ENEMY_DATA.curses[name];target.act5Curse={name,rank,until:enemyAIFrame()+params[2]+(rank-1)*params[3]};});
  }else if(action===9){
    act5Cast(e,target,3,()=>{const count=2+Math.floor(Math.random()*3)+act5Difficulty();
      for(let i=0;i<count;i++){const pos={x:target.x+(Math.floor(Math.random()*18)-9)*cell,y:target.y+(Math.floor(Math.random()*18)-9)*cell};
      if(!areaWalkable(area,pos.x,pos.y))continue;
      const t=act5Spawn(area,'baaltentacle1',pos,{baalOwner:e,noReward:true,enemySpawnUntil:enemyAIFrame()+15});
      const range=Number(enemyAIRow(t).aip3);t.tentacleExpires=enemyAIFrame()+25*(range+Math.floor(Math.random()*range));}});
  }else if(action===10)startEnemyAction(e,target,'A2');
  else if(action>=11 && action<=13){
    const slot={11:1,12:2,13:4}[action];
    act5Cast(e,target,slot,()=>act5BaalShot(e,target,slot));
  }else if(action===14){
    act5Cast(e,target,5,()=>{const v=spellDirection(target,e);const point=nativeNearestFloor(area,{x:e.x+25*cell*v.x,y:e.y+25*cell*v.y},e);e.x=point.x;e.y=point.y;});
  }else if(action===15){
    const copy=act5Spawn(area,'baalclone',{x:e.x+cell*3,y:e.y+cell*3},{baalOwner:e,noReward:true});
    copy.hp=e.hp/3;copy.maxhp=e.maxhp/3;copy.combatProfile.damageRegen=0;
    e.baalCopies=(e.baalCopies||0)+1;enemyAIIdle(e,5);
  }
  return true;
}

function act5WhipMinion(target) {
  const skill=ACT5_ENEMY_DATA.overseerSkills['Overseer Whip'];
  const wasWhipped=target.bloodlustUntil>enemyAIFrame();
  const nextId=target.baseId.replace(/^minion/, 'suicideminion');
  if(!wasWhipped && !enemyAIChance(skill.Param1) && ACT5_ENEMY_DATA.monsters[nextId]) {
    const row=ACT5_ENEMY_DATA.monsters[nextId];
    Object.assign(target,makeEnemy(row.name,{x:target.x,y:target.y},target.level,false,
      {baseId:nextId,id:target.id,spawnArea:target.spawnArea,packOwner:target.packOwner}));
    target.bloodlustUntil=0;
    return;
  }
  target.bloodlustUntil=enemyAIFrame()+Number(skill.Param2);
}

function decideAct5Nihlathak(e,target) {
  const row=enemyAIRow(e),cell=area.navCell,distance=dist(e,target)/cell;
  const corpse=area.enemies.find(m=>m!==e && m.hp<=0 && !m.used && !m.shattered && dist(m,target)<Number(row.aip2)*cell);
  if(corpse && enemyAIChance(row.aip3)) {
    act5Cast(e,corpse,3,()=>{
      if(corpse.used)return;
      corpse.used=true;
      const skill=ACT5_ENEMY_DATA.overseerSkills.NihlathakCorpseExplosion;
      const amount=corpse.maxhp*populationInt(Math.random,Number(skill.Param1),Number(skill.Param2))/100;
      const fire=Number(skill.Param5)/100;
      for(const unit of bossUnits())if(dist(corpse,unit)<Math.min(30,16+Number(row.Sk3lvl))*cell){
        originalAllyHurt(unit,amount*(1-fire),'physical');originalAllyHurt(unit,amount*fire,'fire');
      }
    });
  } else if(distance<row.aip5 && enemyAIChance(row.aip1)) {
    act5Cast(e,target,1,()=>{const v=spellDirection(target,e);const p=nativeNearestFloor(area,{x:e.x+v.x*row.aip2*cell,y:e.y+v.y*row.aip2*cell},e);e.x=p.x;e.y=p.y;});
  } else if(distance<14 && enemyAIChance(60)){
    act5ElementalMissile(e,target,4);
  } else if(enemyAIChance(row.aip4)){
    const minion=area.enemies.find(m=>m.hp>0 && /^minion\d/.test(m.baseId) && dist(e,m)<25*cell);
    if(minion)act5Cast(e,minion,2,()=>act5WhipMinion(minion));
    else act5Cast(e,target,5,()=>act5Spawn(area,ACT5_ENEMY_DATA.levels[124].mon.find(id=>/^minion\d/.test(id))||'minion1',e,{noReward:true}));
  } else enemyWander(e,6);
  return true;
}

function act5ElementalMissile(e,target,slot) {
  const row=enemyAIRow(e),name=row['Skill'+slot],rank=Number(row['Sk'+slot+'lvl']);
  const skill=ACT23_COMBAT.skills[name]||ORIGINAL_NATIVE_SKILL_DATA.internal[name],key=skill.srvmissile||skill.srvmissilea;
  const missile=ORIGINAL_POPULATION_MISSILES[key],source=skill.EType?skill:missile;
  act5Cast(e,target,slot,()=>{
    if(!enemyMissileLineClear(e,target))return;
    const type={mag:'magic',cold:'cold',fire:'fire'}[source.EType];
    const amount=bossRollRaw(source,'EMin',skill.EType?'EMax':'Emax',skill.EType?'EMinLev':'MinELev',skill.EType?'EMaxLev':'MaxELev',rank)*2**Number(source.HitShift||0)/256;
    const parts={[type]:amount};
    if(missile.SrcDamage)parts.physical=enemyAttackDamage(e)*Number(missile.SrcDamage)/128;
    shoot(e,target,amount,type,{enemy:true,owner:e,enemyTarget:target,nativeMissile:key,
      nativeMode:'A1',nativeDamage:parts,born:clock,...populationMissileMotion(missile)});
  });
}

function act5Flee(e,target,subtiles) {
  const step=spellDirection(target,e),distance=subtiles*area.navCell;
  enemySetMove(e,{x:e.x+step.x*distance,y:e.y+step.y*distance},{stop:area.navCell});
}

function decideAct5Imp(e,target,row,distance,melee) {
  if(impMountDecision(e,target,row,distance))return;
  // Fn122 reads columns across the first four Imp records for every variant.
  const {imp1,imp3,imp4}=ORIGINAL_NATIVE_SKILL_DATA.monsters;
  if((melee&&100*e.hp/e.maxhp<Number(imp1.aip1))||enemyAIChance(imp1.aip3)){
    const angle=Math.random()*2*Math.PI,radius=area.navCell*Number(imp1.aip2);
    act5Cast(e,target,1,()=>{
      const p=nativeNearestFloor(area,{x:e.x+Math.cos(angle)*radius,y:e.y+Math.sin(angle)*radius},e);
      e.x=p.x;e.y=p.y;
    });return;
  }
  if((melee||distance<Number(imp3.aip1))&&enemyAIChance(imp3.aip2)){act5Flee(e,target,5);return;}
  const chance=distance<Number(imp3.aip3)?imp3.aip4:distance<Number(imp4.aip3)?imp4.aip4:0;
  if(chance&&enemyMissileLineClear(e,target)&&enemyAIChance(chance)){
    e.lastMonsterSkill=ACT5_ENEMY_DATA.skills[row.Skill4];
    populationMissileAttack(e,target,row.Sk4mode,row.MissA1);
  }else if(enemyAIChance(33))enemySetMove(e,target);
  else if(enemyAIChance(20))enemyWander(e,8);
  else enemyAIIdle(e,10);
}

function decideAct5Succubus(e,target,row,distance,melee) {
  const witch=row.AI==='SuccubusWitch',p=n=>Number(row['aip'+n]||0);
  if(!(target.act5Curse?.until>enemyAIFrame())&&distance<p(4)&&enemyAIChance(p(3))){
    const slot=(target!==hero||target.maxhp>target.maxmp)?3:4;
    act5Cast(e,target,slot,()=>{
      const name=row['Skill'+slot],rank=Number(row['Sk'+slot+'lvl']),duration=ACT5_ENEMY_DATA.curses[name];
      target.act5Curse={name,rank,until:enemyAIFrame()+duration[2]+(rank-1)*duration[3]};
    });return;
  }
  if(melee){
    if(witch&&enemyAIChance(p(3)))act5Flee(e,target,p(4));
    else if(enemyAIChance(p(1)))startEnemyAction(e,target,'A1');
    else enemyAIIdle(e,witch?p(6):p(5));
  }else if(p(8)>0&&(!witch||enemyAIChance(p(5)))&&enemyMissileLineClear(e,target)&&enemyAIChance(p(8)))act5ElementalMissile(e,target,5);
  else if(enemyAIChance(p(2)))enemySetMove(e,target);
  else enemyAIIdle(e,p(6));
}

function act5DeathMaul(e,target,row) {
  act5Cast(e,target,1,()=>{
    const skill=ORIGINAL_NATIVE_SKILL_DATA.internal[row.Skill1],missile=ACT5_ENEMY_DATA.missiles[skill.srvmissilea];
    const frames=Number(missile.Range),distance=Math.floor(dist(e,target)/area.navCell);
    const life=Math.trunc(distance>=10?frames*distance/12:frames/2+frames*Math.max(1,distance)/24);
    (area.deathMauls??=[]).push({x:target.x,y:target.y,source:e,from:{x:e.x,y:e.y},start:enemyAIFrame(),
      end:enemyAIFrame()+life,rank:Number(row.Sk1lvl),key:skill.srvmissilea,trail:skill.cltmissileb});
  });
}
function tickAct5DeathMauls(a) {
  if(!a.deathMauls?.length)return;
  const now=enemyAIFrame();
  for(const maul of a.deathMauls){
    const record=ACT5_ENEMY_DATA.missiles[maul.key],remaining=maul.end-now;
    if(remaining<=0||remaining>Number(record.Activate))continue;
    for(const target of bossUnits()){
      if(dist(target,maul)>a.navCell*Number(record.Size)||maul.last===target||!acceptMissileHit(target,Number(record.NextDelay)))continue;
      const damage=originalSkillBehavior('DeathMaul',maul.rank).physicalDamage;
      originalAllyHurt(target,rollRange(damage),'physical');
      maul.last=target;
    }
  }
  a.deathMauls=a.deathMauls.filter(m=>m.end>now);
}
function drawAct5DeathMauls(c) {
  for(const m of area.deathMauls||[]){
    const now=enemyAIFrame(),span=m.end-m.start,age=Math.max(0,now-m.start),ratio=Math.min(1,age/(span/2));
    const trace=project(m.from.x+(m.x-m.from.x)*ratio,m.from.y+(m.y-m.from.y)*ratio),p=project(m.x,m.y);
    if(ratio<1)drawBossSprite(c,m.trail,trace.x,trace.y,age/25);
    if(m.end-now<=Number(ACT5_ENEMY_DATA.missiles[m.key].Activate))drawBossSprite(c,m.key,p.x,p.y,(age/25)*96/256,m.x-m.from.x,m.y-m.from.y);
  }
}

function act5HostWorm(e) {
  const skills=ORIGINAL_NATIVE_SKILL_DATA,root=skills.internal.Impregnate.summon;
  const level=ACT5_ENEMY_DATA.levels[Number(area.id.slice(4))];
  const preset=level.mon.find(key=>skills.monsters[key]?.BaseId===root);
  let id=preset||root;
  if(!preset)while(skills.monsters[id]?.NextInClass){
    const next=skills.monsters[id].NextInClass;
    if(Number(skills.monsters[next].Level)>level.MonLvl1Ex+1)break;
    id=next;
  }
  return act5Spawn(area,id,e,{});
}

function decideAct5Family(e,target,row,distance,melee) {
  const frame=enemyAIFrame(),p=n=>Number(row['aip'+n]||0);
  switch(row.AI) {
  case 'Imp':
    decideAct5Imp(e,target,row,distance,melee);return true;
  case 'Succubus':
  case 'SuccubusWitch':
    decideAct5Succubus(e,target,row,distance,melee);return true;
  case 'DeathMauler':
    if(melee&&enemyAIChance(p(1)))startEnemyAction(e,target,'A1');
    else if(!melee&&distance<p(3)&&enemyAIChance(p(4)))act5DeathMaul(e,target,row);
    else if(!melee&&enemyAIChance(p(2)))enemySetMove(e,target);
    else enemyAIIdle(e,15);
    return true;
  case 'PutridDefiler': {
    if(melee){startEnemyAction(e,target,'A1');return true;}
    const host=area.enemies.find(m=>m!==e&&m.hp>0&&!m.pregnant&&!m.converted&&!m.untargetable
      &&!['putriddefiler1','painworm1'].includes(enemyAIRow(m).BaseId)&&dist(e,m)<=25*area.navCell);
    if(host&&dist(e,host)<=enemyMeleeReach(e,host))act5Cast(e,host,1,()=>{if(host.hp>0)host.pregnant=true;});
    else if(host)enemySetMove(e,host);
    else if(distance<p(1))act5Flee(e,target,p(2));
    else enemyAIIdle(e,25);
    return true;
  }
  case 'VileDog':
    if(!e.wormAwake){e.wormAwake=true;enemyAIIdle(e,5);}
    else if(melee&&enemyAIChance(p(1)))startEnemyAction(e,target,'A1');
    else if(!melee&&enemyAIChance(p(3)))enemySetMove(e,target);
    else enemyAIIdle(e,p(2));
    return true;
  case 'Catapult':
    if(!enemyAIChance(p(1))||!populationMissileAttack(e,target,'A1',row.MissA1))enemyAIIdle(e,15);
    return true;
  case 'Minion':
    if(melee&&enemyAIChance(p(1)))startEnemyAction(e,target,enemyAIChance(p(2))?'A2':'A1');
    else if(!melee&&enemyAIChance(p(3)))enemySetMove(e,target);
    else enemyAIIdle(e,melee?p(2):p(4));
    return true;
  case 'SuicideMinion':
    if(e.detonateAt===undefined && !melee && enemyAIChance(p(3))){enemySetMove(e,target);return true;}
    if(melee)e.detonateAt??=frame+p(5);
    if(frame>e.detonateAt) {e.hp=0;noteEnemyDamage(e,0,'physical',true);playEnemySound(e.name,'death',e.id);}
    else enemyAIIdle(e,p(2));
    return true;
  case 'FrozenHorror':
    if(distance<Number(row.Sk1lvl)&&enemyAIChance(p(3)))act5ElementalMissile(e,target,1);
    else if(melee&&enemyAIChance(p(1)))startEnemyAction(e,target,'A1');
    else if(!melee&&enemyAIChance(p(2)))enemySetMove(e,target);
    else enemyAIIdle(e,p(4));
    return true;
  case 'BaalMinion':
  case 'BloodLord':
    if(melee&&enemyAIChance(p(1))){
      if(enemyAIChance(p(3)))act5Cast(e,target,1,()=>{
        if(dist(e,target)>enemyMeleeReach(e,target))return;
        resolveEnemyMelee(e,target,'A2');
        if(row.AI==='BaalMinion'){
          const v=spellDirection(e,target);
          moveTo(target,target.x+v.x*3*area.navCell,target.y+v.y*3*area.navCell);
        }else{
          const frenzy=originalSkillBehavior(row.Skill1,Number(row.Sk1lvl));
          e.frenzyUntil=enemyAIFrame()+Math.round(25*frenzy.durationSeconds);
          e.frenzyRate=frenzy.auraStats.find(r=>r.stat==='attackrate')?.value||0;
        }
      });
      else startEnemyAction(e,target,'A1');
    }else if(!melee&&enemyAIChance(p(2)))enemySetMove(e,target);
    else enemyAIIdle(e,row.AI==='BaalMinion'&&melee?p(3):p(4));
    return true;
  case 'GenericSpawner': {
    const roster=area.population?.roster||[];
    if(e.hutClass===undefined){
      const sample=roster[populationInt(Math.random,0,roster.length-1)];
      const eligible=id=>ORIGINAL_NATIVE_SKILL_DATA.monsters[id]?.genericSpawn==='1';
      e.hutClass=eligible(sample)?sample:(roster.find(eligible)||'imp5');
      e.hutNext=frame+p(1);e.hutCount=0;
    }
    if(e.hutCount>=p(3)){e.noReward=true;e.hp=0;noteEnemyDamage(e,0,'physical',true);return true;}
    if(distance<=20&&frame>=e.hutNext){
      e.hutNext=frame+p(1);
      act5Cast(e,target,1,()=>{act5Spawn(area,e.hutClass,{x:e.x,y:e.y+area.navCell*2},{packOwner:e.id});e.hutCount++;});
    }else enemyAIIdle(e,20);
    return true;
  }
  default:return false;
  }
}

function decideAct5EnemyAI(e,target) {
  const id=e.baseId, frame=enemyAIFrame();
  if(id==='nihlathakboss')return decideAct5Nihlathak(e,target);
  if(id==='prisondoor'||id==='baalthrone'){enemyAIIdle(e,25);return true;}
  if(e.baalOwner && (e.baalOwner.hp<=0 || frame>=e.tentacleExpires)){e.hp=0;return true;}
  if(id==='baalcrab'||id==='baalclone')return decideAct5Baal(e,target);
  const row=enemyAIRow(e), param=n=>Number(row['aip'+n]||0);
  const cell=area.navCell, distance=dist(e,target)/cell, melee=dist(e,target)<=enemyMeleeReach(e,target);
  if(row.AI!=='Ancient' && id!=='baaltentacle1' && row.AI!=='Overseer')
    return area.act===5&&decideAct5Family(e,target,row,distance,melee);
  if(id==='baaltentacle1'){
    if(melee&&enemyAIChance(param(1)))startEnemyAction(e,target,'A1');else enemyAIIdle(e,param(2));
  }else if(row.AI==='Overseer'){
    const minion=area.enemies.find(m=>m.hp>0 && /^minion\d/.test(m.baseId) && dist(e,m)<=25*cell);
    if(minion && minion.hp<minion.maxhp/2 && enemyAIChance(param(2)))act5Cast(e,minion,2,()=>{minion.hp=minion.maxhp;});
    else if(minion && enemyAIChance(param(3)))act5Cast(e,minion,3,()=>act5WhipMinion(minion));
    else if(!melee)enemySetMove(e,target);
    else if(enemyAIChance(param(6)))startEnemyAction(e,target,enemyAIChance(param(7))?'A2':'A1');else enemyAIIdle(e,10);
  }else if(id==='ancientbarb2'){
    if(melee && enemyAIChance(param(4))) {const v=spellDirection(target,e);enemySetMove(e,{x:e.x+v.x*cell*param(5),y:e.y+v.y*cell*param(5)});}
    else if(!(e.shoutUntil>frame) && enemyAIChance(param(3)))act5Cast(e,e,1,()=>{
      const buff=originalSkillBehavior('Shout',Number(row.Sk1lvl));
      for(const m of area.enemies.filter(m=>m.act5Ancient)){m.shoutUntil=frame+25*buff.durationSeconds;m.shoutDefense=buff.auraStats.find(s=>s.stat==='skill_armor_percent')?.value||0;}
    });
    else if(distance<param(1) && enemyAIChance(param(2)))startEnemyAction(e,target,'A1','ranged',()=>shoot(e,target,enemyAttackDamage(e),'physical',{enemy:true,enemyTarget:target,nativeMissile:'ancient throwing axe',nativeDamage:{physical:enemyAttackDamage(e)},nativeMode:'A1',owner:e,born:clock,...populationMissileMotion(ORIGINAL_POPULATION_MISSILES['ancient throwing axe'])}));
    else if(distance>=param(1))enemySetMove(e,target,{stop:(param(1)-1)*cell});else enemyAIIdle(e,10);
  }else if(distance<param(1) && enemyAIChance(param(2))){
    act5Cast(e,target,1,()=>{const v=spellDirection(e,target),offset=id==='ancientbarb1'?param(4):0;
      const p=nativeNearestFloor(area,{x:target.x+v.x*cell*offset,y:target.y+v.y*cell*offset},e);
      if(enemyMissileLineClear(e,p,1)){
        if(id==='ancientbarb1' || dist(p,target)<=enemyMeleeReach(e,target))originalAllyHurt(target,enemyAttackDamage(e),'physical');
        e.x=p.x;e.y=p.y;
      }
    });
  }else if(!melee)enemySetMove(e,target);
  else if(enemyAIChance(param(3)))startEnemyAction(e,target,'A1');else enemyAIIdle(e,25);
  return true;
}
Object.assign(ORIGINAL_POPULATION_MISSILES, ACT5_ENEMY_DATA.missiles);

function act5CurseActive(unit,name) {
  return unit.act5Curse?.name===name && unit.act5Curse.until>enemyAIFrame();
}
function paySkillMana(cost) {
  if(!act5CurseActive(hero,'Blood Mana')){hero.mp-=cost;return true;}
  if(hero.hp<cost){hero.hp=1;delete hero.act5Curse;return false;}
  hero.hp-=cost;
  if(hero.hp<ACT5_ENEMY_DATA.curses['Blood Mana'][4])delete hero.act5Curse;
  return true;
}
function act5IceTrail(b,before) {
  // The maker emits its two sub-missiles perpendicular to its path on a subtile change.
  const cell=area.navCell;
  if(Math.floor(b.x/cell)===Math.floor(before.x/cell) && Math.floor(b.y/cell)===Math.floor(before.y/cell))return;
  for(const sign of [-1,1]){
    const record=ACT5_ENEMY_DATA.missiles['baal cold trail'];
    shoot(b,{x:b.x-sign*b.dy,y:b.y+sign*b.dx},b.damage,'cold',{enemy:true,owner:b.owner,enemyTarget:b.enemyTarget,
      nativeMissile:'baal cold trail',nativeMode:'A1',nativeDamage:b.nativeDamage,born:clock,...populationMissileMotion(record)});
  }
}

const ACT5_UNIQUE_NAMES=new Map(Object.entries(ACT5_ENEMY_DATA.superUniques).map(([id,row])=>[row.name,id]));
for (const [id, row] of Object.entries(ACT5_ENEMY_DATA.monsters)) {
  D2_MONSTER_COMBAT.names[row.name] ??= id;
  ENEMY_SOUND_IDS[row.name] ??= ORIGINAL_POPULATION_SOUNDS[id];
}
for (const row of Object.values(ACT5_ENEMY_DATA.superUniques)) {
  D2_EXPERIENCE.superUniqueClasses[row.name] ??= row.Class;
  ENEMY_SOUND_IDS[row.name] ??= ORIGINAL_POPULATION_SOUNDS[row.Class];
}

function callSiegeRider(mount,radius){
 let nearest=null,best=radius*area.navCell;
 for(const imp of area.enemies){
  if(imp.hp<=0||imp.mountId||imp.converted||enemyAIRow(imp).AI!=='Imp')continue;
  const distance=dist(mount,imp);
  if(distance>best)continue;
  const previous=imp.mountTarget&&area.enemies.find(a=>a.id===imp.mountTarget);
  if(previous&&previous.hp>0&&!previous.riderId&&dist(previous,imp)<distance)continue;
  nearest=imp;best=distance;
 }
 if(nearest)nearest.mountTarget=mount.id;
}
function syncMountedImp(imp){
 const mount=area.enemies.find(a=>a.id===imp.mountId);
 if(mount&&mount.hp>0&&!mount.converted){imp.x=mount.x;imp.y=mount.y;return mount;}
 releaseMountedImp(imp,mount);
}
function releaseMountedImp(imp,mount){
 if(mount&&mount.riderId===imp.id)mount.riderId=null;
 imp.mountId=null;imp.mountTarget=null;imp.untargetable=false;imp.mountedSkill=0;
 const radius=campaignAIParam(laterMonsterRows.get('imp1'),2)*area.navCell;
 const angle=Math.random()*2*Math.PI;
 const dest=nativeNearestFloor(area,{x:imp.x+Math.cos(angle)*radius,y:imp.y+Math.sin(angle)*radius},imp);
 imp.x=dest.x;imp.y=dest.y;imp.enemyMove=null;
}
function impMountDecision(imp,target,row,range){
 if(!imp.mountId&&!imp.mountTarget)return false;
 const settings=laterMonsterRows.get('imp2');
 if(imp.mountId){
  const mount=syncMountedImp(imp);
  if(!mount)return false;
  if(range>24||!imp.mountedSkill){act5Cast(imp,target,1,()=>releaseMountedImp(imp,mount));return true;}
  if(range<campaignAIParam(settings,2)&&enemyAIChance(campaignAIParam(settings,3))&&enemyMissileLineClear(imp,target)){
   act5ElementalMissile(imp,target,imp.mountedSkill);
  }else if(enemyAIChance(50))regionalMode(imp,target,'S1');else enemyAIIdle(imp,20);
  return true;
 }
 const mount=area.enemies.find(a=>a.id===imp.mountTarget);
 if(!mount||mount.hp<=0||mount.riderId||mount.converted){imp.mountTarget=null;return false;}
 if(dist(mount,imp)>campaignAIParam(settings,1)*area.navCell){enemySetMove(imp,mount);return true;}
 act5Cast(imp,mount,1,()=>{
  if(imp.hp<=0||mount.hp<=0||mount.riderId||mount.converted)return;
  imp.x=mount.x;imp.y=mount.y;imp.mountId=mount.id;mount.riderId=imp.id;imp.untargetable=true;
  const slots=[3,5].filter(n=>row['Skill'+n]);imp.mountedSkill=slots[Math.floor(Math.random()*slots.length)];
 });
 return true;
}
