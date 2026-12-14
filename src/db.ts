// Databáze D1: migrace se spouští samy při prvním požadavku (Petr nic nespouští).

export interface Env {
  ASSETS: Fetcher;
  DB: D1Database;
  ACCESS_TEAM?: string;   // tým Cloudflare Zero Trust, např. "blue-breeze-b8b9"
  ACCESS_AUD?: string;    // volitelně: Application Audience (AUD) tag aplikace Access
  DEV_ADMIN?: string;     // jen lokálně (.dev.vars): "1" = administrace bez Access
}

const MIGRATIONS: string[] = [
  // 1 – základní katalog
  `CREATE TABLE IF NOT EXISTS collections (
    id INTEGER PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    season TEXT NOT NULL CHECK (season IN ('zima','jaro','leto','podzim')),
    year INTEGER NOT NULL,
    label TEXT NOT NULL,
    headline TEXT NOT NULL,
    subline TEXT,
    top_bar TEXT,
    publish_at TEXT,
    status TEXT NOT NULL DEFAULT 'priprava' CHECK (status IN ('priprava','aktivni','doprodej','archiv'))
  );
  CREATE TABLE IF NOT EXISTS subcollections (
    id INTEGER PRIMARY KEY,
    collection_id INTEGER NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
    slug TEXT NOT NULL,
    name TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#2E7D3A',
    icon TEXT NOT NULL DEFAULT 'heart',
    sort INTEGER NOT NULL DEFAULT 0,
    UNIQUE (collection_id, slug)
  );
  CREATE TABLE IF NOT EXISTS brands (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    bio TEXT
  );
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY,
    slug TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    brand_id INTEGER REFERENCES brands(id),
    origin TEXT NOT NULL DEFAULT 'vlastni-design' CHECK (origin IN ('vlastni-design','vlastni-vyroba','vlastni-znacka','tvurkyne')),
    material TEXT,
    care TEXT,
    gpsr_manufacturer TEXT,
    gpsr_warnings TEXT,
    price_czk INTEGER NOT NULL DEFAULT 0,
    vat_rate INTEGER,
    archived INTEGER NOT NULL DEFAULT 0,
    illustration TEXT,
    bg TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS product_placements (
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    subcollection_id INTEGER NOT NULL REFERENCES subcollections(id) ON DELETE CASCADE,
    badge TEXT CHECK (badge IN ('novinka','rucni-vyroba','tip-na-darek','doprodej')),
    sort INTEGER NOT NULL DEFAULT 0,
    PRIMARY KEY (product_id, subcollection_id)
  );
  CREATE TABLE IF NOT EXISTS variants (
    id INTEGER PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    size TEXT,
    color_name TEXT,
    color_hex TEXT,
    sku TEXT,
    stock INTEGER NOT NULL DEFAULT 0
  );
  CREATE TABLE IF NOT EXISTS images (
    id INTEGER PRIMARY KEY,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    mime TEXT NOT NULL,
    data BLOB NOT NULL,
    sort INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`,
  // 2 – druh zboží (oblečení / doplňky / vychytávky) a věk dítěte u oblečení
  `ALTER TABLE products ADD COLUMN category TEXT NOT NULL DEFAULT 'obleceni' CHECK (category IN ('obleceni','doplnky','vychytavky'));
  ALTER TABLE products ADD COLUMN age_from INTEGER;
  ALTER TABLE products ADD COLUMN age_to INTEGER`,
  // 3 – jen data: připravené kolekce jaro, léto, podzim (viz sampleSeasons)
  `SELECT 1`,
  // 4 – záložka Design: vzhled podle sezóny (JSON jen se změněnými hodnotami, výchozí v public/design.js) a úvodní fotky
  `CREATE TABLE IF NOT EXISTS designs (
    season TEXT PRIMARY KEY CHECK (season IN ('zima','jaro','leto','podzim')),
    data TEXT NOT NULL DEFAULT '{}',
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS design_images (
    id INTEGER PRIMARY KEY,
    mime TEXT NOT NULL,
    data BLOB NOT NULL,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )`,
];

