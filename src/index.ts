// Cloudflare Worker: static store from public/ plus the seller API.

import type { Env } from "./ia";
import { hayIA, proveedor } from "./ia";
import { IDS_PERSONAJE, PERSONAJES, personajePublico } from "./personajes";
import { CATALOGO } from "./producto";
import {
  atender,
  cerrarRonda,
  JUEGO,
  limpiarPedido,
  nuevaRonda,
} from "./vendedor";
import { MAX_BYTES, transcribir } from "./oir";

interface WorkerEnv extends Env {
  ASSETS: { fetch(req: Request): Promise<Response> };
  /** "no" turns off selling to the phantom chat when the clock runs out (plan B for the judges). */
  CIERRE_FANTASMA?: string;
}

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });

const cuerpo = (req: Request) => req.json().catch(() => null);

export default {
  async fetch(req: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(req.url);
    const ruta = url.pathname;
    if (
      ruta.startsWith("/api/") &&
      ruta !== "/api/config" &&
      req.method !== "POST"
    )
      return json({ error: "usa POST" }, 405);

    if (ruta === "/api/config") {
      return json({
        juego: JUEGO,
        ia: hayIA(env),
        proveedor: proveedor(env),
        cierreFantasma: env.CIERRE_FANTASMA !== "no",
        personajes: IDS_PERSONAJE.map((id) => personajePublico(PERSONAJES[id])),
        productos: CATALOGO.length,
      });
    }
    if (ruta === "/api/ronda") return json(nuevaRonda(await cuerpo(req)));
    if (ruta === "/api/vendedor") {
      const pedido = limpiarPedido(await cuerpo(req));
      if (!pedido) return json({ error: "falta texto" }, 400);
      return json(await atender(env, pedido));
    }
    if (ruta === "/api/martillo")
      return json(cerrarRonda(await cuerpo(req), env.CIERRE_FANTASMA !== "no"));
    if (ruta === "/api/oir") {
      const largo = Number(req.headers.get("content-length") ?? 0);
      if (largo > MAX_BYTES) return json({ error: "muy-largo" }, 413);
      const r = await transcribir(env.AI, await req.arrayBuffer());
      return r.ok
        ? json({ texto: r.texto })
        : json({ error: r.error }, r.status);
    }
    return env.ASSETS.fetch(req);
  },
};
