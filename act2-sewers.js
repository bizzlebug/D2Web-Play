// Seeded assembly of original sewer room presets, not native DRLG seed parity.
Object.assign(AREA_DEFS,{
 sewer1:{name:'Sewers Level 1',type:'crypt',level:13,act:2},
 sewer2:{name:'Sewers Level 2',type:'crypt',level:13,wp:true,act:2},
 sewer3:{name:'Sewers Level 3',type:'crypt',level:14,boss:'Radament',act:2}
});
EDGES.push(['lut','sewer1'],['sewer1','sewer2'],['sewer2','sewer3']);
WAYPOINTS.push('sewer2');D2_WAYPOINTS_BY_ACT[1].push('sewer2');
function sewerSceneForArea(id){
 if(id!=='tunnels'&&!/^sewer[123]$/.test(id))return null;
 const rng=mapRandom(id+'rooms'),pick=a=>a[Math.floor(rng()*a.length)],all=Object.values(D2_ACT2_SEWER_SCENES),dirs=[['N',0,-1,'S'],['E',1,0,'W'],['S',0,1,'N'],['W',-1,0,'E']];
 const nodes=[{x:0,y:0,edges:[]}];
 for(const d of dirs){nodes.push({x:d[1],y:d[2],edges:[{side:d[3],to:0}]});nodes[0].edges.push({side:d[0],to:nodes.length-1});}
 if(id==='sewer1'){
  nodes[1].y=-2;
  nodes[0].edges[0].to=5;nodes[1].edges[0].to=5;
  nodes.push({x:0,y:-1,role:'dock',to:'lut',edges:[{side:'N',to:1},{side:'S',to:0}]});
 }
 const exits=connections(id),roles=[{role:'prev',to:exits[0]}];
 if(exits[1])roles.push({role:'next',to:exits[1]});
 if(id==='sewer2')roles.push({role:'waypoint'});
 if(id==='sewer3')roles.push({role:'radament'});
 const leaves=nodes.slice(1).filter(n=>!n.role);
 for(const spec of roles){const n=leaves.splice(Math.floor(rng()*leaves.length),1)[0];Object.assign(n,spec);}
 const target={sewer1:6,sewer2:12,sewer3:14,tunnels:10}[id];
 while(nodes.length<target){
  const choices=[];nodes.forEach((n,i)=>{if(n.role)return;for(const d of dirs)if(!nodes.some(v=>v.x===n.x+d[1]&&v.y===n.y+d[2]))choices.push({i,d});});
  const {i,d}=pick(choices),n=nodes[i];nodes.push({x:n.x+d[1],y:n.y+d[2],edges:[{side:d[3],to:i}]});n.edges.push({side:d[0],to:nodes.length-1});
 }
 const minX=Math.min(...nodes.map(n=>n.x)),minY=Math.min(...nodes.map(n=>n.y));
 return mergeNativeScenes(nodes.map(n=>{
  const sides=n.edges.map(e=>e.side).sort().join(''),pool=all.filter(s=>(n.role==='dock'?s.source.includes('dock'):s.role===(n.role||'room')&&!s.source.includes('dock'))&&s.connectionSides.slice().sort().join('')===sides);
  if(!pool.length)throw Error('Missing original sewer room '+sides+' '+n.role);
  return {scene:pick(pool),x:(n.x-minX)*12,y:(n.y-minY)*12,exitTo:n.to,role:n.role};
 }),id);
}
function configureAct2Sewer(a){
 for(const exit of a.exits){
  const link=a.scene.links?.find(l=>l.target===act23LevelId(exit.to));
  const warp=link&&a.scene.warps.find(w=>w.slot===link.slot);
  if(warp)Object.assign(exit,{x:warp.subtileX*TILE/5,y:warp.subtileY*TILE/5,
   warpTile:a.nativeTiles.find(t=>t.warpArt&&t.x===warp.x&&t.y===warp.y)});
 }
 if(a.id==='sewer1'){
  const trap=a.exits.find(e=>e.to==='lut'),dock=a.scene.warps.find(w=>w.slot===1);
  if(trap)trap.passage='trap';
  if(dock)a.exits.push({...nativeNearestFloor(a,{x:(dock.subtileX??dock.x*5)*TILE/5,y:(dock.subtileY??dock.y*5)*TILE/5},hero),type:'exit',to:'lut',name:'Lut Gholein',passage:'dock'});
 }
 for(const exit of a.exits)Object.assign(exit,act2ReachablePoint(a,exit.x,exit.y));
 // Preserve the authored waypoint location instead of synthesizing one at map centre.
 const chest=a.scene.objects.find(o=>o.type===2&&o.resolvedId===355);
 if(a.id==='sewer3'&&chest){
  const pos=nativeNearestFloor(a,{x:chest.x*TILE/5,y:chest.y*TILE/5},hero);
  a.objects.push({...pos,type:'worldChest',name:'Chest',horadricScrollChest:true,level:14,act:2,used:false});
 }
 const waypoint=a.scene.objects.find(o=>o.resolvedId===323);
 if(waypoint)a.objects.push({x:waypoint.x*TILE/5,y:waypoint.y*TILE/5,type:'waypoint',name:'Waypoint',nativeFloor:true,landmarkKind:'act2-object-323'});
}
function act2MonsterKilled(e){
 if(area?.act===5&&typeof act5QuestKill==='function')act5QuestKill(e);
 if(LATER_LEVELS[areaId])laterKill(e);else if(ACT2_LEVELS[areaId])campaignKill(e);
 if(areaId!=='sewer3'||e.name!=='Radament')return;
 const q=act2QuestStates();hero.act2Flags??={};
 if(q[0]<2)q[0]=2;
 if(!hero.act2Flags.skillBookUsed&&!hero.bag.some(i=>i.code==='ass')&&!hero.stash.some(i=>i.code==='ass')&&!area.drops.some(d=>d.item?.code==='ass')){
  const item=generateItem('ass',14,{identified:true});
  area.drops.push({type:'drop',name:'Book of Skill',item,x:e.x+18,y:e.y+18});
 }
 tell('Radament is defeated. Recover his Book of Skill and return to Atma.');
}
function useAct2QuestItem(item){
 if((typeof act5ConsumeScroll==='function'&&act5ConsumeScroll(item))||laterPotion(item)||campaignCube(item))return true;
 if(item?.code!=='ass'||!hero.bag.includes(item))return false;
 hero.act2Flags??={};
 if(hero.act2Flags.skillBookUsed||act2QuestStates()[0]<2){tell('You cannot use this book.');return true;}
 hero.act2Flags.skillBookUsed=true;hero.skillPoints++;
 hero.bag.splice(hero.bag.indexOf(item),1);cancelCarriedItem();save();meters();
 if(inventoryIsOpen)inventory();tell('You gain one skill point.');return true;
}

