/* ============================================================
   minigames.js — Els 6 reptes educatius + 25 Coses + Diploma
   ============================================================ */

(function () {
  window.JocNadal = window.JocNadal || {};

  function normalizeNum(str) {
    if (typeof str !== 'string') return NaN;
    const cleaned = str.trim().replace(/\s+/g, '').replace('€', '').replace(',', '.');
    return parseFloat(cleaned);
  }

  function makeChoices(answer, isDecimal) {
    const set = new Set([answer]);
    const offsets = isDecimal ? [-1, -0.5, 0.5, 1, 2, -2, 0.1, 1.5] : [-10, -2, -1, 1, 2, 10, 12, -12, 100, -100];
    let guard = 0;
    while (set.size < 4 && guard < 60) {
      guard++;
      const off = offsets[Math.floor(Math.random() * offsets.length)];
      let cand = isDecimal ? Math.round((answer + off) * 100) / 100 : answer + off;
      if (cand > 0) set.add(cand);
    }
    return Array.from(set).sort((a, b) => a - b);
  }

  function formatNum(val, isDecimal) {
    if (isDecimal) return val.toFixed(2).replace('.', ',');
    return String(val);
  }

  // Construeix graella vertical «Col·loca i resol» amb caselles de resultat A SOTA de la línia
  function buildColumnGridHTML(item, withInlineAnswer) {
    if (item.decimals) {
      const strs = item.nums.map((n) => n.toFixed(2).replace('.', ','));
      const ansIntLen = Math.floor(item.answer).toString().length;
      const maxInt = Math.max(ansIntLen, ...strs.map((s) => s.split(',')[0].length));
      const cols = maxInt + 3; // int + ',' + 2 dec
      const headers = [''];
      const pvMap = ['UM', 'C', 'D', 'U'];
      for (let i = 0; i < maxInt; i++) {
        headers.push(pvMap[4 - maxInt + i] || '');
      }
      headers.push(',', 'd', 'c');

      let html = `<div class="column-grid-wrap"><div class="column-grid" style="grid-template-columns: repeat(${cols + 1}, 56px);">`;
      headers.forEach((h) => {
        const cls = h === 'UM' ? 'pv-um' : h === 'C' ? 'pv-c' : h === 'D' ? 'pv-d' : h === 'U' ? 'pv-u' : (h === 'd' || h === 'c') ? 'pv-dec' : '';
        html += `<div class="col-cell">${h ? `<span class="pv-header ${cls}">${h}</span>` : ''}</div>`;
      });
      // Fila de portar-ne
      html += `<div class="col-cell" title="En porto" style="font-size:0.7rem;color:#8a6110;">↑</div>`;
      for (let i = 0; i < cols; i++) {
        html += `<div class="col-cell col-cell-carry">${i === maxInt ? '' : '<input type="text" inputmode="numeric" maxlength="1" aria-label="En porto" />'}</div>`;
      }
      // Files dels números
      strs.forEach((s, idx) => {
        const [intPart, decPart] = s.split(',');
        const paddedInt = intPart.padStart(maxInt, ' ');
        html += `<div class="col-cell col-cell-op">${idx === strs.length - 1 ? item.op : ''}</div>`;
        for (const ch of paddedInt) {
          html += `<div class="col-cell ${ch.trim() ? 'col-cell-digit' : ''}">${ch}</div>`;
        }
        html += `<div class="col-cell">,</div>`;
        for (const ch of decPart) {
          html += `<div class="col-cell col-cell-digit">${ch}</div>`;
        }
      });
      html += `</div><div class="col-line"></div>`;

      // Fila del resultat DIRECTAMENT A SOTA de la línia!
      if (withInlineAnswer) {
        html += `<div class="column-grid" style="grid-template-columns: repeat(${cols + 1}, 56px);">`;
        html += `<div class="col-cell" style="font-weight:900; color:var(--bg-pine);">=</div>`;
        let slot = 0;
        for (let i = 0; i < maxInt; i++) {
          html += `<div class="col-cell col-cell-ans"><input type="text" class="inline-ans-digit" data-slot="${slot++}" data-part="int" inputmode="numeric" maxlength="1" autocomplete="off" aria-label="Xifra resultat ${i + 1}" /></div>`;
        }
        html += `<div class="col-cell" style="font-weight:900; font-size:1.4rem;">,</div>`;
        for (let i = 0; i < 2; i++) {
          html += `<div class="col-cell col-cell-ans"><input type="text" class="inline-ans-digit" data-slot="${slot++}" data-part="dec" inputmode="numeric" maxlength="1" autocomplete="off" aria-label="Decimal ${i + 1}" /></div>`;
        }
        html += `</div>`;
      }
      html += `</div>`;
      return html;
    }

    const strs = item.nums.map((n) => String(n));
    const maxLen = Math.max(String(item.answer).length, ...strs.map((s) => s.length));
    const pvLabels = ['UM', 'C', 'D', 'U'].slice(4 - maxLen);
    let html = `<div class="column-grid-wrap"><div class="column-grid" style="grid-template-columns: repeat(${maxLen + 1}, 58px);">`;
    html += `<div class="col-cell"></div>`;
    pvLabels.forEach((h) => {
      const cls = h === 'UM' ? 'pv-um' : h === 'C' ? 'pv-c' : h === 'D' ? 'pv-d' : 'pv-u';
      html += `<div class="col-cell"><span class="pv-header ${cls}">${h}</span></div>`;
    });
    // Portar-ne
    html += `<div class="col-cell" title="En porto" style="font-size:0.7rem;color:#8a6110;">↑</div>`;
    for (let i = 0; i < maxLen; i++) {
      html += `<div class="col-cell col-cell-carry"><input type="text" inputmode="numeric" maxlength="1" aria-label="En porto" /></div>`;
    }
    strs.forEach((s, idx) => {
      const padded = s.padStart(maxLen, ' ');
      html += `<div class="col-cell col-cell-op">${idx === strs.length - 1 ? item.op : ''}</div>`;
      for (const ch of padded) {
        html += `<div class="col-cell ${ch.trim() ? 'col-cell-digit' : ''}">${ch}</div>`;
      }
    });
    html += `</div><div class="col-line"></div>`;

    // Fila del resultat DIRECTAMENT A SOTA de la línia!
    if (withInlineAnswer) {
      html += `<div class="column-grid" style="grid-template-columns: repeat(${maxLen + 1}, 58px);">`;
      html += `<div class="col-cell" style="font-weight:900; color:var(--bg-pine);">=</div>`;
      for (let i = 0; i < maxLen; i++) {
        html += `<div class="col-cell col-cell-ans"><input type="text" class="inline-ans-digit" data-slot="${i}" data-part="int" inputmode="numeric" maxlength="1" autocomplete="off" aria-label="Xifra ${pvLabels[i] || i + 1}" /></div>`;
      }
      html += `</div>`;
    }
    html += `</div>`;
    return html;
  }

  /* ============================================================
     1. TALLER DELS RELLOTGERS — SUMES I RESTES
     ============================================================ */
  function openSumesRestes() {
    const State = window.JocNadal.State;
    const Data = window.JocNadal.Data;
    const UI = window.JocNadal.UI;
    const Audio = window.JocNadal.Audio;

    const level = State.get().level;
    const pool = Data.MATH_ADD_SUB[level];
    const targetToWin = level === 1 ? 4 : 5;
    // El progrés es guarda: si es tanca el repte, en tornar-hi continua on era
    const saved = State.getProgress('sumes_restes');
    let index = Math.min(saved.index, pool.length - 1);
    let solvedSet = new Set(saved.solved.filter((i) => i < pool.length));
    const choiceCache = {};
    const persist = () => State.setProgress('sumes_restes', index, solvedSet);
    let showChoices = false; // Per defecte es posa el resultat directament a sota de l'operació!
    let showHint = false;
    let feedback = '';
    let feedbackKind = '';

    function render() {
      const item = pool[index];
      const dots = pool.map((_, i) => {
        const cls = solvedSet.has(i) ? 'done' : i === index ? 'current' : '';
        return `<button type="button" class="progress-dot ${cls}" data-jump="${i}" title="Operació ${i + 1}">${solvedSet.has(i) ? '✓' : i + 1}</button>`;
      }).join('');

      persist();
      // Les 4 opcions no canvien en tornar a dibuixar (si canviessin, es podria endevinar la bona)
      const choices = choiceCache[index] || (choiceCache[index] = makeChoices(item.answer, !!item.decimals));

      const html = `
        <div class="challenge-bar">
          <div>
            <strong>Nivell ${level}</strong> · Encerta'n <strong>${targetToWin}</strong> per guanyar l'Estrella (${solvedSet.size}/${pool.length} resoltes)
          </div>
          <div class="progress-dots">${dots}</div>
        </div>

        <div class="math-stage">
          <div class="math-problem-card">
            <div style="font-size:0.86rem; color:var(--ink-soft); font-weight:700;">Operació ${index + 1} de ${pool.length}</div>
            <div class="math-expr">${item.expr} = ?</div>
            ${buildColumnGridHTML(item, !showChoices)}

            ${showChoices ? `
              <div class="choice-grid">
                ${choices.map((c) => `
                  <button type="button" class="choice-btn" data-choice="${c}">${formatNum(c, !!item.decimals)}</button>
                `).join('')}
              </div>
            ` : `
              <div class="answer-row">
                <button type="button" class="btn btn-primary" id="btn-math-check">✓ Comprova el resultat</button>
                <button type="button" class="btn btn-outline btn-sm" id="btn-math-clear">Esborra</button>
              </div>
              <div style="font-size:0.78rem; color:var(--ink-soft); margin-top:6px;">
                Escriu el resultat directament a les caselles de sota (comença per la dreta, com al paper!).
              </div>
            `}

            <div style="margin-top:12px; display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" id="btn-toggle-choices">
                ${showChoices ? '✏️ Escriu a sota de l\'operació' : '🎯 Mostra 4 opcions d\'ajuda'}
              </button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-math-hint">💡 Pista pas a pas</button>
            </div>

            ${feedback ? `<div class="feedback-box ${feedbackKind}">${feedback}</div>` : ''}
          </div>

          <div class="math-helper-panel">
            <h4>🛠️ Guia del taller</h4>
            <p style="font-size:0.88rem; margin:0 0 8px;">
              Pots fer servir les caselles petites de dalt (<strong>↑</strong>) per apuntar les que en portes, igual que al quadern!
            </p>
            <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px; font-size:0.78rem;">
              <span class="pv-header pv-um">UM = Unitats de miler</span>
              <span class="pv-header pv-c">C = Centenes</span>
              <span class="pv-header pv-d">D = Desenes</span>
              <span class="pv-header pv-u">U = Unitats</span>
              ${item.decimals ? '<span class="pv-header pv-dec">d = dècimes, c = centèsimes</span>' : ''}
            </div>
            ${showHint ? `<div class="feedback-box feedback-hint">💡 ${item.hint}</div>` : '<p style="font-size:0.84rem; color:var(--ink-soft);">Si no saps com continuar, prem «Pista pas a pas» o activa les 4 opcions.</p>'}
            <div style="margin-top:14px; display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" id="btn-math-prev" ${index === 0 ? 'disabled' : ''}>◀ Anterior</button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-math-next" ${index === pool.length - 1 ? 'disabled' : ''}>Següent ▶</button>
            </div>
          </div>
        </div>
      `;

      UI.openModal({
        icon: '⚙️',
        title: 'Taller dels Rellotgers · Sumes i Restes',
        subtitle: level === 1 ? 'Nivell 1 (Adaptat) · Col·loca i resol' : 'Nivell 2 (Complet) · 4 xifres i decimals',
        html,
        ttsText: `Taller dels Rellotgers. Resol l'operació: ${item.expr.replace(/-/g, ' menys ').replace(/\+/g, ' més ')}.`
      });

      const content = document.getElementById('modal-content');
      const checkVal = (val) => {
        if (Number.isNaN(val)) {
          feedback = 'Escriu un nombre per comprovar el resultat.';
          feedbackKind = 'feedback-hint';
          render();
          return;
        }
        const ok = Math.abs(val - item.answer) < 0.005;
        if (ok) {
          Audio.SFX.correct();
          const firstTime = !solvedSet.has(index);
          solvedSet.add(index);
          persist();
          if (firstTime) window.JocNadal.Main.addGalets(4);
          feedback = `Molt bé! ${item.expr} = ${formatNum(item.answer, !!item.decimals)}.${firstTime ? ' +4 galets!' : ''}`;
          feedbackKind = 'feedback-ok';
          showHint = false;

          if (solvedSet.size >= targetToWin && !State.get().stars.sumes_restes) {
            window.JocNadal.Main.earnStar('sumes_restes', 'Estrella de l\'Enginy');
            setTimeout(() => window.JocNadal.Main.openMissionComplete('sumes_restes'), 650);
            return;
          }
          // Passa automàticament a la següent operació no resolta
          const nextUnsolved = pool.findIndex((_, idx) => !solvedSet.has(idx));
          if (nextUnsolved !== -1) index = nextUnsolved;
          render();
        } else {
          Audio.SFX.wrong();
          showHint = true;
          feedback = `Gairebé! Torna-ho a provar amb calma. Mira la pista a la dreta.`;
          feedbackKind = 'feedback-err';
          render();
        }
      };

      // Lectura de les caselles del resultat situades directament sota l'operació
      const digitInputs = Array.from(content.querySelectorAll('.inline-ans-digit'));
      const readInlineValue = () => {
        if (!digitInputs.length) return NaN;
        if (item.decimals) {
          const intStr = digitInputs.filter((el) => el.dataset.part === 'int').map((el) => el.value.trim()).join('');
          const decStr = digitInputs.filter((el) => el.dataset.part === 'dec').map((el) => el.value.trim() || '0').join('');
          if (!intStr) return NaN;
          return parseFloat(`${intStr}.${decStr}`);
        }
        const full = digitInputs.map((el) => el.value.trim()).join('');
        return full ? parseInt(full, 10) : NaN;
      };

      if (digitInputs.length) {
        // Comença per la casella de més a la dreta (Unitats / Centèsimes) com al quadern!
        digitInputs[digitInputs.length - 1].focus();

        digitInputs.forEach((el, pos) => {
          el.addEventListener('input', () => {
            const clean = el.value.replace(/[^0-9]/g, '').slice(-1);
            el.value = clean;
            // En escriure una xifra, salta automàticament una columna a l'esquerra
            if (clean && pos > 0) {
              digitInputs[pos - 1].focus();
              digitInputs[pos - 1].select();
            }
          });
          el.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              checkVal(readInlineValue());
            } else if (e.key === 'Backspace' && !el.value && pos < digitInputs.length - 1) {
              digitInputs[pos + 1].focus();
            } else if (e.key === 'ArrowLeft' && pos > 0) {
              e.preventDefault();
              digitInputs[pos - 1].focus();
            } else if (e.key === 'ArrowRight' && pos < digitInputs.length - 1) {
              e.preventDefault();
              digitInputs[pos + 1].focus();
            }
          });
        });
      }

      const btnCheck = content.querySelector('#btn-math-check');
      if (btnCheck) btnCheck.addEventListener('click', () => checkVal(readInlineValue()));

      const btnClear = content.querySelector('#btn-math-clear');
      if (btnClear) {
        btnClear.addEventListener('click', () => {
          digitInputs.forEach((el) => { el.value = ''; });
          if (digitInputs.length) digitInputs[digitInputs.length - 1].focus();
        });
      }

      content.querySelectorAll('[data-choice]').forEach((btn) => {
        btn.addEventListener('click', () => checkVal(parseFloat(btn.getAttribute('data-choice'))));
      });

      content.querySelectorAll('[data-jump]').forEach((btn) => {
        btn.addEventListener('click', () => {
          index = Number(btn.getAttribute('data-jump'));
          feedback = ''; showHint = false;
          render();
        });
      });

      const btnToggle = content.querySelector('#btn-toggle-choices');
      if (btnToggle) btnToggle.addEventListener('click', () => { showChoices = !showChoices; render(); });
      const btnHint = content.querySelector('#btn-math-hint');
      if (btnHint) btnHint.addEventListener('click', () => { showHint = true; render(); });
      const btnPrev = content.querySelector('#btn-math-prev');
      if (btnPrev) btnPrev.addEventListener('click', () => { if (index > 0) { index--; feedback = ''; showHint = false; render(); } });
      const btnNext = content.querySelector('#btn-math-next');
      if (btnNext) btnNext.addEventListener('click', () => { if (index < pool.length - 1) { index++; feedback = ''; showHint = false; render(); } });
    }

    render();
  }

  /* ============================================================
     2. COVA DE GEL — MULTIPLICACIONS
     ============================================================ */
  function openMultiplicacions() {
    const State = window.JocNadal.State;
    const Data = window.JocNadal.Data;
    const UI = window.JocNadal.UI;
    const Audio = window.JocNadal.Audio;

    const level = State.get().level;
    const pool = Data.MATH_MULT[level];
    const targetToWin = level === 1 ? 4 : 3;
    const saved = State.getProgress('multiplicacions');
    let index = Math.min(saved.index, pool.length - 1);
    let solvedSet = new Set(saved.solved.filter((i) => i < pool.length));
    const choiceCache = {};
    const persist = () => State.setProgress('multiplicacions', index, solvedSet);
    let showChoices = level === 1;
    let showTable = false;
    let showHint = false;
    let feedback = '';
    let feedbackKind = '';

    function buildVisualGroups(a, b) {
      if (a > 12 || b > 10) {
        return `<p style="font-size:0.86rem; margin:0;">Truc: descompon el nombre! <strong>${a} × ${b}</strong> = (${Math.floor(a / 10) * 10} × ${b}) + (${a % 10} × ${b}).</p>`;
      }
      let out = '<div class="visual-groups">';
      for (let g = 0; g < a; g++) {
        out += `<div class="visual-group-box">${'❄️'.repeat(b)}</div>`;
      }
      out += '</div>';
      return out;
    }

    function buildPythagoreanTable(ha, hb) {
      let t = '<table class="mult-table"><thead><tr><th>×</th>';
      for (let j = 1; j <= 10; j++) t += `<th>${j}</th>`;
      t += '</tr></thead><tbody>';
      for (let i = 1; i <= 10; i++) {
        t += `<tr><th>${i}</th>`;
        for (let j = 1; j <= 10; j++) {
          const hl = (i === ha && j === hb) || (i === hb && j === ha);
          t += `<td class="${hl ? 'hl-cell' : ''}">${i * j}</td>`;
        }
        t += '</tr>';
      }
      t += '</tbody></table>';
      return t;
    }

    function render() {
      const item = pool[index];
      const dots = pool.map((_, i) => {
        const cls = solvedSet.has(i) ? 'done' : i === index ? 'current' : '';
        return `<button type="button" class="progress-dot ${cls}" data-jump="${i}">${solvedSet.has(i) ? '✓' : i + 1}</button>`;
      }).join('');

      persist();
      const choices = choiceCache[index] || (choiceCache[index] = makeChoices(item.answer, false));
      const unitsDigit = item.b % 10;
      const tensVal = Math.floor(item.b / 10) * 10;

      const html = `
        <div class="challenge-bar">
          <div>
            <strong>Nivell ${level}</strong> · Encerta'n <strong>${targetToWin}</strong> per encendre els cristalls (${solvedSet.size}/${pool.length})
          </div>
          <div class="progress-dots">${dots}</div>
        </div>

        <div class="math-stage">
          <div class="math-problem-card">
            <div style="font-size:0.86rem; color:var(--ink-soft); font-weight:700;">Cristall ${index + 1} de ${pool.length}</div>
            <div class="math-expr">${item.a} × ${item.b} = ?</div>

            ${level === 2 ? `
              <div class="step-box">
                <div class="step-row">
                  <span>Pas 1 (opcional): ${item.a} × ${unitsDigit} =</span>
                  <input type="text" id="mult-p1" inputmode="numeric" placeholder="Producte 1" />
                </div>
                <div class="step-row">
                  <span>Pas 2 (opcional): ${item.a} × ${tensVal} =</span>
                  <input type="text" id="mult-p2" inputmode="numeric" placeholder="Producte 2" />
                </div>
              </div>
            ` : ''}

            ${showChoices ? `
              <div class="choice-grid">
                ${choices.map((c) => `<button type="button" class="choice-btn" data-choice="${c}">${c}</button>`).join('')}
              </div>
            ` : `
              <div class="answer-row">
                <input type="text" class="answer-input" id="mult-ans-input" inputmode="numeric" placeholder="Resultat final..." autocomplete="off" />
                <button type="button" class="btn btn-primary" id="btn-mult-check">Comprova</button>
              </div>
            `}

            <div style="margin-top:12px; display:flex; justify-content:center; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" id="btn-mult-choices">
                ${showChoices ? '⌨️ Escriu el nombre' : '🎯 Mostra 4 opcions d\'ajuda'}
              </button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-mult-table">
                ${showTable ? 'Amaga la taula' : '📊 Taula de multiplicar'}
              </button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-mult-hint">💡 Pista</button>
            </div>

            ${feedback ? `<div class="feedback-box ${feedbackKind}">${feedback}</div>` : ''}
          </div>

          <div class="math-helper-panel">
            <h4>❄️ Suport visual de multiplicació</h4>
            ${level === 1 ? buildVisualGroups(item.a, item.b) : '<p style="font-size:0.86rem; margin:0 0 8px;">Multiplica primer per les unitats, després per les desenes (sense oblidar el zero al final!) i suma els dos resultats.</p>'}
            ${showTable ? buildPythagoreanTable(item.a, item.b) : ''}
            ${showHint ? `<div class="feedback-box feedback-hint">💡 ${item.hint}</div>` : ''}
            <div style="margin-top:14px; display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" id="btn-mult-prev" ${index === 0 ? 'disabled' : ''}>◀ Anterior</button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-mult-next" ${index === pool.length - 1 ? 'disabled' : ''}>Següent ▶</button>
            </div>
          </div>
        </div>
      `;

      UI.openModal({
        icon: '❄️',
        title: 'Cova de Gel · Multiplicacions',
        subtitle: level === 1 ? 'Nivell 1 (Adaptat) · Taules i grups visuals' : 'Nivell 2 (Complet) · Multiplicacions per 2 xifres',
        html,
        ttsText: `Cova de Gel. Quant fa ${item.a} per ${item.b}?`
      });

      const content = document.getElementById('modal-content');
      const checkVal = (val) => {
        if (Number.isNaN(val)) {
          feedback = 'Escriu un nombre per comprovar-ho.';
          feedbackKind = 'feedback-hint';
          render();
          return;
        }
        if (val === item.answer) {
          Audio.SFX.correct();
          const firstTime = !solvedSet.has(index);
          solvedSet.add(index);
          persist();
          if (firstTime) window.JocNadal.Main.addGalets(5);
          feedback = `Fantàstic! ${item.a} × ${item.b} = ${item.answer}.${firstTime ? ' +5 galets!' : ''}`;
          feedbackKind = 'feedback-ok';
          showHint = false;
          if (solvedSet.size >= targetToWin && !State.get().stars.multiplicacions) {
            window.JocNadal.Main.earnStar('multiplicacions', 'Estrella de la Força');
            setTimeout(() => window.JocNadal.Main.openMissionComplete('multiplicacions'), 650);
            return;
          }
          const nextUnsolved = pool.findIndex((_, idx) => !solvedSet.has(idx));
          if (nextUnsolved !== -1) index = nextUnsolved;
          render();
        } else {
          Audio.SFX.wrong();
          showHint = true;
          feedback = 'Encara no! Revisa el càlcul amb la pista o la taula de multiplicar.';
          feedbackKind = 'feedback-err';
          render();
        }
      };

      const inp = content.querySelector('#mult-ans-input');
      if (inp) {
        inp.focus();
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') checkVal(normalizeNum(inp.value));
        });
      }
      const btnCheck = content.querySelector('#btn-mult-check');
      if (btnCheck) btnCheck.addEventListener('click', () => checkVal(normalizeNum(inp.value)));

      // Comprovació ràpida dels productes parcials en Nivell 2
      const p1El = content.querySelector('#mult-p1');
      const p2El = content.querySelector('#mult-p2');
      if (p1El) {
        p1El.addEventListener('input', () => {
          p1El.style.borderColor = normalizeNum(p1El.value) === item.p1 ? '#23865f' : '#9ea8a3';
        });
      }
      if (p2El) {
        p2El.addEventListener('input', () => {
          p2El.style.borderColor = normalizeNum(p2El.value) === item.p2 ? '#23865f' : '#9ea8a3';
        });
      }

      content.querySelectorAll('[data-choice]').forEach((b) => {
        b.addEventListener('click', () => checkVal(Number(b.getAttribute('data-choice'))));
      });
      content.querySelectorAll('[data-jump]').forEach((b) => {
        b.addEventListener('click', () => { index = Number(b.getAttribute('data-jump')); feedback = ''; showHint = false; render(); });
      });

      const bt = content.querySelector('#btn-mult-table');
      if (bt) bt.addEventListener('click', () => { showTable = !showTable; render(); });
      const bc = content.querySelector('#btn-mult-choices');
      if (bc) bc.addEventListener('click', () => { showChoices = !showChoices; render(); });
      const bh = content.querySelector('#btn-mult-hint');
      if (bh) bh.addEventListener('click', () => { showHint = true; render(); });
      const bp = content.querySelector('#btn-mult-prev');
      if (bp) bp.addEventListener('click', () => { if (index > 0) { index--; feedback = ''; showHint = false; render(); } });
      const bn = content.querySelector('#btn-mult-next');
      if (bn) bn.addEventListener('click', () => { if (index < pool.length - 1) { index++; feedback = ''; showHint = false; render(); } });
    }

    render();
  }

  /* ============================================================
     3. MULTICINES VILA-NEU — ANEM AL CINEMA!
     ============================================================ */
  function openCinema() {
    const State = window.JocNadal.State;
    const Data = window.JocNadal.Data;
    const UI = window.JocNadal.UI;
    const Audio = window.JocNadal.Audio;

    const level = State.get().level;
    const qs = Data.CINEMA_DATA.questions;
    const saved = State.getProgress('cinema');
    let index = Math.min(saved.index, qs.length - 1);
    let solved = new Set(saved.solved.filter((i) => i < qs.length));
    const persist = () => State.setProgress('cinema', index, solved);
    let showHint = false;
    let forceChoices = level === 1;
    let feedback = '';
    let feedbackKind = '';

    const posterHTML = `
      <div class="cinema-poster" aria-label="Cartell del Multicines Girona">
        <div class="poster-top">
          <div class="poster-banner">
            <span style="font-size:1.7rem;">🍿🎬</span>
            <strong>ANEM AL CINEMA</strong>
          </div>
          <div class="poster-ticket">
            <div class="poster-ticket-head">ENTRADA · MULTICINES GIRONA</div>
            <div class="poster-movie">REYES CONTRA SANTA</div>
            <div class="poster-meta">
              <div><strong>Sala</strong><br/>01</div>
              <div><strong>Sessió</strong><br/>17:30</div>
              <div><strong>Data</strong><br/>4-01-2023</div>
            </div>
            <div class="poster-price">Preu: 5,50 euros</div>
          </div>
        </div>
        <div class="poster-snacks">
          <div class="snack-col">
            <div class="snack-col-title">🍿 CRISPETES</div>
            <div class="snack-items">
              <div class="snack-chip">Petites<strong>2 €</strong></div>
              <div class="snack-chip">Mitjanes<strong>2,50 €</strong></div>
              <div class="snack-chip">Grans<strong>3 €</strong></div>
            </div>
          </div>
          <div class="snack-col">
            <div class="snack-col-title">🥤 AIGUA I REFRESCS</div>
            <div class="snack-items">
              <div class="snack-chip">Petit<strong>1,50 €</strong></div>
              <div class="snack-chip">Mitjà<strong>2 €</strong></div>
              <div class="snack-chip">Gran<strong>2,50 €</strong></div>
              <div class="snack-chip">Aigua<strong>1 €</strong></div>
            </div>
          </div>
        </div>
      </div>
    `;

    function render() {
      persist();
      const q = qs[index];
      const dots = qs.map((_, i) => {
        const cls = solved.has(i) ? 'done' : i === index ? 'current' : '';
        return `<button type="button" class="progress-dot ${cls}" data-jump="${i}">${solved.has(i) ? '✓' : i + 1}</button>`;
      }).join('');

      let inputArea = '';
      if (q.type === 'choice') {
        inputArea = `
          <div class="choice-grid">
            ${q.options.map((opt, idx) => `<button type="button" class="choice-btn" data-opt="${idx}">${opt}</button>`).join('')}
          </div>
        `;
      } else {
        inputArea = `
          ${level === 1 && q.coins ? `<div class="coins-helper">${q.coins.map((c) => `<span class="coin-pill">${c}</span>`).join('')}</div>` : ''}
          ${forceChoices ? `
            <div class="choice-grid">
              ${q.choices.map((ch) => `<button type="button" class="choice-btn" data-price="${ch}">${ch}</button>`).join('')}
            </div>
          ` : `
            <div class="answer-row">
              <input type="text" class="answer-input" id="cinema-num" inputmode="decimal" placeholder="Ex.: 4,50" />
              <button type="button" class="btn btn-primary" id="btn-cinema-check">Comprova (€)</button>
            </div>
          `}
        `;
      }

      const html = `
        <div class="challenge-bar">
          <div><strong>Aniversari d'en Lluc</strong> · Pregunta ${index + 1} de ${qs.length} (${solved.size}/${qs.length} encertades)</div>
          <div class="progress-dots">${dots}</div>
        </div>

        <div class="cinema-layout">
          <div>
            ${posterHTML}
            <p style="font-size:0.84rem; color:var(--ink-soft); margin:10px 0 0;">
              En Lluc ha convidat 3 amics al cinema: en Joan, en Jordi i l'Anna (4 persones en total).
            </p>
          </div>

          <div class="math-problem-card" style="text-align:left;">
            <h3 style="margin:0 0 10px; color:var(--bg-pine); font-size:1.05rem;">${q.prompt}</h3>
            ${inputArea}

            <div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap;">
              ${q.type === 'price' ? `<button type="button" class="btn btn-outline btn-sm" id="btn-cinema-mode">${forceChoices ? '⌨️ Escriu el preu' : '🎯 Mostra 4 opcions'}</button>` : ''}
              <button type="button" class="btn btn-outline btn-sm" id="btn-cinema-hint">💡 Pista</button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-cinema-next" ${index === qs.length - 1 ? 'disabled' : ''}>Següent ▶</button>
            </div>

            ${showHint ? `<div class="feedback-box feedback-hint">💡 ${q.hint}</div>` : ''}
            ${feedback ? `<div class="feedback-box ${feedbackKind}">${feedback}</div>` : ''}
          </div>
        </div>
      `;

      UI.openModal({
        icon: '🎬',
        title: 'Multicines Vila-neu · Anem al cinema!',
        subtitle: 'Lectura de cartell i càlcul amb euros',
        html,
        ttsText: q.prompt
      });

      const content = document.getElementById('modal-content');
      const onCorrect = () => {
        Audio.SFX.correct();
        const firstTime = !solved.has(index);
        solved.add(index);
        persist();
        if (firstTime) window.JocNadal.Main.addGalets(4);
        feedback = `Excel·lent! Has calculat i observat el cartell molt bé.${firstTime ? ' +4 galets!' : ''}`;
        feedbackKind = 'feedback-ok';
        showHint = false;

        if (solved.size >= qs.length && !State.get().stars.cinema) {
          window.JocNadal.Main.earnStar('cinema', 'Estrella del Cinema');
          setTimeout(() => window.JocNadal.Main.openMissionComplete('cinema'), 650);
          return;
        } else if (index < qs.length - 1) {
          index++;
        }
        render();
      };

      const onWrong = () => {
        Audio.SFX.wrong();
        showHint = true;
        feedback = 'Torna a mirar el cartell amb atenció. Tens una pista a sota!';
        feedbackKind = 'feedback-err';
        render();
      };

      content.querySelectorAll('[data-opt]').forEach((b) => {
        b.addEventListener('click', () => {
          if (Number(b.getAttribute('data-opt')) === q.correctIndex) onCorrect();
          else onWrong();
        });
      });

      content.querySelectorAll('[data-price]').forEach((b) => {
        b.addEventListener('click', () => {
          const val = normalizeNum(b.getAttribute('data-price'));
          if (Math.abs(val - q.answer) < 0.01) onCorrect();
          else onWrong();
        });
      });

      const inp = content.querySelector('#cinema-num');
      if (inp) {
        inp.focus();
        inp.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            if (Math.abs(normalizeNum(inp.value) - q.answer) < 0.01) onCorrect();
            else onWrong();
          }
        });
      }
      const btnCheck = content.querySelector('#btn-cinema-check');
      if (btnCheck && inp) {
        btnCheck.addEventListener('click', () => {
          if (Math.abs(normalizeNum(inp.value) - q.answer) < 0.01) onCorrect();
          else onWrong();
        });
      }

      content.querySelectorAll('[data-jump]').forEach((b) => {
        b.addEventListener('click', () => { index = Number(b.getAttribute('data-jump')); feedback = ''; showHint = false; render(); });
      });

      const bm = content.querySelector('#btn-cinema-mode');
      if (bm) bm.addEventListener('click', () => { forceChoices = !forceChoices; render(); });
      const bh = content.querySelector('#btn-cinema-hint');
      if (bh) bh.addEventListener('click', () => { showHint = true; render(); });
      const bn = content.querySelector('#btn-cinema-next');
      if (bn) bn.addEventListener('click', () => { if (index < qs.length - 1) { index++; feedback = ''; showHint = false; render(); } });
    }

    render();
  }

  /* ============================================================
     4. BOSC DE LES PARAULES — SOPA DE LLETRES
     ============================================================ */
  function openSopaLletres() {
    const State = window.JocNadal.State;
    const Data = window.JocNadal.Data;
    const UI = window.JocNadal.UI;
    const Audio = window.JocNadal.Audio;

    const level = State.get().level;
    const grid = Data.SOPA_GRID;
    const words = Data.SOPA_WORDS;
    const targetToWin = level === 1 ? 4 : 8;

    const st = State.get();
    const foundWords = new Set(st.sopaFound || []);
    let firstClick = null;
    let pendingWord = null;
    let hintCell = null;
    let feedback = 'Clica la primera lletra i després l\'última lletra d\'una paraula (en horitzontal o vertical).';
    let feedbackKind = 'feedback-hint';

    function wordCells(w) {
      const cells = [];
      const dr = Math.sign(w.end[0] - w.start[0]);
      const dc = Math.sign(w.end[1] - w.start[1]);
      let r = w.start[0], c = w.start[1];
      while (true) {
        cells.push(`${r},${c}`);
        if (r === w.end[0] && c === w.end[1]) break;
        r += dr; c += dc;
      }
      return cells;
    }

    function cellClass(r, c) {
      const key = `${r},${c}`;
      for (const w of words) {
        if (foundWords.has(w.word) && wordCells(w).includes(key)) {
          return 'found-' + w.type;
        }
      }
      if (firstClick && firstClick[0] === r && firstClick[1] === c) return 'selecting';
      if (hintCell && hintCell[0] === r && hintCell[1] === c) return 'hint-pulse';
      return '';
    }

    function render() {
      let gridHTML = '<div class="sopa-grid" role="grid" aria-label="Sopa de lletres de 12 per 12">';
      for (let r = 0; r < 12; r++) {
        for (let c = 0; c < 12; c++) {
          const cls = cellClass(r, c);
          gridHTML += `<button type="button" class="sopa-cell ${cls}" data-r="${r}" data-c="${c}">${grid[r][c]}</button>`;
        }
      }
      gridHTML += '</div>';

      const agudesCount = words.filter((w) => w.type === 'aguda' && foundWords.has(w.word)).length;
      const planesCount = words.filter((w) => w.type === 'plana' && foundWords.has(w.word)).length;
      const esdrCount = words.filter((w) => w.type === 'esdruixola' && foundWords.has(w.word)).length;

      const html = `
        <div class="challenge-bar">
          <div>
            <strong>Troba'n ${targetToWin} per a l'Estrella</strong> (Total trobades: <strong>${foundWords.size}/12</strong>)
          </div>
          <div class="accent-legend" style="margin:0;">
            <span class="legend-chip chip-aguda">Agudes: ${agudesCount}/4</span>
            <span class="legend-chip chip-plana">Planes: ${planesCount}/4</span>
            <span class="legend-chip chip-esdruixola">Esdrúixoles: ${esdrCount}/4</span>
          </div>
        </div>

        <div class="sopa-layout">
          ${gridHTML}

          <div>
            <div class="math-helper-panel">
              <h4>🔤 Com funcionen les paraules?</h4>
              <p style="font-size:0.86rem; margin:0 0 6px;">
                <strong style="background:#ffe066;padding:1px 5px;border-radius:4px;">Agudes</strong>: síl·laba forta a l'<strong>última</strong> (ex.: pa-<strong>PER</strong>).<br/>
                <strong style="background:#ff9aa2;padding:1px 5px;border-radius:4px;">Planes</strong>: síl·laba forta a la <strong>penúltima</strong> (ex.: ca-<strong>MI</strong>-sa).<br/>
                <strong style="background:#8fd3ff;padding:1px 5px;border-radius:4px;">Esdrúixoles</strong>: síl·laba forta a l'<strong>antepenúltima</strong> (ex.: <strong>MÚ</strong>-si-ca). Sempre porten accent!
              </p>

              ${pendingWord ? `
                <div class="classify-banner">
                  <strong>Has trobat «${pendingWord.word}» (${pendingWord.syll})!</strong><br/>
                  De quin color l'hem de pintar?
                  <div style="display:flex; gap:8px; flex-wrap:wrap; margin-top:8px;">
                    <button type="button" class="btn btn-sm chip-aguda" data-classify="aguda">Groc · Aguda</button>
                    <button type="button" class="btn btn-sm chip-plana" data-classify="plana">Vermell · Plana</button>
                    <button type="button" class="btn btn-sm chip-esdruixola" data-classify="esdruixola">Blau · Esdrúixola</button>
                  </div>
                </div>
              ` : ''}

              <div style="margin-top:10px; display:flex; gap:8px; flex-wrap:wrap;">
                <button type="button" class="btn btn-outline btn-sm" id="btn-sopa-hint">💡 Pista (marca la 1a lletra)</button>
                ${firstClick ? '<button type="button" class="btn btn-outline btn-sm" id="btn-sopa-cancel">Desmarca la selecció</button>' : ''}
              </div>

              ${feedback ? `<div class="feedback-box ${feedbackKind}">${feedback}</div>` : ''}

              <h4 style="margin-top:14px;">${level === 1 ? 'Llista de paraules (Nivell 1)' : 'Paraules descobertes'}</h4>
              <div class="word-pill-list">
                ${words.map((w) => {
                  const isFound = foundWords.has(w.word);
                  if (!isFound && level === 2) {
                    return `<span class="word-pill">??? (${w.word.length} lletres)</span>`;
                  }
                  return `<span class="word-pill ${isFound ? 'solved-' + w.type : ''}">${isFound ? '✓ ' : ''}${w.word}</span>`;
                }).join('')}
              </div>
            </div>
          </div>
        </div>
      `;

      UI.openModal({
        icon: '🔤',
        title: 'Bosc de les Paraules · Sopa de Lletres',
        subtitle: 'Pinta 4 agudes (groc), 4 planes (vermell) i 4 esdrúixoles (blau)',
        html,
        ttsText: 'Sopa de lletres. Clica la primera i l\'última lletra de cada paraula i classifica-la en aguda, plana o esdrúixola.'
      });

      const content = document.getElementById('modal-content');
      content.querySelectorAll('.sopa-cell').forEach((cell) => {
        cell.addEventListener('click', () => {
          if (pendingWord) return;
          const r = Number(cell.getAttribute('data-r'));
          const c = Number(cell.getAttribute('data-c'));
          if (!firstClick) {
            firstClick = [r, c];
            hintCell = null;
            feedback = `Primera lletra triada (${grid[r][c]}). Ara clica l'última lletra de la paraula!`;
            feedbackKind = 'feedback-hint';
            render();
            return;
          }
          const [r1, c1] = firstClick;
          firstClick = null;

          const matched = words.find((w) => {
            if (foundWords.has(w.word)) return false;
            const fwd = w.start[0] === r1 && w.start[1] === c1 && w.end[0] === r && w.end[1] === c;
            const rev = w.end[0] === r1 && w.end[1] === c1 && w.start[0] === r && w.start[1] === c;
            return fwd || rev;
          });

          if (matched) {
            Audio.SFX.blip();
            pendingWord = matched;
            feedback = `Molt bona vista! Ara classifica «${matched.word}» com a aguda, plana o esdrúixola.`;
            feedbackKind = 'feedback-ok';
          } else {
            Audio.SFX.wrong();
            feedback = 'Aquestes dues lletres no formen cap paraula amagada. Prova una altra combinació o prem «Pista»!';
            feedbackKind = 'feedback-err';
          }
          render();
        });
      });

      content.querySelectorAll('[data-classify]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const chosen = btn.getAttribute('data-classify');
          if (!pendingWord) return;
          if (chosen === pendingWord.type) {
            Audio.SFX.correct();
            foundWords.add(pendingWord.word);
            State.saveSopa(Array.from(foundWords));
            window.JocNadal.Main.addGalets(5);
            feedback = `Perfecte! ${pendingWord.word} (${pendingWord.syll}): ${pendingWord.rule}`;
            feedbackKind = 'feedback-ok';
            pendingWord = null;
            if (foundWords.size >= targetToWin && !State.get().stars.sopa_lletres) {
              window.JocNadal.Main.earnStar('sopa_lletres', 'Estrella de la Llengua');
              setTimeout(() => window.JocNadal.Main.openMissionComplete('sopa_lletres'), 650);
              return;
            }
          } else {
            Audio.SFX.wrong();
            feedback = `Fixa't en la síl·laba forta: ${pendingWord.syll}. Torna-ho a provar.`;
            feedbackKind = 'feedback-err';
          }
          render();
        });
      });

      const btnHint = content.querySelector('#btn-sopa-hint');
      if (btnHint) {
        btnHint.addEventListener('click', () => {
          const next = words.find((w) => !foundWords.has(w.word));
          if (next) {
            hintCell = next.start;
            feedback = `Pista: la paraula comença a la casella il·luminada (${grid[next.start[0]][next.start[1]]}) i va en ${next.start[0] === next.end[0] ? 'horitzontal →' : 'vertical ↓'}.`;
            feedbackKind = 'feedback-hint';
            render();
          }
        });
      }

      const btnCancel = content.querySelector('#btn-sopa-cancel');
      if (btnCancel) btnCancel.addEventListener('click', () => { firstClick = null; render(); });
    }

    render();
  }

  /* ============================================================
     5. CABANA DE SANT ESTEVE — «EL DIA QUE VA ARRIBAR EN TIMI»
     ============================================================ */
  function openTimi() {
    const State = window.JocNadal.State;
    const Data = window.JocNadal.Data;
    const UI = window.JocNadal.UI;
    const Audio = window.JocNadal.Audio;

    const level = State.get().level;
    const story = Data.TIMI_STORY;
    const qs = story.questions;
    const saved = State.getProgress('timi');
    let qIndex = Math.min(saved.index, qs.length - 1);
    let solved = new Set(saved.solved.filter((i) => i < qs.length));
    const persist = () => State.setProgress('timi', qIndex, solved);
    let showHint = false;
    let activeGloss = '';
    let feedback = '';
    let feedbackKind = '';

    // Estat del taller del pijama (pregunta 2)
    const pijama = { bg: '', bears: '', gifter: '' };

    function render() {
      persist();
      const q = qs[qIndex];
      const dots = qs.map((_, i) => {
        const cls = solved.has(i) ? 'done' : i === qIndex ? 'current' : '';
        return `<button type="button" class="progress-dot ${cls}" data-jump="${i}">${solved.has(i) ? '✓' : i + 1}</button>`;
      }).join('');

      const storyHTML = `
        <div class="story-paper">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px;">
            <h3 style="margin:0;">📖 ${story.title}</h3>
            <button type="button" class="tts-btn" id="btn-read-story">🔊 Escolta el conte</button>
          </div>
          ${story.paragraphs.map((p, idx) => `
            <p class="story-para ${(showHint || level === 1) && q.paraIndex === idx ? 'highlighted' : ''}">
              <small style="color:var(--ink-soft);font-weight:800;">[${idx + 1}]</small> ${p}
            </p>
          `).join('')}

          <div class="glossary-bar">
            <strong style="font-size:0.82rem; width:100%; color:var(--bg-pine);">🔍 Diccionari visual (clica una paraula):</strong>
            ${story.glossary.map((g, gi) => `<button type="button" class="glossary-chip" data-gloss="${gi}">${g.word}</button>`).join('')}
          </div>
          ${activeGloss ? `<div class="feedback-box feedback-hint" style="margin-top:8px;">${activeGloss}</div>` : ''}
        </div>
      `;

      let questionBody = '';
      if (q.type === 'pijama') {
        questionBody = `
          <div class="pijama-preview" style="background:${pijama.bg || '#ffffff'};">
            <div style="font-size:0.78rem; font-weight:800; color:#4a3520;">Samarreta del pijama</div>
            <div>${pijama.bears === 'marro' ? '🧸🎀 🧸' : pijama.bears === 'blau' ? '🐬 🐬' : pijama.bears === 'estrelles' ? '⭐ ⭐' : '❔'}</div>
          </div>
          <div style="display:flex; flex-direction:column; gap:8px; text-align:left; font-size:0.88rem;">
            <label><strong>Color del fons:</strong>
              <select id="pij-bg" style="width:100%;padding:6px;border-radius:8px;border:2px solid var(--border-warm);">
                <option value="" ${pijama.bg === '' ? 'selected' : ''}>— Tria —</option>
                <option value="#f6eed9" ${pijama.bg === '#f6eed9' ? 'selected' : ''}>Color cru (crema suau)</option>
                <option value="#c9e4ff" ${pijama.bg === '#c9e4ff' ? 'selected' : ''}>Blau cel</option>
                <option value="#ffd6dc" ${pijama.bg === '#ffd6dc' ? 'selected' : ''}>Rosa fort</option>
              </select>
            </label>
            <label><strong>Estampat del pijama:</strong>
              <select id="pij-bears" style="width:100%;padding:6px;border-radius:8px;border:2px solid var(--border-warm);">
                <option value="" ${pijama.bears === '' ? 'selected' : ''}>— Tria —</option>
                <option value="marro" ${pijama.bears === 'marro' ? 'selected' : ''}>Ossets marrons amb llaços de coloraines</option>
                <option value="blau" ${pijama.bears === 'blau' ? 'selected' : ''}>Dofins blaus</option>
                <option value="estrelles" ${pijama.bears === 'estrelles' ? 'selected' : ''}>Estrelles daurades</option>
              </select>
            </label>
            <label><strong>Qui li va regalar el pijama?</strong>
              <select id="pij-gift" style="width:100%;padding:6px;border-radius:8px;border:2px solid var(--border-warm);">
                <option value="" ${pijama.gifter === '' ? 'selected' : ''}>— Tria —</option>
                <option value="iaia" ${pijama.gifter === 'iaia' ? 'selected' : ''}>La iaia Encarna</option>
                <option value="pare" ${pijama.gifter === 'pare' ? 'selected' : ''}>El pare</option>
                <option value="reis" ${pijama.gifter === 'reis' ? 'selected' : ''}>Els Reis d'Orient</option>
              </select>
            </label>
            <button type="button" class="btn btn-primary" id="btn-pij-check">Comprova el pijama!</button>
            <div style="margin-top:8px; padding-top:8px; border-top:1.5px dashed var(--border-warm);">
              <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                <strong style="font-size:0.84rem;">🎨 Dibuixa el pijama (opcional):</strong>
                <div style="display:flex; gap:4px;">
                  <button type="button" class="btn btn-outline btn-sm" data-pcolor="#7b4a21" style="padding:2px 7px;">🟤</button>
                  <button type="button" class="btn btn-outline btn-sm" data-pcolor="#c9343c" style="padding:2px 7px;">🔴</button>
                  <button type="button" class="btn btn-outline btn-sm" data-pcolor="#23865f" style="padding:2px 7px;">🟢</button>
                  <button type="button" class="btn btn-outline btn-sm" id="btn-pij-clear" style="padding:2px 7px;">Esborra</button>
                </div>
              </div>
              <canvas id="pijama-draw-canvas" width="260" height="120" style="width:100%; background:#f6eed9; border:2px solid var(--border-warm); border-radius:10px; touch-action:none; cursor:crosshair;"></canvas>
            </div>
          </div>
        `;
      } else {
        questionBody = `
          <div class="choice-grid" style="grid-template-columns:1fr;">
            ${q.options.map((opt, idx) => `<button type="button" class="choice-btn" data-topt="${idx}">${opt}</button>`).join('')}
          </div>
        `;
      }

      const html = `
        <div class="challenge-bar">
          <div><strong>Comprensió lectora</strong> · Pregunta ${qIndex + 1} de ${qs.length} (${solved.size}/${qs.length} resoltes)</div>
          <div class="progress-dots">${dots}</div>
        </div>

        <div class="reading-layout">
          ${storyHTML}

          <div class="math-problem-card" style="text-align:left;">
            <h3 style="margin:0 0 10px; color:var(--bg-pine); font-size:1.05rem;">${q.prompt}</h3>
            ${questionBody}
            <div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-outline btn-sm" id="btn-timi-hint">💡 On surt al text?</button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-timi-next" ${qIndex === qs.length - 1 ? 'disabled' : ''}>Següent ▶</button>
            </div>
            ${showHint ? `<div class="feedback-box feedback-hint">💡 ${q.hint} (Mira el paràgraf destacat en groc!)</div>` : ''}
            ${feedback ? `<div class="feedback-box ${feedbackKind}">${feedback}</div>` : ''}
          </div>
        </div>
      `;

      UI.openModal({
        icon: '🐶',
        title: 'Cabana de Sant Esteve · En Timi',
        subtitle: level === 1 ? 'Nivell 1 · Paràgraf clau destacat i diccionari visual' : 'Nivell 2 · Lectura completa i inferències',
        html,
        ttsText: q.prompt
      });

      const content = document.getElementById('modal-content');
      const onCorrect = () => {
        Audio.SFX.correct();
        const firstTime = !solved.has(qIndex);
        solved.add(qIndex);
        persist();
        if (firstTime) window.JocNadal.Main.addGalets(5);
        feedback = `Molt ben llegit! Has entès molt bé la història.${firstTime ? ' +5 galets!' : ''}`;
        feedbackKind = 'feedback-ok';
        showHint = false;

        if (solved.size >= qs.length && !State.get().stars.timi) {
          window.JocNadal.Main.earnStar('timi', 'Estrella de la Lectura');
          setTimeout(() => window.JocNadal.Main.openMissionComplete('timi'), 650);
          return;
        } else if (qIndex < qs.length - 1) {
          qIndex++;
        }
        render();
      };

      const onWrong = () => {
        Audio.SFX.wrong();
        showHint = true;
        feedback = 'Torna a mirar el paràgraf ressaltat en groc! Allà hi ha la resposta.';
        feedbackKind = 'feedback-err';
        render();
      };

      content.querySelectorAll('[data-topt]').forEach((b) => {
        b.addEventListener('click', () => {
          if (Number(b.getAttribute('data-topt')) === q.correctIndex) onCorrect();
          else onWrong();
        });
      });

      const bgSel = content.querySelector('#pij-bg');
      const brSel = content.querySelector('#pij-bears');
      const gfSel = content.querySelector('#pij-gift');
      if (bgSel) bgSel.addEventListener('change', () => { pijama.bg = bgSel.value; render(); });
      if (brSel) brSel.addEventListener('change', () => { pijama.bears = brSel.value; render(); });
      if (gfSel) gfSel.addEventListener('change', () => { pijama.gifter = gfSel.value; render(); });
      const btnPij = content.querySelector('#btn-pij-check');
      if (btnPij) {
        btnPij.addEventListener('click', () => {
          if (pijama.bg === '#f6eed9' && pijama.bears === 'marro' && pijama.gifter === 'iaia') onCorrect();
          else onWrong();
        });
      }

      // Llenç lliure per dibuixar la samarreta del pijama (activitat 3 del PDF)
      const pCanvas = content.querySelector('#pijama-draw-canvas');
      if (pCanvas) {
        const pCtx = pCanvas.getContext('2d');
        let drawing = false;
        let strokeColor = '#7b4a21';
        const getPos = (e) => {
          const r = pCanvas.getBoundingClientRect();
          return {
            x: (e.clientX - r.left) * (pCanvas.width / r.width),
            y: (e.clientY - r.top) * (pCanvas.height / r.height)
          };
        };
        pCanvas.addEventListener('pointerdown', (e) => {
          drawing = true;
          const pt = getPos(e);
          pCtx.beginPath();
          pCtx.moveTo(pt.x, pt.y);
          pCtx.strokeStyle = strokeColor;
          pCtx.lineWidth = 4;
          pCtx.lineCap = 'round';
        });
        pCanvas.addEventListener('pointermove', (e) => {
          if (!drawing) return;
          const pt = getPos(e);
          pCtx.lineTo(pt.x, pt.y);
          pCtx.stroke();
        });
        const endDraw = () => { drawing = false; };
        pCanvas.addEventListener('pointerup', endDraw);
        pCanvas.addEventListener('pointerleave', endDraw);
        content.querySelectorAll('[data-pcolor]').forEach((b) => {
          b.addEventListener('click', () => { strokeColor = b.getAttribute('data-pcolor'); });
        });
        const btnClr = content.querySelector('#btn-pij-clear');
        if (btnClr) btnClr.addEventListener('click', () => pCtx.clearRect(0, 0, pCanvas.width, pCanvas.height));
      }

      content.querySelectorAll('[data-gloss]').forEach((b) => {
        b.addEventListener('click', () => {
          const g = story.glossary[Number(b.getAttribute('data-gloss'))];
          activeGloss = `<strong>${g.word}:</strong> ${g.def}`;
          render();
        });
      });

      const btnRead = content.querySelector('#btn-read-story');
      if (btnRead) {
        btnRead.addEventListener('click', () => {
          Audio.speak(story.title + '. ' + story.paragraphs.join(' '), btnRead);
        });
      }

      content.querySelectorAll('[data-jump]').forEach((b) => {
        b.addEventListener('click', () => { qIndex = Number(b.getAttribute('data-jump')); feedback = ''; showHint = false; render(); });
      });
      const bh = content.querySelector('#btn-timi-hint');
      if (bh) bh.addEventListener('click', () => { showHint = true; render(); });
      const bn = content.querySelector('#btn-timi-next');
      if (bn) bn.addEventListener('click', () => { if (qIndex < qs.length - 1) { qIndex++; feedback = ''; showHint = false; render(); } });
    }

    render();
  }

  /* ============================================================
     6. ESCRIPTORI REIAL — EXPRESSIÓ ESCRITA (POSTAL DE NADAL)
     ============================================================ */
  function openPostal() {
    const State = window.JocNadal.State;
    const Data = window.JocNadal.Data;
    const UI = window.JocNadal.UI;
    const Audio = window.JocNadal.Audio;

    const level = State.get().level;
    const saved = State.get().postal || { draft: {}, finalText: '' };

    function buildAutoText(draft) {
      return Data.WRITING_PROMPTS.map((p) => (draft[p.id] || '').trim()).filter(Boolean).join(' ');
    }

    function render() {
      const html = `
        <p style="margin-top:0;">
          Primer prepara l'<strong>esborrany</strong> completant les 6 idees (pots clicar les frases d'ajuda!) i després crea la teva <strong>Postal del moment preferit del Nadal</strong>.
        </p>

        <div class="writing-grid">
          <div class="no-print">
            <h3 style="margin:0 0 10px; color:var(--bg-pine);">📝 Pas 1 · Esborrany</h3>
            ${Data.WRITING_PROMPTS.map((p) => `
              <div class="writing-field">
                <label for="${p.id}">${p.label}</label>
                <input type="text" id="${p.id}" value="${(saved.draft[p.id] || '').replace(/"/g, '&quot;')}" placeholder="${p.placeholder}" />
                <div class="wordbank-chips">
                  ${p.chips.map((c) => `<button type="button" class="bank-chip" data-target="${p.id}" data-chip="${c.replace(/"/g, '&quot;')}">+ ${c}</button>`).join('')}
                </div>
              </div>
            `).join('')}
            <button type="button" class="btn btn-secondary btn-sm" id="btn-merge-draft">✨ Passa l'esborrany a la postal</button>
          </div>

          <div>
            <h3 style="margin:0 0 10px; color:var(--bg-pine);">✉️ Pas 2 · La meva redacció</h3>
            <div class="writing-field no-print">
              <label for="postal-final">Escriu o millora el text (${level === 2 ? 'recomanat: mínim 7 línies o 45 paraules' : 'al teu ritme, 3 o 4 frases clares'}):</label>
              <textarea id="postal-final" rows="7" placeholder="Aquí apareixerà la teva història de Nadal...">${saved.finalText || ''}</textarea>
              <small id="postal-counter" style="color:var(--ink-soft); font-weight:700;"></small>
            </div>

            <div class="postcard-preview" id="postcard-preview">
              <span class="postcard-stamp">🎄 VILA-NEU · NADAL</span>
              <h4 style="margin:0 0 8px; color:var(--ruby-dark); font-family:var(--font-display);">El meu moment preferit del Nadal</h4>
              <p id="postcard-body" style="white-space:pre-wrap; margin:0; min-height:80px;">${saved.finalText || 'Escriu el teu record per veure la postal aquí!'}</p>
            </div>

            <div class="no-print" style="margin-top:12px; display:flex; flex-wrap:wrap; gap:8px;">
              <button type="button" class="btn btn-primary" id="btn-postal-save">⭐ Entrega la postal al Carter</button>
              <button type="button" class="tts-btn" id="btn-postal-listen">🔊 Escolta la postal</button>
              <button type="button" class="btn btn-outline btn-sm" id="btn-postal-print">🖨️ Imprimeix</button>
            </div>
            <div id="postal-feedback"></div>
          </div>
        </div>
      `;

      UI.openModal({
        icon: '✉️',
        title: 'Escriptori Reial · Expressió Escrita',
        subtitle: 'Esborrany guiat i postal del teu moment preferit del Nadal',
        html,
        ttsText: 'Escriptori Reial. Omple l\'esborrany amb les sis preguntes i escriu la teva postal del moment preferit del Nadal.'
      });

      const content = document.getElementById('modal-content');
      const ta = content.querySelector('#postal-final');
      const bodyPreview = content.querySelector('#postcard-body');
      const counter = content.querySelector('#postal-counter');

      function updatePreview() {
        const text = ta.value;
        saved.finalText = text;
        bodyPreview.textContent = text.trim() || 'Escriu el teu record per veure la postal aquí!';
        const wordsCount = text.trim() ? text.trim().split(/\s+/).length : 0;
        counter.textContent = `Paraules escrites: ${wordsCount}`;
        State.savePostal(saved);
      }

      Data.WRITING_PROMPTS.forEach((p) => {
        const inp = content.querySelector('#' + p.id);
        if (inp) {
          inp.addEventListener('input', () => {
            saved.draft[p.id] = inp.value;
            State.savePostal(saved);
          });
        }
      });

      content.querySelectorAll('[data-chip]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const targetId = btn.getAttribute('data-target');
          const chip = btn.getAttribute('data-chip');
          const inp = content.querySelector('#' + targetId);
          if (inp) {
            inp.value = inp.value ? inp.value.trim() + ' ' + chip : chip;
            saved.draft[targetId] = inp.value;
            State.savePostal(saved);
            Audio.SFX.blip();
          }
        });
      });

      const btnMerge = content.querySelector('#btn-merge-draft');
      if (btnMerge) {
        btnMerge.addEventListener('click', () => {
          const merged = buildAutoText(saved.draft);
          if (merged) {
            ta.value = merged;
            updatePreview();
            Audio.SFX.correct();
          }
        });
      }

      ta.addEventListener('input', updatePreview);
      updatePreview();

      const btnListen = content.querySelector('#btn-postal-listen');
      if (btnListen) {
        btnListen.addEventListener('click', () => {
          Audio.speak(ta.value.trim() || 'Encara no has escrit cap text a la postal.', btnListen);
        });
      }

      const btnPrint = content.querySelector('#btn-postal-print');
      if (btnPrint) btnPrint.addEventListener('click', () => window.print());

      const btnSave = content.querySelector('#btn-postal-save');
      if (btnSave) {
        btnSave.addEventListener('click', () => {
          const text = ta.value.trim();
          const wordsCount = text ? text.split(/\s+/).length : 0;
          const minWords = level === 1 ? 8 : 20;
          const fb = content.querySelector('#postal-feedback');
          if (wordsCount < minWords) {
            Audio.SFX.wrong();
            fb.innerHTML = `<div class="feedback-box feedback-hint">Escriu una mica més (almenys ${minWords} paraules) o prem «Passa l'esborrany a la postal» per omplir-la!</div>`;
            return;
          }
          Audio.SFX.correct();
          window.JocNadal.Main.addGalets(15);
          if (!State.get().stars.postal) {
            window.JocNadal.Main.earnStar('postal', 'Estrella dels Records');
            setTimeout(() => window.JocNadal.Main.openMissionComplete('postal'), 650);
          } else {
            fb.innerHTML = `<div class="feedback-box feedback-ok">Postal desada! Pots imprimir-la o escoltar-la quan vulguis.</div>`;
          }
        });
      }
    }

    render();
  }

  /* ============================================================
     TAULER DE LES 25 COSES A FER AQUEST NADAL (PDF Pàgina 1)
     ============================================================ */
  function open25Reptes() {
    const State = window.JocNadal.State;
    const Data = window.JocNadal.Data;
    const UI = window.JocNadal.UI;
    const Audio = window.JocNadal.Audio;

    function render() {
      const doneMap = State.get().reptes25 || {};
      const count = Object.values(doneMap).filter(Boolean).length;

      const html = `
        <div class="challenge-bar">
          <div>El Nadal és per gaudir-ne! Fes un «tic» a cada repte que vagis completant durant les vacances.</div>
          <strong>${count} / 25 completats</strong>
        </div>
        <div class="checklist-25">
          ${Data.REPTES_25.map((txt, idx) => {
            const checked = !!doneMap[idx];
            return `
              <button type="button" class="repte-item ${checked ? 'checked' : ''}" data-repte="${idx}">
                <span class="repte-box">${checked ? '✓' : ''}</span>
                <span>${txt}</span>
              </button>
            `;
          }).join('')}
        </div>
        <p style="margin:14px 0 0; font-size:0.78rem; color:var(--ink-soft);">
          Proposta adaptada del quadern «25 coses a fer aquest Nadal» (font original: comaprendreaaprendre.blogspot.com.es).
        </p>
      `;

      UI.openModal({
        icon: '🎄',
        title: '25 coses a fer aquest Nadal',
        subtitle: 'Els reptes nadalencs es guarden automàticament',
        html,
        ttsText: `Llista de vint-i-cinc coses a fer aquest Nadal. N'has marcat ${count} de vint-i-cinc.`
      });

      const content = document.getElementById('modal-content');
      content.querySelectorAll('[data-repte]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.getAttribute('data-repte'));
          const nowChecked = State.toggleRepte25(idx);
          if (nowChecked) {
            Audio.SFX.coin();
            if (State.payRepte25(idx)) window.JocNadal.Main.addGalets(2);
          }
          render();
        });
      });
    }

    render();
  }

  /* ============================================================
     DIPLOMA FINAL EN RECUPERAR LES 6 ESTRELLES
     ============================================================ */
  function openFinaleDiploma() {
    const State = window.JocNadal.State;
    const UI = window.JocNadal.UI;
    const Audio = window.JocNadal.Audio;
    const s = State.get();
    const playerName = (s.avatar && s.avatar.name) ? s.avatar.name : 'Nora';
    const reptesCount = Object.values(s.reptes25 || {}).filter(Boolean).length;
    const chestsCount = Object.values(s.chests || {}).filter(Boolean).length;

    Audio.SFX.victory();
    window.JocNadal.World.celebrateBurst();

    const html = `
      <div class="postcard-preview" style="text-align:center; border-color:var(--gold-dark);">
        <div style="font-size:3rem;">🌟🎄🐶🌟</div>
        <h3 style="margin:6px 0; font-family:var(--font-display); font-size:1.65rem; color:var(--bg-pine);">
          Gran Arbre de Vila-neu il·luminat!
        </h3>
        <p style="max-width:560px; margin:8px auto 14px;">
          Enhorabona, <strong>${playerName.replace(/</g, '&lt;')}</strong>! Has recuperat les <strong>6 Estrelles de Nadal</strong>, has ajudat tot el veïnat i en Timi no deixa de moure la cua d'alegria.
        </p>
        <div style="display:flex; justify-content:center; flex-wrap:wrap; gap:10px; margin-bottom:16px;">
          <span class="hud-pill" style="background:var(--bg-pine);">⭐ 6/6 Estrelles</span>
          <span class="hud-pill" style="background:var(--bg-pine);">🪙 ${s.galets} Galets</span>
          <span class="hud-pill" style="background:var(--bg-pine);">🎁 ${chestsCount}/8 Cofres</span>
          <span class="hud-pill" style="background:var(--bg-pine);">🎄 ${reptesCount}/25 Reptes</span>
        </div>
        <p style="font-weight:800; color:var(--ruby-dark); font-size:1.15rem; margin:0 0 14px;">
          Molt bones vacances i bon Nadal!
        </p>
        <div class="no-print" style="display:flex; justify-content:center; flex-wrap:wrap; gap:10px;">
          <button type="button" class="btn btn-primary" id="btn-fin-explore">Continua explorant Vila-neu</button>
          <button type="button" class="btn btn-secondary" id="btn-fin-switch">Prova el Nivell ${s.level === 1 ? '2' : '1'}</button>
          <button type="button" class="btn btn-outline" id="btn-fin-print">🖨️ Imprimeix el diploma</button>
        </div>
      </div>
    `;

    UI.openModal({
      icon: '🏆',
      title: 'Diploma d\'Aventura de Nadal',
      subtitle: 'Totes les missions completades!',
      html,
      ttsText: 'Enhorabona! Has recuperat les sis estrelles de Nadal i has il·luminat el Gran Arbre de Vila-neu. Molt bones vacances!'
    });

    const content = document.getElementById('modal-content');
    const b1 = content.querySelector('#btn-fin-explore');
    if (b1) b1.addEventListener('click', () => UI.closeModal());
    const b2 = content.querySelector('#btn-fin-switch');
    if (b2) b2.addEventListener('click', () => {
      window.JocNadal.Main.setLevel(s.level === 1 ? 2 : 1);
      UI.closeModal();
    });
    const b3 = content.querySelector('#btn-fin-print');
    if (b3) b3.addEventListener('click', () => window.print());
  }

  window.JocNadal.Minigames = {
    sumes_restes: openSumesRestes,
    multiplicacions: openMultiplicacions,
    cinema: openCinema,
    sopa_lletres: openSopaLletres,
    timi: openTimi,
    postal: openPostal,
    open25Reptes,
    openFinaleDiploma
  };
})();
