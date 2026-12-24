// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Utilidades de las tres fichas. Ninguna guarda referencias a la capa de la ciudad.
'use strict';
const SalasH56 = {
  caja(K, x, y, z, w, h, d, color, choca = -1, est = EST.LISO, brillo = 0, giro = 0) {
    K.caja(x, y, z, w, h, d, { color, choca, est, brillo, giro });
  },
  // ep y es: el estilo (EST) de las paredes y del suelo, que decide la textura. En paredes, PARED (zócalo, paños y cornisas) o LISO: ENCALADO y los demás pintan ventanas y balcones de fachada
  recinto(K, a, b, h, pared, piso, base = 0, ep = EST.PARED, es = EST.LISO) {
    const c = SalasH56.caja;
    for (const s of [-1, 1]) {
      c(K, s*(a+0.25), base, 0, 0.5, h-base, 2*b, pared, 0, ep);
      c(K, 0, base, s*(b+0.25), 2*a+1, h-base, 0.5, pared, 0, ep);
      c(K, s*1.6, 0, b-0.1, 0.13, 4.2, 0.15, '#46f3de', -1, EST.LUZ, 2);
    }
    c(K, 0, 4.1, b-0.1, 3.3, 0.13, 0.15, '#46f3de', -1, EST.LUZ, 2);
    c(K, 0, h, 0, 2*a, 0.5, 2*b, pared, 0);
    c(K, 0, base-0.2, 0, 2*a, 0.2, 2*b, piso, -1, es);
  },
  // ---- muebles (v20261223z10): piezas sin choque para vestir las salas. x, z: centro; y: base; g: giro en radianes
  M: {
    cajon(K, x, y, z, t = 0.8, color = '#8a6a48') { const c = SalasH56.caja; c(K, x, y, z, t, t, t, color, -1, EST.MADERA); c(K, x, y + t * 0.42, z, t + 0.04, t * 0.12, t + 0.04, '#5b4331', -1, EST.MADERA); },
    barril(K, x, y, z, r = 0.34, h = 0.9, color = '#6f5138') { K.cilindro(x, y, z, r, h, { color, choca: -1, est: EST.MADERA }); K.cilindro(x, y + h * 0.3, z, r + 0.02, 0.06, { color: '#3a3f44', choca: -1 }); K.cilindro(x, y + h * 0.72, z, r + 0.02, 0.06, { color: '#3a3f44', choca: -1 }); },
    banco(K, x, y, z, l = 2, g = 0, color = '#8a6a48') { const c = SalasH56.caja, s = Math.sin(g), co = Math.cos(g); c(K, x, y + 0.42, z, l, 0.08, 0.42, color, -1, EST.MADERA, 0, g); for (const u of [-1, 1]) c(K, x + co * u * (l / 2 - 0.15), y, z - s * u * (l / 2 - 0.15), 0.08, 0.42, 0.36, '#3f3a38', -1, EST.LISO, 0, g); },
    mesa(K, x, y, z, w = 1.6, d = 0.8, g = 0, color = '#7b5c40') { const c = SalasH56.caja, s = Math.sin(g), co = Math.cos(g); c(K, x, y + 0.82, z, w, 0.07, d, color, -1, EST.MADERA, 0, g); for (const u of [-1, 1]) for (const v of [-1, 1]) { const a = u * (w / 2 - 0.08), b = v * (d / 2 - 0.08); c(K, x + co * a + s * b, y, z - s * a + co * b, 0.07, 0.82, 0.07, '#4a3a2e', -1, EST.MADERA, 0, g); } },
    estante(K, x, y, z, w = 1.6, g = 0, colores = ['#c8643c', '#3f8f86', '#e3b04f', '#7a8fa6']) {
      const c = SalasH56.caja, s = Math.sin(g), co = Math.cos(g);
      for (const u of [-1, 1]) c(K, x + co * u * (w / 2), y, z - s * u * (w / 2), 0.06, 1.9, 0.34, '#4a3a2e', -1, EST.MADERA, 0, g);
      for (let k = 0; k < 4; k++) { c(K, x, y + 0.2 + k * 0.5, z, w, 0.05, 0.34, '#6b523a', -1, EST.MADERA, 0, g);
        for (let i = 0; i < 4; i++) { const a = (i - 1.5) * w * 0.22, t = 0.12 + ((i * 7 + k * 3) % 4) * 0.04; c(K, x + co * a, y + 0.25 + k * 0.5, z - s * a, t, t + 0.06 * ((i + k) % 3), t, colores[(i + k * 2) % colores.length], -1, EST.LISO, 0, g); } }
    },
    farol(K, x, y, z, color = '#ffd27a', alto = 1.5) { const c = SalasH56.caja; c(K, x, y, z, 0.07, alto, 0.07, '#33383d', -1); c(K, x, y + alto, z, 0.22, 0.26, 0.22, color, -1, EST.LUZ, 1.6); c(K, x, y + alto + 0.26, z, 0.28, 0.05, 0.28, '#33383d', -1); },
    saco(K, x, y, z, color = '#b9a27a') { const c = SalasH56.caja; c(K, x, y, z, 0.62, 0.34, 0.44, color, -1); c(K, x + 0.1, y + 0.34, z + 0.05, 0.5, 0.28, 0.4, color, -1, EST.LISO, 0, 0.5); },
    tela(K, x, y, z, w, h, g, color) { SalasH56.caja(K, x, y, z, w, h, 0.03, color, -1, EST.LISO, 0, g); SalasH56.caja(K, x, y + h, z, w + 0.2, 0.07, 0.07, '#4a3a2e', -1, EST.MADERA, 0, g); },
    maceta(K, x, y, z, t = 0.3, verde = '#4f9a54', tiesto = '#b8643c') { const c = SalasH56.caja; c(K, x, y, z, t, t * 0.9, t, tiesto, -1); c(K, x, y + t * 0.9, z, t * 1.5, t * 1.3, t * 1.5, verde, -1); c(K, x + t * 0.3, y + t * 2, z - t * 0.2, t * 0.9, t * 0.9, t * 0.9, verde, -1); },
  },
  objetivo(t) { if (Misiones.texto !== t) Misiones._pinta(t); },
  carga(q, p) {
    if (q.huecos.includes('farola') && !q.armas.includes('farola')) Armas.valida(q,q);
    if (Array.isArray(p.encargos) && p.encargos.includes('e2') && q.hechas.includes('m3') && !q.encargos.includes('e2')) q.encargos.push('e2');
    for (const [id, premio] of [['tanido', q.cartas.includes('mudo')], ['palamar', q.encargos.includes('e2')]]) {
      if (premio && !q.armas.includes(id)) q.armas.push(id);
      if (!premio) {
        q.armas = q.armas.filter(a => a !== id);
        q.huecos = q.huecos.map(a => a === id ? 'patadas' : a);
      }
    }
  },
};
