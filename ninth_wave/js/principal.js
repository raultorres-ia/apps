// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · arranque, reloj y bucle. Simulación a 1/120 s; el dibujo interpola entre los dos últimos pasos.
'use strict';
const ENCUADRES = {
  menu: { x: 634.5, y: 182.6, z: 0.73, mx: 536.1, my: 173.9, mz: 16, fov: 40 },
  creditos: { x: 619.5, y: 182.4, z: 4.6, mx: 690, my: 174, mz: -26, fov: 46 },
};
const Juego = {
  t: 0, resto: 0, alfa: 1, estado: 'carga', escala: 1, escalaDestino: 1, congela: 0, kMundo: 1, kBala: 1, tFunde: 0, aOrbita: 0, escena: false, saltaEscena: false, msSim: 0, _ms: 0, _n: 0, pruebas: false, semilla: 0,

  lenta(k) { this.escalaDestino = k; },
  simula(dt) {
    this.t += dt;
    if (this.estado === 'jugando') Guardado.partida.reloj++;
    Entrada.paso(dt); Defensa.paso(Jugador);
    if (this.estado === 'jugando') { Tiendas.paso(dt); if (this.estado !== 'jugando') return; }
    if (!Interiores.fijo) { Vida.paso(dt, 1); Guion.paso(dt); }
    if (this.estado === 'jugando' && !this.escena && !Guion.fase && Jugador.modo !== 'moto' && Armas.tiene('sargazo')) Sargazo.paso(dt);
    if (Libre.estado === 'cuenta') Object.assign(Jugador.pa, Jugador.p); else Jugador.paso(dt);       // salida de carrera: quieta hasta «¡Ya!»
    Defensa.mundo(Jugador);
    // Las fases y los premios de fin de encuentro esperan al último plano.
    if (Combos.remate) { Enemigos.paso(dt * this.kMundo); return; }
    if (Interiores.fijo) { Enemigos.paso(dt * this.kMundo); Interiores.paso(dt); return; }
    if (Jefe.activo) Jefe.paso(dt * Defensa.escala);
    Campanas.paso(dt); Jardines.paso(dt); Aguja.paso(dt); OlaCero.paso(dt);
    Enemigos.paso(dt * this.kMundo); Escenas.paso(dt);
    if (!Guion.fase) { if (!Libre.carrera) Misiones.paso(dt); Libre.paso(dt); }
    Calle.paso(dt); this._perlas(); Interiores.paso(dt);
  },
  _perlas() {
    const p = Jugador.p, l = Ciudad.perlas, R = CFG.perlas.recoge * CFG.perlas.recoge, w = Combate.rem && Nado.enAgua(Jugador) ? Combate.rem : null;   // el remolino en el agua también atrae perlas
    for (let i = 0; i < l.length; i++) {
      const q = l[i]; if (q.cogida) continue;
      const dx = q.x - p.x, dy = q.y - p.y - 0.9, dz = q.z - p.z;
      if (dx * dx + dy * dy + dz * dz < R || w && Math.hypot(q.x - w.x, q.y - w.y, q.z - w.z) < w.r) { q.cogida = true; Guardado.partida.perlas.push(i); Experiencia.gana(CFG.experiencia.perla, 'perla'); Eventos.emite('perla', q, Guardado.partida.perlas.length); }
    }
  },
  fotograma(dt) {
    const t0 = performance.now();
    Mando.lee(dt);
    if (Entrada.usa('equipo')) Equipo.abre();
    if (Entrada.usa('habilidades')) Interfaz.habilidades();   // también si se asigna al ratón
    if (Entrada.usa('vista')) Interfaz.cambiaVista();
    if (this.estado === 'derrota' && (this.tFunde -= dt) <= 0) this._reintenta();
    // la esquiva o el salto cortan la pausa de impacto (combate que responde: docs/medidas-respuesta-combate.md)
    if (this.congela > 0 && (Entrada.pulsos.esquiva || Entrada.pulsos.desvio || Entrada.pulsos.salto)) this.congela = Math.min(this.congela, CFG.respuesta.cancelaPausa);
    const kRemate = Combos.lentaRemate();
    const congelado = this.congela > 0 && this.estado === 'jugando'; if (congelado) this.congela -= dt;             // pausa de impacto: se para el mundo, no la mirada
    if (this.estado === 'jugando' || this.estado === 'menu' || this.estado === 'superada' || this.estado === 'creditos') {
      // la esquiva perfecta ya no frena el juego entero: frena a las máquinas (kMundo, en Combate.paso); Vega va igual
      const pide = this.escalaDestino; this.escala = haciaValor(this.escala, pide, dt * (pide < this.escala ? 6 : 2.5));
      // tiempo bala (Raül, 2026-12-22: «que Vega también se ralentice»): todo el juego a la misma escala, Vega incluida. La
      // entrada se lee en cada fotograma y las pulsaciones esperan al paso siguiente, así que responde al momento.
      const kb = Defensa.bala && this.estado === 'jugando' ? CFG.tiempoBala.escala : 1; this.kBala = haciaValor(this.kBala, kb, dt * (kb < this.kBala ? 8 : 4));
      const d = congelado ? 0 : dt * (RuedaArmas.abierta ? CFG.h56.escala : this.escala * Math.min(this.kBala, kRemate)), P = CFG.paso;
      this.resto += d;
      let n = 0;
      while (this.resto >= P - 1e-9 && n < CFG.subpasosMax) { this.simula(P); this.resto -= P; n++; }
      if (this.resto > P) this.resto = 0;
      this.alfa = limita(this.resto / P, 0, 1);
      if (this.estado === 'superada') this._orbita(dt);
      Camara.actualiza(Math.max(d, 1e-5), Jugador, this.alfa);
      if (!Interiores.fijo) Vida.fotograma(d * Defensa.escala);
    }
    this._ms += performance.now() - t0; if (++this._n === 60) { this.msSim = this._ms / 60; this._ms = this._n = 0; }
    Efectos.fotograma(this.estado === 'pausa' || this.estado === 'resultado' || congelado ? 0 : dt * (RuedaArmas.abierta ? CFG.h56.escala : this.escala * Math.min(this.kBala, kRemate)), dt);
    Interfaz.fotograma(dt); Equipo.fotograma(dt); Foto.fotograma(dt);
    Sonido.fotograma(dt);
  },
  reinicia(semilla) {                            // solo pruebas: todo desde cero
    Interiores.reinicia();
    if (semilla !== undefined && semilla !== this.semilla) { this.semilla = semilla; Ciudad.genera(semilla); }
    Sigilo.reinicia(); Calle.reinicia(); if (window.PRUEBA) window.PRUEBA.conCalle = false;
    Vida.empieza(this.semilla); Guardado.partida = Guardado.nueva(); Guardado.partida.progresiva = false; Guardado.aplica(); Moto.reinicia(); this.congela = this.tFunde = 0; this.kMundo = this.kBala = 1; Interfaz.limpia(); Misiones.para(); Misiones.cierre = null; Libre.reinicia(); for (const a of Ciudad.mareografos) a.luz = a.carga = 0; Entrada.suelta(); this.t = this.resto = 0; this.escala = this.escalaDestino = 1; this.estado = 'jugando'; Guion.fase = null; Jugador.ataCamara = false; Efectos.limpia();
    Camara.plano = null; Camara.mezclaPlano = 0; Camara.baja = 0; Camara.toma = Camara.ultima = Camara.vt = null; Camara.kToma = 0; Camara.kCombate = 0; Camara.tCombate = 9; Camara.ob = null; Escenas.reinicia(); Camara.sacude = 0; Camara.fovJuego = 0; Camara.libre = 1; Jugador.nPaso = 0; Entrada.sinRaton = 99; Ola.fuerza = 1; for (const q of Ciudad.perlas) q.cogida = false; Guardado.partida.perlas = []; Misiones.para();
    const s = Ciudad.sitios.tano; Jugador.reinicia(s.x + 6, s.y + 0.1, s.z + 6); Camara.coloca(Jugador, -PI / 2);
    Camara.x = Jugador.p.x; Camara.z = Jugador.p.z; Vida.tPeatones = 0; Vida.r = azar(this.semilla * 31 + 11); Vida._reparte(true); Vera.reinicia(); AguaVista.reinicia();
  },
  // ---- pantallas
  derrota() {
    if (this.estado !== 'jugando' || this.escena) return; this.estado = 'derrota'; this.pideMoto = false; if (!Interiores.fijo) Misiones.cae(); this.tFunde = CFG.derrota.funde; Entrada.suelta(); Entrada.bloqueada = true; this.congela = 0; Defensa.corta(); Combate.pasosLenta = Combate.tLenta = 0; this.kMundo = 1; this.escala = this.escalaDestino = 1; Eventos.emite('pantalla', 'derrota');
  },
  _reintenta() { this.estado = 'jugando'; Entrada.suelta(); Entrada.bloqueada = false; Misiones.reintenta(); if (this.pideMoto) Moto.tPide = CFG.moto.llamada.guarda; Eventos.emite('pantalla', 'juego'); },   // quien pide la moto mientras cae no tiene que repetirlo
  coloca(x, y, z, rumbo) { Moto.deja(); Jugador.reinicia(x, y, z, rumbo); Jugador.ataCamara = false; Camara.plano = null; Camara.mezclaPlano = 0; Camara.coloca(Jugador, rumbo); },
  // misión superada: la cámara da la vuelta a Vera mientras cambia la hora
  // pausa de impacto en pasos de simulación: se queda la mayor (no se suman)
  pausaImpacto(pasos) { this.congela = Math.max(this.congela, pasos * CFG.paso); },
  supera(M, T, racha) { this.ultimaM = M; this.estado = 'superada'; this.aOrbita = Camara.giro + 2.4; this.congela = 0; Defensa.corta(); Combate.pasosLenta = Combate.tLenta = 0; this.kMundo = 1; Entrada.suelta(); Entrada.bloqueada = true; Camara.fija(this._planoOrbita(), 1.4); this.lenta(0.5); Eventos.emite('pantalla', 'superada'); Eventos.emite('superada', M, T, racha); },
  _planoOrbita() { const p = Jugador.p, a = this.aOrbita, s = Math.sin(a), c = -Math.cos(a), D = Interiores.fijo ? Interiores.radioLibre(p, -s, -c, 7.5) : 7.5; return { x: p.x - s * D, y: p.y + 2.4, z: p.z - c * D, mx: p.x + c * 2.6, my: p.y + 1.5, mz: p.z - s * 2.6, fov: 48 }; },
  _orbita(dt) { if (!Opciones.movimientoReducido) this.aOrbita += 8 * RAD * dt; if (Camara.plano) Object.assign(Camara.plano, this._planoOrbita()); },
  trasSuperar() {
    if (this.estado !== 'superada') return; this.estado = 'jugando'; this.lenta(1); Camara.suelta(0.8); Entrada.suelta(); Entrada.bloqueada = false; Eventos.emite('pantalla', 'juego');
    const c = Misiones.cierre; Misiones.cierre = null; if (c) for (const [q, t] of c) Eventos.emite('radio', q, t); Misiones.sigue(); Libre.anuncia();
    const M = this.ultimaM; this.ultimaM = null; Escenas.trasSuperar(M);
  },
  // fin de una carrera: el mundo se para debajo del resultado
  resultado(q) { this.estado = 'resultado'; this.resto = this.congela = 0; Defensa.corta(); Combate.pasosLenta = Combate.tLenta = 0; this.kMundo = 1; this.escala = this.escalaDestino = 1; Entrada.suelta(); Entrada.bloqueada = true; Eventos.emite('carreraFin', q); Eventos.emite('pantalla', 'carrera-fin'); },
  trasCarrera(repite) { if (this.estado !== 'resultado') return; this._juega(); if (repite) Libre.empieza(Libre.final.c); },
  // fin de la historia: amanece en la galería del faro, con el mar en movimiento y los créditos
  creditos() {
    this.estado = 'creditos'; this.congela = 0; Defensa.corta(); Combate.pasosLenta = Combate.tLenta = 0; this.kMundo = 1; this.escalaDestino = 1; Entrada.suelta(); Entrada.bloqueada = true; if (Cielo.id !== 7) Cielo.hora(7, 0);
    this.coloca(628.1, 180, 0, PI / 2); Jugador.modo = 'suelo'; this.apuntaLugar(); Jugador.ataCamara = true; Camara.fija(Object.assign({}, ENCUADRES.creditos), 0); Eventos.emite('pantalla', 'creditos');
  },
  trasCreditos() {
    if (this.estado !== 'creditos') return; this.estado = 'jugando'; this.lenta(1); Jugador.ataCamara = false; Camara.giro = -PI / 2; Camara.suelta(1.2); Entrada.suelta(); Entrada.bloqueada = false; Eventos.emite('pantalla', 'juego'); Misiones.sigue(); this.apuntaLugar();
  },
  alMenu() {
    if (Guion.fase && this.anterior) {
      Guardado.partida = this.anterior; Guardado.aplica(); Libre.reinicia();
      Ciudad.perlas.forEach((q, i) => { q.cogida = Guardado.partida.perlas.includes(i); });
    }
    this.anterior = null;
    if (Interiores.fijo) Interiores.reinicia(); this.estado = 'menu'; this.congela = 0; Defensa.corta(); Combate.pasosLenta = Combate.tLenta = 0; this.kMundo = 1; this.escala = this.escalaDestino = 1; Misiones.para(); this._limpiaPartida(); Entrada.suelta(); Entrada.bloqueada = true; Guion.menu(); Eventos.emite('pantalla', 'menu'); },
  nueva() { this.anterior = Guardado.partida; Guardado.partida = Guardado.nueva(); Guardado.aplica(); Libre.reinicia(); this._limpiaPartida(); Cielo.hora(0, 0); for (const q of Ciudad.perlas) q.cogida = false; this._juega(); Guion.empieza(); },
  // lo de la partida que solo ponía a cero Juego.reinicia (que solo usan las pruebas): al salir al menú y al empezar otra. Sin esto,
  // la escena de Bajamar seguía en la partida nueva y regalaba el arma a los 4 s, y al salir en plena secuencia inicial la
  // cámara se quedaba con el encuadre del guion (toma, baja) al continuar
  _limpiaPartida() {
    Defensa.reinicia(); Combos.reinicia();
    Sigilo.reinicia(); Interiores.reinicia(); Calle.reinicia(); Vida.reiniciaAmbiente(); Moto.reinicia(); Escenas.reinicia(); Misiones.cierre = null; this.ultimaM = null;
    Camara.toma = Camara.vt = null; Camara.kToma = 0; Camara.baja = 0; Camara.kCombate = 0; Camara.tCombate = 9; Camara.ob = null; Camara.sacude = 0;
  },
  _juega() { this.estado = 'jugando'; Entrada.suelta(); Entrada.bloqueada = false; Eventos.emite('pantalla', 'juego'); },
  continua() {
    // las armas que da lo hecho y no llegaron (se salió al menú en plena escena de entrega): como al recargar
    Armas.valida(Guardado.partida, Guardado.partida); Interiores.reinicia(); Moto.reinicia();
    const l = Guardado.partida.lugar, s = Ciudad.sitios.tano; this._juega();
    Jugador.reinicia(l ? l.x : s.x + 6, (l ? l.y : s.y) + 0.05, l ? l.z : s.z + 6, l ? l.rumbo : -PI / 2);
    Jugador.ataCamara = false; Camara.plano = null; Camara.mezclaPlano = 0; Camara.coloca(Jugador, Jugador.rumbo);
    const p = Guardado.partida; Cielo.hora(p.hora, 0);
    if (!p.mision) {
      Misiones.sigue();
      if (p.moto?.aBordo && Moto.acuatica) {
        // El último punto seguro a pie se queda en tierra.
        Object.assign(Jugador.p,Moto.p); Object.assign(Jugador.pa,Moto.p);
        Jugador.rumbo = Moto.rumbo;
        if (!Moto.sube()) Nado.entra(Jugador,0);
        Camara.coloca(Jugador,Jugador.rumbo);
      }
      return;
    }
    Misiones.empieza(p.mision, p.fase); if (MISIONES[p.mision].fases[p.fase].desde) Misiones.reintenta();
  },
  pausa(si) {
    if (si && this.estado === 'jugando') { this.estado = 'pausa'; Entrada.suelta(); Entrada.bloqueada = true; this.apuntaLugar(); Eventos.emite('pantalla', 'pausa'); }
    else if (!si && this.estado === 'pausa') { this.estado = 'jugando'; Entrada.suelta(); Entrada.bloqueada = false; Eventos.emite('pantalla', 'juego'); }
  },
  // desde la pausa, en plena carrera
  repiteCarrera() { if (!Libre.carrera) return; Libre.empieza(Libre.carrera); this.pausa(false); },
  saleCarrera() { if (!Libre.carrera) return; Libre.abandona(); this.pausa(false); },
  reaparece() { if (Guion.fase) Guion.termina(true); else Misiones.reintenta(); this.pausa(false); },
  apuntaLugar() { if (!Guion.fase) { Guardado.partida.lugar = Interiores.fijo ? Interiores.lugarFuera(Interiores.actual.id) : Object.assign({}, Jugador.segura); return Guardado.guarda(); } return false; },
  encuadre(nombre) {
    const s = typeof nombre === 'string' ? ENCUADRES[nombre] : nombre;
    if (!s) { Camara.plano = null; Camara.mezclaPlano = 0; return; }
    Camara.fija(Object.assign({}, s), 0); Camara.actualiza(1 / 600, Jugador, 1);
  },

  // Arranque. En el juego de verdad va por pasos, con la pantalla de carga (Carga, en index.html) delante; con ?prueba=1 y sin
  // navegador (logica_jsc.py), todo seguido
  empieza() {
    const modo = new URLSearchParams(location.search).get('prueba'), carga = typeof Carga !== 'undefined' && modo !== '1' ? Carga : null, pasos = this._monta(modo, !!carga);
    if (carga) { this._porPasos(pasos, carga); return; }
    while (!pasos.next().done);
    if (typeof Carga !== 'undefined') Carga.acaba(true);
  },
  async _porPasos(pasos, carga) {
    try { for (let r = pasos.next(); !r.done && !carga.rota; r = pasos.next()) { carga.paso(r.value); await carga.respira(); } }
    catch (e) { console.error(e); carga.falla(String(e && e.message || e)); }
  },
  // cada «yield» es un paso acabado y lo que sube la ola: entre todos, Carga.PASOS
  *_monta(modo, carga) {
    this.pruebas = modo === '1'; this.semilla = CFG.semilla;
    if (this.pruebas) Guardado.activo = false; else if (modo === 'guardado') Guardado.clave = 'rompiente-prueba';
    Guardado.carga(); Entrada.rehace();
    Ciudad.genera(this.semilla); yield 1;
    Vida.empieza(this.semilla); yield 1;
    for (const i of Guardado.partida.perlas) if (Ciudad.perlas[i]) Ciudad.perlas[i].cogida = true;
    Interfaz.empieza(); yield 1;
    const lienzo = document.getElementById('lienzo');
    if (!(carga ? yield* Dibujo.monta(lienzo) : Dibujo.empieza(lienzo))) { Interfaz.sinWebGL(); if (carga) Carga.acaba(); return; }
    Efectos.empieza(); yield 1; Gente.empieza(); yield 1; Sonido.empieza(); AguaVista.empieza(); Sigilo.empieza(); Estaciones.empieza(); Galerna.empieza(); yield 1; Neon.empieza(Dibujo.escena); yield 8; Modelos.empieza(); yield 2;
    if (carga) yield* this._ensaya();
    this.alMenu();
    if (modo) preparaPrueba();
    if (this.pruebas) { this.reinicia(); Entrada.bloqueada = false; Eventos.emite('pantalla', 'juego'); Camara.actualiza(1 / 60, Jugador, 1); Dibujo.cuadro(0); window.PRUEBA.listo = true; return; }
    let antes = performance.now();
    const bucle = ahora => {
      requestAnimationFrame(bucle);
      const dt = Math.min(0.1, (ahora - antes) / 1000); antes = ahora;
      if (document.hidden || dt <= 0) return;
      this.fotograma(dt);
      Dibujo.cuadro(dt);
    };
    requestAnimationFrame(bucle);
    if (carga) { Dibujo.calma = 3; Dibujo.tMide = Dibujo.nMide = 0; Carga.acaba(); }
    if (modo) window.PRUEBA.listo = true;
  },
  // Con la carga delante: espera a las imágenes de los modelos, prepara los sombreadores y dibuja el menú y el sitio donde se va a
  // jugar mirando a los cuatro lados. Sin esto, la gráfica lo hacía con el menú a la vista y al pulsar «Jugar» (hasta 4 s parado).
  // No avanza ningún reloj y alMenu, justo después, lo deja todo en el sitio
  *_ensaya() {
    const faltan = () => window.NW && (Neon.conPiel === false || Neon.conSalas === false) || !VegaModelo.listo || !GenteModelo.listo;
    for (const t = performance.now(); faltan() && performance.now() - t < 15000;) yield 0;       // si una no se lee, se juega con el dibujo de siempre
    yield 10; yield* Dibujo.prepara(25);
    const ve = () => { Camara.actualiza(1 / 600, Jugador, 1); Dibujo.cuadro(0); Dibujo._acabaGrafica(); }, p = Guardado.partida, l = p.lugar, s = Ciudad.sitios.tano, hora = Cielo.id;
    Guion.menu(); ve(); yield 10; yield* Dibujo.tantea(); yield 5;
    if (p.empezada) { Jugador.reinicia(l ? l.x : s.x + 6, (l ? l.y : s.y) + 0.05, l ? l.z : s.z + 6, l ? l.rumbo : -PI / 2); Cielo.hora(p.hora, 0); }
    Jugador.ataCamara = false; Camara.plano = null; Camara.mezclaPlano = 0;
    for (let i = 0; i < 4; i++) { Camara.coloca(Jugador, Jugador.rumbo + i * PI / 2); ve(); yield 3; }
    if (Cielo.id !== hora) Cielo.hora(hora, 0); Guion.menu(); ve(); yield 3;
  },
};
// los scripts van con «defer»: al ejecutarse este, la página ya está leída pero DOMContentLoaded aún no ha salido
if (document.readyState !== 'complete') addEventListener('DOMContentLoaded', () => Juego.empieza()); else Juego.empieza();
