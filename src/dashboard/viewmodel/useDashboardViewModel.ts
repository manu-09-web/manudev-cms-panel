// Lógica del dashboard: visitas del blog por periodo y conteo de documentos
import { useEffect, useState } from 'react';
import type { Avisar } from '@shared/viewmodel/useAvisos';
import type { ResumenDocumento } from '@documentos/model/documento.model';
import type { ResumenBlog } from '@dashboard/model/metricas.model';
import { documentoService } from '@documentos/service/documento.service';
import { metricasService } from '@dashboard/service/metricas.service';

export const PERIODOS = [7, 30, 90];

export function useDashboardViewModel(avisar: Avisar) {
  const [dias, setDias] = useState(30);
  const [resumen, setResumen] = useState<ResumenBlog | null>(null);
  const [error, setError] = useState('');
  const [docs, setDocs] = useState<ResumenDocumento[]>([]);

  useEffect(() => {
    documentoService.listar().then((p) => setDocs(p.items)).catch((e: Error) => avisar(e.message, 'error'));
  }, [avisar]);

  useEffect(() => {
    setResumen(null);
    setError('');
    metricasService.delBlog(dias).then(setResumen).catch((e: Error) => setError(e.message));
  }, [dias]);

  const publicados = docs.filter((d) => d.status === 'PUBLICADO').length;
  const enProceso = docs.filter((d) => d.status === 'BORRADOR' || d.status === 'EN_REVISION').length;
  // El título de cada ruta /blog/<slug> se busca entre tus documentos
  const titulo = (ruta: string) => docs.find((d) => ruta === `/blog/${d.slug}`)?.title ?? ruta;
  const maxDia = Math.max(1, ...(resumen?.por_dia ?? []).map((d) => d.pageviews));
  const maxRuta = Math.max(1, ...(resumen?.por_ruta ?? []).map((r) => r.pageviews));

  return { dias, setDias, resumen, error, publicados, enProceso, titulo, maxDia, maxRuta };
}
