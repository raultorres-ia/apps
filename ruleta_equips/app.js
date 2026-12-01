/* Ruleta i equips — © 2026 Raül Torres Cobos — Codi AGPL v3 */
'use strict';
(function () {
  const $ = (s) => document.querySelector(s);
  const CLAU = 'ruletaEquips.v1';
  const reduirMoviment = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const COLORS = ['#ff8787', '#ffa94d', '#ffd43b', '#8ce99a', '#63e6be', '#66d9e8',
    '#74c0fc', '#91a7ff', '#b197fc', '#e599f7', '#faa2c1', '#c0eb75'];

  const EQUIPS = [
    ['Els Dracs Verds', '🐉', '#2f9e44'], ['Les Llebres Ràpides', '🐇', '#e8590c'],
    ['Els Pops Savis', '🐙', '#c2255c'], ['Les Abelles Brunzidores', '🐝', '#f08c00'],
    ['Els Coets Galàctics', '🚀', '#3b5bdb'], ['Els Pingüins Valents', '🐧', '#1c7ed6'],
    ['Les Guineus Astutes', '🦊', '#d9480f'], ['Els Unicorns Màgics', '🦄', '#ae3ec9'],
    ['Els Dofins Saltadors', '🐬', '#0c8599'], ['Els Tigres Ratllats', '🐯', '#e67700'],
    ['Les Estrelles Fugaces', '⭐', '#f59f00'], ['Els Volcans Rugents', '🌋', '#c92a2a'],
    ['Els Cargols Supersònics', '🐌', '#5c940d'], ['Els Mussols Nocturns', '🦉', '#5f3dc4'],
    ['Els Cactus Punxeguts', '🌵', '#2b8a3e'], ['Les Balenes Cantaires', '🐳', '#1971c2'],
    ['Els Llamps Elèctrics', '⚡', '#e3a008'], ['Els Robots Ballarins', '🤖', '#495057'],
    ['Les Tortugues Tranquil·les', '🐢', '#099268'], ['Els Pirates del Pati', '🏴‍☠️', '#343a40'],
    ['Els Gegants Amables', '🦕', '#37b24d'], ['Les Meduses Brillants', '🪼', '#d6336c'],
    ['Els Arcs de Sant Martí', '🌈', '#7048e8'], ['Els Pops-corn', '🍿', '#f76707']
  ];

  /* ---------- Utilitats ---------- */
  function aleatori(n) {
    if (n <= 1) return 0;
    if (window.crypto && crypto.getRandomValues) {
      const max = Math.floor(0x100000000 / n) * n;
      const buf = new Uint32Array(1);
      do { crypto.getRandomValues(buf); } while (buf[0] >= max);
      return buf[0] % n;
    }
    return Math.floor(Math.random() * n);
  }
  function barreja(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = aleatori(i + 1);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function hexAClar(hex, alfa) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alfa})`;
  }
  let temporitzadorAvis = null;
  function avisa(text) {
    const el = $('#avis');
    el.textContent = text;
    el.classList.add('visible');
    clearTimeout(temporitzadorAvis);
    temporitzadorAvis = setTimeout(() => el.classList.remove('visible'), 2600);
  }

  /* ---------- So (WebAudio, sense fitxers) ---------- */
  let ctxAudio = null;
  let soActiu = true;
  function audio() {
    if (!soActiu) return null;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!ctxAudio) ctxAudio = new AC();
    if (ctxAudio.state === 'suspended') ctxAudio.resume();
    return ctxAudio;
  }
  function nota(freq, inici, durada, tipus, volum) {
    const ac = audio();
    if (!ac) return;
    const t = ac.currentTime + inici;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = tipus || 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volum || 0.2, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + durada);
    osc.connect(g).connect(ac.destination);
    osc.start(t);
    osc.stop(t + durada + 0.02);
  }
  const soToc = () => nota(1150, 0, 0.045, 'square', 0.05);
  function soFanfara() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => nota(f, i * 0.11, 0.35, 'triangle', 0.22));
    nota(1318.5, 0.48, 0.7, 'triangle', 0.18);
  }
  function soBarreja() {
    for (let i = 0; i < 6; i++) nota(400 + i * 90, i * 0.05, 0.08, 'sine', 0.12);
  }

  /* ---------- Llista de participants ---------- */
  const elNoms = $('#noms');
  const elDesar = $('#desar');
  let participants = [];
  let sortits = [];

  function llegirNoms() {
    participants = elNoms.value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).slice(0, 200);
    // Treu de l'historial els noms que ja no són a la llista
    const resta = participants.slice();
    sortits = sortits.filter((n) => {
      const i = resta.indexOf(n);
      if (i === -1) return false;
      resta.splice(i, 1);
      return true;
    });
    const n = participants.length;
    $('#comptador').textContent = n === 0 ? 'Encara no hi ha cap participant'
      : n === 1 ? '1 participant' : `${n} participants`;
  }

  function desar() {
    if (!elDesar.checked) return;
    try {
      localStorage.setItem(CLAU, JSON.stringify({ noms: elNoms.value, so: soActiu }));
    } catch (e) { /* emmagatzematge no disponible */ }
  }
  function carregar() {
    try {
      const d = JSON.parse(localStorage.getItem(CLAU) || 'null');
      if (d && typeof d.noms === 'string') {
        elNoms.value = d.noms;
        elDesar.checked = true;
        if (d.so === false) posarSo(false);
      }
    } catch (e) { /* res */ }
  }

  function canviLlista() {
    llegirNoms();
    desar();
    dibuixa();
    actualitzaHistorial();
  }
  elNoms.addEventListener('input', canviLlista);

  $('#btn-numeros').addEventListener('click', () => {
    const inp = $('#n-total');
    const n = clamp(parseInt(inp.value, 10) || 25, 2, 99);
    inp.value = n;
    if (elNoms.value.trim() && !confirm('Vols substituir la llista actual pels números de l\'1 al ' + n + '?')) return;
    elNoms.value = Array.from({ length: n }, (_, i) => String(i + 1)).join('\n');
    sortits = [];
    canviLlista();
    avisa(`Llista de números de l'1 al ${n} preparada`);
  });

  $('#btn-buida').addEventListener('click', () => {
    if (!elNoms.value.trim()) return;
    if (!confirm('Vols buidar la llista de participants?')) return;
    elNoms.value = '';
    sortits = [];
    canviLlista();
    elNoms.focus();
  });

  elDesar.addEventListener('change', () => {
    if (elDesar.checked) { desar(); avisa('La llista es recordarà en aquest navegador'); }
    else { try { localStorage.removeItem(CLAU); } catch (e) { /* res */ } avisa('Ja no es recorda la llista'); }
  });
  $('#btn-esborra').addEventListener('click', () => {
    try { localStorage.removeItem(CLAU); } catch (e) { /* res */ }
    elDesar.checked = false;
    avisa('Dades esborrades d\'aquest navegador');
  });

  /* ---------- So i pantalla completa ---------- */
  const btnSo = $('#btn-so');
  function posarSo(actiu) {
    soActiu = actiu;
    btnSo.setAttribute('aria-pressed', String(actiu));
    $('#icona-so').textContent = actiu ? '🔊' : '🔇';
  }
  btnSo.addEventListener('click', () => { posarSo(!soActiu); desar(); if (soActiu) nota(880, 0, 0.12, 'sine', 0.15); });

  const btnPantalla = $('#btn-pantalla');
  function marcaPantalla(on) {
    document.body.classList.toggle('pantalla', on);
    btnPantalla.setAttribute('aria-pressed', String(on));
    setTimeout(ajustaCanvas, 60);
  }
  btnPantalla.addEventListener('click', () => {
    const actiu = document.body.classList.contains('pantalla');
    const doc = document;
    if (!actiu) {
      const el = doc.documentElement;
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) { try { const p = req.call(el); if (p && p.catch) p.catch(() => {}); } catch (e) { /* res */ } }
      marcaPantalla(true);
    } else {
      const sortir = doc.exitFullscreen || doc.webkitExitFullscreen;
      if ((doc.fullscreenElement || doc.webkitFullscreenElement) && sortir) sortir.call(doc);
      marcaPantalla(false);
    }
  });
  ['fullscreenchange', 'webkitfullscreenchange'].forEach((ev) =>
    document.addEventListener(ev, () => {
      if (!(document.fullscreenElement || document.webkitFullscreenElement)) marcaPantalla(false);
    }));

  /* ---------- Pestanyes ---------- */
  const pestanyes = [$('#tab-ruleta'), $('#tab-equips')];
  function activa(tab) {
    pestanyes.forEach((t) => {
      const sel = t === tab;
      t.setAttribute('aria-selected', String(sel));
      t.tabIndex = sel ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !sel;
    });
    if (tab.id === 'tab-ruleta') ajustaCanvas();
  }
  pestanyes.forEach((t, i) => {
    t.addEventListener('click', () => activa(t));
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const seg = pestanyes[(i + (e.key === 'ArrowRight' ? 1 : pestanyes.length - 1)) % pestanyes.length];
        activa(seg); seg.focus(); e.preventDefault();
      }
    });
  });

  /* ---------- Ruleta ---------- */
  const canvas = $('#canvas-ruleta');
  const ctx = canvas.getContext('2d');
  const elNoRepetir = $('#no-repetir');
  let rotacio = 0;
  let girant = false;
  let darrerSegment = -1;
  let midaCss = 0;

  function bossa() {
    if (!elNoRepetir.checked) return participants.slice();
    const b = participants.slice();
    sortits.forEach((n) => { const i = b.indexOf(n); if (i !== -1) b.splice(i, 1); });
    return b;
  }

  function ajustaCanvas() {
    const r = canvas.getBoundingClientRect();
    if (!r.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    midaCss = r.width;
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.width * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    dibuixa();
  }
  if (window.ResizeObserver) new ResizeObserver(ajustaCanvas).observe(canvas);
  else window.addEventListener('resize', ajustaCanvas);

  function retalla(text, ample) {
    if (ctx.measureText(text).width <= ample) return text;
    let t = text;
    while (t.length > 1 && ctx.measureText(t + '…').width > ample) t = t.slice(0, -1);
    return t + '…';
  }

  function dibuixa() {
    const S = midaCss;
    if (!S) return;
    const c = S / 2;
    const R = c - 6;
    const items = bossa();
    const n = items.length;
    ctx.clearRect(0, 0, S, S);

    // Vora exterior
    ctx.beginPath();
    ctx.arc(c, c, c - 1, 0, Math.PI * 2);
    ctx.fillStyle = '#1f1d3d';
    ctx.fill();

    if (n === 0) {
      ctx.beginPath();
      ctx.arc(c, c, R, 0, Math.PI * 2);
      const g = ctx.createRadialGradient(c, c, R * 0.2, c, c, R);
      g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e9e4ff');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.fillStyle = '#4a4870';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 ${Math.round(S * 0.045)}px ${getComputedStyle(document.body).fontFamily}`;
      const txt = participants.length ? 'Ja han sortit tots! 🎉' : 'Afegeix participants ✍️';
      ctx.fillText(txt, c, c - R * 0.42);
      return;
    }

    const seg = (Math.PI * 2) / n;
    ctx.save();
    ctx.translate(c, c);
    ctx.rotate(rotacio);
    for (let i = 0; i < n; i++) {
      const a0 = i * seg - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, R, a0, a0 + seg);
      ctx.closePath();
      let col = COLORS[i % COLORS.length];
      if (n % COLORS.length === 1 && i === n - 1 && n > 1) col = COLORS[5]; // evita dos colors iguals junts
      ctx.fillStyle = col;
      ctx.fill();
      if (n > 1) {
        ctx.strokeStyle = 'rgba(255,255,255,.85)';
        ctx.lineWidth = Math.max(1.5, S / 260);
        ctx.stroke();
      }
    }
    // Brillantor suau
    const brill = ctx.createRadialGradient(0, 0, R * 0.25, 0, 0, R);
    brill.addColorStop(0, 'rgba(255,255,255,.35)');
    brill.addColorStop(0.7, 'rgba(255,255,255,0)');
    brill.addColorStop(1, 'rgba(0,0,0,.08)');
    ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fillStyle = brill; ctx.fill();

    // Textos
    const font = getComputedStyle(document.body).fontFamily;
    const midaLletra = clamp(Math.min(R * 0.085, seg * R * 0.42), 9, 44);
    ctx.font = `800 ${midaLletra}px ${font}`;
    ctx.fillStyle = '#1f1d3d';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < n; i++) {
      ctx.save();
      ctx.rotate(i * seg + seg / 2 - Math.PI / 2);
      ctx.fillText(retalla(items[i], R * 0.66), R - R * 0.07, 0);
      ctx.restore();
    }
    // Punts decoratius a la vora
    const punts = Math.min(36, Math.max(12, n * 2));
    for (let i = 0; i < punts; i++) {
      const a = (i / punts) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * (R + 2.5), Math.sin(a) * (R + 2.5), Math.max(1.6, S / 220), 0, Math.PI * 2);
      ctx.fillStyle = i % 2 ? '#ffd43b' : '#ffffff';
      ctx.fill();
    }
    ctx.restore();
  }

  function segmentAlPunter(n, rot) {
    const seg = (Math.PI * 2) / n;
    const a = ((-rot % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    return Math.floor(a / seg) % n;
  }

  function estatRuleta() {
    const b = bossa();
    const el = $('#estat-ruleta');
    if (!participants.length) el.textContent = 'Escriu els noms a la llista per començar.';
    else if (!b.length) el.textContent = 'Ja han sortit tots. Prem «Torna a començar».';
    else if (elNoRepetir.checked) el.textContent = `Queden ${b.length} de ${participants.length}.`;
    else el.textContent = `${participants.length} a la ruleta. Poden repetir.`;
    const desactiva = girant || !b.length;
    $('#btn-gira').disabled = desactiva;
    $('#btn-centre').disabled = desactiva;
  }

  function actualitzaHistorial() {
    const ol = $('#historial');
    ol.innerHTML = '';
    if (!sortits.length) {
      const li = document.createElement('li');
      li.className = 'buit';
      li.textContent = 'Encara ningú';
      ol.appendChild(li);
    } else {
      sortits.forEach((nom) => {
        const li = document.createElement('li');
        li.textContent = nom;
        ol.appendChild(li);
      });
      ol.scrollTop = ol.scrollHeight;
    }
    estatRuleta();
  }

  function gira() {
    if (girant) return;
    const items = bossa();
    const n = items.length;
    if (!n) { avisa(participants.length ? 'Ja han sortit tots!' : 'Primer escriu els noms 😉'); return; }
    audio(); // desbloqueja l'àudio amb el gest de l'usuari
    girant = true;
    estatRuleta();

    const tria = aleatori(n);
    const seg = (Math.PI * 2) / n;
    const marge = n > 1 ? (aleatori(1000) / 1000 - 0.5) * seg * 0.7 : 0;
    const base = -(tria + 0.5) * seg + marge;
    const voltes = reduirMoviment ? 1 : 5 + aleatori(3);
    const minim = rotacio + voltes * Math.PI * 2;
    const desti = base + Math.PI * 2 * Math.ceil((minim - base) / (Math.PI * 2));
    const origen = rotacio;
    const durada = reduirMoviment ? 900 : 5200 + aleatori(1200);
    const t0 = performance.now();
    const punter = $('#punter');
    darrerSegment = segmentAlPunter(n, rotacio);

    function pas(ara) {
      const t = Math.min(1, (ara - t0) / durada);
      const e = 1 - Math.pow(1 - t, 4); // easeOutQuart
      rotacio = origen + (desti - origen) * e;
      dibuixa();
      const s = segmentAlPunter(n, rotacio);
      if (s !== darrerSegment) {
        darrerSegment = s;
        if (soActiu) soToc();
        punter.classList.remove('toc'); void punter.offsetWidth; punter.classList.add('toc');
      }
      if (t < 1) requestAnimationFrame(pas);
      else acaba(items[tria]);
    }
    requestAnimationFrame(pas);
  }

  function acaba(nom) {
    rotacio = rotacio % (Math.PI * 2);
    girant = false;
    sortits.push(nom);
    if (soActiu) soFanfara();
    const restants = elNoRepetir.checked ? bossa().length : null;
    $('#res-nom').textContent = nom;
    $('#res-info').textContent = restants === null ? ''
      : restants === 0 ? 'Han sortit tots! 🎊' : (restants === 1 ? 'En queda 1' : `En queden ${restants}`);
    $('#btn-altra').disabled = restants === 0;
    obreDialeg();
  }

  const dlg = $('#dlg-resultat');
  function obreDialeg() {
    if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
    $('#btn-tanca').focus();
    confeti();
  }
  function tancaDialeg() {
    if (typeof dlg.close === 'function') dlg.close(); else { dlg.removeAttribute('open'); despresDeTancar(); }
  }
  function despresDeTancar() {
    aturaConfeti();
    dibuixa();
    actualitzaHistorial();
  }
  dlg.addEventListener('close', despresDeTancar);
  $('#btn-tanca').addEventListener('click', tancaDialeg);
  $('#btn-altra').addEventListener('click', () => { tancaDialeg(); setTimeout(gira, 250); });

  $('#btn-gira').addEventListener('click', gira);
  $('#btn-centre').addEventListener('click', gira);
  elNoRepetir.addEventListener('change', () => { dibuixa(); estatRuleta(); });
  $('#btn-reinicia').addEventListener('click', () => {
    sortits = [];
    dibuixa();
    actualitzaHistorial();
    avisa('Tothom torna a ser a la ruleta');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== ' ' && e.code !== 'Space') return;
    const t = e.target;
    if (t && (t.closest('textarea, input, select, button, [role=tab], a') || t.isContentEditable)) return;
    if (dlg.open || $('#pan-ruleta').hidden) return;
    e.preventDefault();
    gira();
  });

  /* ---------- Confeti ---------- */
  const cConf = $('#confeti');
  const xConf = cConf.getContext('2d');
  let peces = [];
  let animConf = null;
  function confeti() {
    if (reduirMoviment) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = window.innerWidth, H = window.innerHeight;
    cConf.width = W * dpr; cConf.height = H * dpr;
    xConf.setTransform(dpr, 0, 0, dpr, 0, 0);
    peces = Array.from({ length: 160 }, () => ({
      x: W / 2 + (Math.random() - 0.5) * W * 0.3,
      y: H * 0.45,
      vx: (Math.random() - 0.5) * 16,
      vy: -Math.random() * 16 - 6,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      w: 6 + Math.random() * 8,
      h: 8 + Math.random() * 10,
      c: COLORS[Math.floor(Math.random() * COLORS.length)]
    }));
    const t0 = performance.now();
    cancelAnimationFrame(animConf);
    (function frame(ara) {
      xConf.clearRect(0, 0, W, H);
      peces.forEach((p) => {
        p.vy += 0.35; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        xConf.save(); xConf.translate(p.x, p.y); xConf.rotate(p.r);
        xConf.fillStyle = p.c; xConf.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        xConf.restore();
      });
      if ((ara || t0) - t0 < 3500) animConf = requestAnimationFrame(frame);
      else xConf.clearRect(0, 0, W, H);
    })(t0);
  }
  function aturaConfeti() {
    cancelAnimationFrame(animConf);
    xConf.clearRect(0, 0, cConf.width, cConf.height);
  }

  /* ---------- Equips ---------- */
  const elQuant = $('#quantitat');
  let equipsActuals = null; // [{nom, emoji, color, membres}]

  function mode() { return document.querySelector('input[name=mode]:checked').value; }
  function actualitzaEtiquetaMode() {
    $('#t-quantitat').textContent = mode() === 'equips' ? 'Equips:' : 'Persones per equip:';
  }
  document.querySelectorAll('input[name=mode]').forEach((r) => r.addEventListener('change', () => {
    actualitzaEtiquetaMode();
  }));
  function canviaQuant(d) {
    elQuant.value = clamp((parseInt(elQuant.value, 10) || 1) + d, 1, 50);
  }
  $('#menys').addEventListener('click', () => canviaQuant(-1));
  $('#mes').addEventListener('click', () => canviaQuant(1));

  function repartir(noms, k) {
    const grups = Array.from({ length: k }, () => []);
    barreja(noms).forEach((nom, i) => grups[i % k].push(nom));
    return barreja(grups); // que els equips grans no surtin sempre primer
  }

  function fesEquips(nousNoms) {
    const noms = participants.slice();
    const n = noms.length;
    if (n < 2) { $('#estat-equips').textContent = 'Necessites com a mínim 2 participants a la llista.'; avisa('Afegeix participants a la llista ✍️'); return; }
    const v = clamp(parseInt(elQuant.value, 10) || 1, 1, 50);
    elQuant.value = v;
    let k = mode() === 'equips' ? v : Math.ceil(n / v);
    k = clamp(k, 1, n);
    const grups = repartir(noms, k);
    let identitats;
    if (!nousNoms && equipsActuals && equipsActuals.length === k) {
      identitats = equipsActuals.map((e) => [e.nom, e.emoji, e.color]);
    } else {
      const llista = barreja(EQUIPS);
      identitats = Array.from({ length: k }, (_, i) => {
        const b = llista[i % llista.length];
        return i < llista.length ? b : [`${b[0]} ${Math.floor(i / llista.length) + 1}`, b[1], b[2]];
      });
    }
    equipsActuals = grups.map((membres, i) => ({ nom: identitats[i][0], emoji: identitats[i][1], color: identitats[i][2], membres }));
    pintaEquips();
    if (soActiu) soBarreja();
    $('#btn-barreja').disabled = false;
    $('#btn-copia').disabled = false;
    const mides = grups.map((g) => g.length);
    const mn = Math.min(...mides), mx = Math.max(...mides);
    $('#estat-equips').textContent = `${k} ${k === 1 ? 'equip' : 'equips'} de ${mn === mx ? mn : mn + ' o ' + mx} persones (${n} en total).`;
  }

  function pintaEquips() {
    const cont = $('#equips');
    cont.innerHTML = '';
    equipsActuals.forEach((e, i) => {
      const art = document.createElement('article');
      art.className = 'equip';
      art.style.setProperty('--c', e.color);
      art.style.setProperty('--c-clar', hexAClar(e.color, 0.14));
      art.style.animationDelay = reduirMoviment ? '0s' : `${i * 70}ms`;
      const cap = document.createElement('div');
      cap.className = 'equip-cap';
      const em = document.createElement('span');
      em.className = 'equip-emoji'; em.setAttribute('aria-hidden', 'true'); em.textContent = e.emoji;
      const txt = document.createElement('div');
      const h = document.createElement('h3'); h.className = 'equip-nom'; h.textContent = e.nom;
      const p = document.createElement('p'); p.className = 'equip-num';
      p.textContent = e.membres.length === 1 ? '1 persona' : `${e.membres.length} persones`;
      txt.append(h, p);
      cap.append(em, txt);
      const ol = document.createElement('ol');
      e.membres.forEach((m) => { const li = document.createElement('li'); li.textContent = m; ol.appendChild(li); });
      art.append(cap, ol);
      cont.appendChild(art);
    });
  }

  $('#btn-equips').addEventListener('click', () => fesEquips(true));
  $('#btn-barreja').addEventListener('click', () => fesEquips(false));
  $('#btn-copia').addEventListener('click', () => {
    if (!equipsActuals) return;
    const text = equipsActuals.map((e) => `${e.emoji} ${e.nom}\n` + e.membres.map((m) => `  - ${m}`).join('\n')).join('\n\n');
    const fet = () => avisa('Equips copiats al porta-retalls 📋');
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(fet, () => avisa('No s\'han pogut copiar'));
    else {
      const ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); fet(); } catch (e) { avisa('No s\'han pogut copiar'); }
      ta.remove();
    }
  });

  /* ---------- Inici ---------- */
  carregar();
  llegirNoms();
  actualitzaEtiquetaMode();
  actualitzaHistorial();
  ajustaCanvas();
})();
