#!/usr/bin/env bash
set -Eeuo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP="$ROOT/android/app"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

VERSION="18.20.4"
URL="https://github.com/nodejs-mobile/nodejs-mobile/releases/download/v${VERSION}/nodejs-mobile-v${VERSION}-android.zip"
ARCHIVE="$TMP/node-mobile.zip"
UNPACKED="$TMP/unpacked"

command -v curl >/dev/null || { echo "ERROR: curl no está instalado" >&2; exit 10; }
command -v unzip >/dev/null || { echo "ERROR: unzip no está instalado" >&2; exit 11; }

echo "Descargando Node.js Mobile ${VERSION}..."
curl --fail --location --retry 3 --retry-all-errors "$URL" --output "$ARCHIVE"
test -s "$ARCHIVE" || { echo "ERROR: descarga vacía" >&2; exit 12; }

mkdir -p "$UNPACKED"
unzip -q "$ARCHIVE" -d "$UNPACKED"

mkdir -p "$APP/libnode/bin" "$APP/libnode/include/node"

for ABI in arm64-v8a armeabi-v7a x86_64; do
  LIB="$(find "$UNPACKED" -type f -path "*/${ABI}/libnode.so" -print -quit)"
  if [[ -z "$LIB" || ! -s "$LIB" ]]; then
    echo "ERROR: el paquete no contiene libnode.so válido para ${ABI}" >&2
    echo "Contenido del ZIP:" >&2
    find "$UNPACKED" -maxdepth 5 -type f | head -80 >&2
    exit 20
  fi
  mkdir -p "$APP/libnode/bin/$ABI"
  install -m 0644 "$LIB" "$APP/libnode/bin/$ABI/libnode.so"
done

HEADER="$(find "$UNPACKED" -type f -path '*/node/node.h' -print -quit)"
if [[ -z "$HEADER" || ! -s "$HEADER" ]]; then
  echo "ERROR: no se encontró node/node.h en el paquete" >&2
  exit 21
fi
cp -a "$(dirname "$HEADER")/." "$APP/libnode/include/node/"

for ABI in arm64-v8a armeabi-v7a x86_64; do
  test -s "$APP/libnode/bin/$ABI/libnode.so"
done
test -s "$APP/libnode/include/node/node.h"

echo "Node.js Mobile instalado y verificado."
du -h "$APP/libnode/bin/"*/libnode.so
