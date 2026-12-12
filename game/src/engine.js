// Run state, map generation and the combat rules. Pure logic: ui.js renders, main.js wires input.
import { makeRng, clamp } from './rng.js';
import { CARDS, STARTER_DECK, cardDef, rollRewardCards, CARD_PRICE } from './data-cards.js';
import { ENEMIES, ENCOUNTERS, RELICS, POTIONS, EVENTS } from './data-enemies.js';

let uidSeq = 1;
const inst = (id, up = false) => ({ uid: uidSeq++, id, up });

export function newRun(seed) {
  const rng = makeRng(seed);
  const run = {
    seed, rng, screen: 'map', hp: 80, maxHp: 80, gold: 99,
    deck: STARTER_DECK.map(id => inst(id)), relics: [], potions: [null, null],
    map: genMap(rng), currentNode: null, visited: [], combat: null,
    reward: null, shop: null, event: null, pendingNodeType: null,
    stats: { kills: 0, cardsPlayed: 0, turns: 0, goldEarned: 0, damageDealt: 0 },
    phoenixUsed: false, over: null,
  };
  return run;
}

export function genMap(rng) {
  const rows = [];
  const counts = [3, 3, 4, 3, 4, 3, 3, 2];
  for (let r = 0; r < counts.length; r++) {
    const row = [];
    for (let c = 0; c < counts[r]; c++) {
      let type = 'battle';
      if (r === 7) type = c === 0 ? 'rest' : 'shop';
      else if (r > 0) {
        const roll = rng.next();
        type = roll < 0.50 ? 'battle' : roll < 0.63 && r >= 2 ? 'elite' : roll < 0.75 ? 'event'
             : roll < 0.87 ? 'rest' : 'shop';
      }
      row.push({ id: `n${r}-${c}`, row: r, col: c, x: (c + 0.5) / counts[r] + rng.next() * 0.04 - 0.02,
                 type, next: [], done: false });
    }
    rows.push(row);
  }
  rows[4][rng.int(0, rows[4].length - 1)].type = 'treasure';
  const boss = { id: 'boss', row: 8, col: 0, x: 0.5, type: 'boss', next: [], done: false };
  rows.push([boss]);
  for (let r = 0; r < rows.length - 1; r++) {
    for (const node of rows[r]) {
      const sorted = rows[r + 1].slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const nxt of rows[r + 1]) {
      if (!rows[r].some(n => n.next.includes(nxt.id))) {
        const nearest = rows[r].slice().sort((a, b) => Math.abs(a.x - nxt.x) - Math.abs(b.x - nxt.x))[0];
        nearest.next.push(nxt.id);
      }
    }
  }
  return { rows, byId: Object.fromEntries(rows.flat().map(n => [n.id, n])) };
}

export function availableNodes(run) {
  if (!run.currentNode) return run.map.rows[0];
  return run.map.byId[run.currentNode].next.map(id => run.map.byId[id]);
}
export const hasRelic = (run, id) => run.relics.includes(id);
export function gainGold(run, n) {
  const total = Math.round(n * (hasRelic(run, 'goldenIdol') ? 1.3 : 1));
  run.gold += total; run.stats.goldEarned += total; return total;
}
export function heal(run, n) { const before = run.hp; run.hp = clamp(run.hp + n, 0, run.maxHp); return run.hp - before; }
export function addRelic(run, id) {
  if (!id || hasRelic(run, id)) return null;
  run.relics.push(id);
  if (id === 'travelersPack') { run.maxHp += 10; heal(run, 10); }
  return id;
}
export function randomRelic(run) {
  const pool = Object.keys(RELICS).filter(id => !hasRelic(run, id));
  return pool.length ? run.rng.pick(pool) : null;
}
export function addPotion(run, id) {
  const slot = run.potions.indexOf(null);
  if (slot < 0) return false;
  run.potions[slot] = id || run.rng.pick(Object.keys(POTIONS));
  return true;
}

