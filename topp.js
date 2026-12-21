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
