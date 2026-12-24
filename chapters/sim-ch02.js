/* ==========================================================================
   CPCS 371 — Chapter 02 Simulators (DNS Animator + P2P Workbench + MCQs)
   ========================================================================== */
(function () {
  'use strict';

  const isEn = () => document.documentElement.getAttribute('data-lang') === 'en';
  const T = (ar, en) => (isEn() ? en : ar);

  /* ==================== FLOATING TOOLTIPS ==================== */
  const tipEl = document.getElementById('floating-tip');
  if (tipEl) {
    document.addEventListener('mouseover', e => {
      const el = e.target.closest('.term-tip');
      if (!el) return;
      const title = el.getAttribute('data-tip-title') || '';
      const body = isEn() ? (el.getAttribute('data-tip-en') || '') : (el.getAttribute('data-tip-ar') || '');
      tipEl.innerHTML = `<span class="tip-head">${title}</span>${body}`;
      tipEl.hidden = false;
      const r = el.getBoundingClientRect();
      tipEl.style.left = Math.min(window.innerWidth - 320, Math.max(10, r.left)) + 'px';
      tipEl.style.top = (r.bottom + 8 > window.innerHeight - 90 ? Math.max(10, r.top - 78) : r.bottom + 8) + 'px';
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest('.term-tip')) tipEl.hidden = true;
    });
  }

  /* ==================== SIM 1: KINETIC DNS ANIMATOR ==================== */
  const BOX = {
    host:  { cx: 75,  cy: 229, hw: 55, hh: 25 },
    local: { cx: 297, cy: 229, hw: 62, hh: 25 },
    root:  { cx: 297, cy: 47,  hw: 62, hh: 25 },
    tld:   { cx: 601, cy: 47,  hw: 71, hh: 25 },
    auth:  { cx: 601, cy: 229, hw: 71, hh: 25 }
  };

  const ITER_HOPS = [
    { from: 'host',  to: 'local', kind: 'q', tag: 'Q1', ar: '1) طلب رايح: الجهاز يسأل Local DNS عن gaia.cs.umass.edu', en: '1) Query: Host asks Local DNS for gaia.cs.umass.edu' },
    { from: 'local', to: 'root',  kind: 'q', tag: 'Q2', ar: '2) طلب رايح: Local DNS يسأل Root DNS', en: '2) Query: Local DNS asks Root DNS' },
    { from: 'root',  to: 'local', kind: 'r', tag: 'R3', ar: '3) رد راجع: Root يرد — ما أعرفه، اسأل TLD (.edu)', en: '3) Reply: Root refers Local DNS to TLD (.edu)' },
    { from: 'local', to: 'tld',   kind: 'q', tag: 'Q4', ar: '4) طلب رايح: Local DNS يسأل TLD (.edu)', en: '4) Query: Local DNS asks TLD (.edu)' },
    { from: 'tld',   to: 'local', kind: 'r', tag: 'R5', ar: '5) رد راجع: TLD يرد — اسأل Authoritative (umass.edu)', en: '5) Reply: TLD refers Local DNS to Authoritative' },
    { from: 'local', to: 'auth',  kind: 'q', tag: 'Q6', ar: '6) طلب رايح: Local DNS يسأل Authoritative DNS', en: '6) Query: Local DNS asks Authoritative DNS' },
    { from: 'auth',  to: 'local', kind: 'r', tag: 'R7', ar: '7) رد راجع: Authoritative يرجّع عنوان الـ IP الحقيقي!', en: '7) Reply: Authoritative returns the IP address!' },
    { from: 'local', to: 'host',  kind: 'r', tag: 'R8', ar: '8) رد راجع: Local DNS يسلّم الـ IP للجهاز (ويخزنه بالكاش)', en: '8) Reply: Local DNS delivers IP to Host (and caches it)' }
  ];

  const REC_HOPS = [
    { from: 'host',  to: 'local', kind: 'q', tag: 'Q1', ar: '1) طلب رايح: الجهاز يسأل Local DNS', en: '1) Query: Host asks Local DNS' },
    { from: 'local', to: 'root',  kind: 'q', tag: 'Q2', ar: '2) طلب رايح: Local DNS يرسل طلب عودي إلى Root', en: '2) Query: Local DNS sends recursive query to Root' },
    { from: 'root',  to: 'tld',   kind: 'q', tag: 'Q3', ar: '3) طلب رايح: Root نفسه يسأل TLD (.edu)', en: '3) Query: Root directly queries TLD (.edu)' },
    { from: 'tld',   to: 'auth',  kind: 'q', tag: 'Q4', ar: '4) طلب رايح: TLD نفسه يسأل Authoritative', en: '4) Query: TLD directly queries Authoritative' },
    { from: 'auth',  to: 'tld',   kind: 'r', tag: 'R5', ar: '5) رد راجع: Authoritative يرجّع الـ IP للـ TLD', en: '5) Reply: Authoritative returns IP to TLD' },
    { from: 'tld',   to: 'root',  kind: 'r', tag: 'R6', ar: '6) رد راجع: TLD يرجّع الـ IP للـ Root', en: '6) Reply: TLD returns IP to Root' },
    { from: 'root',  to: 'local', kind: 'r', tag: 'R7', ar: '7) رد راجع: Root يرجّع الـ IP للـ Local DNS', en: '7) Reply: Root returns IP to Local DNS' },
    { from: 'local', to: 'host',  kind: 'r', tag: 'R8', ar: '8) رد راجع: Local DNS يرجّع الـ IP للجهاز', en: '8) Reply: Local DNS delivers IP to Host' }
  ];

  const DIY_SEQ = ['local', 'root', 'tld', 'auth'];
  let dns = { mode: 'demo', type: 'iter', step: 0, diyIdx: 0, playing: false, timer: null, raf: null };

  function stopDnsAnim() {
    if (dns.raf) { cancelAnimationFrame(dns.raf); dns.raf = null; }
  }
  function stopDnsAuto() {
    dns.playing = false;
    if (dns.timer) { clearTimeout(dns.timer); dns.timer = null; }
    const pb = document.getElementById('dns-play');
    if (pb) pb.innerHTML = `<span data-ar-only>▶ تشغيل تلقائي</span><span data-en-only>▶ Auto-Play</span>`;
  }

  // Clip straight ray from box center to box perimeter + offset perpendicular curve
  function edgePoint(box, tx, ty, pad) {
    const dx = tx - box.cx, dy = ty - box.cy;
    const sx = dx !== 0 ? (box.hw + pad) / Math.abs(dx) : Infinity;
    const sy = dy !== 0 ? (box.hh + pad) / Math.abs(dy) : Infinity;
    const t = Math.min(sx, sy, 1);
    return { x: box.cx + dx * t, y: box.cy + dy * t };
  }

  function curvedHopGeometry(fromId, toId) {
    const a = BOX[fromId], b = BOX[toId];
    const dx = b.cx - a.cx, dy = b.cy - a.cy;
    const len = Math.hypot(dx, dy) || 1;
    // Perpendicular unit vector pointing to the LEFT of travel direction (a -> b)
    // Because reverse hops (b -> a) flip (dx, dy), they automatically bow to the OPPOSITE side!
    const nx = -dy / len, ny = dx / len;
    const bend = Math.min(40, Math.max(24, len * 0.14));
    const mx = (a.cx + b.cx) / 2 + nx * bend;
    const my = (a.cy + b.cy) / 2 + ny * bend;
    const p1 = edgePoint(a, mx, my, 4);
    const p2 = edgePoint(b, mx, my, 7);
    const d = `M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    // Midpoint on quadratic Bezier at t=0.5: 0.25*p1 + 0.5*ctrl + 0.25*p2
    const lx = 0.25 * p1.x + 0.5 * mx + 0.25 * p2.x;
    const ly = 0.25 * p1.y + 0.5 * my + 0.25 * p2.y;
    return { d, lx, ly };
  }

  function animatePacketOnPath(pathEl, tag, color, targetNodeId, onDone) {
    stopDnsAnim();
    const pkt = document.getElementById('dns-pkt');
    const lbl = document.getElementById('dns-pkt-lbl');
    if (!pkt || !pathEl) { if (onDone) onDone(); return; }
    const totalLen = pathEl.getTotalLength();
    pathEl.style.strokeDasharray = `${totalLen} ${totalLen}`;
    pathEl.style.strokeDashoffset = `${totalLen}`;
    pkt.setAttribute('visibility', 'visible');
    pkt.querySelector('rect').setAttribute('fill', color);
    if (lbl) lbl.textContent = tag;

    const dur = 640;
    const t0 = performance.now();
    const ease = t => 1 - Math.pow(1 - t, 3);

    function frame(now) {
      const raw = Math.min(1, (now - t0) / dur);
      const p = ease(raw);
      pathEl.style.strokeDashoffset = String(totalLen * (1 - p));
      const pt = pathEl.getPointAtLength(totalLen * p);
      pkt.setAttribute('transform', `translate(${pt.x.toFixed(1)}, ${pt.y.toFixed(1)})`);
      if (raw < 1) {
        dns.raf = requestAnimationFrame(frame);
      } else {
        dns.raf = null;
        // Restore dashed style for reply paths after draw completes
        if (pathEl.dataset.kind === 'r') {
          pathEl.style.strokeDasharray = '7 5';
          pathEl.style.strokeDashoffset = '0';
        } else {
          pathEl.style.strokeDasharray = 'none';
        }
        const tn = document.querySelector(`.dns-node[data-node="${targetNodeId}"]`);
        if (tn) {
          tn.classList.remove('svg-node-pulse');
          void tn.offsetWidth;
          tn.classList.add('svg-node-pulse');
        }
        if (onDone) onDone();
      }
    }
    dns.raf = requestAnimationFrame(frame);
  }

  function drawDnsEdges(hops, count, animateLast) {
    const g = document.getElementById('dns-edges');
    const pkt = document.getElementById('dns-pkt');
    if (count === 0) {
      stopDnsAnim();
      g.innerHTML = '';
      if (pkt) pkt.setAttribute('visibility', 'hidden');
      return;
    }
    let html = '';
    for (let i = 0; i < count; i++) {
      const h = hops[i];
      const geom = curvedHopGeometry(h.from, h.to);
      const isLast = i === count - 1;
      const isQ = h.kind === 'q';
      const stroke = isLast ? '#fbbf24' : (isQ ? '#38bdf8' : '#34d399');
      const marker = isLast ? 'url(#dns-arr-act)' : (isQ ? 'url(#dns-arr-q)' : 'url(#dns-arr-r)');
      const dash = (!isQ && !(isLast && animateLast)) ? ' stroke-dasharray="7 5"' : '';
      html += `<path id="dns-p-${i}" data-kind="${h.kind}" d="${geom.d}" fill="none" stroke="${stroke}" stroke-width="${isLast ? 3 : 2}" opacity="${isLast ? 1 : 0.72}" stroke-linecap="round"${dash} marker-end="${marker}"/>`;
      html += `<g opacity="${isLast ? 1 : 0.85}">
        <rect x="${(geom.lx - 13).toFixed(1)}" y="${(geom.ly - 10).toFixed(1)}" width="26" height="20" rx="10" fill="${isLast ? '#fbbf24' : '#0c131d'}" stroke="${stroke}" stroke-width="1.3"/>
        <text x="${geom.lx.toFixed(1)}" y="${(geom.ly + 3.5).toFixed(1)}" text-anchor="middle" fill="${isLast ? '#0c131d' : stroke}" font-size="9.5" font-weight="700">${h.tag}</text>
      </g>`;
    }
    g.innerHTML = html;

    if (animateLast) {
      const last = hops[count - 1];
      const pathEl = document.getElementById(`dns-p-${count - 1}`);
      animatePacketOnPath(pathEl, last.tag, '#fbbf24', last.to);
    } else if (pkt) {
      pkt.setAttribute('visibility', 'hidden');
    }
  }

  function renderDns(animateLast = true) {
    const hops = dns.type === 'iter' ? ITER_HOPS : REC_HOPS;
    const status = document.getElementById('dns-status');
    const sub = document.getElementById('dns-sub');
    document.getElementById('dns-demo-ctrls').hidden = dns.mode !== 'demo';
    document.getElementById('dns-type-group').hidden = dns.mode !== 'demo';
    document.querySelectorAll('.dns-node').forEach(n => n.classList.remove('active', 'ok', 'bad'));
    status.className = 'stage-status';

    if (dns.mode === 'diy') {
      stopDnsAuto();
      sub.textContent = T('جرّب بيدك: اضغط السيرفر الجاي بالترتيب في استعلام Iterated!', 'DIY Mode: Click the exact next server in an Iterated query!');
      // Draw completed query arcs for DIY steps so student sees their progress kinetically
      const diyHops = [
        { from: 'host',  to: 'local', kind: 'q', tag: 'Q1' },
        { from: 'local', to: 'root',  kind: 'q', tag: 'Q2' },
        { from: 'local', to: 'tld',   kind: 'q', tag: 'Q4' },
        { from: 'local', to: 'auth',  kind: 'q', tag: 'Q6' }
      ];
      drawDnsEdges(diyHops, dns.diyIdx, animateLast && dns.diyIdx > 0);
      for (let i = 0; i < dns.diyIdx; i++) {
        const el = document.querySelector(`.dns-node[data-node="${DIY_SEQ[i]}"]`);
        if (el) el.classList.add('ok');
      }
      if (dns.diyIdx >= DIY_SEQ.length) {
        status.classList.add('ok');
        status.textContent = T(
          'بطل! مشيت بالترتيب الصح في Iterated DNS: Local → Root → TLD → Authoritative.',
          'Great job! Exact Iterated DNS order: Local → Root → TLD → Authoritative.'
        );
      } else {
        const hintsAr = [
          'أول شي: الجهاز يسأل مين؟ اضغط على السيرفر الصح بالرسمة.',
          'الحين Local DNS ما لقى الاسم بالكاش؛ مين أول سيرفر يسأله؟',
          'الـ Root رد وقال ما أعرفه؛ مين السيرفر الجاي اللي يسأله Local DNS؟',
          'الـ TLD أعطانا عنوان سيرفر الجامعة؛ مين آخر سيرفر نجيب منه الـ IP؟'
        ];
        const hintsEn = [
          'Step 1: Who does the Host ask first? Click the server above.',
          'Step 2: Local DNS misses cache. Who does it contact first?',
          'Step 3: Root refers us onward. Which server does Local DNS ask next?',
          'Step 4: TLD points to the domain server. Click the final server!'
        ];
        status.textContent = T(hintsAr[dns.diyIdx], hintsEn[dns.diyIdx]);
      }
      return;
    }

    sub.textContent = dns.type === 'iter'
      ? T('الاستعلام المتكرر (Iterated): السهم الأزرق المتصل = طلب رايح · السهم الأخضر المتقطع = رد راجع.', 'Iterated Query: Solid cyan arrow = outgoing query · Dashed emerald arrow = returning reply.')
      : T('الاستعلام العودي (Recursive): كل سيرفر يمرر الطلب للي بعده (حمل ثقيل على Root).', 'Recursive Query: Each server forwards the query (heavy load on Root).');

    drawDnsEdges(hops, dns.step, animateLast && dns.step > 0);
    if (dns.step === 0) {
      status.textContent = T('اضغط "القفزة التالية" أو "تشغيل تلقائي" عشان تشوف الحزمة تتحرك على المسارات المقوسة.', 'Click "Next Hop" or "Auto-Play" to watch packets glide along the curved query/reply arcs.');
    } else {
      const h = hops[dns.step - 1];
      const targetNode = document.querySelector(`.dns-node[data-node="${h.to}"]`);
      if (targetNode) targetNode.classList.add('active');
      if (dns.step === hops.length) status.classList.add('ok');
      status.textContent = T(h.ar, h.en);
    }
  }

  function stepDnsAuto() {
    if (!dns.playing) return;
    const hops = dns.type === 'iter' ? ITER_HOPS : REC_HOPS;
    if (dns.step >= hops.length) { stopDnsAuto(); return; }
    dns.step++;
    renderDns(true);
    if (dns.step < hops.length) {
      dns.timer = setTimeout(stepDnsAuto, 1150);
    } else {
      dns.timer = setTimeout(stopDnsAuto, 800);
    }
  }

  document.getElementById('dns-mode-demo').addEventListener('click', () => {
    stopDnsAuto(); dns.mode = 'demo'; dns.step = 0;
    document.getElementById('dns-mode-demo').classList.add('active');
    document.getElementById('dns-mode-diy').classList.remove('active');
    renderDns(false);
  });
  document.getElementById('dns-mode-diy').addEventListener('click', () => {
    stopDnsAuto(); dns.mode = 'diy'; dns.diyIdx = 0;
    document.getElementById('dns-mode-diy').classList.add('active');
    document.getElementById('dns-mode-demo').classList.remove('active');
    renderDns(false);
  });
  document.getElementById('dns-type-iter').addEventListener('click', () => {
    stopDnsAuto(); dns.type = 'iter'; dns.step = 0;
    document.getElementById('dns-type-iter').classList.add('primary');
    document.getElementById('dns-type-rec').classList.remove('primary');
    renderDns(false);
  });
  document.getElementById('dns-type-rec').addEventListener('click', () => {
    stopDnsAuto(); dns.type = 'rec'; dns.step = 0;
    document.getElementById('dns-type-rec').classList.add('primary');
    document.getElementById('dns-type-iter').classList.remove('primary');
    renderDns(false);
  });
  document.getElementById('dns-step').addEventListener('click', () => {
    stopDnsAuto();
    const hops = dns.type === 'iter' ? ITER_HOPS : REC_HOPS;
    dns.step = (dns.step + 1) % (hops.length + 1);
    renderDns(true);
  });
  document.getElementById('dns-play')?.addEventListener('click', () => {
    if (dns.playing) { stopDnsAuto(); return; }
    const hops = dns.type === 'iter' ? ITER_HOPS : REC_HOPS;
    if (dns.step >= hops.length) dns.step = 0;
    dns.playing = true;
    const pb = document.getElementById('dns-play');
    if (pb) pb.innerHTML = `<span data-ar-only>⏸ إيقاف مؤقت</span><span data-en-only>⏸ Pause</span>`;
    stepDnsAuto();
  });
  document.getElementById('dns-reset').addEventListener('click', () => {
    stopDnsAuto(); dns.step = 0; dns.diyIdx = 0;
    renderDns(false);
  });
  document.querySelectorAll('.dns-node').forEach(node => {
    node.addEventListener('click', () => {
      if (dns.mode !== 'diy' || dns.diyIdx >= DIY_SEQ.length) return;
      const picked = node.getAttribute('data-node');
      if (picked === DIY_SEQ[dns.diyIdx]) {
        dns.diyIdx++;
        renderDns(true);
      } else {
        node.classList.add('bad');
        const status = document.getElementById('dns-status');
        status.className = 'stage-status err';
        status.textContent = T('مو هذا السيرفر! تذكّر الترتيب: Local → Root → TLD → Authoritative.', 'Wrong server! Remember the order: Local → Root → TLD → Authoritative.');
      }
    });
  });

  /* ==================== SIM 2: P2P WORKBENCH ==================== */
  let p2p = { N: 10, F_mb: 100, us: 10, dmin: 2, ui: 2, mode: 'demo', step: 0 };

  function p2pValues() {
    const nf_us = (p2p.N * p2p.F_mb) / p2p.us;
    const f_dmin = p2p.F_mb / p2p.dmin;
    const f_us = p2p.F_mb / p2p.us;
    const nf_sum = (p2p.N * p2p.F_mb) / (p2p.us + p2p.N * p2p.ui);
    const dcs = Math.max(nf_us, f_dmin);
    const dp2p = Math.max(f_us, f_dmin, nf_sum);
    return {
      nf_us: Number(nf_us.toFixed(1)),
      f_dmin: Number(f_dmin.toFixed(1)),
      f_us: Number(f_us.toFixed(1)),
      nf_sum: Number(nf_sum.toFixed(1)),
      dcs: Number(dcs.toFixed(1)),
      dp2p: Number(dp2p.toFixed(1))
    };
  }

  function renderP2p() {
    const paramsEl = document.getElementById('p2p-params');
    const status = document.getElementById('p2p-status');
    const v = p2pValues();
    document.getElementById('p2p-demo-ctrls').hidden = p2p.mode !== 'demo';
    document.getElementById('p2p-diy-ctrls').hidden = p2p.mode !== 'diy';
    status.className = 'stage-status';

    paramsEl.textContent = `N = ${p2p.N} peers · F = ${p2p.F_mb} Mb · u_s = ${p2p.us} Mbps · d_min = ${p2p.dmin} Mbps · u_i = ${p2p.ui} Mbps (each)`;

    if (p2p.mode === 'diy') {
      status.textContent = T(
        'احسب D_cs و D_P2P بالثواني من المعطيات فوق واكتبهم تحت، ثم اضغط تحقق.',
        'Compute D_cs and D_P2P in seconds from the values above, enter them below, and click Check Answer.'
      );
      return;
    }

    if (p2p.step === 0) {
      status.textContent = T('اضغط "الخطوة التالية" عشان نحسب D_cs ثم D_P2P ونقارن بينهم.', 'Click "Next Step" to compute D_cs, then D_P2P, and compare them.');
    } else if (p2p.step === 1) {
      status.textContent = T(
        `الخطوة 1 (Client-Server): D_cs = max(N·F/u_s, F/d_min) = max(${v.nf_us}, ${v.f_dmin}) = ${v.dcs} s.`,
        `Step 1 (Client-Server): D_cs = max(N·F/u_s, F/d_min) = max(${v.nf_us}, ${v.f_dmin}) = ${v.dcs} s.`
      );
    } else {
      status.classList.add('ok');
      status.textContent = T(
        `الخطوة 2 (P2P): D_P2P = max(F/u_s, F/d_min, N·F/(u_s+N·u_i)) = max(${v.f_us}, ${v.f_dmin}, ${v.nf_sum}) = ${v.dp2p} s (أسرع من ${v.dcs} s!).`,
        `Step 2 (P2P): D_P2P = max(F/u_s, F/d_min, N·F/(u_s+N·u_i)) = max(${v.f_us}, ${v.f_dmin}, ${v.nf_sum}) = ${v.dp2p} s (vs ${v.dcs} s!).`
      );
    }
  }

  document.getElementById('p2p-mode-demo').addEventListener('click', () => {
    p2p.mode = 'demo'; p2p.step = 0;
    document.getElementById('p2p-mode-demo').classList.add('active');
    document.getElementById('p2p-mode-diy').classList.remove('active');
    renderP2p();
  });
  document.getElementById('p2p-mode-diy').addEventListener('click', () => {
    p2p.mode = 'diy';
    document.getElementById('p2p-mode-diy').classList.add('active');
    document.getElementById('p2p-mode-demo').classList.remove('active');
    document.getElementById('p2p-in-cs').value = '';
    document.getElementById('p2p-in-p2p').value = '';
    renderP2p();
  });
  document.getElementById('p2p-step').addEventListener('click', () => {
    p2p.step = (p2p.step + 1) % 3;
    renderP2p();
  });
  document.getElementById('p2p-reset').addEventListener('click', () => {
    p2p.step = 0;
    renderP2p();
  });
  document.getElementById('p2p-rand').addEventListener('click', () => {
    const Ns = [5, 10, 20, 40];
    const Fs = [100, 200, 400];
    const uss = [10, 20];
    const dmins = [2, 4, 5];
    const uis = [1, 2, 4];
    p2p.N = Ns[Math.floor(Math.random() * Ns.length)];
    p2p.F_mb = Fs[Math.floor(Math.random() * Fs.length)];
    p2p.us = uss[Math.floor(Math.random() * uss.length)];
    p2p.dmin = dmins[Math.floor(Math.random() * dmins.length)];
    p2p.ui = uis[Math.floor(Math.random() * uis.length)];
    p2p.step = 0;
    document.getElementById('p2p-in-cs').value = '';
    document.getElementById('p2p-in-p2p').value = '';
    renderP2p();
  });
  document.getElementById('p2p-check').addEventListener('click', () => {
    const v = p2pValues();
    const uCs = parseFloat(document.getElementById('p2p-in-cs').value);
    const uP2p = parseFloat(document.getElementById('p2p-in-p2p').value);
    const status = document.getElementById('p2p-status');
    const okCs = !isNaN(uCs) && Math.abs(uCs - v.dcs) <= 0.2;
    const okP2p = !isNaN(uP2p) && Math.abs(uP2p - v.dp2p) <= 0.2;
    status.className = 'stage-status ' + (okCs && okP2p ? 'ok' : 'err');
    if (okCs && okP2p) {
      status.textContent = T(
        `كفو! حلك صح: D_cs = ${v.dcs} s و D_P2P = ${v.dp2p} s.`,
        `Correct! D_cs = ${v.dcs} s and D_P2P = ${v.dp2p} s.`
      );
    } else {
      status.textContent = T(
        `راجع حساباتك: D_cs = max(${v.nf_us}, ${v.f_dmin}) = ${v.dcs} s، و D_P2P = max(${v.f_us}, ${v.f_dmin}, ${v.nf_sum}) = ${v.dp2p} s.`,
        `Check again: D_cs = max(${v.nf_us}, ${v.f_dmin}) = ${v.dcs} s, and D_P2P = max(${v.f_us}, ${v.f_dmin}, ${v.nf_sum}) = ${v.dp2p} s.`
      );
    }
  });

  /* ==================== INSTANT MCQS ==================== */
  document.querySelectorAll('.mcq-card').forEach(card => {
    const ans = card.getAttribute('data-answer');
    const fb = card.querySelector('.mcq-fb');
    card.querySelectorAll('.mcq-opt').forEach(opt => {
      opt.addEventListener('click', () => {
        const picked = opt.getAttribute('data-opt');
        card.querySelectorAll('.mcq-opt').forEach(b => {
          b.disabled = true;
          if (b.getAttribute('data-opt') === ans) b.classList.add('is-ok');
        });
        const ok = picked === ans;
        if (!ok) opt.classList.add('is-bad');
        fb.className = 'mcq-fb show ' + (ok ? 'ok' : 'bad');
        fb.textContent = ok
          ? T(fb.getAttribute('data-ok-ar'), fb.getAttribute('data-ok-en'))
          : T(fb.getAttribute('data-bad-ar'), fb.getAttribute('data-bad-en'));
      });
    });
  });

  window.addEventListener('net:lang', () => {
    renderDns(false);
    renderP2p();
  });
  window.addEventListener('net:theme', () => {
    renderDns(false);
  });

  renderDns();
  renderP2p();
})();
