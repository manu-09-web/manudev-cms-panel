// Los avisos flotantes ("Guardado.", errores...) que se ven abajo a la derecha
import { useCallback, useState } from 'react';

export interface Aviso {
  id: string;
  texto: string;
  tipo: 'ok' | 'error';
}

export type Avisar = (texto: string, tipo?: Aviso['tipo']) => void;

const SEGUNDOS_VISIBLE = 4.5;

export function useAvisos() {
  const [avisos, setAvisos] = useState<Aviso[]>([]);

  const avisar: Avisar = useCallback((texto, tipo = 'ok') => {
    const id = crypto.randomUUID();
    setAvisos((lista) => [...lista, { id, texto, tipo }]);
    setTimeout(() => setAvisos((lista) => lista.filter((a) => a.id !== id)), SEGUNDOS_VISIBLE * 1000);
  }, []);

  return { avisos, avisar };
}
