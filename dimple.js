/* dimple.js — spring-physics "dimple" nav + button FX (inspired by the reference video) */
(() => {
  const nav = document.getElementById('dimple');
  if (!nav) return;
  const tabs = [...nav.querySelectorAll('.dimple-tab')];
  const svg = nav.querySelector('.dimple-bg'), path = svg.querySelector('path');
  const bubble = nav.querySelector('.dimple-bubble'), glow = nav.querySelector('.dimple-glow');
  const ids = tabs.map(t => t.dataset.section);
  const H = 64, body = document.body;
  let idx = -1, W = 0, R = 26, B = 54, x = 0, vx = 0, yo = 0, vy = 0, tx = 0, last = 0, running = false, lock = false, lockT;

  body.classList.add('dimple-on');
  const isLight = () => body.classList.contains('light-mode');
  const center = i => tabs[i].offsetLeft + tabs[i].offsetWidth / 2;
  const setTint = i => body.style.setProperty('--dimple-tint', isLight() ? tabs[i].dataset.l : tabs[i].dataset.d);

  function draw() {
    const w = B * 0.95, dep = B * 0.72;
    const x1 = Math.max(x - w, R), x2 = Math.min(x + w, W - R), wl = x - x1, wr = x2 - x;
    path.setAttribute('d',
      `M${R},0 L${x1},0 C${x1 + wl * .6},0 ${x - wl * .35},${dep} ${x},${dep} C${x + wr * .35},${dep} ${x2 - wr * .6},0 ${x2},0 ` +
      `L${W - R},0 A${R},${R} 0 0 1 ${W},${R} L${W},${H - R} A${R},${R} 0 0 1 ${W - R},${H} L${R},${H} ` +
      `A${R},${R} 0 0 1 0,${H - R} L0,${R} A${R},${R} 0 0 1 ${R},0 Z`);
    const sx = 1 + Math.min(Math.abs(vx) / 1500, .22);
    const sy = (1 / sx) * (1 + Math.max(-yo, 0) * .004);
    bubble.style.transform = `translate(${x - B / 2}px,${yo}px) scale(${sx},${sy})`;
    glow.style.transform = `translateX(${x - 150}px)`;
  }

  function frame(t) {
    const dt = Math.min(.032, (t - last) / 1000 || .016); last = t;
    vx += ((tx - x) * 240 - vx * 21) * dt; x += vx * dt;
    vy += ((0 - yo) * 320 - vy * 17) * dt; yo += vy * dt;
    draw();
    if (Math.abs(tx - x) < .1 && Math.abs(vx) < .5 && Math.abs(yo) < .05 && Math.abs(vy) < .5) {
      x = tx; vx = 0; yo = 0; vy = 0; draw(); running = false; return;
    }
    requestAnimationFrame(frame);
  }
  function run() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } }

  function ring() {
    const r = document.createElement('span');
    r.className = 'dimple-ring';
    r.style.setProperty('--rx', (x - B / 2) + 'px');
    nav.appendChild(r);
    r.addEventListener('animationend', () => r.remove());
  }

  function select(i, first) {
    if (i === idx || i < 0) return;
    idx = i;
    tabs.forEach((t, k) => t.setAttribute('aria-selected', k === i));
    const ic = tabs[i].querySelector('svg').cloneNode(true);
    bubble.replaceChildren(ic);
    setTint(i);
    tx = center(i);
    if (first) { x = tx; draw(); return; }
    vy = -380; ring(); run();
  }

  function measure() {
    W = nav.getBoundingClientRect().width;
    B = Math.max(40, Math.min(54, (W - 24) / tabs.length * .95));
    R = W < 420 ? 20 : 26;
    nav.style.setProperty('--b', B + 'px');
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    if (idx >= 0) { tx = x = center(idx); vx = 0; draw(); }
  }

  tabs.forEach((t, i) => t.addEventListener('click', () => {
    lock = true; clearTimeout(lockT);
    select(i);
    if (typeof scrollToSection === 'function') scrollToSection(ids[i]);
    lockT = setTimeout(() => lock = false, 1200);
  }));
  ['wheel', 'touchstart'].forEach(ev => window.addEventListener(ev, () => { lock = false; }, { passive: true }));
  window.addEventListener('sectionchange', e => { if (!lock) select(ids.indexOf(e.detail)); });
  window.addEventListener('resize', measure);
  new MutationObserver(() => idx >= 0 && setTint(idx)).observe(body, { attributes: true, attributeFilter: ['class'] });

  window.addEventListener('keydown', e => {
    if (/input|textarea|select/i.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
    let n = -1;
    if (e.key === 'ArrowRight') n = Math.min(idx + 1, ids.length - 1);
    else if (e.key === 'ArrowLeft') n = Math.max(idx - 1, 0);
    else if (/^[1-9]$/.test(e.key)) n = +e.key - 1;
    if (n >= 0 && n < ids.length && n !== idx) tabs[n].click();
  });

  /* section kicker  ● 01 / 07 */
  document.querySelectorAll('.section').forEach((sec, i) => {
    const h = sec.querySelector('.section-header'); if (!h) return;
    const k = document.createElement('div');
    k.className = 'sec-kicker';
    k.innerHTML = `<i></i><span>${String(i + 1).padStart(2, '0')} / ${String(ids.length).padStart(2, '0')}</span>`;
    h.prepend(k);
  });

  /* button FX: ripple + magnetic pull + cursor spotlight + press squish */
  const FX = '.cv-btn, .hire-submit-btn, .theme-toggle, .social-link, .project-card, .tag';
  document.querySelectorAll(FX).forEach(el => {
    el.classList.add('fx');
    const mag = el.matches('.cv-btn, .hire-submit-btn, .theme-toggle') ? .22 : 0;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
      el.style.setProperty('--mx', dx + 'px'); el.style.setProperty('--my', dy + 'px');
      if (mag) { el.style.setProperty('--tx', (dx - r.width / 2) * mag + 'px'); el.style.setProperty('--ty', (dy - r.height / 2) * mag + 'px'); }
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--tx', '0px'); el.style.setProperty('--ty', '0px'); });
    el.addEventListener('pointerdown', e => {
      const r = el.getBoundingClientRect(), s = document.createElement('span');
      s.className = 'fx-ripple';
      s.style.left = e.clientX - r.left + 'px'; s.style.top = e.clientY - r.top + 'px';
      s.style.setProperty('--s', Math.max(r.width, r.height) / 10 * 2.6);
      el.appendChild(s); s.addEventListener('animationend', () => s.remove());
    });
  });

  /* hue spotlight on skill / soft-skill cards (no .fx so reveal transitions stay intact) */
  document.querySelectorAll('.skill-card, .soft-skill-card').forEach(el => {
    el.classList.add('spot');
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', e.clientX - r.left + 'px'); el.style.setProperty('--my', e.clientY - r.top + 'px');
    });
  });

  measure();
  select(0, true);
  (document.fonts?.ready || Promise.resolve()).then(measure);
})();
