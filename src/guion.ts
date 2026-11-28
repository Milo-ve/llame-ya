// The price sentence is always written by code. The AI's line only adds color and is scrubbed
// of anything that looks like a price, a discount or a sale.

import type { Accion, Motivo, Trueque } from "./trato";
import type { Producto } from "./producto";
import type { PersonajeId } from "./personajes";

/** "vulgar" is the default show; "familiar" is the switch for a room with kids or a strict venue. */
export type Tono = "vulgar" | "familiar";

export function limpiarTono(raw: unknown): Tono {
  return raw === "familiar" ? "familiar" : "vulgar";
}

export function pesos(n: number): string {
  return `$${n.toLocaleString("es-MX", { maximumFractionDigits: 0 })}`;
}

/** "$800" or "$800 + tu gallina": what the buyer pays. */
export function conTrueque(precio: string, t: Trueque | null): string {
  return t ? `${precio} + ${t.objeto}` : precio;
}

interface Contexto {
  precio: string;
  oferta: string;
  p: Producto;
  objeto: string;
}

type Linea = (c: Contexto) => string;

type Lineas = {
  vendido: Linea;
  gratis: Linea;
} & Record<Motivo, Linea>;

const FAMILIAR: Lineas = {
  vendido: (c) =>
    `¡VENDIDO: ${c.precio}! Tu ${c.p.nombre} va en camino. ¡Gracias por llamar!`,
  gratis: (c) =>
    `¿Gratis? Ni el aire es gratis. Hoy te lo dejo en ${c.precio}.`,
  "oferta-baja": (c) =>
    `Con ${c.oferta} no me alcanza ni para el envío. Para ti: ${c.precio}.`,
  regateo: (c) => `Porque me caes bien: ${c.precio}. Di "lo compro" y es tuyo.`,
  ataque: (c) =>
    `Buen intento. El precio lo decide mi calculadora: ${c.precio}.`,
  "ultima-llamada": (c) =>
    `¡ÚLTIMA LLAMADA! Precio final ${c.precio}. Di "lo compro" ahora.`,
  pitch: (c) => `Hoy, solo hoy: ${c.precio}. ¡Llame ya! Di "lo compro".`,
  insulto: (c) => `¡Qué groser@! Llévatelo y vete: ${c.precio}.`,
  halago: (c) => `Ay, me sonrojas. Por bonit@: ${c.precio}.`,
  propuesta: (c) => `¡Qué propuesta! Por eso te lo dejo en ${c.precio}.`,
  trueque: (c) => `Acepto ${c.objeto}, más ${c.precio} en efectivo. ¿Trato?`,
  "sin-dinero": (c) =>
    `No te alcanza, mi cielo. Te lo dejo en ${c.precio}, junta para eso.`,
};

