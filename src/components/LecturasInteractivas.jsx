import { useState } from 'react';
import { BookOpenText, Volume2, Sparkles, Layers, Printer } from 'lucide-react';
import { LECTURAS_INTERACTIVAS } from '../data/lecturasData';
import { pronunciarMapudungun } from '../utils/foneticaMapudungun';

export default function LecturasInteractivas() {
    const imprimirFichaEstudio = () => {
    const ventana = window.open('', '_blank', 'width=800,height=900');
    if (!ventana) return;

            <button
          type="button"
          onClick={imprimirFichaEstudio}
          title="Imprimir o guardar ficha de estudio en PDF"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition"
        >
          <Printer className="w-3.5 h-3.5" /> Imprimir ficha
        </button>

    const filasHtml = lectura.oraciones
      .map((or) => {
        const palabrasHtml = or.palabras
          .map(
            (p) =>
              `<span style="display:inline-block;margin:3px;padding:4px 8px;border:1px solid #cbd5e1;border-radius:6px;">
                <strong>${p.texto}</strong><br/>
                <small style="color:#475569;">${p.glosa}</small>
              </span>`
          )
          .join('');
        return `
          <div style="margin-bottom:18px;padding:12px;border:1px solid #94a3b8;border-radius:8px;">
            <div style="margin-bottom:8px;">${palabrasHtml}</div>
            <div style="font-style:italic;color:#334155;">Traducción: “${or.espanol}”</div>
          </div>
        `;
      })
      .join('');

    ventana.document.write(`
      <html>
        <head>
          <title>Ficha de Estudio - ${lectura.titulo} | Kimün App</title>
        </head>
        <body style="font-family:sans-serif;padding:24px;color:#0f172a;">
          <h2 style="margin:0;">Kimün App · Ficha de Lectura y Morfología</h2>
          <p style="color:#475569;margin-top:4px;">${lectura.tipo} — <strong>${lectura.titulo}</strong> (${lectura.subtitulo})</p>
          <hr style="margin:16px 0;"/>
          ${filasHtml}
          <p style="font-size:11px;color:#64748b;margin-top:24px;">Material generado desde Kimün App · Ediciones Chakana</p>
        </body>
      </html>
    `);
    ventana.document.close();
    ventana.focus();
    ventana.print();
  };

  const [lectura, setLectura] = useState(LECTURAS_INTERACTIVAS[0]);
  const [palabraActiva, setPalabraActiva] = useState(
    LECTURAS_INTERACTIVAS[0].oraciones[0].palabras[4]
  );

  const cambiarLectura = (nueva) => {
    setLectura(nueva);
    setPalabraActiva(nueva.oraciones[0].palabras[0]);
  };

  const seleccionarPalabra = (pal) => {
    setPalabraActiva(pal);
    pronunciarMapudungun(pal.texto, { usarVozFrancesaParaU: true, rate: 0.8 });
  };

  return (
    <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-lg font-bold text-amber-400 flex items-center gap-2">
            <BookOpenText className="w-5 h-5" />
            Lecturas Interactivas: Epew y Nütram
          </h3>
          <p className="text-xs text-slate-400">
            Toca cualquier palabra del relato para escucharla y ver su raíz y sufijos
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {LECTURAS_INTERACTIVAS.map((lec) => (
            <button
              key={lec.id}
              type="button"
              onClick={() => cambiarLectura(lec)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                lectura.id === lec.id
                  ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                  : 'bg-slate-800 border-slate-700 text-slate-300'
              }`}
            >
              {lec.titulo}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-5 items-start">
        {/* TEXTO INTERACTIVO */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-4">
          <div className="border-b border-slate-800/80 pb-2.5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
              {lectura.tipo}
            </span>
            <h4 className="text-xl font-extrabold text-white">{lectura.titulo}</h4>
            <p className="text-xs text-slate-400 italic">{lectura.subtitulo}</p>
          </div>

          <div className="space-y-4">
            {lectura.oraciones.map((or, idxOr) => {
              const textoCompleto = or.palabras.map((p) => p.texto).join(' ');
              return (
                <div
                  key={idxOr}
                  className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800/80 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {or.palabras.map((pal, idxPal) => {
                        const esSeleccionada = palabraActiva === pal;
                        const tieneMorfologia = pal.sufijos.length > 0;
                        return (
                          <button
                            key={idxPal}
                            type="button"
                            onClick={() => seleccionarPalabra(pal)}
                            className={`px-2 py-1 rounded-lg text-sm sm:text-base font-bold transition ${
                              esSeleccionada
                                ? 'bg-emerald-600 text-white shadow'
                                : tieneMorfologia
                                ? 'bg-slate-800/90 text-amber-300 hover:bg-slate-700 border-b-2 border-amber-500/50'
                                : 'text-slate-100 hover:bg-slate-800'
                            }`}
                          >
                            {pal.texto}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        pronunciarMapudungun(textoCompleto, {
                          usarVozFrancesaParaU: true,
                          rate: 0.82,
                        })
                      }
                      title="Escuchar oración completa"
                      className="p-2 rounded-lg bg-slate-800 hover:bg-emerald-600 text-slate-300 hover:text-white transition shrink-0"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-400 italic">“{or.espanol}”</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* PANEL DE ANÁLISIS DE LA PALABRA TOCADA */}
        <div className="p-5 rounded-2xl bg-slate-950/90 border border-emerald-500/30 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" /> Desglose Morfológico
            </span>
            <button
              type="button"
              onClick={() =>
                pronunciarMapudungun(palabraActiva.texto, {
                  usarVozFrancesaParaU: true,
                  rate: 0.78,
                })
              }
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              <Volume2 className="w-3.5 h-3.5" /> Oír
            </button>
          </div>

          <div>
            <div className="text-2xl font-extrabold text-white">
              {palabraActiva.texto.replace(/[.,:«»]/g, '')}
            </div>
            <p className="text-sm text-emerald-300 font-medium mt-0.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 shrink-0" />
              {palabraActiva.glosa}
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-800 text-xs">
            <div>
              <span className="text-slate-400">Raíz / Base: </span>
              <strong className="text-emerald-300 font-bold">{palabraActiva.raiz}</strong>
            </div>

            <div>
              <span className="text-slate-400 block mb-1">Partículas / Sufijos:</span>
              {palabraActiva.sufijos.length === 0 ? (
                <span className="text-slate-500 italic">Palabra invariable / sin sufijos</span>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {palabraActiva.sufijos.map((suf, i) => (
                    <span
                      key={i}
                      className="px-2.5 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-300 font-semibold"
                    >
                      {suf}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
