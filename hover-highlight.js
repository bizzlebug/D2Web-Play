// Pick visible sprite pixels, so transparent atlas margins do not highlight nearby objects.
let nativeHoverMask=null,hoveredTownNameplate=null;
function drawTownNameplate(c,plate=hoveredTownNameplate){
 if(!plate)return;
 const {name,x,y}=plate,font=ORIGINAL_FONT_META[16],image=originalAutomapImage(font.src);
 if(!image?.naturalWidth)return;
 const codes=Array.from(name,ch=>ch.charCodeAt(0)<256?ch.charCodeAt(0):63);
 const width=codes.reduce((sum,n)=>sum+font.advance[n],0);
 let left=Math.round(x-width/2);
 const top=Math.round(y-font.cellHeight-4);
 c.save();c.imageSmoothingEnabled=false;c.fillStyle='rgba(0,0,0,.8)';
 c.fillRect(left-3,top-1,width+6,font.cellHeight+2);
 for(const n of codes){
  c.drawImage(image,n%16*font.cellWidth,Math.floor(n/16)*font.cellHeight,font.cellWidth,font.cellHeight,left,top,font.cellWidth,font.cellHeight);
  left+=font.advance[n];
 }
 c.restore();
}
function drawNativeHoverHighlight(c,img,sx,sy,sw,sh,dx,dy,dw,dh,object){
 if((object.type==='inifuss'&&hero.scrollStage>0)||(typeof originalLoadingActive!=='undefined'&&originalLoadingActive)||modal||carriedItem||!['worldChest','worldShrine','npc','stash','waypoint','inifuss','stone','tome','malus','door','cage','wirt','portal','exit'].includes(object.type))return false;
 const pointer=project(mouse.x,mouse.y),x=Math.floor((pointer.x-dx)*sw/dw),y=Math.floor((pointer.y-dy)*sh/dh);if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||y<0||x>=sw||y>=sh)return false;
 if(!nativeHoverMask)nativeHoverMask=document.createElement('canvas');const mask=nativeHoverMask;if(mask.width!==sw||mask.height!==sh){mask.width=sw;mask.height=sh;}const q=mask.getContext('2d',{willReadFrequently:true});q.clearRect(0,0,sw,sh);q.globalCompositeOperation='source-over';q.drawImage(img,sx,sy,sw,sh,0,0,sw,sh);if(q.getImageData(x,y,1,1).data[3]<24)return false;
 if(object.type==='npc'&&townConversation!==object.id)hoveredTownNameplate={name:object.name||object.id,x:project(object.x,object.y).x,y:dy};
 object.nativeHoverPoint={x:mouse.x,y:mouse.y};
 // Portal glow already supplies its visual highlight; retain pixel picking only.
 if(object.type==='waypoint'||object.type==='portal'||object.to==='tristram'||(areaId==='tristram'&&object.to==='stony'))return true;
 q.globalCompositeOperation='source-in';q.fillStyle='#f5ead0';q.fillRect(0,0,sw,sh);q.globalCompositeOperation='source-over';c.save();c.imageSmoothingEnabled=false;for(const[ox,oy]of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]])c.drawImage(mask,Math.round(dx+ox),Math.round(dy+oy),dw,dh);c.restore();return true;
}
