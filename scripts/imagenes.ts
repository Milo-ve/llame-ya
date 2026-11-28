// Generates the catalog images with Flux (Workers AI) through the local helper in scripts/imagenes/.
// Usage: npx wrangler dev -c scripts/imagenes/wrangler.jsonc --port 8799   (in another terminal)
//        npm run imagenes [-- id1 id2]   (only missing images, or the ids given)
// The prompts live in scripts/imagenes-prompts.ts and are listed in ingredientes/imagenes.md.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { CATALOGO } from "../src/producto";
import { ESTILO, PROMPTS } from "./imagenes-prompts";

const BASE = "http://localhost:8799";
const DIR = "public/img/productos";

const soloEstos = process.argv.slice(2);
mkdirSync(DIR, { recursive: true });
let hechas = 0;
for (const p of CATALOGO) {
  const destino = `${DIR}/${p.id}.jpg`;
  if (soloEstos.length ? !soloEstos.includes(p.id) : existsSync(destino))
    continue;
  const prompt = `${PROMPTS[p.id] ?? p.nombre}. ${ESTILO}`;
  const r = await fetch(BASE, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ prompt }),
  });
  if (!r.ok) {
    console.log(`✗ ${p.id}: ${r.status} ${await r.text()}`);
    continue;
  }
  writeFileSync(destino, Buffer.from(await r.arrayBuffer()));
  // 512 px is plenty for the card and keeps the store light (macOS sips).
  execFileSync("sips", ["-Z", "512", "-s", "formatOptions", "70", destino], {
    stdio: "ignore",
  });
  hechas++;
  console.log(`✓ ${p.id}`);
}
console.log(`${hechas} imágenes nuevas`);
