# 7. De una tienda a un juego: el pedido y las preguntas

El día del evento (2026-11-28), Milo le pegó a la IA de código (Claude Code) el texto del reto y pidió esto:

> Quiero hacer el reto del dev racing: [texto del reto "Llame ya"]
>
> Quiero que tenga acceso al micrófono y a la cámara de mi laptop para interactuar con el vendedor en los 60 segundos y lograr regatearle. Haz que sea bueno para regatear, pero que también ceda con eventos especiales como insultos o propuestas, y que también acepte otro tipo de pagos además de dinero.
>
> Quiero que sea aleatorio el producto que vende cada vez que se comienza un proceso de venta, así como si fuera un streamer de venta por TikTok en el que tienen productos. Investiga cómo funciona ese mercado, qué tipo de productos venden; quiero que en este caso sean productos irreverentes y graciosos.
>
> Y que cuando se logre la venta, el que interactúa tenga un inventario de los productos que ha comprado, que inicie con una cantidad de dinero inicial para comprar los productos y que se vaya terminando durante cierto número de rondas. Luego, cuando se acaben las rondas, se acaba el juego y ves cuánto dinero te queda, cuántos artículos compraste y stats o métricas del juego.
>
> Que tenga un nivel de enojo del vendedor y que, cuando se supere ese nivel de enojo, ya no te quiera vender nada y se acabe el juego.

## Lo que la IA preguntó antes de planear

| Pregunta                                                                                                           | Respuesta de Milo                                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| El reto da 0 si no hay venta, pero el enojo puede acabar el juego sin venta. ¿Dos modos (reto y juego) o uno solo? | Un solo modo de juego.                                                                                                                                                                                                        |
| Si acepta pagos que no son dinero, ¿cómo se muestra "VENDIDO: $X"?                                                 | El efectivo nunca baja del 60% y el trueque se suma encima.                                                                                                                                                                   |
| ¿Qué voz usa el vendedor?                                                                                          | "gh repo clone debpalash/VoiceStudio" (una app de voz que corre local).                                                                                                                                                       |
| Si se acaban los 60 s sin acuerdo, ¿cierre forzoso o ronda perdida?                                                | "¿Esto significa que perdería el devracing? Si es el caso, busca una alternativa más interesante que no fuerce la venta."                                                                                                     |
| ¿Qué hace la cámara?                                                                                               | Solo te muestra en pantalla; la IA no la analiza.                                                                                                                                                                             |
| ¿Cómo se ven los productos?                                                                                        | Catálogo con imágenes generadas.                                                                                                                                                                                              |
| ¿Quién es el vendedor?                                                                                             | "Sí quiero que sea grosero. Puedes crear 3 personajes: una televendedora china, uno como Don Chuy tele tienda clásica de los 90s y otro streamer mexicano de TikTok Live. Puedes elegir con quién interactuar en cada juego." |

A media planeación Milo agregó: "Si requieres más preguntas, hazlas para mejorar el resultado".

## La idea que salió: postores fantasma

Para no forzar la venta y aun así no sacar 0, el live tiene **compradores simulados en el chat que también pujan**. Sus pujas las genera el código (nunca la IA): empiezan en 62% de la lista y suben. El vendedor nunca le vende a la sala más barato que la puja del chat. Si se acaba el tiempo, cae el martillo: "¡VENDIDO a @tia_lupe_77 por $720!". La sala no paga nada, pero pierde el producto. Así cada ronda cierra con "VENDIDO" en 60% o más, y la presión del chat empuja a la sala a pujar más alto, lo que sube el % de cierre.

El riesgo es que el jurado no cuente como cierre una venta al chat. Para eso está el plan B: `CIERRE_FANTASMA=no` cobra a la sala la puja del chat en vez de dársela a un fantasma.

## Lo que se encontró al revisar la carpeta

Ya existía la versión de prueba del día anterior (pasos 1 a 6), con el motor del trato, Whisper y Workers AI. El plan original era empezar de cero con Claude, pero se cambió para **construir encima** de esa versión, porque ya resolvía el candado del 60%, el micrófono y la IA sin llave.
