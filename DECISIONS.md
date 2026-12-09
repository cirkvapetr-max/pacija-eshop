# Rozhodnutí

- 2026-12-09 – Frontend fáze 1 bez frameworku (čisté HTML/CSS/JS): žádný build krok, Workers Builds jen spustí `wrangler deploy`.
- 2026-12-09 – Fáze 1 bez D1: katalog v kódu, aby šlo nasadit bez ručního zakládání databáze. D1 ve fázi 2.
- 2026-12-09 – Stránka má `noindex`, dokud e-shop není hotový.
- 2026-12-09 – Fáze 2: migrace D1 spouští sám Worker (tabulka `_migrations`), aby Petr nemusel měnit deploy příkaz ani nic spouštět.
- 2026-12-09 – Fotky v D1 místo R2: R2 vyžaduje platební kartu na účtu; na ~20 produktů s fotkami zmenšenými na WebP (~100–300 kB) D1 stačí. Případný přechod na R2 později.
- 2026-12-09 – Administrace ověřuje JWT z Cloudflare Access (podpis, platnost, issuer týmu). Až bude e-shop veřejný, zámek Access zůstane jen na `/admin*`; doporučeno doplnit `ACCESS_AUD`.
- 2026-12-09 – Produkty se nemažou, jen archivují (DELETE = archived=1).
- 2026-12-09 – Aktivní kolekce: status `aktivni`, nebo `priprava` s `publish_at` v minulosti (přednost má naplánovaná). Aktivace jiné kolekce přepne dosavadní na `doprodej`. `publish_at` se ukládá v UTC.
- 2026-12-09 – Navigace podle Petra: hlavní menu = témata sezóny (podkolekce, např. Mikuláš a čert, Advent, Vánoce). Pod tématem podsložky podle druhu zboží (`products.category`: obleceni / doplnky / vychytavky). Výběr věku jen u oblečení (`age_from`, `age_to` v letech). Adresy `#tema-<slug>/<druh>/<od-do>` a `#vse/<druh>`.
- 2026-12-09 – „Vychytávky“ a „Ruční výroba“ už nejsou témata: vychytávky jsou druh zboží, ruční výroba štítek/značka. Migrace 2 převedla ukázková data (jen podle původních slugů) a přidala téma Advent; úpravy dat běží ve stejné dávce jako změna schématu.
- 2026-12-09 – Přepínání sezóny: obrázek nahoře (`public/scenes.js`) a barva oblohy se řídí `season` aktivní kolekce. V administraci (Kolekce) jsou 4 tlačítka Zima/Jaro/Léto/Podzim = aktivace nejnovější kolekce dané sezóny (stávající endpoint `activate`). Migrace 3 založila kolekce jaro/léto/podzim 2027 v přípravě s tématy podle schváleného návrhu (`E-shop/navrhy-vzhledu/sezony`) a ukázkovými produkty; zimě přidala téma Zimní radovánky.
- 2026-12-09 – Ilustrace produktu bez fotky: `druh` nebo `druh:motiv` (např. `tee:bunny`), vykresluje `illustration()` v `shared.js`.
