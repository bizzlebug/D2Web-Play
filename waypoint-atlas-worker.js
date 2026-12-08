// Stage original RGBA tiles in GPU-backed pages consumable by the Canvas 2D renderer.
// A transferred Canvas 2D snapshot can carry deferred Skia work. Sampling
// its backing image and fencing the upload drains that work on the worker.
async function warmFirstFrame(bitmap){
 let gl,texture,sync;
 try{
  gl=new OffscreenCanvas(1,1).getContext('webgl2');
  if(!gl)return;
  texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,bitmap);
  sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  gl.flush();
  const deadline=performance.now()+2000;
  while(sync&&!gl.isContextLost()&&performance.now()<deadline){
   const status=gl.clientWaitSync(sync,0,0);
   if(status!==gl.TIMEOUT_EXPIRED)break;
   await new Promise(resolve=>setTimeout(resolve,8));
  }
 }finally{
  bitmap.close();
  if(sync)gl.deleteSync(sync);
  if(texture)gl.deleteTexture(texture);
  self.postMessage({done:true});
 }
}
self.onmessage=async({data:paths})=>{
  if(paths.firstFrame){await warmFirstFrame(paths.firstFrame);return;}
  const size=1024, canvas=new OffscreenCanvas(size,size);
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true});
  if(!gl){self.postMessage({done:true});return;}
  let x=0,y=0,height=0,entries=[];
  const texture=gl.createTexture(), framebuffer=gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,size,size);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER,framebuffer);
  gl.framebufferTexture2D(gl.READ_FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
  function publish(){
    if(!entries.length)return;
    gl.blitFramebuffer(0,0,size,size,0,size,size,0,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('Waypoint atlas transfer failed');
    const bitmap=canvas.transferToImageBitmap();
    self.postMessage({entries,bitmap},[bitmap]);
    entries=[];x=0;y=0;height=0;
  }
  async function decode(src){
    const response=await fetch(src);
    if(!response.ok)throw Error(src+' '+response.status);
    return createImageBitmap(await response.blob(),{premultiplyAlpha:'premultiply'});
  }
  try{
    for(let i=0;i<paths.length;i+=8){
      const batch=paths.slice(i,i+8),images=await Promise.all(batch.map(decode));
      for(const [j,img] of images.entries()){
        const {width:w,height:h}=img;
        if(w<=size&&h<=size){
          if(x+w>size){x=0;y+=height;height=0;}
          if(y+h>size)publish();
          gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,gl.RGBA,gl.UNSIGNED_BYTE,img);
          entries.push([batch[j],x,y,w,h]);x+=w;height=Math.max(height,h);
        }
        img.close();
      }
    }
    publish();self.postMessage({done:true});
  }catch(error){self.postMessage({error:error.message});}
  finally{gl.deleteFramebuffer(framebuffer);gl.deleteTexture(texture);}
};
