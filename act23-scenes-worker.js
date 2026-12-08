importScripts('act5-presets.js','actor-collision.js','act5-travel.js');

// Trim the unused part of each 200-tile maze allocation before transferring collision.
function trimMaze(s){
  if(s.cols!==200 && s.rows!==200)return;
  const left=Math.min(...s.rooms.map(r=>r.x)),top=Math.min(...s.rooms.map(r=>r.y));
  const width=Math.max(...s.rooms.map(r=>r.x+r.width))-left,height=Math.max(...s.rooms.map(r=>r.y+r.height))-top;
  if(left<0||top<0||left+width>s.cols||top+height>s.rows||width<=0||height<=0)return;
  const stride=s.cols*5,w=width*5,flags=new Uint16Array(w*height*5);
  for(let y=0;y<height*5;y++){const start=(top*5+y)*stride+left*5;flags.set(s.collisionFlags.subarray(start,start+w),y*w);}
  s.collisionFlags=flags;
  for(const t of s.tiles){t.x-=left;t.y-=top;}
  for(const r of s.rooms){r.x-=left;r.y-=top;if(r.ds1){r.ds1X-=left;r.ds1Y-=top;}}
  for(const o of s.objects){o.x-=left*5;o.y-=top*5;}
  for(const w of s.warps){w.x-=left;w.y-=top;w.subtileX-=left*5;w.subtileY-=top*5;}
  s.worldOrigin.x+=left;s.worldOrigin.y+=top;
  s.cols=s.sizeX=width;s.rows=s.sizeY=height;
}
self.onmessage=async({data:{act,seed,difficulty,objects}})=>{
  try{
    const read=async(file,method)=>{const r=await fetch(file);if(!r.ok)throw Error(file+' '+r.status);return r[method]();};
    const [art,module]=await Promise.all([read('act'+act+'-drlg-art.json','json'),read('act5-drlg.wasm','arrayBuffer').then(WebAssembly.compile)]);
    const levels=art.levels,ids=new Set(Object.keys(levels).map(Number));
    const scenes=generatePresetMaps({art,module,levels},act-1,seed,difficulty,act===4?new Set([...ids].filter(id=>id!==103)):ids,ids);
    if(act===2||act===3){
      const areas=new Map();
      for(const [id,scene] of scenes)if(act===2?id>=40&&id<=45:id>=75&&id<=83){
        scene.surfaceExits=[];
        areas.set(id,{id,scene,navCols:scene.cols*5,navCell:1,navGrid:Uint8Array.from(scene.collisionFlags,f=>f&1),exits:scene.surfaceExits});
      }
      for(const a of areas.values())for(const id of new Set(a.scene.adjacents.map(o=>o.levelId))){
        if(id>a.id&&areas.has(id))pairNativeBorders(a,areas.get(id),act===2?1:3,true);
      }
    }
    for(const [id,s] of scenes){if(act!==4)trimMaze(s);s.nativeLevel=id;s.links=levels[id].exits;s.travelLevel=levels[id];
      if(id===103){self.postMessage({id,scene:s},[s.collisionFlags.buffer]);continue;}
      const subtiles=Uint8Array.from(s.collisionFlags,mask=>mask&1),cols=s.cols*5;
      if(act===2)applyAct2ObjectCollision(s.objects,objects,cols,s.rows*5,subtiles,s.collisionFlags);
      const tiles=new Uint8Array(s.cols*s.rows).fill(1);
      for(let y=0;y<s.rows*5;y++)for(let x=0;x<cols;x++){
        if(!subtiles[y*cols+x])tiles[Math.floor(y/5)*s.cols+Math.floor(x/5)]=0;
      }
      const mask=Uint32Array.from(new Set(s.tiles.filter(t=>t.x>=0&&t.x<s.cols&&t.y>=0&&t.y<s.rows).map(t=>t.y*s.cols+t.x)));
      const player=computeNavigationRegion(cols,s.rows*5,subtiles,s.collisionFlags,2,true);
      player.floor=Uint32Array.from(player.floor);
      const enemyRegions=[],buffers=[s.collisionFlags.buffer,subtiles.buffer,tiles.buffer,mask.buffer,player.floor.buffer,player.membership.buffer];
      // These sewer levels can be entered immediately after the town gate.
      if(id>=47&&id<=49)for(const size of [1,2,3]){
        const region=computeNavigationRegion(cols,s.rows*5,subtiles,s.collisionFlags,size,false);
        region.floor=Uint32Array.from(region.floor);
        enemyRegions.push([size+':false',region]);
        buffers.push(region.floor.buffer,region.membership.buffer);
      }
      s.navigation={subtiles,tiles,mask,player,enemyRegions,objectsApplied:act===2};
      self.postMessage({id,scene:s},buffers);}
    self.postMessage({done:true});
  }catch(e){self.postMessage({error:e.message});}
};
