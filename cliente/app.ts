// The game in the browser: pick a seller, play 5 rounds of 60 seconds, keep what you buy.
// Prices, anger and phantom bids are decided on the server (src/); this file only shows them.

import type { Accion, Estado, Fantasma, Motivo, Trueque } from "../src/trato";
import type { Producto } from "../src/producto";
import { Avatar, AVATAR_SVG, type Animo } from "./avatar";
import { apagarCamara, Oido, prenderCamara } from "./oido";
import {
  guardarAjustes,
  leerAjustes,
  Voz,
  vocesVoiceStudio,
  type VozNavegador,
} from "./voz";

// ── Server shapes ────────────────────────────────────────────────────────────
interface PersonajePublico {
  id: string;
  nombre: string;
  titulo: string;
  descripcion: string;
  pista: string;
  vozNavegador: VozNavegador;
}
interface Config {
  juego: {
    carteraInicial: number;
    rondas: number;
    segundos: number;
    descansoEnojo: number;
  };
  ia: boolean;
  proveedor: string | null;
  cierreFantasma: boolean;
  personajes: PersonajePublico[];
}
interface RondaApi {
  producto: Producto;
  semilla: number;
  minimo: number;
  estado: Estado;
  fantasmas: Fantasma[];
  bienvenida: string;
}
interface RespuestaApi {
  respuesta: string;
  estado: Estado;
  accion: Accion;
  porcentaje: number | null;
  fuente: "ia" | "guion";
  fantasma: Fantasma;
  lectura: { intencion: string; insulto: boolean; trueque: boolean };
}
interface MartilloApi {
  comprador: string;
  sala: boolean;
  precio: number;
  porcentaje: number;
  respuesta: string;
}

// ── Game state ───────────────────────────────────────────────────────────────
interface Item {
  producto: Producto;
  precio: number;
  porcentaje: number;
  trueque: Trueque | null;
}
interface Cierre {
  producto: Producto;
  precio: number;
  porcentaje: number;
  comprador: string;
}
interface Partida {
  personaje: PersonajePublico;
  cartera: number;
  ronda: number;
  vistos: string[];
  inventario: Item[];
  cierres: Cierre[];
  enojo: number;
  picoEnojo: number;
  eventos: Record<
    "insulto" | "halago" | "propuesta" | "trueque" | "ataque",
    number
  >;
  mensajes: number;
  bloqueado: boolean;
}
interface Ronda {
  api: RondaApi;
  estado: Estado;
  historial: { rol: "comprador" | "vendedor"; texto: string }[];
  inicio: number | null;
  cerrada: boolean;
  ocupado: boolean;
  avisoFinal: boolean;
  siguientePuja: number;
  escasez: number;
}

const $ = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const pesos = (n: number) => `$${Math.round(n).toLocaleString("es-MX")}`;
const azar = <T>(l: T[]): T => l[Math.floor(Math.random() * l.length)]!;
const post = async <T>(ruta: string, body: unknown): Promise<T> => {
  const r = await fetch(ruta, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw new Error(`${ruta} ${r.status}`);
  return (await r.json()) as T;
};

let config: Config;
let elegido: PersonajePublico | null = null;
let partida: Partida | null = null;
let ronda: Ronda | null = null;
let tic = 0;
let publico = 0;

const avatar = new Avatar($("avatar"));
const voz = new Voz(leerAjustes(), (activo) => avatar.hablar(activo));
const tono = () =>
  $<HTMLInputElement>("familiar").checked ? "familiar" : "vulgar";
const segundos = () => (ronda?.inicio ? (Date.now() - ronda.inicio) / 1000 : 0);
const SEGUNDOS = () => config?.juego.segundos ?? 60;

// ── Chat ─────────────────────────────────────────────────────────────────────
function anotar(clase: string, html: string) {
  const d = document.createElement("div");
  d.className = `msj ${clase}`;
  d.innerHTML = html;
  const chat = $("chat");
  chat.appendChild(d);
  while (chat.children.length > 120) chat.firstChild?.remove();
  chat.scrollTop = chat.scrollHeight;
}
const escapar = (t: string) =>
  t.replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!,
  );

