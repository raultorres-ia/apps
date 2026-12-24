// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · estaciones y tren por dentro (H5.4b, docs/DISENO-H5-4.md §1.9, §4.4 y §4.5). Las estaciones (andenes, escaleras y
// placas) las genera Ciudad._estaciones; aquí, su sitio sobre la vía, los rótulos, las paradas del tren en juego libre, el vagón
// hueco y el viaje rápido.
'use strict';
const Estaciones = {
  lista: null,          // Ciudad.ESTACIONES con «s», el punto de la vía frente al centro del andén
  rotulos: null,

  // s de cada estación sobre Ciudad.via (el punto de la vía más cercano a su centro). Se calcula una vez: la vía no cambia
  calcula() {
    if (this.lista) return this.lista;
    const v = Ciudad.via, o = { x: 0, z: 0, a: 0 };
    for (const e of Ciudad.ESTACIONES) {
      let mejor = 0, d = 1e18;
      for (let s = 0; s < v.largo; s += 0.5) { v.en(s, o); const q = (o.x - e.x) ** 2 + (o.z - e.z) ** 2; if (q < d) { d = q; mejor = s; } }
      for (let s = mejor - 0.5; s <= mejor + 0.5; s += 0.01) { v.en(s, o); const q = (o.x - e.x) ** 2 + (o.z - e.z) ** 2; if (q < d) { d = q; e.s = s; } }
      if (e.s === undefined) e.s = mejor;
    }
    // cajas de la ciudad que se meten en el hueco del vagón a lo largo de la vía (dos esquinas de edificio, junto a las curvas):
    // el tren macizo las atraviesa sin más; con Vega dentro no cuentan (Mundo.ignora)
    const M = Mundo.deCiudad(), cortan = new Set();
    for (let s = 0; s < v.largo; s += 0.5) { v.en(s, o); for (const w of [-1.3, -0.65, 0, 0.65, 1.3]) { const i = M.dentro(o.x - w * Math.sin(o.a), CFG.tren.alto + 0.4, o.z + w * Math.cos(o.a), 0.05, 2.5, 0); if (i >= 0 && i < (Ciudad.nBase || M.n)) cortan.add(i); } }
    this.cortan = Array.from(cortan);
    return (this.lista = Ciudad.ESTACIONES.slice().sort((a, b) => a.s - b.s));
  },
  porId(id) { return this.calcula().find(e => e.id === id) || null; },

  // ---- paradas (paso 41, §1.9): solo en juego libre. Para con el vagón 2 en el centro del andén, espera, abre y cierra las puertas
  // y sigue. forzado: PRUEBA.paradas(false) las apaga (pruebas que necesitan el tren de antes)
  forzado: null,
  averia() {
    this.reinicia();
    const e = this.porId('tejares'), t = Vida.trenes[0], q = this._estado(t);
    t.vel = t.quiere = 0;
    Object.assign(q, { i: this.calcula().indexOf(e), ctl: true, parado: true, abiertas: true, abre: 1 });
    Trenes.pon(this._sitio(e));
  },
  reanuda() {
    const q = Vida.trenes[0]?.est;
    if (q?.parado) q.t = CFG.estaciones.cierra;
  },
  contieneBoya(e) {
    // Deja los dos extremos para los pasajeros. El vagón averiado está inmóvil.
    const v = e.vagon, p = e.p, r = e.C.radio, x = p.x - v.x, z = p.z - v.z;
    const u = x * v.c + z * v.s, w = z * v.c - x * v.s;
    const a = limita(u, -5, 5), b = limita(w, r - 1.35, 1.35 - r);
    const y = limita(p.y, v.y + .35 + r, v.y + 3 - r);
    if (a !== u || b !== w) {
      const du = a !== u ? 0 : e.v.x * v.c + e.v.z * v.s, dw = b !== w ? 0 : e.v.z * v.c - e.v.x * v.s;
      e.v.x = du * v.c - dw * v.s; e.v.z = du * v.s + dw * v.c;
      p.x = v.x + a * v.c - b * v.s; p.z = v.z + a * v.s + b * v.c;
    }
    if (y !== p.y) { p.y = y; e.v.y = 0; }
  },
  paradas() { return Misiones.id === 'polizones' || this.forzado !== false && !Misiones.id && !Libre.carrera && !Libre.patrulla && !Guion.fase && !Juego.escena; },
  _sitio(e) { return e.s + 2 * (CFG.tren.largo + 0.8); },            // dónde tiene que estar la cabeza del tren
  // metros que le faltan al tren para su parada en e (negativo si ya la ha pasado un poco)
  falta(t, e) { const L = Ciudad.via.largo; let d = (((this._sitio(e) - t.s) % L) + L) % L; if (d > L - 2) d -= L; return d; },
  _estado(t) { return t.est || (t.est = { ctl: false, i: -1, t: 0, parado: false, sale: -1, sDesde: 0, abre: 0, abiertas: false }); },
  // con misión, carrera, patrulla o guion, las estaciones no cuentan para los choques: la
  // ciudad se comporta como antes de la H5.4b y las misiones no cambian (§1.8). Se ven igual
  _apaga() {
    const fuera = !!(Misiones.id && Misiones.id !== 'polizones' && !MISIONES[Misiones.id]?.moto || Libre.carrera || Libre.patrulla || Guion.fase) && Mundo.capaActual === 'ciudad';
    Mundo.hasta = fuera ? Ciudad.nBase : Infinity; Mundo.finHasta = Ciudad.nFin || 0;
  },
  banco: null,
  // Una patrulla nueva desactiva los choques del andén y las paradas. En Gradas y Vergel
  // su radio alcanza la estación, incluso cuando la patrulla está en otra azotea.
  enTrayecto(p) {
    if (this.dentro || this.banco || Jugador.sobre?.vagon) return true;
    for (const e of Ciudad.ESTACIONES) {
      const u = e.eje === 'z' ? p.z - e.z : p.x - e.x, w = e.eje === 'z' ? p.x - e.x : p.z - e.z;
      if (Math.abs(u) <= 20.5 && Math.abs(w) <= 9.5 && p.y >= CFG.tren.alto && p.y < CFG.tren.alto + 5) return true;
      if (u >= 20 && u <= 50 && Math.abs(w - e.lado * 7.8) <= 1.7) {
        const t = e.tramos[u < 34 ? 0 : 1], altura = mezcla(t.ya, t.yb, limita((u - t.u0) / (t.u1 - t.u0), 0, 1));
        if (p.y >= altura - .5 && p.y <= altura + 2) return true;
      }
    }
    return false;
  },
  bancoCerca() {
    const j = Jugador, p = j.p;
    if (j.modo !== 'suelo' || j.sobre || j.agacha || Math.abs(p.y - CFG.tren.alto - .3) > .12 ||
        Juego.estado !== 'jugando' || Interiores.fijo || Misiones.id || !this.paradas() || Combate.enCombate()) return null;
    for (const b of Ciudad.bancos) {
      const dx = p.x - b.x, dz = p.z - b.z;
      if (dx * Math.sin(b.rumbo) - dz * Math.cos(b.rumbo) >= -.05 &&
          Math.hypot(dx, dz) <= CFG.estaciones.banco.alcance) return b;
    }
    return null;
  },
  _espera() {
    const j = Jugador, E = Entrada;
    if (this.banco) {
      if (E.usa('moto') || this.bancoCerca() !== this.banco || j.deseo(this._o) || E.tiene('salto') || E.pulsos.salto ||
          E.pulsos.esquiva || E.pulsos.picado || E.pulsos.golpe || E.pulsos.fuerte || E.pulsos.geiser) this.levanta();
      return;
    }
    if (!E.pulsos.moto) return;
    const b = this.bancoCerca();
    if (!b || !E.usa('moto')) return;
    this.banco = b; j.rumbo = b.rumbo; j.p.x = b.x; j.p.z = b.z; j.v.x = j.v.z = 0;
    Vera.fuerza('sentada');
    // La parada en curso conserva su reloj. En otro caso adelantamos ambos trenes hasta la última parte
    // de la frenada, sin emitir avisos de las paradas omitidas ni adelantar el resto de la ciudad.
    const i = this.calcula().indexOf(b.e), paso = CFG.paso;
    // Si está a un solo paso de parar, el aviso debe salir en el paso normal, con sonido.
    if (Vida.trenes.some(t => this.parada(t) === b.e && t.est.t < CFG.estaciones.cierra - 1 || this._llegando(t, b.e, i))) return;
    if (this.hueco) this._macizo();
    for (let n = 0; n < 210 / paso; n++) {
      this._horario(paso, true);
      Vida.avanzaTrenes(paso);
      for (const t of Vida.trenes) {
        if (!this._llegando(t, b.e, i)) continue;
        Vida.colocaTrenes();
        if (n > 1) Interiores.tFunde = CFG.interiores.funde;
        return;
      }
    }
    Vida.colocaTrenes();
  },
  _llegando(t, e, i) {
    if (t.est?.i !== i || t.est.parado || t.est.sale === i) return false;
    const d = this.falta(t, e), S = CFG.estaciones;
    // Al volver de una misión puede pasar a toda velocidad sin espacio para frenar.
    return d <= S.banco.antes && t.vel * t.vel <= 2 * S.frena * (d + S.umbral);
  },
  _visita() {
    const p = Jugador.p, vistas = Guardado.partida.estaciones;
    if (vistas.length === Ciudad.ESTACIONES.length || Math.abs(p.y-CFG.tren.alto-.3) > .25 ||
        Jugador.modo !== 'suelo' || Misiones.id || !this.paradas() || Juego.estado !== 'jugando') return;
    for (const e of Ciudad.ESTACIONES) {
      const u = e.eje === 'z' ? p.z-e.z : p.x-e.x, w = Math.abs(e.eje === 'z' ? p.x-e.x : p.z-e.z);
      if (Math.abs(u)>20 || w>9 || vistas.includes(e.id)) continue;
      if (this.dentro ? this.parada(this.hueco) === e : !Jugador.sobre && w>=3) {
        vistas.push(e.id); Guardado.guarda(); break;
      }
    }
  },
  paso(dt) {
    this._apaga();
    this._visita();
    this._espera();
    this._horario(dt, false);
  },
  _horario(dt, adelanta) {
    const T = CFG.tren, S = CFG.estaciones, l = this.calcula(), on = this.paradas();
    for (const t of Vida.trenes) {
      const q = this._estado(t);
      if (Misiones.id === 'polizones' && t === Vida.trenes[0]) { t.quiere = 0; continue; }
      if (!on) { if (q.ctl) this._suelta(t); continue; }
      q.ctl = true;
      if (q.parado) {
        t.quiere = 0; q.t += dt;
        if (q.t >= S.abre && q.t < S.cierra) q.abiertas = true;
        if (q.t >= S.cierra && q.abiertas && !this._retiene(t, q, dt)) q.abiertas = false;
        if (q.t >= S.espera && !q.abiertas && q.abre <= 0) { q.parado = false; q.sale = q.i; q.sDesde = t.s; t.quiere = T.velocidad; if (!adelanta) Eventos.emite('trenSale', t, l[q.i]); }
      } else {
        if (q.sale >= 0 && t.s - q.sDesde > 10) q.sale = -1;
        let mejor = -1, d = 1e9;
        for (let i = 0; i < l.length; i++) { if (i === q.sale) continue; const f = this.falta(t, l[i]); if (f >= -S.umbral && f < d) { d = f; mejor = i; } }
        q.i = mejor;
        t.quiere = Math.min(T.velocidad, Math.sqrt(2 * S.frena * Math.max(0, d - 0.5)));
        if (t.vel < 0.1 && Math.abs(d) < S.umbral) { q.parado = true; q.t = 0; t.quiere = 0; if (!adelanta) Eventos.emite('trenLlega', t, l[mejor]); }
      }
      q.abre = haciaValor(q.abre, q.abiertas ? 1 : 0, dt / S.abrePuerta);
    }
  },
  // las puertas no se cierran con Vega en el umbral: esperan mientras siga allí y, a los 3 s, se cierran apartándola hacia el lado
  // donde tiene más cuerpo (dentro o fuera del vagón)
  _retiene(t, q, dt) {
    if (t !== this.hueco) return false;
    const p = Jugador.p, R = CFG.cuerpo.radio;
    for (const g of this._vag) {
      const v = g.v, ax = p.x - v.x, az = p.z - v.z, u = ax * v.c + az * v.s, w = -ax * v.s + az * v.c;
      if (Math.abs(w) < 1.35 - R || Math.abs(w) > 2.9 || p.y < v.y - 0.5 || p.y > v.y + 2.6) continue;
      const k = this.PUERTAS.findIndex((d, i) => g.abre[i] && Math.abs(u - d) < 0.65 + R);
      if (k < 0) continue;
      q.tRet = (q.tRet || 0) + dt;
      if (q.tRet < CFG.estaciones.empuja) return true;
      const sg = Math.sign(w), w2 = Math.abs(w) >= 1.475 ? sg * 3.6 : sg * 0.8;
      p.x = v.x + u * v.c - w2 * v.s; p.z = v.z + u * v.s + w2 * v.c; if (Math.abs(w2) > 3) p.y = Math.max(p.y, v.y + 0.31);
      Jugador.pa.x = p.x; Jugador.pa.z = p.z; q.tRet = 0; Eventos.emite('puertaEmpuja', Jugador);
      return false;
    }
    q.tRet = 0; return false;
  },
  // fuera de juego libre: el tren vuelve a su marcha de siempre y las puertas se cierran
  _suelta(t) { const q = t.est; t.quiere = CFG.tren.velocidad; q.ctl = q.parado = q.abiertas = false; q.abre = 0; q.i = q.sale = -1; q.t = 0; },
  reinicia() { this._ofrecido = false; this._sube = null; this._apaga(); this.levanta(); this._levanta = this._candidato = null; if (this._barra) this._sinBarra(); this._tQuieta = 0; this._vAnt = null; if (this.hueco) this._macizo(); this.hueco = null; this._vag = []; this.dentro = null; Interiores.vagon = null; Mundo.ignora = null; for (const t of Vida.trenes) if (t.est) { if (t.est.ctl) t.quiere = CFG.tren.velocidad; t.est = null; } },
  // estación donde está parado el tren (o null) y cuánto tienen abiertas las puertas (0-1)
  parada(t) { const q = t.est; return q && q.parado ? this.calcula()[q.i] : null; },

  // ---- vagón hueco (paso 42, §1.9 y §4.5). El tren parado en la estación donde está Vega pasa sus vagones 1, 2 y 3 a un juego de
  // piezas (Mundo.moviles, en el sitio de cada caja maciza); vuelve a macizo cuando ella no está dentro y el tren se ha alejado
  // 60 m. Medidas en el sistema del vagón: u a lo largo (como su «a»), w de través e y absoluta. Por dentro, 14,8 × 2,7 m y 2,65 de
  // alto (suelo a 18,35). Las ventanas van de 0,5 a 2,4 m sobre el suelo (el diseño decía de 0,95 a 2,05, pero Vega mide 1,8 y no
  // cabría para salir por ellas en el paso 43) y las puertas miden 1,3 × 2,4, a ±4,5 m del centro de cada vagón.
  PUERTAS: [-4.5, 4.5],
  hueco: null, _vag: [], dentro: null,
  _defs() {
    if (this._d) return this._d;
    const y = CFG.tren.alto, S = y + 0.35, d = [], pon = (tipo, lx, lz, y0, hx, hz, alto, extra) => d.push(Object.assign({ tipo, lx, lz, y: y0, hx, hz, alto }, extra));
    pon('suelo', 0, 0, y, 7.9, 1.6, 0.35);
    pon('techo', -4.25, 0, y + 3, 3.65, 1.6, 0.4); pon('techo', 4.25, 0, y + 3, 3.65, 1.6, 0.4);   // escotilla de 1,2 × 1,2 en el centro
    for (const s of [-1, 1]) pon('techo', 0, s * 1.1, y + 3, 0.6, 0.5, 0.4);
    for (const s of [-1, 1]) pon('pared', s * 7.51, 0, S, 0.11, 1.6, 2.65);                       // testeros
    for (const s of [-1, 1]) {
      const w = s * 1.475;
      // Deja 1,9 m libres entre el alféizar y el dintel, como en la malla.
      for (const u of [-6.275, 0, 6.275]) pon('pared', u, w, S, u ? 1.125 : 3.85, 0.125, 0.5);
      for (const u of [-5.3, -3.7, 0, 3.7, 5.3]) pon('pared', u, w, S + 0.5, 0.15, 0.125, 1.9);                                           // montantes
      pon('pared', 0, w, S + 2.4, 7.4, 0.125, 0.25);                                                                                  // dintel
      this.PUERTAS.forEach((u, p) => {
        for (const k of [-1, 1]) pon('pared', u + k * 0.325, s * 1.5, S, 0.325, 0.05, 2.4, { hoja: true, p, k, s, u });
        pon('estribo', u, s * 2.2, y + 0.2, 0.65, 0.6, 0.15, { p, s });                              // tapa el hueco hasta el andén
      });
    }
    return (this._d = d);
  },
  // por paso, después de mover los trenes (Vida.paso y Vida.colocaTrenes)
  mueve(dt) {
    this._decide();
    for (const g of this._vag) this._pose(g, dt);
    this._asiento(); this._dentroDe(); this._escotilla(dt); this._viajero(dt);
  },
  // ---- paso 43: sentarse, la barra, el vaivén y el viaje rápido
  // sitios libres para Vega (u, lado) en los bancos, fuera de los de los pasajeros con cualquier calidad
  // Los montantes van en el canto del asiento, sin ocupar el hueco de la puerta ni partir el pasillo.
  BARRAS: [[-7.32, .92], [-3.52, -.92], [0, .92], [3.52, -.92], [7.32, -.92]],
  ASIENTOS_TRAMOS: [[-6.3, 2.1], [0, 6.9], [6.3, 2.1]],
  SITIOS: [[-3, 1], [2.8, 1], [.88, -1], [-6.4, 1], [6.4, -1]],
  sentada: null, _levanta: null, _tQuieta: 0, _barra: false, _vAnt: null, _o: { x: 0, z: 0, m: 0 },
  _viajero(dt) {
    const j = Jugador, g = this.dentro, t = this.hueco, S = CFG.estaciones, V = S.sienta;
    // al arrancar y frenar el tren, el cuerpo se balancea (con movimiento reducido, no)
    if (t && g && dt > 0) { const a = (t.vel - (this._vAnt ?? t.vel)) / dt; this._vAnt = t.vel; Vera.vaiven = Opciones.movimientoReducido ? 0 : Math.max(-1, Math.min(1, -a / 4)) * S.vaiven; }
    else { if (!g) this._vAnt = null; Vera.vaiven = 0; }
    if (!g) this._ofrecido = false;
    if (Misiones.id === 'polizones') { this._tQuieta = 0; return; }
    // Al cruzar la puerta, aunque siga andando. Cambiar de parada no es volver a subir.
    if (g && !this._ofrecido && dt > 0 && this.paradas() && Juego.estado === 'jugando' && j.modo !== 'moto') {
      this._ofrecido = true;
      Eventos.emite('panelParadas');
    }
    const quiere = j.deseo(this._o) || Entrada.tiene('salto');
    if (this.sentada) {
      const s = this.sentada;
      if (s.g !== g || j.modo !== 'suelo' || quiere || Juego.escena) this.levanta();
      // El panel pausa la simulación. Esperar a que termine el gesto y abrirlo una sola vez.
      else if (s.espera > 0 && (s.espera -= dt) <= 0 && this.paradas() && Juego.estado === 'jugando') Eventos.emite('panelParadas');
      return;
    }
    if (!g || j.modo !== 'suelo' || Juego.escena || Guion.fase) { this._tQuieta = 0; if (!g) this._levanta = null; if (this._barra) this._sinBarra(); return; }
    // Antes de _cuerposMoviles Vega aún ocupa el marco del paso anterior.
    const v = g.v, ax = j.p.x - v.xa, az = j.p.z - v.za, u = ax * v.ca + az * v.sa, w = -ax * v.sa + az * v.ca;
    let sit = null; for (const q of this.SITIOS) if (Math.hypot(u - q[0], w - q[1] * V.w) < V.r) sit = q;
    if (sit !== this._candidato) { this._tQuieta = 0; this._candidato = sit; }
    if (!sit) this._levanta = null;                                                                  // tras levantarse (también saltando), no se vuelve a sentar hasta salir del sitio
    const rel = j.sobre ? Math.hypot(j.v.x, j.v.z) : Math.hypot(j.v.x - v.vx, j.v.z - v.vz);      // sobre una pieza, j.v ya es relativa
    if (quiere || rel > 0.8) { this._tQuieta = 0; if (this._barra) this._sinBarra(); return; }
    this._tQuieta += dt;
    if (sit && sit !== this._levanta && this._tQuieta >= V.t) this.sienta(g, sit);
    else if (!sit && !this._barra && this._tQuieta >= S.barra && !Vera.forzada &&
      this.BARRAS.some(([a, b]) => Math.hypot(u - a, w - b) <= S.alcanceBarra)) { this._barra = true; Vera.fuerza('barra'); }
  },
  // sentada, en el sitio del banco: antes de mirar si está dentro (el viaje rápido mueve el tren de golpe). Con la pose de antes del
  // vagón: _cuerposMoviles la lleva luego con él. Su velocidad, la de quieta en el vagón (respecto al suelo que la lleva)
  _asiento() {
    const s = this.sentada; if (!s) return;
    const j = Jugador, v = s.g.v, [u, sd] = s.sitio, w = sd * CFG.estaciones.sienta.w;
    j.p.x = v.xa + u * v.ca - w * v.sa; j.p.z = v.za + u * v.sa + w * v.ca; j.v.x = j.v.z = 0;
    j.rumbo = Math.atan2(sd * v.s, sd * v.c);
  },
  // el vagón hueco en cuyo volumen (paredes incluidas) está p, o null: Jugador._aire hace el control en el aire respecto a él
  marco(p) {
    for (const g of this._vag) {
      const v = g.v, ax = p.x - v.x, az = p.z - v.z, u = ax * v.c + az * v.s, w = -ax * v.s + az * v.c;
      if (Math.abs(u) < 7.9 && Math.abs(w) < 1.75 && p.y > v.y + 0.2 && p.y < v.y + 3) return v;
    }
    return null;
  },
  // tope de cada paso (Jugador.paso): quien empieza el paso dentro de un vagón hueco no sale por sus paredes. Los choques con
  // piezas que se mueven son discretos y, junto a los testeros y en las curvas, una pieza podía meterse en Vega antes del
  // barrido, y Mundo.saca la echaba al lado más cercano, a veces fuera. Por las puertas abiertas y por la escotilla se sale
  // como siempre. Por la ventana, solo durante el salto guiado.
  enVagon(p) {
    if (!this.hueco) return null;
    for (const g of this._vag) {
      const v = g.v, ax = p.x - v.x, az = p.z - v.z, u = ax * v.c + az * v.s, w = -ax * v.s + az * v.c;
      if (Math.abs(u) < 7.775 && Math.abs(w) < 1.475 && p.y > v.y + 0.2 && p.y < v.y + 2.9) return g;
    }
    return null;
  },
  contiene(j, g) {
    const p = j.p, v = g.v, R = CFG.cuerpo.radio, T = this.hueco, k = T && T.est ? T.est.abre : 0;
    if (p.y > v.y + 2.9 || p.y < v.y + 0.2) return;                    // por la escotilla, o se ha caído (no pasa: el suelo)
    const ax = p.x - v.x, az = p.z - v.z, u = ax * v.c + az * v.s, w = -ax * v.s + az * v.c, U = 7.4 - R - 0.03, W = 1.35 - R - 0.03;      // con holgura: pegada a la pared, Mundo.saca la movía
    let puerta = false; if (k > 0.5) this.PUERTAS.forEach((d, i) => { if (g.abre[i] && Math.abs(u - d) < 0.65 - R + 0.05) puerta = true; });
    // la cabeza, bajo el techo (2,65 m sobre el suelo), salvo bajo la escotilla o subiendo por ella
    const tope = v.y + 3 - j.alto - 0.02;
    if (p.y > tope && !this._sube && (Math.abs(u) > 0.75 || Math.abs(w) > 0.75)) { p.y = tope; if (j.v.y > 0) j.v.y = 0; }
    // En el pasillo, el límite lateral es el frente del banco. Deja libre el vestíbulo entre bancos.
    // Al sentarse se recoge la pierna. Al salir por la ventana, cruzaVentana ya la eleva sobre el asiento.
    const nu = limita(u, -U, U);
    let ancho = W;
    if (!this.sentada && !j.ventana) for (const tramo of this.ASIENTOS_TRAMOS) {
      // Incluye los postes que sobresalen 9,5 cm de los extremos del banco central.
      if (Math.abs(nu - tramo[0]) < tramo[1] / 2 + R + (tramo[0] === 0 ? .10 : 0)) { ancho = .89 - R - .02; break; }
    }
    const nw = puerta || j.ventana ? w : limita(w, -ancho, ancho);
    if (nu === u && nw === w) return;
    p.x = v.x + nu * v.c - nw * v.s; p.z = v.z + nu * v.s + nw * v.c;
    // fuera la velocidad hacia la pared (respecto al vagón; si va sobre una pieza, ya es relativa)
    const bx = j.sobre ? 0 : v.vx, bz = j.sobre ? 0 : v.vz, ru = (j.v.x - bx) * v.c + (j.v.z - bz) * v.s, rw = -(j.v.x - bx) * v.s + (j.v.z - bz) * v.c;
    const cu = nu !== u && ru * Math.sign(u) > 0 ? ru : 0, cw = nw !== w && rw * Math.sign(w) > 0 ? rw : 0;
    j.v.x -= cu * v.c - cw * v.s; j.v.z -= cu * v.s + cw * v.c;
    // Un resto minúsculo al girar el vagón no debe convertirse en carrera a lo largo del banco.
    if (cw && j.sobre && j.modo === 'suelo' && j.deseo(this._o) &&
        Math.abs(this._o.x * v.c + this._o.z * v.s) < .05) j.v.x = j.v.z = 0;
  },
  // Barrido en el mismo marco interpolado que usa la malla. La caja libre ya deja el objetivo
  // por encima de los asientos y por debajo de los asideros. Solo faltan los postes y la escalera.
  limitaVista(cam, q, x, y, z) {
    const L = CFG.estaciones.camara, r = L.margen, c = Math.cos(cam.vA), s = Math.sin(cam.vA), v = cam.vagAnt;
    const ax = x - cam.vX, az = z - cam.vZ, bx = q.x - cam.vX, bz = q.z - cam.vZ;
    const u = limita(ax*c + az*s, -L.u, L.u), w = limita(az*c - ax*s, -L.w, L.w);
    const base = v.y + .35 + L.suelo, tope = v.y + 3 - L.techo;
    y = limita(y, base, tope);
    const du = limita(bx*c + bz*s, -L.u, L.u) - u, dw = limita(bz*c - bx*s, -L.w, L.w) - w;
    const dy = limita(q.y, base, tope) - y;
    // La escalerilla (u 0, w -0,92; 0,30 × 0,05 m) frena la vista con un borde blando: cuanto más hondo pasa el rayo por su caja
    // (con margen), más se acerca la cámara a la cara de entrada. Con el choque seco, al girar, saltaba de w -1,17 a -0,74 en un
    // fotograma (probador 22-12, v20261222f). Si el rayo cruza la escalerilla de verdad, se para en la cara, como antes.
    const m = r + .15, hu = .15 + m, hw = .025 + m, w0 = w + .92;
    const t0 = Math.min(1, L.max / (Math.hypot(du, dy, dw) || 1));
    let t = t0;
    const tE = this._entraVista(u, w0, du, dw, hu, hw, t);
    if (tE < t) {
      const hondo = k => Math.min(hu - Math.abs(u + du*k), hw - Math.abs(w0 + dw*k));
      // la hondura es cóncava a trozos: su máximo está en un extremo o en un vértice
      const cand = [tE, t];
      if (du) cand.push(-u / du);
      if (dw) cand.push(-w0 / dw);
      for (const sa of [1, -1]) for (const sb of [1, -1]) {
        const den = sa*du - sb*dw;
        if (den) cand.push((hu - hw - sa*u + sb*w0) / den);
      }
      let p = 0;
      for (const k of cand) if (k >= tE && k <= t) p = Math.max(p, hondo(k));
      // a menos de 8 cm de la escalerilla de verdad, ya frena del todo: la cámara no se le acerca más
      t -= Math.min(1, p / (m - .08)) * (t - tE);
    }
    // Con el rayo casi paralelo a la escalerilla, la cara de entrada corre deprisa al girar: lo que recorta cambia como mucho
    // 0,2 m por fotograma (se olvida al salir del vagón o tras una pausa)
    const largo = Math.hypot(du, dy, dw), tira = (t0 - t) * largo, antes = Juego.t - (cam._tiraT ?? -9) < .1 ? cam._tira : tira;
    const tiraL = limita(tira, antes - .2, antes + .2);
    if (largo > 1e-6) t = t0 - tiraL / largo;
    cam._tira = tiraL; cam._tiraT = Juego.t;
    let a = u + du*t, b = w + dw*t;
    // las barras son finas: no acortan la vista (al girar, la cámara saltaba de 0,5 a 1,8 m al pasar por detrás de un poste; probador
    // 22-12). Si la cámara acabaría dentro de una, sale en línea recta desde su centro hasta el borde del círculo: con la cara más
    // cercana de una caja cambiaba de cara de golpe (0,4 m, probador 22-12, v20261222f)
    for (const p of this.BARRAS) {
      const ex = a - p[0], ez = b - p[1], R = .03 + r, d = Math.hypot(ex, ez);
      if (d >= R) continue;
      if (d > 1e-6) { a = p[0] + ex / d * R; b = p[1] + ez / d * R; } else b = p[1] + (w < p[1] ? -R : R);
      // sin pasar de L.max del pivote
      const lu = a - u, lw = b - w, ly = dy*t, l = Math.hypot(lu, ly, lw);
      if (l > L.max - .01) { const k = (L.max - .01) / l; a = u + lu*k; b = w + lw*k; }
    }
    q.x = cam.vX + a*c - b*s; q.z = cam.vZ + a*s + b*c; q.y = y + dy*t;
  },
  // entrada del rayo en una caja centrada (2D, u y w) antes de t; si no entra, o ya sale de dentro, Infinity
  _entraVista(u, w, du, dw, hu, hw, t) {
    let t0 = -Infinity, t1 = Infinity;
    for (const [x, dx, h] of [[u, du, hu], [w, dw, hw]]) {
      if (Math.abs(dx) < 1e-12) { if (x <= -h || x >= h) return Infinity; continue; }
      let a = (-h - x) / dx, b = (h - x) / dx;
      if (a > b) { const k = a; a = b; b = k; }
      t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    }
    return t0 < t1 && t0 >= 0 && t0 < t ? t0 : Infinity;
  },
  _sinBarra() { this._barra = false; if (Vera.forzada === 'barra') Vera.fuerza(null); },
  sienta(g, sitio) {
    if (this._barra) this._sinBarra();
    this.sentada = { g, sitio, espera: CFG.estaciones.sienta.mezcla }; this._tQuieta = 0;
    Jugador.rumbo = Math.atan2(sitio[1] * g.v.s, sitio[1] * g.v.c); Vera.fuerza('sentada');
    Eventos.emite('sienta');
  },
  levanta() {
    if (!this.sentada && !this.banco) return;
    if (this.sentada) this._levanta = this.sentada.sitio;
    this.sentada = this.banco = null;
    if (Vera.forzada === 'sentada') Vera.fuerza(null);
  },
  // viaje rápido: el tren de Vega aparece llegando a la estación elegida, tras un fundido. Los dos trenes se corren lo mismo (no se
  // juntan) y salen de cualquier parada. A la misma estación en la que está parado, nada
  viaja(id) {
    const t = this.hueco, l = this.calcula(), e = l.find(x => x.id === id), S = CFG.estaciones;
    if (!t || !e || !this.dentro || Misiones.id || !this.paradas()) return false;
    const q = this._estado(t), f = this.falta(t, e);
    if (q.parado && Math.abs(f) < S.umbral) return false;
    // El traslado cambia el marco del vagón de golpe. Vincula primero a Vega al suelo interior.
    if (!this.sentada) {
      const j = Jugador, g = this.dentro;
      this.sienta(g, this.SITIOS[0]); this.sentada.espera = 0;
      j.modo = 'suelo'; j.sobre = g.piezas[0]; j.marco = j.ventana = j.pul = null;
      j.p.y = g.v.y + .35; j.v.y = 0; j.tPulsado = 9; j.acabaPlaneo();
      if (Ola.abierta) Ola.cierra(j);
    }
    let d = f - S.antes; if (d < 0) d += Ciudad.via.largo;
    for (const tr of Vida.trenes) { tr.s += d; const k = this._estado(tr); k.parado = k.abiertas = false; k.abre = 0; k.sale = -1; k.t = 0; }
    t.vel = t.quiere = Math.sqrt(2 * S.frena * (S.antes - 0.5));
    Vida.colocaTrenes(); Object.assign(Jugador.pa,Jugador.p);
    Interiores.tFunde = S.viaje; Eventos.emite('viajeRapido', e);
    return true;
  },
  // rótulo del vagón: «Próxima parada: Vergel» y, parado, «Vergel»
  rotulo() {
    const t = this.hueco, q = t && t.est; if (!q || !this.paradas() || q.i < 0) return '';
    if (Misiones.id === 'polizones') return 'Tejares · Avería';
    const e = this.calcula()[q.i]; return q.parado ? e.nombre : 'Próxima parada: ' + e.nombre;
  },
  // Saltar hacia un hueco en marcha. Primero se sube al alféizar y después se cruza
  // de lado, en el marco del vagón. La caja entera tiene que caber entre los montantes.
  preparaVentana(j) {
    const g = this.dentro, v = g?.v;
    if (!v || j.sobre?.vagon !== v || this.hueco.vel < 1 || !j.deseo(this._o)) return;
    const lado = -this._o.x * v.s + this._o.z * v.c;
    if (Math.abs(lado) < .7) return;
    const u = Math.abs((j.p.x - v.x) * v.c + (j.p.z - v.z) * v.s);
    const r = CFG.cuerpo.radio + CFG.estaciones.ventana.margen;
    if (!(u > .15 + r && u < 3.55 - r || u > 5.45 + r && u <= 7.4 - CFG.cuerpo.radio)) return;
    j.ventana = { v, lado: Math.sign(lado) };
    j.pul = null;
  },
  cruzaVentana(j, dt) {
    const { v, lado } = j.ventana, S = CFG.estaciones.ventana, p = j.p;
    const y = v.y + .35 + S.altura, dy = Math.min(S.sube * dt, Math.max(0, y - p.y));
    const dw = dy > 0 ? 0 : lado * S.lado * dt;
    // _cuerposMoviles ya ha aplicado el avance y el giro de la curva.
    // En la cara interior de una curva se acerca el testero del vagón vecino.
    // Al subir, recoge unos centímetros hacia el centro de la ventana exterior.
    const u = (p.x - v.x) * v.c + (p.z - v.z) * v.s;
    const du = dy > 0 ? limita(limita(u, -6.45, 6.45) - u, -dy, dy) : 0;
    const dx = v.c * du - v.s * dw, dz = v.s * du + v.c * dw;
    if (Mundo.barre(p.x, p.y, p.z, dx, dy, dz, CFG.cuerpo.radio, j.alto, this._choqueVentana)) {
      j.ventana = null; j.v.x = v.vx; j.v.z = v.vz; j.v.y = 0; return;
    }
    p.x += dx; p.y += dy; p.z += dz;
    j.v.x = v.vx + dx / dt; j.v.z = v.vz + dz / dt; j.v.y = dy / dt;
    j.rumbo = Math.atan2(-v.s * lado, -v.c * lado);
    if (((p.z - v.z) * v.c - (p.x - v.x) * v.s) * lado > 1.6 + CFG.cuerpo.radio + S.margen) {
      j.ventana = null; j.marco = null;
    }
  },
  _choqueVentana: {},
  // la escalerilla de la escotilla: saltar debajo la sube hasta el techo de fuera (con un empujón hacia donde mira, para no caer
  // otra vez dentro)
  _escotilla(dt) {
    const j = Jugador, S = CFG.estaciones.escotilla;
    if (j.modo === 'suelo') this._sube = null;
    if (j.modo !== 'aire' || j.ventana) return;
    const b = this._sube;
    if (b) {             // ya por encima del techo: sale de lado, con la marcha del vagón
      const v = b.v; if (b.fuera) return;
      if (j.p.y < v.y + 3.45) {       // por la escalerilla: la lleva al centro de la escotilla (1,2 m para un cuerpo de 0,9)
        // (con la pose de antes del vagón: Jugador._cuerposMoviles la lleva luego con él)
        const ax = j.p.x - v.xa, az = j.p.z - v.za, k = Math.min(1, 20 * dt), u = (ax * v.ca + az * v.sa) * k, w = (-ax * v.sa + az * v.ca) * k;
        j.p.x -= u * v.ca - w * v.sa; j.p.z -= u * v.sa + w * v.ca; return;
      }
      j.v.x = v.vx + v.c * S.lado * b.sg; j.v.z = v.vz + v.s * S.lado * b.sg; b.fuera = true; return;
    }
    const g = this.dentro; if (!g || j.v.y < 4) return;
    // Antes de _cuerposMoviles Vega aún ocupa el marco del paso anterior.
    const v = g.v, ax = j.p.x - v.xa, az = j.p.z - v.za, u = ax * v.ca + az * v.sa, w = -ax * v.sa + az * v.ca;
    if (Math.abs(u) > 0.6 || Math.abs(w) > 0.6) return;
    const sg = Math.sin(j.rumbo) * v.c - Math.cos(j.rumbo) * v.s >= 0 ? 1 : -1;
    j.v.y = Math.max(j.v.y, S.sube); this._sube = { v, sg, fuera: false }; Eventos.emite('escotilla', j);
  },
  _decide() {
    const p = Jugador.p, S = CFG.estaciones, ciudad = Mundo.capaActual === 'ciudad';
    if (this.hueco) { const v = this.hueco.vagones[2]; if (!this.dentro && (!ciudad || Math.hypot(p.x - v.x, p.z - v.z) > S.macizo)) this._macizo(); }
    if (this.hueco || !ciudad) return;
    for (const t of Vida.trenes) {
      const e = this.parada(t);
      if (e && Math.hypot(p.x - e.x, p.z - e.z) < S.hueco + 20 && p.y > 8) { this._huequea(t); return; }
    }
  },
  _huequea(t) {
    const M = Mundo.deCiudad().moviles, D = this._defs();
    this.hueco = t; this._vag = [];
    for (const i of [1, 2, 3]) {
      const v = t.vagones[i], k = M.indexOf(v); if (k < 0) continue;
      const piezas = D.map(d => { const q = Vida.nuevoMovil(d.hx, d.alto, d.hz, d.y); q.hueco = true; q.def = d; q.vagon = v; q.pared = d.tipo === 'pared'; q.techo = d.tipo === 'techo'; return q; });
      M.splice(k, 1, ...piezas); v.hueco = true;
      const g = { v, i, piezas, abre: [false, false] }; this._vag.push(g); this._pose(g, 0);
    }
  },
  _macizo() {
    const M = Mundo.deCiudad().moviles, j = Jugador;
    for (const g of this._vag) {
      const k = M.indexOf(g.piezas[0]); if (k >= 0) M.splice(k, g.piezas.length, g.v); g.v.hueco = false;
      if (j.sobre && j.sobre.vagon === g.v) j.sobre = j.sobre.techo ? g.v : null;
    }
    j.ventana = null; this._sube = null;
    this.hueco = null; this._vag = []; this.dentro = null; Interiores.vagon = null; Mundo.ignora = null;
  },
  // abre: las puertas que caen sobre el andén (a 19 m o menos de su centro); se miran solo con el tren parado
  _pose(g, dt) {
    const v = g.v, c = v.c, s = v.s, q0 = this.hueco.est, k = q0 ? q0.abre : 0;
    if (q0 && q0.parado) { const e = this.calcula()[q0.i]; this.PUERTAS.forEach((u, i) => { g.abre[i] = !!e && Math.abs((v.x + u * c - e.x) * c + (v.z + u * s - e.z) * s) <= 19.2; }); }
    for (const q of g.piezas) {
      const d = q.def; let lx = d.lx;
      if (d.hoja) lx = d.u + d.k * (0.325 + (g.abre[d.p] ? 0.65 * k : 0));
      else if (d.tipo === 'estribo') q.y = g.abre[d.p] && k > 0.5 ? d.y : -60;
      Vida._pon(q, v.x + lx * c - d.lz * s, v.z + lx * s + d.lz * c, v.a, dt);
      if (!dt) { q.vx = v.vx; q.vz = v.vz; }
    }
  },
  _dentroDe() {
    const p = Jugador.p; let d = null;
    for (const g of this._vag) {
      const v = g.v, ax = p.x - v.x, az = p.z - v.z, u = ax * v.c + az * v.s, w = -ax * v.s + az * v.c;
      if (Math.abs(u) < 7.4 && Math.abs(w) < 1.35 && p.y > v.y + 0.2 && p.y < v.y + 3) { d = g; break; }
    }
    this.dentro = d; Interiores.vagon = d ? d.v : null; Mundo.ignora = d && Mundo.capaActual === 'ciudad' && this.cortan.length ? this.cortan : null;
  },

  // ---- dibujo: los rótulos de las placas (un atlas hecho una vez con la letra del sistema; una sola llamada)
  empieza() {
    this.calcula();
    if (!Dibujo.escena || typeof THREE === 'undefined') return;
    const N = Ciudad.ESTACIONES.length, cv = document.createElement('canvas'); cv.width = 512; cv.height = 64 * N;
    const x = cv.getContext('2d');
    if (x && typeof x.fillRect === 'function') {
      x.textAlign = 'center'; x.textBaseline = 'middle';
      Ciudad.ESTACIONES.forEach((e, i) => {
        x.fillStyle = '#f2e8da'; x.fillRect(0, i * 64, 512, 64);
        x.fillStyle = '#1f4a56'; x.font = '700 38px system-ui, sans-serif'; x.fillText(e.nombre.toUpperCase(), 256, i * 64 + 28);
        x.fillStyle = '#25a99a'; x.fillRect(96, i * 64 + 52, 320, 5);
      });
    }
    const tx = new THREE.CanvasTexture(cv); tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter;
    const P = [], UV = [], IX = [], y = CFG.tren.alto + 0.3 + 3.2;
    Ciudad.ESTACIONES.forEach((e, i) => {
      const ez = e.eje === 'z', v0 = 1 - (i + 1) / N, v1 = 1 - i / N;
      for (const s of [-1, 1]) for (const lado of [-1, 1]) {
        const nx = ez ? lado : 0, nz = ez ? 0 : lado, rx = nz, rz = -nx;                    // normal de la cara y derecha de quien la lee
        const cx = (ez ? e.x + s * 5.2 : e.x) + nx * 0.035, cz = (ez ? e.z : e.z + s * 5.2) + nz * 0.035, k = P.length / 3;
        for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(cx + rx * a * 1.7, y + b * 0.32, cz + rz * a * 1.7); UV.push(a < 0 ? 0 : 1, b < 0 ? v0 : v1); }
        IX.push(k, k + 1, k + 2, k, k + 2, k + 3);
      }
    });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); g.setIndex(IX);
    const u = Object.assign({ tRotulo: { value: tx } }, U);
    const m = this.rotulos = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u,
      vertexShader: 'varying vec3 vP; varying vec2 vUv; void main(){ vec4 m=modelMatrix*vec4(position,1.); vP=m.xyz; vUv=uv; gl_Position=projectionMatrix*viewMatrix*m; }',
      fragmentShader: GLSL_COMUN + 'uniform sampler2D tRotulo; varying vec3 vP; varying vec2 vUv; void main(){ vec3 c=pow(texture2D(tRotulo,vUv).rgb,vec3(2.2)); gl_FragColor=vec4(conNiebla(c*(uAmbC*.9+uSolColor*.22+.35+uVent*.25),vP),1.); }' }));
    m.frustumCulled = false; m.visible = false; Dibujo.escena.add(m); Dibujo.extras.push(m);
    this._escaleras(); this._mallasVagon();
  },
  // el vagón hueco por fuera y por dentro (una malla, una copia por vagón), las hojas de las puertas (con el canto turquesa que se
  // enciende al abrir) y la luz de la próxima parada en los planos de la línea: tres llamadas, solo con un tren hueco
  _mallasVagon() {
    const M = new Moldes(), S = 0.35, crema = '#eee8dc';
    // En curva los extremos de 7,9 m se solapaban. El choque del techo y del piso conserva el margen
    // de paso. La carrocería termina antes y el acople central queda por debajo de la cubierta.
    M.color('#59636a', .7); M.caja(0, 0, 0, 15.24, S, 3.2);
    M.color('#88796c', .7); M.caja(0, S, 0, 14.8, .012, 2.7);
    // Moldes.caja no tiene cara inferior. Hace falta para ver el plafón y las lámparas desde el pasillo.
    const plafon = (x, y, z, l, h, fondo) => {
      M.caja(x, y, z, l, h, fondo);
      const a = x - l/2, b = x + l/2, c = z - fondo/2, d = z + fondo/2;
      M.cara([a,y,c], [b,y,c], [b,y,d], [a,y,d], [0,-1,0]);
    };
    M.color(crema, .7);
    for (const s of [-1, 1]) {
      plafon(s * 4.11, 3, 0, 7.02, .4, 3.2);
      plafon(0, 3, s * 1.1, 1.2, .4, 1);
    }
    M.color('#59636a', .7);
    for (const s of [-1, 1]) {
      M.caja(s * 2.35, 3.4, 0, 3.3, .08, 1.3);  // la escotilla queda abierta
      M.caja(s * 7.51, S, 0, .22, 2.65, 3.2);
      M.caja(s * 7.8, .1, 0, .4, 3.18 + s * .03, 1.35 + s * .06);
    }
    for (const s of [-1, 1]) {
      const w = s * 1.475;
      M.color(crema, .7);
      for (const d of this._defs()) if (d.lz === w && d.tipo === 'pared') {
        M.caja(d.lx, d.y - CFG.tren.alto, w, 2*d.hx, d.alto, 2*d.hz);
      }
      M.color('#e23d4b', .7);
      for (const [u, l] of [[-6.275, 2.25], [0, 7.7], [6.275, 2.25]]) M.caja(u, S + .28, s * 1.61, l, .2, .02);
      for (const [u, l] of this.ASIENTOS_TRAMOS) {
        M.color('#2f6f7a', .7); M.caja(u, S + .38, s * 1.12, l, .07, .46);
        M.caja(u, S + .45, s * 1.30, l, .05, .08);
        M.color('#3a3f44', .7); M.caja(u, S, s * 1.12, l - .3, .38, .3);
        M.color('#e6c482', .7); M.caja(u, S + .4, s * .884, l, .018, .012);
      }
      // plano de la línea encima de cada puerta, por dentro: cinco paradas
      for (const d of this.PUERTAS) {
        M.color('#20303a', 0.7); M.caja(d, S + 2.43, s * 1.345, 1.3, 0.19, 0.01);
        M.color('#f2e8da', 0.7); M.caja(d, S + 2.515, s * 1.331, 1.05, 0.02, 0.008);
        for (let j = 0; j < 5; j++) M.caja(d + (j - 2) * 0.25, S + 2.495, s * 1.321, 0.06, 0.06, 0.008);
      }
    }
    // barras de latón, a un lado y a otro del pasillo, y tiras de luz en el techo
    M.color('#c9a24a', 0.7); for (const [u, w] of this.BARRAS) M.caja(u, S, w, 0.05, 2.65, 0.05);
    M.color('#c9a24a', 0.7); for (const s of [-1, 1]) M.caja(0, 2.92, s * .92, 14.6, .04, .04);
    M.color('#ffe9c8', 0.18); for (const s of [-1, 1]) { plafon(-4.2, 2.97, s * 0.75, 6.6, 0.03, 0.14); plafon(4.2, 2.97, s * 0.75, 6.6, 0.03, 0.14); }
    // escotilla: marco y escalerilla
    M.color('#2b3f48', 0.7); for (const s of [-1, 1]) { M.caja(s * 0.63, 2.9, 0, 0.06, 0.1, 1.26); M.caja(0, 2.9, s * 0.63, 1.2, 0.1, 0.06); }
    for (const s of [-1, 1]) M.caja(s * .13, S, -.92, .04, 3 - S, .04);
    for (let y = S + 0.3; y < 3; y += 0.32) M.caja(0, y, -.92, .26, .035, .04);
    const hoja = new Moldes();
    hoja.color(crema, 0.7); hoja.caja(0, 0, 0, 0.65, 0.5, 0.1); hoja.caja(0, 1.85, 0, 0.65, 0.55, 0.1); for (const k of [-1, 1]) hoja.caja(k * 0.28, 0.5, 0, 0.09, 1.35, 0.1);
    // El hueco entre los perfiles permite ver la ciudad también por las puertas.
    hoja.color('#3fe0d0', 0.2); for (const k of [-1, 1]) { const i0 = hoja.p.length / 3; hoja.caja(k * .305, .05, 0, .025, 2.3, .12); for (let i = i0; i < hoja.p.length / 3; i++) hoja.m[i] = 7; }
    const marca = new Moldes(); marca.color('#3fe0d0', 0.25); marca.caja(0, -0.04, 0, 0.09, 0.09, 0.012);
    const D = Dibujo;
    this.mHueco = D._copias(M.geometria(), 3); this.mHojas = D._copias(hoja.geometria(), 24, false); this.mMarca = D._copias(marca.geometria(), 12, false);
    for (const m of [this.mHueco, this.mHojas, this.mMarca]) { m.material = Materiales.vagon; D.extras.push(m); }
  },
  // peldaños y barandillas de las cinco escaleras en una sola malla (una llamada; la barandilla, inclinada de verdad). En las
  // mallas de la ciudad, con cajas de 24-36 triángulos y a escalones, costaban 15.000 triángulos de más en la tormenta
  _escaleras() {
    const M = new Moldes(), up = [0, 1, 0];
    const barra = (a, b, an, al) => {             // caja de a a b, de an de ancho y al de alto
      const X = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...X); X[0] /= L; X[1] /= L; X[2] /= L;
      let Z = [X[1] * up[2] - X[2] * up[1], X[2] * up[0] - X[0] * up[2], X[0] * up[1] - X[1] * up[0]]; const lz = Math.hypot(...Z) || 1; Z = Z.map(v => v / lz);
      const Y = [Z[1] * X[2] - Z[2] * X[1], Z[2] * X[0] - Z[0] * X[2], Z[0] * X[1] - Z[1] * X[0]], c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      const q = (sx, sy, sz) => [0, 1, 2].map(i => c[i] + X[i] * sx * L / 2 + Y[i] * sy * al / 2 + Z[i] * sz * an / 2), n = (v, k) => v.map(x => x * k);
      M.cara(q(-1, -1, 1), q(1, -1, 1), q(1, 1, 1), q(-1, 1, 1), Z, 0); M.cara(q(1, -1, -1), q(-1, -1, -1), q(-1, 1, -1), q(1, 1, -1), n(Z, -1), 0);
      M.cara(q(1, -1, 1), q(1, -1, -1), q(1, 1, -1), q(1, 1, 1), X, 0); M.cara(q(-1, -1, -1), q(-1, -1, 1), q(-1, 1, 1), q(-1, 1, -1), n(X, -1), 0);
      M.cara(q(-1, 1, 1), q(1, 1, 1), q(1, 1, -1), q(-1, 1, -1), Y, 0); M.cara(q(-1, -1, -1), q(1, -1, -1), q(1, -1, 1), q(-1, -1, 1), n(Y, -1), 0);
    };
    for (const e of Ciudad.ESTACIONES) {
      const ez = e.eje === 'z', P = (u, y, w) => ez ? [e.x + w, y, e.z + u] : [e.x + u, y, e.z + w];
      for (const t of e.tramos || []) {
        const n = 26, paso = (t.u1 - t.u0) / n, sube = (t.ya - t.yb) / n;
        M.color('#d9c4a6', 0.7);
        for (let k = 0; k < n; k++) { const u = t.u0 + (k + 0.5) * paso, y = t.ya - (k + 0.5) * sube, c = P(u, 0, t.w); M.caja(c[0], y - 0.55 + sube / 2, c[2], ez ? 2.4 : paso + 0.02, 0.55, ez ? paso + 0.02 : 2.4); }
        M.color('#2b3f48', 0.7);
        for (const s of [-1, 1]) {
          const w = t.w + s * 1.15; barra(P(t.u0, t.ya + 0.95, w), P(t.u1, t.yb + 0.95, w), 0.07, 0.07);
          for (let k = 0; k <= 6; k++) { const u = t.u0 + k * (t.u1 - t.u0) / 6, y = t.ya + (t.yb - t.ya) * k / 6; barra(P(u, y, w), P(u, y + 0.95, w), 0.05, 0.05); }
        }
      }
    }
    const m = this.mEscaleras = Dibujo._copias(M.geometria(), 1); Dibujo._pon(m, 0, 0, 0, 0, 0, 1, null, 0); m.count = 1;
    m.instanceMatrix.needsUpdate = true; Dibujo.extras.push(m);
  },
  // por fotograma (Dibujo._mueve): las placas, con una estación a menos de 260 m; los peldaños y las barandillas, a menos de 200
  cuadro() {
    if (!this.rotulos) return;
    const C = Camara; let d = 1e9;
    for (const e of Ciudad.ESTACIONES) d = Math.min(d, Math.max(Math.abs(e.x - C.x), Math.abs(e.z - C.z)));
    this.rotulos.visible = d < 260; this.mEscaleras.visible = d < 200;
    this._cuadroVagon();
  },
  // asientos (u, w) y de pie (u, w, a dónde mira, pose); los primeros, los que salen con menos calidad (§4.5)
  ASIENTOS: [[-1.2, 1], [2.9, -1], [-6.4, -1], [6.4, 1], [-2.8, -1], [1.3, 1]],
  DE_PIE: [[-1.7, 0.3, 'movil'], [5.4, -0.35, 'mar']],                  // a 1 m o más de los SITIOS de Vega
  _pas: [],
  _cuadroVagon() {
    const H = this.mHueco, G = Gente.extra; if (!H) return;
    G.length = 0;
    let n = 0, h = 0, mk = 0;
    const a = Juego.alfa, T = this.hueco, q0 = T && T.est, k = q0 ? q0.abre : 0, l = this.calcula(), D = this._defs();
    const N = CFG.estaciones.pasajeros[Dibujo.calidad] || CFG.estaciones.pasajeros.media, pe = Vida.peatones;
    for (const g of this._vag) {
      const v = g.v, x = mezcla(v.xa, v.x, a), z = mezcla(v.za, v.z, a), an = Math.atan2(mezcla(v.sa, v.s, a), mezcla(v.ca, v.c, a)), c = Math.cos(an), s = Math.sin(an);
      const P = (u, w) => [x + u * c - w * s, z + u * s + w * c];
      Dibujo._pon(H, n++, x, v.y, z, an, 1, null, 0);
      for (const d of D) if (d.hoja) { const [px, pz] = P(d.u + d.k * (0.325 + (g.abre[d.p] ? 0.65 * k : 0)), d.lz); Dibujo._pon(this.mHojas, h++, px, d.y, pz, an, 1, null, g.abre[d.p] ? k : 0); }
      if (q0 && q0.i >= 0) for (const sd of [-1, 1]) for (const u of this.PUERTAS) { const [px, pz] = P(u + (q0.i - 2) * 0.25, sd * 1.309); Dibujo._pon(this.mMarca, mk++, px, v.y + 0.35 + 2.535, pz, an, 1, null, 0); }
      // pasajeros: con la ropa de algún peatón; los del vagón de Vega, con detalle
      const cerca = this.dentro === g ? 0 : 1;
      const pon = (j, u, w, a2, sentado, parado) => {
        const q = this._pas[j] || (this._pas[j] = { est: 'parado', v: 0, u: 0, hy: 0, hc: 0, fase: j * 0.77, ap: null });
        if (Misiones.id === 'polizones' && g.i === 2) {
          const k = j % 10, lado = k % 2 ? 1 : -1;
          const t = Misiones.fase ? 1 : suave(Misiones.t, 0, 1);
          u = mezcla(u, lado * (k < 4 ? 6.95 : 6.15), t); w = mezcla(w, k % 4 < 2 ? -.52 : .52, t);
          sentado = false; a2 = lado > 0 ? an + PI : an;
          q.est = 'agacha'; q.tEst = Math.max(0, t - .6);
        } else { q.est = 'parado'; q.tEst = 0; }
        const [px, pz] = P(u, w); q.x = px; q.y = v.y + 0.35; q.z = pz; q.a = a2; q.sentado = sentado; q.parado = parado; q.nivel = cerca;
        q.ap = pe.length ? pe[(g.i * 37 + j * 11) % pe.length].ap : null; if (q.ap) G.push(q);
      };
      let j = g.i * 10;
      for (let i = 0; i < N[0]; i++) { const [u, sd] = this.ASIENTOS[i]; pon(j++, u, sd * 1.08, an - sd * PI / 2, true, ''); }
      for (let i = 0; i < N[1]; i++) { const [u, w, pa] = this.DE_PIE[i]; pon(j++, u, w, pa === 'mar' ? an - PI / 2 : an + PI, false, pa); }
    }
    H.count = n; this.mHojas.count = h; this.mMarca.count = mk; H.visible = n > 0; this.mHojas.visible = h > 0; this.mMarca.visible = mk > 0;
    for (const m of [H, this.mHojas, this.mMarca]) { m.instanceMatrix.needsUpdate = true; m.geometry.attributes.iCol.needsUpdate = true; }
  },
};
