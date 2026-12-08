// Rules shared by simulation and native player animation selection.
const ORIGINAL_PLAYER_MODE_KEYS=['death','idle','walk','run','hitRecovery','idle','walk','attack','attack2','block','cast','throw','kick','special1','special2','special3','special4','dead','sequence','knockback'];
function originalPlayerModeKey(mode){if(typeof mode==='number')return ORIGINAL_PLAYER_MODE_KEYS[mode]||'attack';return ({DT:'death',NU:'idle',WL:'walk',RN:'run',GH:'hitRecovery',A1:'attack',A2:'attack2',BL:'block',SC:'cast',TH:'throw',KK:'kick',S1:'special1',S2:'special2',S3:'special3',S4:'special4',SQ:'sequence'})[mode]||'attack';}
function originalNativeSkillRecord(name){return ORIGINAL_NATIVE_SKILL_DATA.skills[D2_SKILL_BEHAVIOR_DATA[name]?.Id]||{};}
function originalNativePlayerStates(name,type,main,off){
 if(ORIGINAL_FORM_META[name])return ORIGINAL_FORM_META[name];
 const variants=ORIGINAL_PLAYER_META[name]||{},fallback=variants[originalPlayerWeapon(name,type)]||variants[ORIGINAL_PLAYER_DEFAULTS[name]];
 if(main===undefined)return fallback;
 if(!main)return typeof originalEquipmentStates==='function'?originalEquipmentStates(name,fallback,main,off):fallback;
 const row=whirlwindWeaponRow(main),second=off?.type==='weapon'?whirlwindWeaponRow(off):null;
 let wc=row['2handed']==='1'?(row['2handedwclass']||row.wclass):row.wclass;
 if(name==='Barbarian'&&second){const a=row.wclass==='1ht',b=second.wclass==='1ht';wc=a?(b?'1jt':'1st'):(b?'1js':'1ss');}
 if(name==='Assassin'&&second&&main.weaponType==='claw'&&off.weaponType==='claw')wc='ht2';
 const states=ORIGINAL_NATIVE_WEAPON_META[name]?.[wc?.toUpperCase()]||fallback;return typeof originalEquipmentStates==='function'?originalEquipmentStates(name,states,main,off):states;
}
function originalAvailablePlayerMode(states,key){if(states[key])return key;if(key==='special2'||key==='special3'||key==='special4')return states.special1?'special1':'attack';if(key==='block')return states.hitRecovery?'hitRecovery':'idle';if(key==='run')return 'walk';return states.attack?'attack':'idle';}
function originalFormSkillError(name){
 if(name==='Attack')return null;const r=originalNativeSkillRecord(name);
 if(hero.form){if(r.restrict==='1')return null;const state=hero.form==='Werewolf'?'wolf':'bear';if(r.restrict==='2'&&[r.State1,r.State2,r.State3].includes(state))return null;return 'This skill cannot be used in '+hero.form+' form.';}
 return r.restrict==='2'?'This skill requires its shapeshift form.':null;
}
function originalSpiritStat(actor,stat){
 if(!friendlyAuraRecipient(actor))return 0;
 const names={'Oak Sage':'Oak Sage Aura','Heart of Wolverine':'Wolverine Aura','Spirit of Barbs':'Barbs Aura'};let total=0;
 for(const spirit of summons){const auraName=names[spirit.skill];if(!auraName||spirit.hp<=0)continue;const b=originalSkillBehavior(auraName,spirit.n||spirit.rank||rank(spirit.skill),hero.skills,{characterLevel:hero.level});if(b&&dist(actor,spirit)<b.radiusSubtiles*TILE/5)total+=b.auraStats.find(s=>s.stat===stat)?.value||0;}
 return total;
}
function originalBuildChargeBuff(name,n,b=combatSkill(name,n)){
 const cap=name==='Frenzy'?n:Math.max(1,b.calculations[1]||1),stacks=Math.min(cap,(hero.buffs[name]?.stacks||0)+1),charged=combatSkill(name,stacks);
 hero.buffs[name]={time:b.durationSeconds||6,stacks,auraStats:charged.auraStats};return hero.buffs[name];
}
function originalTigerBonus(){const ch=hero.chargeSkills?.['Tiger Strike'];return ch?ch.count*(combatSkill('Tiger Strike',Math.max(ch.rank,rank('Tiger Strike'))).calculations[0]||0):0;}
function originalKickDamage(name,n=rank(name)){
 const b=combatSkill(name,n),skillED=(name==='Dragon Tail'?0:b.params[1]+(n-1)*b.params[2])+originalTigerBonus();
 const attribute=Math.max(1,gearStat('str')+gearStat('dex')-20),minBase=Math.floor(attribute/4),maxBase=Math.floor(attribute/3);
 const boots=Object.values(hero.equipment||{}).find(v=>v&&itemSlot(v)==='boots'),row=D2_DATA.Armor.find(r=>r.code===boots?.code)||{};
 const nonWeapons=Object.values(hero.equipment||{}).filter(v=>v&&v.type!=='weapon'&&v.identified),property=code=>nonWeapons.flatMap(v=>v.properties||[]).filter(p=>p.code===code).reduce((s,p)=>s+(p.value||0),0);
 const kick=gearPropertyTotal('kick'),bootED=skillED+gearStat('str')*Number(row.StrBonus||0)/100+gearStat('dex')*Number(row.DexBonus||0)/100+property('dmg%')+currentAuraStat('damagepercent')+originalSpiritStat(hero,'damagepercent');
 const lo=minBase*(1+skillED/100)+(Number(row.mindam||0)+kick)*(1+bootED/100),hi=maxBase*(1+skillED/100)+(Number(row.maxdam||0)+kick)*(1+bootED/100);
 return Math.max(1,Math.floor(lo+Math.random()*(Math.max(lo,hi)-lo+1)));
}
function originalLifeSteal(target,physicalDamage,life,mana=0){
 const profile=d2MonsterXPProfile(target),row=ORIGINAL_NATIVE_SKILL_DATA.monsters[profile.baseId],drain=(row?Number(row.Drain||0):100)/100;
 const amount=Math.max(0,physicalDamage)*drain;hero.hp=Math.min(hero.maxhp,hero.hp+amount*life/100);hero.mp=Math.min(hero.maxmp,hero.mp+amount*mana/100);
}
function originalChargePhysical(target,damage){
 const charge=hero.chargeSkills?.['Fists of Fire'];if(!charge)return damage;
 const fraction=Math.min(100,3*Math.max(charge.rank,rank('Fists of Fire')))/100;hit(target,damage*fraction,'fire');return damage*(1-fraction);
}
function originalColdEffect(target,seconds,freeze=false){
 const resistance=originalMonsterResistance(target,'cold');if(resistance>=100||!(seconds>0))return;
 const row=enemyAIRow(target),effect=Number(row.coldeffect??-50);if(effect===0||freeze&&target.nativeUninterruptible)return;const duration=seconds*Math.max(0,1-resistance/100);target.slow=Math.max(target.slow||0,duration);if(freeze&&!target.boss&&!target.combatProfile?.unique&&!target.combatProfile?.champion){target.frozen=Math.max(target.frozen||0,duration);target.stun=Math.max(target.stun||0,duration);cancelEnemyAction(target);}
}
function originalSummonBaseStats(name,n,b){
 const row=ORIGINAL_NATIVE_SKILL_DATA.monsters[b.raw.summon]||Object.values(ORIGINAL_NATIVE_SKILL_DATA.monsters).find(r=>r.Id.toLowerCase()===b.raw.summon?.toLowerCase())||{};
 const level=['Summon Spirit Wolf','Summon Dire Wolf','Summon Grizzly'].includes(name)||/Shadow/.test(name)?hero.level:Math.max(1,Math.min(hero.level,n+Math.floor(.75*hero.level))),ml=ORIGINAL_NATIVE_SKILL_DATA.monsterLevels[level]||{};
 const ratio=field=>row.noRatio==='1'?1:Number(ml[field]||100)/100;
 const stats=[...b.passiveStats,...b.auraStats],stat=key=>stats.filter(s=>s.stat===key).reduce((a,s)=>a+(s.value||0),0);
 const baseHP=(Number(row.minHP||30)+Math.random()*(Number(row.maxHP||row.minHP||30)-Number(row.minHP||30)))*ratio('L-HP');
 const hp=(baseHP+stat('maxhp')/256)*(1+(b.calculations[0]||0)/100);
 let damage=rollRange(b.physicalDamage);if(!damage)damage=(Number(row.A1MinD||1)+Number(row.A1MaxD||2))/2*ratio('L-DM');
 damage=(damage+stat('item_normaldamage'))*(1+stat('damagepercent')/100);
 const fresh=['Raise Skeleton','Raise Skeletal Mage','Clay Golem','Blood Golem','Iron Golem','Fire Golem','Valkyrie'].includes(name);
 return {hp,damage,level,defense:(Number(row.AC||0)*ratio('L-AC')+stat('armorclass')+(fresh?Number(ml['L-AC']||0):0))*(1+stat('item_armor_percent')/100),attackRating:Number(row.A1TH||0)*ratio('L-TH')+stat('tohit')+(fresh?Number(ml['L-TH']||0):0),nativeResist:Object.fromEntries(['fire','cold','light','poison'].map(el=>[el,Number(row[{fire:'ResFi',cold:'ResCo',light:'ResLi',poison:'ResPo'}[el]]||0)+stat(el+'resist')]))};
}
function originalWeaponBlockChance(){const e=hero.equipment||{};return !hero.walking&&!hero.running&&e.main?.weaponType==='claw'&&e.off?.weaponType==='claw'?skillStat('Weapon Block','passive_weaponblock')/100:0;}
function originalRecoveryAnimation(blocked=false){
 if(hero.skillMotion||hero.dead||hero.hp<=0)return false;
 if(heroActionLocked()&&!blocked){const r=originalNativeSkillRecord(hero.attackSkill);if(hero.attackSkill==='Concentrate'||hero.attackSkill&&r.interrupt!=='1')return false;if(hero.activeSkill==='Concentration'&&Math.random()<(combatSkill('Concentration').params[1]||0)/100)return false;}
 const cls=hero.form||CLASS_NAMES[hero.cls],states=originalNativePlayerStates(cls,hero.weaponType,hero.equipment.main,hero.equipment.off),key=originalAvailablePlayerMode(states,blocked?'block':'hitRecovery');
 const art=states[key],record=art?.originalAnimData||ORIGINAL_PLAYER_COMBAT_TIMING[CLASS_NAMES[hero.cls]]?.[originalPlayerWeapon(CLASS_NAMES[hero.cls],hero.weaponType)]?.[key];if(!record)return false;
 const raw=blocked?gearPropertyTotal('block1')+gearPropertyTotal('block2')+gearPropertyTotal('block3'):gearPropertyTotal('balance1')+gearPropertyTotal('balance2')+gearPropertyTotal('balance3');
 if(blocked){const frame=Math.floor(clock*25);if(frame-(hero.lastBlockFrame??-1000)<=Math.floor(raw/8)+15)return false;hero.lastBlockFrame=frame;}
 const effective=Math.floor(120*raw/(120+raw)),percent=(blocked&&hero.buffs['Holy Shield']?100:50)+effective,rate=Math.max(1,Math.floor(record.rate*percent/100)),frames=Math.max(1,Math.ceil(record.frames*256/rate)-1);
 clearHeroCombatActions();hero.attackSkill=null;hero.attackKind='recovery';hero.attackStarted=clock;hero.attackDuration=frames/25;hero.actionTiming={key,record,rate,frames,startFrame:0};hero.actionUntil=clock+frames/25;hero.castCD=hero.attackCD=frames/25;hero.walking=hero.running=false;return true;
}
function originalAllyHurt(actor,amount,element='physical',context={}){
 if(actor===hero)return hurt(amount,element,context.ranged!==false,context);
 if(isOriginalShadow(actor))return shadowReceiveDamage(actor,amount,element);
 if(area.enemies.includes(actor)){hit(actor,amount,element,false,null);return;}
 const key={fire:'fire',cold:'cold',lightning:'light',poison:'poison'}[element];let resist=key?actor.nativeResist?.[key]||0:0;
 if(key){resist+=allyAuraStat(actor,{fire:'fireresist',cold:'coldresist',lightning:'lightresist',poison:'poisonresist'}[element]);if(['Raise Skeleton','Raise Skeletal Mage','Clay Golem','Blood Golem','Iron Golem','Fire Golem','Revive'].includes(actor.skill))resist+=skillStat('Summon Resist','passive_summon_resist');}
 if(area.act===4&&element==='physical')resist+=act4CurseStat(actor,'damageresist');
 actor.hp-=Math.max(0,amount)*(1-Math.min(100,Math.max(-100,resist))/100);return true;
}
function originalPetHitCheck(actor,target){
 if((actor!==merc&&!actor.originalSummon)||actor.untargetable)return true;
 const ar=(actor.attackRating||0)*(1+(allyAuraStat(actor,'item_tohit_percent')+originalSpiritStat(actor,'item_tohit_percent'))/100),def=originalMonsterDefense(target),level=actor.level||hero.level;
 const chance=Math.max(.05,Math.min(.95,2*ar/Math.max(1,ar+def)*level/Math.max(1,level+target.level)));return Math.random()<chance;
}
function originalIronGolemDrop(point){return area.drops.filter(d=>d.item?.identified&&dist(d,point)<100&&[...D2_DATA.Weapons,...D2_DATA.Armor].some(row=>row.code===d.item.code&&row.metal==='1')).sort((a,b)=>dist(a,point)-dist(b,point))[0];}
function originalThrowDamage(item,name='Double Throw',bonus=0){
 const row=whirlwindWeaponRow(item),properties=item?.properties||[],total=code=>properties.filter(p=>p.code===code).reduce((a,p)=>a+(p.value||0),0),eth=item?.ethereal?1.5:1,low=item?.quality==='inferior'?.75:1;
 let min=Math.floor(Math.floor(Number(row.minmisdam||row.mindam||1)*eth)*low*(1+total('dmg%')/100))+total('dmg-min'),max=Math.floor(Math.floor(Number(row.maxmisdam||row.maxdam||2)*eth)*low*(1+total('dmg%')/100))+total('dmg-max');
 for(const p of properties)if(p.code==='dmg-norm'){min+=p.min||0;max+=p.max||0;}
 return Math.max(1,min+Math.floor(Math.random()*(Math.max(min,max)-min+1)))*(1+(originalWeaponEnhancedDamage(item,name)+bonus)/100);
}
