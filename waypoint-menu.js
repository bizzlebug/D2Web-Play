// Original WaygateBackground layout, D2Client row table and 16px bitmap labels.
const ORIGINAL_WAYPOINT_ROWS=[{icon:59,text:68,hit:60},{icon:95,text:103,hit:96},{icon:131,text:138,hit:132},{icon:167,text:173,hit:168},{icon:204,text:208,hit:205},{icon:240,text:243,hit:241},{icon:276,text:278,hit:277},{icon:312,text:313,hit:313},{icon:348,text:348,hit:349}];
let waypointRequest=0;
function originalWaypointMenu(act=null){
 waypointRequest++;
 if(hero.waypoints.includes('zone109'))prepareHarrogath();
 if(act===null)playGameSound('waypoint_open');
 const selectedAct=act??(AREA_DEFS[areaId]?.act||1),waypoints=typeof D2_WAYPOINTS_BY_ACT==='undefined'?WAYPOINTS:D2_WAYPOINTS_BY_ACT[selectedAct-1];
 panel('Waypoints',`<nav class="waygate-tabs" aria-label="Acts">${[0,1,2,3,4].map(i=>`<button class="waygate-act" style="left:${[5,67,129,191,253][i]/3.2}%;background-image:url('assets/ui/waypoint/expwaygatetabs-${i*2+(selectedAct===i+1?0:1)}.png')" aria-label="Act ${['I','II','III','IV','V'][i]}" aria-selected="${selectedAct===i+1}" data-waypoint-act="${i+1}" ${i===4&&!hero.waypoints.includes('zone109')||i===3&&!hero.waypoints.includes('zone103')||i===2&&!hero.waypoints.includes('docks')||i===1&&!hero.waypoints.includes('lut')?'disabled':''}></button>`).join('')}</nav>${waypoints.map((id,i)=>{const row=ORIGINAL_WAYPOINT_ROWS[i],active=hero.waypoints.includes(id)&&(selectedAct!==5||ACT5_PRESET_LEVELS.has(AREA_DEFS[id].levelId)),current=id===areaId;return `<div class="waygate-row ${active?'activated':'inactive'} ${current?'current':''}"><span class="waygate-symbol" style="top:${row.icon/3.2}cqw;background-image:${active?"url('assets/ui/waypoint/waygateicons-"+(current?0:3)+".png')":'none'}"></span><span class="waygate-name" style="top:${row.text/3.2}cqw">${originalBitmapText(AREA_DEFS[id].name,16)}</span><button data-wp="${id}" style="top:${row.hit/3.2}cqw" aria-label="${esc(AREA_DEFS[id].name)}${current?', current location':active?'':', not activated'}" ${!active||current?'disabled':''}></button></div>`}).join('')}<button class="waygate-close" aria-label="Close waypoint menu"></button>`,'original-waygate');panelKind='waypoint';
 $$('[data-wp]').forEach(b=>b.onclick=()=>travelOriginalWaypoint(b.dataset.wp));for(const b of $$('[data-waypoint-act]'))b.onclick=()=>originalWaypointMenu(Number(b.dataset.waypointAct));$('.waygate-close').onclick=closePanel;scaleOriginalWaypointMenu();
}
function scaleOriginalWaypointMenu(){const panel=document.querySelector('.original-waygate');if(panel)panel.style.setProperty('--waygate-scale',(panel.clientWidth||320)/320);}
addEventListener('resize',scaleOriginalWaypointMenu);
function travelOriginalWaypoint(id,prepared=false){
 const destination=AREA_DEFS[id];
 if(!destination||!WAYPOINTS.includes(id)||!hero.waypoints.includes(id)||id===areaId)return false;
 if(destination.act===5&&!ACT5_PRESET_LEVELS.has(destination.levelId))return false;
 const request=++waypointRequest;
 const coldFortress=id==='zone103' && !prepared && typeof Worker!=='undefined' && !world.zone103?.seamRegion?.townBounds;
 const maps=(coldFortress&&prepareCampaignAreas(4,ACT4_CONTIGUOUS_GROUPS[0]))||(id==='zone109'&&!prepared&&prepareHarrogath())||pendingCampaignMaps(destination.act);
 if(maps){
  const traveler=hero,source=area,view=screen,menu=panelKind;
  const stillHere=()=>request===waypointRequest&&hero===traveler&&area===source&&screen===view&&panelKind===menu;
  return maps.then(()=>stillHere()&&travelOriginalWaypoint(id,true),error=>{
   console.error(error);
   if(stillHere())tell('Unable to load '+destination.name+'. Select the waypoint to try again.');
   return false;
  });
 }
 closePanel();enterArea(id,null);playGameSound('sorceress_teleport');
 const waypoint=area.objects.find(o=>o.type==='waypoint'&&(!area.seamRegion||o.zone===id));
 if(waypoint){
  const arrival={x:waypoint.x+TILE/5,y:waypoint.y+TILE/5};
  const p=area.act>=4?nativeNearestFloor(area,arrival,hero,false):nearestFloor(area,arrival);
  hero.x=p.x;hero.y=p.y;path=[];reveal();save();
 }
 return true;
}
