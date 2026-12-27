/* ==========================================================================
   CPCS 371 — Offline Kurose & Ross (UMass Wayback-Verified) Interactive Exercises
   Self-contained, procedural random problem generators with instant grading,
   tabbed multi-exercise workbenches, and step-by-step solutions.
   100% file:// offline — zero CDN dependencies.
   ========================================================================== */
(function () {
  'use strict';

  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const round2 = v => Math.round(v * 100) / 100;
  const round4 = v => Math.round(v * 10000) / 10000;
  const comb = (n, k) => {
    if (k < 0 || k > n) return 0;
    let r = 1;
    for (let i = 1; i <= Math.min(k, n - k); i++) r = (r * (n - i + 1)) / i;
    return Math.round(r);
  };
  const approxEq = (userVal, target, tol = 0.06) => {
    const n = parseFloat(String(userVal).replace(/,/g, '').trim());
    if (Number.isNaN(n)) return false;
    return Math.abs(n - target) <= Math.max(tol, Math.abs(target) * 0.02);
  };

  function bindChecker(root, fields, buildSolutionHtml) {
    const checkBtn = root.querySelector('[data-umass-check]');
    const solBtn = root.querySelector('[data-umass-sol]');
    const solBox = root.querySelector('[data-umass-solbox]');
    if (solBox) solBox.hidden = true;

    if (checkBtn) {
      checkBtn.onclick = () => {
        let okCount = 0;
        fields.forEach(f => {
          const inp = root.querySelector(`[data-field="${f.id}"]`);
          const fb = root.querySelector(`[data-fb="${f.id}"]`);
          if (!inp || !fb) return;
          const raw = String(inp.value).trim();
          let ok = false;
          if (f.exactCI) ok = raw.toLowerCase() === String(f.answer).toLowerCase();
          else if (f.exact) ok = raw.replace(/\s+/g, '') === String(f.answer).replace(/\s+/g, '');
          else ok = approxEq(raw, f.answer, f.tol ?? 0.06);
          fb.className = 'umass-fb ' + (ok ? 'is-ok' : 'is-err');
          fb.innerHTML = ok
            ? '<span data-ar-only>✓ صح</span><span data-en-only>✓ Correct</span>'
            : '<span data-ar-only>✕ حاول</span><span data-en-only>✕ Retry</span>';
          if (ok) okCount++;
        });
        const summary = root.querySelector('[data-umass-summary]');
        if (summary) {
          summary.innerHTML = okCount === fields.length
            ? '<span class="umass-fb is-ok"><span data-ar-only>ممتاز! كل الإجابات صحيحة.</span><span data-en-only>All answers correct!</span></span>'
            : `<span class="umass-fb is-err"><span data-ar-only>صححت ${okCount} من ${fields.length} — راجع الخطوات أو اضغط إظهار الحل.</span><span data-en-only>${okCount} / ${fields.length} correct — check your steps or click Show Solution.</span></span>`;
        }
      };
    }
    if (solBtn && solBox) {
      solBtn.onclick = () => {
        solBox.innerHTML = buildSolutionHtml();
        solBox.hidden = !solBox.hidden;
      };
    }
  }

  function mountTabs(el, tabs) {
    let active = 0;
    function draw() {
      const bar = tabs.map((t, i) =>
        `<button type="button" class="mode-btn${i === active ? ' active' : ''}" data-utab="${i}"><span data-ar-only>${t.ar}</span><span data-en-only>${t.en}</span></button>`
      ).join('');
      el.innerHTML = `
        <div class="stage-top">
          <div class="mode-chooser" role="tablist">${bar}</div>
          <button type="button" class="ctrl-btn" data-umass-rand><span data-ar-only>🎲 مسألة جديدة</span><span data-en-only>🎲 New Problem</span></button>
        </div>
        <div data-umass-body></div>
      `;
      el.querySelectorAll('[data-utab]').forEach(btn => {
        btn.onclick = () => { active = Number(btn.dataset.utab); draw(); };
      });
      const body = el.querySelector('[data-umass-body]');
      el.querySelector('[data-umass-rand]').onclick = () => tabs[active].render(body);
      tabs[active].render(body);
    }
    draw();
  }

  /* ==================== CH 01: Delay/Throughput + Packet vs Circuit Switching ==================== */
  function mountCh01() {
    const el = document.getElementById('umass-ch01');
    if (!el) return;

    function renderDelay(body) {
      const L_bytes = pick([1000, 1250, 1500, 2000]);
      const L_bits = L_bytes * 8;
      const R_mbps = pick([2, 4, 5, 8, 10]);
      const d_km = pick([2000, 2500, 3000, 4000, 5000]);
      const N_links = pick([2, 3, 4]);
      const d_proc = pick([1, 2, 3]);

      const d_trans = round2(L_bits / (R_mbps * 1e3));
      const d_prop = round2(d_km / 250);
      const d_end = round2(N_links * (d_proc + d_trans + d_prop));

      const Rs = pick([10, 15, 20, 30]);
      const Rc = pick([12, 18, 25, 40]);
      const R_core = pick([40, 60, 80, 100]);
      const N_flows = pick([4, 5, 8, 10]);
      const thru = round2(Math.min(Rs, Rc, R_core / N_flows));

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>الجزء أ (<bdi dir="ltr">end-end-delay.php</bdi>):</strong> حزمة حجمها <code>L = ${L_bytes} bytes</code> (<bdi dir="ltr">${L_bits} bits</bdi>) تمر عبر <code>N = ${N_links}</code> وصلات متماثلة، <code>R = ${R_mbps} Mbps</code>، <code>d = ${d_km} km</code>، <code>s = 2.5×10⁸ m/s</code> (<code>250 km/ms</code>)، و <code>d_proc = ${d_proc} ms</code> لكل عقدة.</div>
          <div data-en-only><strong>Part A (end-end-delay.php):</strong> Packet <code>L = ${L_bytes} bytes</code> (${L_bits} bits) crosses <code>N = ${N_links}</code> identical links: <code>R = ${R_mbps} Mbps</code>, <code>d = ${d_km} km</code>, <code>s = 2.5×10⁸ m/s</code> (250 km/ms), <code>d_proc = ${d_proc} ms</code>/hop.</div>
          <div style="margin-top:6px;" data-ar-only><strong>الجزء ب (<bdi dir="ltr">end-end-throughput-simple.php</bdi>):</strong> <code>R_s = ${Rs} Mbps</code>، <code>R_c = ${Rc} Mbps</code>، وصلة مشتركة <code>R = ${R_core} Mbps</code> بين <code>${N_flows}</code> اتصالات.</div>
          <div style="margin-top:6px;" data-en-only><strong>Part B (end-end-throughput-simple.php):</strong> <code>R_s = ${Rs} Mbps</code>, <code>R_c = ${Rc} Mbps</code>, shared link <code>R = ${R_core} Mbps</code> shared by <code>${N_flows}</code> flows.</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) تأخير الإرسال للوصلة <code>d_trans = L/R</code> (<code>ms</code>):</span><span data-en-only>1) Single-link transmission delay <code>d_trans</code> (<code>ms</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="dtrans" placeholder="ms" /><span class="umass-fb" data-fb="dtrans"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) تأخير الانتشار للوصلة <code>d_prop = d/s</code> (<code>ms</code>):</span><span data-en-only>2) Single-link propagation delay <code>d_prop</code> (<code>ms</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="dprop" placeholder="ms" /><span class="umass-fb" data-fb="dprop"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) التأخير الكلي <code>d_end-end</code> (<code>ms</code>):</span><span data-en-only>3) Total end-to-end delay <code>d_end-end</code> (<code>ms</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="dend" placeholder="ms" /><span class="umass-fb" data-fb="dend"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>4) الإنتاجية للاتصال الواحد <code>min(R_s, R_c, R/N)</code> (<code>Mbps</code>):</span><span data-en-only>4) Per-flow bottleneck throughput (<code>Mbps</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="thru" placeholder="Mbps" /><span class="umass-fb" data-fb="thru"></span></div>
          </div>
        </div>
        <div class="stage-controls">
          <div class="ctrl-group">
            <button type="button" class="ctrl-btn primary" data-umass-check><span data-ar-only>تحقق من الإجابات</span><span data-en-only>Check Answers</span></button>
            <button type="button" class="ctrl-btn" data-umass-sol><span data-ar-only>إظهار / إخفاء الحل</span><span data-en-only>Show / Hide Solution</span></button>
          </div>
          <div data-umass-summary></div>
        </div>
        <div class="umass-sol" data-umass-solbox hidden></div>
      `;
      bindChecker(body, [
        { id: 'dtrans', answer: d_trans },
        { id: 'dprop', answer: d_prop },
        { id: 'dend', answer: d_end },
        { id: 'thru', answer: thru },
      ], () => `
        <div><strong>d_trans</strong> = ${L_bits} / (${R_mbps}×10³) = <strong>${d_trans} ms</strong></div>
        <div><strong>d_prop</strong> = ${d_km} / 250 = <strong>${d_prop} ms</strong></div>
        <div><strong>d_end-end</strong> = ${N_links} × (${d_proc} + ${d_trans} + ${d_prop}) = <strong>${d_end} ms</strong></div>
        <div><strong>Throughput</strong> = min(${Rs}, ${Rc}, ${R_core}/${N_flows}) = <strong>${thru} Mbps</strong></div>
      `);
    }

    function renderPsCs(body) {
      const C = pick([100, 150, 200]);
      const B = pick([20, 25, 50]);
      const Ncs = Math.floor(C / B);
      const Nps = Ncs + pick([4, 6, 8]);
      const p = pick([0.1, 0.2]);
      const k = Math.min(3, Nps - 1);

      const probSpecific = round4(p * Math.pow(1 - p, Nps - 1));
      const probExactOne = round4(Nps * p * Math.pow(1 - p, Nps - 1));
      const probExactK = round4(comb(Nps, k) * Math.pow(p, k) * Math.pow(1 - p, Nps - k));
      let probMore = 0;
      for (let i = Ncs + 1; i <= Nps; i++) {
        probMore += comb(Nps, i) * Math.pow(p, i) * Math.pow(1 - p, Nps - i);
      }
      probMore = round4(probMore);

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">ps_versus_cs.php</bdi> — خارج الدليل لكنه مهم جداً):</strong> وصلة سعتها <code>C = ${C} Mbps</code>. كل مستخدم يحتاج <code>B = ${B} Mbps</code> عند الإرسال، ويكون نشطاً بنسبة <code>p = ${p}</code> من الوقت. عدد مستخدمي <bdi dir="ltr">Packet Switching</bdi> هو <code>N = ${Nps}</code>.</div>
          <div data-en-only><strong>UMass Exercise (ps_versus_cs.php — Outside Study Guide, High Exam Risk):</strong> Link capacity <code>C = ${C} Mbps</code>. Each user requires <code>B = ${B} Mbps</code> when active and transmits <code>p = ${p}</code> of the time. Packet-switching user count: <code>N = ${Nps}</code>.</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) أقصى عدد مستخدمين في <bdi dir="ltr">Circuit Switching</bdi> (<code>⌊C/B⌋</code>):</span><span data-en-only>1) Max users supported under Circuit Switching (<code>⌊C/B⌋</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="ncs" placeholder="integer" /><span class="umass-fb" data-fb="ncs"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) احتمال أن مستخدماً <strong>محدداً</strong> يرسل والباقي خاملون <code>p(1−p)^(N−1)</code>:</span><span data-en-only>2) Prob. a <strong>specific</strong> user is active &amp; all others idle:</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="p1" placeholder="0.xxxx" /><span class="umass-fb" data-fb="p1"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) احتمال أن <strong>أي مستخدم واحد فقط</strong> يرسل <code>N·p(1−p)^(N−1)</code>:</span><span data-en-only>3) Prob. <strong>exactly one</strong> (any) user is transmitting:</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="pany1" placeholder="0.xxxx" /><span class="umass-fb" data-fb="pany1"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>4) احتمال أن <strong>بالضبط ${k}</strong> مستخدمين يرسلون معاً <code>C(N,${k})·p^${k}(1−p)^(N−${k})</code>:</span><span data-en-only>4) Prob. <strong>exactly ${k}</strong> users transmit simultaneously:</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="pk" placeholder="0.xxxx" /><span class="umass-fb" data-fb="pk"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>5) احتمال أن <strong>أكثر من ${Ncs}</strong> مستخدمين يرسلون معاً (حدوث ازدحام):</span><span data-en-only>5) Prob. <strong>more than ${Ncs}</strong> users transmit simultaneously:</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="pmore" placeholder="0.xxxx" /><span class="umass-fb" data-fb="pmore"></span></div>
          </div>
        </div>
        <div class="stage-controls">
          <div class="ctrl-group">
            <button type="button" class="ctrl-btn primary" data-umass-check><span data-ar-only>تحقق من الإجابات</span><span data-en-only>Check Answers</span></button>
            <button type="button" class="ctrl-btn" data-umass-sol><span data-ar-only>إظهار / إخفاء الحل</span><span data-en-only>Show / Hide Solution</span></button>
          </div>
          <div data-umass-summary></div>
        </div>
        <div class="umass-sol" data-umass-solbox hidden></div>
      `;
      bindChecker(body, [
        { id: 'ncs', answer: Ncs, exact: true },
        { id: 'p1', answer: probSpecific, tol: 0.002 },
        { id: 'pany1', answer: probExactOne, tol: 0.003 },
        { id: 'pk', answer: probExactK, tol: 0.003 },
        { id: 'pmore', answer: probMore, tol: 0.003 },
      ], () => `
        <div><strong>N_cs</strong> = ⌊${C} / ${B}⌋ = <strong>${Ncs}</strong> (so ${Nps} users CANNOT be supported under Circuit Switching)</div>
        <div><strong>Specific user only</strong> = ${p} × (1 − ${p})^${Nps - 1} = <strong>${probSpecific}</strong></div>
        <div><strong>Any 1 user</strong> = ${Nps} × ${probSpecific} = <strong>${probExactOne}</strong></div>
        <div><strong>Exactly ${k} users</strong> = C(${Nps},${k}) × ${p}^${k} × (1−${p})^${Nps - k} = ${comb(Nps, k)} × ${round4(Math.pow(p, k) * Math.pow(1 - p, Nps - k))} = <strong>${probExactK}</strong></div>
        <div><strong>More than ${Ncs} users</strong> = Σ<sub>i=${Ncs + 1}..${Nps}</sub> C(${Nps},i)·p<sup>i</sup>(1−p)<sup>N−i</sup> = <strong>${probMore}</strong></div>
      `);
    }

    mountTabs(el, [
      { ar: '1) التأخير والإنتاجية (P10/P20)', en: '1) Delay & Throughput (P10/P20)', render: renderDelay },
      { ar: '2) Packet vs Circuit Switching (P8/P9)', en: '2) Packet vs Circuit Switching (P8/P9)', render: renderPsCs },
    ]);
  }

  /* ==================== CH 02: Browser Caching (browser_caching.php) ==================== */
  function mountCh02() {
    const el = document.getElementById('umass-ch02');
    if (!el) return;

    function renderCache(body) {
      const rtt = pick([20, 30, 40, 50, 60]);
      const trans = pick([10, 15, 25, 40, 50]);
      const numPkts = pick([10, 20, 25, 40, 50]);
      const pctCached = pick([40, 50, 60, 75, 80]);
      const missFrac = (100 - pctCached) / 100;
      const totalMs = round2(rtt * numPkts + numPkts * missFrac * trans);
      const noCacheMs = round2(numPkts * (rtt + trans));

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">browser_caching.php</bdi>):</strong> متصفح يرسل <code>${numPkts}</code> طلب <bdi dir="ltr">Conditional GET</bdi> متتالي لسيرفر زمن ذهابه وعودته <code>RTT = ${rtt} ms</code>. زمن إرسال جسم الكائن عند تغيّره هو <code>d_trans = ${trans} ms</code>. نسبة الكائنات <strong>غير المتغيرة</strong> (ترجع <code>304 Not Modified</code>) هي <code>${pctCached}%</code>.</div>
          <div data-en-only><strong>UMass Exercise (browser_caching.php):</strong> A browser issues <code>${numPkts}</code> sequential Conditional GET requests to an origin server with <code>RTT = ${rtt} ms</code>. Object transmission delay (when modified) is <code>${trans} ms</code>. Exactly <code>${pctCached}%</code> of objects are <strong>unchanged</strong> (reply <code>304 Not Modified</code>).</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) الزمن الكلي بدون كاش <code>N · (RTT + d_trans)</code> (<code>ms</code>):</span><span data-en-only>1) Total elapsed time WITHOUT caching (<code>ms</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="nocache" placeholder="ms" /><span class="umass-fb" data-fb="nocache"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) الزمن الكلي مع <bdi dir="ltr">Conditional GET</bdi> (<code>ms</code>):</span><span data-en-only>2) Total elapsed time WITH Conditional GET caching (<code>ms</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="total" placeholder="ms" /><span class="umass-fb" data-fb="total"></span></div>
          </div>
        </div>
        <div class="stage-controls">
          <div class="ctrl-group">
            <button type="button" class="ctrl-btn primary" data-umass-check><span data-ar-only>تحقق من الإجابات</span><span data-en-only>Check Answers</span></button>
            <button type="button" class="ctrl-btn" data-umass-sol><span data-ar-only>إظهار / إخفاء الحل</span><span data-en-only>Show / Hide Solution</span></button>
          </div>
          <div data-umass-summary></div>
        </div>
        <div class="umass-sol" data-umass-solbox hidden></div>
      `;
      bindChecker(body, [
        { id: 'nocache', answer: noCacheMs },
        { id: 'total', answer: totalMs },
      ], () => `
        <div><strong>Without Cache</strong> = ${numPkts} × (${rtt} + ${trans}) = <strong>${noCacheMs} ms</strong></div>
        <div><strong>With Conditional GET</strong> = (${rtt} × ${numPkts}) + (${numPkts} × ${missFrac} × ${trans}) = ${rtt * numPkts} + ${round2(numPkts * missFrac * trans)} = <strong>${totalMs} ms</strong></div>
      `);
    }

    mountTabs(el, [
      { ar: 'كاش المتصفح (browser_caching.php)', en: 'Browser Caching (browser_caching.php)', render: renderCache },
    ]);
  }

  /* ==================== CH 03: TCP Seq/ACK with Loss + TCP RTT/Timeout (P31) ==================== */
  function mountCh03() {
    const el = document.getElementById('umass-ch03');
    if (!el) return;

    function renderSegLoss(body) {
      const isn = pick([50, 92, 120, 210, 340]);
      const mss = pick([40, 50, 80, 100]);
      const lostIdx = pick([1, 2]); // 0-based: seg 2 or seg 3 lost
      const seqs = [0, 1, 2, 3].map(i => isn + i * mss);
      // Cumulative ACK returned for each of the 4 segments ('x' for lost)
      const acks = seqs.map((s, i) => {
        if (i === lostIdx) return 'x';
        if (i < lostIdx) return String(s + mss);
        return String(seqs[lostIdx]); // out-of-order triggers duplicate ACK for lost segment!
      });

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">tcp_segloss.php</bdi> — مهم جداً):</strong> يرسل <bdi dir="ltr">Host A</bdi> أربع قطع <bdi dir="ltr">TCP</bdi> متتالية نافذتها 4، تبدأ بـ <code>ISN = ${isn}</code> وحجم كل قطعة <code>MSS = ${mss} bytes</code>. القطعة رقم <strong>#${lostIdx + 1}</strong> <strong>فُقدت بالشبكة</strong> بينما باقي القطع وصلت بالترتيب.</div>
          <div data-en-only><strong>UMass Exercise (tcp_segloss.php — High Priority):</strong> Host A sends 4 pipelined TCP segments starting at <code>ISN = ${isn}</code> with <code>MSS = ${mss} bytes</code> each. Segment <strong>#${lostIdx + 1} is LOST</strong> in transit; the other 3 arrive in order.</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) أرقام <code>Seq</code> للأربع قطع (مفصولة بفاصلة مثل <code>a,b,c,d</code>):</span><span data-en-only>1) Sequence numbers of the 4 segments (comma-separated):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" style="width:190px;" type="text" data-field="seqs" placeholder="a,b,c,d" /><span class="umass-fb" data-fb="seqs"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) أرقام <code>ACK</code> الراجعة للأربع قطع (اكتب <code>x</code> للقطعة المفقودة، مفصولة بفاصلة):</span><span data-en-only>2) Cumulative <code>ACK</code> returned for each segment (use <code>x</code> for lost):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" style="width:190px;" type="text" data-field="acks" placeholder="a,x,c,d" /><span class="umass-fb" data-fb="acks"></span></div>
          </div>
        </div>
        <div class="stage-controls">
          <div class="ctrl-group">
            <button type="button" class="ctrl-btn primary" data-umass-check><span data-ar-only>تحقق من الإجابات</span><span data-en-only>Check Answers</span></button>
            <button type="button" class="ctrl-btn" data-umass-sol><span data-ar-only>إظهار / إخفاء الحل</span><span data-en-only>Show / Hide Solution</span></button>
          </div>
          <div data-umass-summary></div>
        </div>
        <div class="umass-sol" data-umass-solbox hidden></div>
      `;
      bindChecker(body, [
        { id: 'seqs', answer: seqs.join(','), exact: true },
        { id: 'acks', answer: acks.join(','), exactCI: true },
      ], () => `
        <div><strong>Seq #s</strong> = <strong>${seqs.join(', ')}</strong> (each increments by MSS = ${mss})</div>
        <div><strong>ACK #s</strong> = <strong>${acks.join(', ')}</strong> — Segment #${lostIdx + 1} (Seq=${seqs[lostIdx]}) is lost (<code>x</code>), so every subsequent out-of-order segment triggers a duplicate cumulative ACK asking for byte <strong>${seqs[lostIdx]}</strong>!</div>
      `);
    }

    function renderRtt(body) {
      const est0 = pick([100, 120, 150, 200, 240]);
      const dev0 = pick([10, 16, 20, 32, 46]);
      const s1 = pick([140, 180, 220, 280, 320]);
      const alpha = 0.125;
      const beta = 0.25;

      const est1 = round2((1 - alpha) * est0 + alpha * s1);
      // Match UMass TCP_RTT.php verified formula using prior est0 in DevRTT (and accept updated est1 within tolerance)
      const dev1_umass = round2((1 - beta) * dev0 + beta * Math.abs(s1 - est0));
      const tout1 = round2(est1 + 4 * dev1_umass);

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">TCP_RTT.php</bdi> — خارج الدليل لكنه شرائح 78–80):</strong> القيم الأولية: <code>EstimatedRTT = ${est0} ms</code>، <code>DevRTT = ${dev0} ms</code>، <code>α = 0.125</code>، <code>β = 0.25</code>. وصل قياس جديد <code>SampleRTT = ${s1} ms</code>.</div>
          <div data-en-only><strong>UMass Exercise (TCP_RTT.php — Slides 78–80):</strong> Initial <code>EstimatedRTT = ${est0} ms</code>, <code>DevRTT = ${dev0} ms</code>, <code>α = 0.125</code>, <code>β = 0.25</code>. New measurement: <code>SampleRTT = ${s1} ms</code>.</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) القيمة الجديدة <code>EstimatedRTT</code> (<code>ms</code>):</span><span data-en-only>1) New <code>EstimatedRTT</code> (<code>ms</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="est1" placeholder="ms" /><span class="umass-fb" data-fb="est1"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) القيمة الجديدة <code>DevRTT</code> (باستخدام <code>|SampleRTT − EstimatedRTT_prev|</code> مثل UMass، <code>ms</code>):</span><span data-en-only>2) New <code>DevRTT</code> (using <code>|SampleRTT − EstimatedRTT_prev|</code> per UMass, <code>ms</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="dev1" placeholder="ms" /><span class="umass-fb" data-fb="dev1"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) مهلة الانتظار <code>TimeoutInterval = EstimatedRTT + 4·DevRTT</code> (<code>ms</code>):</span><span data-en-only>3) Resulting <code>TimeoutInterval</code> (<code>ms</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="tout" placeholder="ms" /><span class="umass-fb" data-fb="tout"></span></div>
          </div>
        </div>
        <div class="stage-controls">
          <div class="ctrl-group">
            <button type="button" class="ctrl-btn primary" data-umass-check><span data-ar-only>تحقق من الإجابات</span><span data-en-only>Check Answers</span></button>
            <button type="button" class="ctrl-btn" data-umass-sol><span data-ar-only>إظهار / إخفاء الحل</span><span data-en-only>Show / Hide Solution</span></button>
          </div>
          <div data-umass-summary></div>
        </div>
        <div class="umass-sol" data-umass-solbox hidden></div>
      `;
      bindChecker(body, [
        { id: 'est1', answer: est1, tol: 0.2 },
        { id: 'dev1', answer: dev1_umass, tol: 1.5 },
        { id: 'tout', answer: tout1, tol: 5.5 },
      ], () => `
        <div><strong>EstimatedRTT</strong> = 0.875×${est0} + 0.125×${s1} = <strong>${est1} ms</strong></div>
        <div><strong>DevRTT</strong> (UMass prior-Est) = 0.75×${dev0} + 0.25×|${s1} − ${est0}| = <strong>${dev1_umass} ms</strong></div>
        <div><strong>TimeoutInterval</strong> = ${est1} + 4×${dev1_umass} = <strong>${tout1} ms</strong></div>
      `);
    }

    mountTabs(el, [
      { ar: '1) فقدان القطع و Seq/ACK (tcp_segloss)', en: '1) TCP Segment Loss (tcp_segloss)', render: renderSegLoss },
      { ar: '2) تقدير RTT و Timeout (TCP_RTT)', en: '2) TCP RTT & Timeout (TCP_RTT)', render: renderRtt },
    ]);
  }

  /* ==================== CH 04: NAT (nat.php) + IPv4 Fragmentation ==================== */
  function mountCh04() {
    const el = document.getElementById('umass-ch04');
    if (!el) return;

    function renderNat(body) {
      const hostIp = pick(['10.0.0.1', '10.0.0.2', '192.168.1.5']);
      const hostPort = pick([3345, 4120, 5012]);
      const wanIp = pick(['138.76.29.7', '128.119.40.186', '198.51.100.14']);
      const wanPort = pick([5001, 5002, 5010]);
      const remoteIp = pick(['128.119.40.186', '93.184.216.34', '142.250.72.14']);
      const remotePort = 80;

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">nat.php</bdi> — خارج الدليل لكنه وارد!):</strong> جهاز داخلي عنوانه <code>${hostIp}:${hostPort}</code> يطلب صفحة ويب من سيرفر خارجي <code>${remoteIp}:${remotePort}</code> عبر راوتر <bdi dir="ltr">NAT</bdi> عنوانه الخارجي (WAN) هو <code>${wanIp}</code> (ويخصص له المنفذ <code>${wanPort}</code>).</div>
          <div data-en-only><strong>UMass Exercise (nat.php — Outside Study Guide, Exam-Likely):</strong> Private host <code>${hostIp}:${hostPort}</code> sends an HTTP request to remote server <code>${remoteIp}:${remotePort}</code> through a NAT router with WAN IP <code>${wanIp}</code> (assigning WAN port <code>${wanPort}</code>).</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) عنوان المصدر (<code>Src IP</code>) بعد خروج الحزمة من الراوتر للإنترنت (الخطوة 2):</span><span data-en-only>1) Source IP after NAT translation leaving the router (Step 2):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" style="width:150px;" type="text" data-field="s2ip" placeholder="x.x.x.x" /><span class="umass-fb" data-fb="s2ip"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) هل يتغير رقم منفذ المصدر عند الخروج من NAT؟ (<code>Yes</code> أو <code>No</code>):</span><span data-en-only>2) Does the source port change across NAT? (<code>Yes</code> or <code>No</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="pchange" placeholder="Yes / No" /><span class="umass-fb" data-fb="pchange"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) عنوان الوجهة (<code>Dst IP</code>) في رد السيرفر قبل دخوله الراوتر (الخطوة 3):</span><span data-en-only>3) Destination IP of the server's reply arriving at the NAT WAN interface (Step 3):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" style="width:150px;" type="text" data-field="s3dst" placeholder="x.x.x.x" /><span class="umass-fb" data-fb="s3dst"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>4) عنوان الوجهة (<code>Dst IP</code>) بعد ترجمة الراوتر وداخلاً للشبكة المحلية (الخطوة 4):</span><span data-en-only>4) Destination IP after NAT translates the reply back into the LAN (Step 4):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" style="width:150px;" type="text" data-field="s4dst" placeholder="x.x.x.x" /><span class="umass-fb" data-fb="s4dst"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>5) هل يُنشئ الراوتر صفاً جديداً بجدول NAT عند وصول الرد؟ (<code>Yes</code> أو <code>No</code>):</span><span data-en-only>5) Does the router create a NEW NAT table entry on the return packet? (<code>Yes</code> / <code>No</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="newent" placeholder="Yes / No" /><span class="umass-fb" data-fb="newent"></span></div>
          </div>
        </div>
        <div class="stage-controls">
          <div class="ctrl-group">
            <button type="button" class="ctrl-btn primary" data-umass-check><span data-ar-only>تحقق من الإجابات</span><span data-en-only>Check Answers</span></button>
            <button type="button" class="ctrl-btn" data-umass-sol><span data-ar-only>إظهار / إخفاء الحل</span><span data-en-only>Show / Hide Solution</span></button>
          </div>
          <div data-umass-summary></div>
        </div>
        <div class="umass-sol" data-umass-solbox hidden></div>
      `;
      bindChecker(body, [
        { id: 's2ip', answer: wanIp, exact: true },
        { id: 'pchange', answer: 'Yes', exactCI: true },
        { id: 's3dst', answer: wanIp, exact: true },
        { id: 's4dst', answer: hostIp, exact: true },
        { id: 'newent', answer: 'No', exactCI: true },
      ], () => `
        <div><strong>Step 1 (LAN → Router):</strong> Src = ${hostIp}:${hostPort}, Dst = ${remoteIp}:${remotePort}</div>
        <div><strong>Step 2 (Router → WAN):</strong> Src rewritten to <strong>${wanIp}:${wanPort}</strong> (port changes = <strong>Yes</strong>), Dst = ${remoteIp}:${remotePort}</div>
        <div><strong>Step 3 (WAN → Router):</strong> Src = ${remoteIp}:${remotePort}, Dst = <strong>${wanIp}:${wanPort}</strong></div>
        <div><strong>Step 4 (Router → LAN):</strong> Router looks up existing table entry (new entry = <strong>No</strong>) → rewrites Dst to <strong>${hostIp}:${hostPort}</strong></div>
      `);
    }

    function renderFrag(body) {
      const totalLen = pick([2400, 3000, 3600, 4000, 4500]);
      const mtu = pick([700, 1000, 1200, 1500]);
      const dataTotal = totalLen - 20;
      const maxData = Math.floor((mtu - 20) / 8) * 8;
      const nFrags = Math.ceil(dataTotal / maxData);
      const lastData = dataTotal - (nFrags - 1) * maxData;
      const lastTotalLen = lastData + 20;
      const frag2Offset = maxData / 8;
      const lastOffset = ((nFrags - 1) * maxData) / 8;

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>تجزئة <bdi dir="ltr">IPv4</bdi> (من الكتاب فقط):</strong> حزمة طولها الكلي <code>${totalLen} bytes</code> (هيدر <code>20 bytes</code> + بيانات <code>${dataTotal} bytes</code>) برقم <code>ID = 777</code> تدخل وصلة حدها <code>MTU = ${mtu} bytes</code>.</div>
          <div data-en-only><strong>IPv4 Fragmentation (Book Only):</strong> Datagram total length <code>${totalLen} bytes</code> (20-byte header + <code>${dataTotal} bytes</code> payload, <code>ID = 777</code>) enters a link with <code>MTU = ${mtu} bytes</code>.</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) أقصى بيانات بالقطعة الواحدة (من مضاعفات 8):</span><span data-en-only>1) Max payload bytes per fragment (multiple of 8):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="maxd" placeholder="bytes" /><span class="umass-fb" data-fb="maxd"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) عدد القطع الناتجة:</span><span data-en-only>2) Total number of fragments:</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="nf" placeholder="count" /><span class="umass-fb" data-fb="nf"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) قيمة <code>Offset</code> للقطعة الثانية (بوحدات 8 بايت):</span><span data-en-only>3) Fragment #2 <code>Offset</code> (in 8-byte units):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="off2" placeholder="8-byte units" /><span class="umass-fb" data-fb="off2"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>4) الطول الكلي (<code>Total Length</code>) للقطعة الأخيرة:</span><span data-en-only>4) LAST fragment <code>Total Length</code> (payload + 20):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="lastlen" placeholder="bytes" /><span class="umass-fb" data-fb="lastlen"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>5) قيمة <code>Offset</code> للقطعة الأخيرة (مع <code>MF = 0</code>):</span><span data-en-only>5) LAST fragment <code>Offset</code> (with <code>MF = 0</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="lastoff" placeholder="8-byte units" /><span class="umass-fb" data-fb="lastoff"></span></div>
          </div>
        </div>
        <div class="stage-controls">
          <div class="ctrl-group">
            <button type="button" class="ctrl-btn primary" data-umass-check><span data-ar-only>تحقق من الإجابات</span><span data-en-only>Check Answers</span></button>
            <button type="button" class="ctrl-btn" data-umass-sol><span data-ar-only>إظهار / إخفاء الحل</span><span data-en-only>Show / Hide Solution</span></button>
          </div>
          <div data-umass-summary></div>
        </div>
        <div class="umass-sol" data-umass-solbox hidden></div>
      `;
      bindChecker(body, [
        { id: 'maxd', answer: maxData, exact: true },
        { id: 'nf', answer: nFrags, exact: true },
        { id: 'off2', answer: frag2Offset, exact: true },
        { id: 'lastlen', answer: lastTotalLen, exact: true },
        { id: 'lastoff', answer: lastOffset, exact: true },
      ], () => `
        <div><strong>Max Payload</strong> = 8 × ⌊(${mtu} − 20)/8⌋ = <strong>${maxData} bytes</strong></div>
        <div><strong>Fragments</strong> = ⌈${dataTotal}/${maxData}⌉ = <strong>${nFrags}</strong></div>
        <div><strong>Frag #2 Offset</strong> = ${maxData}/8 = <strong>${frag2Offset}</strong></div>
        <div><strong>Last Total Length</strong> = ${lastData} + 20 = <strong>${lastTotalLen} bytes</strong>, <strong>Offset</strong> = <strong>${lastOffset}</strong></div>
      `);
    }

    mountTabs(el, [
      { ar: '1) ترجمة العناوين NAT (nat.php)', en: '1) NAT Translation (nat.php)', render: renderNat },
      { ar: '2) تجزئة IPv4 (من الكتاب)', en: '2) IPv4 Fragmentation (Book Only)', render: renderFrag },
    ]);
  }

  /* ==================== CH 06: CSMA/CD + 2D Parity (2d_parity.php) + Learning Switch ==================== */
  function mountCh06() {
    const el = document.getElementById('umass-ch06');
    if (!el) return;

    function renderCsma(body) {
      const R_mbps = pick([10, 100]);
      const d_m = pick([500, 1000, 2000, 2500]);
      const L_bytes = pick([500, 1000, 1500]);
      const L_bits = L_bytes * 8;

      const d_prop_us = round2(d_m / 200);
      const d_trans_us = round2(L_bits / R_mbps);
      const eff = round2(1 / (1 + 5 * (d_prop_us / d_trans_us)));
      const lmin_bits = Math.round(2 * d_prop_us * R_mbps);

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only>شبكة <bdi dir="ltr">Ethernet CSMA/CD</bdi> سرعتها <code>R = ${R_mbps} Mbps</code>، أقصى مسافة <code>d = ${d_m} m</code>، سرعة انتشار <code>200 m/µs</code>، وحجم الإطار <code>L = ${L_bytes} bytes</code> (<code>${L_bits} bits</code>).</div>
          <div data-en-only>Ethernet CSMA/CD LAN at <code>R = ${R_mbps} Mbps</code>, max distance <code>d = ${d_m} m</code>, propagation speed <code>200 m/µs</code>, frame size <code>L = ${L_bytes} bytes</code> (${L_bits} bits).</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) زمن الانتشار <code>d_prop = d/s</code> (<code>µs</code>):</span><span data-en-only>1) Max propagation delay <code>d_prop</code> (<code>µs</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="dprop" placeholder="µs" /><span class="umass-fb" data-fb="dprop"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) زمن الإرسال <code>d_trans = L/R</code> (<code>µs</code>):</span><span data-en-only>2) Frame transmission time <code>d_trans</code> (<code>µs</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="dtrans" placeholder="µs" /><span class="umass-fb" data-fb="dtrans"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) كفاءة <code>CSMA/CD</code> (كسر عشري):</span><span data-en-only>3) CSMA/CD Efficiency <code>E</code> (decimal):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="eff" placeholder="0.xx" /><span class="umass-fb" data-fb="eff"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>4) أقل حجم إطار <code>L_min = 2·d_prop·R</code> (<code>bits</code>):</span><span data-en-only>4) Minimum frame size <code>L_min</code> (<code>bits</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="lmin" placeholder="bits" /><span class="umass-fb" data-fb="lmin"></span></div>
          </div>
        </div>
        <div class="stage-controls">
          <div class="ctrl-group">
            <button type="button" class="ctrl-btn primary" data-umass-check><span data-ar-only>تحقق من الإجابات</span><span data-en-only>Check Answers</span></button>
            <button type="button" class="ctrl-btn" data-umass-sol><span data-ar-only>إظهار / إخفاء الحل</span><span data-en-only>Show / Hide Solution</span></button>
          </div>
          <div data-umass-summary></div>
        </div>
        <div class="umass-sol" data-umass-solbox hidden></div>
      `;
      bindChecker(body, [
        { id: 'dprop', answer: d_prop_us },
        { id: 'dtrans', answer: d_trans_us },
        { id: 'eff', answer: eff, tol: 0.02 },
        { id: 'lmin', answer: lmin_bits, exact: true },
      ], () => `
        <div><strong>d_prop</strong> = ${d_m}/200 = <strong>${d_prop_us} µs</strong>, <strong>d_trans</strong> = ${L_bits}/${R_mbps} = <strong>${d_trans_us} µs</strong></div>
        <div><strong>Efficiency</strong> = 1/(1 + 5×${d_prop_us}/${d_trans_us}) = <strong>${eff}</strong></div>
        <div><strong>L_min</strong> = 2 × ${d_prop_us} × ${R_mbps} = <strong>${lmin_bits} bits</strong> (${round2(lmin_bits / 8)} bytes)</div>
      `);
    }

    function render2DParity(body) {
      // 3 rows x 4 cols data matrix with even parity + 1 flipped bit
      const rows = 3, cols = 4;
      const mat = Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () => (Math.random() < 0.5 ? 0 : 1))
      );
      const rowPar = mat.map(r => r.reduce((a, b) => a ^ b, 0));
      const colPar = Array.from({ length: cols }, (_, c) => mat.reduce((a, r) => a ^ r[c], 0));
      const corner = rowPar.reduce((a, b) => a ^ b, 0);

      // Flip 1 random data bit for error localization
      const errR = Math.floor(Math.random() * rows);
      const errC = Math.floor(Math.random() * cols);
      const rx = mat.map(r => r.slice());
      rx[errR][errC] ^= 1;

      const gridHtml = `
        <table class="data-table" style="max-width:360px;margin:8px auto;text-align:center;font-family:var(--font-mono);direction:ltr;">
          <thead><tr><th></th><th>c0</th><th>c1</th><th>c2</th><th>c3</th><th>Row P</th></tr></thead>
          <tbody>
            ${rx.map((r, ri) => `<tr><td><strong>r${ri}</strong></td>${r.map(v => `<td>${v}</td>`).join('')}<td><strong>${rowPar[ri]}</strong></td></tr>`).join('')}
            <tr><td><strong>Col P</strong></td>${colPar.map(v => `<td><strong>${v}</strong></td>`).join('')}<td><strong>${corner}</strong></td></tr>
          </tbody>
        </table>
      `;

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">2d_parity.php</bdi>):</strong> المصفوفة التالية تستخدم <strong>تكافؤ زوجي ثنائي الأبعاد (<bdi dir="ltr">Even 2D Parity</bdi>)</strong> وحدث انقلاب في <strong>بت واحد فقط</strong> أثناء الإرسال. اكتشف موقعه (ترقيم يبدأ من 0)!</div>
          <div data-en-only><strong>UMass Exercise (2d_parity.php):</strong> The received 3×4 matrix below uses <strong>Even 2D Parity</strong> and suffered a <strong>single bit flip</strong> in transit. Locate the corrupted bit (0-indexed)!</div>
          ${gridHtml}
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) رقم الصف الذي فشل تكافؤه الزوجي (<code>0</code> أو <code>1</code> أو <code>2</code>):</span><span data-en-only>1) Row index with odd parity error (<code>0</code>, <code>1</code>, or <code>2</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="er" placeholder="0..2" /><span class="umass-fb" data-fb="er"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) رقم العمود الذي فشل تكافؤه الزوجي (<code>0..3</code>):</span><span data-en-only>2) Column index with odd parity error (<code>0..3</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="ec" placeholder="0..3" /><span class="umass-fb" data-fb="ec"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) هل يمكن تصحيح خطأ البت الواحد تلقائياً هنا؟ (<code>Yes</code> أو <code>No</code>):</span><span data-en-only>3) Can a single-bit error be BOTH detected and corrected here? (<code>Yes</code>/<code>No</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="corr" placeholder="Yes / No" /><span class="umass-fb" data-fb="corr"></span></div>
          </div>
        </div>
        <div class="stage-controls">
          <div class="ctrl-group">
            <button type="button" class="ctrl-btn primary" data-umass-check><span data-ar-only>تحقق من الإجابات</span><span data-en-only>Check Answers</span></button>
            <button type="button" class="ctrl-btn" data-umass-sol><span data-ar-only>إظهار / إخفاء الحل</span><span data-en-only>Show / Hide Solution</span></button>
          </div>
          <div data-umass-summary></div>
        </div>
        <div class="umass-sol" data-umass-solbox hidden></div>
      `;
      bindChecker(body, [
        { id: 'er', answer: errR, exact: true },
        { id: 'ec', answer: errC, exact: true },
        { id: 'corr', answer: 'Yes', exactCI: true },
      ], () => `
        <div><strong>Corrupted bit coordinates:</strong> row <strong>r${errR}</strong>, column <strong>c${errC}</strong> (original bit was <code>${mat[errR][errC]}</code>, flipped to <code>${rx[errR][errC]}</code>).</div>
        <div><strong>Correction:</strong> <strong>Yes</strong> — 2D parity uniquely pinpoints and corrects any 1-bit error by intersecting the failing row and column!</div>
      `);
    }

    function renderSwitch(body) {
      const h1 = pick(['A', 'B', 'C']);
      const p1 = h1 === 'A' ? 1 : (h1 === 'B' ? 2 : 3);
      const h2 = pick(['G', 'H', 'I']);
      const p2 = h2 === 'G' ? 10 : (h2 === 'H' ? 11 : 12);

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">learning_switch_basic.php</bdi> — خارج الدليل لكنه وارد!):</strong> سويتش <code>S1</code> (منافذ 1–3 للأجهزة A,B,C ومنفذ 7 للربط مع S2) متصل بسويتش <code>S2</code> (منفذ 8 للربط مع S1 ومنافذ 10–12 للأجهزة G,H,I). الجدولان فارغان تماماً. في <code>t=1</code> أرسل <strong>${h1}</strong> (منفذ ${p1}) إطاراً إلى <strong>${h2}</strong> (منفذ ${p2}) ثم رد <strong>${h2}</strong> على <strong>${h1}</strong>.</div>
          <div data-en-only><strong>UMass Exercise (learning_switch_basic.php — Outside Study Guide, Exam-Likely):</strong> Switch <code>S1</code> (ports 1–3 = A,B,C; port 7 = trunk to S2) connects to Switch <code>S2</code> (port 8 = trunk to S1; ports 10–12 = G,H,I). Both switch tables start empty. At <code>t=1</code>, <strong>${h1}</strong> (port ${p1}) sends a frame to <strong>${h2}</strong> (port ${p2}), and <strong>${h2}</strong> replies to <strong>${h1}</strong>.</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) أي منفذ يتعلمه <code>S1</code> للوصول إلى <strong>${h1}</strong>؟</span><span data-en-only>1) Which port does <code>S1</code> learn for host <strong>${h1}</strong>?</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="s1h1" placeholder="port #" /><span class="umass-fb" data-fb="s1h1"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) أي منفذ يتعلمه <code>S2</code> للوصول إلى <strong>${h1}</strong> (من الإطار القادم عبر الرابط)؟</span><span data-en-only>2) Which port does <code>S2</code> learn for host <strong>${h1}</strong>?</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="s2h1" placeholder="port #" /><span class="umass-fb" data-fb="s2h1"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) بعد رد <strong>${h2}</strong>، أي منفذ يتعلمه <code>S1</code> للوصول إلى <strong>${h2}</strong>؟</span><span data-en-only>3) After <strong>${h2}</strong> replies, which port does <code>S1</code> learn for <strong>${h2}</strong>?</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="s1h2" placeholder="port #" /><span class="umass-fb" data-fb="s1h2"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>4) هل يحتاج <code>S2</code> لعمل <bdi dir="ltr">Flooding</bdi> عند رد <strong>${h2}</strong> على <strong>${h1}</strong>؟ (<code>Yes</code> أو <code>No</code>)</span><span data-en-only>4) Does <code>S2</code> flood when <strong>${h2}</strong> replies to <strong>${h1}</strong>? (<code>Yes</code>/<code>No</code>)</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="flood" placeholder="Yes / No" /><span class="umass-fb" data-fb="flood"></span></div>
          </div>
        </div>
        <div class="stage-controls">
          <div class="ctrl-group">
            <button type="button" class="ctrl-btn primary" data-umass-check><span data-ar-only>تحقق من الإجابات</span><span data-en-only>Check Answers</span></button>
            <button type="button" class="ctrl-btn" data-umass-sol><span data-ar-only>إظهار / إخفاء الحل</span><span data-en-only>Show / Hide Solution</span></button>
          </div>
          <div data-umass-summary></div>
        </div>
        <div class="umass-sol" data-umass-solbox hidden></div>
      `;
      bindChecker(body, [
        { id: 's1h1', answer: p1, exact: true },
        { id: 's2h1', answer: 8, exact: true },
        { id: 's1h2', answer: 7, exact: true },
        { id: 'flood', answer: 'No', exactCI: true },
      ], () => `
        <div><strong>S1 learns (${h1}, port ${p1})</strong> from the source MAC, floods out port 7 → <strong>S2 learns (${h1}, port 8)</strong> and floods to ${h2}.</div>
        <div>When <strong>${h2}</strong> replies: S2 learns (${h2}, port ${p2}) and already knows ${h1} is on port 8 → <strong>NO flooding!</strong> S1 receives reply on port 7 and learns <strong>(${h2}, port 7)</strong>.</div>
      `);
    }

    mountTabs(el, [
      { ar: '1) كفاءة CSMA/CD و L_min', en: '1) CSMA/CD & L_min', render: renderCsma },
      { ar: '2) التكافؤ ثنائي الأبعاد (2d_parity)', en: '2) 2D Parity (2d_parity)', render: render2DParity },
      { ar: '3) جدول السويتش (learning_switch)', en: '3) Learning Switch (learning_switch)', render: renderSwitch },
    ]);
  }

  document.addEventListener('DOMContentLoaded', () => {
    mountCh01();
    mountCh02();
    mountCh03();
    mountCh04();
    mountCh06();
  });
})();
