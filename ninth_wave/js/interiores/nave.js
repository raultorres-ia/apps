// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Cada grado se inicia en el círculo. Bonanza sigue usando las tres fases de E3.
'use strict';
const NaveEnsayos = {
  id: 'nave', nombre: 'Nave de Ensayos', tipo: 'fijo', icono: 'engranaje',
  puerta: { x: -320, y: 0.15, z: -33.4, rumbo: 0, ancho: 3.2, alto: 4.2, modo: 'anda' },
  entrada: { x: 0, y: 0.05, z: 15, rumbo: 0 }, salida: { x: 0, y: 0, z: 19.8, ancho: 3.2, alto: 4.2 },
  libre: { x0: -20, y0: 0, z0: -20, x1: 20, y1: 12, z1: 20 },
  sinOla: true, sinBruma: true, abre: p => p.hechas.includes('m4'), progreso: p => p.ensayos + '/5',
  luz: p => Math.abs(p.x) < 14 ? 0.8 : 0.42,
  luzPrincipal: { dir: [-0.3, 1, 0.2], color: '#eafcff', ambiente: '#8e9ba8', niebla: ['#142335', 60] },
  grados: [
    [2, 'boya', 'boya', 'raya'],
    [4, 'cizalla', 'raya', 'boya'],
    [6, 'ancla', 'cizalla', 'boya', 'raya'],
    [8, 'cizalla', 'cizalla', 'raya', 'boya', 'boya'],
    [10, 'ancla', 'cizalla', 'cizalla', 'raya', 'boya', 'raya'],
  ],
  sitios: [[0,-10],[-10,-6],[10,-6],[-12,6],[12,6],[0,13]],
  monta(K) {
    const c = SalasH56.caja;
    for (const x of [-10,10]) K.luz(x, 10.8, 0, '#d3ecff', 24, 1.6);
    SalasH56.recinto(K, 20, 20, 12, '#72869a', '#40536a');
    // gimnasio de ensayos (v20261223z10): bancos, taquillas, estandartes y cajones junto a las paredes laterales, sin choque
    { const M = SalasH56.M, c = SalasH56.caja;
      for (const s of [-1, 1]) for (const z of [-13, -5, 3, 11]) {
        M.banco(K, s * 18.7, 0, z, 2.6, PI / 2, '#7a6248');
        if (z % 2) for (let i = 0; i < 3; i++) { c(K, s * 19.4, 0, z + 2.6 + i * 0.62, 0.5, 1.9, 0.58, i % 2 ? '#51677f' : '#5d748c', -1); c(K, s * 19.12, 1.2, z + 2.6 + i * 0.62, 0.03, 0.3, 0.3, '#2c3a4a', -1); }
        M.tela(K, s * 19.7, 4.2, z + 1.3, 1.4, 3.2, PI / 2, z === 3 ? '#35e0c2' : '#e9dcc3');
      }
      for (const s of [-1, 1]) { M.cajon(K, s * 17.6, 0, -18.6, 0.9, '#6f5a44'); M.cajon(K, s * 16.6, 0, -18.8, 0.7, '#6f5a44'); M.barril(K, s * 18.6, 0, -18.4, 0.36, 0.95, '#4f5f70'); M.farol(K, s * 18.9, 0, 17.6, '#bfe8ff', 1.7); }
    }
    for (let k = -16; k <= 16; k += 4) {
      c(K, k, 0.008, 0, 0.03, 0.01, 40, '#748799');
      c(K, 0, 0.009, k, 40, 0.01, 0.03, '#748799');
      c(K, k, 11.6, 0, 0.46, 0.4, 40, '#223949', 1);
      for (const s of [-1,1]) {
        c(K, s*19.86, 0, k, 0.26, 12, 0.5, '#d1dce3', 1);
        c(K, k, 7, s*19.92, 3.6, 0.24, 0.12, '#ff5464', -1, EST.LUZ, 1.8);
      }
    }
    for (const s of [-1,1]) {
      c(K, s*10, 11.45, 0, 0.6, 0.15, 34, '#d5feff', -1, EST.LUZ, 2);
    }
    K.perla(0, -17, 1, -17);
    this.grado = 0; this.indica();
    K.circulo('ensayo', 0, 0, 0, 3, () => this.empieza());
  },
  indica() {
    const q = Guardado.partida;
    SalasH56.objetivo(this.grado ? 'Grado ' + this.grado + ' de 5 · ' + TL.quedan(this.quedan) :
      q.ensayos < 5 ? 'Entra en el círculo central para el grado ' + (q.ensayos+1) :
      q.encargos.includes('e3') ? 'Nave de Ensayos · Cinco grados superados' : 'Sal de la Nave y busca a Bonanza en el Astillero');
  },
  empieza() {
    const n = Guardado.partida.ensayos;
    if (this.grado || n >= this.grados.length || Interiores.actual !== this) return;
    this.grado = n+1;
    const g = this.grados[n];
    for (let i = 1; i < g.length; i++) {
      const tipo = g[i], [x,z] = this.sitios[i-1];
      Enemigos.nuevo(tipo, x, tipo === 'boya' ? 2.4 : tipo === 'raya' ? 1.7 : 0, z,
        { rango: g[0], zona: 44, veterana: n >= 3 && i === 2 });
    }
    this.quedan = Enemigos.vivos(); this.indica();
    Eventos.emite('avisa', 'Nave de Ensayos', 'Grado ' + this.grado + ' de 5');
  },
  paso() {
    if (!this.grado || Juego.estado !== 'jugando') return;
    const n = Enemigos.vivos();
    if (n === this.quedan) return;
    this.quedan = n;
    if (n) { this.indica(); return; }
    const q = Guardado.partida, grado = this.grado;
    this.grado = 0; Enemigos.balas.length = 0;
    if (grado !== q.ensayos + 1) return;
    q.ensayos = grado;
    if (grado === 3 && !Armas.tiene('una')) { Armas.da('una'); Eventos.emite('avisa', 'Uña', ARMAS.una.que); }
    Experiencia.gana(CFG.h56.xpGrado, 'ensayo' + grado); this.indica();
    Eventos.emite('avisa', 'Grado ' + grado + ' superado', '+' + CFG.h56.xpGrado + ' XP');
    if (grado === 5) Eventos.emite('radio', 'tano', 'Bonanza te espera en el patio. Te lo marco en el mapa.');
  },
  dibuja(v) {
    v.origen(0, 0, 0);
    if (!this.grado && Guardado.partida.ensayos < 5) v.aro(0, 0.08, 0, 3, v.laton);
    for (let i = 0; i < 5; i++) v.pieza(2*i-4, 5, -19.8, 1, 2, 0.2, i < Guardado.partida.ensayos ? v.luz : v.oscuro);
  },
  reintenta() {
    const a = this.entrada; Enemigos.limpia(); Juego.coloca(a.x, a.y, a.z, a.rumbo);
    this.grado = 0; this.indica();
  },
  sal() { this.grado = 0; },
};
Interiores.registra(NaveEnsayos);