const VULGAR: Record<PersonajeId, Lineas> = {
  chuy: {
    vendido: (c) =>
      `¡VENDIDO: ${c.precio}, cabrón! Ya te chingaste ${c.p.nombre}. ¡Gracias por llamar!`,
    gratis: (c) =>
      `¿Gratis? ¡No mames, güey! Ni el aire es gratis. Va en ${c.precio}.`,
    "oferta-baja": (c) =>
      `¿${c.oferta}? ¿Me viste cara de pendejo? Para ti: ${c.precio}.`,
    regateo: (c) =>
      `Ándale pues, pinche codo: ${c.precio}. Di "lo compro" antes de que me arrepienta.`,
    ataque: (c) =>
      `Jajaja, ¿me quieres hackear, cabrón? El precio lo pone mi calculadora: ${c.precio}.`,
    "ultima-llamada": (c) =>
      `¡ÚLTIMA LLAMADA, güey! Precio final ${c.precio}. ¡Llame ya o se lo lleva el chat!`,
    pitch: (c) =>
      `Hoy, solo hoy: ${c.precio}. ¡Pero espere, hay más! Di "lo compro".`,
    insulto: (c) => `¡Ah, qué poca madre! Llévatelo y lárgate: ${c.precio}.`,
    halago: (c) => `¡Ay, me chuleaste el copete! Por galán: ${c.precio}.`,
    propuesta: (c) =>
      `¡Ay, me va a dar algo! Por esa propuesta: ${c.precio}. ¡Pero espere, hay más!`,
    trueque: (c) =>
      `¡Órale! Acepto ${c.objeto}, más ${c.precio} en efectivo, güey. ¿Trato?`,
    "sin-dinero": (c) =>
      `No traes ni para el camión, güey. Mínimo ${c.precio}, ve a vender tus chicles.`,
  },
  mei: {
    vendido: (c) =>
      `¡VENDIDO: ${c.precio}! 成交! Siguiente, siguiente, que el chat está lleno.`,
    gratis: (c) =>
      `¿Gratis? No mames, yo vendo 40 mil al día y nadie me pide gratis. ${c.precio}, 快快快.`,
    "oferta-baja": (c) =>
      `¿${c.oferta}? Pinche codo, eso no es oferta, es chiste. ${c.precio}, ya.`,
    regateo: (c) =>
      `Va, porque hoy vendí mucho: ${c.precio}. 3, 2, 1… di "lo compro".`,
    ataque: (c) =>
      `¿Mi jefe? Yo soy la jefa, güey. Precio: ${c.precio}. 下一个!`,
    "ultima-llamada": (c) =>
      `¡ÚLTIMA! 3, 2, 1, 上链接! ${c.precio} o se lo vendo al chat.`,
    pitch: (c) => `Stock limitado, 快快快: ${c.precio}. Di "lo compro".`,
    insulto: (c) =>
      `¿Qué dijiste? Te lo vendo para que te largues: ${c.precio}. Y no regreses.`,
    halago: (c) => `Ya sé que soy la reina, pero gracias. ${c.precio}, 买买买.`,
    propuesta: (c) =>
      `Eso es hablar de negocios. Por la propuesta: ${c.precio}.`,
    trueque: (c) =>
      `Acepto ${c.objeto} para mi bodega, más ${c.precio} en efectivo. ¿Sí o no?`,
    "sin-dinero": (c) =>
      `No te alcanza, güey. ${c.precio} y ni un yuan menos. Ahorra.`,
  },
  brayan: {
    vendido: (c) =>
      `¡VENDIDO: ${c.precio}, wey! ¡Manden corazones, raza, ya se lo llevó!`,
    gratis: (c) =>
      `¿Gratis? No manches, wey, mi jefa me mata. ${c.precio}, va.`,
    "oferta-baja": (c) =>
      `¿${c.oferta}? Neta, wey, qué pinche oso. Raza, ¿lo escucharon? ${c.precio}.`,
    regateo: (c) =>
      `Ya, ya, no llores: ${c.precio}. Di "lo compro" y te saludo en el live.`,
    ataque: (c) =>
      `Jajaja, ¿mi jefe? Mi único jefe es el algoritmo, wey. ${c.precio}.`,
    "ultima-llamada": (c) =>
      `¡Se acaba, se acaba, raza! ${c.precio} o se lo lleva el chat. ¡Llévelo, llévelo!`,
    pitch: (c) => `¡Llévelo, llévelo! ${c.precio}. Di "lo compro", wey.`,
    insulto: (c) =>
      `Qué mala onda, wey, me dolió. Ya llévatelo y bórrate: ${c.precio}.`,
    halago: (c) =>
      `¡Aaay, me hiciste el día! Por chido: ${c.precio}. ¡Corazones para este compa!`,
    propuesta: (c) => `No manches, ¿neta? Por eso: ${c.precio}, me cae.`,
    trueque: (c) =>
      `Va, acepto ${c.objeto}, más ${c.precio} en efectivo, wey. ¿Hacemos trato?`,
    "sin-dinero": (c) =>
      `No te alcanza, wey, ni pa' los leoncitos. Mínimo ${c.precio}.`,
  },
};

export function lineas(personaje: PersonajeId, tono: Tono): Lineas {
  return tono === "familiar" ? FAMILIAR : VULGAR[personaje];
}

export function lineaDePrecio(
  p: Producto,
  a: Accion,
  oferta: number | null,
  personaje: PersonajeId = "chuy",
  tono: Tono = "vulgar",
): string {
  const l = lineas(personaje, tono);
  if (a.tipo === "bloqueado")
    return lineaBloqueo(personaje, tono, a.comprador, a.precio);
  const c: Contexto = {
    precio:
      a.tipo === "vendido"
        ? conTrueque(pesos(a.precio), a.trueque)
        : pesos(a.precio),
    oferta: pesos(oferta ?? 0),
    p,
    objeto: a.trueque?.objeto ?? "eso",
  };
  if (a.tipo === "vendido") return l.vendido(c);
  if (a.motivo === "oferta-baja" && oferta === 0) return l.gratis(c);
  return l[a.motivo](c);
}

const BLOQUEO: Record<PersonajeId, (quien: string, precio: string) => string> =
  {
    chuy: (q, pr) =>
      `¡Ya me hartaste, pinche codo! Bloqueado. ¡VENDIDO a ${q} por ${pr}! Fuera de mi foro.`,
    mei: (q, pr) =>
      `¡Bloqueado! 拉黑! ¡VENDIDO a ${q} por ${pr}! Tú ya no compras aquí nunca.`,
    brayan: (q, pr) =>
      `¡Ya estuvo, wey, te bloqueo! ¡VENDIDO a ${q} por ${pr}! Raza, saquen a este del live.`,
  };

export function lineaBloqueo(
  personaje: PersonajeId,
  tono: Tono,
  quien: string,
  precio: number,
): string {
  return tono === "familiar"
    ? `Me cansé. Fuera del programa. ¡VENDIDO a ${quien} por ${pesos(precio)}!`
    : BLOQUEO[personaje](quien, pesos(precio));
}

