// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · golpes, vida y poderes de combate de Vera. Nada la deja clavada: cada golpe avanza, rebota o relanza.
'use strict';
const p0 = v => v < 0 ? -1 : 1;
const Combate = {
  tGolpe: 9, toque: 0, pulsado: 9, objetivo: null, velLanza: 0, tLanza: 0,
  tEsq: 9, ex: 0, ez: 0, velEsq: 0, perfecta: false,
  tDanio: 99, tGracia: 9, tRem: 9, rem: null, tRomp: 99, nRomp: 0, conOla: false, tLenta: 0, picando: false, esperaGolpe: 0, nEsq: 0, tVentanaEsq: 9, tBloqueo: 9, tAgua: 9, desp: null, quieto: 0, nEsqAire: 0, pasosLenta: 0, atacante: null,

  reinicia() { Defensa.reinicia(); Habilidades.reinicia(); Tiendas.reinicia(); this.tGolpe = this.pulsado = this.tEsq = this.tGracia = this.tRem = this.tAgua = 9; this.tDanio = this.tRomp = 99; this.conOla = false; this.desp = null; this.quieto = 0; if (Camara.toma === this.TOMA) Camara.toma = null; this.toque = 0; this.objetivo = null; this.rem = null; this.tLenta = 0; this.picando = this.perfecta = this.picaArma = false; this.nEsq = this.nEsqAire = this.pasosLenta = 0; this.tVentanaEsq = this.tBloqueo = 9; this.atacante = null; Juego.kMundo = 1; this.esperaGolpe = 0; this.tLanza = 0; Combos.reinicia(); },
  enPie() { return Jugador.vida > 0 && Juego.estado === 'jugando'; },
  invulnerable() { return Juego.escena || Jugador.modo === 'rompiente' || Jugador.modo === 'lanza' && this.conOla || this.tEsq < CFG.contracorriente.dura + 0.05 || this.tGracia < CFG.vida.gracia || !!Combos.remate || !!Combos.silencioso || !!Guion.fase; },
  // enemigos despiertos a menos de 60 m o el jefe: «un combate» para el Faro encendido (H5.5). La cámara, la música y fijar usan enCombate(), más abajo
  hayEnemigos() { for (const e of Enemigos.lista) if (e.vivo && (!e.percibe || e.alerta === 'combate') && !e.quieto && !e.practica && e.dist < 60) return true; return Jefe.activo && Jefe.fase > 0; },
  // ¿salto de combate? Una fijada, una máquina en combate o cualquiera a menos de CFG.saltoCombate.radio m (las de práctica no cuentan)
  // mantener Saltar en pelea saca un golpe (Golpe de mar o Desplome); en el Dique y la Ola Cero, siempre la ola de moverse (DISENO-SALTO-OLA §0)
  olaDePelea() { return this.saltoDeCombate() && !Jefe.activo; },
  saltoDeCombate() { if (Combos.fijada || this.enCombate()) return true; for (const e of Enemigos.lista) if (e.vivo && (!e.percibe || e.alerta === 'combate') && !e.quieto && !e.practica && e.dist < CFG.saltoCombate.radio) return true; return Jefe.activo && Jefe.fase > 0; },

  // Vera recibe un golpe desde (x, z)
  hiere(dano, x, z, e, color) {
    const j = Jugador, V = CFG.vida; if (!this.enPie()) return;
    if (this.tEsq < CFG.contracorriente.dura + 0.05) { this._justa(e); return; }
    if (this.invulnerable()) return;
    if (Defensa.desvia(e, color)) return true;
    const n = dano * Enemigos.factor(e) * Enemigos.dif().dano * Opciones.danio / 100 * [1, 0.65, 0.4][Misiones.ayuda], dx = j.p.x - x, dz = j.p.z - z, m = Math.hypot(dx, dz) || 1;
    if (n > 0) {
      Defensa.olvida(); Defensa.ventaja = 0;
      if (Defensa.ventana) { Defensa.ventana = Defensa.roja = 0; Defensa.expuesta = CFG.defensa.recupera; }
    }
    j.vida = Math.max(0, j.vida - n); this.tDanio = 0; this.tGracia = 0;
    if (j.modo === 'lanza') j.modo = 'aire';
    if (j.modo === 'ola') { Ola.cierra(j); j.modo = 'aire'; }
    if (j.modo === 'suelo') { j.v.x += dx / m * 7; j.v.z += dz / m * 7; } else if (j.modo !== 'pared') { j.v.x = j.v.x * 0.7 + dx / m * 6; j.v.z = j.v.z * 0.7 + dz / m * 6; j.v.y = Math.max(j.v.y, 4); }
    Eventos.emite('herida', n, x, z, e);
    if (j.vida <= 0) Juego.derrota();
  },

  // La regeneración y los tiempos de protección también avanzan al conducir.
  relojes(j, dt) {
    const V = CFG.vida;
    this.tVentanaEsq += dt; this.tBloqueo += dt;
    this.tGolpe += dt; this.tAgua += dt; this.tEsq += dt; this.tDanio += dt; this.tGracia += dt; this.tRem += dt; this.tRomp += dt; this.esperaGolpe -= dt; this.quieto -= dt;
    Habilidades.paso(j, dt);
    if (this.tDanio > V.espera && j.vida < j.vidaMax && j.vida > 0) j.vida = Math.min(j.vidaMax, j.vida + V.recupera * dt);
  },

  // ---- cada paso, antes que el movimiento. Devuelve true si este paso ya está movido.
  paso(j, dt) {
    const G = CFG.golpe; if (j.modo === 'suelo' || j.modo === 'nado' || j.modo === 'pared' || j.modo === 'ola') { this.nEsqAire = 0; j.dobleSalto = false; j.tPlaneo = 0; Combos.relanza = 0; if (j.planea) j.acabaPlaneo(); }   // Solo los impulsos de esquiva se recargan en los cuatro apoyos.
    if (this.pasosLenta > 0 && --this.pasosLenta === 0) { Juego.kMundo = 1; this.tLenta = 0; } else if (this.pasosLenta > 0) this.tLenta = this.pasosLenta * CFG.paso;
    this.relojes(j,dt);
    if (Combos.remate && Combos.pasoRemate(j, dt)) return true;
    if (Combos.silencioso && Combos.pasoSilencio(j, dt)) return true;    // golpe por la espalda: Vega se pega a la máquina (H5.2d)
    if (j.agacha && (Entrada.pulsos.golpe || Entrada.pulsos.fuerte || Entrada.tiene('surtidor')) && !(Entrada.pulsos.golpe && Combos.candidata(j)) && !j.levanta()) {
      Entrada.usa('golpe'); Entrada.usa('fuerte'); Combos.cola = null; Combos.tY = -1;
    }
    if (j.modo === 'lanza' && !this.conOla && j.tPulsado === 0) {
      this.objetivo = null; j.modo = 'aire';
    }
    if (Entrada.usa('esquiva')) { Combos.cancela(); this.quieto = 0; this.esquiva(j); }
    Combos.paso(j, dt);                       // en el suelo, X e Y los lee el lector de combos (combos.js)
    if (Combos.remate || Combos.silencioso && !Combos.silencioso.hecho) return true;
    if (Entrada.usa('golpe')) this.pulsado = 0; else this.pulsado += dt;
    if (Entrada.usa('remolino')) this.remolino(j);
    if (Entrada.usa('rompiente')) this.rompiente(j);
    this._remolino(dt);
    if (this.toque && this.tGolpe > G.encadena) this.toque = 0;
    if (this.pulsado < 0.2 && j.modo !== 'suelo' && this.tGolpe > G.descanso && this.esperaGolpe <= 0 && j.modo !== 'esquiva' && j.modo !== 'lanza' && j.modo !== 'rompiente') this._golpea(j);
    if (j.modo === 'ola') this._embate(j);
    // el Desplome toca suelo o agua; contra la fachada (o si lo corta otra cosa) se queda sin onda y devuelve la Marea
    if (this.desp && (j.modo === 'suelo' || j.modo === 'nado')) { this.picando = false; this._desplome(j); }
    else if (this.desp && j.modo !== 'aire') { if (j.modo === 'pared' && !j.gratis) j.daMarea(CFG.saltoOla.desplome.marea); this.desp = null; this.picando = false; Eventos.emite('desplomeCorta', j); }
    if (this.picando && j.modo === 'suelo') { this.picando = false; this._martillo(j); } else if (j.modo !== 'aire') this.picando = false;
    if (j.modo === 'lanza') { this._lanza(j, dt); return true; }
    if (j.modo === 'esquiva') { this._esquiva(j, dt); return true; }
    if (j.modo === 'rompiente') { this._rompe(j, dt); return true; }
    return false;
  },

  // ---- golpe
  _mira() { const c = Math.cos(Camara.cabeceo); return [Math.sin(Camara.giro) * c, Math.sin(Camara.cabeceo), -Math.cos(Camara.giro) * c]; },
  _golpea(j) {
    const G = CFG.golpe, p = j.p, y = p.y + 0.9, [cx, cy, cz] = this._mira(); this.pulsado = 9;
    if (j.modo === 'suelo') {
      const d = _pt, pide = j.deseo(d), fx = pide ? d.x : cx, fz = pide ? d.z : cz, m = Math.hypot(fx, fz) || 1;
      const cerca = Enemigos.objetivo(p.x, y, p.z, fx / m, 0, fz / m, G.busca, 100) || Enemigos.objetivo(p.x, y, p.z, 0, 0, 0, 3.2, 180);
      if (!cerca) { const e = Enemigos.objetivo(p.x, y, p.z, cx, cy, cz, G.engancha, G.aireAngulo); if (e) { j._despega(); j.v.y = 5; this._engancha(j, e); return; } }
      this._toque(j, cerca, fx / m, fz / m); return;
    }
    const e = Combos.hacia(j) || Enemigos.objetivo(p.x, y, p.z, cx, cy, cz, G.aireDist, G.aireAngulo) || Enemigos.objetivo(p.x, y, p.z, 0, 0, 0, 6.5, 180);
    if (j.modo === 'ola') { if (!e) return; Ola.cierra(j); j.modo = 'aire'; }
    if (j.modo === 'pared') { if (!e) return; j.modo = 'aire'; j.tSinPared = 0; j.v.x += j.nx * 4; j.v.z += j.nz * 4; }
    if (j.modo === 'bruma') { j.modo = 'aire'; Eventos.emite('brumaFin', j); }
    if (e) { this._engancha(j, e); return; }
    this.tGolpe = 0;
    if (Guardado.tiene('martillo') && !j.cSucia && Entrada.tiene('picado') && j.modo !== 'nado') { this.picando = true; j.v.y = Math.min(j.v.y, -34); Eventos.emite('martillo', j); return; }
    this.toque = 0; this.esperaGolpe = G.vacio;
    const gesto = j.modo === 'aire' && Armas.de(0) !== 'patadas' ? { tipo: 'aereo', arma: Armas.de(0), n: 0, hueco: 0, t: Juego.t } : null;
    Eventos.emite('golpe', j, 4, gesto);
  },
  _engancha(j, e) {
    const G = CFG.golpe; this.conOla = false; this.objetivo = e; this.tLanza = 0; this.velLanza = limita(j.vel() + 8, G.velMin, G.velMax); if (e.sobre) this.velLanza = Math.max(this.velLanza, 52); if (j.modo === 'nado') this.velLanza *= CFG.nado.lanza; j.modo = 'lanza'; j.tAire = 0; this.tGolpe = 0; Eventos.emite('lanza', j, e);
  },
  _lanza(j, dt) {
    const G = CFG.golpe, e = this.objetivo, p = j.p, v = j.v; this.tLanza += dt;
    if (!e || !e.vivo || this.tLanza > (this.conOla ? 2.5 : G.dura)) { if (this.conOla) this._sueltaArrolla(j); j.modo = 'aire'; this.objetivo = null; const h = j.velH(); if (h > 34) { v.x *= 34 / h; v.z *= 34 / h; } return; }
    const x = e.p.x - p.x, y = e.p.y + Enemigos.alto(e) - p.y - 0.9, z = e.p.z - p.z, d = Math.hypot(x, y, z) || 1e-3, s = this.velLanza;
    v.x = x / d * s + e.v.x * 0.9; v.y = y / d * s + e.v.y * 0.9; v.z = z / d * s + e.v.z * 0.9; j.rumbo = haciaAngulo(j.rumbo, Math.atan2(x, -z), 20 * dt);
    if (d < e.C.radio + 1.05 + s * dt) { this._impacta(j, e, x / d, y / d, z / d, s); return; }
    const q = j.mueve(dt);
    if (this.conOla) { Ola.a = Math.asin(limita(y / d, -1, 1)); Ola.v = s; this.velLanza = Math.min(58, s + 40 * dt); if (q.pared) { p.y += 22 * dt; } return; }
    if (q.pared && d > 3 && this.tLanza > 0.12) { j.modo = 'aire'; this.objetivo = null; }
  },
  _impacta(j, e, x, y, z, s) {
    // sale por encima, hacia donde iba: contra el escudo del Ancla, cae justo detrás de la máquina
    const G = CFG.golpe, v = j.v, ola = this.conOla, r = Enemigos.hiere(e, G.aire, x * 16, y * 8 + 3, z * 16, ola ? { agua: true, ola: true } : { escora: CFG.escora.aire, tipo: 'enganche' }), h = Math.hypot(x, z) || 1, para = r === 'para', k = e.sobre ? 0 : para ? 9 : limita(s * G.conserva, 11, 30);
    v.x = x / h * k + (e.sobre ? e.v.x : 0); v.z = z / h * k + (e.sobre ? e.v.z : 0); v.y = G.rebote + (para ? 1 : 0);
    if (ola) { this._sueltaArrolla(j); v.x = 24; v.z = p0(j.p.z) * 4; v.y = 19; } else if (e.quieto && !e.sobre) { v.x = -x * 7; v.z = -z * 7; if (e.tipo === 'turbina' || e.tipo === 'cabina') v.x = 15; }            // contra una pieza fija, rebota hacia atrás
    j.modo = 'aire'; j.tAire = 0.1; j.tOla = 0; j.tSalto = 9; j.espuma = j.espumaMax; this.objetivo = null; this.tGolpe = 0; this.toque = 0; this._dio(j, e, r, ola ? 2 : 1);
  },
  _dio(j, e, r, f) { j.daMarea(CFG.golpe.marea); j.sumaRacha('golpe'); Juego.congela = CFG.golpe.pausa * (r === 'rompe' ? 1.6 : 1); Eventos.emite('impacto', e, r === 'para' ? 0.4 : f, (j.p.x + e.p.x * 2) / 3, (j.p.y + 0.9 + (e.p.y + Enemigos.alto(e)) * 2) / 3, (j.p.z + e.p.z * 2) / 3); },
  _toque(j, e, fx, fz) {
    const G = CFG.golpe, i = this.toque % 3, b = j.sobre;
    this.tGolpe = 0; this.toque = (i + 1) % 3; let d = 99;
    if (e) { const x = e.p.x - j.p.x, z = e.p.z - j.p.z; d = Math.hypot(x, z) || 1; fx = x / d; fz = z / d; }
    j.rumbo = Math.atan2(fx, -fz); const v = e ? limita((d - e.C.radio - 0.7) / 0.1, 0, G.avanza * 1.6) : b ? 4 : G.avanza; if (j.velH() < v || e) { j.v.x = fx * v; j.v.z = fz * v; }
    Eventos.emite('golpe', j, i + 1);
    if (e && d < G.alcance + e.C.radio + 1.4) {
      const f = i === 2 ? 1.7 : 1, r = Enemigos.hiere(e, G.suelo[i], fx * 7 * f, i === 2 ? 8 : 2, fz * 7 * f, { tipo: 'ligero', arma: 'patadas', remate: i === 2 }); this._dio(j, e, r, i === 2 ? 1 : 0.55);
      if (i === 2) Enemigos.onda(e.p.x, e.p.y + Enemigos.alto(e), e.p.z, 2.6, 8, 8);
    }
  },
  _martillo(j) { const M = this.picaArma ? { radio: CFG.armas.aire.onda, dano: CFG.armas[Armas.de(1)].fuerte.dano[0] } : CFG.martillo; this.picaArma = false; const n = Enemigos.onda(j.p.x, j.p.y + 0.5, j.p.z, M.radio, M.dano, 12, { agua: true, escora: CFG.escora.caida }); if (n) j.daMarea(6 * n); Eventos.emite('ondazo', j, M.radio, n); },
  // Golpe de mar (DISENO-SALTO-OLA §4.1): con la ola de suelo ya abierta (rumbo puesto), un arco de 120° y 7 m con centro 1,5 m por
  // delante: daño, escora, empujón y 0,9 s tumbadas; las grandes, el 40 % del empujón, sin tumbar y como golpe pesado (la Cizalla
  // pierde la guardia). Gasta la Marea aunque no dé a nadie. Pausa de impacto por pasos, sacudida y descanso; golpea desde los 0,15 s
  golpeMar(j) {
    const fj = Combos.hacia(j, CFG.aereo.fijar.golpeMar); if (fj) j.rumbo = Math.atan2(fj.p.x - j.p.x, -(fj.p.z - j.p.z));
    const S = CFG.saltoOla, M = S.golpeMar, fx = Math.sin(j.rumbo), fz = -Math.cos(j.rumbo);
    if (!j.gratis) j.marea -= M.marea; this.tAgua = 0;
    const n = Enemigos.ondaArco(j.p.x + fx * M.delante, j.p.y, j.p.z + fz * M.delante, j.rumbo, M.radio, M.arco, (e, ux, uz) => {
      const k = Enemigos.grande(e) ? M.grandes : 1, r = Enemigos.hiere(e, M.dano, ux * M.empuja * k, M.levanta * k, uz * M.empuja * k, { tipo: 'pesado', escora: M.escora, mar: true });
      if (r === 'da') Enemigos.tumba(e, M.aturde);
      if (r !== 'da' && r !== 'rompe') return false;
      Eventos.emite('impacto', e, 0.8, e.p.x, e.p.y + Enemigos.alto(e), e.p.z); return true;
    });
    if (n) { j.sumaRacha('golpe'); Juego.congela = Math.min(S.pausaMax, M.pausa + (n >= 3 ? S.pausaGrupo : 0)) * CFG.paso; }
    this.esperaGolpe = Math.max(this.esperaGolpe, M.golpeTras); Camara.golpe(M.sacude);
    Eventos.emite('golpeMar', j, n);
    return n;
  },
  // Desplome (DISENO-SALTO-OLA §4.2): baja a 34 m/s con el 30 % de la velocidad de lado; gasta 15 de Marea al salir
  desplome(j) {
    const D = CFG.saltoOla.desplome; if (!j.gratis) j.marea -= D.marea; this.tAgua = 0;
    j.acabaPlaneo(); j.v.y = D.vy; j.v.x *= D.conserva; j.v.z *= D.conserva; this.picando = true; this.desp = { y0: j.p.y }; Combate.nEsqAire = 0;
    Eventos.emite('desplome', j);
  },
  // al tocar: onda de 5 m + 0,25 por metro caído (tope 9; con Martillo de mar, la del Martillo), tumba a menos de 3 m; Vega, 0,12 s quieta
  _desplome(j) {
    const S = CFG.saltoOla, D = S.desplome, caido = Math.max(0, this.desp.y0 - j.p.y), mart = Guardado.tiene('martillo'); this.desp = null;
    const radio = mart ? CFG.martillo.radio : Math.min(D.radioMax, D.radio + D.porMetro * caido), dano = mart ? CFG.martillo.dano : D.dano;
    const n = Enemigos.ondaArco(j.p.x, j.p.y, j.p.z, 0, radio, 360, (e, ux, uz) => {
      const k = Enemigos.grande(e) ? S.golpeMar.grandes : 1, r = Enemigos.hiere(e, dano, ux * D.empuja * k, 4 * k, uz * D.empuja * k, { tipo: 'pesado', escora: CFG.escora.caida, mar: true });
      if (r === 'da' && Math.hypot(e.p.x - j.p.x, e.p.z - j.p.z) < D.tumba + e.C.radio) Enemigos.tumba(e, D.aturde);
      if (r !== 'da' && r !== 'rompe') return false;
      Eventos.emite('impacto', e, 0.9, e.p.x, e.p.y + Enemigos.alto(e), e.p.z); return true;
    });
    if (n) { j.sumaRacha('golpe'); Juego.congela = Math.min(S.pausaMax, D.pausa + (n >= 3 ? S.pausaGrupo : 0)) * CFG.paso; }
    this.esperaGolpe = Math.max(this.esperaGolpe, D.recupera); this.quieto = D.recupera; j.v.x *= 0.3; j.v.z *= 0.3; Camara.golpe(D.sacude);
    Eventos.emite('desplomeOnda', j, radio, n);
    return n;
  },
  // surfear por encima de una máquina también cuenta
  _embate(j) {
    const G = CFG.golpe; for (const e of Enemigos.lista) {
      if (!e.vivo || e.embate < 0.6 || Math.hypot(e.p.x - j.p.x, e.p.y + Enemigos.alto(e) - j.p.y - 0.7, e.p.z - j.p.z) > G.embateRadio + e.C.radio) continue;
      e.embate = 0; const m = Math.max(1, j.vel()), r = Enemigos.hiere(e, G.embate, j.v.x / m * 14, 7, j.v.z / m * 14, { agua: true }); this._dio(j, e, r, 0.8);
    }
  },
  // al soltar la ola hacia arriba en medio de un grupo (lo llama Ola.suelta)
  salidaOla(j) { const G = CFG.golpe, n = Enemigos.onda(j.p.x, j.p.y + 0.5, j.p.z, G.olaRadio, G.ola, 15, { agua: true }); if (n) { j.daMarea(G.marea * n); j.sumaRacha('golpe'); Juego.congela = G.pausa; Eventos.emite('ondazo', j, G.olaRadio, n); } },

  // la corriente de la turbina coge la ola y la lanza contra «e»
  arrolla(j, e) { this.objetivo = e; this.tLanza = 0; this.velLanza = limita(j.vel(), 30, 50); this.conOla = true; j.modo = 'lanza'; j.tAire = 0; },
  _sueltaArrolla(j) { this.conOla = false; if (Ola.abierta) Ola.cierra(j); },

  // ---- Rompiente: cuatro segundos sobre una ola enorme, sin gastar Espuma
  TOMA: { dist: 12.5, fov: 88, cab: -0.14, lado: 0, baja: 0 },
  sabe() { return Poderes.tiene('rompiente'); },
  precio(j) { return CFG.rompiente.coste * (Guardado.tiene('septima') && j.racha >= Habilidades.ultimaSeptima + 7 ? 0.5 : 1); },
  lista(j) { return !Libre.carrera && (Misiones.regalo || this.sabe() && j.marea >= this.precio(j) - 0.01); },
  rompiente(j) {
    const R = CFG.rompiente; if (Guion.fase || Juego.escena || Libre.carrera || j.modo === 'rompiente' || this.tRomp < R.dura + R.descanso) return; if (!this.lista(j)) { if (this.sabe()) Eventos.emite('sinMarea', j); return; }
    if (!Misiones.regalo && !j.gratis) {
      const coste = this.precio(j); j.marea -= coste;
      if (coste < R.coste) Habilidades.ultimaSeptima = j.racha;
    }
    if (this.conOla) this._sueltaArrolla(j); if (j.modo === 'ola') Ola.cierra(j); if (j.modo === 'bruma') Eventos.emite('brumaFin', j); if (j.modo === 'pared') j.tSinPared = 0;
    const h = j.velH(); j.sobre = null; j.rumbo = OlaCero.parada ? -PI / 2 : h > 12 ? Math.atan2(j.v.x, -j.v.z) : Camara.giro; j.modo = 'rompiente'; this.tRomp = 0; this.nRomp++; this.objetivo = null; Camara.toma = this.TOMA; Eventos.emite('rompiente', j);
  },
  _rompe(j, dt) {
    const R = CFG.rompiente, p = j.p, v = j.v, lado = Entrada.lado(), fin = Jefe.activo && Jefe.fase === 4, cero = OlaCero.parada;
    const a = cero ? -PI / 2 : fin ? Math.atan2(Jefe.x - p.x, p.z) : Camara.giro + lado * 0.9; j.rumbo = haciaAngulo(j.rumbo, a, R.gira * (fin || cero ? 2.5 : 1) * RAD * dt);
    const s = Math.sin(j.rumbo), c = -Math.cos(j.rumbo), k = Math.min(1, 0.4 + this.tRomp * 2), h = Math.max(Mundo.alturaBajo(p.x, p.z, p.y), Mundo.alturaBajo(p.x + s * 9, p.z + c * 9, p.y + 24), Mundo.alturaBajo(p.x + s * 18, p.z + c * 18, p.y + 24)), sube = fin || cero ? 4 : Math.max(0, Math.sin(Camara.cabeceo)) * 26;
    v.x = s * R.vel * k; v.z = c * R.vel * k; v.y = tiende(v.y, limita((h + R.sobre + sube - p.y) * 5, -30, 46), 0.08, dt); Ola.a = Math.atan2(v.y, R.vel); Ola.v = R.vel; Ola.giroLado = 0;
    if (this.tRomp < CFG.nado.rompSube && p.y < CFG.mar.nivel - 0.5 && Mundo.agua(p.x, p.z) !== null) { v.x *= 0.3; v.z *= 0.3; v.y = Math.max(v.y, 14); }   // desde el fondo, primero sube (H5.1)
    // Al trepar por el muro del canal, el empuje extra también tiene que caber bajo la losa.
    const q = j.mueve(dt);
    if (q.pared && j.cabe(j.alto + 34 * dt)) { p.y += 34 * dt; v.y = Math.max(v.y, 30); }
    for (const e of Enemigos.lista) {
      if (!e.vivo || e.romp === this.nRomp) continue; const x = e.p.x - p.x, z = e.p.z - p.z, d = x * s + z * c, l = Math.abs(x * c - z * s); if (d < -6 || d > 9 || l > R.ancho + e.C.radio || Math.abs(e.p.y + Enemigos.alto(e) - p.y - 3) > 11) continue;
      e.romp = this.nRomp; const r = Enemigos.hiere(e, R.dano, s * 22, 12, c * 22, { agua: true, rompiente: true }); if (e.vivo && !e.quieto) e.aturde = 2; j.sumaRacha('golpe'); Eventos.emite('impacto', e, r === 'para' ? 0.4 : 1.2, e.p.x, e.p.y + Enemigos.alto(e), e.p.z);
    }
    if (this.tRomp > R.dura || Entrada.usa('salto') && this.tRomp > 0.3) this.acabaRompiente(j);
  },
  acabaRompiente(j) { if (Camara.toma === this.TOMA) Camara.toma = null; if (j.modo !== 'rompiente') return; j.modo = 'aire'; j.tAire = 0.1; j.tOla = 0; j.tSalto = 9; j.espuma = j.espumaMax; j.v.x *= 0.7; j.v.z *= 0.7; j.v.y = Math.max(j.v.y, 15); Eventos.emite('rompienteFin', j); },

  // ¿hay combate? La fijada si sigue viva y cerca; si no, la más cercana a menos de 25 m que ataca o ha recibido un golpe (H5.2)
  enCombate() {
    const C = CFG.camaraCombate, p = Jugador.p, f = Combos.fijada;
    if (f && f.vivo && Math.hypot(f.p.x - p.x, f.p.z - p.z) < C.suelta) return f;
    let m = null, d0 = C.entra;
    for (const e of Enemigos.lista) {
      if (!e.vivo || e.quieto || e.practica || e.percibe && e.alerta !== 'combate') continue; const d = Math.hypot(e.p.x - p.x, e.p.y - p.y, e.p.z - p.z);
      if (d < d0 && (e.alerta === 'combate' || e.estado === 'avisa' || e.estado === 'ataca' || e.estado === 'carga' || Juego.t - (e.tGolpeado || -99) < 4)) { d0 = d; m = e; }
    }
    return m;
  },

  // ---- Contracorriente
  esquiva(j) {
    Juego.congela = Math.min(Juego.congela, CFG.respuesta.cancelaPausa);   // si el golpe tocó en este mismo paso, la pausa de impacto no la retiene
    const C = CFG.contracorriente, S = CFG.esquiva; if (this.tEsq < C.descanso || Guion.fase || j.modo === 'rompiente' || this.conOla) return;
    // sin coste: 3 seguidas (o las del árbol) en 1,5 s y luego 0,6 s de bloqueo; en el aire, 2 por salto
    // en el aire, 2 gratis por salto y, del tercero en adelante, 10 de Marea cada uno, uno cada 0,42 s (Raül, 2026-12-20, §9.36 opción A)
    if (j.modo === 'aire' && this.nEsqAire >= S.aire) { if (j.marea < C.coste && !j.gratis && !Misiones.regalo) { Eventos.emite('sinMarea', j); return; } if (!j.gratis && !Misiones.regalo) j.marea -= C.coste; this.nEsqAire++; }
    else {
      if (this.tBloqueo < S.bloqueo) return; if (this.tVentanaEsq > S.ventana) { this.nEsq = 0; this.tVentanaEsq = 0; }
      if (++this.nEsq >= HB().esquivasSeguidas) { this.tBloqueo = 0; this.nEsq = 0; this.tVentanaEsq = 9; } if (j.modo === 'aire') this.nEsqAire++;
    }
    const d = _pt; if (!j.deseo(d)) { const h = j.velH(); if (h > 6) { d.x = j.v.x / h; d.z = j.v.z / h; } else { d.x = -Math.sin(Camara.giro); d.z = Math.cos(Camara.giro); } }
    const justo = this._amenaza(j);
    if (j.modo === 'ola') Ola.cierra(j); if (j.modo === 'bruma') Eventos.emite('brumaFin', j);
    if (j.modo === 'pared') { const f = d.x * j.nx + d.z * j.nz; if (f < 0.2) { d.x += j.nx * (0.4 - f); d.z += j.nz * (0.4 - f); const m = Math.hypot(d.x, d.z); d.x /= m; d.z /= m; } j.tSinPared = 0; }
    this.bx = j.sobre ? j.sobre.vx : 0; this.bz = j.sobre ? j.sobre.vz : 0;
    this.ex = d.x; this.ez = d.z; this.velEsq = Math.max(j.velH(), 14); this.suelo = j.modo === 'suelo'; this.yEsq = this.suelo ? 0 : limita(j.v.y, -4, 6); this.agua = j.modo === 'nado';
    if (this.agua) {                                       // en el agua: impulso de 10 m en 3D (C abajo, Espacio arriba, o hacia donde mira la cámara)
      const sv = Entrada.tiene('picado') ? -1 : Entrada.tiene('salto') ? 1 : Nado.buceando(j) ? Math.sin(Camara.cabeceo) : Math.min(0, Math.sin(Camara.cabeceo)), c = Math.sqrt(Math.max(0, 1 - sv * sv)), s = CFG.nado.esquiva / CFG.contracorriente.dura;
      this.ex *= c; this.ez *= c; this.yEsq = sv * s; this.velEsq = CFG.nado.buceo.esprint;
    } j.acabaPlaneo(); j.sobre = null; j.modo = 'esquiva'; this.tEsq = 0; this.objetivo = null; this.perfecta = false; j.tPulsado = 9;
    Eventos.emite('esquiva', j, d.x, d.z); if (justo) this._justa(justo);
  },
  // ¿iba a darle algo ya mismo?
  _amenaza(j) {
    // ventana de la perfecta: la de la dificultad (0,3 s en Marejada); con la ayuda, al menos 0,45
    const T = Math.max(Enemigos.dif().ventana, Opciones.esquivaFacil ? CFG.esquiva.perfecta + 0.15 : 0), p = j.p;
    for (const b of Enemigos.balas) if (!b.nuestra) { const x = p.x - b.x, y = p.y + 0.9 - b.y, z = p.z - b.z, d = Math.hypot(x, y, z), v = Math.hypot(b.vx, b.vy, b.vz), k = (x * b.vx + y * b.vy + z * b.vz) / v; if (k > 0 && d / v < T + 0.05 && Math.sqrt(Math.max(0, d * d - k * k)) < 1.8) return b; }
    const b = Jefe.activo && Jefe.amenaza(); if (b) return b;
    if (EncargosJefe.actual) { const e = EncargosJefe.amenaza(T); if (e) return e; }
    for (const e of Enemigos.lista) {
      if (!e.vivo) continue;
      // la Raya, por tiempo hasta el choque (con «e.dist < 13», la ayuda de esquiva fácil se quedaba en 0,31 s: 13 m a 42 m/s)
      if (e.tipo === 'raya') {
        if (e.estado === 'ataca' && !e.dio) { const x = p.x - e.p.x, y = p.y - e.p.y, z = p.z - e.p.z, d = Math.hypot(x, y, z) || 1, vc = (x * e.v.x + y * e.v.y + z * e.v.z) / d; if (vc > 5 && e.dist / vc < T) return e; }
        else if (e.estado === 'avisa' && (1 - e.aviso) * Enemigos.avisoT(e) + e.dist / e.C.embiste < T) return e;
      }
      if (e.tipo === 'cizalla' && e.estado === 'avisa' && (1 - e.aviso) * Enemigos.avisoT(e) < T && e.dist < (e.estocada ? e.C.estocada : e.C.alcance) + 1.4) return e;
      if (e.tipo === 'ancla' && e.estado === 'avisa' && (1 - e.aviso) * Enemigos.avisoT(e) < T && e.dist < (e.barre ? e.C.barrido : e.C.golpe) + 1) return e;
    }
    return null;
  },
  _justa(a) {
    // la cámara lenta dura 0,8 s; 1,2 s con la opción «lenta larga» o con la habilidad «Tiempo de bajamar» (H5.5)
    if (this.perfecta) return; this.perfecta = true; const S = CFG.esquiva; this.pasosLenta = Math.round((Opciones.lentaLarga ? 1.2 : Guardado.tiene('tiempo') ? CFG.habilidades.lenta : S.lentaDura) / CFG.paso); this.tLenta = this.pasosLenta * CFG.paso; Juego.kMundo = Math.min(Defensa.escala, S.lenta);
    this.atacante = a && a.vivo !== undefined ? a : a && a.de ? a.de : null; Juego.pausaImpacto(CFG.pausaImpacto.perfecta); if (Guardado.tiene('resaca')) Jugador.daMarea(25);
    const p = Jugador.p; for (const b of Enemigos.balas) if (!b.nuestra && Math.hypot(b.x - p.x, b.y - p.y - 0.9, b.z - p.z) < 7) { b.nuestra = true; b.t = 0; b.a = b.de.vivo ? b.de : null; if (!b.a) { b.vx *= -1; b.vy *= -1; b.vz *= -1; } }
    if (this.atacante) Enemigos.escora(this.atacante, CFG.escora.perfecta);
    Defensa.suma(CFG.tiempoBala.perfecta); Defensa.estilo('perfecta', true);
    Jugador.sumaRacha('justa'); Eventos.emite('justa', Jugador, a);
  },
  // al acabar en el suelo: margen del borde para saltar y, con mando y empujando, el esprint (DISENO-AIRE §7)
  _esquiva(j, dt) {
    const C = CFG.contracorriente, v = j.v, s = (this.agua ? CFG.nado.esquiva : C.dist) / C.dura; v.x = this.ex * s + this.bx; v.z = this.ez * s + this.bz; v.y = this.yEsq; j.rumbo = haciaAngulo(j.rumbo, Math.atan2(this.ex, -this.ez), 12 * dt);
    j.mueve(dt);
    if (this.tEsq >= C.dura) { v.x = this.ex * this.velEsq + this.bx; v.z = this.ez * this.velEsq + this.bz; v.y = this.suelo ? 0 : Math.max(this.yEsq, 2); j.modo = 'aire'; j.tAire = 0.1; j.tSalto = 9; if (this.suelo) { j.margen = CFG.saltoOla.coyote; if (CFG.aereo.impulso.esquivaEsprint && Entrada.dispositivo === 'mando' && j.deseo(_pt)) Entrada.l3 = true; } if (this.agua) { v.y = this.yEsq * 0.25; if (j.p.y < CFG.mar.nivel - 0.3) Nado.entra(j, v.y); } }
  },

  // ---- Remolino
  remolino(j) {
    const R = CFG.remolino; if (this.tRem < R.descanso || Guion.fase || j.modo === 'rompiente' || this.conOla) return; if (j.marea < R.coste && !j.gratis) { Eventos.emite('sinMarea', j); return; }
    if (!j.gratis) j.marea -= R.coste; this.tRem = 0;
    const [cx, cy, cz] = this._mira(), r = Guardado.tiene('ojo') ? 18 : R.radio; let n = 0; for (const e of Enemigos.lista) if (e.vivo && !e.quieto && Math.hypot(e.p.x - j.p.x, e.p.y - j.p.y, e.p.z - j.p.z) < r) n++;
    const q = this.rem = { x: j.p.x + (n ? cx * 3.5 : 0), y: j.p.y + 1.2, z: j.p.z + (n ? cz * 3.5 : 0), t: 0, r };
    for (const e of Enemigos.lista) if (e.vivo && Math.hypot(e.p.x - q.x, e.p.y - q.y, e.p.z - q.z) < r) Enemigos.hiere(e, R.dano, 0, 0, 0, { agua: true });
    if (!(n && j.modo === 'suelo')) {                        // moverse: toda la velocidad, hacia donde mira
      if (j.modo === 'ola') Ola.cierra(j); if (j.modo === 'pared') j.tSinPared = 0; if (j.modo === 'bruma') Eventos.emite('brumaFin', j);
      const v = Math.min(CFG.aire.velMax, Math.max(R.min, j.vel() + R.suma)); let y = cy; if (j.modo === 'suelo') { j._despega(); y = Math.max(0.3, cy); }
      const m = Math.hypot(cx, y, cz) || 1; j.v.x = cx / m * v; j.v.y = y / m * v; j.v.z = cz / m * v; j.modo = 'aire'; j.tAire = 0.1; j.tOla = 0; j.tSalto = 9;
    }
    Eventos.emite('remolino', j, q, n);
  },
  _remolino(dt) {
    const q = this.rem; if (!q) return; q.t += dt; if (q.t > CFG.remolino.dura) { this.rem = null; return; }
    for (const e of Enemigos.lista) {
      if (!e.vivo || e.quieto) continue; const x = q.x - e.p.x, y = q.y + (e.tipo === 'ancla' ? -1 : 1) - e.p.y, z = q.z - e.p.z, d = Math.hypot(x, y, z) || 1; if (d > q.r) continue;
      e.aturde = Math.max(e.aturde, 0.25); if (e.tipo === 'ancla') { e.rumbo += 5 * dt; continue; }
      if (e.estado !== 'anda') { e.estado = 'anda'; e.aviso = 0; e.sig = Math.max(e.sig, 0.8); }
      const f = Math.min(26, 6 + d * 3), g = 9; e.v.x = tiende(e.v.x, x / d * f - z / d * g, 0.08, dt); e.v.y = tiende(e.v.y, y / d * f, 0.08, dt); e.v.z = tiende(e.v.z, z / d * f + x / d * g, 0.08, dt);
    }
  },
};

