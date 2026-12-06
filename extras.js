/* extras.js — typed roles, cursor aurora, scroll progress */
(() => {
  const roles = ['CSE Student', 'AI / ML Enthusiast', 'Python & TypeScript Developer', 'Traveller'];
  const el = document.querySelector('.role-line .typed');
  if (el) {
    let r = 0, c = 0, del = false;
    const tick = () => {
      const w = roles[r];
      el.textContent = w.slice(0, c);
      if (!del && c === w.length) { del = true; return setTimeout(tick, 1400); }
      if (del && c === 0) { del = false; r = (r + 1) % roles.length; return setTimeout(tick, 350); }
      c += del ? -1 : 1;
      setTimeout(tick, del ? 28 : 65);
    };
    tick();
  }
  const bar = document.createElement('div'); bar.id = 'progress';
  document.body.append(bar);
  const prog = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.setProperty('--p', max > 0 ? Math.min(1, scrollY / max) : 0);
  };
  addEventListener('scroll', prog, { passive: true }); addEventListener('resize', prog); prog();
})();

/* education path: draw line on scroll, light up nodes, fill + count GPA rings */
(() => {
  const path = document.getElementById('eduPath');
  if (!path) return;
  const steps = [...path.querySelectorAll('.edu-step')];
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting || e.target.classList.contains('edu-in')) return;
    e.target.classList.add('edu-in');
    const g = e.target.querySelector('[data-count]');
    if (g) {
      const to = +g.dataset.count, out = g.querySelector('.edu-num'); let t0 = null;
      requestAnimationFrame(function f(t) {
        t0 = t0 ?? t; const k = Math.min(1, (t - t0) / 1300);
        out.textContent = (to * (1 - Math.pow(1 - k, 3))).toFixed(2);
        if (k < 1) requestAnimationFrame(f);
      });
    }
  }), { rootMargin: '0px 0px -20% 0px', threshold: .2 });
  steps.forEach(s => io.observe(s));
  const upd = () => {
    const r = path.getBoundingClientRect();
    path.style.setProperty('--fill', Math.max(0, Math.min(1, (innerHeight * .6 - r.top) / r.height)));
  };
  addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
})();

/* ===== v6: skills ticker, neural net, project filters, misc ===== */
(() => {
  /* ticker rows built from the skill chips (list is doubled for a seamless loop) */
  const mq = document.getElementById('skMarquee');
  if (mq) {
    const all = [...document.querySelectorAll('.sk-chips li')].map(li => li.textContent);
    const row = (list, rev) => {
      const t = document.createElement('div'); t.className = 'sk-track' + (rev ? ' rev' : '');
      t.innerHTML = [...list, ...list].map((x, i) => `<span style="--h:var(--c${(i % 3) + 1})">${x}</span>`).join('');
      return t;
    };
    const half = Math.ceil(all.length / 2);
    mq.append(row(all.slice(0, half), false), row(all.slice(half), true));
  }
  /* neural-network backdrop for Self Learning */
  const net = document.getElementById('lnNet');
  if (net) {
    const layers = [3, 5, 6, 5, 3], NS = 'http://www.w3.org/2000/svg', pts = [];
    layers.forEach((n, li) => {
      const x = 80 + li * (640 / (layers.length - 1));
      pts.push([...Array(n)].map((_, i) => [x, 30 + (i + .5) * (160 / n)]));
    });
    let html = '', k = 0;
    for (let l = 0; l < pts.length - 1; l++) pts[l].forEach(a => pts[l + 1].forEach(b => {
      const fl = (k++ % 4 === 0), d = (Math.random() * 3).toFixed(2);
      html += `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"${fl ? ` class="fl" style="animation-delay:-${d}s"` : ''}/>`;
    }));
    pts.flat().forEach(p => html += `<circle cx="${p[0]}" cy="${p[1]}" r="3.4" style="animation-delay:-${(Math.random() * 3).toFixed(2)}s"/>`);
    net.innerHTML = html;
  }
  /* project filters */
  const grid = document.getElementById('pjGrid');
  if (grid) {
    const cards = [...grid.querySelectorAll('.pj')], count = document.getElementById('pjCount');
    document.querySelectorAll('.pj-filter').forEach(btn => btn.addEventListener('click', () => {
      document.querySelectorAll('.pj-filter').forEach(b => b.classList.toggle('on', b === btn));
      const f = btn.dataset.f; let n = 0;
      cards.forEach(c => {
        const show = f === 'all' || c.dataset.cat === f;
        c.classList.remove('pop'); c.classList.toggle('is-out', !show);
        if (show) { void c.offsetWidth; c.style.setProperty('--d', (n * .06) + 's'); c.classList.add('pop', 'visible'); if (c.dataset.cat !== 'all') n++; }
      });
      count.textContent = n + (n === 1 ? ' project' : ' projects');
    }));
    grid.querySelectorAll('.pj-card').forEach(el => el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', e.clientX - r.left + 'px'); el.style.setProperty('--my', e.clientY - r.top + 'px');
    }));
  }
  /* "Applied in" pills jump to Projects */
  document.querySelectorAll('.ln-pill').forEach(b => b.addEventListener('click', () => {
    if (typeof scrollToSection === 'function') scrollToSection(b.dataset.go);
  }));
})();

