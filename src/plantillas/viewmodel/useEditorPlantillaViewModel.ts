// Lógica del editor de plantillas: cargar, cambiar la estética y los bloques, guardar y usar como tema
import { useEffect, useState } from 'react';
import type { Avisar } from '@shared/viewmodel/useAvisos';
import type { OpcionesTema, ReglaMetadato, TipoDestino } from '@plantillas/model/plantilla.model';
import { blogService } from '@blog/service/blog.service';
import { plantillaService } from '@plantillas/service/plantilla.service';

type Tema = Record<string, unknown>;

// Las plantillas de la primera versión guardaban palabras en lugar de números
const ANTERIORES: Record<string, Record<string, unknown>> = {
  width: { narrow: 680, normal: 760, wide: 860 },
  radius: { none: 0, small: 8, large: 16 },
  font_heading: { sans: 'geist', serif: 'newsreader', mono: 'space-grotesk' },
  font_body: { sans: 'geist', serif: 'newsreader', mono: 'space-grotesk' },
};

export const COLORES_CLARO: [string, string][] = [
  ['bg', 'fondo'], ['surface', 'superficie'], ['text', 'texto'], ['text_soft', 'texto suave'], ['border', 'bordes'],
];

const NUEVA = {
  name: '',
  description: '',
  target_type: 'DEV_BLOG' as TipoDestino,
  is_default: false,
  allow_published_edit: true,
  metadata_contract: [
    { field_key: 'description', expected_type: 'STRING', is_required: false },
    { field_key: 'tags', expected_type: 'LIST', is_required: false },
  ] as ReglaMetadato[],
  layout: { regions: ['header', 'main_canvas', 'footer'] } as Tema,
};

export type FormularioPlantilla = typeof NUEVA;

export function useEditorPlantillaViewModel(templateId: string | undefined, avisar: Avisar) {
  const [form, setForm] = useState(NUEVA);
  const [opciones, setOpciones] = useState<OpcionesTema | null>(null);
  const [cargando, setCargando] = useState(Boolean(templateId));
  const [guardando, setGuardando] = useState(false);
  const [esTema, setEsTema] = useState(false);

  useEffect(() => {
    plantillaService.opciones().then(setOpciones).catch(() => {});
    if (!templateId) return;
    Promise.all([plantillaService.listar(), blogService.ajustes().catch(() => null)])
      .then(([pagina, blog]) => {
        const p = pagina.items.find((t) => t.template_id === templateId);
        if (!p) throw new Error('No se encontró la plantilla.');
        setForm({ name: p.name, description: p.description, target_type: p.target_type, is_default: p.is_default,
                  allow_published_edit: p.allow_published_edit, metadata_contract: p.metadata_contract,
                  layout: p.layout_structure });
        setEsTema(blog?.theme_template_id === templateId);
      })
      .catch((e: Error) => avisar(e.message, 'error'))
      .finally(() => setCargando(false));
  }, [templateId, avisar]);

  // El tema completo: lo que no esté en la plantilla se muestra con el valor por defecto del CMS
  const tema: Tema = { ...(opciones?.base ?? {}) };
  for (const [clave, valor] of Object.entries(form.layout)) {
    const anterior = typeof valor === 'string' ? ANTERIORES[clave]?.[valor] : undefined;
    tema[clave] = anterior ?? valor;
  }

  const cambiar = (cambio: Partial<FormularioPlantilla>) => setForm((f) => ({ ...f, ...cambio }));
  const poner = (clave: string, valor: unknown) => setForm((f) => ({ ...f, layout: { ...f.layout, [clave]: valor } }));
  const usarColoresDeLaPaleta = () => setForm((f) => ({
    ...f, layout: Object.fromEntries(Object.entries(f.layout).filter(([k]) => !COLORES_CLARO.some(([c]) => c === k))),
  }));

  const cambiarRegla = (i: number, cambio: Partial<ReglaMetadato>) =>
    setForm((f) => ({ ...f, metadata_contract: f.metadata_contract.map((r, j) => (j === i ? { ...r, ...cambio } : r)) }));
  const agregarRegla = () => setForm((f) => ({
    ...f, metadata_contract: [...f.metadata_contract, { field_key: '', expected_type: 'STRING', is_required: false }],
  }));
  const quitarRegla = (i: number) => setForm((f) => ({ ...f, metadata_contract: f.metadata_contract.filter((_, j) => j !== i) }));

  async function guardar() {
    setGuardando(true);
    const contrato = form.metadata_contract.filter((r) => r.field_key.trim());
    try {
      if (templateId) {
        await plantillaService.actualizar(templateId, { name: form.name, description: form.description,
          is_default: form.is_default, metadata_contract: contrato, layout_structure: form.layout });
        avisar(esTema ? 'Guardada. Publica el blog para ver el cambio en línea.' : 'Plantilla guardada.');
      } else {
        const creada = await plantillaService.crear({ name: form.name, description: form.description,
          target_type: form.target_type, is_default: form.is_default, allow_published_edit: form.allow_published_edit,
          metadata_contract: contrato, layout_structure: form.layout });
        avisar('Plantilla creada.');
        window.location.hash = `plantilla/${creada.template_id}`;
      }
    } catch (err) {
      avisar((err as Error).message, 'error');
    } finally {
      setGuardando(false);
    }
  }

  async function usarComoTema() {
    try {
      const blog = await blogService.ajustes();
      await blogService.guardar({ ...blog, theme_template_id: templateId! });
      setEsTema(true);
      avisar('Ahora es el tema del blog. Ve a Blog y publícalo para verlo en línea.');
    } catch (err) {
      avisar((err as Error).message, 'error');
    }
  }

  return {
    form, opciones, tema, cargando, guardando, esTema,
    cambiar, poner, usarColoresDeLaPaleta, cambiarRegla, agregarRegla, quitarRegla, guardar, usarComoTema,
  };
}
