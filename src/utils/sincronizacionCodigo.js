import { notificarCambioPuntos } from './gamificacion';

export function generarCodigoSincronizacion() {
  const paquete = {
    v: 1,
    q: Number(localStorage.getItem('kimun_quiz_pts')) || 0,
    o: Number(localStorage.getItem('kimun_oraciones_pts')) || 0,
    r: Number(localStorage.getItem('kimun_mejor_racha')) || 0,
    a: JSON.parse(localStorage.getItem('kimun_tarjetas_aprendidas') || '[]'),
    rep: JSON.parse(localStorage.getItem('kimun_repaso_espaciado_v1') || '{}'),
    nom: localStorage.getItem('kimun_nombre_estudiante') || '',
    desb: localStorage.getItem('kimun_app_desbloqueada') === '1' ? 1 : 0,
  };

  const json = JSON.stringify(paquete);
  // Codifica en Base64 compatible con tildes y caracteres UTF-8
  const base64 = btoa(unescape(encodeURIComponent(json)));
  return `KIMUN-${base64}`;
}

export function aplicarCodigoSincronizacion(codigoCrudo) {
  const limpio = String(codigoCrudo || '').trim();
  if (!limpio.startsWith('KIMUN-')) {
    throw new Error('El código debe comenzar con KIMUN-');
  }

  const base64 = limpio.slice(6);
  const json = decodeURIComponent(escape(atob(base64)));
  const paquete = JSON.parse(json);

  if (typeof paquete !== 'object' || paquete === null) {
    throw new Error('Formato de código inválido');
  }

  if (typeof paquete.q === 'number') {
    localStorage.setItem('kimun_quiz_pts', String(paquete.q));
  }
  if (typeof paquete.o === 'number') {
    localStorage.setItem('kimun_oraciones_pts', String(paquete.o));
  }
  if (typeof paquete.r === 'number') {
    localStorage.setItem('kimun_mejor_racha', String(paquete.r));
  }
  if (Array.isArray(paquete.a)) {
    localStorage.setItem('kimun_tarjetas_aprendidas', JSON.stringify(paquete.a));
    localStorage.setItem('kimun_tarjetas_pts', String(paquete.a.length));
  }
  if (paquete.rep && typeof paquete.rep === 'object') {
    localStorage.setItem('kimun_repaso_espaciado_v1', JSON.stringify(paquete.rep));
  }
  if (typeof paquete.nom === 'string') {
    localStorage.setItem('kimun_nombre_estudiante', paquete.nom);
  }
  if (paquete.desb === 1) {
    localStorage.setItem('kimun_app_desbloqueada', '1');
    document.cookie = 'kimun_app_desbloqueada=1; path=/; max-age=31536000; SameSite=Lax';
  }

  notificarCambioPuntos();
  return true;
}