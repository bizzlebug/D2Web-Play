// Ordered socket contents and rolled properties are saved on the item. No rebuild rerolls them.
const D2_SOCKET_BY_CODE=Object.fromEntries(D2_SOCKETABLES.map(r=>[r.code,r]));
function socketProperties(row,prefix,rng){const out=[];for(let i=1;i<=7;i++){const code=row[prefix==='T1'?'T1Code'+i:prefix+i+'Code'];if(!code)continue;const param=row[prefix==='T1'?'T1Param'+i:prefix+i+'Param']||'',min=D2N(row[prefix==='T1'?'T1Min'+i:prefix+i+'Min']),max=D2N(row[prefix==='T1'?'T1Max'+i:prefix+i+'Max']);out.push({code,param,min,max,value:d2Range(rng,min,max)});}return out;}
function runeWordRecipe(item){
 const b=D2_BASES[item.code],contents=item.socketContents||[];
 if(!b||D2N(b.quest)||!['inferior','normal','superior'].includes(item.quality)||contents.length!==item.sockets)return null;
 return D2_RUNEWORDS.find(r=>d2Compatible(r,b)&&Array.from({length:6},(_,i)=>r['Rune'+(i+1)]).filter(Boolean).join(',')===contents.map(s=>s.code).join(','))||null;
}
function socketItemError(item,insert){
 if(!D2_SOCKET_BY_CODE[insert?.code])return 'Only a rune or gem can be inserted here.';
 if(!D2_BASES[item?.code]||!['weapon','armor'].includes(item.type)||!item.sockets)return 'This item has no sockets.';
 if(item.identified===false)return 'Identify this item before socketing it.';
 if(item.runeword||(item.socketContents||[]).length>=item.sockets)return 'All sockets are occupied.';
 return '';
}
function socketIntrinsic(item){return Object.fromEntries(['name','quality','properties','damageMin','damageMax','defense','power','maxDurability','durability','requiredLevel','requiredStrength','requiredDexterity','indestructible'].map(k=>[k,structuredClone(item[k]??null)]));}
function rebuildSocketItem(item){
 item.localDamageVersion=1;
 const original=item.socketIntrinsic,b=D2_BASES[item.code];if(!original||!b)return;
 item.properties=[...(original.properties||[]),...(item.socketContents||[]).flatMap(s=>s.properties||[]),...(item.runewordProperties||[])];
 const sum=(props,code)=>props.filter(p=>p.code===code).reduce((n,p)=>n+p.value,0),all=code=>sum(item.properties,code),before=code=>sum(original.properties||[],code),delta=code=>all(code)-before(code),eth=item.ethereal?1.5:1,low=item.quality==='inferior'?.75:1;
 if(item.type==='weapon'){
  const min=D2N(b[item.twoHanded?'2handmindam':'mindam']),max=D2N(b[item.twoHanded?'2handmaxdam':'maxdam']);
  const flat=which=>item.properties.filter(p=>p.code==='dmg-norm').reduce((n,p)=>n+p[which],0)+all(which==='min'?'dmg-min':'dmg-max');
  item.damageMin=Math.max(1,Math.floor(Math.floor(min*eth)*low*(1+all('dmg%')/100))+flat('min'));
  item.damageMax=Math.max(item.damageMin,Math.floor(Math.floor(max*eth)*low*(1+all('dmg%')/100))+flat('max'));
  item.power=(item.damageMin+item.damageMax)/2;
 }
 if(item.type==='armor'){
  // Preserve the base's original defense roll, including superior/ethereal bonuses.
  const raw=item.baseDefense??Math.max(0,((original.defense||0)-before('ac'))/(1+before('ac%')/100));
  item.defense=Math.floor(raw*(1+all('ac%')/100))+all('ac');item.power=item.defense;
 }
 item.requiredLevel=Math.max(original.requiredLevel||0,...item.socketContents.map(s=>D2N(D2_BASES[s.code]?.levelreq)));
 refreshItemRequirements(item);
 item.indestructible=!!original.indestructible||all('indestruct')>0;
 // Socketing must never repair damage or repeatedly compound durability bonuses.
 item.maxDurability=Math.max(0,Math.min(255,Math.floor(((original.maxDurability||0)+delta('dur'))*(1+delta('dur%')/100))));
 item.durability=Math.min(item.maxDurability,original.durability??item.maxDurability);
}
function insertSocketItem(item,insert,rng=d2Rng(Math.floor(Math.random()*4294967296))){
 const error=socketItemError(item,insert);if(error)return{ok:false,error};
 item.socketIntrinsic=item.socketIntrinsic||socketIntrinsic(item);item.socketContents=item.socketContents||[];
 const group=item.type==='weapon'?'weaponMod':d2Type(D2_BASES[item.code],'shld')?'shieldMod':'helmMod';
 item.socketContents.push({code:insert.code,properties:socketProperties(D2_SOCKET_BY_CODE[insert.code],group,rng)});
 const recipe=runeWordRecipe(item);
 if(recipe){item.runeword=recipe.Name;item.runewordName=D2_RUNEWORD_NAMES[recipe.Name]||recipe['Rune Name'];item.runewordLadder=!!D2N(recipe.server);item.name=item.runewordName;item.runewordProperties=socketProperties(recipe,'T1',rng);}
 rebuildSocketItem(item);return{ok:true,runeword:item.runewordName||null};
}
function socketCarriedItem(target,stash=false){
 const insert=carryValue();if(!insert||insert===target||!D2_SOCKET_BY_CODE[insert.code]||!target||!['weapon','armor'].includes(target.type))return false;
 const error=socketItemError(target,insert);if(error){tell(error);return true;}
 // Prepare the full result before consuming the actual inventory object.
 const next=structuredClone(target),result=insertSocketItem(next,insert);if(!result.ok){tell(result.error);return true;}
 if(!removeCarrySource())return true;Object.assign(target,next);finishItemMove(stash);tell(result.runeword?'Created '+result.runeword+'.':'Inserted '+insert.name+'.');return true;
}
function socketMarkup(item){
 if(D2_SOCKET_BY_CODE[item.code])return ['weaponMod','helmMod','shieldMod'].map((group,i)=>'<span>'+['Weapons','Armor / Helms','Shields'][i]+': '+socketProperties(D2_SOCKET_BY_CODE[item.code],group,()=>0).map(propertyText).map(esc).join('; ')+'</span>').join('');
 if(!item.sockets)return '';
 return '<span class="socket-sequence">'+(item.socketContents||[]).map(s=>esc(D2_SOCKET_BY_CODE[s.code]?.letter||D2S(D2_BASES[s.code]?.namestr)||s.code)).join(' · ')+'</span><span>Socketed ('+(item.socketContents||[]).length+' / '+item.sockets+')</span>';
}
// Expand compound/per-level properties without changing saved recipe rolls.
function effectiveItemProperties(item){
 const out=[];for(const source of [...(item.properties||[]),...setItemProperties(item)]){let p={...source};const scaled={'str/lvl':'str','att/lvl':'att','att%/lvl':'att%','dex/lvl':'dex','enr/lvl':'enr','dmg/lvl':'dmg-max','vit/lvl':'vit','hp/lvl':'hp','abs-fire/lvl':'abs-fire','mana/lvl':'mana','ac/lvl':'ac','mag%/lvl':'mag','gold%/lvl':'gold','deadly/lvl':'deadly','dmg-dem/lvl':'dmg-demon'}[p.code];if(scaled){p.code=scaled;p.value=originalPerLevelValue(source);}
 if(p.code==='ease')p.code='req%';
 if(p.code==='all-stats'){for(const code of ['str','dex','vit','enr'])out.push({...p,code});continue;}
 if(p.code==='dmg-elem'){for(const code of ['dmg-fire','dmg-ltng','dmg-cold'])out.push({...p,code});continue;}
 p.code=({'gold%':'gold','mag%':'mag'}[p.code]||p.code);out.push(p);
 }return out;
}
function equipmentOSkills(){
 const names=new Set();
 for(const property of activeItemProperties()){
  if(property.code!=='oskill')continue;
  const skill=itemSkillRecord(property.param);
  if(skill)names.add(skill.skill);
 }
 return names;
}
function equipmentAuraStats(stat){return equippedItemAuras().filter(a=>!HOSTILE_PALADIN_AURAS.has(a.name)).reduce((n,a)=>n+(a.behavior.auraStats?.find(s=>s.stat===stat)?.value||0),0);}