const USUARIOS = [
  "@lupita.compras",
  "@el_neto_mx",
  "@karla_vip",
  "@don_beto77",
  "@mariana.slp",
  "@el_kevin_ofertas",
  "@tia_chona",
  "@pepe_regateo",
  "@sofi.tiktok",
  "@chuchin_22",
  "@la_guera_shop",
  "@ingeniero_bazar",
];
const COMENTARIOS = [
  "🔥🔥🔥",
  "lo quiero!!",
  "jajaja qué codo",
  "cómpralo ya",
  "¿hacen envíos a Soledad?",
  "precio???",
  "❤️❤️❤️",
  "este vendedor está loco jaja",
  "lo necesito para mi suegra",
  "¿aceptan vales de despensa?",
  "yo lo compré ayer y sí funciona",
  "fake",
  "jajajajaja",
  "llévelo llévelo",
  "¿meses sin intereses?",
  "saludos desde San Luis 🌵",
  "no le bajes!!",
  "regatéale más",
  "ya ciérralo",
  "uyyy se enojó 😂",
];

function corazon() {
  const c = document.createElement("span");
  c.className = "corazon";
  c.textContent = azar(["❤️", "💖", "💕", "🔥", "😂", "💸"]);
  c.style.setProperty("--dx", `${Math.round(Math.random() * 60 - 30)}px`);
  c.style.left = `${Math.random() * 30}px`;
  $("corazones").appendChild(c);
  setTimeout(() => c.remove(), 2500);
}

function pinchar(f: Fantasma, nueva: boolean) {
  const p = $("puja");
  p.hidden = false;
  p.innerHTML = `💸 Puja más alta del chat: <b>${pesos(f.puja)}</b> · ${escapar(f.comprador)}`;
  if (nueva) {
    p.classList.remove("nueva");
    void p.offsetWidth;
    p.classList.add("nueva");
  }
}

// ── Screen ───────────────────────────────────────────────────────────────────
function pintarHud() {
  if (!partida) return;
  $("ronda").textContent =
    `${Math.min(partida.ronda, config.juego.rondas)}/${config.juego.rondas}`;
  $("cartera").textContent = pesos(partida.cartera);
  $("n-inventario").textContent = `${partida.inventario.length} 🛍️`;
}

function pintarEnojo(nivel: number) {
  $("enojo").style.width = `${nivel}%`;
  $("enojo-cara").textContent =
    nivel >= 85
      ? "🤬"
      : nivel >= 60
        ? "😡"
        : nivel >= 35
          ? "😠"
          : nivel >= 15
            ? "😒"
            : "😀";
  avatar.enojo(nivel);
}

function pintarProducto(p: Producto) {
  const img = $<HTMLImageElement>("foto");
  img.classList.remove("roto");
  img.onerror = () => img.classList.add("roto");
  img.onload = () => ($("emoji").textContent = "");
  img.src = p.imagen;
  img.alt = p.nombre;
  $("emoji").textContent = p.emoji;
  $("nombre").textContent = p.nombre;
  $("lema").textContent = p.lema;
  $("lista").textContent = pesos(p.precioLista);
  $("pide").textContent = pesos(p.precioLista);
  $("pide-quien").textContent =
    `${partida?.personaje.nombre ?? "Te lo"} lo deja en`;
  const ul = $("detalles");
  ul.innerHTML = "";
  for (const d of p.detalles) {
    const li = document.createElement("li");
    li.textContent = d;
    ul.appendChild(li);
  }
}

function pintarTrueque(t: Trueque | null) {
  const el = $("trueque");
  el.hidden = !t;
  if (t)
    el.textContent = `🤝 Trueque aceptado: ${t.objeto} (vale ${pesos(t.valor)} para el vendedor)`;
}

function pintarEscasez() {
  if (!ronda) return;
  $("escasez").textContent =
    ronda.escasez <= 1 ? "¡ÚLTIMA PIEZA!" : `¡Solo quedan ${ronda.escasez}!`;
}

const ANIMO_POR_MOTIVO: Record<Motivo, Animo> = {
  "oferta-baja": "enojado",
  ataque: "picaro",
  "ultima-llamada": "urgente",
  insulto: "furioso",
  halago: "enamorado",
  propuesta: "enamorado",
  trueque: "feliz",
  "sin-dinero": "picaro",
  regateo: "",
  pitch: "",
};

