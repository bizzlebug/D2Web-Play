/* Original DS1 scenes, individual DT1 layers and 5x5 collision subtiles.
   Seeded cave-piece assembly is a browser implementation, not native DRLG parity. */
const NATIVE_CAVE_IDS=new Set(['den','cave1','cave2','passage1','passage2','hole1','hole2','pit1','pit2']);
const WALK_AREA_LINKS=new Set(['camp:moor','moor:cold','cold:stony','cold:burial','dark:marsh','marsh:tamoe','tamoe:gate','gate:outer','outer:barracks','inner:cathedral']);
function walkAreaLink(a,b){return WALK_AREA_LINKS.has(a+':'+b)||WALK_AREA_LINKS.has(b+':'+a);}
function mapRandom(id){let s=(hash(id)^(hero?.seed||73))>>>0;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function areaDimensions(a){COLS=a.cols||50;ROWS=a.rows||42;W=COLS*TILE;H=ROWS*TILE;}
function caveSceneForArea(id){
 const random=mapRandom(id),pick=a=>a[Math.floor(random()*a.length)],all=Object.entries(D2_CAVE_SCENES);
 if(/2$/.test(id)){const scene=pick(all.filter(([k])=>/^caveroom/.test(k)))[1];return mergeNativeScenes([{scene,x:0,y:0}],id);}
 const exits=connections(id),special=id==='den'||id==='cave1',needed=exits.length+(special?1:0),target=({den:3,cave1:6,passage1:9,hole1:6,pit1:6})[id]||6;
 const nodes=[{x:0,y:0,edges:[]}],dirs=[['N',0,-1,'S'],['E',1,0,'W'],['S',0,1,'N'],['W',-1,0,'E']];
 for(let i=dirs.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[dirs[i],dirs[j]]=[dirs[j],dirs[i]];}
 for(let i=0;i<Math.max(needed,3);i++){const d=dirs[i];nodes.push({x:d[1],y:d[2],edges:[{side:d[3],to:0}]});nodes[0].edges.push({side:d[0],to:nodes.length-1});}
 while(nodes.length<target){const candidates=[];nodes.forEach((n,i)=>{if(!i)return;for(const d of dirs)if(!nodes.some(o=>o.x===n.x+d[1]&&o.y===n.y+d[2]))candidates.push({i,d});});if(!candidates.length)break;const {i,d}=pick(candidates),n=nodes[i];nodes.push({x:n.x+d[1],y:n.y+d[2],edges:[{side:d[3],to:i}]});n.edges.push({side:d[0],to:nodes.length-1});}
 const leaves=nodes.filter(n=>n.edges.length===1);while(leaves.length<needed){const n=nodes[0],d=dirs.find(d=>!nodes.some(o=>o.x===n.x+d[1]&&o.y===n.y+d[2]));if(!d)break;const leaf={x:n.x+d[1],y:n.y+d[2],edges:[{side:d[3],to:0}]};nodes.push(leaf);n.edges.push({side:d[0],to:nodes.length-1});leaves.push(leaf);}
 const minX=Math.min(...nodes.map(n=>n.x)),minY=Math.min(...nodes.map(n=>n.y));
 const placements=nodes.map(n=>{const leaf=leaves.indexOf(n),sides=n.edges.map(e=>e.side).sort().join('');let tag=leaf===0?'pre':leaf>0&&leaf<exits.length?(id==='passage1'&&leaf===1?'next':'down'):special&&leaf===exits.length?(id==='cave1'?'crow':'spec'):'';
 let pool=all.filter(([k,s])=>s.connectionSides.slice().sort().join('')===sides&&(tag?k.includes(tag):!/(pre|next|down|spec|crow|room)/.test(k)));if(!pool.length)pool=all.filter(([k,s])=>s.connectionSides.slice().sort().join('')===sides&&!/(pre|next|down|spec|crow|room)/.test(k));const scene=pick(pool)[1];return{scene,x:(n.x-minX)*24,y:(n.y-minY)*24,exitTo:leaf>=0&&leaf<exits.length?exits[leaf]:null,boss:special&&leaf===exits.length};});
 return mergeNativeScenes(placements,id);
}
function mergeNativeScenes(parts,id){const cols=Math.max(...parts.map(p=>p.x+p.scene.cols)),rows=Math.max(...parts.map(p=>p.y+p.scene.rows)),scene={cols,rows,tiles:[],objects:[],warps:[],hidden:[],parts,source:'Seeded original cave DS1 pieces: '+id};for(const p of parts){for(const t of p.scene.hidden||[])scene.hidden.push({...t,roomSource:p.scene.source,x:t.x+p.x,y:t.y+p.y});for(const t of p.scene.tiles)scene.tiles.push({...t,x:t.x+p.x,y:t.y+p.y});for(const o of p.scene.objects)scene.objects.push({...o,x:o.x+p.x*5,y:o.y+p.y*5,roomBoss:p.boss,roomRole:p.role,mapAiNodes:o.mapAiNodes?.map(n=>({...n,x:n.x+p.x*5,y:n.y+p.y*5}))});for(const w of p.scene.warps)scene.warps.push({...w,x:w.x+p.x,y:w.y+p.y,subtileX:(w.subtileX??w.x*5)+p.x*5,subtileY:(w.subtileY??w.y*5)+p.y*5,to:p.exitTo});}return scene;}
function nativeSceneFor(id){const campaign=act23Scene(id);if(campaign)return campaign;const expansionId=Number(id.replace(/^zone/,''));if(typeof ACT4_LEVELS!=='undefined'&&ACT4_LEVELS.has(expansionId))return act4PresetScene(expansionId,hero?.seed);if(ACT5_PRESET_LEVELS.has(expansionId))return act5PresetScene(expansionId,hero?.seed);if(LATER_LEVELS[id])return laterScene(id);if(ACT2_LEVELS[id])return act2Scene(id);return (typeof sewerSceneForArea==='function'?sewerSceneForArea(id):null)||D2_PRESET_SCENES[id]||(typeof outdoorSceneForArea==='function'?outdoorSceneForArea(id):null)||(id==='tower'?D2_LANDMARK_SCENES.towerEntry:null)||(typeof dungeonSceneForArea==='function'?dungeonSceneForArea(id):null)||(NATIVE_CAVE_IDS.has(id)?caveSceneForArea(id):null);}
function prepareNativeTiles(scene,id){
 const random=mapRandom(id+'tiles'),out=[];
 const expansion=Number(id.replace(/^zone/,''))>=109;
 const existingCorners=expansion?new Set(scene.tiles.filter(t=>t.orientation===4&&!t.hidden).map(t=>[t.x,t.y,t.main,t.sub].join(','))):null;
 for(const t of scene.tiles){if(t.hidden)continue;const choices=[t,...t.variants||[]];let chosen=t;if(choices.length>1&&!t.animated){let roll=random()*choices.reduce((n,v)=>n+(v.rarity||1),0);for(const v of choices){roll-=v.rarity||1;if(roll<0){chosen={...t,...v,x:t.x,y:t.y,layer:t.layer};break;}}}
  const key=chosen.src?.split('/').pop(),roofHeight=ORIGINAL_TILE_ROOF_HEIGHTS[key];if([12,14].includes(chosen.orientation)&&ORIGINAL_SPECIAL_WALL_DY[key]!=null)chosen={...chosen,dy:chosen.dy+ORIGINAL_SPECIAL_WALL_DY[key]};if(chosen.orientation===15&&roofHeight!=null)chosen={...chosen,dy:chosen.dy-roofHeight,roofHeight};out.push(chosen);
  // These basewall frames include a projecting stone pedestal. The raw thin
  // wall strip does not cover its centre in our world/actor coordinate system.
  // Add only the central 2x2 subtiles; retain every original collision bit.
  if(/^383ca40bbe-(?:[0-7]|14|19|24|25)\.png$/.test(key||'')&&chosen.flags){
   const flags=chosen.flags.slice();for(const sy of [1,2])for(const sx of [1,2])flags[(4-sy)*5+sx]|=7;
   chosen={...chosen,flags,pillarOriginalFlags:chosen.flags,pillarBaseCollision:true};out[out.length-1]=chosen;
  }
  const expansionPartner=existingCorners&&!existingCorners.has([chosen.x,chosen.y,chosen.main,chosen.sub].join(','))&&ACT5_CORNER_PAIRS[key];
  const partner=chosen.orientation===3&&(expansionPartner||ORIGINAL_TILE_CORNER_PARTNERS[key]);if(partner)out.push({...chosen,...partner,x:chosen.x,y:chosen.y,layer:chosen.layer,cornerPartner:true,variants:undefined});
 }
 // Warp wall keys are local to the DS1's tileset. Editor-only markers have no artwork.
 const family=/^jail[123]$/.test(id)?'jail':/^cat[1-4]$/.test(id)?'cat':id;
 const warpArt=MONASTERY_WARP_TILES[family]||((scene.family==='crypt'||scene.parts?.some(p=>p.scene.family==='crypt'))?ORIGINAL_CRYPT_WARP_TILES:null);
 if(warpArt)for(const t of scene.hidden||[]){
  if(t.orientation!==10&&t.orientation!==11)continue;
  const table=/catnsewexit\.ds1$/i.test(t.roomSource||'')?MONASTERY_WARP_TILES.cathedralReturn:warpArt;
  const art=table[t.orientation+':'+((t.raw>>>20)&63)+':'+((t.raw>>>8)&63)];
  if(art)out.push({...t,...art,hidden:false,warpArt:true});
 }
 // A solid run has one continuous front at the wall base, rather
 // than alternating thin wall strips and projecting pillar collision patches.
 for(let i=0;i<out.length;i++){
  const t=out[i];if(!/(?:^|\/)(?:corner-)?383ca40bbe-/.test(t.src||'')||![1,2,3,4,5,6].includes(t.orientation)||!t.flags)continue;
  const flags=t.flags.slice(),vertical=[1,3,4,5].includes(t.orientation),horizontal=[2,3,4,6].includes(t.orientation);
  for(let sy=0;sy<5;sy++)for(let sx=0;sx<5;sx++)if(vertical&&sx<3||horizontal&&sy<3)flags[(4-sy)*5+sx]|=7;
  out[i]={...t,flags,wallCollisionMargin:true,continuousWallCollision:true};
 }
 return out;
}
function nativeTileGroundPass(t){return t.layer.startsWith('floor')||t.layer==='shadow'||[16,17,18,19].includes(t.orientation);}
function nativeTileDepth(t){if(t.orientation===7&&Number.isFinite(t.dy)&&Number.isFinite(t.height))return(t.x+t.y+Math.min(1.6,(t.dy+t.height)/40))*TILE;if(t.orientation===12&&t.flags){let sum=0,count=0;for(let sy=0;sy<5;sy++)for(let sx=0;sx<5;sx++)if((t.pillarOriginalFlags||t.flags)[(4-sy)*5+sx]&1){sum+=(sx+sy+1)/5;count++;}if(count)return(t.x+t.y+sum/count)*TILE;}const offset=({1:1,2:1,3:.6,4:.6,5:1,6:1,7:1.6,8:1,9:1,12:1.6,14:1.6})[t.orientation]??1;return (t.x+t.y+offset)*TILE;}
function nativeRenderOrder(a,b){const ar=a.kind==='nativeTile'&&a.tile.orientation===15,br=b.kind==='nativeTile'&&b.tile.orientation===15;if(ar!==br)return ar?1:-1;return a.sort-b.sort;}

function nativeCollision(a){
 const nx=a.cols*5,ny=a.rows*5;
 a.navCols=nx;a.navRows=ny;a.navCell=TILE/5;
 if(a.scene.collisionFlags){
  const flags=a.scene.collisionFlags;
  if(flags.length!==nx*ny)throw Error('Incorrect native collision dimensions for '+a.id);
  a.nativeCollisionFlags=flags.slice();
  if(a.scene.navigation){
   a.navGrid=a.scene.navigation.subtiles.slice();
   a.grid=Array.from(a.scene.navigation.tiles);
   a.mask=new Set(a.scene.navigation.mask);
   a.navigationRegions=new Map(a.scene.navigation.enemyRegions);
   a.navigationRegions.set('2:true',a.scene.navigation.player);
   return;
  }
  a.navGrid=new Uint8Array(flags.length);
  for(let i=0;i<flags.length;i++)a.navGrid[i]=flags[i]&1;
 }else{
 const flags=new Uint8Array(nx*ny),floor=new Uint8Array(a.cols*a.rows);
 for(const t of a.nativeTiles){if(t.x<0||t.y<0||t.x>=a.cols||t.y>=a.rows)continue;if(t.layer.startsWith('floor')&&t.src)floor[t.y*a.cols+t.x]=1;if(!t.flags)continue;for(let sy=0;sy<5;sy++)for(let sx=0;sx<5;sx++)flags[(t.y*5+sy)*nx+t.x*5+sx]|=t.flags[(4-sy)*5+sx]||0;}
 a.nativeCollisionFlags=flags;a.navGrid=new Uint8Array(nx*ny);for(let y=0;y<ny;y++)for(let x=0;x<nx;x++)a.navGrid[y*nx+x]=!floor[Math.floor(y/5)*a.cols+Math.floor(x/5)]||(flags[y*nx+x]&1)?1:0;
 // Isolated decorative floor islands are not encounter or arrival locations.
 const seen=new Uint8Array(nx*ny);let largest=[];for(let k=0;k<a.navGrid.length;k++){if(a.navGrid[k]||seen[k])continue;const q=[k];seen[k]=1;for(let i=0;i<q.length;i++){const n=q[i],x=n%nx,y=Math.floor(n/nx);for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1]]){const xx=x+dx,yy=y+dy,j=yy*nx+xx;if(xx>=0&&yy>=0&&xx<nx&&yy<ny&&!a.navGrid[j]&&!seen[j]){seen[j]=1;q.push(j);}}}if(q.length>largest.length)largest=q;}
 a.navGrid.fill(1);for(const k of largest)a.navGrid[k]=0;
 }
 a.grid=Array(a.cols*a.rows).fill(1);a.mask=new Set(a.nativeTiles.filter(t=>t.x>=0&&t.y>=0&&t.x<a.cols&&t.y<a.rows).map(t=>t.y*a.cols+t.x));for(let y=0;y<a.rows;y++)for(let x=0;x<a.cols;x++){let open=false;for(let sy=0;sy<5;sy++)for(let sx=0;sx<5;sx++)if(!a.navGrid[(y*5+sy)*nx+x*5+sx])open=true;if(open)a.grid[y*a.cols+x]=0;}
}
function areaWalkable(a,x,y){if(a.navGrid){const xx=Math.floor(x/a.navCell),yy=Math.floor(y/a.navCell);return xx>=0&&yy>=0&&xx<a.navCols&&yy<a.navRows&&!a.navGrid[yy*a.navCols+xx];}return x>0&&y>0&&x<(a.cols||50)*TILE&&y<(a.rows||42)*TILE&&!a.grid[Math.floor(y/TILE)*(a.cols||50)+Math.floor(x/TILE)];}
function nativeNearestFloor(a,p,actor=null,connected=true){
 const cell=a.navCell||TILE,cols=a.navCols||a.cols||50,grid=a.navGrid||a.grid,rows=grid.length/cols;
 const region=connected&&actor&&a.navigationReady?nativeNavigationRegion(a,actor):null;
 const walk=(x,y)=>actor?actorAreaWalkable(a,x,y,actor)&&(!region||region.membership[Math.floor(y/cell)*cols+Math.floor(x/cell)]):areaWalkable(a,x,y);
 if(walk(p.x,p.y))return {...p};
 return nearestNativeCell(p,cell,cols,rows,grid,walk);
}
function nearestNativeCell(p,cell,cols,rows,grid,walk){
 const cx=Math.max(0,Math.min(cols-1,Math.floor(p.x/cell))),cy=Math.max(0,Math.min(rows-1,Math.floor(p.y/cell)));
 let best=null,bestD=Infinity,bestIndex=Infinity;
 function consider(x,y){
  const index=y*cols+x;
  if(grid[index])return;
  const px=(x+.5)*cell,py=(y+.5)*cell,d=(px-p.x)**2+(py-p.y)**2;
  if((d<bestD||d===bestD&&index<bestIndex)&&walk(px,py)){best={x:px,y:py};bestD=d;bestIndex=index;}
 }
 for(let r=0;r<Math.max(cols,rows);r++){
  const left=cx-r,right=cx+r,top=cy-r,bottom=cy+r;
  for(let x=Math.max(0,left);x<=Math.min(cols-1,right);x++){
   if(top>=0)consider(x,top);
   if(bottom!==top&&bottom<rows)consider(x,bottom);
  }
  for(let y=Math.max(0,top+1);y<=Math.min(rows-1,bottom-1);y++){
   if(left>=0)consider(left,y);
   if(right!==left&&right<cols)consider(right,y);
  }
  const next=Math.min(left>0?p.x-(left-.5)*cell:Infinity,right<cols-1?(right+1.5)*cell-p.x:Infinity,
   top>0?p.y-(top-.5)*cell:Infinity,bottom<rows-1?(bottom+1.5)*cell-p.y:Infinity);
  if(best&&next>=0&&next*next>bestD)break;
 }
 return best||p;
}

