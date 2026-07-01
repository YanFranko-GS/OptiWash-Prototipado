/**
 * Motor de sonido sintetizado con Web Audio API.
 * Sin archivos de audio externos — todo se genera en tiempo real.
 * Silencioso si el navegador no soporta AudioContext o si el usuario tiene
 * el volumen al mínimo. No lanza errores visibles al usuario.
 */

type SoundType = 'success' | 'error' | 'info' | 'warning' | 'coupon';

interface Note { freq: number; start: number; dur: number; vol: number }

const SOUNDS: Record<SoundType, Note[]> = {
  // Acorde mayor ascendente — sensación de logro
  success: [
    { freq: 523.25, start: 0,    dur: 0.18, vol: 0.12 },   // C5
    { freq: 659.25, start: 0.10, dur: 0.18, vol: 0.10 },   // E5
    { freq: 783.99, start: 0.20, dur: 0.28, vol: 0.08 },   // G5
  ],
  // Nota grave caída — señal de atención sin alarma
  error: [
    { freq: 440,    start: 0,    dur: 0.15, vol: 0.10 },   // A4
    { freq: 349.23, start: 0.12, dur: 0.22, vol: 0.08 },   // F4
  ],
  // Nota neutra suave — solo información
  info: [
    { freq: 659.25, start: 0,    dur: 0.15, vol: 0.07 },   // E5
    { freq: 659.25, start: 0.14, dur: 0.15, vol: 0.05 },   // E5
  ],
  // Nota de alerta — llamada a la acción sin urgencia
  warning: [
    { freq: 523.25, start: 0,    dur: 0.12, vol: 0.09 },   // C5
    { freq: 523.25, start: 0.10, dur: 0.12, vol: 0.07 },   // C5
    { freq: 659.25, start: 0.20, dur: 0.20, vol: 0.07 },   // E5
  ],
  // Acorde especial — celebración del descuento aplicado
  coupon: [
    { freq: 523.25, start: 0,    dur: 0.12, vol: 0.09 },
    { freq: 659.25, start: 0.08, dur: 0.12, vol: 0.09 },
    { freq: 783.99, start: 0.16, dur: 0.12, vol: 0.09 },
    { freq: 1046.5, start: 0.24, dur: 0.28, vol: 0.08 },
  ],
};

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  try {
    if (!audioCtx || audioCtx.state === 'closed') {
      audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    }
    return audioCtx;
  } catch {
    return null;
  }
}

export async function playSound(type: SoundType = 'success'): Promise<void> {
  const ctx = getCtx();
  if (!ctx) return;

  try {
    if (ctx.state === 'suspended') await ctx.resume();
    const notes = SOUNDS[type];
    const now = ctx.currentTime;

    notes.forEach(({ freq, start, dur, vol }) => {
      const osc  = ctx!.createOscillator();
      const gain = ctx!.createGain();
      const t    = now + start;

      // Oscillator: sine para suavidad, con un poco de detuning para calidez
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      // Envelope ADSR simple: attack 5ms, decay exponencial
      gain.gain.setValueAtTime(0, t);
      gain.gain.linearRampToValueAtTime(vol, t + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(gain);
      gain.connect(ctx!.destination);

      osc.start(t);
      osc.stop(t + dur + 0.02);
    });
  } catch {
    // Silencioso — el audio nunca debe romper la UX
  }
}
