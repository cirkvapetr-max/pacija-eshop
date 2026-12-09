import { activeCollection } from "./catalog";

export interface Env {
  ASSETS: Fetcher;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=60" },
  });

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/health") return json({ ok: true });

    if (url.pathname === "/api/collection/active") return json(activeCollection);

    const productMatch = url.pathname.match(/^\/api\/products\/([a-z0-9-]+)$/);
    if (productMatch) {
      const product = activeCollection.products.find((p) => p.slug === productMatch[1]);
      return product ? json(product) : json({ error: "Produkt nenalezen" }, 404);
    }

    if (url.pathname.startsWith("/api/")) return json({ error: "Neznámá adresa API" }, 404);

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