for(const [id,n]of [["sewer1",47],["sewer2",48],["sewer3",49]])ORIGINAL_AUTOMAP_DATA.levels[id]={id:n,type:"2 Sewer"};
ORIGINAL_AUTOMAP_DATA.rules.push(...[{"levelType":"2 Sewer","orientation":2,"tileName":"wr","style":0,"startSequence":1,"endSequence":1,"cells":[237]},{"levelType":"2 Sewer","orientation":1,"tileName":"wl","style":0,"startSequence":1,"endSequence":1,"cells":[238]},{"levelType":"2 Sewer","orientation":2,"tileName":"wr","style":0,"startSequence":-1,"endSequence":-1,"cells":[231]},{"levelType":"2 Sewer","orientation":1,"tileName":"wl","style":0,"startSequence":-1,"endSequence":-1,"cells":[232]},{"levelType":"2 Sewer","orientation":3,"tileName":"wtlr","style":0,"startSequence":-1,"endSequence":-1,"cells":[235]},{"levelType":"2 Sewer","orientation":4,"tileName":"wtll","style":0,"startSequence":-1,"endSequence":-1,"cells":[235]},{"levelType":"2 Sewer","orientation":7,"tileName":"wbr","style":0,"startSequence":-1,"endSequence":-1,"cells":[236]},{"levelType":"2 Sewer","orientation":5,"tileName":"wtr","style":0,"startSequence":-1,"endSequence":-1,"cells":[234]},{"levelType":"2 Sewer","orientation":6,"tileName":"wbl","style":0,"startSequence":-1,"endSequence":-1,"cells":[233]},{"levelType":"2 Sewer","orientation":9,"tileName":"wrd","style":0,"startSequence":-1,"endSequence":-1,"cells":[26]},{"levelType":"2 Sewer","orientation":9,"tileName":"wrd","style":0,"startSequence":-1,"endSequence":-1,"cells":[27]},{"levelType":"2 Sewer","orientation":8,"tileName":"wld","style":0,"startSequence":-1,"endSequence":-1,"cells":[28]},{"levelType":"2 Sewer","orientation":8,"tileName":"wld","style":0,"startSequence":-1,"endSequence":-1,"cells":[29]},{"levelType":"2 Sewer","orientation":8,"tileName":"wld","style":2,"startSequence":0,"endSequence":0,"cells":[225]},{"levelType":"2 Sewer","orientation":8,"tileName":"wld","style":2,"startSequence":1,"endSequence":1,"cells":[226]},{"levelType":"2 Sewer","orientation":2,"tileName":"wr","style":2,"startSequence":4,"endSequence":4,"cells":[224]},{"levelType":"2 Sewer","orientation":0,"tileName":"fl","style":2,"startSequence":0,"endSequence":0,"cells":[228]},{"levelType":"2 Sewer","orientation":0,"tileName":"fl","style":2,"startSequence":1,"endSequence":1,"cells":[229]},{"levelType":"2 Sewer","orientation":0,"tileName":"fl","style":2,"startSequence":2,"endSequence":2,"cells":[230]},{"levelType":"2 Sewer","orientation":0,"tileName":"fl","style":2,"startSequence":3,"endSequence":3,"cells":[227]},{"levelType":"2 Sewer","orientation":11,"tileName":"wre","style":0,"startSequence":0,"endSequence":0,"cells":[30]},{"levelType":"2 Sewer","orientation":11,"tileName":"wre","style":0,"startSequence":1,"endSequence":1,"cells":[31]},{"levelType":"2 Sewer","orientation":10,"tileName":"wle","style":0,"startSequence":0,"endSequence":0,"cells":[32]},{"levelType":"2 Sewer","orientation":10,"tileName":"wle","style":0,"startSequence":1,"endSequence":1,"cells":[33]},{"levelType":"2 Sewer","orientation":2,"tileName":"wr","style":1,"startSequence":1,"endSequence":1,"cells":[237]},{"levelType":"2 Sewer","orientation":1,"tileName":"wl","style":1,"startSequence":1,"endSequence":1,"cells":[238]},{"levelType":"2 Sewer","orientation":2,"tileName":"wr","style":1,"startSequence":-1,"endSequence":-1,"cells":[231]},{"levelType":"2 Sewer","orientation":1,"tileName":"wl","style":1,"startSequence":-1,"endSequence":-1,"cells":[232]},{"levelType":"2 Sewer","orientation":3,"tileName":"wtlr","style":1,"startSequence":-1,"endSequence":-1,"cells":[235]},{"levelType":"2 Sewer","orientation":4,"tileName":"wtll","style":1,"startSequence":-1,"endSequence":-1,"cells":[235]},{"levelType":"2 Sewer","orientation":7,"tileName":"wbr","style":1,"startSequence":-1,"endSequence":-1,"cells":[236]},{"levelType":"2 Sewer","orientation":5,"tileName":"wtr","style":1,"startSequence":-1,"endSequence":-1,"cells":[234]},{"levelType":"2 Sewer","orientation":6,"tileName":"wbl","style":1,"startSequence":-1,"endSequence":-1,"cells":[233]},{"levelType":"2 Sewer","orientation":2,"tileName":"wr","style":2,"startSequence":-1,"endSequence":-1,"cells":[231]},{"levelType":"2 Sewer","orientation":1,"tileName":"wl","style":2,"startSequence":-1,"endSequence":-1,"cells":[232]},{"levelType":"2 Sewer","orientation":3,"tileName":"wtlr","style":2,"startSequence":0,"endSequence":1,"cells":[235]},{"levelType":"2 Sewer","orientation":3,"tileName":"wtlr","style":2,"startSequence":2,"endSequence":2,"cells":[239]},{"levelType":"2 Sewer","orientation":4,"tileName":"wtll","style":2,"startSequence":0,"endSequence":1,"cells":[235]},{"levelType":"2 Sewer","orientation":7,"tileName":"wbr","style":2,"startSequence":-1,"endSequence":-1,"cells":[236]},{"levelType":"2 Sewer","orientation":12,"tileName":"co","style":2,"startSequence":-1,"endSequence":-1,"cells":[236]},{"levelType":"2 Sewer","orientation":5,"tileName":"wtr","style":2,"startSequence":-1,"endSequence":-1,"cells":[234]},{"levelType":"2 Sewer","orientation":6,"tileName":"wbl","style":2,"startSequence":-1,"endSequence":-1,"cells":[233]},{"levelType":"2 Sewer","orientation":0,"tileName":"fl","style":4,"startSequence":20,"endSequence":20,"cells":[307]}]);
