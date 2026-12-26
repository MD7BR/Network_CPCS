/* ==========================================================================
   CPCS 371 · Chapter 04 Interactive Simulators
   1) Binary Longest Prefix Matching (LPM) Router (Demo + DIY)
   2) CIDR Subnetting & Host-Range Drill (Demo + DIY)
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

  /* ==================== SIM 1: BINARY LPM ROUTER ==================== */
  const LPM_TABLE = [
    { prefix: '110010000001011100010', iface: 0 },      // 21 bits
    { prefix: '110010000001011100011000', iface: 1 },   // 24 bits
    { prefix: '110010000001011100011', iface: 2 },      // 21 bits
    { prefix: '', iface: 3 }                            // otherwise
  ];

  const LPM_SAMPLES = [
    '11001000000101110001100010101010', // matches 1 (24) & 2 (21) -> winner 1
    '11001000000101110001011010100001', // matches 0 (21) -> winner 0
    '11001000000101110001110100110011', // matches 2 (21) -> winner 2
    '11001000000101110010000011110000', // matches 3 (otherwise) -> winner 3
    '11001000000101110001100000001111'  // matches 1 (24) & 2 (21) -> winner 1
  ];

  const fmt32 = s => s.replace(/(.{8})(?=.)/g, '$1 ');
  const fmtPrefixHtml = (p, showHl, isMatch) => {
    if (!p) return '<span class="bit-w">otherwise (default)</span>';
    const padded = p.padEnd(32, '*');
    let out = '';
    for (let i = 0; i < 32; i++) {
      if (i > 0 && i % 8 === 0) out += ' ';
      const ch = padded[i];
      if (ch === '*') out += '<span class="bit-w">*</span>';
      else if (showHl && isMatch) out += `<span class="bit-m">${ch}</span>`;
      else out += ch;
    }
    return out;
  };

  let lpmState = {
    mode: 'demo',
    ip: LPM_SAMPLES[0],
    revealed: false
  };

  function evaluateLpm(ip) {
    let bestIdx = 3;
    let bestLen = -1;
    const matches = LPM_TABLE.map((row, idx) => {
      const ok = row.prefix === '' ? true : ip.startsWith(row.prefix);
      if (ok && row.prefix.length > bestLen) {
        bestLen = row.prefix.length;
        bestIdx = idx;
      }
      return ok;
    });
    return { matches, bestIdx, bestLen };
  }

  function renderLpm() {
    const vp = document.getElementById('lpm-viewport');
    const st = document.getElementById('lpm-status');
    const demoCtrls = document.getElementById('lpm-demo-ctrls');
    if (!vp) return;

    demoCtrls.hidden = lpmState.mode !== 'demo';
    const res = evaluateLpm(lpmState.ip);
    const showHl = lpmState.mode === 'demo' && lpmState.revealed;

    let rowsHtml = LPM_TABLE.map((row, idx) => {
      const isMatch = res.matches[idx];
      const isWin = idx === res.bestIdx;
      const cls = showHl ? (isWin ? 'lpm-row is-winner' : (isMatch ? 'lpm-row is-match' : 'lpm-row')) : 'lpm-row';
      const pStr = fmtPrefixHtml(row.prefix, showHl, isMatch);
      const lenStr = row.prefix ? `/${row.prefix.length}` : '0';
      return `<tr class="${cls}"><td>${pStr}</td><td>${lenStr}</td><td><strong>Interface ${row.iface}</strong></td></tr>`;
    }).join('');

    let diyBtns = '';
    if (lpmState.mode === 'diy') {
      diyBtns = `
        <div class="iface-btns">
          ${[0, 1, 2, 3].map(i => `<button type="button" class="ctrl-btn" data-lpm-pick="${i}">Interface ${i}</button>`).join('')}
        </div>
      `;
    }

    vp.innerHTML = `
      <div class="lpm-ip-box">
        <span>Incoming Dest IP:</span>
        <span>${fmt32(lpmState.ip)}</span>
      </div>
      <table class="lpm-table">
        <thead><tr><th>Prefix Range</th><th>Match Bits</th><th>Link Interface</th></tr></thead>
        <tbody>${rowsHtml}</tbody>
      </table>
      ${diyBtns}
    `;

    if (lpmState.mode === 'diy') {
      vp.querySelectorAll('[data-lpm-pick]').forEach(btn => {
        btn.addEventListener('click', () => {
          const pick = parseInt(btn.dataset.lpmPick, 10);
          if (pick === res.bestIdx) {
            st.className = 'stage-status ok';
            st.textContent = t(
              `بطل! Interface ${res.bestIdx} هو الفائز بأطول بادئة مطابقة (${res.bestLen} بت).`,
              `Correct! Interface ${res.bestIdx} wins with the longest prefix match (${res.bestLen} bits).`
            );
          } else {
            st.className = 'stage-status err';
            st.textContent = t(
              'مو هذا المنفذ — قارن البتات من اليسار وشوف أي صف يطابق أطول عدد بتات!',
              'Not quite — compare bits from the left and pick the longest matching prefix!'
            );
          }
        });
      });
      st.className = 'stage-status';
      st.textContent = t('اختر منفذ الخرج (Interface 0–3) اللي يطابق أطول بادئة لعنوان الوجهة.', 'Click the output interface (0–3) with the longest matching prefix.');
    } else if (showHl) {
      st.className = 'stage-status ok';
      st.textContent = t(
        `الفائز هو Interface ${res.bestIdx} (طول البادئة المطابقة = ${res.bestLen} بت).`,
        `Winner: Interface ${res.bestIdx} (longest matching prefix = ${res.bestLen} bits).`
      );
    } else {
      st.className = 'stage-status';
      st.textContent = t('اضغط "أظهر المطابقة الفائزة" عشان تشوف أي صف يفوز بقاعدة LPM.', 'Click "Highlight Winner" to see which entry wins by LPM.');
    }
  }

  document.querySelectorAll('[data-lpm-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      lpmState.mode = btn.dataset.lpmMode;
      lpmState.revealed = false;
      document.querySelectorAll('[data-lpm-mode]').forEach(b => b.classList.toggle('active', b === btn));
      renderLpm();
    });
  });
  document.getElementById('lpm-match-btn')?.addEventListener('click', () => {
    lpmState.revealed = true;
    renderLpm();
  });
  document.getElementById('lpm-rand-btn')?.addEventListener('click', () => {
    const cur = lpmState.ip;
    let next = cur;
    while (next === cur) next = LPM_SAMPLES[Math.floor(Math.random() * LPM_SAMPLES.length)];
    lpmState.ip = next;
    lpmState.revealed = false;
    renderLpm();
  });

  /* ==================== SIM 2: PEN-AND-PAPER CIDR SUBNETTING WORKSHEET ==================== */
  let cidrState = {
    mode: 'demo',
    o1: 192, o2: 168, o3: 10, o4: 37, prefix: 26,
    step: 4, // 0=IP+cut, 1=Mask, 2=Network ID, 3=Broadcast ID, 4=Full Range Box
    revealed: false
  };

  const toBin8 = n => (n & 0xff).toString(2).padStart(8, '0');

  function binSumExplain(octetVal) {
    const bits = toBin8(octetVal);
    const weights = [128, 64, 32, 16, 8, 4, 2, 1];
    const terms = [];
    for (let i = 0; i < 8; i++) {
      if (bits[i] === '1') terms.push(weights[i]);
    }
    if (terms.length === 0) return `${bits}₂ = 0`;
    if (terms.length === 1) return `${bits}₂ = ${terms[0]}`;
    return `${bits}₂ = ${terms.join('+')} = ${octetVal}`;
  }

  function calcCidr(s) {
    const hostBits = 32 - s.prefix;
    const blockSize = Math.pow(2, hostBits);
    const netLast = Math.floor(s.o4 / blockSize) * blockSize;
    const bcastLast = netLast + blockSize - 1;
    const firstLast = netLast + 1;
    const lastLast = bcastLast - 1;
    const usable = blockSize - 2;
    const maskLast = (0xff << hostBits) & 0xff;
    const base = `${s.o1}.${s.o2}.${s.o3}.`;
    const ipBin32 = toBin8(s.o1) + toBin8(s.o2) + toBin8(s.o3) + toBin8(s.o4);
    const maskBin32 = '1'.repeat(s.prefix) + '0'.repeat(hostBits);
    const netBin32 = toBin8(s.o1) + toBin8(s.o2) + toBin8(s.o3) + toBin8(netLast);
    const bcastBin32 = toBin8(s.o1) + toBin8(s.o2) + toBin8(s.o3) + toBin8(bcastLast);
    return {
      cidr: `${base}${s.o4}/${s.prefix}`,
      ip: `${base}${s.o4}`,
      mask: `255.255.255.${maskLast}`,
      net: `${base}${netLast}`,
      bcast: `${base}${bcastLast}`,
      firstHost: `${base}${firstLast}`,
      lastHost: `${base}${lastLast}`,
      netLast, bcastLast, maskLast,
      usable, blockSize, hostBits,
      ipBin32, maskBin32, netBin32, bcastBin32
    };
  }

  function cidrBitX(i) {
    const oct = Math.floor(i / 8);
    return 108 + i * 15 + oct * 12;
  }

  function buildCidrPaperSVG(r, step) {
    const isPaper = document.documentElement.getAttribute('data-theme') === 'paper';
    const ink = isPaper ? '#1a2430' : '#e6edf6';
    const muted = isPaper ? '#5c6c7e' : '#8ea3bd';
    const netCol = isPaper ? '#0369a1' : '#38bdf8';
    const hostCol = isPaper ? '#b45309' : '#fbbf24';
    const okCol = isPaper ? '#047857' : '#34d399';
    const cutCol = isPaper ? '#b91c1c' : '#f87171';
    const barCol = isPaper ? '#1a2430' : '#cbd8e8';
    const boxFill = isPaper ? 'rgba(4,120,87,0.09)' : 'rgba(52,211,153,0.11)';
    const hostBg = isPaper ? 'rgba(180,83,9,0.08)' : 'rgba(251,191,36,0.08)';

    const h = step >= 4 ? 328 : (step >= 3 ? 268 : (step >= 2 ? 204 : (step >= 1 ? 140 : 102)));
    const cutX = cidrState.prefix < 32
      ? (cidrBitX(cidrState.prefix - 1) + cidrBitX(cidrState.prefix)) / 2
      : cidrBitX(31) + 10;
    const rightEnd = cidrBitX(31) + 14;
    const decX = rightEnd + 14;
    const totalW = 780;

    let svg = `<div class="exam-paper"><svg viewBox="0 0 ${totalW} ${h}" xmlns="http://www.w3.org/2000/svg" font-family="ui-monospace, 'IBM Plex Mono', monospace">
      <!-- Left red margin rule -->
      <line x1="94" y1="6" x2="94" y2="${h - 6}" stroke="rgba(220,38,38,0.32)" stroke-width="1.2"/>
      <!-- Shaded Host-Bits region -->
      <rect x="${cutX.toFixed(1)}" y="34" width="${(rightEnd - cutX).toFixed(1)}" height="${(step >= 4 ? 220 : h - 42)}" rx="4" fill="${hostBg}"/>
      <!-- Vertical /prefix cut line -->
      <line x1="${cutX.toFixed(1)}" y1="22" x2="${cutX.toFixed(1)}" y2="${(step >= 4 ? 258 : h - 8)}" stroke="${cutCol}" stroke-width="2" stroke-dasharray="5 3"/>
      <text x="${cutX.toFixed(1)}" y="16" text-anchor="middle" fill="${cutCol}" font-size="11" font-weight="700">/${cidrState.prefix} cut</text>
      <text x="${((cidrBitX(0) + cutX) / 2).toFixed(1)}" y="16" text-anchor="middle" fill="${netCol}" font-size="10" font-weight="700">← ${cidrState.prefix} Network Prefix Bits</text>
      <text x="${(rightEnd - cutX < 84 ? (cutX + 6) : ((cutX + rightEnd) / 2)).toFixed(1)}" y="30" text-anchor="${rightEnd - cutX < 84 ? 'start' : 'middle'}" fill="${hostCol}" font-size="9.5" font-weight="700">${r.hostBits} Host Bits →</text>
    `;

    // Place-value weights above Octet 4 (bits 24..31)
    const weights = [128, 64, 32, 16, 8, 4, 2, 1];
    for (let k = 0; k < 8; k++) {
      svg += `<text x="${cidrBitX(24 + k)}" y="48" text-anchor="middle" fill="${muted}" font-size="8.5">${weights[k]}</text>`;
    }
    // Octet headers for Octets 1-3
    svg += `<text x="${(cidrBitX(0) + cidrBitX(7)) / 2}" y="48" text-anchor="middle" fill="${muted}" font-size="9.5">Octet 1 (${cidrState.o1})</text>`;
    svg += `<text x="${(cidrBitX(8) + cidrBitX(15)) / 2}" y="48" text-anchor="middle" fill="${muted}" font-size="9.5">Octet 2 (${cidrState.o2})</text>`;
    svg += `<text x="${(cidrBitX(16) + cidrBitX(23)) / 2}" y="48" text-anchor="middle" fill="${muted}" font-size="9.5">Octet 3 (${cidrState.o3})</text>`;

    const drawBitRow = (y, label, lblCol, bin32, decText, mode) => {
      svg += `<text x="86" y="${y}" text-anchor="end" fill="${lblCol}" font-size="11" font-weight="700">${label}</text>`;
      for (let i = 0; i < 32; i++) {
        const x = cidrBitX(i);
        const isHost = i >= cidrState.prefix;
        let fill = ink;
        if (mode === 'mask') fill = isHost ? hostCol : netCol;
        else if (mode === 'net') fill = isHost ? okCol : ink;
        else if (mode === 'bcast') fill = isHost ? hostCol : ink;
        else if (mode === 'ip') fill = isHost ? hostCol : ink;
        svg += `<text x="${x}" y="${y}" text-anchor="middle" fill="${fill}" font-size="13.5" font-weight="${isHost ? '700' : '600'}">${bin32[i]}</text>`;
        if (i === 7 || i === 15 || i === 23) {
          svg += `<text x="${x + 13}" y="${y}" text-anchor="middle" fill="${muted}" font-size="13">.</text>`;
        }
      }
      svg += `<text x="${decX}" y="${y}" fill="${lblCol}" font-size="12" font-weight="700">${decText}</text>`;
    };

    // Row 1: IP Address
    drawBitRow(72, 'IP Addr', ink, r.ipBin32, r.ip, 'ip');
    svg += `<text x="${totalW - 14}" y="88" text-anchor="end" fill="${muted}" font-size="9.5">Octet 4: ${binSumExplain(cidrState.o4)}</text>`;

    // Row 2: Subnet Mask
    if (step >= 1) {
      drawBitRow(112, 'Mask /' + cidrState.prefix, netCol, r.maskBin32, r.mask, 'mask');
      svg += `<line x1="100" y1="126" x2="${totalW - 14}" y2="126" stroke="${barCol}" stroke-width="1.6"/>`;
    }

    // Row 3: Network ID (Host bits -> 0)
    if (step >= 2) {
      drawBitRow(152, 'Network ID', okCol, r.netBin32, r.net, 'net');
      svg += `<text x="${totalW - 14}" y="170" text-anchor="end" fill="${okCol}" font-size="10" font-weight="600">Host→0 · Octet 4: ${binSumExplain(r.netLast)}</text>`;
    }

    // Row 4: Broadcast ID (Host bits -> 1)
    if (step >= 3) {
      drawBitRow(206, 'Broadcast', hostCol, r.bcastBin32, r.bcast, 'bcast');
      svg += `<text x="${totalW - 14}" y="224" text-anchor="end" fill="${hostCol}" font-size="10" font-weight="600">Host→1 · Octet 4: ${binSumExplain(r.bcastLast)}</text>`;
    }

    // Row 5: Boxed Exam Summary (First/Last Usable + Count)
    if (step >= 4) {
      svg += `<rect x="102" y="254" width="${totalW - 118}" height="58" rx="8" fill="${boxFill}" stroke="${okCol}" stroke-width="1.8"/>`;
      svg += `<text x="118" y="276" fill="${okCol}" font-size="12" font-weight="700">First Usable: ${r.firstHost}   |   Last Usable: ${r.lastHost}</text>`;
      svg += `<text x="118" y="298" fill="${ink}" font-size="11.5" font-weight="600">Block Size = 2^${r.hostBits} = ${r.blockSize}   ·   Usable Hosts = 2^${r.hostBits} − 2 = ${r.usable}</text>`;
    }

    svg += '</svg></div>';
    return svg;
  }

  function randomCidr() {
    const prefixes = [24, 25, 26, 27, 28, 29, 30];
    cidrState.o1 = [192, 172, 10][Math.floor(Math.random() * 3)];
    cidrState.o2 = cidrState.o1 === 192 ? 168 : (16 + Math.floor(Math.random() * 40));
    cidrState.o3 = 1 + Math.floor(Math.random() * 200);
    cidrState.o4 = 1 + Math.floor(Math.random() * 253);
    cidrState.prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    cidrState.step = cidrState.mode === 'demo' ? 4 : 0;
    cidrState.revealed = false;
    renderCidr();
  }

  function renderCidr() {
    const vp = document.getElementById('cidr-viewport');
    const st = document.getElementById('cidr-status');
    const demoCtrls = document.getElementById('cidr-demo-ctrls');
    const diyCtrls = document.getElementById('cidr-diy-ctrls');
    if (!vp) return;

    if (demoCtrls) demoCtrls.hidden = cidrState.mode !== 'demo';
    if (diyCtrls) diyCtrls.hidden = cidrState.mode !== 'diy';
    const r = calcCidr(cidrState);

    if (cidrState.mode === 'demo') {
      vp.innerHTML = `
        <div class="lpm-ip-box"><span>CIDR Block:</span><span>${r.cidr}</span></div>
        ${buildCidrPaperSVG(r, cidrState.step)}
      `;
      const stepMsgs = [
        t(`الخطوة 0: حوّلنا العنوان ${r.ip} إلى 32 بت ورسمنا خط القص عند /${cidrState.prefix}. اضغط «الخطوة التالية» لإظهار قناع الشبكة.`, `Step 0: Converted ${r.ip} to 32 bits and drew the /${cidrState.prefix} boundary. Click "Next Step" for the Subnet Mask.`),
        t(`الخطوة 1 (قناع الشبكة): أول ${cidrState.prefix} بت = 1 (الشبكة) وآخر ${r.hostBits} بت = 0 (الأجهزة) → القناع ${r.mask}.`, `Step 1 (Subnet Mask): First ${cidrState.prefix} bits = 1 (network), last ${r.hostBits} bits = 0 (host) → ${r.mask}.`),
        t(`الخطوة 2 (عنوان الشبكة): نثبّت بتات الشبكة ونصفّر كل بتات الأجهزة (${r.hostBits} أصفار) → Network ID = ${r.net}.`, `Step 2 (Network ID): Keep prefix bits and set all ${r.hostBits} host bits to 0 → Network ID = ${r.net}.`),
        t(`الخطوة 3 (عنوان البث): نثبّت بتات الشبكة ونخلي كل بتات الأجهزة = 1 → Broadcast ID = ${r.bcast}.`, `Step 3 (Broadcast ID): Keep prefix bits and set all ${r.hostBits} host bits to 1 → Broadcast = ${r.bcast}.`),
        t(`الخطوة 4 (النتيجة الكاملة): أول جهاز ${r.firstHost}، آخر جهاز ${r.lastHost}، وعدد الأجهزة المتاحة = 2^${r.hostBits} - 2 = ${r.usable}.`, `Step 4 (Complete): First usable ${r.firstHost}, last usable ${r.lastHost}, usable hosts = 2^${r.hostBits} − 2 = ${r.usable}.`)
      ];
      st.className = 'stage-status' + (cidrState.step === 4 ? ' ok' : '');
      st.textContent = stepMsgs[cidrState.step];
    } else {
      const paperStep = cidrState.revealed ? 4 : 1;
      vp.innerHTML = `
        <div class="lpm-ip-box"><span>Target CIDR Block:</span><span>${r.cidr}</span></div>
        ${buildCidrPaperSVG(r, paperStep)}
        <div class="cidr-box" style="margin-block-start:12px;">
          <div class="cidr-card">
            <div class="lbl">Network Address</div>
            <input type="text" class="stage-input" id="cidr-in-net" placeholder="?" />
          </div>
          <div class="cidr-card">
            <div class="lbl">Broadcast Address</div>
            <input type="text" class="stage-input" id="cidr-in-bcast" placeholder="?" />
          </div>
          <div class="cidr-card">
            <div class="lbl">Usable Host Count</div>
            <input type="number" class="stage-input" id="cidr-in-hosts" placeholder="?" />
          </div>
        </div>
      `;
      st.className = 'stage-status';
      st.textContent = t('استخدم ورقة البتات فوق لحساب عنوان الشبكة والـ Broadcast وعدد الأجهزة المتاحة ثم اضغط تحقق.', 'Use the 32-bit boundary sheet above to compute Network ID, Broadcast, and Usable Hosts, then click Check.');
    }
  }

  document.querySelectorAll('[data-cidr-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      cidrState.mode = btn.dataset.cidrMode;
      cidrState.revealed = false;
      if (cidrState.mode === 'demo') cidrState.step = 4;
      document.querySelectorAll('[data-cidr-mode]').forEach(b => b.classList.toggle('active', b === btn));
      renderCidr();
    });
  });
  document.getElementById('cidr-step-btn')?.addEventListener('click', () => {
    cidrState.step = (cidrState.step + 1) % 5;
    renderCidr();
  });
  document.getElementById('cidr-all-btn')?.addEventListener('click', () => {
    cidrState.step = 4;
    renderCidr();
  });
  document.getElementById('cidr-reset-btn')?.addEventListener('click', () => {
    cidrState.step = 0;
    renderCidr();
  });
  document.getElementById('cidr-rand-btn')?.addEventListener('click', randomCidr);
  document.getElementById('cidr-reveal-btn')?.addEventListener('click', () => {
    cidrState.revealed = true;
    renderCidr();
  });
  document.getElementById('cidr-check-btn')?.addEventListener('click', () => {
    const r = calcCidr(cidrState);
    const uNet = (document.getElementById('cidr-in-net')?.value || '').trim();
    const uBcast = (document.getElementById('cidr-in-bcast')?.value || '').trim();
    const uHosts = parseInt(document.getElementById('cidr-in-hosts')?.value, 10);
    const st = document.getElementById('cidr-status');
    if (uNet === r.net && uBcast === r.bcast && uHosts === r.usable) {
      cidrState.revealed = true;
      renderCidr();
      st.className = 'stage-status ok';
      st.textContent = t('ممتاز! تقسيم الـ CIDR صحيح 100%.', 'Spot on! Your CIDR subnetting answers are 100% correct.');
    } else {
      st.className = 'stage-status err';
      st.textContent = t(
        `فيه خانة غلط — تذكر حجم البلوك = 2^(32-${cidrState.prefix}) = ${r.blockSize}، والأجهزة المتاحة = البلوك - 2.`,
        `Check again — block size is 2^(32-${cidrState.prefix}) = ${r.blockSize}, and usable hosts = block size - 2.`
      );
    }
  });

  window.addEventListener('net:lang', () => { renderLpm(); renderCidr(); });
  window.addEventListener('net:theme', () => { renderCidr(); });
  renderLpm();
  renderCidr();
})();
