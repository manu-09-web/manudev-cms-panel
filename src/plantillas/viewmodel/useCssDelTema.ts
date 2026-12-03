// Pide al CMS el CSS del blog para un tema (layout_structure). Cada tema se pide una sola vez.
import { useEffect, useState } from 'react';
import { plantillaService } from '@plantillas/service/plantilla.service';

const cssGuardado = new Map<string, Promise<string>>();

export function useCssDelTema(tema: Record<string, unknown>, esperaMs = 0): string | null {
  const clave = JSON.stringify(tema);
  const [css, setCss] = useState<string | null>(null);

  useEffect(() => {
    let vigente = true;
    const espera = setTimeout(() => {
      if (!cssGuardado.has(clave)) cssGuardado.set(clave, plantillaService.css(JSON.parse(clave)));
      cssGuardado.get(clave)!
        .then((texto) => { if (vigente) setCss(texto); })
        .catch(() => cssGuardado.delete(clave));
    }, esperaMs);
    return () => { vigente = false; clearTimeout(espera); };
  }, [clave, esperaMs]);

  // Mientras llega el CSS nuevo se sigue mostrando el anterior (así la vista previa no parpadea)
  return css;
}
