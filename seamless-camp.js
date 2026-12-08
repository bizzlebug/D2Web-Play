const ACT1_WALK_GROUPS=[['camp','moor','cold','stony','burial'],['dark','marsh','tamoe','gate','outer','barracks'],['inner','cathedral']];
// Act I walk-through groups share coordinates, collision and live entities.
// Zone changes at the open gate change rules/audio, never positions or the camera.
function ensureCampMoorRegion(id){
 if(ensureKurastSurface(id))return;
 if(id.startsWith('zone') && typeof ensureAct4Surface==='function' && ensureAct4Surface(id))return;
 if(id.startsWith('zone') && ensureAct5Surface(id))return;
 if(ACT2_DESERT_ROUTE.includes(id)){
  ensureAct1WalkGroup(ACT2_DESERT_ROUTE);
  const town=world.lut;
  town.seamRegion.townBounds={...town.regionOffset,width:town.sourceDimensions.cols*TILE,height:town.sourceDimensions.rows*TILE};
  return;
 }
 const group=ACT1_WALK_GROUPS.find(g=>g.includes(id));if(!group)return;
 if(group[0]!=='camp'){ensureAct1WalkGroup(group);return;}
 if(world[id]?.seamRegion)return;
 const camp=world.camp||(world.camp=makeArea('camp'));
 const moor=world.moor||(world.moor=makeArea('moor'));
 const gate=camp.exits.find(e=>e.to==='moor'),back=moor.exits.find(e=>e.to==='camp');
 if(gate.side!=='N'||back.side!=='S')throw Error('Unsupported camp gate orientation');
 const seamRow=moor.scene.townLink?.y??Math.round(back.y/TILE),campX=moor.scene.townLink?.x??Math.round((back.x-gate.x)/TILE),minX=Math.min(0,campX);
 const offsets={moor:{x:-minX,y:0},camp:{x:campX-minX,y:seamRow}};
 const townBounds={x:offsets.camp.x*TILE,y:seamRow*TILE,width:camp.cols*TILE,height:camp.rows*TILE};
 const campOverlapsMoorTile=t=>t.x>=campX&&t.x<campX+camp.cols&&t.y>=seamRow&&t.y<seamRow+camp.rows;
 const cols=Math.max(offsets.moor.x+moor.cols,offsets.camp.x+camp.cols),rows=Math.max(moor.rows,seamRow+camp.rows);
 const navCols=cols*5,navRows=rows*5,navGrid=new Uint8Array(navCols*navRows),nativeCollisionFlags=new Uint8Array(navCols*navRows);navGrid.fill(1);
 const tiles=[],objects=[],decor=[],enemies=[],drops=[],explored=new Set();
 for(const a of [moor,camp]){
  const off=offsets[a.id],source={cols:a.cols,rows:a.rows,navCols:a.navCols,navRows:a.navRows};a.sourceDimensions=source;a.regionOffset={x:off.x*TILE,y:off.y*TILE};
  const limit=a.navRows;
  for(let y=0;y<limit;y++)for(let x=0;x<a.navCols;x++){const from=y*a.navCols+x,to=(y+off.y*5)*navCols+x+off.x*5;navGrid[to]=a.navGrid[from];nativeCollisionFlags[to]=a.nativeCollisionFlags?.[from]||0;}
  // Replace the actual town footprint, preserving original outdoor corner
  // pieces and ground that extend below the gate row beside the camp.
  for(const t of a.nativeTiles)if(a!==moor||!campOverlapsMoorTile(t))tiles.push({...t,x:t.x+off.x,y:t.y+off.y,zone:a.id});
  const shift=p=>{p.x+=off.x*TILE;p.y+=off.y*TILE;};
  for(const p of [...a.objects,...a.decor,...a.enemies,...a.drops,...a.exits])shift(p);
  if(a.spawn)shift(a.spawn);
  for(const o of a.objects)o.zone=a.id;objects.push(...a.objects);decor.push(...a.decor);enemies.push(...a.enemies);drops.push(...a.drops);
  for(const n of a.explored)explored.add((Math.floor(n/source.cols)+off.y)*cols+n%source.cols+off.x);
 }
 const grid=Array(cols*rows).fill(1),mask=new Set(tiles.map(t=>t.y*cols+t.x));
 for(let y=0;y<navRows;y++)for(let x=0;x<navCols;x++)if(!navGrid[y*navCols+x])grid[Math.floor(y/5)*cols+Math.floor(x/5)]=0;
 const region={cols,rows,navCols,navRows,navCell:TILE/5,navGrid,nativeCollisionFlags,grid,mask,nativeTiles:tiles,objects,decor,enemies,drops,explored,seamY:seamRow*TILE,townBounds};
 for(const a of [camp,moor]){
  for(const key of ['cols','rows','navCols','navRows','navCell','navGrid','nativeCollisionFlags','grid','mask','nativeTiles','objects','decor','enemies','drops','explored'])Object.defineProperty(a,key,{enumerable:true,configurable:true,get:()=>region[key],set:value=>{region[key]=value;}});
  a.seamRegion=region;
 }
 // Both anchors describe the same gate; no hidden arrival displacement remains.
 gate.y=back.y=region.seamY;back.x=gate.x;
 for(const npc of NPCS){const placed=objects.find(o=>o.type==='npc'&&o.id===npc.id);if(placed){npc.x=placed.x;npc.y=placed.y;}}
 // Outdoor generation can leave decorative cells beyond its southern border.
 for(const a of enemies)if(seamTownContains(region,a)||!areaWalkable(moor,a.x,a.y))Object.assign(a,nativeNearestFloor(moor,{x:a.x,y:Math.min(a.y,region.seamY-TILE*3)}));
 for(const a of [camp,moor])a.navigationRegions=new Map();repairNativeEnemySpawns(moor);
 extendMoorColdRegion(camp,moor);
 prepareSeamOwnership(moor.seamRegion,['camp','moor','cold']);
 appendAct1WalkArea(moor.seamRegion,'cold','stony');
 appendAct1WalkArea(moor.seamRegion,'cold','burial');
 repairNativeEnemySpawns(moor);
 areaDimensions(world[id]);
}
function seamTownContains(region,p){const b=region.townBounds;if(!b)return false;return p.x>=b.x&&p.x<b.x+b.width&&p.y>=b.y&&p.y<b.y+b.height;}
function inSeamTown(p){return !!(area?.seamRegion&&seamTownContains(area.seamRegion,p));}
function seamActorMayStep(who,x,y){return !(area?.seamRegion&&area.enemies.includes(who)&&seamTownContains(area.seamRegion,{x,y}));}
function updateCampMoorZone(){
 if(!area?.seamRegion)return false;
 const r=area.seamRegion,index=Math.floor(hero.y/r.navCell)*r.navCols+Math.floor(hero.x/r.navCell),id=r.zoneIds?.[r.zoneGrid?.[index]]||(r.members?.includes('docks')||r.members?.includes('zone109')||area.act===4||ACT2_DESERT_ROUTE.includes(areaId)?areaId:inSeamTown(hero)?'camp':r.coldSeamY!==undefined&&hero.y<r.coldSeamY?'cold':'moor');if(id===areaId)return false;
 if(areaId==='camp'&&id!=='camp')townStockCache.delete(world);
 areaId=id;area=world[id];hero.area=id;areaDimensions(area);
 if(!hero.visited.includes(id))hero.visited.push(id);
 if(area.act===3)laterEnter(id);
 if(area.act===4&&typeof act4Enter==='function')act4Enter(id);
 if(area.act===5&&typeof act5Enter==='function')act5Enter(id);
 if(ACT2_DESERT_ROUTE.includes(id))campaignAreaEntered(id);
 setAreaAmbience(id);reveal();hud();save();tell(area.name);
 return true;
}

