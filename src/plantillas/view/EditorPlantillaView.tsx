import { useState, type ReactNode } from 'react';
import { DESTINOS, type TipoCampo, type TipoDestino } from '@plantillas/model/plantilla.model';
import type { Avisar } from '@shared/viewmodel/useAvisos';
import { COLORES_CLARO, useEditorPlantillaViewModel } from '@plantillas/viewmodel/useEditorPlantillaViewModel';
import { Icono } from '@shared/view/Icono';
import { MuestraBlog, type VistaMuestra } from '@plantillas/view/MuestraBlog';

interface Props {
  templateId?: string;
  avisar: Avisar;
}

type Opciones = [string, string][];

const ACENTOS = ['#2563eb', '#7c3aed', '#059669', '#ea580c', '#e11d48', '#0ea5e9', '#18181b'];

const FUENTES: Opciones = [
  ['inter', 'Inter'], ['jakarta', 'Plus Jakarta Sans'], ['space-grotesk', 'Space Grotesk'],
  ['ibm-plex-sans', 'IBM Plex Sans'], ['geist', 'Geist'], ['newsreader', 'Newsreader · serif'],
  ['lora', 'Lora · serif'], ['merriweather', 'Merriweather · serif'],
];
const FUENTES_CODIGO: Opciones = [
  ['jetbrains-mono', 'JetBrains Mono'], ['fira-code', 'Fira Code'], ['ibm-plex-mono', 'IBM Plex Mono'], ['geist-mono', 'Geist Mono'],
];

const ESTILOS_DE_BLOQUE: { clave: string; titulo: string; opciones: Opciones }[] = [
  { clave: 'h2_style', titulo: 'Encabezados', opciones: [['clean', 'limpio'], ['bottom-rule', 'subrayado'], ['left-accent', 'barra lateral'], ['numbered', 'numerados']] },
  { clave: 'paragraph_style', titulo: 'Primer párrafo', opciones: [['standard', 'normal'], ['dropcap', 'letra capital'], ['lead', 'destacado']] },
  { clave: 'callout_style', titulo: 'Avisos', opciones: [['left-bar', 'barra lateral'], ['outlined', 'contorno'], ['soft-tint', 'tinte suave'], ['banner', 'banner']] },
  { clave: 'list_style', titulo: 'Listas', opciones: [['disc', 'viñeta'], ['accent-dot', 'punto de color'], ['check', 'palomita'], ['steps', 'pasos']] },
  { clave: 'quote_style', titulo: 'Citas', opciones: [['left-border', 'borde'], ['editorial-mark', 'comillas grandes'], ['centered-serif', 'centrada'], ['card', 'tarjeta']] },
  { clave: 'image_frame', titulo: 'Imágenes', opciones: [['clean', 'limpia'], ['bordered', 'con marco'], ['elevated', 'elevada'], ['rounded', 'redondeada']] },
  { clave: 'divider_style', titulo: 'Separadores', opciones: [['solid', 'línea'], ['dashed', 'guiones'], ['dots', 'puntos'], ['fade', 'degradado']] },
];

function Elegir({ valor, opciones, alCambiar }: { valor: string; opciones: Opciones; alCambiar: (v: string) => void }) {
  return (
    <div className="md-segmentos" role="radiogroup">
      {opciones.map(([v, texto]) => (
        <button key={v} type="button" role="radio" aria-checked={valor === v}
                className={valor === v ? 'activo' : ''} onClick={() => alCambiar(v)}>{texto}</button>
      ))}
    </div>
  );
}

