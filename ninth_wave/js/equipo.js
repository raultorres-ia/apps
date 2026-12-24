// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · Equipo: el inventario de Vega. Una sola pantalla para las dos casillas de armas, la ropa, la pintura y la estela de la
// Galerna y los frascos, con Vega (o la moto) a la vista mientras se elige. Se abre con su tecla, con LB + Menú, desde la pausa y desde
// el mapa. Aquí no se compra: lo que falta dice dónde se consigue. Los datos siguen en Armas y Tiendas; esto solo es la pantalla.
'use strict';
const Equipo = {
  RANURAS: [
    { id: 'ligero', nombre: 'Golpe ligero', arma: 0 }, { id: 'fuerte', nombre: 'Golpe fuerte', arma: 1 },
    { id: 'ropa', nombre: 'Ropa', lista: 'ropa', tienda: 1, muestra: ['chaqueta', 'capucha', 'ribete', 'botas'] },
    { id: 'pintura', nombre: 'Galerna · pintura', lista: 'pintura', tienda: 2, muestra: ['carroceria', 'borda', 'asiento'], moto: true },
    { id: 'estela', nombre: 'Galerna · estela', lista: 'estela', tienda: 2, muestra: ['estela'], moto: true },
  ],
  abierto: false, ranura: 0, directo: false, giro: 0, t: 0, antes: null,
  empieza() {
    if (!$('equipo')) return;
    $('equipo-ranuras').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { this.ranura = +b.dataset.i; this._pinta(); this._encuadra(); $('equipo-lista').scrollTop = 0; } });
    $('equipo-lista').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) this._elige(b); });
    $('btn-equipo-volver').addEventListener('click', () => this.cierra());
    $('btn-pausa-equipo').addEventListener('click', () => this.abre());
  },
  puede() { return !Interfaz.pila.length && (Juego.estado === 'pausa' || Juego.estado === 'jugando' && !Guion.fase && !Juego.escena && !Combos.remate); },
  abre(ranura) {
    if (!$('equipo') || !this.puede()) return;
    this.directo = Juego.estado === 'jugando'; if (this.directo) Juego.pausa(true);
    if (ranura !== undefined) this.ranura = ranura; $('equipo-aviso').textContent = '';
    const C = Camara; this.antes = [C.x, C.y, C.z, C.fx, C.fy, C.fz, C.fov, C.primera]; this.abierto = true; this.t = 0;
    this._pinta(); Interfaz._protege(); Interfaz.abre('equipo'); this._encuadra();
    ($('equipo-ranuras').querySelector('[aria-selected="true"]') || $('btn-equipo-volver')).focus({ preventScroll: true });
  },
  cierra() {
    if (!this.abierto || Interfaz._pronto() || Interfaz.pila.at(-1)?.id !== 'equipo') return;
    this.abierto = false; const a = this.antes, C = Camara; if (a) { C.primera = a[7]; C._guarda(Jugador, a[0], a[1], a[2], a[3], a[4], a[5], a[6]); }
    Interfaz.vuelve(); if (this.directo) { this.directo = false; Interfaz.sigue(); }
  },
  // la tienda pide prestada la cámara del vestidor para su probador
  presta(moto) { const C = Camara; this.antes = [C.x, C.y, C.z, C.fx, C.fy, C.fz, C.fov, C.primera]; this.prestada = true; this._encuadra(moto); },
  devuelve() { if (!this.prestada) return; this.prestada = false; const a = this.antes, C = Camara; if (a) { C.primera = a[7]; C._guarda(Jugador, a[0], a[1], a[2], a[3], a[4], a[5], a[6]); } },
  // ---- la cámara del vestidor: delante de Vega (o de la Galerna), con ella a la izquierda del panel. Prueba ocho ángulos y se queda
  // con el primero que no cruza una pared
  _encuadra(moto = this.RANURAS[this.ranura].moto) {
    const j = Jugador, m = moto && j.modo !== 'moto';      // la Galerna, esté donde esté: con el tope de 45 m, en el probador de La Lonja salía Vega (probador, cola de las 19:24)
    const x = m ? Moto.p.x : j.p.x, y = (m ? Moto.p.y : j.p.y) + (m ? .7 : 1.02), z = m ? Moto.p.z : j.p.z, rumbo = m ? Moto.rumbo : Vera.rv ?? j.rumbo, d = m || j.modo === 'moto' ? 4.2 : 3.1;
    const s = this._s || (this._s = { t: 1, nx: 0, ny: 0, nz: 0, id: -1, movil: null }); let mejor = .35, kt = 0;
    for (const a of [.35, -.35, .95, -.95, 1.7, -1.7, 2.5, PI]) {
      s.t = 1; Mundo.barre(x, y, z, Math.sin(rumbo + a) * d, .25, -Math.cos(rumbo + a) * d, .22, .44, s);
      if (s.t >= 1) { mejor = a; kt = 1; break; } if (s.t > kt) { kt = s.t; mejor = a; }
    }
    this.cx = x; this.cy = y; this.cz = z; this.ang = rumbo + mejor; this.dist = Math.max(1.3, d * Math.min(1, kt) - (kt < 1 ? .3 : 0)); this.t = 0;
  },
  fotograma(dt) {
    if (!this.abierto && !this.prestada) return;
    if (this.prestada && !this.abierto) { if (Interfaz.pila.at(-1)?.id !== 'tienda') { this.prestada = false; Tiendas.prueba = null; if (this.antes) Camara.primera = this.antes[7]; return; } }
    else if (Interfaz.pila.at(-1)?.id !== 'equipo') { this.abierto = false; if (this.antes) Camara.primera = this.antes[7]; return; }      // la cerró otra cosa (menú, derrota)
    this.t += dt; const a = this.ang + (Opciones.movimientoReducido ? 0 : Math.sin(this.t * .35) * .16), d = this.dist, C = Camara;
    const px = this.cx + Math.sin(a) * d, pz = this.cz - Math.cos(a) * d, py = this.cy + .25;
    // mira al sujeto desplazado a su derecha en pantalla: así queda en el tercio izquierdo, fuera del panel
    let fx = this.cx - px, fz = this.cz - pz; const l = Math.hypot(fx, fz) || 1; fx /= l; fz /= l;
    const k = innerWidth > 700 ? .30 * d : 0, tx = this.cx - fz * k, tz = this.cz + fx * k; let gx = tx - px, gy = this.cy - .05 - py, gz = tz - pz; const g = Math.hypot(gx, gy, gz) || 1;
    C.primera = false; C._guarda(Jugador, px, py, pz, gx / g, gy / g, gz / g, 46);
  },
  // ---- lo que se ve
  _maestria(id) {
    const n = Maestria.nivel(id), b = Maestria.bajas(id), sig = Maestria.UMBRAL[n + 1];
    return '<span class="maestria"><i aria-hidden="true">' + '★'.repeat(n) + '☆'.repeat(3 - n) + '</i> Maestría ' + n + ' de 3' + (n ? ' · +' + Math.round(Maestria.BONO * n * 100) + ' % de daño' : '') + (sig ? ' · ' + b + ' de ' + sig + ' máquinas hundidas' : '') + '</span>';
  },
  _barras(n) { return '●'.repeat(n) + '○'.repeat(5 - n); },
  _muestra(r, a) { return '<span class="muestra" aria-hidden="true">' + r.muestra.map(k => a.colores[k]).filter(Boolean).map(c => '<i style="background:' + c + '"></i>').join('') + '</span>'; },
  _pinta() {
    const p = Guardado.partida, h = Armas.huecos(), j = Jugador, B = CFG.tiendas.bebida;
    $('equipo-saldo').textContent = Guardado.saldo();
    $('equipo-datos').innerHTML = '<span><b>Nivel ' + (p.nivel || 1) + '</b></span><span>Vida <b>' + Math.round(j.vida) + ' / ' + j.vidaMax + '</b></span><span>Agua de azahar <b>' + p.tiendas.bebidas + ' / ' + B.max + '</b></span>' + (p.gatos && p.gatos.length ? '<span>Gatos <b>' + p.gatos.length + '</b></span>' : '');
    $('equipo-ranuras').innerHTML = this.RANURAS.map((r, i) => {
      const que = r.lista ? Tiendas.puesto(r.lista).nombre : ARMAS[h[r.arma]].nombre;
      const ico = r.lista ? this._muestra(r, Tiendas.puesto(r.lista)) : '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="' + ARMAS[h[r.arma]].icono + '"/></svg>';
      return '<button type="button" role="tab" class="ranura" data-i="' + i + '" aria-selected="' + (i === this.ranura) + '">' + ico + '<span><small>' + r.nombre + '</small><b>' + que + '</b></span></button>';
    }).join('');
    const r = this.RANURAS[this.ranura], nombres = ['Daño', 'Ritmo', 'Alcance', 'Escora'];
    $('equipo-titulo-lista').textContent = r.nombre;
    if (r.lista) {
      const donde = Tiendas.FICHAS[r.tienda].sitio.nombre;
      $('equipo-lista').innerHTML = CATALOGO[r.lista].map(a => {
        const mio = Tiendas.tiene(a), va = Tiendas.puesto(r.lista).id === a.id;
        return '<button type="button" class="objeto' + (mio ? '' : ' falta') + '" data-id="' + a.id + '" aria-pressed="' + va + '"' + (mio ? '' : ' aria-disabled="true"') + '>' + this._muestra(r, a) + '<span><b>' + a.nombre + '</b>' +
          (mio ? '' : '<small>Se compra en: ' + donde + '</small>') + '</span><span class="estado">' + (va ? 'En uso' : mio ? 'Tuyo' : '<span class="perla"></span>' + a.precio + '<span class="solo-lector"> perlas de sal</span>') + '</span></button>';
      }).join('');
    } else {
      const otra = h[1 - r.arma];
      $('equipo-lista').innerHTML = Object.keys(ARMAS).filter(id => Armas.tiene(id)).map(id => {
        const A = ARMAS[id], va = h[r.arma] === id;
        return '<button type="button" class="objeto" data-id="' + id + '" aria-pressed="' + va + '"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="' + A.icono + '"/></svg><span><b>' + A.nombre + '</b><small>' + A.que + '</small>' +
          '<span class="cifras">' + A.cifras.map((n, i) => '<span>' + nombres[i] + ' <i aria-label="' + n + ' de 5">' + this._barras(n) + '</i></span>').join('') + '</span>' + this._maestria(id) + '</span>' +
          '<span class="estado">' + (va ? (id === 'patadas' ? 'Puestas' : 'Puesta') : id === otra && id !== 'patadas' ? 'En la otra casilla' : '') + '</span></button>';
      }).join('') + ARMAS_PISTA.filter(([id]) => !Armas.tiene(id)).map(([id, t]) => '<div class="objeto falta"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="12"/></svg><span><b>' + ARMAS[id].nombre + '</b><small>' + t + '</small></span></div>').join('');
    }
  },
  _elige(b) {
    const r = this.RANURAS[this.ranura], id = b.dataset.id; let aviso = '';
    if (r.lista) {
      const a = CATALOGO[r.lista].find(q => q.id === id);
      if (!Tiendas.tiene(a)) aviso = '«' + a.nombre + '» se compra en ' + Tiendas.FICHAS[r.tienda].sitio.nombre.replace(/^Tienda/, 'la tienda') + ' por ' + a.precio + ' perlas.';
      else Tiendas.elige(r.lista, id);
    } else if (Armas.huecos()[r.arma] !== id) { Armas.pon(id, r.arma); Guardado.guarda(); Eventos.emite('compra', 'arma', false); }
    $('equipo-aviso').textContent = aviso; this._pinta();
    const q = $('equipo-lista').querySelector('[data-id="' + id + '"]'); if (q) q.focus({ preventScroll: true });
  },
};
