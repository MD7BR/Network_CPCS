/* ==========================================================================
   CPCS 371 — Dual-Mode Kinetic rdt 2.2 & rdt 3.0 Sender FSM Tracer
   Follows COURSE_DESIGN_RULES (Rules 11, 16, 19, 20):
   - Show Me First (ورّني أول) & Try It Yourself (جرّب بيدك) clickable SVG states
   - Protocol toggle: rdt 2.2 (NAK-free) vs rdt 3.0 (Timer + Loss)
   - Randomized event traces (🎲 مسألة جديدة)
   ========================================================================== */
(function () {
  'use strict';

  const STATES = [
    { id: 'W0', cx: 145, cy: 86,  l1: 'Wait for', l2: 'call 0', l3: 'from above' },
    { id: 'A0', cx: 535, cy: 86,  l1: 'Wait for', l2: 'ACK 0',  l3: '(pkt0 sent)' },
    { id: 'W1', cx: 535, cy: 244, l1: 'Wait for', l2: 'call 1', l3: 'from above' },
    { id: 'A1', cx: 145, cy: 244, l1: 'Wait for', l2: 'ACK 1',  l3: '(pkt1 sent)' },
  ];

  // Deterministic FSM transition rules for rdt 2.2 and rdt 3.0
  function stepFsm(proto, state, ev) {
    if (state === 'W0' && ev === 'SEND') {
      return {
        next: 'A0', edge: 'W0-A0',
        action: proto === 'rdt30' ? 'udt_send(pkt0) ; start_timer' : 'udt_send(pkt0)',
        ar: 'التطبيق سلّم بيانات ← أرسلنا <code>pkt0</code>' + (proto === 'rdt30' ? ' وشغّلنا المؤقت (Timer)' : '') + ' وانتقلنا لحالة انتظار <code>ACK 0</code>.',
        en: 'App called rdt_send → sent <code>pkt0</code>' + (proto === 'rdt30' ? ' & started timer' : '') + ', moved to Wait for ACK 0.'
      };
    }
    if (state === 'A0') {
      if (ev === 'ACK0_OK') {
        return {
          next: 'W1', edge: 'A0-W1',
          action: proto === 'rdt30' ? 'stop_timer' : 'Λ (done)',
          ar: 'وصل <code>ACK 0</code> سليم! ' + (proto === 'rdt30' ? 'نوقف المؤقت و' : '') + 'ننتقل لانتظار بيانات جديدة برقم تسلسل <code>1</code>.',
          en: 'Valid <code>ACK 0</code> received! ' + (proto === 'rdt30' ? 'Stop timer and ' : '') + 'advance to Wait for call 1.'
        };
      }
      if (ev === 'CORRUPT_OR_ACK1') {
        if (proto === 'rdt22') {
          return {
            next: 'A0', edge: 'A0-LOOP',
            action: 'udt_send(pkt0) [retransmit!]',
            ar: 'في <code>rdt 2.2</code>: وصل <code>ACK 1</code> (مكرر) أو <code>ACK</code> تالف ← نعيد إرسال <code>pkt0</code> فوراً ونبقى في <code>Wait for ACK 0</code>!',
            en: 'In <code>rdt 2.2</code>: corrupt or duplicate <code>ACK 1</code> → retransmit <code>pkt0</code> immediately and stay in Wait for ACK 0!'
          };
        }
        return {
          next: 'A0', edge: 'A0-LOOP',
          action: 'Λ (ignore — wait for timeout)',
          ar: 'في <code>rdt 3.0</code>: وصل <code>ACK</code> تالف أو <code>ACK 1</code> مكرر ← <strong>لا نعيد الإرسال فوراً!</strong> نتجاهله وننتظر الـ <code>Timeout</code> ونبقى في <code>Wait for ACK 0</code>.',
          en: 'In <code>rdt 3.0</code>: corrupt or duplicate <code>ACK 1</code> → <strong>do nothing (ignore)</strong>, let timeout handle loss, stay in Wait for ACK 0.'
        };
      }
      if (ev === 'TIMEOUT') {
        return {
          next: 'A0', edge: 'A0-LOOP',
          action: 'udt_send(pkt0) ; start_timer',
          ar: 'انتهى المؤقت (<code>Timeout</code>) بسبب فقدان <code>pkt0</code> أو <code>ACK 0</code> ← نعيد إرسال <code>pkt0</code> ونعيد تشغيل المؤقت ونبقى في <code>Wait for ACK 0</code>.',
          en: '<code>Timeout</code> fired (pkt0 or ACK 0 lost) → retransmit <code>pkt0</code>, restart timer, stay in Wait for ACK 0.'
        };
      }
    }
    if (state === 'W1' && ev === 'SEND') {
      return {
        next: 'A1', edge: 'W1-A1',
        action: proto === 'rdt30' ? 'udt_send(pkt1) ; start_timer' : 'udt_send(pkt1)',
        ar: 'التطبيق سلّم بيانات جديدة ← أرسلنا <code>pkt1</code>' + (proto === 'rdt30' ? ' وشغّلنا المؤقت' : '') + ' وانتقلنا لحالة انتظار <code>ACK 1</code>.',
        en: 'App called rdt_send → sent <code>pkt1</code>' + (proto === 'rdt30' ? ' & started timer' : '') + ', moved to Wait for ACK 1.'
      };
    }
    if (state === 'A1') {
      if (ev === 'ACK1_OK') {
        return {
          next: 'W0', edge: 'A1-W0',
          action: proto === 'rdt30' ? 'stop_timer' : 'Λ (done)',
          ar: 'وصل <code>ACK 1</code> سليم! ' + (proto === 'rdt30' ? 'نوقف المؤقت و' : '') + 'نرجع للبداية: <code>Wait for call 0</code>.',
          en: 'Valid <code>ACK 1</code> received! ' + (proto === 'rdt30' ? 'Stop timer and ' : '') + 'cycle back to Wait for call 0.'
        };
      }
      if (ev === 'CORRUPT_OR_ACK0') {
        if (proto === 'rdt22') {
          return {
            next: 'A1', edge: 'A1-LOOP',
            action: 'udt_send(pkt1) [retransmit!]',
            ar: 'في <code>rdt 2.2</code>: وصل <code>ACK 0</code> مكرر أو تالف ← نعيد إرسال <code>pkt1</code> ونبقى في <code>Wait for ACK 1</code>.',
            en: 'In <code>rdt 2.2</code>: corrupt or duplicate <code>ACK 0</code> → retransmit <code>pkt1</code> and stay in Wait for ACK 1.'
          };
        }
        return {
          next: 'A1', edge: 'A1-LOOP',
          action: 'Λ (ignore — wait for timeout)',
          ar: 'في <code>rdt 3.0</code>: نتجاهل الـ <code>ACK</code> التالف/المكرر ونبقى في <code>Wait for ACK 1</code> حتى ينتهي المؤقت أو يصل <code>ACK 1</code> سليم.',
          en: 'In <code>rdt 3.0</code>: ignore corrupt/duplicate ACK, stay in Wait for ACK 1 until timeout or valid ACK 1.'
        };
      }
      if (ev === 'TIMEOUT') {
        return {
          next: 'A1', edge: 'A1-LOOP',
          action: 'udt_send(pkt1) ; start_timer',
          ar: 'انتهى المؤقت (<code>Timeout</code>) ← نعيد إرسال <code>pkt1</code> ونشغّل المؤقت من جديد ونبقى في <code>Wait for ACK 1</code>.',
          en: '<code>Timeout</code> fired → retransmit <code>pkt1</code>, restart timer, stay in Wait for ACK 1.'
        };
      }
    }
    return { next: state, edge: '', action: 'Λ', ar: '', en: '' };
  }

  function makeScenario(proto) {
    // Generate a realistic 5-event trace that exercises both normal flow + error/loss loop
    const glitch0 = proto === 'rdt30'
      ? (Math.random() < 0.5 ? 'TIMEOUT' : 'CORRUPT_OR_ACK1')
      : 'CORRUPT_OR_ACK1';
    const glitch1 = proto === 'rdt30'
      ? (glitch0 === 'TIMEOUT' ? 'CORRUPT_OR_ACK0' : 'TIMEOUT')
      : 'CORRUPT_OR_ACK0';
    const templates = [
      ['SEND', glitch0, 'ACK0_OK', 'SEND', 'ACK1_OK'],
      ['SEND', 'ACK0_OK', 'SEND', glitch1, 'ACK1_OK'],
      ['SEND', glitch0, 'ACK0_OK', 'SEND', glitch1],
    ];
    const evs = templates[Math.floor(Math.random() * templates.length)];
    const steps = [];
    let cur = 'W0';
    evs.forEach((ev, idx) => {
      const res = stepFsm(proto, cur, ev);
      steps.push({ idx, from: cur, ev, ...res });
      cur = res.next;
    });
    return steps;
  }

  const EV_LABEL = {
    SEND:            { ar: 'rdt_send(data)',            en: 'rdt_send(data)' },
    ACK0_OK:         { ar: 'ACK 0 سليم (notcorrupt)',   en: 'Valid ACK 0' },
    ACK1_OK:         { ar: 'ACK 1 سليم (notcorrupt)',   en: 'Valid ACK 1' },
    CORRUPT_OR_ACK1: { ar: 'ACK تالف أو ACK 1 مكرر',    en: 'Corrupt or Dup ACK 1' },
    CORRUPT_OR_ACK0: { ar: 'ACK تالف أو ACK 0 مكرر',    en: 'Corrupt or Dup ACK 0' },
    TIMEOUT:         { ar: 'انتهاء المؤقت (Timeout)',    en: 'Timeout (pkt/ACK lost)' },
  };

  function mountRdtFsm() {
    const root = document.getElementById('rdt-fsm-stage');
    if (!root) return;

    let proto = 'rdt30';
    let mode = 'demo'; // 'demo' | 'diy'
    let steps = makeScenario(proto);
    let stepIdx = 0;   // number of completed transitions (0..steps.length)
    let curState = 'W0';
    let lastEdge = '';
    let lastMsg = null;

    function buildSvg() {
      const isPaper = document.documentElement.getAttribute('data-theme') === 'paper';
      const bgNode = isPaper ? '#f3eee3' : '#16202e';
      const strokeIdle = isPaper ? '#64748b' : '#4b6382';
      const textMain = isPaper ? '#1a2430' : '#eae7e0';
      const textSub = isPaper ? '#475569' : '#9fb3c8';
      const edgeIdle = isPaper ? '#94a3b8' : '#3d516b';
      const edgeAct = '#38bdf8';
      const loopAct = '#f59e0b';

      const edgeColor = id => (lastEdge === id ? (id.includes('LOOP') ? loopAct : edgeAct) : edgeIdle);
      const edgeWidth = id => (lastEdge === id ? 3.2 : 1.7);
      const edgeMarker = id => (lastEdge === id ? (id.includes('LOOP') ? 'url(#rdt-arr-loop)' : 'url(#rdt-arr-act)') : 'url(#rdt-arr-idle)');

      const nodesHtml = STATES.map(st => {
        const isAct = st.id === curState;
        const clickable = mode === 'diy' && stepIdx < steps.length;
        const fill = isAct ? (isPaper ? '#dbeafe' : '#1a365d') : bgNode;
        const stroke = isAct ? '#38bdf8' : strokeIdle;
        const sw = isAct ? 3 : 1.8;
        return `
          <g class="rdt-node${clickable ? ' is-clickable' : ''}" data-state="${st.id}" style="cursor:${clickable ? 'pointer' : 'default'};">
            <ellipse cx="${st.cx}" cy="${st.cy}" rx="82" ry="40" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" class="${isAct ? 'svg-node-pulse' : ''}"/>
            <text x="${st.cx}" y="${st.cy - 10}" text-anchor="middle" fill="${textMain}" font-size="11.5" font-weight="700">${st.l1}</text>
            <text x="${st.cx}" y="${st.cy + 6}" text-anchor="middle" fill="${isAct ? '#38bdf8' : textMain}" font-size="12.5" font-weight="700">${st.l2}</text>
            <text x="${st.cx}" y="${st.cy + 21}" text-anchor="middle" fill="${textSub}" font-size="10">${st.l3}</text>
          </g>
        `;
      }).join('');

      const loopLabel = proto === 'rdt22' ? 'corrupt / dup ACK → retransmit' : 'corrupt/dup: ignore | timeout: resend';

      return `
        <svg viewBox="0 0 680 330" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:680px;height:auto;display:block;margin-inline:auto;font-family:var(--font-mono);">
          <defs>
            <marker id="rdt-arr-idle" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M0 1.2 L9 5 L0 8.8 z" fill="${edgeIdle}"/></marker>
            <marker id="rdt-arr-act"  viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7.5" markerHeight="7.5" orient="auto"><path d="M0 1.2 L9 5 L0 8.8 z" fill="${edgeAct}"/></marker>
            <marker id="rdt-arr-loop" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7.5" markerHeight="7.5" orient="auto"><path d="M0 1.2 L9 5 L0 8.8 z" fill="${loopAct}"/></marker>
          </defs>

          <!-- W0 -> A0 (Top) -->
          <path d="M 227 72 Q 340 42 453 72" fill="none" stroke="${edgeColor('W0-A0')}" stroke-width="${edgeWidth('W0-A0')}" marker-end="${edgeMarker('W0-A0')}"/>
          <text x="340" y="45" text-anchor="middle" fill="${edgeColor('W0-A0')}" font-size="10.5" font-weight="600">rdt_send → pkt0${proto === 'rdt30' ? ' + timer' : ''}</text>

          <!-- A0 -> W1 (Right) -->
          <path d="M 552 126 Q 582 165 552 204" fill="none" stroke="${edgeColor('A0-W1')}" stroke-width="${edgeWidth('A0-W1')}" marker-end="${edgeMarker('A0-W1')}"/>
          <text x="615" y="169" text-anchor="middle" fill="${edgeColor('A0-W1')}" font-size="10.5" font-weight="600">ACK 0 OK</text>

          <!-- W1 -> A1 (Bottom) -->
          <path d="M 453 258 Q 340 288 227 258" fill="none" stroke="${edgeColor('W1-A1')}" stroke-width="${edgeWidth('W1-A1')}" marker-end="${edgeMarker('W1-A1')}"/>
          <text x="340" y="295" text-anchor="middle" fill="${edgeColor('W1-A1')}" font-size="10.5" font-weight="600">rdt_send → pkt1${proto === 'rdt30' ? ' + timer' : ''}</text>

          <!-- A1 -> W0 (Left) -->
          <path d="M 128 204 Q 98 165 128 126" fill="none" stroke="${edgeColor('A1-W0')}" stroke-width="${edgeWidth('A1-W0')}" marker-end="${edgeMarker('A1-W0')}"/>
          <text x="65" y="169" text-anchor="middle" fill="${edgeColor('A1-W0')}" font-size="10.5" font-weight="600">ACK 1 OK</text>

          <!-- Self-loop on A0 -->
          <path d="M 588 54 C 655 12, 668 95, 616 98" fill="none" stroke="${edgeColor('A0-LOOP')}" stroke-width="${edgeWidth('A0-LOOP')}" stroke-dasharray="4 3" marker-end="${edgeMarker('A0-LOOP')}"/>
          <text x="540" y="18" text-anchor="middle" fill="${edgeColor('A0-LOOP')}" font-size="9.5">${loopLabel}</text>

          <!-- Self-loop on A1 -->
          <path d="M 92 276 C 25 318, 12 235, 64 232" fill="none" stroke="${edgeColor('A1-LOOP')}" stroke-width="${edgeWidth('A1-LOOP')}" stroke-dasharray="4 3" marker-end="${edgeMarker('A1-LOOP')}"/>
          <text x="145" y="320" text-anchor="middle" fill="${edgeColor('A1-LOOP')}" font-size="9.5">${loopLabel}</text>

          ${nodesHtml}
        </svg>
      `;
    }

    function render() {
      const done = stepIdx >= steps.length;
      const nextStep = !done ? steps[stepIdx] : null;
      const tracePills = steps.map((s, i) => {
        const cls = i < stepIdx ? 'is-done' : (i === stepIdx ? 'is-cur' : '');
        const bg = i < stepIdx ? 'rgba(85,196,154,0.16)' : (i === stepIdx ? 'rgba(229,169,76,0.22)' : 'rgba(234,231,224,0.05)');
        const bd = i < stepIdx ? 'rgba(85,196,154,0.45)' : (i === stepIdx ? '#e5a94c' : 'var(--navy-line)');
        return `<span style="padding:3px 8px;border-radius:6px;font-size:0.78rem;border:1px solid ${bd};background:${bg};">t=${i}: <span data-ar-only>${EV_LABEL[s.ev].ar}</span><span data-en-only>${EV_LABEL[s.ev].en}</span></span>`;
      }).join('');

      let statusHtml = '';
      if (lastMsg) {
        statusHtml = `<span data-ar-only>${lastMsg.ar}</span><span data-en-only>${lastMsg.en}</span>`;
      } else if (mode === 'diy' && nextStep) {
        statusHtml = `<span data-ar-only>أنت الآن في الحالة <code>${curState}</code>، وحدث: <strong>${EV_LABEL[nextStep.ev].ar}</strong> — اضغط على الدائرة التي يجب أن ينتقل إليها المرسل!</span>` +
                     `<span data-en-only>Current state: <code>${curState}</code>, Event: <strong>${EV_LABEL[nextStep.ev].en}</strong> — click the next FSM state circle!</span>`;
      } else {
        statusHtml = `<span data-ar-only>اضغط «الخطوة التالية» لتتبع انتقالات <code>${proto === 'rdt30' ? 'rdt 3.0' : 'rdt 2.2'}</code> خطوة بخطوة.</span>` +
                     `<span data-en-only>Click "Next Step" to trace <code>${proto === 'rdt30' ? 'rdt 3.0' : 'rdt 2.2'}</code> state transitions.</span>`;
      }

      root.innerHTML = `
        <div class="stage-top">
          <div>
            <div class="stage-title"><span data-ar-only>متتبع آلة الحالات المحدودة (<bdi dir="ltr">Sender FSM: rdt 2.2 vs rdt 3.0</bdi>)</span><span data-en-only>Interactive Sender FSM Tracer (rdt 2.2 vs rdt 3.0)</span></div>
            <div class="stage-subtitle"><span data-ar-only>شاهد الفرق القاتل: <code>rdt 2.2</code> يعيد الإرسال عند ACK تالف/مكرر، أما <code>rdt 3.0</code> يتجاهله وينتظر الـ Timeout!</span><span data-en-only>Key exam difference: <code>rdt 2.2</code> retransmits on corrupt/dup ACK, while <code>rdt 3.0</code> ignores it and relies on Timeout!</span></div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:8px;">
            <div class="mode-chooser">
              <button type="button" class="mode-btn${proto === 'rdt22' ? ' active' : ''}" data-rdt-proto="rdt22">rdt 2.2</button>
              <button type="button" class="mode-btn${proto === 'rdt30' ? ' active' : ''}" data-rdt-proto="rdt30">rdt 3.0</button>
            </div>
            <div class="mode-chooser">
              <button type="button" class="mode-btn${mode === 'demo' ? ' active' : ''}" data-rdt-mode="demo"><span data-ar-only>ورّني أول</span><span data-en-only>Show Me First</span></button>
              <button type="button" class="mode-btn${mode === 'diy' ? ' active' : ''}" data-rdt-mode="diy"><span data-ar-only>جرّب بيدك</span><span data-en-only>Try It Yourself</span></button>
            </div>
          </div>
        </div>
        ${mode === 'diy' && !done ? `<div class="ux-hint-bar"><span data-ar-only>👆 اضغط مباشرة على دائرة الحالة التالية في المخطط (بما فيها نفس الحالة إذا كان هناك Self-Loop)!</span><span data-en-only>👆 Click the next state circle directly on the diagram (including the SAME state for a self-loop)!</span></div>` : ''}
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-block-end:10px;">${tracePills}</div>
        <div class="track-viewport">${buildSvg()}</div>
        <div class="stage-controls">
          <div class="ctrl-group">
            ${mode === 'demo' ? `<button type="button" class="ctrl-btn primary" data-rdt-next ${done ? 'disabled' : ''}><span data-ar-only>الخطوة التالية ←</span><span data-en-only>Next Step →</span></button>` : ''}
            <button type="button" class="ctrl-btn" data-rdt-reset><span data-ar-only>إعادة</span><span data-en-only>Reset</span></button>
            <button type="button" class="ctrl-btn" data-rdt-rand><span data-ar-only>🎲 سيناريو عشوائي</span><span data-en-only>🎲 Random Trace</span></button>
          </div>
          <div style="font-family:var(--font-mono);font-size:0.82rem;color:var(--accent-bright);">Step ${stepIdx} / ${steps.length} · State: ${curState}</div>
        </div>
        <div class="stage-status">${statusHtml}</div>
      `;

      root.querySelectorAll('[data-rdt-proto]').forEach(b => {
        b.onclick = () => { proto = b.dataset.rdtProto; steps = makeScenario(proto); stepIdx = 0; curState = 'W0'; lastEdge = ''; lastMsg = null; render(); };
      });
      root.querySelectorAll('[data-rdt-mode]').forEach(b => {
        b.onclick = () => { mode = b.dataset.rdtMode; stepIdx = 0; curState = 'W0'; lastEdge = ''; lastMsg = null; render(); };
      });
      const nextBtn = root.querySelector('[data-rdt-next]');
      if (nextBtn) {
        nextBtn.onclick = () => {
          if (stepIdx >= steps.length) return;
          const s = steps[stepIdx];
          curState = s.next;
          lastEdge = s.edge;
          lastMsg = {
            ar: `<strong>الإجراء:</strong> <code>${s.action}</code> — ${s.ar}`,
            en: `<strong>Action:</strong> <code>${s.action}</code> — ${s.en}`
          };
          stepIdx++;
          render();
        };
      }
      root.querySelector('[data-rdt-reset]').onclick = () => { stepIdx = 0; curState = 'W0'; lastEdge = ''; lastMsg = null; render(); };
      root.querySelector('[data-rdt-rand]').onclick = () => { steps = makeScenario(proto); stepIdx = 0; curState = 'W0'; lastEdge = ''; lastMsg = null; render(); };

      if (mode === 'diy' && !done) {
        root.querySelectorAll('.rdt-node').forEach(node => {
          node.onclick = () => {
            const picked = node.dataset.state;
            const s = steps[stepIdx];
            if (picked === s.next) {
              curState = s.next;
              lastEdge = s.edge;
              stepIdx++;
              lastMsg = stepIdx >= steps.length
                ? { ar: `✓ ممتاز! أنهيت تتبع آلة الحالات بالكامل بدون أخطاء. <code>${s.action}</code>`, en: `✓ Complete! You traced the entire FSM accurately. <code>${s.action}</code>` }
                : { ar: `✓ صح! <code>${s.action}</code> — الحين الحدث التالي: <strong>${EV_LABEL[steps[stepIdx].ev].ar}</strong> (اضغط الحالة التالية).`, en: `✓ Correct! <code>${s.action}</code> — Next event: <strong>${EV_LABEL[steps[stepIdx].ev].en}</strong>.` };
              render();
            } else {
              lastMsg = {
                ar: `✕ ليس <code>${picked}</code>! تذكّر: في الحالة <code>${curState}</code> عند حدث <strong>${EV_LABEL[s.ev].ar}</strong> — هل ننتقل أم نبقى في نفس الحالة؟ جرّب مرة ثانية.`,
                en: `✕ Not <code>${picked}</code>! In state <code>${curState}</code> on <strong>${EV_LABEL[s.ev].en}</strong>, check whether the sender advances or stays in a self-loop.`
              };
              render();
            }
          };
        });
      }
    }

    window.addEventListener('net:theme', render);
    render();
  }

  document.addEventListener('DOMContentLoaded', mountRdtFsm);
})();
