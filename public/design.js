// Vzhled e-shopu podle sezóny (záložka Design v administraci).
// Sdílí ho e-shop (index, produkt) i administrace. V databázi (tabulka `designs`) se ukládají
// jen hodnoty, které Petr změnil; zbytek doplní výchozí vzhled sezóny (DESIGN_DEFAULTS).

const DESIGN_FONTS = {
  // Jen písma, která správně vykreslí českou diakritiku (Cormorant Garamond ne: odskakující háčky)
  playfair: { name: "Playfair Display – elegantní patkové", css: "'Playfair Display', Georgia, serif", g: "Playfair+Display:wght@400;500;600;700" },
  caslon: { name: "Libre Caslon Display – jemné patkové", css: "'Libre Caslon Display', Georgia, serif", g: "Libre+Caslon+Display" },
  lora: { name: "Lora – klidné patkové", css: "Lora, Georgia, serif", g: "Lora:wght@400;500;600;700" },
  dmserif: { name: "DM Serif Display – klasické", css: "'DM Serif Display', Georgia, serif", g: "DM+Serif+Display" },
  dmsans: { name: "DM Sans – moderní bezpatkové", css: "'DM Sans', system-ui, sans-serif", g: "DM+Sans:wght@400;500;600;700" },
  inter: { name: "Inter – čisté bezpatkové", css: "Inter, system-ui, sans-serif", g: "Inter:wght@400;500;600;700" },
  nunito: { name: "Nunito – oblé, přátelské", css: "Nunito, system-ui, sans-serif", g: "Nunito:wght@400;600;700;800" },
  fredoka: { name: "Fredoka – hravé (původní)", css: "Fredoka, Nunito, sans-serif", g: "Fredoka:wght@500;600;700" },
};

// Volby, které se dají vybrat (klíč: hodnota → popis pro administraci)
const DESIGN_CHOICES = {
  hero_mode: { foto: "Obrázek z knihovny", tlumena: "Jemná ilustrace (tlumená)", ilustrace: "Barevná ilustrace (původní)", barva: "Jen barva" },
  hero_rotate: { jedna: "Jen vybraný obrázek", navsteva: "Při každé návštěvě jiný (náhodně)", prezentace: "Postupně se prolínají (každých 7 s)" },
  hero_align: { vlevo: "Vlevo", stred: "Na střed" },
  hero_height: { nizka: "Nízká", stredni: "Střední", vysoka: "Vysoká" },
  font_heading: Object.fromEntries(Object.entries(DESIGN_FONTS).filter(([k]) => k !== "inter" && k !== "nunito").map(([k, f]) => [k, f.name])),
  font_body: Object.fromEntries(["inter", "dmsans", "nunito"].map((k) => [k, DESIGN_FONTS[k].name])),
  btn_shape: { pill: "Kulaté (pilulka)", round: "Mírně zaoblené", square: "Hranaté" },
  btn_style: { plne: "Plné", obrys: "Jen obrys" },
  themes_style: { karty: "Karty s názvem", kruhy: "Kruhy s ikonou (původní)", text: "Jen text (štítky)" },
  themes_colors: { jednotne: "Jednotně (barvy webu)", barvy: "Barvy jednotlivých témat" },
  card_radius: { hranate: "Hranaté", jemne: "Jemně zaoblené", oble: "Oblé (původní)" },
};

// Barvy: klíč → popis pro administraci
const DESIGN_COLORS = {
  bg: "Pozadí stránky",
  surface: "Pozadí hlavičky a karet",
  ink: "Text",
  accent: "Hlavní barva (tlačítka, aktivní položky)",
  accent_ink: "Text na tlačítku",
  price: "Cena",
  hero_bg: "Pozadí úvodní části",
  hero_ink: "Text v úvodní části",
  hero_btn: "Tlačítko v úvodní části",
  hero_btn_ink: "Text tlačítka v úvodní části",
  topbar_bg: "Pruh nahoře – pozadí",
  topbar_ink: "Pruh nahoře – text",
};

// Hotové úvodní obrázky (public/hero/<klíč>.webp, náhled <klíč>.thumb.webp), 2000 × 833 px
const DESIGN_BUILTIN = Object.fromEntries(["zima", "jaro", "leto", "podzim"].flatMap((s) =>
  [["abstrakce", "abstrakce"], ["ilustrace", "ilustrace"], ["realisticky", "malba"]].map(([k, n]) => [`${s}_${k}`, { season: s, name: n }])));
