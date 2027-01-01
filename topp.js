/*
  Toppen: tegn på navnet med mus, penn eller finger.
  Hånden er de samme 21 punktene som i fingerdeteksjonsprosjektet, og leddene henger litt etter.
  På mobil tegner man sidelengs. Opp og ned scroller som vanlig.
*/
(() => {
  const svg = document.querySelector('.navn');
  if (!svg || !window.PointerEvent) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)'), REST = [1010, 392];
  const hand = svg.querySelector('.hand'), ink = svg.querySelector('.strek'), box = document.querySelector('.tegn'), erase = box.querySelector('button');
  const B = [[34,157],[9,141],[-13,120],[-28,98],[-40,78],[12,81],[6,45],[2,21],[0,0],[34,74],[34,33],[34,7],[34,-16],[56,79],[61,43],[63,21],[66,2],[76,91],[86,63],[91,46],[95,30]];
  const E = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[0,17],[17,18],[18,19],[19,20]];
  const el = (t, a) => { const n = document.createElementNS('http://www.w3.org/2000/svg', t); for (const k in a) n.setAttribute(k, a[k]); return hand.appendChild(n); };
  hand.replaceChildren(); hand.removeAttribute('transform');
  const bones = E.map(() => el('line', {})), joints = B.map((_, i) => el('circle', i === 8 ? { r: 9, class: 'tupp' } : { r: 5 }));
  let H = [...REST], V = [0, 0], goal = null, raf = 0, last = 0, seen = true, drawing = false, d = '', before = '';

  function pose(t) {
    const a = Math.max(-.5, Math.min(.5, V[0] * .00035)), c = Math.cos(a), s = Math.sin(a);
    const P = B.map(([x, y], i) => {
      const far = Math.hypot(x, y) / 160, w = Math.sin(t * 1.3 + i * .55) * 1.6 * far;
      return [H[0] + x * c - y * s - V[0] * .028 * far + w, H[1] + x * s + y * c - V[1] * .028 * far + w * .6];
    });
    E.forEach(([p, q], i) => { const l = bones[i]; l.setAttribute('x1', P[p][0]); l.setAttribute('y1', P[p][1]); l.setAttribute('x2', P[q][0]); l.setAttribute('y2', P[q][1]); });
    P.forEach((p, i) => { joints[i].setAttribute('cx', p[0]); joints[i].setAttribute('cy', p[1]); });
  }
  function frame(now) {
    raf = 0; if (!seen) return;
    const h = Math.min(.05, (now - last) / 1000) / 3, to = goal || REST, k = drawing ? 1600 : goal ? 420 : 40, c = drawing ? 80 : goal ? 36 : 10; last = now;
    for (let n = 0; n < 3; n++) for (let j = 0; j < 2; j++) { V[j] += ((to[j] - H[j]) * k - V[j] * c) * h; H[j] += V[j] * h; }
    pose(now / 1000); raf = requestAnimationFrame(frame);
  }
  const go = () => {
    if (still.matches) { H = [...(goal || REST)]; return pose(0); }
    if (!raf && seen) { last = performance.now(); raf = requestAnimationFrame(frame); }
  };
  pose(0);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) go(); }).observe(svg);

  const at = e => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; };
  const r = p => p[0].toFixed(0) + ' ' + p[1].toFixed(0);
  box.hidden = false;
  svg.addEventListener('pointerdown', e => {
    if (e.button !== 0 || d.length > 60000) return;
    drawing = true; before = d; goal = at(e); try { svg.setPointerCapture(e.pointerId); } catch (_) {}
    d += `M${r(goal)}L${r(goal)}`; go();
  });
  svg.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' && !drawing) return;
    goal = at(e); go(); if (!drawing) return;
    d += `L${r(goal)}`; ink.setAttribute('d', d); erase.hidden = false;
  });
  svg.addEventListener('pointerup', e => { drawing = false; if (e.pointerType === 'touch') { goal = null; go(); } });
  svg.addEventListener('pointerleave', () => { if (!drawing) { goal = null; go(); } });
  svg.addEventListener('pointercancel', () => { if (!drawing) return; drawing = false; goal = null; go(); d = before; ink.setAttribute('d', d); erase.hidden = !d; }); // ble det en scroll likevel, angres streken
  erase.addEventListener('click', () => { d = ''; ink.setAttribute('d', ''); erase.hidden = true; });
})();

/*
  Hilsenen på de fem språkene mine. Går én runde når siden åpnes (under fem sekunder),
  og stopper på sidens eget språk. Trykk på den for å bytte selv.
  Skjermlesere får bare hilsenen på sidens språk.
*/
(() => {
  const host = document.querySelector('.hallo');
  if (!host) return;
  const en = document.documentElement.lang.startsWith('en');
  const all = [['no', 'Hei, verden.'], ['en', 'Hello, world.'], ['es', 'Hola, mundo.'], ['ku', 'Silav, cîhan.'], ['ar', 'مرحبا يا عالم']];
  const list = en ? [all[1], all[0], ...all.slice(2)] : all;
  const button = document.createElement('button'), word = document.createElement('span');
  button.type = 'button';
  button.setAttribute('aria-label', list[0][1] + (en ? ' Change language of the greeting' : ' Bytt språk på hilsenen'));
  word.setAttribute('aria-hidden', 'true');
  button.appendChild(word);
  host.replaceChildren(button);

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let i = 0, timer = 0;
  const show = () => {
    const [lang, text] = list[i];
    word.lang = lang; word.dir = lang === 'ar' ? 'rtl' : 'ltr'; word.textContent = text;
    button.classList.remove('ut');
  };
  const next = () => {
    i = (i + 1) % list.length;
    if (still.matches) return show();
    button.classList.add('ut');
    setTimeout(show, 160);
  };
  show();
  button.addEventListener('click', () => { clearTimeout(timer); next(); });

  const round = () => { next(); if (i) timer = setTimeout(round, 800); };
  if (!still.matches) timer = setTimeout(round, 1200);
})();
