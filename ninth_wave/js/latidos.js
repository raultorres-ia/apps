// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · lo propio de las misiones 3 (campanas), 4 (jardines) y 5 (la torre de Calma). Solo lógica; el dibujo está en lugares.js.
'use strict';
// Campanarios de Tejares. «orden» dice cuál toca; la que toca llama cada tres segundos.
const Campanas = {
  activa: false, orden: [1, 0, 2, 3], n: 0, luz: [0, 0, 0, 0], numero: [0, 0, 0, 0], tLlama: 0, t: 0,
  para() { this.activa = false; this.n = 0; this.luz = [0, 0, 0, 0]; this.numero = [0, 0, 0, 0]; },
  empieza() { this.para(); this.activa = true; this.tLlama = 2; this.t = 0; },
  sitio(i) { return Ciudad.sitios.campanarios[i]; },
  suena(paso) { const i = this.orden[paso]; this.luz[i] = 1; this.numero[i] = paso + 1; Eventos.emite('campana', this.sitio(i), paso); },
  paso(dt) { if (this.activa) for (let i = 0; i < 4; i++) this.luz[i] = Math.max(this.orden.indexOf(i) < this.n ? 0.55 : 0, this.luz[i] - dt * 0.6); },
};

// Jardines colgantes: seis plataformas que bajan hasta posarse en la calle. Cada una lleva un cabrestante de Calma.
const Jardines = {
  activa: false, lista: [], ultimo: null, reloj: 0, total: 150, baja: false,
  DE: [[-306, 352, 62, 0], [-230, 516, 78, 1], [-154, 352, 56, 0], [-78, 434, 84, 1], [74, 352, 60, 0], [150, 516, 74, 1]],
  para() { if (!this.activa) return; this.activa = this.baja = false; this.ultimo = null; Mundo.moviles = Mundo.moviles.filter(m => !m.jardin); this.lista = []; },
  empieza() {
    this.para(); this.activa = true; this.reloj = this.total;
    this.lista = this.DE.map(([x, z, y, f], i) => { const m = Vida.nuevoMovil(7.5, 2.4, 7.5, y); m.jardin = true; Vida._pon(m, x, z, 0, 0); Mundo.moviles.push(m); return { i, m, y0: y, freno: f, salva: 0, t: 0, v: 0 }; });
  },
  frenos() { for (const p of this.lista) if (p.freno && !p.salva) Enemigos.nuevo('freno', p.m.x, p.m.y + p.m.alto, p.m.z, { sobre: p.m, sx: p.i % 2 ? 3.6 : -3.6, de: p }); },
  quedan() { let n = 0; for (const p of this.lista) if (!p.salva) n++; return n; },
  paso(dt) {
    if (!this.activa) return; if (this.baja) this.reloj = Math.max(0, this.reloj - dt); const u = this.reloj / this.total;
    for (const p of this.lista) { p.t += dt; if (p.salva) { p.salva += dt; p.v = tiende(p.v, p.m.y < p.y0 + 6 ? 4 : 0, 0.8, dt); } else p.v = this.baja ? (mezcla(0.1, p.y0, u) - p.m.y) / dt : 0; p.m.y += limita(p.v, -6, 6) * dt; Vida._pon(p.m, p.m.x, p.m.z, 0, dt); }
  },
};

