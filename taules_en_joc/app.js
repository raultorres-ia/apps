/* Taules en joc — © 2026 Raül Torres Cobos — Codi AGPL v3 */
(function () {
  'use strict';

  var CLAU = 'taulesEnJoc.v1';
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* ================= Desament (només localStorage, sense noms) ================= */
  function estatBuit() { return { nivells: {}, errors: {}, opcions: { so: true, temps: 0 } }; }
  function carrega() {
    var b = estatBuit();
    try {
      var r = localStorage.getItem(CLAU);
      if (r) {
        var e = JSON.parse(r);
        return {
          nivells: e.nivells || {},
          errors: e.errors || {},
          opcions: { so: e.opcions && e.opcions.so === false ? false : true, temps: (e.opcions && +e.opcions.temps) || 0 }
        };
      }
    } catch (err) { /* navegador sense localStorage */ }
    return b;
  }
  var estat = carrega();
  function desa() { try { localStorage.setItem(CLAU, JSON.stringify(estat)); } catch (err) { /* res */ } }

  /* ================= So retro amb WebAudio ================= */
  var actx = null;
  function audio() {
    if (!estat.opcions.so) return null;
    try {
      if (!actx) {
        var C = window.AudioContext || window.webkitAudioContext;
        if (!C) return null;
        actx = new C();
      }
      if (actx.state === 'suspended') actx.resume();
      return actx;
    } catch (err) { return null; }
  }
  function nota(freq, ini, dur, tipus, vol) {
    var a = audio(); if (!a) return;
    var t = a.currentTime + ini;
    var o = a.createOscillator(), g = a.createGain();
    o.type = tipus || 'square';
    o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol || 0.07, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(a.destination);
    o.start(t); o.stop(t + dur + 0.03);
  }
  var so = {
    clic: function () { nota(520, 0, 0.04, 'square', 0.035); },
    encert: function () { nota(660, 0, 0.08); nota(880, 0.07, 0.08); nota(1320, 0.14, 0.16); },
    error: function () { nota(220, 0, 0.16, 'sawtooth', 0.06); nota(150, 0.14, 0.26, 'sawtooth', 0.06); },
    tic: function () { nota(1100, 0, 0.05, 'square', 0.04); },
    temps: function () { nota(330, 0, 0.12, 'triangle', 0.1); nota(250, 0.12, 0.3, 'triangle', 0.1); },
    revela: function () { nota(523, 0, 0.1); nota(784, 0.1, 0.2); },
    fanfara: function () { [523, 659, 784, 1047, 784, 1047].forEach(function (f, i) { nota(f, i * 0.12, i === 5 ? 0.4 : 0.14); }); },
    tristet: function () { nota(392, 0, 0.18, 'triangle', 0.08); nota(330, 0.18, 0.18, 'triangle', 0.08); nota(262, 0.36, 0.35, 'triangle', 0.08); }
  };

  /* ================= Personatge de píxels: en Píxel ================= */
  var PAL = { K: '#1a1033', Y: '#ffd23f', W: '#ffffff', R: '#ff4f9a', C: '#2de2e6', P: '#ff9ecb', B: '#2a86cf' };
  var CAP = [
    '......R.....',
    '......K.....',
    '..KKKKKKKK..',
    '.KYYYYYYYYK.',
    '.KYWWYYWWYK.',
    '.KYWKYYWKYK.'
  ];
  var FRAMES = {
    normal: CAP.concat([
      '.KYYYYYYYYK.',
      '.KYYKKKKYYK.',
      '..KKKKKKKK..',
      '..KKCCCCKK..',
      '..KCCCCCCK..',
      '..KK....KK..'
    ]),
    content: CAP.slice(0, 4).concat([
      '.KYKYYYYKYK.',
      '.KKYKYYKYKK.',
      '.KPKYYYYKPK.',
      '.KYYKKKKYYK.',
      'K.KKKKKKKK.K',
      'KK.KCCCCK.KK',
      '..KCCCCCCK..',
      '..KK....KK..'
    ]),
    trist: CAP.concat([
      '.KBYKKKKYYK.',
      '.KBKYYYYKYK.',
      '..KKKKKKKK..',
      '..KKCCCCKK..',
      '..KCCCCCCK..',
      '..KK....KK..'
    ])
  };
  function dibuixa(canvas, cara) {
    var c = canvas.getContext('2d'); if (!c) return;
    var f = FRAMES[cara] || FRAMES.normal;
    c.clearRect(0, 0, 12, 12);
    for (var y = 0; y < 12; y++) {
      for (var x = 0; x < 12; x++) {
        var ch = f[y].charAt(x);
        if (ch !== '.') { c.fillStyle = PAL[ch]; c.fillRect(x, y, 1, 1); }
      }
    }
  }
  function cara(contenidor, quina, moviment) {
    var cv = contenidor.querySelector('.personatge'); if (!cv) return;
    dibuixa(cv, quina);
    cv.classList.remove('salta', 'tremola');
    if (moviment) { void cv.offsetWidth; cv.classList.add(moviment); }
  }
  $$('.personatge').forEach(function (cv) { dibuixa(cv, 'normal'); });

  /* ================= Utilitats ================= */
  function aleat(n) { return Math.floor(Math.random() * n); }
  function barreja(a) { for (var i = a.length - 1; i > 0; i--) { var j = aleat(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function clau(a, b) { return Math.min(a, b) + 'x' + Math.max(a, b); }
  function triaU(arr) { return arr[aleat(arr.length)]; }
  function format1(n) { return n.toFixed(1).replace('.', ','); }

  /* ================= Navegació entre pantalles ================= */
  var pantallaActual = 'inici';
  function mostra(nom) {
    aturaTemporitzador(); aturaMestre();
    if (joc && nom !== 'joc') { clearTimeout(joc.espera); joc.bloquejat = true; }
    $$('.pantalla').forEach(function (s) { s.hidden = s.id !== 'pant-' + nom; });
    pantallaActual = nom;
    if (nom === 'inici' || nom === 'mapa') actualitzaComptadors();
    if (nom === 'mapa') pintaMapa();
    if (nom === 'opcions') pintaOpcions();
    if (nom === 'mestre') pintaMestre();
    var h = $('#pant-' + nom + ' [tabindex="-1"]');
    if (h) h.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-va]');
    if (b) { so.clic(); mostra(b.getAttribute('data-va')); }
  });
  $('#btn-casa').addEventListener('click', function () { so.clic(); mostra('inici'); });

  function actualitzaBotoSo() {
    var b = $('#btn-so');
    b.textContent = estat.opcions.so ? '🔊' : '🔇';
    b.setAttribute('aria-pressed', estat.opcions.so ? 'true' : 'false');
    b.setAttribute('aria-label', estat.opcions.so ? 'So activat' : 'So desactivat');
  }
  $('#btn-so').addEventListener('click', function () {
    estat.opcions.so = !estat.opcions.so; desa(); actualitzaBotoSo(); so.clic();
    if (pantallaActual === 'opcions') pintaOpcions();
  });

  /* ================= Errors ================= */
  function nombreErrors() { return Object.keys(estat.errors).length; }
  function actualitzaComptadors() {
    var n = nombreErrors();
    $$('[data-comptador-errors]').forEach(function (s) { s.textContent = n; });
    ['#btn-repas-inici', '#btn-repas-mapa'].forEach(function (id) {
      var b = $(id); b.disabled = n === 0;
      b.title = n === 0 ? 'Encara no hi ha errors per repassar' : 'Repassa ' + n + ' multiplicacions';
    });
  }
  function apuntaError(a, b) { var k = clau(a, b); estat.errors[k] = (estat.errors[k] || 0) + 1; }
  function apuntaEncert(a, b) {
    var k = clau(a, b);
    if (estat.errors[k]) { estat.errors[k]--; if (estat.errors[k] <= 0) delete estat.errors[k]; }
  }

  /* ================= Nivells i mapa ================= */
  var ICONES = { 1: '🌴', 2: '🍄', 3: '🌋', 4: '🏰', 5: '🐙', 6: '🌵', 7: '🍭', 8: '🐉', 9: '🚀', 10: '👑', mix: '💎' };
  var COLORS = { 1: '#3ddc84', 2: '#ff8c42', 3: '#ff6fae', 4: '#2de2e6', 5: '#b78bff', 6: '#ffd23f', 7: '#7cf0a0', 8: '#ff9e7a', 9: '#8fd3ff', 10: '#ffe066', mix: '#d7b8ff' };
  var MEDALLES = ['', '🥉', '🥈', '🥇'];
  var NOMS_MEDALLA = ['cap medalla', 'medalla de bronze', 'medalla de plata', "medalla d'or"];
  var CALEN_PER_FINAL = 5;

  function medallesTaules() {
    var n = 0;
    for (var t = 1; t <= 10; t++) if (estat.nivells[t] && estat.nivells[t].medalla > 0) n++;
    return n;
  }
  function estrellesHTML(n) {
    var s = '';
    for (var i = 0; i < 3; i++) s += i < n ? '★' : '<span class="buida">★</span>';
    return s;
  }
  function nomNivell(n) { return n === 'mix' ? 'Taules barrejades' : n === 'repas' ? 'Repàs dels errors' : 'Taula del ' + n; }

  function pintaMapa() {
    var ol = $('#illes'); ol.innerHTML = '';
    var total = 0;
    var niv = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 'mix'];
    var obert = medallesTaules() >= CALEN_PER_FINAL;
    niv.forEach(function (n) {
      var d = estat.nivells[n] || { medalla: 0 };
      total += d.medalla || 0;
      var li = document.createElement('li');
      if (n === 'mix') li.className = 'illa-final';
      var bloquejat = n === 'mix' && !obert;
      li.innerHTML =
        '<div class="illa-wrap">' +
        '<button type="button" class="illa' + (n === 'mix' ? ' illa-final' : '') + '" style="--c:' + COLORS[n] + '"' + (bloquejat ? ' disabled' : '') + '>' +
        '<span class="illa-icona" aria-hidden="true">' + (bloquejat ? '🔒' : ICONES[n]) + '</span>' +
        '<span class="illa-num" aria-hidden="true">' + (n === 'mix' ? '× ? ×' : '×' + n) + '</span>' +
        '<span class="illa-nom">' + nomNivell(n) + '</span>' +
        '<span class="illa-estrelles" aria-hidden="true">' + estrellesHTML(d.medalla || 0) + '</span>' +
        '</button>' +
        (d.medalla ? '<span class="medalla-mini" aria-hidden="true">' + MEDALLES[d.medalla] + '</span>' : '') +
        '</div>';
      var b = li.querySelector('button');
      var etiqueta = nomNivell(n) + ': ' + (bloquejat ? 'tancada, cal medalla a ' + CALEN_PER_FINAL + ' illes (en tens ' + medallesTaules() + ')' : (d.medalla || 0) + ' estrelles, ' + NOMS_MEDALLA[d.medalla || 0]);
      b.setAttribute('aria-label', etiqueta);
      b.title = etiqueta;
      if (!bloquejat) b.addEventListener('click', function () { so.clic(); comencaNivell(n); });
      ol.appendChild(li);
    });
    $('#total-estrelles').textContent = total;
  }

  /* ================= Preguntes ================= */
  var TIPUS = ['resultat', 'factor', 'opcions', 'vf'];
  var TEXT_TIPUS = { resultat: 'Calcula el resultat', factor: 'Quin nombre falta?', opcions: 'Tria la resposta correcta', vf: 'Veritat o mentida?' };

  function parelles(nivell) {
    var out = [], vistos = {};
    if (nivell === 'repas') {
      return barreja(Object.keys(estat.errors).sort(function (x, y) { return estat.errors[y] - estat.errors[x]; }).slice(0, 10)
        .map(function (k) { var p = k.split('x'); return [+p[0], +p[1]]; }));
    }
    if (nivell === 'mix') {
      while (out.length < 10) {
        var a = 2 + aleat(9), b = 2 + aleat(9), k = clau(a, b);
        if (vistos[k]) continue;
        vistos[k] = 1; out.push([a, b]);
      }
      return out;
    }
    return barreja([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]).map(function (b) { return [nivell, b]; });
  }

  function distractors(a, b, n) {
    var r = a * b, vist = {}, out = [];
    vist[r] = 1;
    barreja([a * (b + 1), a * (b - 1), (a + 1) * b, (a - 1) * b, r + 1, r - 1, r + 2, r - 2, r + 10, r - 10, (a + 1) * (b + 1)])
      .forEach(function (x) { if (x > 0 && !vist[x] && out.length < n) { vist[x] = 1; out.push(x); } });
    var k = 3;
    while (out.length < n) { if (!vist[r + k]) { vist[r + k] = 1; out.push(r + k); } k++; }
    return out;
  }

  function creaPregunta(par, tipusPermesos) {
    var a = par[0], b = par[1];
    if (Math.random() < 0.3) { var t = a; a = b; b = t; }
    var p = { a: a, b: b, tipus: triaU(tipusPermesos || TIPUS), res: a * b };
    p.resposta = p.res;
    if (p.tipus === 'factor') {
      p.amaga = Math.random() < 0.5 ? 'a' : 'b';
      p.resposta = p.amaga === 'a' ? a : b;
    } else if (p.tipus === 'opcions') {
      p.opcions = barreja(distractors(a, b, 3).concat([p.res]));
    } else if (p.tipus === 'vf') {
      p.cert = Math.random() < 0.5;
      p.mostrat = p.cert ? p.res : distractors(a, b, 1)[0];
    }
    return p;
  }

  function enunciatHTML(p, revelat) {
    var forat = '<span class="forat">' + (revelat != null ? revelat : '?') + '</span>';
    if (p.tipus === 'factor') {
      return (p.amaga === 'a' ? forat : p.a) + ' × ' + (p.amaga === 'b' ? forat : p.b) + ' = ' + p.res;
    }
    if (p.tipus === 'vf') return p.a + ' × ' + p.b + ' = ' + p.mostrat;
    return p.a + ' × ' + p.b + ' = ' + forat;
  }
  function enunciatParlat(p) {
    if (p.tipus === 'factor') return (p.amaga === 'a' ? 'quant' : p.a) + ' per ' + (p.amaga === 'b' ? 'quant' : p.b) + ' fa ' + p.res;
    if (p.tipus === 'vf') return p.a + ' per ' + p.b + ' fa ' + p.mostrat + '. Veritat o mentida?';
    return p.a + ' per ' + p.b + ' fa quant?';
  }

  /* ================= Partida ================= */
  var joc = null;
  var MISSATGES_BE = ['Molt bé!', 'Genial!', 'Fantàstic!', 'Perfecte!', 'Ets un crac!', 'Boníssim!', 'Correcte!'];
  var MISSATGES_MAL = ['Gairebé!', 'Ui, aquesta no!', 'La propera segur!', 'Ànim!'];

  function comencaNivell(nivell) {
    var pars = parelles(nivell);
    if (!pars.length) { mostra('mapa'); return; }
    joc = { nivell: nivell, preguntes: pars.map(function (x) { return creaPregunta(x); }), i: 0, encerts: 0, temps: 0, errors: 0, bloquejat: false, entrada: '' };
    $('#tit-joc').textContent = (ICONES[nivell] || '🔁') + ' ' + nomNivell(nivell);
    var pips = $('#joc-pips'); pips.innerHTML = '';
    joc.preguntes.forEach(function () { pips.appendChild(document.createElement('li')); });
    mostra('joc');
    preguntaActual();
  }

  function preguntaActual() {
    var p = joc.preguntes[joc.i];
    joc.bloquejat = false; joc.entrada = ''; joc.t0 = performance.now();
    $('#joc-num').textContent = (joc.i + 1) + '/' + joc.preguntes.length;
    $('#joc-encerts').textContent = joc.encerts;
    $$('#joc-pips li').forEach(function (li, i) { li.classList.toggle('ara', i === joc.i); });
    $('#joc-tipus').textContent = TEXT_TIPUS[p.tipus];
    var en = $('#joc-enunciat');
    en.innerHTML = enunciatHTML(p);
    en.setAttribute('aria-label', enunciatParlat(p));
    $('#zona-teclat').hidden = !(p.tipus === 'resultat' || p.tipus === 'factor');
    $('#zona-opcions').hidden = p.tipus !== 'opcions';
    $('#zona-vf').hidden = p.tipus !== 'vf';
    if (p.tipus === 'opcions') {
      var zo = $('#zona-opcions'); zo.innerHTML = '';
      p.opcions.forEach(function (v, i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'btn'; b.setAttribute('data-op', v);
        b.innerHTML = v + ' <small aria-hidden="true">' + (i + 1) + '</small>';
        b.setAttribute('aria-label', 'Opció ' + (i + 1) + ': ' + v);
        zo.appendChild(b);
      });
    }
    $$('#zona-vf .btn').forEach(function (b) { b.classList.remove('encertada', 'errada'); });
    var fb = $('#joc-feedback');
    fb.className = 'bafarada';
    fb.textContent = joc.i === 0 ? 'Som-hi! Tu pots!' : 'Pregunta ' + (joc.i + 1) + '!';
    cara($('#pant-joc'), 'normal');
    $('.targeta').classList.remove('flash-be', 'flash-mal');
    iniciaTemporitzador();
  }

  // Teclat de pantalla
  $('#zona-teclat').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tecla]'); if (b) tecla(b.getAttribute('data-tecla'));
  });
  function tecla(t) {
    if (!joc || joc.bloquejat) return;
    var p = joc.preguntes[joc.i];
    if (p.tipus !== 'resultat' && p.tipus !== 'factor') return;
    if (t === 'ok') { if (joc.entrada !== '') respon(joc.entrada); return; }
    if (t === 'esborra') joc.entrada = joc.entrada.slice(0, -1);
    else if (joc.entrada.length < 3) joc.entrada = (joc.entrada + t).replace(/^0+(?=\d)/, '');
    so.clic();
    var f = $('#joc-enunciat .forat'); if (f) f.textContent = joc.entrada || '?';
  }
  $('#zona-opcions').addEventListener('click', function (e) {
    var b = e.target.closest('[data-op]'); if (b) respon(+b.getAttribute('data-op'), b);
  });
  $('#zona-vf').addEventListener('click', function (e) {
    var b = e.target.closest('[data-vf]'); if (b) respon(b.getAttribute('data-vf') === '1', b);
  });

  function respon(valor, boto) {
    if (!joc || joc.bloquejat) return;
    joc.bloquejat = true;
    aturaTemporitzador();
    var p = joc.preguntes[joc.i];
    var limit = estat.opcions.temps || 30;
    var dt = Math.min((performance.now() - joc.t0) / 1000, limit);
    joc.temps += dt;
    var ok;
    if (valor === null) ok = false; // s'ha acabat el temps
    else if (p.tipus === 'vf') ok = valor === p.cert;
    else ok = Number(valor) === p.resposta;

    var pip = $$('#joc-pips li')[joc.i];
    pip.classList.remove('ara'); pip.classList.add(ok ? 'ok' : 'ko');
    var fb = $('#joc-feedback');
    var targeta = $('.targeta');
    targeta.classList.remove('flash-be', 'flash-mal'); void targeta.offsetWidth;
    var solucio = p.a + ' × ' + p.b + ' = ' + p.res;

    if (ok) {
      joc.encerts++;
      apuntaEncert(p.a, p.b);
      $('#joc-encerts').textContent = joc.encerts;
      fb.className = 'bafarada be';
      fb.textContent = triaU(MISSATGES_BE) + (p.tipus === 'vf' && !p.cert ? ' ' + solucio : '');
      targeta.classList.add('flash-be');
      cara($('#pant-joc'), 'content', 'salta');
      so.encert();
    } else {
      joc.errors++;
      apuntaError(p.a, p.b);
      fb.className = 'bafarada malament';
      fb.textContent = (valor === null ? 'Temps! ' : triaU(MISSATGES_MAL) + ' ') + solucio;
      targeta.classList.add('flash-mal');
      cara($('#pant-joc'), 'trist', 'tremola');
      so[valor === null ? 'temps' : 'error']();
    }
    desa();

    // Mostra la solució a la targeta
    if (p.tipus === 'resultat' || p.tipus === 'factor') {
      var f = $('#joc-enunciat .forat');
      if (f) { f.textContent = p.resposta; f.classList.add(ok ? 'correcte' : 'incorrecte'); }
    } else if (p.tipus === 'opcions') {
      $$('#zona-opcions .btn').forEach(function (b) {
        if (+b.getAttribute('data-op') === p.res) b.classList.add('encertada');
        else if (b === boto) b.classList.add('errada');
      });
    } else if (p.tipus === 'vf') {
      $$('#zona-vf .btn').forEach(function (b) {
        if ((b.getAttribute('data-vf') === '1') === p.cert) b.classList.add('encertada');
        else if (b === boto) b.classList.add('errada');
      });
      if (!p.cert) $('#joc-enunciat').innerHTML = p.a + ' × ' + p.b + ' = <span class="forat correcte">' + p.res + '</span>';
    }
    joc.espera = setTimeout(seguent, ok ? 1100 : 2600);
  }

  function seguent() {
    if (!joc) return;
    clearTimeout(joc.espera);
    joc.i++;
    if (joc.i >= joc.preguntes.length) acaba();
    else preguntaActual();
  }

  // Temporitzador opcional
  var tempo = null;
  function iniciaTemporitzador() {
    aturaTemporitzador();
    var limit = estat.opcions.temps;
    var rel = $('#joc-rellotge'), barra = $('#joc-temps-barra');
    rel.hidden = !limit;
    if (!limit) return;
    var darrerSeg = null;
    barra.className = 'rellotge-barra'; barra.style.width = '100%';
    tempo = setInterval(function () {
      var resta = limit - (performance.now() - joc.t0) / 1000;
      var frac = Math.max(0, resta / limit);
      barra.style.width = (frac * 100) + '%';
      barra.className = 'rellotge-barra' + (frac < 0.25 ? ' poc' : frac < 0.5 ? ' mig' : '');
      var seg = Math.ceil(resta);
      if (seg <= 3 && seg > 0 && seg !== darrerSeg) { darrerSeg = seg; so.tic(); }
      if (resta <= 0) { aturaTemporitzador(); respon(null); }
    }, 100);
  }
  function aturaTemporitzador() { if (tempo) { clearInterval(tempo); tempo = null; } }

  // Final del nivell
  function acaba() {
    var n = joc.preguntes.length, e = joc.encerts, mitja = joc.temps / n;
    var nivell = joc.nivell, medalla = 0, record = false;
    var pant = $('#pant-resultat');

    if (nivell !== 'repas') {
      var rapid = mitja <= 5;
      if (e === n || (e >= n - 1 && rapid)) medalla = 3;
      else if (e >= 8 || (e >= 7 && rapid)) medalla = 2;
      else if (e >= 6) medalla = 1;
      var abans = estat.nivells[nivell] || { medalla: 0, encerts: 0 };
      if (medalla > (abans.medalla || 0) || (medalla === abans.medalla && e > (abans.encerts || 0))) record = medalla > 0;
      estat.nivells[nivell] = {
        medalla: Math.max(medalla, abans.medalla || 0),
        encerts: Math.max(e, abans.encerts || 0),
        temps: abans.temps ? Math.min(abans.temps, +mitja.toFixed(1)) : +mitja.toFixed(1)
      };
      desa();
    }

    var tit, text;
    if (nivell === 'repas') {
      medalla = e === n ? 3 : e >= n / 2 ? 2 : 1;
      tit = 'Repàs acabat!';
      text = e === n ? 'Has corregit tots els errors. Increïble!' :
        'Has encertat ' + e + ' de ' + n + '. ' + (nombreErrors() ? 'Encara queden ' + nombreErrors() + ' multiplicacions per repassar.' : '');
      $('#res-medalla').textContent = e === n ? '🏆' : '💪';
    } else {
      tit = medalla ? 'Nivell superat!' : 'Quasi ho tens!';
      text = medalla === 3 ? "Medalla d'or! Ets un mestre de la " + nomNivell(nivell).toLowerCase() + '!' :
        medalla === 2 ? 'Medalla de plata! Una mica més i és or.' :
        medalla === 1 ? 'Medalla de bronze! Torna-hi per aconseguir la plata.' :
        'Necessites 6 encerts per guanyar una medalla. Torna-ho a provar!';
      $('#res-medalla').textContent = medalla ? MEDALLES[medalla] : '💪';
    }
    $('#tit-resultat').textContent = tit;
    $('#res-text').textContent = text;
    var est = nivell === 'repas' ? 0 : medalla;
    $('#res-estrelles').hidden = nivell === 'repas';
    $('#res-estrelles').innerHTML = estrellesHTML(est);
    $('#res-estrelles').setAttribute('aria-label', est + ' estrelles de 3');
    $('#res-encerts').textContent = e + '/' + n;
    $('#res-temps').textContent = format1(mitja) + ' s';
    $('#res-record').hidden = !record;
    $('#btn-repas-res').hidden = nombreErrors() === 0;

    mostra('resultat');
    var guanya = nivell === 'repas' ? e > 0 : medalla > 0;
    cara(pant, guanya ? 'content' : 'trist', guanya ? 'salta' : 'tremola');
    if (guanya) { so.fanfara(); confeti(medalla === 3 ? 90 : 50); } else so.tristet();
  }

  $('#btn-repeteix').addEventListener('click', function () { so.clic(); if (joc) comencaNivell(joc.nivell); });
  ['#btn-repas-inici', '#btn-repas-mapa', '#btn-repas-res'].forEach(function (id) {
    $(id).addEventListener('click', function () { so.clic(); if (nombreErrors()) comencaNivell('repas'); });
  });

  /* ================= Confeti ================= */
  function confeti(n) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var c = $('#confeti'), cols = ['#ffd23f', '#ff6fae', '#2de2e6', '#3ddc84', '#b78bff', '#ff8c42'];
    for (var i = 0; i < n; i++) {
      var p = document.createElement('i');
      p.style.left = Math.random() * 100 + 'vw';
      p.style.background = triaU(cols);
      p.style.animationDelay = (Math.random() * 0.8) + 's';
      p.style.animationDuration = (1.8 + Math.random() * 1.4) + 's';
      c.appendChild(p);
    }
    setTimeout(function () { c.innerHTML = ''; }, 4200);
  }

  /* ================= Opcions ================= */
  function pintaOpcions() {
    $$('#pant-opcions .seg').forEach(function (b) {
      var o = b.getAttribute('data-opcio'), v = b.getAttribute('data-valor');
      var actual = o === 'so' ? (estat.opcions.so ? '1' : '0') : String(estat.opcions.temps);
      b.setAttribute('aria-pressed', v === actual ? 'true' : 'false');
    });
    $('#msg-esborra').textContent = '';
  }
  $('#pant-opcions').addEventListener('click', function (e) {
    var b = e.target.closest('.seg'); if (!b) return;
    var o = b.getAttribute('data-opcio'), v = b.getAttribute('data-valor');
    if (o === 'so') estat.opcions.so = v === '1';
    if (o === 'temps') estat.opcions.temps = +v;
    desa(); actualitzaBotoSo(); pintaOpcions(); so.clic();
  });
  $('#btn-esborra').addEventListener('click', function () {
    if (!window.confirm('Segur que vols esborrar totes les medalles, estrelles i errors desats en aquest navegador?')) return;
    var opc = estat.opcions;
    estat = estatBuit(); estat.opcions = opc;
    try { localStorage.removeItem(CLAU); } catch (err) { /* res */ }
    desa();
    $('#msg-esborra').textContent = '✔ Progrés esborrat.';
  });

  /* ================= Mode mestre ================= */
  var mestre = { taules: [2, 3, 4, 5, 6, 7, 8, 9], segons: 10, total: 10 };
  var mj = null;

  function pintaMestre() {
    var z = $('#mestre-taules');
    if (!z.children.length) {
      for (var t = 1; t <= 10; t++) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'seg'; b.setAttribute('data-taula', t);
        b.textContent = '×' + t; b.setAttribute('aria-label', 'Taula del ' + t);
        z.appendChild(b);
      }
    }
    $$('#mestre-taules .seg').forEach(function (b) {
      b.setAttribute('aria-pressed', mestre.taules.indexOf(+b.getAttribute('data-taula')) >= 0 ? 'true' : 'false');
    });
    $$('#pant-mestre [data-grup] .seg').forEach(function (b) {
      var g = b.parentNode.getAttribute('data-grup');
      b.setAttribute('aria-pressed', String(mestre[g]) === b.getAttribute('data-valor') ? 'true' : 'false');
    });
    $('#mestre-avis').hidden = true;
  }
  $('#pant-mestre').addEventListener('click', function (e) {
    var b = e.target.closest('.seg'); if (!b) return;
    so.clic();
    if (b.hasAttribute('data-taula')) {
      var t = +b.getAttribute('data-taula'), i = mestre.taules.indexOf(t);
      if (i >= 0) mestre.taules.splice(i, 1); else mestre.taules.push(t);
    } else {
      mestre[b.parentNode.getAttribute('data-grup')] = +b.getAttribute('data-valor');
    }
    pintaMestre();
  });
  $('#mestre-totes').addEventListener('click', function () { mestre.taules = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]; pintaMestre(); });
  $('#mestre-cap').addEventListener('click', function () { mestre.taules = []; pintaMestre(); });

  $('#mestre-comenca').addEventListener('click', function () {
    if (!mestre.taules.length) { $('#mestre-avis').hidden = false; return; }
    so.clic();
    var totes = [], vistos = {};
    mestre.taules.forEach(function (t) { for (var b = 1; b <= 10; b++) { var k = clau(t, b); if (!vistos[k]) { vistos[k] = 1; totes.push([t, b]); } } });
    barreja(totes);
    var llista = [];
    while (llista.length < mestre.total) llista = llista.concat(barreja(totes.slice()));
    llista = llista.slice(0, mestre.total);
    mostra('mestre-joc');
    mj = { preguntes: llista.map(function (x) { return creaPregunta(x, ['resultat', 'resultat', 'factor']); }), i: 0, revelat: false, pausa: false, interval: null };
    preguntaMestre();
  });

  var CIRC = 2 * Math.PI * 52;
  function preguntaMestre() {
    var p = mj.preguntes[mj.i];
    mj.revelat = false; mj.pausa = false; mj.resta = mestre.segons; mj.darrer = performance.now();
    $('#mestre-num').textContent = 'Pregunta ' + (mj.i + 1) + ' de ' + mj.preguntes.length;
    var en = $('#mestre-enunciat');
    en.innerHTML = enunciatHTML(p);
    en.setAttribute('aria-label', enunciatParlat(p));
    $('#mestre-accio').textContent = '👀 Mostra la resposta';
    $('#mestre-pausa').textContent = '⏸ Pausa';
    $('#mestre-pausa').disabled = false;
    pintaAnella();
    clearInterval(mj.interval);
    mj.interval = setInterval(tickMestre, 100);
  }
  function pintaAnella() {
    var frac = Math.max(0, mj.resta / mestre.segons);
    var an = $('#mestre-anella');
    an.style.strokeDasharray = CIRC;
    an.style.strokeDashoffset = CIRC * (1 - frac);
    an.setAttribute('class', 'anella-temps' + (frac < 0.25 ? ' poc' : frac < 0.5 ? ' mig' : ''));
    $('#mestre-segons').textContent = Math.max(0, Math.ceil(mj.resta));
  }
  function tickMestre() {
    if (!mj || mj.revelat) return;
    var ara = performance.now();
    if (!mj.pausa) {
      var abans = Math.ceil(mj.resta);
      mj.resta -= (ara - mj.darrer) / 1000;
      var despres = Math.ceil(mj.resta);
      if (despres !== abans && despres <= 3 && despres > 0) so.tic();
      pintaAnella();
      if (mj.resta <= 0) { so.temps(); revelaMestre(); }
    }
    mj.darrer = ara;
  }
  function revelaMestre() {
    var p = mj.preguntes[mj.i];
    mj.revelat = true;
    clearInterval(mj.interval);
    var f = $('#mestre-enunciat .forat');
    if (f) { f.textContent = p.resposta; f.classList.add('correcte'); }
    if (mj.resta > 0) so.revela();
    $('#mestre-enunciat').setAttribute('aria-label', 'Resposta: ' + p.a + ' per ' + p.b + ' fa ' + p.res);
    $('#mestre-accio').textContent = mj.i + 1 < mj.preguntes.length ? '▶ Següent' : '🏁 Final';
    $('#mestre-pausa').disabled = true;
  }
  function accioMestre() {
    if (!mj) return;
    if (mj.fi) { $('#mestre-comenca').click(); return; }
    if (!mj.revelat) { revelaMestre(); return; }
    mj.i++;
    if (mj.i < mj.preguntes.length) { so.clic(); preguntaMestre(); return; }
    // Final del repte
    mj.fi = true;
    $('#mestre-enunciat').innerHTML = '🎉 Repte acabat!';
    $('#mestre-enunciat').removeAttribute('aria-label');
    $('#mestre-num').textContent = mj.preguntes.length + ' preguntes';
    $('#mestre-segons').textContent = '★';
    $('#mestre-accio').textContent = '🔁 Un altre repte';
    so.fanfara(); confeti(100);
  }
  function pausaMestre() {
    if (!mj || mj.revelat || mj.fi) return;
    mj.pausa = !mj.pausa;
    $('#mestre-pausa').textContent = mj.pausa ? '▶ Continua' : '⏸ Pausa';
  }
  function aturaMestre() { if (mj) { clearInterval(mj.interval); } }
  $('#mestre-accio').addEventListener('click', accioMestre);
  $('#mestre-pausa').addEventListener('click', pausaMestre);
  $('#mestre-surt').addEventListener('click', function () { surtPantallaCompleta(); mj = null; mostra('mestre'); });
  $('#mestre-pantalla').addEventListener('click', function () {
    var d = document.documentElement;
    if (document.fullscreenElement) surtPantallaCompleta();
    else if (d.requestFullscreen) d.requestFullscreen().catch(function () {});
  });
  function surtPantallaCompleta() { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {}); }

  /* ================= Teclat físic ================= */
  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var k = e.key;
    if (pantallaActual === 'joc' && joc && !joc.bloquejat) {
      var p = joc.preguntes[joc.i];
      if (p.tipus === 'resultat' || p.tipus === 'factor') {
        if (/^[0-9]$/.test(k)) { tecla(k); e.preventDefault(); }
        else if (k === 'Backspace') { tecla('esborra'); e.preventDefault(); }
        else if (k === 'Enter') { tecla('ok'); e.preventDefault(); }
      } else if (p.tipus === 'opcions' && /^[1-4]$/.test(k)) {
        var b = $$('#zona-opcions .btn')[+k - 1]; if (b) b.click();
      } else if (p.tipus === 'vf') {
        if (k === 'v' || k === 'V') $('#zona-vf [data-vf="1"]').click();
        if (k === 'm' || k === 'M') $('#zona-vf [data-vf="0"]').click();
      }
    } else if (pantallaActual === 'joc' && joc && joc.bloquejat && (k === 'Enter' || k === ' ')) {
      e.preventDefault(); seguent();
    } else if (pantallaActual === 'mestre-joc') {
      if (k === ' ' || k === 'Enter' || k === 'ArrowRight') {
        if (document.activeElement && document.activeElement.tagName === 'BUTTON' && k !== 'ArrowRight' && document.activeElement.id !== 'mestre-accio') return;
        e.preventDefault(); accioMestre();
      } else if (k === 'p' || k === 'P') pausaMestre();
      else if (k === 'Escape' && !document.fullscreenElement) $('#mestre-surt').click();
    }
  });

  /* ================= Inici ================= */
  actualitzaBotoSo();
  actualitzaComptadors();
  // Accés directe per enllaç: #mapa, #opcions, #mestre o #nivell-3
  var h = (location.hash || '').slice(1);
  if (/^nivell-(10|[1-9]|mix)$/.test(h)) { var nv = h.split('-')[1]; comencaNivell(nv === 'mix' ? 'mix' : +nv); }
  else if (['mapa', 'opcions', 'mestre'].indexOf(h) >= 0) mostra(h);
})();
