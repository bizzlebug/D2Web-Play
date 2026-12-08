// Original TBL wording and ItemStatCost description priorities, separate from saved rolls.
function nativeItemString(key,fallback=key){return ORIGINAL_ITEM_STRINGS[key]||D2_DATA.strings[key]||fallback;}
function nativeItemPropertyStat(code){const aliases={'dmg%':'item_maxdamage_percent','dmg-min':'mindamage','dmg-max':'maxdamage','dmg-norm':'mindamage','all-stats':'strength'},property=D2_DATA.Properties.find(r=>r.code===code);return D2_DATA.ItemStatCost.find(r=>r.Stat===(aliases[code]||property?.stat1));}
function nativeItemPropertyLine(source){
 const stat=nativeItemPropertyStat(source.code),p=effectiveItemProperties({properties:[source]})[0]||source,n=source.code.endsWith('/lvl')?originalPerLevelValue(source):p.value,code=source.code;
 let text;
 if(code==='skill-rand'){const skill=itemSkillRecord(n);text='+'+source.param+' to '+(skill?.skill||n);}
 else if(code==='randclassskill'){const cls=['Amazon','Sorceress','Necromancer','Paladin','Barbarian','Druid','Assassin'][n];text='+3 to '+cls+' Skill Levels';}
 else if(code==='reanimate'){const monster=D2_DATA.MonStats.find(r=>D2N(r.hcIdx)===D2N(source.param));text=n+'% Reanimate as: '+D2S(monster?.NameStr||source.param);}
 else if(code==='howl')text='Hit Causes Monster to Flee '+Math.round(n*100/128)+'%';
 else if(code==='dmg-mag'||code==='dmg-norm')text='Adds '+p.min+'-'+p.max+(code==='dmg-mag'?' Magic':'')+' Damage';
 else if(code==='dmg-pois'){const frames=D2N(p.param),lo=Math.round(p.min*frames/256),hi=Math.round(p.max*frames/256);text='Adds '+(lo===hi?lo:lo+'-'+hi)+' Poison Damage over '+(frames/25)+' seconds';}
 else if(code.startsWith('pierce-'))text='-'+Math.abs(n)+'% '+nativeItemString(stat.descstrpos);
 else if(code==='reduce-ac')text='-'+Math.abs(n)+'% '+nativeItemString(stat?.descstrpos,'Target Defense');
 else if(code==='dmg%')text='+'+n+'% '+nativeItemString('strModEnhancedDamage','Enhanced damage');
 else if(code==='skilltab'){const tabs=['Bow and Crossbow','Passive and Magic','Javelin and Spear','Fire','Lightning','Cold','Curses','Poison and Bone','Summoning','Combat','Offensive Auras','Defensive Auras','Combat','Combat Masteries','Warcries','Summoning','Shape Shifting','Elemental','Traps','Shadow Disciplines','Martial Arts'];text='+'+n+' to '+(tabs[Math.floor(D2N(p.param)/8)*3+D2N(p.param)%8]||'Skill Tree')+' Skills';}
 else if(code==='rep-dur'){const rate=D2N(p.param)||n,seconds=Math.max(1,Math.ceil(100/Math.max(1,rate)));let count=0;text=nativeItemString('ModStre9u','Repairs %d durability in %d seconds').replace(/%d/g,()=>String(++count===1?1:seconds));}
 else if(['ama','sor','nec','pal','bar','dru','ass'].includes(code)){const keys={ama:'ModStr3a',sor:'ModStr3d',nec:'ModStr3c',pal:'ModStr3b',bar:'ModStr3e',dru:'ModStre8a',ass:'ModStre8b'};text='+'+n+' '+nativeItemString(keys[code]);}
 else if(code==='all-stats')text='+'+n+' '+nativeItemString('Moditem2allattrib','to All Attributes');
 else if(code==='oskill'||code==='skill'){const record=itemSkillRecord(p.param);text='+'+n+' to '+(record?.skill||p.param);}
 else if(code==='res-all'){const label=nativeItemString('strModAllResistances','All Resistances +%d');text=label.replace('%d',String(n));}
 else if(stat?.descstrpos&&!code.endsWith('-skill')&&code!=='charged'&&code!=='aura'&&!['dmg-fire','dmg-cold','dmg-ltng','dmg-pois','dmg-mag','dmg-elem','dmg-norm'].includes(code)){
  const label=nativeItemString(n<0?stat.descstrneg:stat.descstrpos),func=D2N(stat.descfunc),valuePosition=D2N(stat.descval),signed=(n>=0?'+':'')+n;
  const amount=[2,4,7,8,9].includes(func)?([4,8].includes(func)?signed:String(n))+'%':[1,6].includes(func)?signed:String(n);
  text=/%[+\-0-9]*d/.test(label)?label.replace(/%[+\-0-9]*d/g,String(n)).replace(/%%/g,'%'):valuePosition===0?label:valuePosition===2?label+' '+amount:amount+' '+label;
  if(code.includes('/lvl'))text+=' '+nativeItemString(stat.descstr2,'(Based on Character Level)');
 }else text=propertyText(p).replace(/–/g,'-');
 return{text,priority:D2N(stat?.descpriority)};
}
// The original description groups equal attributes and resistances after adding
// their contributions. Work on copies so inspecting an item never changes its roll.
function groupedItemProperties(merged){
 const props=[];
 for(const p of merged){
  if(p.code==='dmg-elem'){
   for(const element of ['fire','ltng','cold'])props.push({...p,code:'dmg-'+element});
  }else if(p.code==='res-all-max'){
   for(const element of ['fire','ltng','cold','pois'])props.push({...p,code:'res-'+element+'-max'});
  }else props.push(p);
 }
 for(const [group,keys] of [['all-stats',['str','dex','vit','enr']],['res-all',['res-fire','res-cold','res-ltng','res-pois']]]){
  const common=props.find(p=>p.code===group);
  const parts=keys.map(key=>props.find(p=>p.code===key));
  if(!parts.some(Boolean))continue;
  const values=parts.map(p=>(p?.value||0)+(common?.value||0));
  for(const p of [...parts,common])if(p)props.splice(props.indexOf(p),1);
  if(values.every(n=>n===values[0]))props.push({code:group,value:values[0]});
  else keys.forEach((code,i)=>{if(values[i])props.push({code,value:values[i]});});
 }
 for(const element of ['fire','ltng','cold','pois']){
  const lo=props.find(p=>p.code===element+'-min'),hi=props.find(p=>p.code===element+'-max');
  if(!lo||!hi)continue;
  const len=props.find(p=>p.code===element+'-len');
  if(element==='pois'&&!len)continue;
  for(const p of [lo,hi,len])if(p)props.splice(props.indexOf(p),1);
  props.push({code:'dmg-'+element,min:lo.value,max:hi.value,param:len?.value||0});
 }
 return props.filter(p=>!p.code.startsWith('*')&&!['ethereal','sock'].includes(p.code));
}
function originalItemLines(v){
 const line=(text,color='white')=>({segments:[{text:String(text),color}]}),known=v.identified!==false,q=itemQuality(v),color=v.runeword?'gold':({magic:'blue',rare:'yellow',unique:'gold',set:'green'}[q]||((v.sockets||v.ethereal)&&['normal','superior'].includes(q)?'gray':'white')),names=String(itemLabel(v)||v.base||'Item').split(/\r?\n/).filter(Boolean),title=names.pop()||'Item',lines=[line(title,color)],base=D2_BASES[v.code],armor=base?base.table==='Armor':v.type==='armor'&&!['neck','ring1','ring2'].includes(itemSlot(v));
 if(known&&(v.runeword||['rare','unique','set'].includes(q))&&v.base&&title!==v.base)lines.push(line(v.base,v.runeword?'white':color));
 lines.push(...names.map(text=>line(text)));
 if(base&&d2Type(base,'char'))lines.push(line(nativeItemString('ItemExpcharmdesc','Keep in inventory to gain bonus')));
 const misc=originalMiscItemLines(v,line);if(misc){lines.push(...misc);return lines;}
 const formula=(v.socketContents||[]).map(s=>D2_SOCKET_BY_CODE[s.code]?.letter||s.code).join('');if(v.runeword&&formula)lines.push(line("'"+formula+"'",'gold'));
 if(armor)lines.push({segments:[{text:nativeItemString('ItemStats1h','Defense:')+' ',color:'white'},{text:String(known?originalItemDefense(v):(v.baseDefense??v.defense??v.power??0)),color:known&&(v.properties||[]).some(p=>['ac','ac%','ac/lvl'].includes(p.code))?'blue':'white'}]});
 if(versatileSword(v))lines.push(line(nativeItemString('ItemStats1l','One-Hand Damage:')+' '+originalItemDamageText(v,known,true)));
 if(v.type==='weapon')lines.push({segments:[{text:nativeItemString(twoHanded(v)?'ItemStats1m':'ItemStats1l',twoHanded(v)?'Two-Hand Damage:':'One-Hand Damage:')+' ',color:'white'},{text:originalItemDamageText(v,known),color:known&&(v.properties||[]).some(p=>p.code.startsWith('dmg'))?'blue':'white'}]});
 if((v.maxDurability||v.type==='weapon')&&!v.indestructible&&!D2N(D2_BASES[v.code]?.nodurability))lines.push(line(nativeItemString('ItemStats1d','Durability:')+' '+(v.durability??v.maxDurability??100)+' '+nativeItemString('ItemStats1j','of')+' '+(v.maxDurability??100)));
 if(v.quantity)lines.push(line(nativeItemString('ItemStats1i','Quantity:')+' '+v.quantity));
 if(v.requiredClass)lines.push(line(originalItemClassName(v.requiredClass)+' Only'));
 for(const[key,value,ok]of [['ItemStats1e',v.requiredStrength,gearStat('str')>=v.requiredStrength],['ItemStats1f',v.requiredDexterity,gearStat('dex')>=v.requiredDexterity],['ItemStats1p',known?v.requiredLevel:D2N(base?.levelreq),hero.level>=(known?v.requiredLevel:D2N(base?.levelreq))]])if(value)lines.push(line(nativeItemString(key)+' '+value,ok?'white':'red'));
 const merged=[];for(const p of known?v.properties||[]:[]){const old=merged.find(o=>o.code===p.code&&o.param===p.param&&!['charged','dmg-fire','dmg-cold','dmg-ltng','dmg-pois','dmg-mag','dmg-elem','dmg-norm'].includes(p.code)&&!p.code.endsWith('-skill'));if(old)old.value+=p.value;else merged.push({...p});}
 const properties=groupedItemProperties(merged).map(nativeItemPropertyLine).filter(p=>p.text).sort((a,b)=>b.priority-a.priority);lines.push(...properties.map(p=>line(p.text,'blue')));
 if(!known)lines.push(line(nativeItemString('ItemStats1b','Unidentified'),'red'));
 if(known&&v.itemSkill&&!(v.properties||[]).some(p=>p.code==='skill'&&p.param===v.itemSkill))lines.push(line('+1 to '+v.itemSkill,'blue'));
 if(known&&v.set){lines.push(...setItemProperties(v).map(nativeItemPropertyLine).filter(p=>p.text).sort((a,b)=>b.priority-a.priority).map(p=>line(p.text,'green')));if(Object.values(hero.equipment||{}).includes(v))lines.push(...equippedSetProperties(v.set).map(nativeItemPropertyLine).filter(p=>p.text).sort((a,b)=>b.priority-a.priority).map(p=>line(p.text,'gold')));lines.push(line(D2S(v.set),'gold'));for(const part of D2_DATA.SetItems.filter(p=>p.set===v.set)){const name=D2S(part.index),owned=Object.values(hero.equipment||{}).some(item=>item?.identified!==false&&item?.set===v.set&&(item?.name===name||item?.setIndex===part.index));lines.push(line(name,owned?'green':'red'));}}
 if(v.ethereal)lines.push(line('Ethereal (Cannot be Repaired)','blue'));
 if(v.sockets)lines.push(line(nativeItemString('Socketable','Socketed')+' ('+v.sockets+')','blue'));
 return lines;
}
function originalItemLineWidth(segments){const f=ORIGINAL_FONT_META[16];return segments.reduce((width,s)=>width+[...s.text].reduce((n,c)=>n+f.advance[c.charCodeAt(0)<256?c.charCodeAt(0):63],0)+2,0);}
function originalItemTooltip(v,options={}){
 const lines=originalItemLines(v);if(options.cost!==undefined)lines.push({segments:[{text:nativeItemString('cost','Cost:').trim()+' '+options.cost+' Gold',color:'white'}]});
 const width=Math.max(...lines.map(l=>originalItemLineWidth(l.segments))),scale=Math.min(1,(innerWidth-24)/(width+16),(innerHeight-24)/(lines.length*17+12));
 const text=(segment)=>originalBitmapText(segment.text,16,scale).replaceAll(ORIGINAL_FONT_META[16].src,segment.color==='white'?ORIGINAL_FONT_META[16].src:'assets/ui/font16-'+segment.color+'.png');
 return '<div class="native-item-tooltip" role="img" aria-label="'+esc(lines.map(l=>l.segments.map(s=>s.text).join('')).join(' | '))+'" style="width:'+Math.ceil(width*scale)+'px;--item-line-height:'+(17*scale)+'px">'+lines.map(l=>'<div class="native-item-line">'+l.segments.map(text).join('')+'</div>').join('')+'</div>';
}
function positionOriginalItemTooltip(tip,anchor){
 if(tip.parentElement!==document.body){tip.setAttribute('data-original-item-portal','');document.body.append(tip);}
 tip.style.position='fixed';tip.style.width='max-content';tip.style.maxWidth='calc(100vw - 16px)';tip.style.maxHeight='none';
 const w=tip.offsetWidth,h=tip.offsetHeight,left=Math.max(8,Math.min(innerWidth-w-8,(anchor.left+anchor.right-w)/2));let top=anchor.bottom+3;
 if(top+h>innerHeight-8)top=anchor.top-h-3;if(top<8)top=Math.max(8,innerHeight-h-8);
 tip.style.left=left+'px';tip.style.top=top+'px';
}