// ---------------- combat setup ----------------
export function startCombat(run, nodeType) {
  const row = run.currentNode ? run.map.byId[run.currentNode].row : 0;
  const pool = (ENCOUNTERS[nodeType] || ENCOUNTERS.battle).filter(k => row >= 2 || k.length === 1);
  const kinds = run.rng.pick(pool);
  const enemies = kinds.map(kind => {
    const def = ENEMIES[kind];
    const hp = run.rng.int(def.hp[0], def.hp[1]) + (def.boss ? 0 : row * 2);
    return { uid: uidSeq++, kind, name: def.name, art: def.art, scale: def.scale,
             hp, maxHp: hp, block: 0, str: 0, weak: 0, vuln: 0, burn: 0, intent: null, lastMove: null };
  });
  const c = {
    nodeType, enemies, turn: 0, energy: 0, maxEnergy: 3 + (hasRelic(run, 'emberCharm') ? 1 : 0),
    hand: [], drawPile: run.rng.shuffle(run.deck.map(d => ({ ...d }))), discardPile: [], exhaustPile: [],
    playerBlock: hasRelic(run, 'ironLantern') ? 6 : 0,
    pStr: hasRelic(run, 'whetstone') ? 1 : 0, pWeak: 0, pVuln: 0,
    powers: { blockPerTurn: 0, burnOnAttack: 0, retainBlock: false, burnAllPerTurn: 0 },
    firstAttackUsed: false, log: [], busy: false,
  };
  run.combat = c;
  for (const e of enemies) e.intent = rollIntent(run, e, row);
  beginPlayerTurn(run, true);
  log(c, nodeType === 'boss' ? 'The Ashen King rises from his throne of cinders.'
       : nodeType === 'elite' ? 'An elite guardian bars the way!' : 'Enemies approach through the ash.');
  return c;
}
function log(c, text) { c.log.push(text); if (c.log.length > 5) c.log.shift(); }
function rollIntent(run, e, row) {
  const def = ENEMIES[e.kind];
  const moves = def.moves;
  let total = moves.reduce((s, m) => s + m.w, 0);
  let r = run.rng.next() * total;
  let move = moves[0];
  for (const m of moves) { r -= m.w; if (r <= 0) { move = m; break; } }
  const bonus = ENEMIES[e.kind].boss ? 0 : Math.floor(row / 4);
  const intent = { ...move };
  if (intent.dmg) intent.dmg += bonus;
  return intent;
}
export function intentText(e) {
  const m = e.intent; if (!m) return { icon: '…', label: '' };
  const dmg = Math.max(0, Math.floor(((m.dmg || 0) + e.str) * (e.weak > 0 ? 0.75 : 1)));
  switch (m.kind) {
    case 'attack': return { icon: '⚔️', label: m.hits > 1 ? `${dmg}×${m.hits}` : `${dmg}`, cls: 'atk', word: 'Attacking' };
    case 'attackDebuff': return { icon: '⚔️', label: `${dmg} +Weak`, cls: 'atk', word: 'Attacking' };
    case 'defend': return { icon: '🛡️', label: `${m.block} Block`, cls: 'def', word: 'Defending' };
    case 'buff': return { icon: '⬆️', label: `+${m.str} Str`, cls: 'buff', word: 'Buffing' };
    case 'debuff': return { icon: '🌀', label: m.vuln ? `${m.vuln} Vuln` : `${m.weak} Weak`, cls: 'debuff', word: 'Debuffing' };
    default: return { icon: '❓', label: '', cls: '', word: '' };
  }
}

