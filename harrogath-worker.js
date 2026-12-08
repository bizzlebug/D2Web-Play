importScripts('act5-presets.js');
self.onmessage=async({data:{seed,difficulty,module}})=>{
  try{
    const read=async file=>{
      const response=await fetch(file);
      if(!response.ok)throw Error(file+' returned '+response.status);
      return response.json();
    };
    const [levels,art]=await Promise.all([read('act5-map-records.json'),read('act5-drlg-art.json')]);
    const maps=generatePresetMaps({levels,art,module},4,seed,difficulty,ACT5_GENERATED);
    self.postMessage({maps},Array.from(maps.values()).filter(m=>m.collisionFlags).map(m=>m.collisionFlags.buffer));
  }catch(error){self.postMessage({error:error.message});}
};
