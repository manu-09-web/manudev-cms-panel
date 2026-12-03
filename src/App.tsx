// Estructura del panel: MVVM por módulo. Cada carpeta de src/ es un módulo con sus capas:
//   model/     cómo son los datos
//   service/   las llamadas a la API del CMS
//   viewmodel/ la lógica de la pantalla (hooks de React)
//   view/      solo lo visual
import { EntrarView } from '@auth/view/EntrarView';
import { BlogView } from '@blog/view/BlogView';
import { AppShell } from '@core/view/AppShell';
import { useCoreViewModel } from '@core/viewmodel/useCoreViewModel';
import { DashboardView } from '@dashboard/view/DashboardView';
import { DocumentosView } from '@documentos/view/DocumentosView';
import { EditorView } from '@editor/view/EditorView';
import { EditorPlantillaView } from '@plantillas/view/EditorPlantillaView';
import { PlantillasView } from '@plantillas/view/PlantillasView';

export function App() {
  const { sesion, entrar, salir, avisos, avisar, pantalla, id } = useCoreViewModel();

  if (!sesion) return <EntrarView entrar={entrar} />;

  return (
    <AppShell pantalla={pantalla} usuario={sesion.usuario.nombre} avisos={avisos} salir={salir}>
      {pantalla === 'blog' && <BlogView avisar={avisar} />}
      {pantalla === 'plantillas' && <PlantillasView avisar={avisar} />}
      {pantalla === 'plantilla' && id && <EditorPlantillaView key={id} templateId={id === 'nueva' ? undefined : id} avisar={avisar} />}
      {pantalla === 'dashboard' && <DashboardView avisar={avisar} />}
      {pantalla === 'nuevo' && <EditorView key="nuevo" avisar={avisar} />}
      {pantalla === 'editor' && id && <EditorView key={id} documentId={id} avisar={avisar} />}
      {!['blog', 'plantillas', 'plantilla', 'dashboard', 'nuevo', 'editor'].includes(pantalla) && <DocumentosView avisar={avisar} />}
    </AppShell>
  );
}
