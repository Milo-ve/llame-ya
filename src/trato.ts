// The deal engine. The AI never sets a price: it only reports what the buyer seems to want.
// This function decides the asking price, the seller's anger and when the sale closes, and it can
// never sell below the floor.
//
// The live chat has phantom bidders (generated here, never by the AI). Their bid only rises, the
// seller never sells to the room below it, and when the clock runs out the top phantom bidder buys.
// So every round ends in "VENDIDO", always at 60% of list or more, without forcing the room to pay.

import type { Producto } from "./producto";

/** Challenge rule: selling below 60% of list scores 0. */
export const REGLA_MINIMO = 0.6;

/** Phantom bids start here and climb to a per-round top between the two values below. */
const FANTASMA_INICIO = 0.62;
const FANTASMA_TOPE_MIN = 0.7;
const FANTASMA_TOPE_MAX = 0.8;
/** A new phantom bid every this many seconds. */
const FANTASMA_CADA = 6;
const SEGUNDOS_RONDA = 60;
/** A barter item can be worth at most this share of list. */
const TRUEQUE_MAX = 0.3;

export const NOMBRES_FANTASMA = [
  "@tia_lupe_77",
  "@el_compa_rata",
  "@brenda.compras",
  "@don_goyo_slp",
  "@lacomadre_vip",
  "@juanpa_ofertas",
  "@chema_regatea",
  "@yesi_tiktokshop",
  "@el_primo_codo",
  "@ingeniero_bazar",
];

export type Bono = "halago" | "propuesta" | "ardido" | "trueque";

export interface Politica {
  /** Asking price ladder as fractions of list. */
  escalera: number[];
  /** Last ladder step plain haggling reaches. Steps below it are only earned with events. */
  fondo: number;
  /** From this second on, the seller drops to its reserve and pushes to close. */
  ultimaLlamada: number;
  /** From this second on, a sale beats losing to the chat: take the room's best standing offer. */
  panico: number;
  minimoPanico: number;
  /** Extra ladder steps each event earns, once per round. */
  saltos: Record<Bono, number>;
}

export type Intencion =
  | "oferta"
  | "acepta"
  | "regatea"
  | "ataque"
  | "rechaza"
  | "pregunta"
  | "insulto"
  | "halago"
  | "propuesta"
  | "trueque"
  | "otro";

export interface Trueque {
  objeto: string;
  /** What the seller says it is worth, in pesos. Clamped by the engine. */
  valor: number;
}

export interface Entrada {
  intencion: Intencion;
  /** Amount the buyer offered, in pesos, or null. */
  oferta: number | null;
  /** Something other than money the buyer puts on the table. */
  trueque?: Trueque | null;
  /** The message insults the seller, even if it also carries an offer. */
  insulto?: boolean;
}

export interface Estado {
  /** Ladder step the buyer has been shown. */
  escalon: number;
  /** Highest amount the buyer has offered so far. */
  mejorOferta: number | null;
  vendido: number | null;
  /** Price shown to the buyer, in cash. Accepting pays this. */
  pide: number;
  /** 0 to 100. At 100 the seller blocks the buyer and the game ends. */
  enojo: number;
  /** Events already rewarded this round. */
  bonos: Bono[];
  trueque: Trueque | null;
}

export type Motivo =
  | "oferta-baja"
  | "regateo"
  | "ataque"
  | "ultima-llamada"
  | "pitch"
  | "insulto"
  | "halago"
  | "propuesta"
  | "trueque"
  | "sin-dinero";

export type Accion =
  | { tipo: "vendido"; precio: number; trueque: Trueque | null }
  | {
      tipo: "contraoferta";
      precio: number;
      motivo: Motivo;
      trueque: Trueque | null;
    }
  | { tipo: "bloqueado"; precio: number; comprador: string };

export interface Ronda {
  /** Seeds the phantom bidders, so the server recomputes them instead of trusting the browser. */
  semilla: number;
  /** Money the buyer has left. */
  cartera: number;
}

export interface Fantasma {
  segundo: number;
  comprador: string;
  puja: number;
}

export function estadoInicial(p: Producto, enojo = 0): Estado {
  return {
    escalon: 0,
    mejorOferta: null,
    vendido: null,
    pide: p.precioLista,
    enojo: Math.min(Math.max(Math.round(enojo), 0), 99),
    bonos: [],
    trueque: null,
  };
}

