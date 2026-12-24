// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · el último ensayo. La Nave usa el nivel real del mar para poder bucear.
'use strict';
CFG.enemigos.bonanza = { vida: 200, escora: 150, radio: 1, dano: 14, dist: 4.5, cada: 1.15, vel: 7 };
const Bonanza = {
  nombre: 'Bonanza', x: -760, z: 120, limite: 29, techo: 12,
  islas: [[-6, 6], [6, 6], [6, -6], [-6, -6]],
  fuera(p, f) {
    return p.y < (f === 2 ? -3.55 : -0.05) || Math.max(Math.abs(p.x - this.x), Math.abs(p.z - this.z)) > 20;
  },
  desde(f) { return { x: this.x - (f === 2 ? 6 : 0), y: f === 2 ? -1.4 : 0, z: this.z + 8, rumbo: 0 }; },
  empieza(d, f) {
    const a = EncargosJefe, x = this.x, z = this.z, alta = f === 2, y = alta ? -3.5 : 0;
    a.caja(x, y - 1, z, 40, 1, 40, 0x455b67);
    for (const s of [-1, 1]) {
      a.caja(x + s * 20.5, -4, z, 1, 16, 42, 0x304355);
      a.caja(x, -4, z + s * 20.5, 40, 16, 1, 0x304355);
    }
    if (alta) for (const [u, v] of this.islas) {
      a.caja(x + u, y, z + v, 7, 2.1, 7, 0x78979c);
    }
    const e = d.e = Enemigos.nuevo('bonanza', x - (alta ? 6 : 0), alta ? -0.15 : 1.25, z + (alta ? 6 : 0),
      { quieto: true, jefe: true, sig: 1.1, escora: 0, zozobra: 0, filtro: (n, o) => this.recibe(d, f, n, o) });
    e.alcanza = () => this.alcanza(e, alta);
    Object.assign(d, { vida: 100, acciones: [], historial: [], copia: [], turno: 0, ligeros: 0, bloqueos: 0,
      isla: 0, salto: 0, cambia: 4, golpes: 0, fin: 0, bloqueo: 0 });
  },
  // Compara dos repeticiones completas ANTES del nuevo toque. La tercera cadena
  // se para desde el primer contacto, incluso si es larga o abarca dos pausas.
  aprende(d, u) {
    const h = d.historial, clave = u.arma + '/' + u.tipo;
    let para = false;
    for (let n = 1; n <= 6 && 2 * n <= h.length; n++) {
      if (h[h.length - n] !== clave) continue;
      let igual = true;
      for (let i = 1; i <= n; i++) if (h[h.length - i] !== h[h.length - n - i]) { igual = false; break; }
      if (igual) { para = true; break; }
    }
    h.push(clave); if (h.length > 12) h.shift();
    const A = CFG.armas[u.arma], t = A[u.tipo] || (u.hueco ? A.fuerte : A.ligero);
    const cada = u === Combos.ultimo && Combos.cada > 0 ? Combos.cada : t.cada;
    d.acciones.push({ tipo: u.tipo, fuerte: !!u.hueco, cada, alcance: t.alcance, escora: t.escora });
    if (d.acciones.length > 6) d.acciones.shift();
    d.para = para; d.u = u;
  },
  recibe(d, f, n, o) {
    const e = d.e, u = !o.agua && d.u && Juego.t - d.u.t < 0.65 ? d.u : null;
    if (u) d.u = null;
    if (d.remate || f === 2 && o.hunde && n >= e.vida) {
      if (!u && !o.remate && Jugador.modo !== 'lanza') return 0;
      d.fin = 0.85; HB().hunde(); Eventos.emite('efectoJefe', 'bonanza-caida'); return e.vida;
    }
    if (u && (f === 0 && u.tipo === 'ligero' && ++d.ligeros % 4 === 0 || f === 1 && d.para)) {
      d.bloqueos++; d.bloqueo = 0.65; return 0;
    }
    if (e.estado === 'avisa' && !e.rojo && u && u.hueco) {
      EncargosJefe.corta(e); Enemigos.escora(e, CFG.escora.corte); d.turno = 0; d.copia.length = 0;
    }
    if (f === 2 && n >= e.vida) {
      d.remate = e.remateFinal = true; n = Math.max(0, e.vida - 1);
      Enemigos.escora(e, e.escoraMax / CFG.escora.jefe);
    }
    return n;
  },
  alcanza(e, alta) {
    const j = Jugador, p = j.p, x = p.x - e.p.x, z = p.z - e.p.z, h = Math.hypot(x, z);
    if (!alta) return Math.hypot(h, p.y + 0.9 - e.p.y) < e.radioGolpe;
    return !Nado.buceando(j) && p.y < 1.7 &&
      (h < 2 || x * Math.sin(e.rumbo) - z * Math.cos(e.rumbo) > h * 0.38);
  },
  prepara(d, f) {
    const e = d.e, a = EncargosJefe, T = Enemigos.avisoT();
    let rojo = d.turno === 2, nombre = rojo ? 'Tajo' : 'Filo', aviso = T + 0.22;
    e.radioGolpe = e.C.dist; e.pausa = d.turno === 2 ? e.C.cada : 0.17;
    if (f === 1 && d.acciones.length) {
      // Los avisos se solapan para respetar a la vez los 0,6 s de aviso y la
      // cadencia de la cadena. La cola solo se construye al comenzar la réplica.
      let espera = 0;
      d.copia = d.acciones.map(u => {
        const q = { tipo: u.tipo, rojo: u.fuerte, ataque: u.fuerte ? 'Réplica fuerte' : 'Réplica ligera',
          alcance: Math.max(3.6, u.alcance + 1), espera, avisada: false };
        espera += u.cada / 1.2;
        return q;
      });
      e.t = 0; e.duracion = T; e.estado = 'avisa'; e.pausa = 0.9;
      this.replica(d, 0); return;
    } else if (f === 2) { rojo = true; nombre = 'Abanico'; aviso = T + 0.16; e.pausa = 1.3; }
    a.avisa(e, rojo, nombre, aviso);
  },
  replica(d, dt) {
    const e = d.e;
    for (const q of d.copia) {
      q.espera -= dt;
      if (!q.avisada && q.espera <= 0) {
        q.avisada = true;
        if (q === d.copia[0]) { e.rojo = q.rojo; e.ataque = q.ataque; Eventos.emite('amenaza', e); }
        else Eventos.emite('amenaza', Object.assign({}, e, { rojo: q.rojo, ataque: q.ataque, t: 0, aviso: 0 }));
      }
    }
    const u = d.copia[0];
    e.replica = u.tipo; e.rojo = u.rojo; e.ataque = u.ataque; e.radioGolpe = u.alcance;
    e.t = -u.espera; e.aviso = limita(e.t / e.duracion, 0, 1);
  },
  paso(d, f, dt) {
    const e = d.e, p = Jugador.p, a = EncargosJefe, alta = f === 2;
    d.vida = e.vida / 2;
    if (!e.vivo) return (d.fin -= dt) <= 0;
    if (f === 1 && !d.refuerzos && e.vida <= 100) {
      d.refuerzos = true;
      for (const s of [-1, 1]) Enemigos.nuevo('cizalla', this.x + 10 * s, 1, this.z - 7);
    }
    d.bloqueo = Math.max(0, d.bloqueo - dt);
    a.objetivo(d.remate ? '¡Remata a Bonanza!' : d.bloqueo && f === 1 ? 'Cambia de combo o de arma' : MISIONES.e3.fases[f].texto, e.p);
    e.t += dt; e.sig -= dt;
    if (e.aturde > 0) { e.aturde = Math.max(0, e.aturde - dt); return false; }
    if (e.zozobra > 0 && !d.salto) return false;
    if (alta && (d.salto || !d.remate && (d.cambia -= dt) < 0 && e.estado !== 'avisa')) {
      const o = this.islas[d.isla], b = this.islas[(d.isla + 1) % 4], u = d.salto = Math.min(1, d.salto + dt / 0.85);
      e.p.x = this.x + mezcla(o[0], b[0], u); e.p.z = this.z + mezcla(o[1], b[1], u);
      e.p.y = -0.15 + Math.sin(u * PI) * 3.5;
      if (u === 1) { d.salto = 0; d.cambia = 4; d.isla = (d.isla + 1) % 4; }
      return false;
    }
    const x = p.x - e.p.x, z = p.z - e.p.z, h = Math.hypot(x, z) || 0.001;
    e.dist = Math.hypot(h, p.y + 0.9 - e.p.y);
    if (e.estado !== 'avisa' || e.aviso < 0.6) e.rumbo = Math.atan2(x, -z);
    if (e.estado === 'avisa') {
      if (d.copia.length) this.replica(d, dt);
      else e.aviso = Math.min(1, e.t / e.duracion);
      if (e.aviso >= 1) {
        if (e.alcanza() && Combate.hiere(e.C.dano * (e.rojo ? 1.35 : 1), e.p.x, e.p.z, e,
            e.rojo ? (h < e.C.dist ? 'rojo' : null) : 'blanco')) {
          d.copia.length = 0; d.turno = 0;
          return false;
        }
        Eventos.emite('efectoJefe', alta ? 'bonanza-abanico' : 'bonanza-filo');
        d.golpes++;
        if (d.copia.length) {
          d.copia.shift();
          if (d.copia.length) { this.replica(d, 0); return false; }
        }
        e.estado = 'anda'; e.t = e.aviso = 0; e.sig = e.pausa; d.turno = (d.turno + 1) % 3;
      }
    } else {
      if (!alta && h > 2.1) { const k = Math.min(h - 2.1, e.C.vel * dt) / h; e.p.x += x * k; e.p.z += z * k; }
      if ((alta || h < 3.9) && e.sig <= 0 && Enemigos.puede()) this.prepara(d, f);
    }
    return false;
  },
};
Eventos.cuando('golpe', (j, i, u) => {
  if (EncargosJefe.actual === Bonanza && u) Bonanza.aprende(Misiones.d, u);
});

