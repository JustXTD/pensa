# Własna ścieżka dźwiękowa filmu: 100 BPM, 26,4 s, bez cudzych nagrań
import numpy as np, wave
SR = 48000; D = 26.4; N = int(SR * D)
L = np.zeros(N + SR * 4); R = L.copy(); rng = np.random.default_rng(7)
f = lambda m: 440 * 2 ** ((m - 69) / 12)
def add(x, t, g=1, pan=0):
    i = int(t * SR); x = x[:len(L) - i]
    L[i:i + len(x)] += x * g * np.cos((pan + 1) * np.pi / 4); R[i:i + len(x)] += x * g * np.sin((pan + 1) * np.pi / 4)
def tt(d): return np.arange(int(d * SR)) / SR
def lp(x, c):  # łagodny filtr dolnoprzepustowy
    X = np.fft.rfft(x); w = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(X / (1 + (w / c) ** 4), len(x))
B = .6; CH = [[45, 57, 60, 64, 71], [41, 53, 57, 60, 67], [48, 55, 60, 64, 71], [43, 55, 59, 62, 69]]
seq = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 0]
for k, c in enumerate(seq):  # pady i bas, akord co 2,4 s
    t = tt(3.8); e = np.minimum(1, t / .5) * np.clip((3.8 - t) / 1.4, 0, 1)
    for m in CH[c][1:]:
        for det, p in ((-.06, -.7), (.05, .7), (0, 0)):
            w = 2 * np.pi * f(m + det) * t
            add(lp(sum(np.sin(w * h) / h for h in range(1, 7)), 900 + 125 * min(k, 4)) * e, k * 2.4, .028, p)
    if k:
        n = CH[c][0] - (12 if CH[c][0] > 44 else 0)
        for b in (0, 1.5, 2.5):
            t = tt(.75); add(np.tanh(1.6 * np.sin(2 * np.pi * f(n) * t)) * np.exp(-t * 3.2) * np.minimum(1, t / .006), k * 2.4 + b * B, .2)
arp = [1, 3, 2, 4, 3, 1, 4, 2]
for i in range(8, 80):  # plucki
    t0 = i * B / 2; m = CH[seq[int(t0 / 2.4 + 1e-6)]][arp[i % 8]] + 12; t = tt(.9); w = 2 * np.pi * f(m) * t
    x = (np.sin(w) + .35 * np.sin(2 * w) * np.exp(-t * 9) + .12 * np.sin(3.01 * w) * np.exp(-t * 16)) * np.exp(-t * 6.5) * np.minimum(1, t / .003)
    p = .55 * (-1) ** i; g = .075 if 7.2 <= t0 < 21.6 else .05
    add(x, t0, g, p); add(x, t0 + .45, g * .34, -p); add(x, t0 + .9, g * .14, p)
for i in range(4, 36):  # bęben, klaśnięcie, talerzyk
    t0 = i * B; t = tt(.38)
    add(np.sin(2 * np.pi * (47 * t + 4.2 * (1 - np.exp(-28 * t)))) * np.exp(-t * 9) * np.minimum(1, t / .002), t0, .44)
    if t0 > 7:
        if i % 2: t = tt(.22); n = rng.standard_normal(len(t)); add((lp(n, 6500) - lp(n, 1100)) * np.exp(-t * 24), t0, .085)
        t = tt(.07); n = rng.standard_normal(len(t)); add((n - lp(n, 7500)) * np.exp(-t * 70), t0 + B / 2, .05, .25)
for c in (2.4, 7.2, 12, 16.8, 21.6):  # przejścia między scenami
    t = tt(.95); n = rng.standard_normal(len(t)); k = t / .95
    add((lp(n, 600) * (1 - k) + lp(n, 5200) * k - lp(n, 220)) * k ** 2.4 * np.minimum(1, (.95 - t) / .05), c - .9, .13, -.2)
    t = tt(1.1); add(np.sin(2 * np.pi * (38 * t + 3 * (1 - np.exp(-7 * t)))) * np.exp(-t * 3.6), c, .27)
t = tt(3.4)
for m in (57, 64, 69, 72, 76, 83): add(np.sin(2 * np.pi * f(m) * t) * np.exp(-t * 1.1) * np.minimum(1, t / .01), 21.6, .05, (m % 3 - 1) * .6)
for t0, m in ((9.0, 88), (9.09, 95), (14.2, 84), (14.3, 91), (19.6, 86), (19.7, 93)):  # dzwonki przy powiadomieniach
    t = tt(1.2); add(np.sin(2 * np.pi * f(m) * t) * np.exp(-t * 4.5), t0, .055, .3)
x = np.stack([L, R], 1)[:N]; e = np.ones(N); a = SR // 4; z = int(1.6 * SR)
e[:a] = np.linspace(0, 1, a); e[-z:] = np.linspace(1, 0, z) ** 1.5
x = x * e[:, None]; x = np.tanh(x / np.abs(x).max() * 1.5); x *= .86 / np.abs(x).max()
with wave.open(__file__.replace('.py', '.wav'), 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype('<i2').tobytes())
print('RMS dB', [round(20 * np.log10(np.sqrt((x[int(i * SR):int((i + 2.4) * SR)] ** 2).mean()) + 1e-9), 1) for i in np.arange(0, 26, 2.4)])
