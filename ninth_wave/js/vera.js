// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · Vera dibujada: cápsulas cónicas entre articulaciones, un chaquetón de una pieza y faldones y pelo con muelles.
// Medidas, colores y posturas: docs/DISENO.md §3. Local: mira a −z, +x es su derecha, origen entre los pies.
'use strict';
const POSES = {
  reposo: { tronco: 2, cabeza: 0, hombroD: [4, 14], hombroI: [-4, 16], codoD: 18, codoI: 14, caderaD: [3, 7], caderaI: [-3, 7], rodillaD: 6, rodillaI: 2, punta: 0, c: 0, g: 0, a: 0, b: 0, piv: 0.95 },
  caida: { tronco: 12, cabeza: 4, hombroD: [10, 78], hombroI: [-8, 70], codoD: 22, codoI: 30, caderaD: [34, 12], caderaI: [-12, 10], rodillaD: 66, rodillaI: 34, punta: 35, c: 8, g: 0, a: 0, b: 0, piv: 0.95 },
  sube: { tronco: -6, cabeza: -6, hombroD: [150, 24], hombroI: [-20, 40], codoD: 12, codoI: 22, caderaD: [4, 5], caderaI: [40, 6], rodillaD: 10, rodillaI: 74, punta: 55, c: 14, g: 0, a: 0, b: 0, piv: 0.95 },
  agachada: { tronco: 72, cabeza: -42, hombroD: [30, 18], hombroI: [26, 20], codoD: 70, codoI: 64, caderaD: [70, 12], caderaI: [60, 12], rodillaD: 112, rodillaI: 114, punta: -48, c: 0, g: -6, a: 0, b: -0.36, piv: 0.95 },
  desliza: { tronco: 72, cabeza: -42, hombroD: [34, 22], hombroI: [-18, 30], codoD: 60, codoI: 40, caderaD: [84, 12], caderaI: [60, 12], rodillaD: 60, rodillaI: 114, punta: -30, c: 0, g: -6, a: 0, b: -0.4, piv: 0.95 },      // resbalando: la agachada, con una pierna adelantada y un brazo atrás (más alta o más tumbada no cabe bajo 1,2 m o rompe los topes del tronco)
  agachadaAnda: { tronco: 72, cabeza: -42, hombroD: [20, 18], hombroI: [20, 18], codoD: 80, codoI: 80, caderaD: [70, 12], caderaI: [60, 12], rodillaD: 112, rodillaI: 114, punta: -48, c: 0, g: 0, a: 0, b: -0.36, piv: 0.95 },
  picado: { tronco: 8, cabeza: -24, hombroD: [-28, 16], hombroI: [-28, 16], codoD: 8, codoI: 8, caderaD: [2, 3], caderaI: [-4, 3], rodillaD: 4, rodillaI: 22, punta: 70, c: 128, g: 0, a: 0, b: 0, piv: 0.95 },
  ola: { tronco: 14, cabeza: 0, hombroD: [18, 82], hombroI: [-14, 66], codoD: 18, codoI: 34, caderaD: [26, 24], caderaI: [8, 30], rodillaD: 48, rodillaI: 30, punta: 0, c: 0, g: 34, a: 8, b: -0.12, piv: 0 },
  estira: { tronco: -14, cabeza: -10, hombroD: [60, 92], hombroI: [40, 96], codoD: 6, codoI: 6, caderaD: [-8, 6], caderaI: [-22, 8], rodillaD: 4, rodillaI: 26, punta: 65, c: 20, g: 0, a: 0, b: 0, piv: 0.95 },
  bruma: { tronco: 4, cabeza: -30, hombroD: [6, 86], hombroI: [6, 86], codoD: 6, codoI: 6, caderaD: [-4, 7], caderaI: [-12, 7], rodillaD: 6, rodillaI: 18, punta: 70, c: 66, g: 0, a: 0, b: 0, piv: 0.95 },
  aterriza: { tronco: 46, cabeza: -26, hombroD: [62, 14], hombroI: [-40, 48], codoD: 10, codoI: 20, caderaD: [18, 14], caderaI: [98, 16], rodillaD: 112, rodillaI: 108, punta: 0, c: 0, g: 0, a: 0, b: -0.4, piv: 0.95 },
  golpe1: { tronco: 20, cabeza: -8, hombroD: [96, 4], hombroI: [-46, 22], codoD: 4, codoI: 96, caderaD: [-26, 10], caderaI: [50, 8], rodillaD: 12, rodillaI: 48, punta: 10, c: 0, g: -38, a: 0, b: -0.14, piv: 0.95 },
  golpe2: { tronco: 16, cabeza: -6, hombroD: [-40, 30], hombroI: [98, 8], codoD: 92, codoI: 6, caderaD: [54, 8], caderaI: [-28, 12], rodillaD: 50, rodillaI: 12, punta: 10, c: 0, g: 42, a: 0, b: -0.15, piv: 0.95 },
  golpe3: { tronco: -14, cabeza: 4, hombroD: [-30, 62], hombroI: [30, 66], codoD: 24, codoI: 40, caderaD: [104, 6], caderaI: [-12, 8], rodillaD: 4, rodillaI: 14, punta: 10, c: -16, g: -20, a: 0, b: 0.04, piv: 0.95 },
  lanza: { tronco: 4, cabeza: -22, hombroD: [168, 6], hombroI: [-34, 20], codoD: 2, codoI: 20, caderaD: [-10, 4], caderaI: [26, 6], rodillaD: 8, rodillaI: 70, punta: 70, c: 70, g: 0, a: 0, b: 0, piv: 0.95 },
  rebota: { tronco: 34, cabeza: -18, hombroD: [60, 74], hombroI: [60, 74], codoD: 30, codoI: 30, caderaD: [92, 14], caderaI: [84, 14], rodillaD: 118, rodillaI: 110, punta: 40, c: -30, g: 0, a: 0, b: 0, piv: 0.95 },
  esquiva: { tronco: 26, cabeza: -20, hombroD: [-58, 26], hombroI: [-58, 26], codoD: 30, codoI: 30, caderaD: [58, 8], caderaI: [-34, 8], rodillaD: 64, rodillaI: 30, punta: 40, c: 26, g: 0, a: 0, b: -0.2, piv: 0.95 },
  gira: { tronco: 6, cabeza: 0, hombroD: [8, 96], hombroI: [8, 96], codoD: 4, codoI: 4, caderaD: [8, 10], caderaI: [40, 12], rodillaD: 10, rodillaI: 84, punta: 60, c: 0, g: 0, a: 0, b: 0.05, piv: 0.95 },
  herida: { tronco: 34, cabeza: 22, hombroD: [34, 34], hombroI: [20, 50], codoD: 80, codoI: 60, caderaD: [24, 10], caderaI: [-8, 12], rodillaD: 40, rodillaI: 26, punta: 10, c: -14, g: 10, a: 8, b: -0.08, piv: 0.95 },
  moto:          { tronco: 28, cabeza: -22, hombroD: [62, 14], hombroI: [62, 14], codoD: 34, codoI: 34, caderaD: [78, 14], caderaI: [78, 14], rodillaD: 96, rodillaI: 96, punta: 18, c: 0, g: 0, a: 0, b: -0.10, piv: 0.95 },
  motoDerrape:   { tronco: 20, cabeza: -16, hombroD: [58, 18], hombroI: [58, 10], codoD: 40, codoI: 28, caderaD: [78, 14], caderaI: [40, 30], rodillaD: 96, rodillaI: 30, punta: 0, c: 0, g: 0, a: 0, b: -0.10, piv: 0.95 },   // pie interior al suelo (se refleja según el lado)
  motoCaballito: { tronco: 8, cabeza: -8, hombroD: [80, 10], hombroI: [80, 10], codoD: 10, codoI: 10, caderaD: [74, 12], caderaI: [74, 12], rodillaD: 92, rodillaI: 92, punta: 18, c: 0, g: 0, a: 0, b: -0.08, piv: 0.95 },
  motoSalto:     { tronco: 34, cabeza: -26, hombroD: [55, 16], hombroI: [55, 16], codoD: 50, codoI: 50, caderaD: [40, 10], caderaI: [40, 10], rodillaD: 50, rodillaI: 50, punta: 10, c: 0, g: 0, a: 0, b: 0.15, piv: 0.95 },        // de pie en las estriberas
  sentada: { tronco: 4, cabeza: 0, hombroD: [20, 12], hombroI: [20, 12], codoD: 70, codoI: 70, caderaD: [88, 8], caderaI: [88, 8], rodillaD: 92, rodillaI: 92, punta: 10, c: 0, g: 0, a: 0, b: -0.46, piv: 0.95 },   // tren (H5.4b)
  barra: { tronco: 2, cabeza: 0, hombroD: [165, 10], hombroI: [-4, 16], codoD: 25, codoI: 14, caderaD: [3, 7], caderaI: [-3, 7], rodillaD: 6, rodillaI: 2, punta: 0, c: 0, g: 0, a: 0, b: 0, piv: 0.95 },
  juntas: { tronco: 0, cabeza: 6, hombroD: [-12, 96], hombroI: [-6, 12], codoD: 55, codoI: 22, caderaD: [2, 6], caderaI: [-3, 6], rodillaD: 4, rodillaI: 10, punta: 0, c: 0, g: 12, a: 5, b: 0, piv: 0.95 },   // final: el brazo por los hombros de Ilda
  corre: { tronco: 16, cabeza: -6, hombroD: [0, 12], hombroI: [0, 12], codoD: 88, codoI: 88, caderaD: [0, 3], caderaI: [0, 3], rodillaD: 0, rodillaI: 0, punta: 14, c: 0, g: 0, a: 0, b: 0, piv: 0.95 },
  recibe: { tronco: 8, cabeza: -8, hombroD: [30, 40], hombroI: [20, 46], codoD: 30, codoI: 34, caderaD: [40, 8], caderaI: [16, 9], rodillaD: 30, rodillaI: 50, punta: 18, c: 0, g: 0, a: 0, b: 0, piv: 0.95 },   // pies abajo antes de tocar
  guardia: { tronco: 12, cabeza: -6, hombroD: [34, 18], hombroI: [42, 20], codoD: 104, codoI: 98, caderaD: [-14, 8], caderaI: [26, 8], rodillaD: 22, rodillaI: 34, punta: 8, c: 0, g: -14, a: 0, b: -0.06, piv: 0.95 },   // entre golpes del combo
  frena: { tronco: -10, cabeza: 6, hombroD: [36, 30], hombroI: [28, 34], codoD: 40, codoI: 44, caderaD: [46, 6], caderaI: [-6, 8], rodillaD: 12, rodillaI: 58, punta: 30, c: -6, g: 0, a: 0, b: -0.1, piv: 0.95 },   // derrapa: pie delante, peso atrás
  // agua (H5.1, docs/DISENO-H5-1.md §3): el cuerpo se tumba con c alrededor de la cadera (piv); la caja ya baja los pies a nivel − 1,1,
  // así que b va a 0 (con b negativo el cuerpo se iba 1 m hacia atrás a lo largo de su eje)
  nada: { tronco: 6, cabeza: -34, hombroD: [150, 20], hombroI: [40, 24], codoD: 30, codoI: 70, caderaD: [0, 6], caderaI: [0, 6], rodillaD: 14, rodillaI: 14, punta: 40, c: 78, g: 0, a: 0, b: 0, piv: 0.95 },
  bucea: { tronco: 4, cabeza: -22, hombroD: [166, 8], hombroI: [166, 8], codoD: 6, codoI: 6, caderaD: [6, 4], caderaI: [-6, 4], rodillaD: 10, rodillaI: 22, punta: 60, c: 90, g: 0, a: 0, b: 0, piv: 0.95 },
  aupa: { tronco: 38, cabeza: -10, hombroD: [118, 30], hombroI: [118, 30], codoD: 96, codoI: 96, caderaD: [10, 10], caderaI: [10, 8], rodillaD: 20, rodillaI: 20, punta: 10, c: 18, g: 0, a: 0, b: 0, piv: 0.95 },
  delfin: { tronco: 2, cabeza: -20, hombroD: [168, 6], hombroI: [168, 6], codoD: 4, codoI: 4, caderaD: [-4, 4], caderaI: [-4, 4], rodillaD: 6, rodillaI: 6, punta: 70, c: 60, g: 0, a: 0, b: 0, piv: 0.95 },
  // doble salto (DISENO-SALTO-OLA §1): rodillas al pecho y brazos que bajan, 0,25 s, sin voltereta
  dobleSalto: { tronco: 12, cabeza: -4, hombroD: [24, 42], hombroI: [12, 46], codoD: 34, codoI: 30, caderaD: [78, 8], caderaI: [92, 8], rodillaD: 104, rodillaI: 112, punta: 40, c: 8, g: 0, a: 0, b: 0.04, piv: 0.95 },
  impulso: { tronco: 6, cabeza: -8, hombroD: [70, 18], hombroI: [-30, 24], codoD: 40, codoI: 60, caderaD: [-18, 4], caderaI: [62, 6], rodillaD: 8, rodillaI: 88, punta: 60, c: 4, g: 0, a: 0, b: 0, piv: 0.95 },   // el empujón del salto
  // H5.2 (DISENO-H5-2 §3.2): golpes con arma, lanzador, aéreos y gestos de brazos. Valores de partida
  golpeFiloL1: { tronco: 14, cabeza: -6, hombroD: [84, 30], hombroI: [-20, 30], codoD: 12, codoI: 80, caderaD: [-20, 10], caderaI: [44, 10], rodillaD: 14, rodillaI: 46, punta: 10, c: 0, g: -52, a: 0, b: -0.16, piv: 0.95 },
  golpeFiloL2: { tronco: 10, cabeza: -4, hombroD: [70, 74], hombroI: [-30, 24], codoD: 8, codoI: 70, caderaD: [46, 10], caderaI: [-18, 10], rodillaD: 44, rodillaI: 12, punta: 10, c: 0, g: 44, a: 0, b: -0.14, piv: 0.95 },
  golpeFiloL3: { tronco: 24, cabeza: -10, hombroD: [100, 22], hombroI: [-10, 30], codoD: 10, codoI: 76, caderaD: [-16, 10], caderaI: [52, 8], rodillaD: 18, rodillaI: 52, punta: 10, c: 0, g: -20, a: 0, b: -0.2, piv: 0.95 },
  golpeFiloL4: { tronco: 30, cabeza: -8, hombroD: [96, 4], hombroI: [-60, 30], codoD: 2, codoI: 40, caderaD: [-34, 8], caderaI: [70, 8], rodillaD: 8, rodillaI: 70, punta: 20, c: 0, g: -30, a: 0, b: -0.3, piv: 0.95 },
  golpeFiloF1a: { tronco: 6, cabeza: -4, hombroD: [60, 90], hombroI: [40, 40], codoD: 30, codoI: 60, caderaD: [10, 18], caderaI: [-6, 18], rodillaD: 26, rodillaI: 20, punta: 8, c: 0, g: 60, a: 0, b: -0.2, piv: 0.95 },
  golpeFiloF1: { tronco: 18, cabeza: -6, hombroD: [88, 60], hombroI: [60, 40], codoD: 10, codoI: 40, caderaD: [-10, 22], caderaI: [30, 22], rodillaD: 30, rodillaI: 36, punta: 8, c: 0, g: -70, a: 0, b: -0.3, piv: 0.95 },
  golpeFiloF2a: { tronco: -8, cabeza: -12, hombroD: [170, 10], hombroI: [150, 14], codoD: 30, codoI: 34, caderaD: [6, 8], caderaI: [10, 8], rodillaD: 10, rodillaI: 14, punta: 8, c: 0, g: 0, a: 0, b: 0, piv: 0.95 },
  golpeFiloF2: { tronco: 36, cabeza: -4, hombroD: [60, 10], hombroI: [50, 12], codoD: 10, codoI: 20, caderaD: [-10, 10], caderaI: [64, 10], rodillaD: 20, rodillaI: 70, punta: 10, c: 0, g: -10, a: 0, b: -0.34, piv: 0.95 },
  golpeFiloPropio: { tronco: 40, cabeza: -14, hombroD: [-40, 30], hombroI: [40, 20], codoD: 10, codoI: 50, caderaD: [-30, 8], caderaI: [60, 8], rodillaD: 10, rodillaI: 60, punta: 30, c: 0, g: 20, a: 0, b: -0.3, piv: 0.95 },
  golpeMazaCarga: { tronco: -6, cabeza: -4, hombroD: [130, 50], hombroI: [120, 30], codoD: 100, codoI: 110, caderaD: [10, 16], caderaI: [-6, 16], rodillaD: 24, rodillaI: 20, punta: 6, c: 0, g: 50, a: 0, b: -0.08, piv: 0.95 },
  golpeMazaL1: { tronco: 20, cabeza: -6, hombroD: [86, 30], hombroI: [80, 10], codoD: 14, codoI: 30, caderaD: [-14, 18], caderaI: [38, 18], rodillaD: 22, rodillaI: 42, punta: 8, c: 0, g: -60, a: 0, b: -0.24, piv: 0.95 },
  golpeMazaCargaAlta: { tronco: -12, cabeza: -14, hombroD: [170, 14], hombroI: [165, 10], codoD: 40, codoI: 44, caderaD: [4, 12], caderaI: [8, 12], rodillaD: 12, rodillaI: 16, punta: 6, c: 0, g: 0, a: 0, b: 0.02, piv: 0.95 },
  golpeMazaL2: { tronco: 50, cabeza: 8, hombroD: [44, 14], hombroI: [40, 10], codoD: 6, codoI: 10, caderaD: [-10, 14], caderaI: [70, 14], rodillaD: 30, rodillaI: 84, punta: 10, c: 0, g: -8, a: 0, b: -0.46, piv: 0.95 },
  golpeMazaF1: { tronco: 22, cabeza: -6, hombroD: [90, 40], hombroI: [84, 20], codoD: 10, codoI: 24, caderaD: [-12, 22], caderaI: [34, 22], rodillaD: 26, rodillaI: 46, punta: 8, c: 0, g: -90, a: 0, b: -0.3, piv: 0.95 },
  golpeMazaF2: { tronco: 58, cabeza: 10, hombroD: [36, 14], hombroI: [32, 10], codoD: 4, codoI: 8, caderaD: [-14, 16], caderaI: [76, 16], rodillaD: 34, rodillaI: 96, punta: 10, c: 0, g: -8, a: 0, b: -0.55, piv: 0.95 },
  golpeMazaPropio: { tronco: 60, cabeza: 14, hombroD: [30, 14], hombroI: [28, 10], codoD: 4, codoI: 8, caderaD: [-6, 18], caderaI: [84, 18], rodillaD: 50, rodillaI: 104, punta: 10, c: 0, g: 0, a: 0, b: -0.6, piv: 0.95 },
  golpePatadaF1: { tronco: -18, cabeza: -6, hombroD: [20, 70], hombroI: [10, 70], codoD: 40, codoI: 40, caderaD: [96, 30], caderaI: [-8, 8], rodillaD: 10, rodillaI: 18, punta: 20, c: -10, g: 70, a: 0, b: 0, piv: 0.95 },
  golpePatadaF2: { tronco: -10, cabeza: -4, hombroD: [-30, 30], hombroI: [40, 30], codoD: 40, codoI: 60, caderaD: [100, 6], caderaI: [-14, 8], rodillaD: 4, rodillaI: 20, punta: 0, c: 0, g: -10, a: 0, b: -0.04, piv: 0.95 },
  golpePatadaPropio: { tronco: -20, cabeza: -8, hombroD: [30, 80], hombroI: [20, 80], codoD: 30, codoI: 30, caderaD: [110, 10], caderaI: [20, 8], rodillaD: 6, rodillaI: 90, punta: 30, c: 0, g: 0, a: 0, b: 0.2, piv: 0.95 },
  golpeLanzaCarga: { tronco: 34, cabeza: -14, hombroD: [-40, 24], hombroI: [20, 30], codoD: 30, codoI: 60, caderaD: [30, 14], caderaI: [70, 14], rodillaD: 60, rodillaI: 90, punta: 10, c: 0, g: 10, a: 0, b: -0.42, piv: 0.95 },
  golpeLanza: { tronco: -12, cabeza: -20, hombroD: [168, 12], hombroI: [-20, 30], codoD: 6, codoI: 40, caderaD: [-6, 8], caderaI: [40, 8], rodillaD: 8, rodillaI: 50, punta: 30, c: 0, g: -10, a: 0, b: 0.04, piv: 0.95 },
  golpeAireL1: { tronco: 10, cabeza: -8, hombroD: [96, 20], hombroI: [-30, 40], codoD: 10, codoI: 60, caderaD: [60, 12], caderaI: [80, 12], rodillaD: 80, rodillaI: 100, punta: 30, c: 0, g: -40, a: 0, b: 0, piv: 0.95 },
  golpeAireL2: { tronco: 8, cabeza: -6, hombroD: [70, 80], hombroI: [-20, 40], codoD: 8, codoI: 60, caderaD: [80, 12], caderaI: [60, 12], rodillaD: 100, rodillaI: 80, punta: 30, c: 0, g: 40, a: 0, b: 0, piv: 0.95 },
  golpeAireL3: { tronco: -6, cabeza: -10, hombroD: [30, 80], hombroI: [20, 80], codoD: 30, codoI: 30, caderaD: [100, 20], caderaI: [40, 10], rodillaD: 10, rodillaI: 80, punta: 40, c: 0, g: 0, a: 0, b: 0, piv: 0.95 },
  // golpe por la espalda (H5.2d, DISENO-H5-2 §11.6)
  golpeSigiloEntra: { tronco: 38, cabeza: -22, hombroD: [40, 20], hombroI: [30, 24], codoD: 90, codoI: 70, caderaD: [60, 10], caderaI: [10, 10], rodillaD: 80, rodillaI: 70, punta: 10, c: 0, g: -10, a: 0, b: -0.32, piv: 0.95 },
  golpeSigiloFilo: { tronco: 30, cabeza: -14, hombroD: [120, 10], hombroI: [60, 30], codoD: 20, codoI: 60, caderaD: [-14, 10], caderaI: [50, 10], rodillaD: 20, rodillaI: 56, punta: 10, c: 0, g: -20, a: 0, b: -0.22, piv: 0.95 },
  golpeSigiloPatadaA: { tronco: -10, cabeza: -16, hombroD: [30, 60], hombroI: [20, 60], codoD: 40, codoI: 40, caderaD: [110, 8], caderaI: [-8, 8], rodillaD: 10, rodillaI: 18, punta: 30, c: 0, g: 0, a: 0, b: 0, piv: 0.95 },
  golpeSigiloPatada: { tronco: 20, cabeza: -20, hombroD: [20, 50], hombroI: [20, 50], codoD: 40, codoI: 40, caderaD: [40, 8], caderaI: [-10, 8], rodillaD: 10, rodillaI: 24, punta: 30, c: 0, g: 0, a: 0, b: -0.2, piv: 0.95 },
  golpeSigiloPatadaAire: { tronco: 20, cabeza: -20, hombroD: [20, 50], hombroI: [20, 50], codoD: 40, codoI: 40, caderaD: [40, 8], caderaI: [-10, 8], rodillaD: 10, rodillaI: 24, punta: 30, c: 20, g: 0, a: 0, b: -0.2, piv: 0.95 },
  golpeSigiloMaza: { tronco: 40, cabeza: -8, hombroD: [70, 14], hombroI: [64, 10], codoD: 10, codoI: 14, caderaD: [-10, 14], caderaI: [60, 14], rodillaD: 26, rodillaI: 70, punta: 10, c: 0, g: -8, a: 0, b: -0.36, piv: 0.95 },
  golpeAireFa: { tronco: -16, cabeza: -16, hombroD: [170, 10], hombroI: [170, 10], codoD: 30, codoI: 30, caderaD: [40, 10], caderaI: [40, 10], rodillaD: 70, rodillaI: 70, punta: 30, c: 0, g: 0, a: 0, b: 0, piv: 0.95 },
  golpeAireF: { tronco: 30, cabeza: -20, hombroD: [20, 10], hombroI: [20, 10], codoD: 6, codoI: 6, caderaD: [20, 8], caderaI: [10, 8], rodillaD: 20, rodillaI: 30, punta: 50, c: 40, g: 0, a: 0, b: 0, piv: 0.95 },
  golpeResaca: { tronco: 20, cabeza: -6, hombroD: [80, 40], hombroI: [-30, 30], codoD: 10, codoI: 70, caderaD: [-24, 12], caderaI: [50, 12], rodillaD: 16, rodillaI: 56, punta: 10, c: 0, g: 60, a: 0, b: -0.22, piv: 0.95 },
  bebe: { tronco: 0, cabeza: 12, hombroD: [62, -6], hombroI: [-4, 16], codoD: 128, codoI: 14, caderaD: [3, 7], caderaI: [-3, 7], rodillaD: 6, rodillaI: 2, punta: 0, c: 0, g: 0, a: 0, b: 0, piv: 0.95 },
  surtidor: { tronco: 4, cabeza: -4, hombroD: [86, 8], hombroI: [20, 24], codoD: 8, codoI: 60, caderaD: [3, 7], caderaI: [-3, 7], rodillaD: 6, rodillaI: 2, punta: 0, c: 0, g: -8, a: 0, b: 0, piv: 0.95 },
  cambia: { tronco: 4, cabeza: 0, hombroD: [40, 40], hombroI: [40, 40], codoD: 120, codoI: 120, caderaD: [3, 7], caderaI: [-3, 7], rodillaD: 6, rodillaI: 2, punta: 0, c: 0, g: 0, a: 0, b: 0, piv: 0.95 },
  coge: { tronco: 10, cabeza: 6, hombroD: [60, 10], hombroI: [20, 20], codoD: 60, codoI: 40, caderaD: [4, 6], caderaI: [-4, 6], rodillaD: 6, rodillaI: 8, punta: 0, c: 0, g: 0, a: 0, b: 0, piv: 0.95 },
};
const _llaves = ['tronco', 'cabeza', 'hombroD0', 'hombroD1', 'hombroI0', 'hombroI1', 'codoD', 'codoI', 'caderaD0', 'caderaD1', 'caderaI0', 'caderaI1', 'rodillaD', 'rodillaI', 'punta', 'c', 'g', 'a', 'b', 'piv'];
const K_ = Object.fromEntries(_llaves.map((k, i) => [k, i]));
// secuencias de los golpes (DISENO-H5-2 §3.2): carga (postura y segundos), aguante del contacto y fin; sin entrada, la de siempre
// (aguante 0,15 y fin 0,42). Las familias se comparten: filo, maza y patadas.
const GESTOS = {
  golpeFiloL1: { aguanta: 0.08, fin: 0.36 }, golpeFiloL2: { aguanta: 0.08, fin: 0.36 }, golpeFiloL3: { aguanta: 0.08, fin: 0.36 }, golpeFiloL4: { aguanta: 0.08, fin: 0.42 },
  golpeFiloF1: { carga: 'golpeFiloF1a', tc: 0.12, aguanta: 0.08, fin: 0.5 }, golpeFiloF2: { carga: 'golpeFiloF2a', tc: 0.12, aguanta: 0.08, fin: 0.5 }, golpeFiloPropio: { aguanta: 0.1, fin: 0.6 },
  golpeMazaL1: { carga: 'golpeMazaCarga', tc: 0.18, aguanta: 0.14, fin: 0.6 }, golpeMazaL2: { carga: 'golpeMazaCarga', tc: 0.18, aguanta: 0.14, fin: 0.6 },
  golpeMazaF1: { carga: 'golpeMazaCarga', tc: 0.28, aguanta: 0.14, fin: 0.8 }, golpeMazaF2: { carga: 'golpeMazaCargaAlta', tc: 0.28, aguanta: 0.14, fin: 0.85 }, golpeMazaPropio: { carga: 'golpeMazaCargaAlta', tc: 0.28, aguanta: 0.14, fin: 1.0 },
  golpeLanza: { aguanta: 0.1, fin: 0.5 }, golpeResaca: { aguanta: 0.1, fin: 0.45 }, golpeAireL1: { aguanta: 0.06, fin: 0.3 }, golpeAireL2: { aguanta: 0.06, fin: 0.3 }, golpeAireL3: { aguanta: 0.06, fin: 0.34 }, golpeAireF: { carga: 'golpeAireFa', tc: 0.1, aguanta: 0.4, fin: 0.7 },
  // golpe por la espalda: «pre» son las posturas de entrada con el segundo en que acaba cada una (la última, tc)
  golpeSigiloFilo: { pre: [['golpeSigiloEntra', 0.12]], tc: 0.12, aguanta: 0.1, fin: 0.62 }, golpeSigiloPatada: { pre: [['golpeSigiloEntra', 0.08], ['golpeSigiloPatadaA', 0.16]], tc: 0.16, aguanta: 0.1, fin: 0.62 },
  golpeSigiloMaza: { pre: [['golpeSigiloEntra', 0.08], ['golpeMazaCargaAlta', 0.16]], tc: 0.16, aguanta: 0.1, fin: 0.62 }, golpeSigiloPatadaAire: { aguanta: 0.1, fin: 0.62 },
  golpePatadaF1: { aguanta: 0.08, fin: 0.45 }, golpePatadaF2: { aguanta: 0.08, fin: 0.45 }, golpePatadaPropio: { aguanta: 0.08, fin: 0.6 },
};
// qué gesto hace cada golpe del lector de combos (Combos.ultimo): arma, tipo y número en la cadena
const AIRE_G = { resaca: 'golpeResaca', aereo: ['golpeAireL1', 'golpeAireL2', 'golpeAireL3'], remate: 'golpeAireF', aireF: 'golpeAireF', lanzador: 'golpeLanza', lanzaAire: 'golpeLanza' };
// gestos aéreos propios de un arma (opcionales, DISENO-AIRE §13): GESTO_DE[arma].aereo (1-3), .remateAire y .lanzaAire; si faltan, los de AIRE_G
const AIRE_PROPIO = { aereo: 'aereo', remate: 'remateAire', lanzaAire: 'lanzaAire' };
const GESTO_DE = {
  patadas: { espalda: 'golpeSigiloPatada', espaldaAire: 'golpeSigiloPatadaAire', fuerte: ['golpePatadaF1', 'golpePatadaF2'], propio: 'golpePatadaPropio', barrido: 'golpePatadaF1', giro: 'golpePatadaF1', pesado: 'golpePatadaF2', hunde: 'golpePatadaF2', estocada: 'golpe1' },
  bajamar: { espalda: 'golpeSigiloFilo', espaldaAire: 'golpeAireF', ligero: ['golpeFiloL1', 'golpeFiloL2', 'golpeFiloL3', 'golpeFiloL4'], fuerte: ['golpeFiloF1', 'golpeFiloF2'], propio: 'golpeFiloPropio', barrido: 'golpeFiloF1', giro: 'golpeFiloF1', pesado: 'golpeFiloF2', hunde: 'golpeFiloF2', estocada: 'golpeFiloL4' },
  una: { espalda: 'golpeSigiloMaza', espaldaAire: 'golpeAireF', ligero: ['golpeMazaL1', 'golpeMazaL2'], fuerte: ['golpeMazaF1', 'golpeMazaF2'], propio: 'golpeMazaPropio', barrido: 'golpeMazaL1', giro: 'golpeMazaF1', pesado: 'golpeMazaF2', hunde: 'golpeMazaF2', estocada: 'golpeMazaL1' },
};
// Dos finales por arma. La entrada depende del apoyo y del lado del segundo golpe.
const GESTOS_REMATE = {
  patadas: ['golpePatadaF2','golpePatadaPropio'], bajamar: ['golpeFiloF2','golpeFiloPropio'],
  una: ['golpeMazaPropio','golpeMazaF1'], palamar: ['golpeRemo','golpeFiloF2'],
  tanido: ['golpeBronce','golpeMazaF2'], farola: ['golpeFiloL4','golpeFiloF1'],
  sargazo: ['golpeFiloL3','golpeFiloL2'],
};
// orientación del arma en la mano (§3.3): [inclinación sobre el antebrazo, giro]; 90 = sale por el pulgar
const ARMA_V = { reposo: [80, 0], golpeFiloL1: [90, 0], golpeFiloL3: [90, 0], golpeFiloF1: [90, 0], golpeFiloF2: [90, 0], golpeResaca: [90, 0], golpeFiloL2: [90, 180], golpeFiloL4: [15, 0], golpeFiloPropio: [15, 0], golpeLanza: [100, 0], golpeAireF: [160, 0], golpeSigiloFilo: [160, 0], maza: [70, 0] };
const COL_ARMA = {}; for (const [k, h] of Object.entries({ laton: '#b88a4a', cuero: '#5e4632', bombilla: '#35e0c2', nucleo: '#1F8F95', filo: '#BFF8FF', marca: '#2A1F1B', hierro: '#AEB8BD', rojo: '#E23D4B', junta: '#4A555B', cabeza: '#D8DEE0' })) COL_ARMA[k] = new THREE.Color(h).convertSRGBToLinear();
for (const n in POSES) { const p = POSES[n]; POSES[n] = Float32Array.from(_llaves.map(k => /[01]$/.test(k) ? p[k.slice(0, -1)][+k.slice(-1)] : p[k])); }

