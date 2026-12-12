// All screen rendering: title, combat arena, branching map, rewards, shop, rest, events.
import { CARDS, cardDef, cardText } from './data-cards.js';
import { RELICS, POTIONS } from './data-enemies.js';
import { heroArt, enemyArt, spireBackdrop, NODE_GLYPH, NODE_LABEL } from './art.js';
import { intentText, alive, availableNodes } from './engine.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(cardInst, opts = {}) {
  const def = cardDef(cardInst);
  const classes = ['card', def.type, def.rarity, opts.cls || ''].join(' ');
  const attrs = opts.attrs || '';
  return `<div class="${classes}" ${attrs} style="${opts.style || ''}" title="">
    <div class="chead"><div class="cost">${def.cost < 0 ? '✕' : def.cost}</div>
      <div class="cname">${esc(def.name)}${cardInst.up ? ' <span class="up">+</span>' : ''}</div></div>
    <div class="cart"><span class="glyph">${def.glyph}</span></div>
    <div class="ctype">${def.type}</div>
    <div class="ctext">${cardText(cardInst)}</div>
    <div class="cfoot"><span class="rar">${def.rarity === 'starter' ? 'starter' : def.rarity}</span>${def.exhaust ? '<span>· exhaust</span>' : ''}</div>
    ${opts.key ? `<div class="key">${opts.key}</div>` : ''}
  </div>`;
}

export function topbarHtml(run, sfxMuted) {
  const row = run.currentNode ? run.map.byId[run.currentNode].row : -1;
  const relics = run.relics.map(id =>
    `<div class="relic" data-tip="<b>${RELICS[id].name}</b><br>${RELICS[id].text}">${RELICS[id].glyph}</div>`).join('');
  const potions = run.potions.map((id, i) => id
    ? `<div class="potion" data-action="potion" data-slot="${i}" data-tip="<b>${POTIONS[id].name}</b><br>${POTIONS[id].text}<br><i>Click to use in combat.</i>">${POTIONS[id].glyph}</div>`
    : `<div class="potion empty" data-tip="Empty potion slot">·</div>`).join('');
  return `<div class="topbar">
    <div class="brand">CINDERFALL</div>
    <div class="stat"><span class="ic">❤️</span><b>${Math.max(0, run.hp)}</b>/${run.maxHp}</div>
    <div class="stat"><span class="ic">🪙</span><b>${run.gold}</b></div>
    <div class="stat"><span class="ic">🗼</span>Floor <b>${Math.max(1, row + 1)}</b>/9</div>
    <div class="relicrow">${relics}</div>
    <div class="spacer"></div>
    <div class="relicrow">${potions}</div>
    <button class="iconbtn" data-action="deck" data-tip="View your deck (${run.deck.length} cards) — key D">🂠</button>
    <button class="iconbtn" data-action="mute" data-tip="Sound on/off">${sfxMuted ? '🔇' : '🔊'}</button>
  </div>`;
}

export function titleHtml() {
  const deco = ['meteorSigil', 'crownCinders', 'dragonsBreath', 'aegisDawn', 'wildfire'];
  const cards = deco.map((id, i) =>
    cardHtml({ id, up: i === 2 }, { style: `--r:${(i - 2) * 7}deg;--y:${Math.abs(i - 2) * 12}px` })).join('');
  return `<div class="title-wrap fadein">
    <div class="title-art">${spireBackdrop()}</div>
    <div class="title-logo">
      <div class="kicker">A roguelike deckbuilder</div>
      <h1>CINDERFALL</h1>
      <p>Wren, last lantern-bearer, climbs the Ashen Spire. Her deck is the only light left.</p>
    </div>
    <div class="title-menu">
      <button class="btn big" data-action="start">▶ &nbsp;Start the Climb</button>
      <button class="btn big ghost" data-action="how">How to Play</button>
    </div>
    <div class="title-feats">
      <div class="feat"><b>🗺️ Branching map</b>9 floors, your route</div>
      <div class="feat"><b>⚔️ Enemy intents</b>plan every turn</div>
      <div class="feat"><b>🔥 Burn builds</b>36 cards, real combos</div>
      <div class="feat"><b>👑 The Ashen King</b>one boss, no mercy</div>
    </div>
    <div class="title-cards">${cards}</div>
  </div>`;
}

