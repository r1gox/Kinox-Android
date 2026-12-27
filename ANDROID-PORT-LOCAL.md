# Kinox Android — port local desde el ZIP original

Este proyecto sustituye el backend Render de la adaptación anterior por el servicio Node original del ZIP `Kinox-PC-main`.

## Qué se integró
- Interfaz original completa de `ui/` (no la demo simplificada de Render).
- Datos originales `ui/data/portal.js`, `ui/data/catalog.js` y recursos de la interfaz.
- Servicio original completo `service/` y el dispatcher `desktop/service.cjs`.
- Un puente HTTP limitado a `127.0.0.1:8765`; no se publica a la red local ni requiere Render.
- La interfaz llama al servicio local a través de `PalmServiceBridge`/`desktop.service`.
- La APK sigue necesitando Internet para conectarse al portal/proveedor; lo que se elimina es el servidor Kinox alojado.

## Compilar

El runtime Node nativo no se incluye en Git por su tamaño. En Linux/macOS, desde esta carpeta:

```bash
bash tools/install-node-mobile.sh
cd android
gradle assembleDebug
```

El workflow `Build Kinox Android APK` hace esos pasos en GitHub Actions y publica el APK como artefacto.

## Validación y límites pendientes

- El dispatcher y el endpoint local `/health` + `/api/service` se probaron en Node 22 en escritorio; se registraron 45 métodos del servicio original.
- El runtime Android disponible en la línea oficial `nodejs-mobile` es Node 18.20.4. El `package.json` original declara Node >=22.12.0, por lo que **no se debe considerar validada la compatibilidad del servicio con Node 18 hasta probarlo en dispositivo**.
- El relay FFmpeg del original depende de un ejecutable externo. No se ha portado ni empaquetado un FFmpeg Android; la reproducción directa puede funcionar, pero las rutas que necesiten transcodificación/relay no están validadas.
- Las funciones Electron que dependen de ventanas/selector de carpetas del PC no tienen equivalencia Android todavía. El servicio conserva sus métodos, pero el acceso de UI a esos flujos requiere adaptación nativa.
- No se alteró la detección de errores regionales ni se desactivaron verificaciones de acceso/DRM. El aviso regional debe diagnosticarse con la respuesta real del proveedor.

## Dependencia Node Mobile

La integración sigue el patrón JNI oficial de Node.js Mobile: `libnode.so`, headers `node.h`, CMake y copia del proyecto Node desde assets al directorio privado de la app. Véase la guía Android de Node.js Mobile: https://nodejs-mobile.github.io/docs/guide/guide-android/getting-started/ y https://nodejs-mobile.github.io/docs/guide/guide-android/building-complex/.
