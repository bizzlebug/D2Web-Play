// Original Automap.txt matching and MAXIMAP/MAXIMAPS artwork.
const originalAutomapImages=new Map(),originalAutomapGeometry=new WeakMap();
let originalAutomapSmall=false,originalAutomapRight=true;
try{const settings=JSON.parse(localStorage.getItem('d2-automap-options-v1')||'{}');originalAutomapSmall=settings.size==='mini';originalAutomapRight=settings.side!=='left';}catch{}
function saveOriginalAutomapOptions(){try{localStorage.setItem('d2-automap-options-v1',JSON.stringify({size:originalAutomapSmall?'mini':'full',side:originalAutomapRight?'right':'left'}));}catch{}}
const d2rMapRules=new Map();
for(const [type,orientation,style,start,end,cells] of D2R_MAP_RULES){
 const key=type+'|'+orientation;
 if(!d2rMapRules.has(key))d2rMapRules.set(key,[]);
 d2rMapRules.get(key).push({style,start,end,cells});
}
function originalAutomapLevelType(id){return D2R_MAP_TYPES[id]||ORIGINAL_AUTOMAP_DATA.levels[id]?.type||null;}
function originalAutomapRule(type,t){
 const orientation=t.orientation??(t.layer?.startsWith('floor')?0:-1);
 const style=t.main??((t.raw>>>20)&63),seq=t.sub??((t.raw>>>8)&255);
 return d2rMapRules.get(type+'|'+orientation)?.find(r=>(r.style===-1||r.style===style)&&(r.start===-1||seq>=r.start&&(r.end===-1||seq<=r.end)))||null;
}
// Plain desert floor has no Automap.txt symbol. Outline the playable perimeter
// of such presets, revealing each edge with the tile on its walkable side.
const desertMapEdges=new WeakMap();
function desertAutomapEdges(a){
 if(originalAutomapLevelType(a.id)!=='2 Desert'||originalAutomapCells(a).length)return [];
 if(desertMapEdges.has(a.grid))return desertMapEdges.get(a.grid);
 const edges=[];
 for(let y=0;y<a.rows;y++)for(let x=0;x<a.cols;x++){
  const index=y*a.cols+x;if(a.grid[index])continue;
  if(x===0||a.grid[index-1])edges.push([index,x,y,x,y+1]);
  if(y===0||a.grid[index-a.cols])edges.push([index,x,y,x+1,y]);
  if(x===a.cols-1||a.grid[index+1])edges.push([index,x+1,y,x+1,y+1]);
  if(y===a.rows-1||a.grid[index+a.cols])edges.push([index,x,y+1,x+1,y+1]);
 }
 desertMapEdges.set(a.grid,edges);return edges;
}
// The town preset supplies only a pair of decorative Automap.txt cells.
const lutAutomapOutlines=new WeakMap();
function lutAutomapOutline(a){
 const grid=a.navGrid,cols=a.navCols,rows=a.navRows,size=a.navCell;
 if(lutAutomapOutlines.has(grid))return lutAutomapOutlines.get(grid);
 const lines=[];
 const open=(x,y)=>x>=0&&y>=0&&x<cols&&y<rows&&!grid[y*cols+x];
 // Merge contiguous boundary edges so long streets take one stroke segment.
 for(let y=0;y<=rows;y++)for(let x=0;x<cols;){
  if(open(x,y)===open(x,y-1)){x++;continue;}
  const start=x++;
  while(x<cols&&open(x,y)!==open(x,y-1))x++;
  lines.push([start*size,y*size,x*size,y*size]);
 }
 for(let x=0;x<=cols;x++)for(let y=0;y<rows;){
  if(open(x,y)===open(x-1,y)){y++;continue;}
  const start=y++;
  while(y<rows&&open(x,y)!==open(x-1,y))y++;
  lines.push([x*size,start*size,x*size,y*size]);
 }
 lutAutomapOutlines.set(grid,lines);return lines;
}
function originalAutomapCells(a){let cached=originalAutomapGeometry.get(a.nativeTiles);if(cached)return cached;const cells=[];let seed=0,carry=666;for(const t of a.nativeTiles||[]){if(t.layer==='shadow')continue;const rule=originalAutomapRule(originalAutomapLevelType(t.zone||a.id),t);if(!rule?.cells.length)continue;const value=BigInt(seed)*0x6AC690C5n+BigInt(carry);seed=Number(value&0xffffffffn);carry=Number(value>>32n);cells.push({tile:t,frame:rule.cells[seed%rule.cells.length]});}originalAutomapGeometry.set(a.nativeTiles,cells);return cells;}
// A revealed outdoor tile can contain decorative road art beyond a wall or river.
const automapPathRegions=new WeakMap();
function automapPathRegion(a,player){
 if(!a.navGrid)return null;
 const nx=a.navCols,ny=a.navRows,size=a.navCell;
 const sx=Math.floor(player.x/size),sy=Math.floor(player.y/size),start=sy*nx+sx;
 const cached=automapPathRegions.get(a.navGrid);
 if(cached?.[start])return cached;
 const main=nativeNavigationRegion(a,player)?.membership;
 if(main?.[start]){automapPathRegions.set(a.navGrid,main);return main;}
 // A warp can place the player on a smaller disconnected island.
 if(!actorAreaWalkable(a,player.x,player.y,player))return cached||main;
 const seen=new Uint8Array(nx*ny),queue=[start];seen[start]=1;
 for(let i=0;i<queue.length;i++){
  const n=queue[i],x=n%nx,y=Math.floor(n/nx);
  for(const [xx,yy] of [[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){
   const j=yy*nx+xx;
   if(xx<0||yy<0||xx>=nx||yy>=ny||seen[j]||!actorAreaWalkable(a,(xx+.5)*size,(yy+.5)*size,player))continue;
   seen[j]=1;queue.push(j);
  }
 }
 automapPathRegions.set(a.navGrid,seen);return seen;
}
function automapPathVisible(a,cell,region){
 if(!region||cell.frame>8||originalAutomapLevelType(cell.tile.zone||a.id)!=='1 Wilderness')return true;
 const t=cell.tile;
 if((t.orientation??0)!==0)return true;
 const x=Math.floor((t.x+.5)*TILE/a.navCell),y=Math.floor((t.y+.5)*TILE/a.navCell);
 return !!region[y*a.navCols+x];
}
function originalAutomapPoint(x,y,origin,step){return{x:origin.x+(x-y)/TILE*step,y:origin.y+(x+y)/TILE*step/2};}
function originalAutomapDiscovered(a,p){return a.seamRegion&&seamTownContains(a.seamRegion,p)||!a.seamRegion&&a.type==='town'||a.explored.has(Math.floor(p.y/TILE)*a.cols+Math.floor(p.x/TILE));}
function originalAutomapImage(src){let im=originalAutomapImages.get(src);if(!im&&typeof Image!=='undefined'){im=new Image();im.src=src;originalAutomapImages.set(src,im);}return im;}
function originalAutomapFrame(c,index,p,small,scale){
 const f=ORIGINAL_AUTOMAP_DATA.atlases[small?'small':'full'].frames[index];
 if(!f)return;
 const x=Math.round(p.x+f.offsetX*scale),y=Math.round(p.y+(f.offsetY-f.height)*scale);
 const w=f.width*scale,h=f.height*scale;
 if(x+w<0||y+h<0||x>worldViewport.width||y>worldViewport.height)return;
 const page=Math.floor(index/100),cell=index%100;
 const image=originalAutomapImage('assets/ui/d2r-map/'+String(page).padStart(2,'0')+'.webp');
 if(image?.complete&&image.naturalWidth)c.drawImage(image,(cell%10)*64,Math.floor(cell/10)*128,64,128,x,y,w,h);
}
function originalAutomapCross(c,p,color,size=3){c.strokeStyle=color;c.lineWidth=1;c.beginPath();c.moveTo(Math.round(p.x)-size,Math.round(p.y));c.lineTo(Math.round(p.x)+size,Math.round(p.y));c.moveTo(Math.round(p.x),Math.round(p.y)-size);c.lineTo(Math.round(p.x),Math.round(p.y)+size);c.stroke();}
function originalAutomapText(c,text,x,y,color='#e3e3e3'){
 const scale=.875,f=ORIGINAL_FONT_META.formal11,im=originalAutomapImage(f.src);
 const chars=[...String(text)].map(v=>v.charCodeAt(0)<256?v.charCodeAt(0):63),width=chars.reduce((n,v)=>n+f.advance[v],0)*scale;
 // Slightly reduce the small native font with nearest-neighbor sampling and snapped positions.
 const left=Math.round(Math.max(3,Math.min(worldViewport.width-width-f.cellWidth*scale-3,x-width/2))),top=Math.round(y-f.cellHeight*scale);
 c.save();c.globalAlpha=1;c.imageSmoothingEnabled=false;
 if(!im?.complete||!im.naturalWidth){c.font='bold 10px Georgia';c.textAlign='left';c.fillStyle=color;c.fillText(text,left,Math.round(y));c.restore();return;}
 let pen=left;for(const n of chars){c.drawImage(im,n%16*f.cellWidth,Math.floor(n/16)*f.cellHeight,f.cellWidth,f.cellHeight,Math.round(pen),top,f.cellWidth*scale,f.cellHeight*scale);pen+=f.advance[n]*scale;}c.restore();
}
function originalAutomapObjectFrame(a,o){
 const frame=({waypoint:307,inifuss:313,malus:316,tome:427,stone:314})[o.type];
 if(frame===307&&originalAutomapCells(a).some(cell=>cell.frame===307&&nativeTileRevealed(a,cell.tile)&&Math.abs(cell.tile.x*TILE-o.x)<TILE*1.5&&Math.abs(cell.tile.y*TILE-o.y)<TILE*1.5))return null;
 return frame;
}
function drawLutTownMap(c,origin,step,a=area){
 const image=originalAutomapImage('assets/ui/lut-west-automap.webp');
 if(!image?.complete||!image.naturalWidth)return false;
 // West-town artwork is a 5 by 4 sheet. Register its painted stash to the DS1 bank.
 const scale=step/8;
 if(a.regionOffset)origin=originalAutomapPoint(a.regionOffset.x,a.regionOffset.y,origin,step);
 c.save();c.globalAlpha=.85;
 c.drawImage(image,origin.x-466*scale,origin.y+21*scale,800*scale,400*scale);
 c.restore();return true;
}
function drawTownMapMarker(c,p,color,small){
 const r=small?3:5;
 c.beginPath();
 for(const [i,[x,y]] of [[-2,-1],[-1,-2],[0,-1],[1,-2],[2,-1],[1,0],[2,1],[1,2],[0,1],[-1,2],[-2,1],[-1,0]].entries()){
  const xx=p.x+x*r,yy=p.y+y*r*.5;
  if(i)c.lineTo(xx,yy);else c.moveTo(xx,yy);
 }
 c.closePath();c.strokeStyle=color;c.lineWidth=small?1:1.5;c.stroke();
}
function drawOriginalAutomap(c,a,player){
 if(!a?.nativeTiles)return;
 const small=originalAutomapSmall,scale=TILE/80,step=(small?4:8)*scale;
 const {width,height}=worldViewport;
 const miniWidth=Math.round(width/3),miniHeight=Math.round(height/3);
 const left=originalAutomapRight?width-miniWidth:0,top=Math.round(height*(originalAutomapRight?78:96)/2160);
 const center=small?{x:left+miniWidth/2,y:top+miniHeight/2}:{x:width/2,y:height/2-12};
 const hp=originalAutomapPoint(player.x,player.y,{x:0,y:0},step),origin={x:center.x-hp.x,y:center.y-hp.y};
 c.save();c.imageSmoothingEnabled=false;
 if(small){c.beginPath();c.rect(left,top,miniWidth,miniHeight);c.clip();}
 const town=a.id==='zone103'?a:a.seamRegion?.members?.includes('zone103')?world.zone103:null;
 const fortress=town?originalAutomapImage('assets/ui/d2r-map/fortress.webp'):null;
 const paintedFortress=fortress?.complete&&fortress.naturalWidth;
 if(paintedFortress){
  const unit=step/8,anchor=originalAutomapPoint(town.regionOffset?.x||0,town.regionOffset?.y||0,origin,step);
  c.globalAlpha=.85;c.drawImage(fortress,anchor.x-86*unit,anchor.y-26*unit,272*unit,180*unit);
 }
 const paths=a.seamRegion||originalAutomapLevelType(a.id)==='1 Wilderness'?automapPathRegion(a,player):null;
 c.globalAlpha=.75;for(const cell of originalAutomapCells(a)){if(paintedFortress&&(cell.tile.zone||a.id)==='zone103')continue;if(!nativeTileRevealed(a,cell.tile)||!automapPathVisible(a,cell,paths))continue;const p=originalAutomapPoint(cell.tile.x*TILE,cell.tile.y*TILE,origin,step);if(cell.tile.orientation>=16&&cell.tile.orientation<=19)p.y+=(small?12:24)*scale;originalAutomapFrame(c,cell.frame,p,small,scale);}
 if(a.id==='lut'&&a.navGrid&&!drawLutTownMap(c,origin,step,a)){
  c.beginPath();c.strokeStyle='#bba785';c.lineWidth=1;
  for(const [x,y,xx,yy] of lutAutomapOutline(a)){
   const start=originalAutomapPoint(x,y,origin,step),end=originalAutomapPoint(xx,yy,origin,step);
   c.moveTo(start.x,start.y);c.lineTo(end.x,end.y);
  }
  c.stroke();
 }
 const edges=desertAutomapEdges(a);
 if(edges.length){
  c.beginPath();c.strokeStyle='#9b8869';c.lineWidth=1;
  for(const [index,x,y,xx,yy] of edges){
   if(!a.explored.has(index))continue;
   const start=originalAutomapPoint(x*TILE,y*TILE,origin,step),end=originalAutomapPoint(xx*TILE,yy*TILE,origin,step);
   c.moveTo(start.x,start.y);c.lineTo(end.x,end.y);
  }
  c.stroke();
 }
 c.globalAlpha=1;for(const o of [...a.objects,...a.exits]){if(!originalAutomapDiscovered(a,o))continue;const p=originalAutomapPoint(o.x,o.y,origin,step),frame=originalAutomapObjectFrame(a,o);if(frame!=null)originalAutomapFrame(c,frame,p,small,scale);if(o.type==='npc'){const screenPoint=project(o.x,o.y);if(a.id!=='lut'&&(screenPoint.x<0||screenPoint.y<0||screenPoint.x>=worldViewport.width||screenPoint.y>=worldViewport.height))continue;{if(p.x<0||p.y<0||p.x>worldViewport.width||p.y>worldViewport.height)continue;drawTownMapMarker(c,p,'white',small);c.save();c.font=small?'10px Georgia':'13px Georgia';c.textAlign='center';c.fillStyle='#edcf88';c.shadowColor='#16110b';c.shadowBlur=2;c.fillText(o.name,p.x,p.y-7);c.restore();continue;}}else if(o.type==='stash'){originalAutomapText(c,'Stash',p.x,p.y-6);}else if(o.type==='exit'&&a.id==='lut'&&o.to==='rocky'){originalAutomapCross(c,p,'#e3c786',3);originalAutomapText(c,o.name,p.x,p.y-5,'#e3c786');}else if(o.type==='exit'&&!small){originalAutomapText(c,o.name,p.x,p.y-5,'#e3c786');}}
 for(const ally of [partner,merc,...summons].filter(o=>o&&o.hp>0&&!o.trap&&!o.untargetable))if(originalAutomapDiscovered(a,ally))drawTownMapMarker(c,originalAutomapPoint(ally.x,ally.y,origin,step),'#548e96',small);
 drawTownMapMarker(c,center,'#398bff',small);if(!small){originalAutomapText(c,'D2Web v'+D2WEB_VERSION,worldViewport.width-75,16,'#c4b172');originalAutomapText(c,'Expansion',worldViewport.width-75,30,'#c4b172');}c.restore();
}
function originalAutomapOptions(){const mark='<span class="menu-pentagram" aria-hidden="true"></span>',entries=[['automap-size','SIZE: '+(originalAutomapSmall?'MINI MAP':'FULL SCREEN')],['automap-side','MINI MAP: '+(originalAutomapRight?'RIGHT':'LEFT')],['automap-back','RETURN']];panel('Automap Options',`<nav class="escape-actions" aria-label="Automap Options">${entries.map(([id,label])=>`<button class="escape-option" id="${id}">${mark}<span class="escape-label">${originalBitmapText(label,30)}</span>${mark}</button>`).join('')}</nav>`,'classic-escape');panelKind='options';$('#automap-size').onclick=()=>{originalAutomapSmall=!originalAutomapSmall;saveOriginalAutomapOptions();originalAutomapOptions()};$('#automap-side').onclick=()=>{originalAutomapRight=!originalAutomapRight;saveOriginalAutomapOptions();originalAutomapOptions()};$('#automap-back').onclick=()=>originalPauseMenu(true);}
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='v'&&!e.repeat&&screen==='game'&&!gameplayBlocked()&&!['INPUT','TEXTAREA'].includes(e.target.tagName)){originalAutomapRight=!originalAutomapRight;saveOriginalAutomapOptions();}});
