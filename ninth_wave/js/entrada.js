// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · entrada única: teclado, ratón, mando y pruebas pasan por aquí. Se usa event.code (vale para cualquier teclado).
// Las teclas salen de Opciones.teclas (se pueden cambiar); los botones del ratón son teclas «Raton0»…; los del mando, de «Mando0» a «Mando16».
'use strict';
const RATON = ['Raton0', 'Raton1', 'Raton2', 'Raton3', 'Raton4'];
const MANDO = Array.from({ length: 17 }, (_, i) => 'Mando' + i);
// RT/R2 espera el acorde con LB/L1 en Mando._juega.
const BOTON_SURTIDOR = 7;
// R3 (11) y la cruceta arriba (12) fijan o sueltan una máquina. L3 (10) es Esprint; en el aire, Mando._juega lo convierte en el
// planeo (pulsar y pulsar) o, con LB, en la Bruma. RB (5) no está aquí: allí es el desvío o, con LB, el tiempo bala
const MANDO_ACCION = { 0: 'salto', 1: 'esquiva', 2: 'golpe', 3: 'fuerte', 6: 'picado', 10: 'esprint', 11: 'haz', 8: 'mapa', 9: 'pausa', 12: 'haz', 14: 'vista', 15: 'intercambia' };
const Entrada = {
  teclas: Object.create(null),
  dx: 0, dy: 0,                 // ratón acumulado desde el último fotograma
  cx: 0, cy: 0,                 // giro de cámara del mando acumulado (rad)
  eje: { x: 0, y: 0, m: 0 },    // palanca izquierda sin zona muerta: x a la derecha, y hacia delante, m (0-1) cuánto se empuja
  l3: false,                   // L3 se pulsa una vez y se apaga al parar o al aterrizar
  acorde: 0,                    // Segundos de simulación para completar la Rompiente
  surtidorMando: false,            // Tras el margen del acorde, dispara mientras siga pulsado
  gatillo: { rt: 0, lt: 0 }, consumidas: new Set(),
  consume(...acciones) {
    for (const a of acciones) {
      this.pulsos[a] = false;
      if (this.pulsada[a]) this.consumidas.add(a);
    }
    this.acorde = 0; this.surtidorMando = this.l3 = false;
  },
  tAbajo: -1, sinRueda: false,
  tLB: -1,                      // segundos con LB abajo (solo dibujo: el rombo de poderes); −1, suelto
  tRueda: 0,                    // último giro de rueda que contó (ms, reloj de la página)
  sinRaton: 99,                 // segundos desde el último movimiento de cámara
  pulsos: Object.create(null),  // flancos pendientes de usar por la simulación
  bloqueada: false,             // menú o pausa: no llega nada al juego
  dispositivo: 'teclado',       // 'teclado' o 'mando': qué enseñan las ayudas
  mapa: Object.create(null),
  pulsada: Object.create(null), // acción → nº de teclas que la mantienen
  rehace() {
    const m = this.mapa = Object.create(null), T = Opciones.teclas;
    for (const a in T) for (const c of T[a]) if (c) m[c] = a;
    for (const i in MANDO_ACCION) m[MANDO[i]] = MANDO_ACCION[i];
    this.suelta();
  },
  tecla(codigo, abajo) {
    if (!!this.teclas[codigo] === abajo) return;
    this.teclas[codigo] = abajo;
    if (codigo === 'Mando13') {
      if (abajo) this.tAbajo = !this.bloqueada && this._vale('moto') ? 0 : -1;
      else {
        // sin armas para la rueda (o en la rueda cerrada), un toque largo también pide la moto
        if (this.tAbajo >= 0 && (this.tAbajo < CFG.mando.toqueCruceta || this.sinRueda)) this.pulsa('moto');
        this.sinRueda = false;
        this.tAbajo = -1; RuedaArmas.cierra(true);
      }
      return;
    }
    if (codigo === 'Mando10' && abajo && !this.bloqueada && this._vale('esprint')) this.l3 = true;
    else if (abajo && Opciones.esprintAlterna && this.mapa[codigo] === 'esprint' && !this.bloqueada && this._vale('esprint')) this.l3 = !this.l3;   // «Esprint por pulsación» con teclado
    if (codigo === 'Tab' && abajo && !this.bloqueada) this.pulsos.cambiaFija = this.teclas.ShiftLeft || this.teclas.ShiftRight ? -1 : 1;   // Tab: otra fijada (con Mayús, a la izquierda)
    const a = this.mapa[codigo];
    if (!a) return;
    this.pulsada[a] = Math.max(0, (this.pulsada[a] || 0) + (abajo ? 1 : -1));
    if (!this.pulsada[a]) this.consumidas.delete(a);
    if (abajo) this.pulsa(a);
  },
  pulsa(a) {
    if (this.bloqueada) { if (a === 'moto' && Juego.estado === 'derrota') Juego.pideMoto = true; return; }
    if (!Poderes.tiene(a)) {
      if (this.pulsada[a]) this.consumidas.add(a);
      if (a === 'surtidor') this.surtidorMando = false;
      if (!Juego.escena && !Guion.fase && Jugador.modo !== 'moto') Eventos.emite('poderPendiente', PODERES.get(a));
      return;
    }
    this.pulsos[a] = true;
  },
  boton(n, abajo) { if (RATON[n]) this.tecla(RATON[n], abajo); },
  raton(dx, dy) { if (this.bloqueada) return; this.dx += dx; this.dy += dy; if (dx || dy) this.sinRaton = 0; },
  // El botón del Surtidor espera un poco a LB: si no llega, enciende el Surtidor. Cuenta en pasos de simulación, como todo lo que cambia el estado
  paso(dt) { if (this.acorde > 0 && (this.acorde -= dt) <= 1e-9) { this.acorde = 0; this.surtidorMando = true; this.pulsa('surtidor'); } },
  // la rueda del ratón no es una tecla: cada giro es un pulso (abajo y arriba seguidos), como mucho uno cada CFG.mando.rueda s
  rueda(dy) { const t = performance.now(); if (!dy || t - this.tRueda < CFG.mando.rueda * 1000) return false; this.tRueda = t; const c = dy > 0 ? 'RuedaAbajo' : 'RuedaArriba'; this.tecla(c, true); this.tecla(c, false); return true; },
  cruceta(dt) {
    if (this.tAbajo < 0 || this.tAbajo >= CFG.mando.toqueCruceta) return;
    this.tAbajo += dt;
    if (this.tAbajo + 1e-9 >= CFG.mando.toqueCruceta) {
      this.tAbajo = CFG.mando.toqueCruceta; this.pulsa('rueda');
      if (this.usa('rueda')) { RuedaArmas.abre(); this.sinRueda = !RuedaArmas.abierta && Jugador.modo !== 'moto'; }
    }
  },
  suelta() {
    this.consumidas.clear(); this.gatillo.rt = this.gatillo.lt = 0;
    this.tAbajo = -1; this.sinRueda = false; RuedaArmas.cierra(false);
    this.teclas = Object.create(null); this.pulsada = Object.create(null); this.pulsos = Object.create(null);
    this.l3 = false; this.dx = this.dy = this.cx = this.cy = this.acorde = 0; this.eje.x = this.eje.y = this.eje.m = 0; this.surtidorMando = false; this.tLB = -1; this.tRueda = 0;
    if (typeof Jugador !== 'undefined' && Jugador.pul?.alSoltar) Jugador.pul.alSoltar = false;  // la pausa no cuenta como un toque
    if (typeof Mando !== 'undefined') Mando.suelta();
    if (typeof Combos !== 'undefined') Combos.cancela();     // la Y o el Surtidor mantenidos no pueden soltar nada al volver (pausa, menús, escenas)
  },
  // al empezar (Guion) vale todo lo de moverse; los poderes y la moto, desde la primera misión
  // con la rueda de armas abierta, Saltar no vale (ni salto ni ola; prueba del 2026-12-21)
  _vale(a) { return !this.consumidas.has(a) && Poderes.tiene(a) && !(a === 'salto' && RuedaArmas.abierta) && !Juego.escena && (!Guion.fase || Guion.deja.has(a)); },
  tiene(a) { return !this.bloqueada && (a === 'esprint' ? this.l3 || this.pulsada[a] > (this.teclas.Mando10 ? 1 : 0) : this.pulsada[a] > 0 || a === 'surtidor' && this.surtidorMando) && this._vale(a); },
  usa(a) { if (!this.pulsos[a]) return false; if (!this._vale(a)) { this.pulsos[a] = false; return false; } this.pulsos[a] = false; return true; },
  // −1 a 1: las teclas mandan; si no hay ninguna, la palanca
  lado() { const t = (this.tiene('derecha') ? 1 : 0) - (this.tiene('izquierda') ? 1 : 0); return t || (this.bloqueada || !this._vale('derecha') ? 0 : this.eje.x); },
};
