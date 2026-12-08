/* Original front ends draw in their own native 800 x 600 UI stage. */
function drawTitleScene(){ctx.fillStyle='#000';ctx.fillRect(0,0,worldViewport.width,worldViewport.height)}
function drawSelectionScene(){drawTitleScene();drawOriginalSelectionScene()}