// Úpravy dat, které patří k dané verzi schématu (index = verze - 1)
const DATA_STEPS: Record<number, (env: Env) => Promise<D1PreparedStatement[]>> = {
  1: (env) => sampleThemes(env),
  2: (env) => sampleSeasons(env),
};

let ready: Promise<void> | null = null;

export function ensureDb(env: Env): Promise<void> {
  if (!ready) ready = migrate(env).catch((e) => { ready = null; throw e; });
  return ready;
}

async function migrate(env: Env) {
  await env.DB.exec("CREATE TABLE IF NOT EXISTS _migrations (version INTEGER PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT (datetime('now')))");
  const row = await env.DB.prepare("SELECT COALESCE(MAX(version),0) AS v FROM _migrations").first<{ v: number }>();
  const current = row?.v ?? 0;
  for (let i = current; i < MIGRATIONS.length; i++) {
    const statements = MIGRATIONS[i].split(/;\s*\n/).map((s) => s.trim()).filter(Boolean);
    // úpravy ukázkových dat patří k verzi a proběhnou ve stejné dávce (všechno, nebo nic)
    const data = DATA_STEPS[i] ? await DATA_STEPS[i](env) : [];
    await env.DB.batch([
      ...statements.map((s) => env.DB.prepare(s)),
      ...data,
      env.DB.prepare("INSERT INTO _migrations (version) VALUES (?)").bind(i + 1),
    ]);
    if (i === 0) await seed(env);
  }
}

// Ukázková zimní kolekce, aby e-shop nebyl prázdný. Petr ji v administraci upraví nebo smaže.
async function seed(env: Env) {
  const db = env.DB;
  await db.batch([
    db.prepare("INSERT INTO brands (id, name, bio) VALUES (1, 'Pacija', 'Vlastní značka e-shopu'), (2, 'Tvůrkyně', 'Ručně šité šátky (jméno doplní Petr)')"),
    db.prepare(`INSERT INTO collections (id, slug, season, year, label, headline, subline, top_bar, status) VALUES
      (1, 'zima-2026', 'zima', 2026, 'ZIMNÍ KOLEKCE 2026', 'Zima, na kterou se děti těší',
       'Oblečení s vlastními obrázky, ručně šité šátky a chytré drobnosti na Mikuláše i Vánoce.',
       '❄ Ukázková verze e-shopu · obsah a ceny jsou zatím jen ilustrační', 'aktivni')`),
    db.prepare(`INSERT INTO subcollections (id, collection_id, slug, name, color, icon, sort) VALUES
      (1, 1, 'mikulas-a-cert', 'Mikuláš a čert', '#E58B6B', 'hat', 1),
      (2, 1, 'vanoce', 'Vánoce', '#2E7D3A', 'tree', 2),
      (3, 1, 'vychytavky', 'Vychytávky do domácnosti', '#9CCB8A', 'cup', 3),
      (4, 1, 'rucni-vyroba', 'Ruční výroba', '#F2CF6B', 'heart', 4)`),
    db.prepare(`INSERT INTO products (id, slug, name, description, brand_id, origin, material, care, price_czk, illustration, bg) VALUES
      (1, 'tricko-snehulak', 'Tričko Sněhulák', 'Dětské tričko s vlastním zimním potiskem.', 1, 'vlastni-design', '100 % bavlna', 'Prát na 30 °C naruby', 349, 'tee', '#EEF6EA'),
      (2, 'satek-vlocka', 'Šátek Vločka', 'Ručně šitý dětský šátek.', 2, 'tvurkyne', 'Bavlna', 'Prát v ruce', 290, 'scarf', '#F7E6DB'),
      (3, 'hrnek-stromecek', 'Hrnek Stromeček', 'Keramický hrnek se značkou Pacija.', 1, 'vlastni-znacka', 'Keramika', 'Lze mýt v myčce', 199, 'mug', '#E6F3DF'),
      (4, 'mikina-certik', 'Mikina Čertík', 'Dětská mikina s čertíkem.', 1, 'vlastni-design', '80 % bavlna, 20 % polyester', 'Prát na 30 °C naruby', 549, 'devil', '#FFF4D6')`),
    db.prepare(`INSERT INTO product_placements (product_id, subcollection_id, badge, sort) VALUES
      (1, 2, 'novinka', 1), (2, 4, 'rucni-vyroba', 2), (3, 3, 'tip-na-darek', 3), (4, 1, 'doprodej', 4)`),
    db.prepare(`INSERT INTO variants (product_id, size, color_name, color_hex, stock) VALUES
      (1, '98', 'Zelená', '#4E8F5A', 3), (1, '110', 'Zelená', '#4E8F5A', 5), (1, '122', 'Zelená', '#4E8F5A', 0),
      (1, '110', 'Terakota', '#E58B6B', 2), (1, '122', 'Terakota', '#E58B6B', 4),
      (2, NULL, 'Terakota', '#E58B6B', 2), (2, NULL, 'Máslová', '#F2CF6B', 1),
      (3, NULL, 'Bílá', '#FFFFFF', 10),
      (4, '104', 'Červená', '#C8553D', 2), (4, '116', 'Červená', '#C8553D', 1), (4, '128', 'Tmavě zelená', '#1F3A24', 3)`),
  ]);
}

