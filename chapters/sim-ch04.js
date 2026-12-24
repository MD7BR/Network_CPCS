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
  const fmtPrefix = p => {
    if (!p) return 'otherwise (default)';
    const padded = p.padEnd(32, '*');
    return fmt32(padded);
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
      const pStr = fmtPrefix(row.prefix);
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

  /* ==================== SIM 2: CIDR SUBNETTING DRILL ==================== */
  let cidrState = {
    mode: 'demo',
    o1: 192, o2: 168, o3: 10, o4: 37, prefix: 26,
    revealed: false
  };

  function calcCidr(s) {
    const hostBits = 32 - s.prefix;
    const blockSize = Math.pow(2, hostBits);
    const netLast = Math.floor(s.o4 / blockSize) * blockSize;
    const bcastLast = netLast + blockSize - 1;
    const usable = blockSize - 2;
    const base = `${s.o1}.${s.o2}.${s.o3}.`;
    return {
      cidr: `${base}${s.o4}/${s.prefix}`,
      net: `${base}${netLast}`,
      bcast: `${base}${bcastLast}`,
      usable,
      blockSize
    };
  }

  function randomCidr() {
    const prefixes = [24, 25, 26, 27, 28, 29, 30];
    cidrState.o1 = [192, 172, 10][Math.floor(Math.random() * 3)];
    cidrState.o2 = cidrState.o1 === 192 ? 168 : (16 + Math.floor(Math.random() * 40));
    cidrState.o3 = 1 + Math.floor(Math.random() * 200);
    cidrState.o4 = 1 + Math.floor(Math.random() * 253);
    cidrState.prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    cidrState.revealed = false;
    renderCidr();
  }

  function renderCidr() {
    const vp = document.getElementById('cidr-viewport');
    const st = document.getElementById('cidr-status');
    const diyCtrls = document.getElementById('cidr-diy-ctrls');
    if (!vp) return;

    diyCtrls.hidden = cidrState.mode !== 'diy';
    const r = calcCidr(cidrState);

    if (cidrState.mode === 'demo') {
      vp.innerHTML = `
        <div class="lpm-ip-box"><span>CIDR Block:</span><span>${r.cidr}</span></div>
        <div class="cidr-box">
          <div class="cidr-card"><div class="lbl">Network Address</div><div class="val">${r.net}</div></div>
          <div class="cidr-card"><div class="lbl">Broadcast Address</div><div class="val">${r.bcast}</div></div>
          <div class="cidr-card"><div class="lbl">Usable Hosts (2^(32-${cidrState.prefix}) - 2)</div><div class="val">${r.usable}</div></div>
        </div>
      `;
      st.className = 'stage-status ok';
      st.textContent = t(
        `حجم البلوك = ${r.blockSize} عنوان؛ عنوان الشبكة يبدأ من مضاعفات ${r.blockSize} وهو ${r.net} وينتهي بالـ Broadcast ${r.bcast}.`,
        `Block size = ${r.blockSize}; network starts at multiple of ${r.blockSize} (${r.net}) and ends at broadcast ${r.bcast}.`
      );
    } else {
      vp.innerHTML = `
        <div class="lpm-ip-box"><span>Target CIDR Block:</span><span>${r.cidr}</span></div>
        <div class="cidr-box">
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
        ${cidrState.revealed ? `<div style="margin-block-start:10px; font-family:var(--font-mono); color:var(--ok-bright);">Solution → Net: ${r.net} | Broadcast: ${r.bcast} | Usable: ${r.usable}</div>` : ''}
      `;
      st.className = 'stage-status';
      st.textContent = t('احسب عنوان الشبكة والـ Broadcast وعدد الأجهزة المتاحة ثم اضغط تحقق.', 'Compute Network Address, Broadcast Address, and Usable Hosts, then click Check.');
    }
  }

  document.querySelectorAll('[data-cidr-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      cidrState.mode = btn.dataset.cidrMode;
      cidrState.revealed = false;
      document.querySelectorAll('[data-cidr-mode]').forEach(b => b.classList.toggle('active', b === btn));
      renderCidr();
    });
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
  renderLpm();
  renderCidr();
})();
