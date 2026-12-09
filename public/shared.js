// Sdílené pomůcky pro stránky e-shopu
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const CATEGORIES = { obleceni: "Oblečení", doplnky: "Doplňky", vychytavky: "Vychytávky" };
const AGES = [[0, 2, "0–2 roky"], [3, 5, "3–5 let"], [6, 8, "6–8 let"], [9, 12, "9–12 let"]];
const BADGES = { "novinka": "Novinka", "rucni-vyroba": "Ruční výroba", "tip-na-darek": "Tip na dárek", "doprodej": "Doprodej" };

// Ikony témat (bílé, `currentColor` = barva tématu)
const ICON_PATHS = {
  hat: '<path d="M14 46 Q24 10 46 14 L50 30 Q40 22 34 46 Z" fill="#fff"/><circle cx="50" cy="14" r="6" fill="#fff"/><rect x="10" y="44" width="34" height="9" rx="4.5" fill="#fff"/>',
  candle: '<rect x="24" y="26" width="16" height="28" rx="3" fill="#fff"/><path d="M32 8 C38 16 38 22 32 23 C26 22 26 16 32 8 Z" fill="#fff"/><rect x="12" y="52" width="40" height="6" rx="3" fill="#fff"/>',
  tree: '<path d="M32 6 L18 28 L26 28 L14 46 L50 46 L38 28 L46 28 Z" fill="#fff"/><rect x="28" y="46" width="8" height="10" fill="#fff"/>',
  sled: '<path d="M10 40 H50 Q58 40 56 32" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="14" y="24" width="34" height="8" rx="3" fill="#fff"/><path d="M20 32 V40 M42 32 V40" stroke="#fff" stroke-width="4"/><path d="M32 8 v12 M26 11 l12 6 M38 11 l-12 6" stroke="#fff" stroke-width="3" stroke-linecap="round"/>',
  egg: '<ellipse cx="32" cy="34" rx="16" ry="21" fill="#fff"/><path d="M17 30 l5 -4 5 4 5 -4 5 4 5 -4 5 4" stroke="#F2CF6B" stroke-width="3" fill="none"/><path d="M17 40 h30" stroke="#E58FA6" stroke-width="3"/>',
  flower: '<g fill="#fff"><circle cx="32" cy="18" r="8"/><circle cx="45" cy="28" r="8"/><circle cx="40" cy="43" r="8"/><circle cx="24" cy="43" r="8"/><circle cx="19" cy="28" r="8"/></g><circle cx="32" cy="31" r="6" fill="#F2CF6B"/>',
  heart: '<path d="M32 54 L12 34 a10 10 0 0 1 20 -14 a10 10 0 0 1 20 14 Z" fill="#fff"/>',
  umbrella: '<path d="M8 32 Q32 2 56 32 Z" fill="#fff"/><path d="M32 32 V50 q0 6 -6 6 q-5 0 -5 -5" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>',
  balloon: '<ellipse cx="28" cy="24" rx="13" ry="16" fill="#fff"/><ellipse cx="42" cy="30" rx="10" ry="13" fill="#fff" opacity=".8"/><path d="M28 40 q-4 8 2 16 M42 43 q3 6 -4 13" stroke="#fff" stroke-width="2.5" fill="none"/>',
  boat: '<path d="M10 40 H54 L46 52 H18 Z" fill="#fff"/><path d="M32 8 V38 M32 10 L50 36 H32 Z" fill="#fff" stroke="#fff" stroke-width="3"/><path d="M30 14 L16 36 H30 Z" fill="#fff" opacity=".8"/>',
  tent: '<path d="M32 10 L56 52 H8 Z" fill="#fff"/><path d="M32 26 L42 52 H22 Z" fill="currentColor"/>',
  icecream: '<path d="M22 30 L32 58 L42 30 Z" fill="#fff" opacity=".85"/><circle cx="26" cy="24" r="9" fill="#fff"/><circle cx="38" cy="24" r="9" fill="#fff"/><circle cx="32" cy="15" r="9" fill="#fff"/>',
  backpack: '<rect x="14" y="18" width="36" height="38" rx="10" fill="#fff"/><path d="M24 18 v-4 a8 8 0 0 1 16 0 v4" stroke="#fff" stroke-width="4" fill="none"/><rect x="20" y="36" width="24" height="12" rx="3" fill="currentColor" opacity=".5"/>',
  kite: '<path d="M34 6 L52 26 L34 46 L16 26 Z" fill="#fff"/><path d="M34 6 V46 M16 26 H52" stroke="currentColor" stroke-width="2" opacity=".5"/><path d="M34 46 q-6 6 0 10 q6 4 0 8" stroke="#fff" stroke-width="3" fill="none"/>',
  pumpkin: '<ellipse cx="32" cy="38" rx="22" ry="17" fill="#fff"/><path d="M32 22 q2 -8 8 -10" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M24 34 l4 4 -6 0z M40 34 l-4 4 6 0z M24 44 q8 6 16 0" fill="currentColor" stroke="currentColor" stroke-width="2" opacity=".6"/>',
  lantern: '<path d="M32 6 v8" stroke="#fff" stroke-width="3"/><ellipse cx="32" cy="34" rx="16" ry="20" fill="#fff"/><path d="M18 26 h28 M16 34 h32 M18 42 h28" stroke="currentColor" stroke-width="2" opacity=".45"/><rect x="24" y="12" width="16" height="4" rx="2" fill="#fff"/><rect x="24" y="52" width="16" height="4" rx="2" fill="#fff"/>',
  cup: '<rect x="14" y="20" width="28" height="32" rx="6" fill="#fff"/><path d="M42 28 h6 a8 8 0 0 1 0 16 h-6" stroke="#fff" stroke-width="5" fill="none"/>',
  sun: '<circle cx="32" cy="32" r="12" fill="#fff"/><g stroke="#fff" stroke-width="5" stroke-linecap="round"><path d="M32 6v7M32 51v7M6 32h7M51 32h7M14 14l5 5M45 45l5 5M14 50l5-5M45 19l5-5"/></g>',
  leaf: '<path d="M32 6 Q58 30 32 58 Q6 30 32 6 Z" fill="#fff"/><path d="M32 16 V58" stroke="currentColor" stroke-width="3"/>',
};
const ICONS = Object.fromEntries(Object.entries(ICON_PATHS).map(([k, v]) => [k, `<svg viewBox="0 0 64 64">${v}</svg>`]));

