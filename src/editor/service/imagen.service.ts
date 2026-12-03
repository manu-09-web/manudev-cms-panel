import type { Imagen } from '@editor/model/imagen.model';
import { pedir } from '@shared/service/http.service';

export const imagenService = {
  subir: (archivo: File) => {
    const datos = new FormData();
    datos.append('archivo', archivo);
    return pedir<Imagen>('POST', '/uploads', { cuerpo: datos });
  },
};
