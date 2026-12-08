function decodeCharacterRoster(raw){
 const roster=JSON.parse(raw);
 if(!Array.isArray(roster))throw Error("Invalid character roster");
 for(const character of roster){
  for(const entry of [character,...Object.values(character.firstActProgress||{})])unpackExploration(entry?.explored);
 }
 return roster;
}
function unpackExploration(explored){
 for(const [areaId,cells] of Object.entries(explored||{})){
  if(!cells||!Array.isArray(cells.runs))continue;
  const unpacked=[];
  for(let i=0;i<cells.runs.length;i+=2){
   const start=cells.runs[i],count=cells.runs[i+1];
   if(!Number.isSafeInteger(start)||start<0||!Number.isSafeInteger(count)||count<=0||unpacked.length+count>10000000)throw Error('Invalid saved map exploration');
   for(let j=0;j<count;j++)unpacked.push(start+j);
  }
  explored[areaId]=unpacked;
 }
}
function compactExploration(map){
 const explored={...map};
 for(const [id,cells] of Object.entries(explored)){
  if(!Array.isArray(cells)||cells.length<8||!cells.every(n=>Number.isSafeInteger(n)&&n>=0))continue;
  const sorted=cells.slice().sort((a,b)=>a-b),runs=[];
  for(const n of sorted){
   if(runs.length&&n===runs.at(-2)+runs.at(-1))runs[runs.length-1]++;
   else runs.push(n,1);
  }
  const packed={runs};
  if(JSON.stringify(packed).length<JSON.stringify(cells).length)explored[id]=packed;
 }
 return explored;
}
function compactCharacterMap(character){
 const copy={...character};
 if(copy.explored)copy.explored=compactExploration(copy.explored);
 if(copy.firstActProgress){
  copy.firstActProgress={...copy.firstActProgress};
  for(const [difficulty,entry] of Object.entries(copy.firstActProgress)){
   if(entry?.explored)copy.firstActProgress[difficulty]={...entry,explored:entry.explored===character.explored?copy.explored:compactExploration(entry.explored)};
  }
 }
 return copy;
}
function writeCharacterRoster(next){
 if(rosterReadError){
  // Storage access can be restored while the game is open. Never overwrite an unread roster.
  const stored=localStorage.getItem('pixel-act1-v2')||localStorage.getItem('pixel-act1-saves');
  if(stored)throw Error('Reload to recover the existing roster');
  rosterReadError=false;
 }
 try{localStorage.setItem('pixel-act1-v2',JSON.stringify(next));}
 catch(error){
  if(error.name!=='QuotaExceededError'&&error.name!=='NS_ERROR_DOM_QUOTA_REACHED')throw error;
  localStorage.setItem('pixel-act1-v2',JSON.stringify(next.map(compactCharacterMap)));
 }
 saves=next;
}
