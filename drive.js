/* The trips between memories, and "our map".
   A real map (map.js) lies tilted on the table like a pop-up book. She steers across it
   and it zooms down to the true streets around each address. */
(() => {
  const { list, HEART, him, her, clamp, lerp, tree, palm } = SCENES, M = window.MAP, L = LOVE;
  const { sin, cos, PI, hypot, min, max, atan2, abs, sqrt, log, exp } = Math;
  const Y = lat => -Math.log(Math.tan(PI / 4 + lat * PI / 360)) * 180 / PI;
  const TILT = 40 * PI / 180, CT = cos(TILT), ST = sin(TILT), heart2d = new Path2D(HEART), NEAR = 46000, TOWN = 1600;
  const PLACES = { 2: "spring", 3: "home", 4: "fritti", 7: "court", 8: "dunes", 9: "univ", 10: "church", 11: "fair" }, FROM = { 2: "home", 3: "boston", 4: "home", 7: "boston", 8: "court", 9: "dunes", 10: "univ", 11: "church" }, AIR = [2, 3, 7];

  /* ---- unpack the map ---- */
  const undo = (f, k, ox = 0, oy = 0) => { const p = new Path2D(); let x = f[0], y = f[1], a = 1e9, b = 1e9, c = -1e9, d = -1e9; const see = () => { a = min(a, x); b = min(b, y); c = max(c, x); d = max(d, y); }; p.moveTo(x * k + ox, y * k + oy); see(); for (let i = 2; i < f.length; i += 2) { x += f[i]; y += f[i + 1]; p.lineTo(x * k + ox, y * k + oy); see(); } p.box = [a * k, b * k, c * k, d * k]; return p; };
  const OX = 80, OY = 37, join = (l, k, ox, oy) => { const p = new Path2D(); l.forEach(f => p.addPath(undo(f, k, ox, oy))); return p; };
  const TINT = { FL: 0, GA: 1, AL: 2, SC: 3, NC: 0, TN: 4, VA: 1, KY: 3, WV: 2, MD: 3, DE: 0, PA: 4, NJ: 1, NY: 0, CT: 3, RI: 4, MA: 2, VT: 4, NH: 3, ME: 1, OH: 0, IN: 1, MI: 2, IL: 4, WI: 0, MO: 2, MS: 3, AR: 0, LA: 1 };
  const NAMES = { FL: ["Florida", -81.7, 27.9, 1], GA: ["Georgia", -83.3, 32.75, 1.1], AL: ["Alabama", -86.8, 32.8, .95], SC: ["South Carolina", -80.95, 33.9, .62], NC: ["North Carolina", -79.2, 35.55, .85], TN: ["Tennessee", -86.3, 35.85, .8], VA: ["Virginia", -78.4, 37.5, .9], KY: ["Kentucky", -85.2, 37.5, .85], WV: ["West Virginia", -80.8, 38.7, .5], MD: ["Maryland", -76.95, 39.45, .4], PA: ["Pennsylvania", -77.8, 40.95, .85], NJ: ["New Jersey", -74.5, 40.1, .32], NY: ["New York", -75.4, 42.95, .95], CT: ["Connecticut", -72.7, 41.6, .3], MA: ["Massachusetts", -72.0, 42.42, .34], VT: ["Vermont", -72.7, 44.1, .38], NH: ["New Hampshire", -71.55, 43.6, .28], ME: ["Maine", -69.2, 45.3, .95], OH: ["Ohio", -82.8, 40.4, 1], IN: ["Indiana", -86.2, 40, .8], MI: ["Michigan", -84.7, 43.4, .7], IL: ["Illinois", -89.2, 40, .8], MS: ["Mississippi", -89.7, 32.8, .7], LA: ["Louisiana", -92.3, 31, .8], AR: ["Arkansas", -92.4, 34.8, .9] };
  const FULL = Object.fromEntries(Object.entries({ FL: "Florida", GA: "Georgia", AL: "Alabama", SC: "South Carolina", NC: "North Carolina", TN: "Tennessee", VA: "Virginia", KY: "Kentucky", WV: "West Virginia", MD: "Maryland", DE: "Delaware", PA: "Pennsylvania", NJ: "New Jersey", NY: "New York", CT: "Connecticut", RI: "Rhode Island", MA: "Massachusetts", VT: "Vermont", NH: "New Hampshire", ME: "Maine", OH: "Ohio", IN: "Indiana", MI: "Michigan", IL: "Illinois", WI: "Wisconsin", MO: "Missouri", MS: "Mississippi", AR: "Arkansas", LA: "Louisiana" }).map(([a, b]) => [b, a]));
  let world = null;
  const unpack = () => world || (world = {
    states: M.states.map(([n, rings], i) => { const p = join(rings, .001, OX, OY), b = rings.map(r => undo(r, .001).box); p.name = n; p.tint = TINT[FULL[n]] ?? i % 5; p.box = [min(...b.map(v => v[0])), min(...b.map(v => v[1])), max(...b.map(v => v[2])), max(...b.map(v => v[3]))]; return p; }),
    other: join(M.other, .001, OX, OY), local: {}
  });
  const mapped = k => !!M.streets[k], local = k => { const w = unpack(); return w.local[k] || (w.local[k] = { r: M.streets[k].r.map(l => join(l, 1)), w: join(M.streets[k].w, 1), p: join(M.streets[k].p, 1), b: join(M.streets[k].b, 1) }); };

  /* ---- pop-up pieces, drawn once and kept ---- */
  const art = {};
  const piece = (name, w, h, inner) => { const a = art[name] = { w, h, c: null }, im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = w * 2; c.height = h * 2; c.getContext("2d").drawImage(im, 0, 0, w * 2, h * 2); a.c = c; }; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="${-w / 2} ${-h} ${w} ${h}">${inner}</svg>`); };
  const many = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
  const load = () => {
    if (art.pine) return;
    piece("pine", 60, 84, `<rect x="-4" y="-16" width="8" height="16" fill="#5b3a29"/><path fill="#1f7f63" d="M0 -82L20 -48H12L26 -14H-26L-12 -48H-20Z"/><path fill="#14604b" d="M0 -82L20 -48H12L26 -14H4Z"/>`);
    piece("oak", 90, 100, tree(0, 0, .5, "#3f9e5c", "#2a7a45"));
    piece("palm", 130, 130, palm(-8, 0, .52));
    piece("peach", 70, 76, `<path fill="#ff9a5c" d="M0 -8C-30 -8 -34 -54 -4 -56C28 -62 38 -8 0 -8Z"/><path fill="#ff6f61" d="M0 -8C38 -8 28 -62 -4 -56C12 -44 12 -22 0 -8Z"/><path fill="#2f9e5a" d="M-2 -56C4 -74 24 -74 30 -66C22 -56 8 -54 -2 -56Z"/><path d="M-3 -54L-6 -66" stroke="#5b3a29" stroke-width="4" stroke-linecap="round"/>`);
    piece("orange", 62, 66, `<circle cy="-26" r="24" fill="#ffa021"/><path d="M0 -2A24 24 0 0 0 14 -46A34 34 0 0 1 0 -2Z" fill="#ef7d0c"/><path fill="#2f9e5a" d="M0 -49C6 -64 20 -62 24 -58C18 -48 8 -47 0 -49Z"/>`);
    piece("hills", 130, 74, `<path fill="#7a6fa8" d="M-62 0L-26 -58L6 0Z"/><path fill="#5f558c" d="M-26 -58L6 0H-18Z"/><path fill="#8f84bd" d="M-16 0L24 -70L62 0Z"/><path fill="#6c619b" d="M24 -70L62 0H34Z"/><path fill="#fff" d="M24 -70L35 -50L26 -54L18 -48L13 -51Z"/>`);
    piece("boat", 80, 84, `<path fill="#fff" d="M2 -78V-20H36Z"/><path fill="#ffd0a8" d="M-3 -66V-20H-28Z"/><path fill="#c7343f" d="M-36 -16H38L26 0H-24Z"/>`);
    piece("whale", 110, 74, `<path fill="#2b5f8f" d="M-46 0C-50 -36 -8 -44 16 -26C28 -18 34 -22 36 -34L24 -46C36 -50 42 -44 42 -38C46 -46 54 -46 54 -42C52 -34 46 -32 42 -30C44 -12 34 0 20 0Z"/><path fill="#cfe9f5" d="M-46 0C-46 -10 -34 -8 -16 -4L-6 0Z"/><circle cx="-30" cy="-18" r="3" fill="#0c1b2b"/><path d="M-20 -38V-54M-20 -54Q-32 -66 -36 -54M-20 -54Q-8 -66 -4 -54" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`);
    piece("liberty", 60, 116, `<path fill="#d9b98a" d="M-20 0V-24H20V0ZM-14 -24V-34H14V-24Z"/><path fill="#5fb7a2" d="M-13 -34L-9 -76H9L14 -34Z"/><path fill="#3f9482" d="M2 -76H9L14 -34H4Z"/><circle cy="-84" r="8" fill="#5fb7a2"/><path fill="#5fb7a2" d="M-12 -88L-9 -98L-5 -90L0 -101L5 -90L9 -98L12 -88Z"/><path d="M8 -72L18 -100" stroke="#5fb7a2" stroke-width="6" stroke-linecap="round"/><path fill="#ffc53d" d="M18 -116C26 -106 24 -100 18 -100C12 -100 11 -106 18 -116Z"/>`);
    piece("capitol", 110, 90, `<path fill="#fff6e4" d="M-50 0V-30H50V0Z"/><path fill="#e0cba4" d="M20 0V-30H50V0Z"/><path fill="#fff6e4" d="M-20 -30V-44H20V-30Z"/><path fill="#fff" d="M-20 -44C-20 -76 20 -76 20 -44Z"/><path fill="#e0cba4" d="M6 -67C20 -64 20 -50 20 -44H8Z"/><path d="M0 -68V-84" stroke="#e0cba4" stroke-width="5"/><path d="M-40 -4V-26M-28 -4V-26M-16 -4V-26M-4 -4V-26M8 -4V-26M20 -4V-26M32 -4V-26M42 -4V-26" stroke="#c9ae80" stroke-width="3"/>`);
    piece("rocket", 60, 120, `<path fill="#ffb52e" d="M-9 -20L0 0L9 -20Z"/><path fill="#fff" d="M-14 -22V-74C-14 -92 -6 -104 0 -110C6 -104 14 -92 14 -74V-22Z"/><path fill="#d9dfe8" d="M4 -106C10 -98 14 -86 14 -74V-22H4Z"/><path fill="#e63956" d="M-14 -46L-26 -20H-14ZM14 -46L26 -20H14ZM-9 -94H9L0 -110Z"/><circle cy="-68" r="7" fill="#2fa8ff"/>`);
    piece("gator", 120, 44, `<path fill="#3c8a4a" d="M-56 -6C-30 -14 -20 -30 6 -26C16 -34 26 -30 26 -22L56 -14L54 -6H-56Z"/><path fill="#fff" d="M30 -8L34 -14L38 -8L42 -14L46 -8Z"/><path fill="#2b6b37" d="M-34 -12L-28 -22L-22 -16L-16 -28L-10 -22L-4 -32L2 -26ZM-14 -6V0H-4V-6ZM14 -6V0H24V-6Z"/><circle cx="20" cy="-25" r="4" fill="#fff"/><circle cx="21" cy="-25" r="2" fill="#111"/>`);
    piece("light", 60, 120, `<path fill="#fff" d="M-14 0L-9 -84H9L14 0Z"/><path fill="#1b1b24" d="M-13 -14L12 -32L11 -48L-12 -30ZM-11 -46L10 -64L9 -80L-10 -62Z"/><rect x="-13" y="-88" width="26" height="5" fill="#1b1b24"/><rect x="-8" y="-104" width="16" height="16" fill="#ffe28a"/><path fill="#1b1b24" d="M-11 -104H11L0 -118Z"/>`);
    piece("cloud", 150, 66, `<path fill="#fff" d="M-56 -4C-80 -4 -78 -32 -52 -30C-50 -58 -12 -66 0 -44C16 -64 48 -52 44 -28C74 -32 74 -4 52 -4Z"/>`);
    piece("him", 60, 160, him(0, -2, .96));
    piece("home", 230, 200, `<path fill="#e7b98a" d="M-78 0V-84H78V0Z"/><path fill="#c9966a" d="M44 0V-84H78V0Z"/><rect x="38" y="-158" width="20" height="50" fill="#a3483c"/><path fill="#6b2737" d="M-98 -80L0 -154L98 -80Z"/><path fill="#511b2b" d="M0 -154L98 -80H44Z"/><circle cy="-108" r="12" fill="#ffd36b"/><rect x="-16" y="-56" width="32" height="56" fill="#c7343f"/><circle cx="9" cy="-27" r="3" fill="#ffd36b"/><rect x="-62" y="-58" width="32" height="32" fill="#ffd36b"/><rect x="30" y="-58" width="32" height="32" fill="#ffd36b"/><path d="M-46 -58V-26M-62 -42H-30M46 -58V-26M30 -42H62" stroke="#fff1d6" stroke-width="3"/>`);
    piece("us", 110, 160, him(-24, -2, .96) + her(26, -2, .96));
    // the places themselves, each folding up off the page
    piece("spring", 230, 270, `<path fill="#e8603c" d="M-84 0V-214H70V0Z"/><path fill="#b83f26" d="M36 0V-214H70V0Z"/><path fill="#fff0d2" d="M-94 -230H80V-212H-94Z"/>${many(20, i => `<rect x="${-70 + i % 4 * 26}" y="${-196 + (i / 4 | 0) * 29}" width="17" height="19" fill="${i * 7 % 3 ? "#ffe1a0" : "#7c1f2c"}"/>`)}<path fill="#5a1524" d="M-60 -44H26L38 -28H-72Z"/><rect x="-44" y="-28" width="54" height="28" fill="#ffd98a"/><path d="M-26 -28V0M-8 -28V0" stroke="#7c1f2c" stroke-width="3"/>`);
    piece("fritti", 230, 230, `<path fill="#fff0d0" d="M-100 0V-104H100V0Z"/><path fill="#dcc296" d="M60 0V-104H100V0Z"/><path fill="#7c1f2c" d="M-20 0V-74H18V0Z"/><rect x="-84" y="-72" width="52" height="44" fill="#ffd36b"/><rect x="30" y="-72" width="56" height="44" fill="#ffd36b"/>${many(8, i => `<path fill="${i % 2 ? "#fff" : "#c22f22"}" d="M${-104 + i * 26} -106H${-78 + i * 26}V-84A13 13 0 0 1 ${-104 + i * 26} -84Z"/>`)}<g transform="translate(0 -158)"><circle r="54" fill="#d08a3e"/><circle r="44" fill="#e44f2d"/>${[[-16, -14], [18, -18], [2, 12], [-22, 18], [26, 14]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="9" fill="#fff2cf"/>`).join("")}<path d="M-6 -26C6 -34 16 -26 12 -18C2 -14 -6 -18 -6 -26Z" fill="#2f8f46"/><path d="M0 0L-30 -45M0 0L52 -14M0 0L14 53" stroke="#a83a1c" stroke-width="3"/></g>`);
    piece("court", 250, 270, `<path fill="#fff6e4" d="M-22 -146V-206H22V-146Z"/><path fill="#e0c6a0" d="M8 -146V-206H22V-146Z"/><path fill="#3f8f86" d="M-28 -204C-24 -252 24 -252 28 -204Z"/><circle cy="-178" r="13" fill="#fff" stroke="#521a2e" stroke-width="3"/><path d="M0 -178V-187M0 -178L6 -175" stroke="#521a2e" stroke-width="3"/><path fill="#c4553f" d="M-112 0V-134H112V0Z"/><path fill="#a03e30" d="M70 0V-134H112V0Z"/><path fill="#fff6e4" d="M-118 -148H118V-132H-118ZM-60 -120L0 -156L60 -120Z"/>${[-52, -22, 12, 42].map(x => `<rect x="${x}" y="-120" width="12" height="120" fill="#fff6e4"/>`).join("")}${[-98, 76].map(x => `<rect x="${x}" y="-104" width="22" height="42" rx="11" fill="#ffe0a0"/>`).join("")}<rect x="-8" y="-60" width="17" height="60" fill="#521a2e"/>`);
    piece("dunes", 250, 240, `<path fill="#f2c988" d="M-120 0C-90 -44 -40 -20 0 -34C50 -56 90 -30 122 0Z"/><path fill="#dba862" d="M-10 0C20 -30 70 -40 122 0Z"/><path fill="#b8402f" d="M22 -30L30 -176H58L66 -30Z"/><path fill="#8c2a22" d="M46 -176H58L66 -30H50Z"/><rect x="24" y="-184" width="40" height="9" fill="#3a1420"/><rect x="31" y="-208" width="26" height="24" fill="#ffe9a8"/><path fill="#3a1420" d="M26 -208H62L44 -230Z"/>${many(9, i => `<path d="M${-96 + i * 8} -18Q${-98 + i * 9} -46 ${-112 + i * 14} -62" stroke="#6f8a44" stroke-width="4" fill="none" stroke-linecap="round"/>`)}`);
    piece("univ", 260, 230, `<path d="M-120 -8C-100 -8 -96 -190 -62 -190S-34 -30 -6 -30S20 -130 48 -130S76 -8 118 -8" fill="none" stroke="#a30f56" stroke-width="15"/><path d="M-120 -12C-100 -12 -96 -194 -62 -194S-34 -34 -6 -34S20 -134 48 -134S76 -12 118 -12" fill="none" stroke="#f4246e" stroke-width="12"/><path d="M-62 -184V0M-88 -84V0M-36 -84V0M48 -126V0M26 -84V0M72 -72V0" stroke="#fff" stroke-width="6"/><g transform="translate(-60 -206)"><rect x="-22" y="-10" width="44" height="18" rx="6" fill="#ffcf3f"/><circle cx="-9" cy="-14" r="7" fill="#c17f55"/><circle cx="9" cy="-14" r="7" fill="#d9966b"/></g><path fill="#ffcf3f" d="M84 0V-60H116V0Z"/><path fill="#f4246e" d="M78 -60H122L100 -92Z"/>`);
    piece("church", 230, 290, `<path fill="#fff6e8" d="M-90 0V-96L0 -158L90 -96V0Z"/><path fill="#e2cdb4" d="M46 0V-126L90 -96V0Z"/><path d="M-102 -90L0 -162L102 -90" fill="none" stroke="#7c2338" stroke-width="13"/><path fill="#fff6e8" d="M-20 -146V-206H20V-146Z"/><path fill="#7c2338" d="M-27 -204L0 -262L27 -204Z"/><path d="M0 -288V-256M-10 -278H10" stroke="#d9a441" stroke-width="6"/><circle cy="-108" r="23" fill="#d9a441"/><circle cy="-108" r="18" fill="#2fa8ff"/><path d="M0 -126A18 18 0 0 1 18 -108H0ZM0 -90A18 18 0 0 1 -18 -108H0Z" fill="#ff5a72"/><path fill="#7c2338" d="M-22 0V-44A22 22 0 0 1 22 -44V0Z"/><path fill="#ffd36b" d="M-72 -18V-52A11 11 0 0 1 -50 -52V-18ZM50 -18V-52A11 11 0 0 1 72 -52V-18Z"/>`);
    piece("fair", 270, 270, `<path d="M0 -146L-52 0M0 -146L52 0" stroke="#e8edf5" stroke-width="11" stroke-linecap="round"/><circle cy="-146" r="102" fill="none" stroke="#e8edf5" stroke-width="7"/>${many(10, i => `<path transform="translate(0 -146) rotate(${i * 36})" d="M0 0V-102" stroke="#b7c3d6" stroke-width="3"/>`)}${many(10, i => `<circle cx="${102 * sin(i * PI / 5)}" cy="${-146 - 102 * cos(i * PI / 5)}" r="13" fill="${["#ff5a5f", "#ffcf4a", "#4adede", "#ff8fc0", "#8dff9e"][i % 5]}"/>`)}<circle cy="-146" r="14" fill="#e63956"/><path fill="#e63956" d="M-130 0V-32H-66V0Z"/><path fill="#fff3dc" d="M-134 -30L-98 -66L-62 -30Z"/><path fill="#17a398" d="M66 0V-32H130V0Z"/><path fill="#fff3dc" d="M62 -30L98 -66L134 -30Z"/>`);
  };
  /* where the little pop-ups stand: longitude, latitude, piece, size */
  const LAND = [[-74.05, 40.6, "liberty", 1], [-77.6, 39.02, "capitol", .85], [-75.45, 35.25, "light", .85], [-82.4, 35.9, "hills", 1.1], [-79.7, 38.1, "hills", 1], [-84.2, 35.1, "hills", .9], [-73.4, 44.4, "hills", .9], [-77.2, 41.4, "pine", .9], [-71.2, 44.9, "pine", 1], [-72.4, 43.2, "pine", .8], [-79, 36.7, "oak", .8], [-80.4, 34.7, "pine", .9], [-73.2, 37.2, "whale", 1], [-74.4, 34.1, "boat", .9], [-78.6, 32.4, "whale", 1], [-69.3, 41, "boat", .8], [-79.4, 30.7, "boat", 1], [-80.2, 29.3, "boat", .8], [-83.35, 33.35, "peach", 1], [-84.55, 32.85, "peach", .9], [-83.2, 32.2, "peach", .8], [-84.7, 31.6, "peach", .9], [-82.6, 32.9, "pine", 1], [-82.2, 31.6, "pine", 1], [-84.9, 33.5, "oak", .9], [-82.35, 30.75, "gator", 1], [-80.72, 28.62, "rocket", 1], [-81.95, 28.75, "orange", 1], [-81.75, 29.3, "orange", .8], [-82.6, 29.5, "palm", .9], [-81.05, 28, "palm", .9], [-81.8, 27.3, "palm", 1], [-81.95, 30.1, "palm", .8], [-80.4, 26.7, "gator", .9], [-86.4, 34.2, "oak", .9], [-86.7, 31.7, "pine", .9]];
  const CITY = [["Boston", -71.06, 42.36, 1], ["New York", -73.95, 40.74, 1], ["Philadelphia", -75.16, 39.95, 1], ["Washington, DC", -77.04, 38.9, 1], ["Richmond", -77.44, 37.54], ["Raleigh", -78.64, 35.78], ["Charlotte", -80.84, 35.22, 1], ["Columbia", -81.03, 34], ["Savannah", -81.09, 32.08, 1], ["Atlanta", -84.39, 33.75, 1], ["Macon", -83.63, 32.84], ["Jacksonville", -81.66, 30.33, 1], ["Daytona Beach", -81.02, 29.21], ["Orlando", -81.38, 28.54, 1], ["Tampa", -82.46, 27.95], ["Miami", -80.19, 25.76, 1], ["Gainesville", -82.32, 29.65], ["Lake City", -82.64, 30.19], ["Valdosta", -83.28, 30.83], ["Tifton", -83.51, 31.45], ["Augusta", -81.97, 33.47], ["Birmingham", -86.8, 33.52], ["St. Augustine", -81.31, 29.9], ["Hartford", -72.68, 41.76], ["Albany", -73.76, 42.65], ["Pittsburgh", -80, 40.44], ["Ocala", -82.14, 29.19], ["Tallahassee", -84.28, 30.44], ["Springfield", -72.59, 42.1, 1], ["Dublin", -82.9, 32.54], ["Perry", -83.73, 32.458, 2], ["Byron", -83.76, 32.653, 2], ["Warner Robins", -83.6, 32.61, 2], ["Fort Valley", -83.887, 32.553, 2], ["Griffin", -84.26, 33.25], ["Deltona", -81.26, 28.9, 2], ["Sanford", -81.27, 28.8, 2]];

  const LOOK = {
    day: { sea: "#5cc3c8", shore: "#a4e2dc", land: ["#ffb199", "#ffe2a0", "#c4e6b4", "#ffd0ae", "#f7c5cb"], line: "#fffaf0", name: "rgb(110 40 45/.5)", bg: "#5cc3c8" },
    gold: { sea: "#3d9fb4", shore: "#8fd3cd", land: ["#ff9f80", "#ffd27a", "#b9dba0", "#ffbe94", "#f2aeb4"], line: "#fff4e0", name: "rgb(110 30 45/.5)", bg: "#ff9a76" },
    night: { sea: "#12345f", shore: "#1f4d80", land: ["#46518e", "#3b5f93", "#33698a", "#54568f", "#5c5088"], line: "#8fa3d8", name: "rgb(220 230 255/.5)", bg: "#0d2a52" }
  };

  const DUSK = { sea: "#b993cf", shore: "#e6bfd6", land: ["#ff8a68", "#ffc266", "#d6c98c", "#ffa67c", "#ec98a8"] };
  const blend = (a, b, t) => "#" + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, "0")).join("");

  /* ---- the tilted map ---- */
  function board(S, plain) {
    let look = plain; load(); const W = unpack(), can = c => { const e = document.createElement("canvas"); e.className = c; S.box.append(e); return e; };
    const ground = can("ground"), g = ground.getContext("2d"), pop = can("popup"), p = pop.getContext("2d"), haze = document.createElement("div"); haze.className = "haze"; S.box.append(haze);
    const cam = { x: -80, y: Y(34), z: 200 }, B = { cam, avoid: new Set(), dark: look === LOOK.night, dusk(t) { look = { ...plain, sea: blend(plain.sea, DUSK.sea, t), shore: blend(plain.shore, DUSK.shore, t), land: plain.land.map((c, i) => blend(c, DUSK.land[i], t)) }; S.box.style.setProperty("--bg", look.sea); } }; let w, h, d, q, ox, oy, gw, gh, P, cx, cy; const grown = new Map();
    const fit = () => {
      w = innerWidth; h = innerHeight; d = min(2, devicePixelRatio || 1); const tall = h > w; cx = tall ? w / 2 : w * .64; cy = h * (tall ? .66 : .63); P = max(w, h) * 1.05;
      const U = cy * P / (P * CT - cy * ST) + 8, D = (h - cy) * P / (P * CT + (h - cy) * ST) + 8, half = max(cx, w - cx) * (P + U * ST) / P + 8; gw = half * 2; gh = U + D; ox = half; oy = U; q = min(d, sqrt(3.6e6 / (gw * gh)));
      ground.width = gw * q; ground.height = gh * q; ground.style.cssText = `width:${gw}px;height:${gh}px;left:${cx - ox}px;top:${cy - oy}px;transform-origin:${ox}px ${oy}px;transform:perspective(${P}px) rotateX(${TILT}rad)`;
      pop.width = w * d; pop.height = h * d; Object.assign(B, { w, h, cx, cy, tall, unit: clamp(min(w, h * 1.1) / 760, .62, 1.15) });
    };
    const refit = () => S.alive ? fit() : removeEventListener("resize", refit); addEventListener("resize", refit); fit();
    const flat = (X, Yy) => [(X - cam.x) * cam.z, (Yy - cam.y) * cam.z];
    const proj = (x, y, up = 0) => { const s = P / (P - y * ST - up * CT); return { x: cx + x * s, y: cy + (y * CT - up * ST) * s, s }; };
    const unproj = (sx, sy) => { const b = sy - cy, y = b * P / (P * CT + b * ST), s = P / (P - y * ST); return [(sx - cx) / s, y]; };
    const seen = (x, y, m = 0) => x > -ox - m && x < gw - ox + m && y > -oy - m && y < gh - oy + m;
    // keep only the stretch of a long road that is on the page, so dashes stay cheap
    function ribbon(pts, off, styles) {
      const z = cam.z, lim = 700, ax = -ox - lim, ay = -oy - lim, bx = gw - ox + lim, by = gh - oy + lim, runs = []; let run = null, s = 0;
      for (let i = 1; i < pts.length; i++) {
        const x0 = (pts[i - 1][0] + off[0] - cam.x) * z, y0 = (pts[i - 1][1] + off[1] - cam.y) * z, x1 = (pts[i][0] + off[0] - cam.x) * z, y1 = (pts[i][1] + off[1] - cam.y) * z, dx = x1 - x0, dy = y1 - y0, len = hypot(dx, dy); let a = 0, b = 1;
        for (const [pp, qq] of [[-dx, x0 - ax], [dx, bx - x0], [-dy, y0 - ay], [dy, by - y0]]) { if (!pp) { if (qq < 0) a = 2; } else { const r = qq / pp; if (pp < 0) a = max(a, r); else b = min(b, r); } }
        if (a <= b) { if (!run || a > 0) { run = { s: s + a * len, l: [[x0 + a * dx, y0 + a * dy]] }; runs.push(run); } run.l.push([x0 + b * dx, y0 + b * dy]); if (b < 1) run = null; } else run = null;
        s += len;
      }
      g.lineJoin = g.lineCap = "round";
      for (const [c, wd, dash] of styles) { g.strokeStyle = c; g.lineWidth = wd; for (const r of runs) { g.setLineDash(dash || []); g.lineDashOffset = r.s % (dash ? dash[0] + dash[1] : 1); g.beginPath(); r.l.forEach((v, i) => i ? g.lineTo(...v) : g.moveTo(...v)); g.stroke(); } } g.setLineDash([]);
    }
    Object.assign(B, {
      flat, proj, unproj, seen, ribbon, p,
      ground(places, roads) {
        const z = cam.z, base = () => g.setTransform(q, 0, 0, q, q * ox, q * oy); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = look.sea; g.fillRect(0, 0, ground.width, ground.height); base();
        if (z < 1200) { g.strokeStyle = look.shore; g.globalAlpha = .4; g.lineWidth = 1.5; g.beginPath(); for (let i = -100; i < -50; i += 2) { const x = (i - cam.x) * z; g.moveTo(x, -oy); g.lineTo(x, gh); } for (let i = 16; i < 56; i += 2) { const y = (Y(i) - cam.y) * z; g.moveTo(-ox, y); g.lineTo(gw, y); } g.stroke(); g.globalAlpha = 1; }
        g.setTransform(q * z, 0, 0, q * z, q * (ox - (cam.x + OX) * z), q * (oy - (cam.y + OY) * z)); g.lineJoin = "round";
        const x0 = cam.x - ox / z, x1 = cam.x + (gw - ox) / z, y0 = cam.y - oy / z, y1 = cam.y + (gh - oy) / z, vis = W.states.filter(s => s.box[2] > x0 && s.box[0] < x1 && s.box[3] > y0 && s.box[1] < y1);
        if (z < 5000) { g.strokeStyle = look.shore; g.lineWidth = 16 / z; for (const s of vis) g.stroke(s); g.stroke(W.other); }
        g.fillStyle = look.land[2]; g.globalAlpha = .55; g.fill(W.other); g.globalAlpha = 1; g.strokeStyle = look.line; g.lineWidth = 2.5 / z;
        for (const s of vis) { g.fillStyle = look.land[s.tint]; g.fill(s); if (z < 20000) g.stroke(s); }
        base(); const na = clamp((1100 - z) / 500) * clamp((z - 60) / 40);
        if (na > 0) { g.globalAlpha = na; g.fillStyle = look.name; g.textAlign = "center"; g.textBaseline = "middle"; for (const k in NAMES) { const [n, a, b, s] = NAMES[k], [x, y] = flat(a, Y(b)), f = clamp(z * .42 * s, 9, 74); if (f < 13 || !seen(x, y, 200)) continue; g.font = `${f}px Caprasimo, Georgia, serif`; const fy = f * 1.05; n.split(" ").forEach((t, i, A) => g.fillText(t, x, y + (i - (A.length - 1) / 2) * fy)); } g.globalAlpha = 1; }
        const la = clamp((log(z) - log(6500)) / 1.1);
        if (la > 0) for (const k of places.filter(mapped)) {
          const [X, Yy] = M.at[k], [x, y] = flat(X, Yy); if (!seen(x, y, .034 * z)) continue; const l = local(k), u = z * 1e-5, k2 = clamp(z / NEAR, .16, 1);
          g.setTransform(q * u, 0, 0, q * u, q * (ox + x), q * (oy + y)); g.globalAlpha = la;
          if (k === "dunes") { g.fillStyle = look.land[0]; g.fillRect(-3000, -2500 * 1.14, 6000, 5000 * 1.14); }
          g.fillStyle = B.dark ? "#2f7a6a" : "#a9d88f"; g.fill(l.p, "evenodd"); g.fillStyle = B.dark ? "#8b7a78" : "#fff0c4"; g.fill(l.b, "evenodd"); g.fillStyle = look.sea; g.fill(l.w, "evenodd");
          g.lineCap = "round"; g.lineJoin = "round"; const rd = B.dark ? ["#ffd36b", "#c9d4f5", "#93a5dc", "#7488c4"] : ["#ffa94d", "#ffffff", "#ffffff", "#fffaf0"];
          [3, 2, 1, 0].forEach(i => { g.strokeStyle = rd[i]; g.lineWidth = [15, 12, 9, 6][i] * k2 / u; g.stroke(l.r[i]); }); g.globalAlpha = 1;
        }
        base(); roads && roads(g);
      },
      // everything that stands up off the map, back to front
      stand(dt, t, extra) {
        p.setTransform(d, 0, 0, d, 0, 0); p.clearRect(0, 0, w, h); const z = cam.z, all = [], show = z > 90 && z < 4200;
        if (z < 6000) for (const c of CITY) { if (z < (c[3] === 1 ? 110 : c[3] === 2 ? 1500 : 330)) continue; const [x, y] = flat(c[1], Y(c[2])); if (!seen(x, y)) continue; const v = proj(x, y); p.globalAlpha = clamp((6000 - z) / 2000); p.fillStyle = B.dark ? "#ffeec2" : "#5a1524"; p.beginPath(); p.ellipse(v.x, v.y, 4 * v.s, 3 * v.s, 0, 0, 7); p.fill(); p.font = `600 ${max(11, 14.5 * v.s * B.unit)}px Hanken, sans-serif`; p.textAlign = "left"; p.textBaseline = "middle"; p.lineWidth = 4; p.lineJoin = "round"; p.strokeStyle = B.dark ? "rgb(18 40 80/.8)" : "rgb(255 248 230/.85)"; p.strokeText(c[0], v.x + 8, v.y); p.fillText(c[0], v.x + 8, v.y); p.globalAlpha = 1; }
        for (const a of LAND) { if (B.avoid.has(a)) continue; const [x, y] = flat(a[0], Y(a[1])), on = show && seen(x, y); let k = grown.get(a) || 0; if (!on && !k) continue; k = clamp(k + (on ? dt * 2.2 : -dt * 4)); grown.set(a, k); if (k && abs(x) < 4000 && abs(y) < 4000) all.push([y, () => B.put(a[2], x, y, a[3] * .92 * B.unit * B.spring(k), a[2] === "boat" || a[2] === "whale" ? sin(t * 1.4 + a[0]) * .06 : 0)]); }
        extra(all); all.sort((a, b) => a[0] - b[0]).forEach(a => a[1]());
      },
      spring: k => k >= 1 ? 1 : 1 - 2 ** (-9 * k) * cos(k * 11) * (1 - k),
      put(name, x, y, k = 1, lean = 0, up = 0) { const a = art[name]; if (!a || !a.c || k <= 0) return; const v = proj(x, y, up), s = v.s * k; p.save(); p.translate(v.x, v.y); if (!up) { p.fillStyle = "rgb(20 10 30/.2)"; p.beginPath(); p.ellipse(a.w * .1 * s, 0, a.w * .42 * s, a.w * .1 * s, 0, 0, 7); p.fill(); } p.rotate(lean); p.drawImage(a.c, -a.w / 2 * s, -a.h * s, a.w * s, a.h * s); p.restore(); },
      heart(x, y, k, c, up = 26) { const v = proj(x, y, up), s = v.s * k, f = proj(x, y); p.fillStyle = "rgb(20 10 30/.2)"; p.beginPath(); p.ellipse(f.x, f.y, 90 * s, 34 * s, 0, 0, 7); p.fill(); p.save(); p.translate(v.x, v.y); p.scale(s, s); p.fillStyle = "#fff"; p.lineWidth = 34; p.strokeStyle = "#fff"; p.lineJoin = "round"; p.stroke(heart2d); p.fillStyle = c; p.fill(heart2d); p.restore(); },
      sign(x, y, text, k, small) { if (k <= 0) return; const v = proj(x, y), s = v.s * k * B.unit * (small ? .8 : 1); p.save(); p.translate(v.x, v.y); p.scale(s, s); p.font = "700 23px Hanken, sans-serif"; const rows = text.split("\n"), wd = max(...rows.map(r => p.measureText(r).width)) + 34, ht = rows.length * 27 + 17, top = -84 - ht; p.fillStyle = "#e9e4da"; p.fillRect(-4, -90, 8, 90); p.fillStyle = "#fff"; rr(p, -wd / 2, top, wd, ht, 9); p.fill(); p.fillStyle = "#0b7a4b"; rr(p, -wd / 2 + 3, top + 3, wd - 6, ht - 6, 7); p.fill(); p.fillStyle = "#fff"; p.textAlign = "center"; p.textBaseline = "middle"; rows.forEach((r, i) => p.fillText(r, 0, top + 23 + i * 27)); p.restore(); },
      // the banner a plane pulls along behind it, rippling
      banner(x, y, up, side, text, t) {
        const v = proj(x, y, up), k = v.s * B.unit; p.save(); p.translate(v.x, v.y); p.scale(k, k); p.font = "700 21px Hanken, sans-serif"; const wd = p.measureText(text).width + 30, over = B.tall, x0 = over ? clamp(-wd / 2, (10 - v.x) / k, (w - 10 - v.x) / k - wd) : side > 0 ? 82 : -82 - wd, wave = q => sin(q * .035 - side * t * 5) * 5; p.strokeStyle = "#fff"; p.lineWidth = 2; p.beginPath(); if (over) { p.moveTo(0, -8); p.lineTo(x0 + wd / 2, -58); p.stroke(); p.translate(0, -76); } else { p.moveTo(side * 38, 0); p.lineTo(side * 82, wave(side * 82)); p.stroke(); }
        p.fillStyle = "#fff"; p.beginPath(); for (let i = 0; i <= 20; i++) { const q = x0 + wd * i / 20; p.lineTo(q, wave(q) - 18); } for (let i = 20; i >= 0; i--) { const q = x0 + wd * i / 20; p.lineTo(q, wave(q) + 18); } p.fill();
        p.fillStyle = "#d6163a"; p.textAlign = "left"; p.textBaseline = "middle"; let q = x0 + 15; for (const c of text) { const cw = p.measureText(c).width; p.fillText(c, q, wave(q + cw / 2) + 1); q += cw; } p.restore();
      },
      // draw a solid thing by stacking flat slices, so it turns properly in any direction
      slices(x, y, a, k, f) { const v = proj(x, y); f((up, draw) => { p.save(); p.translate(v.x, v.y - up * ST * v.s * k * 1.35); p.scale(v.s * k, v.s * k * CT); p.rotate(a); draw(p); p.restore(); }); }
    });
    return B;
  }
  const rr = (c, x, y, w, h, r) => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };

  /* ---- what she drives ---- */
  const ride = {
    plane(at, t) {
      const b = 74 + sin(t * 2.4) * 4, wing = (c, k) => { c.beginPath(); c.moveTo(16, 8 * k); c.lineTo(-14, 68 * k); c.lineTo(-28, 68 * k); c.lineTo(-14, 8 * k); c.fill(); };
      at(0, c => { c.fillStyle = "rgb(20 10 30/.22)"; c.beginPath(); c.ellipse(0, 0, 56, 9, 0, 0, 7); c.fill(); wing(c, 1); wing(c, -1); });
      for (let i = 0; i < 3; i++) at(b - 6 + i, c => { c.fillStyle = i < 2 ? "#c42c48" : "#ff5a72"; wing(c, 1); wing(c, -1); });
      for (let i = -9; i <= 9; i += 1.5) at(b + i, c => { const r = sqrt(1 - (i / 9.5) ** 2); c.fillStyle = i < -3 ? "#d9e2ec" : "#fff"; c.beginPath(); c.ellipse(0, 0, 56 * (.8 + .2 * r), 11 * r + .5, 0, 0, 7); c.fill(); if (abs(i - 1.5) < .1) { c.fillStyle = "#2b5f8f"; for (let x = -32; x < 40; x += 9) { c.fillRect(x, 10, 4, 2); c.fillRect(x, -12, 4, 2); } } });
      at(b + 4, c => { c.fillStyle = "#ff5a72"; for (const k of [1, -1]) { c.beginPath(); c.moveTo(-38, 4 * k); c.lineTo(-52, 24 * k); c.lineTo(-58, 24 * k); c.lineTo(-52, 4 * k); c.fill(); } });
      for (let i = 0; i < 13; i++) at(b + 8 + i * 2, c => { c.fillStyle = i > 8 ? "#ffd36b" : "#ff5a72"; c.fillRect(-56 - i * .4, -1.5, 22 - i, 3); });
    },
    car(at, t, o) {
      const box = (c, x, y, w, h, r, f) => { c.fillStyle = f; rr(c, x, y, w, h, r); c.fill(); }, hop = o.hop || 0, j = sin(t * 26) * .7 * o.v;
      at(0, c => box(c, -54, -24, 118, 58, 16, "rgb(20 10 30/.28)"));
      if (o.cans) for (let i = 0; i < 4; i++) { const sw = sin(t * 9 + i * 2) * 7 * o.v, x = -78 - i % 2 * 18, y = -16 + i * 11 + sw; at(6, c => { c.strokeStyle = "#fff"; c.lineWidth = 1.6; c.beginPath(); c.moveTo(-48, -8 + i * 5); c.lineTo(x, y); c.stroke(); }); for (let k = 0; k < 7; k += 2) at(k, c => box(c, x - 5, y - 4, 10, 8, 3, k > 4 ? "#fff" : "#a9b4c4")); }
      for (let i = 0; i < 9; i += 2) at(i, c => { for (const [x, y] of [[-37, -27], [20, -27], [-37, 19], [20, 19]]) box(c, x, y, 18, 8, 3, i > 6 ? "#4a4450" : "#231d2b"); });
      for (let i = 7; i <= 21; i += 1.5) at(i + j, c => { box(c, -50, -24, 102, 48, 14, i < 12 ? "#a81f38" : i < 20 ? "#d92f4c" : "#ff5a72"); if (i > 12 && i < 17) { c.fillStyle = "#fff3b8"; c.fillRect(47, -18, 5, 9); c.fillRect(47, 9, 5, 9); c.fillStyle = "#ff9d2e"; c.fillRect(-51, -18, 4, 8); c.fillRect(-51, 10, 4, 8); } });
      at(22 + j, c => { box(c, -30, -18, 46, 36, 7, "#4a1222"); box(c, -28, -16, 10, 32, 4, "#ffe2b8"); box(c, 24, -7, 24, 14, 5, "#ff8496"); });
      if (o.bags) for (let i = 0; i < 11; i += 1.5) at(23 + i + j, c => { box(c, -47, -17, 14, 20, 3, i > 8 ? "#ffd36b" : "#dc9a22"); box(c, -46, 5, 12, 13, 3, i > 8 ? "#6fdccd" : "#2a9d8f"); });
      const face = (x, y, body, skin, hair, long, up) => {
        for (let i = 0; i < 10; i += 1.5) at(20 + i + j + up, c => { c.fillStyle = body; c.beginPath(); c.ellipse(x, y, 6.5, 8.5, 0, 0, 7); c.fill(); });
        if (long) for (let i = 0; i < 16; i += 1.5) at(26 + i + j + up, c => { c.fillStyle = o.veil ? "rgb(255 255 255/.55)" : hair; c.beginPath(); c.ellipse(x - 6 - o.v * (3 + sin(t * 11 + i * .5) * 2), y, 7 + (o.veil ? 9 : 2) * o.v, 7.5, 0, 0, 7); c.fill(); });
        for (let i = 0; i <= 16; i += 1.4) at(31 + i + j + up, c => { const r = 9.4 * sqrt(max(0, 1 - ((i - 8) / 8.8) ** 2)); c.fillStyle = skin; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); if (i > 4) { c.fillStyle = hair; c.beginPath(); c.arc(x, y, r + .6, i > 11 ? 0 : 1.1, i > 11 ? 7 : 2 * PI - 1.1); c.fill(); } });
      };
      const a = () => face(-7, -9, "#ffb52e", "#d9966b", "#2a1418", 1, hop * 10), b = () => face(-7, 9, "#1c6e7d", "#c17f55", "#20120f", 0, hop * 6); if (o.empty) { /* they got out */ } else if (o.back) { b(); a(); } else { a(); b(); }
      for (let i = 0; i < 12; i += 2) at(22 + i + j, c => { c.fillStyle = "rgb(205 240 250/.42)"; c.fillRect(15 - i * .35, -19, 3, 38); });
    }
  };

  /* ---- one trip ---- */
  const trip = to => {
    const night = +to === 11, gold = +to === 10, look = night ? LOOK.night : gold ? LOOK.gold : LOOK.day, W = L.roads[to];
    return {
      id: "road" + to, to: +to, air: AIR.includes(+to), cls: "road", place: PLACES[to], bg: look.bg, bulb: list[to].bulb, ink: night ? "#ffeec2" : "#4a1024", paper: night ? "#12386b" : "#fff6e4", art: () => "",
      play(S) {
        const B = board(S, look), cam = B.cam, k = PLACES[to], from = FROM[to], end = M.at[k], air = AIR.includes(+to), FINAL = mapped(k) ? NEAR : TOWN, pts = [];
        if (air) { const s = M.at[from], n = 90; for (let i = 0; i <= n; i++) { const u = i / n, b = sin(u * PI) * .13; pts.push([lerp(s[0], end[0], u) - end[0] + (end[1] - s[1]) * b * (+to === 2 ? 1 : -1), lerp(s[1], end[1], u) - end[1] + (s[0] - end[0]) * b * (+to === 2 ? 1 : -1)]); } }
        else { const f = M.routes[to]; let x = f[0], y = f[1]; const add = () => pts.push([x / 1e5 - end[0], y / 1e5 - end[1]]); add(); for (let i = 2; i < f.length; i += 2) { x += f[i]; y += f[i + 1]; add(); } pts.push([0, 0]); }
        const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const LEN = cum[cum.length - 1];
        const at = s => { s = clamp(s, 0, LEN); let a = 0, b = cum.length - 1; while (b - a > 1) { const m = (a + b) >> 1; cum[m] <= s ? a = m : b = m; } const u = (s - cum[a]) / (cum[b] - cum[a] || 1); return [lerp(pts[a][0], pts[b][0], u), lerp(pts[a][1], pts[b][1], u)]; };
        const K = min(B.h * .5, 420) * (B.tall ? .8 : 1), cruise = clamp(1500 * B.unit / LEN, 95, 9000), zoom = s => { const v = at(s); return clamp(K / max(1e-9, hypot(...v)), cruise, FINAL); };
        const wide = air ? 120 * B.unit : 52 * B.unit, SP = 330 * B.unit, miles = M.miles[to] || 0, lens = px => px / cam.z;
        const hearts = []; for (let s = 260 / cruise, i = 0; ;) { const z = zoom(s); if ((LEN - s) * z < 230) break; hearts.push({ s, lat: sin(i * 1.15 + .6) * wide * .86, c: ["#ff3d5f", "#ff8a3c", "#e8308c"][i % 3], k: 0 }); s += 150 * B.unit / z; i++; }
        for (const l of LAND) if (hypot(l[0] - end[0], Y(l[1]) - end[1]) < (mapped(k) ? 0 : .55)) B.avoid.add(l);
        if (!air) for (const l of LAND) if (pts.some((q, i) => { if (!i) return 0; const b = pts[i - 1], X = l[0] - end[0], V = Y(l[1]) - end[1], dx = q[0] - b[0], dy = q[1] - b[1], u = clamp(((X - b[0]) * dx + (V - b[1]) * dy) / (dx * dx + dy * dy || 1)); return hypot(X - b[0] - u * dx, V - b[1] - u * dy) * cruise < 105 * B.unit; })) B.avoid.add(l);
        const borders = []; if (!air) { const c = document.createElement("canvas").getContext("2d"), st = unpack().states; let last = null; for (let i = 0; i <= 160; i++) { const v = at(LEN * i / 160), n = st.find(o => c.isPointInPath(o, v[0] + end[0] + OX, v[1] + end[1] + OY)); if (n && last && n !== last) borders.push({ s: LEN * i / 160, t: "Welcome to\n" + n.name, k: 0 }); if (n) last = n; } }
        let s = 0, v = 0, lat = 0, lt = 0, a = null, lz = log(cruise * 1.9), held = null, auto = false, phase = 0, got = 0, hop = 0, down = 0, pk = 0, offX = 0, offY = 0, dusk = 0, last = "";
        const how = () => S.box.querySelector(".how");
        S.auto = () => { auto = true; }; S.halt = () => { auto = false; };
        const toScreen = q => { const r = S.screen(q.x, q.y); return [r.x, r.y]; };
        S.pointer({ down: q => { held = toScreen(q); down = performance.now(); }, move: q => { held = toScreen(q); }, up: () => { if (performance.now() - down < 220 && !air) { Sound.honk(); hop = 1; } held = null; } });
        S.loop((t, dt) => {
          const zt = phase === 0 ? cruise : zoom(s); lz += (log(zt) - lz) * (1 - exp(-dt * (phase ? 5 : 1.6))); const z = cam.z = exp(lz);
          const left = (LEN - s) * z, go = held || auto; if (go && phase === 0) { phase = 1; }
          v += ((phase === 1 && go ? SP * clamp(left / 160, .35, 1) : 0) - v) * (1 - exp(-dt * 4)); s = min(LEN, s + v * dt / z); Sound.motor(phase < 2 ? v / SP : 0, air);
          const A = at(s - lens(24)), C = at(s + lens(34)), me = at(s), dir = atan2(C[1] - A[1], C[0] - A[0]), n = [-sin(dir), cos(dir)];
          // look ahead of the car, and settle on the building at the end
          const look2 = B.h * (B.tall ? .1 : .13) * (phase === 2 ? 0 : 1), fx = cos(dir) * look2, fy = sin(dir) * look2, ez = 1 - exp(-dt * 1.8); offX += (fx - offX) * ez; offY += (fy - offY) * ez;
          cam.x = end[0] + me[0] + offX / z; cam.y = end[1] + me[1] + offY / z; const bx = -offX, by = -offY;
          let want = 0; if (phase < 2) { if (held) { const f = B.unproj(...held); want = (f[0] - bx) * n[0] + (f[1] - by) * n[1]; } else if (auto) { const h = hearts.find(h => !h.got && h.s > s); if (h) want = h.lat; } if (left < 200) want *= left / 200; }
          want = clamp(want, -wide, wide); lt = lat; lat += (want - lat) * (1 - exp(-dt * 6)); const x = bx + n[0] * lat, y = by + n[1] * lat, lean = clamp((lat - lt) / dt / max(120, v), -.6, .6) * (v > 30 ? 1 : 0), face = dir + lean;
          if (a === null) a = face; let da = ((face - a) % (2 * PI) + 3 * PI) % (2 * PI) - PI; a += da * (1 - exp(-dt * 8)); hop = max(0, hop - dt * 3);
          if (+to === 8) { const e = clamp(s / LEN * 1.35 - .3); if (abs(e - dusk) > .004) B.dusk(dusk = e); }
          // caught
          const ahead = hearts.findIndex(h => !h.got && h.s > s - lens(40)); hearts.forEach((h, i) => { h.k = clamp(h.k + (ahead >= 0 && i >= ahead && i < ahead + 6 ? dt * 3 : -dt * 5)); });
          for (const h of hearts) if (!h.got && h.k > .3 && abs(h.s - s) * z < 34 * B.unit && abs(h.lat - lat) < (air ? 50 : 34) * B.unit) { h.got = 1; h.k = 0; got++; hop = 1; Sound.step(); const f = B.proj(x, y, 40); S.sparks(f.x, f.y, "heart", 3); }
          if (phase === 1) { const m = Math.round(miles * (1 - s / LEN)), txt = !miles ? "" : m > 0 ? `${m} ${m === 1 ? "mile" : "miles"} to go` : "Almost there"; const e = how(); if (e && s > 0 && txt && txt !== last) e.textContent = last = txt; }
          if (phase === 1 && left < 74 * B.unit) { phase = 2; auto = false; held = null; arrive(); }
          if (phase === 2) pk = min(1, pk + dt * 1.1);
          /* paint */
          B.ground([from, k], () => {
            if (air) return B.ribbon(pts, end, [["rgb(255 255 255/.75)", 5 * B.unit, [2, 17]]]);
            const rw = lerp(1, .42, clamp((lz - log(9000)) / 1.6)) * B.unit; B.ribbon(pts, end, [["rgb(40 20 40/.18)", 128 * rw], [night ? "#8fa3d8" : "#fff8e6", 118 * rw], [night ? "#1d2c55" : "#5b5266", 104 * rw], ["#ffd36b", 5 * rw, [24, 26]]]);
          });
          B.stand(dt, t, all => {
            const put = (o, up) => { const q = at(o.s), e1 = at(o.s - lens(20)), e2 = at(o.s + lens(20)), r = atan2(e2[1] - e1[1], e2[0] - e1[0]); return [(q[0] + end[0] - cam.x) * z - sin(r) * up, (q[1] + end[1] - cam.y) * z + cos(r) * up]; };
            for (const h of hearts) if (h.k > 0 && !h.got) { const [hx, hy] = put(h, h.lat); if (B.seen(hx, hy)) all.push([hy, () => B.heart(hx, hy, .125 * B.unit * B.spring(h.k) * (1 + .08 * sin(t * 6 + h.s * z)), h.c, (air ? 62 : 26) * B.unit)]); }
            for (const b of borders) { b.k = clamp(b.k + (abs(b.s - s) * z < 520 ? dt * 2 : -dt * 3)); if (b.k > 0) { const [q1, q2] = put(b, -96 * B.unit); all.push([q2, () => B.sign(q1, q2, b.t, B.spring(b.k))]); } }
            const px = (end[0] - cam.x) * z, py = (end[1] - cam.y) * z;
            if (B.seen(px, py, 60)) {
              if (+to === 2 && pk <= .55) all.push([py + 2, () => B.put("him", px + 88 * B.unit, py + 6, .72 * B.unit * B.spring(clamp((log(z) - log(1500)) / 1.2)))]); // he is already there, waiting
              if (phase < 2) all.push([py + 1, () => { B.slices(px, py, 0, 1, f => f(0, c => { c.strokeStyle = "#ff3d5f"; c.lineWidth = 5; const r = 14 + t * 26 % 34; c.globalAlpha = 1 - (r - 14) / 34; c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); })); B.heart(px, py, .2 * B.unit, "#ff3d5f", 52 + abs(sin(t * 3)) * 18); }]);
              else { const u = B.unit * (B.tall ? 1.1 : 1.15); all.push([py - 40, () => B.put(k, px, py - 44 * u, u * B.spring(pk))]); all.push([py - 6, () => B.sign(px - 128 * u, py - 8, W.sign, B.spring(clamp(pk * 1.6 - .5)))]); if (pk > .55) all.push([py + 2, () => B.put("us", px + 104 * u, py + 6, .62 * u * B.spring(clamp((pk - .55) * 2.4)))]); }
            }
            if (air) for (let i = 0; i < 4; i++) { const cx = ((i * 431 + t * 34 + 900) % 1800 - 900) * B.unit - s * z * .15 % 200, cy = (-330 + i * 190) * B.unit; if (z < 900) all.push([9e5, () => { B.p.globalAlpha = .7; B.put("cloud", cx, cy, 1.1 * B.unit, 0, 130); B.p.globalAlpha = 1; }]); }
            const away = air ? 1 - pk * 1.5 : 1; if (away > 0) all.push([y, () => B.slices(x, y - (1 - away) * 150, a, (air ? .95 * away : .82) * B.unit, f => ride[air ? "plane" : "car"](f, t, { v: clamp(v / SP), hop: abs(sin(hop * PI)), back: cos(a) < 0, bags: +to === 8 || +to === 9 || +to === 10, cans: night, veil: night, empty: pk > .55 }))]);
            if (air && W.banner && pk < .3) all.push([y - .5, () => B.banner(x, y, 78 * B.unit, cos(a) < 0 ? 1 : -1, W.banner, t)]);
            if (phase === 0 && !held) all.push([1e6, () => { const f = B.proj(x, y, air ? 60 : 16), r = 48 + t * 40 % 40; B.p.strokeStyle = night ? "#fff" : "#fff"; B.p.lineWidth = 5; B.p.globalAlpha = 1 - (r - 48) / 40; B.p.beginPath(); B.p.arc(f.x, f.y, r * B.unit, 0, 7); B.p.stroke(); B.p.globalAlpha = 1; }]);
          });
        });
        const arrive = () => { Sound.motor(0); Sound.thud(); setTimeout(() => { if (!S.alive) return; Sound.win(); S.sparks(B.cx, B.cy - 60, "confetti", 60); S.arrive(got, hearts.length); }, 450); };
        if (location.hash === "#test") S.peek = () => ({ phase, s: s / LEN, got, all: hearts.length, z: cam.z, lat });
      }
    };
  };

  /* ---- our map: every place they have lit so far ---- */
  const atlas = {
    id: "atlas", cls: "road", atlas: true, bg: LOOK.day.bg, bulb: "#ffd36b", ink: "#4a1024", paper: "#fff6e4", art: () => "",
    play(S) {
      const B = board(S, LOOK.day), cam = B.cam, open = Object.keys(PLACES).map(Number).filter(n => n <= S.lit), up = {}; let at = -1, drag = null, moved = 0;
      const xs = open.map(n => M.at[PLACES[n]][0]), ys = open.map(n => M.at[PLACES[n]][1]), ax = min(...xs), bx = max(...xs), ay = min(...ys), by = max(...ys);
      // the closest view that still shows every heart clear of the words and buttons
      const all = () => { const L0 = B.tall ? 40 : B.w * .46, R0 = B.w - (B.tall ? 50 : 110), T0 = B.tall ? B.h * .36 : 170, B0 = B.h - (B.tall ? 130 : 60), keep = { ...cam }; let best = null; for (let z = 420; z > 30 && !best; z *= .94) for (let i = -12; i <= 12 && !best; i++) { Object.assign(cam, { x: (ax + bx) / 2, y: (ay + by) / 2 + i * 14 / z, z }); const v = xs.map((x, j) => B.proj(...B.flat(x, ys[j]))), l = min(...v.map(q => q.x)), r = max(...v.map(q => q.x)); if (v.every(q => q.y > T0 && q.y < B0) && r - l < R0 - L0) best = { ...cam, x: cam.x + ((l + r) / 2 - (L0 + R0) / 2) / z }; } best = best || { ...cam }; Object.assign(cam, keep); return best; }; let aim = all(), from = null, u = 1; Object.assign(cam, aim);
      const visit = i => { at = i; from = { ...cam }; const c = M.at[PLACES[open[i]]]; aim = { x: c[0], y: c[1], z: mapped(PLACES[open[i]]) ? NEAR * .8 : TOWN }; u = 0; Sound.whoosh(); card(); };
      const card = () => {
        if (at < 0) S.words({ ask: L.map.title, text: L.map.text, how: L.map.how }); else { const n = open[at], m = L.memories[n - 1]; S.card(m); }
        const next = (at + 1) % open.length; S.choose([[at < 0 ? "Take me around" : open.length > 1 ? "Next place" : "Look again", () => visit(next)], ...(at < 0 ? [] : [["Relive it", b => S.leave(open[at], b), 1]]), ["Back", b => at < 0 ? S.back(b) : (at = -1, from = { ...cam }, aim = all(), u = 0, card()), 1]]);
      };
      card(); S.done = true; const sc = q => { const r = S.screen(q.x, q.y); return [r.x, r.y]; };
      S.pointer({
        down: q => { drag = B.unproj(...sc(q)); moved = 0; }, move: q => { if (!drag) return; const f = B.unproj(...sc(q)), dx = f[0] - drag[0], dy = f[1] - drag[1]; moved += hypot(dx, dy); if (u >= 1) { cam.x = clamp(cam.x - dx / cam.z, -90, -66); cam.y = clamp(cam.y - dy / cam.z, Y(47), Y(25)); } drag = f; },
        up: () => { if (moved < 12 && drag) { let best = 70, hit = -1; open.forEach((n, i) => { const c = M.at[PLACES[n]], f = B.flat(...c), e = hypot(f[0] - drag[0], (f[1] - drag[1]) * .8 - 30); if (e < best) { best = e; hit = i; } }); if (hit >= 0 && hit !== at) visit(hit); } drag = null; }
      });
      S.loop((t, dt) => {
        if (u < 1) { // pull out, slide over, drop in
          u = min(1, u + dt / 2.6); const e = u * u * (3 - 2 * u), far = hypot(aim.x - from.x, aim.y - from.y), low = min(from.z, aim.z, clamp(B.w * .4 / max(far, 1e-6), 70, 1e9)), a = log(from.z), b = log(aim.z), m = log(low); cam.z = exp((1 - e) ** 2 * a + 2 * e * (1 - e) * (2 * m - (a + b) / 2) + e * e * b);
          const w = clamp((e - .22) / .56), k = w * w * (3 - 2 * w); cam.x = lerp(from.x, aim.x, k); cam.y = lerp(from.y, aim.y, k);
        }
        B.ground(open.map(n => PLACES[n]), () => { const l = open.map(n => M.at[PLACES[n]]); if (cam.z < 9000) B.ribbon(l, [0, 0], [["#ff3d5f", 4.5 * B.unit, [2, 13]]]); });
        B.stand(dt, t, list => open.forEach((n, i) => {
          const k = PLACES[n], [x, y] = B.flat(...M.at[k]); if (!B.seen(x, y, 80)) return; const town = at >= 0 && u > .75 && !mapped(PLACES[open[at]]), big = cam.z > 9000 || (town && open[at] === n); if (town && !big) return; up[k] = clamp((up[k] || 0) + (big ? dt * 1.4 : -dt * 4));
          if (up[k] > 0) { const z = B.unit * 1.15 * B.spring(up[k]); list.push([y, () => B.put(k, x, y - 10, z)]); list.push([y + 1, () => B.sign(x - 128 * B.unit, y + 26, L.roads[n].sign, B.spring(up[k]))]); }
          if (!big) list.push([y + 2, () => B.heart(x, y, .15 * B.unit, list2(n), 40 + abs(sin(t * 2.4 + i)) * 10)]);
        }));
      });
      const list2 = n => SCENES.list[n].bulb;
      if (location.hash === "#test") S.peek = () => ({ at, u, z: cam.z, open });
    }
  };
  SCENES.roads = {}; for (const to of Object.keys(PLACES)) { SCENES.roads[to] = list.length; list.push(trip(to)); }
  SCENES.atlas = list.length; list.push(atlas); setTimeout(load, 600);
})();
