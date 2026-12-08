// Legacy LoD combat rules. Percentages are kept separate from animation timing.
const D2_CLASS_TO_HIT=[5,-15,-10,20,20,5,15];
const D2_CLASS_BLOCK=[25,20,20,30,25,20,25];
function originalAttackRating(name='Attack',item=hero.equipment?.main){
 const b=name==='Attack'?null:combatSkill(name),r=b?.raw||{};
 const skillBonus=r.ToHitCalc?d2BehaviorFormula(r.ToHitCalc,name,rank(name),hero.skills):Number(r.ToHit||0)+Math.max(0,rank(name)-1)*Number(r.LevToHit||0);
 const flat=Math.max(0,gearStat('dex')*5-35+D2_CLASS_TO_HIT[hero.cls]+gearPropertyTotal('att'));
 const mastery=originalMasteryContext(item,name);
 const percent=shrineBonus(7)+gearPropertyTotal('att%')+(skillBonus||0)+skillStat('Penetrate','item_tohit_percent')+skillStat('Blessed Aim','item_tohit_percent')+skillStat(mastery.name,mastery.prefix+'_th')+currentAuraStat('item_tohit_percent')+buffStat('Enchant','item_tohit_percent')+(hero.form?skillStat(hero.form,'item_tohit_percent','auraStats'):0)+originalSpiritStat(hero,'item_tohit_percent');
 return Math.max(0,Math.floor(flat*(100+percent)/100));
}
function originalHitChance(target,name='Attack',item=hero.equipment?.main){
 if(name==='Smite'||name==='Guided Arrow'||name==='Lightning Bolt')return 1;
 const kind=target.xpKind||target.combatProfile?.kind||'normal';
 let defense=originalMonsterDefense(target);
 if(defense>0&&!target.boss&&(kind==='normal'||kind==='minion')&&gearPropertyTotal('ignore-ac')>0){
  // A modifier on the other weapon only applies when that weapon strikes.
  const ignored=activeGearItems().filter(v=>v.type==='weapon'&&v!==item)
   .flatMap(v=>effectiveItemProperties(v)).filter(p=>p.code==='ignore-ac').reduce((n,p)=>n+p.value,0);
  if(gearPropertyTotal('ignore-ac')>ignored)defense=0;
 }
 const ar=originalAttackRating(name,item);
 return Math.max(.05,Math.min(.95,Math.floor(2*hero.level*Math.floor(100*ar/Math.max(1,ar+defense))/Math.max(1,hero.level+target.level))/100));
}
function originalHitCheck(target,name='Attack',item=hero.equipment?.main){
 triggerItemSkills('att-skill',target);
 if(Math.random()<originalHitChance(target,name,item)){
  markItemReanimation(target,item);
  if(item&&!['bow','crossbow'].includes(item.weaponType)&&Math.random()<.04)wearEquippedItem(item);
  return true;
 }
 return false;
}
function originalMasteryContext(item=hero.equipment?.main,name='Attack'){
 if(brokenItem(item))return {name:'',prefix:'passive_mastery_melee'};
 const throwing=['Throw','Double Throw'].includes(name),base=D2_BASES[item?.code],mastery=base?(d2Type(base,'pole')?'Polearm Mastery':d2Type(base,'spea')||d2Type(base,'jave')?'Spear Mastery':d2Type(base,'blun')?'Mace Mastery':d2Type(base,'swor')?'Sword Mastery':d2Type(base,'axe')?'Axe Mastery':d2Type(base,'h2h')?'Claw Mastery':''):originalWeaponMastery(item?.weaponType||hero.weaponType);
 return {name:throwing?'Throwing Mastery':mastery,prefix:throwing?'passive_mastery_throw':'passive_mastery_melee'};
}
function originalCriticalChance(item=hero.equipment?.main,name='Attack'){
 const mastery=originalMasteryContext(item,name),a=skillStat('Critical Strike','passive_critical_strike')/100,b=skillStat(mastery.name,mastery.prefix+'_crit')/100;return 1-(1-a)*(1-b);
}
function originalCriticalDamage(damage,item=hero.equipment?.main,name='Attack'){
 // Critical Strike and Deadly Strike are successive chances for ONE doubling.
 return damage*(Math.random()<originalCriticalChance(item,name)||Math.random()<gearPropertyTotal('deadly')/100?2:1);
}
function originalBlockChance(){
 const off=hero.equipment?.off;if(!off||brokenItem(off)||quiverWeapon(off)||off.type==='weapon'||itemSlot(off)!=='off')return 0;
 const row=D2_DATA.Armor.find(r=>r.code===off.code||r.name===off.base)||{};
 const base=D2_CLASS_BLOCK[hero.cls]+Number(row.block||0)+gearPropertyTotal('block')+buffStat('Holy Shield','toblock');
 const percent=Math.max(0,Math.min(75,Math.floor(base*(gearStat('dex')-15)/(2*Math.max(1,hero.level)))));
 return (hero.running?Math.floor(percent/3):percent)/100;
}

function originalWeaponEnhancedDamage(item=hero.equipment?.main,name='Attack'){
 const row=whirlwindWeaponRow(item),type=item?.weaponType||hero.weaponType;
 const strength=row.StrBonus!==undefined?Number(row.StrBonus):['bow','crossbow'].includes(type)?0:type==='claw'?75:100;
 const dexterity=row.DexBonus!==undefined?Number(row.DexBonus):['bow','crossbow'].includes(type)?100:type==='claw'?75:0;
 const offWeapon=[...activeGearItems().filter(v=>v.type!=='weapon').flatMap(v=>effectiveItemProperties(v)),...equippedSetProperties()].filter(p=>p.code==='dmg%').reduce((n,p)=>n+(p.value||0),0);
 const mastery=originalMasteryContext(item,name);
 return (name==='Attack'&&!['bow','crossbow'].includes(type)||D2_SKILL_BEHAVIOR_DATA[name]?.finishing==='1'?originalTigerBonus():0)+gearStat('str')*strength/100+gearStat('dex')*dexterity/100+offWeapon+shrineBonus(7)+skillStat(mastery.name,mastery.prefix+'_dmg')+(hero.activeSkill==='Fanaticism'?skillStat('Fanaticism','damagepercent'):currentAuraStat('damagepercent'))+(hero.form?skillStat(hero.form,'damagepercent','auraStats'):0)+buffStat('Maul','damagepercent')+originalSpiritStat(hero,'damagepercent');
}

function originalWeaponDamageRange(item=hero.equipment?.main){
 if(brokenItem(item))item=null;
 const row=whirlwindWeaponRow(item),range=Number.isFinite(item?.damageMin)?originalCombatWeaponBaseRange(item):null,low=range?.min??(Number(row.mindam)||item?.power||1),high=range?.max??(Number(row.maxdam)||item?.power||1);
 const scale=(1+originalWeaponEnhancedDamage(item)/100);return {min:Math.floor(low*scale),max:Math.floor(high*scale)};
}
