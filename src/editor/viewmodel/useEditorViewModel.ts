// Lógica del editor de documentos: cargar, editar bloques y metadatos, autoguardar y cambiar de estado
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Avisar } from '@shared/viewmodel/useAvisos';
import { BLOQUE_VACIO, type Bloque, type Documento, type TipoBloque } from '@documentos/model/documento.model';
import type { Metricas } from '@dashboard/model/metricas.model';
import type { Plantilla, ReglaMetadato, TipoDestino } from '@plantillas/model/plantilla.model';
import { blogService } from '@blog/service/blog.service';
import { documentoService } from '@documentos/service/documento.service';
import { imagenService } from '@editor/service/imagen.service';
import { metricasService } from '@dashboard/service/metricas.service';
import { plantillaService } from '@plantillas/service/plantilla.service';
import { useCssDelTema } from '@plantillas/viewmodel/useCssDelTema';

// El autoguardado solo corre en borradores: en revisión o publicado, guardar cambia el estado o reconstruye el blog
const SEGUNDOS_AUTOGUARDADO = 3;

function conOrden(bloques: Bloque[]): Bloque[] {
  return bloques.map((b, i) => ({ ...b, order_index: i + 1 }));
}

function valorDeCampo(regla: ReglaMetadato, texto: string, marcado: boolean): unknown {
  if (regla.expected_type === 'BOOLEAN') return marcado;
  if (texto === '') return undefined;
  if (regla.expected_type === 'INT') return Number.parseInt(texto, 10);
  if (regla.expected_type === 'FLOAT') return Number.parseFloat(texto);
  if (regla.expected_type === 'LIST') return texto.split(',').map((t) => t.trim()).filter(Boolean);
  return texto;
}

function contarPalabras(bloques: Bloque[]): number {
  return bloques.reduce((total, b) => {
    const c = b.content_payload;
    const texto = [c.text, c.title, c.code, ...(Array.isArray(c.items) ? c.items : [])].filter((t) => typeof t === 'string').join(' ');
    return total + (texto.trim() ? texto.trim().split(/\s+/).length : 0);
  }, 0);
}

