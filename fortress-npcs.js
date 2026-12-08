Object.assign(ORIGINAL_NPC_META,{"halbu": {"idle": {"src": "assets/npcs/halbu-idle.png", "frames": 12, "directions": 8, "cell": 128, "anchorX": 22, "anchorY": 72}}, "jamella": {"idle": {"src": "assets/npcs/jamella-idle.png", "frames": 12, "directions": 8, "cell": 128, "anchorX": 23, "anchorY": 75}}});
Object.assign(ORIGINAL_NPC_NAMES,{"Halbu": "halbu", "Jamella": "jamella"});

const fortressTyraelArt={"wings": {"src": "assets/npcs/fortress-tyrael-wings.webp", "w": 379, "h": 148, "x": -184, "y": -151}, "body": {"src": "assets/npcs/fortress-tyrael-body.webp", "w": 91, "h": 91, "x": -21, "y": -102}};

function drawFortressTyrael(c,o,x,y){
 const frame=Math.floor(clock*25)%60,scale=TILE/80;
 const body=fortressTyraelArt.body,wings=fortressTyraelArt.wings;
 const sprite=part=>{
  let image=originalNPCImages.get(part.src);
  if(!image&&typeof Image!=='undefined'){image=new Image();image.src=part.src;originalNPCImages.set(part.src,image);}
  return image?.naturalWidth?image:null;
 };
 const torso=sprite(body),glow=sprite(wings);
 const draw=(img,part)=>c.drawImage(img,frame%8*part.w,Math.floor(frame/8)*part.h,part.w,part.h,Math.round(x+part.x*scale),Math.round(y+part.y*scale),part.w*scale,part.h*scale);
 c.save();c.imageSmoothingEnabled=false;
 if(torso)drawOriginalUnitShadow(c,torso,frame%8*body.w,Math.floor(frame/8)*body.h,body.w,-body.x,-body.y,x,y,scale);
 if(glow){c.globalCompositeOperation='lighter';draw(glow,wings);}
 c.globalCompositeOperation='source-over';
 o.nativeHovered=!!torso&&drawNativeHoverHighlight(c,torso,frame%8*body.w,Math.floor(frame/8)*body.h,body.w,body.h,Math.round(x+body.x*scale),Math.round(y+body.y*scale),body.w*scale,body.h*scale,o);
 if(torso)draw(torso,body);
 c.restore();
 drawCampQuestBubble(c,o,x,y);
 return true;
}
