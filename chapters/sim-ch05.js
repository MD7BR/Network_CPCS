/* ==========================================================================
   Chapter 05 — Link-State (Dijkstra) & Distance Vector (Bellman-Ford) Lab
   ========================================================================== */
(function () {
  'use strict';

  const NODES = ['u', 'v', 'w', 'x', 'y'];
  const POS = {
    u: { x: 80,  y: 130 },
    v: { x: 230, y: 55  },
    x: { x: 230, y: 205 },
    w: { x: 400, y: 75  },
    y: { x: 520, y: 165 }
  };

  let edges = [
    { a: 'u', b: 'v', w: 2 },
    { a: 'u', b: 'x', w: 1 },
    { a: 'v', b: 'x', w: 2 },
    { a: 'v', b: 'w', w: 3 },
    { a: 'x', b: 'w', w: 3 },
    { a: 'x', b: 'y', w: 4 },
    { a: 'w', b: 'y', w: 1 }
  ];

  let algo = 'ls';   // 'ls' | 'dv'
  let mode = 'demo'; // 'demo' | 'diy'
  let step = 0;

  let lsTrace = [];
  let dvTrace = [];
  let diyLsIdx = 1;
  let diySelectedNode = null;

  const isAr = () => (document.documentElement.getAttribute('data-lang') || 'ar') === 'ar';

  function adjMap() {
    const m = {};
    NODES.forEach(n => { m[n] = {}; });
    edges.forEach(e => { m[e.a][e.b] = e.w; m[e.b][e.a] = e.w; });
    return m;
  }

  function computeDijkstra() {
    const adj = adjMap();
    const D = {}, p = {};
    NODES.forEach(n => { D[n] = Infinity; p[n] = null; });
    D.u = 0;
    const Np = ['u'];
    Object.keys(adj.u).forEach(nb => { D[nb] = adj.u[nb]; p[nb] = 'u'; });

    const trace = [{
      Np: [...Np],
      picked: 'u',
      D: { ...D },
      p: { ...p },
      relaxed: Object.keys(adj.u),
      noteAr: 'البداية: نثبت المصدر u في N\' ونحط تكلفة جيرانه المباشرين (v, x) وباقي العقد ∞.',
      noteEn: 'Init: lock source u in N\', set direct neighbor costs (v, x), others ∞.'
    }];

    while (Np.length < NODES.length) {
      let best = null, bestVal = Infinity;
      NODES.forEach(n => {
        if (!Np.includes(n) && D[n] < bestVal) { bestVal = D[n]; best = n; }
      });
      if (!best) break;
      Np.push(best);
      const relaxed = [];
      Object.keys(adj[best]).forEach(nb => {
        if (!Np.includes(nb)) {
          const cand = D[best] + adj[best][nb];
          if (cand < D[nb]) {
            D[nb] = cand;
            p[nb] = best;
            relaxed.push(nb);
          }
        }
      });
      trace.push({
        Np: [...Np],
        picked: best,
        D: { ...D },
        p: { ...p },
        relaxed,
        noteAr: `اخترنا ${best} لأنها أصغر مسافة غير مثبتة (${bestVal}) وأضفناها إلى N'.` +
          (relaxed.length ? ` حدّثنا جيرانها: ${relaxed.join(', ')}.` : ' ما في تحديثات أرخص لجيرانها.'),
        noteEn: `Picked ${best} (min unvisited cost ${bestVal}) and added to N'.` +
          (relaxed.length ? ` Relaxed neighbors: ${relaxed.join(', ')}.` : ' No cheaper neighbor updates.')
      });
    }
    return trace;
  }

  function computeDV() {
    const adj = adjMap();
    let tbl = {};
    NODES.forEach(a => {
      tbl[a] = {};
      NODES.forEach(b => {
        if (a === b) tbl[a][b] = 0;
        else if (adj[a][b] !== undefined) tbl[a][b] = adj[a][b];
        else tbl[a][b] = Infinity;
      });
    });

    const cloneTbl = t => {
      const c = {};
      NODES.forEach(n => { c[n] = { ...t[n] }; });
      return c;
    };

    const trace = [{
      round: 0,
      tbl: cloneTbl(tbl),
      changed: [],
      noteAr: 'الجولة 0: كل راوتر يعرف تكلفة الوصلات لجيرانه المباشرين بس، والباقي ∞.',
      noteEn: 'Round 0: each router only knows direct link costs to its neighbors; all others ∞.'
    }];

    for (let r = 1; r <= 5; r++) {
      const next = cloneTbl(tbl);
      const changed = [];
      NODES.forEach(x => {
        NODES.forEach(y => {
          if (x === y) return;
          let best = next[x][y];
          Object.keys(adj[x]).forEach(v => {
            const cand = adj[x][v] + tbl[v][y];
            if (cand < best) best = cand;
          });
          if (best < next[x][y]) {
            next[x][y] = best;
            changed.push(`${x}→${y}`);
          }
        });
      });
      tbl = next;
      trace.push({
        round: r,
        tbl: cloneTbl(tbl),
        changed,
        noteAr: changed.length
          ? `الجولة ${r}: طبّقنا Bellman-Ford فتحدثت المسافات: ${changed.slice(0, 6).join('، ')}${changed.length > 6 ? '...' : ''}.`
          : `الجولة ${r}: ما تغير ولا رقم — الشبكة وصلت لحالة التقارب (Convergence)!`,
        noteEn: changed.length
          ? `Round ${r}: Bellman-Ford updated ${changed.slice(0, 6).join(', ')}${changed.length > 6 ? '...' : ''}.`
          : `Round ${r}: No changes — Distance Vectors have converged!`
      });
      if (!changed.length) break;
    }
    return trace;
  }

  function fmt(v) { return v === Infinity ? '∞' : String(v); }

  let rtRaf = null;

  function renderSVG() {
    const svg = document.getElementById('rt-svg');
    if (!svg) return;
    if (rtRaf) { cancelAnimationFrame(rtRaf); rtRaf = null; }
    const curLs = lsTrace[step];
    const curDv = dvTrace[Math.min(step, dvTrace.length - 1)];
    const locked = algo === 'ls'
      ? (mode === 'demo' ? curLs.Np : lsTrace[diyLsIdx - 1].Np)
      : [];
    const active = algo === 'ls' && mode === 'demo' ? curLs.picked : null;
    const relaxed = algo === 'ls' && mode === 'demo' ? (curLs.relaxed || []) : [];

    // Bellman-Ford (DV) updated routers and neighbor exchange probes
    const dvUpdated = algo === 'dv' && mode === 'demo' && curDv && curDv.changed.length
      ? [...new Set(curDv.changed.map(ch => ch.split('→')[0]))]
      : [];
    const dvProbes = [];
    if (dvUpdated.length) {
      edges.forEach(e => {
        if (dvUpdated.includes(e.a)) dvProbes.push({ from: e.b, to: e.a });
        if (dvUpdated.includes(e.b)) dvProbes.push({ from: e.a, to: e.b });
      });
    }

    let html = `<defs>
      <marker id="rt-arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M 0 1 L 9 5 L 0 9 z" fill="#fbbf24"/>
      </marker>
    </defs>`;
    edges.forEach(e => {
      const p1 = POS[e.a], p2 = POS[e.b];
      const mx = (p1.x + p2.x) / 2;
      const my = (p1.y + p2.y) / 2;
      const isRelax = active && ((e.a === active && relaxed.includes(e.b)) || (e.b === active && relaxed.includes(e.a)));
      const isDvEdge = dvUpdated.length > 0 && (dvUpdated.includes(e.a) || dvUpdated.includes(e.b));
      const onPath = active && (e.a === active || e.b === active);
      const stroke = isRelax ? '#fbbf24' : (isDvEdge ? '#34d399' : (onPath ? '#38bdf8' : '#3d4f66'));
      const sw = (isRelax || isDvEdge) ? 3.2 : (onPath ? 2.4 : 2);
      html += `<line class="edge-line" x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${stroke}" stroke-width="${sw}" stroke-linecap="round"/>`;
      html += `<rect x="${mx - 12}" y="${my - 11}" width="24" height="20" rx="5" fill="#0c131d" stroke="${isRelax ? '#fbbf24' : (isDvEdge ? '#34d399' : '#334155')}" stroke-width="1"/>`;
      html += `<text class="edge-lbl" x="${mx}" y="${my + 4}" text-anchor="middle">${e.w}</text>`;
    });

    NODES.forEach(n => {
      const p = POS[n];
      const isLocked = locked.includes(n);
      const isAct = n === active;
      const isDvHit = dvUpdated.includes(n);
      const isDiyCand = mode === 'diy' && algo === 'ls' && diyLsIdx < lsTrace.length && !isLocked;
      const isDiySel = isDiyCand && diySelectedNode === n;
      const fill = (isAct || isDiySel) ? '#3b2610' : ((isLocked || isDvHit) ? '#0d3a2f' : '#172435');
      const stroke = (isAct || isDiySel) ? '#fbbf24' : ((isLocked || isDvHit) ? '#34d399' : '#38bdf8');
      const dash = isDiyCand && !isDiySel ? ' stroke-dasharray="5 3"' : '';
      const cls = `node-circle${(isAct || isDvHit) ? ' svg-node-pulse' : ''}${isDiyCand ? ' is-clickable' : ''}`;
      html += `<circle class="${cls}" data-svg-node="${n}" cx="${p.x}" cy="${p.y}" r="23" fill="${fill}" stroke="${stroke}" stroke-width="${isDiySel ? '3.2' : '2.4'}"${dash}/>`;
      html += `<text class="node-lbl" x="${p.x}" y="${p.y + 6}" text-anchor="middle">${n}</text>`;
    });

    // Smooth animated probe packets (Dijkstra relaxation or Bellman-Ford DV exchange)
    const probeSpecs = active && relaxed.length
      ? relaxed.map(nb => ({ from: POS[active], to: POS[nb], fill: '#fbbf24' }))
      : dvProbes.map(pr => ({ from: POS[pr.from], to: POS[pr.to], fill: '#34d399' }));

    probeSpecs.forEach((pr, i) => {
      html += `<circle id="rt-probe-${i}" cx="${pr.from.x}" cy="${pr.from.y}" r="5.5" fill="${pr.fill}" stroke="#0c131d" stroke-width="1.4"/>`;
    });
    svg.innerHTML = html;

    if (mode === 'diy' && algo === 'ls' && diyLsIdx < lsTrace.length) {
      svg.querySelectorAll('.node-circle.is-clickable').forEach(el => {
        el.addEventListener('click', () => {
          diySelectedNode = el.getAttribute('data-svg-node');
          renderSVG();
          document.querySelectorAll('#diy-node-btns [data-pick]').forEach(b => {
            b.classList.toggle('selected', b.dataset.pick === diySelectedNode);
          });
        });
      });
    }

    if (probeSpecs.length) {
      const probes = probeSpecs.map((pr, i) => ({ el: document.getElementById(`rt-probe-${i}`), from: pr.from, to: pr.to }));
      const t0 = performance.now();
      const dur = 580;
      const ease = u => 1 - Math.pow(1 - u, 3);
      const tick = now => {
        const raw = Math.min(1, (now - t0) / dur);
        const k = ease(raw);
        probes.forEach(pr => {
          if (!pr.el) return;
          pr.el.setAttribute('cx', (pr.from.x + (pr.to.x - pr.from.x) * k).toFixed(1));
          pr.el.setAttribute('cy', (pr.from.y + (pr.to.y - pr.from.y) * k).toFixed(1));
          pr.el.setAttribute('opacity', raw > 0.85 ? String(Math.max(0, (1 - raw) / 0.15)) : '1');
        });
        if (raw < 1) rtRaf = requestAnimationFrame(tick);
        else rtRaf = null;
      };
      rtRaf = requestAnimationFrame(tick);
    }
  }

  function renderTable() {
    const tbl = document.getElementById('rt-table');
    if (!tbl) return;
    if (algo === 'ls') {
      const limit = mode === 'demo' ? step : diyLsIdx - 1;
      let html = `<thead><tr><th>Step</th><th>N'</th>${NODES.filter(n => n !== 'u').map(n => `<th>D(${n}), p(${n})</th>`).join('')}</tr></thead><tbody>`;
      for (let i = 0; i <= limit; i++) {
        const row = lsTrace[i];
        html += `<tr><td>${i}</td><td><code>{${row.Np.join(',')}}</code></td>`;
        NODES.filter(n => n !== 'u').forEach(n => {
          const prevLocked = i > 0 && lsTrace[i - 1].Np.includes(n);
          const nowLocked = row.picked === n;
          const cls = nowLocked ? 'cell-active' : (prevLocked ? 'cell-locked' : '');
          const cellVal = prevLocked ? '—' : `${fmt(row.D[n])}, ${row.p[n] || '-'}`;
          html += `<td class="${cls}">${cellVal}</td>`;
        });
        html += '</tr>';
      }
      html += '</tbody>';
      tbl.innerHTML = html;
    } else {
      const cur = dvTrace[Math.min(step, dvTrace.length - 1)];
      let html = `<thead><tr><th>${isAr() ? 'الراوتر \\ الوجهة' : 'Router \\ Dest'}</th>${NODES.map(n => `<th>${n}</th>`).join('')}</tr></thead><tbody>`;
      NODES.forEach(a => {
        html += `<tr><td><strong>${a}</strong></td>`;
        NODES.forEach(b => {
          const isChg = cur.changed.includes(`${a}→${b}`);
          html += `<td class="${isChg ? 'cell-active' : ''}">${fmt(cur.tbl[a][b])}</td>`;
        });
        html += '</tr>';
      });
      html += '</tbody>';
      tbl.innerHTML = html;
    }
  }

  function renderDIY() {
    const box = document.getElementById('rt-diy-box');
    const status = document.getElementById('rt-status');
    if (!box) return;
    if (mode !== 'diy') { box.hidden = true; return; }
    box.hidden = false;

    if (algo === 'ls') {
      if (diyLsIdx >= lsTrace.length) {
        box.innerHTML = `<div style="color:var(--ok-bright); font-weight:700;">${isAr() ? 'أبدعت! أكملت جدول Dijkstra بالكامل.' : 'Great job! You completed the full Dijkstra table.'}</div>`;
        status.className = 'stage-status ok';
        status.textContent = isAr() ? 'اضغط «🎲 أوزان عشوائية» لتحدي جديد.' : 'Click Randomize Weights for a new challenge.';
        return;
      }
      const prev = lsTrace[diyLsIdx - 1];
      const target = lsTrace[diyLsIdx];
      const unvisited = NODES.filter(n => !prev.Np.includes(n));
      const remAfterPick = unvisited.filter(n => n !== target.picked);

      box.innerHTML = `
        <div class="ux-hint-bar">
          ${isAr() ? `الخطوة ${diyLsIdx}: 1) اضغط العقدة صاحبة أصغر مسافة مباشرة على الرسمة فوق (أو من الأزرار تحت)، ثم 2) أدخل المسافات المحدثة واضغط تحقق.` : `Step ${diyLsIdx}: 1) Click the min-cost unvisited node directly on the graph above (or buttons below), then 2) enter updated D(v) and click Check.`}
        </div>
        <div class="diy-row" id="diy-node-btns">
          ${unvisited.map(n => `<button type="button" class="node-pick-btn ${diySelectedNode === n ? 'selected' : ''}" data-pick="${n}">${n}</button>`).join('')}
        </div>
        <div style="font-weight:600; margin-block:10px 6px;">
          ${isAr() ? '2) أدخل القيم المحدثة لـ D(v) لباقي العقد غير المثبتة (اكتب inf للما لا نهاية):' : '2) Enter updated D(v) for remaining unvisited nodes (type inf for ∞):'}
        </div>
        <div class="diy-row">
          ${remAfterPick.map(n => `<label style="display:inline-flex;align-items:center;gap:6px;font-family:var(--font-mono);">D(${n})=<input type="text" class="stage-input" style="width:74px;" data-diy-d="${n}" placeholder="?" /></label>`).join('')}
          <button type="button" class="ctrl-btn primary" id="diy-ls-check">${isAr() ? 'تحقق من الخطوة' : 'Check Step'}</button>
        </div>
      `;

      box.querySelectorAll('[data-pick]').forEach(btn => {
        btn.addEventListener('click', () => {
          diySelectedNode = btn.dataset.pick;
          box.querySelectorAll('[data-pick]').forEach(b => b.classList.toggle('selected', b.dataset.pick === diySelectedNode));
          renderSVG();
        });
      });

      box.querySelector('#diy-ls-check').addEventListener('click', () => {
        if (!diySelectedNode) {
          status.className = 'stage-status err';
          status.textContent = isAr() ? 'اختر العقدة التالية أولا!' : 'Pick the next node first!';
          return;
        }
        const pickOk = diySelectedNode === target.picked;
        let allDistOk = true;
        box.querySelectorAll('[data-diy-d]').forEach(inp => {
          const n = inp.dataset.diyD;
          const raw = inp.value.trim().toLowerCase();
          const expected = target.D[n] === Infinity ? 'inf' : String(target.D[n]);
          const ok = raw === expected || (expected === 'inf' && raw === '∞');
          inp.classList.toggle('inp-ok', ok);
          inp.classList.toggle('inp-bad', !ok);
          if (!ok) allDistOk = false;
        });

        if (pickOk && allDistOk) {
          diyLsIdx++;
          diySelectedNode = null;
          status.className = 'stage-status ok';
          status.textContent = isAr() ? `صح عليك! أضفنا ${target.picked} وحدثنا المسافات.` : `Correct! Added ${target.picked} and updated distances.`;
          renderAll();
        } else {
          status.className = 'stage-status err';
          status.textContent = !pickOk
            ? (isAr() ? `العقدة ${diySelectedNode} مو الأرخص الحين — راجع أصغر D(v) في الجدول.` : `${diySelectedNode} is not the minimum-cost unvisited node.`)
            : (isAr() ? 'العقدة صح، بس راجع الحقول الحمراء لـ D(v)!' : 'Node is right, but check the red D(v) fields!');
        }
      });
    } else {
      const adj = adjMap();
      const finalTbl = dvTrace[dvTrace.length - 1].tbl;
      const nbs = Object.keys(adj.u);
      box.innerHTML = `
        <div style="font-weight:600; margin-block-end:8px;">
          ${isAr() ? 'احسب أرخص مسار من u إلى y باستخدام معادلة Bellman-Ford:' : 'Compute least-cost D_u(y) using Bellman-Ford:'}
        </div>
        <div style="font-family:var(--font-mono); font-size:0.86rem; color:var(--chalk-secondary); margin-block-end:8px;">
          ${nbs.map(v => `c(u,${v})=${adj.u[v]}, D_${v}(y)=${fmt(finalTbl[v].y)}`).join('  |  ')}
        </div>
        <div class="diy-row">
          <label style="font-family:var(--font-mono);">D_u(y) = <input type="text" class="stage-input" style="width:86px;" id="diy-dv-inp" placeholder="?" /></label>
          <button type="button" class="ctrl-btn primary" id="diy-dv-check">${isAr() ? 'تحقق' : 'Check'}</button>
        </div>
      `;
      box.querySelector('#diy-dv-check').addEventListener('click', () => {
        const inp = box.querySelector('#diy-dv-inp');
        const ok = Number(inp.value.trim()) === finalTbl.u.y;
        inp.classList.toggle('inp-ok', ok);
        inp.classList.toggle('inp-bad', !ok);
        status.className = ok ? 'stage-status ok' : 'stage-status err';
        status.textContent = ok
          ? (isAr() ? `صح! D_u(y) = ${finalTbl.u.y} لأنها أصغر قيمة بين الجيران.` : `Correct! D_u(y) = ${finalTbl.u.y}.`)
          : (isAr() ? 'جرّب مرة ثانية: اجمع c(u,v) + D_v(y) لكل جار وخذ الأصغر.' : 'Try again: take min over neighbors of c(u,v) + D_v(y).');
      });
    }
  }

  function renderAll() {
    const demoCtrls = document.getElementById('rt-demo-ctrls');
    const badge = document.getElementById('rt-step-badge');
    const status = document.getElementById('rt-status');
    const maxStep = algo === 'ls' ? lsTrace.length - 1 : dvTrace.length - 1;
    step = Math.max(0, Math.min(step, maxStep));

    if (demoCtrls) demoCtrls.style.display = mode === 'demo' ? 'flex' : 'none';
    if (badge) badge.textContent = algo === 'ls' ? `Step ${step} / ${maxStep}` : `Round ${step} / ${maxStep}`;
    if (document.getElementById('rt-prev')) document.getElementById('rt-prev').disabled = step === 0;
    if (document.getElementById('rt-next')) document.getElementById('rt-next').disabled = step === maxStep;

    if (mode === 'demo' && status) {
      status.className = 'stage-status';
      const rec = algo === 'ls' ? lsTrace[step] : dvTrace[step];
      status.textContent = isAr() ? rec.noteAr : rec.noteEn;
    }

    renderSVG();
    renderTable();
    renderDIY();
  }

  function rebuild() {
    lsTrace = computeDijkstra();
    dvTrace = computeDV();
    step = 0;
    diyLsIdx = 1;
    diySelectedNode = null;
    renderAll();
  }

  document.getElementById('rt-algo-ls')?.addEventListener('click', () => {
    algo = 'ls';
    document.getElementById('rt-algo-ls').classList.add('primary');
    document.getElementById('rt-algo-dv').classList.remove('primary');
    step = 0;
    renderAll();
  });
  document.getElementById('rt-algo-dv')?.addEventListener('click', () => {
    algo = 'dv';
    document.getElementById('rt-algo-dv').classList.add('primary');
    document.getElementById('rt-algo-ls').classList.remove('primary');
    step = 0;
    renderAll();
  });
  document.getElementById('rt-mode-demo')?.addEventListener('click', () => {
    mode = 'demo';
    document.getElementById('rt-mode-demo').classList.add('active');
    document.getElementById('rt-mode-diy').classList.remove('active');
    renderAll();
  });
  document.getElementById('rt-mode-diy')?.addEventListener('click', () => {
    mode = 'diy';
    document.getElementById('rt-mode-diy').classList.add('active');
    document.getElementById('rt-mode-demo').classList.remove('active');
    renderAll();
  });
  document.getElementById('rt-prev')?.addEventListener('click', () => { step--; renderAll(); });
  document.getElementById('rt-next')?.addEventListener('click', () => { step++; renderAll(); });
  document.getElementById('rt-reset')?.addEventListener('click', () => { step = 0; diyLsIdx = 1; diySelectedNode = null; renderAll(); });
  document.getElementById('rt-rand')?.addEventListener('click', () => {
    edges.forEach(e => { e.w = 1 + Math.floor(Math.random() * 8); });
    rebuild();
  });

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

  window.addEventListener('net:lang', renderAll);
  window.addEventListener('net:theme', renderSVG);
  rebuild();
})();
