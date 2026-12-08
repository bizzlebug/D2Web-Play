// Native LoD six-column stash artwork; legacy extra storage stays accessible on overflow pages.
let nativeStashOpen=false,nativeStashBuilding=false,nativeStashPage=0;
function nativeStashPages(){
 let pending=hero.stash.map((v,index)=>({v,index})),pages=[];
 for(let page=0;pending.length&&page<1000;page++){
  const group=pending.filter(o=>(o.v.nativeStashPage||0)<=page),copies=group.map(o=>({...o.v,gridX:o.v.nativeStashX??o.v.gridX,gridY:o.v.nativeStashY??o.v.gridY})),packed=packBag(copies,8,6),placed=packed.placed.map(o=>({...o,v:group[o.index].v,index:group[o.index].index})),done=new Set(placed.map(o=>o.index));pages.push(placed);pending=pending.filter(o=>!done.has(o.index));
 }return pages.length?pages:[[]];
}
function originalStashPanel(selection=null){
 nativeStashBuilding=true;try{inventoryPanel(false,selection?.storage==='stash'?null:selection);}finally{nativeStashBuilding=false;}
 const modalEl=$('.modal'),inventory=$('.d2-inventory');modalEl.classList.add('native-stash-open');nativeStashOpen=true;
 const content=frameOriginalInventory('Close stash and inventory');
 ensureNativeStashLayout();const pages=nativeStashPages();nativeStashPage=Math.max(0,Math.min(nativeStashPage,Math.max(1,pages.length-1)));const placed=pages[nativeStashPage]||[];
 const left=document.createElement('section');left.className='native-stash-frame panel';left.setAttribute('aria-label','Private Stash');left.innerHTML=`<div class="native-stash-art"><button class="native-stash-gold" aria-label="Withdraw stored gold" title="Withdraw gold"></button><div class="native-stash-balance">${Math.floor(hero.stashGold||0).toLocaleString()}</div><div class="native-stash-limit">Maximum: 2,500,000</div><div class="native-stash-grid" role="group" aria-label="Stash items, page ${nativeStashPage+1}">${placed.map(o=>`<button class="native-stash-item ${qualityClass(o.v)} ${carriedItem?.item===o.v?'carrying':''}" data-stash-item="${o.index}" style="left:${o.x/6*100}%;top:${o.y/8*100}%;width:${o.w/6*100}%;height:${o.h/8*100}%" aria-label="${esc(itemLabel(o.v))}">${itemIcon(o.v)}</button>`).join('')}</div><nav ${pages.length>1||carriedItem||placed.reduce((n,o)=>n+o.w*o.h,0)>=48?'':'hidden'} class="native-stash-pages" aria-label="Storage pages"><button data-stash-page="-1" aria-label="Previous storage page" ${nativeStashPage===0?'disabled':''}>‹</button><span>${nativeStashPage+1}</span><button data-stash-page="1" aria-label="Next storage page" ${nativeStashPage>=Math.max(1,pages.length-1)?'disabled':''}>›</button></nav><button class="native-stash-close native-panel-close" aria-label="Close private stash"></button></div><img class="native-panel-border" src="assets/ui/panel-border-left.png" alt=""><div class="native-stash-tooltip" role="tooltip" hidden></div>`;modalEl.append(left);
 $('.native-stash-close').onclick=closePanel;$('.native-stash-gold').onclick=()=>nativeGoldTransfer(false);const gold=content.querySelector('.gold-line');if(gold){gold.setAttribute('role','button');gold.tabIndex=0;gold.title='Deposit gold';gold.onclick=()=>nativeGoldTransfer(true);gold.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();nativeGoldTransfer(true);}};}
 for(const b of $$('[data-stash-page]'))b.onclick=()=>{nativeStashPage+=Number(b.dataset.stashPage);originalStashPanel();};
 const grid=$('.native-stash-grid'),tip=$('.native-stash-tooltip');grid.onclick=e=>{if(carriedItem)placeNativeStashAtEvent(e,grid);};
 for(const button of $$('[data-stash-item]')){const index=Number(button.dataset.stashItem),item=hero.stash[index];button.onclick=e=>{e.stopPropagation();if(identifyingWith){identifyWithScroll(item);originalStashPanel();return;}if(carriedItem){if(carriedItem.item===item){const cell=carriedGridCell(e,grid,6,8);if(cell.x===item.nativeStashX&&cell.y===item.nativeStashY){cancelCarriedItem();return;}placeNativeStashItem(cell.x,cell.y);return;}if(socketCarriedItem(item,true))return;if(mergeCarriedScrolls(item,true))return;placeNativeStashAtEvent(e,grid);return;}carryFrom('stash',index,true,e,button);originalStashPanel();positionCarried(e);};button.onpointerdown=e=>{if(e.button===0&&!identifyingWith&&!carriedItem)pendingItemDrag={source:'stash',key:index,stash:true,x:e.clientX,y:e.clientY,element:button,started:false};};button.onmouseenter=button.onfocus=()=>{if(carriedItem)return;resetOriginalItemTooltip(tip);tip.innerHTML=itemStatsMarkup(item);tip.hidden=false;if(tip.querySelector('.native-item-tooltip'))positionOriginalItemTooltip(tip,button.getBoundingClientRect());};button.onmouseleave=button.onblur=()=>tip.hidden=true;}
}
function placeNativeStashAtEvent(e,grid){const cell=carriedGridCell(e,grid,6,8);return placeNativeStashItem(cell.x,cell.y);}
function placeNativeStashItem(x,y){
 const item=carryValue();if(!item)return false;ensureNativeStashLayout();
 if(!nativeStashCanPlace(item,x,y)){tell('That space is occupied or too small.');return false;}
 if(carriedItem.source!=='stash'&&!bagFits([...hero.stash,item],8)){tell('Your stash is full.');return false;}
 const moved=removeCarrySource();if(!moved)return false;moved.gridX=x;moved.gridY=y;moved.nativeStashPage=nativeStashPage;moved.nativeStashX=x;moved.nativeStashY=y;hero.stash.push(moved);finishItemMove(true);return true;
}
function nativeGoldTransfer(deposit){
 const bank=Math.max(0,Math.floor(hero.stashGold||0)),maximum=Math.max(0,Math.min(deposit?hero.gold:bank,(deposit?2500000:hero.level*10000)-(deposit?bank:hero.gold)));
 const root=$('.native-stash-art');root.querySelector('.native-gold-dialog')?.remove();const dialog=document.createElement('div');dialog.className='native-gold-dialog';dialog.setAttribute('role','dialog');dialog.setAttribute('aria-label',deposit?'Deposit gold':'Withdraw gold');dialog.innerHTML=`<label for="stash-gold-amount">${deposit?'Deposit':'Withdraw'} gold</label><input id="stash-gold-amount" type="number" min="0" max="${maximum}" value="${maximum}" inputmode="numeric"><button id="stash-gold-ok">OK</button><button id="stash-gold-cancel">Cancel</button>`;root.append(dialog);
 $('#stash-gold-cancel').onclick=()=>dialog.remove();$('#stash-gold-ok').onclick=()=>{if(!moveNativeStashGold(deposit,Number($('#stash-gold-amount').value)))return;save();meters();originalStashPanel();};$('#stash-gold-amount').focus();$('#stash-gold-amount').select();
}
function moveNativeStashGold(deposit,value){if(!Number.isFinite(value)||value<0)return false;const bank=Math.max(0,Math.floor(hero.stashGold||0)),cash=Math.max(0,Math.floor(hero.gold||0)),maximum=Math.max(0,Math.min(deposit?cash:bank,(deposit?2500000:hero.level*10000)-(deposit?bank:cash))),amount=Math.min(maximum,Math.floor(value));hero.stashGold=bank+(deposit?amount:-amount);hero.gold=cash+(deposit?-amount:amount);return true;}