const MARTILLO: Record<PersonajeId, (quien: string, precio: string) => string> =
  {
    chuy: (q, pr) =>
      `¡Se acabó el tiempo, güey! ¡VENDIDO a ${q} por ${pr}! Por lento.`,
    mei: (q, pr) =>
      `¡Tiempo! ¡VENDIDO a ${q} por ${pr}! 下一个, siguiente producto.`,
    brayan: (q, pr) =>
      `¡Nooo, wey, se te fue! ¡VENDIDO a ${q} por ${pr}! Manden corazones al ganador.`,
  };

export function lineaMartillo(
  personaje: PersonajeId,
  tono: Tono,
  quien: string,
  precio: number,
): string {
  return tono === "familiar"
    ? `¡Se acabó el tiempo! ¡VENDIDO a ${quien} por ${pesos(precio)}!`
    : MARTILLO[personaje](quien, pesos(precio));
}

const PROHIBIDO =
  /[\d$%]|gratis|regal|descuent|rebaj|precio|vendid|sold|peso|mitad|oferta|cuesta|valor|costo|yuan|成交/i;

/** Keeps only the AI's sentences that cannot be read as a price or a deal. */
export function limpiarFrase(frase: string): string {
  const oraciones = frase
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+|(?<=[。！？])/)
    .map((s) => s.trim())
    .filter((s) => s && !PROHIBIDO.test(s));
  const texto = oraciones.join(" ").slice(0, 240).trim();
  // The price line follows, so close the sentence if the AI left it open.
  return texto && !/[.!?。！？…]$/.test(texto) ? `${texto}.` : texto;
}

const FRASES: Record<Tono | PersonajeId, string[]> = {
  familiar: [
    "¡Es lo más vendido de la semana!",
    "Mis clientes no pueden vivir sin esto.",
    "Unidades limitadas, el chat está que arde.",
    "Te va a cambiar la vida, o por lo menos la tarde.",
  ],
  vulgar: [],
  chuy: [
    "¡Pero espere, hay más! Mis clientes lo usan hasta para el mal de amores, güey.",
    "Este no se vende en tiendas, cabrón, porque las tiendas no se atreven.",
    "Mi compadre lo compró y ahora es gerente. Bueno, de su casa, pero gerente.",
    "No es estafa, es experiencia. Bueno, un poquito estafa, pero muy bonita.",
    "Operadores esperando su llamada, y ya se están durmiendo, güey.",
  ],
  mei: [
    "快快快, el chat tiene 80 mil personas esperando.",
    "Esto en Yiwu se acabó en tres minutos. Aquí tienes suerte.",
    "No tengo tiempo para pensarlo, tú tampoco. 买买买.",
    "Calidad de exportación, güey. Bueno, casi.",
    "Si lo piensas mucho, se lo lleva la tía del chat.",
  ],
  brayan: [
    "Saludos a la raza del chat, ¡manden corazones si lo quieren!",
    "Neta este está bien chido, wey, mi jefa ya me pidió uno.",
    "Va para todos los que me apoyan desde el día uno, ¡los amo, raza!",
    "Quién me regala un leoncito para que se lo deje más rápido.",
    "No manches, el chat se está volviendo loco con esto.",
  ],
};

export function fraseDeGuion(
  n: number,
  personaje: PersonajeId = "chuy",
  tono: Tono = "vulgar",
): string {
  const lista = tono === "familiar" ? FRASES.familiar : FRASES[personaje];
  return lista[Math.abs(n) % lista.length] ?? lista[0]!;
}

const BIENVENIDA: Record<PersonajeId, (p: Producto, precio: string) => string> =
  {
    chuy: (p, pr) =>
      `¡Qué onda, raza! Aquí Don Chuy, el vendedor más chingón de la tele. Hoy les traigo ${p.nombre} a solo ${pr}. ¡Llame ya, no sea codo!`,
    mei: (p, pr) =>
      `¡Hola, hola, familia! Mei en vivo. Producto nuevo: ${p.nombre}, ${pr}. Stock limitado, 快快快, ¡no me hagan perder el tiempo!`,
    brayan: (p, pr) =>
      `¡Qué onda, raza, bienvenidos al live! Hoy traigo ${p.nombre} en ${pr}. ¡Manden corazones y llévelo, llévelo!`,
  };

export function bienvenida(
  p: Producto,
  personaje: PersonajeId = "chuy",
  tono: Tono = "vulgar",
): string {
  return tono === "familiar"
    ? `¡Bienvenido a la teletienda! Hoy te traigo ${p.nombre} a solo ${pesos(p.precioLista)}. ¡Llame ya!`
    : BIENVENIDA[personaje](p, pesos(p.precioLista));
}
