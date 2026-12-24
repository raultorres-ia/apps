// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · armas (H5.2, docs/DISENO-H5-2.md §3 y GDD-H5 §5): los dos huecos (ligero, X; fuerte, Y), qué arma va en cada uno,
// el intercambio y el alcance de la hoja de Bajamar. Los números están en CFG.armas; la forma en el cuerpo de Vega, en vera.js.
'use strict';
const ARMAS = {
  patadas: { nombre: 'Patadas', que: 'Ágiles y con giro. Siempre las llevas puestas.', icono: 'M9 6h8l-1 14 12 4c3 1 4 3 4 6v2H8z', cifras: [2, 5, 2, 2] },
  bajamar: { nombre: 'Bajamar', que: 'Rápida y equilibrada. Cuanta más Marea llevas, más lejos corta.', icono: 'M8 33l3-3M10 31l4 2-2-4M13 28C20 18 27 11 34 6c-3 8-9 15-18 24', cifras: [3, 4, 4, 3] },
  una: { nombre: 'Uña', que: 'Lenta y pesada. Cada golpe hace temblar el suelo.', icono: 'M9 34l14-14M20 10c4 0 9 3 10 9-4-2-7-2-9 0-2-2-2-6-1-9ZM17 13c-3 2-5 6-4 10 2-3 5-4 8-3', cifras: [5, 2, 3, 5] },
};
const ARMAS_PISTA = [
  ['bajamar', 'Activa los tres mareógrafos de la primera misión'], ['una', 'Completa la segunda misión'],
  ['tanido', 'Recoge la carta de lo alto del Campanario Mudo'], ['palamar', 'Completa el encargo del Invernadero de las Mareas'],
  ['farola', 'Consigue al menos la plata en las cuatro carreras'], ['sargazo', 'Derrota a El Calado en el canal'],
];
// pestaña Combos de la pausa: entrada · nombre · frase
const COMBOS_LISTA = [
  ['[golpe]', 'Remate', 'acércate a la máquina aturdida. El golpe fuerte, el desvío y la esquiva perfecta llenan la escora'],
  ['[golpe]', 'Golpe silencioso', 'agáchate y acércate de lado o por detrás sin que te vea. Vale cualquier arma'],
  ['[golpe]|[golpe]|[golpe]', 'Cadena ligera', 'golpes rápidos del arma ligera'], ['[fuerte]|[fuerte]', 'Cadena fuerte', 'llena la escora. Si queda aturdida, acércate y remata'],
  ['Mientras te deslizas, |[golpe]', 'Siega', 'golpea a las máquinas que tienes delante y corta el deslizamiento'],
  ['[golpe]|[fuerte]', 'Barrido', 'tumba a las pequeñas'], ['[golpe]|[golpe]|[fuerte]', 'Giro', 'golpea a todas las que tienes cerca'],
  ['[golpe]|[golpe]|[golpe]|[fuerte]', 'Golpe propio', 'el remate de cada arma'], ['[golpe]|[golpe]| pausa |[golpe]', 'Estocada larga', 'avanza en línea'],
  ['[fuerte]| pausa |[fuerte]', 'Golpe pesado', 'rompe bloqueos y escora mucho'], ['Mantén |[fuerte]', 'Lanzador', 'sube la máquina al aire'],
  ['En el aire, |[golpe]|[golpe]|[golpe]|[golpe]', 'Cadena aérea', 'cuatro golpes que te sostienen en el aire'],
  ['En el aire, |[fuerte]', 'Remate aéreo', 'la clava contra el suelo'],
  ['En el aire, mantén |[fuerte]', 'Lanzador aéreo', 'la vuelve a lanzar (una vez por salto)'],
  ['Salta y mantén |[salto]', 'Golpe de mar', 'una ola barre por delante y tumba a las máquinas (20 de Marea)'],
  ['En el aire, mantén |[salto]', 'Desplome', 'caes en picado y la onda tumba a las de alrededor (15 de Marea)'], ['[intercambia]', 'Intercambio', 'la cadena sigue con la otra arma'],
];
const HUECO_LIGERO = 0, HUECO_FUERTE = 1;
// Maestría (v20261223y): cada arma cuenta las máquinas que hunde. Con 12, 35 y 70 sube de nivel y pega un 6 % más por nivel.
// Va en la partida (partida.maestria) y se ve en Equipo. Las Boyas de práctica y las piezas quietas no cuentan
const Maestria = {
  UMBRAL: [0, 12, 35, 70], BONO: 0.06,
  bajas(id) { const m = Guardado.partida.maestria; return m && m[id] || 0; },
  nivel(id) { const n = this.bajas(id); let k = 0; while (k < 3 && n >= this.UMBRAL[k + 1]) k++; return k; },
  factor(id) { return 1 + this.BONO * this.nivel(id); },
  suma(id) {
    if (!ARMAS[id]) return; const p = Guardado.partida, m = p.maestria || (p.maestria = {}), antes = this.nivel(id); m[id] = Math.min(9999, (m[id] || 0) + 1);
    const n = this.nivel(id); if (n > antes) { Eventos.emite('maestria', id, n); Eventos.emite('avisa', ARMAS[id].nombre + ' · maestría ' + n, '+' + Math.round(this.BONO * n * 100) + ' % de daño'); }
  },
  carga(q, p) { q.maestria = {}; const o = p.maestria; if (o && typeof o === 'object') for (const id in ARMAS) if (Number.isInteger(o[id]) && o[id] > 0) q.maestria[id] = Math.min(o[id], 9999); },
};
const Armas = {
  // ---- viven en la partida: p.armas, la lista de las que tiene (la misma de la H5.5: 'bajamar', 'una', 'farola'…), y p.huecos,
  //      [ligero, fuerte]. Así se guardan y vuelven a fábrica en Juego.reinicia
  huecos() { return Guardado.partida.huecos; },
  de(h) { return this.huecos()[h] || 'patadas'; },
  tiene(id) { return id === 'patadas' || Guardado.partida.armas.includes(id); },
  // las dos armas cambian de hueco (cruceta derecha, o la rueda); el combo sigue (Combos)
  intercambia() {
    const h = this.huecos(); if (h[0] === h[1]) return false;
    const a = h[0]; h[0] = h[1]; h[1] = a; Eventos.emite('intercambia', h[0], h[1]); return true;
  },
  // pone un arma en un hueco (la pestaña Armas o las escenas); la misma no puede ir en los dos, salvo las patadas
  pon(id, h) {
    if (!ARMAS[id] || !this.tiene(id) || (h !== 0 && h !== 1)) return false;
    const q = this.huecos(); if (id !== 'patadas' && q[1 - h] === id) q[1 - h] = q[h];
    q[h] = id; Eventos.emite('armas', q[0], q[1]); return true;
  },
  // la consigue y, si se dice, la pone en ese hueco
  da(id, h) { const t = Guardado.partida.armas; if (id !== 'patadas' && !t.includes(id)) t.push(id); if (h !== undefined) this.pon(id, h); },
  // alcance del golpe: la de Bajamar crece con la Marea (3,2 m con 30 o menos, 4,0 con 100): GDD-H5 §5.3
  alcance(id, marea = Jugador.marea) {
    const A = CFG.armas; if (id === 'bajamar') return A.hoja.corta + (A.hoja.larga - A.hoja.corta) * suave(marea, A.hoja.desde, A.hoja.hasta);
    return A[id] ? A[id].ligero.alcance : A.patadas.ligero.alcance;
  },
  // hoja visible de Bajamar (§9, punto 1): 1,0 m con Marea 0 y 1,25 con 100; el resto lo pone el filo de marea al golpear
  hoja(marea = Jugador.marea) { const V = CFG.armas.hoja.visible; return V[0] + (V[1] - V[0]) * limita(marea / 100, 0, 1); },
  // ---- guardado: lo que se deduce de lo hecho (también en las partidas de antes) y huecos válidos
  valida(q, p) {
    // La rueda cuenta solo armas que se puedan equipar.
    const hechas = q.hechas, tiene = Array.isArray(p && p.armas) ? p.armas.filter((v, i, l) => typeof v === 'string' && Object.prototype.hasOwnProperty.call(ARMAS, v) && v !== 'patadas' && l.indexOf(v) === i) : [], hu = p && p.huecos;
    // lo que se deduce de lo hecho y no estaba (partida antigua o recargada a mitad de la escena) va también a la casilla que le toca
    const nB = hechas.includes('m1') && !tiene.includes('bajamar'), nU = hechas.includes('m2') && !tiene.includes('una');
    if (nB) tiene.push('bajamar'); if (nU) tiene.push('una');
    const vale = v => v === 'patadas' || ARMAS[v] && tiene.includes(v);
    let h = Array.isArray(hu) && hu.length === 2 && hu.every(vale) && (hu[0] !== hu[1] || hu[0] === 'patadas') ? hu.slice() : null;
    if (!h) h = [tiene.includes('bajamar') ? 'bajamar' : 'patadas', tiene.includes('una') ? 'una' : 'patadas'];
    if (nB && h[0] === 'patadas' && h[1] !== 'bajamar') h[0] = 'bajamar'; if (nU && h[1] === 'patadas' && h[0] !== 'una') h[1] = 'una';
    q.armas = tiene; q.huecos = h;
    q.vistas = Array.isArray(p && p.vistas) ? p.vistas.filter(v => v === 'bajamar' || v === 'una') : [];
  },
};

