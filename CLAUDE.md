# Pacija – e-shop (instrukce pro Clauda)

Zadání: `Documents/AI/E-shop/prompt.md`. Pravidla: `Documents/AI/E-shop/instrukce.md`. Stav: `Documents/AI/E-shop/STAV.md`.

## Architektura
- Jeden Cloudflare Worker `pacija` (účet e-shopu, ne PPClan): statické soubory z `public/` + API v `src/worker.ts` (`/api/*`, `run_worker_first`).
- Data v Cloudflare D1 `pacija-db` (binding `DB`). Schéma = pole `MIGRATIONS` v `src/db.ts`, spouští se samo při prvním požadavku (Petr nic nespouští); nová změna = nová položka na konci pole. Při prázdné DB se založí ukázková zimní kolekce.
- Fotky produktů v D1 (tabulka `images`, BLOB), administrace je zmenší na max. 1200 px WebP. Servíruje `/img/<id>`.
- Administrace `/admin/` + API `/api/admin/*`: ověření JWT z Cloudflare Access (`src/access.ts`, tým `ACCESS_TEAM`, volitelně `ACCESS_AUD`). Lokálně `.dev.vars` s `DEV_ADMIN=1`.
- Stránka produktu `/produkt/<slug>` (`public/produkt.html`, `produkt.js`). Náhled kolekce `/?preview=<id>` (jen pro přihlášené).
- Sezóny: obrázek nahoře podle `season` aktivní kolekce (`public/scenes.js`); přepnutí = tlačítka sezón v administraci (Kolekce). Datové kroky migrací v `DATA_STEPS` (`src/db.ts`).
- Design: záložka Design v administraci = vzhled per sezóna (tabulka `designs`, JSON). Výchozí hodnoty, volby a hotové styly v `public/design.js` (sdílí e-shop i administrace), CSS proměnné a třídy `d-*` v `styles.css`. Úvodní fotky `design_images`, `/img/design/<id>`.
- Navigace: témata (podkolekce) = hlavní menu, pod nimi druh zboží (`category`), věk (`age_from`/`age_to`) jen u oblečení. Adresy `#tema-<slug>/<druh>/<věk>`, `#vse/<druh>` (`public/app.js`).
- Frontend bez frameworku: `public/index.html`, `styles.css`, `app.js`. Vzhled podle schváleného návrhu D2 (`E-shop/navrhy-vzhledu/D2-navrh-zeleny.png`).

## Příkazy
- `npm install`, `npm run dev` (lokálně na :8787), `npm run check` (TypeScript), `npm run deploy`.
- Nasazení: Cloudflare Workers Builds z GitHubu (push do `main` = nasazení). Petr nemá Node.js, nic lokálně nespouští.

## Konvence
- Texty pro zákazníky česky, kód a komentáře k API anglicky/česky stručně.
- Žádné tajné klíče v repozitáři (`.dev.vars` je v `.gitignore`).
- Rozhodnutí zapisuj do `DECISIONS.md`.
