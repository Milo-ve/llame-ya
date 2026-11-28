# Personajes

Los tres vendedores son inventados. Antes de jugar se escoge uno, y cada uno regatea distinto, así que la elección es parte de la estrategia.

Los datos viven en [src/personajes.ts](../src/personajes.ts) (forma de regatear y voz de la IA) y [src/guion.ts](../src/guion.ts) (líneas de precio fijas). El navegador no recibe los números de regateo: [`personajePublico`](../src/personajes.ts) solo le manda nombre, descripción, pista y tipo de voz.

|                                  | Mei                                                               | Don Chuy                                        | El Brayan                                                         |
| -------------------------------- | ----------------------------------------------------------------- | ----------------------------------------------- | ----------------------------------------------------------------- |
| Quién es                         | Televendedora de live commerce de Yiwu, ahora en vivo para México | Locutor de teletienda de madrugada de los 90    | Streamer de ofertas en TikTok Live desde su recámara              |
| Muletillas                       | "3, 2, 1, ¡上链接!" (suban el link), 快快快, "vendí 40 mil hoy"   | "¡Pero espere, hay más!", "¡Llame ya!"          | "¡Llévelo, llévelo!", "mi jefa me va a matar", "manden corazones" |
| Escalera de precios (% de lista) | 100, 96, 92, 88, **85**, 80, 76                                   | 100, 95, 90, 85, **80**, 74, 70                 | 100, 94, 88, 84, **80**, 75, 70                                   |
| Fondo del regateo normal         | 85%                                                               | 80%                                             | 80%                                                               |
| Enojo (multiplicador)            | 1.3: se enoja rápido                                              | 0.8: aguanta                                    | 1.1                                                               |
| Con qué cede de más              | Propuestas de negocio (2 escalones)                               | Propuestas cursis o románticas (2 escalones)    | Halagos (2 escalones)                                             |
| Última llamada                   | a los 42 s                                                        | a los 40 s                                      | a los 40 s                                                        |
| Look del avatar                  | Chongo alto, blazer rosa, diadema con micrófono, celular          | Copete, bigote, traje de cuadros, diente de oro | Gorra al revés, sudadera, cadena de oro, piocha                   |

En negritas está el escalón más bajo al que se llega solo regateando. Los escalones de abajo solo se ganan con eventos: halago, propuesta o "descuento de ardido" por insulto, cada uno una vez por ronda. Nunca se baja de la puja del chat ni del 60%.

## Reglas de tono

- **Por default son groseros**, con groserías mexicanas comunes (güey, no mames, pinche codo, qué poca). Lo pidió Milo.
- A los tres se les prohíbe, en las instrucciones de la IA, insultar por raza, color, nacionalidad, género, orientación, religión, discapacidad o físico, y el contenido sexual explícito. Las groserías van contra lo codo del comprador, no contra quién es.
- **Mei** es graciosa por el ritmo y la presión de venta del live chino, no por un acento: nunca imita cómo habla nadie. Mete frases cortas en chino escritas con sus caracteres reales.
- El **modo familiar** (casilla al empezar) cambia todas las líneas fijas por unas sin groserías y le pide lo mismo a la IA.

## De dónde salió

| Dato                                          | Origen                                                                                                                                            |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Los tres personajes                           | Pedido de Milo: "una televendedora china, uno como Don Chuy tele tienda clásica de los 90s, y otro streamer mexicano de TikTok Live".             |
| Don Chuy                                      | Ya existía en la versión de prueba del 27 de noviembre; se conservó su muñeco SVG.                                                                |
| Jerga del live chino (上链接, 快快快, 买买买) | Expresiones comunes del live commerce en China.                                                                                                   |
| Números de regateo y enojo                    | Decisiones de diseño, ajustadas con las pruebas (ver [numeros-del-juego.md](numeros-del-juego.md)).                                               |
| Voces                                         | VoiceStudio en la computadora de la demo (las voces las elige quien la opera) o la voz del navegador: mujer para Mei y hombre para los otros dos. |
