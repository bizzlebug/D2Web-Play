// Original Act I quest-panel controls; quest progression remains owned by gameplay/NPC actions.
let originalQuestSelection=0,originalQuestAnimationStarts={};
function originalQuestVisual(state,seen=false){return {frame:state>=2?24:state===0?26:25,animate:state>=2&&!seen};}
function originalQuestSpeech(act,index,state){
 if(act===4&&state>=1)return ACT4_QUEST_LINES[[670,678,681][index]];
 if(act===5&&state>=1)return ACT5_QUEST_LINES[['A5Q1InitLarzuk','A5Q2InitQualKehk','A5Q3InitMalah','A5Q4InitAnya','A5Q5InitQualKehk','A5Q6InitAncients'][index]];
 if(act!==1||state<1)return null;
 const number=[1,2,4,5,3,6][index],giver=QUEST_DATA[index]?.giver;
 const sources=[ORIGINAL_TOWN_DIALOGUE[giver],...Object.entries(ORIGINAL_TOWN_DIALOGUE).filter(([name])=>name!==giver).map(([,lines])=>lines)];
 for(const source of sources){const line=source?.quest?.find(line=>line.nativeQuestNumber===number&&line.questStage==='init');if(line?.audio)return line;}return null;
}
function replayOriginalQuestSpeech(line){
 if(!line||gameAudioMuted||typeof Audio==='undefined')return false;
 stopTownSpeech();const audio=new Audio(line.audio),speech={name:'Quest Log',line,audio};townSpeech=speech;audio.volume=line.volume??.8;
 audio.onended=()=>{if(townSpeech===speech)townSpeech.audio=null;};audio.play().catch(()=>{if(townSpeech===speech)townSpeech.audio=null;});return true;
}
function originalQuestLog(index=null,act=null){
 const questAct=act??(AREA_DEFS[areaId]?.act||1),questData=questAct>=3?LATER_QUESTS[questAct].map(([name,giver,text])=>({name,giver,text})):questAct===2?D2_ACT2_QUESTS.map((q,n)=>({...q,text:n===1?(hero.act2Flags?.scrollTranslated?'Find the Horadric Cube in the Halls of the Dead, the staff in the Maggot Lair, and the amulet in the Claw Viper Temple.':'Bring the Horadric Scroll to Deckard Cain in Lut Gholein.'):D2_ACT2_QUEST_TEXT[n]})):QUEST_DATA,quests=questAct>=3?laterQuests(questAct):questAct===2?act2QuestStates():hero.quests;
 if(index===null)originalQuestAnimationStarts={};
 hero.questCompletionSeen??={};
 if(index!==null)originalQuestSelection=index;else if(!(quests[originalQuestSelection]>0))originalQuestSelection=Math.max(0,quests.findIndex(q=>q>0&&q<3));
 const i=originalQuestSelection,q=questData[i],state=quests[i],status=questAct===4?act4JournalText(i,state):questAct===5?act5JournalText(i,state):state===3?'Quest completed.':state===2?'Return to '+q.giver+'.':state===1&&questAct===2&&i===5&&hero.act2Flags?.journalRead?'Search the tomb bearing the '+TOMB_SIGNS[trueTombIndex()]+' symbol.':state===1?q.text:'';
 const replay=originalQuestSpeech(questAct,i,state);
 const iconOrder=questAct===4?ACT4_JOURNAL_ORDER:questAct===3?[4,2,3,1,5,6]:questAct>=2?[1,2,3,4,5,6]:[1,2,4,5,3,6];const seenKey=n=>questAct===1?n:questAct+':'+n;
 panel('Quest Log',`<div class="original-quest-art"><nav class="original-quest-tabs" aria-label="Acts">${[0,1,2,3,4].map(a=>`<button aria-label="Act ${a+1}${a===4&&!hero.waypoints.includes('zone109')||a===3&&!hero.waypoints.includes('zone103')||a===2&&!hero.waypoints.includes('docks')||a===1&&!hero.waypoints.includes('lut')?' unavailable':''}" data-quest-act="${a+1}" ${a===4&&!hero.waypoints.includes('zone109')||a===3&&!hero.waypoints.includes('zone103')||a===2&&!hero.waypoints.includes('docks')||a===1&&!hero.waypoints.includes('lut')?'disabled':''} style="background-image:url('assets/ui/quests/expquesttabs-${a*2+(questAct===a+1?0:1)}.png')"></button>`).join('')}</nav><div class="original-quest-choices">${questData.map((quest,n)=>{const visual=originalQuestVisual(quests[n],hero.questCompletionSeen[seenKey(n)]),animate=visual.animate;let elapsed=0;if(animate){originalQuestAnimationStarts[n]??=Date.now();elapsed=Math.min(.96,(Date.now()-originalQuestAnimationStarts[n])/1000);}return `<button class="original-quest-choice ${n===i?'selected':''} ${quests[n]===0?'not-started':''}" data-quest="${n}" aria-label="${esc(quest.name)}: ${['Not started','Active','Return for reward','Completed'][quests[n]]}" aria-pressed="${n===i}" style="left:${(20+n%3*100)/3.2}%;top:${(28+Math.floor(n/3)*95)/4.32}%"><span class="original-quest-plaque ${animate?'quest-completing':''}" data-completion-quest="${n}" style="${animate?'animation-delay:-'+elapsed+'s;':''}background-image:url('assets/ui/quests/a${questAct}q${iconOrder[n]}.png');background-position:${visual.frame/26*100}% 0" aria-hidden="true"></span></button>`;}).join('')}</div><h3>${esc(q.name)}</h3><div class="original-quest-description">${esc(status)}${questAct===1&&i===2&&hero.scrollStage===2?'<p>Touch the Cairn Stones in this order: 3, 1, 5, 2, 4.</p>':''}</div><button class="quest-log-replay" aria-label="Replay quest speech" title="${replay?'Replay quest speech':'No recorded speech available for this quest'}" ${replay?'':'disabled'}></button><button class="quest-log-close native-panel-close" aria-label="Close quest log"></button></div><img class="native-panel-border" src="assets/ui/panel-border-left.png" alt="">`,'original-quest-panel native-side-panel');
 for(const plaque of $$('.quest-completing'))plaque.onanimationend=()=>{const n=Number(plaque.dataset.completionQuest);hero.questCompletionSeen[seenKey(n)]=true;plaque.classList.remove('quest-completing');save();};
 for(const b of $$('[data-quest]'))b.onclick=()=>originalQuestLog(Number(b.dataset.quest),questAct);for(const b of $$('[data-quest-act]'))b.onclick=()=>{originalQuestSelection=0;originalQuestLog(null,Number(b.dataset.questAct));};$('.quest-log-close').onclick=closePanel;$('.quest-log-replay').onclick=()=>replayOriginalQuestSpeech(replay);
}
