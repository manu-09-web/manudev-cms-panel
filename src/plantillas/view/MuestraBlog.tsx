// Vista previa de cómo se verá el blog con una plantilla.
// Es una copia del HTML que arma el Generador (static-sites-generator/.../plantilla_blog.py):
// si cambias la estructura allá, cámbiala aquí también. El CSS sí es el mismo: lo arma el CMS
// (y ya trae las tipografías con @import).
import { useCssDelTema } from '@plantillas/viewmodel/useCssDelTema';

export type VistaMuestra = 'inicio' | 'entrada';

// Contenido de ejemplo: solo para ver la plantilla, no es contenido real del blog
const EJEMPLOS = [
  { titulo: 'Mi primera app con Kotlin y Compose', desc: 'Lo que aprendí haciendo una app de Android desde cero.', tags: ['kotlin', 'android'], fecha: '28/11/2026', min: 5 },
  { titulo: 'Normalización de bases de datos, sin rodeos', desc: 'Primera, segunda y tercera forma normal con un ejemplo de la escuela.', tags: ['sql'], fecha: '20/11/2026', min: 7 },
  { titulo: 'Desplegar una API en AWS EC2', desc: 'Los pasos que seguí para subir mi primer servidor.', tags: ['aws', 'devops'], fecha: '12/11/2026', min: 6 },
];

const CODIGO_EJEMPLO = `<div class="codigo"><div class="codigo-barra"><span>kotlin</span></div><div class="resaltado"><pre><span></span><span class="nd">@Composable</span>
<span class="k">fun</span><span class="w"> </span><span class="nf">Saludo</span><span class="p">(</span><span class="n">nombre</span><span class="p">:</span><span class="w"> </span><span class="n">String</span><span class="p">)</span><span class="w"> </span><span class="p">{</span>
<span class="w">    </span><span class="n">Text</span><span class="p">(</span><span class="s">&quot;Hola, </span><span class="si">$</span><span class="n">nombre</span><span class="s">&quot;</span><span class="p">)</span>
<span class="p">}</span>
</pre></div></div>`;

function esc(texto: string): string {
  return texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function articuloDeEjemplo(tema: Record<string, unknown>): string {
  const e = EJEMPLOS[0];
  const insignia = String(tema.badge || e.tags[0]);
  const partes = [e.fecha, tema.show_reading_time !== false ? `${e.min} min` : ''].filter(Boolean).join(' · ');
  const etiquetas = tema.show_tags !== false
    ? `<div class="meta">${e.tags.map((t) => `<span class="etiqueta">#${t}</span>`).join('')}</div>` : '';
  const indice = tema.show_toc
    ? '<nav class="indice" aria-label="Índice"><strong>En esta entrada</strong><ol><li><a href="#">Por qué Compose</a></li>'
      + '<li><a href="#">Mi primera pantalla</a></li></ol></nav>' : '';
  return '<article><a class="meta volver" href="#">← todas las entradas</a>'
    + `<header class="entrada-cabecera"><div class="entrada-meta"><span class="insignia">${esc(insignia)}</span>`
    + `<span class="meta">${partes}</span></div><h1>${esc(e.titulo)}</h1><p class="resumen">${esc(e.desc)}</p>${etiquetas}</header>`
    + indice
    + '<div class="cuerpo">'
    + '<p>En la materia de desarrollo móvil hice mi primera app. Aquí cuento cómo la armé y qué aprendí en el camino.</p>'
    + '<h2>Por qué Compose</h2><p>Compose describe la interfaz con funciones de Kotlin, sin archivos XML.</p>'
    + CODIGO_EJEMPLO
    + '<aside class="aviso aviso-tip"><strong>Tip</strong><p>Usa Preview para ver cambios sin correr la app.</p></aside>'
    + '<h2>Mi primera pantalla</h2><ul><li>Crear el proyecto vacío</li><li>Agregar un Composable</li><li>Probarlo en el emulador</li></ul>'
    + '<blockquote><p>Primero que funcione, luego que se vea bien.</p><cite>— Apuntes de clase</cite></blockquote>'
    + '<hr><p>Lo siguiente: conectar la app con una API.</p>'
    + '</div></article>';
}

export function htmlDeMuestra(tema: Record<string, unknown>, css: string, vista: VistaMuestra, tituloBlog: string,
                              sinScroll = false): string {
  const layout = String(tema.layout ?? 'list');
  const verMinutos = tema.show_reading_time !== false;
  const verTags = tema.show_tags !== false;
  const modo = tema.mode === 'claro' || tema.mode === 'oscuro' ? String(tema.mode) : '';
  const info = (e: (typeof EJEMPLOS)[number]) =>
    `<div class="meta">${[e.fecha, verMinutos ? `${e.min} min` : ''].filter(Boolean).join(' · ')}`
    + `${verTags ? ' ' + e.tags.map((t) => `<span class="etiqueta">#${t}</span>`).join('') : ''}</div>`;

  let cuerpo: string;
  if (vista === 'inicio') {
    const items = EJEMPLOS.map((e) => {
      const texto = `${info(e)}<h2><a href="#">${esc(e.titulo)}</a></h2><p>${esc(e.desc)}</p>`;
      return layout === 'list' ? `<li>${texto}</li>`
        : `<li><a href="#"><span class="portadilla"></span></a><div class="tarjeta-texto">${texto}</div></li>`;
    }).join('');
    cuerpo = `<section class="portada"><h1>${esc(tituloBlog)}</h1><p>Lo que voy aprendiendo en la carrera.</p></section>`
      + `<ul class="lista lista-${layout}">${items}</ul>`;
  } else {
    cuerpo = articuloDeEjemplo(tema);
  }

  return `<!doctype html><html lang="es"${modo ? ` data-tema="${modo}"` : ''}><head><meta charset="utf-8">`
    + `<style>${css}${sinScroll ? 'html{overflow:hidden}' : ''}</style></head>`
    + `<body class="cabecera-${String(tema.header ?? 'minimal')}">`
    + `<header class="barra"><div class="contenedor"><a class="marca" href="#">${esc(tituloBlog)}<span>_</span></a>`
    + '<button class="tema" type="button">claro / oscuro</button></div></header>'
    + `<main class="contenedor">${cuerpo}</main>`
    + '<footer><div class="contenedor"><a href="#">github</a><a href="#">rss</a><br>© 2026 Manuel Herrera</div></footer>'
    + '</body></html>';
}

interface Props {
  tema: Record<string, unknown>;
  vista?: VistaMuestra;
  tituloBlog?: string;
  miniatura?: boolean;
  esperaMs?: number;
}

export function MuestraBlog({ tema, vista = 'inicio', tituloBlog = 'manu.dev', miniatura = false, esperaMs = 0 }: Props) {
  const css = useCssDelTema(tema, esperaMs);
  return (
    <div className={miniatura ? 'md-miniatura-blog' : 'md-muestra-blog'}>
      {css === null ? <div className="md-muestra-cargando">cargando vista previa…</div> : (
        <iframe title="Vista previa del blog" sandbox="" tabIndex={-1}
                srcDoc={htmlDeMuestra(tema, css, vista, tituloBlog, miniatura)} />
      )}
    </div>
  );
}
