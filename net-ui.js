/* ==========================================================================
   CPCS 371 — Shared Protocol Field Guide UI Engine
   3-Way Switcher (عربي | English | الزبدة), Touch Tooltips, Pocket Formula Sheet, Mastery
   ========================================================================== */
(function () {
  'use strict';

  const LANG_KEY = 'net_guide_lang_v1';
  const THEME_KEY = 'net_guide_theme_v1';
  const MASTERY_KEY = 'net_guide_mastery_v1';
  const CHAPTER_IDS = ['ch01', 'ch02', 'ch03', 'ch04', 'ch05', 'ch06', 'ch08'];

  /* ==================== 0. NIGHT-SHIFT / WARM PARCHMENT THEME TOGGLE ==================== */
  function applyTheme(theme) {
    if (theme === 'paper') document.documentElement.setAttribute('data-theme', 'paper');
    else document.documentElement.removeAttribute('data-theme');
    try { localStorage.setItem(THEME_KEY, theme); } catch {}
    window.dispatchEvent(new CustomEvent('net:theme', { detail: theme }));
    const btn = document.getElementById('net-theme-toggle');
    if (btn) {
      const isPaper = theme === 'paper';
      btn.setAttribute('aria-label', isPaper ? 'Switch to Night Telemetry' : 'Switch to Warm Paper');
      btn.title = isPaper ? 'الوضع الليلي / Night Mode' : 'وضع الورق الدافئ / Warm Paper';
      btn.innerHTML = isPaper
        ? '<span data-ar-only>🌙 ليلي</span><span data-en-only>🌙 Night</span>'
        : '<span data-ar-only>☀️ ورق دافئ</span><span data-en-only>☀️ Paper</span>';
    }
  }
  const topbar = document.querySelector('.topbar');
  if (topbar && !document.getElementById('net-theme-toggle')) {
    const tBtn = document.createElement('button');
    tBtn.type = 'button';
    tBtn.id = 'net-theme-toggle';
    tBtn.className = 'theme-btn';
    tBtn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'paper' ? 'night' : 'paper';
      applyTheme(next);
    });
    const ls = topbar.querySelector('.lang-switch');
    if (ls && ls.parentNode) {
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:inline-flex;align-items:center;gap:8px;';
      ls.parentNode.insertBefore(wrap, ls);
      wrap.appendChild(tBtn);
      wrap.appendChild(ls);
    } else {
      topbar.appendChild(tBtn);
    }
  }
  applyTheme(localStorage.getItem(THEME_KEY) === 'paper' ? 'paper' : 'night');

  const curPath = window.location.pathname;
  const chMatch = curPath.match(/ch0[1-8]/);
  const inSub = curPath.includes('/chapters/');
  const logoSrc = (inSub ? '../' : '') + 'assets/logo-mark.jpg';
  document.documentElement.setAttribute('data-chapter', chMatch ? chMatch[0] : (curPath.includes('exam-simulator') ? 'exam' : 'index'));

  // Inject bespoke concrete-and-copper emblem into topbar brand mark + browser favicon
  const bm = document.querySelector('.brand-mark');
  if (bm) bm.innerHTML = `<img src="${logoSrc}" alt="Protocol Field Guide emblem" />`;
  if (!document.querySelector('link[rel="icon"]')) {
    const ico = document.createElement('link');
    ico.rel = 'icon';
    ico.type = 'image/jpeg';
    ico.href = logoSrc;
    document.head.appendChild(ico);
  }

  /* ==================== 1. 3-WAY LANGUAGE & AL-ZUBDA SWITCHER ==================== */
  const langSwitch = document.querySelector('.lang-switch');
  if (langSwitch && !langSwitch.querySelector('[data-set-lang="battle"]')) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lang-btn';
    b.setAttribute('data-set-lang', 'battle');
    b.setAttribute('aria-pressed', 'false');
    b.textContent = 'الزبدة';
    langSwitch.appendChild(b);
  }

  function applyMode(mode) {
    const isBattle = mode === 'battle';
    const lang = mode === 'en' ? 'en' : 'ar';
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('lang', lang);
    document.documentElement.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    if (isBattle) document.documentElement.setAttribute('data-battle', '1');
    else document.documentElement.removeAttribute('data-battle');
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.setLang === mode));
    });
    try { localStorage.setItem(LANG_KEY, mode); } catch {}
    window.dispatchEvent(new CustomEvent('net:lang', { detail: lang }));
  }

  if (langSwitch) {
    langSwitch.addEventListener('click', e => {
      const btn = e.target.closest('.lang-btn');
      if (!btn) return;
      const mode = btn.dataset.setLang;
      if (mode === 'ar' || mode === 'en' || mode === 'battle') {
        e.stopImmediatePropagation();
        applyMode(mode);
      }
    }, true);
  }

  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    if (e.key === 'l' || e.key === 'L') {
      const cur = document.documentElement.getAttribute('data-battle') === '1'
        ? 'battle'
        : (document.documentElement.getAttribute('data-lang') || 'ar');
      applyMode(cur === 'ar' ? 'en' : 'ar');
    }
  });

  const saved = localStorage.getItem(LANG_KEY);
  if (saved === 'en' || saved === 'ar' || saved === 'battle') applyMode(saved);

  const mainEl = document.querySelector('main.page-wrap');
  if (mainEl && !mainEl.querySelector('.battle-banner')) {
    const bb = document.createElement('div');
    bb.className = 'battle-banner';
    bb.innerHTML = '<strong>وضع الزبدة نشط:</strong> تم إخفاء الشرح المطوّل وإبقاء القوانين والجداول والأجهزة التفاعلية فقط.';
    mainEl.insertBefore(bb, mainEl.firstChild);
  }

  /* ==================== 2. TAP-TO-INSPECT TOOLTIPS + TABLE SCROLL ==================== */
  let activeTip = null;
  document.addEventListener('click', e => {
    const trig = e.target.closest('.term-tip');
    const tipEl = document.getElementById('floating-tip');
    if (!tipEl) return;
    if (trig) {
      e.preventDefault();
      if (activeTip === trig && !tipEl.hidden) { tipEl.hidden = true; activeTip = null; return; }
      activeTip = trig;
      trig.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
    } else if (!tipEl.hidden) {
      tipEl.hidden = true;
      activeTip = null;
    }
  });

  document.querySelectorAll('table.data-table').forEach(tbl => {
    if (tbl.parentElement && !tbl.parentElement.classList.contains('table-scroll')) {
      const w = document.createElement('div');
      w.className = 'table-scroll';
      tbl.parentNode.insertBefore(w, tbl);
      w.appendChild(tbl);
    }
  });

  /* ==================== 3. 1-TAP POCKET FORMULA SHEET (Hotkey F) ==================== */
  const fab = document.createElement('button');
  fab.className = 'fab-formulas';
  fab.type = 'button';
  fab.innerHTML =
    '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M3 2h10v12H3zM5.5 5.5h5M5.5 8.5h5M5.5 11.5h3"/></svg>' +
    '<span data-ar-only>ورقة القوانين</span><span data-en-only>Formula Sheet</span>';

  const backdrop = document.createElement('div');
  backdrop.className = 'formula-drawer-backdrop';
  backdrop.hidden = true;

  const drawer = document.createElement('aside');
  drawer.className = 'formula-drawer';
  drawer.hidden = true;
  drawer.innerHTML = `
    <div class="drawer-head">
      <h3><span data-ar-only>ورقة قوانين الشبكات السريعة</span><span data-en-only>Networks Pocket Formula Sheet</span></h3>
      <button type="button" class="drawer-close" id="net-drawer-close">✕</button>
    </div>
    <div class="drawer-group">
      <h4><span data-ar-only>Ch 01 · التأخير والإنتاجية</span><span data-en-only>Ch 01 · Delay &amp; Throughput</span></h4>
      <math display="block"><msub><mi>d</mi><mtext>nodal</mtext></msub><mo>=</mo><msub><mi>d</mi><mtext>proc</mtext></msub><mo>+</mo><msub><mi>d</mi><mtext>queue</mtext></msub><mo>+</mo><mfrac><mi>L</mi><mi>R</mi></mfrac><mo>+</mo><mfrac><mi>d</mi><mi>s</mi></mfrac></math>
      <math display="block"><mtext>Throughput</mtext><mo>=</mo><mo>min</mo><mo>(</mo><msub><mi>R</mi><mi>s</mi></msub><mo>,</mo><msub><mi>R</mi><mi>c</mi></msub><mo>,</mo><mfrac><mi>R</mi><mi>N</mi></mfrac><mo>)</mo></math>
    </div>
    <div class="drawer-group">
      <h4><span data-ar-only>Ch 02 · توزيع الملفات (Client-Server vs P2P)</span><span data-en-only>Ch 02 · File Distribution Time</span></h4>
      <math display="block"><msub><mi>D</mi><mtext>cs</mtext></msub><mo>≥</mo><mo>max</mo><mo>(</mo><mfrac><mrow><mi>N</mi><mi>F</mi></mrow><msub><mi>u</mi><mi>s</mi></msub></mfrac><mo>,</mo><mfrac><mi>F</mi><msub><mi>d</mi><mtext>min</mtext></msub></mfrac><mo>)</mo><mspace width="0.8em"/><msub><mi>D</mi><mtext>P2P</mtext></msub><mo>≥</mo><mo>max</mo><mo>(</mo><mfrac><mi>F</mi><msub><mi>u</mi><mi>s</mi></msub></mfrac><mo>,</mo><mfrac><mi>F</mi><msub><mi>d</mi><mtext>min</mtext></msub></mfrac><mo>,</mo><mfrac><mrow><mi>N</mi><mi>F</mi></mrow><mrow><msub><mi>u</mi><mi>s</mi></msub><mo>+</mo><mo>∑</mo><msub><mi>u</mi><mi>i</mi></msub></mrow></mfrac><mo>)</mo></math>
    </div>
    <div class="drawer-group">
      <h4><span data-ar-only>Ch 03 · النقل (Stop-and-Wait، TCP Flow و 📖 الكتاب فقط)</span><span data-en-only>Ch 03 · Transport Utilization, Flow &amp; 📖 Book-Only</span></h4>
      <math display="block"><msub><mi>U</mi><mtext>sender</mtext></msub><mo>=</mo><mfrac><mrow><mi>L</mi><mo>/</mo><mi>R</mi></mrow><mrow><mtext>RTT</mtext><mo>+</mo><mi>L</mi><mo>/</mo><mi>R</mi></mrow></mfrac><mspace width="1em"/><mtext>LastByteSent</mtext><mo>−</mo><mtext>LastByteAcked</mtext><mo>≤</mo><mtext>rwnd</mtext></math>
      <math display="block"><mtext>TimeoutInterval</mtext><mo>=</mo><mtext>EstimatedRTT</mtext><mo>+</mo><mn>4</mn><mo>·</mo><mtext>DevRTT</mtext><mspace width="0.9em"/><mtext>Avg TCP</mtext><mo>≈</mo><mfrac><mrow><mn>1.22</mn><mo>·</mo><mtext>MSS</mtext></mrow><mrow><mtext>RTT</mtext><msqrt><mi>L</mi></msqrt></mrow></mfrac></math>
    </div>
    <div class="drawer-group">
      <h4><span data-ar-only>Ch 04–06 · الشبكة والربط (CIDR، 📖 التجزئة، Bellman-Ford، CRC و CSMA/CD)</span><span data-en-only>Ch 04–06 · CIDR, 📖 Frag, DV, CRC &amp; CSMA/CD</span></h4>
      <math display="block"><msub><mi>D</mi><mi>x</mi></msub><mo>(</mo><mi>y</mi><mo>)</mo><mo>=</mo><munder><mo>min</mo><mi>v</mi></munder><mo>{</mo><mi>c</mi><mo>(</mo><mi>x</mi><mo>,</mo><mi>v</mi><mo>)</mo><mo>+</mo><msub><mi>D</mi><mi>v</mi></msub><mo>(</mo><mi>y</mi><mo>)</mo><mo>}</mo><mspace width="0.9em"/><mtext>Offset</mtext><mo>=</mo><mfrac><mtext>StartByte</mtext><mn>8</mn></mfrac></math>
      <math display="block"><mi>D</mi><mo>·</mo><msup><mn>2</mn><mi>r</mi></msup><mo>⊕</mo><mi>R</mi><mo>=</mo><mi>n</mi><mi>G</mi><mspace width="1em"/><msub><mi>E</mi><mtext>CSMA/CD</mtext></msub><mo>=</mo><mfrac><mn>1</mn><mrow><mn>1</mn><mo>+</mo><mn>5</mn><mfrac><msub><mi>d</mi><mtext>prop</mtext></msub><msub><mi>d</mi><mtext>trans</mtext></msub></mfrac></mrow></mfrac><mspace width="1em"/><mfrac><msub><mi>L</mi><mtext>min</mtext></msub><mi>R</mi></mfrac><mo>≥</mo><mn>2</mn><msub><mi>d</mi><mtext>prop</mtext></msub></math>
    </div>
    <div class="drawer-group">
      <h4><span data-ar-only>Ch 08 · تشفير RSA</span><span data-en-only>Ch 08 · RSA Cryptography</span></h4>
      <math display="block"><mi>n</mi><mo>=</mo><mi>p</mi><mi>q</mi><mspace width="0.8em"/><mi>ϕ</mi><mo>(</mo><mi>n</mi><mo>)</mo><mo>=</mo><mo>(</mo><mi>p</mi><mo>−</mo><mn>1</mn><mo>)</mo><mo>(</mo><mi>q</mi><mo>−</mo><mn>1</mn><mo>)</mo><mspace width="0.8em"/><mi>e</mi><mi>d</mi><mo>≡</mo><mn>1</mn><mspace width="0.3em"/><mo>(</mo><mo>mod</mo><mi>ϕ</mi><mo>(</mo><mi>n</mi><mo>)</mo><mo>)</mo></math>
      <math display="block"><mi>c</mi><mo>=</mo><msup><mi>m</mi><mi>e</mi></msup><mo>mod</mo><mi>n</mi><mspace width="1.4em"/><mi>m</mi><mo>=</mo><msup><mi>c</mi><mi>d</mi></msup><mo>mod</mo><mi>n</mi></math>
    </div>
  `;
  document.body.appendChild(fab);
  document.body.appendChild(backdrop);
  document.body.appendChild(drawer);

  const setDrawer = open => { backdrop.hidden = !open; drawer.hidden = !open; };
  fab.addEventListener('click', () => setDrawer(drawer.hidden));
  backdrop.addEventListener('click', () => setDrawer(false));
  drawer.querySelector('#net-drawer-close').addEventListener('click', () => setDrawer(false));
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
    if (e.key === 'f' || e.key === 'F') setDrawer(drawer.hidden);
    if (e.key === 'Escape' && !drawer.hidden) setDrawer(false);
  });

  /* ==================== 4. CHAPTER MASTERY TRACKER ==================== */
  const loadM = () => { try { return JSON.parse(localStorage.getItem(MASTERY_KEY) || '{}'); } catch { return {}; } };
  const saveM = m => { try { localStorage.setItem(MASTERY_KEY, JSON.stringify(m)); } catch {} };

  if (chMatch && mainEl) {
    const cid = chMatch[0];
    const foot = document.createElement('section');
    foot.className = 'mastery-footer';
    foot.innerHTML =
      '<div><strong style="display:block;"><span data-ar-only>تقدمك في الشبكات</span><span data-en-only>Your Networks Readiness</span></strong>' +
      '<span style="font-size:0.85rem; color:var(--chalk-secondary);" data-ar-only>علّم هذا الفصل كمكتمل عشان ينحسب بخريطة المقرر.</span>' +
      '<span style="font-size:0.85rem; color:var(--chalk-secondary);" data-en-only>Mark this chapter mastered to track your readiness on the Course Map.</span></div>' +
      '<button type="button" class="btn-mastery" id="btn-net-mastery"></button>';
    mainEl.appendChild(foot);
    const btn = foot.querySelector('#btn-net-mastery');
    const drawBtn = () => {
      const done = !!loadM()[cid];
      btn.classList.toggle('is-done', done);
      btn.innerHTML = done
        ? '<span data-ar-only>✓ تم إتقان الفصل</span><span data-en-only>✓ Chapter Mastered</span>'
        : '<span data-ar-only>علّم الفصل كمكتمل</span><span data-en-only>Mark Chapter Mastered</span>';
    };
    btn.addEventListener('click', () => { const m = loadM(); m[cid] = !m[cid]; saveM(m); drawBtn(); });
    drawBtn();
  }

  const grid = document.querySelector('.chapter-grid');
  if (grid && mainEl) {
    const m = loadM();
    const done = CHAPTER_IDS.filter(id => m[id]).length;
    const pct = Math.round((done / CHAPTER_IDS.length) * 100);
    const bar = document.createElement('section');
    bar.className = 'mastery-bar-wrap';
    bar.innerHTML =
      '<div style="font-size:0.9rem; font-weight:600;"><span data-ar-only>جاهزيتك للفاينل: ' + done + ' / ' + CHAPTER_IDS.length + ' فصول (' + pct + '%)</span>' +
      '<span data-en-only>Exam Readiness: ' + done + ' / ' + CHAPTER_IDS.length + ' chapters (' + pct + '%)</span></div>' +
      '<div class="mastery-track"><div class="mastery-fill" style="width:' + pct + '%;"></div></div>';
    grid.parentNode.insertBefore(bar, grid);
    grid.querySelectorAll('a.chap-card').forEach(card => {
      const cm = (card.getAttribute('href') || '').match(/ch0[1-8]/);
      if (cm && m[cm[0]]) {
        const num = card.querySelector('.chap-num');
        if (num) {
          const b = document.createElement('span');
          b.className = 'chap-done-badge';
          b.innerHTML = '<span data-ar-only>✓ مكتمل</span><span data-en-only>✓ Mastered</span>';
          num.appendChild(b);
        }
      }
    });
  }

  /* ==================== 5. AL-HAMISH (SECTION-ANCHORED MARGINALIA) — CASIO fx-991ES PLUS ==================== */
  const k = txt => `<span class="casio-kbd">${txt}</span>`;
  const SECTION_CASIO = {
    ch01: [
      {
        target: 'sec-delay-sim',
        titleAr: 'هامش الآلة: تحويل الوحدات وحفظ القيم',
        titleEn: 'Casio fx-991ES: Units & Memory',
        stepsAr: [
          `حوّل حجم الحزمة إلى بت أولاً: إذا بالبايت اضرب في <code>8</code>.`,
          `احسب <code>L ÷ R</code> ثم اضغط ${k('=')} ثم اضغط ${k('ENG')} — بتشوف الأس يتحول فوراً إلى <code>×10⁻³</code> (يعني <code>ms</code>) أو <code>×10⁻⁶</code> (يعني <code>µs</code>)!`,
          `احفظ الناتج في الذاكرة A: اضغط ${k('SHIFT')} ← ${k('RCL')} ← ${k('(-)')} (الحرف A).`,
          `احسب <code>d ÷ s</code> واحفظه في B عبر ${k('SHIFT')} ← ${k('RCL')} ← ${k('°\'\"')} (الحرف B). الحين اجمع <code>A + B</code> بكل فقرة بدون ما تعيد الكتابة!`
        ],
        stepsEn: [
          `Convert packet size to bits first: if given in bytes, multiply by <code>8</code>.`,
          `Compute <code>L ÷ R</code>, press ${k('=')}, then tap ${k('ENG')} — snaps the exponent straight to <code>×10⁻³</code> (<code>ms</code>) or <code>×10⁻⁶</code> (<code>µs</code>).`,
          `Store into memory A: press ${k('SHIFT')} → ${k('RCL')} → ${k('(-)')} (letter A).`,
          `Compute <code>d ÷ s</code> and store into B: ${k('SHIFT')} → ${k('RCL')} → ${k('°\'\"')} (letter B). Reuse <code>A + B</code> across every sub-part!`
        ],
        exAr: 'مثال: <code>12000 ÷ (10×10⁶)</code> ← اضغط <code>ENG</code> ← يطلع <code>1.2×10⁻³</code> = <strong>1.2 ms</strong>.',
        exEn: 'Example: <code>12000 ÷ (10×10⁶)</code> → press <code>ENG</code> → reads <code>1.2×10⁻³</code> = <strong>1.2 ms</strong>.'
      },
      {
        target: 'sec-umass',
        titleAr: 'هامش الآلة: مجموع احتمالات PS vs CS',
        titleEn: 'Casio fx-991ES: Binomial Sum (Σ)',
        stepsAr: [
          `لحساب احتمال أكثر من <code>N_cs</code> مستخدم نشط دفعة واحدة، اضغط ${k('SHIFT')} ثم زر ${k('log')} (علامة المجموع <code>Σ</code>).`,
          `داخل القوس اكتب: <code>N</code> ← ${k('SHIFT')} ← ${k('÷')} (يعطيك <code>C</code>) ← ${k('ALPHA')} ← ${k(')')} (يعطيك <code>X</code>).`,
          `كمّل الضرب: <code>× p^X × (1−p)^(N−X)</code>.`,
          `حط الحد السفلي <code>X = N_cs + 1</code> والعلوي <code>N</code> واضغط ${k('=')} — تطلع النتيجة بـ 10 ثواني!`
        ],
        stepsEn: [
          `To compute <code>P(more than N_cs active)</code> in one shot, press ${k('SHIFT')} + ${k('log')} (the <code>Σ</code> key).`,
          `Inside the sum, enter <code>N</code> → ${k('SHIFT')} + ${k('÷')} (<code>C</code>) → ${k('ALPHA')} + ${k(')')} (<code>X</code>).`,
          `Multiply by <code>p^X × (1−p)^(N−X)</code>.`,
          `Set lower limit <code>X = N_cs + 1</code> and upper limit <code>N</code>, then press ${k('=')} — done in 10 seconds!`
        ],
        exAr: 'مثال (N=15, N_cs=8, p=0.1): <code>Σ(15CX × 0.1^X × 0.9^(15−X))</code> من 9 إلى 15.',
        exEn: 'Example (N=15, N_cs=8, p=0.1): <code>Σ(15CX × 0.1^X × 0.9^(15−X))</code> from 9 to 15.'
      }
    ],
    ch02: [
      {
        target: 'sec-p2p-sim',
        titleAr: 'هامش الآلة: قالب CALC لـ P2P و CS',
        titleEn: 'Casio fx-991ES: CALC Template for P2P',
        stepsAr: [
          `حوّل حجم الملف من <code>Gbits</code> إلى <code>Mbits</code> بالضرب في <code>1000</code> عشان يتطابق مع <code>Mbps</code>.`,
          `اكتب المعادلة مرة وحدة بمتغيرات: ${k('ALPHA')} <code>A × B ÷ C</code> (حيث A=N، B=F، C=السرعة).`,
          `اضغط ${k('CALC')} — الآلة بتسألك <code>A?</code> ثم <code>B?</code> ثم <code>C?</code>. عوض وجب كل الكسور بدون إعادة كتابة!`,
          `خذ أكبر قيمة (<code>max</code>) بين الكسور عشان تطلع <code>D_cs</code> أو <code>D_P2P</code>.`
        ],
        stepsEn: [
          `Convert file size <code>Gbits × 1000 → Mbits</code> so units match <code>Mbps</code>.`,
          `Type once with variables: ${k('ALPHA')} <code>A × B ÷ C</code> (A=N, B=F, C=rate).`,
          `Press ${k('CALC')} — it prompts <code>A?</code>, <code>B?</code>, <code>C?</code> so you evaluate every fraction without retyping.`,
          `Pick the largest (<code>max</code>) value for <code>D_cs</code> or <code>D_P2P</code>.`
        ],
        exAr: 'مثال: <code>N=10, F=15000 Mbits, u_s=30 Mbps</code> ← <code>CALC</code> ← <strong>5000 sec</strong>.',
        exEn: 'Example: <code>N=10, F=15000 Mbits, u_s=30 Mbps</code> → <code>CALC</code> → <strong>5000 sec</strong>.'
      }
    ],
    ch03: [
      {
        target: 'sec-udp',
        titleAr: 'هامش الآلة: فحص UDP Checksum',
        titleEn: 'Casio fx-991ES: Binary Checksum',
        stepsAr: [
          `ادخل وضع الأنظمة العددية: اضغط ${k('MODE')} ثم ${k('4')} (<code>BASE-N</code>).`,
          `اضغط زر ${k('log')} (مكتوب فوقه <code>BIN</code> باللون الأخضر) عشان تدخل أصفار وواحدات.`,
          `اجمع الرقمين الثنائيين واضغط ${k('=')} — إذا ظهر 1 بالخانة رقم 17، احذفه واجمع <code>+ 1</code> (الـ Wraparound).`,
          `للتأكد من المتمم الأحادي (عكس البتات): اقلب كل <code>0 ↔ 1</code>. ولا تنسَ ترجع للوضع العادي عبر ${k('MODE')} ← ${k('1')}!`
        ],
        stepsEn: [
          `Enter base mode: press ${k('MODE')} then ${k('4')} (<code>BASE-N</code>).`,
          `Press ${k('log')} (labeled <code>BIN</code>) to type binary directly.`,
          `Add the two 16-bit binary words and press ${k('=')} — if a 17th bit overflows, drop it and add <code>+ 1</code> (wraparound).`,
          `Flip every bit (<code>0 ↔ 1</code>) for the 1's complement checksum. Return to normal mode with ${k('MODE')} → ${k('1')}!`
        ],
        exAr: 'تلميح: تقدر تجمع أول 8 بت وآخر 8 بت منفصلين لو الشاشة ما كفت 16 بت.',
        exEn: 'Tip: You can add the upper 8 bits and lower 8 bits separately if 16 bits wrap on screen.'
      },
      {
        target: 'sec-umass',
        titleAr: 'هامش الآلة: تكرار TCP RTT بـ CALC',
        titleEn: 'Casio fx-991ES: TCP RTT via CALC',
        stepsAr: [
          `اكتب قانون <bdi dir="ltr">EstimatedRTT</bdi>: <code>0.875A + 0.125B</code> (استخدم ${k('ALPHA')} لكتابة A و B).`,
          `اضغط ${k('CALC')}: أدخل <code>A</code> (القيمة القديمة) ثم ${k('=')}، وأدخل <code>B</code> (<code>SampleRTT</code>) ثم ${k('=')} ← يطلع الناتج فوراً!`,
          `لـ <bdi dir="ltr">DevRTT</bdi>: اكتب <code>0.75C + 0.25×Abs(B−A)</code> (زر <code>Abs</code> هو ${k('SHIFT')} + ${k('hyp')}) واضغط ${k('CALC')}.`,
          `أخيراً: <code>Timeout = EstRTT + 4 × DevRTT</code>.`
        ],
        stepsEn: [
          `Type <code>0.875A + 0.125B</code> (use ${k('ALPHA')} for A and B).`,
          `Press ${k('CALC')}: enter <code>A</code> (old EstRTT) → ${k('=')}, then <code>B</code> (<code>SampleRTT</code>) → ${k('=')} for instant EstRTT!`,
          `For DevRTT, type <code>0.75C + 0.25×Abs(B−A)</code> (<code>Abs</code> is ${k('SHIFT')} + ${k('hyp')}) and press ${k('CALC')}.`,
          `Finally compute <code>Timeout = EstRTT + 4 × DevRTT</code>.`
        ],
        exAr: 'مثال: <code>A=240, B=320</code> ← <code>EstRTT = 250 ms</code> بدون أي خطأ حسابي.',
        exEn: 'Example: <code>A=240, B=320</code> → <code>EstRTT = 250 ms</code> with zero rounding slips.'
      }
    ],
    ch04: [
      {
        target: 'sec-ipv4',
        titleAr: 'هامش الآلة: تحويل CIDR ثنائي ↔ عشري',
        titleEn: 'Casio fx-991ES: Instant CIDR Binary',
        stepsAr: [
          `اضغط ${k('MODE')} ثم ${k('4')} (<code>BASE-N</code>) — يبدأ تلقائياً في النظام العشري (<code>DEC</code>).`,
          `اكتب أي خانة من عنوان الـ <bdi dir="ltr">IP</bdi> (مثلاً <code>223</code>) واضغط ${k('=')}.`,
          `اضغط زر ${k('log')} (<code>BIN</code>) ← يطلع لك الـ 8 بت جاهزة فوراً (<code>11011111</code>)!`,
          `للعكس (تحويل القناع أو الـ <bdi dir="ltr">Broadcast</bdi> لعشري): اضغط ${k('BIN')}، اكتب البتات، اضغط ${k('=')}، ثم اضغط ${k('x²')} (<code>DEC</code>). بعد ما تخلص ارجع بـ ${k('MODE')} ← ${k('1')}.`
        ],
        stepsEn: [
          `Press ${k('MODE')} then ${k('4')} (<code>BASE-N</code>) — starts in Decimal (<code>DEC</code>).`,
          `Type any IP octet (e.g. <code>223</code>) and press ${k('=')}.`,
          `Press ${k('log')} (<code>BIN</code>) → instant 8-bit binary (<code>11011111</code>), zero powers-of-2 math!`,
          `To convert back: press ${k('BIN')}, enter the 8 bits, press ${k('=')}, then ${k('x²')} (<code>DEC</code>). Exit with ${k('MODE')} → ${k('1')}.`
        ],
        exAr: 'مثال: <code>223</code> ← <code>=</code> ← <code>BIN</code> ← <strong>11011111</strong>.',
        exEn: 'Example: <code>223</code> → <code>=</code> → <code>BIN</code> → <strong>11011111</strong>.'
      }
    ],
    ch05: [
      {
        target: 'sec-sim',
        titleAr: 'هامش الآلة: جمع مسارات Dijkstra / DV',
        titleEn: 'Casio fx-991ES: Fast Path Cost Sums',
        stepsAr: [
          `لما تجمع تكلفة مسار متعدد القفزات، اكتب أول وصلة واضغط ${k('=')} ثم اجمع كل وصلة جديدة بـ ${k('+')} (تستخدم <code>Ans</code> تلقائياً).`,
          `في معادلة <bdi dir="ltr">Bellman-Ford</bdi>، احفظ تكلفة كل جار بـ ${k('STO')} (<code>A, B, C</code>) عشان تراجع صفوف الجدول بسرعة بدون لخبطة.`
        ],
        stepsEn: [
          `When summing multi-hop paths, press ${k('=')} then chain ${k('+')} (auto-uses <code>Ans</code>) so you never slip under exam pressure.`,
          `For Bellman-Ford updates, store neighbor link costs in <code>A, B, C</code> via ${k('SHIFT')} + ${k('RCL')} for instant row checks.`
        ],
        exAr: 'تلميح: راجع دائماً إن عدد الخطوات في Dijkstra = عدد العقد.',
        exEn: 'Tip: Always verify Dijkstra runs exactly N iterations (one per node).'
      }
    ],
    ch06: [
      {
        target: 'sec-crc-sim',
        titleAr: 'هامش الآلة: التحقق من XOR في CRC',
        titleEn: 'Casio fx-991ES: CRC XOR Sanity Check',
        stepsAr: [
          `ادخل ${k('MODE')} ← ${k('4')} (<code>BASE-N</code>) ثم اضغط ${k('log')} (<code>BIN</code>).`,
          `اكتب أول 4 بت من المقسوم، ثم اضغط ${k('SHIFT')} ← ${k('3')} (قائمة <code>BASE</code>) واختر ${k('3')} (<code>xor</code>).`,
          `اكتب المولّد <code>G</code> واضغط ${k('=')} ← يعطيك ناتج الـ <code>XOR</code> بدقة 100%!`,
          `للعودة للوضع العادي اضغط ${k('MODE')} ← ${k('1')}.`
        ],
        stepsEn: [
          `Press ${k('MODE')} → ${k('4')} (<code>BASE-N</code>), then ${k('log')} (<code>BIN</code>).`,
          `Type the current 4-bit slice, press ${k('SHIFT')} → ${k('3')} (<code>BASE</code>), and pick ${k('3')} (<code>xor</code>).`,
          `Type generator <code>G</code> and press ${k('=')} → 100%-accurate XOR row!`,
          `Return to normal mode with ${k('MODE')} → ${k('1')}.`
        ],
        exAr: 'مثال: <code>1011 xor 1001</code> ← <strong>0010</strong> (الـ 10 الباقية بعد شطب الصفرين).',
        exEn: 'Example: <code>1011 xor 1001</code> → <strong>0010</strong>.'
      },
      {
        target: 'sec-csmacd',
        titleAr: 'هامش الآلة: كفاءة CSMA/CD بـ CALC',
        titleEn: 'Casio fx-991ES: CSMA/CD via CALC',
        stepsAr: [
          `اكتب القانون مرة وحدة: <code>1 ÷ (1 + 5A ÷ B)</code>.`,
          `اضغط ${k('CALC')}: أدخل <code>A = d_prop</code> ثم ${k('=')}، وأدخل <code>B = d_trans</code> (بنفس الوحدة، مثلاً كلاهما <code>µs</code>) ثم ${k('=')}.`,
          `تطلع الكفاءة فوراً ككسر عشري (اضرب في 100 للنسبة المئوية).`
        ],
        stepsEn: [
          `Type once: <code>1 ÷ (1 + 5A ÷ B)</code>.`,
          `Press ${k('CALC')}: enter <code>A = d_prop</code> → ${k('=')}, then <code>B = d_trans</code> (same unit, e.g. both <code>µs</code>) → ${k('=')}.`,
          `Reads efficiency directly as a decimal (×100 for %).`
        ],
        exAr: 'مثال: <code>A=5 µs, B=120 µs</code> ← <strong>0.8276</strong> (82.8%).',
        exEn: 'Example: <code>A=5 µs, B=120 µs</code> → <strong>0.8276</strong> (82.8%).'
      }
    ],
    ch08: [
      {
        target: 'sec-rsa-lab',
        titleAr: 'هامش الآلة: إيجاد d في 5 ثواني (TABLE)',
        titleEn: 'Casio fx-991ES: Find RSA d in 5 Seconds',
        stepsAr: [
          `بدل ما تجرب <code>k=1,2,3...</code> بيدك لحل <code>e·d ≡ 1 (mod φ)</code>، اضغط ${k('MODE')} ← ${k('7')} (<code>TABLE</code>).`,
          `اكتب الدالة: <code>(X × φ(n) + 1) ÷ e</code> (الحرف <code>X</code> هو ${k('ALPHA')} + ${k(')')}).`,
          `اضغط ${k('=')} ← حط <code>Start = 1</code> ← <code>End = 20</code> ← <code>Step = 1</code>.`,
          `انزل بالسهم في عمود <code>f(X)</code> — <strong>أول عدد صحيح بدون كسور</strong> يطلع لك هو المفتاح الخاص <code>d</code>!`,
          `لحساب <code>m^e mod n</code>: اقسم <code>m^e ÷ n</code>، اطرح العدد الصحيح، واضرب الكسر الباقي في <code>n</code>. (ارجع بـ ${k('MODE')} ← ${k('1')}).`
        ],
        stepsEn: [
          `Instead of guessing <code>k=1,2,3...</code> by hand for <code>e·d ≡ 1 (mod φ)</code>, press ${k('MODE')} → ${k('7')} (<code>TABLE</code>).`,
          `Enter <code>f(X) = (X × φ(n) + 1) ÷ e</code> (<code>X</code> is ${k('ALPHA')} + ${k(')')}).`,
          `Press ${k('=')} → set <code>Start = 1</code>, <code>End = 20</code>, <code>Step = 1</code>.`,
          `Scroll the <code>f(X)</code> column — the <strong>first whole integer</strong> is your exact private key <code>d</code>!`,
          `For <code>m^e mod n</code>: compute <code>m^e ÷ n</code>, subtract integer part, multiply decimal remainder by <code>n</code>. Exit via ${k('MODE')} → ${k('1')}.`
        ],
        exAr: 'مثال (φ=24, e=5): <code>(X×24+1)÷5</code> ← عند <code>X=1</code> يطلع <code>f(1) = 5</code> → إذن <strong>d = 5</strong> فوراً!',
        exEn: 'Example (φ=24, e=5): <code>(X×24+1)÷5</code> → at <code>X=1</code>, <code>f(1) = 5</code> → <strong>d = 5</strong> instantly!'
      }
    ]
  };

  const chKey = document.documentElement.getAttribute('data-chapter') || 'index';
  const secCards = SECTION_CASIO[chKey] || [];
  secCards.forEach(cfg => {
    const sec = document.getElementById(cfg.target);
    if (!sec || sec.querySelector('.casio-margin')) return;
    const aside = document.createElement('details');
    aside.className = 'casio-margin';
    aside.setAttribute('aria-label', cfg.titleEn);
    if (window.innerWidth >= 1620) aside.open = true;
    aside.innerHTML =
      '<summary>' +
        `<span><span data-ar-only>🖩 ${cfg.titleAr}</span><span data-en-only>🖩 ${cfg.titleEn}</span></span>` +
      '</summary>' +
      '<div class="casio-margin-sub"><span data-ar-only>خطوات <bdi dir="ltr">Casio fx-991ES PLUS</bdi>:</span><span data-en-only>Casio fx-991ES PLUS steps:</span></div>' +
      '<ol class="casio-steps">' +
        cfg.stepsAr.map((sAr, i) => `<li><span data-ar-only>${sAr}</span><span data-en-only>${cfg.stepsEn[i]}</span></li>`).join('') +
      '</ol>' +
      `<div class="casio-example"><span data-ar-only>${cfg.exAr}</span><span data-en-only>${cfg.exEn}</span></div>`;
    const hdr = sec.querySelector('.sheet-header');
    if (hdr && hdr.nextSibling) sec.insertBefore(aside, hdr.nextSibling);
    else sec.insertBefore(aside, sec.firstChild);
  });
})();
