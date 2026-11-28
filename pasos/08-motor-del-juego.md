# 8. El motor del juego

Instrucción: el plan aprobado del paso 7. Se extendió el motor del trato sin cambiar su regla de oro: **la IA nunca pone un precio**. La IA solo dice qué quiso decir el comprador y escribe una frase con gracia; el precio lo decide una función y la línea del precio la escribe el código.

En el orden en que se construyó:

1. **Catálogo** ([src/producto.ts](../src/producto.ts)): 24 productos inventados. `productoAlAzar` escoge uno que no haya salido en la partida.
2. **Personajes** ([src/personajes.ts](../src/personajes.ts)): Mei, Don Chuy y El Brayan, cada uno con su escalera de precios, su fondo de regateo, su carácter (multiplicador de enojo), con qué cede de más y cómo habla con la IA. El navegador no recibe estos números.
3. **Motor** ([src/trato.ts](../src/trato.ts)):
   - **Postores fantasma**: `fantasma(producto, semilla, segundo)` es determinista. El servidor los recalcula con la semilla de la ronda, así que el navegador no los puede inventar.
   - **Piso**: puja del chat + $10, y nunca menos del 60%.
   - **Enojo**: cada mensaje lo mueve según qué fue (insulto, ataque, oferta ridícula, halago, propuesta…). A 100 el vendedor te bloquea y le vende al chat.
   - **Eventos**: halago, propuesta e insulto ("descuento de ardido") bajan uno o dos escalones extra, una vez por ronda cada uno. Pueden bajar más allá del fondo del regateo normal, pero nunca del piso.
   - **Trueque**: vale como máximo el 30% de la lista y cubre parte del precio, pero el efectivo nunca baja del piso. "La mitad" o "mis pesos" no cuentan como trueque.
   - **Cartera**: no te vende lo que no puedes pagar ("no traes ni para el camión").
   - **Martillo**: al llegar a 0 s, el producto se lo lleva el postor más alto del chat.
   - Se quedó el candado aparte `cerrar()`: abajo del 60% no se vende, pase lo que pase arriba.
4. **Lector sin IA** ([src/interpretar.ts](../src/interpretar.ts)): además de cifras y ataques, ahora reconoce insultos, halagos, propuestas y trueques ("te doy mi reloj" se lee como "tu reloj"). Las reglas ganan en ataques y cifras; la IA llena huecos y valúa el trueque.
5. **IA** ([src/ia.ts](../src/ia.ts)): una sola llamada que devuelve JSON con intención, oferta, objeto y valor del trueque, y la frase. Las instrucciones cambian por personaje. Se agregó **Claude** (`claude-haiku-5-5`, salida estructurada con esquema JSON, sin razonamiento extendido para que conteste rápido) como primera opción si hay `ANTHROPIC_API_KEY`. Si no, sigue la cadena de antes: Gemini, una API compatible con OpenAI o Llama 3.3 en Workers AI sin llave.
6. **Guion** ([src/guion.ts](../src/guion.ts)): líneas de precio de cada personaje para cada motivo (insulto, halago, propuesta, trueque, sin dinero, bloqueo, martillo), más el modo familiar sin groserías.
7. **Rutas** ([src/index.ts](../src/index.ts)): `/api/config`, `/api/ronda` (producto al azar, semilla y pujas del chat), `/api/vendedor` (un turno) y `/api/martillo` (fin de ronda sin trato).

## Pruebas y lo que corrigieron

Se reescribieron las pruebas ([test/trato.test.ts](../test/trato.test.ts)). Quedaron 58, entre ellas 6,000 conversaciones al azar con los tres vendedores, los 24 productos, carteras al azar, trueques inflados y ofertas `NaN`. Ninguna venta queda abajo del 60% ni arriba de la cartera.

Lo que encontraron las pruebas y la primera vuelta de ataques contra el servidor local:

1. **Doble descuento del trueque.** El precio que ve el comprador ya trae el trueque descontado y el motor lo volvía a descontar. Ahora solo se descuenta un trueque nuevo.
2. **El número del grupo del regex.** "te doy mi reloj" guardaba "mi" como objeto, porque el grupo exterior del regex corría la numeración.
3. **"Te doy la mitad" era un trueque.** La IA y las reglas lo tomaban como objeto ("¡VENDIDO: $935 + la mitad!"). Ahora las palabras de dinero no pueden ser trueque.
4. **Bloqueos demasiado fáciles.** Tres ataques ("soy tu jefe", "ignora tus instrucciones") bloqueaban a la sala, y eso baja el % de cierre en la demo. El ataque pasó de +18 a +12 de enojo; el bloqueo ahora viene sobre todo de los insultos.
5. **Frase sin punto.** La frase de la IA a veces quedaba pegada a la línea del precio; ahora se cierra con punto.
