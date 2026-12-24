// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · mando estándar (Gamepad API). Se lee una vez por fotograma, antes de la simulación, también en menús y pausa,
// y todo entra por Entrada como si fueran teclas («Mando0»…) y ejes. La conexión se nota leyendo: así el mando falso de
// las pruebas (?prueba=1, PRUEBA.mando) va por el mismo camino. Bucle caliente: sin new, sin listas nuevas y sin cierres.
'use strict';
const Mando = {
  b: new Uint8Array(17),       // botón pulsado (gatillos con histéresis)
  viejo: new Uint8Array(17),   // pulsado antes de abrirse algo: no cuenta hasta que se suelta
  ej: new Float32Array(4),
  indice: -1, id: '', raro: false, tTope: 0,
  dir: 0, tRep: 0, palanca: 0, pViejo: 0, cViejo: 0, // menús: dirección mantenida (12-15), repetición y la que da la palanca
  vK: 0, vEv: '', vMs: 0, vF: 0, vS: 0, tVib: 0, vibraciones: [],
  PS: /054c|playstation|dualshock|dualsense|wireless controller/i,

  empieza() {
    const v = (ev, ms, f, s) => () => this.vibra(ev, ms, f, s);
    Eventos.cuando('desvio', v('desvio', 75, 0.75, 0.28));
    Eventos.cuando('herida', () => { const k = Opciones.danio === 0 ? 0.5 : 1; this.vibra('herida', 180, 0.3 * k, 0.8 * k); });
    Eventos.cuando('visto', e => { if (e.dist <= CFG.sigilo.dibuja) { this.vibra('visto',40,.3,0); this.segundoTic = .12; } });
    Eventos.cuando('remateImpacto', v('remate', 185, .8, .95));
    Eventos.cuando('espalda', v('espalda',60,.2,0));
    Eventos.cuando('impacto', v('golpe', 60, 0.4, 0.2)); Eventos.cuando('limpia', v('limpia', 70, 0.5, 0)); Eventos.cuando('justa', v('justa', 90, 0.6, 0));
    Eventos.cuando('fija', e => { if (e) this.vibra('fija', 40, 0.15, 0.3); });
    Eventos.cuando('golpe', (j, n, u) => { if (u && u.tipo !== 'ligero' && u.tipo !== 'espalda' && u.tipo !== 'espaldaAire') this.vibra('fuerte', 90, 0.5, 0.4); }); Eventos.cuando('chorroDa', v('chorro', 30, 0.15, 0)); Eventos.cuando('fija', v('fija', 40, 0, 0.3));
    // avisos que vienen cerca (a menos de 25 m): blanco, un toque fino y corto; rojo, un golpe grave y largo. Cortar un blanco, seco
    Eventos.cuando('amenaza', e => { if ((e.dist || 0) < 25) { if (e.ataque ? !e.rojo : e.corta) this.vibra('avisoBlanco', 50, 0.35, 0); else this.vibra('avisoRojo', 160, 0, 0.55); } }); Eventos.cuando('corta', v('corta', 70, 0.3, 0.5));
    Eventos.cuando('ondazo', v('aterriza', 120, 0.2, 0.6)); Eventos.cuando('rompiente', v('rompiente', 500, 0.6, 0.6));
    Eventos.cuando('pantalla', n => { if (n === 'derrota') this.vibra('derrota', 250, 0.2, 1, true); else if (n !== 'juego') this.calla(); });
    // los eventos solo adelantan la lectura: la conexión se decide en lee()
    addEventListener('gamepadconnected', () => this.lee(0)); addEventListener('gamepaddisconnected', () => this.lee(0));
  },
  tipo() { return Opciones.botones !== 'auto' ? Opciones.botones : this.PS.test(this.id) ? 'ps' : 'xbox'; },
  conectado() { return this.indice >= 0; },
  suelta() { for (let i = 0; i < 17; i++) if (this.b[i]) this.viejo[i] = 1; this.tTope = 0; },
  _toca(g) { const B = g.buttons; for (let i = 0; i < B.length && i < 17; i++) if (B[i].pressed || B[i].value > 0.5) return true; const A = g.axes; for (let i = 0; i < A.length && i < 4; i++) if (A[i] > 0.5 || A[i] < -0.5) return true; return false; },

  // De aquí en adelante los índices son lógicos, también al conectar y en los menús.
  _boton(B, i) { return B[this.cruzadas && (i === 10 || i === 11) ? 21 - i : i]; },
  lee(dt) {
    if (this.segundoTic > 0 && (this.segundoTic -= dt) <= 0) this.vibra('visto',40,.3,0);
    if (this.tVib > 0) this.tVib -= dt;
    const l = navigator.getGamepads ? navigator.getGamepads() : null;
    let g = null;
    if (l) for (let i = 0; i < l.length; i++) {
      const q = l[i]; if (!q || !q.connected) continue;
      if (q.mapping !== 'standard') { if (!this.raro) { this.raro = true; Interfaz.avisoMando(TM.raro, 6); } continue; }
      if (q.index === this.indice) { if (!g) g = q; }
      else if (this.indice < 0 || this._toca(q)) { if (this.indice >= 0) this._suelta(); this._conecta(q); g = q; }
    }
    if (!g) { if (this.indice >= 0) this._desconecta(); return; }
    if (dt <= 0) return;
    // Lee LB antes de B, X e Y aunque lleguen juntos en el mismo fotograma.
    const B = g.buttons, C = CFG.mando, juego = Juego.estado === 'jugando' && !Interfaz.pila.length && !Controles.espera;
    if (this.cruzadas !== Opciones.intercambiarL3) {
      this.cruzadas = Opciones.intercambiarL3;
      for (let i = 10; i <= 11; i++) {
        if (this.b[i] && !this.viejo[i]) Entrada.tecla(MANDO[i], false);
        const q = this._boton(B, i);
        this.b[i] = this.viejo[i] = q && (q.pressed || q.value > .5) ? 1 : 0;
      }
    }
    for (let k = 0; k < 17; k++) {
      const i = k === 1 ? 4 : k === 4 ? 1 : k;
      const q = this._boton(B, i), v = q ? q.value ?? Number(q.pressed) : 0;
      if (i === 6 || i === 7) Entrada.gatillo[i === 7 ? 'rt' : 'lt'] = juego && !this.viejo[i] ? limita(v, 0, 1) : 0;
      const p = !q ? false : i === 6 || i === 7 ? (this.b[i] ? v >= C.gatilloNo : v >= C.gatilloSi) : q.pressed || v > 0.5;
      if (p === !!this.b[i]) continue;
      this.b[i] = p ? 1 : 0;
      if (!p) {
        if (i >= 12 && i < 16) this.cViejo &= ~(1 << (i - 12));
        if (i === 4) Entrada.tLB = -1;
        if (i === BOTON_SURTIDOR) {
          // Un toque corto puede terminar antes de que venza el margen de la Rompiente.
          if (Entrada.acorde > 0 && Jugador.modo !== 'moto') Entrada.pulsa('surtidor');
          Entrada.acorde = 0; Entrada.surtidorMando = false;
        }
        if (this.viejo[i]) this.viejo[i] = 0; else Entrada.tecla(MANDO[i], false);
        continue;
      }
      if (i === 16) { this.viejo[i] = 1; continue; }        // el botón del sistema
      Interfaz.dispositivo('mando');
      if (juego) this._juega(i); else { this.viejo[i] = 1; if (i === 13 && Juego.estado === 'derrota') Juego.pideMoto = true; Interfaz.botonMenu(i); }
    }
    // palancas: zona muerta radial
    const A = g.axes; for (let i = 0; i < 4; i++) this.ej[i] = i < A.length ? A[i] : 0;
    const z = Opciones.zonaMuerta / 100, E = Entrada, e = E.eje;
    let r = Math.hypot(this.ej[0], this.ej[1]), m = r <= z ? 0 : Math.min(1, (r - z) / (C.borde - z));
    const r2 = Math.hypot(this.ej[2], this.ej[3]), m2 = r2 <= z ? 0 : Math.min(1, (r2 - z) / (C.borde - z));
    if (r > 0.5 || r2 > 0.5) Interfaz.dispositivo('mando');
    if (juego && !E.bloqueada) {
      if (m > 0) { e.x = this.ej[0] / r * m; e.y = -this.ej[1] / r * m; e.m = m; } else e.x = e.y = e.m = 0;
      E.cruceta(dt);
      if (RuedaArmas.abierta) { RuedaArmas.apunta(this.ej[2],this.ej[3],m2); this.tTope = 0; }
      else {
        this.tTope = m2 >= 1 ? this.tTope + dt : 0;
        const fija = Combos.fijada && Combos.fijada.vivo, x2 = this.ej[2], F = CFG.aereo.fijar;
        if (Math.abs(x2) < F.rearma) this.flickArmado = true; else if (fija && this.flickArmado && Math.abs(x2) > F.flick) { this.flickArmado = false; Combos.cambia(Jugador, Math.sign(x2)); }   // un golpe, un cambio (DISENO-AIRE §6.3)
        if (m2 > 0) {
          const k = m2 * m2 / r2, s = Opciones.sensMando * RAD * dt, tope = 1 + (C.topeK - 1) * limita((this.tTope - C.topeEspera) / C.topeSube, 0, 1);
          if (!fija) E.cx += this.ej[2] * k * C.giroH * s * tope; E.cy += this.ej[3] * k * C.giroV * s * (Opciones.invertirMando ? -1 : 1); E.sinRaton = 0;
        }
      }
    } else {
      e.x = e.y = e.m = 0; this.tTope = 0;
      if (!Controles.espera) {
        const mapa = m2 > 0 && Destinos.activa();
        if (mapa) Destinos.palanca(this.ej[2]*m2*m2/r2, this.ej[3]*m2*m2/r2, dt);
        this._menu(dt, !mapa && m2 > 0 ? this.ej[3] * m2 / r2 : 0);
      }
    }
    if (this.vK && this.tVib <= 0) this._vibraYa();
    if (this.b[4] && !this.viejo[4] && juego && Jugador.modo !== 'moto') Entrada.tLB = Math.max(0, Entrada.tLB) + dt; else Entrada.tLB = -1;
  },
  // un botón en pleno juego
  _juega(i) {
    const E = Entrada;
    // LB + cruceta arriba: beber, también en la moto. Sin LB, la cruceta arriba sigue fijando
    if (i === 12 && this.b[4] && !RuedaArmas.abierta) { this.viejo[i] = 1; E.pulsa('beber'); return; }
    if (Jugador.modo === 'moto') {
      // Los gatillos siguen dando gas y freno. LB no arma poderes ni deja un acorde al bajar.
      if (i === 4 || i === 2 || i === 3 || i === 5) { this.viejo[i] = 1; return; }
      if (i === 6 || i === 7) { E.tecla(MANDO[i], true); return; }
    }
    if (RuedaArmas.boton(i)) { this.viejo[i] = 1; return; }
    // LB: los poderes mientras está abajo. Surtidor con LB en menos de CFG.mando.acorde: Rompiente; si LB llega con el Surtidor ya en
    // marcha, el Surtidor se para y no sale nada hasta soltar el botón (docs/DISENO-H5-2.md §9.64)
    const lb = this.b[4] && !this.viejo[4];
    if (i === 4) { E.tecla(MANDO[4], true); E.tLB = 0; if (E.acorde > 0) { E.acorde = 0; E.pulsa('rompiente'); } else if (E.surtidorMando) { E.surtidorMando = false; } return; }
    if (i === BOTON_SURTIDOR) { E.tecla(MANDO[i], true); if (lb) E.pulsa('rompiente'); else E.acorde = CFG.mando.acorde; return; }
    if (i === 2 && (Juego.escena || Guion.fase)) { this.viejo[i] = 1; if ((Juego.escena ? Escenas.activa ? Escenas.t : Misiones.t : Guion.total) >= CFG.mando.escena) Interfaz.saltaEscena(); return; }
    // con LB abajo, X y Y lanzan el poder; su suelta no llega a los golpes
    // RB/R1 desvía en cualquier sitio. LB + B también desvía.
    if (lb && i === 1) { this.viejo[i] = 1; E.pulsa('desvio'); return; }
    if (!lb && i === 5) { this.viejo[i] = 1; E.pulsa('desvio'); return; }
    // L3 (Raül, 2026-12-22: «que planee con L3 y fije a los enemigos con R3»): en el aire, planeo de pulsar y pulsar, y con LB
    // abajo, la Bruma (peleando no hay Bruma: planea igual). En lo demás sigue siendo Esprint. Lo pulsado en el suelo no planea
    if (i === 10 && (Jugador.modo === 'aire' || Jugador.modo === 'bruma')) {
      this.viejo[i] = 1; E.pulsa(lb && !Jugador.saltoCombate ? 'bruma' : 'planeo'); return;
    }
    if (lb && i === 5) { this.viejo[i] = 1; E.pulsa('tiempoBala'); return; }
    if (lb && (i === 2 || i === 3)) { this.viejo[i] = 1; E.pulsa(i === 2 ? 'remolino' : 'geiser'); return; }
    E.tecla(MANDO[i], true); Interfaz.tecla(MANDO[i], true);
  },
  // menús: cruceta o palanca izquierda (con repetición) y palanca derecha para desplazar
  _menu(dt, dy) {
    const C = CFG.mando, x = this.ej[0], y = this.ej[1];
    let p = this.palanca;
    if (p === 12 && y > -C.gatilloNo || p === 13 && y < C.gatilloNo || p === 14 && x > -C.gatilloNo || p === 15 && x < C.gatilloNo) p = 0;
    if (!p) { const ax = Math.abs(x), ay = Math.abs(y); if (Math.max(ax, ay) >= C.gatilloSi) p = ay >= ax ? (y < 0 ? 12 : 13) : (x < 0 ? 14 : 15); }
    this.palanca = p;
    if (this.pViejo) { if (Math.max(Math.abs(x), Math.abs(y)) < C.gatilloNo) this.pViejo = 0; else this.palanca = p = 0; }
    const v = i => this.b[i] && !(this.cViejo >> (i - 12) & 1), d = v(12) ? 12 : v(13) ? 13 : v(14) ? 14 : v(15) ? 15 : p;
    if (d !== this.dir) { this.dir = d; this.tRep = C.repite; if (d) Interfaz.mueve(d); }
    else if (d && (this.tRep -= dt) <= 0) { this.tRep = C.repiteCada; Interfaz.mueve(d); }
    if (dy) Interfaz.desplaza(dy * C.desplaza * dt);
  },
  _conecta(g) {
    this.cruzadas = Opciones.intercambiarL3; this.indice = g.index; this.id = g.id || '';
    const B = g.buttons; for (let i = 0; i < 17; i++) { const q = this._boton(B, i); this.b[i] = this.viejo[i] = q && (q.pressed || q.value > 0.5) ? 1 : 0; }
    const A = g.axes || []; this.pViejo = Math.max(Math.abs(A[0] || 0), Math.abs(A[1] || 0)) >= CFG.mando.gatilloNo ? 1 : 0;
    this.cViejo = 0; for (let i = 12; i < 16; i++) if (this.b[i]) this.cViejo |= 1 << (i - 12);   // como los botones: hasta que vuelva al centro
    Interfaz.mando(true);
  },
  _suelta() { Entrada.gatillo.rt = Entrada.gatillo.lt = 0; Entrada.tAbajo = -1; RuedaArmas.cierra(false); for (let i = 0; i < 17; i++) { if (this.b[i] && !this.viejo[i]) Entrada.tecla(MANDO[i], false); this.b[i] = this.viejo[i] = 0; } const e = Entrada.eje; e.x = e.y = e.m = 0; Entrada.acorde = 0; Entrada.l3 = false; Entrada.surtidorMando = false; Entrada.tLB = -1; this.dir = this.palanca = 0; },
  _desconecta() { this._suelta(); this.indice = -1; this.calla(); Interfaz.mando(false); },

  // ---- vibración: solo jugando, una cada 0,1 s como mucho y gana la más fuerte
  puede() { const g = this._pad(); return !!(g && g.vibrationActuator && g.vibrationActuator.playEffect); },
  _pad() { if (this.indice < 0 || !navigator.getGamepads) return null; const l = navigator.getGamepads(); for (let i = 0; i < l.length; i++) if (l[i] && l[i].index === this.indice) return l[i]; return null; },
  flickArmado: true,
  vibra(ev, ms, f, s, aun) {
    if (!Opciones.vibracion || this.indice < 0 || !aun && (Juego.estado !== 'jugando' || Juego.escena || Guion.fase)) return;
    if (this.vK && this.vF + this.vS >= f + s) return;
    this.vK = 1; this.vEv = ev; this.vMs = ms; this.vF = f; this.vS = s; if (aun) this._vibraYa();
  },
  _vibraYa() {
    this.vK = 0; this.tVib = CFG.mando.vibraHueco; if (!this.puede()) return;
    if (Juego.pruebas) { if (this.vibraciones.length < 60) this.vibraciones.push([this.vEv, this.vMs, this.vF, this.vS]); return; }
    try { this._pad().vibrationActuator.playEffect('dual-rumble', { duration: this.vMs, weakMagnitude: this.vF, strongMagnitude: this.vS }); } catch (e) { /* el navegador no quiere: no pasa nada */ }
  },
  calla() { this.segundoTic = this.vK = 0; if (Juego.pruebas || !this.puede()) return; const a = this._pad().vibrationActuator; try { if (a.reset) a.reset(); } catch (e) { /* nada */ } },
  prueba() { if (!Opciones.vibracion || !this.puede()) return; this.vEv = 'prueba'; this.vMs = 120; this.vF = 0.5; this.vS = 0; this._vibraYa(); },
};
