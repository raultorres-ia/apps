// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · la draga de la bocana. La parte de abajo del casco queda abierta
// a los buceadores. La cabina se rompe antes de poder volcarla desde abajo.
'use strict';
Object.assign(CFG.enemigos, {
  anclaje: { vida: 75, radio: 1.05, dano: 16, dist: 24, cada: 2.8 },
  tensor: { vida: 100, radio: 0.9, dano: 0, dist: 8, cada: 0.53 },
  timonera: { vida: 300, radio: 1.5, dano: 18, dist: 23, cada: 2.3 },
});
const Calado = {
  nombre: 'El Calado', x: 430, z: 565, limite: 36, techo: 40,
  fondo: { x: 430, y: -7, z: 565 },
  anclajes: [[-11, -0.5], [11, -0.5], [-6, -5.8], [6, -5.8]],
  cables: [[-12, -6.6, 8], [0, -6.6, 11], [12, -6.6, 7]],
  fuera(p) { return p.y < Mundo.fondo(p.x, p.z) - 0.6; },
  desde(f) { return { x: this.x, y: -1.96, z: this.z + (f === 2 ? 7 : 14), rumbo: 0 }; },
  empieza(d, f) {
    const a = EncargosJefe, x = this.x, z = this.z, h = f === 2 ? 4 : 1;
    Object.assign(d, { vida: 100, piezas: [], banco: 0, pulso: 0, turno: 0, vuelco: 0, fin: false, h });
    a.caja(x, -3.4, z, 30, h + 3.4, 8, 0x324855);
    if (!f) {
      for (const [u, y] of this.anclajes) {
        const bajo = y < -2;
        d.piezas.push(Enemigos.nuevo('anclaje', x + u, y, z + 4.7, { quieto: true, bajo,
          filtro: n => bajo && !(Nado.hondo(Jugador) && Jugador.p.y < -3.35) ? 0 : n }));
      }
    } else if (f === 1) {
      this.cables.forEach(([u, y, v], i) => {
        d.piezas.push(Enemigos.nuevo('tensor', x + u, y, z + v, { quieto: true, i,
          filtro: n => Jugador.p.y < -4.1 && Nado.hondo(Jugador) ? n : 0 }));
      });
    } else {
      d.e = Enemigos.nuevo('timonera', x, h + 1.25, z, { quieto: true, jefe: true, filtro: (n, o) => {
        if (Jugador.p.y < h - 1.4) return 0;
        const u = Combos.ultimo;
        if (!o.agua && d.e.estado === 'avisa' && !d.e.rojo && u?.hueco && Juego.t - u.t < 0.55) a.corta(d.e);
        return n;
      } });
      d.piezas.push(d.e);
    }
    d.e = d.piezas[0]; d.e.sig = 1.15;
    for (const e of d.piezas) e.alcanza = () => this.alcanza(f, e);
  },
  alcanza(f, e) {
    const j = Jugador, p = j.p, h = Math.hypot(p.x - this.x, p.z - this.z);
    if (h > e.C.dist) return false;
    if (!f) return p.y > -3.7 && p.y < 0.3;
    return e.rojo ? p.y > 1.7 && p.y < 6.4 : Math.hypot(p.x - e.mx, p.z - e.mz) < 4.2 && p.y > -4;
  },
  ataca(d, f, dt) {
    const e = d.e, p = Jugador.p;
    e.t += dt; e.sig -= dt; e.dist = Math.hypot(e.p.x - p.x, e.p.y - p.y, e.p.z - p.z);
    if (e.estado === 'avisa') {
      e.aviso = Math.min(1, e.t / e.duracion);
      if (e.aviso < 0.45) { e.mx = p.x; e.my = p.y; e.mz = p.z; }
      if (e.aviso >= 1) {
        if (e.alcanza() && Combate.hiere(e.C.dano, e.p.x, e.p.z, e, e.rojo ? null : 'blanco')) { d.turno++; return; }
        Eventos.emite('efectoJefe', !f ? 'calado-cadena' : e.rojo ? 'calado-barrido' : 'calado-grua');
        EncargosJefe.corta(e); e.sig = e.C.cada; d.turno++;
      }
    } else if (e.sig <= 0 && Enemigos.puede()) {
      e.mx = p.x; e.my = p.y; e.mz = p.z;
      const rojo = !f || !!(d.turno % 2);
      EncargosJefe.avisa(e, rojo, !f ? 'Cadena' : rojo ? 'Barrido' : 'Grúa');
    }
  },
  // Señal escalar compartida por el audio de archivo, el oscilador y la prueba a ciegas.
  volumen(e, x, y, z) {
    if (!e.vivo) return 0;
    const d = Math.hypot(e.p.x - x, e.p.y - y, e.p.z - z);
    return 1 / (1 + d * 0.22);
  },
  fango(d, dt) {
    const p = Jugador.p;
    if ((d.pulso -= dt) <= 0) {
      d.pulso += CFG.enemigos.tensor.cada;
      for (const e of d.piezas) if (e.vivo) Eventos.emite('efectoJefe', 'calado-cable-' + (e.i + 1),
        this.volumen(e, p.x, p.y + 0.9, p.z), 280 + e.i * 140);
    }
    if ((d.banco -= dt) <= 0) {
      d.banco = 13;
      let n = 0;
      for (const e of Enemigos.lista) if (e.vivo && e.tipo === 'remora') n++;
      if (!n) for (let k = -1; k <= 1; k++) Enemigos.nuevo('remora', this.x + k * 5, -5, this.z + 7);
    }
  },
  paso(d, f, dt) {
    const j = Jugador, p = j.p, a = EncargosJefe;
    let n = 0, vida = 0, cerca = null, dist = Infinity;
    for (const e of d.piezas) if (e.vivo) {
      n++; vida += e.vida;
      const h = Math.hypot(e.p.x - p.x, e.p.y - p.y - 0.9, e.p.z - p.z);
      if (h < dist) { dist = h; cerca = e; }
    }
    d.vida = vida / 3;
    if (!n && f < 2) return true;
    if (!n) {
      if (d.fin) { d.vuelco = Math.min(1, d.vuelco + dt / 1.45); return d.vuelco === 1; }
      // Hay siempre carga para intentarlo de nuevo, también después de un Géiser mal situado.
      j.marea = Math.max(j.marea, CFG.geiser.coste);
      const bajo = this.debajo(p);
      a.objetivo(bajo ? '¡Ahora! Lanza el Géiser de fondo' : 'Bucea hasta debajo del casco', this.fondo);
      Misiones.leccion = 'Baja con|[picado]|y pulsa|[geiser]'; Misiones.fija = true;
      return false;
    }
    if (!d.e.vivo) d.e = cerca;
    if (d.e.zozobra > 0) return false;
    if (f === 1) this.fango(d, dt); else this.ataca(d, f, dt);
    if (!f) a.objetivo((cerca.bajo ? 'Bucea y rompe los anclajes' : 'Rompe los anclajes') + ' · ' + n, cerca.p);
    else if (f === 1) {
      // La pista visual de proximidad equivale a las tres notas, sin revelar el rumbo en la niebla.
      const fuerza = Math.round(this.volumen(cerca, p.x, p.y + 0.9, p.z) * 100);
      if (fuerza !== d.fuerza || n !== d.quedan) {
        d.fuerza = fuerza; d.quedan = n; a.objetivo('Cables · ' + n + ' · Señal ' + fuerza + ' %', null);
      }
    } else a.objetivo(p.y < 2.6 ? 'Sube por el casco hasta la cabina' : 'Rompe la cabina', cerca.p);
    return false;
  },
  debajo(p) { return Math.abs(p.x - this.x) < 14.8 && Math.abs(p.z - this.z) < 3.9 && p.y <= CFG.mar.nivel - CFG.nado.geiserHondo - 0.95; },
  dibuja(v, d) {
    const f = Misiones.fase, e = d.e, x = this.x, z = this.z, h = d.h;
    const r = (f === 2 ? -0.085 : 0) - d.vuelco * 2.9, c = Math.cos(r), s = Math.sin(r);
    v.origen(x, -d.vuelco * 4, z);
    // El casco gira alrededor de la quilla al volcar. El bloque de choque ya no está en ese momento.
    const pon = (u, y, w, a, b, l, color, giro = 0) => v.pieza(u * c - y * s, u * s + y * c, w, a, b, l, color, false, 0, r + giro);
    if (d.fin) pon(0, (h - 3.4) / 2, 0, 30, h + 3.4, 8, 0x324855);
    // La cubierta pisable conserva la altura de la caja. La borda y la grúa delatan la escora.
    if (d.fin) pon(0, h, 0, 30.3, 0.38, 8.3, v.gris);
    else v.pieza(0, h - 0.16, 0, 30.3, 0.34, 8.3, v.gris);
    for (let k = -14; k <= 14; k += 2) {
      pon(k, h - 1.1, 4.05, 0.42, 2, 0.17, v.oscuro);
      pon(k, h - 0.32, 4.16, 1.25, 0.3, 0.1, v.laton);
    }
    // con las piezas de Blender (v20261223z13), en el mismo sitio y con el mismo giro que las cajas; no cambian choques ni avisos
    const P = v.partes && v.partes.torre ? v.partes : null, pn = (n, u, y, w, color, giro = 0) => v.parte(n, u * c - y * s, u * s + y * c, w, 1, 1, 1, color, 0, r + giro);
    if (P) { pn('torre', -7, h + 3.5, 0, v.laton); pn('pluma', -3.5, h + 7.45, 0, v.laton, 0.3); pn('brazo', 0, h + 8.6, 4, v.laton); }
    else {
      pon(-7, h + 3.5, 0, 1.8, 7, 2.1, v.laton);
      pon(-3.5, h + 7.45, 0, 10.6, 0.8, 1.16, v.laton, 0.3);
      pon(0, h + 8.6, 4, 0.95, 0.8, 9.5, v.laton);
    }
    const golpe = f === 2 && e.vivo && e.estado === 'avisa' ? e.aviso : 0;
    const alto = h + 8.6, ax = -alto * s, ay = alto * c;
    let gx = ax, gy = ay - 2.6, gz = 8;
    if (golpe) {
      const t = suave(golpe, 0, 0.58), baja = suave(golpe, 0.42, 1);
      if (e.rojo) {
        gx = mezcla(ax, 15 * Math.cos(PI * golpe), t); gz = mezcla(8, 3.2, t);
        gy = mezcla(gy, h + 0.85, t);
        v.tramo(gx, gy, gz, -15, gy, gz, 0.19, v.rojo, 2);
      } else {
        gx = mezcla(ax, e.mx - x, t); gz = mezcla(8, e.mz - z, t);
        gy = mezcla(gy, Math.max(-2, e.my) + 0.55, baja);
        v.aro(e.mx - x, Math.max(-2, e.my) + 0.12, e.mz - z, 4.2, v.blanco);
      }
    }
    v.tramo(ax, ay, 8, gx, gy, gz, 0.11, v.oscuro);
    if (P) v.parte('gancho', gx, gy, gz, 1, 1, 1, v.rojo); else v.pieza(gx, gy, gz, 1.25, 1.1, 1, v.rojo);
    if (P && (f < 2 || e.vivo)) pn('caseta', 0, h + 1.4, 0, v.blanco);
    else if (f < 2 || e.vivo) {
      pon(0, h + 1.4, 0, 3.45, 2.8, 2.6, v.blanco);
      pon(0, h + 1.8, 1.34, 3.1, 1, 0.1, v.oscuro);
      pon(0, h + 2.95, 0, 3.8, 0.35, 3.2, v.rojo);
    }
    if (!f) {
      const t = e.estado === 'avisa' ? e.aviso : 0, a = Opciones.movimientoReducido ? 0 : (Juego.t * 3) % 1;
      for (let k = -15; k < 15; k++) {
        const u = k + a;
        pon(u, -1.35, 5 + t * 9, 1.05, 0.24, 0.25, v.oscuro);
        if (k % 2 === 0) {
          pon(u, -1.68, 5 + t * 9, 1.48, 0.92, 0.98, v.laton);
          pon(u, -1.55, 5.51 + t * 9, 1.24, 0.55, 0.05, v.oscuro);
        }
      }
    }
    if (f < 2) for (const q of d.piezas) if (q.vivo) {
      const u = q.p.x - x, w = q.p.z - z, y = q.p.y;
      if (f) {
        const fondo = Mundo.fondo(q.p.x, q.p.z);
        v.pieza(u, (fondo - 2) / 2, w, 0.18, -2 - fondo, 0.18, v.laton);
        v.pieza(u, -2, (w + 4) / 2, 0.18, 0.18, w - 4, v.laton);
      } else if (q.bajo) v.pieza(u, -4.4, w, 0.32, 3, 0.32, v.gris);
      v.pieza(u, y, w, 1.7, 1.7, 1.3, v.rojo, true);
      v.pieza(u, y, w + 0.62, 1.1, 0.25, 0.1, v.blanco, false, 0, 0, 0, 3);
    }
    if (f === 1) for (const q of Enemigos.lista) if (q.local && q.vivo && q.tipo === 'remora') {
      v.origen(q.p.x, q.p.y, q.p.z, q.rumbo);
      v.pieza(0, 0, 0, 1.1, 0.28, 1.25, v.gris, true);
      v.pieza(0, 0.09, -0.4, 0.72, 0.24, 0.76, v.rojo, true);
    }
    if (f === 2 && !e.vivo && !d.fin) v.aro(0, -7, 0, 2.8, v.luz);
  },
};
Eventos.cuando('geiser', j => {
  const d = Misiones.d;
  if (EncargosJefe.actual !== Calado || Misiones.fase !== 2 || d.e.vivo || d.fin || !j.gFondo || !Calado.debajo(j.p)) return;
  d.fin = true; EncargosJefe.retiraCajas(); Eventos.emite('efectoJefe', 'calado-vuelco');
});

