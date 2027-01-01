# Speaks the lines in <folder>/voice.json with Kokoro (free, Apache-2.0, runs on this machine).
# Writes voice.wav and timing.json, which slows the scenes just enough to fit the voice. Use through tools/voice.sh.
import sys, json, re, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
d, out = sys.argv[1:3]; keep = '--keep' in sys.argv  # --keep: new voice for a video that is already rendered
v = json.load(open(out + '/voice.json')); [l.update(say=re.sub(r'\bA\.? ?I\b', 'AI', l.get('say', l['text'])).replace('Open AI', 'OpenAI')) for l in v['lines']];  # 'A I' would be read as 'uh I'
k = Kokoro(d + '/kokoro-v1.0.onnx', d + '/voices-v1.0.bin'); SR = 24000
def clean(a, phone):
    F = np.fft.rfft(a); f = np.fft.rfftfreq(len(a), 1 / SR)
    F *= (f > 300) & (f < 4200) if phone else 1 / (1 + (75 / np.maximum(f, 1)) ** 4)
    a = np.fft.irfft(F, len(a)); a = a / np.sqrt(np.mean(a[np.abs(a) > .02 * np.abs(a).max()] ** 2)) * .1
    a = np.tanh(a * (1.25 if phone else 1.1)) / (1.25 if phone else 1.1); n = SR // 100; a[:n] *= np.linspace(0, 1, n); a[-n:] *= np.linspace(1, 0, n); return a
slow, clips = [], []
for l in v['lines']:
    p = k.tokenizer.phonemize(l.get('say', l['text']), 'en-us'); a, sr = k.create(l.get('say', l['text']), voice=l.get('voice', 'af_heart'), speed=l.get('speed', 1.0), lang='en-us'); assert sr == SR
    a = clean(a, l.get('phone')); need = len(a) / SR + .22 - (l['until'] - l['at'])
    if need > 0:
        h = l.get('hold'); assert h, 'Line too long and has no hold: ' + l['text']
        slow.append([h[0], h[1], round((h[1] - h[0]) / (h[1] - h[0] + need), 5)])
    clips.append((l, a)); print(f"{len(a)/SR:5.2f}s  extra {max(0, need):4.2f}s  {l['text']}  /{p}/")
if keep: slow = json.load(open(out + '/timing.json'))['slow']
def real(t):  # scene second -> video second
    return t + sum((min(t, b) - a) * (1 / r - 1) for a, b, r in slow if t > a)
total = real(v['end']); track = np.zeros(int(total * SR) + SR); times = []; last = 0
for l, a in clips:
    s = real(l['at']); assert s + len(a) / SR < real(l['until']) + .05, 'Does not fit: ' + l['text']; assert s >= last, 'Lines overlap: ' + l['text']; last = s + len(a) / SR; i = int(s * SR); track[i:i + len(a)] += a; times.append([round(s, 2), round(last, 2), l['text']])
sf.write(out + '/voice.wav', track[:int(total * SR)], SR); json.dump({'slow': slow, 'end': v['end'], 'lines': times}, open(out + '/timing.json', 'w'), indent=1); print('Length', round(total, 2)); [print(*t) for t in times]