function statusChips(list) {
  return `<div class="statuses">${list.filter(Boolean).join('')}</div>`;
}
const chip = (cls, icon, n, tip) => n > 0
  ? `<span class="status ${cls}" data-tip="${tip}">${icon} ${n}</span>` : '';

export function combatHtml(run, ui) {
  const c = run.combat;
  const foes = c.enemies;
  const xs = foes.length === 1 ? [760] : foes.length === 2 ? [600, 905] : [520, 765, 1010];
  const playerStatuses = statusChips([
    chip('buff', '💪', c.pStr, '<b>Strength</b>: your Attacks deal that much extra damage.'),
    chip('debuff', '🌀', c.pWeak, '<b>Weak</b>: your Attacks deal 25% less damage.'),
    chip('debuff', '🎯', c.pVuln, '<b>Vulnerable</b>: you take 50% more damage.'),
    c.powers.blockPerTurn ? chip('buff', '🧘', c.powers.blockPerTurn, '<b>Iron Stance</b>: Block each turn.') : '',
    c.powers.burnOnAttack ? chip('buff', '❤️‍🔥', c.powers.burnOnAttack, '<b>Ember Heart</b>: Attacks apply Burn.') : '',
    c.powers.retainBlock ? chip('buff', '🪨', 1, '<b>Stone Skin</b>: Block does not expire.') : '',
  ]);
  const player = `<div class="fighter" data-who="player" style="left:64px">
    ${c.playerBlock > 0 ? `<div class="blockchip" data-tip="<b>Block</b>: prevents that much damage.">🛡️${c.playerBlock}</div>` : ''}
    <div class="art"><div class="idle-bob">${heroArt()}</div></div><div class="shadow"></div>
    <div class="fname">Wren, Lantern-Bearer</div>
    <div class="hpbar"><div class="fill ${run.hp / run.maxHp < 0.3 ? 'low' : ''}" style="transform:scaleX(${Math.max(0, run.hp) / run.maxHp})"></div>
      <div class="num">❤️ ${Math.max(0, run.hp)} / ${run.maxHp}</div></div>
    ${playerStatuses}</div>`;

  const enemies = foes.map((e, i) => {
    const intent = e.hp > 0 ? intentText(e) : null;
    const targetable = ui.selected !== null && e.hp > 0;
    return `<div class="fighter ${e.hp <= 0 ? 'dead' : ''} ${targetable ? 'targetable' : ''}"
        data-who="${e.uid}" data-action="enemy" data-uid="${e.uid}" style="left:${xs[i]}px">
      ${intent ? `<div class="intent ${intent.cls}" data-tip="<b>Intent:</b> ${intent.word}. Plan around it!">${intent.icon} ${intent.label} <small>${intent.word}</small></div>` : ''}
      ${e.block > 0 ? `<div class="blockchip">🛡️${e.block}</div>` : ''}
      <div class="art"><div class="idle-bob" style="animation-delay:${i * 0.7}s;transform:scale(${e.scale})">${enemyArt(e.art, e.name)}</div></div>
      <div class="shadow"></div>
      <div class="fname">${esc(e.name)}</div>
      <div class="hpbar"><div class="fill" style="transform:scaleX(${Math.max(0, e.hp) / e.maxHp})"></div>
        <div class="num">❤️ ${Math.max(0, e.hp)} / ${e.maxHp}</div></div>
      ${statusChips([
        chip('debuff', '🔥', e.burn, '<b>Burn</b>: takes that much damage at the start of its turn, then Burn drops by 1.'),
        chip('buff', '💪', e.str, '<b>Strength</b>: its Attacks deal that much extra damage.'),
        chip('debuff', '🌀', e.weak, '<b>Weak</b>: its Attacks deal 25% less damage.'),
        chip('debuff', '🎯', e.vuln, '<b>Vulnerable</b>: takes 50% more damage.'),
      ])}
    </div>`;
  }).join('');

  const n = c.hand.length;
  const hand = c.hand.map((cardInst, i) => {
    const def = cardDef(cardInst);
    const playable = !def.unplayable && def.cost <= c.energy && !c.busy;
    const mid = (n - 1) / 2;
    const style = `--r:${(i - mid) * 4.2}deg;--y:${Math.abs(i - mid) * Math.abs(i - mid) * 3.4}px`;
    return cardHtml(cardInst, {
      style, key: i < 9 ? String(i + 1) : '',
      cls: `${playable ? 'playable' : 'unplayable'} ${ui.selected === i ? 'selected' : ''}`,
      attrs: `data-action="card" data-index="${i}"`,
    });
  }).join('');

  const logHtml = c.log.slice(-4).map((l, i, a) =>
    `<div class="${i < a.length - 1 ? 'old' : ''}">${l}</div>`).join('');

  return `<div class="arena">
    <div class="title-art" style="opacity:.55">${spireBackdrop()}</div>
    <div class="ground"></div>
    <div class="combatlog">${logHtml}</div>
    ${player}${enemies}
    <div class="handzone">
      <div class="energyorb" data-tip="<b>Energy</b>: spend it to play cards. Refills each turn.">
        <div class="n">${c.energy}/${c.maxEnergy}</div><div class="l">Energy</div></div>
      <div class="pile draw" data-action="pile" data-pile="draw" data-tip="Your draw pile">
        <div class="stack">🂠</div><div class="cnt">${c.drawPile.length}</div><div class="lbl">Draw</div></div>
      <div class="hand">${hand}</div>
      <div class="pile discard" data-action="pile" data-pile="discard" data-tip="Your discard pile">
        <div class="stack">♻️</div><div class="cnt">${c.discardPile.length}</div><div class="lbl">Discard</div></div>
      <div class="endturn">
        <button class="btn" data-action="endturn" ${c.busy ? 'disabled' : ''}>End Turn ⏭</button>
        <div class="hint">SPACE / E · cards 1–9 · D deck</div>
      </div>
    </div>
    ${ui.banner ? `<div class="turnbanner">${esc(ui.banner)}</div>` : ''}
  </div>`;
}

