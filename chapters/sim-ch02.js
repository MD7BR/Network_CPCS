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

  function buildP2pPaper(step) {
    const v = p2pValues();
    const sumUp = p2p.us + p2p.N * p2p.ui;
    const scenarioAr = `<strong>السيناريو:</strong> سيرفر يبي يوزع ملف حجمه <code>F = ${p2p.F_mb} Mb</code> على <code>N = ${p2p.N}</code> أجهزة. سرعة رفع السيرفر <code>u_s = ${p2p.us} Mbps</code>، أبطأ سرعة تحميل عند الأجهزة <code>d_min = ${p2p.dmin} Mbps</code>، وسرعة رفع كل جهاز <code>u_i = ${p2p.ui} Mbps</code>. احسب أقل زمن توزيع بـ Client-Server ثم بـ P2P.`;
    const scenarioEn = `<strong>Scenario:</strong> A server distributes a file of size <code>F = ${p2p.F_mb} Mb</code> to <code>N = ${p2p.N}</code> peers. Server upload rate <code>u_s = ${p2p.us} Mbps</code>, slowest peer download rate <code>d_min = ${p2p.dmin} Mbps</code>, and each peer upload rate <code>u_i = ${p2p.ui} Mbps</code>. Compute minimum distribution time for Client-Server vs P2P.`;
    let blocks = [`<div style="padding:10px 12px; border-radius:6px; background:rgba(234,231,224,0.05); border-inline-start:3px solid var(--accent-bright); margin-block-end:12px; font-size:0.9rem; direction:${isEn() ? 'ltr' : 'rtl'}; text-align:start;">${T(scenarioAr, scenarioEn)}</div>`];

    if (step >= 1) {
      blocks.push(`
        <div style="padding:10px 0; border-block-end:1px dashed var(--paper-line);">
          <div style="font-size:0.82rem; font-weight:700; color:var(--l3-bright); margin-block-end:6px;">1) Client-Server — Formula → Substitution → Result</div>
          <math display="block">
            <msub><mi>D</mi><mtext>cs</mtext></msub>
            <mo>≥</mo>
            <mo>max</mo><mo>(</mo>
              <mfrac><mrow><mi>N</mi><mo>⋅</mo><mi>F</mi></mrow><msub><mi>u</mi><mi>s</mi></msub></mfrac>
              <mo>,</mo>
              <mfrac><mi>F</mi><msub><mi>d</mi><mtext>min</mtext></msub></mfrac>
            <mo>)</mo>
            <mo>=</mo>
            <mo>max</mo><mo>(</mo>
              <mfrac><mrow><mn>${p2p.N}</mn><mo>×</mo><mn>${p2p.F_mb}</mn></mrow><mn>${p2p.us}</mn></mfrac>
              <mo>,</mo>
              <mfrac><mn>${p2p.F_mb}</mn><mn>${p2p.dmin}</mn></mfrac>
            <mo>)</mo>
            <mo>=</mo>
            <mo>max</mo><mo>(</mo><mn>${v.nf_us}</mn><mo>,</mo><mn>${v.f_dmin}</mn><mo>)</mo>
            <mo>=</mo>
            <mn style="color:var(--l3-bright);font-weight:700;">${v.dcs}</mn><mtext>&nbsp;s</mtext>
          </math>
        </div>`);
    }
    if (step >= 2) {
      blocks.push(`
        <div style="padding:10px 0;">
          <div style="font-size:0.82rem; font-weight:700; color:var(--ok-bright); margin-block-end:6px;">2) P2P — Formula → Substitution → Result</div>
          <math display="block">
            <msub><mi>D</mi><mtext>P2P</mtext></msub>
            <mo>≥</mo>
            <mo>max</mo><mo>(</mo>
              <mfrac><mi>F</mi><msub><mi>u</mi><mi>s</mi></msub></mfrac>
              <mo>,</mo>
              <mfrac><mi>F</mi><msub><mi>d</mi><mtext>min</mtext></msub></mfrac>
              <mo>,</mo>
              <mfrac><mrow><mi>N</mi><mo>⋅</mo><mi>F</mi></mrow><mrow><msub><mi>u</mi><mi>s</mi></msub><mo>+</mo><mo>∑</mo><msub><mi>u</mi><mi>i</mi></msub></mrow></mfrac>
            <mo>)</mo>
          </math>
          <math display="block" style="margin-top:8px;">
            <mo>=</mo>
            <mo>max</mo><mo>(</mo>
              <mfrac><mn>${p2p.F_mb}</mn><mn>${p2p.us}</mn></mfrac>
              <mo>,</mo>
              <mfrac><mn>${p2p.F_mb}</mn><mn>${p2p.dmin}</mn></mfrac>
              <mo>,</mo>
              <mfrac><mrow><mn>${p2p.N}</mn><mo>×</mo><mn>${p2p.F_mb}</mn></mrow><mrow><mn>${p2p.us}</mn><mo>+</mo><mn>${p2p.N}</mn><mo>×</mo><mn>${p2p.ui}</mn></mrow></mfrac>
            <mo>)</mo>
            <mo>=</mo>
            <mo>max</mo><mo>(</mo><mn>${v.f_us}</mn><mo>,</mo><mn>${v.f_dmin}</mn><mo>,</mo><mfrac><mn>${p2p.N * p2p.F_mb}</mn><mn>${sumUp}</mn></mfrac><mo>)</mo>
            <mo>=</mo>
            <mn style="color:var(--ok-bright);font-weight:700;">${v.dp2p}</mn><mtext>&nbsp;s</mtext>
          </math>
        </div>`);
    }
    return `<div class="exam-paper">${blocks.join('')}</div>`;
  }

  function renderP2p() {
    const paramsEl = document.getElementById('p2p-params');
    const vp = document.getElementById('p2p-viewport');
    const status = document.getElementById('p2p-status');
    const v = p2pValues();
    document.getElementById('p2p-demo-ctrls').hidden = p2p.mode !== 'demo';
    document.getElementById('p2p-diy-ctrls').hidden = p2p.mode !== 'diy';
    status.className = 'stage-status';

    paramsEl.textContent = `N = ${p2p.N} peers · F = ${p2p.F_mb} Mb · u_s = ${p2p.us} Mbps · d_min = ${p2p.dmin} Mbps · u_i = ${p2p.ui} Mbps`;

    if (p2p.mode === 'diy') {
      if (vp) vp.innerHTML = buildP2pPaper(0);
      status.textContent = T(
        'عوّض المعطيات اللي بالسيناريو فوق في قانوني D_cs و D_P2P واكتب الناتج بالثواني تحت.',
        'Plug the scenario values above into the D_cs and D_P2P formulas, enter your answers in seconds, and click Check.'
      );
      return;
    }

    if (vp) vp.innerHTML = buildP2pPaper(p2p.step);
    if (p2p.step === 0) {
      status.textContent = T('اضغط «الخطوة التالية» لعرض القانون وتعويض الأرقام خطوة بخطوة.', 'Click "Next Step" to reveal the formula, exact substitution, and evaluated result.');
    } else if (p2p.step === 1) {
      status.textContent = T(
        `الخطوة 1 (Client-Server): عوّضنا بالقانون وطلع D_cs = ${v.dcs} ثانية. اضغط التالي لنقارن مع P2P.`,
        `Step 1 (Client-Server): Substituted values give D_cs = ${v.dcs} s. Click Next for P2P.`
      );
    } else {
      status.classList.add('ok');
      status.textContent = T(
        `تم! P2P خلّص في ${v.dp2p} ثانية مقارنة بـ ${v.dcs} ثانية في Client-Server لأن كل جهاز ساعد بالرفع.`,
        `Done! P2P finishes in ${v.dp2p} s vs ${v.dcs} s for Client-Server because peers contribute upload bandwidth.`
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

  /* ==================== SIM 3: MATHML FORMULA WALKTHROUGH — DNS + HTTP DELAYS ==================== */
  let hd = {
    dnsRtts: [4, 49, 12, 32],
    rttHttp: 40,
    M: 10,
    P: 5,
    mode: 'demo',
    step: 0,
    revealed: false
  };

  function hdCalc() {
    const tDns = hd.dnsRtts.reduce((a, b) => a + b, 0);
    const rounds = Math.ceil(hd.M / hd.P);
    const q1 = tDns + 2 * hd.rttHttp;
    const q2 = q1 + 2 * hd.M * hd.rttHttp;
    const q3 = q1 + 2 * rounds * hd.rttHttp;
    const q4 = q1 + rounds * hd.rttHttp;
    return { tDns, rounds, q1, q2, q3, q4 };
  }

  function buildHdPaper(limitStep) {
    const v = hdCalc();
    const k = hd.dnsRtts.length;
    const dnsSumMath = hd.dnsRtts.map(n => `<mn>${n}</mn>`).join('<mo>+</mo>');
    const scenAr = `<strong>السيناريو:</strong> ضغطت على رابط صفحة ويب، والـ IP مو محفوظ بالكاش. تم التواصل مع <strong>${k}</strong> سيرفرات DNS بأزمنة <code>${hd.dnsRtts.join(', ')} ms</code> بالترتيب. زمن الذهاب والعودة لسيرفر الويب <code>RTT_HTTP = ${hd.rttHttp} ms</code>، والصفحة فيها ملف HTML أساسي يطلب <code>M = ${hd.M}</code> عناصر صغيرة، بحد أقصى <code>P = ${hd.P}</code> اتصالات TCP متوازية (بإهمال زمن الإرسال).`;
    const scenEn = `<strong>Scenario:</strong> You click a link (IP not cached). <strong>${k}</strong> DNS servers are visited with RTTs of <code>${hd.dnsRtts.join(', ')} ms</code>. The RTT to the web server is <code>RTT_HTTP = ${hd.rttHttp} ms</code>. The base HTML references <code>M = ${hd.M}</code> tiny objects on the same server, with max <code>P = ${hd.P}</code> parallel TCP connections (neglect transmission time).`;

    let rows = [`<div style="padding:10px 12px; border-radius:6px; background:rgba(234,231,224,0.05); border-inline-start:3px solid var(--accent-bright); margin-block-end:12px; font-size:0.9rem; direction:${isEn() ? 'ltr' : 'rtl'}; text-align:start;">${T(scenAr, scenEn)}</div>`];

    if (limitStep >= 1) {
      rows.push(`<div style="padding:8px 0; border-block-end:1px dashed var(--paper-line);">
        <div style="font-size:0.8rem; font-weight:700; color:var(--accent-bright); margin-block-end:4px;">Step 1 · Total DNS Lookup Time (T_DNS)</div>
        <math display="block">
          <msub><mi>T</mi><mtext>DNS</mtext></msub>
          <mo>=</mo><munder><mo>∑</mo><mi>i</mi></munder><msub><mtext>RTT</mtext><mi>i</mi></msub>
          <mo>=</mo>${dnsSumMath}
          <mo>=</mo><mn style="color:var(--accent-bright);font-weight:700;">${v.tDns}</mn><mtext>&nbsp;ms</mtext>
        </math>
      </div>`);
    }
    if (limitStep >= 2) {
      rows.push(`<div style="padding:8px 0; border-block-end:1px dashed var(--paper-line);">
        <div style="font-size:0.8rem; font-weight:700; color:var(--ok-bright); margin-block-end:4px;">Step 2 · Q1 — Base HTML Object Only</div>
        <math display="block">
          <msub><mi>T</mi><mn>1</mn></msub>
          <mo>=</mo><msub><mi>T</mi><mtext>DNS</mtext></msub><mo>+</mo><mn>2</mn><mo>⋅</mo><msub><mtext>RTT</mtext><mtext>HTTP</mtext></msub>
          <mo>=</mo><mn>${v.tDns}</mn><mo>+</mo><mn>2</mn><mo>(</mo><mn>${hd.rttHttp}</mn><mo>)</mo>
          <mo>=</mo><mn>${v.tDns}</mn><mo>+</mo><mn>${2 * hd.rttHttp}</mn>
          <mo>=</mo><mn style="color:var(--ok-bright);font-weight:700;">${v.q1}</mn><mtext>&nbsp;ms</mtext>
        </math>
      </div>`);
    }
    if (limitStep >= 3) {
      rows.push(`<div style="padding:8px 0; border-block-end:1px dashed var(--paper-line);">
        <div style="font-size:0.8rem; font-weight:700; color:var(--l3-bright); margin-block-end:4px;">Step 3 · Q2 — Non-Persistent HTTP (Serial, No Parallel)</div>
        <math display="block">
          <msub><mi>T</mi><mn>2</mn></msub>
          <mo>=</mo><msub><mi>T</mi><mn>1</mn></msub><mo>+</mo><mn>2</mn><mo>⋅</mo><mi>M</mi><mo>⋅</mo><msub><mtext>RTT</mtext><mtext>HTTP</mtext></msub>
          <mo>=</mo><mn>${v.q1}</mn><mo>+</mo><mn>2</mn><mo>(</mo><mn>${hd.M}</mn><mo>)</mo><mo>(</mo><mn>${hd.rttHttp}</mn><mo>)</mo>
          <mo>=</mo><mn>${v.q1}</mn><mo>+</mo><mn>${2 * hd.M * hd.rttHttp}</mn>
          <mo>=</mo><mn style="color:var(--l3-bright);font-weight:700;">${v.q2}</mn><mtext>&nbsp;ms</mtext>
        </math>
      </div>`);
    }
    if (limitStep >= 4) {
      rows.push(`<div style="padding:8px 0; border-block-end:1px dashed var(--paper-line);">
        <div style="font-size:0.8rem; font-weight:700; color:var(--accent-bright); margin-block-end:4px;">Step 4 · Q3 — Non-Persistent HTTP (Max P=${hd.P} Parallel TCP)</div>
        <math display="block">
          <msub><mi>T</mi><mn>3</mn></msub>
          <mo>=</mo><msub><mi>T</mi><mn>1</mn></msub><mo>+</mo><mn>2</mn><mo>⋅</mo><mo>⌈</mo><mfrac><mi>M</mi><mi>P</mi></mfrac><mo>⌉</mo><mo>⋅</mo><msub><mtext>RTT</mtext><mtext>HTTP</mtext></msub>
          <mo>=</mo><mn>${v.q1}</mn><mo>+</mo><mn>2</mn><mo>⋅</mo><mo>⌈</mo><mfrac><mn>${hd.M}</mn><mn>${hd.P}</mn></mfrac><mo>⌉</mo><mo>(</mo><mn>${hd.rttHttp}</mn><mo>)</mo>
          <mo>=</mo><mn>${v.q1}</mn><mo>+</mo><mn>2</mn><mo>(</mo><mn>${v.rounds}</mn><mo>)</mo><mo>(</mo><mn>${hd.rttHttp}</mn><mo>)</mo>
          <mo>=</mo><mn style="color:var(--accent-bright);font-weight:700;">${v.q3}</mn><mtext>&nbsp;ms</mtext>
        </math>
      </div>`);
    }
    if (limitStep >= 5) {
      rows.push(`<div style="padding:8px 0;">
        <div style="font-size:0.8rem; font-weight:700; color:var(--ok-bright); margin-block-end:4px;">Step 5 · Q4 — Persistent HTTP (Max P=${hd.P} Parallel TCP) &amp; Q5 Fastest</div>
        <math display="block">
          <msub><mi>T</mi><mn>4</mn></msub>
          <mo>=</mo><msub><mi>T</mi><mn>1</mn></msub><mo>+</mo><mo>⌈</mo><mfrac><mi>M</mi><mi>P</mi></mfrac><mo>⌉</mo><mo>⋅</mo><msub><mtext>RTT</mtext><mtext>HTTP</mtext></msub>
          <mo>=</mo><mn>${v.q1}</mn><mo>+</mo><mo>⌈</mo><mfrac><mn>${hd.M}</mn><mn>${hd.P}</mn></mfrac><mo>⌉</mo><mo>(</mo><mn>${hd.rttHttp}</mn><mo>)</mo>
          <mo>=</mo><mn>${v.q1}</mn><mo>+</mo><mn>${v.rounds}</mn><mo>(</mo><mn>${hd.rttHttp}</mn><mo>)</mo>
          <mo>=</mo><mn style="color:var(--ok-bright);font-weight:700;">${v.q4}</mn><mtext>&nbsp;ms</mtext>
        </math>
      </div>`);
    }
    return `<div class="exam-paper">${rows.join('')}</div>`;
  }

  function renderHd() {
    const vp = document.getElementById('hd-viewport');
    const st = document.getElementById('hd-status');
    const params = document.getElementById('hd-params');
    const demoCtrls = document.getElementById('hd-demo-ctrls');
    const diyCtrls = document.getElementById('hd-diy-ctrls');
    if (!vp) return;
    const v = hdCalc();
    params.textContent = `DNS = [${hd.dnsRtts.join(' + ')}] = ${v.tDns} ms · RTT_HTTP = ${hd.rttHttp} ms · M = ${hd.M} · P = ${hd.P}`;
    demoCtrls.hidden = hd.mode !== 'demo';
    diyCtrls.hidden = hd.mode !== 'diy';
    st.className = 'stage-status';

    if (hd.mode === 'demo') {
      vp.innerHTML = buildHdPaper(hd.step);
      if (hd.step === 5) st.classList.add('ok');
      const msgsAr = [
        'ورقة الحل جاهزة: اضغط «الخطوة التالية» لحساب T_DNS ثم Q1..Q4 خطوة بخطوة.',
        `الخطوة 1: جمعنا أزمنة سيرفرات DNS لنحصل على T_DNS = ${v.tDns} ms.`,
        `الخطوة 2 (Q1): ملف HTML الأساسي يحتاج مصافحة TCP + طلب/رد = 2·RTT_HTTP ← المجموع ${v.q1} ms.`,
        `الخطوة 3 (Q2): بدون توازي، كل عنصر من الـ ${hd.M} عناصر يحتاج 2·RTT_HTTP ← المجموع ${v.q2} ms.`,
        `الخطوة 4 (Q3): عدد الجولات المتوازية = ⌈${hd.M}/${hd.P}⌉ = ${v.rounds}، وكل جولة غير مستمرة تحتاج 2·RTT_HTTP ← ${v.q3} ms.`,
        `تم الحل! (Q4): الاتصال المستمر يوفر مصافحة TCP فكل جولة تحتاج 1·RTT_HTTP فقط ← ${v.q4} ms (الأسرع دايما).`
      ];
      const msgsEn = [
        'Worksheet ready: click "Next Step" to compute T_DNS and Q1–Q4 line by line.',
        `Step 1: Summed all DNS RTTs → T_DNS = ${v.tDns} ms.`,
        `Step 2 (Q1): Base HTML needs TCP handshake + GET/response = 2·RTT_HTTP → ${v.q1} ms.`,
        `Step 3 (Q2): Non-persistent serial needs 2·RTT_HTTP per object → ${v.q2} ms.`,
        `Step 4 (Q3): Parallel rounds = ⌈${hd.M}/${hd.P}⌉ = ${v.rounds}; non-persistent pays 2·RTT_HTTP/round → ${v.q3} ms.`,
        `Done! (Q4): Persistent parallel reuses TCP (1·RTT_HTTP/round) → ${v.q4} ms (always fastest).`
      ];
      st.textContent = T(msgsAr[hd.step], msgsEn[hd.step]);
    } else {
      let html = buildHdPaper(hd.revealed ? 5 : 0);
      html += `
        <div class="calc-row" style="margin-block-start:12px;">
          <label class="calc-field"><span>Q1 Base HTML (ms)</span><input type="number" class="stage-input" id="hd-in-q1" placeholder="?" /></label>
          <label class="calc-field"><span>Q2 Non-Pers Serial (ms)</span><input type="number" class="stage-input" id="hd-in-q2" placeholder="?" /></label>
          <label class="calc-field"><span>Q3 Non-Pers Parallel (ms)</span><input type="number" class="stage-input" id="hd-in-q3" placeholder="?" /></label>
          <label class="calc-field"><span>Q4 Pers Parallel (ms)</span><input type="number" class="stage-input" id="hd-in-q4" placeholder="?" /></label>
        </div>`;
      vp.innerHTML = html;
      st.textContent = T('احسب Q1 و Q2 و Q3 و Q4 على ورقتك (انتبه لدالة السقف ⌈M/P⌉!) ثم اضغط تحقق.', 'Compute Q1–Q4 on paper (watch the ceiling ⌈M/P⌉!) then click Check Answers.');
    }
  }

  document.getElementById('hd-mode-demo')?.addEventListener('click', () => {
    hd.mode = 'demo'; hd.step = 0; hd.revealed = false;
    document.getElementById('hd-mode-demo').classList.add('active');
    document.getElementById('hd-mode-diy').classList.remove('active');
    renderHd();
  });
  document.getElementById('hd-mode-diy')?.addEventListener('click', () => {
    hd.mode = 'diy'; hd.revealed = false;
    document.getElementById('hd-mode-diy').classList.add('active');
    document.getElementById('hd-mode-demo').classList.remove('active');
    renderHd();
  });
  document.getElementById('hd-step')?.addEventListener('click', () => { hd.step = (hd.step + 1) % 6; renderHd(); });
  document.getElementById('hd-all')?.addEventListener('click', () => { hd.step = 5; renderHd(); });
  document.getElementById('hd-reset')?.addEventListener('click', () => { hd.step = 0; renderHd(); });
  document.getElementById('hd-reveal')?.addEventListener('click', () => { hd.revealed = true; renderHd(); });
  document.getElementById('hd-rand')?.addEventListener('click', () => {
    const dnsSets = [[4, 12, 24], [5, 10, 15], [3, 6], [6, 14, 20], [8, 12]];
    const rtts = [15, 20, 25, 30, 40];
    const mpPairs = [[6, 3], [8, 3], [10, 4], [7, 3], [9, 4], [12, 5]];
    hd.dnsRtts = dnsSets[Math.floor(Math.random() * dnsSets.length)];
    hd.rttHttp = rtts[Math.floor(Math.random() * rtts.length)];
    const pair = mpPairs[Math.floor(Math.random() * mpPairs.length)];
    hd.M = pair[0]; hd.P = pair[1];
    hd.step = 0; hd.revealed = false;
    renderHd();
  });
  document.getElementById('hd-check')?.addEventListener('click', () => {
    const v = hdCalc();
    const expected = [v.q1, v.q2, v.q3, v.q4];
    let score = 0;
    expected.forEach((exp, idx) => {
      const inp = document.getElementById('hd-in-q' + (idx + 1));
      const val = parseFloat(inp?.value);
      const ok = !isNaN(val) && Math.abs(val - exp) <= 0.1;
      if (inp) inp.style.borderColor = ok ? 'var(--ok-bright)' : 'var(--err-bright)';
      if (ok) score++;
    });
    const st = document.getElementById('hd-status');
    st.className = 'stage-status ' + (score === 4 ? 'ok' : 'err');
    st.textContent = score === 4
      ? T(`4 / 4 — كفو! كل القيم صح (${v.q1}, ${v.q2}, ${v.q3}, ${v.q4} ms).`, `4 / 4 — Perfect! All answers match (${v.q1}, ${v.q2}, ${v.q3}, ${v.q4} ms).`)
      : T(`جبت ${score} من 4 — راجع الخانات الحمراء (تأكد من ⌈M/P⌉ = ${v.rounds} جولات) أو اضغط «اكشف الورقة».`, `Scored ${score} / 4 — check the red fields (⌈M/P⌉ = ${v.rounds} rounds) or click Reveal Sheet.`);
  });

  window.addEventListener('net:lang', () => {
    renderDns(false);
    renderP2p();
    renderHd();
  });
  window.addEventListener('net:theme', () => {
    renderDns(false);
  });

  renderDns();
  renderP2p();
  renderHd();
})();
