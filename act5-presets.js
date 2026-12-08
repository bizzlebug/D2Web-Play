const ACT5_LEVEL_NAMES = {
  "Harrogath": "Harrogath",
  "Bloody Foothills": "Bloody Foothills",
  "Rigid Highlands": "Frigid Highlands",
  "Arreat Plateau": "Arreat Plateau",
  "Crystalized Cavern Level 1": "Crystalline Passage",
  "Cellar of Pity": "Frozen River",
  "Crystalized Cavern Level 2": "Glacial Trail",
  "Echo Chamber": "Drifter Cavern",
  "Tundra Wastelands": "Frozen Tundra",
  "Glacial Caves Level 1": "The Ancients' Way",
  "Glacial Caves Level 2": "Icy Cellar",
  "Rocky Summit": "Arreat Summit",
  "Nihlathaks Temple": "Nihlathak's Temple",
  "Halls of Anguish": "Halls of Anguish",
  "Halls of Death's Calling": "Halls of Pain",
  "Halls of Vaught": "Halls of Vaught",
  "Hell1": "Abaddon",
  "Hell2": "Pit of Acheron",
  "Hell3": "Infernal Pit",
  "The Worldstone Keep Level 1": "Worldstone Keep Level 1",
  "The Worldstone Keep Level 2": "Worldstone Keep Level 2",
  "The Worldstone Keep Level 3": "Worldstone Keep Level 3",
  "Throne of Destruction": "Throne of Destruction",
  "The Worldstone Chamber": "The Worldstone Chamber"
};
const ACT5_PRESET_LEVELS = new Set(Array.from({length:24}, (_,i)=>109+i));
let act5PresetData;
let act5PresetRequest;

function loadAct5Presets() {
  if (!act5PresetRequest) {
    const read = async file => {
      const response = await fetch(file);
      if (!response.ok) throw new Error(file + ' returned ' + response.status);
      return response.json();
    };
    act5PresetRequest = Promise.all([
      read('act5-map-records.json'), read('act5-preset-scenes.json'), read('act5-siege-scenes.json'), read('act5-ice-branches.json'), read('act5-lava-rooms.json'), read('act5-drlg-art.json'),
      fetch('act5-drlg.wasm').then(async response => {
        if (!response.ok) throw new Error('Failed to load the Act V generator');
        return WebAssembly.compile(await response.arrayBuffer());
      })
    ]).then(([levels, pack, siege, ice, lava, art, module]) => {
      const scenesByPath = new Map(Object.values(pack.scenes).map(scene => [scene.source.toLowerCase(), scene]));
      const fixedRooms = new Map();
      for (const id of ACT5_PRESET_LEVELS) {
        const presets = levels[id].presets;
        if (presets.length) {
          if (presets.length !== 1) throw new Error('Ambiguous fixed Act V preset for level ' + id);
          const preset = presets[0];
          const variants = preset.files.map(file => {
            const scene = scenesByPath.get(file.toLowerCase());
            if (!scene) throw new Error('Missing Act V preset ' + preset.id + ' file ' + file);
            return scene;
          });
          fixedRooms.set(id, {presetId: preset.id, variants});
        }
        const record = levels[id];
        AREA_DEFS['zone' + id] = {...AREA_DEFS['zone' + id], act: 5, levelId: id, name: ACT5_LEVEL_NAMES[record.nameKey]};
      }
      act5PresetData = {fixedRooms, definitions: pack.tileDefinitions, levels, siege, ice, lava, art, module};
    }).catch(error => {
      act5PresetRequest = undefined;
      throw error;
    });
  }
  return act5PresetRequest;
}

// DRLG_AllocDrlg rolls the act start seed; DRLG_AllocLevel reseeds
// with startSeed + levelId before DRLGPRESET_InitLevelData picks a file.
// Each InitLowSeed resets the high word to 666.
function act5PresetFileIndex(seed, levelId, fileCount) {
  const firstRoll = low => (Math.imul(low, 0x6ac690c5) + 666) >>> 0;
  const startSeed = firstRoll(seed);
  return firstRoll(startSeed + levelId) % fileCount;
}

function act5SeedRoll(seed) {
  let low = BigInt(seed >>> 0), high = 666n;
  return () => {
    const next = low * 0x6ac690c5n + high;
    high = next >> 32n;
    low = BigInt.asUintN(32, next);
    return Number(low);
  };
}