function resetOriginalItemTooltip(tip){for(const name of ['position','width','max-width','max-height','left','top'])tip.style.removeProperty(name);}

function originalRunewordLines(v){return originalItemLines(v);}
function originalRunewordTooltip(v){return originalItemTooltip(v);}
function originalItemClassName(code){return{ama:'Amazon',sor:'Sorceress',nec:'Necromancer',pal:'Paladin',bar:'Barbarian',dru:'Druid',ass:'Assassin'}[code]||code;}
function originalItemDamageText(v,known,oneHand=false){
 let {min,max}=known&&v.generationVersion?originalLocalWeaponRange(v,oneHand):{min:v.damageMin,max:v.damageMax};const b=D2_BASES[v.code];
 if(!known&&b?.table==='Weapons'){const factor=(v.ethereal?1.5:1)*(v.quality==='inferior'?.75:1);min=Math.max(1,Math.floor(D2N(b[v.twoHanded&&!oneHand?'2handmindam':'mindam'])*factor));max=Math.max(min,Math.floor(D2N(b[v.twoHanded&&!oneHand?'2handmaxdam':'maxdam'])*factor));}
 if(!Number.isFinite(min)||!Number.isFinite(max)){
  const row=b||whirlwindWeaponRow(v),prefix=twoHanded(v)&&!oneHand?'2hand':'';
  if(!Number.isFinite(min)&&Number(row[prefix+'mindam'])>0)min=Number(row[prefix+'mindam']);
  if(!Number.isFinite(max)&&Number(row[prefix+'maxdam'])>0)max=Number(row[prefix+'maxdam']);
 }
 if(!Number.isFinite(min))min=v.power||0;if(!Number.isFinite(max))max=min;
 return min+' '+nativeItemString('to','to')+' '+max;
}
function originalMiscItemLines(v,line){
 const b=D2_BASES[v.code];if(b&&(d2Type(b,'char')||d2Type(b,'jewl')||d2Type(b,'ring')||d2Type(b,'amul')))return null;
 if(D2_SOCKET_BY_CODE[v.code]){
  const row=D2_SOCKET_BY_CODE[v.code],lines=[line(nativeItemString('ExInsertSockets','Can be Inserted into Socketed Items'))];
  for(const[group,key]of [['weaponMod','StrGemX3'],['helmMod','StrGemX4'],['shieldMod','StrGemX2']]){const props=socketProperties(row,group,()=>0);if(!props.length)continue;lines.push(line(nativeItemString(key)));lines.push(...props.map(p=>line(nativeItemPropertyLine(p).text,'blue')));}
  if(v.requiredLevel)lines.push(line(nativeItemString('ItemStats1p','Required Level:')+' '+v.requiredLevel,hero.level>=v.requiredLevel?'white':'red'));return lines;
 }
 if(scrollKind(v)){const lines=[];if(isTome(v))lines.push(line(nativeItemString('ItemStats1i','Quantity:')+' '+scrollUnits(v)));lines.push(line(nativeItemString('RightClicktoUse','Right Click to Use')));return lines;}
 const potion=potionType(v),description=ORIGINAL_MISC_DESCRIPTIONS[v.code];
 if(potion){const lines=[];if(description?.spelldesc==='1'&&description.spelldescstr)lines.push(line(nativeItemString(description.spelldescstr)));lines.push(line(nativeItemString('RightClicktoUse','Right Click to Use')));return lines;}
 if(v.type==='misc'&&!(v.properties||[]).length){const lines=[];if(v.quantity)lines.push(line(nativeItemString('ItemStats1i','Quantity:')+' '+v.quantity));if(v.requiredLevel)lines.push(line(nativeItemString('ItemStats1p','Required Level:')+' '+v.requiredLevel,hero.level>=v.requiredLevel?'white':'red'));return lines;}
 return null;
}
// Belt items use the same native description without changing click/drag handlers.
function bindBeltItemTooltip(button,index){
 let tip=document.querySelector('#hud-item-tooltip');if(!tip){tip=document.createElement('div');tip.id='hud-item-tooltip';tip.className='hover-item';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.append(tip);}
 let active=false;tip.hidden=true;tip.itemTooltipOwner=null;
 const hide=()=>{if(tip.itemTooltipOwner===button){tip.hidden=true;tip.itemTooltipOwner=null;}active=false;};
 const show=()=>{const item=hero.beltSlots?.[index];if(carriedItem||!item||typeof item!=='object'){hide();return;}if(active&&!tip.hidden&&tip.itemTooltipOwner===button)return;resetOriginalItemTooltip(tip);tip.innerHTML=originalItemTooltip(item);tip.hidden=false;active=true;tip.itemTooltipOwner=button;positionOriginalItemTooltip(tip,button.getBoundingClientRect());};
 button.removeAttribute?.('title');button.onmouseenter=button.onfocus=show;button.onmouseleave=button.onblur=hide;button.onmousemove=()=>{if(carriedItem)hide();else if(!active||tip.hidden)show();};
}

function clearOriginalItemTooltipPortals(){document.querySelectorAll('[data-original-item-portal]').forEach(tip=>tip.remove());const belt=document.querySelector('#hud-item-tooltip');if(belt)belt.hidden=true;}
