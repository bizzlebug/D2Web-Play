// Keep visual states and the combat effects which own them on the same targets.
const HOSTILE_PALADIN_AURAS=new Set(['Holy Fire','Holy Freeze','Holy Shock','Sanctuary','Conviction']);
const SELF_ONLY_PALADIN_AURAS=new Set(['Holy Fire','Holy Freeze','Holy Shock','Sanctuary','Conviction','Redemption']);
function originalActorPoisoned(a){return !!(a&&a.hp>0&&!a.dead&&((a.poisonTime>0&&a.poison>0)||(a.bossPoison?.rate>0&&a.bossPoison.until>enemyAIFrame())));}
function resetActorMovement(){for(const a of [hero,partner,merc,...summons,...area.enemies].filter(Boolean)){a.walking=false;a.running=false;}}
let actorAuraCache=null;
function activePaladinAura(){const name=hero?.activeSkill;if(!name||skillDef(name)?.kind!=='aura'||rank(name)<=0||hero.dead||hero.hp<=0)return null;const n=rank(name);if(actorAuraCache?.hero===hero&&actorAuraCache.clock===clock&&actorAuraCache.name===name&&actorAuraCache.rank===n&&actorAuraCache.skills===hero.skills)return actorAuraCache;return actorAuraCache={hero,clock,name,rank:n,skills:hero.skills,behavior:combatSkill(name,n)};}
function auraContains(a,aura=activePaladinAura()){return !!(a&&a.hp>0&&aura&&dist(a,hero)<(aura.behavior.radiusSubtiles||0)*TILE/5);}
function friendlyAuraRecipient(a){return !!(a&&a.hp>0&&!a.trap&&!a.boneBarrier&&!a.untargetable&&(a===hero||a===partner||a===merc||summons.includes(a)));}
function allyAuraStat(a,stat){const aura=activePaladinAura();if(!friendlyAuraRecipient(a))return 0;return ((!aura||SELF_ONLY_PALADIN_AURAS.has(aura.name)||!auraContains(a,aura))?0:aura.behavior.auraStats.find(s=>s.stat===stat)?.value||0)+itemAuraRecipientStat(a,stat)+guardAuraStat(a,stat);}
function enemyAuraStat(a,stat){const aura=activePaladinAura();if(!area.enemies.includes(a)||a.converted>0)return 0;return ((!aura||!['Holy Freeze','Conviction'].includes(aura.name)||!auraContains(a,aura))?0:aura.behavior.auraStats.find(s=>s.stat===stat)?.value||0)+itemAuraRecipientStat(a,stat,true);}
function allyMovementMultiplier(a){return campaignChillMultiplier(a)*(1+allyAuraStat(a,'velocitypercent')/100);}
function allyMeleeDamage(a){return (a.damage||7)*(1+(allyAuraStat(a,'damagepercent')+originalSpiritStat(a,'damagepercent'))/100);}
function actorVisualStates(a){
 const states=new Set(),add=name=>{if(name)states.add(name);};
 if(!a||a.hp<=0||typeof ORIGINAL_SKILL_STATES==='undefined')return [];
 const buffs=a===hero||isOriginalShadow(a)?{...a.shoutBuffs,...a.buffs}:a.shoutBuffs;
 for(const [name,buff]of Object.entries(buffs||{}))if(buff.time>0)add(ORIGINAL_SKILL_STATES[name]?.source);
 const aura=activePaladinAura();
 if(area.act===4||act5Difficulty()){for(const owner of act4AuraSources()){if(owner.hp<=0||owner.converted||dist(a,owner)>owner.act4Aura.behavior.radiusSubtiles*area.navCell)continue;const name=owner.act4Aura.name,mapping=ORIGINAL_SKILL_STATES[name];if(a===owner)add(mapping?.source);else if((friendlyAuraRecipient(a)===HOSTILE_PALADIN_AURAS.has(name)))add(mapping?.target);}}
 if(aura){const mapping=ORIGINAL_SKILL_STATES[aura.name];if(a===hero)add(mapping?.source);
  else if(auraContains(a,aura)){
   if(HOSTILE_PALADIN_AURAS.has(aura.name)){if(area.enemies.includes(a)&&!(a.converted>0)&&(aura.name!=='Sanctuary'||isOriginalUndead(a)))add(mapping?.target);}
   else if(!SELF_ONLY_PALADIN_AURAS.has(aura.name)&&friendlyAuraRecipient(a))add(mapping?.target);
  }
 }
 for(const itemAura of equippedItemAuras()){const mapping=ORIGINAL_SKILL_STATES[itemAura.name];if(a===hero)add(mapping?.source);else if(auraContains(a,itemAura)){if(HOSTILE_PALADIN_AURAS.has(itemAura.name)){if(area.enemies.includes(a)&&!(a.converted>0)&&(itemAura.name!=='Sanctuary'||isOriginalUndead(a)))add(mapping?.target);}else if(!SELF_ONLY_PALADIN_AURAS.has(itemAura.name)&&friendlyAuraRecipient(a))add(mapping?.target);}}
 if(a.curse?.time>0)add(ORIGINAL_SKILL_STATES[a.curse.name]?.target);
 if(a.act4Curse?.end>enemyAIFrame())add(ORIGINAL_SKILL_STATES[a.act4Curse.name]?.target);
 if(a.skill==='Valkyrie')add('valkyrie');
 return [...states];
}
const sorceressCastOverlays=Object.fromEntries(D2_DATA.Skills.filter(s=>s.charclass==='sor'&&s.castoverlay).map(s=>[s.skill,s.castoverlay]));
function drawActorStateOverlays(c,a,p,layer){
 if(typeof drawOriginalStateOverlay!=='function')return;
 if(a===hero&&a.cls===1&&layer==='front'&&a.attackSkill&&attackProgress(a)){
  const overlay=sorceressCastOverlays[a.attackSkill];
  // Teleport already draws its departure and arrival at their world positions.
  const art=overlay!=='teleport'&&ORIGINAL_EFFECT_META[overlay],elapsed=clock-a.attackStarted;
  if(art&&elapsed<art.frames/art.fps)drawOriginalMissile(c,overlay,p.x,p.y,1,0,elapsed,.85);
 }
 for(const state of actorVisualStates(a))drawOriginalStateOverlay(c,state,p.x,p.y,{time:clock,scale:.85,layer});
}

preloadSummonCompanions();
preloadOriginalStateOverlays();

function companionAttackTiming(a){
 if(!a||!(a===merc||a.originalSummon||a.trap))return null;
 const name=a===merc?'Rogue Hireling':a.skill;
 const def=summonCompanionFrame(name,{attack:.001,element:a.mageElement||a.element})?.def||(typeof ORIGINAL_SUMMON_TIMING!=='undefined'?ORIGINAL_SUMMON_TIMING[name]?.attack:null);
 if(!def||!def.rate)return null;
 const fps=def.rate*25/256,event=def.actionFrame??def.eventFrame;return {duration:def.frames/fps,eventTime:event==null?null:event/fps};
}
function queueCompanionAction(a,target,kind,action){
 beginAttackAnimation(a,target,kind);const timing=companionAttackTiming(a);
 a.pendingAttack={at:clock+(timing?.eventTime??0),target,action};
 a.attackCD=Math.max(a.attackCD||0,a.attackDuration);
}
function resolveCompanionAction(a){
 const pending=a.pendingAttack;if(!pending||clock<pending.at)return;
 a.pendingAttack=null;if(a.hp>0&&pending.target?.hp>0)pending.action(pending.target);
}
