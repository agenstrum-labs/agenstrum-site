// AGENSTRUM Labs — coming-soon placeholder.
//
// A live 3D digital twin of a regional supply chain drawn on a tilted,
// unlabeled map (coastline, state borders, highways, rivers, city lights;
// geography approximates Brazil's Southeast region). The AGENSTRUM emblem splits into its four
// orchestration agents, one per echelon (suppliers, hubs, DCs, points of sale),
// which deploy the network: 50 suppliers, 2 hubs, 5 DCs and 250 points of sale.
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
    ok: '#3CC48A', warn: '#F2A541', bad: '#F06A6E', lakeA: '#04142C', lakeB: '#061C3D'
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
  // Brazil's Southeast region (four states) with its coast, state borders,
  // main highways, rivers and city lights. No place names are drawn.
  const EXT = { latMin: -27.6, latMax: -12.8, lonMin: -55.0, lonMax: -36.5 };
  // Coastline, north-east to south-west; the ocean lies to the south-east
  const SHORE = [[-16.40,-38.98],[-16.90,-39.12],[-17.50,-39.18],[-17.90,-39.36],[-18.10,-39.55],[-18.35,-39.67],[-18.70,-39.73],[-19.20,-39.70],[-19.65,-39.80],[-19.90,-40.07],[-20.10,-40.18],[-20.32,-40.29],[-20.55,-40.38],[-20.67,-40.50],[-20.82,-40.64],[-21.04,-40.83],[-21.30,-40.97],[-21.62,-41.02],[-21.85,-41.00],[-22.04,-41.05],[-22.20,-41.45],[-22.38,-41.78],[-22.55,-41.95],[-22.75,-41.88],[-22.88,-42.02],[-22.97,-42.03],[-22.93,-42.50],[-22.96,-42.82],[-22.93,-43.08],[-22.82,-43.04],[-22.68,-43.07],[-22.70,-43.22],[-22.82,-43.25],[-22.92,-43.17],[-22.99,-43.19],[-23.01,-43.37],[-23.05,-43.55],[-23.00,-43.75],[-22.95,-43.95],[-23.00,-44.10],[-23.02,-44.32],[-23.22,-44.71],[-23.36,-44.85],[-23.44,-45.07],[-23.62,-45.41],[-23.80,-45.40],[-23.82,-45.75],[-23.85,-46.14],[-23.98,-46.30],[-24.02,-46.42],[-24.32,-46.99],[-24.71,-47.55],[-25.02,-47.93],[-25.30,-48.10],[-25.55,-48.35],[-25.95,-48.60],[-26.50,-48.62],[-27.00,-48.55],[-27.60,-48.50]];
  const OCEAN = SHORE.concat([[-28.5,-48.5],[-28.5,-35.5],[-16.4,-35.5]]);
  // The region's outline: the coast, then the inland borders anticlockwise from the south-west
  const INLAND = [[-25.25,-48.20],[-24.95,-48.55],[-24.65,-48.90],[-24.30,-49.25],[-23.95,-49.45],[-23.55,-49.65],[-23.15,-50.00],[-22.95,-50.55],[-22.85,-51.20],[-22.65,-52.15],[-22.55,-52.85],[-22.65,-53.05],[-22.20,-52.75],[-21.70,-52.20],[-21.20,-51.90],[-20.70,-51.60],[-20.20,-51.10],[-20.08,-51.00],[-19.85,-50.95],[-19.50,-50.75],[-19.00,-50.50],[-18.60,-49.80],[-18.40,-49.20],[-18.35,-48.40],[-18.20,-47.70],[-17.60,-47.30],[-17.00,-47.40],[-16.30,-47.40],[-15.80,-47.30],[-15.30,-46.50],[-14.90,-46.10],[-14.45,-45.60],[-14.25,-44.50],[-14.60,-43.80],[-14.90,-42.90],[-15.20,-42.20],[-15.60,-41.40],[-15.90,-40.60],[-16.05,-39.95],[-16.80,-40.10],[-17.40,-40.25],[-17.90,-40.30],[-18.10,-39.95]];
  const REGION = SHORE.slice(SHORE.findIndex(p => p[0] === -18.35), SHORE.findIndex(p => p[0] === -25.30) + 1).concat(INLAND);
  // Borders between the four states (drawn dashed)
  const BORDERS = [
    [[-17.90,-40.30],[-18.50,-40.95],[-19.20,-41.15],[-19.50,-41.05],[-19.90,-41.30],[-20.30,-41.75],[-20.60,-41.85],[-20.85,-41.88]],
    [[-20.85,-41.88],[-21.10,-41.50],[-21.25,-41.10],[-21.30,-40.97]],
    [[-20.85,-41.88],[-21.40,-42.20],[-21.70,-42.50],[-21.90,-42.90],[-22.00,-43.20],[-22.10,-43.60],[-22.30,-44.00],[-22.40,-44.60]],
    [[-22.40,-44.60],[-22.65,-44.75],[-22.90,-44.75],[-23.25,-44.75],[-23.36,-44.85]],
    [[-22.40,-44.60],[-22.60,-45.20],[-22.80,-45.70],[-22.90,-46.10],[-22.75,-46.45],[-22.30,-46.60],[-21.90,-46.70],[-21.50,-46.90],[-21.00,-46.95],[-20.50,-47.30],[-20.10,-47.60],[-20.05,-48.30],[-20.15,-48.90],[-19.95,-49.60],[-20.00,-50.30],[-20.08,-51.00]]
  ];
  const HIGHWAYS = [
    [[-23.55,-46.63],[-23.19,-45.88],[-23.03,-45.55],[-22.66,-45.00],[-22.47,-44.45],[-22.52,-44.10],[-22.80,-43.35]],                       // SP - Rio
    [[-23.55,-46.63],[-23.72,-46.85],[-24.20,-47.60],[-24.50,-48.10],[-24.90,-48.50],[-25.40,-49.20]],                                       // SP - south
    [[-23.45,-46.55],[-23.00,-46.55],[-22.60,-46.40],[-22.23,-45.94],[-21.69,-45.25],[-21.24,-45.00],[-20.69,-44.83],[-19.97,-44.20],[-19.92,-43.95]], // SP - BH
    [[-22.80,-43.30],[-22.51,-43.18],[-22.12,-43.21],[-21.76,-43.35],[-21.24,-43.77],[-20.67,-43.79],[-19.92,-43.95],[-19.47,-44.25],[-18.20,-45.25],[-17.22,-46.87],[-16.00,-47.60]], // Rio - BH - north-west
    [[-22.80,-43.30],[-22.41,-42.97],[-21.89,-42.70],[-21.13,-42.37],[-19.79,-42.14],[-18.85,-41.95],[-17.86,-41.51],[-16.60,-41.00],[-15.90,-40.80]], // Rio - north-east
    [[-22.88,-43.10],[-22.71,-42.62],[-22.10,-41.85],[-21.75,-41.32],[-20.85,-41.11],[-20.60,-40.60],[-20.30,-40.35],[-19.39,-40.07],[-18.72,-39.86],[-17.90,-39.80]], // coastal north
    [[-22.90,-43.60],[-23.00,-44.30],[-23.22,-44.71],[-23.43,-45.08],[-23.62,-45.41],[-23.85,-46.14],[-23.96,-46.33]],                     // coastal south
    [[-23.60,-46.60],[-23.96,-46.33]],
    [[-23.50,-46.75],[-23.19,-46.88],[-22.90,-47.06],[-22.56,-47.40],[-21.99,-47.43],[-21.18,-47.81],[-20.04,-47.75],[-19.75,-47.93],[-18.92,-48.28],[-18.00,-48.60]], // SP - interior - north
    [[-22.56,-47.40],[-22.01,-47.89],[-21.79,-48.18],[-20.82,-49.38],[-20.10,-50.00]],
    [[-23.55,-46.70],[-23.50,-47.45],[-22.89,-48.44],[-22.32,-49.06],[-21.67,-49.74],[-21.21,-50.43],[-20.90,-51.38],[-20.70,-51.90]],     // SP - west
    [[-23.50,-47.45],[-22.98,-49.87],[-22.66,-50.41],[-22.12,-51.39],[-21.90,-52.10]],
    [[-20.30,-40.35],[-20.25,-41.00],[-20.26,-42.03],[-20.40,-42.90],[-19.92,-43.95],[-19.60,-45.00],[-19.59,-46.94],[-19.75,-47.93]],     // Vitória - BH - west
    [[-19.92,-43.95],[-19.47,-42.54],[-18.85,-41.95]],
    [[-19.92,-43.95],[-18.76,-44.43],[-16.73,-43.86],[-15.40,-43.50]],
    [[-16.73,-43.86],[-17.35,-44.94],[-18.58,-46.52],[-18.92,-48.28]],
    [[-19.92,-43.95],[-20.14,-44.89],[-20.72,-46.61],[-21.18,-47.81]],
    [[-20.82,-49.38],[-19.90,-49.45],[-18.90,-49.40]]
  ];
  const RIVERS = [
    [[-23.50,-46.40],[-23.50,-46.90],[-23.20,-47.40],[-22.70,-48.00],[-22.50,-48.60],[-22.00,-49.30],[-21.50,-50.00],[-21.00,-50.60],[-20.65,-51.30],[-20.75,-51.65]],
    [[-22.10,-44.60],[-21.30,-45.20],[-20.80,-46.00],[-20.30,-47.00],[-20.10,-47.60],[-20.05,-48.50],[-20.00,-49.50],[-20.08,-51.00]],
    [[-20.30,-46.30],[-19.40,-45.60],[-18.30,-45.20],[-17.35,-44.94],[-16.40,-44.70],[-15.50,-44.30],[-14.60,-43.90],[-13.80,-43.50]],
    [[-20.40,-43.00],[-19.50,-42.50],[-18.85,-41.95],[-19.30,-41.00],[-19.40,-40.10],[-19.65,-39.82]],
    [[-23.20,-45.90],[-22.66,-45.00],[-22.47,-44.45],[-22.52,-44.10],[-22.12,-43.20],[-21.88,-42.70],[-21.75,-41.32],[-21.62,-41.03]],
    [[-18.00,-43.50],[-16.80,-42.00],[-16.40,-41.00],[-15.90,-39.90]],
    [[-20.08,-51.00],[-20.70,-51.60],[-21.70,-52.20],[-22.65,-53.05],[-23.50,-54.10]],
    [[-20.08,-51.00],[-19.50,-50.75],[-18.60,-49.80],[-18.40,-49.20]]
  ];
  // Metro areas and towns: [lat, lon, weight]
  const METROS = [[-23.55,-46.63,3.0],[-22.88,-43.35,2.0],[-19.92,-43.95,1.5],[-22.90,-47.06,1.0],[-20.30,-40.35,0.8],[-23.96,-46.36,0.5],[-23.19,-45.88,0.6],[-23.50,-47.45,0.5],
                  [-21.18,-47.81,0.6],[-20.82,-49.38,0.4],[-22.32,-49.06,0.35],[-22.12,-51.39,0.3],[-21.21,-50.43,0.25],[-22.21,-49.95,0.25],[-22.72,-47.65,0.35],[-20.54,-47.40,0.25],
                  [-18.92,-48.28,0.5],[-19.75,-47.93,0.3],[-21.76,-43.35,0.45],[-16.73,-43.86,0.35],[-18.85,-41.95,0.3],[-19.47,-42.54,0.3],[-20.14,-44.89,0.25],[-21.79,-46.56,0.2],
                  [-22.23,-45.94,0.25],[-21.55,-45.43,0.25],[-22.52,-44.10,0.35],[-22.51,-43.18,0.25],[-21.75,-41.32,0.35],[-22.37,-41.79,0.25],[-22.88,-42.02,0.2],[-20.85,-41.11,0.2],
                  [-19.39,-40.07,0.2],[-17.86,-41.51,0.15],[-18.58,-46.52,0.15],[-22.01,-47.89,0.25],[-21.79,-48.18,0.2]];
  const CORE = [-22.3, -45.6];

  function inPoly(lat, lon, poly) {
    let inside = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [ai, oi] = poly[i], [aj, oj] = poly[j];
      if ((oi > lon) !== (oj > lon) && lat < (aj - ai) * (lon - oi) / (oj - oi) + ai) inside = !inside;
    }
    return inside;
  }
  const onLand = (lat, lon) => lat > EXT.latMin && lat < EXT.latMax && lon > EXT.lonMin && lon < EXT.lonMax && !inPoly(lat, lon, OCEAN);
  const inRegion = (lat, lon) => inPoly(lat, lon, REGION) && onLand(lat, lon);
  const COS = Math.cos(21 * Math.PI / 180);
  const gdist = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * COS);
  const REG = { latMin: -25.3, latMax: -14.25, lonMin: -53.05, lonMax: -39.67 };
  const randRegion = () => { for (let g = 0; g < 400; g++) { const lat = lerp(REG.latMin, REG.latMax, rng()), lon = lerp(REG.lonMin, REG.lonMax, rng()); if (inRegion(lat, lon)) return [lat, lon]; } return CORE; };
  const hwPts = HIGHWAYS.flatMap(hw => hw.slice(1).flatMap((p, i) => [0, 0.25, 0.5, 0.75].map(f => [lerp(hw[i][0], p[0], f), lerp(hw[i][1], p[1], f)])));
  const metroBag = METROS.flatMap(m => Array(Math.round(m[2] * 10)).fill(m));
  const nearMetro = () => { const m = metroBag[(rng() * metroBag.length) | 0], sg = 0.05 + 0.08 * m[2]; return [m[0] + gauss() * sg, m[1] + gauss() * sg * 1.07, m]; };

  // City lights: metro areas, highway corridors, scattered towns
  const LIGHTS = [];
  {
    let guard = 0;
    while (LIGHTS.length < 4600 && guard++ < 120000) {
      const r = rng(); let lat, lon;
      if (r < 0.6) [lat, lon] = nearMetro();
      else if (r < 0.86) { const p = hwPts[(rng() * hwPts.length) | 0]; lat = p[0] + gauss() * 0.05; lon = p[1] + gauss() * 0.05; }
      else [lat, lon] = randRegion();
      if (!inRegion(lat, lon)) continue;
      LIGHTS.push({ lat, lon, a: 0.12 + rng() * 0.5, z: rng() < 0.08 ? 1.6 : 1, w: rng() < 0.25 });
    }
  }

  // ---------- network ----------
  const nodes = [], byType = [[], [], [], []], edges = [];
  function addNode(type, lat, lon) { const n = { type, lat, lon, idx: byType[type].length, appear: 0, hot: 0, x: 0, y: 0, s: 1, vis: false }; nodes.push(n); byType[type].push(n); return n; }
  // Suppliers (50): spread across the four states; half near the metros and highways
  {
    let guard = 0;
    while (byType[0].length < 50 && guard++ < 40000) {
      let lat, lon; const r = rng();
      if (r < 0.3) { const p = hwPts[(rng() * hwPts.length) | 0]; lat = p[0] + gauss() * 0.25; lon = p[1] + gauss() * 0.25; }
      else if (r < 0.5) [lat, lon] = nearMetro();
      else [lat, lon] = randRegion();
      if (!inRegion(lat, lon)) continue;
      if (byType[0].some(s => gdist([s.lat, s.lon], [lat, lon]) < 0.62)) continue;
      addNode(0, lat, lon);
    }
  }
  // Hubs (2): the logistics clusters of the São Paulo interior and of the Rio–Minas corridor
  addNode(1, -22.98, -47.13);
  addNode(1, -21.76, -43.35);
  // Distribution centers (5): one per main market
  [[-21.18, -47.81], [-23.45, -46.50], [-22.75, -43.31], [-19.97, -44.20], [-20.13, -40.31]].forEach(p => addNode(2, p[0], p[1]));
  // Points of sale (250): the metro areas and towns, and along the highways
  {
    let guard = 0;
    while (byType[3].length < 250 && guard++ < 120000) {
      const r = rng(); let lat, lon;
      if (r < 0.8) [lat, lon] = nearMetro();
      else { const p = hwPts[(rng() * hwPts.length) | 0]; lat = p[0] + gauss() * 0.08; lon = p[1] + gauss() * 0.08; }
      if (!inRegion(lat, lon)) continue;
      if (byType[3].some(s => gdist([s.lat, s.lon], [lat, lon]) < 0.055)) continue;
      addNode(3, lat, lon);
    }
  }
  const PREFIX = ['SUP-', 'HUB-', 'DC-', 'PoS-'], PAD = [2, 1, 1, 3];
  nodes.forEach(n => { n.name = PREFIX[n.type] + String(n.idx + 1).padStart(PAD[n.type], '0'); n.status = 0; n.statusUntil = 0; });
  const nearest = (n, list) => list.slice().sort((a, b) => gdist([a.lat, a.lon], [n.lat, n.lon]) - gdist([b.lat, b.lon], [n.lat, n.lon]));
  function addEdge(a, b, k) { const e = { a, b, kind: k, id: edges.length, len: 1, hi: 0 }; edges.push(e); return e; }
  byType[0].forEach(s => { const h = nearest(s, byType[1]); addEdge(s, h[0], 0); if (rng() < 0.3) addEdge(s, h[1], 0); });
  byType[2].forEach(d => { const h = nearest(d, byType[1]); addEdge(h[0], d, 1); addEdge(h[1], d, 1); });
  {
    // each point of sale goes to its nearest DC with room (at most 70 stores per DC)
    const load = new Map(byType[2].map(d => [d, 0]));
    const dn = p => gdist([p.lat, p.lon], [nearest(p, byType[2])[0].lat, nearest(p, byType[2])[0].lon]);
    const order = byType[3].slice().sort((p, q) => dn(p) - dn(q));
    order.forEach(p => { const d = nearest(p, byType[2]).find(x => load.get(x) < 70); load.set(d, load.get(d) + 1); addEdge(d, p, 2); });
  }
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
  // The map is turned so the coast runs up the screen and the ocean sits on the
  // right, under the control panel; the camera fits the region to the free area.
  let W = 0, H = 0, dpr = 1, cx = 0, cy = 0, K = 100, F = 1500, TILT = 0.9, ca = 1, sa = 0, Z = 1;
  const CLAT = (REG.latMin + REG.latMax) / 2, CLON = (REG.lonMin + REG.lonMax) / 2;
  let LAT0 = CLAT, LON0 = CLON, rc = 1, rs = 0;
  let fitK = 100, fitX = 0, fitY = 0, zBase = 1;
  const TILT_END = 0.92;
  function fitMap() {
    const portrait = W < H, availW = W - dockW, availH = H - dockH;
    const rot = (portrait ? 58 : 38) * Math.PI / 180; rc = Math.cos(rot); rs = Math.sin(rot);
    TILT = TILT_END; ca = Math.cos(TILT); sa = Math.sin(TILT); F = 1.15 * Math.max(W, H);
    LAT0 = CLAT; LON0 = CLON; cx = 0; cy = 0;
    const x0 = availW * 0.04, x1 = availW * 0.96, y0 = H * (portrait ? 0.2 : 0.13), y1 = availH * 0.97;
    const bbox = () => { let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity; for (const p of REGION) { const [x, y] = P(p[0], p[1]); a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } return [a, b, c, d]; };
    let lo = 5, hi = 3000;
    for (let i = 0; i < 40; i++) { K = (lo + hi) / 2; const [a, b, c, d] = bbox(); if (b - a <= x1 - x0 && d - c <= y1 - y0) lo = K; else hi = K; }
    K = fitK = lo;
    const [a, b, c, d] = bbox();
    fitX = (x0 + x1) / 2 - (a + b) / 2; fitY = (y0 + y1) / 2 - (c + d) / 2;
    zBase = clamp(Math.min(availW, H) / 1050, 0.45, 1);
  }
  function setCamera(t) {
    const intro = reduce ? 1 : easeOut(span(t, 0, 5)), zoom = lerp(0.78, 1, intro) * (1 + 0.03 * Math.sin(t * 0.045));
    K = fitK * zoom;
    TILT = lerp(0.55, TILT_END, reduce ? 1 : ease(span(t, 0, 5.5))) + 0.025 * Math.sin(t * 0.06);
    ca = Math.cos(TILT); sa = Math.sin(TILT);
    F = 1.15 * Math.max(W, H);
    LAT0 = CLAT + 0.09 * Math.sin(t * 0.05);
    LON0 = CLON + 0.11 * Math.sin(t * 0.037);
    cx = fitX; cy = fitY;
    Z = zBase * zoom;
  }
  // project (lat, lon, height in plane px) -> [sx, sy, scale]
  function P(lat, lon, h = 0) {
    const e = (lon - LON0) * COS, n = lat - LAT0;
    const px = (e * rc - n * rs) * K, py = -(e * rs + n * rc) * K;
    const Y = py * ca - h * sa, Zc = py * sa + h * ca;
    const s = F / (F - Zc);
    return [cx + px * s, cy + Y * s, s];
  }
  const planeLen = (a, b) => gdist([a.lat, a.lon], [b.lat, b.lon]) * K;

  const dockEl = document.querySelector('.dock');
  let dockH = 0, dockW = 0;
  function measureDock() {
    const r = dockEl ? dockEl.getBoundingClientRect() : { width: 0, height: 0, left: 0 };
    const side = r.width > 0 && r.width < window.innerWidth * 0.6;   // wide screens: panel on the right
    dockW = side ? window.innerWidth - r.left : 0;
    dockH = side ? 0 : r.height;
    document.documentElement.style.setProperty('--dock-h', Math.round(dockH) + 'px');
    document.documentElement.style.setProperty('--dock-w', Math.round(dockW) + 'px');
  }
  function resize() {
    measureDock();
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (W && H) fitMap();
    if (reduce && W && H) draw(30, 0);
  }

  // ---------- particles ----------
  let mats = [], infos = [], beams = [], lateral = [];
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
    const avail = W - dockW;
    MAINS.forEach(m => { m.x = avail * xs[m.ech]; m.y = y + Math.sin(t * 0.8 + m.ech) * 3; });
  }

  let matAcc = 0, infoAcc = 0, beamAcc = 0;

  // ---------- control panel: agent activity log + KPIs (simulated) ----------
  const feed = document.querySelector('.feed');
  const kpiUI = {};
  document.querySelectorAll('.kpi').forEach(el => { kpiUI[el.dataset.kpi] = { el, val: el.querySelector('.k-val'), delta: el.querySelector('.k-delta'), path: el.querySelector('.k-spark path') }; });
  const ROLE = { pur: ['Purchasing', '#5EA6FF', 0], risk: ['Risk', '#F2A541', 0], net: ['Network', '#A9C1E4', 1], plan: ['Planning', '#7FB8FF', 2], alloc: ['Allocation', '#3CC48A', 3], perf: ['Performance', '#C5CCD3', 2] };
  const fmt = n => new Intl.NumberFormat('en-US').format(n);
  const KP = {
    fill: { v: 97.4, target: 98.8, dip: 0, f: v => v.toFixed(1) + '%', good: 1, hist: [] },
    otif: { v: 94.6, target: 96.7, dip: 0, f: v => v.toFixed(1) + '%', good: 1, hist: [] },
    inv:  { v: 33.8, target: 26.9, dip: 0, f: v => v.toFixed(1), good: -1, hist: [] },
    cts:  { v: 2.61, target: 2.29, dip: 0, f: v => '$' + v.toFixed(2), good: -1, hist: [] },
    co2:  { v: 0.92, target: 0.78, dip: 0, f: v => v.toFixed(2), good: -1, hist: [] },
    dec:  { v: 8900 + ((Math.random() * 1400) | 0), f: v => fmt(Math.round(v)), good: 1, hist: [] }
  };
  function tickKpis() {
    ['fill', 'otif', 'inv', 'cts', 'co2'].forEach(k => {
      const q = KP[k];
      q.v += (q.target - q.v) * 0.035 + (Math.random() - 0.5) * (k === 'inv' ? 0.08 : k === 'cts' || k === 'co2' ? 0.004 : 0.06);
      q.dip *= 0.82;
    });
    KP.dec.v += Math.random() < 0.7 ? 1 + ((Math.random() * 2) | 0) : 0;
    Object.values(KP).forEach(q => { q.hist.push(q.v - (q.dip || 0)); if (q.hist.length > 48) q.hist.shift(); });
    renderKpis();
  }
  function renderKpis() {
    Object.keys(KP).forEach(k => {
      const q = KP[k], ui = kpiUI[k];
      if (!ui) return;
      const shown = q.v - (q.dip || 0), h = q.hist;
      ui.val.textContent = q.f(shown);
      if (h.length > 1) {
        const d = shown - h[Math.max(0, h.length - 30)], small = k === 'cts' || k === 'co2';
        const tiny = Math.abs(d) < (k === 'dec' ? 0.5 : small ? 0.005 : 0.05);
        ui.delta.className = 'k-delta' + (tiny ? '' : d * q.good > 0 ? ' up' : ' down');
        ui.delta.textContent = tiny ? '' : (d > 0 ? '▲ ' : '▼ ') + (k === 'dec' ? fmt(Math.round(Math.abs(d))) : Math.abs(d).toFixed(small ? 2 : 1));
        const lo = Math.min(...h), hi = Math.max(...h), r = hi - lo || 1;
        ui.path.setAttribute('d', h.map((v, i) => (i ? 'L' : 'M') + (i / 47 * 100).toFixed(1) + ' ' + (20 - (v - lo) / r * 18).toFixed(1)).join(' '));
      }
      ui.el.classList.toggle('flash', (q.dip || 0) > 0.25);
    });
  }
  function log(role, msg) {
    if (!feed) return;
    const [name, color, ech] = ROLE[role];
    const li = document.createElement('li');
    const time = document.createElement('time');
    time.textContent = new Date().toLocaleTimeString('en-GB', { hour12: false });
    const tag = document.createElement('span'); tag.className = 'tag'; tag.style.setProperty('--c', color); tag.textContent = name;
    const m = document.createElement('span'); m.className = 'msg'; m.textContent = msg; m.title = msg;
    li.append(time, tag, m);
    feed.prepend(li);
    while (feed.children.length > 6) feed.lastChild.remove();
    KP.dec.v += 1 + ((Math.random() * 3) | 0);
    const agent = MAINS.find(a => a.ech === ech); if (agent) agent.glow = 1;
  }
  const agentOf = type => MAINS.find(m => m.ech === type);
  const command = n => spawnBeam(agentOf(n.type), n, true);
  const setStatus = (n, s, secs, now) => { n.status = s; n.statusUntil = now + secs; };
  const burst = (e, n, gap = 170, delay = 0) => { for (let i = 0; i < n; i++) setTimeout(() => spawnMat(e), delay + i * gap); };
  const hubEdge = d => edges.find(e => e.kind === 1 && e.b === d);
  const units = (a, b) => fmt(Math.round(rand(a, b)) * 10);

  // Network facts used by the agents' messages (they match what is on the map)
  const posOf = d => edges.filter(e => e.kind === 2 && e.a === d).map(e => e.b);
  const supOf = h => edges.filter(e => e.kind === 0 && e.b === h).map(e => e.a);
  const dcOf = p => edges.find(e => e.kind === 2 && e.b === p).a;
  const posEdge = p => edges.find(e => e.kind === 2 && e.b === p);
  const pct = (a, b) => Math.round(100 * a / b);

  const EVENTS = [
    { w: 3, run(now) {   // hub -> DC replenishment, sized to the stores the DC serves
      const dc = pick(byType[2]), e = hubEdge(dc), n = posOf(dc).length;
      command(dc); spawnInfo(e, true); e.hi = 1; e.hiC = C.ionHi;
      burst(e, 5, 170, 450);
      const trucks = Math.max(2, Math.round(n / 6 + rand(0, 2)));
      log('plan', `${dc.name} replenished from ${e.a.name}: ${trucks} truckloads, ${fmt(trucks * Math.round(rand(9, 13)) * 100)} units for ${n} PoS`);
    } },
    { w: 2.4, run(now) { // store delivery wave: one DC to all of its points of sale
      const dc = pick(byType[2]), stores = posOf(dc);
      command(dc);
      stores.forEach((p, i) => setTimeout(() => spawnMat(posEdge(p)), i * 90));
      const routes = Math.max(2, Math.round(stores.length / 5));
      log('alloc', `${dc.name} store wave: ${stores.length} PoS on ${routes} routes, ${pct(stores.length, byType[3].length)}% of the network`);
    } },
    { w: 2.6, run(now) { // demand spike at a PoS, covered by the nearest other DC
      const p = pick(byType[3]), dA = dcOf(p);
      const dB = nearest(dA, byType[2].filter(d => d !== dA))[0];
      setStatus(p, 1, 4, now); command(p);
      spawnInfo(posEdge(p), true);
      const lat = { a: dB, b: dA, kind: 1, id: 900 + lateral.length, until: now + 5, hi: 0 };
      lateral.push(lat); burst(lat, 4, 200, 400);
      KP.fill.dip += 0.5;
      log('alloc', `Demand spike at ${p.name} (+${Math.round(rand(22, 46))}%); ${fmt(Math.round(rand(8, 24)) * 10)} units moved ${dB.name} → ${dA.name}`);
    } },
    { w: 1.3, run(now) { // supplier lead-time risk -> re-source within the same hub
      const s = pick(byType[0]), e0 = s.out[0];
      const alt = supOf(e0.b).filter(o => o !== s);
      const a = alt.length ? nearest(s, alt)[0] : pick(byType[0]);
      setStatus(s, 2, 8, now); command(s);
      s.out.forEach(e => { e.hi = 1; e.hiC = C.bad; });
      KP.otif.dip += 0.9;
      log('risk', `Lead-time risk at ${s.name} (+${Math.round(rand(3, 9))} days); ${Math.round(rand(4, 8)) * 10}% of its volume re-sourced to ${a.name}`);
      setTimeout(() => { const ae = a.out.find(e => e.b === e0.b) || a.out[0]; ae.hi = 1; ae.hiC = C.ok; burst(ae, 4); command(a); }, 1800);
    } },
    { w: 1.2, run(now) { // weekly supplier scorecards across all 50 suppliers
      const flagged = []; while (flagged.length < 3) { const s = pick(byType[0]); if (!flagged.includes(s)) flagged.push(s); }
      flagged.forEach(s => { setStatus(s, 1, 5, now); s.out.forEach(e => { e.hi = 0.9; e.hiC = C.warn; }); });
      command(flagged[0]);
      log('pur', `Scorecards updated for ${byType[0].length} suppliers; ${flagged.map(s => s.name).join(', ')} flagged on OTIF`);
    } },
    { w: 1.6, run(now) { // PO split across two suppliers feeding the same hub
      const h = pick(byType[1]), ins = edges.filter(e => e.kind === 0 && e.b === h);
      if (ins.length < 2) return;
      const e1 = pick(ins); let e2 = pick(ins); if (e2 === e1) e2 = ins.find(e => e !== e1);
      [e1, e2].forEach(e => { e.hi = 1; e.hiC = C.ionHi; spawnInfo(e, true); burst(e, 3, 170, 600); });
      command(e1.a);
      const pc = Math.round(rand(5, 7)) * 10;
      log('pur', `PO split across ${e1.a.name} and ${e2.a.name} (${pc}/${100 - pc}) for ${h.name}`);
    } },
    { w: 1.1, run(now) { // inbound balance between the two hubs
      const [h1, h2] = byType[1], n1 = supOf(h1).length, n2 = supOf(h2).length;
      const share = clamp(pct(n1, n1 + n2) + Math.round(rand(-4, 4)), 20, 80);
      const busy = share >= 50 ? h1 : h2, other = busy === h1 ? h2 : h1;
      setStatus(busy, 1, 5, now); command(busy);
      const outs = edges.filter(e => e.kind === 1 && e.a === other).slice(0, 2);
      outs.forEach(e => { e.hi = 1; e.hiC = C.ionHi; burst(e, 3, 180, 300); });
      log('net', `Hub balance ${h1.name} ${share}% / ${h2.name} ${100 - share}% of inbound; ${outs.length} DC lanes shifted to ${other.name}`);
    } },
    { w: 0.8, run() {    // forecast refresh: demand signals from every PoS, then the DCs
      byType[3].forEach(p => setTimeout(() => spawnInfo(posEdge(p), true), rand(0, 900)));
      setTimeout(() => byType[2].forEach(d => spawnInfo(hubEdge(d), true)), 1000);
      log('plan', `Forecast refreshed: ${byType[3].length} PoS → ${byType[2].length} DCs → ${byType[1].length} hubs; error ${rand(6.5, 9.5).toFixed(1)}%`);
    } },
    { w: 1, run(now) {   // OTIF anomaly on a hub -> DC lane
      const e = pick(edgesByKind[1].filter(x => hubEdge(x.b) === x)); e.hi = 1; e.hiC = C.warn; command(e.b);
      KP.otif.dip += 0.4;
      log('perf', `OTIF anomaly ${e.a.name} → ${e.b.name} affecting ${posOf(e.b).length} PoS; root cause: carrier delay`);
    } },
    { w: 0.6, run() {    // safety stock re-positioning from the stores back to the DCs
      edgesByKind[1].forEach(e => { e.hi = 0.8; e.hiC = C.ionHi; });
      KP.inv.v -= 0.4;
      log('plan', `Safety stock re-positioned from ${byType[3].length} PoS to ${byType[2].length} DCs; inventory −${rand(3, 7).toFixed(1)}%`);
    } }
  ];
  const W_SUM = EVENTS.reduce((a, e) => a + e.w, 0);
  function runEvent(now) { let r = Math.random() * W_SUM; for (const ev of EVENTS) { r -= ev.w; if (r <= 0) { ev.run(now); return; } } }
  let nextEvent = LIVE + 1.2, nextKpi = 0, booted = false;
  for (let i = 0; i < 30; i++) tickKpis();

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
    for (let lat = -27; lat <= -13; lat += 1) { path([[lat, EXT.lonMin], [lat, EXT.lonMax]]); ctx.stroke(); }
    for (let lon = -55; lon <= -37; lon += 1) { path([[EXT.latMin, lon], [EXT.latMax, lon]]); ctx.stroke(); }

    // --- the region (four states) ---
    path(REGION); ctx.closePath();
    ctx.fillStyle = 'rgba(30,70,140,0.14)'; ctx.fill();
    ctx.strokeStyle = 'rgba(94,166,255,0.12)'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
    path(INLAND); ctx.strokeStyle = 'rgba(140,195,255,0.42)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.setLineDash([3, 5]); ctx.strokeStyle = 'rgba(140,195,255,0.26)'; ctx.lineWidth = 1;
    BORDERS.forEach(b => { path(b); ctx.stroke(); });
    ctx.setLineDash([]);

    // --- ocean ---
    path(OCEAN); ctx.closePath();
    const [lx1, ly1] = P(-23.0, -44.0), [lx2, ly2] = P(-26.5, -39.0);
    const lg = ctx.createLinearGradient(lx1, ly1, lx2, ly2);
    lg.addColorStop(0, 'rgba(10,40,90,0.55)'); lg.addColorStop(1, 'rgba(3,12,30,0.85)');
    ctx.fillStyle = lg; ctx.fill();
    // shoreline glow
    path(SHORE);
    ctx.strokeStyle = 'rgba(94,166,255,0.18)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = 'rgba(140,195,255,0.75)'; ctx.lineWidth = 1.4; ctx.stroke();
    // depth contours, offshore to the south-east
    ctx.setLineDash([2, 6]); ctx.lineWidth = 1;
    [0.35, 0.8, 1.4].forEach((off, i) => {
      path(SHORE.map(p => [p[0] - off * 0.7, p[1] + off * 0.75])); ctx.strokeStyle = `rgba(94,166,255,${0.12 - i * 0.03})`; ctx.stroke();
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
      if (e.hi > 0.01) { ctx.strokeStyle = rgba(e.hiC || C.ionHi, 0.75 * e.hi); ctx.lineWidth = 2.4; ctx.stroke(); e.hi = Math.max(0, e.hi - dt * 0.35); }
    }
    lateral = lateral.filter(l => {
      if (t > l.until && !mats.some(p => p.e === l)) return false;
      const pts = []; for (let i = 0; i <= 14; i++) pts.push(groundAt(l, i / 14));
      path(pts);
      ctx.setLineDash([5, 5]); ctx.lineDashOffset = -t * 30;
      ctx.strokeStyle = rgba(C.ok, 0.85 * clamp((l.until - t) / 1.5 + 0.3)); ctx.lineWidth = 2; ctx.stroke();
      ctx.setLineDash([]); ctx.lineDashOffset = 0;
      return true;
    });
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
      if (n.status && t > n.statusUntil) n.status = 0;
      if (n.status) {
        const col = n.status === 2 ? C.bad : C.warn, ph = (t * 1.4) % 1;
        ctx.strokeStyle = rgba(col, 0.9 * (1 - ph)); ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.ellipse(x, y, (10 + ph * 34) * g, (10 + ph * 34) * g * ca, 0, 0, TAU); ctx.stroke();
        ctx.fillStyle = rgba(col, 0.18); ctx.beginPath(); ctx.ellipse(x, y, 16 * g, 16 * g * ca, 0, 0, TAU); ctx.fill();
      }
      if (n.hot > 0.05) { ctx.globalAlpha = n.a * n.hot * 0.6; ctx.drawImage(SPR_INFO, x - 14 * g, y - 14 * g, 28 * g, 28 * g); ctx.globalAlpha = n.a; }
      const sz = [6.5, 10, 9, 3.0][n.type] * g;
      const gy = n.type === 3 ? y : y - sz * 0.9;
      glyph(n.type, x, gy, sz);
      ctx.fillStyle = n.type === 3 ? rgba(C.ionHi, 0.9) : '#08182F'; ctx.fill();
      ctx.lineWidth = n.type === 3 ? 1 : 1.4; ctx.strokeStyle = n.status === 2 ? C.bad : n.status === 1 ? C.warn : n.type === 3 ? rgba(C.white, 0.85) : (n.type === 0 ? C.ti : C.ionHi); ctx.stroke();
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

    // --- agent events and KPIs ---
    if (live && !reduce) {
      if (!booted) { booted = true; log('net', `Twin synced: ${byType[0].length} suppliers, ${byType[1].length} hubs, ${byType[2].length} DCs, ${byType[3].length} PoS; 4 orchestration agents online`); }
      if (t >= nextEvent) { runEvent(t); nextEvent = t + rand(2.4, 4.0); }
      if (t >= nextKpi) { tickKpis(); nextKpi = t + 1; }
    }

    // --- emblem intro, split, and the four orchestration agents ---
    const ecx = (W - dockW) / 2, ecy = H * 0.46;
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
    if (reduce) { [0, 1, 3, 2].forEach(i => { try { EVENTS[i].run(30); } catch (e) {} }); mats = []; infos = []; beams = []; lateral = []; }
    resize();
    if (reduce) { draw(30, 0); crawlFrame(30); } else play();
  };
  const fontsReady = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  Promise.all([fontsReady, new Promise(r => { if (img.complete && img.naturalWidth) r(); else { img.onload = r; img.onerror = r; } })]).then(ready);
  window.addEventListener('resize', () => { resize(); if (reduce) crawlFrame(30); });
  document.addEventListener('visibilitychange', () => document.hidden ? pause() : play());
})();
