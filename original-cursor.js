// Original hand states and fixed-point animation. Pixels come from native DC6s.
function createOriginalCursorState(now=0,seed=1){return {phase:'normal',position:0,lastMove:now,seed:seed>>>0,carry:0};}
function originalCursorMove(state,now){state.lastMove=now;if(state.phase==='opening'||state.phase==='idle'){state.phase='closing';state.position=7*256;}}
function originalCursorPress(state,down,now){state.lastMove=now;state.phase=down?'pressed':'normal';state.position=0;}
function originalCursorRandom(state){const value=BigInt(state.seed)*0x6ac690c5n+BigInt(state.carry);state.seed=Number(value&0xffffffffn);state.carry=Number(value>>32n);return state.seed;}
function advanceOriginalCursor(state,now){
 if(state.phase==='normal'&&now-state.lastMove>5000){state.phase='opening';state.position=0;}
 if(state.phase==='normal'){if((originalCursorRandom(state)&63)<16)state.position=(state.position+32)%(8*256);}
 else if(state.phase==='opening'){state.position+=64;if(state.position>=8*256){state.phase='idle';state.position=0;}}
 else if(state.phase==='closing'){state.position-=64;if(state.position<0){state.phase='normal';state.position=0;}}
 else state.position=(state.position+(state.phase==='idle'?32:64))%(8*256);
 return originalCursorFrame(state);
}
function originalCursorFrame(state){const name=state.phase==='opening'||state.phase==='closing'?'ohand':state.phase==='idle'?'orotate':state.phase==='pressed'?'ppress':'protate';return {name,index:Math.max(0,Math.min(7,state.position>>8))};}
function originalCursorGeometry(frame,x,y,scale){return {left:x+frame.offsetX*scale,top:y+(frame.offsetY-frame.height)*scale,width:frame.width*scale,height:frame.height*scale};}
function originalCursorScale(){if(typeof screen==='string'&&screen==='game'){const rect=canvas.getBoundingClientRect();return rect.width/worldViewport.width;}const stage=document.querySelector('.selection-stage,.title-stage');return stage?stage.getBoundingClientRect().width/800:1;}
function installOriginalCursor(){
 if(typeof Image==='undefined'||typeof document.addEventListener!=='function')return;
 const node=document.createElement('img');node.id='original-game-cursor';node.alt='';node.setAttribute('aria-hidden','true');node.draggable=false;document.body.append(node);
 const images=new Map(),state=createOriginalCursorState(performance.now(),Math.max(1,Date.now()>>>0));let x=0,y=0,visible=false,nextTick=performance.now(),lastSource='';
 for(const group of Object.values(ORIGINAL_GAME_CURSORS))for(const frame of group.frames){const img=new Image();img.src=frame.src;images.set(frame.src,img);}
 const position=event=>{x=event.clientX;y=event.clientY;visible=true;originalCursorMove(state,performance.now());};
 addEventListener('pointermove',position,true);
 addEventListener('pointerdown',event=>{if(![0,2].includes(event.button))return;position(event);originalCursorPress(state,true,performance.now());},true);
 addEventListener('pointerup',event=>{if([0,2].includes(event.button))originalCursorPress(state,false,performance.now());},true);
 addEventListener('blur',()=>{visible=false;originalCursorPress(state,false,performance.now());});
 document.addEventListener('pointerleave',()=>{visible=false;});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)visible=false;nextTick=performance.now();});
 function draw(now){
  if(now-nextTick>1000)nextTick=now;while(now>=nextTick){advanceOriginalCursor(state,nextTick);nextTick+=40;}
  const selected=originalCursorFrame(state),frame=ORIGINAL_GAME_CURSORS[selected.name].frames[selected.index],image=images.get(frame.src),ready=image?.complete&&image.naturalWidth;
  if(ready){document.documentElement.classList.add('original-cursor-ready');if(lastSource!==frame.src){node.src=frame.src;lastSource=frame.src;}}
  node.hidden=!visible||!ready||document.hidden||typeof carriedItem!=='undefined'&&!!carriedItem;
  if(!node.hidden){const g=originalCursorGeometry(frame,x,y,originalCursorScale());node.style.transform='translate('+g.left+'px,'+g.top+'px)';node.style.width=g.width+'px';node.style.height=g.height+'px';node.dataset.state=state.phase;node.dataset.frame=String(selected.index);}
  requestAnimationFrame(draw);
 }
 requestAnimationFrame(draw);
}
installOriginalCursor();