function nativeEdgeExit(a,index){const nx=a.navCols,ny=a.navRows,cell=a.navCell,groups=[];for(const side of ['N','E','S','W']){const length=['N','S'].includes(side)?nx:ny;let start=-1;for(let n=0;n<=length;n++){const x=side==='W'?1:side==='E'?nx-2:n,y=side==='N'?1:side==='S'?ny-2:n,open=n<length&&areaWalkable(a,(x+.5)*cell,(y+.5)*cell);if(open&&start<0)start=n;if((!open||n===length)&&start>=0){if(n-start>=3){const mid=(n+start-1)/2;groups.push({side,width:n-start,x:(side==='W'?1.5:side==='E'?nx-1.5:mid+.5)*cell,y:(side==='N'?1.5:side==='S'?ny-1.5:mid+.5)*cell});}start=-1;}}}groups.sort((a,b)=>b.width-a.width);return groups[index%Math.max(1,groups.length)]||{...nativeNearestFloor(a,{x:a.cols*TILE/2,y:a.rows*TILE/2}),side:'N',width:4};}
// Coordinates in the native tile artwork, relative to the projected warp corner.
const burialDoorShapes={
 crypt:{step:[-40,71],outline:[[-65,16],[-32,-2],[-29,56],[-49,64],[-65,52]]},
 mausoleum:{step:[-54,99],outline:[[-79,34],[-51,20],[-47,81],[-62,91],[-78,77]]},
 burial:{step:[91,62],outline:[[72,-3],[80,-18],[93,-13],[104,6],[111,23],[111,62],[73,43]]}
};
function placeBurialDoor(a,exit,warp){
 if(!warp||!(a.id==='burial'&&['crypt','mausoleum'].includes(exit.to)||exit.to==='burial'&&['crypt','mausoleum'].includes(a.id)))return;
 const [sx,sy]=burialDoorShapes[exit.to].step,scale=TILE/80,x=warp.x*TILE,
 // The Burial Grounds facade puts its doorway one tile northeast of the warp marker.
 y=(warp.y-(a.id==='burial'?1:0))*TILE;
 Object.assign(exit,nativeNearestFloor(a,{x:x+(sy+sx/2)*scale,y:y+(sy-sx/2)*scale}));
 exit.doorOrigin={x:x-exit.x,y:y-exit.y};
}
function burialDoorPath(exit){
 const origin=project(exit.x+exit.doorOrigin.x,exit.y+exit.doorOrigin.y);
 return burialDoorShapes[exit.to].outline.map(([x,y])=>[origin.x+x*TILE/80,origin.y+y*TILE/80]);
}
function makeNativeArea(id,scene){
 const a={...AREA_DEFS[id],id,mazeSettings:D2_NORMAL_MAZE_DATA[originalAreaLevelID(id)]||null,cols:scene.cols,rows:scene.rows,scene,nativeTiles:prepareNativeTiles(scene,id),exits:[],objects:[],enemies:[],drops:[],decor:[],explored:new Set(),roads:new Set()};areaDimensions(a);nativeCollision(a);if(typeof configureAct2MapGeometry==='function')configureAct2MapGeometry(a);
 if (typeof ACT4_LEVELS!=='undefined' && ACT4_LEVELS.has(a.levelId) && id.startsWith('zone')) {
   a.navigationReady=true;
   a.layoutSeed=hero.seed;
   a.generator='lod-drlg';
   configureAct4Travel(a);
   if(typeof configureAct4Quests==='function')configureAct4Quests(a);
   if(typeof populateAct4Enemies==='function')populateAct4Enemies(a);
   return a;
 }
 if (ACT5_PRESET_LEVELS.has(Number(id.slice(4))) && id.startsWith('zone')) {
   if (id === 'zone109' || id === 'zone110') {
     // Levels.txt places the west town edge against the east siege edge.
     // Both collision grids expose subtiles 77 through 106 at this gate.
     const town = id === 'zone109';
     if(town)a.type='town';
     const to = town ? 'zone110' : 'zone109';
     a.exits.push({type: 'exit', native: true, walk: true, to, name: AREA_DEFS[to].name,
       side: town ? 'W' : 'E', x: (town ? 0.5 : a.navCols - 0.5) * a.navCell,
       y: 92 * a.navCell, span: 30 * a.navCell});
   }
   configureAct5Travel(a);
   if(typeof configureAct5Quests==='function')configureAct5Quests(a);
   if(typeof populateAct5Enemies==='function')populateAct5Enemies(a);
   a.layoutSeed = hero.seed;
   a.navigationReady = true;
   a.generator = 'original-ds1';
   return a;
 }
 if(ACT2_LEVELS[id]||LATER_LEVELS[id]){configureCampaignArea(a);a.navigationReady=true;a.layoutSeed=hero.seed;a.generator="act2-presets";return a;}
 let walkIndex=0;for(const to of connections(id)){const walk=walkAreaLink(id,to);let warp=scene.warps.find(w=>w.to===to);if(!warp){const slot=({burial:{crypt:0,mausoleum:1},inner:{jail3:0},cathedral:{cat1:1},cat4:{cat3:0}})[id]?.[to];if(slot!==undefined)warp=scene.warps.find(w=>w.slot===slot);else if(!walk)warp=scene.warps[a.exits.filter(e=>!e.walk).length]||scene.warps[0];}
 const authored=scene.walkExits?.find(e=>e.to===to),edge=walk?(authored?{...authored,x:authored.x*TILE,y:authored.y*TILE}:nativeEdgeExit(a,walkIndex++)):null,p=warp?{x:(warp.subtileX??warp.x*5)*TILE/5,y:(warp.subtileY??warp.y*5)*TILE/5}:edge||{x:a.cols*TILE/2,y:a.rows*TILE/2};a.exits.push({...nativeNearestFloor(a,p),type:'exit',to,name:AREA_DEFS[to].name,walk,side:edge?.side,width:edge?.width||5,warpTile:warp&&a.nativeTiles.find(t=>t.warpArt&&t.x===warp.x&&t.y===warp.y),native:true});placeBurialDoor(a,a.exits[a.exits.length-1],warp);}
 const npcNames={gheed:'Gheed',akara:'Akara',charsi:'Charsi',warriv1:'Warriv',kashya:'Kashya'},bossPlaces={bloodraven:'Blood Raven',andariel:'Andariel',griswold:'Griswold'};
 for(const o of scene.objects){const p={x:o.x*TILE/5,y:o.y*TILE/5};if(npcNames[o.resolvedPlace]){const name=npcNames[o.resolvedPlace],npc=NPCS.find(n=>n.id===name);if(npc)Object.assign(npc,p);a.objects.push({...npc,...p,type:'npc',id:name,name});}
 else if(o.resolvedPlace==='cow')a.decor.push({...p,kind:'cow'});else if(o.resolvedPlace==='rogue1')a.decor.push({...p,kind:'guard'});else if(o.resolvedPlace==='chicken')a.decor.push({...p,kind:'chicken'});else if(o.token==='TO')a.decor.push({...p,kind:'woodenTorch'});
 else if(bossPlaces[o.resolvedPlace]||(a.boss&&o.resolvedPlace===a.boss)){const boss=makeEnemy(bossPlaces[o.resolvedPlace]||a.boss,nativeNearestFloor(a,p),a.level,true,{spawnArea:a.id});boss.mapAiNodes=o.mapAiNodes?.map(n=>({...n,x:n.x*TILE/5,y:n.y*TILE/5}));a.enemies.push(boss);}
 else if(/^D[1-8]$/.test(o.token||'')){const kind='door-'+o.token.toLowerCase(),meta=ORIGINAL_LANDMARK_IDENTITIES[kind];a.objects.push({...p,type:'door',name:'Door',landmarkKind:kind,sizeX:meta.sizeX,sizeY:meta.sizeY,open:false});}else if(o.resolvedId===108)a.objects.push({...p,type:'malus',name:'Horadric Malus'});else if(o.resolvedId===30)a.objects.push({...p,type:'inifuss',name:'Tree of Inifuss'});else if(o.resolvedId===8)a.objects.push({...p,type:'tome',name:'Moldy Tome'});else if(o.resolvedId>=17&&o.resolvedId<=21)a.objects.push({...p,type:'stone',index:o.resolvedId-17,name:'Cairn Stone '+(o.resolvedId-16)});else if(o.resolvedId===22)a.objects.push({...p,type:'landmark',landmarkKind:'cairn6',name:'Cairn Stone'});else if(o.resolvedId===119||o.resolvedId===157)a.objects.push({...p,type:'waypoint',name:'Waypoint',landmarkKind:o.resolvedId===157?'dungeon-waypoint':undefined,nativeFloor:true});else if(o.resolvedId===267)a.objects.push({...p,type:'stash',name:'Private Stash'});else if(o.token==='RB')a.decor.push({...p,kind:'fire'});else if(o.token==='T2')a.decor.push({...p,kind:'rogueTorch'});}
 initializeCountessChest(a);addNativeDoors(a);if(id==='lut'&&typeof configureAct2Town==='function')configureAct2Town(a);if(/^sewer[123]$/.test(id)&&typeof configureAct2Sewer==='function')configureAct2Sewer(a);if(id==='camp'){const warriv=a.objects.find(o=>o.id==='Warriv');a.spawn=nativeNearestFloor(a,{x:(warriv?.x||W/2)+75,y:(warriv?.y||H/2)+90});const cain=NPCS.find(n=>n.id==='Deckard Cain');Object.assign(cain,nativeNearestFloor(a,{x:a.spawn.x+90,y:a.spawn.y+90}));if(hero?.cain)a.objects.push({...cain,type:'npc',name:cain.id});}
 if(id==='tristram'){const portalMarker=scene.hidden.find(t=>t.orientation===10&&((t.raw>>>20)&63)===30&&((t.raw>>>8)&255)===11);a.exits.push({...nativeNearestFloor(a,{x:portalMarker.x*TILE,y:portalMarker.y*TILE}),type:'exit',to:'stony',name:'Portal to Stony Field',native:true});configureOriginalTristram(a,scene);}
 if(a.wp&&!a.objects.some(o=>o.type==='waypoint'))a.objects.push({...nativeNearestFloor(a,{x:W/2,y:H/2}),type:'waypoint',name:'Waypoint'});
 populateOriginalArea(a);
 if(id==='moor'){const gate=a.exits.find(e=>e.to==='cold');a.objects.push({...nativeNearestFloor(a,{x:gate.x+90,y:gate.y+120}),type:'npc',id:'Flavie',name:'Flavie'});}if(id==='stony'&&hero.scrollStage===3){a.exits.push({...cairnPortalPoint(a),type:'exit',to:'tristram',name:'Portal to Tristram',native:true});}a.generator='original-ds1';a.layoutSeed=hero?.seed||73;a.navigationReady=true;repairNativeEnemySpawns(a);if(typeof populateWorldContainers==='function')populateWorldContainers(a);return a;
}
const nativeTileImages=new Map();
function nativeTileScreenRect(t,p){const scale=TILE/80,x=Math.round(p.x+t.dx*scale),y=Math.round(p.y+t.dy*scale);return {x,y,width:Math.round(p.x+(t.dx+t.width)*scale)-x,height:Math.round(p.y+(t.dy+t.height)*scale)-y};}
function towerHoverImage(t){
 if(typeof hoveredEntrance==='undefined'||!hoveredEntrance)return null;
 if(hoveredEntrance.to==='tower'&&t.main===25&&t.orientation===0&&t.sub<4&&t.src.includes('0aaa389beb-'))
  return 'assets/maps/landmarks/tower-shaft-lit-'+t.sub+'.png';
 if(areaId==='tower'&&hoveredEntrance.warpTile===t&&t.main===1)return 'assets/maps/landmarks/tower-cellar-lit.png';
 return null;
}
function drawNativeMapTile(ctx,t,p){
 // Act IV's LvlPrest.bin animation speed is zero. DRLGANIM advances by
 // its default 80/256 of a frame per game tick, in DT1 rarity order.
 const src=t.lavaFrames?t.lavaFrames[Math.floor(Math.floor(clock*25)*80/256)%t.lavaFrames.length]:t.src;
 let img=nativeTileImages.get(src);if(!img){if(typeof Image==='undefined')return;img=new Image();img.src=src;nativeTileImages.set(src,img);}if(!img.complete||!img.naturalWidth)return;const selected=(hoveredEntrance?.warpTile===t&&t.hoverSrc)||towerHoverImage(t);if(selected){let lit=nativeTileImages.get(selected);if(!lit){lit=new Image();lit.src=selected;nativeTileImages.set(selected,lit);}if(lit.complete&&lit.naturalWidth)img=lit;}const rect=nativeTileScreenRect(t,p),alpha=Math.min(nativeRoofPopAlpha(t),wallOcclusionAlpha(t,img,rect,clock));if(alpha<=0)return;ctx.save();ctx.globalAlpha*=alpha*(t.layer==='shadow'?.5:1);if(typeof originalLightingWallSurfaces!=='undefined'&&!nativeTileGroundPass(t)&&t.layer!=='shadow')originalLightingWallSurfaces.push({image:img,t,p,alpha:ctx.globalAlpha});if(typeof hoveredEntrance!=='undefined'&&hoveredEntrance?.warpTile===t&&!t.hoverSrc&&!hoveredEntrance.doorOrigin&&areaId!=='tower')ctx.filter='brightness(1.9)';ctx.imageSmoothingEnabled=false;
 const staged=!selected&&stagedWaypointTiles.get(src);
 if(staged)ctx.drawImage(staged.image,staged.x,staged.y,staged.w,staged.h,rect.x,rect.y,rect.width,rect.height);
 else ctx.drawImage(img,rect.x,rect.y,rect.width,rect.height);
 ctx.restore();}
