#!/bin/bash
# Usage: tools/cutout.sh photo.jpg out.png . Sets itself up the first time (free, about 180 MB, runs on this machine).
# Model: IS-Net general use (Apache-2.0), as published by the rembg project (MIT).
set -e
D="${XDG_CACHE_HOME:-$HOME/.cache}/arcbyte"; M="$D/isnet.onnx"; mkdir -p "$D"
exec 9>"$D/lock"; flock 9
[ -x "$D/v/bin/python" ] && "$D/v/bin/python" -c 'import onnxruntime,PIL,numpy' 2>/dev/null || { python3 -m venv "$D/v"; "$D/v/bin/pip" -q --disable-pip-version-check install onnxruntime pillow numpy; }
ok() { echo "60920e99c45464f2ba57bee2ad08c919a52bbf852739e96947fbb4358c0d964a  $M" | sha256sum -c --status 2>/dev/null; }
ok || { curl -fsSL --retry 3 -o "$M.part" https://github.com/danielgatis/rembg/releases/download/v0.0.0/isnet-general-use.onnx; mv "$M.part" "$M"; ok; }
"$D/v/bin/python" -I "$(dirname "$0")/cutout.py" "$M" "$1" "$2"
