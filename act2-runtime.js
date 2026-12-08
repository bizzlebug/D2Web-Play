// Act II town integration. Additional regions are registered only when playable.
Object.assign(AREA_DEFS,{lut:{name:'Lut Gholein',type:'town',level:0,wp:true,act:2}});
D2_PRESET_SCENES.lut=D2_ACT2_TOWN_SCENE;
WAYPOINTS.push('lut');
const D2_WAYPOINTS_BY_ACT=[WAYPOINTS.filter(id=>id!=='lut'),['lut']];
const D2_ACT2_QUEST_TEXT=[
 'Search the Sewers beneath Lut Gholein for Radament. Destroy him and recover the Book of Skill.',
 'Ask Cain about the Horadric Scroll. Recover the Horadric Cube, the Staff of the Kings and the Viper Amulet.',
 'Speak to Drognan about the darkness. Search the Claw Viper Temple.',
 'Search the Palace for a way to the Arcane Sanctuary.',
 'Find and destroy the Summoner. Read Horazon’s Journal.',
 'Find the true Tomb of Tal Rasha. Use the Horadric Staff to open the passage to Duriel.'
];
function campaignQuestProgress(act){
 const difficulty=act5Difficulty(),flagsKey=act===2?'act2Flags':act===5?'act5Flags':'laterFlags';
 hero.actQuests??={};
 const acts=hero.campaignQuestDifficulties??={};
 // Adopt the existing journal and reward flags on the first load of an older save.
 const bank=acts[act]??={[difficulty]:{journal:hero.actQuests[act]||Array(6).fill(0),flags:hero[flagsKey]||{}}};
 const entry=bank[difficulty]??={journal:Array(6).fill(0),flags:{}};
 hero.actQuests[act]=entry.journal;
 hero[flagsKey]=entry.flags;
 return entry;
}
function act2QuestStates(){return campaignQuestProgress(2).journal;}
function goldenBirdLife(){
 const bank=hero.campaignQuestDifficulties?.[3];
 return bank?20*Object.values(bank).filter(entry=>entry.journal[0]===3).length:hero.actQuests?.[3]?.[0]===3?20:0;
}
function currentTown(){if(area?.act===5)return 'zone109';if(area?.act===4)return 'zone103';if(area?.act===3)return 'docks';return (AREA_DEFS[areaId]?.act||1)===2?'lut':'camp';}
function configureAct2Town(a){
 const names={warriv2:'Warriv',atma:'Atma',drognan:'Drognan',fara:'Fara',greiz:'Greiz',elzix:'Elzix',lysander:'Lysander',meshif1:'Meshif',geglash:'Geglash',cain2:'Deckard Cain'};
 a.objects=[];a.decor=[];
 for(const o of a.scene.objects){
  const p={x:o.x*TILE/5,y:o.y*TILE/5},name=names[o.resolvedPlace];
  if(name){a.objects.push({...p,id:name,name,type:'npc',zone:'lut',artName:name==='Warriv'?'Warriv Act II':name,...placedTownRoute(a,o)});continue;}
  if(o.type!==2||o.resolvedId===121||o.resolvedId===122)continue;
  const kind='act2-object-'+o.resolvedId;
  if(o.resolvedId===267)a.objects.push({...p,type:'stash',name:'Private Stash',landmarkKind:kind});
  else if(o.resolvedId===156)a.objects.push({...p,type:'waypoint',name:'Waypoint',nativeFloor:true,landmarkKind:kind});
  else if(ORIGINAL_LANDMARK_META[kind])a.decor.push({...p,kind});
 }
 const warriv=a.objects.find(o=>o.id==='Warriv');
 a.spawn=nativeNearestFloor(a,{x:warriv.x+TILE,y:warriv.y+TILE},hero);
 // Until the adjoining regions are built, do not generate generic fallback exits.
 const trap=a.scene.objects.find(o=>o.resolvedId===74);a.exits=trap?[{...nativeNearestFloor(a,{x:trap.x*TILE/5,y:trap.y*TILE/5},hero),type:'exit',to:'sewer1',name:'Sewers Level 1',native:true,passage:'trap'}]:[];a.enemies=[];
 const dock=a.scene.warps?.find(w=>a.scene.nativeLevel&&w.slot===3)||a.scene.hidden.find(t=>t.orientation===10&&((t.raw>>>20)&63)===3);
 if(dock)a.exits.push({...nativeNearestFloor(a,{x:dock.x*TILE,y:dock.y*TILE},hero),type:'exit',to:'sewer1',name:'Sewers Level 1',passage:'dock',native:true,dockDoor:{x:dock.x,y:dock.y}});
 campaignTownExits(a);
}
function travelAct2Town(){
 if(hero.quests[5]<2)return false;
 const arrive=()=>withOriginalLoading(()=>{
  hero.currentAct=2;act2QuestStates();portal=null;
  if(!hero.waypoints.includes('lut'))hero.waypoints.push('lut');
  enterArea('lut',null);save();return true;
 });
 return hero.waypoints.includes('lut')?arrive():playCinematic(1,arrive);
}
function act2VendorStock(name){return Object.hasOwn(ACT23_COMBAT.vendors,name)?regularVendorStock(name):null;}
function talkAct2(name){
 if(areaId!=='lut')return false;
 if(name==='Kaelan'){townSay(name,campaignFlags().palaceOpen?'admit':'refuse',false);return true;}
 if(name==='Palace Guard'){tell(campaignFlags().palaceOpen?'You may pass.':'You may not enter the palace.');return true;}
 if(name==='Jerhyn'&&campaignFlags().jerhynIntroduced&&!campaignFlags().palaceOpen&&act2QuestStates()[2]!==3){tell('The palace guards bar your way.');return true;}
 const q=act2QuestStates(),actions=[];const campaignLine=campaignTownProgress(name,actions);
 if(name==='Warriv')actions.push({label:'Go West',fn:()=>{hero.currentAct=1;portal=null;enterArea('camp',null);save();}});
 const stage=q[0]===0?'init':q[0]>=2?'successful':hero.visited.includes('sewer1')?'early':'after';
 const atmaHandoff=name==='Atma'&&[0,2].includes(q[0]);
 if(name==='Atma'){
  if(q[0]===0)q[0]=1;else if(q[0]===2){q[0]=3;hero.act2Flags??={};hero.act2Flags.atmaDiscount=true;}

 }
 const scrollIndex=name==='Deckard Cain'?hero.bag.findIndex(item=>item.code==='tr1'):-1;
 const translate=scrollIndex>=0&&!hero.act2Flags?.scrollTranslated;
 if(translate){
  hero.bag.splice(scrollIndex,1);
  hero.act2Flags??={};hero.act2Flags.scrollTranslated=true;
  q[1]=Math.max(1,q[1]);
 }
 const lines=ACT2_DIALOGUE[name];
 if(q[0]>0&&q[0]<3&&lines?.[stage])actions.push({topic:true,label:D2_ACT2_QUESTS[0].name,fn:()=>townSay(name,stage)});
 if(Object.hasOwn(ACT23_COMBAT.vendors,name))actions.push({label:'Trade',fn:()=>townShop(name)});
 if(name==='Fara')actions.push({label:'Repair',fn:()=>{repairEquippedItems();closePanel();}});
 if(name==='Elzix')actions.push({label:'Gamble',fn:()=>townShop(name,null,makeGambleStock())});
 if(name==='Deckard Cain')actions.push({label:'Identify Items',fn:townIdentifyItems});
 if(name==='Fara'){hero.hp=hero.maxhp;hero.mp=hero.maxmp;hero.st=hero.maxst;}
 save();meters();townMenu(name,'',actions,translate?()=>townSay(name,'staffScroll'):campaignLine?()=>townSay(name,campaignLine):atmaHandoff?()=>townSay(name,stage):null);return true;
}

