// Navegación con # (no necesita configurar el servidor): #documentos, #editor/<id>, #nuevo, #blog,
// #plantillas, #plantilla/<id> o #plantilla/nueva, #dashboard. Alt + 1..4 cambia de pantalla.
import { useEffect, useState } from 'react';

function rutaActual(): string[] {
  return (window.location.hash.replace(/^#\/?/, '') || 'documentos').split('/');
}

export function useRuta(atajos: Record<string, string>) {
  const [ruta, setRuta] = useState(rutaActual());

  useEffect(() => {
    const alCambiar = () => setRuta(rutaActual());
    const teclas = (e: KeyboardEvent) => {
      const destino = e.altKey ? atajos[e.key] : undefined;
      if (destino) { e.preventDefault(); window.location.hash = destino; }
    };
    window.addEventListener('hashchange', alCambiar);
    window.addEventListener('keydown', teclas);
    return () => {
      window.removeEventListener('hashchange', alCambiar);
      window.removeEventListener('keydown', teclas);
    };
  }, [atajos]);

  const [pantalla, id] = ruta;
  return { pantalla, id };
}
