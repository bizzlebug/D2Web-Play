// Original SetItems/Sets activation rules; saved rolls are never rerolled on equip.
const originalSetRows=new Map(D2_DATA.SetItems.map(r=>[r.index,r]));
const originalSetGroups=new Map(D2_DATA.Sets.map(r=>[r.index,r]));
function refreshItemRequirements(item){
 const base=D2_BASES[item?.code];if(!base||!item.generationVersion)return;
 normalizeSavedSocketDamage(item,base);
 const percent=(item.properties||[]).filter(p=>p.code==='req%'||p.code==='ease').reduce((n,p)=>n+p.value,0);
 // Native integer ratio applies to the base requirement before the ethereal -10.
 for(const [field,column]of [['requiredStrength','reqstr'],['requiredDexterity','reqdex']]){const n=D2N(base[column]);item[field]=Math.max(0,n+Math.trunc(n*percent/100)-(item.ethereal?10:0));}
}
function originalSetItemRow(item){return item?.set?originalSetRows.get(item.setIndex)||D2_DATA.SetItems.find(r=>r.set===item.set&&D2S(r.index)===item.name):null;}
function rollSetProperty(code,param,min,max,rng){min=D2N(min);max=D2N(max);return{code,param:param||'',min,max,value:d2Range(rng,min,max)};}
function initializeSetItemRolls(item,row,rng){
 item.setIndex=row.index;item.setBonusRolls=[];
 for(let group=1;group<=5;group++)for(const side of ['a','b']){const key=group+side,code=row['aprop'+key];if(code)item.setBonusRolls.push({...rollSetProperty(code,row['apar'+key],row['amin'+key],row['amax'+key],rng),setGroup:group});}
}
function equippedSetPieces(set){return new Set(Object.values(hero?.equipment||{}).filter(v=>v?.identified!==false&&!brokenItem(v)&&v?.set===set).map(v=>originalSetItemRow(v)?.index).filter(Boolean));}
function setItemProperties(item){
 const row=originalSetItemRow(item);if(!row)return [];
 if(!item.setBonusRolls){const seed=[row.index,item.ilvl,item.name].join(':').split('').reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,73);initializeSetItemRolls(item,row,d2Rng(seed));}
 const mode=D2N(row['add func']);if(!mode)return item.setBonusRolls;
 if(!Object.values(hero?.equipment||{}).includes(item)||item.identified===false)return [];
 const pieces=equippedSetPieces(item.set),others=D2_DATA.SetItems.filter(r=>r.set===item.set&&r.index!==row.index);
 return item.setBonusRolls.filter(p=>mode===2?pieces.size>=p.setGroup+1:pieces.has(others[p.setGroup-1]?.index));
}
const originalSetRollCache=new WeakMap();
function equippedSetProperties(onlySet=null){
 if(!hero)return [];
 let rolls=originalSetRollCache.get(hero);if(!rolls){rolls=new Map();originalSetRollCache.set(hero,rolls);}
 const out=[];
 for(const set of new Set(Object.values(hero.equipment||{}).filter(v=>v?.identified!==false&&!brokenItem(v)&&v?.set).map(v=>v.set))){
  if(onlySet&&set!==onlySet)continue;const row=originalSetGroups.get(set);if(!row)continue;
  if(!rolls.has(set)){
   const rng=d2Rng(String(hero.id||73).concat(set).split('').reduce((n,c)=>(Math.imul(n,31)+c.charCodeAt(0))>>>0,73)),properties=[];
   for(let count=2;count<=5;count++)for(const side of ['a','b']){const key=count+side,code=row['PCode'+key];if(code)properties.push({...rollSetProperty(code,row['PParam'+key],row['PMin'+key],row['PMax'+key],rng),setCount:count});}
   for(let i=1;i<=8;i++)if(row['FCode'+i])properties.push({...rollSetProperty(row['FCode'+i],row['FParam'+i],row['FMin'+i],row['FMax'+i],rng),setFull:true});
   rolls.set(set,properties);
  }
  const count=equippedSetPieces(set).size,total=D2_DATA.SetItems.filter(r=>r.set===set).length;
  out.push(...rolls.get(set).filter(p=>p.setFull?count===total:count>=p.setCount));
 }
 return out;
}
function originalItemDefense(item){
 if(!item?.generationVersion)return item?.type!=='weapon'?item?.power||0:0;
 const extra=setItemProperties(item),sum=(props,code)=>props.filter(p=>p.code===code).reduce((n,p)=>n+p.value,0),baseProps=item.properties||[];
 const additionalED=sum(extra,'ac%'),raw=item.baseDefense??0;
 return (item.defense||0)+Math.floor(raw*(1+(sum(baseProps,'ac%')+additionalED)/100))-Math.floor(raw*(1+sum(baseProps,'ac%')/100))+sum(extra,'ac')+[...baseProps,...extra].filter(p=>p.code==='ac/lvl').reduce((n,p)=>n+Math.floor((D2N(p.param)||p.value)*hero.level/8),0);
}

