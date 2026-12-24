// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · utilidades sin estado: azar con semilla, suavizados y ángulos.
'use strict';
const PI = Math.PI, TAU = PI * 2, RAD = PI / 180, GRA = 180 / PI;
const limita = (v, a, b) => v < a ? a : v > b ? b : v;
const mezcla = (a, b, t) => a + (b - a) * t;
const tramo = (v, a, b) => limita((v - a) / (b - a), 0, 1);
const suave = (v, a, b) => { const t = tramo(v, a, b); return t * t * (3 - 2 * t); };
// acerca v a b con constante de tiempo tau, igual a cualquier ritmo de dibujo
const tiende = (v, b, tau, dt) => b + (v - b) * Math.exp(-dt / tau);
const haciaValor = (v, b, paso) => v < b ? Math.min(b, v + paso) : Math.max(b, v - paso);
const anguloCorto = a => { a = (a + PI) % TAU; return a < 0 ? a + PI : a - PI; };
const haciaAngulo = (a, b, paso) => { const d = anguloCorto(b - a); return Math.abs(d) <= paso ? b : a + Math.sign(d) * paso; };

// Azar con semilla (mulberry32). Nunca Math.random: la ciudad y las pruebas tienen que repetirse.
function azar(semilla) {
  let a = semilla >>> 0;
  const r = () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  r.entre = (x, y) => x + (y - x) * r();
  r.entero = (x, y) => Math.floor(x + (y - x + 1) * r());
  r.de = lista => lista[Math.floor(r() * lista.length)];
  r.si = p => r() < p;
  r.estado = () => a;
  return r;
}

// Avisos entre sistemas (sonido, partículas, interfaz, misiones…) sin que se conozcan.
const Eventos = {
  oyentes: {},
  cuando(nombre, f) { (this.oyentes[nombre] = this.oyentes[nombre] || []).push(f); },
  emite(nombre, a, b, c, d, e, f, g) { const l = this.oyentes[nombre]; if (l) for (let i = 0; i < l.length; i++) l[i](a, b, c, d, e, f, g); },
};
