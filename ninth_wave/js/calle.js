// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · Calma en la calle. Anclas y recorridos en metros, en la ciudad de semilla 1907.
// El grupo parte del ancla, sigue el tramo completo y vuelve por el mismo camino.
'use strict';
const ENCUENTROS = [
  // id, nombre, barrio, tipo, x, suelo, z, dirección, extremos desde el ancla, cofre
  ['lonja-mercado', 'Mercado de La Lonja', 'lonja', 'calle', 520, 0, 120, 'z', -30, 30],
  ['lonja-canal', 'Canal de la Lonja', 'lonja', 'canal', 433, -2, -250, 'z', -60, 60, true],
  ['lonja-muelle', 'Muelle de levante', 'lonja', 'muelle', 576, 0, 224, 'x', -12, 48],
  ['darsena', 'Dársena sur', 'lonja', 'canal', 433, -2, 505.1, 'z', -12, 60],
  ['tejares-tejados', 'Tejados de Tejares', 'tejares', 'azotea', 138, 16.92, -472, 'z', -6, 6, true],
  ['tejares-calle', 'Plaza de poniente', 'tejares', 'calle', -250, 0, -412, 'x', -35, 35],
  ['vergel-calle', 'Jardines del Vergel', 'vergel', 'calle', -150, 0, 470, 'z', -30, 30],
  ['vergel-azotea', 'Terraza del este', 'vergel', 'azotea', 200, 9.94, 420, 'x', -24, 16, true],
  ['agujas-alta', 'Cornisa de Las Agujas', 'agujas', 'azotea', -62, 97.81, -140, 'z', -8, 12, true],
  ['agujas-calle', 'Avenida de Las Agujas', 'agujas', 'calle', 145, 0, -76, 'z', -14, 66],
  ['astillero-nave', 'Nave del Astillero', 'astillero', 'azotea', -444, 52.3, -164, 'x', -24, 9],
  ['astillero-muelle', 'Muelle de poniente', 'astillero', 'muelle', -470, 0.15, 150, 'x', -30, 30, true],
].map(([id, nombre, barrio, tipo, x, y, z, eje, desde, hasta, cofre], i) =>
  ({ id, nombre, barrio, tipo, x, y, z, eje, desde, hasta, i, cofre: cofre ? 'calle-' + barrio : null }));

