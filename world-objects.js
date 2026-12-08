const WORLD_OBJECT_LEVELS={"1":1,"2":1,"3":2,"4":4,"5":5,"6":6,"7":8,"8":1,"9":2,"10":4,"11":5,"12":7,"13":2,"14":4,"15":5,"16":7,"17":3,"18":3,"19":3,"20":1,"21":7,"22":7,"23":7,"24":7,"25":7,"26":8,"27":9,"28":9,"29":10,"30":10,"31":10,"32":10,"33":11,"34":11,"35":11,"36":12,"37":12,"38":6,"39":28,"40":1,"41":14,"42":15,"43":16,"44":17,"45":18,"46":16,"47":13,"48":13,"49":14,"50":1,"51":13,"52":13,"53":13,"54":13,"55":12,"56":12,"57":13,"58":14,"59":12,"60":13,"61":14,"62":17,"63":17,"64":17,"65":17,"66":17,"67":17,"68":17,"69":17,"70":17,"71":17,"72":17,"73":17};
const WORLD_SHRINES={"19":{"name": "Fire Shrine", "value": 50, "duration": 0, "recharge": 0, "minimum": 1, "group": 1},"20":{"name": "Monster Shrine", "value": 0, "duration": 0, "recharge": 0, "minimum": 3, "group": 1},"21":{"name": "Exploding Shrine", "value": 5, "duration": 0, "recharge": 0, "minimum": 1, "group": 1},"22":{"name": "Poison Shrine", "value": 5, "duration": 0, "recharge": 0, "minimum": 1, "group": 1},"1":{"name":"Refilling Shrine","value":100,"duration":0.0,"recharge":120,"minimum":1,"group":4},"2":{"name":"Health Shrine","value":200,"duration":0.0,"recharge":300,"minimum":1,"group":2},"3":{"name":"Mana Shrine","value":200,"duration":0.0,"recharge":300,"minimum":1,"group":3},"6":{"name":"Armor Shrine","value":100,"duration":96.0,"recharge":300,"minimum":5,"group":4},"7":{"name":"Combat Shrine","value":200,"duration":96.0,"recharge":300,"minimum":8,"group":4},"8":{"name":"Resist Fire Shrine","value":75,"duration":144.0,"recharge":300,"minimum":5,"group":4},"9":{"name":"Resist Cold Shrine","value":75,"duration":144.0,"recharge":300,"minimum":26,"group":4},"10":{"name":"Resist Lightning Shrine","value":75,"duration":144.0,"recharge":300,"minimum":32,"group":4},"11":{"name":"Resist Poison Shrine","value":75,"duration":144.0,"recharge":300,"minimum":21,"group":4},"12":{"name":"Skill Shrine","value":2,"duration":96.0,"recharge":300,"minimum":1,"group":4},"13":{"name":"Mana Recharge Shrine","value":400,"duration":96.0,"recharge":300,"minimum":1,"group":4},"14":{"name":"Stamina Shrine","value":200,"duration":192.0,"recharge":300,"minimum":1,"group":4},"15":{"name":"Experience Shrine","value":50,"duration":144.0,"recharge":0,"minimum":1,"group":4},"17":{"name":"Portal Shrine","value":0,"duration":0.0,"recharge":0,"minimum":3,"group":1},"18":{"name":"Gem Shrine","value":0,"duration":0.0,"recharge":0,"minimum":4,"group":1}};
const WORLD_OBJECT_RULES={"2":["1","3","0"],"5":["3","15","1"],"6":["3","15","1"],"77":["1","1","0"],"81":["1","3","0"],"83":["1","3","0"],"84":["1","1","0"],"85":["1","1","0"],"86":["1","3","0"],"87":["3","20","1"],"88":["3","20","1"],"93":["1","2","0"],"96":["1","1","0"],"97":["1","3","0"],"109":["1","1","0"],"116":["1","3","0"],"120":["1","1","0"],"123":["1","3","0"],"124":["1","3","0"],"133":["1","3","0"],"134":["1","3","0"],"135":["1","3","0"],"136":["1","3","0"],"139":["3","18","1"],"140":["3","18","1"],"141":["3","18","1"],"144":["3","18","1"],"146":["3","18","1"],"147":["3","18","1"],"148":["3","18","1"],"150":["1","3","0"],"151":["1","3","0"],"164":["1","2","0"],"165":["1","2","0"],"166":["1","2","0"],"167":["1","2","0"],"168":["1","2","0"],"170":["1","1","0"],"172":["1","1","0"],"173":["1","2","0"],"176":["3","18","1"],"177":["3","18","1"],"181":["3","18","1"],"183":["3","18","1"],"184":["1","3","0"],"190":["1","3","0"],"191":["1","3","0"],"197":["1","3","0"],"198":["3","18","1"],"199":["1","3","0"],"200":["1","3","0"],"201":["1","3","0"],"202":["1","2","0"],"206":["1","1","0"],"226":["1","3","0"],"231":["1","3","0"],"232":["1","3","0"],"236":["1","1","0"],"240":["3","18","1"],"241":["3","18","1"],"242":["3","18","1"],"243":["3","18","1"],"249":["1","2","0"],"260":["1","3","0"],"262":["1","3","0"],"263":["1","3","0"],"264":["1","1","0"],"265":["1","2","0"],"275":["1","1","0"],"276":["1","2","0"],"277":["1","3","0"],"278":["1","2","0"],"279":["1","3","0"],"280":["1","1","0"],"281":["1","2","0"],"282":["1","3","0"],"299":["1","3","0"],"300":["1","3","0"],"301":["1","1","0"],"302":["1","2","0"],"303":["1","3","0"],"319":["1","1","0"],"320":["1","2","0"],"325":["1","3","0"],"329":["3","18","1"],"330":["3","18","1"],"331":["3","18","1"],"332":["3","18","1"],"333":["3","18","1"],"334":["3","18","1"],"335":["3","18","1"],"336":["3","18","1"],"343":["1","2","0"],"344":["1","1","0"],"361":["1","3","0"],"387":["3","18","1"],"388":["3","18","1"],"389":["3","18","1"],"390":["3","18","1"],"391":["3","18","1"],"397":["57","18","1"],"413":["3","20","1"],"414":["1","3","0"],"415":["1","3","0"],"416":["3","20","0"],"418":["3","20","0"],"420":["3","20","1"],"421":["1","3","0"],"422":["1","2","0"],"423":["1","1","0"],"424":["3","20","0"],"425":["3","20","0"],"427":["1","3","0"],"428":["1","3","0"],"430":["3","20","1"],"431":["3","20","1"],"432":["3","20","1"],"433":["3","20","1"],"448":["3","20","0"],"455":["57","18","1"],"463":["3","18","0"],"464":["1","1","0"],"465":["1","2","0"],"472":["1","3","0"],"477":["3","18","0"],"479":["1","3","0"],"483":["1","2","0"],"484":["1","1","0"],"485":["3","18","0"],"486":["3","18","0"],"487":["3","18","0"],"488":["1","3","0"],"491":["1","2","0"],"492":["1","1","0"],"495":["1","3","0"],"497":["1","3","0"],"499":["1","3","0"],"500":["3","18","0"],"501":["3","20","1"],"502":["3","20","1"],"503":["1","3","0"],"504":["3","20","1"],"505":["3","20","1"],"509":["1","3","0"],"512":["1","3","0"],"516":["3","18","0"],"517":["3","18","0"],"520":["1","3","0"],"521":["1","1","0"],"522":["1","2","0"],"524":["3","18","0"],"525":["3","18","0"],"526":["3","18","0"],"529":["3","18","0"],"530":["3","18","0"],"531":["3","18","0"],"532":["3","18","0"],"533":["3","18","0"],"534":["3","18","0"],"540":["3","18","0"],"541":["3","18","0"],"544":["3","18","0"],"545":["3","18","0"],"556":["3","18","0"]};
const SHRINE_GEMS={"skc":"skf","skf":"sku","sku":"skl","skl":"skz","gcv":"gfv","gfv":"gsv","gsv":"gzv","gzv":"gpv","gcy":"gfy","gfy":"gsy","gsy":"gly","gly":"gpy","gcb":"gfb","gfb":"gsb","gsb":"glb","glb":"gpb","gcg":"gfg","gfg":"gsg","gsg":"glg","glg":"gpg","gcr":"gfr","gfr":"gsr","gsr":"glr","glr":"gpr","gcw":"gfw","gfw":"gsw","gsw":"glw","glw":"gpw"};
Object.assign(ORIGINAL_OBJECT_META,{worldShrine:{"idle":{"src":"assets/landmarks/world-shrine-idle.png","frames":21,"directions":1,"cell":256,"anchorX":33,"anchorY":122,"mode":"NU","cofRate":256},"open":{"src":"assets/landmarks/world-shrine-active.png","frames":21,"directions":1,"cell":256,"anchorX":33,"anchorY":122,"mode":"ON","cofRate":256}}});
Object.assign(ORIGINAL_OBJECT_META,{"shrine-SF":{"idle":{"src":"assets/landmarks/shrine-SF-idle.png","cell":134,"frames":21,"directions":1,"anchorX":31,"anchorY":120},"open":{"src":"assets/landmarks/shrine-SF-open.png","cell":134,"frames":21,"directions":1,"anchorX":31,"anchorY":120}},"shrine-AF":{"idle":{"src":"assets/landmarks/shrine-AF-idle.png","cell":121,"frames":10,"directions":1,"anchorX":32,"anchorY":97},"open":{"src":"assets/landmarks/shrine-AF-open.png","cell":121,"frames":21,"directions":1,"anchorX":32,"anchorY":97}},"shrine-HS":{"idle":{"src":"assets/landmarks/shrine-HS-idle.png","cell":135,"frames":17,"directions":1,"anchorX":4,"anchorY":121},"open":{"src":"assets/landmarks/shrine-HS-open.png","cell":135,"frames":21,"directions":1,"anchorX":4,"anchorY":121}},"shrine-SH":{"idle":{"src":"assets/landmarks/shrine-SH-idle.png","cell":121,"frames":17,"directions":1,"anchorX":33,"anchorY":95},"open":{"src":"assets/landmarks/shrine-SH-open.png","cell":121,"frames":17,"directions":1,"anchorX":33,"anchorY":95}},"shrine-HW":{"idle":{"src":"assets/landmarks/shrine-HW-idle.png","cell":110,"frames":17,"directions":1,"anchorX":34,"anchorY":88},"open":{"src":"assets/landmarks/shrine-HW-open.png","cell":110,"frames":17,"directions":1,"anchorX":34,"anchorY":88}},"shrine-MB":{"idle":{"src":"assets/landmarks/shrine-MB-idle.png","cell":112,"frames":1,"directions":1,"anchorX":34,"anchorY":89},"open":{"src":"assets/landmarks/shrine-MB-open.png","cell":112,"frames":1,"directions":1,"anchorX":34,"anchorY":89}},"shrine-MD":{"idle":{"src":"assets/landmarks/shrine-MD-idle.png","cell":125,"frames":1,"directions":1,"anchorX":34,"anchorY":98},"open":{"src":"assets/landmarks/shrine-MD-open.png","cell":125,"frames":1,"directions":1,"anchorX":34,"anchorY":98}},"shrine-icon-6":{"idle":{"src":"assets/landmarks/shrine-icon-6-idle.png","cell":62,"frames":17,"directions":1,"anchorX":32,"anchorY":163}},"shrine-icon-7":{"idle":{"src":"assets/landmarks/shrine-icon-7-idle.png","cell":60,"frames":17,"directions":1,"anchorX":28,"anchorY":164}},"shrine-icon-8":{"idle":{"src":"assets/landmarks/shrine-icon-8-idle.png","cell":100,"frames":17,"directions":1,"anchorX":34,"anchorY":227}},"shrine-icon-9":{"idle":{"src":"assets/landmarks/shrine-icon-9-idle.png","cell":91,"frames":17,"directions":1,"anchorX":20,"anchorY":172}},"shrine-icon-10":{"idle":{"src":"assets/landmarks/shrine-icon-10-idle.png","cell":46,"frames":17,"directions":1,"anchorX":16,"anchorY":167}},"shrine-icon-11":{"idle":{"src":"assets/landmarks/shrine-icon-11-idle.png","cell":85,"frames":17,"directions":1,"anchorX":25,"anchorY":177}},"shrine-icon-12":{"idle":{"src":"assets/landmarks/shrine-icon-12-idle.png","cell":57,"frames":17,"directions":1,"anchorX":31,"anchorY":165}},"shrine-icon-13":{"idle":{"src":"assets/landmarks/shrine-icon-13-idle.png","cell":52,"frames":17,"directions":1,"anchorX":17,"anchorY":167}},"shrine-icon-14":{"idle":{"src":"assets/landmarks/shrine-icon-14-idle.png","cell":63,"frames":17,"directions":1,"anchorX":28,"anchorY":162}},"shrine-icon-15":{"idle":{"src":"assets/landmarks/shrine-icon-15-idle.png","cell":62,"frames":17,"directions":1,"anchorX":28,"anchorY":164}}});
function populateWorldContainers(a){
 if(a.type==='town'||['camp','lut','tower','tristram'].includes(a.id))return;
 const region=nativeNavigationRegion(a,hero);
 if(!region?.floor.length)return;
 const random=mapRandom(a.id+' containers'),reserved=[...a.objects,...a.exits];
 function place(type,p,rules=null,presetId=null){
  const cell=Math.floor(p.y/a.navCell)*a.navCols+Math.floor(p.x/a.navCell);
  if(!region.membership[cell]||reserved.some(o=>Math.hypot(o.x-p.x,o.y-p.y)<TILE*.8))return false;
  const object={...p,type,level:WORLD_OBJECT_LEVELS[originalAreaLevelID(a.id)]||a.level||1,act:originalAreaLevelID(a.id)>=40?2:1,used:false};
  if(type==='worldShrine'){
   const param=Number(rules?.[1]??3),group=param===1?2:param===2?3:random()<.1?1:4;
   const eligible=Object.keys(WORLD_SHRINES).filter(id=>WORLD_SHRINES[id].group===group&&WORLD_SHRINES[id].minimum<=originalAreaLevelID(a.id));
   object.shrineId=Number(eligible[Math.floor(random()*eligible.length)]||1);
   object.shrinePreset=presetId;
   object.name=WORLD_SHRINES[object.shrineId].name;
  }else{
   object.trap=random()*100<5+Math.floor(object.level/8)?1+d2Rand(random,8):0;
   object.locked=Number(rules?.[2]??1)>0&&random()*100<8+Math.floor(object.level/2);
   object.sparkly=rules?.[0]==='57';object.name=object.locked?'Locked Chest':'Chest';
  }
  a.objects.push(object);reserved.push(object);return true;
 }
 for(const o of a.scene.objects){
  if(o.type!==2)continue;
  const name=(o.resolvedName||'').toLowerCase();
  if(a.id==='tower5'&&[371,580].includes(o.resolvedId))continue;
  if(a.id==='sewer3'&&o.resolvedId===355)continue;
  const rules=WORLD_OBJECT_RULES[o.resolvedId];
  if(rules||name==='shrine'||name==='chest')place(rules?.[0]==='1'||name==='shrine'?'worldShrine':'worldChest',{x:o.x*TILE/5,y:o.y*TILE/5},rules,o.resolvedId);
 }
 const chests=Math.min(6,Math.max(1,Math.ceil(region.floor.length/4500)));
 for(const [type,count] of [['worldChest',chests],['worldShrine',region.floor.length>400?1:0]]){
  let remaining=count-a.objects.filter(o=>o.type===type).length;
  for(let tries=0;remaining>0&&tries<80;tries++){
   const k=region.floor[Math.floor(random()*region.floor.length)];
   if(place(type,{x:(k%a.navCols+.5)*a.navCell,y:(Math.floor(k/a.navCols)+.5)*a.navCell}))remaining--;
  }
 }
}
let shrineClock=0;
function shrineBonus(id){return id&&hero?.buffs?.shrine?.id===id?WORLD_SHRINES[id].value:0;}
function refreshWorldShrine(o){
 if(o.readyAt!=null&&shrineClock>=o.readyAt){o.used=false;delete o.readyAt;}
}
function activateWorldShrine(o){
 const id=o.shrineId,row=WORLD_SHRINES[id];if(!row)return false;
 if(row.duration){
  hero.buffs.shrine={id,time:row.duration};if(id===14)hero.st=hero.maxst;
  recalc();
 }else if(id===17){if(!createPortal(null,true))return false;}
 else if(id===18){
  const index=hero.bag.findIndex(item=>SHRINE_GEMS[item.code]);
  const chipped=['gcv','gcy','gcb','gcg','gcr','gcw'];
  const code=index>=0?SHRINE_GEMS[hero.bag[index].code]:chipped[d2Rand(Math.random,chipped.length)];
  const item=generateItem(code,o.level||1,{quality:'normal',identified:true});
  if(index>=0)hero.bag.splice(index,1);
  area.drops.push({type:'drop',x:o.x,y:o.y,item,name:itemLabel(item)});
 }else if(id>=19){activateMagicShrine(o,id);}
 else{
  if(id===1||id===2)hero.hp=hero.maxhp;
  if(id===1||id===3)hero.mp=hero.maxmp;
 }
 o.used=true;if(row.recharge)o.readyAt=shrineClock+row.recharge;
 tell(row.name);meters();return true;
}
function activateMagicShrine(o,id){
 if(id===20){
  const normal=area.enemies.filter(e=>e.hp>0&&!e.boss&&!e.hidden&&!e.converted&&!e.pendingAttack&&(!e.xpKind||e.xpKind==='normal')&&D2_ACT1_POPULATIONS.monsters[e.baseId]);
  const e=normal.sort((a,b)=>dist(hero,a)-dist(hero,b))[0];if(!e)return;
  const mods=[5,6,9,17,18],mod=mods[d2Rand(Math.random,mods.length)];
  const upgraded=makeEnemy(e.name,e,e.level,true,{baseId:e.baseId,spawnArea:e.spawnArea||areaId,id:e.id,kind:'unique',monsterMods:[mod]});
  Object.assign(e,upgraded);
  const baseId=D2_ACT1_POPULATIONS.monsters[e.baseId].minion1||e.baseId;
  for(let i=0,count=3+d2Rand(Math.random,4);i<count;i++){
   const angle=i*2*Math.PI/count,p=nativeNearestFloor(area,{x:e.x+Math.cos(angle)*36,y:e.y+Math.sin(angle)*36},hero);
   area.enemies.push(makeEnemy(D2_ACT1_POPULATIONS.monsters[baseId]?.name||e.name,p,e.level,false,{baseId,spawnArea:e.spawnArea||areaId,kind:'minion',packOwner:e.id}));
  }
  return;
 }
 const fire=id===19,poison=id===22;
 if(fire){
  for(const a of new Set([...bossUnits(),...area.enemies]))if(a.hp>0&&dist(a,o)<8*TILE)a.hp-=Math.floor(a.hp/2);
 }else{
  for(let i=0,count=5+d2Rand(Math.random,5);i<count;i++){
   const angle=i*2*Math.PI/count,p=nativeNearestFloor(area,{x:o.x+Math.cos(angle)*28,y:o.y+Math.sin(angle)*28},hero);
   const item=generateItem(poison?'gpm':'opm',o.level,{quality:'normal',identified:true});
   area.drops.push({...p,type:'drop',item,name:itemLabel(item)});
  }
 }
 const directions=fire?Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)]):[[-1,1],[-1,-1],[0,1],[0,-1],[1,1],[1,-1]];
 for(const [x,y] of directions)shoot(o,{x:o.x+x*TILE,y:o.y+y*TILE},fire?d2RollSkillDamage('Fire Ball',1,{}):8+d2Rand(Math.random,11),poison?'poison':'fire',{enemy:true,worldHazard:true,owner:o,speed:fire?320:255,life:fire?2:1.2});
}
function impactWorldHazard(b,before){
 const victim=[...new Set([...bossUnits(),...area.enemies])].find(a=>a.hp>0&&spellLineDistance(a,before,b)<actorRadius(a)+TILE/10);
 if(!victim)return;
 if(b.element==='poison')bossApplyPoison(victim,144/256,50);
 else originalAllyHurt(victim,b.damage,b.element,{ranged:true});
 b.life=0;
}
function updateChestTraps(dt){
 if(!area?.chestTraps?.length)return;
 const active=area;
 for(const trap of active.chestTraps){
  trap.delay-=dt;if(trap.delay>0||trap.fired)continue;
  trap.fired=true;const o=trap.chest,type=o.trap;
  if(type===8){
   for(let i=0,count=1+d2Rand(Math.random,2);i<count;i++){
    const point=nativeNearestFloor(active,{x:o.x+24*(i?1:-1),y:o.y+20},hero);
    active.enemies.push(makeEnemy('Skeleton',point,o.level,false,{baseId:'skeleton1',spawnArea:active.id}));
   }
  }else if(type===5||type===7){bossMakeFirewall(o,{x:o.x+TILE/5,y:o.y},1);}
  else if(type===3){
   for(const a of bossUnits())if(a.hp>0&&dist(a,o)<TILE&&enemyMissileLineClear(o,a))bossApplyPoison(a,30/256,500);
  }else{
   const nova=type===4,fire=type===2||type===6;
   const damage=fire?4+d2Rand(Math.random,13):d2RollSkillDamage(nova?'Nova':'Chain Lightning',1,{});
   for(let i=0,count=nova?16:1;i<count;i++){
    const angle=i*2*Math.PI/count,target=nova?{x:o.x+Math.cos(angle)*TILE,y:o.y+Math.sin(angle)*TILE}:hero;
    shoot(o,target,damage,fire?'fire':'lightning',{enemy:true,owner:o,speed:fire?320:380});
   }
  }
  if(area!==active)break;
 }
 active.chestTraps=active.chestTraps.filter(trap=>!trap.fired);
}
function useWorldContainer(o){
 if(o.type==='worldShrine')refreshWorldShrine(o);
 if(o.used)return;
 if(o.type==='worldShrine')return activateWorldShrine(o);
 if(o.locked&&hero.cls!==6){
  const index=hero.bag.findIndex(v=>v.code==='key'&&(v.quantity??1)>0);
  if(index<0){tell('Locked. A key is required.');return;}
  const key=hero.bag[index];if((key.quantity??1)===1)hero.bag.splice(index,1);else key.quantity--;
 }
 o.used=true;
 if(o.horadricScrollChest&&!hero.act2Flags?.scrollTranslated&&
    !hero.bag.concat(hero.stash).some(item=>item.code==='tr1')&&!area.drops.some(d=>d.item?.code==='tr1')){
  const item=generateItem('tr1',14,{identified:true});
  area.drops.push({type:'drop',name:'Horadric Scroll',item,x:o.x,y:o.y});
  const quests=act2QuestStates();
  quests[1]=Math.max(1,quests[1]);save();
 }
 if(o.trap)(area.chestTraps??=[]).push({chest:o,delay:35/25});
 playGameSound(ORIGINAL_COUNTESS_AUDIO.chest[0]);
 const rng=d2Rng(Math.floor(Math.random()*4294967296));
 const band=o.level<(o.act===1?5:15)?'A':o.level<(o.act===1?9:16)?'B':'C';
 if(!o.locked&&!o.sparkly&&d2Rand(rng,100)<25)return;
 const quality=o.sparkly?(d2Rand(rng,100)<5?'rare':'magic'):undefined;
 let namedQualityDrop=false;
 for(let roll=0;roll<(o.locked?2:1)||(o.sparkly&&!namedQualityDrop&&roll<(o.locked?2:1)+10);roll++)for(const pick of walkTreasureClass('Act '+o.act+' Chest '+band,{rng,players:mode==='coop'?2:1})){
  const p={x:o.x,y:o.y,type:'drop'};
  if(pick.code==='gld')area.drops.push({...p,name:'Gold',gold:Math.max(1,Math.floor((o.level+d2Rand(rng,5*o.level))*(D2N(pick.params?.mul)||256)/256))});
  else if(D2_BASES[pick.code]){
   const item=generateItem(pick.code,o.level,{rng,quality,factors:pick.factors,magicFind:hero.gearBonuses?.mag||0});
   if(['magic','rare','set','unique'].includes(item.quality))namedQualityDrop=true;
   area.drops.push({...p,item,name:itemLabel(item)});
  }
 }
}
function drawWorldContainer(o,p){
 if(o.type==='worldShrine'){
  refreshWorldShrine(o);
  const preset={2:'SF',77:'SH',81:'AF',83:'HS',84:'HW',164:'MB',165:'MD'}[o.shrinePreset];
  const level=originalAreaLevelID(o.zone||areaId);
  if(o.act===1&&(preset||level>=2&&level<=7||level===17)){
   const variant=Math.abs(Math.floor(o.x/TILE)+Math.floor(o.y/TILE))%3;
   const token=preset||(o.shrineId===2?'HW':o.shrineId===3?'MD':['SF','AF','HS'][variant]);
   const kind='shrine-'+token,scale=TILE/80,time=clock*1000;
   const art=ORIGINAL_OBJECT_META[kind],body=(o.used&&art.open)||art.idle;
   drawOriginalObject(ctx,p.x,p.y,kind,{open:o.used,time,scale,shadow:true,hoverTarget:o.used?null:o});
   const icon='shrine-icon-'+o.shrineId,glyph=ORIGINAL_OBJECT_META[icon]?.idle;
   if(!o.used&&glyph)drawOriginalObject(ctx,p.x,p.y,icon,{time,scale,additive:true});
   if(!o.used&&o.nativeHovered)drawTownNameplate(ctx,{name:o.name,x:p.x,y:p.y-Math.max(body.anchorY,glyph?.anchorY||0)*scale});
   return;
  }
 }
 drawOriginalObject(ctx,p.x,p.y,o.type==='worldChest'?'chest':'worldShrine',{open:o.used,time:clock*1000,scale:TILE/80,hoverTarget:o.used?null:o});
 if(!o.used&&o.nativeHovered)textAt(o.name,p.x,p.y-(o.type==='worldChest'?25:65),'#fff');
}
