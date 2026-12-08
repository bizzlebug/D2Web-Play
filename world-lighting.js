// World-space light sources and independent automap discovery.
// Original table values; Canvas falloff/visibility approximates native palette lighting.
let originalLightingCanvas=null;
let originalLightingWallSurfaces=[];
let originalLightingSurfaceCanvas=null;
const originalLightingSilhouettes=new WeakMap();
const originalLightingSceneSources=new WeakMap(),originalLightingRayCaches=new WeakMap();
function originalPlayerLightRadius(player=hero){
 return Math.max(1,Math.min(18,13+(Number(player?.gearBonuses?.light)||0)));
}
function originalAreaLighting(a=area){
 const row=ORIGINAL_LIGHTING_DATA.levels[originalAreaLevelID(a.id)];
 const inside=row?row.inside:['cave','crypt'].includes(a.type);
 // Outdoor light is ambient daylight, not a dark screen-edge vignette.
 // The native day/night clock and PL2 conversion are not reproduced here.
 let ambient=inside ? .08+Math.min(255,row?.intensity||0)/255*.7 : a.type==='town' ? .94 : .82;
 if(a.act===2&&a.type==='desert'&&hero?.actQuests?.[2]?.[2]===1)ambient=.14;
 if(a.id==='den'&&typeof denDispelled==='function'&&denDispelled())ambient=.7;
 return {inside,ambient:Math.min(.96,ambient),rgb:row?.rgb||[255,255,255]};
}
function restoreOriginalMapExploration(a,saved=hero.explored){
 for(const id of a.seamRegion?.members||[a.id])for(const n of saved?.[id]||[])
  if(Number.isInteger(n)&&n>=0&&n<a.cols*a.rows)a.explored.add(n);
}
function originalLightBlocked(a,x,y,doors=[]){
 for(const o of doors)if(Math.abs(x-o.x)<(o.sizeX||1)*TILE/10&&Math.abs(y-o.y)<(o.sizeY||1)*TILE/10)return !o.open;
 if(!a.nativeCollisionFlags)return false;
 const cell=a.navCell||TILE/5,cx=Math.floor(x/cell),cy=Math.floor(y/cell);
 return cx<0||cy<0||cx>=a.navCols||cy>=a.navRows||!!(a.nativeCollisionFlags[cy*a.navCols+cx]&2);
}
function originalLightPolygon(a,source,doors=[]){
 const cell=a.navCell||TILE/5,radius=source.radius*TILE/5,key=[Math.round(source.x/cell*4),Math.round(source.y/cell*4),source.radius,doors.map(d=>d.x+':'+d.y+':'+Number(d.open)).join(',')].join('|');
 let cache=originalLightingRayCaches.get(a.nativeCollisionFlags||a);if(!cache){cache=new Map();originalLightingRayCaches.set(a.nativeCollisionFlags||a,cache);}
 if(cache.has(key))return cache.get(key);
 const vertices=[];
 for(let n=0;n<128;n++){
  const angle=n*Math.PI/64,dx=Math.cos(angle),dy=Math.sin(angle);let distance=radius;
  for(let d=cell*.75;d<radius;d+=cell*.5)if(originalLightBlocked(a,source.x+dx*d,source.y+dy*d,doors)){distance=Math.min(radius,d+cell*.65);break;}
  vertices.push({x:source.x+dx*distance,y:source.y+dy*distance});
 }
 if(cache.size>192)cache.clear();cache.set(key,vertices);return vertices;
}
function originalStaticLightSources(a){
 const owner=a.seamRegion||a;let sources=originalLightingSceneSources.get(owner);if(sources)return sources;
 sources=[];const parts=a.seamRegion?(a.seamRegion.members||['camp','moor']).map(id=>world[id]).filter(Boolean):[a];
 for(const part of parts){const off=part.regionOffset||{x:0,y:0};
  for(const o of part.scene?.objects||[]){
   const data=ORIGINAL_LIGHTING_DATA.objects[o.resolvedId];if(!data)continue;
   const waypoint=/waypoint/i.test(data.name),burning=/torch|fire|brazier|candle/i.test(data.name)||['RB','T2','TA','FB','B3','bo','bm','bq','qd','qe'].includes(data.token);
   const radius=waypoint||burning?Math.max(...data.radii):data.radii[0];if(!radius)continue;
   sources.push({x:o.x*TILE/5+off.x,y:o.y*TILE/5+off.y,radius,rgb:data.rgb,flicker:data.flicker,waypoint,zone:part.id});
  }
 }
 originalLightingSceneSources.set(owner,sources);return sources;
}
function originalWorldLightSources(a=area,player=hero){
 const sources=[{x:player.x,y:player.y,radius:originalPlayerLightRadius(player),rgb:[255,255,255],player:true}];
 for(const s of originalStaticLightSources(a))if(!s.waypoint||player.waypoints.includes(s.zone))sources.push(s);
 const orbLights=new Map();
 const dynamic=[...(typeof originalSpellEntities==='undefined'?[]:originalSpellEntities),...(typeof bolts==='undefined'?[]:bolts)];
 for(const e of dynamic){
  const skill=D2_SKILL_BEHAVIOR_DATA[e.name||e.skillName];
  const name=e.nativeMissile||e.missile||e.burn||e.linkedMissile||skill?.cltmissile||skill?.srvmissile;
  const data=ORIGINAL_LIGHTING_DATA.missiles[name];if(!data||!Number.isFinite(e.x)||!Number.isFinite(e.y))continue;
  const source={projectile:true,x:e.x,y:e.y,radius:data.radius,rgb:data.rgb,flicker:data.flicker};
  if(name==='frozenorb'||name==='frozenorbbolt'||name==='frozenorbnova'){
   source.orbLight=true;
   // Shards born on the same subtile share its light, including the final radial burst.
   const cell=a.navCell||TILE/5,key=Math.floor(e.x/cell)+','+Math.floor(e.y/cell);
   if(!orbLights.has(key)||orbLights.get(key).radius<data.radius)orbLights.set(key,source);
  }else sources.push(source);
 }
 sources.push(...orbLights.values());
 return sources.filter(s=>{const p=project(s.x,s.y),r=s.radius*TILE/5*Math.SQRT2;return p.x+r>0&&p.x-r<worldViewport.width&&p.y+r/2>0&&p.y-r/2<worldViewport.height;}).sort((a,b)=>Number(!!b.player)-Number(!!a.player)||dist(a,player)-dist(b,player)).slice(0,32);
}
function originalLightClip(c,a,source,doors){
 const vertices=originalLightPolygon(a,source,doors);c.beginPath();
 vertices.forEach((v,i)=>{const p=project(v.x,v.y);if(i)c.lineTo(p.x,p.y);else c.moveTo(p.x,p.y);});c.closePath();c.clip();
}

