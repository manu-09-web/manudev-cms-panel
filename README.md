# manu.dev · Panel del CMS

Frontend del CMS de manu.dev, hecho con **React + TypeScript + Vite** y el patrón **MVVM por módulo**.
Desde aquí se crean plantillas, se escriben documentos por bloques con vista previa en vivo,
se mandan a revisión, se publican y se ven sus visitas.

Se conecta a la [API del CMS](https://github.com/manu-09-web/manudev-cms-api)
([documentación en PDF](https://github.com/manu-09-web/manudev-cms-api/blob/main/docs/Especificacion_API_CMS_v2.pdf)).

## Pantallas

| Pantalla | Ruta | Qué hace |
|---|---|---|
| Entrar | — | Correo y contraseña (los de `ADMIN_EMAIL` / `ADMIN_PASSWORD` del CMS) |
| Documentos | `#documentos` | Lista con buscador, filtro por estado y por etiqueta |
| Editor | `#nuevo`, `#editor/<id>` | Bloques a la izquierda, vista previa a la derecha; subir imágenes; autoguardado de borradores; revisar, publicar, archivar |
| Blog | `#blog` | Título, autor, redes y tema del blog; "Publicar blog ahora" y estado de la última publicación |
| Plantillas | `#plantillas` | Galería: crear desde un ejemplo, duplicar, borrar y elegir el tema del blog |
| Editor de plantilla | `#plantilla/nueva`, `#plantilla/<id>` | Colores, letras, estilo de cada bloque y metadatos, con vista previa del blog |
| Dashboard | `#dashboard` | Vistas por día, entradas más leídas y de dónde llegan (desde Métricas) |

Modo claro y oscuro (botón abajo a la izquierda). Atajos: `Ctrl+S` guardar, `Ctrl+Enter` agregar bloque,
`Alt+1…4` cambiar de pantalla.

## Estructura (MVVM por módulo)

Cada carpeta de `src/` es un módulo, y adentro lleva las capas que necesita:

| Capa | Qué hace | Qué NO hace |
|---|---|---|
| `model/` | Cómo son los datos | Llamar a la API |
| `service/` | Las llamadas a la API del CMS | Estado, pantallas |
| `viewmodel/` | La lógica de la pantalla: cargar, validar, guardar (hooks de React) | Dibujar |
| `view/` | Solo lo visual | Llamar a la API |

Cada pantalla sigue el mismo camino: **view → viewmodel → service → API del CMS**.

```
src/
├── core/                          ← menú lateral y navegación
│   ├── model/      navegacion.model.ts
│   ├── viewmodel/  useCoreViewModel.ts, useRuta.ts
│   └── view/       AppShell.tsx
├── auth/                          ← iniciar y cerrar sesión
│   ├── service/    auth.service.ts
│   ├── viewmodel/  useAuthViewModel.ts
│   └── view/       EntrarView.tsx
├── documentos/                    ← la lista de entradas
│   ├── model/      documento.model.ts, revision.model.ts
│   ├── service/    documento.service.ts
│   ├── viewmodel/  useDocumentosViewModel.ts
│   └── view/       DocumentosView.tsx
├── editor/                        ← escribir una entrada por bloques y subir imágenes
│   ├── model/      imagen.model.ts
│   ├── service/    imagen.service.ts
│   ├── viewmodel/  useEditorViewModel.ts, useSubirImagen.ts
│   └── view/       EditorDeBloque.tsx, EditorView.tsx
├── plantillas/                    ← la galería y el editor de plantilla
│   ├── model/      plantilla.model.ts
│   ├── service/    plantilla.service.ts
│   ├── viewmodel/  useCssDelTema.ts, useEditorPlantillaViewModel.ts, usePlantillasViewModel.ts
│   └── view/       EditorPlantillaView.tsx, MuestraBlog.tsx, PlantillasView.tsx
├── blog/                          ← ajustes y publicación del blog
│   ├── model/      blog.model.ts, construccion.model.ts
│   ├── service/    blog.service.ts
│   ├── viewmodel/  useBlogViewModel.ts, usePublicando.ts
│   └── view/       BlogView.tsx, Publicando.tsx
├── dashboard/                     ← las visitas
│   ├── model/      metricas.model.ts
│   ├── service/    metricas.service.ts
│   ├── viewmodel/  useDashboardViewModel.ts
│   └── view/       DashboardView.tsx
├── shared/                        ← lo que usan varios módulos
│   ├── model/      pagina.model.ts, sesion.model.ts
│   ├── service/    http.service.ts, sesion.service.ts
│   ├── viewmodel/  useAvisos.ts, useTema.ts
│   └── view/       Avisos.tsx, BotonTema.tsx, Icono.tsx, estilos.css, formato.ts
├── App.tsx                        ← qué pantalla se muestra
└── main.tsx                       ← arranque
```

No todos los módulos tienen las cuatro capas: cada uno lleva solo las que necesita. Por ejemplo, `auth` usa
el modelo de la sesión que está en `shared`, porque la conexión con la API también lo ocupa.

Los imports usan un alias por módulo, por ejemplo `@editor/viewmodel/useEditorViewModel`
(están en `vite.config.ts` y `tsconfig.json`).

## Correr en tu compu

Necesita el CMS prendido en el puerto 8080.

```powershell
npm install
Copy-Item .env.example .env
npm run dev
```

Abre http://localhost:5173.

## Publicar en Vercel

1. Sube esta carpeta a su propio repositorio de GitHub.
2. En Vercel: **Add New → Project**, elige el repo (Vercel detecta Vite solo).
3. En **Environment Variables** agrega `VITE_CMS_URL` con la dirección pública del CMS.
4. En el CMS agrega la dirección del panel a `CORS_ORIGINS` (por ejemplo `https://manudev-panel.vercel.app`).
