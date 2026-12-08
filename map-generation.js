/* Seeded room graphs, outdoor borders/substitutions, and fixed quest presets.
   This reproduces DRLG's organization, not its proprietary DS1/DT1 tile renderer. */
function generateLayout(a){
 if(a.id==='camp')return;
 let state=(hash(a.id)^Number(hero.seed||1))>>>0;const random=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296},integer=(lo,hi)=>lo+Math.floor(random()*(hi-lo+1));
 const indoor=['cave','crypt'].includes(a.type),cave=a.type==='cave';a.grid.fill(1);a.roads=new Set();a.rooms=[];
 const cell=(x,y)=>y*COLS+x,open=(x,y)=>{if(x>1&&y>1&&x<COLS-2&&y<ROWS-2)a.grid[cell(x,y)]=0};
 const disc=(cx,cy,r)=>{for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++)if((x-cx)**2+(y-cy)**2<=r*r)open(x,y)};
 const rect=(cx,cy,w,h)=>{for(let y=cy-h;y<=cy+h;y++)for(let x=cx-w;x<=cx+w;x++)open(x,y)};
 const line=(p,q,width=1,road=false)=>{const steps=Math.max(Math.abs(p.x-q.x),Math.abs(p.y-q.y));for(let i=0;i<=steps;i++){let x=Math.round(p.x+(q.x-p.x)*i/(steps||1)),y=Math.round(p.y+(q.y-p.y)*i/(steps||1));disc(x,y,width);if(road)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)a.roads.add(cell(x+dx,y+dy))}};
 // Different border openings every seed; return links and landmark entrances stay separate.
 const edgePoints=[{x:5,y:integer(12,28)},{x:44,y:integer(12,28)},{x:integer(17,33),y:5},{x:integer(17,33),y:36}];
 a.exits.forEach((e,i)=>{const q=edgePoints[(i+integer(0,0))%4];e.x=q.x*TILE+12;e.y=q.y*TILE+12});
 if(a.id==='burial'){const tomb=a.exits.find(e=>e.to==='mausoleum'),crypt=a.exits.find(e=>e.to==='crypt');if(tomb)Object.assign(tomb,{x:888,y:276});if(crypt)Object.assign(crypt,{x:336,y:276});}
 prepareOriginalLandmarks(a);const nodes=[{x:25,y:21,w:3,h:3},...a.exits.map(o=>({x:Math.floor(o.x/TILE),y:Math.floor(o.y/TILE),w:2,h:2})),...a.objects.map(o=>({x:Math.floor(o.x/TILE),y:Math.floor(o.y/TILE),w:3,h:3})),...a.enemies.filter(e=>e.boss).map(o=>({x:Math.floor(o.x/TILE),y:Math.floor(o.y/TILE),w:4,h:4}))];
 const maze=D2_NORMAL_MAZE_DATA[originalAreaLevelID(a.id)],roomTarget=maze?.rooms||12;a.mazeSettings=maze||null;for(let i=0;i<(indoor?Math.max(0,roomTarget-nodes.length):9);i++)nodes.push({x:integer(7,42),y:integer(7,34),w:integer(2,4),h:integer(2,4)});
 if(!indoor){
  // A coarse outdoor tile field with irregular edge substitutions and broad clearings.
  const phase=random()*6.28;for(let y=3;y<ROWS-3;y++)for(let x=3;x<COLS-3;x++){let dx=(x-25)/21,dy=(y-21)/17,angle=Math.atan2(dy,dx),edge=.83+.12*Math.sin(angle*3+phase)+.07*Math.sin(angle*7-phase);if(Math.hypot(dx,dy)<edge)open(x,y)}
 }
 nodes.forEach(n=>{if(cave){disc(n.x,n.y,n.w+1);disc(n.x+integer(-2,2),n.y+integer(-2,2),n.h)}else rect(n.x,n.y,n.w,n.h);a.rooms.push({...n})});
 // Minimum spanning tree gives branches and dead ends instead of a central spoke network.
 const linked=[0],unlinked=nodes.map((_,i)=>i).slice(1),edges=[];
 while(unlinked.length){let best=null;for(const i of linked)for(const j of unlinked){const weight=Math.hypot(nodes[i].x-nodes[j].x,nodes[i].y-nodes[j].y);if(!best||weight<best.weight)best={i,j,weight}}edges.push([best.i,best.j]);linked.push(best.j);unlinked.splice(unlinked.indexOf(best.j),1)}
 for(let i=0;i<2;i++)edges.push([integer(0,nodes.length-1),integer(0,nodes.length-1)]);
 for(const [i,j]of edges){const p=nodes[i],q=nodes[j];if(cave){const mid={x:Math.round((p.x+q.x)/2)+integer(-2,2),y:Math.round((p.y+q.y)/2)+integer(-2,2)};line(p,mid,2);line(mid,q,2)}else{const bend=random()<.5?{x:p.x,y:q.y}:{x:q.x,y:p.y};line(p,bend,indoor?1:2,!indoor);line(bend,q,indoor?1:2,!indoor)}}
 // Keep the burial ground a recognizable cemetery preset, with two stone tombs.
 if(a.id==='burial'){rect(25,21,13,12);a.decor=a.decor.filter(o=>o.kind==='grave');for(let x=12;x<=38;x++){a.decor.push({kind:'stoneWall',x:x*TILE,y:9*TILE});if(Math.abs(x-25)>2)a.decor.push({kind:'stoneWall',x:x*TILE,y:33*TILE})}}
 else a.decor=a.decor.filter(o=>!['tree','rock'].includes(o.kind));
 // Flood-fill guarantees every playable tile belongs to one connected component.
 const seen=new Set([cell(25,21)]),queue=[cell(25,21)];for(let k=0;k<queue.length;k++){const at=queue[k],x=at%COLS,y=Math.floor(at/COLS);for(const [nx,ny]of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]){const n=cell(nx,ny);if(nx>0&&ny>0&&nx<COLS&&ny<ROWS&&!a.grid[n]&&!seen.has(n)){seen.add(n);queue.push(n)}}}for(let i=0;i<a.grid.length;i++)if(!seen.has(i))a.grid[i]=1;
 a.mask=new Set(seen);for(const i of seen){const x=i%COLS,y=Math.floor(i/COLS);for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const n=cell(x+dx,y+dy);if(n>=0&&n<a.grid.length)a.mask.add(n)}}
 if(!indoor)for(const i of a.mask){if(!a.grid[i])continue;const x=i%COLS,y=Math.floor(i/COLS);if((x+y)%2===0)a.decor.push({kind:a.type==='marsh'?'rock':'tree',x:x*TILE+12,y:y*TILE+12})}
 // Place encounters only on reachable floor, outside the arrival pads.
 const floor=[...seen].filter(i=>{const x=i%COLS*TILE+12,y=Math.floor(i/COLS)*TILE+12;return a.exits.every(e=>Math.hypot(e.x-x,e.y-y)>130)});
 a.enemies.forEach(e=>{if(e.boss)return;const i=floor[integer(0,floor.length-1)];e.x=i%COLS*TILE+12;e.y=Math.floor(i/COLS)*TILE+12});
 applyOriginalFootprint(a);a.layoutSeed=state;a.generator=indoor?(cave?'maze-cavern':'maze-rooms'):'outdoor';
}
function nearestFloor(a,p,actor=hero){if(a.navGrid)return nativeNearestFloor(a,p,actor);if(!a.grid[Math.floor(p.y/TILE)*COLS+Math.floor(p.x/TILE)])return p;let best=null,d=Infinity;for(let i=0;i<a.grid.length;i++)if(!a.grid[i]){let q={x:i%COLS*TILE+12,y:Math.floor(i/COLS)*TILE+12},n=Math.hypot(q.x-p.x,q.y-p.y);if(n<d){d=n;best=q}}return best||p}
function drawTombEntrance(p,name){
 // Stone-built burial monument: stepped plinth, masonry walls, pitched roof, iron door.
 ctx.fillStyle='#4a4d49';ctx.fillRect(p.x-40,p.y-6,80,10);ctx.fillStyle='#73776e';ctx.fillRect(p.x-34,p.y-14,68,8);ctx.fillStyle='#555d59';ctx.fillRect(p.x-31,p.y-62,62,48);
 ctx.fillStyle='#343e3c';ctx.beginPath();ctx.moveTo(p.x+31,p.y-62);ctx.lineTo(p.x+48,p.y-72);ctx.lineTo(p.x+48,p.y-24);ctx.lineTo(p.x+31,p.y-14);ctx.fill();
 ctx.fillStyle='#858a7c';ctx.beginPath();ctx.moveTo(p.x-40,p.y-61);ctx.lineTo(p.x,p.y-90);ctx.lineTo(p.x+40,p.y-61);ctx.closePath();ctx.fill();ctx.fillStyle='#424c49';ctx.beginPath();ctx.moveTo(p.x,p.y-90);ctx.lineTo(p.x+19,p.y-101);ctx.lineTo(p.x+51,p.y-73);ctx.lineTo(p.x+40,p.y-61);ctx.fill();
 ctx.fillStyle='#101817';ctx.fillRect(p.x-12,p.y-47,24,33);ctx.strokeStyle='#727d72';ctx.lineWidth=2;for(let x=-8;x<=8;x+=4){ctx.beginPath();ctx.moveTo(p.x+x,p.y-46);ctx.lineTo(p.x+x,p.y-15);ctx.stroke()}
 ctx.fillStyle='#9a9d86';for(const x of [-28,23]){ctx.fillRect(p.x+x,p.y-60,5,47);ctx.fillRect(p.x+x-2,p.y-61,9,4)}ctx.fillRect(p.x-2,p.y-80,4,15);ctx.fillRect(p.x-7,p.y-75,14,3);

}