function nativeTileRevealed(a,t){return a.seamRegion?t.zone==='camp'||t.zone==='lut'||a.explored.has(t.y*a.cols+t.x):a.type==='town'||a.explored.has(t.y*a.cols+t.x);}
// World geometry follows artwork bounds, not automap discovery. A wall's
// anchor can be unexplored while its tall image is already in the viewport.
const nativeTileSpatialIndexes=new WeakMap();
// Paint scenery beyond the cemetery without adding navigation or automap cells.
const burialBorderArt = {
 westEast: ['c56ab9a4e1-48','c56ab9a4e1-51'],
 northSouth: ['c56ab9a4e1-49','c56ab9a4e1-50'],
 bushes: ['5b1b07afcd-37','5b1b07afcd-38','5b1b07afcd-40']
};
function queueBurialScenery(objects,x,y,art,dx,dy,width,height,orientation){
 const tile={x,y,src:'assets/maps/presets/'+art+'.png',dx,dy,width,height,orientation,layer:'wall0'};
 objects.push({kind:'nativeTile',tile,x:x*TILE,y:y*TILE,sort:nativeTileDepth(tile)});
}
function drawBurialOutskirts(ctx,a,objects){
 const cemetery=a.id==='burial'?a:a.seamRegion?.members?.includes('burial')?world.burial:null;
 if(!cemetery)return;
 const left=(cemetery.regionOffset?.x||0)/TILE,top=(cemetery.regionOffset?.y||0)/TILE;
 const dims=cemetery.sourceDimensions||cemetery;
 const width=worldViewport.width,height=worldViewport.height;
 const right=left+dims.cols,bottom=top+dims.rows,gate=cemetery.exits.find(e=>e.to==='cold');
 const reach=Math.ceil((width/2+height)/TILE)+2;
 for(let sy=-TILE;sy<height+TILE;sy+=TILE/2){
  const first=unproject(0,sy),sum=Math.floor((first.x+first.y)/TILE);
  for(let x=Math.floor(first.x/TILE)-1;x<=Math.ceil((first.x+width/2)/TILE)+1;x++){
   const y=sum-x;
   if(x<left-reach||x>=left+dims.cols+reach||y<top-reach||y>=top+dims.rows+reach)continue;
   if(x>=0&&y>=0&&x<a.cols&&y<a.rows&&a.mask?.has(y*a.cols+x))continue;
   const point=project(x*TILE,y*TILE);
   const seed=rnd(x,y);
   drawOriginalGround(ctx,point.x,point.y,'burial','ground',seed);
   const side=x===left-1?'W':x===right?'E':null;
   const end=y===top-1?'N':y===bottom?'S':null;
   const gap=gate&&(side===gate.side&&Math.abs(y+.5-gate.y/TILE)<3||end===gate.side&&Math.abs(x+.5-gate.x/TILE)<3);
   if(gap)continue;
   const variant=seed<.5?0:1;
   if(side&&y>=top&&y<bottom)
    queueBurialScenery(objects,x+(side==='W'?1:0),y,burialBorderArt.westEast[variant],-80,-48,128,128,1);
   else if(end&&x>=left&&x<right)
    queueBurialScenery(objects,x,y+(end==='N'?1:0),burialBorderArt.northSouth[variant],-48,-48,128,128,2);
   else if(seed<.34)
    queueBurialScenery(objects,x,y,burialBorderArt.bushes[Math.floor(rnd(y+27,x)*3)],-80,-80,160,160,2);
  }
 }
}
function nativeVisibleTiles(a){
 let index=nativeTileSpatialIndexes.get(a.nativeTiles);
 if(!index){const bins=new Map();let pad=40;for(let i=0;i<a.nativeTiles.length;i++){const t=a.nativeTiles[i],key=Math.floor(t.x/8)+','+Math.floor(t.y/8);if(!bins.has(key))bins.set(key,[]);bins.get(key).push(i);pad=Math.max(pad,(Math.abs(t.dx||0)+(t.width||0))*TILE/80+40,(Math.abs(t.dy||0)+(t.height||0))*TILE/80+40);}index={bins,pad};nativeTileSpatialIndexes.set(a.nativeTiles,index);}
 const {bins,pad}=index,corners=[unproject(-pad,-pad),unproject(worldViewport.width+pad,-pad),unproject(-pad,worldViewport.height+pad),unproject(worldViewport.width+pad,worldViewport.height+pad)],minX=Math.floor(Math.min(...corners.map(p=>p.x))/TILE/8),maxX=Math.floor(Math.max(...corners.map(p=>p.x))/TILE/8),minY=Math.floor(Math.min(...corners.map(p=>p.y))/TILE/8),maxY=Math.floor(Math.max(...corners.map(p=>p.y))/TILE/8),indices=[];
 for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++)indices.push(...(bins.get(x+','+y)||[]));indices.sort((a,b)=>a-b);
 return indices.map(i=>a.nativeTiles[i]).filter(t=>{const p=project(t.x*TILE,t.y*TILE);return p.x+t.dx*TILE/80<worldViewport.width+30&&p.x+(t.dx+t.width)*TILE/80>-30&&p.y+t.dy*TILE/80<worldViewport.height+30&&p.y+(t.dy+t.height)*TILE/80>-30;});
}
// Repeated stationary player queries share an exact weighted shortest-path tree.
// This keeps large joined regions responsive without retaining one tree per monster.
const nativePlayerRouteTrees=new WeakMap();
function nativePlayerRouteTree(a,actor,start,navigation,end){
 if(actor!==hero||!navigation?.membership[start])return null;const key=a.seamRegion||a;let cache=nativePlayerRouteTrees.get(key);
 if(!cache||cache.start!==start||cache.navigation!==navigation||cache.grid!==a.navGrid){cache={start,navigation,grid:a.navGrid,queries:0,parent:null};nativePlayerRouteTrees.set(key,cache);}
 if(cache.parent)return cache.parent;if(Math.abs(start%a.navCols-end%a.navCols)+Math.abs(Math.floor(start/a.navCols)-Math.floor(end/a.navCols))<150)return null;if(++cache.queries<3)return null;
 const nx=a.navCols,ny=a.navRows,walk=navigation.membership,parent=new Int32Array(walk.length).fill(-1),distance=new Float64Array(walk.length).fill(Infinity),heap=[];
 const push=(id,cost)=>{let i=heap.length;heap.push({id,cost});while(i){const p=(i-1)>>1;if(heap[p].cost<=cost)break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}},pop=()=>{const result=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;while(true){const l=i*2+1,r=l+1;let j=i;if(l<heap.length&&heap[l].cost<heap[j].cost)j=l;if(r<heap.length&&heap[r].cost<heap[j].cost)j=r;if(i===j)break;[heap[i],heap[j]]=[heap[j],heap[i]];i=j;}}return result;};distance[start]=0;parent[start]=start;push(start,0);
 while(heap.length){const {id,cost}=pop();if(cost!==distance[id])continue;const x=id%nx,y=Math.floor(id/nx);for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const xx=x+dx,yy=y+dy,n=yy*nx+xx;if(xx<0||yy<0||xx>=nx||yy>=ny||!walk[n]||dx&&dy&&(!walk[y*nx+xx]||!walk[yy*nx+x]))continue;const next=cost+(dx&&dy?1.414:1);if(next>=distance[n])continue;distance[n]=next;parent[n]=id;push(n,next);}}
 cache.parent=parent;return parent;
}
// A grid route ends at a cell center. Preserve the reachable requested point
// inside that cell so actors can finish approaching authored interaction nodes.
function finishNativeRoute(route, destination){
 const last=route[route.length-1];
 if(last && (last.x!==destination.x || last.y!==destination.y))route.push(destination);
 return route;
}
function nativeFindPath(p,actor=hero){
 const a=area,cell=a.navCell,nx=a.navCols,ny=a.navRows,endP=nativeNearestFloor(a,p,actor),sx=Math.floor(actor.x/cell),sy=Math.floor(actor.y/cell),ex=Math.floor(endP.x/cell),ey=Math.floor(endP.y/cell),start=sy*nx+sx,end=ey*nx+ex;if(start===end)return[endP];
 // Follow the pointer directly wherever the whole footprint can pass.
 if(actor===hero&&Math.hypot(endP.x-actor.x,endP.y-actor.y)<TILE*12){
  const steps=Math.ceil(Math.hypot(endP.x-actor.x,endP.y-actor.y)/(cell/3));
  let clear=true;for(let i=1;i<=steps;i++){if(!actorTerrainPassable(actor,actor.x+(endP.x-actor.x)*i/steps,actor.y+(endP.y-actor.y)*i/steps)){clear=false;break;}}
  if(clear)return[endP];
 }
 const navigation=a.navigationReady?nativeNavigationRegion(a,actor):null,tree=nativePlayerRouteTree(a,actor,start,navigation,end);if(tree){if(tree[end]<0)return[];const route=[];for(let k=end;k!==start;k=tree[k])route.push({x:(k%nx+.5)*cell,y:(Math.floor(k/nx)+.5)*cell});return finishNativeRoute(route.reverse(),endP);}
 const walkCache=new Map(),walk=(x,y)=>{const k=y*nx+x;if(navigation)return !!navigation.membership[k];if(!walkCache.has(k))walkCache.set(k,actorAreaWalkable(a,(x+.5)*cell,(y+.5)*cell,actor));return walkCache.get(k);};
 const heap=[],cost=new Map([[start,0]]),prev=new Map(),closed=new Set(),push=(id,f)=>{let i=heap.length;heap.push({id,f});while(i>0){const p=(i-1)>>1;if(heap[p].f<=f)break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}},pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;while(true){let l=i*2+1,r=l+1,j=i;if(l<heap.length&&heap[l].f<heap[j].f)j=l;if(r<heap.length&&heap[r].f<heap[j].f)j=r;if(j===i)break;[heap[i],heap[j]]=[heap[j],heap[i]];i=j;}}return top.id;};push(start,0);
 while(heap.length&&closed.size<a.navGrid.length){const id=pop();if(id===end)break;if(closed.has(id))continue;closed.add(id);const x=id%nx,y=Math.floor(id/nx);for(const [dx,dy]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const xx=x+dx,yy=y+dy,k=yy*nx+xx;if(xx<0||yy<0||xx>=nx||yy>=ny||!walk(xx,yy)||closed.has(k)||dx&&dy&&(!walk(xx,y)||!walk(x,yy)))continue;const g=cost.get(id)+(dx&&dy?1.414:1);if(g>=(cost.get(k)??Infinity))continue;cost.set(k,g);prev.set(k,id);const hx=Math.abs(ex-xx),hy=Math.abs(ey-yy),h=Math.max(hx,hy)+.414*Math.min(hx,hy);push(k,g+h+h*1e-6);}}
 if(!prev.has(end))return[];const path=[];let k=end;while(k!==start){path.push({x:(k%nx+.5)*cell,y:(Math.floor(k/nx)+.5)*cell});k=prev.get(k);}return finishNativeRoute(path.reverse(),endP);
}
function setupWalkExits(a){for(const e of a.exits){e.walk=walkAreaLink(a.id,e.to);if(!e.walk)continue;const distances=[['W',e.x],['E',W-e.x],['N',e.y],['S',H-e.y]].sort((a,b)=>a[1]-b[1]);e.side=distances[0][0];const from={x:e.x,y:e.y},to={x:e.side==='W'?TILE:e.side==='E'?W-TILE:e.x,y:e.side==='N'?TILE:e.side==='S'?H-TILE:e.y},steps=Math.ceil(dist(from,to)/TILE);for(let i=0;i<=steps;i++){const x=Math.floor((from.x+(to.x-from.x)*i/(steps||1))/TILE),y=Math.floor((from.y+(to.y-from.y)*i/(steps||1))/TILE);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const xx=x+dx,yy=y+dy;if(xx<0||yy<0||xx>=COLS||yy>=ROWS)continue;const n=yy*COLS+xx;a.grid[n]=0;a.mask?.add(n);a.roads?.add(n);}}Object.assign(e,to,{span:TILE*2});a.decor=a.decor.filter(o=>!['tree','rock'].includes(o.kind)||spellLineDistance(o,from,to)>TILE*1.6);}}