// Motivy na trička, mikiny a hrnky (střed cca 60,64)
const MOTIFS = {
  snowman: '<circle cx="60" cy="72" r="13" fill="#fff"/><circle cx="60" cy="52" r="9" fill="#fff"/><circle cx="57" cy="50" r="1.6" fill="#1F3A24"/><circle cx="63" cy="50" r="1.6" fill="#1F3A24"/><path d="M58 55 l6 1 -6 1z" fill="#FF8A3D"/>',
  bunny: '<ellipse cx="53" cy="44" rx="4" ry="12" fill="#fff"/><ellipse cx="67" cy="44" rx="4" ry="12" fill="#fff"/><circle cx="60" cy="64" r="13" fill="#fff"/><circle cx="56" cy="62" r="1.8" fill="#1F3A24"/><circle cx="64" cy="62" r="1.8" fill="#1F3A24"/><circle cx="60" cy="67" r="2" fill="#E58FA6"/>',
  flower: '<g fill="#fff"><circle cx="60" cy="52" r="7"/><circle cx="70" cy="60" r="7"/><circle cx="66" cy="72" r="7"/><circle cx="54" cy="72" r="7"/><circle cx="50" cy="60" r="7"/></g><circle cx="60" cy="63" r="5" fill="#F2CF6B"/>',
  sun: '<circle cx="60" cy="64" r="11" fill="#FFD36B"/><g stroke="#FFD36B" stroke-width="3" stroke-linecap="round"><path d="M60 44v6M60 78v6M40 64h6M74 64h6M46 50l4 4M70 74l4 4M46 78l4-4M70 54l4-4"/></g>',
  fish: '<path d="M44 64 Q58 50 72 64 Q58 78 44 64 Z" fill="#fff"/><path d="M72 64 l10 -8 v16 z" fill="#fff"/><circle cx="52" cy="62" r="1.8" fill="#1F3A24"/>',
  pumpkin: '<ellipse cx="60" cy="68" rx="16" ry="12" fill="#fff"/><path d="M60 56 q1 -6 6 -8" stroke="#fff" stroke-width="3" fill="none"/><path d="M53 64 l3 3 -5 0z M67 64 l-3 3 5 0z M53 72 q7 5 14 0" fill="#C8553D" stroke="#C8553D" stroke-width="1.5"/>',
  leaf: '<path d="M60 44 Q80 60 60 84 Q40 60 60 44 Z" fill="#fff"/><path d="M60 50 V84" stroke="currentColor" stroke-width="2"/>',
  kite: '<path d="M60 44 L74 60 L60 76 L46 60 Z" fill="#fff"/><path d="M60 76 q-4 4 0 8" stroke="#fff" stroke-width="2.5" fill="none"/>',
};

