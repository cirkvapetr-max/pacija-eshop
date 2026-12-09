// Administrace e-shopu Pacija (bez frameworku)
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const SEASONS = { zima: "Zima", jaro: "Jaro", leto: "Léto", podzim: "Podzim" };
const STATUSES = { priprava: "Příprava", aktivni: "Aktivní", doprodej: "Doprodej", archiv: "Archiv" };
const ORIGINS = { "vlastni-design": "Vlastní design na koupeném zboží", "vlastni-vyroba": "Vlastní výroba", "vlastni-znacka": "Koupené zboží s mou značkou", "tvurkyne": "Zboží tvůrkyně (její značka)" };
const BADGES = { "": "— bez štítku —", "novinka": "Novinka", "rucni-vyroba": "Ruční výroba", "tip-na-darek": "Tip na dárek", "doprodej": "Doprodej" };
const ICONS = { hat: "Mikulášská čepice", candle: "Svíčka (advent)", tree: "Stromek", sled: "Sáňky", egg: "Vajíčko", flower: "Květina", umbrella: "Deštník", heart: "Srdce", balloon: "Balónky", boat: "Loďka", tent: "Stan", icecream: "Zmrzlina", backpack: "Batoh", kite: "Drak", pumpkin: "Dýně", lantern: "Lampion", sun: "Slunce", leaf: "List", cup: "Hrnek" };
const ILLUS = { "": "— žádná —", "tee": "Tričko – sněhulák", "tee:bunny": "Tričko – zajíček", "tee:flower": "Tričko – kytička", "tee:sun": "Tričko – sluníčko", "tee:fish": "Tričko – rybka", "tee:kite": "Tričko – drak", "tee:pumpkin": "Tričko – dýně", "tee:leaf": "Tričko – lístek",
  "hoodie:leaf": "Mikina – lístek", "hoodie:flower": "Mikina – kytička", "hoodie:snowman": "Mikina – sněhulák", "devil": "Čertík",
  "mug": "Hrnek – stromeček", "mug:snowman": "Hrnek – sněhulák", "mug:flower": "Hrnek – kytička", "mug:sun": "Hrnek – sluníčko", "mug:pumpkin": "Hrnek – dýně",
  "scarf": "Šátek", "hat": "Mikulášská čepice", "beanie": "Čepice s bambulí", "boots": "Holínky", "bottle": "Láhev", "lunch": "Svačinový box", "calendar": "Kalendář" };
const CATS = { obleceni: "Oblečení", doplnky: "Doplňky (šátky, čepice…)", vychytavky: "Vychytávky" };

let D = null;           // data z /api/admin/overview
let tab = "products";

