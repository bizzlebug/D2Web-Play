// Act V uses the same 0/1/2/3 journal states as Acts III and IV. Pending
// services and the two independent Prison of Ice rewards survive save/reload.
LATER_QUESTS[5] = [
  ['Larzuk','qsta5q11'], ['Qual-Kehk','qstsa5q21'], ['Malah','qstsa5q31'],
  ['Anya','qstsa5q41'], ['Qual-Kehk','qstsa5q51'], ['Tyrael','qstsa5q61a']
].map(([giver,key],i)=>[ACT5_QUEST_STRINGS['qstsa5q'+(i+1)],giver,ACT5_QUEST_STRINGS[key]]);

function act5Flags(){ return campaignQuestProgress(5).flags; }
function act5Difficulty(character=hero){
  const difficulty=character?.difficulty;
  if(difficulty==='hell' || difficulty===2)return 2;
  if(difficulty==='nightmare' || difficulty===1)return 1;
  return 0;
}
function act5AddNpc(a,name,p){
  const npc={...p,id:name,name,type:'npc',zone:a.id,townRoute:[]};
  a.objects.push(npc); return npc;
}
function act5MarkerPosition(a,marker){
  return {x:(a.regionOffset?.x||0)+marker.x*a.navCell,y:(a.regionOffset?.y||0)+marker.y*a.navCell};
}
function act5TemplePortalOpen(){
  const f=act5Flags();
  return !!f.anyaPortal && !(laterQuests(5)[3]>=2 && hero.waypoints.includes('zone123'));
}
function act5RefreshTown(a){
  const f=act5Flags();
  a.objects=a.objects.filter(o=>!(o.zone===a.id && (o.id==='Nihlathak'&&f.anyaThawed || o.act5TemplePortal&&!act5TemplePortalOpen())));
  if(!act5TemplePortalOpen())a.exits=a.exits.filter(o=>!o.act5TemplePortal);
  for(const marker of a.scene.objects){
    if(marker.type!==2 || marker.id!==53 || !f.anyaThawed)continue;
    const pos=act5MarkerPosition(a,marker);
    if(!a.objects.some(o=>o.id==='Anya'))Object.assign(act5AddNpc(a,'Anya',pos),placedTownRoute(a,{...marker,resolvedPlace:'drehya'}));
    if(act5TemplePortalOpen() && !a.exits.some(o=>o.act5TemplePortal)){
      const p=nativeNearestFloor(a,{x:pos.x+10*a.navCell,y:pos.y+5*a.navCell});
      a.exits.push({...p,type:'exit',native:true,zone:a.id,to:'zone121',name:"Nihlathak's Temple",act5TemplePortal:true,redPortal:true});
    }
  }
}
function configureAct5Quests(a){
  const q=laterQuests(5),f=act5Flags();
  for(const m of a.scene.objects){
    const p=act5MarkerPosition(a,m);
    if(a.id==='zone109'){
      const name=m.type===1?({2:'Malah',3:'Nihlathak',4:'Qual-Kehk',21:'Deckard Cain'})[m.id]:m.type===2&&m.id===(f.larzukSpoken?126:125)?'Larzuk':null;
      if(name && (name!=='Nihlathak'||!f.anyaThawed))Object.assign(act5AddNpc(a,name,p),placedTownRoute(a,{...m,resolvedPlace:({Malah:"malah",Nihlathak:"nihlathak",Larzuk:"larzuk","Qual-Kehk":"qual-kehk","Deckard Cain":"cain6"})[name]}));
    }
    if(m.type!==2)continue;
    if(a.id==='zone114'&&act5ObjectId(m)===460&&!f.anyaThawed)a.objects.push({...p,type:'npc',name:'Frozen Anya',id:'Frozen Anya',act5Action:'thaw'});
    if(a.id==='zone120'&&act5ObjectId(m)===546)a.objects.push({...p,type:'landmark',name:'Altar of the Heavens',act5Action:'altar'});
    if(a.id==='zone111'&&act5ObjectId(m)===473 && q[1]<2){
      const cageKey=m.x+','+m.y;
      if(!(a.act5Cages??=[]).some(c=>c.key===cageKey)){
        a.act5Cages.push({...p,key:cageKey});
        act5SpawnCaptives(a,cageKey,p);
      }
    }
  }
  if(a.id==='zone109')act5RefreshTown(a);
  if(a.id==='zone121'&&act5TemplePortalOpen()){
    const mark=a.scene.hidden?.find(t=>t.orientation===10&&((t.raw>>>20)&63)===30&&((t.raw>>>8)&255)===11);
    if(mark)a.exits.push({...nativeNearestFloor(a,{x:mark.x*TILE,y:mark.y*TILE}),type:'exit',to:'zone109',name:'Harrogath',act5TemplePortal:true,redPortal:true});
  }
}
function act5Enter(id){
  const q=laterQuests(5);
  if(id==='zone109')act5RefreshTown(area);
  const quest={zone110:0,zone111:1,zone114:2,zone121:3,zone120:4,zone131:5}[id];
  if(quest!==undefined && !q[quest])q[quest]=1;
}
function act5Leave(id){
  if((id.id||id)==='zone120' && area.act5TrialKills){
    delete area.act5TrialKills;
    if(typeof resetAct5Ancients==='function')resetAct5Ancients(area);
  }
}
function act5QuestKill(e){
  const q=laterQuests(5),f=act5Flags();
  if(areaId==='zone110' && e.superUniqueId==='Siege Boss')q[0]=Math.max(2,q[0]);
  else if(areaId==='zone111' && e.baseId==='prisondoor'&&q[1]<2){
    const cages=area.act5Cages||[],offset=area.regionOffset||{x:0,y:0};
    const cage=cages.find(c=>Math.hypot(c.x+offset.x-e.x,c.y+offset.y-e.y)<15*area.navCell);
    if(!cage)return;
    const freed=area.act5FreedCages??=new Set();
    if(!freed.has(cage.key)){
      const soldiers=area.objects.filter(o=>o.cageKey===cage.key && o.type==='npc');
      if(!soldiers.length)return;
      const p=nativeNearestFloor(area,{x:cage.x+offset.x+14*area.navCell,y:cage.y+offset.y});
      const escape={...p,type:'exit',name:'Portal',act5Action:'rescuePortal',native:true,redPortal:true,cageKey:cage.key,zone:areaId};
      area.objects.push(escape);
      for(const soldier of soldiers)soldier.escapePortal=escape;
      freed.add(cage.key);
      area.act5FreedSoldiers=(area.act5FreedSoldiers||0)+soldiers.length;
    }
    if(area.act5FreedSoldiers===15)q[1]=2;
  }else if(areaId==='zone124' && e.baseId==='nihlathakboss' && f.anyaThawed)q[3]=Math.max(2,q[3]);
  else if(areaId==='zone120' && area.act5TrialKills && /^ancientbarb[123]$/.test(e.baseId)){
    area.act5TrialKills.add(e.baseId);
    if(area.act5TrialKills.size===3){
      delete area.act5TrialKills;
      if(hero.level>=20*(act5Difficulty()+1) && q[4]<3){
        q[4]=3;act5StartSpeech('Ancients','A5Q6InitAncients');
        gainXP(Math.min(xpNext(),[1400000,20000000,40000000][act5Difficulty()]));
      }
    }
  }else if(areaId==='zone132'&&e.baseId==='baalcrab'&&q[4]===3){
    e.laterQuestKill=q[5]<3;
    q[5]=3;
    const titleTier=act5Difficulty(),female=[0,1,6].includes(hero.cls);
    hero.unlockedDifficulty=Math.max(hero.unlockedDifficulty||0,Math.min(2,titleTier+1));
    hero.title=hero.hc?['Destroyer','Conqueror','Guardian'][titleTier]:['Slayer','Champion',female?'Matriarch':'Patriarch'][titleTier];
    if(!area.objects.some(o=>o.id==='Tyrael')){
      act5AddNpc(area,'Tyrael',nativeNearestFloor(area,{x:e.x-5*area.navCell,y:e.y-5*area.navCell},hero));
    }
  }else return;
  save();
}
function act5Give(code,quality='normal'){
  const item=generateItem(code,hero.level,{quality,identified:quality!=='rare'});
  if(bagFits([...hero.bag,item])){hero.bag.push(item);packBag(hero.bag);}
  else area.drops.push({type:'drop',name:item.name,item,x:hero.x,y:hero.y});
  return item;
}
function act5AnyaReward(){
  const difficulty=act5Difficulty(),tier=difficulty===2&&hero.level>65?2:difficulty===1&&hero.level>45?1:0;
  const prefixes=['am','ob','ne','pa','ba','dr'],suffixes=['12345','6789a','bcdef'];
  const options=hero.cls===6?
    ['ktr wrb axf ces clw btl skr','9ar 9wb 9xf 9cs 9lw 9tw 9qr','7ar 7wb 7xf 7cs 7lw 7tw 7qr'][tier].split(' '):
    [...suffixes[tier]].map(s=>prefixes[hero.cls]+s);
  act5Give(options[Math.floor(Math.random()*options.length)],'rare');
}
function act5ConsumeScroll(item){
  if(item?.code!=='tr2'||!hero.bag.includes(item))return false;
  const f=act5Flags();
  if(f.scrollUsed || !f.scrollGiven){tell('You cannot use this scroll.');return true;}
  hero.bag.splice(hero.bag.indexOf(item),1);f.scrollUsed=true;cancelCarriedItem();recalc();meters();save();
  if(inventoryIsOpen)inventory();
  return true;
}
function act5EligibleService(item,index){
  const base=D2_BASES[item.code];
  if(!base||!['Weapons','Armor'].includes(base.table)||Number(base.quest)||item.identified===false)return false;
  if(index===3)return !item.personalizedBy;
  return !item.sockets && d2SocketCap(base,item.ilvl)>0;
}
function act5ApplyService(item,index){
  const q=laterQuests(5);
  if(q[index]!==2||!hero.bag.includes(item)||!act5EligibleService(item,index))return false;
  if(index===0){
    const quality=itemQuality(item),cap=d2SocketCap(D2_BASES[item.code],item.ilvl);
    item.sockets=['normal','superior','inferior'].includes(quality)?cap:quality==='magic'?Math.min(cap,1+Math.floor(Math.random()*2)):1;
  }else item.personalizedBy=hero.name;
  q[index]=3;save();return true;
}
function act5ServiceMenu(index){
  const eligible=hero.bag.filter(item=>act5EligibleService(item,index));
  panel(index===0?'Add Sockets':'Personalize',eligible.length?eligible.map((item,i)=>'<button data-quest-item="'+i+'">'+esc(itemLabel(item))+'</button>').join(''):'<p>Bring an eligible item in your backpack.</p>');
  $$('[data-quest-item]').forEach(button=>button.onclick=()=>{if(act5ApplyService(eligible[Number(button.dataset.questItem)],index))closePanel();});
}
function act5StartSpeech(name,key){
  const line=ACT5_QUEST_LINES[key];
  if(line)townPlaySpeech(name,line,true);
}
function act5OpenEndPortal(){
  if(area.id!=='zone132'||laterQuests(5)[5]!==3||area.objects.some(o=>o.act5Action==='finish'))return;
  const p=nativeNearestFloor(area,{x:hero.x+5*area.navCell,y:hero.y},hero);
  area.objects.push({...p,type:'exit',native:true,to:'zone109',objectId:565,name:"Destruction's End",act5Action:'finish',redPortal:true});
}
function act5Conversation(name){
  const q=laterQuests(5),f=act5Flags(),actions=[];
  let line;
  if(name==='Larzuk'){
    const regular=area.scene.objects.find(m=>act5ObjectId(m)===543),npc=townNpc(name);
    if(f.larzukSpoken&&regular&&npc)Object.assign(npc,act5MarkerPosition(area,regular));
    f.larzukSpoken=true;
    if(q[0]===2){
      if(!f.larzukThanked){f.larzukThanked=true;line='A5Q1SuccessfulLarzuk';}
      actions.push({label:'Add Sockets',fn:()=>act5ServiceMenu(0)});
    }else if(!f.larzukBriefed && q[0]<2){q[0]=1;f.larzukBriefed=true;line='A5Q1InitLarzuk';}
    actions.push({label:'Trade',fn:()=>townShop(name)},{label:'Repair',fn:()=>{repairEquippedItems();closePanel();}});
  }else if(name==='Qual-Kehk'){
    if(q[1]===2){for(const rune of ['r08','r09','r07'])act5Give(rune);q[1]=3;f.barbarianHireUnlocked=true;line='A5Q2SuccessfulQualKehk';}
    else if(!f.rescueBriefed&&q[1]<2){q[1]=1;f.rescueBriefed=true;line='A5Q2InitQualKehk';}
    else if(q[4]===3&&!f.ancientsThanked){f.ancientsThanked=true;line='A5Q5SuccessfulQualKehk';}
    else if(!f.ancientsBriefed && q[4]<3){q[4]=1;f.ancientsBriefed=true;line='A5Q5InitQualKehk';}
    townReviveService(actions);
    if(f.barbarianHireUnlocked)actions.push({label:'Hire',fn:act5BarbarianRoster});
  }else if(name==='Malah'){
    hero.hp=hero.maxhp;hero.mp=hero.maxmp;meters();
    if(f.anyaThawed&&!f.scrollGiven){act5Give('tr2');f.scrollGiven=true;line='A5Q3SuccessfulMalah';}
    else if(f.anyaFound&&!f.anyaThawed&&!campaignOwns('ice')&&!area.drops.some(d=>d.item?.code==='ice')){
      act5Give('ice');line='A5Q3FoundAnyaMalah';
    }else if(!f.iceBriefed&&q[2]<2){q[2]=1;f.iceBriefed=true;line='A5Q3InitMalah';}
    actions.push({label:'Trade',fn:()=>townShop(name)});
  }else if(name==='Anya'){
    actions.push({label:'Trade',fn:()=>townShop(name)},{label:'Gamble',fn:()=>townShop(name,null,makeGambleStock())});
    if(f.anyaThawed&&!f.anyaGift){act5AnyaReward();f.anyaGift=true;line='A5Q3SuccessfulAnya';}
    else if(f.anyaThawed&&!f.anyaPortal){q[3]=Math.max(1,q[3]);f.anyaPortal=true;line='A5Q4InitAnya';act5RefreshTown(area);}
    if(q[3]===2){
      if(!f.anyaThanked){line='A5Q4SuccessfulAnya';f.anyaThanked=true;}
      actions.push({label:'Personalize',fn:()=>act5ServiceMenu(3)});
    }
  }else if(name==='Tyrael'&&areaId==='zone132'){line='A5Q6SuccessfulTyrael';}
  else if(!['Deckard Cain','Nihlathak'].includes(name))return false;
  if(name==='Nihlathak')actions.push({label:'Gamble',fn:()=>townShop(name,null,makeGambleStock())});
  if(name==='Deckard Cain')actions.push({label:'Identify Items',fn:townIdentifyItems});
  if(f.scrollGiven&&f.anyaGift)q[2]=3;
  if(areaId==='zone109'){
    const npc=name==='Deckard Cain'?'Cain':name.replace('-',''),cls=['Ama','Sor','Nec','Pal','Bar','Dru','Ass'][hero.cls];
    const intros=f.introductions??={};
    if(!line&&!intros[npc]){
      const special=npc+'Act5Intro'+cls+'Gossip1';
      line=ACT5_QUEST_LINES[special]?special:npc+'Act5IntroGossip1';intros[npc]=true;
    }
    const gossip=Object.entries(ACT5_QUEST_LINES).filter(([key,value])=>
      (key.startsWith(npc+'Gossip')||key.startsWith(npc+'Act5Gossip'))&&(value.cls===undefined||value.cls===hero.cls));
    if(gossip.length)actions.push({topic:true,label:'Gossip',fn:()=>act5StartSpeech(name,gossip[Math.floor(Math.random()*gossip.length)][0])});
    for(let i=0;i<6;i++){
      if(!q[i]||q[i]===3)continue;
      let stage=q[i]===2?'Successful':i===2&&f.anyaFound?'FoundAnya':'EarlyReturn';
      if(stage==='EarlyReturn'&&LATER_QUESTS[5][i][1]!==name)stage='AfterInit';
      const topic='A5Q'+(i+1)+stage+npc;
      if(ACT5_QUEST_LINES[topic])actions.push({topic:true,label:LATER_QUESTS[5][i][0],fn:()=>act5StartSpeech(name,topic)});
    }
  }
  townMenu(name,'',actions,()=>{if(line)act5StartSpeech(name,line);});save();return true;
}
function act5Interaction(o){
  const q=laterQuests(5),f=act5Flags();
  if(o.act5Action==='rescuePortal'||o.cageKey)return true;
  if(o.act5Action==='thaw'){
    if(f.anyaThawed)return true;
    q[2]=Math.max(1,q[2]);f.anyaFound=true;
    if(removeCarried('ice')){f.anyaThawed=true;q[2]=2;area.objects=area.objects.filter(x=>x!==o);}
    else act5StartSpeech('Anya','A5Q3FoundAnyaAnya');
  }else if(o.act5Action==='altar'){
    if(q[4]===3||area.act5TrialKills)return true;
    if(startAct5Ancients(area)){area.act5TrialKills=new Set();q[4]=1;act5StartSpeech('Ancients','AncientsAct5IntroGossip1');}
  }else if(o.act5Action==='finish'){
    if(q[5]!==3)return true;
    f.endPortalUsed=true;enterArea('zone109',null);save();playCinematic(6,()=>{});return true;
  }else if(o.type==='npc')return act5Conversation(o.id||o.name);
  else if(o.type==='exit'){
    if(o.to==='zone128'&&areaId==='zone120'&&q[4]!==3){tell(ACT5_QUEST_STRINGS.qstsa5q53);return true;}
    if(o.to==='zone132'&&areaId==='zone131'&&!area.act5Throne?.complete){tell(ACT5_QUEST_STRINGS.qstsa5q62b);return true;}
    if(o.act5TemplePortal){
      if(act5TemplePortalOpen())enterArea(o.to,areaId);
      return true;
    }
    return false;
  }else return false;
  save();return true;
}
function act5BarbarianActive(){return !!merc&&hero.rogueProfile?.type==='barbarian';}
function act5MercRow(profile){
  const rows=ACT5_MERCENARIES.filter(row=>Number(row.Id)===profile.variant);
  return rows.filter(r=>Number(r.Level)<=profile.level).pop()||rows[0];
}
function act5BarbarianRoster(){
  const offers=[24,25].map(variant=>{
    const level=Math.min(hero.level,Math.max(28,hero.level-1)),name=ACT5_MERC_NAMES[Math.floor(Math.random()*ACT5_MERC_NAMES.length)];
    const profile={type:'barbarian',name,variant,level,xp:0},row=act5MercRow(profile);
    return {profile,price:Math.floor(Number(row.Gold)*(1+.15*Math.max(0,level-Number(row.Level))))};
  });
  panel('Hire a Barbarian',offers.map((offer,i)=>'<button data-hire-barbarian="'+i+'">'+esc(offer.profile.name)+' · Level '+offer.profile.level+' · '+offer.price+' gold</button>').join(''));
  for(const b of $$('[data-hire-barbarian]'))b.onclick=()=>hireRogue(offers[Number(b.dataset.hireBarbarian)]);
}
function act5MercAttack(a,target,row,up){
  if(dist(a,target)>=80||!enemyMissileLineClear(a,target,1)||!originalPetHitCheck(a,target))return;
  const chance=i=>Number(row['Chance'+i])+Math.floor(up*Number(row['ChancePerLvl'+i])/4);
  const roll=Math.random()*(Number(row.DefaultChance)+chance(1)+chance(2));
  const skill=roll<chance(1)?1:roll<chance(1)+chance(2)?2:0;
  const rank=skill?Number(row['Level'+skill])+Math.floor(up*Number(row['LvlPerLvl'+skill])/32):0;
  const behavior=skill?originalSkillBehavior(row['Skill'+skill],rank,{}):null;
  if(skill===2&&!target.boss)target.stun=Math.max(target.stun||0,behavior.elementDurationSeconds||0);
  const calc=behavior?.calculations||[];
  hit(target,allyMeleeDamage(a)*(1+(calc[0]||0)/100)+(skill===1?(calc[1]||0):0),'physical',false,a);
  if(skill===1&&target.hp>0){
    const len=dist(a,target)||1;
    moveTo(target,target.x+30*(target.x-a.x)/len,target.y+30*(target.y-a.y)/len);
  }
}
function act5JournalText(i,state){
  const f=act5Flags(),s=ACT5_QUEST_STRINGS;
  if(state===3)return 'Quest completed.';
  if(!state)return '';
  if(i===0)return state===2?s.qsta5q13:s.qsta5q12;
  if(i===1){
    const count=world.zone111?.act5FreedSoldiers||0;
    return state===2?s.qstsa5q23:count?s.qstsa5q22.replace('%d',15-count):s.qstsa5q21;
  }
  if(i===2)return f.anyaThawed?(!f.scrollGiven?s.qstsa5q34:s.qstsa5q35):campaignOwns('ice')?s.qstsa5q33:f.anyaFound?s.qstsa5q32:s.qstsa5q31;
  if(i===3)return state===2?s.qstsa5q43a:hero.visited.includes('zone121')?s.qstsa5q42a:s.qstsa5q41;
  if(i===4)return world.zone120?.act5TrialKills?s.qstsa5q53:areaId==='zone120'?s.qstsa5q52:s.qstsa5q51;
  return areaId==='zone132'?s.qstsa5q62a:areaId==='zone131'?s.qstsa5q62b:s.qstsa5q61a;
}
function act5SpawnCaptives(a,key,p){
  // InitFunction62 makes up to 25 placement attempts around the cage marker.
  const occupied=new Set();
  for(let n=0;n<25&&occupied.size<5;n++){
    const dx=n===0?0:((n-1)%5)-2,dy=n===0?0:Math.floor((n-1)/5)-2;
    const pos=nativeNearestFloor(a,{x:p.x+dx*a.navCell,y:p.y+dy*a.navCell}),cell=pos.x+','+pos.y;
    if(occupied.has(cell))continue;
    occupied.add(cell);
    const soldier=act5AddNpc(a,'Barbarian Captive',pos);
    soldier.cageKey=key;
  }
}
function act5MoveCaptive(soldier,dt){
  const portal=soldier.escapePortal,dx=portal.x-soldier.x,dy=portal.y-soldier.y,d=Math.hypot(dx,dy);
  if(d<=area.navCell/2){
    area.objects=area.objects.filter(o=>o!==soldier);
    if(!area.objects.some(o=>o.escapePortal===portal))area.objects=area.objects.filter(o=>o!==portal);
    return;
  }
  const step=Math.min(d,dt*80);
  soldier.walking=true;townFace(soldier,portal);
  soldier.x+=dx*step/d;soldier.y+=dy*step/d;
}
