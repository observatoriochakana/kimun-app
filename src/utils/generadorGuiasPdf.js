export function imprimirGuiaVocabulario({ titulo, items, modo = 'estudio' }) {
  if (!items || items.length === 0) {
    alert('No hay palabras en esta vista para exportar.');
    return;
  }

  const ventana = window.open('', '_blank', 'width=850,height=950');
  if (!ventana) {
    alert('Permite las ventanas emergentes en tu navegador para generar el PDF.');
    return;
  }

  // Limita a un máximo de 60 entradas por guía para que sea imprimible
  const lista = items.slice(0, 60);
  const esPrueba = modo === 'prueba';

  const filasHtml = lista
    .map((item, index) => {
      const colEspanol = esPrueba
        ? '<span style="color:#94a3b8;">__________________________</span>'
        : `<strong>${item.espanol}</strong>`;

      const colExtra = esPrueba
        ? '<span style="color:#cbd5e1;">[ &nbsp; ] Logrado</span>'
        : `<span style="font-size:12px;color:#475569;">${item.ejemplo || '—'}</span>`;

      return `
        <tr>
          <td style="padding:8px;border:1px solid #cbd5e1;text-align:center;width:36px;">${index + 1}</td>
          <td style="padding:8px;border:1px solid #cbd5e1;font-weight:bold;color:#065f46;">${item.mapudungun}</td>
          <td style="padding:8px;border:1px solid #cbd5e1;">${colEspanol}</td>
          <td style="padding:8px;border:1px solid #cbd5e1;">${colExtra}</td>
        </tr>
      `;
    })
    .join('');

  const pautaRespuestas = esPrueba
    ? `
      <div style="page-break-before:always;padding-top:20px;">
        <h3 style="margin:0 0 8px 0;color:#0f172a;">Pauta de Corrección (Docente / Kimelfe)</h3>
        <p style="font-size:12px;color:#475569;margin-bottom:12px;">Categoría: ${titulo}</p>
        <div style="columns:2;font-size:12px;line-height:1.7;">
          ${lista
            .map(
              (it, i) =>
                `<div><strong>${i + 1}.</strong> ${it.mapudungun} = <em>${it.espanol}</em></div>`
            )
            .join('')}
        </div>
      </div>
    `
    : '';

  ventana.document.write(`
    <!DOCTYPE html>
    <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>${esPrueba ? 'Evaluación' : 'Guía de Estudio'} - ${titulo} | Kimün App</title>
      </head>
      <body style="font-family:Arial,sans-serif;padding:28px;color:#0f172a;">
        <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #059669;padding-bottom:10px;margin-bottom:16px;">
          <div>
            <h2 style="margin:0;color:#065f46;">Kimün App · Modo Aula (Kimelfe)</h2>
            <p style="margin:4px 0 0 0;font-size:13px;color:#334155;">
              ${esPrueba ? 'HOJA DE EVALUACIÓN' : 'GUÍA DE ESTUDIO'} — Categoría: <strong>${titulo}</strong> (${lista.length} términos)
            </p>
          </div>
          <div style="font-size:11px;color:#64748b;text-align:right;">
            Alfabeto Mapuche Unificado<br/>Ediciones Chakana
          </div>
        </div>

        ${
          esPrueba
            ? `<div style="margin-bottom:16px;padding:10px;border:1px solid #94a3b8;border-radius:6px;font-size:13px;">
                <strong>Nombre Estudiante:</strong> _______________________________________ &nbsp;&nbsp;
                <strong>Fecha:</strong> ____/____/202__
              </div>`
            : ''
        }

        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <thead>
            <tr style="background:#f1f5f9;">
              <th style="padding:8px;border:1px solid #cbd5e1;">#</th>
              <th style="padding:8px;border:1px solid #cbd5e1;text-align:left;">Mapudungun</th>
              <th style="padding:8px;border:1px solid #cbd5e1;text-align:left;">${
                esPrueba ? 'Escribe su significado en Español' : 'Significado en Español'
              }</th>
              <th style="padding:8px;border:1px solid #cbd5e1;text-align:left;">${
                esPrueba ? 'Evaluación' : 'Ejemplo / Uso'
              }</th>
            </tr>
          </thead>
          <tbody>
            ${filasHtml}
          </tbody>
        </table>

        ${pautaRespuestas}
      </body>
    </html>
  `);

  ventana.document.close();
  ventana.focus();
  setTimeout(() => ventana.print(), 300);
}
