// Original loadingscreen.dc6 artwork and loading palette; see assets/ui/loading/source.json.
let originalLoadingActive=false,originalLoadingPromise=null;
const originalLoadingImage=typeof Image==='undefined'?null:new Image();
if(originalLoadingImage)originalLoadingImage.src='assets/ui/loading/door.png';
function originalLoadingFrame(progress){return Math.max(0,Math.min(9,Math.floor(progress*10)));}
function withOriginalLoading(task,showSceneBeforeInput=false){
 // Headless simulation checks retain synchronous engine entry points.
 if(!originalLoadingImage)return task();
 if(originalLoadingPromise)return originalLoadingPromise;
 originalLoadingActive=true;clearHeldActions();keys={};path=[];interactTarget=null;
 const overlay=document.createElement('section');overlay.id='original-loading';overlay.setAttribute('role','status');overlay.setAttribute('aria-label','Loading');
 const door=document.createElement('div');door.className='original-loading-door';door.setAttribute('aria-hidden','true');overlay.append(door);document.body.append(overlay);
 let animating=true;
 originalLoadingPromise=(async()=>{
  try{
   try{await originalLoadingImage.decode();}catch{}
   // Yield twice so the closed-door screen paints before synchronous map generation.
   await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   let start;const animate=now=>{if(!animating)return;start??=now;door.style.backgroundPosition=Math.min(8,Math.floor((now-start)/100))/9*100+'% 0';requestAnimationFrame(animate);};requestAnimationFrame(animate);
   const result=await task();
   door.style.backgroundPosition='100% 0';
   return result;
  }finally{
   animating=false;overlay.remove();
   // The opaque door covers the world canvas. Give the compositor a present
   // after uncovering that surface before enabling the first waypoint click.
   if(showSceneBeforeInput)await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
   originalLoadingActive=false;originalLoadingPromise=null;keys={};clearHeldActions();
  }
 })();
 return originalLoadingPromise;
}
let firstSceneWarmup;
function warmInitialScene(){
 if(typeof Worker==='undefined'||typeof createImageBitmap==='undefined')return;
 return firstSceneWarmup??=(async()=>{
  let worker,bitmap;
  try{
   bitmap=await createImageBitmap(canvas);
   worker=new Worker('waypoint-atlas-worker.js');
   await new Promise((resolve,reject)=>{
    worker.onmessage=resolve;worker.onerror=worker.onmessageerror=reject;
    worker.postMessage({firstFrame:bitmap},[bitmap]);
   });
  }catch{
   // Canvas 2D remains usable on devices without transferable GPU images.
  }finally{worker?.terminate();bitmap?.close();}
 })();
}
function startWithOriginalLoading(){
 if(!originalLoadingImage)return start();
 return withOriginalLoading(async()=>{
  await start();
  render();
  // Only wait for actual first-scene image loads; cached starts have no minimum hold.
  const caches=[originalPlayerImages,originalNPCImages,ORIGINAL_GROUND_IMAGES,nativeTileImages,originalObjectImages,ORIGINAL_WALL_IMAGES];
  const pending=[...new Set(caches.flatMap(cache=>[...cache.values()]))].filter(image=>!image.complete&&typeof image.decode==='function');
  await Promise.allSettled(pending.map(image=>image.decode()));
  render();
  await warmInitialScene();
 },true).catch(error=>{
  console.error('Unable to start campaign',error);
  panel('Unable to load game',`<p>Loading Act ${Number(hero.currentAct)||1} failed. Try loading your character again.</p><button id="retry-campaign-load">Retry</button>`);
  const retry=$('#retry-campaign-load');
  retry.onclick=()=>{closePanel();return startWithOriginalLoading();};
  retry.focus();
 });
}
// Loading owns input until the new scene is ready; outdoor seam travel never calls it.
addEventListener('keydown',event=>{if(originalLoadingActive){event.preventDefault();event.stopImmediatePropagation();}},true);
