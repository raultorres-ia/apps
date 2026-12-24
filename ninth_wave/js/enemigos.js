// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · las máquinas de Calma. Solo lógica, a paso fijo: se mueven, avisan 0,6 s, atacan y se rompen.
// El dibujo está en maquinas.js. «freno» y demás piezas rompibles de misión son enemigos que no atacan.
'use strict';
const _eh = { t: 1, nx: 0, ny: 0, nz: 0, id: -1, movil: null };
const Enemigos = {
  lista: [], balas: [], n: 0, rotos: 0,

  limpia() { Calle.retira(); this.lista.length = 0; this.balas.length = 0; this.n = 0; this.rotos = 0; },
  nuevo(tipo, x, y, z, op) {
    const C = CFG.enemigos[tipo], e = Object.assign({
      id: ++this.n, tipo, C, p: { x, y, z }, pa: { x, y, z }, v: { x: 0, y: 0, z: 0 }, casa: { x, y, z }, zona: 24, vida: C.vida, rumbo: 0, cabeceo: 0,
      estado: 'anda', t: 0, sig: 0.8 + (this.n % 4) * 0.45, aviso: 0, golpe: 9, aturde: 0, levanta: 0, desde: 0, fase: this.n * 2.4, lado: this.n % 2 ? 1 : -1, brazos: 0, vivo: true, gx: 0, gy: 0, gz: 0, chocado: 0, sobre: null, quieto: tipo === 'freno', dio: false, embate: 9,
      escora: 0, zozobra: 0, tEscora: 9,
    }, op || {});
    e.escoraMax = (C.escora || 100) * this.dif().escora * (e.veterana ? 1.3 : 1);
    if (e.rango > 1 || e.veterana) e.vida = e.vidaMax = C.vida * this.factor(e) * (e.veterana ? CFG.rango.vidaVeterana : 1);
    if (e.percibe) Sigilo.prepara(e);
    else e.rumbo = Math.atan2(Jugador.p.x - x, -(Jugador.p.z - z));
    this.lista.push(e); Eventos.emite('nace', e); return e;
  },
  // dificultad del combate (H5.2b, Opciones.dificultad): daño, aviso, ventana de la perfecta, cuántas atacan y escora
  dif() { return CFG.dificultad[Opciones.dificultad] || CFG.dificultad.marejada; },
  // grandes: no suben con el lanzador hasta zozobrar y no las vuelca de golpe el Fondeo
  // un consejo corto la primera vez que pasa algo con una máquina nueva (cola de las 19:24, punto 7). Una vez por partida
  consejo(id, titulo, texto) { const q = Guardado.partida, l = q.consejos || (q.consejos = []); if (l.includes(id)) return; l.push(id); Eventos.emite('avisa', titulo, texto); },
  grande(e) { return e.tipo === 'ancla' || e.tipo === 'sirena' || e.tipo === 'cizalla' || e.tipo === 'percebe'; },
  // escora (GDD-H5 §4.7): sube con cada golpe; al máximo, zozobra 2,5 s (no ataca y se remata)
  escora(e, n) {
    if (!e.vivo || e.quieto && !e.jefe || e.zozobra > 0 || !(n > 0)) return;
    e.escora += n * HB().factorEscora * (e.jefe ? CFG.escora.jefe : 1); e.tEscora = 0;
    if (e.escora >= e.escoraMax - 1e-9) { e.escora = e.escoraMax; e.zozobra = CFG.escora.zozobra; e.estado = 'anda'; e.aviso = 0; e.tImp = 0; e.t = 0; e.dio = true;
      e.combo = e.brazos = 0;
      if (e.tipo === 'bonanza') { Misiones.d.copia.length = 0; Eventos.emite('efectoJefe', 'bonanza-zozobra'); }
      Eventos.emite('zozobra', e); }
  },
  // vida y daño por rango: +6 % por cada rango por encima del primero (las de las misiones no tienen rango)
  factor(e) { return e && e.rango > 1 ? 1 + CFG.rango.paso * (e.rango - 1) : 1; },
  vivos(calle = false) { let n = 0; for (const e of this.lista) if (e.vivo && !e.quieto && !e.practica && (calle || !e.calle)) n++; return n; },
  // duración del aviso: la de la dificultad (0,6 s en Marejada), +0,2 s con la ayuda «Avisos más largos», ×0,75 si es veterana;
  // nunca menos de CFG.avisoMin (0,4 s), en ninguna dificultad
  avisoT(e) { return Math.max(CFG.avisoMin, (this.dif().aviso + (Opciones.avisosLentos ? 0.2 : 0)) * (e && e.veterana ? 0.75 : 1)); },
  atacando(calle = false) { let n = 0; for (const e of this.lista) if (e.vivo && !e.practica && (calle || !e.calle) && (e.estado === 'avisa' || e.estado === 'ataca' || e.estado === 'carga')) n++; return n; },
  alto(e) { return e.tipo === 'ancla' ? 0.95 : e.tipo === 'cizalla' ? 1.3 : e.tipo === 'freno' ? 0.7 : e.tipo === 'erizo' ? 0.5 : e.tipo === 'percebe' ? 1.1 : 0; },
  andante(e) { return e.tipo === 'ancla' || e.tipo === 'cizalla' || e.tipo === 'erizo'; },   // andan moviendo la posición, por el suelo        // del punto p al centro del cuerpo

  // el más centrado dentro de un cono; a igual ángulo, el más cercano
  objetivo(x, y, z, dx, dy, dz, dist, angulo) {
    let mejor = null, nota = 1e9; const c = Math.cos(angulo * RAD);
    for (const e of this.lista) {
      if (!e.vivo) continue;
      const ax = e.p.x - x, ay = e.p.y + this.alto(e) - y, az = e.p.z - z, d = Math.hypot(ax, ay, az); if (d > dist) continue;
      const k = d < 1.5 ? 1 : (ax * dx + ay * dy + az * dz) / d; if (k < c) continue;
      const q = d * 0.6 + (1 - k) * 60; if (q < nota && this.ve(x, y, z, e)) { nota = q; mejor = e; }
    }
    return mejor;
  },
  ve(x, y, z, e) { const r = 0.2, Y = e.p.y + this.alto(e); Mundo.barre(x, y - 0.1, z, e.p.x - x, Y - y, e.p.z - z, r, 0.2, _eh, false); return _eh.t > 0.93 || Math.hypot(e.p.x - x, Y - y, e.p.z - z) * (1 - _eh.t) < e.C.radio + 0.6; },

  // daño a una máquina. (dx,dy,dz): empujón. Devuelve 'para' si da en el escudo.
  hiere(e, dano, dx, dy, dz, op) {
    if (!e.vivo) return 'nada';
    const o = op || {}, p = Jugador.p; e.tGolpeado = Juego.t;
    if (e.percibe && !e.practica && !o.silencio) Sigilo.visto(e, true, true);
    const golpe = o.tipo && !o.silencio && !e.practica && (!e.quieto || e.tipo === 'bonanza' || e.tipo === 'timonera');
    // La pieza decide el daño final (Bonanza conserva su último punto hasta el remate).
    if (golpe && Defensa.ventaja) dano *= CFG.defensa.dano;
    if (golpe && o.arma && !o.hunde) dano *= Maestria.factor(o.arma);
    if (e.filtro && !(dano = e.filtro(dano, o))) { e.golpe = 0; Eventos.emite('escudo', e, (p.x + e.p.x * 2) / 3, (p.y + e.p.y * 2) / 3, (p.z + e.p.z * 2) / 3); return 'para'; }       // pieza cerrada
    if (o.hunde && e.jefe && (Jefe.activo || Misiones.fase < 2)) dano = Math.min(dano, Math.max(0, e.vida - 1));
    const corte = e.estado === 'avisa' && e.corta && (o.corta || o.surtidor && !this.grande(e));
    if (corte) this.corta(e);
    if (!corte && !o.silencio && e.tipo === 'ancla' && !o.agua && !o.mar && e.levanta <= 0 && e.estado !== 'caida' && !(e.zozobra > 0)) {   // volcada no se cubre
      const ax = p.x - e.p.x, az = p.z - e.p.z, m = Math.hypot(ax, az) || 1, f = (ax * Math.sin(e.rumbo) - az * Math.cos(e.rumbo)) / m;
      if (f > 0.15 && Juego.t > (e.abierta || 0)) { e.golpe = 0; e.parado = 1; e.guardia = (e.guardia || 0) + 1; if (e.guardia >= 5) { e.guardia = 0; e.abierta = Juego.t + 2.2; e.aturde = 2.2; }      // cinco golpes seguidos le tiran la guardia, aunque esté pegada a una pared
        Eventos.emite('escudo', e, p.x + (e.p.x - p.x) * 0.5, e.p.y + 1.1, p.z + (e.p.z - p.z) * 0.5); return 'para'; }
    }
    // Percebe cerrado: la concha se lleva casi todo el golpe. Abierto (avisando, disparando o enfriándose), volcado o por la espalda en silencio, no
    if (!corte && !o.silencio && e.tipo === 'percebe' && e.estado === 'anda' && !(e.zozobra > 0) && e.levanta <= 0) { dano *= e.C.cerrado; e.parado = 1; this.consejo('percebe', 'Percebe cerrado', 'La concha aguanta el golpe. Espera a que dispare'); Eventos.emite('escudo', e, p.x + (e.p.x - p.x) * 0.5, e.p.y + 1.1, p.z + (e.p.z - p.z) * 0.5); }
    if (!corte && !o.silencio && e.tipo === 'cizalla' && !o.agua && e.levanta <= 0 && !(e.zozobra > 0)) {
      // cruza las tijeras: de frente, cada tercer golpe ligero que le llega; la Uña, el pesado y el tajo de resaca le rompen la guardia
      const ax = p.x - e.p.x, az = p.z - e.p.z, m = Math.hypot(ax, az) || 1, f = (ax * Math.sin(e.rumbo) - az * Math.cos(e.rumbo)) / m;
      if (o.arma === 'una' || o.tipo === 'pesado' || o.tipo === 'resaca') { if (e.guardia || Juego.t < (e.abierta || 0)) Eventos.emite('rompeGuardia', e); e.guardia = 0; e.abierta = Juego.t + e.C.abre; }
      else if (f > 0.15 && Juego.t >= (e.abierta || 0) && (o.tipo === 'embiste' || o.tipo === 'ligero' && (e.guardia = (e.guardia || 0) + 1) % 3 === 0)) {
        e.golpe = 0; e.parado = 1; Eventos.emite('escudo', e, p.x + (e.p.x - p.x) * 0.5, e.p.y + 1.3, p.z + (e.p.z - p.z) * 0.5); return 'para';
      }
    }
    if (e.tipo === 'ancla' && e.levanta > 0) dano *= 1.35;
    if (golpe && dano > 0) {
      Defensa.ventaja = 0;
      Defensa.estilo(o.mar ? 'mar' : o.tipo + (o.arma || ''));
    }
    e.vida -= dano; e.golpe = 0; e.gx = dx; e.gy = dy; e.gz = dz;
    const peso = this.andante(e) ? 0.12 : e.quieto ? 0 : 1; e.v.x += dx * peso; e.v.y += dy * peso; e.v.z += dz * peso;
    const ataca = e.estado === 'avisa' || e.estado === 'ataca' || e.estado === 'carga';
    if (e.tipo !== 'ancla' && !e.quieto && !ataca && !(e.tipo === 'cizalla' && e.estado === 'caida')) { e.aturde = Math.max(e.aturde, 0.45); if (e.estado !== 'anda') { e.estado = 'anda'; e.aviso = 0; } e.t = 0; e.sig = Math.max(e.sig, 0.9); }
    const puntua = !e.quieto && !e.practica;
    if (puntua && dano > 0) Habilidades.racha++;
    if (e.vida <= 0) {
      this.rompe(e, o.silencio ? { silencio: true } : undefined);
      if (puntua) {
        if (!o.silencio) Defensa.ultimo(e);
        if (o.arma) Maestria.suma(o.arma);
        const xp = Experiencia.maquina(e.tipo, Habilidades.racha, o.remate, e.calle ? e.rango : 0);
        if (e.calle) Calle.baja(e, xp);
      }
      return 'rompe';
    }
    if (o.vuelca && !this.grande(e) && !e.jefe) this.escora(e, e.escoraMax);
    else {
      const S = CFG.escora, carga = o.mar ? 0 : o.tipo === 'fuerte' ? S.fuerte : o.tipo === 'pesado' ? S.pesado : o.tipo === 'lanzador' ? S.lanzador : 0;
      this.escora(e, Math.max(carga, o.escora || 0));
    }
    return 'da';
  },
  rompe(e, op) { e.vivo = false; e.aviso = 0; e.tImp = 0; this.rotos++; Eventos.emite('rompe', e, op); },
  // golpe por la espalda a una pequeña (H5.2d, §11.6): se rompe de una vez, sin escudo, sin «impacto» y sin explosión.
  // XP como el remate (× 1,5). Devuelve la XP
  silencio(e) {
    if (!e.vivo) return 0;
    e.vida = 0; e.gx = e.gy = e.gz = 0; e.retenida = false; this.rompe(e, { silencio: true });
    if (e.quieto || e.practica) return 0;
    const xp = Experiencia.maquina(e.tipo, Habilidades.racha, true, e.calle ? e.rango : 0);
    if (e.calle) Calle.baja(e, xp);
    return xp;
  },
  // empieza un aviso: blanco (corta = true, se puede cortar) o rojo; tImp = segundos hasta el impacto, cuando el anillo se cierra
  _avisa(e, corta, tImp, estado = 'avisa') { e.estado = estado; e.t = 0; e.aviso = 0; e.corta = corta; e.tImp = tImp; e.tAn = 0; Eventos.emite('amenaza', e); },
  // corta un aviso blanco: se tambalea 0,8 s y gana 20 de escora
  corta(e) {
    const E = CFG.escora; e.estado = 'anda'; e.aviso = 0; e.tImp = 0; e.t = 0; e.combo = 0; e.aturde = Math.max(e.aturde, E.tambalea); e.sig = Math.max(e.sig, E.tambalea + 0.3); e.brazos = 0;
    Eventos.emite('corta', e); this.escora(e, E.corte);
  },

  // ---- poderes sobre el grupo
  // Golpe de mar (DISENO-SALTO-OLA §4.1): las que están en un arco de «arco» grados hacia «rumbo» y a «radio» m de (x, z), a menos de 5 m
  // de alto; cb(e, ux, uz) con la dirección desde el centro, y devuelve true si dio. Devuelve cuántas
  ondaArco(x, y, z, rumbo, radio, arco, cb) {
    let n = 0; const fx = Math.sin(rumbo), fz = -Math.cos(rumbo), c = Math.cos(arco * RAD / 2);
    for (const e of this.lista) {
      if (!e.vivo) continue;
      const dx = e.p.x - x, dz = e.p.z - z, d = Math.hypot(dx, dz), dy = e.p.y + this.alto(e) - y;
      if (d > radio + e.C.radio || Math.abs(dy) > 5 || d > e.C.radio && (dx * fx + dz * fz) / d < c) continue;
      if (cb(e, d > 1e-3 ? dx / d : fx, d > 1e-3 ? dz / d : fz)) n++;
    }
    return n;
  },
  // tumbada «s» segundos: no ataca y se ve volcada (como en la zozobra, §9.39); las grandes no se tumban
  tumba(e, s) { if (!e.vivo || e.quieto || this.grande(e)) return; e.tumba = Math.max(e.tumba || 0, s); e.estado = 'anda'; e.aviso = 0; e.tImp = 0; e.combo = 0; e.aturde = Math.max(e.aturde, s); },
  onda(x, y, z, radio, dano, fuerza, op) {
    let n = 0;
    for (const e of this.lista) {
      if (!e.vivo) continue;
      const dx = e.p.x - x, dy = e.p.y + this.alto(e) - y, dz = e.p.z - z, d = Math.hypot(dx, dy, dz); if (d > radio + e.C.radio) continue;
      const k = fuerza / Math.max(d, 0.6); const r = this.hiere(e, dano, dx * k, Math.max(4, dy * k + 5), dz * k, op); if (r === 'da' || r === 'rompe') n++;
    }
    return n;
  },
  geiser(x, y, z) {
    const G = CFG.geiserCombate; let n = 0;
    for (const e of this.lista) {
      if (!e.vivo || Math.hypot(e.p.x - x, e.p.z - z) > G.radio + e.C.radio || Math.abs(e.p.y - y) > 14) continue;
      n++; if (e.quieto) { this.hiere(e, G.dano, 0, 0, 0); continue; }
      e.levanta = G.dura; e.desde = e.p.y; e.estado = 'anda'; e.aviso = 0; e.t = 0; this.hiere(e, G.dano, 0, 0, 0, { agua: true });
    }
    return n;
  },
  // mueve una esfera por el mundo y resbala
  _mueve(e, dt, r) {
    let dx = e.v.x * dt, dy = e.v.y * dt, dz = e.v.z * dt; e.toca = false;
    for (let i = 0; i < 2; i++) {
      if (!Mundo.barre(e.p.x, e.p.y - r, e.p.z, dx, dy, dz, r, 2 * r, _eh, false)) { e.p.x += dx; e.p.y += dy; e.p.z += dz; break; }
      const t = Math.max(0, _eh.t - 0.002); e.p.x += dx * t; e.p.y += dy * t; e.p.z += dz * t; e.toca = true; const k = 1 - t, d = (dx * _eh.nx + dy * _eh.ny + dz * _eh.nz) * k;
      dx = dx * k - _eh.nx * d; dy = dy * k - _eh.ny * d; dz = dz * k - _eh.nz * d; const w = e.v.x * _eh.nx + e.v.y * _eh.ny + e.v.z * _eh.nz; if (w < 0) { e.v.x -= _eh.nx * w; e.v.y -= _eh.ny * w; e.v.z -= _eh.nz * w; }
    }
    const s = Mundo.suelo(e.p.x, e.p.z, e.p.y) + r + 0.15; if (e.p.y < s) { e.p.y = s; if (e.v.y < 0) e.v.y = 0; }
    if (Mundo.dentro(e.p.x, e.p.y - r, e.p.z, r, 2 * r) >= 0) { _es.x = e.p.x; _es.y = e.p.y - r; _es.z = e.p.z; Mundo.saca(_es, r, 2 * r); e.p.x = _es.x; e.p.y = _es.y + r; e.p.z = _es.z; }
  },
  // Se separan tanto los comienzos de aviso como los contactos previstos. Una bola
  // sigue ocupando su turno hasta que llega, aunque la Boya haya vuelto a moverse.
  puede(hasta = this.avisoT()) {
    const D = this.dif();
    if (!Combate.enPie() || this.atacando(true) >= (Interiores.fijo ? Math.min(2, D.atacan) : D.atacan)) return false;   // en una sala cerrada, dos a la vez: con tres, el bot caía en el grado 5 de la Nave
    for (const e of this.lista) {
      if (!e.vivo || e.practica) continue;
      if (e.tImp > 0 && (e.tAn < D.turno || Math.abs(e.tImp - e.tAn - hasta) < D.turno)) return false;
      if (e.ataque && e.estado === 'avisa' && e.t < D.turno) return false;
    }
    return true;
  },

  paso(dt) {
    Sigilo.paso(dt);
    const j = Jugador, J = j.p; let k = 0;
    for (let i = 0; i < this.lista.length; i++) {
      const e = this.lista[i]; e.pa.x = e.p.x; e.pa.y = e.p.y; e.pa.z = e.p.z; e.golpe += dt; e.embate += dt; if (e.vivo) this.lista[k++] = e; else continue;
      e.fase += dt; e.parado = Math.max(0, (e.parado || 0) - dt * 3);
      if (e.retenida) continue;
      if (e.sobre) { const m = e.sobre; e.dist = Math.hypot(J.x - e.p.x, J.y - e.p.y, J.z - e.p.z); e.p.x = m.x + m.c * e.sx; e.p.z = m.z + m.s * e.sx; e.p.y = m.y + m.alto; e.rumbo = m.a + PI / 2; e.v.x = m.vx; e.v.z = m.vz; continue; }
      if (e.tImp > 0 && (e.tAn += dt) >= e.tImp) e.tImp = 0;   // el anillo del aviso se cierra en el impacto
      if (e.percibe) {
        e.dist = Math.hypot(J.x-e.p.x,J.y-e.p.y,J.z-e.p.z);
        Sigilo.mira(e,dt);
        if (e.vigia && e.alerta === 'calma') e.rumbo = e.vigia[0] + Math.sin(e.fase * e.vigia[2]) * e.vigia[1];      // vigía: barre con la mirada
        if (e.rompeolas) e.rumbo += 20*RAD*dt;
      }
      if (e.huida) {
        // Una embestida insuficiente no cambia la velocidad de la persecución.
        e.v.x = Math.sign(e.rumbo)*(e.huidaV || CFG.moto.huida);
        e.p.x += e.v.x*dt; if (e.zig) e.p.z = e.z0 + Math.sin(e.fase*1.1 + e.z0)*e.zig;      // la Estampida va haciendo eses
        if (Math.abs(e.p.x)>530) { e.p.x = Math.sign(e.p.x)*530; e.rumbo *= -1; }
        e.dist = Math.hypot(J.x-e.p.x,J.z-e.p.z); continue;
      }
      if (e.quieto && !e.jefe) continue;
      // escora: baja 10/s tras 1,5 s sin recibir; la zozobra dura 2,5 s y luego se endereza con la escora a 0
      if (e.remateFinal) continue;
      e.tEscora += dt; if (e.zozobra > 0) { if ((e.zozobra -= dt) <= 0) { e.zozobra = 0; e.escora = 0; e.sig = Math.max(e.sig, 0.6); Eventos.emite('endereza', e); } } else if (e.tEscora > CFG.escora.espera) e.escora = Math.max(0, e.escora - CFG.escora.baja * dt);
      if (e.quieto) continue;
      const dx = J.x - e.p.x, dy = J.y + 0.9 - e.p.y - this.alto(e), dz = J.z - e.p.z, d = Math.hypot(dx, dy, dz);
      e.dist = d; e.t += dt; e.sig -= dt; e.aturde = Math.max(0, e.aturde - dt); if (e.tumba > 0) e.tumba = Math.max(0, e.tumba - dt);
      if (e.levanta > 0) { this._levantado(e, dt); continue; }
      if (e.lanzada > 0 || e.cae) { this._lanzado(e, dt); continue; }
      if (e.calle && Calle.patrulla(e, dt)) continue;
      if (e.percibe && e.alerta !== 'combate' && !e.zozobra) { this._calma(e,dt); continue; }
      if (e.zozobra > 0 || e.tumba > 0) this._volcada(e, dt); else this['_' + e.tipo](e, dt, dx, dy, dz, d);
      // nunca encima de Vega (H5.2): si se meten en su cuerpo, la máquina se aparta (con sus choques de siempre)
      // El Ancla anda moviendo la posición, no la velocidad: a ella se la aparta directamente (6 m/s), si no se mete en un muro (tras un
      // picado, Vega se quedaba 0,25 s dentro de una: caos del probador, semilla 33)
      const h = Math.hypot(dx, dz), m = e.C.radio + CFG.cuerpo.radio; if (h < m && Math.abs(dy) < 1.2 && e.estado !== 'ataca') {
        if (this.andante(e)) { const k = Math.min(m - h, 6 * dt) / (h || 1), x = e.p.x - (h ? dx : 1) * k, z = e.p.z - (h ? dz : 0) * k; if (Mundo.dentro(x, e.p.y + 0.3, z, 1, 1.6) < 0) { e.p.x = x; e.p.z = z; } }
        else { const f = (m - h) * 12 / (h || 1); e.v.x -= (h ? dx : 1) * f * dt * 4; e.v.z -= (h ? dz : 0) * f * dt * 4; }
      }
    }
    this.lista.length = k;
    this._balas(dt);
  },
  // Ruta propia opcional: puntos {x,y,z,espera,rumbo} en metros, segundos y radianes.
  _calma(e, dt) {
    const p = e.p, q = e.destino, busca = e.alerta === 'busca', calma = e.alerta === 'calma';
    const pie = this.andante(e), raya = e.tipo === 'raya', gira = CFG.sigilo.giro * RAD * dt;
    if ((e.tipo === 'sirena' || e.tipo === 'percebe') && e.alerta !== 'sospecha') { e.rumbo += dt * (busca ? 1.8 : .9); return; }
    let mira = null;
    if (calma && e.ruta?.length) {
      const a = e.ruta[e.tramo];
      q.x = a.x; q.y = a.y ?? e.casa.y; q.z = a.z;
      if (Math.hypot(p.x-q.x,p.z-q.z) < .1) {
        mira = a.rumbo ?? e.rumbo;
        if ((e.esperaRuta += dt) >= (a.espera || 0)) { e.esperaRuta = 0; e.tramo = (e.tramo+1)%e.ruta.length; }
      }
    } else if (calma) {
      Object.assign(q,e.casa);
      if (e.calle) {
        const a = e.calle, eje = a.eje, lateral = eje === 'x' ? 'z' : 'x';
        if (raya) {
          q.y += 2.2;
          q[lateral] += Math.sin(Calle.tiempo) * 1.5;
          q[eje] += Math.cos(Calle.tiempo) * 2;
        } else if (!pie && a.tipo !== 'canal') q.y -= 1;
        if (pie) {
          const s = q[eje] - a[eje] - e.desfase;
          if (e.sentido && (s-e.anterior)*e.sentido < 0 && !e.pausaRuta) e.pausaRuta = 2;
          e.sentido = Math.sign(s-e.anterior) || e.sentido; e.anterior = s;
          if (e.pausaRuta > 0) {
            e.pausaRuta = Math.max(0,e.pausaRuta-dt);
            e.rumbo += Math.cos(e.pausaRuta*PI)*dt*3; e.anda = false; return;
          }
        }
      }
    } else if (busca) {
      Object.assign(q,e.ultimo);
      const tramo = Math.floor(4*(1-e.busca/e.sentidos.busca));
      if (tramo > 0) { const a = e.id + tramo*TAU/3; q.x += 6*Math.sin(a); q.z -= 6*Math.cos(a); }
    } else Object.assign(q,e.punto);
    const dx = q.x-p.x, dz = q.z-p.z, d = Math.hypot(dx,dz);
    if (mira === null && d > .01) mira = Math.atan2(dx,-dz);
    if (mira !== null) {
      if (calma && e.calle && e.tipo === 'boya') mira += 40*RAD*Math.sin(e.fase*PI/2);
      e.rumbo = haciaAngulo(e.rumbo,mira,gira);
    }
    e.cabeceo = tiende(e.cabeceo,raya ? -.2 : 0,.15,dt);
    if (e.tipo === 'sirena' || e.tipo === 'percebe' || e.aturde > 0) return;
    const vel = (pie ? calma && e.calle ? CFG.enemigos.ancla.vel : e.C.vel : raya ? 6 : 5) * (e.alerta === 'sospecha' ? .4 : 1);
    const k = Math.min(1/dt,vel/Math.max(.001,d));
    e.v.x = dx*k; e.v.z = dz*k;
    if (pie) {
      const x = p.x+dt*e.v.x, z = p.z+dt*e.v.z, y = Mundo.alturaBajo(x,z,p.y+.4);
      e.anda = d > .01 && Math.abs(y-p.y) < .4 && Mundo.dentro(x,y+.1,z,.95,2) < 0;
      if (e.anda) { p.x = x; p.z = z; p.y = y; }
    } else {
      const y = calma ? q.y : q.y + (raya ? 5 : 1.8);
      e.v.y = limita((y-p.y)*5,-8,8);
      this._mueve(e,dt,.7);
    }
  },

  // las que no se lanzan hasta zozobrar (H5.2b): las grandes
  lanzable(e) { return e.vivo && !e.quieto && !e.sobre && (!this.grande(e) || e.zozobra > 0) && !(e.levanta > 0); },
  // volcada: no ataca; las que vuelan bajan despacio hasta el suelo o el agua, las de suelo se quedan donde están
  _volcada(e, dt) {
    e.estado = 'anda'; e.aviso = 0; e.tImp = 0; e.brazos = tiende(e.brazos, 0, 0.2, dt);
    if (e.tipo === 'boya' || e.tipo === 'raya') { e.v.x *= 1 - 3 * dt; e.v.z *= 1 - 3 * dt; e.v.y = tiende(e.v.y, -2.5, 0.3, dt); this._mueve(e, dt, e.tipo === 'boya' ? 0.7 : 0.5); }
    else { e.v.x = e.v.y = e.v.z = 0; }
  },
  lanza(e, vy) { if (!e.lanzada && !e.cae) e.desde = e.p.y; e.lanzada = 0.55 + CFG.combo.suspende; e.cae = true; e.v.y = vy; e.estado = 'anda'; e.aviso = 0; },
  _lanzado(e, dt) {
    const g = 30 * (e.v.y <= 0 && e.lanzada > 0 ? CFG.combo.gAire : 1); e.lanzada = Math.max(0, e.lanzada - dt);
    e.v.x *= 1 - 4 * dt; e.v.z *= 1 - 4 * dt; e.p.x += e.v.x * dt * 0.3; e.p.z += e.v.z * dt * 0.3; e.v.y -= g * dt; e.p.y += e.v.y * dt; e.rumbo += dt * 3; e.brazos = 0.5;
    if (e.p.y <= e.desde && e.v.y < 0) { e.p.y = e.desde; e.v.y = 0; e.lanzada = 0; e.cae = false; e.sostenida = 0; e.sig = 1; e.estado = 'anda'; e.aturde = Math.max(e.aturde, 0.5); Eventos.emite('temblor', e, 0.3); }
  },
  _levantado(e, dt) {
    const G = CFG.geiserCombate, u = 1 - e.levanta / G.dura; e.levanta -= dt;
    const h = 4.6 * Math.sin(Math.min(1, u * 1.35) * PI * 0.5) * (u > 0.8 ? (1 - u) / 0.2 : 1), y = e.desde + Math.max(0, h);
    e.v.x *= 1 - 3 * dt; e.v.z *= 1 - 3 * dt; e.v.y = 0; if (e.tipo !== 'ancla') { e.p.x += e.v.x * dt * 0.3; e.p.z += e.v.z * dt * 0.3; } e.p.y = y; e.rumbo += dt * 2.2; e.brazos = 0.5;
    if (e.levanta <= 0) { e.p.y = e.desde; e.sig = 1.1; e.estado = 'anda'; if (e.tipo === 'ancla') { e.estado = 'caida'; e.t = 0; Eventos.emite('temblor', e, 0.5); } }
  },

  // ---- Boya: flota cerca y dispara despacio
  _boya(e, dt, dx, dy, dz, d) {
    const C = e.C, J = Jugador.p, lejos = d > CFG.enemigos.despierta, h = Math.hypot(dx, dz) || 1;
    let qx = e.casa.x, qy = e.casa.y, qz = e.casa.z;
    if (!lejos) {                                           // da vueltas alrededor de Vera, sin salir de la zona
      const a = e.fase * 0.5 * e.lado; qx = J.x + Math.cos(a) * C.cerca; qz = J.z + Math.sin(a) * C.cerca; qy = J.y + C.sube + Math.sin(e.fase * 1.3) * 0.8;
      const cx = qx - e.casa.x, cz = qz - e.casa.z, m = Math.hypot(cx, cz); if (m > e.zona) { qx = e.casa.x + cx / m * e.zona; qz = e.casa.z + cz / m * e.zona; } qy = limita(qy, e.casa.y - 2, e.casa.y + 14);
    }
    const ex = qx - e.p.x, ey = qy - e.p.y, ez = qz - e.p.z, m = Math.hypot(ex, ey, ez) || 1, v = e.estado === 'avisa' ? 1 : Math.min(C.vel, m * 1.6), tau = e.aturde > 0 ? 0.7 : 0.35;
    e.v.x = tiende(e.v.x, e.aturde > 0 ? 0 : ex / m * v, tau, dt); e.v.y = tiende(e.v.y, e.aturde > 0 ? 0 : ey / m * v, tau, dt); e.v.z = tiende(e.v.z, e.aturde > 0 ? 0 : ez / m * v, tau, dt);
    for (const o of this.lista) if (o !== e && o.vivo && o.tipo === 'boya') { const ax = e.p.x - o.p.x, az = e.p.z - o.p.z, q = Math.hypot(ax, az); if (q < 4 && q > 0.01) { e.v.x += ax / q * 14 * dt; e.v.z += az / q * 14 * dt; } }
    this._mueve(e, dt, 0.7); e.rumbo = haciaAngulo(e.rumbo, Math.atan2(dx, -dz), 5 * dt); e.cabeceo = tiende(e.cabeceo, limita(Math.atan2(dy, h), -1, 1), 0.2, dt);
    if (e.estado === 'avisa') {
      e.aviso = Math.min(1, e.t / this.avisoT(e));
      if (e.aviso >= 1) { e.estado = 'anda'; e.aviso = 0; e.sig = C.cada; this.dispara(e); }
    } else if (e.sig <= 0 && e.aturde <= 0 && d < C.dist && this.puede(this.avisoT(e) + d / C.bala) && this.ve(J.x, J.y + 1, J.z, e)) this._avisa(e, true, this.avisoT(e) + d / C.bala);
  },
  dispara(e) {
    const J = Jugador, C = e.C, d = Math.max(1, e.dist), t = Math.min(0.9, d / C.bala) * 0.5, oy = this.alto(e); let x = J.p.x + J.v.x * t - e.p.x, y = J.p.y + 1 + J.v.y * t * 0.4 - e.p.y - oy, z = J.p.z + J.v.z * t - e.p.z; const m = Math.hypot(x, y, z) || 1; x /= m; y /= m; z /= m;
    // La bola nace a un metro del ojo y toca el borde de la caja antes de llegar al centro.
    // Al disparar ya conocemos la distancia real, distinta de la que había al avisar.
    if (e.tImp > 0) e.tImp = e.tAn + Math.max(0, m - 1 - 0.95) / C.bala;
    this.balas.push({ x: e.p.x + x, y: e.p.y + oy + y, z: e.p.z + z, xa: e.p.x + x, ya: e.p.y + oy + y, za: e.p.z + z, vx: x * C.bala, vy: y * C.bala, vz: z * C.bala, t: 0, nuestra: false, de: e, dano: C.dano }); Eventos.emite('dispara', e);
  },
  _balas(dt) {
    const J = Jugador.p, l = this.balas; let k = 0;
    for (let i = 0; i < l.length; i++) {
      const b = l[i];
      // La última baja puede llegar durante este mismo bucle, con una bala devuelta.
      if (b.de?.calle && b.de.calle !== Calle.activo) continue;
      b.xa = b.x; b.ya = b.y; b.za = b.z; b.t += dt; let fuera = b.t > CFG.enemigos.boya.balaVida;
      if (b.nuestra && b.a && b.a.vivo) { const e = b.a, x = e.p.x - b.x, y = e.p.y + this.alto(e) - b.y, z = e.p.z - b.z, m = Math.hypot(x, y, z) || 1, v = CFG.contracorriente.vuelve; b.vx = x / m * v; b.vy = y / m * v; b.vz = z / m * v; if (m < e.C.radio + 0.9) { this.hiere(e, 34, b.vx * 0.2, 4, b.vz * 0.2, { agua: true }); Eventos.emite('impacto', e, 0.8, b.x, b.y, b.z); fuera = true; } }
      else if (!b.nuestra) {                               // corrige un poco el rumbo: se esquiva andando de lado
        const x = J.x - b.x, y = J.y + 1 - b.y, z = J.z - b.z, m = Math.hypot(x, y, z) || 1, v = CFG.enemigos.boya.bala, g = Math.min(1, dt * 0.9); b.vx += (x / m * v - b.vx) * g; b.vy += (y / m * v - b.vy) * g; b.vz += (z / m * v - b.vz) * g;
        if (Math.hypot(x, z) < 0.95 && Math.abs(y) < 1.35) {
          if (b.de.estado === 'anda') b.de.tImp = 0;
          if (Combate.hiere(b.dano, b.x - b.vx, b.z - b.vz, b.de, 'blanco')) {
            b.nuestra = true; b.a = b.de.vivo ? b.de : null; b.t = 0;
            b.vx *= -1; b.vy *= -1; b.vz *= -1;
          } else fuera = true;
        }
      }
      if (!fuera && Mundo.barre(b.x, b.y - 0.2, b.z, b.vx * dt, b.vy * dt, b.vz * dt, 0.2, 0.4, _eh, true)) fuera = true; if (b.y < Mundo.suelo(b.x, b.z, b.y) + 0.2) fuera = true;
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      if (fuera) Eventos.emite('balaFin', b); else l[k++] = b;
    }
    l.length = k;
  },

  // ---- Sirena: no se mueve; cada cuatro segundos, un pulso que deja la Espuma a cero
  _sirena(e, dt, dx, dy, dz, d) {
    const C = e.C, j = Jugador; e.rumbo += (e.estado === 'carga' ? 3.4 : 0.9) * dt * e.lado; e.v.x = e.v.y = e.v.z = 0; e.p.x = e.casa.x; e.p.y = e.casa.y; e.p.z = e.casa.z;
    if (e.estado === 'carga') { e.aviso = Math.min(1, e.t / 0.9); if (e.aviso >= 1) { e.estado = 'anda'; e.aviso = 0; e.sig = C.cada + Misiones.ayuda * 1.5; Eventos.emite('pulso', e); if (d < C.alcance && j.modo !== 'rompiente' && Combate.tEsq > 0.35) { if (j.espuma >= 1) Eventos.emite('sinEspuma', j); j.espuma = 0; if (j.modo === 'ola') { Ola.cierra(j); j.modo = 'aire'; } } } }
    else if (e.sig <= 0 && e.aturde <= 0 && d < 75 && this.puede(C.carga || 0.9)) { e.estado = 'carga'; e.t = 0; e.corta = false; e.tImp = C.carga || 0.9; e.tAn = 0; Eventos.emite('carga', e); }
  },

  // ---- Raya: se coloca delante, apunta y embiste en línea recta
  _raya(e, dt, dx, dy, dz, d) {
    const C = e.C, j = Jugador, J = j.p, b = j.sobre, bx = b ? b.vx : j.v.x * 0.8, bz = b ? b.vz : j.v.z * 0.8, vb = Math.hypot(bx, bz), V = C.vel + (d > 45 ? 14 : 0);
    if (e.estado === 'ataca') {
      const q = this._toca(e, 1.9);
      if (q && !e.dio) { e.dio = true; Combate.hiere(C.dano, e.p.x - e.v.x, e.p.z - e.v.z, e, 'rojo'); }
      const antes = Math.hypot(e.v.x, e.v.y, e.v.z); this._mueve(e, dt, 0.5); e.cabeceo = Math.asin(limita(e.v.y / Math.max(1, antes), -1, 1));
      if (e.toca && antes > 20) { e.estado = 'caida'; e.t = 0; e.sig = 2; Eventos.emite('choca', e); this.hiere(e, 24, -e.v.x * 0.2, 3, -e.v.z * 0.2); return; }
      if (e.t > C.embisteT) { e.estado = 'anda'; e.sig = C.cada; }
      return;
    }
    let qx = e.casa.x, qy = e.casa.y, qz = e.casa.z;
    if (e.estado === 'caida') { e.v.x *= 1 - 2 * dt; e.v.z *= 1 - 2 * dt; e.v.y = Math.max(-9, e.v.y - 14 * dt); this._mueve(e, dt, 0.5); e.cabeceo = -0.3; if (e.t > 1.4) e.estado = 'anda'; return; }
    if (d < 160) {
      if (vb > 8) { const s = e.lado * C.separa, u = bx / vb, w = bz / vb, l = Math.sin(e.fase * 0.9) * 4; qx = J.x + u * s - w * l; qz = J.z + w * s + u * l; qy = J.y + 5 + Math.sin(e.fase * 1.7); }
      else { const a = e.fase * 0.75 * e.lado; qx = J.x + Math.cos(a) * C.separa; qz = J.z + Math.sin(a) * C.separa; qy = J.y + 4.5 + Math.sin(e.fase * 1.7) * 1.2; }
    }
    if (e.estado === 'avisa') {
      e.aviso = Math.min(1, e.t / this.avisoT(e)); e.v.x = tiende(e.v.x, bx - dx / d * 5, 0.12, dt); e.v.y = tiende(e.v.y, 1, 0.12, dt); e.v.z = tiende(e.v.z, bz - dz / d * 5, 0.12, dt); this._mueve(e, dt, 0.5);
      e.rumbo = haciaAngulo(e.rumbo, Math.atan2(dx, -dz), 9 * dt); e.cabeceo = tiende(e.cabeceo, Math.asin(limita(dy / d, -1, 1)), 0.1, dt);
      if (e.aviso >= 1) { const t = d / C.embiste, x = dx + bx * t, y = dy, z = dz + bz * t, m = Math.hypot(x, y, z) || 1, v = C.embiste + vb * 0.35; e.v.x = x / m * v; e.v.y = y / m * v; e.v.z = z / m * v; e.rumbo = Math.atan2(x, -z); e.estado = 'ataca'; e.aviso = 0; e.t = 0; e.dio = false; Eventos.emite('embiste', e); }
      return;
    }
    const ex = qx - e.p.x, ey = qy - e.p.y, ez = qz - e.p.z, m = Math.hypot(ex, ey, ez) || 1, v = Math.min(V, m * 2.2), s = d < 160 ? 1 : 0;
    e.v.x = tiende(e.v.x, ex / m * v + bx * s, e.aturde > 0 ? 0.9 : 0.28, dt); e.v.y = tiende(e.v.y, ey / m * v, 0.28, dt); e.v.z = tiende(e.v.z, ez / m * v + bz * s, e.aturde > 0 ? 0.9 : 0.28, dt);
    this._mueve(e, dt, 0.5); if (e.toca) e.v.y += 60 * dt;
    e.rumbo = haciaAngulo(e.rumbo, d < 60 ? Math.atan2(dx, -dz) : Math.atan2(e.v.x, -e.v.z), 6 * dt); e.cabeceo = tiende(e.cabeceo, 0, 0.3, dt);
    if (e.sig <= 0 && e.aturde <= 0 && d < C.dist && d > 5 && this.puede(this.avisoT(e) + d / C.embiste) && this.ve(J.x, J.y + 1, J.z, e)) this._avisa(e, false, this.avisoT(e) + d / C.embiste);
  },
  // ---- Erizo: rueda por el suelo hasta Vega, se planta (aviso rojo) y estalla en púas; luego queda abierto un momento
  _erizo(e, dt, dx, dy, dz, d) {
    const C = e.C, h = Math.hypot(dx, dz) || 1;
    if (e.estado === 'caida') { e.v.x = e.v.z = 0; e.brazos = tiende(e.brazos, 0, 0.25, dt); if (e.t > C.abierto) { e.estado = 'anda'; e.sig = C.cada; } return; }
    if (e.estado === 'avisa') {
      e.aviso = Math.min(1, e.t / this.avisoT(e)); e.v.x = e.v.z = 0; e.brazos = e.aviso;
      if (e.aviso >= 1) { e.estado = 'caida'; e.t = 0; e.aviso = 0; e.brazos = 1.4; Eventos.emite('temblor', e, 0.7); Eventos.emite('puas', e, C.estalla);
        if (h < C.estalla && Math.abs(Jugador.p.y - e.p.y) < C.altura) Combate.hiere(C.dano, e.p.x, e.p.z, e); }
      return;
    }
    e.brazos = tiende(e.brazos, 0, 0.2, dt); if (d > CFG.enemigos.despierta) return;
    e.rumbo = haciaAngulo(e.rumbo, Math.atan2(dx, -dz), C.giro * RAD * dt * (e.aturde > 0 ? 0.3 : 1));
    const v = h > C.cerca * 0.8 && e.aturde <= 0 ? C.vel * (h < 6 ? 0.6 : 1) : 0, s = Math.sin(e.rumbo), c = -Math.cos(e.rumbo), x = e.p.x + s * v * dt, z = e.p.z + c * v * dt, y = Mundo.alturaBajo(x, z, e.p.y + 0.5);
    if (v > 0 && Math.abs(y - e.p.y) < 0.5 && Math.hypot(x - e.casa.x, z - e.casa.z) < e.zona && Mundo.dentro(x, y + 0.2, z, 0.6, 1) < 0) { e.p.x = x; e.p.z = z; e.p.y = y; e.anda = true; e.rueda = (e.rueda || 0) + v * dt / 0.5; } else e.anda = false;
    if (e.sig <= 0 && e.aturde <= 0 && h < C.cerca && Math.abs(dy) < C.altura && this.puede(this.avisoT(e))) { this.consejo('erizo', 'Erizo', 'Se ha plantado y va a estallar. ¡Apártate!'); this._avisa(e, false, this.avisoT(e)); }
  },
  // ---- Percebe: no se mueve. Se abre, avisa en blanco y suelta una ráfaga; cerrado, la concha lo protege
  _percebe(e, dt, dx, dy, dz, d) {
    const C = e.C, J = Jugador.p; e.v.x = e.v.y = e.v.z = 0;
    if (d < CFG.enemigos.despierta) e.rumbo = haciaAngulo(e.rumbo, Math.atan2(dx, -dz), C.giro * RAD * dt * (e.aturde > 0 ? 0.3 : 1));
    if (e.estado === 'caida') { e.brazos = tiende(e.brazos, e.t > C.abierto - 0.3 ? 0 : 1, 0.12, dt); if (e.t > C.abierto) { e.estado = 'anda'; e.sig = C.cada; } return; }
    if (e.estado === 'ataca') {
      e.brazos = 1;
      if (e.t >= e.tRaf) { this.dispara(e); e.tRaf += C.entre; if (--e.rafaga <= 0) { e.estado = 'caida'; e.t = 0; } }
      return;
    }
    if (e.estado === 'avisa') {
      e.aviso = Math.min(1, e.t / this.avisoT(e)); e.brazos = tiende(e.brazos, 1, 0.12, dt);
      if (e.aviso >= 1) { e.estado = 'ataca'; e.t = 0; e.aviso = 0; e.rafaga = C.rafaga; e.tRaf = 0; }
      return;
    }
    e.brazos = tiende(e.brazos, 0, 0.2, dt);
    if (e.sig <= 0 && e.aturde <= 0 && d < C.dist && this.puede(this.avisoT(e) + d / C.bala) && this.ve(J.x, J.y + 1, J.z, e)) this._avisa(e, true, this.avisoT(e) + d / C.bala);
  },
  _toca(e, r) { const J = Jugador.p; return Math.hypot(J.x - e.p.x, J.z - e.p.z) < r && Math.abs(J.y + 0.9 - e.p.y) < r; },

  // ---- Ancla: escudo delante, turbina detrás, golpe al suelo
  _ancla(e, dt, dx, dy, dz, d) {
    const C = e.C, h = Math.hypot(dx, dz) || 1, E = CFG.enemigos;
    if (e.estado === 'caida') { e.brazos = tiende(e.brazos, 0.15, 0.15, dt); if (e.t > 0.9) { e.estado = 'anda'; e.sig = 0.5; } e.v.x = e.v.z = 0; return; }
    if (e.estado === 'avisa') {
      e.aviso = Math.min(1, e.t / this.avisoT(e)); e.brazos = e.barre ? -0.5 * suave(e.aviso, 0, 0.8) : suave(e.aviso, 0, 0.8); e.v.x = e.v.z = 0;
      if (e.aviso >= 1) {
        e.estado = 'caida'; e.t = 0; e.aviso = 0; e.brazos = e.barre ? 0.5 : -0.25; e.sig = C.cada;
        if (e.barre) { Eventos.emite('barre', e); if (h < C.barrido && dx * Math.sin(e.rumbo) - dz * Math.cos(e.rumbo) > 0.3 * h && Math.abs(Jugador.p.y - e.p.y) < C.altura) Combate.hiere(C.danoBarrido, e.p.x, e.p.z, e, 'blanco'); }
        else { Eventos.emite('temblor', e, 1); if (h < C.golpe && Math.abs(Jugador.p.y - e.p.y) < C.altura) Combate.hiere(C.dano, e.p.x, e.p.z, e); }
      }
      return;
    }
    e.brazos = tiende(e.brazos, 0, 0.2, dt); if (d > E.despierta) return;
    e.rumbo = haciaAngulo(e.rumbo, Math.atan2(dx, -dz), C.giro * RAD * dt * (e.aturde > 0 ? 0.3 : 1));
    const v = h > 3.2 && e.aturde <= 0 ? C.vel : 0, s = Math.sin(e.rumbo), c = -Math.cos(e.rumbo); let x = e.p.x + s * v * dt, z = e.p.z + c * v * dt;
    if (v > 0 && Math.abs(Mundo.alturaBajo(x + s * 1.5, z + c * 1.5, e.p.y + 0.6) - e.casa.y) < 0.5 && Math.hypot(x - e.casa.x, z - e.casa.z) < e.zona && Mundo.dentro(x, e.p.y + 0.3, z, 1, 1.6) < 0) { e.p.x = x; e.p.z = z; e.anda = true; } else e.anda = false;
    if (e.sig <= 0 && e.aturde <= 0 && h < C.dist && Math.abs(dy) < 4.5 && this.puede(this.avisoT(e))) { e.barre = h < C.barrido && dx * Math.sin(e.rumbo) - dz * Math.cos(e.rumbo) > 0.7 * h && (e.vez = (e.vez || 0) + 1) % 2 === 1; this._avisa(e, e.barre, this.avisoT(e)); }
  },

  // ---- Cizalla: duelista sobre dos patas. Se planta a ~2,6 m, ataca en combos de 2 a 4 golpes (tijeretazo blanco o estocada roja)
  _cizalla(e, dt, dx, dy, dz, d) {
    if (e.jardin && Invernadero.poda(e, dt)) return;
    const C = e.C, h = Math.hypot(dx, dz) || 1, E = CFG.enemigos;
    if (e.estado === 'caida') { e.brazos = tiende(e.brazos, 0, 0.12, dt); if (e.t > 0.25) e.estado = 'anda'; return; }
    if (e.estado === 'avisa') {
      e.aviso = Math.min(1, e.t / this.avisoT(e)); e.brazos = e.corta ? -0.6 * suave(e.aviso, 0, 0.8) : 0.5 * suave(e.aviso, 0, 0.8);
      e.rumbo = haciaAngulo(e.rumbo, Math.atan2(dx, -dz), C.giro * 0.5 * RAD * dt);
      if (e.aviso >= 1) this._golpeCizalla(e, dx, dy, dz, h);
      return;
    }
    e.brazos = tiende(e.brazos, 0, 0.2, dt); if (d > E.despierta) return;
    e.rumbo = haciaAngulo(e.rumbo, Math.atan2(dx, -dz), C.giro * RAD * dt * (e.aturde > 0 ? 0.3 : 1));
    const quiere = h > C.dist ? 1 : h < C.alcance - 0.8 ? -0.6 : 0, v = e.aturde > 0 ? 0 : C.vel * quiere, s = Math.sin(e.rumbo), c = -Math.cos(e.rumbo);
    if (v) { const x = e.p.x + s * v * dt, z = e.p.z + c * v * dt, g = Math.sign(v) * 1.2; if (Math.abs(Mundo.alturaBajo(x + s * g, z + c * g, e.p.y + 0.6) - e.casa.y) < 0.5 && Math.hypot(x - e.casa.x, z - e.casa.z) < e.zona && Mundo.dentro(x, e.p.y + 0.3, z, 0.9, 1.8) < 0) { e.p.x = x; e.p.z = z; e.anda = true; } else e.anda = false; } else e.anda = false;
    if (e.sig > 0 || h > C.estocada + 1 || Math.abs(dy) > 3 || e.aturde > 0) return;
    if (!this.puede(this.avisoT(e))) return;
    if (!(e.combo > 0)) { e.nCombo = (e.nCombo || 0) + 1; e.combo = 2 + (e.id + e.nCombo * 2) % 3; }   // 2, 3 o 4 golpes, sin repetir el mismo largo
    e.vez = (e.vez || 0) + 1; e.estocada = e.vez % 3 === 0; this._avisa(e, !e.estocada, this.avisoT(e));
  },
  _golpeCizalla(e, dx, dy, dz, h) {
    const C = e.C, s = Math.sin(e.rumbo), c = -Math.cos(e.rumbo);
    if (e.estocada) { const x = e.p.x + s, z = e.p.z + c; if (Mundo.dentro(x, e.p.y + 0.3, z, 0.9, 1.8) < 0 && Math.abs(Mundo.alturaBajo(x, z, e.p.y + 0.6) - e.casa.y) < 0.5) { e.p.x = x; e.p.z = z; h = Math.hypot(Jugador.p.x - x, Jugador.p.z - z) || 1; dx = Jugador.p.x - x; dz = Jugador.p.z - z; } }
    e.estado = 'caida'; e.t = 0; e.aviso = 0; e.brazos = e.estocada ? -0.2 : 0.7; e.combo = Math.max(0, (e.combo || 1) - 1); e.sig = e.combo > 0 ? C.entre : C.cada;
    Eventos.emite('barre', e); // El pulso con anillos es solo de la Sirena.
    if (h < (e.estocada ? C.estocada : C.alcance) + CFG.cuerpo.radio && dx * s + dz * c > 0.3 * h && Math.abs(dy) < C.altura) Combate.hiere(C.dano, e.p.x, e.p.z, e, e.estocada ? 'rojo' : 'blanco');
  },
};
const _es = { x: 0, y: 0, z: 0 };
