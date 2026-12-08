// Original Misc.txt codes: loose scrolls 1x1; tomes 1x2, capacity 20.
const SCROLL_ITEMS={tsc:{kind:'portal',tome:false},isc:{kind:'identify',tome:false},tbk:{kind:'portal',tome:true},ibk:{kind:'identify',tome:true}};
let identifyingWith=null;
function scrollKind(v){return SCROLL_ITEMS[v?.code]?.kind||null}
function isTome(v){return !!SCROLL_ITEMS[v?.code]?.tome}
function scrollItem(kind,tome=false,quantity=0){const code=kind==='identify'?(tome?'ibk':'isc'):(tome?'tbk':'tsc'),name=(tome?'Tome':'Scroll')+' of '+(kind==='identify'?'Identify':'Town Portal');return {code,name,base:name,type:'misc',quality:'normal',identified:true,power:0,width:1,height:tome?2:1,...(tome?{quantity:Math.max(0,Math.min(20,Math.floor(quantity))),maxStack:20}:{})}}
function scrollUnits(v){return scrollKind(v)?isTome(v)?Math.max(0,Math.min(20,Math.floor(v.quantity||0))):1:0}
function migrateScrollStorage(){
 if(hero.scrollStorageVersion===1)return;hero.bag=hero.bag||[];hero.stash=hero.stash||[];
 for(const [legacy,kind]of [['scrolls','portal'],['identify','identify']]){let count=Math.max(0,Math.floor(Number(hero[legacy])||0));while(count>0){const n=Math.min(20,count),v=scrollItem(kind,count>1,n);if(bagFits([...hero.bag,v]))hero.bag.push(v);else{hero.stash.push(v);hero.storageRecovered=(hero.storageRecovered||0)+1}count-=n;}delete hero[legacy];}
 hero.scrollStorageVersion=1;packBag(hero.bag);packBag(hero.stash,8);
}
function scrollCount(kind){return [...hero.bag,...(hero.beltSlots||[])].reduce((n,v)=>n+(scrollKind(v)===kind?scrollUnits(v):0),0)}
function scrollSource(kind,preferred=null){const bag=hero.bag||[],belt=hero.beltSlots||[];if(preferred)return [bag,belt,hero.stash||[]].some(a=>a.includes(preferred))&&scrollKind(preferred)===kind&&scrollUnits(preferred)>0?preferred:null;return bag.find(v=>scrollKind(v)===kind&&isTome(v)&&scrollUnits(v)>0)||bag.find(v=>scrollKind(v)===kind&&!isTome(v))||belt.find(v=>scrollKind(v)===kind)||null}
function consumeScroll(kind,preferred=null){const v=scrollSource(kind,preferred);if(!v)return false;if(isTome(v))v.quantity=scrollUnits(v)-1;else{const belt=hero.beltSlots||[],i=belt.indexOf(v);if(i>=0){for(let j=i;j<belt.length;j+=4)belt[j]=belt[j+4]||null}else{const list=hero.bag.includes(v)?hero.bag:hero.stash;list.splice(list.indexOf(v),1)}}return true}
function addScrollToCarriedTome(v){if(!scrollKind(v)||isTome(v))return false;const book=hero.bag.find(b=>isTome(b)&&scrollKind(b)===scrollKind(v)&&scrollUnits(b)<20);if(!book)return false;book.quantity=scrollUnits(book)+1;return true}
function cancelIdentify(){identifyingWith=null;document.body.classList?.remove('identify-cursor')}
function useScrollItem(v){const kind=scrollKind(v);if(!kind)return false;if(!scrollSource(kind,v)){tell('This tome is empty. Add matching scrolls.');return false}cancelCarriedItem();if(kind==='portal'){if(!createPortal(v))return false;closePanel();meters();return true}if(!inventoryIsOpen)inventory();identifyingWith=v;document.body.classList?.add('identify-cursor');tell('Select an unidentified item. Escape cancels.');return true}
function identifyWithScroll(v,source=identifyingWith){if(!v||v.identified!==false)return false;if(!consumeScroll('identify',source)){tell('You need a Scroll of Identify.');cancelIdentify();return false}v.identified=true;cancelIdentify();save();meters();return true}
function mergeCarriedScrolls(target,stash=false){const source=carryValue();if(!source||source===target||!isTome(target)||scrollKind(source)!==scrollKind(target))return false;const count=Math.min(20-scrollUnits(target),scrollUnits(source));if(count<=0){tell('This tome is full or the source is empty.');return true}target.quantity=scrollUnits(target)+count;if(isTome(source)&&scrollUnits(source)>count)source.quantity=scrollUnits(source)-count;else removeCarrySource();finishItemMove(stash);return true}
// Classic Items.cpp uses the NPC's buy multiplier when the player sells.
function vendorCostTerm(value,multiplier,divisor){
 return value>65535?Math.trunc(value/divisor)*multiplier:Math.trunc(value*multiplier/divisor);
}
function itemTransactionBaseCost(item,base,repair=false){
 if(!base)return 1;
 const type=D2_TYPES[base.type],quality=itemQuality(item),stack=Math.max(1,Math.min(511,D2N(base.maxstack))),quantity=item.quantity??1;
 let cost=D2N(base.cost);
 if(isTome(item))cost+=Math.max(1,scrollUnits(item))*(scrollKind(item)==='portal'?50:40);
 else if(type?.Quiver)cost=Math.trunc(cost*quantity/1024);
 else if(base.table==='Armor'&&D2N(base.maxac))cost=Math.trunc(cost*(item.baseDefense??item.defense??item.power??D2N(base.minac))/D2N(base.maxac));
 const divisor=D2N(base.stackable)&&!type?.Quiver&&!isTome(item)?stack:1;
 if(item.identified!==false){
  let extra=0;
  if(quality==='inferior')extra=-Math.trunc(cost/2);
  for(const affix of item.affixes||[]){
   const rows=affix.side==='prefix'?D2_DATA.MagicPrefix:D2_DATA.MagicSuffix;
   const row=rows.find(r=>D2S(r.Name)===affix.name&&r.group===affix.group&&D2N(r.level)===affix.level);
   if(row)extra+=D2N(row.add)+vendorCostTerm(cost,D2N(row.multiply),1024);
  }
  const named=quality==='set'?D2_DATA.SetItems.find(r=>r.index===item.setIndex):quality==='unique'?D2_DATA.UniqueItems.find(r=>r.index===item.uniqueIndex):null;
  if(named)extra+=D2N(named['cost add'])+vendorCostTerm(cost,D2N(named['cost mult']),1024);
  let bonuses=0;
  for(const prop of item.properties||[]){
   if(prop.staffmod||!['magic','rare','superior'].includes(quality))continue;
   const stat=nativeItemPropertyStat(prop.code);
   if(stat&&prop.value)bonuses+=D2N(stat.Add)+vendorCostTerm(cost*prop.value,D2N(stat.Multiply),1024);
  }
  cost+=Math.trunc(bonuses/divisor)+Math.trunc(extra/divisor);
  const skills=(item.properties||[]).filter(p=>p.staffmod);
  if(!skills.length&&item.itemSkill)skills.push({param:item.itemSkill,value:1});
  let skillCost=0;
  for(const prop of skills){
   const skill=itemSkillRecord(prop.param);
   if(skill){
    const divisor=repair?1024:4096,mult=D2N(skill['cost mult']);
    const term=repair&&cost>65535?cost*Math.trunc(mult/divisor):Math.trunc(cost*mult/divisor);
    skillCost+=(2*prop.value-1)*(D2N(skill['cost add'])+term);
   }
  }
  cost+=Math.trunc(skillCost/divisor);
 }
 for(const socket of item.socketContents||[])cost+=Math.trunc(D2N(D2_BASES[socket.code]?.cost)/2);
 return cost;
}
function itemSellPrice(item,vendor='Charsi',buying=false){
 if(item.startingItem)return 1;
 const base=D2_BASES[item.code]||Object.values(D2_BASES).find(row=>row.name===item.base||D2S(row.namestr||row.name)===item.base);
 if(!base)return 1;
 const type=D2_TYPES[base.type],stack=Math.max(1,Math.min(511,D2N(base.maxstack))),quantity=item.quantity??1;
 let cost=itemTransactionBaseCost(item,base);
 const repairUnit=vendorCostTerm(cost,128,1024);
 if(item.ethereal)cost=item.durability===0&&item.maxDurability&&!item.indestructible?0:Math.trunc(cost/4);
 if(type?.Class)cost=Math.trunc(cost/4);
 cost=vendorCostTerm(cost,buying?(vendor==='Gheed'?1088:vendor==='Charsi'?960:1024):512,1024);
 // Npc.txt questflag 4 is Cain's rescue. Both pending and claimed rewards qualify.
 if(buying&&hero.quests?.[2]>=2&&['Akara','Charsi','Gheed'].includes(vendor))cost=vendorCostTerm(cost,922,1024);
 if(D2N(base.stackable)&&!type?.Quiver&&!isTome(item)){
  if(D2N(type?.Repair)&&!item.ethereal){
   const replenishes=item.properties?.some(p=>p.code==='rep-quant');
   cost=cost*stack-(replenishes?0:Math.max(0,stack-quantity)*repairUnit);
  }else cost*=quantity;
 }
 const cap=['Lysander','Drognan','Elzix','Fara'].includes(vendor)?10000:5000;
 if(buying)return Math.max(1,cost-Math.trunc(cost*gearPropertyTotal('cheap')/100));
 return Math.max(1,Math.min(cap,cost));
}
function scrollStatsMarkup(v){const kind=scrollKind(v),tome=isTome(v);return `<strong>${esc(v.name||v.base)}</strong>${tome?'<span>Insert matching scrolls</span><span>Quantity: '+scrollUnits(v)+' / 20</span>':''}<span>${kind==='identify'?'Identifies one magical item.':'Opens a portal to town.'}</span><span>Right-click to use</span>${tome?'<span>Drop matching scrolls or a tome onto this tome to refill.</span>':''}`}
function scrollItemIcon(v){return `<img class="item-art scroll-art" src="assets/items/${v.code}.png" alt="">${isTome(v)?'<small class="tome-quantity">'+scrollUnits(v)+'</small>':''}`}
