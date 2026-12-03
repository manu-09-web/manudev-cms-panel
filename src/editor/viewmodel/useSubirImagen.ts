// Subir una imagen a Vercel Blob (a través del CMS) desde un bloque de imagen
import { useState } from 'react';
import type { Avisar } from '@shared/viewmodel/useAvisos';
import type { Imagen } from '@editor/model/imagen.model';
import { imagenService } from '@editor/service/imagen.service';

export function useSubirImagen(avisar: Avisar) {
  const [subiendo, setSubiendo] = useState(false);

  async function subir(archivo: File | undefined): Promise<Imagen | null> {
    if (!archivo) return null;
    setSubiendo(true);
    try {
      const imagen = await imagenService.subir(archivo);
      avisar('Imagen subida.');
      return imagen;
    } catch (e) {
      avisar((e as Error).message, 'error');
      return null;
    } finally {
      setSubiendo(false);
    }
  }

  return { subiendo, subir };
}