// Test tools provide ingredients, never an already-completed runeword or free character stats.
function giveRunewordMaterials(id){
 const recipe=D2_RUNEWORDS.find(r=>r.Name===id);if(!recipe)return false;
 const runes=Array.from({length:6},(_,i)=>recipe['Rune'+(i+1)]).filter(Boolean),cls=['ama','sor','nec','pal','bar','dru','ass'][hero.cls];
 const pool=Object.values(D2_BASES).filter(b=>['Weapons','Armor'].includes(b.table)&&!D2N(b.quest)&&d2Compatible(recipe,b)&&d2SocketCap(b,99)>=runes.length&&(!D2_TYPES[b.type]?.Class||D2_TYPES[b.type].Class===cls));
 if(!pool.length){tell('This recipe needs a base restricted to another class.');return false;}
 const fits=b=>D2N(b.levelreq)<=hero.level&&D2N(b.reqstr)<=gearStat('str')&&D2N(b.reqdex)<=gearStat('dex'),wearable=pool.filter(fits),choices=wearable.length?wearable:pool;
 const b=choices[Math.floor(Math.random()*choices.length)],base=generateItem(b.code,99,{quality:'normal',identified:true});base.sockets=runes.length;base.testingGear=true;
 const materials=[base,...runes.map(code=>generateItem(code,99,{quality:'normal',identified:true}))];
 cancelCarriedItem();for(const item of materials){if(bagFits([...hero.bag,item]))hero.bag.push(item);else hero.stash.push(item);}save();tell('Added '+recipe['Rune Name']+' base and ordered runes. Inventory overflow is in your stash.');return true;
}
let runewordSkillOverride=null,itemProcDepth=0;
function itemSkillRecord(param){return D2_DATA.Skills.find(s=>s.skill===param||String(s.Id)===String(param));}
function dispatchItemSkill(param,n,point){
 const record=itemSkillRecord(param),name=record?.skill,s=SKILL_TREES.flatMap(t=>t.flatMap(tree=>tree.skills)).find(s=>s.name===name);if(!s)return false;
 const previous=runewordSkillOverride;runewordSkillOverride={name,n};
 try{const behavior=combatSkill(name,n),e=nearestEnemy(point,100),corpse=area.enemies.find(e=>originalCorpseAvailable(e,name)&&dist(e,point)<180),c={name,n,s,point,p:e||point,e,corpse,el:behavior.elementalDamage?.element||'physical',cost:0};
 const used=castOriginalSkill(c)||castSupportSkill(c);if(used&&hero.buffs[name]){hero.buffs[name].itemRank=n;hero.buffs[name].auraStats=behavior.auraStats;}
 if(!used&&name==='Charged Bolt'){for(let i=0;i<D2_CHARGED_BOLT.boltCount(n);i++)shoot(hero,point,d2RollSkillDamage(name,n,hero.skills),'lightning',{skillName:name,charged:true,speed:67.5,life:D2_CHARGED_BOLT.lifetimeSeconds,zigRemaining:0});return true;}
 return used;
 }finally{runewordSkillOverride=previous;}
}
function triggerItemSkills(event,point=hero,random=Math.random){
 if(itemProcDepth||AREA_DEFS[areaId]?.type==='town')return;
 const triggers=new Map();
 for(const property of activeItemProperties()){
  if(property.code!==event)continue;
  const skill=itemSkillRecord(property.param);
  if(!skill)continue;
  const key=skill.Id+':'+property.max;
  const trigger=triggers.get(key)||{name:skill.skill,rank:property.max,chance:0};
  trigger.chance+=Number(property.min);
  triggers.set(key,trigger);
 }
 itemProcDepth++;
 try{
  for(const trigger of triggers.values()){
   if(random()*100<trigger.chance)dispatchItemSkill(trigger.name,trigger.rank,point);
  }
 }finally{itemProcDepth--;}
}
function itemChargeSelection(key){const m=/^Charged:([^:]+):(\d+)$/.exec(key||'');if(!m)return null;const item=hero.equipment?.[m[1]],p=item?.properties?.[+m[2]];return !brokenItem(item)&&item?.identified!==false&&p?.code==='charged'?{item,p,slot:m[1],index:+m[2],name:itemSkillRecord(p.param)?.skill}:null;}
function itemChargeCount(selection){return selection.p.charges??selection.p.min;}
function castItemCharge(point,key){
 const choice=itemChargeSelection(key);if(!choice?.name||itemChargeCount(choice)<=0||hero.dead||gameplayBlocked()||heroActionLocked()||hero.castCD>0)return;
 const b=originalSkillBehavior(choice.name,choice.p.max,hero.skills);
 if(insideCombatTown(hero)&&!b.inTown)return tell('Not in town.');
 const error=skillWeaponError(choice.name);if(error)return tell(error);
 const timing=startHeroCombatAction(choice.name,point,originalSkillAttackKind(choice.name));
 queueHeroCombatAction(timing.eventTime,()=>{if(hero.equipment[choice.slot]!==choice.item||itemChargeCount(choice)<=0)return;if(dispatchItemSkill(choice.p.param,choice.p.max,point)){choice.p.charges=itemChargeCount(choice)-1;save();meters();}});
}
function itemChargeChoices(){return Object.entries(hero.equipment||{}).flatMap(([slot,item])=>!item||!item.identified||brokenItem(item)?[]:(item.properties||[]).flatMap((p,index)=>p.code==='charged'?[{key:'Charged:'+slot+':'+index,name:itemSkillRecord(p.param)?.skill,p}]:[]));}
let equippedAuraCache=null;
function equippedItemAuras(){
 const signature=activeItemProperties().filter(p=>p.code==='aura').map(p=>p.param+':'+p.value).join('|');
 if(equippedAuraCache?.hero===hero&&equippedAuraCache.clock===clock&&equippedAuraCache.signature===signature)return equippedAuraCache.auras;
 const levels=new Map();for(const p of activeItemProperties())if(p.code==='aura'){const name=itemSkillRecord(p.param)?.skill;if(name)levels.set(name,(levels.get(name)||0)+p.value);}
 const auras=[...levels].map(([name,n])=>({name,rank:n,behavior:combatSkill(name,n)}));equippedAuraCache={hero,clock,signature,auras};return auras;
}
function itemAuraRecipientStat(a,stat,hostile=false){
 let total=0;for(const aura of equippedItemAuras()){if(!auraContains(a,aura))continue;if(hostile?!['Holy Freeze','Conviction'].includes(aura.name):SELF_ONLY_PALADIN_AURAS.has(aura.name))continue;total+=aura.behavior.auraStats?.find(s=>s.stat===stat)?.value||0;}return total;
}
let itemAuraPulseAt=0,itemAuraOwner=null;
function updateEquipmentAuras(){
 if(itemAuraOwner!==hero||clock<itemAuraPulseAt-2){itemAuraOwner=hero;itemAuraPulseAt=clock;}
 if(clock<itemAuraPulseAt)return;itemAuraPulseAt=clock+2;
 for(const aura of equippedItemAuras()){
 const{name,behavior:b}=aura,r=(b.radiusSubtiles||12)*TILE/5;
 if(['Holy Fire','Holy Freeze','Holy Shock','Sanctuary'].includes(name)&&AREA_DEFS[areaId]?.type!=='town')for(const e of area.enemies)if(e.hp>0&&dist(e,hero)<r&&(name!=='Sanctuary'||isOriginalUndead(e))){hit(e,rollRange(b.elementalDamage),b.elementalDamage.element);if(name==='Sanctuary')knockback(e,15);}
 if(name==='Redemption')for(const e of area.enemies)if(originalCorpseAvailable(e,'Redemption')&&dist(e,hero)<r&&Math.random()<b.calculations[0]/100){e.used=true;hero.hp=Math.min(hero.maxhp,hero.hp+b.calculations[1]);hero.mp=Math.min(hero.maxmp,hero.mp+b.calculations[2]);}
 }
}

