// Construcción: estado de la última vez que el Generador armó y subió el blog

export interface Construccion {
  build_id: string;
  status: 'EN_PROCESO' | 'LISTO' | 'FALLO';
  started_at: string | null;
  finished_at: string | null;
  url: string | null;
  pages: number | null;
  error: string | null;
}
