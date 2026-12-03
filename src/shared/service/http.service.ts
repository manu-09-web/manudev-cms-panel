// Cliente HTTP común: todas las llamadas al CMS pasan por aquí (token, errores e Idempotency-Key)
import { leerSesion } from '@shared/service/sesion.service';

export const CMS_URL = (import.meta.env.VITE_CMS_URL as string | undefined) ?? 'http://localhost:8080';

// auth escucha este evento para regresar a la pantalla de entrar cuando la sesión vence
export const SESION_VENCIDA = 'manudev:sesion-vencida';

export class ErrorCMS extends Error {
  constructor(public estado: number, public codigo: string, mensaje: string) {
    super(mensaje);
  }
}

interface Opciones {
  cuerpo?: unknown;
  // Si la red falla y se reintenta, el CMS reconoce la clave y no crea ni publica dos veces
  conClave?: boolean;
  comoTexto?: boolean;
}

export async function pedir<T>(metodo: string, ruta: string, { cuerpo, conClave = false, comoTexto = false }: Opciones = {}): Promise<T> {
  const headers: Record<string, string> = {};
  const sesion = leerSesion();
  if (sesion) headers.Authorization = `Bearer ${sesion.access_token}`;
  const esArchivo = cuerpo instanceof FormData;
  if (cuerpo !== undefined && !esArchivo) headers['Content-Type'] = 'application/json';
  if (conClave) headers['Idempotency-Key'] = crypto.randomUUID();

  let respuesta: Response;
  try {
    respuesta = await fetch(`${CMS_URL}/api/v1${ruta}`, {
      method: metodo,
      headers,
      body: cuerpo === undefined ? undefined : esArchivo ? cuerpo : JSON.stringify(cuerpo),
    });
  } catch {
    throw new ErrorCMS(0, 'sin_conexion', `No se pudo conectar con el CMS (${CMS_URL}).`);
  }
  if (respuesta.status === 204) return undefined as T;
  if (comoTexto && respuesta.ok) return (await respuesta.text()) as T;
  const datos = await respuesta.json().catch(() => null);
  if (!respuesta.ok) {
    if (respuesta.status === 401 && ruta !== '/auth/login') window.dispatchEvent(new Event(SESION_VENCIDA));
    const error = datos?.error ?? {};
    throw new ErrorCMS(respuesta.status, error.codigo ?? 'error', error.mensaje ?? `Error ${respuesta.status}`);
  }
  return datos as T;
}
