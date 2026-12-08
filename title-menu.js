/* Original LoD front end. Resource provenance: TITLE-SCREEN-SOURCES.md. */
const D2WEB_VERSION='0.12.4';
function originalChangelogMarkup(){return `
 <div class="game-changelog">
 <header class="patch-banner">
  <span class="patch-logo" role="img" aria-label="Diablo II"></span>
  <h2>Patch ${D2WEB_VERSION}</h2>
 </header>
 <div class="patch-copy">
 <p class="patch-date">D2Web patch notes &nbsp;·&nbsp; <time datetime="2026-12-08">8 December 2026</time></p>
 <h3>Act IV and character death</h3>
 <ul><li>Running through the Fortress and Plains is smoother. Cliff edges, Izual, spectral enemies and Chaos Sanctuary seal lighting have been corrected.</li><li>Frozen Orb lighting blends overlapping shards. Each class now plays its original death animation and cry before the death screen appears.</li></ul>
 <h3>Previous patches</h3>
 <details class="patch-history"><summary>Patch 0.12.3 &middot; Character saving</summary>
 <ul><li>When browser storage fills up, saving retries with more compact explored maps. If saving fails, Save and Exit keeps your character in the game.</li></ul>
 </details>
 <details class="patch-history"><summary>Patch 0.12.2 &middot; Spell flight and lighting</summary>
 <ul><li>Fire Bolt and Fire Ball travel at the speed measured in the original client. Projectile light follows moving spells across dungeon surfaces.</li><li>Chain Lightning checks for a clear path between targets. Attacks with a shared hit delay now respect the target’s timer across acts.</li></ul>
 </details>
 <details class="patch-history"><summary>Patch 0.12.1 &middot; Difficulty-specific treasure</summary>
 <ul><li>The Countess and other monsters now use the treasure classes for your difficulty, including the Countess’s separate rune drops.</li><li>Clicking a Town Portal as it closes no longer freezes the game.</li></ul>
 </details>
 <details class="patch-history"><summary>Patch 0.12.0 &middot; Nightmare and Hell</summary>
 <ul><li>Monsters use their difficulty-specific stats, resistances and modifiers. Each difficulty keeps its own quests and waypoints.</li><li>Council members cast Hydra at fixed locations. Monster Blizzard shards deal their original cold damage, and equipped resistance piercing applies to vulnerable enemies.</li><li>The game prepares destination artwork before the first Fortress waypoint arrival.</li></ul>
 </details>
 <details class="patch-history"><summary>Patch 0.11.1 &middot; Monster behavior and town travel</summary>
 <ul><li>Will-o’-Wisps now reposition, ready their attack, and fire their own lightning bolt. Mounted imps can fire from Siege Beasts.</li><li>NPCs follow their original patrol routes and animation speeds. Natalya appears in the Kurast Docks, and Izual’s spirit uses his original artwork.</li><li>Entering the Pandemonium Fortress spreads terrain and collision setup across frames. All 39 waypoint discoveries now save in the character’s waypoint flags.</li></ul>
 </details>
 <details class="patch-history"><summary>Patch 0.11.0 &middot; Acts II and III &middot; Desert and jungle travel</summary>
 <ul><li>Travel across the desert and jungle through connected outdoor exits. Dungeons use seeded rooms and original tile art.</li><li>Monster density, pack sizes and elite groups follow the area and difficulty tables. Dungeon walls with even lighting require less drawing work.</li><li>Harrogath begins loading before arrival by portal or waypoint.</li></ul>
 </details>
 <details class="patch-history"><summary>Patch 0.10.0 &middot; Act IV &middot; The Chaos Sanctuary</summary>
 <ul><li>Walk from the Pandemonium Fortress across the Outer Steppes and Plains of Despair. The City stairs lead down to the River of Flame, where the bridge continues into the Chaos Sanctuary.</li>
 <li>Hear Izual’s confession, claim Tyrael’s two skill points and shatter Mephisto’s Soulstone with the Hellforge Hammer.</li>
 <li>Open the five seals, defeat their guardians and face Diablo at the pentagram. Tyrael opens the red portal to Harrogath after your victory.</li>
 <li>Repair equipment with Halbu, or visit Jamella to heal, trade and gamble. The Fortress, City of the Damned and River of Flame waypoints now save separately for each difficulty.</li>
 <li>Corpse skills now recognize eligible monsters throughout the campaign, including Quill Rats in the Blood Moor and Doom Knights in the Chaos Sanctuary.</li></ul>
 </details>
 <details class="patch-history"><summary>Patch 0.9.0 &middot; Lord of Destruction</summary>
 <ul><li>Speak to Tyrael after defeating Diablo to travel to Harrogath. Explore all 24 Act V areas and unlock nine waypoints.</li>
 <li>Free the captive Barbarians, rescue Anya, and earn Larzuk’s socket service and Anya’s personalization service.</li>
 <li>Face the Ancients on Arreat Summit, fight through Baal’s five waves, and enter the Worldstone Chamber.</li></ul>
 </details>
 <details class="patch-history"><summary>Patch 0.8.1 &middot; Maps and town services</summary>
 <ul><li>Updated the automap across Acts I through IV and aligned the Rocky Waste exit with Lut Gholein's west gate.</li><li>Restored residents, roof transitions, fireplace flames and waypoint lighting in the Pandemonium Fortress. Tyrael responds when you click his body.</li></ul>
 <h4>Characters and effects</h4><ul><li>Updated the mercenary equipment panel, experience progression and ground shadows.</li><li>Act I outdoor shrines show their original artwork and buff symbols. NPC hover labels use the original bitmap lettering.</li><li>Teleport shows its blue ring at the destination. Waypoint flames keep their color on hover.</li></ul>
 </details>
 <details class="patch-history"><summary>Patch 0.8.0 &middot; Acts III and IV</summary>
 <ul><li>Assemble Khalim's Will, break the Compelling Orb and confront Mephisto. All six Kurast quests and nine waypoints are playable.</li><li>Release Izual, shatter the Soulstone at the Hellforge and break the five seals to summon Diablo. Added Fortress services, three waypoints and the epilogue.</li><li>These Normal campaigns use original room and monster assets. Layout variation and boss combat balance are still being refined.</li></ul>
 </details>
 <details class="patch-history"><summary>Patch 0.7.1 &middot; Kurast Docks</summary>
 <ul><li>Meet six residents, hear their introductions, visit merchants and use the Kurast waypoint and stash.</li></ul>
 </details>
 <details class="patch-history"><summary>Patch 0.7.0 &middot; Act II</summary>
 <ul><li>Travel from Lut Gholein through the desert, palace and Arcane Sanctuary. Find the true tomb, defeat Duriel and sail to Kurast.</li><li>Complete all six quests, assemble the Horadric Staff in the Cube and hire a Desert Guard from Greiz.</li><li>Area layouts use original tiles and room presets. Dungeon generation and encounter balance are still being refined.</li></ul>
 </details>
 <details class="patch-history"><summary>Patch 0.6.3</summary>
 <h4>Act I quests and loot</h4>
 <ul><li>The Malus and Scroll of Inifuss drop on the ground. Charsi's imbue preserves ethereal gear.</li><li>Rescuing Cain lowers merchant prices. Andariel awards three quest gems, and speaking to Warriv in the same game unlocks quest loot on later runs.</li></ul>
 <h4>Equipment and exploration</h4>
 <ul><li>Broken equipment loses its bonuses until repaired. Repair and recharge prices account for the item and its skills.</li><li>Open Wounds, Prevent Monster Heal and Tomb Reaver affect combat. Timed shrines, locked chests and potion recovery follow their game data.</li></ul>
 <h4>Local preview recorded with 0.6.3</h4>
 <h4>Sorceress</h4><ul><li>Updated Nova and Frost Nova rings, Lightning travel and Chain Lightning jumps.</li><li>Adjusted Hydra drawing order, Meteor’s descent and impact, Frozen Orb projectiles and Blizzard audio.</li></ul>
 <h4>Items and assets</h4><ul><li>Corrected vendor sale prices and damage tooltips for older weapons.</li><li>Reduced PNG storage by 26.5 MB with identical decoded pixels.</li></ul></details>
 <details class="patch-history"><summary>Patch 0.6.2</summary><ul><li>Improved Rogue companion combat and equipment, mouse movement, and corpse recovery.</li><li>Updated the Cain rescue sequence, dungeon waypoints, chests, shrines and boss encounters.</li><li>Updated Barbarian skills, dungeon lighting and Act II sewer populations.</li></ul></details>
 <details class="patch-history"><summary>Patch 0.6.1</summary><ul>
 <li>Added original expansion title/menu and Rogue Encampment music, with looping, sound-toggle support and browser audio unlock.</li>
 <li>Restored original ground-item flip animations and landing sounds. Nearby loot spreads onto separate walkable positions; Alt/hover labels avoid overlap and can be clicked to pick up the intended item.</li>
 <li>Restored Cain's native Tristram gibbet, captive help calls, class rescue lines and portal departure. Added Wirt's original body, leg and gold drops.</li>
 <li>Corrected Poison Nova's original artwork, ring density, speed and duration. Precomposed ring frames reduce repeated drawing and texture-memory costs during Breath of the Dying procs.</li>
 <li>Improved compact automap lettering and entrance labels, and removed the redundant area-name line.</li>
 <li>Corrected requirement reductions, forced-ethereal unique calculations, per-level stats and Grief flat damage. Added partial/full set bonuses and active inventory skill charms; equipment swaps check requirements without the removed item's bonuses.</li>
 <li>Still unfinished: exact native RNG, palette/blending and event scheduling; equipment dependency deactivation; specialized item effects such as Open Wounds, reanimation and set transformations; broader map/later-act fidelity.</li>
 </ul></details>
 <details class="patch-history"><summary>Patch 0.6.0</summary><ul>
 <li>Added crafting for all 78 completed original runewords, including the 23 ladder-only recipes. Socket runes in the correct order and compatible base; contents and rolled bonuses persist with the item.</li>
 <li>Added visible empty sockets and inserted rune/gem artwork, corrected rune alignment, and extended original bitmap descriptions and quality colours to all item tooltips in inventory, stash, shops and the belt.</li>
 <li>Fixed tooltip rebuilding during mouse movement, eliminating repeated bitmap layout work. Long descriptions now render above the HUD.</li>
 <li>Added original-style character light radius, scenery/missile lights and indoor wall/door occlusion. Saved exploration restores independently of lighting.</li>
 <li>Corrected Andariel animation-mode selection and poison tint on the player and life orb. Cleared stale poison when starting a new game.</li>
 <li>Fixed Alt loot-name controls and shield layer ordering while running. F9 can roll random wearable gear at the character's level and provide runeword ingredients without changing assigned stats.</li>
 <li>Still unfinished: full original lighting/palette parity; advanced item effects such as Open Wounds and reanimation; exact aura/proc/charge-service and complex tooltip parity; remaining Act II/later-act content and known map fidelity limitations.</li>
 </ul></details>
 <details class="patch-history"><summary>Patch 0.5.1</summary><ul>
 <li>Replaced representative equipped weapons with original item components across all seven classes, including separate sword/dagger hands, helmets, armor and shields. Ground loot now uses original item sprites; hold Alt or hover to see names.</li>
 <li>Added held-left-click travel, compact mouse skill choosers, the correct Attack icon, aligned run/walk control and XP/stamina hover values. Removed extra location, quest, waypoint and interaction labels.</li>
 <li>Added camp shadows, animated quest bubbles, wooden torches, wandering chickens, nearby NPC footsteps, Charsi work audio and fire sounds. Added Help [H] and native mini-panel shortcuts.</li>
 <li>Added original walking/running sounds, corrected Flavie's completed-Den dialogue, restored quest speech replay and original Forgotten Tower Tome narration.</li>
 <li>Filled missing waypoint terrain, removed duplicate automap markers and boxed menu highlights, and restored waypoint sounds.</li>
 <li>Verified the main loot tables against installed LoD data; replaced D2R AutoMagic rows with the original table and corrected magic-level weighting.</li>
 <li>Still unfinished: exact original RNG, item colors/flip animations, lighting and sound-event parity; broader map fidelity; and the remaining Act II and later-act features listed below.</li>
 </ul></details>
 <details class="patch-history"><summary>Patch 0.5.0</summary><ul>
 <li>Added the first playable Act II section: Warriv travel to Lut Gholein, the original town layout, and three connected sewer floors built from original room presets.</li>
 <li>Added Radament's Lair: recover and right-click the Book of Skill for one skill point, then return to Atma. Quest states remain separate from Act I.</li>
 <li>Added original Act II quest icons, waypoint tabs, town portal destinations and act-aware session resume.</li>
 <li>Restored Tower stair artwork, adjusted crypt wall/pillar collision and depth ordering, and improved blocked Countess minion movement.</li>
 <li>Corrected opaque death shadows on Countess and selected rogue enemies. Added the Countess quest chest, delayed mist, corpse-explosion artwork and available original event audio.</li>
 <li>Updated Barbarian Whirlwind to use equipped weapon/shield poses, all 16 native facing directions, the active sequence pose and original wind overlay.</li>
 <li>Still unfinished: the rest of Act II and Acts III–V, regular sewer populations, native Radament AI, Act II merchant/dialogue coverage, complete wall collision parity and exact original effect timing/rewards.</li>
 </ul></details>
 <details class="patch-history"><summary>Patch 0.4.3</summary><ul>
 <li>Restored light blending for ghost and wraith artwork, removing the opaque black fringe from living and death animations.</li>
 </ul></details>
 <details class="patch-history"><summary>Patch 0.4.2</summary><ul>
 <li>Added the original animated loading door during character startup and initial scene asset loading. It clears immediately when ready, with no forced delay.</li>
 </ul></details>
 <details class="patch-history"><summary>Patch 0.4.1</summary><ul>
 <li>Boss encounter voices now require a nearby, visible enemy. Blood Raven no longer taunts when entering Blood Moor from the camp.</li>
 <li>Quill rats and other ranged monsters now close to their projectile’s effective travel range before firing.</li>
 <li>Fixed zero-damage quills by applying missile source damage rather than the shooting animation’s empty damage field.</li>
 <li>Running now bypasses normal enemy melee accuracy checks, displays zero defense, and retains the original reduced shield blocking.</li>
 </ul></details>
 <details class="patch-history"><summary>Patch 0.4.0</summary><ul>
 <li>Replaced the repeated monster mix with original Normal Act I area lists, seeded rosters, rarity weights, density rolls and pack sizes.</li>
 <li>Added original artwork, animation records, stats and sound mappings for 61 monster species, including quill rats, rogue archers, goatmen, ghosts and mages.</li>
 <li>Added native projectile artwork and attack markers for the new ranged families. Nests stay anchored and produce a limited number of crows.</li>
 <li>Restored missing fixed encounters including Bishibosh, Coldcrow, Bonebreaker, Pitspawn Fouldog and Bone Ash; attached original superunique minions and loot records.</li>
 <li>Champion, unique and minion ranks now retain their original life, level, experience and treasure-class identity. Fixed superunique resistance modifiers are applied.</li>
 <li>Kept larger populations responsive with spatial separation and distant-enemy sleep checks.</li>
 <li>Still unfinished: native DRLG room/seed parity, random unique names/modifier effects, champion variants, and the remaining specialized monster AI and spells.</li>
 </ul></details><details class="patch-history"><summary>Patch 0.3.0</summary><ul>
 <li>Made all ten Act I walk-through boundaries continuous, including Stony Field, Burial Grounds, Dark Wood through the Barracks, and Inner Cloister to Cathedral.</li>
 <li>Crossings preserve movement, enemies, projectiles, items and exploration. Area ownership changes at the actual terrain boundary.</li>
 <li>Aligned original border and courtyard pieces; preserved boss patrol positions and monastery roof fades in shared regions.</li>
 <li>Improved long-path searches and added nearby tile culling while retaining original tile order.</li>
 <li>Fixed waypoint destinations and rescued Cain placement within shared regions.</li>
 <li>Caves, stairs, tombs and portals keep their separate entrance transitions. Native whole-act seed and room-streaming parity remain unfinished.</li>
 </ul></details><details class="patch-history"><summary>Patch 0.2.1</summary><ul>
 <li>Joined the Rogue Encampment, Blood Moor and Cold Plains into one continuous terrain and collision region.</li>
 <li>Walk or click across Blood Moor/Cold Plains without teleporting, resetting movement or recreating enemies and ground items.</li>
 <li>Area rules, ambience and labels switch at the boundary while companions, projectiles and exploration remain in place.</li>
 <li>Other outdoor connections still use the existing transitions; native whole-act placement and room streaming remain unfinished.</li>
 </ul></details><details class="patch-history"><summary>Patch 0.2.0</summary><ul>
 <li>Added seeded irregular outdoor outlines using original straight and corner border pieces.</li>
 <li>Applied full actor footprint and connected-floor checks to enemy placement throughout Act I, extending the earlier Den-only fix.</li>
 <li>Arrival and path targets now select connected floor that the character can occupy; collision walls remain intact.</li>
 <li>Verified entrances, quest landmarks and enemy placements across five seeds, plus the walking route to Catacombs Level 4.</li>
 <li>This is the first map-overhaul stage. Seamless outdoor streaming beyond camp/Blood Moor and native generation parity remain unfinished.</li>
 </ul></details><details class="patch-history"><summary>Patch 0.1.8</summary><ul><li>Aligned the skill-tree and waypoint close buttons with their original artwork plates.</li></ul></details><details class="patch-history"><summary>Patch 0.1.7</summary><ul><li>Fixed repeating waypoint act tabs on hover and preserved bitmap font shading in blue waypoint labels.</li></ul></details><details class="patch-history"><summary>Patch 0.1.6</summary><ul><li>Made changelog text and spacing smaller to show more information at once.</li></ul></details><details class="patch-history"><summary>Patch 0.1.5</summary><ul><li>Removed the detached white portal hover outline while preserving the original animated glow and click target.</li></ul></details><details class="patch-history"><summary>Patch 0.1.4</summary><ul><li>Enabled right-click item sales and clarified Sell mode. Fixed vendor buttons disappearing on hover.</li></ul></details><details class="patch-history"><summary>Patch 0.1.3</summary><ul><li>Fixed the character running in place when starting an NPC conversation.</li></ul></details>
 <details class="patch-history"><summary>Patch 0.1.2</summary><ul>
 <li>Corrected cave enemy placement so Corpsefire and other monsters have room to move on reachable floor.</li>
 <li>Fixed the white Town Portal hover overlay so its original blue animation stays visible; added original cast, opening and entry sounds.</li>
 <li>Restored translucent NPC speech backgrounds and the original framed skill-tree close button.</li>
 </ul></details>
 <details class="patch-history"><summary>Patch 0.1.1</summary><ul>
 <li>Removed placeholder swing arcs, casting circles and hit/miss flashes from attacks.</li>
 <li>Added the title-screen version number and this changelog.</li>
 <li>GitHub is now the shared source for updates across devices.</li>
 </ul></details>
 <details class="patch-history"><summary>Patch 0.1.0 &middot; Initial project snapshot</summary>
 <ul><li>Akara grants the Den of Evil reward, and clearing the Den plays its quest completion animation.</li></ul>
 </details>
 <details><summary>Act I development notes from early releases</summary>
 <section><h4>Already in the game</h4><ul>
 <li>Act I exploration, quests, town NPCs and original map scenery, sprites and audio.</li>
 <li>Seven character classes, skill trees, synergies, equipment, inventory, scrolls, tomes and potion belts.</li>
 <li>Original attack and cast animations, timing improvements, held attacks, summons and visible auras.</li>
 <li>Single player, hardcore, browser-local saves and shared-keyboard co-op.</li>
 <li>Seamless travel between the Rogue Encampment and Blood Moor; Den of Evil completion effects and Akara reward fixes.</li>
 </ul></section>
 <section><h4>Still to add or improve at the time</h4><ul>
 <li>Continue Act I generation fidelity, room assembly, scenery and collision accuracy; native seed and room-streaming parity remain unfinished.</li>
 <li>Continue checking skills, combat, enemy AI and summons against original behaviour; full parity is not complete.</li>
 <li>Expand item interactions, NPC conversations and quest edge cases.</li>
 <li>Online multiplayer and cross-device character saves.</li>
 <li>Acts II–V, after the Act I fidelity work.</li>
 </ul></section>
 </details>
 <p class="muted">Original Diablo II artwork, animation and audio by Blizzard Entertainment and Blizzard North.</p>
 </div></div>`;}
