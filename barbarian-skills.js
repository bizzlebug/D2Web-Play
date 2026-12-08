// Verified Barbarian server rules; world movement/collision remains a browser adapter.
function originalBarbarianAiTarget(e){if(!e)return false;const kind=d2MonsterXPProfile(e).kind;return e&&e.hp>0&&!e.boss&&!['unique','champion','superunique'].includes(kind)&&enemyAIRow(e).switchai==='1'&&!e.converted;}
function originalBarbarianNextTarget(previous){const targets=area.enemies.filter(e=>e.hp>0&&dist(hero,e)<75),index=area.enemies.indexOf(previous);return targets.find(e=>area.enemies.indexOf(e)>index)||targets[0]||null;}
function originalThrowingWeapon(v){if(!v||v.type!=='weapon')return false;const base=D2_BASES[v.code];return base?d2Type(base,'thro')&&!d2Type(base,'tpot'):['javelin','throwingknife','throwingaxe'].includes(v.weaponType)||/throwing/i.test(v.base||'');}
function consumeOriginalThrow(v){if(!originalThrowingWeapon(v)||Number.isFinite(v.quantity)&&v.quantity<=0)return false;if(Number.isFinite(v.quantity))v.quantity--;return true;}
function originalFindPotion(corpse,b,rng=Math.random){const roll=Math.floor(rng()*100),act=AREA_DEFS[areaId]?.act||1,code=roll<b.params[3]?'mp'+(act===1?2:act===2||act===3?3:4):roll<b.params[3]+b.params[4]?(act<=2?'rvs':'rvl'):'hp'+(act===1?2:act<=3?3:4),item=generateItem(code,corpse.level||hero.level,{quality:'normal',identified:true});return {type:'drop',item,name:item.name,x:corpse.x,y:corpse.y};}
function startOriginalBarbarianLeap(c,b){
 const {name,n,e,point}=c;let target=name==='Leap Attack'&&e?e:point,dx=target.x-hero.x,dy=target.y-hero.y,d=Math.hypot(dx,dy),limit=name==='Leap'?b.radiusSubtiles*TILE/5:Infinity;
 if(d>limit){dx*=limit/d;dy*=limit/d;d=limit;}let aim={x:hero.x+dx,y:hero.y+dy};if(name==='Leap Attack'&&e&&d>35){aim.x-=dx/d*32;aim.y-=dy/d*32;}
 const dest=nearestFloor(area,aim);if(dist(hero,dest)<2||name==='Leap'&&dist(hero,dest)>limit+TILE/10||!enemyMissileLineClear(hero,dest)){hero.mp+=c.cost||0;return true;}
 hero.skillMotion={name,n,from:{x:hero.x,y:hero.y},to:dest,time:0,duration:Math.max(.4,hero.actionTiming?.duration||.65),target:e,behavior:b};path=[];interactTarget=null;return true;
}
function resolveOriginalBarbarianLanding(m){
 const b=m.behavior||combatSkill(m.name,m.n);
 if(m.name==='Leap'){const radius=(b.calculations[0]||0)*TILE/5;for(const e of area.enemies)if(e.hp>0&&dist(hero,e)<radius+actorRadius(e))knockback(e,25);return;}
 const e=m.target?.hp>0&&dist(hero,m.target)<75?m.target:nearestEnemy(hero,75);if(!e||!originalHitCheck(e,'Leap Attack'))return;
 const item=hero.equipment.main,damage=originalCriticalDamage(weaponDamage(item,'Leap Attack',b.calculations[0]||0),item,'Leap Attack');hit(e,damage,'physical');itemHitEffects(e,damage,item);originalWeaponElementEffects(e);e.stun=0;
}
function applyOriginalAllyWarcry(ally,name,n,b){
 ally.shoutBuffs??={};const old=ally.shoutBuffs[name];if(name==='Battle Orders'){const before=1+(old?.auraStats.find(s=>s.stat==='item_maxhp_percent')?.value||0)/100,after=1+(b.auraStats.find(s=>s.stat==='item_maxhp_percent')?.value||0)/100;ally.maxhp=ally.maxhp/before*after;ally.hp=ally.hp/before*after;}ally.shoutBuffs[name]={time:b.durationSeconds,auraStats:b.auraStats.map(s=>({...s})),rank:n};
}
let originalBarbarianWaves=[];
function startOriginalBarbarianWave(name,n,b){const r=D2_SKILL_MISSILES[b.raw.srvmissilea];if(!r)return;const motion=populationMissileMotion(r);originalBarbarianWaves.push({name,n,b,x:hero.x,y:hero.y,level:hero.level,area,age:0,previous:0,life:motion.life,speed:motion.speed,hit:new Set([hero])});}
function updateOriginalBarbarianWaves(dt){
 for(const w of originalBarbarianWaves){if(w.area!==area)continue;w.age=Math.min(w.life,w.age+dt);const radius=w.age*w.speed,friendly=BARBARIAN_SHOUT_BUFFS.includes(w.name),units=friendly?[partner,merc,...summons].filter(a=>a&&a.hp>0&&!a.trap&&!a.boneBarrier&&!a.untargetable):area.enemies.filter(e=>e.hp>0);
  for(const a of units){const distance=dist(w,a),padding=actorRadius(a);if(w.hit.has(a)||distance>radius+padding||distance<w.previous-padding||!enemyMissileLineClear(w,a))continue;w.hit.add(a);
   if(friendly)applyOriginalAllyWarcry(a,w.name,w.n,w.b);
   else if(w.name==='Howl'){if(originalBarbarianAiTarget(a)&&w.level+w.n+w.b.params[2]>a.level){a.fleeSource=hero;a.flee=(w.b.params[5]+(w.n-1)*w.b.params[6])/25;if(a.enemyAction)cancelEnemyAction(a);}}
   else if(w.name==='Battle Cry')a.curse={name:w.name,rank:w.n,time:w.b.durationSeconds};
   else if(w.name==='War Cry'){hit(a,rollRange(w.b.physicalDamage),'physical');if(!a.boss)a.stun=(w.b.params[1]+(w.n-1)*w.b.params[2])/25;}
  }w.previous=radius;
 }originalBarbarianWaves=originalBarbarianWaves.filter(w=>w.area===area&&w.age<w.life);
}

