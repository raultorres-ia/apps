// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · minimapa de la esquina. La isla se pinta una sola vez en un lienzo aparte y luego solo se desplaza y se gira.
// Los colores de los barrios y los símbolos se leen del mapa grande (#mapa-isla), para que los dos digan lo mismo.
'use strict';
const Minimapa = {
  X0: -690, Z0: -640, ANCHO: 1400, ALTO: 1280,     // el mismo encuadre que #mapa-isla, en metros
  base: null, R: 0, lado: 0, cuadros: 0, visto: null,

  empieza() {
    this.lienzo = $('hud-minimapa'); this.g = this.lienzo.getContext('2d');
    const forma = id => new Path2D(document.querySelector('#' + id + ' path').getAttribute('d'));
    this.forma = {
      vega: forma('mapa-vera'), objetivo: forma('mapa-objetivo'), moto: forma('mapa-moto'), estacion: new Path2D(Destinos.TREN), tienda: new Path2D(Destinos.TIENDA),
      destino: new Path2D('M0 34C-6 24 -24 8 -24 -10A24 24 0 1 1 24 -10C24 8 6 24 0 34Z'), maquina: new Path2D('M0 26L-27 -20H27Z'),
    };
    addEventListener('resize', () => this.ajusta());
    this.ajusta();
  },
  // al cambiar la opción o la ventana. El CSS saca de aquí --mini: lo que ocupa, para que los avisos y el objetivo lo esquiven
  ajusta() {
    document.documentElement.dataset.minimapa = !Opciones.minimapa ? 'no' : Opciones.minimapaGrande ? 'grande' : 'normal';
    this.lado = 0;
  },

  // ---- la isla, una vez
  _pinta() {
    const E = CFG.minimapa.escala, c = this.base = document.createElement('canvas'), C = Ciudad;
    c.width = this.ANCHO * E; c.height = this.ALTO * E;
    const g = c.getContext('2d'), caja = (x0, z0, x1, z1) => g.fillRect(x0, z0, x1 - x0, z1 - z0);
    g.setTransform(E, 0, 0, E, -this.X0 * E, -this.Z0 * E);
    const barrio = {}, mar = '#0b3c52', asfalto = '#c3d1cd', acera = '#4d666c', claro = '#dffcf4', tinta = '#0a2029';
    for (const p of document.querySelectorAll('#mapa-isla [data-barrio]')) barrio[p.dataset.barrio] = p.getAttribute('fill');
    g.fillStyle = mar; g.fillRect(this.X0, this.Z0, this.ANCHO, this.ALTO);
    // orilla clara, paseo marítimo y asfalto (lo mismo que Ciudad.calzada)
    for (const [color, m] of [[claro, -2.5], [acera, 0], [asfalto, 18.4]]) {
      g.fillStyle = color; for (const r of Mundo.rects) caja(r[0] + m, r[1] + m, r[2] - m, r[3] - m);
    }
    for (const m of C.manzanas) {
      g.fillStyle = '#25383f'; caja(m.x0, m.z0, m.x1, m.z1);
      g.globalAlpha = .5; g.fillStyle = barrio[m.barrio]; caja(m.x0, m.z0, m.x1, m.z1); g.globalAlpha = 1;
    }
    // el Canal, los puentes, el Paseo y los muelles
    g.fillStyle = claro; caja(420, -519, 440, 519);
    g.fillStyle = mar; for (const a of Mundo.aguas) caja(a.x0, a.z0, a.x1, a.z1);
    g.fillStyle = asfalto; for (const p of C.PUENTES) caja(419, p[0], 441, p[1]);
    g.fillStyle = '#d99a4a'; caja(-600, -7, 628, 7);
    g.fillStyle = '#8d7566'; for (const z of [-440, -330, -215, -115, 115, 215, 330, 440]) caja(618, z - 6, 678, z + 6);
    g.fillStyle = acera; for (const s of Mundo.secos) caja(s.x0, s.z0, s.x1, s.z1);
    // edificios: lo que arranca del suelo y pasa de 6 m
    g.lineWidth = .9; g.strokeStyle = tinta;
    const color = q => { const m = C.manzanas.find(n => q.x >= n.x0 && q.x <= n.x1 && q.z >= n.z0 && q.z <= n.z1); return m ? barrio[m.barrio] : barrio.astillero; };
    for (const clase of ['caja', 'cilindro']) for (const q of C.piezas[clase]) {
      if (q.detalle || q.y >= 1 || q.h < 6 || Math.min(q.w, q.d) < 5) continue;
      g.save(); g.translate(q.x, q.z); g.rotate(-(q.giro || 0)); g.beginPath();
      if (clase === 'caja') g.rect(-q.w / 2, -q.d / 2, q.w, q.d); else g.arc(0, 0, q.w / 2, 0, TAU);
      g.fillStyle = color(q); g.fill(); g.stroke(); g.restore();
    }
    // la vía, a trazos
    const o = { x: 0, z: 0, a: 0 }; g.beginPath();
    for (let s = 0; s <= C.via.largo; s += 6) { C.via.en(s, o); g.lineTo(o.x, o.z); }
    g.lineWidth = 4; g.stroke(); g.setLineDash([7, 5]); g.lineWidth = 2; g.strokeStyle = '#fff3d6'; g.stroke();
  },

  // ---- qué se enseña: metros a la derecha (a) y hacia abajo (b) del centro. Sin dibujar nada, para poder probarlo
  datos() {
    const j = Jugador, p = Guardado.partida, C = CFG.minimapa, f = Math.hypot(Camara.fx, Camara.fz);
    const giro = Opciones.minimapaNorte ? 0 : f > .05 ? Math.atan2(Camara.fx, -Camara.fz) : Camara.giro;
    const s = Math.sin(giro), c = Math.cos(giro), R = this.R || C.radio, borde = R * .87, marcas = [];
    const pon = (tipo, q, siempre) => {
      const dx = q.x - j.p.x, dz = q.z - j.p.z, d = Math.hypot(dx, dz), fuera = d > borde;
      if (fuera && !siempre) return;
      const k = fuera ? borde / d : 1;
      marcas.push({ tipo, a: (dx * c + dz * s) * k, b: (dz * c - dx * s) * k, fuera });
    };
    for (const e of Ciudad.ESTACIONES) pon('estacion', e);
    for (const t of Destinos.tiendas) pon('tienda', t);
    if (p.moto && j.modo !== 'moto') pon('moto', Moto.p);
    if (p.destino) pon('destino', p.destino, true);
    // solo las que ya van a por ella: las que no la han visto (o la han perdido) no salen, o el sigilo no tendría gracia
    for (const e of Enemigos.lista) {
      if (!e.vivo || e.quieto || e.practica || e.retenida || e.entrada > 0 || e.percibe && e.alerta !== 'combate') continue;
      if (Math.hypot(e.p.x - j.p.x, e.p.z - j.p.z) < C.maquinas) pon('maquina', e.p);
    }
    if (Misiones.sitio) pon('objetivo', Misiones.sitio, true);
    return { x: j.p.x, z: j.p.z, giro, rumbo: j.rumbo - giro, R, marcas };
  },
  // ni en las escenas ni en los remates con cámara propia
  cabe() {
    return !Guion.fase && !Juego.escena && !Camara.plano && !Camara.toma &&
      !(Combos.remate && !Combos.remate.breve && !Opciones.movimientoReducido);
  },
  fotograma(dt) {
    const si = Opciones.minimapa && !Interiores.fijo, cabe = si && this.cabe(), v = Number(si) + 2 * Number(cabe);
    if (this.visto !== v) { this.visto = v; this.lienzo.hidden = !si; this.lienzo.classList.toggle('oculto', !cabe); }
    if (!cabe) return;
    const C = CFG.minimapa;
    this.R = tiende(this.R || C.radio, mezcla(C.radio, C.lejos, limita(Jugador.velH() / CFG.moto.turbo, 0, 1)), .8, dt);
    // en cada fotograma y con la posición interpolada, como Vega: a menos ritmo que la imagen, el giro va a tirones
    const D = this.datos(), j = Jugador, a = Juego.alfa;
    if (Math.hypot(j.p.x - j.pa.x, j.p.z - j.pa.z) < 5) { D.x = mezcla(j.pa.x, j.p.x, a); D.z = mezcla(j.pa.z, j.p.z, a); }
    this.dibuja(D);
  },
  dibuja(D) {
    const c = this.lienzo, g = this.g;
    if (!this.lado) {
      this.lado = c.clientWidth; if (!this.lado) return;
      this.px = Math.min(2, window.devicePixelRatio || 1); c.width = c.height = Math.round(this.lado * this.px);
      this.letra = getComputedStyle(c).fontFamily;
    }
    if (!this.base) this._pinta();
    const L = this.lado, m = L / 2, r = m - 2, k = r / D.R, u = L / 184;         // u: tamaño de los símbolos
    const claro = '#dffcf4', tinta = '#0a2029', oro = '#ffc069', marea = '#35e0c2';
    const disco = (x, y, radio, trazo, ancho) => {
      g.beginPath(); g.arc(x, y, radio * u, 0, TAU); g.fillStyle = tinta; g.fill(); g.lineWidth = ancho * u; g.strokeStyle = trazo; g.stroke();
    };
    const sello = (forma, x, y, escala, giro, relleno, trazo, ancho) => {
      g.save(); g.translate(x, y); g.rotate(giro); g.scale(escala * u, escala * u);
      g.lineJoin = 'round'; g.lineWidth = ancho; g.strokeStyle = trazo; g.stroke(forma);
      if (relleno) { g.fillStyle = relleno; g.fill(forma); }
      g.restore();
    };
    g.setTransform(this.px, 0, 0, this.px, m * this.px, m * this.px); g.clearRect(-m, -m, L, L);
    g.save(); g.beginPath(); g.arc(0, 0, r, 0, TAU); g.clip(); g.fillStyle = '#0b3c52'; g.fillRect(-m, -m, L, L);
    g.rotate(-D.giro); g.scale(k, k); g.drawImage(this.base, this.X0 - D.x, this.Z0 - D.z, this.ANCHO, this.ALTO); g.restore();
    for (const [color, ancho] of [[tinta, 5], [claro, 1.5]]) { g.lineWidth = ancho; g.strokeStyle = color; g.beginPath(); g.arc(0, 0, r - .5, 0, TAU); g.stroke(); }
    // cada cosa tiene una forma distinta: el color solo ayuda
    const F = this.forma;
    for (const q of D.marcas) {
      const x = q.a * k, y = q.b * k;
      if (q.tipo === 'estacion') { disco(x, y, 9, oro, 1.5); sello(F.estacion, x, y, .36, 0, null, oro, 4.5); }
      else if (q.tipo === 'tienda') { disco(x, y, 9, claro, 1.5); sello(F.tienda, x, y, .36, 0, null, claro, 4.5); }
      else if (q.tipo === 'moto') { disco(x, y, 8, '#62f3dc', 1.5); sello(F.moto, x - .5 * u, y, .5, 0, null, '#62f3dc', 4); }
      else if (q.tipo === 'destino') sello(F.destino, x, y, .26, 0, oro, tinta, 14);
      else if (q.tipo === 'maquina') { sello(F.maquina, x, y, .24, 0, null, '#ffffff', 17); sello(F.maquina, x, y, .24, 0, '#e23d4b', '#e23d4b', 1); }
      else {
        if (q.fuera) {                         // más allá del borde: una punta hacia allí
          g.save(); g.rotate(Math.atan2(q.a, -q.b)); g.beginPath(); g.moveTo(0, -r); g.lineTo(7 * u, -r + 12 * u); g.lineTo(-7 * u, -r + 12 * u);
          g.closePath(); g.fillStyle = marea; g.fill(); g.restore();
        }
        sello(F.objetivo, x, y, .27, 0, null, '#ffffff', 17); sello(F.objetivo, x, y, .27, 0, '#12313b', marea, 9);
      }
    }
    sello(F.vega, 0, 0, .33, D.rumbo, null, tinta, 14); sello(F.vega, 0, 0, .33, D.rumbo, claro, claro, 1);
    // la N, en el borde
    const nx = -Math.sin(D.giro) * (r - 8 * u), ny = -Math.cos(D.giro) * (r - 8 * u);
    disco(nx, ny, 8.5, claro, 1);
    g.fillStyle = '#ffffff'; g.font = '700 ' + 12 * u + 'px ' + this.letra; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('N', nx, ny + .5 * u);
    this.cuadros++;
  },
};