function originalTitleMarkup(){
 const labels={"SINGLE PLAYER":{"src":"assets/title/label-single.svg","width":117},"BATTLE.NET":{"src":"assets/title/label-battle.svg","width":93},"GATEWAY: BROWSER LOCAL":{"src":"assets/title/label-gateway.svg","width":221},"OTHER MULTIPLAYER":{"src":"assets/title/label-multi.svg","width":166},"CREDITS":{"src":"assets/title/label-credits.svg","width":62},"CINEMATICS":{"src":"assets/title/label-cinematics.svg","width":90},"EXIT DIABLO II":{"src":"assets/title/label-exit.svg","width":117}};
 const label=text=>{const a=labels[text];return `<img class="title-button-label" src="${a.src}" alt="${text}" style="width:${a.width/8}cqw;height:2.666667cqh">`};
 return `<main class="title classic-title original-title" aria-label="Diablo II main menu"><div class="title-stage"><h1 class="original-title-logo" aria-label="Diablo II: Lord of Destruction"></h1><nav class="title-modes" aria-label="Game modes"><button id="single" class="title-stone" style="top:48.333333333333336%">${label('SINGLE PLAYER')}</button><button id="battle" class="title-stone" style="top:55.333333333333336%">${label('BATTLE.NET')}</button><button id="gateway" class="title-stone title-gateway" style="top:60.83333333333333%" aria-label="Gateway: browser local">${label('GATEWAY: BROWSER LOCAL')}</button><button id="multi" class="title-stone" style="top:66.66666666666666%" title="Local shared-keyboard co-op">${label('OTHER MULTIPLAYER')}</button></nav><nav class="title-information" aria-label="Information"><button id="credits" class="title-stone title-small" style="left:33%;top:84.16666666666667%">${label('CREDITS')}</button><button id="cinematics" class="title-stone title-small" style="left:50%;top:84.16666666666667%">${label('CINEMATICS')}</button><button id="exit" class="title-stone" style="top:89.16666666666667%">${label('EXIT DIABLO II')}</button></nav><footer><span aria-label="Game version ${D2WEB_VERSION}">v${D2WEB_VERSION}</span></footer></div></main>`;
}
function originalTitleNotice(heading,body){
 const prior=document.activeElement;panel(heading,body,'title-dialog');
 const dialog=document.querySelector('.title-dialog');dialog?.setAttribute('role','dialog');dialog?.setAttribute('aria-modal','true');dialog?.setAttribute('aria-label',heading);
 $('#close').onclick=()=>{closePanel();prior?.focus?.();};$('#close').focus?.({preventScroll:true});
}
function bindOriginalTitleMenu(){

 $('#single').onclick=()=>choose('single');
 $('#multi').onclick=()=>choose('coop');
 const networkNotice=()=>originalTitleNotice('Multiplayer',`<p>Battle.net is not available in this browser adaptation.</p><p>Choose Other Multiplayer to play local co-op on a shared keyboard. Your characters are saved in this browser.</p><button id="local-coop">Local co-op</button>`);
 for(const id of ['battle','gateway'])$('#'+id).onclick=()=>{networkNotice();$('#local-coop').onclick=()=>{closePanel();choose('coop')};};
 $('#credits').onclick=()=>originalTitleNotice('Changelog',originalChangelogMarkup());
 $('#cinematics').onclick=cinematicLibrary;
 $('#exit').onclick=()=>{ui.innerHTML=`<main class="title-exited"><h1>Diablo II</h1><p>Game closed. You can close this tab.</p><button id="return-title">Return to Title</button></main>`;$('#return-title').onclick=title;$('#return-title').focus?.();};
}

addEventListener('keydown',event=>{
 if(typeof screen==='undefined'||screen!=='title'||['INPUT','TEXTAREA'].includes(event.target?.tagName))return;
 if(modal){if(event.key==='Escape'){event.preventDefault();closePanel();$('#single')?.focus?.();}return;}
 const buttons=[...document.querySelectorAll('.original-title button')];if(!buttons.length)return;
 if(['ArrowDown','ArrowUp','Home','End'].includes(event.key)){
  event.preventDefault();let index=buttons.indexOf(document.activeElement);
  index=event.key==='Home'?0:event.key==='End'?buttons.length-1:index<0?0:(index+(event.key==='ArrowUp'?-1:1)+buttons.length)%buttons.length;
  buttons[index].focus();
 }
});
