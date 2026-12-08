// Act V DS1 object indirection table from the installed LoD Game.exe.
// Values >= 150 in a DS1 carry an Objects.txt ID biased by 150.
const ACT5_OBJECT_PRESETS = [
  452,453,338,337,267,374,482,39,35,36,33,34,38,102,411,438,412,435,436,440,441,441,442,429,420,
  431,430,413,432,433,418,419,424,425,416,414,415,427,428,421,422,423,426,451,267,443,444,445,446,447,
  448,450,451,459,460,461,462,482,473,455,456,457,458,463,464,465,466,467,468,469,470,471,472,477,479,
  480,481,483,484,485,486,487,454,437,508,488,493,493,495,497,499,503,509,512,489,490,514,515,493,498,
  513,494,496,511,500,501,502,504,505,506,507,510,160,161,162,269,523,434,496,496,496,527,528,538,539,
  542,543,546,547,548,549,550,551,552,555,553,554,557,541,544,559,560,564,567,568,536,537,563,570,397
];

function act5ObjectId(object) {
  if (object.type !== 2) return null;
  return object.resolvedId ?? (object.id >= 150 ? object.id - 150 : ACT5_OBJECT_PRESETS[object.id]);
}

const ACT5_WAYPOINT_OBJECTS = new Set([429, 494, 496, 511, 539]);
const ACT5_LAVA_DESTINATIONS = new Map([[111,125],[112,126],[117,127],[125,111],[126,112],[127,117]]);

function addAct5PortalExit(a, point, target) {
  const landing = nativeNearestFloor(a,point);
  a.exits.push({...landing, type:'exit', native:true, redPortal:true, to:'zone' + target,
    name:ACT5_LEVEL_NAMES[act5PresetData.levels[target].nameKey]});
}

// OperateFunction70 opens the Throne side only after Baal withdraws.
function openAct5ChamberPortal(a) {
  if (a.levelId !== 131 || !a.act5BaalPortal || a.exits.some(e=>e.to==='zone132')) return;
  addAct5PortalExit(a,a.act5BaalPortal,132);
}

function configureAct5Travel(a) {
  const id = a.levelId, level = act5PresetData.levels[id];
  for (const warp of a.scene.warps) {
    const link = level.exits.find(exit => exit.slot === warp.slot);
    if (!link || !ACT5_PRESET_LEVELS.has(link.target)) continue;
    const pos = {x:(warp.subtileX ?? warp.x * 5) * a.navCell, y:(warp.subtileY ?? warp.y * 5) * a.navCell};
    a.exits.push({...nativeNearestFloor(a,pos), type:'exit', native:true, to:'zone' + link.target,
      name:ACT5_LEVEL_NAMES[act5PresetData.levels[link.target].nameKey], warpId:link.warp,
      warpTile:a.nativeTiles.find(tile=>tile.warpArt && tile.x===warp.x && tile.y===warp.y)});
  }
  for (const object of a.scene.objects) {
    const objectId = act5ObjectId(object);
    const pos = {x:object.x*a.navCell, y:object.y*a.navCell};
    if (level.waypoint >= 30 && level.waypoint <= 38 && ACT5_WAYPOINT_OBJECTS.has(objectId)) {
      a.objects.push({...pos, type:'waypoint', objectId, name:'Waypoint', nativeFloor:true});
      if (id === 109) a.spawn = nativeNearestFloor(a,pos);
    } else if (id === 109 && objectId === 267) {
      a.objects.push({...pos, type:'stash', name:'Your Private Stash'});
    } else if (id === 131 && objectId === 563) {
      a.act5BaalPortal = pos;
    } else if (objectId === 60 && ACT5_LAVA_DESTINATIONS.has(id)) {
      addAct5PortalExit(a,pos,ACT5_LAVA_DESTINATIONS.get(id));
    }
  }
  if (id === 132) {
    // LEVEL_WarpUnit selects start point 11 in the Chamber's DS1.
    const arrival = a.scene.hidden.find(t=>t.orientation===10 && ((t.raw>>>20)&63)===30 && ((t.raw>>>8)&255)===11);
    if (arrival) addAct5PortalExit(a,{x:arrival.x*TILE,y:arrival.y*TILE},131);
  }
  if (id >= 125 && id <= 127) {
    // The entrance room carries a start marker in its invisible wall layer.
    const marker = a.scene.hidden.find(t=>t.orientation===10 && ((t.raw>>>20)&63)===33);
    if (marker && !a.exits.length) {
      addAct5PortalExit(a,nativeNearestFloor(a,{x:marker.x*TILE,y:marker.y*TILE}),ACT5_LAVA_DESTINATIONS.get(id));
    }
  }
}