EncargosJefe.registra('e3', Bonanza, {
  titulo: 'La Nave de Ensayos', sobre: 'Encargo 3', tras: 'm4', premio: 20, xp: 500,
  entrada: { x: -520, y: 0.15, z: 70 }, salida: { x: -520, y: 0.15, z: 76, rumbo: 0 },
  requisito: p => p.ensayos >= 5,
  fases: [
    { texto: 'Copia lenta · Corta los golpes blancos', leccion: 'Golpe fuerte|[fuerte]|· Esquiva|[esquiva]',
      voz: [['tano', 'Calma lo llama Bonanza. Cuando veas el aro blanco, dale fuerte. Si tiene dientes, esquiva y devuelve el golpe.']] },
    { texto: 'Espejo · Varía los golpes', leccion: 'Intercambia las armas con|[intercambia]',
      voz: [['tano', 'Te está copiando, Vega. Si repites la jugada, te la parará.']] },
    { texto: 'Marea alta · Esquiva los cortes', leccion: 'Bucea con|[picado]|o salta el barrido',
      voz: [['tano', '¡Se inunda la nave! Pasa bajo el filo y remata a Bonanza cuando vuelque.']] },
  ],
  cierre: [['tano', 'Ha aprendido todos tus golpes. Le ha faltado aprender a nadar.']],
});
