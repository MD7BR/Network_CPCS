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

  /* ==================== SIM 1: PEN-AND-PAPER 16-BIT INTERNET CHECKSUM ==================== */
  const toBin16 = n => (n & 0xffff).toString(2).padStart(16, '0');
  const fmt16 = s => s.replace(/(.{4})(?=.)/g, '$1 ');

  // Steps: 0=setup, 1=nibble0(R), 2=nibble1, 3=nibble2, 4=nibble3(L)+carryOut, 5=wrap-around, 6=1's comp
  let csState = {
    mode: 'demo',
    w1: 0b1110011001100110,
    w2: 0b1101010101010101,
    step: 0,
    revealed: false,
    playing: false,
    timer: null
  };

  function stopCsPlay() {
    csState.playing = false;
    if (csState.timer) { clearTimeout(csState.timer); csState.timer = null; }
    const pb = document.getElementById('cs-play-btn');
    if (pb) pb.innerHTML = `<span data-ar-only>▶ تشغيل</span><span data-en-only>▶ Play</span>`;
  }

  function calcChecksum(w1, w2) {
    const s1 = toBin16(w1);
    const s2 = toBin16(w2);
    // Exact column-by-column right-to-left carries (index 0 = MSB bit 15, index 15 = LSB bit 0)
    const carryIn = new Array(16).fill(0);
    const sumBits = new Array(16).fill(0);
    let c = 0;
    for (let i = 15; i >= 0; i--) {
      carryIn[i] = c;
      const tot = Number(s1[i]) + Number(s2[i]) + c;
      sumBits[i] = tot & 1;
      c = tot >> 1;
    }
    const carryOut = c;
    const sum16 = (w1 + w2) & 0xffff;
    // Wrap-around column-by-column
    const wrapCarryIn = new Array(16).fill(0);
    const wrapBits = new Array(16).fill(0);
    let wc = carryOut;
    for (let i = 15; i >= 0; i--) {
      const addBit = i === 15 ? carryOut : 0;
      const prevC = i === 15 ? 0 : wc;
      wrapCarryIn[i] = prevC;
      const tot = sumBits[i] + addBit + prevC;
      wrapBits[i] = tot & 1;
      wc = tot >> 1;
    }
    const wrapped = (sum16 + carryOut) & 0xffff;
    const checksum = (~wrapped) & 0xffff;
    return {
      s1, s2, carryIn, sumBits, carry: carryOut, sum16,
      wrapCarryIn, wrapBits, wrapped, checksum,
      sWrap: toBin16(wrapped), sChk: toBin16(checksum)
    };
  }

  function randomChecksumWords() {
    stopCsPlay();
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

  // Column x-coordinate for bit index i (0=MSB left .. 15=LSB right), grouped in 4 nibbles
  function bitColX(i) {
    const nibble = Math.floor(i / 4);
    return 152 + i * 28 + nibble * 16;
  }

  function buildChecksumPaperSVG(r, step) {
    const isPaper = document.documentElement.getAttribute('data-theme') === 'paper';
    const ink = isPaper ? '#1a2430' : '#e6edf6';
    const muted = isPaper ? '#5c6c7e' : '#8ea3bd';
    const carryCol = isPaper ? '#b45309' : '#fbbf24';
    const okCol = isPaper ? '#047857' : '#34d399';
    const invCol = isPaper ? '#0369a1' : '#38bdf8';
    const barCol = isPaper ? '#1a2430' : '#cbd8e8';
    const hiFill = isPaper ? 'rgba(3,105,161,0.10)' : 'rgba(56,189,248,0.12)';
    const boxFill = isPaper ? 'rgba(4,120,87,0.10)' : 'rgba(52,211,153,0.12)';

    const h = step >= 6 ? 356 : (step >= 5 ? 286 : 178);
    // Visible sum columns: step 1 -> 12..15, step 2 -> 8..15, step 3 -> 4..15, step >=4 -> 0..15
    const minSolved = step >= 4 ? 0 : (step === 3 ? 4 : (step === 2 ? 8 : (step === 1 ? 12 : 16)));
    const activeNibbleStart = (step >= 1 && step <= 4) ? (16 - step * 4) : -1;

    let svg = `<svg viewBox="0 0 680 ${h}" xmlns="http://www.w3.org/2000/svg" font-family="ui-monospace, 'IBM Plex Mono', monospace">
      <defs>
        <marker id="cs-wrap-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="${carryCol}"/>
        </marker>
      </defs>
      <!-- Margin vertical rule -->
      <line x1="112" y1="6" x2="112" y2="${h - 6}" stroke="rgba(220,38,38,0.32)" stroke-width="1.2"/>
    `;

    // Highlight active nibble column band during steps 1..4
    if (activeNibbleStart >= 0) {
      const xStart = bitColX(activeNibbleStart) - 13;
      const xEnd = bitColX(activeNibbleStart + 3) + 13;
      svg += `<rect x="${xStart}" y="14" width="${xEnd - xStart}" height="132" rx="6" fill="${hiFill}"/>`;
    }

    // Row labels in left margin
    svg += `<text x="102" y="34" text-anchor="end" fill="${carryCol}" font-size="10.5" font-weight="600">Carry</text>`;
    svg += `<text x="102" y="64" text-anchor="end" fill="${muted}" font-size="11.5" font-weight="600">Word 1</text>`;
    svg += `<text x="102" y="96" text-anchor="end" fill="${muted}" font-size="11.5" font-weight="600">+ Word 2</text>`;
    if (step >= 1) {
      svg += `<text x="102" y="136" text-anchor="end" fill="${ink}" font-size="11.5" font-weight="700">Raw Sum</text>`;
    }

    // Plus sign & horizontal addition bar
    svg += `<text x="128" y="96" text-anchor="middle" fill="${carryCol}" font-size="16" font-weight="700">+</text>`;
    svg += `<line x1="122" y1="110" x2="646" y2="110" stroke="${barCol}" stroke-width="2" stroke-linecap="round"/>`;

    // Draw all 16 bit columns
    for (let i = 0; i < 16; i++) {
      const x = bitColX(i);
      // Carry-in written ABOVE Word 1 (only show when that column's right neighbor has been added)
      if (i >= minSolved && r.carryIn[i] === 1) {
        svg += `<text x="${x}" y="35" text-anchor="middle" fill="${carryCol}" font-size="12" font-weight="700">1</text>`;
        svg += `<circle cx="${x}" cy="31" r="9" fill="none" stroke="${carryCol}" stroke-width="1" stroke-dasharray="2 2" opacity="0.7"/>`;
      }
      // Word 1 & Word 2
      svg += `<text x="${x}" y="65" text-anchor="middle" fill="${ink}" font-size="16" font-weight="600">${r.s1[i]}</text>`;
      svg += `<text x="${x}" y="97" text-anchor="middle" fill="${ink}" font-size="16" font-weight="600">${r.s2[i]}</text>`;
      // Raw Sum bits (revealed right-to-left)
      if (i >= minSolved) {
        const isFresh = activeNibbleStart >= 0 && i >= activeNibbleStart && i < activeNibbleStart + 4;
        svg += `<text x="${x}" y="137" text-anchor="middle" fill="${isFresh ? invCol : ink}" font-size="16.5" font-weight="700">${r.sumBits[i]}</text>`;
      }
    }

    // Overflow Carry-Out at bit 16 (left of MSB) when step >= 4
    if (step >= 4 && r.carry === 1) {
      svg += `<circle cx="128" cy="131" r="13" fill="none" stroke="${carryCol}" stroke-width="2"/>`;
      svg += `<text x="128" y="137" text-anchor="middle" fill="${carryCol}" font-size="16" font-weight="700">1</text>`;
    }

    // Step 5: Wrap-Around Carry Arrow + Second Addition (showing EVERY intermediate wrap-around carry!)
    if (step >= 5) {
      if (r.carry === 1) {
        const lsbX = bitColX(15);
        // Show EVERY intermediate carry generated during the +1 wrap-around addition (clean band at y=162, zero overlap with arrow/label)
        for (let i = 0; i < 16; i++) {
          if (r.wrapCarryIn[i] === 1) {
            const cx = bitColX(i);
            svg += `<text x="${cx}" y="166" text-anchor="middle" fill="${carryCol}" font-size="11.5" font-weight="700">1</text>`;
            svg += `<circle cx="${cx}" cy="162" r="8.5" fill="none" stroke="${carryCol}" stroke-width="1" stroke-dasharray="2 2" opacity="0.85"/>`;
          }
        }
        // Curved hand-drawn loop arrow from circled Carry-Out (128,144) sweeping under carries and pointing right at LSB (+1)
        svg += `<path class="ink-draw" d="M 128 145 C 128 206, 240 212, ${lsbX - 30} 206" fill="none" stroke="${carryCol}" stroke-width="2.2" marker-end="url(#cs-wrap-arr)"/>`;
        svg += `<text x="330" y="196" text-anchor="middle" fill="${carryCol}" font-size="11" font-weight="700">Wrap-around carry (+1 to LSB)</text>`;
        svg += `<text x="102" y="212" text-anchor="end" fill="${carryCol}" font-size="11" font-weight="700">+ Carry</text>`;
        svg += `<text x="${lsbX - 20}" y="212" text-anchor="middle" fill="${carryCol}" font-size="15" font-weight="700">+</text>`;
        svg += `<text x="${lsbX}" y="212" text-anchor="middle" fill="${carryCol}" font-size="16.5" font-weight="700">1</text>`;
        svg += `<line x1="122" y1="226" x2="646" y2="226" stroke="${barCol}" stroke-width="2" stroke-linecap="round"/>`;
      } else {
        svg += `<text x="380" y="192" text-anchor="middle" fill="${okCol}" font-size="12" font-weight="700">Carry-out = 0 (No wrap-around needed)</text>`;
        svg += `<line x1="122" y1="226" x2="646" y2="226" stroke="${barCol}" stroke-width="1.5" stroke-dasharray="4 4"/>`;
      }
      svg += `<text x="102" y="254" text-anchor="end" fill="${okCol}" font-size="11.5" font-weight="700">Wrapped</text>`;
      for (let i = 0; i < 16; i++) {
        const x = bitColX(i);
        const changed = r.wrapBits[i] !== r.sumBits[i];
        svg += `<text x="${x}" y="255" text-anchor="middle" fill="${changed ? carryCol : okCol}" font-size="16.5" font-weight="700">${r.wrapBits[i]}</text>`;
      }
    }

    // Step 6: 1's Complement Flip (0 <-> 1) + Final Exam Answer Box
    if (step >= 6) {
      svg += `<text x="102" y="292" text-anchor="end" fill="${muted}" font-size="10.5">Flip 0↔1</text>`;
      for (let n = 0; n < 4; n++) {
        const midX = (bitColX(n * 4) + bitColX(n * 4 + 3)) / 2;
        svg += `<text x="${midX}" y="292" text-anchor="middle" fill="${invCol}" font-size="13" font-weight="700">↓ 1's comp</text>`;
      }
      svg += `<rect x="132" y="304" width="516" height="38" rx="8" fill="${boxFill}" stroke="${invCol}" stroke-width="2"/>`;
      svg += `<text x="102" y="329" text-anchor="end" fill="${invCol}" font-size="11.5" font-weight="700">Checksum</text>`;
      for (let i = 0; i < 16; i++) {
        const x = bitColX(i);
        svg += `<text x="${x}" y="329" text-anchor="middle" fill="${invCol}" font-size="17" font-weight="700">${r.sChk[i]}</text>`;
      }
    }

    svg += '</svg>';
    return svg;
  }

  function renderChecksum() {
    const vp = document.getElementById('cs-viewport');
    const st = document.getElementById('cs-status');
    const demoCtrls = document.getElementById('cs-demo-ctrls');
    const diyCtrls = document.getElementById('cs-diy-ctrls');
    if (!vp) return;

    const r = calcChecksum(csState.w1, csState.w2);
    demoCtrls.hidden = csState.mode !== 'demo';
    diyCtrls.hidden = csState.mode !== 'diy';

    if (csState.mode === 'demo') {
      vp.innerHTML = `<div class="exam-paper">${buildChecksumPaperSVG(r, csState.step)}</div>`;
      const msgs = [
        t('ورقة الحل جاهزة: الكلمتين مصفوفة عمود تحت عمود. اضغط «الخطوة التالية» أو «▶ تشغيل» للجمع من اليمين لليسار مثل الورقة والقلم.', 'Exam worksheet ready: both words stacked column-by-column. Click "Next Step" or "▶ Play" to add right-to-left by hand.'),
        t('العمود 0–3 (أقصى اليمين): نجمع بت بت، وكل حمل (1+1=0 وباليد 1) نكتبه فوق العمود اللي يساره.', 'Nibble 1 (rightmost 4 bits): add bit-by-bit; every carry (1+1=0 carry 1) is written above the next column left.'),
        t('العمود 4–7: نكمّل الجمع مع إضافة أي حمل جاي من اليمين.', 'Nibble 2 (bits 4–7): continue right-to-left including any carry from the right.'),
        t('العمود 8–11: نكمّل الجمع عمود بعمود ونكتب الحمل فوق العمود التالي.', 'Nibble 3 (bits 8–11): keep adding column-by-column with carries written on top.'),
        r.carry
          ? t('العمود 12–15 (أقصى اليسار): طلع معنا حمل فائض Carry = 1 (عليه دائرة يسار)! في الخطوة الجاية بنلفّه لليمين.', 'Nibble 4 (leftmost): overflow Carry = 1 (circled on the left)! Next we wrap it around to the LSB.')
          : t('العمود 12–15 (أقصى اليسار): ما طلع حمل فائض (Carry = 0)، فالمجموع جاهز مباشرة.', 'Nibble 4 (leftmost): no overflow carry (Carry = 0), so no wrap-around is needed.'),
        r.carry
          ? t('لفّ الحمل (Wrap-Around): أخذنا الـ 1 الفائض بسهم للعمود الأيمن (+1) وجمعنا من جديد عشان يطلع معنا المجموع النهائي.', 'Wrap-Around: looped the overflow 1 around to the rightmost bit (+1) and added to get the wrapped sum.')
          : t('ما فيه حمل للفّ، فالمجموع يبقى زي ما هو. الخطوة الأخيرة: قلب البتات (1\'s Complement).', 'No carry to wrap, so the sum stays as-is. Final step: flip all bits (1\'s Complement).'),
        t('الخطوة الأخيرة (تم!): قلبنا كل 0→1 وكل 1→0 (1\'s Complement) — هذا الجواب النهائي اللي تكتبه بالاختبار!', 'Done! Flipped every bit (0↔1, 1\'s Complement) — this boxed 16-bit Checksum is your final exam answer!')
      ];
      st.className = 'stage-status' + (csState.step === 6 ? ' ok' : '');
      st.textContent = msgs[csState.step];
    } else {
      const paperStep = csState.revealed ? 6 : 0;
      let html = `<div class="exam-paper">${buildChecksumPaperSVG(r, paperStep)}</div>`;
      html += `
        <div class="bit-row" style="flex-direction:column; align-items:flex-start; gap:8px; margin-block-start:12px;">
          <span class="bit-label">${t('احسبها على ورقتك ثم أدخل الـ Checksum النهائي (4 مجموعات × 4 بت):', 'Solve on paper, then enter the final 16-Bit Checksum (four 4-bit nibbles):')}</span>
          <div class="nibble-grid">
            <input type="text" maxlength="4" class="stage-input nibble-in" id="cs-n0" placeholder="?" aria-label="Nibble 1" />
            <input type="text" maxlength="4" class="stage-input nibble-in" id="cs-n1" placeholder="?" aria-label="Nibble 2" />
            <input type="text" maxlength="4" class="stage-input nibble-in" id="cs-n2" placeholder="?" aria-label="Nibble 3" />
            <input type="text" maxlength="4" class="stage-input nibble-in" id="cs-n3" placeholder="?" aria-label="Nibble 4" />
          </div>
        </div>
      `;
      vp.innerHTML = html;
      st.className = 'stage-status';
      st.textContent = t('اجمع الكلمتين من اليمين لليسار، لفّ الحمل لو طلع 1، واقلب البتات (0↔1) ثم اضغط تحقق.', 'Add right-to-left, wrap any overflow carry, flip every bit (0↔1), then click Check.');
    }
  }

  function stepCsAuto() {
    if (!csState.playing) return;
    if (csState.step >= 6) { stopCsPlay(); return; }
    csState.step++;
    renderChecksum();
    csState.timer = setTimeout(csState.step < 6 ? stepCsAuto : stopCsPlay, 1150);
  }

  document.querySelectorAll('[data-cs-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      stopCsPlay();
      csState.mode = btn.dataset.csMode;
      csState.step = 0;
      csState.revealed = false;
      document.querySelectorAll('[data-cs-mode]').forEach(b => b.classList.toggle('active', b === btn));
      renderChecksum();
    });
  });

  document.getElementById('cs-step-btn')?.addEventListener('click', () => {
    stopCsPlay();
    csState.step = (csState.step + 1) % 7;
    renderChecksum();
  });
  document.getElementById('cs-play-btn')?.addEventListener('click', () => {
    if (csState.playing) { stopCsPlay(); return; }
    if (csState.step >= 6) { csState.step = 0; renderChecksum(); }
    csState.playing = true;
    const pb = document.getElementById('cs-play-btn');
    if (pb) pb.innerHTML = `<span data-ar-only>⏸ إيقاف</span><span data-en-only>⏸ Pause</span>`;
    stepCsAuto();
  });
  document.getElementById('cs-reset-btn')?.addEventListener('click', () => {
    stopCsPlay();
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
      csState.revealed = true;
      renderChecksum();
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
      { dir: 'c2s', label: `3. ACK · Seq=${x + 1}, ACK=${y + 1}`, color: '#38bdf8', descAr: `العميل يكمل المصافحة بـ ACK=${y + 1}. الحين الاتصال جاهز!`, descEn: `Client completes handshake with ACK=${y + 1}. Connection established!` },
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
      tcpState.revealed = true;
      renderTcp(false);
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

  window.addEventListener('net:lang', () => { renderChecksum(); renderTcp(false); });
  window.addEventListener('net:theme', () => { renderChecksum(); });
  renderChecksum();
  renderTcp();
})();
