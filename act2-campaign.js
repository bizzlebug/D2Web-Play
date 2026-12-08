// Normal campaign beyond Lut Gholein. All destinations share the native DS1 renderer.
Object.assign(AREA_DEFS,ACT2_LEVELS);
const TOMB_SIGNS=['Circle','Crescent','Square','Star','Chevron','Triangle','Circle and line'];
const CAMPAIGN_WAYPOINTS=['hills','halls2','oasis','lost','palace1','arcane','canyon'];
for(const id of CAMPAIGN_WAYPOINTS){AREA_DEFS[id].wp=true;WAYPOINTS.push(id);D2_WAYPOINTS_BY_ACT[1].push(id);}
for(const chain of [
 ['lut','rocky','hills','oasis','lost','snakes','viper1','viper2'],
 ['rocky','stony1','stony2'],['hills','halls1','halls2','halls3'],['oasis','maggot1','maggot2','maggot3'],['lost','tunnels'],
 ['lut','harem1','harem2','palace1','palace2','palace3','arcane','canyon']
])for(let i=1;i<chain.length;i++)EDGES.push([chain[i-1],chain[i]]);
for(let n=1;n<=7;n++)EDGES.push(['canyon','tomb'+n]);
function campaignFlags(){return campaignQuestProgress(2).flags;}
function trueTombIndex(){
 const rng=d2Rng(hero.seed);rng();
 let staff,boss;do{staff=rng.bounded(7);boss=rng.bounded(7);}while(staff===boss);
 return staff;
}
function trueTombArea(){return 'tomb'+(trueTombIndex()+1);}
const ACT2_DESERT_ROUTE=['snakes','lost','oasis','hills','rocky','lut'];
// The town gate is fixed by its preset. Inland crossings can turn at a cliff.
let desertLayoutSeed,desertGates;
function desertGate(id,to){
 if(!ACT2_DESERT_ROUTE.includes(id)||!ACT2_DESERT_ROUTE.includes(to))return null;
 if(desertLayoutSeed===hero.seed)return desertGates[id]?.[to];
 const boxes=[{x:80,y:0,size:56},{x:0,y:0,size:80}];
 const gates={lut:{rocky:{side:'W',lane:16}},rocky:{lut:{side:'E',lane:16}}};
 const route=['rocky','hills','oasis','lost','snakes'];
 const random=originalOutdoorRandom(null,hero.seed);
 random(); // DRLG start seed
 let staff,boss;
 do{staff=random.int(7);boss=random.int(7);}while(staff===boss);
 random.int(2); // Town orientation roll, consumed even with the west town preset.
 // DrlgOutPlace: try eight edge placements cyclically from a seeded start.
 function link(index){
  if(index===route.length)return true;
  const parent=boxes[boxes.length-1],size=route[index]==='snakes'?32:80;
  const start=random.int(8);
  for(let n=0;n<8;n++){
   const k=(start+n)%8,side=['S','W','N','E'][k>>1],vertical=side==='S'||side==='N';
   const shift=size===32?0:(size/2+8)*(k%2?1:-1);
   const x=parent.x+(vertical?shift:side==='W'?-size:parent.size);
   const y=parent.y+(!vertical?shift:side==='N'?-size:parent.size);
   if(boxes.some(b=>x<b.x+b.size&&x+size>b.x&&y<b.y+b.size&&y+size>b.y))continue;
   const a=vertical?parent.x:parent.y,b=vertical?x:y;
   const middle=(Math.max(a,b)+Math.min(a+parent.size,b+size))/2;
   boxes.push({x,y,size});
   if(link(index+1)){
    (gates[route[index-1]]??={})[route[index]]={side,lane:middle-a};
    (gates[route[index]]??={})[route[index-1]]={side:{S:'N',W:'E',N:'S',E:'W'}[side],lane:middle-b};
    return true;
   }
   boxes.pop();
  }
  return false;
 }
 if(!link(1))throw Error('Act II desert areas could not be linked');
 desertLayoutSeed=hero.seed;desertGates=gates;
 return gates[id]?.[to];
}
// DrlgOutDesr's eight cliff layouts. Coordinates are in 8-tile preset cells.
function placeDryHillsCliffs(put,random){
 const layout=random.int(8),variants=new Map();
 function single(name){if(!variants.has(name)){random.int(1);variants.set(name,0);}return name;}
 function wall(prefix,count){
  const next=((variants.get(prefix)??random.int(count))+1)%count;
  variants.set(prefix,next);return prefix+(next+1);
 }
 if(layout===3||layout===4){
  put(8,4,'CliffRL');
  put(6,4,layout===4?single('CliffRP'):wall('CliffRght',2));
  put(4,4,single('Cor'));
  put(4,6,layout===3?single('CliffLP'):wall('CliffLeft',3));
  put(4,8,'CliffLL');return;
 }
 const horizontal=layout<3,pass=horizontal?layout+1:layout-4;
 for(let i=0;i<5;i++){
  const prefix=horizontal?'CliffR':'CliffL';
  let piece;
  if(i===0||i===4)piece=prefix+(i===0?'U':'L');
  else if(i===pass)piece=single(prefix+'P');
  else piece=horizontal?wall('CliffRght',2):wall('CliffLeft',3);
  put(horizontal?2*i:4,horizontal?4:2*i,piece);
 }
}
function act2Scene(id){
 const def=ACT2_LEVELS[id];if(!def)return null;
 if(id==='tunnels')return sewerSceneForArea(id);
 const preset=ACT2_CAMPAIGN_SCENES[def.preset],parts=[];
 const add=(scene,x,y)=>parts.push({scene:ACT2_CAMPAIGN_SCENES[scene],x,y});
 if(def.type==='desert'){
  const stride=8,side=id==='snakes'?4:10;
  const rng=mapRandom(id+' desert terrain'),sand=['Desert1','desert2','desert3','desert4','desert5','desert6'];
  const landmarks=new Map(),covered=new Set();
  function put(x,y,scene,to){
   landmarks.set(x+','+y,{scene,to});
   const piece=ACT2_CAMPAIGN_SCENES[scene];
   for(let j=0;j<(piece.rows-1)/stride;j++)for(let i=0;i<(piece.cols-1)/stride;i++)if(i||j)covered.add((x+i)+','+(y+j));
  }
  function gateOpening(face,along){
   return connections(id).some(to=>{
    const gate=desertGate(id,to);
    return gate?.side===face&&Math.abs((along+.5)*stride-gate.lane)<=stride;
   });
  }
  if(id==='canyon'){
   put(0,0,'TalCor','tomb1');
   for(let n=1;n<=3;n++){
    put(0,n*2,'TalLeft'+n,'tomb'+(n+1));
    put(n*2,0,'TalRght'+n,'tomb'+(n+4));
   }
   put(0,8,'CliffLeft1');put(8,0,'CliffRght1');
   put(5,5,'KingWarp');
  }else if(id!=='snakes'){
   if(id==='rocky'||id==='hills'){
    // SpawnOutdoorLevelPreset shuffles the interior grid by swapping two
    // random entries once per cell, then takes the first available origin.
    const actRandom=originalOutdoorRandom(null,hero.seed);
    const startSeed=actRandom.int(0x100000000);
    const presetRandom=originalOutdoorRandom(null,(startSeed+def.levelId)>>>0);
    const grid=[];
    const borderTypes=new Set();
    for(let y=0;y<side;y++)for(let x=0;x<side;x++){
     let edge=0,face;
     if(y===0){face='N';edge=x===0?6:x===9?7:3;}
     else if(y===9){face='S';edge=x===0?5:x===9?8:1;}
     else if(x===0){face='W';edge=2;}
     else if(x===9){face='E';edge=4;}
     const link=face&&gateOpening(face,face==='N'||face==='S'?x:y);
     // The seven town-facing cells are a single preset link. The original
     // border walk skips that segment before laying TransW2 over it.
     if(id==='rocky'&&x===9&&y<7){
      grid.push({x,y,preset:0,boundary:true,link:true,outside:false});
      continue;
     }
     if(edge)borderTypes.add(edge);
     if(link){
      const along=face==='N'||face==='S'?x:y;
      const gate=connections(id).map(to=>desertGate(id,to)).find(g=>g?.side===face&&Math.abs((along+.5)*stride-g.lane)<=stride);
      const pair={N:[10,11],S:[9,12],W:[10,9],E:[11,12]}[face];
      edge=pair[(along+.5)*stride<gate.lane?0:1];
      borderTypes.add(edge);
     }
     grid.push({x,y,preset:edge?3+edge:0,boundary:!!edge,link:!!link,outside:false});
    }
    // A one-file preset still advances the original generator on first use.
    for(const edge of borderTypes)presetRandom.int(1);
    if(id==='hills')placeDryHillsCliffs(put,presetRandom);
    else{presetRandom.int(1);put(9,0,'TransW2');}
    for(const c of grid){
     const key=c.x+','+c.y;
     if(landmarks.has(key)||covered.has(key))c.link=true;
    }
    for(const type of [2,1,3])applyOriginalSecondaryBorder(grid,side,side,type,presetRandom);
    for(const c of grid){
     if(c.link)continue;
     const key=c.x+','+c.y;
     if(c.outside)covered.add(key);
     else if(c.preset>=4)put(c.x,c.y,'edge'+(c.preset-3));
    }
    const sites=[];
    for(let y=1;y<side-1;y++)for(let x=1;x<side-1;x++)sites.push([x,y]);
    for(let n=0;n<sites.length;n++){
     const a=presetRandom.int(sites.length),b=presetRandom.int(sites.length);
     [sites[a],sites[b]]=[sites[b],sites[a]];
    }
    const site=sites.find(([x,y])=>!landmarks.has(x+','+y)&&!covered.has(x+','+y));
    put(...site,'TombEnt1',id==='rocky'?'stony1':'halls1');
   }else put(5,5,def.preset,id==='lost'?'tunnels':undefined);
   if(id==='oasis')put(6,4,'Hole1','maggot1');
  }
  if(id==='rocky'){
   const sites=[];
   for(let y=1;y<9;y++)for(let x=1;x<9;x++){
    if(!landmarks.has(x+','+y)&&!covered.has(x+','+y))sites.push([x,y]);
   }
   const oasis='Oasis'+(1+Math.floor(rng()*4)),ruin='Ruin'+(4+Math.floor(rng()*4));
   for(const scene of [oasis,ruin,'bone1','bone2','head1','mesarm','wagon2']){
    const [site]=sites.splice(Math.floor(rng()*sites.length),1);
    put(...site,scene);
   }
  }
  if(['oasis','lost','snakes'].includes(id)){
   const last=side-1;
   const gates=connections(id).map(to=>desertGate(id,to)).filter(Boolean);
   function border(x,y,face,along,piece){
    if(covered.has(x+','+y)||landmarks.has(x+','+y)||id==='snakes'&&x>=2&&y>=2)return;
    if(gates.some(g=>g.side===face&&Math.abs((along+.5)*stride-g.lane)<=stride))return;
    put(x,y,piece);
   }
   for(let i=1;i<last;i++){
    border(i,0,'N',i,'edge3');border(i,last,'S',i,'edge1');
    border(0,i,'W',i,'edge2');border(last,i,'E',i,'edge4');
   }
   put(0,0,'edge6');put(last,0,'edge7');put(0,last,'edge5');
   if(id!=='snakes')put(last,last,'edge8');
   if(id==='lost'){
    const sites=[];
    for(let y=1;y<last;y++)for(let x=1;x<last;x++)if(!landmarks.has(x+','+y)&&(x!==3||y!==3))sites.push([x,y]);
    for(const ruin of ['Ruin4','Ruin5','Ruin6','Ruin7'])put(...sites.splice(Math.floor(rng()*sites.length),1)[0],ruin);
   }
  }
  if(def.wp){
   let x=3,y=3;
   if(id==='hills'){
    const sites=[];
    for(let j=1;j<side-1;j++)for(let i=1;i<side-1;i++)if(!covered.has(i+','+j)&&!landmarks.has(i+','+j))sites.push([i,j]);
    [x,y]=sites[Math.floor(rng()*sites.length)];
   }
   put(x,y,'waypoint');
  }
  for(let y=0;y<side;y++)for(let x=0;x<side;x++){
   if(covered.has(x+','+y)||id==='snakes'&&x>=2&&y>=2)continue;
   const mark=landmarks.get(x+','+y);
   add(mark?.scene||(id==='rocky'||rng()<.90?'RockySand':sand[Math.floor(rng()*sand.length)]),x*stride,y*stride);
   if(mark?.to)parts[parts.length-1].exitTo=mark.to;
  }
  if(id==='snakes'){add('Viper1',16,16);parts[parts.length-1].exitTo='viper1';}
 }else if(id==='harem2'||id.startsWith('palace')){
  const harem=id==='harem2';
  add(harem?'subSE':id==='palace3'?'celSE3':'celSE',0,0);
  add(harem?'subSW':'CelSW',16,0);
  add(harem?'SubNE':id==='palace1'?'celNEwaypoint':'CelNE',0,16);
  add(harem?'subNW':'celNW',16,16);
 }else if(id==='arcane'){
  // Rotate a winding fifteen-room route around the central platform for each arm.
  const path=[[1,0],[2,0],[3,0],[3,-1],[3,-2],[4,-2],[5,-2],[5,-1],[5,0],[6,0],[7,0],[7,1],[7,2],[8,2],[9,2]];
  const summit=Math.floor(mapRandom(id+' summoner')()*4);
  const rotate=(x,y,n)=>[[x,y],[-y,x],[-x,-y],[y,-x]][n];
  add('SanctNSEW',108,108);
  for(let arm=0;arm<4;arm++){
   const route=[[0,0],...path.map(([x,y])=>rotate(x,y,arm))];
   for(let n=1;n<route.length;n++){
    const [x,y]=route[n],neighbors=[route[n-1],route[n+1]].filter(Boolean);
    const sides=[['N',0,-1],['S',0,1],['E',1,0],['W',-1,0]].filter(([,dx,dy])=>neighbors.some(([a,b])=>a===x+dx&&b===y+dy)).map(([side])=>side).join('');
    add((n===15&&arm===summit?'Summ':'sanct')+sides,(x+9)*12,(y+9)*12);
   }
  }
 }else if(id==='viper2'){
  return preset;
 }else if(/^(halls|stony|viper|maggot|tomb)/.test(id)){
  const mag=id.startsWith('maggot'),stride=mag?10:16,base=mag?'MagNSEW':'TombNSEW',rng=mapRandom(id+' rooms');
  const count=({maggot1:18,maggot2:14,maggot3:10,viper1:12,stony1:4,stony2:4})[id]||6;
  const cells=mag?[{x:0,y:0},{x:1,y:0}]:[{x:0,y:0},{x:0,y:-1},{x:0,y:1}];
  if(!mag&&count>4)cells.push({x:1,y:0});
  const occupied=new Set(cells.map(p=>p.x+','+p.y));
  while(cells.length<count-1){
   const candidates=[];
   for(const p of cells)for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const x=p.x+dx,y=p.y+dy;if(x>=0&&!(mag&&x===0)&&!(id==='halls2'&&Math.abs(x)+Math.abs(y+1)===1)&&!occupied.has(x+','+y))candidates.push({x,y});
   }
   const next=candidates[Math.floor(rng()*candidates.length)];cells.push(next);occupied.add(next.x+','+next.y);
  }
  const northEnd=id==='maggot3';
  const tips=northEnd?cells.filter(p=>p.x>0):cells;
  const extremity=tips.reduce((best,p)=>(northEnd?p.y<best.y:p.x>best.x)?p:best);
  cells.push({x:extremity.x+(northEnd?0:1),y:extremity.y-(northEnd?1:0)});
  const left=Math.min(...cells.map(p=>p.x)),top=Math.min(...cells.map(p=>p.y));
  const end=id.startsWith('tomb')&&id!==trueTombArea()?'TombWTheme':def.preset;
  const has=(x,y)=>cells.some(p=>p.x===x&&p.y===y);
  cells.forEach((p,i)=>{
   const sides=[['N',0,-1],['S',0,1],['E',1,0],['W',-1,0]].filter(([,dx,dy])=>has(p.x+dx,p.y+dy)).map(([side])=>side).join('');
   let room=(mag?'mag':'tomb')+sides;
   if(i===0&&sides==='NSE'&&!mag)room='tombNSEwarpPrev';
   if(i===0&&mag&&sides==='E')room='magEwarpPrev';
   if(id==='halls2'&&p.x===0&&p.y===-1)room='tombSwaypoint';
   if(i===count-1){
    if(id==='maggot3')room='magqueen';
    else if(end!==base)room=end;
    else if(sides==='W')room=mag?'magWwarpNext':'tombWwarpNext';
   }
   add(room,(p.x-left)*stride,(p.y-top)*stride);
  });
 }else return preset;
 return mergeNativeScenes(parts,id);
}
function act2ReachablePoint(a,x,y){
 const region=nativeNavigationRegion(a,hero);
 const index=Math.floor(y/a.navCell)*a.navCols+Math.floor(x/a.navCell);
 if(region.membership[index])return {x,y};
 return nearestNativeCell({x,y},a.navCell,a.navCols,a.navRows,a.navGrid,
  (px,py)=>region.membership[Math.floor(py/a.navCell)*a.navCols+Math.floor(px/a.navCell)]);
}
function campaignTownExits(a){
 const at=(x,y)=>nativeNearestFloor(a,{x:x*a.cols*TILE,y:y*a.rows*TILE},hero);
 const gate=a.scene.tiles.filter(tile=>tile.source?.endsWith('/town/gate.dt1'));
 const center=key=>gate.reduce((sum,t)=>sum+t[key]+.5,0)*TILE/gate.length;
 const edge=a.scene.surfaceExits?.find(e=>e.to===41);
  const desertExit=edge?{x:edge.x*a.navCell,y:edge.y*a.navCell,side:edge.side,span:edge.span*a.navCell}:nativeNearestFloor(a,{x:center('x'),y:center('y')},hero);
 const palace=a.scene.warps?.find(w=>a.scene.nativeLevel&&w.slot===4)||a.scene.hidden.find(t=>t.orientation===11&&((t.raw>>>20)&63)===4);
 // Approach the spiral stairs from the tiled palace interior. The nearest
 // floor to the warp corner alone is outside the rear palace wall.
 const palaceDoor=palace?nativeNearestFloor(a,{x:(palace.x+1.7)*TILE,y:(palace.y+.5)*TILE},hero):at(.48,.08);
 const guard=a.scene.objects.find(o=>o.resolvedPlace==='act2guard1');
 const marker=id=>a.scene.objects.find(o=>o.resolvedId===id);
 const place=(m,dx=0,dy=0)=>nativeNearestFloor(a,{x:(m.x+dx)*TILE/5,y:(m.y+dy)*TILE/5},hero);
 const start=marker(121),court=marker(122),flags=campaignFlags();
 const inside=flags.jerhynIntroduced||flags.palaceOpen||act2QuestStates()[2]===3;
 const jerhyn=place(inside?court:start);
 for(const [name,point] of [['Palace Guard',place(guard)],['Kaelan',flags.palaceOpen?place(court,1,-3):place(court,1,0)]]){
  a.objects.push({...point,type:'npc',id:name,name,openPost:name==='Kaelan'?place(court,1,-3):null,zone:'lut',townRoute:[]});
 }
 a.exits.push({...desertExit,type:'exit',to:'rocky',name:'Rocky Waste',walk:true,side:edge?.side||'W'},{...palaceDoor,type:'exit',to:'harem1',name:'Palace Entrance',native:true,palaceStair:palace&&{x:palace.x+.5,y:palace.y+.5}});
 a.objects.push({...jerhyn,type:'npc',id:'Jerhyn',name:'Jerhyn',palaceLocal:place(court),zone:'lut',townRoute:[]});
}
function configureCampaignArea(a){
 if(a.id==='docks'){configureKurastDocks(a);return;}
 const region=nativeNavigationRegion(a,hero),rng=mapRandom(a.id+' encounters');
 if(!region?.floor.length)throw Error('Missing campaign floor in '+a.id);
 const used=[];
 function position(fx,fy){
  let best,score=Infinity;
  for(let i=0;i<region.floor.length;i+=Math.max(1,Math.floor(region.floor.length/800))){
   const k=region.floor[i];
   const x=(k%a.navCols+.5)*a.navCell,y=(Math.floor(k/a.navCols)+.5)*a.navCell;
   let cost=(x-fx*a.cols*TILE)**2+(y-fy*a.rows*TILE)**2;
   for(const p of used)cost+=Math.max(0,100-Math.hypot(p.x-x,p.y-y))*10000;
   if(cost<score){score=cost;best={x,y};}
  }
  used.push(best);return best;
 }
 a.objects=[];a.enemies=[];a.exits=[];
 const destinations=[...new Set(connections(a.id))];
 if(a.id===trueTombArea())destinations.push('chamber');
 if(a.id==='chamber')destinations.push(trueTombArea());
 destinations.forEach((to,i)=>{
  const edge=a.scene.surfaceExits?.find(e=>e.to===act23LevelId(to));
  if(edge){
   a.exits.push({...edge,to,name:AREA_DEFS[to].name,x:edge.x*a.navCell,y:edge.y*a.navCell,span:edge.span*a.navCell});
   return;
  }
  const gate=a.scene.nativeLevel?null:desertGate(a.id,to);
  if(gate){
   const {side,lane}=gate;
   const x=side==='W'?0:side==='E'?a.cols-1:lane;
   const y=side==='N'?0:side==='S'?a.rows-1:lane;
   a.exits.push({x:x*TILE,y:y*TILE,side,walk:true,type:'exit',to,name:AREA_DEFS[to].name});
   return;
  }
  const angle=Math.PI+2*Math.PI*i/Math.max(2,destinations.length);
  const name=to.startsWith('tomb')?'Tal Rasha’s Tomb — '+TOMB_SIGNS[Number(to.slice(4))-1]:AREA_DEFS[to].name;
  a.exits.push({...position(.5+.45*Math.cos(angle),.5+.45*Math.sin(angle)),type:'exit',to,name});
 });
 const marker=(type,id)=>{
  // DS1 local preset numbers and DRLG resolved unit IDs use different namespaces.
  const key=a.scene.nativeLevel?(type===2?{109:354,23:149,121:356,14:357,126:152,91:100,89:298,134:298,88:288,10:156}[id]:{17:250,19:211,57:251,47:746,46:745,50:749}[id]):id;
  return a.scene.objects.find(o=>o.type===type&&o.id===key);
 };
 const anchor=(m,fx,fy)=>m?act2ReachablePoint(a,m.x*TILE/5,m.y*TILE/5):position(fx,fy);
 const extraStairs=[];
 for(const exit of a.exits){
  const back=destinations[0]===exit.to;
  const palace=/^(harem|palace)/.test(a.id);
  if(palace&&exit.to!=='arcane'&&(exit.to.startsWith('harem')||exit.to.startsWith('palace'))){
   const stairs=a.scene.warps.filter(w=>back?w.slot<=1:w.slot>=2);
   if(stairs.length){
    const paired=stairs.map(w=>({...exit,...anchor(w,0,0),passage:'palace-stair-'+(w.slot%2)}));
    Object.assign(exit,paired[0]);
    extraStairs.push(...paired.slice(1));continue;
   }
  }
  const warp=a.scene.warps?.find(w=>a.scene.links?.some(l=>l.slot===w.slot&&l.target===act23LevelId(exit.to)))||a.scene.warps?.find(w=>w.to===exit.to)||a.scene.warps?.find(w=>{
   if(w.to||!ACT2_LEVELS[a.id]||a.type==='desert')return false;
   if(palace)return exit.to!=='arcane'&&(back?w.slot<=1:w.slot>=2);
   return back?w.slot===0:w.slot>0;
  });
  if(warp){
   Object.assign(exit,anchor({x:warp.subtileX,y:warp.subtileY},0,0));
   const tile=a.nativeTiles.find(t=>t.warpArt&&t.x===warp.x&&t.y===warp.y);
   if(tile)Object.assign(exit,{native:true,warpTile:tile});
   // The Far Oasis burrow is drawn by the Hole1 floor tiles around its warp.
   if(a.id==='oasis'&&exit.to==='maggot1')exit.native=true;
  }
 }
 a.exits.push(...extraStairs);
 if(a.wp){
  const wp=a.scene.nativeLevel?a.scene.objects.find(o=>o.type===2&&[119,145,156,157,237,238,288,323,324,402].includes(o.id)):ACT2_LEVELS[a.id]&&marker(2,a.id==='palace1'?88:10);
  a.objects.push({...anchor(wp,a.id==='arcane'?.5:.4,a.id==='arcane'?.5:.6),type:'waypoint',name:'Waypoint',nativeFloor:!!wp});
 }
 if(LATER_LEVELS[a.id]){laterLandmarks(a,position);if(a.id==='zone103')return;}
 const itemSites={halls3:['box','Horadric Cube Chest'],maggot3:['msf','Staff Chest'],viper2:['vip','Viper Altar']};
 const site=itemSites[a.id];
 if(site)a.objects.push({...anchor(marker(2,({halls3:109,viper2:23,maggot3:121})[a.id]),.86,.5),type:'worldChest',campaignItem:site[0],name:site[1],level:a.level,act:2});
 if(a.id==='arcane')a.objects.push({...anchor(marker(2,14),.9,.5),type:'tome',campaignAction:'journal',name:'Horazon’s Journal'});
 if(a.id===trueTombArea()){
  const socket=anchor(marker(2,126),.85,.5);
  a.objects.push({...socket,type:'worldChest',campaignAction:'orifice',name:'Horadric Orifice'});
  Object.assign(a.exits.find(e=>e.to==='chamber'),anchor(marker(2,91),socket.x/(a.cols*TILE),socket.y/(a.rows*TILE)));
 }
 if(a.id==='palace3')Object.assign(a.exits.find(e=>e.to==='arcane'),anchor(marker(2,89),.25,.25));
 if(a.id==='canyon')Object.assign(a.exits.find(e=>e.to==='arcane'),anchor(marker(2,134),.5,.5));
 if(a.id==='arcane')Object.assign(a.exits.find(e=>e.to==='palace3'),position(.5,.5));
 if(a.id==='arcane')Object.assign(a.exits.find(e=>e.to==='canyon'),anchor(marker(1,17),.9,.5));
 if(a.id==='chamber'){
  const name='Tyrael';
  a.objects.push({...anchor(marker(1,57),.8,.65),type:'npc',id:name,name,townRoute:[]});
 }

 const bosses={arcane:['The Summoner','summoner'],chamber:['Duriel','duriel'],viper2:['Fangskin','clawviper3'],maggot3:['Coldworm the Burrower','maggotqueen1'],halls3:['Bloodwitch the Wild','pantherwoman1']};
 if(bosses[a.id]){
  const [name,baseId]=bosses[a.id];
  a.enemies.push(makeEnemy(name,anchor(marker(1,({arcane:17,chamber:19,viper2:47,halls3:46,maggot3:50})[a.id]),.78,.5),a.level,true,{baseId,spawnArea:a.id,rng}));
 }
 if(a.act===2||a.act===3)populateOriginalArea(a);
 else if(a.id!=='chamber'&&a.monsters.length){
  for(let i=0;i<Math.min(32,Math.ceil(region.floor.length/230));i++){
   const [baseId,name]=a.monsters[Math.floor(rng()*a.monsters.length)];
   a.enemies.push(makeEnemy(name,position(.12+rng()*.76,.12+rng()*.76),a.level,false,{baseId,spawnArea:a.id,rng}));
  }
 }
}
function campaignAreaEntered(id){
 laterEnter(id);
 let preparation;
 if(id==='arcane')preparation=prepareCampaignAreas(3,['docks']);
 else if(id==='zone83')preparation=prepareCampaignAreas(4,ACT4_CONTIGUOUS_GROUPS[0]);
 else if(id==='lut')preparation=prepareCampaignAreas(2,['sewer1','sewer2','sewer3']);
 preparation?.catch(error=>console.warn('Campaign prefetch:',error.message));
 if(id==='zone109'&&!hero.waypoints.includes(id))hero.waypoints.push(id);
 if(id==='docks'&&!hero.waypoints.includes(id))hero.waypoints.push(id);
 if(!ACT2_LEVELS[id])return;
 const q=act2QuestStates();
 if(id==='lost'&&!q[2])q[2]=1;
 if(id==='arcane'){q[3]=3;q[4]=Math.max(q[4],1);}
}
function campaignKill(e){
 const q=act2QuestStates();
 if(areaId==='arcane'&&e.baseId==='summoner'){campaignFlags().summonerSlain=true;q[4]=Math.max(2,q[4]);}
 if(areaId==='chamber'&&e.baseId==='duriel'){campaignFlags().durielSlain=true;q[5]=Math.max(2,q[5]);}
}
function campaignQuestInteraction(o){
 const flags=campaignFlags(),q=act2QuestStates();
 if(o.type==='exit'){
  const message=o.to==='harem1'&&areaId==='lut'&&!flags.palaceOpen?'Speak to Jerhyn about entering the palace.':
   o.to==='canyon'&&areaId==='arcane'&&!flags.journalRead?'Read Horazon’s Journal first.':
   o.to==='chamber'&&!flags.staffInserted?'The chamber is sealed. Use the Horadric Staff in the Orifice.':'';
  if(message){tell(message);return true;}
 }
 if(o.campaignItem){
  const code=o.campaignItem;
  if(o.used)return true;
  o.used=true;playGameSound(ORIGINAL_COUNTESS_AUDIO.chest[0]);
  if(code==='vip'){flags.altarBroken=true;q[2]=Math.max(q[2],2);}
  if(!(code!=='box'&&(flags.staffInserted||campaignOwns('hst')))&&
     !campaignOwns(code)&&!area.drops.some(d=>d.item?.code===code)){
   const item=generateItem(code,area.level,{identified:true,quality:code==='box'?'normal':'unique'});area.drops.push({type:'drop',name:item.name,item,x:o.x,y:o.y});
  }
  q[1]=Math.max(1,q[1]);save();return true;
 }
 if(o.campaignAction==='journal'){
  if(!flags.summonerSlain){tell('The Summoner guards the journal.');return true;}
  townSay(o.name,'journal');flags.journalRead=true;q[4]=3;q[5]=Math.max(1,q[5]);save();
  tell('The true tomb bears the '+TOMB_SIGNS[trueTombIndex()]+' symbol. The passage to the canyon is open.');return true;
 }
 if(o.campaignAction==='orifice'){
  if(flags.staffInserted){tell('The passage is open.');return true;}
  const index=hero.bag.findIndex(v=>v.code==='hst');
  if(index<0){tell('Place the completed Horadric Staff here.');return true;}
  hero.bag.splice(index,1);flags.staffInserted=true;q[1]=3;save();tell('The passage to Tal Rasha’s Chamber opens.');return true;
 }
 if(o.type==='npc'&&o.name==='Tyrael'){
  if(flags.durielSlain){
   flags.metTyrael=true;save();townMenu('Tyrael','',[{label:'Return to Lut Gholein',fn:()=>enterArea('lut',null)}],()=>townSay('Tyrael','freedom'));
  }else tell('Defeat Duriel.');
  return true;
 }
 if(areaId==='docks'&&o.type==='npc')return laterConversation(o.name,o)||talkKurast(o.name);
 return false;
}
function campaignOwns(code){return hero.bag.concat(hero.stash).some(v=>v.code===code||v.contents?.some(i=>i.code===code));}
function campaignCube(item){
 if(item?.code!=='box'||!hero.bag.includes(item))return false;
 const contents=item.contents??=[];
 const button=(v,i,action)=>'<button data-cube-'+action+'="'+i+'">'+esc(itemLabel(v))+'</button>';
 const show=()=>{
  panel('Horadric Cube','<h3>Cube</h3>'+contents.map((v,i)=>button(v,i,'remove')).join('')+
   '<h3>Backpack</h3>'+hero.bag.map((v,i)=>v.code==='box'?'':button(v,i,'store')).join('')+
   '<button id="staff-transmute">Transmute</button>');
  for(const b of $$('[data-cube-store]'))b.onclick=()=>{
   const i=Number(b.dataset.cubeStore),v=hero.bag[i];
   if(!v||v.code==='box')return;
   // The list-based cube has its own 3 by 4 grid. Backpack coordinates
   // belong to the backpack and may fragment an otherwise empty cube.
   const items=[...contents,v].map(item=>({...item,gridX:null,gridY:null}));
   items.sort((a,b)=>{const [aw,ah]=itemSize(a),[bw,bh]=itemSize(b);return bh*bw-ah*aw;});
   if(packBag(items,4,3).overflow.length){tell('The cube is full.');return;}
   contents.push(hero.bag.splice(i,1)[0]);delete v.gridX;delete v.gridY;save();show();
  };
  for(const b of $$('[data-cube-remove]'))b.onclick=()=>{
   const i=Number(b.dataset.cubeRemove),v=contents[i];
   if(!v||!bagFits([...hero.bag,v])){tell('Your backpack is full.');return;}
   contents.splice(i,1);hero.bag.push(v);save();show();
  };
  $('#staff-transmute').onclick=()=>{
   if(laterTransmute(contents)){show();tell('Khalim’s Will is complete.');return;}
   const shaft=contents.find(v=>v.code==='msf'),amulet=contents.find(v=>v.code==='vip');
   if(!shaft||!amulet||contents.length!==2){tell('Place the staff shaft and amulet together in the cube.');return;}
   contents.splice(0,2,generateItem('hst',area.level||1,{identified:true,quality:'unique'}));save();show();tell('The Horadric Staff is complete.');
  };
 };
 show();return true;
}
function campaignTownProgress(name,actions){
 const flags=campaignFlags(),q=act2QuestStates();let line=null;
 if(name==='Greiz'){actions.push({label:'Hire',fn:desertGuardRoster});if(merc&&merc.hp<=0)actions.push({label:'Resurrect '+merc.name+' ('+rogueRevivePrice()+' gold)',fn:()=>{if(merc.hp<=0&&pay(rogueRevivePrice())){restoreRogue(true);save();talk(name);}}});}
 if(name==='Drognan'&&q[2]===1)line='darkness';
 if(name==='Drognan'&&flags.altarBroken){if(q[2]!==3)line='sunRestored';q[2]=3;q[3]=Math.max(1,q[3]);flags.palaceOpen=true;}
 if(name==='Jerhyn'){
  flags.jerhynIntroduced=true;
  if(q[2]===3||flags.palaceOpen){if(!flags.jerhynBriefed)line='palace';flags.jerhynBriefed=true;flags.palaceOpen=true;q[3]=Math.max(q[3],1);q[5]=Math.max(q[5],1);}
  if(flags.metTyrael){if(!flags.maySail)line='departure';flags.maySail=true;tell('Meshif is ready to sail east.');}
  else tell(flags.palaceOpen?'You may enter the palace.':'Seek Atma or Drognan in Lut Gholein.');
 }
 if(name==='Meshif'&&flags.maySail)actions.push({label:'Sail East',fn:()=>playCinematic(2,()=>{q[5]=3;flags.sailedEast=true;portal=null;enterArea('docks',null);save();})});
 if(name==='Deckard Cain'){for(const [code,kind,label] of [['box','staffCube','Horadric Cube'],['msf','staffShaft','Staff of Kings'],['vip','staffCap','Viper Amulet'],['hst','staffDone','Horadric Staff']])if(campaignOwns(code))actions.push({topic:true,label,fn:()=>townSay(name,kind)});}
 return line;
}
function campaignChillMultiplier(actor){
 if(actor?.spiderSlowedUntil>enemyAIFrame())return Math.max(.25,1+Number(ACT23_COMBAT.skills.SpiderLay.aurastatcalc1)/100);
 if(area?.act===4){
  const active=actor?.act4ChilledUntil>enemyAIFrame();
  return Math.max(.25,(active?.5:1)+(act4CurseStat(actor,'velocitypercent')+act4AuraStat(actor,'velocitypercent',true))/100);
 }
 if(areaId!=='chamber')return 1;
 const duriel=area.enemies.find(e=>e.baseId==='duriel'&&e.hp>0);
 if(!duriel)return 1;
 const aura=duriel.freezeAura??=originalSkillBehavior('Holy Freeze',campaignAIParam(act23BossRows.get('duriel'),1),{});
 return dist(duriel,actor)<aura.radiusSubtiles*TILE/5?1+(aura.auraStats.find(s=>s.stat==='velocitypercent')?.value||0)/100:1;
}
function campaignBossAI(e,target){
 if(e.baseId==='summoner'&&areaId==='arcane'){
  const row=act23BossRows.get('summoner'),range=dist(e,target)/area.navCell,frame=enemyAIFrame();
  if(!enemyMissileLineClear(e,target)||!enemyAIChance(campaignAIParam(row,1))){enemySetMove(e,target);return true;}
  let cold=target===hero?resistance('fire')>=resistance('cold'):true;
  if(!enemyAIChance(campaignAIParam(row,3)))cold=!cold;
  if(enemyAIChance(campaignAIParam(row,2)))campaignMonsterCast(e,target,5);
  else if(cold&&range<campaignAIParam(row,7)&&frame>(e.nextNova||0)){
   e.nextNova=frame+campaignAIParam(row,4);campaignMonsterCast(e,target,2);
  }else if(cold&&range<campaignAIParam(row,8))campaignMonsterCast(e,target,1);
  else if(frame>(e.nextWall||0)){e.nextWall=frame+campaignAIParam(row,5);campaignMonsterCast(e,target,4);}
  else if(range<campaignAIParam(row,8))campaignMonsterCast(e,target,3);
  else enemySetMove(e,target);
  return true;
 }
 if(e.baseId==='duriel'&&areaId==='chamber'){
  const row=act23BossRows.get('duriel');
  if(dist(e,target)<=enemyMeleeReach(e,target)){
   if(enemyAIChance(campaignAIParam(row,2)))durielAttack(e,target,3);
   else if(enemyAIChance(campaignAIParam(row,3)))durielAttack(e,target,2);
   else startEnemyAction(e,target,enemyAIChance(campaignAIParam(row,4))?'A2':'A1');
  }else enemySetMove(e,target,{run:enemyAIChance(campaignAIParam(row,5))});
  return true;
 }
 return false;
}
function desertGuardActive(){return !!merc&&hero.rogueProfile?.type==='desertGuard';}
function desertGuardRoster(){
 const names=['Hazade','Emilio','Azrael','Fazan','Durga','Waheed'];
 const offers=ACT2_GUARDS.map((rows,variant)=>{
  const level=Math.min(hero.level,Math.max(9,hero.level-1)),row=rows.filter(r=>r.Level<=level).pop()||rows[0];
  const profile={type:'desertGuard',variant,level,xp:0,name:names[variant*2+Math.floor(Math.random()*2)]};
  return {profile,price:Math.max(row.Gold,Math.floor(row.Gold*(1+.15*(level-row.Level)))),aura:row.Skill2};
 });
 panel('Hire a Desert Guard',offers.map((offer,i)=>'<button data-hire-guard="'+i+'">'+esc(offer.profile.name)+' · '+esc(offer.aura)+' · '+offer.price+' gold</button>').join(''));
 for(const b of $$('[data-hire-guard]'))b.onclick=()=>hireRogue(offers[Number(b.dataset.hireGuard)]);
}
function guardAura(actor){
 if(!desertGuardActive()||merc.hp<=0||!actor||actor.hp<=0)return null;
 const row=rogueRow(hero.rogueProfile),rank=Math.max(0,row.Level2+Math.floor((merc.level-row.Level)*row.LvlPerLvl2/32));
 if(!rank)return null;
 const behavior=originalSkillBehavior(row.Skill2,rank,{});
 return dist(actor,merc)<(behavior.radiusSubtiles||20)*TILE/5?behavior:null;
}
function guardAuraStat(actor,stat){return guardAura(actor)?.auraStats?.find(s=>s.stat===stat)?.value||0;}
function guardPrayerTick(dt){
 if(!desertGuardActive()||merc.hp<=0||rogueRow(hero.rogueProfile).Skill2!=='Prayer')return;
 merc.prayerTimer=(merc.prayerTimer||0)+dt;if(merc.prayerTimer<2)return;merc.prayerTimer-=2;
 for(const a of [hero,partner,merc,...summons])if(a?.hp>0&&guardAura(a))a.hp=Math.min(a.maxhp,a.hp+Math.max(1,guardAuraStat(a,'hpregen')));
}
