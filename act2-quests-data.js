// Act II objective definitions. Radament has runtime quest handling; later quests remain specifications.
// Sources: original Levels/LvlPrest tables and Blizzard's Arreat Summit Act II quests.
const D2_ACT2_QUESTS = [
 {id:'radament',name:"Radament’s Lair",giver:'Atma',areas:[47,48,49],objectives:[
  {id:'accept',event:'talk',target:'Atma'},
  {id:'kill',event:'kill',target:'Radament',area:49},
  {id:'book',event:'consumeQuestItem',target:'ass',requires:['kill'],reward:{skillPoints:1},once:true},
  {id:'return',event:'talk',target:'Atma',requires:['kill'],completes:true}
 ],notes:'The skill point comes from using the Book of Skill. Returning to Atma grants the town merchant discount.'},
 {id:'staff',name:'The Horadric Staff',giver:'Deckard Cain',areas:[60,64,61,73],objectives:[
  {id:'scroll',event:'identifyQuestItem',target:'tr1'},
  {id:'cube',event:'acquireQuestItem',target:'box',area:60},
  {id:'shaft',event:'acquireQuestItem',target:'msf',area:64},
  {id:'amulet',event:'acquireQuestItem',target:'vip',area:61},
  {id:'assemble',event:'transmute',inputs:['msf','vip'],target:'hst',requires:['cube','shaft','amulet']},
  {id:'orifice',event:'insertQuestItem',target:'hst',requires:['assemble'],completes:true}
 ],notes:'The assembled staff opens the true tomb passage. Finding individual pieces must persist across sessions.'},
 {id:'sun',name:'Tainted Sun',giver:'Drognan',areas:[44,61],objectives:[
  {id:'darkness',event:'enterArea',area:44},
  {id:'altar',event:'destroyQuestObject',target:'Viper Altar',area:61},
  {id:'return',event:'talk',target:'Drognan',requires:['altar'],completes:true}
 ]},
 {id:'arcane',name:'Arcane Sanctuary',giver:'Drognan',areas:[50,51,52,53,54,74],objectives:[
  {id:'palace',event:'questAccess',target:'Palace'},
  {id:'sanctuary',event:'enterArea',area:74,completes:true}
 ],notes:'Palace access must follow quest progression rather than allowing the town exit to bypass it.'},
 {id:'summoner',name:'The Summoner',giver:'Horazon’s Journal',areas:[74],objectives:[
  {id:'encounter',event:'encounter',target:'The Summoner'},
  {id:'kill',event:'kill',target:'The Summoner'},
  {id:'journal',event:'interact',target:'Horazon’s Journal',requires:['kill'],reveals:'trueTomb',completes:true}
 ]},
 {id:'tombs',name:'The Seven Tombs',giver:'Jerhyn',areas:[46,66,67,68,69,70,71,72,73],objectives:[
  {id:'passage',event:'questPassageOpened',target:'Duriel'},
  {id:'kill',event:'kill',target:'Duriel',area:73},
  {id:'tyrael',event:'talk',target:'Tyrael',requires:['kill']},
  {id:'jerhyn',event:'talk',target:'Jerhyn',requires:['tyrael']},
  {id:'sail',event:'travel',target:'Meshif',requires:['jerhyn'],unlocksAct:3,completes:true}
 ],notes:'Store the chosen true tomb once per map seed; the journal, symbol, entrance and staff orifice must agree.'}
];
