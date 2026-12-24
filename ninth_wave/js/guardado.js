// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · opciones y partida en el navegador. Si localStorage falla o trae algo viejo, se juega igual.
'use strict';
const Opciones = {
  sensibilidad: 1, invertir: false, camaraAuto: true, primeraPersona: false, distanciaCamara: 1, pulsacion: false,
  volumen: 80, musica: 70, efectos: 90, voces: 90,
  movimientoReducido: false, rematesBreves: false, motoFacil: false, agachaAlterna: false, sigiloFacil: false, esquivaFacil: false, lentaLarga: false, surtidorPulsa: false, camaraCombateAuto: false, camaraFijada: true, fijarSolo: false, esprintAlterna: false, avisosLentos: false, comboUno: false, lanzadorFacil: false, ayudaOla: false, mantenerSalto: 0.2, danio: 100, aguaBrillo: true,
  texto: 100, vegaNueva: true, ciudadNeon: true, calidad: 'auto', dificultad: 'marejada',   // dificultad del combate: llana, marejada o temporal (H5.2b)
  teclas: null,                 // acción → [tecla, segunda tecla o null]; ver TECLAS_FABRICA
  versionTeclas: 2,             // 1: la tabla de antes de la H5.2 (se migra al cargar); 2: la de ahora
  teclasNuevas: [],             // acciones que la migración tuvo que poner en un recambio: Controles las marca hasta que se abre
  minimapa: true, minimapaGrande: false, minimapaNorte: false,   // de serie gira con la cámara
  sensMando: 1, intercambiarL3: true, invertirMando: false, vibracion: true, zonaMuerta: 18, botones: 'auto',
};
// Teclas de fábrica (versión 2, H5.2). Esc es siempre la pausa y Enter salta las escenas: no están aquí y no se pueden cambiar.
// «poderes» (LB) es solo de mando: no está aquí, y en el teclado los poderes siguen en Q, E y F.
const TECLAS_FABRICA = {
  alante: ['KeyW', 'ArrowUp'], atras: ['KeyS', 'ArrowDown'], izquierda: ['KeyA', 'ArrowLeft'], derecha: ['KeyD', 'ArrowRight'],
  salto: ['Space', null], esprint: ['ShiftLeft', 'ShiftRight'], picado: ['KeyC', null], golpe: ['Raton0', null], fuerte: ['Raton2', null], esquiva: ['KeyR', null],
  surtidor: ['KeyX', null], intercambia: ['RuedaAbajo', 'RuedaArriba'],
  geiser: ['KeyE', null], remolino: ['KeyQ', null], rompiente: ['KeyF', null], haz: ['KeyV', null], mapa: ['KeyM', null], pausa: ['KeyP', null],
  vista: ['KeyB', null], moto: ['KeyH', null], desvio: ['KeyZ', null], tiempoBala: ['KeyT', null], planeo: ['KeyG', null], habilidades: ['KeyI', null],
  beber: ['Digit1', null], equipo: ['KeyO', null],
};
// la de antes (versión 1), solo para saber al migrar qué acciones no había tocado nadie
const TECLAS_FABRICA_1 = {
  alante: ['KeyW', 'ArrowUp'], atras: ['KeyS', 'ArrowDown'], izquierda: ['KeyA', 'ArrowLeft'], derecha: ['KeyD', 'ArrowRight'],
  salto: ['Space', null], esprint: ['ShiftLeft', 'ShiftRight'], picado: ['KeyC', null], golpe: ['Raton0', null], esquiva: ['Raton2', null],
  geiser: ['KeyE', null], remolino: ['KeyQ', null], rompiente: ['KeyF', null], haz: ['KeyV', null], mapa: ['KeyM', null], pausa: ['KeyP', null],
};
// si la tecla de fábrica de una acción nueva (o la de la esquiva) ya la usa otra, la primera libre de su lista
const TECLAS_RECAMBIO = { equipo: ['KeyO', 'KeyL', 'KeyK', 'KeyU'], beber: ['Digit1', 'Digit3', 'Digit4', 'KeyU', 'KeyJ', 'KeyK'], habilidades: ['KeyI', 'KeyK', 'KeyU'], planeo: ['KeyG', 'KeyU'], desvio: ['KeyZ', 'KeyJ'], tiempoBala: ['KeyT', 'KeyY'], moto: ['KeyH', 'KeyJ', 'KeyK', 'KeyL', 'KeyU', 'KeyI', 'KeyO', 'KeyN', 'Digit5', 'Digit6'], vista: ['KeyB'], fuerte: ['Raton2', 'KeyZ', 'KeyT'], esquiva: ['KeyR', 'KeyZ', 'KeyT', 'KeyB'], surtidor: ['KeyX', 'KeyB', 'KeyT'], intercambia: [['RuedaAbajo', 'RuedaArriba'], ['Digit1', 'Digit2'], ['Digit8', 'Digit9']] };
// y si su lista entera está ocupada (alguien lo cambió todo), la primera libre de estas
const TECLAS_RESERVA = ['Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'KeyN', 'KeyJ', 'KeyK', 'KeyL', 'KeyU', 'KeyI', 'KeyO', 'KeyY', 'Digit0', 'Digit1', 'Digit2', 'Digit8', 'Digit9', ...Array.from({ length: 10 }, (_, n) => 'Numpad' + n)];
// teclas que no se pueden poner: las del navegador, el sistema y los menús
const PROHIBIDA = /^(Escape|Enter|NumpadEnter|Tab|Backspace|Delete|(Control|Alt|Meta|OS)(Left|Right)|ContextMenu|CapsLock|NumLock|ScrollLock|Pause|PrintScreen|F\d+|Raton3|Mando\d+|Unidentified|(Browser|Media|Audio|Launch)\w*|)$/;
// forma de una tecla de verdad (event.code) o de un botón del ratón que se puede usar; lo demás de localStorage no vale
const TECLA_VALE = /^(Key[A-Z]|Digit\d|Numpad(\d|Add|Subtract|Multiply|Divide|Decimal|Comma|Equal)|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Space|Minus|Equal|Bracket(Left|Right)|Backslash|Semicolon|Quote|Backquote|Comma|Period|Slash|Intl(Backslash|Ro|Yen)|Insert|Home|End|PageUp|PageDown|Raton[0-24]|Rueda(Arriba|Abajo)|Lang\d|Convert|NonConvert|KanaMode)$/;
const tecladoFabrica = () => { const r = {}; for (const a in TECLAS_FABRICA) r[a] = TECLAS_FABRICA[a].slice(); return r; };
Opciones.teclas = tecladoFabrica();
// Precios históricos. Solo se descuentan las compras de las partidas v1 a v3.
const MEJORAS = [
  { id: 'ola4', nombre: 'Cuarta ola', que: 'Pasas de 3 a 4 cargas de Espuma.', precio: 10, d: 'M4 26c5-9 11-9 16 0s10 8 16 0M20 6v10M15 11h10' },
  { id: 'sal', nombre: 'Sal en la piel', que: '25 puntos más de vida', precio: 10, d: 'M20 35C8 27 4 20 6 13c3-7 11-6 14 1 3-7 11-8 14-1 2 7-2 14-14 22Z' },
  { id: 'doble', nombre: 'Doble Géiser', que: 'El segundo Géiser en el aire cuesta un 50 % menos.', precio: 15, d: 'M13 35V14M7 20l6-7 6 7M27 35V8M21 14l6-7 6 7' },
  { id: 'roce', nombre: 'Roce largo', que: 'Recarga la Espuma a 18 m de las fachadas', precio: 15, d: 'M6 5v30M34 20H13M20 13l-7 7 7 7' },
  { id: 'ojo', nombre: 'Ojo del Remolino', que: 'El alcance del Remolino pasa de 12 a 18 m.', precio: 20, d: 'M20 20c2-3 7 0 5 4-3 6-13 4-14-4C10 10 22 5 30 12c6 6 4 17-3 22' },
  { id: 'resaca', nombre: 'Resaca', que: 'La esquiva perfecta devuelve 25 de Marea', precio: 20, d: 'M33 12H15a9 9 0 0 0 0 18h16M26 5l7 7-7 7' },
  { id: 'martillo', nombre: 'Martillo de mar', que: 'El golpe en picado y el Desplome levantan una onda de 10 m', precio: 25, d: 'M20 4v19M12 16l8 8 8-8M4 33c6-5 10-5 16 0s10 5 16 0' },
  { id: 'septima', nombre: 'Séptima ola', que: 'Tras 7 de racha, la próxima Rompiente cuesta 50 de Marea en vez de 100.', precio: 35, d: 'M4 32c12 2 15-6 14-14C17 9 27 4 34 12c-6-1-9 3-7 8 2 6 5 10 9 12Z' },
];
const Guardado = {
  clave: 'rompiente', disponible: true, activo: true,
  partida: null,
  nueva() { return { version: 5, progresiva: true, novedades: [], entrega: null, estaciones: [], destino: null, moto: null, vueltaMs: 0, interiores: { perlas: [], vistas: [] }, ensayos: 0, calle: {}, cofres: [], xpCalle: 0, encargos: [], xp: 0, nivel: 1, nodos: [], armas: [], reloj: 0, limpias: [], empezada: false, perlas: [], lugar: null, hechas: [], mision: null, fase: 0, premio: 0, mejoras: [], hora: 0, carreras: {}, patrullas: [], cartas: [], huecos: ['patadas', 'patadas'], vistas: [], rondas: 0, maestria: {}, gatos: [], consejos: [], tiendas: Tiendas.nueva() }; },
  // ---- perlas de sal: las encontradas, las de misiones, carreras y patrullas, menos lo gastado. Las de carreras y patrullas
  // se calculan de lo conseguido y nunca se suman a «premio»: así nada se puede cobrar dos veces
  deCarreras() { const c = this.partida.carreras; let n = 0; for (const id in c) n += c[id].perlas; return n; },
  perlasCalle() { let n = 0; for (const q of ENCUENTROS) n += this.partida.calle[q.id] || 0; return n; },
  ingresos() { const p = this.partida; return p.perlas.length + p.interiores.perlas.length + p.premio + this.perlasCalle() + CFG.calle.perlas * p.cofres.length + this.deCarreras() + CFG.patrullas.perlas * p.patrullas.length + CFG.tiendas.ronda * p.rondas; },
  saldo() { const p = this.partida; return this.ingresos() - p.tiendas.gastado - MEJORAS.reduce((s, m) => s + (p.mejoras.includes(m.id) ? m.precio : 0), 0); },
  tiene(id) { return this.partida.nodos.includes(id); },
  aplica() {
    const j = Jugador;
    j.espumaMax = CFG.espuma.cargas + Number(this.tiene('ola4')) + Number(this.tiene('ola5'));
    j.vidaMax = CFG.vida.total + CFG.habilidades.vida * (Number(this.tiene('sal')) + Number(this.tiene('piel')));
    j.espuma = Math.min(j.espuma, j.espumaMax); j.vida = Math.min(j.vida, j.vidaMax);
  },
  _lee(k) { try { return JSON.parse(localStorage.getItem(this.clave + k)); } catch (e) { this.disponible = false; return null; } },
  _pon(k, v) { if (!this.activo) return false; try { localStorage.setItem(this.clave + k, JSON.stringify(v)); return true; } catch (e) { this.disponible = false; return false; } },
  carga() {
    this.partida = this.nueva();
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) Opciones.movimientoReducido = true;
    if (!this.activo) return;
    const o = this._lee('.opciones');
    if (o && typeof o === 'object') {
      for (const k in Opciones) if (k !== 'teclas' && k !== 'versionTeclas' && typeof o[k] === typeof Opciones[k]) Opciones[k] = o[k];
      if (!Array.isArray(Opciones.teclasNuevas)) Opciones.teclasNuevas = [];
      Opciones.teclasNuevas = Opciones.teclasNuevas.filter(a => TECLAS_FABRICA[a]);
      Opciones.teclas = this._teclas(o.versionTeclas === 2 ? o.teclas : this._migra(o.teclas)); Opciones.versionTeclas = 2;
    }
    Opciones.sensibilidad = limita(Opciones.sensibilidad || 1, 0.2, 3); Opciones.sensMando = limita(Opciones.sensMando || 1, 0.5, 2); Opciones.zonaMuerta = limita(Opciones.zonaMuerta || 18, 10, 35);
    if (![0, 1, 2].includes(Opciones.distanciaCamara)) Opciones.distanciaCamara = 1;
    Opciones.vegaNueva = Opciones.ciudadNeon = true;      // el aspecto de antes ya no se elige (Raül, 2026-12-23): quien lo tuviera guardado pasa al nuevo
    if (!['auto', 'xbox', 'ps'].includes(Opciones.botones)) Opciones.botones = 'auto';
    if (!CFG.dificultad[Opciones.dificultad] || !Object.prototype.hasOwnProperty.call(CFG.dificultad, Opciones.dificultad)) Opciones.dificultad = 'marejada';
    const p = this._lee('.partida');
    // v3 puede ser de la H5.2 (armas y huecos) o de la H5.3 (experiencia); v4, de la H5.5; v5, todo junto. Cada parte lee lo suyo
    if (p && typeof p === 'object' && [1, 2, 3, 4, 5].includes(p.version)) {
      if (Array.isArray(p.perlas)) this.partida.perlas = p.perlas.filter((n, i) => Number.isInteger(n) && n >= 0 && n < 400 && p.perlas.indexOf(n) === i);
      if (p.lugar && ['x', 'y', 'z', 'rumbo'].every(k => Number.isFinite(p.lugar[k]))) this.partida.lugar = p.lugar;
      const q = this.partida, txt = (l, vale) => Array.isArray(l) ? l.filter((v, i) => vale(v) && l.indexOf(v) === i) : [], ent = (v, a, b) => Number.isInteger(v) ? limita(v, a, b) : 0;
      q.estaciones = txt(p.estaciones, id => Ciudad.ESTACIONES.some(e => e.id === id));
      q.destino = Destinos.valida(p.destino);
      q.empezada = !!p.empezada; q.hechas = txt(p.hechas, v => ORDEN.includes(v)); q.mejoras = txt(p.mejoras, v => MEJORAS.some(m => m.id === v));
      q.mision = ORDEN.includes(p.mision) && !q.hechas.includes(p.mision) ? p.mision : null; EncargosJefe.carga(q, p);
      q.fase = q.mision ? ent(p.fase, 0, MISIONES[q.mision].fases.length - 1) : 0;
      // Las partidas anteriores a la j carecen de marca. Conservan las técnicas de la i.
      q.progresiva = p.progresiva === true;
      q.novedades = txt(p.novedades, id => PODERES.has(id) && Poderes.tiene(id, q));
      q.entrega = q.novedades.includes(p.entrega) ? p.entrega : null;
      // carreras, patrullas y cartas: una partida anterior no las trae, y un dato malo se quita sin tirar el resto
      const c = p.carreras && typeof p.carreras === 'object' ? p.carreras : {}; for (const id in CARRERAS) { const v = c[id]; if (v && Number.isFinite(v.ms) && v.ms >= 1 && v.ms <= CFG.carreras.tope * 1000 && (v.perlas === 0 || CFG.carreras.perlas.includes(v.perlas))) q.carreras[id] = { ms: Math.round(v.ms), perlas: v.perlas }; }
      q.patrullas = txt(p.patrullas, v => PATRULLAS.some(a => a.id === v)); q.cartas = txt(p.cartas, v => CARTAS.some(a => a.id === v));
      q.xp = ent(p.xp, 0, 10000000);
      // En v3 el premio antiguo podía venir como bandera, como experiencia o de ambas formas.
      if (p.version === 3 && p.amarra === true) q.xp = Math.max(q.xp, 150);
      for (const a of ENCUENTROS) {
        const n = p.calle?.[a.id];
        if (Number.isInteger(n) && n > 0 && n <= 4) q.calle[a.id] = n;
      }
      q.cofres = txt(p.cofres, v => !!v && ENCUENTROS.some(a => a.cofre === v && q.calle[a.id] >= 2));
      q.xpCalle = ent(p.xpCalle, 0, q.xp);   // subtotal informativo, ya incluido en xp
      q.premio = ent(p.premio, 0, 500); q.hora = ent(p.hora, 0, 7); if (this.saldo() < 0) q.mejoras = [];
      q.reloj = ent(p.reloj, 0, Number.MAX_SAFE_INTEGER);
      Maestria.carga(q, p);
      q.consejos = Array.isArray(p.consejos) ? ['percebe', 'erizo'].filter(id => p.consejos.includes(id)) : [];
      q.gatos = Array.isArray(p.gatos) ? p.gatos.filter((n, i, a) => Number.isInteger(n) && n >= 0 && n < 5000 && a.indexOf(n) === i).slice(0, 999) : [];
      Armas.valida(q, p);         // armas y huecos (H5.2): lo que falte se deduce de lo hecho, también en las partidas de antes
      q.armas = q.armas.filter(v => v !== 'farola');   // la Farola no se fía de lo guardado: Experiencia.carga la da si hay cuatro platas
      Experiencia.carga(q, p);
      Interiores.carga(q, p);
      SalasH56.carga(q, p); Moto.carga(q, p); Tiendas.carga(q, p);
      this.aplica();
    }
  },
  // teclas guardadas: si algo no cuadra (código raro o prohibido, acción sin tecla, una tecla en dos sitios), todas vuelven a fábrica
  vale(c) { return typeof c === 'string' && TECLA_VALE.test(c) && !PROHIBIDA.test(c); },
  _teclas(t) {
    if (!t || typeof t !== 'object') return tecladoFabrica();
    const r = {}, usadas = new Set();
    for (const a in TECLAS_FABRICA) {
      if ((a === 'vista' || a === 'moto' || a === 'desvio' || a === 'tiempoBala' || a === 'planeo' || a === 'habilidades' || a === 'beber' || a === 'equipo') && t[a] === undefined) {
        const c = [...TECLAS_RECAMBIO[a], ...TECLAS_RESERVA, ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => 'Key' + l),
          'Minus', 'Equal'].find(k => !usadas.has(k) && !Object.keys(TECLAS_FABRICA).some(b => Array.isArray(t[b]) && t[b].includes(k)));
        if (c !== TECLAS_FABRICA[a][0] && !Opciones.teclasNuevas.includes(a)) Opciones.teclasNuevas.push(a);
        r[a] = [c, null]; usadas.add(c);
        continue;
      }
      const v = t[a]; if (!Array.isArray(v) || v.length !== 2) return tecladoFabrica();
      const p = v[0], o = v[1] === undefined ? null : v[1];
      if (!this.vale(p) || o !== null && !this.vale(o) || usadas.has(p) || usadas.has(o) || p === o) return tecladoFabrica();
      usadas.add(p); if (o) usadas.add(o); r[a] = [p, o];
    }
    return r;
  },
  // tabla de la versión 1 → 2 (docs/DISENO-H5-2.md §1.2): lo que nadie tocó toma la fábrica nueva, lo elegido se conserva, y las
  // acciones nuevas toman su tecla de fábrica si está libre o la primera libre de TECLAS_RECAMBIO. Si algo no cuadra, _teclas
  // devuelve la fábrica entera, como siempre
  _migra(t) {
    Opciones.teclasNuevas = []; if (!t || typeof t !== 'object') return t;
    const r = {}, usadas = new Set(), nuevas = [], igual = (a, b) => Array.isArray(a) && a.length === 2 && a[0] === b[0] && (a[1] ?? null) === b[1];
    const libre = c => Array.isArray(c) ? !usadas.has(c[0]) && !usadas.has(c[1]) : !usadas.has(c), pon = (a, c) => { r[a] = Array.isArray(c) ? c.slice() : [c, null]; for (const k of r[a]) if (k) usadas.add(k); };
    for (const a in TECLAS_FABRICA_1) if (!igual(t[a], TECLAS_FABRICA_1[a])) { if (!Array.isArray(t[a])) return t; pon(a, t[a]); }      // lo elegido, primero
    for (const a in TECLAS_FABRICA) {
      if (r[a]) continue;
      const lista = TECLAS_RECAMBIO[a] || [TECLAS_FABRICA[a]], f = lista.find(libre) || (a !== 'intercambia' && TECLAS_RECAMBIO[a] ? TECLAS_RESERVA.find(libre) : null);
      if (!f) return t; if (f !== lista[0]) nuevas.push(a);
      pon(a, f);
    }
    Opciones.teclasNuevas = nuevas; return r;
  },
  opciones() { return this._pon('.opciones', Opciones); },
  guarda() {
    if (!this.activo || Guion.fase) return false;
    if (Jugador.modo === 'moto' && Moto.acuatica && !Moto.aire) Moto.anota();
    const ok = this._pon('.partida', this.partida);
    if (!ok && !this.fallo) Eventos.emite('falloGuardado');
    this.fallo = !ok;
    if (ok) this.disponible = true;
    return ok;
  },
  borra() { this.partida = this.nueva(); this.aplica(); if (this.activo) try { localStorage.removeItem(this.clave + '.partida'); } catch (e) { this.disponible = false; } },
};