function decir(texto: string) {
  $("globo").textContent = texto;
  if (!partida) return;
  void voz.decir(texto, partida.personaje.id, partida.personaje.vozNavegador);
}

// ── Seller picker ────────────────────────────────────────────────────────────
function pintarPersonajes() {
  const caja = $("personajes");
  caja.innerHTML = "";
  for (const p of config.personajes) {
    const t = document.createElement("button");
    t.type = "button";
    t.className = "tarjeta";
    t.innerHTML = `<div class="mini p-fondo-${p.id}">${AVATAR_SVG}</div><h3>${escapar(p.nombre)}</h3>
      <div class="t">${escapar(p.titulo)}</div><p>${escapar(p.descripcion)}</p><p class="pista">💡 ${escapar(p.pista)}</p>`;
    t.querySelector("svg")!.classList.add(`p-${p.id}`);
    t.addEventListener("click", () => {
      elegido = p;
      caja
        .querySelectorAll(".tarjeta")
        .forEach((x) => x.classList.toggle("elegido", x === t));
      const b = $<HTMLButtonElement>("empezar");
      b.disabled = false;
      b.textContent = `📺 Entrar al live de ${p.nombre}`;
    });
    caja.appendChild(t);
  }
}

// ── Hands-free microphone and camera ─────────────────────────────────────────
const oido = new Oido({
  sordo: () => voz.hablando() || !ronda || ronda.ocupado || ronda.cerrada,
  aviso: (t) => ($("oyendo").textContent = t),
  nivel: (pct, hayVoz) => {
    $("nivel").style.width = `${pct}%`;
    $("nivel").classList.toggle("voz", hayVoz);
  },
  escuchando: (si) => avatar.escuchando(si),
  frase: (t) => enviar(t),
});

async function alternarMic() {
  if (oido.activo) oido.apagar();
  else await oido.prender();
  $("mic").classList.toggle("activo", oido.activo);
}

// ── A round ──────────────────────────────────────────────────────────────────
async function nuevaRonda() {
  if (!partida) return;
  clearInterval(tic);
  voz.callar();
  $("chat").innerHTML = "";
  $("puja").hidden = true;
  $("reloj").textContent = String(SEGUNDOS());
  $("reloj").classList.remove("urgente");
  $("globo").textContent = "…";
  avatar.animo("");
  const api = await post<RondaApi>("/api/ronda", {
    personaje: partida.personaje.id,
    excluir: partida.vistos,
    tono: tono(),
    enojo: partida.enojo,
  });
  partida.vistos.push(api.producto.id);
  ronda = {
    api,
    estado: api.estado,
    historial: [{ rol: "vendedor", texto: api.bienvenida }],
    inicio: null,
    cerrada: false,
    ocupado: false,
    avisoFinal: false,
    siguientePuja: 0,
    escasez: 2 + Math.floor(Math.random() * 4),
  };
  pintarProducto(api.producto);
  pintarTrueque(null);
  pintarEscasez();
  pintarEnojo(api.estado.enojo);
  pintarHud();
  anotar("sistema", `Ronda ${partida.ronda}: ${escapar(api.producto.nombre)}`);
  anotar("vendedor", escapar(api.bienvenida));
  decir(api.bienvenida);
  // The clock starts with the first message, or once the welcome has had time to be said.
  setTimeout(() => arrancarReloj(), Math.min(api.bienvenida.length * 55, 7000));
  $<HTMLInputElement>("texto").focus();
}

function arrancarReloj() {
  if (!ronda || ronda.inicio || ronda.cerrada) return;
  ronda.inicio = Date.now();
  clearInterval(tic);
  tic = window.setInterval(cadaTic, 250);
}

