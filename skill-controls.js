// Classic Diablo II: hotkeys select an action; the mouse button uses it.
let skillPickerSide=null,hoveredActionSkill=null;
function actionSkillAllowed(name,side='right'){
 if(name==='Attack')return true;
 const charge=itemChargeSelection(name);if(charge)return side==='right'&&itemChargeCount(charge)>0;
 const s=skillDef(name);if(!s||s.kind==='passive'||rank(name)<=0)return false;
 if(side==='right')return true;
 const original=typeof D2_SKILL_BEHAVIOR_DATA!=='undefined'?D2_SKILL_BEHAVIOR_DATA[name]:null;
 if(original)return original.leftskill==='1';
 return ['melee','missile'].includes(s.kind)&&!['Guided Arrow','Bone Spirit'].includes(name);
}
function ensureSkillControls(){
 hero.skillHotkeys=hero.skillHotkeys||{};hero.leftSkill=hero.leftSkill||'Attack';
 if(!actionSkillAllowed(hero.leftSkill,'left'))hero.leftSkill='Attack';
 if(!actionSkillAllowed(hero.activeSkill,'right'))hero.activeSkill='Attack';
}
function actionIcon(name){name=itemChargeSelection(name)?.name||name;return ORIGINAL_BASIC_SKILL_ICONS[name]?`<img class="original-skill-icon" src="${ORIGINAL_BASIC_SKILL_ICONS[name]}" width="48" height="48" alt="">`:originalSkillIcon(name)||'<span class="attack-action" aria-hidden="true">⚔</span>'}
function refreshActionIcons(){
 if(!hero)return;ensureSkillControls();
 for(const [id,side,name]of [['attack','left',hero.leftSkill],['cast','right',hero.activeSkill]]){
  const b=$('#'+id);if(!b)continue;
  const key=Object.entries(hero.skillHotkeys).find(([,v])=>v.name===name&&v.side===side)?.[0]||'';
  const unavailable=AREA_DEFS[areaId]?.type==='town'&&!ORIGINAL_SKILL_IN_TOWN[name];b.classList[unavailable?'add':'remove']('town-unavailable');const sig=name+'|'+key+'|'+unavailable;if(b.dataset?.actionSignature===sig)continue;
  b.innerHTML=actionIcon(name)+`<kbd>${key.toUpperCase()}</kbd>`;const label=itemChargeSelection(name)?.name||name;b.setAttribute('aria-label',`${side==='left'?'Left':'Right'} action: ${label}. Choose skill`);b.title=`${label}${key?' · '+key.toUpperCase():''} — click to choose or bind a skill`;
  if(b.dataset)b.dataset.actionSignature=sig;
 }
}
function closeSkillPicker(){document.querySelector('.skill-picker')?.remove();skillPickerSide=null;hoveredActionSkill=null;}
function chooseActionSkill(name,side){
 if(!actionSkillAllowed(name,side))return false;
 if(side==='left')hero.leftSkill=name;else hero.activeSkill=name;
 recalc();hero.auraPulse=0;save();refreshActionIcons();return true;
}
function skillPicker(side='right'){
 if(screen!=='game'||hero.dead||gameplayBlocked())return;
 if(skillPickerSide===side){closeSkillPicker();return;}
 closeSkillPicker();ensureSkillControls();skillPickerSide=side;
 const list=['Attack',...itemChargeChoices().filter(c=>(c.p.charges??c.p.min)>0&&side==='right').map(c=>c.key),...allSkills().filter(s=>actionSkillAllowed(s.name,side)).map(s=>s.name)];
 const box=document.createElement('section');box.className='skill-picker '+side;box.setAttribute('aria-label',`${side} mouse skills`);box.style.setProperty('--skill-columns',Math.max(4,Math.min(10,Math.ceil(list.length/5))));
 box.innerHTML=`<div class="picker-icons">${list.map(name=>{const key=Object.entries(hero.skillHotkeys).find(([,v])=>v.name===name&&v.side===side)?.[0]||'';return `<button data-action-skill="${esc(name)}" aria-label="${esc(itemChargeSelection(name)?.name||name)}${key?' · '+key.toUpperCase():''}" title="${esc(itemChargeSelection(name)?.name||name)} — hover and press F1–F8 to bind"><span>${actionIcon(name)}</span><kbd>${key.toUpperCase()}</kbd></button>`}).join('')}</div>`;
 ui.append(box);
 $$('[data-action-skill]').forEach(b=>{b.onmouseenter=b.onfocus=()=>hoveredActionSkill=b.dataset.actionSkill;b.onmouseleave=b.onblur=()=>{if(hoveredActionSkill===b.dataset.actionSkill)hoveredActionSkill=null};b.onclick=()=>{chooseActionSkill(b.dataset.actionSkill,side);closeSkillPicker()}});
}
function handleSkillHotkey(e){
 const key=e.key.toLowerCase();if(!/^f[1-8]$/.test(key))return false;
 e.preventDefault();if(e.repeat)return true;ensureSkillControls();
 if(skillPickerSide&&hoveredActionSkill){
  if(actionSkillAllowed(hoveredActionSkill,skillPickerSide)){
   hero.skillHotkeys[key]={name:hoveredActionSkill,side:skillPickerSide};save();
   $$('[data-action-skill]').forEach(b=>{const k=Object.entries(hero.skillHotkeys).find(([,v])=>v.name===b.dataset.actionSkill&&v.side===skillPickerSide)?.[0]||'';b.querySelector('kbd').textContent=k.toUpperCase()});refreshActionIcons();tell(key.toUpperCase()+' assigned to '+hoveredActionSkill);
  }return true;
 }
 if(gameplayBlocked())return true;
 const binding=hero.skillHotkeys[key];if(binding){if(!chooseActionSkill(binding.name,binding.side))tell('That skill is no longer available with your current equipment.');closeSkillPicker()}
 else tell(key.toUpperCase()+' is unassigned. Click an action icon, hover a skill, then press '+key.toUpperCase()+'.');return true;
}
function useLeftSkill(point,target=null){
 ensureSkillControls();if(hero.leftSkill==='Attack')attack(hero,target);else cast(point,hero.leftSkill);
}

let originalRightHeld=false;
addEventListener('pointerup',e=>{if(e.button===2)originalRightHeld=false});
addEventListener('pointerdown',e=>{if(e.button===2&&e.target===canvas&&screen==='game'&&!gameplayBlocked()){originalRightHeld=true;mouse=unproject(e.clientX*worldViewport.width/innerWidth,e.clientY*worldViewport.height/innerHeight);cast(mouse)}});
