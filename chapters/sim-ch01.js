/* ==========================================================================
   CPCS 371 — Chapter 01 Simulators (Delay Rail + 5-Layer Encapsulation + MCQs)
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

  /* ==================== SIM 1: KINETIC DELAY RAIL ==================== */
  let s1 = { L: 12000, R_mbps: 10, d_km: 2000, s_exp: 2e8, mode: 'demo', step: 0, revealed: false, curX: 104, raf: null, timer: null, playing: false };

  function s1Values() {
    const dTransSec = s1.L / (s1.R_mbps * 1e6);
    const dPropSec = (s1.d_km * 1000) / s1.s_exp;
    const dTransMs = dTransSec * 1000;
    const dPropMs = dPropSec * 1000;
    const dTotalMs = dTransMs + dPropMs;
    return {
      transSec: Number(dTransSec.toFixed(6)),
      propSec: Number(dPropSec.toFixed(6)),
      trans: Number(dTransMs.toFixed(2)),
      prop: Number(dPropMs.toFixed(2)),
      total: Number(dTotalMs.toFixed(2))
    };
  }

  function buildSim1Paper(limitStep) {
    const v = s1Values();
    const scenAr = `<strong>السيناريو:</strong> حزمة حجمها <code>L = ${s1.L.toLocaleString()} bits</code> تنرسل من <code>Host A</code> على رابط سرعته <code>R = ${s1.R_mbps} Mbps</code> وطوله <code>d = ${s1.d_km.toLocaleString()} km</code> بسرعة انتشار <code>s = 2×10⁸ m/s</code> (بفرض <code>d_proc = d_queue = 0</code>). احسب <code>d_trans</code> و <code>d_prop</code> و <code>d_total</code> بالـ <code>ms</code>.`;
    const scenEn = `<strong>Scenario:</strong> A packet of <code>L = ${s1.L.toLocaleString()} bits</code> is sent from <code>Host A</code> over a link with rate <code>R = ${s1.R_mbps} Mbps</code>, length <code>d = ${s1.d_km.toLocaleString()} km</code>, and speed <code>s = 2×10⁸ m/s</code> (assuming <code>d_proc = d_queue = 0</code>). Compute <code>d_trans</code>, <code>d_prop</code>, and <code>d_total</code> in <code>ms</code>.`;
    const dir = isEn() ? 'ltr' : 'rtl';
    let blocks = [`<div class="ep-scenario" style="direction:${dir};">${T(scenAr, scenEn)}</div>`];

    if (limitStep >= 1) {
      blocks.push(`
        <div class="ep-step">
          <div class="ep-head ep-accent">1) Transmission Delay (Mbps → 10⁶ bps) — Formula → Substitution → Result</div>
          <math display="block">
            <msub><mi>d</mi><mtext>trans</mtext></msub>
            <mo>=</mo>
            <mfrac><mi>L</mi><mi>R</mi></mfrac>
            <mo>=</mo>
            <mfrac>
              <mrow><mn>${s1.L.toLocaleString()}</mn><mtext>&nbsp;bits</mtext></mrow>
              <mrow><mn>${s1.R_mbps}</mn><mo>×</mo><msup><mn>10</mn><mn>6</mn></msup><mtext>&nbsp;bps</mtext></mrow>
            </mfrac>
            <mo>=</mo>
            <mn>${v.transSec}</mn><mtext>&nbsp;s</mtext>
            <mo>=</mo>
            <mn class="ep-accent" style="font-weight:700;">${v.trans}</mn><mtext>&nbsp;ms</mtext>
          </math>
        </div>`);
    }
    if (limitStep >= 2) {
      blocks.push(`
        <div class="ep-step">
          <div class="ep-head ep-amber">2) Propagation Delay (km → 10³ m) — Formula → Substitution → Result</div>
          <math display="block">
            <msub><mi>d</mi><mtext>prop</mtext></msub>
            <mo>=</mo>
            <mfrac><mi>d</mi><mi>s</mi></mfrac>
            <mo>=</mo>
            <mfrac>
              <mrow><mn>${s1.d_km.toLocaleString()}</mn><mo>×</mo><msup><mn>10</mn><mn>3</mn></msup><mtext>&nbsp;m</mtext></mrow>
              <mrow><mn>2</mn><mo>×</mo><msup><mn>10</mn><mn>8</mn></msup><mtext>&nbsp;m/s</mtext></mrow>
            </mfrac>
            <mo>=</mo>
            <mn>${v.propSec}</mn><mtext>&nbsp;s</mtext>
            <mo>=</mo>
            <mn class="ep-amber" style="font-weight:700;">${v.prop}</mn><mtext>&nbsp;ms</mtext>
          </math>
        </div>`);
    }
    if (limitStep >= 3) {
      blocks.push(`
        <div class="ep-step">
          <div class="ep-head ep-ok">3) Total Delay — Formula → Substitution → Result</div>
          <math display="block">
            <msub><mi>d</mi><mtext>total</mtext></msub>
            <mo>=</mo>
            <msub><mi>d</mi><mtext>trans</mtext></msub>
            <mo>+</mo>
            <msub><mi>d</mi><mtext>prop</mtext></msub>
            <mo>=</mo>
            <mn>${v.trans}</mn><mtext>&nbsp;ms</mtext>
            <mo>+</mo>
            <mn>${v.prop}</mn><mtext>&nbsp;ms</mtext>
            <mo>=</mo>
            <mn class="ep-ok" style="font-weight:700;">${v.total}</mn><mtext>&nbsp;ms</mtext>
          </math>
        </div>`);
    }
    return `<div class="exam-paper">${blocks.join('')}</div>`;
  }

  function stopS1Play() {
    s1.playing = false;
    if (s1.timer) { clearTimeout(s1.timer); s1.timer = null; }
    const pb = document.getElementById('sim1-play');
    if (pb) pb.innerHTML = `<span data-ar-only>▶ تشغيل</span><span data-en-only>▶ Play</span>`;
  }

  function glidePacket(targetX, dur, pulseId) {
    if (s1.raf) { cancelAnimationFrame(s1.raf); s1.raf = null; }
    const grp = document.getElementById('sim1-pkt-grp');
    const trail = document.getElementById('sim1-trail');
    if (!grp) return;
    const startX = s1.curX;
    if (dur <= 0 || Math.abs(targetX - startX) < 1) {
      s1.curX = targetX;
      grp.setAttribute('transform', `translate(${targetX}, 70)`);
      if (trail) trail.setAttribute('x2', String(Math.max(100, targetX)));
      return;
    }
    const t0 = performance.now();
    const ease = t => 1 - Math.pow(1 - t, 3);
    function frame(now) {
      const raw = Math.min(1, (now - t0) / dur);
      const x = startX + (targetX - startX) * ease(raw);
      s1.curX = x;
      grp.setAttribute('transform', `translate(${x.toFixed(1)}, 70)`);
      if (trail) trail.setAttribute('x2', Math.max(100, x).toFixed(1));
      if (raw < 1) {
        s1.raf = requestAnimationFrame(frame);
      } else {
        s1.raf = null;
        if (pulseId) {
          const el = document.getElementById(pulseId);
          if (el) { el.classList.remove('svg-node-pulse'); void el.offsetWidth; el.classList.add('svg-node-pulse'); }
        }
      }
    }
    s1.raf = requestAnimationFrame(frame);
  }

  function renderSim1(animate = true) {
    const paramsEl = document.getElementById('sim1-params');
    const svgLink = document.getElementById('sim1-svg-link');
    const phaseLbl = document.getElementById('sim1-phase-lbl');
    const paperEl = document.getElementById('sim1-paper');
    const status = document.getElementById('sim1-status');
    const demoCtrls = document.getElementById('sim1-demo-ctrls');
    const diyCtrls = document.getElementById('sim1-diy-ctrls');
    const v = s1Values();

    paramsEl.textContent = `L = ${s1.L.toLocaleString()} bits · R = ${s1.R_mbps} Mbps · d = ${s1.d_km.toLocaleString()} km · s = 2×10⁸ m/s`;
    svgLink.textContent = `${s1.R_mbps} Mbps · ${s1.d_km} km`;

    demoCtrls.hidden = s1.mode !== 'demo';
    diyCtrls.hidden = s1.mode !== 'diy';
    status.className = 'stage-status';

    if (s1.mode === 'diy') {
      stopS1Play();
      glidePacket(104, 0);
      if (phaseLbl) phaseLbl.textContent = 'DIY Mode';
      if (paperEl) paperEl.innerHTML = buildSim1Paper(s1.revealed ? 3 : 0);
      status.textContent = T(
        'احسب d_trans = L/R و d_prop = d/s بوحدة المللي ثانية (ms) واكتبهم تحت، ثم اضغط تحقق.',
        'Compute d_trans = L/R and d_prop = d/s in milliseconds (ms), enter them below, then click Check Answer.'
      );
      return;
    }

    if (paperEl) paperEl.innerHTML = buildSim1Paper(s1.step);

    const d = animate ? 620 : 0;
    if (s1.step === 0) {
      glidePacket(104, 0);
      if (phaseLbl) phaseLbl.textContent = 'Ready at Host A';
      status.textContent = T(
        'جاهز! اضغط "الخطوة التالية" أو "تشغيل" عشان تشوف الحزمة تنطلق بسلاسة على السلك.',
        'Ready! Click "Next Step" or "Play" to watch the packet smoothly transmit and propagate.'
      );
    } else if (s1.step === 1) {
      glidePacket(185, d);
      if (phaseLbl) phaseLbl.textContent = `Phase 1: d_trans = L/R = ${v.trans} ms (pushing bits onto link)`;
      status.textContent = T(
        `الخطوة 1 (دفع البتات للسلك): d_trans = L / R = ${s1.L} / (${s1.R_mbps}×10⁶) = ${v.trans} ms.`,
        `Step 1 (Transmission): d_trans = L / R = ${s1.L} / (${s1.R_mbps}×10⁶) = ${v.trans} ms.`
      );
    } else if (s1.step === 2) {
      glidePacket(340, d, 'sim1-r1');
      if (phaseLbl) phaseLbl.textContent = `Phase 2: d_prop = d/s = ${v.prop} ms (traveling to R1)`;
      status.textContent = T(
        `الخطوة 2 (سفر الإشارة على السلك): d_prop = d / s = (${s1.d_km}×10³) / (2×10⁸) = ${v.prop} ms.`,
        `Step 2 (Propagation): d_prop = d / s = (${s1.d_km}×10³) / (2×10⁸) = ${v.prop} ms.`
      );
    } else {
      glidePacket(576, d, 'sim1-hb');
      if (phaseLbl) phaseLbl.textContent = `Arrived at Host B · d_total = ${v.total} ms`;
      status.classList.add('ok');
      status.textContent = T(
        `الخطوة 3 (الوصول والمجموع): d_total = ${v.trans} + ${v.prop} = ${v.total} ms (بفرض d_proc = d_queue = 0).`,
        `Step 3 (Total): d_total = ${v.trans} + ${v.prop} = ${v.total} ms (assuming d_proc = d_queue = 0).`
      );
    }
  }

  function stepS1Auto() {
    if (!s1.playing) return;
    if (s1.step >= 3) { stopS1Play(); return; }
    s1.step++;
    renderSim1(true);
    s1.timer = setTimeout(s1.step < 3 ? stepS1Auto : stopS1Play, 1050);
  }

  document.getElementById('sim1-mode-demo').addEventListener('click', () => {
    stopS1Play(); s1.mode = 'demo'; s1.step = 0; s1.revealed = false;
    document.getElementById('sim1-mode-demo').classList.add('active');
    document.getElementById('sim1-mode-diy').classList.remove('active');
    renderSim1(false);
  });
  document.getElementById('sim1-mode-diy').addEventListener('click', () => {
    stopS1Play(); s1.mode = 'diy'; s1.revealed = false;
    document.getElementById('sim1-mode-diy').classList.add('active');
    document.getElementById('sim1-mode-demo').classList.remove('active');
    document.getElementById('sim1-in-trans').value = '';
    document.getElementById('sim1-in-prop').value = '';
    renderSim1(false);
  });
  document.getElementById('sim1-step').addEventListener('click', () => {
    stopS1Play();
    s1.step = (s1.step + 1) % 4;
    renderSim1(true);
  });
  document.getElementById('sim1-play')?.addEventListener('click', () => {
    if (s1.playing) { stopS1Play(); return; }
    if (s1.step >= 3) { s1.step = 0; renderSim1(false); }
    s1.playing = true;
    const pb = document.getElementById('sim1-play');
    if (pb) pb.innerHTML = `<span data-ar-only>⏸ إيقاف</span><span data-en-only>⏸ Pause</span>`;
    stepS1Auto();
  });
  document.getElementById('sim1-reset').addEventListener('click', () => {
    stopS1Play(); s1.step = 0;
    renderSim1(false);
  });
  document.getElementById('sim1-rand').addEventListener('click', () => {
    stopS1Play();
    const Ls = [8000, 12000, 16000, 20000, 40000];
    const Rs = [2, 4, 5, 10, 20];
    const ds = [1000, 2000, 3000, 4000, 5000];
    s1.L = Ls[Math.floor(Math.random() * Ls.length)];
    s1.R_mbps = Rs[Math.floor(Math.random() * Rs.length)];
    s1.d_km = ds[Math.floor(Math.random() * ds.length)];
    s1.step = 0;
    s1.revealed = false;
    document.getElementById('sim1-in-trans').value = '';
    document.getElementById('sim1-in-prop').value = '';
    renderSim1(false);
  });
  document.getElementById('sim1-reveal')?.addEventListener('click', () => {
    s1.revealed = true;
    const paperEl = document.getElementById('sim1-paper');
    if (paperEl) paperEl.innerHTML = buildSim1Paper(3);
  });
  document.getElementById('sim1-check').addEventListener('click', () => {
    const v = s1Values();
    const uT = parseFloat(document.getElementById('sim1-in-trans').value);
    const uP = parseFloat(document.getElementById('sim1-in-prop').value);
    const status = document.getElementById('sim1-status');
    const paperEl = document.getElementById('sim1-paper');
    const okT = !isNaN(uT) && Math.abs(uT - v.trans) <= 0.05;
    const okP = !isNaN(uP) && Math.abs(uP - v.prop) <= 0.05;
    status.className = 'stage-status ' + (okT && okP ? 'ok' : 'err');
    if (okT && okP) {
      s1.revealed = true;
      if (paperEl) paperEl.innerHTML = buildSim1Paper(3);
      glidePacket(576, 750, 'sim1-hb');
      status.textContent = T(
        `كفو! حلك صح 100%: d_trans = ${v.trans} ms، d_prop = ${v.prop} ms، والمجموع ${v.total} ms.`,
        `Correct! d_trans = ${v.trans} ms, d_prop = ${v.prop} ms, total = ${v.total} ms.`
      );
    } else {
      status.textContent = T(
        `راجع حساباتك: تأكد تحوّل Mbps إلى 10⁶ bps و km إلى 10³ m ثم اضرب الناتج في 1000 للـ ms. (الجواب الصح: d_trans = ${v.trans} ms و d_prop = ${v.prop} ms)`,
        `Check your units: convert Mbps to 10⁶ bps and km to 10³ m, then multiply by 1000 for ms. (Expected: d_trans = ${v.trans} ms, d_prop = ${v.prop} ms)`
      );
    }
  });

  /* ==================== SIM 2: 5-LAYER ENCAPSULATION ==================== */
  const ORDER = ['L5', 'L4', 'L3', 'L2'];
  let s2 = { mode: 'demo', step: 0, diyIdx: 0 };

  function renderPdu(count) {
    const pdu = document.getElementById('sim2-pdu');
    const segs = [];
    if (count >= 4) segs.push('<span class="pdu-seg pdu-hl">H_l</span>');
    if (count >= 3) segs.push('<span class="pdu-seg pdu-hn">H_n</span>');
    if (count >= 2) segs.push('<span class="pdu-seg pdu-ht">H_t</span>');
    if (count >= 1) segs.push('<span class="pdu-seg pdu-m">M (Message)</span>');
    pdu.innerHTML = segs.length ? segs.join('<span>|</span>') : '<span style="color:var(--chalk-muted)">[ Empty ]</span>';
  }

  function renderSim2() {
    const demoCtrls = document.getElementById('sim2-demo-ctrls');
    const status = document.getElementById('sim2-status');
    const btns = document.querySelectorAll('#sim2-stack .encap-layer');
    demoCtrls.hidden = s2.mode !== 'demo';
    status.className = 'stage-status';
    btns.forEach(b => b.classList.remove('active', 'done', 'wrong'));

    const activeCount = s2.mode === 'demo' ? s2.step : s2.diyIdx;
    renderPdu(activeCount);

    for (let i = 0; i < activeCount; i++) {
      const el = document.querySelector(`#sim2-stack [data-layer="${ORDER[i]}"]`);
      if (el) el.classList.add('done');
    }

    if (s2.mode === 'diy') {
      if (s2.diyIdx === ORDER.length) {
        status.classList.add('ok');
        status.textContent = T(
          'ممتاز! غلّفت الحزمة بالترتيب الصح: L5 → L4 → L3 → L2 (Frame جاهز للإرسال على السلك).',
          'Awesome! You encapsulated the packet in exact order: L5 → L4 → L3 → L2 (Frame ready for wire).'
        );
      } else {
        status.textContent = T(
          `اضغط على الطبقة الصح الحين (الخطوة ${s2.diyIdx + 1} من 4) بالترتيب من فوق لتحت.`,
          `Click the next layer in encapsulation order (step ${s2.diyIdx + 1} of 4, top to bottom).`
        );
      }
      return;
    }

    const msgsAr = [
      'اضغط "الطبقة التالية" عشان تبدأ التغليف من طبقة التطبيقات L5.',
      'L5 التطبيقات: نجهّز الرسالة الأصلية M.',
      'L4 النقل: نضيف هيدر النقل H_t عشان تصير Segment.',
      'L3 الشبكة: نضيف هيدر الشبكة H_n عشان تصير Datagram.',
      'L2 الربط: نضيف هيدر الربط H_l عشان تصير Frame جاهز لطبقة الفيزيائية L1!'
    ];
    const msgsEn = [
      'Click "Next Layer" to start encapsulation from L5 Application.',
      'L5 Application: create the original Message M.',
      'L4 Transport: prepend H_t header → Segment.',
      'L3 Network: prepend H_n header → Datagram.',
      'L2 Link: prepend H_l header → Frame ready for L1 Physical!'
    ];
    if (s2.step === 4) status.classList.add('ok');
    status.textContent = T(msgsAr[s2.step], msgsEn[s2.step]);
  }

  document.getElementById('sim2-mode-demo').addEventListener('click', () => {
    s2.mode = 'demo'; s2.step = 0;
    document.getElementById('sim2-mode-demo').classList.add('active');
    document.getElementById('sim2-mode-diy').classList.remove('active');
    renderSim2();
  });
  document.getElementById('sim2-mode-diy').addEventListener('click', () => {
    s2.mode = 'diy'; s2.diyIdx = 0;
    document.getElementById('sim2-mode-diy').classList.add('active');
    document.getElementById('sim2-mode-demo').classList.remove('active');
    renderSim2();
  });
  document.getElementById('sim2-step').addEventListener('click', () => {
    s2.step = (s2.step + 1) % 5;
    renderSim2();
  });
  document.getElementById('sim2-reset').addEventListener('click', () => {
    s2.step = 0; s2.diyIdx = 0;
    renderSim2();
  });
  document.querySelectorAll('#sim2-stack .encap-layer').forEach(btn => {
    btn.addEventListener('click', () => {
      if (s2.mode !== 'diy' || s2.diyIdx >= ORDER.length) return;
      const picked = btn.getAttribute('data-layer');
      if (picked === ORDER[s2.diyIdx]) {
        s2.diyIdx++;
        renderSim2();
      } else {
        btn.classList.add('wrong');
        const status = document.getElementById('sim2-status');
        status.className = 'stage-status err';
        status.textContent = T(
          `مو هذي! التغليف يمشي من فوق لتحت: L5 → L4 → L3 → L2. جرّب الطبقة الصح.`,
          `Not that one! Encapsulation goes top-down: L5 → L4 → L3 → L2. Try again.`
        );
      }
    });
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
    renderSim1(false);
    renderSim2();
  });
  window.addEventListener('net:theme', () => {
    renderSim1(false);
  });

  renderSim1();
  renderSim2();
})();