// Place adjacent outdoor level boxes in one coordinate system. The paired open
// border presets share their edge; crossing changes level rules, not actors.
function extendMoorColdRegion(camp,moor){
 const region=moor.seamRegion,cold=world.cold||(world.cold=makeArea('cold'));
 if(cold.seamRegion===region)return;
 const north=moor.scene.walkExits.find(e=>e.to==='cold'),south=cold.scene.walkExits.find(e=>e.to==='moor');
 const cx=moor.regionOffset.x/TILE+north.x-south.x,cy=moor.regionOffset.y/TILE+north.y-south.y-10;
 const dx=-Math.min(0,cx),dy=-Math.min(0,cy),off={x:cx+dx,y:cy+dy},oldCols=region.cols,oldRows=region.rows;
 const cols=Math.max(dx+oldCols,off.x+cold.cols),rows=Math.max(dy+oldRows,off.y+cold.rows),navCols=cols*5,navRows=rows*5;
 const navGrid=new Uint8Array(navCols*navRows).fill(1),flags=new Uint8Array(navGrid.length);
 const copy=(a,xoff,yoff)=>{for(let y=0;y<a.navRows;y++)for(let x=0;x<a.navCols;x++){const from=y*a.navCols+x,to=(y+yoff*5)*navCols+x+xoff*5;navGrid[to]=a.navGrid[from];flags[to]=a.nativeCollisionFlags[from];}};
 copy(cold,off.x,off.y);copy(region,dx,dy);
 const shift=(p,x,y)=>{p.x+=x*TILE;p.y+=y*TILE;};
 const oldPoints=new Set([...region.objects,...region.decor,...region.enemies,...region.drops,...camp.exits,...moor.exits,camp.spawn,moor.spawn].filter(Boolean));for(const p of oldPoints)shift(p,dx,dy);
 for(const a of [camp,moor]){a.regionOffset.x+=dx*TILE;a.regionOffset.y+=dy*TILE;}
 cold.sourceDimensions={cols:cold.cols,rows:cold.rows,navCols:cold.navCols,navRows:cold.navRows};cold.regionOffset={x:off.x*TILE,y:off.y*TILE};
 for(const p of new Set([...cold.objects,...cold.decor,...cold.enemies,...cold.drops,...cold.exits,cold.spawn].filter(Boolean)))shift(p,off.x,off.y);
 const tiles=[...cold.nativeTiles.filter(t=>t.y<cold.scene.sizeY).map(t=>({...t,x:t.x+off.x,y:t.y+off.y,zone:'cold'})),...region.nativeTiles.map(t=>({...t,x:t.x+dx,y:t.y+dy}))];
 const explored=new Set();for(const n of region.explored)explored.add((Math.floor(n/oldCols)+dy)*cols+n%oldCols+dx);for(const n of cold.explored)explored.add((Math.floor(n/cold.cols)+off.y)*cols+n%cold.cols+off.x);
 const grid=Array(cols*rows).fill(1);for(let y=0;y<navRows;y++)for(let x=0;x<navCols;x++)if(!navGrid[y*navCols+x])grid[Math.floor(y/5)*cols+Math.floor(x/5)]=0;
 for(const o of cold.objects)o.zone='cold';
 const objects=[...region.objects,...cold.objects],decor=[...region.decor,...cold.decor],enemies=[...region.enemies,...cold.enemies],drops=[...region.drops,...cold.drops];
 region.townBounds.x+=dx*TILE;region.townBounds.y+=dy*TILE;region.seamY+=dy*TILE;
 Object.assign(region,{cols,rows,navCols,navRows,navGrid,nativeCollisionFlags:flags,grid,mask:new Set(tiles.map(t=>t.y*cols+t.x)),nativeTiles:tiles,objects,decor,enemies,drops,explored,coldSeamY:(moor.regionOffset.y/TILE+north.y-5)*TILE});
 for(const key of ['cols','rows','navCols','navRows','navCell','navGrid','nativeCollisionFlags','grid','mask','nativeTiles','objects','decor','enemies','drops','explored'])Object.defineProperty(cold,key,{enumerable:true,configurable:true,get:()=>region[key],set:value=>{region[key]=value;}});
 const from=moor.exits.find(e=>e.to==='cold'),back=cold.exits.find(e=>e.to==='moor');from.x=back.x=moor.regionOffset.x+north.x*TILE;from.y=back.y=region.coldSeamY;
 cold.seamRegion=region;for(const a of [camp,moor,cold])a.navigationRegions=new Map();repairNativeEnemySpawns(moor);
 for(const npc of NPCS){const placed=objects.find(o=>o.type==='npc'&&o.id===npc.id);if(placed){npc.x=placed.x;npc.y=placed.y;}}
}