// El desvío se resuelve en el contacto real, también si la bola lleva tiempo en vuelo.
// Todos los contadores usan pasos de Vega. La lenta de la perfecta conserva su contraataque propio.
const Defensa = {
  carga: 0, bala: 0, escala: 1, ventana: 0, roja: 0, expuesta: 0, ventaja: 0,
  puntos: 0, grado: 0, ultima: '', anterior: '', instante: -99, cierre: 0, premio: 0,
  reinicia() { this.carga = 0; this.corta(); },
  corta() {
    if (this.bala) Eventos.emite('tiempoBalaFin');
    this.bala = this.ventana = this.roja = this.expuesta = this.ventaja = 0;
    this.escala = 1; this.olvida();
  },
  olvida() {
    this.puntos = this.grado = this.cierre = this.premio = 0;
    this.ultima = this.anterior = ''; this.instante = -99;
  },
  // Antes de mover a Vega. Un toque abre las dos ventanas una sola vez.
  paso(j) {
    const D = CFG.defensa, T = CFG.tiempoBala;
    const desvia = Entrada.usa('desvio'), activa = Entrada.usa('tiempoBala');
    if (!Combate.enPie() || Guion.fase || Juego.escena || Libre.carrera || j.modo === 'moto') {
      this.corta(); return;
    }
    if (this.cierre > 0 && --this.cierre === 0) this.olvida();
    if (this.ultima && Juego.t - this.instante > CFG.estilo.olvido) this.olvida();
    if (this.ventaja > 0) this.ventaja--;
    if (this.expuesta > 0) this.expuesta--;
    if (this.roja > 0) this.roja--;
    if (this.ventana > 0 && --this.ventana === 0) this.expuesta = D.recupera;
    if (this.bala > 0 && --this.bala === 0) Eventos.emite('tiempoBalaFin');
    if (activa && !this.bala && !RuedaArmas.abierta) {
      if (this.carga === 100) { this.carga = 0; this.bala = T.pasos; Eventos.emite('tiempoBala', true); }
      else Eventos.emite('avisa', 'Tiempo bala · ' + this.carga + ' %', 'Encadena golpes, desvía o esquiva en el último instante.');
    }
    if (desvia && !this.ventana && !this.expuesta && !Combos.silencioso && !Combos.remate && !RuedaArmas.abierta &&
        (j.modo === 'suelo' || j.modo === 'aire' || j.modo === 'nado' || j.modo === 'pared')) {
      const dif = Enemigos.dif();
      this.ventana = dif.blanca; this.roja = dif.roja;
      Combos.cancela(); Combate.pulsado = 9;
    }
    if (this.ventana || this.expuesta) Entrada.usa('esquiva');
    if (this.ventana) { Entrada.usa('golpe'); Entrada.usa('fuerte'); }
  },
  // Tras el lector de combos ya sabemos si se está disparando, incluso en modo de una pulsación.
  // El tiempo bala ya no va aquí: frena el juego entero, Vega incluida (Juego.kBala, en Juego.fotograma). Esta escala es
  // solo la del mundo frente a Vega: la puntería aérea del Surtidor (fuera del tiempo bala).
  mundo(j) {
    const T = CFG.tiempoBala, antes = this.escala;
    this.escala = !this.bala && j.modo === 'aire' && Combos.surtidor && Combos.tFlota <= CFG.surtidor.flota && Combate.enPie() && !Guion.fase && !Juego.escena && !Libre.carrera ? T.apunta : 1;
    Juego.kMundo = Math.min(this.escala, Combate.pasosLenta > 0 ? CFG.esquiva.lenta : 1);
    if (antes === 1 && this.escala < 1) Eventos.emite('tiempoBala', false);
  },
  desvia(e, color) {
    if (!e || !(color === 'blanco' ? this.ventana : color === 'rojo' && this.roja)) return false;
    const D = CFG.defensa;
    this.ventana = this.roja = 0; this.ventaja = D.ventaja;
    if (e.vivo) {
      e.estado = 'anda'; e.t = e.tImp = e.aviso = e.brazos = e.combo = 0;
      e.golpe = 0; e.aturde = Math.max(e.aturde, D.abierta); e.sig = Math.max(e.sig, D.abierta);
      e.abierta = Math.max(e.abierta || 0, Juego.t + D.abierta);
      e.v.x = e.v.y = e.v.z = 0;
      Enemigos.escora(e, D.escora);
    }
    Juego.pausaImpacto(D.pausa);
    this.suma(CFG.tiempoBala.desvio); this.estilo('desvio', true);
    Eventos.emite('desvio', e); return true;
  },
  suma(n) {
    if (!Poderes.tiene('tiempoBala')) return;
    const antes = this.carga;
    this.carga = Math.min(100, antes + n);
    if (antes < 100 && this.carga === 100) Eventos.emite('balaLista');
  },
  estilo(tipo, defensa = false) {
    // Un barrido cuenta una vez aunque toque a todo el grupo.
    const S = CFG.estilo, t = Juego.t;
    if (this.instante === t) return;
    if (this.cierre || t - this.instante > S.olvido) this.olvida();
    if (!defensa && t - this.instante <= S.enlace) this.suma(CFG.tiempoBala.combo);
    if (tipo !== this.ultima) {
      this.puntos += tipo === this.anterior ? 1 : 2;
      this.anterior = this.ultima; this.ultima = tipo;
    }
    this.instante = t;
    while (this.grado < 3 && this.puntos >= S.grados[this.grado + 1]) this.grado++;
  },
  ultimo(e) {
    if (Enemigos.vivos(true) || EncargosJefe.actual || Jefe.activo || Jugador.modo === 'moto') return;
    this.cierre = CFG.estilo.cierre;
    this.premio = Poderes.tiene('tiempoBala') ? Math.min(100 - this.carga, CFG.estilo.premio[this.grado]) : 0;
    this.suma(this.premio);
    Eventos.emite('ultimoGolpe', e, this.grado, this.premio);
  },
};
