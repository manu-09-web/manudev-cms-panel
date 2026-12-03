import { ESTADOS, type TipoBloque } from '@documentos/model/documento.model';
import { DESTINOS, type TipoDestino } from '@plantillas/model/plantilla.model';
import type { Avisar } from '@shared/viewmodel/useAvisos';
import { useEditorViewModel } from '@editor/viewmodel/useEditorViewModel';
import { EditorDeBloque, TIPOS_DE_BLOQUE } from '@editor/view/EditorDeBloque';
import { fecha } from '@shared/view/formato';
import { Icono } from '@shared/view/Icono';
import { Publicando } from '@blog/view/Publicando';

interface Props {
  documentId?: string;
  avisar: Avisar;
}

// Solo se usa mientras llega el CSS del tema
const ESTILO_VISTA_PREVIA = `<style>
  body { font-family: Geist, system-ui, sans-serif; background: #0b0b0f; color: #e4e4e7; line-height: 1.75; padding: 24px; margin: 0; }
  h1, h2, h3 { line-height: 1.25; color: #fafafa; } a { color: #a5b4fc; }
  pre { padding: 14px; border-radius: 8px; overflow-x: auto; font: 13px/1.6 'Geist Mono', monospace; }
  .highlight { border-radius: 8px; border: 1px solid #27272a; }
  blockquote { border-left: 2px solid #818cf8; margin: 0; padding-left: 16px; color: #a1a1aa; }
  img { max-width: 100%; border-radius: 8px; } figcaption { color: #a1a1aa; font-size: .85em; }
  .callout { border: 1px solid #27272a; border-left: 3px solid #818cf8; background: #121218; padding: 12px 16px; border-radius: 6px; }
  hr { border: 0; border-top: 1px solid #27272a; }
</style>`;

