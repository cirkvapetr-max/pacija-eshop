-- Návrh databáze D1 pro fázi 2 (zatím se nepoužívá; fáze 1 má katalog v src/catalog.ts)

CREATE TABLE collections (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,              -- např. zima-2026
  season TEXT NOT NULL CHECK (season IN ('zima','jaro','leto','podzim')),
  year INTEGER NOT NULL,
  label TEXT NOT NULL,
  headline TEXT NOT NULL,
  subline TEXT,
  top_bar TEXT,
  publish_at TEXT,                        -- plánované zveřejnění (ISO datum)
  status TEXT NOT NULL DEFAULT 'priprava' CHECK (status IN ('priprava','aktivni','doprodej','archiv'))
);

CREATE TABLE subcollections (
  id INTEGER PRIMARY KEY,
  collection_id INTEGER NOT NULL REFERENCES collections(id),
  slug TEXT NOT NULL,
  name TEXT NOT NULL,
  color TEXT NOT NULL,
  icon TEXT NOT NULL,
  sort INTEGER NOT NULL DEFAULT 0,
  UNIQUE (collection_id, slug)
);

CREATE TABLE brands (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,              -- Pacija, nebo jméno tvůrkyně
  bio TEXT
);

CREATE TABLE products (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT,
  brand_id INTEGER NOT NULL REFERENCES brands(id),
  origin TEXT NOT NULL CHECK (origin IN ('vlastni-design','vlastni-vyroba','vlastni-znacka','tvurkyne')),
  material TEXT,
  care TEXT,
  gpsr_manufacturer TEXT,                 -- výrobce / odpovědná osoba v EU
  gpsr_warnings TEXT,
  price_czk INTEGER NOT NULL,             -- v haléřích? zatím celé Kč
  vat_rate INTEGER,                       -- připraveno pro plátcovství DPH, zatím NULL
  archived INTEGER NOT NULL DEFAULT 0     -- produkty se nemažou, jen archivují
);

CREATE TABLE product_placements (         -- zařazení produktu do kolekce/podkolekce (opakovaně v dalších letech)
  product_id INTEGER NOT NULL REFERENCES products(id),
  subcollection_id INTEGER NOT NULL REFERENCES subcollections(id),
  badge TEXT CHECK (badge IN ('novinka','rucni-vyroba','tip-na-darek','doprodej')),
  sort INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (product_id, subcollection_id)
);

CREATE TABLE variants (
  id INTEGER PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES products(id),
  size TEXT,                              -- dětské velikosti (98, 110 …); později i dospělé
  color TEXT,
  sku TEXT UNIQUE,
  stock INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE price_history (              -- nejnižší cena za 30 dní u slev
  product_id INTEGER NOT NULL REFERENCES products(id),
  price_czk INTEGER NOT NULL,
  valid_from TEXT NOT NULL
);