function act5LavaScene(id, seed) {
  const {scenes, tileDefinitions} = act5PresetData.lava;
  const start = (Math.imul(seed, 0x6ac690c5) + 666) >>> 0;
  const levelRoll = act5SeedRoll(start + id);
  const roomRoll = act5SeedRoll(levelRoll());
  roomRoll();
  const choice = roomRoll() & 3;
  const horizontal = choice >= 2;
  const firstVariant = choice === 1 || choice === 2;
  const first = (horizontal ? 'LavaE' : 'LavaS') + (firstVariant ? '2' : '');
  const last = (horizontal ? 'LavaW' : 'LavaN') + (firstVariant ? '' : '2');

  // Allocate both ends, then try eight surrounding rooms per corridor piece.
  for (let i = 0; i < 2 + 3 * 8; i++) levelRoll();
  // Twelve lava borders and the two ends precede the middle in the room list.
  // Each consumes a file roll and nine 8x8 room allocations.
  for (let room = 0; room < 14; room++) {
    levelRoll();
    for (let subtileRoom = 0; subtileRoom < 9; subtileRoom++) levelRoll();
  }
  levelRoll();
  const middleVariant = (levelRoll() + 1) % 2;
  const middle = (horizontal ? 'LavaEW' : 'LavaNS') + (middleVariant ? '2' : '');
  const path = [first, middle, last];
  const parts = [];
  for (let row = 0; row < (horizontal ? 3 : 5); row++) {
    for (let col = 0; col < (horizontal ? 5 : 3); col++) {
      const along = horizontal ? col : row, across = horizontal ? row : col;
      const key = across === 1 && along >= 1 && along <= 3 ? path[along - 1] : 'LavaX';
      const source = scenes[key];
      const tiles = source.tiles.filter(([x,y]) => (x < source.sizeX || col === (horizontal ? 4 : 2)) && (y < source.sizeY || row === (horizontal ? 2 : 4)))
        .map(([x,y,index]) => ({...tileDefinitions[index], x, y}));
      parts.push({x:col * source.sizeX, y:row * source.sizeY,
        scene:{...source, cols:source.sizeX, rows:source.sizeY, tiles}});
    }
  }
  return mergeNativeScenes(parts, 'zone' + id);
}

const ACT5_GENERATED = new Set([111,112,113,115,117,118,122,123,128,129,130]);
let act5GeneratedCache;
function act5SeededMaps(seed, difficulty) {
  if (act5GeneratedCache?.seed === seed && act5GeneratedCache.difficulty === difficulty) return act5GeneratedCache.maps;
  const maps = generatePresetMaps(act5PresetData, 4, seed, difficulty, ACT5_GENERATED);
  act5GeneratedCache={seed,difficulty,maps};
  return maps;
}