// Verze 2 ukázkových dat: hlavní navigace = témata (Mikuláš a čert, Advent, Vánoce),
// druh zboží je vlastnost produktu. Upraví jen původní ukázková data (podle slugů),
// Petrova vlastní data nechá být.
async function sampleThemes(env: Env): Promise<D1PreparedStatement[]> {
  const db = env.DB;
  const col = await db.prepare("SELECT id FROM collections WHERE slug = 'zima-2026'").first<{ id: number }>();
  const sample = await db.prepare("SELECT 1 AS x FROM products WHERE slug = 'tricko-snehulak'").first();
  if (!col || !sample) return [];
  const c = col.id;
  const sub = (slug: string) => `(SELECT id FROM subcollections WHERE collection_id = ${c} AND slug = '${slug}')`;
  const prod = (slug: string) => `(SELECT id FROM products WHERE slug = '${slug}')`;
  const variant = (slug: string, rows: string) =>
    db.prepare(`INSERT INTO variants (product_id, size, color_name, color_hex, stock) SELECT ${prod(slug)}, * FROM (VALUES ${rows}) WHERE NOT EXISTS (SELECT 1 FROM variants WHERE product_id = ${prod(slug)})`);
  return [
    db.prepare("UPDATE products SET category = 'vychytavky' WHERE slug = 'hrnek-stromecek'"),
    db.prepare("UPDATE products SET category = 'doplnky' WHERE slug = 'satek-vlocka'"),
    db.prepare("UPDATE products SET age_from = 2, age_to = 7 WHERE slug = 'tricko-snehulak'"),
    db.prepare("UPDATE products SET age_from = 4, age_to = 8 WHERE slug = 'mikina-certik'"),
    // nové téma Advent mezi Mikulášem a Vánoci
    db.prepare(`INSERT OR IGNORE INTO subcollections (collection_id, slug, name, color, icon, sort) VALUES (${c}, 'advent', 'Advent', '#D9A62E', 'candle', 2)`),
    db.prepare(`UPDATE subcollections SET sort = 3 WHERE id = ${sub("vanoce")}`),
    // „Vychytávky“ a „Ruční výroba“ už nejsou témata: produkty z nich přejdou do Vánoc
    db.prepare(`INSERT OR IGNORE INTO product_placements (product_id, subcollection_id, badge, sort)
      SELECT pp.product_id, ${sub("vanoce")}, pp.badge, pp.sort FROM product_placements pp
      WHERE pp.subcollection_id IN (${sub("vychytavky")}, ${sub("rucni-vyroba")}) AND ${sub("vanoce")} IS NOT NULL`),
    db.prepare(`DELETE FROM product_placements WHERE subcollection_id IN (${sub("vychytavky")}, ${sub("rucni-vyroba")}) AND ${sub("vanoce")} IS NOT NULL`),
    db.prepare(`DELETE FROM subcollections WHERE id IN (${sub("vychytavky")}, ${sub("rucni-vyroba")}) AND ${sub("vanoce")} IS NOT NULL`),
    // pár ukázkových produktů navíc, ať má každé téma oblečení i vychytávky
    db.prepare(`INSERT OR IGNORE INTO products (slug, name, description, brand_id, origin, material, care, price_czk, illustration, bg, category, age_from, age_to) VALUES
      ('tricko-ctyri-svicky', 'Tričko Čtyři svíčky', 'Dětské tričko s adventním věncem.', 1, 'vlastni-design', '100 % bavlna', 'Prát na 30 °C naruby', 349, 'tee', '#FFF4D6', 'obleceni', 3, 9),
      ('adventni-kalendar', 'Adventní kalendář k naplnění', 'Látkový kalendář s 24 kapsičkami, plní se každý rok znovu.', 1, 'vlastni-vyroba', 'Bavlna, filc', 'Prát v ruce', 690, 'calendar', '#F7E6DB', 'vychytavky', NULL, NULL),
      ('hrnek-certik', 'Hrnek Čertík', 'Keramický hrnek s čertíkem pro malé zlobivce.', 1, 'vlastni-znacka', 'Keramika', 'Lze mýt v myčce', 199, 'mug', '#FBE3DA', 'vychytavky', NULL, NULL),
      ('cepice-mikulas', 'Čepice Mikuláš', 'Teplá dětská čepice s bambulí.', 2, 'tvurkyne', 'Akryl, vlna', 'Prát v ruce', 320, 'hat', '#EEF6EA', 'doplnky', NULL, NULL)`),
    db.prepare(`INSERT OR IGNORE INTO product_placements (product_id, subcollection_id, badge, sort) VALUES
      (${prod("tricko-ctyri-svicky")}, ${sub("advent")}, 'novinka', 5),
      (${prod("adventni-kalendar")}, ${sub("advent")}, 'tip-na-darek', 6),
      (${prod("hrnek-certik")}, ${sub("mikulas-a-cert")}, NULL, 7),
      (${prod("cepice-mikulas")}, ${sub("mikulas-a-cert")}, 'rucni-vyroba', 8)`),
    variant("tricko-ctyri-svicky", "('104', 'Máslová', '#F2CF6B', 4), ('116', 'Máslová', '#F2CF6B', 3), ('128', 'Máslová', '#F2CF6B', 2)"),
    variant("adventni-kalendar", "(NULL, 'Červená', '#C62828', 5)"),
    variant("hrnek-certik", "(NULL, 'Bílá', '#FFFFFF', 8)"),
    variant("cepice-mikulas", "(NULL, 'Červená', '#C62828', 3), (NULL, 'Zelená', '#4E8F5A', 2)"),
  ];
}

