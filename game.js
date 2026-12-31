/* Runs the show: moves between scenes, the string of lights, sparks, photos, the last screen. */
(() => {
  const { list, HEART, clamp, lerp } = SCENES, L = LOVE, NS = "http://www.w3.org/2000/svg";
  const stage = document.getElementById("stage"), lights = document.getElementById("lights"), cv = document.getElementById("sparks"), cx = cv.getContext("2d");
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, TOTAL = L.memories.length, RECEIPT = TOTAL + 1, END = TOTAL + 2;
  const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("love26-" + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem("love26-" + k, JSON.stringify(v)); } catch { /* private mode */ } } };
  const frames = new Set(), wait = ms => new Promise(r => setTimeout(r, ms));
  const ease = { out: t => 1 - (1 - t) ** 3, spring: t => 1 - 2 ** (-9 * t) * Math.cos(t * 11) * (1 - t) };
  let lit = store.get("lit", 0), cur = null, bits = [], VW = 0, VH = 0;
  const words = i => list[i].to ? L.roads[list[i].to] : list[i].atlas ? { ask: L.map.title, text: L.map.text, how: L.map.how } : i === 0 ? { ask: L.intro.title, how: L.intro.how, note: "", title: L.intro.title, text: L.intro.text } : i <= TOTAL ? L.memories[i - 1] : i === RECEIPT ? L.receipt : L.finale;
  // memories with an address are reached by travelling there first
  const step = n => SCENES.roads[n] || n;
  let found = store.get("found", []), used = store.get("used", []), home = 0;
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  /* ---- clock ---- */
  let prev = 0;
  function frame(ms) {
    const dt = Math.min(.04, (ms - prev) / 1000 || .016); prev = ms;
    for (const f of [...frames]) f(ms / 1000, dt);
    drawBits(dt); requestAnimationFrame(frame);
  }

  /* ---- sparks, petals, hearts ---- */
  const dots = {};
  function dot(c) {
    if (dots[c]) return dots[c];
    const d = document.createElement("canvas"); d.width = d.height = 32; const x = d.getContext("2d"), g = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, "#fff"); g.addColorStop(.25, c); g.addColorStop(1, c + "00"); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return dots[c] = d;
  }
  const heartPath = new Path2D(HEART), R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
  const kinds = {
    heart: () => ({ v: R(90, 330), up: 160, g: 190, life: R(1.4, 2.6), s: R(.045, .13), c: pick(["#ff3d5f", "#ff7d92", "#ffd0d6", "#d9112f"]), drag: .985 }),
    spark: c => ({ v: R(60, 420), up: 0, g: 120, life: R(.7, 1.7), s: R(8, 20), c: c || pick(["#ffd36b", "#ffb347", "#fff0b8"]), drag: .95 }),
    confetti: () => ({ v: R(160, 620), up: 260, g: 420, life: R(1.8, 3.4), s: R(6, 13), c: pick(["#ff5a5f", "#ffcf4a", "#4adede", "#ff8fc0", "#fff6e4", "#36c98f"]), drag: .965 }),
    petal: () => ({ v: R(20, 150), up: -30, g: 46, life: R(4, 7), s: R(8, 15), c: pick(["#ff7fb0", "#ffd0d6", "#ff4d6d", "#fff0e6"]), drag: .985, sway: 1 }),
    flour: () => ({ v: R(30, 150), up: 10, g: 60, life: R(.4, .8), s: R(2, 6), c: "#fff6e4", drag: .93 }),
    sand: () => ({ v: R(40, 190), up: 90, g: 520, life: R(.4, .8), s: R(2, 5), c: pick(["#dc9f56", "#f2c988", "#c98a42"]), drag: .97 }),
    crumb: () => ({ v: R(120, 420), up: 80, g: 700, life: R(.7, 1.3), s: R(4, 11), c: pick(["#d9112f", "#a80823", "#ff9dab"]), drag: .98 }),
    smoke: () => ({ v: R(6, 30), up: 60, g: -40, life: R(.8, 1.7), s: R(5, 13), c: "#dfe9ea", drag: .97, soft: 1 })
  };
  function burst(x, y, kind, n, color) {
    if (calm) n = Math.ceil(n / 4);
    for (let i = 0; i < n && bits.length < 900; i++) { const k = kinds[kind](color), a = R(0, 6.283), v = k.v; bits.push({ ...k, kind, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - k.up, r: R(0, 6.28), w: R(-6, 6), t: 0 }); }
  }
  function size() { const d = Math.min(2, devicePixelRatio || 1); VW = innerWidth; VH = innerHeight; cv.width = VW * d; cv.height = VH * d; cx.setTransform(d, 0, 0, d, 0, 0); cx.d = d; string(); }
  function drawBits(dt) {
    cx.clearRect(0, 0, VW, VH); if (!bits.length) return;
    const k = Math.max(.6, Math.min(1.2, VW / 1000)), f = dt * 60; let glow = false;
    bits = bits.filter(p => (p.t += dt) < p.life && p.y < VH + 60);
    for (const p of bits) {
      const drag = p.drag ** f; p.vx *= drag; p.vy = p.vy * drag + p.g * dt; if (p.sway) p.vx += Math.sin(p.t * 2.4 + p.r) * 46 * dt;
      p.x += p.vx * dt * k; p.y += p.vy * dt * k; p.r += p.w * dt;
      const o = Math.min(1, (p.life - p.t) / (p.life * .35)), g = p.kind === "spark"; cx.globalAlpha = p.soft ? o * .35 : o;
      if (g !== glow) { glow = g; cx.globalCompositeOperation = g ? "lighter" : "source-over"; }
      if (g) { cx.drawImage(dot(p.c), p.x - p.s / 2, p.y - p.s / 2, p.s, p.s); continue; }
      cx.save(); cx.translate(p.x, p.y); cx.fillStyle = p.c;
      if (p.kind === "heart") { cx.rotate(Math.sin(p.r) * .4); cx.scale(p.s, p.s); cx.fill(heartPath); }
      else if (p.kind === "confetti") { cx.rotate(p.r); cx.scale(1, Math.cos(p.t * 9 + p.r)); cx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); }
      else if (p.kind === "petal") { cx.rotate(p.r); cx.beginPath(); cx.ellipse(0, 0, p.s, p.s * .55 * (.5 + .5 * Math.abs(Math.cos(p.t * 2 + p.r))), 0, 0, 6.3); cx.fill(); }
      else { cx.beginPath(); cx.arc(0, 0, p.s, 0, 6.3); cx.fill(); }
      cx.restore();
    }
    cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over";
  }

  /* ---- the string of lights ---- */
  const spot = i => { const x = (i + .5) / TOTAL * VW * .96 + VW * .02, u = (i + .5) / TOTAL * 3 % 1; return { x, y: 22 + 58 * u * (1 - u) * (VW < 700 ? .8 : 1.2) }; };
  function string() {
    const k = VW < 700 ? .72 : 1; let d = `M-10 20`; for (let i = 0; i <= 90; i++) { const u = i / 90 * 3 % 1; d += `L${(VW * .02 + i / 90 * VW * .96).toFixed(1)} ${(16 + 58 * u * (1 - u) * (VW < 700 ? .8 : 1.2)).toFixed(1)}`; }
    lights.innerHTML = `<svg aria-hidden="true"><path d="${d}L${VW + 10} 16" fill="none" stroke="currentColor" stroke-width="2.5" opacity=".75"/>` + L.memories.map((_, i) => { const p = spot(i), c = list[i + 1].bulb; return `<g class="bulb" data-i="${i}" style="--c:${c}" transform="translate(${p.x} ${p.y}) scale(${k})"><defs><radialGradient id="bg${i}"><stop stop-color="${c}" stop-opacity=".95"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs><circle class="glow" cy="16" r="34" fill="url(#bg${i})"/><rect class="cap" x="-5" y="-6" width="10" height="11" rx="2" fill="#2a2430"/><path class="glass" d="M-5 5H5C5 11 12 14 12 23A12 12 0 0 1 -12 23C-12 14 -5 11 -5 5Z" stroke="rgb(255 255 255/.55)" stroke-width="1.5"/></g>`; }).join("") + `</svg>`;
    L.memories.forEach((m, i) => { const b = el("button"); b.type = "button"; b.style.left = spot(i).x + "px"; b.style.top = spot(i).y - 8 + "px"; b.dataset.i = i; b.onclick = () => cur && cur.n !== i + 1 && go(i + 1, b); lights.append(b); });
    paint();
  }
  function paint() {
    lights.querySelectorAll(".bulb").forEach((b, i) => { b.classList.toggle("on", i < lit); b.classList.toggle("here", !!cur && cur.n === i + 1); });
    lights.querySelectorAll("button").forEach((b, i) => { b.disabled = i >= lit; b.setAttribute("aria-label", i < lit ? `Light ${i + 1}: ${L.memories[i].title}` : `Light ${i + 1}, still dark`); });
  }
  function flyTo(i, x, y, then) {
    const p = spot(i), c = list[i + 1].bulb, t0 = performance.now(), x0 = x, y0 = y;
    const f = () => { const t = Math.min(1, (performance.now() - t0) / 1100), e = t * t * (3 - 2 * t), px = lerp(x0, p.x, e) + Math.sin(t * 9) * 40 * (1 - t), py = lerp(y0, p.y + 16, e); if (bits.length < 900) for (let k = 0; k < 3; k++) bits.push({ ...kinds.spark(c), kind: "spark", x: px, y: py, vx: R(-26, 26), vy: R(-26, 26), r: 0, w: 0, t: 0, life: R(.4, .9), s: R(12, 30), g: 20 }); if (t >= 1) { frames.delete(f); burst(p.x, p.y + 16, "spark", 26, c); then(); } };
    frames.add(f);
  }

  /* ---- scenes ---- */
  /* A heart grows out of the button until it covers everything, the scenes are swapped
     while nothing can be seen, then the next one opens through another heart. */
  let moving = false;
  async function go(n, from) {
    if (moving) return; if (!cur) return mount(n);
    moving = true; const old = cur, a = list[n].bulb || "#ff5a78", b = list[n].bg, r = from && from.getBoundingClientRect();
    old.box.classList.add("leaving"); Sound.sweep();
    const veil = el("canvas", "veil"), d = Math.min(2, devicePixelRatio || 1), w = VW, h = VH; veil.width = w * d; veil.height = h * d; const g = veil.getContext("2d"); document.body.append(veil);
    const heart = (x, y, s, fill) => { if (s <= 0) return; g.setTransform(d * s, 0, 0, d * s, d * x, d * (y - 20 * s)); g.fillStyle = fill; g.fill(heartPath); };
    const flood = (fill, alpha = 1) => { g.setTransform(d, 0, 0, d, 0, 0); g.globalAlpha = alpha; g.fillStyle = fill; g.fillRect(0, 0, w, h); g.globalAlpha = 1; };
    const clear = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, veil.width, veil.height); };
    const run = (ms, f) => new Promise(done => { let t0 = 0; const k = now => { t0 = t0 || now; const t = Math.min(1, (now - t0) / ms); f(t); t < 1 ? requestAnimationFrame(k) : done(); }; requestAnimationFrame(k); });
    const x = r ? r.left + r.width / 2 : w / 2, y = r ? r.top + r.height / 2 : h / 2, reach = (x, y) => Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) / 68, grow = (t, k = 2.3) => clamp(t) ** k;
    if (calm) await run(250, t => { clear(); flood(b, t); });
    else await run(720, t => { clear(); const s = reach(x, y); heart(x, y, s * grow(t * 1.25), a); heart(x, y, s * grow((t - .2) * 1.25), b); });
    flood(b);
    try {
      bits = []; mount(n); cur.box.classList.add("hold"); old.box.remove();
      await run(30, () => {}); setTimeout(S => S.box.classList.remove("hold"), calm ? 0 : 260, cur);
      const c = cur.screen(300, 300), cx0 = n === END ? w / 2 : clamp(c.x, 0, w), cy0 = n === END ? h / 2 : clamp(c.y, 0, h), s = reach(cx0, cy0);
      if (calm) await run(250, t => { clear(); flood(b, 1 - t); });
      else await run(900, t => { clear(); flood(b); heart(cx0, cy0, s * grow(t * 1.2, 1.7), a); g.globalCompositeOperation = "destination-out"; heart(cx0, cy0, s * grow((t - .1) * 1.12, 1.8), "#000"); g.globalCompositeOperation = "source-over"; });
    } finally { veil.remove(); moving = false; }
  }
  function mount(n) {
    const old = cur, def = list[n], box = el("section", "scene " + (def.cls || ""));
    if (old) old.alive = false;
    box.style.cssText = `--bg:${def.bg};--ink:${def.ink};--paper:${def.paper};background:${def.bg}`;
    box.innerHTML = `<svg class="art" viewBox="0 0 600 600" aria-hidden="true">${def.art()}</svg>`; stage.append(box);
    const svg = box.firstElementChild, S = { n, box, svg, alive: true, done: false, auto() {} }; cur = S;
    Object.assign(S, {
      q: s => box.querySelector(s), all: s => [...box.querySelectorAll(s)], keep: store.set,
      make(tag, inner) { const e = document.createElementNS(NS, tag); e.innerHTML = inner; return e; },
      wait, loop(f) { const g = (t, dt) => { if (!S.alive) return frames.delete(g); f(t, dt); }; frames.add(g); },
      tween(ms, f, kind = "out") { return new Promise(res => { let t = 0; const g = (_, dt) => { t = Math.min(1, t + dt * 1000 / ms); f(t >= 1 ? 1 : ease[kind](t)); if (t >= 1) { frames.delete(g); res(); } }; frames.add(g); }); },
      screen(x, y) { const p = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM()); return p; },
      burst(x, y, k, c, col) { if (!S.alive) return; const p = S.screen(x, y); burst(p.x, p.y, k, c, col); },
      shake() { if (!calm) S.tween(350, t => svg.style.transform = t < 1 ? `translate(${Math.sin(t * 40) * 9 * (1 - t)}px,${Math.cos(t * 34) * 7 * (1 - t)}px)` : ""); },
      pointer(h) {
        const pt = e => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); let id = null;
        box.addEventListener("pointerdown", e => { if (id !== null || e.button || e.target.closest("button")) return; id = e.pointerId; try { box.setPointerCapture(id); } catch { /* old browser */ } Sound.start(); h.down && h.down(pt(e)); });
        box.addEventListener("pointermove", e => { if (e.pointerId !== id || !h.move) return; const all = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (all.length ? all : [e]).forEach(v => h.move(pt(v))); });
        const end = e => { if (e.pointerId !== id) return; id = null; h.up && h.up(); }; box.addEventListener("pointerup", end); box.addEventListener("pointercancel", end);
      },
      words(w) { say(S, [["h1", "", w.ask], w.text && ["p", "", w.text], w.how && ["p", "how", w.how]]); },
      choose(opts) { bar(S, opts); }, sparks: burst, lit, card(m) { say(S, [["h1", "", m.title], ["p", "when", m.when], ["p", "where", m.where], ["p", "note", m.note]]); }, leave: go, back: b => go(home, b),
      arrive(got, all) { S.done = true; const w = words(n); say(S, [["h1", "", w.place], ["p", "how", got ? `You caught ${got} of ${all} hearts` : ""]]); bar(S, [[w.go, b => go(def.to, b)]]); }, win: () => win(S), fireworks: () => fireworks(S)
    });
    const w = words(n); S.words(w); def.play(S); help(S);
    // tap either of them, in any picture, and they jump
    box.addEventListener("pointerdown", e => { const who = document.elementsFromPoint(e.clientX, e.clientY).map(v => v.closest && v.closest(".who")).find(Boolean); if (!who || !who.animate || who.busy) return; who.busy = 1; Sound.giggle(); burst(e.clientX, e.clientY - 20, "heart", 5); who.animate([{ transform: "translateY(0)" }, { transform: "translateY(-30px) rotate(-5deg)", easing: "ease-in" }, { transform: "translateY(0)" }, { transform: "translateY(-10px) rotate(3deg)" }, { transform: "translateY(0)" }], { duration: calm ? 1 : 620, easing: "ease-out" }).onfinish = () => { who.busy = 0; }; });
    if (n <= END) home = n; tools();
    lights.style.setProperty("--ink", def.ink); document.querySelector("meta[name=theme-color]").content = def.bg; paint();
  }
  function say(S, rows) {
    S.box.querySelector(".words")?.remove(); const d = el("div", "words");
    for (const r of rows) if (r && r[2]) { const e = el(r[0], r[1], r[2]); if (r[1] === "where" && /\d{5}$/.test(r[2])) { const a = el("a", "", r[2]); a.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(r[2]); a.target = "_blank"; a.rel = "noopener noreferrer"; e.replaceChildren(a); } d.append(e); } S.box.append(d);
  }
  function bar(S, opts) {
    S.box.querySelector(".go")?.remove(); if (!opts.length) return; const d = el("div", "go");
    opts.forEach(([t, f, soft]) => { const b = el("button", soft ? "soft" : "", t); b.type = "button"; b.onclick = () => { Sound.start(); f(b); }; d.append(b); }); S.box.append(d);
  }
  // nobody should ever get stuck on a present
  function help(S) {
    const watch = [L.autoplay, () => autoplay(true), 1];
    if (S.n === 0 && lit > 0) {
      const next = lit >= TOTAL ? RECEIPT : lit + 1;
      bar(S, [[lit >= TOTAL ? "Go to the end" : `Continue from light ${next}`, b => { Sound.start(); go(step(next), b); }], ["Start over", () => { lit = 0; store.set("lit", 0); paint(); tools(); bar(S, [watch]); }, 1], watch]); return;
    }
    if (S.n === 0) bar(S, [watch]);
    setTimeout(() => { if (S.alive && !S.done && !playing && !S.box.querySelector(".go")) bar(S, [[list[S.n].to ? (list[S.n].air ? "Fly for me" : "Drive for me") : "Light it for me", () => { bar(S, []); S.auto(); }, 1]]); }, (list[S.n].to || S.n) <= lit ? 1500 : list[S.n].to ? 10000 : 18000);
  }
  function win(S) {
    if (S.done || !S.alive) return; S.done = true; const n = S.n, w = words(n); bar(S, []);
    if (n === 0) { say(S, [["h1", "", w.title], ["p", "", w.text]]); return bar(S, [["Start in March", b => go(1, b)]]); }
    say(S, n === RECEIPT ? [["h1", "", w.title], ["p", "note", w.note]] : [["h1", "", w.title], ["p", "when", w.when], ["p", "where", w.where], ["p", "note", w.note], n === 1 && !found.length && ["p", "psst", L.coupons.hint]]);
    if (n === RECEIPT) { Sound.win(); return bar(S, [["One last thing", b => go(END, b)]]); }
    Sound.win(); const c = S.screen(300, 300);
    flyTo(n - 1, c.x, c.y, () => { if (n > lit) { lit = n; store.set("lit", lit); } paint(); tools(); Sound.pop(); });
    photo(S, n); hide(S, n); bar(S, [[n === TOTAL ? "All thirteen are lit" : "Next light", b => { if (n > lit) { lit = n; store.set("lit", lit); } go(n === TOTAL ? RECEIPT : step(n + 1), b); }]]);
  }

  /* ---- hidden hearts and the coupon book ---- */
  const SPOTS = [[300, 452], [436, 317], [453, 128], [560, 100], [130, 520], [416, 312], [459, 193], [80, 76], [290, 588], [96, 516], [300, 470], [110, 506], [159, 530]];
  const book = document.getElementById("book"), pocket = document.getElementById("pocket"), maps = document.getElementById("maps");
  const mini = c => `<svg viewBox="-170 -140 340 320" aria-hidden="true"><path d="${HEART}" fill="${c}" stroke="#fff" stroke-width="26" stroke-linejoin="round"/></svg>`;
  function hide(S, n) {
    if (found.includes(n)) return; const b = el("button", "secret"); b.type = "button"; b.setAttribute("aria-label", "A hidden heart"); b.innerHTML = mini(list[n].bulb);
    const put = () => { if (!S.alive) return removeEventListener("resize", put); const p = S.screen(...SPOTS[n - 1]); b.style.left = p.x + "px"; b.style.top = p.y + "px"; }; addEventListener("resize", put); put(); S.box.append(b);
    b.onclick = () => { const r = b.getBoundingClientRect(); b.remove(); found.push(n); store.set("found", found); Sound.win(); burst(r.left + r.width / 2, r.top + r.height / 2, "heart", 34); S.box.querySelector(".psst")?.remove(); tools(); setTimeout(() => S.alive && coupons(n), 650); };
  }
  function ticket(n) {
    const [t, fine] = L.memories[n - 1].coupon, C = L.coupons, d = el("article", "ticket"); d.style.setProperty("--c", list[n].bulb); d.append(el("h2", "", t), el("p", "", fine), el("p", "signed", L.him));
    const b = el("button", "", ""), s = el("strong", "stamped", C.used), show = () => { const u = used.includes(n); d.classList.toggle("spent", u); b.textContent = u ? C.undo : C.use; }; b.type = "button"; b.onclick = () => { used = used.includes(n) ? used.filter(v => v !== n) : [...used, n]; store.set("used", used); Sound[used.includes(n) ? "thud" : "pop"](); show(); }; show(); d.append(s, b); return d;
  }
  // an empty slot says which picture to search, once she has lit it
  function blank(n) {
    const seen = n <= lit, b = el(seen ? "button" : "div", "ticket blank", L.coupons.empty); if (!seen) return b;
    b.type = "button"; b.append(el("span", "", L.memories[n - 1].title)); b.onclick = () => { book.close(); if (cur.n !== n) go(n); }; return b;
  }
  function coupons(only) {
    const C = L.coupons, close = el("button", "close", C.keep); close.type = "button"; close.onclick = () => book.close(); book.replaceChildren(); book.className = only ? "one" : "";
    if (only) book.append(ticket(only)); else { const g = el("div", "tickets"); L.memories.forEach((_, i) => g.append(found.includes(i + 1) ? ticket(i + 1) : blank(i + 1))); book.append(el("h1", "", C.title), el("p", "", C.text), g); close.textContent = "Close"; }
    book.append(close); Sound.paper(); if (!book.open) book.showModal(); book.scrollTop = 0; close.focus({ preventScroll: true });
  }
  book.addEventListener("click", e => { if (e.target === book) book.close(); });
  pocket.onclick = () => { Sound.start(); coupons(); };
  maps.onclick = () => { Sound.start(); if (!moving && !(cur && list[cur.n].atlas)) go(SCENES.atlas, maps); };
  // the last screen has its own map and coupon buttons
  function tools() { const last = !!cur && cur.n === END; pocket.hidden = !found.length || last; pocket.lastElementChild.textContent = found.length; maps.hidden = last || lit < 2 || !!(cur && list[cur.n].atlas); }
  /* ---- autoplay: every scene and every trip, start to finish, by itself ----
     She can still touch things while it runs. It waits whenever a photo or the coupon book is open. */
  const playBtn = document.getElementById("play"); let playing = false, turn = 0, awake = null;
  async function autoplay(on) {
    if (on === playing) return; playing = on; const me = ++turn; playBtn.setAttribute("aria-pressed", on); playBtn.setAttribute("aria-label", on ? "Pause" : "Play everything by itself");
    if (!on) { cur && cur.halt && cur.halt(); if (awake) awake.release().catch(() => {}); awake = null; return; }
    if (navigator.wakeLock) navigator.wakeLock.request("screen").then(w => { if (me === turn && playing) awake = w; else w.release(); }).catch(() => {});
    if (cur && cur.n === 0) bar(cur, []);
    const ok = () => playing && me === turn, busy = () => moving || document.hidden || book.open || !document.getElementById("viewer").hidden;
    const rest = async (ms, S) => { while (ms > 0 && ok() && cur === S) { await wait(100); if (!busy()) ms -= 100; } return ok() && cur === S; };
    if (cur && cur.n === END && cur.done) await go(0, playBtn);
    while (ok()) {
      const S = cur, n = S.n, def = list[n]; if (moving) { await wait(100); continue; }
      if (def.atlas) { await go(home, playBtn); continue; }
      if (!S.done) {
        if (!await rest(n === 0 ? 1800 : def.to ? 2400 : 3000, S)) continue;
        if (!S.done && (S.halt || !S.ran)) { S.ran = 1; if (n) bar(S, []); S.auto(); }
        while (ok() && cur === S && !S.done) { await wait(100); const yes = n === 8 && S.q(".go button"); if (yes && await rest(4500, S) && !S.done) yes.click(); }
        if (!ok() || cur !== S) continue;
      }
      if (n === END) return autoplay(false);
      // long enough to read what is on the screen
      const w = words(n); if (!await rest(n === 0 ? 3200 : def.to ? 2800 : n === RECEIPT ? 10000 : 4000 + (w.note || "").length * 60, S)) continue;
      if (S.q(".photo") && !await rest(2500, S)) continue;
      const b = S.q(".go button"); if (b && !moving) b.click(); await wait(200);
    }
  }
  playBtn.onclick = () => { Sound.start(); autoplay(!playing); };

  function photo(S, n) {
    const tries = ["jpg", "jpeg", "png", "webp", "JPG", "JPEG", "PNG"], im = new Image(); let i = 0;
    im.onload = () => { if (!S.alive) return; const b = el("button", "photo"); b.type = "button"; b.setAttribute("aria-label", "See this photo larger"); im.alt = L.memories[n - 1].title; b.append(im); b.onclick = () => { const v = document.getElementById("viewer"); v.firstElementChild.src = im.src; v.firstElementChild.alt = im.alt; v.hidden = false; }; S.box.append(b); };
    im.onerror = () => { if (++i < tries.length) im.src = `photos/${n}.${tries[i]}`; }; im.src = `photos/${n}.${tries[0]}`;
  }
  document.getElementById("viewer").onclick = e => { e.currentTarget.hidden = true; };
  addEventListener("keydown", e => { if (e.key === "Escape") document.getElementById("viewer").hidden = true; });

  /* ---- fireworks that spell her name ---- */
  function fireworks(S) {
    const name = [...L.her.toUpperCase()], cols = ["#ff5a78", "#ffcf4a", "#4adede", "#ff8fc0", "#ffa24a", "#8dff9e"]; let n = 0, pts = [], open = false, finished = false;
    const own = el("canvas"); own.style.cssText = "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2"; S.box.append(own); const g = own.getContext("2d");
    const need = Math.max(5, name.length);
    // turn each letter into points
    function letters() {
      const wide = Math.min(VW * .9, 900), fs = Math.min(wide / (name.length * .74), VH * (VH < 520 ? .19 : .24)), t = document.createElement("canvas"), c = t.getContext("2d"); t.width = VW; t.height = Math.ceil(fs * 1.3);
      c.font = `${fs}px Caprasimo, Georgia, serif`; c.textBaseline = "middle"; const ws = name.map(a => c.measureText(a).width + fs * .05), sum = ws.reduce((a, b) => a + b, 0); let x = (VW - sum) / 2; const top = VH < 520 ? 72 : Math.max(84, VH * .11), step = Math.max(4, fs / 24);
      return name.map((a, i) => { c.clearRect(0, 0, t.width, t.height); c.fillStyle = "#fff"; c.fillText(a, x, t.height / 2); const d = c.getImageData(0, 0, t.width, t.height).data, out = []; for (let v = 0; v < t.height; v += step) for (let u = Math.max(0, x - 4); u < x + ws[i] + 4 && u < t.width; u += step) if (d[((v | 0) * t.width + (u | 0)) * 4 + 3] > 120) out.push([u + R(-1, 1), top + v + R(-1, 1)]); const mid = [x + ws[i] / 2, top + t.height / 2]; x += ws[i]; return { out, mid }; });
    }
    let set = letters(); const fit = () => { const d = Math.min(2, devicePixelRatio || 1); own.width = VW * d; own.height = VH * d; g.setTransform(d, 0, 0, d, 0, 0); }; fit();
    const resize = () => { if (!S.alive) return removeEventListener("resize", resize); fit(); set = letters(); const seen = {}; pts.forEach(p => { const k = seen[p.l] = (seen[p.l] ?? -1) + 1, o = set[p.l].out, h = o[k % o.length]; p.hx = h[0]; p.hy = h[1]; }); }; addEventListener("resize", resize);
    const rockets = [];
    function launch(tx, ty, letter, col) { Sound.launch(); rockets.push({ x: lerp(VW / 2, tx, .4), y: VH * .92, x0: lerp(VW / 2, tx, .4), y0: VH * .92, tx, ty, t: 0, letter, col }); }
    function pop(r) {
      Sound.boom(); burst(r.tx, r.ty, "spark", r.letter === null ? 70 : 46, r.col); burst(r.tx, r.ty, "spark", 22, "#fff0b8");
      if (r.letter === null) return;
      set[r.letter].out.forEach(([hx, hy]) => { const a = R(0, 6.28), v = R(60, 460); pts.push({ l: r.letter, x: r.tx, y: r.ty, vx: Math.cos(a) * v, vy: Math.sin(a) * v, hx, hy, c: r.col, t: 0, k: R(0, 6.28), s: R(9, 15) }); });
      Sound.step(); if (r.letter === name.length - 1) letter();
    }
    async function letter() {
      if (finished) return; finished = true; S.done = true; bar(S, []); await wait(1500); if (!S.alive) return; S.box.querySelector(".words")?.remove(); Sound.win();
      const d = el("div", "letter"); L.finale.letter.forEach(t => d.append(el("p", "", t))); d.append(el("p", "close", L.finale.close));
      const names = el("p", "names"); names.append(el("span", "", L.him)); const h = document.createElementNS(NS, "svg"); h.setAttribute("viewBox", "-160 -140 320 320"); h.style.width = "26px"; h.style.height = "26px"; h.innerHTML = `<path d="${HEART}" fill="#ff5a78"/>`; names.append(h);
      const sig = store.get("sig", null);
      if (sig && sig.length) { const xs = sig.flat().map(p => p[0]), ys = sig.flat().map(p => p[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0, hh = Math.max(...ys) - y0, s = document.createElementNS(NS, "svg"); s.setAttribute("viewBox", `${x0 - 8} ${y0 - 8} ${w + 16} ${hh + 16}`); s.setAttribute("role", "img"); s.setAttribute("aria-label", L.her); s.innerHTML = `<path d="${sig.map(k => "M" + k.map(p => p.join(" ")).join("L") + (k.length < 2 ? "h1" : "")).join("")}" fill="none" stroke="#fff3d6" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>`; names.append(s); } else names.append(el("span", "", L.her));
      d.append(names); S.box.append(d); open = true; await wait(calm ? 300 : 5500); if (S.alive) bar(S, [["See it all again", b => go(1, b), 1], ["Open our map", b => go(SCENES.atlas, b), 1], ...(found.length ? [[`Your ${found.length} ${found.length === 1 ? "coupon" : "coupons"}`, () => coupons(), 1]] : [])]);
    }
    const tap = (x, y) => { if (n < name.length) { launch(...set[n].mid, n, cols[n % 6]); n++; if (n < name.length) { const h = S.box.querySelector(".how"); if (h) h.textContent = `${need - n} more`; } } else if (open) launch(x, y, null, pick(cols)); };
    S.box.addEventListener("pointerdown", e => { if (e.target.closest("button")) return; Sound.start(); tap(e.clientX, e.clientY); });
    S.auto = async () => { while (n < name.length) { tap(0, 0); await wait(450); } };
    S.loop((t, dt) => {
      for (let i = rockets.length; i--;) { const r = rockets[i]; r.t += dt / .85; const e = 1 - (1 - Math.min(1, r.t)) ** 2; r.x = lerp(r.x0, r.tx, e); r.y = lerp(r.y0, r.ty, e); if (bits.length < 880) bits.push({ ...kinds.spark(r.col), kind: "spark", x: r.x, y: r.y, vx: R(-14, 14), vy: R(10, 60), r: 0, w: 0, t: 0, life: R(.3, .7), s: R(7, 16) }); if (r.t >= 1) { rockets.splice(i, 1); pop(r); } }
      g.clearRect(0, 0, VW, VH); if (!pts.length) return; g.globalCompositeOperation = "lighter"; const f = dt * 60;
      for (const p of pts) { p.t += dt; if (p.t > .55) { p.vx += (p.hx - p.x) * 26 * dt; p.vy += (p.hy - p.y) * 26 * dt; } const dr = (p.t > .55 ? .87 : .955) ** f; p.vx *= dr; p.vy *= dr; p.x += p.vx * dt; p.y += p.vy * dt; g.globalAlpha = .72 + .28 * Math.sin(t * 3 + p.k); const s = p.s; g.drawImage(dot(p.c), p.x - s / 2, p.y - s / 2, s, s); }
      g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
    });
  }

  /* ---- start ---- */
  const snd = document.getElementById("sound");
  if (location.hash === "#test") window.__S = () => cur;
  snd.onclick = () => { Sound.start(); Sound.set(!Sound.on); snd.setAttribute("aria-pressed", Sound.on); };
  addEventListener("resize", size); size(); requestAnimationFrame(frame);
  // add ?light=5 to the address to jump straight to one memory while editing (14 receipt, 15 fireworks, 16 to 23 the trips, 24 the map)
  const jump = +new URLSearchParams(location.search).get("light");
  (document.fonts ? Promise.race([document.fonts.load("40px Caprasimo"), wait(1500)]) : Promise.resolve()).catch(() => {}).then(() => go(clamp(jump || 0, 0, list.length - 1)));
})();
