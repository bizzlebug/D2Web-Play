// Explicit testing controls; normal progression never calls these actions.
function testTools(){
 if(screen!=='game'||hero.dead)return;
 panel('Test tools · F9',`<p>${esc(hero.name)} · Level ${hero.level}${hero.testing?' · TEST COPY':''}</p><p class="test-note">Changes save to this character. Create a test copy first to keep your original progress.</p><button id="test-copy">Create test copy</button><div class="test-grid"><button data-test="level">Level up +1</button><button data-test="levels">Level up +5</button><button data-test="skills">+10 skill points</button><button data-test="stats">+10 attribute points</button><button data-test="gold">+10,000 gold</button><button id="test-item-picker">Give item</button><button data-test="gear">Roll random level-appropriate gear</button><button data-test="heal">Restore life & mana</button><button data-test="life">4 healing potions</button><button data-test="mana">4 mana potions</button><button data-test="rejuv">4 rejuvenation potions</button><button data-test="scrolls">10 of each scroll</button><button data-test="reveal">Reveal current map</button></div><label for="test-runeword">Runeword ingredients</label><select id="test-runeword">${D2_RUNEWORDS.map(r=>`<option value="${r.Name}">${esc(D2_RUNEWORD_NAMES[r.Name]||r['Rune Name'])}${D2N(r.server)?' (ladder)':''}</option>`).join('')}</select><button id="test-runeword-kit">Give base and runes</button><label for="test-area">Travel to an area</label><select id="test-area">${Object.entries(AREA_DEFS).map(([id,a])=>`<option value="${id}" ${id===areaId?'selected':''}>${esc(a.name)}</option>`).join('')}</select><button id="test-travel">Travel</button><p class="test-note">F9 or Escape to close. The game pauses while this menu is open.</p>`,'test-tools');
 panelKind='testing';
 $$('[data-test]').forEach(b=>b.onclick=()=>testAction(b.dataset.test));
 $('#test-runeword-kit').onclick=()=>giveRunewordMaterials($('#test-runeword').value);
 $('#test-item-picker').onclick=testItemPicker;
 $('#test-copy').onclick=()=>testAction('copy');
 $('#test-travel').onclick=()=>{const id=$('#test-area').value;if(AREA_DEFS[id]){enterArea(id);save();tell('Test travel: '+AREA_DEFS[id].name)}};
}
function testAction(action){
 if(screen!=='game'||hero.dead)return;
 let message='Test changes saved.';
 if(action==='copy'){
  save();const copy=structuredClone(hero);copy.id=Math.max(Date.now(),...saves.map(s=>Number(s.id)||0))+1;copy.name=hero.name.replace(/ \[Test\]$/,'').slice(0,18)+' [Test]';copy.testing=true;hero=copy;save();start();message='Test copy created. Your original character is unchanged.';
 }else if(action==='level'||action==='levels'){
  for(let i=0;i<(action==='level'?1:5)&&hero.level<99;i++)gainXP(xpNext()-hero.xp);
 }else if(action==='gear'){if(!equipFullTestGear())return;message='Random level '+hero.level+' loot gear equipped. Previous equipment moved to your stash.';}
 else if(action==='skills')hero.skillPoints+=10;
 else if(action==='stats')hero.statPoints+=10;
 else if(action==='gold')hero.gold+=10000;
 else if(action==='heal'){hero.hp=hero.maxhp;hero.mp=hero.maxmp;hero.st=hero.maxst;hero.castCD=0;hero.attackCD=0;}
 else if(action==='scrolls'){let added=0;for(const kind of ['portal','identify'])for(let i=0;i<10;i++){if(!receiveItem(scrollItem(kind),false))break;added++;}message='Added '+added+' scrolls to your inventory or tomes.';}
 else if(action==='reveal'){for(let i=0;i<COLS*ROWS;i++)if(!area.mask||area.mask.has(i))area.explored.add(i);hero.explored[areaId]=[...area.explored];showMap=true;}
 else if(['life','mana','rejuv'].includes(action)){
  let added=0;for(let i=0;i<4;i++){const item=action==='rejuv'?{code:'rvs',name:'Rejuvenation Potion',base:'Rejuvenation Potion',type:'misc',identified:true,width:1,height:1}:potionItem(action);if(!receiveItem(item))break;added++;}message=`Added ${added} potions to your belt or inventory.${added<4?' No more space.':''}`;
 }else return;
 save();meters();testTools();tell(message);
}

