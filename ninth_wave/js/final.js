// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · escenas con cámara propia, la Ola Cero, la carrera por el paseo y el final.
'use strict';
// La Ola Cero: un frente de 70 m que avanza hacia el este. «x» es la base de la cara; «rompe» (0-1) la convierte en luz.
const OlaCero = {
  activa: false, x: -1150, v: 0, rompe: 0, hasta: -900, corre: false, alto: 70, parada: false,
  para() { this.activa = this.corre = this.parada = false; this.rompe = 0; this.v = 0; },
  asoma() { if (this.activa) return; this.para(); this.activa = true; this.x = -1120; },            // al fondo, detrás del Dique
  paso(dt) {
    if (!this.activa) return;
    if (!this.corre) { if (this.rompe <= 0 && !this.parada) this.x = Math.min(-860, this.x + 4 * dt); return; }
    // 26 m/s; si Vera se va lejos aprieta, y si la tiene encima afloja un poco
    const p = Jugador.p, g = p.x - this.x, ay = Misiones.ayuda; let q = 26 + Math.max(0, g - 105) * 0.9; if (g < 42) q = 19 - ay * 3; this.v = tiende(this.v, Math.min(q, 75), 0.35, dt); this.x += this.v * dt;
  },
  // ¿cuánto falta para que alcance a Vera?
  hueco() { return Jugador.p.x - this.x; },
};

