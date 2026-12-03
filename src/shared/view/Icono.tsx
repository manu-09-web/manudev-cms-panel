// Íconos de línea (SVG) para que todo use el mismo grosor y tamaño
const TRAZOS = {
  documentos: 'M7 3h7l5 5v13H7z M14 3v5h5 M10 13h6 M10 17h6',
  blog: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z M3 12h18 M12 3c2.5 3 2.5 15 0 18 M12 3c-2.5 3-2.5 15 0 18',
  plantillas: 'M4 4h16v6H4z M4 14h7v6H4z M15 14h5v6h-5z',
  dashboard: 'M4 20V10 M10 20V4 M16 20v-7 M22 20H2',
  mas: 'M12 5v14 M5 12h14',
  copiar: 'M9 9h11v11H9z M5 15H4V4h11v1',
  ver: 'M2 12s4-7 10-7s10 7 10 7s-4 7-10 7S2 12 2 12z M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z',
  publicar: 'M4 12l16-8l-6 16l-3-7z M11 13l9-9',
  borrar: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13',
  editar: 'M4 20h4L19 9l-4-4L4 16z M14 6l4 4',
  estrella: 'M12 3l2.8 5.8l6.2.9l-4.5 4.4l1 6.2l-5.5-2.9l-5.5 2.9l1-6.2L3 9.7l6.2-.9z',
  paleta: 'M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5s1-1.5 2-1.5h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z M7.5 11.5h.01 M10 7.5h.01 M15 7.5h.01',
} as const;

export type NombreIcono = keyof typeof TRAZOS;

export function Icono({ nombre, tam = 16 }: { nombre: NombreIcono; tam?: number }) {
  return (
    <svg width={tam} height={tam} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7}
         strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="md-icono">
      <path d={TRAZOS[nombre]} />
    </svg>
  );
}
