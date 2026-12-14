// Veřejné API e-shopu
import type { Env } from "./db";
import { json, err, toBytes } from "./http";

const ACTIVE_SQL = `SELECT * FROM collections
  WHERE status = 'aktivni' OR (status = 'priprava' AND publish_at IS NOT NULL AND publish_at <= datetime('now'))
  ORDER BY CASE WHEN status = 'priprava' THEN 0 ELSE 1 END, COALESCE(publish_at, '') DESC, id DESC LIMIT 1`;

export async function activeCollection(env: Env, previewId?: number) {
  const col = previewId
    ? await env.DB.prepare("SELECT * FROM collections WHERE id = ?").bind(previewId).first<any>()
    : await env.DB.prepare(ACTIVE_SQL).first<any>();
  if (!col) return null;
  const subs = (await env.DB.prepare("SELECT id, slug, name, color, icon FROM subcollections WHERE collection_id = ? ORDER BY sort, id").bind(col.id).all<any>()).results;
  const products = (await env.DB.prepare(`
    SELECT p.id, p.slug, p.name, p.price_czk, p.illustration, p.bg, p.origin, p.category, p.age_from, p.age_to, b.name AS brand,
           pp.badge, s.slug AS subcollection,
           (SELECT id FROM images i WHERE i.product_id = p.id ORDER BY sort, id LIMIT 1) AS image_id
    FROM product_placements pp
    JOIN products p ON p.id = pp.product_id AND p.archived = 0
    JOIN subcollections s ON s.id = pp.subcollection_id
    LEFT JOIN brands b ON b.id = p.brand_id
    WHERE s.collection_id = ?
    ORDER BY pp.sort, p.id`).bind(col.id).all<any>()).results;
  const colorRows = (await env.DB.prepare(`
    SELECT DISTINCT v.product_id, v.color_hex FROM variants v
    JOIN product_placements pp ON pp.product_id = v.product_id
    JOIN subcollections s ON s.id = pp.subcollection_id
    WHERE s.collection_id = ? AND v.color_hex IS NOT NULL`).bind(col.id).all<any>()).results;
  const seen = new Set<number>();
  const list = products.filter((p: any) => (seen.has(p.id) ? false : (seen.add(p.id), true))).map((p: any) => ({
    ...p,
    subcollections: products.filter((x: any) => x.id === p.id).map((x: any) => x.subcollection),
    colors: colorRows.filter((c: any) => c.product_id === p.id).map((c: any) => c.color_hex),
  }));
  const design = await seasonDesign(env, col.season);
  const clearance = (await env.DB.prepare("SELECT slug, label FROM collections WHERE status = 'doprodej' ORDER BY id DESC").all<any>()).results;
  return {
    slug: col.slug, season: col.season, year: col.year, label: col.label, headline: col.headline,
    subline: col.subline, topBar: col.top_bar, design, subcollections: subs, products: list, clearance,
  };
}

// Uložený vzhled sezóny (záložka Design); prázdný objekt = výchozí vzhled z public/design.js
async function seasonDesign(env: Env, season: string) {
  const row = await env.DB.prepare("SELECT data FROM designs WHERE season = ?").bind(season).first<any>();
  try { return row ? JSON.parse(row.data) : {}; } catch { return {}; }
}

export async function handleShop(request: Request, env: Env, url: URL, isAdmin: boolean): Promise<Response | null> {
  const p = url.pathname;

  if (p === "/api/collection/active") {
    const preview = url.searchParams.get("preview");
    const data = await activeCollection(env, preview && isAdmin ? Number(preview) : undefined);
    return data ? json(data, 200, preview ? "no-store" : "public, max-age=30") : err("Žádná aktivní kolekce", 404);
  }

  const m = p.match(/^\/api\/products\/([a-z0-9-]+)$/);
  if (m) {
    const prod = await env.DB.prepare(`SELECT p.*, b.name AS brand, b.bio AS brand_bio FROM products p LEFT JOIN brands b ON b.id = p.brand_id WHERE p.slug = ? AND p.archived = 0`).bind(m[1]).first<any>();
    if (!prod) return err("Produkt nenalezen", 404);
    const variants = (await env.DB.prepare("SELECT id, size, color_name, color_hex, stock FROM variants WHERE product_id = ? ORDER BY id").bind(prod.id).all()).results;
    const images = (await env.DB.prepare("SELECT id FROM images WHERE product_id = ? ORDER BY sort, id").bind(prod.id).all<any>()).results.map((r: any) => r.id);
    const badge = await env.DB.prepare("SELECT badge FROM product_placements WHERE product_id = ? AND badge IS NOT NULL LIMIT 1").bind(prod.id).first<any>();
    return json({ ...prod, badge: badge?.badge ?? null, variants, images }, 200, "public, max-age=30");
  }

  if (p === "/api/design/active") {
    const col = await env.DB.prepare(ACTIVE_SQL).first<any>();
    const season = col?.season ?? "zima";
    return json({ season, design: await seasonDesign(env, season) }, 200, "public, max-age=30");
  }

  const dm = p.match(/^\/img\/design\/(\d+)$/);
  if (dm) {
    const row = await env.DB.prepare("SELECT mime, data FROM design_images WHERE id = ?").bind(Number(dm[1])).first<any>();
    if (!row) return new Response("Nenalezeno", { status: 404 });
    return new Response(toBytes(row.data), { headers: { "content-type": row.mime, "cache-control": "public, max-age=86400" } });
  }

  const im = p.match(/^\/img\/(\d+)$/);
  if (im) {
    const row = await env.DB.prepare("SELECT mime, data FROM images WHERE id = ?").bind(Number(im[1])).first<any>();
    if (!row) return new Response("Nenalezeno", { status: 404 });
    return new Response(toBytes(row.data), { headers: { "content-type": row.mime, "cache-control": "public, max-age=86400" } });
  }

  return null;
}