function startOriginalGrimWard(c,b){if(!originalCorpseAvailable(c.corpse,'Grim Ward'))return true;const corpse=c.corpse,size=ORIGINAL_GRIM_WARD_SIZES[d2MonsterXPProfile(corpse).baseId]||'medium',key='grimward'+size,start=ORIGINAL_GRIM_WARD_ART[key+'start'].range/25,active=(b.calculations[0]||0)/25,stop=ORIGINAL_GRIM_WARD_ART[key+'stop'].range/25;corpse.used=true;corpse.hidden=true;effects.push({x:corpse.x,y:corpse.y,type:'ward',name:'Grim Ward',wardKey:key,life:start+active+stop,max:start+active+stop,activeStart:start,activeEnd:start+active,radius:b.radiusSubtiles*TILE/5,fearDuration:b.durationSeconds,tick:0});return true;}
function updateOriginalGrimWard(f,dt){const age=f.max-f.life;if(age<f.activeStart||age>=f.activeEnd)return;f.tick-=dt;if(f.tick>0)return;f.tick=ORIGINAL_GRIM_WARD_ART[f.wardKey].pulse/25;for(const e of area.enemies)if(originalBarbarianAiTarget(e)&&dist(e,f)<f.radius&&enemyMissileLineClear(f,e)){e.fleeSource=f;e.flee=Math.max(e.flee||0,f.fearDuration);if(e.enemyAction)cancelEnemyAction(e);}}
const originalGrimWardImages=new Map();
function drawOriginalGrimWard(c,f,p){const age=f.max-f.life,phase=age<f.activeStart?'start':age>=f.activeEnd?'stop':'',d=ORIGINAL_GRIM_WARD_ART[f.wardKey+phase];if(!d)return;let image=originalGrimWardImages.get(d.src);if(!image){image=new Image();image.src=d.src;originalGrimWardImages.set(d.src,image);}if(!image.complete||!image.naturalWidth)return;const elapsed=phase==='stop'?age-f.activeEnd:phase==='start'?age:age-f.activeStart,frame=phase?Math.min(d.frames-1,Math.floor(elapsed*25)):Math.floor(elapsed*25)%d.frames,scale=TILE/80;c.save();c.imageSmoothingEnabled=false;c.drawImage(image,frame*d.cell,0,d.cell,d.cell,p.x-d.anchorX*scale,p.y-d.anchorY*scale,d.cell*scale,d.cell*scale);c.restore();}
