/* Hear Me Now — a character calls, you pick up and talk.
 * Progress is stored on this device (localStorage). Live conversations, when a
 * server is set in config.js, send only the call's text to that server. */
(() => {
  'use strict';
  const KEY = 'hearmenow.v1';
  const DAY = 864e5;
  const CALL_SECS = 120;
  const INTERVALS = [0, 1, 3, 7, 16, 35]; // days until a phrase comes back, by strength
  const app = document.getElementById('app');
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const TTS = 'speechSynthesis' in window;
  const CHAT_URL = ((window.HMN_CONFIG || {}).chatUrl || '').replace(/\/+$/, '');
  const LIVE_TURNS = 6;
  /* What the conversation server offers (studio voices need their own key there). */
  const cloud = { voice: false, stt: false };
  const cloudReady = !CHAT_URL ? Promise.resolve() : Promise.race([new Promise(r => setTimeout(r, 2500)), fetch(CHAT_URL + '/health').then(r => r.json()).then(h => { cloud.voice = !!h.voice; cloud.stt = !!h.voice && !(S.sttOff > Date.now() - 36e5); }).catch(() => { /* offline: built-in voices */ })]);
  async function post(path, body, ms = 25000) {
    if (!CHAT_URL) return null;
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), ms);
    try {
      const res = await fetch(CHAT_URL + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: ctl.signal });
      return res.ok ? await res.json() : null;
    } catch (e) { return null; } finally { clearTimeout(timer); }
  }
  const shuffle = a => { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };

  /* ---------- state ---------- */
  const fresh = () => ({ name: '', lang: 'es', xp: 0, streak: { n: 0, last: '', best: 0 }, day: { d: '', n: 0 }, goal: 10,
    done: {}, recaps: {}, deck: {}, next: 0, remind: false, who: {}, voice: {}, studio: {}, lessons: {}, memo: {}, words: {}, heard: {}, settings: { help: 'full', pace: 0.8, live: true, rec: true, open: false } });
  let S = fresh();
  try {
    const old = JSON.parse(localStorage.getItem(KEY) || '{}');
    S = Object.assign(fresh(), old); S.settings = Object.assign(fresh().settings, old.settings); S.streak = Object.assign(fresh().streak, old.streak);
  } catch (e) { /* start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked */ } };

  const today = (d = new Date()) => d.toLocaleDateString('en-CA');
  const levelStart = L => 50 * L * (L - 1);
  const levelOf = xp => { let L = 1; while (xp >= levelStart(L + 1)) L++; return L; };
  const lang = (code = S.lang) => LANGS.find(l => l.code === code) || LANGS[0];
  const scene = id => SCENES.find(s => s.id === id);
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  /* Fill placeholders, and apply the few word swaps the language's second character needs. */
  const fill = (t, L) => (L.who.swap || []).reduce((x, [a, b]) => x.split(a).join(b), t)
    .replace(/\{name\}/g, S.name || 'Alex').replace(/\{char\}/g, L.who.name).replace(/\{city\}/g, L.who.city);
  const dueCards = (code = S.lang) => Object.values(S.deck).filter(c => c.lang === code && c.due <= Date.now()).sort((a, b) => a.due - b.due);
  const doneCount = (code, id) => (S.done[code] || {})[id] || 0;
  const dayCount = () => (S.day.d === today() ? S.day.n : 0);

  /* The course: lessons in order. A live lesson needs the conversation server. */
  const ORDER = COURSE.flatMap(u => u.ids).map(id => SCENES.find(x => x.id === id));
  const usable = sc => !sc.live || !!CHAT_URL;
  const unlocked = (code, id) => {
    if (S.settings.open || doneCount(code, id)) return true;
    for (const x of ORDER) { if (x.id === id) return usable(x); if (usable(x) && !doneCount(code, x.id)) return false; }
    return false;
  };
  const doneLessons = code => ORDER.filter(x => doneCount(code, x.id)).length;

  /* One turn = the character's line plus two replies the learner can give. */
  function script(L, sc) {
    if (sc.live) return { turns: (S.lessons[L.code + '-' + sc.id] || []).map(p => ({ line: p, replies: [p] })), closing: null }; // repeat-after-me fallback
    const t = L.s[sc.id], r = L.r && L.r[sc.id], x = (L.enx && L.enx[sc.id]) || {};
    const at = i => ({ t: fill(t[i], L), en: fill(x[i] || sc.en[i], L), rom: r ? fill(r[i], L) : '' });
    if (sc.repeat) return { turns: t.slice(0, -1).map((_, i) => ({ line: at(i), replies: [at(i)] })), closing: at(t.length - 1) };
    return { turns: [0, 3, 6, 9].map(i => ({ line: at(i), replies: [at(i + 1), at(i + 2)] })), closing: at(12) };
  }

  function touchStreak() {
    const t = today();
    if (S.streak.last === t) return;
    S.streak.n = S.streak.last === today(new Date(Date.now() - DAY)) ? S.streak.n + 1 : 1;
    S.streak.last = t; S.streak.best = Math.max(S.streak.best, S.streak.n);
  }
  const liveStreak = () => (S.streak.last === today() || S.streak.last === today(new Date(Date.now() - DAY))) ? S.streak.n : 0;
  function spoke() { if (S.day.d !== today()) S.day = { d: today(), n: 0 }; S.day.n++; touchStreak(); }

  function grade(card, ok) {
    card.box = ok ? Math.min(card.box + 1, 5) : 0;
    card.due = Date.now() + INTERVALS[card.box] * DAY;
    if (ok) { S.xp += 5; spoke(); }
    save();
  }

  let toastTimer;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2800);
  }

  /* ---------- speech ---------- */
  let voices = [];
  const loadVoices = () => { voices = TTS ? speechSynthesis.getVoices() : []; if (voices.length && location.hash.replace('#', '') in { '': 1, '/': 1 } && !inCall) home(); };
  if (TTS) speechSynthesis.addEventListener('voiceschanged', loadVoices);

  /* Browsers do not say whether a voice is male or female, so recognise the common ones by name. */
  const FEM = /female|woman|^google |(^|\W)(m[oó]nica|paulina|marisol|elvira|helena|laura|sabina|dalia|am[eé]lie|audrey|aur[eé]lie|marie|denise|julie|hortense|kyoko|o-ren|haruka|ayumi|nanami|sayaka|alice|federica|paola|elsa|isabella|cosima|anna|petra|hedda|katja|vicki|marlene|lekha|kalpana|swara|heera|joana|catarina|fernanda|francisca|raquel|in[eê]s|luciana|laila|mariam|salma|hoda|zariyah|amira|alva|klara|sofie|hedvig|astrid|samantha)(\W|$)/i;
  const MAL = /(^|[^e])male|(^|\W)(man|jorge|diego|juan|carlos|pablo|[aá]lvaro|enrique|thomas|daniel|jacques|henri|paul|claude|otoya|hattori|ichiro|keita|luca|cosimo|giorgio|markus|yannick|stefan|conrad|martin|hans|rishi|hemant|madhur|joaquim|duarte|cristiano|felipe|maged|tarik|naayf|hamed|shakir|majed|oskar|mattias|bengt|eddy|reed|rocko|grandpa)(\W|$)/i;
  const voiceGender = v => (MAL.test(v.name) ? 'm' : FEM.test(v.name) ? 'f' : '');
  const voicesFor = L => voices.filter(v => v.lang.replace('_', '-') === L.tts).concat(voices.filter(v => v.lang.slice(0, 2) === L.code && v.lang.replace('_', '-') !== L.tts));

  /* The voice for a character: the one the learner chose, else one whose gender matches the face.
   * When no voice of the right gender is known, shift the pitch towards it. */
  function voiceFor(L, ch = L.who) {
    const list = voicesFor(L), chosen = list.find(v => v.voiceURI === S.voice[L.code + ch.g]);
    if (chosen) return { v: chosen, pitch: 1 };
    const same = list.find(v => voiceGender(v) === ch.g);
    if (same) return { v: same, pitch: 1 };
    const unknown = list.find(v => !voiceGender(v));
    if (unknown) return { v: unknown, pitch: ch.g === 'm' ? 0.75 : 1.15 };
    return { v: list[0], pitch: ch.g === 'm' ? 0.55 : 1.5 };
  }
  /* Which of a language's two characters calls: the learner's pick, else whichever this device has a matching voice for. */
  function charFor(L) {
    const pick = S.who[L.code];
    if (pick === 0 || pick === 1) return L.chars[pick];
    const known = voicesFor(L).map(voiceGender).filter(Boolean);
    return L.chars.find(c => known.includes(c.g)) || L.chars[0];
  }
  LANGS.forEach(L => Object.defineProperty(L, 'who', { get: () => charFor(L) }));
  const otherChar = L => L.chars[1 - L.chars.indexOf(L.who)];

  /* Studio voices: one shared player (phones only let a tapped element play sound). */
  const player = new Audio(), clips = new Map();
  let playerDone = null, speakNo = 0, voiceFails = 0;
  document.addEventListener('pointerdown', function unlock() {
    document.removeEventListener('pointerdown', unlock);
    if (!player.src) { player.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA='; player.play().catch(() => { /* still locked */ }); }
  });
  const studioList = L => ((window.VOICES || {})[L.code] || {})[L.who.g] || [];
  const studioVoice = L => { const list = studioList(L), pick = S.studio[L.code + L.who.g]; return (list.find(x => x[0] === pick) || list[0] || [''])[0]; };
  async function cloudSpeak(text, L, opts) {
    const me = ++speakNo;
    await cloudReady; // the first line must not race the server check and fall back to a phone voice
    if (me !== speakNo) return true;
    if (!cloud.voice || voiceFails >= 3 || text.length > 300 || !navigator.onLine) return false;
    const g = L.who.g, v = studioVoice(L), key = v + text; // always the character's own voice, so it matches the face
    let url = clips.get(key);
    if (!url) {
      for (let go = 0; go < 2 && !url; go++) { // one retry before giving up on the studio voice
        const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 8000);
        try {
          const res = await fetch(`${CHAT_URL}/speak?l=${L.code}&g=${g}&v=${v}&m=eleven_multilingual_v2&t=${encodeURIComponent(text)}`, { signal: ctl.signal });
          if (res.ok) { url = URL.createObjectURL(await res.blob()); clips.set(key, url); voiceFails = 0; }
          else if (res.status < 500 || res.status === 503) break;
        } catch (e) { /* try again */ } finally { clearTimeout(timer); }
        if (me !== speakNo) return true;
      }
      if (!url) { voiceFails++; return false; }
      if (me !== speakNo) return true; // something else started talking, or the call ended, while this was loading
    }
    return new Promise(done => {
      if (playerDone) playerDone();
      const fin = ok => { if (playerDone !== stop) return; playerDone = null; player.onended = player.onerror = null; done(ok); };
      const stop = () => { player.pause(); fin(true); };
      playerDone = stop;
      player.onended = () => fin(true); player.onerror = () => fin(false);
      player.src = url; player.playbackRate = Math.max(0.7, Math.min(1, S.settings.pace + 0.1)) * (opts.slow ? 0.75 : 1);
      player.play().catch(() => fin(false));
    });
  }
  async function speak(text, L, opts = {}) {
    if (await cloudSpeak(text, L, opts)) return;
    return phoneSpeak(text, L, opts);
  }
  function phoneSpeak(text, L, opts = {}) {
    return new Promise(done => {
      const rate = S.settings.pace * (opts.slow ? 0.7 : 1);
      const guess = Math.max(1200, text.length * (L.code === 'ja' ? 190 : 85) / rate);
      if (!TTS) return setTimeout(done, Math.min(guess, 1500));
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      const pick = voiceFor(L);
      u.lang = L.tts; u.rate = rate; u.pitch = pick.pitch;
      if (pick.v) u.voice = pick.v;
      let ended = false;
      const fin = () => { if (!ended) { ended = true; done(); } };
      u.onend = fin; u.onerror = fin;
      setTimeout(fin, guess + 2500); // some browsers never fire "end"
      speechSynthesis.speak(u);
    });
  }
  const hush = () => { speakNo++; if (playerDone) playerDone(); if (TTS) speechSynthesis.cancel(); };

  let rec = null;
  function listen(L) {
    return new Promise(done => {
      if (!SR) return done('');
      let out = '';
      rec = new SR(); rec.lang = L.tts; rec.interimResults = false; rec.maxAlternatives = 3;
      rec.onresult = e => { out = Array.from(e.results[0]).map(a => a.transcript).join(' | '); lastConf = e.results[0][0].confidence || 0; };
      rec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') out = '!denied'; };
      rec.onend = () => { rec = null; done(out); };
      try { rec.start(); } catch (e) { rec = null; done(''); }
    });
  }
  const stopListening = () => { if (stopRec) stopRec(); if (rec) try { rec.abort(); } catch (e) { /* already stopped */ } };

  /* Listen and, where the phone allows both at once, record the learner so they can hear themselves back. */
  let lastConf = 0, mic = null, recFails = 0;
  const dropMic = () => { if (mic) { mic.getTracks().forEach(t => t.stop()); mic = null; } };
  /* Record one reply and have the server transcribe it. Used instead of the browser's own recogniser
   * when the server can, because phones cannot reliably record and recognise at the same time.
   * Stops by itself after a pause. Returns null if the server could not help. */
  let stopRec = null;
  async function cloudHear(L) {
    let stream;
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { return e && (e.name === 'NotAllowedError' || e.name === 'SecurityError') ? { text: '!denied', conf: 0, clip: '' } : null; }
    const chunks = [], t0 = Date.now();
    let mr, ac = null, timer = 0, voiced = false, quiet = 0;
    try { mr = new MediaRecorder(stream); } catch (e) { stream.getTracks().forEach(t => t.stop()); return null; }
    mr.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    const ended = new Promise(r => { mr.onstop = r; });
    const stop = () => { if (mr.state !== 'inactive') mr.stop(); };
    stopRec = stop;
    try { // stop about a second after the learner stops talking
      ac = new (window.AudioContext || window.webkitAudioContext)();
      const an = ac.createAnalyser(), buf = new Uint8Array(1024);
      an.fftSize = 1024; ac.createMediaStreamSource(stream).connect(an);
      timer = setInterval(() => {
        an.getByteTimeDomainData(buf);
        let sum = 0; for (let i = 0; i < buf.length; i++) sum += (buf[i] - 128) * (buf[i] - 128);
        const loud = Math.sqrt(sum / buf.length) / 128 > 0.03, el = Date.now() - t0;
        if (loud) { voiced = true; quiet = 0; } else quiet += 100;
        if ((voiced && quiet >= 1300) || (!voiced && el > 7000) || el > 15000) stop();
      }, 100);
    } catch (e) { timer = setInterval(() => { if (Date.now() - t0 > 7000) stop(); }, 250); }
    mr.start();
    await ended;
    clearInterval(timer); stopRec = null;
    stream.getTracks().forEach(t => t.stop()); // let go of the microphone straight away so sound plays normally again
    if (ac) ac.close().catch(() => { /* already closed */ });
    const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
    if (blob.size < 1500) return { text: '', conf: 0, clip: '' };
    const ctl = new AbortController(), kill = setTimeout(() => ctl.abort(), 15000);
    try {
      const res = await fetch(`${CHAT_URL}/hear?l=${L.code}`, { method: 'POST', headers: { 'Content-Type': (blob.type || 'audio/webm').split(';')[0] }, body: blob, signal: ctl.signal });
      if (!res.ok) { if (res.status !== 429) { cloud.stt = false; S.sttOff = Date.now(); save(); } return null; } // don't retry for an hour
      const v = await res.json();
      return { text: String(v.text || '').trim(), conf: 0, clip: S.settings.rec ? URL.createObjectURL(blob) : '' };
    } catch (e) { return null; } finally { clearTimeout(kill); }
  }
  const ANDROID = /Android/i.test(navigator.userAgent);
  async function hear(L) {
    if (cloud.stt && window.MediaRecorder && navigator.mediaDevices && navigator.onLine) {
      const r = await cloudHear(L);
      if (r) return r;
      toast('Switching to your phone’s own listening — say it once more.');
    }
    let mr = null; const chunks = [];
    if (S.settings.rec && !ANDROID && window.MediaRecorder && navigator.mediaDevices) {
      try { mic = mic || await navigator.mediaDevices.getUserMedia({ audio: true }); mr = new MediaRecorder(mic); mr.ondataavailable = e => { if (e.data.size) chunks.push(e.data); }; mr.start(); } catch (e) { mr = null; }
    }
    lastConf = 0;
    const text = await listen(L);
    let clip = '';
    if (mr) {
      await new Promise(r => { mr.onstop = r; try { mr.stop(); } catch (e) { r(); } });
      const ok = text && text !== '!denied';
      if (ok && chunks.length) clip = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType }));
      recFails = ok ? 0 : recFails + 1;
      if (recFails >= 2) { // some phones cannot record and recognise speech together
        S.settings.rec = false; save(); dropMic(); recFails = 0;
        toast('This phone can’t record and listen at the same time, so voice playback is now off. Scores still work — try again.');
      }
    }
    dropMic();
    return { text, conf: lastConf, clip };
  }
  const playClip = url => { hush(); const a = new Audio(url); a.play().catch(() => toast('Could not play the recording.')); };
  /* Traffic light for how closely the phone heard the sentence. */
  const tone = x => (x >= 0.8 ? 'g' : x >= 0.55 ? 'y' : 'r');
  const TONE = { g: 'Clear', y: 'Close', r: 'Hard to hear' };
  const chip = (x, clip) => `<span class="score ${tone(x)}" title="${TONE[tone(x)]}">${TONE[tone(x)]} · ${Math.round(x * 100)}%</span>${clip ? `<span class="clip" data-clip="${clip}" role="button" aria-label="Play back what you said">▶ You</span>` : ''}`;
  const hits = (text, target) => { const got = new Set(words(text)); return target.split(' ').map(wd => `<span class="${got.has(words(wd)[0]) ? 'hit' : 'miss'}">${esc(wd)}</span>`).join(' '); };
  /* "Sorry, I didn't catch that" in each language (Hindi verb agrees with the speaker). */
  const SORRY = {
    es: ['Perdona, no te he entendido. ¿Otra vez?'], fr: ['Pardon, je n’ai pas compris. Encore une fois ?'],
    ja: ['すみません、もう一度お願いします。', 'Sumimasen, mō ichido onegaishimasu.'], it: ['Scusa, non ho capito. Puoi ripetere?'],
    de: ['Entschuldigung, das habe ich nicht verstanden. Noch einmal?'], pt: ['Desculpa, não percebi. Podes repetir?'],
    ar: ['عفواً، لم أفهم. مرة أخرى؟', 'Afwan, lam afham. Marra ukhra?'], sv: ['Förlåt, jag förstod inte. En gång till?'],
    hi: g => (g === 'm' ? ['माफ़ कीजिए, मैं समझा नहीं। फिर से कहिए?', 'Maaf kijiye, main samjha nahin. Phir se kahiye?'] : ['माफ़ कीजिए, मैं समझी नहीं। फिर से कहिए?', 'Maaf kijiye, main samjhi nahin. Phir se kahiye?']),
  };
  const sorry = L => { const x = typeof SORRY[L.code] === 'function' ? SORRY[L.code](L.who.g) : SORRY[L.code]; return { t: x[0], rom: x[1] || '', en: 'Sorry, I didn’t catch that. Once more?' }; };

  const clean = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\p{L}\p{N}\p{M} ]/gu, ' ');
  const words = s => clean(s).split(/\s+/).filter(Boolean);
  const pairs = s => { const c = clean(s).replace(/\s/g, ''); return c.length < 2 ? [c] : Array.from({ length: c.length - 1 }, (_, i) => c.slice(i, i + 2)); };
  /* How much of the expected phrase was heard (0–1). Japanese has no spaces, so compare character pairs. */
  function similarity(heard, expected, code) {
    const units = code === 'ja' ? pairs : words;
    const want = units(expected);
    return Math.max(...heard.split('|').map(alt => {
      const got = new Set(units(alt));
      return want.filter(w => got.has(w)).length / (want.length || 1);
    }));
  }
  const PASS = code => (code === 'ja' ? 0.5 : 0.6);

  /* A soft two-tone ring for incoming calls. Only sounds after the learner has tapped something. */
  let ringCtx = null, ringTimer = null;
  function ring(on) {
    clearInterval(ringTimer); ringTimer = null;
    if (!on) { if (ringCtx) { ringCtx.close().catch(() => {}); ringCtx = null; } return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ringCtx = new AC(); } catch (e) { return; }
    const burst = () => {
      if (!ringCtx || ringCtx.state !== 'running') return;
      [0, 0.28].forEach(off => [660, 880].forEach(f => {
        const o = ringCtx.createOscillator(), g = ringCtx.createGain(), t = ringCtx.currentTime + off;
        o.frequency.value = f; o.type = 'sine';
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.06, t + 0.03); g.gain.linearRampToValueAtTime(0, t + 0.22);
        o.connect(g).connect(ringCtx.destination); o.start(t); o.stop(t + 0.25);
      }));
    };
    burst(); ringTimer = setInterval(burst, 2200);
  }

  /* ---------- drawing ---------- */
  const I = {
    phone: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.6 3.6a1 1 0 0 1-.25 1z"/></svg>',
    hang: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M12 9c-1.6 0-3.15.25-4.6.7v3.1a1 1 0 0 1-.55.9c-.98.5-1.87 1.1-2.66 1.85a1 1 0 0 1-1.4 0L.3 13.1a1 1 0 0 1 0-1.4A16.9 16.9 0 0 1 12 7c4.5 0 8.6 1.8 11.7 4.7a1 1 0 0 1 0 1.4l-2.5 2.45a1 1 0 0 1-1.4 0 11.6 11.6 0 0 0-2.65-1.85 1 1 0 0 1-.55-.9v-3.1A15.5 15.5 0 0 0 12 9z"/></svg>',
    mic: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M12 15a3.5 3.5 0 0 0 3.5-3.5v-6a3.5 3.5 0 1 0-7 0v6A3.5 3.5 0 0 0 12 15zm6-3.5a1 1 0 1 0-2 0 4 4 0 0 1-8 0 1 1 0 1 0-2 0 6 6 0 0 0 5 5.9V20H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-2.6a6 6 0 0 0 5-5.9z"/></svg>',
    play: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></svg>',
    home: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 3 10.5V21h6v-6h6v6h6V10.5z"/></svg>',
    book: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M5 3h12a2 2 0 0 1 2 2v16l-8-3-8 3V5a2 2 0 0 1 2-2z"/></svg>',
    user: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5z"/></svg>',
    logo: '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"><path d="M5 10v4M9 6v12M13 9v6M17 4v16M21 10v4"/></svg>'
  };

  /* Each character is a small drawn portrait: it blinks, and its mouth moves while it speaks. */
  let faceN = 0;
  function face(L, cls = '') {
    const k = L.who.look, id = 'f' + (++faceN);
    const back = k.style === 'long' ? `<path d="M27 46C24 16 76 16 73 46c4 20 3 34 0 46H27c-3-12-4-26 0-46z" fill="${k.hair}"/>`
      : k.style === 'bob' ? `<path d="M28 46C25 17 75 17 72 46c2 10 1 17-2 22H30c-3-5-4-12-2-22z" fill="${k.hair}"/>` : '';
    const top = k.style === 'bob' ? `<path d="M31 45c-2-25 40-25 38 0-1-5-3-8-5-9-8 3-20 3-28 0-3 2-4 5-5 9z" fill="${k.hair}"/>`
      : k.style === 'short' ? `<path d="M31 42c-4-26 42-26 38 0-2-7-6-11-10-12-7 2-14 2-20 0-4 2-6 6-8 12z" fill="${k.hair}"/>`
      : `<path d="M31 46c-3-26 41-26 38 0-3-9-9-14-17-15-8 1-17 5-21 15z" fill="${k.hair}"/>`;
    return `<span class="face ${cls}" role="img" aria-label="${esc(L.who.name)}"><svg viewBox="0 0 100 100">
      <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${k.bg[0]}"/><stop offset="1" stop-color="${k.bg[1]}"/></linearGradient>
      <clipPath id="${id}c"><circle cx="50" cy="50" r="50"/></clipPath></defs>
      <g clip-path="url(#${id}c)"><rect width="100" height="100" fill="url(#${id})"/>${back}
      <ellipse cx="50" cy="106" rx="36" ry="26" fill="${k.top}"/>
      <path d="M43 62h14v14c-4 5-10 5-14 0z" fill="${k.skin}"/><path d="M43 66c4 4 10 4 14 0v-4H43z" fill="#000" opacity=".12"/>
      <ellipse cx="31" cy="48" rx="3" ry="4.5" fill="${k.skin}"/><ellipse cx="69" cy="48" rx="3" ry="4.5" fill="${k.skin}"/>
      <ellipse cx="50" cy="46" rx="19" ry="23" fill="${k.skin}"/>
      ${k.beard ? `<path d="M32 50c1 16 9 21 18 21s17-5 18-21c-3 8-8 11-18 11s-15-3-18-11z" fill="${k.hair}" opacity=".85"/>` : ''}
      ${top}
      <ellipse cx="38" cy="54" rx="4" ry="2.4" fill="#e2566b" opacity=".22"/><ellipse cx="62" cy="54" rx="4" ry="2.4" fill="#e2566b" opacity=".22"/>
      <path d="M38 41q4-2.5 8 0M54 41q4-2.5 8 0" stroke="${k.hair}" stroke-width="1.6" fill="none" stroke-linecap="round"/>
      <g class="eyes"><ellipse cx="42" cy="47" rx="2.1" ry="2.6" fill="#221815"/><ellipse cx="58" cy="47" rx="2.1" ry="2.6" fill="#221815"/></g>
      ${k.glasses ? '<g fill="none" stroke="#2a2a33" stroke-width="1.5"><circle cx="42" cy="47" r="6"/><circle cx="58" cy="47" r="6"/><path d="M48 47h4"/></g>' : ''}
      ${k.bindi ? '<circle cx="50" cy="38" r="1.3" fill="#c21f3a"/>' : ''}
      <path class="smile" d="M43.5 57q6.5 6 13 0" stroke="#7a2e2e" stroke-width="1.9" fill="none" stroke-linecap="round"/>
      <ellipse class="talk" cx="50" cy="59" rx="4.2" ry="3.4" fill="#6e2430"/></g></svg></span>`;
  }

  const tabs = on => `<nav class="tabs" aria-label="Main">
    <a href="#/" class="${on === 'home' ? 'on' : ''}">${I.home}Calls</a>
    <a href="#/phrases" class="${on === 'phrases' ? 'on' : ''}">${I.book}Phrases</a>
    <a href="#/profile" class="${on === 'profile' ? 'on' : ''}">${I.user}Stats</a></nav>`;
  /* Wrap each word so it can be tapped for its meaning (Japanese has no spaces, so use the browser's word finder). */
  const wordsHtml = (t, L) => {
    try { return Array.from(new Intl.Segmenter(L.code, { granularity: 'word' }).segment(t)).map(x => (x.isWordLike ? `<span class="w">${esc(x.segment)}</span>` : esc(x.segment))).join(''); }
    catch (e) { return t.split(' ').map(x => `<span class="w">${esc(x)}</span>`).join(' '); }
  };
  async function wordSheet(host, wd, sentence, L) {
    host.querySelectorAll('.wsheet').forEach(x => x.remove());
    const k = L.code + '|' + wd.toLowerCase(), el = document.createElement('div');
    let info = S.words[k], failed = false;
    el.className = 'wsheet'; host.appendChild(el);
    const draw = () => {
      const saved = info && S.deck[L.code + '|' + info.base];
      el.innerHTML = `<button class="x" data-w="close" aria-label="Close">×</button><div class="wd"${dirOf(L)}>${esc(wd)}</div>
        <div class="mean">${info ? `${esc(info.meaning)}${info.base && info.base.toLowerCase() !== wd.toLowerCase() ? ` <small>· from <b${dirOf(L)}>${esc(info.base)}</b></small>` : ''}` : failed ? 'Could not look that up just now.' : CHAT_URL ? '<span class="think">Looking it up</span>' : 'Word meanings need an internet connection to the conversation server.'}</div>
        ${info && info.note ? `<div class="why">${esc(info.note)}</div>` : ''}
        <div class="two"><button class="btn ghost sm" data-w="say">${I.play}Hear it</button>${info ? `<button class="btn sm" data-w="save" ${saved ? 'disabled' : ''}>${saved ? '✓ Saved' : '＋ Save word'}</button>` : ''}</div>`;
    };
    el.onclick = e => {
      const b = e.target.closest('[data-w]'); if (!b) return;
      if (b.dataset.w === 'close') el.remove();
      else if (b.dataset.w === 'say') speak(wd, L);
      else if (info) { S.deck[L.code + '|' + info.base] = { lang: L.code, t: info.base, en: info.meaning, rom: '', box: 0, due: Date.now() }; save(); draw(); toast('Saved to your phrases.'); }
    };
    draw(); speak(wd, L);
    if (!info && CHAT_URL) {
      const v = await post('/word', { language: L.name, word: wd, sentence }, 15000);
      if (!el.isConnected) return;
      if (v && v.meaning) { info = S.words[k] = { meaning: v.meaning, base: v.base || wd, note: v.note || '' }; save(); } else failed = true;
      draw();
    }
  }
  const romLine = p => (p.rom ? `<span class="rom">${esc(p.rom)}</span>` : '');
  const dirOf = L => (L.rtl ? ' dir="rtl"' : '');

  function fmtWhen(ts) {
    const d = new Date(ts), time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    const day = today(d) === today() ? 'Today' : today(d) === today(new Date(Date.now() + DAY)) ? 'Tomorrow' : d.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
    return `${day} · ${time}`;
  }
  function scheduleNext(ts) { S.next = ts || Date.now() + DAY; save(); }
  const nextScene = (code = S.lang) => ORDER.find(x => usable(x) && !doneCount(code, x.id)) || ORDER.filter(usable).sort((a, b) => doneCount(code, a.id) - doneCount(code, b.id))[0];

  /* ---------- quiz card (used in calls and in review sessions) ---------- */
  function quiz(host, card, label) {
    const L = lang(card.lang);
    return new Promise(done => {
      const draw = (shown, heard, auto) => {
        host.innerHTML = `<div class="quiz">
          <div class="k">${esc(label)}</div>
          <div class="q">“${esc(card.en)}”</div>
          <div class="h">${shown ? (auto ? '✓ Nailed it' : heard ? `You said: “${esc(heard)}”` : '') : `How do you say it in ${esc(L.name)}?`}</div>
          ${shown ? `<div class="a"${dirOf(L)}>${esc(card.t)}${romLine(card)}</div>` : ''}
          <div class="acts">${shown
            ? (auto ? '' : `<button class="btn bad" data-q="miss">Missed it</button><button class="btn ghost" data-q="hear" aria-label="Hear it">${I.play}</button><button class="btn good" data-q="got">Got it</button>`)
            : `${SR ? `<button class="btn" data-q="say">${I.mic}<span>Say it</span></button>` : ''}<button class="btn ghost" data-q="show">Show answer</button>`}
          </div></div>`;
      };
      const finish = ok => { hush(); grade(card, ok); done(ok); };
      host.onclick = async e => {
        const b = e.target.closest('[data-q]'); if (!b) return;
        const a = b.dataset.q;
        if (a === 'show') { draw(true); speak(card.t, L); }
        else if (a === 'hear') speak(card.t, L);
        else if (a === 'miss') finish(false);
        else if (a === 'got') finish(true);
        else if (a === 'say') {
          b.disabled = true; b.lastChild.textContent = 'Listening…';
          const heard = await listen(L);
          if (heard === '!denied') { toast('Microphone is blocked — use “Show answer”.'); return draw(false); }
          if (!heard) { toast("Didn't catch that."); return draw(false); }
          if (similarity(heard, card.t, L.code) >= PASS(L.code)) { draw(true, heard, true); await speak(card.t, L); finish(true); }
          else { draw(true, heard.split('|')[0].trim()); speak(card.t, L); }
        }
      };
      draw(false);
    });
  }

  /* ---------- home ---------- */
  let picking = false, pickScene = null, editTime = false;
  function home() {
    const L = lang(), w = L.who, due = dueCards().length, first = !Object.keys(S.done).length;
    const said = dayCount(), pct = Math.min(100, Math.round(said / S.goal * 100));
    if (!S.next) scheduleNext();
    const local = new Date(S.next - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
    const sc = pickScene ? scene(pickScene) : nextScene();
    app.innerHTML = `<main class="page home">
      <header class="bar"><span class="logo">${I.logo}</span>
        <span class="chips"><span class="pill" title="Day streak">🔥 ${liveStreak()}</span><span class="pill" title="Phrases spoken today">${said}/${S.goal} today</span></span></header>
      <h1 class="hero-t">Talk like a local.<br><em>Two minutes a day.</em></h1>
      <p class="hero-s">A native speaker calls. You pick up, chat, hang up — fluent a little sooner than yesterday.</p>
      <div class="lbl">Pick your language</div>
      <div class="langs" role="listbox" aria-label="Language">${LANGS.map(l => `<button role="option" aria-selected="${l.code === L.code}" class="lang ${l.code === L.code ? 'on' : ''}" data-lang="${l.code}">
        <span class="fl">${l.flag}</span>${esc(l.name)}<span class="cnt">${doneLessons(l.code)}/${ORDER.length}</span></button>`).join('')}</div>
      <div class="caller">${face(L, 'lg')}</div>
      <div class="lbl dot">Your next call</div>
      <h2 class="who-t"><em>${esc(w.name)}</em> would love to hear from you</h2>
      <p class="who-s">From ${esc(w.city)} · speaks ${esc(L.name)} · <button class="inl" data-act="swap">talk to ${esc(otherChar(L).name)} instead</button></p>
      <button class="lesson-now" data-act="pick"><span class="em">${sc.emoji}</span><span><small>Unit ${COURSE.findIndex(u => u.ids.includes(sc.id)) + 1} · lesson ${ORDER.indexOf(sc) + 1} of ${ORDER.length}</small><b>${esc(sc.title)}</b></span><span class="bar"><i style="width:${Math.round(doneLessons(L.code) / ORDER.length * 100)}%"></i></span></button>
      <button class="btn big" data-act="pick">${I.phone}${first ? 'Start my first call' : 'Start a call'}</button>
      <p class="fine">Two minutes · no judgment · no account needed</p>
      <div class="card when"><div><div class="lbl">${esc(w.name)} will ring you</div><b>${fmtWhen(S.next)}</b></div>
        <button class="btn ghost sm" data-act="time">${editTime ? 'Done' : 'Change time'}</button>
        ${editTime ? `<input class="field" id="when" type="datetime-local" value="${local}" aria-label="Next call time">
          <p class="fine" style="margin:8px 0 0;text-align:left">Calls ring while the app is open${S.remind ? ', with a notification if it is in the background' : ''}.</p>` : ''}</div>
      ${due ? `<div class="card due"><span><b>${due} phrase${due > 1 ? 's' : ''} to refresh.</b><br>${esc(w.name)} will bring them up in your next call.</span><a class="btn ghost sm" href="#/review/session">Review now</a></div>` : ''}
      <div class="goalbar" aria-label="Daily goal"><i style="width:${pct}%"></i></div>
    </main>${tabs('home')}
    ${picking ? `<div class="scrim" data-close><div class="sheet" role="dialog" aria-label="Choose a scene">
        <div class="caller sm">${face(L, 'md')}</div>
        <div class="lbl" style="text-align:center">Your call · ${esc(L.name)}</div>
        <h2 class="pick-t">Your ${esc(L.name)} course with <em>${esc(w.name)}</em></h2>
        <div class="course">${COURSE.map((u, ui) => `<div class="lbl unit">Unit ${ui + 1} · ${esc(u.title)}</div>` + u.ids.map(id => { const x = scene(id), ok = unlocked(L.code, id), n = doneCount(L.code, id);
          return `<button class="scene ${id === sc.id ? 'on' : ''} ${ok ? '' : 'locked'}" data-scene="${id}" ${ok ? '' : 'disabled'}><span class="em">${ok ? x.emoji : '🔒'}</span>
          <span><b>${esc(x.title)}</b><small>${ok ? esc(fill(x.desc, L)) : usable(x) ? 'Finish the lesson before this one to unlock it.' : 'Needs the conversation server.'}</small></span>${n ? `<span class="tick">✓ ${n}×</span>` : ''}</button>`; }).join('')).join('')}</div>
        <div class="sheet-foot"><button class="btn big" data-go="#/call/${L.code}-${sc.id}">${I.phone}${sc.emoji} Start the call · 2 min</button>
        <a class="btn ghost wide" href="#/prep/${L.code}-${sc.id}">📖 Lesson first — learn the phrases</a>
        ${S.recaps[L.code + '-' + sc.id] ? `<a class="link" href="#/recap/${L.code}-${sc.id}">See your last recap of this scene</a>` : ''}
        <button class="link" data-close>Back</button></div></div></div>` : ''}`;
    const w2 = document.getElementById('when');
    if (w2) w2.onchange = () => { const t = new Date(w2.value).getTime(); if (t > Date.now()) { scheduleNext(t); toast(`${w.name} will call ${fmtWhen(t)}.`); } else toast('Pick a time in the future.'); };
  }

  /* The phrases a lesson teaches: from its script, or written by the server for a live lesson (then kept). */
  async function lessonPhrases(L, sc) {
    const k = L.code + '-' + sc.id;
    if (!sc.live) { const out = []; script(L, sc).turns.forEach(t => { out.push(t.line); if (!sc.repeat) out.push(...t.replies); }); return out; }
    if (S.lessons[k]) return S.lessons[k];
    const v = await post('/lesson', { language: L.name, title: sc.title, goal: sc.goal });
    if (!v || !Array.isArray(v.phrases) || v.phrases.length < 3) return null;
    S.lessons[k] = v.phrases.map(x => ({ t: x.text, en: x.translation, rom: x.romanization || '' })); save();
    return S.lessons[k];
  }

  /* ---------- listening practice: hear a phrase, pick what it means ---------- */
  async function listenQuiz(L, sc) {
    const id = L.code + '-' + sc.id, here = location.hash, w = L.who;
    app.innerHTML = `<main class="page"><a class="back" href="#/prep/${id}">← Back</a><div class="hero">${face(L, 'md')}<h1>Listening practice</h1><p class="think">Getting ready</p></div></main>`;
    const all = await lessonPhrases(L, sc);
    if (location.hash !== here) return;
    const pool = (all || []).filter((x, i, a) => x.en && a.findIndex(y => y.en === x.en) === i);
    if (pool.length < 3) { app.innerHTML = `<main class="page"><a class="back" href="#/">← Back</a><div class="empty">${face(L, 'md')}<h2>Could not load this lesson</h2><p>Listening practice for this lesson needs an internet connection.</p><a class="btn" href="#/">Home</a></div></main>`; return; }
    const qs = shuffle(pool).slice(0, Math.min(6, pool.length));
    let i = 0, right = 0;
    const ask = () => {
      const q = qs[i], opts = shuffle([q].concat(shuffle(pool.filter(x => x !== q)).slice(0, 2)));
      let picked = -1;
      const draw = () => {
        app.innerHTML = `<main class="page"><a class="back" href="#/prep/${id}">← Back</a>
          <div class="hero">${face(L, 'md')}<h1>What did ${esc(w.name)} say?</h1><p>${sc.emoji} ${esc(sc.title)} · ${i + 1} of ${qs.length}</p></div>
          <div class="two"><button class="btn ghost" data-l="again">${I.play}Again</button><button class="btn ghost" data-l="slow">🐢 Slowly</button></div>
          <div class="quizopts">${opts.map((o, j) => `<button class="scene ${picked < 0 ? '' : o === q ? 'right' : j === picked ? 'wrong' : 'dim'}" data-a="${j}" ${picked < 0 ? '' : 'disabled'}><span><b>${esc(o.en)}</b></span></button>`).join('')}</div>
          ${picked < 0 ? '<p class="fine">Listen as often as you like, then tap the meaning.</p>' : `<div class="card"><div class="lbl">${opts[picked] === q ? 'Yes! You heard' : 'It was'}</div><div class="es"${dirOf(L)}>${esc(q.t)}</div>${romLine(q)}<div class="en">${esc(q.en)}</div></div>
            <button class="btn big" data-l="next">${i + 1 < qs.length ? 'Next' : 'See my score'}</button>`}</main>`;
        app.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
          picked = +b.dataset.a;
          if (opts[picked] === q) { right++; S.xp += 3; touchStreak(); save(); }
          draw();
        });
        app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => {
          const t = b.dataset.l;
          if (t === 'next') { i++; return i < qs.length ? ask() : done(); }
          speak(q.t, L, { slow: t === 'slow' });
        });
      };
      draw(); speak(q.t, L);
    };
    const done = () => {
      hush();
      S.heard[id] = Math.max(S.heard[id] || 0, right); save();
      app.innerHTML = `<main class="page"><div class="hero">${face(L, 'md')}<h1>${right === qs.length ? 'Perfect ear!' : right >= qs.length / 2 ? 'Good listening!' : 'Keep at it!'}</h1><p>You understood ${right} of ${qs.length}. +${right * 3} XP</p></div>
        <a class="btn big" href="#/call/${id}">${I.phone}Now take the call</a>
        <div class="two"><button class="btn ghost" id="relisten">Listen again</button><a class="btn ghost" href="#/prep/${id}">Back to the lesson</a></div></main>`;
      document.getElementById('relisten').onclick = () => listenQuiz(L, sc);
    };
    ask();
  }

  /* ---------- lesson page: hear and try every phrase before the phone rings ---------- */
  async function prep(L, sc) {
    const here = location.hash;
    if (sc.live && !S.lessons[L.code + '-' + sc.id]) {
      app.innerHTML = `<main class="page"><a class="back" href="#/">← Back</a><div class="hero">${face(L, 'md')}<h1>${sc.emoji} ${esc(sc.title)}</h1><p class="think">${esc(L.who.name)} is preparing your lesson</p></div></main>`;
      const got = await lessonPhrases(L, sc);
      if (location.hash !== here) return;
      if (!got) { app.innerHTML = `<main class="page"><a class="back" href="#/">← Back</a><div class="empty">${face(L, 'md')}<h2>Could not load this lesson</h2><p>It needs an internet connection. You can still take the call.</p><button class="btn" id="retry">Try again</button><a class="btn ghost" href="#/call/${L.code}-${sc.id}">Call ${esc(L.who.name)}</a></div></main>`; document.getElementById('retry').onclick = () => prep(L, sc); return; }
    }
    const sp = script(L, sc), w = L.who, id = L.code + '-' + sc.id, rep = sc.repeat || sc.live;
    const said = [];
    const row = (p, me) => { said.push({ p, me }); return `<div class="item"><div class="tx"><div class="es"${dirOf(L)}>${esc(p.t)}</div>${romLine(p)}<div class="en">${esc(p.en)}</div></div>
      <button class="play" data-say="${said.length - 1}" aria-label="Hear it">${I.play}</button><button class="play" data-slow="${said.length - 1}" aria-label="Hear it slowly">🐢</button></div>`; };
    app.innerHTML = `<main class="page"><a class="back" href="#/">← Back</a>
      <div class="hero">${face(L, 'md')}<h1>${sc.emoji} ${esc(sc.title)}</h1><p>Step 1: tap to listen and say each one out loud. Step 2: test your ear. Step 3: take the call with ${esc(w.name)}.</p></div>
      ${sp.turns.map((t, i) => `<div class="sect"><h2>${rep ? `Phrase ${i + 1}` : `${esc(w.name)} asks`}</h2><span>${i + 1} of ${sp.turns.length}</span></div>
        <div class="list">${rep ? row(t.line, false) : row(t.line, false) + `<div class="item sub-h">You can answer</div>` + t.replies.map(r => row(r, true)).join('')}</div>`).join('')}
      <a class="btn ghost wide" href="#/listen/${id}">🎧 Listening practice${S.heard[id] !== undefined ? ` · best ${S.heard[id]}` : ''}</a>
      <a class="btn big" href="#/call/${id}">${I.phone}I'm ready — call me</a>
    </main>`;
    const play = (i, slow) => speak(said[i].p.t, L, { me: said[i].me, slow });
    app.querySelectorAll('[data-say]').forEach(b => b.onclick = () => play(+b.dataset.say));
    app.querySelectorAll('[data-slow]').forEach(b => b.onclick = () => play(+b.dataset.slow, true));
  }

  /* ---------- the call ---------- */
  function incoming(L, sc, scheduled) {
    const w = L.who;
    app.innerHTML = `<div class="call ringing">
      <div class="hd"><small>${scheduled ? 'Right on time' : 'Incoming call'}</small><h1>${esc(w.name)}</h1><p>${esc(w.city)} · ${esc(L.name)}</p></div>
      <div class="ringwrap">${face(L, 'xl')}</div>
      <div class="goal">${sc.emoji} ${esc(sc.title)}<b>${esc(fill(sc.desc, L))}</b>${CHAT_URL && (S.settings.live || sc.live) && !sc.repeat ? '<em>✨ Live conversation — say anything</em>' : ''}</div>
      <div class="answer"><button class="rb" data-go="#/"><i class="no">${I.hang}</i>Decline</button>
        <button class="rb" id="accept"><i class="yes">${I.phone}</i>Answer</button></div></div>`;
    document.getElementById('accept').onclick = () => { ring(false); runCall(L, sc); };
    ring(true);
    if (navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) try { navigator.vibrate([200, 120, 200]); } catch (e) { /* not allowed before a tap */ }
  }

  let run = 0, tick = null;
  function leaveCall() { run++; clearInterval(tick); hush(); stopListening(); dropMic(); ring(false); }

  async function runCall(L, sc) {
    const me = ++run, alive = () => me === run;
    const w = L.who, sp = script(L, sc), id = L.code + '-' + sc.id;
    const t0 = Date.now(), startLevel = levelOf(S.xp);
    const st = { xp: 0, lines: [], voice: 0 };
    app.innerHTML = `<div class="call">
      <div class="live">${face(L, 'sm')}<div><div class="nm">${esc(w.name)}</div><div class="sub">${esc(w.city)} · ${esc(L.name)}</div></div>
        <div class="tm" id="tm">2:00</div><button class="hang" id="hang" aria-label="End call">${I.hang}</button></div>
      <div class="steps" id="steps">${sp.turns.map(() => '<i></i>').join('')}</div>
      <div class="log" id="log"><div class="note">${sc.emoji} ${esc(sc.title)} · tap a word for its meaning</div></div>
      <div class="tray" id="tray"></div></div>`;
    const root = app.firstElementChild, log = document.getElementById('log'), tray = document.getElementById('tray');
    const portrait = root.querySelector('.face');
    document.getElementById('hang').onclick = () => { if (confirm('End this call? Progress in it will be lost.')) { leaveCall(); location.hash = '#/'; } };
    clearInterval(tick);
    tick = setInterval(() => {
      const left = Math.max(0, CALL_SECS - Math.floor((Date.now() - t0) / 1000)), el = document.getElementById('tm');
      if (el) { el.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; el.classList.toggle('over', !left); }
    }, 500);
    new MutationObserver(() => { log.scrollTop = log.scrollHeight; }).observe(tray, { childList: true }); // keep the newest bubble in view as the tray grows
    log.onclick = e => { const c = e.target.closest('[data-clip]'); if (c) return playClip(c.dataset.clip); const wd = e.target.closest('.w'); if (wd) return wordSheet(root, wd.textContent, wd.closest('.bub').dataset.t, L); const b = e.target.closest('.bub'); if (b) b.classList.toggle('show'); };

    const bubble = (cls, p, extra = '') => {
      const d = document.createElement('button');
      d.className = 'bub ' + cls;
      d.dataset.t = p.t;
      d.innerHTML = `<span${dirOf(L)}>${cls === 'them' ? wordsHtml(p.t, L) : esc(p.t)}</span>${extra}${romLine(p)}<small>${esc(p.en)}</small>`;
      if (S.settings.help === 'full' && cls === 'them') d.classList.add('show');
      log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
    };
    const theySay = async (p, slow) => { portrait.classList.add('talking'); await speak(p.t, L, { slow }); portrait.classList.remove('talking'); };

    /* Ask for the learner's reply to one turn. */
    const reply = turn => new Promise(done => {
      const opts = turn.replies.map(r => Object.assign({ seen: false }, r));
      let mode = S.settings.help === 'none' && !SR ? 'meaning' : S.settings.help;
      let tries = 0, helped = mode === 'full', typing = false, heard = '', listening = false, near = null, clip = '';
      const again = opts.length === 1;
      const pick = (o, voice, score) => done({ o, voice, score, clip, clean: !helped && tries <= 1 });
      const draw = () => {
        tray.innerHTML = `<div class="lbl"><span>${again ? `Repeat after ${esc(w.name)}` : 'Your turn'}${SR ? ' — say it out loud' : ''}</span>${mode === 'none' ? '<button class="link" data-t="hint">Need a hint?</button>' : ''}</div>
          ${mode === 'none' ? '' : opts.map((o, i) => { const hid = mode === 'meaning' && !o.seen; return `<div class="optrow"><button class="opt ${hid ? 'blind' : ''}" data-o="${i}"><span class="tx"${dirOf(L)}>${near && near.o === o ? near.html : esc(o.t)}</span>${hid ? '' : romLine(o)}<small>${esc(o.en)}${hid ? ' · tap to reveal' : ''}</small></button>${hid ? '' : `<button class="play" data-h="${i}" aria-label="Hear this reply">${I.play}</button>`}</div>`; }).join('')}
          <div class="heard">${listening ? 'Listening…' : heard ? `<span class="score r">Hard to hear</span> I heard “${esc(heard)}”. ${clip ? '<span class="clip" data-clip-t role="button">▶ You</span> ' : ''}${near ? 'Green words were right — try the rest again.' : 'Try again, or tap a reply.'}` : mode === 'full' && !tries ? 'Tap 🔊 to hear a reply first, then say it.' : ''}</div>
          <div class="ctl"><button class="rnd" data-t="again" aria-label="Hear it again">↻</button><button class="rnd" data-t="slow" aria-label="Hear it slowly">🐢</button>
            ${SR ? `<button class="mic ${listening ? 'on' : ''}" data-t="mic" aria-label="Speak your reply">${I.mic}</button>` : ''}
            <button class="rnd" data-t="type" aria-label="Type your reply">Aa</button><button class="rnd" data-t="show" aria-label="Show or hide translations">文A</button></div>
          ${typing ? `<form class="type"><input id="typed" placeholder="Type your reply in ${esc(L.name)}…" autocomplete="off" autocapitalize="off" lang="${L.code}"${dirOf(L)}><button class="btn sm">Send</button></form>` : ''}`;
        if (typing) document.getElementById('typed').focus();
      };
      const judge = (text, voice) => {
        tries++;
        const best = opts.map(o => ({ o, s: similarity(text, o.t, L.code) })).sort((a, b) => b.s - a.s)[0];
        if (best.s >= PASS(L.code)) return pick(best.o, voice, best.s);
        heard = text.split('|')[0].trim();
        // Show which words of the closest reply were heard, so a beginner knows what to fix.
        near = null;
        if (mode === 'full' && L.code !== 'ja' && best.s > 0) {
          near = { o: best.o, html: hits(text, best.o.t) };
        }
        if (tries >= 2 && mode === 'none') { mode = 'meaning'; helped = true; }
        draw();
      };
      tray.onsubmit = e => { e.preventDefault(); const v = document.getElementById('typed').value.trim(); if (v) judge(v, false); };
      tray.onclick = async e => {
        const ob = e.target.closest('[data-o]'), tb = e.target.closest('[data-t]'), hb = e.target.closest('[data-h]');
        if (e.target.closest('[data-clip-t]')) return playClip(clip);
        if (hb) return speak(opts[+hb.dataset.h].t, L, { me: true });
        if (ob) {
          const o = opts[+ob.dataset.o];
          if (mode === 'meaning' && !o.seen) { o.seen = true; helped = true; return draw(); }
          stopListening(); return pick(o, false);
        }
        if (!tb) return;
        const t = tb.dataset.t;
        if (t === 'hint') { mode = 'meaning'; helped = true; draw(); }
        else if (t === 'type') { typing = !typing; draw(); }
        else if (t === 'show') { const on = !log.classList.contains('all'); log.classList.toggle('all', on); log.querySelectorAll('.bub').forEach(x => x.classList.toggle('show', on)); }
        else if (t === 'again' || t === 'slow') theySay(turn.line, t === 'slow');
        else if (t === 'mic') {
          if (listening) return stopListening();
          hush(); listening = true; heard = ''; draw();
          const h = await hear(L), text = h.text;
          listening = false; clip = h.clip;
          if (!alive()) return;
          if (text === '!denied') { toast('Microphone is blocked — tap a reply or type instead.'); return draw(); }
          if (!text) { heard = '…'; near = null; draw(); return theySay(sorry(L)); }
          judge(text, true);
        }
      };
      draw();
    });

    /* ---------- live conversation: the character's lines come from the server ---------- */
    const liveOn = CHAT_URL && (S.settings.live || sc.live) && !sc.repeat, liveHist = [];
    const level = { full: 'beginner', meaning: 'normal', none: 'challenge' }[S.settings.help];
    const ask = async (history, last) => {
      const body = JSON.stringify({ language: L.name, character: w.name, city: w.city, gender: w.g, scene: `${sc.title}. ${fill(sc.desc, L)}`,
        learner: S.name || '', level, maxTurns: LIVE_TURNS, last, history,
        goal: sc.goal || '', focus: sc.live ? (S.lessons[id] || []).map(p => p.t) : [], memory: S.memo[L.code] || '' });
      for (let go = 0; go < 2; go++) {
        const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 25000);
        try {
          const res = await fetch(CHAT_URL + '/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, signal: ctl.signal });
          if (res.ok) { const v = await res.json(); if (v && v.reply && v.reply.text) return v; }
          else if (res.status < 500 && res.status !== 429) return null;
        } catch (e) { /* offline or timed out: try once more */ } finally { clearTimeout(timer); }
        if (!alive()) return null;
        await wait(800);
      }
      return null;
    };
    const ph = x => ({ t: (x && x.text) || '', en: (x && x.translation) || '', rom: (x && x.romanization) || '' });

    /* The learner says anything they like; suggestions are there if they get stuck. */
    const free = (line, ideas) => new Promise(done => {
      const opts = ideas.map(o => Object.assign({ seen: false }, o));
      let mode = S.settings.help, typing = !SR, listening = false, msg = '', lost = 0;
      const draw = () => {
        tray.innerHTML = `<div class="lbl"><span>Your turn — ${SR ? 'say anything' : 'type anything'}</span>${mode === 'none' && opts.length ? '<button class="link" data-t="hint">Stuck?</button>' : ''}</div>
          ${mode === 'none' ? '' : opts.map((o, i) => { const hid = mode === 'meaning' && !o.seen; return `<div class="optrow"><button class="opt idea ${hid ? 'blind' : ''}" data-o="${i}"><span class="tx"${dirOf(L)}>${esc(o.t)}</span>${hid ? '' : romLine(o)}<small>${esc(o.en)}${hid ? ' · tap to reveal' : ''}</small></button>${hid ? '' : `<button class="play" data-h="${i}" aria-label="Hear this idea">${I.play}</button>`}</div>`; }).join('')}
          <div class="heard">${listening ? 'Listening…' : msg || (mode === 'none' || !opts.length ? '' : 'Ideas, not rules — say whatever you want.')}</div>
          <div class="ctl"><button class="rnd" data-t="again" aria-label="Hear it again">↻</button><button class="rnd" data-t="slow" aria-label="Hear it slowly">🐢</button>
            ${SR ? `<button class="mic ${listening ? 'on' : ''}" data-t="mic" aria-label="Speak your reply">${I.mic}</button>` : ''}
            <button class="rnd" data-t="type" aria-label="Type your reply">Aa</button><button class="rnd" data-t="show" aria-label="Show or hide translations">文A</button></div>
          ${typing ? `<form class="type"><input id="typed" placeholder="Type your reply in ${esc(L.name)}…" autocomplete="off" autocapitalize="off" maxlength="300" lang="${L.code}"${dirOf(L)}><button class="btn sm">Send</button></form>` : ''}`;
        if (typing && SR) document.getElementById('typed').focus();
      };
      tray.onsubmit = e => { e.preventDefault(); const v = document.getElementById('typed').value.trim(); if (v) done({ text: v, voice: false }); };
      tray.onclick = async e => {
        const ob = e.target.closest('[data-o]'), tb = e.target.closest('[data-t]'), hb = e.target.closest('[data-h]'), cb = e.target.closest('[data-clip]');
        if (cb) return playClip(cb.dataset.clip);
        if (hb) return speak(opts[+hb.dataset.h].t, L, { me: true });
        if (ob) {
          const o = opts[+ob.dataset.o];
          if (mode === 'meaning' && !o.seen) { o.seen = true; return draw(); }
          stopListening(); return done({ text: o.t, voice: false, idea: o });
        }
        if (!tb) return;
        const t = tb.dataset.t;
        if (t === 'hint') { mode = 'full'; draw(); }
        else if (t === 'type') { typing = !typing; draw(); }
        else if (t === 'show') { const on = !log.classList.contains('all'); log.classList.toggle('all', on); log.querySelectorAll('.bub').forEach(x => x.classList.toggle('show', on)); }
        else if (t === 'again' || t === 'slow') theySay(line, t === 'slow');
        else if (t === 'mic') {
          if (listening) return stopListening();
          hush(); listening = true; msg = ''; draw();
          const h = await hear(L), text = h.text;
          listening = false;
          if (!alive()) return;
          if (text === '!denied') { typing = true; msg = 'Microphone is blocked — type your reply instead.'; return draw(); }
          // Nothing heard, or the phone was only guessing: the character asks again.
          if (!text || (h.conf > 0 && h.conf < 0.4)) {
            lost++;
            if (lost >= 2) { typing = true; if (mode === 'none') mode = 'full'; }
            msg = `<span class="score r">Hard to hear</span> ${text ? `I heard “${esc(text.split('|')[0].trim())}”, but I'm not sure. ` : ''}${h.clip ? `<span class="clip" data-clip="${h.clip}" role="button">▶ You</span> ` : ''}${lost >= 2 ? 'Try once more, type it, or tap an idea.' : 'Say it again, a little slower and closer to the phone.'}`;
            draw(); return theySay(sorry(L));
          }
          done({ text: text.split('|')[0].trim(), all: text, conf: h.conf, clip: h.clip, voice: true });
        }
      };
      draw();
    });

    /* A red score: hear the sentence said properly, then try it again (twice at most). */
    const drill = target => new Promise(done => {
      let tries = 0, res = null, listening = false;
      const draw = () => {
        tray.innerHTML = `<div class="lbl"><span>Let’s say that one again</span><button class="link" data-t="skip">Skip</button></div>
          <div class="optrow"><div class="opt idea"><span class="tx"${dirOf(L)}>${res && res.html ? res.html : esc(target.t)}</span>${romLine(target)}<small>${esc(target.en)}</small></div><button class="play" data-t="model" aria-label="Hear it">${I.play}</button></div>
          <div class="heard">${listening ? 'Listening…' : res ? res.msg : `Listen to ${esc(w.name)}, then tap the mic and repeat.`}</div>
          <div class="ctl"><button class="rnd" data-t="slow" aria-label="Hear it slowly">🐢</button><button class="mic ${listening ? 'on' : ''}" data-t="mic" aria-label="Say it">${I.mic}</button>
            ${res && res.clip ? `<button class="rnd" data-clip="${res.clip}" aria-label="Play back what you said">▶</button>` : '<span class="rnd ghosted"></span>'}</div>`;
      };
      tray.onsubmit = null;
      tray.onclick = async e => {
        const cb = e.target.closest('[data-clip]'), tb = e.target.closest('[data-t]');
        if (cb) return playClip(cb.dataset.clip);
        if (!tb || listening) return;
        const t = tb.dataset.t;
        if (t === 'skip') { hush(); return done(''); }
        if (t === 'model' || t === 'slow') return theySay(target, t === 'slow');
        hush(); listening = true; draw();
        const h = await hear(L);
        listening = false;
        if (!alive()) return;
        if (h.text === '!denied') return done('');
        tries++;
        const x = h.text ? similarity(h.text, target.t, L.code) : 0, c = tone(x), end = c !== 'r' || tries >= 2;
        res = { clip: h.clip, html: h.text && L.code !== 'ja' ? hits(h.text, target.t) : '',
          msg: `<span class="score ${c}">${TONE[c]} · ${Math.round(x * 100)}%</span> ` + (c === 'g' ? 'That was clear!' : c === 'y' ? 'Close — you’d be understood.' : end ? 'Good effort. It will come back in review.' : 'Not quite — listen again and have another go.') };
        draw();
        if (c === 'r' && !end) return theySay(target, true);
        await wait(1500); done(c);
      };
      draw(); theySay(target);
    });

    /* Returns true when the call was held live, false when the scripted call should run instead. */
    const live = async () => {
      const steps = document.getElementById('steps'), history = liveHist; let lostTurns = 0;
      const thinking = () => { tray.innerHTML = `<div class="lbl"><span class="think">${esc(w.name)} is thinking</span></div>`; };
      steps.innerHTML = '<i></i>'.repeat(LIVE_TURNS);
      thinking();
      let r = await ask(history, false);
      if (!alive()) return true;
      if (!r) return false;
      root.classList.add('is-live');
      log.firstElementChild.textContent = `${sc.emoji} ${sc.title} · live conversation · tap a word for its meaning`;
      for (let n = 1; ; n++) {
        const line = ph(r.reply);
        tray.innerHTML = `<div class="lbl"><span>${esc(w.name)} is talking…</span></div>`;
        bubble('them', line);
        await theySay(line);
        if (!alive()) return true;
        if (r.done || n > LIVE_TURNS) break;
        history.push({ role: 'assistant', text: line.t });
        const a = await free(line, (r.suggestions || []).map(ph).filter(o => o.t));
        if (!alive()) return true;
        history.push({ role: 'user', text: a.text });
        const mine = bubble('me', a.idea || { t: a.text, en: '', rom: '' });
        thinking();
        if (a.idea) await speak(a.text, L, { me: true }); // model the pronunciation when the reply was tapped
        if (!alive()) return true;
        const over = Date.now() - t0 > (CALL_SECS + 20) * 1000;
        r = await ask(history, n === LIVE_TURNS || (over && n >= 3));
        if (!alive()) return true;
        if (!r) {
          if (!st.lines.length) { log.querySelectorAll('.bub, .fix').forEach(x => x.remove()); root.classList.remove('is-live'); return false; }
          toast(`Lost the line to ${w.name} — saving what you practised.`);
          return true;
        }
        // The character could not make sense of it: mark it red and give the turn back.
        if (r.understood === false && !r.done && lostTurns < 3) {
          lostTurns++; n--;
          mine.classList.add('lost');
          mine.insertAdjacentHTML('beforeend', `<span class="score r">Not understood</span>${a.clip ? `<span class="clip" data-clip="${a.clip}" role="button">▶ You</span>` : ''}`);
          continue;
        }
        // What the learner meant, said the native way, plus a short note when something was fixed.
        const you = ph(r.you), fixed = !a.idea && !!r.note && !!you.t;
        // Score: how much of the right sentence the phone heard, blended with how sure it was.
        const sim = a.voice && you.t ? similarity(a.all, you.t, L.code) : null;
        const score = !a.voice ? null : sim === null ? (a.conf || null) : a.conf > 0 ? 0.65 * sim + 0.35 * a.conf : sim;
        const kept = a.idea || (you.t ? you : { t: a.text, en: '', rom: '' });
        const gain = 10 + (a.voice ? 5 : 0) + (!a.idea && !fixed ? 5 : 0);
        st.xp += gain; if (a.voice) st.voice++;
        spoke();
        if (kept.en) st.lines.push({ t: kept.t, en: kept.en, rom: kept.rom, hard: fixed, note: fixed ? r.note : '' });
        if (!a.idea && you.en) mine.querySelector('small').textContent = you.en;
        mine.insertAdjacentHTML('beforeend', `<span class="xp">+${gain}</span>${score === null ? '' : chip(score, a.clip)}`);
        if (fixed) {
          const f = document.createElement('div'); f.className = 'fix';
          f.innerHTML = `<b${dirOf(L)}>${esc(you.t)}</b>${romLine(you)}<span>${esc(r.note)}</span>`;
          mine.after(f); log.scrollTop = log.scrollHeight;
        }
        steps.children[n - 1].classList.add('on');
        if (score !== null && tone(score) === 'r' && you.t && SR) {
          const c = await drill(you);
          if (!alive()) return true;
          if (c === 'g' || c === 'y') st.xp += 5;
          const last = st.lines[st.lines.length - 1]; if (last && c !== 'g') last.hard = true;
        }
      }
      return true;
    };

    await wait(500);
    const wasLive = liveOn ? await live() : false;
    if (!alive()) return;
    if (!wasLive && sc.live && !sp.turns.length) { toast('This lesson needs an internet connection. Try again in a moment.'); leaveCall(); location.hash = '#/'; return; }
    if (liveOn && !wasLive) { toast(`Live conversation isn't reachable — ${w.name} is using the practice script.`); document.getElementById('steps').innerHTML = sp.turns.map(() => '<i></i>').join(''); }
    for (let i = 0; !wasLive && i < sp.turns.length; i++) {
      if (!alive()) return;
      // Reviews happen inside the call: a couple of due phrases, midway through.
      if (i === 2) {
        for (const card of dueCards(L.code).slice(0, 2)) {
          const ov = document.createElement('div'); ov.className = 'overlay'; root.appendChild(ov);
          tray.innerHTML = '';
          await quiz(ov, card, `${w.name} asks: remember this one?`);
          ov.remove();
          if (!alive()) return;
        }
      }
      const turn = sp.turns[i];
      tray.innerHTML = `<div class="lbl"><span>${esc(w.name)} is talking…</span></div>`;
      bubble('them', turn.line);
      await theySay(turn.line);
      if (!alive()) return;
      const r = await reply(turn);
      if (!alive()) return;
      const gain = 10 + (r.voice ? 5 : 0) + (r.clean ? 5 : 0);
      st.xp += gain; if (r.voice) st.voice++;
      spoke();
      st.lines.push({ t: r.o.t, en: r.o.en, rom: r.o.rom, hard: !r.clean && S.settings.help !== 'full' });
      bubble('me', r.o, `<span class="xp">+${gain}</span>${r.voice ? chip(r.score, r.clip) : ''}`);
      document.getElementById('steps').children[i].classList.add('on');
      tray.innerHTML = '';
      if (!r.voice) await speak(r.o.t, L, { me: true }); else await wait(350); // model the pronunciation when the reply was tapped
    }
    if (!alive()) return;
    if (!wasLive && sp.closing) { bubble('them', sp.closing); await theySay(sp.closing); }
    if (!alive()) return;
    await wait(wasLive ? 1200 : 500);

    // Bank the call.
    clearInterval(tick);
    st.xp += 20; S.xp += st.xp;
    (S.done[L.code] = S.done[L.code] || {})[sc.id] = doneCount(L.code, sc.id) + 1;
    st.lines.forEach(l => {
      const k = L.code + '|' + l.t, card = S.deck[k];
      if (!card) S.deck[k] = { lang: L.code, t: l.t, en: l.en, rom: l.rom, box: l.hard ? 0 : 1, due: Date.now() + (l.hard ? 0 : DAY) };
      else if (l.hard) { card.box = 0; card.due = Date.now(); }
    });
    if (wasLive && !st.lines.length) { run++; clearInterval(tick); save(); location.hash = '#/'; return; } // hung up before saying anything
    // After a live call the coach reads the transcript: what went well, one thing to fix, a short drill.
    let notes = null;
    if (wasLive && liveHist.some(m => m.role === 'user')) {
      tray.innerHTML = `<div class="lbl"><span class="think">${esc(w.name)} is writing your feedback</span></div>`;
      const v = await post('/coach', { language: L.name, level, history: liveHist }, 30000);
      if (!alive()) return;
      if (v && Array.isArray(v.wins)) {
        notes = { wins: v.wins.slice(0, 3), focus: v.focus || '', tip: v.tip || '', drill: (v.drill || []).map(ph).filter(x => x.t && x.en) };
        if (v.remember) S.memo[L.code] = String(v.remember).slice(0, 240);
        notes.drill.forEach(x => { const k = L.code + '|' + x.t; if (!S.deck[k]) S.deck[k] = { lang: L.code, t: x.t, en: x.en, rom: x.rom, box: 0, due: Date.now() }; });
      }
    }
    const newLevel = levelOf(S.xp);
    S.recaps[id] = { at: Date.now(), live: wasLive, coach: notes, secs: Math.round((Date.now() - t0) / 1000), xp: st.xp, voice: st.voice, lines: st.lines, levelUp: newLevel > startLevel ? newLevel : 0 };
    touchStreak(); scheduleNext(); run++;
    location.hash = '#/recap/' + id;
  }

  function recap(L, sc) {
    const id = L.code + '-' + sc.id, r = S.recaps[id], w = L.who;
    if (!r) { location.hash = '#/call/' + id; return; }
    const nx = nextScene(L.code);
    app.innerHTML = `<main class="page">
      <div class="hero">${face(L, 'md')}<h1>Nice call!</h1><p>${sc.emoji} ${esc(sc.title)} with ${esc(w.name)}${r.live ? ' · live conversation' : ''}</p></div>
      <div class="stats"><div class="stat"><b>+${r.xp}</b><span>XP earned</span></div>
        <div class="stat"><b>${Math.floor(r.secs / 60)}:${String(r.secs % 60).padStart(2, '0')}</b><span>Talk time</span></div>
        <div class="stat"><b>${r.voice}/${r.lines.length}</b><span>Spoken aloud</span></div></div>
      ${r.levelUp ? `<div class="banner">🎉 You reached level ${r.levelUp}!</div>` : ''}
      ${r.coach ? `<div class="sect"><h2>Coach notes</h2><span>from this call</span></div>
        <div class="card coach">${r.coach.wins.map(x => `<p class="win">${esc(x)}</p>`).join('')}
          ${r.coach.focus ? `<div class="lbl">Work on next</div><h3>${esc(r.coach.focus)}</h3><p>${esc(r.coach.tip)}</p>` : ''}</div>
        ${r.coach.drill.length ? `<div class="sect"><h2>30-second drill</h2><span>listen, then say it</span></div>
          <div class="list">${r.coach.drill.map((d, i) => `<div class="item"><div class="tx"><div class="es"${dirOf(L)}>${esc(d.t)}</div>${romLine(d)}<div class="en">${esc(d.en)}</div><div class="res" id="dr${i}"></div></div>
            <button class="play" data-dsay="${i}" aria-label="Hear it">${I.play}</button>${SR ? `<button class="play" data-dmic="${i}" aria-label="Say it">${I.mic}</button>` : ''}</div>`).join('')}</div>` : ''}` : ''}
      <div class="sect"><h2>What you said</h2><span>Saved to your phrases</span></div>
      <div class="list">${r.lines.map((l, i) => `<div class="item"><div class="tx">${l.hard ? `<div class="tag">${l.note ? 'Polished · comes back first' : 'Needed a hint · comes back first'}</div>` : ''}<div class="es"${dirOf(L)}>${esc(l.t)}</div>${romLine(l)}<div class="en">${esc(l.en)}</div>${l.note ? `<div class="why">${esc(l.note)}</div>` : ''}</div>
        <button class="play" data-say="${i}" aria-label="Hear it">${I.play}</button></div>`).join('')}</div>
      <div class="card when"><div><div class="lbl">${esc(w.name)} calls again</div><b>${fmtWhen(S.next)}</b></div></div>
      <div class="two"><a class="btn ghost" href="#/">Home</a><a class="btn" href="#/call/${L.code}-${nx.id}">${nx.emoji} Next scene</a></div>
    </main>`;
    app.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(r.lines[+b.dataset.say].t, L, { me: true }));
    app.querySelectorAll('[data-dsay]').forEach(b => b.onclick = () => speak(r.coach.drill[+b.dataset.dsay].t, L));
    let busy = false;
    app.querySelectorAll('[data-dmic]').forEach(b => b.onclick = async () => {
      if (busy) return stopListening();
      const i = +b.dataset.dmic, d = r.coach.drill[i], out = document.getElementById('dr' + i);
      busy = true; hush(); b.classList.add('on'); out.textContent = 'Listening…';
      const h = await hear(L);
      busy = false; b.classList.remove('on');
      if (!out.isConnected) return;
      if (h.text === '!denied') { out.textContent = 'Microphone is blocked.'; return; }
      if (!h.text) { out.textContent = 'I didn’t catch that — try again.'; return; }
      const x = similarity(h.text, d.t, L.code);
      out.innerHTML = chip(x, h.clip);
      if (tone(x) !== 'r') { S.xp += 5; spoke(); save(); }
      const c = out.querySelector('[data-clip]'); if (c) c.onclick = () => playClip(c.dataset.clip);
    });
  }

  async function review() {
    const me = ++run, L = lang();
    const cards = dueCards().slice(0, 12);
    const frame = inner => `<main class="page"><a class="back" href="#/">← Back</a>${inner}</main>`;
    if (!cards.length) {
      app.innerHTML = frame(`<div class="empty"><h2>Nothing to review in ${esc(L.name)}</h2><p>Phrases you use in calls come back here when you're about to forget them.</p><a class="btn" href="#/">Take a call</a></div>`);
      return;
    }
    let got = 0;
    for (let i = 0; i < cards.length; i++) {
      app.innerHTML = frame(`<div class="goalbar" style="margin:0 0 18px"><i style="width:${i / cards.length * 100}%"></i></div><div id="q"></div>`);
      if (await quiz(document.getElementById('q'), cards[i], `${L.flag} Phrase ${i + 1} of ${cards.length}`)) got++;
      if (me !== run) return;
    }
    app.innerHTML = frame(`<div class="hero"><h1>${got} of ${cards.length} remembered</h1><p>+${got * 5} XP. Missed ones will turn up in your next call.</p></div><a class="btn big" href="#/">Back home</a>`);
  }

  /* ---------- phrases ---------- */
  let phraseFilter = '';
  function phrases() {
    const L = lang(), due = dueCards().length;
    const all = Object.values(S.deck).filter(c => c.lang === L.code).sort((a, b) => a.box - b.box);
    const q = phraseFilter.toLowerCase();
    const shown = all.filter(p => !q || p.t.toLowerCase().includes(q) || p.en.toLowerCase().includes(q) || (p.rom || '').toLowerCase().includes(q));
    app.innerHTML = `<main class="page">
      <header class="top"><div><h1>${L.flag} Your ${esc(L.name)}</h1><div class="sub">${all.length} phrases saved · ${all.filter(p => p.box >= 4).length} mastered</div></div></header>
      ${due ? `<a class="btn big" href="#/review/session" style="margin-bottom:14px">Review ${due} due phrase${due > 1 ? 's' : ''}</a>` : ''}
      ${all.length ? `<input class="field" id="find" type="search" placeholder="Search your phrases" value="${esc(phraseFilter)}" style="margin:0 0 12px">
        ${shown.length ? `<div class="list">${shown.map((p, i) => `<div class="item"><div class="tx"><div class="es"${dirOf(L)}>${esc(p.t)}</div>${romLine(p)}<div class="en">${esc(p.en)}</div>
          <div class="str" title="Strength">${[1, 2, 3, 4, 5].map(n => `<i class="${p.box >= n ? 'on' : ''}"></i>`).join('')}</div></div>
          <button class="play" data-say="${i}" aria-label="Hear it">${I.play}</button></div>`).join('')}</div>` : '<div class="empty">No phrases match.</div>'}`
        : `<div class="empty">${face(L, 'md')}<h2>No ${esc(L.name)} phrases yet</h2><p>Everything you say to ${esc(L.who.name)} is saved here, with a reminder to practise it before you forget.</p><a class="btn" href="#/">Take a call</a></div>`}
    </main>${tabs('phrases')}`;
    app.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(shown[+b.dataset.say].t, L, { me: true }));
    const f = document.getElementById('find');
    if (f) f.oninput = () => { phraseFilter = f.value; phrases(); const n = document.getElementById('find'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); };
  }

  /* ---------- stats & settings ---------- */
  function profile() {
    const L = lang(), lv = levelOf(S.xp), a = levelStart(lv), b = levelStart(lv + 1), said = dayCount();
    const calls = Object.values(S.done).reduce((n, d) => n + Object.values(d).reduce((x, y) => x + y, 0), 0);
    const seg = (key, opts, val) => `<div class="seg">${opts.map(([v, l, s]) => `<button data-set="${key}" data-v="${v}" class="${String(val) === String(v) ? 'on' : ''}">${l}${s ? `<small>${s}</small>` : ''}</button>`).join('')}</div>`;
    const canNotify = 'Notification' in window;
    const vlist = voicesFor(L), auto = (() => { const k = S.voice[L.code + L.who.g]; delete S.voice[L.code + L.who.g]; const a = voiceFor(L); if (k) S.voice[L.code + L.who.g] = k; return a; })();
    app.innerHTML = `<main class="page">
      <header class="top"><div><h1>Your stats</h1><div class="sub">Saved on this device · ${L.flag} ${esc(L.name)}</div></div></header>
      <div class="card streak"><span class="flame">🔥</span><div><b>${liveStreak()}</b> day streak<div class="sub">Best: ${S.streak.best} days</div></div></div>
      <div class="card"><div class="rowh"><h3>Daily goal</h3><span>${said} / ${S.goal} phrases</span></div>
        <div class="goalbar" style="margin:10px 0 0"><i style="width:${Math.min(100, said / S.goal * 100)}%"></i></div>
        ${seg('goal', [[5, '5'], [10, '10'], [20, '20'], [30, '30']], S.goal)}</div>
      <div class="card"><div class="rowh"><h3>${S.xp} XP</h3><span>Level ${lv} · ${calls} call${calls === 1 ? '' : 's'}</span></div>
        <div class="goalbar" style="margin:10px 0 0"><i style="width:${Math.round((S.xp - a) / (b - a) * 100)}%"></i></div>
        <p style="margin-top:8px">${b - S.xp} XP to level ${lv + 1}</p></div>
      <div class="card"><h3>Languages</h3>
        ${LANGS.map(l => `<div class="lrow"><span>${l.flag} ${esc(l.name)} <small>with ${esc(l.who.name)}</small></span><small>${doneLessons(l.code)}/${ORDER.length} lessons</small></div>`).join('')}</div>
      <div class="card"><div class="rowh"><h3>Unlock every lesson</h3><button class="switch ${S.settings.open ? 'on' : ''}" id="opensw" role="switch" aria-checked="${S.settings.open}" aria-label="Unlock every lesson"><i></i></button></div>
        <p>Lessons open one after another. Turn this on if you already know some ${esc(L.name)} and want to jump around.</p></div>
      <div class="card"><h3>Your name</h3><p>Characters use it during calls.</p><input class="field" id="nm" maxlength="24" placeholder="Alex" value="${esc(S.name)}" autocomplete="given-name"></div>
      <div class="card"><h3>How your friends speak</h3><p>Sets the pace on calls.</p>
        ${seg('pace', [[0.8, 'Relaxed', 'slow'], [1, 'Normal', 'native pace'], [1.15, 'Challenge', 'fast']], S.settings.pace)}</div>
      ${cloud.voice && studioList(L).length ? `<div class="card"><h3>${esc(L.who.name)}'s studio voice</h3><p>A native ${esc(L.name)} speaker's voice. If it doesn't suit ${esc(L.who.name)}, try the other one.</p>
        ${studioList(L).length > 1 ? `<select class="field" id="studio" aria-label="Studio voice">${studioList(L).map(x => `<option value="${x[0]}" ${studioVoice(L) === x[0] ? 'selected' : ''}>${esc(x[1])}</option>`).join('')}</select>` : ''}
        <button class="btn ghost sm" id="stest" style="margin-top:10px">${I.play}Hear ${esc(L.who.name)}</button></div>` : ''}
      <div class="card"><h3>${esc(L.who.name)}'s ${cloud.voice ? 'backup (phone) ' : ''}voice</h3><p>${cloud.voice ? 'Used only when the studio voice cannot be reached. ' : ''}${vlist.length ? `Phones don't tell apps which voices are male or female. ${esc(L.who.name)} gets a ${L.who.g === 'm' ? 'male' : 'female'} voice when one can be recognised; if it sounds wrong, pick another.` : `This device has no ${esc(L.name)} voice installed, so calls are silent. Add one in your phone's text-to-speech settings.`}</p>
        ${vlist.length ? `<select class="field" id="voice" aria-label="Voice"><option value="">Automatic${auto.v ? ` (${esc(auto.v.name)})` : ''}</option>${vlist.map(v => `<option value="${esc(v.voiceURI)}" ${S.voice[L.code + L.who.g] === v.voiceURI ? 'selected' : ''}>${esc(v.name)}${voiceGender(v) ? (voiceGender(v) === 'm' ? ' · male' : ' · female') : ''}</option>`).join('')}</select>
        <button class="btn ghost sm" id="vtest" style="margin-top:10px">${I.play}Hear ${esc(L.who.name)}</button>` : ''}</div>
      <div class="card"><h3>English ↔ ${esc(L.name)} mix</h3><p>How much help you get when it's your turn.</p>
        ${seg('help', [['full', 'Guided', 'see replies'], ['meaning', 'Meaning', 'English only'], ['none', 'Immersion', 'no hints']], S.settings.help)}
        ${!SR ? '<p style="margin-top:10px;font-size:13px">This browser has no speech recognition, so you tap or type replies. Chrome, Edge and Safari can listen to you.</p>' : ''}</div>
      ${CHAT_URL ? `<div class="card"><div class="rowh"><h3>Live conversation</h3><button class="switch ${S.settings.live ? 'on' : ''}" id="live" role="switch" aria-checked="${S.settings.live}" aria-label="Live conversation"><i></i></button></div>
        <p>${esc(L.who.name)} listens to whatever you say, answers it, and gently polishes your sentences. Needs an internet connection; what you say in the call is sent to the conversation server. Off, or offline, calls follow the practice script. First words is always scripted.</p></div>` : ''}
      ${SR ? `<div class="card"><div class="rowh"><h3>Play back my voice</h3><button class="switch ${S.settings.rec ? 'on' : ''}" id="recsw" role="switch" aria-checked="${S.settings.rec}" aria-label="Play back my voice"><i></i></button></div>
        <p>Records each reply so you can tap ▶ You and compare yourself with ${esc(L.who.name)}. The recording is sent to the conversation server only to be turned into text, and the copy on this phone vanishes when the call ends. Each spoken reply also gets a green, yellow or red score for how clearly the phone could hear the sentence — a guide, not a pronunciation exam.</p></div>` : ''}
      <div class="card"><div class="rowh"><h3>Call reminders</h3><button class="switch ${S.remind ? 'on' : ''}" id="remind" role="switch" aria-checked="${S.remind}" aria-label="Call reminders"><i></i></button></div>
        <p>${canNotify ? 'A notification when a friend rings and the app is in the background. The app has to be open or installed and running — it cannot wake a closed phone.' : 'This browser does not support notifications.'}</p></div>
      <a class="card linkcard" href="#/install"><h3>Install app →</h3><p>Add Hear Me Now to your home screen. It works offline.</p></a>
      <div class="card"><h3>Progress</h3><p>${Object.keys(S.deck).length} phrases saved across all languages.</p><button class="danger" id="reset">Reset all progress</button></div>
    </main>${tabs('profile')}`;
    document.getElementById('nm').oninput = e => { S.name = e.target.value.trim(); save(); };
    const vs = document.getElementById('voice');
    if (vs) {
      vs.onchange = () => { if (vs.value) S.voice[L.code + L.who.g] = vs.value; else delete S.voice[L.code + L.who.g]; save(); phoneSpeak(script(L, SCENES[0]).turns[0].line.t, L); };
      document.getElementById('vtest').onclick = () => phoneSpeak(script(L, SCENES[0]).turns[0].line.t, L);
    }
    app.querySelectorAll('[data-set]').forEach(b => b.onclick = () => {
      const k = b.dataset.set, v = b.dataset.v;
      if (k === 'goal') S.goal = +v; else S.settings[k] = k === 'pace' ? +v : v;
      save(); const y = window.scrollY; profile(); window.scrollTo(0, y);
    });
    document.getElementById('opensw').onclick = () => { S.settings.open = !S.settings.open; save(); const y = window.scrollY; profile(); window.scrollTo(0, y); };
    const hello = () => speak(script(L, SCENES[0]).turns[0].line.t, L);
    const st = document.getElementById('studio'), sb = document.getElementById('stest');
    if (st) st.onchange = () => { S.studio[L.code + L.who.g] = st.value; save(); hello(); };
    if (sb) sb.onclick = hello;
    const recSw = document.getElementById('recsw');
    if (recSw) recSw.onclick = () => { S.settings.rec = !S.settings.rec; save(); const y = window.scrollY; profile(); window.scrollTo(0, y); };
    const liveSw = document.getElementById('live');
    if (liveSw) liveSw.onclick = () => { S.settings.live = !S.settings.live; save(); const y = window.scrollY; profile(); window.scrollTo(0, y); };
    document.getElementById('remind').onclick = async () => {
      if (!S.remind && canNotify) {
        const p = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission();
        if (p !== 'granted') return toast('Notifications are blocked in your browser settings.');
        S.remind = true;
      } else S.remind = false;
      save(); const y = window.scrollY; profile(); window.scrollTo(0, y);
    };
    document.getElementById('reset').onclick = () => { if (confirm('Delete all progress, phrases and settings on this device?')) { S = fresh(); save(); toast('Progress reset.'); location.hash = '#/'; } };
  }

  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (location.hash === '#/install') install(); });
  function install() {
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    app.innerHTML = `<main class="page"><a class="back" href="#/profile">← Back</a>
      <header class="top"><div><h1>Install Hear Me Now</h1><div class="sub">Full screen, one tap from your home screen, works offline</div></div></header>
      ${standalone ? '<div class="banner">✓ Already installed — you are using the app.</div>' : ''}
      ${installEvt ? '<button class="btn big" id="doInstall" style="margin-bottom:14px">Install now</button>' : ''}
      <div class="card"><h3>iPhone or iPad</h3><ol class="steps-list"><li>Open this page in Safari.</li><li>Tap the Share button.</li><li>Choose “Add to Home Screen”.</li></ol></div>
      <div class="card"><h3>Android</h3><ol class="steps-list"><li>Open this page in Chrome.</li><li>Tap the ⋮ menu.</li><li>Choose “Install app” or “Add to Home screen”.</li></ol></div>
      <div class="card"><h3>Computer</h3><ol class="steps-list"><li>In Chrome or Edge, click the install icon in the address bar.</li></ol></div>
    </main>`;
    const b = document.getElementById('doInstall');
    if (b) b.onclick = async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; install(); };
  }

  function notFound() {
    app.innerHTML = `<main class="page"><div class="empty"><h1>Wrong number</h1><p>That page doesn't exist.</p><a class="btn" href="#/">Back home</a></div></main>`;
  }

  /* ---------- router ---------- */
  let inCall = false, scheduledRing = false;
  function route() {
    leaveCall();
    const path = (location.hash.replace(/^#/, '') || '/').split('?')[0];
    const parts = id => { const m = id.match(/^([a-z]{2})-(\w+)$/); const L = m && LANGS.find(l => l.code === m[1]), sc = m && scene(m[2]); return L && sc ? [L, sc] : null; };
    let x, p;
    inCall = false;
    window.scrollTo(0, 0);
    if (path === '/') return home();
    if ((x = path.match(/^\/call\/([\w-]+)$/))) { if (!(p = parts(x[1]))) return notFound(); inCall = true; const s = scheduledRing; scheduledRing = false; return incoming(p[0], p[1], s); }
    if ((x = path.match(/^\/prep\/([\w-]+)$/))) return (p = parts(x[1])) ? prep(p[0], p[1]) : notFound();
    if ((x = path.match(/^\/listen\/([\w-]+)$/))) return (p = parts(x[1])) ? listenQuiz(p[0], p[1]) : notFound();
    if ((x = path.match(/^\/recap\/([\w-]+)$/))) return (p = parts(x[1])) ? recap(p[0], p[1]) : notFound();
    if (path === '/review/session') { inCall = true; return review(); }
    if (path === '/phrases' || path === '/lucia') return phrases();
    if (path === '/profile') return profile();
    if (path === '/install') return install();
    notFound();
  }
  window.addEventListener('hashchange', () => { picking = false; editTime = false; route(); });
  cloudReady.then(() => { if (cloud.voice && location.hash === '#/profile') profile(); }); // show the studio voice card once the server has answered

  app.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    if (go) { picking = false; location.hash = go.dataset.go; return; }
    const lg = e.target.closest('[data-lang]');
    if (lg) { S.lang = lg.dataset.lang; pickScene = null; save(); const x = app.querySelector('.langs').scrollLeft; home(); app.querySelector('.langs').scrollLeft = x; return; }
    const sc = e.target.closest('[data-scene]');
    if (sc) { pickScene = sc.dataset.scene; return home(); }
    const act = e.target.closest('[data-act]');
    if (act) {
      const a = act.dataset.act;
      if (a === 'pick') picking = true;
      else if (a === 'swap') { const L = lang(); S.who[L.code] = L.chars.indexOf(otherChar(L)); save(); }
      else editTime = !editTime;
      return home();
    }
    if (e.target.matches('[data-close]')) { picking = false; home(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && picking) { picking = false; home(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });

  /* The scheduled call: when its time comes and the app is open, the character rings. */
  setInterval(() => {
    if (!S.next || Date.now() < S.next || inCall) return;
    const L = lang(), sc = nextScene();
    scheduleNext();
    if (S.remind && document.hidden && 'Notification' in window && Notification.permission === 'granted') {
      try { new Notification(`${L.who.name} is calling`, { body: `${sc.emoji} ${sc.title} · two minutes of ${L.name}`, icon: 'icons/icon-192.png', tag: 'call' }); } catch (e) { /* some browsers need a service worker for this */ }
    }
    scheduledRing = true; location.hash = `#/call/${L.code}-${sc.id}`;
  }, 15000);

  if (TTS) voices = speechSynthesis.getVoices();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  route();
})();