// La torre de Calma: chorros que suben, haces que barren y franjas mudas donde la Espuma no existe.
const Aguja = {
  activa: false, haces: [], chorros: [], mudas: [], NIVEL: [70, 126, 170, 204], t: 0, tDanio: 0,
  para() { this.activa = false; this.haces = []; this.chorros = []; this.mudas = []; },
  empieza() {
    const c = Ciudad.sitios.calma; this.activa = true; this.t = 0; this.tDanio = 9;
    // medio ancho y medio fondo de cada tramo; los chorros van pegados a una cara y el siguiente arranca a la vuelta de la esquina
    const H = [[15, 17, 8, 70], [13, 15, 70, 126], [11, 13, 126, 170], [9, 11, 170, 196]];
    this.chorros = []; H.forEach(([w, d, y0, y1], i) => { const L = y1 - y0, s = i % 2 ? -1 : 1; this.chorros.push({ x: c.x + s * 3, z: c.z + s * (d + 3.2), y0: y0, y1: y0 + L * 0.56, r: 2.6 }); this.chorros.push({ x: c.x + s * (w + 3.2), z: c.z + s * (d - 6), y0: y0 + L * 0.42, y1: y1 + 7, r: 2.6 }); });
    this.chorros.push({ x: c.x + 3, z: c.z + 32.4, y0: 0.1, y1: 22, r: 2.6 }); this.chorros.push({ x: c.x - 6.6, z: c.z - 8.2, y0: 195, y1: 212, r: 2.4 });
    this.haces = [[40, 0.62, 2], [60, -0.5, 2], [92, 0.7, 2], [114, -0.62, 3], [142, 0.66, 3], [160, -0.72, 2], [184, 0.8, 3]].map(([y, w, n], i) => ({ y, w, n, a: i * 1.1, r: 30 }));
    this.mudas = [[27, 35], [100, 108], [148, 155]];
  },
  paso(dt) {
    if (!this.activa) return; const c = Ciudad.sitios.calma, j = Jugador, p = j.p, ay = Misiones.ayuda, x = p.x - c.x, z = p.z - c.z, R = Math.hypot(x, z); this.t += dt; this.tDanio += dt; this.muda = false;
    for (const h of this.haces) h.a += h.w * (1 - ay * 0.3) * dt;
    if (R > 60 || !Combate.enPie()) return;
    for (const q of this.chorros) {
      if (p.y < q.y0 - 1 || p.y > q.y1 || Math.hypot(p.x - q.x, p.z - q.z) > q.r + 0.6 + ay * 0.5 || j.modo === 'ola' || j.modo === 'rompiente') continue;
      if (j.modo === 'suelo') { j._despega(); j.v.y = 12; j.tSalto = 9; } if (j.modo === 'pared') { j.modo = 'aire'; j.tSinPared = 0; j.v.y = j.vy; } if (j.modo === 'bruma') { Eventos.emite('brumaFin', j); j.modo = 'aire'; }
      if (j.modo === 'aire') { j.v.y = tiende(j.v.y, 25, 0.13, dt); j.v.x = tiende(j.v.x, (q.x - p.x) * 1.5 + j.v.x * 0.5, 0.25, dt); j.v.z = tiende(j.v.z, (q.z - p.z) * 1.5 + j.v.z * 0.5, 0.25, dt); j.tAire = Math.min(j.tAire, 0.3); if (!q.dentro) Eventos.emite('chorro', q); q.dentro = true; j.espuma = j.espumaMax; } return;
    }
    for (const q of this.chorros) q.dentro = false;
    for (const [a, b] of this.mudas) if (p.y > a - 1.5 && p.y < b && R < 32) { this.muda = true; if (j.espuma >= 1) Eventos.emite('sinEspuma', j); j.espuma = 0; if (j.modo === 'ola') { Ola.cierra(j); j.modo = 'aire'; } }
    if (this.tDanio > 1.1) for (const h of this.haces) if (Math.abs(p.y + 0.9 - h.y) < 1.1 && R < h.r) for (let k = 0; k < h.n; k++) {
      const a = h.a + k / h.n * TAU, d = x * Math.cos(a) + z * Math.sin(a), l = -x * Math.sin(a) + z * Math.cos(a); if (d < 0 || Math.abs(l) > 0.9) continue;
      this.tDanio = 0; Combate.hiere(12, p.x - Math.sin(a) * Math.sign(h.w) * -2, p.z + Math.cos(a) * Math.sign(h.w) * -2, null); Eventos.emite('haz', p); break;
    }
  },
};

