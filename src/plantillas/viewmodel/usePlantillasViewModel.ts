// Lógica de la galería de plantillas: listar, crear desde un ejemplo, duplicar, borrar y elegir el tema del blog
import { useCallback, useEffect, useState } from 'react';
import type { Avisar } from '@shared/viewmodel/useAvisos';
import type { AjustesBlog } from '@blog/model/blog.model';
import type { Plantilla, Preset } from '@plantillas/model/plantilla.model';
import { blogService } from '@blog/service/blog.service';
import { plantillaService } from '@plantillas/service/plantilla.service';

export function usePlantillasViewModel(avisar: Avisar) {
  const [plantillas, setPlantillas] = useState<Plantilla[] | null>(null);
  const [presets, setPresets] = useState<Preset[]>([]);
  const [blog, setBlog] = useState<AjustesBlog | null>(null);

  const cargar = useCallback(() => {
    plantillaService.listar().then((p) => setPlantillas(p.items)).catch((e: Error) => avisar(e.message, 'error'));
    blogService.ajustes().then(setBlog).catch(() => {});
  }, [avisar]);

  useEffect(() => {
    cargar();
    plantillaService.presets().then(setPresets).catch(() => {});
  }, [cargar]);

  async function intentar(trabajo: () => Promise<void>) {
    try {
      await trabajo();
    } catch (e) {
      avisar((e as Error).message, 'error');
    }
  }

  const usarComoTema = (p: Plantilla) => intentar(async () => {
    if (!blog) return;
    setBlog(await blogService.guardar({ ...blog, theme_template_id: p.template_id }));
    avisar(`"${p.name}" es ahora el tema del blog. Publica el blog para verlo en línea.`);
  });

  const crearDesdePreset = (preset: Preset) => intentar(async () => {
    // Si ya existe una plantilla con ese nombre, se numera: "Revista 2", "Revista 3"...
    const nombres = new Set(plantillas?.map((p) => p.name));
    let nombre = preset.name;
    for (let n = 2; nombres.has(nombre); n++) nombre = `${preset.name} ${n}`;
    const creada = await plantillaService.crear({
      name: nombre, description: preset.description, target_type: 'DEV_BLOG', is_default: false,
      allow_published_edit: true, metadata_contract: preset.metadata_contract, layout_structure: preset.layout_structure,
    });
    avisar(`Plantilla "${nombre}" creada.`);
    window.location.hash = `plantilla/${creada.template_id}`;
  });

  const duplicar = (p: Plantilla) => intentar(async () => {
    const creada = await plantillaService.crear({
      name: `${p.name} (copia)`.slice(0, 80), description: p.description, target_type: p.target_type,
      is_default: false, allow_published_edit: p.allow_published_edit,
      metadata_contract: p.metadata_contract, layout_structure: p.layout_structure,
    });
    avisar('Copia creada. Ajústala a tu gusto.');
    window.location.hash = `plantilla/${creada.template_id}`;
  });

  const eliminar = (p: Plantilla) => intentar(async () => {
    if (!confirm(`¿Borrar "${p.name}"? Sus borradores pasarán a otra plantilla del mismo tipo.`)) return;
    const r = await plantillaService.eliminar(p.template_id);
    avisar(`Plantilla borrada. Borradores reasignados: ${r.reassigned_drafts_count}.`);
    cargar();
  });

  return { plantillas, presets, blog, usarComoTema, crearDesdePreset, duplicar, eliminar };
}
