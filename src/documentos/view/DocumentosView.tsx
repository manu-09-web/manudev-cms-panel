import type { MouseEvent } from 'react';
import { ESTADOS, type Estado } from '@documentos/model/documento.model';
import { DESTINOS } from '@plantillas/model/plantilla.model';
import type { Avisar } from '@shared/viewmodel/useAvisos';
import { useDocumentosViewModel } from '@documentos/viewmodel/useDocumentosViewModel';
import { fecha } from '@shared/view/formato';
import { Icono } from '@shared/view/Icono';
import { Publicando } from '@blog/view/Publicando';

const PESTANAS: (Estado | '')[] = ['', 'BORRADOR', 'EN_REVISION', 'PUBLICADO', 'ARCHIVADO'];

export function DocumentosView({ avisar }: { avisar: Avisar }) {
  const {
    estado, setEstado, busqueda, setBusqueda, etiqueta, setEtiqueta, docs, visibles, conteo, enlaceEnElBlog,
    publicando, publicar, duplicar, eliminar, cerrarPublicando,
  } = useDocumentosViewModel(avisar);

  // Los botones están dentro de una fila que abre el editor: se frena el clic para que no pase a la fila
  const alHacerClic = (accion: () => void) => (e: MouseEvent) => { e.stopPropagation(); accion(); };

  return (
    <section>
      <header className="md-encabezado">
        <div>
          <h1>Documentos</h1>
          <p className="md-nota">Tus entradas, de borrador a publicadas en el blog.</p>
        </div>
        <a className="md-btn" href="#nuevo"><Icono nombre="mas" /> Nuevo documento</a>
      </header>

      <div className="md-pestanas" role="tablist">
        {PESTANAS.map((e) => (
          <button key={e} role="tab" aria-selected={estado === e} className={estado === e ? 'activo' : ''} onClick={() => setEstado(e)}>
            {e ? ESTADOS[e] : 'Todos'} <span className="md-conteo">{docs ? conteo(e) : '·'}</span>
          </button>
        ))}
      </div>

      <div className="md-barra-filtros">
        <input className="md-buscar" type="search" placeholder="Buscar por título o slug…" value={busqueda}
               onChange={(e) => setBusqueda(e.target.value)} />
        {etiqueta && <button className="md-chip activo" onClick={() => setEtiqueta('')}>#{etiqueta} ✕</button>}
      </div>

      {docs === null && <p className="md-nota">Cargando…</p>}
      {docs && visibles.length === 0 && (
        <div className="md-tarjeta md-vacio">
          <Icono nombre="documentos" tam={28} />
          <p>{busqueda || estado || etiqueta ? 'Nada coincide con los filtros.' : 'Todavía no hay documentos.'}</p>
          <a className="md-btn md-btn-fantasma" href="#nuevo">Escribir uno</a>
        </div>
      )}
      {visibles.length > 0 && (
        <div className="md-tarjeta md-tabla-caja">
          <table className="md-tabla">
            <thead>
              <tr><th>Título</th><th>Estado</th><th>Actualizado</th><th aria-label="Acciones" /></tr>
            </thead>
            <tbody>
              {visibles.map((d) => (
                <tr key={d.document_id} onClick={() => { window.location.hash = `editor/${d.document_id}`; }}>
                  <td>
                    <strong>{d.title}</strong>
                    <div className="md-nota md-mono">/{d.slug} · {DESTINOS[d.content_type]}</div>
                    {d.tags.length > 0 && (
                      <div className="md-etiquetas">
                        {d.tags.map((t) => (
                          <button key={t} className="md-etiqueta" onClick={(e) => { e.stopPropagation(); setEtiqueta(t); }}>#{t}</button>
                        ))}
                      </div>
                    )}
                  </td>
                  <td><span className={`md-estado md-estado-${d.status}`}>{ESTADOS[d.status]}</span></td>
                  <td className="md-nota md-mono">{fecha(d.updated_at)}</td>
                  <td>
                    <div className="md-acciones-fila">
                      {(d.status === 'BORRADOR' || d.status === 'EN_REVISION') && (
                        <button className="md-btn md-btn-fantasma md-btn-chico" onClick={alHacerClic(() => publicar(d))}>
                          <Icono nombre="publicar" /> Publicar
                        </button>
                      )}
                      {d.status === 'PUBLICADO' && enlaceEnElBlog(d) && (
                        <a className="md-btn md-btn-fantasma md-btn-chico" href={enlaceEnElBlog(d)!}
                           target="_blank" rel="noopener" onClick={(e) => e.stopPropagation()}>
                          <Icono nombre="ver" /> Ver
                        </a>
                      )}
                      <button className="md-btn md-btn-fantasma md-btn-icono" title="Duplicar como borrador"
                              onClick={alHacerClic(() => duplicar(d))}><Icono nombre="copiar" /></button>
                      {(d.status === 'BORRADOR' || d.status === 'EN_REVISION') && (
                        <button className="md-btn md-btn-peligro md-btn-icono" title="Eliminar borrador"
                                onClick={alHacerClic(() => eliminar(d))}><Icono nombre="borrar" /></button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {publicando && (
        <Publicando titulo={publicando.doc.title} slug={publicando.doc.slug} generadorAvisado={publicando.avisado}
                    alCerrar={cerrarPublicando} />
      )}
    </section>
  );
}
