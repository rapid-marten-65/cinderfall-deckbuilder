// Original SVG art, drawn in code: the lantern-bearer, every enemy, and the spire backdrop.
const defs = `
<defs>
 <linearGradient id="cloak" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a3b2e"/><stop offset="1" stop-color="#3a1a14"/></linearGradient>
 <linearGradient id="emberG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd97a"/><stop offset=".55" stop-color="#ff8a3c"/><stop offset="1" stop-color="#d6451e"/></linearGradient>
 <linearGradient id="ashG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8d8578"/><stop offset="1" stop-color="#45403a"/></linearGradient>
 <linearGradient id="darkG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3a52"/><stop offset="1" stop-color="#1d1426"/></linearGradient>
 <linearGradient id="steelG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b9c9d6"/><stop offset="1" stop-color="#5a6b7a"/></linearGradient>
 <radialGradient id="glowG"><stop offset="0" stop-color="#ffe9a8" stop-opacity=".95"/><stop offset=".5" stop-color="#ff9a3c" stop-opacity=".45"/><stop offset="1" stop-color="#ff9a3c" stop-opacity="0"/></radialGradient>
</defs>`;
const eyes = (x, y, gap, r = 4, color = '#ffd97a') =>
  `<circle cx="${x - gap}" cy="${y}" r="${r}" fill="${color}"/><circle cx="${x + gap}" cy="${y}" r="${r}" fill="${color}"/>`;

export function heroArt() {
  return `<svg viewBox="0 0 220 260" role="img" aria-label="Wren, the lantern-bearer">${defs}
  <circle cx="168" cy="118" r="62" fill="url(#glowG)"/>
  <path d="M110 34 C74 34 58 74 60 118 L50 238 Q110 254 170 238 L160 118 C162 74 146 34 110 34Z" fill="url(#cloak)"/>
  <path d="M110 34 C84 34 70 62 71 96 Q110 116 149 96 C150 62 136 34 110 34Z" fill="#2c130d"/>
  <ellipse cx="110" cy="82" rx="27" ry="30" fill="#e8b48c"/>
  <path d="M82 76 Q110 44 138 76 Q136 52 110 48 Q84 52 82 76Z" fill="#4a2418"/>
  ${eyes(110, 84, 10, 3.4, '#33200e')}
  <path d="M100 100 Q110 106 120 100" stroke="#8a4a2a" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path d="M64 150 Q110 132 156 150 L152 176 Q110 160 68 176Z" fill="#c9572e"/>
  <rect x="98" y="168" width="24" height="16" rx="3" fill="#8a6428"/>
  <path d="M150 128 Q186 118 184 96" stroke="#e8b48c" stroke-width="13" fill="none" stroke-linecap="round"/>
  <g><rect x="166" y="92" width="38" height="48" rx="7" fill="#2c1c10" stroke="#c9922a" stroke-width="3"/>
  <rect x="173" y="100" width="24" height="32" rx="4" fill="url(#emberG)"/>
  <path d="M185 84 q-8 -12 0 -20 q8 8 0 20Z" fill="#ff9a3c"/></g>
  <path d="M62 140 Q40 176 46 214" stroke="#5a2a1e" stroke-width="15" fill="none" stroke-linecap="round"/>
  <path d="M46 214 l-4 26 M56 216 l2 24" stroke="#2c130d" stroke-width="9" stroke-linecap="round"/>
  <path d="M88 240 l-3 14 M132 240 l3 14" stroke="#2c130d" stroke-width="11" stroke-linecap="round"/>
  </svg>`;
}