function updateWalkBoundary(){if(area?.seamRegion){if(updateCampMoorZone())return true;}if(transitionCD>0||hero.skillMotion)return;const exit=area.exits.find(e=>{if(!e.walk||area.seamRegion&&world[e.to]?.seamRegion===area.seamRegion)return false;const horizontal=['N','S'].includes(e.side),normal=Math.abs((horizontal?hero.y:hero.x)-(horizontal?e.y:e.x)),tangent=Math.abs((horizontal?hero.x:hero.y)-(horizontal?e.x:e.y)),span=e.span||(e.width||5)*TILE/5;if(tangent>=span/2)return false;
 if(e.native&&area.scene?.surfaceExits&&area.navGrid){
  // At an unstitched outdoor border the actor footprint stops inside the source grid.
  // Keep the visual edge at the world join and test against its reachable landing.
  if(!e.walkApproach)e.walkApproach=nativeNearestFloor(area,e,hero);
  const reach=horizontal?Math.abs(e.walkApproach.y-e.y):Math.abs(e.walkApproach.x-e.x);
  return normal<=Math.max(TILE*.55,reach+area.navCell*.5);
 }
 return normal<TILE*.55;});if(!exit)return;const moving=hero.walking||path.length||keys.w||keys.a||keys.s||keys.d;if(!moving)return;const from=areaId;enterArea(exit.to,from);transitionCD=1;return true;}