// Odkaz na obrázek z knihovny: číslo = nahraný (tabulka design_images), text = hotový obrázek
const heroValid = (ref) => (Number.isInteger(ref) && ref > 0) || (typeof ref === "string" && ref in DESIGN_BUILTIN);
const heroUrl = (ref, thumb) => typeof ref === "string" ? `/hero/${ref}${thumb ? ".thumb" : ""}.webp` : `/img/design/${ref}`;

const DESIGN_TEXTS = { btn1_text: "Prohlédnout kolekci", btn2_text: "Vychytávky" };
const DESIGN_FLAGS = { btn_shadow: false, themes_icons: true };

const ELEGANT_BASE = {
  hero_mode: "tlumena", hero_image: null, hero_images: [], hero_rotate: "jedna", hero_overlay: 35, hero_align: "vlevo", hero_height: "stredni",
  font_heading: "playfair", font_body: "inter", btn_shape: "round", btn_style: "plne", btn_shadow: false,
  themes_style: "karty", themes_icons: true, themes_colors: "jednotne", card_radius: "jemne", ...DESIGN_TEXTS,
};

// Hotové styly. Elegantní = výchozí vzhled sezóny.
const DESIGN_PRESETS = {
  elegantni: {
    name: "Elegantní",
    zima: { bg: "#F6F4EF", surface: "#FFFFFF", ink: "#1F2A26", accent: "#24392F", accent_ink: "#F6F4EF", price: "#24392F",
      hero_bg: "#1E2D28", hero_ink: "#F3EFE6", hero_btn: "#F3EFE6", hero_btn_ink: "#1E2D28", topbar_bg: "#1F2A26", topbar_ink: "#E7E1D4" },
    jaro: { bg: "#F8F6F1", surface: "#FFFFFF", ink: "#2B2B26", accent: "#55684F", accent_ink: "#FFFFFF", price: "#55684F",
      hero_bg: "#E4E8DC", hero_ink: "#2B2B26", hero_btn: "#55684F", hero_btn_ink: "#FFFFFF", topbar_bg: "#55684F", topbar_ink: "#F8F6F1" },
    leto: { bg: "#F8F5EF", surface: "#FFFFFF", ink: "#1F2B33", accent: "#2C5364", accent_ink: "#FFFFFF", price: "#2C5364",
      hero_bg: "#EAE3D4", hero_ink: "#1F2B33", hero_btn: "#2C5364", hero_btn_ink: "#FFFFFF", topbar_bg: "#2C5364", topbar_ink: "#F8F5EF" },
    podzim: { bg: "#F6F1EA", surface: "#FFFFFF", ink: "#2E241D", accent: "#7A4A2A", accent_ink: "#FFFFFF", price: "#7A4A2A",
      hero_bg: "#3A2A20", hero_ink: "#F6EEE3", hero_btn: "#F6EEE3", hero_btn_ink: "#3A2A20", topbar_bg: "#2E241D", topbar_ink: "#EADFD0" },
  },
  minimal: {
    name: "Minimalistický",
    base: { hero_mode: "barva", font_heading: "dmsans", font_body: "dmsans", btn_shape: "square", themes_style: "text", themes_icons: false, card_radius: "hranate" },
    all: { bg: "#FFFFFF", surface: "#FFFFFF", ink: "#161616", accent: "#161616", accent_ink: "#FFFFFF", price: "#161616",
      hero_bg: "#F2F0EC", hero_ink: "#161616", hero_btn: "#161616", hero_btn_ink: "#FFFFFF", topbar_bg: "#161616", topbar_ink: "#FFFFFF" },
  },
  hravy: {
    name: "Hravý (původní)",
    base: { hero_mode: "ilustrace", font_heading: "fredoka", font_body: "nunito", btn_shape: "pill", btn_shadow: true, themes_style: "kruhy", themes_colors: "barvy", card_radius: "oble" },
    all: { bg: "#FBF7F0", surface: "#FFFFFF", ink: "#1F3A24", accent: "#39FF14", accent_ink: "#173D24", price: "#E58B6B",
      hero_bg: "#173D24", hero_ink: "#FFFFFF", hero_btn: "#39FF14", hero_btn_ink: "#173D24", topbar_bg: "#C62828", topbar_ink: "#FFFFFF" },
    hero_bg: { zima: "#173D24", jaro: "#1F5A3A", leto: "#11545E", podzim: "#3D2A17" },
  },
};

// Hodnoty hotového stylu pro sezónu (bez fotky a textů, ty zůstávají)
function designPreset(key, season) {
  const p = DESIGN_PRESETS[key];
  if (key === "elegantni") return { ...ELEGANT_BASE, ...p[season] };
  const out = { ...ELEGANT_BASE, ...p.base, ...p.all };
  if (p.hero_bg) out.hero_bg = p.hero_bg[season];
  return out;
}
const DESIGN_DEFAULTS = (season) => designPreset("elegantni", DESIGN_PRESETS.elegantni[season] ? season : "zima");

