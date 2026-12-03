import type { AjustesBlog } from '@blog/model/blog.model';
import type { Construccion } from '@blog/model/construccion.model';
import { pedir } from '@shared/service/http.service';

export const blogService = {
  ajustes: () => pedir<AjustesBlog>('GET', '/blog'),
  guardar: (ajustes: AjustesBlog) => pedir<AjustesBlog>('PUT', '/blog', { cuerpo: ajustes }),
  /** Pide al Generador armar el blog y subirlo. */
  publicar: () => pedir<Construccion>('POST', '/blog/builds'),
  ultimaConstruccion: () => pedir<Construccion | null>('GET', '/blog/builds/latest'),
};