// Use the equipped gear and the same quote for both blacksmith entry points.
function equipmentRepairQuote(){
 const repairs=[],charges=[],stacks=[];
 let price=0;
 for(const item of Object.values(hero.equipment||{})){
  if(!item||item.ethereal)continue;
  const base=D2_BASES[item.code],type=D2_TYPES[base?.type];
  const value=itemTransactionBaseCost(item,base,true);
  let cost=0,needed=false;
  const max=item.maxDurability??(item.generationVersion?0:100);
  const durability=item.durability??(item===hero.equipment.main?hero.durability:max);
  if(!item.indestructible&&durability<max&&!D2N(type?.Throwable)&&!D2N(type?.Quiver)){
   const missing=item.properties?.some(p=>p.code==='rep-dur')?(durability<max-1?max-1:0):max-durability;
   cost=vendorCostTerm(Math.trunc(value*missing/max),128,1024);
   repairs.push([item,max]);needed=true;
  }
  if(D2N(base?.stackable)&&D2N(type?.Repair)&&!D2N(type?.Quiver)&&!item.properties?.some(p=>p.code==='rep-quant')){
   const limit=Math.min(511,D2N(base.maxstack)+(item.properties||[]).filter(p=>p.code==='stack').reduce((n,p)=>n+p.value,0));
   if(item.quantity<limit){cost=vendorCostTerm(value,128,1024)*(limit-item.quantity);stacks.push([item,limit]);needed=true;}
  }
  for(const p of item.properties||[]){
   if(p.code!=='charged'||!(p.charges<p.min))continue;
   const skill=itemSkillRecord(p.param);
   if(!skill)continue;
   const basis=10000*(p.max+2*Math.floor(D2N(skill.reqlevel)/6)+2);
   const full=D2N(skill['cost add'])+vendorCostTerm(basis,D2N(skill['cost mult']),1024);
   cost+=Math.trunc(full*(p.min-p.charges)/p.min);
   charges.push(p);needed=true;
  }
  if(needed)price+=Math.max(1,cost-Math.trunc(cost*gearPropertyTotal('cheap')/100));
 }
 return {price,repairs,charges,stacks};
}
function repairEquippedItems(){
 const quote=equipmentRepairQuote();
 if(!pay(quote.price))return false;
 for(const [item,max] of quote.repairs)item.durability=max;
 for(const [item,limit] of quote.stacks)item.quantity=limit;
 for(const property of quote.charges)property.charges=property.min;
 syncEquipment();recalc();
 save();meters();return true;
}
