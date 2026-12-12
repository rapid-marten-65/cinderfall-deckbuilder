// Enemies, relics, potions and events. Intent moves are data; engine.js runs them.
// move: {kind:'attack',dmg,hits} {kind:'defend',block} {kind:'buff',str,block}
//       {kind:'debuff',weak,vuln,burn} {kind:'attackDebuff',dmg,weak}
export const ENEMIES = {
  imp:   { name:'Cinder Imp', hp:[26,32], art:'imp', scale:0.82,
           moves:[{kind:'attack',dmg:6,w:3},{kind:'attack',dmg:4,hits:2,w:2},{kind:'debuff',weak:1,w:1},{kind:'buff',str:1,w:1}] },
  hound: { name:'Ash Hound', hp:[32,38], art:'hound', scale:0.9,
           moves:[{kind:'attack',dmg:5,hits:2,w:3},{kind:'attack',dmg:10,w:2},{kind:'buff',str:1,w:1}] },
  husk:  { name:'Hollow Husk', hp:[40,48], art:'husk', scale:1.0,
           moves:[{kind:'attack',dmg:11,w:3},{kind:'defend',block:10,w:2},{kind:'buff',str:2,block:6,w:1}] },
  witch: { name:'Soot Witch', hp:[34,40], art:'witch', scale:0.95,
           moves:[{kind:'debuff',vuln:2,w:2},{kind:'attack',dmg:8,w:3},{kind:'debuff',weak:2,w:1},{kind:'buff',str:1,block:8,w:1}] },
  moth:  { name:'Ember Moth', hp:[16,20], art:'moth', scale:0.72,
           moves:[{kind:'attack',dmg:4,w:3},{kind:'buff',str:1,w:1},{kind:'attackDebuff',dmg:3,weak:1,w:1}] },
  knight:{ name:'Bramble Knight', hp:[76,84], art:'knight', scale:1.12, elite:true,
           moves:[{kind:'attack',dmg:13,w:3},{kind:'defend',block:14,w:2},{kind:'attack',dmg:6,hits:3,w:2},{kind:'buff',str:2,w:1}] },
  golem: { name:'Furnace Golem', hp:[90,100], art:'golem', scale:1.18, elite:true,
           moves:[{kind:'attack',dmg:16,w:3},{kind:'buff',str:2,block:10,w:2},{kind:'debuff',weak:2,w:1},{kind:'attack',dmg:8,hits:2,w:2}] },
  king:  { name:'The Ashen King', hp:[116,116], art:'king', scale:1.42, boss:true,
           moves:[{kind:'attack',dmg:8,hits:2,w:3},{kind:'attack',dmg:19,w:2},{kind:'buff',str:2,block:12,w:2},
                  {kind:'debuff',weak:1,vuln:1,w:1},{kind:'attackDebuff',dmg:10,weak:1,w:2}] },
};
export const ENCOUNTERS = {
  battle: [['imp'],['hound'],['imp','moth'],['husk'],['witch'],['hound','moth'],
           ['imp','imp'],['witch','moth'],['husk','moth'],['hound','hound'],['witch','imp']],
  elite: [['knight'],['golem']],
  boss: [['king']],
};

export const RELICS = {
  ironLantern:{ name:'Iron Lantern', glyph:'🏮', text:'Start each combat with <b>6 Block</b>.' },
  whetstone:  { name:'Whetstone', glyph:'🪨', text:'Start each combat with <b>1 Strength</b>.' },
  swiftBoots: { name:'Swift Boots', glyph:'🥾', text:'Draw <b>2 extra cards</b> on your first turn.' },
  bloodVial:  { name:'Blood Vial', glyph:'🧪', text:'Heal <b>2 HP</b> after each combat.' },
  goldenIdol: { name:'Golden Idol', glyph:'🗿', text:'Gain <b>30% more gold</b>.' },
  thornCloak: { name:'Thorn Cloak', glyph:'🌵', text:'Attackers take <b>3 damage</b> when they hit you.' },
  emberCharm: { name:'Ember Charm', glyph:'🔶', text:'Gain <b>1 extra Energy</b> each turn.' },
  phoenixFeather:{ name:'Phoenix Feather', glyph:'🪶', text:'The first time you would die, revive at <b>30% HP</b>.' },
  scholarsLens:{ name:"Scholar's Lens", glyph:'🔍', text:'Card rewards offer <b>4 choices</b>.' },
  warDrum:    { name:'War Drum', glyph:'🥁', text:'Your first Attack each combat deals <b>5 extra damage</b>.' },
  travelersPack:{ name:"Traveler's Pack", glyph:'🎒', text:'Gain <b>10 Max HP</b> and heal 10.' },
  luckyCoin:  { name:'Lucky Coin', glyph:'🪙', text:'Start each combat with <b>1 extra Energy</b> on turn one.' },
};

export const POTIONS = {
  fire:    { name:'Fire Potion', glyph:'🧨', text:'Deal <b>14 damage</b> to a random enemy.', fx:{randomDmg:14} },
  block:   { name:'Stone Potion', glyph:'🫙', text:'Gain <b>14 Block</b>.', fx:{block:14} },
  energy:  { name:'Spark Potion', glyph:'⚡', text:'Gain <b>2 Energy</b>.', fx:{energy:2} },
  heal:    { name:'Dawn Potion', glyph:'🌤️', text:'Heal <b>14 HP</b>.', fx:{heal:14} },
  strength:{ name:'Giant Potion', glyph:'💪', text:'Gain <b>2 Strength</b> this combat.', fx:{str:2} },
  weakness:{ name:'Smoke Potion', glyph:'💨', text:'Apply <b>3 Weak</b> to ALL enemies.', fx:{weakAll:3} },
};

export const EVENTS = [
  { id:'shrine', title:'The Ember Shrine', glyph:'⛩️',
    body:'A shrine of black glass, still warm. Something inside it is listening.',
    options:[
      { label:'Offer 30 gold', desc:'Gain a random relic.', need:{gold:30}, fx:{gold:-30,relic:true} },
      { label:'Pray', desc:'Heal 12 HP.', fx:{heal:12} },
      { label:'Walk away', desc:'Nothing happens.', fx:{} },
    ] },
  { id:'wagon', title:'The Burnt Wagon', glyph:'🛒',
    body:'A merchant wagon, long cold. The strongbox survived the fire. Mostly.',
    options:[
      { label:'Pry it open', desc:'Gain 70 gold. Add Heavy Ash to your deck.', fx:{gold:70,curse:true} },
      { label:'Search the ashes', desc:'Gain a potion.', fx:{potion:true} },
      { label:'Leave it', desc:'Nothing happens.', fx:{} },
    ] },
  { id:'mirror', title:'The Ash Mirror', glyph:'🪞',
    body:'Your reflection is a half-second slow, and it is smiling first.',
    options:[
      { label:'Touch the glass', desc:'Upgrade a random card. Lose 6 HP.', fx:{upgradeRandom:true,selfDmg:6} },
      { label:'Shatter it', desc:'Gain 40 gold.', fx:{gold:40} },
      { label:'Look away', desc:'Nothing happens.', fx:{} },
    ] },
  { id:'camp', title:'A Stranger’s Fire', glyph:'🏕️',
    body:'An old climber shares her fire and sizes up your deck with one eye.',
    options:[
      { label:'Train together', desc:'Remove a card from your deck.', fx:{removeCard:true} },
      { label:'Share a meal', desc:'Heal 10 HP. Gain a potion.', fx:{heal:10,potion:true} },
      { label:'Rest in silence', desc:'Gain 8 Max HP.', fx:{maxHp:8} },
    ] },
];
