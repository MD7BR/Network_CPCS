/* ==========================================================================
   CPCS 371 — Chapter 08: Hand-Solved RSA Workbench + Tooltips + MCQs
   ========================================================================== */
(function () {
  'use strict';

  const isAr = () => (document.documentElement.getAttribute('data-lang') || 'ar') === 'ar';

  /* -------------------- Math Helpers -------------------- */
  function isPrime(num) {
    if (!Number.isInteger(num) || num < 2) return false;
    for (let i = 2; i * i <= num; i++) {
      if (num % i === 0) return false;
    }
    return true;
  }

  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b !== 0) {
      const t = b;
      b = a % b;
      a = t;
    }
    return a;
  }

  function modInverse(e, phi) {
    let t = 0, newT = 1;
    let r = phi, newR = ((e % phi) + phi) % phi;
    while (newR !== 0) {
      const q = Math.floor(r / newR);
      [t, newT] = [newT, t - q * newT];
      [r, newR] = [newR, r - q * newR];
    }
    if (r > 1) return null;
    if (t < 0) t += phi;
    return t;
  }

  function modPow(base, exp, mod) {
    let b = BigInt(((base % mod) + mod) % mod);
    let e = BigInt(exp);
    let m = BigInt(mod);
    let res = 1n;
    while (e > 0n) {
      if (e & 1n) res = (res * b) % m;
      b = (b * b) % m;
      e >>= 1n;
    }
    return Number(res);
  }

  function modPowTrace(base, exp, mod) {
    const bin = exp.toString(2);
    const b0 = ((base % mod) + mod) % mod;
    const powers = [];
    let cur = b0;
    let pw = 1;
    while (pw <= exp) {
      if (pw === 1) {
        powers.push({ pw, val: cur, prev: base, raw: base, expr: `${base}^1 mod ${mod} = ${cur}` });
      } else {
        const prev = powers[powers.length - 1].val;
        const sq = prev * prev;
        cur = sq % mod;
        powers.push({ pw, val: cur, prev, raw: sq, expr: `${base}^${pw} ≡ ${prev}² = ${sq} ≡ ${cur} (mod ${mod})` });
      }
      pw *= 2;
    }
    const chosen = powers.filter(item => (exp & item.pw) !== 0).reverse();
    const decomp = chosen.map(c => c.pw).join(' + ');
    let acc = chosen[0].val;
    const combineParts = [`${chosen[0].val}`];
    const multNotes = [];
    for (let i = 1; i < chosen.length; i++) {
      const prod = acc * chosen[i].val;
      const q = Math.floor(prod / mod);
      const next = prod % mod;
      multNotes.push(`${acc} × ${chosen[i].val} = ${prod}  →  ${prod} − (${q} × ${mod}) = ${next}`);
      acc = next;
      combineParts.push(`${chosen[i].val}`);
    }
    return { bin, powers, chosen, decomp, combineParts, multNotes, result: acc };
  }

  function buildRsaPaperSVG(st) {
    const isPaper = document.documentElement.getAttribute('data-theme') === 'paper';
    const ink = isPaper ? '#1a2430' : '#e6edf6';
    const muted = isPaper ? '#5c6c7e' : '#8ea3bd';
    const acc = isPaper ? '#0369a1' : '#38bdf8';
    const okCol = isPaper ? '#047857' : '#34d399';
    const warnCol = isPaper ? '#b45309' : '#fbbf24';
    const boxFill = isPaper ? 'rgba(4,120,87,0.09)' : 'rgba(52,211,153,0.11)';

    const lines = [];
    lines.push({ text: `RSA Hand-Calculation Sheet  ·  p = ${st.p},  q = ${st.q},  e = ${st.e},  m = ${st.m}`, col: acc, bold: true, size: 13 });

    if (st.step === 0) {
      lines.push({ text: 'Click "Next Step" or "Show All Steps" to trace every calculation on paper.', col: muted, size: 12 });
    }
    if (st.step >= 1) {
      lines.push({ text: `1) Modulus:  n = p × q = ${st.p} × ${st.q} = ${st.n}`, col: ink, bold: true });
    }
    if (st.step >= 2) {
      lines.push({ text: `2) Totient:  φ(n) = (p − 1)(q − 1) = (${st.p} − 1)(${st.q} − 1) = ${st.p - 1} × ${st.q - 1} = ${st.phi}`, col: ink, bold: true });
    }
    if (st.step >= 3) {
      const kWin = Math.floor((st.e * st.d) / st.phi);
      lines.push({ text: `3) Find Private Key d:  d = (k × ${st.phi} + 1) ÷ ${st.e}   (try k = 1, 2, 3... for a whole integer!)`, col: acc, bold: true });
      if (kWin <= 5) {
        for (let kTry = 1; kTry <= kWin; kTry++) {
          const num = kTry * st.phi + 1;
          if (kTry === kWin) {
            lines.push({ text: `   k = ${kTry}:  (${kTry} × ${st.phi} + 1) ÷ ${st.e} = ${num} ÷ ${st.e} = ${st.d}  ✓ WHOLE INTEGER!  →  d = ${st.d}`, col: okCol, bold: true });
          } else {
            lines.push({ text: `   k = ${kTry}:  (${kTry} × ${st.phi} + 1) ÷ ${st.e} = ${num} ÷ ${st.e} = ${(num / st.e).toFixed(2)}  (decimal — skip)`, col: muted });
          }
        }
      } else {
        for (let kTry = 1; kTry <= 4; kTry++) {
          const num = kTry * st.phi + 1;
          lines.push({ text: `   k = ${kTry}:  (${kTry} × ${st.phi} + 1) ÷ ${st.e} = ${num} ÷ ${st.e} = ${(num / st.e).toFixed(2)}  (decimal — skip)`, col: muted });
        }
        const num = kWin * st.phi + 1;
        lines.push({ text: `   ... k = ${kWin}:  (${kWin} × ${st.phi} + 1) ÷ ${st.e} = ${num} ÷ ${st.e} = ${st.d}  ✓ WHOLE INTEGER! (Casio MODE 7 finds this in 3s!)`, col: okCol, bold: true });
      }
    }
    if (st.step >= 4) {
      const enc = modPowTrace(st.m, st.e, st.n);
      const rawPow = Math.pow(st.m, st.e);
      lines.push({ text: `4) Encrypt  c = ${st.m}^${st.e} mod ${st.n}   (reminder: "mod ${st.n}" = remainder after dividing by ${st.n})`, col: warnCol, bold: true });
      if (rawPow < 1e9) {
        const qD = Math.floor(rawPow / st.n);
        lines.push({ text: `   Casio Direct:  ${st.m}^${st.e} = ${rawPow}  →  ${rawPow} ÷ ${st.n} = ${qD} remainder ${st.c}  (${rawPow} − ${qD}×${st.n} = ${st.c})`, col: okCol });
      }
      lines.push({ text: `   By Hand (split exponent ${st.e} = ${enc.decomp} so numbers stay small):`, col: muted });
      enc.powers.forEach(p => {
        const mark = (st.e & p.pw) ? '  ◀ use' : '';
        const q = Math.floor(p.raw / st.n);
        const detail = p.pw === 1 ? `${st.m}^1 = ${p.val}` : `${st.m}^${p.pw} = ${p.prev}² = ${p.raw}  →  ${p.raw} − (${q} × ${st.n}) = ${p.val}`;
        lines.push({ text: `   • ${detail}${mark}`, col: (st.e & p.pw) ? ink : muted });
      });
      enc.multNotes.forEach(note => {
        lines.push({ text: `   ⇒ Combine: ${note}`, col: okCol });
      });
      lines.push({ text: `   ⇒ Ciphertext c = ${st.c}`, col: okCol, bold: true });
    }
    if (st.step >= 5) {
      const dec = modPowTrace(st.c, st.d, st.n);
      const rawPow = Math.pow(st.c, st.d);
      lines.push({ text: `5) Decrypt  m = ${st.c}^${st.d} mod ${st.n}   (reminder: "mod ${st.n}" = remainder after dividing by ${st.n})`, col: acc, bold: true });
      if (rawPow < 1e9) {
        const qD = Math.floor(rawPow / st.n);
        lines.push({ text: `   Casio Direct:  ${st.c}^${st.d} = ${rawPow}  →  ${rawPow} ÷ ${st.n} = ${qD} remainder ${st.mDec}`, col: okCol });
      }
      lines.push({ text: `   By Hand (split exponent ${st.d} = ${dec.decomp} so numbers stay small):`, col: muted });
      dec.powers.forEach(p => {
        const mark = (st.d & p.pw) ? '  ◀ use' : '';
        const q = Math.floor(p.raw / st.n);
        const detail = p.pw === 1 ? `${st.c}^1 = ${p.val}` : `${st.c}^${p.pw} = ${p.prev}² = ${p.raw}  →  ${p.raw} − (${q} × ${st.n}) = ${p.val}`;
        lines.push({ text: `   • ${detail}${mark}`, col: (st.d & p.pw) ? ink : muted });
      });
      dec.multNotes.forEach(note => {
        lines.push({ text: `   ⇒ Combine: ${note}`, col: okCol });
      });
      lines.push({ text: `   ⇒ Recovered Plaintext m = ${st.mDec}  ✓ (Matches original m = ${st.m}!)`, col: okCol, bold: true, box: true });
    }

    const rowH = 24;
    const totalH = 22 + lines.length * rowH + 14;
    const totalW = 820;
    let svg = `<div class="exam-paper"><svg viewBox="0 0 ${totalW} ${totalH}" xmlns="http://www.w3.org/2000/svg" font-family="ui-monospace, 'IBM Plex Mono', monospace">
      <line x1="28" y1="6" x2="28" y2="${totalH - 6}" stroke="rgba(220,38,38,0.32)" stroke-width="1.2"/>`;
    lines.forEach((ln, idx) => {
      const y = 26 + idx * rowH;
      if (ln.box) {
        svg += `<rect x="38" y="${y - 16}" width="${totalW - 52}" height="24" rx="6" fill="${boxFill}" stroke="${okCol}" stroke-width="1.6"/>`;
      }
      svg += `<text x="42" y="${y}" fill="${ln.col}" font-size="${ln.size || 12}" font-weight="${ln.bold ? '700' : '500'}">${ln.text}</text>`;
    });
    svg += '</svg></div>';
    return svg;
  }

  /* Exam-friendly small prime presets */
  const PRESETS = [
    { p: 5, q: 7, e: 5, m: 12 },
    { p: 3, q: 11, e: 7, m: 5 },
    { p: 3, q: 11, e: 3, m: 9 },
    { p: 5, q: 11, e: 3, m: 14 },
    { p: 5, q: 11, e: 7, m: 19 },
    { p: 7, q: 11, e: 13, m: 8 },
    { p: 7, q: 13, e: 5, m: 10 },
    { p: 5, q: 13, e: 7, m: 11 },
    { p: 3, q: 17, e: 5, m: 15 },
    { p: 11, q: 13, e: 7, m: 9 }
  ];

  /* -------------------- State -------------------- */
  const state = {
    p: 5,
    q: 7,
    e: 5,
    m: 12,
    n: 35,
    phi: 24,
    d: 5,
    dAlt: 29,
    c: 17,
    mDec: 12,
    step: 0,
    mode: 'demo'
  };

  /* -------------------- DOM Refs -------------------- */
  const elP = document.getElementById('rsa-p');
  const elQ = document.getElementById('rsa-q');
  const elE = document.getElementById('rsa-e');
  const elM = document.getElementById('rsa-m');
  const elStatus = document.getElementById('rsa-status');

  const btnDemo = document.getElementById('rsa-mode-demo');
  const btnDiy = document.getElementById('rsa-mode-diy');
  const panelDemo = document.getElementById('rsa-demo-panel');
  const panelDiy = document.getElementById('rsa-diy-panel');

  const s1 = document.getElementById('rsa-s1');
  const s2 = document.getElementById('rsa-s2');
  const s3 = document.getElementById('rsa-s3');
  const s4 = document.getElementById('rsa-s4');
  const s5 = document.getElementById('rsa-s5');
  const pubPill = document.getElementById('rsa-pub-pill');
  const privPill = document.getElementById('rsa-priv-pill');

  function setStatus(htmlAr, htmlEn, tone) {
    if (!elStatus) return;
    elStatus.className = 'stage-status' + (tone ? ' ' + tone : '');
    elStatus.innerHTML = isAr() ? htmlAr : htmlEn;
  }

  function computeRSA(p, q, e, m) {
    if (!isPrime(p) || !isPrime(q) || p === q) {
      setStatus(
        'تأكد إن <bdi dir="ltr">p</bdi> و <bdi dir="ltr">q</bdi> عددين أوليين مختلفين (مثلا 5 و 7).',
        'Make sure p and q are two distinct prime numbers (e.g., 5 and 7).',
        'err'
      );
      return false;
    }
    const n = p * q;
    const phi = (p - 1) * (q - 1);
    if (!Number.isInteger(e) || e <= 1 || e >= phi || gcd(e, phi) !== 1) {
      setStatus(
        'لازم <bdi dir="ltr">e</bdi> يكون أكبر من 1 وأصغر من <bdi dir="ltr">φ(n) = ' + phi + '</bdi> و <bdi dir="ltr">gcd(e, ' + phi + ') = 1</bdi>.',
        'Exponent e must satisfy 1 < e < φ(n) (' + phi + ') and gcd(e, ' + phi + ') = 1.',
        'err'
      );
      return false;
    }
    if (!Number.isInteger(m) || m < 1 || m >= n) {
      setStatus(
        'لازم الرسالة <bdi dir="ltr">m</bdi> تكون عدد صحيح أصغر من <bdi dir="ltr">n = ' + n + '</bdi>.',
        'Plaintext message m must be an integer with 1 <= m < n (' + n + ').',
        'err'
      );
      return false;
    }

    const d = modInverse(e, phi);
    const dAlt = d + phi;
    const c = modPow(m, e, n);
    const mDec = modPow(c, d, n);

    Object.assign(state, { p, q, e, m, n, phi, d, dAlt, c, mDec, step: 0 });
    clearDiy();
    renderDemo();
    return true;
  }

  function renderDemo() {
    const cards = document.querySelectorAll('#rsa-steps-grid .rsa-step-card');
    cards.forEach(card => {
      const idx = Number(card.dataset.step);
      card.classList.remove('is-active', 'is-done');
      if (idx < state.step) card.classList.add('is-done');
      else if (idx === state.step) card.classList.add('is-active');
    });

    s1.textContent = state.step >= 1 ? `${state.p} × ${state.q} = ${state.n}` : '—';
    s2.textContent = state.step >= 2 ? `(${state.p}-1)(${state.q}-1) = ${state.phi}` : '—';
    s3.textContent = state.step >= 3
      ? (state.p === 5 && state.q === 7 && state.e === 5
        ? `d = ${state.d} (or ${state.dAlt})`
        : `d = ${state.d} (${state.e}×${state.d} mod ${state.phi} = 1)`)
      : '—';
    s4.textContent = state.step >= 4 ? `${state.m}^${state.e} mod ${state.n} = ${state.c}` : '—';
    s5.textContent = state.step >= 5 ? `${state.c}^${state.d} mod ${state.n} = ${state.mDec}` : '—';

    pubPill.textContent = state.step >= 1 ? `Public (n, e): (${state.n}, ${state.e})` : 'Public (n, e): —';
    privPill.textContent = state.step >= 3 ? `Private (n, d): (${state.n}, ${state.d})` : 'Private (n, d): —';

    const paperWrap = document.getElementById('rsa-paper-wrap');
    if (paperWrap) paperWrap.innerHTML = buildRsaPaperSVG(state);

    const msgs = [
      [
        `جاهز للمثال <bdi dir="ltr">p=${state.p}, q=${state.q}, e=${state.e}, m=${state.m}</bdi>. اضغط "الخطوة التالية" للبدء.`,
        `Ready for p=${state.p}, q=${state.q}, e=${state.e}, m=${state.m}. Click "Next Step" to begin.`
      ],
      [
        `الخطوة 1: ضربنا العددين الأوليين <bdi dir="ltr">n = ${state.p} × ${state.q} = ${state.n}</bdi>.`,
        `Step 1: Multiplied primes n = ${state.p} × ${state.q} = ${state.n}.`
      ],
      [
        `الخطوة 2: حسبنا دالة أويلر <bdi dir="ltr">φ(n) = (${state.p}-1)(${state.q}-1) = ${state.phi}</bdi>.`,
        `Step 2: Computed Euler's totient φ(n) = (${state.p}-1)(${state.q}-1) = ${state.phi}.`
      ],
      [
        `الخطوة 3: أوجدنا <bdi dir="ltr">d = ${state.d}</bdi> لأن <bdi dir="ltr">${state.e} × ${state.d} mod ${state.phi} = 1</bdi> (وكل <bdi dir="ltr">d + k·${state.phi}</bdi> مثل <bdi dir="ltr">${state.dAlt}</bdi> يشتغل نفس الشي).`,
        `Step 3: Found d = ${state.d} since ${state.e} × ${state.d} mod ${state.phi} = 1 (any d + k·${state.phi} like ${state.dAlt} also works).`
      ],
      [
        `الخطوة 4: شفرنا الرسالة بالمفتاح العام: <bdi dir="ltr">c = ${state.m}^${state.e} mod ${state.n} = ${state.c}</bdi>.`,
        `Step 4: Encrypted with public key: c = ${state.m}^${state.e} mod ${state.n} = ${state.c}.`
      ],
      [
        `الخطوة 5: فكينا التشفير بالمفتاح الخاص: <bdi dir="ltr">m = ${state.c}^${state.d} mod ${state.n} = ${state.mDec}</bdi> — رجعت الرسالة الأصلية بالضبط!`,
        `Step 5: Decrypted with private key: m = ${state.c}^${state.d} mod ${state.n} = ${state.mDec} — exact original message recovered!`
      ]
    ];
    const [arMsg, enMsg] = msgs[state.step] || msgs[0];
    setStatus(arMsg, enMsg, state.step === 5 ? 'ok' : '');
  }

  /* -------------------- DIY Mode -------------------- */
  function clearDiy() {
    ['n', 'phi', 'd', 'c', 'm'].forEach(k => {
      const inp = document.getElementById('diy-' + k);
      const box = document.getElementById('diy-box-' + k);
      const hint = document.getElementById('diy-hint-' + k);
      if (inp) inp.value = '';
      if (box) box.classList.remove('ok', 'err');
      if (hint) hint.textContent = '';
    });
  }

  function checkDiy() {
    const checks = [
      {
        k: 'n',
        test: v => v === state.n,
        ok: `✓ n = ${state.n}`,
        bad: isAr() ? `جرب ${state.p} × ${state.q}` : `Try ${state.p} × ${state.q}`
      },
      {
        k: 'phi',
        test: v => v === state.phi,
        ok: `✓ φ(n) = ${state.phi}`,
        bad: isAr() ? `جرب (${state.p}-1)(${state.q}-1)` : `Try (${state.p}-1)(${state.q}-1)`
      },
      {
        k: 'd',
        test: v => Number.isInteger(v) && v > 0 && ((state.e * v) % state.phi) === 1,
        ok: `✓ valid d (ed mod ${state.phi} = 1)`,
        bad: isAr() ? `لازم (${state.e}·d) mod ${state.phi} = 1` : `Need (${state.e}·d) mod ${state.phi} = 1`
      },
      {
        k: 'c',
        test: v => v === state.c,
        ok: `✓ c = ${state.c}`,
        bad: isAr() ? `احسب ${state.m}^${state.e} mod ${state.n}` : `Compute ${state.m}^${state.e} mod ${state.n}`
      },
      {
        k: 'm',
        test: v => v === state.mDec,
        ok: `✓ m = ${state.mDec}`,
        bad: isAr() ? `احسب ${state.c}^d mod ${state.n}` : `Compute ${state.c}^d mod ${state.n}`
      }
    ];

    let score = 0;
    checks.forEach(item => {
      const inp = document.getElementById('diy-' + item.k);
      const box = document.getElementById('diy-box-' + item.k);
      const hint = document.getElementById('diy-hint-' + item.k);
      const val = Number(inp.value.trim());
      const filled = inp.value.trim() !== '' && !Number.isNaN(val);
      const pass = filled && item.test(val);
      box.classList.toggle('ok', pass);
      box.classList.toggle('err', !pass);
      hint.textContent = pass ? item.ok : item.bad;
      if (pass) score++;
    });

    if (score === 5) {
      setStatus(
        'وحش! كل خطوات <bdi dir="ltr">RSA</bdi> الخمس صحيحة 100% — جرب "أعداد أولية عشوائية" لمسألة جديدة.',
        'Perfect 5/5! Every RSA step is correct — click "Random Primes" for a fresh problem.',
        'ok'
      );
    } else {
      setStatus(
        `أصبت ${score} من 5 خطوات. راجع الخانات الحمراء وعدلها.`,
        `You got ${score}/5 steps right. Check the red boxes and try again.`,
        'err'
      );
    }
  }

  function setMode(mode) {
    state.mode = mode;
    btnDemo.classList.toggle('active', mode === 'demo');
    btnDiy.classList.toggle('active', mode === 'diy');
    panelDemo.hidden = mode !== 'demo';
    panelDiy.hidden = mode !== 'diy';
    if (mode === 'diy') {
      setStatus(
        `وضع الحل اليدوي: احسب <bdi dir="ltr">n, φ(n), d, c, m</bdi> للقيم <bdi dir="ltr">p=${state.p}, q=${state.q}, e=${state.e}, m=${state.m}</bdi>.`,
        `DIY Mode: Compute n, φ(n), d, c, and decrypted m for p=${state.p}, q=${state.q}, e=${state.e}, m=${state.m}.`,
        ''
      );
    } else {
      renderDemo();
    }
  }

  /* -------------------- Wire Events -------------------- */
  if (btnDemo) btnDemo.addEventListener('click', () => setMode('demo'));
  if (btnDiy) btnDiy.addEventListener('click', () => setMode('diy'));

  document.getElementById('rsa-btn-apply')?.addEventListener('click', () => {
    computeRSA(Number(elP.value), Number(elQ.value), Number(elE.value), Number(elM.value));
  });

  document.getElementById('rsa-btn-default')?.addEventListener('click', () => {
    elP.value = 5; elQ.value = 7; elE.value = 5; elM.value = 12;
    computeRSA(5, 7, 5, 12);
  });

  let lastPresetIdx = 0;
  document.getElementById('rsa-btn-rand')?.addEventListener('click', () => {
    let idx = Math.floor(Math.random() * PRESETS.length);
    if (idx === lastPresetIdx) idx = (idx + 1) % PRESETS.length;
    lastPresetIdx = idx;
    const pr = PRESETS[idx];
    elP.value = pr.p; elQ.value = pr.q; elE.value = pr.e; elM.value = pr.m;
    computeRSA(pr.p, pr.q, pr.e, pr.m);
  });

  document.getElementById('rsa-btn-next')?.addEventListener('click', () => {
    if (state.step < 5) state.step++;
    renderDemo();
  });

  document.getElementById('rsa-btn-all')?.addEventListener('click', () => {
    state.step = 5;
    renderDemo();
  });

  document.getElementById('rsa-btn-reset')?.addEventListener('click', () => {
    state.step = 0;
    renderDemo();
  });

  document.getElementById('rsa-diy-check')?.addEventListener('click', checkDiy);
  document.getElementById('rsa-diy-clear')?.addEventListener('click', clearDiy);

  /* -------------------- Floating Tooltips -------------------- */
  const tipEl = document.getElementById('floating-tip');
  if (tipEl) {
    document.addEventListener('mouseover', e => {
      const t = e.target.closest('.term-tip');
      if (!t) return;
      const title = t.dataset.tipTitle || '';
      const body = isAr() ? (t.dataset.tipAr || t.dataset.tipEn || '') : (t.dataset.tipEn || t.dataset.tipAr || '');
      tipEl.innerHTML = `<span class="tip-head">${title}</span>${body}`;
      tipEl.hidden = false;
      const r = t.getBoundingClientRect();
      const top = Math.max(12, r.top - tipEl.offsetHeight - 10);
      const left = Math.min(window.innerWidth - tipEl.offsetWidth - 12, Math.max(12, r.left));
      tipEl.style.top = top + 'px';
      tipEl.style.left = left + 'px';
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest('.term-tip')) tipEl.hidden = true;
    });
  }

  /* -------------------- Instant-Graded MCQs -------------------- */
  document.querySelectorAll('.mcq-card').forEach(card => {
    const ans = card.dataset.answer;
    const fb = card.querySelector('.mcq-fb');
    card.querySelectorAll('.mcq-opt').forEach(btn => {
      btn.addEventListener('click', () => {
        const picked = btn.dataset.opt;
        const ok = picked === ans;
        card.querySelectorAll('.mcq-opt').forEach(o => {
          o.classList.remove('is-ok', 'is-bad');
          if (o.dataset.opt === ans) o.classList.add('is-ok');
        });
        if (!ok) btn.classList.add('is-bad');
        if (fb) {
          fb.className = 'mcq-fb show ' + (ok ? 'ok' : 'bad');
          fb.textContent = ok
            ? (isAr() ? fb.dataset.fbOkAr : fb.dataset.fbOkEn)
            : (isAr() ? fb.dataset.fbBadAr : fb.dataset.fbBadEn);
        }
      });
    });
  });

  window.addEventListener('net:lang', () => {
    if (state.mode === 'demo') renderDemo();
  });
  window.addEventListener('net:theme', () => {
    if (state.mode === 'demo') renderDemo();
  });

  computeRSA(5, 7, 5, 12);
})();
