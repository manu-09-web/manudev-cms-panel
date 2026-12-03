// Modo claro / oscuro del panel: se recuerda en este navegador
import { useEffect, useState } from 'react';

export type TemaPanel = 'claro' | 'oscuro';
const CLAVE = 'manudev_panel_tema';

function temaInicial(): TemaPanel {
  try {
    const guardado = localStorage.getItem(CLAVE);
    if (guardado === 'claro' || guardado === 'oscuro') return guardado;
  } catch {
    // Sin almacenamiento: se usa el del sistema
  }
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'oscuro' : 'claro';
}

export function useTema() {
  const [tema, setTema] = useState<TemaPanel>(temaInicial);

  useEffect(() => {
    document.documentElement.dataset.tema = tema;
    try {
      localStorage.setItem(CLAVE, tema);
    } catch {
      // Sin almacenamiento: el tema dura solo en esta pestaña
    }
  }, [tema]);

  return { tema, alternar: () => setTema((t) => (t === 'oscuro' ? 'claro' : 'oscuro')) };
}
