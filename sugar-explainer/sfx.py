# Synthesizes simple sound effects (whooshes, pop, clicks, bonks) timed to the scenes.
import json, sys, numpy as np, soundfile as sf
sr = 24000
T = json.load(open(sys.argv[1]))
total = T["total"]; S = T["scenes"]
out = np.zeros(int((total + 1) * sr))
rng = np.random.default_rng(3)

def add(sig, t, gain):
    i = int(t * sr); seg = out[i:i + len(sig)]; out[i:i + len(seg)] += sig[:len(seg)] * gain

def whoosh(d=0.45):
    n = int(d * sr); x = rng.standard_normal(n); env = np.sin(np.linspace(0, np.pi, n)) ** 2
    # sweeping low-pass via moving average of varying width
    y = np.convolve(x, np.ones(12) / 12, mode="same"); return y * env

def pop():
    n = int(0.12 * sr); t = np.arange(n) / sr; f = 900 * np.exp(-t * 30) + 200
    return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t * 35) + rng.standard_normal(n) * np.exp(-t * 80) * 0.6

def click():
    n = int(0.08 * sr); t = np.arange(n) / sr
    return (np.sin(2 * np.pi * 2400 * t) * 0.5 + rng.standard_normal(n) * 0.5) * np.exp(-t * 90)

def bonk():
    n = int(0.25 * sr); t = np.arange(n) / sr; f = 520 * np.exp(-t * 6)
    return np.sin(2 * np.pi * np.cumsum(f) / sr) * np.exp(-t * 14)

def chime():
    n = int(0.8 * sr); t = np.arange(n) / sr
    return sum(np.sin(2 * np.pi * f * t) for f in (880, 1320, 1760)) / 3 * np.exp(-t * 4)

for i, s in enumerate(S):
    if i > 0: add(whoosh(), s["start"] - 0.22, 0.35)
add(pop(), 0.3, 0.6)
add(click(), S[3]["start"] + 1.4, 0.7); add(click(), S[3]["start"] + 1.8, 0.5)
add(chime(), S[3]["start"] + 2.6, 0.18)
for i in range(3): add(bonk(), S[5]["start"] + 0.2 + i * 1.9 + 0.7, 0.5)
add(whoosh(), S[8]["start"] + 3.7 - 0.22, 0.35)
add(click(), S[8]["start"] + 3.7 + 2.0, 0.7); add(chime(), S[8]["start"] + 3.7 + 2.9, 0.22)
out /= max(1.0, np.abs(out).max() / 0.9)
sf.write(sys.argv[2], out.astype(np.float32), sr)
print("ok")