// Surface neighbours are placed by DRLG in one tile coordinate system.
// Intersect the actual walkable borders to choose a crossing for both areas.
function pairNativeBorders(left, right, depth=6, optional=false) {
  const box = a => {
    const {x,y} = a.scene.worldOrigin;
    return {x:x*5,y:y*5,w:(a.scene.sizeX ?? a.cols)*5,h:(a.scene.sizeY ?? a.rows)*5};
  };
  const a=box(left), b=box(right);
  const xJoin=a.x+a.w===b.x || b.x+b.w===a.x;
  const yJoin=a.y+a.h===b.y || b.y+b.h===a.y;
  if(optional&&!xJoin&&!yJoin)return false;
  if (!xJoin && !yJoin) throw Error('Disconnected native surface bounds '+left.id+' / '+right.id);
  const sides=xJoin?(a.x<b.x?['E','W']:['W','E']):(a.y<b.y?['S','N']:['N','S']);
  const begin=xJoin?Math.max(a.y,b.y):Math.max(a.x,b.x);
  const end=xJoin?Math.min(a.y+a.h,b.y+b.h):Math.min(a.x+a.w,b.x+b.w);
  const cell=(bounds,side,t,depth)=>({
    x:xJoin?(side==='W'?depth:bounds.w-1-depth):t-bounds.x,
    y:xJoin?t-bounds.y:(side==='N'?depth:bounds.h-1-depth)
  });
  let first=begin, bestStart, bestWidth=0;
  for(let t=begin;t<=end;t++){
    const open=t<end && [left,right].every((area,i)=>{
      for(let d=0;d<depth;d++){
        const {x,y}=cell(i?b:a,sides[i],t,d);
        if(area.navGrid[y*area.navCols+x]!==0)return false;
      }
      return true;
    });
    if(open)continue;
    if(t-first>bestWidth){bestStart=first;bestWidth=t-first;}
    first=t+1;
  }
  if(!bestWidth&&optional)return false;
  if(!bestWidth)throw Error('No common native walkable border '+left.id+' / '+right.id);
  [left,right].forEach((area,i)=>{
    const target=i?left:right, bounds=i?b:a, side=sides[i];
    const cross=cell(bounds,side,bestStart+Math.floor(bestWidth/2),0);
    const x=(xJoin?(side==='W'?0:bounds.w):cross.x+0.5)*area.navCell;
    const y=(xJoin?cross.y+0.5:(side==='N'?0:bounds.h))*area.navCell;
    area.exits.push({x,y,side,span:bestWidth*area.navCell,walk:true,native:true,type:'exit',
      to:target.id,name:target.name});
  });
}

const harrogathSurfaceJobs=new WeakMap();
function* assembleHarrogathSurface(ids){
  for(const key of ids)world[key]??=makeArea(key);
  for(let i=2;i<ids.length;i++)pairNativeBorders(world[ids[i-1]],world[ids[i]]);
  yield* assembleWalkGroup(ids);
  const town=world.zone109;
  town.seamRegion.townBounds={...town.regionOffset,width:town.scene.sizeX*TILE,height:town.scene.sizeY*TILE};
}
function harrogathSurfaceJob(){
  let job=harrogathSurfaceJobs.get(world);
  if(!job){
    const ids=['zone109','zone110'];
    for(const n of [111,112]){
      if(!ACT5_PRESET_LEVELS.has(n))break;
      ids.push('zone'+n);
    }
    job=assembleHarrogathSurface(ids);
    harrogathSurfaceJobs.set(world,job);
  }
  return job;
}
function ensureAct5Surface(id){
  if(!['zone109','zone110','zone111','zone112'].includes(id)||!ACT5_PRESET_LEVELS.has(Number(id.slice(4))))return false;
  for(const step of harrogathSurfaceJob()){}
  return true;
}

let harrogathPreparation;
function prepareHarrogath(){
  if(typeof Worker==='undefined'||!hero||world.zone109?.seamRegion?.townBounds)return null;
  const owner=world,character=hero,seed=hero.seed>>>0,difficulty=act5Difficulty();
  const current=()=>world===owner&&hero===character&&(hero.seed>>>0)===seed&&act5Difficulty()===difficulty;
  if(harrogathPreparation?.world===owner&&harrogathPreparation.seed===seed&&harrogathPreparation.difficulty===difficulty)return harrogathPreparation.promise;
  const step=()=>new Promise(resolve=>setTimeout(resolve,16));
  const prepare=async()=>{
    let atlas;
    await loadAct5Presets();
    if(!current())return;
    if(act5GeneratedCache?.seed!==seed||act5GeneratedCache.difficulty!==difficulty){
      const worker=new Worker('harrogath-worker.js');
      try{
        const maps=await new Promise((resolve,reject)=>{
          worker.onmessage=e=>e.data.error?reject(new Error(e.data.error)):resolve(e.data.maps);
          worker.onerror=e=>reject(new Error(e.message));
          worker.postMessage({seed,difficulty,module:act5PresetData.module});
        });
        if(!current())return;
        act5GeneratedCache={seed,difficulty,maps};
      }finally{worker.terminate();}
    }
    for(const id of ['zone109','zone110','zone111','zone112']){
      await step();
      if(!current()||owner.zone109?.seamRegion)return;
      try{owner[id]??=makeArea(id);}finally{if(area)areaDimensions(area);}
      if(id==='zone109'){
        atlas=stageWaypointAtlas(109,owner[id].nativeTiles.map(t=>t.src));
        for(const src of new Set(owner[id].nativeTiles.map(t=>t.src))){
          if(!src||nativeTileImages.has(src))continue;
          const image=new Image();image.src=src;nativeTileImages.set(src,image);
        }
      }
    }
    await step();
    if(!current())return;
    const job=harrogathSurfaceJob();
    while(current()){
      try{if(job.next().done)break;}finally{if(area)areaDimensions(area);}
      await step();
    }
    await atlas;
  };
  const entry={world:owner,seed,difficulty};
  entry.promise=prepare().catch(error=>console.warn('Harrogath preparation deferred to arrival',error)).finally(()=>{
    if(harrogathPreparation===entry)harrogathPreparation=null;
  });
  harrogathPreparation=entry;
  return entry.promise;
}
