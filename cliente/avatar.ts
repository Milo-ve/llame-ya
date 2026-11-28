// The animated seller: one SVG, three looks. CSS shows the parts of the chosen seller
// (.p-chuy, .p-mei, .p-brayan) and the moods (.hablando, .enojado, .furioso, .feliz…).

export const AVATAR_SVG = `
<svg class="avatar" viewBox="0 0 300 300" role="img" aria-label="Vendedor animado">
  <defs>
    <pattern id="cuadros" width="16" height="16" patternUnits="userSpaceOnUse">
      <rect width="8" height="8" fill="#000" /><rect x="8" y="8" width="8" height="8" fill="#000" />
    </pattern>
    <pattern id="rejilla" width="4" height="4" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#888" /></pattern>
  </defs>
  <g class="cuerpo">
    <!-- Brayan's hood, behind the neck -->
    <path class="solo-brayan" d="M88 222 Q150 170 212 222 Q150 205 88 222 Z" fill="var(--traje-oscuro)" />
    <path d="M40 300 Q46 214 150 206 Q254 214 260 300 Z" fill="var(--traje)" />
    <path class="solo-chuy" d="M40 300 Q46 214 150 206 Q254 214 260 300 Z" fill="url(#cuadros)" opacity=".35" />
    <!-- Chuy: shirt, tie and lapels -->
    <g class="solo-chuy">
      <path d="M118 210 L150 268 L182 210 Z" fill="#fff" />
      <path d="M142 214 L158 214 L163 262 L150 280 L137 262 Z" fill="#ffd400" />
      <path d="M118 210 L150 268 L132 300 L96 300 Z" fill="#a20d25" />
      <path d="M182 210 L150 268 L168 300 L204 300 Z" fill="#a20d25" />
    </g>
    <!-- Mei: blazer lapels and top -->
    <g class="solo-mei">
      <path d="M124 210 L150 250 L176 210 Z" fill="#111" />
      <path d="M124 210 L150 250 L130 300 L100 300 Z" fill="var(--traje-oscuro)" />
      <path d="M176 210 L150 250 L170 300 L200 300 Z" fill="var(--traje-oscuro)" />
      <circle cx="150" cy="232" r="5" fill="#ffd400" />
    </g>
    <!-- Brayan: hoodie strings and gold chain -->
    <g class="solo-brayan">
      <path d="M136 214 L132 262 M164 214 L168 262" stroke="#b6ff3b" stroke-width="5" stroke-linecap="round" />
      <path d="M118 214 Q150 262 182 214" stroke="#ffd400" stroke-width="6" fill="none" />
      <circle cx="150" cy="240" r="9" fill="#ffd400" />
    </g>
    <!-- right arm with the microphone (Mei wears a headset instead) -->
    <g>
      <path d="M228 232 Q262 228 254 178" stroke="var(--traje)" stroke-width="30" fill="none" stroke-linecap="round" />
      <circle cx="252" cy="174" r="15" fill="var(--piel)" class="cara" />
      <g class="sin-mei">
        <line x1="252" y1="168" x2="245" y2="126" stroke="#222" stroke-width="11" stroke-linecap="round" />
        <circle cx="244" cy="116" r="15" fill="#444" /><circle cx="244" cy="116" r="15" fill="url(#rejilla)" />
      </g>
      <g class="solo-mei">
        <rect x="236" y="120" width="34" height="56" rx="6" fill="#222" />
        <rect x="240" y="125" width="26" height="44" rx="3" fill="#ff3d7f" />
      </g>
    </g>
    <!-- left arm (gestures) -->
    <g class="brazo-izq">
      <path d="M74 236 Q30 232 26 186" stroke="var(--traje)" stroke-width="30" fill="none" stroke-linecap="round" />
      <circle cx="26" cy="178" r="16" fill="var(--piel)" class="cara" />
      <path d="M18 170 l-6 -14 M26 166 l-1 -16 M34 168 l5 -14" stroke="var(--piel)" stroke-width="7" stroke-linecap="round" />
    </g>
    <!-- head -->
    <g class="cabeza">
      <path class="solo-mei" d="M86 112 Q80 200 104 214 L196 214 Q220 200 214 112 Z" fill="#141414" />
      <rect x="134" y="176" width="32" height="34" fill="var(--piel)" class="cara" />
      <ellipse cx="96" cy="122" rx="12" ry="18" fill="var(--piel)" class="cara" />
      <ellipse cx="204" cy="122" rx="12" ry="18" fill="var(--piel)" class="cara" />
      <ellipse cx="150" cy="120" rx="56" ry="68" fill="var(--piel)" class="cara" />
      <!-- Chuy's pompadour -->
      <g class="solo-chuy">
        <path d="M92 104 Q86 40 150 34 Q222 30 210 98 Q200 66 168 64 Q182 50 150 52 Q120 52 128 66 Q100 70 92 104 Z" fill="#1a1a1a" />
        <path d="M126 46 Q150 22 186 40" stroke="#555" stroke-width="3" fill="none" />
      </g>
      <!-- Mei's hair with a high bun, earrings -->
      <g class="solo-mei">
        <circle cx="150" cy="34" r="24" fill="#141414" />
        <path d="M92 112 Q88 50 150 50 Q214 50 208 112 Q196 76 150 74 Q106 76 92 112 Z" fill="#141414" />
        <rect x="128" y="26" width="44" height="6" rx="3" fill="#ff3d7f" />
        <circle cx="96" cy="146" r="6" fill="#ffd400" /><circle cx="204" cy="146" r="6" fill="#ffd400" />
      </g>
      <!-- Brayan's backwards cap and earring -->
      <g class="solo-brayan">
        <path d="M94 100 Q92 50 150 46 Q210 50 206 100 Z" fill="#e3172f" />
        <path d="M94 96 Q60 92 52 108 Q80 112 96 104 Z" fill="#111" />
        <rect x="120" y="54" width="60" height="8" rx="4" fill="#fff" opacity=".85" />
        <circle cx="204" cy="140" r="4" fill="#d9e2ff" />
      </g>
      <!-- eyebrows -->
      <rect class="ceja ceja-izq" x="112" y="90" width="28" height="7" rx="3" fill="#1a1a1a" />
      <rect class="ceja ceja-der" x="160" y="90" width="28" height="7" rx="3" fill="#1a1a1a" />
      <!-- eyes -->
      <ellipse cx="126" cy="112" rx="12" ry="10" fill="#fff" />
      <ellipse cx="174" cy="112" rx="12" ry="10" fill="#fff" />
      <circle class="pupila" cx="128" cy="113" r="5" fill="#2b1a0f" />
      <circle class="pupila" cx="176" cy="113" r="5" fill="#2b1a0f" />
      <path class="solo-mei" d="M112 104 l-6 -4 M140 104 l6 -4 M160 104 l-6 -4 M188 104 l6 -4" stroke="#141414" stroke-width="3" />
      <rect class="parpado parpado-izq" x="113" y="101" width="26" height="22" rx="10" fill="var(--piel)" />
      <rect class="parpado parpado-der" x="161" y="101" width="26" height="22" rx="10" fill="var(--piel)" />
      <!-- nose -->
      <path d="M150 116 Q140 140 146 146 Q152 150 158 145" stroke="var(--nariz)" stroke-width="4" fill="none" stroke-linecap="round" />
      <!-- mouth (scaled by JS while talking) -->
      <g class="boca">
        <ellipse cx="150" cy="166" rx="22" ry="16" fill="#5a0f14" />
        <ellipse cx="150" cy="174" rx="12" ry="6" fill="#d9475a" />
        <rect x="140" y="151" width="20" height="6" rx="2" fill="#fff" />
        <rect class="solo-chuy" x="156" y="151" width="6" height="6" rx="1" fill="#ffd400" />
      </g>
      <path class="solo-mei" d="M128 160 Q150 152 172 160" stroke="#d6204e" stroke-width="5" fill="none" stroke-linecap="round" />
      <!-- Chuy's mustache, Brayan's goatee -->
      <path class="solo-chuy" d="M150 150 Q128 140 108 158 Q118 160 124 166 Q138 156 150 160 Q162 156 176 166 Q182 160 192 158 Q172 140 150 150 Z" fill="#1a1a1a" />
      <path class="solo-brayan" d="M138 184 Q150 196 162 184 Q150 188 138 184 Z" fill="#1a1a1a" />
      <!-- Mei's headset -->
      <path class="solo-mei" d="M96 120 Q100 168 130 170" stroke="#222" stroke-width="4" fill="none" />
      <circle class="solo-mei" cx="132" cy="170" r="5" fill="#222" />
      <!-- sweat and steam -->
      <path class="gota" d="M206 84 Q200 98 206 102 Q212 98 206 84 Z" fill="#7fd3ff" />
      <g class="vapor">
        <path d="M90 60 q-10 -14 0 -28 q10 -14 0 -28" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" />
        <path d="M210 60 q10 -14 0 -28 q-10 -14 0 -28" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" />
      </g>
    </g>
  </g>
</svg>`;

