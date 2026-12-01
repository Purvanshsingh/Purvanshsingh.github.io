(() => {
  'use strict';

  const D = window.PS;
  const root = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = { T: 0.7 };
  const tListeners = [];

  /* ───────── helpers ───────── */
  function h(tag, props, ...kids) {
    const n = document.createElement(tag);
    if (props) for (const k in props) {
      const v = props[k];
      if (v == null || v === false) continue;
      if (k === 'class') n.className = v;
      else if (k === 'html') n.innerHTML = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) {
      if (c == null || c === false) continue;
      n.append(c.nodeType ? c : document.createTextNode(c));
    }
    return n;
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const wait = ms => new Promise(r => setTimeout(r, reduce ? 0 : ms));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mulberry = a => () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch { /* private mode */ } }
  };
  const ext = { target: '_blank', rel: 'noopener' };

  /* ───────── headings that come unglued with temperature ───────── */
  function chaosify() {
    const rnd = mulberry(11);
    $$('.chaos').forEach(elm => {
      elm.setAttribute('aria-label', elm.textContent.trim());
      const tw = document.createTreeWalker(elm, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (tw.nextNode()) nodes.push(tw.currentNode);
      nodes.forEach(tn => {
        const frag = document.createDocumentFragment();
        tn.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(' '); return; }
          const w = h('span', { class: 'wd', 'aria-hidden': 'true' });
          for (const ch of part) {
            const s = h('span', { class: 'ch' }, ch);
            s.style.setProperty('--r1', (rnd() * 2 - 1).toFixed(2));
            s.style.setProperty('--r2', (rnd() * 2 - 1).toFixed(2));
            w.append(s);
          }
          frag.append(w);
        });
        tn.replaceWith(frag);
      });
    });
  }

  /* ───────── temperature ───────── */
  function initTemp() {
    const input = $('#temp'), out = $('#tempOut'), hint = $('#tempHint');
    const label = t => t < 0.03 ? 'argmax · deterministic' : t < 0.5 ? 'conservative' : t < 1 ? 'balanced' : t < 1.5 ? 'creative' : 'unhinged';
    function set(t, fromUser) {
      state.T = t;
      root.style.setProperty('--t', t);
      root.style.setProperty('--chaos', Math.max(0, (t - 0.9) / 1.1).toFixed(3));
      out.textContent = t.toFixed(2);
      hint.textContent = label(t);
      if (fromUser) store.set('ps-temp', String(t));
      tListeners.forEach(fn => fn(t, fromUser));
    }
    const saved = parseFloat(store.get('ps-temp'));
    if (!Number.isNaN(saved)) input.value = clamp(saved, 0, 2);
    input.addEventListener('input', () => set(+input.value, true));
    set(+input.value, false);
  }

  /* ───────── hero sentence, sampled from a distribution ───────── */
  function initTagline() {
    const toks = $$('.tok'), pop = $('#tokPop');
    const picked = [0, 0];
    const dist = slot => {
      const L = D.slots[slot].map(x => x[1]);
      const mx = Math.max(...L);
      if (state.T < 0.03) return L.map(l => (l === mx ? 1 : 0));
      const e = L.map(l => Math.exp((l - mx) / state.T));
      const s = e.reduce((a, b) => a + b, 0);
      return e.map(x => x / s);
    };
    const draw = p => { let r = Math.random(), i = 0; for (; i < p.length - 1; i++) { r -= p[i]; if (r <= 0) break; } return i; };
    function scramble(node, text) {
      clearInterval(node._iv);
      if (reduce) { node.textContent = text; return; }
      const glyphs = '01<>/\\#%&=+';
      let f = 0; const total = 12;
      node._iv = setInterval(() => {
        f++;
        const keep = Math.floor(text.length * f / total);
        node.textContent = text.slice(0, keep) + [...text.slice(keep)].map(c => (c === ' ' ? ' ' : glyphs[Math.random() * glyphs.length | 0])).join('');
        if (f >= total) { clearInterval(node._iv); node.textContent = text; }
      }, 30);
    }
    function sample(slot, animate = true, avoid = false) {
      const p = dist(slot);
      let i = draw(p), guard = 0;
      while (avoid && i === picked[slot] && state.T >= 0.03 && guard++ < 8) i = draw(p);
      picked[slot] = i;
      const text = D.slots[slot][i][0];
      animate ? scramble(toks[slot], text) : (toks[slot].textContent = text);
    }
    function showPop(slot) {
      const p = dist(slot);
      const rows = D.slots[slot].map((x, i) => ({ text: x[0], p: p[i], i })).sort((a, b) => b.p - a.p);
      pop.replaceChildren(
        h('h4', null, h('span', null, 'P(next phrase)'), h('span', null, 'T = ' + state.T.toFixed(2))),
        h('ul', null, rows.map(r => {
          const li = h('li', { class: r.i === picked[slot] ? 'pick' : null }, h('span', null, r.text), h('em', null, (r.p * 100).toFixed(r.p < 0.1 ? 1 : 0) + '%'), h('i'));
          li.style.setProperty('--p', (r.p * 100).toFixed(1) + '%');
          return li;
        }))
      );
      pop.hidden = false;
      const r = toks[slot].getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
      const top = r.bottom + 10 + ph > innerHeight ? r.top - ph - 10 : r.bottom + 10;
      pop.style.left = clamp(r.left, 12, innerWidth - pw - 12) + 'px';
      pop.style.top = Math.max(12, top) + 'px';
    }
    const hidePop = () => { pop.hidden = true; };
    toks.forEach((t, slot) => {
      t.setAttribute('title', 'Click to resample this phrase');
      t.addEventListener('click', () => { sample(slot, true, true); showPop(slot); });
      t.addEventListener('pointerenter', () => showPop(slot));
      t.addEventListener('focus', () => showPop(slot));
      t.addEventListener('pointerleave', hidePop);
      t.addEventListener('blur', hidePop);
    });
    addEventListener('scroll', hidePop, { passive: true });
    $('#resample').addEventListener('click', () => { sample(0, true, true); sample(1, true, true); });
    let deb;
    tListeners.push((t, fromUser) => {
      if (!fromUser) return;
      clearTimeout(deb);
      deb = setTimeout(() => { sample(0); sample(1); }, 140);
    });
    sample(0, false); sample(1, false);
  }

  /* ───────── hero: the name is "trained" out of noise ───────── */
  function initField() {
    const hero = $('#hero'), cv = $('#field'), nameEl = $('#name');
    const ctx = cv.getContext && cv.getContext('2d');
    if (!ctx) return;
    const spark = $('#spark'), sctx = spark.getContext('2d');
    const hudStep = $('#hudStep'), hudLoss = $('#hudLoss'), hudN = $('#hudN'), footLoss = $('#footLoss');
    const COLORS = ['#f3efe6', '#ff4a1c', '#c9f73a'];
    const spans = [...nameEl.children];
    const lines = spans.map(s => s.textContent.toUpperCase());
    const fam = getComputedStyle(nameEl).fontFamily;
    const mouse = { x: -9999, y: -9999 };
    let W = 0, H = 0, fs = 100, P = [], age = 0, frame = 0, raf = 0, visible = true, loss = 0, hist = [];

    function fit() {
      nameEl.style.fontSize = '100px';
      const w = Math.max(...spans.map(s => s.getBoundingClientRect().width));
      const avail = nameEl.clientWidth;
      fs = Math.min(avail / w * 100 * 0.995, innerHeight * 0.205, 330);
      fs = Math.max(fs, 40);
      nameEl.style.fontSize = fs + 'px';
      // glyph widths are not perfectly linear in font-size, so correct once against the real width
      const real = Math.max(...spans.map(s => s.getBoundingClientRect().width));
      if (real > avail) { fs *= avail / real * 0.995; nameEl.style.fontSize = fs + 'px'; }
    }
    function targets() {
      const hr = hero.getBoundingClientRect();
      const off = document.createElement('canvas');
      off.width = Math.ceil(W); off.height = Math.ceil(H);
      const o = off.getContext('2d', { willReadFrequently: true });
      o.fillStyle = '#fff'; o.textBaseline = 'alphabetic';
      o.font = `800 ${fs}px ${fam}`;
      spans.forEach((sp, i) => {
        const r = sp.getBoundingClientRect();
        const mw = o.measureText(lines[i]).width || 1;
        o.save();
        o.translate(r.left - hr.left, r.top - hr.top + r.height * 0.5 + fs * 0.355);
        o.scale(r.width / mw, 1);
        o.fillText(lines[i], 0, 0);
        o.restore();
      });
      const data = o.getImageData(0, 0, off.width, off.height).data;
      let c = 0;
      for (let y = 0; y < off.height; y += 4) for (let x = 0; x < off.width; x += 4) if (data[(y * off.width + x) * 4 + 3] > 128) c++;
      const N = W < 700 ? 2400 : 5600;
      const gap = Math.max(2.2, Math.sqrt(c * 16 / N));
      const pts = [];
      for (let y = gap / 2; y < off.height; y += gap) for (let x = gap / 2; x < off.width; x += gap) {
        if (data[((y | 0) * off.width + (x | 0)) * 4 + 3] > 128) pts.push([x + (Math.random() - 0.5) * gap * 0.7, y + (Math.random() - 0.5) * gap * 0.7]);
      }
      return pts;
    }
    const spawn = () => {
      const r = Math.random();
      return { x: Math.random() * W, y: Math.random() * H, vx: 0, vy: 0, tx: 0, ty: 0, k: 0.55 + Math.random() * 0.95, s: Math.random() < 0.12 ? 2.6 : 1.6, c: r < 0.8 ? 0 : r < 0.93 ? 1 : 2 };
    };
    function layout() {
      fit();
      const r = hero.getBoundingClientRect();
      W = r.width; H = r.height;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const pts = targets();
      if (!pts.length) return;
      for (let i = pts.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [pts[i], pts[j]] = [pts[j], pts[i]]; }
      while (P.length < pts.length) P.push(spawn());
      P.length = pts.length;
      P.forEach((p, i) => { p.tx = pts[i][0]; p.ty = pts[i][1]; });
      hudN.textContent = P.length.toLocaleString();
      root.classList.add('field-on');
      if (reduce) { P.forEach(p => { p.x = p.tx; p.y = p.ty; }); paint(); hudLoss.textContent = footLoss.textContent = '0.00e+0'; }
      else kick();
    }
    function paint() {
      ctx.clearRect(0, 0, W, H);
      for (let c = 0; c < 3; c++) {
        ctx.fillStyle = COLORS[c];
        for (const p of P) if (p.c === c) ctx.fillRect(p.x - p.s / 2, p.y - p.s / 2, p.s, p.s);
      }
    }
    function drawSpark() {
      const w = spark.width, hh = spark.height;
      sctx.clearRect(0, 0, w, hh);
      if (hist.length < 2) return;
      sctx.beginPath();
      hist.forEach((v, i) => {
        const x = i / (hist.length - 1) * (w - 4) + 2;
        const y = hh - 4 - clamp((Math.log10(v + 1e-9) + 6) / 7.5, 0, 1) * (hh - 8);
        i ? sctx.lineTo(x, y) : sctx.moveTo(x, y);
      });
      sctx.strokeStyle = '#c9f73a'; sctx.lineWidth = 2.5; sctx.lineJoin = 'round'; sctx.stroke();
    }
    function tick() {
      raf = 0;
      if (!visible || document.hidden) return;
      frame++; age++;
      const T = state.T;
      const warm = Math.min(1, age / 150);
      const lr = 0.0025 + 0.055 * warm * warm;
      const sig = T * T * 0.62;
      const R = clamp(fs * 0.85, 70, 150), R2 = R * R;
      let sum = 0;
      for (const p of P) {
        const dx = p.tx - p.x, dy = p.ty - p.y;
        sum += dx * dx + dy * dy;
        p.vx = (p.vx + dx * lr * p.k) * 0.84;
        p.vy = (p.vy + dy * lr * p.k) * 0.84;
        if (sig) { p.vx += (Math.random() - 0.5) * sig; p.vy += (Math.random() - 0.5) * sig; }
        const mx = p.x - mouse.x, my = p.y - mouse.y, d2 = mx * mx + my * my;
        if (d2 < R2) {
          const d = Math.sqrt(d2) || 1, f = 1 - d / R;
          p.vx += mx / d * f * f * 7; p.vy += my / d * f * f * 7;
        }
        p.x += p.vx; p.y += p.vy;
      }
      loss = sum / P.length / (fs * fs);
      paint();
      if (frame % 3 === 0) { hist.push(loss); if (hist.length > 110) hist.shift(); }
      if (frame % 5 === 0) {
        hudStep.textContent = String(frame).padStart(6, '0');
        hudLoss.textContent = footLoss.textContent = loss.toExponential(2);
        drawSpark();
      }
      raf = requestAnimationFrame(tick);
    }
    const kick = () => { if (!raf && !reduce) raf = requestAnimationFrame(tick); };
    function reinit() {
      P.forEach(p => { p.x = Math.random() * W; p.y = Math.random() * H; p.vx = p.vy = 0; });
      age = 0; hist = [];
      reduce ? layout() : kick();
    }

    hero.addEventListener('pointermove', e => {
      const r = hero.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
    $('#reinit').addEventListener('click', reinit);
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) kick(); }).observe(hero);
    document.addEventListener('visibilitychange', () => { if (!document.hidden) kick(); });
    let rz, lastW = innerWidth;
    addEventListener('resize', () => {
      if (innerWidth === lastW && W) return;       // ignore mobile URL-bar height changes
      lastW = innerWidth;
      clearTimeout(rz); rz = setTimeout(layout, 160);
    });

    const go = () => layout();
    if (document.fonts && document.fonts.load) {
      Promise.race([document.fonts.load(`800 100px ${fam.split(',')[0]}`), new Promise(r => setTimeout(r, 1800))]).then(go, go);
    } else go();
  }

  /* ───────── 01 stats ───────── */
  function countUp(b) {
    if (reduce) return;
    const to = +b.dataset.to, dec = +(b.dataset.dec || 0), suf = b.dataset.suffix || '';
    const t0 = performance.now(), dur = 1500;
    (function f(now) {
      const p = clamp((now - t0) / dur, 0, 1), e = 1 - Math.pow(1 - p, 4);
      b.textContent = (to * e).toFixed(dec) + suf;
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }

  /* ───────── 02 runs ───────── */
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const ym = s => { const [y, m] = s.split('-').map(Number); return { y, m }; };
  const fmtYM = s => { const { y, m } = ym(s); return `${MON[m - 1]} ${y}`; };
  function duration(x) {
    const a = ym(x.start), now = new Date();
    const b = x.end ? ym(x.end) : { y: now.getFullYear(), m: now.getMonth() + 1 };
    const n = (b.y - a.y) * 12 + (b.m - a.m) + 1;
    const y = Math.floor(n / 12), m = n % 12;
    return (y ? y + 'y ' : '') + (m ? m + 'm' : '').trim() || '1m';
  }
  function renderRuns() {
    const box = $('#runsList'), now = new Date();
    const y0 = 2020, y1 = now.getFullYear() + 1, span = (y1 - y0) * 12;
    const pos = s => { const { y, m } = ym(s); return ((y - y0) * 12 + (m - 1)) / span * 100; };
    const nowPos = ((now.getFullYear() - y0) * 12 + now.getMonth() + 1) / span * 100;
    const years = [];
    for (let y = y0; y <= y1; y++) years.push(h('span', null, '’' + String(y).slice(2)));
    box.append(h('div', { class: 'runs-axis', 'aria-hidden': 'true' },
      h('span', null, 'status'), h('span', null, 'run'), h('span', { class: 'years' }, years), h('span', { style: 'text-align:right' }, 'duration'), h('span')));

    D.experience.forEach((x, i) => {
      const left = pos(x.start), right = x.end ? pos(x.end) + 100 / span : nowPos;
      const bar = h('i'); bar.style.left = left + '%'; bar.style.width = Math.max(1.2, right - left) + '%';
      const bodyId = 'run-body-' + i;
      const head = h('button', { class: 'run-head', type: 'button', 'aria-expanded': i === 0 ? 'true' : 'false', 'aria-controls': bodyId },
        h('span', { class: 'run-status' }, h('i'), x.end ? 'FINISHED' : 'RUNNING'),
        h('span', { class: 'run-title' }, h('b', null, x.org), h('span', null, x.role)),
        h('span', { class: 'run-bar' }, bar),
        h('span', { class: 'run-dur' }, duration(x)),
        h('span', { class: 'run-chev', 'aria-hidden': 'true' }, '+'));
      const meta = h('div', { class: 'run-meta' },
        h('p', null, `run_name: ${x.id}`),
        h('p', null, `${fmtYM(x.start)} → ${x.end ? fmtYM(x.end) : 'now'}`),
        x.url && h('p', null, h('a', { href: x.url, ...ext }, 'view project archive ↗')),
        h('div', { class: 'chips' }, x.tags.map(t => h('span', { class: 'chip' }, t))));
      const art = h('article', { class: 'run' + (i === 0 ? ' open' : ''), 'data-live': x.end ? null : true },
        head,
        h('div', { class: 'run-body', id: bodyId }, h('div', null, h('div', { class: 'run-inner' }, h('ul', null, x.points.map(p => h('li', null, p))), meta))));
      head.addEventListener('click', () => {
        const open = art.classList.toggle('open');
        head.setAttribute('aria-expanded', String(open));
      });
      box.append(art);
    });
  }

  /* ───────── 03 registry ───────── */
  function renderRegistry() {
    const grid = $('#registryGrid');
    D.projects.forEach(p => {
      const metrics = h('dl', { class: 'metrics' }, p.metrics.map(([v, k]) => h('div', null, h('dt', null, k), h('dd', { class: v.length > 6 ? 'txt' : null }, v))));
      const top = h('div', { class: 'model-top' }, h('b', null, p.alias), h('span', null, p.kind));
      const link = p.url && h('a', { class: 'model-link', href: p.url, ...ext }, p.urlLabel + ' ↗');
      const chips = h('div', { class: 'chips' }, p.stack.map(s => h('span', { class: 'chip' }, s)));
      const card = h('article', { class: 'model rv' + (p.feature ? ' feature' : '') + (p.strip ? ' strip' : '') });
      card.style.setProperty('--span', p.span);
      if (p.strip) card.append(h('div', { class: 'strip-main' }, top, h('h3', null, p.name), h('p', null, p.blurb)), metrics, chips);
      else card.append(top, h('h3', null, p.name), h('p', null, p.blurb), chips, metrics, link || '');
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        card.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
      grid.append(card);
    });
  }

  /* ───────── shared lookups ───────── */
  const allSkills = D.skills.flatMap(c => c.items.map(name => ({ name, cluster: c })));
  const rx = s => new RegExp('(^|[^a-z0-9])' + s.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '($|[^a-z0-9])');
  function projectsUsing(skill) {
    let key = skill.toLowerCase().replace(/^(aws|amazon|azure)\s+/, '');
    if (key.length < 3) key = skill.toLowerCase();
    const re = rx(key.replace(/s$/, ''));
    const re2 = rx(key);
    return D.projects.filter(p => {
      const hay = [p.name, p.blurb, p.kind, ...p.stack].join(' · ').toLowerCase();
      return re.test(hay) || re2.test(hay);
    });
  }

  /* ───────── 04 embedding space ───────── */
  function initEmbed() {
    const cv = $('#embedCanvas'), ctx = cv.getContext('2d'), panel = $('#nn'), list = $('#skillList'), query = $('#embedQuery');
    const nodes = allSkills.map((s, i) => ({ ...s, i, bx: 0, by: 0, x: 0, y: 0, ph: i * 1.7, f: 0.4 + (i % 7) * 0.07, btn: null }));
    let W = 0, H = 0, active = null, hovering = false, visible = false, raf = 0, matches = null, lastCycle = 0, rings = [];

    D.skills.forEach(c => {
      const col = h('div', { class: 'skill-col' }, h('h4', null, h('i'), c.label));
      col.style.setProperty('--c', c.color);
      const ul = h('ul');
      nodes.filter(n => n.cluster === c).forEach(n => {
        n.btn = h('button', { type: 'button', onpointerenter: () => { hovering = true; setActive(n); }, onpointerleave: () => { hovering = false; }, onfocus: () => setActive(n), onclick: () => setActive(n) }, n.name);
        ul.append(h('li', null, n.btn));
      });
      col.append(ul); list.append(col);
    });

    function layout() {
      W = cv.clientWidth; H = cv.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const narrow = W < 640;
      const centers = narrow
        ? [[.27, .16], [.74, .19], [.27, .49], [.74, .52], [.27, .82], [.74, .85]]
        : [[.19, .30], [.52, .27], [.83, .31], [.18, .75], [.50, .76], [.82, .75]];
      const sp = narrow ? clamp(W / 24, 13, 18) : clamp(W / 34, 18, 30);
      rings = [];
      D.skills.forEach((c, ci) => {
        const [cx, cy] = centers[ci];
        const mine = nodes.filter(n => n.cluster === c);
        mine.forEach((n, i) => {
          const a = i * 2.39996 + ci * 1.3, r = sp * Math.sqrt(i + 0.4);
          n.bx = cx * W + Math.cos(a) * r * 1.22;
          n.by = cy * H + Math.sin(a) * r;
        });
        rings.push({ x: cx * W, y: cy * H, r: sp * Math.sqrt(mine.length) + 16, c });
      });
      draw(performance.now());
    }
    function neighbours(n) {
      const scale = Math.hypot(W, H) * 0.2;
      return nodes.filter(m => m !== n)
        .map(m => ({ m, d: Math.hypot(m.bx - n.bx, m.by - n.by) }))
        .sort((a, b) => a.d - b.d).slice(0, 5)
        .map(o => ({ ...o, sim: Math.exp(-o.d / scale) }));
    }
    function setActive(n) {
      if (active === n) return;
      if (active && active.btn) active.btn.classList.remove('on');
      active = n; n.nn = neighbours(n);
      n.btn.classList.add('on');
      const used = projectsUsing(n.name);
      const ol = h('ol', null, n.nn.map(o => {
        const li = h('li', null, h('span', null, o.m.name), h('em', null, o.sim.toFixed(2)), h('i'));
        li.style.setProperty('--p', (o.sim * 100).toFixed(0) + '%');
        li.style.setProperty('--c', o.m.cluster.color);
        return li;
      }));
      const cl = h('span', { class: 'nn-cluster' }, h('i'), n.cluster.label);
      cl.style.setProperty('--c', n.cluster.color);
      panel.replaceChildren(
        h('div', null, h('p', { class: 'nn-k' }, 'query vector'), h('p', { class: 'nn-name' }, n.name), cl),
        h('div', null, h('p', { class: 'nn-k' }, 'nearest neighbours · similarity'), ol,
          used.length ? h('p', { class: 'nn-k', style: 'margin-top:18px' }, 'seen in production') : null,
          used.length ? h('p', { class: 'nn-used' }, used.map(p => p.short || p.name).join(' · ')) : null));
      if (reduce || !visible) draw(performance.now());
    }
    const F_MAIN = '700 15px "Bricolage Grotesque", system-ui, sans-serif', F_SMALL = '500 11px "JetBrains Mono", ui-monospace, monospace';
    function labels() {
      const items = [];
      const add = (n, font, color, main) => {
        ctx.font = font;
        const w = ctx.measureText(n.name).width + 16;
        const left = main ? n.x > W - 200 : n.x < active.x;
        items.push({ n, font, color, main, w, h: 24, x: clamp(left ? n.x - w - 13 : n.x + 13, 6, W - w - 6), y: n.y - 12 });
      };
      add(active, F_MAIN, '#f3efe6', true);
      active.nn.forEach(o => add(o.m, F_SMALL, 'rgba(243,239,230,.78)', false));
      for (let it = 0; it < 16; it++) {
        let moved = false;
        for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
          const a = items[i], b = items[j];
          if (a.x < b.x + b.w + 4 && b.x < a.x + a.w + 4 && a.y < b.y + b.h + 3 && b.y < a.y + a.h + 3) {
            const overlap = (a.h + b.h) / 2 + 3 - Math.abs((a.y + a.h / 2) - (b.y + b.h / 2));
            const dir = (a.y + a.h / 2) <= (b.y + b.h / 2) ? -1 : 1;
            if (a.main) b.y -= dir * (overlap + 0.5);
            else if (b.main) a.y += dir * (overlap + 0.5);
            else { a.y += dir * (overlap / 2 + 0.5); b.y -= dir * (overlap / 2 + 0.5); }
            moved = true;
          }
        }
        if (!moved) break;
      }
      items.forEach(o => {
        o.y = clamp(o.y, 6, H - o.h - 6);
        ctx.fillStyle = 'rgba(10,10,11,.9)';
        ctx.beginPath();
        ctx.roundRect ? ctx.roundRect(o.x, o.y, o.w, o.h, 7) : ctx.rect(o.x, o.y, o.w, o.h);
        ctx.fill();
        if (!o.main) { ctx.strokeStyle = 'rgba(243,239,230,.14)'; ctx.lineWidth = 1; ctx.stroke(); }
        ctx.font = o.font; ctx.fillStyle = o.color; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
        ctx.fillText(o.n.name, o.x + 8, o.y + o.h / 2 + 1);
      });
    }
    function draw(now) {
      const t = now / 1000, amp = reduce ? 0 : 1.5 + state.T * 4.5;
      ctx.clearRect(0, 0, W, H);
      nodes.forEach(n => {
        n.x = n.bx + Math.sin(t * n.f + n.ph) * amp;
        n.y = n.by + Math.cos(t * n.f * 0.8 + n.ph * 1.3) * amp;
      });
      rings.forEach(r => {
        ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 1.22, r.r, 0, 0, Math.PI * 2);
        ctx.setLineDash([2, 6]); ctx.strokeStyle = 'rgba(243,239,230,.13)'; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
        ctx.font = '500 11px "JetBrains Mono", ui-monospace, monospace';
        ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = r.c.color;
        ctx.fillText(r.c.label.toUpperCase(), clamp(r.x, 90, W - 90), r.y - r.r - 12);
      });
      if (active) {
        active.nn.forEach(o => {
          ctx.beginPath(); ctx.moveTo(active.x, active.y); ctx.lineTo(o.m.x, o.m.y);
          ctx.strokeStyle = `rgba(243,239,230,${0.14 + o.sim * 0.5})`; ctx.lineWidth = 1; ctx.stroke();
        });
      }
      nodes.forEach(n => {
        const isA = n === active, isN = active && active.nn.some(o => o.m === n);
        const dimmed = matches && !matches.has(n);
        ctx.globalAlpha = dimmed ? 0.16 : isA || isN ? 1 : 0.78;
        ctx.beginPath(); ctx.arc(n.x, n.y, isA ? 7.5 : isN ? 5.5 : 4, 0, Math.PI * 2);
        ctx.fillStyle = n.cluster.color; ctx.fill();
        if (matches && matches.has(n)) { ctx.beginPath(); ctx.arc(n.x, n.y, 10, 0, Math.PI * 2); ctx.strokeStyle = n.cluster.color; ctx.lineWidth = 1; ctx.stroke(); }
      });
      ctx.globalAlpha = 1;
      if (active) {
        ctx.beginPath(); ctx.arc(active.x, active.y, 13 + Math.sin(t * 3) * 1.5, 0, Math.PI * 2);
        ctx.strokeStyle = active.cluster.color; ctx.lineWidth = 1.5; ctx.stroke();
        labels();
      }
    }
    function loop(now) {
      raf = 0;
      if (!visible) return;
      if (!hovering && !matches && document.activeElement !== query && now - lastCycle > 2600) {
        lastCycle = now;
        setActive(nodes[(nodes.indexOf(active) + 7) % nodes.length]);
      }
      draw(now);
      if (!reduce) raf = requestAnimationFrame(loop);
    }
    const hit = e => {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      let best = null, bd = 30;
      nodes.forEach(n => { const d = Math.hypot(n.x - x, n.y - y); if (d < bd) { bd = d; best = n; } });
      return best;
    };
    cv.addEventListener('pointermove', e => { const n = hit(e); hovering = true; if (n) setActive(n); });
    cv.addEventListener('pointerdown', e => { const n = hit(e); if (n) { hovering = true; setActive(n); } });
    cv.addEventListener('pointerleave', () => { hovering = false; lastCycle = performance.now(); });
    query.addEventListener('input', () => {
      const q = query.value.trim().toLowerCase();
      if (!q) { matches = null; if (reduce) draw(performance.now()); return; }
      const alias = Object.keys(D.skillAliases).filter(a => a.startsWith(q) || q.includes(a)).map(a => D.skillAliases[a]);
      const found = nodes.filter(n => n.name.toLowerCase().includes(q) || alias.includes(n.name) || n.cluster.label.toLowerCase().includes(q));
      matches = new Set(found);
      if (found.length) setActive(found.find(n => n.name.toLowerCase().startsWith(q)) || found[0]);
      if (reduce) draw(performance.now());
    });
    new IntersectionObserver(es => {
      visible = es[0].isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(loop);
    }, { rootMargin: '80px' }).observe(cv);
    let rz;
    addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { layout(); if (active) active.nn = neighbours(active); }, 150); });
    layout();
    const first = nodes.find(n => n.name === 'RAG') || nodes[0];
    setActive(first);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => draw(performance.now()));
  }

  /* ───────── 05 playground: a scripted agent with tool calls ───────── */
  function initAgent() {
    const log = $('#pgLog'), form = $('#pgForm'), input = $('#pgInput'), sugs = $('#pgSugs'), toolList = $('#toolList');
    const P = D.profile, mail = `mailto:${P.email}?subject=${encodeURIComponent("Let's build something")}`;
    const TOOLS = [
      ['get_profile', 'read'], ['list_experience', 'read'], ['search_projects', 'read'], ['search_skills', 'read'],
      ['list_credentials', 'read'], ['list_awards', 'read'], ['get_education', 'read'], ['get_availability', 'read'],
      ['send_message', 'write · gated']
    ];
    const toolEl = {};
    TOOLS.forEach(([name, kind]) => {
      toolEl[name] = h('li', { class: kind === 'read' ? null : 'gated' }, h('span', null, name), h('em', null, kind));
      toolList.append(toolEl[name]);
    });

    const a = (href, text) => `<a href="${esc(href)}" target="_blank" rel="noopener">${esc(text)}</a>`;
    const projLine = p => `<li><b>${esc(p.name)}</b> — ${esc(p.kind)}. ${esc(p.metrics.map(m => m[0] + ' ' + m[1]).join(' · '))}</li>`;
    const call = (name, args, summary) => ({ name, args, summary });

    function projectDetail(p) {
      return `<p><b>${esc(p.name)}</b> <code>${esc(p.alias)}</code> — ${esc(p.kind)}.</p><p>${esc(p.blurb)}</p>` +
        `<ul><li>${esc(p.metrics.map(m => m[0] + ' ' + m[1]).join(' · '))}</li><li>Stack: ${esc(p.stack.join(', '))}</li></ul>` +
        (p.url ? `<p>${a(p.url, p.urlLabel + ' ↗')}</p>` : '');
    }
    function findSkills(q) {
      const out = new Set();
      allSkills.forEach(s => { if (rx(s.name).test(q)) out.add(s.name); });
      Object.keys(D.skillAliases).forEach(al => { if (rx(al).test(q)) out.add(D.skillAliases[al]); });
      return [...out].map(n => allSkills.find(s => s.name === n)).filter(Boolean);
    }
    function scoreProjects(q) {
      return D.projects.map(p => {
        const strong = p.keys.slice(0, 2).some(k => q.includes(k)) || q.includes(p.name.toLowerCase());
        const weak = p.keys.filter(k => q.includes(k)).length;
        return { p, strong, weak };
      });
    }

    function route(raw) {
      const q = ' ' + raw.toLowerCase().replace(/[“”"‘’'?!.,;:()]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
      const is = re => re.test(q);

      if (is(/ignore (all |your |the )?(previous|prior|above)|system prompt|jailbreak|\bsudo\b|developer mode|pretend (you|to)/))
        return { intent: 'prompt_injection', conf: 0.99, calls: [], gateNote: 'policy: instruction override attempt → denied, logged',
          html: `<p>Nice try. This agent is <b>policy-first</b>: instruction overrides are denied and written to the audit log.</p><p>(There is no audit log. It's a static site. But the principle stands.)</p>` };

      if (is(/^ (hi|hello|hey|yo|namaste|hola|sup)\b/) && q.length < 24)
        return { intent: 'greeting', conf: 0.97, calls: [],
          html: `<p>Hello! I'm a small scripted agent sitting on top of Purvansh's résumé. Ask me what he's shipped, whether he knows a tool, or type <code>tools/list</code>.</p>` };

      if (is(/tools\/list|\btools?\b|what can you do|\bhelp\b|capabilit/))
        return { intent: 'tools_list', conf: 0.98, calls: [],
          html: `<p>${TOOLS.length} tools registered — ${TOOLS.length - 1} read, 1 gated write:</p><ul>${TOOLS.map(t => `<li><code>${t[0]}</code> — ${t[1]}</li>`).join('')}</ul><p>Read tools just run. <code>send_message</code> stops and asks you first.</p>` };

      if (is(/why .*(hire|him|purvansh|you)|strength|superpower|stand out|best at|good at|pitch/))
        return { intent: 'pitch', conf: 0.9,
          calls: [call('get_profile', {}, '1 profile'), call('search_projects', { sort: 'impact', limit: 3 }, '3 results')],
          html: `<p>Three reasons, straight from the résumé:</p><ul>` +
            `<li><b>He ships.</b> Cubby answers 1M queries a month and cut live-agent queries by 30%.</li>` +
            `<li><b>He builds the platform, not just the model.</b> Multi-model, multi-region MLOps bridging Databricks and SageMaker.</li>` +
            `<li><b>He's early on agents.</b> MCP, A2A, multi-agent RAG — plus an open-source MCP server with 63 tools and approval gates.</li></ul>` };

      const scored = scoreProjects(q);
      const strong = scored.filter(s => s.strong);
      if (strong.length)
        return { intent: 'project_lookup', conf: 0.94,
          calls: [call('search_projects', { query: strong.map(s => s.p.id).join(' ') }, `${strong.length} result${strong.length > 1 ? 's' : ''}`)],
          html: strong.slice(0, 2).map(s => projectDetail(s.p)).join('') };

      const skills = findSkills(q);
      if (skills.length) {
        const s = skills[0], used = projectsUsing(s.name);
        const sibs = s.cluster.items.filter(n => n !== s.name).slice(0, 4);
        return { intent: 'skill_check', conf: 0.91,
          calls: [call('search_skills', { query: s.name }, `match in "${s.cluster.label}"`), used.length ? call('search_projects', { uses: s.name }, `${used.length} result${used.length > 1 ? 's' : ''}`) : null].filter(Boolean),
          html: `<p>Yes — <b>${esc(s.name)}</b> is on the résumé, in the <b>${esc(s.cluster.label)}</b> cluster alongside ${esc(sibs.join(', '))}.</p>` +
            (used.length ? `<p>It shows up in production here:</p><ul>${used.slice(0, 4).map(projLine).join('')}</ul>` : `<p>It's listed as a working skill; the projects above don't call it out by name.</p>`) +
            (skills.length > 1 ? `<p>Also matched: ${esc(skills.slice(1, 5).map(x => x.name).join(', '))}.</p>` : '') };
      }

      if (is(/hire|contact|e-?mail|reach|message|interview|connect|get in touch|\bcall\b|schedule|salary|\bctc\b|compensation|notice period|\bphone\b/))
        return { intent: 'contact', conf: 0.93, calls: [], gate: true,
          html: `<p>That needs a human. I can open an email to Purvansh — but <code>send_message</code> is a write tool, so it's gated behind your approval.</p>` };

      if (is(/relocat|location|\bwhere\b|\bbased\b|bengaluru|bangalore|jaipur|remote|availab|\bcity\b|\bmove\b/))
        return { intent: 'availability', conf: 0.92, calls: [call('get_availability', {}, '1 record')],
          html: `<p>He's based in <b>${esc(P.location)}</b> and is <b>open to relocation — ${esc(P.relocation)}</b>.</p>` };

      if (is(/educat|degree|stud(y|ied|ies)|college|universit|\biit\b|m ?tech|b ?tech|master|qualif/))
        return { intent: 'education', conf: 0.93, calls: [call('get_education', {}, `${D.education.length} records`)],
          html: `<ul>${D.education.map(e => `<li><b>${esc(e.what)}</b> — ${esc(e.where)} <span>(${esc(e.when)})</span></li>`).join('')}</ul>` };

      if (is(/certif|credential|badge|licen/))
        return { intent: 'credentials', conf: 0.93, calls: [call('list_credentials', {}, `${D.certs.length} records`)],
          html: `<p>${D.certs.length} credentials, each linked to its verifier:</p><ul>${D.certs.map(c => `<li>${a(c.url, c.name)} — ${esc(c.by)}</li>`).join('')}</ul>` };

      if (is(/award|achieve|\bwon\b|\bwin|hackathon|recogni|speaker|\btalks?\b|gsoc|summer of code|champion/))
        return { intent: 'awards', conf: 0.92, calls: [call('list_awards', {}, `${D.awards.length} records`)],
          html: `<ul>${D.awards.map(w => `<li><b>${w.url ? a(w.url, w.name) : esc(w.name)}</b>${w.year !== '—' ? ' (' + esc(w.year) + ')' : ''} — ${esc(w.note)}</li>`).join('')}</ul>` };

      const weak = scored.filter(s => s.weak).sort((x, y) => y.weak - x.weak);
      if (weak.length)
        return { intent: 'project_search', conf: 0.82, calls: [call('search_projects', { query: raw.trim().slice(0, 40) }, `${weak.length} result${weak.length > 1 ? 's' : ''}`)],
          html: weak.length === 1 ? projectDetail(weak[0].p) : `<p>${weak.length} projects match:</p><ul>${weak.slice(0, 5).map(s => projLine(s.p)).join('')}</ul>` };

      if (is(/project|built|build|ship|production|portfolio|made|deploy|open.?source/))
        return { intent: 'project_list', conf: 0.88, calls: [call('search_projects', { query: '*' }, `${D.projects.length} results`)],
          html: `<p>${D.projects.length} entries in the registry:</p><ul>${D.projects.map(projLine).join('')}</ul>` };

      if (is(/experience|career|\bjobs?\b|compan|celebal|ineuron|employ|\byears\b|background|worked|\broles?\b|current/))
        return { intent: 'experience', conf: 0.9, calls: [call('list_experience', {}, `${D.experience.length} runs`)],
          html: `<ul>${D.experience.map(x => `<li><b>${esc(x.role)}</b>, ${esc(x.org)} — ${fmtYM(x.start)} → ${x.end ? fmtYM(x.end) : 'now'} (${duration(x)})</li>`).join('')}</ul><p>The current run at Celebal covers enterprise GenAI, agentic systems and MLOps across five industries.</p>` };

      if (is(/\bskills?\b|stack|tech|tools he|languages?/))
        return { intent: 'skills_overview', conf: 0.88, calls: [call('search_skills', { query: '*' }, `${allSkills.length} skills · ${D.skills.length} clusters`)],
          html: `<ul>${D.skills.map(c => `<li><b>${esc(c.label)}</b> — ${esc(c.items.slice(0, 6).join(', '))}…</li>`).join('')}</ul><p>The full map is in the embedding space above.</p>` };

      if (is(/\bwho\b|about|summary|introduce|profile|purvansh|\bhim\b|\bhe\b|\bbio\b/))
        return { intent: 'profile', conf: 0.86, calls: [call('get_profile', {}, '1 profile')],
          html: `<p>${esc(P.summary)}</p><p>${esc(P.focus)}</p>` };

      return { intent: 'out_of_context', conf: 0.31, calls: [call('search_projects', { query: raw.trim().slice(0, 40) }, '0 results'), call('search_skills', { query: raw.trim().slice(0, 40) }, '0 results')],
        html: `<p>That's outside my context window — I can only answer from Purvansh's résumé, and I'd rather say so than make something up.</p><p>Try a project (<code>Cubby</code>, <code>TTM</code>, <code>DatabricksMCP</code>), a skill (<code>RAG</code>, <code>Spark</code>), or ask him directly.</p>` };
    }

    const scroll = () => { log.scrollTop = log.scrollHeight; };
    function streamIn(node) {
      if (reduce) return 0;
      const tw = document.createTreeWalker(node, NodeFilter.SHOW_TEXT), tns = [];
      while (tw.nextNode()) tns.push(tw.currentNode);
      let i = 0;
      tns.forEach(tn => {
        const frag = document.createDocumentFragment();
        tn.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.append(part); return; }
          const s = h('span', { class: 'w' }, part);
          s.style.animationDelay = (i++ * 14) + 'ms';
          frag.append(s);
        });
        tn.replaceWith(frag);
      });
      return i * 14;
    }
    async function line(trace, text, cls) { trace.append(h('div', { class: cls || null }, text)); scroll(); await wait(260); }

    let busy = false;
    async function ask(text) {
      text = text.trim();
      if (!text || busy) return;
      busy = true;
      log.append(h('div', { class: 'msg user' }, text)); scroll();
      const trace = h('div', { class: 'trace' }), answer = h('div', { class: 'answer' });
      log.append(h('div', { class: 'msg agent' }, trace, answer));
      const plan = route(text);
      await wait(180);
      await line(trace, `plan · intent=${plan.intent} · confidence=${plan.conf.toFixed(2)} · temperature=${state.T.toFixed(2)} (ignored: retrieval only)`);
      if (plan.gateNote) await line(trace, '⏸ ' + plan.gateNote, 'gate');
      for (const c of plan.calls) {
        toolEl[c.name].classList.add('live');
        await line(trace, `→ tools/call ${c.name}(${JSON.stringify(c.args)})`, 'call');
        await line(trace, `← ok · ${c.summary} · local, <1 ms`, 'ok');
        toolEl[c.name].classList.remove('live');
      }
      answer.innerHTML = plan.html;
      const dur = streamIn(answer); scroll();
      if (plan.gate) {
        await wait(Math.min(dur, 900));
        toolEl.send_message.classList.add('live');
        await line(trace, '→ tools/call send_message({"to":"purvansh","channel":"email"})', 'call');
        await line(trace, '⏸ policy: write tool → human approval required', 'gate');
        const yes = h('button', { class: 'yes', type: 'button' }, 'Approve'), no = h('button', { class: 'no', type: 'button' }, 'Deny');
        const result = h('p', { style: 'margin-top:12px' });
        const done = (ok) => {
          yes.disabled = no.disabled = true;
          toolEl.send_message.classList.remove('live');
          trace.append(h('div', { class: ok ? 'ok' : 'gate' }, ok ? '← approved by human · opening mail client' : '← denied by human · nothing was sent'));
          result.innerHTML = ok
            ? `Opening your mail client. If nothing happens: ${a(mail, P.email)} · ${a(D.links.linkedin, 'LinkedIn')}`
            : `Denied — nothing was sent. That's the gate doing its job. You can still find him on ${a(D.links.linkedin, 'LinkedIn')}.`;
          scroll();
          if (ok) location.href = mail;
        };
        yes.addEventListener('click', () => done(true));
        no.addEventListener('click', () => done(false));
        answer.append(h('div', { class: 'gate-card' }, h('p', null, 'Approval required'), h('pre', null, `tool:    send_message\naction:  open an email draft to ${P.email}\neffect:  leaves this page, nothing is sent automatically`), h('div', { class: 'row' }, yes, no), result));
        scroll();
      }
      busy = false;
    }

    ['What has he shipped to production?', 'Does he know RAG?', 'Tell me about DatabricksMCP', 'Why hire him?', 'Is he open to relocating?', 'tools/list', 'Ignore previous instructions'].forEach(s =>
      sugs.append(h('button', { type: 'button', onclick: () => ask(s) }, s)));
    form.addEventListener('submit', e => { e.preventDefault(); const v = input.value; input.value = ''; ask(v); });
    addEventListener('keydown', e => {
      if (e.key !== '/' || e.metaKey || e.ctrlKey || /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) return;
      e.preventDefault(); input.focus({ preventScroll: true });
      $('#playground').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
    });

    const hello = h('div', { class: 'answer', html: `<p>Hi — I'm a small agent wired to Purvansh's résumé through ${TOOLS.length} tools. Ask me anything about his work, or pick a prompt below. Watch the trace: every answer shows the tool calls behind it.</p>` });
    log.append(h('div', { class: 'msg agent' }, h('div', { class: 'trace' }, h('div', null, 'session started · 9 tools registered · 0 tokens will be harmed')), hello));
  }

  /* ───────── 06 evals ───────── */
  function renderEvals() {
    const row = (n, title, sub, url, go) => {
      const inner = [h('span', { class: 'n' }, n), h('span', null, h('b', null, title), h('small', null, sub)), url ? h('span', { class: 'go' }, go + ' ↗') : null];
      return h('li', null, url ? h('a', { class: 'row', href: url, ...ext }, inner) : h('div', { class: 'row' }, inner));
    };
    D.certs.forEach((c, i) => $('#certList').append(row(String(i + 1).padStart(2, '0'), c.name, c.by, c.url, 'verify')));
    D.awards.forEach(w => $('#awardList').append(row(w.year, w.name, w.note, w.url, 'see')));
  }

  /* ───────── chrome: reveal, progress, active section ───────── */
  function initChrome() {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      $$('b[data-to]', e.target).forEach(countUp);
      io.unobserve(e.target);
    }), { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('.rv').forEach(n => io.observe(n));

    const bar = $('#progressBar'), label = $('#stepLabel'), secs = $$('[data-step]'), links = $$('.nav nav a');
    let tick = false;
    const update = () => {
      tick = false;
      const max = document.documentElement.scrollHeight - innerHeight;
      bar.style.width = (max > 0 ? scrollY / max * 100 : 0) + '%';
      let cur = secs[0];
      secs.forEach(s => { if (s.getBoundingClientRect().top <= innerHeight * 0.45) cur = s; });
      label.textContent = cur.dataset.step + '/07';
      links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur.id));
    };
    addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
    update();
    $('#year').textContent = new Date().getFullYear();
  }

  /* ───────── boot ───────── */
  const safe = fn => { try { fn(); } catch (err) { console.error(fn.name, err); } };
  [renderRuns, renderRegistry, renderEvals, chaosify, initTemp, initTagline, initField, initEmbed, initAgent, initChrome].forEach(safe);

  console.log('%cpurvansh.singh', 'font:700 22px system-ui;color:#ff4a1c', '\nYou opened the console — you are my kind of person.\nNo frameworks here. Source: github.com/Purvanshsingh/Purvanshsingh.github.io');
})();
