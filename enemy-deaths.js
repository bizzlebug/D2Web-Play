const originalEnemyDeathImages={};
function originalDeathImage(def){if(!def||typeof Image==='undefined')return null;let image=originalEnemyDeathImages[def.src];if(!image){image=new Image();image.src=def.src;originalEnemyDeathImages[def.src]=image;}return image;}
function campaignDeathMode(name,baseId,mode){return populationEnemyArt(name,baseId)?.[mode]||(typeof CAMPAIGN_DEATH_ART!=="undefined"&&CAMPAIGN_DEATH_ART[baseId]?.[mode])||(mode==="death"?ORIGINAL_ENEMY_DEATHS:ORIGINAL_ENEMY_CORPSES)[name];}
function preloadOriginalEnemyDeath(name,baseId){const death=campaignDeathMode(name,baseId,"death");originalDeathImage(campaignDeathMode(name,baseId,"corpse"));for(const layer of ORIGINAL_ROGUE_DEATH_LAYERS[death?.src]||[])originalDeathImage(layer);return originalDeathImage(death);}
function enemyDeathDefinition(e){return campaignDeathMode(e.name,e.baseId,"death");}
function originalEnemyDeathFrame(e,at=clock){const def=enemyDeathDefinition(e);if(!def)return null;const elapsed=Math.max(0,at-(e.deathAt??at)),tick=Math.floor(elapsed*25+1e-7);return Math.min(def.finalCorpseFrame??def.frames-1,Math.floor(tick*def.rate/256));}
function originalEnemyDeathPose(e,at=clock){
 const death=enemyDeathDefinition(e),corpse=campaignDeathMode(e.name,e.baseId,"corpse");if(!death)return corpse?{def:corpse,frame:0,state:"DD"}:null;const tick=Math.floor(Math.max(0,at-(e.deathAt??at))*25+1e-7),end=shadowNativeAnimationSchedule(death.frames,death.rate).endTicks;
 return (e.deathAt===undefined||tick>=end)&&corpse?{def:corpse,frame:0,state:'DD'}:{def:death,frame:originalEnemyDeathFrame(e,at),state:'DT'};
}
function drawOriginalEnemyDeath(ctx,e,p){
 const pose=originalEnemyDeathPose(e);if(!pose)return false;const{def,frame}=pose,img=originalDeathImage(def);if(!img?.complete||!img.naturalWidth)return false;
 const angle=e.facingAngle??90,angles=[135,225,315,45,90,180,270,0];let dir=0,best=Infinity;angles.slice(0,def.directions).forEach((a,i)=>{const delta=Math.abs(((angle-a+540)%360)-180);if(delta<best){best=delta;dir=i;}});
 const scale=.8,layers=ORIGINAL_ROGUE_DEATH_LAYERS[def.src]||[{src:def.src,composite:originalEnemyComposite(e.name,e.baseId)}];
 const columns=def.columns||def.frames, sx=(frame%columns)*def.cell, sy=(dir*Math.ceil(def.frames/columns)+Math.floor(frame/columns))*def.cell;
 const parts=/^fingermage[1-5]$/.test(e.baseId)&&fingerMageLayers(def);
 if(parts&&!parts.every(i=>i.complete&&i.naturalWidth))return true;
 ctx.save();ctx.imageSmoothingEnabled=false;
 if(parts){
  for(const [i,image] of parts.entries()){ctx.globalCompositeOperation=i?'lighter':'source-over';ctx.drawImage(image,sx,sy,def.cell,def.cell,Math.round(p.x-def.anchorX*scale),Math.round(p.y-def.anchorY*scale),def.cell*scale,def.cell*scale);}
  ctx.restore();return true;
 }
 for(const layer of layers){const image=originalDeathImage(layer);if(!image?.complete||!image.naturalWidth)continue;ctx.globalCompositeOperation=layer.composite;ctx.drawImage(image,sx,sy,def.cell,def.cell,Math.round(p.x-def.anchorX*scale),Math.round(p.y-def.anchorY*scale),def.cell*scale,def.cell*scale);}
 ctx.restore();return true;
}
