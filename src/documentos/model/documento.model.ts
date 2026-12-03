// Documento: una entrada escrita por bloques (igual que models/Documento.py del CMS)
import type { ReglaMetadato, TipoDestino } from '@plantillas/model/plantilla.model';
import type { Revision } from '@documentos/model/revision.model';

export type Estado = 'BORRADOR' | 'EN_REVISION' | 'PUBLICADO' | 'ARCHIVADO';
export type TipoBloque =
  | 'HEADING' | 'PARAGRAPH' | 'CODE' | 'IMAGE' | 'QUOTE'
  | 'SECTION' | 'LIST' | 'CALLOUT' | 'DIVIDER';

export interface Bloque {
  block_id: string;
  block_type: TipoBloque;
  order_index: number;
  content_payload: Record<string, unknown>;
  style_config?: Record<string, unknown> | null;
}

/** Copia de la plantilla que se guarda al publicar. */
export interface PlantillaCongelada {
  allow_published_edit?: boolean;
  metadata_contract?: ReglaMetadato[];
  layout_structure?: Record<string, unknown>;
}

export interface Documento {
  document_id: string;
  title: string;
  slug: string;
  content_type: TipoDestino;
  status: Estado;
  template_id: string;
  frozen_template: PlantillaCongelada | null;
  metadata_values: Record<string, unknown>;
  canvas_blocks: Bloque[];
  latest_review: Revision | null;
  updated_at: string;
  published_at: string | null;
}

/** Versión corta para el listado. */
export interface ResumenDocumento {
  document_id: string;
  title: string;
  slug: string;
  content_type: TipoDestino;
  status: Estado;
  template_id: string;
  updated_at: string;
  published_at: string | null;
  tags: string[];
}

export interface DatosDocumento {
  title: string;
  slug: string;
  template_id: string;
  metadata_values: Record<string, unknown>;
  canvas_blocks: Bloque[];
}

/** Con qué contenido nace cada tipo de bloque. */
export const BLOQUE_VACIO: Record<TipoBloque, Record<string, unknown>> = {
  HEADING: { text: '', level: 2 },
  PARAGRAPH: { text: '' },
  CODE: { code: '', language: '' },
  IMAGE: { url: '', alt: '', caption: '' },
  QUOTE: { text: '', author: '' },
  SECTION: { title: '' },
  LIST: { items: [], ordered: false },
  CALLOUT: { variant: 'info', title: '', text: '' },
  DIVIDER: {},
};

export const ESTADOS: Record<Estado, string> = {
  BORRADOR: 'Borrador',
  EN_REVISION: 'En revisión',
  PUBLICADO: 'Publicado',
  ARCHIVADO: 'Archivado',
};