ORIGINAL_ROOF_POP_DATA["act2/town/lutw.ds1"]={"popPad": 0, "pops": [{"x": 24, "y": 3, "width": 7, "height": 7, "index": 1, "style": 8}, {"x": 10, "y": 27, "width": 4, "height": 5, "index": 2, "style": 13}, {"x": 15, "y": 33, "width": 3, "height": 3, "index": 2, "style": 13}]};
ORIGINAL_AUTOMAP_DATA.levels.lut={id:40,type:"2 Town"};
ORIGINAL_AUTOMAP_DATA.rules.push(...[{"levelType":"2 Town","orientation":0,"tileName":"fl","style":26,"startSequence":4,"endSequence":4,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":26,"startSequence":9,"endSequence":9,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":26,"startSequence":17,"endSequence":17,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":26,"startSequence":20,"endSequence":20,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":26,"startSequence":33,"endSequence":33,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":26,"startSequence":41,"endSequence":41,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":26,"startSequence":44,"endSequence":44,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":27,"startSequence":5,"endSequence":5,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":27,"startSequence":7,"endSequence":7,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":27,"startSequence":14,"endSequence":14,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":27,"startSequence":19,"endSequence":19,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":27,"startSequence":23,"endSequence":23,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":27,"startSequence":33,"endSequence":33,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":27,"startSequence":37,"endSequence":37,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":27,"startSequence":45,"endSequence":45,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":27,"startSequence":48,"endSequence":48,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":28,"startSequence":6,"endSequence":6,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":28,"startSequence":10,"endSequence":10,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":28,"startSequence":13,"endSequence":13,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":28,"startSequence":16,"endSequence":16,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":28,"startSequence":23,"endSequence":23,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":28,"startSequence":28,"endSequence":28,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":28,"startSequence":36,"endSequence":36,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":28,"startSequence":39,"endSequence":39,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":28,"startSequence":45,"endSequence":45,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":28,"startSequence":50,"endSequence":50,"cells":[257,258,259]},{"levelType":"2 Town","orientation":0,"tileName":"fl","style":28,"startSequence":57,"endSequence":57,"cells":[257,258,259]}]);

function configureAct2MapGeometry(a){
 if(a.act!==2)return;
 if(a.scene.navigation?.objectsApplied)return;
 applyAct2ObjectCollision(a.scene.objects,D2_ACT2_OBJECT_COLLISION,a.navCols,a.navRows,a.navGrid,a.nativeCollisionFlags);
 a.navigationRegions?.clear();
}