// Ilustrace produktů bez fotky. Hodnota v DB: "druh" nebo "druh:motiv", např. "tee:bunny".
const ILL = {
  tee: (c, m = "snowman") => `<svg viewBox="0 0 120 120" style="color:${c}"><path d="M40 18 L20 30 L8 52 L26 60 L30 50 L30 104 L90 104 L90 50 L94 60 L112 52 L100 30 L80 18 Q60 34 40 18 Z" fill="${c}"/>${MOTIFS[m] || ""}</svg>`,
  hoodie: (c, m = "leaf") => `<svg viewBox="0 0 120 120" style="color:${c}"><path d="M42 20 Q60 6 78 20 L100 30 L112 80 L94 84 L90 60 L90 106 L30 106 L30 60 L26 84 L8 80 L20 30 Z" fill="${c}"/><path d="M46 22 Q60 40 74 22" fill="none" stroke="#fff" stroke-width="3" opacity=".6"/><g transform="translate(0,10)">${MOTIFS[m] || ""}</g></svg>`,
  mug: (c, m) => m
    ? `<svg viewBox="0 0 120 120" style="color:${c}"><rect x="26" y="34" width="56" height="64" rx="10" fill="#fff"/><path d="M82 48 h10 a13 13 0 0 1 0 26 h-10" fill="none" stroke="#fff" stroke-width="7"/><circle cx="54" cy="66" r="22" fill="${c}"/><g transform="translate(54,66) scale(.7) translate(-60,-64)">${MOTIFS[m] || ""}</g></svg>`
    : `<svg viewBox="0 0 120 120"><rect x="26" y="34" width="56" height="64" rx="10" fill="#fff"/><path d="M82 48 h10 a13 13 0 0 1 0 26 h-10" fill="none" stroke="#fff" stroke-width="7"/><path d="M40 64 l14 -18 14 18z" fill="#2E7D3A"/><rect x="51" y="64" width="6" height="8" fill="#6B4226"/><path d="M44 26 q5 -9 0 -16 M60 26 q5 -9 0 -16" stroke="#fff" stroke-width="3" fill="none"/></svg>`,
  scarf: (c) => `<svg viewBox="0 0 120 120"><path d="M28 22 Q60 44 92 22 L94 38 Q60 60 26 38 Z" fill="${c}"/><path d="M70 44 L80 104 L62 104 L56 48 Z" fill="${c}"/><path d="M34 30 Q60 46 88 30" stroke="#fff" stroke-width="3" stroke-dasharray="4 5" fill="none"/><path d="M62 104 v8 M67 104 v8 M72 104 v8 M77 104 v8" stroke="${c}" stroke-width="3"/></svg>`,
  devil: (c) => `<svg viewBox="0 0 120 120"><circle cx="60" cy="64" r="34" fill="${c}"/><path d="M34 40 L28 14 L46 34 Z M86 40 L92 14 L74 34 Z" fill="${c}"/><circle cx="48" cy="60" r="5" fill="#fff"/><circle cx="72" cy="60" r="5" fill="#fff"/><circle cx="49" cy="61" r="2.5" fill="#1F3A24"/><circle cx="73" cy="61" r="2.5" fill="#1F3A24"/><path d="M46 78 Q60 90 74 78" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
  calendar: (c) => `<svg viewBox="0 0 120 120"><rect x="18" y="20" width="84" height="88" rx="8" fill="${c}"/>${[0, 1, 2, 3].map((r) => [0, 1, 2, 3].map((k) => `<rect x="${26 + k * 19}" y="${42 + r * 16}" width="14" height="11" rx="3" fill="#fff" opacity=".9"/>`).join("")).join("")}<path d="M40 12 v16 M80 12 v16" stroke="#1F3A24" stroke-width="5" stroke-linecap="round"/></svg>`,
  hat: (c) => `<svg viewBox="0 0 120 120"><path d="M26 86 Q40 22 84 28 L92 58 Q74 44 64 86 Z" fill="${c}"/><circle cx="92" cy="28" r="11" fill="#fff"/><rect x="18" y="82" width="64" height="18" rx="9" fill="#fff" stroke="#1F3A24" stroke-opacity=".12" stroke-width="2"/></svg>`,
  beanie: (c) => `<svg viewBox="0 0 120 120"><path d="M30 80 Q30 36 60 36 Q90 36 90 80 Z" fill="${c}"/><circle cx="60" cy="32" r="9" fill="#fff"/><rect x="24" y="76" width="72" height="16" rx="8" fill="#fff"/></svg>`,
  boots: (c) => `<svg viewBox="0 0 120 120"><path d="M26 28 h22 v52 h14 q8 0 8 10 v6 h-44 Z" fill="${c}"/><path d="M62 28 h22 v52 h14 q8 0 8 10 v6 h-44 Z" fill="${c}" opacity=".85"/><path d="M26 40 h22 M62 40 h22" stroke="#fff" stroke-width="4"/></svg>`,
  bottle: (c) => `<svg viewBox="0 0 120 120"><rect x="42" y="16" width="36" height="12" rx="4" fill="#1F3A24"/><rect x="36" y="28" width="48" height="80" rx="16" fill="${c}"/><rect x="36" y="54" width="48" height="26" fill="#fff" opacity=".9"/><circle cx="60" cy="67" r="8" fill="#FFD36B"/></svg>`,
  lunch: (c) => `<svg viewBox="0 0 120 120"><rect x="18" y="40" width="84" height="56" rx="14" fill="${c}"/><rect x="18" y="40" width="84" height="18" rx="9" fill="#fff" opacity=".6"/><path d="M48 40 v-10 h24 v10" stroke="#1F3A24" stroke-width="5" fill="none"/><circle cx="60" cy="76" r="9" fill="#fff"/></svg>`,
};
function illustration(name, color) {
  const [kind, motif] = String(name || "").split(":");
  return ILL[kind] ? ILL[kind](color, motif) : "";
}
