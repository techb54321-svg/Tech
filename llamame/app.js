/* Llámame — a contacts grid that leads to spoken practice calls.
 * Everything is stored on this device (localStorage); there is no server. */
(() => {
  'use strict';
  const KEY = 'llamame.v1';
  const DAY = 864e5;
  const INTERVALS = [0, 1, 3, 7, 16, 35]; // days until a phrase comes back, by strength
  const app = document.getElementById('app');
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const TTS = 'speechSynthesis' in window;

  /* ---------- state ---------- */
  const fresh = () => ({ name: '', xp: 0, streak: { n: 0, last: '' }, calls: {}, recaps: {}, deck: {}, settings: { hints: 'es', rate: 1 } });
  let S = fresh();
  try { S = Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); S.settings = Object.assign(fresh().settings, S.settings); } catch (e) { /* start fresh */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* storage full or blocked */ } };

  const today = (d = new Date()) => d.toLocaleDateString('en-CA');
  const levelStart = L => 50 * L * (L - 1);
  const levelOf = xp => { let L = 1; while (xp >= levelStart(L + 1)) L++; return L; };
  const contact = id => CONTACTS.find(c => c.id === id);
  const callsOf = id => CALLS.filter(c => c.contact === id);
  const fill = t => t.replace(/\{name\}/g, S.name || 'Alex');
  const esc = s => String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const dueCards = () => Object.values(S.deck).filter(c => c.due <= Date.now()).sort((a, b) => a.due - b.due);

  function touchStreak() {
    const t = today();
    if (S.streak.last === t) return;
    S.streak.n = S.streak.last === today(new Date(Date.now() - DAY)) ? S.streak.n + 1 : 1;
    S.streak.last = t;
  }
  const liveStreak = () => (S.streak.last === today() || S.streak.last === today(new Date(Date.now() - DAY))) ? S.streak.n : 0;

  function grade(card, ok) {
    card.box = ok ? Math.min(card.box + 1, 5) : 0;
    card.due = Date.now() + INTERVALS[card.box] * DAY;
    if (ok) S.xp += 5;
    touchStreak(); save();
  }

  let toastTimer;
  function toast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2600);
  }

  /* ---------- speech ---------- */
  let voices = [];
  const loadVoices = () => { voices = TTS ? speechSynthesis.getVoices().filter(v => /^es/i.test(v.lang)) : []; };
  if (TTS) { loadVoices(); speechSynthesis.addEventListener('voiceschanged', loadVoices); }

  function speak(text, who, slow) {
    return new Promise(done => {
      const rate = S.settings.rate * (slow ? 0.7 : 1);
      const guess = Math.max(1200, text.length * 85 / rate);
      if (!TTS) return setTimeout(done, Math.min(guess, 1500));
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'es-ES'; u.rate = rate; u.pitch = who ? who.pitch : 1;
      if (voices.length) u.voice = voices[(who ? who.voice : 0) % voices.length];
      let ended = false;
      const fin = () => { if (!ended) { ended = true; done(); } };
      u.onend = fin; u.onerror = fin;
      setTimeout(fin, guess + 2500); // some browsers never fire "end"
      speechSynthesis.speak(u);
    });
  }
  const hush = () => { if (TTS) speechSynthesis.cancel(); };

  let rec = null;
  function listen() {
    return new Promise(done => {
      if (!SR) return done('');
      let out = '';
      rec = new SR(); rec.lang = 'es-ES'; rec.interimResults = false; rec.maxAlternatives = 3;
      rec.onresult = e => { out = Array.from(e.results[0]).map(a => a.transcript).join(' | '); };
      rec.onerror = e => { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') out = '!denied'; };
      rec.onend = () => { rec = null; done(out); };
      try { rec.start(); } catch (e) { rec = null; done(''); }
    });
  }
  const stopListening = () => { if (rec) try { rec.abort(); } catch (e) { /* already stopped */ } };

  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9ñ ]/g, ' ').split(/\s+/).filter(Boolean);
  /* How much of the expected phrase was heard (0–1). */
  function similarity(heard, expected) {
    const want = norm(expected);
    return Math.max(...heard.split('|').map(alt => {
      const got = new Set(norm(alt));
      return want.filter(w => got.has(w)).length / (want.length || 1);
    }));
  }

  /* ---------- icons ---------- */
  const I = {
    phone: '<svg viewBox="0 0 24 24" fill="#fff" width="24" height="24"><path d="M6.6 10.8a15 15 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.6 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.6 3.6a1 1 0 0 1-.25 1z"/></svg>',
    hang: '<svg viewBox="0 0 24 24" fill="#fff"><path d="M12 9c-1.6 0-3.15.25-4.6.7v3.1a1 1 0 0 1-.55.9c-.98.5-1.87 1.1-2.66 1.85a1 1 0 0 1-1.4 0L.3 13.1a1 1 0 0 1 0-1.4A16.9 16.9 0 0 1 12 7c4.5 0 8.6 1.8 11.7 4.7a1 1 0 0 1 0 1.4l-2.5 2.45a1 1 0 0 1-1.4 0 11.6 11.6 0 0 0-2.65-1.85 1 1 0 0 1-.55-.9v-3.1A15.5 15.5 0 0 0 12 9z"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 15a3.5 3.5 0 0 0 3.5-3.5v-6a3.5 3.5 0 1 0-7 0v6A3.5 3.5 0 0 0 12 15zm6-3.5a1 1 0 1 0-2 0 4 4 0 0 1-8 0 1 1 0 1 0-2 0 6 6 0 0 0 5 5.9V20H9a1 1 0 1 0 0 2h6a1 1 0 1 0 0-2h-2v-2.6a6 6 0 0 0 5-5.9z"/></svg>',
    play: '<svg class="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/></svg>',
    book: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 3h12a2 2 0 0 1 2 2v16l-8-3-8 3V5a2 2 0 0 1 2-2z"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5z"/></svg>'
  };
  const avatar = (c, size = '') => `<span class="av ${size}" style="--a:${c.colors[0]};--b:${c.colors[1]}">${esc(c.name.replace(/^(Abuela|Dra\.) /, '')[0])}<b>${c.emoji}</b></span>`;
  const tabs = on => `<nav class="tabs" aria-label="Main">
    <a href="#/" class="${on === 'home' ? 'on' : ''}">${I.grid}Calls</a>
    <a href="#/lucia" class="${on === 'lucia' ? 'on' : ''}">${I.book}Phrases</a>
    <a href="#/profile" class="${on === 'profile' ? 'on' : ''}">${I.user}You</a></nav>`;

  /* ---------- quiz card (used in calls and in review sessions) ---------- */
  function quiz(host, card, label) {
    return new Promise(done => {
      const draw = (shown, heard, auto) => {
        host.innerHTML = `<div class="quiz">
          <div class="k">${esc(label)}</div>
          <div class="q">“${esc(card.en)}”</div>
          <div class="h">${shown ? (auto ? '✓ Nailed it' : heard ? `You said: “${esc(heard)}”` : '') : 'How do you say it in Spanish?'}</div>
          ${shown ? `<div class="a">${esc(card.es)}</div>` : ''}
          <div class="acts">${shown
            ? (auto ? '' : `<button class="btn bad" data-q="miss">Missed it</button><button class="btn ghost" data-q="hear" aria-label="Hear it">${I.play}</button><button class="btn good" data-q="got">Got it</button>`)
            : `${SR ? `<button class="btn" data-q="say">${I.mic.replace('<svg', '<svg class="ic"')}Say it</button>` : ''}<button class="btn ghost" data-q="show">Show answer</button>`}
          </div></div>`;
      };
      const finish = ok => { hush(); grade(card, ok); done(ok); };
      host.onclick = async e => {
        const b = e.target.closest('[data-q]'); if (!b) return;
        const a = b.dataset.q;
        if (a === 'show') { draw(true); speak(card.es); }
        else if (a === 'hear') speak(card.es);
        else if (a === 'miss') finish(false);
        else if (a === 'got') finish(true);
        else if (a === 'say') {
          b.disabled = true; b.lastChild.textContent = 'Listening…';
          const heard = await listen();
          if (heard === '!denied') { toast('Microphone is blocked — use “Show answer”.'); return draw(false); }
          if (!heard) { toast("Didn't catch that."); return draw(false); }
          if (similarity(heard, card.es) >= 0.6) { draw(true, heard, true); await speak(card.es); finish(true); }
          else { draw(true, heard.split('|')[0].trim()); speak(card.es); }
        }
      };
      draw(false);
    });
  }

  /* ---------- views ---------- */
  function nextCall() {
    const L = levelOf(S.xp);
    const open = CALLS.filter(c => contact(c.contact).level <= L);
    return open.find(c => !S.calls[c.id]) || open.slice().sort((a, b) => (S.calls[a.id].last || 0) - (S.calls[b.id].last || 0))[0];
  }

  let sheetFor = null;
  function home() {
    const L = levelOf(S.xp), a = levelStart(L), b = levelStart(L + 1);
    const nx = nextCall(), nc = contact(nx.contact), due = dueCards().length;
    const hr = new Date().getHours();
    const hello = hr < 12 ? 'Buenos días' : hr < 20 ? 'Buenas tardes' : 'Buenas noches';
    const streak = liveStreak();
    const sc = sheetFor && contact(sheetFor);
    app.innerHTML = `<main class="page">
      <header class="top"><div><h1>${hello}${S.name ? ', ' + esc(S.name) : ''}</h1><div class="sub">Who do you want to talk to?</div></div>
        <span class="pill" title="Day streak">🔥 ${streak}</span></header>
      <section class="level"><div class="row"><span>Level ${L}</span><span>${S.xp - a} / ${b - a} XP</span></div>
        <div class="bar"><i style="width:${Math.round((S.xp - a) / (b - a) * 100)}%"></i></div></section>
      <button class="nudge" style="--a:${nc.colors[0]};--b:${nc.colors[1]}" data-go="#/call/${nx.id}" aria-label="Answer ${esc(nc.name)}: ${esc(nx.goal)}">
        ${avatar(nc)}<span><small>${S.calls[nx.id] ? 'Call again' : 'Incoming call'}</small><strong>${esc(nc.name)}</strong><em>${esc(nx.goal)}</em></span>
        <span class="go">${I.phone}</span></button>
      <div class="sect"><h2>Contacts</h2><span>${Object.keys(S.calls).length} of ${CALLS.length} calls done</span></div>
      <div class="grid">${CONTACTS.map(c => {
        const locked = c.level > L;
        return `<button class="contact ${locked ? 'locked' : ''}" data-contact="${c.id}">${avatar(c)}
          <span><span class="nm">${esc(c.name)}</span><br><span class="rl">${esc(c.role)}</span></span>
          ${locked ? `<span class="lock">🔒 Unlocks at level ${c.level}</span>` : `<span class="dots">${callsOf(c.id).map(k => `<i class="${S.calls[k.id] ? 'on' : ''}"></i>`).join('')}</span>`}</button>`;
      }).join('')}</div>
      ${due ? `<div class="due"><span><b>${due} phrase${due > 1 ? 's' : ''} to refresh.</b><br>They'll come up during your next call.</span><a class="btn sm ghost" href="#/review/session">Review now</a></div>` : ''}
    </main>${tabs('home')}
    ${sc ? `<div class="scrim" data-close><div class="sheet" role="dialog" aria-label="${esc(sc.name)}">
        <div class="who">${avatar(sc)}<div><h2>${esc(sc.name)}</h2><div class="rl" style="color:var(--muted)">${esc(sc.role)}</div></div></div>
        <p>${esc(sc.blurb)}</p>
        ${callsOf(sc.id).map(k => `<button class="callrow" data-go="#/call/${k.id}"><span><span class="t">${esc(k.title)}</span><br><span class="g">${esc(k.goal)}</span>
          ${S.calls[k.id] ? `<br><span class="done">✓ Done ${S.calls[k.id].n}×</span>` : ''}</span><span class="ph">${I.phone}</span></button>`).join('')}
        ${callsOf(sc.id).some(k => S.recaps[k.id]) ? `<a class="btn ghost wide sm" href="#/recap/${callsOf(sc.id).filter(k => S.recaps[k.id]).pop().id}">See last recap</a>` : ''}
      </div></div>` : ''}`;
  }

  function incoming(call) {
    const c = contact(call.contact);
    if (c.level > levelOf(S.xp)) { toast(`${c.name} unlocks at level ${c.level}.`); location.hash = '#/'; return; }
    app.innerHTML = `<div class="call" style="--a:${c.colors[0]};--b:${c.colors[1]}">
      <div class="hd"><small>Incoming call</small><h1>${esc(c.name)}</h1><p>${esc(c.role)}</p></div>
      <div class="ringwrap">${avatar(c, 'xl')}</div>
      <div class="goal">Your goal<b>${esc(call.goal)}</b></div>
      <div class="answer"><button class="rb" data-go="#/"><i class="no">${I.hang}</i>Decline</button>
        <button class="rb" id="accept"><i class="yes">${I.phone}</i>Answer</button></div></div>`;
    document.getElementById('accept').onclick = () => runCall(call, c);
    if (navigator.vibrate) try { navigator.vibrate([200, 120, 200]); } catch (e) { /* not allowed before a tap */ }
  }

  /* ---------- the call itself ---------- */
  let run = 0, tick = null;
  function leaveCall() { run++; clearInterval(tick); hush(); stopListening(); }

  async function runCall(call, c) {
    const me = ++run;
    const alive = () => me === run;
    const t0 = Date.now(), startLevel = levelOf(S.xp);
    const st = { xp: 0, lines: [], voice: 0 };
    app.innerHTML = `<div class="call" style="--a:${c.colors[0]};--b:${c.colors[1]}">
      <div class="live">${avatar(c, 'sm')}<div><div class="nm">${esc(c.name)}</div><div class="tm" id="tm">0:00</div></div>
        <div class="wave" id="wave"><i></i><i></i><i></i><i></i></div>
        <button class="hang" id="hang" aria-label="End call">${I.hang}</button></div>
      <div class="steps" id="steps">${call.turns.map(() => '<i></i>').join('')}</div>
      <div class="log" id="log"><div class="note">Tap any bubble to see the translation</div></div>
      <div class="tray" id="tray"></div></div>`;
    const log = document.getElementById('log'), tray = document.getElementById('tray'), wave = document.getElementById('wave');
    const root = app.firstElementChild;
    document.getElementById('hang').onclick = () => { if (confirm('End this call? Progress in it will be lost.')) { leaveCall(); location.hash = '#/'; } };
    clearInterval(tick);
    tick = setInterval(() => { const s = Math.floor((Date.now() - t0) / 1000), el = document.getElementById('tm'); if (el) el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 1000);
    log.onclick = e => { const b = e.target.closest('.bub'); if (b) b.classList.toggle('show'); };

    const bubble = (cls, es, en, extra = '') => {
      const d = document.createElement('button');
      d.className = 'bub ' + cls; d.innerHTML = `${esc(es)}${extra}<small>${esc(en)}</small>`;
      log.appendChild(d); log.scrollTop = log.scrollHeight; return d;
    };
    const theySay = async (es, en, slow) => {
      wave.classList.add('on');
      await speak(es, c, slow);
      wave.classList.remove('on');
    };

    /* Ask for the learner's reply to one turn. */
    const reply = turn => new Promise(done => {
      const opts = turn[2].map(([es, en]) => ({ es: fill(es), en: fill(en), seen: false }));
      let mode = S.settings.hints === 'off' && !SR ? 'en' : S.settings.hints;
      let tries = 0, helped = mode === 'es', typing = false, heard = '', listening = false;
      const pick = (o, voice) => done({ o, voice, clean: !helped && tries <= 1 });
      const draw = () => {
        tray.innerHTML = `<div class="lbl"><span>Your turn${SR ? ' — say it out loud' : ''}</span>${mode === 'off' ? '<button data-t="hint" style="color:#fff;text-decoration:underline">Need a hint?</button>' : ''}</div>
          ${mode === 'off' ? '' : opts.map((o, i) => `<button class="opt ${mode === 'en' && !o.seen ? 'blind' : ''}" data-o="${i}"><span>${esc(o.es)}</span><small>${esc(o.en)}${mode === 'en' && !o.seen ? ' · tap to reveal' : ''}</small></button>`).join('')}
          <div class="heard">${listening ? 'Listening…' : heard ? `I heard “${esc(heard)}” — try again or tap a reply.` : ''}</div>
          <div class="ctl"><button class="rnd" data-t="again" aria-label="Hear it again">↻</button>
            ${SR ? `<button class="mic ${listening ? 'on' : ''}" data-t="mic" aria-label="Speak your reply">${I.mic}</button>` : ''}
            <button class="rnd" data-t="slow" aria-label="Hear it slowly">🐢</button>
            <button class="rnd" data-t="type" aria-label="Type your reply">Aa</button></div>
          ${typing ? '<form class="type"><input id="typed" placeholder="Escribe tu respuesta…" autocomplete="off" autocapitalize="off" lang="es"><button class="btn sm">Send</button></form>' : ''}`;
        if (typing) document.getElementById('typed').focus();
      };
      const judge = (text, voice) => {
        tries++;
        const best = opts.map(o => ({ o, s: similarity(text, o.es) })).sort((a, b) => b.s - a.s)[0];
        if (best.s >= 0.6) return pick(best.o, voice);
        heard = text.split('|')[0].trim();
        if (tries >= 2 && mode === 'off') { mode = 'en'; helped = true; }
        draw();
      };
      tray.onsubmit = e => { e.preventDefault(); const v = document.getElementById('typed').value.trim(); if (v) judge(v, false); };
      tray.onclick = async e => {
        const ob = e.target.closest('[data-o]'), tb = e.target.closest('[data-t]');
        if (ob) {
          const o = opts[+ob.dataset.o];
          if (mode === 'en' && !o.seen) { o.seen = true; helped = true; return draw(); }
          stopListening(); return pick(o, false);
        }
        if (!tb) return;
        const t = tb.dataset.t;
        if (t === 'hint') { mode = 'en'; helped = true; draw(); }
        else if (t === 'type') { typing = !typing; draw(); }
        else if (t === 'again' || t === 'slow') theySay(turn[0], turn[1], t === 'slow');
        else if (t === 'mic') {
          if (listening) return stopListening();
          hush(); listening = true; heard = ''; draw();
          const text = await listen();
          listening = false;
          if (!alive()) return;
          if (text === '!denied') { toast('Microphone is blocked — tap a reply or type instead.'); return draw(); }
          if (!text) return draw();
          judge(text, true);
        }
      };
      draw();
    });

    await wait(500);
    for (let i = 0; i < call.turns.length; i++) {
      if (!alive()) return;
      // Reviews happen inside the call: a couple of due phrases, midway through.
      if (i === 2) {
        for (const card of dueCards().slice(0, 2)) {
          const ov = document.createElement('div'); ov.className = 'overlay'; root.appendChild(ov);
          tray.innerHTML = '';
          await quiz(ov, card, `${c.name} checks: remember this?`);
          ov.remove();
          if (!alive()) return;
        }
      }
      const turn = call.turns[i];
      tray.innerHTML = '<div class="lbl"><span>Listen…</span></div>';
      bubble('them', turn[0], turn[1]);
      await theySay(turn[0], turn[1]);
      if (!alive()) return;
      const r = await reply(turn);
      if (!alive()) return;
      const gain = 10 + (r.voice ? 5 : 0) + (r.clean ? 5 : 0);
      st.xp += gain; if (r.voice) st.voice++;
      st.lines.push({ es: r.o.es, en: r.o.en, hard: !r.clean && S.settings.hints !== 'es' });
      bubble('me', r.o.es, r.o.en, `<span class="xp">+${gain}</span>`);
      document.getElementById('steps').children[i].classList.add('on');
      tray.innerHTML = '';
      if (!r.voice) await speak(r.o.es); else await wait(350); // model the pronunciation when the reply was tapped
    }
    if (!alive()) return;
    bubble('them', call.closing[0], call.closing[1]);
    await theySay(call.closing[0], call.closing[1]);
    if (!alive()) return;
    await wait(500);

    // Bank the call.
    clearInterval(tick);
    st.xp += 20;
    S.xp += st.xp;
    const prev = S.calls[call.id] || { n: 0 };
    S.calls[call.id] = { n: prev.n + 1, last: Date.now() };
    st.lines.forEach(l => {
      const card = S.deck[l.es];
      if (!card) S.deck[l.es] = { es: l.es, en: l.en, box: l.hard ? 0 : 1, due: Date.now() + (l.hard ? 0 : DAY), from: call.contact };
      else if (l.hard) { card.box = 0; card.due = Date.now(); }
    });
    const newLevel = levelOf(S.xp);
    S.recaps[call.id] = { at: Date.now(), secs: Math.round((Date.now() - t0) / 1000), xp: st.xp, voice: st.voice, lines: st.lines,
      levelUp: newLevel > startLevel ? newLevel : 0 };
    touchStreak(); save(); run++;
    location.hash = '#/recap/' + call.id;
  }

  function recap(call) {
    const r = S.recaps[call.id], c = contact(call.contact);
    if (!r) { location.hash = '#/call/' + call.id; return; }
    const unlocked = r.levelUp ? CONTACTS.filter(k => k.level === r.levelUp).map(k => k.name) : [];
    const nx = nextCall();
    app.innerHTML = `<main class="page">
      <div class="hero">${avatar(c)}<h1>¡Bien hecho!</h1><p>${esc(call.title)} with ${esc(c.name)}</p></div>
      <div class="stats"><div class="stat"><b>+${r.xp}</b><span>XP earned</span></div>
        <div class="stat"><b>${Math.floor(r.secs / 60)}:${String(r.secs % 60).padStart(2, '0')}</b><span>Talk time</span></div>
        <div class="stat"><b>${r.voice}/${r.lines.length}</b><span>Spoken aloud</span></div></div>
      ${r.levelUp ? `<div class="banner">🎉 Level ${r.levelUp}!${unlocked.length ? ' ' + esc(unlocked.join(' and ')) + (unlocked.length > 1 ? ' are' : ' is') + ' now in your contacts.' : ''}</div>` : ''}
      <div class="sect"><h2>What you said</h2><span>Saved to your phrases</span></div>
      <div class="list">${r.lines.map((l, i) => `<div class="item"><div class="tx">${l.hard ? '<div class="tag">Needed a hint · comes back first</div>' : ''}<div class="es">${esc(l.es)}</div><div class="en">${esc(l.en)}</div></div>
        <button class="play" data-say="${i}" aria-label="Hear it">${I.play}</button></div>`).join('')}</div>
      <div class="two"><a class="btn ghost" href="#/">Contacts</a><a class="btn" href="#/call/${nx.id}">Next call</a></div>
    </main>`;
    app.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(r.lines[+b.dataset.say].es));
  }

  async function review() {
    const me = ++run;
    const cards = dueCards().slice(0, 12);
    const frame = inner => `<main class="page"><a class="back" href="#/">← Back</a>${inner}</main>`;
    if (!cards.length) {
      app.innerHTML = frame(`<div class="empty"><h2>Nothing to review</h2><p>Phrases you use in calls come back here when you're about to forget them.</p><a class="btn" href="#/">Take a call</a></div>`);
      return;
    }
    let got = 0;
    for (let i = 0; i < cards.length; i++) {
      app.innerHTML = frame(`<div class="bar" style="margin-bottom:18px"><i style="width:${i / cards.length * 100}%"></i></div><div id="q"></div>`);
      if (await quiz(document.getElementById('q'), cards[i], `Phrase ${i + 1} of ${cards.length}`)) got++;
      if (me !== run) return;
    }
    app.innerHTML = frame(`<div class="hero"><h1>${got} of ${cards.length} remembered</h1><p>+${got * 5} XP. Missed ones will turn up in your next call.</p></div><a class="btn wide" href="#/">Back to contacts</a>`);
  }

  let phraseFilter = '';
  function lucia() {
    const c = contact('lucia'), tip = TIPS[Math.floor(Date.now() / DAY) % TIPS.length];
    const due = dueCards().length;
    const all = Object.values(S.deck).sort((a, b) => a.box - b.box);
    const q = phraseFilter.toLowerCase();
    const shown = all.filter(p => !q || p.es.toLowerCase().includes(q) || p.en.toLowerCase().includes(q));
    app.innerHTML = `<main class="page">
      <header class="top"><div><h1>Your phrases</h1><div class="sub">${all.length} saved · ${all.filter(p => p.box >= 4).length} mastered</div></div></header>
      <div class="card tip">${avatar(c, 'sm')}<div><div class="k">Lucía's tip · ${esc(tip[1])}</div><p style="color:var(--ink)">${esc(tip[0])}</p></div></div>
      ${due ? `<a class="btn wide" href="#/review/session" style="margin-bottom:14px">Review ${due} due phrase${due > 1 ? 's' : ''}</a>` : ''}
      ${all.length ? `<input class="field" id="find" type="search" placeholder="Search Spanish or English" value="${esc(phraseFilter)}" style="margin:0 0 12px;background:var(--card)">
        ${shown.length ? `<div class="list">${shown.map(p => `<div class="item"><div class="tx"><div class="es">${esc(p.es)}</div><div class="en">${esc(p.en)}</div>
          <div class="str" title="Strength">${[1, 2, 3, 4, 5].map(n => `<i class="${p.box >= n ? 'on' : ''}"></i>`).join('')}</div></div>
          <button class="play" data-say="${esc(p.es)}" aria-label="Hear it">${I.play}</button></div>`).join('')}</div>` : '<div class="empty">No phrases match.</div>'}`
        : `<div class="empty"><h2>No phrases yet</h2><p>Everything you say in a call is saved here, with a reminder to practise it before you forget.</p><a class="btn" href="#/call/lucia-1">Call Lucía</a></div>`}
    </main>${tabs('lucia')}`;
    app.querySelectorAll('[data-say]').forEach(b => b.onclick = () => speak(b.dataset.say));
    const f = document.getElementById('find');
    if (f) f.oninput = () => { phraseFilter = f.value; lucia(); const n = document.getElementById('find'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); };
  }

  function profile() {
    const L = levelOf(S.xp), deck = Object.values(S.deck);
    const seg = (key, opts) => `<div class="seg">${opts.map(([v, l]) => `<button data-set="${key}" data-v="${v}" class="${String(S.settings[key]) === String(v) ? 'on' : ''}">${l}</button>`).join('')}</div>`;
    app.innerHTML = `<main class="page">
      <header class="top"><div><h1>You</h1><div class="sub">Saved on this device only</div></div><span class="pill">Level ${L}</span></header>
      <div class="stats"><div class="stat"><b>${S.xp}</b><span>Total XP</span></div><div class="stat"><b>${liveStreak()}</b><span>Day streak</span></div>
        <div class="stat"><b>${Object.values(S.calls).reduce((n, k) => n + k.n, 0)}</b><span>Calls taken</span></div></div>
      <div class="card"><h3>Your name</h3><p>Characters use it during calls.</p><input class="field" id="nm" maxlength="24" placeholder="Alex" value="${esc(S.name)}" autocomplete="given-name"></div>
      <div class="card"><h3>Reply hints</h3><p>How much help you get when it's your turn.</p>
        ${seg('hints', [['es', 'Spanish'], ['en', 'English only'], ['off', 'None']])}
        ${!SR ? '<p style="margin-top:10px;font-size:13px">This browser has no speech recognition, so you tap or type replies. Chrome, Edge and Safari can listen to you.</p>' : ''}</div>
      <div class="card"><h3>Speaking speed</h3><p>How fast your contacts talk.</p>${seg('rate', [[0.8, 'Slower'], [1, 'Natural'], [1.15, 'Faster']])}</div>
      <a class="card" href="#/install" style="display:block;text-decoration:none;color:inherit"><h3>Install on your phone →</h3><p>Add Llámame to your home screen. It works offline.</p></a>
      <div class="card"><h3>Progress</h3><p>${deck.length} phrases saved, ${deck.filter(p => p.box >= 4).length} mastered.</p><button class="danger" id="reset">Reset all progress</button></div>
    </main>${tabs('profile')}`;
    document.getElementById('nm').oninput = e => { S.name = e.target.value.trim(); save(); };
    app.querySelectorAll('[data-set]').forEach(b => b.onclick = () => { S.settings[b.dataset.set] = b.dataset.set === 'rate' ? +b.dataset.v : b.dataset.v; save(); profile(); });
    document.getElementById('reset').onclick = () => { if (confirm('Delete all progress, phrases and settings on this device?')) { S = fresh(); save(); toast('Progress reset.'); location.hash = '#/'; } };
  }

  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (location.hash === '#/install') install(); });
  function install() {
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    app.innerHTML = `<main class="page"><a class="back" href="#/profile">← Back</a>
      <header class="top"><div><h1>Install Llámame</h1><div class="sub">One tap from your home screen, even offline</div></div></header>
      ${standalone ? '<div class="banner">✓ Already installed — you are using the app.</div>' : ''}
      ${installEvt ? '<button class="btn wide" id="doInstall" style="margin-bottom:14px">Install now</button>' : ''}
      <div class="card"><h3>iPhone or iPad</h3><ol class="steps-list"><li>Open this page in Safari.</li><li>Tap the Share button.</li><li>Choose “Add to Home Screen”.</li></ol></div>
      <div class="card"><h3>Android</h3><ol class="steps-list"><li>Open this page in Chrome.</li><li>Tap the ⋮ menu.</li><li>Choose “Install app” or “Add to Home screen”.</li></ol></div>
      <div class="card"><h3>Computer</h3><ol class="steps-list"><li>In Chrome or Edge, click the install icon in the address bar.</li></ol></div>
    </main>`;
    const b = document.getElementById('doInstall');
    if (b) b.onclick = async () => { installEvt.prompt(); await installEvt.userChoice; installEvt = null; install(); };
  }

  function notFound() {
    app.innerHTML = `<main class="page"><div class="empty"><h1>Número equivocado</h1><p>Wrong number — that page doesn't exist.</p><a class="btn" href="#/">Back to contacts</a></div></main>`;
  }

  /* ---------- router ---------- */
  function route() {
    leaveCall();
    const path = (location.hash.replace(/^#/, '') || '/').split('?')[0];
    const m = (re) => path.match(re);
    let x;
    window.scrollTo(0, 0);
    if (path === '/') return home();
    if ((x = m(/^\/call\/([\w-]+)$/))) { const k = CALLS.find(c => c.id === x[1]); return k ? incoming(k) : notFound(); }
    if ((x = m(/^\/recap\/([\w-]+)$/))) { const k = CALLS.find(c => c.id === x[1]); return k ? recap(k) : notFound(); }
    if (path === '/review/session') return review();
    if (path === '/lucia') return lucia();
    if (path === '/profile') return profile();
    if (path === '/install') return install();
    notFound();
  }
  window.addEventListener('hashchange', () => { sheetFor = null; route(); });

  app.addEventListener('click', e => {
    const go = e.target.closest('[data-go]');
    if (go) { sheetFor = null; location.hash = go.dataset.go; return; }
    const ct = e.target.closest('[data-contact]');
    if (ct) {
      const c = contact(ct.dataset.contact);
      if (c.level > levelOf(S.xp)) return toast(`${c.name} unlocks at level ${c.level}. Keep calling!`);
      sheetFor = c.id; return home();
    }
    if (e.target.matches('[data-close]')) { sheetFor = null; home(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheetFor) { sheetFor = null; home(); } });
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });

  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
  route();
})();
