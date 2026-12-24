#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
ROOT=".."
mkdir -p resources/icons
cp "$ROOT/index.html" resources/index.html
cp "$ROOT/calc-core.js" resources/calc-core.js
cp "$ROOT/seasonal.js" resources/seasonal.js
cp "$ROOT/voice.js" resources/voice.js
cp "$ROOT/voice-clips.js" resources/voice-clips.js
cp "$ROOT/export.js" resources/export.js
cp "$ROOT/store/icon-512.png" resources/icons/appIcon.png
cp "$ROOT/store/icon-512.png" resources/icons/trayIcon.png
if [ ! -d node_modules ]; then npm install --no-audit --no-fund; fi
./node_modules/.bin/neu build --release --embed-resources
ls -lh dist/