/* ===== v7: tilt, copy-to-clipboard, Dhaka clock, hire wizard ===== */
(() => {
  /* 3D tilt for [data-tilt] (ID card + contact tiles) */
  document.querySelectorAll('[data-tilt]').forEach(el => {
    const max = +el.dataset.tilt || 8;
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', ((px - .5) * 2 * max) + 'deg'); el.style.setProperty('--rx', ((.5 - py) * 2 * max) + 'deg');
      el.style.setProperty('--gx', px * 100 + '%'); el.style.setProperty('--gy', py * 100 + '%');
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
  });
  /* copy buttons */
  const toast = document.createElement('div'); toast.id = 'toast'; document.body.append(toast);
  let tt; const say = m => { toast.textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 1600); };
  document.querySelectorAll('.pi-item[data-copy]').forEach(li => li.querySelector('.pi-copy')?.addEventListener('click', async () => {
    const v = li.dataset.copy;
    try { await navigator.clipboard.writeText(v); } catch (_) {
      const t = document.createElement('textarea'); t.value = v; document.body.append(t); t.select(); document.execCommand('copy'); t.remove();
    }
    say('Copied ✓  ' + v);
  }));
  /* live Dhaka time */
  const clock = document.getElementById('dhakaTime');
  if (clock) {
    const f = new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Dhaka' });
    const tick = () => clock.textContent = f.format(new Date()); tick(); setInterval(tick, 20000);
  }
  /* hire wizard */
  const steps = [...document.querySelectorAll('.hire-step')]; if (!steps.length) return;
  const sel = document.getElementById('hireSubject'), msg = document.getElementById('hireMessage'), cnt = document.getElementById('hireCount');
  const back = document.getElementById('hireBack'), next = document.getElementById('hireNext'), send = document.getElementById('hireSubmitBtn');
  const dots = [...document.querySelectorAll('#hireProg .hp')], bars = [...document.querySelectorAll('#hireProg i')];
  let cur = 0;
  const show = n => {
    cur = n;
    steps.forEach((s, i) => s.classList.toggle('on', i === n));
    dots.forEach((d, i) => { d.classList.toggle('on', i === n); d.classList.toggle('done', i < n); d.textContent = i < n ? '✓' : i + 1; });
    bars.forEach((b, i) => b.classList.toggle('fill', i < n));
    back.style.visibility = n ? 'visible' : 'hidden';
    next.style.display = n === steps.length - 1 ? 'none' : 'inline-flex';
    send.style.display = n === steps.length - 1 ? 'inline-flex' : 'none';
  };
  const bad = el => { el.style.animation = 'shake .4s ease'; setTimeout(() => el.style.animation = '', 450); };
  document.querySelectorAll('.hire-chip').forEach(c => c.addEventListener('click', () => {
    document.querySelectorAll('.hire-chip').forEach(x => x.classList.toggle('on', x === c));
    sel.value = c.dataset.v;
    setTimeout(() => show(1), 260);
  }));
  next.addEventListener('click', () => {
    if (cur === 0 && !sel.value) return bad(document.querySelector('.hire-chips'));
    if (cur === 1 && !msg.value.trim()) return bad(msg);
    show(cur + 1);
  });
  back.addEventListener('click', () => show(cur - 1));
  msg.addEventListener('input', () => cnt.textContent = msg.value.length);
  show(0);
})();


