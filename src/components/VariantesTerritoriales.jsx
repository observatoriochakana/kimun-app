import { useState } from 'react';
import { MapPin, Sparkles, Info } from 'lucide-react';

const TERRITORIOS = [
  {
    id: 'wenteche',
    nombre: 'Wenteche / Nagche',
    zona: 'Valles centrales y precordillera (Araucanía)',
    rasgos: [
      {
        titulo: 'Uso pleno de las 6 vocales y retroflejas (tr, r)',
        detalle:
          'Mantiene la distinción nítida entre las consonantes interdentales (ḻ, ṉ, ṯ) y alveolares (l, n, t), además de la fricativa labiodental «f» (ej. foki, fey).',
      },
      {
        titulo: 'Terminaciones verbales estándar del Unificado',
        detalle:
          'Primera persona plural en «-iñ» (kimiñ = sabemos) y tercera persona plural en «-ngün» (kimingün = saben).',
      },
    ],
    ejemplos: [
      { palabra: 'Feypi', glosa: 'Dijo / así habló' },
      { palabra: 'Kimiñ', glosa: 'Sabemos (nosotros/as)' },
      { palabra: 'Lof', glosa: 'Comunidad / territorio' },
    ],
  },
  {
    id: 'lafkenche',
    nombre: 'Lafkenche',
    zona: 'Borde costero (Tirúa, Puerto Saavedra, Toltén)',
    rasgos: [
      {
        titulo: 'Alternancia de «d» / «z» interdental suave y «v»',
        detalle:
          'En muchas comunidades costeras la «d» suena como una «z» española suave (ej. «zomo» en vez de «domo», «mapuzugun» en vez de «mapudungun»).',
      },
      {
        titulo: 'Vocabulario marino y costero especializado',
        detalle:
          'Amplia riqueza léxica vinculada al lafken (mar), mareas, recolección de kollof (cochayuyo) y navegación.',
      },
    ],
    ejemplos: [
      { palabra: 'Mapuzugun', glosa: 'Habla de la tierra (variante con z)' },
      { palabra: 'Zomo', glosa: 'Mujer (alternancia de domo)' },
      { palabra: 'Lafken', glosa: 'Mar / lago extenso' },
    ],
  },
  {
    id: 'williche',
    nombre: 'Williche (Tse Süngun)',
    zona: 'Sur (Osorno, Río Bueno, Chiloé)',
    rasgos: [
      {
        titulo: 'Variación en consonantes iniciales (ts / ch, s / d)',
        detalle:
          'En el Tse Süngun del sur es característica la africada «ts» en lugar de «ch» (ej. «tse» en vez de «che» para persona) y «s» en lugar de «d».',
      },
      {
        titulo: 'Entonación y léxico propio del sur',
        detalle:
          'Presenta formas particulares en saludos protocolares y términos de parentesco propios de la Futawillimapu.',
      },
    ],
    ejemplos: [
      { palabra: 'Tse', glosa: 'Persona / gente (en vez de che)' },
      { palabra: 'Süngun', glosa: 'Habla / palabra (en vez de dungun)' },
      { palabra: 'Futawillimapu', glosa: 'Gran tierra del sur' },
    ],
  },
  {
    id: 'pikunche',
    nombre: 'Pikunche / Pehuenche',
    zona: 'Norte del Biobío y Cordillera de los Andes (Alto Biobío, Lonquimay)',
    rasgos: [
      {
        titulo: 'Rasgos cordilleranos (Pehuenche)',
        detalle:
          'Conserva arcaísmos y un léxico muy rico en torno al pewen (araucaria), la recolección del ngülliw (piñón) y la trashumancia invernal.',
      },
      {
        titulo: 'Contacto histórico en la zona norte',
        detalle:
          'Numerosos topónimos de la zona central de Chile (Pudahuel, Melipilla, Vitacura, Paihuano) provienen de esta variante.',
      },
    ],
    ejemplos: [
      { palabra: 'Pewen', glosa: 'Araucaria sagrada' },
      { palabra: 'Ngülliw', glosa: 'Piñón (fruto del pewen)' },
      { palabra: 'Pire', glosa: 'Nieve cordillerana' },
    ],
  },
];

export default function VariantesTerritoriales() {
  const [activo, setActivo] = useState(TERRITORIOS[0]);

  return (
    <section className="bg-slate-900/90 backdrop-blur-md border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div>
          <h3 className="text-lg font-bold text-sky-400 flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            Variantes Territoriales del Mapudungun
          </h3>
          <p className="text-xs text-slate-400">
            Conoce las diferencias fonéticas y léxicas entre los distintos territorios (Meli Witran Mapu)
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {TERRITORIOS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActivo(t)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                activo.id === t.id
                  ? 'bg-sky-600/20 border-sky-500 text-sky-300'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              {t.nombre}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div>
            <h4 className="text-base sm:text-lg font-extrabold text-white">{activo.nombre}</h4>
            <p className="text-xs text-emerald-400 font-medium">{activo.zona}</p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-slate-400 bg-slate-900 px-2.5 py-1 rounded-lg border border-slate-800">
            <Info className="w-3.5 h-3.5 text-sky-400" /> Alfabeto Unificado
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {activo.rasgos.map((r, i) => (
            <div key={i} className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 space-y-1">
              <div className="text-xs font-bold text-amber-300">{r.titulo}</div>
              <p className="text-xs text-slate-300 leading-relaxed">{r.detalle}</p>
            </div>
          ))}
        </div>

        <div className="pt-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
            Ejemplos representativos del territorio:
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {activo.ejemplos.map((ej, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-slate-900 border border-slate-800/90 flex flex-col justify-between"
              >
                <span className="text-sm font-extrabold text-emerald-300">{ej.palabra}</span>
                <span className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400 shrink-0" />
                  {ej.glosa}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
