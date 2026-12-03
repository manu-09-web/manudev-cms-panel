import type { Avisar } from '@shared/viewmodel/useAvisos';
import { PERIODOS, useDashboardViewModel } from '@dashboard/viewmodel/useDashboardViewModel';

export function DashboardView({ avisar }: { avisar: Avisar }) {
  const { dias, setDias, resumen, error, publicados, enProceso, titulo, maxDia, maxRuta } = useDashboardViewModel(avisar);

  return (
    <section>
      <header className="md-encabezado">
        <div>
          <h1>Dashboard</h1>
          <p className="md-nota">Visitas de tu blog, desde la API de Métricas.</p>
        </div>
        <div className="md-filtros">
          {PERIODOS.map((p) => (
            <button key={p} className={`md-chip ${dias === p ? 'activo' : ''}`} onClick={() => setDias(p)}>{p} días</button>
          ))}
        </div>
      </header>

      <div className="md-rejilla md-resumen">
        <div className="md-tarjeta md-numero"><strong>{resumen?.pageviews ?? '—'}</strong><span>vistas</span></div>
        <div className="md-tarjeta md-numero"><strong>{resumen?.visitantes ?? '—'}</strong><span>visitantes</span></div>
        <div className="md-tarjeta md-numero"><strong>{publicados}</strong><span>publicados</span></div>
        <div className="md-tarjeta md-numero"><strong>{enProceso}</strong><span>en proceso</span></div>
      </div>

      {error && <p className="md-error">Métricas: {error}</p>}
      {!resumen && !error && <p className="md-nota">Cargando…</p>}

      {resumen && (
        <>
          <div className="md-tarjeta">
            <h2>Vistas por día</h2>
            <div className="md-grafica" role="img" aria-label={`Vistas por día de los últimos ${dias} días`}>
              {resumen.por_dia.map((d) => (
                <div key={d.dia} className="md-grafica-col" title={`${d.dia}: ${d.pageviews} vistas`}>
                  <span style={{ height: `${(d.pageviews / maxDia) * 100}%` }} />
                </div>
              ))}
            </div>
            <div className="md-grafica-eje md-mono">
              <span>{resumen.por_dia[0]?.dia}</span><span>{resumen.por_dia.at(-1)?.dia}</span>
            </div>
          </div>

          <div className="md-dos-columnas">
            <div className="md-tarjeta">
              <h2>Entradas más leídas</h2>
              {resumen.por_ruta.length === 0 && <p className="md-nota">Sin visitas en este periodo.</p>}
              {resumen.por_ruta.slice(0, 8).map((r) => (
                <div key={r.ruta} className="md-barra-fila">
                  <span className="md-barra-titulo" title={r.ruta}>{titulo(r.ruta)}</span>
                  <span className="md-barra"><span style={{ width: `${(r.pageviews / maxRuta) * 100}%` }} /></span>
                  <span className="md-barra-valor md-mono">{r.pageviews}</span>
                </div>
              ))}
            </div>
            <div className="md-tarjeta">
              <h2>De dónde llegan</h2>
              {resumen.por_referrer.length === 0 && <p className="md-nota">Sin visitas en este periodo.</p>}
              {resumen.por_referrer.slice(0, 8).map((r) => (
                <div key={r.origen} className="md-fila-dato">
                  <span className="md-mono">{r.origen}</span><span className="md-mono">{r.pageviews}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
