import type { DatosDocumento, Documento, Estado, ResumenDocumento } from '@documentos/model/documento.model';
import type { Pagina } from '@shared/model/pagina.model';
import type { TipoDestino } from '@plantillas/model/plantilla.model';
import { pedir } from '@shared/service/http.service';

export interface Filtros {
  estado?: Estado;
  q?: string;
  tag?: string;
}

export const documentoService = {
  listar: ({ estado, q, tag }: Filtros = {}) => {
    const p = new URLSearchParams({ limit: '100' });
    if (estado) p.set('status', estado);
    if (q) p.set('q', q);
    if (tag) p.set('tag', tag);
    return pedir<Pagina<ResumenDocumento>>('GET', `/documents?${p}`);
  },
  obtener: (id: string) => pedir<Documento>('GET', `/documents/${id}`),
  crear: (datos: DatosDocumento & { content_type: TipoDestino }) =>
    pedir<{ document_id: string }>('POST', '/documents', { cuerpo: datos, conClave: true }),
  editar: (id: string, datos: DatosDocumento) =>
    pedir<{ recompilation_triggered: boolean }>('PUT', `/documents/${id}`, { cuerpo: datos }),
  eliminar: (id: string) => pedir<void>('DELETE', `/documents/${id}`),
  duplicar: (id: string) => pedir<{ document_id: string }>('POST', `/documents/${id}/duplicate`),
  revisar: (id: string) => pedir<Documento>('POST', `/documents/${id}/submit-review`, { conClave: true }),
  publicar: (id: string, ignorarObservaciones: boolean) =>
    pedir<{ blog_rebuild_requested: boolean }>('POST', `/documents/${id}/publish`,
      { cuerpo: { override_review_warnings: ignorarObservaciones }, conClave: true }),
  archivar: (id: string) => pedir<Documento>('POST', `/documents/${id}/archive`, { conClave: true }),
  /** El HTML de los bloques (no guarda nada). */
  vistaPrevia: (title: string, canvas_blocks: unknown[]) =>
    pedir<{ rendered_preview_payload: string }>('POST', '/documents/preview', { cuerpo: { title, canvas_blocks } }),
};
