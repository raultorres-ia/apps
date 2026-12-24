// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · modo foto. Desde la pausa: el juego queda parado, la cámara vuela alrededor de Vega y la imagen se guarda en PNG.
// Solo mueve la cámara y dibuja; al salir, la cámara vuelve a donde estaba. Sin red: la foto se descarga en el propio equipo.
'use strict';
const Foto = {
  activa: false, x: 0, y: 0, z: 0, giro: 0, cab: 0, fov: 60, filtro: 0, franjas: false, sinVega: false, antes: null, tAviso: 0,
  FILTROS: [['Ninguno', 'none'], ['Blanco y negro', 'grayscale(1) contrast(1.15)'], ['Cálido', 'sepia(.35) saturate(1.25)'], ['Frío', 'hue-rotate(-12deg) saturate(1.2) brightness(.96)'], ['Neón', 'saturate(1.6) contrast(1.12)']],
  // Pantalla completa (Raül, v20261223z5): un interruptor en Opciones › Pantalla. Se crea aquí para no tocar index.html. El navegador solo
  // la deja poner con un gesto de la persona, así que no se guarda: al abrir el juego hay que volver a pedirla
  _completa() {
    const ancla = $('op-minimapa') && $('op-minimapa').closest('.campo'), raiz = document.documentElement; if (!ancla || !raiz.requestFullscreen || $('op-completa')) return;
    const d = document.createElement('div'); d.className = 'campo';
    d.innerHTML = '<label for="op-completa">Pantalla completa<small>También con F11. Este ajuste no se guarda</small></label><input type="checkbox" role="switch" class="interruptor" id="op-completa">';
    ancla.before(d); const e = $('op-completa');
    e.addEventListener('change', () => { const p = e.checked ? raiz.requestFullscreen() : document.exitFullscreen(); if (p && p.catch) p.catch(() => { e.checked = !!document.fullscreenElement || matchMedia('(display-mode: fullscreen)').matches; }); });
    // con F11 el navegador no avisa por fullscreenchange ni rellena fullscreenElement: se mira también si la ventana ocupa la pantalla
    const esta = () => !!document.fullscreenElement || matchMedia('(display-mode: fullscreen)').matches || innerWidth >= screen.width && innerHeight >= screen.height;
    const pon = () => { e.checked = esta(); }; document.addEventListener('fullscreenchange', pon); addEventListener('resize', pon); pon();
  },
  empieza() {
    this._completa();
    if (!$('foto')) return; const f = $('foto');
    $('btn-pausa-foto').addEventListener('click', () => this.abre());
    f.addEventListener('mousemove', e => { if (!this.activa || !(e.buttons & 1)) return; this.giro += e.movementX * .004; this.cab = limita(this.cab - e.movementY * .004, -1.45, 1.45); });
    f.addEventListener('wheel', e => { if (!this.activa) return; e.preventDefault(); this.fov = limita(this.fov + Math.sign(e.deltaY) * 4, 18, 100); }, { passive: false });
    $('foto-botones').addEventListener('click', e => { const b = e.target.closest('button'); if (b) this.orden(b.dataset.o); });
  },
  abre() {
    if (this.activa || Juego.estado !== 'pausa' || Interfaz.pila.length) return;
    const C = Camara; this.antes = [C.x, C.y, C.z, C.fx, C.fy, C.fz, C.fov, C.primera];
    this.x = C.x; this.y = C.y; this.z = C.z; this.giro = Math.atan2(C.fx, -C.fz); this.cab = Math.asin(limita(C.fy, -1, 1)); this.fov = C.primera ? 60 : C.fov || 60;
    if (C.primera) { this.x -= Math.sin(this.giro) * 3; this.z += Math.cos(this.giro) * 3; this.y += .4; }
    this.activa = true; this.sinVega = false; $('pausa').style.visibility = 'hidden'; $('pausa').inert = true; $('foto').hidden = false; this._pinta(); $('foto-botones').querySelector('button').focus({ preventScroll: true });
  },
  cierra() {
    if (!this.activa) return; this.activa = false; const a = this.antes, C = Camara; C.primera = a[7]; C._guarda(Jugador, a[0], a[1], a[2], a[3], a[4], a[5], a[6]);
    Vera.malla.visible = Vera.tela.visible = true; Dibujo._veVera = undefined; $('lienzo').style.filter = ''; $('foto').hidden = true; $('pausa').style.visibility = ''; $('pausa').inert = false; $('btn-pausa-foto').focus({ preventScroll: true });
  },
  orden(o) {
    if (o === 'filtro') this.filtro = (this.filtro + 1) % this.FILTROS.length; else if (o === 'franjas') this.franjas = !this.franjas; else if (o === 'vega') this.sinVega = !this.sinVega;
    else if (o === 'guarda') this.guarda(); else if (o === 'salir') { this.cierra(); return; }
    this._pinta();
  },
  tecla(c) {
    const o = { Escape: 'salir', Mando1: 'salir', Enter: 'guarda', Mando0: 'guarda', KeyF: 'filtro', Mando2: 'filtro', KeyC: 'franjas', Mando3: 'franjas', KeyV: 'vega', Mando12: 'vega' }[c];
    if (o) this.orden(o);
  },
  _pinta() {
    $('lienzo').style.filter = this.FILTROS[this.filtro][1] === 'none' ? '' : this.FILTROS[this.filtro][1];
    $('foto').classList.toggle('franjas', this.franjas); $('foto-filtro').textContent = this.FILTROS[this.filtro][0];
    $('foto-vega').textContent = this.sinVega ? 'Mostrar a Vega' : 'Ocultar a Vega'; $('foto-franjas').textContent = this.franjas ? 'Quitar franjas' : 'Franjas de cine';
  },
  fotograma(dt) {
    if (!this.activa) return;
    if (Juego.estado !== 'pausa') { this.activa = false; $('foto').hidden = true; $('lienzo').style.filter = ''; $('pausa').style.visibility = ''; $('pausa').inert = false; return; }
    const F = Interfaz.fisicas, t = k => F.has(k) ? 1 : 0; let ax = t('KeyD') - t('KeyA'), az = t('KeyW') - t('KeyS'), ay = t('KeyE') + t('Space') - t('KeyQ'), gx = t('ArrowRight') - t('ArrowLeft'), gy = t('ArrowUp') - t('ArrowDown'), zf = 0;
    const m = (navigator.getGamepads ? Array.from(navigator.getGamepads()) : []).find(g => g && g.connected && g.mapping === 'standard');
    if (m) { const z = v => Math.abs(v) < .18 ? 0 : v; ax += z(m.axes[0]); az -= z(m.axes[1]); gx += z(m.axes[2]); gy -= z(m.axes[3]); ay += (m.buttons[7]?.value || 0) - (m.buttons[6]?.value || 0); zf = (m.buttons[5]?.pressed ? 1 : 0) - (m.buttons[4]?.pressed ? 1 : 0); }
    this.giro += gx * 1.6 * dt; this.cab = limita(this.cab + gy * 1.2 * dt, -1.45, 1.45); this.fov = limita(this.fov - zf * 30 * dt, 18, 100);
    const v = (F.has('ShiftLeft') ? 9 : 4) * dt, s = Math.sin(this.giro), c = -Math.cos(this.giro);
    let x = this.x + (s * az - c * ax) * v, y = this.y + ay * v, z = this.z + (c * az + s * ax) * v;
    // no se aleja más de 25 m de Vega ni entra en paredes o en el suelo
    const p = Jugador.p, d = Math.hypot(x - p.x, y - p.y - 1, z - p.z); if (d > 25) { const k = 25 / d; x = p.x + (x - p.x) * k; y = p.y + 1 + (y - p.y - 1) * k; z = p.z + (z - p.z) * k; }
    y = Math.max(y, Mundo.suelo(x, z, y + .5) + .25);
    if (Mundo.dentro(x, y - .2, z, .2, .4, 0) < 0) { this.x = x; this.y = y; this.z = z; }
    const cc = Math.cos(this.cab); Camara.primera = false; Camara._guarda(Jugador, this.x, this.y, this.z, s * cc, Math.sin(this.cab), c * cc, this.fov);
    Dibujo._veVera = true; Vera.malla.visible = Vera.tela.visible = !this.sinVega;
    if (this.tAviso > 0 && (this.tAviso -= dt) <= 0) $('foto-aviso').textContent = '';
  },
  // dibuja un fotograma y lo copia a un lienzo 2D con el filtro, las franjas y la firma
  guarda() {
    const L = $('lienzo'), T = document.createElement('canvas'), w = T.width = L.width, h = T.height = L.height, x = T.getContext('2d');
    Dibujo.cuadro(0); const f = this.FILTROS[this.filtro][1]; if (f !== 'none' && 'filter' in x) x.filter = f; x.drawImage(L, 0, 0); x.filter = 'none';
    if (this.franjas) { const b = Math.round(h * .12); x.fillStyle = '#000'; x.fillRect(0, 0, w, b); x.fillRect(0, h - b, w, b); }
    x.font = '600 ' + Math.round(h * .018) + 'px "Segoe UI", Arial, sans-serif'; x.textAlign = 'right'; x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText('NINTH WAVE', w - h * .025, h - h * (this.franjas ? .045 : .025));
    const n = new Date(), dos = v => String(v).padStart(2, '0'), nombre = 'ninth-wave-' + n.getFullYear() + dos(n.getMonth() + 1) + dos(n.getDate()) + '-' + dos(n.getHours()) + dos(n.getMinutes()) + dos(n.getSeconds()) + '.png';
    const baja = u => { const a = document.createElement('a'); a.href = u; a.download = nombre; document.body.append(a); a.click(); a.remove(); };
    try { if (T.toBlob) T.toBlob(b => { const u = URL.createObjectURL(b); baja(u); setTimeout(() => URL.revokeObjectURL(u), 4000); }, 'image/png'); else baja(T.toDataURL('image/png')); $('foto-aviso').textContent = 'Foto guardada en la carpeta Descargas de tu ordenador: ' + nombre; Sonido.nota && Sonido.nota(7, .12); }
    catch (e) { $('foto-aviso').textContent = 'No se ha podido guardar la foto.'; }
    this.tAviso = 4; this.ultima = T;
  },
};
