/* ==========================================================================
   CPCS 371 — Timed Pure Applied Exam Simulator (60 Marks, Zero MCQs)
   ========================================================================== */
(function () {
  'use strict';

  const isAr = () => (document.documentElement.getAttribute('data-lang') || 'ar') === 'ar';

  /* -------------------- Math Helpers -------------------- */
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

  function modPow(base, exp, mod) {
    let b = BigInt(base % mod);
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

  function crcRemainder(dataBits, genBits) {
    const r = genBits.length - 1;
    const arr = (dataBits + '0'.repeat(r)).split('').map(Number);
    const gen = genBits.split('').map(Number);
    for (let i = 0; i <= arr.length - gen.length; i++) {
      if (arr[i] === 1) {
        for (let j = 0; j < gen.length; j++) {
          arr[i + j] ^= gen[j];
        }
      }
    }
    return arr.slice(arr.length - r).join('');
  }

  /* -------------------- Timer (120:00) -------------------- */
  const TOTAL_SEC = 120 * 60;
  let remaining = TOTAL_SEC;
  let timerId = null;

  const clockEl = document.getElementById('hud-clock');
  const answeredEl = document.getElementById('hud-answered');

  function renderClock() {
    const mins = Math.floor(remaining / 60);
    const secs = remaining % 60;
    clockEl.textContent = String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
    clockEl.classList.toggle('is-low', remaining <= 300);
  }

  function startTimer() {
    if (timerId) return;
    timerId = setInterval(() => {
      if (remaining > 0) {
        remaining--;
        renderClock();
      } else {
        pauseTimer();
        gradeExam();
      }
    }, 1000);
  }

  function pauseTimer() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  function resetTimer() {
    pauseTimer();
    remaining = TOTAL_SEC;
    renderClock();
  }

  /* -------------------- Procedural Part 1 Problems -------------------- */
  let probs = {};

  function generateProblems() {
    // Q1: Ch01 Total Delay d_trans + d_prop (ms)
    const L_bits = pick([8000, 12000, 16000, 20000, 40000]); // bits
    const R_mbps = pick([2, 4, 8, 10]); // Mbps
    const d_km = pick([1000, 2000, 2500, 4000, 5000]); // km
    const s_ms = 2e8; // 2 * 10^8 m/s
    const dTransMs = Number(((L_bits / (R_mbps * 1e6)) * 1000).toFixed(2));
    const dPropMs = Number((((d_km * 1000) / s_ms) * 1000).toFixed(2));
    const q1Ans = Number((dTransMs + dPropMs).toFixed(2));

    // Q2: Ch02 Client-Server Distribution Time D_cs = max(N*F/u_s, F/d_min)
    const F_mb = pick([100, 200, 400, 500]); // Mbits
    const N = pick([5, 10, 15, 20]);
    const us = pick([20, 25, 40, 50]); // Mbps
    const dmin = pick([2, 4, 5, 10]); // Mbps
    const q2Ans = Number(Math.max((N * F_mb) / us, F_mb / dmin).toFixed(2));

    // Q3: Ch03 TCP Next ACK Number
    const seq = pick([100, 240, 512, 1024, 2000]);
    const payload = pick([40, 80, 120, 256, 500]);
    const q3Ans = seq + payload;

    // Q4: Ch04 CIDR Usable Hosts 2^(32-x) - 2
    const prefix = pick([24, 25, 26, 27, 28, 29, 30]);
    const q4Ans = Math.pow(2, 32 - prefix) - 2;

    // Q5: Ch06 CRC 3-bit Remainder with G = 1001
    const dataBits = pick(['101110', '110101', '100110', '111010', '101011', '110011']);
    const genBits = '1001';
    const q5Ans = crcRemainder(dataBits, genBits);

    // Q6: Ch08 RSA Ciphertext c = m^e mod n (all strictly valid RSA pairs with gcd(e, φ(n)) = 1)
    const rsaCase = pick([
      { n: 35, e: 5, m: 12 },   // p=5, q=7, phi=24, gcd(5,24)=1
      { n: 33, e: 7, m: 2 },    // p=3, q=11, phi=20, gcd(7,20)=1
      { n: 33, e: 3, m: 5 },    // p=3, q=11, phi=20, gcd(3,20)=1
      { n: 55, e: 3, m: 7 },    // p=5, q=11, phi=40, gcd(3,40)=1
      { n: 77, e: 7, m: 4 },    // p=7, q=11, phi=60, gcd(7,60)=1
      { n: 35, e: 5, m: 6 }     // p=5, q=7, phi=24, gcd(5,24)=1
    ]);
    const q6Ans = modPow(rsaCase.m, rsaCase.e, rsaCase.n);

    probs = {
      q1: { L_bits, R_mbps, d_km, dTransMs, dPropMs, ans: q1Ans },
      q2: { F_mb, N, us, dmin, ans: q2Ans },
      q3: { seq, payload, ans: q3Ans },
      q4: { prefix, ans: q4Ans },
      q5: { dataBits, genBits, ans: q5Ans },
      q6: { ...rsaCase, ans: q6Ans }
    };

    renderPrompts();
    clearPart1Feedback();
  }

  function renderPrompts() {
    const ar = isAr();
    const { q1, q2, q3, q4, q5, q6 } = probs;

    document.getElementById('prompt-q1').innerHTML = ar
      ? `حزمة حجمها <code>L = ${q1.L_bits} bits</code> تُرسل على رابط سرعته <code>R = ${q1.R_mbps} Mbps</code> وطوله <code>d = ${q1.d_km} km</code> بسرعة انتشار <code>s = 2×10⁸ m/s</code>. احسب التأخير الكلي <bdi dir="ltr">d_trans + d_prop</bdi> بالملي ثانية (<bdi dir="ltr">ms</bdi>).`
      : `A packet of size <code>L = ${q1.L_bits} bits</code> is sent over a link of rate <code>R = ${q1.R_mbps} Mbps</code> and length <code>d = ${q1.d_km} km</code> with propagation speed <code>s = 2×10⁸ m/s</code>. Compute total delay <code>d_trans + d_prop</code> in ms.`;

    document.getElementById('prompt-q2').innerHTML = ar
      ? `خادم يوزع ملف حجمه <code>F = ${q2.F_mb} Mbits</code> إلى <code>N = ${q2.N}</code> عملاء. سرعة رفع الخادم <code>u_s = ${q2.us} Mbps</code> وأقل سرعة تنزيل لدى العملاء <code>d_min = ${q2.dmin} Mbps</code>. احسب أقل زمن توزيع <bdi dir="ltr">D_cs</bdi> بالثواني.`
      : `A server distributes a file of size <code>F = ${q2.F_mb} Mbits</code> to <code>N = ${q2.N}</code> clients. Server upload rate is <code>u_s = ${q2.us} Mbps</code> and minimum client download rate is <code>d_min = ${q2.dmin} Mbps</code>. Compute minimum Client-Server distribution time <code>D_cs</code> in seconds.`;

    document.getElementById('prompt-q3').innerHTML = ar
      ? `أرسل المرسل قطعة <bdi dir="ltr">TCP</bdi> برقم تسلسل <code>Seq = ${q3.seq}</code> وتحمل <code>${q3.payload} bytes</code> من البيانات ووصلت سليمة. كم سيكون رقم الـ <bdi dir="ltr">ACK</bdi> الذي سيرجعه المستقبل؟`
      : `A host sends a TCP segment with <code>Seq = ${q3.seq}</code> carrying <code>${q3.payload} bytes</code> of payload, received intact. What <code>ACK</code> number will the receiver return?`;

    document.getElementById('prompt-q4').innerHTML = ar
      ? `شبكة فرعية بعنوان <bdi dir="ltr">CIDR</bdi> وبادئة <code>/${q4.prefix}</code>. كم عدد عناوين الأجهزة القابلة للاستخدام (<bdi dir="ltr">Usable Hosts = 2^(32-x) - 2</bdi>)؟`
      : `A subnet has CIDR prefix <code>/${q4.prefix}</code>. How many usable host addresses (<code>2^(32-x) - 2</code>) does it support?`;

    document.getElementById('prompt-q5').innerHTML = ar
      ? `احسب باقي <bdi dir="ltr">CRC</bdi> المكون من 3 بتات للبيانات <code>D = ${q5.dataBits}</code> باستخدام المولد <code>G = ${q5.genBits}</code> (أدخل 3 بتات ثنائية).`
      : `Compute the 3-bit CRC remainder <code>R</code> for data <code>D = ${q5.dataBits}</code> using generator <code>G = ${q5.genBits}</code> (enter 3 binary bits).`;

    document.getElementById('prompt-q6').innerHTML = ar
      ? `المفتاح العام لـ <bdi dir="ltr">RSA</bdi> هو <code>(n=${q6.n}, e=${q6.e})</code> والرسالة الأصلية <code>m = ${q6.m}</code>. احسب النص المشفر <code>c = m^e mod n</code>.`
      : `Given RSA public key <code>(n=${q6.n}, e=${q6.e})</code> and plaintext <code>m = ${q6.m}</code>, compute ciphertext <code>c = m^e mod n</code>.`;
  }

  function clearPart1Feedback() {
    for (let i = 1; i <= 6; i++) {
      const card = document.getElementById('card-q' + i);
      const fb = document.getElementById('fb-q' + i);
      const inp = document.getElementById('ans-q' + i);
      if (card) card.classList.remove('is-ok', 'is-bad');
      if (fb) { fb.className = 'exam-fb'; fb.textContent = ''; }
      if (inp) inp.value = '';
    }
    updateAnsweredCount();
  }

  /* -------------------- Answered Counter (0 / 11) -------------------- */
  function updateAnsweredCount() {
    let count = 0;
    for (let i = 1; i <= 6; i++) {
      const inp = document.getElementById('ans-q' + i);
      if (inp && inp.value.trim() !== '') count++;
    }
    for (let i = 1; i <= 5; i++) {
      const pad = document.getElementById('w-pad-' + i);
      const rub = document.getElementById('rubric-' + i);
      if ((pad && pad.value.trim() !== '') || (rub && rub.value !== '')) count++;
    }
    if (answeredEl) answeredEl.textContent = `${count} / 11`;
  }

  /* -------------------- Grade Exam -------------------- */
  function gradeExam() {
    let p1Score = 0;
    const ar = isAr();

    const checkNum = (id, expected, tol, explain) => {
      const inp = document.getElementById('ans-' + id);
      const card = document.getElementById('card-' + id);
      const fb = document.getElementById('fb-' + id);
      const raw = inp.value.trim();
      const val = Number(raw);
      const ok = raw !== '' && !Number.isNaN(val) && Math.abs(val - expected) <= tol;
      card.classList.toggle('is-ok', ok);
      card.classList.toggle('is-bad', !ok);
      fb.className = 'exam-fb show ' + (ok ? 'ok' : 'bad');
      fb.textContent = ok
        ? (ar ? `✓ إجابة صحيحة (+5 درجات) — ${explain}` : `✓ Correct (+5 pts) — ${explain}`)
        : (ar ? `✗ الإجابة الصحيحة: ${expected} — ${explain}` : `✗ Correct answer: ${expected} — ${explain}`);
      if (ok) p1Score += 5;
    };

    checkNum('q1', probs.q1.ans, 0.15, `d_trans=${probs.q1.dTransMs}ms + d_prop=${probs.q1.dPropMs}ms = ${probs.q1.ans}ms`);
    checkNum('q2', probs.q2.ans, 0.15, `max(${probs.q2.N}×${probs.q2.F_mb}/${probs.q2.us}, ${probs.q2.F_mb}/${probs.q2.dmin}) = ${probs.q2.ans}s`);
    checkNum('q3', probs.q3.ans, 0, `${probs.q3.seq} + ${probs.q3.payload} = ${probs.q3.ans}`);
    checkNum('q4', probs.q4.ans, 0, `2^${32 - probs.q4.prefix} - 2 = ${probs.q4.ans}`);

    // Q5: exact 3-bit string
    {
      const inp = document.getElementById('ans-q5');
      const card = document.getElementById('card-q5');
      const fb = document.getElementById('fb-q5');
      const raw = inp.value.trim();
      const ok = raw === probs.q5.ans;
      card.classList.toggle('is-ok', ok);
      card.classList.toggle('is-bad', !ok);
      fb.className = 'exam-fb show ' + (ok ? 'ok' : 'bad');
      fb.textContent = ok
        ? (ar ? `✓ إجابة صحيحة (+5 درجات) — (${probs.q5.dataBits}000 mod ${probs.q5.genBits}) ⇒ R = ${probs.q5.ans}` : `✓ Correct (+5 pts) — (${probs.q5.dataBits}000 mod ${probs.q5.genBits}) ⇒ R = ${probs.q5.ans}`)
        : (ar ? `✗ الإجابة الصحيحة: ${probs.q5.ans} (قسمة ${probs.q5.dataBits}000 على ${probs.q5.genBits} بالـ XOR)` : `✗ Correct answer: ${probs.q5.ans} (XOR division of ${probs.q5.dataBits}000 by ${probs.q5.genBits})`);
      if (ok) p1Score += 5;
    }

    // Build concise repeated-squaring trace for Q6 feedback
    const q6Trace = (() => {
      const { m, e, n } = probs.q6;
      const sq = [];
      let b = m % n, pw = 1;
      while (pw <= e) {
        sq.push(`${m}^${pw}≡${b}`);
        b = (b * b) % n;
        pw *= 2;
      }
      return `${sq.join(', ')} (mod ${n}) ⇒ ${m}^${e} mod ${n} = ${probs.q6.ans}`;
    })();
    checkNum('q6', probs.q6.ans, 0, q6Trace);

    // Part 2 Self-Grade Rubric
    let p2Score = 0;
    for (let i = 1; i <= 5; i++) {
      const rub = document.getElementById('rubric-' + i);
      if (rub && rub.value !== '') p2Score += Number(rub.value);
    }

    const total = p1Score + p2Score;
    const banner = document.getElementById('grade-banner');
    const totalEl = document.getElementById('grade-total');
    const bdEl = document.getElementById('grade-breakdown');
    banner.classList.add('show');
    totalEl.textContent = `${total} / 60`;
    bdEl.textContent = ar
      ? `القسم الأول (حسابي): ${p1Score} / 30  ·  القسم الثاني (مقالي ذاتي): ${p2Score} / 30`
      : `Part 1 (Auto-Graded): ${p1Score} / 30  ·  Part 2 (Self-Graded): ${p2Score} / 30`;
    banner.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function resetExam() {
    resetTimer();
    generateProblems();
    for (let i = 1; i <= 5; i++) {
      const pad = document.getElementById('w-pad-' + i);
      const rub = document.getElementById('rubric-' + i);
      if (pad) pad.value = '';
      if (rub) rub.value = '';
    }
    document.getElementById('grade-banner').classList.remove('show');
    updateAnsweredCount();
  }

  /* -------------------- Wire Events -------------------- */
  document.getElementById('btn-timer-start')?.addEventListener('click', startTimer);
  document.getElementById('btn-timer-pause')?.addEventListener('click', pauseTimer);
  document.getElementById('btn-timer-reset')?.addEventListener('click', resetTimer);
  document.getElementById('btn-grade-exam')?.addEventListener('click', gradeExam);
  document.getElementById('btn-reset-exam')?.addEventListener('click', resetExam);
  document.getElementById('btn-rand-applied')?.addEventListener('click', () => {
    generateProblems();
    document.getElementById('grade-banner').classList.remove('show');
  });

  document.addEventListener('input', e => {
    if (e.target.matches('.exam-input, .scratchpad')) updateAnsweredCount();
  });
  document.addEventListener('change', e => {
    if (e.target.matches('[data-rubric]')) updateAnsweredCount();
  });

  window.addEventListener('net:lang', () => {
    renderPrompts();
  });
  window.addEventListener('net:theme', () => {});

  renderClock();
  generateProblems();
})();
