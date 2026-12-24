// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · modo de prueba (?prueba=1): el tiempo solo avanza cuando se pide. Las entradas pasan por Entrada, como las de verdad.
'use strict';
function preparaPrueba() {
  const j = Jugador, cal = new URLSearchParams(location.search).get('calidad'), minima = cal === 'minima';
  // ?calidad=alta|media|baja la deja fija sin tocar las opciones; «minima» dibuja lo justo, para las pruebas del NAS
  if (minima || CFG.dibujo.calidades[cal]) { Dibujo.automatica = false; Dibujo.ponCalidad(minima ? 'baja' : cal); if (minima) { Dibujo.cal.escala = 0.2; Dibujo.tamano(); } }
  // mando falso: navigator.getGamepads devuelve esta lista y Mando.lee la lee en cada fotograma, como uno de verdad
  const pads = [];
  Object.defineProperty(navigator, 'getGamepads', { value: () => pads, configurable: true });
  window.PRUEBA = {
    listo: false,
    entra(id) { return Interiores.entra(id, { sinFundido: true }); },
    sal() { return Interiores.sal({ sinFundido: true }); },
    moto(x,z,rumbo = -90) {
      const a = rumbo*RAD, y = Mundo.alturaBajo(x,z,.4);
      if (!Moto.libre(x,z,y,a,true)) return false;
      if (!Guardado.partida.hechas.includes('m1')) Guardado.partida.hechas.push('m1');
      Juego.coloca(x,y,z,a); Moto.aparca({x,y,z,rumbo:a}); return Moto.sube();
    },
    obj: { Idioma, Equipo, VegaModelo, ArmasModelo, Tiendas, EstelaMoto, Moto, Minimapa, CORNISAS: CORNISAS_CALLE, Galerna, Estaciones, RuedaArmas, Interiores, SalasH56, Sigilo, Calle, ENCUENTROS, VistaJefes, EncargosJefe, Bonanza, Calado, Escenas, CFG, Ciudad, Mundo, Jugador, Nado, AguaVista, Camara, Ola, Vida, Gente, Guion, Juego, Misiones, Cielo, Dibujo, Vera, Materiales, U, Efectos, Sonido, Interfaz, Opciones, Guardado, Entrada, Eventos, Enemigos, Combate, Defensa, Trenes, Maquinas, MISIONES, MEJORAS, Experiencia, Habilidades, Farola, NODOS, RAMAS, Arbol, Armas, ARMAS, Combos, Estela, Jefe, OlaCero, Colosos, Campanas, Jardines, Aguja, Lugares, TIPOS, ORDEN, HORAS, Libre, CARRERAS, PATRULLAS, CARTAS, TL, Mando, Controles, TM, TECLAS_FABRICA, TECLAS_FABRICA_1 },
    // avanza a fotogramas de 1/60 (2 subpasos), sin dibujar
    avanza(s) { const n = Math.round(s * 60); for (let i = 0; i < n; i++) Juego.fotograma(1 / 60); return this.estado(); },
    dibuja(dt = 0) { if (dt) Cielo.fotograma(dt); Dibujo.cuadro(dt); },
    reinicia(semilla) { Juego.reinicia(semilla); },
    tecla(c, p) { if (p) Interfaz.fisicas.add(c); else Interfaz.fisicas.delete(c); Entrada.tecla(c, p); Interfaz.tecla(c, p); },
    raton(x, y) { Entrada.raton(x, y); },
    boton(n, p) { Entrada.boton(n, p); },
    // pulsa (o suelta) la primera tecla que tenga esa acción ahora; si no tiene ninguna (las de solo mando), su botón del mando
    accion(a, p) {
      const T = Opciones.teclas[a], c = T && (T[0] || T[1]);
      if (c && /^Raton\d$/.test(c)) { this.boton(+c.slice(5), p); return c; }
      if (c) { this.tecla(c, p); return c; }
      const b = Controles.BOTON[a]; if (typeof b === 'number') { Entrada.tecla(MANDO[b], p); return MANDO[b]; }
      return null;
    },
    // Saltar (docs/DISENO-SALTO-OLA.md §5.5): toda prueba dice si es un toque o si mantiene, porque un toque y mantener ya no
    // hacen lo mismo. «f» avanza el tiempo con el botón pulsado: segundos (con avanza) o una función (pruebas a otros fps).
    // tocaSalto(): pulsa, un fotograma de 1/60 y suelta. mantenSalto(s): mantiene s segundos y suelta; mantenSalto(true) lo deja
    // pulsado y mantenSalto(false) lo suelta (bots y recorridos que sueltan más tarde)
    tocaSalto(f) { this.accion('salto', true); this._pasa(f === undefined ? 1 / 60 : f); this.accion('salto', false); },
    mantenSalto(s, f) { if (s === true || s === false) return this.accion('salto', s); this.accion('salto', true); this._pasa(f || s); this.accion('salto', false); },
    // en el aire (docs/DISENO-AIRE.md, paso 8): fija(id) fija esa máquina (id o índice de Enemigos.lista; null suelta; sin nada, como
    // el botón de fijar); flick(lado, f) da un golpe de palanca derecha (−1 izquierda, 1 derecha) con el mando falso y la suelta;
    // planea(true) pulsa el botón de planeo y planea(false) lo suelta. Otro pulso lo corta.
    fija(i) {
      if (i === undefined) { Combos.alternaFija(j); return Combos.fijada ? Combos.fijada.id : null; }
      const e = i === null ? null : Enemigos.lista.find(m => m.id === i) || Enemigos.lista[i] || null; Combos.fijada = e; return e ? e.id : null;
    },
    flick(lado, f) { this.mando({ ejes: [0, 0, lado, 0] }); this._pasa(f === undefined ? 1 / 60 : f); this.mando({ ejes: [0, 0, 0, 0] }); },
    planea(s, f) { if (typeof s === 'boolean') return this.accion('planeo', s); this.accion('planeo', true); this._pasa(f || s); this.accion('planeo', false); },
    _pasa(f) { if (typeof f === 'function') f(); else if (f) this.avanza(f); },
    calle(si) { this.conCalle = !!si; if (!si) Calle.retira(); },
    // H5.4b: con false, el tren no para en las estaciones aunque sea juego libre (el de antes); con true, como en el juego
    paradas(si) { Estaciones.forzado = si ? null : false; },
    // da un arma y la pone en un hueco (0 ligero, 1 fuerte); sin hueco, solo la da
    arma(id, hueco) { Armas.da(id, hueco); return Armas.huecos().slice(); },
    // PRUEBA.mando({ b: [0, 5], v: { 6: 0.7 }, ejes: [x, y, rx, ry], id, vibra, mapping }) deja así el mando (lo que no se dice, suelto);
    // PRUEBA.mando(false) lo desconecta. Pasa a la vez por Mando.lee (sin avanzar el tiempo)
    mando(o) {
      if (!o) { pads.length = 0; Mando.lee(0); return; }
      const g = pads[0] || (pads[0] = { index: 0, connected: true, timestamp: 0, buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), axes: [0, 0, 0, 0] });
      g.id = o.id || 'Mando de prueba (STANDARD GAMEPAD Vendor: 045e Product: 02ea)'; g.mapping = o.mapping === undefined ? 'standard' : o.mapping; g.connected = true;
      g.vibrationActuator = o.vibra ? { playEffect: () => Promise.resolve('complete'), reset: () => Promise.resolve('complete') } : null;
      for (let i = 0; i < 17; i++) { const v = o.v && o.v[i] !== undefined ? o.v[i] : o.b && o.b.includes(i) ? 1 : 0; g.buttons[i].value = v; g.buttons[i].pressed = v > 0.5; }
      for (let i = 0; i < 4; i++) g.axes[i] = o.ejes ? o.ejes[i] || 0 : 0;
      Mando.lee(0);
    },
    ir(x, y, z, rumbo) { j.reinicia(x, y, z, rumbo === undefined ? -PI / 2 : rumbo * RAD); Camara.coloca(j, j.rumbo); },
    // agua (H5.1): qué hay en (x, z) y, con y, si la caja de Vera cabe ahí; «nada» la deja nadando
    agua(x, y, z) { const c = CFG.cuerpo; return { agua: Mundo.agua(x, z), fondo: Mundo.fondo(x, z), terreno: Mundo.terreno(x, z), suelo: Mundo.suelo(x, z, y === undefined ? 999 : y), hondo: Mundo.suelo(x, z, y === undefined ? 999 : y, true), dentro: y === undefined ? -1 : Mundo.dentro(x, y, z, c.radio, c.alto) }; },
    nada(x, y, z, rumbo) { this.ir(x, y === undefined ? Nado.sup() : y, z, rumbo); Nado.entra(j, 0); return this.estado(); },
    impulso(x, y, z) { j.v.x = x; j.v.y = y; j.v.z = z; if (j.modo === 'suelo') j.modo = 'aire'; },
    mira(giro, cabeceo) { Camara.giro = giro * RAD; Camara.cabeceo = cabeceo * RAD; Entrada.sinRaton = 0; },
    xp(n) { return Experiencia.gana(n, 'prueba'); },
    nodo(id) { return Habilidades.aprende(id); },
    mision(id, fase) { Misiones.salta(id, fase); },
    enemigo(tipo, x, y, z, op) { return Enemigos.nuevo(tipo, x, y, z, op).id; },
    maquina(tipo, x, y, z, op) { return Enemigos.nuevo(tipo, x, y, z, op).id; },
    hueco(i = 0) { return Ciudad.huecos[i]; },
    hora(id) { Cielo.hora(id, 0); },
    camara(nombre) { Juego.encuadre(nombre); },
    // deja la toma n de la fase «escena» en el avance u (0-1). De las anteriores se hacen su «al» y su «paso» al final
    toma(id, fase, n, u) {
      Misiones.salta(id, fase); const F = MISIONES[id].fases[fase], d = Misiones.d; Juego.fotograma(1 / 60);
      let S = 0; while (d.i < n) { const A = F.tomas[d.i]; if (A.paso) A.paso(1, d, 0); S += A.dura; d.t = A.dura + 1; Juego.fotograma(1 / 60); }
      // lo que se apaga con el tiempo (destellos, lluvia de luz, aros) va como si las tomas anteriores se hubieran visto enteras
      if (S) { Efectos.destello = 0; Colosos.tLluvia = Math.max(0, Colosos.tLluvia - S); Colosos.kLluvia = Colosos.tLluvia > 0 ? 1 : 0; }
      const T = F.tomas[n]; d.t = u * T.dura; for (const q of Efectos.anillos) q.t += S + d.t; if (S + d.t > 2) Efectos.vivas = 0; if (T.paso) T.paso(u, d, 1 / 60); Juego.escala = Juego.escalaDestino; Juego.fotograma(1 / 60);
      if (Camara.plano) { Object.assign(Camara.plano, T.plano(u, d)); Camara.mezclaPlano = 1; Camara.actualiza(1e-5, Jugador, 1); }
    },
    medidas() { return Object.assign({ msSim: Juego.msSim, moviles: Mundo.moviles.length, cajas: Mundo.n }, Dibujo.medidas()); },
    estado() {
      return {
        moto: Guardado.partida.moto && { pos: [Moto.p.x,Moto.p.y,Moto.p.z], rumbo: Moto.rumbo, vel: Moto.vel,
          turbo: Moto.reserva, aire: Moto.aire, derrape: Moto.derrapa, caballito: Moto.caballito },
        luz: Sigilo.luz, sigilo: Enemigos.lista.filter(e => e.vivo && e.percibe).map(e => ({
          id: e.id, tipo: e.tipo, alerta: e.alerta, ojo: e.ojo, ve: e.ve, rumbo: e.rumbo, pos: [e.p.x,e.p.y,e.p.z],
        })),
        agacha: j.agacha, alto: j.alto,
        fijada: Combos.fijada ? Combos.fijada.id : null, aire: { planea: !!j.planea, tPlaneo: j.tPlaneo || 0, aireN: Combos.aireN, relanza: Combos.relanza || 0, gk: j.gk },
        pul: j.pul && { t: j.pul.n * CFG.paso, desde: j.pul.desde, devuelve: j.pul.devuelve, hecha: j.pul.hecha, pelea: j.pul.pelea, tipo: j.pul.tipo }, dobleSalto: j.dobleSalto,
        lugar: Interiores.actual?.id || 'ciudad',
        trenes: Vida.trenes.map(t => { const e = Estaciones.parada(t), q = t.est; return { s: t.s, vel: t.vel, quiere: t.quiere, estacion: e ? e.id : null, puertas: q ? q.abre : 0, abiertas: !!(q && q.abiertas), hacia: q && q.i >= 0 ? Estaciones.calcula()[q.i].id : null }; }),
        paradas: Estaciones.paradas(),
        calle: Calle.activo && { id: Calle.activo.id, escalon: Calle.nivel, quedan: Calle.quedan },
        tiempo: Juego.t, pantalla: Juego.estado, pos: [j.p.x, j.p.y, j.p.z], vel: [j.v.x, j.v.y, j.v.z], rapidez: j.vel(), modo: j.modo, angulo: Ola.abierta ? Ola.a * GRA : Math.atan2(j.v.y, j.velH()) * GRA,
        espuma: j.espuma, marea: j.marea, vida: j.vida, racha: j.racha, mision: Misiones.id, fase: Misiones.fase, objetivo: Misiones.texto, enemigos: Enemigos.lista.filter(e => e.vivo).map(e => ({ tipo: e.tipo, pos: [e.p.x, e.p.y + Enemigos.alto(e), e.p.z], vida: e.vida, estado: e.estado, dist: e.dist })), balas: Enemigos.balas.length, sitio: Misiones.sitio && [Misiones.sitio.x, Misiones.sitio.y, Misiones.sitio.z], perlas: Guardado.partida.perlas.length, mejoras: Guardado.partida.nodos.filter(id => MEJORAS.some(m => m.id === id)),
        nivel: Guardado.partida.nivel, xp: Guardado.partida.xp, puntos: Habilidades.puntos(),
        nodos: Guardado.partida.nodos.slice(),
        hora: Cielo.id, errores: window.ERRORES.slice(), vibraciones: Mando.vibraciones.slice(), dispositivo: Entrada.dispositivo, mando: Mando.conectado() && Mando.tipo(), ciudad: Ciudad.resumen, camara: [Camara.x, Camara.y, Camara.z], giro: Camara.giro * GRA, fachada: j.distFachada, guion: Guion.fase,
        huecos: Armas.huecos().slice(), armas: Guardado.partida.armas.slice(),
        medio: Nado.lugar(j), profundidad: Nado.profundidad(j), buceo: Nado.buceando(j), delfin: j.delfin, zambullida: j.zamb, firme: Nado.firme(),
      };
    },
    // comprobaciones de las pruebas
    jefe() { return { activo: Jefe.activo, fase: Jefe.fase, x: Jefe.x, y: Jefe.y, vida: Jefe.vida.slice(), estado: Jefe.estado, abre: Jefe.abre }; },
    dentro() { const c = CFG.cuerpo; return Mundo.dentro(j.p.x, j.p.y, j.p.z, c.radio, j.alto); },
    camaraDentro() { return Mundo.dentro(Camara.x, Camara.y - 0.05, Camara.z, 0.05, 0.1, 0); },
    suelo() { return Mundo.suelo(j.p.x, j.p.z, j.p.y); },
  };
}
