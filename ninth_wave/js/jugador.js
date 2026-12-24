// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · Vera: estado y movimiento a paso fijo. El dibujo vive en vera.js.
'use strict';
const _ch = { t: 1, nx: 0, ny: 0, nz: 0, id: -1, movil: null }, _pt = { x: 0, z: 0 };
const _mv = { suelo: false, techo: false, pared: false, nx: 0, nz: 0, vx: 0, vy: 0, vz: 0, y1: 0, movil: null };

const Jugador = {
  p: { x: 0, y: 0, z: 0 }, pa: { x: 0, y: 0, z: 0 }, v: { x: 0, y: 0, z: 0 },
  agacha: false, alto: CFG.cuerpo.alto, agachaK: 0, desliza: 0, eraAgacha: false, cSucia: false, agachaFija: false, esperaC: false,
  modo: 'suelo', rumbo: 0, guia: null, agua: false, marco: null, ventana: null, _rel: false,
  espuma: 3, espumaMax: 3, marea: 60, vida: 100, vidaMax: 100, gratis: false,
  racha: 0, tSuelo: 0, tAire: 0, tOla: 9, tPared: 0, tSinPared: 9, tRoce: 0, tRecarga: 0, tGeiser: 9, tSalto: 9, pul: null, trepas: 0,
  nx: 0, nz: 0, vt: 0, vy: 0, distFachada: 99, sobre: null, desfase: 0, giroLado: 0,
  segura: { x: 0, y: 0, z: 0, rumbo: 0 },
  nPaso: 0, maxCaida: 0, tPulsado: 9, tResbala: 0, dobleGeiser: false, margen: 0, ataCamara: false, ayudaGuion: false, picadoGuion: false, antesModo: '',

  reinicia(x, y, z, rumbo = -PI / 2) {
    this.ventana = this.marco = null; this._rel = false;
    this.agacha = this.cSucia = this.agachaFija = this.esperaC = this.eraAgacha = false; this.desliza = 0;
    this.agachaK = 0; this.alto = CFG.cuerpo.alto;
    Object.assign(this.p, { x, y, z }); Object.assign(this.pa, this.p); Object.assign(this.v, { x: 0, y: 0, z: 0 });
    this.modo = 'aire'; this.rumbo = rumbo; this.guia = null; this.espuma = this.espumaMax; this.marea = CFG.marea.inicial; this.vida = this.vidaMax;
    this.racha = 0; this.tSuelo = this.tAire = this.tPared = this.tRoce = this.tRecarga = 0; this.pul = null; this.tOla = this.tSinPared = this.tGeiser = this.tSalto = 9;
    this.sobre = null; this.desfase = 0; this.giroLado = 0; this.gratis = this.ayudaGuion = this.picadoGuion = this.brumaGuion = false; this.agua = false; this.tPulsado = 9; this.margen = 0;
    this.tAtasco = 0; this.gk = 1; this.ax = this.ay = this.az = 0; Ola.abierta = false; this.dobleGeiser = false; this.saltoCombate = this.enSalto = false; this.dobleSalto = false; this.tDoble = 9; this.planea = false; this.tPlaneo = 0; Combate.reinicia(); Eventos.emite('racha', 0);
    Object.assign(this.segura, { x, y, z, rumbo }); Nado.reinicia(this); Entrada.l3 = false;
  },
  daMarea(n) { this.marea = limita(this.marea + n, 0, CFG.marea.max); },
  sumaRacha(que) { this.racha++; this.tSuelo = 0; Eventos.emite('racha', this.racha, que); },
  vel() { return Math.hypot(this.v.x, this.v.y, this.v.z); },
  velH() { return Math.hypot(this.v.x, this.v.z); },

  // Mueve con barrido continuo y resbala por lo que toca. Devuelve lo tocado (objeto compartido).
  mueve(dt) {
    const p = this.p, v = this.v, q = _mv, R = CFG.cuerpo.radio, H = this.alto;
    q.suelo = q.techo = q.pared = false; q.movil = null; q.vx = v.x; q.vy = v.y; q.vz = v.z;
    let dx = v.x * dt, dy = v.y * dt, dz = v.z * dt;
    for (let n = 0; n < 5; n++) {
      const l = Math.hypot(dx, dy, dz);
      if (l < 1e-7) break;
      if (!Mundo.barre(p.x, p.y, p.z, dx, dy, dz, R, H, _ch)) { p.x += dx; p.y += dy; p.z += dz; break; }
      const t = Math.max(0, _ch.t - 0.0012 / l);
      p.x += dx * t; p.y += dy * t; p.z += dz * t;
      const { nx, ny, nz } = _ch, k = 1 - t;
      dx *= k; dy *= k; dz *= k;
      const d = dx * nx + dy * ny + dz * nz; dx -= nx * (d - 1e-5); dy -= ny * (d - 1e-5); dz -= nz * (d - 1e-5);
      // contra una pieza del vagón hueco en marcha (H5.4b), en el aire, cuenta la velocidad respecto a ella (no la frena en seco)
      const mr = _ch.movil && _ch.movil.hueco && !this.sobre && !this._rel ? _ch.movil : null;
      const w = (v.x - (mr ? mr.vx : 0)) * nx + v.y * ny + (v.z - (mr ? mr.vz : 0)) * nz; if (w < 0) { v.x -= nx * w; v.y -= ny * w; v.z -= nz * w; }
      if (ny > 0.5) { q.suelo = true; q.movil = _ch.movil; } else if (ny < -0.5) q.techo = true;
      else { q.pared = true; q.nx = nx; q.nz = nz; q.movil = _ch.movil; q.y1 = _ch.movil ? _ch.movil.y + _ch.movil.alto : _ch.id < 0 ? _ch.cima : Mundo.y1[_ch.id]; }
    }
    // terreno y tejados: función de altura
    const h = Mundo.suelo(p.x, p.z, p.y, Nado.hondo(this));
    if (p.y <= h) { if (h - p.y > 0.02 && !Mundo.enRampa) this.desfase += p.y - h; p.y = h; q.suelo = true; if (v.y < 0) v.y = 0; }
    return q;
  },

  // dirección pedida, según la cámara, y o.m (0-1): cuánto se empuja. Las teclas mandan (m = 1); si no hay ninguna, la palanca
  deseo(o) {
    const E = Entrada, e = E.eje; let f = (E.tiene('alante') ? 1 : 0) - (E.tiene('atras') ? 1 : 0), r = (E.tiene('derecha') ? 1 : 0) - (E.tiene('izquierda') ? 1 : 0); o.m = 1;
    if (!f && !r && e.m > 0 && !E.bloqueada) { if (E._vale('alante')) { f = e.y; r = e.x; o.m = e.m; } else if (E._vale('derecha')) { r = e.x; o.m = Math.abs(e.x); } }
    const g = this.guia === null ? Camara.giro : this.guia, s = Math.sin(g), c = Math.cos(g);
    o.x = s * f + c * r; o.z = -c * f + s * r;
    const m = Math.hypot(o.x, o.z); if (m > 0) { o.x /= m; o.z /= m; }
    return m > 0;
  },

  _guiada(o) { if (this.guia === null) return false; o.x = Math.sin(this.guia); o.z = -Math.cos(this.guia); return true; },

  paso(dt) {
    const p = this.p, v = this.v;
    this.pa.x = p.x; this.pa.y = p.y; this.pa.z = p.z;
    this.nPaso++;
    if (Combos.remate) {
      this._cuerposMoviles(); Combate.paso(this,dt);
      this.tPulsado = 9; this.pul = null;
      for (const a of ['golpe','fuerte','salto','geiser','esquiva','remolino','rompiente','picado','planeo','bruma']) Entrada.usa(a);
      return;
    }
    if (Moto.paso(dt)) return;
    const gV = Estaciones.hueco ? Estaciones.enVagon(p) : null;      // H5.4b: dentro de un vagón hueco al empezar el paso
    this.tOla += dt; this.tSinPared += dt; this.tGeiser += dt; this.tSalto += dt;
    this.desfase = tiende(this.desfase, 0, 0.07, dt);
    if (Entrada.usa('salto')) this.tPulsado = 0; else this.tPulsado += dt;
    // cada pulsación de Saltar tiene dueño (DISENO-SALTO-OLA §2): lo que hace al pulsar lo apuntan salta, _dobleSalto y _pared
    if (this.tPulsado === 0) { const m = this.modo; this.pul = m === 'suelo' || m === 'aire' || m === 'bruma' || m === 'pared' || m === 'nado' ? { n: 0, desde: null, vAntes: null, devuelve: false, hecha: false, pelea: null, carga: false, tipo: 'ola' } : null; }
    if (this.saltoCombate && this.modo !== 'aire' && this.modo !== 'esquiva') this.saltoCombate = false;
    if (this.enSalto && this.modo !== 'aire' && this.modo !== 'esquiva') this.enSalto = false;
    this.tDoble += dt;
    this._cuerposMoviles();
    if (this.ventana) {
      Estaciones.cruzaVentana(this, dt);
      this.tPulsado = 9; this.pul = null; this._recursos(dt); return;
    }
    if (!Entrada.tiene('picado')) this.cSucia = this.esperaC = false;
    if (this.modo !== 'suelo' && this.agacha) this.levanta();
    if (this.modo !== 'aire' && this.modo !== 'bruma') Entrada.pulsos.planeo = false;
    if (Entrada.usa('geiser')) this.geiser();
    if (Combate.paso(this, dt)) { /* El combate ya ha movido a Vega. */ }
    else if (this.modo === 'ola') { if (this.tPulsado === 0) { Entrada.pulsos.salto = true; this.tPulsado = 9; } Ola.paso(this, dt); }
    else if (this.modo === 'nado') Nado.paso(this, dt);
    else if (this.modo === 'aupa') Nado.pasoAupa(this, dt);
    else if (this.modo === 'suelo') this._suelo(dt);
    else if (this.modo === 'pared') this._pared(dt);
    else {
      // en el aire dentro de un vagón hueco en marcha (H5.4b), todo va respecto al vagón: _cuerposMoviles ya la ha llevado con él,
      // y el control, el rozamiento y los choques usan la velocidad relativa. Al salir del volumen (ventana o escotilla) o al
      // aterrizar fuera de él, vuelve a la del mundo: la del tren más la suya
      const mk = this.marco; if (mk) { v.x -= mk.vx; v.z -= mk.vz; this._rel = true; }
      this._aire(dt); this._rel = false;
      if (mk && !this.sobre) { v.x += mk.vx; v.z += mk.vz; }
    }
    this._mantiene();
    if (this.modo !== 'aire' && this.modo !== 'bruma') {
      this.acabaPlaneo(); Entrada.pulsos.esprint = Entrada.pulsos.bruma = Entrada.pulsos.planeo = false;
    }
    if (Entrada.l3 && (this.modo === 'suelo' || this.modo === 'nado') && this.velH() < 0.1 && !this.deseo(_pt)) Entrada.l3 = false;
    if (this.modo !== 'suelo' || this.agua) {
      this.agachaFija = false;
      if (this.agacha) { this.cSucia = Entrada.tiene('picado'); this.levanta(); }
    }
    this.agachaK = tiende(this.agachaK, this.agacha ? 1 : 0, CFG.agacha.k, dt);
    Nado.vigila(this); Nado.onda(this);
    this._atasco(dt); this._recursos(dt);
    this._limites(dt);
    if (Mundo.dentro(p.x, p.y, p.z, CFG.cuerpo.radio, this.alto) >= 0) Mundo.saca(p, CFG.cuerpo.radio, this.alto);
    if (gV && Estaciones.hueco) Estaciones.contiene(this, gV);
  },

  cabe(alto = CFG.cuerpo.alto) {
    const p = this.p;
    return alto <= this.alto || !Mundo.barre(p.x, p.y, p.z, 0, alto - this.alto, 0, CFG.cuerpo.radio, this.alto, _ch);
  },
  levanta() {
    if (!this.cabe()) return false;
    this.agacha = false; this.alto = CFG.cuerpo.alto;
    return true;
  },
  _agacha() {
    const pulsa = Entrada.usa('picado');
    if (pulsa && Opciones.agachaAlterna && !this.agua) this.agachaFija = !this.agachaFija;
    const pide = Opciones.agachaAlterna ? this.agachaFija : Entrada.tiene('picado') && (!this.esperaC || this.tSuelo + 1e-8 >= CFG.agacha.tras);
    if (pide && !this.agua && !Juego.escena && !Guion.fase && !Combos.golpe && Combos.tY < 0 && !Combos.surtidor) {
      this.agacha = true; this.alto = CFG.agacha.alto;
    } else if (this.agacha) this.levanta();
  },

  // ---- suelo
  _suelo(dt) {
    const S = CFG.suelo, v = this.v, p = this.p, d = _pt;
    this.tSuelo += dt; this.tAire = 0;
    const h0 = this.velH(); this._agacha();
    const A = CFG.agacha;
    if (this.agacha && !this.eraAgacha && h0 > A.desliza.desde && this.tSuelo > 0.1) { this.desliza = A.desliza.dura; Eventos.emite('desliza', this); }
    this.eraAgacha = this.agacha; if (!this.agacha) this.desliza = 0;
    const pide = this.deseo(d), corre = this.agacha ? A.vel : (Entrada.tiene('esprint') ? S.esprint : S.carrera) * (Combos.surtidor ? CFG.surtidor.anda : 1);
    let h = this.velH();
    if (this.desliza > 0) {
      // resbalando: conserva el rumbo (se corrige poco) y pierde velocidad despacio
      this.desliza -= dt; const hd = Math.max(0, h - A.desliza.frena * dt);
      if (h > 0) { const a = pide ? haciaAngulo(Math.atan2(v.x, -v.z), Math.atan2(d.x, -d.z), A.desliza.giro * RAD * dt) : Math.atan2(v.x, -v.z); v.x = Math.sin(a) * hd; v.z = -Math.cos(a) * hd; }
      if (hd < A.desliza.fin) this.desliza = 0;
    } else if (pide) {
      const quiere = corre * d.m;
      if (this.agacha) {
        const ax = d.x * quiere - v.x, az = d.z * quiere - v.z, m = Math.hypot(ax, az);
        const k = Math.min(1, (h > quiere ? A.frena : A.acel) * dt / Math.max(m, 1e-6));
        v.x += ax * k; v.z += az * k;
      } else {
        // Girar no frena. Al invertir, pivota sin describir un semicírculo ni quedarse parada.
        const meta = Math.atan2(d.x, -d.z), antes = h ? Math.atan2(v.x, -v.z) : meta;
        const vuelta = Math.abs(anguloCorto(meta - antes)) >= S.vuelta * RAD;
        const a = vuelta ? meta : haciaAngulo(antes, meta, S.giro * RAD * dt);
        if (vuelta) h = Math.min(h, quiere) * S.conservaVuelta;
        // El primer apoyo necesita unos 90 ms para despegar. Después alcanza el esprint en otros 110 ms.
        const acel = h < S.primerApoyo ? S.arranque : S.aceleracion;
        const freno = h > corre ? S.sobrevelocidad : S.frenada;
        h = haciaValor(h, quiere, (h < quiere ? acel : freno) * dt);
        v.x = Math.sin(a) * h; v.z = -Math.cos(a) * h;
      }
    } else if (h > 0) { const k = Math.max(0, h - (this.agacha ? A.frena : h > S.esprint ? S.sobrevelocidadSuelta : Combos.avance || Combos.golpe || Combate.toque ? S.frenaGolpe : S.frenada) * dt) / h; v.x *= k; v.z *= k; }
    h = this.velH();
    if (h > 0.5) this.rumbo = haciaAngulo(this.rumbo, Math.atan2(v.x, -v.z), 14 * dt);
    // salto: el mismo en todas partes, también con una pulsación guardada hasta «guarda» s antes de tocar el suelo; corta el golpe
    // que esté en marcha (DISENO-SALTO-OLA §1)
    const SO = CFG.saltoOla;
    if (this.agacha && this.tPulsado < SO.guarda) {
      if (this.levanta()) { this.cSucia = Entrada.tiene('picado'); Combos.cancela(); this.salta(); return; }
      this.tPulsado = 9;
    }
    if (this.tPulsado < SO.guarda) { Combos.cancela(); Juego.congela = Math.min(Juego.congela, CFG.respuesta.cancelaPausa); this.salta(); return; }
    v.y = 0;
    const vx = v.x, vz = v.z, q = this.mueve(dt);
    if (q.pared) {
      const sube = q.y1 - p.y, dentro = -(vx * q.nx + vz * q.nz);
      if (this.agacha && pide && sube > 0 && sube <= A.remonta && this.cabe(this.alto + sube + 0.002)) {
        const y = p.y; p.y += sube + 0.001; v.x = vx; v.z = vz;
        this.mueve(dt);
        this.desfase += y - p.y;
      }
      if (!this.agacha && pide && sube > 0 && sube < 2.8 && dentro > 1 && !(q.movil && q.movil.pared)) {     // las paredes del vagón hueco, no              // bordillos, cajas, barandas: las salta sin parar
        v.x = vx; v.z = vz; v.y = Math.sqrt(2 * CFG.aire.gravedadSube * (sube + 0.35)); this._despega(); this.tSinPared = -0.1; Eventos.emite('remonta', this); return;
      }
      if (!this.agacha && pide && dentro > 11 && !q.movil) { if (this.entraPared(q.nx, q.nz, vx, 4, vz)) return; }
    }
    // pegada al suelo
    if (Mundo.barre(p.x, p.y, p.z, 0, -S.pegado, 0, CFG.cuerpo.radio, this.alto, _ch) && _ch.ny > 0) {
      const y = p.y - S.pegado * _ch.t + 0.001;
      if (Mundo.suelo(p.x, p.z, p.y) < y) { this.desfase += p.y - y; p.y = y; }
      this.sobre = _ch.movil; this.agua = false;
    } else {
      const s = Mundo.suelo(p.x, p.z, p.y), era = this.sobre; this.sobre = null;
      if (p.y - s <= (Mundo.enRampa ? 1 : S.pegado)) { this.desfase += p.y - s; p.y = s; this.agua = Nado.superficie(p); }
      // al bajar andando de una pieza del vagón hueco (H5.4b), se lleva la marcha del tren, como al saltar. De los vagones macizos
      // y de las barcas sigue como antes (la persecución de la M2 no cambia)
      else if (p.y - s > 0) { if (era && era.hueco) this.sobre = era; this._despega(); this.tSalto = 9; this.margen = CFG.saltoOla.coyote; }
    }
    if (this.tSuelo > 0.5 && this.nPaso % 60 === 0 && !this.sobre && !this.agua && !Mundo.enRampa && !Juego.escena && this.cabe()) Object.assign(this.segura, { x: p.x, y: p.y, z: p.z, rumbo: this.rumbo });
  },
  _despega() {
    if (this.sobre) { this.v.x += this.sobre.vx; this.v.z += this.sobre.vz; this.sobre = null; }
    this.modo = 'aire'; this.tAire = 0; this.margen = 0; this.agua = false;
    Entrada.pulsos.esprint = Entrada.pulsos.bruma = false;   // la Bruma pide una pulsación de Esprint hecha en el aire (DISENO-AIRE §3)
    Entrada.pulsos.planeo = false;
  },
  // Solo los flancos cuentan. Soltar el botón, aunque sea en el mismo fotograma, no corta el planeo.
  _vuelo(pica) {
    const toque = Entrada.usa('esprint'), bruma = Entrada.usa('bruma') || toque, cambia = Entrada.usa('planeo');   // «bruma»: LB + L3
    if (pica || Interiores.actual?.sinBruma || Combate.picando || Combos.remateP || this.brumaGuion) {
      this.acabaPlaneo(); return;
    }
    if (cambia) {
      if (this.planea) { this.acabaPlaneo(); return; }
      if (this.modo === 'bruma') { this.modo = 'aire'; Eventos.emite('brumaFin', this); }
      this.planea = true; this.v.y = Math.min(this.v.y, 0); Eventos.emite('planeo', this);
    } else if (bruma && !this.saltoCombate && this.modo === 'aire') {
      this.acabaPlaneo(); this.modo = 'bruma'; this.tBruma = 0;
      const v = this.v, h = this.velH(), extra = Math.max(0, -v.y - 8) * .35;
      if (h > 1) { const k = Math.min(44, h + extra) / h; v.x *= k; v.z *= k; }
      Eventos.emite('bruma', this);
    }
  },
  // en el aire tras un salto cerca de las máquinas: control directo, el mismo salto y doble salto y planeo sin Bruma
  _aireCombate(dt) {
    const S = CFG.saltoCombate, A = CFG.aire, PL = CFG.aereo.planeo, v = this.v, d = _pt; this.tAire += dt; this.giroLado = tiende(this.giroLado, 0, 0.12, dt);
    this._segundoToque();
    const pica = !this.cSucia && Entrada.tiene('picado');
    this._vuelo(pica);
    const pl = this.planea, vel = pl ? PL.vel : S.control;
    const pide = this.deseo(d), qx = pide ? d.x * d.m * vel : 0, qz = pide ? d.z * d.m * vel : 0, ax = qx - v.x, az = qz - v.z, m = Math.hypot(ax, az), k = Math.min(1, (pl ? (pide ? PL.acel : PL.vel / PL.frena) : pide ? S.acel : S.frena) * dt / Math.max(m, 1e-6));
    v.x += ax * k; v.z += az * k;
    // frenado exponencial hacia la caída (τ CFG.aereo.planeo.tau, 0,15 s): también si ya caía rápido (DISENO-AIRE §4)
    if (pl) { this.tPlaneo += dt; const c = Guardado.tiene('bruma') ? PL.caeBruma : PL.cae; v.y = -c + (v.y + c) * Math.exp(-dt / PL.tau); }
    else v.y -= this._gravedad() * (pica ? A.picado : 1) * this.gk * dt;
    if (Combos.surtidor && Combos.tFlota < CFG.surtidor.flota && v.y < -CFG.surtidor.cae) v.y = -CFG.surtidor.cae;
    const h = this.velH(); if (h > 1) this.rumbo = haciaAngulo(this.rumbo, Math.atan2(v.x, -v.z), 16 * dt);
    if (Nado.cae(this, dt, pica)) return;
    const vyAntes = v.y, q = this.mueve(dt);
    if (q.suelo) { this._aterriza(-vyAntes, q.movil); return; }
    if (q.pared && !(q.movil && q.movil.hueco) && this.entraPared(q.nx, q.nz, q.vx, q.vy, q.vz)) return;     // por las paredes del vagón hueco no se corre
  },
  // acaba el planeo (conserva la velocidad de lado); lo llaman también el doble salto, la esquiva, el Desplome, el remate y el lanzador aéreo
  acabaPlaneo() { if (!this.planea) return; this.planea = false; Eventos.emite('planeoFin', this); },
  // el salto (DISENO-SALTO-OLA §1): 11 m/s con la gravedad del salto (34 al subir, 42 al bajar hasta 12 m/s de bajada). El control en
  // el aire se decide al despegar: cerca de las máquinas, el directo (saltoCombate). «arco» falso: salir del agua, con su altura de
  // siempre. Solo el salto normal desde el suelo (incluido el margen del borde) permite un segundo toque.
  salta(vy = CFG.saltoOla.vy, arco = true) {
    const normal = arco && (this.modo === 'suelo' || this.margen > 0);
    if (arco && this.sobre?.hueco) Estaciones.preparaVentana(this);
    this._despega(); this.v.y = vy; this.tPulsado = 9; this.tSalto = 0; this.dobleSalto = normal && !this.ventana; this.tPlaneo = 0; Combos.relanza = 0;
    if (this.pul && !this.pul.desde) this.pul.desde = 'suelo';
    if (arco) { this.enSalto = true; this.saltoCombate = Combate.saltoDeCombate(); this.v.y += this._medioPaso(); }
    Eventos.emite('salta', this);
  },
  // Medio paso de gravedad de más para que el salto alcance 1,78 m a paso fijo.
  _medioPaso() { return CFG.saltoOla.gSube * CFG.paso / 2; },
  _segundoToque() {
    if (!this.dobleSalto) return;
    const u = this.pul;
    if (u?.alSoltar) {
      if (!u.hecha && !Entrada.pulsada.salto && Entrada._vale('salto')) this._dobleSalto();
      return;
    }
    if (this.tPulsado >= CFG.aereo.doble.guardaAire + CFG.paso - 1e-9) return;
    // Desde el primer paso de caída, mantener debe conservar la trayectoria hasta abrir la ola.
    // El control de combate se decide al despegar, pero la posibilidad de abrir la ola puede cambiar.
    if (u && this.v.y < 0 && Entrada.tiene('salto') && Ola.puede(this) && !Combate.olaDePelea()) {
      u.alSoltar = true; this.tPulsado = 9;
    } else this._dobleSalto();
  },
  // Doble salto: pone la velocidad vertical en 10,5 m/s (+1,62 m), uno por salto normal.
  _dobleSalto() {
    const u = this.pul; if (u && !u.desde) { u.desde = 'aire'; u.vAntes = { x: this.v.x, y: this.v.y, z: this.v.z, arco: this.enSalto }; u.devuelve = true; }
    if (this.modo === 'bruma') { this.modo = 'aire'; Eventos.emite('brumaFin', this); }
    Entrada.pulsos.planeo = false; this.acabaPlaneo(); this.dobleSalto = false; this.enSalto = true; this.v.y = CFG.saltoOla.dobleVy + this._medioPaso(); this.tPulsado = 9; this.tSalto = 0; this.tDoble = 0; this.gk = 1;
    Eventos.emite('dobleSalto', this, this._gira()); },
  // al hacer el doble salto con la palanca empujada, la velocidad de lado gira hacia ella: hasta 45° la conserva entera; de 45° a 180°,
  // del 100 al 70 %; nunca menos de 8 m/s (DISENO-AIRE §3). Devuelve el ángulo girado (rad, con signo) para el gesto
  _gira() {
    const D = CFG.aereo.doble, d = _pt, v = this.v; if (!this.deseo(d)) return 0;
    const h = this.velH(), q = Math.atan2(d.x, -d.z), a = h > 0.3 ? Math.atan2(v.x, -v.z) : q, dif = anguloCorto(q - a), g = Math.abs(dif) * GRA;
    const k = this.saltoCombate || g <= D.gira ? 1 : 1 - (1 - D.conservaMin) * (g - D.gira) / (180 - D.gira), n = Math.max(h * k, D.giraMin);
    v.x = d.x * n; v.z = d.z * n; return g > D.gira ? dif : 0;
  },
  // gravedad del arco del salto hasta que baja a «caidaRapida» m/s; después (o sin salto), la de siempre
  _gravedad() {
    const SO = CFG.saltoOla, A = CFG.aire, v = this.v;
    if (this.enSalto && v.y < -SO.caidaRapida) this.enSalto = false;
    return this.enSalto ? (v.y > 0 ? SO.gSube : SO.gBaja) : (v.y > 0 ? A.gravedadSube : A.gravedadBaja);
  },
  // mantener Saltar (DISENO-SALTO-OLA §2): se cuenta en pasos de simulación (igual a 30, 60 y 144 fps) y se decide una vez, a los
  // «mantener» s. Se pierde al soltar, al esquivar, al golpear, en el agua o en la pausa (Entrada.suelta)
  _mantiene() {
    const u = this.pul; if (!u) return;
    if (!Entrada.tiene('salto')) { if (u.carga && !u.hecha) Eventos.emite('cargaCorta', this); this.pul = null; return; }
    if (u.hecha) return;
    const m = this.modo, SO = CFG.saltoOla, P = CFG.paso;
    if (m !== 'suelo' && m !== 'aire' && m !== 'bruma' && m !== 'pared' || u.n > 0 && Combos.tUlt < u.n * P - 1e-9) { if (u.carga) Eventos.emite('cargaCorta', this); this.pul = null; return; }
    u.n++;
    const t = u.n * P;
    if (!u.carga && t >= SO.cargaVe - 1e-9) {
      u.carga = true; const pelea = m !== 'pared' && Combate.olaDePelea();
      u.tipo = pelea ? (this.marea < (u.desde === 'suelo' ? SO.golpeMar.marea : SO.desplome.marea) ? 'sin' : 'golpe') : Ola.puede(this) ? 'ola' : 'sin';
      Eventos.emite('cargaAgua', this, u);
    }
    if (t >= limita(Opciones.mantenerSalto || SO.mantener, SO.mantener, 0.45) - 1e-9) this._agua(u);   // opción: 0,2, 0,3 o 0,45 s
  },
  // a los 0,2 s: el agua que toque según desde dónde salió la pulsación y si hay pelea (tabla del §0). En pelea, Golpe de mar y
  // Desplome (pasos 4 y 5); hasta entonces, la ola de siempre
  _agua(u) {
    u.hecha = true; u.pelea = Combate.olaDePelea();
    if (this.modo === 'pared') { this._olaPared(); return; }
    if (this.modo !== 'aire' && this.modo !== 'bruma') return;
    // Golpe de mar: mantener el salto que salió del suelo, en pelea. Sin Marea (o en el descanso), la ola de moverse sin golpe
    const SO = CFG.saltoOla, golpe = u.pelea && u.desde === 'suelo';
    if (golpe && (this.marea < SO.golpeMar.marea && !this.gratis || Combate.tAgua < SO.golpeMar.descanso)) Eventos.emite('sinMarea', this);
    // en las salas sinOla (Campanario, Invernadero, Nave), el golpe barre el suelo sin abrir la ola ni subir
    else if (golpe) { this.saltoCombate = this.enSalto = false; this.tSalto = 9; if (!Interiores.actual?.sinOla) this._olaSuelo(true); Combate.golpeMar(this); return; }
    // Desplome (§4.2): mantener un salto que salió del aire (el doble salto, o pulsar sin él), en pelea. Sin Marea, la ola de aire
    if (u.pelea && !golpe) {
      if (this.marea < SO.desplome.marea && !this.gratis || Combate.tAgua < SO.desplome.descanso) Eventos.emite('sinMarea', this);
      else { if (this.modo === 'bruma') { this.modo = 'aire'; Eventos.emite('brumaFin', this); } this.saltoCombate = this.enSalto = false; this.tSalto = 9; Combate.desplome(this); return; }
    }
    if (Interiores.actual?.sinOla) return;              // en las salas sin ola no hay nada que avisar: no es que falte Espuma
    if (!Ola.puede(this)) { Eventos.emite('sinEspuma', this); return; }
    if (u.devuelve) {                                   // la ola entra como si no hubiera hecho el doble salto: vAntes + 0,2 s de caída,
      const w = u.vAntes, SO = CFG.saltoOla, A = CFG.aire, dt = CFG.paso; let vy = w.y, arco = w.arco;   // con la gravedad que tocaba
      for (let i = 0; i < u.n; i++) { if (arco && vy < -SO.caidaRapida) arco = false; vy -= (arco ? (vy > 0 ? SO.gSube : SO.gBaja) : (vy > 0 ? A.gravedadSube : A.gravedadBaja)) * dt; }
      this.v.x = w.x; this.v.y = vy; this.v.z = w.z;
    }
    this.saltoCombate = this.enSalto = false; this.tSalto = 9;
    if (u.desde === 'suelo') this._olaSuelo(); else Ola.abre(this);
  },
  // la ola de suelo, ya en el aire (a 1,5 m tras el salto): sale a «sueloVel» y casi plana
  // (golpe: la del Golpe de mar no gasta Espuma, que la paga la Marea)
  _olaSuelo(golpe) { if (this.velH() < 3) { this.v.x = Math.sin(Camara.giro) * 3.1; this.v.z = -Math.cos(Camara.giro) * 3.1; } const g = this.gratis; if (golpe) this.gratis = true; Ola.abre(this, true); this.gratis = g; },
  // en la fachada: empujando hacia ella, la ola vertical (como antes al pulsar: 1 de Espuma); si no, sale de la pared en ola
  _olaPared() {
    if (Interiores.actual?.sinOla) return;
    if (!Ola.puede(this)) { Eventos.emite('sinEspuma', this); return; }
    if (this.empuja > 0.45) { if (!this.gratis) this.espuma--; this.vy = Math.max(this.vy, CFG.pared.impulso); this.tPared = 0; Eventos.emite('olaPared', this); return; }
    const tx = -this.nz, tz = this.nx; this.v.x = tx * this.vt + this.nx * 3; this.v.z = tz * this.vt + this.nz * 3; this.v.y = Math.max(this.vy, 2);
    this.modo = 'aire'; this.tAire = 0.1; this.tSinPared = 0; Ola.abre(this);
  },

  // ---- aire
  _aire(dt) {
    if (this.saltoCombate) { this._aireCombate(dt); return; }
    const A = CFG.aire, v = this.v, d = _pt;
    this.tAire += dt;
    // El pulso llegó al principio del paso. Descontarlo antes recortaba el margen en 1/120 s.
    if (this.tPulsado < CFG.suelo.anticipo && this.margen > 0) { this.salta(); return; }
    this._segundoToque();
    this.margen -= dt;
    // cadena de olas: con Saltar aún pulsado tras una ola (pulsación ya gastada), la siguiente se abre sola al caer; fuera del combate
    if (Entrada.tiene('salto') && (!this.pul || this.pul.hecha) && Ola.puede(this) && this.tOla > 0.3 && this.tSalto > 0.5 &&
        Math.atan2(v.y, this.velH()) < CFG.ola.reabre * RAD && !Combate.olaDePelea()) { Ola.abre(this); return; }
    const PLL = CFG.aereo.planeo.libre, B = CFG.bruma;
    this._vuelo(!this.cSucia && Entrada.tiene('picado'));
    if (this.modo === 'bruma' && !this.brumaGuion && (this.tBruma = (this.tBruma || 0) + dt) >= B.empuja - 1e-9) {
      this.modo = 'aire'; Eventos.emite('brumaFin', this);
    }
    const pl = this.modo === 'aire' && this.planea;
    const pide = this.deseo(d) || this._guiada(d), bruma = this.modo === 'bruma', pica = (!this.cSucia && Entrada.tiene('picado') || this.picadoGuion) && !bruma && !pl;
    let h = this.velH();
    if (h < 0.5 && (pide || bruma)) { const g = pide ? Math.atan2(d.x, -d.z) : this.rumbo; v.x = Math.sin(g) * 0.6; v.z = -Math.cos(g) * 0.6; h = 0.6; }
    let g = h > 0.3 ? Math.atan2(v.x, -v.z) : this.rumbo;
    const antes = g;
    if (pide) {
      const q = Math.atan2(d.x, -d.z), dif = Math.abs(anguloCorto(q - g));
      if (pl) g = haciaAngulo(g, q, PLL.giro * RAD * dt);
      else if (dif > 2.1 && h > 4) h = Math.max(3, h - A.frenada * dt);
      else { g = haciaAngulo(g, q, A.giro * (bruma ? 1.3 : 1) * RAD * dt * (h < 12 ? 2.5 : 1)); if (h < A.acelHasta) h = Math.min(A.acelHasta, h + A.aceleracion * d.m * dt); }
    }
    this.giroLado = tiende(this.giroLado, anguloCorto(g - antes) / dt, 0.12, dt);
    if (bruma) {
      h = h < B.min ? h + B.acelera * dt : h > B.max ? h - B.pierde * dt : h;
      v.y = tiende(v.y, Guardado.tiene('bruma') ? -CFG.habilidades.bruma : -B.cae, 0.22, dt);
    } else if (pl) {
      // planeo fuera del combate: entra suave y conserva la velocidad (tras la Bruma sigue a su marcha);
      // con la palanca, hasta la velocidad de esprint si va más despacio
      if (h > B.max) h = Math.max(B.max, h - B.pierde * dt); else if (pide && h < PLL.vel) h = Math.min(PLL.vel, h + PLL.acel * d.m * dt);
      const c = Guardado.tiene('bruma') ? CFG.habilidades.bruma : PLL.cae; v.y = -c + (v.y + c) * Math.exp(-dt / PLL.tau); this.tPlaneo += dt;
    } else {
      v.y -= this._gravedad() * (pica ? A.picado : 1) * this.gk * dt;      // gk: 0,15 en el combo aéreo (Combos)
      const vel = Math.hypot(h, v.y), f = A.rozamiento * vel * dt; if (!this.enSalto) { h -= h * f; v.y -= v.y * f; }   // en el arco del salto, sin rozamiento: la velocidad de la carrera se conserva (DISENO-SALTO-OLA §10.6)
      if (Combos.surtidor && Combos.tFlota < CFG.surtidor.flota && v.y < -CFG.surtidor.cae) v.y = -CFG.surtidor.cae;   // con el Surtidor, cae despacio
    }
    v.x = Math.sin(g) * h; v.z = -Math.cos(g) * h;
    const max = pica ? A.velMaxPicado : A.velMax, vel = this.vel(); if (vel > max) { const k = max / vel; v.x *= k; v.y *= k; v.z *= k; }
    if (h > 1) this.rumbo = haciaAngulo(this.rumbo, g, 12 * dt);
    if (Nado.cae(this, dt, pica)) return;
    const vyAntes = v.y, q = this.mueve(dt);
    if (q.suelo) { this._aterriza(-vyAntes, q.movil); return; }
    if (q.pared && !(q.movil && q.movil.hueco) && this.entraPared(q.nx, q.nz, q.vx, q.vy, q.vz)) return;     // por las paredes del vagón hueco no se corre
  },
  _aterriza(golpe, movil) {
    Entrada.pulsos.picado = false; this.esperaC = Entrada.tiene('picado');
    const antes = this.modo; this.dobleGeiser = false; this.saltoCombate = false; this.acabaPlaneo(); this.tPlaneo = 0;
    if (this.velH() < CFG.aereo.impulso.l3Sigue && !this.deseo(_pt)) Entrada.l3 = false;   // el esprint con L3 aguanta al aterrizar si va deprisa o empuja (DISENO-AIRE §7)
    this.modo = 'suelo'; this.tSuelo = 0; this.sobre = movil; this.dobleSalto = false; this.v.y = 0; this.espuma = this.espumaMax;
    this.agua = !movil && Nado.superficie(this.p);
    if (movil && !this._rel) { this.v.x -= movil.vx; this.v.z -= movil.vz; }
    this.maxCaida = golpe;
    if (antes === 'bruma') Eventos.emite('brumaFin', this);
    if (golpe > 3) Eventos.emite('aterriza', this, golpe);
  },

  // ---- fachada
  entraPared(nx, nz, vx, vy, vz) {
    const P = CFG.pared;
    if (this.agacha || this.tSinPared < P.descanso) return false;
    const d = _pt, pide = this.deseo(d), dentro = -(vx * nx + vz * nz), hacia = pide ? -(d.x * nx + d.z * nz) : 0;
    if (dentro < P.velMinEntrar && hacia < 0.3) return false;
    if (hacia < -0.5 && dentro < 12) return false;
    const antes = this.modo;
    const tx = -nz, tz = nx;
    this.nx = nx; this.nz = nz; this.vt = (vx * tx + vz * tz) * 0.96;
    this.vy = Math.max(vy * (vy > 0 ? 1 : 0.25), 0) + dentro * CFG.ola.haciaPared * (Math.abs(this.vt) > dentro * 1.6 ? 0.45 : 1) + Math.min(0, vy) * 0.12;
    this.vy = Math.min(this.vy, 42);
    this.modo = 'pared'; this.tPared = this.tResbala = 0; this.espuma = this.espumaMax; this.dobleSalto = false; this.trepas = CFG.saltoOla.trepas; this.sobre = null; this.tPulsado = 9;
    if (antes === 'bruma') Eventos.emite('brumaFin', this);
    Eventos.emite('pared', this, dentro);
    return true;
  },
  _pared(dt) {
    const P = CFG.pared, v = this.v, p = this.p, d = _pt;
    this.tPared += dt; this.tSuelo = 0; this.tAire = 0;
    const pide = this.deseo(d), tx = -this.nz, tz = this.nx, dentro = pide ? -(d.x * this.nx + d.z * this.nz) : 0, lado = pide ? d.x * tx + d.z * tz : 0;
    this.empuja = dentro;
    if (this.tPulsado < CFG.suelo.anticipo) {
      this.tPulsado = 9; if (this.pul && !this.pul.desde) this.pul.desde = 'pared';
      if (dentro > 0.45) {                                           // trepa: sube sin agua, dos por pared; mantener da la ola vertical (D2)
        if (this.trepas > 0) { this.trepas--; this.vy = Math.max(this.vy, CFG.saltoOla.trepaVy); this.tPared = 0; Eventos.emite('trepa', this); }
      } else {                                                       // salto hacia fuera
        const c = P.conserva, f = lado * 4;
        v.x = tx * (this.vt * c + f) + this.nx * P.saltoFuera; v.z = tz * (this.vt * c + f) + this.nz * P.saltoFuera; v.y = P.saltoArriba + Math.max(0, this.vy) * 0.35;
        this.modo = 'aire'; this.tAire = 0.1; this.tSinPared = 0; this.tSalto = 0.55; this.rumbo = Math.atan2(v.x, -v.z); this.sumaRacha('salto'); Eventos.emite('saltaPared', this); return;
      }
    }
    if (dentro < -0.75 && this.tPared > 0.25) { v.x = this.nx * 5; v.z = this.nz * 5; v.y = Math.min(this.vy, 2); this.modo = 'aire'; this.tAire = 0; this.tSinPared = 0; return; }
    const cansa = this.tPared > P.dura;
    let vyD, vtD;
    if (cansa || !pide) { vyD = -P.resbala; vtD = cansa ? lado * 6 : 0; }
    else { vyD = P.arriba * Math.max(0, dentro) + (Math.abs(lado) > 0.6 ? 1.2 * (1 - this.tPared / P.dura) : 0); vtD = P.lateral * lado; }
    this.vy = this.vy > vyD ? tiende(this.vy, vyD, pide ? P.decae * 0.55 : 0.3, dt) : haciaValor(this.vy, vyD, 60 * dt);
    this.vt = Math.abs(this.vt) > Math.abs(vtD) && this.vt * vtD >= 0 ? tiende(this.vt, vtD, pide ? P.decae * 1.6 : 0.3, dt) : haciaValor(this.vt, vtD, 60 * dt);
    this.tResbala = this.vy < -1.5 ? this.tResbala + dt : 0;
    if (this.tResbala > P.aguanta) { v.x = tx * this.vt + this.nx * P.empujon; v.z = tz * this.vt + this.nz * P.empujon; v.y = P.empujonY; this.espuma = this.espumaMax; this.modo = 'aire'; this.tAire = 0.1; this.tOla = 0; this.tSalto = 9; this.tSinPared = -0.35; Eventos.emite('remata', this); return; }
    v.x = tx * this.vt - this.nx * 2; v.z = tz * this.vt - this.nz * 2; v.y = this.vy;
    const q = this.mueve(dt);
    v.x = tx * this.vt; v.z = tz * this.vt; v.y = this.vy;
    if (Math.abs(this.vt) > 4) this.rumbo = haciaAngulo(this.rumbo, Math.atan2(v.x, -v.z), 14 * dt); else this.rumbo = haciaAngulo(this.rumbo, Math.atan2(-this.nx, this.nz), 14 * dt);
    if (q.suelo && this.vy <= 0) { v.x = tx * this.vt; v.z = tz * this.vt; this._aterriza(2, q.movil); return; }
    if (q.techo) { this.vy = -P.resbala; this.tPared = Math.max(this.tPared, P.dura * 0.6); v.x = this.nx * 8 + tx * this.vt; v.z = this.nz * 8 + tz * this.vt; v.y = 0; this.modo = 'aire'; this.tAire = 0; this.tSinPared = 0; return; }
    if (q.pared && q.nx * this.nx + q.nz * this.nz < 0.5) {            // rincón: sigue por la otra cara
      const t2 = -q.nz * v.x + q.nx * v.z; this.vy += Math.abs(this.vt) * 0.4; this.nx = q.nx; this.nz = q.nz; this.vt = t2; return;
    }
    if (Mundo.barre(p.x, p.y, p.z, -this.nx * 0.4, 0, -this.nz * 0.4, CFG.cuerpo.radio, this.alto, _ch, false) && Math.abs(_ch.ny) < 0.5) { this.nx = _ch.nx; this.nz = _ch.nz; return; }
    // se acaba la pared: por arriba, se planta en la azotea; por un lado, sale volando con lo que lleva
    const bajo = Mundo.alturaBajo(p.x - this.nx * 1, p.z - this.nz * 1, p.y + 0.1);
    if (this.vy > 0 && p.y - bajo < 2.5) { v.x = tx * this.vt * 0.7 - this.nx * P.remateFuera; v.z = tz * this.vt * 0.7 - this.nz * P.remateFuera; v.y = limita(this.vy * 0.5, 4, P.remate); this.tSinPared = -0.15; Eventos.emite('remata', this); }
    else { v.x += this.nx * 1.5; v.z += this.nz * 1.5; v.y = Math.max(this.vy, 2); this.tSinPared = 0; }
    this.modo = 'aire'; this.tAire = 0;
  },

  // ---- poderes de movimiento
  geiser() {
    const G = CFG.geiser;
    const doble = Guardado.tiene('doble') && this.modo !== 'suelo' && this.dobleGeiser, coste = G.coste * (doble ? 0.5 : 1);
    if (this.modo === 'rompiente' || Combate.conOla) return false;
    if (this.tGeiser < G.descanso || (this.marea < coste && !this.gratis)) { Eventos.emite('sinMarea', this); return false; }
    if (!this.gratis) this.marea -= coste; this.dobleGeiser = !doble;
    if (this.modo === 'lanza') this.modo = 'aire';
    const n = Enemigos.geiser(this.p.x, this.p.y, this.p.z); if (n) this.daMarea(4 * n);
    if (this.modo === 'ola') Ola.cierra(this);
    if (this.modo === 'pared') { this.v.x = this.nx * 3; this.v.z = this.nz * 3; this.tSinPared = -0.1; }
    if (this.modo === 'suelo') this._despega();
    const fondo = Nado.geiser(this);
    Entrada.pulsos.planeo = false;
    const conserva = this.planea ? G.desdePlaneo : G.conserva;
    if (this.planea) { this.saltoCombate = this.enSalto = false; Entrada.pulsos.esprint = false; }
    this.acabaPlaneo();
    this.v.x *= conserva; this.v.z *= conserva; this.v.y = fondo || G.vel;
    this.modo = 'aire'; this.tAire = 0; this.tGeiser = 0; this.tSalto = 9; this.tOla = 0;
    Eventos.emite('geiser', this);
    return true;
  },

  _recursos(dt) {
    const vel = this.vel(), M = CFG.marea;
    this.daMarea((vel > M.velocidad ? M.veloz : M.reposo) * dt);
    if (this.nPaso % 6 === 0) {
      this.distFachada = Mundo.fachada(this.p.x, this.p.y, this.p.z, 20, _pt);
      if (this.modo !== 'suelo') {
        if (this.distFachada < CFG.espuma.roce + (Guardado.tiene('roce') ? 6 : 0) && this.espuma < this.espumaMax && this.modo !== 'ola') { this.tRecarga += dt * 6; if (this.tRecarga > CFG.espuma.cada) { this.tRecarga = 0; this.espuma++; Eventos.emite('recarga', this); } }
        this.tRoce -= dt * 6;
        if (this.distFachada < 4 && vel > CFG.racha.roceVel && this.modo !== 'pared' && this.tRoce <= 0) { this.tRoce = CFG.racha.roceCada; this.sumaRacha('roce'); Eventos.emite('roce', this, _pt.x, _pt.z); }
      }
    }
    if (this.modo === 'suelo' && this.racha && this.tSuelo > (Guardado.tiene('estela') ? CFG.habilidades.estela : CFG.racha.pierdeEnSuelo)) { this.racha = 0; Eventos.emite('racha', 0); }
  },
  // mar adentro, la bruma la devuelve a la ciudad
  _limites(dt) {
    const d = -Mundo.orilla(this.p.x, this.p.z) - CFG.mar.bruma;
    if (d <= 0) return;
    const k = Math.min(1, d / (CFG.mar.fondo - CFG.mar.bruma)), a = Math.atan2(-this.p.x, this.p.z), v = this.v, h = Math.max(this.velH(), 6 * k), g = haciaAngulo(h > 0.1 ? Math.atan2(v.x, -v.z) : a, a, (1 + 5 * k) * dt);
    v.x = Math.sin(g) * h; v.z = -Math.cos(g) * h;
    if (this.modo === 'ola') this.rumbo = g;
    Camara.giro = haciaAngulo(Camara.giro, a, (0.5 + 3 * k) * dt);
  },
  // Encajada en una rendija más estrecha que ella: quiere ir deprisa y no se mueve. Al medio segundo sale al hueco libre más cercano.
  _atasco(dt) {
    const p = this.p; if (this.modo === 'suelo' || this.modo === 'nado' || this.modo === 'aupa' || this.vel() < 6 || Math.abs(p.x - this.ax) + Math.abs(p.y - this.ay) + Math.abs(p.z - this.az) > 0.25) { this.tAtasco = 0; this.ax = p.x; this.ay = p.y; this.az = p.z; return; }
    if ((this.tAtasco += dt) < 0.5) return; this.tAtasco = 0;
    for (let y = 0; y < 40; y += 1.5) for (let r = 0.7; r < 3.2; r += 0.6) for (let i = 0; i < 12; i++) {
      const x = p.x + Math.cos(i * TAU / 12) * r, z = p.z + Math.sin(i * TAU / 12) * r; if (Mundo.dentro(x, p.y + y, z, CFG.cuerpo.radio + 0.3, this.alto) >= 0 || Mundo.alturaBajo(x, z, p.y + y + 0.5) > p.y + y) continue;
      if (this.modo === 'ola') Ola.cierra(this); this.desfase -= y; p.x = x; p.y += y; p.z = z; this.v.x = this.v.z = 0; this.v.y = 7; this.modo = 'aire'; this.tAire = 0.1; this.tSinPared = -0.3; this.espuma = this.espumaMax; Eventos.emite('remonta', this, 'atasco'); return;
    }
  },
  // tren y coches: la llevan encima y la apartan si la empujan
  _cuerposMoviles() {
    const p = this.p;
    this.marco = this.ventana ? this.ventana.v : !this.sobre && (this.modo === 'aire' || this.modo === 'bruma') && Estaciones.hueco ? Estaciones.marco(p) : null;
    const m = this.sobre || this.marco;
    if (m) {
      const x = p.x - m.xa, z = p.z - m.za, c = m.c * m.ca + m.s * m.sa, s = m.s * m.ca - m.c * m.sa;
      p.x = m.x + x * c - z * s; p.z = m.z + x * s + z * c;
      this.pa.x = p.x - (m.x - m.xa); this.pa.z = p.z - (m.z - m.za);
    }
    const R = CFG.cuerpo.radio;
    for (const q of Mundo.moviles) {
      const ax = p.x - q.x, az = p.z - q.z, L = q.hx + q.hz + R;
      if (q.barca && this.aupa?.barca === q) continue;
      if (ax > L || ax < -L || az > L || az < -L || p.y >= q.y + q.alto || p.y + this.alto <= q.y) continue;
      const u = ax * q.c + az * q.s, w = -ax * q.s + az * q.c, dx = q.hx + R - Math.abs(u), dz = q.hz + R - Math.abs(w);
      if (dx <= 0 || dz <= 0) continue;
      const arriba = q.y + q.alto - p.y;
      // vagón hueco (H5.4b): las paredes, las hojas y el borde de la escotilla solo la apartan de lado (subirla por la regla de
      // 1,4 m la pondría en el techo al rozar una ventana); al techo de fuera sube si ya casi está encima
      if (q.pared || q.techo && arriba > 0.5) {
        const lx = dx < dz ? Math.sign(u || 1) * (dx + 0.01) : 0, lz = dx < dz ? 0 : Math.sign(w || 1) * (dz + 0.01);
        p.x += lx * q.c - lz * q.s; p.z += lx * q.s + lz * q.c; continue;
      }
      if (q.barca && Mundo.dentro(p.x, q.y + q.alto + 0.001, p.z, R, this.alto) >= 0) {
        // Bajo el puente solo queda paso por debajo del casco.
        p.y = q.y - this.alto - 0.01; this.v.y = Math.min(0, this.v.y); continue;
      }
      if (arriba < (q.jardin ? 2.6 : 1.4) || arriba < Math.min(dx, dz)) { this.desfase -= arriba; p.y = q.y + q.alto + 0.001; if (this.v.y < 0) this.v.y = 0; continue; }
      const lx = dx < dz ? Math.sign(u || 1) * (dx + 0.01) : 0, lz = dx < dz ? 0 : Math.sign(w || 1) * (dz + 0.01);
      p.x += lx * q.c - lz * q.s; p.z += lx * q.s + lz * q.c;
      if (Mundo.dentro(p.x, p.y, p.z, R, this.alto) >= 0) { this.desfase -= arriba; p.y = q.y + q.alto + 0.001; }
    }
  },
};
