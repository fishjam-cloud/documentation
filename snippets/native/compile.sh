#!/bin/bash
# Compiles the native docs snippets against a web-client-sdk checkout by
# copying them into its example apps and building those.
#
#   snippets/native/compile.sh /path/to/web-client-sdk [ios|android]
set -euo pipefail

SNIPPETS="$(cd "$(dirname "$0")" && pwd)"
SDK="$(cd "${1:?usage: compile.sh /path/to/web-client-sdk [ios|android]}" && pwd)"
ONLY="${2:-all}"

IOS_DEST="$SDK/examples/ios-client/FishjamExample/DocSnippets"
ANDROID_DEST="$SDK/examples/android-client/app/src/main/java/io/fishjam/example/docsnippets"
# VoIP lives in its own Android module, which only the VoIP example app depends on.
ANDROID_VOIP_SNIPPET="VoIPCalls.kt"
ANDROID_VOIP_DEST="$SDK/examples/android-voip-call/app/src/main/java/io/fishjam/example/docsnippets"

cleanup() { rm -rf "$IOS_DEST" "$ANDROID_DEST" "$ANDROID_VOIP_DEST"; }
trap cleanup EXIT

has_files() { compgen -G "$1" >/dev/null; }

status=0

if [[ "$ONLY" == all || "$ONLY" == ios ]]; then
  if has_files "$SNIPPETS/ios/*.swift"; then
    mkdir -p "$IOS_DEST"
    cp "$SNIPPETS"/ios/*.swift "$IOS_DEST/"
    echo "Building the iOS example with $(ls "$IOS_DEST" | wc -l | tr -d ' ') snippet file(s)..."
    if (cd "$SDK" && yarn workspace @fishjam-example/ios-client build); then
      echo "iOS snippets compile."
    else
      echo "iOS snippets FAILED to compile." >&2
      status=1
    fi
  else
    echo "No iOS snippets, skipping."
  fi
fi

if [[ "$ONLY" == all || "$ONLY" == android ]]; then
  if has_files "$SNIPPETS/android/*.kt"; then
    mkdir -p "$ANDROID_DEST" "$ANDROID_VOIP_DEST"
    for file in "$SNIPPETS"/android/*.kt; do
      if [[ "$(basename "$file")" == "$ANDROID_VOIP_SNIPPET" ]]; then
        cp "$file" "$ANDROID_VOIP_DEST/"
      else
        cp "$file" "$ANDROID_DEST/"
      fi
    done
    for app in android-client android-voip-call; do
      dest="$ANDROID_DEST"
      [[ "$app" == android-voip-call ]] && dest="$ANDROID_VOIP_DEST"
      has_files "$dest/*.kt" || continue
      echo "Building the $app example with $(ls "$dest" | wc -l | tr -d ' ') snippet file(s)..."
      if (cd "$SDK/examples/$app" && ./gradlew :app:compileDebugKotlin --console=plain); then
        echo "Android snippets compile in $app."
      else
        echo "Android snippets FAILED to compile in $app." >&2
        status=1
      fi
    done
  else
    echo "No Android snippets, skipping."
  fi
fi

exit $status