const originalPropertyStats=new Map(D2_DATA.Properties.map(p=>[p.code,D2_DATA.ItemStatCost.find(s=>s.Stat===p.stat1)]));
function originalPerLevelValue(p){const stat=originalPropertyStats.get(p.code),shift=stat?.['op param']===undefined?3:D2N(stat['op param']);return Math.floor((D2N(p.param)||p.value)*(hero?.level||1)/2**shift);}
function originalLocalWeaponRange(item,oneHand=false){
 let min=item?.damageMin||1,max=item?.damageMax||min;const b=D2_BASES[item?.code];if(!b)return {min,max};
 const extra=setItemProperties(item),sum=(props,code)=>props.filter(p=>p.code===code).reduce((n,p)=>n+p.value,0),ed=sum(item.properties||[],'dmg%'),added=sum(extra,'dmg%');
 for(const which of ['min','max']){const n=Math.floor(D2N(b[item.twoHanded?'2hand'+which+'dam':which+'dam'])*(item.ethereal?1.5:1))*(item.quality==='inferior'?.75:1),delta=Math.floor(n*(1+(ed+added)/100))-Math.floor(n*(1+ed/100)),flat=sum(extra,'dmg-'+which)+extra.filter(p=>p.code==='dmg-norm').reduce((n,p)=>n+p[which],0);let adjustment=0;if(oneHand){const single=Math.floor(D2N(b[which+'dam'])*(item.ethereal?1.5:1))*(item.quality==='inferior'?.75:1);adjustment=Math.floor(single*(1+(ed+added)/100))-Math.floor(n*(1+(ed+added)/100));}if(which==='min')min+=delta+flat+adjustment;else max+=delta+flat+adjustment;}
 max+=[...(item.properties||[]),...extra].filter(p=>p.code==='dmg/lvl').reduce((n,p)=>n+originalPerLevelValue(p),0);return {min,max};
}
function originalCombatWeaponBaseRange(item){
 const range=originalLocalWeaponRange(item,versatileSword(item)&&!!hero.equipment?.off);let flat=(item?.properties||[]).filter(p=>p.code==='dmg').reduce((n,p)=>n+p.value,0);range.min+=flat;range.max+=flat;
 for(const p of [...activeGearItems().filter(v=>v.type!=='weapon').flatMap(v=>effectiveItemProperties(v)),...equippedSetProperties()]){if(p.code==='dmg-min')range.min+=p.value;if(p.code==='dmg-max')range.max+=p.value;if(p.code==='dmg-norm'){range.min+=p.min;range.max+=p.max;}}
 return range;
}

function normalizeSavedSocketDamage(item,base){
 if(item.localDamageVersion||!item.socketIntrinsic||item.type!=='weapon')return;
 const sum=code=>(item.properties||[]).filter(p=>p.code===code).reduce((n,p)=>n+p.value,0),flat=sum('dmg');if(!flat)return;
 const expected=which=>Math.max(1,Math.floor(Math.floor(D2N(base[item.twoHanded?'2hand'+which+'dam':which+'dam'])*(item.ethereal?1.5:1))*(item.quality==='inferior'?.75:1)*(1+sum('dmg%')/100)))+sum('dmg-'+which)+(item.properties||[]).filter(p=>p.code==='dmg-norm').reduce((n,p)=>n+p[which],0);
 const min=expected('min'),max=Math.max(min,expected('max'));
 if(item.damageMin===min+flat&&item.damageMax===max+flat){item.damageMin=min;item.damageMax=max;item.power=(min+max)/2;}
 item.localDamageVersion=1;
}

function meetsReplacementRequirements(item,slot){
 refreshItemRequirements(item);if(!item.generationVersion)return true;
 if(hero.level<item.requiredLevel)return false;
 const equipped=hero.equipment,future={...equipped};delete future[slot];for(const [key,value]of Object.entries(future))if(value===item)delete future[key];if(slot==='main'&&needsBothHands(item,future.off))delete future.off;
 try{hero.equipment=future;const props=activeItemProperties(),stat=code=>props.filter(p=>p.code===code).reduce((n,p)=>n+p.value,0);return hero.stats.str+stat('str')>=item.requiredStrength&&hero.stats.dex+stat('dex')>=item.requiredDexterity;}finally{hero.equipment=equipped;}
}
