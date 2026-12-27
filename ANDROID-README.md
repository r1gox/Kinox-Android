# Kinox para Android (adaptación inicial)

Este directorio añade un contenedor Android nativo (WebView) para la interfaz original de Kinox y un adaptador de la API `window.desktop`.

## Estado y requisito importante

El ZIP original es una aplicación Electron/WebOS con un servicio Node.js local (`desktop/service.cjs`, `service/`). No es una web autónoma. La APK Android incluye la interfaz y conserva su diseño, pero **necesita un servidor Kinox compatible** para catálogo dinámico, inicio de sesión y reproducción. El APK no ejecuta todavía el servicio Node/FFmpeg/yt-dlp dentro del teléfono. No se deben considerar operativas esas funciones sin desplegar y asegurar ese backend.

La primera vez, la app solicita la URL base del servidor compatible con las rutas `/api/service` y `/__acceso/*`. Se puede cambiar con el botón «Servidor» de la esquina inferior derecha. Usa HTTPS en producción. No expongas el servidor de escritorio directamente a Internet: requiere autenticación, TLS, límites de peticiones y revisión de seguridad.

## Generar APK

1. Abre `android/` en Android Studio (Giraffe o posterior) o usa Gradle 8.9 + JDK 17 + Android SDK 35.
2. Ejecuta `gradle assembleDebug` dentro de `android/`.
3. El APK de depuración queda en `android/app/build/outputs/apk/debug/app-debug.apk`.

También se incluye `.github/workflows/build-android-apk.yml`. Sube el proyecto a GitHub, abre **Actions → Build Kinox Android APK → Run workflow** y descarga el artefacto `Kinox-Android-APK`.

## Adaptaciones pendientes para una versión plenamente nativa

- Portar el servicio Node y sus dependencias a Android o desplegar un backend seguro.
- Sustituir operaciones de archivos/carpetas de Windows por Storage Access Framework de Android.
- Implementar descargas persistentes con WorkManager/DownloadManager.
- Validar reproducción HLS/DRM y códecs en dispositivos Android reales.
- Probar inicio de sesión/OAuth, permisos y rotación de pantalla.
