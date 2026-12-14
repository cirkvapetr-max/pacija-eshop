// API administrace (/api/admin/*) – dostupné jen po ověření přes Cloudflare Access
import type { Env } from "./db";
import { json, err } from "./http";

const TABLES: Record<string, string[]> = {
  collections: ["slug", "season", "year", "label", "headline", "subline", "top_bar", "publish_at", "status"],
  subcollections: ["collection_id", "slug", "name", "color", "icon", "sort"],
  brands: ["name", "bio"],
  products: ["slug", "name", "description", "brand_id", "origin", "material", "care", "gpsr_manufacturer", "gpsr_warnings", "price_czk", "vat_rate", "archived", "illustration", "bg", "category", "age_from", "age_to"],
};

const MAX_IMAGE = 1_500_000; // bajtů; administrace fotky předem zmenší
const SEASONS = ["zima", "jaro", "leto", "podzim"];

function pick(table: string, body: any) {
  const cols = TABLES[table].filter((c) => c in body);
  return { cols, values: cols.map((c) => (body[c] === "" ? null : body[c])) };
}

export async function handleAdmin(request: Request, env: Env, url: URL, email: string): Promise<Response> {
  const db = env.DB;
  const parts = url.pathname.replace(/^\/api\/admin\/?/, "").split("/").filter(Boolean);
  const method = request.method;

  try {
    if (parts[0] === "me") return json({ email });

    if (parts[0] === "overview" && method === "GET") {
      const [collections, subcollections, brands, products, placements, variants, images, designs, designImages] = await Promise.all([
        db.prepare("SELECT * FROM collections ORDER BY year DESC, id DESC").all(),
        db.prepare("SELECT * FROM subcollections ORDER BY collection_id, sort, id").all(),
        db.prepare("SELECT * FROM brands ORDER BY name").all(),
        db.prepare("SELECT * FROM products ORDER BY archived, name").all(),
        db.prepare("SELECT * FROM product_placements").all(),
        db.prepare("SELECT * FROM variants ORDER BY product_id, id").all(),
        db.prepare("SELECT id, product_id, sort FROM images ORDER BY product_id, sort, id").all(),
        db.prepare("SELECT season, data FROM designs").all<any>(),
        db.prepare("SELECT id, created_at FROM design_images ORDER BY id DESC").all(),
      ]);
      return json({
        collections: collections.results, subcollections: subcollections.results, brands: brands.results,
        products: products.results, placements: placements.results, variants: variants.results, images: images.results,
        designImages: designImages.results,
        designs: Object.fromEntries(designs.results.map((d: any) => { try { return [d.season, JSON.parse(d.data)]; } catch { return [d.season, {}]; } })),
      });
    }

    // Design: vzhled sezóny (barvy, písma, úvodní fotka…). Hodnoty kontroluje public/design.js při zobrazení.
    if (parts[0] === "design" && SEASONS.includes(parts[1]) && method === "PUT") {
      const text = await request.text();
      if (text.length > 20_000) return err("Příliš velká data");
      const body = JSON.parse(text);
      if (!body || typeof body !== "object" || Array.isArray(body)) return err("Chybí data");
      await db.prepare("INSERT INTO designs (season, data, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(season) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at")
        .bind(parts[1], JSON.stringify(body)).run();
      return json({ ok: true });
    }
    // Knihovna úvodních obrázků: smazat jde jen obrázek, který žádná sezóna nepoužívá
    if (parts[0] === "design-images" && parts[1] && method === "DELETE") {
      const id = Number(parts[1]);
      const rows = (await db.prepare("SELECT season, data FROM designs").all<any>()).results;
      const usedIn = rows.filter((d: any) => {
        try { const x = JSON.parse(d.data); return x.hero_image === id || (Array.isArray(x.hero_images) && x.hero_images.includes(id)); } catch { return false; }
      }).map((d: any) => d.season);
      if (usedIn.length) return err(`Obrázek je použitý v designu: ${usedIn.join(", ")}. Nejdřív ho tam odeber a ulož.`);
      await db.prepare("DELETE FROM design_images WHERE id = ?").bind(id).run();
      return json({ ok: true });
    }
    if (parts[0] === "design-images" && method === "POST") {
      const mime = request.headers.get("content-type") || "";
      if (!/^image\/(webp|jpeg|png)$/.test(mime)) return err("Podporované formáty: WebP, JPEG, PNG");
      const buf = await request.arrayBuffer();
      if (buf.byteLength > MAX_IMAGE) return err("Fotka je moc velká");
      const r = await db.prepare("INSERT INTO design_images (mime, data) VALUES (?, ?)").bind(mime, buf).run();
      return json({ id: r.meta.last_row_id });
    }

    const table = parts[0];
    if (table in TABLES && parts.length <= 2) {
      const id = parts[1] ? Number(parts[1]) : null;
      if (method === "POST" && !id) {
        const { cols, values } = pick(table, await request.json());
        if (!cols.length) return err("Chybí data");
        const r = await db.prepare(`INSERT INTO ${table} (${cols.join(",")}) VALUES (${cols.map(() => "?").join(",")})`).bind(...values).run();
        return json({ id: r.meta.last_row_id });
      }
      if (method === "PUT" && id) {
        const { cols, values } = pick(table, await request.json());
        if (!cols.length) return err("Chybí data");
        await db.prepare(`UPDATE ${table} SET ${cols.map((c) => `${c} = ?`).join(",")} WHERE id = ?`).bind(...values, id).run();
        return json({ ok: true });
      }
      if (method === "DELETE" && id) {
        if (table === "products") {
          // Produkty se nemažou, jen archivují (vrátí se v další sezóně)
          await db.prepare("UPDATE products SET archived = 1 WHERE id = ?").bind(id).run();
        } else {
          await db.prepare(`DELETE FROM ${table} WHERE id = ?`).bind(id).run();
        }
        return json({ ok: true });
      }
    }

    // Kolekce: aktivovat (ostatní aktivní přepne na doprodej)
    if (parts[0] === "collections" && parts[2] === "activate" && method === "POST") {
      const id = Number(parts[1]);
      await db.batch([
        db.prepare("UPDATE collections SET status = 'doprodej' WHERE status = 'aktivni' AND id != ?").bind(id),
        db.prepare("UPDATE collections SET status = 'aktivni' WHERE id = ?").bind(id),
      ]);
      return json({ ok: true });
    }

    // Produkt: nahradit varianty / zařazení
    if (parts[0] === "products" && parts[2] === "variants" && method === "PUT") {
      const pid = Number(parts[1]);
      const rows = (await request.json()) as any[];
      await db.batch([
        db.prepare("DELETE FROM variants WHERE product_id = ?").bind(pid),
        ...rows.map((v) => db.prepare("INSERT INTO variants (product_id, size, color_name, color_hex, sku, stock) VALUES (?,?,?,?,?,?)")
          .bind(pid, v.size || null, v.color_name || null, v.color_hex || null, v.sku || null, Number(v.stock) || 0)),
      ]);
      return json({ ok: true });
    }
    if (parts[0] === "products" && parts[2] === "placements" && method === "PUT") {
      const pid = Number(parts[1]);
      const rows = (await request.json()) as any[];
      await db.batch([
        db.prepare("DELETE FROM product_placements WHERE product_id = ?").bind(pid),
        ...rows.map((r) => db.prepare("INSERT INTO product_placements (product_id, subcollection_id, badge, sort) VALUES (?,?,?,?)")
          .bind(pid, Number(r.subcollection_id), r.badge || null, Number(r.sort) || 0)),
      ]);
      return json({ ok: true });
    }
    if (parts[0] === "products" && parts[2] === "images" && method === "POST") {
      const pid = Number(parts[1]);
      const mime = request.headers.get("content-type") || "";
      if (!/^image\/(webp|jpeg|png)$/.test(mime)) return err("Podporované formáty: WebP, JPEG, PNG");
      const buf = await request.arrayBuffer();
      if (buf.byteLength > MAX_IMAGE) return err("Fotka je moc velká");
      const r = await db.prepare("INSERT INTO images (product_id, mime, data, sort) VALUES (?,?,?, (SELECT COALESCE(MAX(sort),0)+1 FROM images WHERE product_id = ?))")
        .bind(pid, mime, buf, pid).run();
      return json({ id: r.meta.last_row_id });
    }
    if (parts[0] === "images" && parts[1] && method === "DELETE") {
      await db.prepare("DELETE FROM images WHERE id = ?").bind(Number(parts[1])).run();
      return json({ ok: true });
    }

    return err("Neznámá akce", 404);
  } catch (e: any) {
    const msg = String(e?.message || e);
    if (msg.includes("UNIQUE")) return err("Tento identifikátor (slug/název) už existuje");
    return err("Chyba: " + msg, 500);
  }
}
