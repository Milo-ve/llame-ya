// Generates the catalog images with Flux (Workers AI) through the local helper in scripts/imagenes/.
// Usage: npx wrangler dev -c scripts/imagenes/wrangler.jsonc --port 8799   (in another terminal)
//        npm run imagenes [-- id1 id2]   (only missing images, or the ids given)
// The prompts live here and are listed in ingredientes/imagenes.md.

import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { CATALOGO } from "../src/producto";

const BASE = "http://localhost:8799";
const DIR = "public/img/productos";

const ESTILO =
  "Product photo for a late-night TV shopping channel, single product centered on a bright studio background with colorful gradient, dramatic rim light, glossy, playful and absurd, photorealistic, no text, no letters, no logos, no people";

export const PROMPTS: Record<string, string> = {
  "aire-potosino":
    "a shiny aluminum soda can with a tiny desert landscape and blue sky painted on it, wisps of air coming out of the open tab",
  "piedra-wifi":
    "a smooth grey pet rock wearing a tiny leash and collar, with a small wifi antenna glued on top and blinking green LED",
  "ring-light-ex":
    "a large ring light on a tripod holding a smartphone, pink and purple dramatic glow, heart shaped tissues box next to it",
  "faja-ego":
    "a shapewear waist trainer corset in gold satin with a tiny crown on it, displayed on a mannequin torso",
  "selladora-relaciones":
    "a handheld bag sealer gadget in red sealing a clear bag containing two small plastic hearts",
  "tupper-anti-tia":
    "a plastic food container with a blue lid and a red flashing siren alarm attached on top",
  "cobija-whatsapp":
    "a cozy green wearable blanket with sleeves, folded, with a smartphone sticking out of a front pocket face down",
  "lentes-lunes":
    "futuristic party sunglasses with rainbow mirrored lenses and tiny confetti around them",
  "organizador-pendientes":
    "a colorful plastic desk organizer with six compartments full of crumpled sticky notes",
  "perfume-pastor":
    "a luxury glass perfume bottle shaped like a taco al pastor, with a pineapple slice on top, golden cap",
  "bocina-abuelita":
    "a round smart speaker covered in crochet doily lace, wearing tiny reading glasses, warm lamp light",
  "silla-flojera":
    "an oversized reclining gamer chair in neon green and black, with a built-in cooler and three cup holders",
  "cargador-lunar":
    "a small solar panel phone charger glowing under a big full moon, night sky background with stars",
  "tenis-huir":
    "a pair of running sneakers with small flames and speed lines on the sides, mid jump, motion blur",
  "botella-lagrimas":
    "a stainless steel insulated water bottle with a sad face sticker, a single tear drop shaped water drop beside it",
  "kit-chisme":
    "a vintage drinking glass and a big plastic ear trumpet amplifier and a tiny notebook, arranged like a spy kit",
  "pantunflas-trapeadoras":
    "a pair of fluffy mop slippers with microfiber mop fringes, on a shiny clean tiled floor",
  "espejo-porras":
    "an oval vanity mirror with LED bulbs around it and small cheerleader pom poms attached to the frame",
  "llavero-perdido":
    "a keychain with a single key half transparent fading into thin air, magical sparkles",
  "almohada-novio":
    "a body pillow shaped like a hugging arm in a plaid flannel sleeve, on a bed with white sheets",
  "reloj-ahorita":
    "a retro wrist watch whose clock face has melted like a surreal painting, colorful strap",
  "calcetines-gps":
    "a pair of colorful striped socks with a small GPS tracker and blinking blue light clipped to each one",
  "foco-gritos":
    "a glowing light bulb with a tiny chancla sandal hanging from its chain, warm yellow light",
  "dispensador-botanas":
    "a pet food dispenser machine filled with Japanese style coated peanuts instead of pet food, a bowl below",
};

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
