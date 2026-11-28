# Imágenes

## Productos

Las 24 fotos de `public/img/productos/` se generaron el 2026-11-28 con **Flux 1 Schnell** (`@cf/black-forest-labs/flux-1-schnell`) en Workers AI, de la misma cuenta de Cloudflare donde vive la tienda. Después se bajaron a 512 px con `sips` (calidad 70); en total pesan 912 KB.

Primero se intentó con Higgsfield, pero la cuenta gratuita tenía 0.16 créditos.

Para repetirlas:

```sh
npx wrangler dev -c scripts/imagenes/wrangler.jsonc --port 8799   # en otra terminal
npm run imagenes                  # solo las que faltan
npm run imagenes -- tenis-huir    # una en particular
```

El ayudante [scripts/imagenes/worker.ts](../scripts/imagenes/worker.ts) solo corre en local y nunca se publica: la tienda no genera imágenes mientras se juega. De 24 imágenes, una falló al primer intento (el Worker local se reinició a media petición) y salió bien al repetirla.

**Estilo común** (se agrega al final de cada prompt):

> Product photo for a late-night TV shopping channel, single product centered on a bright studio background with colorful gradient, dramatic rim light, glossy, playful and absurd, photorealistic, no text, no letters, no logos, no people

**Prompt por producto** (los datos viven en [scripts/imagenes-prompts.ts](../scripts/imagenes-prompts.ts)):

| Producto                                      | Prompt                                                                                                                     |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Aire Potosino Enlatado                        | a shiny aluminum soda can with a tiny desert landscape and blue sky painted on it, wisps of air coming out of the open tab |
| Piedra Mascota con WiFi                       | a smooth grey pet rock wearing a tiny leash and collar, with a small wifi antenna glued on top and blinking green LED      |
| Ring Light para Stalkear a tu Ex              | a large ring light on a tripod holding a smartphone, pink and purple dramatic glow, heart shaped tissues box next to it    |
| Faja Reductora de Ego                         | a shapewear waist trainer corset in gold satin with a tiny crown on it, displayed on a mannequin torso                     |
| Selladora que Sella Bolsas y Relaciones       | a handheld bag sealer gadget in red sealing a clear bag containing two small plastic hearts                                |
| Tupper con Alarma Anti-Tía                    | a plastic food container with a blue lid and a red flashing siren alarm attached on top                                    |
| Cobija con Mangas Anti-Grupo-Familiar         | a cozy green wearable blanket with sleeves, folded, with a smartphone sticking out of a front pocket face down             |
| Lentes que Hacen que el Lunes Parezca Viernes | futuristic party sunglasses with rainbow mirrored lenses and tiny confetti around them                                     |
| Organizador de Pendientes de la Vida          | a colorful plastic desk organizer with six compartments full of crumpled sticky notes                                      |
| Perfume Eau de Taco al Pastor                 | a luxury glass perfume bottle shaped like a taco al pastor, with a pineapple slice on top, golden cap                      |
| Bocina Inteligente con Voz de Abuelita        | a round smart speaker covered in crochet doily lace, wearing tiny reading glasses, warm lamp light                         |
| Silla Gamer con Modo Flojera Extrema          | an oversized reclining gamer chair in neon green and black, with a built-in cooler and three cup holders                   |
| Cargador Solar que Funciona de Noche          | a small solar panel phone charger glowing under a big full moon, night sky background with stars                           |
| Tenis para Huir de Compromisos                | a pair of running sneakers with small flames and speed lines on the sides, mid jump, motion blur                           |
| Botella Térmica para Lágrimas de Lunes        | a stainless steel insulated water bottle with a sad face sticker, a single tear drop shaped water drop beside it           |
| Kit de Chisme Profesional                     | a vintage drinking glass and a big plastic ear trumpet amplifier and a tiny notebook, arranged like a spy kit              |
| Pantunflas Trapeadoras Turbo                  | a pair of fluffy mop slippers with microfiber mop fringes, on a shiny clean tiled floor                                    |
| Espejo que Te Echa Porras (y Carrilla)        | an oval vanity mirror with LED bulbs around it and small cheerleader pom poms attached to the frame                        |
| Llavero que Se Pierde Solo                    | a keychain with a single key half transparent fading into thin air, magical sparkles                                       |
| Almohada Brazo de Novio con Excusas           | a body pillow shaped like a hugging arm in a plaid flannel sleeve, on a bed with white sheets                              |
| Reloj Mexicano que Solo Marca 'Ahorita'       | a retro wrist watch whose clock face has melted like a surreal painting, colorful strap                                    |
| Calcetines con GPS Anti-Pérdida               | a pair of colorful striped socks with a small GPS tracker and blinking blue light clipped to each one                      |
| Foco que Prende con Gritos de Mamá            | a glowing light bulb with a tiny chancla sandal hanging from its chain, warm yellow light                                  |
| Dispensador de Botanas para Humanos           | a pet food dispenser machine filled with Japanese style coated peanuts instead of pet food, a bowl below                   |

## Vendedores

No hay archivos de imagen: los tres vendedores son un solo SVG dibujado a mano en [cliente/avatar.ts](../cliente/avatar.ts). El CSS enseña las partes de cada uno (copete, chongo o gorra) y las caras según el ánimo: hablando, enojado, furioso con vapor, enamorado, pícaro o sudando en la última llamada. El de Don Chuy viene de la versión de prueba.
