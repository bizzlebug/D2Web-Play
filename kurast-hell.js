// Normal-difficulty campaign. Zone numbers match Levels.txt.
Object.assign(AREA_DEFS,LATER_LEVELS);
const laterId=n=>n===75?'docks':'zone'+n;
for(const route of [[75,76,77,78,79,80,81,82,83,100,101,102,103,104,105,106,107,108],
 [76,84],[76,85],[78,86,87,90],[78,88,89,91],[80,92,93],[81,92],
 [80,94],[80,95],[81,96],[81,97],[82,98],[82,99]]){
 for(let i=1;i<route.length;i++)EDGES.push([laterId(route[i-1]),laterId(route[i])]);
}
D2_WAYPOINTS_BY_ACT[3]=[];
for(const n of [76,77,78,79,80,81,83,101,103,106,107]){
 const id=laterId(n),def=LATER_LEVELS[id];def.wp=true;WAYPOINTS.push(id);D2_WAYPOINTS_BY_ACT[def.act-1].push(id);
}
registerAct5Waypoints();
const LATER_QUESTS={
 3:[['The Golden Bird','Alkor','Bring the Jade Figurine to Meshif, then take the Golden Bird to Alkor.'],
 ['Blade of the Old Religion','Ormus','Find the Gidbinn at the altar in the Flayer Jungle.'],
 ["Khalim’s Will",'Deckard Cain','Transmute the Eye, Brain, Heart and Flail in the Horadric Cube. Equip the Will and strike the Compelling Orb.'],
 ["Lam Esen’s Tome",'Alkor','Recover the Black Book from the Ruined Temple.'],
 ['The Blackened Temple','Ormus','Defeat the three leaders of the High Council in Travincal.'],
 ['The Guardian','Deckard Cain','Defeat Mephisto and take the red portal.']],
 4:[['The Fallen Angel','Tyrael','Release Izual in the Plains of Despair and return to Tyrael.'],
 ['Hell’s Forge','Deckard Cain','Take the Soulstone to the Hellforge. Equip the Hellforge Hammer and strike the forge.'],
 ['Terror’s End','Tyrael','Open the five seals, defeat their guardians, then destroy Diablo.']]
};
function laterQuests(act){return act===4?act4JournalStates():campaignQuestProgress(act).journal;}
function laterFlags(){return campaignQuestProgress(3).flags;}
const COUNCIL=['Ismail Vilehand','Geleb Flamefinger','Toorc Icefist'];
function laterMonster(a,name,baseId,p,boss=true){
 const enemy=makeEnemy(name,p,a.level,boss,{baseId,spawnArea:a.id,kind:boss&&baseId!=='mephisto'?'unique':'normal'});
 a.enemies.push(enemy);return enemy;
}
// Levels.txt Vis0..Vis7 identify the destination of each authored DS1 warp.
const LATER_WARP_DESTINATIONS={"76":[84,85],"78":[86,88],"80":[92,92,94,95],"81":[92,92,96,97],"82":[0,0,98,99],"83":[100],"84":[0,76],"85":[0,76],"86":[87,78],"87":[90,86],"88":[89,78],"89":[91,88],"90":[0,87],"91":[0,89],"92":[80,80,81,81,93],"93":[92],"94":[80,80],"95":[80,80],"96":[81,81],"97":[81,81],"98":[82,82],"99":[82,82],"100":[101,101,83,83],"101":[102,102,100,100],"102":[0,0,101,101],"106":[0,107],"107":[106,108],"108":[107]};
function placeLaterEntrances(a){
 const slots=LATER_WARP_DESTINATIONS[a.levelId];
 if(!slots)return;
 for(const exit of a.exits){
  const destination=LATER_LEVELS[exit.to]?.levelId;
  if(!destination)continue;
  const warp=a.scene.warps?.find(w=>slots[w.slot]===destination);
  if(!warp)continue;
  Object.assign(exit,act2ReachablePoint(a,warp.subtileX*TILE/5,warp.subtileY*TILE/5),{native:true});
  const tile=a.nativeTiles.find(t=>t.warpArt&&t.x===warp.x&&t.y===warp.y);
  if(tile)exit.warpTile=tile;
 }
}
function laterLandmarks(a,position){
 if(a.scene.surfaceExits){
  a.exits=a.exits.filter(e=>{const dest=act23LevelId(e.to);return dest<75||dest>83;});
  for(const edge of a.scene.surfaceExits){
   const to=laterId(edge.to);
   a.exits.push({...edge,to,name:AREA_DEFS[to].name,x:edge.x*a.navCell,y:edge.y*a.navCell,span:edge.span*a.navCell});
  }
 }
 placeLaterEntrances(a);
 const n=a.levelId;
 const object=(name,action,x,y,type='worldChest')=>{
  const id={qey:407,qbr:406,qhr:405,bbb:193,gidbinn:252,orb:404}[action];
  const m=a.scene.nativeLevel&&a.scene.objects.find(o=>o.type===2&&o.id===id);
  a.objects.push({...m?act2ReachablePoint(a,m.x*TILE/5,m.y*TILE/5):position(x,y),name,type,campaignAction:action});
 };
 const npc=(name,x,y)=>a.objects.push({...position(x,y),name,id:name,type:'npc',townRoute:[]});
 const relics={85:['Khalim’s Eye Chest','qey'],91:['Khalim’s Brain Chest','qbr'],93:['Khalim’s Heart Chest','qhr'],94:['Bookstand','bbb']};
 if(relics[n])object(...relics[n],.82,.74);

 if(n===78)object('Gidbinn Altar','gidbinn',.73,.46);
 if(n===83){

  object('Compelling Orb','orb',.86,.52);
 }
 // The Act III DS1 places rows 28 through 38 of MonPreset in SuperUniques order.
 for(const marker of a.scene.objects){
  if(marker.type!==1)continue;
  const p=()=>act2ReachablePoint(a,marker.x*TILE/5,marker.y*TILE/5);
  if(n===102&&marker.id===(a.scene.nativeLevel?242:22)){laterMonster(a,'Mephisto','mephisto',p());continue;}
  const index=a.scene.nativeLevel?marker.id-734:marker.id-7;
  if(index<21||index>31)continue;
  const row=D2_DATA.SuperUniques.find(r=>Number(r.hcIdx)===index);
  if(!row)continue;
  const monsterMods=[row.Mod1,row.Mod2,row.Mod3].map(Number).filter(Boolean);
  a.enemies.push(makeEnemy(D2S(row.Name||row.Superunique),p(),a.level,true,{baseId:row.Class,spawnArea:a.id,
   superUniqueId:row.Superunique,kind:'superunique',monsterMods,rng:mapRandom(a.id+':'+index)}));
 }


}
function dropLater(code,p,quality){
 const item=generateItem(code,Math.max(1,area.level),{identified:true,quality:quality||(code==='qf1'?'unique':'normal')});
 area.drops.push({type:'drop',name:item.name,item,x:p.x,y:p.y});return item;
}
function questDrop(code,p){
 if(!campaignOwns(code)&&!Object.values(hero.equipment||{}).some(i=>i?.code===code)&&!area.drops.some(d=>d.item?.code===code))dropLater(code,p);
}
function removeCarried(code){
 const i=hero.bag.findIndex(v=>v.code===code);return i>=0?hero.bag.splice(i,1)[0]:null;
}
function breakWith(code){
 for(const slot of ['main','off'])if(hero.equipment?.[slot]?.code===code){hero.equipment[slot]=null;recalc();return true;}
 return false;
}
function laterEnter(id){
 if(AREA_DEFS[id]?.act===4)return act4Enter(id);
 const def=AREA_DEFS[id];if(!LATER_QUESTS[def?.act])return;
 const q=laterQuests(def.act),n=def.levelId;
 if(n===78)q[1]=Math.max(1,q[1]);
 if(n===77||n===85)q[2]=Math.max(1,q[2]);
 if(n===80)q[3]=Math.max(1,q[3]);
 if(n===82||n===83)q[4]=Math.max(1,q[4]);
}
function laterKill(e){
 if(area.act===4)return act4QuestKill(e);
 const q=laterQuests(area.act),flags=laterFlags(),n=area.levelId;
 if(area.act===3&&e.boss&&!flags.birdGiven&&!campaignOwns('g34')&&!q[0]){questDrop('j34',e);q[0]=1;}
 else if(area.act===3&&e.boss&&q[0]===1&&!campaignOwns('g34')&&!flags.birdGiven)questDrop('j34',e);
 if(n===78&&e.name==='Gidbinn Guardian'&&q[1]<3)questDrop('g33',e);
 if(n===83&&COUNCIL.includes(e.name)){
  flags.council??=[];if(!flags.council.includes(e.name))flags.council.push(e.name);
  if(!flags.orbBroken&&!campaignOwns('qf2'))questDrop('qf1',e);
  if(flags.council.length===3)q[4]=3;
 }
 if(n===102&&e.baseId==='mephisto'){e.laterQuestKill=q[5]<3;q[5]=3;if(laterQuests(4)[1]<3)questDrop('mss',e);}
 save();
}
function laterTransmute(contents){
 if(contents.length!==4||!['qey','qbr','qhr','qf1'].every(code=>contents.some(v=>v.code===code)))return false;
 contents.splice(0,4,generateItem('qf2',area.level||1,{identified:true,quality:'unique'}));save();return true;
}
function laterInteraction(o){
 if(area.act===4)return act4Interaction(o);
 const n=area.levelId,f=laterFlags(),q=laterQuests(area.act),action=o.campaignAction;
 if(o.type==='exit'){
  if(n===83&&o.to==='zone100'&&!f.orbBroken){tell('The Compelling Orb seals the entrance.');return true;}
  if(n===102&&o.to==='zone103'){
   if(q[5]<3)tell('Defeat Mephisto first.');
   else {closePanel();portal=null;const arrive=()=>enterArea('zone103',null);if(hero.waypoints.includes('zone103'))arrive();else playCinematic(3,arrive);}
   return true;
  }
  return false;
 }
 if(o.type==='npc')return laterConversation(o.name,o);
 if(['qey','qbr','qhr','bbb'].includes(action)){
  if(action==='bbb'?q[3]<3:!f.orbBroken&&!campaignOwns('qf2'))questDrop(action,o);
 }else if(action==='gidbinn'){
  if(q[1]<3&&!o.used){o.used=true;laterMonster(area,'Gidbinn Guardian','fetish3',o);}
 }else if(action==='orb'){
  if(!f.orbBroken){
   if(!breakWith('qf2')){tell('Equip Khalim’s Will to shatter the Orb.');return true;}
   f.orbBroken=true;q[2]=3;q[5]=Math.max(1,q[5]);tell('The entrance to the Durance of Hate is open.');
  }
 }else return false;
 save();return true;
}
function laterConversation(name,o){
 if(area.act===4)return act4Conversation(name,o);
 const q=laterQuests(area.act),f=laterFlags();
 if(areaId==='docks'){
  if(name==='Meshif'&&q[0]<3&&removeCarried('j34')){dropLater('g34',o);tell('Meshif gives you the Golden Bird.');}
  else if(name==='Alkor'&&q[0]<3&&(removeCarried('g34')||f.birdGiven)){
   f.birdGiven=true;questDrop('xyz',o);tell('Take the Potion of Life.');
  }else if(name==='Alkor'&&q[3]<3&&removeCarried('bbb')){hero.statPoints+=5;q[3]=3;tell('You gain five attribute points.');}
  else if(name==='Asheara'&&q[1]===3&&!f.ironWolfOffered){f.ironWolfOffered=true;if(!hero.mercenary){const offers=ironWolfOffers();rogueRecruit(offers[Math.floor(Math.random()*offers.length)]);tell('An Iron Wolf joins you.');}else return false;}
  else if(name==='Ormus'&&q[1]<3&&removeCarried('g33')){q[1]=3;dropLater('rin',o,'rare');tell('Ormus rewards you with a ring.');}
  else return false;
 }else return false;
 save();return true;
}
function laterPotion(item){
 if(item?.code!=='xyz'||!hero.bag.includes(item)||!laterFlags().birdGiven||laterQuests(3)[0]===3)return false;
 hero.bag.splice(hero.bag.indexOf(item),1);laterQuests(3)[0]=3;recalc();hero.hp=Math.min(hero.maxhp,hero.hp+20);save();meters();tell('You gain 20 maximum Life.');return true;
}

function laterScene(id){
 return LATER_SCENES[LATER_LEVELS[id].preset];
}
function laterPrimeAI(e,target){
 if(campaignCouncilAI(e,target))return true;
 if(e.baseId!=='mephisto')return false;
 const range=dist(e,target)/area.navCell,nightmare=act5Difficulty()>0,clear=enemyMissileLineClear(e,target);
 if(nightmare&&(!clear||range>30)){campaignMonsterCast(e,target,6);return true;}
 if(!clear||range>30){enemySetMove(e,target);return true;}
 if(dist(e,target)<=enemyMeleeReach(e,target)){
  if(enemyAIChance(campaignAIParam(act23BossRows.get('mephisto'),3)))campaignMonsterCast(e,target,3);
  else startEnemyAction(e,target);
  return true;
 }
 const roll=Math.random()*100,share=Math.floor(100/6);
 const slot=nightmare&&range<15&&roll<share?5:roll<2*share?4:roll<3*share?2:1;
 campaignMonsterCast(e,target,slot);return true;
}
