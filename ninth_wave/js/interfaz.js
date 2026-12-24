// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · pantallas, HUD, teclado y ratón de verdad. El aspecto está en css/estilo.css.
'use strict';
const $ = id => document.getElementById(id);
const Interfaz = {
  pantalla: null, pila: [], cola: [], avisos: [], viejas: new Set(), tAbre: 0, tCuenta: 0, tRadio: 0, tAviso: 0, tPerlas: 0, tGuardado: 0, quieto: 0, tDist: 0, indica: '', dentro: false, _v: {}, captura: false, tMando: 0, tMueve: 0, rMueve: 0, fueraEstado: null,

  empieza() {
    const al = (id, f) => $(id).addEventListener('click', f), D = document;
    this.ojos = Array.from({ length: 6 }, () => {
      const o = $('molde-ojo').content.firstElementChild.cloneNode(true);
      $('hud-sigilo').append(o); return o;
    });
    this.marcas = Array.from({ length: 10 }, () => {
      const o = D.createElement('div');
      o.className = 'marca-escora'; o.hidden = true;
      o.innerHTML = '<strong></strong><span></span><i></i>';
      $('hud-sigilo').append(o);
      return o;
    });
    Controles.empieza(); Mando.empieza();
    al('hud-vista', e => {
      this.cambiaVista();
      if (e.detail && this.cursorLibre) this.agarra();
      $('hud-vista').blur();
    });
    al('btn-controles', () => this.abre('teclas')); al('btn-teclas-volver', () => this.vuelve());

    al('btn-saltar', () => this._salta(false)); al('btn-nueva', () => this.abre('borrar', true)); al('btn-opciones', () => this.abre('opciones')); al('btn-creditos', () => this.abre('creditos'));
    al('btn-creditos-volver', () => { if (Juego.estado === 'creditos') { Juego.trasCreditos(); this.agarra(); } else this.vuelve(); }); al('btn-opciones-volver', () => this.vuelve());
    al('btn-seguir', () => this.sigue()); al('btn-pausa-opciones', () => this.abre('opciones')); al('btn-reintentar', () => { Juego.reaparece(); this.agarra(); }); al('btn-salir', () => Juego.alMenu());
    al('btn-mapa', () => { this.directo = false; this.abre('mapa'); }); al('btn-mapa-volver', () => this.vuelve()); al('btn-superada-seguir', () => { Juego.trasSuperar(); this.agarra(); });
    $('mapa-horas').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const h = +b.dataset.hora; Guardado.partida.hora = h; Guardado.guarda(); Cielo.hora(h, 2.5); for (const q of $('mapa-horas').children) q.setAttribute('aria-pressed', q === b); });
    Arbol.empieza(); Destinos.empieza(); Tiendas.empieza(); Equipo.empieza(); Foto.empieza();
    al('hud-nivel', () => this.habilidades());
    al('btn-pausa-habilidades', () => this.habilidades());
    // pestañas: Perlas/Armas (mapa) y Controles/Combos (pausa); con el teclado, flechas izquierda y derecha
    const pestanas = (a, b, pon) => { const elige = q => { a.setAttribute('aria-selected', q === a); b.setAttribute('aria-selected', q === b); a.tabIndex = q === a ? 0 : -1; b.tabIndex = q === b ? 0 : -1; pon(q === b); q.focus(); };
      for (const q of [a, b]) { q.addEventListener('click', () => elige(q)); q.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); elige(q === a ? b : a); } }); } };
    pestanas($('tab-mejoras'), $('tab-armas'), si => { $('mejoras').dataset.pestana = si ? 'armas' : 'mejoras'; $('armas-panel').hidden = !si; if (si) this._armas(); });
    pestanas($('tab-controles'), $('tab-combos'), si => { $('controles-lista').hidden = si; $('combos-lista').hidden = !si; if (si) this._combos(); });
    $('armas-panel').addEventListener('click', e => {
      const a = e.target.closest('.arma-fila:not(.silueta)'), c = e.target.closest('.casilla'), q = this._armaSel;
      if (a) { this._armaSel = a.dataset.id; const otra = Armas.huecos().indexOf(a.dataset.id); this._txt('armas-aviso', otra >= 0 && a.dataset.id !== 'patadas' ? 'No puedes poner la misma arma en las dos casillas.' : ''); this._armas(); }
      else if (c && q) { Armas.pon(q, +c.dataset.h); this._armaSel = null; Guardado.guarda(); this._armas(); }
    });
    al('btn-dejar-encargo', () => { if (EncargosJefe.lista.includes(Misiones.id)) { EncargosJefe.fin(MISIONES[Misiones.id], false); this.sigue(); } });
    al('btn-carrera-repetir', () => { Juego.repiteCarrera(); this.agarra(); }); al('btn-carrera-salir', () => { Juego.saleCarrera(); this.agarra(); });
    $('pm-cartas-lista').addEventListener('click', e => { const b = e.target.closest('button'); if (b) this._lee(CARTAS[+b.dataset.n]); }); al('btn-carta-seguir', () => this._cierraCarta()); al('btn-paradas-seguir', () => this._cierraParadas(null)); $('paradas-lista').addEventListener('click', e => { const b = e.target.closest('button'); if (b) this._cierraParadas(b.dataset.id); }); al('btn-cf-repetir', () => this._trasCarrera(true)); al('btn-cf-seguir', () => this._trasCarrera(false));
    al('btn-borrar', () => this.abre('borrar')); al('btn-borrar-no', () => this.vuelve()); al('btn-borrar-si', () => { if (this.pila.at(-1)?.nueva) { this.vuelve(); this._salta(true); return; } Guardado.borra(); for (const q of Ciudad.perlas) q.cogida = false; this.pila = []; Juego.alMenu(); });
    al('btn-pantalla-seguir', () => $('aviso-pantalla').classList.add('visto'));
    Minimapa.empieza(); this._opciones();
    if (window.ResizeObserver) { const o = new ResizeObserver(() => this._cajas()); o.observe($('hud')); for (const id in this.CAJAS) o.observe($(id)); }

    // ---- teclado y ratón
    const escribe = e => e.target && e.target.matches && e.target.matches('input');
    const fisicas = this.fisicas = new Set();      // lo que de verdad está pulsado, también en pausa
    // una tecla que ya estaba pulsada al abrirse el resultado o una carta no puede pulsar sus botones
    const vieja = e => { if (!this.viejas.has(e.code)) return false; e.preventDefault(); return true; };
    addEventListener('keydown', e => {
      fisicas.add(e.code); this.dispositivo('teclado'); this._despierta();
      if (Controles.espera) { Controles.tecla(e); return; }
      Controles.ve(e); if (Juego.estado !== 'jugando' && vieja(e)) return;
      if (e.code === 'AltLeft' && Juego.estado === 'jugando' && !this.pila.length && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        if (this.captura && !e.repeat) { this.cursorLibre = true; D.exitPointerLock(); }
        return;
      }
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (Juego.estado === 'jugando' && !this.pila.length) { if (/^(Space|Arrow|Tab|Key|Shift)/.test(e.code) || Entrada.mapa[e.code]) e.preventDefault(); if (!Entrada.teclas[e.code]) { Entrada.tecla(e.code, true); if (e.repeat) Entrada.pulsos = Object.create(null); } }
      else if (/^Arrow(Up|Down|Left|Right)$/.test(e.code) && !escribe(e)) { e.preventDefault(); this.mueve(e.code === 'ArrowUp' ? 12 : e.code === 'ArrowDown' ? 13 : e.code === 'ArrowLeft' ? 14 : 15, true); }
      if (!e.repeat) this.tecla(e.code, true, e);
    });
    addEventListener('resize', () => this._encaja());
    addEventListener('keyup', e => { fisicas.delete(e.code); if (vieja(e)) this.viejas.delete(e.code); Entrada.tecla(e.code, false); });
    const lienzo = $('lienzo');
    addEventListener('mousedown', () => { this.dispositivo('teclado'); this._despierta(); }, true);
    lienzo.addEventListener('mousedown', e => {
      if (Juego.estado !== 'jugando') return;
      if (e.button === 4) { e.preventDefault(); fisicas.add('Raton4'); }
      if (!this.captura) { this.agarra(); if (!this.negado && e.button !== 4) return; }
      Entrada.boton(e.button, true);
    });
    lienzo.addEventListener('wheel', e => { if (Juego.estado !== 'jugando' || this.pila.length) return; e.preventDefault(); Entrada.rueda(e.deltaY); }, { passive: false });
    addEventListener('mouseup', e => {
      if (e.button === 4) { fisicas.delete('Raton4'); if (Juego.estado === 'jugando' || !$('teclas').hidden) e.preventDefault(); }
      Entrada.boton(e.button, false);
      this._recupera();
    });
    // un clic en un hueco de un menú deja el foco en `body`: ahí Intro y Espacio no hacían nada
    // un clic corto al pasar de un botón a otro en los menús, con teclas, mando o ratón (Raül, z25); jugando, no
    const clic = el => {
      const b = el && el.closest && el.closest('button, input, select, [role="switch"], [tabindex]'); if (!b || b === this.uClic || Juego.estado === 'jugando' && !this.pila.length) return;
      const t = performance.now(), pronto = t - (this.tClic || 0) < 50; this.uClic = b; this.tClic = t; if (!pronto) Sonido.clic();
    };
    D.addEventListener('focusin', e => { this.ultimo = e.target; clic(e.target); }); D.addEventListener('mouseover', e => clic(e.target));
    addEventListener('auxclick', e => { if (e.button === 4 && (Juego.estado === 'jugando' || !$('teclas').hidden)) e.preventDefault(); }); addEventListener('contextmenu', e => { if (Juego.estado === 'jugando') e.preventDefault(); });
    addEventListener('mousemove', e => {
      if (Entrada.dispositivo === 'mando') { const t = performance.now(); if (t - this.tMueve > 100) { this.tMueve = t; this.rMueve = 0; } if ((this.rMueve += Math.abs(e.movementX) + Math.abs(e.movementY)) >= 6) this.dispositivo('teclado'); }
      this.borde = 0; if (this.captura || this.negado || e.buttons) Entrada.raton(limita(e.movementX, -250, 250), limita(e.movementY, -250, 250));
      if (this.negado && !this.captura && Entrada.dispositivo !== 'mando') { const x = e.clientX / innerWidth; this.borde = x < 0.04 ? -1 : x > 0.96 ? 1 : 0; }     // sin captura, en el borde sigue girando
    });
    D.addEventListener('pointerlockerror', () => { this.negado = true; });
    D.addEventListener('pointerlockchange', () => { const antes = this.captura; this.captura = D.pointerLockElement === lienzo; if (this.captura) this.negado = this.cursorLibre = false; if (antes && !this.captura && !this.cursorLibre && Juego.estado === 'jugando' && !Juego.pruebas) Juego.pausa(true); });
    const fuera = () => { fisicas.clear(); this.viejas.clear(); if (Juego.estado === 'jugando' && !Juego.pruebas) Juego.pausa(true); else Entrada.suelta(); };
    addEventListener('blur', fuera); D.addEventListener('visibilitychange', () => { if (D.hidden) fuera(); });
    addEventListener('pagehide', () => { if (Juego.estado === 'jugando') Juego.apuntaLugar(); });

    // ---- avisos del juego
    const cu = Eventos.cuando.bind(Eventos);
    cu('pantalla', n => this._pantalla(n)); cu('radio', (q, t) => this.cola.push([q, t])); cu('objetivo', m => { this.cambia(); this._txt('hud-objetivo-texto', m.texto); });
    cu('mision', (M, f) => { if (f === 0) this.aviso(M.sobre, M.titulo); });
    // el borde de la pantalla se enciende del lado del golpe: delante, arriba; detrás, abajo
    cu('herida', (n, x, z) => {
      const d = $('hud-danio'), J = Jugador.p, lado = Number.isFinite(x) && Number.isFinite(z) && Math.hypot(x - J.x, z - J.z) > 0.01;
      if (lado) { const r = Math.atan2(x - J.x, -(z - J.z)) - Camara.giro; d.style.setProperty('--dx', Math.sin(r).toFixed(3)); d.style.setProperty('--dy', (-Math.cos(r)).toFixed(3)); }
      d.classList.toggle('sin-lado', !lado); d.classList.add('golpe'); this.tDanio = 0.25; this.cambia();
    });
    // esquiva perfecta (DISENO-H5-2 §4): destello turquesa en el borde 0,2 s; con movimiento reducido, sin destello, un marco fino
    // turquesa fijo mientras dura la lenta (lo pone fotograma con Combate.tLenta)
    cu('justa', () => { if (Opciones.movimientoReducido) return; $('hud-justa').classList.add('destello'); this.tJusta = 0.06; });
    cu('avisa', (a, b) => { if (typeof a !== 'string') return; if (this.tAviso > 0) this.avisos.push([a, b]); else this.aviso(a, b); });
    cu('cuenta', n => { this._txt('hud-cuenta', TL.cuenta[n]); const e = $('hud-cuenta'); e.hidden = true; void e.offsetWidth; e.hidden = false; this.tCuenta = n < 3 ? 1 : 0.7; }); cu('aroFalta', s => this._txt('hud-carrera-pena', TL.pena(s))); cu('carreraFin', q => this._carreraFin(q));
    cu('carta', c => { Juego.pausa(true); this.recien = true; this._lee(c); });
    cu('panelParadas', () => { if (Juego.estado === 'jugando') { Juego.pausa(true); this._paradas(); } });
    cu('control', () => this._avisaGuardado('Partida guardada', 2));
    cu('falloGuardado', () => this._avisaGuardado('No se pudo guardar. Pausa para reintentar.', 6));
    cu('superada', (M, T, racha) => this._superada(M, T, racha));
    cu('racha', n => { const e = $('hud-racha'); e.hidden = n < 2 || !!Guion.fase; if (!e.hidden) { this._txt('hud-racha-n', '×' + n); e.classList.remove('sube'); void e.offsetWidth; e.classList.add('sube'); } });
    cu('perla', (q, n) => { this._txt('hud-perlas-n', Interiores.fijo ? '+1 · ' + Guardado.saldo() : n + ' / ' + Ciudad.perlas.length); this.tPerlas = 3; });
    cu('recarga', () => this._brota(Math.floor(Jugador.espuma) - 1));
    cu('olaSuelta', () => { this.sueltaOla = Juego.t; });
    cu('sinEspuma', () => { $('hud-espuma').classList.add('vacia'); this.tVacia = 0.5; });
    cu('guion', f => this._guion(f)); cu('escena', si => { if (!si) { this.indicacion(''); this.mantiene(); } });
    $('hud-racha').hidden = true; this._ajusta(); this.repinta();
  },
  _txt(id, t) { if (this._v[id] !== t) { this._v[id] = t; $(id).textContent = t; } },
  cambia() { this.quieto = 0; },
  limpia() { this.sueltaOla = -9; this.tAyudaOla = 0; this.olaExplicada = false; this.cola = []; this.avisos.length = 0; this.tRadio = this.tAviso = 0; $('hud-radio').hidden = $('hud-mision').hidden = true; this.indicacion(''); },
  agarra() { if (Juego.pruebas || !$('lienzo').requestPointerLock) return; try { const p = $('lienzo').requestPointerLock(); if (p && p.catch) p.catch(() => { this.negado = true; }); } catch (e) { this.negado = true; } },
  cambiaVista() {
    if (Juego.estado !== 'jugando' || Entrada.bloqueada || Juego.escena || Guion.fase || Camara.plano || Camara.toma || RuedaArmas.abierta) return;
    // primera persona → cerca → media → lejos → primera persona
    const O = Opciones, V = CFG.camara.vistas, n = O.primeraPersona ? 0 : O.distanciaCamara + 1;
    if (O.primeraPersona) Camara.dist *= V[0] / V[O.distanciaCamara];      // al salir de los ojos, ya en su sitio
    O.primeraPersona = n > 2; if (n <= 2) O.distanciaCamara = n;
    $('op-primera').checked = O.primeraPersona; for (const e of document.querySelectorAll('input[name="op-distancia"]')) e.checked = +e.value === O.distanciaCamara;
    Guardado.opciones();
  },
  _avisaGuardado(texto, segundos) {
    this._txt('aviso-guardado', texto); $('aviso-guardado').hidden = false; this.tGuardado = segundos;
  },
  _salta(nueva) {
    const m = $('menu'); if (m.classList.contains('saliendo')) return; Sonido.despierta(); this.agarra();
    if (!nueva && Guardado.partida.empezada) { Juego.continua(); return; }
    m.classList.add('saliendo'); Juego.nueva();
  },
  sigue() {
    Juego.pausa(false); this.agarra();
  },
  // al volver al juego (pausa, reintento, escena), lo que siga pulsado cuenta, pero no como una pulsación nueva
  mantiene() {
    for (const c of this.fisicas) { const a = Entrada.mapa[c]; if (c !== 'Escape' && c !== 'Enter' && a !== 'pausa' && a !== 'mapa' && a !== 'habilidades' && a !== 'equipo') Entrada.tecla(c, true); }
    Entrada.pulsos = Object.create(null);
  },

  // ---- pantallas
  _pantalla(n) {
    if (n === 'juego') this.mantiene();
    this.pila = []; this.recien = false; if (n !== 'pausa') { this.fueraEstado = null; $('pausa-mando').hidden = true; } if (n !== 'pausa' && Guion.fase !== null || n === 'menu') { this.tAviso = 0; this.avisos.length = 0; $('hud-mision').hidden = true; } for (const id of ['opciones', 'teclas', 'creditos', 'borrar', 'pausa', 'titulo', 'mapa', 'derrota', 'superada', 'carrera-fin', 'carta', 'paradas', 'tienda', 'equipo']) $(id).hidden = true; Controles.cancela(true);
    for (const id of ['menu', 'pausa', 'opciones']) { $(id).inert = false; $(id).style.visibility = ''; }
    const m = $('menu');
    if (n === 'juego') { if (m.classList.contains('saliendo')) setTimeout(() => { if (Juego.estado !== 'menu') { m.hidden = true; m.classList.remove('saliendo'); } }, 440); else m.hidden = true; $('hud').hidden = false; if (document.activeElement) document.activeElement.blur(); }
    if (n === 'menu') { $('menu-pie').dataset.sonido = ''; if (!Guardado.disponible) $('menu-pie').textContent = '© 2026 Raül Torres · Este navegador no deja guardar: la partida se perderá al cerrar.'; m.classList.remove('saliendo'); m.hidden = false; $('hud').hidden = true; this.cola = []; this.tRadio = 0; $('hud-radio').hidden = true; const c = Guardado.partida.empezada; this._txt('btn-saltar-texto', c ? 'Continuar' : 'Jugar'); $('btn-nueva').hidden = !c; this._resumen(); $('btn-saltar').focus({ preventScroll: true }); if (document.pointerLockElement) document.exitPointerLock(); }
    if (n === 'pausa') { this.repinta(); $('pausa').hidden = false; const C = Libre.carrera; this._txt('pausa-mision', C ? TL.enPausa(C) : Misiones.texto || 'Marabrava, la noche detenida'); $('btn-reintentar').hidden = !!C; $('btn-dejar-encargo').hidden = !EncargosJefe.lista.includes(Misiones.id); $('btn-carrera-repetir').hidden = $('btn-carrera-salir').hidden = !C; this._fuera(); $('btn-seguir').focus({ preventScroll: true }); if (document.pointerLockElement) document.exitPointerLock(); }
    this._txt('creditos-frase', n === 'creditos' ? 'Fin de la historia · Ha amanecido en Marabrava.' : 'Créditos');
    if (n === 'creditos') { $('creditos').hidden = false; this._txt('btn-creditos-texto', 'Explorar Marabrava'); this.cola = []; this.tRadio = 0; $('hud-radio').hidden = true; $('btn-creditos-volver').focus({ preventScroll: true }); if (document.pointerLockElement) document.exitPointerLock(); } else this._txt('btn-creditos-texto', 'Volver');
    if (n === 'derrota') { this._txt('derrota-motivo', Misiones.motivo); $('derrota-motivo').hidden = !Misiones.motivo; $('derrota').hidden = false; } if (n === 'superada') { $('superada').hidden = false; $('btn-superada-seguir').focus({ preventScroll: true }); this.cola = []; this.tRadio = 0; $('hud-radio').hidden = true; if (document.pointerLockElement) document.exitPointerLock(); }
    if (n === 'carrera-fin') { $('carrera-fin').hidden = false; this._protege(); $('btn-cf-repetir').focus({ preventScroll: true }); if (document.pointerLockElement) document.exitPointerLock(); }
    $('hud').style.visibility = n === 'juego' || n === 'menu' ? '' : 'hidden';
    this.pantalla = n; this.cambia();
  },
  abre(id, nueva = false) {
    if (id === 'creditos') this._txt('btn-creditos-texto', 'Volver');
    if (id === 'borrar') {
      this._txt('borrar-titulo', nueva ? '¿Empezar una partida nueva?' : '¿Borrar la partida?');
      this._txt('btn-borrar-si', nueva ? 'Empezar de nuevo' : 'Borrar partida');
    }
    const debajo = this._arriba(); this.pila.push({ id, nueva, foco: document.activeElement }); if (id === 'mapa') this._mapa(); if (debajo) { debajo.inert = true; if (id !== 'borrar') debajo.style.visibility = 'hidden'; }
    $(id).hidden = false; if (id === 'teclas') { Controles.abre(); return; } if (id === 'opciones') this.pintaMando(); const b = { opciones: 'btn-controles', creditos: 'btn-creditos-volver', borrar: 'btn-borrar-no', mapa: 'btn-mapa-volver', carta: 'btn-carta-seguir', paradas: 'btn-paradas-seguir', tienda: 'btn-tienda-seguir', equipo: 'btn-equipo-volver' }[id]; $(b).focus({ preventScroll: true });
  },
  _arriba() { const p = this.pila[this.pila.length - 1]; return p ? $(p.id) : this.pantalla === 'menu' ? $('menu') : this.pantalla === 'pausa' ? $('pausa') : this.pantalla === 'superada' ? $('superada') : this.pantalla === 'creditos' || this.pantalla === 'carrera-fin' ? $(this.pantalla) : null; },
  // durante 0,4 s no responden los botones: el resultado y las cartas salen sin avisar, con las manos en las teclas
  _protege() { this.tAbre = performance.now(); this.viejas = new Set(this.fisicas); },
  _pronto() { return performance.now() - this.tAbre < 400; },
  _trasCarrera(repite) { if (this._pronto()) return; Juego.trasCarrera(repite); this.agarra(); },
  // cartas: recién cogida se lee con el juego parado y al cerrarla se sigue; desde el mapa se vuelve al mapa
  _lee(c) { const t = (id, x) => { $(id).textContent = x; }; t('carta-sobre', TL.carta(c)); t('carta-titulo', c.titulo); t('carta-texto', c.texto); t('carta-n', TL.cartaN(CARTAS.indexOf(c) + 1, CARTAS.length)); this._protege(); this.abre('carta'); $('carta').scrollTop = 0; },
  // viaje rápido (H5.4b): las cinco paradas y «Quedarme en el tren»; la de ahora, sin botón activo
  _paradas() {
    const t = Estaciones.hueco, q = t && t.est, l = Estaciones.calcula(), aqui = q && q.parado && q.i >= 0 ? l[q.i].id : null;
    $('paradas-lista').innerHTML = l.map(e => '<button type="button" class="accion" data-id="' + e.id + '"' + (e.id === aqui ? ' disabled aria-current="true"' : '') + '>' + e.nombre + (e.id === aqui ? ' · aquí' : '') + '</button>').join('');
    this._protege(); this.abre('paradas');
  },
  _cierraParadas(id) { if (this._pronto() || !this.pila.length || this.pila[this.pila.length - 1].id !== 'paradas') return; this.vuelve(); this.sigue(); if (id) Estaciones.viaja(id); },
  _cierraCarta() { if (this._pronto()) return; this.vuelve(); if (!this.recien) return; this.recien = false; this.sigue(); if (Guardado.partida.cartas.length === CARTAS.length) Eventos.emite('avisa', TL.cartas, TL.cartasTodas); },
  vuelve() { const p = this.pila.pop(); if (!p) return; if (p.id === 'teclas') Controles.cierra(); $(p.id).hidden = true; const d = this._arriba(); if (d) { d.inert = false; d.style.visibility = ''; } if (p.foco) p.foco.focus({ preventScroll: true }); },
  _foco(d) { const e = this._arriba(); if (!e) return; const l = this._enfocables(e), i = l.indexOf(document.activeElement); if (l.length) l[(i + d + l.length) % l.length].focus(); },
  habilidades() {
    if (this.pila.length || Juego.estado !== 'pausa' && (Juego.estado !== 'jugando' || Guion.fase || Juego.escena)) return;
    this.directo = Juego.estado === 'jugando';
    if (this.directo) Juego.pausa(true);
    this.abre('mapa'); Arbol.vista(true);
  },
  tecla(c, abajo) {
    if (!abajo) return;
    if (Foto.activa) { Foto.tecla(c); return; }
    const a = Entrada.mapa[c];
    if (a === 'equipo' || c === 'Mando9' && Mando.b[4]) { if (Equipo.abierto) Equipo.cierra(); else Equipo.abre(); return; }
    if (a === 'habilidades' || c === 'Mando8' && Mando.b[4] && !this.pila.length) {
      if (!this.pila.length) this.habilidades();
      else if (Arbol.activo()) { this.vuelve(); if (this.directo) { this.directo = false; this.sigue(); } }
      return;
    }
    if (c === 'Escape' && Arbol.activo() && Arbol.resumen) { Arbol.efectos(); return; }
    if (c === 'Escape' || a === 'pausa' && !this.pila.length && (Juego.estado === 'pausa' || Juego.estado === 'jugando')) { const a = this.pila[this.pila.length - 1]; if (a && a.id === 'carta') this._cierraCarta(); else if (a && a.id === 'paradas') this._cierraParadas(null); else if (a && a.id === 'tienda') Tiendas._cierra(); else if (a && a.id === 'equipo') Equipo.cierra(); else if (a) this.vuelve(); else if (Juego.estado === 'creditos') { Juego.trasCreditos(); this.agarra(); } else if (Juego.estado === 'resultado') this._trasCarrera(false); else if (Juego.estado === 'pausa') this.sigue(); else if (Juego.estado === 'jugando') Juego.pausa(true); }
    else if (c === 'Enter' && this.pila.length && this.pila[this.pila.length - 1].id === 'carta' && document.activeElement !== $('btn-carta-seguir')) this._cierraCarta();
    else if (c === 'Enter' && Juego.estado === 'resultado' && !(document.activeElement && document.activeElement.matches('button'))) this._trasCarrera(true);
    else if (c === 'Enter' && Juego.estado === 'jugando' && Guion.fase) Guion.termina(true);
    else if (c === 'Enter' && Juego.estado === 'jugando' && Juego.escena) Juego.saltaEscena = true;
    else if (a === 'mapa') { const p = this.pila[this.pila.length - 1]; if (p && p.id === 'mapa') { this.vuelve(); if (this.directo) { this.directo = false; this.sigue(); } } else if (!p && (Juego.estado === 'jugando' && !Guion.fase && !Juego.escena || Juego.estado === 'pausa')) { this.directo = Juego.estado === 'jugando'; if (this.directo) Juego.pausa(true); this.abre('mapa'); } }
  },
  // ---- mapa, habilidades y misión superada
  HORAS: { n: ['Noche detenida', 'Luna baja', 'Luna en el mar', 'Sin luna', 'Niebla azul', 'Noche cerrada', 'Tormenta', 'Amanecer'], c: ['#C9C2F0', '#FFC07A', '#FF8A3C', '#E07AC0', '#7CC4D4', '#8C9CE0', '#AEBDB4', '#FFE0A8'] },
  _mapa() {
    const p = Guardado.partida, s = Misiones.sitio || (Misiones.id && Enemigos.lista.find(e => e.vivo) || { p: null }).p, j = Interiores.actual?.puerta || Jugador.p, o = $('mapa-objetivo'), saldo = Guardado.saldo();
    $('mapa-vera').setAttribute('transform', `translate(${j.x.toFixed(0)} ${j.z.toFixed(0)}) rotate(${(Jugador.rumbo * GRA).toFixed(0)})`); o.style.display = s ? '' : 'none'; if (s) o.setAttribute('transform', `translate(${s.x.toFixed(0)} ${s.z.toFixed(0)})`); $('mapa-saldo').textContent = saldo;
    // terminada la historia: se elige la hora y el mapa enseña las perlas que faltan
    const libre = p.hechas.includes('m7'), hs = $('mapa-horas'), { n, c } = this.HORAS; hs.hidden = !libre; hs.innerHTML = libre ? n.map((t, i) => `<button type="button" data-hora="${i}" aria-pressed="${i === p.hora}" style="--c:${c[i]}">${t}</button>`).join('') : '';
    $('mapa-perlas').innerHTML = libre ? Ciudad.perlas.filter(q => !q.cogida).map(q => `<circle cx="${q.x.toFixed(0)}" cy="${q.z.toFixed(0)}" r="9"/>`).join('') : '';
    const moto = $('mapa-moto'); moto.style.display = p.moto && Jugador.modo !== 'moto' ? '' : 'none';
    if (p.moto) moto.setAttribute('transform', 'translate(' + Moto.p.x + ' ' + Moto.p.z + ')');
    this._porMarabrava(p, libre); EncargosJefe.mapa(); Interiores.mapa(); this._encargos();
    Arbol.vista(false); Destinos.abre(j);
  },
  // pestaña Armas: las dos casillas, las que tienes con sus cifras y las siluetas de las que vendrán
  _armas() {
    const h = Armas.huecos(), sel = this._armaSel, barras = n => '●'.repeat(n) + '○'.repeat(5 - n), nombres = ['Daño', 'Ritmo', 'Alcance', 'Escora'];
    $('armas-casillas').innerHTML = ['Golpe ligero', 'Golpe fuerte'].map((t, i) => `<button type="button" class="casilla" data-h="${i}" aria-pressed="${!!sel}">${ARMAS[h[i]].nombre}<small>${t}</small></button>`).join('');
    const tiene = Object.keys(ARMAS).filter(id => Armas.tiene(id));
    $('armas-lista').innerHTML = tiene.map(id => { const A = ARMAS[id]; return `<button type="button" class="arma-fila" data-id="${id}" aria-pressed="${sel === id}"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="${A.icono}"/></svg><span><b>${A.nombre}</b><small>${A.que}</small><span class="cifras">${A.cifras.map((n, i) => `<span>${nombres[i]} <i aria-label="${n} de 5">${barras(n)}</i></span>`).join('')}</span></span></button>`; }).join('')
      + ARMAS_PISTA.filter(([id]) => !Armas.tiene(id)).map(([id, t]) => `<div class="arma-fila silueta"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="12"/></svg><span><b>${ARMAS[id].nombre}</b><small>${t}</small></span></div>`).join('');
  },
  // pestaña Combos de la pausa, con las fichas del dispositivo que se use
  _combos() {
    const dl = $('combos-lista'); dl.textContent = '';
    for (const [e, n, f] of COMBOS_LISTA) { const dt = document.createElement('dt'), dd = document.createElement('dd'); Controles.pinta(dt, e); dd.innerHTML = `<b>${n}</b><small>${f}</small>`; dl.append(dt, dd); }
  },
  // apartado «Por Marabrava» y sus símbolos en el mapa
  // `pm-encargos` llega como texto seguido (`EncargosJefe.mapa`, y un salto de línea por interior): aquí, una ficha por encargo con
  // la letra aparte. Una entrada empieza por «D · », «E3 · » o «Después:»
  _encargos() {
    const l = $('pm-encargos'); if (l.hidden) return;
    l.setAttribute('role', 'list');
    l.innerHTML = l.textContent.split(/\n| · (?=[A-Z]\d? · |Después:)/).filter(Boolean).map(t => {
      const [, letra, resto] = /^(?:([A-Z]\d?) · )?(.*)$/.exec(t), i = resto.indexOf(' (');
      return '<span role="listitem"><b>' + (letra || '') + '</b><span>' + (i < 0 ? resto : resto.slice(0, i) + '<small>' + resto.slice(i) + '</small>') + '</span></span>';
    }).join('');
  },
  _porMarabrava(p, libre) {
    const hay = p.hechas.includes('m1'); $('por-marabrava').hidden = !hay; if (!hay) { $('mapa-libre').innerHTML = ''; return; }
    const pon = (s, q, hecho) => `<g transform="translate(${q.x.toFixed(0)} ${q.z.toFixed(0)})"><use href="#${s}"${hecho ? ' opacity=".5"' : ''}/>${hecho ? '<use href="#s-visto" stroke="#0A2029" stroke-width="15"/><use href="#s-visto" stroke="#DFFCF4" stroke-width="7"/>' : ''}</g>`;
    let m = '', l = ''; for (const id in CARRERAS) { const C = CARRERAS[id], v = p.carreras[id], si = Libre.abierta(C.tras); if (si) m += pon('s-carrera', C.sitio, v && v.perlas === 10); l += `<li><b>${C.nombre}</b> <span>${v ? TL.mapaTiempo(v) : si ? TL.sinCorrer : TL.cerrada}</span></li>`; }
    for (const q of PATRULLAS) if (Libre.abierta(q.tras)) m += pon('s-patrulla', q, Libre.vencida(q)); for (const c of CARTAS) if (p.cartas.includes(c.id)) m += pon('s-carta', c, true);
    for (const q of ENCUENTROS) if (Calle.disponible(q))
      m += `<circle cx="${q.x}" cy="${q.z}" r="11" fill="#ff9775" stroke="#132932" stroke-width="5"><title>${q.nombre}</title></circle>`;
    $('pm-calle').textContent = 'Calma en la calle · ' + Guardado.perlasCalle() + ' de ' + ENCUENTROS.length * 4 + ' perlas de sal';
    $('pm-farola').textContent = p.armas.includes(Farola.id) ? 'Farola conseguida · Lanza del Paseo con una carga de ' + Farola.carga + ' m.' :
      'Farola · Consigue al menos la plata (' + CFG.carreras.perlas[1] + ' perlas) en cada carrera. Llevas ' + Farola.platas(p) + ' de ' + Object.keys(CARRERAS).length + '.';
    $('mapa-libre').innerHTML = m; $('pm-carreras-lista').innerHTML = l; $('pm-carreras').textContent = TL.mapaCarreras(Libre.perlas()); $('pm-patrullas').textContent = TL.mapaPatrullas(p.patrullas.length); $('pm-cartas').textContent = TL.mapaCartas(p.cartas.length);
    $('pm-cartas-lista').innerHTML = CARTAS.map((c, i) => p.cartas.includes(c.id) ? `<li><button type="button" class="accion" data-n="${i}">${TL.leer(c)}</button></li>` : `<li>${c.pista}</li>`).join('');
    $('pm-ciudad').hidden = !libre; $('pm-ciudad').textContent = TL.mapaCiudad(Ciudad.perlas.filter(q => q.cogida).length, Ciudad.perlas.length);
  },
  _resumen() {
    const p = Guardado.partida, e = $('menu-resumen'), si = p.empezada && p.hechas.includes('m1'); e.hidden = !si; e.textContent = ''; if (!si) return;
    for (const t of Libre.completo() ? [TL.completo] : TL.resumen(Libre.perlas(), p.patrullas.length, p.cartas.length)) { const s = document.createElement('span'); s.textContent = t; e.append(s, ' '); }
  },
  _superada(M, T, racha) {
    const { n, c } = this.HORAS, y = [26, 40, 56, 68, 74, 78, 70, 34], a = M.despues, e = $('superada-horas');
    e.setAttribute('aria-label', M.horas); e.innerHTML = '<path d="M0 56H1000" stroke="#DFFCF4" stroke-opacity=".35" stroke-width="2"/>' + n.map((t, i) => `<circle cx="${62 + i * 125}" cy="${y[i]}" r="${i === a ? 19 : 8}" fill="${c[i]}" ${i > a ? 'opacity=".4"' : ''}/><text x="${62 + i * 125}" y="108" ${i === a ? 'class="ahora"' : ''}>${t}</text>`).join('');
    $('superada-latido').textContent = M.latido; $('superada-titulo').textContent = M.titulo; $('superada-tiempo').textContent = Math.floor(T / 60) + ':' + String(Math.floor(T % 60)).padStart(2, '0'); $('superada-racha').textContent = '×' + racha; $('superada-perlas').textContent = '+' + M.premio;
  },
  _carreraFin(q) {
    const R = CFG.carreras, M = R.marcas[q.c.id], t = (id, x) => { $(id).textContent = x; $(id).hidden = !x; };
    t('cf-nombre', q.c.nombre); t('cf-titular', q.tarde ? TL.tarde : TL.tiempo(q.ms)); t('cf-marca', q.tarde ? TL.tardeQue : TL.ganada(q.gana));
    t('cf-xp', q.xp ? '+' + q.xp + ' XP' : '');
    t('cf-farola', q.farola ? 'Has ganado la Farola, la lanza del Paseo.' : '');
    t('cf-perlas', q.mas ? '+' + TL.perlas(q.mas) : q.gana ? TL.yaTenias : ''); t('cf-record', q.tarde ? '' : q.record ? TL.record : TL.mejor(q.mejor)); t('cf-siguiente', q.sube < 0 ? '' : TL.siguiente(R.perlas[q.sube], M[q.sube]));
    $('cf-marcas').innerHTML = [2, 1, 0].map(i => { const si = q.gana >= R.perlas[i]; return `<li${si ? ' class="si"' : ''}><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${si ? 'M3 11l5 5L17 5' : 'M10 4a6 6 0 1 0 .01 0'}"/></svg><b>${R.perlas[i]}</b> <span>${TL.marca(M[i])}</span></li>`; }).join('');
  },
  sinWebGL() { $('aviso-webgl').hidden = false; $('menu').hidden = true; Juego.estado = 'nada'; },
  aviso(sobre, texto) { const e = $('hud-mision'); e.querySelector('.sobre').textContent = sobre; e.querySelector('.titular').textContent = texto; e.hidden = true; void e.offsetWidth; e.hidden = false; this.tAviso = 4.2; },
  // las fichas ([salto]…) salen como la tecla de ahora o el botón del mando: ver Controles.ficha
  indicacion(html) { if (this.indica === html) return; this.indica = html; this.tope = 0; const e = $('hud-indicacion'); e.hidden = !html; e.classList.remove('entrega'); e.classList.toggle('esquina', !!Juego.escena); if (html) Controles.pinta(e, html); },
  // la lección va justo encima de la radio, mida lo que mida, y las gotas de Espuma nunca bajan hasta los textos
  _encaja() { const r = $('hud-radio'), h = $('hud'); h.classList.toggle('con-radio', !r.hidden); if (!r.hidden) h.style.setProperty('--radio', r.offsetHeight + 'px'); this.tope = 0; },
  _tope() { const r = $('hud-radio'), i = $('hud-indicacion'); return this.tope = Math.max(60, Math.min(innerHeight - 30, i.hidden ? 1e9 : i.offsetTop, r.hidden ? 1e9 : r.offsetTop) - $('hud-espuma').offsetHeight - 12); },
  // lo que la marca del objetivo no puede pisar: 0, viene de arriba; 1, de abajo; 2, está a media altura por la derecha. El segundo número, en pantalla estrecha
  CAJAS: { 'hud-derecha': [0, 2], 'hud-objetivo': [0, 0], 'hud-jefe': [0, 0], 'hud-tiempo': [0, 0], 'hud-carrera': [0, 0], 'hud-campanas': [0, 0], 'hud-radio': [1, 0], 'hud-indicacion': [1, 1], 'hud-estado': [1, 1], 'hud-armas': [1, 1] },
  cajas: [], rem: 16,
  // se miden solo cuando alguna cambia de tamaño (ResizeObserver), nunca en cada fotograma. Van ya ensanchadas con lo que ocupan la marca y los metros
  _cajas() {
    const j = $('hud-jefe'), b = j.offsetHeight ? j.offsetTop + j.offsetHeight : 0, e = innerWidth <= 700 ? 1 : 0;
    if (b !== this.bajoJefe) { this.bajoJefe = b; $('hud').style.setProperty('--jefe', b + 'px'); }       // en estrecho, la radio va debajo de la barra
    const R = this.rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16, l = this.cajas = [];
    for (const id in this.CAJAS) {
      const q = $(id), r = q.getBoundingClientRect(); if (!r.width || !r.height) continue;
      const y = id === 'hud-radio' ? q.offsetTop : r.top;         // la radio entra deslizándose: cuenta donde se queda
      l.push({ t: this.CAJAS[id][e], x0: r.left - 1.7 * R, x1: r.right + 1.7 * R, y0: y - 2.4 * R, y1: y + r.height + 1.6 * R });
    }
  },
  // aparta un punto de esas cajas. Es continuo (los bordes bajan en rampa): al girar la cámara, la marca resbala por ellas sin saltar
  esquiva(o) {
    const l = this.cajas, m = 1.7 * this.rem; let x = limita(o.x, m, innerWidth - m), a = -1e9, b = 1e9;
    for (const c of l) if (c.t === 2) x = Math.min(x, c.x0 + 2 * Math.max(0, c.y0 - o.y, o.y - c.y1));
    for (const c of l) { const d = 2 * Math.max(0, c.x0 - x, x - c.x1); if (c.t === 0) a = Math.max(a, c.y1 - d); else if (c.t === 1) b = Math.min(b, c.y0 + d); }
    o.x = x; o.y = Math.max(a, Math.min(b, o.y));
  },
  _guion(f) {
    if (f === 'titulo') { $('titulo').hidden = false; this.tTitulo = 3; } if (f === 'fin') { this.indicacion(''); $('titulo').hidden = true; this.tTitulo = 0; this.leccion = 0; this.tLec = 0; }
  },

  // ---- opciones
  _opciones() {
    const O = Opciones, rango = (id, k, f) => { const e = $(id), o = e.parentElement.querySelector('output'), pinta = () => { o.textContent = f ? f(O[k]) : O[k]; }; e.value = O[k]; pinta(); e.addEventListener('input', () => { O[k] = +e.value; pinta(); this._ajusta(); }); e.addEventListener('change', () => Guardado.opciones()); };
    rango('op-sensibilidad', 'sensibilidad', v => v.toFixed(1).replace('.', ',')); rango('op-sens-mando', 'sensMando', v => v.toFixed(1).replace('.', ',')); rango('op-zona', 'zonaMuerta', v => v + ' %'); rango('op-volumen', 'volumen'); rango('op-musica', 'musica'); rango('op-efectos', 'efectos'); rango('op-voces', 'voces');
    for (const [id, k] of [['op-invertir', 'invertir'], ['op-camara', 'camaraAuto'], ['op-primera', 'primeraPersona'], ['op-pulsacion', 'pulsacion'], ['op-movimiento', 'movimientoReducido'], ['op-agua', 'aguaBrillo'], ['op-minimapa', 'minimapa'], ['op-ayuda', 'ayudaOla'], ['op-invertir-mando', 'invertirMando'], ['op-vibracion', 'vibracion'], ['op-remates', 'rematesBreves'], ['op-sigilo', 'sigiloFacil'], ['op-moto', 'motoFacil'], ['op-esquiva-facil', 'esquivaFacil'], ['op-avisos', 'avisosLentos'], ['op-combo-uno', 'comboUno'], ['op-surtidor', 'surtidorPulsa'], ['op-lanzador', 'lanzadorFacil'], ['op-lenta', 'lentaLarga'], ['op-camara-combate', 'camaraCombateAuto'], ['op-camara-fijada', 'camaraFijada'], ['op-fijar-solo', 'fijarSolo'], ['op-esprint-alterna', 'esprintAlterna']]) { const e = $(id); e.checked = O[k]; e.addEventListener('change', () => { O[k] = e.checked; this._ajusta(); Guardado.opciones(); if (k === 'vibracion' && e.checked) Mando.prueba(); }); }
    // dificultad del combate (H5.2b): debajo, qué cambia
    const queDif = () => { $('op-dificultad-que').textContent = { llana: 'menos daño y más tiempo para esquivar', marejada: 'hay que esquivar y desviar; atacan hasta tres máquinas a la vez', temporal: 'golpes muy duros, avisos mínimos y hasta cuatro máquinas a la vez' }[O.dificultad]; }; queDif();
    for (const [n, k] of [['op-palancas', 'intercambiarL3'], ['op-mini-tam', 'minimapaGrande'], ['op-mini-norte', 'minimapaNorte'], ['op-agacha', 'agachaAlterna'], ['op-texto', 'texto'], ['op-distancia', 'distanciaCamara'], ['op-calidad', 'calidad'], ['op-danio', 'danio'], ['op-mantener', 'mantenerSalto'], ['op-botones', 'botones'], ['op-dificultad', 'dificultad']]) for (const e of document.querySelectorAll(`input[name="${n}"]`)) { e.checked = e.value === String(O[k]); e.addEventListener('change', () => { O[k] = typeof O[k] === 'boolean' ? e.value === 'true' : k === 'calidad' || k === 'botones' || k === 'dificultad' ? e.value : +e.value; if (k === 'dificultad') queDif(); if (k === 'botones') { Controles.olvida(); this.repinta(); this.pintaMando(); } if (k === 'calidad') { Dibujo.automatica = e.value === 'auto'; Dibujo.ponCalidad(e.value === 'auto' ? 'alta' : e.value); } this._ajusta(); Guardado.opciones(); }); }
  },
  _ajusta() {
    const h = document.documentElement; h.style.setProperty('--texto', Opciones.texto / 100); h.dataset.texto = Opciones.texto; if (Opciones.movimientoReducido) h.dataset.movimiento = 'reducido'; else delete h.dataset.movimiento;
    if (Sonido.volumen) Sonido.volumen(); Minimapa.ajusta(); if (VegaModelo.listo) VegaModelo.pon(Opciones.vegaNueva); Neon.pon(Opciones.ciudadNeon); this._encaja();
  },
  _brota(i) { const g = $('hud-espuma').children[i]; if (g) { g.classList.remove('recarga'); void g.getBoundingClientRect(); g.classList.add('recarga'); } },

  // punto del mundo → píxeles; null si queda detrás
  proyecta(x, y, z, o) {
    const C = Camara, dx = x - C.x, dy = y - C.y, dz = z - C.z, h = Math.hypot(C.fx, C.fz) || 1e-6, rx = -C.fz / h, rz = C.fx / h, ux = -rz * C.fy, uy = h, uz = rx * C.fy, d = dx * C.fx + dy * C.fy + dz * C.fz, f = innerHeight / 2 / Math.tan(C.fov * RAD / 2);
    o.d = d; o.a = dx * rx + dz * rz; o.b = dx * ux + dy * uy + dz * uz; const k = Math.max(Math.abs(d), 0.1); o.x = innerWidth / 2 + o.a / k * f; o.y = innerHeight / 2 - o.b / k * f; return d > 0.1;
  },
  fotograma(dt) {
    Interiores.cuadro(dt);
    if (this.tMando > 0 && (this.tMando -= dt) <= 0) $('aviso-mando').hidden = true;
    if ((this.tSonido = (this.tSonido || 0) - dt) <= 0) { this.tSonido = 0.5; this._sonido(); }
    if (Juego.estado !== 'jugando') return;
    if (!Guion.fase && !Juego.escena) NivelVista.paso(dt);
    if (this.tDanio > 0 && (this.tDanio -= dt) <= 0) $('hud-danio').classList.remove('golpe'); if (this.tJusta > 0 && (this.tJusta -= dt) <= 0) $('hud-justa').classList.remove('destello');
    { const m = Opciones.movimientoReducido && Combate.tLenta > 0; if (this._v.marco !== m) { this._v.marco = m; $('hud-justa').classList.toggle('marco', m); } }
    if (this.tGuardado > 0 && (this.tGuardado -= dt) <= 0) $('aviso-guardado').hidden = true;
    const j = Jugador, en = !!Guion.fase || Juego.escena, p = this._p || (this._p = { x: 0, y: 0, d: 0, a: 0, b: 0 }), v = this._v;
    const pon = (id, k, x) => { if (v[id + k] !== x) { v[id + k] = x; $(id).style.setProperty(k, x); } }, ver = (id, si) => { if (v[id + '?'] !== si) { v[id + '?'] = si; $(id).toggleAttribute('hidden', !si); } };   // con el atributo: los SVG (la flecha del borde) no tienen .hidden
    const vista = !en && !Camara.plano && !Camara.toma && !RuedaArmas.abierta;
    ver('hud-vista', vista); ver('hud-mira', vista && Camara.primera); ver('vista-cursor', !!this.captura);
    if (v.primera !== Camara.primera || v.lejos !== Opciones.distanciaCamara) {
      v.primera = Camara.primera; v.lejos = Opciones.distanciaCamara; const n = v.primera ? 3 : v.lejos, V = ['cerca', 'media', 'lejos', 'primera persona'];
      const b = $('hud-vista');
      b.setAttribute('aria-pressed', String(v.primera));
      b.title = 'Vista actual: ' + V[n] + '. Cambiar a ' + V[(n + 1) % 4];
      b.setAttribute('aria-label', b.title);
      $('vista-actual').textContent = ['Cerca', 'Media', 'Lejos', '1.ª'][n];
    }
    if (v.calle !== Calle.quedan) {
      v.calle = Calle.quedan;
      this._txt('hud-objetivo-texto', Misiones.texto || (Calle.activo ? TL.quedan(Calle.quedan) : ''));
    }
    ver('hud-objetivo', !en && !!(Calle.activo || Misiones.texto)); ver('hud-estado', !en); ver('hud-espuma', !en && j.modo !== 'moto');
    ver('hud-moto', !en && j.modo === 'moto');
    if (j.modo === 'moto') {
      this._txt('moto-vel', Math.round(j.velH() * 3.6) + ' km/h');
      $('moto-turbo').value = Moto.reserva / CFG.moto.tTurbo;
    }
    if (en) ver('hud-marca', false);
    // jefe, ola que persigue y Rompiente
    const duelo = EncargosJefe.actual, je = !en && (Jefe.activo || !!duelo); VistaJefes.hud(duelo); ver('hud-jefe', je); if (je) { const l = this._fj || (this._fj = document.querySelectorAll('.fase-jefe')); for (let i = 0; i < 3; i++) { const q = Math.round((duelo ? EncargosJefe : Jefe).vida[i]); if (v['fj' + i] !== q) { v['fj' + i] = q; l[i].style.setProperty('--v', q); } } }
    const ti = !en && (OlaCero.corre || Misiones.reloj !== undefined); ver('hud-tiempo', ti); if (ti && !OlaCero.corre) { const q = Math.ceil(Misiones.reloj); this._txt('hud-tiempo', Math.floor(q / 60) + ':' + String(q % 60).padStart(2, '0')); if (v.poco !== q < 30) { v.poco = q < 30; $('hud-tiempo').classList.toggle('poco', v.poco); } }
    const cr = !en && !!Libre.carrera; ver('hud-carrera', cr); ver('hud-cuenta', cr && (this.tCuenta -= dt) > 0);
    if (cr) { const R = CFG.carreras, M = R.marcas[Libre.carrera.id], T = Libre.total(), q = Math.floor(T * 10); if (v.ct !== q) { v.ct = q; this._txt('hud-carrera-t', TL.tiempo(q * 100)); let i = 0; while (i < 3 && T > M[i]) i++; this._txt('hud-carrera-marca', i < 3 ? TL.hasta(R.perlas[i], M[i]) : TL.sinMarca); } ver('hud-carrera-pena', Libre.tPena > 0); }
    const ca = !en && Campanas.activa; ver('hud-campanas', ca); if (ca) { const l = this._ca || (this._ca = document.querySelectorAll('.campana')); for (let i = 0; i < 4; i++) l[i].classList.toggle('hecha', i < Campanas.n); }
    if (ti && OlaCero.corre) { this._txt('hud-tiempo', 'La ola, a ' + Math.max(0, Math.round(OlaCero.hueco() / 5) * 5) + ' m'); const q = OlaCero.hueco() < 45; if (v.poco !== q) { v.poco = q; $('hud-tiempo').classList.toggle('poco', q); } }
    ver('hud-rompiente', !en && j.modo !== 'moto' && Combate.lista(j) && j.modo !== 'rompiente');
    // armas en los huecos: icono, ficha y nombre; al intercambiar, giran (con movimiento reducido, cambian sin giro)
    Tiendas.hud(dt);
    { const r = Escenas.rotulo(), e = $('hud-rompeolas'); if (v.rot !== r) { v.rot = r; e.hidden = !r; e.textContent = r ? 'Rompeolas · ' + r : ''; } }
    ver('hud-deposito', Poderes.tiene('surtidor'));
    { const d = Math.round(Combos.deposito / HB().depositoSurtidor * 20) / 20; if (v.dep !== d) { v.dep = d; $('hud-deposito').style.setProperty('--d', d); } }
    for (let i = 0; i < 2; i++) { const id = Armas.de(i); if (v['arma' + i] !== id) { v['arma' + i] = id; const e = $('hud-arma-' + i), A = ARMAS[id]; e.querySelector('path').setAttribute('d', A.icono); e.querySelector('.lector-arma').textContent = A.nombre; if (v.armaIni && !Opciones.movimientoReducido) { e.classList.add('gira'); setTimeout(() => e.classList.remove('gira'), 150); } } } v.armaIni = true;
    // rombo de poderes: LB mantenido; el que no tiene Marea, tachado (forma, no solo color)
    const ro = !en && j.modo !== 'moto' && Entrada.tLB >= CFG.mando.rombo && Poderes.tiene('geiser'); ver('hud-rombo', ro);
    if (ro) {
      const l = this._ro || (this._ro = $('hud-rombo').children);
      for (let i = 0; i < 3; i++) {
        const id = i === 0 ? 'remolino' : i === 1 ? 'geiser' : 'rompiente';
        const coste = i === 2 ? Misiones.regalo ? 0 : Combate.precio(j) : CFG[id].coste;
        const oculto = !Poderes.tiene(id), sin = j.marea < coste - .01 && !j.gratis;
        if (l[i].hidden !== oculto) l[i].hidden = oculto;
        if (v['coste' + i] !== coste) { v['coste' + i] = coste; l[i].querySelector('small').textContent = coste; }
        if (v['ro' + i] !== sin) { v['ro' + i] = sin; l[i].classList.toggle('sin', sin); }
      }
    }
    const D = Defensa, activo = D.escala < 1;
    const pelea = !en && !cr && j.modo !== 'moto' && (D.ventana || D.expuesta || D.ventaja || D.cierre || D.ultima || Combate.enCombate() || duelo);
    ver('hud-bala', !en && !cr && j.modo !== 'moto' && Poderes.tiene('tiempoBala') && !!(pelea || activo || D.carga || D.bala));
    ver('bala-tecla', D.carga === 100 && !D.bala);
    const barra = D.bala ? Math.ceil(100 * D.bala / CFG.tiempoBala.pasos) : D.carga;
    if (v.barra !== barra) { v.barra = barra; $('bala-barra').value = barra; }
    this._txt('bala-texto', D.bala ? 'Tiempo bala · ' + (Math.ceil(D.bala * CFG.paso / CFG.tiempoBala.escala * 10) / 10).toFixed(1).replace('.', ',') + ' s' :
      activo ? 'Puntería aérea' : D.carga === 100 ? 'Tiempo bala' : 'Tiempo bala · ' + D.carga + ' %');
    ver('hud-estilo', !!pelea);
    if (pelea) {
      this._txt('estilo-grado', 'CBAS'[D.grado]);
      this._txt('estilo-aviso', D.ventana ? 'Desviar' : D.expuesta ? 'Expuesta' :
        D.cierre && D.premio ? '+' + D.premio + ' % de barra' : D.ventaja ? 'Desvío · ×1,6' : '');
    }
    // Marea y gotas
    const m = Math.round(j.marea); if (v.m !== m) { if (Math.abs((v.m2 || 0) - m) > 4) { v.m2 = m; this.cambia(); } v.m = m; pon('hud-marea', '--v', m); $('hud-marea').classList.toggle('llena', m >= 100); }
    const vi = Math.round(j.vida / j.vidaMax * 100); if (v.vi !== vi) { v.vi = vi; pon('hud-vida', '--v', vi); $('hud-vida').classList.toggle('baja', vi <= 30); $('vida-n').textContent = Math.max(j.vida > 0 ? 1 : 0, Math.round(j.vida)); this.cambia(); }
    const g0 = $('hud-espuma'); if (v.max !== j.espumaMax) { v.max = j.espumaMax; while (g0.children.length < j.espumaMax) g0.append(g0.children[0].cloneNode(true)); while (g0.children.length > j.espumaMax) g0.lastElementChild.remove(); v.e = -1; }
    this._sigilo(en,p);
    this._escora(en,p);
    // quien va a atacar fuera de la vista: flecha en el borde
    let am = null, fij = false; if (!en) for (const q of Enemigos.lista) if (q.vivo && q.tImp > 0) { const si = this.proyecta(q.p.x, q.p.y, q.p.z, p); if (!si || p.x < 30 || p.x > innerWidth - 30 || p.y < 30 || p.y > innerHeight - 30) { am = q; break; } }
    // si nadie avisa, la fijada fuera de la vista lleva su rombo en la flecha (DISENO-AIRE §6.7)
    if (!am && !en && Combos.fijada && Combos.fijada.vivo) { const f = Combos.fijada, si = this.proyecta(f.p.x, f.p.y + Enemigos.alto(f), f.p.z, p); if (!si || p.x < 30 || p.x > innerWidth - 30 || p.y < 30 || p.y > innerHeight - 30) { am = f; fij = true; } }
    ver('hud-amenaza', !!am); if (am) { let a = p.a, b = -p.b; if (Math.hypot(a, b) < 1e-3) b = 1; const w = innerWidth, h = innerHeight, k = Math.min(w * 0.4 / Math.max(1e-4, Math.abs(a)), h * 0.36 / Math.max(1e-4, Math.abs(b))), E = $('hud-amenaza'); E.style.left = (w / 2 + a * k).toFixed(0) + 'px'; E.style.top = (h / 2 + b * k).toFixed(0) + 'px'; E.style.setProperty('--giro', (Math.atan2(a, -b) * GRA).toFixed(0) + 'deg');
      // con la forma de su aviso: blanca y redonda con una punta (se puede cortar) o roja, cuadrada y con dientes (desvío corto solo en cuerpo a cuerpo)
      const bl = fij ? 'f' : !!am.corta; if (v.amBl !== bl) { v.amBl = bl; E.classList.toggle('blanca', bl === true); E.classList.toggle('fijada', fij); E.firstElementChild.setAttribute('href', fij ? '#i-fijada' : bl ? '#i-amenaza' : '#i-amenaza-roja'); } }
    const e = Math.floor(j.espuma); if (v.e !== e) { v.e = e; const g = $('hud-espuma'); Array.from(g.children).forEach((q, i) => q.classList.toggle('activa', i < e)); g.classList.toggle('llena', e >= j.espumaMax); g.setAttribute('aria-label', `Espuma: ${e} de ${j.espumaMax}`); this.cambia(); }
    if (this.tVacia > 0 && (this.tVacia -= dt) <= 0) $('hud-espuma').classList.remove('vacia');
    if (!en && Vera.W) {
      const W = Vera.W, r = Camara.giro, lado = -0.85;
      if (Camara.primera) { p.x = innerWidth * 0.44; p.y = innerHeight * 0.54; }
      else this.proyecta(W.x + Math.cos(r) * lado, W.y + 1.75, W.z + Math.sin(r) * lado, p);
      const E = $('hud-espuma'); v.ex = tiende(v.ex === undefined ? p.x : v.ex, p.x, 0.05, dt); v.ey = tiende(v.ey === undefined ? p.y : v.ey, p.y, 0.05, dt); E.style.left = v.ex.toFixed(1) + 'px'; E.style.top = limita(v.ey, 40, this.tope || this._tope()).toFixed(1) + 'px'; }
    if (this.borde && Entrada.dispositivo !== 'mando') Entrada.raton(this.borde * 900 * dt, 0);
    this.quieto += dt; const re = this.quieto > 4 && !pelea && !activo; if (v.re !== re) { v.re = re; $('hud-estado').classList.toggle('reposo', re); }
    // objetivo
    const s = Misiones.sitio;
    let mx, my;
    const hay = !en && !!s; ver('hud-marca', hay); ver('hud-distancia', hay);
    if (hay) {
      if ((this.tDist -= dt) <= 0) { this.tDist = 0.2; { const m = Math.round(Misiones.dist) + ' m'; this._txt('hud-distancia', m); this._txt('hud-marca-m', m); } }
      const si = this.proyecta(s.x, s.y + Math.min(2, Misiones.dist * 0.2), s.z, p), w = innerWidth, h = innerHeight, M = 0.06; let x = p.x, y = p.y, fuera = !si || x < w * M || x > w * (1 - M) || y < h * 0.12 || y > h * 0.88;
      if (fuera) { let a = p.a, b = -p.b; if (!si && Math.abs(a) < 1e-3) a = 1; const k = Math.min((w * (0.5 - M)) / Math.max(1e-4, Math.abs(a)), (h * 0.38) / Math.max(1e-4, Math.abs(b))); x = w / 2 + a * k; y = h / 2 + b * k; }
      // nunca encima de la interfaz; si se aparta mucho, lleva la punta que dice hacia dónde está
      p.x = x; p.y = y; this.esquiva(p); if (Math.hypot(p.x - x, p.y - y) > 24) fuera = true; mx = x = p.x; my = y = p.y;
      const gi = fuera ? Math.atan2(!si && Math.abs(p.a) < 1e-3 ? 1 : p.a, p.b) * GRA : 0;
      const el = $('hud-marca'); el.style.left = x.toFixed(1) + 'px'; el.style.top = y.toFixed(1) + 'px'; if (v.f !== fuera) { v.f = fuera; el.classList.toggle('fuera', fuera); } pon('hud-marca', '--giro', gi.toFixed(0) + 'deg');
    }
    Destinos.hud(en, mx, my); Minimapa.fotograma(dt);
    const ra = this.tRadio > 0; if (v.ra !== ra) { v.ra = ra; this._encaja(); }
    // radio
    if (this.tRadio > 0) { this.tRadio -= dt; if (this.tRadio <= 0) $('hud-radio').hidden = true; }
    else if (this.cola.length && this.tAviso <= 0 && !Guion.fase) { const [q, t] = this.cola.shift(), r = $('hud-radio'); r.dataset.voz = q; r.querySelector('#hud-radio-nombre span').textContent = q === 'vera' ? 'Vega' : q[0].toUpperCase() + q.slice(1); this._txt('hud-radio-texto', t); r.hidden = true; void r.offsetWidth; r.hidden = false; this._encaja(); this.tRadio = 1.5 + t.length * 0.06; Eventos.emite('habla', q, t); }
    if (this.tAviso > 0 && (this.tAviso -= dt) <= 0) { $('hud-mision').hidden = true; const q = this.avisos.shift(); if (q) this.aviso(q[0], q[1]); }
    if (this.tTitulo > 0 && (this.tTitulo -= dt) <= 0) $('titulo').hidden = true;
    const pe = this.tPerlas > 0 && !en; this.tPerlas -= dt; ver('hud-perlas', pe);
    this._lecciones(dt);
  },
  // Una tecla cada vez, y solo cuando sirve. Se apaga al usarla.
  lecciones: [
    { t: 'Corre y salta con|[salto]', cuando: j => j.modo === 'suelo', hecha: 'salta' },
    { t: 'Tras saltar desde el suelo, toca otra vez|[salto]|para el doble salto', cuando: j => j.modo === 'aire' && j.dobleSalto && j.v.y > -4, hecha: 'dobleSalto' },
    { t: 'Al caer, mantén|[salto]|y suelta hacia arriba', cuando: j => j.modo === 'aire' && j.v.y < -6 && j.p.y - Mundo.suelo(j.p.x, j.p.z, j.p.y) > 12, hecha: 'limpia' },
    { t: 'Pulsa|[planeo]|para planear y otra vez para dejarlo', cuando: j => j.modo === 'aire' && !j.planea && !j.saltoCombate && j.tAire > 0.6 && j.v.y < -3, hecha: 'planeo' },
    { t: 'Pulsa|[geiser]|y el Géiser te lanza hacia arriba', cuando: j => Poderes.tiene('geiser') && j.marea >= 25 && j.p.y < 60, hecha: 'geiser' },
    { t: 'Pulsa|[picado]|para caer en picado', cuando: j => j.modo === 'aire' && j.p.y > 70, hecha: 'picado' },
  ],
  // en el agua (H5.1): no van en fila (saldrían después de todas las de arriba); cada una sale cuando toca y se apaga al hacerla
  _escora(oculta, p) {
    const j = Jugador, c = Combos;
    let n = 0;
    if (!oculta && !c.silencioso && !c.remate) {
      const volcada = !c.golpe && c._volcada(j), sorpresa = !volcada && c.candidata(), blanco = volcada || sorpresa;
      for (const e of Enemigos.lista) {
        if (!e.vivo || e.retenida || n >= this.marcas.length ||
            e !== blanco && e !== c.fijada && !e.zozobra && !(e.jefe && e.escora)) continue;
        if (!this.proyecta(e.p.x, e.p.y + Enemigos.alto(e) + e.C.radio + .6, e.p.z, p)) continue;
        if (p.x < 0 || p.x > innerWidth || p.y > innerHeight || !c._vista(e, j)) continue;
        const el = this.marcas[n++], [titulo, tecla, barra] = el.children;
        const texto = e === sorpresa ? 'Silencioso' : e.zozobra ? 'Aturdida' : 'Escora';
        if (titulo.textContent !== texto) titulo.textContent = texto;
        tecla.hidden = e !== blanco;
        if (!tecla.hidden) {
          const ficha = Controles.ficha('golpe');
          if (el.ficha !== ficha) { el.ficha = ficha; Controles.pinta(tecla, '[golpe]| Rematar'); }
        }
        barra.hidden = e === sorpresa;
        barra.style.setProperty('--carga', (e.zozobra ? 100 : 100 * e.escora / e.escoraMax) + '%');
        el.hidden = false;
        el.style.left = limita(p.x, 78 * Opciones.texto / 100, innerWidth - 78 * Opciones.texto / 100) + 'px';
        el.style.top = Math.max(75 * Opciones.texto / 100, p.y) + 'px';
      }
    }
    for (; n < this.marcas.length; n++) this.marcas[n].hidden = true;
  },
  _sigilo(oculta,p) {
    const w = innerWidth, h = innerHeight, margen = 27 * Opciones.texto / 100;
    const marca = oculta ? null : Combos.candidata?.();
    let n = 0, cerca = false;
    if (!oculta) for (const e of Enemigos.lista) {
      if (!e.percibe || !e.vivo || e.entrada > 0 || e.dist > CFG.sigilo.dibuja || e.retenida) continue;
      if (e.alerta !== 'combate') cerca = true;
      const tipo = e === marca ? 'espalda' : e.alerta;
      if (tipo === 'calma' || tipo === 'combate' && !e.rojo || n >= this.ojos.length) continue;
      const el = this.ojos[n++], si = this.proyecta(e.p.x,e.p.y+Enemigos.alto(e)+.9,e.p.z,p);
      const fuera = !si || p.x < margen || p.x > w-margen || p.y < margen || p.y > h-margen;
      let x = p.x, y = p.y;
      if (fuera) {
        const a = p.a, b = Math.abs(a)+Math.abs(p.b)<.001 ? 1 : -p.b;
        const k = Math.min((w/2-margen)/Math.max(.001,Math.abs(a)),(h/2-margen)/Math.max(.001,Math.abs(b)));
        x = w/2+a*k; y = h/2+b*k; el.style.setProperty('--giro',Math.atan2(a,-b)+'rad');
      }
      // Deja libre la esquina de Vida, Marea y el nivel, también con el texto al 150 %.
      if (x < Math.min(w, 410)) y = Math.min(y,h-105-margen);
      const nivel = tipo === 'busca' ? e.busca/e.sentidos.busca : e.ojo;
      el.hidden = false;
      const clase = 'ojo-sigilo ' + tipo + (fuera ? ' fuera' : '');
      if (el.className !== clase) {
        el.className = clase;
        if (tipo === 'espalda') el.querySelector('.marca-golpe path').setAttribute('d', ARMAS[Armas.de(0)].icono);
        el.setAttribute('aria-label', tipo === 'espalda' ? 'Golpe silencioso' : tipo === 'busca' ? 'Te busca' : tipo === 'combate' ? 'Te ha visto' : 'Sospecha');
      }
      el.style.setProperty('--nivel', (75-50*nivel)+'%');
      el.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px) translate(-50%,-50%)';
    }
    for (; n < this.ojos.length; n++) this.ojos[n].hidden = true;
    const icono = $('hud-visibilidad'); icono.hidden = !cerca;
    if (cerca) {
      const k = Sigilo.exposicion, clase = k < .3 ? 'oculta' : k <= .6 ? 'penumbra' : 'visible';
      if (clase !== icono.className) {
        icono.className = clase;
        icono.title = k < .3 ? 'Escondida' : k <= .6 ? 'En penumbra' : 'Muy visible';
        icono.setAttribute('aria-label',icono.title);
      }
    }
  },
  leccionesAgua: [
    { t: 'Mantén|[salto]|para subir y |[picado]|para bajar', cuando: j => j.modo === 'nado' && !Nado.buceando(j), hecha: 'bucea' },
    { t: 'Sube rápido y saldrás volando', cuando: j => j.modo === 'nado' && j.tBuceo > 3, hecha: 'delfin' },
    { t: 'Acércate al muelle para subir', cuando: j => j.modo === 'nado' && !Nado.buceando(j) && Nado.cercaMuelle(j, 3), hecha: 'aupa' },
  ],
  leccionesAire: [
    { t: 'Pulsa|[haz]|para fijar una máquina', cuando: j => !Combos.fijada && !!Combate.enCombate(), hecha: 'fija' },
    { t: () => Entrada.dispositivo === 'mando' ? 'Para cambiar de máquina, mueve|[mirar]|a un lado' : 'Para cambiar de máquina, pulsa Tab', cuando: j => !!Combos.fijada && Enemigos.lista.filter(e => e.vivo && !e.practica && e.dist < 25).length > 1, hecha: 'cambiaFija' },
    { t: 'Pulsa|[planeo]|para planear y otra vez para dejarlo', cuando: j => j.modo === 'aire' && !j.planea && j.saltoCombate && j.tAire > 0.4, hecha: 'planeo' },
    { t: 'En el aire,|[golpe]|encadena golpes y|[fuerte]|remata contra el suelo', cuando: j => j.modo === 'aire' && Combos.aireN > 0, hecha: 'remateAire' },
    { t: 'En el aire, mantén|[fuerte]|para volver a lanzarla', cuando: j => j.modo === 'aire' && !!Combos.remateP, hecha: 'lanzaAire' },
  ],
  _aire() {
    if (!this._aireOidas) { this._aireOidas = {}; for (const l of this.leccionesAire) Eventos.cuando(l.hecha, (...a) => { if (l.hecha !== 'fija' || a[0]) this._aireOidas[l.hecha] = true; }); }
    if (this.tRadio > 0 || this.tAviso > 0 || Misiones.id === 'm1' && Misiones.fase === 0) return false;
    const j = Jugador, l = this.leccionesAire.find(q => !this._aireOidas[q.hecha] && q.cuando(j));
    if (!l) return false; this.indicacion(typeof l.t === 'function' ? l.t() : l.t); return true;
  },
  _agua(dt) {
    if (!this._aguaOidas) { this._aguaOidas = {}; for (const l of this.leccionesAgua) Eventos.cuando(l.hecha, () => { this._aguaOidas[l.hecha] = true; }); }
    const j = Jugador; if (!Nado.enAgua(j)) { if (this.lecAgua) { this.lecAgua = null; this.indicacion(''); } return false; }
    const libre = this.tRadio <= 0 && this.tAviso <= 0, l = this.leccionesAgua.find(q => !this._aguaOidas[q.hecha] && q.cuando(j)) || null;
    this.lecAgua = l; this.indicacion(libre && l ? l.t : ''); return true;
  },
  _lecciones(dt) {
    if (Guion.fase) {
      const f = Guion.fase, j = Jugador, ola = j.modo === 'ola', sube = ola && Ola.a > 0.3;
      this.indicacion(f === 'faro' ? 'Mira alrededor|[mirar]|y salta del faro|[mover]|[salto]' : sube ? 'Suelta al subir|[salto]' : ola ? 'Mantén|[salto]' : j.modo === 'nado' ? 'Mantén|[salto]|y una ola te saca del agua' : j.modo === 'aire' && j.v.y < 2 ? 'Al caer, mantén|[salto]' : j.modo === 'aire' ? '' : 'Sigue los aros hacia el paseo');
      return;
    }
    if (Juego.escena) { this.indicacion((Escenas.activa ? Escenas.t : Misiones.t) > 1.2 ? 'Saltar la escena|[escena]' : ''); return; }
    if (NivelVista.indica(dt)) return;
    if (Jugador.modo === 'moto') {
      const ayuda = Moto.acuatica && Moto.tAgua < 4 ? 'Mantén|[salto]|para impulsarte con una ola' :
        Moto.acuatica && Moto.tAgua < 8 ? 'Acelera hacia una escalerilla para salir del canal' :
        Moto.tocada > 0 && (this.tTocada = (this.tTocada || 0) + (this.tRadio > 0 ? 0 : dt)) < 5 ? 'Un choque deja sin fuerza a la Galerna' :
        Moto.t < 4 ? 'Acelera|[acelerar]|Frena|[frenar]|Bájate|[moto]' :
        Moto.t < 8 ? 'En marcha, pulsa|[moto]|para saltar con la velocidad de la moto' : '';
      this.indicacion(this.tRadio > 0 ? '' : ayuda); return;
    }
    if (Estaciones.banco) { this.indicacion('Muévete para levantarte'); return; }
    if (Estaciones.bancoCerca()) { this.indicacion('[moto]|Sentarse'); return; }
    if (Tiendas.aqui) { this.indicacion(Tiendas.ayuda(dt)); return; }
    // sin tapar la lección de la misión, que en la M1 enseña a moverse
    if (Moto.disponible() && Moto.distancia() < CFG.moto.cerca && this.tRadio <= 0 && !(Misiones.leccion && (Misiones.fija || Misiones.t < 13))) {
      this.indicacion('Pulsa|[moto]|para subir a la Galerna'); return;
    }
    if (Libre.carrera || Libre.pista) { this.indicacion(Libre.pista); return; }
    if (Misiones.id === 'm1' && (this.tRadio > 0 || this.tAviso > 0)) { this.indicacion(''); return; }
    // la de la misión va primero: se apaga al rato o en cuanto se cumple la fase
    if (Misiones.leccion) { const t = Misiones.t; if (Misiones.fija) { this.indicacion(Misiones.leccion); return; } if (t > 1.5 && t < 13 && this.tAviso <= 0) { this.indicacion(Misiones.leccion); return; } if (t < 1.5) { this.indicacion(''); return; } }
    if (this.tRadio <= 0 && this.tAviso <= 0) { const c = Tiendas.ayuda(dt); if (c) { this.indicacion(c); return; } }
    { const c = Escenas.consejo(dt); if (c) { this.indicacion(c); return; } }
    if (this._agua(dt)) return;            // las del agua salen también en una partida cargada (las de la fila, solo tras el guion)
    if (!this.olaExplicada && Jugador.modo === 'aire' && Juego.t - this.sueltaOla < 1.5 && !Jugador.dobleSalto &&
        this.tRadio <= 0 && this.tAviso <= 0 && !Combate.olaDePelea()) {
      this.indicacion(Ola.puede(Jugador) ? 'La ola anula el doble salto. Mantén|[salto]|para enlazar otra' :
        'Para volver a hacer un doble salto, salta desde el suelo');
      this.tAyudaOla = (this.tAyudaOla || 0) + dt;
      this.olaExplicada = this.tAyudaOla >= 3;
      return;
    }
    if (this._aire()) return;
    // la del Golpe de mar (DISENO-SALTO-OLA §8): la primera vez que hay máquinas cerca con 20 de Marea; 8 s como mucho, o hasta usarlo
    if (this.tGolpeMar === undefined) { this.tGolpeMar = 0; Eventos.cuando('golpeMar', () => { this.tGolpeMar = 9; }); }
    if (this.tGolpeMar < 8 && this.tRadio <= 0 && this.tAviso <= 0 && Combate.olaDePelea() && Jugador.marea >= CFG.saltoOla.golpeMar.marea) { this.tGolpeMar += dt; this.indicacion('Cerca de las máquinas, mantén|[salto]|al saltar y una ola las tumba'); return; }
    if (this.leccion === undefined || this.leccion >= this.lecciones.length) { if (this.indica) this.indicacion(''); return; }
    if (!this._oidas) { this._oidas = {}; for (const l of this.lecciones) Eventos.cuando(l.hecha, () => { this._oidas[l.hecha] = true; }); }
    if (Entrada.tiene('picado') && Jugador.modo === 'aire') this._oidas.picado = true;
    // fuera de la fila: solo sale al pisar la calzada, y no puede frenar a las demás. 6 s como mucho, o hasta llamarla
    if (this.tLlama === undefined) { this.tLlama = 0; Eventos.cuando('llamaMoto', () => { this.tLlama = 6; }); }
    if (this.tLlama < 6 && this.tRadio <= 0 && this.tAviso <= 0 && Moto.disponible() && !Combate.enCombate() && Moto.enCalzada()) {
      this.tLlama += dt; this.indicacion('En la carretera, pulsa|[moto]|y la Galerna aparece a tu lado'); return;
    }
    const l = this.lecciones[this.leccion]; if (this._oidas[l.hecha]) { this.leccion++; this.tLec = 0; this.indicacion(''); return; }
    this.tLec += dt; const libre = this.tRadio <= 0 && this.tAviso <= 0 && this.tLec > 1.2; this.indicacion(libre && l.cuando(Jugador) ? l.t : '');
  },

  // ---- teclado o mando: las ayudas enseñan lo que se está usando
  dispositivo(d) {
    if (Entrada.dispositivo === d) return; Entrada.dispositivo = d; document.documentElement.dataset.entrada = d;
    if (d === 'mando') { this.borde = 0; const t = this._arriba(); if (t && !t.contains(document.activeElement)) this.mueve(0); }
    this.repinta();
  },
  // vuelve a pintar todo lo que enseña una tecla o un botón
  repinta() {
    const h = this.indica; this.indica = null;
    if (!$('tienda').hidden) Tiendas._pinta();
    if ($('hud-indicacion').classList.contains('entrega')) { if (!NivelVista.indica(0)) this.indicacion(''); }
    else this.indicacion(h);
    Controles.pinta($('mapa-ayuda'), Entrada.dispositivo === 'mando' ?
      'Mueve la palanca derecha y pulsa |[aceptar]| para marcar o quitar' :
      'Haz clic o selecciona «Marcar» y usa las flechas y |[aceptar]');
    for (const e of document.querySelectorAll('[data-tecla]')) e.innerHTML = Controles.ficha(e.dataset.tecla);
    if (!$('combos-lista').hidden) this._combos();
    const dl = $('controles-lista'), F = Controles.ficha.bind(Controles); let s = '';
    const filas = Jugador.modo === 'moto' ? [['Dirigir', 'dirigir'], ['Mirar alrededor', 'mirar'], ['Acelerar', 'acelerar'], ['Frenar y dar marcha atrás', 'frenar'], ['Saltar', 'salto'], ['Derrapar', 'esquiva'], ['Turbo', 'esprint'], Moto.acuatica ? ['Mantener para impulsar la moto con una ola', 'salto'] : ['Caballito al acelerar', 'atras'], ['Bajarse', 'moto'], ['Beber agua de azahar', 'beber'], ['Cambiar de vista', 'vista'], ['Mapa', 'mapa'], ['Pausa', 'pausa']] : [['Moverse', 'mover'], ['Mirar alrededor', 'mirar']].concat(['vista', 'salto', 'esprint', 'planeo', 'picado', 'golpe', 'fuerte', 'esquiva', 'desvio', 'tiempoBala', 'surtidor', 'intercambia', 'beber', 'geiser', 'remolino', 'rompiente', 'haz', 'moto', 'mapa', 'pausa'].map(a => [Controles.PAUSA[a] || Controles.LARGO[a], a]));
    for (const [t, a] of filas) if (Poderes.tiene(a)) s += `<dt>${a === 'surtidor' && Opciones.surtidorPulsa ? 'Surtidor por pulsación' : t}</dt><dd>${F(a)}</dd>`;
    dl.innerHTML = s; $('hud-rompiente-tecla').innerHTML = F('rompiente');
    Arbol.teclaRama(); NivelVista.pausa();
    if (Arbol.activo()) Arbol.poderes();
    if (this.fueraEstado) this._fuera();
    this._sonido();
  },
  // ---- menús con el mando
  botonMenu(i) {
    if (Foto.activa) { Foto.tecla('Mando' + i); return; }      // modo foto con mando (Raül, z23): A guarda, B sale, X filtro, Y franjas
    if (Controles.espera) { if (i === 1) Controles.cancela(); return; }
    if (i === 2 && Destinos.activa()) { Destinos.marca(); return; }
    if (i === 3 && Arbol.activo()) { Arbol.efectos(); return; }
    if (i === 0) { const t = this._arriba(), f = document.activeElement; if (t && f && t.contains(f) && f !== document.body) { if (!(f.type === 'range')) f.click(); } else this.mueve(0); }
    else if (i === 1) this.tecla('Escape', true);
    else if (i === 8 || i === 9) this.tecla(MANDO[i], true);
  },
  // flechas y cruceta: 12 arriba, 13 abajo, 14 izquierda, 15 derecha; 0 solo enfoca la primera acción si no hay nada
  mueve(d, teclado) {
    if (Foto.activa) return;      // en el modo foto las palancas vuelan y miran: no mueven el foco (la cruceta arriba llega por botonMenu)
    const t = this._arriba(), f = document.activeElement; if (!t) return;
    if (!d || !t.contains(f) || f === document.body) { const l = this._enfocables(t); if (l.length) l[0].focus({ preventScroll: false }); return; }
    if (teclado && f === $('btn-marcar') && Destinos.activa()) {
      Destinos.mueve(Destinos.x+(d===14?-10:d===15?10:0), Destinos.z+(d===12?-10:d===13?10:0)); return;
    }
    if (t.id === 'mapa' && Arbol.mueve(f, d)) return;
    const arriba = d === 12 || d === 14 ? -1 : 1;
    if (f.classList.contains('ranura')) {                 // Controles: arriba y abajo sin cambiar de columna
      const l = Array.from(t.querySelectorAll('.ranura')), col = f.dataset.col;
      if (d === 14 || d === 15) { const o = f.closest('.fila-tecla').querySelector(`.ranura[data-col="${d === 14 ? 0 : 1}"]`); if (o) o.focus(); return; }
      const i = l.indexOf(f); for (let k = i + arriba; k >= 0 && k < l.length; k += arriba) if (l[k].dataset.col === col) { l[k].focus(); return; }
      this._foco(arriba); return;
    }
    if (!teclado && (d === 14 || d === 15)) {             // izquierda y derecha cambian deslizadores, segmentos e interruptores
      if (f.type === 'range') { const v = limita(+f.value + (d === 15 ? 1 : -1) * +f.step, +f.min, +f.max); if (v !== +f.value) { f.value = v; f.dispatchEvent(new Event('input')); f.dispatchEvent(new Event('change')); } return; }
      if (f.type === 'radio') { const l = Array.from(document.querySelectorAll(`input[name="${f.name}"]`)), o = l[l.indexOf(f) + (d === 15 ? 1 : -1)]; if (o) { o.checked = true; o.focus(); o.dispatchEvent(new Event('change')); } return; }
      if (f.type === 'checkbox') { if (!f.disabled && f.checked !== (d === 15)) { f.checked = d === 15; f.dispatchEvent(new Event('change')); } return; }
    }
    this._foco(arriba);
  },
  _enfocables(e) { return Array.from(e.querySelectorAll('button,input,a')).filter(q => q.offsetParent && !q.disabled && q.tabIndex !== -1 && (q.type !== 'radio' || q.checked)); },
  // devuelve el foco al último botón del menú abierto (o al primero) si se ha perdido
  _recupera() {
    if (Juego.estado === 'jugando' && !this.pila.length) return;
    const t = Foto.activa ? $('foto') : this._arriba(), u = this.ultimo; if (!t || t.contains(document.activeElement)) return;
    const q = u && t.contains(u) && u.offsetParent && !u.disabled ? u : this._enfocables(t)[0];
    if (q) q.focus({ preventScroll: true });
  },
  desplaza(px) {
    const t = this._arriba(); if (!t) return;
    const entera = t.id === 'carta' || t.id === 'mapa' && t.scrollHeight > t.clientHeight;
    // con pestañas hay más de un .desplaza: el que se ve (Perlas o Armas)
    const panel = Arbol.activo() ? Arbol.panel() : entera ? t : Array.from(t.querySelectorAll('.desplaza')).find(q => q.offsetParent) || t;
    panel.scrollTop += px;
  },
  saltaEscena() { if (Juego.estado !== 'jugando') return; if (Guion.fase) Guion.termina(true); else if (Juego.escena) Juego.saltaEscena = true; },
  // ---- conexión del mando
  avisoMando(t, s) { const e = $('aviso-mando'); Controles.pinta(e.querySelector('span'), t); e.hidden = false; this.tMando = s || 3; },
  mando(si) {
    this.pintaMando(); Controles.olvida(); this.repinta();
    if (si) { this.avisoMando(TM.conectado); if (this.fueraEstado) { this.fueraEstado = 'vuelve'; this._fuera(); } return; }
    if (Entrada.dispositivo === 'mando') this.dispositivo('teclado');
    if (Juego.estado === 'jugando') { Juego.pausa(true); this.fueraEstado = 'fuera'; this._fuera(); $('btn-seguir').focus({ preventScroll: true }); }
    else this.avisoMando(TM.desconectado);
  },
  // la línea de la pausa cuando se ha ido el mando; se quita al seguir
  _fuera() {
    const e = $('pausa-mando'), q = Juego.estado === 'pausa' ? this.fueraEstado : null; if (!q) this.fueraEstado = null; e.hidden = !q; if (!q) return;
    Controles.pinta($('pausa-mando-1'), q === 'fuera' ? TM.fuera : TM.vuelve); e.classList.toggle('vuelve', q === 'vuelve'); $('pausa-mando-2').hidden = q !== 'fuera';
  },
  pintaMando() {
    const c = Mando.conectado(), v = $('op-vibracion'), puede = Mando.puede();
    $('op-mando-estado').textContent = TM.estado(c && Mando.tipo());
    v.disabled = c && !puede; $('op-vibracion-nota').textContent = !c ? TM.sinMando : puede ? '' : TM.sinVibrar; $('op-vibracion-nota').hidden = c && puede;
  },
  // si se empezó con el mando, el navegador no deja sonar: se avisa hasta que suene
  // en el menú, en el pie; jugando, en el aviso del mando
  _sonido() {
    const c = Sonido.c, mudo = !Juego.pruebas && Entrada.dispositivo === 'mando' && !!c && c.state !== 'running', p = $('menu-pie');
    if (p.dataset.sonido === String(mudo)) return; p.dataset.sonido = mudo;
    p.textContent = mudo ? TM.sonido : Guardado.disponible ? '© 2026 Raül Torres' : '© 2026 Raül Torres · Este navegador no deja guardar: la partida se perderá al cerrar.';
    if (mudo && c && Juego.estado === 'jugando') this.avisoMando(TM.sonido, 6);
  },
  // el primer clic o la primera tecla, también en el título, arranca el sonido: así suena allí la música (el navegador no deja antes)
  _despierta() { const c = Sonido.c; if (c) { if (c.state === 'suspended') c.resume(); } else if (Juego.estado === 'menu') { try { Sonido.despierta(); } catch (e) {} } },
};