function generatePresetMaps(pack, actIndex, seed, difficulty, tileLevels, collisionLevels=tileLevels) {
  const {module, art, levels} = pack;
  const lib = new WebAssembly.Instance(module).exports;
  const ctx = lib.d2drlg_ctx_create();
  if (!ctx) throw new Error('Failed to initialize the native level tables');
  const act = lib.d2drlg_gen_act(ctx, seed, difficulty, actIndex);
  if (!act) {lib.d2drlg_ctx_destroy(ctx);throw new Error('Failed to generate act '+(actIndex+1)+' seed '+seed);}
  const maps = new Map(), scratch = lib.d2web_scratch();
  const i32 = (ptr, length) => new Int32Array(lib.memory.buffer, ptr, length);
  try {
    for (let i=0; i<lib.d2drlg_act_level_count(act); i++) {
      const id = lib.d2drlg_act_level_id(act, i);
      if (!levels[id]) continue;
      lib.d2drlg_act_level_origin(act, i, scratch, scratch+4);
      const [x,y] = i32(scratch,2);
      lib.d2drlg_act_level_size(act, i, scratch, scratch+4);
      const [cols,rows] = i32(scratch,2);
      const scene = {cols,rows,sizeX:cols,sizeY:rows, worldOrigin:{x,y}, tiles:[], objects:[], rooms:[], warps:[], adjacents:[], hidden:[], paths:[], groups:[], unresolved:[]};
      maps.set(id,scene);
      const n = lib.d2drlg_act_level_presets(act,i,scratch,32768);
      if (n<0 || n>32768) throw new Error('Invalid preset count '+n);
      const units=i32(scratch,n*4);
      for(let j=0;j<units.length;j+=4){
        const type=units[j], objectId=units[j+1];
        scene.objects.push({type,id:objectId,resolvedId:objectId,x:units[j+2],y:units[j+3]});
      }
      const m = lib.d2drlg_act_level_adjacents(act,i,scratch,32768);
      if(m<0 || m>32768) throw new Error('Invalid adjacency count '+m);
      const links=i32(scratch,m*3);
      for(let j=0;j<links.length;j+=3)scene.adjacents.push({levelId:links[j],x:links[j+1],y:links[j+2]});
      if(collisionLevels.has(id)){
        const count=lib.d2drlg_act_level_collision(act,i,scratch+8,1048576,scratch,scratch+4);
        const [width,height]=i32(scratch,2);
        if(count!==width*height || width!==cols*5 || height!==rows*5 || count>1048576) throw new Error('Invalid collision dimensions '+id);
        scene.collisionFlags=new Uint16Array(lib.memory.buffer,scratch+8,count).slice();
      }
    }
    const seen=new Set(), rooms=i32(lib.d2web_rooms(),lib.d2web_room_count()*9);
    for(let i=0;i<rooms.length;i+=9){
      const id=rooms[i], scene=maps.get(id);
      if(!scene)continue;
      const x=rooms[i+1], y=rooms[i+2], width=rooms[i+3], height=rooms[i+4], presetId=rooms[i+5], fileIndex=rooms[i+6], ox=rooms[i+7], oy=rooms[i+8];
      const variant=art.presets[presetId]?.[fileIndex];
      if(presetId && !variant)throw new Error('Missing LvlPrest '+presetId+' file '+fileIndex+' in area '+id);
      scene.rooms.push({x,y,width,height,presetId,fileIndex,ds1:variant?.source,ds1X:ox,ds1Y:oy});
      const key=[id,ox,oy,presetId,fileIndex].join(',');
      if(!variant || seen.has(key))continue;
      seen.add(key);
      for(const [slot,wx,wy] of variant.warps){
        scene.warps.push({slot,x:ox+wx,y:oy+wy,subtileX:(ox+wx)*5,subtileY:(oy+wy)*5});
      }
    }
    const tiles=i32(lib.d2web_tiles(),lib.d2web_tile_count()*5);
    for(let i=0;i<tiles.length;i+=5){
      const id=tiles[i];
      if(!tileLevels.has(id))continue;
      const scene=maps.get(id), x=tiles[i+1], y=tiles[i+2];
      // DS1 grids carry a final row and column of drawable perimeter tiles.
      if(x<0 || y<0 || x>scene.cols || y>scene.rows || (actIndex!==4&&(x===scene.cols||y===scene.rows)))continue;
      const file=levels[id].tilesets[tiles[i+3]]?.toLowerCase(), tile=art.tilesets[file]?.[tiles[i+4]];
      if(!tile)throw new Error('Missing DT1 '+file+' entry '+tiles[i+4]+' in area '+id);
      const [src,dx,dy,width,height,orientation,main,sub,flags,frameSet]=tile;
      const rendered={x,y,src,dx,dy,width,height,orientation,main,sub,flags,layer:orientation===0?'floor0':orientation===13?'shadow':'wall0'};
      if(frameSet!=null)rendered.lavaFrames=art.animations[frameSet];
      if(id>=104 && id<=106 && file==='act4/mesa/dist_wall.dt1')rendered.distantMesa=true;
      scene.tiles.push(rendered);
    }
    if(actIndex===3)for(const id of [104,105,106]){
      const scene=maps.get(id);
      if(scene?.collisionFlags)prepareMesaGround(scene);
    }
  } finally {lib.d2drlg_act_free(act);lib.d2drlg_ctx_destroy(ctx);}
  return maps;
}