export function EditorView({ documentId, avisar }: Props) {
  const {
    cargando, doc, ocupado, sucio, guardadoEn, title, slug, contentType, templateId, metadata, bloques, nuevoTipo,
    vistaPrevia, metricas, publicando, urlBlog, subiendoPortada,
    estado, soloLectura, publicado, compatibles, contrato, temaDelDoc, cssDelTema, palabras,
    cambiarTitulo, cambiarSlug, cambiarTipo, cambiarPlantilla, ponerMetadato, subirPortada,
    cambiarBloque, moverBloque, quitarBloque, agregarBloque, setNuevoTipo,
    guardar, revisar, publicar, archivar, duplicar, eliminar, cerrarPublicando,
  } = useEditorViewModel(documentId, avisar);

  // La vista previa usa el CSS real del blog con el tema de la plantilla del documento
  const modoDelTema = temaDelDoc.mode === 'claro' || temaDelDoc.mode === 'oscuro' ? ` data-tema="${temaDelDoc.mode}"` : '';
  const documentoDeVista = cssDelTema === null ? ESTILO_VISTA_PREVIA + vistaPrevia
    : `<!doctype html><html${modoDelTema}><head><meta charset="utf-8">`
      + `<style>${cssDelTema}</style></head><body><main class="contenedor">${vistaPrevia}</main></body></html>`;

  if (cargando) return <p className="md-nota">Cargando…</p>;
  if (documentId && !doc) return <p className="md-nota">No se encontró el documento. <a href="#documentos">Volver</a></p>;

  return (
    <section>
      <header className="md-encabezado">
        <div>
          <a className="md-nota md-mono" href="#documentos">← documentos</a>
          <h1>{documentId ? title || 'Sin título' : 'Nuevo documento'}</h1>
          {doc && (
            <p className="md-nota">
              <span className={`md-estado md-estado-${doc.status}`}>{ESTADOS[doc.status]}</span>
              <span className="md-mono">
                {' '}· {sucio ? 'cambios sin guardar' : guardadoEn ? `guardado ${guardadoEn}` : `actualizado ${fecha(doc.updated_at)}`}
                {' '}· {palabras} palabras · {Math.max(1, Math.round(palabras / 200))} min
              </span>
            </p>
          )}
        </div>
        <div className="md-acciones">
          {!soloLectura && (
            <button className="md-btn" disabled={ocupado || (!sucio && Boolean(documentId))} onClick={() => guardar()}
                    title="Ctrl+S">
              {documentId ? 'Guardar' : 'Crear borrador'} <kbd>ctrl s</kbd>
            </button>
          )}
          {estado === 'BORRADOR' && (
            <button className="md-btn md-btn-fantasma" disabled={ocupado || sucio} onClick={revisar}>Mandar a revisión</button>
          )}
          {(estado === 'BORRADOR' || estado === 'EN_REVISION') && (
            <>
              <button className="md-btn md-btn-exito" disabled={ocupado || sucio} onClick={publicar}
                      title={sucio ? 'Guarda primero' : 'Publica la entrada y actualiza el blog'}>
                <Icono nombre="publicar" /> Publicar en el blog
              </button>
              <button className="md-btn md-btn-peligro" disabled={ocupado} onClick={eliminar}>Eliminar</button>
            </>
          )}
          {estado === 'PUBLICADO' && urlBlog && (
            <a className="md-btn md-btn-fantasma" href={`${urlBlog.replace(/\/$/, '')}/blog/${slug}/`} target="_blank" rel="noopener">
              <Icono nombre="ver" /> Ver en el blog
            </a>
          )}
          {documentId && (
            <button className="md-btn md-btn-fantasma md-btn-icono" title="Duplicar como borrador" disabled={ocupado} onClick={duplicar}>
              <Icono nombre="copiar" />
            </button>
          )}
          {estado === 'PUBLICADO' && (
            <button className="md-btn md-btn-peligro" disabled={ocupado} onClick={archivar}>Archivar</button>
          )}
        </div>
      </header>

      {soloLectura && (
        <p className="md-nota md-aviso-linea">
          {estado === 'ARCHIVADO' ? 'Archivado: solo lectura.' : 'Su plantilla no permite editar después de publicar.'}
        </p>
      )}

      {publicando !== null && (
        <Publicando titulo={title} slug={slug} generadorAvisado={publicando} alCerrar={cerrarPublicando} />
      )}

      <div className="md-editor">
        <div className="md-editor-izq">
          <div className="md-tarjeta">
            <h2>Datos</h2>
            <label className="md-campo">
              <span>Título</span>
              <input value={title} disabled={soloLectura} onChange={(e) => cambiarTitulo(e.target.value)} />
            </label>
            <label className="md-campo">
              <span>Slug · dirección: <span className="md-mono">/blog/{slug || '…'}</span></span>
              <input className="md-mono" value={slug} disabled={soloLectura || publicado}
                     onChange={(e) => cambiarSlug(e.target.value)} />
            </label>
            <div className="md-fila">
              <label className="md-campo">
                <span>Tipo</span>
                <select value={contentType} disabled={Boolean(documentId)}
                        onChange={(e) => cambiarTipo(e.target.value as TipoDestino)}>
                  {Object.entries(DESTINOS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </select>
              </label>
              <label className="md-campo">
                <span>Plantilla</span>
                <select value={templateId} disabled={soloLectura || publicado}
                        onChange={(e) => cambiarPlantilla(e.target.value)}>
                  {compatibles.length === 0 && <option value="">No hay plantillas de este tipo</option>}
                  {compatibles.map((p) => <option key={p.template_id} value={p.template_id}>{p.name}</option>)}
                </select>
              </label>
            </div>
            {compatibles.length === 0 && !publicado && (
              <p className="md-nota">Primero <a href="#plantillas">crea una plantilla</a> de tipo {DESTINOS[contentType]}.</p>
            )}
          </div>

          {contrato.length > 0 && (
            <div className="md-tarjeta">
              <h2>Metadatos</h2>
              {contrato.map((regla) => {
                const valor = metadata[regla.field_key];
                const poner = (texto: string, marcado = false) => ponerMetadato(regla, texto, marcado);
                if (regla.expected_type === 'BOOLEAN') {
                  return (
                    <label key={regla.field_key} className="md-check">
                      <input type="checkbox" checked={Boolean(valor)} disabled={soloLectura}
                             onChange={(e) => poner('', e.target.checked)} />
                      {regla.field_key}{regla.is_required && ' *'}
                    </label>
                  );
                }
                if (regla.field_key === 'cover_url') {
                  return (
                    <div key={regla.field_key} className="md-campo">
                      <span className="md-mono">cover_url{regla.is_required && ' *'} <em>imagen de la tarjeta en el blog</em></span>
                      {typeof valor === 'string' && valor && <img className="md-miniatura" src={valor} alt="" />}
                      <div className="md-fila">
                        <input value={typeof valor === 'string' ? valor : ''} disabled={soloLectura} placeholder="https://…"
                               onChange={(e) => poner(e.target.value)} />
                        {!soloLectura && (
                          <label className="md-btn md-btn-fantasma">
                            <input type="file" accept="image/*" hidden onChange={(e) => subirPortada(e.target.files?.[0])} />
                            {subiendoPortada ? 'Subiendo…' : 'Subir'}
                          </label>
                        )}
                      </div>
                    </div>
                  );
                }
                return (
                  <label key={regla.field_key} className="md-campo">
                    <span className="md-mono">{regla.field_key}{regla.is_required && ' *'} <em>{regla.expected_type}{regla.expected_type === 'LIST' && ' · separado por comas'}</em></span>
                    <input type={regla.expected_type === 'INT' || regla.expected_type === 'FLOAT' ? 'number' : 'text'}
                           value={Array.isArray(valor) ? valor.join(', ') : valor === undefined ? '' : String(valor)}
                           disabled={soloLectura} onChange={(e) => poner(e.target.value)} />
                  </label>
                );
              })}
            </div>
          )}

          <div className="md-tarjeta">
            <h2>Contenido</h2>
            {bloques.length === 0 && <p className="md-nota">Agrega el primer bloque (ctrl + enter).</p>}
            {bloques.map((b, i) => (
              <EditorDeBloque key={b.block_id} bloque={b} numero={i + 1} total={bloques.length} soloLectura={soloLectura}
                              avisar={avisar}
                              alCambiar={(c) => cambiarBloque(i, c)} alMover={(d) => moverBloque(i, d)}
                              alBorrar={() => quitarBloque(i)} />
            ))}
            {!soloLectura && (
              <div className="md-fila md-agregar">
                <select value={nuevoTipo} onChange={(e) => setNuevoTipo(e.target.value as TipoBloque)}>
                  {Object.entries(TIPOS_DE_BLOQUE).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </select>
                <button type="button" className="md-btn md-btn-fantasma" onClick={() => agregarBloque()}>
                  + Agregar bloque <kbd>ctrl enter</kbd>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="md-editor-der">
          <div className="md-tarjeta md-vista">
            <div className="md-vista-barra">
              <h2>Vista previa</h2>
              <span className="md-nota md-mono">con el tema de la plantilla · se actualiza al escribir</span>
            </div>
            <iframe title="Vista previa" sandbox="" srcDoc={documentoDeVista} />
          </div>

          {doc?.latest_review && (
            <div className="md-tarjeta">
              <h2>Revisión</h2>
              <p className="md-nota md-mono">{fecha(doc.latest_review.audited_at)}</p>
              {doc.latest_review.findings.length === 0 ? (
                <p>Sin observaciones ✓</p>
              ) : (
                <ul className="md-hallazgos">
                  {doc.latest_review.findings.map((h, i) => (
                    <li key={i}>
                      {h.order_index ? <strong>Bloque {h.order_index}: </strong> : null}
                      {String(h.issue ?? JSON.stringify(h))}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {publicado && (
            <div className="md-tarjeta">
              <h2>Métricas · 30 días</h2>
              {metricas === null && <p className="md-nota">Cargando…</p>}
              {typeof metricas === 'string' && <p className="md-nota">{metricas}</p>}
              {metricas && typeof metricas === 'object' && (
                <div className="md-numeros">
                  <div><strong>{metricas.views_total}</strong><span>vistas</span></div>
                  <div><strong>{metricas.unique_visitors}</strong><span>visitantes</span></div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
