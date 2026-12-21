const STORAGE_REPASO = 'kimun_repaso_espaciado_v1';
const DIA_MS = 24 * 60 * 60 * 1000;

export function obtenerAgendaRepaso() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_REPASO) || '{}');
  } catch {
    return {};
  }
}

export function programarTarjeta(id, nivelDominio) {
  const agenda = obtenerAgendaRepaso();
  const dias = nivelDominio === 'facil' ? 7 : nivelDominio === 'bien' ? 3 : 0;
  const proximaFecha = Date.now() + dias * DIA_MS;

  agenda[id] = {
    nivel: nivelDominio,
    proximaFecha,
    actualizado: Date.now(),
  };

  localStorage.setItem(STORAGE_REPASO, JSON.stringify(agenda));
  return agenda;
}

export function requiereRepasoHoy(id, agenda) {
  const registro = agenda[id];
  if (!registro) return false;
  return Date.now() >= registro.proximaFecha;
}
