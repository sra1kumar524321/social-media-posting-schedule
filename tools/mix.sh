#!/bin/bash
# Usage: tools/mix.sh <post folder> [music file] [music start second]. MUSIC_LEVEL (default -24.5) and FADE_IN (default 1.2) can be set.
# Joins reel.mp4, voice.wav and calm, low background music into reel-voice.mp4.
# The music sits about 15 dB under the voice, dips slightly more while someone speaks, and is thinned where speech is loudest.
set -e
D="$1"; M="${2:-$(dirname "$0")/music/screensaver.ogg}"; L=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$D/reel.mp4")
ffmpeg -v error -y -i "$D/reel.mp4" -i "$D/voice.wav" -ss "${3:-49}" -t "$L" -i "$M" -filter_complex "[1:a]aresample=48000,acompressor=threshold=0.12:ratio=2.5:attack=8:release=120,loudnorm=I=-15:TP=-2,aresample=48000,aformat=channel_layouts=stereo,apad,asplit[v][k];[2:a]loudnorm=I=${MUSIC_LEVEL:--24.5}:TP=-4:LRA=${MUSIC_RANGE:-5},aresample=48000,aformat=channel_layouts=stereo,equalizer=f=2200:t=o:w=2:g=-4[m];[m][k]sidechaincompress=threshold=0.03:ratio=1.6:attack=150:release=900,afade=t=in:d=${FADE_IN:-1.2},afade=t=out:st=$(echo "$L-2.2" | bc):d=2.2,asplit[d][o];[d][v]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.8:level=0[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$D/reel-voice.mp4" -map "[o]" "${MUSIC_ONLY:-/tmp/music-only.wav}"