const GRUPOS_CALLE = {
  calle: ['bbb', 'bbrr', 'bbrec', 'bbraec'],      // e: Erizo, desde el tercer escalón (v20261223u)
  azotea: ['bbb', 'bbba', 'bbac', 'bbsce'],
  canal: ['bbb', 'bbrr', 'bbbrr', 'bbbrrr'],
};
const TIPOS_CALLE = { b: 'boya', r: 'raya', a: 'ancla', s: 'sirena', c: 'cizalla', e: 'erizo' };
// Cornisas de salida de las Anclas y las Cizallas. El desfase a lo largo de la ruta
// separa también los puntos de partida. En los tejados estrechos saltan por la propia cubierta.
const CORNISAS_CALLE = {
  'lonja-mercado': [536, 15, 131], 'tejares-tejados': [133, 18, -472], 'tejares-calle': [-250, 18, -404],
  'vergel-calle': [-112, 40, 469], 'vergel-azotea': [193, 30.5, 408], 'agujas-alta': [-31, 104.3, -137],
  'agujas-calle': [132.5, 104.2, -63], 'astillero-nave': [-463, 53.35, -164],
};
const Calle = {
  visto: false, activo: null, cofre: null, vuelve: {}, veces: {}, pendientes: {}, tMira: 0, tLejos: 0, quedan: 0, xp: 0, tiempo: 0, nivel: 0,
  reinicia() {
    this.retira(); this.vuelve = {}; this.veces = {}; this.pendientes = {}; this.cofre = null;
    this.tMira = this.tLejos = this.tiempo = this.xp = this.quedan = this.nivel = 0;
  },
  // la primera patrulla que se encuentra: enseña el golpe silencioso, así que perdona más
  primera(q) { return q.id === CFG.calle.primera.id && this.nivel === 1 && !Guardado.partida.calle[q.id]; },
  escalon() { return Libre.abierta('m7') ? 4 : Libre.abierta('m4') ? 3 : Libre.abierta('m2') ? 2 : 1; },
  disponible(q) { return Libre.activo() && !Libre.carrera && !Libre.patrulla &&
    !Juego.escena && !Guion.fase && !(this.vuelve[q.id] > Juego.t) && !Libre._estorba(q); },
  grupo(q, nivel) {
    // Tras M2, en la plaza se alternan bolas, una embestida y el barrido del Ancla.
    if (q.id === 'tejares-calle' && nivel === 2) return 'bbra';
    return GRUPOS_CALLE[q.tipo === 'muelle' ? 'canal' : q.tipo][nivel - 1];
  },
  paso(dt) {
    if (!Libre.activo() || Libre.carrera || Libre.patrulla || Juego.escena || Guion.fase ||
        Juego.estado !== 'jugando' || Juego.pruebas && !window.PRUEBA?.conCalle) {
      this.retira(); this.cofre = null; return;
    }
    const p = Jugador.p, R = CFG.calle, a = this.activo;
    if (this.cofre && Math.hypot(p.x - this.cofre.x, p.y + 0.8 - this.cofre.y, p.z - this.cofre.z) < R.toca) this.abre();
    if (a) {
      this.tiempo += dt * Juego.kMundo;
      this.tLejos = Math.hypot(p.x - a.x, p.z - a.z) > R.lejos ? this.tLejos + dt : 0;
      if (this.tLejos >= R.retira) { this.retira(); Eventos.emite('avisa', 'Calma en la calle', 'Las máquinas se han ido. Volverán.'); }
      return;
    }
    if ((this.tMira -= dt) > 0) return;
    this.tMira = R.cada;
    let mejor = null, d = R.aparece;
    this.cofre = null;
    for (const q of ENCUENTROS) {
      const r = Math.hypot(q.x - p.x, q.z - p.z);
      if (r < d && r > R.minimo && this.disponible(q)) { d = r; mejor = q; }
      // Si se salió sin abrir el arcón, se recupera en el ancla al volver a cargar la partida.
      if (q.cofre && Guardado.partida.calle[q.id] >= 2 && !Guardado.partida.cofres.includes(q.cofre) && r < R.lejos)
        this.cofre = this.pendientes[q.id] ||= { id: q.cofre, x: q.x, y: q.y + 0.15, z: q.z };
    }
    if (mejor) this.activa(mejor);
  },
  activa(q) {
    const n = this.nivel = this.escalon(), grupo = this.grupo(q, n), G = CFG.rango, f = G[q.barrio];
    const vez = this.veces[q.id] = (this.veces[q.id] || 0) + 1;
    const veteranas = azar(Juego.semilla * 97 + (q.i + PATRULLAS.length) * 13 + vez)() < (G.veteranas.find(a => Libre.abierta(a[0]))?.[1] || 0);
    this.visto = false; this.activo = q; this.tLejos = this.tiempo = this.xp = 0; this.quedan = grupo.length;
    for (let i = 0; i < grupo.length; i++) {
      const tipo = TIPOS_CALLE[grupo[i]], vuelo = tipo === 'boya' || tipo === 'raya';
      const paso = Math.min(4, (q.hasta - q.desde) * 0.65 / (grupo.length - 1)), s = (i - (grupo.length - 1) / 2) * paso;
      const dx = q.eje === 'x' ? s : 0, dz = q.eje === 'z' ? s : 0;
      const h = q.tipo === 'canal' ? { x: q.x + dx, y: q.y, z: q.z + dz } : Ciudad.hueco(q, dx, dz, 1.2);
      const y = h.y + (vuelo ? (q.tipo === 'canal' ? 1.5 : 2.8) : tipo === 'sirena' ? 3.6 : 0);
      const a = (tipo === 'ancla' || tipo === 'cizalla' || tipo === 'erizo') && CORNISAS_CALLE[q.id];
      const salida = a ? { x: a[0] + dx, y: a[1], z: a[2] + dz } : { x: h.x, y: y + CFG.calle.altura, z: h.z };
      Enemigos.nuevo(tipo, salida.x, salida.y, salida.z, { calle: q, percibe: true, novata: this.primera(q), grupo: q.id, zona: CFG.calle.zona, salida, casa: { x: h.x, y, z: h.z },
        rango: limita(Guardado.partida.nivel, f[0], f[1]), veterana: veteranas && !(i % 2), entrada: 1, desfase: s, margen: paso * (grupo.length - 1) / 2 });
    }
    Eventos.emite('avisa', 'Calma en la calle', q.nombre);
  },
  // En la ruta las voladoras salvan los puentes. Las de suelo conservan los choques al volver del combate.
  patrulla(e, dt) {
    const q = e.calle, R = CFG.calle, p = e.p, c = e.casa, j = Jugador.p;
    if (e.entrada > 0) {
      e.entrada = Math.max(0, e.entrada - dt);
      const t = 1 - e.entrada, s = e.salida;
      p.y = mezcla(s.y, c.y, t * t);
      if (Enemigos.andante(e)) {
        p.x = mezcla(s.x, c.x, t * (2 - t)); p.z = mezcla(s.z, c.z, t * (2 - t));
        p.y += 4 * R.arco * t * (1 - t);
        if (!e.entrada) Eventos.emite('temblor', e, 0.35);
      }
      return true;
    }
    const desde = q.desde + e.margen, hasta = q.hasta - e.margen, l = hasta - desde;
    // Las Boyas de las primeras rondas se paran a vigilar. Da tiempo a acercarse agachada.
    let ronda = Math.max(0, this.tiempo - 1);
    if (this.nivel === 1 && e.tipo === 'boya' && q.tipo !== 'canal') {
      ronda -= Math.floor(ronda / R.ronda) * R.esperaRonda + Math.max(0, ronda % R.ronda - (R.ronda - R.esperaRonda));
    }
    const u = (ronda * (e.novata ? R.primera.velocidad : R.velocidad) - desde + 2 * l) % (2 * l);
    c[q.eje] = q[q.eje] + hasta - Math.abs(u - l) + e.desfase;
    if (q.tipo === 'canal') {
      let d = 10;
      for (const b of Ciudad.PUENTES) d = Math.min(d, Math.max(b[0] - c.z, c.z - b[1]));
      c.y = q.y + 1.5 + 2.6 * (1 - suave(d, 3, 10));
    }
    if (e.percibe && e.alerta !== 'combate') return false;
    if (e.aturde > 0 || e.zozobra > 0 || e.estado === 'caida') return false;
    const dx = p.x - q.x, dz = p.z - q.z, t = limita(p[q.eje] - q[q.eje], q.desde, q.hasta);
    const fuera = Math.hypot(dx - (q.eje === 'x' ? t : 0), dz - (q.eje === 'z' ? t : 0)) >= R.zona - 0.5;
    if (!fuera && Math.hypot(j.x - c.x, j.z - c.z, j.y - c.y) < R.zona && e.dist < R.zona + 5) return false;
    e.estado = 'anda'; e.tImp = e.aviso = e.combo = 0;
    const x = c.x - p.x, z = c.z - p.z, d = Math.hypot(x, z), v = Math.min(1 / dt, (Enemigos.andante(e) ? e.C.vel : 10) / (d || 1));
    e.rumbo = haciaAngulo(e.rumbo, Math.atan2(x, -z), 5 * dt);
    e.v.x = x * v; e.v.z = z * v; e.v.y = limita((c.y - p.y) * 5, -8, 8);
    if (Enemigos.andante(e) || e.tipo === 'sirena') {
      const a = p.x + e.v.x * dt, b = p.z + e.v.z * dt;
      e.anda = Math.abs(Mundo.alturaBajo(a, b, c.y + 0.4) - c.y) < 0.4 && Mundo.dentro(a, c.y + 0.2, b, 0.95, 2) < 0;
      if (e.anda) { p.x = a; p.z = b; }
    } else Enemigos._mueve(e, dt, 0.7);
    return true;
  },
  retira() {
    if (!this.activo) return;
    Defensa.olvida();
    for (const l of [Enemigos.lista, Enemigos.balas]) {
      let k = 0;
      for (const e of l) {
        if (e.calle) { if (e.vivo) Eventos.emite('retira', e); e.vivo = false; }
        else if (!e.de?.calle) l[k++] = e;
      }
      l.length = k;
    }
    if (Combos.fijada?.calle) Combos.fijada = null;
    this.activo = null; this.tLejos = this.quedan = 0;
  },
  baja(e, xp) {
    if (e.calle !== this.activo) return;
    this.xp += xp;
    if (--this.quedan) return;
    const q = this.activo, g = Guardado.partida, antes = g.calle[q.id] || 0;
    g.calle[q.id] = Math.max(antes, this.nivel);
    const mas = g.calle[q.id] - antes;
    if (q.cofre && this.nivel >= 2 && antes < 2 && !g.cofres.includes(q.cofre)) {
      const p = e.p, y = Mundo.alturaBajo(p.x, p.z, p.y + 0.5);
      this.cofre = this.pendientes[q.id] = { id: q.cofre, x: p.x, y: y + 0.15, z: p.z };
    }
    if (!mas) g.rondas++;                 // ya las había dado todas: una perla por la ronda, para las tiendas
    this.vuelve[q.id] = Juego.t + CFG.calle.vuelve;
    // sin que ninguna llegara a verla (H5.2d, §9.18): 50 XP más
    const sigilo = this.visto ? 0 : Experiencia.gana(CFG.sigilo.premio, 'sigilo', true);
    this.activo = null; Guardado.guarda();
    Eventos.emite('avisa', sigilo ? 'Calle despejada sin ser vista' : 'Calle despejada', '+' + this.xp + ' XP' + (sigilo ? ' · +' + sigilo + ' XP de sigilo' : '') + ' · +' + TL.perlas(mas || CFG.tiendas.ronda));
  },
  abre() {
    const g = Guardado.partida, id = this.cofre.id; this.cofre = null;
    if (g.cofres.includes(id)) return;
    g.cofres.push(id); Guardado.guarda(); Eventos.emite('abreCofre');
    Eventos.emite('avisa', 'Cofre de latón', '+' + TL.perlas(CFG.calle.perlas));
  },
};
