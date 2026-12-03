import { useFormularioEntrar } from '@auth/viewmodel/useAuthViewModel';
import { BotonTema } from '@shared/view/BotonTema';

export function EntrarView({ entrar }: { entrar: (email: string, password: string) => Promise<void> }) {
  const f = useFormularioEntrar(entrar);

  return (
    <div className="md-entrar">
      <form className="md-tarjeta md-entrar-caja" onSubmit={(e) => { e.preventDefault(); f.enviar(); }}>
        <p className="md-marca">manu.dev<span>/cms</span></p>
        <h1>Iniciar sesión</h1>
        <label className="md-campo">
          <span>Correo</span>
          <input type="email" autoComplete="username" value={f.email} onChange={(e) => f.setEmail(e.target.value)} autoFocus required />
        </label>
        <label className="md-campo">
          <span>Contraseña</span>
          <input type="password" autoComplete="current-password" value={f.password}
                 onChange={(e) => f.setPassword(e.target.value)} required />
        </label>
        {f.error && <p className="md-error">{f.error}</p>}
        <button className="md-btn" disabled={f.cargando}>{f.cargando ? 'Entrando…' : 'Entrar'}</button>
        <div className="md-entrar-pie"><BotonTema /></div>
      </form>
    </div>
  );
}
