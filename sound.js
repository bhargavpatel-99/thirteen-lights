/* All sound is made live in the browser: a small music box plus effects.
   If music.mp3 sits next to index.html, that plays instead of the music box. */
window.Sound = (() => {
  let ac, out, wet, music, timer, on = true, own = null, beat = 0, next = 0, step = 0;
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const scale = [0, 2, 4, 7, 9];
  const chords = [[60, 64, 67], [57, 60, 64], [65, 69, 72], [55, 59, 62]];
  const tune = [7, 4, 5, 7, 9, 7, 4, 2, 4, 5, 7, 4, 2, 0, 2, 4, 9, 7, 5, 4, 5, 7, 4, 0, 2, 4, 5, 2, 4, 2, 0, 0];

  function start() {
    if (ac) { ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    out = ac.createGain(); out.gain.value = on ? .8 : 0;
    const squash = ac.createDynamicsCompressor();
    out.connect(squash).connect(ac.destination);
    // soft room
    const len = ac.sampleRate * 2.4, buf = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
    const room = ac.createConvolver(); room.buffer = buf;
    wet = ac.createGain(); wet.gain.value = .35; wet.connect(room).connect(out);
    music = ac.createGain(); music.gain.value = .5; music.connect(out); music.connect(wet);
    own = new Audio("music.mp3"); own.loop = true; own.volume = .55; own.muted = !on;
    own.play().catch(() => { own = null; next = ac.currentTime + .3; timer = setInterval(plan, 120); });
  }

  function tone(f, t, len, vol, type = "sine", dest = out) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    o.connect(g); g.connect(dest); if (dest === out) g.connect(wet);
    o.start(t); o.stop(t + len + .05); return o;
  }
  const pluck = (n, t, vol, dest) => { tone(hz(n), t, 1.7, vol, "sine", dest); tone(hz(n) * 3, t, .35, vol * .18, "sine", dest); };

  function plan() {
    if (ac.state !== "running") return;
    if (next < ac.currentTime) next = ac.currentTime + .05;
    while (next < ac.currentTime + .4) {
      const ch = chords[(beat >> 3) % 4], i = beat % 8;
      pluck(ch[[0, 1, 2, 1, 0, 2, 1, 2][i]] - (i ? 0 : 12), next, i ? .07 : .13, music);
      if (i % 2 === 0) { const m = tune[(beat >> 1) % 32]; if (Math.random() < .82) pluck(72 + m, next + Math.random() * .012, .12, music); }
      next += .31; beat++;
    }
  }

  function noise(t, len, vol, f0, f1, q = 1) {
    const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; f.type = "bandpass"; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
    s.connect(f).connect(g).connect(out); g.connect(wet); s.start(t);
  }
  function drop(f0, f1, len, vol, at = 0) {
    const t = ac.currentTime + at, o = tone(f0, t, len, vol); o.frequency.exponentialRampToValueAtTime(f1, t + len);
  }

  const fx = {
    step() { const n = step++ % 12; pluck(67 + scale[n % 5] + 12 * Math.floor(n / 5), ac.currentTime, .2); },
    win() { step = 0; [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => pluck(60 + n, ac.currentTime + i * .08, .24)); },
    pop() { drop(300, 900, .12, .25); },
    tick() { tone(1900, ac.currentTime, .04, .06, "square"); },
    click() { noise(ac.currentTime, .05, .7, 2400, 900, 2); drop(200, 90, .08, .3); },
    knock() { drop(190, 80, .13, .9); noise(ac.currentTime, .06, .6, 500, 200, 2); },
    beat() { drop(85, 45, .16, .9); drop(75, 40, .14, .6, .17); },
    chomp() { noise(ac.currentTime, .12, 1.4, 1800, 500, 1); noise(ac.currentTime + .09, .16, 1.2, 1100, 260, 1); drop(420, 90, .2, .4); },
    rip() { noise(ac.currentTime, .09, .35, 1800, 4200, 1.4); },
    brush() { noise(ac.currentTime, .16, .14, 2600, 1200, .8); },
    thud() { drop(130, 38, .28, 1); noise(ac.currentTime, .1, .5, 400, 120); },
    whoosh() { noise(ac.currentTime, 1.5, .9, 260, 2600, 1.2); },
    sweep() { noise(ac.currentTime, .75, .28, 380, 1900, .9); },
    puff() { noise(ac.currentTime, .25, .5, 1400, 300, .9); },
    bells() { [72, 67, 76, 72, 79, 76, 72, 84].forEach((n, i) => { const t = ac.currentTime + i * .34; tone(hz(n), t, 2.6, .16); tone(hz(n) * 2.76, t, 1.2, .05); tone(hz(n) * 5.4, t, .5, .025); }); },
    honk() { const t = ac.currentTime; for (const [a, l] of [[0, .11], [.17, .22]]) for (const f of [392, 494]) tone(f, t + a, l, .11, "square"); },
    giggle() { [76, 79, 83].forEach((n, i) => pluck(n, ac.currentTime + i * .06, .16)); },
    paper() { noise(ac.currentTime, .22, .3, 900, 3800, .9); },
    launch() { drop(260, 1300, .75, .1); },
    boom() { drop(110, 30, .6, .9); noise(ac.currentTime, .9, .5, 1600, 180, .6); for (let i = 0; i < 9; i++) noise(ac.currentTime + .25 + Math.random() * .7, .04, .22, 5200, 3000, 3); }
  };
  const safe = {};
  for (const k in fx) safe[k] = () => { if (ac && on) try { fx[k](); } catch (e) { /* sound is never worth a crash */ } };

  // a soft engine under the car and the plane, louder as they speed up
  let eng = null;
  safe.motor = (v, air) => {
    if (!ac || (!eng && !v)) return;
    if (!eng) { const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(); o.type = "sawtooth"; o2.type = "triangle"; f.type = "lowpass"; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g).connect(out); o.start(); o2.start(); eng = { o, o2, f, g }; }
    const t = ac.currentTime, b = air ? 92 : 46; eng.o.frequency.setTargetAtTime(b * (1 + v * .8), t, .12); eng.o2.frequency.setTargetAtTime(b * 1.5 * (1 + v * .8), t, .12); eng.f.frequency.setTargetAtTime(160 + v * 260, t, .12); eng.g.gain.setTargetAtTime(v < .03 ? 0 : .035 + v * .05, t, .1);
  };
  function set(v) { on = v; if (out) out.gain.setTargetAtTime(v ? .8 : 0, ac.currentTime, .05); if (own) own.muted = !v; }
  document.addEventListener("visibilitychange", () => {
    if (!ac) return;
    if (document.hidden) { ac.suspend(); own && own.pause(); } else { ac.resume(); own && own.play().catch(() => {}); }
  });
  Object.assign(safe, { start, set });
  return Object.defineProperty(safe, "on", { get: () => on });
})();
