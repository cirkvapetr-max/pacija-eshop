// Úvodní stránka: načte aktivní kolekci z /api/collection/active a vykreslí ji.
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const BADGES = { "novinka": "Novinka", "rucni-vyroba": "Ruční výroba", "tip-na-darek": "Tip na dárek", "doprodej": "Doprodej" };

const ICONS = {
  hat: '<svg viewBox="0 0 64 64"><path d="M14 46 Q24 10 46 14 L50 30 Q40 22 34 46 Z" fill="#fff"/><circle cx="50" cy="14" r="6" fill="#fff"/><rect x="10" y="44" width="34" height="9" rx="4.5" fill="#fff"/></svg>',
  tree: '<svg viewBox="0 0 64 64"><path d="M32 6 L18 28 L26 28 L14 46 L50 46 L38 28 L46 28 Z" fill="#fff"/><rect x="28" y="46" width="8" height="10" fill="#fff"/></svg>',
  cup: '<svg viewBox="0 0 64 64"><rect x="14" y="20" width="28" height="32" rx="6" fill="#fff"/><path d="M42 28 h6 a8 8 0 0 1 0 16 h-6" stroke="#fff" stroke-width="5" fill="none"/></svg>',
  heart: '<svg viewBox="0 0 64 64"><path d="M32 54 L12 34 a10 10 0 0 1 20 -14 a10 10 0 0 1 20 14 Z" fill="#fff"/></svg>',
};

const ILLUSTRATIONS = {
  tee: (c) => `<svg viewBox="0 0 120 120"><path d="M40 18 L20 30 L8 52 L26 60 L30 50 L30 104 L90 104 L90 50 L94 60 L112 52 L100 30 L80 18 Q60 34 40 18 Z" fill="${c}"/><circle cx="60" cy="66" r="14" fill="#fff"/><circle cx="60" cy="48" r="9" fill="#fff"/><circle cx="57" cy="46" r="1.6" fill="#1F3A24"/><circle cx="63" cy="46" r="1.6" fill="#1F3A24"/><path d="M58 51 l6 1 -6 1z" fill="#FF8A3D"/></svg>`,
  scarf: (c) => `<svg viewBox="0 0 120 120"><path d="M28 22 Q60 44 92 22 L94 38 Q60 60 26 38 Z" fill="${c}"/><path d="M70 44 L80 104 L62 104 L56 48 Z" fill="${c}"/><path d="M34 30 Q60 46 88 30" stroke="#fff" stroke-width="3" stroke-dasharray="4 5" fill="none"/><path d="M62 104 v8 M67 104 v8 M72 104 v8 M77 104 v8" stroke="${c}" stroke-width="3"/></svg>`,
  mug: () => `<svg viewBox="0 0 120 120"><rect x="26" y="34" width="56" height="64" rx="10" fill="#fff"/><path d="M82 48 h10 a13 13 0 0 1 0 26 h-10" fill="none" stroke="#fff" stroke-width="7"/><path d="M40 64 l14 -18 14 18z" fill="#2E7D3A"/><rect x="51" y="64" width="6" height="8" fill="#6B4226"/><path d="M44 26 q5 -9 0 -16 M60 26 q5 -9 0 -16" stroke="#fff" stroke-width="3" fill="none"/></svg>`,
  devil: (c) => `<svg viewBox="0 0 120 120"><circle cx="60" cy="64" r="34" fill="${c}"/><path d="M34 40 L28 14 L46 34 Z M86 40 L92 14 L74 34 Z" fill="${c}"/><circle cx="48" cy="60" r="5" fill="#fff"/><circle cx="72" cy="60" r="5" fill="#fff"/><circle cx="49" cy="61" r="2.5" fill="#1F3A24"/><circle cx="73" cy="61" r="2.5" fill="#1F3A24"/><path d="M46 78 Q60 90 74 78" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`,
};

