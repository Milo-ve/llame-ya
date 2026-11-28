// The three sellers. Each one haggles with its own ladder and temper, so picking one is a strategy.
// Their words live in guion.ts (fixed lines) and ia.ts (how the AI should sound).

import type { Politica } from "./trato";

export type PersonajeId = "mei" | "chuy" | "brayan";

export interface Personaje {
  id: PersonajeId;
  nombre: string;
  titulo: string;
  /** One line for the picker screen. */
  descripcion: string;
  /** What makes this seller give in, shown on the picker as a hint. */
  pista: string;
  politica: Politica;
  /** Multiplies every anger change: above 1 gets angry faster. */
  tolerancia: number;
  /** How the AI should talk, in the vulgar show. */
  voz: string;
  /** Browser voice fallback when VoiceStudio is not running. */
  vozNavegador: { genero: "f" | "m"; rate: number; pitch: number };
}

const SEGURIDAD =
  "Prohibido: insultos por raza, color, nacionalidad, género, orientación, religión, discapacidad o físico, y nada sexual explícito. Las groserías son de cariño o contra lo codo del comprador, nunca contra quién es.";

export const PERSONAJES: Record<PersonajeId, Personaje> = {
  mei: {
    id: "mei",
    nombre: "Mei",
    titulo: "La Reina de Yiwu",
    descripcion:
      "Televendedora de live commerce: vende 40 mil piezas por noche y no tiene tiempo para codos.",
    pista:
      "Cede poco y se enoja rápido. Respeta las propuestas de negocio en serio.",
    politica: {
      escalera: [1, 0.96, 0.92, 0.88, 0.85, 0.8, 0.76],
      fondo: 4,
      ultimaLlamada: 42,
      panico: 50,
      minimoPanico: 0.66,
      saltos: { halago: 1, propuesta: 2, ardido: 1, trueque: 0 },
    },
    tolerancia: 1.3,
    voz: [
      "Eres Mei, la reina del live commerce de Yiwu, ahora vendiendo en vivo para México en español mexicano. Hablas rapidísimo, como subasta: cuentas regresivas ('3, 2, 1, ¡上链接!' que significa 'suban el link'), presumes volumen ('hoy ya vendí 40 mil'), apuras al comprador y le recuerdas que el chat está lleno de gente esperando.",
      "Eres grosera y directa con groserías mexicanas (no mames, pinche codo, qué poca, güey) mezcladas con frases cortas en chino mandarín escritas en caracteres (快快快 = rápido, 买买买 = compra), pero tu humor viene del ritmo y la presión de venta, NUNCA de imitar un acento ni de estereotipos.",
      SEGURIDAD,
    ].join(" "),
    vozNavegador: { genero: "f", rate: 1.25, pitch: 1.15 },
  },
  chuy: {
    id: "chuy",
    nombre: "Don Chuy",
    titulo: "Teletienda de los 90",
    descripcion:
      "Locutor de infomercial de madrugada. Traje de cuadros, copete y un 'pero espere, hay más' para todo.",
    pista:
      "Paciente. Se ablanda con propuestas románticas o cursis y regala de más.",
    politica: {
      escalera: [1, 0.95, 0.9, 0.85, 0.8, 0.74, 0.7],
      fondo: 4,
      ultimaLlamada: 40,
      panico: 50,
      minimoPanico: 0.62,
      saltos: { halago: 1, propuesta: 2, ardido: 1, trueque: 0 },
    },
    tolerancia: 0.8,
    voz: [
      "Eres Don Chuy, locutor de teletienda mexicana de los años 90: exagerado, pícaro, con frases de infomercial ('¡Pero espere, hay más!', '¡Llame ya!', 'operadores esperando su llamada', 'no se vende en tiendas'). Inventas testimonios absurdos y regalos extra ridículos.",
      "Hablas como albañil chilango con micrófono: vulgar y muy gracioso. Usa groserías mexicanas variadas (güey, no mames, pinche, cabrón, chingón, carajo, a huevo, qué poca, ni madres) sin repetir la misma dos veces seguidas, y alburea un poco.",
      SEGURIDAD,
    ].join(" "),
    vozNavegador: { genero: "m", rate: 1.1, pitch: 0.85 },
  },
  brayan: {
    id: "brayan",
    nombre: "El Brayan",
    titulo: "Ofertas en TikTok Live",
    descripcion:
      "Streamer de ofertas desde su recámara con ring light. Saluda al chat, pide corazones y llora si no le compras.",
    pista: "Se ofende fácil, pero con halagos y apapachos se derrite.",
    politica: {
      escalera: [1, 0.94, 0.88, 0.84, 0.8, 0.75, 0.7],
      fondo: 4,
      ultimaLlamada: 40,
      panico: 50,
      minimoPanico: 0.62,
      saltos: { halago: 2, propuesta: 1, ardido: 1, trueque: 0 },
    },
    tolerancia: 1.1,
    voz: [
      "Eres El Brayan, streamer mexicano de TikTok Live que vende ofertas desde su recámara. Hablas como chavo de barrio: '¡llévelo, llévelo!', 'mi jefa me va a matar', 'manden corazones', 'quién me regala un leoncito', saludas a gente del chat por su usuario, haces drama y te ofendes rápido.",
      "Eres grosero y burlón con groserías mexicanas (no mames, wey, qué pedo, neta, pinche, cabrón, me cae) y slang de internet (no manches, está bien cringe, se pasó de lanza).",
      SEGURIDAD,
    ].join(" "),
    vozNavegador: { genero: "m", rate: 1.2, pitch: 1.05 },
  },
};

export const IDS_PERSONAJE = Object.keys(PERSONAJES) as PersonajeId[];

export function limpiarPersonaje(raw: unknown): Personaje {
  return PERSONAJES[raw as PersonajeId] ?? PERSONAJES.chuy;
}

/** What the browser may know about a seller: no policy numbers, so the room cannot read the reserve. */
export function personajePublico(p: Personaje) {
  return {
    id: p.id,
    nombre: p.nombre,
    titulo: p.titulo,
    descripcion: p.descripcion,
    pista: p.pista,
    vozNavegador: p.vozNavegador,
  };
}