function originalAreaLevelID(id){if(LATER_LEVELS[id])return LATER_LEVELS[id].levelId;if(ACT2_LEVELS[id])return ACT2_LEVELS[id].levelId;return ({sewer1:47,sewer2:48,sewer3:49,lut:40,camp:1,moor:2,cold:3,stony:4,dark:5,marsh:6,tamoe:7,burial:17,tower:20,gate:26,outer:27,inner:32,cathedral:33,tristram:38,den:8,cave1:9,passage1:10,hole1:11,pit1:12,cave2:13,passage2:14,hole2:15,pit2:16,crypt:18,mausoleum:19,tower1:21,tower2:22,tower3:23,tower4:24,tower5:25,barracks:28,jail1:29,jail2:30,jail3:31,cat1:34,cat2:35,cat3:36,cat4:37})[id]}
function prepareOriginalLandmarks(a){
 if(a.id==='stony'){const p=D2_MAP_PRESETS.cairn2;for(const stone of a.objects.filter(o=>o.type==='stone')){const unit=p.objects.find(o=>o.type===2&&o.id===6+stone.index);stone.x=810*TILE/24+(unit.x/5-4)*TILE;stone.y=280*TILE/24+(unit.y/5-4)*TILE}const boss=a.enemies.find(e=>e.name==='Rakanishu');if(boss)Object.assign(boss,{x:810*TILE/24+(19/5-4)*TILE,y:280*TILE/24+(19/5-4)*TILE});a.presetSource=p.source}
 if(a.id==='burial'){for(const e of a.exits){if(e.to==='crypt')Object.assign(e,{x:600,y:768});if(e.to==='mausoleum')Object.assign(e,{x:576,y:264})}const boss=a.enemies.find(e=>e.name==='Blood Raven');if(boss)Object.assign(boss,{x:600+(48/5-12)*TILE,y:504+(74/5-16)*TILE});a.presetSource=D2_MAP_PRESETS.gravey.source}
 if(a.id==='barracks'){const origin={x:720*TILE/24,y:480*TILE/24},place=(x,y)=>({x:origin.x+x/5*TILE,y:origin.y+y/5*TILE});const smith=a.enemies.find(e=>e.name==='The Smith'),malus=a.objects.find(o=>o.type==='malus');if(smith)Object.assign(smith,place(29,47));if(malus)Object.assign(malus,place(16,26));a.decor.push({kind:'forge',...place(16,26)});a.presetSource=D2_MAP_PRESETS.barnforge.source}
}
function applyOriginalFootprint(a){
 const key=({cathedral:'cathy3',outer:'courtw',inner:'cat_court'})[a.id];if(!key)return;const preset=D2_MAP_PRESETS[key],scale=Math.min(1,(COLS-8)/preset.cols,(ROWS-8)/preset.rows),ox=(COLS-preset.cols*scale)/2,oy=(ROWS-preset.rows*scale)/2;
 a.grid.fill(1);a.roads=new Set();a.decor=[];const floor=[];for(let y=2;y<ROWS-2;y++)for(let x=2;x<COLS-2;x++){const px=Math.floor((x-ox)/scale),py=Math.floor((y-oy)/scale);if(preset.floorRows[py]?.[px]==='1'){const i=y*COLS+x;a.grid[i]=0;floor.push(i);if(a.type==='monastery')a.roads.add(i)}}
 const transform=(x,y)=>({x:(ox+x/5*scale)*TILE,y:(oy+y/5*scale)*TILE});
 a.exits.forEach((e,i)=>Object.assign(e,nearestFloor(a,{x:W/2,y:i?120:H-120})));
 for(const o of a.objects){if(a.id==='inner'&&o.type==='waypoint')Object.assign(o,nearestFloor(a,transform(54,49)));else Object.assign(o,nearestFloor(a,o))}
 // Pixel scenery follows the authored layer occupancy. Collision remains the browser game's approximation.
 if(a.id==='cathedral'){for(const x of [61,78])for(const y of [103,123,143])a.decor.push({kind:'pillar',...transform(x,y)});const stairs=a.exits.find(e=>e.to==='cat1');if(stairs)Object.assign(stairs,nearestFloor(a,transform(21*5,10*5)))}
 // Stitch any isolated floor islands to the central navigable floor, preserving the authored silhouette as far as possible.
 const center=nearestFloor(a,{x:W/2,y:H/2});for(const target of [...a.exits,...a.objects]){const tx=Math.floor(target.x/TILE),ty=Math.floor(target.y/TILE);let x=Math.floor(center.x/TILE),y=Math.floor(center.y/TILE);while(x!==tx){a.grid[y*COLS+x]=0;x+=Math.sign(tx-x)}while(y!==ty){a.grid[y*COLS+x]=0;y+=Math.sign(ty-y)}a.grid[y*COLS+x]=0}
 a.enemies.forEach((e,i)=>{const cell=floor[(i*97+hash(a.id))%floor.length];e.x=cell%COLS*TILE+12;e.y=Math.floor(cell/COLS)*TILE+12});
 a.mask=new Set();for(let i=0;i<a.grid.length;i++)if(!a.grid[i])for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const x=i%COLS+dx,y=Math.floor(i/COLS)+dy;if(x>=0&&y>=0&&x<COLS&&y<ROWS)a.mask.add(y*COLS+x)}
 a.presetSource=preset.source;
}
function drawTowerEntrance(p,name){ctx.fillStyle='#343834';ctx.fillRect(p.x-27,p.y-64,54,65);ctx.fillStyle='#71756a';ctx.fillRect(p.x-28,p.y-64,8,65);ctx.fillRect(p.x+19,p.y-64,9,65);for(let y=-62;y<-4;y+=9){ctx.fillStyle=y%2?'#60665b':'#4e554e';ctx.fillRect(p.x-18,p.y+y,36,7)}ctx.fillStyle='#0a100d';ctx.fillRect(p.x-10,p.y-27,20,28);ctx.fillStyle='#7e8170';for(const x of [-28,-8,19])ctx.fillRect(p.x+x,p.y-74,9,13);for(let i=0;i<3;i++)diamond(ctx,p.x,p.y+3+i*4,22+i*4,5,'#666b5d');}

function drawDungeonStairs(p,name){diamond(ctx,p.x,p.y,27,14,'#080c0b');for(let i=0;i<6;i++){ctx.fillStyle=i%2?'#73786a':'#525d51';ctx.fillRect(p.x-18+i*2,p.y-8+i*4,36-i*4,3)}ctx.strokeStyle='#8a8b76';ctx.lineWidth=2;ctx.strokeRect(p.x-23,p.y-12,46,29);}