function winterScene() {
  let rnd = 7;
  const r = () => ((rnd = (rnd * 9301 + 49297) % 233280) / 233280);
  let snow = "";
  for (let i = 0; i < 90; i++) {
    const x = Math.round(r() * 1280), y = Math.round(r() * 470);
    if (x < 660 && y > 60 && y < 440) continue;
    snow += `<circle cx="${x}" cy="${y}" r="${(1.5 + r() * 1.5).toFixed(1)}" fill="#fff" opacity="${(0.5 + r() * 0.4).toFixed(2)}"/>`;
  }
  const tree = (x, y, s, c) => `<g transform="translate(${x},${y}) scale(${s})"><path d="M0 0 L-22 34 L-10 34 L-28 62 L-12 62 L-34 92 L34 92 L12 62 L28 62 L10 34 L22 34 Z" fill="${c}"/><path d="M-16 40 L0 36 L16 40 M-22 68 L0 63 L22 68" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/><rect x="-5" y="92" width="10" height="12" fill="#6B4226"/></g>`;
  const house = (x, y, c) => `<g transform="translate(${x},${y})"><rect x="0" y="30" width="70" height="56" rx="4" fill="${c}"/><path d="M-8 34 L35 0 L78 34 Z" fill="#fff"/><rect x="12" y="44" width="16" height="16" rx="2" fill="#FFD36B"/><rect x="42" y="44" width="16" height="16" rx="2" fill="#FFD36B"/><rect x="28" y="64" width="14" height="22" rx="2" fill="#2E3B2A"/></g>`;
  return `<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#173D24"/><stop offset="1" stop-color="#3E7A4C"/></linearGradient></defs>
  <rect width="1280" height="470" fill="url(#sky)"/>
  <circle cx="1120" cy="95" r="46" fill="#FFF6DA"/>
  <path d="M560 360 Q760 250 960 330 T1280 300 L1280 470 L560 470 Z" fill="#EEF6EA"/>
  <path d="M0 452 Q300 420 620 425 T1280 380 L1280 470 L0 470 Z" fill="#FBF7F0"/>
  ${house(820, 262, "#E58B6B")}${house(930, 282, "#BFE9B2")}
  ${tree(760, 270, 1, "#2E7D3A")}${tree(1060, 240, 1.25, "#24622F")}${tree(1190, 280, 0.9, "#2E7D3A")}${tree(700, 310, 0.7, "#24622F")}
  ${snow}`;
}

async function init() {
  $("hero-scene").innerHTML = winterScene();
  let col;
  try {
    const res = await fetch("/api/collection/active");
    if (!res.ok) throw new Error(res.status);
    col = await res.json();
  } catch (e) {
    $("products").innerHTML = '<p>Nepodařilo se načíst nabídku. Zkus stránku obnovit.</p>';
    return;
  }
  $("topbar").textContent = col.topBar;
  $("hero-label").textContent = col.label;
  $("hero-title").textContent = col.headline;
  $("hero-subline").textContent = col.subline;
  document.title = `Pacija – ${col.label.toLowerCase()}`;

  const seasonName = { zima: "Zima", jaro: "Jaro", leto: "Léto", podzim: "Podzim" }[col.season];
  $("main-nav").innerHTML = `<a class="active" href="/">${seasonName}</a>` +
    col.subcollections.map((s) => `<a href="#${esc(s.slug)}">${esc(s.name)}</a>`).join("");

  $("themes").innerHTML = col.subcollections.map((s) =>
    `<a class="theme" href="#${esc(s.slug)}"><div class="circle" style="background:${esc(s.color)}">${ICONS[s.icon] || ""}</div><span>${esc(s.name)}</span></a>`).join("");

  $("products").innerHTML = col.products.map((p) => `
    <article class="card">
      <div class="pic" style="background:${esc(p.bg)}">
        ${p.badge ? `<span class="badge ${esc(p.badge)}">${BADGES[p.badge]}</span>` : ""}
        <button class="fav" aria-label="Přidat do oblíbených">♡</button>
        ${(ILLUSTRATIONS[p.illustration] || (() => ""))(p.colors[0])}
      </div>
      <div class="meta">
        <h3>${esc(p.name)}</h3>
        <div class="brand">${esc(p.brand)}</div>
        <div class="row"><span class="price">${p.priceCzk.toLocaleString("cs-CZ")} Kč</span>
          <span class="dots">${p.colors.map((c) => `<i style="background:${esc(c)}"></i>`).join("")}</span></div>
      </div>
    </article>`).join("");
}
init();