function arrivalAtExit(a,exit){
 if(exit.exitWalk){
  const cell=a.navCell,anchor=exit.warpAnchor,offset=a.regionOffset;
  const target={x:anchor.x+(offset?.x||0)+exit.exitWalk[0]*cell,y:anchor.y+(offset?.y||0)+exit.exitWalk[1]*cell};
  return nativeNearestFloor(a,target,hero);
 }
 if(exit.doorOrigin)return {x:exit.x,y:exit.y};const distance=TILE*1.7,dx=exit.side==='W'?distance:exit.side==='E'?-distance:0,dy=exit.side==='N'?distance:exit.side==='S'?-distance:0;return nativeNearestFloor(a,{x:exit.x+dx+(dx||dy?0:45),y:exit.y+dy+(dx||dy?0:45)});}
function campPortalPoint(){const a=world[typeof portal!=='undefined'&&portal?.town||'camp'];if(a?.spawn)return nativeNearestFloor(a,{x:a.spawn.x+80,y:a.spawn.y+80});return{x:710,y:450};}

// Outdoor substitutions retain the complete authored footprint and warp anchor.
function stampOutdoorLandmarks(a){
 const choices=a.exits.filter(e=>!e.walk&&['den','cave1','passage1','hole1','pit1','tower'].includes(e.to));if(!choices.length)return;
 a.landmarkTiles=[];a.navCols=a.cols*5;a.navRows=a.rows*5;a.navCell=TILE/5;a.navGrid=new Uint8Array(a.navCols*a.navRows);
 for(let y=0;y<a.navRows;y++)for(let x=0;x<a.navCols;x++)a.navGrid[y*a.navCols+x]=a.grid[Math.floor(y/5)*a.cols+Math.floor(x/5)]?1:0;
 for(const e of choices){const key=e.to==='tower'?'towerOutside':'caveMouth1',scene=D2_LANDMARK_SCENES[key],warp=scene.warps[0],ox=Math.max(2,Math.min(a.cols-scene.cols-2,Math.floor(e.x/TILE)-warp.x)),oy=Math.max(2,Math.min(a.rows-scene.rows-2,Math.floor(e.y/TILE)-warp.y)),tiles=prepareNativeTiles(scene,a.id+e.to).map(t=>({...t,x:t.x+ox,y:t.y+oy}));
  a.landmarkTiles.push(...tiles);const flags=new Uint8Array(scene.cols*5*scene.rows*5),floor=new Set();
  for(const t of tiles){const tx=t.x-ox,ty=t.y-oy;if(t.layer.startsWith('floor'))floor.add(ty*scene.cols+tx);if(t.flags)for(let sy=0;sy<5;sy++)for(let sx=0;sx<5;sx++)flags[(ty*5+sy)*scene.cols*5+tx*5+sx]|=t.flags[(4-sy)*5+sx]||0;a.mask.add(t.y*a.cols+t.x);}
  for(let y=0;y<scene.rows*5;y++)for(let x=0;x<scene.cols*5;x++){const k=(oy*5+y)*a.navCols+ox*5+x;a.navGrid[k]=!floor.has(Math.floor(y/5)*scene.cols+Math.floor(x/5))||(flags[y*scene.cols*5+x]&1)?1:0;if(a.nativeCollisionFlags)a.nativeCollisionFlags[k]=flags[y*scene.cols*5+x];}
  Object.assign(e,nativeNearestFloor(a,{x:(ox+warp.x)*TILE,y:(oy+warp.y)*TILE}),{native:true,landmark:key});
  a.decor=a.decor.filter(o=>o.x<ox*TILE||o.y<oy*TILE||o.x>(ox+scene.cols)*TILE||o.y>(oy+scene.rows)*TILE);
 }
 for(const o of [...a.enemies,...a.objects])Object.assign(o,nativeNearestFloor(a,o));
}


