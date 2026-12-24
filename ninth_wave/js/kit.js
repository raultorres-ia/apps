// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · piezas de la ciudad hechas en Blender (modelos/kit.js, de blender/scripts/kit.py). Solo dibuja: los choques siguen
// siendo los de ciudad.js. Hay dos clases de piezas:
//  - las que adornan una fachada (marcos, balcones, aparatos, tubos…), en la misma cuadrícula que pinta GLSL_SUPERFICIE;
//  - las que sustituyen de cerca a unas cajas (farolas, contenedores, depósitos, barcos, toldos…). Esas cajas van en mallas aparte
//    (Dibujo, «suplidas») y se esconden a menos de uKitR metros, justo donde aparece la pieza.
// Una llamada de dibujo por pieza. Con «La de siempre» no se dibuja ninguna.
'use strict';

const Kit = {
  LADO: 20, N: 10, piezas: {}, suplidas: new Map(), mallas: [], listo: false, pega: 0,

  // qué cajas se sustituyen y dónde va cada pieza. Se llama antes de hornear la ciudad
  prepara() {
    this.piezas = {}; this.suplidas = new Map(); this.mallas = []; this.listo = false; this._clave = '';
    if (typeof window === 'undefined' || !window.NW || !NW.kit) return;
    this.listo = true; Neon._sitios(); this._sustituye(); this._fachadas(); this._azoteas(); this._aceras();
  },
  _pon(n, x, y, z, giro, sx, sy, sz, c) { (this.piezas[n] || (this.piezas[n] = [])).push(Math.fround(x), y, Math.fround(z), giro, sx, sy, sz, c.r, c.g, c.b); },

  _sustituye() {
    const P = Ciudad.piezas, S = this.suplidas, quita = (q, x, z) => S.set(q, [Math.fround(x), Math.fround(z)]), es = (a, b) => Math.abs(a - b) < 1e-6;
    for (const q of P.farola) { quita(q, q.x, q.z); this._pon('farola', q.x, q.y, q.z, q.giro + PI, 1, q.h / 7, 1, lineal(q.color)); }
    const dep = []; for (const q of P.cilindro) if (q.estilo === EST.MADERA && es(q.h, 2.6)) { dep.push(q); quita(q, q.x, q.z); this._pon('deposito', q.x, q.y - 1.5, q.z, 0, q.w / 2, 1, q.w / 2, lineal(q.color)); }
    const suyo = (q, dy) => dep.find(d => Math.abs(d.x - q.x) < d.w && Math.abs(d.z - q.z) < d.w && Math.abs(d.y + dy - q.y) < 0.05);
    for (const q of P.cilindro) if (es(q.h, 0.35)) { const d = suyo(q, 2.6); if (d) quita(q, d.x, d.z); }
    const barcos = Ciudad.barcos.filter(b => Math.hypot(b.x, b.z) < 800).map(b => Object.assign({ c: null }, b)), mastiles = [];
    for (const q of P.caja) if (es(q.w, 0.16) && es(q.d, 0.16) && q.color === '#4a4650' && q.h > 4) { mastiles.push(q); quita(q, q.x, q.z); this._pon('antena', q.x, q.y, q.z, this._al(q.x, q.z) * 6, 1, q.h / 7, 1, lineal(q.color)); }
    for (const q of P.caja) {
      if (S.has(q)) continue;
      const c = () => lineal(q.color);
      if (q.estilo === EST.NAVE && es(q.h, 2.6) && (es(q.w, 6) && es(q.d, 2.4) || es(q.w, 2.4) && es(q.d, 6))) { quita(q, q.x, q.z); this._pon('contenedor', q.x, q.y, q.z, es(q.w, 6) ? 0 : PI / 2, 1, 1, 1, c()); }
      else if (es(q.w, 0.18) && es(q.d, 0.18) && es(q.h, 1.5)) { const d = suyo(q, -1.5); if (d) quita(q, d.x, d.z); }
      else if (q.color === '#4a4650' || q.color === '#ff6b4a') { const m = mastiles.find(m => es(m.x, q.x) && es(m.z, q.z) && q.y > m.y && q.y < m.y + m.h + 0.1); if (m) quita(q, m.x, m.z); }
      else if (q.detalle && q.estilo === EST.LISO && ['#9a9aa0', '#b5aca0', '#7d848c'].includes(q.color) && Math.abs(q.d - q.w * 0.7) < 1e-4) { quita(q, q.x, q.z); this._pon('maquina', q.x, q.y, q.z, 0, q.w, q.h, q.d, c()); }
      else if (q.estilo === EST.LISO && es(q.w, 1.1) && es(q.h, 1.3) && es(q.d, 0.04)) { quita(q, q.x, q.z); this._pon('sabana', q.x, q.y - 0.7, q.z, 0, 1, 1, 1, c()); }      // la colada de las azoteas (alfa 195: se mece y se tiñe)
      else if (q.estilo === EST.MADERA && es(q.w, 2.4) && es(q.h, 0.45) && es(q.d, 0.7)) { quita(q, q.x, q.z); this._pon('banco', q.x, q.y, q.z, 0, 1, 1, 1, c()); }
      else if (q.estilo === EST.LISO && es(q.w, 3) && es(q.h, 0.5) && es(q.d, 1.2)) { quita(q, q.x, q.z); this._pon('jardinera', q.x, q.y, q.z, 0, 1, 1, 1, c()); }
      else if (q.estilo === EST.PLANTA && es(q.w, 2.7) && es(q.h, 0.45) && es(q.d, 0.9)) { quita(q, q.x, q.z); this._pon('seto', q.x, q.y, q.z, 0, 1, 1, 1, c()); }     // los de las terrazas, no: son cientos
      else if (q.detalle && q.estilo === EST.MADERA && es(q.w, 1) && es(q.d, 0.8)) { quita(q, q.x, q.z); this._pon('cajon', q.x, q.y, q.z, 0, 1, q.h, 0.8, c()); }
      else if (q.detalle && q.estilo === EST.LISO && !q.giro && (es(q.h, 0.12) && (es(q.w, 4) && es(q.d, 1.9) || es(q.w, 1.9) && es(q.d, 4)) || es(q.h, 0.14) && es(q.d, 1.6))) {
        // el lado de la pared es el que choca
        const ex = q.d < q.w || es(q.d, 1.6), F = ex ? q.d : q.w, L = ex ? q.w : q.d, hay = s => Mundo.dentro(q.x + (ex ? 0 : s * (F / 2 + 0.4)), q.y - 0.5, q.z + (ex ? s * (F / 2 + 0.4) : 0), 0.05, 0.1) >= 0, a = hay(1), b = hay(-1);
        if (a === b) continue;
        const s = a ? -1 : 1, medio = es(q.h, 0.14), nx = ex ? 0 : s, nz = ex ? s : 0, r = medio ? 0 : F / 2 - 0.05; quita(q, q.x - nx * r, q.z - nz * r);
        this._pon('toldo', q.x - nx * r, q.y, q.z - nz * r, Math.atan2(-nx, -nz), L / 4, 1, medio ? 0.44 : 1, c());
      } else if (q.giro && !q.detalle) { const b = barcos.find(b => b.giro === q.giro && Math.hypot(b.x - q.x, b.z - q.z) < b.L * 0.6); if (b) { if (!b.c) b.c = q.color; quita(q, b.x, b.z); } }
    }
    for (const b of barcos) if (b.c) { const s = b.L / 9.5; this._pon('barco', b.x, 0.46, b.z, b.giro, s, Math.max(1.8, s * 0.75), s, lineal(b.c)); }
  },

  _al(x, z, k = 0) { return Neon.azar(x, z, k); },
  // el mismo azar que azar1() del sombreador: decide qué naves llevan portón
  _azar1(x, y) { const f = v => v - Math.floor(v); let a = f(x * 0.1031), b = f(y * 0.1031), c = a; const d = a * (b + 33.33) + b * (c + 33.33) + c * (a + 33.33); a += d; b += d; c += d; return f((a + b) * c); },

  // ---- fachadas: cada cara de edificio que da a la calle, celda a celda
  _fachadas() {
    const crema = lineal('#e6d8c0'), rot = new Map(), kr = (x, z) => Math.floor(x / 8) * 1000 + Math.floor(z / 8), T = Destinos.tiendas;
    for (const q of Neon.carteles) { const k = kr(q.x, q.z); if (!rot.has(k)) rot.set(k, []); rot.get(k).push(q); }
    const tapaRotulo = (x, y, z, w, h) => { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const q of rot.get(kr(x + i * 8, z + j * 8)) || []) { const a = q.tipo === 1 ? 1 : q.w / 2; if (Math.hypot(q.x - x, q.z - z) < a + w && y < q.y + q.h + 0.3 && y + h > q.y - 0.3) return true; } return false; };
    for (const q of Ciudad.piezas.caja) {
      const e = q.estilo; if (q.detalle || q.giro || this.suplidas.has(q) || q.h < 5 || q.w < 5 || q.d < 5 || ![EST.VENTANAS, EST.ENCALADO, EST.TERRAZA, EST.CALMA, EST.NAVE, EST.CRISTAL].includes(e)) continue;
      const sem = Math.floor((q.semilla * 255) % 256) / 255, base = lineal(q.color), marco = { r: base.r * 0.4 + crema.r * 0.42, g: base.g * 0.4 + crema.g * 0.42, b: base.b * 0.4 + crema.b * 0.42 };
      for (const [nx, nz, L, D] of [[0, 1, q.w, q.d / 2], [0, -1, q.w, q.d / 2], [1, 0, q.d, q.w / 2], [-1, 0, q.d, q.w / 2]]) {
        const cx = q.x + nx * D, cz = q.z + nz * D, tx = nz, tz = -nx, g = Math.atan2(-nx, -nz), al = k => this._al(cx, cz, k);
        const en = u => [cx + tx * (u - L / 2), cz + tz * (u - L / 2)];
        const libre = (x, y, z) => Mundo.dentro(x + nx * 0.8, y, z + nz * 0.8, 0.25, 0.5) < 0 && Mundo.suelo(x + nx * 0.8, z + nz * 0.8, y + 0.4) < y + 0.3;
        const pon = (n, u, y, sx, sy, sz, c) => { const [x, z] = en(u); this._pon(n, x, y, z, g, sx, sy, sz, c); };
        // piezas sueltas: ni sobre un rótulo ni junto a una tienda ni dentro de otro edificio
        const suelta = (n, u, y, w, h, c = crema, sy = 1) => { const [x, z] = en(u); if (u < w || u > L - w || y + h > q.y + q.h - 0.6 || !libre(x, y, z) || tapaRotulo(x, y, z, w, h) || (y < 6 && T.some(t => Math.hypot(t.x - x, t.z - z) < 9))) return false; pon(n, u, y, 1, sy, 1, c); return true; };
        const sube = (n, u, w, y0, c) => { const H = q.y + q.h - 0.7 - y0, k = Math.max(1, Math.round(H / 3.5)), s = H / k / 3.5; if (H < 2) return; for (let i = 0; i < k; i++) { const [x, z] = en(u), y = y0 + i * 3.5 * s; if (libre(x, y + 1, z) && !tapaRotulo(x, y, z, w, 3.5)) pon(n, u, y, 1, s, 1, c); } };
        if (e === EST.VENTANAS || e === EST.ENCALADO || e === EST.TERRAZA) {
          const ancho = e === EST.VENTANAS ? 3.7 : 4, nX = Math.max(1, Math.floor(L / ancho + 0.5)), nY = Math.max(1, Math.floor(q.h / 3.5 + 0.5)), cw = L / nX, ch = q.h / nY, visera = this._al(q.x, q.z, 3) < 0.4;
          for (let i = 0; i < nX; i++) {
            const u = cw * (i + 0.5), [x, z] = en(u);
            for (let j = 0; j < nY; j++) {
              const y = q.y + ch * j; if ((e !== EST.ENCALADO && y + ch * 0.24 < 4.3 && q.y < 4) || !libre(x, y + ch * 0.4, z)) continue;
              const h = this._al(x, z, j + 20);
              if (e === EST.VENTANAS) pon(visera && h < 0.6 ? 'ventana_visera' : 'ventana', u, y + ch * 0.52, cw / 3.7, ch / 3.5, 1, marco);
              else if (e === EST.ENCALADO) {
                pon('postigos', u, y + ch * 0.48, cw / 4, ch / 3.5, 1, [{ r: 0.04, g: 0.22, b: 0.2 }, { r: 0.1, g: 0.2, b: 0.34 }, { r: 0.36, g: 0.1, b: 0.05 }][Math.floor(this._al(q.x, q.z, 5) * 3)]);
                if ((i + Math.floor(sem * 9)) % 3 === 0 && j > 0) pon('balcon', u, y + 0.12, cw / 4, 1, 1, marco);
              } else if (h < 0.62) pon('mata', u + (h - 0.3) * 0.8, y + 0.3, cw * 0.62, 0.75 + h * 0.5, 0.5, { r: 0.09 + h * 0.08, g: 0.2 + h * 0.08, b: 0.05 });
              if (e !== EST.TERRAZA && i > 0) { const a = this._al(x, z, j + 50); if (a < 0.13) suelta('aire', cw * i, y + 1.9, 0.5, 0.7); else if (a < 0.17) suelta('parabolica', cw * i, y + 1.6, 0.5, 1); }
            }
          }
          if (q.y < 1) {
            if (e !== EST.ENCALADO) { const n = Math.max(1, Math.floor(L / 5 + 0.5)), w = L / n; for (let i = 0; i < n; i++) { const [x, z] = en(w * (i + 0.5)); if (libre(x, 4.2, z)) pon('imposta', w * (i + 0.5), 4.1, w / 5, 1, 1, marco); } }
            if (al(11) < 0.7) sube('bajante', L - 0.45, 0.3, q.y + 0.1, { r: base.r * 0.6, g: base.g * 0.6, b: base.b * 0.6 });
            if (al(12) < 0.45 && L > 12) sube('tubos', cw * Math.floor(nX * 0.5), 0.5, 4.5, crema);
          }
        } else if (e === EST.NAVE) {
          for (let k = 0; k * 9 < L - 6.5; k++) {
            if (this._azar1(k, sem * 40) < 0.4) { if (this._al(cx, cz, k + 30) < 0.5) suelta('cuadro', k * 9 + 4.5, 0.9, 0.6, 2); continue; }
            const [x, z] = en(k * 9 + 4.5); if (!libre(x, 1, z)) continue; pon('porton', k * 9 + 4.5, 0.02, 1, 1, 1, marco); suelta('cuadro', k * 9 + 7.7, 0.9, 0.6, 2); if (q.h > 9.5) suelta('luz_pared', k * 9 + 1.6, 4.4, 0.4, 0.5);
          }
          if (q.h > 12) for (let k = 0; k < 2; k++) suelta('extractor', L * (0.3 + 0.4 * k), 7.4 + al(13 + k), 0.9, 1.5);
          sube('bajante', L - 0.45, 0.3, 0.1, { r: base.r * 0.6, g: base.g * 0.6, b: base.b * 0.6 }); if (al(12) < 0.6) sube('tubos', 0.7, 0.5, 0.1, crema);
        } else if (e === EST.CALMA && L > 14) {
          const c = { r: base.r * 0.82, g: base.g * 0.84, b: base.b * 0.88 };
          for (let i = 1; i * 6 < L - 1; i++) {
            if (this._al(cx, cz, i) < 0.3) sube('tubos', i * 6, 0.5, 0.1, crema); else if (i % 2) suelta('luz_pared', i * 6, 3.7, 0.4, 0.5);
            for (let j = 1; (j + 1) * 5 < q.h; j++) { const a = this._al(cx + i, cz + j, 9); if (a < 0.2) suelta('panel', i * 6 - 3, q.y + j * 5 + 2.5, 2.9, 2.4, c); else if (a < 0.27) suelta('extractor', i * 6 - 3, q.y + j * 5 + 2.5, 0.9, 1); }
          }
        }
      }
    }
  },

  // ---- azoteas: ropa, huertos, placas, pérgolas, conductos, peces de tela y gatos. Nada choca, así que todo va a un paso del borde
  _azoteas() {
    const Q = { agujas: ['solar', 'conducto', 'huerto', 'solar', 'pergola', 'pez'], lonja: ['tendedero', 'conducto', 'pez', 'solar', 'tendedero', 'pergola'], tejares: ['tendedero', 'macetas', 'pergola', 'huerto', 'tendedero', 'pez'], vergel: ['huerto', 'pergola', 'solar', 'huerto', 'tendedero', 'pez'], astillero: ['conducto', 'solar', 'conducto', 'conducto'] };
    const largo = { solar: 2.2, conducto: 2.4, huerto: 1.9, pergola: 2.3, tendedero: 2.6, macetas: 1.1, pez: 0.5 }, tela = ['#d9583c', '#e3a23c', '#3f6fb8', '#b8508a', '#e6d8c0'].map(lineal), pelo = ['#c9803f', '#3a3440', '#d8cfc0', '#7d7884'].map(lineal), T = Ciudad.sitios.tano, crema = lineal('#e6d8c0');
    const libre = (x, y, z, R, h) => { const s = Mundo.alturaBajo(x, z, y + 0.4); return Math.abs(s - y) < 0.12 && Mundo.dentro(x, y + 0.15, z, R, h) < 0 && !Ciudad.perlas.some(q => Math.abs(q.y - y) < 5 && Math.hypot(q.x - x, q.z - z) < 3.5); };
    for (const a of Ciudad.azoteas) {
      const l = Q[a.barrio] || Q.lonja; if (a.w < 7 || a.d < 7 || T && Math.abs(a.y - T.y) < 1 && Math.hypot(a.x - T.x, a.z - T.z) < 30) continue;
      for (const [nx, nz, L, D] of [[0, 1, a.w, a.d / 2], [0, -1, a.w, a.d / 2], [1, 0, a.d, a.w / 2], [-1, 0, a.d, a.w / 2]]) {
        const tx = nz, tz = -nx, g = Math.atan2(-nx, -nz), n = Math.floor((L - 3) / 6.4);
        for (let i = 0; i < n; i++) {
          const u = (i + 0.5) * (L - 3) / n - (L - 3) / 2, bx = a.x + nx * (D - 1.75) + tx * u, bz = a.z + nz * (D - 1.75) + tz * u, h = this._al(bx, bz, 71);
          if (h > 0.62) continue; const p = l[Math.floor(h / 0.62 * l.length)], R = largo[p], c = tela[Math.floor(this._al(bx, bz, 72) * tela.length)];
          if (![-R, -R / 2, 0, R / 2, R].every(v => libre(bx + tx * v, a.y, bz + tz * v, 0.6, 2))) continue;
          this._pon(p, bx, a.y, bz, p === 'solar' ? 0 : p === 'pez' ? this._al(bx, bz, 73) * 0.9 - 0.3 : g, 1, 1, 1, c);
        }
        if (this._al(a.x + nx, a.z + nz, 74) < 0.3) { const u = (this._al(a.x + nx, a.z + nz, 75) - 0.5) * (L - 3), x = a.x + nx * (D - 0.75) + tx * u, z = a.z + nz * (D - 0.75) + tz * u; if (libre(x, a.y, z, 0.25, 0.6)) this._pon('gato', x, a.y, z, g + PI, 1, 1, 1, pelo[Math.floor(this._al(x, z, 76) * 4)]); }
      }
    }
  },
  // ---- aceras: contra la pared y solo donde queda sitio para que la gente pase (las filas llegan a 2,3 m del bordillo)
  _aceras() {
    const T = Destinos.tiendas, tono = ['#c9503f', '#2f7f86', '#8a5fb0', '#d08a35', '#3d5fa0'].map(lineal), pelo = ['#c9803f', '#3a3440', '#d8cfc0'].map(lineal);
    for (const q of Ciudad.piezas.caja) {
      const e = q.estilo; if (q.detalle || q.giro || q.y > 0.2 || q.h < 5 || q.w < 8 || q.d < 8 || ![EST.VENTANAS, EST.ENCALADO, EST.TERRAZA, EST.NAVE].includes(e)) continue;
      const m = Ciudad.manzanas.find(m => q.x > m.x0 && q.x < m.x1 && q.z > m.z0 && q.z < m.z1); if (!m) continue;
      for (const [nx, nz, L, D] of [[0, 1, q.w, q.d / 2], [0, -1, q.w, q.d / 2], [1, 0, q.d, q.w / 2], [-1, 0, q.d, q.w / 2]]) {
        const cx = q.x + nx * D, cz = q.z + nz * D, tx = nz, tz = -nx, g = Math.atan2(-nx, -nz), ancho = nx ? (nx > 0 ? m.x1 - cx : cx - m.x0) : nz > 0 ? m.z1 - cz : cz - m.z0;
        if (e !== EST.NAVE) for (let u = 5; u < L - 3; u += 7.4) {          // ropa en las ventanas
          const x = cx + tx * (u - L / 2), z = cz + tz * (u - L / 2), h = this._al(x, z, 81); if (h > (e === EST.ENCALADO ? 0.5 : 0.24)) continue; const y = 5.2 + 3.5 * Math.floor(this._al(x, z, 82) * 2.99); if (y + 2.6 > q.h) continue;
          if (Mundo.dentro(x + nx * 0.9, y + 1, z + nz * 0.9, 0.3, 1) < 0 && !Neon.carteles.some(c => Math.hypot(c.x - x, c.z - z) < 2.4 + c.w / 2 && c.y < y + 2.4 && c.y + c.h > y)) this._pon('ropa', x, y, z, g, 1, 1, 1, tono[0]);
        }
        if (ancho < 3.5) continue;
        for (let u = 2.6; u < L - 2; u += 5) {
          const x = cx + tx * (u - L / 2), z = cz + tz * (u - L / 2), h = this._al(x, z, 84), px = x + nx * 0.5, pz = z + nz * 0.5; if (h > 0.55) continue;
          if (Mundo.dentro(px, 0.4, pz, 0.35, 1.6) >= 0 || Math.abs(Mundo.suelo(px, pz, 0.6) - 0.15) > 0.08 || T.some(t => Math.hypot(t.x - x, t.z - z) < 9)) continue;
          const p = h < 0.13 ? 'vende' : h < 0.32 ? 'macetas' : h < 0.45 ? 'bici' : 'gato'; if (p === 'macetas' && e === EST.NAVE) continue;
          if (p === 'gato') this._pon(p, px, 0.15, pz, g + PI, 1, 1, 1, pelo[Math.floor(h * 97) % 3]); else this._pon(p, x + nx * 0.06, 0.15, z + nz * 0.06, g, 1, 1, 1, tono[Math.floor(h * 131) % 5]);
        }
      }
    }
  },
  // ---- cargueros con forma de pez que dan la vuelta a la isla, por fuera de las torres. Se mueven en el sombreador
  _cargueros(escena, B) {
    const d = NW.kit.d.dirigible; if (!d) return; const [a, nv, ni] = d, g = new THREE.InstancedBufferGeometry(); let o = a; const n = 6, G = new Float32Array(n * 4), K = new Float32Array(n * 3), t = ['#8a5fb0', '#c98a4a', '#4a68a8', '#b8606a', '#5f7d92', '#a8704a'].map(lineal);
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(B.buffer, o, nv * 3), 3)); o += nv * 12; g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(B.buffer, o, nv * 4), 4, true)); o += nv * 4;
    g.setAttribute('aCol', new THREE.BufferAttribute(new Uint8Array(B.buffer, o, nv * 4), 4, true)); o += nv * 4; g.setIndex(new THREE.BufferAttribute(new Uint16Array(B.buffer, o, ni), 1));
    for (let i = 0; i < n; i++) { G.set([i / n * 6.283 + (i % 2) * 0.5, 330 + (i * 37) % 90, 84 + (i * 23) % 40, i % 2 ? -1 : 1], i * 4); K.set([t[i].r, t[i].g, t[i].b], i * 3); }
    g.setAttribute('iG', new THREE.InstancedBufferAttribute(G, 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(K, 3)); g.instanceCount = n;
    const mat = this._material(); mat.vertexShader = `attribute vec4 aCol,iG; attribute vec3 iC; varying vec3 vP,vN,vC,vT; varying float vE; uniform float uT,uQuieto;
void main(){ vT=vec3(0.); float t=uT*(1.-uQuieto), a=iG.x+iG.w*t*.013, h=-a-(iG.w>0.?1.5708:-1.5708); vec3 p=position; p.z+=sin(t*1.1+iG.x*7.+p.x*.35)*.35*smoothstep(1.,-7.,p.x);
  float c=cos(h), s=sin(h); vP=vec3(75.+cos(a)*iG.y,iG.z+sin(t*.31+iG.x*5.)*1.6,sin(a)*(iG.y+40.))+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c); vN=vec3(normal.x*c+normal.z*s,normal.y,-normal.x*s+normal.z*c);
  vec3 k=aCol.rgb*aCol.rgb; vC=aCol.a>.86?k*2.38*iC:k; vE=aCol.a<.5?aCol.a*10.:0.; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
    const m = this.mCarga = new THREE.Mesh(g, mat); m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; escena.add(m); Dibujo.extras.push(m);
  },

  // ---- mallas: una por pieza, con las copias de las casillas de 20 m que están cerca y delante
  empieza(escena) {
    if (!this.listo) return;
    const bin = atob(NW.kit.b), B = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) B[i] = bin.charCodeAt(i);
    const mat = this._material(), N = this.N;
    for (const n in this.piezas) {
      const d = NW.kit.d[n], L = this.piezas[n], k = L.length / N; if (!d) continue;
      const [a, nv, ni] = d, g = new THREE.InstancedBufferGeometry(); let o = a;
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(B.buffer, o, nv * 3), 3)); o += nv * 12;
      g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(B.buffer, o, nv * 4), 4, true)); o += nv * 4;
      g.setAttribute('aCol', new THREE.BufferAttribute(new Uint8Array(B.buffer, o, nv * 4), 4, true)); o += nv * 4;
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(B.buffer, o, ni), 1));
      // ordena las copias por casilla: rellenar es copiar trozos seguidos
      const cas = new Map(); for (let i = 0; i < k; i++) { const c = this._casilla(L[i * N], L[i * N + 2]); if (!cas.has(c)) cas.set(c, []); cas.get(c).push(i); }
      const D = new Float32Array(L.length), T = new Map(); let p = 0; for (const [c, l] of cas) { T.set(c, [p * N, (p + l.length) * N]); for (const i of l) { for (let j = 0; j < N; j++) D[p * N + j] = L[i * N + j]; p++; } }
      const tope = Math.min(k, CFG.kit.tope), buf = new THREE.InstancedInterleavedBuffer(new Float32Array(tope * N), N); buf.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute('iP', new THREE.InterleavedBufferAttribute(buf, 4, 0)); g.setAttribute('iE', new THREE.InterleavedBufferAttribute(buf, 3, 4)); g.setAttribute('iC', new THREE.InterleavedBufferAttribute(buf, 3, 7)); g.instanceCount = 0;
      const R = CFG.kit.lejos[n], m = new THREE.Mesh(g, R ? mat.clone() : mat); if (R) m.material.uniforms = Object.assign({}, U, { uR: { value: R } }); m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false;
      m.kit = { D, T, buf, R, tope }; escena.add(m); this.mallas.push(m); (Dibujo.extras || (Dibujo.extras = [])).push(m);   // extras: no dan sombra
    }
    this._cargueros(escena, B); this.gatos = Float32Array.from(this.piezas.gato || []); this.bancos = Float32Array.from(this.piezas.banco || []); this.piezas = {}; NW.kit = null;      // Gatos (tiendas.js) busca en esa lista
    // casillas de alrededor, de cerca a lejos
    this.anillo = []; for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) this.anillo.push([i, j, Math.max(0, Math.hypot(i, j) - 1.42) * this.LADO, true]); this.anillo.sort((a, b) => a[2] - b[2]);
  },
  _casilla(x, z) { return Math.floor((x + 2000) / this.LADO) * 1000 + Math.floor((z + 2000) / this.LADO); },

  // cada fotograma: solo rehace las listas si la cámara ha cambiado de sitio (4 m) o de rumbo (6°)
  cuadro() {
    if (!this.mallas.length) return;
    const v = Neon.activo && AguaVista.k <= 0 && !Interiores.fijo, f = CFG.kit.calidad[Dibujo.calidad], C = Camara; U.uKitR.value = v ? CFG.kit.cerca * f : 0; U.uKitF.value = f;
    this.pega += ((Jugador.modo === 'pared' ? 1 : 0) - this.pega) * 0.2; U.uPega.value = this.pega; if (this.mCarga) this.mCarga.visible = v && Dibujo.calidad !== 'baja';
    if (!v) { if (this._clave) { this._clave = ''; for (const m of this.mallas) m.visible = false; } return; }
    const l = Math.hypot(C.fx, C.fz), abajo = l < 0.55, rumbo = Math.atan2(C.fx, C.fz), clave = Math.round(C.x / 4) + '|' + Math.round(C.z / 4) + '|' + (abajo ? 'v' : Math.round(rumbo / 0.105)) + '|' + f + '|' + Math.round(C.fov / 8);
    if (clave === this._clave) return; this._clave = clave;
    const i0 = Math.floor((C.x + 2000) / this.LADO), j0 = Math.floor((C.z + 2000) / this.LADO), fx = C.fx / (l || 1), fz = C.fz / (l || 1), ab = Math.atan(Math.tan(C.fov * PI / 360) * Dibujo.W / Dibujo.H) + 0.16, ca = Math.cos(ab), sa = Math.sin(ab), r = this.LADO * 0.71 + 6;
    for (const a of this.anillo) {              // casillas dentro del ángulo de visión
      const x = (i0 + a[0] + 0.5) * this.LADO - 2000 - C.x, z = (j0 + a[1] + 0.5) * this.LADO - 2000 - C.z;
      a[3] = abajo || Math.hypot(x, z) <= r + 14 || Math.abs(x * fz - z * fx) * ca - (x * fx + z * fz) * sa <= r;
    }
    for (const m of this.mallas) {
      const k = m.kit, R = (k.R || CFG.kit.cerca) * f + 6; let n = 0;
      for (const [i, j, d, ve] of this.anillo) {
        if (d > R) break; if (!ve) continue; const t = k.T.get((i0 + i) * 1000 + j0 + j); if (!t) continue;
        const q = Math.min(t[1] - t[0], k.tope * this.N - n); if (q <= 0) break; k.buf.array.set(k.D.subarray(t[0], t[0] + q), n); n += q;
      }
      m.geometry.instanceCount = n / this.N; m.visible = n > 0; if (n) { k.buf.updateRange.offset = 0; k.buf.updateRange.count = n; k.buf.needsUpdate = true; }
    }
  },

  _material() {
    return new THREE.ShaderMaterial({ uniforms: Object.assign({ uR: { value: 0 } }, U), side: THREE.DoubleSide, extensions: { derivatives: true },
      vertexShader: `attribute vec4 aCol,iP; attribute vec3 iE,iC; varying vec3 vP,vN,vC,vT; varying float vE; uniform vec3 uCam,uVera; uniform float uKitR,uPega,uR,uKitF,uT,uQuieto;
void main(){
  vec3 o=position; float t=uT*(1.-uQuieto)+iP.x*1.7+iP.z*2.3; vT=vec3(position.xy*iE.xy,aCol.a>.755&&aCol.a<.84?1.:0.);                            // la ropa cuelga de la altura 2 y los peces, de su mástil
  if(aCol.a>.755&&aCol.a<.84){ float l=max(0.,2.-o.y); o.z+=l*(.10*sin(t*1.3+o.x*1.1)+.05*sin(t*2.9+o.x*2.7)); o.x+=l*.03*sin(t*1.7+o.z*3.); }
  else if(aCol.a>.86&&aCol.a<.92){ float l=abs(o.x); o.z+=l*(.16*sin(t*1.5-l*1.6)+.05*sin(t*3.7-l*3.)); o.y+=l*(.05*sin(t*.9)-.10+.05*sin(t*2.1-l*1.4)); }
  float d=distance(iP.xz,uCam.xz); vec3 p=o*iE; float s=sin(iP.w), c=cos(iP.w), k=1.;
  if(uR>0.){ k=1.-smoothstep(uR*uKitF*.8,uR*uKitF,d);                                 // de lejos se hunde en la pared, sin saltos
    vec3 q=iP.xyz+vec3(p.x*c,p.y,-p.x*s); k*=mix(1.,smoothstep(.9,2.6,distance(q,uVera)),uPega);   // y donde Vega corre por la fachada, también
    p.z=p.z*k+.05*(1.-k); }
  else if(d>=uKitR) k=0.;
  vP=iP.xyz+vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c); vec3 n=normal/iE; vN=vec3(n.x*c+n.z*s,n.y,-n.x*s+n.z*c);
  vec3 a=aCol.rgb*aCol.rgb; vC=aCol.a>.86||abs(aCol.a-.498)<.002||(aCol.a>.755&&aCol.a<.775)?a*2.38*iC:a; vE=aCol.a<.5?aCol.a*10.:0.;                 // 127: farolillo, brilla con su tinte
  if(aCol.a>.86&&aCol.a<.92) vE=.45;                                                                                       // la tela de los peces, con algo de luz por dentro
  gl_Position=k<=.02?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(vP,1.); }`,
      fragmentShader: GLSL_COMUN + GLSL_SOMBRA + `varying vec3 vP,vN,vC,vT; varying float vE; uniform vec3 uVera;
