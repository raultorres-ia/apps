/*
 * Generador de fitxes de càlcul
 * © 2026 Raül Torres Cobos · Codi: AGPL v3 · Continguts: CC BY-SA 4.0
 * Sense dependències externes. Funciona obrint index.html amb doble clic.
 */
'use strict';
(function () {
  const $ = (s) => document.querySelector(s);
  const CLAU = 'fitxesCalcul.v1';
  const PER_DEFECTE = {
    titol: 'Practiquem el càlcul', nomData: true, solucionari: true, op: 'suma',
    xifres1: 2, xifres2: 2, portar: 'indif', residu: 'exacta', nombre: 12,
    format: 'columna', problemes: 0, llavor: ''
  };
  const OPS = ['suma', 'resta', 'mult', 'div'];

  /* ---------- Atzar reproduïble (llavor) ---------- */
  function xmur3(str) {
    let h = 1779033703 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
      h = (h << 13) | (h >>> 19);
    }
    return function () {
      h = Math.imul(h ^ (h >>> 16), 2246822507);
      h = Math.imul(h ^ (h >>> 13), 3266489909);
      return (h ^= h >>> 16) >>> 0;
    };
  }
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function creaAtzar(text) {
    const f = mulberry32(xmur3(text)());
    const int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
    return {
      f, int,
      tria: (arr) => arr[Math.floor(f() * arr.length)],
      barreja: (arr) => { const c = arr.slice(); for (let i = c.length - 1; i > 0; i--) { const j = int(0, i); [c[i], c[j]] = [c[j], c[i]]; } return c; }
    };
  }
  function llavorNova() {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let s = '';
    const r = new Uint32Array(6);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(r);
    else for (let i = 0; i < 6; i++) r[i] = Math.floor(Math.random() * 1e9);
    for (let i = 0; i < 6; i++) s += abc[r[i] % abc.length];
    return s;
  }

  /* ---------- Comprovacions de «portar» ---------- */
  const xifresDe = (n) => String(n).split('').reverse().map(Number); // unitats primer

  function portaSuma(nums) {
    const xs = nums.map(xifresDe);
    const llarg = Math.max(...xs.map((x) => x.length));
    let c = 0;
    for (let i = 0; i < llarg; i++) {
      let s = c;
      xs.forEach((x) => { s += x[i] || 0; });
      if (s >= 10) return true;
      c = 0;
    }
    return false;
  }
  function portaResta(a, b) {
    const A = xifresDe(a), B = xifresDe(b);
    for (let i = 0; i < A.length; i++) if (A[i] < (B[i] || 0)) return true;
    return false;
  }
  function portaMult(a, b) {
    const A = xifresDe(a), B = xifresDe(b);
    for (const bj of B) for (const ai of A) if (ai * bj >= 10) return true;
    if (B.length > 1) return portaSuma(B.map((bj, j) => a * bj * Math.pow(10, j)));
    return false;
  }
  function porta(op, a, b) {
    if (op === 'suma') return portaSuma([a, b]);
    if (op === 'resta') return portaResta(a, b);
    if (op === 'mult') return portaMult(a, b);
    return false;
  }

  /* ---------- Generació de nombres ---------- */
  function nombreDe(r, n, min, maxXifra) {
    const mx = maxXifra == null ? 9 : maxXifra;
    let v = r.int(1, mx);
    for (let i = 1; i < n; i++) v = v * 10 + r.int(0, mx);
    return Math.max(v, Math.min(min, Math.pow(10, n) - 1));
  }
  function sumaSensePortar(r, n1, n2, min) {
    for (let t = 0; t < 60; t++) {
      const llarg = Math.max(n1, n2);
      let a = 0, b = 0, p = 1;
      for (let i = 0; i < llarg; i++) {
        const teA = i < n1, teB = i < n2;
        const minA = teA && i === n1 - 1 ? 1 : 0, minB = teB && i === n2 - 1 ? 1 : 0;
        let da = 0, db = 0;
        if (teA && teB) { da = r.int(minA, 9 - minB); db = r.int(minB, 9 - da); }
        else if (teA) da = r.int(minA, 9);
        else db = r.int(minB, 9);
        a += da * p; b += db * p; p *= 10;
      }
      if (a >= min && b >= min) return [a, b];
    }
    return null;
  }
  function restaSensePortar(r, n1, n2, min) {
    for (let t = 0; t < 60; t++) {
      let a = 0, b = 0, p = 1;
      for (let i = 0; i < n1; i++) {
        const minA = i === n1 - 1 ? 1 : 0;
        let da, db = 0;
        if (i < n2) {
          const minB = i === n2 - 1 ? 1 : 0;
          da = r.int(Math.max(minA, minB), 9);
          db = r.int(minB, da);
        } else da = r.int(minA, 9);
        a += da * p; b += db * p; p *= 10;
      }
      if (b >= min && a > b) return [a, b];
    }
    return null;
  }

  // Torna {a, b, forcat}. «forcat» indica que no s'ha pogut complir l'opció de portar.
  function generaOperacio(r, op, n1, n2, portar, min) {
    if (op === 'resta' && n2 > n1) n2 = n1;
    let darrer = null;
    for (let t = 0; t < 500; t++) {
      let ab = null;
      if (portar === 'sense' && op === 'suma') ab = sumaSensePortar(r, n1, n2, min);
      else if (portar === 'sense' && op === 'resta') ab = restaSensePortar(r, n1, n2, min);
      else if (portar === 'sense' && op === 'mult') ab = [nombreDe(r, n1, min, 4), nombreDe(r, n2, min, 3)];
      else ab = [nombreDe(r, n1, min), nombreDe(r, n2, min)];
      if (!ab) continue;
      const [a, b] = ab;
      if (op === 'resta' && b >= a) continue;
      darrer = ab;
      const p = porta(op, a, b);
      if (portar === 'indif' || (portar === 'amb' && p) || (portar === 'sense' && !p)) return { a, b, forcat: false };
    }
    if (!darrer) { const a = Math.max(nombreDe(r, n1, min), 3); darrer = [a, op === 'resta' ? Math.max(1, a - 2) : 2]; }
    return { a: darrer[0], b: darrer[1], forcat: true };
  }

  function generaDivisio(r, n1, n2, residu) {
    if (n2 > n1) n2 = n1;
    const lo = n1 === 1 ? 1 : Math.pow(10, n1 - 1), hi = Math.pow(10, n1) - 1;
    for (let t = 0; t < 400; t++) {
      const d = r.int(n2 === 1 ? 2 : Math.pow(10, n2 - 1), Math.pow(10, n2) - 1);
      const ambResidu = residu === 'residu' ? true : residu === 'exacta' ? false : r.f() < 0.5;
      const qmin = Math.max(2, Math.ceil(lo / d));
      const qmax = Math.floor((hi - (ambResidu ? 1 : 0)) / d);
      if (qmin > qmax) continue;
      const q = r.int(qmin, qmax);
      let res = 0;
      if (ambResidu) {
        const maxR = Math.min(d - 1, hi - d * q);
        if (maxR < 1) continue;
        res = r.int(1, maxR);
      }
      const a = d * q + res;
      if (a < lo || a > hi) continue;
      return { a, b: d, q, r: res, forcat: false };
    }
    return { a: 12, b: 3, q: 4, r: 0, forcat: true };
  }

  function resultat(e) {
    if (e.op === 'suma') return e.a + e.b;
    if (e.op === 'resta') return e.a - e.b;
    if (e.op === 'mult') return e.a * e.b;
    return e.q;
  }

  /* ---------- Problemes contextualitzats (sense noms de persones) ---------- */
  const PROBLEMES = {
    suma: [
      { t: 'A la biblioteca de l\'aula hi ha {a} llibres i n\'arriben {b} més. Quants llibres hi ha ara?', u: 'llibres' },
      { t: 'Un forn ha fet {a} croissants al matí i {b} a la tarda. Quants croissants ha fet en total?', u: 'croissants' },
      { t: 'En una capsa hi ha {a} botons vermells i {b} botons blaus. Quants botons hi ha en total?', u: 'botons' },
      { t: 'Un tren porta {a} passatgers i a la parada següent en pugen {b}. Quants passatgers porta ara?', u: 'passatgers' },
      { t: 'En un hort s\'han plantat {a} enciams i {b} tomaqueres. Quantes plantes s\'han plantat en total?', u: 'plantes' },
      { t: 'Un parc té {a} arbres i aquest any se n\'hi planten {b} més. Quants arbres hi haurà?', u: 'arbres' }
    ],
    resta: [
      { t: 'Una papereria tenia {a} quaderns i n\'ha venut {b}. Quants quaderns li queden?', u: 'quaderns' },
      { t: 'Un llibre té {a} pàgines i ja n\'hem llegit {b}. Quantes pàgines falten per llegir?', u: 'pàgines' },
      { t: 'En un aparcament hi caben {a} cotxes i ara n\'hi ha {b}. Quantes places queden lliures?', u: 'places' },
      { t: 'Una granja tenia {a} ous i n\'ha fet servir {b} per fer coques. Quants ous queden?', u: 'ous' },
      { t: 'Un trencaclosques té {a} peces i ja n\'hem col·locat {b}. Quantes peces falten?', u: 'peces' },
      { t: 'En un pot hi havia {a} caramels i se n\'han repartit {b}. Quants caramels queden al pot?', u: 'caramels' }
    ],
    mult: [
      { t: 'Una botiga té {b} paquets de galetes i cada paquet porta {a} galetes. Quantes galetes hi ha en total?', u: 'galetes' },
      { t: 'Un teatre té {a} butaques a cada fila i hi ha {b} files. Quantes butaques hi ha en total?', u: 'butaques' },
      { t: 'Cada caixa conté {a} clips i tenim {b} caixes. Quants clips tenim en total?', u: 'clips' },
      { t: 'Un pagès posa {a} taronges a cada cistella i omple {b} cistelles. Quantes taronges hi ha posat?', u: 'taronges' },
      { t: 'Una ampolla d\'aigua costa {a} cèntims. Quant costen {b} ampolles?', u: 'cèntims' },
      { t: 'Una bobina té {a} metres de fil. Quants metres hi ha en {b} bobines iguals?', u: 'metres' }
    ],
    div: [
      { t: 'Tenim {a} cromos i els repartim a parts iguals en {b} sobres. Quants cromos hi haurà a cada sobre?', u: 'cromos a cada sobre', s: 'Quants cromos sobraran?' },
      { t: 'Una fruiteria vol posar {a} prunes en bosses de {b}. Quantes bosses podrà omplir?', u: 'bosses', s: 'Quantes prunes sobraran?' },
      { t: 'Hem de repartir {a} llapis a parts iguals entre {b} taules. Quants llapis tocaran a cada taula?', u: 'llapis a cada taula', s: 'Quants llapis sobraran?' },
      { t: 'Una pastisseria ha fet {a} galetes i les posa en safates de {b}. Quantes safates podrà omplir?', u: 'safates', s: 'Quantes galetes sobraran?' },
      { t: 'Una biblioteca col·loca {a} llibres en {b} prestatges amb la mateixa quantitat. Quants llibres hi haurà a cada prestatge?', u: 'llibres a cada prestatge', s: 'Quants llibres sobraran?' }
    ]
  };

  /* ---------- Estat i opcions ---------- */
  const form = $('#opcions');
  let pestanya = 'fitxa';

  function llegeixFormulari() {
    const v = (n) => form.elements[n];
    return {
      titol: v('titol').value.trim(),
      nomData: v('nomData').checked,
      solucionari: v('solucionari').checked,
      op: form.querySelector('input[name="op"]:checked').value,
      xifres1: parseInt(v('xifres1').value, 10),
      xifres2: parseInt(v('xifres2').value, 10),
      portar: v('portar').value,
      residu: v('residu').value,
      nombre: parseInt(v('nombre').value, 10),
      format: form.querySelector('input[name="format"]:checked').value,
      problemes: parseInt(v('problemes').value, 10),
      llavor: v('llavor').value.trim().toUpperCase() || 'A'
    };
  }
  function escriuFormulari(e) {
    const v = (n) => form.elements[n];
    v('titol').value = e.titol;
    v('nomData').checked = !!e.nomData;
    v('solucionari').checked = !!e.solucionari;
    const op = form.querySelector('input[name="op"][value="' + e.op + '"]'); if (op) op.checked = true;
    v('xifres1').value = String(e.xifres1);
    v('xifres2').value = String(e.xifres2);
    v('portar').value = e.portar;
    v('residu').value = e.residu;
    v('nombre').value = String(e.nombre);
    const f = form.querySelector('input[name="format"][value="' + e.format + '"]'); if (f) f.checked = true;
    v('problemes').value = String(e.problemes);
    v('llavor').value = e.llavor;
  }
  function neteja(e) {
    const o = Object.assign({}, PER_DEFECTE);
    const enter = (x, lo, hi, def) => { const n = parseInt(x, 10); return isNaN(n) ? def : Math.min(hi, Math.max(lo, n)); };
    if (typeof e.titol === 'string') o.titol = e.titol.slice(0, 70);
    if (e.nomData != null) o.nomData = e.nomData === true || e.nomData === '1' || e.nomData === 'true';
    if (e.solucionari != null) o.solucionari = e.solucionari === true || e.solucionari === '1' || e.solucionari === 'true';
    if (['suma', 'resta', 'mult', 'div', 'mix'].includes(e.op)) o.op = e.op;
    o.xifres1 = enter(e.xifres1, 1, 5, o.xifres1);
    o.xifres2 = enter(e.xifres2, 1, 4, o.xifres2);
    if (['indif', 'sense', 'amb'].includes(e.portar)) o.portar = e.portar;
    if (['exacta', 'residu', 'indif'].includes(e.residu)) o.residu = e.residu;
    o.nombre = enter(e.nombre, 2, 40, o.nombre);
    if (['columna', 'horitzontal'].includes(e.format)) o.format = e.format;
    o.problemes = enter(e.problemes, 0, 8, o.problemes);
    if (typeof e.llavor === 'string') o.llavor = e.llavor.replace(/[^A-Za-z0-9-]/g, '').slice(0, 24).toUpperCase();
    return o;
  }
  function deEnllac() {
    if (!location.hash || location.hash.length < 2) return null;
    try {
      const p = new URLSearchParams(location.hash.slice(1));
      const o = {};
      p.forEach((val, k) => { o[k] = val; });
      return o;
    } catch (err) { return null; }
  }
  function aEnllac(e) {
    const p = new URLSearchParams();
    Object.keys(PER_DEFECTE).forEach((k) => {
      const val = e[k];
      p.set(k, typeof val === 'boolean' ? (val ? '1' : '0') : String(val));
    });
    try { history.replaceState(null, '', '#' + p.toString()); } catch (err) { /* file:// en alguns navegadors */ }
  }
  function llegeixDesat() {
    try { const t = localStorage.getItem(CLAU); return t ? JSON.parse(t) : null; } catch (err) { return null; }
  }
  function desa(e) {
    try {
      if ($('#recordar').checked) localStorage.setItem(CLAU, JSON.stringify(e));
    } catch (err) { /* sense emmagatzematge */ }
  }

  /* ---------- Generació de la fitxa ---------- */
  function generaFitxa(e) {
    const r = creaAtzar([e.llavor, e.op, e.xifres1, e.xifres2, e.portar, e.residu, e.nombre, e.problemes].join('|'));
    const avisos = new Set();
    let n1 = e.xifres1, n2 = e.xifres2;

    const llistaOps = [];
    if (e.op === 'mix') {
      while (llistaOps.length < e.nombre) llistaOps.push(...r.barreja(OPS));
      llistaOps.length = e.nombre;
    } else for (let i = 0; i < e.nombre; i++) llistaOps.push(e.op);

    if ((e.op === 'resta' || e.op === 'div' || e.op === 'mix') && n2 > n1) {
      avisos.add(e.op === 'div'
        ? 'El divisor no pot tenir més xifres que el dividend: s\'han ajustat.'
        : 'A les restes, el 2n nombre no pot tenir més xifres que el 1r: s\'han ajustat.');
    }

    const vistos = new Set();
    const fes = (op, min) => {
      let ex;
      for (let t = 0; t < 30; t++) {
        if (op === 'div') {
          const d = generaDivisio(r, n1, Math.min(n2, n1), e.residu);
          ex = { op, a: d.a, b: d.b, q: d.q, r: d.r, forcat: d.forcat };
        } else {
          const g = generaOperacio(r, op, n1, n2, e.portar, min);
          ex = { op, a: g.a, b: g.b, forcat: g.forcat };
        }
        if (ex.op === 'div' && (ex.a < min || ex.b < min)) continue;
        const clau = op + ex.a + '_' + ex.b;
        if (!vistos.has(clau)) { vistos.add(clau); break; }
      }
      ex.res = resultat(ex);
      ex.ambResidu = ex.op === 'div' && e.residu !== 'exacta';
      if (ex.forcat && op !== 'div') {
        avisos.add(e.portar === 'amb'
          ? 'Amb tan poques xifres no sempre es pot portar: algunes operacions no porten.'
          : 'Amb aquestes xifres no sempre es pot evitar portar: algunes operacions porten.');
      }
      return ex;
    };

    const exercicis = llistaOps.map((op) => fes(op, 1));

    const problemes = [];
    const usades = new Set();
    for (let i = 0; i < e.problemes; i++) {
      const op = e.op === 'mix' ? OPS[i % 4] : e.op;
      const ex = fes(op, 2);
      let idx, t = 0;
      do { idx = r.int(0, PROBLEMES[op].length - 1); t++; } while (usades.has(op + idx) && t < 20);
      usades.add(op + idx);
      problemes.push(Object.assign(ex, { plantilla: PROBLEMES[op][idx] }));
    }
    return { exercicis, problemes, avisos: Array.from(avisos) };
  }

  /* ---------- Dibuix ---------- */
  const SIGNE = { suma: '+', resta: '−', mult: '×', div: ':' };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function vertical(ex, sol) {
    if (ex.op === 'div') return galera(ex, sol);
    const files = [];
    files.push('<div class="v-fila">' + ex.a + '</div>');
    files.push('<div class="v-fila"><span class="v-signe" aria-hidden="true">' + SIGNE[ex.op] + '</span>' + ex.b + '</div>');
    files.push('<div class="v-linia"></div>');
    const nB = String(ex.b).length;
    if (ex.op === 'mult' && nB > 1) {
      const B = xifresDe(ex.b);
      B.forEach((bj, j) => {
        const txt = sol ? String(ex.a * bj) + '<span class="fantasma">' + '0'.repeat(j) + '</span>' : '&nbsp;';
        files.push('<div class="v-fila v-resp">' + txt + '</div>');
      });
      files.push('<div class="v-linia"></div>');
    }
    files.push('<div class="v-fila v-resp">' + (sol ? '<strong>' + ex.res + '</strong>' : '&nbsp;') + '</div>');
    const etiqueta = ex.a + ' ' + nomOp(ex.op) + ' ' + ex.b + (sol ? ' = ' + ex.res : '');
    return '<div class="vertical" role="img" aria-label="' + esc(etiqueta) + '">' + files.join('') + '</div>';
  }
  function galera(ex, sol) {
    const linies = Math.max(2, String(ex.a).length);
    const treball = sol
      ? '<div class="g-treball g-sol">residu <strong>' + ex.r + '</strong></div>'
      : '<div class="g-treball" style="--linies:' + linies + '"></div>';
    const etiqueta = ex.a + ' dividit entre ' + ex.b + (sol ? ' = ' + ex.q + ', residu ' + ex.r : '');
    return '<div class="galera" role="img" aria-label="' + esc(etiqueta) + '">' +
      '<div class="g-dividend">' + ex.a + '</div>' +
      '<div class="g-divisor">' + ex.b + '</div>' +
      treball +
      '<div class="g-quocient">' + (sol ? '<strong>' + ex.q + '</strong>' : '&nbsp;') + '</div>' +
      '</div>';
  }
  function nomOp(op) { return { suma: 'més', resta: 'menys', mult: 'per', div: 'dividit entre' }[op]; }
  function horitzontal(ex, sol) {
    let resp;
    if (sol) {
      resp = '<strong>' + ex.res + '</strong>' + (ex.ambResidu ? ' <span class="h-residu">residu <strong>' + ex.r + '</strong></span>' : '');
    } else {
      resp = '<span class="h-buit"></span>' + (ex.ambResidu ? ' <span class="h-residu">residu <span class="h-buit curt"></span></span>' : '');
    }
    return '<div class="horitzontal"><span class="h-expr">' + ex.a + ' ' + SIGNE[ex.op] + ' ' + ex.b + ' =</span> ' + resp + '</div>';
  }
  function expressio(ex) {
    let s = ex.a + ' ' + SIGNE[ex.op] + ' ' + ex.b + ' = ' + ex.res;
    if (ex.op === 'div' && ex.r) s += ', residu ' + ex.r;
    return s;
  }
  function respostaProblema(p) {
    let s = p.res + ' ' + p.plantilla.u;
    if (p.op === 'div' && p.r) s += p.r === 1 ? ' (en sobra 1)' : ' (en sobren ' + p.r + ')';
    return s;
  }
  function textProblema(p) {
    let t = p.plantilla.t.replace('{a}', p.a).replace('{b}', p.b);
    if (p.op === 'div' && p.ambResidu) t += ' ' + p.plantilla.s;
    return t;
  }

  function columnes(e, exercicis) {
    const llarg = Math.max(...exercicis.map((x) => String(x.op === 'mult' ? x.res : x.a).length));
    if (e.format === 'horitzontal') return (llarg <= 3 && !exercicis.some((x) => x.ambResidu)) ? 3 : 2;
    if (e.op === 'div' || e.op === 'mix') return llarg >= 5 ? 2 : 3;
    if (e.op === 'mult') return llarg >= 6 ? 3 : 4;
    return llarg >= 5 ? 3 : 4;
  }

  const CONSIGNA = {
    suma: 'Resol les sumes.', resta: 'Resol les restes.', mult: 'Resol les multiplicacions.',
    div: 'Resol les divisions.', mix: 'Resol les operacions. Fixa\'t bé en el signe!'
  };

  function full(e, dades, sol) {
    const titol = esc(e.titol || 'Fitxa de càlcul');
    const cols = columnes(e, dades.exercicis);
    let h = '<article class="full' + (sol ? ' full-sol' : '') + '" aria-label="' + (sol ? 'Solucionari' : 'Fitxa') + '">';
    h += '<header class="f-cap">';
    h += '<div class="f-titol"><span class="f-icona" aria-hidden="true">' + (sol ? '✓' : SIGNE_TITOL[e.op]) + '</span><h2>' + (sol ? 'Solucionari · ' : '') + titol + '</h2></div>';
    if (e.nomData && !sol) {
      h += '<div class="f-nomdata"><div class="f-camp f-nom">Nom:<span></span></div><div class="f-camp f-data">Data:<span></span></div></div>';
    }
    h += '</header>';
    if (dades.exercicis.length) {
      h += '<p class="f-consigna">' + esc(CONSIGNA[e.op]) + '</p>';
      h += '<ol class="f-exercicis cols-' + cols + ' fmt-' + e.format + (sol ? ' compacte' : '') + '">';
      dades.exercicis.forEach((ex) => {
        h += '<li class="f-ex">' + (e.format === 'columna' ? vertical(ex, sol) : horitzontal(ex, sol)) + '</li>';
      });
      h += '</ol>';
    }
    if (dades.problemes.length) {
      h += '<section class="f-problemes"><h3>Problemes</h3><ol>';
      dades.problemes.forEach((p) => {
        h += '<li class="f-prob"><p>' + esc(textProblema(p)) + '</p>';
        if (sol) {
          h += '<p class="f-sol-prob"><span>Operació: <strong>' + esc(expressio(p)) + '</strong></span><span>Resposta: <strong>' + esc(respostaProblema(p)) + '</strong></span></p>';
        } else {
          h += '<div class="f-resol"><div class="f-caixa"><span>Operació</span></div><div class="f-resposta">Resposta:<span></span></div></div>';
        }
        h += '</li>';
      });
      h += '</ol></section>';
    }
    h += '<footer class="f-peu"><span>Llavor: <b>' + esc(e.llavor) + '</b></span><span>' + (sol ? 'Solucionari' : 'Fitxa de càlcul') + '</span></footer>';
    h += '</article>';
    return h;
  }
  const SIGNE_TITOL = { suma: '+', resta: '−', mult: '×', div: '÷', mix: '±' };

  /* ---------- Interfície ---------- */
  const fulls = $('#fulls');
  function actualitzaControls(e) {
    const esDiv = e.op === 'div';
    $('#portar').disabled = esDiv;
    $('#campPortar').classList.toggle('desactivat', esDiv);
    $('#campResidu').hidden = !(e.op === 'div' || e.op === 'mix');
    const etq = {
      mult: ['Xifres del 1r factor', 'Xifres del 2n factor'],
      div: ['Xifres del dividend', 'Xifres del divisor']
    }[e.op] || ['Xifres del 1r nombre', 'Xifres del 2n nombre'];
    $('#etqX1').textContent = etq[0];
    $('#etqX2').textContent = etq[1];
    $('#sortidaN').textContent = e.nombre;
    $('#sortidaP').textContent = e.problemes;
  }

  function dibuixa() {
    const e = llegeixFormulari();
    actualitzaControls(e);
    const dades = generaFitxa(e);
    fulls.innerHTML = full(e, dades, false) + full(e, dades, true);
    const [fFitxa, fSol] = fulls.children;
    fFitxa.classList.toggle('amaga-pantalla', pestanya !== 'fitxa');
    fSol.classList.toggle('amaga-pantalla', pestanya !== 'sol');
    fSol.classList.toggle('no-imprimir', !e.solucionari);
    $('#avisOpcions').textContent = dades.avisos.join(' ');
    aEnllac(e);
    desa(e);
    ajustaZoom();
  }

  function ajustaZoom() {
    const disp = fulls.clientWidth - 2;
    const base = 794; // 210 mm a 96 ppp
    const projeccio = document.body.classList.contains('projeccio');
    let z = disp / base;
    if (!projeccio) z = Math.min(1, z);
    z = Math.max(0.3, Math.min(z, 2.2));
    fulls.querySelectorAll('.full').forEach((f) => { f.style.zoom = z.toFixed(3); });
  }

  function triaPestanya(quina) {
    pestanya = quina;
    $('#pestFitxa').setAttribute('aria-selected', String(quina === 'fitxa'));
    $('#pestSol').setAttribute('aria-selected', String(quina === 'sol'));
    $('#pestFitxa').tabIndex = quina === 'fitxa' ? 0 : -1;
    $('#pestSol').tabIndex = quina === 'sol' ? 0 : -1;
    fulls.setAttribute('aria-labelledby', quina === 'fitxa' ? 'pestFitxa' : 'pestSol');
    const [fFitxa, fSol] = fulls.children;
    if (fFitxa) fFitxa.classList.toggle('amaga-pantalla', quina !== 'fitxa');
    if (fSol) fSol.classList.toggle('amaga-pantalla', quina !== 'sol');
  }

  function projeccio(activa) {
    document.body.classList.toggle('projeccio', activa);
    $('#botoProjectar').setAttribute('aria-pressed', String(activa));
    ajustaZoom();
    if (activa) $('#botoSortir').focus(); else $('#botoProjectar').focus();
  }

  /* ---------- Inici ---------- */
  const desat = llegeixDesat();
  const enllac = deEnllac();
  const inicial = neteja(Object.assign({}, desat || {}, enllac || {}));
  if (!inicial.llavor) inicial.llavor = llavorNova();
  escriuFormulari(inicial);
  $('#recordar').checked = !!desat;

  form.addEventListener('input', (ev) => { if (ev.target.id !== 'recordar') dibuixa(); });
  form.addEventListener('change', (ev) => {
    if (ev.target.id === 'recordar') {
      if (ev.target.checked) desa(llegeixFormulari());
      else { try { localStorage.removeItem(CLAU); } catch (err) { /* res */ } }
      return;
    }
    dibuixa();
  });
  form.addEventListener('submit', (ev) => ev.preventDefault());

  $('#botoNova').addEventListener('click', () => { form.elements.llavor.value = llavorNova(); dibuixa(); });
  $('#botoImprimir').addEventListener('click', () => window.print());
  $('#botoProjectar').addEventListener('click', () => projeccio(!document.body.classList.contains('projeccio')));
  $('#botoSortir').addEventListener('click', () => projeccio(false));
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && document.body.classList.contains('projeccio')) projeccio(false);
  });
  $('#botoEsborrar').addEventListener('click', () => {
    try { localStorage.removeItem(CLAU); } catch (err) { /* res */ }
    $('#recordar').checked = false;
    $('#avisOpcions').textContent = 'S\'han esborrat les dades desades en aquest navegador.';
  });

  $('#pestFitxa').addEventListener('click', () => triaPestanya('fitxa'));
  $('#pestSol').addEventListener('click', () => triaPestanya('sol'));
  $('.pestanyes').addEventListener('keydown', (ev) => {
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') {
      const nova = pestanya === 'fitxa' ? 'sol' : 'fitxa';
      triaPestanya(nova);
      $(nova === 'fitxa' ? '#pestFitxa' : '#pestSol').focus();
      ev.preventDefault();
    }
  });

  window.addEventListener('resize', ajustaZoom);
  window.addEventListener('beforeprint', () => fulls.querySelectorAll('.full').forEach((f) => { f.style.zoom = ''; }));
  window.addEventListener('afterprint', ajustaZoom);

  triaPestanya('fitxa');
  dibuixa();

  // Exposat només per a proves automàtiques.
  window.__fitxes = { generaFitxa, porta, neteja };
})();
