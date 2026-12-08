const BARBARIAN_EFFECT_META={"shout":{"src":"assets/barbarian/shout.png","frames":15,"directions":32,"cell":128,"anchorX":40,"anchorY":24,"source":"data\\global\\missiles\\BAYellShockwave01.dcc","archive":"d2data.mpq"},"warcry":{"src":"assets/barbarian/warcry.png","frames":16,"directions":32,"cell":128,"anchorX":43,"anchorY":24,"source":"data\\global\\missiles\\WarcryShockwave.dcc","archive":"d2data.mpq"}};
/* Native Whirlwind uses an active sequence pose plus its state overlay.
   Startup uses A1 frames 0..3; client do45 repeatedly resets the sequence to 3. */
const BARBARIAN_WHIRLWIND_FRAMES=[0,1,2,3,3,4,5,6];
const BARBARIAN_CRY_SKILLS=new Set(['Howl','Taunt','Shout','Battle Cry','Battle Orders','Battle Command','War Cry','Find Potion','Find Item','Grim Ward']);
const barbarianArtImages=new Map();
function barbarianArtImage(src){if(src?.startsWith('equipment:'))return originalEquipmentImage(src);if(typeof Image==='undefined')return null;let image=barbarianArtImages.get(src);if(!image){image=new Image();image.src=src;barbarianArtImages.set(src,image)}return image}
function drawOriginalBarbarianSkill(c,x,y,skill,opt={}){
 if(skill!=='Whirlwind'&&!BARBARIAN_CRY_SKILLS.has(skill))return false;
 if(typeof ORIGINAL_PLAYER_META==='undefined')return false;
 const weapon=typeof originalPlayerWeapon==='function'?originalPlayerWeapon('Barbarian',opt.weaponType):opt.weaponType||'axe';
 const variants=ORIGINAL_PLAYER_META.Barbarian,states=(typeof originalNativePlayerStates==='function'?originalNativePlayerStates('Barbarian',opt.weaponType,opt.mainItem,opt.offhandItem):null)||variants[weapon]||variants.axe,spin=skill==='Whirlwind';let d=states[spin?'attack':'cast'];
 const selected=opt.offhand&&d.shieldSrc?d.shieldSrc:d.src;if(spin)d=ORIGINAL_WHIRLWIND_POSES[selected]||d;const source=spin&&ORIGINAL_WHIRLWIND_POSES[selected]?d.src:selected,img=barbarianArtImage(source);if(!img?.complete||!img.naturalWidth)return false;
 const elapsed=Math.max(0,Number(opt.elapsed)||0),progress=Math.max(0,Math.min(1,Number(opt.progress)||0)),step=Math.floor(elapsed*25+1e-7)%BARBARIAN_WHIRLWIND_FRAMES.length;
 const frame=spin?Math.min(d.frames-1,Math.min(3,Math.floor(elapsed*25+1e-7))):Math.min(d.frames-1,Math.floor(progress*d.frames));
 const angle=(opt.angle??90)+(spin?elapsed*25*45:0),angles=[135,225,315,45,90,180,270,0,112.5,157.5,202.5,247.5,292.5,337.5,22.5,67.5].slice(0,d.directions);let dir=0,best=Infinity;
 angles.forEach((a,i)=>{const delta=Math.abs(((angle-a+540)%360)-180);if(delta<best){dir=i;best=delta}});
 const scale=opt.spriteScale??.85;if(typeof drawOriginalUnitShadow==='function')drawOriginalUnitShadow(c,img,frame*d.cell,dir*d.cell,d.cell,d.anchorX,d.anchorY,x,y,scale);c.save();c.imageSmoothingEnabled=false;c.drawImage(img,frame*d.cell,dir*d.cell,d.cell,d.cell,Math.round(x-d.anchorX*scale),Math.round(y-d.anchorY*scale),d.cell*scale,d.cell*scale);c.restore();if(spin)drawNativeWhirlwindOverlay(c,x,y,elapsed,scale);return true;
}
function drawNativeWhirlwindOverlay(c,x,y,elapsed,scale){
 const d=ORIGINAL_WHIRLWIND_OVERLAY,img=barbarianArtImage(d.src);if(!img?.complete||!img.naturalWidth)return;
 const frame=Math.floor(elapsed*16+1e-7)%d.frames;c.save();c.imageSmoothingEnabled=false;c.globalCompositeOperation='source-over';c.globalAlpha=(Number.isFinite(c.globalAlpha)?c.globalAlpha:1)*.25;c.drawImage(img,frame*d.cell,0,d.cell,d.cell,Math.round(x-d.anchorX*scale),Math.round(y-d.anchorY*scale),d.cell*scale,d.cell*scale);c.restore();
}
function drawOriginalBarbarianWave(c,x,y,skill,opt={}){
 const key=skill==='War Cry'?'warcry':['Howl','Battle Cry','Shout','Battle Orders','Battle Command'].includes(skill)?'shout':null;if(!key)return false;
 const d=BARBARIAN_EFFECT_META[key],img=barbarianArtImage(d.src);if(!img?.complete||!img.naturalWidth)return false;
 const progress=Math.max(0,Math.min(1,Number(opt.progress)||0)),frame=Math.min(d.frames-1,Math.floor(progress*d.frames)),scale=opt.spriteScale??.8,radius=opt.radius??progress*100;
 const angles=[135,225,315,45,90,180,270,0,112.5,157.5,202.5,247.5,292.5,337.5,22.5,67.5,...Array.from({length:16},(_,i)=>(101.25+i*22.5)%360)];
 c.save();c.imageSmoothingEnabled=false;c.globalAlpha=opt.alpha??.8;c.globalCompositeOperation='screen';
 for(let direction=0;direction<d.directions;direction++){const a=angles[direction]*Math.PI/180,xx=x+Math.cos(a)*radius,yy=y+Math.sin(a)*radius*(opt.flatten??.5);c.drawImage(img,frame*d.cell,direction*d.cell,d.cell,d.cell,Math.round(xx-d.anchorX*scale),Math.round(yy-d.anchorY*scale),d.cell*scale,d.cell*scale)}
 c.restore();return true;
}
function preloadBarbarianSkillArt(weaponType='axe',offhand=false,mainItem=null,offhandItem=null){
 if(typeof ORIGINAL_WHIRLWIND_OVERLAY!=='undefined')barbarianArtImage(ORIGINAL_WHIRLWIND_OVERLAY.src);
 if(typeof ORIGINAL_PLAYER_META!=='undefined'){const states=(typeof originalNativePlayerStates==='function'?originalNativePlayerStates('Barbarian',weaponType,mainItem,offhandItem):null)||ORIGINAL_PLAYER_META.Barbarian[weaponType]||ORIGINAL_PLAYER_META.Barbarian.axe;for(const key of ['attack','cast']){const d=states[key];const selected=offhand&&d.shieldSrc?d.shieldSrc:d.src;barbarianArtImage(key==='attack'?(ORIGINAL_WHIRLWIND_POSES[selected]?.src||selected):selected)}}
 for(const d of Object.values(BARBARIAN_EFFECT_META))barbarianArtImage(d.src);
}
