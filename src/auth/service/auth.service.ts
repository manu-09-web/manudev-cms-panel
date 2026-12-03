import type { Sesion } from '@shared/model/sesion.model';
import { pedir } from '@shared/service/http.service';

export const authService = {
  entrar: (email: string, password: string) => pedir<Sesion>('POST', '/auth/login', { cuerpo: { email, password } }),
};