Object.assign(TIPOS, {
  campanas: {
    empieza(F, d, M) { Campanas.empieza(); d.pisa = -1; d.quieta = 0; M.sitio = null; this._texto(M); [1, 2, 3].forEach(k => { const c = Campanas.sitio(Campanas.orden[k]); Enemigos.nuevo('sirena', c.x + (k % 2 ? 2.6 : -2.6), 39.4, c.z + 2.6, { sig: 1.4 * k }); }); },
    _texto(M) { M._pinta(`Toca las campanas en orden: ${Campanas.n} de 4`); },
    paso(F, d, M, dt) {
      const C = Campanas, p = Jugador.p; d.quieta += dt; C.tLlama -= dt; if (C.tLlama <= 0) { C.tLlama = 3.2; C.suena(C.n); }
      let cual = -1; for (let i = 0; i < 4; i++) { const c = C.sitio(i); if (Math.hypot(c.x - p.x, c.z - p.z) < 9.5 && p.y > 24 && p.y < 90) cual = i; }
      if (cual >= 0 && cual !== d.pisa) {
        if (C.orden[C.n] === cual) { C.n++; C.luz[cual] = 1; d.quieta = 0; C.tLlama = 1.6; Eventos.emite('campanaBien', C.sitio(cual), C.n); Jugador.espuma = Jugador.espumaMax; Jugador.daMarea(25); this._texto(M); }
        else if (C.orden.indexOf(cual) > C.n) { Eventos.emite('campanaMal', C.sitio(cual)); d.quieta = 99; M._pinta('Esa no: sigue a la que suena'); C.tLlama = 0.5; }
      }
      d.pisa = cual; if (C.n >= 4) { for (const e of Enemigos.lista) if (e.vivo && e.tipo === 'sirena') Enemigos.rompe(e); return true; }
      // la que llama se marca sola a los pocos segundos
      if (d.quieta > (M.ayuda ? 0 : 5)) { const c = C.sitio(C.orden[C.n]); if (!M.sitio) M.pon(0, 0, 0); M.sitio.x = c.x; M.sitio.y = 36; M.sitio.z = c.z; } else M.sitio = null; return false;
    },
  },
  jardines: {
    empieza(F, d, M) { Jardines.empieza(); Jardines.total = Jardines.reloj = F.segundos + M.ayuda * 40; Jardines.baja = true; Jardines.frenos(); M.pon(0, 0, 0); d.n = -1; },
    paso(F, d, M) {
      const J = Jardines, p = Jugador.p; let m = null, q = 1e9;
      for (const a of J.lista) {
        if (a.salva) continue; const g = a.m, h = Math.hypot(g.x - p.x, g.z - p.z), cab = Enemigos.lista.some(e => e.vivo && e.de === a), y = g.y + g.alto; a.cab = cab;
        if (!cab && h < 12 && p.y > y - 5 && p.y < y + 45) { a.salva = 0.01; J.ultimo = a; Eventos.emite('jardin', a); Jugador.espuma = Jugador.espumaMax; Jugador.daMarea(30); continue; } if (h < q) { q = h; m = a; }
      }
      const n = J.quedan(); M.reloj = J.reloj; if (!n) { M.reloj = undefined; J.baja = false; return true; }
      M.sitio.x = m.m.x; M.sitio.y = m.m.y + m.m.alto + 1; M.sitio.z = m.m.z; const t = m.cab && q < 14 ? 'Rompe el cabrestante rojo' : n === 1 ? 'Suelta el último jardín' : `Suelta los jardines: quedan ${n}`; if (t !== M.texto) M._pinta(t);
      return J.reloj <= 0 ? 'mal' : false;
    },
  },
  // subir hasta una repisa de la torre; si se cae, los chorros de abajo siguen ahí
  trepa: {
    empieza(F, d, M) { if (!Aguja.activa) Aguja.empieza(); const c = Ciudad.sitios.calma; M.pon(c.x, Aguja.NIVEL[F.nivel], c.z); },
    paso(F, d, M) {
      const p = Jugador.p, c = Ciudad.sitios.calma, y = Aguja.NIVEL[F.nivel]; let m = null, n = 1e9; for (const q of Aguja.chorros) if (p.y < q.y1 - 4 && p.y > q.y0 - 5) { const h = Math.hypot(q.x - p.x, q.z - p.z) + Math.max(0, q.y0 - p.y) * 2 + (q.y1 < p.y + 6 ? 30 : 0); if (h < n) { n = h; m = q; } }
      if (p.y > y - 3 || !m) { M.sitio.x = c.x + (F.nivel === 3 ? 0 : 0); M.sitio.y = y + 1; M.sitio.z = c.z; } else { M.sitio.x = m.x; M.sitio.y = Math.max(p.y + 4, m.y0 + 2); M.sitio.z = m.z; }
      return p.y > y - 0.3 && Math.hypot(p.x - c.x, p.z - c.z) < 24 && (Jugador.modo === 'suelo' || p.y > y + 4);
    },
  },
});