export function mapHtml(run) {
  const avail = new Set(availableNodes(run).map(n => n.id));
  const W = 880, H = 560;
  const pos = (node) => ({ x: 40 + node.x * (W - 80), y: H - 34 - node.row * ((H - 78) / 8) });
  let edges = '', nodes = '';
  for (const row of run.map.rows) for (const node of row) {
    const p = pos(node);
    for (const nextId of node.next) {
      const q = pos(run.map.byId[nextId]);
      const taken = run.visited.includes(node.id) && run.visited.includes(nextId);
      edges += `<path class="mapedge ${taken ? 'taken' : ''}" d="M${p.x} ${p.y} Q${(p.x + q.x) / 2} ${(p.y + q.y) / 2} ${q.x} ${q.y}"/>`;
    }
  }
  for (const row of run.map.rows) for (const node of row) {
    const p = pos(node);
    const cls = ['node', node.type, node.done ? 'done' : '', avail.has(node.id) ? 'avail' : ''].join(' ');
    const r = node.type === 'boss' ? 36 : 27;
    nodes += `<g class="${cls}" ${avail.has(node.id) ? `data-action="node" data-id="${node.id}"` : ''}
        data-tip="<b>${NODE_LABEL[node.type]}</b>${avail.has(node.id) ? '<br>Click to travel here.' : ''}">
      ${avail.has(node.id) ? `<circle cx="${p.x}" cy="${p.y}" r="${r + 9}" fill="none" stroke="rgba(255,201,94,.5)" stroke-width="2"><animate attributeName="r" values="${r + 5};${r + 13};${r + 5}" dur="1.6s" repeatCount="indefinite"/></circle>` : ''}
      <circle class="core" cx="${p.x}" cy="${p.y}" r="${r}"/>
      <text x="${p.x}" y="${p.y + 1}">${NODE_GLYPH[node.type]}</text>
      ${node.type === 'boss' ? `<text class="nlabel" x="${p.x}" y="${p.y + r + 16}" style="fill:#ffb1a8;font-weight:700">ASHEN KING</text>` : ''}
      ${avail.has(node.id) && node.type !== 'boss' ? `<text class="nlabel" x="${p.x}" y="${p.y + r + 15}" style="fill:#ffc95e;font-weight:700">${NODE_LABEL[node.type]}</text>` : ''}
      ${run.currentNode === node.id ? `<circle cx="${p.x}" cy="${p.y}" r="${r + 6}" fill="none" stroke="#4fd8c4" stroke-width="3"/><text x="${p.x}" y="${p.y - r - 12}" style="font-size:13px;fill:#4fd8c4;font-weight:700;letter-spacing:.14em">🏮 YOU</text>` : ''}
    </g>`;
  }
  const deckMini = run.deck.map(d =>
    `<span class="${CARDS[d.id].type === 'attack' ? 'atk' : CARDS[d.id].type === 'power' ? 'pwr' : 'skl'}">${esc(CARDS[d.id].name)}${d.up ? '+' : ''}</span>`).join('');
  const legend = Object.keys(NODE_GLYPH).map(t => `<div>${NODE_GLYPH[t]} ${NODE_LABEL[t]}</div>`).join('');
  const relicList = run.relics.length
    ? run.relics.map(id => `<div style="font-size:14.5px;color:var(--dim)">${RELICS[id].glyph} <b style="color:var(--gold)">${RELICS[id].name}</b></div>`).join('')
    : '<div style="font-size:14.5px;color:var(--faint)">No relics yet — elites and treasure hold them.</div>';
  return `<div class="mapwrap fadein">
    <div class="mapmain">
      <div class="title-art" style="opacity:.4">${spireBackdrop()}</div>
      <h2>🗺️ The Ashen Spire</h2>
      <div class="sub">Choose your route upward. Every road ends at the Ashen King.</div>
      <svg class="mapsvg" viewBox="0 0 ${W} ${H}">${edges}${nodes}</svg>
    </div>
    <aside class="mapside panel">
      <h3>Legend</h3><div class="legend">${legend}</div>
      <h3>Relics</h3><div>${relicList}</div>
      <h3>Your Deck · ${run.deck.length}</h3>
      <div class="deckmini">${deckMini}</div>
      <div style="margin-top:auto;font-size:14px;color:var(--faint);line-height:1.5">
        Elites 💀 drop relics. Rest 🏕️ to heal or upgrade. Shops 🛒 sell cards and remove curses.</div>
    </aside>
  </div>`;
}