const SEAM_SHARED_FIELDS=['cols','rows','navCols','navRows','navCell','navGrid','nativeCollisionFlags','grid','mask','nativeTiles','objects','decor','enemies','drops','explored'];
function bindAct1SeamArea(a,r){for(const key of SEAM_SHARED_FIELDS)Object.defineProperty(a,key,{enumerable:true,configurable:true,get:()=>r[key],set:value=>{r[key]=value;}});a.seamRegion=r;a.navigationRegions=new Map();}
function prepareSeamOwnership(r,members){
 if(r.zoneGrid)return;r.members=members;r.zoneIds=['',...members];r.zoneGrid=new Uint8Array(r.navGrid.length);
 for(const t of r.nativeTiles)if(t.layer.startsWith('floor')){const zone=r.zoneIds.indexOf(t.zone||members[0]);for(let y=0;y<5;y++)for(let x=0;x<5;x++){const i=(t.y*5+y)*r.navCols+t.x*5+x;if(!r.navGrid[i])r.zoneGrid[i]=zone;}}
}
function ensureAct1WalkGroup(group){
 for(const step of assembleWalkGroup(group)){}
}
function* assembleWalkGroup(group){
 if(world[group[0]]?.seamRegion)return;const root=world[group[0]]||(world[group[0]]=makeArea(group[0]));
 root.sourceDimensions={cols:root.cols,rows:root.rows,navCols:root.navCols,navRows:root.navRows};root.regionOffset={x:0,y:0};
 for(const o of root.objects)o.zone=root.id;
 const r={};for(const key of SEAM_SHARED_FIELDS)r[key]=root[key];r.nativeTiles=root.nativeTiles.map(t=>({...t,zone:root.id}));prepareSeamOwnership(r,[root.id]);bindAct1SeamArea(root,r);
 for(let i=1;i<group.length;i++){yield;appendAct1WalkArea(r,group[i-1],group[i]);}
 yield;
 // Hit testing and hover lighting must reference the tile drawn in region coordinates.
 for(const id of group){
  const member=world[id],offset=member.regionOffset;
  for(const exit of member.exits){
   const tile=exit.warpTile;
   if(!tile)continue;
   exit.warpTile=r.nativeTiles.find(t=>t.zone===id&&t.src===tile.src&&
    t.x===tile.x+offset.x/TILE&&t.y===tile.y+offset.y/TILE);
  }
 }
 yield* repairEnemySpawnsInBatches(root);
}
function seamExitPlane(a,e){
 const off=a.regionOffset||{x:0,y:0},p={x:(e.x-off.x)/TILE,y:(e.y-off.y)/TILE};
 if(ORIGINAL_OUTDOOR_IDS.has(a.id)){const raw=a.scene.walkExits.find(w=>w.to===e.to);Object.assign(p,{x:raw.x,y:raw.y});p.x+=e.side==='W'?-5:e.side==='E'?5:0;p.y+=e.side==='N'?-5:e.side==='S'?5:0;}
 else if(a.scene.parts){if(e.side==='N'||e.side==='S')p.y=Math.round(p.y);else p.x=Math.round(p.x);}
 else{if(e.side==='N')p.y=0;if(e.side==='S')p.y=(a.scene.sizeY??((a.sourceDimensions?.rows||a.rows)-1));if(e.side==='W')p.x=0;if(e.side==='E')p.x=(a.scene.sizeX??((a.sourceDimensions?.cols||a.cols)-1));}
 return p;
}
function appendAct1WalkArea(r,parentId,id){
 if(r.members.includes(id))return;const parent=world[parentId],child=world[id]||(world[id]=makeArea(id)),from=parent.exits.find(e=>e.to===id),back=child.exits.find(e=>e.to===parentId),opposite={N:'S',S:'N',W:'E',E:'W'};
 if(!from?.walk||back?.side!==opposite[from.side])throw Error('Mismatched walk-through entrances '+parentId+':'+id);
 const p=seamExitPlane(parent,from),q=seamExitPlane(child,back),cx=Math.round(parent.regionOffset.x/TILE+p.x-q.x),cy=Math.round(parent.regionOffset.y/TILE+p.y-q.y),dx=-Math.min(0,cx),dy=-Math.min(0,cy),off={x:cx+dx,y:cy+dy},oldCols=r.cols;
 const cols=Math.max(r.cols+dx,child.cols+off.x),rows=Math.max(r.rows+dy,child.rows+off.y),navCols=cols*5,navRows=rows*5,navGrid=new Uint8Array(navCols*navRows).fill(1),flags=new (child.nativeCollisionFlags.BYTES_PER_ELEMENT===2||r.nativeCollisionFlags.BYTES_PER_ELEMENT===2?Uint16Array:Uint8Array)(navGrid.length),zones=new Uint8Array(navGrid.length),zone=r.zoneIds.length;
 // Copy complete subtile runs. At a shared border the earlier area's
 // authored footprint wins, including any blocked cells inside that footprint.
 const copySpan=(source,row,start,end,xoff,yoff,owner)=>{
  const src=row*source.navCols, dst=(row+yoff*5)*navCols+xoff*5+start;
  navGrid.set(source.navGrid.subarray(src+start,src+end),dst);
  flags.set(source.nativeCollisionFlags.subarray(src+start,src+end),dst);
  if(owner===undefined)zones.set(source.zoneGrid.subarray(src+start,src+end),dst);
  else zones.fill(owner,dst,dst+end-start);
 };
 for(let y=0;y<child.navRows;y++)copySpan(child,y,0,child.navCols,off.x,off.y,zone);
 for(let y=0;y<r.rows;y++){
  let start=0;
  for(let x=0;x<=r.cols;x++){
   if(x<r.cols&&r.mask.has(y*r.cols+x))continue;
   if(start<x)for(let sy=0;sy<5;sy++)copySpan(r,y*5+sy,start*5,x*5,dx,dy);
   start=x+1;
  }
 }
 const shift=(point,x,y)=>{point.x+=x*TILE;point.y+=y*TILE;for(const node of [...point.mapAiNodes||[],...point.townRoute||[]]){node.x+=x*TILE;node.y+=y*TILE;}};
 for(const point of new Set([...r.objects,...r.decor,...r.enemies,...r.drops,...r.members.flatMap(k=>[...world[k].exits,world[k].spawn]).filter(Boolean)]))shift(point,dx,dy);
 for(const k of r.members){world[k].regionOffset.x+=dx*TILE;world[k].regionOffset.y+=dy*TILE;}
 for(const o of child.objects)o.zone=id;
 child.sourceDimensions={cols:child.cols,rows:child.rows,navCols:child.navCols,navRows:child.navRows};child.regionOffset={x:off.x*TILE,y:off.y*TILE};
 for(const point of new Set([...child.objects,...child.decor,...child.enemies,...child.drops,...child.exits,child.spawn].filter(Boolean)))shift(point,off.x,off.y);
 const identity=t=>t.x+','+t.y+((parent.act===5||parent.act===4)?','+t.layer+','+t.orientation+','+t.src:'');
 const oldTiles=r.nativeTiles.map(t=>({...t,x:t.x+dx,y:t.y+dy})),occupied=new Set(oldTiles.map(identity)),tiles=[...oldTiles,...child.nativeTiles.map(t=>({...t,x:t.x+off.x,y:t.y+off.y,zone:id})).filter(t=>!occupied.has(identity(t)))];
 if(parent.act===4)tiles.sort((a,b)=>Number(b.orientation>=16&&b.orientation<=19)-Number(a.orientation>=16&&a.orientation<=19));
 const explored=new Set();for(const n of r.explored)explored.add((Math.floor(n/oldCols)+dy)*cols+n%oldCols+dx);for(const n of child.explored)explored.add((Math.floor(n/child.cols)+off.y)*cols+n%child.cols+off.x);
 const grid=Array(cols*rows).fill(1);for(let y=0;y<navRows;y++)for(let x=0;x<navCols;x++)if(!navGrid[y*navCols+x])grid[Math.floor(y/5)*cols+Math.floor(x/5)]=0;
 if(r.townBounds){r.townBounds.x+=dx*TILE;r.townBounds.y+=dy*TILE;}if(r.seamY!==undefined)r.seamY+=dy*TILE;if(r.coldSeamY!==undefined)r.coldSeamY+=dy*TILE;
 Object.assign(r,{cols,rows,navCols,navRows,navGrid,nativeCollisionFlags:flags,zoneGrid:zones,grid,nativeTiles:tiles,mask:new Set(tiles.map(t=>t.y*cols+t.x)),objects:[...r.objects,...child.objects],decor:[...r.decor,...child.decor],enemies:[...r.enemies,...child.enemies],drops:[...r.drops,...child.drops],explored});r.zoneIds.push(id);r.members.push(id);bindAct1SeamArea(child,r);
 const anchor={x:parent.regionOffset.x+p.x*TILE,y:parent.regionOffset.y+p.y*TILE},vertical=['N','S'].includes(from.side);let crossing=null;
 for(let n=0;n<=20&&!crossing;n++)for(const sign of n?[-1,1]:[0]){const v={x:anchor.x+(vertical?n*sign*r.navCell:0),y:anchor.y+(vertical?0:n*sign*r.navCell)};let valid=true;for(let i=parent.act===4?-1:-5,end=-i;i<=end;i++)if(!actorAreaWalkable(parent,v.x+(vertical?0:i*r.navCell),v.y+(vertical?i*r.navCell:0),hero)){valid=false;break;}if(valid){crossing=v;break;}}
 if(!crossing)throw Error('Blocked shared terrain '+parentId+':'+id);Object.assign(from,crossing);Object.assign(back,crossing);
 const navigationRegions=new Map();for(const k of r.members)world[k].navigationRegions=navigationRegions;
 // Harrogath has its own NPC instances and can be prepared while the player is still in camp.
 if(child.act!==5)for(const npc of NPCS){const placed=r.objects.find(o=>o.type==='npc'&&o.id===npc.id);if(placed){npc.x=placed.x;npc.y=placed.y;}}
}

