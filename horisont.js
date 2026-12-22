/*
  Slutten: sola går ned mens man scroller, og besøkende planter trær i motlyset.
  Prikken over i-en i toppen går ned her. Trykk over bakken for å plante et tre.
  Trærne lagres bare i nettleseren til den som planter, og står der neste gang.
  Vinden kommer fra musa, eller fra scrolling på mobil, og legger seg igjen.
*/
function horisont(canvas, opt) {
  let c = canvas.getContext('2d'); const still = matchMedia('(prefers-reduced-motion: reduce)');
  const GROUND = .94, KEY = 'traer', MAX = 24;
  let W = 0, H = 0, L = 0, CW = 0, sun = 0, sunTo = 0, wind = 0, gust = 0, raf = 0, last = 0, awake = false, mx = null, twigs = [], grass = [];
  const random = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // Hvert skudd er mange korte ledd som svinger litt, søker mot lyset og blir tynnere oppover.
  function grow(seed) {
    const R = random(seed), r = (a, b) => a + R() * (b - a), STEP = .034;
    function shoot(a, n, order, t0) {
      const first = { a, kids: [], t: t0, len: STEP }; let node = first, heading = a, side = R() < .5 ? 1 : -1, next = order ? r(1, 2.4) : r(5, 8), drift = r(-.05, .05);
      const speed = .062;
      for (let i = 1; i <= n; i++) {
        const u = i / n;
        if (i >= next && i < n) {
          side = -side; next = i + (order ? r(1, 1.9) : r(1.2, 2.5));
          const reach = Math.round((n - i) * r(.5, .82));
          if (order < 2 && reach > 3 && R() < (order ? .45 : .9)) node.kids.push(shoot(side * r(.55, .95), reach, order + 1, node.t + speed * 2));
          if (order > 0 || u > .4) { node.kids.push(leaf(side * r(.45, .95), node.t + speed * 3, r(.8, 1.15) * (1 - u * .25))); if (R() < .3) node.kids.push(leaf(-side * r(.5, 1), node.t + speed * 4, r(.55, .85))); }
        }
        if (i === n) { node.kids.push(leaf(r(-.12, .12), node.t + speed * 2, r(.7, .95))); node.kids.push(leaf(side * r(.45, .7), node.t + speed * 2, r(.5, .7))); break; }
        drift = drift * .7 + r(-.075, .075);
        const pull = (order ? -heading * .055 : -heading * .09), k = { a: drift + pull + (R() < .12 ? r(-.14, .14) : 0), kids: [], t: node.t + speed, len: STEP * r(.8, 1.2) * (1 - u * .25) };
        heading += k.a; node.next = k; node = k;
      }
      return first;
    }
    const leaf = (a, t, s) => ({ leaf: 1, a, t, s: .05 * s, wide: r(.13, .19), curl: r(-.3, .3), tone: r(.7, .95) });
    // Tykkelsen følger naturen: tverrsnittet nederst er summen av grenene over
    const thick = n => { let q = n.next ? thick(n.next) : .32; for (const k of n.kids) q += k.leaf ? .012 : thick(k); n.w = Math.sqrt(q += .028); return q; };
    const root = shoot(r(-.12, .12), 25, 0, 0); thick(root); root.trunk = 1; return root;
  }
  const add = (x, h, seed, wait) => twigs.push({ x, h, seed, root: grow(seed), age: still.matches ? 99 : -wait });

  function drawShoot(n, x, y, a, h, age, depth, flex) {
    const left = [], right = [], late = [];
    let k = h / 205, stop = false;
    for (let m = n; m && !stop; m = m.next) {
      const f = Math.min(1, Math.max(0, (age - m.t) / .075)); if (f <= 0) break; if (f < 1) stop = true;
      a += m.a + wind * flex * (.004 + depth * .0021); depth++;
      const young = Math.min(1, .35 + (age - m.t) * .5), w = Math.max(.5, m.w * k * young * (n.trunk ? 1 + .55 * Math.exp(-depth * .9) : 1)) * .5, s = Math.sin(a), q = Math.cos(a);
      left.push([x - q * w, y - s * w]); right.push([x + q * w, y + s * w]);
      x += s * m.len * h * f; y -= q * m.len * h * f;
      for (const b of m.kids) late.push([b, x, y, a, depth]);
      if (stop || !m.next) left.push([x, y]);
    }
    for (const [b, bx, by, ba, d] of late) if (!b.leaf) drawShoot(b, bx, by, ba, h, age, d, flex * 1.12);
    if (left.length > 1) {
      c.globalAlpha = 1; c.beginPath(); c.moveTo(...left[0]);
      const along = p => { for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2); c.lineTo(...p[p.length - 1]); };
      along(left); right.push(left[left.length - 1]); along(right.reverse()); c.closePath(); c.fill();
      c.lineWidth = .5; c.stroke();
    }
    for (const [b, bx, by, ba, d] of late) if (b.leaf) { const la = ba + b.a; drawLeaf(b, bx, by, la + Math.sin(la) * .42 + wind * flex * .07, h, age); }
  }
  function drawLeaf(b, x, y, a, h, age) {
    const f = Math.min(1, Math.max(0, (age - b.t) / .8)); if (!f) return;
    const e = 1 - (1 - f) ** 3, n = b.s * h * e, s = Math.sin(a), q = -Math.cos(a), px = -q, py = s, w = n * b.wide;
    const stalk = n * .13, sx = x + s * stalk, sy = y + q * stalk, bend = b.curl * n;
    const P = (u, v) => [sx + s * n * u + px * v + px * bend * u * u, sy + q * n * u + py * v + py * bend * u * u];
    c.globalAlpha = b.tone; c.beginPath(); c.moveTo(...P(0, 0));
    c.bezierCurveTo(...P(.18, w * 1.25), ...P(.62, w * 1.15), ...P(1, 0)); c.bezierCurveTo(...P(.62, -w * 1.15), ...P(.18, -w * 1.25), ...P(0, 0)); c.fill();
    c.globalAlpha = 1; c.lineWidth = Math.max(.4, n * .03); c.beginPath(); c.moveTo(x, y); c.lineTo(sx, sy); c.stroke();
    if (n > 9) { c.save(); c.globalCompositeOperation = 'destination-out'; c.globalAlpha = .28; c.lineWidth = Math.max(.35, n * .022); c.beginPath(); c.moveTo(...P(.08, 0)); c.quadraticCurveTo(...P(.5, 0), ...P(.88, 0)); c.stroke(); c.restore(); }
  }

  const layer = document.createElement('canvas'), lc = layer.getContext('2d');
  function sunset(g) {
    const dark = opt.dark(), R = Math.min(165, CW * (CW < 600 ? .25 : .15), H * .34), sx = L + CW * (CW < 600 ? .66 : .63), sy = g - R * 1.7 + sun * R * 1.42;
    c.save(); c.beginPath(); c.rect(0, 0, W, g); c.clip();
    let G = c.createRadialGradient(sx, sy, R * .9, sx, sy, R * 2.5);
    G.addColorStop(0, dark ? 'rgba(236,235,228,.17)' : 'rgba(255,120,40,.17)'); G.addColorStop(.35, dark ? 'rgba(236,235,228,.06)' : 'rgba(255,140,60,.05)'); G.addColorStop(1, 'rgba(255,150,80,0)');
    c.fillStyle = G; c.fillRect(0, 0, W, g);
    G = c.createLinearGradient(0, sy - R, 0, g);
    if (dark) { G.addColorStop(0, '#f3f1e8'); G.addColorStop(1, '#cfccc0'); } else { G.addColorStop(0, '#ff8a3c'); G.addColorStop(.5, '#ff5f1a'); G.addColorStop(1, '#ee3d0c'); }
    c.beginPath(); c.arc(sx, sy, R, 0, 7); c.fillStyle = G; c.fill(); c.restore();
    return { R, sx, sy, dark };
  }

  function draw() {
    const g = Math.round(H * GROUND) + .5; c.globalAlpha = 1; c.clearRect(0, 0, W, H);
    const S = sunset(g);
    const ink = S.dark ? '#e9e8e0' : '#1c1613';
    // Plantene tegnes på et eget lag, så bladnervene kan slippe lyset gjennom
    const k = canvas.width / W; layer.width = canvas.width; layer.height = canvas.height; const main = c; paint(lc, k, g, ink); main.save(); main.setTransform(1, 0, 0, 1, 0, 0);
    main.drawImage(layer, 0, 0);
    if (S.dark) { main.beginPath(); main.arc(S.sx * k, S.sy * k, S.R * k, 0, 7); main.clip(); main.beginPath(); main.rect(0, 0, W * k, g * k); main.clip(); paint(lc, k, g, '#14130f'); main.drawImage(layer, 0, 0); }
    main.restore();
  }
  function paint(ctx, k, g, ink) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, layer.width, layer.height); ctx.setTransform(k, 0, 0, k, 0, 0);
    const hold = c; c = ctx; c.fillStyle = c.strokeStyle = ink; c.lineCap = 'round';
    for (const t of twigs) drawShoot(t.root, L + t.x * CW, g + 1, 0, t.h * Math.min(H, CW * .95), t.age, 0, 1);
    c.globalAlpha = 1;
    { c.lineWidth = 1.1; c.beginPath(); c.moveTo(L, g); for (let x = 0; x < CW + 14; x += 14) c.lineTo(L + Math.min(x, CW), g + Math.sin(x * .021) * .5 + Math.sin(x * .13) * .35); c.stroke(); }
    for (const b of grass) { const e = Math.min(1, Math.max(0, sun * 1.6 - .2)), h = b.h * e, l = b.l + wind * .5; c.lineWidth = b.w; c.beginPath(); c.moveTo(L + b.x * CW, g + 1); c.quadraticCurveTo(L + b.x * CW + l * h * .15, g - h * .6, L + b.x * CW + l * h * .6, g - h); c.stroke(); }
    c = hold;
  }

  function frame(now) {
    const dt = Math.min(.04, (now - last) / 1000 || .016); last = now;
    gust += (-wind * 26 - gust * 3.2) * dt; wind += gust * dt; sun += (sunTo - sun) * Math.min(1, dt * 3);
    let busy = Math.abs(wind) + Math.abs(gust) > .004 || Math.abs(sunTo - sun) > .002;
    for (const t of twigs) if (t.age < 5) { if (awake) t.age += dt; busy = busy || awake; }
    draw(); raf = busy ? requestAnimationFrame(frame) : 0;
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };
  function size() {
    const r = canvas.getBoundingClientRect(), p = canvas.parentElement.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1); if (!r.width) return;
    W = r.width; H = r.height; L = p.left - r.left; CW = p.width; canvas.width = W * k; canvas.height = H * k; c.setTransform(k, 0, 0, k, 0, 0);
    const R = random(11); grass = []; const n = Math.round(CW / 18);
    for (let i = 0; i < n; i++) { const q = [.045, .14, .34, .5, .71, .9][i % 6]; grass.push({ x: q + (R() + R() - 1) * .022, h: 4 + R() * R() * 19, l: (R() - .5) * 1.7, w: .5 + R() * .5 }); }
    look(); draw();
  }
  function look() { const r = canvas.getBoundingClientRect(), seen = (innerHeight - r.top) / r.height; sunTo = still.matches ? 1 : Math.min(1, Math.max(0, (seen - .35) / .7)); if (still.matches) sun = sunTo; if (seen > .45) awake = true; wake(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(twigs.filter(t => t.mine).map(t => [t.x, t.h, t.seed]))); } catch (_) {} };
  function plant(x, h) {
    const mine = twigs.filter(t => t.mine); if (mine.length >= MAX) twigs.splice(twigs.indexOf(mine[0]), 1);
    add(x, h, Math.random() * 1e9 | 0, 0); twigs[twigs.length - 1].mine = true; save();
    gust += (x < .5 ? 1 : -1) * .5; awake = true; wake(); }
  for (const [x, h, s, w] of [[.13, 1.02, 12, .2], [.215, .55, 9, .9], [.7, .74, 31, 1.4]]) add(x, h, s, w);
  let old = [];
  try { old = JSON.parse(localStorage.getItem(KEY)); } catch (_) {}
  if (Array.isArray(old)) for (const o of old.slice(-MAX)) if (Array.isArray(o) && o.length === 3 && o.every(Number.isFinite)) { add(o[0], Math.min(1.05, o[1]), o[2], 0); Object.assign(twigs[twigs.length - 1], { mine: true, age: 99 }); }
  canvas.addEventListener('click', e => { const p = canvas.parentElement.getBoundingClientRect(), r = canvas.getBoundingClientRect(), y = (e.clientY - r.top) / r.height; plant(Math.min(.98, Math.max(.02, (e.clientX - p.left) / p.width)), Math.min(1.05, Math.max(.3, (GROUND - y) * 1.35))); });
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'touch' || still.matches) return; if (mx !== null) { gust = Math.max(-9, Math.min(9, gust + (e.clientX - mx) * .035)); wake(); } mx = e.clientX; });
  canvas.addEventListener('pointerleave', () => { mx = null; });
  const touch = matchMedia('(hover: none)');
  let sy = scrollY;
  addEventListener('scroll', () => {
    if (touch.matches && !still.matches && awake) gust = Math.max(-5, Math.min(5, gust + (scrollY - sy) * .02));
    sy = scrollY; look();
  }, { passive: true });
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => draw());
  new ResizeObserver(size).observe(canvas); size();
  return { plant: () => plant(.06 + Math.random() * .88, .4 + Math.random() * .55) };
}

(() => {
  const slutt = document.querySelector('.ende');
  if (!slutt) return;
  const natt = matchMedia('(prefers-color-scheme: dark)');
  slutt.querySelector('button').addEventListener('click', horisont(slutt.querySelector('canvas'), { dark: () => natt.matches }).plant);
})();