// Sloučí uložené hodnoty s výchozími a zahodí cokoli neplatného (hodnoty jdou do CSS).
function normalizeDesign(saved, season) {
  const d = DESIGN_DEFAULTS(season);
  const s = saved && typeof saved === "object" ? saved : {};
  for (const k of Object.keys(DESIGN_COLORS)) if (/^#[0-9a-fA-F]{6}$/.test(s[k] || "")) d[k] = s[k];
  for (const [k, opts] of Object.entries(DESIGN_CHOICES)) if (s[k] in opts) d[k] = s[k];
  for (const k of Object.keys(DESIGN_FLAGS)) if (typeof s[k] === "boolean") d[k] = s[k];
  for (const k of Object.keys(DESIGN_TEXTS)) if (typeof s[k] === "string") d[k] = s[k].slice(0, 60);
  if (heroValid(s.hero_image)) d.hero_image = s.hero_image;
  if (Array.isArray(s.hero_images)) d.hero_images = [...new Set(s.hero_images.filter(heroValid))].slice(0, 30);
  if (Number.isFinite(s.hero_overlay)) d.hero_overlay = Math.max(0, Math.min(80, Math.round(s.hero_overlay)));
  if (d.hero_mode === "foto" && !d.hero_image) d.hero_mode = "tlumena";
  return d;
}

// Použije vzhled na stránku: CSS proměnné, třídy na <body>, písma
function applyDesign(d) {
  const root = document.documentElement.style;
  for (const k of Object.keys(DESIGN_COLORS)) root.setProperty("--" + k.replace(/_/g, "-"), d[k]);
  root.setProperty("--font-head", DESIGN_FONTS[d.font_heading].css);
  root.setProperty("--font-body", DESIGN_FONTS[d.font_body].css);
  root.setProperty("--btn-radius", { pill: "999px", round: "8px", square: "0" }[d.btn_shape]);
  root.setProperty("--card-radius", { hranate: "0", jemne: "10px", oble: "24px" }[d.card_radius]);
  root.setProperty("--hero-overlay", String(d.hero_overlay / 100));
  root.setProperty("--hero-photo", d.hero_mode === "foto" && d.hero_image ? `url("${heroUrl(d.hero_image)}")` : "none");
  rotateHero(d);
  const b = document.body.classList;
  for (const c of [...b]) if (c.startsWith("d-")) b.remove(c);
  b.add(`d-hero-${d.hero_mode}`, `d-align-${d.hero_align}`, `d-height-${d.hero_height}`, `d-btn-${d.btn_style}`,
    `d-themes-${d.themes_style}`, `d-themecolors-${d.themes_colors}`);
  if (d.btn_shadow) b.add("d-btn-shadow");
  if (!d.themes_icons) b.add("d-noicons");
  // písma z Google Fonts (jen ta použitá)
  const fams = [...new Set([d.font_heading, d.font_body])].map((k) => "family=" + DESIGN_FONTS[k].g).join("&");
  let link = document.getElementById("design-fonts");
  if (!link) { link = document.createElement("link"); link.id = "design-fonts"; link.rel = "stylesheet"; document.head.appendChild(link); }
  const href = `https://fonts.googleapis.com/css2?${fams}&display=swap`;
  if (link.href !== href) link.href = href;
}

// Střídání úvodních obrázků: vybraný + zaškrtnuté v knihovně
let heroTimer = null;
function rotateHero(d) {
  clearInterval(heroTimer); heroTimer = null;
  const fade = document.getElementById("hero-fade");
  if (fade) fade.style.opacity = "0";
  const pool = [...new Set([d.hero_image, ...d.hero_images].filter(Boolean))];
  if (d.hero_mode !== "foto" || d.hero_rotate === "jedna" || pool.length < 2) return;
  const root = document.documentElement.style;
  const set = (ref) => root.setProperty("--hero-photo", `url("${heroUrl(ref)}")`);
  let i = Math.floor(Math.random() * pool.length);
  set(pool[i]);
  if (d.hero_rotate !== "prezentace" || !fade) return;
  heroTimer = setInterval(() => {
    i = (i + 1) % pool.length;
    const url = heroUrl(pool[i]), img = new Image();
    img.onload = () => {
      fade.style.backgroundImage = `url("${url}")`;
      fade.style.opacity = "1";
      setTimeout(() => { set(pool[i]); fade.style.opacity = "0"; }, 1300);
    };
    img.src = url;
  }, 7000);
}
