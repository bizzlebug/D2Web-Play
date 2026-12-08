// Held world actions are cancelled at every UI/focus/area boundary.
let originalLeftHeld=null;
function clearHeldActions(){originalLeftHeld=null;originalRightHeld=false;}
function holdLeftAttack(target=null,stand=false){originalLeftHeld={target,stand,repath:0};}
function basicAttackReach(ranged){return ranged?280:70;}
function updateHeldAttack(dt){
 const held=originalLeftHeld;if(!held||hero.skillMotion||gameplayBlocked()||hero.hp<=0)return;
 if(held.move){held.repath-=dt;if(worldPointerOnCanvas&&held.repath<=0){held.repath=.09;if(typeof entrancePointer!=='undefined'&&entrancePointer)mouse=unproject(entrancePointer.x*worldViewport.width/innerWidth,entrancePointer.y*worldViewport.height/innerHeight);path=findPath(mouse);interactTarget=null;}return;}
 if(held.target?.hp<=0){originalLeftHeld=null;interactTarget=null;path=[];return;}
 const target=held.target||nearestEnemy(mouse,35)||nearestEnemy(hero,70),skill=hero.leftSkill||'Attack',ranged=skill==='Attack'?['bow','crossbow'].includes(hero.weaponType):skill==='Whirlwind'||skillDef(skill)?.kind!=='melee';
 const inRange=skill==='Attack'?target&&dist(hero,target)<=basicAttackReach(ranged):ranged||target&&dist(hero,target)<70;
 if(held.stand||inRange){path=[];interactTarget=null;useLeftSkill(held.stand?mouse:target||mouse,target);return;}
 if(target){held.repath-=dt;if(held.repath<=0){held.repath=.2;path=findPath(target);interactTarget=null;}}
}
addEventListener('pointerup',e=>{if(e.button===0){if(originalLeftHeld&&!originalLeftHeld.move){path=[];interactTarget=null;}originalLeftHeld=null;}if(e.button===2)originalRightHeld=false;});
addEventListener('pointercancel',clearHeldActions);
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('visibilitychange',()=>{if(document.hidden){clearHeldActions();keys={};}});

function enemyUnderPointer(point){const cursor=project(point.x,point.y);return area.enemies.filter(e=>{if(e.hp<=0)return false;const p=project(e.x,e.y),height=originalEnemyLabelHeight(e.name)-8;return Math.abs(cursor.x-p.x)<=22&&cursor.y>=p.y-height&&cursor.y<=p.y+8;}).sort((a,b)=>(b.x+b.y)-(a.x+a.y))[0]||nearestEnemy(point,30);}

let worldPointerOnCanvas=false;
addEventListener('pointermove',e=>{worldPointerOnCanvas=e.target===canvas;});
function refreshMonsterTarget(){const el=document.querySelector('#monster-target');if(!el)return;const target=worldPointerOnCanvas&&!gameplayBlocked()&&!carriedItem?enemyUnderPointer(mouse):null;if(!target){el.hidden=true;return;}el.hidden=false;el.style.setProperty('--health',Math.max(0,target.hp/target.maxhp*100)+'%');el.classList.toggle?.('unique',!!target.boss);el.innerHTML=`<span>${esc(target.name)}</span>`;el.setAttribute('aria-label',target.name+' health '+Math.ceil(target.hp/target.maxhp*100)+' percent');}
