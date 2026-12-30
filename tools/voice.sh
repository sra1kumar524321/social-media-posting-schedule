#!/bin/bash
# Usage: tools/voice.sh <post folder> . Sets itself up the first time (free, about 350 MB, runs on this machine).
# Voice model: Kokoro-82M (Apache-2.0), packaged by the kokoro-onnx project (MIT).
set -e
D="${XDG_CACHE_HOME:-$HOME/.cache}/arcbyte/tts"; mkdir -p "$D"
[ -x "$D/v/bin/python" ] && "$D/v/bin/python" -c 'import kokoro_onnx,soundfile' 2>/dev/null || { python3 -m venv "$D/v"; "$D/v/bin/pip" -q --disable-pip-version-check install kokoro-onnx soundfile; }
get() { echo "$2  $D/$1" | sha256sum -c --status 2>/dev/null || { curl -fsSL --retry 3 -o "$D/$1" "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/$1"; echo "$2  $D/$1" | sha256sum -c --status; }; }
get kokoro-v1.0.onnx 7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5
get voices-v1.0.bin bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d
"$D/v/bin/python" -I "$(dirname "$0")/voice.py" "$D" "$@"
