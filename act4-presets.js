// LvlTypes columns index the exact DT1 block selected by DRLG. Fortress.ds1 has an
// authored view retained here for its hand-verified roof-pop and fireplace artwork.
const ACT4_LEVELS = new Set([103,104,105,106,107,108]);
const ACT4_GENERATED_ART = new Set([104,105,106,107,108]);
let act4PresetRequest;
let act4PresetData;
let act4SeedCache;

function loadAct4Presets() {
  if (!act4PresetRequest) {
    const load = async (path, method) => {
      const response = await fetch(path);
      if (!response.ok) throw Error('Could not read '+path);
      return response[method]();
    };
    act4PresetRequest = Promise.all([
      load('act4-drlg-art.json','json'),
      load('act5-drlg.wasm','arrayBuffer').then(bytes=>WebAssembly.compile(bytes))
    ]).then(([art,module])=>{
      act4PresetData={art,module,levels:art.levels};
    }).catch(error=>{act4PresetRequest=undefined;throw error;});
  }
  return act4PresetRequest;
}

function act4PresetScene(level, seed) {
  seed=seed>>>0;
  const difficulty=act5Difficulty();
  if (!act4SeedCache || act4SeedCache.seed!==seed || act4SeedCache.difficulty!==difficulty) {
    const scenes=generatePresetMaps(act4PresetData,3,seed,difficulty,ACT4_GENERATED_ART,ACT4_LEVELS);
    installAct4Scenes(scenes,seed,difficulty);
  }
  return act4SeedCache.scenes.get(level);
}

function installAct4Scenes(scenes,seed,difficulty){
    for(const [id,scene] of scenes) {
      scene.nativeObjects=scene.objects;
      if(id===103) {
        const fortress=LATER_SCENES.Fortress;
        scene.source=fortress.source;
        scene.hidden=fortress.hidden;
        scene.tiles=fortress.tiles.filter(t=>t.x<scene.cols && t.y<scene.rows);
        scene.objects=fortress.objects;
      }
    }
  act4SeedCache={seed,difficulty,scenes};
}