// ---- ciclo de carrera (docs/DISENO-MOVIMIENTOS.md §9): el pie de apoyo, clavado en el suelo; la pierna, con cinemática inversa
// de dos tramos; cadencia, zancada y brazos según la velocidad. Solo dibujo y sin objetos nuevos por fotograma.
// Una pierna: f hacia delante (local −z) e y hacia arriba desde la suela en reposo (2,26 cm sobre W.y). Pierna 0 = derecha.
const Zancada = (() => {
  const L1 = 0.42, L2 = 0.40, ANCHO = 0.095, Y0 = 0.91 - 0.0226;   // muslo, espinilla, media anchura y altura de la cadera
  const PUNTA = 0.15, TALON = 0.04, RP = 0.045, RT = 0.058, LP = PUNTA + TALON, PLANO = 86.1;   // la bota; pie plano en el suelo
  const T = {   // por velocidad horizontal (m/s); entre dos columnas, en línea recta (§9.3)
    v: [0, 0.8, 1.6, 2.2, 3, 5, 7, 10, 13, 17, 26],
    fz: [0.9, 0.95, 1.2, 1.32, 1.36, 1.42, 1.52, 1.95, 2.3, 2.5, 2.55],         // zancadas por segundo
    lc: [0, 0.5, 0.72, 0.6, 0.6, 0.62, 0.64, 0.66, 0.66, 0.66, 0.66],           // m que avanza la cadera con un pie en el suelo
    alza: [0, 0.06, 0.09, 0.15, 0.2, 0.26, 0.31, 0.36, 0.4, 0.42, 0.42],        // cuánto sube el pie que vuelve
    tronco: [2, 3, 4, 6, 7, 8, 10, 14, 17, 20, 22], pelvis: [0, 3, 4, 4, 5, 5, 6, 6, 7, 7, 7],
    bote: [0, 0, 0, 0.035, 0.035, 0.032, 0.03, 0.026, 0.022, 0.02, 0.02],
    // braceo (§9.16): el vaivén del hombro va centrado atrás (la mano llega a la cadera y delante no sube al hombro), el codo se
    // cierra delante y se abre detrás, el brazo va justo con la pierna contraria y los hombros giran con los brazos
    centro: [4, 2, -2, -3, -4, -4, -5, -5, -7, -8, -8],                       // centro del vaivén del hombro, respecto al tronco (°)
    amp: [0, 12, 18, 22, 28, 33, 37, 40, 40, 40, 40],                         // amplitud (±°); el tope de 11 °/f la recorta si hace falta
    codo: [18, 20, 30, 60, 72, 78, 82, 87, 90, 92, 92],                       // flexión media del codo (°; 90 = en escuadra)
    codoA: [0, 4, 8, 9, 10, 11, 12.5, 15, 19, 23, 23],                        // ± flexión, con el hombro: más cerrado delante
    retraso: [-0.10, -0.10, -0.10, -0.09, -0.04, 0.03, 0.08, 0.09, 0.11, 0.12, 0.12],   // fracción de ciclo que se suma al desfase del brazo
    adentro: [0, 0, 0, 8, 12, 16, 18, 20, 20, 20, 20],                        // delante, el antebrazo hacia la línea media (°)
    pecho: [0, 2, 3, 5, 6, 7, 8, 9, 10, 11, 11],                              // giro de los hombros (±°), con el brazo derecho
  };
  const RAD_ = Math.PI / 180, enReposo = (c, r) => L1 * Math.sin(c * RAD_) + L2 * Math.sin((c - r) * RAD_);
  const F_REPOSO = [enReposo(POSES.reposo[K_.caderaD0], POSES.reposo[K_.rodillaD]), enReposo(POSES.reposo[K_.caderaI0], POSES.reposo[K_.rodillaI])];
  const tabla = (x, ys) => { const xs = T.v; if (x <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (x < xs[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[ys.length - 1]; };
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const fr = x => x - Math.floor(x);
  const herm = (p0, m0, p1, m1, s) => { const s2 = s * s, s3 = s2 * s; return (2 * s3 - 3 * s2 + 1) * p0 + (s3 - 2 * s2 + s) * m0 + (-2 * s3 + 3 * s2) * p1 + (s3 - s2) * m1; };
  function params(v, p, rs, red) {
    p.fz = tabla(v, T.fz); p.r = rs; p.dep = suave(v, 8, 15);                // r: andar 0 → correr 1; dep: esprint
    p.lc = tabla(v, T.lc); p.beta = v > 0.05 ? limita(p.lc * p.fz / v, 0.06, 0.66) : 0.66; p.lc = p.beta * v / p.fz;
    p.delante = mezcla(0.45, 0.32, p.r);
    const pl = p.pl = suave(v, 0, 0.8);   // parada (pl 0): pies planos, pierna casi estirada y cadera sin doble bajada: el ciclo es casi el reposo
    p.tdP = mezcla(100, 84, p.r) - 12 * p.dep; p.medP = PLANO - 8 * p.dep; p.toP = mezcla(55, 50, p.r) - 5 * p.dep;   // pie al tocar, en medio, al despegar
    p.tdP = mezcla(PLANO, p.tdP, pl); p.toP = mezcla(PLANO, p.toP, pl);
    p.a1 = mezcla(0.15, 0.3, p.r); p.a2 = mezcla(0.55, 0.4, p.r); p.alza = tabla(v, T.alza); p.dmax = mezcla(0.815, 0.80, p.r) + 0.004 * (1 - pl);
    p.b0 = -0.012 * p.r; p.bote = tabla(v, T.bote) * p.r * red;
    // vuelo en tijera: al despegar el pie sigue atrás y sube (talón al glúteo) antes de adelantarse; si no, a 10-17 m/s las
    // dos rodillas iban arriba a la vez y parecía que saltaba sentada (§9.4)
    p.m0 = mezcla(-0.5, -0.9, p.r); p.k0 = mezcla(0.2, 0.3, p.r); p.tij = 0.24 * p.r;
    return p;
  }
  const bolaToca = p => p.delante * p.lc + PUNTA * Math.sin(PLANO * RAD);
  const anguloApoyo = (p, w) => w < p.a1 ? mezcla(p.tdP, p.medP, suave(w, 0, p.a1)) : w < p.a2 ? p.medP : mezcla(p.medP, p.toP, suave(w, p.a2, 1));
  // tobillo con la bola (o el talón) clavado en R; o = [f, y]
  function tobilloApoyo(R, th, o) {
    const s = Math.sin(th * RAD), c = Math.cos(th * RAD);
    if (th > PLANO) { o[0] = R - LP * Math.sin(PLANO * RAD) + TALON * s; o[1] = RT - TALON * c; } else { o[0] = R - PUNTA * s; o[1] = RP + PUNTA * c; }
    return o;
  }
  // cinemática inversa: cadera (fh, yh) → tobillo (fa, ya); o = [cadera, rodilla, cuánto no llega]
  function ik(fh, yh, fa, ya, dmax, o) {
    const df = fa - fh, dy = Math.max(0.12, yh - ya); let D = Math.sqrt(df * df + dy * dy), corto = 0;
    if (D > dmax) { corto = D - dmax; D = dmax; }
    if (D < 0.32) D = 0.32;                                   // la rodilla no pasa de unos 135°
    const ck = (L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), al = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D);
    o[1] = 180 - Math.acos(limita(ck, -1, 1)) * GRA; o[0] = (Math.atan2(df, dy) + Math.acos(limita(al, -1, 1))) * GRA; o[2] = corto; return o;
  }
  const estado = () => ({ agacha: 0, baja: 0, fase: 0, vs: 0, rs: 0, bB: 0.66, bS: 0.66, l: [-1, -1], sw: [0, 0], parar: false, frena: false, fzA: 0, fB: 0, amx: 1e9, red: 1, R: [0, 0], u0: [-1, -1], to: [[0, 0], [0, 0]], vto: [[0, 0], [0, 0]], pto: [0, 0], ant: [[0, 0], [0, 0]], listo: false, p: {}, A: [0, 0], K: [0, 0, 0], K2: [0, 0, 0], pie: [[0, 0], [0, 0]], c: [0, 0], u: [0, 0] });
  const salida = () => ({ cad: [0, 0], rod: [0, 0], pie: [0, 0], hom: [0, 0], codo: [0, 0], brIn: [0, 0], apoyo: [0, 0], abd: 0, hom1: 0, b: 0, torP: 0, torC: 0, tronco: 0, corto: 0 });
  // un paso: v (m/s, hacia donde mira), dt. La fase es un ángulo propio que solo crece; red, 0,5 con el movimiento reducido
  function fzAg(v) { return v < .8 ? .9 + v / 8 : v < 1.6 ? 1 + (v - .8) / 4 : v < 2.4 ? 1.2 + (v - 1.6) * .3125 : Math.min(1.6, 1.45 + (v - 2.4) / 4); }
  function paso(st, v, dt, o) {
    // la forma de la zancada sigue a la velocidad suavizada (τ 0,12 s) y lo de andar a correr, más lento (τ 0,15 s); la cadencia
    // va con la de verdad, para que el pie de apoyo no se quede atrás al acelerar
    st.vs = st.listo ? st.vs + (v - st.vs) * (1 - Math.exp(-dt / 0.12)) : v;
    st.rs = st.listo ? st.rs + (suave(st.vs, 1.7, 2.6) - st.rs) * (1 - Math.exp(-dt / 0.15)) : suave(st.vs, 1.7, 2.6);
    const ag = st.agacha * (1 - suave(st.vs, 2.5, 6)), yh = Y0 - st.baja;
    const vs = st.vs, p = params(vs, st.p, st.rs * (1 - ag), st.red), A = st.A, K = st.K;
    if (ag) {
      p.beta = mezcla(p.beta, .56, ag); p.fz = mezcla(p.fz, fzAg(vs), ag);
      p.lc = mezcla(p.lc, .56 * Math.min(vs, 3) / fzAg(vs), ag);
      p.alza *= 1 - .5 * ag; p.bote *= 1 - ag;
    }
    // la fase de los brazos va con su propia fracción de apoyo, suavizada (τ 0,15 s): entre 1,6 y 2,2 m/s cae de 0,52 a 0,38 y,
    // al arrancar fuerte, el brazo saltaba 20° en un fotograma
    st.bB = st.listo ? st.bB + (p.beta - st.bB) * (1 - Math.exp(-dt / 0.15)) : p.beta; const betaB = st.bB;
    // β (cuánto del ciclo dura el apoyo) sale de la velocidad de verdad, para que el apoyo no dure de más al acelerar, pero
    // suavizada (τ 0,05 s). Y solo decide cuándo despega un pie: un pie en el aire no vuelve al apoyo hasta la próxima pisada
    // (u pasa por 0), y su vuelo avanza desde donde despegó. Con la β de cada fotograma, al frenar de 3,5 a 1,5 m/s la β
    // saltaba de 0,24 a 0,54, el pie en vuelo pasaba a apoyo y se clavaba de golpe (la rodilla, 50-90°/f)
    const fzR = mezcla(tabla(v, T.fz), fzAg(v), ag);
    const bR = mezcla(v > 0.05 ? limita(tabla(v, T.lc) * fzR / v, 0.06, 0.66) : 0.66, .56, ag);
    st.bS = st.listo ? st.bS + (bR - st.bS) * (1 - Math.exp(-dt / 0.05)) : bR; p.beta = st.bS;
    // aparcado: parada y sin el ciclo a la vista (wl ≈ 0), los dos pies apoyados y planos bajo la cadera y el derecho a punto de
    // despegar. Al arrancar, el ciclo sale de una postura casi igual al reposo y su peso entra en tres o cuatro fotogramas; si no,
    // seguía dando pasos en el sitio y el pie resbalaba y se hundía mientras se mezclaba con el reposo
    const aparca = st.listo && st.parar && v < 0.05;
    // al pararse, el pie que va por el aire acaba su paso deprisa (2,5 zancadas/s): si no, el peso del ciclo se iba antes de que
    // bajara y la mezcla con el reposo lo arrastraba 10 cm/f por el suelo
    // (la frecuencia cambia como mucho 0,4 zancadas/s por fotograma de 1/60: de golpe, la fase daba un tirón de 0,17 rad)
    const fzO = st.frena && (st.l[0] >= 0 || st.l[1] >= 0) ? Math.max(fzR, 2.5) : fzR, dF = 24 * dt;
    const fzP = st.fzA = st.listo && st.fzA > 0 ? limita(fzO, st.fzA - dF, st.fzA + dF) : fzO;
    if (aparca) st.fase = TAU * (Math.floor(st.fase / TAU) + 0.6); else st.fase += TAU * fzP * dt;
    const u0 = fr(st.fase / TAU);
    o.torP = -tabla(vs, T.pelvis) * Math.cos(TAU * u0) * st.red;   // pie derecho delante (u = 0): la cadera gira a la izquierda
    o.tronco = mezcla(tabla(vs, T.tronco), 40, ag);
    const Rtd = bolaToca(p), sp = Math.sin(o.torP * RAD);
    if (aparca) for (let k = 0; k < 2; k++) { const u = fr(u0 + k * 0.5); st.l[k] = -1; st.u0[k] = u; st.R[k] = Rtd - p.lc * u / p.beta + F_REPOSO[k]; }
    // 1) dónde está cada tobillo
    for (let k = 0; k < 2; k++) {
      const u = fr(u0 + k * 0.5), uA = st.u0[k], pie = st.pie[k], to = st.to[k], vto = st.vto[k]; st.u[k] = u;
      let pisa = false;
      if (!st.listo) { pisa = u < p.beta; st.l[k] = pisa ? -1 : p.beta; }
      else if (st.l[k] < 0) {                                 // en el apoyo: despega al llegar a β (o si β ha bajado de donde iba)
        if (uA > u) pisa = true;
        else if (u >= p.beta) {
          const l = Math.min(u, Math.max(p.beta, uA)); st.l[k] = l;
          if (l > uA) {                                       // el despegue cayó a mitad del fotograma: la bola siguió clavada hasta entonces
            tobilloApoyo(st.R[k] - v * (l - uA) / fzR, p.toP, A); to[0] = A[0]; to[1] = A[1]; vto[0] = -v; vto[1] = 0;
          }                                                   // si no, sale de donde estaba en el último apoyo
        }
      } else if (uA > u) { pisa = true; st.l[k] = -1; }       // en el aire: pisa cuando u pasa por 0
      if (st.l[k] < 0) {                                      // apoyo: la bola se queda en el suelo y la cadera pasa por encima
        if (pisa) st.R[k] = Rtd - p.lc * u / p.beta; else st.R[k] -= v * dt;
        const th = anguloApoyo(p, Math.min(1, u / p.beta)); tobilloApoyo(st.R[k], th, A); pie[0] = A[0]; pie[1] = A[1]; st.c[k] = th;
        vto[0] = dt > 0 ? (A[0] - st.ant[k][0]) / dt : -vs; vto[1] = dt > 0 ? (A[1] - st.ant[k][1]) / dt : 0;
        to[0] = A[0]; to[1] = A[1]; st.pto[k] = th; st.sw[k] = 0;
      } else {                                                // vuelve: del despegue a la próxima pisada
        if (!st.listo) { tobilloApoyo(Rtd - p.lc, p.toP, A); to[0] = A[0]; to[1] = A[1]; vto[0] = -vs; vto[1] = 0.3 * vs; st.pto[k] = p.toP; }
        const l = st.l[k], Tsw = (1 - l) / p.fz, s = limita((u - l) / (1 - l), 0, 1); st.sw[k] = s;
        const sx = s - p.tij * Math.sin(PI * s) * (1 - s), m0 = Math.max(p.m0, vto[0] * Tsw * p.k0), m1 = Math.max(-0.35, -vs * Tsw * 0.15);
        tobilloApoyo(Rtd, p.tdP, A);
        // y dos arrastres cortos al despegar y al tocar: el pie va hacia atrás como el suelo y no da un salto
        const e0 = Math.min(0, vto[0] * Tsw - m0), e1 = -vs * Tsw - m1;
        pie[0] = herm(to[0], m0, A[0], m1, sx) + e0 * s * Math.exp(-s / 0.05) - e1 * (1 - s) * Math.exp(-(1 - s) / 0.05);
        pie[1] = herm(to[1], Math.min(0.2, limita(vto[1], -1.5, 3) * Tsw * 0.5), A[1], -(1 + 0.25 * vs) * Tsw, s) + p.alza * 5.38 * s * Math.pow(1 - s, 1.5);
        pie[1] = Math.min(pie[1], 0.62); st.c[k] = -1;
      }
      st.ant[k][0] = pie[0]; st.ant[k][1] = pie[1]; st.u0[k] = u; o.apoyo[k] = st.l[k] < 0 ? 1 : 0;
    }
    // 2) altura de la cadera: abajo al apoyar y arriba en el vuelo, pero nunca tan alta que un pie no llegue
    let b = p.b0 - p.bote * Math.cos(2 * TAU * (u0 - p.beta / 2));
    for (let k = 0; k < 2; k++) {
      const df = st.pie[k][0] + ANCHO * (k ? -1 : 1) * sp, lim = Math.sqrt(Math.max(0, p.dmax * p.dmax - df * df)) - yh + st.pie[k][1];
      const sl = st.l[k] < 0 ? 0 : Math.sin(PI * st.sw[k]); b = smin(b, lim + 0.06 * sl * sl, mezcla(0.004, 0.03, p.pl));
    }
    o.b = Math.max(b, -0.12) - st.baja;
    // 3) cinemática inversa y ángulo del pie (desde abajo)
    o.corto = 0;
    for (let k = 0; k < 2; k++) {
      const fh = -ANCHO * (k ? -1 : 1) * sp; ik(fh, yh + b, st.pie[k][0], st.pie[k][1], p.dmax, K);
      o.cad[k] = K[0]; o.rod[k] = K[1]; if (st.l[k] < 0) o.corto = Math.max(o.corto, K[2]);
      const sh = K[0] - K[1];
      if (st.c[k] >= 0) { o.pie[k] = st.c[k]; st.pto[k] = st.c[k] - sh; }   // en el apoyo, el pie manda; se guarda respecto a la espinilla
      else {
        const s2 = st.sw[k]; let rel = mezcla(st.pto[k], 84, suave(s2, 0, 0.45));
        tobilloApoyo(Rtd, p.tdP, A); ik(fh, yh + b, A[0], A[1], p.dmax, st.K2); rel = mezcla(rel, p.tdP - (st.K2[0] - st.K2[1]), suave(s2, 0.6, 1));
        o.pie[k] = sh + rel;
      }
    }
    // 4) brazos contrarios a las piernas (§9.16): el derecho, delante cuando la pierna derecha despega; corriendo, un poco
    // después (0,08 de ciclo, porque con la tijera el muslo de atrás se queda más rato detrás) más el retraso de la tabla, que
    // lo deja justo con la pierna contraria (antes se adelantaba 0,08-0,13 ciclos). El hombro no pasa de 11 °/f (660 °/s): la
    // amplitud se recorta según lo rápido que avance su fase (al acelerar fuerte la cadencia sube antes que la amplitud).
    // El codo se cierra delante y se abre detrás (codoA, en fase con el hombro); delante, el antebrazo se mete hacia el pecho
    // (brIn, con peso (½ + ½·cos)², sin esquina; lo resta _cuerpo) y el pecho gira con el brazo derecho. Con el movimiento reducido
    // (red 0,5), el vaivén del hombro y el del codo bajan a la mitad, como el giro del pecho (§9.16.7)
    const fB = u0 - betaB - 0.08 * p.r - tabla(vs, T.retraso), dfB = st.listo ? fr(fB - st.fB + 0.5) - 0.5 : p.fz * dt; st.fB = fB;
    if (dt > 0) st.amx = dfB > 0 ? 660 * dt / (TAU * dfB) : 1e9;   // en pausa (dt 0) se queda el de antes
    const am = Math.min(tabla(vs, T.amp) * st.red, st.amx), mm = tabla(vs, T.centro), v2 = Math.max(vs, 2.6), aq = suave(vs, 0, 1.6);
    const cm = mezcla(mezcla(18, 30, aq), tabla(v2, T.codo), p.r), ca = mezcla(8 * aq, tabla(v2, T.codoA), p.r) * st.red, ad = tabla(vs, T.adentro) * p.r;
    for (let k = 0; k < 2; k++) {
      const cu = Math.cos(TAU * fr(fB + k * 0.5)), w = 0.5 + 0.5 * cu;
      o.hom[k] = mezcla(mm, 20, ag) + am * (1 - .6 * ag) * cu; o.codo[k] = mezcla(cm, 80, ag) + ca * cu; o.brIn[k] = ad * w * w;
      if (k === 0) o.torC = -tabla(vs, T.pecho) * cu * st.red;    // el hombro del brazo que va delante, delante
    }
    o.hom1 = mezcla(12, 10, p.r); o.abd = mezcla(POSES.reposo[K_.caderaD1], mezcla(2, -2, p.r), p.pl);   // parada, abiertas como en el reposo
    st.listo = true; return o;
  }
  return { T, tabla, estado, salida, paso };
})();
// canales que lleva el ciclo (piernas, cadera, brazos) y de qué pierna es cada uno (0 derecha, 1 izquierda, −1 ninguna)
const _CICLO = [K_.caderaD0, K_.caderaI0, K_.caderaD1, K_.caderaI1, K_.rodillaD, K_.rodillaI, K_.b, K_.hombroD0, K_.hombroI0, K_.hombroD1, K_.hombroI1, K_.codoD, K_.codoI];
const _PIERNA = new Int8Array(20).fill(-1); _PIERNA[K_.caderaD0] = _PIERNA[K_.caderaD1] = _PIERNA[K_.rodillaD] = 0; _PIERNA[K_.caderaI0] = _PIERNA[K_.caderaI1] = _PIERNA[K_.rodillaI] = 1;

// tela de faldones y velo: tiempo (s) para que la curva cambie de lado de punta a punta, velocidad máxima de cada punto respecto
// al cuerpo (m/s) y parte de lo que se mueve la raíz respecto al cuerpo que se lleva la tela entera
const TELA_V = { curva: 0.12, vMax: 10, arrastre: 0.6, giro: 8, detras: 8 };
const PIES_V = [6, 7, 14, 15], PIE_HONDO = 0.06;   // cápsulas de la punta y la suela de cada pie (_cuerpo) y lo que se pueden meter en la fachada (m)

// ---- paredes (docs/DISENO-PAREDES.md): en la pared, Vera corre por la fachada como por el suelo. El cuerpo se apoya en un
// «marco de pared» (arriba, la normal de la fachada levantada hacia el cielo; delante, hacia donde va por la fachada) y el ciclo de
// carrera de siempre pone los pies en la fachada. Solo dibujo: la física de la pared (CFG.pared, jugador.js) no cambia.
const PARED_V = {
  // POSTURA AL SUBIR RECTO (decisión de gusto; cambia solo este número): cuánto se levanta el cuerpo desde la fachada, en grados.
  // 0 = tumbada, perpendicular a la fachada (corre por ella como por el suelo); 90 = de pie. Con 20, estilo parkour de anime, casi
  // tumbada; con 50, más de pie, con el tronco hacia arriba y los pies empujando la fachada. Las piernas siguen perpendiculares a
  // la fachada con cualquier valor (la cadera se dobla lo mismo).
  muSube: 50,
  muRes: 40,          // resbalando, el cuerpo se levanta 40° (rodillas dobladas, casi en cuclillas contra la pared)
  lam: 30,            // de lado, el cuerpo se levanta 30° hacia el cielo (rueda sobre «delante»); en diagonal, a medias
  agacha: 0.17,       // resbalando, la cadera baja 17 cm
  suela: 0,           // altura de la suela en el marco de Vera (la «tierra» del ciclo)
  wEntra: 10, wSale: 10, tope: 8,   // muelle del peso del marco (ω, 1/s) y tope de giro del cuerpo por el marco (°/f a 60 fps)
  wSaleEsquiva: 6,                  // al esquivar desde la pared, el cuerpo se endereza más despacio: con 10, a 30 fps el faldón daba 27,8 cm/f
  fTau: 0.09, fTope: 6,             // «delante» por la fachada: retardo (s) y tope (°/f)
  nTope: 5,                         // la normal (rincón): tope (°/f)
  empuje: 0.06,                     // al saltar desde la pared, el marco aguanta 0,06 s mientras la pierna empuja
  antes: 0.15, anticipa: 0.4,       // se ve venir la fachada 0,15 s antes y el marco llega a 0,4 al tocarla
  giroSale: 400,                    // al salir de la pared, el rumbo visto gira como mucho 400 °/s (en el suelo, 900)
  vientoTau: 0.18,                  // el viento de la tela sigue a la velocidad con 0,18 s de retardo (al entrar la velocidad gira de golpe; con 0,1 y los faldones
                                    // largos de Vera de blanco, la punta pasaba de 25 cm/f a 144 fps)
  subida: 3,                        // m/s de «subir» que se suman al decidir hacia dónde mira: parada o resbalando, mira arriba
};
// nadando en la superficie: contorno más ancho (×1 + ancho) y franja oscura de «borde mojado» hasta «mojado» m por encima del agua
const NADO_V = { ancho: 3.0, mojado: 0.1, canto: 0.45 };
// vectores [x, y, z], cuaterniones [x, y, z, w] y matrices de 9 por columnas (derecha, arriba, atrás); todo sobre listas ya hechas
const Marco = (() => {
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cruz = (a, b, o) => { const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0]; o[0] = x; o[1] = y; o[2] = z; return o; };
  const nor = a => { const m = Math.hypot(a[0], a[1], a[2]) || 1; a[0] /= m; a[1] /= m; a[2] /= m; return a; };
  // gira el vector unitario a hacia b una fracción k del ángulo, como mucho max radianes
  const hacia = (a, b, k, max) => {
    const ang = Math.acos(limita(dot(a, b), -1, 1)); if (ang < 1e-5) { a[0] = b[0]; a[1] = b[1]; a[2] = b[2]; return; }
    const t = Math.min(ang * k, max) / ang; a[0] += (b[0] - a[0]) * t; a[1] += (b[1] - a[1]) * t; a[2] += (b[2] - a[2]) * t; nor(a);
  };
  const deBase = (r, u, b, q) => {
    const m00 = r[0], m10 = r[1], m20 = r[2], m01 = u[0], m11 = u[1], m21 = u[2], m02 = b[0], m12 = b[1], m22 = b[2], tr = m00 + m11 + m22;
    if (tr > 0) { const s = Math.sqrt(tr + 1) * 2; q[3] = 0.25 * s; q[0] = (m21 - m12) / s; q[1] = (m02 - m20) / s; q[2] = (m10 - m01) / s; }
    else if (m00 > m11 && m00 > m22) { const s = Math.sqrt(1 + m00 - m11 - m22) * 2; q[3] = (m21 - m12) / s; q[0] = 0.25 * s; q[1] = (m01 + m10) / s; q[2] = (m02 + m20) / s; }
    else if (m11 > m22) { const s = Math.sqrt(1 + m11 - m00 - m22) * 2; q[3] = (m02 - m20) / s; q[0] = (m01 + m10) / s; q[1] = 0.25 * s; q[2] = (m12 + m21) / s; }
    else { const s = Math.sqrt(1 + m22 - m00 - m11) * 2; q[3] = (m10 - m01) / s; q[0] = (m02 + m20) / s; q[1] = (m12 + m21) / s; q[2] = 0.25 * s; }
    return q;
  };
  // rumbo h: derecha (cos h, 0, sen h), arriba y, atrás (−sen h, 0, cos h)
  const rumbo = (h, q) => { const c = Math.cos(h / 2), s = Math.sin(h / 2); q[0] = 0; q[1] = -s; q[2] = 0; q[3] = c; return q; };
  const slerp = (a, b, t, o) => {
    let c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3], s = 1; if (c < 0) { c = -c; s = -1; }
    let k0 = 1 - t, k1 = t * s; if (c < 0.9995) { const an = Math.acos(c), si = Math.sin(an); k0 = Math.sin((1 - t) * an) / si; k1 = Math.sin(t * an) / si * s; }
    for (let i = 0; i < 4; i++) o[i] = a[i] * k0 + b[i] * k1;
    const m = Math.hypot(o[0], o[1], o[2], o[3]); for (let i = 0; i < 4; i++) o[i] /= m; return o;
  };
  const conj = (a, o) => { o[0] = -a[0]; o[1] = -a[1]; o[2] = -a[2]; o[3] = a[3]; return o; };
  const mul = (a, b, o) => { const x = a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], y = a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], z = a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], w = a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]; o[0] = x; o[1] = y; o[2] = z; o[3] = w; return o; };
  const angulo = q => 2 * Math.acos(Math.min(1, Math.abs(q[3]))) * GRA;   // cuánto gira q, en grados
  const matriz = (q, M) => {
    const x = q[0], y = q[1], z = q[2], w = q[3];
    M[0] = 1 - 2 * (y * y + z * z); M[1] = 2 * (x * y + z * w); M[2] = 2 * (x * z - y * w);
    M[3] = 2 * (x * y - z * w); M[4] = 1 - 2 * (x * x + z * z); M[5] = 2 * (y * z + x * w);
    M[6] = 2 * (x * z + y * w); M[7] = 2 * (y * z - x * w); M[8] = 1 - 2 * (x * x + y * y); return M;
  };
  // cinemática inversa de dos tramos (la de Zancada, sin «cuánto no llega»): cadera (fh, yh) → tobillo (fa, ya); o = [cadera, rodilla]
  const L1 = 0.42, L2 = 0.40, DMAX = 0.80;
  const ik = (fh, yh, fa, ya, o) => {
    const df = fa - fh, dy = Math.max(0.12, yh - ya); let D = Math.sqrt(df * df + dy * dy); if (D > DMAX) D = DMAX; if (D < 0.32) D = 0.32;
    const ck = (L1 * L1 + L2 * L2 - D * D) / (2 * L1 * L2), al = (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D);
    o[1] = 180 - Math.acos(limita(ck, -1, 1)) * GRA; o[0] = (Math.atan2(df, dy) + Math.acos(limita(al, -1, 1))) * GRA; return o;
  };
  return { dot, cruz, nor, hacia, deBase, rumbo, slerp, conj, mul, angulo, matriz, ik, AN: 0.095, Y0: 0.91 - 0.0226, DMAX };
})();

