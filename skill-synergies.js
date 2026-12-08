function originalSkillSynergies(name,hardPoints={}){
 const row=D2_SKILL_BEHAVIOR_DATA[name];if(!row)return [];
 const result=new Map();for(const [field,expression]of Object.entries(row)){
  if(!/calc/i.test(field)||typeof expression!=='string')continue;
  for(const match of expression.matchAll(/skill\('([^']+)'\.(blvl|lvl)\)/g)){
   const other=D2_SKILL_ALIASES[match[1]]||match[1];if(other===name)continue;
   const key=other+'|'+match[2],record=result.get(key)||{name:other,investedOnly:match[2]==='blvl',points:hardPoints[other]||0,affects:[]};
   const label=field==='EDmgSymPerCalc'?'elemental damage':field==='DmgSymPerCalc'?'physical damage':field==='ELenSymPerCalc'?'duration':/lencalc/.test(field)?'duration':field==='calc1'&&/hp/i.test(row['*calc1 desc']||'')?'summon life':'skill effect';
   if(!record.affects.includes(label))record.affects.push(label);result.set(key,record);
  }
 }return [...result.values()];
}
function originalSkillDamageMarkup(name){
 const n=Math.max(1,rank(name)),b=combatSkill(name,n),fmt=v=>Number(v.toFixed(2)).toLocaleString(),parts=[];
 for(const r of [b.physicalDamage,b.elementalDamage])if(r&&r.max>0&&['physical','fire','cold','lightning','magic','poison'].includes(r.element)){
  let mult=1,unit='per hit';if(r.unit==='perFrame'){mult=25;unit='per second';}
  if(r.element==='poison'){mult*=b.elementDurationSeconds||1;unit='over '+fmt(b.elementDurationSeconds||1)+' seconds';}
  if(hero.cls===1&&['fire','lightning'].includes(r.element))mult*=1+d2ElementMasteryPercent(r.element,rank(r.element==='fire'?'Fire Mastery':'Lightning Mastery'))/100;
  if(name==='Blessed Hammer'&&hero.activeSkill==='Concentration')mult*=1+currentAuraStat('damagepercent')/200;parts.push(`${r.element[0].toUpperCase()+r.element.slice(1)}: <b>${fmt(r.min*mult)}–${fmt(r.max*mult)}</b> ${unit}`);
  if(r.synergyPercent)parts.push(`Invested-point damage synergy: <b>+${fmt(r.synergyPercent)}%</b>`);
 }
 if(name==='Charged Bolt')parts.push(`${D2_CHARGED_BOLT.boltCount(n)} bolts`);
 if(b.castDelaySeconds)parts.push(`Casting delay: ${fmt(b.castDelaySeconds)} seconds`);
 if(b.durationSeconds&&b.durationSeconds<10000)parts.push(`Duration: ${fmt(b.durationSeconds)} seconds`);
 if(b.petMax)parts.push(`Maximum summons: ${b.petMax}`);
 const syn=originalSkillSynergies(name,hero.skills);
 return (parts.length?`<div class="skill-damage">${parts.join('<br>')}</div>`:'')+(syn.length?`<div class="skill-synergies"><b>Receives bonuses from</b>${syn.map(v=>`<div>${esc(v.name)}: <b>${v.investedOnly?v.points:rank(v.name)}</b> ${v.investedOnly?'invested points':'effective ranks'}<small>${v.affects.join(', ')}</small></div>`).join('')}<p>Invested-point synergies exclude bonuses from equipment.</p></div>`:'');
}
