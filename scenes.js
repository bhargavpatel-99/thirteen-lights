/* The pictures and the little games.
   Every scene is drawn around a 600 x 600 square, with scenery running far past its edges
   so it fills a phone or a wide monitor. art() returns the drawing, play(S) runs the game. */
window.SCENES = (() => {
  const { sin, cos, PI, hypot, min, max, atan2, abs, floor, round } = Math;
  const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  const W = 'x="-1900" width="4400"';
  const HEART = "M0 -60C-30 -130 -150 -120 -150 -20C-150 60 -60 110 0 160C60 110 150 60 150 -20C150 -120 30 -130 0 -60Z";
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const seeded = n => { let s = ((n * 48271 + 11) * 7919) % 2147483646 + 1; for (let i = 0; i < 3; i++) s = (s * 16807) % 2147483647; return () => (s = (s * 16807) % 2147483647) / 2147483647; };
  const at = (el, x, y, r = 0, s = 1) => el.setAttribute("transform", `translate(${x} ${y}) rotate(${r}) scale(${s})`);
  const near = (p, x, y, r) => hypot(p.x - x, p.y - y) < r;

  /* ---------- shared drawing pieces ---------- */
  const sky = (id, a, b, y0 = -600, y1 = 520, mid = "") => `<defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y0}" y2="${y1}"><stop stop-color="${a}"/>${mid && `<stop offset=".62" stop-color="${mid}"/>`}<stop offset="1" stop-color="${b}"/></linearGradient></defs><rect ${W} y="-1500" height="3400" fill="url(#${id})"/>`;
  const band = (y, fill, h = 1500) => `<rect ${W} y="${y}" height="${h}" fill="${fill}"/>`;
  const hill = (y, amp, fill, seed, step = 260) => {
    const r = seeded(seed); let d = `M-1900 1900L-1900 ${y}`, x = -1900, py = y;
    while (x < 2500) { const nx = x + step * (.7 + r() * .7), ny = y + (r() - .5) * 2 * amp; d += `C${x + step * .4} ${py} ${nx - step * .4} ${ny} ${nx} ${ny}`; x = nx; py = ny; }
    return `<path d="${d}L2500 1900Z" fill="${fill}"/>`;
  };
  const cloud = (x, y, s, fill, o = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path class="drift" opacity="${o}" fill="${fill}" d="M-90 20C-120 20 -120 -18 -84 -18C-82 -52 -34 -62 -16 -36C4 -66 58 -54 56 -16C98 -22 104 20 72 20Z"/></g>`;
  const tree = (x, y, s, a, b, trunk = "#5b3a29") => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-6" y="-60" width="12" height="62" fill="${trunk}"/><g class="sway"><path fill="${a}" d="M0 -190C48 -190 66 -150 58 -122C82 -98 58 -48 0 -48C-58 -48 -82 -98 -58 -122C-66 -150 -48 -190 0 -190Z"/><path fill="${b}" d="M0 -190C48 -190 66 -150 58 -122C82 -98 58 -48 0 -48C46 -78 40 -150 0 -190Z"/></g></g>`;
  const stars = (n, seed, y0, y1, fill = "#fff3cf") => { const r = seeded(seed); return `<g fill="${fill}">${many(n * 3, () => `<circle cx="${round(r() * 4000 - 1700)}" cy="${round(y0 + r() * (y1 - y0))}" r="${(.8 + r() * 2).toFixed(1)}" opacity="${(.3 + r() * .7).toFixed(2)}"/>`)}</g>`; };
  const smallHeart = (x, y, s, fill, cls = "") => `<g transform="translate(${x} ${y}) scale(${s})"><path class="${cls}" d="${HEART}" fill="${fill}"/></g>`;

  const hands = (d, c) => d.split("M").filter(Boolean).map(p => { const m = p.match(/(-?[\d.]+) (-?[\d.]+)$/); return `<circle cx="${m[1]}" cy="${m[2]}" r="4.6" fill="${c}"/>`; }).join("");
  const drip = (cx, cy, rx, ry, n, deep, fill) => { const w = 2 * rx / n, edge = x => cy + ry * Math.sqrt(max(0, 1 - ((x - cx) / rx) ** 2)); let d = `M${cx - rx} ${cy}V${cy + 12}`; for (let i = 0; i < n; i++) { const x = cx - rx + i * w, l = deep[i % deep.length], y = edge(x + w) + 12; d += `C${x + w * .1} ${edge(x) + l} ${x + w * .9} ${y + l - 12} ${x + w} ${y}`; } return `<path d="${d}V${cy}A${rx} ${ry} 0 0 1 ${cx - rx} ${cy}Z" fill="${fill}"/>`; };

  /* the two of them, feet at (x, y) */
  const her = (x, y, s = 1, o = {}) => {
    const c = o.dress || "#e63956", d = o.shade || "#b3213d";
    return `<g class="${o.cls || ""}" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="6" cy="1" rx="30" ry="5" opacity=".22"/><g class="who">
    <path fill="#2a1418" d="M-17 -126C-22 -154 22 -154 18 -126C22 -108 27 -96 23 -72C12 -62 -14 -62 -23 -72C-27 -96 -21 -108 -17 -126Z"/>
    <path stroke="#c98258" stroke-width="7" stroke-linecap="round" fill="none" d="M-7 -30V-5M7 -30V-5"/><path stroke="${d}" stroke-width="8" stroke-linecap="round" d="M-9 -2H-5M6 -2H10"/>
    <rect x="-4.5" y="-108" width="9" height="14" fill="#b87148"/>
    <path fill="${c}" d="M-13 -97C-6 -91 6 -91 13 -97L16 -68C22 -52 ${o.long ? "30 -18 34 -3C10 3 -14 3 -34 -3C-30 -18" : "28 -36 31 -25C12 -17 -14 -17 -31 -25C-28 -36"} -22 -52 -16 -68Z"/>
    <path fill="${d}" d="M4 -93C8 -93 11 -95 13 -97L16 -68C22 -52 ${o.long ? "30 -18 34 -3C28 -1 20 0 14 0" : "28 -36 31 -25C26 -22 20 -21 14 -20"}C16 -48 8 -66 4 -93Z"/>
    <path stroke="#c98258" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round" fill="none" d="${o.arms || "M-13 -92L-22 -72L-19 -54M13 -92L22 -72L19 -54"}"/>
    <ellipse cy="-120" rx="13.5" ry="15" fill="#d9966b"/><path fill="#2a1418" d="M-15 -118C-17 -142 17 -142 15 -118C12 -129 4 -133 -3 -132C-6 -126 -11 -122 -15 -118Z"/>
    <g fill="#2a1418"><circle cx="-5" cy="-119" r="1.6"/><circle cx="5" cy="-119" r="1.6"/></g><path d="M-4.500 -113C-2 -109.500 2 -109.500 4.500 -113" stroke="#8c2f2f" stroke-width="1.700" fill="none" stroke-linecap="round"/><g fill="#e8705f" opacity=".6"><circle cx="-8.500" cy="-114.500" r="2.400"/><circle cx="8.500" cy="-114.500" r="2.400"/></g>${o.extra || ""}</g></g>`;
  };
  const him = (x, y, s = 1, o = {}) => {
    const c = o.shirt || "#1c6e7d", d = o.shade || "#124e5c", p = o.pants || "#22304a";
    const legs = o.kneel ? `<path stroke="${p}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" fill="none" d="M-6 -42L18 -36L18 -8M-4 -40L-10 -8L-34 -6"/><path stroke="#1b1512" stroke-width="8" stroke-linecap="round" d="M17 -3H27M-40 -4V-9"/>`
      : `<path fill="${p}" d="M-15 -62H15L13 -4H2L0 -48L-2 -4H-13Z"/><path stroke="#1b1512" stroke-width="8" stroke-linecap="round" d="M-12 -2H-6M6 -2H12"/>`;
    const lift = o.kneel ? 22 : 0;
    return `<g class="${o.cls || ""}" transform="translate(${x} ${y}) scale(${s})"><ellipse cx="4" cy="1" rx="30" ry="5" opacity=".22"/><g class="who">${legs}<g transform="translate(0 ${lift})">
    <rect x="-5" y="-116" width="10" height="14" fill="#a5623d"/>
    <path fill="${c}" d="M-19 -104C-8 -109 8 -109 19 -104L18 -58H-18Z"/><path fill="${d}" d="M8 -108C12 -107 16 -106 19 -104L18 -58H5C11 -76 11 -92 8 -108Z"/>${o.tie || ""}
    <path stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" fill="none" d="${o.arms || "M-18 -99L-25 -80L-22 -64M18 -99L25 -80L22 -64"}"/>${hands(o.arms || "M-18 -99L-25 -80L-22 -64M18 -99L25 -80L22 -64", "#c17f55")}
    <ellipse cy="-129" rx="14" ry="15.500" fill="#c17f55"/><path fill="#20120f" d="M-15.500 -127C-20 -152 -4 -156 5 -152C18 -152 18 -138 15.500 -127C13 -134 11 -138 6 -139C-2 -136 -9 -138 -12 -138C-14 -134 -14 -130 -15.500 -127Z"/>
    <g fill="#20120f"><circle cx="-5" cy="-128" r="1.600"/><circle cx="5" cy="-128" r="1.600"/></g><path d="M-5 -121.500C-2 -118 2 -118 5 -121.500" stroke="#6d2a24" stroke-width="1.700" fill="none" stroke-linecap="round"/>${o.extra || ""}</g></g></g>`;
  };
  const ring = (s = 1) => `<g transform="scale(${s})"><ellipse cy="34" rx="34" ry="37" fill="none" stroke="#e9a91e" stroke-width="9"/><path d="M-24 8A34 37 0 0 0 -30 52" fill="none" stroke="#ffe08a" stroke-width="4" stroke-linecap="round"/><path fill="#c98a12" d="M-12 -4H12L8 6H-8Z"/><path fill="#d8f6ff" d="M-27 -26L-15 -42H15L27 -26L0 2Z"/><path fill="#fff" d="M-27 -26L-15 -42L-9 -26ZM0 -42L-9 -26H9Z"/><path fill="#8fd9f0" d="M27 -26L0 2L9 -26ZM15 -42L27 -26H9Z"/></g>`;
  const rays = (n, r, fill, o) => `<g class="turn" fill="${fill}" opacity="${o}">${many(n, i => `<path transform="rotate(${i * 360 / n})" d="M0 0L${-r * .11} ${-r}H${r * .11}Z"/>`)}</g>`;

  const S = [];

  /* ---------- 0  the dark room and the cord ---------- */
  S.push({
    id: "intro", bg: "#0a1a2b", ink: "#fff6e4", paper: "#10283f",
    art: () => sky("g0", "#081523", "#143450") + stars(120, 7, -900, 330) + hill(500, 26, "#0b2136", 5) +
      `<defs><radialGradient id="g0b"><stop stop-color="#ffdf8c" stop-opacity=".95"/><stop offset=".35" stop-color="#ffb84a" stop-opacity=".42"/><stop offset="1" stop-color="#ffa030" stop-opacity="0"/></radialGradient></defs>
      <g id="lit" opacity="0"><circle cx="300" cy="180" r="520" fill="url(#g0b)"/><path d="M225 230L20 572H580L375 230Z" fill="#ffd77a" opacity=".2"/><ellipse cx="300" cy="572" rx="280" ry="34" fill="#ffcf6b" opacity=".45"/></g>
      <g id="us" opacity=".13">${him(262, 574, 1.15)}${her(338, 574, 1.15)}</g>
      <path d="M300 -1500V28" stroke="#0b1c2e" stroke-width="5"/>
      <path d="M262 60C262 20 338 20 338 60V84H262Z" fill="#b98524"/><path d="M262 58H338M262 72H338" stroke="#7d5510" stroke-width="5"/><path d="M322 34C334 40 338 50 338 60V84H318Z" fill="#8a6013"/>
      <path id="glass" d="M268 84H332C332 118 384 142 384 196C384 246 346 278 300 278C254 278 216 246 216 196C216 142 268 118 268 84Z" fill="#234866" stroke="#5f86a5" stroke-width="3"/>
      <g id="wire" transform="translate(300 182) scale(.26)"><path d="${HEART}" fill="none" stroke="#7d9bb5" stroke-width="18"/><path d="M-22 -72L-60 -370M22 -72L60 -370" stroke="#7d9bb5" stroke-width="12" fill="none"/></g>
      <path d="M240 178C242 156 256 146 264 136" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".45"/>
      <path id="cord" d="M334 70C420 74 440 90 440 130V300" fill="none" stroke="#f3e3c0" stroke-width="4"/>
      <g id="pull" transform="translate(440 300)"><circle class="ping" r="42" fill="none" stroke="#fff6e4" stroke-width="3"/><g class="nudge" style="--ny:10px"><path transform="translate(0 22) scale(.2)" d="${HEART}" fill="#ff4b63"/><path transform="translate(-9 14) scale(.05)" d="${HEART}" fill="#fff" opacity=".7"/></g></g>`,
    play(S) {
      let y0 = null, y = 0, done = false;
      const set = v => { y = v; S.q("#cord").setAttribute("d", `M334 70C420 74 440 90 440 130V${300 + v}`); at(S.q("#pull"), 440, 300 + v); };
      const on = async () => {
        if (done) return; done = true; Sound.click();
        const flash = v => { S.q("#lit").setAttribute("opacity", v); S.q("#us").setAttribute("opacity", .13 + .87 * v); S.q("#glass").setAttribute("fill", v > .4 ? "#ffe9a8" : "#234866"); S.q("#wire").querySelectorAll("path").forEach(p => p.setAttribute("stroke", v > .4 ? "#ff5a3c" : "#7d9bb5")); };
        S.tween(500, t => set(lerp(110, 0, t)), "spring");
        for (const [v, ms] of [[1, 70], [.1, 130], [.8, 60], [.15, 220]]) { flash(v); await S.wait(ms); }
        S.q(".ping").remove(); Sound.win(); S.tween(700, t => flash(lerp(.3, 1, t)));
        S.burst(300, 200, "spark", 40); S.win();
      };
      S.auto = on;
      S.pointer({
        down: p => { if (near(p, 440, 325, 110)) { y0 = p.y; Sound.tick(); } },
        move: p => { if (y0 !== null && !done) { set(clamp(p.y - y0, 0, 110)); if (y > 88) { y0 = null; on(); } } },
        up: () => { if (y0 !== null && !done) { const v = y; S.tween(400, t => set(lerp(v, 0, t)), "spring"); } y0 = null; }
      });
    }
  });

  /* ---------- 1  first chat ---------- */
  const tower = (x, body, shade, roof, who) => `<g transform="translate(${x} 0)"><path d="M-78 640V236L0 170L78 236V640Z" fill="${body}"/><path d="M40 640V204L78 236V640Z" fill="${shade}"/><path d="M-96 246L0 160L96 246L82 256L0 184L-82 256Z" fill="${roof}"/>
    <rect x="-54" y="288" width="108" height="124" rx="54" fill="#fff4d6"/><g clip-path="url(#win)">${who}</g><rect x="-54" y="288" width="108" height="124" rx="54" fill="none" stroke="${roof}" stroke-width="9"/><rect x="-66" y="406" width="132" height="15" rx="4" fill="${roof}"/>
    <g>${many(6, i => `<circle cx="${-50 + i * 20}" cy="${398 - (i % 2) * 7}" r="9" fill="${["#ff5a5f", "#fff", "#ff8fa3"][i % 3]}"/>`)}</g></g>`;
  S.push({
    id: "chat", bg: "#ffc63a", ink: "#3b1d12", paper: "#ffe9b0", bulb: "#ffd84d",
    art: () => sky("g1", "#ffbf2e", "#ffe9a6") + `<circle cx="300" cy="250" r="210" fill="#fff3c4"/><circle cx="300" cy="250" r="270" fill="#fff3c4" opacity=".35"/>` +
      cloud(40, 60, .8, "#fff8e0") + cloud(760, -40, 1.3, "#fff8e0") + `<defs><clipPath id="win"><rect x="-54" y="288" width="108" height="124" rx="54"/></clipPath></defs>` +
      hill(440, 40, "#f58a4b", 3) + hill(500, 34, "#2f9e8f", 11) + tree(-190, 520, 1.1, "#1f7f74", "#14635c") + tree(300, 520, .62, "#1f7f74", "#14635c") + tree(780, 530, 1.2, "#1f7f74", "#14635c") +
      tower(86, "#ff7f66", "#e2604a", "#7c2233", him(0, 476, 1.05, { arms: "M-18 -99L-24 -78L-8 -74M18 -99L24 -78L8 -74" })) + tower(514, "#6cc5c1", "#48a5a2", "#7c2233", her(0, 466, 1.05, { arms: "M-13 -92L-20 -74L-6 -72M13 -92L20 -74L6 -72" })) +
      hill(580, 22, "#125a58", 23) + `<g>${many(46, i => { const r = seeded(i * 977 + 3); r(); return `<circle cx="${-900 + i * 52 + r() * 30}" cy="${606 + r() * 70}" r="${5 + r() * 6}" fill="${["#ffd84d", "#ff7f66", "#fff4d6"][i % 3]}"/>`; })}</g>
      <path d="M140 330Q300 60 460 330" fill="none" stroke="#7c2233" stroke-width="4" stroke-dasharray="2 14" stroke-linecap="round" opacity=".7"/>
      <path id="trail" d="M140 330Q300 60 460 330" fill="none" stroke="#e63956" stroke-width="6" stroke-linecap="round" pathLength="1" stroke-dasharray="0 2"/>
      <g id="plane"><circle class="ping" r="46" fill="none" stroke="#7c2233" stroke-width="3"/><g transform="scale(1.500)"><path d="M28 0L-24 -20L-12 0Z" fill="#fff"/><path d="M28 0L-24 20L-12 0Z" fill="#ffd9d0"/><path d="M28 0L-12 0L-18 11Z" fill="#e63956"/></g></g>
      <g id="bub" transform="translate(392 262) scale(0)"><path d="M-84 -66H64A24 24 0 0 1 88 -42V-6A24 24 0 0 1 64 18H46L56 46L16 18H-84A24 24 0 0 1 -108 -6V-42A24 24 0 0 1 -84 -66Z" fill="#fff"/><circle cx="-62" cy="-24" r="9" fill="#c9b9ae"/><circle cx="-32" cy="-24" r="9" fill="#c9b9ae"/><circle cx="-2" cy="-24" r="9" fill="#c9b9ae"/><path transform="translate(48 -27) scale(.15)" d="${HEART}" fill="#e63956"/></g>`,
    play(S) {
      let t = 0, want = 0, held = false, done = false; const pl = S.q("#plane");
      const pos = t => ({ x: lerp(lerp(140, 300, t), lerp(300, 460, t), t), y: lerp(lerp(330, 60, t), lerp(60, 330, t), t) });
      const draw = () => { const p = pos(t), q = pos(t + .01); at(pl, p.x, p.y, atan2(q.y - p.y, q.x - p.x) * 57.3); S.q("#trail").setAttribute("stroke-dasharray", `${t} 2`); };
      draw();
      S.auto = () => { want = 1; held = true; };
      S.pointer({
        down: p => { const c = pos(t); if (near(p, c.x, c.y, 100)) { held = true; Sound.brush(); } },
        move: p => { if (held && !done) want = clamp((p.x - 140) / 320); }, up: () => { if (!done && want < 1) { held = false; } }
      });
      let mark = 0;
      S.loop((_, dt) => {
        if (done) return; t += clamp(want - t, -dt * 1.2, dt * 1.2); draw();
        if (t > mark + .14) { mark = t; Sound.step(); }
        if (t > .985) { done = true; pl.style.display = "none"; Sound.pop(); S.tween(700, k => at(S.q("#bub"), 392, 262, 0, k), "spring"); S.burst(460, 300, "heart", 26); S.win(); }
      });
    }
  });

  /* ---------- 2  2:26 PM ---------- */
  S.push({
    id: "clock", bg: "#7fd4cc", ink: "#5a1524", paper: "#eafaf5", bulb: "#ff8a5c",
    art: () => { const r = seeded(31); return sky("g2", "#6fcfca", "#e3f6e4") + cloud(-60, -10, 1, "#fff", .8) + cloud(640, 20, 1, "#fff", .8) +
      many(26, i => { const h = 120 + r() * 250, x = -1500 + i * 150; return x > 60 && x < 460 ? "" : `<rect x="${x}" y="${500 - h}" width="${100 + r() * 40}" height="${h + 20}" fill="${i % 2 ? "#a5dcd4" : "#93d1ca"}"/>`; }) +
      `<path d="M118 520V74H482V520Z" fill="#e8603c"/><path d="M398 520V74H482V520Z" fill="#c4452a"/><path d="M104 54H496V80H104Z" fill="#fff0d2"/><path d="M398 54H496V80H398Z" fill="#ecd3a6"/>
      ${[0, 1].map(k => many(5, i => i === 2 && k > 5 ? "" : `<g transform="translate(${142 + i * 68} ${300 + k * 43})"><rect width="44" height="34" rx="3" fill="${(i + k) % 3 ? "#7c1f2c" : "#ffd98a"}"/><path d="M22 0V34" stroke="#c4452a" stroke-width="3"/></g>`)).join("")}
      <rect x="232" y="412" width="136" height="110" fill="#ffd98a"/><path d="M300 412V520M266 412V520M334 412V520" stroke="#7c1f2c" stroke-width="5"/><path d="M172 386H428L446 418H154Z" fill="#5a1524"/><text x="300" y="410" text-anchor="middle" font-size="23" fill="#ffe9b8" class="sans" font-weight="700">Marriott Springfield</text>
      ${band(518, "#cfe8cf")}${band(530, "#f6e3bd")}${band(588, "#5a6f78")}<path d="M-1900 640H2500" stroke="#f6e3bd" stroke-width="7" stroke-dasharray="60 50"/>
      ${tree(-60, 532, 1, "#3aa08a", "#24806f")}${tree(690, 532, 1.150, "#3aa08a", "#24806f")}${tree(-420, 532, .900, "#3aa08a", "#24806f")}
      <circle cx="306" cy="190" r="106" fill="#8f2c1b"/><circle cx="300" cy="184" r="106" fill="#fff8e6" stroke="#5a1524" stroke-width="11"/>
      ${many(60, i => `<path transform="translate(300 184) rotate(${i * 6})" d="M0 -92V${i % 5 ? -87 : -78}" stroke="#5a1524" stroke-width="${i % 5 ? 2 : 6}"/>`)}
      <path transform="translate(300 184) rotate(156)" d="M0 -98L-9 -116H9Z" fill="#ff3d5f"/>
      <g id="hh" transform="translate(300 184)"><path d="M-6 10L-5 -48L0 -56L5 -48L6 10Z" fill="#5a1524"/></g>
      <g id="mh" transform="translate(300 184)"><path d="M-5 14L-3 -74L0 -84L3 -74L5 14Z" fill="#e63956"/><circle cy="-66" r="17" fill="#e63956" opacity=".25"/><circle class="ping" cy="-66" r="24" fill="none" stroke="#e63956" stroke-width="3"/></g><circle cx="300" cy="184" r="10" fill="#5a1524"/>
      <text id="dig" x="300" y="244" text-anchor="middle" font-size="25" fill="#5a1524">1:30</text>
      <g id="h1">${him(0, 0, 1.050)}</g><g id="h2">${her(0, 0, 1.050, { dress: "#ffb52e", shade: "#dd8c10" })}</g><g id="hrt" transform="translate(300 398) scale(0)"><path d="${HEART}" fill="#ff3d5f"/></g>`; },
    play(S) {
      let m = 90, show = 90, last = null, done = false, tick = 90;
      const draw = () => {
        const h = floor(show / 60), mm = floor(show % 60 + .01); at(S.q("#mh"), 300, 184, show * 6); at(S.q("#hh"), 300, 184, show / 2);
        S.q("#dig").textContent = `${h}:${String(mm).padStart(2, "0")}`;
        const t = (show - 90) / 56, hop = -abs(sin(show * .9)) * 7 * (t < 1 ? 1 : 0);
        at(S.q("#h1"), lerp(28, 266, t), 586 + hop, hop / 2); at(S.q("#h2"), lerp(572, 336, t), 586 + hop, -hop / 2);
      };
      draw();
      S.auto = () => { m = 146; };
      const ang = p => atan2(p.y - 184, p.x - 300) * 180 / PI;
      S.pointer({
        down: p => { if (near(p, 300, 184, 170)) last = ang(p); },
        move: p => { if (last === null || done) return; let d = ang(p) - last; d = ((d + 540) % 360) - 180; last = ang(p); m = clamp(m + d / 6, 90, 146); }, up: () => last = null
      });
      S.loop((_, dt) => {
        if (done) return; show += clamp(m - show, -dt * 60, dt * 34); draw();
        if (abs(show - tick) >= 4) { tick = show; Sound.tick(); if (round(show) % 8 < 4) Sound.step(); }
        if (show > 145.6) { done = true; show = 146; draw(); S.q("#mh .ping").remove(); S.tween(800, k => at(S.q("#hrt"), 301, 444, 0, k * .1), "spring"); S.burst(300, 440, "heart", 36); S.win(); }
      });
    }
  });

  /* ---------- 3  the family's door ---------- */
  S.push({
    id: "door", bg: "#174a58", ink: "#fff1d6", paper: "#123f4c", bulb: "#ffb347",
    art: () => { const w = (x, y, i) => `<g><rect x="${x}" y="${y}" width="72" height="78" rx="3" fill="#17394a"/><rect class="fade lamp" data-i="${i}" x="${x}" y="${y}" width="72" height="78" rx="3" fill="#ffd36b" opacity="0"/><path d="M${x + 36} ${y}V${y + 78}M${x} ${y + 39}H${x + 72}" stroke="#fff1d6" stroke-width="5"/><rect x="${x - 4}" y="${y - 4}" width="80" height="86" rx="4" fill="none" stroke="#fff1d6" stroke-width="7"/><path d="M${x - 24} ${y - 4}h14v86h-14zM${x + 82} ${y - 4}h14v86h-14z" fill="#8f2f3a"/></g>`;
      return sky("g3", "#123a5c", "#ffb074", -260, 560, "#a85a78") + stars(60, 19, -900, 60) + hill(470, 30, "#2b5a5a", 9) + hill(505, 20, "#1c4a48", 14) + tree(-90, 530, 1.150, "#1f5b50", "#13423d") + tree(700, 530, 1.700, "#1f5b50", "#13423d") + tree(-470, 545, .800, "#1f5b50", "#13423d") +
      `<rect x="430" y="74" width="46" height="110" fill="#a3483c"/><rect x="424" y="66" width="58" height="16" fill="#7f3230"/>
      <path d="M62 520V236H538V520Z" fill="#e7b98a"/><path d="M62 520V236H538V262H62Z" fill="#b98560"/>${many(8, i => `<path d="M62 ${290 + i * 30}H538" stroke="#d3a273" stroke-width="3"/>`)}
      <path d="M26 246L300 56L574 246Z" fill="#6b2737"/><path d="M300 56L574 246H420Z" fill="#511b2b"/><circle cx="300" cy="172" r="33" fill="#17394a"/><circle class="fade lamp" data-i="1" cx="300" cy="172" r="33" fill="#ffd36b" opacity="0"/><path d="M300 139V205M267 172H333" stroke="#fff1d6" stroke-width="5"/><circle cx="300" cy="172" r="35" fill="none" stroke="#fff1d6" stroke-width="8"/>
      ${w(112, 318, 0)}${w(416, 318, 0)}
      ${band(518, "#1d5a49")}<path d="M240 520H360L470 900H130Z" fill="#e2c39a"/><path d="M318 520H360L470 900H380Z" fill="#cba77d"/>
      <path class="fade" id="spill" d="M244 512H356L520 900H80Z" fill="#ffdc80" opacity="0"/>
      <rect x="232" y="326" width="136" height="194" fill="#fff1d6"/><rect x="246" y="340" width="108" height="180" fill="#ffd36b"/><g id="in"><path d="M270 520V430M330 520V430" stroke="#f0ae45" stroke-width="0"/><path transform="translate(300 420) scale(.22)" d="${HEART}" fill="#ff6a4d"/></g>
      <g id="leaf"><rect x="246" y="340" width="108" height="180" fill="#c7343f"/><path d="M260 356H294V414H260ZM306 356H340V414H306ZM260 430H294V504H260ZM306 430H340V504H306Z" fill="#9f2331"/><circle cx="342" cy="436" r="6" fill="#ffd36b"/><g transform="translate(300 392)"><circle r="17" fill="none" stroke="#ffd36b" stroke-width="6"/><circle cy="-17" r="6" fill="#ffd36b"/></g></g>
      <g id="hint" transform="translate(300 392)"><circle class="ping" r="42" fill="none" stroke="#fff1d6" stroke-width="4"/></g><g id="rip"></g>
      <rect x="224" y="516" width="152" height="12" fill="#fff1d6"/>
      ${[-200, 540].map(x => many(5, i => `<path d="M${x + i * 34} 562v-54l10 -12l10 12v54z" fill="#fff1d6"/>`) + `<path d="M${x - 8} 520h172v9h-172zM${x - 8} 544h172v9h-172z" fill="#e6cfa4"/>`).join("")}
      <g transform="translate(92 566)"><rect x="-5" y="-62" width="10" height="66" fill="#6b4630"/><path d="M-40 -96A20 20 0 0 1 -20 -116H24A20 20 0 0 1 44 -96V-62H-40Z" fill="#2f86a6"/><path fill="#fff" d="M2 -74C-14 -86 -12 -101 -4 -101C0 -101 2 -97 2 -95C2 -97 4 -101 8 -101C16 -101 18 -86 2 -74Z"/><path d="M44 -100V-122H60V-112H48V-100Z" fill="#ff5a5f"/></g>
      ${him(196, 590, .950)}${her(404, 590, .950, { dress: "#f27c9b", shade: "#d25679" })}`; },
    play(S) {
      let n = 0, busy = false;
      const knock = async () => {
        if (busy || n > 2) return; busy = true; n++; Sound.knock(); Sound.step();
        S.tween(240, t => at(S.q("#leaf"), sin(t * PI * 4) * 4 * (1 - t), 0)); S.burst(300, 392, "spark", 8);
        S.all(`.lamp[data-i="${n - 1}"]`).forEach(e => e.setAttribute("opacity", 1));
        await S.wait(280); busy = false;
        if (n === 3) {
          S.q("#hint").remove(); await S.wait(350); Sound.pop(); S.q("#spill").setAttribute("opacity", ".55");
          await S.tween(900, t => S.q("#leaf").setAttribute("transform", `translate(246 0) scale(${lerp(1, .1, t)} 1) translate(-246 0)`));
          S.burst(300, 430, "heart", 34); S.win();
        }
      };
      S.auto = async () => { while (n < 3) { await knock(); await S.wait(260); } };
      S.pointer({ down: p => { if (p.x > 190 && p.x < 410 && p.y > 290 && p.y < 560) knock(); } });
    }
  });

  /* ---------- 4  Fritti with Divya ---------- */
  S.push({
    id: "pizza", bg: "#c22f22", ink: "#fff0d0", paper: "#a3231a", bulb: "#ff6a4d",
    art: () => { const r = seeded(77), top = (x, y, r2, f) => `<circle cx="${x}" cy="${y}" r="${r2}" fill="${f}"/>`;
      const glass = (x, y) => `<g transform="translate(${x} ${y})"><circle cx="8" cy="10" r="46" opacity=".22"/><circle r="46" fill="#fff0d0" opacity=".45"/><circle r="38" fill="#7c1230"/><path d="M-26 -10A28 28 0 0 1 4 -28" stroke="#ff9aa8" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
      return band(-1500, "#c22f22", 3400) + `<g opacity=".5">${many(14, i => `<rect ${W} y="${-900 + i * 140}" height="5" fill="#a82318"/>`)}</g>` +
      `<g transform="rotate(-9 300 310)"><defs><pattern id="ging" width="56" height="56" patternUnits="userSpaceOnUse"><rect width="56" height="56" fill="#fff0d0"/><rect width="28" height="56" fill="#ef7f63" opacity=".55"/><rect width="56" height="28" fill="#ef7f63" opacity=".55"/></pattern></defs><rect x="28" y="60" width="560" height="560" opacity=".18"/><rect x="16" y="40" width="560" height="560" fill="url(#ging)"/></g>
      <circle cx="312" cy="330" r="252" opacity=".25"/><path d="M300 560L276 720Q300 744 324 720Z" fill="#a8693a"/><circle cx="300" cy="310" r="250" fill="#c98a50"/><circle cx="300" cy="310" r="236" fill="#b87840"/>${many(6, i => `<path d="M${110 + i * 60} ${150 + (i % 2) * 20}V${470 - (i % 3) * 20}" stroke="#a8693a" stroke-width="3"/>`)}
      <defs>${[0, 1, 2].map(i => { const a = (i * 120 - 150) * PI / 180, b = a + 2 * PI / 3; return `<clipPath id="cut${i}"><path d="M300 310L${300 + 420 * cos(a)} ${310 + 420 * sin(a)}L${300 + 520 * cos((a + b) / 2)} ${310 + 520 * sin((a + b) / 2)}L${300 + 420 * cos(b)} ${310 + 420 * sin(b)}Z"/></clipPath>`; }).join("")}
      <g id="pie"><path d="M300 98C410 92 512 190 512 306C516 424 414 524 302 522C186 526 88 428 88 312C84 196 184 94 300 98Z" fill="#e5a451"/>${many(22, i => { const a = i / 22 * 2 * PI; return top(300 + cos(a) * 198, 310 + sin(a) * 198, 5 + r() * 11, i % 3 ? "#c97a2c" : "#7e4318"); })}<circle cx="300" cy="310" r="176" fill="#d63a22"/><circle cx="300" cy="310" r="166" fill="#e44f2d"/>
      ${many(13, () => { const a = r() * 6.28, d = 30 + r() * 110; return `<path transform="translate(${300 + cos(a) * d} ${310 + sin(a) * d}) scale(${.7 + r() * .6})" d="M-30 -4C-34 -28 0 -34 14 -24C36 -20 36 10 20 18C4 32 -30 22 -30 -4Z" fill="#fff2cf"/>`; })}<g id="tops"></g></g></defs>
      <g id="whole"><use href="#pie"/></g><g id="slices"></g>
      ${glass(30, 100)}${glass(566, 96)}${glass(590, 560)}
      <g id="hint"><circle class="ping" cx="300" cy="310" r="60" fill="none" stroke="#fff" stroke-width="5"/></g>`; },
    play(S) {
      const spots = [[230, 220], [380, 240], [300, 330], [210, 370], [390, 390], [300, 180], [160, 290], [440, 310], [290, 440]];
      const bits = [
        `<path d="M0 -30C26 -22 28 14 0 32C-28 14 -26 -22 0 -30Z" fill="#2f8f46"/><path d="M0 -26V28M0 -8L12 -16M0 6L-13 -3" stroke="#1d6a31" stroke-width="3" fill="none"/>`,
        `<circle r="25" fill="#c81f2d"/><circle r="19" fill="#ff6a4d"/><g fill="#ffd98a"><circle cx="-7" cy="-6" r="3.500"/><circle cx="8" cy="-4" r="3.500"/><circle cy="9" r="3.500"/></g>`,
        `<circle r="17" fill="#3a2a44"/><circle r="7" fill="#e44f2d"/><path d="M-10 -7A12 12 0 0 1 0 -12" stroke="#fff" stroke-width="3" fill="none"/>`,
        `<path d="M-24 6C-20 -22 20 -22 24 6L10 4V18H-10V4Z" fill="#f7deb4"/><path d="M-10 4V18H10V4Z" fill="#d9b27c"/>`];
      let n = 0;
      const add = (x, y) => {
        if (n >= 9) return; const g = S.make("g", bits[n % 4]); S.q("#tops").append(g); const rot = n * 67; n++;
        S.tween(420, t => at(g, x, y, rot + (1 - t) * 90, lerp(2.4, 1, t)), "spring"); Sound.pop(); Sound.step(); S.burst(x, y, "flour", 9);
        const h = S.q("#hint"); if (h) h.remove();
        if (n === 9) finish();
      };
      const finish = async () => {
        await S.wait(700); Sound.chomp(); S.q("#whole").remove();
        const names = [["Me", 300, 150], ["Divya", 420, 400], [LOVE.her, 178, 400]].map((v, i) => [v, (i * 120 - 90) * PI / 180]);
        const gs = names.map(([, a], i) => { const g = S.make("g", `<g clip-path="url(#cut${i})"><use href="#pie"/></g>`); S.q("#slices").append(g); return [g, a]; });
        await S.tween(700, t => gs.forEach(([g, a]) => at(g, cos(a) * 26 * t, sin(a) * 26 * t)), "spring");
        for (const [[nm, x, y]] of names) {
          const w = nm.length * 15 + 40, f = S.make("g", `<rect x="${-w / 2 + 4}" y="-20" width="${w}" height="48" rx="6" opacity=".25"/><rect x="${-w / 2}" y="-26" width="${w}" height="48" rx="6" fill="#fff8e6"/><text y="7" text-anchor="middle" font-size="27" fill="#a3231a">${nm}</text>`);
          S.q("#slices").append(f); Sound.pop(); S.tween(420, t => at(f, x, y, lerp(-20, -4, t), t), "spring"); await S.wait(190);
        }
        S.burst(300, 310, "confetti", 44); S.win();
      };
      S.auto = async () => { while (n < 9) { add(...spots[n]); await S.wait(150); } };
      S.pointer({ down: p => { const d = hypot(p.x - 300, p.y - 310); if (d < 270) { const k = min(1, 150 / max(d, 1)); add(300 + (p.x - 300) * k, 310 + (p.y - 310) * k); } } });
    }
  });

  /* ---------- 5  the bite ---------- */
  S.push({
    id: "bite", bg: "#ff6f86", ink: "#4c0719", paper: "#ffd3d6", bulb: "#ff5d7d",
    art: () => band(-1500, "#ff6f86", 3400) + `<g id="rings">${[8.6, 7, 5.600, 4.400, 3.300, 2.400, 1.650].map((s, i) => `<path transform="translate(300 300) scale(${s})" d="${HEART}" fill="${["#ff7d92", "#ff6f86", "#ff8b9d", "#ff7a90", "#ff98a8", "#ff8397", "#ffb0bb"][i]}"/>`).join("")}</g><rect id="heat" ${W} y="-1500" height="3400" fill="#ff1f3d" opacity="0"/>
      <defs><mask id="bm"><rect x="-200" y="-200" width="400" height="400" fill="#fff"/><g id="teeth" fill="#000" style="display:none"><circle cx="150" cy="-86" r="36"/><circle cx="106" cy="-98" r="27"/><circle cx="92" cy="-58" r="26"/><circle cx="108" cy="-20" r="26"/><circle cx="146" cy="-2" r="27"/></g></mask></defs>
      <ellipse id="shade" cx="300" cy="566" rx="120" ry="14" fill="#a3162f" opacity=".35"/>
      <g id="hh" transform="translate(300 300)"><g mask="url(#bm)"><path d="${HEART}" fill="#d9112f"/><path d="M60 -106C110 -112 150 -80 150 -20C150 60 60 110 0 160C70 90 130 20 60 -106Z" fill="#a80823"/><path d="M-112 -30C-114 -62 -92 -82 -66 -80" stroke="#ff9dab" stroke-width="16" stroke-linecap="round" fill="none"/></g>
      <g id="face"><g fill="#ff6b7f" opacity=".85"><ellipse cx="-74" cy="24" rx="20" ry="12"/><ellipse cx="66" cy="24" rx="20" ry="12"/></g>
      <g class="calm" stroke="#33040f" stroke-width="7" stroke-linecap="round" fill="none"><path d="M-58 -4Q-44 -18 -30 -4M24 -4Q38 -18 52 -4M-20 22Q-3 40 14 22"/></g>
      <g class="squeeze" style="display:none" stroke="#33040f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M-60 -16L-34 -4L-60 8M52 -16L26 -4L52 8M-22 30Q-12 20 -3 30T16 30"/></g>
      <g class="shock" style="display:none"><circle cx="-44" cy="-6" r="17" fill="#fff"/><circle cx="38" cy="-6" r="17" fill="#fff"/><circle cx="-41" cy="-8" r="8" fill="#33040f"/><circle cx="41" cy="-8" r="8" fill="#33040f"/><ellipse cx="-3" cy="34" rx="11" ry="14" fill="#33040f"/></g></g>
      <circle id="hold" class="ping" r="150" fill="none" stroke="#fff" stroke-width="6"/></g>`,
    play(S) {
      let k = 0, held = false, done = false, b = 0; const face = c => ["calm", "squeeze", "shock"].forEach(n => S.q("." + n).style.display = n === c ? "" : "none");
      S.auto = () => { held = "auto"; };
      S.pointer({ down: p => { if (near(p, 300, 310, 210)) held = true; }, up: () => { if (held !== "auto") held = false; } });
      S.loop(async (t, dt) => {
        if (done) return; k = clamp(k + (held ? dt / 2.8 : -dt / 1.4));
        S.q("#hold").style.display = held ? "none" : ""; face(k > .35 ? "squeeze" : "calm");
        b += dt * (1 + k * 2.6); if (b > 1) { b = 0; if (held) Sound.beat(); }
        const beat = max(0, 1 - b * 3.2) * (.05 + k * .12), j = k * k * 6;
        at(S.q("#hh"), 300 + sin(t * 61) * j, 300 + cos(t * 53) * j, 0, 1 + beat + k * .12); S.q("#heat").setAttribute("opacity", (k * .5).toFixed(3));
        S.q("#rings").setAttribute("transform", `translate(300 300) scale(${1 + beat * .6}) translate(-300 -300)`);
        if (k >= 1) {
          done = true; face("shock"); S.q("#hold").remove(); S.q("#teeth").style.display = ""; Sound.chomp(); S.burst(420, 230, "crumb", 26); S.burst(300, 300, "heart", 30);
          S.tween(1100, u => { S.q("#heat").setAttribute("opacity", .5 * (1 - u)); }); S.win();
          await S.tween(900, u => at(S.q("#hh"), 300, 300, sin(u * 14) * 12 * (1 - u), lerp(1.3, 1, u)), "spring"); await S.wait(900); face("calm");
        }
      });
    }
  });

  /* ---------- 6  the parcel ---------- */
  const plant = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway" fill="#2f9e6e">${[-52, -28, 0, 28, 52].map((a, i) => `<path transform="rotate(${a})" d="M0 0C-18 -50 -12 -110 0 -140C12 -110 18 -50 0 0Z" fill="${i % 2 ? "#2f9e6e" : "#1f7d56"}"/>`).join("")}</g><path d="M-36 -8H36L27 66H-27Z" fill="#fff0d0"/><path d="M10 -8H36L27 66H6Z" fill="#e6cda0"/></g>`;
  S.push({
    id: "parcel", bg: "#145c4c", ink: "#fff0d0", paper: "#0f4a3d", bulb: "#6ff0c0",
    art: () => band(-1500, "#176553", 3400) + many(28, i => `<rect ${W} y="${-900 + i * 52}" height="4" fill="#0f5042"/>`) +
      `<rect x="136" y="22" width="328" height="520" fill="#fff0d0"/><rect x="160" y="46" width="280" height="496" fill="#f0694e"/><path d="M160 46H440V66H160Z" fill="#c94a35"/><path d="M186 86H288V262H186ZM312 86H414V262H312Z" fill="#d6523a"/><path d="M196 96H278V252H196ZM322 96H404V252H322Z" fill="#ffe0a0" opacity=".55"/><circle cx="416" cy="312" r="11" fill="#ffd36b"/>
      <g transform="translate(528 130)"><path d="M-6 -36H20V6H-6Z" fill="#0b3a30"/><path d="M-22 6H36L26 70H-12Z" fill="#ffe08a"/></g>` + band(500, "#d9c3a0") + band(536, "#b99a72") + `<ellipse cx="300" cy="566" rx="330" ry="30" fill="#7c2f3a"/><ellipse cx="300" cy="566" rx="300" ry="22" fill="none" stroke="#ffd36b" stroke-width="4"/>` +
      plant(26, 500, 1.150) + plant(580, 500, 1.150) + plant(-380, 500, 1.400) +
      `<path d="M96 576H512L552 588H130Z" opacity=".2"/><path id="inside" d="M140 332H460L500 404H100Z" fill="#4d2c14"/>
      <g id="gem" transform="translate(300 400)" style="display:none"><g id="ray"><defs><radialGradient id="g6r" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="330"><stop stop-color="#ffe9a8" stop-opacity=".8"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient></defs>${rays(14, 330, "url(#g6r)", .8)}</g><circle r="130" fill="#ffe9a8" opacity=".35"/><g transform="translate(0 40)"><path d="M-66 0H66L58 62H-58Z" fill="#7c1230"/><path d="M-66 0L-58 -76H58L66 0Z" fill="#a31a41"/><path d="M-50 -4L-44 -64H44L50 -4Z" fill="#fff0d0"/><rect x="-66" y="-6" width="132" height="14" fill="#5a0a22"/></g><g transform="translate(0 -4)">${ring(.950)}</g></g>
      <path id="fb" d="M140 332H460L480 368H120Z" fill="#dcaa72"/><path id="ff" d="M120 368H480L500 404H100Z" fill="#d19a60"/>
      <path d="M100 404H500V574H100Z" fill="#c1854a"/><path d="M400 404H500V574H400Z" fill="#a66c36"/><g transform="translate(126 432)"><rect width="190" height="104" fill="#fff8e6"/><path d="M0 0H190V24H0Z" fill="#e63956"/><text class="sans" x="12" y="17" font-size="14" font-weight="700" fill="#fff">Do not tell ${LOVE.her}</text><text class="hand" x="12" y="54" font-size="25" fill="#33201a">To: ${LOVE.him}</text><path d="${many(30, i => `M${12 + i * 5.500} 70V92`)}" stroke="#33201a" stroke-width="2.500"/></g>
      <g transform="translate(410 484)" stroke="#5a3414" stroke-width="5" fill="none" stroke-linejoin="round"><path d="M10 -24H46C46 -4 38 4 28 6C18 4 10 -4 10 -24ZM28 6V26M14 26H42"/></g>
      <path id="tape" fill="#f8e7b8"/><g id="curl"><circle r="19" fill="#e8cf8c"/><circle r="11" fill="#f8e7b8"/><circle r="4" fill="#c1a35c"/><circle class="ping" r="38" fill="none" stroke="#fff" stroke-width="4"/></g>`,
    play(S) {
      let t = 0, held = false, done = false, m = 0;
      const draw = () => { const x = lerp(118, 482, t); S.q("#tape").setAttribute("d", `M${x} 358H482V380H${x}Z`); at(S.q("#curl"), x, 366, t * 900); };
      draw();
      const open = async () => {
        if (done) return; done = true; Sound.thud(); S.q("#tape").remove(); S.q("#curl").remove(); const g = S.q("#gem");
        await S.tween(380, k => { S.q("#fb").setAttribute("d", `M140 332H460L${lerp(480, 490, k)} ${lerp(368, 282, k)}H${lerp(120, 110, k)}Z`); S.q("#ff").setAttribute("d", `M${lerp(120, 84, k)} ${lerp(368, 452, k)}H${lerp(480, 516, k)}L500 404H100Z`); });
        const front = S.q("#ff"); front.parentNode.append(front); g.style.display = ""; Sound.whoosh();
        S.tween(1300, k => at(g, 300, lerp(420, 210, k), 0, lerp(.5, 1.150, k)), "spring"); await S.wait(700); S.burst(300, 180, "spark", 50); S.win();
      };
      S.auto = async () => { await S.tween(800, k => { t = k; draw(); }); open(); };
      S.pointer({
        down: p => { if (near(p, lerp(118, 482, t), 366, 90)) held = true; }, up: () => held = false,
        move: p => { if (!held || done) return; const v = clamp((p.x - 118) / 364); if (v > t) { t = min(v, t + .12); if (t - m > .05) { m = t; Sound.rip(); if (round(t * 20) % 3 === 0) Sound.step(); } draw(); if (t > .97) open(); } }
      });
    }
  });

  /* ---------- 7  the courthouse ---------- */
  S.push({
    id: "sign", bg: "#ffb184", ink: "#521a2e", paper: "#ffe8d2", bulb: "#ffb184",
    art: () => sky("g7", "#ff9f73", "#ffe6c4", -500, 420) + cloud(-70, 10, 1, "#fff3e0", .8) + cloud(700, -60, 1.300, "#fff3e0", .8) + hill(400, 24, "#e98a6a", 8) + hill(430, 16, "#5c9a72", 12) +
      `<g><path d="M262 90H338V20H262Z" fill="#fff6e4"/><path d="M314 20H338V90H314Z" fill="#e8d3b5"/><path d="M252 22C258 -44 342 -44 348 22Z" fill="#3f8f86"/><path d="M310 -28C332 -22 346 -4 348 22H318Z" fill="#2b6f69"/><path d="M300 -30V-72" stroke="#521a2e" stroke-width="4"/><path class="sway" d="M302 -72H336L328 -62L336 -52H302Z" fill="#e63956"/><circle cx="300" cy="55" r="22" fill="#fff" stroke="#521a2e" stroke-width="5"/><path d="M300 55V41M300 55L309 60" stroke="#521a2e" stroke-width="4" stroke-linecap="round"/>
      <path d="M40 440V128H560V440Z" fill="#c4553f"/><path d="M440 440V128H560V440Z" fill="#a03e30"/><path d="M28 112H572V134H28Z" fill="#fff6e4"/>${[64, 122, 440, 498].map(x => `<rect x="${x}" y="160" width="38" height="66" rx="19" fill="#521a2e"/><rect x="${x + 5}" y="166" width="28" height="54" rx="14" fill="#ffe0a0"/>`).join("")}<path d="M172 146L300 82L428 146Z" fill="#fff6e4"/><path d="M200 138L300 90L400 138Z" fill="#ecd5b4"/>${[190, 246, 334, 390].map(x => `<rect x="${x - 2}" y="146" width="26" height="290" fill="#fff6e4"/><rect x="${x + 14}" y="146" width="10" height="290" fill="#e0c6a0"/>`).join("")}</g>` +
      band(446, "#6fae7c") + [[-76, 490, 1.05], [730, 480, 1.3], [-330, 540, .86], [1000, 500, 1.4], [-560, 520, .7]].map(([x, y, s]) => tree(x, y, s, "#4d9a63", "#357a4c") + [[-34, -150], [2, -164], [34, -136], [-46, -100], [-8, -112], [28, -92], [-14, -70]].map(([a, b]) => `<circle cx="${x + a * s}" cy="${y + b * s}" r="${10 * s}" fill="#ff8a4c"/>`).join("")).join("") +
      `<g transform="rotate(-2 300 420)"><path d="M34 258H584V604H34Z" opacity=".2"/><path d="M22 244H572V592H22Z" fill="#fffaf0"/><path d="M36 258H558V578H36Z" fill="none" stroke="#e8a08a" stroke-width="3"/><text x="297" y="302" text-anchor="middle" font-size="35" fill="#521a2e">Marriage registration</text>
      <path d="M70 384H350" stroke="#521a2e" stroke-width="3"/><text class="hand" x="82" y="374" font-size="46" fill="#1c4f9c">${LOVE.him}</text><text class="sans" x="70" y="406" font-size="17" fill="#8a5a5f">Him</text>
      <path d="M70 536H524" stroke="#521a2e" stroke-width="3"/><path d="M70 508L84 526M84 508L70 526" stroke="#e63956" stroke-width="5" stroke-linecap="round"/><text class="sans" x="70" y="561" font-size="17" fill="#8a5a5f">Her</text></g>
      <g id="ink" fill="none" stroke="#1c4f9c" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"></g><g id="pen"><g class="nudge" style="--nx:14px;--ny:-8px"><path d="M0 0L10 -26L70 -96L86 -82L26 -14Z" fill="#521a2e"/><path d="M0 0L10 -26L26 -14Z" fill="#ffd36b"/></g></g>
      <g id="stamp" style="display:none" fill="none" stroke="#d6283f"><circle r="62" stroke-width="6"/><circle r="52" stroke-width="2.500"/><text class="sans" text-anchor="middle" y="-14" font-size="14" font-weight="700" fill="#d6283f" stroke="none">Peach County</text><text text-anchor="middle" y="13" font-size="25" fill="#d6283f" stroke="none">July 16</text><path transform="translate(0 31) scale(.075)" d="${HEART}" fill="#d6283f" stroke="none"/></g>`,
    play(S) {
      const strokes = []; let cur = null, len = 0, idle = 0, done = false; at(S.q("#pen"), 110, 520);
      const finish = async () => {
        if (done) return; done = true; if (strokes.length) S.keep("sig", strokes); const st = S.q("#stamp"); st.style.display = ""; S.q("#pen").remove();
        await S.tween(260, t => at(st, 462, 366, -14, lerp(3, 1, t * t))); Sound.thud(); S.burst(462, 366, "confetti", 40); S.shake(); S.win();
      };
      S.auto = () => { if (!strokes.length) S.q("#ink").insertAdjacentHTML("beforeend", `<text class="hand" x="120" y="518" font-size="66" fill="#1c4f9c" stroke="none">${LOVE.her}</text>`); finish(); };
      S.pointer({
        down: p => { if (done || p.y < 230) return; cur = [[round(p.x), round(p.y)]]; strokes.push(cur); cur.el = S.make("path", ""); S.q("#ink").append(cur.el); idle = 0; },
        move: p => { if (!cur || done) return; const l = cur[cur.length - 1], d = hypot(p.x - l[0], p.y - l[1]); if (d < 2.5) return; cur.push([round(p.x), round(p.y)]); len += d; if (floor(len / 90) > floor((len - d) / 90)) Sound.tick(); cur.el.setAttribute("d", "M" + cur.map(a => a.join(" ")).join("L")); at(S.q("#pen"), p.x, p.y); S.q("#pen .nudge")?.classList.remove("nudge"); },
        up: () => { cur = null; idle = 0; }
      });
      S.loop((_, dt) => { if (!done && !cur && len > 260 && (idle += dt) > 1.5) finish(); });
    }
  });

  /* ---------- 8  the beach ---------- */
  const grass = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway" fill="none" stroke-linecap="round" stroke-width="5">${many(9, i => `<path d="M${i * 6 - 24} 0Q${i * 9 - 36} -50 ${i * 18 - 74} ${-84 - (i % 3) * 16}" stroke="${i % 2 ? "#7a8f4a" : "#5d7338"}"/>`)}</g></g>`;
  S.push({
    id: "beach", bg: "#ff8a6b", ink: "#4a1033", paper: "#ffe3c2", bulb: "#ff9d5c",
    art: () => sky("g8", "#ff7f6e", "#ffdc9c", -420, 320) + `<circle cx="300" cy="262" r="112" fill="#fff1bd"/><circle cx="300" cy="262" r="168" fill="#fff1bd" opacity=".28"/><circle cx="300" cy="262" r="236" fill="#fff1bd" opacity=".18"/>` +
      `<g fill="#ff9d84" opacity=".75"><path d="M-900 120H-240C-200 120 -200 146 -240 146H-900ZM560 80H1400V104H560C528 104 528 80 560 80ZM470 150H820C846 150 846 168 820 168H470C450 168 450 150 470 150Z"/></g>` +
      band(284, "#6cc7c0") + `<path d="M210 284H390L430 380H170Z" fill="#fff1bd" opacity=".6"/><g stroke="#c8f0e6" stroke-width="4" stroke-linecap="round" opacity=".8">${many(34, i => { const r = seeded(i * 71 + 9); r(); const x = -900 + r() * 2400; return `<path d="M${x} ${300 + r() * 62}h${30 + r() * 80}"/>`; })}</g>` +
      `<path d="M-1900 292L-60 288C40 270 90 268 150 288Z" fill="#6f7f4f"/><path d="M60 278L68 96H92L100 278Z" fill="#b8402f"/><path d="M82 96H92L100 278H86Z" fill="#8c2a22"/><rect x="60" y="86" width="40" height="11" fill="#3a1420"/><rect x="69" y="62" width="22" height="25" fill="#ffe9a8"/><path d="M64 62H96L80 42Z" fill="#3a1420"/>
      <g class="fade" id="beam" opacity="0" fill="#fff6cf"><path d="M80 74L-1200 -40V150Z" opacity=".35"/><path d="M80 74L1400 -20V130Z" opacity=".35"/></g>
      <path class="drift" d="M-1900 380C-1400 350 -1000 396 -600 372C-200 352 100 392 400 370C800 350 1200 396 2700 372V460H-1900Z" fill="#e8f7ea"/>` +
      `<path d="M-1900 396C-900 372 -300 410 300 392C900 376 1600 412 2500 390V1900H-1900Z" fill="#f2c988"/><path d="M-1900 420C-900 396 -300 430 300 414C900 400 1600 430 2500 412V1900H-1900Z" fill="#eebb73"/>` +
      `<g text-anchor="middle" class="msg"><g fill="#ffdfa8" transform="translate(2 4)"><text class="hand" x="230" y="480" font-size="82">Will you</text><text class="hand" x="272" y="566" font-size="92">marry me?</text></g><g fill="#a4602c"><text class="hand" x="230" y="480" font-size="82">Will you</text><text class="hand" x="272" y="566" font-size="92">marry me?</text></g></g>` +
      `<defs><mask id="sm" maskUnits="userSpaceOnUse" x="-100" y="340" width="800" height="320"><rect x="-100" y="340" width="800" height="320" fill="#fff"/><path id="wipe" fill="none" stroke="#000" stroke-width="86" stroke-linecap="round" stroke-linejoin="round"/></mask></defs><g id="cover" mask="url(#sm)"><path d="M6 500C-8 430 70 404 170 412C260 398 420 402 500 424C580 440 600 520 540 566C470 604 380 588 290 598C180 606 20 596 6 500Z" fill="#dc9f56"/><g fill="none" stroke="#c98a42" stroke-width="5" stroke-linecap="round"><path d="M50 462C130 442 180 474 260 456S430 446 520 474M40 510C130 492 200 524 290 504S470 500 540 518M80 556C160 540 230 570 320 552S450 552 500 562"/></g><g transform="translate(120 500) rotate(-16)"><path d="M0 -26L8 -8L27 -7L12 5L17 24L0 13L-17 24L-12 5L-27 -7L-8 -8Z" fill="#ff7b54"/></g><g transform="translate(440 530)"><path d="M0 18C-34 14 -30 -20 0 -22C30 -20 34 14 0 18Z" fill="#fff0dc"/><path d="M0 16V-20M0 16L-15 -14M0 16L15 -14" stroke="#e8a08a" stroke-width="3"/></g></g>` +
      `<g id="man1">${him(500, 474, .900, { shirt: "#fff6e4", shade: "#e3cfae" })}</g><g id="man2" style="display:none">${him(494, 474, .900, { kneel: 1, shirt: "#fff6e4", shade: "#e3cfae", arms: "M-18 -99L-20 -80L4 -78M18 -99L32 -88L44 -92" })}<g transform="translate(536 398)"><g>${ring(.200)}</g></g></g>${her(566, 474, .900, { dress: "#e63956" })}` + grass(-60, 470, 1.200) + grass(690, 560, 1.300) + grass(-250, 560, 1.400) + grass(980, 500, 1.600),
    play(S) {
      const cells = new Set(), all = []; for (let x = 60; x <= 500; x += 40) for (let y = 440; y <= 570; y += 32) all.push([x, y]);
      let d = "", held = false, done = false, n = 0;
      const ask = async () => {
        if (done) return; done = true; const c = S.q("#cover"); await S.tween(600, t => c.setAttribute("opacity", 1 - t)); c.remove();
        S.q("#man1").remove(); S.q("#man2").style.display = ""; Sound.win(); S.burst(536, 390, "spark", 30);
        S.words({ ask: `${LOVE.her}, will you marry me?`, how: "" });
        const yes = () => { S.q("#beam").setAttribute("opacity", 1); Sound.boom(); for (let i = 0; i < 5; i++) setTimeout(() => S.burst(60 + i * 120, 240 - (i % 2) * 90, i % 2 ? "petal" : "heart", 26), i * 160); S.win(); };
        S.choose([["Yes", yes], ["Also yes", yes]]);
      };
      S.auto = ask;
      const rub = p => { if (done) return; d += (d ? "L" : "M") + round(p.x) + " " + round(p.y); if (!/L/.test(d)) d += `L${round(p.x) + 1} ${round(p.y)}`; S.q("#wipe").setAttribute("d", d);
        if (++n % 6 === 0) { Sound.brush(); S.burst(p.x, p.y, "sand", 5); } if (n % 24 === 0) Sound.step();
        for (const [x, y] of all) if (near(p, x, y, 44)) cells.add(x + "," + y); if (cells.size > all.length * .78) ask(); };
      S.pointer({ down: p => { held = true; if (d) d += `M${round(p.x)} ${round(p.y)}`; rub(p); }, move: p => held && rub(p), up: () => held = false });
    }
  });

  /* ---------- 9  the ride ---------- */
  const palm = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-8 0C-2 -80 8 -140 22 -200L34 -198C24 -130 14 -70 12 0Z" fill="#9a6a45"/><g transform="translate(28 -200)"><g class="sway">${[-160, -120, -60, -20, 20].map((a, i) => `<path transform="rotate(${a})" d="M0 0C40 -34 86 -28 118 10C80 -4 40 2 0 0Z" fill="${i % 2 ? "#1c9a63" : "#137a4d"}"/>`).join("")}</g></g></g>`;
  const TRACK = "M-1900 540H-60C0 540 26 500 46 440L124 176C146 104 206 104 226 176L284 430C300 500 330 536 380 536H404C590 536 596 270 462 270C330 270 336 536 524 536H640C720 536 740 440 820 440S920 536 1010 536H2500";
  S.push({
    id: "ride", bg: "#16b4e4", ink: "#3a0a3f", paper: "#d5f5ff", bulb: "#3fe0ff",
    art: () => { const r = seeded(5); return sky("g9", "#12aee2", "#c4f1f5") + `<circle cx="470" cy="40" r="66" fill="#fff2a8"/>` + cloud(20, 90, 1, "#fff", .9) + cloud(-150, -40, .8, "#fff", .9) + cloud(880, 120, 1.400, "#fff", .9) +
      `<g fill="#7fd4e4">${many(16, i => { const x = -1100 + i * 170, h = 80 + r() * 130; return i % 3 ? `<path d="M${x} 560V${520 - h}L${x + 45} ${470 - h}L${x + 90} ${520 - h}V560Z"/>` : `<path d="M${x} 560V${500 - h}A60 60 0 0 1 ${x + 120} ${500 - h}V560Z"/>`; })}</g>` + hill(545, 10, "#39c07f", 4) +
      many(9, i => { const x = -760 + i * 210; return i % 2 ? "" : `<g transform="translate(${x} 560)"><path d="M-60 0V-46H60V0Z" fill="#fff6e4"/><path d="M-74 -46L0 -104L74 -46Z" fill="#ffcf3f"/><path d="M-26 -46L0 -104L26 -46Z" fill="#f4386b"/></g>`; }) +
      `<g id="sup" stroke="#fff" stroke-width="7"></g><path d="${TRACK}" fill="none" stroke="#a30f56" stroke-width="20" transform="translate(4 7)"/><path id="track" d="${TRACK}" fill="none" stroke="#f4246e" stroke-width="15"/><path d="${TRACK}" fill="none" stroke="#ffd1df" stroke-width="4"/>` +
      `<defs><clipPath id="top"><rect x="-70" y="-190" width="140" height="122"/></clipPath></defs><g id="cars"></g>` + band(562, "#1fa56a") + palm(-90, 580, 1.200) + palm(700, 590, 1.300) + palm(-400, 600, .950) + `<g>${many(40, i => `<circle cx="${-900 + i * 62}" cy="${584 + (i * 37) % 60}" r="${8 + i % 5}" fill="${["#ffcf3f", "#f4246e", "#fff"][i % 3]}"/>`)}</g>
      <g id="hint" transform="translate(300 330)"><circle class="ping" r="64" fill="none" stroke="#fff" stroke-width="6"/></g>`; },
    play(S) {
      const tr = S.q("#track"), L = tr.getTotalLength(), cars = []; let crest = 0, best = 1e9, pts = [];
      for (let l = 1800; l < L; l += 6) { const p = tr.getPointAtLength(l); if (p.x < 320 && p.y < best) { best = p.y; crest = l; } pts.push([l, p.x, p.y]); }
      const posts = []; for (let x = -40; x < 300; x += 42) { const q = pts.find(a => a[1] >= x); if (q && q[2] < 530) posts.push(`M${q[1]} ${q[2]}V570`); }
      [820].forEach(x => { const q = pts.find(a => a[1] >= x); posts.push(`M${x} ${q[2]}V570`); }); S.q("#sup").innerHTML = `<path d="${posts.join("")}M380 536V570M462 270V570M640 536V570M524 536V570M46 440L100 440M80 330L262 330M112 220L240 220"/>`;
      const bust = (h, x) => h ? `<g transform="translate(${x} 24) scale(.62)" clip-path="url(#top)">${him(0, 0, 1, { arms: "M-18 -99L-28 -122L-26 -146M18 -99L28 -122L26 -146" })}</g>` : `<g transform="translate(${x} 22) scale(.62)" clip-path="url(#top)">${her(0, 0, 1, { dress: "#ffcf3f", shade: "#e0a51c", arms: "M-13 -92L-26 -114L-24 -138M13 -92L26 -114L24 -138" })}</g>`;
      for (let i = 0; i < 3; i++) { const g = S.make("g", `<g transform="translate(0 -14)">${i === 0 ? bust(1, -13) + bust(0, 16) : ""}<path d="M-36 -22H28C42 -18 44 0 38 8H-36Z" fill="${i ? "#6c2bd9" : "#3a0a3f"}"/><path d="M-36 -8H42L38 8H-36Z" fill="#ffcf3f"/><circle cx="-20" cy="9" r="7" fill="#22062a"/><circle cx="20" cy="9" r="7" fill="#22062a"/></g>`); S.q("#cars").prepend(g); cars.push(g); }
      const start = pts.find(a => a[1] > 30)[0]; let s = start, v = 0, held = false, phase = 0, tick = 0, up = 0;
      const draw = () => cars.forEach((g, i) => { const l = clamp(s - i * 84, 0, L - 2), a = tr.getPointAtLength(l), b = tr.getPointAtLength(l + 2); at(g, a.x, a.y, atan2(b.y - a.y, b.x - a.x) * 57.3); });
      draw(); S.auto = () => { held = "auto"; };
      S.pointer({ down: () => { held = true; }, up: () => { if (held !== "auto") held = false; } });
      S.loop((_, dt) => {
        if (phase === 0) {
          S.q("#hint").style.display = held ? "none" : ""; v = held ? min(135, v + dt * 300) : max(-60, v - dt * 260); s = max(start, s + v * dt); if (s === start) v = max(v, 0);
          tick += abs(v) * dt; if (tick > 22) { tick = 0; Sound.tick(); if (v > 0 && ++up % 4 === 0) Sound.step(); }
          if (s >= crest + 8) { phase = 1; v = 90; S.q("#hint").remove(); setTimeout(Sound.whoosh, 250); }
        } else if (phase === 1) {
          const y = tr.getPointAtLength(s).y; v = min(780, max(v + dt * 420, 90 + max(0, y - best) * 1.650)); s += v * dt;
          if (tr.getPointAtLength(s).x > 700 && s > crest + 900) { phase = 2; S.burst(300, 200, "confetti", 70); S.win(); setTimeout(() => { if (S.alive) { phase = 3; } }, 100); }
        } else { s += dt * 300; if (tr.getPointAtLength(min(s, L - 3)).x > 1900) { s = start - 700; phase = 4; } if (phase === 4 && s >= crest) s = crest; }
        if (phase === 4 && s >= crest) { phase = 5; } if (phase === 5) return; draw();
      });
    }
  });

  /* ---------- 10  the wedding ---------- */
  const CX = 300, CY = 190;
  const wedge = (r0, r1, a0, a1) => { const p = (r, a) => `${(CX + r * cos(a)).toFixed(1)} ${(CY + r * sin(a)).toFixed(1)}`; return `M${p(r0, a0)}L${p(r1, a0)}A${r1} ${r1} 0 0 1 ${p(r1, a1)}L${p(r0, a1)}A${r0} ${r0} 0 0 0 ${p(r0, a0)}Z`; };
  S.push({
    id: "church", bg: "#3a0c22", ink: "#ffeccb", paper: "#4c1230", bulb: "#fff0b8",
    art: () => {
      const glass = [], c1 = ["#ff4d5e", "#ffb52e"], c2 = ["#2fa8ff", "#ff7fb0", "#36c98f", "#ffcf4a"];
      for (let i = 0; i < 10; i++) glass.push(`<path class="pane" data-c="${c1[i % 2]}" d="${wedge(66, 122, i * PI / 5 + .04, (i + 1) * PI / 5 - .04)}"/>`);
      for (let i = 0; i < 16; i++) glass.push(`<path class="pane" data-c="${c2[i % 4]}" d="${wedge(130, 184, i * PI / 8 + .025, (i + 1) * PI / 8 - .025)}"/>`);
      return sky("g10", "#2b081a", "#5a1734", -500, 560) + many(12, i => `<path d="M${-1500 + i * 330} 1900V120A110 170 0 0 1 ${-1280 + i * 330} 120V1900Z" fill="#4c1230" opacity=".6"/>`) +
      `<defs><linearGradient id="g10b" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#ffe9b0" stop-opacity="0"/><stop offset=".45" stop-color="#ffe9b0" stop-opacity=".5"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></linearGradient></defs>
      <circle cx="${CX}" cy="${CY}" r="206" fill="#1c0510"/><circle cx="${CX}" cy="${CY}" r="198" fill="#d9a441"/><circle cx="${CX}" cy="${CY}" r="189" fill="#1c0510"/>
      <g id="panes">${glass.join("")}<path class="pane" data-c="#ff2f55" data-heart="1" transform="translate(${CX} ${CY - 6}) scale(.36)" d="${HEART}"/></g>
      ${band(470, "#6b2036")}<path d="M210 470H390L560 1500H40Z" fill="#c22b45"/><path d="M196 470H210L40 1500H-10ZM390 470H404L610 1500H560Z" fill="#d9a441"/>
      <g id="pools" opacity=".85"></g><path id="shaft" d="M130 260L-60 640H660L470 260Z" fill="url(#g10b)" opacity="0"/>
      ${[30, 570, -140, 930].map(x => `<g transform="translate(${x} 480)"><path d="M-5 0V-96H5V0Z" fill="#d9a441"/><ellipse cy="2" rx="24" ry="7" fill="#a87722"/><rect x="-9" y="-134" width="18" height="40" fill="#fff6e4"/><path class="flick" d="M0 -168C12 -152 10 -138 0 -136C-10 -138 -12 -152 0 -168Z" fill="#ffcf4a"/></g>`).join("")}
      <g transform="translate(300 508)">${him(0, 0, .980, { shirt: "#221a2a", shade: "#15101b", pants: "#15101b", tie: `<path d="M-5 -107H5V-101H-5Z" fill="#fff"/><path d="M-8 -78H8V-66H-8Z" fill="#7c1230"/>`, arms: "M-18 -99L-22 -80L-6 -73M18 -99L22 -80L6 -73" })}</g>
      <g id="c1">${him(226, 566, 1.120, { shirt: "#26375c", shade: "#192643", pants: "#192643", tie: `<path d="M-6 -106L0 -98L6 -106V-88L0 -66L-6 -88Z" fill="#fff"/><path d="M-3 -102H3L2 -74H-2Z" fill="#e63956"/>`, arms: "M-18 -99L-25 -80L-22 -64M18 -99L28 -84L44 -74" })}</g>
      <g id="c2">${her(374, 566, 1.120, { long: 1, dress: "#fff6e8", shade: "#ecd3bd", arms: "M-13 -92L-26 -80L-42 -72M13 -92L22 -72L19 -54", extra: `<g fill="#ff7fb0"><circle cx="-10" cy="-136" r="4"/><circle cy="-139" r="4.500"/><circle cx="10" cy="-136" r="4"/></g>` })}</g><g id="joy" transform="translate(300 430) scale(0)"><path d="${HEART}" fill="#ff4d6d"/></g>`; },
    play(S) {
      const panes = S.all(".pane"); let n = 0, held = false;
      panes.forEach((p, i) => { p.setAttribute("fill", p.dataset.c); p.setAttribute("opacity", ".17"); const b = p.getBBox(); p.mid = p.dataset.heart ? [CX, CY] : null; if (!p.mid) { const L = p.getTotalLength(); let x = 0, y = 0; for (let k = 0; k < 12; k++) { const q = p.getPointAtLength(L * k / 12); x += q.x / 12; y += q.y / 12; } p.mid = [x, y]; } });
      const light = p => {
        if (p.on) return; p.on = 1; n++; const i = n; Sound.step(); S.tween(500, t => p.setAttribute("opacity", lerp(.17, 1, t))); S.burst(p.mid[0], p.mid[1], "spark", 5, p.dataset.c);
        const [x, y] = p.mid, e = S.make("ellipse", ""); e.setAttribute("cx", CX + (x - CX) * 1.7); e.setAttribute("cy", 556 + (y - CY) * .22); e.setAttribute("rx", 34); e.setAttribute("ry", 9); e.setAttribute("fill", p.dataset.c); e.setAttribute("opacity", ".5"); S.q("#pools").append(e);
        S.q("#shaft").setAttribute("opacity", (n / panes.length * .9).toFixed(2)); if (i === panes.length) finish();
      };
      const finish = async () => {
        await S.wait(500); Sound.bells(); S.tween(900, t => { at(S.q("#c1"), 16 * t, 0); at(S.q("#c2"), -16 * t, 0); at(S.q("#joy"), 300, 474, 0, t * .085); }, "spring");
        for (let i = 0; i < 9; i++) setTimeout(() => S.alive && S.burst(-60 + (i * 197) % 720, -140, "petal", 16), i * 260); S.win();
      };
      S.auto = async () => { for (const p of panes) { light(p); await S.wait(45); } };
      const sweep = p => panes.forEach(q => near(p, q.mid[0], q.mid[1], q.dataset.heart ? 58 : 36) && light(q));
      S.pointer({ down: p => { held = true; sweep(p); }, move: p => held && sweep(p), up: () => held = false });
    }
  });

  /* ---------- 11  the fair ---------- */
  const tent = (x, y, s, a, b) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-90 0L-76 -74H76L90 0Z" fill="${a}"/><path d="M-54 0L-46 -74H-16L-18 0ZM18 0L16 -74H46L54 0Z" fill="${b}"/><path d="M-90 -70Q-40 -96 0 -160Q40 -96 90 -70Z" fill="${b}"/><path d="M-30 -70Q-14 -100 0 -160Q14 -100 30 -70Z" fill="${a}"/><path d="M0 -160V-184" stroke="#fff" stroke-width="3"/><path class="sway" d="M1 -184H26L18 -176L26 -168H1Z" fill="#ffcf4a"/></g>`;
  S.push({
    id: "fair", bg: "#0d2a52", ink: "#ffeec2", paper: "#12386b", bulb: "#ff9f43",
    art: () => sky("g11", "#081e40", "#2b5a9a", -500, 540) + stars(110, 41, -900, 380) + `<circle cx="-120" cy="-60" r="40" fill="#ffeec2"/><circle cx="-104" cy="-70" r="36" fill="#0c2850"/>` + hill(520, 14, "#0c2446", 6) +
      `<path d="M300 262L190 566M300 262L410 566" stroke="#e8edf5" stroke-width="15" stroke-linecap="round"/><path d="M225 470H375" stroke="#b7c3d6" stroke-width="9"/>
      <g id="wheel"><circle r="206" fill="none" stroke="#e8edf5" stroke-width="7"/><circle r="182" fill="none" stroke="#9fb0ca" stroke-width="4"/><circle r="92" fill="none" stroke="#9fb0ca" stroke-width="4"/>${many(12, i => `<path transform="rotate(${i * 30})" d="M0 0V-206M0 -92L46 -178M0 -92L-46 -178" stroke="#c9d4e4" stroke-width="3.500"/>`)}<g id="bulbs">${many(48, i => `<circle cx="${(206 * cos(i * PI / 24)).toFixed(1)}" cy="${(206 * sin(i * PI / 24)).toFixed(1)}" r="6.500" fill="#1b3a68"/>`)}${many(36, i => `<circle cx="${((60 + (i % 3) * 48) * cos(floor(i / 3) * PI / 6 - PI / 2)).toFixed(1)}" cy="${((60 + (i % 3) * 48) * sin(floor(i / 3) * PI / 6 - PI / 2)).toFixed(1)}" r="5.500" fill="#1b3a68"/>`)}</g></g><g id="cabs"></g><circle cx="300" cy="262" r="26" fill="#e63956"/><path transform="translate(300 258) scale(.09)" d="${HEART}" fill="#fff"/>` +
      band(560, "#16305a") + tent(20, 584, .950, "#e63956", "#fff3dc") + tent(588, 588, 1.050, "#17a398", "#fff3dc") + tent(-280, 590, 1.300, "#ffb52e", "#fff3dc") + tent(880, 590, 1.300, "#e63956", "#fff3dc") + tent(-640, 590, 1.100, "#17a398", "#fff3dc") +
      `<g transform="translate(300 574)"><path d="M-176 -28H176V30H-176Z" fill="#7c1230"/><path d="M-176 -28H176V30H-176Z" fill="none" stroke="#ffcf4a" stroke-width="5"/><text y="13" text-anchor="middle" font-size="31" fill="#ffeec2">Georgia National Fair</text></g>
      <g id="hint" transform="translate(478 162)"><circle class="ping" r="46" fill="none" stroke="#fff" stroke-width="5"/></g>`,
    play(S) {
      const cols = ["#ff5a5f", "#ffcf4a", "#4adede", "#ff8fc0"], bulbs = S.all("#bulbs circle"), cabs = [];
      for (let i = 0; i < 12; i++) { const g = S.make("g", `${i === 0 ? `<g transform="translate(-9 43) scale(.26)">${him(0, 0)}</g><g transform="translate(9 42) scale(.26)">${her(0, 0)}</g>` : ""}<path d="M-23 28H23C22 52 -22 52 -23 28Z" fill="${cols[i % 4]}"/><path d="M-25 26H25V34H-25Z" fill="${cols[(i + 1) % 4]}"/><path d="M-26 8Q0 -18 26 8Z" fill="#fff3dc"/><path d="M-22 6V28M22 6V28" stroke="#fff3dc" stroke-width="3"/>`); S.q("#cabs").append(g); cabs.push(g); }
      let a = 0, v = 0, last = null, sum = 0, lit = 0, done = false; const need = 660;
      const draw = () => { at(S.q("#wheel"), 300, 262, a); cabs.forEach((g, i) => { const q = (a + i * 30 + 90) * PI / 180; at(g, 300 + 206 * cos(q), 262 + 206 * sin(q), clamp(v * .05, -16, 16)); }); };
      draw(); S.auto = () => { S.go = true; };
      const ang = p => atan2(p.y - 262, p.x - 300) * 180 / PI;
      S.pointer({ down: p => { if (hypot(p.x - 300, p.y - 262) < 290) { last = ang(p); S.q("#hint")?.remove(); } }, up: () => last = null,
        move: p => { if (last === null) return; let d = ang(p) - last; d = ((d + 540) % 360) - 180; last = ang(p); if (hypot(p.x - 300, p.y - 262) > 30) v = clamp(lerp(v, d * 32, .35), -420, 420); } });
      let blink = 0;
      S.loop((_, dt) => {
        if (S.go && !done) v = 380; if (done && last === null) v = lerp(v, v < 0 ? -26 : 26, dt); else if (last === null) v *= .5 ** (dt / 1.1); else v *= .5 ** (dt / .25);
        a += v * dt; draw(); sum += abs(v * dt);
        const want = min(bulbs.length, floor(sum / need * bulbs.length));
        while (lit < want) { bulbs[lit].setAttribute("fill", cols[lit % 4]); if (lit % 7 === 0) Sound.step(); lit++; }
        if (done && (blink += dt) > .45) { blink = 0; bulbs.forEach((b, i) => b.setAttribute("fill", cols[(i + floor(sum / 10)) % 4])); }
        if (!done && sum > need) { done = true; Sound.boom(); [[120, -30, "#ffcf4a"], [470, -60, "#ff5a5f"], [300, 60, "#4adede"]].forEach(([x, y, c], i) => setTimeout(() => S.alive && S.burst(x, y, "spark", 60, c), i * 320)); S.win(); }
      });
    }
  });

  /* ---------- 12  the doctor ---------- */
  S.push({
    id: "doctor", bg: "#a9e3d5", ink: "#0d3f46", paper: "#e6faf3", bulb: "#7df0d0",
    art: () => band(-1500, "#a9e3d5", 3400) + band(330, "#83cdbf") + band(322, "#fff", 12) + band(566, "#e0c08e") + band(560, "#fff", 14) +
      `
      <rect x="20" y="66" width="560" height="500" fill="#fff"/><rect x="40" y="86" width="520" height="480" fill="#1c7d7a"/><path d="M40 86H560V104H40Z" fill="#135e5e"/><rect x="66" y="300" width="250" height="240" rx="4" fill="#176c6a"/><rect x="66" y="300" width="250" height="10" fill="#0f5352"/>
      <circle cx="78" cy="276" r="0"/>
      <path d="M62 134H554V262H62Z" opacity=".3"/><path id="plate" d="M54 122H546V250H54Z" fill="#f0bf4c"/><path d="M54 122H546V140H54Z" fill="#ffdf8d"/><path d="M64 132H536V240H64Z" fill="none" stroke="#a8741a" stroke-width="3"/><path id="shine" d="M40 122H90L60 250H10Z" fill="#fff" opacity="0"/>
      <g fill="#a8741a"><circle cx="78" cy="146" r="5"/><circle cx="522" cy="146" r="5"/><circle cx="78" cy="226" r="5"/><circle cx="522" cy="226" r="5"/></g>
      <rect id="slot" x="88" y="152" width="92" height="68" rx="6" fill="#c48f2b" stroke="#8a5c0e" stroke-width="3" stroke-dasharray="8 7"/><text x="194" y="203" font-size="50" fill="#4a2c05" textLength="318" lengthAdjust="spacingAndGlyphs">Neeli Patel</text>
      <g id="bones" transform="translate(442 372)" fill="none" stroke="#fffaf0" stroke-linecap="round" stroke-linejoin="round"><path d="M0 34V170" stroke-width="11" stroke-dasharray="7 11"/><path d="M-34 62Q0 50 34 62M-38 84Q0 70 38 84M-36 106Q0 92 36 106M-28 126Q0 114 28 126" stroke-width="8"/><path d="M-26 164Q0 188 26 164Q0 152 -26 164Z" stroke-width="8" fill="#fffaf0"/><path d="M-18 172L-22 262M18 172L22 262" stroke-width="9"/><path id="al" stroke-width="8" d="M-32 50L-56 96L-46 142"/><path id="ar" stroke-width="8" d="M32 50L56 96L46 142"/>
      <g id="skull"><path d="M-36 -8C-38 -58 38 -58 36 -8C36 6 26 12 22 14V30H-22V14C-26 12 -36 6 -36 -8Z" fill="#fffaf0" stroke="none"/><circle cx="-14" cy="-8" r="9" fill="#135e5e" stroke="none"/><circle cx="14" cy="-8" r="9" fill="#135e5e" stroke="none"/><path d="M0 4L-5 12H5Z" fill="#135e5e" stroke="none"/><path d="M-13 21H13M-7 17V26M0 17V26M7 17V26" stroke="#135e5e" stroke-width="2.500"/></g><g id="cap" style="display:none"><path d="M-54 -52L0 -76L54 -52L0 -28Z" fill="#12323a" stroke="none"/><path d="M-26 -42V-24Q0 -12 26 -24V-42L0 -30Z" fill="#0b2229" stroke="none"/><path d="M0 -52L44 -44V-18" stroke="#f0bf4c" stroke-width="4"/></g></g>
      ${plant(626, 520, 1)}${plant(-120, 520, 1.300)}${plant(960, 520, 1.300)}
      <g id="dr" transform="translate(180 420) rotate(-9)"><circle class="ping" r="70" fill="none" stroke="#fff" stroke-width="5"/><rect x="-42" y="-26" width="92" height="68" rx="6" opacity=".3"/><rect x="-46" y="-34" width="92" height="68" rx="6" fill="#ffd566"/><rect x="-46" y="-34" width="92" height="12" rx="6" fill="#fff0b8"/><text text-anchor="middle" y="17" font-size="48" fill="#4a2c05">Dr.</text></g>`,
    play(S) {
      const g = S.q("#dr"); let x = 180, y = 420, off = null, done = false;
      const snap = async () => {
        if (done) return; done = true; off = null; const x0 = x, y0 = y; S.q("#dr .ping").remove(); await S.tween(260, t => at(g, lerp(x0, 134, t), lerp(y0, 186, t), 0, lerp(1.12, 1, t))); Sound.click(); Sound.thud(); S.shake();
        S.q("#al").setAttribute("d", "M-32 50L-64 20L-54 -34"); S.q("#ar").setAttribute("d", "M32 50L64 20L54 -34"); S.q("#cap").style.display = "";
        const sh = S.q("#shine"); S.tween(900, t => { sh.setAttribute("transform", `translate(${t * 450} 0)`); sh.setAttribute("opacity", .6 * sin(t * PI)); });
        S.burst(134, 186, "spark", 40); S.burst(300, 120, "confetti", 90); S.win();
        S.loop(t => at(S.q("#skull"), 0, 0, sin(t * 7) * 7));
      };
      S.auto = snap;
      S.pointer({ down: p => { if (!done && near(p, x, y, 95)) { off = [p.x - x, p.y - y]; Sound.pop(); } }, move: p => { if (!off) return; x = p.x - off[0]; y = p.y - off[1]; at(g, x, y, -4, 1.12); S.q("#slot").setAttribute("fill", near({ x, y }, 134, 186, 120) ? "#fff0b8" : "#c48f2b"); if (near({ x, y }, 134, 186, 34)) snap(); }, up: () => { if (off && near({ x, y }, 134, 186, 110)) snap(); off = null; } });
    }
  });

  /* ---------- 13  the birthday ---------- */
  S.push({
    id: "cake", bg: "#0d4a50", ink: "#ffe9d2", paper: "#0a3b41", bulb: "#ff8fb8",
    art: () => { const cs = ["#ff5a5f", "#ffcf4a", "#4adede", "#ff8fc0", "#ffcf4a", "#4adede", "#ff5a5f"], r = seeded(12);
      return sky("g13", "#0b4248", "#166a6e", -500, 500) + `<g opacity=".5">${many(60, i => `<circle cx="${-1200 + (i % 15) * 200 + (floor(i / 15) % 2) * 100}" cy="${-500 + floor(i / 15) * 230}" r="8" fill="#23858a"/>`)}</g>` +
      [[-120, 330, "#ff5a5f"], [-30, 190, "#ffcf4a"], [700, 140, "#ff8fc0"], [800, 240, "#4adede"], [1050, 160, "#ffcf4a"]].map(([x, y, c]) => `<path d="M${x} ${y + 60}Q${x + 20} ${y + 190} ${x - 10} 520" stroke="#ffe9d2" stroke-width="2.500" fill="none"/><path d="M${x} ${y + 64}C${x - 60} ${y + 20} ${x - 48} ${y - 62} ${x} ${y - 62}C${x + 48} ${y - 62} ${x + 60} ${y + 20} ${x} ${y + 64}Z" fill="${c}"/><path d="M${x - 24} ${y - 14}Q${x - 24} ${y - 40} ${x - 6} ${y - 44}" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".6"/>`).join("") +
      `<circle id="halo" cx="300" cy="190" r="300" fill="#ffc861" opacity=".16"/>` + band(510, "#7c1f3d") + band(510, "#a83255", 14) +
      `<ellipse cx="312" cy="560" rx="262" ry="30" opacity=".25"/><ellipse cx="300" cy="546" rx="254" ry="28" fill="#fff6e4"/><path d="M268 546H332L352 610H248Z" fill="#ecd8b8"/>
      <path d="M92 376H508V526Q300 566 92 526Z" fill="#ff8fb8"/><path d="M430 376H508V526Q476 536 430 540Z" fill="#e56a99"/><ellipse cx="300" cy="376" rx="208" ry="30" fill="#ffd3e2"/>${drip(300, 376, 208, 30, 9, [58, 92, 50, 80, 104, 54], "#fff6e4")}
      <g fill="#ffcf4a">${many(9, i => `<circle cx="${112 + i * 47}" cy="${524 + sin(i / 8 * PI) * 15}" r="12"/>`)}</g>
      <path d="M156 268H444V378Q300 408 156 378Z" fill="#7a3b26"/><path d="M390 268H444V378Q420 386 390 390Z" fill="#5a2819"/><ellipse cx="300" cy="268" rx="144" ry="22" fill="#94492e"/>${drip(300, 268, 144, 22, 8, [44, 70, 38, 62], "#ff5a7d")}${many(26, i => `<path transform="translate(${170 + r() * 260} ${330 + r() * 40}) rotate(${r() * 180})" d="M-6 0H6" stroke="${cs[i % 7]}" stroke-width="5" stroke-linecap="round"/>`)}
      <g id="candles">${cs.map((c, i) => { const x = 192 + i * 36, y = 262 + (i % 2) * 14 - (i === 3 ? 4 : 0); return `<g transform="translate(${x} ${y})"><rect x="-7" y="-78" width="14" height="82" rx="3" fill="${c}"/><path d="M-7 -60L7 -70M-7 -38L7 -48M-7 -16L7 -26" stroke="#fff" stroke-width="5"/><path d="M0 -78V-88" stroke="#33201a" stroke-width="3"/><g class="flame" data-x="${x}" data-y="${y - 108}"><circle cy="-106" r="34" fill="#ffd76b" opacity=".25"/><path class="flick" style="animation-delay:-${i * .130}s" d="M0 -140C18 -116 16 -92 0 -88C-16 -92 -18 -116 0 -140Z" fill="#ff9f2e"/><path d="M0 -118C8 -106 7 -94 0 -92C-7 -94 -8 -106 0 -118Z" fill="#fff3b8"/></g></g>`; }).join("")}</g>
      <rect class="fade" id="dim" ${W} y="-1500" height="3400" fill="#041d22" opacity="0" pointer-events="none"/><g id="hint" class="nudge" style="--nx:230px"><circle cx="185" cy="152" r="20" fill="none" stroke="#fff" stroke-width="5"/></g>`; },
    play(S) {
      const fl = S.all(".flame"); let left = fl.length, held = false, prev = null;
      const out = f => { if (f.off) return; f.off = 1; f.style.display = "none"; left--; Sound.puff(); Sound.step(); S.burst(+f.dataset.x, +f.dataset.y, "smoke", 7); S.q("#hint")?.remove(); S.q("#dim").setAttribute("opacity", (1 - left / fl.length) * .55); S.q("#halo").setAttribute("opacity", .16 * left / fl.length); if (!left) end(); };
      const end = async () => { await S.wait(900); S.q("#dim").setAttribute("opacity", 0); S.q("#halo").setAttribute("opacity", .22); Sound.boom(); S.burst(0, 300, "confetti", 70); S.burst(600, 300, "confetti", 70); S.burst(300, 200, "heart", 24); S.win(); };
      S.auto = async () => { for (const f of fl) { out(f); await S.wait(130); } };
      const blow = p => { const q = prev || p; for (const f of fl) for (let k = 0; k <= 4; k++) if (near({ x: lerp(q.x, p.x, k / 4), y: lerp(q.y, p.y, k / 4) }, +f.dataset.x, +f.dataset.y, 36)) out(f); prev = p; };
      S.pointer({ down: p => { held = true; prev = null; blow(p); }, move: p => held && blow(p), up: () => held = false });
    }
  });

  /* ---------- 14  the receipt ---------- */
  S.push({
    id: "receipt", bg: "#ff8d78", ink: "#4a0f1e", paper: "#ffe6dc",
    art: () => { const R = LOVE.receipt; let y = 112;
      const row = (a, b, o = "") => { y += 26; return `<text class="sans" x="118" y="${y}" font-size="18" ${o}>${a}</text><text class="sans" x="482" y="${y}" text-anchor="end" font-size="18" ${o || 'font-weight="600"'}>${b}</text>`; };
      const rule = () => { y += 13; return `<path d="M118 ${y}H482" stroke="#4a0f1e" stroke-width="2.500" stroke-dasharray="7 6"/>`; };
      const body = R.lines.map(l => row(...l)).join("") + rule() + row(...R.cash) + rule(); y += 36;
      return band(-1500, "#ff8d78", 3400) + `<g fill="#ff9d89">${many(7, i => `<circle cx="${-900 + i * 420}" cy="${i % 2 ? 60 : 520}" r="170"/>`)}</g>` +
      `<defs><clipPath id="pc"><rect x="60" y="60" width="480" height="1200"/></clipPath></defs><path d="M56 6H544A24 24 0 0 1 568 30V60H32V30A24 24 0 0 1 56 6Z" fill="#8c1f3a"/>
      <g clip-path="url(#pc)"><g id="slip"><path d="M106 40H506V596H106Z" opacity=".18"/><path d="M96 -100H504V586${many(17, i => `L${504 - (i + .5) * 24} ${598}L${504 - (i + 1) * 24} 586`)}Z" fill="#fffaf0"/><g fill="#4a0f1e"><text x="300" y="86" text-anchor="middle" font-size="42">${R.heading}</text><path transform="translate(204 71) scale(.07)" d="${HEART}" fill="#e63956"/><path transform="translate(396 71) scale(.07)" d="${HEART}" fill="#e63956"/><path d="M118 108H482" stroke="#4a0f1e" stroke-width="2.500"/>${body}<text x="118" y="${y}" font-size="21">${R.total[0]}</text><text x="482" y="${y}" text-anchor="end" font-size="25" fill="#d6163a">${R.total[1]}</text></g></g></g>
      <path d="M32 44H568V60A16 16 0 0 1 552 76H506V60H94V76H48A16 16 0 0 1 32 60Z" fill="#6d142c"/><circle cx="522" cy="28" r="7" fill="#7dffb0"/><g id="hint"><g class="nudge" style="--ny:34px"><path d="M280 0V56M258 36L280 60L302 36" transform="translate(20 210)" fill="none" stroke="#4a0f1e" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></g></g>`; },
    play(S) {
      let t = .1, held = null, done = false, k = 2; const draw = () => at(S.q("#slip"), 0, lerp(-530, 24, t)); draw();
      const pull = v => { if (done) return; t = clamp(v, t, 1); draw(); if (floor(t * 20) > k) { k = floor(t * 20); Sound.rip(); Sound.step(); } if (t > .3) S.q("#hint")?.remove(); if (t >= .995) { t = 1; draw(); done = true; Sound.thud(); S.burst(300, 540, "heart", 40); S.win(); } };
      S.auto = () => S.tween(1800, v => pull(max(t, v)));
      S.pointer({ down: p => held = p.y, move: p => { if (held === null) return; if (p.y > held) pull(t + (p.y - held) / 552); held = p.y; }, up: () => held = null });
    }
  });

  /* ---------- 15  fireworks ---------- */
  S.push({
    id: "end", bg: "#071a33", ink: "#fff3d6", paper: "#0d2a4d", cls: "end",
    art: () => sky("g15", "#04101f", "#1d4a78", -900, 600) + stars(150, 88, -1100, 420) + `<g fill="#0a2340">${many(40, i => { const r = seeded(i * 131 + 7); r(); const h = 30 + r() * 90; return `<rect x="${-1600 + i * 100}" y="${540 - h}" width="${50 + r() * 45}" height="${h + 90}"/>`; })}</g><g fill="#ffd36b">${many(70, i => { const r = seeded(i * 57 + 3); r(); return `<rect x="${-1500 + r() * 3800}" y="${500 + r() * 60}" width="5" height="7" opacity="${.4 + r() * .6}"/>`; })}</g>` + hill(590, 14, "#050f1d", 2, 500) +
      him(70, 604, .800, { arms: "M-18 -99L-25 -80L-22 -64M18 -99L28 -84L32 -70" }) + her(114, 604, .800, { arms: "M-13 -92L-20 -78L-26 -66M13 -92L22 -72L19 -54" }),
    play(S) { S.fireworks(); }
  });

  return { list: S, HEART, him, her, clamp, lerp, tree, palm };
})();
