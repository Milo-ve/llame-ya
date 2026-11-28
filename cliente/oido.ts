// Hands-free listening. The mic stays open; a small voice detector notices when someone starts and
// stops talking, keeps half a second from before the start, and sends the phrase as 16 kHz WAV to
// /api/oir (Whisper on the server). It stays deaf while the seller talks so it does not hear itself.

const VAD = {
  tasa: 16000,
  preRollMs: 500,
  silencioFinMs: 900,
  minVozMs: 350,
  maxFraseMs: 12000,
  umbralMin: 0.012,
  factorRuido: 3,
};

const MENSAJES: Record<string, string> = {
  "muy-corto": "Muy cortito. Dilo completo.",
  "no-se-oyo": "No te entendí. Repítelo más fuerte.",
  "muy-largo": "Ya, ya, no me cuentes tu vida. Más corto.",
  "sin-ia-de-voz": "El oído no está conectado. Escríbele.",
};

export interface Eventos {
  /** True while the microphone must not listen (seller talking, reply on its way, round over). */
  sordo(): boolean;
  aviso(texto: string): void;
  nivel(porcentaje: number, voz: boolean): void;
  escuchando(si: boolean): void;
  frase(texto: string): Promise<void>;
}

function reducirA16k(entrada: Float32Array, tasaOrigen: number): Float32Array {
  const r = tasaOrigen / VAD.tasa;
  const n = Math.floor(entrada.length / r);
  const salida = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = Math.floor(i * r);
    const b = Math.min(Math.floor((i + 1) * r), entrada.length);
    let suma = 0;
    for (let j = a; j < b; j++) suma += entrada[j]!;
    salida[i] = suma / Math.max(1, b - a);
  }
  return salida;
}