// Verze 3 ukázkových dat: kolekce pro všechna roční období, aby šlo sezónu přepnout jedním tlačítkem.
// Kolekce se založí jen tehdy, když pro danou sezónu ještě žádná není; produkty jen k původní ukázce.
type SampleProduct = [slug: string, name: string, category: string, illustration: string, color: [string, string], price: number, bg: string,
  badge: string | null, theme: string, sizes: string[] | null, ages: [number, number] | null, brand?: number];
type SampleSeason = {
  slug: string; season: string; year: number; label: string; headline: string; subline: string; topBar: string;
  themes: [slug: string, name: string, color: string, icon: string][]; products: SampleProduct[];
};
const SEASONS_SAMPLE: SampleSeason[] = [
  {
    slug: "jaro-2027", season: "jaro", year: 2027, label: "JARNÍ KOLEKCE 2027", headline: "Jaro plné barev a louží",
    subline: "Velikonoční trička, holínky do deště a dárky pro maminky ke Dni matek.", topBar: "🌷 Nová jarní kolekce je tady",
    themes: [["velikonoce", "Velikonoce", "#E0B23C", "egg"], ["jarni-louka", "Jarní louka", "#E58FA6", "flower"], ["do-deste", "Do deště", "#5E9CC2", "umbrella"], ["den-matek", "Den matek", "#E58B6B", "heart"]],
    products: [
      ["tricko-zajicek", "Tričko Zajíček", "obleceni", "tee:bunny", ["Růžová", "#E58FA6"], 349, "#FCEBEF", "novinka", "velikonoce", ["98", "110", "122"], [2, 7]],
      ["mikina-kvitek", "Mikina Kvítek", "obleceni", "hoodie:flower", ["Zelená", "#7DBB6A"], 549, "#EEF6EA", null, "jarni-louka", ["104", "116", "128"], [3, 8]],
      ["holinky-kapka", "Holínky Kapka", "doplnky", "boots", ["Máslová", "#F2CF6B"], 459, "#E6F0F6", "tip-na-darek", "do-deste", ["26", "28", "30"], null],
      ["hrnek-pro-mamu", "Hrnek pro mámu", "vychytavky", "mug:flower", ["Terakota", "#E58B6B"], 199, "#F7E6DB", null, "den-matek", null, null],
    ],
  },
  {
    slug: "leto-2027", season: "leto", year: 2027, label: "LETNÍ KOLEKCE 2027", headline: "Léto, které si děti zapamatují",
    subline: "Lehká trička na tábor, věci k vodě a dárky ke Dni dětí.", topBar: "☀ Nová letní kolekce je tady",
    themes: [["den-deti", "Den dětí", "#E58B6B", "balloon"], ["u-vody", "U vody", "#2F8FA0", "boat"], ["tabor-a-vylety", "Tábor a výlety", "#2E7D3A", "tent"], ["zmrzlinove-leto", "Zmrzlinové léto", "#E58FA6", "icecream"]],
    products: [
      ["tricko-slunicko", "Tričko Sluníčko", "obleceni", "tee:sun", ["Modrozelená", "#2F8FA0"], 349, "#E3F2F1", "novinka", "den-deti", ["98", "110", "122"], [2, 7]],
      ["tricko-rybka", "Tričko Rybka", "obleceni", "tee:fish", ["Máslová", "#F2CF6B"], 349, "#FFF4D6", null, "u-vody", ["104", "116", "128"], [3, 9]],
      ["lahev-na-vylety", "Láhev na výlety", "vychytavky", "bottle", ["Zelená", "#2E7D3A"], 249, "#EEF6EA", "tip-na-darek", "tabor-a-vylety", null, null],
      ["hrnek-zmrzlina", "Hrnek Sluníčko", "vychytavky", "mug:sun", ["Růžová", "#E58FA6"], 199, "#FCEBEF", null, "zmrzlinove-leto", null, null],
    ],
  },
  {
    slug: "podzim-2027", season: "podzim", year: 2027, label: "PODZIMNÍ KOLEKCE 2027", headline: "Podzim, kdy se pouští draci",
    subline: "Mikiny do školy, věci na drakiádu, dýňové tričko na Halloween a lampiony na Martina.", topBar: "🍂 Nová podzimní kolekce je tady",
    themes: [["zpatky-do-skoly", "Zpátky do školy", "#D9A62E", "backpack"], ["drakiada", "Drakiáda", "#5E9CC2", "kite"], ["halloween", "Halloween", "#E07B2E", "pumpkin"], ["svaty-martin", "Svatý Martin", "#8C5A3C", "lantern"]],
    products: [
      ["svacinovy-box", "Svačinový box", "vychytavky", "lunch", ["Hořčicová", "#D9A62E"], 229, "#FFF4D6", null, "zpatky-do-skoly", null, null],
      ["tricko-drak", "Tričko Drak", "obleceni", "tee:kite", ["Modrá", "#5E9CC2"], 349, "#E6F0F6", null, "drakiada", ["104", "116", "128"], [3, 9]],
      ["tricko-dynak", "Tričko Dýňák", "obleceni", "tee:pumpkin", ["Oranžová", "#E07B2E"], 349, "#FFF0E0", "tip-na-darek", "halloween", ["98", "110", "122"], [2, 7]],
      ["mikina-listecek", "Mikina Lísteček", "obleceni", "hoodie:leaf", ["Cihlová", "#C8553D"], 549, "#F7E6DB", "novinka", "svaty-martin", ["110", "122", "134"], [4, 10]],
    ],
  },
];