// Tall DT1 artwork is lit at its world footprint, not at its screen-space top.
// A floor-only post mask otherwise cuts illumination off halfway up nearby walls.
function originalSurfaceLightLevel(a,point,sources,doors,ambient){
 let transmission=1-ambient;
 const cell=a.navCell||TILE/5;
 for(const source of sources){
  const radius=source.radius*TILE/5,d=dist(source,point);if(d>=radius)continue;
  let blocked=false;
  for(let n=cell*.75;n<d-cell*1.5;n+=cell*.5)if(originalLightBlocked(a,source.x+(point.x-source.x)*n/d,source.y+(point.y-source.y)*n/d,doors)){blocked=true;break;}
  if(blocked)continue;
  const stops=[[0,.97],[.28,.88],[.65,.42],[1,0]],fraction=d/radius;let strength=0;
  for(let i=1;i<stops.length;i++)if(fraction<=stops[i][0]){const [x0,y0]=stops[i-1],[x1,y1]=stops[i];strength=y0+(y1-y0)*(fraction-x0)/(x1-x0);break;}
  transmission*=1-strength;
 }
 return 1-transmission;
}
function originalWallLightPoint(t,screenX,p){
 const center={x:(t.x+.5)*TILE,y:(t.y+.5)*TILE},offset=screenX-(p.x+(center.x-t.x*TILE)-(center.y-t.y*TILE));
 // Native left/right wall chains share the same world-space line at every join.
 if(t.orientation===1)center.y-=offset;
 else if(t.orientation===2)center.x+=offset;
 return center;
}
// Keep the body's exact coverage at its position in the wall draw order.
let indoorPlayerLayer;
function drawIndoorPlayerBody(context, position, drawBody) {
 if(!indoorPlayerLayer)indoorPlayerLayer=document.createElement('canvas');
 const layer=indoorPlayerLayer, body=layer.getContext('2d');
 const x=Math.floor(position.x)-256, y=Math.floor(position.y)-256;
 const size=Math.round(512*worldViewport.scale);
 if(layer.width!==size||layer.height!==size)layer.width=layer.height=size;
 body.clearRect(0,0,size,size);
 body.save();
 body.scale(size/512,size/512);body.translate(-x,-y);
 body.imageSmoothingEnabled=false;
 drawBody(body);
 body.restore();
 context.drawImage(layer,x,y,512,512);
 originalLightingWallSurfaces.push({playerLayer:layer,x,y});
}
function originalWallLightingMask(q,a,sources,doors,ambient){
 for(const surface of originalLightingWallSurfaces){
  if(surface.playerLayer){
   q.save();
   q.globalCompositeOperation='destination-out';
   q.globalAlpha=originalSurfaceLightLevel(a,hero,sources,doors,ambient);
   q.drawImage(surface.playerLayer,surface.x,surface.y,512,512);
   q.restore();
   continue;
  }
  const {image,t,p,alpha}=surface,rect=nativeTileScreenRect(t,p);
  let silhouette=originalLightingSilhouettes.get(image);
  if(!silhouette){silhouette=document.createElement('canvas');silhouette.width=image.naturalWidth;silhouette.height=image.naturalHeight;const c=silhouette.getContext('2d');c.drawImage(image,0,0);c.globalCompositeOperation='source-in';c.fillStyle='#000';c.fillRect(0,0,silhouette.width,silhouette.height);originalLightingSilhouettes.set(image,silhouette);}
  // Match the sprite rasterizer on both passes so edge coverage cancels exactly.
  q.save();q.imageSmoothingEnabled=false;q.globalAlpha=alpha;q.globalCompositeOperation='destination-out';q.drawImage(image,rect.x,rect.y,rect.width,rect.height);
  // Add the replacement alpha to the uncovered mask. Source-over would
  // darken fractional edge coverage twice, producing bright tile outlines.
  q.globalCompositeOperation='lighter';q.globalAlpha=alpha;
  if([1,2].includes(t.orientation)&&rect.width>0&&rect.height>0){
   const levels=[];
   for(let i=0;i<=4;i++){
    const point=originalWallLightPoint(t,rect.x+i*rect.width/4,p);
    levels.push(originalSurfaceLightLevel(a,point,sources,doors,ambient));
   }
   if(levels.every(v=>v===levels[0])){
    q.globalAlpha=alpha*(1-levels[0]);
    q.drawImage(silhouette,rect.x,rect.y,rect.width,rect.height);
   }else{
    if(!originalLightingSurfaceCanvas)originalLightingSurfaceCanvas=document.createElement('canvas');
    const shade=originalLightingSurfaceCanvas;
    if(shade.width!==rect.width)shade.width=rect.width;
    if(shade.height!==rect.height)shade.height=rect.height;
    const c=shade.getContext('2d');
    c.globalCompositeOperation='copy';c.imageSmoothingEnabled=false;
    c.drawImage(silhouette,0,0,rect.width,rect.height);
    c.globalCompositeOperation='source-in';
    const gradient=c.createLinearGradient(0,0,rect.width,0);
    levels.forEach((value,i)=>gradient.addColorStop(i/4,'rgba(0,0,0,'+(1-value)+')'));
    c.fillStyle=gradient;c.fillRect(0,0,rect.width,rect.height);q.drawImage(shade,rect.x,rect.y);
   }
  }else{
   const center={x:(t.x+.5)*TILE,y:(t.y+.5)*TILE};
   q.globalAlpha=alpha*(1-originalSurfaceLightLevel(a,center,sources,doors,ambient));
   q.drawImage(silhouette,rect.x,rect.y,rect.width,rect.height);
  }
  q.restore();
 }
}

