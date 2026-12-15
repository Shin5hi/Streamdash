# Streamdash

Aplicación Flutter con **arquitectura limpia** y exactamente **dos vistas** en
formato vertical **9:16**, optimizada para **YouTube Shorts Live**:

| Vista | Ruta | Propósito |
| ----- | ---- | --------- |
| `dashboard_streamer.dart` | `/` | Panel del streamer: estado LIVE, métricas, título/categoría, acciones rápidas y chat. |
| `obs_overlay_view.dart` | `/overlay` | Overlay con **fondo transparente** para OBS Studio (alertas animadas con sonido: suscripción, canje de puntos, Super Chat, donaciones…). |

## Requisitos

- Flutter SDK (Dart `>=3.9.0 <4.0.0`).
- Para Android: Android Studio + SDK (el manifest ya bloquea la orientación en vertical).
- Para el overlay en OBS: la build **web**.

## Ejecutar

```bash
flutter pub get
flutter run                # dashboard (móvil/escritorio/web)
```

## Datos reales de YouTube Live (opcional)

Por defecto la app muestra la **demo simulada** (métricas aleatorias). Para ver
**datos reales** de tu canal basta con pasar tus credenciales al arrancar con
`--dart-define` (los valores **no** se guardan en el repo):

```bash
flutter run \
  --dart-define=YOUTUBE_API_KEY=tu_api_key_de_data_v3 \
  --dart-define=YOUTUBE_CHANNEL_ID=UCxxxxxxxxxxxxxxxx \
  [--dart-define=GOOGLE_CLIENT_ID=xxx.apps.googleusercontent.com]
```

| Variable | Obligatoria | Para qué |
| -------- | :---------: | -------- |
| `YOUTUBE_API_KEY` | ✅ | Clave de **YouTube Data API v3**. Necesaria para activar el modo real. |
| `YOUTUBE_CHANNEL_ID` | una de las dos* | Descubre automáticamente el directo activo del canal (`search.list?eventType=live`). |
| `YOUTUBE_VIDEO_ID` | una de las dos* | Si lo conoces, observa ese vídeo concreto y evita la búsqueda. |
| `GOOGLE_CLIENT_ID` | opcional | Habilita OAuth 2.0 (scope `youtube.readonly`) para enriquecer la lectura con token Bearer (directos privados/propios). Sin él se lee con la API key pública. |

\* Hace falta al menos uno de los dos como destino observable.

**Cómo se comporta la app según lo que pases:**

- **Sin credenciales** → demo simulada (nunca se rompe).
- **Con `YOUTUBE_API_KEY` + canal o vídeo** → métricas reales
  (espectadores simultáneos, «me gusta», título real, tiempo real desde que
  empezó el directo) refrescadas por sondeo cada ~15 s.
- **Añadiendo `GOOGLE_CLIENT_ID`** → si hay sesión de Google, la lectura usa
  además el token OAuth (útil para directos privados).

> Notas honestas: `concurrentViewers` y `likeCount` provienen de la API real.
> Métricas que YouTube **no** expone en estos endpoints (comentarios/minuto,
> nuevos suscriptores) se muestran en 0 en lugar de inventarse. El botón
> «INICIAR DIRECTO» arranca la **observación** del canal; crear el directo se
> hace desde YouTube/OBS. Cambiar el título en caliente requeriría OAuth con
> scope de escritura (`youtube`), fuera de esta lectura de solo lectura.

## Overlay en OBS Studio

1. Compila la versión web: `flutter build web`.
2. Sírvela (por ejemplo `python -m http.server 8080 -d build/web`).
3. En OBS añade una fuente **Navegador** con:
   - **URL:** `http://<tu-ip>:8080/#/overlay`
   - **Ancho/Alto:** `1080 × 1920` (9:16)
   - **Fondo:** transparente (el `index.html` ya lo configura).
4. Coloca la fuente sobre el lienzo vertical del directo.

> En modo debug el overlay muestra un feed automático de alertas y controles de
> prueba para previsualizar cada tipo de alerta.

## Arquitectura

```
lib/
├── main.dart                          # entrada + bloqueo de orientación 9:16
├── app.dart                           # MaterialApp con las 2 únicas rutas
├── core/
│   ├── constants/app_constants.dart   # 9:16, paleta, rutas
│   └── theme/app_theme.dart           # tema oscuro
└── features/
    ├── dashboard_streamer/
    │   ├── domain/       # entidades, repositorio (interfaz), casos de uso
    │   ├── data/         # fuente de datos local + implementación del repo
    │   └── presentation/ # controlador (ChangeNotifier) + dashboard_streamer.dart
    └── obs_overlay/
        ├── domain/       # StreamAlert, repositorio, caso de uso
        ├── data/         # fuente de datos local + implementación del repo
        └── presentation/ # controlador + obs_overlay_view.dart (+ audio web/stub)
```

La capa de **dominio** es pura (sin dependencias de Flutter); la de **datos**
define una abstracción `StreamDataSource` con dos implementaciones
intercambiables: la **simulada** (`StreamLocalDataSource`) y la **real** de
YouTube Live (`StreamYouTubeDataSource`, con `YouTubeLiveApiClient`). Una
factoría elige una u otra según haya credenciales, **sin tocar** dominio ni
presentación. El acceso OAuth 2.0 vive aislado en `core/auth` para que un
cambio de versión del plugin se ajuste en un único sitio.