const ENEMY_ART = {
  imp: `<path d="M110 66 q-44 -34 -58 -8 q26 4 34 26Z" fill="#7a2a1e"/><path d="M110 66 q44 -34 58 -8 q-26 4 -34 26Z" fill="#7a2a1e"/>
    <ellipse cx="110" cy="150" rx="52" ry="66" fill="url(#emberG)"/>
    <path d="M84 92 l-16 -34 30 18Z M136 92 l16 -34 -30 18Z" fill="#8e1f16"/>
    ${eyes(110, 132, 18, 6, '#2c0d04')}<path d="M88 162 q22 16 44 0 l-8 14 h-28Z" fill="#5a1608"/>
    <path d="M60 168 q-30 16 -24 44 M160 168 q30 16 24 44" stroke="#c93b22" stroke-width="14" fill="none" stroke-linecap="round"/>
    <path d="M110 216 q-6 22 8 30" stroke="#ff9a3c" stroke-width="7" fill="none" stroke-linecap="round"/>
    <circle cx="120" cy="248" r="8" fill="#ffd97a"/>`,
  hound: `<path d="M46 150 q-34 -30 -20 -66 q16 22 30 30Z" fill="#575046"/>
    <circle cx="24" cy="80" r="11" fill="url(#emberG)"/>
    <path d="M52 138 q30 -34 78 -30 l34 6 q14 22 2 44 l-30 26 q-52 14 -84 -10Z" fill="url(#ashG)"/>
    <path d="M70 116 l8 -20 12 16 M96 108 l10 -20 12 17 M124 108 l12 -18 10 18" fill="#45403a"/>
    <path d="M158 104 q40 -16 52 10 l6 22 q-16 12 -38 8 l-26 -12Z" fill="#7a7264"/>
    <path d="M196 138 l20 4 -14 14 -14 -6Z" fill="#6b6459"/>
    <path d="M202 152 l3 13 8 -11 M188 150 l2 12 8 -10" fill="#f3e7d3"/>
    <path d="M164 100 l-4 -34 24 22Z" fill="#3a352e"/>
    <circle cx="188" cy="122" r="5.5" fill="#ff5d2e"/>
    <path d="M78 182 v52 M104 188 v46 M146 186 v48 M168 176 v56" stroke="#45403a" stroke-width="15" stroke-linecap="round"/>
    <path d="M70 238 h20 M138 238 h20" stroke="#2e2a24" stroke-width="9" stroke-linecap="round"/>
    <path d="M84 140 q12 -16 28 -6 M118 136 q14 -14 28 -4" stroke="#ff8a3c" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  husk: `<path d="M110 40 C76 40 64 76 66 116 L58 240 Q110 252 162 240 L154 116 C156 76 144 40 110 40Z" fill="url(#darkG)"/>
    <ellipse cx="110" cy="88" rx="26" ry="30" fill="#17101f"/>${eyes(110, 86, 10, 4, '#b18cff')}
    <path d="M96 112 q14 8 28 0" stroke="#6d3fb0" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M70 150 q-34 30 -28 74 M150 150 q34 30 28 74" stroke="#2c1f3a" stroke-width="16" fill="none" stroke-linecap="round"/>
    <path d="M84 170 h52 M88 196 h44" stroke="#54308c" stroke-width="5" stroke-linecap="round" opacity=".7"/>
    <circle cx="110" cy="146" r="11" fill="#b18cff" opacity=".85"/>`,
  witch: `<path d="M110 96 L74 244 Q110 256 146 244Z" fill="url(#darkG)"/>
    <ellipse cx="110" cy="92" rx="24" ry="27" fill="#c9b8a8"/>${eyes(110, 92, 9, 3.6, '#43256e')}
    <path d="M58 78 Q110 52 162 78 L110 6Z" fill="#2c1f3a"/>
    <ellipse cx="110" cy="80" rx="58" ry="10" fill="#1d1426"/>
    <circle cx="110" cy="34" r="7" fill="#b18cff"/>
    <path d="M82 150 q-40 6 -52 40 M138 150 q40 6 52 40" stroke="#3a2a4a" stroke-width="13" fill="none" stroke-linecap="round"/>
    <circle cx="28" cy="196" r="13" fill="url(#glowG)"/><circle cx="192" cy="196" r="13" fill="url(#glowG)"/>
    <path d="M92 196 h36" stroke="#6d3fb0" stroke-width="6" stroke-linecap="round"/>`,
  moth: `<ellipse cx="58" cy="118" rx="52" ry="30" fill="#c9572e" opacity=".88" transform="rotate(-24 58 118)"/>
    <ellipse cx="162" cy="118" rx="52" ry="30" fill="#c9572e" opacity=".88" transform="rotate(24 162 118)"/>
    <ellipse cx="66" cy="168" rx="40" ry="22" fill="#8e3a1e" opacity=".85" transform="rotate(20 66 168)"/>
    <ellipse cx="154" cy="168" rx="40" ry="22" fill="#8e3a1e" opacity=".85" transform="rotate(-20 154 168)"/>
    <ellipse cx="110" cy="152" rx="24" ry="52" fill="url(#ashG)"/>
    <circle cx="110" cy="102" r="20" fill="#575046"/>${eyes(110, 100, 8, 4.5, '#ffd97a')}
    <path d="M98 86 q-18 -26 -36 -28 M122 86 q18 -26 36 -28" stroke="#8d8578" stroke-width="5" fill="none" stroke-linecap="round"/>
    <circle cx="58" cy="112" r="9" fill="#ffd97a" opacity=".8"/><circle cx="162" cy="112" r="9" fill="#ffd97a" opacity=".8"/>`,
  knight: `<path d="M110 30 l14 26 h-28Z" fill="#3f5a2a"/>
    <path d="M76 64 h68 v52 q0 26 -34 34 q-34 -8 -34 -34Z" fill="url(#steelG)"/>
    <rect x="86" y="92" width="48" height="9" rx="4" fill="#141c24"/>${eyes(110, 96, 13, 3.4, '#ff5d2e')}
    <path d="M66 150 h88 l10 92 H56Z" fill="#46586a"/>
    <path d="M110 150 v92 M66 188 h88" stroke="#2c3a48" stroke-width="6"/>
    <path d="M168 138 q36 10 30 58 l-8 44 q-30 -8 -34 -44Z" fill="#5a7a3a"/>
    <path d="M182 158 q14 34 2 66" stroke="#c9e8a8" stroke-width="5" fill="none"/>
    <path d="M52 146 L18 226" stroke="#d7e4ee" stroke-width="9" stroke-linecap="round"/>
    <path d="M40 188 l20 8" stroke="#8a6428" stroke-width="8" stroke-linecap="round"/>
    <path d="M78 242 v14 M142 242 v14" stroke="#2c3a48" stroke-width="14" stroke-linecap="round"/>`,
  golem: `<rect x="52" y="96" width="116" height="104" rx="26" fill="url(#ashG)"/>
    <rect x="76" y="40" width="68" height="62" rx="16" fill="#6b6459"/>
    ${eyes(110, 72, 15, 5.5, '#ff9a3c')}
    <path d="M88 92 h44" stroke="#33291f" stroke-width="7" stroke-linecap="round"/>
    <circle cx="110" cy="148" r="24" fill="url(#emberG)"/><circle cx="110" cy="148" r="38" fill="url(#glowG)"/>
    <path d="M52 118 q-40 22 -34 76 M168 118 q40 22 34 76" stroke="#575046" stroke-width="26" fill="none" stroke-linecap="round"/>
    <circle cx="18" cy="202" r="19" fill="#45403a"/><circle cx="202" cy="202" r="19" fill="#45403a"/>
    <path d="M76 200 v42 M144 200 v42" stroke="#45403a" stroke-width="24" stroke-linecap="round"/>
    <path d="M64 116 l20 14 M156 116 l-20 14" stroke="#ff8a3c" stroke-width="5" stroke-linecap="round"/>`,
  king: `<path d="M110 58 C70 58 56 100 58 146 L48 244 Q110 258 172 244 L162 146 C164 100 150 58 110 58Z" fill="#241118"/>
    <path d="M72 52 l10 -34 18 24 10 -36 10 36 18 -24 10 34Z" fill="url(#emberG)"/>
    <ellipse cx="110" cy="96" rx="28" ry="32" fill="#d8c8b0"/>${eyes(110, 94, 10, 4, '#e5484d')}
    <path d="M92 122 q18 10 36 0 l-4 22 h-28Z" fill="#8d8578"/>
    <path d="M62 160 q48 -20 96 0 l-6 30 q-42 -16 -84 0Z" fill="#5a1608"/>
    <circle cx="110" cy="178" r="14" fill="url(#emberG)"/>
    <path d="M170 130 L196 40" stroke="#8a6428" stroke-width="8" stroke-linecap="round"/>
    <circle cx="198" cy="34" r="15" fill="url(#emberG)"/><circle cx="198" cy="34" r="30" fill="url(#glowG)"/>
    <path d="M56 156 q-30 34 -22 76" stroke="#1a0c10" stroke-width="17" fill="none" stroke-linecap="round"/>`,
};
export function enemyArt(kind, name) {
  return `<svg viewBox="0 0 220 260" role="img" aria-label="${name}">${defs}${ENEMY_ART[kind] || ENEMY_ART.husk}</svg>`;
}

// Layered spire silhouette used behind title / map / combat.
export function spireBackdrop() {
  return `<svg viewBox="0 0 1280 720" preserveAspectRatio="xMidYMax slice" style="width:100%;height:100%">
  ${defs}
  <circle cx="1020" cy="118" r="54" fill="#f3e7d3" opacity=".9"/>
  <circle cx="1020" cy="118" r="86" fill="url(#glowG)"/>
  <path d="M0 720 L0 520 L180 420 L330 520 L470 400 L640 540 L820 430 L980 540 L1130 450 L1280 540 L1280 720Z" fill="#1c1016" opacity=".85"/>
  <path d="M560 720 L600 300 L640 150 L680 300 L720 720Z" fill="#120a10"/>
  <path d="M640 150 l-16 44 h32Z" fill="#ff9a3c"/>
  ${[210, 270, 330, 400, 470, 540].map(y => `<rect x="${632 - (y - 150) / 22}" y="${y}" width="16" height="22" rx="7" fill="#ffc95e" opacity=".9"/>`).join('')}
  <path d="M0 720 L0 620 Q320 560 640 616 Q960 560 1280 620 L1280 720Z" fill="#0d0708"/>
  </svg>`;
}
export const NODE_GLYPH = { battle:'⚔️', elite:'💀', rest:'🏕️', shop:'🛒', event:'❓', treasure:'🎁', boss:'👑' };
export const NODE_LABEL = { battle:'Battle', elite:'Elite', rest:'Rest', shop:'Shop', event:'Event', treasure:'Treasure', boss:'The Ashen King' };
