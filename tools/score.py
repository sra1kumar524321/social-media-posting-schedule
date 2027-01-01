# Composes an original backing track for one video, so it is free to use and every scene change lands on the beat.
# Usage: python score.py <folder>. Reads score.json: {"bpm","length","seed","sections":[{"at","chord":[midi...],"energy":0-1,"mood":"dark|drive|tense|warm","hit":0-1}]}
# Choose section times that are whole beats. Writes music.wav.
import json, sys, numpy as np, soundfile as sf
d = sys.argv[1]; c = json.load(open(d + '/score.json')); SR = 48000; B = 60 / c['bpm']; N = int(c['length'] * SR); rng = np.random.default_rng(c.get('seed', 1))
dry = np.zeros((N, 2)); wet = np.zeros((N, 2)); drums = np.zeros((N, 2)); duck = np.ones(N)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def put(bus, at, x, g=1, pan=0):
    i = int(at * SR); x = x[:max(0, N - i)]
    if i < 0 or not len(x): return
    bus[i:i + len(x), 0] += x * g * np.sqrt((1 - pan) / 2) * 1.414; bus[i:i + len(x), 1] += x * g * np.sqrt((1 + pan) / 2) * 1.414
def filt(x, lo, hi):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(F / np.sqrt(1 + (f / hi) ** 6) * (1 if lo <= 0 else 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 4)), len(x))
def kick():
    t = np.arange(int(.42 * SR)) / SR; return np.sin(2 * np.pi * (46 * t + 7.5 * (1 - np.exp(-t * 32)))) * np.exp(-t * 8.5)
def clap():
    t = np.arange(int(.28 * SR)) / SR; n = rng.standard_normal(len(t)); e = sum(np.exp(-np.maximum(t - k, 0) * 42) * (t >= k) for k in (0, .011, .023)); return filt(n * e, 900, 6500) * .5
def hat(l=.05):
    t = np.arange(int(l * 4 * SR)) / SR; return filt(rng.standard_normal(len(t)) * np.exp(-t / l * 1.6), 6500, 15000)
def boom():
    t = np.arange(int(3.2 * SR)) / SR; return np.sin(2 * np.pi * (34 * t + 9 * (1 - np.exp(-t * 9)))) * np.exp(-t * 1.5) + filt(rng.standard_normal(len(t)), 40, 900) * np.exp(-t * 5) * .8
def riser(l):
    t = np.arange(int(l * SR)) / SR; n = rng.standard_normal(len(t)); k = (t / l) ** 2.4; return filt(n, 500, 3000) * k * .5 + filt(n, 2500, 9000) * k ** 2 * .6
def saw(f, l, cut, det=(0,)):
    t = np.arange(int(l * SR)) / SR; x = 0
    for q in det:
        g = f * 2 ** (q / 1200); ph = rng.random() * 6.28
        for h in range(1, int(min(40, cut * 3 / g)) + 1): x = x + np.sin(2 * np.pi * g * h * t + ph * h) / h / np.sqrt(1 + (g * h / cut) ** 4)
    return x / len(det)
def pluck(f, bright):
    t = np.arange(int(.55 * SR)) / SR; return sum(np.sin(2 * np.pi * f * h * t) / h ** 1.3 * np.exp(-t * (6 + h * (7 - 4 * bright))) for h in range(1, 9)) * np.minimum(1, t / .003)
S = c['sections']; K = kick()
for n, s in enumerate(S):
    a, b = s['at'], S[n + 1]['at'] if n + 1 < len(S) else c['length']; L = b - a; e = s['energy']; ch = s['chord']; mood = s['mood']
    # pad
    for m in ch:
        l = L + 1.0; x = saw(hz(m), l, {'dark': 420, 'tense': 520, 'drive': 900, 'warm': 1300}[mood], (-9, 0, 8)); t = np.arange(len(x)) / SR
        x *= np.minimum(1, t / .35) * np.minimum(1, np.maximum(0, (l - t) / 1.0)); w = .5 + .5 * np.sin(2 * np.pi * .11 * t + m); put(wet, a, x * (.75 + .25 * w), .06, ((m * 5) % 7 - 3) / 5)
    beats = int(round(L / B)); root = ch[0] - 12
    for k in range(beats * 4):
        t = a + k * B / 4; q = k % 4
        if mood in ('drive', 'warm') or (mood == 'dark' and e > .4):
            o = (0, 12, 7, 12, 0, 15 if mood != 'warm' else 16, 12, 7)[k % 8]; nt = ch[(k * 5 + n) % len(ch)] + 24 - (12 if mood == 'dark' else 0)
            if (k * 3 + k // 8) % 8 < 2 + e * 5: put(wet, t, pluck(hz(nt), e), .1 + .07 * e, .55 * np.sin(k * 1.7))
        if mood == 'drive' and e >= .6 and q != 0: put(dry, t, saw(hz(root), B / 4 * .9, 330 + 300 * e) * np.hanning(int(B / 4 * .9 * SR)) ** .35, .2)
        if e >= .45 and q == 2: put(drums, t, hat(.05), .2 * e, .25)
        if e >= .75 and q in (1, 3): put(drums, t, hat(.025), .09, -.3)
    for k in range(beats):
        t = a + k * B
        if (mood in ('drive', 'warm') and e >= .5) or (mood != 'drive' and k % 4 == 0 and e >= .3):
            put(drums, t, K, .62 * (.6 + .4 * e)); i = int(t * SR); r = np.arange(min(N - i, int(.3 * SR))) / SR; duck[i:i + len(r)] = np.minimum(duck[i:i + len(r)], .42 + .58 * np.minimum(1, r / .24))
        if mood in ('drive', 'warm') and e >= .6 and k % 2 == 1: put(drums, t, clap(), .42 * e)
        if mood == 'tense' and k % 2 == 0: put(dry, t, pluck(hz(root + 12), .2), .3)
    x = saw(hz(root), L, 150); t = np.arange(len(x)) / SR; put(dry, a, x * np.minimum(1, t / .02) * np.minimum(1, (L - t) / .05), .07 + .05 * e)
    if s.get('hit'): put(drums, a, boom(), .5 * s['hit']); put(wet, a, boom() * .4, .4 * s['hit'])
    if n + 1 < len(S) and S[n + 1].get('hit'): l = min(1.5, L * .5); put(wet, b - l, riser(l), .11 + .12 * S[n + 1]['hit'])
# room
l = int(2.4 * SR); t = np.arange(l) / SR; rv = np.zeros_like(wet)
for i in (0, 1):
    h = filt(rng.standard_normal(l) * np.exp(-t * 3.1), 180, 5200); h /= np.sqrt((h ** 2).sum()); M = 1 << int(np.ceil(np.log2(N + l))); rv[:, i] = np.fft.irfft(np.fft.rfft(wet[:, i], M) * np.fft.rfft(h, M), M)[:N]
m = (dry + wet * .8 + rv * .5) * duck[:, None] + drums; m = np.tanh(m / np.percentile(np.abs(m), 99.7) * .85); e = np.ones(N); f = int(1.6 * SR); e[-f:] = np.linspace(1, 0, f) ** 1.5
sf.write(d + '/music.wav', m * e[:, None] * .8, SR); print('music.wav', round(N / SR, 2), 's')
