// Boot, input, screen flow, effects and the ember particle field.
import { newRun, enterNode, playCard, endTurn, usePotion, combatOutcome, makeRewards,
         addCardToDeck, addPotion, heal, applyEventFx, alive } from './engine.js';
import { cardDef } from './data-cards.js';
import { sfx } from './audio.js';
import * as ui from './ui.js';

const app = document.getElementById('app');
const fxLayer = document.getElementById('fx');
const tooltip = document.getElementById('tooltip');
const params = new URLSearchParams(location.search);

let run = null;
const state = { screen: 'title', selected: null, overlay: null, picker: null, banner: null, message: null };

function stageScale() {
  const stage = document.getElementById('stage');
  if (stage) stage.style.transform = `scale(${Math.min(innerWidth / 1280, innerHeight / 720)})`;
}
addEventListener('resize', stageScale);

function render() {
  let body = '';
  if (state.screen === 'title') body = ui.titleHtml();
  else if (!run) body = ui.titleHtml();
  else if (state.screen === 'combat') body = ui.topbarHtml(run, sfx.muted) + ui.combatHtml(run, state);
  else if (state.screen === 'map') body = ui.topbarHtml(run, sfx.muted) + ui.mapHtml(run);
  else if (state.screen === 'reward') body = ui.topbarHtml(run, sfx.muted) + ui.rewardHtml(run);
  else if (state.screen === 'rest') body = ui.topbarHtml(run, sfx.muted) + ui.restHtml(run);
  else if (state.screen === 'shop') body = ui.topbarHtml(run, sfx.muted) + ui.shopHtml(run);
  else if (state.screen === 'event') body = ui.topbarHtml(run, sfx.muted) + ui.eventHtml(run);
  else if (state.screen === 'end') body = ui.endHtml(run, run.over === 'victory');
  if (state.overlay === 'how') body += ui.howHtml();
  if (state.overlay === 'deck' && run) body += ui.cardGridHtml('🂠 Your Deck', `${run.deck.length} cards · HP ${Math.max(0, run.hp)}/${run.maxHp} · 🪙 ${run.gold}`, run.deck, 'noop');
  if (state.overlay === 'pile' && run && run.combat) {
    const pile = state.picker === 'draw'
      ? run.combat.drawPile.slice().sort((a, b) => a.id.localeCompare(b.id))
      : run.combat.discardPile;
    body += ui.cardGridHtml(state.picker === 'draw' ? '🂠 Draw Pile' : '♻️ Discard Pile',
      state.picker === 'draw' ? 'Shown sorted — the order is fate’s secret.' : 'These shuffle back when the draw pile runs out.', pile, 'noop');
  }
  if (state.overlay === 'upgrade' && run) {
    const list = run.deck.map((d, i) => ({ d, i })).filter(x => !x.d.up && cardDef(x.d).rarity !== 'curse');
    state.pickerList = list;
    body += ui.cardGridHtml('🔨 Upgrade a Card', 'Choose one card to upgrade permanently.', list.map(x => x.d), 'pick-upgrade');
  }
  if (state.overlay === 'remove' && run) {
    state.pickerList = run.deck.map((d, i) => ({ d, i }));
    body += ui.cardGridHtml('🗑️ Remove a Card', 'Choose one card to remove from your deck forever.', run.deck, 'pick-remove');
  }
  if (state.message) {
    body += `<div class="overlay fadein"><div style="font-size:64px">${state.message.glyph}</div>
      <h2>${ui.esc(state.message.title)}</h2><div class="sub">${state.message.body}</div>
      <button class="btn big" data-action="message-ok">Continue ↑</button></div>`;
  }
  app.innerHTML = `<div id="stage">${body}</div>`;
  stageScale();
}

function floatAt(who, text, color, size) {
  const el = document.querySelector(`[data-who="${who}"]`);
  if (!el) return;
  const r = el.getBoundingClientRect();
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  const d = document.createElement('div');
  d.className = 'floatnum';
  d.textContent = text;
  d.style.cssText = `left:${r.left + r.width / 2 - 40 + (Math.random() * 36 - 18)}px;top:${r.top + r.height * 0.34}px;
    width:120px;text-align:center;color:${color};font-size:${size * scale}px`;
  fxLayer.appendChild(d);
  setTimeout(() => d.remove(), 1200);
}
function slashAt(who) {
  const el = document.querySelector(`[data-who="${who}"]`);
  if (!el) return;
  const r = el.getBoundingClientRect();
  const scale = Math.min(innerWidth / 1280, innerHeight / 720);
  const d = document.createElement('div');
  d.className = 'slash'; d.textContent = '💥';
  d.style.cssText = `left:${r.left + r.width / 2 - 42 * scale}px;top:${r.top + r.height * 0.3}px;font-size:${84 * scale}px`;
  fxLayer.appendChild(d);
  setTimeout(() => d.remove(), 420);
}
function playEvents(events) {
  for (const ev of events || []) {
    if (ev.t === 'float') floatAt(ev.who, ev.text, ev.color, ev.size || 30);
    else if (ev.t === 'slash') slashAt(ev.who);
    else if (ev.t === 'shake' || ev.t === 'lunge') {
      const el = document.querySelector(`[data-who="${ev.who}"]`);
      if (el) {
        el.style.setProperty('--dir', ev.who === 'player' ? '44px' : '-44px');
        el.classList.remove('hit', 'lunge'); void el.offsetWidth;
        el.classList.add(ev.t === 'shake' ? 'hit' : 'lunge');
      }
    } else if (ev.t === 'sfx' && sfx[ev.name]) sfx[ev.name]();
  }
}
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
function banner(text) {
  state.banner = text; render();
  setTimeout(() => { if (state.banner === text) { state.banner = null; render(); } }, 1500);
}

