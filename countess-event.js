// Original chest/mist art and 25 Hz quest timings. Mist trajectories approximate
// the original client controller; server opening and gold cadence follow SrvDo18.
const countessChestImages=new Map();
function initializeCountessChest(a){
 if(a.id!=='tower5'||a.objects.some(o=>o.type==='countessChest'))return;
 const marker=a.scene.objects.find(o=>o.resolvedId===580||o.resolvedId===371);if(!marker)return;
 a.objects.push({type:'countessChest',name:'Tower Chest',x:marker.x*TILE/5,y:marker.y*TILE/5,sizeX:1,sizeY:1,open:hero.quests[3]===3,native:true});
}
function startCountessChestEvent(e){
 const chest=area.objects.find(o=>o.type==='countessChest');if(areaId!=='tower5'||!chest||chest.open||area.countessEvent||hero.quests[3]===3)return false;
 const row=ORIGINAL_COUNTESS_EVENT_ROWS.towerchestspawner;
 area.countessEvent={born:enemyAIFrame(),updated:-1,x:e.x,y:e.y,chest,seed:hash(e.id+'/tower-chest'),life:Number(row.Range),delay:Number(row.Param1),interval:4*Number(row.Param2),mistInterval:Math.max(1,Number(row.CltParam2)),particles:[],carry:666,radius:Number(row.Param3)*TILE/5};
 return true;
}
function countessChestDrop(c,drop,index){const p=nativeNearestFloor(area,{x:c.chest.x+(index%3-1)*16,y:c.chest.y+16+Math.floor(index/3)*12},hero);area.drops.push({...drop,...p});}
function openCountessQuestChest(c){
 if(c.chest.open)return;c.chest.open=true;c.chest.openedAt=clock;playGameSound(ORIGINAL_COUNTESS_AUDIO.chest[0]);
 // Quest chest rewards are separate from the Countess's six-item monster drop.
 const rng=d2Rng(c.seed),tc='Act 1 Chest B';let index=0;
 for(let i=0;i<3;i++)for(const pick of walkTreasureClass(tc,{rng,players:mode==='coop'?2:1})){if(!D2_BASES[pick.code])continue;if(pick.code==='gld'){countessChestDrop(c,{type:'drop',name:'Gold',gold:Math.max(1,area.level*3)},index++);continue;}const item=generateItem(pick.code,area.level,{rng,quality:'magic',identified:false});countessChestDrop(c,{type:'drop',name:itemLabel(item),item},index++);}
 for(const code of ['hp1','hp1','mp1','mp1']){const item=generateItem(code,area.level,{rng,quality:'normal'});countessChestDrop(c,{type:'drop',name:itemLabel(item),item},index++);}
}
function updateCountessChestEvent(){
 const c=area?.countessEvent;if(!c)return;const end=Math.min(c.life,enemyAIFrame()-c.born);
 for(let tick=c.updated+1;tick<=end;tick++){
  if(tick===c.delay&&GAME_SOUNDS.countess_mist_loop){ORIGINAL_BOSS_DEATH_SOUNDS.countess_mist_loop={variants:ORIGINAL_COUNTESS_AUDIO.mist,loop:true,fadeSeconds:.32};c.sound=deathFxSound('countess_mist_loop',c,true);}
  if(tick===c.delay)openCountessQuestChest(c);
  if(tick>=c.delay&&tick<c.life&&tick%c.mistInterval===0){
   const r=Number(ORIGINAL_COUNTESS_EVENT_ROWS.towerchestspawner.CltParam3),dx=deathFxRoll(c,2*r+1)-r,dy=deathFxRoll(c,2*r+1)-r;
   const distance=Math.hypot(dx,dy),speed=Number(ORIGINAL_COUNTESS_EVENT_ROWS.towermisttrail.Vel)*.75*TILE/5/16;
   c.particles.push({born:tick,x:c.chest.x,y:c.chest.y,dx:distance?dx/distance:0,dy:distance?dy/distance:0,speed,distance:distance*TILE/5});
  }
  const remaining=c.life-tick;if(tick>=c.delay&&remaining>0&&remaining%c.interval===0){const rng=d2Rng((c.seed+tick)>>>0),p=nativeNearestFloor(area,{x:c.chest.x+(rng()*2-1)*c.radius,y:c.chest.y+(rng()*2-1)*c.radius},hero);area.drops.push({type:'drop',name:'Gold',gold:Math.max(1,Math.floor(area.level*(1+rng()*5))),...p});}
 }c.updated=end;if(end>=c.life&&c.sound&&!c.particles.some(p=>{const age=enemyAIFrame()-c.born-p.born;return age>=0&&age<Math.min(50,Math.ceil(p.distance/(p.speed||1)));})){deathFxReleaseSound(c.sound);c.sound=null;}
}
function countessMistRenderObjects(){
 const c=area?.countessEvent;if(!c)return[];const age=enemyAIFrame()-c.born,out=[];
 for(const particle of c.particles||[]){const life=age-particle.born,travel=Math.min(50,Math.ceil(particle.distance/(particle.speed||1))),fade=Number(ORIGINAL_COUNTESS_EVENT_ROWS.towermistfade.Range)||20;if(life<0||life>=travel+fade)continue;
 const distance=Math.min(life,travel)*particle.speed,x=particle.x+particle.dx*distance,y=particle.y+particle.dy*distance;
 out.push({kind:'countessMist',x,y,sort:x+y,age:life,fadeAt:travel});
 }return out;
}
function drawCountessMist(ctx,o,p){const name=o.age<o.fadeAt?'towermisttrail':'towermistfade';drawBossSprite(ctx,name,p.x,p.y,(o.age<o.fadeAt?o.age:o.age-o.fadeAt)/25);}
function drawCountessChest(ctx,o,p){const def=ORIGINAL_COUNTESS_CHEST_ART[o.open?'opened':'closed'];let img=countessChestImages.get(def.src);if(!img){if(typeof Image==='undefined')return;img=new Image();img.src=def.src;countessChestImages.set(def.src,img);}if(!img.complete||!img.naturalWidth)return;const scale=TILE/80;ctx.save();ctx.imageSmoothingEnabled=false;ctx.drawImage(img,0,0,def.cell,def.cell,Math.round(p.x-def.anchorX*scale),Math.round(p.y-def.anchorY*scale),def.cell*scale,def.cell*scale);ctx.restore();}

function scheduleCountessDeathExplosion(e){
 if(e.name!=='The Countess'||e.countessExplosionScheduled)return;e.countessExplosionScheduled=true;
 (area.countessExplosions??=[]).push({x:e.x,y:e.y,born:enemyAIFrame()+4,seed:hash(String(e.id||e.name))});
}
function countessDeathExplosionRenderObjects(){return(area?.countessExplosions||[]).map(e=>({...e,kind:'countessExplosion',sort:e.x+e.y,age:enemyAIFrame()-e.born})).filter(e=>e.age>=0&&e.age<13);}
function drawCountessDeathExplosion(ctx,e,p){drawBossSprite(ctx,'monstercorpseexplode',p.x,p.y,e.age/25);}

function updateCountessExplosionAudio(){for(const e of area?.countessExplosions||[])if(!e.audioPlayed&&enemyAIFrame()>=e.born){e.audioPlayed=true;if(enemyAIFrame()-e.born<13){const group=ORIGINAL_COUNTESS_AUDIO.explosion;playGameSound(group[e.seed%group.length]);}}}
