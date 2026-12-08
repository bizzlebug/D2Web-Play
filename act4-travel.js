// Levels.txt gives explicit stair warp IDs for the City and River. A warp ID of -1
// between River and Sanctuary marks the physical bridge, handled through the edge join.
function configureAct4Travel(a) {
  const level=a.scene.travelLevel??act4PresetData.levels[a.levelId];
  for(const marker of a.scene.warps){
    const link=level.exits.find(e=>e.slot===marker.slot && e.warp>=0);
    if(!link)continue;
    const dest='zone'+link.target;
    // DRLGROOMTILE_AddWarp places a UNIT_TILE at marker*5 + LvlWarp.Offset.
    // Keep that anchor independent of the nearest place a player can stand.
    const warpAnchor={x:(marker.subtileX+link.offset[0])*a.navCell,y:(marker.subtileY+link.offset[1])*a.navCell};
    const p=nativeNearestFloor(a,warpAnchor,hero);
    a.exits.push({...p,type:'exit',native:true,to:dest,name:AREA_DEFS[dest].name,
      warpId:link.warp,warpAnchor,warpSelect:link.select,exitWalk:link.walk});
  }
  for(const object of a.scene.nativeObjects){
    if(object.type!==2)continue;
    const p={x:object.x*a.navCell,y:object.y*a.navCell};
    if([238,398].includes(object.id)&&level.waypoint<255){
      a.objects.push({...p,type:'waypoint',name:'Waypoint',objectId:object.id,nativeFloor:true,zone:a.id});
    }else if(a.levelId===103 && object.id===267){
      a.objects.push({...p,type:'stash',name:'Private Stash'});
    }else if(a.levelId===103 && object.id===345){
      a.decor.push({...p,kind:'fortress-fire'});
    }
  }
  if(a.levelId===103){
    const start=a.scene.hidden.find(t=>t.orientation===10 && ((t.raw>>>20)&63)===33);
    if(!start)throw Error('Missing Fortress.ds1 town start marker');
    a.spawn=nativeNearestFloor(a,{x:start.x*TILE,y:start.y*TILE},hero);
    a.type='town';
  }
}

const ACT4_CONTIGUOUS_GROUPS = [
  ['zone103','zone104','zone105','zone106'],
  ['zone107','zone108']
];
const act4SurfaceJobs=new WeakMap();
function* assembleAct4Surface(ids){
  for(const key of ids)world[key]??=makeArea(key);
  for(let i=1;i<ids.length;i++)pairNativeBorders(world[ids[i-1]],world[ids[i]],1);
  yield* assembleWalkGroup(ids);
  if(ids[0]==='zone103'){
    const town=world.zone103;
    town.seamRegion.townBounds={...town.regionOffset,width:town.scene.sizeX*TILE,height:town.scene.sizeY*TILE};
  }
}
function act4SurfaceJob(ids){
  let jobs=act4SurfaceJobs.get(world);
  if(!jobs){jobs=new Map();act4SurfaceJobs.set(world,jobs);}
  if(!jobs.has(ids))jobs.set(ids,assembleAct4Surface(ids));
  return jobs.get(ids);
}
function ensureAct4Surface(id){
  const ids=ACT4_CONTIGUOUS_GROUPS.find(group=>group.includes(id));
  if(!ids)return false;
  for(const step of act4SurfaceJob(ids)){}
  return true;
}
