// Ventana que acompaña la publicación: el documento ya quedó publicado y el Generador arma el blog.
import type { ReactNode } from 'react';
import { usePublicando } from '@blog/viewmodel/usePublicando';
import { Icono } from '@shared/view/Icono';

interface Props {
  titulo: string;
  slug: string;
  generadorAvisado: boolean;
  alCerrar: () => void;
}

function Paso({ estado, children }: { estado: 'listo' | 'trabajando' | 'error' | 'pendiente'; children: ReactNode }) {
  const simbolo = { listo: '✓', trabajando: '…', error: '✕', pendiente: '·' }[estado];
  return <li className={`md-paso md-paso-${estado}`}><span>{simbolo}</span><div>{children}</div></li>;
}

export function Publicando({ titulo, slug, generadorAvisado, alCerrar }: Props) {
  const { construccion, error, terminado, enlace, estadoBlog } = usePublicando(generadorAvisado, slug);

  return (
    <div className="md-fondo-modal" role="dialog" aria-modal="true" aria-labelledby="titulo-publicando">
      <div className="md-tarjeta md-modal">
        <h2 id="titulo-publicando">Publicando en el blog</h2>
        <p className="md-modal-titulo">{titulo}</p>
        <ol className="md-pasos">
          <Paso estado="listo">Documento publicado en el CMS</Paso>
          <Paso estado={estadoBlog}>
            {!generadorAvisado && 'El generador no respondió. Ve a Blog y pulsa "Publicar blog ahora".'}
            {generadorAvisado && estadoBlog === 'trabajando' && 'El generador está armando el blog y subiéndolo…'}
            {generadorAvisado && estadoBlog === 'listo' && `Blog actualizado (${construccion?.pages ?? 0} entradas)`}
            {generadorAvisado && estadoBlog === 'error' && (construccion?.error || error)}
          </Paso>
          <Paso estado={enlace && estadoBlog === 'listo' ? 'listo' : 'pendiente'}>
            {enlace && estadoBlog === 'listo'
              ? <a href={enlace} target="_blank" rel="noopener"><Icono nombre="ver" /> Ver la entrada en el blog</a>
              : 'En línea'}
          </Paso>
        </ol>
        <div className="md-acciones">
          <button className="md-btn" onClick={alCerrar}>{terminado || !generadorAvisado ? 'Listo' : 'Cerrar (sigue en segundo plano)'}</button>
        </div>
      </div>
    </div>
  );
}
