// Normal LoD table rules, adapted to the browser's authored DS1 room graph.
// The native DRLG seed stream/room activation order is not reproduced here.
for(const [id,row]of Object.entries(D2_ACT1_POPULATIONS.monsters)){
 D2_MONSTER_COMBAT.names[row.name]??=id;
 const key='population:'+id;ORIGINAL_ENEMY_META[key]=ORIGINAL_POPULATION_ART[id];ORIGINAL_ENEMY_NAMES[row.name]??=key;
 ENEMY_SOUND_IDS[row.name]??=ORIGINAL_POPULATION_SOUNDS[id];
}
const populationUniqueNames={};
for(const [id,row]of Object.entries(D2_ACT1_POPULATIONS.superUniques)){
 populationUniqueNames[row.name]=id;D2_MONSTER_COMBAT.names[row.name]=row.Class;D2_EXPERIENCE.superUniqueClasses[row.name]=row.Class;
 const key='superunique:'+id;ORIGINAL_ENEMY_META[key]=ORIGINAL_POPULATION_UNIQUE_ART[id];ORIGINAL_ENEMY_NAMES[row.name]??=key;ENEMY_SOUND_IDS[row.name]??=ORIGINAL_POPULATION_SOUNDS[row.Class];
}
function populationEnemyArt(name,baseId){
 if(typeof ACT4_COMBAT_ART!=='undefined' && area?.act===4 && ACT4_COMBAT_ART[baseId]){
  return ACT4_UNIQUE_ART[ACT4_UNIQUE_NAMES.get(name)]||ACT4_COMBAT_ART[baseId];
 }
 if(typeof ACT5_ENEMY_DATA!=='undefined' && area?.act===5 && ACT5_ENEMY_DATA.monsters[baseId]){
  const uid=ACT5_UNIQUE_NAMES.get(name);
  return (uid && typeof ACT5_UNIQUE_ART!=='undefined' && ACT5_UNIQUE_ART[uid]) || ORIGINAL_POPULATION_ART[baseId];
 }
 if(/^fingermage[1-5]$/.test(baseId)&&typeof ACT4_COMBAT_ART!=='undefined')return ACT4_COMBAT_ART[baseId]||ACT4_COMBAT_ART.fingermage2;
 const later=ORIGINAL_ENEMY_META['a34-'+baseId];
 if(typeof area!=='undefined'&&area?.act>=3&&later?.idle)return later;
 const unique=populationUniqueNames[name],legacy=ORIGINAL_ENEMY_META[ORIGINAL_ENEMY_NAMES[name]];
 // Retain already verified quest-boss equipment and palettes.
 if(unique&&legacy&&!ORIGINAL_ENEMY_NAMES[name].startsWith('superunique:'))return {...legacy,death:ORIGINAL_ENEMY_DEATHS[name],corpse:ORIGINAL_ENEMY_CORPSES[name]};
 return (unique&&ORIGINAL_POPULATION_UNIQUE_ART[unique])||ORIGINAL_POPULATION_ART[baseId]||legacy;
}
function populationInt(rng,min,max){min=Number(min)||0;max=Math.max(min,Number(max)||0);return min+Math.floor(rng()*(max-min+1));}
function populationWeighted(list,rng,weight){const total=list.reduce((n,id)=>n+Math.max(0,Number(weight(id))||0),0);let roll=rng()*total;for(const id of list){roll-=Math.max(0,Number(weight(id))||0);if(roll<0)return id;}return list[0];}
function populationRoster(record,rng,monsters=D2_ACT1_POPULATIONS.monsters){
 const pool=[...record.mon],chosen=[],count=Math.min(13,record.NumMon,pool.length);
 for(let slot=0;slot<count;slot++){
  let index=populationInt(rng,0,pool.length-1);
  if(!slot&&record.rangedspawn)for(let i=0;i<20&&monsters[pool[index]]?.rangedtype!=='1';i++)index=populationInt(rng,0,pool.length-1);
  const [id]=pool.splice(index,1);
  if(monsters[id]?.isSpawn==='1')chosen.push(id);
 }
 return chosen;
}
function populationPreset(o){return o.type===1?(o.resolvedPlace||D2_ACT1_POPULATIONS.presets[o.id]||''):'';}
function populationFallenPreset(a,record,shaman){
 const levelId=originalAreaLevelID(a.id),family=record.mon.find(id=>/^fallen\d|^fallenshaman\d/.test(id)),tier=family?.match(/\d+$/)?.[0]||(a.id==='tristram'?'2':levelId>=29?'4':levelId>=21||a.id==='tamoe'||a.id==='pit1'||a.id==='pit2'?'3':['dark','marsh','passage1','passage2','hole1','hole2'].includes(a.id)?'2':'1');
 return (shaman?'fallenshaman':'fallen')+tier;
}
function populationRooms(a){
 if(a.scene.nativeLevel>=40&&a.scene.nativeLevel<=102&&a.scene.rooms?.length)
  return a.scene.rooms.map(r=>({x:r.x*5,y:r.y*5,w:r.width*5,h:r.height*5}));
 // Subdivide source geometry into small room boxes, not one bounding rectangle.
 // Native PopulateRoom uses floor(width/3)*floor(height/3) subtile attempts.
 const rooms=[];for(let y=0;y<a.rows;y+=8)for(let x=0;x<a.cols;x+=8)rooms.push({x:x*5,y:y*5,w:Math.min(8,a.cols-x)*5,h:Math.min(8,a.rows-y)*5});return rooms;
}
function rollPopulationModifiers(baseId,kind,fixed,rng){
 const difficulty=act5Difficulty();
 if(!difficulty||!['champion','unique','superunique'].includes(kind))return fixed;
 const data=EXPANSION_DIFFICULTY,champion=kind==='champion';
 const pool=data.pools[data.monsters[baseId]]||[];
 const result=champion?[]:[...(fixed||[])];
 const count=champion?1:difficulty+(kind==='unique'?1:0);
 for(let i=0;i<count;i++){
  const choices=pool.filter(id=>data.champions.includes(id)===champion&&!result.includes(id)&&data.weights[id][difficulty]>0);
  if(!choices.length)break;
  result.push(populationWeighted(choices,rng,id=>data.weights[id][difficulty]));
 }
 return result;
}
function populateOriginalArea(a){
 const chapter=a.act===2||a.act===3;
 const level=a.scene.nativeLevel??a.levelId??(chapter?act23LevelId(a.id):originalAreaLevelID(a.id));
 const record=chapter?ACT23_COMBAT.populationLevels[act5Difficulty()][level]:a.act===4?ACT4_COMBAT_DATA.difficulties[act5Difficulty()].levels[level]:D2_ACT1_POPULATIONS.levels[level];
 if(!record||a.type==='town')return;
 const monsters=chapter?ACT23_COMBAT.populationMonsters:D2_ACT1_POPULATIONS.monsters;
 const uniques=chapter?ACT23_COMBAT.populationUniques:D2_ACT1_POPULATIONS.superUniques;
 const rng=mapRandom(a.id+'original-populations'),roster=populationRoster(record,rng,monsters),cell=a.navCell,player=nativeNavigationRegion(a,hero),bins=new Map();let serial=0;
 a.population={roster:roster.slice(),density:record.MonDen,attempts:0,rolledPacks:0,placedPacks:0,elitePacks:0};
 const bucket=p=>Math.floor(p.x/64)+','+Math.floor(p.y/64),remember=e=>{const key=bucket(e);if(!bins.has(key))bins.set(key,[]);bins.get(key).push(e);};
 for(const e of a.enemies)remember(e);
 const available=(p,actor,avoidWarp=true)=>{
  if(!actorAreaWalkable(a,p.x,p.y,actor))return false;
  const index=Math.floor(p.y/cell)*a.navCols+Math.floor(p.x/cell),region=nativeNavigationRegion(a,actor);
  if(!player.membership[index]||!region.membership[index])return false;
  if(avoidWarp&&a.exits.some(w=>((w.x-p.x)/cell)**2+((w.y-p.y)/cell)**2<record.WarpDist))return false;
  const bx=Math.floor(p.x/64),by=Math.floor(p.y/64);for(let y=by-1;y<=by+1;y++)for(let x=bx-1;x<=bx+1;x++)for(const e of bins.get(x+','+y)||[])if(dist(e,p)<actorRadius(e)+actorRadius(actor)+2)return false;
  return true;
 };
 const spawn=(baseId,point,options={})=>{
  const row=monsters[baseId];if(!row)return null;
  const actor={baseId,nativeCollisionSize:ORIGINAL_ACTOR_COLLISION_SIZES[baseId]||2,name:options.name||row.name||D2S(row.nameKey),boss:!!options.boss};let p=null;
  for(let i=0;i<32;i++){const radius=i?Math.min(10,2+Math.floor(i/4))*cell:0,angle=rng()*Math.PI*2,q={x:point.x+Math.cos(angle)*radius,y:point.y+Math.sin(angle)*radius};if(available(q,actor,options.avoidWarp!==false)){p=q;break;}}
  if(!p)return null;
  const monsterMods=rollPopulationModifiers(baseId,options.kind,options.monsterMods,rng);
  const e=makeEnemy(actor.name,p,a.level,actor.boss,{...options,monsterMods,baseId,spawnArea:a.id,nativeCollisionSize:actor.nativeCollisionSize,rng,id:a.id+':monster:'+(serial++)});
  if(monsterMods?.includes(30))assignMonsterAura(e,options.superUniqueId,rng);
  a.enemies.push(e);remember(e);return e;
 };
 const followers=(leader,count,baseId,kind='normal')=>{for(let i=0;i<count;i++){const minion=spawn(baseId,leader,{kind,packOwner:leader.id,avoidWarp:!leader.superUniqueId});if(minion&&enemyAIRow(leader).AI==='FallenShaman')minion.shamanOwner=leader.id;}};
 const pack=(baseId,point,kind='normal',options={})=>{
  const row=monsters[baseId];if(!row)return null;
  const leader=spawn(baseId,point,{...options,kind});if(!leader)return null;
  if(kind==='champion'){for(let i=0,n=populationInt(rng,1,3);i<n;i++)spawn(baseId,leader,{kind:'champion',monsterMods:options.monsterMods||[16],packOwner:leader.id});}
  else if(kind==='unique'||kind==='superunique'){const su=uniques[options.superUniqueId];followers(leader,populationInt(rng,su?.MinGrp??3,su?.MaxGrp??6)+(Number(su?.MinGrp)&&Number(su?.MaxGrp)?act5Difficulty():0),row.minion1||baseId,'minion');}
  else{
   if(row.BaseId!=='fallen1'&&row.BaseId!=='scarab1')for(let i=1,n=populationInt(rng,row.MinGrp||1,row.MaxGrp||1);i<n;i++)spawn(baseId,leader,{packOwner:leader.id});
   if(row.minion1)for(let i=0,n=populationInt(rng,row.PartyMin,row.PartyMax);i<n;i++)followers(leader,1,i%2&&row.minion2?row.minion2:row.minion1);
  }return leader;
 };
 // Preserve quest bosses already resolved by the map loader, and attach table identity.
 const eliteSpecies=()=>chapter&&act5Difficulty()?populationWeighted(roster,rng,id=>monsters[id].Rarity):record.umon[populationInt(rng,0,record.umon.length-1)];
 const fixed=new Set();
 for(const e of [...a.enemies]){
  e.id=a.id+':monster:'+(serial++);
  const key=e.superUniqueId||e.name,su=uniques[key];
  if(su&&act5Difficulty()&&a.act!==4){
   e.baseId=su.Class;e.spawnArea=a.id;e.xpKind='superunique';
   e.monsterMods=rollPopulationModifiers(e.baseId,e.xpKind,[su.Mod1,su.Mod2,su.Mod3].map(Number).filter(Boolean),rng);
  }
  const profile=d2MonsterCombatProfile(e);
  if(profile){e.combatProfile=profile;e.hp=e.maxhp=d2RollMonsterLife(profile,rng);e.level=profile.level;e.defense=profile.defense;}
  if(su){
   e.superUniqueId=key;e.baseId=su.Class;e.xpKind='superunique';fixed.add(key);
   if(!e.act4Aura&&e.monsterMods?.includes(30))assignMonsterAura(e,key,rng);
   followers(e,populationInt(rng,su.MinGrp,su.MaxGrp)+(Number(su.MinGrp)&&Number(su.MaxGrp)?act5Difficulty():0),monsters[su.Class]?.minion1||su.Class,'minion');
  }
 }
 for(const o of a.act===4?(a.scene.nativeObjects||[]):a.scene.objects){const preset=a.act===4?(o.type===1?ACT4_COMBAT_DATA.resolvedUnits[o.resolvedId??o.id]:''):a.act===5?act5MonsterPlace(o):chapter&&a.scene.nativeLevel?(o.type===1?(ACT23_COMBAT.uniquePresets[o.id]||ACT23_COMBAT.placements[o.id]):null):populationPreset(o),su=uniques[preset],point={x:o.x*cell,y:o.y*cell};
  if(a.act===4 && su)continue; // Quest bosses require native preset placement even near the warp.
  if(su&&!fixed.has(preset)){
   const safe=nativeNearestFloor(a,point,{baseId:su.Class,name:su.name||D2S(su.Name)});const e=pack(su.Class,safe,'superunique',{boss:true,name:su.name||D2S(su.Name),superUniqueId:preset,monsterMods:[su.Mod1,su.Mod2,su.Mod3].map(Number).filter(Boolean),avoidWarp:false});if(e)fixed.add(preset);
  }else if(preset==='place_fallen'||preset==='place_fallenshaman'){
   const source=populationFallenPreset(a,record,preset==='place_fallenshaman');pack(source,point);
  }else if(a.id==='zone124' && preset==='place_champion'){continue;
  }else if(['place_unique_pack','place_champion'].includes(preset)&&record.umon.length){const source=eliteSpecies();pack(source,point,preset==='place_champion'?'champion':'unique',{monsterMods:preset==='place_champion'?[16]:[]});}
 }
 if(a.boss&&!a.enemies.some(e=>e.name===a.boss)){
  const su=uniques[a.boss],baseId=su?.Class||D2_MONSTER_COMBAT.names[a.boss],part=a.scene.parts?.find(p=>p.boss),point=nativeNearestFloor(a,part?{x:(part.x+12)*TILE,y:(part.y+12)*TILE}:{x:a.cols*TILE*.65,y:a.rows*TILE*.65},{baseId,name:a.boss});
  pack(baseId,point,su?'superunique':'normal',{boss:true,name:a.boss,superUniqueId:su?a.boss:undefined,monsterMods:su?[su.Mod1,su.Mod2,su.Mod3].map(Number).filter(Boolean):[],avoidWarp:false});
 }
 if(!record.MonDen||!roster.length)return;
 const rooms=populationRooms(a),density=Math.min(10000,record.MonDen);let eliteCount=chapter?a.enemies.filter(e=>e.superUniqueId||e.xpKind==='champion'||e.xpKind==='unique').length:0;
 for(let ri=0;ri<rooms.length;ri++){
  const room=rooms[ri],attempts=Math.floor(Math.floor(room.w/3)*room.h/3);
  for(let i=0;i<attempts;i++){
   a.population.attempts++;if(populationInt(rng,0,99999)>density)continue;a.population.rolledPacks++;
   let baseId=populationWeighted(roster,rng,id=>monsters[id].Rarity),row=monsters[baseId];if(row.placespawn==='1'&&row.spawn&&populationInt(rng,0,99)>20){baseId=row.spawn;row=monsters[baseId];}
   const point={x:(room.x+rng()*room.w)*cell,y:(room.y+rng()*room.h)*cell};
   const elite=eliteCount<record.MonUMin&&rng()*100<Math.floor(100*(ri+1)/rooms.length)||eliteCount<record.MonUMax&&populationInt(rng,0,99)<=5;
   let kind='normal',monsterMods=[];
   if(elite&&record.umon.length){baseId=eliteSpecies();kind=rng()*100<Number(D2_ACT1_POPULATIONS.modifiers[0].constants)?'champion':'unique';monsterMods=kind==='champion'?[16]:[];}
   if(!elite&&row.sparsePopulate&&populationInt(rng,0,99)>Number(row.sparsePopulate))continue;
   if(pack(baseId,point,kind,{monsterMods})){a.population.placedPacks++;if(kind!=='normal'){eliteCount++;a.population.elitePacks++;}}
  }
 }
}