let fullTestGearRoll=0;
function equipFullTestGear(random=null){
 const rng=random||d2Rng((Math.floor(Math.random()*4294967296)^Math.imul(++fullTestGearRoll,0x9e3779b9))>>>0);
 const classCode=['ama','sor','nec','pal','bar','dru','ass'][hero.cls],stats={...hero.stats},equipment={},level=Math.max(1,Math.min(99,hero.level));
 const rows=D2_DATA.TreasureClassEx.filter(r=>/ Equip [ABC]$/.test(r['Treasure Class'])&&D2N(r.level)<=level).sort((a,b)=>D2N(b.level)-D2N(a.level));
 const treasure=rows[0]||D2_TCS['Act 1 Equip A'],bands=[];
 for(let i=1;i<=10;i++){const match=/^(?:weap|armo)(\d+)$/.exec(treasure['Item'+i]||'');if(match)bands.push(Number(match[1]));}
 const ceiling=Math.max(3,...bands),seedItem=()=>d2Rng(d2Rand(rng,4294967296));
 // Legal low-level Strength rings allow a starting caster to wear quilted armour.
 for(const slot of ['ring1','ring2']){
  if(stats.str>=12)break;
  const suffixes=D2_DATA.MagicSuffix.filter(r=>r.mod1code==='str'&&D2N(r.levelreq)<=level&&D2N(r.level)<=level&&D2N(r.spawnable)&&d2Compatible(r,D2_BASES.rin));
  const maxSuffix=Math.max(0,...suffixes.map(r=>D2N(r.level))),suffix=d2Weighted(suffixes.filter(r=>D2N(r.level)>=maxSuffix-10),r=>Math.max(1,D2N(r.frequency)),rng);if(!suffix)continue;
  const itemRng=seedItem(),item=generateItem('rin',level,{quality:'normal',identified:true,rng:itemRng});
  item.quality=item.rolledQuality='magic';item.name=item.base+' '+D2S(suffix.Name);item.properties=d2Properties(suffix,'affix',itemRng);item.affixes=[{name:D2S(suffix.Name),side:'suffix',group:suffix.group,level:D2N(suffix.level)}];item.requiredLevel=D2N(suffix.levelreq);item.testingGear=true;d2Finalize(item,D2_BASES.rin,itemRng);equipment[slot]=item;stats.str+=item.properties.filter(p=>p.code==='str').reduce((n,p)=>n+p.value,0);
 }
 const slots={head:'head',neck:'neck',tors:'body',rarm:'off',larm:'off',rrin:'ring1',lrin:'ring2',belt:'belt',feet:'boots',glov:'gloves'};
 const weaponTypes=[['jave','spea'],['staf','orb'],['wand'],['swor','scep','mace'],['axe','swor','mace','hamm','pole','spea'],['club','mace','axe','pole'],['h2h']][hero.cls];
 if(hero.cls===0&&['bow','crossbow'].includes(hero.weaponType))weaponTypes.splice(0,weaponTypes.length,'bow','xbow');
 const eligible=()=>Object.values(D2_BASES).filter(b=>b.code&&!D2N(b.quest)&&b.spawnable!=='0'&&(b.table==='Misc'||Math.ceil(D2N(b.level)/3)*3<=ceiling)&&D2N(b.levelreq)<=level&&D2N(b.reqstr)<=stats.str&&D2N(b.reqdex)<=stats.dex&&(!D2_TYPES[b.type]?.Class||D2_TYPES[b.type].Class===classCode));
 const fits=v=>v.requiredLevel<=level&&v.requiredStrength<=stats.str&&v.requiredDexterity<=stats.dex&&(!v.requiredClass||v.requiredClass===classCode);
 const uniqueHistory=new Set(droppedUniques);
 try{
  for(const slot of ['neck','ring1','ring2','gloves','belt','boots','head','main','body','off']){
   if(equipment[slot])continue;
   if(slot==='off'&&equipment.main?.twoHanded)continue;
   const pool=eligible().filter(b=>slot==='main'?b.table==='Weapons'&&weaponTypes.some(t=>d2Type(b,t)):slot==='off'?b.table==='Armor'&&slots[D2_TYPES[b.type]?.BodyLoc1]==='off':slot.startsWith('ring')?d2Type(b,'ring'):slots[D2_TYPES[b.type]?.BodyLoc1]===slot);
   const top=Math.max(0,...pool.map(b=>Math.ceil(D2N(b.level)/3)*3)),tier=pool.filter(b=>Math.ceil(D2N(b.level)/3)*3>=top-9);
   let item;
   for(let n=0;n<160&&!item;n++){
    const base=d2Weighted(n<128?tier:pool,b=>Math.max(1,D2N(D2_TYPES[b.type]?.Rarity)),rng);if(!base)break;
    // Test loadouts favour useful loot quality, without changing monster drops.
    const roll=d2Rand(rng,100),quality=n>=152?'normal':level>=25&&roll<25?'unique':level>=15&&roll<40?'set':roll<92?'rare':'magic';
    const value=generateItem(base.code,level,{quality,identified:true,rng:seedItem()});
    if(fits(value)&&!value.properties.some(p=>['str','dex'].includes(p.code)&&p.value<0)&&(['unique','set','rare','magic'].includes(itemQuality(value))||n>=152))item=value;
   }
   if(!item){tell('No usable loot gear found for '+slot+'. Your equipment was preserved.');return false;}
   item.testingGear=true;item.testTreasureClass=treasure['Treasure Class'];equipment[slot]=item;for(const p of item.properties||[])if(p.code==='str'||p.code==='dex')stats[p.code]+=p.value;
  }
 }finally{droppedUniques.clear();for(const id of uniqueHistory)droppedUniques.add(id);}
 cancelCarriedItem();hero.stash??=[];
 for(const item of Object.values(hero.equipment||{}).filter(Boolean)){delete item.gridX;delete item.gridY;hero.stash.push(item);}
 hero.equipment=equipment;syncEquipment();syncBelt();recalc();save();return true;
}

