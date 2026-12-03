// Una página de resultados con paginación por cursor (así responden los listados del CMS)

export interface Pagina<T> {
  items: T[];
  next_cursor: string | null;
}
