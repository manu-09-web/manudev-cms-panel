import type { Aviso } from '@shared/viewmodel/useAvisos';

export function Avisos({ avisos }: { avisos: Aviso[] }) {
  return (
    <div className="md-avisos" aria-live="polite">
      {avisos.map((a) => (
        <div key={a.id} className={`md-aviso md-aviso-${a.tipo}`}>{a.texto}</div>
      ))}
    </div>
  );
}
