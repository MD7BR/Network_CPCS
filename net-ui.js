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
})();
