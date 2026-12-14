// Úvodní stránka: načte aktivní kolekci z /api/collection/active a vykreslí ji.
async function init() {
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
  const season = SCENES[col.season] ? col.season : "zima";
  $("hero-scene").innerHTML = SCENES[season]();
  // Vzhled podle záložky Design (výchozí = elegantní vzhled sezóny)
  const showDesign = (design, t) => {
    const d = normalizeDesign(design, season);
    applyDesign(d);
    $("topbar").textContent = t.topBar || "";
    $("topbar").hidden = !t.topBar;
    $("hero-label").textContent = t.label || "";
    $("hero-label").hidden = !t.label;
    $("hero-title").textContent = t.headline || "";
    $("hero-subline").textContent = t.subline || "";
    $("hero-btn1").textContent = d.btn1_text;
    $("hero-btn1").hidden = !d.btn1_text;
    $("hero-btn2").textContent = d.btn2_text;
    $("hero-btn2").hidden = !d.btn2_text;
  };
  showDesign(col.design, col);
  // Živý náhled ze záložky Design v administraci (stránka je tam vložená v rámečku)
  if (window.parent !== window) {
    window.addEventListener("message", (e) => {
      if (e.origin !== location.origin || e.data?.type !== "pacija-design") return;
      showDesign(e.data.design, e.data.texts || col);
    });
    window.parent.postMessage({ type: "pacija-design-ready" }, location.origin);
  }
  document.title = `Pacija – ${col.label.toLowerCase()}`;

  const seasonName = { zima: "Zima", jaro: "Jaro", leto: "Léto", podzim: "Podzim" }[col.season];
  $("main-nav").innerHTML = `<a href="#vse" data-all>Vše · ${seasonName}</a>` +
    col.subcollections.map((s) => `<a href="#tema-${esc(s.slug)}">${esc(s.name)}</a>`).join("");

  $("themes").innerHTML = col.subcollections.map((s) =>
    `<a class="theme" href="#tema-${esc(s.slug)}" style="--theme-color:${esc(s.color)}"><div class="circle" style="background:${esc(s.color)};color:${esc(s.color)}">${ICONS[s.icon] || ""}</div><span>${esc(s.name)}</span></a>`).join("");

  const card = (p) => `
    <a class="card" href="/produkt/${esc(p.slug)}">
      <div class="pic" style="background:${esc(p.bg || "#EEF6EA")}">
        ${p.badge ? `<span class="badge ${esc(p.badge)}">${BADGES[p.badge]}</span>` : ""}
        <span class="fav" aria-hidden="true">♡</span>
        ${p.image_id ? `<img src="/img/${p.image_id}" alt="${esc(p.name)}" loading="lazy">` : illustration(p.illustration, p.colors[0] || "#4E8F5A")}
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
