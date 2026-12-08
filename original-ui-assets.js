/* Original installed DC6 panel artwork. Coordinates in an 800 x 104 HUD. */
const ORIGINAL_UI_LAYOUT={"width":800,"height":104,"src":"assets/ui/hud-original.png","life":{"x":29,"y":11,"width":80,"height":80,"src":"assets/ui/orb-life.png"},"mana":{"x":689,"y":11,"width":80,"height":80,"src":"assets/ui/orb-mana.png"},"leftSkill":{"x":117,"y":49,"width":48,"height":48},"rightSkill":{"x":635,"y":49,"width":48,"height":48},"lifeGlass":{"x":28,"y":11,"width":82,"height":88,"src":"assets/ui/orb-life-glass.png"},"manaGlass":{"x":690,"y":7,"width":82,"height":88,"src":"assets/ui/orb-mana-glass.png"}};

const ORIGINAL_TREE_TOKENS=["a","s","n","p","b","d","i"];
function originalTreeBackground(classIndex,page){return `assets/ui/skill-trees/${ORIGINAL_TREE_TOKENS[classIndex]}-${page}.png`}
function originalTreeIconPosition(row,column){return {x:16+(column-1)*68,y:15+(row-1)*68}}
