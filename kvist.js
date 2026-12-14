/*
  Kvisten ved «E-post →» nederst på siden.
  En liten blekktegnet gren som vokser fram når man scroller dit.
  Formen trekkes tilfeldig, så den blir ny for hvert besøk.

  Slik fjerner du den: slett linja
    <script src="/kvist.js" defer></script>
  i index.html og en/index.html, og slett denne fila.
*/
(() => {
  const host = document.querySelector('.contact');
  if (!host || !('IntersectionObserver' in window)) return;

  const style = document.createElement('style');
  style.textContent = `
.contact{position:relative}
.kvist{position:absolute;right:clamp(16px,5vw,64px);bottom:calc(1px - var(--space));width:clamp(110px,22vw,220px);height:clamp(120px,22vw,240px);color:var(--ink);pointer-events:none;overflow:visible}
.kvist path{fill:none;stroke:currentColor;stroke-opacity:.72;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:1;stroke-dashoffset:1;visibility:hidden}
.kvist.grow path{stroke-dashoffset:0;visibility:visible;transition-property:stroke-dashoffset,visibility;transition-timing-function:cubic-bezier(.3,0,.7,1)}
@media (max-width:560px){.kvist{height:104px;width:78px}.contact p{padding-right:84px}}
`;
  document.head.appendChild(style);

  const NS = 'http://www.w3.org/2000/svg', R = Math.random, rnd = (a, b) => a + R() * (b - a);
  const segs = [], pts = [];
  const up = -Math.PI / 2;
  const P = (x, y) => (pts.push([x, y]), `${x.toFixed(1)} ${y.toFixed(1)}`);

  function leaf(x, y, ang, t, size) {
    const L = Math.min(size, 13) * rnd(.8, 1.2), W = L * rnd(.28, .4);
    const tx = x + Math.cos(ang) * L, ty = y + Math.sin(ang) * L;
    const mx = x + Math.cos(ang) * L * .5, my = y + Math.sin(ang) * L * .5;
    const nx = Math.cos(ang + Math.PI / 2) * W, ny = Math.sin(ang + Math.PI / 2) * W;
    segs.push({ d: `M${P(x, y)}Q${P(mx + nx, my + ny)} ${P(tx, ty)}Q${P(mx - nx, my - ny)} ${P(x, y)}`, t, dur: .45, w: .9 });
  }

  function stem(x, y, ang, len, w, nodes, t, side, main) {
    for (let i = 0; i < nodes && len > 4; i++) {
      ang += rnd(-.16, .16) + (up - ang) * .12;            // svak dragning mot lyset
      const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
      const b = rnd(-.18, .18) * len;
      const cx = (x + x2) / 2 + Math.cos(ang + Math.PI / 2) * b, cy = (y + y2) / 2 + Math.sin(ang + Math.PI / 2) * b;
      const dur = len / 70;
      segs.push({ d: `M${P(x, y)}Q${P(cx, cy)} ${P(x2, y2)}`, t, dur, w });
      t += dur; x = x2; y = y2;
      side = -side;
      if (nodes - i > 1 && R() < (main ? .9 : .6)) {        // sidegren eller blad
        const a2 = ang + side * rnd(.5, .95);
        if (main && w > 1.1 && R() < .7) stem(x, y, a2, len * rnd(.5, .68), w * .62, Math.max(2, nodes - i - 2), t, side, false);
        else leaf(x, y, a2, t, len * rnd(.45, .7));
      }
      len *= rnd(.8, .9); w = Math.max(.7, w * .86);
    }
    leaf(x, y, ang, t, len * 1.3);
  }

  stem(0, 0, up + rnd(-.3, .22), rnd(44, 54), 2.2, 8 + (R() * 2 | 0), 0, R() < .5 ? 1 : -1, true);

  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), pad = 8;
  const minX = Math.min(...xs) - pad, minY = Math.min(...ys) - pad;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', `${minX} ${minY} ${Math.max(...xs) + pad - minX} ${pad - minY}`);
  svg.setAttribute('preserveAspectRatio', 'xMaxYMax meet');
  svg.setAttribute('class', 'kvist'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('focusable', 'false');

  const end = Math.max(...segs.map(s => s.t + s.dur)), k = 3.4 / end;   // hele veksten tar ca. 3,4 s
  for (const s of segs) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', s.d); p.setAttribute('pathLength', '1');
    p.setAttribute('stroke-width', s.w.toFixed(2));
    p.style.transitionDuration = (s.dur * k).toFixed(2) + 's';
    p.style.transitionDelay = (s.t * k).toFixed(2) + 's';
    svg.appendChild(p);
  }
  host.appendChild(svg);

  const io = new IntersectionObserver(es => {
    if (es.some(e => e.isIntersecting)) { svg.getBoundingClientRect(); svg.classList.add('grow'); io.disconnect(); }
  }, { threshold: .35 });
  io.observe(host);
})();