function drawCards(run, n, events) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (!c.drawPile.length) {
      if (!c.discardPile.length) break;
      c.drawPile = run.rng.shuffle(c.discardPile); c.discardPile = [];
      log(c, 'Discard pile shuffled into the deck.');
    }
    if (c.hand.length >= 10) break;
    c.hand.push(c.drawPile.pop());
  }
  if (events) events.push({ t: 'sfx', name: 'draw' });
}
function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++; run.stats.turns++;
  if (!first && !c.powers.retainBlock) c.playerBlock = 0;
  c.energy = c.maxEnergy + (first && hasRelic(run, 'luckyCoin') ? 1 : 0);
  if (c.powers.blockPerTurn) c.playerBlock += c.powers.blockPerTurn;
  if (c.powers.burnAllPerTurn) for (const e of alive(c)) e.burn += c.powers.burnAllPerTurn;
  drawCards(run, 5 + (first && hasRelic(run, 'swiftBoots') ? 2 : 0));
}
export const alive = (c) => c.enemies.filter(e => e.hp > 0);

// ---------------- damage ----------------
function hitEnemy(run, e, raw, events, opts = {}) {
  const c = run.combat;
  let dmg = raw;
  if (!opts.noStr) dmg += c.pStr;
  if (c.pWeak > 0 && !opts.noWeak) dmg = Math.floor(dmg * 0.75);
  if (e.vuln > 0) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked;
  const dealt = dmg - blocked;
  e.hp -= dealt;
  run.stats.damageDealt += dealt;
  events.push({ t: 'float', who: e.uid, text: blocked && !dealt ? 'Blocked' : `-${dealt}`, color: dealt ? '#ffd97a' : '#a9d4ff', size: dealt >= 14 ? 44 : 32 });
  events.push({ t: 'shake', who: e.uid }, { t: 'slash', who: e.uid });
  if (c.powers.burnOnAttack && opts.fromAttack && e.hp > 0) e.burn += c.powers.burnOnAttack;
  if (e.hp <= 0 && !e.countedDead) { e.countedDead = true; run.stats.kills++; events.push({ t: 'sfx', name: 'die' }); log(c, `${e.name} crumbles to ash.`); }
  return dealt;
}
function hitPlayer(run, raw, events, attacker) {
  const c = run.combat;
  let dmg = Math.max(0, raw);
  if (c.pVuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.playerBlock, dmg);
  c.playerBlock -= blocked;
  const dealt = dmg - blocked;
  run.hp -= dealt;
  events.push({ t: 'float', who: 'player', text: blocked && !dealt ? 'Blocked' : `-${dealt}`, color: dealt ? '#ff9d8a' : '#a9d4ff', size: dealt >= 14 ? 44 : 32 });
  events.push({ t: 'shake', who: 'player' });
  if (dealt > 0) events.push({ t: 'sfx', name: 'hurt' });
  if (attacker && hasRelic(run, 'thornCloak') && attacker.hp > 0) {
    attacker.hp -= 3;
    events.push({ t: 'float', who: attacker.uid, text: '-3 🌵', color: '#a8ecc0', size: 24 });
    if (attacker.hp <= 0 && !attacker.countedDead) { attacker.countedDead = true; run.stats.kills++; }
  }
  if (run.hp <= 0 && hasRelic(run, 'phoenixFeather') && !run.phoenixUsed) {
    run.phoenixUsed = true; run.hp = Math.ceil(run.maxHp * 0.3);
    events.push({ t: 'float', who: 'player', text: '🪶 Reborn!', color: '#ffd97a', size: 36 }, { t: 'sfx', name: 'heal' });
    log(c, 'The Phoenix Feather burns — Wren rises again!');
  }
  return dealt;
}

