// Dónde se guarda la sesión del panel (solo mientras la pestaña esté abierta)
import type { Sesion } from '@shared/model/sesion.model';

const CLAVE_SESION = 'manudev_panel_sesion';

export function leerSesion(): Sesion | null {
  try {
    const guardada = sessionStorage.getItem(CLAVE_SESION);
    const sesion = guardada ? (JSON.parse(guardada) as Sesion) : null;
    return sesion && new Date(sesion.expires_at) > new Date() ? sesion : null;
  } catch {
    return null;
  }
}

export function guardarSesion(sesion: Sesion | null): void {
  try {
    if (sesion) sessionStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
    else sessionStorage.removeItem(CLAVE_SESION);
  } catch {
    // Sin almacenamiento (modo privado): la sesión dura mientras la pestaña esté abierta
  }
}
