// Úvodní stránka: načte aktivní kolekci z /api/collection/active a vykreslí ji.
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
    const preview = new URLSearchParams(location.search).get("preview");
    const res = await fetch("/api/collection/active" + (preview ? `?preview=${encodeURIComponent(preview)}` : ""));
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
  $("main-nav").innerHTML = `<a href="#vse" data-all>Vše · ${seasonName}</a>` +
    col.subcollections.map((s) => `<a href="#tema-${esc(s.slug)}">${esc(s.name)}</a>`).join("");

  $("themes").innerHTML = col.subcollections.map((s) =>
    `<a class="theme" href="#tema-${esc(s.slug)}"><div class="circle" style="background:${esc(s.color)}">${ICONS[s.icon] || ""}</div><span>${esc(s.name)}</span></a>`).join("");

  const card = (p) => `
    <a class="card" href="/produkt/${esc(p.slug)}">
      <div class="pic" style="background:${esc(p.bg || "#EEF6EA")}">
        ${p.badge ? `<span class="badge ${esc(p.badge)}">${BADGES[p.badge]}</span>` : ""}
        <span class="fav" aria-hidden="true">♡</span>
        ${p.image_id ? `<img src="/img/${p.image_id}" alt="${esc(p.name)}" loading="lazy">` : (ILLUSTRATIONS[p.illustration] || (() => ""))(p.colors[0] || "#4E8F5A")}
      </div>
      <div class="meta">
        <h3>${esc(p.name)}</h3>
        <div class="brand">${esc(p.brand || "")}</div>
        <div class="row"><span class="price">${Number(p.price_czk).toLocaleString("cs-CZ")} Kč</span>
          <span class="dots">${p.colors.map((c) => `<i style="background:${esc(c)}"></i>`).join("")}</span></div>
      </div>
    </a>`;

  // Adresa určuje, co se zobrazí: #tema-<téma>/<druh zboží>/<věk>, nebo #vse/<druh>/<věk>
  const ageKey = (a) => `${a[0]}-${a[1]}`;
  function parse() {
    const parts = decodeURIComponent(location.hash.slice(1)).split("/");
    const theme = parts[0].startsWith("tema-") ? col.subcollections.find((s) => s.slug === parts[0].slice(5)) || null : null;
    const cat = CATEGORIES[parts[1]] ? parts[1] : null;
    const age = cat === "obleceni" ? AGES.find((a) => ageKey(a) === parts[2]) || null : null;
    return { theme, cat, age, filtered: parts[0].startsWith("tema-") || parts[0] === "vse" };
  }
  const link = (theme, cat, age) => "#" + [theme ? `tema-${theme.slug}` : "vse", cat, age && ageKey(age)].filter(Boolean).join("/");
  const inTheme = (p, theme) => !theme || (p.subcollections || [p.subcollection]).includes(theme.slug);
  const fitsAge = (p, age) => !age || p.age_from == null || (p.age_from <= age[1] && (p.age_to ?? 99) >= age[0]);

  function show(scroll) {
    const { theme, cat, age, filtered } = parse();
    const base = col.products.filter((p) => inTheme(p, theme));
    const list = base.filter((p) => (!cat || p.category === cat) && fitsAge(p, age));

    $("products-title").innerHTML = theme
      ? `${esc(theme.name)} <a class="show-all" href="#vse">← všechna témata</a>`
      : (filtered ? `Celá ${esc(col.label.toLowerCase())}` : "Nejoblíbenější teď");

    // podsložky tématu: Vše / Oblečení / Doplňky / Vychytávky (jen ty, kde něco je)
    const cats = Object.keys(CATEGORIES).filter((c) => base.some((p) => p.category === c));
    $("cat-tabs").innerHTML = cats.length > 1 || cat
      ? [`<a href="${link(theme)}" class="${!cat ? "on" : ""}">Vše <small>${base.length}</small></a>`,
         ...cats.map((c) => `<a href="${link(theme, c)}" class="${cat === c ? "on" : ""}">${CATEGORIES[c]} <small>${base.filter((p) => p.category === c).length}</small></a>`)].join("")
      : "";
    // výběr věku jen u oblečení
    $("ages").hidden = cat !== "obleceni";
    $("ages").innerHTML = `<b>Pro jaký věk?</b>` +
      [`<a href="${link(theme, "obleceni")}" class="${!age ? "on" : ""}">Všechny</a>`,
       ...AGES.map((a) => `<a href="${link(theme, "obleceni", a)}" class="${age === a ? "on" : ""}">${a[2]}</a>`)].join("");

    $("products").innerHTML = list.map(card).join("") ||
      `<p class="empty">${age ? "Pro tento věk tu zatím nic není." : theme ? "V tomto tématu tu zatím nic není." : "Zatím tu nejsou žádné produkty."}</p>`;

    document.querySelectorAll("#main-nav a").forEach((a) =>
      a.classList.toggle("active", theme ? a.getAttribute("href") === `#tema-${theme.slug}` : filtered && a.hasAttribute("data-all")));
    document.querySelectorAll("#themes .theme").forEach((a) =>
      a.classList.toggle("on", !!theme && a.getAttribute("href") === `#tema-${theme.slug}`));
    if (scroll && filtered) document.getElementById("produkty").scrollIntoView({ behavior: "smooth" });
  }
  window.addEventListener("hashchange", () => show(true));
  show(parse().filtered);
}
init();
