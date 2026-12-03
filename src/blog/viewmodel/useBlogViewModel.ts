// Lógica de la pantalla Blog: ajustes del blog, publicarlo y seguir su construcción
import { useCallback, useEffect, useState } from 'react';
import type { Avisar } from '@shared/viewmodel/useAvisos';
import type { AjustesBlog } from '@blog/model/blog.model';
import type { Construccion } from '@blog/model/construccion.model';
import type { Plantilla } from '@plantillas/model/plantilla.model';
import { blogService } from '@blog/service/blog.service';
import { plantillaService } from '@plantillas/service/plantilla.service';

const SEGUNDOS_ENTRE_CONSULTAS = 3;

export function useBlogViewModel(avisar: Avisar) {
  const [ajustes, setAjustes] = useState<AjustesBlog | null>(null);
  const [plantillas, setPlantillas] = useState<Plantilla[]>([]);
  const [construccion, setConstruccion] = useState<Construccion | null>(null);
  const [errorGenerador, setErrorGenerador] = useState('');

  const consultar = useCallback(() => {
    blogService.ultimaConstruccion()
      .then((c) => { setConstruccion(c); setErrorGenerador(''); })
      .catch((e: Error) => setErrorGenerador(e.message));
  }, []);

  useEffect(() => {
    blogService.ajustes().then(setAjustes).catch((e: Error) => avisar(e.message, 'error'));
    plantillaService.listar().then((p) => setPlantillas(p.items.filter((t) => t.target_type === 'DEV_BLOG'))).catch(() => {});
    consultar();
  }, [avisar, consultar]);

  // Mientras se arma el blog, se pregunta el estado cada pocos segundos
  useEffect(() => {
    if (construccion?.status !== 'EN_PROCESO') return;
    const intervalo = setInterval(consultar, SEGUNDOS_ENTRE_CONSULTAS * 1000);
    return () => clearInterval(intervalo);
  }, [construccion?.status, consultar]);

  const cambiar = (clave: keyof AjustesBlog, valor: string | null) => setAjustes((a) => (a ? { ...a, [clave]: valor } : a));

  async function guardar() {
    if (!ajustes) return;
    try {
      // Los campos vacíos se mandan como null para que el CMS no los valide como URL
      const limpio = { ...ajustes };
      (['github_url', 'linkedin_url', 'portfolio_url'] as const).forEach((c) => { if (!limpio[c]) limpio[c] = null; });
      setAjustes(await blogService.guardar(limpio));
      avisar('Ajustes guardados. Publica el blog para ver los cambios.');
    } catch (err) {
      avisar((err as Error).message, 'error');
    }
  }

  async function publicar() {
    try {
      setConstruccion(await blogService.publicar());
      avisar('El generador está armando el blog.');
    } catch (err) {
      avisar((err as Error).message, 'error');
    }
  }

  return { ajustes, plantillas, construccion, errorGenerador, cambiar, guardar, publicar };
}
