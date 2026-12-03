import type { Metricas, ResumenBlog } from '@dashboard/model/metricas.model';
import { pedir } from '@shared/service/http.service';

export const metricasService = {
  deDocumento: (id: string) => pedir<Metricas>('GET', `/documents/${id}/metrics`),
  delBlog: (dias: number) => pedir<ResumenBlog>('GET', `/blog/metrics?days=${dias}`),
};
