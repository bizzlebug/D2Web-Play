/* Authored room selection on a seeded connected graph. This is not native seed parity. */
const DUNGEON_FAMILIES={crypt:'crypt',mausoleum:'crypt',tower1:'crypt',tower2:'crypt',tower3:'crypt',tower4:'crypt',tower5:'crypt',barracks:'barracks',jail1:'jail',jail2:'jail',jail3:'jail',cat1:'catacomb',cat2:'catacomb',cat3:'catacomb'};
function dungeonSceneForArea(id){
 const family=DUNGEON_FAMILIES[id];if(!family)return null;
 const data=({crypt:typeof D2_CRYPT_SCENES==='undefined'?null:D2_CRYPT_SCENES,barracks:typeof D2_BARRACKS_SCENES==='undefined'?null:D2_BARRACKS_SCENES,jail:typeof D2_JAIL_SCENES==='undefined'?null:D2_JAIL_SCENES,catacomb:typeof D2_CATACOMB_SCENES==='undefined'?null:D2_CATACOMB_SCENES})[family];if(!data)return null;
 const all=Object.values(data),random=mapRandom(id+'rooms'),pick=a=>a[Math.floor(random()*a.length)],name=s=>(s.presetName||s.name||'').toLowerCase(),exits=connections(id),maze=D2_NORMAL_MAZE_DATA[originalAreaLevelID(id)];
 if(id==='tower5'){const original=pick(all.filter(s=>name(s).includes('countess'))),scene={...original,objects:original.objects.map(o=>o.resolvedPlace==='The Countess'?{...o,mapAiNodes:(original.paths?.find(p=>p.x===o.x&&p.y===o.y)?.points||[]).map(([x,y,action])=>({x,y,action}))}:o)};return mergeNativeScenes([{scene,x:0,y:0,exitTo:exits[0]}],id);}
 const cat=family==='catacomb',directions=[['N',0,-1,'S'],['E',1,0,'W'],['S',0,1,'N'],['W',-1,0,'E']],nodes=[{x:0,y:0,edges:[]}];
 for(const d of directions){nodes.push({x:d[1],y:d[2],edges:[{side:d[3],to:0}]});nodes[0].edges.push({side:d[0],to:nodes.length-1});}

 let leaves=nodes.filter(n=>n.edges.length===1);for(let i=leaves.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[leaves[i],leaves[j]]=[leaves[j],leaves[i]];}
 const special=[];if(!cat)special.push({role:family==='barracks'?'court connect':'prev',to:exits[0]});else{nodes[0].role='prev';nodes[0].to=exits[0];}
 if(exits.length>1)special.push({role:id==='jail3'?'cath':'next',to:exits[1]});
 if(id==='jail2')special.push({role:'pitspawn'});
 if(id==='barracks')special.push({role:'forge'});else if(AREA_DEFS[id].wp)special.push({role:'waypoint'});else if(id==='crypt')special.push({role:'bonebreak'});else if(id==='mausoleum')special.push({role:'chest'});
 for(const spec of special){const leaf=leaves.find(n=>!n.role&&all.some(s=>name(s).includes(spec.role)&&(spec.role!=='court connect'||s.connector?.courtyardSide==='S')&&s.connectionSides?.slice().sort().join('')===n.edges.map(e=>e.side).sort().join('')));if(!leaf)throw Error('Missing authored '+id+' '+spec.role+' connection');Object.assign(leaf,spec);}
 while(nodes.length<(maze?.rooms||12)){const candidates=[];nodes.forEach((n,i)=>{if(n.role)return;for(const d of directions)if(!(id==='barracks'&&n.y+d[2]>1)&&!nodes.some(o=>o.x===n.x+d[1]&&o.y===n.y+d[2]))candidates.push({i,d});});const {i,d}=pick(candidates),n=nodes[i];nodes.push({x:n.x+d[1],y:n.y+d[2],edges:[{side:d[3],to:i}]});n.edges.push({side:d[0],to:nodes.length-1});}
 const minX=Math.min(...nodes.map(n=>n.x)),minY=Math.min(...nodes.map(n=>n.y));
 const placements=nodes.map(n=>{const sides=n.edges.map(e=>e.side).sort().join(''),pool=all.filter(s=>s.connectionSides?.slice().sort().join('')===sides&&(n.role?name(s).includes(n.role):!/(prev|next|cath |forge|waypoint|chest|bonebreak|portal|countess|pitspawn|court connect)/.test(name(s))));if(!pool.length)throw Error('Missing authored '+id+' '+sides+' '+(n.role||'room'));const scene=pick(pool);return{scene,x:(n.x-minX)*(maze?.width||scene.sizeX),y:(n.y-minY)*(maze?.height||scene.sizeY),exitTo:n.to,role:n.role};});
 const result=mergeNativeScenes(placements,id);result.walkExits=[];for(const p of placements){const c=p.scene.connector;if(c&&p.exitTo){const side=c.courtyardSide;result.walkExits.push({to:p.exitTo,side,width:15,x:p.x+(side==='W'?.3:side==='E'?p.scene.sizeX-.3:p.scene.sizeX/2),y:p.y+(side==='N'?.3:side==='S'?p.scene.sizeY-.3:p.scene.sizeY/2)});}}return result;
}