// ---- Escenas de las armas (§1.13): Bajamar al acabar la M1; la Uña al acabar la M2. 4 s, se saltan con
//      Enter o X y dan lo mismo vistas o saltadas. Aquí viven también las Boyas de práctica, el Rompeolas y los consejos
const COMBO_NOMBRE = { espalda: 'Golpe silencioso', espaldaAire: 'Golpe silencioso', ligero: 'Cadena ligera', fuerte: 'Cadena fuerte', barrido: 'Barrido', giro: 'Giro', propio: 'Golpe propio', estocada: 'Estocada larga', pesado: 'Golpe pesado', lanzador: 'Lanzador', aereo: 'Cadena aérea', remate: 'Remate aéreo', lanzaAire: 'Lanzador aéreo', resaca: 'Tajo de resaca', hunde: 'Remate' };
const ESCENA = {
  bajamar: { hueco: HUECO_LIGERO, radio: 'Esa aguja midió el mar ochenta años. Ahora corta.', sobre: 'Bajamar', titular: 'Katana de marea · golpe ligero' },
  una: { hueco: HUECO_FUERTE, radio: 'Es la uña de un Ancla. Pesa lo suyo, pero lo que pilla debajo no se vuelve a levantar.', sobre: 'Uña', titular: 'Maza pesada · golpe fuerte' },
};
const Escenas = {
  activa: null, t: 0, dura: 4, rompeolas: null, tRompeolas: 0, avisoBlanco: true, consejos: [], tConsejo: 0,
  vistosSigilo: {},
  reinicia() { this.vioBlanco = this.vioRojo = this.vioBala = false; this.vistosSigilo = {}; this.activa = null; this.t = 0; this.rompeolas = null; this.tRompeolas = 0; this.consejos.length = 0; this.tConsejo = 0; this.tPractica = 0; },
  // lo llama Juego.trasSuperar con la misión que se acaba de cerrar
  trasSuperar(M) {
    if (!M) return;
    if (M.id === 'm1' && !Armas.tiene('bajamar')) this.empieza('bajamar');
    else if (M.id === 'm2' && !Armas.tiene('una')) this.empieza('una');
  },
  empieza(id) { this.activa = id; this.t = 0; Juego.escena = true; Juego.saltaEscena = false; Combos.cancela(); if (typeof Vera.fuerza === 'function') Vera.fuerza('coge'); Eventos.emite('escena', true); },
  _fin() {
    const id = this.activa, E = ESCENA[id]; this.activa = null; Juego.escena = Juego.saltaEscena = false; if (typeof Vera.fuerza === 'function') Vera.fuerza(null);
    Armas.da(id, E.hueco); const v = Guardado.partida.vistas; if (!v.includes(id)) v.push(id);
    Eventos.emite('escena', false); Eventos.emite('radio', 'Tano', E.radio); Eventos.emite('avisa', E.sobre, E.titular);
    if (id === 'bajamar') {
      this._practica();
      if (Poderes.tiene('surtidor')) this.consejos.push({ t: (Opciones.surtidorPulsa ? 'Pulsa' : 'Mantén') + '|[surtidor]|para lanzar chorros de espuma', cuando: () => !!Combate.enCombate() }); }
    else { this.consejos.push({ t: 'Cambia las armas con|[intercambia]|, también a mitad del combo', cuando: () => true }); }
    if (Guardado.guarda) Guardado.guarda();
  },
  // tres Boyas de práctica junto al tercer mareógrafo: no cuentan, no dan perlas ni XP, se van a los 90 s o al alejarse 80 m
  _practica() {
    const m = Ciudad.mareografos[2]; if (!m) return; this.tPractica = 0;
    for (let i = 0; i < 3; i++) { const a = i * 2.1; Enemigos.nuevo('boya', m.x + Math.cos(a) * 7, m.y + 2, m.z + Math.sin(a) * 7, { practica: true, zona: 12 }); }

  },
  paso(dt) {
    if (this.activa) { this.t += dt; if (this.t >= this.dura || Juego.saltaEscena) this._fin(); return; }
    const p = Jugador.p;
    this._consejosSigilo();
    // las Boyas de práctica se van solas
    let hay = false; this.tPractica = (this.tPractica || 0) + dt;
    for (const e of Enemigos.lista) if (e.vivo && e.practica && !e.rompeolas) { hay = true; if (this.tPractica > 90 || Math.hypot(e.p.x - p.x, e.p.z - p.z) > 80) { e.vivo = false; Eventos.emite('seva', e); } }
    // el Rompeolas, en la azotea de Tano, siempre que no haya misión
    const s = Ciudad.sitios.tano, dT = Math.hypot(s.x - p.x, s.z - p.z), quiere = !Misiones.id && !Libre.carrera && !Libre.patrulla && !Juego.escena && Armas.tiene('bajamar') && dT < (this.rompeolas ? 90 : 60);   // solo cerca de la azotea
    if (quiere && !this.rompeolas) this.rompeolas = Enemigos.nuevo('boya', s.x - 4, s.y + 1.6, s.z - 4, { rompeolas: true, percibe: true, quieto: true, vida: 1e9, practica: true });
    else if (!quiere && this.rompeolas) { this.rompeolas.vivo = false; this.rompeolas = null; }
    const r = this.rompeolas;
    if (r) {
      if (!Enemigos.lista.includes(r)) this.rompeolas = null;
      else { r.vida = 1e9; if (r.estado === 'avisa' && (this.tRompeolas += dt) > CFG.enemigos.aviso) { r.estado = 'anda'; r.aviso = 0; } else if (r.estado === 'avisa') r.aviso = Math.min(1, this.tRompeolas / CFG.enemigos.aviso);
        if (Combos.fijada !== r && Entrada.tiene('haz') && Math.hypot(r.p.x - p.x, r.p.z - p.z) < 6 && r.estado !== 'avisa' && Entrada.usa('haz')) { this.tRompeolas = 0; r.blanco = this.avisoBlanco = !this.avisoBlanco; Enemigos._avisa(r, r.blanco, CFG.enemigos.aviso); } }
    }
    if (this.tConsejo > 0) this.tConsejo -= dt;
  },
  // rótulo del Rompeolas: el nombre del último combo, si está cerca
  rotulo() { const r = this.rompeolas, p = Jugador.p; if (!r || Math.hypot(r.p.x - p.x, r.p.z - p.z) > 15) return ''; const u = Combos.ultimo; return u && Juego.t - u.t < 4 ? COMBO_NOMBRE[u.tipo] || '' : 'Acércate por la espalda sin que te vea'; },
  _consejosSigilo() {
    for (const e of Enemigos.lista) {
      if (!e.percibe || !e.vivo || e.dist >= 50 || e.entrada > 0) continue;
      const k = Combos.puedeEspalda?.(e) ? 'espalda' : e.alerta;
      if (k === 'combate' || this.vistosSigilo[k]) continue;
      this.vistosSigilo[k] = true;
      const t = k === 'calma' ? (Opciones.agachaAlterna ? 'Pulsa' : 'Mantén') + '|[picado]|para agacharte. Acércate por detrás o de lado y remata con|[golpe]' :
        k === 'sospecha' ? 'Si el ojo se llena de blanco, la máquina sospecha. Si se pone rojo, te ha visto' :
        k === 'busca' ? 'Te busca. Si sigues escondida, perderá el rastro' :
        'Pulsa|[golpe]|sin que te vea. Hundes a las pequeñas y aturdes a las grandes';
      this.consejos.unshift({ t, sigilo: true, cuando: () => true });
    }
  },
  // consejos (lecciones con fichas, sin parar el juego): el primero de la cola cuando toca, 6 s
  consejo(dt) {
    const c = this.consejos[0]; if (!c) return '';
    if (c.sigilo && !Enemigos.lista.some(e => e.percibe && e.vivo && e.dist < 60)) { this.consejos.shift(); return ''; }
    if (!c.cuando()) return ''; c.visto = (c.visto || 0) + dt; if (c.visto > 6) { this.consejos.shift(); return ''; } return c.t;
  },
};
// consejos de la H5.2b, la primera vez de cada sesión: la primera máquina volcada
Eventos.cuando('zozobra', () => { if (Escenas.vioZozobra) return; Escenas.vioZozobra = true; Escenas.consejos.unshift({ t: '¡Aturdida! Acércate y remata con|[golpe]|o|[fuerte]', cuando: () => true }); });
// y el primer aviso blanco que viene a por Vega
Eventos.cuando('amenaza', e => {
  if (e.practica || !Poderes.tiene('desvio')) return;
  if ((e.corta || e.ataque && !e.rojo) && !Escenas.vioBlanco) {
    Escenas.vioBlanco = true;
    Escenas.consejos.unshift({ t: 'Desvía el golpe blanco con|[desvio]|justo al impacto. Luego golpea', cuando: () => true });
  } else if (!Escenas.vioRojo && (e.tipo === 'raya' || e.tipo === 'cizalla' && e.estocada)) {
    Escenas.vioRojo = true;
    Escenas.consejos.unshift({ t: 'Rojo cuerpo a cuerpo. Desvía con|[desvio]|en el último instante', cuando: () => true });
  }
});
Eventos.cuando('balaLista', () => {
  if (Escenas.vioBala) return;
  Escenas.vioBala = true;
  Escenas.consejos.unshift({ t: 'Pulsa|[tiempoBala]|para activar 4 s de tiempo bala', cuando: () => true });
});
