// Lógica de la lista de documentos: filtros, conteo por estado y acciones rápidas
import { useCallback, useEffect, useState } from 'react';
import type { Avisar } from '@shared/viewmodel/useAvisos';
import type { Estado, ResumenDocumento } from '@documentos/model/documento.model';
import { blogService } from '@blog/service/blog.service';
import { documentoService } from '@documentos/service/documento.service';

export function useDocumentosViewModel(avisar: Avisar) {
  const [estado, setEstado] = useState<Estado | ''>('');
  const [busqueda, setBusqueda] = useState('');
  const [etiqueta, setEtiqueta] = useState('');
  const [docs, setDocs] = useState<ResumenDocumento[] | null>(null);
  const [urlBlog, setUrlBlog] = useState<string | null>(null);
  const [publicando, setPublicando] = useState<{ doc: ResumenDocumento; avisado: boolean } | null>(null);

  const cargar = useCallback(() => {
    documentoService.listar({ q: busqueda.trim() || undefined, tag: etiqueta || undefined })
      .then((p) => setDocs([...p.items].sort((a, b) => b.updated_at.localeCompare(a.updated_at))))
      .catch((e: Error) => { avisar(e.message, 'error'); setDocs([]); });
  }, [busqueda, etiqueta, avisar]);

  useEffect(() => {
    // Espera a que dejes de escribir para no pedir en cada tecla
    const espera = setTimeout(cargar, 250);
    return () => clearTimeout(espera);
  }, [cargar]);

  useEffect(() => {
    blogService.ultimaConstruccion().then((c) => setUrlBlog(c?.url ?? null)).catch(() => {});
  }, []);

  const conteo = (e: Estado | '') => (docs ?? []).filter((d) => !e || d.status === e).length;
  const visibles = (docs ?? []).filter((d) => !estado || d.status === estado);
  const enlaceEnElBlog = (d: ResumenDocumento) => (urlBlog ? `${urlBlog.replace(/\/$/, '')}/blog/${d.slug}/` : null);

  async function intentar(trabajo: () => Promise<void>) {
    try {
      await trabajo();
    } catch (e) {
      avisar((e as Error).message, 'error');
    }
  }

  const publicar = (d: ResumenDocumento) => intentar(async () => {
    if (!confirm(`¿Publicar "${d.title}" en el blog?`)) return;
    const r = await documentoService.publicar(d.document_id, true);
    setPublicando({ doc: d, avisado: r.blog_rebuild_requested });
    cargar();
  });

  const duplicar = (d: ResumenDocumento) => intentar(async () => {
    const copia = await documentoService.duplicar(d.document_id);
    avisar('Copia creada como borrador.');
    window.location.hash = `editor/${copia.document_id}`;
  });

  const eliminar = (d: ResumenDocumento) => intentar(async () => {
    if (!confirm(`¿Borrar el borrador "${d.title}"? No se puede deshacer.`)) return;
    await documentoService.eliminar(d.document_id);
    avisar('Borrador eliminado.');
    cargar();
  });

  return {
    estado, setEstado, busqueda, setBusqueda, etiqueta, setEtiqueta, docs, visibles, conteo, enlaceEnElBlog,
    publicando, publicar, duplicar, eliminar,
    cerrarPublicando: () => { setPublicando(null); cargar(); },
  };
}