function startRun(seed) {
  run = newRun(seed ?? Math.floor(Math.random() * 1e9));
  state.screen = 'map'; state.selected = null; state.overlay = null; state.message = null;
  sfx.unlock(); sfx.turn();
  render();
}
function toMap() {
  state.screen = 'map'; state.selected = null; state.overlay = null; state.message = null;
  render();
}
function afterCombatCheck() {
  const outcome = combatOutcome(run);
  if (!outcome) return false;
  if (outcome === 'defeat') {
    run.over = 'defeat'; state.screen = 'end'; sfx.lose(); render(); return true;
  }
  const nodeType = run.combat.nodeType;
  run.reward = makeRewards(run, nodeType);
  if (run.reward.potion && !addPotion(run, run.reward.potion)) run.reward.potion = null;
  run.combat = null;
  state.screen = 'reward'; state.selected = null;
  sfx.win(); setTimeout(() => sfx.gold(), 350);
  render();
  return true;
}
function doPlay(index, targetUid) {
  const events = playCard(run, index, targetUid);
  state.selected = null;
  render();
  playEvents(events);
  setTimeout(() => afterCombatCheck(), 650);
}
async function doEndTurn() {
  const c = run.combat;
  if (!c || c.busy) return;
  c.busy = true; state.selected = null;
  banner('Enemy Turn');
  await sleep(620);
  const steps = endTurn(run);
  render();
  for (const events of steps) { playEvents(events); await sleep(560); }
  c.busy = false;
  if (!afterCombatCheck()) { banner(`Turn ${c.turn}`); sfx.turn(); render(); }
}