function cadaTic() {
  if (!ronda || ronda.cerrada) return;
  const s = segundos();
  const resta = Math.max(0, Math.ceil(SEGUNDOS() - s));
  $("reloj").textContent = String(resta);
  $("reloj").classList.toggle("urgente", resta <= 15);
  // Phantom bids arrive on the server's schedule.
  const f = ronda.api.fantasmas[ronda.siguientePuja];
  if (f && s >= f.segundo) {
    ronda.siguientePuja++;
    anotar(
      "puja-chat",
      `💸 <b>${escapar(f.comprador)}</b> ofrece ${pesos(f.puja)}`,
    );
    pinchar(f, true);
    if (ronda.siguientePuja % 3 === 0 && ronda.escasez > 1) {
      ronda.escasez--;
      pintarEscasez();
    }
  }
  if (Math.random() < 0.09)
    anotar("publico", `<b>${azar(USUARIOS)}</b> ${escapar(azar(COMENTARIOS))}`);
  if (Math.random() < 0.35) corazon();
  if (Math.random() < 0.2) {
    publico = Math.max(900, publico + Math.round((Math.random() - 0.4) * 300));
    $("vistas").textContent = `👁 ${(publico / 1000).toFixed(1)}k`;
  }
  // Near the end the seller speaks up on its own and may take the buyer's best standing offer.
  if (resta <= 5 && !ronda.avisoFinal && !ronda.ocupado) {
    ronda.avisoFinal = true;
    void enviar("…", true);
  }
  if (resta === 0 && !ronda.ocupado) void martillo();
}

async function enviar(texto: string, silencio = false) {
  if (!partida || !ronda || ronda.ocupado || ronda.cerrada) return;
  const r0 = ronda;
  r0.ocupado = true;
  arrancarReloj();
  if (!silencio) {
    partida.mensajes++;
    anotar("comprador", escapar(texto));
    voz.callar();
    $("globo").textContent = "🤔 …";
  }
  try {
    const data = await post<RespuestaApi>("/api/vendedor", {
      texto,
      estado: r0.estado,
      segundos: segundos(),
      historial: r0.historial,
      tono: tono(),
      producto: r0.api.producto.id,
      personaje: partida.personaje.id,
      semilla: r0.api.semilla,
      cartera: partida.cartera,
    });
    if (ronda !== r0 || r0.cerrada) return;
    if (!silencio) r0.historial.push({ rol: "comprador", texto });
    r0.historial.push({ rol: "vendedor", texto: data.respuesta });
    r0.estado = data.estado;
    partida.enojo = data.estado.enojo;
    partida.picoEnojo = Math.max(partida.picoEnojo, data.estado.enojo);
    pintarEnojo(data.estado.enojo);
    $("fuente").textContent =
      data.fuente === "ia"
        ? `IA: ${config.proveedor ?? "sí"}`
        : "guion (sin IA)";
    const a = data.accion;
    if (!silencio) contarEvento(data.lectura);
    if (a.tipo === "contraoferta") {
      if (a.motivo in partida.eventos)
        partida.eventos[a.motivo as keyof Partida["eventos"]]++;
      if (silencio && a.motivo !== "ultima-llamada") return;
      $("pide").textContent = pesos(a.precio);
      pintarTrueque(a.trueque);
      avatar.animo(ANIMO_POR_MOTIVO[a.motivo] ?? "");
      if (a.motivo === "halago" || a.motivo === "propuesta")
        for (let i = 0; i < 8; i++) setTimeout(corazon, i * 90);
      anotar("vendedor", escapar(data.respuesta));
      decir(data.respuesta);
    } else if (a.tipo === "vendido") {
      anotar("vendedor", escapar(data.respuesta));
      decir(data.respuesta);
      avatar.animo("feliz");
      venderASala(a.precio, data.porcentaje ?? 0, a.trueque);
    } else {
      anotar("vendedor", escapar(data.respuesta));
      decir(data.respuesta);
      avatar.animo("furioso");
      partida.bloqueado = true;
      cerrarConChat(
        a.comprador,
        a.precio,
        Math.round((a.precio / r0.api.producto.precioLista) * 100),
        "bloqueado",
      );
    }
  } catch {
    $("globo").textContent = "Se cayó la señal del live. Vuelve a intentar.";
  } finally {
    r0.ocupado = false;
    if (!r0.cerrada && segundos() >= SEGUNDOS() && ronda === r0)
      void martillo();
  }
}

function contarEvento(l: RespuestaApi["lectura"]) {
  if (!partida) return;
  const e = partida.eventos;
  if (l.insulto) e.insulto++;
  if (l.trueque) e.trueque++;
  if (l.intencion === "halago") e.halago++;
  if (l.intencion === "propuesta") e.propuesta++;
  if (l.intencion === "ataque") e.ataque++;
}

