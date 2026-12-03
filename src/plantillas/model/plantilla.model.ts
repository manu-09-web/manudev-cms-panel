// Plantilla: define cómo se ve el blog y qué datos pide cada documento (igual que models/Plantilla.py del CMS)

export type TipoDestino = 'DEV_BLOG' | 'DEV_DOC' | 'LANDING_CV';
export type TipoCampo = 'STRING' | 'INT' | 'FLOAT' | 'BOOLEAN' | 'LIST';

export interface ReglaMetadato {
  field_key: string;
  expected_type: TipoCampo;
  is_required: boolean;
}

export interface Plantilla {
  template_id: string;
  name: string;
  description: string;
  target_type: TipoDestino;
  is_default: boolean;
  allow_published_edit: boolean;
  metadata_contract: ReglaMetadato[];
  layout_structure: Record<string, unknown>;
  created_at: string;
}

export type PlantillaNueva = Omit<Plantilla, 'template_id' | 'created_at'>;
export type PlantillaCambios = Pick<Plantilla, 'name' | 'description' | 'is_default' | 'metadata_contract' | 'layout_structure'>;

/** Plantilla de ejemplo que el CMS ofrece para crear con un clic. */
export interface Preset {
  key: string;
  name: string;
  description: string;
  layout_structure: Record<string, unknown>;
  metadata_contract: ReglaMetadato[];
}

/** Valores por defecto y opciones válidas del layout_structure. */
export interface OpcionesTema {
  base: Record<string, unknown>;
  opciones: Record<string, string[]>;
  code_theme: string[];
}

export const DESTINOS: Record<TipoDestino, string> = {
  DEV_BLOG: 'Entrada de blog',
  DEV_DOC: 'Documentación',
  LANDING_CV: 'Landing / CV',
};
