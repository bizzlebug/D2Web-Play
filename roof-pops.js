// Original DS1 POP regions and tile styles; native transition duration 500 ms.
let occlusionSubjects=[];
const wallMasks=new WeakMap(),wallFades=new WeakMap();
function wallOcclusionAlpha(tile,image,rect,time){
 if(!occlusionSubjects.length||nativeTileGroundPass(tile))return 1;
 let covered=false;
 for(const p of occlusionSubjects){
  if(p.depth>nativeTileDepth(tile)||p.x<rect.x||p.y<rect.y||p.x>=rect.x+rect.width||p.y>=rect.y+rect.height)continue;
  let mask=wallMasks.get(image);
  if(!mask){const c=document.createElement('canvas');c.width=image.naturalWidth;c.height=image.naturalHeight;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(image,0,0);mask=g.getImageData(0,0,c.width,c.height).data;wallMasks.set(image,mask);}
  const x=Math.floor((p.x-rect.x)*image.naturalWidth/rect.width),y=Math.floor((p.y-rect.y)*image.naturalHeight/rect.height);
  if(mask[(y*image.naturalWidth+x)*4+3]>127){covered=true;break;}
 }
 let state=wallFades.get(tile);
 if(!state&&!covered)return 1;
 if(!state){state={alpha:1,time};wallFades.set(tile,state);}
 const step=Math.max(0,time-state.time)/.5;state.time=time;
 state.alpha=covered?Math.max(.35,state.alpha-step):Math.min(1,state.alpha+step);
 if(!covered&&state.alpha===1)wallFades.delete(tile);
 return state.alpha;
}
const nativePopStates=new WeakMap();let activeNativePopState=null;
function nativePopSource(source){return String(source||'').replaceAll('\\','/').toLowerCase().replace(/^data\/global\/tiles\//,'');}
function collectNativePops(scene,x=0,y=0,owner='scene',out=[]){
 const add=(source,dx,dy,id)=>{const data=ORIGINAL_ROOF_POP_DATA[nativePopSource(source)];if(data)for(const p of data.pops)out.push({...p,x:p.x+dx,y:p.y+dy,pad:data.popPad||0,owner:id});};
 if(scene.source)add(scene.source,x,y,owner);
 else if(!scene.parts?.length){const seen=new Set();for(const room of scene.rooms||[]){if(!room.ds1)continue;const key=[room.ds1,room.ds1X,room.ds1Y].join(':');if(seen.has(key))continue;seen.add(key);add(room.ds1,x+room.ds1X,y+room.ds1Y,owner+'/'+key);}}
 for(const [i,p]of (scene.parts||[]).entries())collectNativePops(p.scene,x+p.x,y+p.y,owner+'/'+i,out);return out;
}
function nativePopContains(p,x,y,padding=0){return x>=p.x-padding&&y>=p.y-padding&&x<p.x+p.width+padding&&y<p.y+p.height+padding;}
function nativePopState(a){const key=a.seamRegion||a;let state=nativePopStates.get(key);if(state)return state;const regions=[];for(const source of a.seamRegion?(a.seamRegion.members||['camp','moor']).map(id=>world[id]):[a])if(source?.scene)collectNativePops(source.scene,(source.regionOffset?.x||0)/TILE,(source.regionOffset?.y||0)/TILE,source.id,regions);const groups=new Map(),tiles=new WeakMap();for(const p of regions){const key=p.owner+':'+p.index;if(!groups.has(key))groups.set(key,{alpha:1,target:1});p.group=groups.get(key);}for(const t of a.nativeTiles||[]){if(t.layer.startsWith('floor')||(t.raw&0x10000000))continue;const style=t.main??((t.raw>>>20)&63),members=regions.filter(p=>p.style===style&&nativePopContains(p,t.x,t.y,1));if(members.length)tiles.set(t,[...new Set(members.map(p=>p.group))]);}state={regions,groups,tiles,time:null};nativePopStates.set(key,state);return state;}
function updateNativeRoofPops(a,player,timeMs){occlusionSubjects=[];if(a?.act>=2&&player){for(const unit of [player,typeof merc==="undefined"?null:merc,typeof interactTarget==="undefined"?null:interactTarget]){if(!unit||unit.hp<=0||unit!==player&&unit!==merc&&unit.type!=="npc"||Math.hypot(unit.x-player.x,unit.y-player.y)>2*TILE)continue;const p=project(unit.x,unit.y);occlusionSubjects.push({x:p.x,y:p.y-30*TILE/80,depth:unit.x+unit.y});}}activeNativePopState=null;if(!a?.nativeTiles||!player||typeof ORIGINAL_ROOF_POP_DATA==='undefined')return;const state=nativePopState(a),dt=state.time==null?0:Math.max(0,timeMs-state.time);state.time=timeMs;
 // Finish the previous interval before changing the target at this position.
 for(const g of state.groups.values())g.alpha=g.target<g.alpha?Math.max(g.target,g.alpha-dt/500):Math.min(g.target,g.alpha+dt/500);
 const selected=new Map(),x=player.x/TILE,y=player.y/TILE;for(const p of state.regions)if(!selected.has(p.owner)&&x>=p.x&&y>=p.y&&x<p.x+p.width+p.pad/5&&y<p.y+p.height+p.pad/5)selected.set(p.owner,p.index);
 for(const p of state.regions)p.group.target=selected.get(p.owner)===p.index?0:1;activeNativePopState=state;
}
function nativeRoofPopAlpha(t){
 const groups=activeNativePopState?.tiles.get(t);
 if(!groups)return 1;
 const alpha=Math.min(...groups.map(g=>g.alpha));
 // The lower arcade stays visible through the gallery cutaway.
 if(areaId==='zone103'&&t.main===4)return .35+.65*alpha;
 return alpha;
}