export function rewardHtml(run) {
  const r = run.reward;
  const cards = r.cards.map((id, i) =>
    `<div class="choicecard" data-action="reward-card" data-index="${i}">${cardHtml({ id, up: false })}</div>`).join('');
  const extras = [
    r.gold ? `<div class="stat">🪙 <b>+${r.gold}</b> gold</div>` : '',
    r.relic ? `<div class="stat" data-tip="${RELICS[r.relic].text}">${RELICS[r.relic].glyph} Relic: <b>${RELICS[r.relic].name}</b></div>` : '',
    r.potion ? `<div class="stat" data-tip="${POTIONS[r.potion].text}">${POTIONS[r.potion].glyph} <b>${POTIONS[r.potion].name}</b></div>` : '',
  ].join('');
  const title = r.nodeType === 'treasure' ? '🎁 Treasure!' : r.nodeType === 'elite' ? '💀 Elite Slain!' : '⚔️ Victory!';
  return `<div class="overlay fadein">
    <div class="kicker">Spoils of the climb</div><h2>${title}</h2>
    <div style="display:flex;gap:12px;margin-bottom:24px">${extras}</div>
    ${r.cards.length ? `<div class="sub" style="margin:0 0 18px">Add a card to your deck — build your plan.</div>
    <div class="choicerow">${cards}</div>
    <button class="btn ghost" data-action="reward-skip" style="margin-top:26px">Skip — keep the deck lean</button>`
    : `<button class="btn big" data-action="reward-skip">Continue the Climb ↑</button>`}
  </div>`;
}

