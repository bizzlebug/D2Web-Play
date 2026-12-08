// COF directions are circular; DCC atlas rows use the native permuted direction order.
const ORIGINAL_COF_TO_DCC={4:[0,1,2,3],8:[4,0,5,1,6,2,7,3],16:[4,8,0,9,5,10,1,11,6,12,2,13,7,14,3,15]};
function equipmentCOFDirection(dccDirection,count){const index=ORIGINAL_COF_TO_DCC[count]?.indexOf(dccDirection);return index>=0?index:dccDirection;}
function originalEquipmentCode(v){return v?.code||ORIGINAL_ITEM_ART.names[String(v?.base||v?.name||'').toLowerCase()]||'';}
// Compose actual item graphics in the original per-frame COF layer order.
const originalEquipmentStateCache=new Map(),originalEquipmentPlans=new Map(),originalEquipmentImages=new Map(),originalEquipmentPartImages=new Map();
function originalEquipmentStates(name,states,main,off){
 if(!states)return states;
 const equipment=typeof hero!=='undefined'&&hero?.equipment&&main==hero.equipment.main?hero.equipment:{main,off};
 const key=name+'|'+Object.entries(equipment).filter(([,v])=>v).map(([k,v])=>k+':'+originalEquipmentCode(v)).sort().join('|')+'|'+states.idle?.src;
 if(originalEquipmentStateCache.has(key))return originalEquipmentStateCache.get(key);
 if(originalEquipmentStateCache.size>=8){originalEquipmentStateCache.clear();originalEquipmentPlans.clear();originalEquipmentImages.clear();}
 const result={};for(const [mode,d]of Object.entries(states)){
  const token={Amazon:'am',Sorceress:'so',Necromancer:'ne',Paladin:'pa',Barbarian:'ba',Druid:'dz',Assassin:'ai'}[name],path=d.cof?.path||('data/global/chars/'+token+'/cof/'+token+d.mode.toLowerCase()+d.weaponClass.toLowerCase()+'.cof'),cfg=ORIGINAL_EQUIPMENT_PARTS.configs[path.toLowerCase().replaceAll('\\','/')];if(!cfg){result[mode]=d;continue;}
  const body=ORIGINAL_EQUIPMENT_PARTS.items[originalEquipmentCode(equipment.body)]||{},mainGfx=ORIGINAL_EQUIPMENT_PARTS.items[originalEquipmentCode(main)]?.alternategfx?.toUpperCase(),offGfx=ORIGINAL_EQUIPMENT_PARTS.items[originalEquipmentCode(off)]?.alternategfx?.toUpperCase(),helmGfx=ORIGINAL_EQUIPMENT_PARTS.items[originalEquipmentCode(equipment.head)]?.alternategfx?.toUpperCase(),parts={};
  const armor={1:'Torso',2:'Legs',3:'rArm',4:'lArm',8:'rSPad',9:'lSPad'};
  for(const layer of cfg.layers){const n=layer.component;let gfx=n===0?helmGfx||'LIT':n===5?mainGfx:n===6?(off?.type==='weapon'?offGfx:mainGfx):n===7?(off?.type==='armor'?offGfx:null):['LIT','MED','HVY'][Number(body[armor[n]]||0)]||'LIT';if(!gfx)continue;const path=layer.files[gfx]||(![5,6,7].includes(n)?layer.files.LIT:null);if(path&&ORIGINAL_EQUIPMENT_PARTS.parts[path])parts[n]=ORIGINAL_EQUIPMENT_PARTS.parts[path];}
  const all=Object.values(parts);if(!all.length){result[mode]=d;continue;}const xmin=Math.min(...all.map(p=>p.xmin)),ymin=Math.min(...all.map(p=>p.ymin)),xmax=Math.max(...all.map(p=>p.xmin+p.width)),ymax=Math.max(...all.map(p=>p.ymin+p.height)),cell=Math.max(xmax-xmin+4,ymax-ymin+4),src='equipment:'+key+'|'+mode;
  result[mode]={...d,src,shieldSrc:null,cell,anchorX:2-xmin,anchorY:2-ymin,frames:cfg.frames,directions:cfg.directions};originalEquipmentPlans.set(src,{definition:result[mode],cfg,parts});
 }originalEquipmentStateCache.set(key,result);return result;
}
function originalEquipmentImage(src){
 if(typeof Image==='undefined')return null;
 if(originalEquipmentImages.has(src))return originalEquipmentImages.get(src);const plan=originalEquipmentPlans.get(src);if(!plan)return null;
 const layers={};let ready=true;for(const [n,p]of Object.entries(plan.parts)){let img=originalEquipmentPartImages.get(p.src);if(!img){img=new Image();img.crossOrigin="anonymous";img.src=p.src;originalEquipmentPartImages.set(p.src,img);}if(!img.complete||!img.naturalWidth)ready=false;layers[n]=img;}if(!ready)return null;
 const d=plan.definition,atlas=document.createElement('canvas');atlas.width=d.cell*d.frames;atlas.height=d.cell*d.directions;const c=atlas.getContext('2d');c.imageSmoothingEnabled=false;
 for(let dir=0;dir<d.directions;dir++)for(let frame=0;frame<d.frames;frame++)for(const n of plan.cfg.order[equipmentCOFDirection(dir,plan.cfg.directions)*d.frames+frame]){const p=plan.parts[n];if(!p)continue;c.drawImage(layers[n],frame%p.frames*p.width,dir%p.directions*p.height,p.width,p.height,frame*d.cell+d.anchorX+p.xmin,dir*d.cell+d.anchorY+p.ymin,p.width,p.height);}
 atlas.complete=true;atlas.naturalWidth=atlas.width;if(originalEquipmentImages.size>=12)originalEquipmentImages.delete(originalEquipmentImages.keys().next().value);originalEquipmentImages.set(src,atlas);return atlas;
}