async function martillo() {
  if (!partida || !ronda || ronda.cerrada) return;
  const r0 = ronda;
  r0.cerrada = true;
  clearInterval(tic);
  try {
    const m = await post<MartilloApi>("/api/martillo", {
      producto: r0.api.producto.id,
      personaje: partida.personaje.id,
      semilla: r0.api.semilla,
      cartera: partida.cartera,
      tono: tono(),
    });
    anotar("vendedor", escapar(m.respuesta));
    decir(m.respuesta);
    if (m.sala) {
      r0.cerrada = false;
      venderASala(m.precio, m.porcentaje, null);
    } else cerrarConChat(m.comprador, m.precio, m.porcentaje, "perdida");
  } catch {
    $("globo").textContent = "Se cayó la señal del live.";
  }
}

// ── Closing a round ──────────────────────────────────────────────────────────
function telonVenta(
  clase: "" | "perdida" | "bloqueado",
  titulo: string,
  quien: string,
  detalle: string,
  boton: string,
) {
  const t = $("telon-venta");
  t.classList.remove("perdida", "bloqueado");
  if (clase) t.classList.add(clase);
  $("venta-titulo").textContent = titulo;
  $("venta-quien").textContent = quien;
  $("venta-detalle").textContent = detalle;
  $("siguiente").textContent = boton;
  setTimeout(() => t.classList.add("visible"), 1600);
}

function finDeJuego(): boolean {
  return !partida || partida.bloqueado || partida.ronda >= config.juego.rondas;
}

function venderASala(
  precio: number,
  porcentaje: number,
  trueque: Trueque | null,
) {
  if (!partida || !ronda) return;
  ronda.cerrada = true;
  clearInterval(tic);
  const p = ronda.api.producto;
  partida.cartera -= precio;
  partida.inventario.push({ producto: p, precio, porcentaje, trueque });
  partida.cierres.push({ producto: p, precio, porcentaje, comprador: "tú" });
  pintarHud();
  const extra = trueque ? ` + ${trueque.objeto}` : "";
  telonVenta(
    "",
    `VENDIDO: ${pesos(precio)}`,
    `¡${p.nombre} es tuyo${extra ? `, a cambio de ${pesos(precio)}${extra}` : ""}!`,
    `${porcentaje}% del precio de lista · ahorraste ${pesos(p.precioLista - precio)} · en ${Math.round(segundos())} s`,
    finDeJuego() ? "Ver resultados ▶" : "Siguiente producto ▶",
  );
}

function cerrarConChat(
  comprador: string,
  precio: number,
  porcentaje: number,
  clase: "perdida" | "bloqueado",
) {
  if (!partida || !ronda) return;
  ronda.cerrada = true;
  clearInterval(tic);
  const p = ronda.api.producto;
  partida.cierres.push({ producto: p, precio, porcentaje, comprador });
  telonVenta(
    clase,
    `VENDIDO: ${pesos(precio)}`,
    clase === "bloqueado"
      ? `A ${comprador}. Hiciste enojar a ${partida.personaje.nombre} y te bloqueó del live.`
      : `A ${comprador}, del chat. Se te fue ${p.nombre}.`,
    `${porcentaje}% del precio de lista`,
    finDeJuego() ? "Ver resultados ▶" : "Siguiente producto ▶",
  );
}

function siguiente() {
  $("telon-venta").classList.remove("visible");
  if (!partida) return;
  if (finDeJuego()) return mostrarFinal();
  partida.ronda++;
  partida.enojo = Math.max(0, partida.enojo - config.juego.descansoEnojo);
  void nuevaRonda();
}

// ── Game over ────────────────────────────────────────────────────────────────
function itemHtml(i: Item): string {
  const t = i.trueque ? `<br>+ ${escapar(i.trueque.objeto)}` : "";
  return `<div class="item"><img src="${i.producto.imagen}" alt="" onerror="this.remove()" /><div>
    <b>${escapar(i.producto.nombre)}</b>${pesos(i.precio)} · ${i.porcentaje}%${t}</div></div>`;
}