// Mesa border presets can emit a default floor at their origin, even in the void.
function prepareMesaGround(scene){
  const {cols,rows,collisionFlags}=scene,land=new Uint8Array(cols*rows);
  for(const t of scene.tiles){
    if(t.orientation!==0)continue;
    for(let sy=0;sy<5&&!land[t.y*cols+t.x];sy++){
      const start=(t.y*5+sy)*cols*5+t.x*5;
      for(let sx=0;sx<5;sx++)if(!(collisionFlags[start+sx]&1)){land[t.y*cols+t.x]=1;break;}
    }
  }
  scene.tiles=scene.tiles.filter(t=>{
    if(!t.distantMesa && !(t.orientation===0&&t.main===10&&t.sub===0))return true;
    for(let y=Math.max(0,t.y-1);y<=Math.min(rows-1,t.y+1);y++)
      for(let x=Math.max(0,t.x-1);x<=Math.min(cols-1,t.x+1);x++)if((t.distantMesa||x===t.x||y===t.y)&&land[y*cols+x])return true;
    return false;
  });
  // Below-floor cliff faces must be painted before the walkable surface.
  const cliff=t=>t.orientation>=16&&t.orientation<=19;
  scene.tiles.sort((a,b)=>Number(cliff(b))-Number(cliff(a))||
    (cliff(a)&&cliff(b)?a.x+a.y-b.x-b.y:0));
}

function act5PresetScene(id,seed){
  const generated=act5SeededMaps(seed>>>0,act5Difficulty()).get(id);
  if(ACT5_GENERATED.has(id))return generated;
  return {...act5AuthoredScene(id,seed),worldOrigin:generated.worldOrigin,adjacents:generated.adjacents,rooms:generated.rooms,nativeObjects:generated.objects};
}

function act5AuthoredScene(id, seed) {
  if (id >= 125 && id <= 127) return act5LavaScene(id, seed);
  if ([114, 116, 119].includes(id)) {
    const {groups, scenes, tileDefinitions} = act5PresetData.ice;
    const start = (Math.imul(seed, 0x6ac690c5) + 666) >>> 0;
    const roll = act5SeedRoll(start + id);
    roll(); // DRLGROOM_AllocRoomEx initializes the room seed.
    const family = id === 114 ? (roll() & 1 ? 'River A' : 'River B') :
      (id === 116 ? 'Pool A' : 'Pool B');
    const files = groups['Act 5 - Ice ' + family];
    const scene = scenes[files[roll() % files.length]];
    return {...scene, tiles: scene.tiles.map(([x, y, i]) => ({...tileDefinitions[i], x, y}))};
  }
  if (id === 110) {
    const {placements, scenes, tileDefinitions} = act5PresetData.siege;
    const parts = placements.map(([key, x]) => {
      const strip = scenes[key];
      const tiles = strip.tiles.map(([x, y, index]) => ({...tileDefinitions[index], x, y}));
      return {x, y: 0, scene: {...strip, tiles}};
    });
    return mergeNativeScenes(parts, 'Bloody Foothills');
  }
  const {presetId, variants} = act5PresetData.fixedRooms.get(id);
  const fileIndex = act5PresetFileIndex(seed, id, variants.length);
  const scene = variants[fileIndex];
  const tiles = scene.tiles.map(([x, y, index]) => ({
    ...act5PresetData.definitions[index], x, y
  }));
  return {...scene, presetId, fileIndex, tiles};
}

const ACT5_WAYPOINT_ROWS = [
  [
    30,
    109,
    "Harrogath"
  ],
  [
    31,
    111,
    "Rigid Highlands"
  ],
  [
    32,
    112,
    "Arreat Plateau"
  ],
  [
    33,
    113,
    "Crystalized Cavern Level 1"
  ],
  [
    34,
    115,
    "Crystalized Cavern Level 2"
  ],
  [
    35,
    123,
    "Halls of Death's Calling"
  ],
  [
    36,
    117,
    "Tundra Wastelands"
  ],
  [
    37,
    118,
    "Glacial Caves Level 1"
  ],
  [
    38,
    129,
    "The Worldstone Keep Level 2"
  ]
];

function registerAct5Waypoints() {
  D2_WAYPOINTS_BY_ACT[4] = ACT5_WAYPOINT_ROWS.map(([, levelId, nameKey]) => {
    const id = 'zone' + levelId;
    AREA_DEFS[id] = {...AREA_DEFS[id], levelId, act: 5, name: ACT5_LEVEL_NAMES[nameKey], wp: true};
    WAYPOINTS.push(id);
    return id;
  });
}

