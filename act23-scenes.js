const act23Scenes=new Map();
const stagedWaypointTiles=new Map();
const waypointAtlasJobs=new Map();
function stageWaypointAtlas(group,sources){
  if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined')return null;
  const paths=[...new Set(sources)].filter(src=>src&&!stagedWaypointTiles.has(src));
  if(!paths.length)return null;
  if(waypointAtlasJobs.has(group))return waypointAtlasJobs.get(group);
  const job=new Promise(resolve=>{
    let worker;
    try{worker=new Worker('waypoint-atlas-worker.js');}catch{resolve();return;}
    const finish=()=>{worker.terminate();resolve();};
    worker.onerror=worker.onmessageerror=finish;
    worker.onmessage=({data})=>{
      if(data.done||data.error){finish();return;}
      for(const [src,x,y,w,h] of data.entries)stagedWaypointTiles.set(src,{image:data.bitmap,x,y,w,h});
    };
    worker.postMessage(paths);
  }).finally(()=>waypointAtlasJobs.delete(group));
  waypointAtlasJobs.set(group,job);
  return job;
}
async function decodeCampaignTiles(sources){
  const paths=[...sources];
  async function decode(){
    while(paths.length){
      const src=paths.pop();
      let image=nativeTileImages.get(src);
      if(!image){image=new Image();image.decoding='async';image.src=src;nativeTileImages.set(src,image);}
      try{await image.decode();}
      catch(error){if(nativeTileImages.get(src)===image)nativeTileImages.delete(src);throw error;}
    }
  }
  await Promise.all(Array.from({length:Math.min(8,paths.length)},decode));
}
function prepareAct23(act){
  if(typeof Worker==='undefined'||!hero)return null;
  const seed=hero.seed>>>0,difficulty=act5Difficulty(),old=act23Scenes.get(act);
  if(old?.seed===seed&&old.difficulty===difficulty)return old.ready?null:old.promise;
  const entry={seed,difficulty,maps:new Map(),ready:false};
  act23Scenes.set(act,entry);
  entry.promise=new Promise((resolve,reject)=>{
    const worker=new Worker('act23-scenes-worker.js'),arrivalTiles=new Set();
    const atlas=act===4?stageWaypointAtlas(103,LATER_SCENES.Fortress.tiles.map(t=>t.src)):null;
    const atlases=[atlas];
    function fail(error){worker.terminate();if(act23Scenes.get(act)===entry)act23Scenes.delete(act);reject(error);}
    worker.onerror=e=>fail(new Error(e.message));
    worker.onmessage=({data})=>{
      if(data.error)return fail(Error(data.error));
      if(data.done){
        worker.terminate();
        if(act===4&&act23Scenes.get(act)===entry)installAct4Scenes(entry.maps,seed,difficulty);
        Promise.all([...atlases,decodeCampaignTiles(arrivalTiles)]).then(()=>{entry.ready=true;resolve();},fail);return;
      }
      if(data.id===40||data.id===75){
        const towns=D2_DATA.MonStats;
        for(const unit of data.scene.objects)if(unit.type===1)unit.resolvedPlace=towns.find(r=>Number(r.hcIdx)===unit.id)?.Id;
        const authored=data.id===40?D2_ACT2_TOWN_SCENE:ACT2_CAMPAIGN_SCENES[ACT2_LEVELS.docks.preset];
        const source=data.scene.rooms.find(r=>r.ds1)?.ds1;
        if(authored?.source?.toLowerCase().endsWith(source?.toLowerCase())){
          for(const field of ['tiles','hidden','groups','paths'])if(authored[field])data.scene[field]=authored[field];
        }
      }
      entry.maps.set(data.id,data.scene);
      if([40,47,48,49,75,103].includes(data.id)){
        const tiles=data.id===103?LATER_SCENES.Fortress.tiles:data.scene.tiles;
        for(const t of tiles)if(t.src)arrivalTiles.add(t.src);
        if(data.id===40||data.id===75)atlases.push(stageWaypointAtlas(data.id,tiles.map(t=>t.src)));
      }
    };
    worker.postMessage({act,seed,difficulty,objects:act===2?D2_ACT2_OBJECT_COLLISION:null});
  });
  return entry.promise;
}
function act23LevelId(id){
  return ({lut:40,sewer1:47,sewer2:48,sewer3:49,docks:75})[id]??AREA_DEFS[id]?.levelId;
}
function act23Scene(id){
  const n=act23LevelId(id),act=AREA_DEFS[id]?.act;
  if(act!==2&&act!==3)return;
  const entry=act23Scenes.get(act);
  if(entry?.seed!==(hero?.seed>>>0)||!entry.ready||entry.difficulty!==act5Difficulty())return;
  return entry.maps.get(n);
}

// Build the next chapter and the sewer landings while the player is still in the approach area.
async function prepareCampaignAreas(act,ids){
  if(typeof Worker==='undefined')return;
  const character=hero,owner=world,seed=hero.seed,difficulty=act5Difficulty();
  const active=()=>hero===character&&world===owner&&hero.seed===seed&&act5Difficulty()===difficulty;
  await prepareAct23(act);
  for(const id of ids){
    await new Promise(resolve=>setTimeout(resolve,16));
    if(!active())return;
    if(owner[id])continue;
    try{owner[id]=makeArea(id);}finally{if(area)areaDimensions(area);}
  }
  if(act===4&&active()){
    const job=act4SurfaceJob(ids);
    while(active()){
      try{if(job.next().done)break;}finally{if(area)areaDimensions(area);}
      await new Promise(resolve=>setTimeout(resolve,16));
    }
  }
}