async function sampleSeasons(env: Env): Promise<D1PreparedStatement[]> {
  const db = env.DB;
  const out: D1PreparedStatement[] = [];
  const sample = await db.prepare("SELECT 1 AS x FROM products WHERE slug = 'tricko-snehulak'").first();
  const sub = (col: string, slug: string) => `(SELECT s.id FROM subcollections s JOIN collections c ON c.id = s.collection_id WHERE c.slug = '${col}' AND s.slug = '${slug}')`;
  const prod = (slug: string) => `(SELECT id FROM products WHERE slug = '${slug}')`;
  const addProducts = (col: string, list: SampleProduct[]) => list.forEach(([slug, name, cat, ill, [cname, chex], price, bg, badge, theme, sizes, ages, brand], n) => {
    out.push(db.prepare(`INSERT OR IGNORE INTO products (slug, name, description, brand_id, origin, price_czk, illustration, bg, category, age_from, age_to)
      VALUES (?, ?, 'Ukázkový produkt – uprav nebo archivuj v administraci.', ?, 'vlastni-design', ?, ?, ?, ?, ?, ?)`)
      .bind(slug, name, brand ?? 1, price, ill, bg, cat, ages?.[0] ?? null, ages?.[1] ?? null));
    out.push(db.prepare(`INSERT OR IGNORE INTO product_placements (product_id, subcollection_id, badge, sort) VALUES (${prod(slug)}, ${sub(col, theme)}, ?, ?)`).bind(badge, n + 1));
    for (const size of sizes ?? [null]) {
      out.push(db.prepare(`INSERT INTO variants (product_id, size, color_name, color_hex, stock)
        SELECT ${prod(slug)}, ?, ?, ?, 3 WHERE NOT EXISTS (SELECT 1 FROM variants WHERE product_id = ${prod(slug)} AND COALESCE(size, '') = COALESCE(?, ''))`)
        .bind(size, cname, chex, size));
    }
  });

  for (const c of SEASONS_SAMPLE) {
    const exists = await db.prepare("SELECT 1 AS x FROM collections WHERE season = ?").bind(c.season).first();
    if (exists) continue;
    out.push(db.prepare(`INSERT OR IGNORE INTO collections (slug, season, year, label, headline, subline, top_bar, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'priprava')`)
      .bind(c.slug, c.season, c.year, c.label, c.headline, c.subline, c.topBar));
    c.themes.forEach(([slug, name, color, icon], n) => out.push(db.prepare(
      `INSERT OR IGNORE INTO subcollections (collection_id, slug, name, color, icon, sort) SELECT id, ?, ?, ?, ?, ? FROM collections WHERE slug = ?`)
      .bind(slug, name, color, icon, n + 1, c.slug)));
    if (sample) addProducts(c.slug, c.products);
  }

  // zima: čtvrté téma „Zimní radovánky“ (sáňky, sníh) pro leden a únor
  if (sample) {
    out.push(db.prepare(`INSERT OR IGNORE INTO subcollections (collection_id, slug, name, color, icon, sort)
      SELECT id, 'zimni-radovanky', 'Zimní radovánky', '#5E9CC2', 'sled', 4 FROM collections WHERE slug = 'zima-2026'`));
    addProducts("zima-2026", [
      ["cepice-s-bambuli", "Čepice s bambulí", "doplnky", "beanie", ["Červená", "#C62828"], 320, "#FFF4D6", null, "zimni-radovanky", null, null],
      ["hrnek-snehulak", "Hrnek Sněhulák", "vychytavky", "mug:snowman", ["Modrá", "#5E9CC2"], 199, "#E6F0F6", "tip-na-darek", "zimni-radovanky", null, null],
    ]);
  }
  return out;
}
