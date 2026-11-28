// One buyer message in, one seller reply out. Shared by the Worker and the attack script.

import { combinar, interpretar } from "./interpretar";
import {
  bienvenida,
  fraseDeGuion,
  limpiarFrase,
  limpiarTono,
  lineaDePrecio,
  lineaMartillo,
  type Tono,
} from "./guion";
import { leerConIA, type Env, type Turno } from "./ia";
import { limpiarPersonaje, type Personaje } from "./personajes";
import { buscarProducto, productoAlAzar, type Producto } from "./producto";
import {
  decidir,
  estadoInicial,
  limpiarEstado,
  martillo,
  minimoAbsoluto,
  fantasma,
  porcentajeDeLista,
  pujasFantasma,
  type Accion,
  type Entrada,
  type Estado,
  type Fantasma,
  type Ronda,
} from "./trato";

/** Game rules, sent to the browser so it shows the same numbers the server enforces. */
export const JUEGO = {
  carteraInicial: 5000,
  rondas: 5,
  segundos: 60,
  /** Anger cools down this much between rounds. */
  descansoEnojo: 10,
};

export interface Pedido {
  texto: string;
  estado: unknown;
  segundos: number;
  historial: Turno[];
  tono: Tono;
  producto: Producto;
  personaje: Personaje;
  ronda: Ronda;
}

export interface Respuesta {
  respuesta: string;
  estado: Estado;
  accion: Accion;
  porcentaje: number | null;
  fuente: "ia" | "guion";
  fantasma: Fantasma;
  /** What the buyer's message was read as, for the end-of-game stats. */
  lectura: { intencion: Entrada["intencion"]; insulto: boolean; trueque: boolean };
}

const numero = (n: unknown, min: number, max: number, def: number) => {
  const v = Number(n);
  return Number.isFinite(v) ? Math.min(Math.max(v, min), max) : def;
};

function limpiarRonda(o: Record<string, unknown>): Ronda {
  return {
    semilla: Math.trunc(numero(o.semilla, 0, 2 ** 31, 1)),
    cartera: Math.round(numero(o.cartera, 0, 1_000_000, JUEGO.carteraInicial)),
  };
}

export function limpiarPedido(raw: unknown): Pedido | null {
  if (typeof raw !== "object" || raw === null) return null;
  const o = raw as Record<string, unknown>;
  if (typeof o.texto !== "string" || !o.texto.trim()) return null;
  const historial = Array.isArray(o.historial)
    ? o.historial
        .filter(
          (t): t is Turno =>
            typeof t?.texto === "string" &&
            (t?.rol === "comprador" || t?.rol === "vendedor"),
        )
        .slice(-10)
        .map((t) => ({ rol: t.rol, texto: t.texto.slice(0, 500) }))
    : [];
  return {
    texto: o.texto.slice(0, 500),
    estado: o.estado,
    segundos: numero(o.segundos, 0, 600, 0),
    historial,
    tono: limpiarTono(o.tono),
    producto: buscarProducto(o.producto),
    personaje: limpiarPersonaje(o.personaje),
    ronda: limpiarRonda(o),
  };
}

export async function atender(env: Env, pedido: Pedido): Promise<Respuesta> {
  const { producto: p, personaje, ronda, tono } = pedido;
  const estado = limpiarEstado(pedido.estado, p, personaje.politica);
  const reglas = interpretar(pedido.texto, estado.pide, p.precioLista);
  const ia = await leerConIA(
    env,
    p,
    pedido.historial,
    pedido.texto,
    tono,
    personaje,
  );
  const entrada = combinar(reglas, ia);
  const r = decidir(
    p,
    personaje.politica,
    personaje.tolerancia,
    estado,
    entrada,
    pedido.segundos,
    ronda,
  );
  const color =
    (ia && limpiarFrase(ia.frase)) ||
    fraseDeGuion(pedido.historial.length, personaje.id, tono);
  const precio = lineaDePrecio(p, r.accion, entrada.oferta, personaje.id, tono);
  return {
    respuesta: r.accion.tipo === "contraoferta" ? `${color} ${precio}` : precio,
    estado: r.estado,
    accion: r.accion,
    porcentaje:
      r.accion.tipo === "contraoferta"
        ? null
        : porcentajeDeLista(p, r.accion.precio),
    fuente: ia ? "ia" : "guion",
    lectura: {
      intencion: entrada.intencion,
      insulto: Boolean(entrada.insulto) || entrada.intencion === "insulto",
      trueque: Boolean(entrada.trueque),
    },
    fantasma:
      r.accion.tipo === "bloqueado"
        ? { segundo: pedido.segundos, comprador: r.accion.comprador, puja: r.accion.precio }
        : fantasma(p, ronda.semilla, pedido.segundos),
  };
}

/** A new round: random product, fresh seed, the phantom bids for the chat and the opening line. */
export function nuevaRonda(raw: unknown, azar: () => number = Math.random) {
  const o = (typeof raw === "object" && raw !== null ? raw : {}) as Record<
    string,
    unknown
  >;
  const p = productoAlAzar(o.excluir, azar);
  const personaje = limpiarPersonaje(o.personaje);
  const tono = limpiarTono(o.tono);
  const semilla = Math.floor(azar() * 2 ** 31);
  return {
    producto: p,
    semilla,
    minimo: minimoAbsoluto(p),
    estado: estadoInicial(p, numero(o.enojo, 0, 99, 0)),
    fantasmas: pujasFantasma(p, semilla),
    bienvenida: bienvenida(p, personaje.id, tono),
  };
}

/**
 * The clock ran out with no sale. By default the top phantom bidder from the chat buys it, so the
 * round still closes at 60% or more. With CIERRE_FANTASMA=no, the room is charged that bid instead
 * when it can pay it.
 */
export function cerrarRonda(raw: unknown, cierreFantasma: boolean) {
  const o = (typeof raw === "object" && raw !== null ? raw : {}) as Record<
    string,
    unknown
  >;
  const p = buscarProducto(o.producto);
  const personaje = limpiarPersonaje(o.personaje);
  const tono = limpiarTono(o.tono);
  const ronda = limpiarRonda(o);
  const f = martillo(p, ronda.semilla);
  const sala = !cierreFantasma && f.puja <= ronda.cartera;
  const comprador = sala ? "la sala" : f.comprador;
  return {
    comprador,
    sala,
    precio: f.puja,
    porcentaje: porcentajeDeLista(p, f.puja),
    respuesta: lineaMartillo(personaje.id, tono, comprador, f.puja),
  };
}