Object.assign(TIPOS, {
  // una lista de tomas: {dura, plano(u, d), al(d), paso(u, d, dt), mezcla, lenta}. Intro la salta; «fin» lo deja todo en su sitio
  escena: {
    empieza(F, d, M) { d.i = -1; d.t = 0; Juego.escena = true; M.sitio = null; Entrada.pulsos = Object.create(null); if (F.prepara) F.prepara(d); Eventos.emite('escena', true); },
    paso(F, d, M, dt) {
      d.t += dt; let T = F.tomas[d.i];
      if (Juego.saltaEscena) { this._fin(F, d); return true; }
      if (!T || d.t > T.dura) { T = F.tomas[++d.i]; d.t = 0; if (!T) { this._fin(F, d); return true; } if (T.al) T.al(d); Juego.lenta(T.lenta || 1); Camara.fija(T.plano(0, d), Opciones.movimientoReducido ? 0 : T.mezcla || 0); }
      else if (Camara.plano) Object.assign(Camara.plano, T.plano(d.t / T.dura, d)); if (T.paso) T.paso(Math.min(1, d.t / T.dura), d, dt); return false;
    },
    _fin(F, d) { Juego.escena = Juego.saltaEscena = false; Juego.lenta(1); if (F.fin) F.fin(d); const c = Camara.plano, p = Jugador.p, lejos = c && Math.hypot(c.x - p.x, c.y - p.y, c.z - p.z) > 16; Camara.suelta(F.suelta === undefined ? (lejos ? 0 : 0.9) : F.suelta); Eventos.emite('escena', false); },
  },
  // correr delante de la ola cruzando aros
  carrera: {
    empieza(F, d, M) {
      const O = OlaCero, p = Jugador.p; O.activa = O.corre = true; O.rompe = 0; if (p.x - O.x > 130 || p.x - O.x < 45) { O.x = p.x - 85; O.v = 20; }
      d.mira = M.ayuda ? 9 : 0; M.aros = F.aros.map(a => ({ x: a[0], y: a[1], z: 0, hecho: false, si: false })); d.n = 0; d.faltan = Math.max(1, F.aros.length - 4 - M.ayuda); M.pon(0, 0, 0); this._texto(F, d, M);
    },
    _atras(p) { return { x: p.x + 6.6, y: p.y + 0.1, z: p.z + 2.6, mx: p.x - 30, my: p.y + 15.5, mz: p.z - 4, fov: 76 }; },
    _texto(F, d, M) { M._pinta(d.n >= d.faltan ? 'Sigue hacia el faro, no te pares' : `Cruza los aros: ${d.n} de ${d.faltan}`); },
    paso(F, d, M, dt) {
      const j = Jugador, p = j.p, a0 = j.pa.x; let k = null, quedan = 0; M.restante = OlaCero.hueco();
      // dos veces mira hacia atrás: el tiempo se frena y la ola llena la pantalla. Los mandos siguen mirando al faro
      if (d.vuelve) { d.vuelve -= dt; if (Camara.plano) Object.assign(Camara.plano, this._atras(p)); if (d.vuelve <= 0) { d.vuelve = 0; j.guia = null; j.ataCamara = false; Juego.lenta(1); Camara.giro = PI / 2; Camara.suelta(0.5); } }
      else if (d.mira < 2 && p.x > [-330, 110][d.mira] && p.y > 3 && M.restante < 130) { d.mira++; d.vuelve = 0.62; j.guia = PI / 2; j.ataCamara = true; Juego.lenta(0.34); Camara.fija(this._atras(p), Opciones.movimientoReducido ? 0 : 0.3); Eventos.emite('cara'); }
      // los tres próximos aros suben o bajan despacio hacia la altura de Vera: premian ir recto y con ritmo, no adivinar la altura
      let v = 0; for (const a of M.aros) if (!a.hecho && v < 3) { const w = a.x - p.x; if (w > 22) a.y = haciaValor(a.y, limita(p.y + j.v.y * 0.5, 9, 92), (v ? 9 : 17 + M.ayuda * 6) * dt); v++; }
      for (const a of M.aros) { if (a.hecho) continue; if (p.x >= a.x) { a.hecho = true; const R = 13 + M.ayuda * 2, u = p.x === a0 ? 1 : limita((a.x - a0) / (p.x - a0), 0, 1); a.si = Math.hypot(mezcla(j.pa.y, p.y, u) + 0.9 - a.y, mezcla(j.pa.z, p.z, u)) < R; if (a.si) { d.n++; j.espuma = j.espumaMax; j.daMarea(12); j.sumaRacha('aro'); } Eventos.emite('aro', a, a.si); this._texto(F, d, M); } else { quedan++; if (!k) k = a; } }
      if (k) { M.sitio.x = k.x; M.sitio.y = k.y; M.sitio.z = k.z; }
      if (M.restante < 5 || d.n + quedan < d.faltan) return 'mal'; return !k;
    },
  },
  // ante el faro: media vuelta y Rompiente
  romper: {
    empieza(F, d, M) { const O = OlaCero, p = Jugador.p; O.activa = O.corre = true; if (p.x - O.x > 130 || p.x - O.x < 45) { O.x = p.x - 85; O.v = 20; } M.aros = null; M.pon(612, 1, 0); M._pinta('Llega al faro'); },
    paso(F, d, M, dt) {
      const p = Jugador.p, O = OlaCero, j = Jugador; M.restante = O.hueco();
      if (!d.gira) { if (M.restante < 5) return 'mal'; if (p.x < 597) return false; if (j.modo === 'moto') Moto.baja('pie'); d.gira = true; d.t = 0; O.corre = false; O.parada = true; O.x = Math.min(O.x, p.x - 78); M.regalo = M.fija = true; M.leccion = 'Media vuelta:|[rompiente]|la Rompiente'; M.sitio = null; M._pinta('Rompe la Ola Cero'); j.vida = j.vidaMax; Juego.lenta(0.3); Eventos.emite('cara'); }
      // Vera se planta en el aire frente a la ola, que sigue llegando despacio
      d.t += dt; O.x += (p.x - 52 - O.x) * Math.min(1, dt * 1.1); j.rumbo = haciaAngulo(j.rumbo, -PI / 2, 9 * dt); if (j.modo === 'ola') Ola.suelta(j); if (j.modo !== 'rompiente') { if (j.modo !== 'suelo') j.modo = 'aire'; j.v.x = tiende(j.v.x, 0, 0.12, dt); j.v.z = tiende(j.v.z, -p.z * 0.6, 0.2, dt); j.v.y = tiende(j.v.y, limita((17 - p.y) * 1.8, -52, 12), 0.14, dt); j.modo = 'aire'; j.tAire = Math.min(j.tAire, 0.3); Camara.giro = -PI / 2; Camara.cabeceo = 0.12; }
      const q = this._plano(p, d.t); if (!d.cam) { d.cam = true; Camara.fija(q, Opciones.movimientoReducido ? 0 : 0.35); } else if (Camara.plano) Object.assign(Camara.plano, q);
      return j.modo === 'rompiente';
    },
    _plano(p, t) { return { x: p.x + 7.2 - t * 0.25, y: p.y - 0.6, z: p.z + 4.2, mx: p.x - 30, my: p.y + 15, mz: p.z - 3, fov: 68 }; },
  },
});

