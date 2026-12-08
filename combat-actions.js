// Actions resolve on the original animation event, not on the pointer-down frame.
let heroCombatActions=[],heroCombatGeneration=0,heroCombatResolvingAt=null;
function clearHeroCombatActions(){if(hero?.channelAction)stopOriginalChannel();heroCombatActions=[];heroCombatGeneration++;heroCombatResolvingAt=null;if(hero)hero.actionUntil=0;}
function heroActionLocked(){return heroCombatActions.length>0||clock<(hero.actionUntil||0);}
function queueHeroCombatAction(delay,resolve){heroCombatActions.push({at:(heroCombatResolvingAt??clock)+Math.max(0,delay),resolve});}
function updateHeroCombatActions(){
 const generation=heroCombatGeneration;
 while(generation===heroCombatGeneration){let index=-1;for(let i=0;i<heroCombatActions.length;i++)if(heroCombatActions[i].at<=clock+1e-8&&(index<0||heroCombatActions[i].at<heroCombatActions[index].at))index=i;if(index<0)break;const [a]=heroCombatActions.splice(index,1);if(hero.hp<=0||hero.dead){clearHeroCombatActions();break;}const previous=heroCombatResolvingAt;heroCombatResolvingAt=a.at;try{a.resolve();}finally{heroCombatResolvingAt=generation===heroCombatGeneration?previous:null;}}
}
function originalWeaponIAS(item){return item?.identified===false?0:(item?.properties||[]).filter(p=>['swing1','swing2','swing3'].includes(p.code)).reduce((n,p)=>n+(Number(p.value)||0),0);}
function originalPlayerAttackBaseRate(record){if(!hero.form)return record.rate;const weapon=hero.equipment.main;let ticks=19;if(weapon){const human=originalNativePlayerStates(CLASS_NAMES[hero.cls],hero.weaponType,weapon,hero.equipment.off),r=human.attack?.originalAnimData||ORIGINAL_PLAYER_COMBAT_TIMING[CLASS_NAMES[hero.cls]]?.[originalPlayerWeapon(CLASS_NAMES[hero.cls],hero.weaponType)]?.attack;const wsm=Number(whirlwindWeaponRow(weapon).speed||0),rate=r?Math.trunc(r.rate*(100-wsm+originalWeaponIAS(weapon))/100):0;ticks=r?(rate>0?Math.trunc(r.frames*256/rate):0):45;}return ticks>0?Math.trunc(record.frames*256/ticks):record.rate;}
function originalPlayerActionTiming(name='Attack'){
 const cls=hero.form||CLASS_NAMES[hero.cls],states=originalNativePlayerStates(cls,hero.weaponType,hero.equipment.main,hero.equipment.off),native=originalNativeSkillRecord(name),raw=D2_SKILL_BEHAVIOR_DATA[name];
 let mode=native.anim||'A1',transition=mode==='SQ'?(native.seqtrans||'A1'):mode;
 if(hero.form){if(transition==='TH')transition='A1';if(transition==='KK')transition='S4';}
 const key=originalAvailablePlayerMode(states,originalPlayerModeKey(transition)),art=states[key];
 const oldStates=ORIGINAL_PLAYER_COMBAT_TIMING[CLASS_NAMES[hero.cls]]?.[originalPlayerWeapon(CLASS_NAMES[hero.cls],hero.weaponType)]||{};
 const record=art?.originalAnimData||oldStates[key]||oldStates[key==='special1'?'smite':key]||oldStates.attack;
 if(!record)return {duration:.4,eventTime:.2,frames:10,rate:256,key};
 const sequence=hero.form?null:ORIGINAL_PLAYER_SEQUENCES[native.seqnum||ORIGINAL_SKILL_SEQUENCE_IDS[raw?.Id]]?.[record.record.slice(4)];
 const casting=mode==='SC'||mode==='SQ'&&native.seqtrans==='SC',attackRate=mode==='A1'||mode==='A2'||mode==='TH'||mode==='KK'||native.UseAttackRate==='1';
 const offWeapon=hero.equipment.off?.type==='weapon'?hero.equipment.off:null;
 const itemSpeed=casting?gearPropertyTotal('cast1')+gearPropertyTotal('cast2')+gearPropertyTotal('cast3'):attackRate?gearPropertyTotal('swing1')+gearPropertyTotal('swing2')+gearPropertyTotal('swing3')-originalWeaponIAS(offWeapon):0;
 const effective=Math.floor(120*itemSpeed/(120+itemSpeed)),weaponRow=whirlwindWeaponRow(hero.equipment.main);
 const skillSpeed=(area?.act===4?act4CurseStat(hero,'attackrate'):0)+(name==='Double Swing'?(combatSkill(name).calculations[2]||0):0)+buffStat('Burst of Speed','attackrate')+buffStat('Frenzy','attackrate')+currentAuraStat('attackrate')+(hero.form?skillStat(hero.form,'attackrate','auraStats'):0);
 const weaponSpeed=offWeapon?Math.trunc((Number(weaponRow.speed||0)+Number(whirlwindWeaponRow(offWeapon).speed||0))/2):Number(weaponRow.speed||0);
 const percent=casting?Math.min(175,100+effective):attackRate?Math.max(15,Math.min(175,100+effective+skillSpeed-weaponSpeed-(mode==='SQ'?30:0))):100;
 const baseRate=attackRate?originalPlayerAttackBaseRate(record):record.rate,rate=Math.max(1,Math.min(32767,Math.floor(baseRate*percent/100)));
 const startFrame=!hero.form&&['attack','attack2'].includes(key)&&[0,1].includes(hero.cls)?(['1HS','1HT','STF','2HS','2HT'].some(w=>record.record.endsWith(w))?2:record.record.endsWith('HTH')?1:0):0;
 const frames=Math.max(1,Math.ceil(((sequence?.frames||record.frames)-(sequence?0:startFrame))*256/rate)-(sequence?0:1));
 const actionEvent=type=>type===1||type===2||type===4;
 const eventTimes=sequence?sequence.steps.flatMap((step,i)=>actionEvent(step.event)?[Math.ceil(i*256/rate)/25]:[]):[];
 const eventFrame=record.eventFrame??record.events?.find(e=>actionEvent(e.type))?.frame??Math.floor(record.frames/2);
 return {duration:frames/25,eventTime:eventTimes[0]??Math.min(frames,Math.ceil(Math.max(0,eventFrame-startFrame)*256/rate))/25,eventTimes,frames,rate,baseRate,itemSpeed,weaponSpeed,record,sequence,startFrame,key};
}
function startHeroCombatAction(name,target,kind){
 if(target&&area.enemies.includes(target))hero.lastCombatTargetId=target.id;if(hero.channelAction&&hero.channelAction.name!==name)stopOriginalChannel();shadowOwnerTarget=target;hero.attackSkill=name==='Attack'?null:name;beginAttackAnimation(hero,target,kind);
 const timing=originalPlayerActionTiming(name);if(name==='Berserk'){const b=combatSkill(name);hero.buffs.Berserk={time:b.durationSeconds||.4};}hero.attackDuration=timing.duration;hero.actionTiming=timing;
 hero.actionUntil=clock+timing.duration;hero.attackCD=hero.castCD=timing.duration;
 hero.walking=false;hero.running=false;return timing;
}
function originalRepeatCycle(timing,percent,elapsedTicks=Math.round(timing.eventTime*25)){
 const startFrame=Math.max(0,Math.trunc((100-percent)*elapsedTicks/100)),rate=timing.rate;
 const count=timing.sequence?.frames||timing.record.frames,markers=timing.sequence?timing.sequence.steps.map(s=>s.event):Array.from({length:count},(_,i)=>timing.record.events.find(e=>e.frame===i)?.type||0);
 let tick=0,index=startFrame-1,eventTick=null;
 for(let frame=startFrame*256+rate;frame<count*256;frame+=rate){tick++;while(index<=Math.floor(frame/256)){if(index>=0&&[1,2,4].includes(markers[index])&&eventTick===null)eventTick=tick;index++;}}
 return {startFrame,eventTime:(eventTick??Math.max(1,tick))/25,duration:(Math.max(1,tick)+1)/25};
}
function rewindHeroCombatVisual(timing,cycle){hero.actionTiming={...timing,startFrame:cycle.startFrame};hero.attackStarted=heroCombatResolvingAt??clock;hero.attackDuration=cycle.duration;}

