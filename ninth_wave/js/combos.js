// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · combos en el suelo (H5.2, GDD-H5 §4.3 y DISENO-H5-2 §1.6 y §2, paso 3): lee X (golpe) e Y (fuerte, que se decide al
// soltar), guarda la pulsación adelantada 0,2 s, decide qué golpe sale según el orden y las pausas, y lo programa: el daño llega en
// el «contacto» de cada golpe (CFG.armas), buscando la máquina otra vez. En el aire y en el agua siguen los golpes de Combate.
// Estado de simulación: todo vuelve a cero en reinicia() (lo llama Juego.reinicia) y cancela() olvida lo pulsado.
'use strict';
// Los números del árbol de habilidades se consultan a través de HB().
const HAB_BASE = { esquivasSeguidas: 3, danoCuarto: 0, factorContra: 1, factorEscora: 1, pulsaLanzador: 0.35, danoRelevo: 0, depositoSurtidor: 24, factorRemate: 1, hunde() {} };
const HB = () => typeof Habilidades !== 'undefined' ? Habilidades : HAB_BASE;
const Combos = {
  cola: null, tCola: 0,          // pulsación adelantada ('X' o 'Y') y su edad
  seq: '',                        // lo que lleva el combo: X, Y y «p» para una pausa
  nX: 0, nY: 0,                   // golpes seguidos de cada botón (la cadena) y si el último hueco cambió (intercambio)
  cambio: false,
  tUlt: 9, cada: 0,               // segundos desde el último golpe y lo que tiene que pasar hasta el siguiente
  tY: -1,                         // Y mantenida (s); −1, suelta
  golpe: null,                    // golpe programado: { arma, tipo, n, t (s hasta el contacto), d (datos), fx, fz }
  avance: null,                   // estocada o corte de reflujo: { fx, fz, v, t }
  aireN: 0, aireT: 0, tAire: 9,    // combo aéreo: golpes, tiempo desde el primero y desde el último
  remateP: null, clavada: null, relanza: 0,   // en el aire (DISENO-AIRE §5): remate con la Y aún abajo, máquina clavada que baja y lanzadores aéreos de este salto
  subeVentana: 0, lanzada: null,   // tras el lanzador: tiempo para saltar detrás y la máquina lanzada
  fijada: null, deposito: 24, tDisparo: 9, tSinDisparo: 9, tFlota: 0, surtidor: false, chorros: 0,   // Surtidor (paso 7)
  remate: null, variante: null, paredRemate: {},
  silencioso: null,               // golpe por la espalda en marcha (H5.2d, DISENO-H5-2 §11.6): { e, t, arriba, hecho }
  ultimo: null,                   // el último que salió (para las pruebas, el Rompeolas y la pestaña Combos)
  registro: [],                   // los últimos 40 (pruebas)

  reinicia() { this.finRemate(); this.variante = null; this.sig = -1; this.tSinVista = this.tFija = 0; this.deposito = HB().depositoSurtidor; this.tDisparo = this.tSinDisparo = 9; this.tFlota = 0; this._pulsado = this.surtidor = false; this.chorros = 0; this.fijada = null; this.cancela(); this.aireN = this.aireT = 0; this.tAire = 9; this.remateP = this.clavada = null; this.relanza = 0; this.subeVentana = 0; this.lanzada = null; this.seq = ''; this.nX = this.nY = 0; this.cambio = false; this.tUlt = 9; this.cada = 0; this.ultimo = null; this.registro.length = 0; if (this.silencioso) this.silencioso.e.retenida = false; this.silencioso = null; },
  // la pausa, un menú, una escena o morir: se olvida la Y mantenida, la pulsación guardada y el golpe que no ha tocado aún
  cancela() { this.cola = null; this.tCola = 0; this.tY = -1; this.golpe = null; this.avance = null; },

  // ---- cada paso de simulación, desde Combate.paso (antes que los golpes del aire)
  paso(j, dt) {
    const C = CFG.combo, suelo = j.modo === 'suelo';
    if (!this.golpe && Entrada.pulsos.golpe && (suelo || j.modo === 'aire' || j.modo === 'nado')) {
      const e = this._volcada(j);
      if (e) { Entrada.usa('golpe'); this.hunde(j, e, 0); return; }
    }
    // barrida: golpe mientras resbala. Da a todas las que tiene delante y corta el deslizamiento
    if (j.desliza > 0 && Entrada.pulsos.golpe && !this.golpe) { Entrada.usa('golpe'); this.barreDesliza(j); return; }
    // golpe por la espalda: antes del lector, solo si no hay cadena empezada (§11.1, punto 11); también agachada bajo un techo
    if (Entrada.pulsos.golpe && !this.golpe && (!this.seq || this.tUlt - this.cada > C.rompe)) { const e = this.candidata(j); if (e) { Entrada.usa('golpe'); this.espalda(j, e); return; } }
    if (j.agacha && !j.cabe()) { this.surtidor = false; return; }
    this._surtidor(j, dt);
    if (j.modo === 'nado') ArmasH56.agua(j);
    this._vigilaFija(j, dt);
    if (Entrada.tiene('haz') !== this._haz) { this._haz = !this._haz; if (this._haz) this.alternaFija(j); }
    if (Entrada.pulsos.cambiaFija) { const l = Entrada.pulsos.cambiaFija; Entrada.pulsos.cambiaFija = 0; if (this.fijada) this.cambia(j, l, true); }
    this.tUlt += dt;
    if (Entrada.usa('intercambia')) { if (Armas.intercambia()) { this.cambio = true; if (this.seq && HB().danoRelevo) this._relevo(j); } }
    // La Bruma cede el paso al arma. El salto y la esquiva cortan incluso un remate mantenido.
    if (j.modo === 'bruma' && (Entrada.pulsos.golpe || Entrada.pulsos.fuerte)) {
      j.modo = 'aire'; Eventos.emite('brumaFin', j);
    }
    if (j.modo === 'esquiva' || j.modo === 'aire' && j.tPulsado === 0) {
      if (this.remateP) this._finAire(j);
      if (Combate.picaArma) Combate.picando = Combate.picaArma = false;
      j.gk = 1;
      if (j.modo === 'aire') this.cancela();
    }
    // Y: en el suelo se decide al soltar (< 0,35 s golpe fuerte; más, lanzador: paso 5); en el aire sale al pulsar (DISENO-AIRE §5)
    if (Entrada.usa('fuerte')) { if (j.modo === 'aire') this._yAire(j); else this.tY = 0; }
    if (this.remateP) this._remateP(j, dt);
    if (this.clavada) this._clavada(j, dt);
    let entra = null;
    if (Opciones.comboUno && !Defensa.ventana && !entra && Entrada.tiene('golpe') && !this.golpe && this.tUlt >= this.cada && !this.cola) entra = 'X';   // ayuda: mantener X encadena
    if (this.tY >= 0) { if (Entrada.tiene('fuerte')) this.tY += dt; else { entra = !suelo || this.tY < (Opciones.lanzadorFacil ? 0.2 : HB().pulsaLanzador) - 1e-9 ? 'Y' : this.tY < C.sube - 1e-9 ? 'L' : 'S'; this.tY = -1; } }   // < 0,35 s golpe fuerte; 0,35-0,7 lanzador; más, con subida
    if (suelo && Entrada.usa('golpe')) entra = 'X';
    this.tAire += dt;
    if (this.aireN && ((this.aireT += dt) > C.aireT || (j.modo !== 'aire' && j.modo !== 'esquiva') || this.tAire > 0.8) && !this.remateP) this._finAire(j);   // la esquiva no rompe la cadena
    if (this.subeVentana > 0) { this.subeVentana -= dt; if (j.modo === 'aire' && j.v.y > 0) { j.v.y = Math.max(j.v.y, C.lanzaVel); this.subeVentana = 0; } }
    if (!suelo) {
      this.cola = null;
      if (j.modo === 'aire') { const e = this._cerca(j); if (e && (entra === 'X' || Entrada.usa('golpe'))) this._aereo(j, e, 0); }
      else if (entra) Combate.pulsado = 0;          // en la ola, la pared o el agua, la Y da el golpe de siempre
    }
    else if (entra) { this.cola = entra; this.tCola = 0; this.guarda = Math.max(C.guarda, this.cada - this.tUlt + C.guarda); }   // se guarda hasta que puede salir, y 0,2 s más
    if (this.cola && (this.tCola += dt) > (this.guarda || C.guarda) + 1e-9) this.cola = null;
    // golpe programado: cuenta hasta el contacto
    if (this.golpe && (this.golpe.t -= dt) <= 1e-9) { const g = this.golpe; this.golpe = null; this._toca(j, g); }
    if (this.avance) this._avanza(j, dt);
    // el siguiente sale cuando el anterior lo deja (o se guarda 0,2 s)
    if (this.cola && suelo && !this.golpe && this.tUlt >= this.cada - 1e-9 && Combate.quieto <= 1e-9) { const q = this.cola; this.cola = null; this._sale(j, q); }   // quieto: 0,12 s tras el Desplome
    if (this.golpe && (j.modo === 'lanza' || j.modo === 'rompiente' || j.modo === 'esquiva')) this.golpe = null;
    if (this.tUlt - this.cada > C.rompe && this.seq) { this.seq = ''; this.nX = this.nY = 0; }
  },

  // ---- fijar (DISENO-AIRE §6): con fijada, el haz la suelta; sin ella, toma la más cercana a 8 m o la más centrada en 35° (a 30 m,
  // con línea de vista, sin práctica ni quietas). Si no hay ninguna, el haz marca el objetivo de la misión, como siempre
  fijable(e, j) { return e.vivo && (!e.quieto || e.jefe) && !e.practica && !e.pieza && Math.hypot(e.p.x - j.p.x, e.p.y - j.p.y, e.p.z - j.p.z) < CFG.aereo.fijar.alcance; },
  _vista(e, j) { return typeof Sigilo === 'undefined' || Sigilo.rayo(j.p.x, j.p.y + Math.min(1.5,j.alto-.12), j.p.z, e.p.x, e.p.y + Enemigos.alto(e), e.p.z, j.modo === 'nado'); },
  alternaFija(j) {
    if (this.fijada) { Entrada.usa('haz'); this.fijada = null; Eventos.emite('fija', null); return; }
    const F = CFG.aereo.fijar, e = this.elige(j); if (!e) return;
    Entrada.usa('haz'); this.fija(e);
  },
  elige(j) {
    const F = CFG.aereo.fijar; let cerca = null, dc = F.cerca, centro = null, ac = F.cono * RAD;
    for (const e of Enemigos.lista) {
      if (!this.fijable(e, j)) continue; const x = e.p.x - j.p.x, z = e.p.z - j.p.z, d = Math.hypot(x, e.p.y - j.p.y, z);
      if (d <= dc && this._vista(e, j)) { dc = d; cerca = e; continue; }
      const a = Math.abs(anguloCorto(Math.atan2(x, -z) - Camara.giro)); if (a < ac && this._vista(e, j)) { ac = a; centro = e; }
    }
    return cerca || centro;
  },
  fija(e) { this.fijada = e; this.tSinVista = 0; this.sig = -1; this.tFija = 0; Eventos.emite('fija', e); },
  // cambiar: la más cercana en ángulo (en pantalla) hacia ese lado; con «vuelta» (Tab), si no hay, da la vuelta
  cambia(j, lado, vuelta = false) {
    const f = this.fijada; if (!f || !f.vivo) return false;
    const ang = e => anguloCorto(Math.atan2(e.p.x - j.p.x, -(e.p.z - j.p.z)) - Camara.giro), af = ang(f); let m = null, best = 1e9, otra = null, ext = 1e9;
    for (const e of Enemigos.lista) {
      if (e === f || !this.fijable(e, j)) continue; const d = (ang(e) - af) * lado;
      if (d > 1e-4 && d < best) { best = d; m = e; }
      if (d < 0 && d < ext) { ext = d; otra = e; }
    }
    const e = m || (vuelta ? otra : null); if (!e) return false;
    this.fija(e); return true;
  },
  // cada paso: si la fijada cae, a los 0,3 s la siguiente a 25 m en combate; a más de 40 m o 2 s sin verla, se suelta
  _vigilaFija(j, dt) {
    const F = CFG.aereo.fijar, f = this.fijada; this.tFija = (this.tFija || 0) + dt;
    if (this.sig >= 0) {
      if ((this.sig += dt) < F.siguiente - 1e-9) return; this.sig = -1; let m = null, d0 = F.siguienteR;
      for (const e of Enemigos.lista) { if (!this.fijable(e, j) || e.percibe && e.alerta !== 'combate') continue; const d = Math.hypot(e.p.x - j.p.x, e.p.y - j.p.y, e.p.z - j.p.z); if (d < d0) { d0 = d; m = e; } }
      if (m) this.fija(m); return;
    }
    if (!f) { if (Opciones.fijarSolo && Combate.enCombate()) { const e = this.elige(j); if (e) this.fija(e); } return; }
    if (!f.vivo || !Enemigos.lista.includes(f)) { this.fijada = null; this.sig = 0; Eventos.emite('fija', null); return; }
    if (Math.hypot(f.p.x - j.p.x, f.p.z - j.p.z) > F.suelta) { this.fijada = null; Eventos.emite('fija', null); return; }
    if (j.nPaso % 6 === 0) this.tSinVista = this._vista(f, j) ? 0 : (this.tSinVista || 0) + dt * 6;
    if (this.tSinVista > F.sinVista) { this.fijada = null; Eventos.emite('fija', null); }
  },
  // hacia dónde va un golpe: la fijada si vale (a «max» m), si no, null (Combos.hacia, DISENO-AIRE §6.5)
  hacia(j, max = CFG.aereo.fijar.aire) { const f = this.fijada; return f && f.vivo && Math.hypot(f.p.x - j.p.x, f.p.y - j.p.y, f.p.z - j.p.z) <= max ? f : null; },

  // ---- qué golpe es (tabla 4.3)
  _que(q) {
    // contraataques (paso 6): tras la esquiva perfecta, X tajo de resaca e Y lanzador de resaca; al salir de una esquiva, estocada;
    // corriendo muy deprisa, giro
    const E = CFG.esquiva, Cb = Combate;
    if (Cb.pasosLenta > 0 && Cb.atacante && Cb.atacante.vivo) return q === 'X' ? { tipo: 'resaca', hueco: 0 } : { tipo: 'lanzador', hueco: 1, sube: true, resaca: true };
    // remate (H5.2b): X o Y a una máquina volcada la hunde; mantener Y sigue siendo el lanzador (las grandes solo suben así)
    if (q === 'X' || q === 'Y') { const z = this._volcada(Jugador); if (z) return { tipo: 'hunde', hueco: q === 'X' ? 0 : 1, e: z }; }
    if (q === 'X' && Cb.tEsq - CFG.contracorriente.dura < E.salida && Cb.tEsq >= CFG.contracorriente.dura) return { tipo: 'estocada', hueco: 0, salida: true };
    if (q === 'X' && Jugador.velH() > E.carrera) return { tipo: 'giro', hueco: 0, carrera: true };
    if (q === 'L' || q === 'S') return { tipo: 'lanzador', hueco: 1, sube: q === 'S' };
    const C = CFG.combo, hueco = this.tUlt - this.tCola - this.cada, pausa = this.seq && hueco >= C.pausaMin - 1e-9 && hueco <= C.pausaMax + 1e-9;
    if (this.seq && hueco > C.rompe) { this.seq = ''; this.nX = this.nY = 0; }
    if (pausa) this.seq += 'p';
    const s = this.seq, xs = /X+$/.exec(s), k = xs ? xs[0].length : 0;
    if (q === 'X') {
      if (/XXp$/.test(s)) return { tipo: 'estocada', hueco: 0 };
      return { tipo: 'ligero', hueco: 0 };
    }
    if (/Yp$/.test(s)) return { tipo: 'pesado', hueco: 1 };
    if (k >= 3) return { tipo: 'propio', hueco: 1 };
    if (k === 2) return { tipo: 'giro', hueco: 1 };
    if (k === 1) return { tipo: 'barrido', hueco: 1 };
    return { tipo: 'fuerte', hueco: 1 };
  },

  // ---- sale un golpe: dirección, gesto, avance y contacto programado
  _sale(j, q) {
    const G = CFG.golpe, w = this._que(q), arma = Armas.de(w.hueco), A = CFG.armas[arma], p = j.p, y = p.y + 0.9;
    let d, n = 0;
    if (w.tipo === 'hunde') { this.hunde(j, w.e, w.hueco); return; }
    if (w.tipo === 'ligero') { const L = A.ligero.dano.length + (arma === 'patadas' && HB().danoCuarto ? 1 : 0); n = this.cambio ? Math.min(this.nX, L - 1) : this.nX % L; d = this._datos(A.ligero, n); d.ultimo = n === L - 1; }
    else if (w.tipo === 'fuerte') { const L = A.fuerte.dano.length; n = this.cambio ? Math.min(this.nY, L - 1) : this.nY % L; d = this._datos(A.fuerte, n); }
    else if (w.tipo === 'propio') d = Object.assign(this._datos(A.propio, 0), { forma: arma === 'bajamar' ? 'linea' : arma === 'una' ? 'onda' : 'uno' });
    else if (w.tipo === 'barrido') d = Object.assign(this._datos(A.fuerte, 0), { forma: 'arco', arco: 200, tumba: 0.8, pausa: CFG.pausaImpacto.fuerte });
    else if (w.tipo === 'giro') d = Object.assign(this._datos(w.carrera ? A.ligero : A.fuerte, 0), { forma: 'giro', alcance: w.carrera ? CFG.esquiva.giro : 4, pausa: CFG.pausaImpacto.fuerte });
    else if (w.tipo === 'resaca') d = Object.assign(this._datos(A.ligero, A.ligero.dano.length - 1), { dano: CFG.esquiva.tajo * HB().factorContra, escora: CFG.esquiva.tajoEscora, forma: 'uno', contacto: 0.12, alcance: 3.5, pausa: CFG.pausaImpacto.fuerte, cada: 0.35 });
    else if (w.tipo === 'lanzador') d = Object.assign(this._datos(A.fuerte, 0), { forma: 'uno', lanzador: true, sube: w.sube, pausa: CFG.pausaImpacto.lanzador, contacto: 0.06 });
    else if (w.tipo === 'pesado') { d = this._datos(A.fuerte, A.fuerte.dano.length - 1); d.dano = Math.round(d.dano * 1.2); d.cada += 0.2; d.contacto += 0.1; d.rompe = true; d.escora += 40; }
    else { d = Object.assign(this._datos(A.ligero, A.ligero.dano.length - 1), { forma: 'linea', alcance: CFG.esquiva.estocada, avanza: CFG.esquiva.estocada }); }
    if (w.resaca) d.dano *= HB().factorContra;
    // el último golpe de cada cadena no bloquea: a los 0,25 s del contacto ya puede salir otro
    if ((w.tipo === 'ligero' || w.tipo === 'fuerte') && d.ultimo) d.cada = Math.min(d.cada, d.contacto + CFG.respuesta.finRecupera);
    if (w.tipo === 'ligero' || w.tipo === 'estocada') { this.nX++; this.nY = 0; } else { this.nY++; this.nX = 0; }
    this.cambio = false; this.seq += q === 'X' ? 'X' : 'Y'; if (this.seq.length > 12) this.seq = this.seq.slice(-12);
    // hacia dónde: la máquina más centrada a menos de 4,6 m (como siempre) o adonde se empuja; si no hay nadie cerca, salta a la lejana
    const o = _pt, pide = j.deseo(o), [cx, , cz] = Combate._mira(), fx0 = pide ? o.x : cx, fz0 = pide ? o.z : cz, m0 = Math.hypot(fx0, fz0) || 1;
    // con fijada (DISENO-AIRE §6.5): a 4,6 m más su radio, el golpe va a ella salvo que la palanca se aparte más de 90°; de ahí a 15 m, el ligero salta hacia ella
    const F = CFG.aereo.fijar, fj = this.fijada && this.fijada.vivo ? this.fijada : null, fd = fj ? Math.hypot(fj.p.x - p.x, fj.p.z - p.z) : 99, aparta = fj && pide && Math.acos(limita(((fj.p.x - p.x) * o.x + (fj.p.z - p.z) * o.z) / (fd || 1), -1, 1)) * GRA > F.aparta;
    const aFija = fj && !aparta && fd <= F.golpe + fj.C.radio ? fj : null;
    const cerca = aFija || Enemigos.objetivo(p.x, y, p.z, fx0 / m0, 0, fz0 / m0, G.busca, 100) || Enemigos.objetivo(p.x, y, p.z, 0, 0, 0, 3.2, 180);
    if (!cerca && w.tipo === 'ligero') { const e = fj && !aparta && fd <= F.salta ? fj : Enemigos.objetivo(p.x, y, p.z, cx, Math.sin(Camara.cabeceo), cz, G.engancha, G.aireAngulo); if (e) { j._despega(); j.v.y = 5; Combate._engancha(j, e); this.seq = ''; this.nX = 0; return; } }
    let fx = fx0 / m0, fz = fz0 / m0, dist = 99;
    if (w.tipo === 'resaca') { const a = Combate.atacante, x = a.p.x - p.x, z = a.p.z - p.z, m = Math.hypot(x, z) || 1, l = m + 1.6; this.avance = { fx: x / m, fz: z / m, v: l / 0.1, t: 0.1 }; j.rumbo = Math.atan2(-x / m, z / m); const g = { arma, tipo: 'resaca', n: 0, t: d.contacto, d, fx: -x / m, fz: -z / m }; this._fin(j, w, arma, 0, d, g); return; }
    const hacia = cerca;
    if (hacia) { const x = hacia.p.x - p.x, z = hacia.p.z - p.z; dist = Math.hypot(x, z) || 1; fx = x / dist; fz = z / dist; }
    j.rumbo = Math.atan2(fx, -fz);
    // un paso hacia la máquina (las patadas, como siempre); estocada y corte de reflujo avanzan en línea
    if (d.avanza) this.avance = { fx, fz, v: d.avanza / 0.2, t: 0.2 };
    else if (hacia) {
      // imán: llega a su hueco ideal justo al tocar (ni corto ni de largo); si hace falta, el contacto espera lo que tarda en llegar
      const R = CFG.respuesta, hueco = dist - hacia.C.radio - CFG.cuerpo.radio - (R.iman[arma] || 0.5);
      if (hueco > 0.05) { const l = Math.min(hueco, R.imanMax), T = Math.max(d.contacto, Math.min(R.imanT, l / R.imanVel), 1 / 60); d.contacto = T + CFG.paso; /* toca un paso después del último avance */ this.avance = { fx, fz, v: l / T, t: T, para: true }; }
      else { j.v.x *= 0.2; j.v.z *= 0.2; }
    }
    else { const v = j.sobre ? 4 : G.avanza * (arma === 'una' ? 0.4 : 1); if (j.velH() < v) { j.v.x = fx * v; j.v.z = fz * v; } }
    this._fin(j, w, arma, n, d, { arma, tipo: w.tipo, n, t: d.contacto, d, fx, fz });
  },
  _fin(j, w, arma, n, d, g) {
    this.tUlt = 0; this.cada = d.cada; Combate.tGolpe = 0; Combate.toque = w.tipo === 'ligero' ? (n + 1) % 3 : 1;
    const ult = this.ultimo = { tipo: w.tipo, arma, n, hueco: w.hueco, t: Juego.t }; this.registro.push(ult); if (this.registro.length > 40) this.registro.shift();
    Eventos.emite('golpe', j, w.tipo === 'ligero' && arma === 'patadas' ? n + 1 : w.tipo === 'ligero' ? 1 + n % 2 : 3, ult);
    if (d.contacto <= 1e-9) this._toca(j, g); else this.golpe = g;
  },
  _datos(T, n) {
    const P = CFG.pausaImpacto, c = Array.isArray(T.contacto) ? T.contacto[Math.min(n, T.contacto.length - 1)] : T.contacto;
    return { dano: Array.isArray(T.dano) ? (n < T.dano.length ? T.dano[n] : HB().danoCuarto) : T.dano, cada: T.cada, contacto: c, alcance: T.alcance, escora: T.escora || 0, pausa: T.pausa || P.ligero, onda: T.onda || 0, arco: T.arco || 0, forma: T.onda ? 'onda' : T.arco ? 'arco' : 'uno', empuja: T.empuja || 0, lanza: T.lanza || 0, rompe: !!T.rompe, zozobra: !!T.zozobra, ultimo: Array.isArray(T.dano) && n >= T.dano.length - 1 };
  },

  // ---- el contacto: se busca otra vez a quien está delante (se habrá movido) y se aplica el daño
  _toca(j, g) {
    if (ArmasH56.toca(j,g)) return;
    const d = g.d, p = j.p, fx = g.fx, fz = g.fz, al = g.arma === 'bajamar' && (g.tipo === 'ligero' || g.tipo === 'fuerte' || g.tipo === 'barrido') ? Armas.alcance('bajamar') : d.alcance;
    const fuerte = g.tipo !== 'ligero' && g.tipo !== 'estocada', kh = fuerte ? 12 : 4, P = CFG.pausaImpacto;
    let n = 0, pausa = 0;
    const da = (e, f) => {
      const x = e.p.x - p.x, z = e.p.z - p.z, m = Math.hypot(x, z) || 1, ux = x / m, uz = z / m, k = (d.lanza ? 14 : kh) * f;
      const r = Enemigos.hiere(e, d.dano, ux * k, d.lanza ? 9 : fuerte ? 4 : 2, uz * k, { rompe: d.rompe, remate: d.ultimo || !!d.hunde, escora: d.escora, vuelca: d.zozobra, hunde: !!d.hunde, corta: fuerte && g.tipo !== 'resaca', tipo: g.tipo, arma: g.arma });
      if (r === 'nada') return;
      if (r !== 'para') ArmasH56.impacto(e,g,ux,uz);
      if (d.tumba && e.vivo && !e.quieto && !Enemigos.andante(e)) e.aturde = Math.max(e.aturde, d.tumba);
      if (d.hunde && r !== 'para') Eventos.emite('remateImpacto', e, this.remate);
      n++; pausa = Math.max(pausa, r === 'rompe' && d.ultimo && !d.hunde ? P.remate : d.pausa);
      Eventos.emite('impacto', e, r === 'para' ? 0.4 : fuerte ? 1 : 0.55, (p.x + e.p.x * 2) / 3, (p.y + 0.9 + (e.p.y + Enemigos.alto(e)) * 2) / 3, (p.z + e.p.z * 2) / 3);
    };
    if (g.tipo === 'resaca') { const a = Combate.atacante; if (a && a.vivo) da(a, 1); }
    else if (d.hunde) { const e = d.hunde; if (e.vivo && Math.hypot(e.p.x - p.x, e.p.z - p.z) < al + e.C.radio + 1.4) da(e, 0.3); }
    else if (d.lanzador) {
      // el lanzador: la máquina de delante sube (las grandes, no: les da un golpe fuerte) y, con la Y mantenida 0,7 s, Vega detrás
      let e = Combate.pasosLenta > 0 && Combate.atacante && Combate.atacante.vivo ? Combate.atacante : null, nota = e ? -1 : 1e9; for (const m of Enemigos.lista) { if (!m.vivo) continue; const x = m.p.x - p.x, z = m.p.z - p.z, h = Math.hypot(x, z) || 1e-3; if (h > al + m.C.radio + 0.8 || (h > 1.5 && (x * fx + z * fz) / h < 0.5)) continue; if (h < nota) { nota = h; e = m; } }
      if (e) { da(e, 0.3); if (e.vivo && Enemigos.lanzable(e)) { Enemigos.lanza(e, CFG.combo.lanzaVel); this.lanzada = e; if (d.sube) { j._despega(); j.v.y = CFG.combo.lanzaVel; } else this.subeVentana = CFG.combo.subeTras; Eventos.emite('lanzador', e); } }
    } else if (g.arma === 'patadas' && g.tipo === 'ligero') {
      // las patadas ligeras, como siempre (h2.py: 10 · 10 · 18 y la tercera con onda)
      const e = Enemigos.objetivo(p.x, p.y + 0.9, p.z, fx, 0, fz, CFG.golpe.busca, 100) || Enemigos.objetivo(p.x, p.y + 0.9, p.z, 0, 0, 0, 3.2, 180);
      if (e) { const x = e.p.x - p.x, z = e.p.z - p.z, dd = Math.hypot(x, z) || 1; if (dd < d.alcance + e.C.radio + 1.4) { const f = g.n === 2 ? 1.7 : 1, r = Enemigos.hiere(e, d.dano, x / dd * 7 * f, g.n === 2 ? 8 : 2, z / dd * 7 * f, { remate: d.ultimo, escora: d.escora, ligero: true, tipo: 'ligero', arma: 'patadas' }); if (r !== 'nada') { n++; pausa = d.pausa; Eventos.emite('impacto', e, r === 'para' ? 0.4 : g.n === 2 ? 1 : 0.55, (p.x + e.p.x * 2) / 3, (p.y + 0.9 + (e.p.y + Enemigos.alto(e)) * 2) / 3, (p.z + e.p.z * 2) / 3); } if (g.n === 2) Enemigos.onda(e.p.x, e.p.y + Enemigos.alto(e), e.p.z, 2.6, 8, 8); } }
    } else if (d.forma === 'onda') {
      const delante = g.arma === 'tanido' ? 0 : Math.min(al,1.8);
      const cx = p.x + fx*delante, cz = p.z + fz*delante, R = d.onda;
      for (const e of Enemigos.lista) if (e.vivo && Math.hypot(e.p.x - cx, e.p.z - cz) < R + e.C.radio && Math.abs(e.p.y + Enemigos.alto(e) - p.y - 0.9) < R + 1.5) da(e, 1);
      Eventos.emite('ondaArma', g.arma, cx, p.y, cz, R);
    } else {
      const cosA = d.forma === 'arco' ? Math.cos((d.arco || 200) / 2 * RAD) : d.forma === 'giro' ? -1 : d.forma === 'linea' ? 0.9 : Math.cos(60 * RAD);
      let mejor = null, nota = 1e9;
      for (const e of Enemigos.lista) {
        if (!e.vivo) continue; const x = e.p.x - p.x, z = e.p.z - p.z, h = Math.hypot(x, z) || 1e-3, dy = e.p.y + Enemigos.alto(e) - p.y - 0.9;
        if (h > al + e.C.radio + 0.6 || Math.abs(dy) > 2.6 + (fuerte ? 1 : 0)) continue;
        const c = (x * fx + z * fz) / h; if (h > 1.5 && c < cosA) continue;
        if (d.forma === 'uno') { const q = h + (1 - c) * 4; if (q < nota) { nota = q; mejor = e; } } else da(e, 1);
      }
      if (mejor) da(mejor, 1);
    }
    if (n) { j.daMarea(CFG.golpe.marea); j.sumaRacha('golpe'); Juego.pausaImpacto(pausa); }
    if ((fuerte || d.ultimo) && n && typeof Camara.golpe === 'function') Camara.golpe((g.tipo === 'propio' || d.ultimo ? 0.12 : 0.06) / CFG.camara.sacudida);
  },
  // ---- Surtidor: mantener (RT o X de fábrica); con Opciones.surtidorPulsa, cada pulsación lo enciende o lo apaga
  _surtidor(j, dt) {
    const S = CFG.surtidor, max = HB().depositoSurtidor, puede = j.modo === 'suelo' || j.modo === 'aire' || j.modo === 'nado';
    // Consume también en modo mantenido para que un toque antiguo no active la opción al cambiarla.
    const pulso = Entrada.usa('surtidor');
    if (Opciones.surtidorPulsa) { if (pulso) this._pulsado = !this._pulsado; } else this._pulsado = pulso || Entrada.tiene('surtidor');
    const quiere = this._pulsado && puede && this.deposito >= 1;
    if (quiere !== this.surtidor) { this.surtidor = quiere; Eventos.emite('surtidor', quiere); }
    this.tDisparo += dt; this.tSinDisparo += dt;
    if (j.modo === 'suelo' || j.modo === 'pared') this.tFlota = 0;
    if (j.modo === 'nado' || j.agua) this.deposito = max;                                   // al tocar el agua, lleno
    else if (this.tSinDisparo > S.espera) this.deposito = Math.min(max, this.deposito + S.llena * dt);
    if (!this.surtidor) { if (this.deposito < 1 && this._pulsado) this._pulsado = !Opciones.surtidorPulsa && this._pulsado; return; }
    // en el aire cae despacio, como mucho 1,5 s por salto
    if (j.modo === 'aire' && (this.tFlota += dt) < S.flota && j.v.y < -S.cae) j.v.y = -S.cae;
    if (this.tDisparo >= S.cada - 1e-9) { this.tDisparo = 0; this.tSinDisparo = 0; this.deposito -= 1; this.chorros++; this._chorro(j); }
  },
  _chorro(j) {
    const S = CFG.surtidor, p = j.p, y = p.y + 1.2, [cx, cy, cz] = Combate._mira(), V = j.modo === 'nado' ? S.agua : S.alcance;
    // la más centrada en el cono; si no hay, recto hacia donde mira la cámara
    const f = this.fijada, e = f && f.vivo && Math.hypot(f.p.x - p.x, f.p.y - p.y, f.p.z - p.z) < V ? f : Enemigos.objetivo(p.x, y, p.z, cx, cy, cz, V, S.cono);
    let dx = cx, dy = cy, dz = cz;
    // nadando en la superficie y sin blanco, el chorro no se mete en el agua (probador 22-12: con la cámara por defecto, todo bajo el mar)
    if (!e && j.modo === 'nado' && !Nado.buceando(j) && dy < 0.05) { const h = Math.hypot(dx, dz) || 1, c = Math.sqrt(1 - 0.05 * 0.05); dx = dx / h * c; dz = dz / h * c; dy = 0.05; }
    if (e) { const x = e.p.x - p.x, yy = e.p.y + Enemigos.alto(e) - y, z = e.p.z - p.z, m = Math.hypot(x, yy, z) || 1; dx = x / m; dy = yy / m; dz = z / m;
      const r = Enemigos.hiere(e, S.dano, dx * 0.6, 0.3, dz * 0.6, { agua: true, surtidor: true, escora: S.escora });
      if (r !== 'nada') { if (e.lanzada > 0 || e.cae) { e.sostenida = (e.sostenida || 0) + S.sostiene; if (e.sostenida <= S.sostieneMax) e.lanzada = Math.max(e.lanzada, S.sostiene); } j.sumaRacha('golpe'); Eventos.emite('chorroDa', e); } }
    if (Math.abs(dy) < 0.9) j.rumbo = Math.atan2(dx, -dz);
    Eventos.emite('chorro', j, p.x + dx * 0.5, y, p.z + dz * 0.5, dx, dy, dz);
  },
  // La misma máquina que indica el HUD se reserva hasta el contacto. La simulación
  // elige el plano y el gesto una sola vez. No se toca el rumbo de la cámara del jugador.
  hunde(j, e, hueco) {
    const R = CFG.remate, arma = Armas.de(hueco), p = j.p;
    const dx = e.p.x - p.x, dz = e.p.z - p.z, d = Math.hypot(dx, dz) || 1;
    const fx = dx / d, fz = dz / d, l = e.C.radio + R.pared;
    const pared = Mundo.barre(e.p.x, e.p.y + Enemigos.alto(e) - .1, e.p.z, fx*l, 0, fz*l, .1, .2, this.paredRemate);
    const posicion = j.modo === 'aire' ? 'aire' : pared ? 'pared' :
      fx * Math.sin(e.rumbo) - fz * Math.cos(e.rumbo) > .3 ? 'espalda' : 'frente';
    const clave = arma + '/' + posicion, lado = this.variante === clave ? -1 : 1;
    this.variante = lado === 1 ? clave : clave + '/segunda';
    const breve = Opciones.rematesBreves || Opciones.movimientoReducido;
    const ultima = !Enemigos.lista.some(b => b !== e && b.vivo && !b.practica && (!b.quieto || b.jefe));
    const fin = breve ? R.breve : ultima ? R.ultimo : R.fin, contacto = breve ? .17 : R.contacto;
    this.cancela(); this.seq = ''; this.nX = this.nY = 0; this.cambio = this.surtidor = false;
    this.remateP = this.clavada = null; this.aireN = 0; j.gk = 1;
    this.remate = { e, arma, posicion, lado, fx, fz, t: 0, contacto, fin, breve, ultima, hecho: false, hueco, cadena: 0 };
    e.retenida = true; e.v.x = e.v.y = e.v.z = 0;
    j.rumbo = Math.atan2(fx, -fz); j.v.x = j.v.y = j.v.z = 0;
    this.tUlt = this.cada = Combate.tGolpe = 0; Combate.pulsado = 9;
    const u = this.ultimo = { tipo: 'hunde', arma, posicion, lado, hueco, n: 0, t: Juego.t };
    this.registro.push(u); if (this.registro.length > 40) this.registro.shift();
    Eventos.emite('golpe', j, 3, u);
  },
  finRemate() {
    if (this.remate) {
      const e = this.remate.e;
      e.retenida = false;
      // Una pieza protegida puede quedar a 1 de vida. Deja libre el golpe ordinario que cierra la fase.
      if (this.remate.hecho && e.jefe && e.vivo && !e.remateFinal) {
        e.escora = e.zozobra = 0; e.sig = Math.max(.6, e.sig);
        Eventos.emite('endereza', e);
      }
    }
    this.remate = null;
  },
  lentaRemate() {
    const s = this.remate, R = CFG.remate;
    return s && !s.breve && s.t >= s.contacto - .04 && s.t < s.contacto + R.tramo - .04 ? R.lenta : 1;
  },
  pasoRemate(j, dt) {
    const s = this.remate, e = s.e, p = j.p, R = CFG.remate;
    if (!s.hecho && (!e.vivo || !Enemigos.lista.includes(e))) { this.finRemate(); return false; }
    s.t += dt;
    if (!s.hecho) {
      // Imán con barrido. Sobre una cornisa se conserva el último apoyo.
      const h = Math.hypot(e.p.x-p.x, e.p.z-p.z), resto = Math.max(dt,s.contacto-s.t+dt);
      const paso = Math.min((s.cadena ? R.cadena.iman : 14)*dt, Math.max(0,h-e.C.radio-.62)*dt/resto);
      if (j.modo !== 'suelo' || Mundo.suelo(p.x+s.fx*paso,p.z+s.fz*paso,p.y+.2) >= p.y-.25) {
        j.v.x = s.fx*paso/dt; j.v.z = s.fz*paso/dt;
        if (s.posicion === 'aire') j.v.y = limita((e.p.y+Enemigos.alto(e)-p.y-.65)/resto,-10,5);
        j.mueve(dt);
      }
      j.v.x = j.v.y = j.v.z = 0;
      if (s.t >= s.contacto - 1e-9) {
        s.hecho = true;
        const dano = CFG.escora.remate * HB().factorRemate;
        const d = { hunde: e, dano: e.jefe ? dano : Math.max(dano,e.vida), alcance: 4, pausa: 0, escora: 0 };
        if (this._vista(e,j)) {
          this._toca(j, { tipo: 'hunde', arma: s.arma, n: 0, d, fx: s.fx, fz: s.fz });
          // remate de onda: con el arma de la casilla fuerte, el golpe sacude a las que están alrededor
          if (s.hueco === 1 && !e.jefe && !e.vivo) { const O = R.onda, n = Enemigos.onda(e.p.x, e.p.y + .5, e.p.z, O.radio, O.dano, 10, { agua: true, escora: O.escora }); if (n) j.daMarea(O.marea * n); Eventos.emite('ondazo', j, O.radio, n); }
        }
      }
    } else {
      // remate en cadena: otra volcada cerca y Vega salta a por ella sin esperar al final del gesto. La pulsación se guarda desde el contacto
      if (Entrada.pulsos.golpe) s.pide = 0; else if (Entrada.pulsos.fuerte) s.pide = 1;
      const b = s.pide !== undefined && s.t >= s.contacto + R.cadena.espera ? this._otraVolcada(j, e) : null;
      if (b) { const h = s.pide, n = s.cadena + 1; Entrada.usa('golpe'); Entrada.usa('fuerte'); this.finRemate(); this.hunde(j, b, h); if (this.remate) this.remate.cadena = n; j.daMarea(R.cadena.marea); Eventos.emite('cadenaRemate', n); return true; }
    }
    if (s.t >= s.fin - 1e-9) {
      if (e.vivo && !e.remateFinal) { e.escora = e.zozobra = 0; e.sig = Math.max(e.sig,.6); }
      this.finRemate();
    }
    return true;
  },
  // ---- volcada a tiro (remate): la más cercana a menos de 4 m más su radio
  barreDesliza(j) {
    const D = CFG.agacha.desliza, h = j.velH() || 1, fx = j.v.x / h, fz = j.v.z / h; j.desliza = 0;
    const n = Enemigos.onda(j.p.x + fx * 1.3, j.p.y + 0.5, j.p.z + fz * 1.3, D.radio, D.dano, 9, { tipo: 'barrido', arma: 'patadas', escora: D.escora });
    const u = this.ultimo = { tipo: 'barrido', arma: 'patadas', hueco: 0, n: 0, t: Juego.t }; this.registro.push(u); if (this.registro.length > 40) this.registro.shift();
    this.tUlt = this.cada = Combate.tGolpe = 0; Eventos.emite('golpe', j, 3, u); Eventos.emite('barrida', j, n);
    if (n) { j.daMarea(D.marea * n); Juego.pausaImpacto(CFG.pausaImpacto.fuerte); Camara.golpe(0.4); }
  },
  _otraVolcada(j, menos) { let m = null, n = CFG.remate.cadena.alcance; for (const e of Enemigos.lista) { if (e === menos || !e.vivo || e.retenida || e.jefe || !(e.zozobra > 0)) continue; const h = Math.hypot(e.p.x - j.p.x, e.p.z - j.p.z) - e.C.radio; if (h < n && Math.abs(e.p.y + Enemigos.alto(e) - j.p.y - .9) < 3.5 && this._vista(e, j)) { n = h; m = e; } } return m; },
  _volcada(j) { if (j.modo !== 'suelo' && j.modo !== 'aire' && j.modo !== 'nado') return null; let m = null, n = 1e9; for (const e of Enemigos.lista) { if (!e.vivo || e.retenida || !(e.zozobra > 0)) continue; const x = e.p.x - j.p.x, z = e.p.z - j.p.z, h = Math.hypot(x, z), dy = e.p.y + Enemigos.alto(e) - j.p.y - 0.9; if (h > 4 + e.C.radio || Math.abs(dy) > 2.8 || !this._vista(e, j)) continue; if (e === this.fijada) return e; if (h < n) { n = h; m = e; } } return m; },
  // ---- en el aire: la lanzada más cercana a menos de 3,5 m
  _cerca(j) {
    const fj = this.hacia(j, CFG.combo.aireCerca); if (fj && !fj.quieto && this._vista(fj, j)) return fj;   // la fijada a 3,5 m, primero
    let m = null, n = CFG.combo.aireCerca;
    for (const e of Enemigos.lista) {
      if (!e.vivo || e.quieto) continue;
      const d = Math.hypot(e.p.x - j.p.x, e.p.y + Enemigos.alto(e) - j.p.y - 0.9, e.p.z - j.p.z);
      if (d >= n || !this._vista(e, j)) continue;
      n = d; m = e;
    }
    return m;
  },
  _aereo(j, e, h) {
    const C = CFG.combo, arma = Armas.de(h), A = CFG.armas[arma], x = e.p.x - j.p.x, z = e.p.z - j.p.z, m = Math.hypot(x, z) || 1;
    j.rumbo = Math.atan2(x / m, -z / m); this.tAire = 0; if (!this.aireN) this.aireT = 0;
    const remate = false, sostiene = this.aireN < C.aireGolpes, L = A.aereo && A.aereo.dano || A.ligero.dano;   // los 4 primeros sostienen; del 5.º en adelante pegan y Vega cae
    const dano = L[this.aireN % L.length], r = Enemigos.hiere(e, dano, x / m * 2, 0.5, z / m * 2, { remate, escora: CFG.escora.aire, tipo: 'aereo', arma });
    if (r === 'nada') return;
    if (!sostiene) { this.aireN++; j.gk = 1; }
    else { this.aireN++; if (e.vivo && (e.lanzada > 0 || e.cae || Enemigos.lanzable(e))) { e.lanzada = C.suspende; e.v.y = Math.max(e.v.y, 0.6); } j.gk = C.gAire; j.v.y = limita((e.p.y + Enemigos.alto(e) - j.p.y - 0.9) / 0.2, -6, 6) + (e.lanzada > 0 || e.cae ? Math.max(0, e.v.y) : 0); const k = limita((m - 1.4) / 0.15, -6, 6), sigue = e.lanzada > 0 || e.cae ? 1 : 0; j.v.x = x / m * k + e.v.x * sigue; j.v.z = z / m * k + e.v.z * sigue; }   // (a una sin lanzar no se la sigue: una Raya se llevaba a Vega a 40 m/s)
    j.daMarea(CFG.golpe.marea); j.sumaRacha('golpe'); Juego.pausaImpacto(remate ? CFG.pausaImpacto.remate : CFG.pausaImpacto.ligero); Combate.tGolpe = 0;
    const ult = this.ultimo = { tipo: remate ? 'remate' : 'aereo', arma, n: this.aireN, hueco: h, t: Juego.t }; this.registro.push(ult); if (this.registro.length > 40) this.registro.shift();
    Eventos.emite('impacto', e, remate ? 1 : 0.55, (j.p.x + e.p.x * 2) / 3, (j.p.y + 0.9 + (e.p.y + Enemigos.alto(e)) * 2) / 3, (j.p.z + e.p.z * 2) / 3); Eventos.emite('golpe', j, 1 + this.aireN % 2, ult);
  },
  // golpe de relevo (H5.5): al intercambiar en mitad de un combo, un golpe extra a la de delante
  _relevo(j) { const e = Enemigos.objetivo(j.p.x, j.p.y + 0.9, j.p.z, Math.sin(j.rumbo), 0, -Math.cos(j.rumbo), 3.5, 70); if (e && Enemigos.hiere(e, HB().danoRelevo, 0, 2, 0) !== 'nada') Eventos.emite('impacto', e, 0.55, e.p.x, e.p.y + Enemigos.alto(e), e.p.z); },
  _finAire(j) { this.aireN = 0; this.aireT = 0; this.remateP = null; j.gk = 1; for (const e of Enemigos.lista) if (e.lanzada > 0) e.lanzada = 0; },
  // ---- la Y en el aire, al pulsar: con una máquina cerca, el remate (si se sigue manteniendo,
  // se convierte en lanzador aéreo); si no hay nadie, el picado con el arma (DISENO-AIRE §5)
  _yAire(j) {
    const e = this._cerca(j); if (e) this._remata(j, e); else this._fuerteAire(j);
  },
  _remata(j, e) {
    j.acabaPlaneo();
    const arma = Armas.de(1), A = CFG.armas[arma], x = e.p.x - j.p.x, z = e.p.z - j.p.z, m = Math.hypot(x, z) || 1;
    const dano = (A.aereo && A.aereo.remate || A.fuerte.dano[A.fuerte.dano.length - 1]) * HB().factorRemate;
    j.rumbo = Math.atan2(x / m, -z / m); this.tAire = 0;
    const r = Enemigos.hiere(e, dano, x / m * 2, 0, z / m * 2, { remate: true, escora: CFG.escora.aire, tipo: 'remate', arma });
    if (r === 'nada') return;
    // la pausa de impacto también cuenta como mantener (tiempo de verdad)
    this.remateP = { e, t: CFG.pausaImpacto.remate * CFG.paso, dano }; if (e.vivo) { e.lanzada = Math.max(e.lanzada || 0, 0.5); e.v.y = 0; } j.gk = CFG.combo.gAire; j.v.y = Math.max(j.v.y, 0);
    j.daMarea(CFG.golpe.marea); j.sumaRacha('golpe'); Juego.pausaImpacto(CFG.pausaImpacto.remate); Combate.tGolpe = 0; if (typeof Camara.golpe === 'function') Camara.golpe(0.12 / CFG.camara.sacudida);
    const ult = this.ultimo = { tipo: 'remate', arma, n: 0, hueco: 1, t: Juego.t }; this.registro.push(ult); if (this.registro.length > 40) this.registro.shift();
    Eventos.emite('impacto', e, 1, (j.p.x + e.p.x * 2) / 3, (j.p.y + 0.9 + (e.p.y + Enemigos.alto(e)) * 2) / 3, (j.p.z + e.p.z * 2) / 3); Eventos.emite('golpe', j, 3, ult); Eventos.emite('remateAire', j, e);
  },
  // con la Y abajo tras el remate: al soltar, la clava contra el suelo; mantenida 0,35 s (0,2 con «Lanzador fácil» o el nodo), lanzador
  // aéreo, uno por salto. Si no se puede lanzar (gastado o una grande), la clava al llegar a ese tiempo
  _remateP(j, dt) {
    const p = this.remateP, e = p.e, RL = CFG.aereo.relanza; p.t += dt;
    if (!e.vivo || j.modo !== 'aire') { this.remateP = null; this._finAire(j); return; }
    const umbral = Opciones.lanzadorFacil ? 0.2 : Math.min(RL.mantener, HB().pulsaLanzador);
    if (Entrada.tiene('fuerte') && p.t < umbral - 1e-9) { e.lanzada = Math.max(e.lanzada, 0.2); e.v.y = 0; return; }
    this.remateP = null;
    if (Entrada.tiene('fuerte') && this.relanza < RL.veces && Enemigos.lanzable(e)) { this._lanzaAire(j, e); return; }
    this._clava(j, e, p.dano);
  },
  _clava(j, e, dano) {
    const R = CFG.aereo.remate; this._finAire(j);
    if (Enemigos.grande(e) && !(e.zozobra > 0)) return;              // a una grande sin volcar: el daño, sin bajarla
    e.lanzada = 0; e.cae = true; e.v.y = R.vy; j.v.y = Math.min(j.v.y, R.vega); this.clavada = { e, dano, t: 0 };
  },
  // al tocar el suelo la clavada, onda de 4 m con el 50 % del daño del remate a las demás
  _clavada(j, dt) {
    const c = this.clavada, e = c.e, R = CFG.aereo.remate; c.t += dt;
    if (c.t < 0.05 || e.vivo && e.cae && e.v.y < -1 && c.t < 2) return;
    this.clavada = null;
    const n = Enemigos.ondaArco(e.p.x, e.p.y, e.p.z, 0, R.onda, 360, (o, ux, uz) => { if (o === e) return false; const r = Enemigos.hiere(o, c.dano * R.ondaDano, ux * 6, 3, uz * 6, { tipo: 'remate', arma: Armas.de(1) }); return r !== 'nada'; });
    Eventos.emite('ondaArma', Armas.de(1), e.p.x, e.p.y, e.p.z, R.onda); if (n) j.sumaRacha('golpe');
  },
  _lanzaAire(j, e) {
    const RL = CFG.aereo.relanza, arma = Armas.de(1); this.relanza++; j.acabaPlaneo();
    Enemigos.lanza(e, RL.sube); j.v.y = RL.sube; j.gk = 1; this.aireN = 0; this.aireT = 0; this.tAire = 0; this.lanzada = e;
    const ult = this.ultimo = { tipo: 'lanzaAire', arma, n: 0, hueco: 1, t: Juego.t }; this.registro.push(ult); if (this.registro.length > 40) this.registro.shift();
    Eventos.emite('golpe', j, 3, ult); Eventos.emite('lanzador', e); Eventos.emite('lanzaAire', j, e);
  },
  // golpe fuerte en el aire sin lanzada cerca: picado con el arma abajo y onda al tocar el suelo (CFG.armas.aire.onda)
  _fuerteAire(j) {
    if (Combate.picando || j.modo !== 'aire') return; j.acabaPlaneo(); Combate.picando = Combate.picaArma = true; j.v.y = Math.min(j.v.y, -34);
    const ult = this.ultimo = { tipo: 'aireF', arma: Armas.de(1), n: 0, hueco: 1, t: Juego.t }; this.registro.push(ult); if (this.registro.length > 40) this.registro.shift();
    Eventos.emite('golpe', j, 3, ult); Eventos.emite('martillo', j);
  },
  // ---- golpe por la espalda (H5.2d, DISENO-H5-2 §11.6). Solo contra máquinas con percibe que no la han visto
  puedeEspalda(e, j = Jugador) {
    const S = CFG.espalda, m = j.modo;
    if (!e || !e.vivo || !e.percibe || e.jefe || e.zozobra || e.quieto && !e.rompeolas || e.pieza || e.retenida || e.entrada > 0 || e.alerta === 'combate' || !(e.ojo < 1)) return false;
    const dx = j.p.x - e.p.x, dz = j.p.z - e.p.z, h = Math.hypot(dx, dz), cy = e.p.y + Enemigos.alto(e);
    if (m === 'suelo') {
      const angulo = j.agacha ? S.agachada : S.angulo;
      return !j.agua && h <= S.dist && Math.abs(cy - j.p.y - j.alto * .5) <= (j.agacha ? S.altoAgachada : S.alto) &&
        Math.abs(anguloCorto(Math.atan2(dx, -dz) - e.rumbo)) >= PI - angulo * RAD / 2 - 1e-9 && this._vista(e,j);
    }
    if (m !== 'aire' && m !== 'bruma') return false;
    const sobre = j.p.y - cy; return j.v.y < 0 && h <= S.arribaDist && sobre >= S.arribaMin && sobre <= S.arribaMax && this._vista(e,j);
  },
  // la más cercana a la que se puede (una sola: la que lleva la marca)
  candidata(j = Jugador) {
    if (this.silencioso || this.remate || this.golpe || this.seq && this.tUlt - this.cada <= CFG.combo.rompe) return null;
    let m = null, n = 1e9;
    for (const e of Enemigos.lista) { if (!e.percibe || !e.vivo || !(e.dist < 12)) continue; if (e.dist < n && this.puedeEspalda(e, j)) { n = e.dist; m = e; } }
    return m;
  },
  espalda(j, e) {
    const S = CFG.espalda, arriba = j.modo !== 'suelo', arma = Armas.de(0);
    this.cancela(); this.seq = ''; this.nX = this.nY = 0; this.cambio = false;
    this.silencioso = { e, t: 0, arriba, agachada: j.agacha, hecho: false }; e.retenida = true; e.v.x = e.v.y = e.v.z = 0;
    j.rumbo = Math.atan2(e.p.x - j.p.x, -(e.p.z - j.p.z));
    this.tUlt = 0; this.cada = S.fin; Combate.tGolpe = 0; Combate.toque = 0;
    const ult = this.ultimo = { tipo: arriba ? 'espaldaAire' : 'espalda', arma, n: 0, hueco: 0, t: Juego.t }; this.registro.push(ult); if (this.registro.length > 40) this.registro.shift();
    Eventos.emite('golpe', j, 1, ult);
  },
  // cada paso mientras dura (desde Combate.paso). Devuelve true mientras mueve a Vega (hasta el contacto)
  pasoSilencio(j, dt) {
    const s = this.silencioso, e = s.e, S = CFG.espalda; s.t += dt;
    if (s.hecho) { if (s.t >= S.fin - 1e-9) this.silencioso = null; return false; }
    if (!e.vivo || j.modo === 'nado' || j.vida <= 0) { e.retenida = false; this.silencioso = null; return false; }
    const a = s.agachada ? j.rumbo : e.rumbo;
    const fx = Math.sin(a), fz = -Math.cos(a), cy = e.p.y + Enemigos.alto(e);
    // entrada: se pega detrás (o encima) con Jugador.mueve, así que no atraviesa nada; si choca, se queda donde llega
    const dd = Math.max(S.acerca, e.C.radio + CFG.cuerpo.radio + 0.1), tx = s.arriba ? e.p.x : e.p.x - fx * dd, tz = s.arriba ? e.p.z : e.p.z - fz * dd;
    const ty = s.arriba ? cy + e.C.radio + 0.2 : j.p.y, queda = Math.max(S.entra - s.t + dt, dt);
    if (s.t <= S.entra + 1e-9 && (s.arriba || Mundo.suelo(tx,tz,j.p.y+.2) >= j.p.y-.25)) { j.v.x = (tx - j.p.x) / queda; j.v.z = (tz - j.p.z) / queda; j.v.y = s.arriba ? (ty - j.p.y) / queda : 0; j.mueve(dt); }
    j.v.x = j.v.y = j.v.z = 0;
    j.rumbo = haciaAngulo(j.rumbo, Math.atan2(e.p.x - j.p.x, -(e.p.z - j.p.z)), 30 * dt);
    if (s.t >= S.contacto - 1e-9) { s.hecho = true; if (this._vista(e,j)) this._silencio(j, e); else e.retenida = false; if (s.arriba) j.v.y = 3; }
    return true;
  },
  _silencio(j, e) {
    const S = CFG.espalda; e.retenida = false; Juego.pausaImpacto(S.pausa);
    Eventos.emite('espalda', e);
    if (e.rompeolas) return;
    let xp = 0;
    if (!Enemigos.grande(e)) xp = Enemigos.silencio(e);
    else {
      // las grandes: el 60 % de su vida máxima y zozobran; solo la alcanzada entra en combate
      Sigilo.visto(e, false, true);
      const r = Enemigos.hiere(e, (e.vidaMax || e.C.vida) * S.grandes, 0, 0, 0, { silencio: true, remate: true, tipo: 'espalda', arma: this.ultimo ? this.ultimo.arma : 'patadas' });
      if (r === 'da') Enemigos.escora(e, e.escoraMax);
    }
    j.daMarea(S.marea); j.sumaRacha('golpe');
    // las que tienen línea de vista a la que cae, a menos de 15 m, sospechan (§9.21)
    for (const b of Enemigos.lista) if (b !== e && b.vivo && b.percibe && !b.novata && b.alerta !== 'combate' && Math.hypot(b.p.x - e.p.x, b.p.y - e.p.y, b.p.z - e.p.z) < CFG.sigilo.testigo && Sigilo.testigo(b, e)) Sigilo.sospecha(b, e.p, S.testigo);
    if (!Enemigos.grande(e)) Eventos.emite('avisa', 'Golpe silencioso', (xp ? '+' + xp + ' XP · ' : '') + '+' + S.marea + ' de Marea');
  },
  _avanza(j, dt) { const a = this.avance; if (a.carga) ArmasH56.arrastra(j,a,dt); j.v.x = a.fx * a.v; j.v.z = a.fz * a.v; if ((a.t -= dt) <= 1e-9) { this.avance = null; const k = a.para ? 0 : 0.25; j.v.x *= k; j.v.z *= k; } },
};
