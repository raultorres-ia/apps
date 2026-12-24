// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · los gestos de Vega. Autoría: Raül Torres.
// Solo dibujo: envuelve Vera._meta (postura pedida) y prepara la cara y la mirada que lee VegaModelo. La simulación no lo mira y el
// azar es propio, así que ni la partida ni los tiempos de los golpes cambian. Cualquier movimiento, golpe o arma corta el gesto.
'use strict';
const GestosVega = (() => {
  // dura (s), canales que cambia [valor] y brazos hacia dentro (br: derecha, izquierda). «mueve» añade el vaivén
  const Q = {
    oreja:    { dura: 2.6, k: { hombroD0: 86, hombroD1: 46, codoD: 134, cabeza: 6 }, br: [66, 0] },                      // la radio, con la mano en el oído
    cadera:   { dura: 4.2, k: { hombroD0: -20, hombroD1: 40, hombroI0: -20, hombroI1: 40, codoD: 66, codoI: 66, tronco: -2 }, br: [78, 78] },
    cruza:    { dura: 4.6, k: { hombroD0: 30, hombroD1: 10, hombroI0: 36, hombroI1: 10, codoD: 92, codoI: 86, tronco: 0 }, br: [64, 64] },
    estira:   { dura: 3.0, k: { hombroD0: 162, hombroD1: 22, hombroI0: 162, hombroI1: 22, codoD: 26, codoI: 26, tronco: -9, cabeza: -12 }, br: [0, 0] },
    capucha:  { dura: 2.4, k: { hombroD0: 98, hombroD1: 26, codoD: 112, cabeza: 8 }, br: [66, 0] },
    mano:     { dura: 2.8, k: { hombroI0: 44, hombroI1: 8, codoI: 92, cabeza: 24, tronco: 5 }, br: [0, 34] },             // se mira la mano
    cuello:   { dura: 2.6, k: { tronco: 1 }, br: [0, 0], mueve: (m, t, w) => { m[K_.cabeza] += Math.sin(t * 3.2) * 13 * w; m[K_.a] += Math.sin(t * 1.6) * 2 * w; m[K_.hombroD1] += (1 - Math.cos(t * 3.2)) * 5 * w; m[K_.hombroI1] += (1 - Math.cos(t * 3.2)) * 5 * w; } },
    saluda:   { dura: 2.1, k: { hombroD0: 62, hombroD1: 46, codoD: 112 }, br: [34, 0], mueve: (m, t, w, br) => { br[0] += Math.sin(t * 11) * 24 * w; } },
    celebra:  { dura: 1.3, k: { hombroD0: 118, hombroD1: 14, codoD: 112, tronco: -5, cabeza: -8 }, br: [10, 0], mueve: (m, t, w) => { m[K_.hombroD0] -= suave(t, .45, .7) * 52 * w; } },
    sacude:   { dura: 1.5, k: { hombroD0: 22, hombroD1: 30, hombroI0: 22, hombroI1: 30, codoD: 38, codoI: 38, tronco: 12, cabeza: 14 }, br: [0, 0], mueve: (m, t, w) => { const s = Math.sin(t * 17) * 12 * w; m[K_.codoD] += s; m[K_.codoI] -= s; m[K_.hombroD1] += s * .5; m[K_.hombroI1] += s * .5; } },
  };
  const QUIETA = ['cadera', 'capucha', 'cruza', 'mano', 'cuello', 'estira'];
  const G = {
    nombre: null, t: 0, w: 0, falta: 4.5, br: [0, 0], n: 7, tSaluda: 0, visto: null, seca: 0,
    // cara: ojos cerrados, boca abierta, sonrisa, cejas, ceño, ojos entornados, mirada (giro y altura) y giro de la cabeza (grados)
    c: { cierra: 0, abre: 0, rie: 0, ceja: 0, cenio: 0, entorna: 0, ox: 0, oy: 0, gx: 0, gy: 0 }, tPesta: 2, pest: 9, doble: 0, tRie: 9, tHabla: 0, tOye: 0, tSusto: 9, golpe: 9,
    _r() { this.n = (this.n * 16807) % 2147483647; return this.n / 2147483647; },
    empieza() {
      const cu = Eventos.cuando.bind(Eventos);
      cu('habla', (q, t) => { const s = 1.2 + (t ? t.length : 40) * .055; if (q === 'vera') this.tHabla = Math.min(6, s); else { this.tHabla = 0; this.tOye = Math.min(5, s); } this.pide('oreja', Math.min(5, s)); });
      cu('perla', () => { this.tRie = 0; this.pide('celebra'); }); cu('nivel', () => { this.tRie = 0; this.pide('celebra'); }); cu('logro', () => { this.tRie = 0; }); cu('limpia', () => { this.tRie = .8; });
      cu('herida', () => { this.tSusto = 0; this.para(); }); cu('saleAgua', () => { this.seca = 1; }); cu('golpe', () => { this.golpe = 0; });
    },
    reinicia() { this.nombre = null; this.t = this.w = this.tHabla = this.tOye = this.seca = this.tSaluda = 0; this.falta = 4.5; this.br[0] = this.br[1] = 0; this.n = 7; this.visto = null; this.tPesta = 2; this.pest = this.tRie = this.tSusto = this.golpe = 9; for (const k in this.c) this.c[k] = 0; },
    pide(n, dura) { this.nombre = n; this.t = 0; this.dura = dura || Q[n].dura; },
    para() { if (this.nombre) this.t = Math.max(this.t, this.dura - .3); },
    // ¿puede gesticular? Quieta o andando; los de una mano valen también andando
    _libre(V, h) { const j = Jugador; return !Camara.primera && j.modo === 'suelo' && !j.agacha && h < 4.2 && !V.forzada && !Guion.fase && !Juego.escena && V.tGesto > .8 && V.tSuelo > .5 && !Combos.surtidor && !(Tiendas.t > 0) && !(V.armaMano && V.hoja > 0) && !Combate.enCombate(); },
    meta(V, dt) {
      const m = V.meta, h = Jugador.velH(), libre = this._libre(V, h), quieta = libre && h < .3; this.br[0] = this.br[1] = 0;
      if (this.seca && quieta) { this.seca = 0; this.pide('sacude'); }
      if (quieta && V.tQuieta > 3 && !this.nombre) { this.falta -= dt; if (this.falta <= 0) { this.falta = 4 + this._r() * 5; this.pide(QUIETA[Math.floor(this._r() * QUIETA.length)]); } } else if (!quieta) this.falta = Math.max(this.falta, 3);
      if (!this.nombre) { this.w = 0; return; }
      const g = Q[this.nombre], una = this.nombre === 'oreja' || this.nombre === 'saluda' || this.nombre === 'celebra' || this.nombre === 'capucha';
      if (!(una ? libre : quieta)) this.para(); this.t += dt; if (this.t >= this.dura) { this.nombre = null; this.w = 0; return; }
      const w = this.w = suave(this.t, 0, .45) * (1 - suave(this.t, this.dura - .55, this.dura)) * (V.wAt > .1 ? 0 : 1); if (Jugador.modo !== 'suelo' || V.tGesto < .5) return;
      for (const k in g.k) m[K_[k]] = mezcla(m[K_[k]], g.k[k], w); this.br[0] = g.br[0] * w; this.br[1] = g.br[1] * w; if (g.mueve) g.mueve(m, this.t, Opciones.movimientoReducido ? w * .4 : w, this.br);
    },
    // hacia dónde mira: el enemigo fijado o el más cercano, alguien a menos de 7 m o lo que enfoca la cámara
    _blanco(V) {
      const W = V.W, j = Jugador, o = this._o || (this._o = { x: 0, y: 0, z: 0, hay: false, gente: false }); o.hay = o.gente = false; const pon = (x, y, z) => { o.x = x; o.y = y; o.z = z; o.hay = true; };
      const f = Combos.fijada; if (f && f.vivo !== false && f.p) { pon(f.p.x, f.p.y + .9, f.p.z); return o; }
      let d = 18; for (const e of Enemigos.lista) if (e.vivo && !e.quieto && e.dist < d && Combate.enCombate()) { d = e.dist; pon(e.p.x, e.p.y + .9, e.p.z); } if (o.hay) return o;
      if (j.velH() < 5 && j.modo === 'suelo') { d = 6.5; const mira = (x, y, z, al) => { const q = Math.hypot(x - W.x, z - W.z); if (q < d && q > .8 && Math.abs(y - W.y) < 2) { d = q; pon(x, y + al, z); o.gente = true; } }; for (const p of Vida.peatones) if (p.vivo) mira(p.x, p.y || 0, p.z, 1.6); if (Vida.ilda) mira(Vida.ilda.x, Vida.ilda.y, Vida.ilda.z, 1.5); }
      return o;
    },
    cara(dt) {
      const V = Vera, c = this.c, j = Jugador, W = V.W, sig = (k, x, tau) => { c[k] = tiende(c[k], x, tau, dt); };
      if (!(dt > 0)) return; this.tRie += dt; this.tSusto += dt; this.golpe += dt; this.tHabla = Math.max(0, this.tHabla - dt); this.tOye = Math.max(0, this.tOye - dt);
      const peleando = Combate.enCombate(), agua = j.modo === 'nado', bajo = agua && Nado.buceando(j), v = j.vel(), aire = j.modo === 'aire' && j.v.y < -14;
      // parpadeo: cada 2-6 s, a veces doble; al recibir un golpe, aprieta los ojos
      this.tPesta -= dt; this.pest += dt; if (this.tPesta <= 0) { this.pest = 0; this.tPesta = this.doble ? .22 : 2 + this._r() * 4; this.doble = this.doble ? 0 : this._r() < .22 ? 1 : 0; if (this.doble) this.tPesta = .22; }
      const pe = this.pest < .06 ? this.pest / .06 : this.pest < .19 ? 1 - (this.pest - .06) / .13 : 0, su = this.tSusto < .45 ? 1 - suave(this.tSusto, .2, .45) : 0; c.cierra = Math.max(pe, su * .9);
      const pega = V.gesto.startsWith('golpe') && V.tGesto < .22, rie = this.tRie < 2.6 ? 1 : 0, o = this._blanco(V), habla = this.tHabla > 0 ? Math.max(0, .35 + .4 * Math.sin(V.t * 13.1) + .35 * Math.sin(V.t * 21.7 + 1)) : 0;
      sig('abre', bajo ? 0 : Math.max(habla, su * .8, pega ? .75 : 0, aire ? .4 : 0, V.E > .25 ? V.E * (.25 + .25 * Math.sin(V.fResp)) : 0, rie * .28), habla ? .035 : .06);
      sig('rie', rie ? 1 : o.gente && this.nombre === 'saluda' ? .8 : o.gente ? .35 : peleando || su ? -.35 : .05, .18);
      sig('ceja', su ? -.2 : rie ? .6 : aire ? .8 : this.tHabla > 0 ? .35 + .3 * Math.sin(V.t * 2.3) : this.tOye > 0 ? .55 : 0, .12); sig('cenio', su ? 1 : peleando || pega ? .85 : V.tGesto < .5 ? .6 : 0, .12);
      sig('entorna', bajo ? .28 : v > 24 ? .35 : peleando ? .22 : rie ? .3 : 0, .15);
      // mirada: los ojos van primero y la cabeza después, hasta 40° a cada lado; el resto lo ponen los ojos
      let gx = 0, gy = 0; const puede = (j.modo === 'suelo' || agua && !bajo) && !V.forzada && !Guion.fase && !Juego.escena, rv = V.rv ?? j.rumbo;
      if (puede) {
        if (o.hay) { const dx = o.x - W.x, dz = o.z - W.z, l = Math.hypot(dx, dz); gx = Math.atan2(dx, -dz) - rv; gy = Math.atan2(W.y + 1.6 - o.y, l) * GRA; }
        else if (v < 9) { gx = Math.atan2(Camara.fx, -Camara.fz) - rv; gy = -Math.asin(limita(Camara.fy, -1, 1)) * GRA * .6; }
        gx = Math.atan2(Math.sin(gx), Math.cos(gx)) * GRA; if (Math.abs(gx) > 115) gx = gy = 0;      // a la espalda no mira
        // vistazos: quieta, de vez en cuando se fija en otra cosa
        if (!o.hay && v < .4) { const f = Math.floor(V.t / 2.7), a = Neon.azar(f, 3, 9), b = Neon.azar(f, 5, 9); if (a > .55) { gx += (b - .5) * 50; gy += (a - .8) * 24; } }
      }
      gx = limita(gx, -62, 62); gy = limita(gy, -22, 26); const red = Opciones.movimientoReducido ? .5 : 1, cx = limita(gx * .72, -40, 40) * red * (this.nombre === 'cuello' ? .2 : 1), cy = limita(gy * .6, -14, 16) * red;
      sig('gx', cx, .22); sig('gy', cy, .22); sig('ox', limita(gx - c.gx, -24, 24), .045); sig('oy', limita(gy - c.gy, -12, 14), .045);
      // saluda a quien se le acerca, si está quieta, como mucho una vez cada 25 s
      this.tSaluda = Math.max(0, this.tSaluda - dt); if (o.gente && !this.tSaluda && !this.nombre && j.velH() < .3 && V.tQuieta > 1.2 && Math.abs(gx) < 55) { this.tSaluda = 25; this.pide('saluda'); }
    },
  };
  const me = Vera._meta, em = Vera.empieza, re = Vera.reinicia;
  Vera._meta = function (dt) { const tau = me.call(this, dt); G.meta(this, dt); return tau; };
  Vera.empieza = function (e) { em.call(this, e); G.empieza(); };
  Vera.reinicia = function () { re.call(this); G.reinicia(); };
  return G;
})();