export function restHtml(run) {
  const healAmt = Math.floor(run.maxHp * 0.3);
  return `<div class="overlay fadein">
    <div class="kicker">A quiet ledge</div><h2>🏕️ Rest Site</h2>
    <div class="sub">The lantern burns low and steady. Below, the whole ash-sea glitters.</div>
    <div class="optrow">
      <div class="opt panel" data-action="rest-heal"><span class="oic">❤️</span><h3>Rest</h3>
        <p>Heal <b>${healAmt} HP</b> (${Math.max(0, run.hp)} → ${Math.min(run.maxHp, run.hp + healAmt)}).</p></div>
      <div class="opt panel" data-action="rest-upgrade"><span class="oic">🔨</span><h3>Smith</h3>
        <p>Upgrade a card in your deck. Upgraded cards hit harder and guard better.</p></div>
    </div>
  </div>`;
}

export function shopHtml(run) {
  const s = run.shop;
  const cards = s.cards.map((item, i) => `<div class="shopitem ${item.sold ? 'sold' : ''}">
      <div data-action="shop-card" data-index="${i}">${cardHtml({ id: item.id, up: false })}</div>
      <div class="price">🪙 ${item.price}</div></div>`).join('');
  const relic = s.relic ? `<div class="opt panel ${s.relic.sold || run.gold < s.relic.price ? 'disabled' : ''}" data-action="shop-relic" style="width:230px">
      <span class="oic">${RELICS[s.relic.id].glyph}</span><h3>${RELICS[s.relic.id].name}</h3>
      <p>${RELICS[s.relic.id].text}</p><div class="price">🪙 ${s.relic.price}</div></div>` : '';
  return `<div class="overlay fadein" style="justify-content:flex-start;padding-top:74px">
    <div class="kicker">The soot merchant</div><h2>🛒 Shop</h2>
    <div class="sub" style="margin-bottom:16px">“Cards for the climb, dear. No refunds past the fire.” &nbsp;·&nbsp; You have <b style="color:var(--gold)">🪙 ${run.gold}</b></div>
    <div class="shoprow">${cards}${relic}</div>
    <div class="optrow" style="margin-top:22px">
      <button class="btn ghost" data-action="shop-potion" ${s.potion.sold || run.gold < s.potion.price ? 'disabled' : ''}>${POTIONS[s.potion.id].glyph} ${POTIONS[s.potion.id].name} · 🪙 ${s.potion.price}</button>
      <button class="btn ghost" data-action="shop-heal" ${run.gold < s.healPrice || run.hp >= run.maxHp ? 'disabled' : ''}>❤️ Heal 25 · 🪙 ${s.healPrice}</button>
      <button class="btn ghost" data-action="shop-remove" ${s.removed || run.gold < s.removePrice ? 'disabled' : ''}>🗑️ Remove a card · 🪙 ${s.removePrice}</button>
      <button class="btn" data-action="leave">Leave ↑</button>
    </div>
  </div>`;
}

export function eventHtml(run) {
  const ev = run.event;
  const opts = ev.options.map((o, i) => {
    const locked = o.need && o.need.gold && run.gold < o.need.gold;
    return `<div class="opt panel ${locked ? 'disabled' : ''}" data-action="event-opt" data-index="${i}">
      <h3>${esc(o.label)}</h3><p>${esc(o.desc)}${locked ? `<br><i>Needs ${o.need.gold} gold.</i>` : ''}</p></div>`;
  }).join('');
  return `<div class="overlay fadein">
    <div style="font-size:74px">${ev.glyph}</div>
    <div class="kicker">Something stirs</div><h2>${esc(ev.title)}</h2>
    <div class="sub">${esc(ev.body)}</div>
    <div class="optrow">${opts}</div>
  </div>`;
}

