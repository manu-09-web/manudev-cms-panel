// Sesión del panel: la entrega POST /auth/login

export interface Usuario {
  email: string;
  nombre: string;
}

export interface Sesion {
  access_token: string;
  expires_at: string;
  usuario: Usuario;
}