// ---------------- playing cards ----------------
export function canPlay(run, cardInst) {
  const c = run.combat; if (!c || c.busy) return false;
  const def = cardDef(cardInst);
  return !def.unplayable && def.cost <= c.energy;
}
export function playCard(run, handIndex, targetUid) {
  const c = run.combat;
  const cardInst = c.hand[handIndex];
  if (!cardInst || !canPlay(run, cardInst)) return null;
  const def = cardDef(cardInst);
  const fx = def.fx;
  const events = [{ t: 'sfx', name: def.type === 'power' ? 'power' : 'play' }];
  c.energy -= def.cost;
  c.hand.splice(handIndex, 1);
  run.stats.cardsPlayed++;
  const target = c.enemies.find(e => e.uid === targetUid && e.hp > 0) || alive(c)[0];
  const drum = def.type === 'attack' && hasRelic(run, 'warDrum') && !c.firstAttackUsed ? 5 : 0;
  if (def.type === 'attack') c.firstAttackUsed = true;

  const strike = (e, base, extra = {}) => hitEnemy(run, e, base + (extra.first ? drum : 0), events, { fromAttack: def.type === 'attack' });
  if (fx.dmg && target) {
    let base = fx.dmg;
    if (fx.doubleIfVuln && target.vuln > 0) base *= 2;
    if (fx.dmgPerBurn) base += fx.dmgPerBurn * target.burn;
    for (let i = 0; i < (fx.hits || 1); i++) if (target.hp > 0) strike(target, base, { first: i === 0 });
    events.push({ t: 'sfx', name: base >= 14 ? 'bigHit' : 'hit' });
  }
  if (fx.blockAsDmg && target) { strike(target, c.playerBlock, { first: true }); events.push({ t: 'sfx', name: 'hit' }); }
  if (fx.dmgPerDiscard && target) strike(target, fx.dmgPerDiscard * c.discardPile.length, { first: true });
  if (fx.dmgAll) { alive(c).forEach((e, i) => strike(e, fx.dmgAll, { first: i === 0 })); events.push({ t: 'sfx', name: 'bigHit' }); }
  if (fx.randomHits) for (let i = 0; i < fx.randomHits; i++) {
    const pool = alive(c); if (!pool.length) break;
    strike(run.rng.pick(pool), fx.dmg, { first: i === 0 });
  }
  if (fx.burn && target && target.hp > 0) { target.burn += fx.burn; events.push({ t: 'float', who: target.uid, text: `🔥 ${target.burn}`, color: '#ff9a3c', size: 26 }, { t: 'sfx', name: 'burn' }); }
  if (fx.burnAll) { for (const e of alive(c)) e.burn += fx.burnAll; events.push({ t: 'sfx', name: 'burn' }); }
  if (fx.weak && target) target.weak += fx.weak;
  if (fx.vuln && target) target.vuln += fx.vuln;
  if (fx.weakAll) for (const e of alive(c)) e.weak += fx.weakAll;
  if (fx.vulnAll) for (const e of alive(c)) e.vuln += fx.vulnAll;
  if (fx.block) { c.playerBlock += fx.block; events.push({ t: 'float', who: 'player', text: `🛡️ ${c.playerBlock}`, color: '#a9d4ff', size: 26 }, { t: 'sfx', name: 'block' }); }
  if (fx.str) { c.pStr += fx.str; events.push({ t: 'float', who: 'player', text: `💪 +${fx.str}`, color: '#a8ecc0', size: 26 }); }
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) { const h = heal(run, fx.heal); events.push({ t: 'float', who: 'player', text: `+${h} HP`, color: '#a8ecc0', size: 28 }, { t: 'sfx', name: 'heal' }); }
  if (fx.selfDmg) hitPlayer(run, fx.selfDmg, events);
  if (fx.power) {
    const p = fx.power;
    if (p.blockPerTurn) c.powers.blockPerTurn += p.blockPerTurn;
    if (p.burnOnAttack) c.powers.burnOnAttack += p.burnOnAttack;
    if (p.retainBlock) c.powers.retainBlock = true;
    if (p.burnAllPerTurn) c.powers.burnAllPerTurn += p.burnAllPerTurn;
    if (p.str) c.pStr += p.str;
  }
  if (fx.draw) drawCards(run, fx.draw, events);
  if (def.type === 'power' || def.exhaust) c.exhaustPile.push(cardInst); else c.discardPile.push(cardInst);
  log(c, `Played <b>${def.name}</b>${cardInst.up ? '+' : ''}.`);
  return events;
}

