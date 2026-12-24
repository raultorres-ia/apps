// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · idioma. El juego se escribe en castellano y aquí se traduce lo que sale en pantalla, sin tocar el resto del código:
// un observador mira los textos (y los aria-label, title y placeholder) que entran en la página y, con el inglés puesto, los cambia
// por su traducción. El diccionario está en js/idioma-en.js, que escribe idioma/construye.py a partir de idioma/es-en.json.
// Tres maneras de traducir, por orden: el texto entero; una plantilla con huecos («Carta {0} de {1}»); y, si no, los trozos conocidos.
// Lo que se dibuja en el lienzo (rótulos de neón, nombres de tiendas) no pasa por aquí y se queda como está.
'use strict';
const L_ES = 'A-Za-zÁÉÍÓÚÜÑáéíóúüñ', EMPIEZA_LETRA = new RegExp('^[' + L_ES + ']');
const Idioma = {
  actual: 'es', CLAVE: 'ninthwave.idioma', ATR: ['aria-label', 'title', 'placeholder'],
  D: new Map(), P: [], T: [], cache: new Map(), orig: new WeakMap(), puesto: new WeakMap(), atr: new WeakMap(), obs: null,
  empieza() {
    // sin una página de verdad (las pruebas sin navegador) no hace nada: el juego sigue en castellano
    if (typeof MutationObserver === 'undefined' || typeof document === 'undefined' || !document.createTreeWalker || typeof NodeFilter === 'undefined') return;
    this._carga();
    try { if (localStorage.getItem(this.CLAVE) === 'en') this.actual = 'en'; } catch (e) {}
    this.obs = new MutationObserver(l => { for (const m of l) {
      if (m.type === 'characterData') this._texto(m.target);
      else if (m.type === 'attributes') this._atributo(m.target, m.attributeName);
      else for (const n of m.addedNodes) this._rama(n);
    } });
    this.obs.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: this.ATR });
    this._rama(document.documentElement); document.documentElement.lang = this.actual;
    this._opcion();
  },
  // el diccionario, en memoria. Aparte de la página, para poder probarlo sin navegador
  _carga() {
    const E = typeof IDIOMA_EN !== 'undefined' ? IDIOMA_EN : { exactos: {}, plantillas: [] };
    for (const k in E.exactos) this.D.set(k, E.exactos[k]);
    this.P = E.plantillas.map(([f, r]) => [new RegExp('^' + f + '$'), r]);
    // trozos: las claves con letras, de más larga a más corta, para los textos que el juego arma pegando pedazos
    const cortos = new Map(E.trozos || []);
    this.T = [...new Set([...this.D.keys(), ...cortos.keys()])].filter(k => cortos.has(k) || k.length >= 4 && /[a-záéíóúñ]{3}/i.test(k) && this.D.get(k) !== k).sort((a, b) => b.length - a.length)
      .map(k => [k, cortos.get(k) ?? this.D.get(k), null]);
  },
  // traduce una cadena, conservando los espacios de los lados
  t(s) {
    if (this.actual !== 'en' || !s) return s;
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s), k = m[2]; if (!k || !/[A-Za-zÁÉÍÓÚÑáéíóúñ]{2}/.test(k)) return s;
    let r = this.D.get(k);
    if (r === undefined) { r = this.cache.get(k); if (r === undefined) { r = this._arma(k); if (this.cache.size > 4000) this.cache.clear(); this.cache.set(k, r); } }
    return r === k ? s : m[1] + r + m[3];
  },
  _plantilla(k) { for (const [f, r] of this.P) if (f.test(k)) return k.replace(f, (...a) => r.replace(/\{(\d+)\}/g, (_, i) => this.t(a[+i + 1]) ?? '')); },
  _arma(k) {
    let r = this._plantilla(k); if (r !== undefined) return r;
    // «Grado 1 de 5 · Quedan 3 máquinas»: cada parte que se conoce entera, antes de ir por trozos
    r = k.includes(' · ') ? k.split(' · ').map(q => this.D.get(q) ?? this._plantilla(q) ?? q).join(' · ') : k;
    // «includes» descarta casi todos sin tocar una expresión regular, y cada una se crea la primera vez que hace falta
    for (const t of this.T) if (r.includes(t[0])) r = r.replace(t[2] || (t[2] = new RegExp((EMPIEZA_LETRA.test(t[0]) ? '(^|[^' + L_ES + '])' : '()') + t[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?![' + L_ES + '])', 'g')), (_, a) => a + t[1]);
    return r.replace(/(\d) de (?=\d)/g, '$1 of ');      // los contadores: «3 de 8»
  },
  _fuera(e) { for (; e; e = e.parentElement) { const n = e.nodeName; if (n === 'SCRIPT' || n === 'STYLE' || e.dataset && e.dataset.fijo !== undefined) return true; } return false; },
  _texto(n) {
    const v = n.nodeValue; if (this.puesto.get(n) === v) return;       // es el que hemos puesto nosotros
    if (this._fuera(n.parentElement)) return;
    this.orig.set(n, v);
    if (this.actual === 'en') { const r = this.t(v); if (r !== v) { this.puesto.set(n, r); n.nodeValue = r; } else this.puesto.delete(n); }
  },
  _atributo(e, a) {
    const v = e.getAttribute(a); if (v === null) return; let o = this.atr.get(e); if (!o) this.atr.set(e, o = {});
    if (o[a] && o[a][1] === v) return; if (this._fuera(e)) return;
    o[a] = [v, v]; if (this.actual === 'en') { const r = this.t(v); if (r !== v) { o[a][1] = r; e.setAttribute(a, r); } }
  },
  _rama(n) {
    if (n.nodeType === 3) { this._texto(n); return; } if (n.nodeType !== 1) return;
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let q = w.currentNode;
    while (q) { if (q.nodeType === 3) this._texto(q); else for (const a of this.ATR) if (q.hasAttribute(a)) this._atributo(q, a); q = w.nextNode(); }
  },
  // cambia de idioma: devuelve cada texto a su castellano y, si toca, lo vuelve a traducir
  pon(id) {
    if (!this.obs) return;
    id = id === 'en' ? 'en' : 'es'; this.actual = id; try { localStorage.setItem(this.CLAVE, id); } catch (e) {}
    const w = document.createTreeWalker(document.documentElement, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let q = w.currentNode;
    while (q) {
      if (q.nodeType === 3) { const o = this.orig.get(q); if (o !== undefined && this.puesto.get(q) === q.nodeValue) { this.puesto.delete(q); q.nodeValue = o; } this.puesto.delete(q); this._texto(q); }
      else { const o = this.atr.get(q); if (o) for (const a in o) { if (q.getAttribute(a) === o[a][1]) q.setAttribute(a, o[a][0]); delete o[a]; } for (const a of this.ATR) if (q.hasAttribute(a)) this._atributo(q, a); }
      q = w.nextNode();
    }
    this.obs.takeRecords(); document.documentElement.lang = id; const e = document.getElementById('op-ingles'); if (e) e.checked = id === 'en';
  },
  // el interruptor de Opciones. Su rótulo va en los dos idiomas y no se traduce (data-fijo)
  _opcion() {
    const pon = () => {
      const m = document.getElementById('op-minimapa'), ancla = m && m.closest('.campo'); if (!ancla || document.getElementById('op-ingles')) return !!ancla;
      const d = document.createElement('div'); d.className = 'campo'; d.dataset.fijo = '';
      d.innerHTML = '<label for="op-ingles">English<small>El juego, en inglés · Game text in English</small></label><input type="checkbox" role="switch" class="interruptor" id="op-ingles">';
      ancla.before(d); const e = document.getElementById('op-ingles'); e.checked = this.actual === 'en'; e.addEventListener('change', () => this.pon(e.checked ? 'en' : 'es')); return true;
    };
    if (!pon()) addEventListener('load', pon);
  },
};
try { Idioma.empieza(); } catch (e) { Idioma.actual = 'es'; if (typeof console !== 'undefined') console.warn('Idioma: ' + e.message); }