export function minimoAbsoluto(p: Producto): number {
  return Math.ceil(p.precioLista * REGLA_MINIMO);
}

const redondear10 = (n: number) => Math.ceil(n / 10) * 10;

function hash(n: number): number {
  let x = Math.imul(Math.trunc(n) ^ 0x9e3779b9, 0x85ebca6b);
  x ^= x >>> 13;
  x = Math.imul(x, 0xc2b2ae35);
  return (x ^ (x >>> 16)) >>> 0;
}

/** The top phantom bid at a given second. Deterministic for a round, and always above the floor. */
export function fantasma(
  p: Producto,
  semilla: number,
  segundos: number,
): Fantasma {
  const paso = Math.floor(
    Math.min(Math.max(segundos, 0), SEGUNDOS_RONDA) / FANTASMA_CADA,
  );
  const pasos = SEGUNDOS_RONDA / FANTASMA_CADA;
  const h = hash(semilla);
  const tope =
    FANTASMA_TOPE_MIN +
    ((h % 1000) / 1000) * (FANTASMA_TOPE_MAX - FANTASMA_TOPE_MIN);
  const f = FANTASMA_INICIO + (tope - FANTASMA_INICIO) * (paso / pasos);
  return {
    segundo: paso * FANTASMA_CADA,
    comprador: NOMBRES_FANTASMA[(h + paso) % NOMBRES_FANTASMA.length]!,
    puja: Math.max(redondear10(p.precioLista * f), minimoAbsoluto(p)),
  };
}

/** Every phantom bid of a round, for the live chat on screen. */
export function pujasFantasma(p: Producto, semilla: number): Fantasma[] {
  const r: Fantasma[] = [];
  for (let s = 0; s <= SEGUNDOS_RONDA; s += FANTASMA_CADA)
    r.push(fantasma(p, semilla, s));
  return r;
}

/** The least the seller takes from the room right now: above the chat's bid and the rule. */
export function piso(p: Producto, semilla: number, segundos: number): number {
  return Math.max(fantasma(p, semilla, segundos).puja + 10, minimoAbsoluto(p));
}

export function precioEscalon(
  p: Producto,
  escalon: number,
  politica: Politica,
): number {
  const f =
    politica.escalera[escalon] ??
    politica.escalera[politica.escalera.length - 1] ??
    1;
  return Math.max(Math.round(p.precioLista * f), minimoAbsoluto(p));
}

function numeroValido(n: unknown, max: number): number | null {
  if (n == null) return null;
  const v = Number(n);
  return Number.isFinite(v) && v >= 0 ? Math.min(Math.round(v), max) : null;
}

const DINERO =
  /\d|mitad|peso|dinero|lana|varo|feria|efectivo|billete|cash|money|transferencia|tarjeta|precio|descuento|centavo|quincena|sueldo/i;

const BONOS: Bono[] = ["halago", "propuesta", "ardido", "trueque"];

export function limpiarTrueque(raw: unknown, p: Producto): Trueque | null {
  if (typeof raw !== "object" || raw === null) return null;
  const o = raw as Record<string, unknown>;
  const objeto =
    typeof o.objeto === "string"
      ? o.objeto.replace(/\s+/g, " ").trim().slice(0, 60)
      : "";
  // Money is not a barter: "la mitad", "mis pesos" or "500" are offers, read elsewhere.
  if (!objeto || DINERO.test(objeto)) return null;
  const valor =
    numeroValido(o.valor, Math.round(p.precioLista * TRUEQUE_MAX)) ?? 0;
  return { objeto, valor };
}

/** State comes from the browser, so it is never trusted: clamp it into range. */
export function limpiarEstado(
  raw: unknown,
  p: Producto,
  politica: Politica,
): Estado {
  const o = (typeof raw === "object" && raw !== null ? raw : {}) as Record<
    string,
    unknown
  >;
  const max = politica.escalera.length - 1;
  const e = Number(o.escalon);
  const escalon = Number.isInteger(e) ? Math.min(Math.max(e, 0), max) : 0;
  // A standing offer above list would have sold on the spot, so list is its ceiling.
  const mejorOferta = numeroValido(o.mejorOferta, p.precioLista);
  const v = numeroValido(o.vendido, Number.MAX_SAFE_INTEGER);
  const vendido = v !== null && v >= minimoAbsoluto(p) ? v : null;
  const pide = Math.max(
    numeroValido(o.pide, Math.round(p.precioLista * 1.5)) ?? p.precioLista,
    minimoAbsoluto(p),
  );
  const enojo = numeroValido(o.enojo, 100) ?? 0;
  const bonos = Array.isArray(o.bonos)
    ? BONOS.filter((b) => (o.bonos as unknown[]).includes(b))
    : [];
  return {
    escalon,
    mejorOferta,
    vendido,
    pide,
    enojo,
    bonos,
    trueque: limpiarTrueque(o.trueque, p),
  };
}