export type Animo =
  "" | "feliz" | "enojado" | "furioso" | "picaro" | "urgente" | "enamorado";
const ANIMOS: Animo[] = [
  "feliz",
  "enojado",
  "furioso",
  "picaro",
  "urgente",
  "enamorado",
];

export class Avatar {
  private svg: SVGSVGElement;
  private boca: SVGGElement;
  private raf = 0;

  constructor(contenedor: HTMLElement) {
    contenedor.innerHTML = AVATAR_SVG;
    this.svg = contenedor.querySelector("svg")!;
    this.boca = this.svg.querySelector(".boca")!;
  }

  personaje(id: string) {
    this.svg.classList.remove("p-chuy", "p-mei", "p-brayan");
    this.svg.classList.add(`p-${id}`);
  }

  animo(a: Animo) {
    this.svg.classList.remove(...ANIMOS);
    if (a) this.svg.classList.add(a);
  }

  /** Anger shows on the face even when no mood is set. */
  enojo(nivel: number) {
    this.svg.classList.toggle("molesto", nivel >= 50);
    this.svg.classList.toggle("rojo", nivel >= 75);
  }

  escuchando(si: boolean) {
    this.svg.classList.toggle("escuchando", si);
  }

  hablar(activo: boolean) {
    cancelAnimationFrame(this.raf);
    this.svg.classList.toggle("hablando", activo);
    if (!activo) {
      this.boca.style.transform = "scaleY(.15)";
      return;
    }
    const t0 = performance.now();
    const paso = (t: number) => {
      const s = (t - t0) / 1000;
      const abierto =
        0.2 + Math.abs(Math.sin(s * 17)) * 0.6 + Math.random() * 0.2;
      this.boca.style.transform = `scaleY(${abierto.toFixed(2)})`;
      this.raf = requestAnimationFrame(paso);
    };
    this.raf = requestAnimationFrame(paso);
  }
}
