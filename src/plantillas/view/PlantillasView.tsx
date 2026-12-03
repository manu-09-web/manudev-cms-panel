import { DESTINOS } from '@plantillas/model/plantilla.model';
import type { Avisar } from '@shared/viewmodel/useAvisos';
import { usePlantillasViewModel } from '@plantillas/viewmodel/usePlantillasViewModel';
import { Icono } from '@shared/view/Icono';
import { MuestraBlog } from '@plantillas/view/MuestraBlog';

const NOMBRES: Record<string, Record<string, string>> = {
  layout: { list: 'inicio en lista', cards: 'inicio en tarjetas', magazine: 'inicio tipo revista' },
  header: { minimal: 'cabecera sencilla', centered: 'cabecera centrada', banner: 'cabecera banner', split: 'cabecera portada' },
  font_heading: { inter: 'Inter', jakarta: 'Plus Jakarta Sans', 'space-grotesk': 'Space Grotesk', 'ibm-plex-sans': 'IBM Plex Sans',
                  geist: 'Geist', newsreader: 'Newsreader', lora: 'Lora', merriweather: 'Merriweather', sans: 'Geist', serif: 'Newsreader' },
};

function chips(layout: Record<string, unknown>): string[] {
  return (['font_heading', 'header', 'layout'] as const)
    .map((clave) => NOMBRES[clave][String(layout[clave] ?? '')])
    .filter(Boolean);
}

export function PlantillasView({ avisar }: { avisar: Avisar }) {
  const { plantillas, presets, blog, usarComoTema, crearDesdePreset, duplicar, eliminar } = usePlantillasViewModel(avisar);

  return (
    <section>
      <header className="md-encabezado">
        <div>
          <h1>Plantillas</h1>
          <p className="md-nota">Cada plantilla define cómo se ve el blog y qué datos pide cada entrada.</p>
        </div>
        <a className="md-btn" href="#plantilla/nueva"><Icono nombre="mas" /> Plantilla en blanco</a>
      </header>

      {plantillas === null && <p className="md-nota">Cargando…</p>}
      {plantillas?.length === 0 && (
        <div className="md-tarjeta md-vacio"><p>Todavía no tienes plantillas. Empieza con uno de los ejemplos de abajo.</p></div>
      )}

      <div className="md-galeria">
        {plantillas?.map((p) => {
          const esTema = blog?.theme_template_id === p.template_id;
          return (
            <article key={p.template_id} className={`md-tarjeta md-plantilla ${esTema ? 'md-plantilla-tema' : ''}`}>
              <a href={`#plantilla/${p.template_id}`} className="md-plantilla-muestra" aria-label={`Editar ${p.name}`}>
                {p.target_type === 'DEV_BLOG'
                  ? <MuestraBlog tema={p.layout_structure} miniatura tituloBlog={blog?.title ?? 'manu.dev'} />
                  : <div className="md-muestra-cargando">sin vista previa para {DESTINOS[p.target_type]}</div>}
              </a>
              <div className="md-plantilla-cuerpo">
                <div className="md-plantilla-titulo">
                  <h3>{p.name}</h3>
                  {esTema && <span className="md-sello">tema del blog</span>}
                  {p.is_default && <span className="md-sello md-sello-suave">por defecto</span>}
                </div>
                <p className="md-nota">{p.description || 'Sin descripción.'}</p>
                <div className="md-chips">
                  {chips(p.layout_structure).map((c) => <span key={c} className="md-chip-dato">{c}</span>)}
                  <span className="md-chip-dato">{p.allow_published_edit ? 'editable al publicar' : 'se congela al publicar'}</span>
                </div>
                <div className="md-acciones">
                  <a className="md-btn md-btn-fantasma" href={`#plantilla/${p.template_id}`}><Icono nombre="editar" /> Editar</a>
                  {p.target_type === 'DEV_BLOG' && !esTema && (
                    <button className="md-btn md-btn-fantasma" onClick={() => usarComoTema(p)}><Icono nombre="paleta" /> Usar como tema</button>
                  )}
                  <button className="md-btn md-btn-fantasma md-btn-icono" title="Duplicar" onClick={() => duplicar(p)}><Icono nombre="copiar" /></button>
                  <button className="md-btn md-btn-peligro md-btn-icono" title="Borrar" onClick={() => eliminar(p)}><Icono nombre="borrar" /></button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {presets.length > 0 && (
        <>
          <h2 className="md-subtitulo">Empezar desde un ejemplo</h2>
          <div className="md-galeria">
            {presets.map((preset) => (
              <article key={preset.key} className="md-tarjeta md-plantilla md-plantilla-ejemplo">
                <div className="md-plantilla-muestra"><MuestraBlog tema={preset.layout_structure} miniatura /></div>
                <div className="md-plantilla-cuerpo">
                  <div className="md-plantilla-titulo"><h3>{preset.name}</h3><span className="md-sello md-sello-suave">ejemplo</span></div>
                  <p className="md-nota">{preset.description}</p>
                  <div className="md-chips">{chips(preset.layout_structure).map((c) => <span key={c} className="md-chip-dato">{c}</span>)}</div>
                  <div className="md-acciones">
                    <button className="md-btn" onClick={() => crearDesdePreset(preset)}><Icono nombre="mas" /> Crear con este estilo</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
