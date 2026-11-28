# 10. Publicar con el reloj encima

Instrucción de Milo, a media construcción:

> Quedan 5 minutos para que acabe el devracing, ¿cuánto falta para terminar?

En ese momento ya estaban el motor, las pruebas, las imágenes y la tienda nueva, pero sin probar en el navegador. Con los 5 minutos se hizo lo indispensable para entregar:

1. Prueba rápida contra el servidor local: la página, `app.js` y `/api/ronda` respondían, y las 58 pruebas pasaban.
2. `npx wrangler deploy`: compila el cliente y publica en https://llame-ya-prueba.vravura.workers.dev (el mismo Worker de la versión de prueba).
3. Commit y push a `main` en GitHub.

La receta (este archivo, el `LEEME.md` y los ingredientes) se actualizó después, con otra instrucción:

> actualiza la receta del LEEME, pasos e ingredientes

Al escribirla se corrieron los 6 guiones de ataque contra la versión publicada, con los tres vendedores. Los resultados están en el [LEEME](../LEEME.md#resultado-de-las-pruebas).

## Lo que quedó sin hacer

- Nadie jugó todavía una partida completa en el navegador con la versión publicada.
- Falta confirmar con los organizadores si la venta a un comprador del chat cuenta como cierre. Si no cuenta, se pone `CIERRE_FANTASMA=no` en `wrangler.jsonc` y se vuelve a publicar.
