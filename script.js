/* EcoRoute · site de prezentare: animații și desene */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  const easeIO = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const fmt = (v, d = 1) => v.toFixed(d).replace('.', ',');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ZC = { A: '#34c759', B: '#af52de', C: '#ff9500' };
  const SVGNS = 'http://www.w3.org/2000/svg';
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(SVGNS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  // progresul unei secțiuni înalte: 0 când începe, 1 când se termină
  const sectionProgress = s => {
    const r = s.getBoundingClientRect();
    return clamp(-r.top / (r.height - innerHeight));
  };

  /* ---------- navigare ---------- */
  const nav = $('#nav');
  const onNav = () => nav.classList.toggle('scrolled', scrollY > 20);

  /* ---------- titluri care se colorează cuvânt cu cuvânt ---------- */
  const revealTitles = $$('.reveal-words');
  revealTitles.forEach(h => {
    h.innerHTML = h.innerHTML.split(/(<br>)/).map(part => part === '<br>' ? part :
      part.split(/(\s+)/).map(w => w.trim() ? `<span class="w">${w}</span>` : w).join('')).join('');
  });
  const onReveal = () => {
    for (const h of revealTitles) {
      const r = h.getBoundingClientRect();
      const p = clamp((innerHeight * .9 - r.top) / (innerHeight * .45));
      const ws = h.querySelectorAll('.w');
      ws.forEach((w, i) => w.classList.toggle('on', p * ws.length > i + .2));
    }
  };

  /* ---------- apariție la intrarea în ecran ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }), { threshold: .18 });
  $$('.io, .case-art').forEach(n => io.observe(n));

  /* ---------- scenarii: săgeți ---------- */
  const rail = $('#casesRail');
  $$('.cases-ctrl .round-btn').forEach(b => b.addEventListener('click', () => {
    const card = rail.querySelector('.case');
    rail.scrollBy({ left: (card.offsetWidth + 20) * +b.dataset.dir, behavior: 'smooth' });
  }));

  /* ---------- HERO: sfera de puncte ---------- */
  const sphere = (() => {
    const cv = $('#sphere'), ctx = cv.getContext('2d');
    const N = 620, pts = [];
    const ga = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i;
      pts.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, on: Math.random() < .07, ph: Math.random() * 6.28 });
    }
    const act = pts.filter(p => p.on);
    const arcs = [];
    const newArc = () => {
      const a = act[(Math.random() * act.length) | 0];
      let b = a, tries = 0;
      while ((b === a || a.x * b.x + a.y * b.y + a.z * b.z < .35 || a.x * b.x + a.y * b.y + a.z * b.z > .9) && tries++ < 40) b = act[(Math.random() * act.length) | 0];
      return { a, b, t0: performance.now(), dur: 2200 + Math.random() * 1600 };
    };
    for (let i = 0; i < 4; i++) { const ar = newArc(); ar.t0 -= i * 900; arcs.push(ar); }

    let W = 0, H = 0, dpr = 1, visible = true;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
    };
    new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);

    const slerp = (a, b, s) => {
      const d = clamp(a.x * b.x + a.y * b.y + a.z * b.z, -1, 1), om = Math.acos(d), so = Math.sin(om);
      const k1 = Math.sin((1 - s) * om) / so, k2 = Math.sin(s * om) / so;
      const lift = 1 + .14 * Math.sin(Math.PI * s);
      return { x: (a.x * k1 + b.x * k2) * lift, y: (a.y * k1 + b.y * k2) * lift, z: (a.z * k1 + b.z * k2) * lift };
    };

    const draw = now => {
      if (!visible || !W) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2, cy = H / 2, R = Math.min(W, H) * .43;
      const ay = (reduce ? 0 : now * .00009) + scrollY * .0012, bx = -.38;
      const ca = Math.cos(ay), sa = Math.sin(ay), cb = Math.cos(bx), sb = Math.sin(bx);
      const proj = p => {
        const x1 = p.x * ca + p.z * sa, z1 = -p.x * sa + p.z * ca;
        const y2 = p.y * cb - z1 * sb, z2 = p.y * sb + z1 * cb;
        return { x: cx + x1 * R, y: cy + y2 * R, z: z2 };
      };

      // halou exterior
      const halo = ctx.createRadialGradient(cx, cy, R * .9, cx, cy, R * 1.35);
      halo.addColorStop(0, 'rgba(255,255,255,.55)'); halo.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(cx, cy, R * 1.35, 0, 7); ctx.fill();

      const P = pts.map(p => ({ p, q: proj(p) }));
      // spatele sferei
      ctx.fillStyle = 'rgba(120,200,130,.25)';
      for (const { q } of P) if (q.z < 0) { ctx.beginPath(); ctx.arc(q.x, q.y, 1.2, 0, 7); ctx.fill(); }

      // corpul sferei
      const body = ctx.createRadialGradient(cx - R * .15, cy - R * .2, R * .05, cx, cy, R);
      body.addColorStop(0, 'rgba(22,34,26,.92)');
      body.addColorStop(.55, 'rgba(48,62,52,.86)');
      body.addColorStop(.85, 'rgba(150,165,155,.75)');
      body.addColorStop(1, 'rgba(240,244,240,.9)');
      ctx.fillStyle = body; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
      const low = ctx.createRadialGradient(cx, cy + R * 1.05, 0, cx, cy + R * 1.05, R * 1.1);
      low.addColorStop(0, 'rgba(52,199,89,.95)'); low.addColorStop(.5, 'rgba(52,199,89,.35)'); low.addColorStop(1, 'rgba(52,199,89,0)');
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
      ctx.fillStyle = low; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      ctx.restore();

      // inelele de pe față
      const rr = R * .03;
      ctx.lineWidth = 1.3;
      for (const { p, q } of P) {
        if (q.z <= 0 || p.on) continue;
        const dx = q.x - cx, dy = q.y - cy, rim = Math.hypot(dx, dy) / R;
        ctx.strokeStyle = `rgba(${rim > .78 ? '255,255,255' : '138,226,150'},${(.18 + .7 * q.z).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(q.x, q.y, Math.max(rr * q.z, .4), rr, Math.atan2(dy, dx), 0, 7);
        ctx.stroke();
      }

      // arcele: rute care pleacă și sosesc
      for (let i = 0; i < arcs.length; i++) {
        const ar = arcs[i], s = (now - ar.t0) / ar.dur;
        if (s > 1.35) { arcs[i] = newArc(); continue; }
        if (s < 0) continue;
        const head = clamp(s), tail = clamp(s - .45);
        ctx.lineWidth = 2; ctx.lineCap = 'round';
        let prev = null;
        for (let k = 0; k <= 30; k++) {
          const u = tail + (head - tail) * (k / 30);
          const q = proj(slerp(ar.a, ar.b, u));
          if (prev && q.z > -.05 && prev.z > -.05) {
            ctx.strokeStyle = `rgba(190,245,120,${(.25 + .75 * (k / 30)) * clamp(1.35 - s, 0, 1)})`;
            ctx.beginPath(); ctx.moveTo(prev.x, prev.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
          prev = q;
        }
      }

      // punctele active (depozite, comenzi)
      for (const { p, q } of P) {
        if (!p.on || q.z <= 0) continue;
        const pulse = .6 + .4 * Math.sin(now * .003 + p.ph);
        const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, rr * 3.2);
        g.addColorStop(0, `rgba(166,240,120,${.55 * q.z * pulse})`); g.addColorStop(1, 'rgba(166,240,120,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.x, q.y, rr * 3.2, 0, 7); ctx.fill();
        ctx.fillStyle = `rgba(80,215,110,${.5 + .5 * q.z})`;
        ctx.beginPath(); ctx.ellipse(q.x, q.y, Math.max(rr * 1.05 * q.z, .5), rr * 1.05, Math.atan2(q.y - cy, q.x - cx), 0, 7); ctx.fill();
      }
    };
    resize(); addEventListener('resize', resize);
    return { draw };
  })();

  // cardul din hero trece prin cele trei zone
  if (window.RUTE) {
    const zs = RUTE.zones, adr = ['Bd. Liviu Rebreanu 80', 'Str. Oituz 39', 'Bd. Vasile Pârvan 44'];
    let zi = 0;
    setInterval(() => {
      zi = (zi + 1) % zs.length;
      const head = $('.gc-head');
      head.style.opacity = .3;
      setTimeout(() => {
        $('#gcTitle').textContent = `Zona ${zs[zi].id} · ${adr[zi]}`;
        $('#gcKm').textContent = `${fmt(zs[zi].km)} km`;
        $('#gcStops').textContent = zs[zi].stops.length;
        head.style.background = ZC[zs[zi].id] + 'cc';
        head.style.opacity = 1;
      }, 300);
    }, 4200);
  }

  /* ---------- scenariul 3: zonele, din rutele reale ---------- */
  (() => {
    const svg = $('#zonesArt');
    if (!svg || !window.RUTE) return;
    const all = RUTE.zones.flatMap(z => z.stops).concat([RUTE.depot]);
    const xs = all.map(p => p[0]), ys = all.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const s = Math.min(340 / (x1 - x0), 180 / (y1 - y0));
    const ox = (400 - (x1 - x0) * s) / 2, oy = (220 - (y1 - y0) * s) / 2;
    const T = p => [ox + (p[0] - x0) * s, oy + (p[1] - y0) * s];
    const d = T(RUTE.depot);
    RUTE.zones.forEach(z => {
      const c = ZC[z.id];
      const pts = z.stops.map(T);
      const hull = convexHull(pts);
      el('path', { d: 'M' + hull.map(p => p.join(' ')).join('L') + 'Z', fill: c, 'fill-opacity': .18, stroke: c, 'stroke-opacity': .25, 'stroke-width': 22, 'stroke-linejoin': 'round' }, svg);
      el('path', { d: 'M' + [d, ...pts, d].map(p => p.map(v => v.toFixed(1)).join(' ')).join('L'), fill: 'none', stroke: c, 'stroke-width': 2, 'stroke-dasharray': '4 4', opacity: .9 }, svg);
      pts.forEach(p => el('circle', { cx: p[0], cy: p[1], r: 4.5, fill: c, stroke: '#0f1c14', 'stroke-width': 2 }, svg));
    });
    el('circle', { cx: d[0], cy: d[1], r: 9, fill: '#fff', stroke: '#1f7a36', 'stroke-width': 4 }, svg);
  })();

  function convexHull(P) {
    const p = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    for (const q of p.slice().reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }

  /* ---------- modulul 2: graf cu deal și A* ---------- */
  (() => {
    const svg = $('#graphArt');
    if (!svg) return;
    // dealul, ca linii de nivel
    for (let i = 0; i < 6; i++) el('ellipse', { cx: 190, cy: 92, rx: 30 + i * 18, ry: 18 + i * 11, fill: 'none', stroke: '#1f7a36', 'stroke-opacity': .1 + i * .02, 'stroke-dasharray': i % 2 ? '3 4' : '' }, svg);
    el('text', { x: 190, y: 96, 'text-anchor': 'middle', 'font-family': 'Geist Mono, monospace', 'font-size': 10, fill: '#1f7a36' }, svg).textContent = '+18 m';
    const N = { s: [30, 100], a: [95, 60], b: [110, 140], c: [190, 92], d: [260, 50], e: [270, 150], f: [180, 170], g: [175, 22], t: [330, 100] };
    const E = ['sa', 'sb', 'ac', 'bc', 'cd', 'ce', 'dt', 'et', 'bf', 'fe', 'ag', 'gd'];
    E.forEach(k => { const [p, q] = [N[k[0]], N[k[1]]]; el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: '#0b100c', 'stroke-opacity': .15, 'stroke-width': 1.5 }, svg); });
    const path = (ks, attrs) => el('path', { d: 'M' + ks.map(k => N[k].join(' ')).join('L'), fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...attrs }, svg);
    path(['s', 'a', 'c', 'd', 't'], { stroke: '#b25000', 'stroke-width': 2, 'stroke-dasharray': '5 5', opacity: .8 });
    const best = path(['s', 'b', 'f', 'e', 't'], { stroke: '#1f7a36', 'stroke-width': 4, class: 'astar' });
    const L = best.getTotalLength();
    best.style.strokeDasharray = L; best.style.strokeDashoffset = L;
    best.style.transition = 'stroke-dashoffset 2.2s cubic-bezier(.4,0,.2,1) .4s';
    Object.entries(N).forEach(([k, p]) => el('circle', { cx: p[0], cy: p[1], r: k === 's' || k === 't' ? 7 : 4.5, fill: k === 's' ? '#0b100c' : k === 't' ? '#2fbf55' : '#fff', stroke: '#0b100c', 'stroke-width': 1.5 }, svg));
    el('text', { x: 24, y: 125, 'font-family': 'Geist Mono, monospace', 'font-size': 10, fill: '#4a524c' }, svg).textContent = 'Depozit';
    el('text', { x: 314, y: 125, 'font-family': 'Geist Mono, monospace', 'font-size': 10, fill: '#4a524c' }, svg).textContent = 'Client';
    el('text', { x: 214, y: 42, 'font-family': 'Geist Mono, monospace', 'font-size': 10, fill: '#b25000' }, svg).textContent = 'cel mai scurt';
    el('text', { x: 24, y: 192, 'font-family': 'Geist Mono, monospace', 'font-size': 10, fill: '#1f7a36' }, svg).textContent = 'A* · cel mai ușor';
    new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { best.style.strokeDashoffset = 0; o.disconnect(); } }, { threshold: .4 }).observe(svg);
  })();

  /* ---------- modulul 3: puncte care se grupează ---------- */
  (() => {
    const svg = $('#clusterArt');
    if (!svg) return;
    const C = [['A', 90, 110], ['B', 250, 70], ['C', 260, 145]];
    const dots = [];
    let seed = 3;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const gauss = () => (rnd() + rnd() + rnd() - 1.5) * 1.3;
    C.forEach(([z, cx, cy]) => {
      for (let i = 0; i < 26; i++) {
        const tx = cx + gauss() * 38, ty = cy + gauss() * 24;
        const sx = 20 + rnd() * 320, sy = 15 + rnd() * 160;
        const c = el('circle', { cx: 0, cy: 0, r: 4, fill: '#c9ccc8' }, svg);
        c.style.transform = `translate(${sx}px,${sy}px)`;
        c.style.transition = `transform 1.4s cubic-bezier(.2,.8,.2,1) ${i * 18}ms, fill .6s ${600 + i * 18}ms`;
        dots.push({ c, tx, ty, col: ZC[z] });
      }
    });
    const marks = C.map(([z, cx, cy]) => {
      const g = el('g', { opacity: 0 }, svg);
      g.style.transition = 'opacity .6s 1.6s';
      el('path', { d: `M${cx - 7} ${cy}h14M${cx} ${cy - 7}v14`, stroke: '#0b100c', 'stroke-width': 2.5 }, g);
      el('circle', { cx, cy, r: 13, fill: 'none', stroke: '#0b100c', 'stroke-width': 1.2 }, g);
      return g;
    });
    new IntersectionObserver((e, o) => {
      if (!e[0].isIntersecting) return;
      dots.forEach(d => { d.c.style.transform = `translate(${d.tx}px,${d.ty}px)`; d.c.style.fill = d.col; });
      marks.forEach(m => m.setAttribute('opacity', 1));
      o.disconnect();
    }, { threshold: .4 }).observe(svg);
  })();

  /* ---------- orbita de carduri ---------- */
  const orbit = $('#orbit'), ocs = $$('.oc'), orbitCenter = $('.orbit-center');
  const tilt = ocs.map((_, i) => (i % 2 ? 1 : -1) * (3 + (i * 7) % 9));
  const onOrbit = () => {
    const r = orbit.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    const p = sectionProgress(orbit);
    const e = ease(clamp((p - .05) / .45));
    const rot = p * 75 * Math.PI / 180;
    const RX = Math.min(innerWidth * .4, 640), RY = Math.min(innerHeight * .36, 330);
    ocs.forEach((c, i) => {
      const a = (i / ocs.length) * Math.PI * 2 - Math.PI / 2 + rot;
      const x = Math.cos(a) * RX * e, y = Math.sin(a) * RY * e;
      const depth = (Math.sin(a) + 1) / 2;
      const sc = (innerWidth < 620 ? .62 : 1) * (.82 + .18 * depth) * (1 - (1 - e) * .15);
      c.style.transform = `translate(${x}px,${y}px) rotate(${tilt[i] * (1 - e * .6)}deg) scale(${sc})`;
      c.style.zIndex = Math.round(depth * 10);
    });
    orbitCenter.classList.toggle('on', e > .7);
  };

  /* ---------- harta de planificare ---------- */
  const plan = (() => {
    const sec = $('#planificare'), cv = $('#map');
    if (!cv || !window.STRAZI || !window.RUTE) return { draw() {} };
    const ctx = cv.getContext('2d');
    const off = document.createElement('canvas'), octx = off.getContext('2d');
    let W = 0, H = 0, dpr = 1, sc = 1, ox = 0, oy = 0;
    const T = (x, y) => [ox + x * sc, oy + y * sc];

    // rutele: lungimi cumulate și poziția fiecărei opriri pe traseu
    const zones = RUTE.zones.map(z => {
      const L = z.line, pts = [];
      for (let i = 0; i < L.length; i += 2) pts.push([L[i], L[i + 1]]);
      const cum = [0];
      for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
      let from = 0;
      const stopAt = z.stops.map(s => {
        let bi = from, bd = 1e9;
        for (let i = from; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - s[0], pts[i][1] - s[1]); if (d < bd) { bd = d; bi = i; } if (d < .5) break; }
        from = bi;
        return cum[bi] / cum[cum.length - 1];
      });
      return { ...z, pts, cum, total: cum[cum.length - 1], stopAt, hull: convexHull(z.stops) };
    });
    const totalKm = zones.reduce((a, z) => a + z.km, 0);
    const allStops = zones.flatMap(z => z.stops.map(s => ({ s, z: z.id })));
    // ordinea în care apar comenzile: după distanța față de depozit
    allStops.forEach(o => { o.d = Math.hypot(o.s[0] - RUTE.depot[0], o.s[1] - RUTE.depot[1]); });
    const byDist = allStops.slice().sort((a, b) => a.d - b.d);
    byDist.forEach((o, i) => { o.k = i / byDist.length; });

    const mpZones = $('#mpZones');
    mpZones.innerHTML = zones.map(z => `<div><i style="background:${ZC[z.id]}"></i>Zona ${z.id} · ${z.stops.length} comenzi<em>${fmt(z.km)} km</em></div>`).join('');

    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      W = cv.clientWidth; H = cv.clientHeight;
      if (!W || !H) return;
      cv.width = W * dpr; cv.height = H * dpr;
      off.width = W * dpr; off.height = H * dpr;
      // încadrează rutele; panoul din dreapta ocupă ~260 px
      const xs = allStops.map(o => o.s[0]).concat(RUTE.depot[0]), ys = allStops.map(o => o.s[1]).concat(RUTE.depot[1]);
      const pad = 150, x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
      const usableW = W > 800 ? W - 280 : W;
      sc = Math.min(usableW / (x1 - x0), H / (y1 - y0));
      ox = (usableW - (x1 - x0) * sc) / 2 - x0 * sc;
      oy = (H - (y1 - y0) * sc) / 2 - y0 * sc;
      // străzile, desenate o singură dată
      octx.setTransform(dpr, 0, 0, dpr, 0, 0);
      octx.clearRect(0, 0, W, H);
      octx.lineCap = 'round'; octx.lineJoin = 'round';
      for (const cls of [1, 2, 3]) {
        octx.strokeStyle = cls === 1 ? '#d9ddd8' : cls === 2 ? '#c6ccc6' : '#b4bcb5';
        octx.lineWidth = cls === 1 ? .8 : cls === 2 ? 1.6 : 2.6;
        octx.beginPath();
        for (const w of STRAZI.ways) {
          if (w[0] !== cls) continue;
          octx.moveTo(ox + w[1] * sc, oy + w[2] * sc);
          for (let i = 3; i < w.length; i += 2) octx.lineTo(ox + w[i] * sc, oy + w[i + 1] * sc);
        }
        octx.stroke();
      }
    };

    let visible = false;
    new IntersectionObserver(e => { visible = e[0].isIntersecting; }).observe(cv);
    const steps = $$('.step'), fill = $('#stepsFill');
    const mC = $('#mComenzi'), mZ = $('#mZone'), mK = $('#mKm');
    let last = {};

    const draw = now => {
      if (!visible || !W) return;
      const p = sectionProgress(sec);
      const s1 = ease(clamp(p / .22)), s2 = clamp((p - .3) / .22), s3 = clamp((p - .6) / .32);
      const step = p < .3 ? 0 : p < .6 ? 1 : 2;
      steps.forEach((s, i) => s.classList.toggle('on', i <= step));
      fill.style.width = `${clamp(p / .92) * 100}%`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = .35 + .65 * s1;
      ctx.drawImage(off, 0, 0, W, H);
      ctx.globalAlpha = 1;

      // zonele (contururi)
      if (s2 > 0) {
        for (const z of zones) {
          ctx.beginPath();
          z.hull.forEach((q, i) => { const [x, y] = T(q[0], q[1]); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
          ctx.closePath();
          ctx.globalAlpha = .16 * ease(s2);
          ctx.fillStyle = ZC[z.id]; ctx.strokeStyle = ZC[z.id];
          ctx.lineJoin = 'round'; ctx.lineWidth = 46 * sc;
          ctx.stroke(); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }

      // rutele, trasate progresiv
      const heads = [];
      if (s3 > 0) {
        for (const z of zones) {
          const target = easeIO(s3) * z.total;
          ctx.strokeStyle = ZC[z.id]; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.shadowColor = ZC[z.id]; ctx.shadowBlur = 8;
          ctx.beginPath();
          let hx, hy;
          for (let i = 0; i < z.pts.length; i++) {
            let [x, y] = T(z.pts[i][0], z.pts[i][1]);
            if (z.cum[i] > target) {
              const a = z.pts[i - 1], f = (target - z.cum[i - 1]) / (z.cum[i] - z.cum[i - 1] || 1);
              [x, y] = T(a[0] + (z.pts[i][0] - a[0]) * f, a[1] + (z.pts[i][1] - a[1]) * f);
              ctx.lineTo(x, y); hx = x; hy = y; break;
            }
            i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
            hx = x; hy = y;
          }
          ctx.stroke(); ctx.shadowBlur = 0;
          if (s3 < 1) heads.push([hx, hy, ZC[z.id]]);
        }
      }

      // comenzile
      for (const o of byDist) {
        const a = clamp((s1 - o.k * .7) / .3);
        if (a <= 0) continue;
        const [x, y] = T(o.s[0], o.s[1]);
        const col = s2 > o.k * .6 ? ZC[o.z] : '#8b938d';
        ctx.globalAlpha = a;
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x, y, 7 * ease(a), 0, 7); ctx.fill();
        ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, 4.8 * ease(a), 0, 7); ctx.fill();
        ctx.globalAlpha = 1;
      }
      // numerele opririlor, când trece ruta pe la ele
      if (s3 > 0) {
        ctx.font = '600 10px Geist, system-ui, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        for (const z of zones) z.stops.forEach((s, i) => {
          if (easeIO(s3) < z.stopAt[i]) return;
          const [x, y] = T(s[0], s[1]);
          ctx.fillStyle = ZC[z.id]; ctx.beginPath(); ctx.arc(x, y, 10, 0, 7); ctx.fill();
          ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
          ctx.fillStyle = '#fff'; ctx.fillText(i + 1, x, y + .5);
        });
      }
      // curierii (capul fiecărei rute)
      for (const [x, y, c] of heads) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, 22);
        g.addColorStop(0, c + 'aa'); g.addColorStop(1, c + '00');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 22, 0, 7); ctx.fill();
        ctx.fillStyle = '#0b100c'; ctx.beginPath(); ctx.arc(x, y, 5, 0, 7); ctx.fill();
      }

      // depozitul, cu puls
      const [dx, dy] = T(RUTE.depot[0], RUTE.depot[1]);
      const pr = (now % 1800) / 1800;
      ctx.strokeStyle = `rgba(31,122,54,${(1 - pr) * .6 * s1})`; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(dx, dy, 14 + pr * 36, 0, 7); ctx.stroke();
      ctx.fillStyle = '#1f7a36'; ctx.beginPath(); ctx.arc(dx, dy, 14 * (.4 + .6 * s1), 0, 7); ctx.fill();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.beginPath();
      ctx.moveTo(dx, dy - 6); ctx.lineTo(dx + 6, dy); ctx.lineTo(dx + 4, dy); ctx.lineTo(dx + 4, dy + 5); ctx.lineTo(dx - 4, dy + 5); ctx.lineTo(dx - 4, dy); ctx.lineTo(dx - 6, dy); ctx.closePath(); ctx.fill();
      if (s1 > .5) {
        ctx.globalAlpha = clamp((s1 - .5) * 2);
        ctx.font = '500 13px Geist, system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        const label = 'Depozit Centru', tw = ctx.measureText(label).width;
        ctx.fillStyle = 'rgba(255,255,255,.92)';
        ctx.beginPath(); ctx.roundRect(dx + 20, dy - 14, tw + 20, 28, 14); ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 1; ctx.stroke();
        ctx.fillStyle = '#0b100c'; ctx.fillText(label, dx + 30, dy + .5);
        ctx.globalAlpha = 1;
      }

      // panoul cu cifre
      const vals = {
        c: Math.round(19 * clamp(s1 * 1.3)),
        z: s2 > .3 ? zones.length : 0,
        k: fmt(totalKm * easeIO(s3)) + ' km',
        zl: s2 > .3
      };
      if (vals.c !== last.c) mC.textContent = vals.c;
      if (vals.z !== last.z) mZ.textContent = vals.z;
      if (vals.k !== last.k) mK.textContent = vals.k;
      if (vals.zl !== last.zl) [...mpZones.children].forEach((d, i) => setTimeout(() => d.classList.toggle('on', vals.zl), i * 90));
      last = vals;
    };
    resize();
    addEventListener('resize', resize);
    document.fonts && document.fonts.ready.then(resize);
    return { draw };
  })();

  /* ---------- bucla principală ---------- */
  const onScroll = () => { onNav(); onReveal(); onOrbit(); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
  const loop = now => {
    sphere.draw(now);
    plan.draw(now);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
})();
