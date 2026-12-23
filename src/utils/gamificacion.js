import { obtenerModoSilencioso } from './foneticaMapudungun';

export function reproducirSonidoRacha10() {
  if (obtenerModoSilencioso()) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notas = [523.25, 659.25, 783.99, 1046.5]; // Do5, Mi5, Sol5, Do6

    notas.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.11);

      gain.gain.setValueAtTime(0.18, ctx.currentTime + i * 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.11 + 0.35);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.11);
      osc.stop(ctx.currentTime + i * 0.11 + 0.36);
    });
  } catch {}
}

export function obtenerPuntosTotalesGlobales() {
  const quiz = Number(localStorage.getItem('kimun_quiz_pts')) || 0;
  const oraciones = Number(localStorage.getItem('kimun_oraciones_pts')) || 0;
  const conj = Number(localStorage.getItem('kimun_conj_pts')) || 0;
  const tarjetas = Number(localStorage.getItem('kimun_tarjetas_pts')) || 0;
  const allkutun = Number(localStorage.getItem('kimun_allkutun_pts')) || 0;
  const nominal = Number(localStorage.getItem('kimun_nominal_pts')) || 0;
  return Math.max(0, quiz + oraciones + conj + tarjetas + allkutun + nominal);
}

export function notificarCambioPuntos() {
  window.dispatchEvent(new Event('kimun-puntos-actualizados'));
}

export function dispararPremioRacha10(rachaActual) {
  reproducirSonidoRacha10();
  window.dispatchEvent(
    new CustomEvent('kimun-racha-10', { detail: { racha: rachaActual } })
  );
}
