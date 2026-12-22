/*
  Slutten: en strek, ei sol og kvister man planter selv.
  Prikken over i-en i toppen går ned her nede. Trykk hvor som helst for å plante en kvist.
  Kvistene lagres bare i nettleseren til den som planter, og står der neste gang.
  Vinden kommer fra musa, eller fra scrolling på mobil, og legger seg igjen, så ingenting beveger seg av seg selv i det uendelige.
*/
function horisont(canvas, opt) {
  const c = canvas.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)');
  const KEY = 'kvister', MAX = 24, GROUND = .95;
  let W = 0, H = 0, sun = 0, sunTo = 0, wind = 0, gust = 0, raf = 0, last = 0, awake = false, mx = null, twigs = [];

  const random = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // En kvist er et tre av ledd. Hvert ledd har vinkel, lengde og tidspunkt det begynner å vokse.
  function grow(seed) {
    const R = random(seed), r = (a, b) => a + R() * (b - a);
    const leaf = (t, len, side) => ({ leaf: 1, a: side * r(.35, .9), len: Math.min(.075, len * r(.5, .8)), wide: r(.24, .36), t, d: .5 });
    function stem(a, len, w, n, t, side, main) {
      const d = len * 3.4, node = { a, len, w, bend: r(-.14, .14), t, d, kids: [] }, end = t + d;
      if (n > 1) {
        node.kids.push(stem(r(-.17, .17) - a * .16, len * r(.82, .92), Math.max(.5, w * .85), n - 1, end, -side, main));
        if (R() < (main ? .85 : .55)) node.kids.push(main && w > .95 && R() < .7
          ? stem(side * r(.5, .95), len * r(.5, .72), w * .6, Math.max(2, n - 3), end, side, false)
          : leaf(end, len, side));
      } else node.kids.push(leaf(end, len * 1.3, r(-.4, .4)));
      return node;
    }
    return stem(r(-.2, .2), .19, 2.3, 9, 0, R() < .5 ? 1 : -1, true);
  }

  const add = (x, h, seed, wait) => twigs.push({ x, h, seed, root: grow(seed), age: still.matches ? 99 : -wait });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(twigs.filter(t => t.mine).map(t => [t.x, t.h, t.seed]))); } catch (_) {} };

  function branch(n, x, y, a, h, age, depth, ink) {
    const f = Math.min(1, Math.max(0, (age - n.t) / n.d));
    if (!f) return;
    const e = 1 - (1 - f) * (1 - f), ang = a + n.a + wind * (.012 + depth * .011), L = n.len * h * e;
    const dx = Math.sin(ang), dy = -Math.cos(ang), ex = x + dx * L, ey = y + dy * L;
    c.beginPath(); c.moveTo(x, y);
    if (n.leaf) {
      const o = L * n.wide, hx = x + dx * L * .5, hy = y + dy * L * .5;
      c.lineWidth = Math.max(.8, h / 330);
      c.quadraticCurveTo(hx - dy * o, hy + dx * o, ex, ey); c.quadraticCurveTo(hx + dy * o, hy - dx * o, x, y);
      return c.stroke();
    }
    c.lineWidth = Math.max(.8, n.w * h / 210);
    c.quadraticCurveTo(x + dx * L * .5 - dy * n.bend * L, y + dy * L * .5 + dx * n.bend * L, ex, ey);
    c.stroke();
    for (const k of n.kids) branch(k, ex, ey, ang, h, age, depth + 1, ink);
  }

  function draw() {
    const css = getComputedStyle(canvas), g = Math.round(H * GROUND) + .5, dark = opt.dark();
    const ink = css.getPropertyValue('--ink').trim() || '#111110', sig = css.getPropertyValue('--sig').trim() || '#ff5b14';
    c.clearRect(0, 0, W, H);
    const R = Math.min(170, W * (W < 600 ? .27 : .17), H * .36), sx = W * (W < 600 ? .64 : .66), sy = g - R * 1.75 + sun * R * 1.75;
    c.save(); c.beginPath(); c.rect(0, 0, W, g); c.clip();
    c.beginPath(); c.arc(sx, sy, R, 0, 7); c.fillStyle = dark ? '#ecebe4' : sig; c.fill(); c.restore();
    c.strokeStyle = ink; c.lineCap = c.lineJoin = 'round';
    c.lineWidth = 1.2; c.beginPath(); c.moveTo(0, g); c.lineTo(W, g); c.stroke();
    // Om natta går månen bak kvistene, så de tegnes mørke der de krysser den
    const all = () => { for (const t of twigs) branch(t.root, t.x * W, g, 0, t.h * Math.min(H, W * .95), t.age, 0); };
    all();
    if (dark) { c.save(); c.beginPath(); c.arc(sx, sy, R, 0, 7); c.rect(0, g, 0, 0); c.clip(); c.beginPath(); c.rect(0, 0, W, g - .6); c.clip(); c.strokeStyle = '#0d0d0c'; all(); c.restore(); }
  }

  function frame(now) {
    const dt = Math.min(.04, (now - last) / 1000 || .016); last = now;
    gust += (-wind * 26 - gust * 3.2) * dt; wind += gust * dt;
    sun += (sunTo - sun) * Math.min(1, dt * 3);
    let busy = Math.abs(wind) + Math.abs(gust) > .004 || Math.abs(sunTo - sun) > .002;
    for (const t of twigs) if (t.age < 6) { if (awake) t.age += dt; busy = busy || awake; }
    draw();
    raf = busy ? requestAnimationFrame(frame) : 0;
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } };

  function size() {
    const r = canvas.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1);
    if (!r.width) return;
    W = r.width; H = r.height; canvas.width = W * k; canvas.height = H * k; c.setTransform(k, 0, 0, k, 0, 0); look(); draw();
  }
  function look() {
    const r = canvas.getBoundingClientRect(), seen = (innerHeight - r.top) / r.height;
    sunTo = still.matches || opt.fixed ? 1 : Math.min(1, Math.max(0, (seen - .35) / .7));
    if (still.matches) sun = sunTo;
    if (seen > .45 || opt.fixed) awake = true;
    wake();
  }
  function plant(x, h) {
    const mine = twigs.filter(t => t.mine);
    if (mine.length >= MAX) twigs.splice(twigs.indexOf(mine[0]), 1);
    add(x, h, Math.random() * 1e9 | 0, 0); twigs[twigs.length - 1].mine = true;
    gust += (x < .5 ? 1 : -1) * .5; awake = true; save(); wake();
  }

  let old = [];
  try { old = JSON.parse(localStorage.getItem(KEY)) || []; } catch (_) {}
  for (const [x, h, s, w] of [[.17, .78, 41, .2], [.235, .42, 7, .9], [.72, .56, 23, 1.5]]) add(x, h, s, w);
  if (Array.isArray(old)) for (const o of old.slice(-MAX)) if (Array.isArray(o) && o.every(Number.isFinite)) { add(o[0], o[1], o[2], 0); twigs[twigs.length - 1].mine = true; twigs[twigs.length - 1].age = 99; }

  canvas.addEventListener('click', e => {
    const r = canvas.getBoundingClientRect(), y = (e.clientY - r.top) / r.height;
    plant((e.clientX - r.left) / r.width, Math.min(.82, Math.max(.16, (GROUND - y) * H / Math.min(H, W * .95) / .92)));
  });
  canvas.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || still.matches) return;
    if (mx !== null) { gust = Math.max(-9, Math.min(9, gust + (e.clientX - mx) * .035)); wake(); }
    mx = e.clientX;
  });
  canvas.addEventListener('pointerleave', () => { mx = null; });
  const touch = matchMedia('(hover: none)');
  let sy = scrollY;
  addEventListener('scroll', () => {
    if (touch.matches && !still.matches && awake) gust = Math.max(-5, Math.min(5, gust + (scrollY - sy) * .02));
    sy = scrollY; look();
  }, { passive: true });
  new ResizeObserver(size).observe(canvas);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', draw);
  size();
  return { plant: () => plant(.06 + Math.random() * .88, .2 + Math.random() * .42) };
}

(() => {
  const slutt = document.querySelector('.ende');
  if (!slutt) return;
  const natt = matchMedia('(prefers-color-scheme: dark)');
  slutt.querySelector('button').addEventListener('click', horisont(slutt.querySelector('canvas'), { dark: () => natt.matches }).plant);
})();