const Vera = {
  centro: new THREE.Vector3(), malla: null, tela: null, n: 0, MAX: 128,
  ha: [80, 0], armaMano: null, tArma: 9, hoja: 0, punta: new THREE.Vector3(), base: new THREE.Vector3(), _wa: Array.from({ length: 12 }, () => [0, 0, 0]),
  vaiven: 0, q: Float32Array.from(POSES.reposo), meta: new Float32Array(20), fase: 0, t: 0, tSuelo: 9, golpe: 0, tLimpia: 9, rueda: 0, vuelta: 0, trompo: 0, forzada: null, gesto: 'golpe1', tGesto: 9, dGesto: 0.3, alfa: 1, hombro: new THREE.Vector3(), mano: new THREE.Vector3(), carrete: new THREE.Vector3(), lado: 1,
  // movimiento (solo dibujo): velocidad de cada canal, rumbo visto y su giro, aceleración, jadeo, respiración y aleteo
  qv: new Float32Array(20), rv: null, wy: 0, acc: 0, iax: 0, iay: 0, iaz: 0, vx0: 0, vy0: 0, vz0: 0, tSalto: 9, tDoble: 9, tQuieta: 0, E: 0, fResp: 0, wResp: 0, pecho: 0, fAleteo: 0, fNado: 0, fPata: 0, tAgua: 0, tFuera: 9, wlA: 0, malas: 0,
  // carrera (§9): el muelle lleva qm y lo que se dibuja (q) es qm con el ciclo encima, con los pesos wl (piernas) y wa (brazos);
  // giro de pelvis, pecho y cabeza alrededor del eje vertical; ángulo de cada pie; la cabeza compensa el bote (cabY)
  ciclo: Zancada.estado(), co: Zancada.salida(), qc: new Float32Array(20), qm: Float32Array.from(POSES.reposo), qAnt: Float32Array.from(POSES.reposo), deuda: new Float32Array(20), wl: 0, wa: 0, torP: 0, torC: 0, torH: 0, cabY: 0, bLento: 0, pieA: [84, 84], wP: [0, 0],
  enSuelo: false, wAt: 0, wFr: 0, kG: 0, gestoBrazos: false, gestoPiernas: false, capR: 1e9, capC: 1e9, tSinGP: 9, alinea: 1, pesosListos: false, esperaPie: false, wlv: 0, wav: 0, _yc: 1, _ys: 0,
  // pared (DISENO-PAREDES §2): peso del marco (wW, con su velocidad), normal y «delante» suavizados (nS, fS), tiempo desde que la
  // pierna empuja al saltar (tEmpuje), modo del fotograma anterior, velocidad del ciclo (vC), flexión de cadera (muG), pendiente de
  // la fachada vista desde las piernas (tla), resbalón (kRes), rumbo del marco (hW), viento de la tela (vS) y listas de trabajo
  wW: 0, wWv: 0, fach: [0, 0, 0, 0], nS: [0, 0, 1], fS: [0, 1, 0], tEmpuje: 9, modoA: '', vC: 0, muG: 0, tla: 0, kRes: 0, hW: 0, rvA: null, vS: [0, 0, 0], vSListo: false,
  _qe: [0, 0, 0, 1], _qw: [0, 0, 0, 1], _qb: [0, 0, 0, 1], _qh: [0, 0, 0, 1], _qc: [0, 0, 0, 1], _qt: [0, 0, 0, 1], _qt2: [0, 0, 0, 1], _q1: [0, 0, 0, 1], _Mb: new Float32Array(9),
  _u: [0, 0, 0], _u2: [0, 0, 0], _r: [0, 0, 0], _b: [0, 0, 0], _f: [0, 0, 0], _nt: [0, 0, 1], _ik: [0, 0], _o3: [0, 0, 0], _ch: { t: 1, nx: 0, ny: 0, nz: 0, id: -1, movil: null }, _d2: { x: 0, z: 0, m: 0 },

  empieza(escena) {
    // cápsula unidad: (cos θ·cos φ, sen θ·cos φ, sen φ, extremo)
    const c = [], ix = [], N = 14, F = [-90, -60, -30, 0, 0, 30, 60, 90];
    F.forEach((f, j) => { for (let i = 0; i <= N; i++) { const t = i / N * TAU, a = f * RAD; c.push(Math.cos(t) * Math.cos(a), Math.sin(t) * Math.cos(a), Math.sin(a), j < 4 ? 0 : 1); } });
    for (let j = 0; j < 7; j++) for (let i = 0; i < N; i++) { const q = j * (N + 1) + i; ix.push(q, q + N + 2, q + N + 1, q, q + 1, q + N + 2); }
    const g = new THREE.InstancedBufferGeometry(); g.setIndex(ix);
    const at = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(this.MAX * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); this[k] = a; };
    at('iA', 'aA'); at('iB', 'aB'); at('iC', 'aC'); g.instanceCount = 0;
    const luz = `
uniform float uAlfa,uMarea; uniform vec2 uNadaSup; varying vec3 vP,vN;
// de noche Vega lleva luz propia, tenue y neutra, y un borde frío: a contraluz tiene que ser lo más claro. Se apaga sola con el
// sol (la fuerza de uSolColor pasa de 1) y bajo el agua. Solo es dibujo: el sigilo no la mira
vec3 luzVega(vec3 a,vec3 n,vec3 V,float propia,float borde){
  float q=1.-clamp(-dot(V,n),0.,1.), k=(1.-smoothstep(.9,1.7,uSolColor.r))*(1.-uAgua);
  return k*(a*vec3(1.,.98,.94)*propia*(.8+.2*n.y)+vec3(.62,.74,1.)*borde*q*q*q*(.65+.35*n.y)); }
vec3 viste(vec3 a,vec3 n,float e){
  vec3 v=vP-uCam; float D=length(v); vec3 V=v/D;
  float sh=sombra(vP,n), nl=dot(n,uLuz);
  vec3 l=mix(uAmbS,uAmbC,.5+.5*n.y)*1.12+uSolColor*(max(0.,nl)*.56+.16*max(0.,nl*.5+.5))*sh;
  float f=pow(1.-clamp(-dot(V,n),0.,1.),3.), k=max(0.,dot(V,uSol));
  vec3 c=a*l+uHalo*f*1.1*(.35+.65*k)*(.35+.65*sh)+a*uHalo*.12+luzVega(a,n,V,.26,.30);
  c+=max(e,0.)*vec3(.036,.745,.539)*3.2+max(-e,0.)*vec3(.05,.28,1.)*1.6;
  float nv=clamp(-dot(V,n),0.,1.), fw=fwidth(nv)*(1.+${NADO_V.ancho.toFixed(2)}*uNadaSup.y), bo=(1.-smoothstep(fw*1.3,fw*3.2,nv))*(1.-step(1e-4,abs(e)));   // contorno de unos 2 px
  c=mix(c,vec3(.012,.02,.035),bo*.95);
  // nadando en la superficie solo asoma la capucha blanca sobre el agua clara: borde mojado oscuro justo encima del agua
  float mo=uNadaSup.y*(1.-smoothstep(0.,${NADO_V.mojado.toFixed(3)},vP.y-uNadaSup.x))*step(-.05,vP.y-uNadaSup.x);
  c=mix(c,vec3(.012,.02,.035),mo*.85);
  c=mix(c,vec3(.01,.06,.08),uNadaSup.y*(1.-smoothstep(0.,${NADO_V.canto.toFixed(2)},nv))*.8);   // y un canto azul marea oscuro: la silueta se lee sobre el agua clara
  return conNiebla(c,vP);
}
#ifdef BAJO_SUP
// con oleaje (tras la M7) la superficie no es plana: la misma altura que el parche del mar (materiales.js), punto por punto
uniform vec3 uVera; uniform float uOlaV;
` + GLSL_OLEAJE + `
float nivelMar(vec2 p){ if(uOlaV<=0.) return uNadaSup.x; float d=length(p-uCam.xz); return uNadaSup.x+olas(p,d).x*uOlaV*smoothstep(300.,235.,d)*(.12+.88*smoothstep(5.,26.,length(p-uVera.xz))); }
#endif
void transparenta(){
  #ifdef BAJO_SUP
  if(uCam.y<nivelMar(uCam.xz)+.02||vP.y>nivelMar(vP.xz)) discard;
  #endif
  if(uAlfa<.99&&fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>uAlfa) discard; }
// lo que queda bajo la superficie con la cámara fuera (BAJO_SUP, segunda pasada después del mar): teñido de agua y con la
// profundidad del punto de la superficie que hay delante (6 cm hacia la cámara), así el mar no la tapa y un muro o un puente sí.
// Con oleaje, ese punto se busca en la superficie con olas (tres pasos: con el plano, una cresta de 3 cm ya la tapaba).
// Lo que hay detrás de la superficie se suma comprimido (1 cm por metro, hasta 5): si no, todo Vega quedaba a la misma profundidad
// y el forro, la espalda y la cara de delante se pisaban a puntos
#ifdef BAJO_SUP
uniform mat4 projectionMatrix;
vec3 sumerge(vec3 c){
  vec3 v=vP-uCam; float L=length(v), vy=min(v.y,-1e-4), h=uNadaSup.x, s=(h-uCam.y)/vy*L;
  if(uOlaV>0.) for(int i=0;i<3;i++){ vec3 x=uCam+v/L*clamp(s,0.,L); h=nivelMar(x.xz); s=(h-uCam.y)/vy*L; }
  vec4 q=projectionMatrix*viewMatrix*vec4(uCam+v/L*max(0.,s-.06+.01*min(L-s,5.)),1.);
  gl_FragDepth=clamp(q.z/q.w*.5+.5,0.,1.);
  vec3 agua=vec3(.0123,.0685,.0931)*(uAmbC+uSolColor*.25)*2.2;
  return mix(c,agua,.3+.3*smoothstep(0.,3.,h-vP.y)); }
#else
vec3 sumerge(vec3 c){ return c; }
#endif`;
    this.u = Object.assign({ uAlfa: { value: 1 }, uMarea: { value: 0.6 }, uNadaSup: { value: new THREE.Vector2(CFG.mar.nivel, 0) }, uOlaV: { value: 0 }, uRopa: { value: new Float32Array(15) } }, U);
    const m = new THREE.ShaderMaterial({ uniforms: this.u, extensions: { derivatives: true }, vertexShader: `varying vec3 vP,vN;
attribute vec4 iA,iB,iC; varying vec4 vC;
void main(){
  vec3 d=iB.xyz-iA.xyz; float l=length(d); vec3 w=l>1e-5?d/l:vec3(0.,1.,0.), u=normalize(abs(w.y)<.9?cross(vec3(0.,1.,0.),w):cross(vec3(1.,0.,0.),w)), v=cross(w,u);
  vec3 n=u*position.x+v*position.y+w*position.z; float r=mix(iA.w,iB.w,position.w);
  vP=mix(iA.xyz,iB.xyz,position.w)+n*r; vN=n; vC=vec4(iC.rgb,iC.a); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
}`, fragmentShader: GLSL_COMUN + GLSL_SOMBRA + luz + `
varying vec4 vC; void main(){ transparenta(); vec3 c=viste(vC.rgb,normalize(vN),vC.a); gl_FragColor=vec4(sumerge(c),1.); }` });
    // Three declara position como vec3: el extremo va aparte
    m.vertexShader = m.vertexShader.replace(/position\.w/g, 'aExt').replace('attribute vec4 iA', 'attribute float aExt; attribute vec4 iA');
    const p3 = new Float32Array(c.length / 4 * 3), ex = new Float32Array(c.length / 4); for (let i = 0; i < ex.length; i++) { p3[i * 3] = c[i * 4]; p3[i * 3 + 1] = c[i * 4 + 1]; p3[i * 3 + 2] = c[i * 4 + 2]; ex[i] = c[i * 4 + 3]; }
    g.setAttribute('position', new THREE.BufferAttribute(p3, 3)); g.setAttribute('aExt', new THREE.BufferAttribute(ex, 1));
    this.malla = new THREE.Mesh(g, m); this.malla.frustumCulled = false; this.malla.layers.enable(4); escena.add(this.malla);
    this._bajoSup(this.malla);

    // chaquetón: tronco en anillos y dos faldones
    const A = this.anillos = [[0.83, 0.218, 0.16, -0.008], [0.92, 0.208, 0.156, -0.004], [0.975, 0.18, 0.138, 0], [1.0, 0.152, 0.118, 0.002], [1.05, 0.143, 0.11, 0], [1.14, 0.153, 0.115, 0], [1.24, 0.176, 0.124, 0.002], [1.33, 0.193, 0.129, 0.006], [1.395, 0.188, 0.12, 0.01], [1.44, 0.142, 0.1, 0.012], [1.475, 0.088, 0.082, 0.01]], L = this.L = 20, FIL = this.FIL = 6, COL = this.COL = 5;
    const nt = A.length * (L + 1), nf = FIL * COL, nv = nt + 3 * nf; this.nt = nt; this.nf = nf;
    const h = new THREE.BufferGeometry(), loc = new Float32Array(nv * 4), iy = [];
    this.tP = new THREE.BufferAttribute(new Float32Array(nv * 3), 3); this.tN = new THREE.BufferAttribute(new Float32Array(nv * 3), 3); this.tP.setUsage(THREE.DynamicDrawUsage); this.tN.setUsage(THREE.DynamicDrawUsage);
    A.forEach((a, j) => { for (let i = 0; i <= L; i++) { const t = i / L * TAU, k = (j * (L + 1) + i) * 4; loc[k] = Math.sin(t) * a[1]; loc[k + 1] = a[0]; loc[k + 2] = -Math.cos(t); loc[k + 3] = 0; } });
    for (let j = 0; j < A.length - 1; j++) for (let i = 0; i < L; i++) { const q = j * (L + 1) + i; iy.push(q, q + L + 2, q + 1, q, q + L + 1, q + L + 2); }
    for (let f = 0; f < 3; f++) for (let j = 0; j < FIL; j++) for (let i = 0; i < COL; i++) { const k = nt + f * nf + j * COL + i; loc[k * 4] = i / (COL - 1) * 2 - 1; loc[k * 4 + 1] = j / (FIL - 1); loc[k * 4 + 2] = f; loc[k * 4 + 3] = 1; if (j < FIL - 1 && i < COL - 1) iy.push(k, k + COL, k + 1, k + 1, k + COL, k + COL + 1); }
    h.setAttribute('position', this.tP); h.setAttribute('normal', this.tN); h.setAttribute('aL', new THREE.BufferAttribute(loc, 4)); h.setIndex(iy);
    const mt = new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide, extensions: { derivatives: true }, vertexShader: `attribute vec4 aL; varying vec4 vL; varying vec3 vP,vN; void main(){ vP=position; vN=normal; vL=aL; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
      fragmentShader: GLSL_COMUN + GLSL_SOMBRA + luz + `
varying vec4 vL; uniform vec3 uRopa[5];   // chaqueta, capucha, ribete, forro e interior (Vera._viste)
void main(){
  transparenta(); vec3 V=normalize(vP-uCam), n=normalize(vN), blanco=uRopa[0], coral=uRopa[1], pet=uRopa[2], can=blanco, cin=pet, fin=uRopa[4], fba=pet, velo=coral, vin=uRopa[3], a=blanco; float e=0.;
  if(vL.w<.5){
    float y=vL.y, s=vL.z, x=vL.x; if(dot(n,V)>0.) n=-n;
    float w=fwidth(y)*.7+.0005, at=smoothstep(-.1,.0,s);
    float yo=smoothstep(1.262-w,1.262+w,y+x*x*1.2)*(1.-smoothstep(1.425-w,1.425+w,y))*at; a=mix(a,can,yo);
    float ri=(smoothstep(1.272-w,1.272+w,y+x*x*1.2)-smoothstep(1.281-w,1.281+w,y+x*x*1.2))*at; a=mix(a,blanco,ri);
    a=mix(a,coral,smoothstep(1.425-w,1.425+w,y));                             // cuello
    a=mix(a,pet,1.-smoothstep(.856-w,.856+w,y)); a=mix(a,cin,(smoothstep(.985-w,.985+w,y)-smoothstep(1.032-w,1.032+w,y)));  // cinturón
    float wx=fwidth(x)*.7+.0005, li=(1.-smoothstep(.009-wx,.009+wx,abs(x)))*step(.4,s)*smoothstep(1.035,1.045,y)*(1.-smoothstep(1.225,1.235,y));
    float lle=step((y-1.04)/.195*.4+.6,uMarea); a=mix(a,vec3(.012,.1,.11),li); e=li*lle*(1.+.25*sin(uT*6.283)*step(.99,uMarea));
    float fr=(1.-smoothstep(.006-wx,.006+wx,abs(x)))*step(s,-.4); a*=1.-.5*fr;
    float co=1.-.1*smoothstep(.0,.012,.006-abs(abs(x)-.1))*at; a*=co; a*=.93+.1*smoothstep(.95,1.2,y);
  } else {
    float w=fwidth(vL.y)+.001; bool fuera=dot(n,V)<0.; if(!fuera) n=-n;
    if(vL.z>1.5){ a=fuera?velo:vin; a*=1.-.14*smoothstep(.6,.99,abs(vL.x)); a*=1.-.06*vL.y; }
    else { a=fuera?blanco:fin; a=mix(a,fuera?fba:fin*.6,smoothstep(.94-w,.94+w,vL.y)); a*=1.-.25*smoothstep(.86,.99,abs(vL.x)); }
    float an=1.+${NADO_V.ancho.toFixed(2)}*uNadaSup.y, bx=fwidth(vL.x)*1.6*an, by=fwidth(vL.y)*1.6*an; a*=1.-.85*max(smoothstep(1.-bx,1.,abs(vL.x)),smoothstep(1.-by,1.,vL.y));   // ribete
  }
  gl_FragColor=vec4(sumerge(viste(a,n,e)),1.);
}` });
    this.tela = new THREE.Mesh(h, mt); this.tela.frustumCulled = false; this.tela.layers.enable(4); escena.add(this.tela);
    this._bajoSup(this.tela);

    // cadenas: 2 faldones de 5 tramos y 9 mechones de 3
    this.cad = [];
    const cadena = (n, largo, o) => { const k = Object.assign({ n, largo, p: new Float32Array((n + 1) * 3), q: new Float32Array((n + 1) * 3), raiz: [0, 0, 0] }, o); this.cad.push(k); return k; };
    this.fal = [-1, 1].map(s => cadena(this.FIL - 1, 0.15, { s, aire: 7, peso: 18, tela: true })); this.fal.push(cadena(this.FIL - 1, 0.098, { s: 0, l: [0, 1.645, 0.155], velo: true, aire: 10, peso: 15, tela: true, w0: 0.1, dw: 0.017 }));
    this.pelo = [];
    this.pila = Array.from({ length: 64 }, () => [0, 0, 0]);
    this.col = {}; for (const [k, h2] of Object.entries({ pet: '#D6D0C4', piel: '#D99B78', cobre: '#2A1F1B', brillo: '#2A1F1B', bota: '#F2EFE8', blanco: '#EEECE6', coral: '#F0EEE9', marea: '#1C5A5C', ojo: '#1A2E5C', boca: '#9C4A3C', velo: '#F0EEE9', veloIn: '#D6D2CA', iris: '#3586F0', puno: '#EEECE6', banda: '#B9AE9C', pupila: '#0D1220', ojoF: '#2A6FE0', irisF: '#3A92FF', chispa: '#7CC4FF', labio: '#B36458', mechon: '#3A2A22' })) this.col[k] = lineal(h2);
    this.W = { x: 0, y: 0, z: 0, M: Float32Array.of(1, 0, 0, 0, 1, 0, 0, 0, 1), piv: 0.95, dy: 0 };   // M: el giro del cuerpo entero, por columnas (derecha, arriba, atrás)
    Eventos.cuando('aterriza', (j, g) => { this.tSuelo = 0; this.golpe = g; this.E = Math.min(1, this.E + 0.5 * limita((g - 4) / 32, 0, 1)); });
    const cortaGolpe = () => { if (this.gesto.startsWith('golpe') || this.gesto === 'rebota') this.tGesto = 9; };
    for (const evento of ['salta', 'dobleSalto', 'esquiva']) Eventos.cuando(evento, cortaGolpe);
    Eventos.cuando('salta', () => { this.tSalto = 0; });
    Eventos.cuando('dobleSalto', (j, gira) => { this.tDoble = 0; this.gDoble = Opciones.movimientoReducido ? 0 : limita((gira || 0) * GRA, -CFG.aereo.doble.tronco, CFG.aereo.doble.tronco); });
    Eventos.cuando('saltaPared', () => { this.tEmpuje = 0; }); Eventos.cuando('trepa', () => { this.tEmpuje = 0; });
    Eventos.cuando('limpia', () => { this.tLimpia = 0; this.lado = -this.lado; this.rueda = this.lado * 360; });
    Eventos.cuando('geiser', () => { this.rueda = 0; });
    Eventos.cuando('golpe', (j, i, u) => {
      this.tGesto = 0; this.dGesto = 0.3; this.gesto = i === 4 ? 'golpe3' : 'golpe' + i;
      if (u) { const T = GESTO_DE[u.arma], pr = T && AIRE_PROPIO[u.tipo] && T[AIRE_PROPIO[u.tipo]], g = u.tipo === 'hunde' ? GESTOS_REMATE[u.arma][u.lado < 0 ? 1 : 0] : pr || AIRE_G[u.tipo] || T && T[u.tipo]; if (g) this.gesto = Array.isArray(g) ? (pr || AIRE_G[u.tipo] ? g[u.n % g.length] : g[Math.min(u.n, g.length - 1)]) : g; if (GESTOS[this.gesto]) this.dGesto = GESTOS[this.gesto].fin + 0.15; this.armaMano = u.arma === 'patadas' ? null : u.arma; this.tArma = 0; }
    });
    Eventos.cuando('bajaMoto', causa => {
      if (causa === 'choque' || causa === 'marcha') this.tBajaMoto = 0;
      if (causa === 'choque' && !Opciones.movimientoReducido) this.tRodarMoto = 0;
    });
    Eventos.cuando('subeMoto', () => { this.tRodarMoto = this.tBajaMoto = 9; this.vuelta = 0; });
    Eventos.cuando('impacto', () => { if (!Combos.remate && Jugador.modo !== 'suelo' && Jugador.modo !== 'moto') { this.tGesto = 0; this.gesto = 'rebota'; this.dGesto = 0.42; this.rueda = 0; this.vuelta = 360; } });
    Eventos.cuando('herida', () => { this.tGesto = 0; this.gesto = 'herida'; this.dGesto = 0.3; });
    Eventos.cuando('remolino', () => { this.tGesto = 0; this.gesto = 'gira'; this.dGesto = 0.6; this.trompo = 720; });
    // el juego de verdad empieza como las pruebas (Juego.reinicia, que solo usan ellas): hasta el 2026-12-20, fNado y tAgua solo se
    // ponían a 0 ahí; jugando, fNado era undefined, al primer fotograma en el agua daba NaN y Vega desaparecía para siempre
    this.reinicia(); this.anima(0.05); this.anima(0.05);
  },
  paraSombra() {},

  // ---- cada fotograma: elegir postura, mezclar, colocar articulaciones
  // una escena manda la postura (y la pone de golpe: siempre es en un corte de plano); null la devuelve al juego
  // En el tren no hay corte de plano. El muelle lleva a Vega hasta el asiento o la barra.
  // los colores comprados en Las Agujas: { id, nombre, colores } con un color por papel. El modelo nuevo solo tiene que cambiar este reparto
  _viste(r) {
    this.ropa = r.id; const c = r.colores, C = this.col;
    C.blanco = C.puno = lineal(c.chaqueta); C.coral = C.velo = lineal(c.capucha); C.pet = lineal(c.pantalon);
    C.bota = lineal(c.botas); C.banda = lineal(c.ribete); C.veloIn = lineal(c.forro);
    [C.blanco, C.velo, C.banda, C.veloIn, lineal(c.interior)].forEach((q, i) => this.u.uRopa.value.set([q.r, q.g, q.b], i * 3));
  },
  fuerza(n) { this.forzada = n || null; if (n && n !== 'sentada' && n !== 'barra') { this.q.set(POSES[n]); this.qm.set(POSES[n]); this.qv.fill(0); this.kG = 0; this.rv = Jugador.rumbo; this._paredCero(); } },
  // el marco de pared, fuera (en un corte de plano y al reiniciar)
  _paredCero() {
    this.wW = this.wWv = this.vC = this.muG = this.tla = this.kRes = this.hW = 0; this.tEmpuje = 9; this.modoA = this.ultPisa = this.vieneDe = ''; this.tPisa = this.tPostEsq = this.tSinGP = 9; this.capR = this.capC = 1e9; this.rvA = null; this.vSListo = false;
    this.nS[0] = 0; this.nS[1] = 0; this.nS[2] = 1; this.fS[0] = 0; this.fS[1] = 1; this.fS[2] = 0;
  },
  // todo lo del dibujo a cero (Juego.reinicia): nada de esto toca la simulación, pero así dos partidas iguales se ven iguales
  reinicia() {
    this.tRodarMoto = this.tBajaMoto = 9;
    this.q.set(POSES.reposo); this.forzada = null; this.fase = this.t = this.golpe = this.rueda = this.vuelta = this.trompo = 0;
    this.tSuelo = this.tLimpia = this.tGesto = 9; this.gesto = 'golpe1'; this.dGesto = 0.3; this.ha[0] = 80; this.ha[1] = 0; this.armaMano = null; this.tArma = 9; this.hoja = 0; if (typeof Estela !== 'undefined') Estela.limpia();
    this.ux = this.uy = this.uz = undefined; for (const k of this.cad || []) k.lista = false;
    this.qv.fill(0); this.rv = null; this.wy = this.acc = this.iax = this.iay = this.iaz = this.vx0 = this.vy0 = this.vz0 = 0; this.tSalto = this.tDoble = 9; this.gDoble = 0;
    this.tQuieta = this.E = this.fResp = this.wResp = this.pecho = this.fAleteo = this.fNado = this.fPata = this.tAgua = 0; this.tFuera = 9;
    this.qm.set(POSES.reposo); this.qAnt.set(POSES.reposo); this.deuda.fill(0); this.ciclo = Zancada.estado(); this.pieA[0] = this.pieA[1] = 84; this.wP[0] = this.wP[1] = 0;
    this.wl = this.wa = this.wlA = this.wlv = this.wav = this.torP = this.torC = this.torH = this.cabY = this.bLento = this.wAt = this.wFr = this.kG = 0; this.alinea = 1;
    this.enSuelo = this.gestoBrazos = this.gestoPiernas = this.pesosListos = false; this._paredCero();
  },
  _meta(dt) {
    const j = Jugador, m = this.meta, P = POSES, h = j.velH(), sube = Math.atan2(j.v.y, Math.max(h, 0.5)) * GRA;
    const pon = (a, k = 1) => { for (let i = 0; i < 20; i++) m[i] = k >= 1 ? a[i] : m[i] + (a[i] - m[i]) * k; };
    // de qué modo de pie (suelo o pared) viene si ha pasado por el aire solo un instante (< 15 ms, menos de un fotograma de 1/60): a 144 fps, saltar hacia la
    // pared desde el suelo da un fotograma en el aire, y el ciclo volvía a empezar al tocar la fachada (rodilla 29 °/f)
    const pisa = j.modo === 'suelo' || j.modo === 'pared'; this.vieneDe = this.tPisa < 0.015 ? this.ultPisa : '';
    if (pisa) { this.tPisa = 0; this.ultPisa = j.modo; } else this.tPisa += dt;
    this.tPostEsq = j.modo === 'esquiva' ? 0 : this.tPostEsq + dt;
    let tau = 0.1; this.tSuelo += dt; this.tLimpia += dt; this.tSalto += dt; this.tDoble += dt; this.tFuera = j.modo === 'nado' || j.modo === 'aupa' ? 0 : this.tFuera + dt;
    this.E = (j.modo === 'suelo' || j.modo === 'pared') && h > 8 ? Math.min(1, this.E + 0.25 * dt) : this.E * Math.exp(-dt / 4);   // jadeo
    const r = this._respira(dt, j.modo === 'suelo' && h < 0.4 && !this.forzada), bal = Opciones.movimientoReducido ? 0.5 : 1;
    if (this.forzada) { this.enSuelo = false; pon(P[this.forzada]); m[K_.tronco] += Math.sin(this.t * 1.57) * 1.5 * bal + this.vaiven; return this.forzada === 'sentada' || this.forzada === 'barra' ? CFG.estaciones.sienta.mezcla / 3.5 : tau; }
    this.tBajaMoto += dt;
    if (j.modo === 'aire' && this.tBajaMoto < .18 && j.tPulsado > .18) {
      this.enSuelo = this.gestoBrazos = this.gestoPiernas = false;
      pon(P.caida); return .115;
    }
    if (j.modo === 'moto' || Moto.bajando > 0) {
      this.enSuelo = this.gestoBrazos = this.gestoPiernas = false;
      const sube = j.modo === 'moto', u = sube ? Math.min(1,Moto.t/CFG.moto.sube) : Moto.bajando/CFG.moto.baja;
      pon(P.reposo); pon(Moto.aire ? P.motoSalto : Moto.derrapa ? P.motoDerrape : Moto.caballito ? P.motoCaballito : P.moto, suave(u,0,.7));
      if (Moto.derrapa && Moto.incl > 0) {
        for (const i of [2,3,8,9]) { const d = m[i]; m[i] = m[i+2]; m[i+2] = d; }
        const d = m[K_.rodillaD]; m[K_.rodillaD] = m[K_.rodillaI]; m[K_.rodillaI] = d;
      }
      if (Camara.primera) { const k = suave(u,.2,1); m[K_.tronco] = mezcla(m[K_.tronco],Math.min(m[K_.tronco],CFG.moto.ojos.tronco),k); m[K_.cabeza] = mezcla(m[K_.cabeza],-6,k); }   // más erguida: el pecho queda detrás de los ojos
      const pierna = Math.sin(PI*u);
      m[K_.caderaD0] = mezcla(m[K_.caderaD0],95,pierna); m[K_.caderaD1] = mezcla(m[K_.caderaD1],40,pierna);
      m[Moto.incl>0 ? K_.caderaD1 : K_.caderaI1] += 12*Math.abs(Moto.incl)/CFG.moto.inclina.max;
      return .105;
    }
    const corre = k => { pon(P.corre, k); m[K_.tronco] = mezcla(m[K_.tronco], this.co.tronco, k); };   // en el suelo, piernas y brazos los pone encima el ciclo
    this.ciclo.agacha = j.modo === 'suelo' && j.agachaK > .001 ? j.agachaK : 0;
    this.ciclo.baja = this.ciclo.agacha ? Math.max(0, P.reposo[K_.b] - this.qm[K_.b]) : 0;
    const estaba = this.enSuelo; this.enSuelo = j.modo === 'suelo';
    if (j.modo === 'suelo') {
      // el ciclo da la fase en el suelo; al aterrizar sigue desde la del aire. v: la velocidad hacia donde mira (de lado o atrás, se apaga)
      // (al bajar de la pared, el ciclo sigue: ya corría por la fachada)
      if (!estaba && this.modoA !== 'pared' && !this.vieneDe) { this.ciclo.listo = false; this.ciclo.fase = this.fase; }
      const vr = this.rv ?? j.rumbo, hf0 = j.v.x * Math.sin(vr) - j.v.z * Math.cos(vr), hf = Camara.primera ? Math.abs(hf0) : hf0; this.alinea = h > 0.3 ? suave(hf / h, 0.3, 0.8) : 1;
      this.vC = h; this.ciclo.red = Opciones.movimientoReducido ? 0.5 : 1; this.ciclo.parar = this.wl < 0.003; this.ciclo.frena = this.esperaPie; Zancada.paso(this.ciclo, Math.max(0, hf), dt, this.co); this.fase = this.ciclo.fase; this.rueda = 0;   // parar: el ciclo se aparca solo cuando ya no se ve (con wl 0,02 el pie aún resbalaba 10 cm)
      pon(P.reposo); m[K_.tronco] += Math.sin(this.t * 1.57) * 1.5 * bal; m[K_.hombroD0] += Math.sin(this.t * 1.57) * 2 * bal; m[K_.hombroI0] -= Math.sin(this.t * 1.57 + 0.4) * 2 * bal;
      // quieta: respira (hombros arriba al inspirar, la cabeza compensa) y, al rato, pasa el peso de un pie al otro
      const hondo = 1 + this.E; m[K_.hombroD1] -= 3 * r * hondo; m[K_.hombroI1] -= 3 * r * hondo; m[K_.cabeza] += r * hondo;
      this.tQuieta = h < 0.4 ? this.tQuieta + dt : 0; const wp = suave(this.tQuieta, 1, 2) * (Opciones.movimientoReducido ? 0.5 : 1);
      if (wp > 0) { const s = Math.sin(this.t * TAU / 7.3); m[K_.a] += 1.5 * s * wp; const dD = 6 * Math.max(0, s) * wp, dI = 6 * Math.max(0, -s) * wp; m[K_.rodillaD] += dD; m[K_.rodillaI] += dI; m[K_.caderaD0] += dD; m[K_.caderaI0] += dI; m[K_.b] -= 0.004 * Math.abs(s) * wp; }
      // (la pierna que descansa dobla rodilla y cadera lo mismo: la espinilla sigue vertical y la bota plana. Con solo la rodilla y la
      // cadera 1,5 cm más baja, la punta de la bota se metía 2,5 cm en el suelo)
      if (h > 0.4) corre(Math.min(1, h / 3));
      // peso al arrancar y al frenar; hacia dentro de la curva al girar
      m[K_.tronco] += limita(this.acc * 0.3, -10, 12);
      this.wFr = !j.agacha && this.acc < -15 && this.tSuelo > 0.12 ? limita((-this.acc - 15) / 25, 0, 1) * 0.8 * suave(h, 1, 3) : 0;   // sin corte al bajar de 2 m/s
      if (this.wFr > 0) pon(P.frena, this.wFr);
      if (h > 3) m[K_.a] += limita(this.wy * h * 0.5, -20, 20);
      if (this.ciclo.agacha) {
        const k = this.ciclo.agacha, anda = suave(h, .2, 1.2);
        pon(P.agachada, k); pon(P.agachadaAnda, k * anda); if (j.desliza > 0) pon(P.desliza, k * suave(j.desliza, 0, 0.18));
        m[K_.cabeza] += k * r * .5; m[K_.a] += k * wp * .75 * Math.sin(this.t * TAU / 7.3);
      }
      // aterrizaje: baja, aguanta y sube, más hondo y más largo cuanto más fuerte llega
      const I = limita((this.golpe - 4) / 32, 0, 1), tc = 0.07 + 0.05 * I, th = 0.04 + 0.1 * I, tr = 0.16 + 0.3 * I, x = this.tSuelo;
      // wAt, para el ciclo: el aterrizaje cuenta desde que toca, sin la bajada (si no, el ciclo entraba antes de que Vera se agachara)
      this.wAt = (x < tc + th ? 1 : 1 - suave(x, tc + th, tc + th + tr)) * mezcla(0.45, 1, I) * (h > 6 ? 0.55 : 1) * (this.golpe > 3 ? 1 : 0);
      const w = (x < tc ? suave(x, 0, tc) : 1) * this.wAt;
      if (w > 0.001) { pon(P.aterriza, w); tau = 0.05 / 1.2; } else tau = 0.07;
      if (Guion.fase === 'flexion') { pon(P.aterriza, 0.55); m[K_.b] = -0.2; m[K_.hombroD0] = m[K_.hombroI0] = -50; tau = 0.1; }
    } else if (j.modo === 'ola' || j.modo === 'rompiente' || j.modo === 'lanza' && Combate.conOla) {
      const a = Ola.a * GRA, k = tramo(a, 5, 55); pon(P.ola); tau = 0.09; this.rueda = 0;
      m[K_.c] = -a * 0.5; m[K_.a] = limita(Ola.giroLado * 16, -32, 32) + 6; m[K_.rodillaD] += k * 22; m[K_.rodillaI] += k * 26; m[K_.b] -= k * 0.05; m[K_.hombroD0] += k * 36; m[K_.tronco] += k * 8; m[K_.hombroD1] += Math.sin(this.t * 7) * 4; m[K_.hombroI1] += Math.sin(this.t * 6 + 1) * 4;
    } else if (j.modo === 'pared') tau = this._paredMeta(dt, pon);
    // planeo (por cualquier camino): tendida como en la Bruma, brazos abiertos y algo de alabeo al girar (Raül, v20261221k: «en horizontal
    // no en vertical», DISENO-H5-2 §9.60); la misma tau que la Bruma, así el paso de una a otro es suave
    else if (j.modo === 'aire' && j.planea) { pon(P.bruma); m[K_.c] = limita(70 - sube * 0.4, 55, 85); m[K_.hombroD1] = m[K_.hombroI1] = 70; m[K_.a] = limita(j.giroLado * 22, -40, 40); tau = 0.13; }
    else if (j.modo === 'bruma') { pon(P.bruma); m[K_.c] = limita(70 - sube * 0.4, 50, 100); m[K_.a] = limita(j.giroLado * 22, -50, 50); m[K_.hombroD1] += Math.sin(this.t * 9) * 2; tau = 0.13; }
    else if (j.modo === 'nado' || j.modo === 'aupa') tau = this._nada(dt, pon, sube, h);
    else {
      const pica = (!j.cSucia && Entrada.tiene('picado') || j.picadoGuion) || (j.v.y < -26 && j.tAire > 0.5);
      if (pica && j.v.y < 2) { pon(P.picado); m[K_.c] = limita(90 - sube, 95, 158); tau = 0.16; this.rueda *= 0.9; }
      else if (this.tLimpia < 0.5 && j.v.y > 0) { pon(P.estira); m[K_.c] = 10 + sube * 0.1; tau = 0.07; }
      else if (j.v.y > 3) { pon(P.sube); m[K_.c] = limita(h * 0.5, 0, 24); tau = 0.12; if (this.tSalto < 0.3) { pon(P.impulso, 1 - suave(this.tSalto, 0.12, 0.3)); tau = 0.09; } }   // el empujón del salto
      else { pon(P.caida); m[K_.c] = 6 + Math.min(34, h * 0.8); const s = Math.sin(this.t * 5.2) * 8; m[K_.hombroD1] += s; m[K_.hombroI1] -= s; m[K_.hombroD0] += s; m[K_.caderaD0] += s * 0.6; m[K_.caderaI0] -= s * 0.6; tau = 0.17; }
      if (this.tDoble < 0.25 && !pica) { pon(P.dobleSalto, 1 - suave(this.tDoble, 0.12, 0.25)); if (this.gDoble) m[K_.g] -= this.gDoble * suave(this.tDoble, 0, 0.12) * (1 - suave(this.tDoble, 0.12, 0.25)); tau = 0.12; }   // doble salto: rodillas al pecho; con giro de más de 45°, el tronco hacia la nueva dirección (DISENO-AIRE §3)
      m[K_.a] += limita(j.giroLado * 14, -35, 35);
      // prepara el aterrizaje: los pies abajo antes de tocar (el picado necesita más tiempo para ponerse de pie)
      if (j.v.y < -2) {
        const ti = (j.p.y - Mundo.alturaBajo(j.p.x, j.p.z, j.p.y + 0.1)) / -j.v.y, zb = this._zambulle(j, pica);
        if (zb) { const w = 1 - suave(ti, 0.12, 0.5); if (w > 0) { pon(P.bucea, w); m[K_.c] = mezcla(m[K_.c], limita(90 - sube, 30, 150), w); tau = mezcla(tau, 0.12, w); } }   // va a zambullirse: la flecha, medio segundo antes de tocar
        else if (!zb) { const w = 1 - suave(ti, 0.06, m[K_.c] > 60 ? 0.45 : 0.28); if (w > 0) { pon(P.recibe, w); tau = mezcla(tau, 0.05, w); } }
      }
    }
    // recién saltada desde la pared, el empujón (0,3 s; el marco aguanta mientras la pierna empuja: _marco)
    if (j.modo === 'aire' && this.tEmpuje < 0.3) { pon(P.impulso, 1 - suave(this.tEmpuje, 0.1, 0.3)); tau = 0.06; }
    if (j.modo === 'lanza' && !Combate.conOla) { pon(P.lanza); m[K_.c] = limita(90 - sube, 20, 150); tau = 0.035; }
    else if (j.modo === 'esquiva') { pon(P.esquiva); tau = 0.035; }
    // golpes: contacto y aguante hasta 0,15 s, vuelta hasta 0,42 s; entre golpes del combo, en guardia
    this.tGesto += dt;
    const libre = j.modo !== 'lanza' && j.modo !== 'ola' && j.modo !== 'rompiente' && j.modo !== 'esquiva', golpe = this.gesto.startsWith('golpe'), GS = GESTOS[this.gesto], fin = GS ? GS.fin : golpe ? 0.42 : this.dGesto, G = CFG.golpe;
    this.tArma += dt;
    if (libre && j.modo === 'suelo' && Combate.toque > 0 && Combate.tGolpe < G.encadena) { pon(P.guardia, 1 - suave(Combate.tGolpe, G.encadena - 0.2, G.encadena)); tau = 0.08; }
    // golpe, esquiva o guardia: el ciclo de piernas (golpe y esquiva) o el de brazos (también la guardia) se apaga
    this.gestoPiernas = libre && this.tGesto < fin || j.modo === 'esquiva';
    this.gestoBrazos = this.gestoPiernas || libre && j.modo === 'suelo' && Combate.toque > 0 && Combate.tGolpe < G.encadena;
    // el puño (§9.16.4): cerrado en el golpe y en la guardia del combo; se abre y se cierra en unos fotogramas (τ 0,04 s)
    if (dt > 0) this.kG = tiende(this.kG, libre && (golpe && this.tGesto < fin || j.modo === 'suelo' && Combate.toque > 0 && Combate.tGolpe < G.encadena) ? 1 : 0, 0.04, dt);
    if (libre && Defensa.ventana && j.modo === 'suelo') { pon(P.guardia); tau = 0.045; this.gestoBrazos = true; }
    if (libre && Tiendas.t > 0 && this.tGesto >= fin) { m[K_.hombroD0] = P.bebe[K_.hombroD0]; m[K_.hombroD1] = P.bebe[K_.hombroD1]; m[K_.codoD] = P.bebe[K_.codoD]; m[K_.cabeza] = P.bebe[K_.cabeza]; tau = Math.min(tau, .08); this.gestoBrazos = this.gestoBrazos || j.modo === 'suelo'; }
    if (libre && Combos.surtidor && this.tGesto >= fin && j.modo !== 'nado') { pon(P.surtidor); tau = 0.06; this.gestoBrazos = true; }
    if (libre && j.modo === 'suelo' && Combos.tY > 0.15 && this.tGesto >= fin) { pon(P.golpeLanzaCarga, suave(Combos.tY, 0.15, 0.3)); tau = 0.08; this.gestoPiernas = this.gestoBrazos = true; }
    const rem = Combos.remate;
    if (rem) {
      const t = rem.t, k = suave(t, rem.contacto - .13, rem.contacto - .035);
      const carga = rem.posicion === 'aire' ? 'golpeAireFa' : rem.posicion === 'pared' ? 'golpeLanzaCarga' :
        rem.posicion === 'espalda' ? 'golpeSigiloEntra' : rem.arma === 'patadas' ? 'golpeSigiloPatadaA' :
        rem.arma === 'una' || rem.arma === 'tanido' ? 'golpeMazaCargaAlta' : rem.lado > 0 ? 'golpeFiloF2a' : 'golpeFiloF1a';
      const peso = 1 - suave(t, rem.contacto + .1, rem.fin);
      pon(P[carga], peso); pon(P[this.gesto], k * peso);
      this.gestoPiernas = this.gestoBrazos = true; tau = .06;
    } else if (libre && this.tGesto < fin) {
      if (golpe && GS && GS.tc && this.tGesto < GS.tc) { let c = GS.carga; if (GS.pre) for (const a of GS.pre) if (this.tGesto < a[1]) { c = a[0]; break; } pon(P[c]); tau = 0.06; }          // carga: sin daño (lo programa Combos)
      else if (golpe) {
        // el contacto: con los giros grandes del cuerpo (la Uña gira 140°), τ crece para no pasar de 15°/f en g (Δ / (τ·e) por fotograma)
        const t0 = GS && GS.tc || 0, ag = GS ? GS.aguanta : 0.15, t = this.tGesto - t0, Q = P[this.gesto]; pon(Q, 1 - suave(t, ag, fin - t0));
        tau = t < ag ? (GS ? Math.max(0.055 / 1.2, Math.abs(Q[K_.g] - this.q[K_.g]) / 2446) : 0.055 / 1.2) : 0.07;
      }
      else { pon(P[this.gesto], 1 - 0.6 * suave(this.tGesto, this.dGesto * 0.6, this.dGesto)); tau = this.gesto === 'rebota' ? 0.06 : 0.032; }
    }
    // recién salida del agua (delfín con los brazos arriba), la ola y la pared llegan más despacio: si no, el hombro baja 20-29°/f
    if (this.tFuera < 0.7 && (j.modo === 'ola' || j.modo === 'pared')) tau = Math.max(tau, mezcla(0.16, tau, suave(this.tFuera, 0.35, 0.7)));
    // mientras el marco de pared pesa (wW > 0), las caderas se doblan lo que se levanta el cuerpo (muG): las piernas siguen hacia
    // la fachada también en un golpe o una esquiva desde la pared, y se enderezan a la vez que el cuerpo (si no, al esquivar la
    // cadera saltaba muG grados de golpe). Lejos de las paredes muG es 0
    if (this.muG) { m[K_.caderaD0] += this.muG; m[K_.caderaI0] += this.muG; }
    if (dt > 0) {
      const enG = rem || libre && golpe && this.tGesto < fin, AV = enG ? (this.armaMano === 'una' ? ARMA_V.maza : ARMA_V[this.gesto] || ARMA_V.reposo) : this.armaMano === 'una' ? ARMA_V.maza : ARMA_V.reposo, tope = 1800 * dt;
      for (let k = 0; k < 2; k++) { let d = AV[k] - this.ha[k]; if (k === 1) d = ((d + 540) % 360) - 180; this.ha[k] += limita(d * (1 - Math.exp(-dt / 0.04)), -tope, tope); }
      // la hoja de Bajamar crece en 0,08 s al sacarla y se deshace 0,8 s después del último golpe
      const fuera = this.armaMano && this.tArma < 0.8 + fin; this.hoja = limita(this.hoja + (fuera ? dt / 0.08 : -dt / 0.15), 0, 1); if (!fuera && this.hoja === 0) this.armaMano = null;
    }
    return tau;
  },
  // ---- en la pared (DISENO-PAREDES §2-3): el ciclo de carrera de siempre, por la fachada, con la velocidad hacia «delante» (fS).
  // La postura de fondo (la que queda cuando el ciclo se apaga: golpe, resbalón) es la de pie; resbalando, agachada con una mano
  // hacia la fachada. Las piernas van en el marco de la pared (_pendiente)
  _paredMeta(dt, pon) {
    const j = Jugador, m = this.meta, P = POSES, co = this.co, st = this.ciclo, PV = PARED_V;
    if (this.modoA !== 'pared') {
      // si el marco aún pesa (rincón, vuelta a la pared), la normal llega con tope en _marco; si no, de golpe
      if (this.wW < 0.05) { this.nS[0] = j.nx; this.nS[1] = 0; this.nS[2] = j.nz; this._fObj(this.nS, this.fS, 0); }
      if (this.modoA !== 'suelo' && this.vieneDe !== 'suelo') { st.listo = false; st.fase = this.fase; }   // desde el suelo, el ciclo sigue sin cortar
    }
    const f = this.fS, vf = Math.max(0, j.v.x * f[0] + j.v.y * f[1] + j.v.z * f[2]), kR = this.kRes = suave(-j.v.y, 1, 3);
    this.vC = vf * (1 - kR); this.alinea = 1; this.wAt = this.wFr = 0;
    st.red = Opciones.movimientoReducido ? 0.5 : 1; st.parar = this.wl < 0.003; st.frena = this.esperaPie;
    Zancada.paso(st, vf, dt, co); this.fase = st.fase; this.rueda = 0;
    this._pendiente(co);
    pon(P.reposo); m[K_.tronco] = mezcla(co.tronco, 14, kR); m[K_.c] = m[K_.a] = m[K_.g] = 0;   // (la flexión de cadera muG, al final de _meta)
    if (kR > 0) {
      const ag = PV.agacha * kR, K = this._ik, Y0 = Marco.Y0;
      Marco.ik(0, Y0 - ag, 0.14, 0.055, K); m[K_.caderaD0] = mezcla(m[K_.caderaD0], K[0], kR); m[K_.rodillaD] = mezcla(m[K_.rodillaD], K[1], kR);
      Marco.ik(0, Y0 - ag, -0.06, 0.055, K); m[K_.caderaI0] = mezcla(m[K_.caderaI0], K[0], kR); m[K_.rodillaI] = mezcla(m[K_.rodillaI], K[1], kR);
      m[K_.b] = -ag; m[K_.punta] = mezcla(m[K_.punta], (m[K_.caderaD0] - m[K_.rodillaD]) + 84 - 86.1, kR);
      m[K_.hombroD0] = mezcla(m[K_.hombroD0], -35, kR); m[K_.codoD] = mezcla(m[K_.codoD], 25, kR); m[K_.hombroI0] = mezcla(m[K_.hombroI0], 25, kR); m[K_.codoI] = mezcla(m[K_.codoI], 60, kR);
    }
    return 0.07;
  },
  // las piernas, en el marco de la pared: el ciclo se calcula con la fachada de suelo y después (1) la cadera se dobla muG grados,
  // lo que el cuerpo se levanta (las piernas siguen perpendiculares a la fachada); (2) de lado, la fachada queda más cerca de una
  // cadera que de la otra (pendiente tla hacia la derecha): el tobillo de cada pierna sube o baja eso, la pierna se rehace con la
  // cinemática inversa y la cadera baja lo justo para que el pie de apoyo llegue
  _pendiente(co) {
    const st = this.ciclo, tla = this.tla, K = this._ik, sp = Math.sin(co.torP * RAD), mu = this.muG, AN = Marco.AN, Y0 = Marco.Y0, DM = Marco.DMAX;
    if (Math.abs(tla) > 1e-4) {
      let b = co.b;
      for (let k = 0; k < 2; k++) {
        if (!co.apoyo[k]) continue;
        const fh = -AN * (k ? -1 : 1) * sp, df = st.pie[k][0] - fh, ya = st.pie[k][1] + AN * (k ? -1 : 1) * tla;
        b = Math.min(b, ya + Math.sqrt(Math.max(0, DM * DM - df * df)) - Y0);
      }
      for (let k = 0; k < 2; k++) {
        const fh = -AN * (k ? -1 : 1) * sp, ya = st.pie[k][1] + AN * (k ? -1 : 1) * tla, c0 = co.cad[k], r0 = co.rod[k];
        Marco.ik(fh, Y0 + b, st.pie[k][0], ya, K); co.cad[k] = K[0]; co.rod[k] = K[1]; co.pie[k] += (K[0] - K[1]) - (c0 - r0);   // el pie, igual respecto al suelo
      }
      co.b = b;
    }
    for (let k = 0; k < 2; k++) { co.cad[k] += mu; co.pie[k] += mu; }
  },
  // hacia dónde corre por la fachada (o, unitario): la velocidad en el plano de la pared n, más «subida» m/s hacia arriba cuando va
  // despacio (parada o resbalando, mira arriba). extra: lo que subirá al entrar (anticipación)
  _fObj(n, o, extra) {
    const v = Jugador.v, w = v.x * n[0] + v.z * n[2], hx = v.x - w * n[0], hz = v.z - w * n[2], vy = v.y + extra, vp = Math.hypot(hx, vy, hz);
    o[0] = hx; o[1] = vy + PARED_V.subida * (1 - suave(vp, 2, 5)) + (vy < 0 ? -vy : 0) * (1 - suave(vp + vy, 2, 5)); o[2] = hz;
    if (o[1] < 0) o[1] = 0; return Marco.nor(o);
  },
  // inclinación del marco de pared sobre su propio rumbo: _qt = Ry(hW)⁻¹ · _qw
  _inclina() { Marco.mul(Marco.conj(Marco.rumbo(this.hW, this._qh), this._qc), this._qw, this._qt); },
  // ---- el marco del cuerpo (anima, después de poner W): mezcla el rumbo visto de siempre con el marco de pared por wW, pone
  // encima el giro g, el cabeceo c y el alabeo a de la postura, deja la matriz en W.M y aparta el cuerpo de la fachada
  _marco(dg, x, z, Q) {
    const j = Jugador, W = this.W, pa = j.modo === 'pared' && !this.forzada, PV = PARED_V, k1 = dg * 60, n = this.nS, f = this.fS, nt = this._nt, M_ = Marco;
    if (dg > 0) this.tEmpuje += dg;
    let antic = 0, extra = 0;
    if (pa) { nt[0] = j.nx; nt[1] = 0; nt[2] = j.nz; }
    // se ve venir la fachada (0,15 s antes, con las condiciones de entrada de jugador.js): el marco empieza a girar
    if (!pa && dg > 0 && (j.modo === 'suelo' || j.modo === 'aire') && j.tSinPared >= CFG.pared.descanso && this.wW < 0.5 && !this.forzada) {
      const T = PV.antes, v = j.v, ch = this._ch;
      if (Mundo.barre(j.p.x, j.p.y + 0.05, j.p.z, v.x * T, Math.max(0, v.y) * T, v.z * T, CFG.cuerpo.radio, j.alto, ch, false) && Math.abs(ch.ny) < 0.5) {
        const dentro = -(v.x * ch.nx + v.z * ch.nz), d = this._d2, pide = j.deseo(d), hacia = pide ? -(d.x * ch.nx + d.z * ch.nz) : 0;
        if ((j.modo === 'suelo' ? pide && dentro > 11 : dentro >= CFG.pared.velMinEntrar || hacia >= 0.3) && !(hacia < -0.5 && dentro < 12)) {
          antic = PV.anticipa * (1 - ch.t); nt[0] = ch.nx; nt[1] = 0; nt[2] = ch.nz; extra = dentro * CFG.ola.haciaPared;
        }
      }
    }
    // la normal y «delante» van hacia las de la fachada con retardo y tope (sin saltos); si el marco aún no pesa, de golpe
    if ((pa || antic > 0) && dg > 0) {
      const golpe = !pa && this.wW < 0.02, a0 = Math.atan2(n[0], n[2]);
      M_.hacia(n, nt, golpe ? 1 : 1 - Math.exp(-dg / 0.04), golpe ? 9 : PV.nTope * k1 * RAD);
      const da = Math.atan2(n[0], n[2]) - a0, c = Math.cos(da), s = Math.sin(da), fx = f[0], fz = f[2]; f[0] = fx * c + fz * s; f[2] = -fx * s + fz * c;   // delante gira con la normal
      const ft = this._fObj(n, this._f, extra); M_.hacia(f, ft, golpe ? 1 : 1 - Math.exp(-dg / PV.fTau), golpe ? 9 : PV.fTope * k1 * RAD);
      const w = M_.dot(f, n); f[0] -= w * n[0]; f[1] -= w * n[1]; f[2] -= w * n[2]; M_.nor(f);
    }
    // marco de pared: arriba, la normal levantada hacia el cielo (muSube subiendo, lam de lado); delante, por la fachada. Las piernas
    // van en el marco sin mu (u2): perpendiculares a la fachada en el plano de la zancada
    const kR = this.kRes, sf = f[1], mu = mezcla(PV.muSube, PV.muRes, kR) * RAD * Math.max(0, sf), tl = Math.tan(PV.lam * RAD);
    const u2 = this._u2; u2[0] = n[0] - tl * sf * f[0]; u2[1] = n[1] + tl * (1 - sf * f[1]); u2[2] = n[2] - tl * sf * f[2]; M_.nor(u2);
    const b2 = this._b, w2 = M_.dot(f, u2); b2[0] = -(f[0] - w2 * u2[0]); b2[1] = -(f[1] - w2 * u2[1]); b2[2] = -(f[2] - w2 * u2[2]); M_.nor(b2);   // atrás, sin mu
    const r = M_.cruz(u2, b2, this._r);
    // la fachada vista desde las piernas, pendiente hacia la derecha (para _pendiente); las piernas, tanto como pesa el marco
    const nu2 = M_.dot(n, u2); this.tla = -M_.dot(n, r) / nu2 * this.wW; this.muG = mu * GRA * this.wW;
    // el cuerpo: u2 y atrás girados mu alrededor de la derecha (la cabeza, hacia arriba de la fachada)
    const u = this._u, cm = Math.cos(mu), sm = Math.sin(mu);
    for (let i = 0; i < 3; i++) { const a = u2[i], b = b2[i]; u[i] = a * cm - b * sm; b2[i] = b * cm + a * sm; }
    M_.deBase(r, u, b2, this._qw);
    // el rumbo visto en la pared: «delante» en horizontal (de lado) o de cara a la fachada (subiendo), mezclado con wW: al entrar no
    // salta y al salir el cuerpo se endereza desde ahí y luego gira hacia el rumbo (como mucho giroSale °/s)
    if (dg > 0 && (pa || this.wW > 0.01 || antic > 0)) {
      if (Math.hypot(r[0], r[2]) > 0.3) this.hW = Math.atan2(r[2], r[0]);
      const rv0 = this.rv ?? j.rumbo;
      if (pa || antic > 0) this.rv = rv0 + anguloCorto(this.hW - rv0) * this.wW;
      else { const pr = this.rvA ?? rv0, tope = PV.giroSale * RAD * dg; this.rv = pr + limita(anguloCorto(rv0 - pr), -tope, tope); }
    }
    this.rvA = this.rv;
    M_.rumbo(this.rv ?? j.rumbo, this._qe);
    // peso del marco: muelle crítico hacia 1 en la pared (y mientras la pierna empuja al saltar), hacia 0 fuera; el cuerpo no gira
    // por el marco más de «tope» grados por fotograma
    if (dg > 0) {
      const obj = pa || this.tEmpuje < PV.empuje ? 1 : antic, wm = obj > this.wW ? PV.wEntra : j.modo === 'esquiva' ? PV.wSaleEsquiva : PV.wSale, uu = wm * dg, e = 1 / (1 + uu + 0.48 * uu * uu + 0.235 * uu * uu * uu);
      const c = this.wW - obj, t = (this.wWv + wm * c) * dg; let nw = obj + (c + t) * e; this.wWv = (this.wWv - wm * t) * e;
      this._inclina(); const tope = PV.tope * k1 / Math.max(1, M_.angulo(this._qt));
      if (Math.abs(nw - this.wW) > tope) { nw = this.wW + Math.sign(nw - this.wW) * tope; this.wWv = (nw - this.wW) / dg; }
      this.wW = limita(nw, 0, 1);
    }
    const wW = this.wW;
    // la inclinación del marco de pared respecto a su rumbo hW (nunca más de ~110°) se mezcla desde «de pie» con wW y se pone encima
    // del rumbo visto: al girar Vera para saltar de espaldas a la pared, la mezcla no da la vuelta por el camino largo (67° de golpe)
    this._inclina(); M_.slerp(this._q1, this._qt, wW, this._qt2); M_.mul(this._qe, this._qt2, this._qb); const Mb = M_.matriz(this._qb, this._Mb);
    // encima, lo de siempre en el marco del cuerpo: alabeo a, luego cabeceo c, luego giro g
    const g = (Q[K_.g] + this.trompo) * RAD, cc = (Q[K_.c] - this.vuelta) * RAD, al = (Q[K_.a] + this.rueda) * RAD, M = W.M;
    const gc = Math.cos(g), gs = Math.sin(g), cp = Math.cos(cc), sp = Math.sin(cc), ca = Math.cos(al), sa = Math.sin(al);
    for (let k = 0; k < 3; k++) {
      const x0 = k === 0 ? 1 : 0, y0 = k === 1 ? 1 : 0, z0 = k === 2 ? 1 : 0, X = x0 * ca + y0 * sa, Y = y0 * ca - x0 * sa, Y2 = Y * cp + z0 * sp, Z = z0 * cp - Y * sp, ox = X * gc - Z * gs, oz = X * gs + Z * gc;
      M[k * 3] = Mb[0] * ox + Mb[3] * Y2 + Mb[6] * oz; M[k * 3 + 1] = Mb[1] * ox + Mb[4] * Y2 + Mb[7] * oz; M[k * 3 + 2] = Mb[2] * ox + Mb[5] * Y2 + Mb[8] * oz;
    }
    // dónde va el cuerpo: la suela, en la fachada. Con el «arriba» de verdad (el mezclado): a media entrada el cuerpo está a medio
    // inclinar y la cadera se aparta lo que toca. Fuera del marco, como siempre
    const ubn = Math.max(0, Mb[3] * n[0] + Mb[4] * n[1] + Mb[5] * n[2]), un = M_.dot(u, n), sW = un > 0.2 ? limita(ubn / un, 0, 1) : wW;
    const off = sW * (-CFG.cuerpo.radio + (Marco.Y0 + W.dy + PV.suela) * Math.max(0, nu2) - (W.dy - 0.04) * un) + (pa ? (1 - sW) * -0.12 : 0);
    W.x = x + n[0] * off; W.z = z + n[2] * off;
    // la fachada de verdad (normal de la simulación y plano a un radio del centro): _cuerpo saca de ella los pies que se hunden
    const fa = this.fach; fa[0] = pa ? 1 : 0; fa[1] = j.nx; fa[2] = j.nz; fa[3] = x * j.nx + z * j.nz - CFG.cuerpo.radio;
    this.modoA = j.modo;
  },
  // ¿la caída acaba en zambullida? (lo mismo que mira Nado.cae)
  _zambulle(j, pica) { return !Nado.firme() && Mundo.agua(j.p.x, j.p.z) !== null && Mundo.alturaBajo(j.p.x, j.p.z, j.p.y) <= CFG.mar.nivel + 0.01 && (j.v.y < -CFG.nado.zambullida.vMin || pica && j.p.y > CFG.mar.nivel); },
  // en el agua (§3.2-3.4): nada en superficie con brazada y patada, bucea en flecha, sale en delfín y se aúpa con guion. La brazada va
  // con su propia fase (fNado) y no pasa por _encima (wl y wa caen solos a 0 fuera del suelo). La amplitud baja con la velocidad para
  // que el hombro no pase de 11 °/f: 55°·2π·f·amp/60 ≤ 11, o sea f·amp ≤ 1,9 (el 4,2 del diseño daba 24 °/f)
  _nada(dt, pon, sube, h) {
    const j = Jugador, m = this.meta, P = POSES, red = Opciones.movimientoReducido ? 0.5 : 1;
    this.tAgua = j.modo === 'nado' ? this.tAgua + dt : 0;
    if (j.modo === 'aupa') {
      const k = suave(j.tAupa, 0.15, 0.35); pon(P.aupa);
      m[K_.codoD] = m[K_.codoI] = mezcla(96, 10, k); m[K_.caderaD0] = mezcla(10, 70, k); m[K_.rodillaD] = mezcla(20, 96, k); m[K_.c] = mezcla(40, 18, k); m[K_.tronco] = mezcla(30, 38, k);
      return 0.07;
    }
    const bajo = Nado.buceando(j), q = suave(h, 0, 1.5), f = mezcla(0.6, 1.1 + 0.25 * h, q), amp = Math.min(1, 1.9 / f) * mezcla(0.5, 1, q) * red;
    this.fNado += dt * f; const fi = this.fNado * TAU, s2 = Math.sin(2 * fi);
    if (j.delfin) { pon(P.delfin); m[K_.c] = limita(90 - sube, 30, 150); }
    else if (bajo || j.zamb) { pon(P.bucea); m[K_.c] = limita(90 - sube, 30, 150); m[K_.a] = limita(this.wy * 18, -40, 40) * red; }
    else {
      pon(P.nada); const cs = Math.cos(fi), sn = Math.sin(fi);
      m[K_.hombroD0] = 95 + 55 * cs * amp; m[K_.hombroI0] = 95 - 55 * cs * amp;
      m[K_.codoD] = 30 + 40 * Math.max(0, sn) * amp; m[K_.codoI] = 30 + 40 * Math.max(0, -sn) * amp;
      if (red === 1) m[K_.a] = 10 * sn * amp;
    }
    // buceando, patada de crol: ritmo propio, lento parada y vivo al avanzar. El muelle de la postura (tau 0,1) se come los vaivenes rápidos, así
    // que se pide de más (e) para que la cadera llegue a unos 24° y la rodilla vaya detrás, como un látigo
    if (bajo && !j.delfin) {
      const vb = suave(j.vel(), 0.4, 6), fp = mezcla(0.7, 1.75, vb), w = TAU * fp, e = 1 + (w * 0.1) ** 2, A = mezcla(17, 24, vb) * red * suave(this.tAgua, 0, 0.5) * e; this.fPata = (this.fPata + dt * w) % TAU;
      const c = Math.sin(this.fPata), r = Math.sin(this.fPata - 1.1); m[K_.caderaD0] += A * c + 5; m[K_.caderaI0] += -A * c + 5; m[K_.rodillaD] += A * 0.75 * (1 - r) * 0.8; m[K_.rodillaI] += A * 0.75 * (1 + r) * 0.8; if (red === 1) m[K_.a] += 5 * c;
      return this.tAgua < 0.4 ? 0.13 : 0.1;
    }
    // patada, en la superficie
    m[K_.caderaD0] += 12 * s2 * amp; m[K_.caderaI0] -= 12 * s2 * amp; m[K_.rodillaD] += 10 * Math.max(0, s2) * amp; m[K_.rodillaI] += 10 * Math.max(0, -s2) * amp;
    return this.tAgua < 0.4 ? 0.13 : 0.1;
  },
  // respirar: cuánto (0-1) llevan los hombros y la cabeza, y en this.pecho cuánto se abre el chaquetón (lo lee _tela).
  // Más rápido y más hondo con el jadeo; a la mitad con el movimiento reducido
  _respira(dt, quieta) {
    this.fResp += dt * TAU * (0.25 + 0.4 * this.E); this.wResp = tiende(this.wResp, quieta ? 1 : 0, 0.3, dt);
    const r = (0.5 + 0.5 * Math.sin(this.fResp)) * this.wResp * (Opciones.movimientoReducido ? 0.5 : 1);
    this.pecho = 0.025 * r * (1 + 1.2 * this.E); return r;
  },
  // en primera persona y en el suelo, el cuerpo que se dibuja mira hacia donde miran los ojos: de lado gira 55° como mucho y hacia atrás
  // anda de espaldas. La simulación sigue con Jugador.rumbo
  _rumboOjos(j) {
    if (!Camara.primera || j.modo !== 'suelo' || this.forzada || Combos.tUlt < 0.5 || this.tGesto < (GESTOS[this.gesto]?.fin ?? this.dGesto) + 0.15) return j.rumbo;
    const g = Camara.giro; if (j.velH() < 0.6) return g;
    let d = anguloCorto(j.rumbo - g); if (Math.abs(d) > 1.75) d = anguloCorto(d + PI); return g + limita(d, -0.96, 0.96);
  },
  // agachada en primera persona, los ojos se adelantan hasta la cabeza (Camara) y el cuerpo no se dibuja: con la espalda tendida quedaba
  // delante de los ojos y se veía por dentro. Los brazos solo salen al golpear
  agachada1p() { const j = Jugador; return j.modo === 'suelo' ? j.agachaK || 0 : 0; },
  brazos1p() { return this.tGesto < (GESTOS[this.gesto]?.fin ?? this.dGesto) + 0.1 ? 1 : 1 - suave(this.agachada1p(), 0.05, 0.35); },
  // cuánto se ve el cuerpo en primera persona: entero de pie; volteando, planeando o nadando, solo los brazos
  recta() {
    const m = Jugador.modo; if (m === 'moto' || Moto.bajando > 0) return 1; if (this.vuelta || this.rueda || this.tRodarMoto < 1 || m === 'nado' || m === 'aupa' || m === 'bruma' || m === 'pared') return 0;
    return suave(this.W.M[4], 0.75, 0.9) * (1 - suave(this.agachada1p(), 0.05, 0.35)) * (1 - suave(this.q[K_.tronco], 48, 62));
  },
  anima(dt, dtReal = dt) {
    const j = Jugador, a = Juego.alfa, q = this.qm, qv = this.qv, me = this.meta, W = this.W; this.t += dt;
    // pausa de impacto: el mundo se para, pero el gesto sigue (el puño llega durante la pausa)
    const dg = dt === 0 && Juego.congela > 0 && Juego.estado === 'jugando' ? dtReal : dt;
    const x = mezcla(j.pa.x, j.p.x, a), y = mezcla(j.pa.y, j.p.y, a) - j.desfase, z = mezcla(j.pa.z, j.p.z, a), salto = this.rv === null || (x - W.x) ** 2 + (z - W.z) ** 2 > 60;
    // aceleración del cuerpo (solo dibujo): hacia delante, para el peso al arrancar y frenar; entera, para la inercia del pelo
    if (dt > 0 && !salto) {
      const ix = (j.v.x - this.vx0) / dt, iy = (j.v.y - this.vy0) / dt, iz = (j.v.z - this.vz0) / dt, im = Math.hypot(ix, iy, iz), ik = -0.6 * (im > 60 ? 60 / im : 1);
      this.acc = tiende(this.acc, limita((ix * j.v.x + iz * j.v.z) / Math.max(j.velH(), 0.5), -80, 80), 0.08, dt); this.iax = ix * ik; this.iay = iy * ik; this.iaz = iz * ik;
    } else { this.iax = this.iay = this.iaz = 0; if (salto) this.acc = 0; }
    this.vx0 = j.v.x; this.vy0 = j.v.y; this.vz0 = j.v.z;
    // la postura sigue a la pedida con un muelle crítico: arranca y frena suave, no se pasa y aguanta cualquier dt
    const tau = this._meta(dg);
    // en la esquiva, como mucho 1.440 °/s por canal: sale de un golpe (100-150° de diferencia) sin saltar, y llega igual de pronto
    if (dg > 0) {
      const w = 2 / (1.2 * tau), u = w * dg, e = 1 / (1 + u + 0.48 * u * u + 0.235 * u * u * u), GS = GESTOS[this.gesto], arma = GS && this.tGesto < GS.fin + 0.2, tope0 = j.modo === 'esquiva' ? 1440 * dg : arma ? 1320 * dg : 1e9;
      // en los golpes con arma (H5.2), como mucho 22°/f por canal y 13,5°/f en el giro del cuerpo (g) y en las rodillas, a 60 fps
      // Al aterrizar del planeo, enderezar el cuerpo desde la horizontal lleva varios fotogramas.
      for (let i = 0; i < 20; i++) {
        const c = q[i] - me[i], t = (qv[i] + w * c) * dg, n = me[i] + (c + t) * e;
        const tope = (i === K_.c || i === K_.punta) && j.modo === 'suelo' ? 690 * dg :
          arma && (i === K_.g || i === K_.rodillaD || i === K_.rodillaI) ? 810 * dg : tope0;
        qv[i] = (qv[i] - w * t) * e;
        if (Math.abs(n - q[i]) > tope) { const d = n > q[i] ? tope : -tope; q[i] += d; qv[i] = d / dg; } else q[i] = n;
      }
    }
    this._encima(dg);
    if (this.rueda) { const r = this.rueda * Math.exp(-dt / 0.16); this.rueda = Math.abs(r) < 2 ? 0 : r; }
    for (const [n, t] of [['vuelta', 0.14], ['trompo', 0.17]]) if (this[n]) { const r = this[n] * Math.exp(-dt / t); this[n] = Math.abs(r) < 3 ? 0 : r; }
    // Media vuelta al salir despedida y la otra media al rodar tras el impacto.
    // Si en el choque se agarra a la fachada, la voltereta se deshace por el lado corto: si no, corría cabeza abajo.
    if (this.tRodarMoto < 1 && j.modo === 'pared') { this.tRodarMoto = 9; if (this.vuelta > 180) this.vuelta -= 360; }
    if (this.tRodarMoto < 1) {
      this.tRodarMoto = Math.min(1,this.tRodarMoto+dt);
      this.vuelta = 360-180*(suave(this.tRodarMoto,0,.6)+suave(this.tRodarMoto,.6,1));
    }
    // rumbo visto: sigue al de la simulación a 900 °/s como mucho; al empezar un golpe, a 2400 °/s (gira de golpe hacia la máquina)
    if (salto) { this.rv = j.rumbo; this.wy = 0; }
    else if (dt > 0) { const gm = (Combos.tUlt < 0.12 && j.modo === 'suelo' ? CFG.respuesta.giroVisto : 900) * RAD * dt, p = limita(anguloCorto(this._rumboOjos(j) - this.rv), -gm, gm); this.rv += p; this.wy = tiende(this.wy, p / dt, 0.1, dt); }
    this.centro.set(x, y + 0.95, z);
    const Q = this.q; W.y = y; W.piv = Q[K_.piv]; W.dy = Q[K_.b];
    const monta = j.modo === 'moto', kMoto = monta ? 1-suave(Moto.t,0,CFG.moto.sube) : suave(Moto.bajando,0,CFG.moto.baja);
    this._marco(dg, x + (kMoto ? Moto.dx*kMoto : 0), z + (kMoto ? Moto.dz*kMoto : 0), Q);   // el giro del cuerpo (W.M) y, en la pared, cuánto se aparta de la fachada (W.x, W.z)
    if (monta && !kMoto) Galerna.piloto(W,a);
    this._cuerpo(dg);
    this._sana();
  },
  // red de seguridad: un NaN en la postura no se va nunca (el muelle lo arrastra) y Vega deja de dibujarse para siempre. Si algo deja
  // de ser finito, se rehace el dibujo desde la postura de reposo y se avisa una vez en la consola (malas cuenta las veces: las pruebas
  // piden 0)
  _sana() {
    let s = this.W.x + this.W.z + this.W.y + this.centro.y; const q = this.q, qm = this.qm, qv = this.qv;
    for (let i = 0; i < 20; i++) s += q[i] + qm[i] + qv[i];
    if (Number.isFinite(s) || this._sanando) return;
    if (!this.malas++) console.warn('Vega: postura no finita; se rehace el dibujo');
    this._sanando = true; const f = this.forzada; this.reinicia(); if (f) this.fuerza(f); this.anima(0); this.anima(0); this._sanando = false;
  },
  // lo que se dibuja (q): la postura del muelle (qm) con el ciclo de carrera encima. Sin muelle: a 17 m/s el muelle se comía el
  // 40 % del vaivén y lo retrasaba 78°, y el pie resbalaba (§9.2)
  _encima(dg) {
    // en la pared el ciclo corre igual, con la velocidad por la fachada (vC)
    const j = Jugador, pa = j.modo === 'pared', suelo = (j.modo === 'suelo' || pa) && !this.forzada, h = pa ? this.vC : j.velH(), q = this.qm, qv = this.qv, Q = this.q, c = this.co, qc = this.qc;
    const tl = suelo && !this.gestoPiernas ? suave(h, 0.15, 0.6) * (1 - limita(this.wAt / 0.55, 0, 1)) * (1 - this.wFr) * this.alinea : 0, ta = this.gestoBrazos ? 0 : tl;
    // lo que pide el ciclo, canal a canal
    qc[K_.caderaD0] = c.cad[0]; qc[K_.caderaI0] = c.cad[1]; qc[K_.caderaD1] = qc[K_.caderaI1] = c.abd; qc[K_.rodillaD] = c.rod[0]; qc[K_.rodillaI] = c.rod[1]; qc[K_.b] = c.b;
    qc[K_.hombroD0] = c.hom[0]; qc[K_.hombroI0] = c.hom[1]; qc[K_.hombroD1] = qc[K_.hombroI1] = c.hom1; qc[K_.codoD] = c.codo[0]; qc[K_.codoI] = c.codo[1];
    if (dg > 0) {
      // los pesos van con muelle crítico (ω 20/s; con un retardo simple el mayor salto caía en el primer fotograma, como en §1) y
      // sin que el cambio de peso mueva ningún canal más de 6 °/f: si el ciclo y el muelle están cerca, entra enseguida. En las
      // piernas solo cuentan las apoyadas y la altura de la cadera: al arrancar, la que despega se dobla deprisa y frenaba el peso
      // a medias mientras Vera ya iba a 5 m/s, y el pie de apoyo resbalaba. La que va por el aire la sujeta el tope de 11 °/f
      this.wlA = this.wl; let gL = 0, gA = 0; const vuela = c.apoyo[0] + c.apoyo[1] === 0;
      for (let i = 0; i < _CICLO.length; i++) {
        const k = _CICLO[i], g = Math.abs(qc[k] - q[k]) * (k === K_.b ? 100 : 1), pierna = _PIERNA[k];
        if (k < K_.caderaD0) gA = Math.max(gA, g); else if (vuela || pierna < 0 || c.apoyo[pierna]) gL = Math.max(gL, g);
      }
      this.esperaPie = tl < this.wl && h < 2 && c.apoyo[0] + c.apoyo[1] === 1; const tlP = this.esperaPie ? this.wl : tl;   // al pararse, espera a que baje el pie que va por el aire
      this._pesa('wl', 'wlv', tlP, gL, dg); this._pesa('wa', 'wav', ta, gA, dg);
    } else if (!this.pesosListos) { this.wl = tl; this.wa = ta; }
    const habia = this.pesosListos; this.pesosListos = true;
    const wl = this.wl, wa = this.wa;
    Q.set(q);
    // la pierna que va por el aire entra con el doble de peso: a medias, su pie quedaba por debajo del del ciclo y la punta se metía
    // en el suelo al despegar desde parada. La altura de la cadera (b) entra con wl³: bajaba 1,2 cm de golpe y metía los pies en el suelo
    // (solo mientras el peso sube, y baja como mucho 0,15 por fotograma de 1/60: si no, al apagarse el ciclo en una esquiva el
    // peso de la pierna en el aire saltaba de 0,6 a 1 y daba tirones de 15°)
    const sube = this.wlv > 0, dW = 9 * dg;
    for (let k = 0; k < 2; k++) { const o = !c.apoyo[k] && sube ? Math.min(1, 2 * wl) : wl; this.wP[k] = dg > 0 ? Math.max(o, this.wP[k] - dW) : o; }
    for (let i = 0; i < _CICLO.length; i++) { const k = _CICLO[i], pi = _PIERNA[k]; Q[k] += (qc[k] - Q[k]) * (k < K_.caderaD0 ? wa : k === K_.b ? wl * wl * wl : pi < 0 ? wl : this.wP[pi]); }
    // al entrar y salir del ciclo en el suelo (frenazo en seco, media vuelta), el muelle que vuelve solo y el peso que baja se suman.
    // Red de seguridad en el suelo: como mucho 11 °/f por articulación (como el tope de la esquiva) y, en las piernas con el ciclo
    // puesto en este fotograma y el anterior (wl > 0,5), 30 °/f, que deja recuperar lo recortado. El tope no se quita nunca de golpe
    // (§9.14): lo recortado (deuda) se suelta también a 11 °/f en el aire, en la pared o en una escena, y en la pausa (dg 0) no se
    // mueve nada. Al quitarlo con wl ≥ 0,9, al despegar o en el fotograma de la pausa, la rodilla saltaba de golpe 18-46 °/f.
    // Durante un golpe o una esquiva, las piernas tampoco lo pierden (§9.15): rodilla 13 °/f y cadera 25 °/f, lo que daban el golpe
    // y la esquiva antes de la carrera nueva (la cadera, en la patada del golpe 3). Sin tope ahí, lo recortado se soltaba en el
    // fotograma en que empezaba el golpe y el muelle, que venía del ciclo con la rodilla a 134°, iba hacia la del golpe a 25 °/f: en
    // los combos corriendo, 32-94 °/f
    if (dg > 0 && habia) {
      // El primer fotograma de suelo aún viene del salto, aunque quede peso del ciclo anterior.
      const t11 = 660 * dg, tP = suelo && this.vieneDe ? t11 + 1140 * dg * suave(Math.min(wl, this.wlA), 0.5, 0.9) : t11, de = this.deuda;
      const postE = this.tPostEsq < 0.3 && !suelo, gP = this.gestoPiernas, tE = 1440 * dg, esq = gP && j.modo === 'esquiva';   // la esquiva sale con las piernas donde las dejó el ciclo
      // al acabar un golpe en el suelo (hasta dGesto: 0,15 s después de soltar la postura), las piernas siguen con el tope del gesto, y
      // luego, pasados 40 ms, el tope crece por tiempo (de 13 a 30 °/f en unos 0,25 s), no con wl: con wl de 0,47 a 0,83 en tres fotogramas, la rodilla
      // pasaba de 11 a 25 °/f al salir de una patada corriendo (H5.2a, 2.ª vuelta). Lejos de un golpe, el tope de siempre
      const reten = suelo && !gP && this.gesto.startsWith('golpe') && this.tGesto < this.dGesto; this.tSinGP = gP || reten ? 0 : this.tSinGP + dg;
      const crece = this.tSinGP < 0.6 ? (this.tSinGP > 0.04 ? 4000 * dg : 0) : 1e9, oR = gP ? 780 : reten ? Math.min(780, tP / dg) : tP / dg, oC = gP ? 1500 : reten ? Math.min(1500, tP / dg) : tP / dg;
      this.capR = Math.min(oR, this.capR + crece, this.ciclo.agacha ? 780 : Infinity); this.capC = Math.min(oC, this.capC + crece, this.ciclo.agacha ? 1380 : Infinity); const tLR = this.capR * dg, tLC = this.capC * dg;
      for (let i = 0; i < _CICLO.length; i++) {
        const k = _CICLO[i]; if (k === K_.b) { de[k] = 0; continue; }
        // un golpe mueve los brazos sin tope, salvo lo que quedaba recortado (si no, al golpear o esquivar justo al tocar la pared
        // desde el aire, con los brazos aún recortados, se soltaba todo en un fotograma: 46-101 °/f). La esquiva, siempre a 24 °/f
        if (k < K_.caderaD0 && this.gestoBrazos && !de[k] && j.modo !== 'esquiva') continue;
        // fuera del suelo, mientras el ciclo se apaga y lo que quedó recortado. Los brazos, también 0,3 s tras una esquiva, en el aire (en el suelo, a 11):
        // de la postura de la esquiva a la de subir (saltando desde la pared), el muelle los llevaba a 26 °/f
        // Cada pierna conserva peso propio al despegar. Puede seguir mezclándose cuando wl ya vale cero.
        if (!suelo && !esq && !de[k] && wl < 0.01 && (_PIERNA[k] < 0 || !this.wP[_PIERNA[k]]) && !(postE && k < K_.caderaD0)) continue;
        const tope = k < K_.caderaD0 ? (this.gestoBrazos || postE ? tE : t11) : k === K_.rodillaD || k === K_.rodillaI ? tLR : tLC, o = Q[k], d = o - this.qAnt[k]; if (d > tope) Q[k] = this.qAnt[k] + tope; else if (d < -tope) Q[k] = this.qAnt[k] - tope;
        de[k] = Math.abs(o - Q[k]) > 0.01 ? o - Q[k] : 0;
      }
    } else if (habia) for (let i = 0; i < _CICLO.length; i++) Q[_CICLO[i]] = this.qAnt[_CICLO[i]];
    // el muelle recoge la carrera donde está (postura y velocidad): cuando el ciclo se apaga, sigue desde ahí sin tirón
    const dr = suave(wl, 0.5, 0.9);   // solo cuando el ciclo manda: con el ciclo a medias, el muelle va a lo suyo y no corre con él
    for (let i = 0; i < _CICLO.length; i++) { const k = _CICLO[i]; if (k === K_.b && this.ciclo.agacha) continue; if (dg > 0) qv[k] = mezcla(qv[k], (Q[k] - this.qAnt[k]) / dg, dr); if (dg > 0 || !habia) q[k] = mezcla(q[k], Q[k], dr); }
    // Al mezclar dos apoyos, la pierna intermedia puede quedar más estirada.
    // Calcula el suelo con los dos extremos de cada bota antes de bajar la pelvis.
    if (this.ciclo.agacha && !this.gestoPiernas && dg > 0 && j.agacha) {
      let minimo = -.55;
      for (let i = 0; i < 2; i++) {
        const muslo = Q[8+2*i], lado = Q[9+2*i] * RAD, tibia = muslo - Q[12+i];
        const pie = mezcla(tibia + 84 - Q[K_.punta], c.pie[i], this.wP[i]) * RAD;
        const y = .91 - .42 * Math.cos(lado) * Math.cos(muslo * RAD) - .4 * Math.cos(.6 * lado) * Math.cos(tibia * RAD);
        minimo = Math.max(minimo, .071 - .045 * Math.cos(pie) - y, .05 + .15 * Math.cos(pie) - y);
      }
      Q[K_.b] = Math.max(Q[K_.b], minimo - .012, this.qAnt[K_.b] - dg * 1.48);
    }
    if (j.modo === 'suelo' && j.agachaK > .001 && dg > 0 && !this.gestoPiernas && !j.agacha)
      Q[K_.b] = haciaValor(this.qAnt[K_.b], Q[K_.b], 1.5 * dg);
    // agachada, la cadera (b) no salta: con el ciclo a medias y cambios bruscos de dirección botaba hasta 28 cm/f a
    // 144 fps (H5.2d, 2.ª vuelta). Como mucho 0,1 m por fotograma de 1/60, también cuando la empuja el suelo (0,115: el suelo pedía hasta 0,28), andando: al caer, el suelo manda
    if (dg > 0 && habia && j.modo === 'suelo' && this.tSuelo > 0.3 && (this.ciclo.agacha || wl > 0.5))
      Q[K_.b] = haciaValor(this.qAnt[K_.b], Q[K_.b], 6.9 * dg);
    this.qAnt.set(Q); this.pieA[0] = c.pie[0]; this.pieA[1] = c.pie[1];
    this.torP = c.torP * wl; this.torC = c.torC * wl; this.torH = -0.1 * this.torC;
    // la cabeza bota menos que el cuerpo: el cuello se come el 40 % del bote rápido (todo, con el movimiento reducido)
    if (dg > 0) this.bLento = tiende(this.bLento, Q[K_.b], 0.3, dg);
    this.cabY = -(1 - this.ciclo.agacha) * (Opciones.movimientoReducido ? 1 : 0.4) * (Q[K_.b] - this.bLento) * wl;
  },
  // un peso del ciclo (wl o wa, con su velocidad nv) hacia obj: muelle crítico de ω 20/s y, como mucho, 6° de cambio en el canal más
  // alejado (gap) por fotograma
  _pesa(n, nv, obj, gap, dg) {
    // con el ciclo y el muelle cerca (gap ≤ 10°), ω 60/s: al arrancar, Vera pasa de 0 a 5 m/s en 0,1 s y, con el peso a medias,
    // el pie de apoyo resbalaba (se mezclaba el clavado con el que va con el cuerpo)
    const w = 20 * limita(30 / Math.max(gap, 1), 1, 3), u = w * dg, e = 1 / (1 + u + 0.48 * u * u + 0.235 * u * u * u), c = this[n] - obj, t = (this[nv] + w * c) * dg, tope = 360 * dg / Math.max(gap, 1e-3);
    let x = limita(obj + (c + t) * e, 0, 1); this[nv] = (this[nv] - w * t) * e;
    if (Math.abs(x - this[n]) > tope) { x = this[n] + Math.sign(x - this[n]) * tope; this[nv] = (x - this[n]) / dg; }
    this[n] = x;
  },
  // giro alrededor del eje vertical para lo que viene (pelvis, pecho o cabeza; 0, nada)
  _gira(g) { this._yc = Math.cos(g * RAD); this._ys = Math.sin(g * RAD); },
  // local → mundo: el giro por partes (_gira) y luego el del cuerpo entero (W.M, por columnas), alrededor del pivote
  _T(o, x, y, z) {
    const W = this.W, M = W.M; if (this._ys) { const x0 = x * this._yc - z * this._ys; z = x * this._ys + z * this._yc; x = x0; } y += W.dy - W.piv;
    o[0] = W.x + M[0] * x + M[3] * y + M[6] * z; o[1] = W.y + W.piv + M[1] * x + M[4] * y + M[7] * z; o[2] = W.z + M[2] * x + M[5] * y + M[8] * z; return o;
  },
  _gt(o, x, y, z) {                                          // dobla el tronco desde la pelvis
    const t = -this.q[K_.tronco] * RAD * suave(y, 0.93, 1.12), c = Math.cos(t), s = Math.sin(t), v = y - 0.95;
    return this._T(o, x, 0.95 + v * c - z * s, z * c + v * s);
  },
  _v() { return this.pila[this.ip++]; },
  _dir(o, a, l, s) { const A = a * RAD, L = l * RAD; o[0] = Math.sin(L) * s; o[1] = -Math.cos(L) * Math.cos(A); o[2] = -Math.cos(L) * Math.sin(A); return o; },
  _z(a, b, r, s, c, e = 0) {                                  // a y b ya en el mundo
    const i = this.n++ * 4, A = this.aA.array, B = this.aB.array, C = this.aC.array;
    A[i] = a[0]; A[i + 1] = a[1]; A[i + 2] = a[2]; A[i + 3] = r; B[i] = b[0]; B[i + 1] = b[1]; B[i + 2] = b[2]; B[i + 3] = s; C[i] = c.r; C[i + 1] = c.g; C[i + 2] = c.b; C[i + 3] = e;
  },
  // en la pared, si un pie (punta o suela) se mete en la fachada más de PIE_HONDO, todo el cuerpo se aparta lo que sobra. Con la
  // entrada en diagonal rápida (17 m/s de lado) el ciclo largo metía la punta 13 cm con el marco puesto y hasta 27 al entrar
  _saca() {
    const fa = this.fach; if (!fa[0]) return;
    const A = this.aA.array, B = this.aB.array, nx = fa[1], nz = fa[2]; let d = 0;
    for (const i of PIES_V) for (const X of [A, B]) { const q = i * 4; d = Math.min(d, X[q] * nx + X[q + 2] * nz - fa[3] - X[q + 3]); }
    const e = -d - PIE_HONDO; if (e <= 0) return;
    const ex = nx * e, ez = nz * e;
    for (let i = 0; i < this.n; i++) { const q = i * 4; A[q] += ex; A[q + 2] += ez; B[q] += ex; B[q + 2] += ez; }
    this.W.x += ex; this.W.z += ez; this.mano.x += ex; this.mano.z += ez; this.carrete.x += ex; this.carrete.z += ez;
  },
  // ---- armas (§3.4): en la mano, del puño g con el marco del antebrazo; la dirección sale de ha = [inclinación, giro]
  formas: {},
  _arma(g, e2, P, U, T) {
    const W = this._wa, ci = Math.cos(this.ha[0] * RAD), si = Math.sin(this.ha[0] * RAD), cg = Math.cos(this.ha[1] * RAD), sg = Math.sin(this.ha[1] * RAD), d = W[0], n = W[1], C = COL_ARMA, Z = (a, b, r, s, c, e) => this._z(a, b, r, s, c, e);
    for (let i = 0; i < 3; i++) { d[i] = ci * e2[i] + si * (cg * U[i] - sg * P[i]); n[i] = cg * P[i] + sg * U[i]; }
    const en = (o, l, k, sale) => { const w = W[o]; for (let i = 0; i < 3; i++) w[i] = g[i] + d[i] * l + n[i] * k; return sale ? this._T(w, w[0], w[1], w[2]) : w; };   // sin la pila de _cuerpo
    const forma = this.formas[this.armaMano];
    if (forma) {
      forma(en, Z, C);
      this.base.fromArray(en(6,0.2,0,1)); this.punta.fromArray(en(7,1.06,0,1));
    } else if (this.armaMano === 'bajamar') {
      Z(en(2, -0.08, 0, 1), en(3, 0.18, 0, 1), 0.017, 0.016, C.laton);
      for (const l of [-0.02, 0.04, 0.1]) Z(en(2, l, 0, 1), en(3, l + 0.01, 0, 1), 0.019, 0.019, C.cuero);
      Z(en(2, -0.1, 0, 1), en(3, -0.09, 0, 1), 0.024, 0.024, C.bombilla, -0.4);
      Z(en(2, 0.19, -0.06, 1), en(3, 0.19, 0.06, 1), 0.012, 0.012, C.laton);
      // hoja: núcleo de agua que se afina y ondula, curva de 4 cm, y un filo brillante hacia el lado que corta
      const L = Armas.hoja() * this.hoja, quieta = Opciones.movimientoReducido, t = Juego.t;
      for (let k = 0; k < 6; k++) {
        const u0 = k / 6, u1 = (k + 1) / 6, f0 = 0.04 * 4 * u0 * (1 - u0), f1 = 0.04 * 4 * u1 * (1 - u1), o0 = quieta ? 0 : 0.015 * Math.sin(t * 6 * PI + u0 * 9) * u0, o1 = quieta ? 0 : 0.015 * Math.sin(t * 6 * PI + u1 * 9) * u1;
        Z(en(4, 0.2 + L * u0, -f0 + o0, 1), en(5, 0.2 + L * u1, -f1 + o1, 1), 0.026 - 0.02 * u0, 0.026 - 0.02 * u1, C.nucleo);
      }
      for (let k = 0; k < 3; k++) { const u0 = k / 3, u1 = (k + 1) / 3; Z(en(4, 0.2 + L * u0, 0.016 - 0.16 * u0 * (1 - u0), 1), en(5, 0.2 + L * u1, 0.016 - 0.16 * u1 * (1 - u1), 1), 0.008 - 0.004 * u0, 0.008 - 0.004 * u1, C.filo, -0.6); }
      // el filo de marea: durante el golpe la estela llega hasta el alcance (es lo que corta)
      const golpea = this.gesto.startsWith('golpeFilo') && this.tGesto < (GESTOS[this.gesto] || { fin: 0.4 }).fin;
      const b = en(6, 0.2, 0, 1); this.base.set(b[0], b[1], b[2]); const p = en(7, 0.2 + (golpea ? Armas.alcance('bajamar') - 0.6 : L), 0, 1); this.punta.set(p[0], p[1], p[2]);
    } else if (this.armaMano === 'una') {
      Z(en(2, -0.15, 0, 1), en(3, 0.7, 0, 1), 0.022, 0.022, C.hierro);
      Z(en(2, -0.17, 0, 1), en(3, -0.15, 0, 1), 0.03, 0.03, C.junta);
      for (const l of [0.3, 0.55]) Z(en(2, l, 0, 1), en(3, l + 0.015, 0, 1), 0.026, 0.026, C.rojo);
      Z(en(2, 0.7, 0, 1), en(3, 0.95, 0, 1), 0.07, 0.07, C.cabeza); Z(en(2, 0.82, -0.14, 1), en(3, 0.82, 0.14, 1), 0.07, 0.07, C.cabeza);
      Z(en(2, 0.81, 0, 1), en(3, 0.84, 0, 1), 0.074, 0.074, C.rojo);
      for (const k of [-1, 1]) { Z(en(2, 0.82, 0.14 * k, 1), en(3, 0.76, 0.22 * k, 1), 0.05, 0.04, C.cabeza); Z(en(2, 0.76, 0.22 * k, 1), en(3, 0.66, 0.26 * k, 1), 0.04, 0.026, C.cabeza); Z(en(2, 0.66, 0.26 * k, 1), en(3, 0.58, 0.25 * k, 1), 0.026, 0.015, C.cabeza); }
      const b = en(6, 0.7, 0, 1); this.base.set(b[0], b[1], b[2]); const p = en(7, 0.95, 0, 1); this.punta.set(p[0], p[1], p[2]);
    }
  },
  // guardadas (§9, punto 6): la empuñadura de Bajamar en la cadera izquierda, 35° hacia delante; la Uña en la derecha, cabeza abajo
  _guardadas() {
    const W = this._wa, C = COL_ARMA, Z = (a, b, r, s, c, e) => this._z(a, b, r, s, c, e), en = (x, y, z) => { const w = W[this._iw++ % 12]; return this._T(w, x, y, z); }, T = w => w, lleva = id => Guardado.partida && Guardado.partida.huecos.includes(id) && this.armaMano !== id;
    for (let h = 0; h < 2; h++) {
      const id = Armas.de(h), forma = this.formas[id];
      if (!forma || !lleva(id)) continue;
      const s = h ? -1 : 1, centro = id === 'palamar' ? 0 : 0.5;
      forma((i,l,k) => en(s*(l-centro)*0.46+k, 1.05+(l-centro)*0.78, 0.26+0.07*h), Z, C);
    }
    if (lleva('bajamar')) { Z(T(en(-0.19, 0.9, 0.08)), T(en(-0.19, 1.05, -0.13)), 0.017, 0.016, C.laton); Z(T(en(-0.19, 1.06, -0.14)), T(en(-0.19, 1.07, -0.15)), 0.024, 0.024, C.bombilla, -0.4); Z(T(en(-0.19, 0.93, 0.0)), T(en(-0.19, 0.99, 0.05)), 0.012, 0.012, C.laton); }
    if (lleva('una')) { Z(T(en(0.2, 1.18, 0.2)), T(en(0.2, 0.55, 0.02)), 0.02, 0.02, C.hierro); Z(T(en(0.2, 0.58, 0.03)), T(en(0.2, 0.42, -0.02)), 0.06, 0.06, C.cabeza); Z(T(en(0.13, 0.5, 0.0)), T(en(0.27, 0.5, 0.0)), 0.055, 0.055, C.cabeza); Z(T(en(0.2, 0.52, 0.0)), T(en(0.2, 0.55, 0.01)), 0.062, 0.062, C.rojo); }
  },
  _cuerpo(dt) {
    if (this.ropa !== Tiendas.puesto('ropa').id) this._viste(Tiendas.puesto('ropa'));
    const q = this.q, C = this.col, v = () => this._v(), T = (p) => this._T(v(), p[0], p[1], p[2]), mas = (p, d, l) => { const o = v(); o[0] = p[0] + d[0] * l; o[1] = p[1] + d[1] * l; o[2] = p[2] + d[2] * l; return o; }, en = (x, y, z) => { const o = v(); o[0] = x; o[1] = y; o[2] = z; return o; };
    this.n = 0; const Z = (a, b, r, s, c, e) => this._z(a, b, r, s, c, e);
    this.ip = 0; this._gira(this.torP); Z(T(en(-0.065, 0.93, 0)), T(en(0.065, 0.93, 0)), 0.092, 0.092, C.pet); this._gira(0);
    const cP = 0.095 * Math.cos(this.torP * RAD), sP = 0.095 * Math.sin(this.torP * RAD);   // las caderas giran con la pelvis
    const tr = q[K_.tronco], ma = Jugador.marea / 100;
    for (const s of [-1, 1]) {
      this.ip = 4; const d = s > 0 ? 0 : 2, c0 = q[8 + d], c1 = q[9 + d], ro = q[s > 0 ? 12 : 13], H = en(cP * s, 0.91, sP * s), d1 = this._dir(v(), c0, c1, s), R = mas(H, d1, 0.42), d2 = this._dir(v(), c0 - ro, c1 * 0.6, s), A = mas(R, d2, 0.4);
      const wH = T(H), wR = T(R), wA = T(A);
      Z(wH, wR, 0.089, 0.064, C.pet); Z(wR, wA, 0.063, 0.05, C.pet);
      const g1 = mas(R, d2, 0.1), g2 = mas(R, d2, 0.19); g1[2] += 0.018; g2[2] += 0.014; Z(T(g1), T(g2), 0.056, 0.05, C.pet);   // gemelo
      Z(T(mas(R, d2, 0.2)), wA, 0.071, 0.062, C.bota); Z(T(mas(R, d2, 0.185)), T(mas(R, d2, 0.2)), 0.074, 0.074, C.banda);
      const pf = this._dir(v(), mezcla(c0 - ro + 84 - q[K_.punta], this.pieA[s > 0 ? 0 : 1], this.wP[s > 0 ? 0 : 1]), c1 * 0.4, s); Z(T(mas(A, pf, -0.04)), T(mas(A, pf, 0.15)), 0.058, 0.045, C.bota);
      const su = this._dir(v(), c0 - ro, c1 * 0.4, s), s1 = mas(mas(A, pf, -0.045), su, 0.026), s2 = mas(mas(A, pf, 0.15), su, 0.014); Z(T(s1), T(s2), 0.045, 0.036, C.banda);
      const l1 = mas(H, d1, 0.04), l2 = mas(R, d1, -0.02); l1[0] += 0.083 * s; l1[2] += 0.02; l2[0] += 0.056 * s; l2[2] += 0.02; Z(T(l1), T(l2), 0.011, 0.01, C.marea, limita(ma / 0.6, 0, 1));
    }
    this._gira(this.torP); this._iw = 0; this._guardadas(); this._gira(this.torC);       // del pecho arriba, al revés que la pelvis
    // la mano (§9.16.4): puño suelto con las mismas tres cápsulas (palma, dedos doblados y pulgar encima) cuando corre o pega
    // (k = max(r·wl, golpe)); quieta, a medio cerrar. Se mezclan los extremos entre la mano recta de antes y el puño, con 0,35 + 0,65·k
    const pP = 0.35 + 0.65 * Math.max(this.ciclo.rs * this.wl, this.kG), pR = 1 - pP, brIn = this.co.brIn;
    this.nBr0 = this.n;   // los brazos y las manos: lo único que se ve de Vega en primera persona sobre la moto (soloBrazos)
    for (const s of [-1, 1]) {
      this.ip = 4; const d = s > 0 ? 0 : 2, a0 = q[2 + d], a1 = q[3 + d], co = q[s > 0 ? 6 : 7];
      // el hombro sigue al tronco doblado; el brazo parte de ahí. Corriendo, delante, el antebrazo se mete hacia el pecho (brIn)
      const t = -tr * RAD, c = Math.cos(t), S = Math.sin(t), vy = 1.385 - 0.95, sube = Math.max(0, a1 - 60) * 0.0006, h = en((0.17 + sube * 0.2) * s, 0.95 + vy * c + sube, vy * S), e1 = this._dir(v(), a0 - tr, a1, s), B = mas(h, e1, 0.27), e2 = this._dir(v(), a0 - tr + co, a1 * 0.92 - brIn[s > 0 ? 0 : 1] * this.wa - (typeof GestosVega !== 'undefined' ? GestosVega.br[s > 0 ? 0 : 1] : 0), s), M = mas(B, e2, 0.235);
      const wh = T(h), wB = T(B); this.brSup[s > 0 ? 0 : 1] = this.n; Z(wh, wB, 0.067, 0.057, C.blanco); Z(wB, T(mas(B, e2, 0.17)), 0.057, 0.054, C.blanco); Z(T(mas(B, e2, 0.172)), T(mas(B, e2, 0.2)), 0.061, 0.062, C.puno);
      // marco de la mano: e2 a lo largo del antebrazo (muñeca recta), P hacia la palma (hacia el cuerpo) y U = s·(e2 × P), al pulgar
      const P = v(), pd = -s * e2[0]; P[0] = -s - pd * e2[0]; P[1] = -pd * e2[1]; P[2] = -pd * e2[2];
      { const l = Math.hypot(P[0], P[1], P[2]) || 1; P[0] /= l; P[1] /= l; P[2] /= l; }
      const U = v(); U[0] = s * (e2[1] * P[2] - e2[2] * P[1]); U[1] = s * (e2[2] * P[0] - e2[0] * P[2]); U[2] = s * (e2[0] * P[1] - e2[1] * P[0]);
      // punto de la mano: (a, b, c) en el puño y, en la recta, l a lo largo del antebrazo y dz hacia atrás
      const pm = (a, b, cc, l, dz) => { const o = v(); for (let i = 0; i < 3; i++) o[i] = M[i] + pR * e2[i] * l + pP * (e2[i] * a + P[i] * b + U[i] * cc); o[2] += pR * dz; return T(o); };
      const m2 = T(mas(M, e2, 0.07));
      Z(pm(0.012, -0.004, 0.002, -0.03, 0), pm(0.058, -0.003, 0, 0.07, 0), pR * 0.036 + pP * 0.03, pR * 0.034 + pP * 0.032, C.piel);       // palma y dorso
      Z(pm(0.076, 0.012, 0.022, 0.05, 0), pm(0.074, 0.01, -0.02, 0.125, 0), pR * 0.03 + pP * 0.022, pR * 0.017 + pP * 0.019, C.piel);     // dedos doblados
      Z(pm(0.022, 0.008, 0.029, 0, 0), pm(0.066, 0.024, 0.016, 0.05, -0.04), pR * 0.018 + pP * 0.0135, pR * 0.013 + pP * 0.012, C.piel);   // pulgar, encima
      if (s > 0) {
        this.mano.set(m2[0], m2[1], m2[2]);
        this.carrete.set(mezcla(wB[0], m2[0], 0.58), mezcla(wB[1], m2[1], 0.58), mezcla(wB[2], m2[2], 0.58));
        if (this.armaMano && this.hoja > 0) this._arma(mas(M, e2, 0.07), e2, P, U, T);
      }
    }
    this.nBr1 = this.n;
    this.ip = 4;
    const gt = (x, y, z) => this._gt(v(), x, y, z);
    Z(gt(0, 1.45, 0.0), gt(0, 1.55, -0.004), 0.054, 0.052, C.piel);
    Z(gt(-0.075, 1.455, 0.035), gt(0.075, 1.455, 0.035), 0.068, 0.068, C.velo);
    // cabeza: compensa el tronco y el cabeceo para mirar al frente
    const cz = (-tr * 0.6 - q[K_.cabeza]) * RAD, cc = Math.cos(-cz), cs = Math.sin(-cz), t0 = -tr * RAD, bx = 0.95 + 0.55 * Math.cos(t0), bz = 0.55 * Math.sin(t0);
    // sobre el cuello ya doblado, gira al revés lo justo
    const ang = t0 - cz * 0.0 + (tr * 0.62 + q[K_.cabeza] * -1) * RAD, ac = Math.cos(ang), as = Math.sin(ang);
    const hc = Math.cos(this.torH * RAD), hs = Math.sin(this.torH * RAD), cY = this.cabY;   // la cabeza casi no gira y bota menos
    const cb = (o, x, y, z) => { const Y = y - 1.5, yc = this._yc, ys = this._ys; this._yc = hc; this._ys = hs; this._T(o, x, bx + Y * ac - z * as + cY, bz + z * ac + Y * as); this._yc = yc; this._ys = ys; return o; };
    const K = (x, y, z) => cb(v(), x, y, z);
    { const o = K(0, 1.62, -0.06); this.ojosW[0] = o[0]; this.ojosW[1] = o[1]; this.ojosW[2] = o[2]; }   // entre los ojos (pruebas de la primera persona)
    Z(K(0, 1.598, -0.028), K(0, 1.665, -0.012), 0.085, 0.116, C.piel, -0.001); Z(K(0, 1.568, -0.055), K(0, 1.605, -0.045), 0.042, 0.068, C.piel, -0.001);
    { const Hk = (a, b, c, d, e, f, r, t, col, em) => { this.ip = 20; Z(K(a, b, c), K(d, e, f), r, t, col, em); }, Hg = (a, b, c, d, e, f, r, t, col) => { this.ip = 20; Z(K(a, b, c), gt(d, e, f), r, t, col); };
    Hk(0, 1.708, 0.014, 0, 1.655, 0.042, 0.128, 0.126, C.velo);                                   // capucha sobre el cráneo
    for (const s of [-1, 1]) {
      Hk(0.1 * s, 1.69, -0.006, 0.106 * s, 1.585, 0.006, 0.05, 0.046, C.velo);                  // a los lados de la cara
      Hg(0.106 * s, 1.585, 0.006, 0.15 * s, 1.43, 0.01, 0.046, 0.05, C.velo);                   // y cae sobre los hombros
    }
    // flequillo: mechones anchos hundidos en la frente (solo asoman 3-6 mm), peinados hacia un lado, y uno suelto
    Hk(0.0245, 1.7190, -0.0708, -0.0431, 1.6934, -0.0976, 0.0440, 0.0180, C.cobre, -0.001);
    Hk(-0.0094, 1.7220, -0.0817, -0.0780, 1.7013, -0.0683, 0.0360, 0.0150, C.mechon, -0.001);
    Hk(0.0375, 1.7245, -0.0752, 0.0000, 1.6913, -0.1139, 0.0340, 0.0130, C.mechon, -0.001);
    Hk(0.0319, 1.7232, -0.0764, 0.0752, 1.7026, -0.0729, 0.0340, 0.0140, C.cobre, -0.001);
    Hk(0.0597, 1.7239, -0.0646, 0.0919, 1.7073, -0.0456, 0.0260, 0.0110, C.mechon, -0.001);
    Hk(-0.0395, 1.7153, -0.1070, -0.0723, 1.6961, -0.0979, 0.0085, 0.0030, C.cobre, -0.001);
    }
    this.ip = 20; for (const s of [-1, 1]) { Z(K(0.032 * s, 1.652, -0.107), K(0.033 * s, 1.638, -0.107), 0.0155, 0.014, C.ojoF, -0.45); this.ip = 20; Z(K(0.0325 * s, 1.6505, -0.1122), K(0.0329 * s, 1.6405, -0.1122), 0.0138, 0.0128, C.irisF, -0.6); this.ip = 20; Z(K(0.0372 * s, 1.6518, -0.1256), K(0.0375 * s, 1.6514, -0.1256), 0.0032, 0.0032, C.chispa, -0.35); this.ip = 20; Z(K(0.025 * s, 1.683, -0.122), K(0.062 * s, 1.685, -0.112), 0.006, 0.005, C.cobre, -0.001); } Z(K(0, 1.656, -0.12), K(0, 1.626, -0.1315), 0.0072, 0.0098, C.piel, -0.001); Z(K(-0.007, 1.6215, -0.1225), K(0.007, 1.6215, -0.1225), 0.0058, 0.0058, C.piel, -0.001);
    this.ip = 20; Z(K(-0.0185, 1.5905, -0.1105), K(0, 1.588, -0.1152), 0.0026, 0.0034, C.boca, -0.001); this.ip = 20; Z(K(0, 1.588, -0.1152), K(0.0185, 1.5905, -0.1105), 0.0034, 0.0026, C.boca, -0.001); this.ip = 20; Z(K(-0.0095, 1.5822, -0.1118), K(0.0095, 1.5822, -0.1118), 0.0042, 0.0042, C.labio, -0.001);
    this._saca();
    this.ip = 4; const ho = gt(0, 1.5, 0); this.hombro.set(ho[0], ho[1], ho[2]);
    // cadenas
    this.ip = 34; this._gira(this.torP * 0.5); for (const k of this.fal) if (!k.velo) this._gt(k.raiz, 0.076 * k.s, 0.995, 0.126); this._gira(0); for (const k of this.fal) if (k.velo) cb(k.raiz, k.l[0], k.l[1], k.l[2]); for (const k of this.pelo) cb(k.raiz, k.l[0], k.l[1], k.l[2]);
    this._muelles(dt);
    for (const k of this.pelo) { const p = k.p, a = v(), b = v(), c = v(), d = v(); [a, b, c, d].forEach((o, i) => { o[0] = p[i * 3]; o[1] = p[i * 3 + 1]; o[2] = p[i * 3 + 2]; }); Z(a, b, k.radio, k.radio * 0.82, C.cobre); Z(b, c, k.radio * 0.82, k.radio * 0.5, C.cobre); Z(c, d, k.radio * 0.5, 0.006, C.brillo); this.ip -= 4; }
    this._tela(dt);
  },
  // Verlet en el marco de Vera: el aire empuja en contra de la velocidad y la inercia, en contra de la aceleración del cuerpo
  _muelles(dt) {
    // el viento sigue a la velocidad con un poco de retardo (vS, τ 0,1 s): al entrar en la pared la velocidad gira de golpe y, sin
    // esto, el faldón daba un latigazo de 27 cm/f
    const j = Jugador, W = this.W, vel = j.vel(), u = limita(vel, 0, 45) / Math.max(vel, 1e-3) * 0.42, vS = this.vS, kv = this.vSListo ? (dt > 0 ? 1 - Math.exp(-dt / PARED_V.vientoTau) : 0) : 1;
    vS[0] += (j.v.x - vS[0]) * kv; vS[1] += (j.v.y - vS[1]) * kv; vS[2] += (j.v.z - vS[2]) * kv; this.vSListo = true;
    const bx = -vS[0] * u, by = -vS[1] * u, bz = -vS[2] * u, t = this.t;
    // atrás y arriba del cuerpo, en el mundo
    const at = this._T(this._e1 || (this._e1 = [0, 0, 0]), 0, 1, 1), o = this._T(this._e2 || (this._e2 = [0, 0, 0]), 0, 1, 0), AX = at[0] - o[0], AY = at[1] - o[1], AZ = at[2] - o[2];
    const de = this._T(this._e3 || (this._e3 = [0, 0, 0]), 1, 1, 0), DX = de[0] - o[0], DY = de[1] - o[1], DZ = de[2] - o[2], up = this._T(this._e4 || (this._e4 = [0, 0, 0]), 0, 2, 0), UX = up[0] - o[0], UY = up[1] - o[1], UZ = up[2] - o[2];
    const zas = dt > 0 && this.tSuelo < 0.15 ? Math.min(8, Math.max(0, this.golpe - 4) * 0.5) / 0.15 * 0.8 : 0;   // al aterrizar, los faldones caen por la espalda
    const brisa = j.modo === 'suelo' && vel < 2 ? 1.4 : 0, IX = this.iax, IY = this.iay, IZ = this.iaz, va = Math.min(vel, 30); this.fAleteo += dt * (9 + vel * 0.22);
    let n = dt > 0 ? Math.min(5, Math.ceil(dt * 120)) : 0; const s = n ? Math.min(dt / n, 1 / 60) : 0, mx = W.x - (this.ux ?? W.x), my = W.y - (this.uy ?? W.y), mz = W.z - (this.uz ?? W.z); this.ux = W.x; this.uy = W.y; this.uz = W.z;
    const salto = mx * mx + my * my + mz * mz > 60, esp = this.fal.length > 2 && this._espalda();
    for (let ci = 0; ci < this.cad.length; ci++) {
      const k = this.cad[ci], p = k.p, q = k.q, L = k.largo, ki = k.tela ? 0.67 : 1, ag = Nado.enAgua(j) && k.raiz[1] < CFG.mar.nivel, kAire = ag ? k.aire * 4 : k.aire, kPeso = ag ? k.peso * 0.15 : k.peso;   // bajo el agua flotan
      if (salto || !k.lista) { k.lista = true; k.sdOk = false; for (let i = 0; i <= k.n; i++) { p[i * 3] = q[i * 3] = k.raiz[0] + AX * i * L * 0.3; p[i * 3 + 1] = q[i * 3 + 1] = k.raiz[1] - i * L * 0.95; p[i * 3 + 2] = q[i * 3 + 2] = k.raiz[2] + AZ * i * L * 0.3; } }
      else {
        // la tela se lleva también parte de lo que se mueve la raíz respecto al cuerpo (TELA_V.arrastre): en una esquiva la cabeza
        // se mueve 8 m/s y, sin esto, la punta del velo se quedaba atrás de golpe. Si la raíz salta más de 4-15 cm en un fotograma
        // (de nadar a golpear, el cuerpo cambia de postura y la cabeza sube 43 cm), se la lleva entera: el borde saltaba 36 cm
        const rr = k.rr, fx = rr ? k.raiz[0] - W.x - rr[0] : 0, fy = rr ? k.raiz[1] - W.y - rr[1] : 0, fz = rr ? k.raiz[2] - W.z - rr[2] : 0, ka = k.tela ? mezcla(TELA_V.arrastre, 1, suave(Math.hypot(fx, fy, fz), 0.04, 0.15)) : 0, ex = mx + ka * fx, ey = my + ka * fy, ez = mz + ka * fz;
        for (let i = 1; i <= k.n; i++) { p[i * 3] += ex; q[i * 3] += ex; p[i * 3 + 1] += ey; q[i * 3 + 1] += ey; p[i * 3 + 2] += ez; q[i * 3 + 2] += ez; }
      }
      if (k.tela) { const rr = k.rr || (k.rr = [0, 0, 0]); rr[0] = k.raiz[0] - W.x; rr[1] = k.raiz[1] - W.y; rr[2] = k.raiz[2] - W.z; }
      for (let r = 0; r < n; r++) {
        p[0] = k.raiz[0]; p[1] = k.raiz[1]; p[2] = k.raiz[2];
        for (let i = 1; i <= k.n; i++) {
          let zt = k.tela ? zas * i / k.n : 0, a = i * 3, f = this.fAleteo - i * 1.15 + ci * 1.7, o1 = Math.sin(f) * (0.5 + va * 0.055), o2 = Math.sin(f * 0.63 + 2) * (0.4 + va * 0.04), vx = (p[a] - q[a]) / s, vy = (p[a + 1] - q[a + 1]) / s, vz = (p[a + 2] - q[a + 2]) / s, vv = k.tela ? vx * vx + vy * vy + vz * vz : 0;
          // la tela, como mucho a TELA_V.vMax respecto al cuerpo: con la esquiva lanzada (48 m/s) el viento llevaba la punta del velo de
          // arriba abajo a 17 m/s (12 cm por fotograma a 144 fps)
          if (vv > TELA_V.vMax * TELA_V.vMax) { const f = TELA_V.vMax / Math.sqrt(vv); vx *= f; vy *= f; vz *= f; }
          const ax = (bx + UX * o1 + DX * o2 - vx) * kAire + IX * ki + AX * zt + AX * brisa * (1 + Math.sin(t * 1.3 + i) * 0.5), ay = (by + UY * o1 + DY * o2 - vy) * kAire + IY * ki - 0.5 * zt - kPeso, az = (bz + UZ * o1 + DZ * o2 - vz) * kAire + IZ * ki + AZ * zt + AZ * brisa;
          q[a] = p[a]; q[a + 1] = p[a + 1]; q[a + 2] = p[a + 2]; p[a] += (vx + ax * s) * s; p[a + 1] += (vy + ay * s) * s; p[a + 2] += (vz + az * s) * s;
        }
        for (let i = 1; i <= k.n; i++) {
          const a = i * 3, b = a - 3;
          // no atraviesa el cuerpo: siempre por detrás de la raíz, y cada faldón a su lado
          let rx = p[a] - k.raiz[0], ry = p[a + 1] - k.raiz[1], rz = p[a + 2] - k.raiz[2]; const d = rx * AX + ry * AY + rz * AZ, min = k.tela ? 0.012 + i * 0.012 : 0.0 + i * 0.008; if (d < min) { const f = Math.min((min - d) * (k.tela ? 1 : 0.4), k.tela && !k.velo ? TELA_V.detras * s : 9); p[a] += AX * f; p[a + 1] += AY * f; p[a + 2] += AZ * f; }
          if (k.tela) { const l = rx * DX + ry * DY + rz * DZ, quiere = k.s * i * 0.02, dl = quiere - l, m = (l * k.s < 0.004 * i ? 0.25 : 0.12) * dl; p[a] += DX * m; p[a + 1] += DY * m; p[a + 2] += DZ * m; }
          const ex = p[a] - p[b], ey = p[a + 1] - p[b + 1], ez = p[a + 2] - p[b + 2], m = L / Math.max(1e-5, Math.hypot(ex, ey, ez)); p[a] = p[b] + ex * m; p[a + 1] = p[b + 1] + ey * m; p[a + 2] = p[b + 2] + ez * m;
          if (k.velo && esp) this._fuera(p, a);   // después del largo: lo último que manda es la espalda
        }
      }
      p[0] = k.raiz[0]; p[1] = k.raiz[1]; p[2] = k.raiz[2];
    }
    this._dx = DX; this._dy = DY; this._dz = DZ; this._ax = AX; this._ay = AY; this._az = AZ;
  },
  // el velo cuelga de la cabeza y, al agacharse (aterrizar, caer de la pared), la espalda se le venía encima: hasta 10 cm dentro
  // del chaquetón. Cada anillo del chaquetón es una elipse (centro, lado, atrás y arriba en el mundo, sus dos semiejes y la mitad
  // de la distancia a los vecinos); _fuera() saca hacia atrás el punto del velo que cae dentro, con 2 cm de holgura
  _espalda() {
    const A = this.anillos, E = this._ae || (this._ae = new Float32Array(A.length * 15)), o = this._e6 || (this._e6 = [0, 0, 0]), c = this._e7 || (this._e7 = [0, 0, 0]);
    for (let j = 0; j < A.length; j++) {
      const a = A[j], e = j < 5 || j > 8 ? 1 : 1 + this.pecho * (j === 5 ? 0.5 : j === 8 ? 0.6 : 1), b = j * 15;
      this._gira(mezcla(this.torP, this.torC, suave(a[0], 1.0, 1.3)));
      this._gt(c, 0, a[0], a[3]); E[b] = c[0]; E[b + 1] = c[1]; E[b + 2] = c[2];
      this._gt(o, 0.01, a[0], a[3]); E[b + 3] = (o[0] - c[0]) * 100; E[b + 4] = (o[1] - c[1]) * 100; E[b + 5] = (o[2] - c[2]) * 100;
      this._gt(o, 0, a[0], a[3] + 0.01); E[b + 6] = (o[0] - c[0]) * 100; E[b + 7] = (o[1] - c[1]) * 100; E[b + 8] = (o[2] - c[2]) * 100;
      this._gt(o, 0, a[0] + 0.01, a[3]); E[b + 9] = (o[0] - c[0]) * 100; E[b + 10] = (o[1] - c[1]) * 100; E[b + 11] = (o[2] - c[2]) * 100;
      E[b + 12] = a[1] * e + 0.02; E[b + 13] = a[2] * e + 0.02; E[b + 14] = Math.min(j ? a[0] - A[j - 1][0] : 0.04, j < A.length - 1 ? A[j + 1][0] - a[0] : 0.04) * 0.5;
    }
    this._gira(0); return true;
  },
  _fuera(p, a) {
    const E = this._ae;
    for (let b = 0; b < E.length; b += 15) {   // todos los anillos cercanos en altura: con el tronco doblado, el más cercano no basta
      const dx = p[a] - E[b], dy = p[a + 1] - E[b + 1], dz = p[a + 2] - E[b + 2];
      if (Math.abs(dx * E[b + 9] + dy * E[b + 10] + dz * E[b + 11]) > E[b + 14] * 1.5) continue;
      const ux = dx * E[b + 3] + dy * E[b + 4] + dz * E[b + 5], uz = dx * E[b + 6] + dy * E[b + 7] + dz * E[b + 8], X = E[b + 12], Zr = E[b + 13];
      if ((ux / X) ** 2 + (uz / Zr) ** 2 >= 1) continue;
      const f = Zr * Math.sqrt(Math.max(0, 1 - (ux / X) ** 2)) - uz; p[a] += E[b + 6] * f; p[a + 1] += E[b + 7] * f; p[a + 2] += E[b + 8] * f;
    }
  },
  _tela(dt = 0) {
    const P = this.tP.array, N = this.tN.array, A = this.anillos, L = this.L, o = this._e5 || (this._e5 = [0, 0, 0]);
    for (let j = 0; j < A.length; j++) {
      this._gira(mezcla(this.torP, this.torC, suave(A[j][0], 1.0, 1.3)));   // cada anillo, de la pelvis al pecho
      const a = A[j], e = j < 5 || j > 8 ? 1 : 1 + this.pecho * (j === 5 ? 0.5 : j === 8 ? 0.6 : 1), x = a[1] * e, z = a[2] * e;
      for (let i = 0; i <= L; i++) { const t = i / L * TAU, k = (j * (L + 1) + i) * 3; this._gt(o, Math.sin(t) * x, a[0], -Math.cos(t) * z + a[3]); P[k] = o[0]; P[k + 1] = o[1]; P[k + 2] = o[2]; }
    }
    this._gira(0); const DX = this._dx, DY = this._dy, DZ = this._dz, C = this.COL, F = this.FIL, fa = this.fAleteo * 0.9, vel = Jugador.vel();
    for (let f = 0; f < this.fal.length; f++) {
      const k = this.fal[f], p = k.p;
      for (let r = 0; r < F; r++) {
        const a = Math.max(1, r) * 3, b = a - 3; let tx = p[a] - p[b], ty = p[a + 1] - p[b + 1], tz = p[a + 2] - p[b + 2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
        // lado perpendicular a la tira; normal hacia fuera
        const d = DX * tx + DY * ty + DZ * tz; let sx = DX - tx * d, sy = DY - ty * d, sz = DZ - tz * d; const m = Math.hypot(sx, sy, sz) || 1; sx /= m; sy /= m; sz /= m;
        // el lado gira como mucho TELA_V.giro rad/s: con la tira casi de lado (paralela a DX) se daba la vuelta en un fotograma y
        // las esquinas saltaban 34-36 cm (picado, zambullida; el velo, al golpear nadando). En el velo, solo con la tira a menos
        // de 30° de DX (m < 0,5): con retraso siempre, sus bordes entraban en el torso
        const gira = !k.velo || m < 0.5;
        {   // el lado se guarda siempre (también en el velo): al entrar en la zona, parte del lado de antes
          const SV = k.sv || (k.sv = new Float32Array(F * 3)), i3 = r * 3;
          if (gira && k.sdOk && dt > 0) {
            let ox = SV[i3], oy = SV[i3 + 1], oz = SV[i3 + 2]; const e = ox * tx + oy * ty + oz * tz; ox -= tx * e; oy -= ty * e; oz -= tz * e;
            const mo = Math.hypot(ox, oy, oz);
            if (mo > 1e-3) {
              ox /= mo; oy /= mo; oz /= mo; const ang = Math.acos(limita(ox * sx + oy * sy + oz * sz, -1, 1)), tope = TELA_V.giro * dt;
              if (ang > tope) {   // gira del lado viejo al nuevo por el plano perpendicular a la tira, como mucho «tope»
                let px = ty * oz - tz * oy, py = tz * ox - tx * oz, pz = tx * oy - ty * ox; if (px * sx + py * sy + pz * sz < 0) { px = -px; py = -py; pz = -pz; }
                const c = Math.cos(tope), si = Math.sin(tope); sx = ox * c + px * si; sy = oy * c + py * si; sz = oz * c + pz * si;
              }
            }
          }
          SV[i3] = sx; SV[i3 + 1] = sy; SV[i3 + 2] = sz;
        }
        const nx = ty * sz - tz * sy, ny = tz * sx - tx * sz, nz = tx * sy - ty * sx, w = k.velo ? k.w0 + r * k.dw : (r ? 0.072 : 0.088) + r * 0.0125, sq = nx * this._ax + ny * this._ay + nz * this._az < 0 ? -1 : 1, SC = k.sc || (k.sc = new Float32Array(F));
        // la curva de la tela hacia fuera (atrás): cambia de lado poco a poco; de golpe, las esquinas saltaban 9 cm (el doble de su curva)
        const s = SC[r] = k.sdOk && dt > 0 ? limita(sq, SC[r] - dt / TELA_V.curva, SC[r] + dt / TELA_V.curva) : k.sdOk ? SC[r] : sq;
        for (let c = 0; c < C; c++) { const u = c / (C - 1) * 2 - 1, q = (this.nt + f * this.nf + r * C + c) * 3, cu = -0.045 * u * u * (r ? 1 : 1.2) + (0.5 + 0.5 * Math.sin(fa + u * 2.2 - r + f * 2)) * 0.008 * r * Math.min(1, vel / 12); P[q] = p[r * 3] + sx * w * u + nx * s * cu; P[q + 1] = p[r * 3 + 1] + sy * w * u + ny * s * cu; P[q + 2] = p[r * 3 + 2] + sz * w * u + nz * s * cu; }
      }
      k.sdOk = true;
    }
    // normales por diferencias
    const nor = (k, a, b, c, d, inv) => { const ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[d * 3] - P[c * 3], vy = P[d * 3 + 1] - P[c * 3 + 1], vz = P[d * 3 + 2] - P[c * 3 + 2]; let x = (uy * vz - uz * vy) * inv, y = (uz * vx - ux * vz) * inv, z = (ux * vy - uy * vx) * inv; const m = Math.hypot(x, y, z) || 1; N[k * 3] = x / m; N[k * 3 + 1] = y / m; N[k * 3 + 2] = z / m; };
    for (let j = 0; j < A.length; j++) for (let i = 0; i <= L; i++) { const f = j * (L + 1), J = Math.min(j + 1, A.length - 1) * (L + 1), j0 = Math.max(j - 1, 0) * (L + 1); nor(f + i, f + (i + L - 1) % L, f + (i + 1) % L, j0 + i, J + i, -1); }
    for (let f = 0; f < this.fal.length; f++) for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) { const q = this.nt + f * this.nf, R = (x) => q + limita(x, 0, F - 1) * C + c, K = (x) => q + r * C + limita(x, 0, C - 1); nor(q + r * C + c, K(c - 1), K(c + 1), R(r - 1), R(r + 1), 1); }
    // la normal de los faldones, siempre hacia fuera (atrás)
    for (let k = this.nt; k < this.nt + this.fal.length * this.nf; k++) { const r = Math.floor((k - this.nt) % this.nf / C), f = Math.floor((k - this.nt) / this.nf), p = this.fal[f].p, a = Math.max(1, r) * 3; const tx = p[a] - p[a - 3], ty = p[a + 1] - p[a - 2], tz = p[a + 2] - p[a - 1]; let x = DY * tz - DZ * ty, y = DZ * tx - DX * tz, z = DX * ty - DY * tx; if (N[k * 3] * x + N[k * 3 + 1] * y + N[k * 3 + 2] * z < 0) { N[k * 3] *= -1; N[k * 3 + 1] *= -1; N[k * 3 + 2] *= -1; } if (this._signoFuera === undefined) { const e = x * this._ax + y * this._ay + z * this._az; this._signoFuera = e > 0 ? 1 : -1; } if (this._signoFuera < 0) { N[k * 3] *= -1; N[k * 3 + 1] *= -1; N[k * 3 + 2] *= -1; } }
  },
  // Vega bajo la superficie con la cámara fuera (2026-12-20, «al meterse al agua el personaje desaparece»): la superficie es opaca
  // desde arriba y, nadando en ella o al hundirse, tapaba todo menos la capucha (el 75 % de la silueta). Una segunda pasada, hija de la
  // malla (se oculta con ella), dibuja después del mar solo lo que está bajo el nivel, teñido de agua (sumerge, BAJO_SUP)
  _bajoSup(malla) {
    const q = malla.material.clone(); q.uniforms = malla.material.uniforms; q.defines = { BAJO_SUP: 1 };
    const b = new THREE.Mesh(malla.geometry, q); b.frustumCulled = false; b.renderOrder = 11; b.matrixAutoUpdate = false; malla.add(b); malla.bajoSup = b;
  },
  ojosW: [0, 0, 0], nBr0: 0, nBr1: 0, brSup: [-1, -1],
  cuadro(dt) {
    // primera persona en la moto (Raül, 2026-12-22): solo los brazos y las manos en el manillar; lo demás, con radio 0
    if (Camara.primera && (Jugador.modo === 'moto' || Moto.bajando > 0)) {
      const A = this.aA.array, B = this.aB.array;
      // del brazo, el antebrazo y la mano: el de arriba sale del hombro, pegado a la cámara, y tapaba media pantalla
      for (let i = 0; i < this.n; i++) if (i < this.nBr0 || i >= this.nBr1 || i === this.brSup[0] || i === this.brSup[1]) A[i * 4 + 3] = B[i * 4 + 3] = 0;
    }
    this.malla.geometry.instanceCount = this.n; this.aA.needsUpdate = this.aB.needsUpdate = this.aC.needsUpdate = true; this.tP.needsUpdate = this.tN.needsUpdate = true;
    this.alfa = dt > 0 ? tiende(this.alfa, Camara.cerca ? 0.3 : 1, 0.08, dt) : Camara.cerca ? 0.3 : 1; this.u.uAlfa.value = this.alfa; this.u.uMarea.value = Jugador.marea / 100;
    const ag = this.u.uNadaSup.value, nada = Nado.enAgua(Jugador) && !Nado.buceando(Jugador) ? 1 : 0; ag.x = CFG.mar.nivel; ag.y = dt > 0 ? tiende(ag.y, nada, 0.15, dt) : nada;   // nadando en la superficie (viste)
  },
};
