/* ==========================================================================
   CPCS 371 · Chapter 03 Interactive Simulators
   1) Hand-Solved 16-Bit Internet Checksum Workbench (Demo + DIY)
   2) TCP 3-Way Handshake & Seq/ACK Timeline (Demo + DIY)
   + Floating Tooltips & Instant-Graded Bilingual MCQs
   ========================================================================== */
(function () {
  'use strict';

  const isEn = () => document.documentElement.getAttribute('data-lang') === 'en';
  const t = (ar, en) => (isEn() ? en : ar);

  /* ==================== FLOATING TOOLTIPS ==================== */
  const tipEl = document.getElementById('floating-tip');
  if (tipEl) {
    document.addEventListener('mouseover', e => {
      const trg = e.target.closest('.term-tip');
      if (!trg) return;
      const msg = isEn() ? trg.dataset.tipEn : trg.dataset.tipAr;
      if (!msg) return;
      tipEl.innerHTML = '<span class="tip-head">' + trg.textContent + '</span>' + msg;
      tipEl.hidden = false;
      const r = trg.getBoundingClientRect();
      tipEl.style.left = Math.min(window.innerWidth - 320, Math.max(12, r.left)) + 'px';
      tipEl.style.top = Math.max(12, r.top - tipEl.offsetHeight - 10) + 'px';
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest('.term-tip')) tipEl.hidden = true;
    });
  }

  /* ==================== INSTANT-GRADED MCQS ==================== */
  document.querySelectorAll('.mcq-card').forEach(card => {
    const ans = card.dataset.ans;
    const fb = card.querySelector('.mcq-fb');
    card.querySelectorAll('.mcq-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        card.querySelectorAll('.mcq-opt').forEach(b => {
          b.disabled = true;
          if (b.dataset.opt === ans) b.classList.add('is-ok');
        });
        const ok = btn.dataset.opt === ans;
        if (!ok) btn.classList.add('is-bad');
        fb.className = 'mcq-fb show ' + (ok ? 'ok' : 'bad');
        fb.textContent = ok
          ? t(fb.dataset.okAr, fb.dataset.okEn)
          : t(fb.dataset.badAr, fb.dataset.badEn);
      });
    });
  });

  /* ==================== SIM 1: 16-BIT INTERNET CHECKSUM ==================== */
  const toBin16 = n => (n & 0xffff).toString(2).padStart(16, '0');
  const fmt16 = s => s.replace(/(.{4})(?=.)/g, '$1 ');

  let csState = {
    mode: 'demo',
    w1: 0b1110011001100110,
    w2: 0b1101010101010101,
    step: 0,
    revealed: false
  };

  function calcChecksum(w1, w2) {
    const raw = w1 + w2;
    const carry = raw > 0xffff ? 1 : 0;
    const sum16 = raw & 0xffff;
    const wrapped = (sum16 + carry) & 0xffff;
    const checksum = (~wrapped) & 0xffff;
    return { raw, carry, sum16, wrapped, checksum };
  }

  function randomChecksumWords() {
    // Bias toward generating a carry bit ~75% of the time so students practice wraparound
    let w1 = Math.floor(Math.random() * 0xffff);
    let w2 = Math.floor(Math.random() * 0xffff);
    if (Math.random() < 0.75) {
      w1 |= 0x8000;
      w2 |= 0x8000;
    }
    csState.w1 = w1;
    csState.w2 = w2;
    csState.step = 0;
    csState.revealed = false;
    renderChecksum();
  }

  function renderChecksum() {
    const vp = document.getElementById('cs-viewport');
    const st = document.getElementById('cs-status');
    const demoCtrls = document.getElementById('cs-demo-ctrls');
    const diyCtrls = document.getElementById('cs-diy-ctrls');
    if (!vp) return;

    const r = calcChecksum(csState.w1, csState.w2);
    const b1 = fmt16(toBin16(csState.w1));
    const b2 = fmt16(toBin16(csState.w2));
    const bSum = fmt16(toBin16(r.sum16));
    const bWrap = fmt16(toBin16(r.wrapped));
    const bChk = fmt16(toBin16(r.checksum));

    demoCtrls.hidden = csState.mode !== 'demo';
    diyCtrls.hidden = csState.mode !== 'diy';

    let html = `
      <div class="bit-row"><span class="bit-label">Word 1</span><span class="bit-val">${b1}</span></div>
      <div class="bit-row"><span class="bit-label">+ Word 2</span><span class="bit-val">${b2}</span></div>
    `;

    if (csState.mode === 'demo') {
      if (csState.step >= 1) {
        html += `<div class="bit-row"><span class="bit-label">1. Raw Sum</span><span class="bit-val ${r.carry ? 'hi-carry' : ''}">${r.carry ? '[Carry=1] ' : '[Carry=0] '}${bSum}</span></div>`;
      }
      if (csState.step >= 2) {
        html += `<div class="bit-row"><span class="bit-label">2. Wrap-Around</span><span class="bit-val hi-ok">${bWrap}</span></div>`;
      }
      if (csState.step >= 3) {
        html += `<div class="bit-row"><span class="bit-label">3. 1's Comp (Checksum)</span><span class="bit-val hi-inv">${bChk}</span></div>`;
      }
      vp.innerHTML = html;

      const msgs = [
        t('اضغط "الخطوة التالية" عشان نجمع الكلمتين بالنظام الثنائي.', 'Click "Next Step" to add the two 16-bit words in binary.'),
        r.carry
          ? t('الخطوة 1: طلع عندنا حمل فائض (Carry = 1) في البت الـ 17! لازم نلفّه ونضيفه لليمين.', 'Step 1: Overflow Carry = 1! We must wrap it around to the LSB.')
          : t('الخطوة 1: ما فيه حمل فائض (Carry = 0)، فالمجموع يبقى كما هو.', 'Step 1: No overflow carry (Carry = 0), so the sum stays as-is.'),
        t('الخطوة 2: هذا المجموع بعد لفّ الحمل (Wrap-Around). باقي نقلب كل بت (0↔1).', 'Step 2: Sum after wrap-around carry. Next, flip every bit (0↔1).'),
        t('الخطوة 3 (تم!): هذا هو الـ 16-bit Checksum النهائي اللي ينحط في هيدر UDP.', 'Step 3 (Done!): Final 16-bit Checksum placed into the UDP header.')
      ];
      st.className = 'stage-status' + (csState.step === 3 ? ' ok' : '');
      st.textContent = msgs[csState.step];
    } else {
      html += `
        <div class="bit-row" style="flex-direction:column; align-items:flex-start; gap:8px;">
          <span class="bit-label">${t('أدخل الـ Checksum النهائي (4 مجموعات × 4 بت):', 'Enter Final 16-Bit Checksum (four 4-bit nibbles):')}</span>
          <div class="nibble-grid">
            <input type="text" maxlength="4" class="stage-input nibble-in" id="cs-n0" placeholder="?" aria-label="Nibble 1" />
            <input type="text" maxlength="4" class="stage-input nibble-in" id="cs-n1" placeholder="?" aria-label="Nibble 2" />
            <input type="text" maxlength="4" class="stage-input nibble-in" id="cs-n2" placeholder="?" aria-label="Nibble 3" />
            <input type="text" maxlength="4" class="stage-input nibble-in" id="cs-n3" placeholder="?" aria-label="Nibble 4" />
          </div>
        </div>
      `;
      if (csState.revealed) {
        html += `
          <div class="bit-row"><span class="bit-label">Wrap-Around Sum</span><span class="bit-val hi-ok">${bWrap}</span></div>
          <div class="bit-row"><span class="bit-label">Final Checksum</span><span class="bit-val hi-inv">${bChk}</span></div>
        `;
      }
      vp.innerHTML = html;
      st.className = 'stage-status';
      st.textContent = t('اجمع الكلمتين، لفّ الحمل لو موجود، واقلب البتات (1\'s Complement) ثم اضغط تحقق.', 'Add both words, wrap any carry bit, flip all bits (1\'s complement), then click Check.');
    }
  }

  document.querySelectorAll('[data-cs-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      csState.mode = btn.dataset.csMode;
      csState.step = 0;
      csState.revealed = false;
      document.querySelectorAll('[data-cs-mode]').forEach(b => b.classList.toggle('active', b === btn));
      renderChecksum();
    });
  });

  document.getElementById('cs-step-btn')?.addEventListener('click', () => {
    csState.step = (csState.step + 1) % 4;
    renderChecksum();
  });
  document.getElementById('cs-reset-btn')?.addEventListener('click', () => {
    csState.step = 0;
    renderChecksum();
  });
  document.getElementById('cs-rand-btn')?.addEventListener('click', randomChecksumWords);
  document.getElementById('cs-reveal-btn')?.addEventListener('click', () => {
    csState.revealed = true;
    renderChecksum();
  });
  document.getElementById('cs-check-btn')?.addEventListener('click', () => {
    const r = calcChecksum(csState.w1, csState.w2);
    const expected = toBin16(r.checksum);
    const user = [0, 1, 2, 3].map(i => (document.getElementById('cs-n' + i)?.value || '').trim()).join('');
    const st = document.getElementById('cs-status');
    if (!/^[01]{16}$/.test(user)) {
      st.className = 'stage-status err';
      st.textContent = t('تأكد إنك كتبت 4 بتات (0 أو 1 فقط) في كل خانة.', 'Please enter 4 binary bits (0 or 1 only) in each box.');
      return;
    }
    if (user === expected) {
      st.className = 'stage-status ok';
      st.textContent = t('بطل! الـ 16-bit Checksum صحيح 100%.', 'Spot on! Your 16-bit Checksum is 100% correct.');
    } else {
      st.className = 'stage-status err';
      st.textContent = t('فيه خطأ في بعض البتات — تأكد هل فيه Carry لازم ينلفّ وهل قلبت كل بت (0↔1).', 'Not quite — double-check if a carry bit wrapped around and whether you flipped every bit.');
    }
  });

  /* ==================== SIM 2: TCP SEQ/ACK & 3-WAY HANDSHAKE ==================== */
  let tcpState = {
    mode: 'demo',
    x: 91,
    y: 300,
    dataLen: 8,
    step: 0,
    revealed: false
  };

  function getTcpSteps() {
    const { x, y, dataLen } = tcpState;
    return [
      { dir: 'c2s', label: `1. SYN · Seq=${x}`, color: '#38bdf8', descAr: `العميل يبدأ المصافحة بإرسال SYN ورقم تسلسل ابتدائي x=${x}.`, descEn: `Client initiates handshake with SYN and initial sequence number x=${x}.` },
      { dir: 's2c', label: `2. SYNACK · Seq=${y}, ACK=${x + 1}`, color: '#34d399', descAr: `السيرفر يرد بـ SYNACK: يختار y=${y} ويؤكد x+1=${x + 1}.`, descEn: `Server replies SYNACK with y=${y} and ACK=x+1=${x + 1}.` },
      { dir: 'c2s', label: `3. ACK · Seq=${x + 1}, ACK=${y + 1}`, color: '#38bdf8', descAr: `العميل يكمل المصافحة بـ ACK=${y + 1}. الآن الاتصال جاهز!`, descEn: `Client completes handshake with ACK=${y + 1}. Connection established!` },
      { dir: 'c2s', label: `4. DATA (${dataLen} B) · Seq=${x + 1}`, color: '#fbbf24', descAr: `العميل يرسل ${dataLen} بايت بداية من Seq=${x + 1} (البايتات ${x + 1}..${x + dataLen}).`, descEn: `Client sends ${dataLen} bytes starting at Seq=${x + 1}.` },
      { dir: 's2c', label: `5. ACK · Seq=${y + 1}, ACK=${x + 1 + dataLen}`, color: '#34d399', descAr: `السيرفر يؤكد استلام الـ ${dataLen} بايت ويطلب البايت التالي ACK=${x + 1 + dataLen}.`, descEn: `Server ACKs the ${dataLen} bytes by requesting next byte ACK=${x + 1 + dataLen}.` }
    ];
  }

  let tcpRaf = null;

  function renderTcp(animateLast = true) {
    const vp = document.getElementById('tcp-viewport');
    const st = document.getElementById('tcp-status');
    const demoCtrls = document.getElementById('tcp-demo-ctrls');
    const diyCtrls = document.getElementById('tcp-diy-ctrls');
    if (!vp) return;
    if (tcpRaf) { cancelAnimationFrame(tcpRaf); tcpRaf = null; }

    demoCtrls.hidden = tcpState.mode !== 'demo';
    diyCtrls.hidden = tcpState.mode !== 'diy';

    const steps = getTcpSteps();
    const visibleCount = tcpState.mode === 'demo' ? tcpState.step : 4;
    const h = 308;
    let arrows = '';
    for (let i = 0; i < visibleCount; i++) {
      const s = steps[i];
      const y1 = 56 + i * 48;
      const y2 = y1 + 24;
      const x1 = s.dir === 'c2s' ? 114 : 446;
      const x2 = s.dir === 'c2s' ? 446 : 114;
      const mk = s.color === '#34d399' ? 'url(#arr-g)' : (s.color === '#fbbf24' ? 'url(#arr-a)' : 'url(#arr-c)');
      const dash = s.dir === 's2c' ? ' stroke-dasharray="7 4"' : '';
      arrows += `
        <path id="tcp-seg-${i}" data-dir="${s.dir}" d="M ${x1} ${y1} L ${x2} ${y2}" fill="none" stroke="${s.color}" stroke-width="2.5" stroke-linecap="round"${dash} marker-end="${mk}"/>
        <rect x="172" y="${y1 - 9}" width="216" height="22" rx="6" fill="#0c131d" stroke="${s.color}" stroke-width="1.2"/>
        <text x="280" y="${y1 + 6}" text-anchor="middle" fill="#e6edf6" font-size="11" font-weight="700">${s.label}</text>
      `;
    }
    if (tcpState.mode === 'diy') {
      const y1 = 56 + 4 * 48;
      const y2 = y1 + 24;
      const label = tcpState.revealed
        ? `5. ACK · Seq=${tcpState.y + 1}, ACK=${tcpState.x + 1 + tcpState.dataLen}`
        : `5. ACK · Seq = ? , ACK = ?`;
      arrows += `
        <path d="M 446 ${y1} L 114 ${y2}" fill="none" stroke="#f87171" stroke-width="2.4" stroke-dasharray="6 4" marker-end="url(#arr-r)"/>
        <rect x="172" y="${y1 - 9}" width="216" height="22" rx="6" fill="#0c131d" stroke="#f87171" stroke-width="1.2"/>
        <text x="280" y="${y1 + 6}" text-anchor="middle" fill="#f87171" font-size="11" font-weight="700">${label}</text>
      `;
    }

    let html = `
      <div class="svg-legend">
        <span class="legend-item"><span class="legend-swatch query"></span><span data-ar-only>عميل ← سيرفر (Client → Server)</span><span data-en-only>Client → Server</span></span>
        <span class="legend-item"><span class="legend-swatch reply"></span><span data-ar-only>سيرفر ← عميل (Server → Client)</span><span data-en-only>Server → Client (dashed)</span></span>
        <span class="legend-item"><span class="legend-swatch data"></span><span data-ar-only>بيانات (Data)</span><span data-en-only>Data Payload</span></span>
      </div>
      <div class="ladder-wrap">
        <svg class="ladder-svg" viewBox="0 0 560 ${h}" xmlns="http://www.w3.org/2000/svg" font-family="ui-monospace, monospace">
          <defs>
            <marker id="arr-c" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M 0 1 L 9 5 L 0 9 z" fill="#38bdf8"/></marker>
            <marker id="arr-g" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M 0 1 L 9 5 L 0 9 z" fill="#34d399"/></marker>
            <marker id="arr-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M 0 1 L 9 5 L 0 9 z" fill="#fbbf24"/></marker>
            <marker id="arr-r" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M 0 1 L 9 5 L 0 9 z" fill="#f87171"/></marker>
          </defs>
          <rect x="45" y="10" width="130" height="30" rx="7" fill="#192e54" stroke="#60a5fa" stroke-width="1.6"/>
          <text x="110" y="29" text-anchor="middle" fill="#e6edf6" font-size="12" font-weight="700">CLIENT</text>
          <rect x="385" y="10" width="130" height="30" rx="7" fill="#0d3a2f" stroke="#34d399" stroke-width="1.6"/>
          <text x="450" y="29" text-anchor="middle" fill="#e6edf6" font-size="12" font-weight="700">SERVER</text>
          <line x1="110" y1="40" x2="110" y2="${h - 10}" stroke="rgba(226,236,248,0.22)" stroke-width="2"/>
          <line x1="450" y1="40" x2="450" y2="${h - 10}" stroke="rgba(226,236,248,0.22)" stroke-width="2"/>
          ${arrows}
          <circle id="tcp-pkt" cx="0" cy="0" r="6" fill="#fbbf24" stroke="#0c131d" stroke-width="1.6" visibility="hidden"/>
        </svg>
      </div>
    `;

    if (tcpState.mode === 'diy') {
      html += `
        <div class="tcp-diy-row">
          <label><span>Server Next Seq:</span><input type="number" class="stage-input" id="tcp-in-seq" placeholder="?" /></label>
          <label><span>Server Next ACK:</span><input type="number" class="stage-input" id="tcp-in-ack" placeholder="?" /></label>
        </div>
      `;
      st.className = 'stage-status';
      st.textContent = t(
        `العميل أرسل ${tcpState.dataLen} بايت ابتداء من Seq=${tcpState.x + 1}. احسب Seq و ACK في رد السيرفر رقم 5.`,
        `Client sent ${tcpState.dataLen} bytes starting at Seq=${tcpState.x + 1}. Compute the Server's Seq and ACK in segment 5.`
      );
    } else {
      st.className = 'stage-status' + (tcpState.step === 5 ? ' ok' : '');
      st.textContent = tcpState.step === 0
        ? t('اضغط "الرسالة التالية" عشان تشوف المصافحة الثلاثية وتبادل البيانات.', 'Click "Next Segment" to animate the 3-way handshake and data exchange.')
        : t(steps[tcpState.step - 1].descAr, steps[tcpState.step - 1].descEn);
    }
    vp.innerHTML = html;

    if (animateLast && tcpState.mode === 'demo' && visibleCount > 0) {
      const idx = visibleCount - 1;
      const pEl = document.getElementById(`tcp-seg-${idx}`);
      const dot = document.getElementById('tcp-pkt');
      if (pEl && dot) {
        const len = pEl.getTotalLength();
        pEl.style.strokeDasharray = `${len} ${len}`;
        pEl.style.strokeDashoffset = `${len}`;
        dot.setAttribute('fill', steps[idx].color);
        dot.setAttribute('visibility', 'visible');
        const t0 = performance.now();
        const dur = 520;
        const ease = u => 1 - Math.pow(1 - u, 3);
        const tick = now => {
          const raw = Math.min(1, (now - t0) / dur);
          const p = ease(raw);
          pEl.style.strokeDashoffset = String(len * (1 - p));
          const pt = pEl.getPointAtLength(len * p);
          dot.setAttribute('cx', pt.x.toFixed(1));
          dot.setAttribute('cy', pt.y.toFixed(1));
          if (raw < 1) {
            tcpRaf = requestAnimationFrame(tick);
          } else {
            tcpRaf = null;
            if (steps[idx].dir === 's2c') {
              pEl.style.strokeDasharray = '7 4';
              pEl.style.strokeDashoffset = '0';
            } else {
              pEl.style.strokeDasharray = 'none';
            }
          }
        };
        tcpRaf = requestAnimationFrame(tick);
      }
    }
  }

  document.querySelectorAll('[data-tcp-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      tcpState.mode = btn.dataset.tcpMode;
      tcpState.step = 0;
      tcpState.revealed = false;
      document.querySelectorAll('[data-tcp-mode]').forEach(b => b.classList.toggle('active', b === btn));
      renderTcp();
    });
  });

  document.getElementById('tcp-step-btn')?.addEventListener('click', () => {
    tcpState.step = (tcpState.step + 1) % 6;
    renderTcp();
  });
  document.getElementById('tcp-reset-btn')?.addEventListener('click', () => {
    tcpState.step = 0;
    renderTcp();
  });
  document.getElementById('tcp-rand-btn')?.addEventListener('click', () => {
    tcpState.x = 50 + Math.floor(Math.random() * 200);
    tcpState.y = 300 + Math.floor(Math.random() * 400);
    tcpState.dataLen = [8, 12, 20, 40, 64, 100][Math.floor(Math.random() * 6)];
    tcpState.step = 0;
    tcpState.revealed = false;
    renderTcp();
  });
  document.getElementById('tcp-reveal-btn')?.addEventListener('click', () => {
    tcpState.revealed = true;
    renderTcp();
  });
  document.getElementById('tcp-check-btn')?.addEventListener('click', () => {
    const seqIn = parseInt(document.getElementById('tcp-in-seq')?.value, 10);
    const ackIn = parseInt(document.getElementById('tcp-in-ack')?.value, 10);
    const expSeq = tcpState.y + 1;
    const expAck = tcpState.x + 1 + tcpState.dataLen;
    const st = document.getElementById('tcp-status');
    if (seqIn === expSeq && ackIn === expAck) {
      st.className = 'stage-status ok';
      st.textContent = t(`ممتاز! Seq=${expSeq} و ACK=${expAck} صحيح 100%.`, `Correct! Seq=${expSeq} and ACK=${expAck}.`);
    } else {
      st.className = 'stage-status err';
      st.textContent = t(
        'تأكد: رقم Seq السيرفر هو y+1، ورقم ACK هو بداية البيانات + طولها (x+1 + DataLen).',
        'Hint: Server Seq is y+1, and ACK is the next expected byte (x+1 + DataLen).'
      );
    }
  });

  window.addEventListener('net:lang', () => { renderChecksum(); renderTcp(); });
  renderChecksum();
  renderTcp();
})();
