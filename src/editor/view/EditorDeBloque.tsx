import type { Bloque, TipoBloque } from '@documentos/model/documento.model';
import type { Avisar } from '@shared/viewmodel/useAvisos';
import { useSubirImagen } from '@editor/viewmodel/useSubirImagen';

export const TIPOS_DE_BLOQUE: Record<TipoBloque, string> = {
  HEADING: 'Encabezado',
  PARAGRAPH: 'Párrafo',
  CODE: 'Código',
  IMAGE: 'Imagen',
  QUOTE: 'Cita',
  SECTION: 'Sección',
  LIST: 'Lista',
  CALLOUT: 'Aviso',
  DIVIDER: 'Separador',
};

interface Props {
  bloque: Bloque;
  numero: number;
  total: number;
  soloLectura: boolean;
  avisar: Avisar;
  alCambiar: (contenido: Record<string, unknown>) => void;
  alMover: (direccion: -1 | 1) => void;
  alBorrar: () => void;
}

export function EditorDeBloque({ bloque, numero, total, soloLectura, avisar, alCambiar, alMover, alBorrar }: Props) {
  const { subiendo, subir } = useSubirImagen(avisar);
  const c = bloque.content_payload;
  const texto = (clave: string) => (typeof c[clave] === 'string' ? (c[clave] as string) : '');
  const poner = (clave: string, valor: unknown) => alCambiar({ ...c, [clave]: valor });

  async function ponerImagen(archivo: File | undefined) {
    const imagen = await subir(archivo);
    if (!imagen) return;
    // El alt se propone a partir del nombre del archivo; conviene corregirlo con lo que se ve
    const alt = texto('alt') || archivo!.name.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ');
    alCambiar({ ...c, url: imagen.url, alt });
  }

  const campo = (clave: string, etiqueta: string, largo = false, mono = false) => (
    <label className="md-campo">
      <span>{etiqueta}</span>
      {largo ? (
        <textarea className={mono ? 'md-mono' : ''} rows={mono ? 6 : 3} value={texto(clave)}
                  disabled={soloLectura} onChange={(e) => poner(clave, e.target.value)} />
      ) : (
        <input value={texto(clave)} disabled={soloLectura} onChange={(e) => poner(clave, e.target.value)} />
      )}
    </label>
  );

  return (
    <div className="md-bloque">
      <div className="md-bloque-barra">
        <span className="md-bloque-tipo">{numero}. {TIPOS_DE_BLOQUE[bloque.block_type]}</span>
        {!soloLectura && (
          <span className="md-bloque-acciones">
            <button type="button" title="Subir" disabled={numero === 1} onClick={() => alMover(-1)}>↑</button>
            <button type="button" title="Bajar" disabled={numero === total} onClick={() => alMover(1)}>↓</button>
            <button type="button" title="Quitar" onClick={alBorrar}>✕</button>
          </span>
        )}
      </div>

      {bloque.block_type === 'HEADING' && (
        <div className="md-fila">
          {campo('text', 'Texto')}
          <label className="md-campo md-campo-corto">
            <span>Nivel</span>
            <select value={Number(c.level ?? 2)} disabled={soloLectura} onChange={(e) => poner('level', Number(e.target.value))}>
              <option value={2}>H2</option>
              <option value={3}>H3</option>
            </select>
          </label>
        </div>
      )}
      {bloque.block_type === 'PARAGRAPH' && campo('text', 'Texto', true)}
      {bloque.block_type === 'CODE' && (
        <>
          {campo('language', 'Lenguaje (kotlin, python, js…)')}
          {campo('code', 'Código', true, true)}
        </>
      )}
      {bloque.block_type === 'IMAGE' && (
        <>
          {!soloLectura && (
            <label className={`md-soltar ${subiendo ? 'subiendo' : ''}`}
                   onDragOver={(e) => e.preventDefault()}
                   onDrop={(e) => { e.preventDefault(); ponerImagen(e.dataTransfer.files[0]); }}>
              <input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" hidden
                     onChange={(e) => ponerImagen(e.target.files?.[0])} />
              {subiendo ? 'Subiendo…' : 'Arrastra una imagen aquí o haz clic para elegirla (máx. 4 MB)'}
            </label>
          )}
          {typeof c.url === 'string' && c.url && <img className="md-miniatura" src={c.url} alt="" />}
          {campo('url', 'URL de la imagen')}
          {campo('alt', 'Texto alternativo (qué se ve en la imagen)')}
          {campo('caption', 'Pie de foto (opcional)')}
        </>
      )}
      {bloque.block_type === 'QUOTE' && (
        <>
          {campo('text', 'Cita', true)}
          {campo('author', 'Autor')}
        </>
      )}
      {bloque.block_type === 'SECTION' && campo('title', 'Título de la sección')}
      {bloque.block_type === 'LIST' && (
        <>
          <label className="md-campo">
            <span>Elementos (uno por línea)</span>
            <textarea rows={4} disabled={soloLectura}
                      value={Array.isArray(c.items) ? (c.items as string[]).join('\n') : ''}
                      onChange={(e) => poner('items', e.target.value.split('\n'))} />
          </label>
          <label className="md-check">
            <input type="checkbox" checked={Boolean(c.ordered)} disabled={soloLectura}
                   onChange={(e) => poner('ordered', e.target.checked)} />
            Numerada
          </label>
        </>
      )}
      {bloque.block_type === 'CALLOUT' && (
        <>
          <div className="md-fila">
            {campo('title', 'Título')}
            <label className="md-campo md-campo-corto">
              <span>Tipo</span>
              <select value={texto('variant') || 'info'} disabled={soloLectura} onChange={(e) => poner('variant', e.target.value)}>
                <option value="info">Info</option>
                <option value="tip">Tip</option>
                <option value="warning">Cuidado</option>
                <option value="danger">Peligro</option>
              </select>
            </label>
          </div>
          {campo('text', 'Texto', true)}
        </>
      )}
      {bloque.block_type === 'DIVIDER' && <hr className="md-separador" />}
    </div>
  );
}