function toast(msg, isErr) {
  const t = $("#toast"); t.textContent = msg; t.className = isErr ? "err" : ""; t.hidden = false;
  clearTimeout(t._h); t._h = setTimeout(() => (t.hidden = true), 2600);
}
async function api(path, opts = {}) {
  const res = await fetch("/api/admin/" + path, {
    method: opts.method || "GET",
    headers: opts.raw ? { "content-type": opts.type } : { "content-type": "application/json" },
    body: opts.raw ?? (opts.body !== undefined ? JSON.stringify(opts.body) : undefined),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Chyba ${res.status}`);
  return data;
}
async function load() { D = await api("overview"); }
const slugify = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const opts = (map, sel) => Object.entries(map).map(([k, v]) => `<option value="${esc(k)}" ${String(sel ?? "") === k ? "selected" : ""}>${esc(v)}</option>`).join("");
// Datum zveřejnění: v databázi UTC, ve formuláři místní čas
const utcToLocal = (s) => { if (!s) return ""; const d = new Date(s.replace(" ", "T") + "Z"); const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; };
const formData = (form) => Object.fromEntries([...new FormData(form).entries()].map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]));

/* ---------- PRODUKTY ---------- */
function productsView() {
  const brand = (id) => D.brands.find((b) => b.id === id)?.name || "";
  const where = (pid) => D.placements.filter((pl) => pl.product_id === pid).map((pl) => {
    const s = D.subcollections.find((x) => x.id === pl.subcollection_id);
    const c = s && D.collections.find((x) => x.id === s.collection_id);
    return c ? `${esc(c.label)} › ${esc(s.name)}` : "";
  }).join("<br>");
  const stock = (pid) => D.variants.filter((v) => v.product_id === pid).reduce((a, v) => a + v.stock, 0);
  return `<div class="bar"><h2>Produkty</h2><button id="new-product">+ Nový produkt</button></div>
  <table><tr><th></th><th>Název</th><th>Druh</th><th>Značka</th><th>Cena</th><th>Sklad</th><th>Zařazení</th></tr>
  ${D.products.map((p) => {
    const img = D.images.find((i) => i.product_id === p.id);
    return `<tr class="click ${p.archived ? "arch" : ""}" data-id="${p.id}">
      <td>${img ? `<img src="/img/${img.id}" style="width:44px;height:44px;object-fit:cover;border-radius:8px">` : ""}</td>
      <td><b>${esc(p.name)}</b>${p.archived ? ' <span class="pill archiv">archiv</span>' : ""}</td>
      <td>${esc((CATS[p.category] || "").split(" (")[0])}</td><td>${esc(brand(p.brand_id))}</td><td>${p.price_czk} Kč</td><td>${stock(p.id)} ks</td><td>${where(p.id) || "<i>nezařazeno</i>"}</td></tr>`;
  }).join("")}</table>`;
}

function productForm(p) {
  const isNew = !p.id;
  const vars = D.variants.filter((v) => v.product_id === p.id);
  const imgs = D.images.filter((i) => i.product_id === p.id);
  const subsByCol = D.collections.map((c) => ({ c, subs: D.subcollections.filter((s) => s.collection_id === c.id) }));
  const pl = (sid) => D.placements.find((x) => x.product_id === p.id && x.subcollection_id === sid);
  return `<div class="bar"><button class="sec" id="back">← Zpět</button><h2>${isNew ? "Nový produkt" : esc(p.name)}</h2>
    ${!isNew ? `<a class="btn" href="/produkt/${esc(p.slug)}" target="_blank" style="text-decoration:none">Zobrazit v e-shopu ↗</a>` : ""}</div>
  <form id="pform" class="card"><h3>Základní údaje</h3><div class="grid">
    <label>Název<input name="name" required value="${esc(p.name)}"></label>
    <label>Adresa (slug)<input name="slug" required pattern="[a-z0-9-]+" value="${esc(p.slug)}" placeholder="vyplní se z názvu"></label>
    <label>Cena (Kč)<input name="price_czk" type="number" min="0" required value="${esc(p.price_czk ?? "")}"></label>
    <label>Značka<select name="brand_id">${D.brands.map((b) => `<option value="${b.id}" ${b.id === p.brand_id ? "selected" : ""}>${esc(b.name)}</option>`).join("")}</select></label>
    <label>Druh zboží<select name="category">${opts(CATS, p.category || "obleceni")}</select></label>
    <label>Věk dítěte od–do (let, jen u oblečení)<span style="display:flex;gap:8px"><input name="age_from" type="number" min="0" max="18" value="${esc(p.age_from ?? "")}" placeholder="od"><input name="age_to" type="number" min="0" max="18" value="${esc(p.age_to ?? "")}" placeholder="do"></span></label>
    <label>Původ zboží<select name="origin">${opts(ORIGINS, p.origin)}</select></label>
    <label>Ilustrace (když chybí fotka)<select name="illustration">${opts(ILLUS, p.illustration)}</select></label>
    <label>Barva pozadí karty<input name="bg" type="color" value="${esc(p.bg || "#EEF6EA")}"></label>
    <label class="wide">Popis<textarea name="description">${esc(p.description)}</textarea></label>
    <label>Materiál / složení<input name="material" value="${esc(p.material)}"></label>
    <label>Péče<input name="care" value="${esc(p.care)}"></label>
    <label>Výrobce / odpovědná osoba (GPSR)<input name="gpsr_manufacturer" value="${esc(p.gpsr_manufacturer)}" placeholder="jméno, adresa, e-mail"></label>
    <label>Bezpečnostní upozornění<input name="gpsr_warnings" value="${esc(p.gpsr_warnings)}"></label>
  </div><div class="bar" style="margin-top:14px"><button>Uložit údaje</button>
    ${!isNew ? (p.archived ? '<button type="button" class="sec" id="unarchive">Vrátit z archivu</button>' : '<button type="button" class="danger" id="archive">Archivovat</button>') : ""}</div></form>
  ${isNew ? '<p class="hint">Varianty, zařazení do kolekcí a fotky přidáš po prvním uložení.</p>' : `
  <div class="card"><h3>Fotky</h3><p class="hint">Fotky se před nahráním samy zmenší (max. 1200 px). První fotka je hlavní.</p>
    <div class="imgs">${imgs.map((i) => `<figure><img src="/img/${i.id}"><button class="danger" data-delimg="${i.id}">×</button></figure>`).join("")}
    <label class="btn" style="flex-direction:row">+ Přidat fotky<input type="file" id="upload" accept="image/*" multiple hidden></label></div></div>
  <div class="card"><h3>Varianty a sklad</h3><p class="hint">Každý řádek = jedna kombinace velikosti a barvy. U zboží bez velikostí nech velikost prázdnou.</p>
    <table class="vtable" id="vtable"><tr><th>Velikost</th><th>Barva (název)</th><th>Barva</th><th>Kód (SKU)</th><th>Skladem ks</th><th></th></tr>
    ${(vars.length ? vars : [{}]).map(vrow).join("")}</table>
    <div class="bar" style="margin-top:10px"><button class="sec" id="addv">+ Řádek</button><button id="savev">Uložit varianty</button></div></div>
  <div class="card"><h3>Zařazení do témat</h3><p class="hint">Zaškrtni témata, kde se má produkt zobrazit. Stejný produkt můžeš zařadit i do kolekce v dalším roce.</p>
    <table id="ptable"><tr><th></th><th>Kolekce › téma</th><th>Štítek</th><th>Pořadí</th></tr>
    ${subsByCol.map(({ c, subs }) => subs.map((s) => { const x = pl(s.id); return `<tr data-sid="${s.id}">
      <td><input type="checkbox" ${x ? "checked" : ""}></td><td>${esc(c.label)} <span class="pill ${c.status}">${STATUSES[c.status]}</span> › <b>${esc(s.name)}</b></td>
      <td><select>${opts(BADGES, x?.badge || "")}</select></td><td><input type="number" style="width:70px" value="${x?.sort ?? 0}"></td></tr>`; }).join("")).join("")}
    </table><div class="bar" style="margin-top:10px"><button id="savepl">Uložit zařazení</button></div></div>`}`;
}
const vrow = (v) => `<tr><td><input name="size" value="${esc(v.size)}"></td><td><input name="color_name" value="${esc(v.color_name)}"></td>
  <td><input name="color_hex" type="color" value="${esc(v.color_hex || "#4E8F5A")}"></td><td><input name="sku" value="${esc(v.sku)}"></td>
  <td><input name="stock" type="number" min="0" value="${esc(v.stock ?? 0)}"></td><td><button class="sec" data-delrow>×</button></td></tr>`;

async function resizeImage(file) {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((r) => c.toBlob(r, "image/webp", 0.82));
}

function bindProductForm(p) {
  $("#back").onclick = () => render();
  $("#pform").name.oninput = (e) => { if (!p.id) $("#pform").slug.value = slugify(e.target.value); };
  $("#pform").onsubmit = async (e) => {
    e.preventDefault();
    const body = formData(e.target);
    body.price_czk = Number(body.price_czk); body.brand_id = Number(body.brand_id);
    for (const k of ["age_from", "age_to"]) body[k] = body.category === "obleceni" && body[k] !== "" ? Number(body[k]) : null;
    try {
      if (p.id) { await api(`products/${p.id}`, { method: "PUT", body }); toast("Uloženo"); await load(); openProduct(p.id); }
      else { const r = await api("products", { method: "POST", body }); toast("Produkt vytvořen"); await load(); openProduct(r.id); }
    } catch (err) { toast(err.message, true); }
  };
  if (!p.id) return;
  const arch = async (v) => { await api(`products/${p.id}`, { method: "PUT", body: { archived: v } }); await load(); openProduct(p.id); toast(v ? "Archivováno" : "Vráceno z archivu"); };
  $("#archive") && ($("#archive").onclick = () => confirm("Archivovat produkt? Zmizí z e-shopu, ale data zůstanou.") && arch(1));
  $("#unarchive") && ($("#unarchive").onclick = () => arch(0));
  $("#upload").onchange = async (e) => {
    for (const f of e.target.files) {
      try { const blob = await resizeImage(f); await api(`products/${p.id}/images`, { method: "POST", raw: blob, type: "image/webp" }); }
      catch (err) { toast(`${f.name}: ${err.message}`, true); }
    }
    await load(); openProduct(p.id); toast("Fotky nahrány");
  };
  document.querySelectorAll("[data-delimg]").forEach((b) => b.onclick = async () => {
    if (!confirm("Smazat fotku?")) return;
    await api(`images/${b.dataset.delimg}`, { method: "DELETE" }); await load(); openProduct(p.id);
  });
  $("#vtable").onclick = (e) => { if (e.target.dataset.delrow !== undefined) e.target.closest("tr").remove(); };
  $("#addv").onclick = () => $("#vtable").insertAdjacentHTML("beforeend", vrow({}));
  $("#savev").onclick = async () => {
    const rows = [...$("#vtable").querySelectorAll("tr")].slice(1).map((tr) => Object.fromEntries([...tr.querySelectorAll("input")].map((i) => [i.name, i.value.trim()])))
      .filter((r) => r.size || r.color_name || Number(r.stock));
    try { await api(`products/${p.id}/variants`, { method: "PUT", body: rows }); await load(); toast("Varianty uloženy"); } catch (err) { toast(err.message, true); }
  };
  $("#savepl").onclick = async () => {
    const rows = [...$("#ptable").querySelectorAll("tr[data-sid]")].filter((tr) => tr.querySelector("input[type=checkbox]").checked)
      .map((tr) => ({ subcollection_id: Number(tr.dataset.sid), badge: tr.querySelector("select").value, sort: Number(tr.querySelector("input[type=number]").value) }));
    try { await api(`products/${p.id}/placements`, { method: "PUT", body: rows }); await load(); toast("Zařazení uloženo"); } catch (err) { toast(err.message, true); }
  };
}
function openProduct(id) {
  const p = id ? D.products.find((x) => x.id === id) : { brand_id: D.brands[0]?.id, origin: "vlastni-design" };
  $("#view").innerHTML = productForm(p); bindProductForm(p); scrollTo(0, 0);
}

/* ---------- KOLEKCE ---------- */
function seasonSwitch() {
  const active = D.collections.find((c) => c.status === "aktivni");
  return `<div class="card season-switch"><h3>Přepnout e-shop na sezónu</h3>
    <p class="hint">Jedno kliknutí přepne celý e-shop: obrázek nahoře, barvy, témata v menu i produkty. Dosavadní kolekce přejde do doprodeje.</p>
    <div class="seasons">${Object.entries(SEASONS).map(([k, name]) => {
      const c = D.collections.filter((x) => x.season === k && x.status !== "archiv").sort((a, b) => b.year - a.year || b.id - a.id)[0];
      if (!c) return `<button class="season ${k}" disabled>${name}<small>žádná kolekce</small></button>`;
      const on = active && active.id === c.id;
      return `<button class="season ${k} ${on ? "on" : ""}" ${on ? "disabled" : `data-switch="${c.id}"`}>${name}<small>${on ? "✓ teď v e-shopu" : esc(c.label)}</small></button>`;
    }).join("")}</div></div>`;
}
function collectionsView() {
  return `${seasonSwitch()}<div class="bar"><h2>Sezónní kolekce</h2><button id="new-col">+ Nová kolekce</button></div>
  <p class="hint">V e-shopu je vidět vždy jen <b>aktivní</b> kolekce. Kolekce v přípravě se zveřejní sama k datu „Zveřejnit od“, nebo ji aktivuješ ručně. Předchozí aktivní se přepne na doprodej.</p>
  ${D.collections.map((c) => `<div class="card">
    <div class="bar"><h3 style="margin:0">${esc(c.label)}</h3><span class="pill ${c.status}">${STATUSES[c.status]}</span>
      <a class="btn sec" style="text-decoration:none;background:#fff;color:#1F3A24;border:1px solid #CFE5C6" href="/?preview=${c.id}" target="_blank">Náhled ↗</a>
      ${c.status !== "aktivni" ? `<button data-activate="${c.id}">Aktivovat teď</button>` : ""}</div>
    <form class="grid" data-col="${c.id}">
      <label>Sezóna<select name="season">${opts(SEASONS, c.season)}</select></label>
      <label>Rok<input name="year" type="number" value="${c.year}"></label>
      <label>Stav<select name="status">${opts(STATUSES, c.status)}</select></label>
      <label>Zveřejnit od<input name="publish_at" type="datetime-local" value="${esc(utcToLocal(c.publish_at))}"></label>
      <label>Štítek (nad nadpisem)<input name="label" value="${esc(c.label)}"></label>
      <label>Adresa (slug)<input name="slug" value="${esc(c.slug)}"></label>
      <label class="wide">Hlavní nadpis<input name="headline" value="${esc(c.headline)}"></label>
      <label class="wide">Podnadpis<textarea name="subline">${esc(c.subline)}</textarea></label>
      <label class="wide">Červený pruh nahoře<input name="top_bar" value="${esc(c.top_bar)}"></label>
      <div class="wide"><button>Uložit kolekci</button></div>
    </form>
    <h3>Témata (hlavní menu e-shopu)</h3>
    <table><tr><th>Název</th><th>Slug</th><th>Barva</th><th>Ikona</th><th>Pořadí</th><th></th></tr>
    ${D.subcollections.filter((s) => s.collection_id === c.id).map((s) => `<tr data-sub="${s.id}">
      <td><input name="name" value="${esc(s.name)}"></td><td><input name="slug" value="${esc(s.slug)}"></td>
      <td><input name="color" type="color" value="${esc(s.color)}"></td><td><select name="icon">${opts(ICONS, s.icon)}</select></td>
      <td><input name="sort" type="number" style="width:70px" value="${s.sort}"></td>
      <td><button class="sec" data-savesub="${s.id}">Uložit</button> <button class="danger" data-delsub="${s.id}">×</button></td></tr>`).join("")}
    <tr data-newsub="${c.id}"><td><input name="name" placeholder="Nové téma"></td><td><input name="slug" placeholder="z názvu"></td>
      <td><input name="color" type="color" value="#2E7D3A"></td><td><select name="icon">${opts(ICONS, "heart")}</select></td>
      <td><input name="sort" type="number" style="width:70px" value="0"></td><td><button data-addsub="${c.id}">+ Přidat</button></td></tr>
    </table></div>`).join("")}`;
}
function bindCollections() {
  $("#new-col").onclick = async () => {
    const y = new Date().getFullYear();
    try { await api("collections", { method: "POST", body: { slug: `nova-kolekce-${Date.now() % 100000}`, season: "jaro", year: y, label: `JARNÍ KOLEKCE ${y}`, headline: "Nová kolekce", status: "priprava" } }); await load(); render(); toast("Kolekce vytvořena"); }
    catch (err) { toast(err.message, true); }
  };
  document.querySelectorAll("form[data-col]").forEach((f) => f.onsubmit = async (e) => {
    e.preventDefault(); const body = formData(f); body.year = Number(body.year);
    body.publish_at = body.publish_at ? new Date(body.publish_at).toISOString().slice(0, 19).replace("T", " ") : null; // ukládá se v UTC
    try { await api(`collections/${f.dataset.col}`, { method: "PUT", body }); await load(); render(); toast("Kolekce uložena"); } catch (err) { toast(err.message, true); }
  });
  document.querySelectorAll("[data-switch]").forEach((b) => b.onclick = async () => {
    const c = D.collections.find((x) => x.id === Number(b.dataset.switch));
    if (!confirm(`Přepnout e-shop na ${c.label}? Dosavadní kolekce přejde do doprodeje.`)) return;
    try { await api(`collections/${c.id}/activate`, { method: "POST" }); await load(); render(); toast(`E-shop teď ukazuje ${c.label}`); } catch (err) { toast(err.message, true); }
  });
  document.querySelectorAll("[data-activate]").forEach((b) => b.onclick = async () => {
    if (!confirm("Aktivovat tuto kolekci? Dosavadní aktivní kolekce přejde do doprodeje.")) return;
    await api(`collections/${b.dataset.activate}/activate`, { method: "POST" }); await load(); render(); toast("Kolekce aktivována");
  });
  const rowData = (tr) => Object.fromEntries([...tr.querySelectorAll("input,select")].map((i) => [i.name, i.value.trim()]));
  document.querySelectorAll("[data-savesub]").forEach((b) => b.onclick = async () => {
    const body = rowData(b.closest("tr")); body.sort = Number(body.sort);
    try { await api(`subcollections/${b.dataset.savesub}`, { method: "PUT", body }); await load(); toast("Uloženo"); } catch (err) { toast(err.message, true); }
  });
  document.querySelectorAll("[data-delsub]").forEach((b) => b.onclick = async () => {
    if (!confirm("Smazat téma? Produkty v něm zůstanou, jen se z tohoto tématu vyřadí.")) return;
    await api(`subcollections/${b.dataset.delsub}`, { method: "DELETE" }); await load(); render();
  });
  document.querySelectorAll("[data-addsub]").forEach((b) => b.onclick = async () => {
    const body = rowData(b.closest("tr")); if (!body.name) return toast("Vyplň název", true);
    body.slug = body.slug || slugify(body.name); body.sort = Number(body.sort); body.collection_id = Number(b.dataset.addsub);
    try { await api("subcollections", { method: "POST", body }); await load(); render(); toast("Téma přidáno"); } catch (err) { toast(err.message, true); }
  });
}

/* ---------- ZNAČKY ---------- */
function brandsView() {
  return `<h2>Značky</h2><p class="hint">Pacija + značky tvůrců, jejichž zboží prodáváš pod jejich jménem.</p>
  <table><tr><th>Název</th><th>Krátký popis (zobrazí se u produktu)</th><th></th></tr>
  ${D.brands.map((b) => `<tr data-brand="${b.id}"><td><input name="name" value="${esc(b.name)}"></td><td><input name="bio" style="width:100%" value="${esc(b.bio)}"></td>
    <td><button class="sec" data-savebrand="${b.id}">Uložit</button></td></tr>`).join("")}
  <tr><td><input id="nb-name" placeholder="Nová značka"></td><td><input id="nb-bio" style="width:100%"></td><td><button id="addbrand">+ Přidat</button></td></tr></table>`;
}
function bindBrands() {
  document.querySelectorAll("[data-savebrand]").forEach((b) => b.onclick = async () => {
    const tr = b.closest("tr");
    try { await api(`brands/${b.dataset.savebrand}`, { method: "PUT", body: { name: tr.querySelector("[name=name]").value.trim(), bio: tr.querySelector("[name=bio]").value.trim() } }); await load(); toast("Uloženo"); }
    catch (err) { toast(err.message, true); }
  });
  $("#addbrand").onclick = async () => {
    const name = $("#nb-name").value.trim(); if (!name) return toast("Vyplň název", true);
    try { await api("brands", { method: "POST", body: { name, bio: $("#nb-bio").value.trim() } }); await load(); render(); toast("Značka přidána"); } catch (err) { toast(err.message, true); }
  };
}

/* ---------- start ---------- */
function render() {
  document.querySelectorAll("#tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
  if (tab === "products") {
    $("#view").innerHTML = productsView();
    $("#new-product").onclick = () => openProduct(null);
    document.querySelectorAll("tr[data-id]").forEach((tr) => tr.onclick = () => openProduct(Number(tr.dataset.id)));
  } else if (tab === "collections") { $("#view").innerHTML = collectionsView(); bindCollections(); }
  else { $("#view").innerHTML = brandsView(); bindBrands(); }
}
$("#tabs").onclick = (e) => { if (e.target.dataset.tab) { tab = e.target.dataset.tab; render(); } };
(async () => {
  try {
    const me = await api("me"); $("#me").textContent = me.email;
    await load();
    const h = location.hash.slice(1);
    if (h.startsWith("produkt-")) openProduct(Number(h.slice(8)));
    else { if (["collections", "brands"].includes(h)) tab = h; render(); }
  } catch (err) { $("#view").innerHTML = `<p>Administraci se nepodařilo načíst: ${esc(err.message)}</p>`; }
})();