export function aSlug(texto: string): string {
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export function useEditorViewModel(documentId: string | undefined, avisar: Avisar) {
  const [plantillas, setPlantillas] = useState<Plantilla[]>([]);
  const [doc, setDoc] = useState<Documento | null>(null);
  const [cargando, setCargando] = useState(Boolean(documentId));
  const [ocupado, setOcupado] = useState(false);
  const [sucio, setSucio] = useState(false);
  const [guardadoEn, setGuardadoEn] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTocado, setSlugTocado] = useState(false);
  const [contentType, setContentType] = useState<TipoDestino>('DEV_BLOG');
  const [templateId, setTemplateId] = useState('');
  const [metadata, setMetadata] = useState<Record<string, unknown>>({});
  const [bloques, setBloques] = useState<Bloque[]>([]);
  const [nuevoTipo, setNuevoTipo] = useState<TipoBloque>('PARAGRAPH');

  const [vistaPrevia, setVistaPrevia] = useState('');
  const [metricas, setMetricas] = useState<Metricas | string | null>(null);
  const [publicando, setPublicando] = useState<boolean | null>(null);
  const [urlBlog, setUrlBlog] = useState<string | null>(null);
  const [subiendoPortada, setSubiendoPortada] = useState(false);

  function llenar(d: Documento) {
    setDoc(d);
    setTitle(d.title);
    setSlug(d.slug);
    setSlugTocado(true);
    setContentType(d.content_type);
    setTemplateId(d.template_id);
    setMetadata(d.metadata_values);
    setBloques(d.canvas_blocks);
    setSucio(false);
  }

  useEffect(() => {
    plantillaService.listar().then((p) => setPlantillas(p.items)).catch((e: Error) => avisar(e.message, 'error'));
    if (!documentId) return;
    documentoService.obtener(documentId)
      .then(llenar)
      .catch((e: Error) => avisar(e.message, 'error'))
      .finally(() => setCargando(false));
  }, [documentId, avisar]);

  const estado = doc?.status;
  const congelada = doc?.frozen_template;
  const soloLectura = estado === 'ARCHIVADO' || (estado === 'PUBLICADO' && !congelada?.allow_published_edit);
  const publicado = estado === 'PUBLICADO' || estado === 'ARCHIVADO';
  const compatibles = plantillas.filter((p) => p.target_type === contentType);
  const plantilla = plantillas.find((p) => p.template_id === templateId);
  // Un publicado usa su copia congelada de la plantilla, no la plantilla actual
  const contrato = (publicado ? congelada?.metadata_contract : plantilla?.metadata_contract) ?? [];
  const temaDelDoc = (publicado ? congelada?.layout_structure : plantilla?.layout_structure) ?? {};
  const cssDelTema = useCssDelTema(temaDelDoc, 200);
  const palabras = contarPalabras(bloques);

  // Documento nuevo: elegir la plantilla por defecto (o la primera) del tipo escogido
  useEffect(() => {
    if (documentId || compatibles.some((p) => p.template_id === templateId)) return;
    const elegida = compatibles.find((p) => p.is_default) ?? compatibles[0];
    setTemplateId(elegida?.template_id ?? '');
  }, [documentId, compatibles, templateId]);

  // Vista previa: el CMS convierte los bloques a HTML medio segundo después de dejar de escribir
  useEffect(() => {
    const espera = setTimeout(() => {
      documentoService.vistaPrevia(title, conOrden(bloques))
        .then((r) => setVistaPrevia(r.rendered_preview_payload))
        .catch(() => {});
    }, 500);
    return () => clearTimeout(espera);
  }, [title, bloques]);

  useEffect(() => {
    if (!documentId || !publicado) return;
    metricasService.deDocumento(documentId).then(setMetricas).catch((e: Error) => setMetricas(e.message));
    blogService.ultimaConstruccion().then((c) => setUrlBlog(c?.url ?? null)).catch(() => {});
  }, [documentId, publicado]);

  // --- Cambios en el formulario (todos marcan el documento como "sin guardar") ---

  function cambiarTitulo(texto: string) {
    setTitle(texto);
    if (!slugTocado) setSlug(aSlug(texto));
    setSucio(true);
  }

  function cambiarSlug(texto: string) {
    setSlugTocado(true);
    setSlug(texto);
    setSucio(true);
  }

  function cambiarTipo(tipo: TipoDestino) {
    setContentType(tipo);
    setSucio(true);
  }

  function cambiarPlantilla(id: string) {
    setTemplateId(id);
    setSucio(true);
  }

  function ponerMetadato(regla: ReglaMetadato, texto: string, marcado = false) {
    const nuevo = { ...metadata, [regla.field_key]: valorDeCampo(regla, texto, marcado) };
    if (nuevo[regla.field_key] === undefined) delete nuevo[regla.field_key];
    setMetadata(nuevo);
    setSucio(true);
  }

  async function subirPortada(archivo: File | undefined) {
    if (!archivo) return;
    setSubiendoPortada(true);
    try {
      const imagen = await imagenService.subir(archivo);
      setMetadata((m) => ({ ...m, cover_url: imagen.url }));
      setSucio(true);
      avisar('Portada subida.');
    } catch (e) {
      avisar((e as Error).message, 'error');
    } finally {
      setSubiendoPortada(false);
    }
  }

  function cambiarBloque(i: number, contenido: Record<string, unknown>) {
    setBloques((lista) => lista.map((b, j) => (j === i ? { ...b, content_payload: contenido } : b)));
    setSucio(true);
  }

  function moverBloque(i: number, direccion: -1 | 1) {
    setBloques((lista) => {
      const copia = [...lista];
      [copia[i], copia[i + direccion]] = [copia[i + direccion], copia[i]];
      return copia;
    });
    setSucio(true);
  }

  function quitarBloque(i: number) {
    setBloques((lista) => lista.filter((_, j) => j !== i));
    setSucio(true);
  }

  function agregarBloque(tipo: TipoBloque = nuevoTipo) {
    setBloques((lista) => [...lista, {
      block_id: crypto.randomUUID(),
      block_type: tipo,
      order_index: lista.length + 1,
      content_payload: { ...BLOQUE_VACIO[tipo] },
    }]);
    setSucio(true);
  }

  // --- Acciones que hablan con el CMS ---

  async function ejecutar(accion: () => Promise<void>) {
    setOcupado(true);
    try {
      await accion();
    } catch (e) {
      avisar((e as Error).message, 'error');
    } finally {
      setOcupado(false);
    }
  }

  const datosParaGuardar = () => ({
    title, slug, template_id: templateId, metadata_values: metadata,
    canvas_blocks: conOrden(bloques).map((b) => ({ ...b, style_config: b.style_config ?? null })),
  });

  // useRef para que el autoguardado y Ctrl+S siempre usen la versión más nueva de guardar
  const guardarRef = useRef<(silencioso: boolean) => Promise<void>>(async () => {});
  guardarRef.current = async (silencioso: boolean) => {
    if (soloLectura || ocupado) return;
    if (!documentId) {
      const creado = await documentoService.crear({ ...datosParaGuardar(), content_type: contentType });
      avisar('Borrador creado.');
      window.location.hash = `editor/${creado.document_id}`;
      return;
    }
    const r = await documentoService.editar(documentId, datosParaGuardar());
    llenar(await documentoService.obtener(documentId));
    setGuardadoEn(new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    if (!silencioso) avisar(r.recompilation_triggered ? 'Guardado. El blog se está actualizando.' : 'Guardado.');
  };
  const guardar = useCallback((silencioso = false) => ejecutar(() => guardarRef.current(silencioso)), []);

  useEffect(() => {
    if (!documentId || estado !== 'BORRADOR' || !sucio) return;
    const espera = setTimeout(() => guardar(true), SEGUNDOS_AUTOGUARDADO * 1000);
    return () => clearTimeout(espera);
  }, [documentId, estado, sucio, title, slug, metadata, bloques, guardar]);

  // Atajos: Ctrl+S guarda, Ctrl+Enter agrega un bloque del tipo elegido
  useEffect(() => {
    const atajos = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      if (e.key.toLowerCase() === 's') { e.preventDefault(); guardar(); }
      if (e.key === 'Enter' && !soloLectura) { e.preventDefault(); agregarBloque(); }
    };
    window.addEventListener('keydown', atajos);
    return () => window.removeEventListener('keydown', atajos);
  });

  const revisar = () => ejecutar(async () => {
    const d = await documentoService.revisar(documentId!);
    llenar(await documentoService.obtener(documentId!));
    const n = d.latest_review?.findings.length;
    avisar(n === undefined ? 'Enviado al agente revisor.' : n === 0 ? 'Revisión sin observaciones.' : `Revisión: ${n} observaciones.`);
  });

  const publicar = () => ejecutar(async () => {
    const observaciones = doc?.latest_review?.findings.length ?? 0;
    if (observaciones > 0 && !confirm(`La revisión tiene ${observaciones} observaciones. ¿Publicar de todos modos?`)) return;
    const r = await documentoService.publicar(documentId!, observaciones > 0);
    llenar(await documentoService.obtener(documentId!));
    setPublicando(r.blog_rebuild_requested);
  });

  const archivar = () => ejecutar(async () => {
    if (!confirm('Archivar es definitivo: ya no se podrá editar y sale del blog. ¿Continuar?')) return;
    await documentoService.archivar(documentId!);
    llenar(await documentoService.obtener(documentId!));
    avisar('Archivado.');
  });

  const duplicar = () => ejecutar(async () => {
    const copia = await documentoService.duplicar(documentId!);
    avisar('Copia creada como borrador.');
    window.location.hash = `editor/${copia.document_id}`;
  });

  const eliminar = () => ejecutar(async () => {
    if (!confirm('¿Borrar este borrador? No se puede deshacer.')) return;
    await documentoService.eliminar(documentId!);
    avisar('Borrador eliminado.');
    window.location.hash = 'documentos';
  });

  return {
    // datos
    cargando, doc, ocupado, sucio, guardadoEn, title, slug, contentType, templateId, metadata, bloques, nuevoTipo,
    vistaPrevia, metricas, publicando, urlBlog, subiendoPortada,
    // datos calculados
    estado, soloLectura, publicado, compatibles, contrato, temaDelDoc, cssDelTema, palabras,
    // cambios
    cambiarTitulo, cambiarSlug, cambiarTipo, cambiarPlantilla, ponerMetadato, subirPortada,
    cambiarBloque, moverBloque, quitarBloque, agregarBloque, setNuevoTipo,
    // acciones
    guardar, revisar, publicar, archivar, duplicar, eliminar, cerrarPublicando: () => setPublicando(null),
  };
}
