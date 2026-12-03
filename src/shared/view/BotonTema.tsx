import { useTema } from '@shared/viewmodel/useTema';

export function BotonTema() {
  const { tema, alternar } = useTema();
  return (
    <button className="md-btn md-btn-fantasma md-btn-tema" onClick={alternar}>
      {tema === 'oscuro' ? '◐ modo claro' : '◑ modo oscuro'}
    </button>
  );
}
