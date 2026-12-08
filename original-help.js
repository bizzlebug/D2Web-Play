const ORIGINAL_BASIC_SKILL_ICONS={Attack:'assets/camp/basic-skill-2.png',Kick:'assets/camp/basic-skill-0.png',Throw:'assets/camp/basic-skill-6.png',Unsummon:'assets/camp/basic-skill-4.png'};
function newCharacterHelpMarkup(){return hero?.helpSeen===false?`<button id="native-help-prompt" class="native-help-prompt" aria-label="Help [H]"><span>${originalBitmapText('Help [H]',16,.7)}</span><img src="assets/ui/points-normal.png" alt=""></button>`:'';}
function bindOriginalHelpPrompt(){const button=document.querySelector('#native-help-prompt');if(button)button.onclick=originalHelpOverlay;}
function originalHelpOverlay(){
 if(!hero)return;toggleOriginalMiniPanel(true);hero.helpSeen=true;save();document.querySelector('#native-help-prompt')?.remove();
 const tips=['Hold Down <Ctrl> to Run','Hold down <Alt> to highlight items on the ground','Hold down <Shift> to attack while standing still','Hit <Tab> to toggle the automap on and off','Hit <Esc> to bring up the Game Menu','Hit <Q> for quests; <I> for inventory; <C> for statistics','Use F1–F8 to set your Left or Right Mouse Button Skills','Hit <H> to toggle this screen open and closed'];
 const annotations=[['Life Orb','life',.065,.78],['Left Mouse-\nButton Skill\n(Click to Change)','attack',.10,.66],['New Stats','hud-character',.23,.60],['Stamina Bar','stamina',.33,.79],['Run/Walk\nToggle','run-walk',.28,.86],['Experience\nBar','xp',.40,.86],['Mini-Panel\n(opens Character,\nInventory, and\nother screens)','use',.56,.64],['New Skill','hud-skills',.68,.60],['Belt','hud-potions',.70,.86],['Right Mouse-\nButton Skill\n(Click to Change)','cast',.85,.66],['Mana Orb','mana',.935,.78]];
 const lines=[],labels=annotations.map(([text,id,x,y])=>{const el=document.querySelector(id==='xp'?'.original-hud .xp':id==='stamina'?'.original-hud .stamina':'#'+id),rect=el?.getBoundingClientRect?.(),target=rect&&rect.width?{x:(rect.left+rect.width/2)/innerWidth*800,y:(rect.top+rect.height/2)/innerHeight*600}:{x:x*800,y:574},labelY=y*600;lines.push(`<line x1="${x*800}" y1="${labelY+text.split('\n').length*16}" x2="${target.x}" y2="${target.y}"></line><circle cx="${target.x}" cy="${target.y}" r="2"></circle>`);return `<div class="native-help-label" style="left:${x*100}%;top:${y*100}%">${text.split('\n').map(line=>originalBitmapText(line,16)).join('<br>')}</div>`;}).join('');
 panel('Diablo II Help',`<div class="native-help-title">${originalBitmapText('Diablo II Help',16)}</div><button class="native-help-close native-panel-close" aria-label="Close help"></button><div class="native-help-tips">${tips.map(line=>`<div>${originalBitmapText(line,16)}</div>`).join('')}</div>${labels}<svg class="native-help-guides" viewBox="0 0 800 600" preserveAspectRatio="none" aria-hidden="true">${lines.join('')}</svg>`,'original-help');panelKind='help';
 const element=document.querySelector('.original-help');element?.style.setProperty('--help-scale',Math.min(1.6,innerWidth/800,innerHeight/600));document.querySelector('.native-help-close').onclick=closePanel;
}

function refreshRunWalkButton(){const b=document.querySelector('#run-walk');if(b){b.style.backgroundImage=`url('assets/ui/run-${run?'run':'walk'}.png')`;b.setAttribute('aria-pressed',String(run));}}

function toggleOriginalMiniPanel(force=false){
 const old=document.querySelector('.native-mini-panel');if(old){if(!force)old.remove();return;}
 const host=document.querySelector('.original-hud');if(!host)return;
 const items=[['Character [C]',0,()=>character()],['Inventory [I]',4,()=>inventory()],['Skills [T]',2,()=>skillTree()],['Quests [Q]',8,()=>journal()],['Automap [Tab]',14,()=>{showMap=!showMap}],['Game Menu [Esc]',12,()=>pause()]];
 const bar=document.createElement('div');bar.className='native-mini-panel';items.forEach(([label,frame,action])=>{const b=document.createElement('button');b.title=label;b.setAttribute('aria-label',label);b.innerHTML=`<img src="assets/ui/mini-button-${frame}.png" alt="">`;b.onclick=()=>{bar.remove();action()};bar.append(b)});host.append(bar);
}
