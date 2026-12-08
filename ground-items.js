const originalGroundImages=new Map();
let originalGroundLabelHits=[];
function originalGroundItemCode(o){const item=o.item||{};return o.gold?'gld':item.code||ORIGINAL_ITEM_ART.names[String(item.base||item.name||o.name||'').toLowerCase()]||(o.key==='potions'?'hp1':o.key==='manaPots'?'mp1':null);}
function originalGroundItemArt(o){return ORIGINAL_GROUND_ITEMS.assets[ORIGINAL_GROUND_ITEMS.bases[originalGroundItemCode(o)]]||null;}
// Each pile size has its own complete 17-frame toss and landing.
const goldFlipSheet=ORIGINAL_GROUND_DROP_ART.flpgld;
const goldPileAnimations=[0,17,34,51].map(start=>({
 ...goldFlipSheet,frames:goldFlipSheet.frames.slice(start,start+17)
}));
function originalGroundDropArt(o){
 const code=originalGroundItemCode(o);
 if(code==='gld'){
  const amount=o.gold||1;
  return goldPileAnimations[amount<50?0:amount<500?1:amount<5000?2:3];
 }
 return ORIGINAL_GROUND_DROP_ART[ORIGINAL_GROUND_ITEMS.bases[code]]||null;
}
function originalGroundImage(src){let im=originalGroundImages.get(src);if(!im&&typeof Image!=='undefined'){im=new Image();im.src=src;originalGroundImages.set(src,im);}return im;}
function prepareOriginalGroundDrops(){
 if(!area?.drops)return;
 const placed=area.drops.filter(o=>o.groundState);
 for(const o of area.drops){
  if(o.groundState)continue;
  const origin={x:o.x,y:o.y};let chosen=null;
  for(let i=0;i<240;i++){
   const radius=i?18*Math.ceil(Math.sqrt(i)):0,angle=i*2.399963229728653,p={x:origin.x+Math.cos(angle)*radius,y:origin.y+Math.sin(angle)*radius};
   if(passable(p.x,p.y)&&placed.every(d=>Math.hypot(d.x-p.x,d.y-p.y)>=18)){chosen=p;break;}
  }
  if(chosen){o.x=chosen.x;o.y=chosen.y;}
  const art=originalGroundDropArt(o);o.groundState={age:0,landed:false,duration:art?(art.frames.length-1)/art.fps:.4};placed.push(o);
  if(art)originalGroundImage(art.src);
 }
}
function updateOriginalGroundDrops(dt){
 prepareOriginalGroundDrops();
 for(const o of area?.drops||[]){const state=o.groundState;state.age+=dt;if(!state.landed&&state.age+1e-7>=state.duration){state.landed=true;playItemSound(o.item||{code:originalGroundItemCode(o)},'drop');}}
}
function drawOriginalGroundItem(c,o,p){
 const d=originalGroundItemArt(o),state=o.groundState;if(!d)return;
 const animation=originalGroundDropArt(o),frame=animation&&(state||o.gold)?animation.frames[state?Math.min(animation.frames.length-1,Math.floor(state.age*animation.fps+1e-7)):animation.frames.length-1]:null;
 const image=originalGroundImage(frame?animation.src:d.src);if(!image?.complete||!image.naturalWidth)return;
 const f=frame||d,scale=TILE/80,x=Math.round(p.x+f.offsetX*scale),y=Math.round(p.y+(f.offsetY-f.height)*scale);
 c.save();c.imageSmoothingEnabled=false;if(frame)c.drawImage(image,f.x,f.y,f.width,f.height,x,y,f.width*scale,f.height*scale);else c.drawImage(image,x,y,f.width*scale,f.height*scale);c.restore();
 if(state)state.bounds={x:x-3,y:y-3,width:f.width*scale+6,height:f.height*scale+6};
}
function originalGroundInside(p,r){return p.x>=r.x&&p.x<=r.x+r.width&&p.y>=r.y&&p.y<=r.y+r.height;}
function originalGroundDropUnderPointer(x,y){
 const p={x,y};for(let i=originalGroundLabelHits.length-1;i>=0;i--){const h=originalGroundLabelHits[i];if(area.drops.includes(h.drop)&&(keys.alt||h.hovered)&&originalGroundInside(p,h))return h.drop;}
 return area.drops.find(o=>o.groundState?.landed&&o.groundState.bounds&&originalGroundInside(p,o.groundState.bounds))||null;
}
function drawOriginalGroundLabels(c){
 const previous=originalGroundLabelHits;originalGroundLabelHits=[];
 if(modal||carriedItem)return;
 const pointer=project(mouse.x,mouse.y);c.save();c.font='10px Georgia';c.textAlign='center';c.textBaseline='middle';
 for(const o of area.drops){
  const state=o.groundState,b=state?.bounds;if(!state?.landed||!b)continue;
  const hovered=originalGroundInside(pointer,b)||previous.some(h=>h.drop===o&&originalGroundInside(pointer,h));
  if(!keys.alt&&!hovered)continue;
  const p=project(o.x,o.y);if(p.x<0||p.x>worldViewport.width||p.y<0||p.y>worldViewport.height-50)continue;
  const name=o.item?itemLabel(o.item):o.gold?o.gold+' Gold':o.name||'Item';
  if(state.label!==name){state.label=name;state.labelWidth=Math.ceil(c.measureText(name).width)+10;}
  const width=state.labelWidth,height=14;let box=null;
  for(let i=0;i<150;i++){
   const row=i?Math.ceil(i/2)*(i%2?-1:1):0,r={x:Math.max(2,Math.min(worldViewport.width-width-2,Math.round(p.x-width/2))),y:Math.round(b.y-17+row*16),width,height,drop:o,hovered};
   if(r.y<2||r.y+height>worldViewport.height-55)continue;
   if(originalGroundLabelHits.every(h=>r.x+r.width+2<h.x||h.x+h.width+2<r.x||r.y+r.height+2<h.y||h.y+h.height+2<r.y)){box=r;break;}
  }
  if(!box)continue;
  originalGroundLabelHits.push(box);c.fillStyle='rgba(0,0,0,.78)';c.fillRect(box.x,box.y,width,height);c.fillStyle=o.item?itemColor(o.item):'#c7b98e';c.fillText(name,box.x+width/2,box.y+height/2);
  if(originalGroundInside(pointer,box)){c.strokeStyle='#b9b2a0';c.lineWidth=1;c.strokeRect(box.x+.5,box.y+.5,width-1,height-1);}
 }
 c.restore();
}
