# 9. La tienda en vivo, la voz y las imágenes

Instrucción: el mismo plan del paso 7. La página anterior era un solo HTML con JavaScript adentro. Se reescribió en TypeScript ([cliente/](../cliente/)), se empaqueta con esbuild en `public/app.js` y wrangler lo compila antes de `dev` y de `deploy`.

1. **Pantalla de inicio**: tres tarjetas con el avatar, la descripción y una pista de qué hace ceder a cada vendedor, más casillas de modo familiar, cámara, micrófono y voz.
2. **El live** ([cliente/app.ts](../cliente/app.ts)), inspirado en TikTok Live:
   - el producto con su foto, el precio de lista tachado, el precio que pide el vendedor y "¡Solo quedan N!"
   - "● EN VIVO", espectadores, reloj, medidor de enojo con caritas y la puja más alta del chat fijada arriba
   - el chat con los comentarios del público, las pujas de los fantasmas, lo que dice el comprador y lo que contesta el vendedor
   - corazones flotantes cuando hay halagos o propuestas
   - "VENDIDO: $X" en grande con martillo, en tres versiones: es tuyo, se lo llevó el chat o te bloqueó
3. **Partida**: cartera, ronda 1 a 5, bolsa con lo comprado y pantalla final con 12 datos: dinero restante, artículos, ahorro, % promedio pagado, mejor regateo, productos perdidos, enojo máximo, % de cierre del vendedor (la métrica del reto), insultos, halagos y propuestas, trueques y mensajes. Se guarda el récord de ahorro en el navegador, sin datos personales.
4. **Avatar** ([cliente/avatar.ts](../cliente/avatar.ts)): el SVG de Don Chuy se volvió un muñeco con tres looks. Mei con chongo, blazer rosa y diadema con micrófono; El Brayan con gorra al revés y cadena. Pone cara de enojo a partir del 50% y echa vapor a partir del 75%.
5. **Voz** ([cliente/voz.ts](../cliente/voz.ts)): si VoiceStudio está abierto en la computadora, se usa su API compatible con ElevenLabs (`127.0.0.1:3900/elevenlabs/v1/text-to-speech/{voz}`), con una voz por personaje a elegir en ⚙️. Si no responde, se usa la voz del navegador (de mujer para Mei). Para que una página publicada llegue a VoiceStudio, VoiceStudio tiene que arrancar con `OMNIVOICE_ALLOWED_ORIGINS` igual a la dirección de la tienda.
6. **Micrófono** ([cliente/oido.ts](../cliente/oido.ts)): el detector de voz manos libres del paso 5, pasado a TypeScript. Sigue mandando la frase a Whisper en el servidor y no escucha mientras el vendedor habla.
7. **Cámara**: tu cara en una esquina del live, en espejo, como invitado de TikTok. No se manda a ningún lado.
8. **Imágenes**: Higgsfield no tenía créditos, así que se generaron con Flux en Workers AI desde un Worker que solo corre en local ([scripts/imagenes.ts](../scripts/imagenes.ts)). Ver [ingredientes/imagenes.md](../ingredientes/imagenes.md).
