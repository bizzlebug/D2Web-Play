// Actual grounded displacement drives cadence; path requests alone make no sound.
const playerFootstepStates=new WeakMap();
function playerFootstepSurface(){
 if(area.footstepSurface)return area.footstepSurface;
 if(['lut','gate','outer','inner'].includes(areaId))return 'ostone';
 if(['barracks','jail1','jail2','jail3','cathedral','cat1','cat2','cat3','cat4','crypt','mausoleum','tower','tower1','tower2','tower3','tower4','tower5','sewer1','sewer2','sewer3'].includes(areaId)||area.type==='crypt'||areaId.startsWith('sewers'))return 'istone';
 return 'dirt';
}
function playerFootstepWeight(){
 const body=hero.equipment?.body,armor=D2_DATA.Armor.find(row=>body?.code?row.code===body.code:body&&(row.name===body.base||row.name===body.name));
 const penalty=Number(armor?.speed||0);return penalty>=10?'heavy':penalty>=5?'medium':'light';
}
function updatePlayerFootsteps(origin){
 let state=playerFootstepStates.get(hero);if(!state){state={distance:0,lastX:origin.x,lastY:origin.y,region:origin.region,nextAt:0,variant:-1};playerFootstepStates.set(hero,state);}
 const travelled=Math.hypot(hero.x-origin.x,hero.y-origin.y),jump=Math.hypot(origin.x-state.lastX,origin.y-state.lastY);
 const interrupted=screen!=='game'||gameplayBlocked()||hero.dead||hero.hp<=0||!hero.walking||hero.skillMotion||origin.region!==state.region||jump>80||travelled>80;
 const stepLength=hero.running?42:36;
 // A complete gait cycle has two footfalls. Use accepted movement after collision.
 state.phase=interrupted?0:((state.phase||0)+travelled/(2*stepLength))%1;
 state.region=origin.region;state.lastX=hero.x;state.lastY=hero.y;
 if(interrupted||hero.form||!gameAudioReady||gameAudioMuted||gameAudioContext?.state!=='running'||travelled<.01){state.distance=0;return;}
 const mode=hero.running?'run':'walk',surface=playerFootstepSurface(),prefix=playerFootstepWeight()+'_'+mode+'_'+surface+'_';
 if(state.prefix!==prefix){state.prefix=prefix;for(let i=1;i<=4;i++)gameAudioLoad(prefix+i);}
 state.distance+=travelled;if(state.distance<stepLength||clock<state.nextAt)return;
 // Avoid immediate repeats; keep cadence independent of render frame rate.
 const variant=state.variant<0?Math.floor(Math.random()*4):(state.variant+1+Math.floor(Math.random()*3))%4;state.variant=variant;
 state.distance%=stepLength;state.nextAt=clock+.12;playGameSound(prefix+(variant+1));
}
