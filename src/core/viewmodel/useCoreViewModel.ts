// Lo que necesita la app completa: la sesión, la pantalla abierta y los avisos
import { useAuthViewModel } from '@auth/viewmodel/useAuthViewModel';
import { ATAJOS } from '@core/model/navegacion.model';
import { useRuta } from '@core/viewmodel/useRuta';
import { useAvisos } from '@shared/viewmodel/useAvisos';

export function useCoreViewModel() {
  const { sesion, entrar, salir } = useAuthViewModel();
  const { avisos, avisar } = useAvisos();
  const { pantalla, id } = useRuta(ATAJOS);

  return { sesion, entrar, salir, avisos, avisar, pantalla, id };
}
