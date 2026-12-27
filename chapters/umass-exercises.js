/* ==========================================================================
   CPCS 371 — Offline Kurose & Ross (UMass Wayback-Verified) Core Exam Exercises
   Rule 32: UMass interactive problems are CORE EXAM SCOPE (appeared on midterm).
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
          if (f.exactCI) ok = raw.toLowerCase().replace(/\s+/g, '') === String(f.answer).toLowerCase().replace(/\s+/g, '');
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

  /* ==================== CH 01: Delay/Throughput + PS vs CS + Queuing/Circuit ==================== */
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
          <div data-ar-only><strong>أ (<bdi dir="ltr">end-end-delay.php</bdi>):</strong> حزمة حجمها <code>L = ${L_bytes} bytes</code> (${L_bits} bits) تمر عبر <code>N = ${N_links}</code> وصلات متماثلة، <code>R = ${R_mbps} Mbps</code>، <code>d = ${d_km} km</code>، <code>s = 2.5×10⁸ m/s</code> (<code>250 km/ms</code>)، و <code>d_proc = ${d_proc} ms</code> لكل عقدة.</div>
          <div data-en-only><strong>Part A (end-end-delay.php):</strong> Packet <code>L = ${L_bytes} bytes</code> (${L_bits} bits) crosses <code>N = ${N_links}</code> identical links: <code>R = ${R_mbps} Mbps</code>, <code>d = ${d_km} km</code>, <code>s = 2.5×10⁸ m/s</code> (250 km/ms), <code>d_proc = ${d_proc} ms</code>/hop.</div>
          <div style="margin-top:6px;" data-ar-only><strong>ب (<bdi dir="ltr">end-end-throughput-simple.php</bdi>):</strong> <code>R_s = ${Rs} Mbps</code>، <code>R_c = ${Rc} Mbps</code>، وصلة مشتركة <code>R = ${R_core} Mbps</code> بين <code>${N_flows}</code> اتصالات.</div>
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
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">ps_versus_cs.php</bdi>):</strong> وصلة سعتها <code>C = ${C} Mbps</code>. كل مستخدم يحتاج <code>B = ${B} Mbps</code> عند الإرسال، ويكون نشطاً بنسبة <code>p = ${p}</code> من الوقت. عدد مستخدمي Packet Switching هو <code>N = ${Nps}</code>.</div>
          <div data-en-only><strong>UMass Exercise (ps_versus_cs.php):</strong> Link capacity <code>C = ${C} Mbps</code>. Each user requires <code>B = ${B} Mbps</code> when active and transmits <code>p = ${p}</code> of the time. Packet-switching user count: <code>N = ${Nps}</code>.</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) أقصى عدد مستخدمين في Circuit Switching (<code>⌊C/B⌋</code>):</span><span data-en-only>1) Max users supported under Circuit Switching (<code>⌊C/B⌋</code>):</span></div>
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
            <div class="umass-q-label"><span data-ar-only>4) احتمال أن <strong>بالضبط ${k}</strong> مستخدمين يرسلون معاً:</span><span data-en-only>4) Prob. <strong>exactly ${k}</strong> users transmit simultaneously:</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="pk" placeholder="0.xxxx" /><span class="umass-fb" data-fb="pk"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>5) احتمال أن <strong>أكثر من ${Ncs}</strong> مستخدمين يرسلون معاً (ازدحام):</span><span data-en-only>5) Prob. <strong>more than ${Ncs}</strong> users transmit simultaneously:</span></div>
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
        <div><strong>N_cs</strong> = ⌊${C} / ${B}⌋ = <strong>${Ncs}</strong></div>
        <div><strong>Specific user only</strong> = ${p} × (1 − ${p})^${Nps - 1} = <strong>${probSpecific}</strong></div>
        <div><strong>Any 1 user</strong> = ${Nps} × ${probSpecific} = <strong>${probExactOne}</strong></div>
        <div><strong>Exactly ${k} users</strong> = C(${Nps},${k}) × ${p}^${k} × (1−${p})^${Nps - k} = <strong>${probExactK}</strong></div>
        <div><strong>More than ${Ncs} users</strong> = <strong>${probMore}</strong></div>
      `);
    }

    function renderQdelay(body) {
      const L = pick([1000, 2000, 4000]);
      const R_kbps = pick([1000, 2000, 4000]);
      const R = R_kbps * 1000;
      const a = pick([200, 300, 400, 500]);
      const I = round4((L * a) / R);
      const nArr = pick([25, 30, 40, 50]);
      const buf = pick([15, 20, 24]);
      const dropped = Math.max(0, nArr - buf);

      const cAB = pick([10, 12, 15]);
      const cBC = pick([8, 11, 14]);
      const cCD = pick([9, 12, 13]);
      const cDA = pick([10, 11, 12]);
      const max1hop = cAB + cBC + cCD + cDA;

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>أ (<bdi dir="ltr">qdelay.php</bdi>):</strong> حزمة طولها <code>L = ${L} bits</code> تصل بمعدل <code>a = ${a} pkts/s</code> لرابط سرعته <code>R = ${R_kbps} kbps</code>. وصلت دفعة مفاجئة من <code>${nArr}</code> حزمة وسعة الـ Buffer هي <code>${buf}</code> حزمة.</div>
          <div data-en-only><strong>Part A (qdelay.php):</strong> Packets of length <code>L = ${L} bits</code> arrive at <code>a = ${a} pkts/s</code> to a link of rate <code>R = ${R_kbps} kbps</code>. A burst of <code>${nArr}</code> packets hits a router buffer of capacity <code>${buf}</code> packets.</div>
          <div style="margin-top:6px;" data-ar-only><strong>ب (<bdi dir="ltr">circuit_switching.php</bdi>):</strong> حلقة 4 سويتشات (A–B–C–D) فيها دوائر <code>AB=${cAB}, BC=${cBC}, CD=${cCD}, DA=${cDA}</code>.</div>
          <div style="margin-top:6px;" data-en-only><strong>Part B (circuit_switching.php):</strong> A 4-switch ring (A–B–C–D) has circuit counts <code>AB=${cAB}, BC=${cBC}, CD=${cCD}, DA=${cDA}</code>.</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) شدة الترافيك <code>I = La/R</code>:</span><span data-en-only>1) Traffic intensity <code>I = La/R</code>:</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="ti" placeholder="0.xx" /><span class="umass-fb" data-fb="ti"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) عدد الحزم المسقطة (<code>Dropped = max(0, N − B)</code>):</span><span data-en-only>2) Number of packets dropped when the burst hits the buffer:</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="drop" placeholder="integer" /><span class="umass-fb" data-fb="drop"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) أقصى عدد اتصالات 1-hop متزامنة في الحلقة:</span><span data-en-only>3) Max simultaneous 1-hop connections across the 4-switch ring:</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="m1" placeholder="integer" /><span class="umass-fb" data-fb="m1"></span></div>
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
        { id: 'ti', answer: I, tol: 0.01 },
        { id: 'drop', answer: dropped, exact: true },
        { id: 'm1', answer: max1hop, exact: true },
      ], () => `
        <div><strong>I = La/R</strong> = (${L} × ${a}) / ${R} = <strong>${I}</strong></div>
        <div><strong>Dropped</strong> = max(0, ${nArr} − ${buf}) = <strong>${dropped} packets</strong></div>
        <div><strong>Max 1-hop connections</strong> = ${cAB} + ${cBC} + ${cCD} + ${cDA} = <strong>${max1hop}</strong></div>
      `);
    }

    mountTabs(el, [
      { ar: '1) التأخير والإنتاجية (P10/P20)', en: '1) Delay & Throughput (P10/P20)', render: renderDelay },
      { ar: '2) Packet vs Circuit (ps_versus_cs)', en: '2) Packet vs Circuit (ps_versus_cs)', render: renderPsCs },
      { ar: '3) الطابور والدوائر (qdelay / circuit)', en: '3) Queueing & Ring (qdelay / circuit)', render: renderQdelay },
    ]);
  }

  /* ==================== CH 02: Browser Caching + HTTP GET Parsing ==================== */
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
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">browser_caching.php</bdi>):</strong> متصفح يرسل <code>${numPkts}</code> طلب Conditional GET متتالي لسيرفر <code>RTT = ${rtt} ms</code> و <code>d_trans = ${trans} ms</code>. نسبة الكائنات غير المتغيرة (<code>304 Not Modified</code>) هي <code>${pctCached}%</code>.</div>
          <div data-en-only><strong>UMass Exercise (browser_caching.php):</strong> Browser issues <code>${numPkts}</code> sequential Conditional GET requests (<code>RTT = ${rtt} ms</code>, <code>d_trans = ${trans} ms</code>); <code>${pctCached}%</code> are unchanged (<code>304 Not Modified</code>).</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) الزمن الكلي بدون كاش <code>N·(RTT + d_trans)</code> (<code>ms</code>):</span><span data-en-only>1) Total time WITHOUT caching (<code>ms</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="nocache" placeholder="ms" /><span class="umass-fb" data-fb="nocache"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) الزمن الكلي مع Conditional GET (<code>ms</code>):</span><span data-en-only>2) Total time WITH Conditional GET caching (<code>ms</code>):</span></div>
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
        <div><strong>With Conditional GET</strong> = (${rtt} × ${numPkts}) + (${numPkts} × ${missFrac} × ${trans}) = <strong>${totalMs} ms</strong></div>
      `);
    }

    function renderHttpGet(body) {
      const file = pick(['index.html', 'grades.pdf', 'syllabus.html', 'lecture4.html']);
      const ver = pick(['1.0', '1.1']);
      const hasIms = Math.random() < 0.6;
      const pref = pick(['en-US', 'en-GB', 'ar-SA']);
      const other = pref === 'en-US' ? 'en-GB' : 'en-US';
      const rawMsg =
        `GET /courses/${file} HTTP/${ver}\n` +
        `Host: cs.example.edu\n` +
        `Accept: text/html, image/png\n` +
        `Accept-Language: ${pref}, ${other};q=0.7, fr;q=0.4\n` +
        (hasIms ? `If-Modified-Since: Tue, 15 Nov 2024 08:12:31 GMT\n` : '') +
        `Connection: keep-alive`;

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">http-get.php</bdi> — قراءة ترويسة HTTP GET):</strong> اقرأ الرسالة التالية وأجب:</div>
          <div data-en-only><strong>UMass Exercise (http-get.php — Parsing HTTP GET):</strong> Inspect the request message below:</div>
          <pre style="direction:ltr;background:var(--navy-950);padding:10px 12px;border-radius:6px;overflow-x:auto;font-size:0.82rem;margin:8px 0 0;">${rawMsg}</pre>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) اسم الملف المطلوب (فقط اسم الملف مثل <code>file.ext</code>):</span><span data-en-only>1) Requested filename (basename only):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" style="width:150px;" type="text" data-field="fn" placeholder="name.ext" /><span class="umass-fb" data-fb="fn"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) إصدار HTTP المستخدم (<code>1.0</code> أو <code>1.1</code>):</span><span data-en-only>2) HTTP version (<code>1.0</code> or <code>1.1</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="ver" placeholder="1.x" /><span class="umass-fb" data-fb="ver"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) اللغة المفضلة رقم 1 (أعلى <code>q</code> — بدون q يعني <code>1.0</code>):</span><span data-en-only>3) Most preferred language tag (highest <code>q</code>, default 1.0):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="lang" placeholder="xx-XX" /><span class="umass-fb" data-fb="lang"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>4) هل لدى المتصفح نسخة مخزنة بالكاش؟ (<code>True</code> أو <code>False</code>):</span><span data-en-only>4) Does the browser already have a cached copy? (<code>True</code>/<code>False</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="ims" placeholder="True / False" /><span class="umass-fb" data-fb="ims"></span></div>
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
        { id: 'fn', answer: file, exactCI: true },
        { id: 'ver', answer: ver, exact: true },
        { id: 'lang', answer: pref, exactCI: true },
        { id: 'ims', answer: hasIms ? 'True' : 'False', exactCI: true },
      ], () => `
        <div><strong>Filename:</strong> <code>${file}</code> | <strong>Version:</strong> <code>${ver}</code></div>
        <div><strong>Preferred language:</strong> <code>${pref}</code> (implicit <code>q=1.0</code> beats 0.7 &amp; 0.4)</div>
        <div><strong>Cached copy:</strong> <strong>${hasIms ? 'True' : 'False'}</strong> (${hasIms ? 'If-Modified-Since header is present' : 'no If-Modified-Since header'})</div>
      `);
    }

    mountTabs(el, [
      { ar: '1) كاش المتصفح (browser_caching)', en: '1) Browser Caching (browser_caching)', render: renderCache },
      { ar: '2) قراءة HTTP GET (http-get)', en: '2) HTTP GET Parsing (http-get)', render: renderHttpGet },
    ]);
  }

  /* ==================== CH 03: TCP Seq/ACK + TCP RTT + TCP Congestion Window Evolution ==================== */
  function mountCh03() {
    const el = document.getElementById('umass-ch03');
    if (!el) return;

    function renderSegLoss(body) {
      const isn = pick([50, 92, 120, 210, 340]);
      const mss = pick([40, 50, 80, 100]);
      const lostIdx = pick([1, 2]);
      const seqs = [0, 1, 2, 3].map(i => isn + i * mss);
      const acks = seqs.map((s, i) => {
        if (i === lostIdx) return 'x';
        if (i < lostIdx) return String(s + mss);
        return String(seqs[lostIdx]);
      });

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">tcp_segloss.php</bdi>):</strong> يرسل Host A أربع قطع TCP متتالية تبدأ بـ <code>ISN = ${isn}</code> و <code>MSS = ${mss} bytes</code>. القطعة رقم <strong>#${lostIdx + 1} فُقدت بالشبكة</strong> وباقي القطع وصلت.</div>
          <div data-en-only><strong>UMass Exercise (tcp_segloss.php):</strong> Host A sends 4 pipelined TCP segments starting at <code>ISN = ${isn}</code> with <code>MSS = ${mss} bytes</code>. Segment <strong>#${lostIdx + 1} is LOST</strong>; the other 3 arrive.</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) أرقام <code>Seq</code> للأربع قطع (مفصولة بفاصلة):</span><span data-en-only>1) Sequence numbers of the 4 segments (comma-separated):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" style="width:190px;" type="text" data-field="seqs" placeholder="a,b,c,d" /><span class="umass-fb" data-fb="seqs"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) أرقام <code>ACK</code> الراجعة للأربع قطع (<code>x</code> للمفقودة):</span><span data-en-only>2) Cumulative <code>ACK</code> returned for each segment (<code>x</code> for lost):</span></div>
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
        <div><strong>Seq #s</strong> = <strong>${seqs.join(', ')}</strong></div>
        <div><strong>ACK #s</strong> = <strong>${acks.join(', ')}</strong> — Segment #${lostIdx + 1} (Seq=${seqs[lostIdx]}) is lost (<code>x</code>), so later segments trigger duplicate cumulative ACKs asking for <strong>${seqs[lostIdx]}</strong>!</div>
      `);
    }

    function renderRtt(body) {
      const est0 = pick([100, 120, 150, 200, 240]);
      const dev0 = pick([10, 16, 20, 32, 46]);
      const s1 = pick([140, 180, 220, 280, 320]);
      const est1 = round2(0.875 * est0 + 0.125 * s1);
      const dev1 = round2(0.75 * dev0 + 0.25 * Math.abs(s1 - est0));
      const tout1 = round2(est1 + 4 * dev1);

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">TCP_RTT.php</bdi>):</strong> <code>EstimatedRTT = ${est0} ms</code>، <code>DevRTT = ${dev0} ms</code>، <code>α = 0.125</code>، <code>β = 0.25</code>، ووصل <code>SampleRTT = ${s1} ms</code>.</div>
          <div data-en-only><strong>UMass Exercise (TCP_RTT.php):</strong> Initial <code>EstimatedRTT = ${est0} ms</code>, <code>DevRTT = ${dev0} ms</code>, <code>α = 0.125</code>, <code>β = 0.25</code>, new <code>SampleRTT = ${s1} ms</code>.</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) القيمة الجديدة <code>EstimatedRTT</code> (<code>ms</code>):</span><span data-en-only>1) New <code>EstimatedRTT</code> (<code>ms</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="est1" placeholder="ms" /><span class="umass-fb" data-fb="est1"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) القيمة الجديدة <code>DevRTT</code> (<code>ms</code>):</span><span data-en-only>2) New <code>DevRTT</code> (<code>ms</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="dev1" placeholder="ms" /><span class="umass-fb" data-fb="dev1"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) مهلة الانتظار <code>TimeoutInterval</code> (<code>ms</code>):</span><span data-en-only>3) Resulting <code>TimeoutInterval</code> (<code>ms</code>):</span></div>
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
        { id: 'dev1', answer: dev1, tol: 1.5 },
        { id: 'tout', answer: tout1, tol: 5.5 },
      ], () => `
        <div><strong>EstimatedRTT</strong> = 0.875×${est0} + 0.125×${s1} = <strong>${est1} ms</strong></div>
        <div><strong>DevRTT</strong> = 0.75×${dev0} + 0.25×|${s1} − ${est0}| = <strong>${dev1} ms</strong></div>
        <div><strong>TimeoutInterval</strong> = ${est1} + 4×${dev1} = <strong>${tout1} ms</strong></div>
      `);
    }

    function renderCongestion(body) {
      const initSsthresh = pick([8, 16]);
      // Start at t=1 cwnd=1 -> Slow Start until initSsthresh -> 2 RTTs of Congestion Avoidance -> 3 Dup ACKs -> 1 RTT -> Timeout
      const peakBefore3Dup = initSsthresh + 2;
      const newSsthresh1 = Math.floor(peakBefore3Dup / 2);
      const cwndAfter3Dup = newSsthresh1; // TCP Reno halves cwnd to ssthresh
      const cwndAfterTimeout = 1;

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">tcp_evolution.php</bdi> — تطور نافذة الازدحام <code>cwnd</code> في TCP Reno):</strong> يبدأ الاتصال بـ <code>cwnd = 1 MSS</code> و <code>ssthresh = ${initSsthresh} MSS</code>. يتضاعف في <strong>Slow Start</strong> حتى يصل <code>${initSsthresh}</code>، ثم يزيد خطياً جولتين في <strong>Congestion Avoidance</strong> ليصل <code>cwnd = ${peakBefore3Dup} MSS</code>، وعندها يحدث <strong>3 Duplicate ACKs</strong>، ثم بعد جولة واحدة يحدث <strong>Timeout</strong>!</div>
          <div data-en-only><strong>UMass Exercise (tcp_evolution.php — TCP Reno Congestion Window):</strong> Connection starts at <code>cwnd = 1 MSS</code>, <code>ssthresh = ${initSsthresh} MSS</code>. Slow Start doubles until <code>${initSsthresh}</code>, then Congestion Avoidance adds +1/RTT for 2 RTTs reaching <code>cwnd = ${peakBefore3Dup} MSS</code>, where <strong>3 Duplicate ACKs</strong> occur, followed 1 RTT later by a <strong>Timeout</strong>!</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) قيمة <code>ssthresh</code> الجديدة بعد الـ 3 Duplicate ACKs (<code>⌊cwnd/2⌋</code>):</span><span data-en-only>1) New <code>ssthresh</code> after 3 Duplicate ACKs (<code>⌊cwnd/2⌋</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="ss1" placeholder="MSS" /><span class="umass-fb" data-fb="ss1"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) قيمة <code>cwnd</code> في TCP Reno مباشرة بعد الـ 3 Duplicate ACKs:</span><span data-en-only>2) TCP Reno <code>cwnd</code> right after 3 Duplicate ACKs:</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="cw1" placeholder="MSS" /><span class="umass-fb" data-fb="cw1"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) قيمة <code>cwnd</code> مباشرة بعد حدوث <strong>Timeout</strong>:</span><span data-en-only>3) Value of <code>cwnd</code> immediately after a <strong>Timeout</strong>:</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="cw2" placeholder="MSS" /><span class="umass-fb" data-fb="cw2"></span></div>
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
        { id: 'ss1', answer: newSsthresh1, exact: true },
        { id: 'cw1', answer: cwndAfter3Dup, exact: true },
        { id: 'cw2', answer: cwndAfterTimeout, exact: true },
      ], () => `
        <div><strong>On 3 Dup ACKs (TCP Reno):</strong> <code>ssthresh = ⌊${peakBefore3Dup}/2⌋ = ${newSsthresh1} MSS</code>, and <code>cwnd</code> halves to <strong>${cwndAfter3Dup} MSS</strong> (linear Congestion Avoidance).</div>
        <div><strong>On Timeout:</strong> <code>cwnd</code> ALWAYS resets to <strong>1 MSS</strong> (re-entering exponential Slow Start)!</div>
      `);
    }

    mountTabs(el, [
      { ar: '1) فقدان القطع (tcp_segloss)', en: '1) Segment Loss (tcp_segloss)', render: renderSegLoss },
      { ar: '2) تقدير RTT (TCP_RTT)', en: '2) TCP RTT/Timeout (TCP_RTT)', render: renderRtt },
      { ar: '3) تطور الازدحام (tcp_evolution)', en: '3) Congestion Window (tcp_evolution)', render: renderCongestion },
    ]);
  }

  /* ==================== CH 04: NAT + IPv4 Fragmentation + IPv6 Tunneling ==================== */
  function mountCh04() {
    const el = document.getElementById('umass-ch04');
    if (!el) return;

    function renderNat(body) {
      const hostIp = pick(['10.0.0.1', '10.0.0.2', '192.168.1.5']);
      const hostPort = pick([3345, 4120, 5012]);
      const wanIp = pick(['138.76.29.7', '128.119.40.186', '198.51.100.14']);
      const wanPort = pick([5001, 5002, 5010]);
      const remoteIp = pick(['128.119.40.186', '93.184.216.34', '142.250.72.14']);

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">nat.php</bdi>):</strong> جهاز داخلي <code>${hostIp}:${hostPort}</code> يطلب سيرفر خارجي <code>${remoteIp}:80</code> عبر راوتر NAT عنوانه الخارجي <code>${wanIp}</code> (بمنفذ <code>${wanPort}</code>).</div>
          <div data-en-only><strong>UMass Exercise (nat.php):</strong> Private host <code>${hostIp}:${hostPort}</code> sends HTTP to <code>${remoteIp}:80</code> via NAT router WAN IP <code>${wanIp}</code> (WAN port <code>${wanPort}</code>).</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) عنوان المصدر (<code>Src IP</code>) بعد خروج الحزمة للإنترنت (الخطوة 2):</span><span data-en-only>1) Source IP leaving the NAT router (Step 2):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" style="width:150px;" type="text" data-field="s2ip" placeholder="x.x.x.x" /><span class="umass-fb" data-fb="s2ip"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) هل يتغير رقم منفذ المصدر عند الخروج من NAT؟ (<code>Yes/No</code>):</span><span data-en-only>2) Does source port change across NAT? (<code>Yes/No</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="pchange" placeholder="Yes / No" /><span class="umass-fb" data-fb="pchange"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) عنوان الوجهة (<code>Dst IP</code>) في رد السيرفر قبل دخوله الراوتر (الخطوة 3):</span><span data-en-only>3) Reply Destination IP arriving at NAT WAN (Step 3):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" style="width:150px;" type="text" data-field="s3dst" placeholder="x.x.x.x" /><span class="umass-fb" data-fb="s3dst"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>4) عنوان الوجهة (<code>Dst IP</code>) بعد ترجمة الراوتر للشبكة المحلية (الخطوة 4):</span><span data-en-only>4) Reply Destination IP inside the LAN (Step 4):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" style="width:150px;" type="text" data-field="s4dst" placeholder="x.x.x.x" /><span class="umass-fb" data-fb="s4dst"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>5) هل يُنشئ الراوتر صفاً جديداً بجدول NAT عند وصول الرد؟ (<code>Yes/No</code>):</span><span data-en-only>5) New NAT entry created on return packet? (<code>Yes/No</code>):</span></div>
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
        <div><strong>Step 2 (Router → WAN):</strong> Src = <strong>${wanIp}:${wanPort}</strong> (port changes = <strong>Yes</strong>)</div>
        <div><strong>Step 3 (WAN → Router):</strong> Dst = <strong>${wanIp}:${wanPort}</strong></div>
        <div><strong>Step 4 (Router → LAN):</strong> Looks up existing entry (new entry = <strong>No</strong>) → Dst = <strong>${hostIp}:${hostPort}</strong></div>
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
          <div data-ar-only><strong>تجزئة IPv4:</strong> حزمة طولها الكلي <code>${totalLen} bytes</code> (هيدر 20B + بيانات <code>${dataTotal}B</code>) تدخل وصلة <code>MTU = ${mtu} bytes</code>.</div>
          <div data-en-only><strong>IPv4 Fragmentation:</strong> Datagram total length <code>${totalLen} bytes</code> (20B header + <code>${dataTotal}B</code> payload) enters a link with <code>MTU = ${mtu} bytes</code>.</div>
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
            <div class="umass-q-label"><span data-ar-only>5) قيمة <code>Offset</code> للقطعة الأخيرة (<code>MF = 0</code>):</span><span data-en-only>5) LAST fragment <code>Offset</code> (<code>MF = 0</code>):</span></div>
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
        <div><strong>Max Payload</strong> = 8 × ⌊(${mtu} − 20)/8⌋ = <strong>${maxData}B</strong> | <strong>Fragments</strong> = <strong>${nFrags}</strong></div>
        <div><strong>Frag #2 Offset</strong> = <strong>${frag2Offset}</strong> | <strong>Last Total Length</strong> = <strong>${lastTotalLen}B</strong> | <strong>Last Offset</strong> = <strong>${lastOffset}</strong></div>
      `);
    }

    function renderTunnel(body) {
      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">ip_tunneling.php</bdi> — نفق IPv6 داخل IPv4):</strong> مسار <code>A (IPv6) → B (IPv6/v4) → C (IPv4) → D (IPv4) → E (IPv6/v4) → F (IPv6)</code>. أرسل الجهاز <strong>A</strong> حزمة IPv6 إلى <strong>F</strong>.</div>
          <div data-en-only><strong>UMass Exercise (ip_tunneling.php — IPv6-in-IPv4 Tunneling):</strong> Path <code>A (IPv6) → B (IPv6/v4) → C (IPv4) → D (IPv4) → E (IPv6/v4) → F (IPv6)</code>. Host <strong>A</strong> sends an IPv6 datagram to <strong>F</strong>.</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) ما هو <strong>الهيدر الخارجي</strong> بين الراوترين <code>C → D</code> (<code>IPv4</code> أو <code>IPv6</code>)؟</span><span data-en-only>1) What is the <strong>outer IP header</strong> on link <code>C → D</code> (<code>IPv4</code> or <code>IPv6</code>)?</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="outer" placeholder="IPv?" /><span class="umass-fb" data-fb="outer"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) من هو <code>Src</code> و <code>Dst</code> في الهيدر الخارجي داخل النفق (بصيغة <code>X,Y</code>)؟</span><span data-en-only>2) Outer IPv4 header <code>Src,Dst</code> inside the tunnel (format <code>X,Y</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="osd" placeholder="X,Y" /><span class="umass-fb" data-fb="osd"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) من هو <code>Src</code> و <code>Dst</code> في حزمة <strong>IPv6 الداخلية</strong> (بصيغة <code>X,Y</code>)؟</span><span data-en-only>3) Inner IPv6 payload <code>Src,Dst</code> (format <code>X,Y</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="isd" placeholder="X,Y" /><span class="umass-fb" data-fb="isd"></span></div>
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
        { id: 'outer', answer: 'IPv4', exactCI: true },
        { id: 'osd', answer: 'B,E', exactCI: true },
        { id: 'isd', answer: 'A,F', exactCI: true },
      ], () => `
        <div><strong>Between B and E (tunnel):</strong> Outer header is <strong>IPv4 (Src=B, Dst=E)</strong> carrying the entire original <strong>IPv6 datagram (Src=A, Dst=F)</strong> as payload! Router E decapsulates it and forwards IPv6 to F.</div>
      `);
    }

    mountTabs(el, [
      { ar: '1) ترجمة NAT (nat.php)', en: '1) NAT Translation (nat.php)', render: renderNat },
      { ar: '2) تجزئة IPv4', en: '2) IPv4 Fragmentation', render: renderFrag },
      { ar: '3) أنفاق IPv6 (ip_tunneling)', en: '3) IPv6 Tunneling (ip_tunneling)', render: renderTunnel },
    ]);
  }

  /* ==================== CH 05: Bellman-Ford Distance Vector (disVector.php) ==================== */
  function mountCh05() {
    const el = document.getElementById('umass-ch05');
    if (!el) return;

    function renderDv(body) {
      const uv = pick([1, 2, 3]);
      const ux = pick([1, 2, 4]);
      const vw = pick([2, 3, 5]);
      const xw = pick([1, 2, 3]);
      const wy = pick([1, 2, 4]);

      // Initial DV of u: [u=0, v=uv, w=x(inf), x=ux, y=x(inf)]
      const initU = `0,${uv},x,${ux},x`;
      // Shortest paths from u:
      const dw = Math.min(uv + vw, ux + xw);
      const dy = dw + wy;
      const convU = `0,${uv},${dw},${ux},${dy}`;

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">disVector.php</bdi> — متجه المسافة لـ Bellman-Ford):</strong> شبكة من 5 عقد (<code>u, v, w, x, y</code>) بوصلات غير موجهة: <code>c(u,v)=${uv}</code>، <code>c(u,x)=${ux}</code>، <code>c(v,w)=${vw}</code>، <code>c(x,w)=${xw}</code>، <code>c(w,y)=${wy}</code>. اكتب المتجه بالترتيب <code>u,v,w,x,y</code> واستخدم الحرف <code>x</code> لتمثيل اللانهاية <code>∞</code>!</div>
          <div data-en-only><strong>UMass Exercise (disVector.php — Bellman-Ford Distance Vector):</strong> 5-node undirected graph (<code>u, v, w, x, y</code>) with link costs: <code>c(u,v)=${uv}</code>, <code>c(u,x)=${ux}</code>, <code>c(v,w)=${vw}</code>, <code>c(x,w)=${xw}</code>, <code>c(w,y)=${wy}</code>. Format vectors as <code>u,v,w,x,y</code> using <code>x</code> for <code>∞</code>!</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) متجه المسافة <strong>الابتدائي</strong> للراوتر <code>u</code> قبل أي تبادل (<code>u,v,w,x,y</code>):</span><span data-en-only>1) <strong>Initial</strong> distance vector of router <code>u</code> before any exchanges:</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" style="width:170px;" type="text" data-field="init" placeholder="0,a,x,b,x" /><span class="umass-fb" data-fb="init"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) متجه المسافة <strong>النهائي (Converged)</strong> للراوتر <code>u</code>:</span><span data-en-only>2) <strong>Converged</strong> shortest-path distance vector of router <code>u</code>:</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" style="width:170px;" type="text" data-field="conv" placeholder="0,a,b,c,d" /><span class="umass-fb" data-fb="conv"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) ما اسم المشكلة الشهيرة عند ارتفاع تكلفة وصلة في Distance Vector؟</span><span data-en-only>3) Famous DV problem when a link cost increases sharply:</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" style="width:170px;" type="text" data-field="prob" placeholder="3 words" /><span class="umass-fb" data-fb="prob"></span></div>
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
        { id: 'init', answer: initU, exactCI: true },
        { id: 'conv', answer: convU, exactCI: true },
        { id: 'prob', answer: 'Count to Infinity', exactCI: true },
      ], () => `
        <div><strong>Initial DV(u):</strong> <strong>${initU}</strong> (only direct neighbors v=${uv}, x=${ux} are known; w,y = ∞)</div>
        <div><strong>Converged DV(u):</strong> d(w) = min(${uv}+${vw}, ${ux}+${xw}) = ${dw}; d(y) = ${dw}+${wy} = ${dy} → <strong>${convU}</strong></div>
        <div><strong>Link-increase problem:</strong> <strong>Count to Infinity</strong></div>
      `);
    }

    mountTabs(el, [
      { ar: 'متجه المسافة Bellman-Ford (disVector.php)', en: 'Bellman-Ford DV (disVector.php)', render: renderDv },
    ]);
  }

  /* ==================== CH 06: CSMA/CD + 2D Parity + Learning Switch + Link Addressing ==================== */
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
          <div data-ar-only>شبكة Ethernet CSMA/CD سرعتها <code>R = ${R_mbps} Mbps</code>، أقصى مسافة <code>d = ${d_m} m</code>، سرعة انتشار <code>200 m/µs</code>، وحجم الإطار <code>L = ${L_bytes} bytes</code> (${L_bits} bits).</div>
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
        <div><strong>d_prop</strong> = <strong>${d_prop_us} µs</strong> | <strong>d_trans</strong> = <strong>${d_trans_us} µs</strong></div>
        <div><strong>Efficiency</strong> = <strong>${eff}</strong> | <strong>L_min</strong> = <strong>${lmin_bits} bits</strong></div>
      `);
    }

    function render2DParity(body) {
      const rows = 3, cols = 4;
      const mat = Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () => (Math.random() < 0.5 ? 0 : 1))
      );
      const rowPar = mat.map(r => r.reduce((a, b) => a ^ b, 0));
      const colPar = Array.from({ length: cols }, (_, c) => mat.reduce((a, r) => a ^ r[c], 0));
      const corner = rowPar.reduce((a, b) => a ^ b, 0);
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
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">2d_parity.php</bdi>):</strong> تكافؤ زوجي ثنائي الأبعاد مع انقلاب بت واحد فقط — حدد موقعه (ترقيم يبدأ من 0):</div>
          <div data-en-only><strong>UMass Exercise (2d_parity.php):</strong> Even 2D Parity matrix with 1 flipped bit — locate it (0-indexed):</div>
          ${gridHtml}
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) رقم الصف الخاطئ (<code>0..2</code>):</span><span data-en-only>1) Failing row index (<code>0..2</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="er" placeholder="0..2" /><span class="umass-fb" data-fb="er"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) رقم العمود الخاطئ (<code>0..3</code>):</span><span data-en-only>2) Failing column index (<code>0..3</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="ec" placeholder="0..3" /><span class="umass-fb" data-fb="ec"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) هل يمكن تصحيح خطأ البت الواحد تلقائياً؟ (<code>Yes/No</code>):</span><span data-en-only>3) Can a single-bit error be corrected? (<code>Yes/No</code>):</span></div>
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
      ], () => `<div><strong>Flipped bit:</strong> (r${errR}, c${errC}) | <strong>Correctable:</strong> Yes!</div>`);
    }

    function renderSwitch(body) {
      const h1 = pick(['A', 'B', 'C']);
      const p1 = h1 === 'A' ? 1 : (h1 === 'B' ? 2 : 3);
      const h2 = pick(['G', 'H', 'I']);
      const p2 = h2 === 'G' ? 10 : (h2 === 'H' ? 11 : 12);

      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">learning_switch_basic.php</bdi>):</strong> سويتش <code>S1</code> (1–3=A,B,C؛ 7=وصلة لـ S2) و <code>S2</code> (8=وصلة لـ S1؛ 10–12=G,H,I). الجدولان فارغان. أرسل <strong>${h1}</strong> (منفذ ${p1}) إلى <strong>${h2}</strong> (منفذ ${p2}) ثم رد <strong>${h2}</strong> على <strong>${h1}</strong>.</div>
          <div data-en-only><strong>UMass Exercise (learning_switch_basic.php):</strong> <code>S1</code> (1–3=A,B,C; 7=trunk) ↔ <code>S2</code> (8=trunk; 10–12=G,H,I). Tables start empty. <strong>${h1}</strong> (port ${p1}) sends to <strong>${h2}</strong> (port ${p2}), then <strong>${h2}</strong> replies.</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) أي منفذ يتعلمه <code>S1</code> للوصول إلى <strong>${h1}</strong>؟</span><span data-en-only>1) Port learned by <code>S1</code> for <strong>${h1}</strong>:</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="s1h1" placeholder="port #" /><span class="umass-fb" data-fb="s1h1"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) أي منفذ يتعلمه <code>S2</code> للوصول إلى <strong>${h1}</strong>؟</span><span data-en-only>2) Port learned by <code>S2</code> for <strong>${h1}</strong>:</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="s2h1" placeholder="port #" /><span class="umass-fb" data-fb="s2h1"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) بعد رد <strong>${h2}</strong>، أي منفذ يتعلمه <code>S1</code> للوصول إلى <strong>${h2}</strong>؟</span><span data-en-only>3) After reply, port learned by <code>S1</code> for <strong>${h2}</strong>:</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="s1h2" placeholder="port #" /><span class="umass-fb" data-fb="s1h2"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>4) هل يعمل <code>S2</code> عملية Flooding عند رد <strong>${h2}</strong>؟ (<code>Yes/No</code>):</span><span data-en-only>4) Does <code>S2</code> flood on <strong>${h2}</strong>'s reply? (<code>Yes/No</code>):</span></div>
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
      ], () => `<div>S1 learns (${h1}, ${p1}); S2 learns (${h1}, 8). On reply: S2 already knows ${h1} on port 8 → <strong>No</strong> flooding; S1 learns (${h2}, 7).</div>`);
    }

    function renderLinkAddr(body) {
      body.innerHTML = `
        <div class="ep-scenario">
          <div data-ar-only><strong>تمرين UMass (<bdi dir="ltr">link_layer_addressing.php</bdi>):</strong> حزمة تنتقل من <code>Host A</code> ← عبر <strong>Switch S1</strong> ← إلى <strong>Router R</strong> ← إلى <code>Host B</code> في شبكة أخرى.</div>
          <div data-en-only><strong>UMass Exercise (link_layer_addressing.php):</strong> A packet travels from <code>Host A</code> → through <strong>Switch S1</strong> → through <strong>Router R</strong> → to <code>Host B</code> on another subnet.</div>
        </div>
        <div class="umass-q-list">
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>1) هل يتغير عنوان <code>MAC</code> عند مرور الإطار عبر <strong>Switch S1</strong>؟ (<code>Yes/No</code>):</span><span data-en-only>1) Does the <code>MAC</code> address change across <strong>Switch S1</strong>? (<code>Yes/No</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="sw" placeholder="Yes / No" /><span class="umass-fb" data-fb="sw"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>2) هل يتغير عنوان <code>MAC</code> عند عبور <strong>Router R</strong>؟ (<code>Yes/No</code>):</span><span data-en-only>2) Does the <code>MAC</code> address change across <strong>Router R</strong>? (<code>Yes/No</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="rt" placeholder="Yes / No" /><span class="umass-fb" data-fb="rt"></span></div>
          </div>
          <div class="umass-q-row">
            <div class="umass-q-label"><span data-ar-only>3) هل يتغير عنوان <code>IP</code> للمصدر أو الوجهة عبر <strong>Router R</strong> (بدون NAT)؟ (<code>Yes/No</code>):</span><span data-en-only>3) Does Src/Dst <code>IP</code> change across <strong>Router R</strong> (no NAT)? (<code>Yes/No</code>):</span></div>
            <div class="umass-q-ctrl"><input class="stage-input" type="text" data-field="ip" placeholder="Yes / No" /><span class="umass-fb" data-fb="ip"></span></div>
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
        { id: 'sw', answer: 'No', exactCI: true },
        { id: 'rt', answer: 'Yes', exactCI: true },
        { id: 'ip', answer: 'No', exactCI: true },
      ], () => `<div><strong>Across Switch:</strong> MAC = <strong>No</strong> (transparent Layer-2 relay). <strong>Across Router:</strong> MAC = <strong>Yes</strong> (new Layer-2 frame per hop), IP = <strong>No</strong> (stays A → B end-to-end)!</div>`);
    }

    mountTabs(el, [
      { ar: '1) CSMA/CD و L_min', en: '1) CSMA/CD & L_min', render: renderCsma },
      { ar: '2) التكافؤ ثنائي الأبعاد (2d_parity)', en: '2) 2D Parity (2d_parity)', render: render2DParity },
      { ar: '3) السويتش المتعلم (learning_switch)', en: '3) Learning Switch', render: renderSwitch },
      { ar: '4) تغيّر MAC/IP (link_addressing)', en: '4) MAC vs IP Hops', render: renderLinkAddr },
    ]);
  }

  document.addEventListener('DOMContentLoaded', () => {
    mountCh01();
    mountCh02();
    mountCh03();
    mountCh04();
    mountCh05();
    mountCh06();
  });
})();
