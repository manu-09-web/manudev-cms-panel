// Sesión del panel: iniciar, cerrar y regresar a "Entrar" cuando vence
import { useEffect, useState } from 'react';
import type { Sesion } from '@shared/model/sesion.model';
import { authService } from '@auth/service/auth.service';
import { SESION_VENCIDA } from '@shared/service/http.service';
import { guardarSesion, leerSesion } from '@shared/service/sesion.service';

export function useAuthViewModel() {
  const [sesion, setSesion] = useState<Sesion | null>(leerSesion());

  useEffect(() => {
    const alVencer = () => { guardarSesion(null); setSesion(null); };
    window.addEventListener(SESION_VENCIDA, alVencer);
    return () => window.removeEventListener(SESION_VENCIDA, alVencer);
  }, []);

  async function entrar(email: string, password: string) {
    const nueva = await authService.entrar(email, password);
    guardarSesion(nueva);
    setSesion(nueva);
  }

  function salir() {
    guardarSesion(null);
    setSesion(null);
  }

  return { sesion, entrar, salir };
}

/** Formulario de "Iniciar sesión": correo, contraseña, error y si está esperando respuesta. */
export function useFormularioEntrar(entrar: (email: string, password: string) => Promise<void>) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  async function enviar() {
    setCargando(true);
    setError('');
    try {
      await entrar(email, password);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCargando(false);
    }
  }

  return { email, setEmail, password, setPassword, error, cargando, enviar };
}
