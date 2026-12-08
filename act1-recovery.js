const ROGUE_ROWS=[[{"Level":3,"Gold":100,"Exp/Lvl":100,"HP":45,"HP/Lvl":9,"Defense":15,"Def/Lvl":8,"Str":35,"Str/Lvl":10,"Dex":45,"Dex/Lvl":16,"AR":10,"AR/Lvl":12,"Dmg-Min":1,"Dmg-Max":3,"Dmg/Lvl":2,"Resist":0,"Resist/Lvl":8,"DefaultChance":75,"Skill1":"Inner Sight","Chance1":10,"Level1":1,"LvlPerLvl1":10,"Skill2":"Fire Arrow","Chance2":25,"ChancePerLvl2":5,"Level2":1,"LvlPerLvl2":10},{"Level":36,"Gold":100,"Exp/Lvl":100,"HP":342,"HP/Lvl":18,"Defense":279,"Def/Lvl":15,"Str":77,"Str/Lvl":10,"Dex":111,"Dex/Lvl":16,"AR":406,"AR/Lvl":24,"Dmg-Min":9,"Dmg-Max":11,"Dmg/Lvl":4,"Resist":66,"Resist/Lvl":7,"DefaultChance":75,"Skill1":"Inner Sight","Chance1":10,"Level1":12,"LvlPerLvl1":10,"Skill2":"Fire Arrow","Chance2":67,"ChancePerLvl2":0,"Level2":12,"LvlPerLvl2":10},{"Level":67,"Gold":100,"Exp/Lvl":100,"HP":900,"HP/Lvl":30,"Defense":744,"Def/Lvl":22,"Str":116,"Str/Lvl":10,"Dex":173,"Dex/Lvl":16,"AR":1150,"AR/Lvl":36,"Dmg-Min":25,"Dmg-Max":27,"Dmg/Lvl":6,"Resist":121,"Resist/Lvl":5,"DefaultChance":75,"Skill1":"Inner Sight","Chance1":10,"Level1":22,"LvlPerLvl1":10,"Skill2":"Fire Arrow","Chance2":67,"ChancePerLvl2":0,"Level2":22,"LvlPerLvl2":10}],[{"Level":3,"Gold":150,"Exp/Lvl":105,"HP":45,"HP/Lvl":9,"Defense":15,"Def/Lvl":8,"Str":35,"Str/Lvl":10,"Dex":45,"Dex/Lvl":16,"AR":10,"AR/Lvl":12,"Dmg-Min":1,"Dmg-Max":3,"Dmg/Lvl":2,"Resist":0,"Resist/Lvl":8,"DefaultChance":75,"Skill1":"Inner Sight","Chance1":10,"Level1":1,"LvlPerLvl1":10,"Skill2":"Cold Arrow","Chance2":25,"ChancePerLvl2":5,"Level2":1,"LvlPerLvl2":10},{"Level":36,"Gold":150,"Exp/Lvl":105,"HP":342,"HP/Lvl":18,"Defense":279,"Def/Lvl":15,"Str":77,"Str/Lvl":10,"Dex":111,"Dex/Lvl":16,"AR":406,"AR/Lvl":24,"Dmg-Min":9,"Dmg-Max":11,"Dmg/Lvl":4,"Resist":66,"Resist/Lvl":7,"DefaultChance":75,"Skill1":"Inner Sight","Chance1":10,"Level1":12,"LvlPerLvl1":10,"Skill2":"Cold Arrow","Chance2":67,"ChancePerLvl2":0,"Level2":12,"LvlPerLvl2":10},{"Level":67,"Gold":150,"Exp/Lvl":105,"HP":900,"HP/Lvl":30,"Defense":744,"Def/Lvl":22,"Str":116,"Str/Lvl":10,"Dex":173,"Dex/Lvl":16,"AR":1150,"AR/Lvl":36,"Dmg-Min":25,"Dmg-Max":27,"Dmg/Lvl":6,"Resist":121,"Resist/Lvl":5,"DefaultChance":75,"Skill1":"Inner Sight","Chance1":10,"Level1":22,"LvlPerLvl1":10,"Skill2":"Cold Arrow","Chance2":67,"ChancePerLvl2":0,"Level2":22,"LvlPerLvl2":10}]];
function rogueGearSlot(v){
 const slot=itemSlot(v);
 if(ironWolfActive()&&slot==='main')return D2_BASES[v.code]?.type==='swor'&&!v.twoHanded?'main':null;
 if(ironWolfActive()&&slot==='off')return 'off';
 if(slot==='main'&&act5BarbarianActive())return D2_BASES[v.code]?.type==='swor'?'main':null;
 if(slot==='main'&&desertGuardActive())return ['spea','pole','jave'].includes(D2_BASES[v.code]?.type)?'main':null;
 if(slot==='main')return ((D2_BASES[v.code]?.type||v.weaponType)==='bow')?'main':null;
 return ['head','body'].includes(slot)?slot:null;
}
function rogueRow(profile){
 if(profile.type==='ironWolf')return ironWolfRow(profile);
 if(profile.type==='barbarian')return act5MercRow(profile);
 const rows=(profile.type==='desertGuard'?ACT2_GUARDS:ROGUE_ROWS)[profile.variant];return rows.filter(row=>row.Level<=profile.level).pop()||rows[0];
}
function rogueOffer(variant){
 const level=Math.min(hero.level,Math.max(3,hero.level-1-Math.floor(Math.random()*5)));
 const names=["Aliza", "Amplisa", "Annor", "Abhaya", "Elly", "Paige", "Basanti", "Blaise", "Kyoko", "Klaudia", "Kundri", "Kyle", "Visala", "Elexa", "Floria", "Fiona", "Gwinni", "Gaile", "Hannah", "Heather", "Iantha", "Diane", "Isolde", "Divo", "Ithera", "Itonya", "Liene", "Maeko", "Mahala", "Liaza", "Meghan", "Olena", "Oriana", "Ryann", "Rozene", "Raissa", "Sharyn", "Shikha", "Debi", "Tylena", "Wendy"];
 const profile={variant,level,name:names[Math.floor(Math.random()*names.length)],xp:0};
 const row=rogueRow(profile);
 return {profile,price:Math.max(row.Gold,Math.floor(row.Gold*(1+.15*(level-row.Level))))};
}
function restoreRogue(full=false){
 const profile=hero.rogueProfile??={variant:0,level:Math.max(1,Math.min(hero.level,3)),name:'Flavie',xp:0};
 hero.mercenary=true;
 merc={id:'merc',name:profile.name,x:hero.x+20,y:hero.y,hp:hero.rogueLife??Infinity,attackCD:0};
 syncRogueGear();if(full)merc.hp=merc.maxhp;
 return merc;
}
function rogueRevivePrice(){return Math.min(50000,15*Math.floor(hero.rogueProfile.level**2/2));}
function rogueRecruit(offer){hero.rogueProfile=offer.profile;restoreRogue(true);save();}
function rogueHireRoster(){
 const offers=[rogueOffer(0),rogueOffer(1)];
 const choices=offers.map(({profile,price},i)=>'<button data-hire-rogue="'+i+'">'+esc(profile.name)+' &middot; Level '+profile.level+' &middot; '+(profile.variant?'Cold':'Fire')+' Arrow &middot; '+price+' gold</button>').join('');
 panel('Hire a Rogue Scout',(hero.mercenary?'<p>Hiring a new scout replaces '+esc(merc.name)+' and returns her equipment to your backpack.</p>':'')+choices);
 $$('[data-hire-rogue]').forEach(button=>button.onclick=()=>hireRogue(offers[Number(button.dataset.hireRogue)]));
}
function hireRogue(offer){
 const returned=Object.values(hero.rogueGear||{}).filter(Boolean);
 if(!bagFits([...hero.bag,...returned]))return overburdened();
 if(!pay(offer.price))return;
 hero.bag.push(...returned);packBag(hero.bag);hero.rogueGear={};rogueRecruit(offer);if(offer.profile.type==='ironWolf'){talk('Asheara');return;}if(offer.profile.type==='barbarian'){closePanel();return;}talk(offer.profile.type==='desertGuard'?'Greiz':'Kashya');
}
function syncRogueGear(){
 if(!merc||!hero.rogueProfile)return;
 const profile=hero.rogueProfile,row=rogueRow(profile),up=profile.level-row.Level,gear=hero.rogueGear||{};
 const stat=(base,growth,scale=1)=>Number(row[base])+Math.trunc(up*row[growth]/scale);
 const bonuses=Object.values(gear).filter(Boolean).flatMap(effectiveItemProperties);
 const bonus=code=>bonuses.filter(p=>p.code===code).reduce((sum,p)=>sum+(p.value||0),0);
 merc.level=profile.level;merc.strength=Math.max(10,stat('Str','Str/Lvl',8))+bonus('str');merc.dexterity=Math.max(10,stat('Dex','Dex/Lvl',8))+bonus('dex');
 merc.maxhp=Math.max(40,stat('HP','HP/Lvl'))+bonus('hp');merc.hp=Math.min(merc.hp,merc.maxhp);
 merc.defense=Math.max(0,stat('Defense','Def/Lvl'))+originalItemDefense(gear.head||{})+originalItemDefense(gear.body||{})+originalItemDefense(gear.off||{});
 merc.attackRating=Math.max(0,stat('AR','AR/Lvl'))+5*merc.dexterity-35+bonus('att');
 const bow=gear.main,range=bow?originalLocalWeaponRange(bow):{min:0,max:0};
 const weaponScale=1+(desertGuardActive()||act5BarbarianActive()?merc.strength:merc.dexterity)/100;
 merc.damageMin=Math.max(0,stat('Dmg-Min','Dmg/Lvl',8))+Math.floor(range.min*weaponScale);
 merc.damageMax=Math.max(1,stat('Dmg-Max','Dmg/Lvl',8))+Math.floor(range.max*weaponScale);
 merc.damage=(merc.damageMin+merc.damageMax)/2;
 const resist=Math.max(0,stat('Resist','Resist/Lvl',4));
 merc.nativeResist={};for(const [key,property] of [['fire','res-fire'],['cold','res-cold'],['light','res-ltng'],['poison','res-pois']])merc.nativeResist[key]=Math.min(75,resist+bonus(property)+bonus('res-all'));
}
function hirelingLevelCost(profile){
 const l=profile.level;
 return rogueRow(profile)['Exp/Lvl']*((l+1)**2*(l+2)-l*l*(l+1));
}
function awardRogueExperience(enemy,source){
 if(!merc||merc.hp<=0||!hero.rogueProfile||merc.level>=Math.min(hero.level,98))return;
 if(source!==merc&&source!==hero&&!summons.includes(source))return;
 const p=hero.rogueProfile,l=p.level,threshold=hirelingLevelCost(p);
 const amount=Math.min(Math.floor(threshold/64),d2MonsterExperience(enemy,l,{players:mode==='coop'?2:1}));
 p.xp+=source===merc?amount:Math.floor(amount*86/256);
 if(p.xp>=threshold){p.xp-=threshold;p.level++;syncRogueGear();merc.hp=merc.maxhp;}
}
function rogueAttack(a,target){
 const profile=hero.rogueProfile;if(!profile)return;
 const row=rogueRow(profile),up=profile.level-row.Level;
 if(ironWolfActive()){ironWolfAttack(a,target,row,up);return;}
 if(act5BarbarianActive()){act5MercAttack(a,target,row,up);return;}
 if(desertGuardActive()){if(dist(a,target)<80&&enemyMissileLineClear(a,target,1)&&originalPetHitCheck(a,target)){hit(target,allyMeleeDamage(a),'physical',false,a);if(target.hp>0&&enemyAIChance(row.Chance1))hit(target,allyMeleeDamage(a),'physical',false,a);}return;}
 const rank=i=>Math.max(0,Math.min(32,row['Level'+i]+Math.floor(up*row['LvlPerLvl'+i]/32)));
 const elemental=rank(2)>0&&(profile.variant===0||profile.level>=6)?Math.max(0,row.Chance2+Math.floor(up*row.ChancePerLvl2/4)):0;
 const sight=rank(1)>0?row.Chance1:0,roll=Math.random()*(row.DefaultChance+sight+elemental);
 if(roll<sight){
  const skill=originalSkillBehavior('Inner Sight',rank(1),{});
  for(const enemy of area.enemies)if(enemy.hp>0&&dist(a,enemy)<(skill.radiusSubtiles||20)*TILE/5)enemy.curse={name:'Inner Sight',rank:rank(1),time:skill.durationSeconds};
  return;
 }
 const special=roll<sight+elemental,element=profile.variant?'cold':'fire',parts=[];
 let damage=Math.floor(a.damageMin+Math.random()*(a.damageMax-a.damageMin+1));
 damage*=1+(allyAuraStat(a,'damagepercent')+originalSpiritStat(a,'damagepercent'))/100;
 if(special){const converted=damage*Math.min(1,(3+2*(rank(2)-1))/100);damage-=converted;parts.push([element,converted+(d2RollSkillDamage(row.Skill2,rank(2),{})||0)]);}
 for(const item of Object.values(hero.rogueGear||{}))for(const p of effectiveItemProperties(item)){
  const el={'dmg-fire':'fire','dmg-cold':'cold','dmg-ltng':'lightning'}[p.code];
  if(el)parts.push([el,p.min+Math.floor(Math.random()*(p.max-p.min+1))]);
 }
 shoot(a,target,damage,'physical',{owner:a,rogueArrow:true,born:clock,rogueElements:parts,rogueCold:special&&profile.variant===1?originalSkillBehavior(row.Skill2,rank(2),{}).elementDurationSeconds:0});
}
function rogueInventory(){
 if(!merc||merc.hp<=0||hero.awaitingRespawn)return;
 const gear=hero.rogueGear??={},level=merc.level||hero.level;
 const box=(x,y,w,h)=>`left:${100*x/320}%;top:${100*y/432}%;width:${100*w/320}%;height:${100*h/432}%`;
 const slotButton=(slot,label,x,y,w,h)=>{
  const item=gear[slot],title=item?itemLabel(item):label;
  return `<button class="hire-slot" style="${box(x,y,w,h)}" data-rogue-remove="${slot}" title="${esc(title)}" aria-label="${esc(title)}" ${item?'':'disabled'}>${item?itemIcon(item):''}</button>`;
 };
 const slots=slotButton('main','Weapon',16,45,60,116)+slotButton('head','Helm',131,2,59,59)+slotButton('body','Armor',131,73,59,88);
 const cell=(content,x,y,w,h)=>`<span class="hire-cell" style="${box(x,y,w,h)}">${esc(String(content))}</span>`;
 const progress=hero.rogueProfile.xp||0,cost=hirelingLevelCost(hero.rogueProfile);
 let stats=cell(merc.name,4,197,153,21)+cell(act5BarbarianActive()?'Barbarian':desertGuardActive()?'Desert Guard':hero.rogueProfile?.type==='ironWolf'?'Iron Wolf':'Rogue Scout',161,197,154,21)
  +cell('Experience '+progress,5,222,126,37)+cell('Lvl '+level,134,222,51,37)+cell(level>=98?'Max level':'Next '+cost,191,222,122,37);
 const left=[['Strength',merc.strength],['Dexterity',merc.dexterity],['Damage',merc.damageMin+'–'+merc.damageMax],['Defense',merc.defense]];
 const right=[['Fire',merc.nativeResist.fire],['Cold',merc.nativeResist.cold],['Lightning',merc.nativeResist.light],['Poison',merc.nativeResist.poison]];
 for(let i=0;i<4;i++){const y=264+24*i;stats+=cell(left[i][0],5,y,98,21)+cell(left[i][1],105,y,51,21)+cell(right[i][0]+' resist',164,y,97,21)+cell(right[i][1]+'%',263,y,49,21);}
 stats+=cell('Life '+Math.ceil(merc.hp)+' / '+merc.maxhp,5,383,250,33);
 const choices=hero.bag.map((v,i)=>rogueGearSlot(v)?`<button data-rogue-equip="${i}" title="${esc(itemLabel(v))}">${itemIcon(v)} ${esc(itemLabel(v))}</button>`:'').join('');
 panel(esc(merc.name),`<div class="hire-sheet">${slots}${stats}<button class="native-panel-close" style="${box(272,385,32,32)}" aria-label="Close companion inventory" onclick="closePanel()"></button></div>${choices?'<aside class="hire-pack"><h3>Backpack</h3>'+choices+'</aside>':''}`,'native-hireling');
 panelKind='hireling';
 document.querySelectorAll('[data-rogue-remove]').forEach(btn=>btn.onclick=()=>{const slot=btn.dataset.rogueRemove;if(!gear[slot]||!receiveItem(gear[slot],false))return;delete gear[slot];syncRogueGear();save();rogueInventory();});
 document.querySelectorAll('[data-rogue-equip]').forEach(btn=>btn.onclick=()=>{
  const i=Number(btn.dataset.rogueEquip),v=hero.bag[i],slot=rogueGearSlot(v);refreshItemRequirements(v);
  if(!v.identified||v.requiredLevel>level||v.requiredStrength>merc.strength||v.requiredDexterity>merc.dexterity)return tell(merc.name+' cannot equip this item.');
  const bag=hero.bag.slice();bag.splice(i,1);if(gear[slot])bag.push(gear[slot]);if(!bagFits(bag))return overburdened();
  hero.bag=bag;packBag(bag);gear[slot]=v;syncRogueGear();save();rogueInventory();
 });
}
function showRoguePortrait(){
 if(typeof document==='undefined'||!document.getElementById)return;
 let button=document.getElementById('rogue-portrait');
 if(!merc||merc.hp<=0){button?.remove();return;}
 if(!button){
  button=document.createElement('button');button.id='rogue-portrait';button.title=merc.name+' - Hireling inventory (O)';button.setAttribute('aria-label',button.title);
  button.style.cssText='position:absolute;right:12px;top:12px;width:48px;height:53px;padding:0;pointer-events:auto;background:#111 url(assets/ui/rogue-portrait.png) center top / 46px 46px no-repeat;border:1px solid #8e7651;image-rendering:pixelated';
  button.innerHTML='<span style="display:block;position:absolute;left:0;bottom:0;height:4px;background:#a62218"></span>';ui.append(button);
  button.onclick=rogueInventory;button.oncontextmenu=e=>{e.preventDefault();rogueInventory();};
 }
 button.firstElementChild.style.width=Math.max(0,100*merc.hp/merc.maxhp)+'%';
}
// Local characters carry their oldest equipped corpse into the next game.
function corpsesForNextGame(corpses=[]){
 const equipped=corpses.filter(c=>c&&Object.keys(c.gear||{}).length);
 // Older saves promised recovery of every corpse. Honor those existing items.
 return equipped.filter((c,index)=>index===0||!c.localCorpseVersion);
}
function recordPlayerCorpse(){
 const gear=hero.equipment||{},corpse={localCorpseVersion:1,type:'playerCorpse',name:hero.name+"'s corpse",x:hero.x,y:hero.y,gear};
 (hero.corpses??=[]).push(corpse);area.objects.push(corpse);
 hero.equipment={};syncEquipment();recalc();hero.hp=0;
 const carried=hero.gold,bank=hero.stashGold||0,rate=Math.min(20,hero.level)/100;
 const assessed=Math.floor((carried+bank)*rate);
 const penalty=mode==='coop'?assessed:Math.min(assessed,Math.max(0,carried-hero.level*500));
 if(penalty>carried)hero.stashGold=Math.max(0,bank-(penalty-carried));
 if(carried>penalty)area.drops.push({type:'drop',name:'Gold',gold:carried-penalty,x:hero.x+12,y:hero.y});
 hero.gold=0;hero.awaitingRespawn=true;save();
 beginPlayerDeathScene(corpse,carried>0||penalty>0);
}
function returnFromDeath(){
 playerDeathScene=null;delete hero.awaitingRespawn;closePanel();const town=hero.currentAct===5?'zone109':hero.currentAct===4?'zone103':hero.currentAct===3?'docks':hero.currentAct===2?'lut':'camp';
 hero.hp=hero.maxhp;hero.mp=hero.maxmp;hero.st=hero.maxst;enterArea(town,null);save();
}
function recoverPlayerCorpse(o){
 for(const [slot,v] of Object.entries(o.gear)){
  if(!hero.equipment[slot]&&meetsReplacementRequirements(v,slot)&&!(slot==='off'&&needsBothHands(hero.equipment.main,v))&&!(slot==='main'&&needsBothHands(v,hero.equipment.off)&&hero.equipment.off))hero.equipment[slot]=v;
  else if(!receiveItem(v,false))continue;
  delete o.gear[slot];
 }
 if(!Object.keys(o.gear).length){hero.corpses=hero.corpses.filter(c=>c!==o);area.objects=area.objects.filter(c=>c!==o);}
 syncEquipment();recalc();save();
}
