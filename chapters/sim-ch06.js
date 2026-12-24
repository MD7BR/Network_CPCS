/* ==========================================================================
   Chapter 06 — Hand-Solved CRC Modulo-2 Lab & Multi-Hop Packet Transit Lab
   ========================================================================== */
(function () {
  'use strict';

  const isAr = () => (document.documentElement.getAttribute('data-lang') || 'ar') === 'ar';

  /* ==================== STAR SIMULATOR 1: CRC MODULO-2 ==================== */
  let crcD = '101110';
  let crcG = '1001';
  let crcMode = 'demo'; // 'demo' | 'diy'
  let crcStep = 0;      // 0 = append r zeros, 1..steps.length = each XOR step, +1 = final frame
  let crcSteps = [];
  let crcRem = '';
  let crcFrame = '';
  let crcDiyIdx = 0;
  let crcPlaying = false;
  let crcTimer = null;

  function stopCrcPlay() {
    crcPlaying = false;
    if (crcTimer) { clearTimeout(crcTimer); crcTimer = null; }
    const pb = document.getElementById('crc-play');
    if (pb) pb.innerHTML = `<span data-ar-only>▶ تشغيل</span><span data-en-only>▶ Play</span>`;
  }

  function xorBits(a, b) {
    let out = '';
    for (let i = 0; i < a.length; i++) out += a[i] === b[i] ? '0' : '1';
    return out;
  }

  function computeCRC(D, G) {
    const r = G.length - 1;
    const dividend = D + '0'.repeat(r);
    const steps = [];
    let cur = dividend.slice(0, G.length);

    for (let i = 0; i < D.length; i++) {
      const qBit = cur[0];
      const divisor = qBit === '1' ? G : '0'.repeat(G.length);
      const xored = xorBits(cur, divisor);
      const drop = i + G.length < dividend.length ? dividend[i + G.length] : '';
      const nextWin = xored.slice(1) + drop;
      steps.push({
        pos: i,
        window: cur,
        qBit,
        divisor,
        xored,
        drop,
        nextWin
      });
      cur = nextWin;
    }
    const rem = cur;
    return { r, dividend, steps, rem, frame: D + rem };
  }

  function buildCRC() {
    const res = computeCRC(crcD, crcG);
    crcSteps = res.steps;
    crcRem = res.rem;
    crcFrame = res.frame;
    crcStep = 0;
    crcDiyIdx = 0;
    renderCRC();
  }

  function renderCRCBoard(limitSteps, showFinal) {
    const isPaper = document.documentElement.getAttribute('data-theme') === 'paper';
    const ink = isPaper ? '#1a2430' : '#e6edf6';
    const muted = isPaper ? '#64748b' : '#7f95b0';
    const divCol = isPaper ? '#b91c1c' : '#f87171';
    const qCol = isPaper ? '#0369a1' : '#38bdf8';
    const zeroCol = isPaper ? '#b45309' : '#fbbf24';
    const okCol = isPaper ? '#047857' : '#34d399';
    const barCol = isPaper ? '#1a2430' : '#cbd8e8';
    const boxFill = isPaper ? 'rgba(4,120,87,0.10)' : 'rgba(52,211,153,0.12)';
    const hiFill = isPaper ? 'rgba(3,105,161,0.09)' : 'rgba(56,189,248,0.10)';

    const r = crcG.length - 1;
    const dividend = crcD + '0'.repeat(r);
    const colW = 30;
    const gWidth = crcG.length * colW;
    const leftPad = 32 + gWidth + 24; // x where dividend bit 0 starts
    const colX = idx => leftPad + idx * colW + colW / 2;

    const rowQ = 34;       // Quotient on top of vinculum
    const barY = 48;       // Horizontal long-division vinculum
    const rowDiv = 74;     // Dividend row
    const stepH = 54;      // Vertical height per XOR step
    const totalW = Math.max(540, leftPad + dividend.length * colW + 145);
    const lastY = rowDiv + Math.max(0, limitSteps) * stepH;
    const totalH = lastY + (showFinal ? 78 : 34);

    let svg = `<div class="exam-paper"><svg viewBox="0 0 ${totalW} ${totalH}" xmlns="http://www.w3.org/2000/svg" font-family="ui-monospace, 'IBM Plex Mono', monospace">
      <defs>
        <marker id="crc-drop-arr" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="${zeroCol}"/>
        </marker>
      </defs>`;

    // Left Divisor G
    for (let j = 0; j < crcG.length; j++) {
      const gx = 24 + j * colW + colW / 2;
      svg += `<text x="${gx}" y="${rowDiv}" text-anchor="middle" fill="${divCol}" font-size="18" font-weight="700">${crcG[j]}</text>`;
    }
    svg += `<text x="${24 + gWidth / 2}" y="${rowDiv + 20}" text-anchor="middle" fill="${muted}" font-size="10">G (r=${r})</text>`;

    // Authentic curved long-division bracket ")" + horizontal vinculum bar
    const brX = leftPad - 10;
    const endX = leftPad + dividend.length * colW + 6;
    svg += `<path d="M ${brX - 6} ${rowDiv + 8} Q ${brX + 6} ${(rowDiv + barY) / 2 + 2} ${brX} ${barY} L ${endX} ${barY}" fill="none" stroke="${barCol}" stroke-width="2.4" stroke-linecap="round"/>`;

    // Quotient bits directly ABOVE vinculum bar
    for (let i = 0; i < crcSteps.length; i++) {
      const qx = colX(i + crcG.length - 1);
      if (i < limitSteps) {
        const isFresh = i === limitSteps - 1;
        svg += `<text x="${qx}" y="${rowQ}" text-anchor="middle" fill="${isFresh ? zeroCol : qCol}" font-size="17" font-weight="700">${crcSteps[i].qBit}</text>`;
      } else {
        svg += `<text x="${qx}" y="${rowQ}" text-anchor="middle" fill="${muted}" font-size="15" opacity="0.4">·</text>`;
      }
    }
    svg += `<text x="${endX + 12}" y="${rowQ}" fill="${qCol}" font-size="10.5" font-weight="600">Quotient</text>`;

    // Dividend D + appended r zeros inside bracket
    for (let j = 0; j < dividend.length; j++) {
      const isAppended = j >= crcD.length;
      svg += `<text x="${colX(j)}" y="${rowDiv}" text-anchor="middle" fill="${isAppended ? zeroCol : ink}" font-size="18" font-weight="700">${dividend[j]}</text>`;
    }
    // Small bracket cue for appended r zeros
    if (r > 0) {
      const z1 = colX(crcD.length) - 10;
      const z2 = colX(dividend.length - 1) + 10;
      svg += `<text x="${(z1 + z2) / 2}" y="${rowQ - 16}" text-anchor="middle" fill="${zeroCol}" font-size="9.5" font-weight="600">+${r} zeros</text>`;
    }

    // Staircase of XOR long-division steps
    for (let i = 0; i < limitSteps; i++) {
      const s = crcSteps[i];
      const isLast = i === limitSteps - 1;
      const winY = rowDiv + i * stepH;
      const xorY = winY + 24;
      const lineY = xorY + 8;
      const resY = lineY + 22;

      // Soft pencil highlight on active step
      if (isLast && !showFinal) {
        svg += `<rect x="${colX(i) - 24}" y="${winY - 17}" width="${crcG.length * colW + 34}" height="${stepH + 14}" rx="6" fill="${hiFill}"/>`;
      }

      // ⊕ operator left of divisor
      svg += `<text x="${colX(i) - 18}" y="${xorY}" text-anchor="middle" fill="${s.qBit === '1' ? divCol : muted}" font-size="14" font-weight="700">⊕</text>`;

      // Aligned XOR divisor bits
      for (let j = 0; j < s.divisor.length; j++) {
        svg += `<text x="${colX(i + j)}" y="${xorY}" text-anchor="middle" fill="${s.qBit === '1' ? divCol : muted}" font-size="17" font-weight="700">${s.divisor[j]}</text>`;
      }

      // Crisp horizontal XOR bar directly under these G.length columns
      const xBar1 = colX(i) - 13;
      const xBar2 = colX(i + s.divisor.length - 1) + 13;
      svg += `<line x1="${xBar1}" y1="${lineY}" x2="${xBar2}" y2="${lineY}" stroke="${barCol}" stroke-width="2" stroke-linecap="round"/>`;

      // Leading cancelled 0 (muted + light strike)
      const c0x = colX(i);
      svg += `<text x="${c0x}" y="${resY}" text-anchor="middle" fill="${muted}" font-size="15" opacity="0.45">0</text>`;
      svg += `<line x1="${c0x - 6}" y1="${resY - 1}" x2="${c0x + 6}" y2="${resY - 11}" stroke="${muted}" stroke-width="1.2" opacity="0.55"/>`;

      // Remaining r XOR result bits
      const remPart = s.xored.slice(1);
      const isFinalRemRow = i === crcSteps.length - 1;
      for (let j = 0; j < remPart.length; j++) {
        svg += `<text x="${colX(i + 1 + j)}" y="${resY}" text-anchor="middle" fill="${isFinalRemRow ? okCol : ink}" font-size="17.5" font-weight="700">${remPart[j]}</text>`;
      }

      // Bring-down arrow ↓ from dividend top row into next column!
      if (s.drop) {
        const dropCol = i + crcG.length;
        const dx = colX(dropCol);
        svg += `<line class="${isLast ? 'ink-draw' : ''}" x1="${dx}" y1="${rowDiv + 6}" x2="${dx}" y2="${resY - 17}" stroke="${zeroCol}" stroke-width="1.4" stroke-dasharray="4 3" marker-end="url(#crc-drop-arr)" opacity="${isLast ? 0.95 : 0.45}"/>`;
        svg += `<text x="${dx}" y="${resY}" text-anchor="middle" fill="${zeroCol}" font-size="17.5" font-weight="700">${s.drop}</text>`;
      }

      // Step annotation on the right margin
      svg += `<text x="${endX + 12}" y="${xorY}" fill="${muted}" font-size="10.5">Step ${i + 1} (q=${s.qBit})</text>`;
    }

    // Final Remainder R box + Transmitted Frame
    if (showFinal && crcSteps.length > 0) {
      const remStartCol = crcSteps.length;
      const rx1 = colX(remStartCol) - 14;
      const rx2 = colX(remStartCol + r - 1) + 14;
      const remY = rowDiv + crcSteps.length * stepH;
      svg += `<rect x="${rx1}" y="${remY - 18}" width="${rx2 - rx1}" height="28" rx="6" fill="${boxFill}" stroke="${okCol}" stroke-width="2"/>`;
      svg += `<text x="${rx2 + 12}" y="${remY}" fill="${okCol}" font-size="12" font-weight="700">← Remainder R = ${crcRem}</text>`;

      const footY = remY + 42;
      svg += `<rect x="24" y="${footY - 22}" width="${totalW - 48}" height="34" rx="8" fill="${boxFill}" stroke="${okCol}" stroke-width="1.6"/>`;
      svg += `<text x="${totalW / 2}" y="${footY}" text-anchor="middle" fill="${okCol}" font-size="14" font-weight="700">Transmitted Frame &lt;D, R&gt; = ${crcD} ${crcRem}</text>`;
    }

    svg += '</svg></div>';
    return svg;
  }

  function renderCRCDiy() {
    const panel = document.getElementById('crc-diy-panel');
    const status = document.getElementById('crc-status');
    if (!panel) return;
    if (crcMode !== 'diy') { panel.hidden = true; return; }
    panel.hidden = false;

    if (crcDiyIdx >= crcSteps.length) {
      panel.innerHTML = `<div style="color:var(--ok-bright); font-weight:700;">${isAr() ? `أبدعت! الباقي R = ${crcRem} والإطار المرسل = ${crcFrame}` : `Awesome! Remainder R = ${crcRem}, Transmitted Frame = ${crcFrame}`}</div>`;
      status.className = 'stage-status ok';
      status.textContent = isAr() ? 'جرّب زر «فحص المستقبِل» للتأكد أن باقي القسمة يساوي صفر!' : 'Click Receiver Check to verify remainder == 0!';
      return;
    }

    const s = crcSteps[crcDiyIdx];
    const expected = s.xored.slice(1); // r bits after dropping leading 0
    panel.innerHTML = `
      <div style="font-weight:600; margin-block-end:6px;">
        ${isAr() ? `الخطوة ${crcDiyIdx + 1} من ${crcSteps.length}: احسب ناتج XOR بين <code>${s.window}</code> و <code>${s.divisor}</code> (أدخل آخر ${expected.length} بتات):` : `Step ${crcDiyIdx + 1} of ${crcSteps.length}: Compute <code>${s.window} ⊕ ${s.divisor}</code> (enter the ${expected.length} remaining bits):`}
      </div>
      <div class="crc-bit-row">
        ${Array.from({ length: expected.length }).map((_, i) => `<input type="text" maxlength="1" class="bit-box" data-cbit="${i}" placeholder="?" />`).join('')}
        <button type="button" class="ctrl-btn primary" id="crc-diy-check">${isAr() ? 'تحقق من البتات' : 'Check Bits'}</button>
      </div>
    `;

    const boxes = panel.querySelectorAll('.bit-box');
    boxes.forEach((b, idx) => {
      b.addEventListener('input', () => {
        b.value = b.value.replace(/[^01]/g, '');
        if (b.value && boxes[idx + 1]) boxes[idx + 1].focus();
      });
    });

    panel.querySelector('#crc-diy-check').addEventListener('click', () => {
      let allOk = true;
      boxes.forEach((b, idx) => {
        const ok = b.value === expected[idx];
        b.classList.toggle('ok', ok);
        b.classList.toggle('bad', !ok);
        if (!ok) allOk = false;
      });
      if (allOk) {
        crcDiyIdx++;
        status.className = 'stage-status ok';
        status.textContent = isAr() ? 'صح عليك! ننتقل للخطوة التالية.' : 'Correct! Moving to the next step.';
        renderCRC();
      } else {
        status.className = 'stage-status err';
        status.textContent = isAr() ? 'راجع البتات الحمراء (تذكر: المتشابه = 0 والمختلف = 1).' : 'Check the red bits (remember: same = 0, different = 1).';
      }
    });
  }

  function renderCRC() {
    const board = document.getElementById('crc-board');
    const demoCtrls = document.getElementById('crc-demo-ctrls');
    const badge = document.getElementById('crc-step-badge');
    const status = document.getElementById('crc-status');
    const maxStep = crcSteps.length + 1;

    if (demoCtrls) demoCtrls.style.display = crcMode === 'demo' ? 'flex' : 'none';

    if (crcMode === 'demo') {
      const lim = Math.min(crcStep, crcSteps.length);
      const showFin = crcStep === maxStep;
      board.innerHTML = renderCRCBoard(lim, showFin);
      badge.textContent = `Step ${crcStep} / ${maxStep}`;
      document.getElementById('crc-prev').disabled = crcStep === 0;
      document.getElementById('crc-next').disabled = crcStep === maxStep;
      status.className = showFin ? 'stage-status ok' : 'stage-status';
      if (crcStep === 0) {
        status.textContent = isAr()
          ? `أضفنا r = ${crcG.length - 1} أصفار يمين D لنحصل على D·2^r = ${crcD + '0'.repeat(crcG.length - 1)}. اضغط «الخطوة التالية» لبدء القسمة.`
          : `Appended r = ${crcG.length - 1} zeros to D → D·2^r = ${crcD + '0'.repeat(crcG.length - 1)}. Click Next Step to divide.`;
      } else if (showFin) {
        status.textContent = isAr()
          ? `انتهت القسمة! الباقي R = ${crcRem} والإطار المرسل <D,R> = ${crcFrame}.`
          : `Division complete! Remainder R = ${crcRem}, Transmitted Frame <D,R> = ${crcFrame}.`;
      } else {
        const s = crcSteps[crcStep - 1];
        status.textContent = isAr()
          ? `الخطوة ${crcStep}: النافذة الحالية ${s.window} تبدأ بـ ${s.qBit}، فنعمل XOR مع ${s.divisor} والناتج ${s.xored}.`
          : `Step ${crcStep}: window ${s.window} starts with ${s.qBit}, so XOR with ${s.divisor} → ${s.xored}.`;
      }
    } else {
      board.innerHTML = renderCRCBoard(crcDiyIdx, crcDiyIdx >= crcSteps.length);
    }
    renderCRCDiy();
  }

  document.getElementById('crc-apply')?.addEventListener('click', () => {
    const dVal = document.getElementById('crc-in-d').value.trim();
    const gVal = document.getElementById('crc-in-g').value.trim();
    if (!/^[01]{3,10}$/.test(dVal) || !/^1[01]{2,5}$/.test(gVal)) {
      const st = document.getElementById('crc-status');
      st.className = 'stage-status err';
      st.textContent = isAr() ? 'أدخل بتات صحيحة (0 و 1 فقط؛ G يبدأ بـ 1 وطوله 3 إلى 6 بت).' : 'Enter valid binary strings (G must start with 1, length 3–6).';
      return;
    }
    crcD = dVal;
    crcG = gVal;
    buildCRC();
  });

  document.getElementById('crc-rand')?.addEventListener('click', () => {
    const len = 5 + Math.floor(Math.random() * 3);
    let d = '1';
    for (let i = 1; i < len; i++) d += Math.random() < 0.5 ? '0' : '1';
    const gens = ['1001', '1011', '1101'];
    crcD = d;
    crcG = gens[Math.floor(Math.random() * gens.length)];
    document.getElementById('crc-in-d').value = crcD;
    document.getElementById('crc-in-g').value = crcG;
    buildCRC();
  });

  document.getElementById('crc-rx-check')?.addEventListener('click', () => {
    // Divide transmitted frame <D,R> by G
    let cur = crcFrame.slice(0, crcG.length);
    for (let i = 0; i < crcD.length; i++) {
      const div = cur[0] === '1' ? crcG : '0'.repeat(crcG.length);
      const x = xorBits(cur, div);
      const drop = i + crcG.length < crcFrame.length ? crcFrame[i + crcG.length] : '';
      cur = x.slice(1) + drop;
    }
    const ok = /^0+$/.test(cur);
    const st = document.getElementById('crc-status');
    st.className = ok ? 'stage-status ok' : 'stage-status err';
    st.textContent = isAr()
      ? `فحص المستقبِل: قسمنا الإطار ${crcFrame} على ${crcG} → الباقي = ${cur} (${ok ? 'سليم 100% — لا يوجد خطأ!' : 'تم اكتشاف خطأ!'})`
      : `Receiver Check: ${crcFrame} mod ${crcG} → Remainder = ${cur} (${ok ? '0 → Valid frame!' : 'Non-zero → Error detected!'})`;
  });

  function stepCrcAuto() {
    if (!crcPlaying) return;
    const maxStep = crcSteps.length + 1;
    if (crcStep >= maxStep) { stopCrcPlay(); return; }
    crcStep++;
    renderCRC();
    crcTimer = setTimeout(crcStep < maxStep ? stepCrcAuto : stopCrcPlay, 950);
  }

  document.getElementById('crc-mode-demo')?.addEventListener('click', () => {
    stopCrcPlay(); crcMode = 'demo';
    document.getElementById('crc-mode-demo').classList.add('active');
    document.getElementById('crc-mode-diy').classList.remove('active');
    renderCRC();
  });
  document.getElementById('crc-mode-diy')?.addEventListener('click', () => {
    stopCrcPlay(); crcMode = 'diy';
    document.getElementById('crc-mode-diy').classList.add('active');
    document.getElementById('crc-mode-demo').classList.remove('active');
    renderCRC();
  });
  document.getElementById('crc-prev')?.addEventListener('click', () => { stopCrcPlay(); crcStep = Math.max(0, crcStep - 1); renderCRC(); });
  document.getElementById('crc-next')?.addEventListener('click', () => { stopCrcPlay(); crcStep = Math.min(crcSteps.length + 1, crcStep + 1); renderCRC(); });
  document.getElementById('crc-play')?.addEventListener('click', () => {
    if (crcPlaying) { stopCrcPlay(); return; }
    if (crcStep >= crcSteps.length + 1) { crcStep = 0; renderCRC(); }
    crcPlaying = true;
    const pb = document.getElementById('crc-play');
    if (pb) pb.innerHTML = `<span data-ar-only>⏸ إيقاف</span><span data-en-only>⏸ Pause</span>`;
    stepCrcAuto();
  });
  document.getElementById('crc-reset')?.addEventListener('click', () => { stopCrcPlay(); crcStep = 0; crcDiyIdx = 0; renderCRC(); });

  /* ==================== STAR SIMULATOR 2: MULTI-HOP PACKET TRANSIT ==================== */
  const NET = {
    A_IP: '111.111.111.111',
    A_MAC: '74-29-9C-E8-FF-55',
    R_L_IP: '111.111.111.110',
    R_L_MAC: 'E6-E9-00-17-BB-4B',
    R_R_IP: '222.222.222.220',
    R_R_MAC: '1A-23-F9-CD-06-9B',
    B_IP: '222.222.222.222',
    B_MAC: '49-BD-D2-C7-56-2A'
  };

  const HOP_STAGES = [
    {
      pktX: 110,
      srcIP: NET.A_IP, dstIP: NET.B_IP,
      srcMAC: NET.A_MAC, dstMAC: NET.R_L_MAC,
      ar: 'المرحلة 0 (عند Host A): ينشئ A حزمة IP (من A إلى B) ويغلفها بإطار MAC متجه للواجهة اليسرى للراوتر R1.',
      en: 'Stage 0 (At Host A): A creates IP datagram (A → B) and wraps it in a frame addressed to R1 left MAC.'
    },
    {
      pktX: 240,
      srcIP: NET.A_IP, dstIP: NET.B_IP,
      srcMAC: NET.A_MAC, dstMAC: NET.R_L_MAC,
      ar: 'القفزة 1 (A → R1): الإطار ينتقل عبر الشبكة الأولى (111.111.111/24) إلى الراوتر R1.',
      en: 'Hop 1 (A → R1): Frame travels across Subnet 1 to Router R1.'
    },
    {
      pktX: 370,
      srcIP: NET.A_IP, dstIP: NET.B_IP,
      srcMAC: NET.R_R_MAC, dstMAC: NET.B_MAC,
      ar: 'عند الراوتر R1: يفك R1 إطار MAC القديم، يقرأ Dst IP (ثابت!)، ويبني إطار MAC جديد من واجهته اليمنى إلى MAC الجهاز B (باستخدام ARP).',
      en: 'At Router R1: R1 strips old MAC frame, inspects fixed Dst IP, and creates a new MAC header from R1 right MAC to B MAC (via ARP).'
    },
    {
      pktX: 540,
      srcIP: NET.A_IP, dstIP: NET.B_IP,
      srcMAC: NET.R_R_MAC, dstMAC: NET.B_MAC,
      ar: 'القفزة 2 (R1 → B): وصل الإطار إلى Host B! لاحظ أن Src IP و Dst IP لم يتغيرا أبدا، بينما Src MAC و Dst MAC تغيرا عند R1.',
      en: 'Hop 2 (R1 → B): Frame arrives at Host B! Notice Src/Dst IP stayed 100% fixed while Src/Dst MAC were rewritten at R1.'
    }
  ];

  let hopMode = 'demo';
  let hopStep = 0;
  let hopCurX = 110;
  let hopRaf = null;
  let hopPlaying = false;
  let hopTimer = null;
  let hopSvgBuilt = false;

  function stopHopPlay() {
    hopPlaying = false;
    if (hopTimer) { clearTimeout(hopTimer); hopTimer = null; }
    const pb = document.getElementById('hop-play');
    if (pb) pb.innerHTML = `<span data-ar-only>▶ تشغيل</span><span data-en-only>▶ Play</span>`;
  }

  function ensureHopSVG() {
    const svg = document.getElementById('hop-svg');
    if (!svg || hopSvgBuilt) return;
    hopSvgBuilt = true;
    svg.innerHTML = `
      <defs>
        <marker id="hop-arr-1" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#f87171"/>
        </marker>
        <marker id="hop-arr-2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 0 1 L 9 5 L 0 9 z" fill="#34d399"/>
        </marker>
      </defs>
      <!-- Directional Links -->
      <line x1="150" y1="96" x2="320" y2="96" stroke="#f87171" stroke-width="3.5" marker-end="url(#hop-arr-1)"/>
      <line x1="418" y1="96" x2="585" y2="96" stroke="#34d399" stroke-width="3.5" marker-end="url(#hop-arr-2)"/>
      <text x="235" y="84" text-anchor="middle" fill="#f87171" font-size="10" font-family="ui-monospace, monospace">Subnet 1 (Hop 1 ⟶)</text>
      <text x="502" y="84" text-anchor="middle" fill="#34d399" font-size="10" font-family="ui-monospace, monospace">Subnet 2 (Hop 2 ⟶)</text>

      <!-- Host A -->
      <rect x="20" y="50" width="130" height="92" rx="10" fill="#172435" stroke="#60a5fa" stroke-width="2"/>
      <text x="85" y="73" text-anchor="middle" fill="#e6edf6" font-size="14" font-weight="700" font-family="ui-monospace, monospace">Host A</text>
      <text x="85" y="96" text-anchor="middle" fill="#fbbf24" font-size="10.5" font-family="ui-monospace, monospace">${NET.A_IP}</text>
      <text x="85" y="118" text-anchor="middle" fill="#f87171" font-size="9.5" font-family="ui-monospace, monospace">${NET.A_MAC}</text>

      <!-- Router R1 -->
      <circle id="hop-r1" cx="370" cy="96" r="44" fill="#3b2610" stroke="#fbbf24" stroke-width="2.4"/>
      <text x="370" y="101" text-anchor="middle" fill="#e6edf6" font-size="16" font-weight="700" font-family="ui-monospace, monospace">R1</text>
      <text x="275" y="58" text-anchor="middle" fill="#f87171" font-size="9.5" font-family="ui-monospace, monospace">L: ${NET.R_L_MAC}</text>
      <text x="465" y="58" text-anchor="middle" fill="#34d399" font-size="9.5" font-family="ui-monospace, monospace">R: ${NET.R_R_MAC}</text>

      <!-- Host B -->
      <rect id="hop-hb" x="590" y="50" width="130" height="92" rx="10" fill="#172435" stroke="#34d399" stroke-width="2"/>
      <text x="655" y="73" text-anchor="middle" fill="#e6edf6" font-size="14" font-weight="700" font-family="ui-monospace, monospace">Host B</text>
      <text x="655" y="96" text-anchor="middle" fill="#fbbf24" font-size="10.5" font-family="ui-monospace, monospace">${NET.B_IP}</text>
      <text x="655" y="118" text-anchor="middle" fill="#34d399" font-size="9.5" font-family="ui-monospace, monospace">${NET.B_MAC}</text>

      <!-- Smooth Gliding Frame + IP Capsule -->
      <g id="hop-pkt-grp" transform="translate(110, 176)">
        <rect id="hop-pkt-l2" x="-66" y="-22" width="132" height="44" rx="9" fill="#3b161b" stroke="#f87171" stroke-width="2"/>
        <text id="hop-pkt-l2-lbl" x="0" y="-7" text-anchor="middle" fill="#f87171" font-size="9" font-weight="700" font-family="ui-monospace, monospace">L2 MAC: A → R1-L</text>
        <rect x="-56" y="0" width="112" height="17" rx="4" fill="#3b2610" stroke="#fbbf24" stroke-width="1.2"/>
        <text x="0" y="12" text-anchor="middle" fill="#fbbf24" font-size="9" font-weight="700" font-family="ui-monospace, monospace">L3 IP: A → B (FIXED)</text>
      </g>
    `;
  }

  function renderHopSVG(animate = true) {
    ensureHopSVG();
    const grp = document.getElementById('hop-pkt-grp');
    const l2Rect = document.getElementById('hop-pkt-l2');
    const l2Lbl = document.getElementById('hop-pkt-l2-lbl');
    if (!grp) return;
    if (hopMode !== 'demo') {
      grp.setAttribute('visibility', 'hidden');
      return;
    }
    grp.setAttribute('visibility', 'visible');
    const st = HOP_STAGES[hopStep];
    const isHop2 = hopStep >= 2;
    if (l2Rect) {
      l2Rect.setAttribute('fill', isHop2 ? '#0d3a2f' : '#3b161b');
      l2Rect.setAttribute('stroke', isHop2 ? '#34d399' : '#f87171');
    }
    if (l2Lbl) {
      l2Lbl.setAttribute('fill', isHop2 ? '#34d399' : '#f87171');
      l2Lbl.textContent = isHop2 ? 'L2 MAC: R1-R → B' : 'L2 MAC: A → R1-L';
    }

    if (hopRaf) { cancelAnimationFrame(hopRaf); hopRaf = null; }
    const startX = hopCurX;
    const targetX = st.pktX;
    if (!animate || Math.abs(targetX - startX) < 1) {
      hopCurX = targetX;
      grp.setAttribute('transform', `translate(${targetX}, 176)`);
      return;
    }
    const t0 = performance.now();
    const dur = 640;
    const ease = u => 1 - Math.pow(1 - u, 3);
    const tick = now => {
      const raw = Math.min(1, (now - t0) / dur);
      const x = startX + (targetX - startX) * ease(raw);
      hopCurX = x;
      grp.setAttribute('transform', `translate(${x.toFixed(1)}, 176)`);
      if (raw < 1) {
        hopRaf = requestAnimationFrame(tick);
      } else {
        hopRaf = null;
        const pulseId = hopStep === 2 ? 'hop-r1' : (hopStep === 3 ? 'hop-hb' : null);
        if (pulseId) {
          const el = document.getElementById(pulseId);
          if (el) { el.classList.remove('svg-node-pulse'); void el.offsetWidth; el.classList.add('svg-node-pulse'); }
        }
      }
    };
    hopRaf = requestAnimationFrame(tick);
  }

  function renderHopDIY() {
    const panel = document.getElementById('hop-diy-panel');
    const status = document.getElementById('hop-status');
    if (!panel) return;
    if (hopMode !== 'diy') { panel.hidden = true; return; }
    panel.hidden = false;

    const ipOpts = [NET.A_IP, NET.B_IP, NET.R_L_IP, NET.R_R_IP];
    const macOpts = [NET.A_MAC, NET.R_L_MAC, NET.R_R_MAC, NET.B_MAC];
    const mkSel = (id, opts) =>
      `<select id="${id}" class="stage-input"><option value="">?</option>${opts.map(o => `<option value="${o}">${o}</option>`).join('')}</select>`;

    panel.innerHTML = `
      <div class="diy-hop-grid">
        <div class="diy-hop-card">
          <strong style="color:var(--l2-bright);">${isAr() ? 'القفزة 1: من Host A إلى Router R1' : 'Hop 1: Host A → Router R1'}</strong>
          <label>Src IP</label>${mkSel('h1-sip', ipOpts)}
          <label>Dst IP</label>${mkSel('h1-dip', ipOpts)}
          <label>Src MAC</label>${mkSel('h1-smac', macOpts)}
          <label>Dst MAC</label>${mkSel('h1-dmac', macOpts)}
        </div>
        <div class="diy-hop-card">
          <strong style="color:var(--ok-bright);">${isAr() ? 'القفزة 2: من Router R1 إلى Host B' : 'Hop 2: Router R1 → Host B'}</strong>
          <label>Src IP</label>${mkSel('h2-sip', ipOpts)}
          <label>Dst IP</label>${mkSel('h2-dip', ipOpts)}
          <label>Src MAC</label>${mkSel('h2-smac', macOpts)}
          <label>Dst MAC</label>${mkSel('h2-dmac', macOpts)}
        </div>
      </div>
      <div style="margin-block-start:12px;">
        <button type="button" class="ctrl-btn primary" id="hop-diy-check">${isAr() ? 'تحقق من القفزتين' : 'Verify Both Hops'}</button>
      </div>
    `;

    panel.querySelector('#hop-diy-check').addEventListener('click', () => {
      const answers = {
        'h1-sip': NET.A_IP, 'h1-dip': NET.B_IP, 'h1-smac': NET.A_MAC, 'h1-dmac': NET.R_L_MAC,
        'h2-sip': NET.A_IP, 'h2-dip': NET.B_IP, 'h2-smac': NET.R_R_MAC, 'h2-dmac': NET.B_MAC
      };
      let score = 0;
      Object.keys(answers).forEach(id => {
        const el = document.getElementById(id);
        const ok = el.value === answers[id];
        el.classList.toggle('sel-ok', ok);
        el.classList.toggle('sel-bad', !ok);
        if (ok) score++;
      });
      status.className = score === 8 ? 'stage-status ok' : 'stage-status err';
      status.textContent = score === 8
        ? (isAr() ? '8 / 8 — ممتاز! فهمت القاعدة الذهبية: الـ IP ثابت والـ MAC يتغير عند الراوتر.' : '8 / 8 — Perfect! IP stays fixed while MAC rewrites at R1.')
        : (isAr() ? `جبت ${score} من 8 — راجع الخانات الحمراء (تذكر: IP ثابت، والـ MAC خاص بالقفزة الحالية فقط).` : `Scored ${score} / 8 — check the red fields (IP is fixed; MAC is per-hop).`);
    });
  }

  function renderHop() {
    const demoCtrls = document.getElementById('hop-demo-ctrls');
    const pktBadge = document.getElementById('hop-pkt-badge');
    const stepBadge = document.getElementById('hop-step-badge');
    const status = document.getElementById('hop-status');
    const st = HOP_STAGES[hopStep];

    if (demoCtrls) demoCtrls.style.display = hopMode === 'demo' ? 'flex' : 'none';
    if (pktBadge) {
      pktBadge.style.display = hopMode === 'demo' ? 'grid' : 'none';
      pktBadge.innerHTML = `
        <div class="pkt-hdr l3-box">
          <div style="color:var(--l3-bright); font-weight:700; margin-block-end:4px;">L3 IP HEADER (FIXED)</div>
          <div>Src IP: <strong>${st.srcIP}</strong></div>
          <div>Dst IP: <strong>${st.dstIP}</strong></div>
        </div>
        <div class="pkt-hdr l2-box">
          <div style="color:var(--l2-bright); font-weight:700; margin-block-end:4px;">L2 MAC HEADER (REWRITES AT R1)</div>
          <div>Src MAC: <strong>${st.srcMAC}</strong></div>
          <div>Dst MAC: <strong>${st.dstMAC}</strong></div>
        </div>
      `;
    }

    if (hopMode === 'demo') {
      stepBadge.textContent = `Stage ${hopStep} / ${HOP_STAGES.length - 1}`;
      document.getElementById('hop-prev').disabled = hopStep === 0;
      document.getElementById('hop-next').disabled = hopStep === HOP_STAGES.length - 1;
      status.className = 'stage-status';
      status.textContent = isAr() ? st.ar : st.en;
    }

    renderHopSVG();
    renderHopDIY();
  }

  function stepHopAuto() {
    if (!hopPlaying) return;
    if (hopStep >= HOP_STAGES.length - 1) { stopHopPlay(); return; }
    hopStep++;
    renderHop();
    hopTimer = setTimeout(hopStep < HOP_STAGES.length - 1 ? stepHopAuto : stopHopPlay, 1200);
  }

  document.getElementById('hop-mode-demo')?.addEventListener('click', () => {
    stopHopPlay(); hopMode = 'demo';
    document.getElementById('hop-mode-demo').classList.add('active');
    document.getElementById('hop-mode-diy').classList.remove('active');
    renderHop();
  });
  document.getElementById('hop-mode-diy')?.addEventListener('click', () => {
    stopHopPlay(); hopMode = 'diy';
    document.getElementById('hop-mode-diy').classList.add('active');
    document.getElementById('hop-mode-demo').classList.remove('active');
    renderHop();
  });
  document.getElementById('hop-prev')?.addEventListener('click', () => { stopHopPlay(); hopStep = Math.max(0, hopStep - 1); renderHop(); });
  document.getElementById('hop-next')?.addEventListener('click', () => { stopHopPlay(); hopStep = Math.min(HOP_STAGES.length - 1, hopStep + 1); renderHop(); });
  document.getElementById('hop-play')?.addEventListener('click', () => {
    if (hopPlaying) { stopHopPlay(); return; }
    if (hopStep >= HOP_STAGES.length - 1) { hopStep = 0; renderHop(); }
    hopPlaying = true;
    const pb = document.getElementById('hop-play');
    if (pb) pb.innerHTML = `<span data-ar-only>⏸ إيقاف</span><span data-en-only>⏸ Pause</span>`;
    stepHopAuto();
  });
  document.getElementById('hop-reset')?.addEventListener('click', () => { stopHopPlay(); hopStep = 0; renderHop(); });

  /* Tooltips */
  const tipEl = document.getElementById('floating-tip');
  if (tipEl) {
    document.addEventListener('mouseover', e => {
      const t = e.target.closest('.term-tip');
      if (!t) return;
      tipEl.innerHTML = `<span class="tip-head">${t.textContent}</span>${isAr() ? t.dataset.tipAr : t.dataset.tipEn}`;
      tipEl.hidden = false;
      const r = t.getBoundingClientRect();
      tipEl.style.left = Math.min(window.innerWidth - 320, Math.max(10, r.left)) + 'px';
      tipEl.style.top = Math.max(10, r.bottom + 8) + 'px';
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest('.term-tip')) tipEl.hidden = true;
    });
  }

  /* MCQs */
  document.querySelectorAll('.mcq-card').forEach(card => {
    const ans = card.dataset.ans;
    const fb = card.querySelector('.mcq-fb');
    card.querySelectorAll('.mcq-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const ok = btn.dataset.opt === ans;
        card.querySelectorAll('.mcq-opt').forEach(b => {
          b.disabled = true;
          if (b.dataset.opt === ans) b.classList.add('is-ok');
          else if (b === btn) b.classList.add('is-bad');
        });
        fb.className = 'mcq-fb show ' + (ok ? 'ok' : 'bad');
        fb.textContent = ok
          ? (isAr() ? fb.dataset.okAr : fb.dataset.okEn)
          : (isAr() ? fb.dataset.badAr : fb.dataset.badEn);
      });
    });
  });

  window.addEventListener('net:lang', () => { renderCRC(); renderHop(); });
  window.addEventListener('net:theme', () => { renderCRC(); });
  buildCRC();
  renderHop();
})();
