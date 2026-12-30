#!/bin/bash
# Usage: tools/mix.sh <post folder> [music file] [music start second]
# Joins reel.mp4, voice.wav and quiet music that dips under the voice, into reel-voice.mp4.
set -e
D="$1"; M="${2:-$(dirname "$0")/music/machina.ogg}"
ffmpeg -v error -y -i "$D/reel.mp4" -i "$D/voice.wav" -ss "${3:-40}" -i "$M" -filter_complex "[1:a]aresample=48000,acompressor=threshold=0.12:ratio=2.5:attack=8:release=120,loudnorm=I=-15:TP=-2,aresample=48000,apad,asplit[v][k];[2:a]aresample=48000,volume=0.45[m];[m][k]sidechaincompress=threshold=0.02:ratio=9:attack=60:release=500[d];[d][v]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.8:level=0,afade=t=in:d=0.2[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$D/reel-voice.mp4"
