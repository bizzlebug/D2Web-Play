// Original DS1 object placements and GI/BP object animations.
const TRISTRAM_RESCUE_CLASSES=['amazon','sorceress','necromancer','paladin','barbarian','druid','assassin'];
const TRISTRAM_RESCUE_LINES=["Deckard Cain, go to the Rogues' camp without delay!",'Deckard Cain, get to the Rogue camp!','Deckard Cain, if you value your life, leave here immediately.','Deckard Cain, leave quickly!',"Deckard Cain, you've got to get out of here!",'Deckard Cain, leave this place!','Cain! Go to the Rogue camp.'];
const TRISTRAM_GIBBET_SECONDS=28*256/90/25;
function configureOriginalTristram(a,scene){
 const cage=scene.objects.find(o=>o.resolvedId===26||o.token==='GI');
 if(cage){
  const rescued=(hero.quests?.[2]??(hero.cain?2:0))>=2;hero.cain=rescued;
  const x=cage.x*TILE/5,y=cage.y*TILE/5;
  a.objects.push({type:'cage',name:'Deckard Cain',x,y,opened:rescued,helpAfter:1,approachPoint:nativeNearestFloor(a,{x:x+3*TILE/5,y:y+3*TILE/5})});
 }
 const body=scene.objects.find(o=>o.resolvedId===268||o.token==='BP');
 if(body)a.objects.push({type:'wirt',name:'Wirt',x:body.x*TILE/5,y:body.y*TILE/5,opened:false});
 for(const states of Object.values(ORIGINAL_TRISTRAM_ART))for(const def of Object.values(states))originalTristramImage(def.src);
 for(const sound of ['cain_act1_help','object_gibbet_drop','object_gibbet_impact',TRISTRAM_RESCUE_CLASSES[hero.cls]+'_act1_rescue_cain'])gameAudioLoad(sound);
}
function rescueOriginalCain(o){
 if(o.opened||(hero.quests?.[2]??0)>=2)return;
 o.opened=true;o.rescueAge=0;o.rescueVoice=false;o.impactPlayed=false;
 o.escape= nativeNearestFloor(area,{x:o.x+TILE/2,y:o.y+TILE/2});
 hero.cain=true;hero.quests[2]=Math.max(hero.quests[2],2);
 playGameSound('object_gibbet_drop');save();
}
function operateOriginalWirt(o){
 if(o.opened)return;
 const owned=[...hero.bag,...hero.stash,...Object.values(hero.equipment||{}),...area.drops.map(d=>d.item)].some(v=>v?.code==='leg');
 if(!owned){const item=generateItem('leg',Math.max(1,area.level),{quality:'normal',identified:true});area.drops.push({type:'drop',name:itemLabel(item),item,...nativeNearestFloor(area,{x:o.x+18,y:o.y+18})});}
 // A body is operated once per generated area, including when the player already owns the leg.
 o.opened=true;
 for(let i=0;i<8;i++){const p=nativeNearestFloor(area,{x:o.x+(i%3-1)*18,y:o.y+(Math.floor(i/3)+1)*18});area.drops.push({type:'drop',name:'Gold',gold:20+Math.floor(Math.random()*35),...p});}
 save();
}
function updateOriginalTristram(dt){
 if(areaId!=='tristram')return;
 for(const o of area.objects)if(o.type==='cage'){
  if(!o.opened){
   if(dist(hero,o)<TILE*8){o.helpAfter=(o.helpAfter??1)-dt;if(o.helpAfter<=0){o.helpAfter=playGameSound('cain_act1_help')?8:1;}}
   continue;
  }
  if(o.rescueAge===undefined)continue;
  o.rescueAge+=dt;
  if(!o.impactPlayed&&o.rescueAge>=TRISTRAM_GIBBET_SECONDS){o.impactPlayed=true;playGameSound('object_gibbet_impact');playGameSound('portal_cast');playGameSound('portal_open');}
  if(!o.rescueVoice&&o.rescueAge>=TRISTRAM_GIBBET_SECONDS+.2){o.rescueVoice=true;playGameSound(TRISTRAM_RESCUE_CLASSES[hero.cls]+'_act1_rescue_cain');tell(TRISTRAM_RESCUE_LINES[hero.cls]);}
 }
}
const originalTristramImages=new Map();
function originalTristramImage(src){let im=originalTristramImages.get(src);if(!im&&typeof Image!=='undefined'){im=new Image();im.src=src;originalTristramImages.set(src,im);}return im;}
function drawOriginalTristramObject(c,o,p){
 const age=o.rescueAge??0,kind=o.type==='wirt'?'wirt':'gibbet',opening=o.rescueAge!==undefined&&age<TRISTRAM_GIBBET_SECONDS;
 const state=opening?'opening':o.opened?'active':'idle',d=ORIGINAL_TRISTRAM_ART[kind][state],im=originalTristramImage(d.src),scale=TILE/80;
 if(im?.complete&&im.naturalWidth){
  const t=state==='idle'?clock:age,offset=d.cycle?Math.floor(t*d.frameDelta*25/256)%d.count:opening?Math.min(d.count-1,Math.floor(t*d.frameDelta*25/256)):0,frame=kind==='gibbet'&&state==='active'?29:d.start+offset;
  const x=Math.round(p.x-d.anchorX*scale),y=Math.round(p.y-d.anchorY*scale);
  c.save();c.imageSmoothingEnabled=false;
  if(!o.opened)o.nativeHovered=drawNativeHoverHighlight(c,im,frame*d.cell,0,d.cell,d.cell,x,y,d.cell*scale,d.cell*scale,o);else o.nativeHovered=false;
  c.drawImage(im,frame*d.cell,0,d.cell,d.cell,x,y,d.cell*scale,d.cell*scale);c.restore();
  if(o.nativeHovered)textAt(o.name,p.x,p.y-(kind==='gibbet'?145:34)*scale,'#d6c295');
 }
 if(o.type!=='cage'||o.rescueAge===undefined||age<TRISTRAM_GIBBET_SECONDS)return;
 const elapsed=age-TRISTRAM_GIBBET_SECONDS,walkSeconds=2,portalSeconds=4;
 if(elapsed<portalSeconds){const q=project(o.escape.x,o.escape.y);drawOriginalObject(c,q.x,q.y,'portal',{time:elapsed*1000,scale,alpha:elapsed>3?4-elapsed:1});}
 if(elapsed<walkSeconds){const t=Math.min(1,elapsed/walkSeconds),x=o.x+(o.escape.x-o.x)*t,y=o.y+(o.escape.y-o.y)*t,q=project(x,y),from=project(o.x,o.y),to=project(o.escape.x,o.escape.y),angle=Math.atan2(to.y-from.y,to.x-from.x)*180/Math.PI,angles=[135,225,315,45,90,180,270,0],direction=angles.reduce((best,v,i)=>Math.abs(((angle-v+540)%360)-180)<Math.abs(((angle-angles[best]+540)%360)-180)?i:best,0);drawOriginalNPC(c,q.x,q.y,'Deckard Cain',{mode:'walk',time:elapsed*1000,direction,scale});}
}