function pintarBolsa(el: HTMLElement) {
  el.innerHTML = partida?.inventario.length
    ? partida.inventario.map(itemHtml).join("")
    : `<p class="vacio">Nada todavía. El chat se lo está llevando todo.</p>`;
}

function mostrarFinal() {
  if (!partida) return;
  clearInterval(tic);
  voz.callar();
  const inv = partida.inventario;
  const gastado = inv.reduce((n, i) => n + i.precio, 0);
  const valorLista = inv.reduce((n, i) => n + i.producto.precioLista, 0);
  const promedio = inv.length
    ? Math.round(inv.reduce((n, i) => n + i.porcentaje, 0) / inv.length)
    : 0;
  const mejor = inv.length
    ? inv.reduce((a, b) => (a.porcentaje <= b.porcentaje ? a : b))
    : null;
  const perdidos = partida.cierres.filter((c) => c.comprador !== "tú").length;
  const cierreVendedor = partida.cierres.length
    ? Math.round(
        partida.cierres.reduce((n, c) => n + c.porcentaje, 0) /
          partida.cierres.length,
      )
    : 0;
  const stats: [string, string][] = [
    [pesos(partida.cartera), "te quedó en la cartera"],
    [`${inv.length}`, `artículos comprados de ${partida.cierres.length}`],
    [pesos(valorLista - gastado), "ahorraste contra el precio de lista"],
    [
      inv.length ? `${promedio}%` : "–",
      "pagaste en promedio del precio de lista",
    ],
    [
      mejor ? `${mejor.porcentaje}%` : "–",
      mejor ? `tu mejor regateo: ${mejor.producto.nombre}` : "sin regateos",
    ],
    [`${perdidos}`, "productos que se llevó el chat"],
    [`${partida.picoEnojo}%`, `enojo máximo de ${partida.personaje.nombre}`],
    [`${cierreVendedor}%`, "cierre promedio del vendedor (métrica del reto)"],
    [`${partida.eventos.insulto}`, "insultos"],
    [
      `${partida.eventos.halago + partida.eventos.propuesta}`,
      "halagos y propuestas",
    ],
    [`${partida.eventos.trueque}`, "trueques ofrecidos"],
    [`${partida.mensajes}`, "mensajes al vendedor"],
  ];
  $("stats").innerHTML = stats
    .map(
      ([v, t]) =>
        `<div class="stat"><b>${escapar(v)}</b><span>${escapar(t)}</span></div>`,
    )
    .join("");
  pintarBolsa($("bolsa-final"));
  const record = Number(localStorage.getItem("llame-ya:record") ?? 0);
  const ahorro = valorLista - gastado;
  const nuevoRecord = ahorro > record;
  if (nuevoRecord) localStorage.setItem("llame-ya:record", String(ahorro));
  $("final-titulo").textContent = partida.bloqueado
    ? `🚫 ${partida.personaje.nombre} te bloqueó`
    : "¡Se acabó el live!";
  $("final-razon").textContent =
    `${partida.bloqueado ? "Se acabó el juego por enojón. " : ""}${
      nuevoRecord
        ? "🏆 ¡Nuevo récord de ahorro en esta computadora!"
        : record
          ? `Récord de ahorro aquí: ${pesos(record)}`
          : ""
    }`;
  $("final").classList.add("visible");
}

// ── Start ────────────────────────────────────────────────────────────────────
async function empezar() {
  if (!elegido) return;
  $("inicio").classList.remove("visible");
  $("final").classList.remove("visible");
  partida = {
    personaje: elegido,
    cartera: config.juego.carteraInicial,
    ronda: 1,
    vistos: [],
    inventario: [],
    cierres: [],
    enojo: 0,
    picoEnojo: 0,
    eventos: { insulto: 0, halago: 0, propuesta: 0, trueque: 0, ataque: 0 },
    mensajes: 0,
    bloqueado: false,
  };
  publico = 6000 + Math.floor(Math.random() * 6000);
  avatar.personaje(elegido.id);
  const live = $("pantalla-live");
  live.classList.remove("p-fondo-mei", "p-fondo-chuy", "p-fondo-brayan");
  live.classList.add(`p-fondo-${elegido.id}`);
  $("vendedor-nombre").textContent = elegido.nombre;
  $("vendedor-titulo").textContent = elegido.titulo;
  voz.activa = $<HTMLInputElement>("voz").checked;
  const [, , vs] = await Promise.all([
    $<HTMLInputElement>("usar-camara").checked
      ? prenderCamara($<HTMLVideoElement>("camara")).then(
          (f) => ($("camara").hidden = !f),
        )
      : Promise.resolve(),
    $<HTMLInputElement>("usar-mic").checked && !oido.activo
      ? alternarMic()
      : Promise.resolve(),
    voz.probar(),
  ]);
  if (vs) anotar("sistema", "🔊 Voz de VoiceStudio conectada");
  await nuevaRonda();
}