function ensureKurastSurface(id){
 const members=['docks','zone76','zone77','zone78','zone79','zone80','zone81','zone82','zone83'];
 if(!members.includes(id)||!act23Scene(id)?.surfaceExits)return false;
 if(world[id]?.seamRegion)return true;
 const areas=members.map(key=>world[key]??=makeArea(key));
 const left=Math.min(...areas.map(a=>a.scene.worldOrigin.x)),top=Math.min(...areas.map(a=>a.scene.worldOrigin.y));
 const cols=Math.max(...areas.map(a=>a.scene.worldOrigin.x+a.cols))-left,rows=Math.max(...areas.map(a=>a.scene.worldOrigin.y+a.rows))-top;
 const navCols=cols*5,navRows=rows*5;
 const r={members,zoneIds:['',...members],zoneGrid:new Uint8Array(navCols*navRows),cols,rows,navCols,navRows,navCell:TILE/5,
  nativeCollisionFlags:new Uint16Array(navCols*navRows),navGrid:new Uint8Array(navCols*navRows).fill(1),grid:new Uint8Array(cols*rows).fill(1),
  mask:new Set(),nativeTiles:[],objects:[],decor:[],enemies:[],drops:[],explored:new Set()};
 for(const [index,a] of areas.entries()){
  const dx=a.scene.worldOrigin.x-left,dy=a.scene.worldOrigin.y-top;
  a.regionOffset={x:dx*TILE,y:dy*TILE};
  a.sourceDimensions={cols:a.cols,rows:a.rows,navCols:a.navCols,navRows:a.navRows};
  for(let y=0;y<a.navRows;y++){
   const from=y*a.navCols,to=(dy*5+y)*navCols+dx*5;
   r.navGrid.set(a.navGrid.subarray(from,from+a.navCols),to);
   r.nativeCollisionFlags.set(a.nativeCollisionFlags.subarray(from,from+a.navCols),to);
   r.zoneGrid.fill(index+1,to,to+a.navCols);
  }
  for(let y=0;y<a.rows;y++)r.grid.set(a.grid.slice(y*a.cols,(y+1)*a.cols),(dy+y)*cols+dx);
  const mapped=i=>(Math.floor(i/a.cols)+dy)*cols+i%a.cols+dx;
  for(const i of a.mask)r.mask.add(mapped(i));
  for(const i of a.explored)r.explored.add(mapped(i));
  for(const t of a.nativeTiles){t.x+=dx;t.y+=dy;t.zone=a.id;r.nativeTiles.push(t);}
  for(const key of ['objects','decor','enemies','drops'])for(const o of a[key]){o.zone=a.id;r[key].push(o);}
  const shift=p=>{p.x+=a.regionOffset.x;p.y+=a.regionOffset.y;};
  for(const p of new Set([...a.objects,...a.decor,...a.enemies,...a.drops,...a.exits,a.spawn].filter(Boolean))){
   shift(p);for(const n of [...p.townRoute||[],...p.mapAiNodes||[]])shift(n);
   if(p.warpAnchor)shift(p.warpAnchor);
  }
  if(a.id==='docks')r.townBounds={...a.regionOffset,width:a.cols*TILE,height:a.rows*TILE};
 }
 for(const a of areas)bindAct1SeamArea(a,r);
 return true;
}