export function cardGridHtml(title, sub, cards, action) {
  const grid = cards.map((d, i) =>
    `<div data-action="${action}" data-index="${i}">${cardHtml(d)}</div>`).join('');
  return `<div class="overlay fadein" style="justify-content:flex-start;padding-top:70px">
    <h2 style="font-size:34px">${title}</h2><div class="sub" style="margin-bottom:14px">${sub}</div>
    <div class="gridcards">${grid}</div>
    <button class="btn ghost" data-action="close-overlay" style="margin-top:18px">Close (Esc)</button>
  </div>`;
}

export function howHtml() {
  return `<div class="overlay fadein">
    <div class="kicker">Field guide</div><h2>How to Play</h2>
    <ul class="howto">
      <li><b>Climb the map.</b> Pick a glowing room each floor — battles, elites 💀, rests 🏕️, shops 🛒, events ❓ — until the <b>Ashen King</b> 👑 on floor 9.</li>
      <li><b>Read the intent.</b> The bubble over each enemy shows exactly what it will do next: attack damage, block, buff or curse. Plan your turn around it.</li>
      <li><b>Spend Energy wisely.</b> You draw 5 cards and gain 3 Energy each turn. Click a card to play it; attacks ask you to click a target. <kbd>1</kbd>–<kbd>9</kbd> play cards, <kbd>Space</kbd> ends the turn.</li>
      <li><b>Block</b> 🛡️ prevents damage but expires next turn. <b>Burn</b> 🔥 ticks at the start of the enemy turn. <b>Weak</b> cuts attack damage, <b>Vulnerable</b> amplifies it, <b>Strength</b> 💪 adds to every hit.</li>
      <li><b>Build the deck.</b> After each fight, draft 1 of 3 cards — or skip to stay lean. Elites and treasure grant <b>relics</b> with permanent powers; potions are one-shot saves.</li>
      <li><b>Death is permanent.</b> HP carries between fights. Rest to heal or upgrade, shop to remove weak cards, and never trust a quiet room.</li>
    </ul>
    <button class="btn big" data-action="close-overlay" style="margin-top:24px">Back</button>
  </div>`;
}

export function endHtml(run, victory) {
  const s = run.stats;
  const boxes = [
    [s.kills, 'Enemies slain'], [s.turns, 'Turns taken'], [s.cardsPlayed, 'Cards played'],
    [s.damageDealt, 'Damage dealt'], [run.deck.length, 'Deck size'], [run.relics.length, 'Relics'],
  ].map(([n, l]) => `<div class="sbox panel"><b>${n}</b><span>${l}</span></div>`).join('');
  return `<div class="overlay fadein">
    ${victory ? '<div class="victory-glow"></div>' : ''}
    <div style="font-size:80px">${victory ? '🏮' : '🌑'}</div>
    <div class="kicker">${victory ? 'The spire is lit again' : 'The lantern goes out'}</div>
    <h2>${victory ? '👑 The Ashen King Falls!' : 'Wren Falls…'}</h2>
    <div class="sub">${victory
      ? 'Dawn breaks over the ash-sea for the first time in a hundred years. Wren hangs her lantern at the summit — and starts the long walk down.'
      : `The climb ends on floor ${run.currentNode ? run.map.byId[run.currentNode].row + 1 : 1}. The ash keeps what it catches. Shuffle up and climb again.`}</div>
    <div class="summary">${boxes}</div>
    <div style="display:flex;gap:16px">
      <button class="btn big" data-action="start">↻ &nbsp;New Run</button>
      <button class="btn big ghost" data-action="title">Title Screen</button>
    </div>
  </div>`;
}
