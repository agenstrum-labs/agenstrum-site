// AGENSTRUM Labs — coming-soon placeholder.
//
// A live 3D digital twin of a metropolitan supply chain drawn on a tilted,
// unlabeled map (shoreline, highways, rivers, city lights; geography loosely
// modelled on a lakeside metro area). The AGENSTRUM emblem splits into its four
// orchestration agents, one per echelon (suppliers, hubs, DCs, points of sale),
// which deploy the network: 50 suppliers, 2 hubs, 5 DCs and 100 points of sale.
// Material moves on the ground; information arcs through the air, upstream.
// A Star Wars style crawl alternates the value proposition with COMING SOON.
(function () {
  const canvas = document.querySelector('canvas.twin');
  if (!canvas || !canvas.getContext) return;
  const ctx = canvas.getContext('2d');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TAU = Math.PI * 2;
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const C = {
    ion: '#5EA6FF', ionHi: '#9CCBFF', ti: '#C5CCD3', white: '#F2F5F8',
    ok: '#3CC48A', warn: '#F2A541', lakeA: '#04142C', lakeB: '#061C3D'
  };

  // ---------- helpers ----------
  const clamp = (x, a = 0, b = 1) => Math.min(Math.max(x, a), b);
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t = clamp(t), t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = t => 1 - Math.pow(1 - clamp(t), 3);
  const span = (t, a, b) => clamp((t - a) / (b - a));
  const rand = (a, b) => a + Math.random() * (b - a);
  const pick = arr => arr[(Math.random() * arr.length) | 0];
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const rng = mulberry32(41878);
  const gauss = () => { let u = 0, v = 0; while (!u) u = rng(); while (!v) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * v); };
  function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }

  // ---------- geography (lat, lon); approximate, unlabeled ----------
  const EXT = { latMin: 41.36, latMax: 42.50, lonMin: -88.62, lonMax: -87.08 };
  const SHORE = [[42.62,-87.80],[42.50,-87.80],[42.42,-87.81],[42.36,-87.82],[42.30,-87.83],[42.25,-87.81],[42.20,-87.79],[42.15,-87.76],[42.10,-87.72],[42.06,-87.68],[42.02,-87.67],[41.98,-87.65],[41.94,-87.633],[41.90,-87.62],[41.87,-87.612],[41.84,-87.60],[41.80,-87.58],[41.77,-87.56],[41.74,-87.545],[41.71,-87.525],[41.69,-87.51],[41.68,-87.47],[41.66,-87.43],[41.64,-87.40],[41.625,-87.35],[41.615,-87.28],[41.62,-87.20],[41.64,-87.12],[41.67,-87.02],[41.71,-86.92]];
  const LAKE = SHORE.concat([[41.71,-86.30],[42.62,-86.30]]);
  const HIGHWAYS = [
    [[41.66,-87.62],[41.72,-87.625],[41.78,-87.63],[41.84,-87.635],[41.875,-87.64]],
    [[41.875,-87.64],[41.89,-87.645],[41.92,-87.67],[41.95,-87.72],[41.97,-87.76],[41.98,-87.83],[41.985,-87.90]],
    [[41.97,-87.74],[42.02,-87.75],[42.07,-87.77],[42.13,-87.80],[42.18,-87.84],[42.25,-87.87],[42.33,-87.90],[42.48,-87.94]],
    [[41.985,-87.90],[42.00,-87.97],[42.03,-88.05],[42.06,-88.15],[42.07,-88.27],[42.10,-88.40],[42.14,-88.62]],
    [[41.86,-87.635],[41.84,-87.68],[41.82,-87.74],[41.79,-87.80],[41.76,-87.87],[41.72,-87.95],[41.66,-88.05],[41.58,-88.13],[41.50,-88.18],[41.36,-88.26]],
    [[41.875,-87.64],[41.875,-87.72],[41.875,-87.80],[41.88,-87.86],[41.90,-87.93],[41.95,-87.99],[42.03,-88.04],[42.10,-88.04],[42.20,-88.05]],
    [[41.86,-87.94],[41.84,-88.00],[41.81,-88.10],[41.79,-88.20],[41.78,-88.30],[41.76,-88.45],[41.73,-88.62]],
    [[41.60,-87.60],[41.65,-87.70],[41.72,-87.78],[41.78,-87.84],[41.85,-87.88],[41.92,-87.88],[41.98,-87.87],[42.06,-87.85],[42.14,-87.86],[42.20,-87.88],[42.25,-87.90]],
    [[41.57,-88.06],[41.65,-88.04],[41.72,-88.03],[41.80,-88.03],[41.87,-88.02],[41.93,-88.02],[42.00,-88.03]],
    [[41.50,-88.62],[41.52,-88.30],[41.53,-88.10],[41.56,-87.95],[41.57,-87.80],[41.57,-87.65],[41.58,-87.50],[41.58,-87.35],[41.60,-87.08]],
    [[41.72,-87.63],[41.65,-87.67],[41.57,-87.72],[41.48,-87.75],[41.36,-87.78]],
    [[41.72,-87.625],[41.66,-87.58],[41.60,-87.55],[41.58,-87.50]],
    [[41.77,-87.57],[41.72,-87.535],[41.68,-87.48],[41.645,-87.40],[41.625,-87.30],[41.63,-87.08]],
    [[41.58,-87.33],[41.50,-87.32],[41.36,-87.30]],
    [[41.875,-87.64],[41.90,-87.638],[41.95,-87.645],[41.99,-87.66]]
  ];
  const RIVERS = [
    [[42.50,-88.20],[42.36,-88.23],[42.24,-88.26],[42.10,-88.28],[42.00,-88.29],[41.90,-88.31],[41.80,-88.32],[41.72,-88.35],[41.64,-88.44],[41.58,-88.55]],
    [[42.48,-87.92],[42.30,-87.93],[42.15,-87.89],[42.03,-87.88],[41.95,-87.85],[41.87,-87.83],[41.82,-87.83],[41.76,-87.90],[41.68,-88.00],[41.60,-88.06],[41.53,-88.09],[41.45,-88.15],[41.36,-88.23]],
    [[41.888,-87.62],[41.886,-87.637],[41.86,-87.64],[41.84,-87.66],[41.82,-87.71],[41.80,-87.77],[41.77,-87.85]],
    [[41.888,-87.637],[41.92,-87.66],[41.96,-87.69],[42.02,-87.72],[42.08,-87.76]],
    [[41.73,-87.535],[41.68,-87.58],[41.66,-87.62],[41.65,-87.70]],
    [[41.98,-88.15],[41.85,-88.15],[41.72,-88.16],[41.60,-88.19],[41.48,-88.22]]
  ];
  const CORE = [41.88, -87.72];

  function inPoly(lat, lon, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [ai, oi] = poly[i], [aj, oj] = poly[j];
      if ((oi > lon) !== (oj > lon) && lat < (aj - ai) * (lon - oi) / (oj - oi) + ai) inside = !inside;
    }
    return inside;
  }
  const onLand = (lat, lon) => lat > EXT.latMin + 0.02 && lat < EXT.latMax - 0.02 && lon > EXT.lonMin + 0.02 && lon < EXT.lonMax - 0.02 && !inPoly(lat, lon, LAKE);
  const COS = Math.cos(41.88 * Math.PI / 180);
  const gdist = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * COS);

  // City lights: dense core, highway corridors, suburban centres
  const LIGHTS = [];
  {
    const hwPts = HIGHWAYS.flat();
    const subs = []; for (let i = 0; i < 26; i++) subs.push([lerp(41.45, 42.40, rng()), lerp(-88.45, -87.62, rng())]);
    let guard = 0;
    while (LIGHTS.length < 3200 && guard++ < 40000) {
      const r = rng(); let lat, lon;
      if (r < 0.42) { lat = CORE[0] + gauss() * 0.11; lon = CORE[1] + gauss() * 0.13; }
      else if (r < 0.72) { const p = pick(hwPts); lat = p[0] + gauss() * 0.018; lon = p[1] + gauss() * 0.024; }
      else { const c = subs[(rng() * subs.length) | 0]; lat = c[0] + gauss() * 0.035; lon = c[1] + gauss() * 0.045; }
      if (!onLand(lat, lon)) continue;
      LIGHTS.push({ lat, lon, a: 0.12 + rng() * 0.5, z: rng() < 0.08 ? 1.6 : 1, w: rng() < 0.25 });
    }
  }

  // ---------- network ----------
  const nodes = [], byType = [[], [], [], []], edges = [];
  function addNode(type, lat, lon) { const n = { type, lat, lon, idx: byType[type].length, appear: 0, hot: 0, x: 0, y: 0, s: 1, vis: false }; nodes.push(n); byType[type].push(n); return n; }
  // Suppliers: industrial corridors around the metro (50)
  {
    const hwPts = HIGHWAYS.flat(); let guard = 0;
    while (byType[0].length < 50 && guard++ < 20000) {
      const p = pick(hwPts);
      const lat = p[0] + gauss() * 0.05, lon = p[1] + gauss() * 0.06;
      const d = gdist([lat, lon], CORE);
      if (d < 0.16 || d > 0.62 || !onLand(lat, lon)) continue;
      if (byType[0].some(s => gdist([s.lat, s.lon], [lat, lon]) < 0.05)) continue;
      addNode(0, lat, lon);
    }
  }
  // Hubs (2): intermodal yards
  addNode(1, 41.47, -88.11);
  addNode(1, 41.935, -87.925);
  // Distribution centers (5)
  [[42.21, -87.94], [42.01, -88.04], [41.795, -87.86], [41.665, -88.09], [41.575, -87.61]].forEach(p => addNode(2, p[0], p[1]));
  // Points of sale (100): dense in the core, thinning into the suburbs
  {
    let guard = 0;
    while (byType[3].length < 100 && guard++ < 20000) {
      const lat = 41.89 + gauss() * 0.14, lon = -87.74 + gauss() * 0.17;
      if (!onLand(lat, lon) || gdist([lat, lon], CORE) > 0.5) continue;
      if (byType[3].some(s => gdist([s.lat, s.lon], [lat, lon]) < 0.02)) continue;
      addNode(3, lat, lon);
    }
  }
  const nearest = (n, list) => list.slice().sort((a, b) => gdist([a.lat, a.lon], [n.lat, n.lon]) - gdist([b.lat, b.lon], [n.lat, n.lon]));
  function addEdge(a, b, k) { const e = { a, b, kind: k, id: edges.length, len: 1, hi: 0 }; edges.push(e); return e; }
  byType[0].forEach(s => { const h = nearest(s, byType[1]); addEdge(s, h[0], 0); if (rng() < 0.3) addEdge(s, h[1], 0); });
  byType[2].forEach(d => { const h = nearest(d, byType[1]); addEdge(h[0], d, 1); addEdge(h[1], d, 1); });
  byType[3].forEach(p => addEdge(nearest(p, byType[2])[0], p, 2));
  const edgesByKind = [0, 1, 2].map(k => edges.filter(e => e.kind === k));
  nodes.forEach(n => { n.out = edges.filter(e => e.a === n); n.in = edges.filter(e => e.b === n); });

  // ---------- emblem + agents ----------
  const IMG = 512, IC = 256, IR = 254, AD = 136, DR = 90;
  const MAINS = [{ a: Math.PI, ech: 0 }, { a: -Math.PI / 2, ech: 1 }, { a: Math.PI / 2, ech: 2 }, { a: 0, ech: 3 }];
  MAINS.forEach(m => { m.x = 0; m.y = 0; m.glow = 0; });
  const NM = 96, wedgePts = [], discPts = [];
  (function buildOutlines() {
    const poly = [[0, AD]];
    for (let i = 0; i <= 40; i++) { const ang = -3 * Math.PI / 4 + (i / 40) * (Math.PI / 2); poly.push([Math.cos(ang) * IR, AD + Math.sin(ang) * IR]); }
    for (let k = 0; k < NM; k++) {
      const th = (k / NM) * TAU - Math.PI / 2, dx = Math.cos(th), dy = Math.sin(th);
      let best = Infinity;
      for (let i = 0; i < poly.length; i++) {
        const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length];
        const ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex;
        if (Math.abs(den) < 1e-9) continue;
        const t = (x1 * ey - y1 * ex) / den, u = (x1 * dy - y1 * dx) / den;
        if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6) best = Math.min(best, t);
      }
      wedgePts.push([dx * best, dy * best]); discPts.push([dx * DR, dy * DR]);
    }
  })();
  const img = new Image();
  img.src = canvas.dataset.emblem || 'assets/emblem.png';

  // Glow sprites
  function sprite(inner, mid) {
    const c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.16, inner); grd.addColorStop(0.42, mid); grd.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 64, 64); return c;
  }
  const SPR_INFO = sprite('rgba(156,203,255,.95)', 'rgba(94,166,255,.35)');
  const SPR_MAT = sprite('rgba(242,245,248,.95)', 'rgba(197,204,211,.28)');

  // ---------- camera / projection ----------
  let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, K = 1000, F = 1500, TILT = 0.9, ca = 1, sa = 0, LAT0 = 41.86, LON0 = -87.84, Z = 1;
  function setCamera(t) {
    const base = Math.max(W * 1.08, H * 0.95);
    const intro = reduce ? 1 : easeOut(span(t, 0, 5));
    K = base * lerp(0.78, 1, intro) * (1 + 0.035 * Math.sin(t * 0.045));
    TILT = lerp(0.55, 0.92, reduce ? 1 : ease(span(t, 0, 5.5))) + 0.025 * Math.sin(t * 0.06);
    ca = Math.cos(TILT); sa = Math.sin(TILT);
    F = 1.15 * Math.max(W, H);
    LAT0 = 41.86 + 0.018 * Math.sin(t * 0.05);
    LON0 = -87.88 + (W < H ? 0.07 : 0) + 0.025 * Math.sin(t * 0.037);
    cx = W * 0.5; cy = H * (W < H ? 0.52 : 0.5);
    Z = K / 1500;
  }
  // project (lat, lon, height in plane px) -> [sx, sy, scale]
  function P(lat, lon, h = 0) {
    const px = (lon - LON0) * COS * K, py = -(lat - LAT0) * K;
    const Y = py * ca - h * sa, Zc = py * sa + h * ca;
    const s = F / (F - Zc);
    return [cx + px * s, cy + Y * s, s];
  }
  const planeLen = (a, b) => gdist([a.lat, a.lon], [b.lat, b.lon]) * K;

  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reduce && W && H) draw(30, 0);
  }

  // ---------- particles ----------
  let mats = [], infos = [], beams = [];
  // ground curve between two nodes, bowed sideways
  function groundAt(e, t) {
    const a = e.a, b = e.b;
    const dLat = b.lat - a.lat, dLon = b.lon - a.lon;
    const bow = (e.id % 2 ? 1 : -1) * 0.12;
    const mLat = (a.lat + b.lat) / 2 - dLon * COS * bow, mLon = (a.lon + b.lon) / 2 + dLat / COS * bow;
    const u = 1 - t;
    return [u * u * a.lat + 2 * u * t * mLat + t * t * b.lat, u * u * a.lon + 2 * u * t * mLon + t * t * b.lon];
  }
  function spawnMat(e) { const L = planeLen(e.a, e.b) / Z; mats.push({ e, t: 0, v: rand(70, 100) / (L + 30) }); }
  // information: 3x the previous speed, upstream, on an elevated arc
  function spawnInfo(e, rev = true) { const L = planeLen(e.a, e.b) / Z; infos.push({ e, t: 0, v: rand(450, 660) / (L + 40), rev }); }
  function spawnBeam(m, node, strong) { beams.push({ m, node, t: 0, v: strong ? 1.6 : 2.2, strong }); }

  // ---------- drawing helpers ----------
  function path(points, h = 0) {
    ctx.beginPath();
    let started = false;
    for (const p of points) {
      const [x, y] = P(p[0], p[1], h);
      if (!started) { ctx.moveTo(x, y); started = true; } else ctx.lineTo(x, y);
    }
  }
  function glyph(type, x, y, s) {
    ctx.beginPath();
    if (type === 0) {
      ctx.moveTo(x - s, y + s * 0.8); ctx.lineTo(x - s, y - s * 0.15); ctx.lineTo(x - s * 0.34, y - s * 0.6); ctx.lineTo(x - s * 0.34, y - s * 0.15);
      ctx.lineTo(x + s * 0.32, y - s * 0.6); ctx.lineTo(x + s * 0.32, y - s * 0.15); ctx.lineTo(x + s, y - s * 0.6); ctx.lineTo(x + s, y + s * 0.8); ctx.closePath();
    } else if (type === 1) {
      for (let i = 0; i < 6; i++) { const a = i * TAU / 6 - Math.PI / 2; ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * s, y + Math.sin(a) * s); }
      ctx.closePath();
    } else if (type === 2) {
      ctx.moveTo(x - s, y + s * 0.78); ctx.lineTo(x - s, y - s * 0.15); ctx.lineTo(x, y - s * 0.8); ctx.lineTo(x + s, y - s * 0.15); ctx.lineTo(x + s, y + s * 0.78); ctx.closePath();
    } else {
      ctx.arc(x, y, s, 0, TAU);
    }
  }
  function drawPiece(k, x, y, rot, scale, morph) {
    const m = MAINS[k];
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
    ctx.beginPath();
    for (let i = 0; i < NM; i++) { const px = lerp(wedgePts[i][0], discPts[i][0], morph), py = lerp(wedgePts[i][1], discPts[i][1], morph); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.closePath();
    ctx.save(); ctx.clip(); ctx.translate(0, AD); ctx.rotate(-Math.PI / 2 - m.a); ctx.drawImage(img, -IC, -IC, IMG, IMG); ctx.restore();
    ctx.lineWidth = 1.5 / scale; ctx.strokeStyle = rgba(C.ion, 0.35 + 0.45 * morph); ctx.stroke();
    ctx.restore();
  }

  // ---------- timeline ----------
  const T_LOGO = 1.0, T_HOLD = 2.3, T_SPLIT = 3.1, T_DOCK = 4.9, LIVE = 7.6;
  // deployment order: suppliers, hubs, DCs, points of sale
  {
    const W0 = [[4.6, 6.0], [5.2, 5.5], [5.6, 6.1], [6.0, 7.3]];
    byType.forEach((list, k) => {
      const sorted = list.slice().sort((a, b) => gdist([a.lat, a.lon], CORE) - gdist([b.lat, b.lon], CORE));
      sorted.forEach((n, i) => { n.appear = lerp(W0[k][0], W0[k][1], list.length > 1 ? i / (list.length - 1) : 0); n.beamed = false; });
    });
  }

  // agent screen positions (top band, leaving the centre for the crawl)
  function placeAgents(t) {
    const portrait = W < H;
    const xs = portrait ? [0.14, 0.38, 0.62, 0.86] : [0.1, 0.27, 0.73, 0.9];
    const y = portrait ? H * 0.135 : H * 0.18;
    MAINS.forEach(m => { m.x = W * xs[m.ech]; m.y = y + Math.sin(t * 0.8 + m.ech) * 3; });
  }

  let matAcc = 0, infoAcc = 0, beamAcc = 0;

  function draw(t, dt) {
    if (!W || !H) { resize(); if (!W || !H) return; }
    ctx.clearRect(0, 0, W, H);
    if (!img.complete || !img.naturalWidth) return;
    setCamera(t);
    placeAgents(t);
    const mapA = reduce ? 1 : easeOut(span(t, 0, 2.2));
    const rAgent = clamp(Math.min(W, H) * 0.034, 17, 32);

    // --- lat/lon grid ---
    ctx.save();
    ctx.globalAlpha = mapA;
    ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(94,166,255,0.07)';
    for (let lat = 41.4; lat <= 42.5; lat += 0.1) { path([[lat, EXT.lonMin], [lat, EXT.lonMax]]); ctx.stroke(); }
    for (let lon = -88.6; lon <= -87.1; lon += 0.1) { path([[EXT.latMin, lon], [EXT.latMax, lon]]); ctx.stroke(); }

    // --- lake ---
    path(LAKE); ctx.closePath();
    const [lx1, ly1] = P(41.9, -87.6), [lx2, ly2] = P(41.9, -86.9);
    const lg = ctx.createLinearGradient(lx1, ly1, lx2, ly2);
    lg.addColorStop(0, 'rgba(10,40,90,0.55)'); lg.addColorStop(1, 'rgba(3,12,30,0.85)');
    ctx.fillStyle = lg; ctx.fill();
    // shoreline glow
    path(SHORE);
    ctx.strokeStyle = 'rgba(94,166,255,0.18)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = 'rgba(140,195,255,0.75)'; ctx.lineWidth = 1.4; ctx.stroke();
    // lake depth contours
    ctx.setLineDash([2, 6]); ctx.lineWidth = 1;
    [0.04, 0.09, 0.16].forEach((off, i) => {
      path(SHORE.map(p => [p[0], p[1] + off])); ctx.strokeStyle = `rgba(94,166,255,${0.12 - i * 0.03})`; ctx.stroke();
    });
    ctx.setLineDash([]);

    // --- rivers ---
    ctx.lineWidth = 1.1; ctx.strokeStyle = 'rgba(80,150,230,0.32)';
    RIVERS.forEach(r => { path(r); ctx.stroke(); });

    // --- highways ---
    HIGHWAYS.forEach(hw => {
      path(hw);
      ctx.strokeStyle = 'rgba(120,170,235,0.09)'; ctx.lineWidth = 5; ctx.stroke();
      ctx.strokeStyle = 'rgba(170,200,240,0.32)'; ctx.lineWidth = 1.1; ctx.stroke();
    });

    // --- city lights ---
    for (const L of LIGHTS) {
      const [x, y, s] = P(L.lat, L.lon);
      if (x < -4 || x > W + 4 || y < -4 || y > H + 4) continue;
      const sz = Math.max(0.8, 1.15 * s * L.z * Z);
      ctx.fillStyle = L.w ? `rgba(242,220,170,${L.a * 0.7})` : `rgba(160,200,255,${L.a})`;
      ctx.fillRect(x - sz / 2, y - sz / 2, sz, sz);
    }
    ctx.restore();

    // --- node positions ---
    for (const n of nodes) {
      const [x, y, s] = P(n.lat, n.lon);
      n.x = x; n.y = y; n.s = s;
      n.a = reduce ? 1 : easeOut(span(t, n.appear, n.appear + 0.5));
    }

    // --- ground lanes (material routes) ---
    ctx.save();
    ctx.lineCap = 'round';
    for (const e of edges) {
      const a = Math.min(e.a.a, e.b.a);
      if (a <= 0) continue;
      const pts = []; for (let i = 0; i <= 14; i++) pts.push(groundAt(e, i / 14));
      path(pts);
      const base = e.kind === 2 ? 0.16 : e.kind === 1 ? 0.34 : 0.22;
      ctx.strokeStyle = rgba(C.ion, base * a); ctx.lineWidth = e.kind === 1 ? 1.6 : 1; ctx.stroke();
      if (e.hi > 0.01) { ctx.strokeStyle = rgba(C.ionHi, 0.6 * e.hi); ctx.lineWidth = 2.2; ctx.stroke(); e.hi = Math.max(0, e.hi - dt * 0.8); }
    }
    ctx.restore();

    // --- flows ---
    const live = t >= LIVE || reduce;
    if (live && dt > 0) {
      matAcc += dt * 11; infoAcc += dt * 14; beamAcc += dt * 1.4;
      while (matAcc >= 1) { matAcc -= 1; const r = Math.random(); spawnMat(pick(edgesByKind[r < 0.32 ? 0 : r < 0.5 ? 1 : 2])); }
      while (infoAcc >= 1) { infoAcc -= 1; const r = Math.random(); spawnInfo(pick(edgesByKind[r < 0.25 ? 0 : r < 0.42 ? 1 : 2])); }
      while (beamAcc >= 1) { beamAcc -= 1; const m = pick(MAINS); spawnBeam(m, pick(byType[m.ech]), false); }
    }

    // material: large dots on the ground (3x the previous size)
    ctx.save();
    mats = mats.filter(p => {
      p.t += p.v * dt;
      if (p.t >= 1) { p.e.b.hot = 1; return false; }
      const [lat, lon] = groundAt(p.e, p.t);
      const [x, y, s] = P(lat, lon);
      const r = 6.3 * s * Z;
      const a = Math.min(1, Math.sin(Math.PI * p.t) * 4);
      ctx.globalAlpha = a * 0.55;
      ctx.drawImage(SPR_MAT, x - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8);
      ctx.globalAlpha = a;
      ctx.fillStyle = C.white; ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, TAU); ctx.fill();
      return true;
    });
    ctx.restore();

    // --- nodes ---
    for (const n of nodes) {
      if (n.a <= 0) continue;
      const { x, y, s } = n;
      if (x < -40 || x > W + 40 || y < -40 || y > H + 60) continue;
      n.hot = Math.max(0, n.hot - dt * 1.8);
      const g = s * Z;
      ctx.save();
      ctx.globalAlpha = n.a;
      if (n.type === 1 || n.type === 2) {
        // light pillar
        const hgt = (n.type === 1 ? 95 : 70) * g;
        const pg = ctx.createLinearGradient(x, y, x, y - hgt);
        pg.addColorStop(0, rgba(n.type === 1 ? C.ionHi : C.ion, 0.55)); pg.addColorStop(1, rgba(C.ion, 0));
        ctx.fillStyle = pg; ctx.fillRect(x - 2.2 * g, y - hgt, 4.4 * g, hgt);
        // footprint ring
        ctx.strokeStyle = rgba(C.ion, 0.5); ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(x, y, 16 * g, 16 * g * ca, 0, 0, TAU); ctx.stroke();
        const ph = (t * 0.7 + n.idx * 0.3) % 1;
        ctx.strokeStyle = rgba(C.ion, 0.45 * (1 - ph));
        ctx.beginPath(); ctx.ellipse(x, y, (16 + ph * 26) * g, (16 + ph * 26) * g * ca, 0, 0, TAU); ctx.stroke();
      }
      if (n.hot > 0.05) { ctx.globalAlpha = n.a * n.hot * 0.6; ctx.drawImage(SPR_INFO, x - 14 * g, y - 14 * g, 28 * g, 28 * g); ctx.globalAlpha = n.a; }
      const sz = [6.5, 10, 9, 3.4][n.type] * g;
      const gy = n.type === 3 ? y : y - sz * 0.9;
      glyph(n.type, x, gy, sz);
      ctx.fillStyle = n.type === 3 ? rgba(C.ionHi, 0.9) : '#08182F'; ctx.fill();
      ctx.lineWidth = n.type === 3 ? 1 : 1.4; ctx.strokeStyle = n.type === 3 ? rgba(C.white, 0.85) : (n.type === 0 ? C.ti : C.ionHi); ctx.stroke();
      if (n.type === 1) { ctx.fillStyle = C.ion; ctx.beginPath(); ctx.arc(x, gy, sz * 0.25, 0, TAU); ctx.fill(); }
      ctx.restore();
    }

    // --- information: fast comets on elevated arcs ---
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    infos = infos.filter(p => {
      p.t += p.v * dt;
      if (p.t >= 1) { (p.rev ? p.e.a : p.e.b).hot = 1; return false; }
      const L = planeLen(p.e.a, p.e.b), hMax = Math.min(0.28 * L, 170 * Z);
      const pt = tt => { const [la, lo] = groundAt(p.e, tt); return P(la, lo, Math.sin(Math.PI * tt) * hMax); };
      const tt = p.rev ? 1 - p.t : p.t;
      ctx.beginPath();
      const steps = 8;
      for (let i = 0; i <= steps; i++) {
        const q = clamp(p.rev ? tt + i * 0.03 : tt - i * 0.03);
        const [x, y] = pt(q); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      const [hx, hy, hs] = pt(tt), [tx, ty] = pt(clamp(p.rev ? tt + 0.24 : tt - 0.24));
      const g = ctx.createLinearGradient(hx, hy, tx, ty);
      g.addColorStop(0, rgba(C.ionHi, 0.95)); g.addColorStop(1, rgba(C.ion, 0));
      ctx.strokeStyle = g; ctx.lineWidth = 1.8 * hs * Z; ctx.lineCap = 'round'; ctx.stroke();
      const r = 9 * hs * Z; ctx.drawImage(SPR_INFO, hx - r, hy - r, r * 2, r * 2);
      return true;
    });
    ctx.restore();

    // --- deployment and orchestration beams (agent -> node) ---
    if (!reduce) for (const n of nodes) if (!n.beamed && t >= n.appear - 0.35) { n.beamed = true; spawnBeam(MAINS.find(m => m.ech === n.type), n, true); }
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    beams = beams.filter(b => {
      b.t += b.v * dt;
      if (b.t >= 1.35) return false;
      const m = b.m, n = b.node;
      const head = clamp(b.t), tail = clamp(b.t - 0.45);
      const mx = (m.x + n.x) / 2, my = Math.min(m.y, n.y) + Math.abs(n.y - m.y) * 0.15;
      const q = tt => { const u = 1 - tt; return [u * u * m.x + 2 * u * tt * mx + tt * tt * n.x, u * u * m.y + 2 * u * tt * my + tt * tt * n.y]; };
      const [hx, hy] = q(head), [tx, ty] = q(tail);
      const g = ctx.createLinearGradient(tx, ty, hx, hy);
      g.addColorStop(0, rgba(C.ion, 0)); g.addColorStop(1, rgba(C.ionHi, b.strong ? 0.75 : 0.45));
      ctx.strokeStyle = g; ctx.lineWidth = b.strong ? 1.6 : 1.1;
      ctx.beginPath(); for (let i = 0; i <= 10; i++) { const [x, y] = q(lerp(tail, head, i / 10)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
      if (b.t >= 1 && b.t < 1.35) { const k = (b.t - 1) / 0.35; const g2 = n.s * Z; ctx.strokeStyle = rgba(C.ionHi, 0.8 * (1 - k)); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.ellipse(n.x, n.y, (6 + k * 22) * g2, (6 + k * 22) * g2 * ca, 0, 0, TAU); ctx.stroke(); if (k < 0.1) m.glow = 1; }
      return true;
    });
    ctx.restore();

    // --- emblem intro, split, and the four orchestration agents ---
    const ecx = W / 2, ecy = H * 0.46;
    const k0 = Math.min(W, H) * 0.2 / IR, k1 = rAgent / DR;
    if (!reduce && t < T_HOLD) {
      const intro = easeOut(span(t, 0.2, T_LOGO + 0.2)), sc = k0 * lerp(0.82, 1, intro), Rr = IR * sc;
      ctx.save();
      ctx.globalAlpha = intro;
      const gg = ctx.createRadialGradient(ecx, ecy, Rr * 0.8, ecx, ecy, Rr * 1.8);
      gg.addColorStop(0, rgba(C.ion, 0.35)); gg.addColorStop(1, rgba(C.ion, 0));
      ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(ecx, ecy, Rr * 1.8, 0, TAU); ctx.fill();
      ctx.strokeStyle = rgba(C.ion, 0.5); ctx.setLineDash([2, 7]); ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(ecx, ecy, Rr * 1.16, t * 0.4, t * 0.4 + TAU); ctx.stroke(); ctx.setLineDash([]);
      ctx.drawImage(img, ecx - IC * sc, ecy - IC * sc, IMG * sc, IMG * sc);
      const cue = span(t, T_HOLD - 0.6, T_HOLD);
      if (cue > 0) { ctx.strokeStyle = rgba(C.ion, 0.75 * (1 - cue)); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ecx, ecy, Rr * (1 + cue * 0.5), 0, TAU); ctx.stroke(); }
      ctx.restore();
    } else {
      const gap = reduce ? 1 : ease(span(t, T_HOLD, T_SPLIT));
      const travel = reduce ? 1 : ease(span(t, T_SPLIT, T_DOCK));
      const seam = reduce ? 0 : Math.sin(Math.PI * span(t, T_HOLD, T_SPLIT));
      if (seam > 0.01) {
        ctx.save(); ctx.globalAlpha = seam * 0.7;
        const gg = ctx.createRadialGradient(ecx, ecy, 0, ecx, ecy, IR * k0);
        gg.addColorStop(0, C.ionHi); gg.addColorStop(1, rgba(C.ion, 0));
        ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(ecx, ecy, IR * k0, 0, TAU); ctx.fill(); ctx.restore();
      }
      // agent-to-agent negotiation link
      if (travel >= 1) {
        ctx.save();
        ctx.strokeStyle = rgba(C.ion, 0.28); ctx.setLineDash([3, 6]); ctx.lineDashOffset = -t * 14; ctx.lineWidth = 1;
        const ord = MAINS.slice().sort((p, q) => p.ech - q.ech);
        ctx.beginPath(); ord.forEach((m, i) => i ? ctx.lineTo(m.x, m.y) : ctx.moveTo(m.x, m.y)); ctx.stroke();
        ctx.restore();
      }
      [1, 0, 3, 2].forEach(k => {
        const m = MAINS[k], dir = [Math.cos(m.a), Math.sin(m.a)], off = gap * Math.min(W, H) * 0.05;
        const sx = ecx + dir[0] * (AD * k0 + off), sy = ecy + dir[1] * (AD * k0 + off);
        const u = 1 - travel;
        const ctlx = lerp(sx, m.x, 0.5) + dir[0] * H * 0.1, ctly = lerp(sy, m.y, 0.5) + dir[1] * H * 0.1;
        const x = u * u * sx + 2 * u * travel * ctlx + travel * travel * m.x;
        const y = u * u * sy + 2 * u * travel * ctly + travel * travel * m.y;
        let r0 = m.a + Math.PI / 2; if (r0 > Math.PI) r0 -= TAU;
        const dock = reduce ? 1 : span(t, T_DOCK - 0.3, T_DOCK + 0.5);
        if (dock > 0) {
          m.glow = Math.max(0, m.glow - dt * 1.4);
          ctx.save(); ctx.globalAlpha = dock;
          const gg = ctx.createRadialGradient(m.x, m.y, rAgent * 0.8, m.x, m.y, rAgent * 2.6);
          gg.addColorStop(0, rgba(C.ion, 0.32 + m.glow * 0.4)); gg.addColorStop(1, rgba(C.ion, 0));
          ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(m.x, m.y, rAgent * 2.6, 0, TAU); ctx.fill();
          ctx.strokeStyle = rgba(C.ion, 0.5); ctx.lineWidth = 1; ctx.setLineDash([2, 4]);
          ctx.beginPath(); ctx.arc(m.x, m.y, rAgent * 1.38, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
          ctx.strokeStyle = C.ion; ctx.lineWidth = 2; ctx.lineCap = 'round';
          const s0 = t * (k % 2 ? -0.9 : 0.7) + k;
          ctx.beginPath(); ctx.arc(m.x, m.y, rAgent * 1.2, s0, s0 + 1.1); ctx.stroke();
          ctx.beginPath(); ctx.arc(m.x, m.y, rAgent * 1.2, s0 + Math.PI, s0 + Math.PI + 0.5); ctx.stroke();
          ctx.restore();
        }
        drawPiece(k, x, y, lerp(r0, 0, travel), lerp(k0, k1, travel), ease(span(travel, 0.15, 1)));
      });
    }
  }

  // ---------- Star Wars crawl: value proposition, then COMING SOON ----------
  const crawl = document.querySelector('.crawl');
  const plane = document.querySelector('.crawl-plane');
  const parts = [...document.querySelectorAll('.crawl-text')];
  const CRAWL_START = 6.2, SPEED = [80, 68];   // plane px per second
  let crawlIdx = 0, crawlStart = CRAWL_START;
  function crawlFrame(t) {
    if (!plane || !parts.length) return;
    if (reduce) {
      parts[0].style.opacity = 1; parts[0].style.transform = `translate3d(0, ${-plane.clientHeight * 0.55 - parts[0].offsetHeight}px, 0)`;
      return;
    }
    if (t < crawlStart) { parts.forEach(p => { p.style.opacity = 0; }); return; }
    const el = parts[crawlIdx];
    const dist = plane.clientHeight * 1.75 + el.offsetHeight;
    const y = (t - crawlStart) * SPEED[crawlIdx];
    if (y > dist) {
      el.style.opacity = 0;
      crawlIdx = (crawlIdx + 1) % parts.length;
      crawlStart = t + 0.6;
      return;
    }
    parts.forEach((p, i) => { if (i !== crawlIdx) p.style.opacity = 0; });
    el.style.opacity = Math.min(1, y / 120);
    el.style.transform = `translate3d(0, ${-y}px, 0)`;
  }

  // ---------- loop ----------
  let start = 0, last = 0, raf = 0, running = false, pausedAt = 0, offset = 0;
  function tick(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05); last = now;
    const t = (now - start - offset) / 1000;
    try { draw(t, dt); crawlFrame(t); }
    finally { raf = requestAnimationFrame(tick); }
  }
  function play() {
    if (running || reduce || document.hidden) return;
    running = true;
    const n = performance.now();
    if (!start) start = n; else offset += n - pausedAt;
    last = n; raf = requestAnimationFrame(tick);
  }
  function pause() { if (!running) return; running = false; pausedAt = performance.now(); cancelAnimationFrame(raf); }

  const ready = () => {
    resize();
    if (reduce) { draw(30, 0); crawlFrame(30); } else play();
  };
  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.all([fontsReady, new Promise(r => { if (img.complete && img.naturalWidth) r(); else { img.onload = r; img.onerror = r; } })]).then(ready);
  window.addEventListener('resize', () => { resize(); if (reduce) crawlFrame(30); });
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : play());
})();
