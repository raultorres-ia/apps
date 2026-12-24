// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · lo que se mueve solo: trenes, coches, peatones y gaviotas. Aquí la lógica; el dibujo, en dibujo.js.
'use strict';
const Vida = {
  escala: 1, barcas: [], posadas: [], ilda: null, trenes: [], coches: [], peatones: [], t: 0, tPeatones: 0,
  _o: { x: 0, z: 0, a: 0 },

  nuevoMovil(hx, alto, hz, y) { return { x: 0, y, z: 0, hx, hz, alto, c: 1, s: 0, a: 0, xa: 0, za: 0, ca: 1, sa: 0, vx: 0, vz: 0 }; },
  _pon(m, x, z, a, dt) {
    if (dt > 0) { m.xa = m.x; m.za = m.z; m.ca = m.c; m.sa = m.s; } 
    m.x = x; m.z = z; if (a !== m.a) { m.a = a; m.c = Math.cos(a); m.s = Math.sin(a); }
    if (dt > 0) { m.vx = (x - m.xa) / dt * this.escala; m.vz = (z - m.za) / dt * this.escala; } else { m.xa = x; m.za = z; m.ca = m.c; m.sa = m.s; m.vx = m.vz = 0; }
  },
  empieza(semilla) {
    const r = azar(semilla * 31 + 7), T = CFG.tren;
    this.t = 0; this.trenes = []; this.coches = []; this.peatones = []; Mundo.moviles = [];
    for (let k = 0; k < 2; k++) {
      const tren = { s: Ciudad.via.largo * (0.335 + k * 0.5), vel: T.velocidad, quiere: T.velocidad, vagones: [] };
      for (let i = 0; i < T.vagones; i++) { const m = this.nuevoMovil(T.largo / 2 + 0.4, T.altoVagon, T.ancho / 2, T.alto); tren.vagones.push(m); Mundo.moviles.push(m); }
      this.trenes.push(tren);
    }
    Ciudad.circuitos.forEach((c, i) => {
      const largo = 2 * (c.x1 - c.x0 + c.z1 - c.z0);
      let ant = null, primero = null;
      for (let k = 0; k < c.n; k++) {
        const bus = r.si(0.1), m = this.nuevoMovil(bus ? 4.2 : 2.15, bus ? 2.9 : 1.5, bus ? 1.25 : 0.95, 0.02);
        const q = { m, c, largo, s: (k + r.entre(0, 0.55)) / c.n * largo, v: 0, vel: CFG.trafico.velocidad * r.entre(0.8, 1.15), bus, color: r.entero(0, 5), delante: null, frena: false, semilla: r() };
        if (ant) ant.delante = q; else primero = q; ant = q;
        this.coches.push(q); Mundo.moviles.push(m);
      }
      if (ant !== primero) ant.delante = primero;
    });

    // peatones: la semilla de su aspecto, si va parado (en pareja, con el móvil o mirando el mar) y sus reacciones salen de otro
    // azar (rg), para no cambiar lo que sale de r
    const P = CFG.peatones, rg = azar(semilla * 53 + 3);
    for (let i = 0; i < P.total; i++) this.peatones.push({ mz: 0, s: 0, v: (r.si(0.5) ? 1 : -1) * r.entre(1.1, 1.9), fase: r() * 6, color: r(), x: 0, y: 0.15, z: 0, a: 0, alto: r.entre(0.92, 1.08), mira: 0, vivo: false, aparta: 0, fila: r.entre(0.7, 2.1),
      semilla: rg(), parado: '', sigue: -1, ap: {}, est: 'anda', tEst: 0, u: rg(), va: 0, hy: 0, hc: 0, hyA: 0, mirando: false, tMira: 9, reac: 0, huye: false, sH: 1, vh: 5, dx: 0, dz: 0, tAlarma: -99, calma: 8, af: 0, nivel: undefined, con: 0, lider: null });
    for (let i = 0; i < P.total; i++) {
      const p = this.peatones[i]; if (p.sigue >= 0) continue;
      if (rg() < P.parados) { const t = rg(); p.parado = t < 0.4 && i + 1 < P.total ? 'pareja' : t < 0.62 ? 'movil' : t < 0.82 ? 'mar' : 'movil'; if (p.parado === 'pareja') { const q = this.peatones[i + 1]; q.parado = 'pareja'; q.sigue = i; } }
    }
    for (const p of this.peatones) { Gente.viste(p.ap, p.semilla, 'lonja'); p.v0 = p.v; p.fila0 = p.fila; }   // los de partida: _acompana los cambia
    this.r = r;
    this.reiniciaAmbiente(semilla);
    this.paso(0);
    this._reparte(true);
  },
  reiniciaAmbiente(semilla = Juego.semilla) {
    this.tf = this.tPeatones = 0; Estaciones.reinicia();
    for (const q of this.coches) q.alarma = 0;
    for (const p of this.peatones) {
      p.tAlarma = -99; p.reac = 0;
      if (p.est !== 'anda' && p.est !== 'parado') { p.est = p.parado ? 'parado' : 'anda'; p.tEst = 9; }
    }
    const r = azar(semilla * 31 + 13), B = CFG.barcas;
    this.barcas.length = this.posadas.length = 0;
    for (let i = 0; i < B.alta; i++) {
      const m = this.nuevoMovil(2.5, 1.2, 0.9, -2.4);
      m.barca = true; m.reloj = (r.entre(0.06, 0.24) + i / B.alta) * 2 * ((B.sur - B.norte) / B.velocidad + B.espera);
      this._barca(m, 0); this.barcas.push(m);
    }
    this.ajustaBarcas();
    // Tres por muelle, sobre el pasamanos de la banda norte.
    for (const z of [-440, -330, -215, -115, 115, 215, 330, 440])
      for (let i = 0; i < 3; i++) this.posadas.push({ x: 657 + i * 4, y: 1.22, z: z - 5.7, vuelo: 0, fase: r() * TAU });
  },
  ajustaBarcas() {
    const n = CFG.barcas[Dibujo.calidad], ocupada = Jugador.aupa?.barca || Jugador.sobre;
    // Si cambia la calidad en marcha, conservamos la barca de Vega entre las visibles.
    const i = this.barcas.indexOf(ocupada);
    if (i >= n) [this.barcas[0], this.barcas[i]] = [this.barcas[i], this.barcas[0]];
    const M = Mundo.deCiudad();       // con un interior puesto (H5.4), las barcas siguen en la capa de la ciudad
    M.moviles = M.moviles.filter(m => !m.barca);
    for (let i = 0; i < n; i++) M.moviles.push(this.barcas[i]);
    if (Jugador.sobre?.barca && !M.moviles.includes(Jugador.sobre)) Jugador.sobre = null;
  },
  // En las cabeceras cambia de carril mientras espera. El patrón se repite sin saltar de una orilla a otra.
  _barca(m, dt) {
    const B = CFG.barcas, viaje = (B.sur - B.norte) / B.velocidad, mitad = viaje + B.espera;
    const j = Jugador, p = j.p;
    // Con una pasajera de pie no cabe bajo la losa. Espera a que desembarque.
    if (dt && (j.sobre === m || j.aupa?.barca === m) &&
        Mundo.dentro(p.x, m.y + m.alto + 0.01, p.z + m.s * 0.55, CFG.cuerpo.radio, CFG.cuerpo.alto) >= 0) dt = 0;
    const antes = m.reloj;
    m.reloj = (m.reloj + dt) % (2 * mitad);
    const ida = m.reloj < mitad, t = m.reloj % mitad, giro = suave(t, viaje + 1, mitad - 1);
    const z = (ida ? B.norte : B.sur) + (ida ? 1 : -1) * Math.min(viaje, t) * B.velocidad;
    const x = ida ? 427 + 6 * giro : 433 - 6 * giro;
    const a = (ida ? 0.5 : -0.5) * PI - PI * giro;
    if (dt && Moto.cortaBarca(m,x,z,a)) {
      m.reloj = antes; this._pon(m,m.x,m.z,m.a,dt); return;
    }
    this._pon(m,x,z,a,dt);
  },
  colocaTrenes() { for (const t of this.trenes) t.vagones.forEach((m, i) => { const o = Ciudad.via.en(t.s - i * (CFG.tren.largo + 0.8), this._o); this._pon(m, o.x, o.z, o.a, 0); m.vx = m.c * t.vel; m.vz = m.s * t.vel; }); Estaciones.mueve(0); },
  _enCircuito(c, s, o) {                        // rectángulo; 1 = por el norte hacia el oeste
    const A = c.x1 - c.x0, B = c.z1 - c.z0; let x, z, a;
    if (s < A) { x = c.x1 - s; z = c.z0; a = PI; } else if ((s -= A) < B) { x = c.x0; z = c.z0 + s; a = PI / 2; } else if ((s -= B) < A) { x = c.x0 + s; z = c.z1; a = 0; } else { s -= A; x = c.x1; z = c.z1 - s; a = -PI / 2; }
    o.x = x; o.z = z; o.a = a;
    if (c.sentido < 0) { o.x = c.x0 + c.x1 - x; o.a = a === PI ? 0 : a === 0 ? PI : a; }
    return o;
  },
  // También durante la espera en el banco. Solo el horario y la marcha, sin mover mallas ni viajeros.
  avanzaTrenes(dt) {
    const T = CFG.tren;
    for (let k = 0; k < 2; k++) {                // si el de delante está parado, el otro se espera detrás
      const t = this.trenes[k], L = Ciudad.via.largo, hueco = (((this.trenes[1 - k].s - t.s) % L) + L) % L - T.vagones * (T.largo + 0.8);
      const quiere = k ? Math.min(t.quiere, Math.max(0, hueco - 40) * 0.3) : t.quiere;
      t.vel = haciaValor(t.vel, quiere, (quiere < t.vel ? 5 : 3) * dt); t.s += t.vel * dt;
    }
  },
  // a paso fijo, con la simulación
  paso(dt, escala = 1) {
    // Las posiciones siguen el reloj lento. Al saltar, Vega hereda la velocidad
    // de la plataforma medida en sus propios segundos.
    this.escala = escala; dt *= escala;
    this.t += dt;
    const o = this._o, T = CFG.tren, j = Jugador;
    Estaciones.paso(dt);                         // paradas en juego libre (H5.4b): pone «quiere»
    this.avanzaTrenes(dt);
    for (const t of this.trenes) {
      for (let i = 0; i < t.vagones.length; i++) { Ciudad.via.en(t.s - i * (T.largo + 0.8), o); this._pon(t.vagones[i], o.x, o.z, o.a, dt); }
    }
    Estaciones.mueve(dt);                        // el vagón hueco sigue a su caja (H5.4b)
    for (const m of this.barcas) this._barca(m, dt);
    for (const g of this.posadas) {
      if (g.vuelo > 0) g.vuelo = Math.max(0, g.vuelo - dt);
      else if (Math.hypot(j.p.x - g.x, j.p.z - g.z, j.p.y - g.y) < CFG.gaviotas.asusta) g.vuelo = 12;
    }
    for (const q of this.coches) {
      const m = q.m;
      let quiere = q.vel;
      if (q.delante) { let g = q.delante.s - q.s; if (g < 0) g += q.largo; if (g < 11 + m.hx) quiere = Math.min(quiere, Math.max(0, (g - 5.5 - m.hx) * 1.4)); }
      const ax = j.p.x - m.x, az = j.p.z - m.z, d = ax * m.c + az * m.s, l = -ax * m.s + az * m.c;
      q.frena = j.p.y < 2.5 && d > 0 && d < 15 && Math.abs(l) < 2.2;
      if (q.frena) quiere = Math.min(quiere, Math.max(0, d - 5) * 1.2);
      if (q.alarma > 0) { q.alarma -= dt; quiere = 0; q.frena = true; }
      q.v = haciaValor(q.v, quiere, (quiere < q.v ? 22 : 5) * dt);
      q.s += q.v * dt; if (q.s >= q.largo) q.s -= q.largo;
      // en las esquinas, media vuelta suave: se promedia lo de detrás y lo de delante
      this._enCircuito(q.c, (q.s + q.largo - 3.5) % q.largo, o); const x0 = o.x, z0 = o.z;
      this._enCircuito(q.c, (q.s + 3.5) % q.largo, o);
      this._pon(m, (x0 + o.x) / 2, (z0 + o.z) / 2, Math.atan2(o.z - z0, o.x - x0), dt);
      m.y = Jefe.activo && m.x < -290 && Math.abs(m.z) < 70 || OlaCero.activa && Math.abs(m.z) < 24 ? -60 : 0.02;       // con El Dique o la ola encima, el paseo se vacía
    }
  },
  // por fotograma: peatones alrededor de la cámara, por el borde de las aceras
  _enManzana(m, s, f, o) {
    const x0 = m.x0 + f, x1 = m.x1 - f, z0 = m.z0 + f, z1 = m.z1 - f, A = x1 - x0, B = z1 - z0, L = 2 * (A + B); s = ((s % L) + L) % L;
    if (s < A) { o.x = x0 + s; o.z = z0; o.a = 0; } else if ((s -= A) < B) { o.x = x1; o.z = z0 + s; o.a = PI / 2; } else if ((s -= B) < A) { o.x = x1 - s; o.z = z1; o.a = PI; } else { s -= A; o.x = x0; o.z = z1 - s; o.a = -PI / 2; }
    return o;
  },
  // el mismo punto de la acera en otra fila: misma esquina y misma fracción del lado. El que acompaña a otro en otra fila no puede
  // usar la misma «s»: cada fila es un rectángulo con los lados 2·Δfila más cortos o más largos, y a cada esquina se adelantaba o se
  // atrasaba 1,1 m respecto al otro (de ahí los que se solapaban, con las piernas cruzadas)
  _mapa(m, s, f1, f2) {
    const A1 = m.x1 - m.x0 - 2 * f1, B1 = m.z1 - m.z0 - 2 * f1, A2 = m.x1 - m.x0 - 2 * f2, B2 = m.z1 - m.z0 - 2 * f2, L1 = 2 * (A1 + B1);
    s = ((s % L1) + L1) % L1;
    if (s < A1) return s / A1 * A2; if ((s -= A1) < B1) return A2 + s / B1 * B2; if ((s -= B1) < A1) return A2 + B2 + s / A1 * A2;
    return 2 * A2 + B2 + (s - A1) / B1 * B2;
  },
  // cuántos peatones hay con esta calidad (la suma de los tres niveles) y hasta dónde se reparten (el radio del nivel lejos)
  cupo() { const P = CFG.peatones, Q = P[typeof Dibujo !== 'undefined' && Dibujo.calidad] || P.alta; return [Q.cerca[0] + Q.medio[0] + Q.lejos[0], Q.lejos[1]]; },
  // Dónde aparece cada uno: de cinco sitios al azar (manzana a menos de 110 m y punto de la acera) que no estén delante de los ojos,
  // el que da menos «distancia a la cámara + 7 m por cada vecino a menos de 12 m», y nunca a menos de 3,5 m de otro. Con un sitio
  // solo, la gente se repartía por igual en 160 m a la redonda y en la avenida no se veía casi nadie (de 292 vivos, 0 a menos de
  // 60 m por delante); con el más cercano sin más, se apiñaba en la acera más próxima en filas largas (los muelles de la dársena,
  // como una cola). Se recoloca a quien queda a más de 1,25 R, o a más de 45 m a la espalda de la cámara (no se ve), y si la cámara
  // salta más de 60 m (teletransporte, corte de escena), a todos. Los grupos de 2 y 3 salen de `_acompana`, no del reparto.
  _sitio(cerca, cx, cz, todos) {
    const o = this._o, f = this._f || (this._f = { mz: null, s: 0, ok: false }), L = this.peatones; let dm = 1e9; f.ok = false;
    for (let k = 0; k < 5; k++) {
      const mz = cerca[Math.floor(this.r() * cerca.length)], s = this.r() * 400;
      this._enManzana(mz, s, 1.4, o);
      const d = Math.hypot(o.x - cx, o.z - cz), fr = (o.x - cx) * Camara.fx + (o.z - cz) * Camara.fz;
      if (Camara.y < 60 && (!todos && d < 70 && fr > 0 || d > 45 && fr < -0.5 * d)) continue;   // ni delante de los ojos ni donde se recolocaría
      let n = 0, pega = false;
      for (let i = 0; i < L.length; i++) { const q = L[i]; if (!q.vivo) continue; const ax = q.x - o.x, az = q.z - o.z; if (ax > 12 || ax < -12 || az > 12 || az < -12) continue; const e = ax * ax + az * az; if (e < 9) { pega = true; break; } if (e < 144) n++; }
      if (pega) continue;
      const v = d + 4 * n; if (v < dm) { dm = v; f.mz = mz; f.s = s; f.ok = true; }
    }
    return f;
  },
  // grupos: tres de cada diez que aparecen andando se suman a alguien que anda por la misma acera a menos de 30 m (hasta tres juntos):
  // misma velocidad, de 0,8 a 1,5 m detrás y un poco a un lado. Así hay sueltos, parejas y tríos, no filas. Lo que va detrás
  // (`gap`, en metros de su fila) lo mantiene `fotograma`; el tercero, si su fila queda a menos de 0,8 m de la del segundo (la acera
  // no da para más), va 0,8 m detrás del segundo
  _acompana(p, cx, cz) {
    if (p.parado || this.r() > 0.3) return false;
    const L = this.peatones; let m = null, dm = 30;
    for (let i = 0; i < L.length; i++) { const q = L[i]; if (q === p || !q.vivo || q.parado || q.mz !== p.mz || q.est !== 'anda' || q.con >= 2 || q.lider) continue; const d = Math.hypot(q.x - p.x, q.z - p.z); if (d < dm) { dm = d; m = q; } }
    if (!m) return false;
    m.con = (m.con || 0) + 1; p.lider = m; p.con = 0;
    p.v = m.v; p.gap = -Math.sign(m.v) * (0.8 + 0.7 * this.r()); p.fila = limita(m.fila + (m.con === 1 ? 0.55 : -0.55), 0.6, 2.3); p.u = (m.u + 0.3 + 0.4 * this.r()) % 1;
    if (m.con === 2) for (let i = 0; i < L.length; i++) { const q = L[i]; if (q !== p && q.lider === m && Math.abs(q.fila - p.fila) < 0.8) { p.gap = q.gap - Math.sign(m.v) * 0.8; break; } }
    p.s = this._mapa(m.mz, m.s, m.fila, p.fila) + p.gap;
    return true;
  },
  _reparte(todos) {
    const [N, R] = this.cupo(), Rs = Math.min(R, 110), cx = Camara.x, cz = Camara.z, l = Ciudad.manzanas, cerca = this._cerca || (this._cerca = []), L = this.peatones;
    if (!todos && this._cx !== undefined && Math.hypot(cx - this._cx, cz - this._cz) > 60) todos = true;
    this._cx = cx; this._cz = cz;
    cerca.length = 0;
    if (todos) for (const p of L) { p.vivo = false; p.con = 0; p.lider = null; p.v = p.v0; p.fila = p.fila0; }
    for (let i = 0; i < l.length; i++) { const m = l[i]; if (m.barrio === 'astillero') continue; const dx = Math.max(m.x0 - cx, 0, cx - m.x1), dz = Math.max(m.z0 - cz, 0, cz - m.z1); if (dx * dx + dz * dz < Rs * Rs) cerca.push(m); }
    for (let i = 0; i < L.length; i++) {
      const p = L[i]; if (p.sigue >= 0) continue;                         // la pareja va con quien la lleva
      const q = i + 1 < L.length && L[i + 1].sigue === i ? L[i + 1] : null;
      if (i >= N) { p.vivo = false; if (q) q.vivo = false; continue; }
      const dp = Math.hypot(p.x - cx, p.z - cz), lejos = dp > R * 1.25 || dp > 45 && (p.x - cx) * Camara.fx + (p.z - cz) * Camara.fz < -0.5 * dp && Camara.y < 60;
      if (!todos && p.vivo && !lejos) continue;
      p.vivo = false; if (q) q.vivo = false; if (p.lider) { p.lider.con = Math.max(0, p.lider.con - 1); p.lider = null; p.v = p.v0; p.fila = p.fila0; } p.con = 0; if (!cerca.length) continue;
      const f = this._sitio(cerca, cx, cz, todos); if (!f.ok) continue;
      p.mz = f.mz; p.s = f.s; this._enManzana(p.mz, p.s, p.fila, this._o); p.x = this._o.x; p.z = this._o.z;
      this._acompana(p, cx, cz);
      this._enManzana(p.mz, p.s, p.fila, this._o);
      p.x = this._o.x; p.z = this._o.z; p.vivo = true; p.aparta = 0; this._nuevo(p, this._o.a);
      if (q) { q.mz = p.mz; q.s = p.s + 0.9; q.fila = p.fila; this._enManzana(q.mz, q.s, q.fila, this._o); q.x = this._o.x; q.z = this._o.z; q.vivo = i + 1 < N; q.aparta = 0; this._nuevo(q, this._o.a + PI); }
    }
  },
  // un peatón que aparece: su ropa, con la paleta del barrio y sin repetir silueta y color de arriba con otro a menos de 15 m
  // (hasta tres semillas), y su estado de partida. En pareja, se miran
  _nuevo(p, a) {
    for (let k = 0; k < 3; k++) {
      Gente.viste(p.ap, (p.semilla + k * 0.6180339) % 1, p.mz.barrio); let igual = false;
      for (const q of this.peatones) if (q !== p && q.vivo && q.ap.ropa === p.ap.ropa && q.ap.arribaH === p.ap.arribaH && Math.abs(q.x - p.x) < 15 && Math.abs(q.z - p.z) < 15 && Math.hypot(q.x - p.x, q.z - p.z) < 15) { igual = true; break; }
      if (!igual) break;
    }
    p.est = p.parado ? 'parado' : 'anda'; p.tEst = 0; p.reac = 0; p.hy = p.hc = p.hyA = 0; p.mirando = false; p.tMira = 9; p.nivel = undefined;
    p.af = p.parado === 'pareja' ? a : a - PI / 2; p.a = p.parado ? p.af : a + (p.v < 0 ? PI : 0);
  },
  // combate cerca (H5.2c, docs/DISENO-NPC.md §3.6): cada uno reacciona con su retraso; siete de cada diez huyen y tres se agachan.
  alarma(x, z, r) {
    for (const q of this.coches) if (Math.hypot(q.m.x - x, q.m.z - z) < CFG.calle.alarma) q.alarma = CFG.calle.freno;
    for (const g of this.posadas) if (!g.vuelo && Math.hypot(g.x - x, g.z - z) < CFG.gaviotas.alarma) g.vuelo = 12;
    for (const p of this.peatones) {
      if (!p.vivo) continue;
      const d = Math.hypot(p.x - x, p.z - z);
      if (d < CFG.calle.explosion && p.est === 'agacha') p.tAlarma = this.tf;
      if (d > r) continue;
      p.tAlarma = this.tf; p.dx = x; p.dz = z;
      if (p.reac > 0 || p.est === 'huye' || p.est === 'agacha') continue;
      const f = k => (p.semilla * k) % 1; p.reac = 0.2 + 0.6 * f(7.13); p.huye = f(13.7) < 0.7; p.vh = 4.5 + 1.5 * f(19.3); p.calma = 6 + 4 * f(23.9);
    }
  },
  // andan por la acera (o se quedan parados), se apartan medio paso si Vega pasa corriendo a menos de 3 m y la miran con la cabeza si está a menos
  // de 8 m por delante (§3.5); huyen o se agachan si hay combate
  tf: 0,
  fotograma(dt) {
    this.tPeatones += dt; this.tf += dt; if (this.tPeatones > 0.4) { this.tPeatones = 0; this._reparte(false); }
    const j = Jugador, o = this._o, P = CFG.peatones, cx = Camara.x, cz = Camara.z;
    for (const p of this.peatones) {
      if (!p.vivo) continue;
      p.tEst += dt;
      if (p.reac > 0 && (p.reac -= dt) <= 0) { p.reac = 0; p.est = p.huye ? 'huye' : 'agacha'; p.tEst = 0; if (p.huye) { this._enManzana(p.mz, p.s, p.fila, o); p.sH = Math.cos(o.a) * (p.x - p.dx) + Math.sin(o.a) * (p.z - p.dz) >= 0 ? 1 : -1; } }
      const d = Math.hypot(p.x - j.p.x, p.z - j.p.z), cerca = (d < 2.4 || d < 3.5 && j.vel() > 7) && Math.abs(j.p.y - p.y) < 3 && p.est !== 'huye' && p.est !== 'agacha';   // medio paso a un lado si pasa corriendo cerca (o la tiene delante)
      p.aparta = tiende(p.aparta, cerca ? 1 : 0, 0.25, dt);
      // quien pasea sola se para de vez en cuando a mirar un escaparate (v20261223x): frena en 0,4 s, mira unos segundos y sigue
      if (p.est === 'anda' && !p.parado && !p.lider && !p.con && p.aparta < 0.1 && d > 6) {
        p.tPausa = (p.tPausa ?? 6 + p.semilla * 28) - dt;
        if (p.tPausa <= 0) { p.est = 'mira'; p.tEst = 0; p.dPausa = 3 + (p.semilla * 53 % 1) * 4; p.tPausa = 16 + (p.semilla * 977 + this.tf * 0.37) % 1 * 30; }
      }
      let v = p.parado ? 0 : p.v * (1 - 0.6 * p.aparta), du = 0;   // apartada, sigue andando más despacio: no se queda plantada delante de Vega
      if (p.est === 'huye') {
        v = p.sH * p.vh; du = 1.3 * dt;                                    // 2,6 pasos por segundo
        const lejos = Math.hypot(p.x - p.dx, p.z - p.dz) > 40, oculto = Math.hypot(p.x - cx, p.z - cz) > 50 || (p.x - cx) * Camara.fx + (p.z - cz) * Camara.fz < 0;
        if (this.tf - p.tAlarma > p.calma) { p.est = p.parado ? 'parado' : 'anda'; p.tEst = 0; }
        if (lejos && oculto) { p.vivo = false; continue; }                  // dobla una esquina: se recoloca al repartir
      } else if (p.est === 'agacha') { v = 0; if (this.tf - p.tAlarma > p.calma) { p.est = 'levanta'; p.tEst = 0; } }
      else if (p.est === 'mira') { v *= Math.max(0, 1 - p.tEst * 2.5); du = Math.abs(v) * dt / (2 * GENTE_V.paso * p.ap.alto / 1.7 * Math.sqrt(Math.max(Math.abs(v), 0.3) / 1.4)); if (p.tEst > p.dPausa) { p.est = 'anda'; p.tEst = 0; } }
      else if (p.est === 'levanta') { v = 0; if (p.tEst > 2.3) { p.est = p.parado ? 'parado' : 'anda'; p.tEst = 0; } }
      else du = Math.abs(v) * dt / (2 * GENTE_V.paso * p.ap.alto / 1.7 * Math.sqrt(Math.max(Math.abs(v), 0.3) / 1.4));
      const l = p.lider;
      if (l && (!l.vivo || l.mz !== p.mz)) p.lider = null;                 // a quien seguía se ha recolocado: sigue solo, a su paso
      else if (l && p.est === 'anda' && l.est === 'anda') {
        // en grupo, a la misma distancia detrás de quien acompaña (en su fila), con lo que ande: si se aparta, se apartan los dos.
        // Si se ha separado (tras huir o agacharse), lo recupera a 0,8 m/s como mucho, sin saltos
        const A = p.mz.x1 - p.mz.x0 - 2 * p.fila, B = p.mz.z1 - p.mz.z0 - 2 * p.fila, Lp = 2 * (A + B);
        v = l.v * (1 - 0.6 * l.aparta); let e = this._mapa(p.mz, l.s + v * dt, l.fila, p.fila) + p.gap - (p.s + v * dt); e = ((e % Lp) + 1.5 * Lp) % Lp - 0.5 * Lp;
        v += limita(e / Math.max(dt, 1e-4), -0.8, 0.8); du = Math.abs(v) * dt / (2 * GENTE_V.paso * p.ap.alto / 1.7 * Math.sqrt(Math.max(Math.abs(v), 0.3) / 1.4));
      }
      p.s += v * dt; p.va = Math.abs(v); p.u = (p.u + du) % 1; p.fase += Math.abs(v) * dt * 3.4;
      this._enManzana(p.mz, p.s, p.fila + p.aparta * 0.9, o); p.x = o.x; p.z = o.z;
      if (p.est === 'anda' && p.tEst < 0.5 && p.tPausa !== undefined && !p.parado && !p.lider) { const k = Math.min(1, p.tEst * 2); p.s -= v * dt * (1 - k); p.va *= k; }      // al reanudar, arranca en medio segundo
      const a = p.est === 'agacha' || p.est === 'levanta' || p.est === 'mira' && p.va < 0.4 ? o.a + PI / 2 : p.parado && p.est !== 'huye' ? p.af : o.a + (v < 0 ? PI : 0);
      p.a = haciaAngulo(p.a, a, 7 * dt);
      // mirar a Vega: la cabeza hasta 60° y el pecho hasta 15°, con un muelle de 0,35 s
      const rel = anguloCorto(Math.atan2(j.p.z - p.z, j.p.x - p.x) - p.a) * GRA, ve = d < P.mira && Math.abs(rel) < 100 && Math.abs(j.p.y - p.y) < 6 && (p.est === 'anda' || p.est === 'parado');
      if (ve) p.tMira = 0; else if (d > P.deja || !p.mirando) p.tMira += dt;
      p.mirando = ve || p.mirando && p.tMira < P.olvida && Math.abs(rel) < 110;
      p.hyA = tiende(p.hyA, p.mirando ? limita(rel, -75, 75) : 0, 0.12, dt); p.hc = limita(p.hyA * 0.2, -15, 15); p.hy = p.hyA - p.hc;
    }
  },
};

// «avisa» lleva texto del HUD. El aviso de ataque se llama «amenaza».
for (const evento of ['amenaza', 'carga', 'impacto', 'ondazo', 'embiste', 'rompiente', 'rompe']) {
  Eventos.cuando(evento, (e, fuerza, x, y, z) => {
    if (fuerza?.silencio) return;              // golpe por la espalda (H5.2d): la calle no se entera
    const p = e?.p || e;
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.z)) return;
    const golpe = evento === 'impacto' && Number.isFinite(x) && Number.isFinite(z);
    Vida.alarma(golpe ? x : p.x, golpe ? z : p.z,
      evento === 'rompiente' || evento === 'rompe' ? CFG.calle.explosion : CFG.calle.alarma);
  });
}
