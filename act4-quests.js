// Native quest order is Izual, Diablo, Hellforge. The journal orders the forge second.
const ACT4_JOURNAL_ORDER=[1,3,2];
LATER_QUESTS[4]=ACT4_JOURNAL_ORDER.map((n,i)=>[
  ACT4_QUEST_STRINGS['qstsa4q'+n],i===1?'Deckard Cain':'Tyrael',ACT4_QUEST_STRINGS['qstsa4q'+n+'1']
]);

function act4JournalStates(){
  const difficulty=act5Difficulty();
  hero.actQuests??={};
  if(!hero.act4DifficultyState)hero.act4DifficultyState={[difficulty]:{quests:hero.actQuests[4]||[0,0,0],flags:hero.act4Flags||{stonePlaced:!!hero.laterFlags?.stonePlaced}}};
  const entry=hero.act4DifficultyState[difficulty]??={quests:[0,0,0],flags:{}};
  hero.actQuests[4]=entry.quests;hero.act4Flags=entry.flags;
  return entry.quests;
}
function act4QuestFlags(){
  act4JournalStates();
  return hero.act4Flags;
}
// D2Common quest records use one 16-bit word per native quest index.
// Act IV words 25–27 are Izual, Diablo and the Forge. Word 28 is act travel.
function act4Words(){
  const difficulty=act5Difficulty(),q=act4JournalStates(),f=hero.act4Flags;
  hero.act4QuestWords??={};
  if(!hero.act4QuestWords[difficulty]){
    const words=Array(48).fill(0);
    if(f.introducedTyrael)words[24]=1;
    for(const [i,id] of [[0,25],[1,27],[2,26]])words[id]=[0,4,0x2002,0x2001][q[i]]||0;
    if(f.tyraelPortal)words[26]|=1<<9;
    if(f.cainVictory)words[26]|=1<<8;
    if(f.arrivedInHarrogath||hero.waypoints.includes('zone109')&&q[2]===3)words[28]=0x2001;
    hero.act4QuestWords[difficulty]=words;
  }
  return hero.act4QuestWords[difficulty];
}
function act4Record(id,add,remove=0){
  const words=act4Words();
  words[id]=(words[id]&~remove)|add;
}
function act4JournalText(index,state){
  if(state===0)return '';
  if(state===3)return 'Quest completed.';
  const f=act4QuestFlags();
  if(index===0)return ACT4_QUEST_STRINGS['qstsa4q1'+(state===2?(f.spokeToIzual?'3':'3a'):areaId==='zone105'?'2':'1')];
  if(index===1)return ACT4_QUEST_STRINGS['qstsa4q3'+(state===2?'4':f.stonePlaced?'3':areaId==='zone107'?'2':'1')];
  const seals=world.zone108?.seals?.size||0;
  return ACT4_QUEST_STRINGS['qstsa4q2'+(!seals?'1':seals===5?'2':seals===4?'4':'3')].replace('%d',5-seals);
}
function act4QuestPosition(a,m){
  return {x:(a.regionOffset?.x||0)+m.x*a.navCell,y:(a.regionOffset?.y||0)+m.y*a.navCell};
}
function act4AddNpc(a,id,name,p){
  const npc={...p,id:name,name,type:'npc',monsterId:id,zone:a.id,townRoute:[]};
  a.objects.push(npc);return npc;
}
function configureAct4Quests(a){
  const q=laterQuests(4),f=act4QuestFlags();
  act4Words();
  if(a.levelId===108){a.seals=new Set();a.guardians=new Set();}
  const names={246:'Deckard Cain',257:'Halbu',367:'Tyrael',405:'Jamella',408:'Hadriel'};
  for(const marker of a.scene.nativeObjects){
    const id=marker.resolvedId??marker.id,point=act4QuestPosition(a,marker);
    if(marker.type===1&&names[id]){
      Object.assign(act4AddNpc(a,id,names[id],point),placedTownRoute(a,{...marker,resolvedPlace:D2_DATA.MonStats.find(r=>Number(r.hcIdx)===id)?.Id}));
    }else if(marker.type===2&&(id===376||id>=392&&id<=396)){
      const forge=id===376;
      const o={...point,type:'landmark',name:forge?'Hellforge':'Seal',objectId:id,landmarkKind:'a4-'+id,
        campaignAction:forge?'forge':'seal'+id,act4Action:forge?'forge':'seal',zone:a.id};
      if(forge){
        if(q[1]>=2)o.act4ArtState='spent';
        else if(f.stonePlaced)o.act4ArtState='active';
      }
      a.objects.push(o);
    }
  }
  if(a.levelId===103&&q[2]===3&&(f.tyraelPortal||hero.waypoints.includes('zone109')))act4OpenHarrogathPortal(a);
}
function act4Enter(id){
  const q=laterQuests(4),f=act4QuestFlags();
  if(id==='zone108')for(const cue of ['object_diabloseal','monster_diablo_taunt_1'])gameAudioLoad(cue);
  if(id==='zone107')for(const suffix of ['place','smash','flash_1','flash_2','soul_1','soul_2','soul_3'])gameAudioLoad('quest_hellforge_'+suffix);
  if(id==='zone103'&&!hero.waypoints.includes(id))hero.waypoints.push(id);
  if(id==='zone104'){
    if(q[0]===1)act4Record(25,1<<3);
    if(q[1]===1)act4Record(27,1<<3);
    if(q[2]===1)act4Record(26,1<<3);
  }
  if(id==='zone105'&&q[0]<2){q[0]=1;act4Record(25,1<<4);}
  if(id==='zone107'&&q[1]<2){q[1]=1;if(!f.forgeBriefed)act4Record(27,1<<3);}
  if(id==='zone108'&&q[2]<2){q[2]=1;act4Record(26,1<<4);}
}
function act4OpenHarrogathPortal(a){
  const existing=a.exits.find(o=>o.objectId===566);
  if(existing)return existing;
  const tyrael=a.objects.find(o=>o.monsterId===367||o.id==='Tyrael');
  if(!tyrael||laterQuests(4)[2]!==3)return null;
  prepareHarrogath();
  const pos=nativeNearestFloor(a,{x:tyrael.x+5*a.navCell,y:tyrael.y},hero);
  const o={...pos,type:'exit',objectId:566,act4Action:'harrogath',name:'Harrogath',to:'zone109',redPortal:true,native:true,zone:a.id};
  a.exits.push(o);return o;
}
function act4StartDiabloTimer(a){
  if(a.seals.size!==5||a.guardians.size!==3||a.diabloWakeAt!==undefined||a.diabloSummoned)return;
  for(const e of a.enemies){
    if(e.spawnArea!==a.id||e.hp<=0||e.baseId==='diablo'||e.baseId==='diabloclone')continue;
    e.hp=0;e.deathAt=clock;e.action=null;
    if(!e.noReward)rollMonsterLoot(e).forEach((drop,i)=>a.drops.push({...drop,x:e.x+28*(i%3-1),y:e.y+26*Math.floor(i/3)}));
  }
  a.diabloWakeAt=clock+10;
}
// A4Q3 client FX 14. Game.exe 004CE650 launches these 14 shard offsets in subtiles.
const ACT4_FORGE_OFFSETS=[[-4,6],[2,4],[4,-4],[-3,-2],[-2,1],[3,7],[5,0],[-3,3],[-5,-4],[5,-3],[-6,4],[-1,-5],[0,5],[6,-3]];
function act4QuestShakeOffset(at){
  const s=area?.act4QuestShake;
  if(!s)return null;
  const t=at-s.started,decay=t-s.attack-s.hold;
  if(decay>=s.release){delete area.act4QuestShake;return null;}
  const level=t<s.attack?t/s.attack:decay>0?1-decay/s.release:1;
  const magnitude=Math.trunc(s.amplitude*Math.max(0,level));
  return {x:deathFxRoll(s,2*magnitude)-magnitude,y:deathFxRoll(s,2*magnitude)-magnitude};
}
function act4Shake(a,amplitude,attack,hold,release,late){
  a.act4QuestShake={amplitude,attack,hold,release,started:bossDeathWallTime()-late,seed:hash(a.id)>>>0,carry:666};
}
function advanceAct4ForgeEffects(a){
  const fx=a.act4ForgeEffects;if(!fx)return;
  const frame=Math.floor(25*(clock-fx.started)),rows=ACT4_QUEST_MISSILES;
  const flash=()=>playGameSound('quest_hellforge_flash_'+(1+deathFxRoll(fx,2)));
  if(!fx.shards&&frame>=10){
    act4Shake(a,4,80,80,400,(frame-10)*40);
    fx.shards=ACT4_FORGE_OFFSETS.map(([dx,dy])=>{
      const length=(Math.max(Math.abs(dx),Math.abs(dy))+2*Math.min(Math.abs(dx),Math.abs(dy)))/2;
      const travel=Math.max(1,Math.trunc(Number(rows.hffragment1.Range)*length/6));
      return {dx,dy,travel,soulAt:10+travel+Number(rows.hffragment2.Range)+10+deathFxRoll(fx,35)};
    });
  }
  if(!fx.shards)return;
  for(const s of fx.shards){
    const last=10+s.travel+Number(rows.hffragment2.Range),hit=10+s.travel;
    if(fx.previous<hit&&frame>=hit&&frame-hit<3)flash();
    if(fx.previous<last&&frame>=last&&frame-last<3)flash();
    if(!s.sounded&&frame>=s.soulAt){
      s.sounded=true;if(frame-s.soulAt<3)playGameSound('quest_hellforge_soul_'+(1+deathFxRoll(fx,3)));
    }
  }
  fx.previous=frame;
  if(fx.shards.every(s=>frame>=s.soulAt+Number(rows.hfspirit1.Range)))delete a.act4ForgeEffects;
}
function drawAct4QuestEffects(ctx){
  const fx=area.act4ForgeEffects;
  if(!fx?.shards)return;
  const f=(clock-fx.started)*25-10;
  for(const s of fx.shards){
    const distance=Math.max(0,Math.min(1,f/s.travel)),cell=area.navCell;
    const p=project(fx.forge.x+s.dx*cell*distance,fx.forge.y+s.dy*cell*distance);
    const sinceHit=f-s.travel,firstEnd=Number(ACT4_QUEST_MISSILES.hffragment2.Range);
    const last=sinceHit-firstEnd;
    if(last<Number(ACT4_QUEST_MISSILES.hffragment3.Range)){
      const name=sinceHit<0?'hffragment1':last<0?'hffragment2':'hffragment3';
      drawBossSprite(ctx,name,p.x,p.y,(sinceHit<0?f:last<0?sinceHit:last)/25,s.dx,s.dy);
    }
    const age=f+10-s.soulAt;
    if(age>=0&&age<Number(ACT4_QUEST_MISSILES.hfspirit1.Range)){
      const speed=Number(ACT4_QUEST_MISSILES.hfspirit1.Vel)*cell*.75/16;
      const soul=project(fx.forge.x+s.dx*cell+s.dx/Math.hypot(s.dx,s.dy)*speed*age,
                         fx.forge.y+s.dy*cell+s.dy/Math.hypot(s.dx,s.dy)*speed*age);
      drawBossSprite(ctx,'hfspirit1',soul.x,soul.y-age*.8,age/25,s.dx,s.dy);
    }
  }
}
function act4QuestKill(e){
  const q=laterQuests(4),a=world[e.spawnArea]||area;
  if(a.levelId===105&&e.baseId==='izual'){
    if(q[0]<2){q[0]=2;act4Record(25,0x2002,0xffc);}
    a.izualSpirit={at:clock+3,x:e.x,y:e.y};
  }else if(a.levelId===107&&e.baseId==='hephasto'&&q[1]<2){
    if(!campaignOwns('hfh')&&!Object.values(hero.equipment).some(it=>it?.code==='hfh')&&!a.drops.some(d=>d.item?.code==='hfh')){
      dropLater('hfh',e,'unique');
    }
  }else if(a.levelId===108&&e.act4SealId!=null){
    a.guardians.add(e.act4SealId);act4StartDiabloTimer(a);
  }else if(a.levelId===108&&e.baseId==='diablo'){
    e.laterQuestKill=q[2]<3;if(e.laterQuestKill){act4Record(26,0x2001,0xffc);q[2]=3;}
    tell('Diablo has fallen. Return to Tyrael.');
    prepareHarrogath();
  }else return;
  save();
}
function act4PlaceReward(a,forge,code,index){
  const item=generateItem(code,50,{quality:'normal',identified:true});
  const p=nativeNearestFloor(a,{x:forge.x+(index%3-1)*a.navCell,y:forge.y+Math.floor(index/3)*a.navCell},hero);
  a.drops.push({...p,type:'drop',name:item.name,item,act4ForgeRewardIndex:index});
}
function act4ClaimForgeReward(index){
  const f=act4QuestFlags(),p=f.forgePayout;
  if(!p||index<0||index>=p.codes.length)return;
  p.claimed|=1<<index;
  if(p.claimed===(1<<p.codes.length)-1)delete f.forgePayout;
}
function act4ReleaseForgeRewards(a,payout){
  if(!a||!payout)return;
  let schedule=a.act4ForgeReward;
  if(!schedule){
    const forge=a.objects.find(o=>o.objectId===376);
    if(!forge)return;
    schedule=a.act4ForgeReward={forge,step:0,at:clock};
  }
  while(schedule.step<payout.codes.length&&clock>=schedule.at){
    const i=schedule.step++;
    if(!(payout.claimed&(1<<i)))act4PlaceReward(a,schedule.forge,payout.codes[i],i);
    if(i<3)schedule.at+=20/25;
  }
}
function updateAct4Quests(){
  if(!hero||!area)return;
  if(hero.act4Flags?.forgePayout)act4ReleaseForgeRewards(world.zone107,hero.act4Flags.forgePayout);
  if(area.act!==4)return;
  advanceAct4ForgeEffects(area);
  if(area.diabloWakeAt!==undefined&&!area.diabloArrivalShake&&clock>=area.diabloWakeAt-4){
    area.diabloArrivalShake=true;act4Shake(area,25,0,4000,0,(clock-area.diabloWakeAt+4)*1000);
  }
  if(area.izualSpirit&&clock>=area.izualSpirit.at){
    act4AddNpc(area,406,'Izual',nativeNearestFloor(area,area.izualSpirit,hero));
    delete area.izualSpirit;
  }
  if(area.levelId===105&&act4QuestFlags().spokeToIzual){
    const spirit=area.objects.find(o=>o.monsterId===406);
    if(spirit&&dist(spirit,hero)>=5*area.navCell&&townConversation!=='Izual')area.objects.splice(area.objects.indexOf(spirit),1);
  }
  if(area.diabloWakeAt!==undefined&&clock>=area.diabloWakeAt){
    if(act4SpawnDiablo(area)||area.enemies.some(e=>e.baseId==='diablo')){
      playGameSound('monster_diablo_taunt_1');
      area.diabloSummoned=true;delete area.diabloWakeAt;
    }
  }
}
function act4ArtState(o){
  if(!o.act4ArtState)return 'idle';
  const transition=o.act4ArtState==='spent'?'smash':'opening';
  const anim=ORIGINAL_LANDMARK_META[o.landmarkKind][transition];
  if(o.changedAt!==undefined&&anim&&clock-o.changedAt<anim.count*256/Math.max(1,anim.frameDelta)/25)return transition;
  return o.act4ArtState;
}
function act4OperateForge(o){
  const q=laterQuests(4),f=act4QuestFlags();
  if(q[1]>=2)return;
  if(!f.stonePlaced){
    let stone=removeCarried('mss');
    if(!stone){
      for(const container of hero.bag){
        const i=container.contents?.findIndex(it=>it.code==='mss');
        if(i>=0){stone=container.contents.splice(i,1)[0];break;}
      }
    }
    if(!stone){tell(ACT4_QUEST_STRINGS.qstsa4q31);return;}
    f.stonePlaced=true;q[1]=1;o.act4ArtState='active';o.changedAt=clock;playGameSound('quest_hellforge_place');save();return;
  }
  if(hero.equipment?.main?.code!=='hfh'){tell(ACT4_QUEST_STRINGS.qstsa4q33);return;}
  o.forgeHits=(o.forgeHits||0)+1;
  if(o.forgeHits<3)return;
  breakWith('hfh');act4Record(27,0x2002,0xffc);q[1]=2;f.stonePlaced=false;o.act4ArtState='spent';o.changedAt=clock;
  playGameSound('quest_hellforge_smash');
  area.act4ForgeEffects={forge:o,started:clock,previous:-1,seed:hash(hero.seed+'/hellforge')>>>0,carry:666};
  const pick=pool=>pool[Math.floor(Math.random()*pool.length)];
  const codes=[0,1,1,2].map(t=>pick(ACT4_FORGE_POOLS.gems[t]));
  if(!hero.classic)codes.push(pick(ACT4_FORGE_POOLS.runes[act5Difficulty()]));
  f.forgePayout={codes,claimed:0};
  area.act4ForgeReward={forge:o,step:0,at:clock+ORIGINAL_LANDMARK_META[o.landmarkKind].smash.count/25};
  save();
}
function act4Interaction(o){
  if(o.type==='npc')return act4Conversation(o.name,o);
  if(o.act4Action==='harrogath'){
    if(laterQuests(4)[2]!==3||area.levelId!==103)return true;
    const f=act4QuestFlags(),first=!f.arrivedInHarrogath&&!hero.waypoints.includes('zone109');
    closePanel();
    const traveler=hero;
    const arrive=()=>{
      const done=()=>{if(hero===traveler&&areaId==='zone109'){f.arrivedInHarrogath=true;act4Record(28,0x2001);portal=null;save();}};
      const pending=enterArea('zone109',null);
      if(pending?.then)return pending.then(done);
      done();
    };
    const warm=prepareHarrogath(),source=area;
    const ready=()=>warm?warm.then(()=>hero===traveler&&area===source&&arrive()):arrive();
    const travel=()=>typeof window==='undefined'?ready():withOriginalLoading(ready);
    if(first)playCinematic(5,travel);else travel();
    return true;
  }
  if(o.act4Action==='forge'){act4OperateForge(o);return true;}
  if(o.act4Action!=='seal')return false;
  if(!area.seals.has(o.objectId)){
    if([392,394,396].includes(o.objectId))act4SpawnSealGuardian(area,o);
    area.seals.add(o.objectId);o.act4ArtState='active';o.changedAt=clock;
    playGameSound('object_diabloseal');
    act4StartDiabloTimer(area);
  }
  return true;
}
function act4Speech(name,key){
  const line=ACT4_QUEST_LINES[key];
  if(line)townPlaySpeech(name,line,!!line.text);
}
function act4NpcQuestAvailable(name){
  if(townConversation===name)return false;
  const q=laterQuests(4),f=act4QuestFlags();
  if(name==='Tyrael')return q[0]===2||!f.introducedTyrael||q[0]<2&&!f.izualBriefed||q[2]===3&&!f.tyraelPortal;
  if(name==='Deckard Cain')return q[1]===2||q[1]<2&&!f.forgeBriefed||q[2]===3&&!f.cainVictory;
  if(name==='Hadriel')return q[1]<2||q[2]<3;
  return name==='Izual'&&q[0]===2&&!f.spokeToIzual;
}
function act4Conversation(name,npc){
  const q=laterQuests(4),f=act4QuestFlags(),actions=[];
  let line;
  if(name==='Izual'&&npc.monsterId===406){f.spokeToIzual=true;act4Record(25,1<<5);line=675;}
  else if(name==='Hadriel'){line=q[1]<2?668:q[2]<3?669:null;}
  else if(name==='Tyrael'){
    if(q[0]===2){act4Record(25,0x2001,0xffe);q[0]=3;hero.skillPoints+=2;line=676;}
    else if(q[2]===3&&!f.tyraelPortal){line=20000;f.tyraelPortal=true;act4Record(26,0x2201);}
    else if(!f.introducedTyrael){line=664;act4Record(24,1);}
    else if(!f.izualBriefed&&q[0]<2){q[0]=1;f.izualBriefed=true;act4Record(25,1<<2);line=670;}
    else if(!f.diabloBriefed&&q[2]<2){q[2]=1;f.diabloBriefed=true;act4Record(26,1<<2);line=681;}
    else line='tyrael_greeting_'+(1+Math.floor(Math.random()*2));
    if(line===664)f.introducedTyrael=true;
    if(q[2]===3&&f.tyraelPortal){
      const travel=act4OpenHarrogathPortal(area);
      if(travel)actions.push({label:'Travel to Harrogath',fn:()=>act4Interaction(travel)});
    }
    if(merc&&merc.hp<=0&&hero.rogueProfile)actions.push({label:'Resurrect '+merc.name+' ('+rogueRevivePrice()+' gold)',fn:()=>{
      if(merc.hp<=0&&pay(rogueRevivePrice())){restoreRogue(true);save();closePanel();}
    }});
  }else if(name==='Deckard Cain'){
    if(q[1]===2){line=680;act4Record(27,0x2001,2);q[1]=3;}
    else if(q[2]===3&&!f.cainVictory){f.cainVictory=true;act4Record(26,0x2101);line=20001;}
    else if(q[1]<2&&!f.stonePlaced&&!campaignOwns('mss')&&!area.drops.some(d=>d.item?.code==='mss')){
      act5Give('mss');q[1]=1;f.forgeBriefed=true;act4Record(27,1<<5);line=679;
    }else if(q[1]<2&&!f.forgeBriefed){q[1]=1;f.forgeBriefed=true;act4Record(27,1<<2);line=678;}
    else if(!f.introducedCain){line=666;f.introducedCain=true;}
    else line='cain_act4_greeting';
    actions.push({label:'Identify Items',fn:townIdentifyItems});
  }else if(name==='Halbu'||name==='Jamella'){
    actions.push({label:'Trade',fn:()=>townShop(name)});
    if(name==='Halbu')actions.push({label:'Repair',fn:()=>{repairEquippedItems();closePanel();}});
    else{
      hero.hp=hero.maxhp;hero.mp=hero.maxmp;hero.poison=0;hero.poisonTime=0;meters();
      actions.push({label:'Gamble',fn:()=>townShop(name,null,makeGambleStock())});
    }
    line=(name==='Halbu'?'halbu':'jamella_old')+'_greeting_'+(1+Math.floor(Math.random()*2));
  }else return false;
  if(name==='Tyrael'||name==='Deckard Cain'){
    const angel=name==='Tyrael';
    const topic=(label,key)=>actions.push({label,topic:true,fn:()=>act4Speech(name,key)});
    topic('Gossip',angel?665:667);
    if(q[0])topic(LATER_QUESTS[4][0][0],q[0]>=2?(angel?676:677):areaId==='zone103'&&world.zone105?(angel?673:674):angel?671:672);
    if(!angel&&q[1])topic(LATER_QUESTS[4][1][0],q[1]>=2?680:678);
    if(q[2])topic(LATER_QUESTS[4][2][0],q[2]===3?(angel?20000:20001):angel?683:682);
  }
  townMenu(name,'',actions,()=>act4Speech(name,line));save();return true;
}
