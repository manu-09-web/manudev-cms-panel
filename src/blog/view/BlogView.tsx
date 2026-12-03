import type { AjustesBlog } from '@blog/model/blog.model';
import type { Construccion } from '@blog/model/construccion.model';
import type { Avisar } from '@shared/viewmodel/useAvisos';
import { useBlogViewModel } from '@blog/viewmodel/useBlogViewModel';
import { fecha } from '@shared/view/formato';

const ESTADO_CONSTRUCCION: Record<Construccion['status'], string> = {
  EN_PROCESO: 'Armando y subiendo…',
  LISTO: 'Publicado',
  FALLO: 'Falló',
};

export function BlogView({ avisar }: { avisar: Avisar }) {
  const { ajustes, plantillas, construccion, errorGenerador, cambiar, guardar, publicar } = useBlogViewModel(avisar);

  const campo = (clave: keyof AjustesBlog, etiqueta: string, tipo = 'text') => (
    <label className="md-campo">
      <span>{etiqueta}</span>
      <input type={tipo} value={ajustes?.[clave] ?? ''} onChange={(e) => cambiar(clave, e.target.value)} />
    </label>
  );

  return (
    <section>
      <header className="md-encabezado">
        <div>
          <h1>Blog</h1>
          <p className="md-nota">Lo que ven tus lectores. Al publicar, el generador lo arma y lo sube a Vercel.</p>
        </div>
        <button className="md-btn" disabled={construccion?.status === 'EN_PROCESO'} onClick={publicar}>
          Publicar blog ahora
        </button>
      </header>

      <div className="md-tarjeta">
        <h2>Última publicación</h2>
        {errorGenerador && <p className="md-error">{errorGenerador}</p>}
        {!construccion && !errorGenerador && <p className="md-nota">Todavía no se ha publicado el blog.</p>}
        {construccion && (
          <dl className="md-datos">
            <dt>estado</dt>
            <dd><span className={`md-estado md-construccion-${construccion.status}`}>{ESTADO_CONSTRUCCION[construccion.status]}</span></dd>
            <dt>inicio</dt><dd className="md-mono">{fecha(construccion.started_at)}</dd>
            <dt>fin</dt><dd className="md-mono">{fecha(construccion.finished_at)}</dd>
            {construccion.pages !== null && <><dt>entradas</dt><dd className="md-mono">{construccion.pages}</dd></>}
            {construccion.url && (
              <><dt>dirección</dt><dd><a className="md-mono" href={construccion.url} target="_blank" rel="noopener">{construccion.url}</a></dd></>
            )}
            {construccion.error && <><dt>error</dt><dd className="md-error">{construccion.error}</dd></>}
          </dl>
        )}
      </div>

      {ajustes && (
        <form className="md-tarjeta md-formulario" onSubmit={(e) => { e.preventDefault(); guardar(); }}>
          <h2>Ajustes</h2>
          {campo('title', 'Título del blog')}
          {campo('description', 'Descripción (sale en Google y en la portada)')}
          {campo('author', 'Autor')}
          <label className="md-campo">
            <span>Tema (plantilla de tipo blog; su layout_structure.accent es el color de acento)</span>
            <select value={ajustes.theme_template_id ?? ''}
                    onChange={(e) => cambiar('theme_template_id', e.target.value || null)}>
              <option value="">Tema por defecto</option>
              {plantillas.map((p) => <option key={p.template_id} value={p.template_id}>{p.name}</option>)}
            </select>
          </label>
          {campo('github_url', 'GitHub (https://…)', 'url')}
          {campo('linkedin_url', 'LinkedIn (https://…)', 'url')}
          {campo('portfolio_url', 'Portafolio (https://…)', 'url')}
          <div className="md-acciones"><button className="md-btn">Guardar ajustes</button></div>
        </form>
      )}
    </section>
  );
}
