/* Original menu DC6s and native layout anchors; see CHARACTER-SELECTION-SOURCES.md. */
const ORIGINAL_CLASS_ORDER=[0,6,2,4,3,1,5];
const ORIGINAL_CLASS_LAYOUT={amazon:[100,339,70,220,55,200],assassin:[231,365,175,235,50,180],necromancer:[300,335,265,220,55,175],barbarian:[400,330,364,201,90,170],paladin:[521,338,490,210,65,180],sorceress:[626,352,580,240,65,160],druid:[720,370,680,220,70,195]};
let originalSelectionView='create',originalPickedClass=-1,originalHoveredClass=-1,originalRosterIndex=0,originalClassMotion={};
const originalSelectionImages=new Map();
function selectionImage(src){if(typeof Image==='undefined')return null;let image=originalSelectionImages.get(src);if(!image){image=new Image();image.src=src;originalSelectionImages.set(src,image);}return image;}
function selectionText(text,size=16){const a=ORIGINAL_SELECTION_DATA.text[size+':'+text];return a?`<img class="selection-text" src="${a.src}" alt="${esc(text)}" style="width:${a.w/8}cqw;height:${a.h/6}cqh">`:selectionBitmapText(text,size);}
function selectionBitmapText(text,size=16){return originalBitmapText(text,size).replace(/(-?\d+(?:\.\d+)?)px/g,(_,n)=>`${Number(n)/8}cqw`);}
function originalSelectionShell(content,kind){return `<main class="original-selection ${kind}" aria-label="${kind==='hero-creation'?'Create a character':'Saved characters'}"><div class="selection-stage"><canvas id="selection-art" width="800" height="600" aria-hidden="true"></canvas>${content}</div></main>`;}
function selectionButton(id,label,style,wide=false){const lines=wide==='tall'?({'CREATE NEW CHARACTER':['CREATE NEW','CHARACTER'],'CONVERT TO EXPANSION':['CONVERT TO','EXPANSION'],'DELETE CHARACTER':['DELETE','CHARACTER']}[label]||[label]):[label];return `<button id="${id}" aria-label="${label}" class="selection-button ${wide==='tall'?'tall':wide?'wide':''}" style="${style}">${lines.map(t=>selectionText(t)).join('')}</button>`;}
function showOriginalCharacterScreen(m){clearHeldActions();stopAreaAmbience();mode=m;screen='select';modal=false;if(saves.length&&m!=='hardcore')showOriginalRoster();else showOriginalCharacterCreation();}
function showOriginalCharacterCreation(){
 screen='select';originalSelectionView='create';originalPickedClass=-1;originalHoveredClass=-1;originalClassMotion={};
 for(const i of ORIGINAL_CLASS_ORDER){const name=CLASS_NAMES[i].toLowerCase();originalClassMotion[name]={state:'nu1',since:clock};for(const state of ['nu1','nu2','nu3'])selectionImage(ORIGINAL_SELECTION_DATA.classes[name][state].src);}
 ui.innerHTML=originalSelectionShell(`<h2 class="selection-heading">${selectionText('SELECT HERO CLASS',30)}</h2><div class="hero-copy" aria-live="polite"></div><nav class="hero-hitboxes" aria-label="Hero classes">${ORIGINAL_CLASS_ORDER.map(i=>{const [,,x,y,w,h]=ORIGINAL_CLASS_LAYOUT[CLASS_NAMES[i].toLowerCase()];return `<button type="button" data-class="${i}" aria-label="${CLASS_NAMES[i]}" aria-pressed="false" style="left:${x/8}%;top:${y/6}%;width:${w/8}%;height:${h/6}%"></button>`;}).join('')}</nav><form id="character-form" class="character-fields" hidden><label for="name" class="name-label">${selectionText('CHARACTER NAME')}</label><input id="name" aria-label="Character name" maxlength="18" autocomplete="off" spellcheck="false" value=""><input id="expansion" type="checkbox" checked disabled aria-label="Expansion character"><label for="expansion" class="expansion-label">${selectionText('EXPANSION CHARACTER')}</label><input id="hc" type="checkbox" ${mode==='hardcore'?'checked':''} aria-label="Hardcore — one life"><label for="hc" class="hardcore-label">${selectionText('HARDCORE')}</label>${selectionButton('begin','OK','left:78.75%;top:89.5%')}</form>${selectionButton('back','EXIT','left:4.125%;top:89.5%')}`,'hero-creation');
 for(const b of $$('[data-class]')){let i=+b.dataset.class;b.onclick=()=>pickOriginalClass(i);b.onmouseenter=b.onfocus=()=>{originalHoveredClass=i;if(originalPickedClass<0)updateOriginalHeroCopy(i);preloadOriginalClass(i);};b.onmouseleave=b.onblur=()=>{originalHoveredClass=-1;updateOriginalHeroCopy(originalPickedClass);};}
 $('#back').onclick=()=>saves.length?showOriginalRoster():title();
 $('#name').oninput=()=>{$('#begin').disabled=!$('#name').value.trim()||originalPickedClass<0;};
 $('#character-form').onsubmit=e=>{e.preventDefault();const name=$('#name').value.trim();if(originalPickedClass<0||!name)return;hero=fresh(name,selected,$('#hc').checked);playCinematic(0,startWithOriginalLoading);};$('#begin').disabled=true;
}
function preloadOriginalClass(i){const defs=ORIGINAL_SELECTION_DATA.classes[CLASS_NAMES[i].toLowerCase()];for(const [key,a] of Object.entries(defs))if(key!=='nu1'&&key!=='nu2')selectionImage(a.src);}
function updateOriginalHeroCopy(i){const box=$('.hero-copy');if(!box)return;box.innerHTML=i<0?'':`<h3>${selectionText(CLASS_NAMES[i].toUpperCase(),30)}</h3><div class="hero-description">${ORIGINAL_SELECTION_DATA.descriptions[CLASS_NAMES[i]].map(t=>selectionText(t)).join('')}</div>`;}
function selectionMenuSound(cls,action){if(typeof GAME_SOUNDS==='undefined')return;const id='menu-'+cls+'-'+action;GAME_SOUNDS[id]={file:id,volume:.45,gap:50,channel:'selection'};playGameSound(id);}
function pickOriginalClass(i){
 if(i===originalPickedClass)return;const old=originalPickedClass;
 if(old>=0){const key=CLASS_NAMES[old].toLowerCase(),a=originalClassMotion[key],defs=ORIGINAL_SELECTION_DATA.classes[key],progress=a.state==='fw'?Math.min(1,(clock-a.since)*25/defs.fw.frames.length):1;originalClassMotion[key]={state:'bw',since:clock-(1-progress)*defs.bw.frames.length/25};selectionMenuSound(key,'deselect');}
 selected=i;originalPickedClass=i;const key=CLASS_NAMES[i].toLowerCase();originalClassMotion[key]={state:'fw',since:clock};preloadOriginalClass(i);selectionMenuSound(key,'select');
 for(const b of $$('[data-class]'))b.setAttribute('aria-pressed',String(+b.dataset.class===i));$('#character-form').hidden=false;$('#begin').disabled=!$('#name').value.trim();updateOriginalHeroCopy(i);
}
function showOriginalRoster(){
 screen='select';originalSelectionView='saved';originalRosterIndex=Math.max(0,Math.min(originalRosterIndex,saves.length-1));
 ui.innerHTML=originalSelectionShell(`<h2 class="roster-heading">${selectionText('SELECT HERO',30)}</h2><div class="roster-grid" role="group" aria-label="Saved characters">${saves.map((s,i)=>`<button class="roster-card ${i===originalRosterIndex?'active':''} ${s.dead?'fallen':''}" data-save="${i}" aria-pressed="${i===originalRosterIndex}" aria-label="${esc(s.name)}, level ${s.level} ${CLASS_NAMES[s.cls]}${s.dead?', fallen':''}${s.hc?', Hardcore':''}"><canvas width="80" height="90" data-roster-art="${i}" aria-hidden="true"></canvas><span class="roster-details">${selectionBitmapText(s.name)}<br>${selectionBitmapText(`Level ${s.level} ${CLASS_NAMES[s.cls]}`)}<br><span class="expansion-note">${selectionBitmapText(s.dead?'FALLEN':s.hc?'HARDCORE':'EXPANSION CHARACTER')}</span></span></button>`).join('')||`<p class="empty-roster">${selectionText('NO SAVED CHARACTERS')}</p>`}</div>${selectionButton('new-character','CREATE NEW CHARACTER','left:4.125%;top:78%','tall')}${selectionButton('convert-character','CONVERT TO EXPANSION','left:29.125%;top:78%','tall')}${selectionButton('delete-character','DELETE CHARACTER','left:54.125%;top:78%','tall')}${selectionButton('back','EXIT','left:4.125%;top:89.5%')}${selectionButton('load-character','OK','left:78.75%;top:89.5%')}`,'hero-roster');
 for(const b of $$('[data-save]')){b.onclick=()=>selectOriginalSave(+b.dataset.save);b.ondblclick=()=>loadOriginalSave();}
 $('#new-character').onclick=showOriginalCharacterCreation;$('#back').onclick=title;$('#load-character').onclick=loadOriginalSave;$('#delete-character').onclick=confirmOriginalSaveDeletion;$('#convert-character').disabled=true;selectOriginalSave(originalRosterIndex);
}
function selectOriginalSave(i){originalRosterIndex=i;const s=saves[i];for(const b of $$('[data-save]')){const active=+b.dataset.save===i;b.classList.toggle?.('active',active);b.setAttribute('aria-pressed',String(active));}$('#load-character').disabled=!s||s.dead;$('#delete-character').disabled=!s;}
function loadOriginalSave(){
 const character=saves[originalRosterIndex];
 if(!character||character.dead)return;
 const titles=[['Slayer','Destroyer'],['Champion','Conqueror'],['Patriarch','Matriarch','Guardian']];
 const unlocked=Math.min(2,Math.max(character.unlockedDifficulty||0,act5Difficulty(character),1+titles.findIndex(group=>group.includes(character.title))));
 function load(difficulty){
  hero=migrate(structuredClone(character));
  hero.unlockedDifficulty=unlocked;
  hero.difficulty=difficulty;
  startWithOriginalLoading();
 }
 if(!unlocked){load(0);return;}
 panel('Select Difficulty',['Normal','Nightmare','Hell'].slice(0,unlocked+1).map((name,i)=>`<button data-load-difficulty="${i}">${name}</button>`).join(''));
 for(const button of $$('[data-load-difficulty]'))button.onclick=()=>{closePanel();load(Number(button.dataset.loadDifficulty));};
}
function selectionDeleteLineWidth(text){const font=typeof ORIGINAL_FONT_META==='undefined'?null:ORIGINAL_FONT_META[16];return font?[...text].reduce((width,char)=>width+(font.advance[char.charCodeAt(0)]||12),0):text.length*9;}
function closeOriginalSaveDeletion(){for(const node of $$('.selection-stage > :not(.selection-delete-overlay)'))node.inert=false;closePanel();$('#delete-character')?.focus?.();}
function confirmOriginalSaveDeletion(){
 const s=saves[originalRosterIndex];if(!s||modal)return;const id=s.id;
 const message='Are you sure that you want to delete this character? Take note: this will delete all versions of this Character.',lines=[];let line='';for(const word of message.split(' ')){if(selectionDeleteLineWidth((line+' '+word).trim())>240){lines.push(line);line=word;}else line=(line+' '+word).trim();}if(line)lines.push(line);
 const overlay=document.createElement('div');overlay.className='modal selection-delete-overlay';overlay.innerHTML=`<section class="selection-delete-dialog" role="alertdialog" aria-modal="true" aria-label="Delete Character: ${esc(s.name)}" aria-describedby="delete-character-warning"><p id="delete-character-warning">${lines.map(t=>'<span>'+selectionBitmapText(t)+'</span>').join('')}</p>${selectionButton('cancel-delete-character','NO','',false)}${selectionButton('confirm-delete-character','YES','',false)}</section>`;
 for(const node of $$('.selection-stage > *'))node.inert=true;$('.selection-stage').append(overlay);modal=true;playGameSound('open');$('#cancel-delete-character').onclick=closeOriginalSaveDeletion;
 $('#confirm-delete-character').onclick=()=>{const index=saves.findIndex(v=>v.id===id);if(index>=0){const next=saves.filter((_,i)=>i!==index);try{writeCharacterRoster(next);}catch{tell('Browser storage is unavailable. Character was not deleted.');return;}saves=next;}closeOriginalSaveDeletion();showOriginalRoster();};$('#cancel-delete-character').focus?.();
}
function selectionDrawSprite(c,def,n,x,y,blend=false){if(!def)return false;let image=selectionImage(def.src);if(!image?.complete||!image.naturalWidth)return false;const f=def.frames[n%def.frames.length];c.save();if(blend)c.globalCompositeOperation='screen';c.drawImage(image,f[0],f[1],f[2],f[3],x+f[4],y+f[5]-f[3],f[2],f[3]);c.restore();return true;}
function originalClassFrame(cls){const defs=ORIGINAL_SELECTION_DATA.classes[cls],a=originalClassMotion[cls]||{state:'nu1',since:0};let n=Math.floor(Math.max(0,clock-a.since)*25);if((a.state==='fw'||a.state==='bw')&&n>=defs[a.state].frames.length){a.state=a.state==='fw'?'nu3':'nu1';a.since=clock;originalClassMotion[cls]=a;n=0;}let state=a.state;if(state==='nu1'&&CLASS_NAMES[originalHoveredClass]?.toLowerCase()===cls)state='nu2';return{state,n,def:defs[state],overlay:defs[state+'s']};}
function drawPreviewBarbarianPortrait(c,x,y,height){
 const image=selectionImage('assets/d2r-barbarian-preview/model.png?v=axe1');
 if(!image?.naturalWidth)return false;
 c.drawImage(image,140,88,254,365,x-height*127/365,y-height,height*254/365,height);
 return true;
}
function drawOriginalSelectionScene(){
 const canvas=$('#selection-art');if(!canvas)return;const c=canvas.getContext('2d');c.imageSmoothingEnabled=false;c.clearRect(0,0,800,600);const bg=selectionImage('assets/selection/'+(originalSelectionView==='create'?'creation':'saved')+'.png');if(bg?.complete&&bg.naturalWidth)c.drawImage(bg,0,0);
 const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(originalSelectionView==='create'){
  const order=ORIGINAL_CLASS_ORDER.filter(i=>i!==originalPickedClass);if(originalPickedClass>=0)order.push(originalPickedClass);
  for(const i of order){const cls=CLASS_NAMES[i].toLowerCase(),[x,y]=ORIGINAL_CLASS_LAYOUT[cls],f=originalClassFrame(cls);if(d2rBarbarianPreview&&cls==='barbarian'&&drawPreviewBarbarianPortrait(c,x,y,originalPickedClass===i?170:142))continue;let n=reduced?0:f.n,def=f.def;if(reduced&&(f.state==='fw'||f.state==='bw')){def=ORIGINAL_SELECTION_DATA.classes[cls][f.state==='fw'?'nu3':'nu1'];n=0;}if(!selectionDrawSprite(c,def,n,x,y))selectionDrawSprite(c,ORIGINAL_SELECTION_DATA.classes[cls].nu1,0,x,y);if(!reduced)selectionDrawSprite(c,f.overlay,n,x,y,cls==='sorceress'||cls==='necromancer');}
  selectionDrawSprite(c,ORIGINAL_SELECTION_DATA.fire,reduced?0:Math.floor(clock*25),380,335,true);
 }else{
  for(const card of $$('[data-roster-art]')){const s=saves[+card.dataset.rosterArt],q=card.getContext('2d');q.imageSmoothingEnabled=false;q.clearRect(0,0,80,90);if(d2rBarbarianPreview&&s.cls===4){
   if(barbarianGearRenderer===undefined)barbarianGearRenderer=createBarbarianGearRenderer();
   const portrait=barbarianGearRenderer?.(s.equipment||{},'neutral',0,0);
   if(portrait){q.imageSmoothingEnabled=true;q.drawImage(portrait,-36,-39,152,152);continue;}
  }actor(q,40,84,CLASS_NAMES[s.cls],{scale:1.6,angle:90,weaponType:s.weaponType,offhand:s.equipment?.off?.type==='armor'});}
 }
}
addEventListener('keydown',e=>{if(typeof screen==='undefined'||screen!=='select')return;if(e.key==='Escape'){e.preventDefault();if(modal){if($('.selection-delete-overlay'))closeOriginalSaveDeletion();else closePanel();}else $('#back')?.click?.();return;}if(modal){if(e.key==='Tab'&&$('.selection-delete-overlay')){e.preventDefault();const no=$('#cancel-delete-character'),yes=$('#confirm-delete-character');(document.activeElement===no?yes:no)?.focus?.();}return;}if(['INPUT','TEXTAREA'].includes(e.target?.tagName))return;const selector=originalSelectionView==='create'?'[data-class]':'[data-save]',buttons=$$(selector);if(!buttons.length)return;if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key)){e.preventDefault();let i=buttons.indexOf(document.activeElement);i=e.key==='Home'?0:e.key==='End'?buttons.length-1:(Math.max(0,i)+(e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1)+buttons.length)%buttons.length;buttons[i].focus();}});
