// El marco del panel: menú lateral, la pantalla abierta (children) y los avisos
import type { ComponentProps, ReactNode } from 'react';
import { SECCIONES } from '@core/model/navegacion.model';
import { Avisos } from '@shared/view/Avisos';
import { BotonTema } from '@shared/view/BotonTema';
import { Icono } from '@shared/view/Icono';

interface Props {
  pantalla: string;
  usuario: string;
  avisos: ComponentProps<typeof Avisos>['avisos'];
  salir: () => void;
  children: ReactNode;
}

export function AppShell({ pantalla, usuario, avisos, salir, children }: Props) {
  return (
    <div className="md-panel">
      <aside className="md-lateral">
        <a className="md-marca" href="#documentos">manu.dev<span>/cms</span></a>
        <a className="md-btn md-btn-nuevo" href="#nuevo"><Icono nombre="mas" /> Nueva entrada</a>
        <nav>
          {SECCIONES.map((s) => (
            <a key={s.ruta} href={`#${s.ruta}`} className={s.pantallas.includes(pantalla) ? 'activo' : ''}>
              <span className="md-enlace"><Icono nombre={s.ruta} />{s.ruta}</span><kbd>alt {s.tecla}</kbd>
            </a>
          ))}
        </nav>
        <div className="md-lateral-pie">
          <BotonTema />
          <p className="md-nota">{usuario}</p>
          <button className="md-btn md-btn-fantasma" onClick={salir}>Cerrar sesión</button>
        </div>
      </aside>

      <main className="md-contenido">{children}</main>

      <Avisos avisos={avisos} />
    </div>
  );
}
