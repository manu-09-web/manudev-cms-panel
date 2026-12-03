// Las secciones del menú lateral. "pantallas" son las rutas que dejan resaltada cada sección.
export interface Seccion {
  ruta: 'documentos' | 'blog' | 'plantillas' | 'dashboard';
  tecla: string;
  pantallas: string[];
}

export const SECCIONES: Seccion[] = [
  { ruta: 'documentos', tecla: '1', pantallas: ['documentos', 'editor', 'nuevo'] },
  { ruta: 'blog', tecla: '2', pantallas: ['blog'] },
  { ruta: 'plantillas', tecla: '3', pantallas: ['plantillas', 'plantilla'] },
  { ruta: 'dashboard', tecla: '4', pantallas: ['dashboard'] },
];

/** Alt + tecla → ruta */
export const ATAJOS: Record<string, string> = Object.fromEntries(SECCIONES.map((s) => [s.tecla, s.ruta]));