function ensureNativeStashLayout(){let changed=false;nativeStashPages().forEach((page,index)=>page.forEach(o=>{if(o.v.nativeStashPage!==index||o.v.nativeStashX!==o.x||o.v.nativeStashY!==o.y){o.v.nativeStashPage=index;o.v.nativeStashX=o.x;o.v.nativeStashY=o.y;changed=true;}}));if(changed)save();}
function nativeStashCanPlace(item,x,y){const[w,h]=itemSize(item),placed=nativeStashPages()[nativeStashPage]||[];return Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x+w<=6&&y+h<=8&&!placed.some(o=>o.v!==item&&x+w>o.x&&x<o.x+o.w&&y+h>o.y&&y<o.y+o.h);}

// Share one native right-side frame between the standalone inventory and stash.
function frameOriginalInventory(label='Close inventory'){
 const modalEl=$('.modal'),inventory=$('.d2-inventory');modalEl.classList.add('native-inventory-open');
 const content=document.createElement('div');content.className='native-inventory-art original-inventory';while(inventory.firstChild)content.append(inventory.firstChild);inventory.append(content);inventory.classList.add('native-inventory-frame');
 const border=document.createElement('img');border.className='native-panel-border';border.src='assets/ui/panel-border-right.png';border.alt='';inventory.append(border);
 const close=document.createElement('button');close.className='native-inventory-close native-panel-close';close.setAttribute('aria-label',label);close.onclick=()=>closePanel();content.append(close);return content;
}
