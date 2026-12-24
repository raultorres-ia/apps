// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · lo que hay por Marabrava entre misión y misión: carreras de aros, patrullas de Calma y cartas de Ilda.
// Arriba, todos los textos; después, los datos (sitios comprobados en la ciudad de semilla 1907); abajo, la lógica a paso fijo.
// Los tiempos de marca y las distancias están en config.js. El dibujo, en efectos.js (aros) y lugares.js (humo, columnas, sobre).
'use strict';

// ---- textos, todos juntos. Los nombres de cada carrera, patrulla y carta están en los datos de debajo
const TL = {
  perlas: n => n + (n === 1 ? ' perla de sal' : ' perlas de sal'),
  // «1:09,3» a partir de milisegundos, y «1:02» a partir de segundos
  tiempo: ms => { const d = Math.ceil(ms / 100 - 1e-6), s = Math.floor(d / 10); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0') + ',' + d % 10; },
  marca: s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'),
  // carreras
  pista: c => 'Carrera · ' + c.nombre + '. Entra en el círculo',
  nueva: 'Nueva carrera',
  cuenta: ['3', '2', '1', '¡Ya!'],
  aro: (n, de) => 'Aro ' + n + ' de ' + de,
  hasta: (n, s) => n + ' perlas hasta ' + TL.marca(s),
  sinMarca: 'Sin marca: llega a la meta cuando quieras',
  pena: s => '+' + s + ' s',
  enPausa: c => 'Carrera · ' + c.nombre,
  ganada: n => n === 10 ? 'Marca de 10 perlas: la mejor' : n ? 'Marca de ' + n + ' perlas' : 'Sin marca esta vez',
  yaTenias: 'Ya tenías estas perlas',
  mejor: ms => 'Mejor tiempo: ' + TL.tiempo(ms),
  record: 'Nuevo mejor tiempo',
  siguiente: (n, s) => 'Para ' + n + ' perlas: ' + TL.marca(s),
  tarde: 'Se acabó el tiempo',
  tardeQue: 'Puedes repetirla cuando quieras',
  // patrullas
  patrulla: 'Patrulla',
  quedan: n => n === 1 ? 'Queda 1 máquina' : 'Quedan ' + n + ' máquinas',
  vencida: 'Patrulla vencida',
  atras: 'Se ha quedado atrás. Seguirá aquí',
  patrullas: 'Patrullas',
  todas: 'Las 8 patrullas vencidas. El aire está más limpio',
  // cartas
  carta: c => 'Carta de Ilda · ' + c.barrio,
  cartaN: (n, de) => 'Carta ' + n + ' de ' + de,
  cartas: 'Cartas de Ilda',
  cartasTodas: 'Las 6 encontradas',
  leer: c => 'Leer ' + c.titulo,
  // mapa y menú
  resumen: (c, p, k) => ['Carreras ' + c + ' de 40 perlas', 'Patrullas ' + p + ' de 8', 'Cartas ' + k + ' de ' + CARTAS.length],
  completo: 'Carreras, patrullas, cartas y perlas de la ciudad completadas',
  mapaCarreras: n => 'Carreras · ' + n + ' de 40 perlas',
  mapaPatrullas: n => 'Patrullas · ' + n + ' de 8',
  mapaCartas: n => 'Cartas · ' + n + ' de ' + CARTAS.length,
  mapaCiudad: (n, de) => 'Perlas de la ciudad · ' + n + ' de ' + de,
  mapaTiempo: v => TL.tiempo(v.ms) + ' · ' + v.perlas + ' de 10 perlas',
  sinCorrer: 'Sin correr',
  cerrada: 'Se abre más adelante',
};

// ---- carreras. aros: [x, y, z, radio]; franja: altura mínima y máxima en las de paso libre, donde solo cuenta el lado
const _aros = (r, l) => l.map(([x, y, z, R]) => ({ x, y, z, R: R || r, nx: 1, ny: 0, nz: 0, yv: y, hecho: false }));
const CARRERAS = {
  ola: { nombre: 'Vuelta a la Lonja', tras: 'm1', salida: [474, 17.6, -488], marea: 60, franja: [26, 130], aros: _aros(14, [
    [520, 36, -390], [520, 36, -250], [520, 36, -100], [520, 36, 50], [520, 36, 200], [520, 36, 340], [444, 40, 440], [368, 36, 340], [368, 36, 190], [368, 36, 40], [368, 36, -110], [368, 36, -260], [368, 36, -400]]) },
  fachada: { nombre: 'Tres calles arriba', tras: 'm2', salida: [-3, 0.15, 30], marea: 100, franja: null, aros: _aros(12, [
    [-3, 30, 98], [-3, 70, 98], [-3, 110, 98], [75, 100, 98], [153, 80, 98], [153, 60, 0, 14], [153, 80, -98], [75, 90, -98], [-3, 80, -98], [-3, 50, 0, 14], [-80, 70, 98], [-80, 110, 98]]) },
  bruma: { nombre: 'Sin pisar una teja', tras: 'm3', salida: [51.6, 113.6, -223], marea: 100, franja: null, aros: _aros(12, [
    [50, 96, -300], [50, 80, -385], [50, 64, -465], [40, 58, -540], [-50, 50, -565], [-150, 46, -550], [-235, 42, -525], [-307, 52, -445], [-225, 48, -385], [-129, 56, -350], [-25, 48, -370], [80, 48, -370], [184, 58, -325]]) },
  remolino: { nombre: 'El Vergel en curvas', tras: 'm4', salida: [231, 0.15, 300], marea: 100, franja: [60, 130], aros: _aros(14, [
    [190, 60, 400], [78, 60, 440], [20, 60, 545], [-95, 60, 520], [-110, 60, 400], [-200, 60, 320], [-290, 60, 400], [-270, 60, 520], [-381, 60, 545], [-420, 60, 430], [-330, 60, 350], [-200, 60, 434], [-75, 60, 434]]) },
};
// cada aro mira hacia la línea que une el anterior con el siguiente
for (const id in CARRERAS) {
  const C = CARRERAS[id], l = C.aros, [sx, sy, sz] = C.salida; C.id = id; C.sitio = { x: sx, y: sy, z: sz }; C.pista = TL.pista(C);
  l.forEach((a, i) => { const p = l[i - 1] || C.sitio, q = l[i + 1] || a, x = q.x - p.x, y = q.y - p.y, z = q.z - p.z, m = Math.hypot(x, y, z) || 1; a.nx = x / m; a.ny = y / m; a.nz = z / m; });
}

// ---- patrullas. maquinas: [tipo, dx, dz] desde el centro
const PATRULLAS = [
  { id: 'subasta', nombre: 'Azotea de la subasta', tras: 'm1', x: 475, y: 11, z: -390, maquinas: [['boya', -18, 0], ['boya', 0, 5], ['boya', 18, 0]] },
  { id: 'terraza', nombre: 'Terraza del Vergel', tras: 'm2', x: -33, y: 31.5, z: 312, maquinas: [['boya', -10, -8], ['boya', 10, 8], ['boya', 10, -8], ['ancla', 0, 0]] },
  { id: 'paseo', nombre: 'Paseo de poniente', tras: 'm2', x: -230, y: 0.15, z: 0, maquinas: [['boya', -10, -8], ['boya', 10, 8], ['raya', 0, -12], ['raya', 0, 12]] },
  { id: 'plaza', nombre: 'Plaza de Tejares', tras: 'm2', x: -97, y: 0.15, z: -457, maquinas: [['boya', -12, 0], ['boya', 12, 0], ['erizo', 0, -10], ['erizo', 4, -8], ['raya', 0, 10]] },
  { id: 'taller', nombre: 'Cubierta del taller', tras: 'm2', x: -358, y: 26.6, z: 48, maquinas: [['boya', -25, 0], ['boya', 25, 0], ['ancla', -12, 0], ['percebe', 12, 0], ['raya', 0, 0]] },
  { id: 'cornisa', nombre: 'Cornisa alta', tras: 'm3', x: 116, y: 110.7, z: -135, maquinas: [['boya', -8, -8], ['boya', 8, 8], ['boya', -8, 8], ['sirena', 8, -8]] },
  { id: 'mirador', nombre: 'Mirador del Vergel', tras: 'm3', x: 119, y: 34.3, z: 307, maquinas: [['boya', -8, -10], ['raya', 0, 14], ['raya', 0, -14], ['sirena', 0, 0]] },
  { id: 'diques', nombre: 'Nave del norte', tras: 'm3', x: -228, y: 25.1, z: -231, maquinas: [['boya', -30, 0], ['boya', 30, 0], ['boya', 0, 8], ['ancla', -15, 0], ['ancla', 15, 0], ['sirena', 0, -6]] },
];

// ---- cartas, todas desde el final de M1. Se escribieron antes de que Ilda desapareciera: no cuentan nada de la historia
const CARTAS = [
  { id: 'lonja', barrio: 'La Lonja', x: 564, y: 19.6, z: -316, titulo: 'Tres sardinas', pista: 'En una azotea larga, al norte de la Lonja, mirando al mar abierto.',
    texto: 'Vega, el puesto de la Lonja ya solo cobra por pantalla y tú sigues yendo con monedas. Te he dejado pagadas tres sardinas. Si te dan dos, es que el pescadero ya ha cenado.' },
  { id: 'agujas', barrio: 'Las Agujas', x: 17, y: 120.9, z: 144, titulo: 'Desde arriba', pista: 'En la azotea más alta del sur de Las Agujas.',
    texto: 'Desde aquí solo se ven pantallas, pero la gente está debajo. Cuando algo te venga grande, sube a mirarlo y luego baja. Quien se queda arriba acaba olvidando los nombres.' },
  { id: 'tejares', barrio: 'Tejares', x: 273, y: 18.3, z: -442, titulo: 'Cuarenta y una tejas', pista: 'En una casa alta, en la esquina este de Tejares.',
    texto: 'Este mes has roto cuarenta y una tejas. Bueno, cuarenta: la otra la rompí yo, que quería saber qué le veías a esto de correr por los tejados. Ya lo sé. No se lo digas a nadie.' },
  { id: 'vergel', barrio: 'El Vergel', x: 31, y: 43.2, z: 402, titulo: 'El limonero', pista: 'En una azotea pequeña, en medio de El Vergel.',
    texto: 'El limonero del faro no aguantaba la sal y lo planté aquí. Dos veranos sin una flor y este año, tres limones. No lo cuentes en el puerto, que solo conocen el limón de bote y se van a asustar.' },
  { id: 'astillero', barrio: 'Astillero', x: -358, y: 60.3, z: 244, titulo: 'La luz encendida', pista: 'En lo alto de un muro estrecho, al sur del Astillero.',
    texto: 'Una farera no manda en el mar: solo enseña dónde está la costa. Si una noche no ves mi luz, no salgas a buscarme a oscuras. Enciende la tuya.' },
];

// ---- lógica. Todo esto solo existe en el juego libre: con la misión siguiente esperando o con la historia acabada
const Libre = {
  carrera: null, estado: null, k: 0, t: 0, pena: 0, tCuenta: 0, tPena: 0, final: null,
  salida: null, tCirculo: 0, fuera: true, pista: '', tMira: 0, nueva: null,
  patrulla: null, veces: {}, quedan: 0, tLejos: 0, humo: new Float32Array(PATRULLAS.length), iHumo: -1, listo: false,        // humo: de 0 (limpio) a 1 (entero)
  carta: null, tSuena: 0,                                // la más cercana sin recoger, si se ve
  meta: { x: 0, y: 0, z: 0 }, antes: { hay: false, sitio: null, texto: '' },

  activo() { return !Misiones.id && (Misiones.esperando !== null || Misiones.libre) && this.abierta('m1'); },
  abierta(tras) { return Guardado.partida.hechas.includes(tras); },
  // lo llama Misiones.para: empieza una misión, se sale al menú o se empieza de cero
  para() { this.carrera = this.estado = this.salida = this.patrulla = this.carta = null; this.tSuena = 0; this.listo = false; this.iHumo = -1; this.quedan = this.tLejos = this.k = this.t = this.pena = this.tCuenta = this.tPena = this.tCirculo = this.tMira = 0; this.fuera = true; this.pista = ''; this.antes.hay = false; this.antes.sitio = null; },
  reinicia() { this.para(); this.final = this.nueva = null; },

  // el objetivo de arriba lo presta Misiones: se guarda el suyo y se devuelve al acabar, sin repetir la radio
  _toma() { const a = this.antes; if (a.hay) return; a.hay = true; a.sitio = Misiones.sitio; a.texto = Misiones.texto; },
  _devuelve() { const a = this.antes; if (!a.hay) return; a.hay = false; Misiones.sitio = a.sitio; a.sitio = null; Misiones._pinta(a.texto); },

  paso(dt) {
    if (this.carrera) { this._carrera(dt); return; }
    if (!this.activo() || EncargosJefe.cerca(dt)) return;
    const p = Jugador.p, i = this.iHumo; if (!this.listo) { this.listo = true; PATRULLAS.forEach((q, k) => { this.humo[k] = this.vencida(q) ? 0 : 1; }); }
    if (i >= 0) { const q = PATRULLAS[i], v = this.vencida(q); this.humo[i] = haciaValor(this.humo[i], v ? 0 : this.patrulla ? 0.5 : 1, dt / CFG.patrullas.humoLimpia * (v ? 0.5 : 1)); }      // solo cambia el de la última patrulla
    if ((this.tMira -= dt) <= 0) { this.tMira = 0.25; this._cartas(p); if (!this.patrulla) this._mira(p); }
    if (this.carta) this._carta(p, dt);
    if (this.patrulla) { this._patrulla(p, dt); return; }
    this._salida(p, dt);
  },
  // lo que no corre prisa: qué hay cerca. Cuatro veces por segundo
  _mira(p) {
    let d = 1e9; this.salida = null;
    for (const id in CARRERAS) { const C = CARRERAS[id], s = C.sitio; if (!this.abierta(C.tras)) continue; const q = Math.hypot(s.x - p.x, s.y - p.y, s.z - p.z); if (q < d) { d = q; this.salida = C; } }
    this.pista = this.salida && this.fuera && d < CFG.carreras.avisa ? this.salida.pista : '';
    if (Estaciones.enTrayecto(p)) return;
    for (let i = 0; i < PATRULLAS.length; i++) { const q = PATRULLAS[i]; if (Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) < CFG.patrullas.empieza && this.abierta(q.tras) && !this.vencida(q) && !this._estorba(q)) { this._acude(i); return; } }
  },

  // ---- cartas de Ilda
  _cartas(p) { let d = CFG.cartas.ve; this.carta = null; for (const c of CARTAS) { if (c.interior || Guardado.partida.cartas.includes(c.id)) continue; const q = Math.hypot(c.x - p.x, c.y - p.y, c.z - p.z); if (q < d) { d = q; this.carta = c; } } },
  _carta(p, dt) {
    const c = this.carta, R = CFG.cartas, d = Math.hypot(c.x - p.x, c.y + R.sobre - p.y - 0.9, c.z - p.z);
    if (d < R.suena) { if ((this.tSuena -= dt) <= 0) { this.tSuena = R.cada; Eventos.emite('cartaCerca', 1 - d / R.suena); } } else this.tSuena = 0;
    if (d < R.recoge) { this.carta = null; Guardado.partida.cartas.push(c.id); Experiencia.gana(CFG.experiencia.carta, 'carta'); Eventos.emite('carta', c); }
  },

  // ---- patrullas
  vencida(q) { return Guardado.partida.patrullas.includes(q.id); },
  // pegada al inicio de la misión que espera, no empieza: cornisa con la 5 y taller con la 6
  _estorba(q) { const s = Misiones.esperando && Misiones.sitio; return !!s && Math.hypot(s.x - q.x, s.z - q.z) < CFG.patrullas.mision; },
  // cómo sale una patrulla (GDD-H5 §4.8): rango = nivel de Vega recortado a la franja del barrio; desde la M4, en Las Agujas y el
  // Astillero, las Anclas (o, si no hay, la última Boya) son Cizallas; veteranas en un 20/40/60 % de los grupos (tras M2/M4/M7),
  // decidido sin Math.random con azar(semilla·97 + patrulla·13 + vez). Las posiciones no cambian
  grupo(i, vez) {
    const q = PATRULLAS[i], G = CFG.rango, h = Guardado.partida.hechas, b = Ciudad.barrioEn(q.x, q.z), f = G[b] || G.lonja;
    const tipos = q.maquinas.map(m => m[0]);
    if (h.includes(G.cizallas) && G.barriosCizalla.includes(b)) { let n = 0; tipos.forEach((t, k) => { if (t === 'ancla') { tipos[k] = 'cizalla'; n++; } }); const k = tipos.lastIndexOf('boya'); if (!n && k >= 0) tipos[k] = 'cizalla'; }
    const p = (G.veteranas.find(([m]) => h.includes(m)) || [0, 0])[1], r = azar(CFG.semilla * 97 + i * 13 + vez), hay = r() < p;
    return { barrio: b, rango: limita(Guardado.partida.nivel, f[0], f[1]), tipos, veteranas: tipos.map((t, k) => hay && (k % 2 === 0)) };
  },
  _acude(i) {
    Calle.retira();
    const q = PATRULLAS[i], R = CFG.patrullas, v = this.iHumo; if (v >= 0 && v !== i) this.humo[v] = this.vencida(PATRULLAS[v]) ? 0 : 1;
    Moto.aPie(); this._toma(); this.patrulla = q; this.iHumo = i; this.tLejos = this.tCirculo = 0; this.salida = null; this.pista = ''; Misiones.sitio = null;
    const g = this.grupo(i, (this.veces[i] = (this.veces[i] || 0) + 1));
    g.tipos.forEach((t, k) => { const [, dx, dz] = q.maquinas[k], h = Ciudad.hueco(q, dx, dz, 1.5); Enemigos.nuevo(t, h.x, h.y + (t === 'boya' || t === 'raya' ? R.sobre : 0), h.z, { zona: R.zona, rango: g.rango, veterana: g.veteranas[k] }); });
    this.quedan = q.maquinas.length; Misiones._pinta(TL.quedan(this.quedan)); Eventos.emite('avisa', TL.patrulla, q.nombre);
  },
  _patrulla(p, dt) {
    const q = this.patrulla, R = CFG.patrullas, n = Enemigos.vivos();
    if (n !== this.quedan) { this.quedan = n; if (n) Misiones._pinta(TL.quedan(n)); }
    if (!n) { this._vence(q); return; }
    const s = Misiones.esperando && this.antes.sitio; if (s && Math.hypot(s.x - p.x, s.z - p.z) < 8 && Math.abs(p.y - s.y) < 14) { this.retira(); return; }      // quien llega al inicio de la misión quiere la misión
    Misiones.alMasCercano(28);
    this.tLejos = Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z) > R.lejos ? this.tLejos + dt : 0; if (this.tLejos > R.tLejos) this.retira();
  },
  _vence(q) {
    const l = Guardado.partida.patrullas; if (!l.includes(q.id)) { l.push(q.id); Experiencia.gana(CFG.experiencia.patrulla, 'patrulla'); }
    this.patrulla = null; this._devuelve(); Eventos.emite('logro', Misiones); Eventos.emite('avisa', TL.vencida, '+' + TL.perlas(CFG.patrullas.perlas)); if (l.length === PATRULLAS.length) Eventos.emite('avisa', TL.patrullas, TL.todas);
  },
  // Vera se ha ido o ha caído: las máquinas se van y la próxima vez está entera
  retira() {
    if (!this.patrulla) return; for (const e of Enemigos.lista) if (e.vivo) Eventos.emite('retira', e);
    Enemigos.limpia(); this.patrulla = null; this.tMira = 1.5; this._devuelve(); Eventos.emite('avisa', TL.patrulla, TL.atras);
  },

  // ---- recuentos, para el mapa y el menú
  perlas() { let n = 0; for (const id in CARRERAS) n += (Guardado.partida.carreras[id] || { perlas: 0 }).perlas; return n; },
  completo() { const p = Guardado.partida; return p.hechas.includes('m7') && this.perlas() === 40 && p.patrullas.length === PATRULLAS.length && p.cartas.length === CARTAS.length && p.perlas.length >= Ciudad.perlas.length; },

  // ---- carreras
  _salida(p, dt) {
    const C = this.salida; if (!C) return; const s = C.sitio, d = Math.hypot(s.x - p.x, s.z - p.z);
    if (!this.fuera) { if (d > 8 || Math.abs(p.y - s.y) > 12) this.fuera = true; return; }          // recién salida de una carrera encima del círculo: antes de volver a entrar hay que pisar fuera
    this.tCirculo = d < 6 && p.y > s.y - 4 && p.y < s.y + 9 ? this.tCirculo + dt : 0;
    if (this.tCirculo > 0.6) this.empieza(C);
  },
  empieza(C) {
    Calle.retira();
    Moto.aPie(true); this._toma(); this.carrera = C; this.carta = null; this.estado = 'cuenta'; this.k = this.t = this.pena = this.tCuenta = this.tPena = this.tCirculo = 0; this.salida = null; this.pista = ''; this.final = null;
    for (const a of C.aros) { a.hecho = false; a.yv = a.y; }
    const a = C.aros[0], s = C.sitio; Juego.coloca(s.x, s.y + 0.05, s.z, Math.atan2(a.x - s.x, s.z - a.z)); Jugador.modo = 'suelo'; Jugador.marea = C.marea;
    Misiones.sitio = this.meta; this._apunta(); Eventos.emite('cuenta', 0);
  },
  total() { return this.t + this.pena; },
  _meta() { const a = this.carrera.aros[this.k], m = this.meta, p = Jugador.p; m.x = a.x; m.y = a.yv; m.z = a.z; Misiones.dist = Math.hypot(m.x - p.x, m.y - p.y - 0.9, m.z - p.z); },
  _apunta() { this._meta(); Misiones._pinta(TL.aro(this.k + 1, this.carrera.aros.length)); },
  _dentro(C, a, p) { const f = C.franja, y = f ? limita(p.y + 0.9, f[0], f[1]) : a.y; return Math.hypot(a.x - p.x, y - p.y - 0.9, a.z - p.z) < a.R; },
  _carrera(dt) {
    const C = this.carrera, R = CFG.carreras, l = C.aros, p = Jugador.p, f = C.franja, n = Math.min(l.length, this.k + 3);
    // paso libre: el aro se dibuja a la altura de Vera, pero nunca por debajo de la de la lista, para no meterse en las azoteas
    if (f) for (let i = this.k; i < n; i++) l[i].yv = tiende(l[i].yv, limita(p.y + 0.9, l[i].y, f[1]), 0.15, dt);
    if (this.estado === 'cuenta') {
      const va = t => Math.min(3, Math.floor(t / R.cuenta * 3 + 1e-6)), antes = va(this.tCuenta); this.tCuenta += dt; const ya = va(this.tCuenta);
      if (ya > antes) Eventos.emite('cuenta', ya); if (ya < 3) return;
      this.estado = 'corre'; Entrada.pulsos = Object.create(null); return;                 // lo pulsado durante la cuenta no adelanta nada; lo que siga pulsado, sí vale
    }
    this.t += dt; this.tPena = Math.max(0, this.tPena - dt);
    for (let i = this.k; i < n; i++) if (this._dentro(C, l[i], p)) { this._pasa(i); break; }
    if (this.k >= l.length) { this._llega(false); return; }
    if (this.total() >= R.tope) { this._llega(true); return; }
    this._meta();
  },
  // entra en el aro i. Los que falten hasta él se dan por saltados
  _pasa(i) {
    const R = CFG.carreras, l = this.carrera.aros, j = Jugador, faltan = i - this.k; for (let q = this.k; q <= i; q++) l[q].hecho = true;
    if (faltan) { this.pena += faltan * R.pena; this.tPena = 1.2; Eventos.emite('aroFalta', faltan * R.pena); }
    this.k = i + 1; j.espuma = j.espumaMax; j.daMarea(R.marea); Eventos.emite('aro', l[i], true);
    if (l[this.k]) this._apunta();                         // el punto seguro no se toca: es la salida o el último suelo firme, nunca un aro en el aire
  },
  _llega(tarde) {
    const C = this.carrera, R = CFG.carreras, M = R.marcas[C.id], g = Guardado.partida.carreras, v = g[C.id], ms = Math.min(R.tope * 1000, Math.max(1, Math.round(this.total() * 1000)));
    let i = tarde ? 3 : 0; while (i < 3 && ms > M[i] * 1000) i++; const gana = i < 3 ? R.perlas[i] : 0;
    // se guarda el menor tiempo y la mayor marca: nunca bajan y solo se cobra la diferencia
    const q = this.final = { c: C, ms, gana, tarde, mas: Math.max(0, gana - (v ? v.perlas : 0)), record: !tarde && (!v || ms < v.ms), mejor: v && (tarde || v.ms < ms) ? v.ms : ms, sube: i - 1 };
    if (!tarde) { g[C.id] = { ms: q.mejor, perlas: Math.max(gana, v ? v.perlas : 0) }; Experiencia.carrera(q, v ? v.perlas : 0); }
    this.abandona(); if (gana) Eventos.emite('logro', Misiones); Juego.resultado(q);
  },
  // se sale de la carrera sin guardar nada y Vera se queda donde está
  abandona() { this.carrera = this.estado = null; this.tPena = this.tCuenta = 0; this.fuera = false; this._devuelve(); },
  // una misión recién superada puede abrir una carrera: se dice al volver al juego
  abre(mision) { for (const id in CARRERAS) if (CARRERAS[id].tras === mision) this.nueva = CARRERAS[id]; },
  anuncia() { const C = this.nueva; this.nueva = null; if (C) Eventos.emite('avisa', TL.nueva, C.nombre); },
};
