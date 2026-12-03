// Métricas: visitas de una entrada y del blog completo (vienen de la API de Métricas, pasando por el CMS)

export interface Metricas {
  document_id: string;
  views_total: number;
  unique_visitors: number;
  desde: string;
  hasta: string;
}

export interface ResumenBlog {
  pageviews: number;
  sesiones: number;
  visitantes: number;
  por_dia: { dia: string; pageviews: number }[];
  por_ruta: { ruta: string; pageviews: number }[];
  por_referrer: { origen: string; pageviews: number }[];
}