const actions = {
  start: () => startRun(),
  title: () => { state.screen = 'title'; state.overlay = null; render(); },
  how: () => { state.overlay = 'how'; sfx.click(); render(); },
  'close-overlay': () => { state.overlay = null; render(); },
  deck: () => { if (run) { state.overlay = 'deck'; sfx.click(); render(); } },
  pile: (el) => { state.picker = el.dataset.pile; state.overlay = 'pile'; render(); },
  mute: () => { sfx.toggleMute(); render(); },
  node: (el) => {
    const node = run.map.byId[el.dataset.id];
    sfx.click();
    enterNode(run, node);
    state.screen = run.screen; state.selected = null;
    render();
    if (state.screen === 'combat') banner(node.type === 'boss' ? '👑 The Ashen King' : node.type === 'elite' ? '💀 Elite!' : '⚔️ Battle!');
  },
  card: (el) => {
    const i = Number(el.dataset.index);
    const cardInst = run.combat.hand[i];
    if (!cardInst || run.combat.busy) return;
    const def = cardDef(cardInst);
    if (def.unplayable || def.cost > run.combat.energy) { sfx.hurt(); return; }
    if (def.target === 'enemy' && alive(run.combat).length > 1) {
      state.selected = state.selected === i ? null : i;
      sfx.click(); render();
    } else doPlay(i, alive(run.combat)[0]?.uid);
  },
  enemy: (el) => {
    if (state.selected === null || !run.combat || run.combat.busy) return;
    doPlay(state.selected, Number(el.dataset.uid));
  },
  endturn: () => doEndTurn(),
  potion: (el) => {
    if (state.screen !== 'combat') return;
    const events = usePotion(run, Number(el.dataset.slot));
    render(); playEvents(events);
    setTimeout(() => afterCombatCheck(), 600);
  },
  'reward-card': (el) => {
    addCardToDeck(run, run.reward.cards[Number(el.dataset.index)]);
    sfx.play();
    if (run.reward.nodeType === 'boss') { run.over = 'victory'; state.screen = 'end'; render(); }
    else toMap();
  },
  'reward-skip': () => {
    sfx.click();
    if (run.reward && run.reward.nodeType === 'boss') { run.over = 'victory'; state.screen = 'end'; sfx.win(); render(); }
    else toMap();
  },
  'rest-heal': () => { heal(run, Math.floor(run.maxHp * 0.3)); sfx.heal(); toMap(); },
  'rest-upgrade': () => { state.overlay = 'upgrade'; state.afterPicker = 'map'; render(); },
  'pick-upgrade': (el) => {
    const item = state.pickerList[Number(el.dataset.index)];
    if (item) { run.deck[item.i].up = true; sfx.power(); }
    state.overlay = null;
    if (state.afterPicker === 'map') toMap(); else render();
  },
  'pick-remove': (el) => {
    const item = state.pickerList[Number(el.dataset.index)];
    if (item) run.deck.splice(item.i, 1);
    sfx.play(); state.overlay = null;
    if (state.afterPicker === 'map') toMap(); else render();
  },
  'shop-card': (el) => {
    const item = run.shop.cards[Number(el.dataset.index)];
    if (item.sold || run.gold < item.price) { sfx.hurt(); return; }
    run.gold -= item.price; item.sold = true;
    addCardToDeck(run, item.id); sfx.gold(); render();
  },
  'shop-relic': () => {
    const item = run.shop.relic;
    if (!item || item.sold || run.gold < item.price) return;
    run.gold -= item.price; item.sold = true;
    run.relics.push(item.id);
    if (item.id === 'travelersPack') { run.maxHp += 10; heal(run, 10); }
    sfx.power(); render();
  },
  'shop-potion': () => {
    const item = run.shop.potion;
    if (item.sold || run.gold < item.price) return;
    if (!addPotion(run, item.id)) { sfx.hurt(); return; }
    run.gold -= item.price; item.sold = true; sfx.gold(); render();
  },
  'shop-heal': () => {
    if (run.gold < run.shop.healPrice) return;
    run.gold -= run.shop.healPrice; heal(run, 25); sfx.heal(); render();
  },
  'shop-remove': () => { state.overlay = 'remove'; state.afterPicker = 'shop'; run.gold -= run.shop.removePrice; run.shop.removed = true; render(); },
  leave: () => { sfx.click(); toMap(); },
  'event-opt': (el) => {
    const opt = run.event.options[Number(el.dataset.index)];
    if (opt.need && opt.need.gold && run.gold < opt.need.gold) return;
    const msgs = applyEventFx(run, opt.fx);
    sfx.gold();
    if (opt.fx.removeCard) { state.overlay = 'remove'; state.afterPicker = 'map'; state.screen = 'map'; render(); return; }
    state.message = { glyph: run.event.glyph, title: run.event.title,
      body: msgs.length ? msgs.join(' · ') : 'The ash settles. Nothing changes — this time.' };
    state.screen = 'map';
    render();
  },
  'message-ok': () => { state.message = null; toMap(); },
  noop: () => {},
};

document.addEventListener('click', (e) => {
  sfx.unlock();
  const el = e.target.closest('[data-action]');
  if (el && actions[el.dataset.action]) { actions[el.dataset.action](el, e); return; }
  if (state.selected !== null && state.screen === 'combat') { state.selected = null; render(); }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (state.overlay) { state.overlay = null; render(); }
    else if (state.selected !== null) { state.selected = null; render(); }
    return;
  }
  if (state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); startRun(); return; }
  if (state.screen !== 'combat' || !run || !run.combat || run.combat.busy) return;
  if (e.key === ' ' || e.key.toLowerCase() === 'e') { e.preventDefault(); doEndTurn(); }
  else if (e.key.toLowerCase() === 'd') { state.overlay = 'deck'; render(); }
  else if (/^[1-9]$/.test(e.key)) {
    const i = Number(e.key) - 1;
    const fake = { dataset: { index: String(i) } };
    if (run.combat.hand[i]) actions.card(fake);
  }
});
document.addEventListener('mouseover', (e) => {
  const el = e.target.closest('[data-tip]');
  if (!el) { tooltip.style.opacity = '0'; return; }
  tooltip.innerHTML = el.dataset.tip;
  tooltip.style.opacity = '1';
  const r = el.getBoundingClientRect();
  tooltip.style.left = `${Math.min(innerWidth - 296, Math.max(8, r.left + r.width / 2 - 140))}px`;
  tooltip.style.top = `${r.bottom + 10 > innerHeight - 110 ? r.top - 96 : r.bottom + 10}px`;
});

