// Original camp DS1 route nodes; NPCs stop to face the interacting player.
let townConversation=null,townSpeech=null,townTrade=null;
const TOWN_ROUTE_ANCHORS={'Charsi':[94,27],'Gheed':[95,87],'Akara':[192,16],'Warriv':[126,45],'Kashya':[153,46]};
const TOWN_VELOCITIES={'Akara':1,'Kashya':3,'Warriv':3,'Charsi':4,'Gheed':4,'Deckard Cain':2};
function townNpc(name){return area?.objects.find(o=>o.type==='npc'&&o.id===name);}
function townFace(o,target){const p=project(o.x,o.y),q=project(target.x,target.y);o.facingAngle=Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI;}
function placedTownRoute(a,marker){
 const source=nativePopSource(a.scene.rooms?.find(r=>r.ds1)?.ds1||a.scene.source);
 const route=LATER_TOWN_PATHS[source]?.find(p=>p.x===marker.x&&p.y===marker.y);
 const row=D2_DATA.MonStats.find(r=>r.Id===marker.resolvedPlace);
 return {townRoute:route?.points.map(([x,y,action])=>({x:x*a.navCell+(a.regionOffset?.x||0),y:y*a.navCell+(a.regionOffset?.y||0),action}))||[],townVelocity:Number(row?.Velocity||0)};
}
function updateTownNPCs(dt){
 if(!area?.objects)return;
 for(const o of area.objects.filter(o=>o.type==='npc')){
  if(o.cageKey){if(o.escapePortal)act5MoveCaptive(o,dt);continue;}
  if(townConversation===o.id){o.walking=false;townFace(o,hero);continue;}
  const anchor=TOWN_ROUTE_ANCHORS[o.id];if(!anchor&&!o.townRoute?.length)continue;
  if(!o.townRoute){const route=D2_PRESET_SCENES.camp.paths.find(p=>p.x===anchor[0]&&p.y===anchor[1]),off=world.camp?.regionOffset||{x:0,y:0};o.townRoute=route?.points.map(p=>({x:p[0]*TILE/5+off.x,y:p[1]*TILE/5+off.y,action:p[2]}))||[];o.townNext=clock+1+Math.random()*3;}
  if(o.townDestination){const p=o.townArrival||o.townDestination,d=dist(o,p);const speed=(o.townVelocity??TOWN_VELOCITIES[o.id]??2)*TILE/5;const arrivalDistance=o.townVelocity===undefined?3:Math.min(3,speed*dt);if(d<=arrivalDistance){if(actorTerrainPassable(o,p.x,p.y)){o.x=p.x;o.y=p.y;}o.walking=false;o.townDestination=null;o.townArrival=null;o.townPath=null;if(o.id==='Charsi'&&p.action===4)o.facingAngle=0;o.townMode=p.action===4?'skill1':p.action===5?'skill2':'idle';o.townModeAt=clock;const art=ORIGINAL_NPC_META[ORIGINAL_NPC_NAMES[o.id]]?.[o.townMode];o.townNext=clock+(art?art.frames*256/(art.rate||256)/25:p.action===2?3:1);continue;}if(!o.townPath){o.townPath=findPath(p,o);o.townArrival={...(o.townPath.at(-1)||nativeNearestFloor(area,p,o)),action:p.action};}let goal=o.townPath?.[0]||o.townArrival;if(dist(o,goal)<3){o.townPath.shift();goal=o.townPath[0]||o.townArrival;}const distance=dist(o,goal)||1;townFace(o,goal);o.walking=true;const step=Math.min(distance,speed*dt),x=o.x+(goal.x-o.x)/distance*step,y=o.y+(goal.y-o.y)/distance*step,before={x:o.x,y:o.y};moveTo(o,x,y);if(dist(o,before)<.01){o.townDestination=null;o.townArrival=null;o.townPath=null;o.walking=false;o.townNext=clock+.4;}continue;}
  if(clock<(o.townNext||0)||!o.townRoute.length)continue;
  o.townNext=clock+8/25;o.townMode='idle';
  if(o.townVelocity!==undefined)o.townNode=((o.townNode??-1)+1)%o.townRoute.length;
  else if(Math.random()<.66)o.townNode=Math.floor(Math.random()*o.townRoute.length);
  const node=o.townRoute[o.townNode||0];o.townDestination=node;o.townArrival=null;o.townPath=null;
 }
}
function drawTownNPC(c,o,x,y){
 const angles=[135,225,315,45,90,180,270,0],angle=o.facingAngle??90;let dir=0,best=Infinity;angles.forEach((v,i)=>{const d=Math.abs(((angle-v+540)%360)-180);if(d<best){dir=i;best=d;}});
 const mode=o.walking?'walk':townConversation===o.id?'idle':o.townMode||'idle';
 const anchor=townNpcWorkAnchor(o);if(anchor){const p=project(anchor.x,anchor.y);x=p.x;y=p.y;}const drawn=drawOriginalNPC(c,x,y,o.artName||o.id,{scale:.8,time:(clock-(o.townModeAt||0))*1000,direction:dir,mode,hoverTarget:o});if(drawn)drawCampQuestBubble(c,o,x,y);return drawn;
}
function stopTownSpeech(){if(townSpeech?.audio){townSpeech.audio.pause();townSpeech.audio.src='';}townSpeech=null;document.querySelector('.town-speech')?.remove();const menu=document.querySelector('.town-menu');if(menu)menu.style.visibility='visible';}
function closeTownInteraction(){
 if(areaId==='zone132' && townConversation==='Tyrael')act5OpenEndPortal();
 if(areaId==='zone109' && townConversation==='Larzuk' && act5Flags().larzukSpoken){
  const regular=area.scene.objects.find(m=>act5ObjectId(m)===543),npc=townNpc('Larzuk');
  if(regular&&npc)Object.assign(npc,act5MarkerPosition(area,regular));
 }
 if(areaId==='lut'&&(townConversation==='Jerhyn'||townConversation==='Drognan')&&(hero.act2Flags?.jerhynIntroduced||hero.act2Flags?.palaceOpen)){
  const guard=area.objects.find(o=>o.id==='Kaelan');
  if(guard?.openPost&&hero.act2Flags?.palaceOpen){
   guard.x=guard.openPost.x+(area.regionOffset?.x||0);guard.y=guard.openPost.y+(area.regionOffset?.y||0);
  }
  const npc=area.objects.find(o=>o.id==='Jerhyn');
  if(npc?.palaceLocal){npc.x=npc.palaceLocal.x+(area.regionOffset?.x||0);npc.y=npc.palaceLocal.y+(area.regionOffset?.y||0);}
 }
 stopTownSpeech();townConversation=null;townTrade=null;}