/* ===== v10: cursor — zero-lag orb, shape-morph on hover, ink trail ===== */
(() => {
  if (!matchMedia('(hover:hover) and (pointer:fine)').matches) return;
  const root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const cv = document.createElement('canvas'); cv.id = 'cur-trail';
  const orb = document.createElement('div'); orb.id = 'cur-orb'; orb.innerHTML = '<span id="cur-label"></span>';
  document.body.append(cv, orb); root.classList.add('has-cursor');
  const ctx = cv.getContext('2d'), label = orb.firstChild;
  let W = 0, H = 0;
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener('resize', size);

  const HOVER = 'a, button, [role="button"], .pj, .ct-tile, .pi-copy, .hire-chip, .dimple-tab, .sk-chips li, .orb-item, .ln-pill, label, select, summary';
  const BUBBLE = '.pj, .ct-tile';
  const LABELS = [['.pj', 'Open'], ['.ct-tile', 'Go']];
  const PAL = { d: ['#ffb454', '#38e1c8', '#8b7bff'], l: ['#d97706', '#0d9488', '#6d5ce8'] };
  let x = -200, y = -200, lx = x, ly = y, vx = 0, vy = 0, head = 0, mode = 'free', target = null, lastT = null, active = false, down = false;
  const trail = [], parts = [];

  const place = () => {
    let px = x, py = y, sx = 1, sy = 1, rot = 0;
    if (mode === 'snap' && target) {
      const r = target.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      px = cx + (x - cx) * .16; py = cy + (y - cy) * .16;                       // magnetic pull
    } else if (mode === 'free') {
      const sp = Math.hypot(vx, vy), st = 1 + Math.min(sp * .035, .7);
      sx = st; sy = 1 / Math.sqrt(st); rot = head;
    }
    if (down) { sx *= .75; sy *= .75; }
    orb.style.transform = `translate3d(${px}px,${py}px,0) translate(-50%,-50%) rotate(${rot}rad) scale(${sx},${sy})`;
  };
  const setMode = (m, el) => {
    mode = m; target = el;
    orb.classList.toggle('snap', m === 'snap'); orb.classList.toggle('bub', m === 'bubble');
    if (m === 'snap') {
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      orb.style.width = r.width + 14 + 'px'; orb.style.height = r.height + 10 + 'px';
      const br = parseFloat(cs.borderTopLeftRadius) || 0; orb.style.borderRadius = (cs.borderTopLeftRadius.includes('%') || br > Math.min(r.width, r.height) / 2 ? 999 : br + 5) + 'px';
    } else { orb.style.width = orb.style.height = orb.style.borderRadius = ''; }
    let txt = ''; if (m === 'bubble') for (const [s, l] of LABELS) if (el.matches(s) || el.closest(s)) { txt = l; break; }
    label.textContent = txt;
  };

  addEventListener('pointermove', e => {
    x = e.clientX; y = e.clientY; orb.classList.add('on');
    vx += ((x - lx) - vx) * .35; vy += ((y - ly) - vy) * .35; lx = x; ly = y;
    if (Math.hypot(vx, vy) > .8) head = Math.atan2(vy, vx);
    const t = e.target;
    if (t !== lastT) {
      lastT = t;
      orb.classList.toggle('txt', !!(t.closest && t.closest('input, textarea')));
      const h = t.closest && t.closest(HOVER);
      if (!h) { if (mode !== 'free') setMode('free', null); }
      else if (h.matches(BUBBLE) || h.closest(BUBBLE)) setMode('bubble', h.closest(BUBBLE) || h);
      else { const r = h.getBoundingClientRect(); if (r.width > 380 || r.height > 120) setMode('bubble', h); else setMode('snap', h); }
    }
    place(); wake();
  }, { passive: true });
  document.addEventListener('pointerleave', () => orb.classList.remove('on'));
  addEventListener('pointerdown', () => { down = true; place(); });
  addEventListener('pointerup', e => {
    down = false; place(); if (reduce) return;
    const pal = PAL[document.body.classList.contains('light-mode') ? 'l' : 'd'];
    for (let i = 0; i < 14; i++) { const a = Math.random() * 6.283, s = 1.5 + Math.random() * 3.5;
      parts.push({ x: e.clientX, y: e.clientY, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, r: 1.5 + Math.random() * 2.2, c: pal[i % 3] }); }
    wake();
  });

  const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b);
    return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
  const color = (pal, t) => t < .5 ? mix(pal[0], pal[1], t * 2) : mix(pal[1], pal[2], (t - .5) * 2);
  function wake() { if (!active && !reduce) { active = true; requestAnimationFrame(frame); } }

  function frame() {
    vx *= .86; vy *= .86;                                         // stretch relaxes when the mouse stops
    const sp = Math.hypot(vx, vy);
    if (mode === 'free') place();
    ctx.clearRect(0, 0, W, H);
    const pal = PAL[document.body.classList.contains('light-mode') ? 'l' : 'd'];
    if (mode === 'free') { trail.push({ x, y }); if (trail.length > 20) trail.shift(); if (sp < .4) trail.shift(); }
    else trail.splice(0, 2);
    ctx.lineCap = 'round';
    for (let i = 1; i < trail.length; i++) {                      // no shadowBlur: a wide faint pass + a thin bright pass = cheap glow
      const t = i / trail.length, a = trail[i - 1], b = trail[i];
      ctx.strokeStyle = color(pal, 1 - t);
      ctx.globalAlpha = t * .22; ctx.lineWidth = 4 + t * 16; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.globalAlpha = t * .95; ctx.lineWidth = 1 + t * 7; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
    if (mode === 'free' && sp > 3.5 && Math.random() < .5) parts.push({ x, y, vx: (Math.random() - .5) * 1.4, vy: (Math.random() - .5) * 1.4 + .15, life: 1, r: .8 + Math.random() * 1.8, c: pal[(Math.random() * 3) | 0] });
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.x += p.vx; p.y += p.vy; p.vx *= .97; p.vy *= .97; p.life -= .026;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      ctx.globalAlpha = p.life * .9; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life + .4, 0, 6.283); ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (trail.length || parts.length || sp > .05) requestAnimationFrame(frame); else { active = false; if (mode === 'free') place(); }
  }
})();
