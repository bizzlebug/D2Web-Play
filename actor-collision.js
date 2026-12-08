// Native size2 footprint is a cross; size3 is a complete 3x3 square.
function nativeActorSize(who){if(who?.nativeCollisionSize)return who.nativeCollisionSize;if(!who)return 1;if(who===hero||who===partner||who===merc||who.type==='npc'||isOriginalShadow(who))return 2;const id=who.originalSummon?originalNativeSkillRecord(who.skill)?.summon:who.name?d2MonsterXPProfile(who)?.baseId:null;return ORIGINAL_ACTOR_COLLISION_SIZES[id]||2;}
function actorFootprintCells(size){return size>=3?[[0,0],[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]]:size===2?[[0,0],[-1,0],[1,0],[0,-1],[0,1]]:[[0,0]];}
function actorAreaWalkable(a,x,y,who){if(!a.navGrid)return areaWalkable(a,x,y);const cx=Math.floor(x/a.navCell),cy=Math.floor(y/a.navCell),player=who===hero||who===partner;for(const [dx,dy]of actorFootprintCells(nativeActorSize(who))){const xx=cx+dx,yy=cy+dy;if(xx<0||yy<0||xx>=a.navCols||yy>=a.navRows)return false;const k=yy*a.navCols+xx;if(a.navGrid[k]||player&&(a.nativeCollisionFlags?.[k]&8))return false;}return true;}
function actorTerrainPassable(who,x,y){if(!actorAreaWalkable(area,x,y,who))return false;const cell=area.navCell||TILE/5;for(const [dx,dy]of actorFootprintCells(nativeActorSize(who)))if(!passable(x+dx*cell,y+dy*cell))return false;return true;}

// Navigation regions use complete actor footprints, not isolated free centre cells.
// Keep terrain flags intact: this selects reachable placement, never cuts through walls.
function nativeNavigationRegion(a,who){
 if(!a.navGrid)return null;
 const size=nativeActorSize(who),player=who===hero||who===partner,key=size+':'+player;
 a.navigationRegions??=new Map();if(a.navigationRegions.has(key))return a.navigationRegions.get(key);
 const result=computeNavigationRegion(a.navCols,a.navRows,a.navGrid,a.nativeCollisionFlags,size,player);
 a.navigationRegions.set(key,result);return result;
}
function computeNavigationRegion(nx,ny,nav,flags,size,player){
 const available=new Uint8Array(nav.length);
 for(let i=0;i<nav.length;i++)available[i]=!nav[i]&&!(player&&(flags?.[i]&8))?1:0;
 const walk=new Uint8Array(nav.length);
 if(size===2||size>=3){
  for(let y=1;y<ny-1;y++)for(let x=1;x<nx-1;x++){
   const k=y*nx+x;
   if(!available[k]||!available[k-1]||!available[k+1]||!available[k-nx]||!available[k+nx])continue;
   if(size>=3&&(!available[k-nx-1]||!available[k-nx+1]||!available[k+nx-1]||!available[k+nx+1]))continue;
   walk[k]=1;
  }
 }else walk.set(available);
 let largest=[];
 const queue=new Int32Array(nav.length);
 for(let start=0;start<walk.length;start++){
  if(!walk[start])continue;
  let length=1;queue[0]=start;walk[start]=0;
  // Match the native traversal order used to break equal-distance placement ties.
  for(let head=0;head<length;head++){
   const i=queue[head],x=i%nx;
   if(x+1<nx&&walk[i+1]){walk[i+1]=0;queue[length++]=i+1;}
   if(x&&walk[i-1]){walk[i-1]=0;queue[length++]=i-1;}
   if(i+nx<nav.length&&walk[i+nx]){walk[i+nx]=0;queue[length++]=i+nx;}
   if(i>=nx&&walk[i-nx]){walk[i-nx]=0;queue[length++]=i-nx;}
  }
  if(length>largest.length)largest=queue.slice(0,length);
 }
 const membership=new Uint8Array(walk.length);for(const i of largest)membership[i]=1;return {membership,floor:largest};
}
function repairNativeEnemySpawns(a){
 for(const step of repairEnemySpawnsInBatches(a)){}
}
function* repairEnemySpawnsInBatches(a){
 let start=0;
 if(!a.navGrid||!a.enemies.length)return;
 for(const enemy of a.enemies){
  if(typeof performance!=='undefined'&&performance.now()-start>4){yield;start=performance.now();}
  if(enemy.hp<=0)continue;const region=nativeNavigationRegion(a,enemy),player=nativeNavigationRegion(a,hero),cell=a.navCell,nx=a.navCols,index=Math.floor(enemy.y/cell)*nx+Math.floor(enemy.x/cell);
  if(actorAreaWalkable(a,enemy.x,enemy.y,enemy)&&region.membership[index]&&player.membership[index]&&!(a.seamRegion&&seamTownContains(a.seamRegion,enemy)))continue;
  const best=nearestNativeCell(enemy,cell,nx,a.navRows,a.navGrid,(x,y)=>{
   const k=Math.floor(y/cell)*nx+Math.floor(x/cell);
   return player.membership[k]&&region.membership[k]&&!(a.seamRegion&&seamTownContains(a.seamRegion,{x,y}));
  });
  if(best){Object.assign(enemy,best);enemy.enemyPath=[];enemy.enemyMove=null;enemy.enemyRepath=0;}
 }
}

function applyAct2ObjectCollision(objects,definitions,cols,rows,nav,flags){
 for(const obj of objects){
  if(obj.type!==2)continue;
  const shape=definitions[obj.resolvedId];
  if(!shape?.solid)continue;
  const left=obj.x-Math.floor(shape.sizeX/2),top=obj.y-Math.floor(shape.sizeY/2);
  for(let y=Math.max(0,top);y<Math.min(rows,top+shape.sizeY);y++){
   for(let x=Math.max(0,left);x<Math.min(cols,left+shape.sizeX);x++){
    nav[y*cols+x]=1;flags[y*cols+x]|=1;
   }
  }
 }
}