function drawOriginalWorldLighting(c,a=area,player=hero){
 if(!player||typeof document==='undefined')return;
 if(!originalLightingCanvas)originalLightingCanvas=document.createElement('canvas');
 const mask=originalLightingCanvas;if(mask.width!==worldViewport.width||mask.height!==worldViewport.height){mask.width=worldViewport.width;mask.height=worldViewport.height;}
 const q=mask.getContext('2d'),environment=originalAreaLighting(a),sources=originalWorldLightSources(a,player),doors=a.objects.filter(o=>o.type==='door');
 q.clearRect(0,0,mask.width,mask.height);q.globalCompositeOperation='source-over';q.fillStyle='rgba(0,0,0,'+(1-environment.ambient)+')';q.fillRect(0,0,mask.width,mask.height);
 for(const source of sources){
  const p=project(source.x,source.y),flicker=source.flicker?1+.025*Math.sin(clock*11+source.x):1,radius=source.radius*TILE/5*Math.SQRT2*flicker;
  q.save();if(environment.inside)originalLightClip(q,a,source,doors);
  q.globalCompositeOperation='destination-out';q.translate(p.x,p.y);q.scale(1,.5);
  const gradient=q.createRadialGradient(0,0,0,0,0,radius);gradient.addColorStop(0,'rgba(0,0,0,.97)');gradient.addColorStop(.28,'rgba(0,0,0,.88)');gradient.addColorStop(.65,'rgba(0,0,0,.42)');gradient.addColorStop(1,'rgba(0,0,0,0)');
  q.fillStyle=gradient;q.fillRect(-radius,-radius,2*radius,2*radius);q.restore();
  if(!source.player&&source.rgb.some(v=>v!==255)){
   c.save();if(environment.inside)originalLightClip(c,a,source,doors);c.globalCompositeOperation='screen';c.translate(p.x,p.y);c.scale(1,.5);
   const color=c.createRadialGradient(0,0,0,0,0,radius);color.addColorStop(0,'rgba('+source.rgb.join(',')+',.14)');color.addColorStop(1,'rgba('+source.rgb.join(',')+',0)');c.fillStyle=color;c.fillRect(-radius,-radius,2*radius,2*radius);c.restore();
  }
 }
 if(environment.inside)originalWallLightingMask(q,a,sources,doors,environment.ambient);
 c.save();c.globalCompositeOperation='source-over';c.drawImage(mask,0,0);c.restore();
}