function testItemPicker(){
 panel('Give item',`<label for="give-kind">Item type</label><select id="give-kind"><option value="unique">Unique</option><option value="base">Base item</option></select>
 <label for="give-filter">Search by item or base name</label><input id="give-filter" type="search">
 <label for="give-item">Item</label><select id="give-item"></select>
 <label for="give-sockets">Sockets</label><select id="give-sockets"></select>
 <button id="give-confirm">Give to inventory</button><button id="give-back">Back</button>`,'test-tools');
 panelKind='testing';
 const kind=$('#give-kind'),filter=$('#give-filter'),item=$('#give-item'),sockets=$('#give-sockets'),confirm=$('#give-confirm');
 const baseName=b=>D2S(b.namestr||b.name);
 const uniques=D2_DATA.UniqueItems.filter(r=>D2_BASES[r.code]).map(row=>{
  const label=D2S(row.index),base=D2_BASES[row.code];
  return {base,row,label:label+' — '+baseName(base)+(label!==row.index?' ('+row.index+')':'')+(!D2N(row.enabled)?' [legacy]':'')};
 });
 const bases=Object.values(D2_BASES).filter(b=>b.table==='Armor'||b.table==='Weapons').map(base=>({base,label:baseName(base)+' ('+base.code+')'}));
 let choices=[];
 function refreshSockets(){
  const choice=choices[item.selectedIndex],cap=choice?d2SocketCap(choice.base,99):0;
  sockets.innerHTML='<option value="">Item default</option>'+Array.from({length:cap+1},(_,n)=>`<option value="${n}">${n}</option>`).join('');
  confirm.disabled=!choice;
 }
 function refreshItems(){
  const query=filter.value.trim().toLowerCase();
  choices=(kind.value==='unique'?uniques:bases).filter(c=>c.label.toLowerCase().includes(query)).sort((a,b)=>a.label.localeCompare(b.label));
  item.innerHTML=choices.map(c=>'<option>'+esc(c.label)+'</option>').join('');
  refreshSockets();
 }
 filter.oninput=refreshItems;kind.onchange=refreshItems;item.onchange=refreshSockets;
 confirm.onclick=()=>{
  const choice=choices[item.selectedIndex];if(!choice)return;
  const value=generateTestItem(choice.base,choice.row,sockets.value);
  if(!receiveItem(value,false))return;
  save();meters();tell(value.name+' added to inventory.');
 };
 $('#give-back').onclick=testTools;refreshItems();
}
function generateTestItem(base,row,sockets){
 const item=generateItem(base.code,99,{quality:row?'unique':'normal',testUnique:row,identified:true});
 if(sockets!=='')item.sockets=Math.max(0,Math.min(d2SocketCap(base,99),Math.trunc(Number(sockets))||0));
 return item;
}