function originalInteractionPoint(o){return o?.type==='cage'?o.approachPoint||o:o;}

// Cairnstones missile 288 counts down from 300 at 25 frames per second.
// It opens object 60 with 140 frames remaining.
function cairnPortalReady(exit){
 return exit.stormStart==null||(clock-exit.stormStart)*25>=160;
}
function drawCairnStorm(){
 const exit=area.exits.find(e=>e.to==='tristram'&&e.stormStart!=null);
 if(!exit)return;
 const frame=Math.floor((clock-exit.stormStart)*25);
 if(frame<40||frame>=290)return;
 if(frame<260&&Math.floor(frame/10)!==exit.strikeSoundBeat){
  exit.strikeSoundBeat=Math.floor(frame/10);
  playGameSound('amazon_lightning_1',{volume:.55});
 }
 const image=originalTristramImage('assets/effects/cairn-sky.png'),scale=TILE/80;
 ctx.save();ctx.imageSmoothingEnabled=false;ctx.globalCompositeOperation='lighter';
 for(let strike=Math.max(40,frame-30+(frame%2));strike<=Math.min(frame,258);strike+=2){
  // Keep each strike fixed in the world for the lifetime of its sprites.
  const hash=n=>{const v=Math.sin(n*12.9898+hero.seed)*43758.5453;return v-Math.floor(v);};
  const angle=hash(strike)*Math.PI*2,r=Math.sqrt(hash(strike+1))*17*TILE/5;
  const x=exit.x+Math.cos(angle)*r,y=exit.y+Math.sin(angle)*r,age=frame-strike;
  const p=project(x,y);
  if(age<9&&image?.naturalWidth){
   const height=Math.max(0,280-age*70);
   ctx.drawImage(image,age%8*36,0,36,113,p.x-18*scale,p.y-(106+height)*scale,36*scale,113*scale);
  }
  if(age>=4&&age<25){
   const q=project(x+Math.cos(angle)*age*2,y+Math.sin(angle)*age*2);
   drawBossSprite(ctx,'brdeathlightninghit',q.x,q.y,(age-4)/25,Math.cos(angle),Math.sin(angle));
  }
 }
 ctx.restore();
}

const cairnHums=new Map();
function updateCairnAudio(){
 const listening=screen==='game'&&areaId==='stony'&&hero&&!hero.dead&&gameAudioReady&&!gameAudioMuted;
 const stones=listening&&hero.scrollStage===2?area.objects.filter(o=>o.type==='stone'&&hero.stones.includes(o.index)):[];
 for(const [stone,hum] of cairnHums){
  if(stones.includes(stone)&&dist(hero,stone)<12*TILE/5)continue;
  if(hum.source){hum.source.stop();hum.source.disconnect();hum.gain.disconnect();}
  cairnHums.delete(stone);
 }
 for(const stone of stones){
  const level=.24*Math.max(0,1-dist(hero,stone)/(12*TILE/5));
  if(!level)continue;
  let hum=cairnHums.get(stone);
  if(!hum){
   hum={level};cairnHums.set(stone,hum);
   gameAudioLoad('cairn_stone_'+(stone.index+1)).then(buffer=>{
    if(!buffer||cairnHums.get(stone)!==hum)return;
    const source=gameAudioContext.createBufferSource(),gain=gameAudioContext.createGain();
    source.buffer=buffer;source.loop=true;gain.gain.value=hum.level;
    source.connect(gain);gain.connect(gameAudioContext.destination);source.start();
    Object.assign(hum,{source,gain});
   });
  }
  hum.level=level;
  if(hum.gain)hum.gain.gain.setTargetAtTime(level,gameAudioContext.currentTime,.08);
 }
}