// Server startup/action rules are native; held breath requests retain the browser's two-tick policy.
function originalChannelMana(name,n){const r=D2_SKILL_BEHAVIOR_DATA[name];return Math.max((Number(r.mana||0)+(n-1)*Number(r.lvlmana||0))*2**Number(r.manashift||0)/256,Number(r.minmana||0));}
function stopOriginalChannel(){if(hero)hero.channelAction=null;for(const a of originalSpellEntities)if(a.kind==='breath')a.life=0;}
function originalChannelFrame(){return Math.floor(clock*25+1e-7);}
function emitOriginalChannel(a,frame){
 const cost=originalChannelMana(a.name,a.n);if(hero.mp<cost&&!act5CurseActive(hero,'Blood Mana')){stopOriginalChannel();return false;}
 if(!paySkillMana(cost)){stopOriginalChannel();return false;}playSkillSound(a.name);castOriginalSkill({...a,point:a.point,p:a.point,e:nearestEnemy(a.point,100)});
 // Skill emission does not restart the full startup sequence.
 const marker=a.timing.sequence?.steps.findIndex(s=>[1,2,4].includes(s.event))??a.timing.record.eventFrame;
 rewindHeroCombatVisual(a.timing,{startFrame:Math.max(0,marker-1),duration:2/25});
 hero.actionUntil=clock+2/25;hero.attackCD=hero.castCD=2/25;
 if(a.name==='Blade Fury')a.nextBlade=frame+Math.max(1,Number(d2BehaviorFormula(D2_SKILL_BEHAVIOR_DATA[a.name].prgcalc1,a.name,a.n,hero.skills)||5)-1);
 else{const breath=originalSpellEntities.find(e=>e.kind==='breath'&&e.name===a.name);if(breath)breath.life=2/25;}
 meters();return true;
}
function requestOriginalChannel(point,name){
 const a=hero.channelAction;if(!a||a.name!==name)return false;
 const frame=originalChannelFrame();if(frame>a.expires){hero.channelAction=null;return false;}
 a.point={x:point.x,y:point.y};if(!a.ready||frame<a.nextRequest)return true;
 a.expires=frame+(name==='Blade Fury'?7:6);
 a.nextRequest=frame+(name==='Blade Fury'?1:2);
 if(name==='Blade Fury'&&frame<=a.nextBlade)return true;
 emitOriginalChannel(a,frame);return true;
}
function startOriginalChannel(c){
 const {name,n,point}=c,raw=D2_SKILL_BEHAVIOR_DATA[name],cost=originalChannelMana(name,n),blade=name==='Blade Fury';
 if(!act5CurseActive(hero,'Blood Mana') && hero.mp<Math.max(Number(raw.startmana||0),blade?0:cost))return tell('Not enough mana.');
 if(!blade&&!paySkillMana(cost))return;
 const timing=startHeroCombatAction(name,point,originalSkillAttackKind(name)),frame=originalChannelFrame();
 const a=hero.channelAction={...c,point:{x:point.x,y:point.y},timing,ready:false,expires:frame+(blade?21:20),nextRequest:Infinity,nextBlade:-1};
 queueHeroCombatAction(timing.eventTime,()=>{
  if(hero.channelAction!==a)return;
  const eventFrame=Math.round((heroCombatResolvingAt??clock)*25);a.ready=true;a.nextRequest=eventFrame+(blade?1:2);
  // First Inferno/Arctic Do only arms its native param1. Blade Fury emits at its action event.
  if(blade)emitOriginalChannel(a,eventFrame);
 });meters();
}