// Ember particles drifting up through the dark.
(function embers() {
  const canvas = document.getElementById('embers');
  const ctx = canvas.getContext('2d');
  let W, H, parts = [];
  const resize = () => { W = canvas.width = innerWidth; H = canvas.height = innerHeight; };
  resize(); addEventListener('resize', resize);
  for (let i = 0; i < 90; i++) parts.push({
    x: Math.random(), y: Math.random(), r: 0.8 + Math.random() * 2.4,
    vy: 0.0004 + Math.random() * 0.0011, sway: Math.random() * Math.PI * 2,
  });
  (function frame(t) {
    ctx.clearRect(0, 0, W, H);
    for (const p of parts) {
      p.y -= p.vy; if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
      const x = (p.x + Math.sin(t / 1600 + p.sway) * 0.008) * W;
      const tw = 0.45 + 0.55 * Math.abs(Math.sin(t / 700 + p.sway));
      ctx.beginPath();
      ctx.arc(x, p.y * H, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255,${140 + Math.floor(60 * tw)},60,${0.5 * tw})`;
      ctx.shadowColor = 'rgba(255,140,50,.9)'; ctx.shadowBlur = 8;
      ctx.fill(); ctx.shadowBlur = 0;
    }
    requestAnimationFrame(frame);
  })(0);
})();

// Screenshot staging (?shot=...): real game states, seeded, for the entry's screenshots.
function stageShot(name, seed) {
  run = newRun(seed);
  const give = (ids) => ids.forEach(id => addCardToDeck(run, id));
  if (name === 'title') { state.screen = 'title'; render(); return; }
  if (name === 'map') {
    run.hp = 54; run.gold = 187;
    run.relics = ['ironLantern', 'swiftBoots', 'goldenIdol'];
    run.potions = ['fire', 'energy'];
    give(['cleave', 'burningBrand', 'sidestep', 'wildfire', 'warCry', 'frenzy']);
    run.deck[2].up = true; run.deck[10].up = true;
    let node = run.map.rows[0][1];
    for (let r = 0; r < 3; r++) {
      node.done = true; run.visited.push(node.id); run.currentNode = node.id;
      node = run.map.byId[node.next[0]];
    }
    state.screen = 'map'; render(); return;
  }
  if (name === 'reward') {
    run.hp = 47; run.gold = 164; run.relics = ['ironLantern', 'warDrum']; run.potions = ['heal', null];
    run.currentNode = run.map.rows[3][0].id;
    run.reward = { gold: 68, cards: ['meteorSigil', 'emberHeart', 'execute'], relic: 'emberCharm', potion: 'fire', nodeType: 'elite' };
    run.relics.push('emberCharm');
    state.screen = 'reward'; render(); return;
  }
  // combat / boss
  const boss = name === 'boss';
  run.hp = boss ? 58 : 63; run.gold = boss ? 231 : 142;
  run.relics = boss ? ['ironLantern', 'emberCharm', 'warDrum', 'thornCloak'] : ['ironLantern', 'swiftBoots', 'warDrum'];
  run.potions = ['fire', 'block'];
  give(['cleave', 'burningBrand', 'wildfire', 'frenzy', 'emberHeart', 'execute']);
  const node = boss ? run.map.byId.boss : run.map.rows[2][1];
  node.type = boss ? 'boss' : 'battle';
  enterNode(run, node);
  const c = run.combat;
  if (!boss && c.enemies.length === 1) { /* keep single foe, richer hand below */ }
  c.hand = ['wildfire', 'burningBrand', 'shieldSlam', 'sidestep', 'frenzy'].map((id, i) => ({ uid: 9000 + i, id, up: i === 1 }));
  if (boss) c.hand = ['meteorSigil', 'dragonsBreath', 'aegisDawn', 'timeEmber', 'execute'].map((id, i) => ({ uid: 9100 + i, id, up: i === 1 }));
  c.energy = boss ? 4 : 3; c.maxEnergy = boss ? 4 : 3;
  c.playerBlock = 11; c.pStr = 2; c.turn = boss ? 4 : 3;
  c.drawPile = c.drawPile.slice(0, 7); c.discardPile = run.deck.slice(0, 4).map(d => ({ ...d }));
  c.enemies.forEach((e, i) => { e.burn = i === 0 ? 4 : 2; e.vuln = i === 0 ? 2 : 0; e.hp = Math.floor(e.maxHp * (boss ? 0.62 : 0.72)); });
  c.log = boss
    ? ['The Ashen King raises his scepter.', 'Played <b>Ember Heart</b>.', 'Played <b>Dragon’s Breath</b> — 🔥 Burn rises.']
    : ['Ash Hounds circle through the smoke.', 'Played <b>Ember Heart</b>.', 'Played <b>Burning Brand</b> — 🔥 Burn rises.'];
  state.screen = 'combat'; render();
  setTimeout(() => {
    floatAt(c.enemies[0].uid, '-14', '#ffd97a', 40);
    floatAt(c.enemies[0].uid, '🔥 4', '#ff9a3c', 27);
    slashAt(c.enemies[0].uid);
  }, 60);
}

const shot = params.get('shot');
if (shot) stageShot(shot, Number(params.get('seed') || 7));
else render();
