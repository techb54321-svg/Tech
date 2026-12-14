# Generates the narration, one clip per scene, and writes timings.json.
import json, sys, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
MODEL_DIR = sys.argv[1]
OUT = sys.argv[2]
LINES = [
 "This is what happens inside your body when you drink too much sugar, every single day.",
 "Sugar gets broken down into glucose, which rushes straight into your bloodstream.",
 "To deal with it, your pancreas releases insulin, a hormone that works like a key.",
 "Insulin unlocks your cells, so glucose can get in and be used for energy.",
 "But when you take in more sugar and calories than you burn, day after day, the extra is stored as fat, including around your liver and organs.",
 "That fat makes your cells stop responding to insulin. This is called insulin resistance. The keys stop working.",
 "Your pancreas tries to keep up by making more and more insulin, until eventually, it can't.",
 "Sugar builds up in your blood, damaging your vessels, nerves, eyes and kidneys. That's type 2 diabetes.",
 "The good news? Moving more, cutting sugary drinks, and losing extra weight can help your cells start listening to insulin again.",
]
k = Kokoro(f"{MODEL_DIR}/kokoro-v1.0.onnx", f"{MODEL_DIR}/voices-v1.0.bin")
gap = 0.35
chunks, timings, t = [], [], 0.0
sr = 24000
for i, line in enumerate(LINES):
    a, sr = k.create(line, voice="am_michael", speed=1.08, lang="en-us")
    # trim leading/trailing silence
    nz = np.where(np.abs(a) > 0.01)[0]
    a = a[max(nz[0]-240,0): nz[-1]+2400]
    d = len(a)/sr
    timings.append({"i": i, "text": line, "start": round(t,3), "speech": round(d,3)})
    chunks.append(a); t += d
    pad = 0.6 if i == len(LINES)-1 else gap
    chunks.append(np.zeros(int(pad*sr), dtype=a.dtype)); t += pad
for j, s in enumerate(timings):
    s["end"] = round(timings[j+1]["start"] if j+1 < len(timings) else t, 3)
sf.write(f"{OUT}/narration.wav", np.concatenate(chunks), sr)
json.dump({"total": round(t,3), "scenes": timings}, open(f"{OUT}/timings.json","w"), indent=1)
print(round(t,2)); [print(s["i"], s["start"], s["end"]) for s in timings]