// ---- tomas de las misiones 6 y 7. Los planos son funciones del avance de la toma (0-1)
const _pl = (x, y, z, mx, my, mz, fov) => ({ x, y, z, mx, my, mz, fov });
const TOMAS = {
  dique: {
    prepara() { Jefe.prepara(0); Juego.coloca(-486, 0.05, 3, -PI / 2); Jugador.modo = 'suelo'; },
    tomas: [
      { dura: 2.8, plano: u => _pl(-479 + u * 1.2, 2.3, 6.2, -530, 11 + u * 4, -4, 52), al: () => Eventos.emite('dique', 'despierta', Jefe) },
      { dura: 4.6, plano: u => _pl(-507 + u * 4, 1.7, -15, -560, 8 + 27 * suave(u, 0, 0.8), 0, 64), paso: u => { Jefe.y = -50 * (1 - suave(u, 0, 0.82)); if (u > 0.82 && !Jefe.hecho) { Jefe.hecho = true; Eventos.emite('dique', 'planta', Jefe); } } },
      { dura: 3.4, plano: u => _pl(-540.5 - u * 4.5, 35.8 + u * 0.6, 8.0 - u * 1.2, -558.5, 38.9, 0.6, 34 - u * 4), al: () => { Jefe.abre = 0; } },
    ],
    fin() { Jefe.y = 0; Jefe.hecho = false; Juego.coloca(-486, 0.05, 3, -PI / 2); },
  },
  cae: {
    prepara(d) { if (!Jefe.activo) { Jefe.prepara(4); Jefe.x = -420; } Jefe.hunde = 0.01; d.x = Jefe.x; Combate.acabaRompiente(Jugador); },
    tomas: [
      { dura: 1.5, lenta: 0.4, plano: (u, d) => _pl(d.x + 50 - u * 3, 7, -34, d.x, 25, 0, 58), paso: (u, d, dt) => { Jefe.hunde = 0.01 + 0.2 * u; Jugador.v.y = Math.max(Jugador.v.y, 3); } },
      { dura: 5, plano: (u, d) => _pl(d.x + 84 + u * 6, 5 + u * 4, 1, d.x, 24 - 12 * u, 1, 56), al: d => { Juego.coloca(d.x + 66, 0.05, 9, -PI / 2); Jugador.modo = 'suelo'; }, paso: (u, d, dt) => { Jefe.hunde = 0.21 + 0.79 * u; Jefe.y = -3.5 - 52 * u * u; } },
      { dura: 4.6, plano: (u, d) => _pl(d.x + 60.4 + u * 0.3, 1.5, 2.5 - u * 0.5, d.x + 65.4, 1.28, 0.2, 40), al: d => { Juego.coloca(d.x + 66, 0.2, 1.7, -PI / 2 - 0.35); Vida.ilda = { x: d.x + 64.8, y: 0.16, z: -1.1, a: PI - 0.45 }; OlaCero.x = -1010; M6ilda(); } },
      // la grúa sube por detrás de las dos y enseña lo que el Dique tapaba
      { dura: 5, plano: (u, d) => { const k = suave(u, 0, 0.9); return _pl(d.x + 73 + k * 8, 2.6 + k * 46, 12 - k * 8, d.x - 90, 8 + k * 24, -6, 50); } },
    ],
    fin(d) { Vida.ilda = null; Jefe.para(); if (Guion.fase || !d) return; Juego.coloca(d.x + 66, 0.05, 9, -PI / 2); },
  },
  asoma: {
    prepara() { OlaCero.asoma(); OlaCero.parada = true; OlaCero.x = -960; Juego.coloca(-649, 30.1, 0, -PI / 2); Jugador.modo = 'suelo'; },
    tomas: [
      { dura: 4.2, plano: u => _pl(-640.5 + u * 1.5, 32.2, 4.4, -700, 43 + u * 9, -6, 60), paso: (u, d, dt) => { OlaCero.x += 34 * dt; } },
      // desde abajo, en la ciudad: Vera, un punto blanco en el filo del muro, y el agua encima
      { dura: 3.2, plano: u => _pl(-585 + u * 5, 15 + u * 3, 17, -652, 41 + u * 5, -3, 54), al: () => { OlaCero.x = -762; }, paso: (u, d, dt) => { OlaCero.x += 24 * dt; } },
    ],
    fin() { Juego.coloca(-649, 30.1, 0, PI / 2); OlaCero.x = -735; },
  },
  final: {
    prepara(d) { const j = Jugador; d.x = j.p.x; d.y = Math.max(9, j.p.y); OlaCero.corre = false; OlaCero.parada = true; if (Cielo.id !== 6) Cielo.hora(6, 0); },
    tomas: [
      { dura: 1.15, lenta: 0.55, plano: () => { const p = Jugador.p; return _pl(p.x + 13, p.y + 5.5, 5.5, p.x - 40, p.y + 14, -3, 70); }, paso: (u, d, dt) => { OlaCero.x = Math.min(OlaCero.x + 20 * dt, Jugador.p.x - 9); } },
      { dura: 2.6, lenta: 0.5, plano: (u, d) => _pl(648, 66 + u * 16, 30, 500, 34, -8, 62), al: d => { Combate.acabaRompiente(Jugador); Eventos.emite('olaCero', 'rompe', d); Juego.coloca(628.1, 180, 0, -PI / 2); Jugador.modo = 'suelo'; }, paso: (u, d, dt) => { OlaCero.rompe = 0.34 * u; OlaCero.x += 6 * dt; } },
      { dura: 8.5, plano: (u, d) => _pl(633.4 - u * 0.8, 182.9 + u * 0.5, 3.3 - u * 0.5, 500, 128 + u * 8, -30, 56), al: () => { Cielo.hora(7, 7); Eventos.emite('olaCero', 'lluvia'); }, paso: (u, d, dt) => { OlaCero.rompe = 0.34 + 0.66 * u; OlaCero.x -= 17 * dt; Dibujo.oleaje = suave(u, 0.2, 1); U.uFrente.value.set(mezcla(620, -900, u), suave(u, 0, 0.08) * (1 - suave(u, 0.85, 1))); } },
      { dura: 6, plano: u => _pl(676 + u * 5, 3.2 + u * 1.2, -62 + u * 10, 1200, 34, 40, 52), al: () => { OlaCero.activa = false; Dibujo.oleaje = 1; M7cierre(); } },
      { dura: 6.5, plano: u => _pl(628.0 + u * 0.9, 181.6, 4.0 - u * 0.15, 636.2, 181.3, 3.75, 38), al: () => { Juego.coloca(635.2, 180.09, 4.0, -PI / 2); Vida.ilda = { x: 635.2, y: 180.08, z: 3.45, a: PI + 0.2, inclina: 0.05 }; Vera.fuerza('juntas'); } },
    ],
    fin() { OlaCero.para(); Vida.ilda = null; Vera.forzada = null; Dibujo.oleaje = 1; U.uFrente.value.y = 0; if (Cielo.id !== 7) Cielo.hora(7, 0); Juego.coloca(628.1, 180, 0, -PI / 2); Jugador.modo = 'suelo'; },
    suelta: 0,
  },
};
const M6ilda = () => { for (const [q, t] of [['ilda', 'Nueve días frenando ese mar a mano, y apareces tú con la ropa mojada.'], ['vera', 'Había tráfico. Suéltalo, Ilda: ya lo llevo yo.']]) Eventos.emite('radio', q, t); };
const M7cierre = () => { for (const [q, t] of [['ilda', 'Escucha. Eso eran olas.'], ['vera', 'Y aquello, el sol. Casi no me acordaba.']]) Eventos.emite('radio', q, t); };
