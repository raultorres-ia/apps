// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · el comienzo. Vega está en lo alto del faro y desde el primer segundo la lleva quien juega, cámara incluida: aquí no hay
// planos fijos ni rumbo impuesto (Raül, 2026-12-23: «al empezar pierden el control de la cámara»). El guion solo da pistas, enseña unos
// aros hasta el paseo y, la primera vez, abre la ola si nadie la abre. No se puede fallar. Enter lo salta.
'use strict';
const Guion = {
  fase: null, t: 0, total: 0, olas: 0, aros: [], ayudo: false, lento: 0, titulo: false,
  // aros del paseo: x, altura. Marcan un camino bueno y no obligan a nada
  linea: [[510, 11], [471, 44], [419, 62], [373, 32], [322, 11], [280, 41], [223, 66], [173, 36], [118, 11], [76, 41], [19, 66]],
  // lo que se puede hacer mientras dura: moverse y mirar. Los poderes y la moto llegan con la primera misión
  deja: new Set(['salto', 'alante', 'atras', 'izquierda', 'derecha', 'esprint', 'planeo', 'picado']),
  // segundos de simulación como mucho en cada fase; si alguien se va a por un café, empieza la misión donde esté
  TOPES: { faro: 60, caida: 12, olas: 55, todo: 120 },

  menu() {
    const f = Ciudad.sitios.faro;
    this.fase = null; Jugador.reinicia(f.x, f.y, f.z, -PI / 2); Jugador.modo = 'suelo'; Jugador.guia = null; Jugador.ataCamara = true;
    Camara.coloca(Jugador, -PI / 2); Camara.fija({ x: 634.5, y: 182.6, z: 0.73, mx: 536.1, my: 173.9, mz: 16, fov: 40, arco: 2 }, 0);
  },
  empieza() {
    const j = Jugador; this.t = this.total = this.lento = 0; this.olas = 0; this.ayudo = this.titulo = this.gaviotas = false;
    j.gratis = true; j.ataCamara = false; j.guia = null; j.espuma = j.espumaMax; j.ayudaGuion = j.picadoGuion = j.brumaGuion = false; j.antesModo = j.modo;
    Camara.toma = null; Camara.baja = 0; Camara.suelta(Opciones.movimientoReducido ? 0 : 0.7);       // del plano del menú a la espalda; el ratón ya cuenta mientras llega
    Vida.trenes[0].s = Ciudad.via.norteAPaseo - Vida.trenes[0].vel * 9;                              // el tren pasa por el paseo cuando ella llega
    this.aros = this.linea.map(p => ({ x: p[0], y: p[1], z: 0, hecho: false })); this._pasa('faro');
  },
  _pasa(f) { this.fase = f; this.t = 0; Eventos.emite('guion', f); },
  termina(salta) {
    const j = Jugador; j.gratis = false; j.guia = null; j.ataCamara = false; j.ayudaGuion = j.picadoGuion = j.brumaGuion = false; this.fase = null; this.aros = []; Juego.lenta(1);
    if (Camara.plano) Camara.suelta(salta ? 0 : 0.5);
    Camara.baja = 0; Camara.toma = null; const s = Ciudad.sitios.tano;
    if (salta) { j.reinicia(s.x + 6, s.y, s.z + 6, -PI / 2); j.modo = 'suelo'; Camara.coloca(j, -PI / 2); }
    else if (this.cerca()) Object.assign(j.segura, { x: s.x + 6, y: s.y, z: s.z + 6, rumbo: -PI / 2 });       // el punto de control, junto a Tano y no en el faro
    Juego.anterior = null; Guardado.partida.empezada = true;   // La primera fase guarda el lugar y la misión juntos.
    Eventos.emite('guion', 'fin');
    Misiones.sigue();
  },
  cerca() { const p = Jugador.p, s = Ciudad.sitios.tano; return p.x < 60 || Math.hypot(p.x - s.x, p.z - s.z) < 110; },
  paso(dt) {
    if (!this.fase) return;
    const j = Jugador, p = j.p, v = j.v; this.t += dt; this.total += dt;
    if (this.total > this.TOPES.todo) { this.termina(false); return; }
    const bajo = Mundo.alturaBajo(p.x, p.z, p.y), alto = p.y - bajo;
    for (const a of this.aros) if (!a.hecho && p.x < a.x + 1.5) { a.hecho = true; const d = Math.hypot(p.y - a.y, p.z); if (d < 60) Eventos.emite('aro', a, d < 12); }
    if (this.fase === 'faro') {       // se sale cayendo o volando, da igual por dónde
      if (p.y < Ciudad.sitios.faro.y - 5 || Math.hypot(p.x - Ciudad.sitios.faro.x, p.z) > 14) this._pasa('caida'); else if (this.t > this.TOPES.faro) this.termina(false);
      return;
    }
    if (j.modo === 'ola' && j.antesModo !== 'ola') this.olas++;
    j.antesModo = j.modo;
    if (this.fase === 'caida') {       // una sola ayuda: cerca del suelo todo va más despacio y, si nadie pulsa, la ola sale sola
      if (j.modo === 'ola') { Juego.lenta(1); if (Entrada.tiene('salto')) this.ayudo = j.ayudaGuion = false; this._pasa('olas'); return; }
      if (j.modo !== 'aire' && j.modo !== 'pared' || this.t > this.TOPES.caida) { Juego.lenta(1); this._pasa('olas'); return; }
      const falta = v.y < -1 ? alto / -v.y : 9;
      if (j.modo === 'aire' && falta < 1.1 && !this.lento) { this.lento = 1; if (!Opciones.movimientoReducido) Juego.lenta(0.4); }
      if (j.modo === 'aire' && v.y < 0 && alto < 26) { this.ayudo = j.ayudaGuion = !Entrada.tiene('salto'); Ola.abre(j); }
      return;
    }
    // olas: camino libre hasta el paseo
    if (this.ayudo && (Entrada.tiene('salto') || j.modo !== 'ola' || Ola.a > 47 * RAD)) { if (j.modo === 'ola' && !Entrada.tiene('salto')) Ola.suelta(j); this.ayudo = j.ayudaGuion = false; }
    if (!this.titulo && this.t > 1.3) { this.titulo = true; Eventos.emite('guion', 'titulo'); }       // el rótulo sale encima; se sigue jugando
    if (!this.gaviotas && p.x < 262) { this.gaviotas = true; Eventos.emite('bandada', p.x - 58, Math.max(6, p.y - 4), 0); }
    if (this.cerca() || this.t > this.TOPES.olas) this.termina(false);
  },
};