function aWav(trozos: Float32Array[]): Blob {
  const total = trozos.reduce((n, t) => n + t.length, 0);
  const buf = new ArrayBuffer(44 + total * 2);
  const v = new DataView(buf);
  const txt = (o: number, s: string) =>
    [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  txt(0, "RIFF");
  v.setUint32(4, 36 + total * 2, true);
  txt(8, "WAVE");
  txt(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, VAD.tasa, true);
  v.setUint32(28, VAD.tasa * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  txt(36, "data");
  v.setUint32(40, total * 2, true);
  let o = 44;
  for (const t of trozos)
    for (const x of t) {
      v.setInt16(o, Math.max(-1, Math.min(1, x)) * 0x7fff, true);
      o += 2;
    }
  return new Blob([buf], { type: "audio/wav" });
}

export class Oido {
  activo = false;
  private ctx: AudioContext | null = null;
  private flujo: MediaStream | null = null;
  private ruido = 0.01;
  private estado: "esperando" | "grabando" | "mandando" = "esperando";
  private preRoll: Float32Array[] = [];
  private frase: Float32Array[] = [];
  private vozMs = 0;
  private silencioMs = 0;
  private fraseMs = 0;

  constructor(private ev: Eventos) {}

  async prender(): Promise<boolean> {
    if (!navigator.mediaDevices?.getUserMedia) {
      this.ev.aviso("Este navegador no deja usar el micrófono. Escríbele.");
      return false;
    }
    try {
      this.flujo ??= await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
    } catch (e) {
      this.ev.aviso(
        (e as DOMException)?.name === "NotAllowedError"
          ? "Dale permiso al micrófono (candado junto a la URL)."
          : "No encontré micrófono. Escríbele.",
      );
      return false;
    }
    if (!this.ctx) {
      this.ctx = new AudioContext();
      const fuente = this.ctx.createMediaStreamSource(this.flujo);
      const nodo = this.ctx.createScriptProcessor(2048, 1, 1);
      nodo.onaudioprocess = (e) => this.procesar(e);
      fuente.connect(nodo);
      nodo.connect(this.ctx.destination); // outputs silence; needed for the node to run
    }
    await this.ctx.resume();
    this.activo = true;
    this.estado = "esperando";
    this.ev.aviso("🎙️ Te escucho. Habla cuando quieras.");
    return true;
  }

  apagar() {
    this.activo = false;
    this.descartar();
    this.ev.nivel(0, false);
    this.ev.aviso("Micrófono apagado. Escríbele o préndelo.");
  }

  private procesar(e: AudioProcessingEvent) {
    const entrada = e.inputBuffer.getChannelData(0);
    const ms = (entrada.length / this.ctx!.sampleRate) * 1000;
    let suma = 0;
    for (const x of entrada) suma += x * x;
    const nivel = Math.sqrt(suma / entrada.length);
    const umbral = Math.max(VAD.umbralMin, this.ruido * VAD.factorRuido);
    this.ev.nivel(Math.min(100, (nivel / (umbral * 2)) * 100), nivel > umbral);
    if (!this.activo || this.ev.sordo() || this.estado === "mandando") {
      if (this.estado === "grabando") this.descartar();
      this.preRoll = [];
      return;
    }
    const trozo = reducirA16k(entrada, this.ctx!.sampleRate);
    if (this.estado === "esperando") {
      if (nivel <= umbral) this.ruido = this.ruido * 0.95 + nivel * 0.05; // learn the room
      this.preRoll.push(trozo);
      while (this.preRoll.length * ms > VAD.preRollMs) this.preRoll.shift();
      if (nivel > umbral) {
        this.estado = "grabando";
        this.frase = [...this.preRoll];
        this.vozMs = ms;
        this.silencioMs = 0;
        this.fraseMs = ms;
        this.ev.escuchando(true);
        this.ev.aviso("🔴 Te escucho…");
      }
      return;
    }
    this.frase.push(trozo);
    this.fraseMs += ms;
    if (nivel > umbral) {
      this.vozMs += ms;
      this.silencioMs = 0;
    } else this.silencioMs += ms;
    if (
      this.silencioMs >= VAD.silencioFinMs ||
      this.fraseMs >= VAD.maxFraseMs
    ) {
      if (this.vozMs < VAD.minVozMs) this.descartar();
      else void this.mandar(aWav(this.frase));
    }
  }

  private descartar() {
    this.estado = "esperando";
    this.frase = [];
    this.ev.escuchando(false);
    if (this.activo) this.ev.aviso("🎙️ Te escucho. Habla cuando quieras.");
  }

  private async mandar(wav: Blob) {
    this.estado = "mandando";
    this.frase = [];
    this.ev.escuchando(false);
    this.ev.aviso("👂 Parando la oreja…");
    try {
      const r = await fetch("/api/oir", {
        method: "POST",
        headers: { "content-type": "audio/wav" },
        body: wav,
      });
      const data = (await r.json()) as { texto?: string; error?: string };
      if (!r.ok || !data.texto)
        this.ev.aviso(
          MENSAJES[data.error ?? ""] ??
            "Se cortó la señal. Vuelve a hablar o escribe.",
        );
      else {
        this.ev.aviso(`“${data.texto}”`);
        await this.ev.frase(data.texto);
      }
    } catch {
      this.ev.aviso("Se cortó la señal. Vuelve a hablar o escribe.");
    } finally {
      this.estado = "esperando";
      this.preRoll = [];
    }
  }
}

/** The buyer's camera in a corner of the live, like a TikTok guest. Only shown, never sent anywhere. */
export async function prenderCamara(
  video: HTMLVideoElement,
): Promise<MediaStream | null> {
  if (!navigator.mediaDevices?.getUserMedia) return null;
  try {
    const flujo = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 640 },
        height: { ideal: 480 },
        facingMode: "user",
      },
      audio: false,
    });
    video.srcObject = flujo;
    await video.play();
    return flujo;
  } catch {
    return null;
  }
}

export function apagarCamara(video: HTMLVideoElement) {
  const f = video.srcObject as MediaStream | null;
  f?.getTracks().forEach((t) => t.stop());
  video.srcObject = null;
}
