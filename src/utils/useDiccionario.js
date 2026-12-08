import { useState, useEffect, useMemo } from 'react';
import { DICCIONARIO_ITEMS } from './diccionarioData';

const STORAGE_EDICIONES = 'kimun_ediciones_v1';
const STORAGE_NUEVAS = 'kimun_nuevas_v1';

export function useDiccionario() {
  const [ediciones, setEdiciones] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_EDICIONES)) || {};
    } catch {
      return {};
    }
  });

  const [nuevas, setNuevas] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_NUEVAS)) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_EDICIONES, JSON.stringify(ediciones));
  }, [ediciones]);

  useEffect(() => {
    localStorage.setItem(STORAGE_NUEVAS, JSON.stringify(nuevas));
  }, [nuevas]);

  // Combina las 5.001 entradas originales con tus ediciones y palabras nuevas
  const items = useMemo(() => {
    const baseEditada = DICCIONARIO_ITEMS.map((item) =>
      ediciones[item.id] ? { ...item, ...ediciones[item.id], editado: true } : item
    );
    return [...baseEditada, ...nuevas];
  }, [ediciones, nuevas]);

  const categorias = useMemo(() => {
    const unicas = Array.from(new Set(items.map((i) => i.categoria)));
    return ['Todas', ...unicas];
  }, [items]);

  // Editar una palabra específica por ID
  const editarPalabra = (id, cambios) => {
    const esNueva = nuevas.some((n) => n.id === id);
    if (esNueva) {
      setNuevas((prev) =>
        prev.map((n) => (n.id === id ? { ...n, ...cambios, editado: true } : n))
      );
    } else {
      setEdiciones((prev) => ({
        ...prev,
        [id]: { ...(prev[id] || {}), ...cambios },
      }));
    }
  };

  // Reemplazo global en todas las palabras y ejemplos (ej. "Wajmapu" -> "Wallmapu")
  const reemplazarGlobal = (buscar, reemplazarPor) => {
    const b = buscar.trim();
    if (!b) return 0;

    const regex = new RegExp(b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
    const regexMinus = new RegExp(
      b.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
      'g'
    );

    const aplicarReemplazo = (texto) => {
      if (!texto) return texto;
      let res = texto.replace(regex, reemplazarPor);
      if (b[0] === b[0].toUpperCase() && reemplazarPor.length > 0) {
        const repMinus =
          reemplazarPor[0].toLowerCase() + reemplazarPor.slice(1);
        res = res.replace(regexMinus, repMinus);
      }
      return res;
    };

    let modificadas = 0;
    const nuevasEdiciones = { ...ediciones };

    DICCIONARIO_ITEMS.forEach((orig) => {
      const actual = nuevasEdiciones[orig.id]
        ? { ...orig, ...nuevasEdiciones[orig.id] }
        : orig;

      const nuevoMapu = aplicarReemplazo(actual.mapudungun);
      const nuevoEjem = aplicarReemplazo(actual.ejemplo);

      if (nuevoMapu !== actual.mapudungun || nuevoEjem !== actual.ejemplo) {
        nuevasEdiciones[orig.id] = {
          ...(nuevasEdiciones[orig.id] || {}),
          mapudungun: nuevoMapu,
          ejemplo: nuevoEjem,
        };
        modificadas++;
      }
    });

    setEdiciones(nuevasEdiciones);
    return modificadas;
  };

  // Agregar una palabra o frase nueva creada por ti
  const agregarPalabra = ({ mapudungun, espanol, categoria, ejemplo }) => {
    const maxId = items.reduce((max, it) => (it.id > max ? it.id : max), 5000);
    const nueva = {
      id: maxId + 1,
      mapudungun: mapudungun.trim(),
      espanol: espanol.trim(),
      categoria: categoria || 'Frases Útiles',
      ejemplo: ejemplo ? ejemplo.trim() : '',
      editado: true,
    };
    setNuevas((prev) => [nueva, ...prev]);
    return nueva;
  };

  // Restaurar una entrada a su versión original
  const restaurarPalabra = (id) => {
    setEdiciones((prev) => {
      const copia = { ...prev };
      delete copia[id];
      return copia;
    });
  };

  return {
    items,
    categorias,
    ediciones,
    editarPalabra,
    reemplazarGlobal,
    agregarPalabra,
    restaurarPalabra,
  };
}
