// Suppress browser page menus during play without stopping item/UI handlers.
addEventListener('contextmenu',event=>event.preventDefault(),true);
// Consume both halves of Alt so the browser menu cannot steal game focus.
function handleLootLabelKey(event,pressed){
 if(screen!=='game'||event.key!=='Alt')return false;
 event.preventDefault();keys.alt=pressed;return true;
}
