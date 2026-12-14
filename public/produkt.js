// Stránka produktu: výběr barvy a velikosti, dostupnost podle skladu
const ORIGINS = {
  "vlastni-design": "Vlastní design Pacija",
  "vlastni-vyroba": "Vlastní výroba",
  "vlastni-znacka": "Se značkou Pacija",
  "tvurkyne": "Ruční výroba tvůrkyně",
};

// Vzhled podle záložky Design (sezóna aktivní kolekce)
fetch("/api/design/active").then((r) => (r.ok ? r.json() : null))
  .then((x) => x && applyDesign(normalizeDesign(x.design, x.season))).catch(() => {});

async function initProduct() {
  const slug = location.pathname.split("/").filter(Boolean)[1];
  let p;
  try {
    const res = await fetch(`/api/products/${encodeURIComponent(slug)}`);
    if (!res.ok) throw new Error(res.status);
    p = await res.json();
  } catch {
    $("p-name").textContent = "Produkt nenalezen";
    return;
  }
  document.title = `${p.name} – Pacija`;
  $("p-name").textContent = p.name;
  $("p-brand").textContent = p.brand || "";
  $("p-price").textContent = `${Number(p.price_czk).toLocaleString("cs-CZ")} Kč`;
  $("p-desc").textContent = p.description || "";
  if (p.badge) { $("p-badge").textContent = BADGES[p.badge]; $("p-badge").hidden = false; }

  // galerie
  const main = $("main-img");
  main.style.background = p.bg || "#EEF6EA";
  const showImg = (id) => {
    main.innerHTML = `<img src="/img/${id}" alt="${esc(p.name)}">`;
    document.querySelectorAll("#thumbs img").forEach((t) => t.classList.toggle("on", t.dataset.id == id));
  };
  if (p.images.length) {
    $("thumbs").innerHTML = p.images.length > 1 ? p.images.map((id) => `<img src="/img/${id}" data-id="${id}" alt="">`).join("") : "";
    $("thumbs").onclick = (e) => e.target.dataset.id && showImg(e.target.dataset.id);
    showImg(p.images[0]);
  } else {
    const firstColor = p.variants.find((v) => v.color_hex)?.color_hex || "#4E8F5A";
    main.innerHTML = illustration(p.illustration, firstColor);
  }

  // varianty
  const colors = [...new Map(p.variants.filter((v) => v.color_name).map((v) => [v.color_name, v.color_hex])).entries()];
  const sizes = [...new Set(p.variants.map((v) => v.size).filter(Boolean))];
  let color = colors[0]?.[0] ?? null, size = null;

  const stockFor = (c, s) => p.variants.filter((v) => (!c || v.color_name === c) && (!s || v.size === s)).reduce((a, v) => a + v.stock, 0);

  function render() {
    if (colors.length) {
      $("opt-color").hidden = false;
      $("opt-color").querySelector(".choices").innerHTML = colors.map(([n, hex]) =>
        `<button data-c="${esc(n)}" class="${n === color ? "on" : ""}"><span class="swatch" style="background:${esc(hex || "#ccc")}"></span>${esc(n)}</button>`).join("");
    }
    if (sizes.length) {
      $("opt-size").hidden = false;
      $("opt-size").querySelector(".choices").innerHTML = sizes.map((s) =>
        `<button data-s="${esc(s)}" class="${s === size ? "on" : ""}" ${stockFor(color, s) ? "" : "disabled"}>${esc(s)}</button>`).join("");
    }
    const needSize = sizes.length && !size;
    const qty = stockFor(color, size);
    const st = $("p-stock");
    if (needSize) { st.textContent = "Vyber velikost"; st.className = "stock"; }
    else if (qty > 0) { st.textContent = qty > 3 ? "Skladem" : `Skladem posledních ${qty} ks`; st.className = "stock ok"; }
    else { st.textContent = "Momentálně vyprodáno"; st.className = "stock no"; }
  }
  $("opt-color").onclick = (e) => { const b = e.target.closest("button"); if (b) { color = b.dataset.c; if (size && !stockFor(color, size)) size = null; render(); } };
  $("opt-size").onclick = (e) => { const b = e.target.closest("button"); if (b && !b.disabled) { size = b.dataset.s; render(); } };
  render();

  // detaily
  const rows = [
    ["Druh", CATEGORIES[p.category]],
    ["Věk", p.age_from != null ? `${p.age_from}–${p.age_to ?? ""} let` : null],
    ["Původ", ORIGINS[p.origin]],
    ["Materiál", p.material],
    ["Péče", p.care],
    ["Značka", p.brand_bio ? `${p.brand} – ${p.brand_bio}` : p.brand],
    ["Výrobce / odpovědná osoba", p.gpsr_manufacturer],
    ["Upozornění", p.gpsr_warnings],
  ].filter(([, v]) => v);
  $("p-details").innerHTML = rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
}
initProduct();
