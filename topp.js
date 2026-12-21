/*
  Toppen: tegn på navnet med mus, penn eller finger.
  Hånden er de samme 21 punktene som i fingerdeteksjonsprosjektet.
  På mobil tegner man sidelengs. Opp og ned scroller som vanlig.
*/
(() => {
  const svg = document.querySelector('.navn');
  if (!svg || !window.PointerEvent) return;
  const ink = svg.querySelector('.strek'), hand = svg.querySelector('.hand');
  const box = document.querySelector('.tegn'), erase = box.querySelector('button');
  let d = '', before = '', drawing = false;
  box.hidden = false;

  const at = e => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    return p.x.toFixed(0) + ' ' + p.y.toFixed(0);
  };
  const stop = () => { drawing = false; };

  svg.addEventListener('pointerdown', e => {
    if (e.button !== 0 || d.length > 60000) return;
    drawing = true;
    before = d;
    try { svg.setPointerCapture(e.pointerId); } catch (_) {}
    const p = at(e);
    hand.setAttribute('transform', `translate(${p})`);
    d += `M${p}L${p}`;
  });
  svg.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' && !drawing) return;
    const p = at(e);
    hand.setAttribute('transform', `translate(${p})`);
    if (!drawing) return;
    d += `L${p}`;
    ink.setAttribute('d', d);
    erase.hidden = false;
  });
  svg.addEventListener('pointerup', stop);
  // Ble det til en scroll likevel, angres streken
  svg.addEventListener('pointercancel', () => {
    if (!drawing) return;
    stop();
    d = before;
    ink.setAttribute('d', d);
    erase.hidden = !d;
  });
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