// Banco del encargo, solo para las ramas que aún no tienen Rémoras.
if (!Enemigos._remora) {
  CFG.enemigos.remora = { vida: 20, radio: 0.6, dano: 4, dist: 2.4, cada: 2.5, vel: 5.5 };
  Enemigos._remora = function (e, dt, x, y, z, dist) {
    const j = Jugador;
    if (!e.local) {
      e.local = true; e.alcanza = () => e.dist < e.C.dist && j.modo === 'nado';
      e.filtro = (n, o) => o.surtidor ? 7 : Math.max(20, n);
    }
    if (j.modo !== 'nado' || Combate.rem || e.aturde > 0) {
      if (e.pegada || e.estado === 'avisa') { e.pegada = false; EncargosJefe.corta(e); e.sig = e.C.cada; }
      return;
    }
    if (e.pegada) {
      e.p.x = j.p.x + 0.48 * e.lado; e.p.y = j.p.y + 0.7; e.p.z = j.p.z;
      j.daMarea(-3 * dt); return;
    }
    if (e.estado === 'avisa') {
      e.aviso = Math.min(1, e.t / e.duracion);
      if (e.aviso >= 1) {
        if (e.alcanza() && !Combate.invulnerable()) { e.pegada = !Combate.hiere(e.C.dano, e.p.x, e.p.z, e, 'blanco'); }
        EncargosJefe.corta(e); e.sig = e.C.cada;
      }
    } else if (dist < 2 && e.sig <= 0 && this.puede()) EncargosJefe.avisa(e, false, 'Mordisco');
    else if (dist > 1.2) {
      const v = e.C.vel * dt / dist;
      e.p.x += x * v; e.p.y += y * v; e.p.z += z * v;
    }
  };
}
EncargosJefe.registra('e4', Calado, {
  titulo: 'El Calado', sobre: 'Encargo 4', tras: 'm5', premio: 15, xp: 600, arma: 'sargazo',
  entrada: { x: 452, y: 0, z: 562 }, salida: { x: 452, y: 0, z: 555, rumbo: 0 },
  fases: [
    { texto: 'Rompe los cuatro anclajes', leccion: 'Bucea con|[picado]|o salta con|[salto]',
      voz: [['tano', 'La draga ha taponado el canal. Tiene cuatro anclajes. Dos están sumergidos. Pasa por debajo de la cadena.']] },
    { texto: 'Fango · Corta los tres cables', leccion: 'Sigue el sonido bajo el agua y corta con|[golpe]',
      voz: [['tano', '¿Oyes esas tres notas? Cada una viene de un cable. Si suena más fuerte, vas bien.']] },
    { texto: 'Escorada · Rompe la cabina', leccion: 'Corre por el casco y golpea con|[fuerte]',
      voz: [['tano', 'Ahora puedes subir por el costado. Rompe la cabina y empuja desde abajo con un Géiser de fondo.']] },
  ],
  cierre: [['tano', 'El canal vuelve a correr. Las algas de la draga te servirán de látigo.']],
});
