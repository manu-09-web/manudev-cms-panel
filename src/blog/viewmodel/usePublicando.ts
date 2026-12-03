// Sigue la construcción del blog después de publicar: pregunta cada 2 segundos hasta que termina
import { useEffect, useState } from 'react';
import type { Construccion } from '@blog/model/construccion.model';
import { blogService } from '@blog/service/blog.service';

const SEGUNDOS_ENTRE_CONSULTAS = 2;

export function usePublicando(generadorAvisado: boolean, slug: string) {
  const [construccion, setConstruccion] = useState<Construccion | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!generadorAvisado) return;
    let vigente = true;
    const consultar = () => blogService.ultimaConstruccion()
      .then((c) => { if (vigente) setConstruccion(c); })
      .catch((e: Error) => { if (vigente) setError(e.message); });
    consultar();
    const intervalo = setInterval(consultar, SEGUNDOS_ENTRE_CONSULTAS * 1000);
    return () => { vigente = false; clearInterval(intervalo); };
  }, [generadorAvisado]);

  const terminado = construccion?.status === 'LISTO' || construccion?.status === 'FALLO';
  const enlace = construccion?.url ? `${construccion.url.replace(/\/$/, '')}/blog/${slug}/` : null;
  const estadoBlog: 'listo' | 'trabajando' | 'error' = !generadorAvisado || construccion?.status === 'FALLO' || error
    ? 'error' : construccion?.status === 'LISTO' ? 'listo' : 'trabajando';

  return { construccion, error, terminado, enlace, estadoBlog };
}