// Levels.txt waypoint indices in the five-byte expansion waypoint field.
const CAMPAIGN_WAYPOINT_BITS = [[27,103], [28,106], [29,107], ...ACT5_WAYPOINT_ROWS];
const expansionWaypointEntries=[
  ...['lut','sewer2','hills','halls2','oasis','lost','palace1','arcane','canyon',
      'docks','zone76','zone77','zone78','zone79','zone80','zone81','zone83','zone101'].map((id,i)=>[9+i,id]),
  ...CAMPAIGN_WAYPOINT_BITS.map(([bit,level])=>[bit,'zone'+level])
];


// Each expansion difficulty has its own five-byte waypoint field. Keep the
// active list and waypointBits for existing menus, exporters and older saves.
function syncFirstActProgress(character,difficulty){
 const keys=['quests','cain','cainRescueGreetingHeard','scrollStage','stones','malus','imbue','respec','andarielQuestLoot','physicalMalus','physicalInifuss','visited','explored','questCompletionSeen','currentAct'];
 const bank=character.firstActProgress??={},previous=character.progressDifficulty??character.waypointDifficulty??difficulty;
 // Older saves stored the active journals directly on the character. Record
 // their owning difficulty before switching, even if a journal has never opened.
 character.actQuests??={};
 const later=character.campaignQuestDifficulties??={};
 for(const [act,key] of [[2,'act2Flags'],[3,'laterFlags'],[5,'act5Flags']]){
  const states=later[act]??={};
  states[previous]??={journal:character.actQuests[act]||Array(6).fill(0),flags:character[key]||{}};
  const entry=states[difficulty]??={journal:Array(6).fill(0),flags:{}};
  character.actQuests[act]=entry.journal;
  character[key]=entry.flags;
 }
 const fourth=character.act4DifficultyState??={};
 fourth[previous]??={quests:character.actQuests[4]||[0,0,0],flags:character.act4Flags||{stonePlaced:!!later[3][previous].flags.stonePlaced}};
 const entry=fourth[difficulty]??={quests:[0,0,0],flags:{}};
 character.actQuests[4]=entry.quests;
 character.act4Flags=entry.flags;
 bank[previous]=Object.fromEntries(keys.filter(key=>character[key]!==undefined).map(key=>[key,character[key]]));
 if(previous!==difficulty){
  const next=bank[difficulty]||{quests:Array(6).fill(0),stones:[],visited:['camp'],explored:{},scrollStage:0,currentAct:1};
  for(const key of keys){if(key in next)character[key]=next[key];else delete character[key];}
 }
 character.progressDifficulty=difficulty;
}
function readCampaignWaypointBits(character) {
  syncFirstActProgress(character,act5Difficulty(character));
  const campaignWaypoints=[...ACT1_WAYPOINTS.map((id,bit)=>[bit,id]),...expansionWaypointEntries];
  const difficulty=act5Difficulty(character),previous=character.waypointDifficulty;
  const emptyBits=()=>[0,0,0,0,0];
  character.waypoints??=[];
  if(!character.waypointBitsByDifficulty){
    const bank=[emptyBits(),emptyBits(),emptyBits()];
    bank[difficulty]=Array.from({length:5},(_,i)=>character.waypointBits?.[i]&255);
    character.waypointBitsByDifficulty=bank;
  }
  const bank=character.waypointBitsByDifficulty;
  const switching=previous!=null && previous!==difficulty;
  // A freshly activated waypoint can precede a save or a difficulty change.
  const old=bank[switching?previous:difficulty]??=emptyBits();
  for(const [bit,id] of campaignWaypoints){
    if(character.waypoints.includes(id))old[bit>>3]|=1<<(bit%8);
  }
  if(switching){
    const ids=new Set(campaignWaypoints.map(([,id])=>id));
    character.waypoints=character.waypoints.filter(id=>!ids.has(id));
  }
  const bits=bank[difficulty]??=emptyBits();
  for(const [bit,id] of campaignWaypoints){
    if((bits[bit>>3]&(1<<(bit%8)))&&!character.waypoints.includes(id))character.waypoints.push(id);
  }
  character.waypointDifficulty=difficulty;
  character.waypointBits=bits;
  return character;
}
function writeCampaignWaypointBits(character){
  readCampaignWaypointBits(character);
}