function townMenu(name,intro,actions,onOpen=null){
 townConversation=name;townTrade=null;stopTownSpeech();
 // Dialogue pauses simulation before the next movement reset. Stop the arrival pose now.
 path=[];interactTarget=null;keys={};clearHeldActions();hero.walking=false;hero.running=false;
 const o=townNpc(name);if(o){stopCampNpcWork(o);o.walking=false;o.townDestination=null;o.townArrival=null;o.townPath=null;townFace(o,hero);}
 const questTopics=(AREA_DEFS[areaId]?.act||1)===1&&areaId!=='lut'&&typeof ORIGINAL_TOWN_DIALOGUE!=='undefined'?(ORIGINAL_TOWN_DIALOGUE[name]?.quest||[]):[],questMap={1:0,2:1,3:4,4:2,5:3,6:5},topics=[];
 for(const q of [1,2,4,5,3,6]){const index=questMap[q],state=hero.quests[index];if(state>0&&state<3&&questTopics.some(l=>l.nativeQuestNumber===q))topics.push({label:QUEST_DATA[index].name,fn:()=>townSay(name,'quest',true,q)});}
 topics.push(...actions.filter(a=>a.topic));
 if(area?.act!==4 && area?.act!==5 && (areaId==='docks'?KURAST_DIALOGUE:areaId==='lut'?ACT2_DIALOGUE:ORIGINAL_TOWN_DIALOGUE)[name]?.gossip?.length)topics.push({label:'Gossip',fn:()=>townSay(name,'gossip')});
 const services=actions.filter(a=>!a.topic).map(a=>({...a,label:a.label.startsWith('Repair equipment')?'Repair':a.label}));
 if(topics.length)services.push({label:'Talk',fn:()=>showEntries([...topics,{label:'Back',fn:()=>showEntries(services)}])});
 services.push({label:'Cancel',fn:()=>closePanel()});
 function showEntries(entries){
 panel(name,`<nav class="town-options" aria-label="${esc(name)} services">${entries.map((a,i)=>`<button data-npc-action="${i}">${originalBitmapText(a.label,16)}</button>`).join('')}</nav>`,'town-menu');
 townConversation=name;$$('[data-npc-action]').forEach(b=>b.onclick=()=>entries[+b.dataset.npcAction].fn());
 if(o){const p=project(o.x,o.y),menu=$('.town-menu');menu.style.position='fixed';menu.style.left=Math.max(120,Math.min(innerWidth-120,p.x/worldViewport.width*innerWidth))+'px';menu.style.top=Math.max(menu.offsetHeight+12,Math.min(innerHeight-120,p.y/worldViewport.height*innerHeight-50))+'px';menu.style.transform='translate(-50%,-100%)';}
 }
 showEntries(services);
 if(onOpen){onOpen();return;}
 if(areaId==='lut'){
  hero.townIntroductions??={};
  if(!hero.townIntroductions['lut:'+name]&&ACT2_DIALOGUE[name]?.intro?.length){
   hero.townIntroductions['lut:'+name]=true;save();townSay(name,'intro');
  }
  return;
 }hero.townIntroductions??={};if(name==='Flavie')townSay(name,'warning',true);else if(!hero.townIntroductions[name]&&(ORIGINAL_TOWN_DIALOGUE[name]?.intro||[]).length){hero.townIntroductions[name]=true;save();townSay(name,'intro',true);}else townSay(name,'greeting',false);
}
function townSay(name,kind='intro',show=true,quest=null,stageOverride=null){
 stopTownSpeech();const lines=(areaId==='docks'?KURAST_DIALOGUE:areaId==='lut'?ACT2_DIALOGUE:ORIGINAL_TOWN_DIALOGUE)[name];let list=(areaId!=='docks'&&ACT2_CAMPAIGN_DIALOGUE[name]?.[kind])||lines?.[kind]||[];
 if(kind==='intro'){const suffix=({0:'ama',1:'sor',2:'nec',3:'pal',4:'bar'})[hero.cls],special=list.find(l=>l.id.endsWith('_'+suffix));list=special?[special]:list.filter(l=>!/_intro_/.test(l.id));}
 if(kind==='warning'&&hero.quests[0]>=2)list=list.filter(l=>l.id!=='rogue_complete_akara');
 if(quest!=null){const state=hero.quests[({1:0,2:1,3:4,4:2,5:3,6:5})[quest]],stage=stageOverride||(state===3?'after':state===2?'success':'init');list=list.filter(l=>l.nativeQuestNumber===quest);const exact=list.filter(l=>l.questStage===stage);if(exact.length)list=exact;}
 const line=list[Math.floor(Math.random()*list.length)];if(!line)return;
 townPlaySpeech(name,line,show);
}
function townPlaySpeech(name,line,show){
 stopTownSpeech();townSpeech={line,name};if(show){toast.textContent='';clearTimeout(tell.timer);const menu=document.querySelector('.town-menu');if(menu)menu.style.visibility='hidden';const el=document.createElement('section');el.className='town-speech';el.setAttribute('aria-label',name+' dialogue');el.innerHTML=`<div class="town-speech-scroll"><p>${townSpeechMarkup(line.text)}</p></div><button aria-label="Close dialogue">×</button>`;ui.append(el);el.querySelector('button').onclick=stopTownSpeech;townStartSpeechScroll(el,townSpeech);}
 if(!gameAudioMuted&&typeof Audio!=='undefined'){const audio=new Audio(line.audio);audio.volume=line.volume??.8;townSpeech.audio=audio;audio.play().catch(()=>{});audio.onended=()=>{if(townSpeech?.audio===audio)townSpeech.audio=null;};}
}
function townSpeechPosition(npc,panelWidth,panelHeight,viewportWidth,viewportHeight){const p=project(npc.x,npc.y),x=p.x/worldViewport.width*viewportWidth,y=p.y/worldViewport.height*viewportHeight;return {left:Math.max(panelWidth/2+8,Math.min(viewportWidth-panelWidth/2-8,x)),bottom:Math.max(panelHeight+8,Math.min(viewportHeight-110,y-66))};}
function townSpeechOffset(elapsedMilliseconds,speed){return 112-Math.floor(Math.floor(Math.max(0,elapsedMilliseconds)/4)*speed/1024);}
function townStartSpeechScroll(el,speech){
 const viewport=el.querySelector('.town-speech-scroll'),content=viewport.querySelector('p'),now=()=>typeof performance!=='undefined'?performance.now():Date.now(),start=now(),speed=speech.line.speed||8;
 const update=()=>{if(townSpeech!==speech||!el.isConnected)return;const npc=speech.anchor||townNpc(speech.name);if(npc){const p=townSpeechPosition(npc,el.offsetWidth,el.offsetHeight,innerWidth,innerHeight);el.style.left=p.left+'px';el.style.top=p.bottom+'px';}const elapsed=now()-start,offset=townSpeechOffset(elapsed,speed);content.style.transform='translateY('+offset+'px)';if(offset+content.offsetHeight<0&&elapsed>speech.line.duration*1000){stopTownSpeech();return;}requestAnimationFrame(update);};requestAnimationFrame(update);
}
const GAMBLE_BASE_CODES=["amu","rin","hax","axe","2ax","mpi","wax","lax","bax","btx","gax","gix","clb","spc","mac","mst","fla","whm","mau","gma","ssd","scm","sbr","flc","crs","bsd","lsd","wsd","2hs","clm","gis","bsw","flb","gsd","dgr","dir","kri","bld","spr","tri","brn","spt","pik","bar","vou","scy","pax","hal","wsc","sbw","hbw","lbw","cbw","sbb","lbb","swb","lwb","lxb","mxb","hxb","rxb","cap","skp","hlm","fhl","ghm","crn","msk","qui","lea","hla","stu","rng","scl","chn","brs","spl","plt","fld","gth","ful","aar","ltp","buc","sml","lrg","kit","tow","gts","lgl","vgl","mgl","tgl","hgl","lbt","vbt","mbt","tbt","hbt","lbl","vbl","mbl","tbl","hbl","bhm","bsh","spk","tkf","tax","bkf","bal","jav","pil","ssp","glv","tsp","ktr","wrb","axf","ces","clw","btl","skr","ci0","ci1"];
const TOWN_VENDOR_STOCK={"Akara":[["wnd",4,6,7,9,1,0],["ywn",1,2,1,1,1,0],["scp",2,4,2,4,1,0],["sst",5,9,5,9,1,0],["lst",2,3,1,2,1,0],["vps",2,4,0,0,255,1],["yps",2,4,0,0,255,1],["wms",1,2,0,0,255,1],["tbk",0,2,0,0,255,1],["ibk",0,2,0,0,255,1],["tsc",11,17,0,0,255,1],["isc",11,17,0,0,255,1],["key",1,2,1,2,255,1],["hp1",1,1,0,0,255,1],["mp1",1,1,0,0,255,1]],"Charsi":[["hax",0,1,0,1,1,0],["axe",1,1,1,1,1,0],["lax",1,1,1,1,1,0],["spc",0,1,0,1,1,0],["mac",0,1,0,1,1,0],["ssd",1,1,0,1,1,0],["scm",1,1,1,1,1,0],["sbr",1,1,1,1,1,0],["2hs",1,1,1,1,1,0],["dgr",1,1,1,1,1,0],["dir",0,1,0,1,1,0],["tkf",1,2,0,0,255,0],["tax",1,1,0,0,255,0],["jav",2,3,0,0,255,0],["spr",1,1,1,1,1,0],["bar",1,1,1,1,1,0],["sbw",1,1,1,1,1,0],["hbw",1,1,1,1,1,0],["lxb",0,1,0,1,1,0],["ktr",1,2,0,1,1,0],["wrb",1,1,0,1,1,0],["cap",1,1,1,1,5,0],["skp",1,1,1,1,10,0],["qui",1,1,1,1,5,0],["lea",1,1,1,1,10,0],["hla",1,1,1,1,15,0],["stu",1,1,1,1,20,0],["rng",0,1,0,1,255,0],["buc",1,1,1,1,3,0],["sml",1,1,1,1,5,0],["lrg",0,1,0,1,10,0],["lgl",1,1,1,1,3,0],["vgl",0,1,0,1,5,0],["mgl",0,1,0,0,10,0],["lbt",1,1,1,1,1,0],["vbt",0,1,0,1,1,0],["mbt",0,1,0,0,1,0],["lbl",1,1,1,1,1,0],["vbl",0,1,0,1,1,0],["mbl",0,1,0,0,1,0],["aqv",3,5,0,0,255,1],["cqv",2,4,0,0,255,1]],"Gheed":[["hax",1,1,0,0,255,0],["axe",1,1,1,1,20,0],["2ax",0,0,1,1,30,0],["lax",1,1,1,1,20,0],["bax",1,1,1,1,20,0],["clb",1,1,1,1,20,0],["spc",1,1,1,1,20,0],["mac",1,1,1,1,20,0],["ssd",1,1,1,1,20,0],["scm",1,1,1,1,20,0],["dgr",1,1,1,1,20,0],["tkf",1,2,0,0,20,0],["tax",1,2,0,0,20,0],["jav",1,2,0,0,20,0],["pil",1,1,0,0,20,0],["ssp",0,0,1,2,30,0],["spr",1,1,1,1,20,0],["tri",1,1,1,1,20,0],["bar",1,1,1,1,20,0],["hbw",0,1,1,1,20,0],["lbw",1,1,1,1,20,0],["ktr",1,1,0,0,255,0],["wrb",0,0,1,1,1,0],["cap",0,1,0,1,1,0],["skp",0,1,0,1,1,0],["hlm",0,1,0,1,1,0],["qui",0,1,0,1,1,0],["lea",0,1,0,1,1,0],["hla",0,1,0,1,1,0],["stu",0,1,0,1,1,0],["buc",0,1,0,1,1,0],["sml",0,1,0,1,1,0],["lrg",0,1,0,1,1,0],["lgl",1,1,0,1,1,0],["vgl",0,1,0,1,1,0],["lbt",1,1,0,1,1,0],["vbt",0,1,0,1,1,0],["lbl",1,1,0,1,1,0],["vbl",0,1,0,1,1,0],["aqv",1,3,0,0,255,1],["cqv",2,4,0,0,255,1],["key",5,9,5,9,255,1]]};
const townStockCache=new WeakMap();
function gamblePrice(base){
 const level=hero.level, exceptional=D2_BASES[base.ubercode],elite=D2_BASES[base.ultracode];
 const weight=(row,factor)=>row?Math.max(0,(level-Number(row.level))*factor+1):0;
 const v=weight(exceptional,50),e=weight(elite,25),stack=Math.max(1,Math.floor((D2N(base.minstack)+D2N(base.maxstack))/2));
 const weighted=Math.floor((v*D2N(exceptional?.cost)+e*D2N(elite?.cost)+(10000-v-e)*stack*D2N(base.cost))/10000);
 const l=Math.max(5,level),q=D2N(base.level);
 const price=base.code==='rin'?50000:base.code==='amu'?63000:Math.floor((Math.floor((2*l+1)/3)+20)*(weighted+Math.trunc(250*(l+Math.max(0,q-45)-Math.floor(q/2))/3))/15);
 return price-Math.trunc(price*gearPropertyTotal('cheap')/100);
}
function makeGambleStock(){
 const stock=[];
 for(let i=0;i<14;i++){
  const level=Math.max(5,Math.min(99,hero.level-5+d2Rand(Math.random,10)));
  const pool=GAMBLE_BASE_CODES.filter(code=>D2_BASES[code]&&D2N(D2_BASES[code].level)<=level&&!['rin','amu'].includes(code));
  const code=i===0?'rin':i===1?'amu':pool[d2Rand(Math.random,pool.length)],base=D2_BASES[code];
  const preview={code,base:D2S(base.namestr||base.name),name:D2S(base.namestr||base.name),width:D2N(base.invwidth),height:D2N(base.invheight),identified:false};
  stock.push([code,gamblePrice(base),base.table,preview,{level}]);
 }
 return stock;
}
function rollGamble(code,level,rng=Math.random){
 const base=D2_BASES[code];
 for(const [upgrade,factor] of [[base.ultracode,.33],[base.ubercode,.9]]){
  const row=D2_BASES[upgrade];
  if(row&&upgrade!==code&&rng()*100<Math.max(0,(level-D2N(row.level))*factor+1)){code=upgrade;break;}
 }
 const roll=d2Rand(rng,2000),quality=roll<1?'unique':roll<3?'set':roll<203?'rare':'magic';
 return generateItem(code,level,{quality,identified:true,vendor:true,rng});
}
function townIdentifyItems(){
 const items=hero.bag.filter(item=>item.identified===false);
 const cost=hero.cain||hero.quests[2]>=2?0:100*items.length;
 if(cost&&!pay(cost))return;
 for(const item of items)item.identified=true;
 save();closePanel();
}
function townReviveService(actions){
 if(!merc||merc.hp>0||!hero.rogueProfile)return;
 actions.push({label:'Resurrect '+merc.name+' ('+rogueRevivePrice()+' gold)',fn:()=>{
  if(merc.hp<=0&&pay(rogueRevivePrice())){restoreRogue(true);save();closePanel();}
 }});
}
function regularVendorStock(name){
 let cache=townStockCache.get(world);if(!cache){cache={};townStockCache.set(world,cache);}
 if(cache[name]){
  for(const entry of cache[name])entry[1]=itemSellPrice(entry[3],name,true);
  return cache[name];
 }
 const stock=[],level=Math.min(act5Difficulty()?99:[0,12,20,28,36,45][area?.act||1],hero.level+5);
 for(const [code,min,max,magicMin,magicMax,magicLevel,permanent] of TOWN_VENDOR_STOCK[name]){
  const base=D2_BASES[code];if(!base||D2N(base.level)>level)continue;
  for(const [quality,low,high] of [['normal',min,max],['magic',magicMin,magicMax]]){
   if(!high||(quality==='magic'&&level<magicLevel))continue;
   const count=permanent?1:low+d2Rand(Math.random,high-low+1);
   for(let i=0;i<count;i++){
    const item=['isc','tsc','ibk','tbk'].includes(code)?townVendorItem(code):generateItem(code,level,{quality,identified:true,vendor:true});
    stock.push([code,itemSellPrice(item,name,true),base.table,item,null,!!permanent]);
   }
  }
 }
 return cache[name]=stock;
}
function townVendorItem(code){if(code==='hp1'||code==='mp1')return potionItem(code==='hp1'?'life':'mana');if(['tsc','isc','tbk','ibk'].includes(code))return scrollItem(['isc','ibk'].includes(code)?'identify':'portal',['tbk','ibk'].includes(code),5);return generateItem(code,Math.max(1,Math.min(12,hero.level+5)),{quality:'normal',identified:true});}
function townBuy(name,entry,event={},presentedItem=null,stock=null){
 if(stock&&!stock.includes(entry))return;const [code,price]=entry;if(event.shiftKey&&['tsc','isc'].includes(code)){const kind=code==='isc'?'identify':'portal',book=hero.bag.find(v=>isTome(v)&&scrollKind(v)===kind&&scrollUnits(v)<20);if(!book)return tell('Carry a matching tome with room for more scrolls.');const count=Math.min(20-scrollUnits(book),Math.floor(hero.gold/price));if(!count)return tell('Not enough gold.');hero.gold-=count*price;book.quantity=scrollUnits(book)+count;}
 else{if(hero.gold<price)return tell('Not enough gold.');if(entry[4]&&!bagFits([...hero.bag,presentedItem]))return overburdened();const item=entry[4]?rollGamble(code,entry[4].level):entry[5]?structuredClone(presentedItem):presentedItem||townVendorItem(code);if(!receiveItem(item,false))return;hero.gold-=price;if(stock&&!entry[5])stock.splice(stock.indexOf(entry),1);}
 save();meters();townShop(name,townTrade?.tab,stock);playGameSound('item');
}
function townShop(name,tab=null,sessionStock=null){
 stopTownSpeech();const stock=sessionStock||act2VendorStock(name)||regularVendorStock(name);tab=tab||'Misc';if(!stock.some(x=>x[2]===tab))tab=stock[0]?.[2]||tab;
 inventoryPanel(false);const modalEl=$('.modal'),sheet=$('.d2-inventory');modalEl.classList.add('town-trade-modal');sheet.classList.add('town-trade-inventory');panelKind='trade';townConversation=name;townTrade={name,tab,mode:townTrade?.mode||'buy'};cancelCarriedItem();
 const tabs=['Armor','Weapons','Misc'],entries=stock.map((x,i)=>({x,i})).filter(v=>v.x[2]===tab),items=entries.map(v=>({...v,item:v.x[3]&&typeof v.x[3]==='object'?v.x[3]:townVendorItem(v.x[0])}));let col=0,row=0;
 const vendor=document.createElement('section');vendor.className='town-vendor';vendor.setAttribute('aria-label',name+' trade');vendor.innerHTML=`<nav class="vendor-tabs">${tabs.map((t,i)=>`<button data-vendor-tab="${t}" aria-pressed="${t===tab}" style="background-image:url('assets/ui/town/buyselltabs-${i+(t===tab?0:4)}.png')">${esc(t)}</button>`).join('')}</nav><div class="vendor-grid">${items.map(({x,i,item})=>{const [w,h]=itemSize(item);if(col+w>10){col=0;row+=4;}const cx=col;col+=w;return `<button class="vendor-item" data-vendor-buy="${i}" style="grid-column:${cx+1}/span ${w};grid-row:${row+1}/span ${h}" aria-label="Buy ${esc(itemLabel(item))}, ${x[1]} gold">${itemIcon(item)}</button>`}).join('')}</div><div class="vendor-gold">${hero.gold.toLocaleString()}</div><button class="vendor-buy-mode" aria-label="Buy items"></button><button class="vendor-sell-mode" aria-label="Sell items"></button><button class="vendor-repair-all" aria-label="Repair all equipment"></button><button class="vendor-exit" aria-label="Close trade"></button><div class="vendor-tooltip" role="tooltip" hidden></div>`;
 modalEl.append(vendor);vendor.querySelector('.vendor-buy-mode').onclick=()=>{townTrade.mode='buy';vendor.querySelector('.vendor-buy-mode').setAttribute('aria-pressed','true');vendor.querySelector('.vendor-sell-mode').setAttribute('aria-pressed','false');};vendor.querySelector('.vendor-sell-mode').onclick=()=>{townTrade.mode='sell';vendor.querySelector('.vendor-buy-mode').setAttribute('aria-pressed','false');vendor.querySelector('.vendor-sell-mode').setAttribute('aria-pressed','true');tell('Click an inventory item to sell it.');};vendor.querySelector('.vendor-repair-all').onclick=()=>{if(!['Charsi','Fara','Hratli','Halbu','Larzuk'].includes(name))return tell('Visit the blacksmith for repairs.');if(repairEquippedItems())townShop(name,tab,stock);};vendor.querySelector('.vendor-exit').onclick=closePanel;vendor.querySelectorAll('[data-vendor-tab]').forEach(b=>b.onclick=()=>townShop(name,b.dataset.vendorTab,stock));
 const tip=vendor.querySelector('.vendor-tooltip');vendor.querySelectorAll('[data-vendor-buy]').forEach(b=>{const i=+b.dataset.vendorBuy,v=items.find(x=>x.i===i);b.onclick=e=>townBuy(name,stock[i],e,v.item,TOWN_VENDOR_STOCK[name]?stock:null);b.oncontextmenu=e=>{e.preventDefault();townBuy(name,stock[i],e,v.item,TOWN_VENDOR_STOCK[name]?stock:null)};b.onmouseenter=()=>{resetOriginalItemTooltip(tip);tip.innerHTML=v.x[4]?esc(v.item.base)+'<br>Cost: '+v.x[1]+' gold':originalItemTooltip(v.item,{cost:v.x[1]});tip.hidden=false;positionOriginalItemTooltip(tip,b.getBoundingClientRect())};b.onmouseleave=()=>tip.hidden=true;});
 // The original trade screen keeps equipment and backpack on the right.
 sheet.querySelectorAll('[data-bag]').forEach(b=>{b.onclick=e=>{e.preventDefault();e.stopPropagation();const item=hero.bag[+b.dataset.bag];if(!item)return;if(townTrade.mode!=='sell'&&!e.ctrlKey&&e.type!=='contextmenu'){tell('Right-click an item to sell it, or select the Sell button first.');return;}const price=itemSellPrice(item,name);hero.bag.splice(+b.dataset.bag,1);hero.gold+=price;save();meters();townShop(name,tab,stock);playGameSound('item');};b.onpointerdown=null;b.oncontextmenu=b.onclick;b.setAttribute('aria-label','Sell '+itemLabel(hero.bag[+b.dataset.bag])+', '+itemSellPrice(hero.bag[+b.dataset.bag],name)+' gold');});
}

function townSpeechMarkup(text){
 const font=ORIGINAL_FONT_META.formal11,width=text=>[...text].reduce((sum,c)=>sum+(font.advance[c.charCodeAt(0)]||font.advance[63]),0);
 return text.split(/\r?\n/).map(line=>{const rows=[];let current='';for(const word of line.trim().split(/\s+/)){if(current&&width(current+' '+word)>293){rows.push(current);current=word;}else current+=(current?' ':'')+word;}rows.push(current);return rows.map(row=>'<span class="town-speech-line">'+(row?originalBitmapText(row,'formal11'):'&nbsp;')+'</span>').join('');}).join('');
}
