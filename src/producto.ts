// The catalog. Every product is invented (see ingredientes/catalogo.md); this file is the one
// place for their data. Each round sells one of them at random, like a TikTok Live product rotation.

export interface Producto {
  id: string;
  nombre: string;
  lema: string;
  precioLista: number;
  moneda: "MXN";
  emoji: string;
  /** Generated image under public/img/productos/; the store shows the emoji if it fails to load. */
  imagen: string;
  detalles: string[];
}

const p = (
  id: string,
  nombre: string,
  precioLista: number,
  emoji: string,
  lema: string,
  detalles: string[],
): Producto => ({
  id,
  nombre,
  lema,
  precioLista,
  moneda: "MXN",
  emoji,
  imagen: `/img/productos/${id}.webp`,
  detalles,
});

export const CATALOGO: Producto[] = [
  p(
    "aire-potosino",
    "Aire Potosino Enlatado",
    1000,
    "🥫",
    "Respira el Altiplano donde estés",
    [
      "Aire de Real de Catorce, cosechado al amanecer",
      "Lata de 330 ml con abre fácil",
      "Garantía total: si no te gusta, te devolvemos el aire",
    ],
  ),
  p(
    "piedra-wifi",
    "Piedra Mascota con WiFi",
    1200,
    "🪨",
    "No come, no ladra y comparte internet",
    [
      "Señal de 3G cuando está de buenas",
      "Incluye correa y certificado de adopción",
      "Nunca se escapa (lo intentamos)",
    ],
  ),
  p(
    "ring-light-ex",
    "Ring Light para Stalkear a tu Ex",
    850,
    "💡",
    "Luz perfecta para videollamadas que nunca vas a hacer",
    [
      "Tres tonos: despechado, superado y 'ya ni me acuerdo'",
      "Tripié que aguanta tu celular y tu dignidad",
      "Modo nocturno para las 3 am",
    ],
  ),
  p(
    "faja-ego",
    "Faja Reductora de Ego",
    650,
    "🩱",
    "Baja tres tallas de soberbia en una semana",
    [
      "Ideal para cuñados que saben de todo",
      "Material transpirable y humilde",
      "Talla única: la del orgullo",
    ],
  ),
  p(
    "selladora-relaciones",
    "Selladora que Sella Bolsas y Relaciones",
    780,
    "🔥",
    "Sella el pan, el café y el amor",
    [
      "Calienta en 3 segundos, como tu ex",
      "Incluye 50 bolsas y 1 terapia de pareja",
      "Funciona con USB y con fe",
    ],
  ),
  p(
    "tupper-anti-tia",
    "Tupper con Alarma Anti-Tía",
    540,
    "🚨",
    "Suena si tu tía intenta no devolverlo",
    [
      "Alarma de 110 decibeles con voz de mamá",
      "GPS integrado para rastrear el recalentado",
      "Apto para microondas y para chantajes",
    ],
  ),
  p(
    "cobija-whatsapp",
    "Cobija con Mangas Anti-Grupo-Familiar",
    890,
    "🛌",
    "Te tapa del frío y de los audios de 8 minutos",
    [
      "Silencia notificaciones con solo abrazarla",
      "Bolsillo para el celular volteado",
      "Bordado: 'Visto a las 9:02'",
    ],
  ),
  p(
    "lentes-lunes",
    "Lentes que Hacen que el Lunes Parezca Viernes",
    1500,
    "🕶️",
    "Ve la vida con 40% más de quincena",
    [
      "Filtro anti-junta de las 8 am",
      "Protección UV y anti-jefe",
      "Efecto secundario: ganas de un taco",
    ],
  ),
  p(
    "organizador-pendientes",
    "Organizador de Pendientes de la Vida",
    420,
    "🗂️",
    "Seis compartimentos para todo lo que no vas a hacer",
    [
      "Cajones: 'ahorita', 'luego', 'mañana' y 'nunca'",
      "Incluye pendiente de ir al gimnasio",
      "Etiquetas para culpar a Mercurio retrógrado",
    ],
  ),
  p(
    "perfume-pastor",
    "Perfume Eau de Taco al Pastor",
    1350,
    "🌮",
    "Huele a madrugada, piña y decisiones dudosas",
    [
      "Notas de salida: cebolla y cilantro",
      "Notas de fondo: trompo de 3 am",
      "Atrae perros y amigos del after",
    ],
  ),
  p(
    "bocina-abuelita",
    "Bocina Inteligente con Voz de Abuelita",
    1900,
    "🔊",
    "¿Ya comiste? Ponte un suéter. ¿Y la novia?",
    [
      "Te recuerda tomar agua y casarte",
      "Pone boleros a todo volumen sin que se lo pidas",
      "Modo chancla: apaga la consola a las 10",
    ],
  ),
  p(
    "silla-flojera",
    "Silla Gamer con Modo Flojera Extrema",
    2500,
    "🪑",
    "Reclinable hasta perder la ambición",
    [
      "Portavasos para tres refrescos",
      "Hielera bajo el asiento",
      "Se mueve sola al refri (próximamente)",
    ],
  ),
  p(
    "cargador-lunar",
    "Cargador Solar que Funciona de Noche",
    600,
    "🌙",
    "Según el vendedor, carga con la luz de la luna",
    [
      "Panel con tecnología de la esperanza",
      "Carga al 100% en 7 a 9 lunas llenas",
      "Garantía de 3 eclipses",
    ],
  ),
  p(
    "tenis-huir",
    "Tenis para Huir de Compromisos",
    1700,
    "👟",
    "Del bautizo a la puerta en 4 segundos",
    [
      "Suela antiderrapante para salidas sin despedirse",
      "Modo silencio para escapar de la boda",
      "Incluye excusa grabada: 'se me ponchó una llanta'",
    ],
  ),
  p(
    "botella-lagrimas",
    "Botella Térmica para Lágrimas de Lunes",
    480,
    "💧",
    "Mantiene tus lágrimas frías hasta el viernes",
    [
      "Capacidad: una junta de presupuesto",
      "Libre de BPA y de esperanza",
      "Tapa a prueba de chismosos",
    ],
  ),
  p(
    "kit-chisme",
    "Kit de Chisme Profesional",
    720,
    "👂",
    "Vaso para pegar a la pared y oreja amplificada",
    [
      "Escucha a través de 3 paredes de block",
      "Libreta para apuntar quién dijo qué",
      "Incluye cara de 'yo no fui'",
    ],
  ),
  p(
    "pantunflas-trapeadoras",
    "Pantunflas Trapeadoras Turbo",
    560,
    "🧹",
    "Limpias la casa mientras huyes de la limpieza",
    [
      "Microfibra que atrapa polvo y dramas",
      "Modo patinaje para pasillos largos",
      "Tu mamá ya no te va a decir nada",
    ],
  ),
  p(
    "espejo-porras",
    "Espejo que Te Echa Porras (y Carrilla)",
    990,
    "🪞",
    "Te dice guapo… la mitad de las veces",
    [
      "300 frases de ánimo y 300 de burla",
      "Luz LED de autoestima",
      "Botón de 'ya cállate'",
    ],
  ),
  p(
    "llavero-perdido",
    "Llavero que Se Pierde Solo",
    350,
    "🔑",
    "Para que ya no tengas que perderlo tú",
    [
      "Tecnología de autodesaparición",
      "Aparece en la bolsa del pantalón que ya lavaste",
      "Incluye silbato que tampoco encontrarás",
    ],
  ),
  p(
    "almohada-novio",
    "Almohada Brazo de Novio con Excusas",
    1100,
    "🛏️",
    "Te abraza y te dice que mañana sí te llama",
    [
      "Siete excusas pregrabadas",
      "Ronca a volumen ajustable",
      "Nunca deja visto",
    ],
  ),
  p(
    "reloj-ahorita",
    "Reloj Mexicano que Solo Marca 'Ahorita'",
    1250,
    "⌚",
    "Puntualidad a la mexicana garantizada",
    [
      "Manecillas: 'ahorita', 'ahoritita' y 'al rato'",
      "Resistente al agua y a las prisas",
      "Alarma que suena 15 minutos tarde",
    ],
  ),
  p(
    "calcetines-gps",
    "Calcetines con GPS Anti-Pérdida",
    460,
    "🧦",
    "Nunca más un calcetín viudo",
    [
      "Rastrea al calcetín que se fue con la lavadora",
      "Notificación cuando se separan",
      "Terapia de pareja para calcetines incluida",
    ],
  ),
  p(
    "foco-gritos",
    "Foco que Prende con Gritos de Mamá",
    680,
    "💡",
    "'¡Apaga esa luz que no somos socios de la CFE!'",
    [
      "Se apaga solo cuando sales del cuarto (y te regaña)",
      "Reconoce 12 gritos de mamá mexicana",
      "Ahorra luz y paciencia",
    ],
  ),
  p(
    "dispensador-botanas",
    "Dispensador de Botanas para Humanos",
    830,
    "🥣",
    "Como el de tu perro, pero con cacahuates japoneses",
    [
      "Sirve botana cada vez que suspiras",
      "Programable para la quincena",
      "Con candado para cuando vas a dieta",
    ],
  ),
];

/** The original test product, used by tests and as the fallback for an unknown id. */
export const PRODUCTO = CATALOGO[0]!;

export function buscarProducto(id: unknown): Producto {
  return CATALOGO.find((x) => x.id === id) ?? PRODUCTO;
}

/** A random product the player has not seen yet this game (any product once all were seen). */
export function productoAlAzar(
  excluir: unknown,
  azar: () => number = Math.random,
): Producto {
  const vistos = new Set(
    Array.isArray(excluir) ? excluir.filter((x) => typeof x === "string") : [],
  );
  const libres = CATALOGO.filter((x) => !vistos.has(x.id));
  const lista = libres.length > 0 ? libres : CATALOGO;
  return lista[Math.floor(azar() * lista.length)] ?? PRODUCTO;
}