function cairnPortalPoint(a){const lambda=a.objects.find(o=>o.type==='stone'&&o.index===4);return {x:lambda.x+6*TILE/5,y:lambda.y-3*TILE/5};}

function addNativeDoors(a){
 if(!['barracks','jail1','jail2','jail3','cat1','cat2','cat3','cat4'].includes(a.id))return;
 const seen=new Set();for(const t of [...a.nativeTiles,...(a.scene.hidden||[])]){if(![8,9].includes(t.orientation))continue;const main=t.main??((t.raw>>>20)&63),sub=t.sub??((t.raw>>>8)&255),left=t.orientation===8;let kind,dx=0,dy=0;if(sub!==0)continue;
 if(a.id.startsWith('cat')){if(main===0)kind=left?'door-db':'door-d4';else if(a.id==='cat4'&&main===2&&!left){kind='door-ad';dx=5;}}
 else if(main===7){kind=left?'door-d1':'door-d2';if(left)dy=5;else dx=5;}else if(main===5)kind=left?'door-d3':'door-d4';if(!kind)continue;
 const x=(t.x*5+dx)*TILE/5,y=(t.y*5+dy)*TILE/5,key=x+','+y;if(seen.has(key))continue;seen.add(key);const meta=ORIGINAL_LANDMARK_IDENTITIES[kind];a.objects.push({x,y,type:'door',name:'Door',landmarkKind:kind,sizeX:meta.sizeX,sizeY:meta.sizeY,open:false});
 }
}