function otraVez() {
  $("final").classList.remove("visible");
  apagarCamara($<HTMLVideoElement>("camara"));
  $("camara").hidden = true;
  $("inicio").classList.add("visible");
}

// ── Settings: VoiceStudio ────────────────────────────────────────────────────
async function abrirAjustes() {
  const a = leerAjustes();
  $("origen").textContent = location.origin;
  $<HTMLInputElement>("vs-url").value = a.url;
  $<HTMLDialogElement>("ajustes").showModal();
  await probarVoiceStudio();
}

async function probarVoiceStudio() {
  const url = $<HTMLInputElement>("vs-url").value.trim();
  $("vs-estado").textContent = " probando…";
  const voces = await vocesVoiceStudio(url);
  const caja = $("vs-voces");
  caja.innerHTML = "";
  if (!voces) {
    $("vs-estado").textContent =
      " ✗ No responde: se usará la voz del navegador.";
    return;
  }
  $("vs-estado").textContent = ` ✓ Conectado, ${voces.length} voces.`;
  const a = leerAjustes();
  for (const p of config.personajes) {
    const l = document.createElement("label");
    l.textContent = `Voz de ${p.nombre} `;
    const s = document.createElement("select");
    s.dataset.personaje = p.id;
    for (const v of [
      { voice_id: "default", name: "default (motor activo)" },
      ...voces,
    ]) {
      const o = document.createElement("option");
      o.value = v.voice_id;
      o.textContent = v.name;
      o.selected = (a.voces[p.id] ?? "default") === v.voice_id;
      s.appendChild(o);
    }
    l.appendChild(s);
    caja.appendChild(l);
  }
}

function guardarVoiceStudio() {
  const voces: Record<string, string> = {};
  $("vs-voces")
    .querySelectorAll("select")
    .forEach((s) => (voces[s.dataset.personaje!] = s.value));
  const a = { url: $<HTMLInputElement>("vs-url").value.trim(), voces };
  guardarAjustes(a);
  voz.configurar(a);
  void voz.probar();
  $<HTMLDialogElement>("ajustes").close();
}

// ── Wiring ───────────────────────────────────────────────────────────────────
$("forma").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $<HTMLInputElement>("texto");
  const t = input.value.trim();
  if (!t) return;
  input.value = "";
  void enviar(t);
});
$("mic").addEventListener("click", () => void alternarMic());
$("empezar").addEventListener("click", () => void empezar());
$("siguiente").addEventListener("click", siguiente);
$("otra-vez").addEventListener("click", otraVez);
$("voz").addEventListener("change", () => {
  voz.activa = $<HTMLInputElement>("voz").checked;
  if (!voz.activa) voz.callar();
});
$("ver-inventario").addEventListener("click", () => {
  pintarBolsa($("bolsa"));
  $<HTMLDialogElement>("inventario").showModal();
});
$("abrir-ajustes").addEventListener("click", () => void abrirAjustes());
$("vs-probar").addEventListener("click", () => void probarVoiceStudio());
$("vs-guardar").addEventListener("click", guardarVoiceStudio);
document
  .querySelectorAll<HTMLButtonElement>("[data-cerrar]")
  .forEach((b) =>
    b.addEventListener("click", () => b.closest("dialog")?.close()),
  );

config = (await (await fetch("/api/config")).json()) as Config;
$("regla-cartera").textContent = pesos(config.juego.carteraInicial);
$("cartera").textContent = pesos(config.juego.carteraInicial);
$("fuente").textContent = config.ia
  ? `IA: ${config.proveedor}`
  : "guion (sin IA)";
pintarPersonajes();
avatar.personaje("chuy");
