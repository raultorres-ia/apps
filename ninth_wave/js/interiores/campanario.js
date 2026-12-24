// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// El campanario de Tejares. Las coordenadas de la carta en el mapa son las del portal.
'use strict';
const CartaMudo = {
  id: 'mudo', interior: 'campanario', barrio: 'Tejares', x: -128.59, y: 0.15, z: -389.6,
  titulo: 'El badajo', pista: 'En lo alto del Campanario Mudo, en Tejares.',
  texto: 'Vega, he envuelto el badajo en tu bufanda para que no despertara a nadie al bajarlo. Ahora que estoy arriba me acuerdo de que la escalera la quitaron el jueves. Hazme el favor de llevártelo. Y abrígate al bajar.',
};
CARTAS.push(CartaMudo);
const CampanarioMudo = {
  id: 'campanario', nombre: 'Campanario Mudo', tipo: 'fijo', icono: 'campana',
  puerta: { x: CartaMudo.x, y: CartaMudo.y, z: CartaMudo.z, rumbo: 0, ancho: 3.2, alto: 4.2, modo: 'anda' },
  entrada: { x: 0, y: 0.05, z: 2, rumbo: 0 }, salida: { x: 0, y: 0, z: 5.8, ancho: 3.2, alto: 4.2 },
  libre: { x0: -6, y0: 0, z0: -6, x1: 6, y1: 45, z1: 6 },
  sinOla: true, sinBruma: true, abre: p => p.hechas.includes('m1'),
  luz: p => 0.35 + p.y / 90,
  luzPrincipal: { dir: [0.4, 1, -0.5], color: '#ffda93', ambiente: '#947272', niebla: ['#311e25', 55] },
  monta(K) {
    const c = SalasH56.caja;
    for (const y of [5, 20, 39]) K.luz(0, y, -4, '#ffd27a', 13, 1.4);
    SalasH56.recinto(K, 6, 6, 45, '#a1583f', '#61443b', 0, EST.PARED, EST.MADERA);
    for (let i = 1; i <= 6; i++) {
      const y = i*6, s = i%2 ? 1 : -1;
      c(K, s*4.4, y-0.42, 0, 3.2, 0.42, 8, '#674439', 0);
      c(K, s*2.8, y-0.18, 0, 0.1, 0.15, 8, '#f2bb66', -1, EST.LUZ, 0.8);
      for (const z of [-3, 3]) {
        c(K, s*4.4, y-0.8, z, 3.2, 0.38, 0.38, '#402e30', 1);
        c(K, -s*5.96, y-4, z, 0.06, 3.2, 0.7, '#ffde99', -1, EST.LUZ, 1.2);
      }
      // Campanas de bronce escalonadas con una corona plana donde apoyar los pies.
      for (let k = 0; k < 4; k++) c(K, s*4.65, y+0.08+k*0.36, 1.6, 2.2-k*0.36, 0.38, 2.2-k*0.36,
        k ? '#ae7335' : '#f6bc65', 1, EST.LISO, 0, 0);
      if (i === 2 || i === 4) K.perla(i/2-1, s*4.2, y+1, -2.4);
    }
    // planta baja amueblada (v20261223z10): taller del campanero en las esquinas, sin choque y por debajo de 2 m
    { const M = SalasH56.M;
      M.cajon(K, -4.7, 0, -4.7); M.cajon(K, -3.8, 0, -4.9, 0.7); M.cajon(K, -4.6, 0.8, -4.75, 0.6, '#9a7850'); M.barril(K, 4.8, 0, -4.8); M.barril(K, 4.1, 0, -5.1, 0.3, 0.8);
      M.mesa(K, 5.2, 0, -1.2, 2.2, 0.8, PI / 2); c(K, 5.2, 0.89, -1.7, 0.3, 0.12, 0.2, '#b88a4a', -1); c(K, 5.2, 0.89, -0.8, 0.5, 0.05, 0.34, '#d8c9a3', -1); M.farol(K, 5.3, 0.89, -0.3, '#ffd27a', 0.3);
      M.saco(K, -5.1, 0, 3.4); M.saco(K, -4.4, 0, 4.2, '#a58f66'); M.estante(K, -5.5, 0, 0.6, 1.8, PI / 2, ['#b88a4a', '#8a5a3a', '#d8c9a3', '#5e6f78']);
      M.banco(K, 4.6, 0, 3.6, 1.8, PI / 2); M.farol(K, 3.9, 0, 5.0); M.farol(K, -3.9, 0, 5.0);
      for (const x of [-1.2, 1.2]) c(K, x, 4, 2.6, 0.04, 34, 0.04, '#c9a86a', -1);      // las cuerdas de las campanas
    }
    c(K, 0, 38.6, 4.1, 12, 0.4, 3.8, '#674439', 0);
    K.perla(2, 3.8, 40, 4);
    SalasH56.objetivo(Armas.tiene('tanido') ? 'Campanario Mudo · Sal por la planta baja' : 'Sube por la pared del fondo y salta hacia la carta de Ilda');
  },
  dibuja(v) {
    if (Guardado.partida.cartas.includes('mudo')) return;
    v.origen(0,0,0);
    v.pieza(0, 40.27, 4.5, 1.15, 0.74, 0.08, 0xfff2bd);
    v.pieza(0, 40.31, 4.43, 0.22, 0.22, 0.12, 0xa53d2f);
  },
  paso() {
    const p = Jugador.p, q = Guardado.partida;
    if (p.y < 38.95 || Math.hypot(p.x, p.z-4.5) > 2.4 || q.cartas.includes('mudo')) return;
    q.cartas.push('mudo'); Armas.da('tanido'); Experiencia.gana(CFG.experiencia.carta, 'carta');
    SalasH56.objetivo('Campanario Mudo · Sal por la planta baja');
    Eventos.emite('carta', CartaMudo); Eventos.emite('avisa', 'Tañido', 'El badajo del Campanario Mudo. Cada campanada aturde.');
  },
};
Interiores.registra(CampanarioMudo);
