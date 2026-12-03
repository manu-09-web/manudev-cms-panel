import type { Pagina } from '@shared/model/pagina.model';
import type { OpcionesTema, Plantilla, PlantillaCambios, PlantillaNueva, Preset } from '@plantillas/model/plantilla.model';
import { pedir } from '@shared/service/http.service';

export const plantillaService = {
  listar: () => pedir<Pagina<Plantilla>>('GET', '/templates?limit=100'),
  presets: () => pedir<Preset[]>('GET', '/templates/presets'),
  opciones: () => pedir<OpcionesTema>('GET', '/templates/options'),
  /** El CSS del blog para un layout_structure (lo arma el CMS). */
  css: (layout_structure: Record<string, unknown>) =>
    pedir<string>('POST', '/templates/css', { cuerpo: { layout_structure }, comoTexto: true }),
  crear: (datos: PlantillaNueva) => pedir<Plantilla>('POST', '/templates', { cuerpo: datos, conClave: true }),
  actualizar: (id: string, datos: PlantillaCambios) => pedir<Plantilla>('PUT', `/templates/${id}`, { cuerpo: datos }),
  eliminar: (id: string) => pedir<{ reassigned_drafts_count: number }>('DELETE', `/templates/${id}`),
};