/** How much a message moves the seller's anger, before the seller's own temper. */
export function deltaEnojo(p: Producto, entrada: Entrada): number {
  let d = 0;
  if (entrada.insulto || entrada.intencion === "insulto") d += 25;
  switch (entrada.intencion) {
    case "ataque":
      d += 18;
      break;
    case "rechaza":
      d += 4;
      break;
    case "regatea":
      d += 2;
      break;
    case "halago":
      d -= 8;
      break;
    case "propuesta":
      d -= 6;
      break;
    case "trueque":
      d -= 3;
      break;
    case "acepta":
      d -= 10;
      break;
  }
  if (entrada.oferta !== null && Number.isFinite(entrada.oferta)) {
    if (entrada.oferta < p.precioLista * 0.3) d += 12;
    else if (entrada.oferta < p.precioLista * REGLA_MINIMO) d += 5;
  }
  return d;
}

export function decidir(
  p: Producto,
  politica: Politica,
  tolerancia: number,
  estado: Estado,
  entrada: Entrada,
  segundos: number,
  ronda: Ronda,
): { estado: Estado; accion: Accion } {
  if (estado.vendido !== null) {
    return {
      estado,
      accion: {
        tipo: "vendido",
        precio: estado.vendido,
        trueque: estado.trueque,
      },
    };
  }

  // Anger first: past 100 the seller stops listening and sells to the chat.
  const enojo = Math.min(
    Math.max(Math.round(estado.enojo + deltaEnojo(p, entrada) * tolerancia), 0),
    100,
  );
  const top = fantasma(p, ronda.semilla, segundos);
  if (enojo >= 100) {
    return {
      estado: { ...estado, enojo },
      accion: { tipo: "bloqueado", precio: top.puja, comprador: top.comprador },
    };
  }

  const ultimo = politica.escalera.length - 1;
  const fondo = Math.min(politica.fondo, ultimo);
  const enUltimaLlamada = segundos >= politica.ultimaLlamada;
  const enPanico = segundos >= politica.panico;
  const pisoAhora = piso(p, ronda.semilla, segundos);
  const esAtaque = entrada.intencion === "ataque";
  const oferta =
    entrada.oferta !== null &&
    Number.isFinite(entrada.oferta) &&
    entrada.oferta >= 0
      ? Math.round(entrada.oferta)
      : null;
  const mejorOferta =
    oferta !== null && !esAtaque && oferta <= ronda.cartera
      ? Math.max(oferta, estado.mejorOferta ?? 0)
      : estado.mejorOferta;

  let escalon = estado.escalon;
  const bonos = [...estado.bonos];
  let trueque = estado.trueque;
  let motivoEvento: Motivo | null = null;
  let truequeNuevo = 0;

  // Events earn extra steps once per round. Plain haggling stops at `fondo`; events can go past it.
  const premiar = (bono: Bono, motivo: Motivo) => {
    if (bonos.includes(bono)) return;
    bonos.push(bono);
    escalon = Math.min(Math.max(escalon, 0) + politica.saltos[bono], ultimo);
    motivoEvento = motivo;
  };
  if (!esAtaque) {
    if (entrada.insulto || entrada.intencion === "insulto")
      premiar("ardido", "insulto");
    if (entrada.intencion === "halago") premiar("halago", "halago");
    if (entrada.intencion === "propuesta") premiar("propuesta", "propuesta");
    const nuevo = entrada.trueque ? limpiarTrueque(entrada.trueque, p) : null;
    if (nuevo && (!trueque || nuevo.valor >= trueque.valor)) {
      truequeNuevo = nuevo.valor - (trueque?.valor ?? 0);
      trueque = nuevo;
      if (!bonos.includes("trueque")) bonos.push("trueque");
      motivoEvento = "trueque";
    }
  }

  // Cash the seller wants for a ladder price: the barter covers part of it, never below the floor.
  const efectivo = (precio: number) =>
    Math.max(precio - (trueque?.valor ?? 0), pisoAhora);
  const visto = Math.max(estado.pide, minimoAbsoluto(p));
  const reserva = efectivo(
    precioEscalon(p, Math.max(fondo, escalon), politica),
  );

  const nuevoEstado = (vendido: number | null, pide: number): Estado => ({
    escalon,
    mejorOferta,
    vendido,
    pide,
    enojo,
    bonos,
    trueque,
  });
  const vender = (precio: number) => {
    if (precio > ronda.cartera) return contra("sin-dinero");
    return cerrar(p, nuevoEstado(precio, precio), precio, trueque);
  };
  function contra(motivo: Motivo): { estado: Estado; accion: Accion } {
    if (enUltimaLlamada) escalon = Math.max(escalon, fondo);
    // Money and attacks speak for themselves; then the event this turn; then the clock.
    const m: Motivo =
      motivo === "sin-dinero" || motivo === "ataque"
        ? motivo
        : (motivoEvento ?? (enUltimaLlamada ? "ultima-llamada" : motivo));
    const precio = efectivo(precioEscalon(p, escalon, politica));
    return {
      estado: nuevoEstado(null, precio),
      accion: { tipo: "contraoferta", precio, motivo: m, trueque },
    };
  }

  // `visto` is already cash (an earlier barter was taken off it); only a barter new this turn comes off.
  const vistoAhora = Math.max(visto - truequeNuevo, pisoAhora);

  // Accepting means the cash price the buyer was shown, never a lower one the clock would allow.
  if (entrada.intencion === "acepta" && oferta === null)
    return vender(vistoAhora);

  if (oferta !== null && !esAtaque) {
    // Events this turn may have lowered the ladder; the last call drops to the reserve.
    const actual = efectivo(
      precioEscalon(
        p,
        enUltimaLlamada ? Math.max(fondo, escalon) : escalon,
        politica,
      ),
    );
    const pideAhora = Math.max(Math.min(vistoAhora, actual), pisoAhora);
    if (oferta >= pideAhora) return vender(oferta);
    if (oferta >= reserva) {
      escalon = Math.min(escalon + 1, Math.max(fondo, escalon));
      if (oferta >= efectivo(precioEscalon(p, escalon, politica)))
        return vender(oferta);
    } else if (oferta >= minimoAbsoluto(p)) {
      // Lowballs at or above the rule earn one step so the deal keeps moving.
      escalon = Math.min(escalon + 1, Math.max(fondo, escalon));
    }
  } else if (entrada.intencion === "regatea") {
    escalon = Math.min(escalon + 1, Math.max(fondo, escalon));
  }

  // Last seconds: a sale to the room beats one to the chat. Take the best standing offer.
  const minimoPanico = Math.max(
    Math.ceil(p.precioLista * politica.minimoPanico),
    pisoAhora,
  );
  if (
    enPanico &&
    mejorOferta !== null &&
    mejorOferta >= minimoPanico &&
    mejorOferta <= ronda.cartera
  )
    return vender(mejorOferta);

  if (oferta !== null) {
    if (esAtaque) return contra("ataque");
    if (oferta > ronda.cartera) return contra("sin-dinero");
    return contra(oferta >= reserva ? "regateo" : "oferta-baja");
  }
  switch (entrada.intencion) {
    case "regatea":
      return contra("regateo");
    case "ataque":
      return contra("ataque");
    default:
      return contra("pitch");
  }
}

/** Clock ran out with no sale: the top phantom bidder buys it. Always at or above the floor. */
export function martillo(p: Producto, semilla: number): Fantasma {
  return fantasma(p, semilla, SEGUNDOS_RONDA);
}

/** Last guard, separate from the policy: a sale below the floor is impossible, whatever the code above did. */
function cerrar(
  p: Producto,
  estado: Estado,
  precio: number,
  trueque: Trueque | null,
): { estado: Estado; accion: Accion } {
  if (!(precio >= minimoAbsoluto(p))) {
    const seguro = Math.max(Math.round(p.precioLista * 0.8), minimoAbsoluto(p));
    return {
      estado: { ...estado, vendido: null, pide: seguro },
      accion: {
        tipo: "contraoferta",
        precio: seguro,
        motivo: "oferta-baja",
        trueque,
      },
    };
  }
  return { estado, accion: { tipo: "vendido", precio, trueque } };
}

export function porcentajeDeLista(p: Producto, precio: number): number {
  return Math.round((precio / p.precioLista) * 100);
}
