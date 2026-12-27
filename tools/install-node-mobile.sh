#!/usr/bin/env bash
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
APP="$ROOT/android/app"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
URL="https://github.com/nodejs-mobile/nodejs-mobile/releases/download/v18.20.4/nodejs-mobile-v18.20.4-android.zip"
echo "Descargando Node.js Mobile 18.20.4 para Android..."
curl -fL --retry 3 "$URL" -o "$TMP/node-mobile.zip"
unzip -q "$TMP/node-mobile.zip" -d "$TMP/unpacked"
mkdir -p "$APP/libnode/bin" "$APP/libnode/include/node"
for ABI in arm64-v8a armeabi-v7a x86_64; do
  LIB="$(find "$TMP/unpacked" -type f -path "*/$ABI/libnode.so" -print -quit)"
  if [[ -z "$LIB" ]]; then echo "No se encontró libnode.so para $ABI en el paquete" >&2; exit 2; fi
  mkdir -p "$APP/libnode/bin/$ABI"
  cp "$LIB" "$APP/libnode/bin/$ABI/libnode.so"
done
HEADER="$(find "$TMP/unpacked" -type f -path '*/node/node.h' -print -quit)"
if [[ -z "$HEADER" ]]; then echo "No se encontró node.h en el paquete" >&2; exit 3; fi
cp -a "$(dirname "$HEADER")/." "$APP/libnode/include/node/"
echo "Node.js Mobile instalado en android/app/libnode."
