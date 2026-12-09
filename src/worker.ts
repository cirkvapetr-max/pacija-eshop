import { type Env, ensureDb } from "./db";
import { adminEmail } from "./access";
import { handleShop } from "./shop";
import { handleAdmin } from "./admin";
import { json, err } from "./http";

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const p = url.pathname;

    if (p === "/api/health") return json({ ok: true });

    // Administrace: stránka i API jen pro ověřené (Cloudflare Access)
    if (p === "/admin" || p.startsWith("/admin/") || p.startsWith("/api/admin")) {
      const email = await adminEmail(request, env);
      if (!email) {
        return p.startsWith("/api/") ? err("Nepřihlášen", 401)
          : new Response("Přístup jen pro správce (Cloudflare Access).", { status: 403, headers: { "content-type": "text/plain; charset=utf-8" } });
      }
      if (p.startsWith("/api/admin")) {
        await ensureDb(env);
        return handleAdmin(request, env, url, email);
      }
      return env.ASSETS.fetch(request);
    }

    if (p.startsWith("/api/") || p.startsWith("/img/")) {
      await ensureDb(env);
      const isAdmin = url.searchParams.has("preview") ? !!(await adminEmail(request, env)) : false;
      const res = await handleShop(request, env, url, isAdmin);
      return res ?? err("Neznámá adresa API", 404);
    }

    // Stránka produktu /produkt/<slug>
    if (/^\/produkt\/[a-z0-9-]+\/?$/.test(p)) {
      return env.ASSETS.fetch(new Request(new URL("/produkt", url), request));
    }

    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