function Grupo({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <div className="md-campo"><span>{titulo}</span>{children}</div>;
}

function Deslizador({ titulo, valor, min, max, paso, unidad, alCambiar }: {
  titulo: string; valor: number; min: number; max: number; paso: number; unidad: string; alCambiar: (v: number) => void;
}) {
  return (
    <label className="md-campo md-deslizador">
      <span>{titulo} <strong className="md-mono">{valor}{unidad}</strong></span>
      <input type="range" min={min} max={max} step={paso} value={valor} onChange={(e) => alCambiar(Number(e.target.value))} />
    </label>
  );
}

export function EditorPlantillaView({ templateId, avisar }: Props) {
  const {
    form, opciones, tema, cargando, guardando, esTema,
    cambiar, poner, usarColoresDeLaPaleta, cambiarRegla, agregarRegla, quitarRegla, guardar, usarComoTema,
  } = useEditorPlantillaViewModel(templateId, avisar);
  const [vista, setVista] = useState<VistaMuestra>('entrada');
  const texto = (clave: string) => String(tema[clave] ?? '');
  const numero = (clave: string) => Number(tema[clave] ?? 0);

  if (cargando) return <p className="md-nota">Cargando…</p>;

  return (
    <form onSubmit={(e) => { e.preventDefault(); guardar(); }}>
      <header className="md-encabezado">
        <div>
          <a className="md-nota md-mono" href="#plantillas">← plantillas</a>
          <h1>{templateId ? form.name || 'Plantilla' : 'Nueva plantilla'}</h1>
          {esTema && <span className="md-sello">tema del blog</span>}
        </div>
        <div className="md-acciones">
          {templateId && !esTema && form.target_type === 'DEV_BLOG' && (
            <button type="button" className="md-btn md-btn-fantasma" onClick={usarComoTema}><Icono nombre="paleta" /> Usar como tema</button>
          )}
          <button className="md-btn" disabled={guardando}>{guardando ? 'Guardando…' : 'Guardar plantilla'}</button>
        </div>
      </header>

      <div className="md-editor">
        <div className="md-editor-izq">
          <div className="md-tarjeta">
            <h2>Información</h2>
            <label className="md-campo">
              <span>Nombre</span>
              <input value={form.name} required minLength={3} maxLength={80} onChange={(e) => cambiar({ name: e.target.value })} />
            </label>
            <label className="md-campo">
              <span>Descripción · para qué sirve esta plantilla</span>
              <textarea rows={2} maxLength={300} value={form.description}
                        onChange={(e) => cambiar({ description: e.target.value })} />
            </label>
            <label className="md-campo">
              <span>Tipo de documento</span>
              <select value={form.target_type} disabled={Boolean(templateId)}
                      onChange={(e) => cambiar({ target_type: e.target.value as TipoDestino })}>
                {Object.entries(DESTINOS).map(([v, t]) => <option key={v} value={v}>{t}</option>)}
              </select>
            </label>
            <label className="md-check">
              <input type="checkbox" checked={form.is_default} onChange={(e) => cambiar({ is_default: e.target.checked })} />
              Plantilla por defecto para documentos nuevos
            </label>
            <label className="md-check">
              <input type="checkbox" checked={form.allow_published_edit} disabled={Boolean(templateId)}
                     onChange={(e) => cambiar({ allow_published_edit: e.target.checked })} />
              Permitir editar entradas ya publicadas {templateId && <em className="md-nota">(no se puede cambiar después)</em>}
            </label>
          </div>

          <div className="md-tarjeta">
            <h2>1 · Estética general</h2>
            <Grupo titulo="Color de acento">
              <div className="md-colores">
                {ACENTOS.map((c) => (
                  <button key={c} type="button" className={`md-color ${tema.accent === c ? 'activo' : ''}`}
                          style={{ background: c }} aria-label={`Color ${c}`} onClick={() => poner('accent', c)} />
                ))}
                <input type="color" value={texto('accent') || '#2563eb'} onChange={(e) => poner('accent', e.target.value)} aria-label="Otro color" />
                <span className="md-mono md-nota">{texto('accent')}</span>
              </div>
            </Grupo>
            <Grupo titulo="Colores del modo claro">
              <div className="md-paleta">
                {COLORES_CLARO.map(([clave, nombre]) => (
                  <label key={clave} className="md-paleta-color">
                    <input type="color" value={texto(clave) || '#ffffff'} onChange={(e) => poner(clave, e.target.value)} />
                    <span>{nombre}</span>
                  </label>
                ))}
                <button type="button" className="md-btn md-btn-fantasma md-btn-chico"
                        onClick={usarColoresDeLaPaleta}>
                  usar los de la paleta
                </button>
              </div>
            </Grupo>
            <div className="md-dos">
              <Grupo titulo="Modo inicial"><Elegir valor={texto('mode')} opciones={[['auto', 'sistema'], ['claro', 'claro'], ['oscuro', 'oscuro']]} alCambiar={(v) => poner('mode', v)} /></Grupo>
              <Grupo titulo="Paleta del modo oscuro"><Elegir valor={texto('palette')} opciones={[['neutral', 'neutral'], ['calida', 'cálida'], ['fria', 'fría'], ['manudev', 'manu.dev']]} alCambiar={(v) => poner('palette', v)} /></Grupo>
            </div>
            <div className="md-tres">
              <label className="md-campo"><span>Letra de títulos</span>
                <select value={texto('font_heading')} onChange={(e) => poner('font_heading', e.target.value)}>
                  {FUENTES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </select>
              </label>
              <label className="md-campo"><span>Letra del texto</span>
                <select value={texto('font_body')} onChange={(e) => poner('font_body', e.target.value)}>
                  {FUENTES.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </select>
              </label>
              <label className="md-campo"><span>Letra del código</span>
                <select value={texto('font_code')} onChange={(e) => poner('font_code', e.target.value)}>
                  {FUENTES_CODIGO.map(([v, t]) => <option key={v} value={v}>{t}</option>)}
                </select>
              </label>
            </div>
            <div className="md-dos">
              <Deslizador titulo="Tamaño de letra" valor={numero('font_size')} min={14} max={19} paso={1} unidad="px" alCambiar={(v) => poner('font_size', v)} />
              <Deslizador titulo="Interlineado" valor={numero('line_height')} min={1.4} max={2} paso={0.02} unidad="" alCambiar={(v) => poner('line_height', v)} />
              <Deslizador titulo="Ancho del texto" valor={numero('width')} min={600} max={960} paso={10} unidad="px" alCambiar={(v) => poner('width', v)} />
              <Deslizador titulo="Esquinas" valor={numero('radius')} min={0} max={24} paso={1} unidad="px" alCambiar={(v) => poner('radius', v)} />
            </div>
            <Grupo titulo="Espaciado entre bloques"><Elegir valor={texto('density')} opciones={[['compacto', 'compacto'], ['comodo', 'cómodo'], ['amplio', 'amplio']]} alCambiar={(v) => poner('density', v)} /></Grupo>
            <Grupo titulo="Cabecera"><Elegir valor={texto('header')} opciones={[['minimal', 'sencilla'], ['centered', 'centrada'], ['banner', 'banner'], ['split', 'portada']]} alCambiar={(v) => poner('header', v)} /></Grupo>
            <Grupo titulo="Inicio del blog"><Elegir valor={texto('layout')} opciones={[['list', 'lista'], ['cards', 'tarjetas'], ['magazine', 'revista']]} alCambiar={(v) => poner('layout', v)} /></Grupo>
            <label className="md-campo">
              <span>Insignia de cada entrada · si está vacía se usa su primera etiqueta</span>
              <input value={texto('badge')} maxLength={40} placeholder="Ej. Tutorial" onChange={(e) => poner('badge', e.target.value)} />
            </label>
            <div className="md-checks">
              <label className="md-check"><input type="checkbox" checked={tema.show_reading_time !== false} onChange={(e) => poner('show_reading_time', e.target.checked)} />minutos de lectura</label>
              <label className="md-check"><input type="checkbox" checked={tema.show_tags !== false} onChange={(e) => poner('show_tags', e.target.checked)} />etiquetas</label>
              <label className="md-check"><input type="checkbox" checked={Boolean(tema.show_toc)} onChange={(e) => poner('show_toc', e.target.checked)} />índice al inicio</label>
            </div>
          </div>

          <div className="md-tarjeta">
            <h2>2 · Estilo de cada bloque</h2>
            {ESTILOS_DE_BLOQUE.map((b) => (
              <Grupo key={b.clave} titulo={b.titulo}><Elegir valor={texto(b.clave)} opciones={b.opciones} alCambiar={(v) => poner(b.clave, v)} /></Grupo>
            ))}
            <Grupo titulo="Código · fondo">
              <Elegir valor={texto('code_surface')} opciones={[['pizarra', 'pizarra'], ['medianoche', 'medianoche'], ['esmeralda', 'esmeralda'], ['papel', 'papel']]}
                      alCambiar={(v) => { poner('code_surface', v); if (v === 'papel' && !['friendly', 'xcode', 'solarized-light'].includes(texto('code_theme'))) poner('code_theme', 'friendly'); }} />
            </Grupo>
            <div className="md-dos">
              <label className="md-campo"><span>Código · colores</span>
                <select value={texto('code_theme')} onChange={(e) => poner('code_theme', e.target.value)}>
                  {(opciones?.code_theme ?? ['github-dark']).map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label className="md-check md-check-alto">
                <input type="checkbox" checked={tema.code_bar !== false} onChange={(e) => poner('code_bar', e.target.checked)} />
                barra con el lenguaje
              </label>
            </div>
          </div>

          <div className="md-tarjeta">
            <h2>Datos que pide cada entrada</h2>
            <p className="md-nota">Aparecen en el editor como "Metadatos". Los obligatorios se revisan antes de publicar.
              El blog usa <code>description</code> (resumen), <code>tags</code> (LIST) y <code>cover_url</code> (imagen de la tarjeta).</p>
            {form.metadata_contract.map((r, i) => (
              <div key={i} className="md-fila md-regla">
                <input placeholder="nombre del campo" value={r.field_key} onChange={(e) => cambiarRegla(i, { field_key: e.target.value })} />
                <select value={r.expected_type} onChange={(e) => cambiarRegla(i, { expected_type: e.target.value as TipoCampo })}>
                  {['STRING', 'INT', 'FLOAT', 'BOOLEAN', 'LIST'].map((t) => <option key={t}>{t}</option>)}
                </select>
                <label className="md-check">
                  <input type="checkbox" checked={r.is_required} onChange={(e) => cambiarRegla(i, { is_required: e.target.checked })} />
                  obligatorio
                </label>
                <button type="button" className="md-btn md-btn-fantasma md-btn-icono" title="Quitar" disabled={form.metadata_contract.length === 1}
                        onClick={() => quitarRegla(i)}>✕</button>
              </div>
            ))}
            <button type="button" className="md-btn md-btn-fantasma"
                    onClick={agregarRegla}>
              <Icono nombre="mas" /> Campo
            </button>
          </div>

          <details className="md-tarjeta md-detalles">
            <summary>Cómo se guarda (layout_structure)</summary>
            <pre className="md-json">{JSON.stringify(form.layout, null, 2)}</pre>
          </details>
        </div>

        <div className="md-editor-der">
          <div className="md-tarjeta md-vista">
            <div className="md-vista-barra">
              <h2>Vista previa del blog</h2>
              <Elegir valor={vista} opciones={[['entrada', 'entrada'], ['inicio', 'inicio']]} alCambiar={(v) => setVista(v as VistaMuestra)} />
            </div>
            {form.target_type === 'DEV_BLOG'
              ? <MuestraBlog tema={form.layout} vista={vista} esperaMs={200} />
              : <p className="md-nota">La vista previa es solo para plantillas de blog.</p>}
          </div>
        </div>
      </div>
    </form>
  );
}
