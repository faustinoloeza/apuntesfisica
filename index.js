
  // ===== Re-render KaTeX after dynamic content updates =====
  function rerenderMath(el) {
    if (window.renderMathInElement) {
      renderMathInElement(el || document.body, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '$',  right: '$',  display: false }
        ],
        throwOnError: false
      });
    }
  }

  // ===== REVEAL =====
  const ro = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.1 });
  document.querySelectorAll('.reveal').forEach(el => ro.observe(el));

  // ===== NAV ACTIVE =====
  const sections = document.querySelectorAll('section');
  const navLinks = document.querySelectorAll('.nav-link');
  window.addEventListener('scroll', () => {
    let cur = '';
    sections.forEach(s => {
      const top = s.offsetTop - 120;
      if (window.scrollY >= top) cur = s.id;
    });
    navLinks.forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === '#' + cur);
    });
  });

  // ===== HELPERS =====
  function fmt(n) {
    if (Math.abs(n) >= 1e15 || (Math.abs(n) < 1e-4 && n !== 0)) return n.toExponential(4);
    return parseFloat(n.toPrecision(10)).toString();
  }

  // ===== DECIMAL CONVERTER =====
  const decValue = document.getElementById('decValue');
  const decFrom = document.getElementById('decFrom');
  const decTo = document.getElementById('decTo');
  const decResult = document.getElementById('decResult');
  const decFormula = document.getElementById('decFormula');
  const swapBtn = document.getElementById('swapBtn');

  function convertDecimal() {
    const val = parseFloat(decValue.value) || 0;
    const from = parseInt(decFrom.value);
    const to = parseInt(decTo.value);
    const diff = from - to;
    const factor = Math.pow(10, diff);
    const result = val * factor;

    decResult.textContent = fmt(result);

    let formula = '';
    if (diff > 0) {
      formula = `$${val} \\times 10^{${diff}} = ${val} \\times ${fmt(factor)} = ${fmt(result)}$`;
    } else if (diff < 0) {
      const div = Math.pow(10, -diff);
      formula = `$${val} \\div 10^{${-diff}} = ${val} \\div ${fmt(div)} = ${fmt(result)}$`;
    } else {
      formula = `$${val} = ${fmt(result)}$ (misma unidad)`;
    }
    decFormula.innerHTML = formula;
    rerenderMath(decFormula);
  }

  decValue.addEventListener('input', convertDecimal);
  decFrom.addEventListener('change', convertDecimal);
  decTo.addEventListener('change', convertDecimal);
  swapBtn.addEventListener('click', () => {
    const t = decFrom.value;
    decFrom.value = decTo.value;
    decTo.value = t;
    convertDecimal();
  });

  // ===== SI CONVERTER =====
  const siMap = {
    'in_cm':  { f: 2.54,    u: 'cm', tex: (v, r) => `$${v} \\times 2.54 = ${r}\\;\\text{cm}$` },
    'in_m':   { f: 0.0254,  u: 'm',  tex: (v, r) => `$${v} \\times 2.54 = ${(v*2.54).toFixed(4)}\\;\\text{cm} = ${r}\\;\\text{m}$` },
    'ft_cm':  { f: 30.48,   u: 'cm', tex: (v, r) => `$${v} \\times 30.48 = ${r}\\;\\text{cm}$` },
    'ft_m':   { f: 0.3048,  u: 'm',  tex: (v, r) => `$${v} \\times 0.3048 = ${r}\\;\\text{m}$` },
    'yd_cm':  { f: 91.44,   u: 'cm', tex: (v, r) => `$${v} \\times 91.44 = ${r}\\;\\text{cm}$` },
    'yd_m':   { f: 0.9144,  u: 'm',  tex: (v, r) => `$${v} \\times 0.9144 = ${r}\\;\\text{m}$` },
    'lb_g':   { f: 453.6,   u: 'g',  tex: (v, r) => `$${v} \\times 453.6 = ${r}\\;\\text{g}$` },
    'lb_kg':  { f: 0.4536,  u: 'kg', tex: (v, r) => `$${v} \\times 453.6 = ${(v*453.6).toFixed(2)}\\;\\text{g} = ${r}\\;\\text{kg}$` },
    'gal_l':  { f: 3.785,   u: 'L',  tex: (v, r) => `$${v} \\times 3.785 = ${r}\\;\\text{L}$` },
    'gal_ml': { f: 3785,    u: 'mL', tex: (v, r) => `$${v} \\times 3.785 = ${(v*3.785).toFixed(2)}\\;\\text{L} \\times 1000 = ${r}\\;\\text{mL}$` },
    'ft3_l':  { f: 28.317,  u: 'L',  tex: (v, r) => `$${v} \\times 28.317 = ${r}\\;\\text{L}$` }
  };
  const siValue = document.getElementById('siValue');
  const siConv = document.getElementById('siConv');
  const siResult = document.getElementById('siResult');
  const siFormula = document.getElementById('siFormula');

  function convertSI() {
    const v = parseFloat(siValue.value) || 0;
    const cfg = siMap[siConv.value];
    const r = parseFloat((v * cfg.f).toFixed(6));
    siResult.textContent = `${fmt(r)} ${cfg.u}`;
    siFormula.innerHTML = cfg.tex(v, fmt(r));
    rerenderMath(siFormula);
  }
  siValue.addEventListener('input', convertSI);
  siConv.addEventListener('change', convertSI);

  // ===== TABS =====
  document.querySelectorAll('.tab').forEach(t => {
    t.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(x => x.classList.remove('active'));
      document.querySelectorAll('.tab-content').forEach(x => x.classList.remove('active'));
      t.classList.add('active');
      document.querySelector(`[data-content="${t.dataset.tab}"]`).classList.add('active');
    });
  });

  // ===== TEMPERATURE =====
  const cIn = document.getElementById('celsius');
  const fIn = document.getElementById('fahrenheit');
  const kIn = document.getElementById('kelvin');
  let tUpd = false;
  const tFix = (n) => parseFloat(n.toFixed(4));
  function fromC(c) { if (tUpd) return; tUpd = true; fIn.value = tFix(c * 1.8 + 32); kIn.value = tFix(c + 273.15); tUpd = false; }
  function fromF(f) { if (tUpd) return; tUpd = true; const c = (f - 32) / 1.8; cIn.value = tFix(c); kIn.value = tFix(c + 273.15); tUpd = false; }
  function fromK(k) { if (tUpd) return; tUpd = true; const c = k - 273.15; cIn.value = tFix(c); fIn.value = tFix(c * 1.8 + 32); tUpd = false; }
  cIn.addEventListener('input', () => fromC(parseFloat(cIn.value) || 0));
  fIn.addEventListener('input', () => fromF(parseFloat(fIn.value) || 0));
  kIn.addEventListener('input', () => fromK(parseFloat(kIn.value) || 0));
  document.querySelectorAll('.temp-preset').forEach(b => {
    b.addEventListener('click', () => {
      const c = parseFloat(b.dataset.c);
      cIn.value = c; fromC(c);
    });
  });

  // ===== EXAMPLES =====
  const decimalExamplesData = [
    { q: "$70\\;\\text{m}$ a centímetros",
      steps: [["regla", "De mayor (m) → menor (cm) se multiplica"],
              ["calc",  "$70 \\times (10 \\times 10) = 70 \\times 100$"]],
      r: "$= 7000\\;\\text{cm}$" },
    { q: "$70\\;\\text{cm}$ a metros",
      steps: [["regla", "De menor (cm) → mayor (m) se divide"],
              ["calc",  "$70 \\div (10 \\times 10) = 70 \\div 100$"]],
      r: "$= 0.7\\;\\text{m}$" },
    { q: "$730\\;\\text{m}$ a kilómetros",
      steps: [["regla", "De menor (m) → mayor (km) se divide"],
              ["calc",  "$730 \\div (10 \\times 10 \\times 10) = 730 \\div 1000$"]],
      r: "$= 0.73\\;\\text{km}$" },
    { q: "$8\\;\\text{L}$ a centilitros",
      steps: [["regla", "De mayor → menor se multiplica"],
              ["calc",  "$8 \\times (10 \\times 10) = 8 \\times 100$"]],
      r: "$= 800\\;\\text{cL}$" },
    { q: "$10597\\;\\text{m}$ a hectómetros",
      steps: [["regla", "De menor → mayor se divide"],
              ["calc",  "$10597 \\div (10 \\times 10) = 10597 \\div 100$"]],
      r: "$= 105.97\\;\\text{hm}$" },
    { q: "$0.009\\;\\text{km}$ a decímetros",
      steps: [["regla", "De mayor → menor se multiplica"],
              ["calc",  "$0.009 \\times 10000$"]],
      r: "$= 90\\;\\text{dm}$" }
  ];

  const siExamplesData = [
    { q: "$120\\;\\text{in}$ a metros",
      steps: [["dato", "$1\\;\\text{in} = 2.54\\;\\text{cm}$"],
              ["calc", "$120 \\times 2.54 = 304.8\\;\\text{cm}$"],
              ["calc", "$304.8 \\div 100 = 3.048\\;\\text{m}$"]],
      r: "$= 3.048\\;\\text{m}$" },
    { q: "$120\\;\\text{gal}$ a mililitros",
      steps: [["dato", "$1\\;\\text{gal} = 3.785\\;\\text{L}$"],
              ["calc", "$120 \\times 3.785 = 454.2\\;\\text{L}$"],
              ["calc", "$454.2 \\times 1000 = 454200\\;\\text{mL}$"]],
      r: "$= 454{,}200\\;\\text{mL}$" }
  ];

  const tempExamplesData = [
    { q: "$60\\;{}^{\\circ}\\text{C}$ a Fahrenheit",
      steps: [["fórmula", "$\\;{}^{\\circ}F = ({}^{\\circ}C \\times 1.8) + 32$"],
              ["calc",    "$60 \\times 1.8 = 108$"],
              ["calc",    "$108 + 32 = 140$"]],
      r: "$= 140\\;{}^{\\circ}\\text{F}$" },
    { q: "$240\\;{}^{\\circ}\\text{F}$ a Celsius",
      steps: [["fórmula", "${}^{\\circ}C = \\dfrac{{}^{\\circ}F - 32}{1.8}$"],
              ["calc",    "$240 - 32 = 208$"],
              ["calc",    "$208 \\div 1.8 \\approx 115.56$"]],
      r: "$\\approx 115.56\\;{}^{\\circ}\\text{C}$" },
    { q: "$85\\;{}^{\\circ}\\text{C}$ a Kelvin",
      steps: [["fórmula", "$K = {}^{\\circ}C + 273.15$"],
              ["calc",    "$85 + 273.15$"]],
      r: "$= 358.15\\;\\text{K}$" },
    { q: "$80\\;\\text{K}$ a Celsius",
      steps: [["fórmula", "${}^{\\circ}C = K - 273.15$"],
              ["calc",    "$80 - 273.15$"]],
      r: "$= -193.15\\;{}^{\\circ}\\text{C}$" }
  ];

  function renderExamples(data, id) {
    const c = document.getElementById(id);
    c.innerHTML = data.map((ex, i) => `
      <div class="example-row">
        <div class="example-summary">
          <span class="example-num">${String(i+1).padStart(2, '0')}</span>
          <div class="example-q">${ex.q}</div>
          <div class="example-toggle">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
          </div>
        </div>
        <div class="example-detail">
          <div class="example-detail-inner">
            ${ex.steps.map(([tag, s]) => `<div class="step"><span class="step-tag">${tag}</span><span>${s}</span></div>`).join('')}
            <div class="step-final"><span class="step-final-tag">∴ Resultado</span><span>${ex.r}</span></div>
          </div>
        </div>
      </div>
    `).join('');
    c.querySelectorAll('.example-summary').forEach(s => {
      s.addEventListener('click', () => {
        s.parentElement.classList.toggle('open');
      });
    });
    rerenderMath(c);
  }

  // ===== QUIZ =====
  const quizData = [
    { q: "¿Cuántos centímetros hay en $70\\;\\text{m}$?",
      o: ["$700\\;\\text{cm}$", "$7000\\;\\text{cm}$", "$70000\\;\\text{cm}$", "$7\\;\\text{cm}$"],
      c: 1,
      e: "De metros (mayor) a centímetros (menor) se multiplica por $100$. Por tanto, $70 \\times 100 = 7000\\;\\text{cm}$." },
    { q: "¿A cuántos kilómetros equivalen $730\\;\\text{m}$?",
      o: ["$7.3\\;\\text{km}$", "$73\\;\\text{km}$", "$0.073\\;\\text{km}$", "$0.73\\;\\text{km}$"],
      c: 3,
      e: "De metros a km se divide entre $1000$: $730 \\div 1000 = 0.73\\;\\text{km}$." },
    { q: "¿Cuánto mide $1\\;\\text{in}$ en centímetros?",
      o: ["$2.54\\;\\text{cm}$", "$3.05\\;\\text{cm}$", "$12\\;\\text{cm}$", "$30.48\\;\\text{cm}$"],
      c: 0,
      e: "Una pulgada equivale exactamente a $2.54\\;\\text{cm}$." },
    { q: "$60\\;{}^{\\circ}\\text{C}$ a Fahrenheit equivalen a:",
      o: ["$108\\;{}^{\\circ}\\text{F}$", "$140\\;{}^{\\circ}\\text{F}$", "$92\\;{}^{\\circ}\\text{F}$", "$120\\;{}^{\\circ}\\text{F}$"],
      c: 1,
      e: "$(60 \\times 1.8) + 32 = 108 + 32 = 140\\;{}^{\\circ}\\text{F}$." },
    { q: "¿Cuál es el punto de fusión del agua en Kelvin?",
      o: ["$0\\;\\text{K}$", "$100\\;\\text{K}$", "$273.15\\;\\text{K}$", "$373.15\\;\\text{K}$"],
      c: 2,
      e: "$0\\;{}^{\\circ}\\text{C} + 273.15 = 273.15\\;\\text{K}$." },
    { q: "$1\\;\\text{gal}$ equivale a:",
      o: ["$1.5\\;\\text{L}$", "$3.785\\;\\text{L}$", "$10\\;\\text{L}$", "$0.5\\;\\text{L}$"],
      c: 1,
      e: "Un galón equivale a $3.785\\;\\text{L}$." },
    { q: "¿Qué rama de la física estudia el átomo y el núcleo?",
      o: ["Física clásica", "Física moderna", "Mecánica", "Termología"],
      c: 1,
      e: "La física moderna abarca la física atómica y nuclear." },
    { q: "$1\\;\\text{lb}$ equivale a:",
      o: ["$100\\;\\text{g}$", "$453.6\\;\\text{g}$", "$1000\\;\\text{g}$", "$200\\;\\text{g}$"],
      c: 1,
      e: "Una libra equivale a $453.6\\;\\text{g}$." }
  ];

  let qi = 0, qScore = 0, qAnswered = false;
  const qProg = document.getElementById('quizProgress');
  const qMeta = document.getElementById('quizMeta');
  const qQ = document.getElementById('quizQuestion');
  const qO = document.getElementById('quizOptions');
  const qF = document.getElementById('quizFeedback');
  const qS = document.getElementById('quizScore');
  const qT = document.getElementById('quizTotal');
  const qN = document.getElementById('quizNext');

  qT.textContent = quizData.length;

  function renderProgress() {
    qProg.innerHTML = quizData.map((_, i) => {
      let cls = 'quiz-dot';
      if (i === qi) cls += ' active';
      return `<div class="${cls}"></div>`;
    }).join('');
  }

  function loadQuiz() {
    if (qi >= quizData.length) {
      qMeta.textContent = '— Resultado final —';
      const pct = qScore / quizData.length;
      const msg = pct === 1 ? 'Dominio completo.' : pct >= 0.7 ? 'Buen desempeño.' : 'Sigue practicando.';
      qQ.innerHTML = msg;
      qO.innerHTML = `
        <div class="quiz-finish">
          <div class="quiz-finish-score"><em>${qScore}</em> <span style="color:var(--ink-mute);">/ ${quizData.length}</span></div>
          <p style="color: var(--ink-mute);">¿Quieres intentarlo de nuevo?</p>
        </div>`;
      qF.classList.remove('show');
      qN.style.display = 'inline-flex';
      qN.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <polyline points="1 4 1 10 7 10"/><polyline points="23 20 23 14 17 14"/>
          <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 0 1 3.51 15"/>
        </svg> Reiniciar`;
      qN.onclick = resetQuiz;
      return;
    }

    qAnswered = false;
    const q = quizData[qi];
    qMeta.textContent = `Pregunta ${qi+1} de ${quizData.length}`;
    qQ.innerHTML = q.q;
    qO.innerHTML = q.o.map((opt, i) => `
      <button class="quiz-option" data-i="${i}">
        <div class="quiz-option-letter">${String.fromCharCode(65+i)}</div>
        <div>${opt}</div>
      </button>`).join('');
    qF.classList.remove('show');
    qN.style.display = 'none';
    renderProgress();

    qO.querySelectorAll('.quiz-option').forEach(b => {
      b.addEventListener('click', () => answerQ(parseInt(b.dataset.i)));
    });

    rerenderMath(qQ);
    rerenderMath(qO);
  }

  function answerQ(sel) {
    if (qAnswered) return;
    qAnswered = true;
    const q = quizData[qi];
    const opts = qO.querySelectorAll('.quiz-option');
    opts.forEach((o, i) => {
      o.disabled = true;
      if (i === q.c) o.classList.add('correct');
      if (i === sel && sel !== q.c) o.classList.add('wrong');
    });
    const dot = qProg.children[qi];
    if (sel === q.c) {
      qScore++;
      dot.classList.add('correct');
      qF.className = 'quiz-feedback correct show';
      qF.innerHTML = `<strong>Correcto.</strong> ${q.e}`;
    } else {
      dot.classList.add('wrong');
      qF.className = 'quiz-feedback wrong show';
      qF.innerHTML = `<strong>Incorrecto.</strong> ${q.e}`;
    }
    qS.textContent = qScore;
    qN.style.display = 'inline-flex';
    qN.innerHTML = (qi === quizData.length - 1 ? 'Ver resultado' : 'Siguiente') + `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
      </svg>`;
    qN.onclick = () => { qi++; loadQuiz(); };
    rerenderMath(qF);
  }

  function resetQuiz() {
    qi = 0; qScore = 0; qS.textContent = 0;
    loadQuiz();
  }

  // Scale items click → load into converter
  document.querySelectorAll('.scale-cell').forEach(cell => {
    cell.addEventListener('click', () => {
      decFrom.value = cell.dataset.power;
      convertDecimal();
      document.querySelector('#decimal .panel').scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  // Init everything that needs KaTeX, after a tick to let KaTeX load
  function init() {
    if (!window.renderMathInElement) {
      setTimeout(init, 80);
      return;
    }
    convertDecimal();
    convertSI();
    renderExamples(decimalExamplesData, 'decimalExamples');
    renderExamples(siExamplesData, 'siExamples');
    renderExamples(tempExamplesData, 'tempExamples');
    loadQuiz();
    rerenderMath(document.body);
  }
  init();