// repisas donde se reintenta la subida
const repisa = n => { const c = Ciudad.sitios.calma; return n < 0 ? { x: c.x + 3, y: 0.15, z: c.z + 36, rumbo: 0 } : n === 3 ? { x: c.x, y: 204, z: c.z + 3, rumbo: 0 } : { x: c.x + (n % 2 ? 3 : -3), y: Aguja.NIVEL[n], z: c.z + (n % 2 ? 1 : -1) * ([17, 15, 13][n] - 1.1), rumbo: n % 2 ? PI : 0 }; };
const tejado = (b, x, z) => { const a = Ciudad.azoteas.filter(q => q.barrio === b).reduce((m, q) => Math.hypot(q.x - x, q.z - z) < Math.hypot(m.x - x, m.z - z) ? q : m); return Ciudad.hueco(a, 0, 0, 1.2); };

Object.assign(TOMAS, {
  escucha: {
    prepara() { Campanas.empieza(); Campanas.activa = true; },
    tomas: [
      { dura: 6.8, plano: u => _pl(352 - u * 34, 92 - u * 8, -424 - u * 10, -60, 34, -436, 52), paso: (u, d) => { const n = Math.min(4, Math.floor((u * 6.8 - 0.8) / 1.35) + 1); if (n > (d.n || 0)) { d.n = n; Campanas.suena(n - 1); } } },
    ],
    fin() { Campanas.para(); },
  },
  bajan: {
    prepara() { Jardines.empieza(); },
    tomas: [
      { dura: 3.6, plano: u => _pl(-372 + u * 14, 70 - u * 4, 300 + u * 6, -190, 60, 440, 58) },
      { dura: 3.4, plano: u => _pl(-322 + u * 5, 48 + u * 4, 384 - u * 6, -306, 64, 352, 62) },
    ],
    fin() { },
  },
  verdad: {
    // Vera en el mirador, de cara a Ilda, que está hecha de luz sobre una cortina de agua (Colosos y Lugares la dibujan).
    // Las dos junto a la barandilla del este: así, al otro lado, se ve la ciudad encendida (desde el centro la tapa la losa)
    prepara() {
      Aguja.para(); for (const q of Efectos.cintas) { q.n = 0; q.abierta = false; q.malla.visible = false; }   // la estela de la subida no se queda en el plano
      const c = Ciudad.sitios.calma, vx = c.x + 3.6, vz = c.z - 0.6, ix = c.x + 4.6, iz = c.z + 4.4;
      Juego.coloca(vx, 204.05, vz, Math.atan2(ix - vx, vz - iz)); Jugador.modo = 'suelo'; Vida.ilda = { x: ix, y: 204.2, z: iz, a: Math.atan2(vz - iz, vx - ix) - 0.8, holo: 1, aparece: 0 };   // de tres cuartos, mirando al mar: se ve el moño
    },
    tomas: [
      { dura: 7, plano: u => { const c = Ciudad.sitios.calma; return _pl(c.x + 4.7 - u * 0.2, 206.1, c.z - 4.6 + u * 0.6, c.x + 7.4, 202.4, c.z + 5.5, 50); }, paso: u => { if (Vida.ilda) Vida.ilda.aparece = Math.min(1, u * 7 / 0.8); } },
      { dura: 6.5, plano: u => { const c = Ciudad.sitios.calma; return _pl(c.x + 5.2 - u * 1.2, 206.6, c.z + 4.4 - u * 0.3, -860, 60 - u * 30, 0, 44 - u * 20); }, paso: u => { if (Vida.ilda) Vida.ilda.aparece = Math.max(0, 1 - u * 6.5 / 0.6); } },
    ],
    fin() { Vida.ilda = null; const s = repisa(3); Juego.coloca(s.x, s.y + 0.05, s.z, -PI / 2); },
  },
});