export function usePotion(run, slot) {
  const c = run.combat;
  const id = run.potions[slot];
  if (!c || !id || c.busy) return null;
  run.potions[slot] = null;
  const fx = POTIONS[id].fx;
  const events = [{ t: 'sfx', name: 'power' }];
  if (fx.randomDmg) { const pool = alive(c); if (pool.length) hitEnemy(run, run.rng.pick(pool), fx.randomDmg, events, { noStr: true, noWeak: true }); }
  if (fx.block) c.playerBlock += fx.block;
  if (fx.energy) c.energy += fx.energy;
  if (fx.heal) heal(run, fx.heal);
  if (fx.str) c.pStr += fx.str;
  if (fx.weakAll) for (const e of alive(c)) e.weak += fx.weakAll;
  log(c, `Used <b>${POTIONS[id].name}</b>.`);
  return events;
}

// Enemy phase, returned as steps so the UI can animate them one by one.
export function endTurn(run) {
  const c = run.combat;
  const steps = [];
  c.discardPile.push(...c.hand); c.hand = [];
  if (c.pWeak > 0) c.pWeak--;
  if (c.pVuln > 0) c.pVuln--;
  const row = run.currentNode ? run.map.byId[run.currentNode].row : 0;
  for (const e of alive(c)) {
    const events = [];
    e.block = 0;
    if (e.burn > 0) {
      e.hp -= e.burn;
      events.push({ t: 'float', who: e.uid, text: `🔥 -${e.burn}`, color: '#ff9a3c', size: 30 }, { t: 'sfx', name: 'burn' }, { t: 'shake', who: e.uid });
      e.burn = Math.max(0, e.burn - 1);
      if (e.hp <= 0 && !e.countedDead) { e.countedDead = true; run.stats.kills++; log(c, `${e.name} burns away.`); }
    }
    if (e.hp > 0) {
      const m = e.intent;
      events.push({ t: 'lunge', who: e.uid });
      if (m.kind === 'attack' || m.kind === 'attackDebuff') {
        for (let i = 0; i < (m.hits || 1); i++) {
          if (run.hp <= 0) break;
          const raw = Math.floor(((m.dmg || 0) + e.str) * (e.weak > 0 ? 0.75 : 1));
          hitPlayer(run, raw, events, e);
        }
        if (m.weak) c.pWeak += m.weak;
        log(c, `${e.name} attacks.`);
      } else if (m.kind === 'defend') {
        e.block += m.block;
        events.push({ t: 'float', who: e.uid, text: `🛡️ ${e.block}`, color: '#a9d4ff', size: 26 }, { t: 'sfx', name: 'block' });
        log(c, `${e.name} braces behind its guard.`);
      } else if (m.kind === 'buff') {
        e.str += m.str || 0; if (m.block) e.block += m.block;
        events.push({ t: 'float', who: e.uid, text: `💪 +${m.str}`, color: '#a8ecc0', size: 26 }, { t: 'sfx', name: 'power' });
        log(c, `${e.name} grows stronger.`);
      } else if (m.kind === 'debuff') {
        if (m.weak) c.pWeak += m.weak;
        if (m.vuln) c.pVuln += m.vuln;
        events.push({ t: 'float', who: 'player', text: m.vuln ? '🌀 Vulnerable' : '🌀 Weak', color: '#d9b8ff', size: 26 });
        log(c, `${e.name} curses Wren.`);
      }
    }
    if (e.weak > 0) e.weak--;
    if (e.vuln > 0) e.vuln--;
    e.intent = e.hp > 0 ? rollIntent(run, e, row) : null;
    steps.push(events);
    if (run.hp <= 0) break;
  }
  if (run.hp > 0 && alive(c).length) beginPlayerTurn(run);
  return steps;
}

