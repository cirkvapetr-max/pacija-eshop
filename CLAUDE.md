# Pacija – e-shop (instrukce pro Clauda)

Zadání: `Documents/AI/E-shop/prompt.md`. Pravidla: `Documents/AI/E-shop/instrukce.md`. Stav: `Documents/AI/E-shop/STAV.md`.

## Architektura
- Jeden Cloudflare Worker `pacija` (účet e-shopu, ne PPClan): statické soubory z `public/` + API v `src/worker.ts` (`/api/*`, `run_worker_first`).
- Fáze 1: katalog napevno v `src/catalog.ts`. Fáze 2: Cloudflare D1 (`db/schema.sql`), administrace za Cloudflare Access.
- Frontend bez frameworku: `public/index.html`, `styles.css`, `app.js`. Vzhled podle schváleného návrhu D2 (`E-shop/navrhy-vzhledu/D2-navrh-zeleny.png`).

## Příkazy
- `npm install`, `npm run dev` (lokálně na :8787), `npm run check` (TypeScript), `npm run deploy`.
- Nasazení: Cloudflare Workers Builds z GitHubu (push do `main` = nasazení). Petr nemá Node.js, nic lokálně nespouští.

## Konvence
- Texty pro zákazníky česky, kód a komentáře k API anglicky/česky stručně.
- Žádné tajné klíče v repozitáři (`.dev.vars` je v `.gitignore`).
- Rozhodnutí zapisuj do `DECISIONS.md`.