void main(){
  vec3 v=vP-uCam; float D=length(v); vec3 V=v/D, n=normalize(vN); if(dot(n,V)>0.) n=-n;
  float tr=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  { vec3 s=uVera-uCam; float h=dot(v,s)/dot(s,s); if((h>.03&&h<.95&&tr>smoothstep(.45,1.,length(v-s*h)))||tr>smoothstep(.35,1.1,D)) discard; }      // no tapa a Vega ni la cámara
  float r=texture2D(uRuido,vec2(vP.x+vP.z,vP.y)*.13).r, r2=texture2D(uRuido,vec2(vP.x-vP.z,vP.y*.4)*.6).g, sh=sombra(vP,n), ao=mix(.80,1.05,smoothstep(0.,40.,vP.y)), mo=uMojado*smoothstep(.3,.9,n.y);
  vec3 a=(vC*1.45+.012)*(.80+.30*r+.18*(r2-.5))*mix(1.,.86,uNeon)*(1.-.4*mo);
  // la ropa tendida (v20261223z15): pliegues que caen de las pinzas, trama del tejido de cerca, dobladillo y algo de luz que la atraviesa
  if(vT.z>.5){ float cae=clamp((2.-vT.y)*.9,0.,1.), on=texture2D(uRuido,vec2(vT.x*.35,vP.x*.07+vP.z*.05)).r;
    float pl=sin(vT.x*11.+on*5.)*.55+sin(vT.x*23.+on*9.+1.7)*.3, tj=smoothstep(22.,5.,D)*mix(.5,.5+.32*sin(vT.x*420.+vT.y*210.+on*6.)+.18*sin(vT.y*840.+on*3.),1.-smoothstep(.25,.9,(fwidth(vT.x)+fwidth(vT.y))*420.));      // la trama se funde cuando el hilo es más fino que el píxel (z22): hacía aguas
    a*=(1.-.20*cae*(.5+.5*pl))*(1.-.10*tj)*(1.-.18*smoothstep(.06,.0,abs(fract(vT.y*1.9)-.03))*step(D,30.)); n=normalize(n+cross(n,vec3(0.,1.,0.))*pl*.35*cae); a+=vC*.10*max(0.,dot(V,uLuz))*cae; }
  vec3 c=a*(luzDe(n,ao,sh)+uSolColor*.07+luzNeon(vP,n)*1.6+luzCalle(vP,n)*2.);
  vec3 q=reflect(V,n); q.y=abs(q.y)+.02; float f=pow(1.-clamp(-dot(V,n),0.,1.),4.); c+=min(cielo(normalize(q)),vec3(1.5))*(f*.22+mo*(.05+.4*f));
  c+=vC*vE*(.22+.78*max(uVent,uNeon));
  gl_FragColor=vec4(min(conNiebla(c,vP),vec3(24.)),1.);
}` });
  },
};