export function combatOutcome(run) {
  if (run.hp <= 0) return 'defeat';
  if (run.combat && alive(run.combat).length === 0) return 'victory';
  return null;
}
export function makeRewards(run, nodeType) {
  const elite = nodeType === 'elite', boss = nodeType === 'boss';
  const gold = gainGold(run, boss ? 120 : elite ? run.rng.int(55, 80) : run.rng.int(18, 34));
  const reward = {
    gold, nodeType,
    cards: boss ? [] : rollRewardCards(run.rng, hasRelic(run, 'scholarsLens') ? 4 : 3, elite),
    relic: (elite || boss) ? addRelic(run, randomRelic(run)) : null,
    potion: run.rng.chance(0.35) ? run.rng.pick(Object.keys(POTIONS)) : null,
  };
  heal(run, 2); // the lantern's warmth
  if (hasRelic(run, 'bloodVial')) heal(run, 2);
  return reward;
}

// ---------------- nodes / meta screens ----------------
export function enterNode(run, node) {
  node.done = true;
  run.currentNode = node.id;
  run.visited.push(node.id);
  run.pendingNodeType = node.type;
  if (['battle', 'elite', 'boss'].includes(node.type)) { startCombat(run, node.type); run.screen = 'combat'; }
  else if (node.type === 'rest') run.screen = 'rest';
  else if (node.type === 'shop') { run.shop = makeShop(run); run.screen = 'shop'; }
  else if (node.type === 'treasure') {
    run.reward = { gold: gainGold(run, run.rng.int(35, 60)), cards: [], relic: addRelic(run, randomRelic(run)),
                   potion: run.rng.pick(Object.keys(POTIONS)), nodeType: 'treasure' };
    run.screen = 'reward';
  } else if (node.type === 'event') { run.event = run.rng.pick(EVENTS); run.screen = 'event'; }
  return run.screen;
}
export function makeShop(run) {
  const cards = rollRewardCards(run.rng, 4).map(id => ({
    id, price: Math.round(CARD_PRICE[CARDS[id].rarity] * (0.9 + run.rng.next() * 0.25)), sold: false,
  }));
  const relicId = randomRelic(run);
  return { cards, relic: relicId ? { id: relicId, price: 165, sold: false } : null,
           potion: { id: run.rng.pick(Object.keys(POTIONS)), price: 42, sold: false },
           healPrice: 52, removePrice: 78, removed: false };
}
export function applyEventFx(run, fx) {
  const msgs = [];
  if (fx.gold) { if (fx.gold > 0) msgs.push(`+${gainGold(run, fx.gold)} gold`); else run.gold += fx.gold; }
  if (fx.heal) msgs.push(`Healed ${heal(run, fx.heal)} HP`);
  if (fx.maxHp) { run.maxHp += fx.maxHp; heal(run, fx.maxHp); msgs.push(`+${fx.maxHp} Max HP`); }
  if (fx.selfDmg) { run.hp = Math.max(1, run.hp - fx.selfDmg); msgs.push(`-${fx.selfDmg} HP`); }
  if (fx.curse) { run.deck.push(inst('heavyAsh')); msgs.push('Heavy Ash added to your deck'); }
  if (fx.relic) { const id = addRelic(run, randomRelic(run)); if (id) msgs.push(`Relic: ${RELICS[id].name}`); }
  if (fx.potion) msgs.push(addPotion(run) ? 'Gained a potion' : 'Potion slots full');
  if (fx.upgradeRandom) {
    const pool = run.deck.filter(d => !d.up && CARDS[d.id].rarity !== 'curse');
    if (pool.length) { const d = run.rng.pick(pool); d.up = true; msgs.push(`Upgraded ${CARDS[d.id].name}`); }
  }
  return msgs;
}
export function addCardToDeck(run, id) { run.deck.push(inst(id)); }
export { inst as newCardInst };
