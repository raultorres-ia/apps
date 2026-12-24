// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · qué tecla o qué botón se enseña para cada acción, y la pantalla «Controles» (cambiar las teclas).
// Las ayudas llevan fichas ([salto], [geiser]…) y aquí se cambian por la tecla de ahora o por el botón del mando.
'use strict';
const sinPunto = t => String(t).replace(/\.$/, '');   // «SHIFT IZQ.» al final de una frase no lleva otro punto
// textos del mando y de la pantalla de teclas (docs/DISENO-H4-3.md §12, con las correcciones del 2026-12-18)
const TM = {
  conectado: 'Mando conectado', desconectado: 'Mando desconectado', fuera: 'Se ha desconectado el mando.', fueraQue: 'Vuelve a conectarlo o sigue con el teclado.',
  vuelve: 'Mando conectado. Pulsa |[!aceptar]| para seguir.', raro: 'Este mando no se reconoce. Prueba a conectarlo por cable o con otro navegador.', sonido: 'Pulsa una tecla o haz clic para oír el sonido.',
  estado: t => t ? 'Mando conectado: ' + (t === 'ps' ? 'PlayStation' : 'Xbox') : 'Ningún mando conectado',
  sinVibrar: 'Este navegador no deja vibrar al mando.', sinMando: 'Se nota con el mando conectado.',
  elige: 'Elige una tecla para cambiarla.', pulsa: a => `Pulsa la tecla nueva para ${a}. Esc cancela.`, puesta: (a, t) => `${a}: ${sinPunto(t)}.`,
  cambio: (t, b, t2) => `${t} era de ${b}: ahora ${b} usa ${sinPunto(t2)}.`, unica: (t, b) => `${t} es la única tecla de ${b}. Cámbiala allí primero.`,
  necesita: 'Cada acción necesita una tecla.', sinSegunda: a => `${a} ya no tiene segunda tecla.`, fabrica: 'Teclas de fábrica.', deshecho: 'Cambio deshecho.',
  esc: 'Esc es la pausa y sirve para cancelar. Elige otra.', enter: 'Enter sirve para aceptar y saltar escenas. Elige otra.', tab: 'Tab sirve para moverse por los menús. Elige otra.',
  ctrl: 'Ctrl, Alt y la tecla de Windows se usan en los atajos del navegador. Elige otra.', sistema: 'Esa tecla la usa el navegador o el sistema. Elige otra.',
  lateral: 'El botón lateral trasero sirve para volver atrás. Elige otro.',
  multimedia: 'Las teclas del navegador y las multimedia hacen otras cosas en el ordenador. Elige otra.',
  nuevas: 'Hay acciones nuevas. Revisa las marcadas.',
};
const Controles = {
  // nombre corto (avisos y ayudas) y etiqueta larga (fila de la pantalla)
  CORTO: { equipo: 'Equipo', beber: 'Beber', habilidades: 'Habilidades', planeo: 'Planeo', desvio: 'Desvío', tiempoBala: 'Tiempo bala', moto: 'Galerna, bancos y tiendas', vista: 'Cambiar de vista', alante: 'Adelante', atras: 'Atrás', izquierda: 'Izquierda', derecha: 'Derecha', salto: 'Saltar', esprint: 'Esprint', picado: 'Bajar', golpe: 'Golpe ligero o remate', fuerte: 'Golpe fuerte', esquiva: 'Contracorriente', surtidor: 'Surtidor', intercambia: 'Intercambio', geiser: 'Géiser', remolino: 'Remolino', rompiente: 'Rompiente', haz: 'Haz', mapa: 'Mapa', pausa: 'Pausa', poderes: 'Poderes' },
  // en la pausa no cabe todo con el texto al 150 %: el aire va en la pestaña Combos y en Opciones › Controles
  PAUSA: { beber: 'Beber agua de azahar', planeo: 'En el aire, pulsa para planear y otra vez para dejarlo', desvio: 'Desviar justo al recibir el golpe (mando: RB o LB + B)', tiempoBala: 'Tiempo bala con la barra llena', moto: 'Galerna, banco o tienda', vista: 'Cambiar de vista', salto: 'Dos toques desde el suelo o mantén para la ola', esprint: 'Esprint. En vuelo libre, Bruma (mando: LB + L3)',
    picado: 'Agacharse, deslizarse, picar o bucear', fuerte: 'Golpe fuerte, lanzador o remate', haz: 'Fijar o marcar el objetivo' },
  LARGO: { equipo: 'Abrir el equipo: armas, ropa, y pintura y estela de la Galerna', beber: 'Beber agua de azahar para recuperar vida. Se compra en la tienda del Vergel', habilidades: 'Abrir Habilidades', planeo: 'En el aire, pulsa para planear y otra vez para dejarlo; con mando, L3 en el aire (también lo dejas al aterrizar, en el agua, con el Géiser o con el doble salto)', desvio: 'Desviar al impacto. Menos margen en rojos cuerpo a cuerpo. Con mando, RB o LB + B, en el suelo, el aire, el agua y la pared', tiempoBala: 'Con la barra llena, ralentiza a todos durante 4 s', moto: 'Llamar a la Galerna desde la carretera, subir, bajar, sentarse en el andén o mirar una tienda', vista: 'Cambiar de vista: primera persona, cerca, media y lejos', alante: 'Adelante', atras: 'Atrás', izquierda: 'Izquierda', derecha: 'Derecha', mirar: 'Mirar alrededor', salto: 'Doble salto con dos toques desde el suelo. Mantén para la ola, que lo anula', esprint: 'Esprint. En el aire, un toque da Bruma fuera de combate. Con mando, L3 en el suelo y LB + L3 en el aire para la Bruma', picado: 'Bajar (agacharse en tierra, deslizarse si vas corriendo, picado en el aire y hundirse en el agua)', golpe: 'Golpe ligero o remate; mientras te deslizas, Siega. Agachada, acércate de lado o por detrás sin que te vean', fuerte: 'Golpe fuerte (mantener para lanzar; en el aire, rematar)', esquiva: 'Contracorriente (esquiva)', surtidor: 'Surtidor (mantener)', intercambia: 'Intercambiar las armas', poderes: 'Poderes (mantener)', geiser: 'Géiser', remolino: 'Remolino', rompiente: 'Rompiente (la ola gigante)', haz: 'Fijar una máquina (otra vez, soltar) o marcar el objetivo. Con mando, R3 o cruceta arriba', mapa: 'Mapa y habilidades', pausa: 'Pausa', escena: 'Saltar la escena' },
  GRUPOS: [['Moverse', ['alante', 'atras', 'izquierda', 'derecha', 'mirar', 'vista', 'salto', 'esprint', 'planeo', 'picado']], ['Pelea', ['golpe', 'fuerte', 'esquiva', 'desvio', 'tiempoBala', 'surtidor', 'intercambia', 'beber']], ['Poderes', ['poderes', 'geiser', 'remolino', 'rompiente']], ['Ciudad', ['moto', 'haz', 'mapa', 'habilidades', 'equipo', 'pausa', 'escena']]],
  // Una pareja representa un acorde. La Rompiente siempre usa LB y el botón del Surtidor.
  BOTON: { equipo: [4, 9], beber: [4, 12], habilidades: [4, 8], planeo: 10, desvio: 5, tiempoBala: [4, 5], moto: 13, acelerar: 7, frenar: 6, salto: 0, esquiva: 1, golpe: 2, escena: 2, fuerte: 3, surtidor: BOTON_SURTIDOR, picado: 6, esprint: 10, mapa: 8, pausa: 9, haz: 11, vista: 14, intercambia: 15, poderes: 4, geiser: [4, 3], remolino: [4, 2], rompiente: [4, BOTON_SURTIDOR], aceptar: 0, volver: 1 },
  TABLA: {
    Space: 'ESPACIO', ShiftLeft: 'SHIFT IZQ.', ShiftRight: 'SHIFT DER.', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Semicolon: 'Ñ', Quote: '´', Backquote: 'º',
    IntlBackslash: '<', BracketLeft: '`', BracketRight: '+', Backslash: 'Ç', Minus: "'", Equal: '¡', Comma: ',', Period: '.', Slash: '-', Insert: 'INSERT', Home: 'INICIO', End: 'FIN',
    PageUp: 'RE PÁG', PageDown: 'AV PÁG', Raton0: 'CLIC IZQ.', Raton1: 'CLIC CENTRAL', Raton2: 'CLIC DER.', Raton4: 'LAT. DEL.', RuedaArriba: 'RUEDA ↑', RuedaAbajo: 'RUEDA ↓', Escape: 'ESC', Enter: 'ENTER',
  },
  LECTOR: { Raton0: 'el clic izquierdo', Raton1: 'el clic central', Raton2: 'el clic derecho', Raton4: 'el botón lateral delantero', RuedaArriba: 'la rueda hacia arriba', RuedaAbajo: 'la rueda hacia abajo' },
  vistas: Object.create(null), disposicion: null, espera: null, antes: null, _c: Object.create(null),

  empieza() {
    try { if (navigator.keyboard && navigator.keyboard.getLayoutMap) navigator.keyboard.getLayoutMap().then(m => { this.disposicion = m; this._c = Object.create(null); Interfaz.repinta(); }, () => {}); } catch (e) { /* sin disposición: vale la tabla */ }
    const L = $('teclas-lista');
    L.addEventListener('click', e => { const b = e.target.closest('.ranura'); if (b && performance.now() - (this.tRaton || 0) > 400) this.pide(b); });
    $('btn-teclas-fabrica').addEventListener('click', () => this._cambia(() => { Opciones.teclas = tecladoFabrica(); }, TM.fabrica, true));
    $('btn-teclas-deshacer').addEventListener('click', () => { if (!this.antes) return; const a = this.antes; this._cambia(() => { Opciones.teclas = a; }, TM.deshecho, false); });
    // ratón en espera: un botón dentro de la casilla se queda; fuera, cancela
    document.addEventListener('mousedown', e => {
      if (!this.espera) return; const b = this.espera.b;
      if (!b.contains(e.target)) { this.cancela(); return; }
      e.preventDefault(); e.stopPropagation(); this.tRaton = performance.now();
      if (e.button === 3) { this.di(TM.lateral); return; }
      if (RATON[e.button]) this.pon(RATON[e.button]);
    }, true);
    document.addEventListener('contextmenu', e => { if (this.espera || e.target.closest && e.target.closest('.ranura')) e.preventDefault(); });
    document.addEventListener('mouseup', e => { if (this.espera && (e.button === 3 || e.button === 4)) e.preventDefault(); }, true);
    // la rueda con una casilla en espera la asigna (dentro de la casilla)
    document.addEventListener('wheel', e => { if (!this.espera || !this.espera.b.contains(e.target) || !e.deltaY) return; e.preventDefault(); this.pon(e.deltaY > 0 ? 'RuedaAbajo' : 'RuedaArriba'); }, { passive: false, capture: true });
  },

  // ---- nombres
  nombre(c) {
    if (!c) return '—';
    const v = this.vistas[c]; if (v) return v;
    if (this.TABLA[c]) return this.TABLA[c];
    if (this.disposicion) { const k = this.disposicion.get(c); if (k && k.trim()) return k.toUpperCase(); }
    let m = /^(Key|Digit)(.)$/.exec(c); if (m) return m[2]; m = /^Numpad(.+)$/.exec(c); if (m) return 'NUM ' + m[1];
    return c.toUpperCase();
  },
  lector(c) { return this.LECTOR[c] || 'la tecla ' + this.nombre(c); },
  // la tecla vista con event.key se recuerda (vale para cualquier distribución)
  ve(e) { if (e.key && e.key.length === 1 && e.key !== ' ' && !e.shiftKey && !e.ctrlKey && !e.altKey && !e.metaKey && /^(Key|Digit|Semicolon|Quote|Backquote|IntlBackslash|Bracket|Backslash|Minus|Equal|Comma|Period|Slash)/.test(e.code)) { const k = e.key.toUpperCase(); if (this.vistas[e.code] !== k) { this.vistas[e.code] = k; this._c = Object.create(null); } } },

  // ---- fichas: HTML de la tecla de ahora o del botón del mando
  ficha(a) {
    const m = a[0] === '!' || Entrada.dispositivo === 'mando'; if (a[0] === '!') a = a.slice(1);      // «[!aceptar]»: siempre el botón del mando
    const k = (m ? Mando.tipo() : 'k') + a, c = this._c[k];
    return c !== undefined ? c : this._c[k] = m ? this._boton(a) : this._tecla(a);
  },
  _span(t, l, cl) { return `<span class="${cl || 'tecla'}" role="img" aria-label="${l}">${t}</span>`; },
  _tecla(a) {
    if (a === 'acelerar') a = 'alante'; if (a === 'frenar') a = 'atras';
    const T = Opciones.teclas;
    if (a === 'dirigir') { const t = ['izquierda', 'derecha'].map(q => this.nombre(T[q][0])); return this._span(t.join(' '), 'las teclas ' + t.join(' y ')); }
    if (a === 'mover') { const t = ['alante', 'izquierda', 'atras', 'derecha'].map(q => this.nombre(T[q][0])); return this._span(t[0] + ' ' + t[1] + ' ' + t[2] + ' ' + t[3], 'las teclas ' + t.join(', ')); }
    if (a === 'escena' || a === 'aceptar') return this._span('ENTER', 'la tecla Enter');
    if (a === 'volver') return this._span('ESC', 'la tecla Esc');
    if (a === 'pausa') return this._span('ESC o ' + this.nombre(T.pausa[0]), 'la tecla Esc o ' + this.lector(T.pausa[0]));
    if (a === 'mirar') return this._span('RATÓN', 'el ratón');
    if (a === 'poderes') return this._span('Q · E · F', 'las teclas Q, E y F');
    const c = T[a] ? T[a][0] : null; return this._span(this.nombre(c), this.lector(c));
  },
  _boton(a) {
    if (a === 'dirigir') return this.palanca('L', '↔', ' a los lados');
    if (a === 'mover' || a === 'alante' || a === 'atras' || a === 'izquierda' || a === 'derecha') return this.palanca('L', { alante: '↑', atras: '↓', izquierda: '←', derecha: '→' }[a] || '', { alante: ' hacia delante', atras: ' hacia atrás', izquierda: ' a la izquierda', derecha: ' a la derecha' }[a] || '');
    if (a === 'mirar') return this.palanca('R', '', '');
    const b = this.BOTON[a];
    if (Array.isArray(b)) { const q = g => this.glifo(g).replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true"'); return `<span class="acorde" role="img" aria-label="${this.nombreBoton(b[0])} más ${this.nombreBoton(b[1])}">${q(b[0])}<span aria-hidden="true">+</span>${q(b[1])}</span>`; }
    return this.glifo(b);
  },
  palanca(l, f, d) { return `<span class="boton palanca" role="img" aria-label="la palanca ${l === 'L' ? 'izquierda' : 'derecha'}${d}"><svg viewBox="0 0 20 20" aria-hidden="true"><use href="#m-palanca"/><text x="10" y="13.6">${l}</text></svg>${f ? `<b aria-hidden="true">${f}</b>` : ''}</span>`; },
  // nombres para el lector de pantalla
  nombreBoton(i) {
    const ps = Mando.tipo() === 'ps', X = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'Ver', 'Menú'], P = ['equis', 'círculo', 'cuadrado', 'triángulo', 'L1', 'R1', 'L2', 'R2', 'Create', 'Options'];
    if (i === 10) return 'la pulsación de la palanca izquierda';
    if (i === 11) return 'la pulsación de la palanca derecha';
    if (i >= 12 && i < 16) return 'la cruceta ' + ['arriba', 'abajo', 'a la izquierda', 'a la derecha'][i - 12];
    return (i === 6 || i === 7 ? 'el gatillo ' : 'el botón ') + (ps ? P : X)[i];
  },
  glifo(i) {
    const ps = Mando.tipo() === 'ps', l = this.nombreBoton(i), s = (cl, t) => `<span class="boton ${cl}" role="img" aria-label="${l}">${t}</span>`, u = (id, vb) => `<svg viewBox="${vb || '0 0 20 20'}" aria-hidden="true"><use href="#${id}"/></svg>`;
    if (i < 4) return s('cara', ps ? u(['m-cruz', 'm-circulo', 'm-cuadrado', 'm-triangulo'][i]) : 'ABXY'[i]);
    if (i < 6) return s('bumper', ps ? 'L1R1'.substr((i - 4) * 2, 2) : i === 4 ? 'LB' : 'RB');
    if (i < 8) return s('gatillo', ps ? (i === 6 ? 'L2' : 'R2') : i === 6 ? 'LT' : 'RT');
    if (i === 10 || i === 11) return s('cara', i === 10 ? 'L3' : 'R3');
    if (i < 10) return s('central', u(i === 9 ? 'm-menu' : ps ? 'm-create' : 'm-ver'));
    return s('cruceta', u('m-cruceta')).replace('</svg>', `<path d="${['M8 1.5h4v6H8z', 'M8 12.5h4v6H8z', 'M1.5 8h6v4h-6z', 'M12.5 8h6v4h-6z'][i - 12] || ''}" fill="currentColor"/></svg>`);
  },
  // el texto de una ayuda con fichas, en un elemento. Cada ficha va en un <span class="tecla-ficha">: «ficha» es la tarjeta de las
  // pantallas (.ficha en estilo.css) y en la pestaña Combos montaba unas teclas encima de otras
  pinta(e, txt) { e.textContent = ''; for (const t of txt.split('|')) { if (t[0] === '[') { const q = document.createElement('span'); q.className = 'tecla-ficha'; q.innerHTML = this.ficha(t.slice(1, -1)); e.append(q); } else if (t) e.append(t); } },
  olvida() { this._c = Object.create(null); },

  // ---- pantalla «Controles»
  abre() { this.antes = null; this._marcadas = Opciones.teclasNuevas.slice(); this.di(this._marcadas.length ? TM.nuevas : TM.elige); this.lista(); if (this._marcadas.length) { Opciones.teclasNuevas = []; Guardado.opciones(); } const b = $('teclas-lista').querySelector('.ranura'); if (b) b.focus({ preventScroll: true }); },
  cierra() { this.cancela(true); this.antes = null; this._marcadas = []; $('btn-teclas-deshacer').hidden = true; },
  di(t) { $('teclas-aviso').textContent = t; },
  lista() {
    const T = Opciones.teclas, marcadas = this._marcadas || [], f = document.activeElement, foco = f && f.classList.contains('ranura') ? f.dataset.a + f.dataset.col : '';
    const casilla = (a, k, col) => { const c = T[a][k], n = this.CORTO[a]; return `<span class="celda"><small>${col ? 'Segunda tecla' : 'Tecla'}</small><button type="button" class="ranura" data-a="${a}" data-k="${k}" data-col="${col}" aria-label="${n}: ${c ? this.lector(c) : 'sin segunda tecla'}">${c ? this._span(this.nombre(c), '', 'tecla') : '<span class="tecla vacia">—</span>'}</button></span>`; };
    const fija = (t, col) => `<span class="celda"><small>${col ? 'Segunda tecla' : 'Tecla'}</small><span class="fija">${t}</span></span>`, nada = col => `<span class="celda vacia-celda"><small>${col ? 'Segunda tecla' : 'Tecla'}</small></span>`;
    let h = '<div class="fila-tecla cabeza" aria-hidden="true"><span></span><span class="sobre">Tecla</span><span class="sobre">Segunda tecla</span><span class="sobre">Mando</span></div>';
    for (const [g, l] of this.GRUPOS) {
      h += `<fieldset class="grupo"><legend>${g}</legend>`;
      for (const a of l) {
        const c0 = a === 'mirar' ? fija('RATÓN', 0) : a === 'pausa' ? fija('ESC', 0) : a === 'escena' ? fija('ENTER', 0) : a === 'poderes' ? nada(0) : casilla(a, 0, 0);
        const c1 = a === 'mirar' || a === 'escena' || a === 'poderes' ? nada(1) : a === 'pausa' ? casilla(a, 0, 1) : casilla(a, 1, 1);
        const nueva = marcadas.includes(a) ? '<span class="punto-nueva" role="img" aria-label="acción nueva">●</span> ' : '';
        h += `<div class="fila-tecla"><span class="fila-nombre">${nueva}${this.LARGO[a]}${Poderes.tiene(a) ? '' : ' · ' + PODERES.get(a).cuando}</span>${c0}${c1}<span class="celda"><small>Mando</small><span class="fija-mando">${this._boton(a)}</span></span></div>`;
      }
      h += '</fieldset>';
    }
    h += '<p class="nota-teclas"><small>Con una máquina fijada, cambia de objetivo con la palanca derecha a un lado, con Tab o moviendo el ratón con fuerza.</small></p>';
    $('teclas-lista').innerHTML = h.replace(/aria-label=""/g, 'aria-hidden="true"');
    if (foco) { const b = $('teclas-lista').querySelector(`.ranura[data-a="${foco.slice(0, -1)}"][data-col="${foco.slice(-1)}"]`); if (b) b.focus({ preventScroll: true }); }
  },
  pide(b) {
    if (this.espera) this.cancela(true);
    const a = b.dataset.a; this.espera = { a, k: +b.dataset.k, b };
    b.classList.add('espera'); b.innerHTML = '<span class="tecla">Pulsa una tecla…</span>'; b.setAttribute('aria-label', this.CORTO[a] + ': esperando una tecla');
    this.di(TM.pulsa(this.CORTO[a]));
  },
  cancela(callada) { const q = this.espera; if (!q) return; this.espera = null; this.lista(); if (!callada) this.di(TM.elige); },
  // una tecla con la casilla en espera (keydown): se queda, se rechaza con su porqué o cancela
  tecla(e) {
    e.preventDefault(); e.stopPropagation(); if (e.repeat) return;
    const c = e.code;
    if (c === 'Escape') { this.cancela(); return; }
    if (e.ctrlKey || e.altKey || e.metaKey || /^(Control|Alt|Meta|OS)/.test(c)) { this.di(TM.ctrl); return; }
    if (c === 'Enter' || c === 'NumpadEnter') { this.di(TM.enter); return; }
    if (c === 'Tab') { this.di(TM.tab); return; }
    if (c === 'Backspace' || c === 'Delete') {
      const q = this.espera; if (!q.k) { this.di(TM.necesita); return; }
      this.antes = null; this._cambia(() => { Opciones.teclas[q.a][1] = null; }, TM.sinSegunda(this.CORTO[q.a]), false); return;
    }
    if (/^(Browser|Media|Audio|Launch)/.test(c)) { this.di(TM.multimedia); return; }
    if (!Guardado.vale(c)) { this.di(TM.sistema); return; }
    this.ve(e); this.pon(c);
  },
  // pone la tecla en la casilla en espera; si es de otra acción, se intercambian
  pon(c) {
    const q = this.espera, T = Opciones.teclas, a = q.a, k = q.k, cur = T[a][k], N = this.CORTO;
    if (T[a][0] === c || T[a][1] === c) { this.espera = null; this.lista(); this.di(TM.puesta(N[a], this.nombre(c))); return; }
    let b = null, kb = 0; for (const x in T) for (let i = 0; i < 2; i++) if (T[x][i] === c) { b = x; kb = i; }
    if (!b) { this._cambia(() => { T[a][k] = c; }, TM.puesta(N[a], this.nombre(c)), false); return; }
    if (cur === null && kb === 0 && T[b][1] === null) { this.espera = null; this.lista(); this.di(TM.unica(this.nombre(c), N[b])); return; }
    this._cambia(() => { const t = Opciones.teclas; if (cur === null && kb === 0) t[b] = [t[b][1], null]; else t[b][kb] = cur; t[a][k] = c; }, () => TM.cambio(this.nombre(c), N[b], this.nombre(Opciones.teclas[b][kb === 0 && cur === null ? 0 : kb])), true);
  },
  _cambia(f, txt, deshace) {
    const copia = {}; for (const x in Opciones.teclas) copia[x] = Opciones.teclas[x].slice();
    this.espera = null; f(); Guardado.opciones(); Entrada.rehace(); this.olvida(); this.lista(); Interfaz.repinta();
    this.antes = deshace ? copia : null; $('btn-teclas-deshacer').hidden = !deshace; this.di(typeof txt === 'function' ? txt() : txt);
  },
};
