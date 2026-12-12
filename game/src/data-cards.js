// The card pool. Effects are data; engine.js interprets them.
// fx keys: dmg, hits, dmgAll, randomHits, block, draw, energy, burn, burnAll, weak, weakAll,
// vuln, str, heal, selfDmg, blockAsDmg, dmgPerBurn, dmgPerDiscard, doubleIfVuln, power:{...}
export const CARDS = {
  strike:      { name:'Strike', type:'attack', rarity:'starter', cost:1, glyph:'🗡️', target:'enemy',
                 fx:{dmg:7}, up:{fx:{dmg:10}}, text:v=>`Deal <b>${v.dmg}</b> damage.` },
  defend:      { name:'Defend', type:'skill', rarity:'starter', cost:1, glyph:'🛡️', target:'none',
                 fx:{block:6}, up:{fx:{block:9}}, text:v=>`Gain <b>${v.block}</b> Block.` },
  kindle:      { name:'Kindle', type:'attack', rarity:'starter', cost:1, glyph:'🔥', target:'enemy',
                 fx:{dmg:4,burn:2}, up:{fx:{dmg:6,burn:3}}, text:v=>`Deal <b>${v.dmg}</b> damage. Apply <b>${v.burn} Burn</b>.` },
  lanternGuard:{ name:'Lantern Guard', type:'skill', rarity:'starter', cost:1, glyph:'🏮', target:'none',
                 fx:{block:4,draw:1}, up:{fx:{block:7,draw:1}}, text:v=>`Gain <b>${v.block}</b> Block. Draw <b>1</b> card.` },

  cleave:      { name:'Cleave', type:'attack', rarity:'common', cost:1, glyph:'🪓', target:'all',
                 fx:{dmgAll:5}, up:{fx:{dmgAll:8}}, text:v=>`Deal <b>${v.dmgAll}</b> damage to ALL enemies.` },
  heavyMaul:   { name:'Heavy Maul', type:'attack', rarity:'common', cost:2, glyph:'🔨', target:'enemy',
                 fx:{dmg:14}, up:{fx:{dmg:19}}, text:v=>`Deal <b>${v.dmg}</b> damage.` },
  quickSlash:  { name:'Quick Slash', type:'attack', rarity:'common', cost:0, glyph:'💨', target:'enemy',
                 fx:{dmg:3}, up:{fx:{dmg:5}}, text:v=>`Deal <b>${v.dmg}</b> damage.` },
  twinFangs:   { name:'Twin Fangs', type:'attack', rarity:'common', cost:1, glyph:'🦷', target:'enemy',
                 fx:{dmg:3,hits:2}, up:{fx:{dmg:4,hits:2}}, text:v=>`Deal <b>${v.dmg}</b> damage <b>twice</b>.` },
  burningBrand:{ name:'Burning Brand', type:'attack', rarity:'common', cost:1, glyph:'♨️', target:'enemy',
                 fx:{dmg:7,burn:2}, up:{fx:{dmg:9,burn:3}}, text:v=>`Deal <b>${v.dmg}</b> damage. Apply <b>${v.burn} Burn</b>.` },
  shieldSlam:  { name:'Shield Slam', type:'attack', rarity:'common', cost:1, glyph:'🧱', target:'enemy',
                 fx:{blockAsDmg:1}, up:{cost:0}, text:()=>`Deal damage equal to your <b>Block</b>.` },
  ricochet:    { name:'Ricochet', type:'attack', rarity:'common', cost:1, glyph:'🎯', target:'all',
                 fx:{dmg:4,randomHits:2}, up:{fx:{dmg:5,randomHits:3}}, text:v=>`Deal <b>${v.dmg}</b> damage to a random enemy <b>${v.randomHits} times</b>.` },
  sidestep:    { name:'Sidestep', type:'skill', rarity:'common', cost:1, glyph:'👣', target:'none',
                 fx:{block:6,draw:1}, up:{fx:{block:9,draw:1}}, text:v=>`Gain <b>${v.block}</b> Block. Draw <b>1</b> card.` },
  stoke:       { name:'Stoke the Coals', type:'skill', rarity:'common', cost:0, glyph:'🌋', target:'none', exhaust:true,
                 fx:{energy:1}, up:{fx:{energy:2}}, text:v=>`Gain <b>${v.energy} Energy</b>. Exhaust.` },
  bandage:     { name:'Field Bandage', type:'skill', rarity:'common', cost:1, glyph:'🩹', target:'none', exhaust:true,
                 fx:{heal:5}, up:{fx:{heal:8}}, text:v=>`Heal <b>${v.heal}</b> HP. Exhaust.` },
  smokeVeil:   { name:'Smoke Veil', type:'skill', rarity:'common', cost:1, glyph:'🌫️', target:'all',
                 fx:{block:7,weakAll:1}, up:{fx:{block:10,weakAll:1}}, text:v=>`Gain <b>${v.block}</b> Block. ALL enemies gain <b>1 Weak</b>.` },
  trip:        { name:'Trip', type:'skill', rarity:'common', cost:1, glyph:'🪢', target:'enemy',
                 fx:{weak:2,vuln:1}, up:{fx:{weak:2,vuln:2}}, text:v=>`Apply <b>${v.weak} Weak</b> and <b>${v.vuln} Vulnerable</b>.` },
  deepBreath:  { name:'Deep Breath', type:'skill', rarity:'common', cost:0, glyph:'🍃', target:'none', exhaust:true,
                 fx:{draw:2}, up:{fx:{draw:3}}, text:v=>`Draw <b>${v.draw}</b> cards. Exhaust.` },
  emberToss:   { name:'Ember Toss', type:'attack', rarity:'common', cost:0, glyph:'✨', target:'enemy',
                 fx:{burn:3}, up:{fx:{burn:5}}, text:v=>`Apply <b>${v.burn} Burn</b>.` },
  ironWall:    { name:'Iron Wall', type:'skill', rarity:'common', cost:2, glyph:'🏰', target:'none',
                 fx:{block:13}, up:{fx:{block:17}}, text:v=>`Gain <b>${v.block}</b> Block.` },

  wildfire:    { name:'Wildfire', type:'attack', rarity:'uncommon', cost:2, glyph:'🔥', target:'all',
                 fx:{dmgAll:9,burnAll:2}, up:{fx:{dmgAll:12,burnAll:3}}, text:v=>`Deal <b>${v.dmgAll}</b> damage to ALL enemies. Apply <b>${v.burnAll} Burn</b> to ALL.` },
  pyre:        { name:'Pyre', type:'skill', rarity:'uncommon', cost:1, glyph:'🕯️', target:'enemy',
                 fx:{burn:6}, up:{fx:{burn:9}}, text:v=>`Apply <b>${v.burn} Burn</b>.` },
  fanFlames:   { name:'Fan the Flames', type:'attack', rarity:'uncommon', cost:1, glyph:'🪭', target:'enemy',
                 fx:{dmg:5,dmgPerBurn:2}, up:{fx:{dmg:7,dmgPerBurn:3}}, text:v=>`Deal <b>${v.dmg}</b> damage, plus <b>${v.dmgPerBurn}</b> per Burn on the target.` },
  bloodPrice:  { name:'Blood Price', type:'skill', rarity:'uncommon', cost:0, glyph:'🩸', target:'none', exhaust:true,
                 fx:{selfDmg:3,draw:2,energy:1}, up:{fx:{selfDmg:2,draw:2,energy:1}},
                 text:v=>`Lose <b>${v.selfDmg}</b> HP. Draw <b>2</b> cards. Gain <b>1 Energy</b>. Exhaust.` },
  execute:     { name:'Execute', type:'attack', rarity:'uncommon', cost:2, glyph:'⚔️', target:'enemy',
                 fx:{dmg:11,doubleIfVuln:true}, up:{fx:{dmg:14,doubleIfVuln:true}},
                 text:v=>`Deal <b>${v.dmg}</b> damage. <b>Double</b> if the target is Vulnerable.` },
  frenzy:      { name:'Frenzy', type:'attack', rarity:'uncommon', cost:1, glyph:'🌀', target:'enemy',
                 fx:{dmg:2,hits:4}, up:{fx:{dmg:3,hits:4}}, text:v=>`Deal <b>${v.dmg}</b> damage <b>4 times</b>.` },
  cinderRain:  { name:'Cinder Rain', type:'attack', rarity:'uncommon', cost:2, glyph:'🌧️', target:'all',
                 fx:{dmg:3,randomHits:4}, up:{fx:{dmg:4,randomHits:4}}, text:v=>`Deal <b>${v.dmg}</b> damage to a random enemy <b>4 times</b>.` },
  ashenWard:   { name:'Ashen Ward', type:'skill', rarity:'uncommon', cost:2, glyph:'🔰', target:'none',
                 fx:{block:15,draw:1}, up:{fx:{block:19,draw:1}}, text:v=>`Gain <b>${v.block}</b> Block. Draw <b>1</b> card.` },
  warCry:      { name:'War Cry', type:'skill', rarity:'uncommon', cost:1, glyph:'📣', target:'none', exhaust:true,
                 fx:{str:2}, up:{fx:{str:3}}, text:v=>`Gain <b>${v.str} Strength</b>. Exhaust.` },
  ironStance:  { name:'Iron Stance', type:'power', rarity:'uncommon', cost:1, glyph:'🧘', target:'none',
                 fx:{power:{blockPerTurn:3}}, up:{fx:{power:{blockPerTurn:5}}},
                 text:v=>`At the start of your turn, gain <b>${v.power.blockPerTurn} Block</b>.` },
  emberHeart:  { name:'Ember Heart', type:'power', rarity:'uncommon', cost:1, glyph:'❤️‍🔥', target:'none',
                 fx:{power:{burnOnAttack:1}}, up:{fx:{power:{burnOnAttack:2}}},
                 text:v=>`Your Attacks apply <b>${v.power.burnOnAttack} Burn</b>.` },
  stoneSkin:   { name:'Stone Skin', type:'power', rarity:'uncommon', cost:2, glyph:'🪨', target:'none',
                 fx:{power:{retainBlock:true}}, up:{cost:1}, text:()=>`Your <b>Block</b> no longer expires.` },
  secondWind:  { name:'Second Wind', type:'skill', rarity:'uncommon', cost:1, glyph:'🌬️', target:'none',
                 fx:{heal:3,draw:2}, up:{fx:{heal:5,draw:2}}, text:v=>`Heal <b>${v.heal}</b> HP. Draw <b>2</b> cards.` },

  meteorSigil: { name:'Meteor Sigil', type:'attack', rarity:'rare', cost:3, glyph:'☄️', target:'all',
                 fx:{dmgAll:20,burnAll:3}, up:{fx:{dmgAll:26,burnAll:4}},
                 text:v=>`Deal <b>${v.dmgAll}</b> damage to ALL enemies. Apply <b>${v.burnAll} Burn</b> to ALL.` },
  phoenixPrayer:{ name:'Phoenix Prayer', type:'skill', rarity:'rare', cost:2, glyph:'🦅', target:'none', exhaust:true,
                 fx:{heal:14,block:8}, up:{fx:{heal:18,block:10}}, text:v=>`Heal <b>${v.heal}</b> HP. Gain <b>${v.block}</b> Block. Exhaust.` },
  lastLantern: { name:'The Last Lantern', type:'attack', rarity:'rare', cost:2, glyph:'🏮', target:'enemy',
                 fx:{dmgPerDiscard:2}, up:{fx:{dmgPerDiscard:3}},
                 text:v=>`Deal <b>${v.dmgPerDiscard}</b> damage for each card in your discard pile.` },
  timeEmber:   { name:'Time Ember', type:'skill', rarity:'rare', cost:0, glyph:'⏳', target:'none', exhaust:true,
                 fx:{energy:2,draw:2}, up:{fx:{energy:2,draw:3}}, text:v=>`Gain <b>2 Energy</b>. Draw <b>${v.draw}</b> cards. Exhaust.` },
  crownCinders:{ name:'Crown of Cinders', type:'power', rarity:'rare', cost:2, glyph:'👑', target:'none',
                 fx:{power:{str:2,burnAllPerTurn:2}}, up:{fx:{power:{str:3,burnAllPerTurn:2}}},
                 text:v=>`Gain <b>${v.power.str} Strength</b>. At the start of your turn, apply <b>2 Burn</b> to ALL enemies.` },
  aegisDawn:   { name:'Aegis of Dawn', type:'skill', rarity:'rare', cost:2, glyph:'🌅', target:'all',
                 fx:{block:11,weakAll:2,heal:4}, up:{fx:{block:14,weakAll:2,heal:6}},
                 text:v=>`Gain <b>${v.block}</b> Block. ALL enemies gain <b>2 Weak</b>. Heal <b>${v.heal}</b> HP.` },
  dragonsBreath:{ name:"Dragon's Breath", type:'attack', rarity:'rare', cost:2, glyph:'🐉', target:'enemy',
                 fx:{dmg:8,burn:8}, up:{fx:{dmg:10,burn:11}}, text:v=>`Deal <b>${v.dmg}</b> damage. Apply <b>${v.burn} Burn</b>.` },
  avalanche:   { name:'Avalanche', type:'attack', rarity:'rare', cost:2, glyph:'🏔️', target:'all',
                 fx:{dmgAll:13,vulnAll:1}, up:{fx:{dmgAll:17,vulnAll:1}},
                 text:v=>`Deal <b>${v.dmgAll}</b> damage to ALL enemies. Apply <b>1 Vulnerable</b> to ALL.` },

  heavyAsh:    { name:'Heavy Ash', type:'curse', rarity:'curse', cost:-1, glyph:'🌑', target:'none', unplayable:true,
                 fx:{}, text:()=>`Unplayable. It weighs on your pack.` },
};

export const STARTER_DECK = ['strike','strike','strike','strike','defend','defend','defend','defend','kindle','lanternGuard'];
export const REWARD_POOL = Object.keys(CARDS).filter(id => ['common','uncommon','rare'].includes(CARDS[id].rarity));

export function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.up) return base;
  return { ...base, ...(base.up || {}), fx: (base.up && base.up.fx) || base.fx, up: base.up };
}
export function cardCost(inst) { return cardDef(inst).cost; }
export function cardText(inst) { const d = cardDef(inst); return d.text(d.fx); }
export function rollRewardCards(rng, n, elite = false) {
  const out = [];
  let guard = 0;
  while (out.length < n && guard++ < 200) {
    const r = rng.next();
    const rarity = elite ? (r < 0.45 ? 'rare' : r < 0.85 ? 'uncommon' : 'common')
                         : (r < 0.10 ? 'rare' : r < 0.42 ? 'uncommon' : 'common');
    const pool = REWARD_POOL.filter(id => CARDS[id].rarity === rarity && !out.includes(id));
    if (pool.length) out.push(rng.pick(pool));
  }
  return out;
}
export const CARD_PRICE = { common: 48, uncommon: 78, rare: 150 };
