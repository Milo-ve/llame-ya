// The seller's voice. VoiceStudio (local, ElevenLabs-compatible API) when it is running on this
// machine; otherwise the browser's own voice. The store works the same either way.
//
// For a public page to reach VoiceStudio on 127.0.0.1, start VoiceStudio with
// OMNIVOICE_ALLOWED_ORIGINS=<this page's origin>. Chrome may ask once for local network access.

export interface VozNavegador {
  genero: "f" | "m";
  rate: number;
  pitch: number;
}

export interface AjustesVoz {
  url: string;
  /** VoiceStudio voice_id per seller id. */
  voces: Record<string, string>;
}

const CLAVE = "llame-ya:voz";
const TIEMPO_SONDEO_MS = 1200;

export function leerAjustes(): AjustesVoz {
  try {
    const a = JSON.parse(
      localStorage.getItem(CLAVE) ?? "{}",
    ) as Partial<AjustesVoz>;
    return { url: a.url || "http://127.0.0.1:3900", voces: a.voces ?? {} };
  } catch {
    return { url: "http://127.0.0.1:3900", voces: {} };
  }
}

export function guardarAjustes(a: AjustesVoz) {
  localStorage.setItem(CLAVE, JSON.stringify(a));
}

export interface VozVS {
  voice_id: string;
  name: string;
}

/** Lists VoiceStudio voices, or null when it is not reachable from this page. */
export async function vocesVoiceStudio(url: string): Promise<VozVS[] | null> {
  try {
    const r = await fetch(`${url.replace(/\/$/, "")}/elevenlabs/v1/voices`, {
      signal: AbortSignal.timeout(TIEMPO_SONDEO_MS),
    });
    if (!r.ok) return null;
    const data = (await r.json()) as { voices?: VozVS[] };
    return data.voices ?? [];
  } catch {
    return null;
  }
}

/** "$1,200" reads as "1200 pesos"; Chinese stays for the engines that can say it. */
export function paraVoz(texto: string): string {
  return texto
    .replace(/\$([\d,]+)/g, (_, n: string) => `${n.replace(/,/g, "")} pesos`)
    .replace(/["“”]/g, "");
}

export class Voz {
  activa = true;
  voiceStudio = false;
  private audio: HTMLAudioElement | null = null;
  private vocesNavegador: SpeechSynthesisVoice[] = [];
  private turno = 0;
  /** Until this time the microphone should not listen (the room may still echo the voice). */
  sordoHasta = 0;

  constructor(
    private ajustes: AjustesVoz,
    private alHablar: (activo: boolean) => void,
  ) {
    if ("speechSynthesis" in window) {
      const cargar = () => (this.vocesNavegador = speechSynthesis.getVoices());
      cargar();
      speechSynthesis.onvoiceschanged = cargar;
    }
  }

  async probar(): Promise<boolean> {
    this.voiceStudio = (await vocesVoiceStudio(this.ajustes.url)) !== null;
    return this.voiceStudio;
  }

  configurar(a: AjustesVoz) {
    this.ajustes = a;
  }

  hablando(): boolean {
    return (
      (this.audio !== null && !this.audio.paused) ||
      ("speechSynthesis" in window && speechSynthesis.speaking) ||
      Date.now() < this.sordoHasta
    );
  }

  callar() {
    this.turno++;
    if (this.audio) {
      this.audio.pause();
      this.audio = null;
    }
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    this.alHablar(false);
  }

  async decir(texto: string, personaje: string, respaldo: VozNavegador) {
    this.callar();
    const turno = this.turno;
    if (!this.activa) {
      // No sound: still move the mouth for about as long as it would take to say it.
      this.alHablar(true);
      setTimeout(
        () => turno === this.turno && this.alHablar(false),
        Math.min(texto.length * 55, 7000),
      );
      return;
    }
    this.sordoHasta = Date.now() + 2500; // covers the wait before the voice starts
    if (
      this.voiceStudio &&
      (await this.voiceStudioDecir(texto, personaje, turno))
    )
      return;
    if (turno !== this.turno) return;
    this.navegadorDecir(texto, respaldo, turno);
  }

  private async voiceStudioDecir(
    texto: string,
    personaje: string,
    turno: number,
  ): Promise<boolean> {
    const voz = this.ajustes.voces[personaje] || "default";
    try {
      const r = await fetch(
        `${this.ajustes.url.replace(/\/$/, "")}/elevenlabs/v1/text-to-speech/${encodeURIComponent(voz)}?output_format=mp3_44100_128`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            text: paraVoz(texto),
            language_code: "es",
            model_id: "eleven_multilingual_v2",
          }),
          signal: AbortSignal.timeout(8000),
        },
      );
      if (!r.ok) throw new Error(`voicestudio ${r.status}`);
      const url = URL.createObjectURL(await r.blob());
      if (turno !== this.turno) return true;
      const audio = new Audio(url);
      this.audio = audio;
      audio.onplay = () => this.alHablar(true);
      audio.onended = audio.onerror = () => {
        URL.revokeObjectURL(url);
        if (this.audio === audio) this.audio = null;
        this.alHablar(false);
        this.sordoHasta = Date.now() + 450;
      };
      await audio.play();
      return true;
    } catch (e) {
      console.log("VoiceStudio no respondió, uso la voz del navegador:", e);
      return false;
    }
  }

  private elegir(respaldo: VozNavegador): SpeechSynthesisVoice | null {
    const es = this.vocesNavegador.filter((v) =>
      v.lang?.toLowerCase().startsWith("es"),
    );
    const mx = es.filter((v) => /mx|419|us/i.test(v.lang));
    const patron =
      respaldo.genero === "f"
        ? /paulina|m[oó]nica|sabina|paloma|marisol|female|mujer|helena|laura/i
        : /jorge|juan|diego|carlos|pablo|enrique|andr[eé]s|male|hombre/i;
    const de = (l: SpeechSynthesisVoice[]) =>
      l.find((v) => patron.test(v.name));
    return de(mx) || de(es) || mx[0] || es[0] || null;
  }

  private navegadorDecir(texto: string, respaldo: VozNavegador, turno: number) {
    if (!("speechSynthesis" in window)) {
      this.alHablar(true);
      setTimeout(
        () => turno === this.turno && this.alHablar(false),
        Math.min(texto.length * 55, 7000),
      );
      return;
    }
    const u = new SpeechSynthesisUtterance(paraVoz(texto));
    const voz = this.elegir(respaldo);
    u.lang = voz?.lang || "es-MX";
    if (voz) u.voice = voz;
    u.rate = respaldo.rate;
    u.pitch = respaldo.pitch;
    u.onstart = () => this.alHablar(true);
    u.onend = u.onerror = () => {
      if (turno === this.turno) this.alHablar(false);
      this.sordoHasta = Date.now() + 450;
    };
    speechSynthesis.speak(u);
    // Some voices never fire onstart: animate anyway.
    this.alHablar(true);
  }
}
