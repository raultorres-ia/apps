// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · la vista de habilidades comparte la pausa y las entradas del mapa.
'use strict';
const CANDADO = 'M8 17h24v18H8ZM13 17v-6a7 7 0 0 1 14 0v6M20 24v5';
const Arbol = {
  detalles: {
    geiser: 'Sube en vertical y levanta a las máquinas cercanas por 25 de Marea.',
    surtidor: 'Lanza chorros de espuma hasta 30 m.',
    desvio: 'Desvía justo al impacto y tu siguiente golpe hará un 60 % más de daño.',
    rompiente: 'Surfea una ola gigante durante 4 s por 100 de Marea.',
    remolino: 'Atrae máquinas e impúlsate hacia donde miras por 30 de Marea.',
    tiempoBala: 'Con la barra llena, todo va al 25 % durante 4 s. Recarga con combos, desvíos y esquivas perfectas.',
  },
  nodo: NODOS[0], resumen: false,
  activo() { return Interfaz._arriba() === $('mapa') && !$('habilidades').hidden; },
  panel() { return $(this.resumen ? 'efectos-rama' : 'arbol'); },
  icono(d) { return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="' + d + '"/></svg>'; },
  empieza() {
    NivelVista.empieza();
    $('btn-isla').onclick = () => this.vista(false);
    $('btn-habilidades').onclick = () => this.vista(true);
    $('btn-rama').onclick = () => this.efectos();
    $('btn-aprender').onclick = () => this.aprende();
    const a = $('arbol');
    a.innerHTML = '<section id="tecnicas"><h3>Poderes y técnicas <span id="cuenta-poderes"></span></h3><div id="poderes"></div></section>' + RAMAS.map((r, i) => {
      const nodos = NODOS.filter(n => n.rama === i).map(n =>
        `<button type="button" class="nodo" data-id="${n.id}" aria-describedby="nodo-efecto nodo-estado">
          <span class="medalla">${this.icono(n.d)}<span class="sello"></span></span>
          <span class="nombre">${n.nombre}</span><span class="coste"></span></button>`).join('');
      return `<section class="rama" style="--rama:${r.color}"><h3>${this.icono(r.d)}${r.nombre}</h3>${nodos}</section>`;
    }).join('');
    for (const b of a.querySelectorAll('.nodo')) {
      const n = POR_NODO.get(b.dataset.id);
      b.onfocus = () => this.elige(n);
      // El clic permite leer antes de gastar. Enter, Espacio y A activan el nodo enfocado.
      b.onclick = e => { this.elige(n); if (!e.detail) this.aprende(); };
    }
    for (const q of PODERES.values()) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'poder'; b.dataset.poder = q.id; b.tabIndex = -1;
      b.setAttribute('aria-describedby', 'nodo-efecto nodo-estado');
      b.onclick = b.onfocus = () => this.eligePoder(b);
      $('poderes').append(b);
    }
    $('efectos-rama').onclick = e => {
      const b = e.target.closest('button');
      if (b) { this.nodo = POR_NODO.get(b.dataset.id); this.efectos(); }
    };
  },
  teclaRama() { $('tecla-rama').innerHTML = Entrada.dispositivo === 'mando' ? Controles.glifo(3) : ''; },
  vista(arbol) {
    $('mapa').scrollTop = 0;
    $('mapa').classList.toggle('con-arbol', arbol);
    $('btn-isla').setAttribute('aria-pressed', !arbol);
    $('btn-habilidades').setAttribute('aria-pressed', arbol);
    $('mapa-cuerpo').hidden = arbol;
    $('mapa-horas').hidden = arbol || !Guardado.partida.hechas.includes('m7');
    $('habilidades').hidden = !arbol;
    this.resumen = false;
    if (arbol) {
      const p = Guardado.partida;
      this.nuevas = p.novedades.slice();
      this.nodo = NODOS[0]; this.poderes(); this.pinta();
      $('arbol').scrollTop = 0;
      if (this.nuevas.length) {
        const nueva = $('poderes').querySelector('[data-poder="' + this.nuevas.at(-1) + '"]');
        nueva.focus({ preventScroll: true }); nueva.scrollIntoView({ block: 'nearest' });
        p.novedades.length = 0; p.entrega = null; Guardado.guarda(); NivelVista.pausa();
      } else if (p.progresiva && !$('poderes').querySelector('[data-estado="obtenida"]')) {
        $('poderes').firstElementChild.focus({ preventScroll: true });
      } else this.enfoca();
    }
  },
  poderes() {
    let n = 0, siguiente = true;
    for (const b of $('poderes').children) {
      const q = PODERES.get(b.dataset.poder), si = Poderes.tiene(q.id);
      const marca = si ? this.nuevas.includes(q.id) ? 'Nueva' : '✓' : siguiente ? 'Siguiente' : '';
      b.dataset.estado = si ? 'obtenida' : siguiente ? 'siguiente' : 'pendiente';
      b.innerHTML = '<span class="simbolo">' + this.icono(q.d) + '</span><b>' + q.nombre + '</b>' +
        '<span class="uso">' + (si ? Controles.ficha(q.id) : this.icono(CANDADO) + q.cuando) + '</span><small>' + marca + '</small>';
      if (si) n++; else siguiente = false;
    }
    $('cuenta-poderes').textContent = n + ' / ' + PODERES.size;
  },
  eligePoder(b) {
    const q = this.poder = PODERES.get(b.dataset.poder), si = Poderes.tiene(q.id);
    for (const t of $('arbol').querySelectorAll('button')) {
      t.setAttribute('aria-pressed', t === b); t.tabIndex = t === b ? 0 : -1;
    }
    $('detalle-nodo').style.setProperty('--rama', si ? 'var(--marea)' : 'var(--oro)');
    $('nodo-nombre').textContent = q.nombre + ' · ' + (si ? 'Disponible' : q.cuando);
    $('nodo-efecto').textContent = this.detalles[q.id];
    $('nodo-estado').textContent = si ? q.id === 'surtidor' ? (Opciones.surtidorPulsa ? 'Pulsa para activar o parar.' : 'Mantén para disparar.') : '' : MISIONES[q.mision].fases[q.fase].texto;
    $('btn-aprender').disabled = true; $('accion-rama').textContent = 'Ver mejoras';
  },
  enfoca() {
    const b = this.panel().querySelector('[data-id="' + this.nodo.id + '"]');
    b.focus({ preventScroll: true }); b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  },
  pinta() {
    const p = Guardado.partida, puntos = Habilidades.puntos();
    $('arbol-nivel').textContent = 'Nivel ' + p.nivel;
    const faltaXP = Experiencia.umbral(p.nivel + 1) - p.xp;
    $('arbol-xp').textContent = p.nivel === CFG.experiencia.maximo ? 'Nivel máximo' :
      faltaXP === 1 ? 'Falta 1 XP' : 'Faltan ' + faltaXP + ' XP';
    $('arbol-puntos').textContent = puntos === 1 ? '1 punto libre' : puntos + ' puntos libres';
    for (const b of $('arbol').querySelectorAll('.nodo')) {
      const n = POR_NODO.get(b.dataset.id), si = Guardado.tiene(n.id), falta = !si && Habilidades.falta(n);
      const nivel = CFG.experiencia.filas[n.fila], estado = si ? 'Aprendida' : falta || 'Disponible';
      b.dataset.estado = si ? 'aprendida' : falta ? 'bloqueada' : 'libre';
      b.setAttribute('aria-label', RAMAS[n.rama].nombre + ' · ' + n.nombre + ' · ' + this.precio(n) + ' · ' + estado);
      b.querySelector('.sello').innerHTML = si ? '✓' : falta ? this.icono(CANDADO) : '';
      const poder = PODERES.get(Habilidades.requiere[n.id]);
      b.querySelector('.coste').textContent = si ? 'Aprendida' : !falta ? '+ ' + this.precio(n) :
        p.progresiva && poder && !Poderes.tiene(poder.id) ? poder.mision.toUpperCase() :
        p.nivel < nivel ? 'Nivel ' + nivel : falta.startsWith('Aprende') ? 'Requisito' : this.precio(n);
    }
    $('arbol').hidden = false; $('efectos-rama').hidden = true; $('accion-rama').textContent = 'Ver rama';
    this.elige(this.nodo);
  },
  precio(n) { return n.coste === 1 ? '1 punto' : '2 puntos'; },
  elige(n) {
    this.nodo = n; this.poder = null; $('accion-rama').textContent = 'Ver rama';
    const si = Guardado.tiene(n.id), falta = !si && Habilidades.falta(n);
    // Las flechas recorren la cuadrícula. Tab lleva a las acciones sin cambiar la habilidad elegida.
    for (const b of $('arbol').querySelectorAll('button')) {
      const elegida = b.dataset.id === n.id;
      b.setAttribute('aria-pressed', elegida); b.tabIndex = elegida ? 0 : -1;
    }
    $('detalle-nodo').style.setProperty('--rama', RAMAS[n.rama].color);
    $('nodo-nombre').textContent = n.nombre + ' · ' + (si ? 'Aprendida' : this.precio(n));
    $('nodo-efecto').textContent = n.que;
    $('nodo-estado').textContent = Guardado.partida.mejoras.includes(n.id) ? 'Conservada de tu partida anterior.' :
      falta || (si ? '' : 'Disponible para aprender.');
    $('btn-aprender').disabled = !!(si || falta);
  },
  aprende() {
    if (!Habilidades.aprende(this.nodo.id)) return;
    this.pinta(); this.enfoca();
  },
  efectos() {
    if (this.poder) { this.enfoca(); return; }
    this.resumen = !this.resumen;
    if (!this.resumen) { this.pinta(); this.enfoca(); return; }
    $('arbol').hidden = true;
    const v = $('efectos-rama'), r = RAMAS[this.nodo.rama];
    v.hidden = false; v.style.setProperty('--rama', r.color);
    v.innerHTML = NODOS.filter(n => n.rama === this.nodo.rama).map(n =>
      `<button type="button" data-id="${n.id}"><b>${n.nombre} · ${Guardado.tiene(n.id) ? 'Aprendida' : this.precio(n)}</b> ${n.que}</button>`).join('');
    $('nodo-nombre').textContent = r.nombre;
    $('nodo-efecto').textContent = 'Elige una habilidad para verla en el árbol.';
    $('nodo-estado').textContent = '';
    $('accion-rama').textContent = 'Ver árbol'; $('btn-aprender').disabled = true;
    this.enfoca();
  },
  mueve(f, d) {
    if (!this.activo()) return false;
    if (f === $('btn-habilidades') && d === 13 && !this.resumen) {
      $('poderes').firstElementChild.focus(); return true;
    }
    if ((f === $('btn-habilidades') && d === 13) || (f.closest('#acciones-nodo') && d === 12)) { this.enfoca(); return true; }
    if (f.dataset.poder) {
      const lista = Array.from($('poderes').children), i = lista.indexOf(f);
      const columnas = lista.filter(b => b.offsetTop === lista[0].offsetTop).length;
      const k = i + (d === 12 ? -columnas : d === 13 ? columnas : d === 14 ? -1 : 1);
      if (k < 0) $('btn-habilidades').focus();
      else if (k >= lista.length) this.enfoca();
      else lista[k].focus();
      return true;
    }
    if (!f.classList.contains('nodo')) return false;
    const n = this.nodo, fila = n.fila + (d === 12 ? -1 : d === 13 ? 1 : 0);
    if (innerWidth <= 760 && (fila < 0 && n.rama > 0 || fila > 3 && n.rama < 2)) {
      this.nodo = NODOS[(n.rama + (fila < 0 ? -1 : 1)) * 8 + (fila < 0 ? 6 : 0) + n.columna];
      this.enfoca(); return true;
    }
    if (fila < 0) { $('poderes').children[n.rama * 2 + n.columna].focus(); return true; }
    if (fila > 3) { $($('btn-aprender').disabled ? 'btn-rama' : 'btn-aprender').focus(); return true; }
    const col = (n.rama * 2 + n.columna + (d === 14 ? -1 : d === 15 ? 1 : 0) + 6) % 6;
    this.nodo = NODOS[Math.floor(col / 2) * 8 + fila * 2 + col % 2];
    this.enfoca(); return true;
  },
};

const NivelVista = {
  empieza() {
    Eventos.cuando('poderPendiente', a => { this.partida(); this.bloqueo = a; this.tBloqueo = 1.8; });
    Eventos.cuando('xp', n => { this.partida(); this.suma += n; });
    Eventos.cuando('nivel', (nivel, puntos) => {
      // Si llegan dos premios en el mismo fotograma, el aviso recoge los dos.
      this.ganados = this.subida === CFG.experiencia.aviso ? this.ganados + puntos : puntos;
      this.subida = CFG.experiencia.aviso;
      $('nivel-aviso').textContent = 'Nivel ' + nivel + ' · ' + this.ganados + (this.ganados === 1 ? ' punto' : ' puntos');
      $('nivel-aviso').hidden = false;
    });
  },
  partida() {
    if (this.p === Guardado.partida) return;
    this.p = Guardado.partida; this.xp = -1;
    this.entrega = this.bloqueo = null; this.tBloqueo = this.dura = 0;
    this.suma = this.espera = this.subida = this.tNumero = 0;
    $('nivel-aviso').hidden = $('nivel-xp').hidden = true;
  },
  pausa() {
    const n = Guardado.partida.novedades.length, puntos = Habilidades.puntos();
    $('pausa-puntos').textContent = [n ? n === 1 ? '1 nueva' : n + ' nuevas' : '',
      puntos ? puntos === 1 ? '1 punto libre' : puntos + ' puntos libres' : ''].filter(Boolean).join(' · ');
  },
  // Comparte espacio con la lección. El reloj se detiene durante pausas, escenas y trayectos en moto.
  indica(dt) {
    this.partida();
    const p = this.p, I = Interfaz, e = $('hud-indicacion');
    if (this.tBloqueo > 0 && Poderes.tiene(this.bloqueo.id)) this.tBloqueo = 0;
    if (this.entrega !== p.entrega) { this.entrega = p.entrega; this.dura = 5; }
    const bloqueo = this.tBloqueo > 0;
    const a = bloqueo ? this.bloqueo : PODERES.get(p.entrega);
    if (!a || Jugador.modo === 'moto') return false;
    if (bloqueo) this.tBloqueo -= dt;
    else if ((this.dura -= dt) <= 0) { p.entrega = null; Guardado.guarda(); }
    const clave = bloqueo ? 'falta-' + a.id : 'nueva-' + a.id;
    if (I.indica !== clave) {
      I.indica = clave; I.tope = 0;
      e.hidden = false; e.classList.remove('esquina'); e.classList.add('entrega');
      e.innerHTML = '<span class="simbolo">' + Arbol.icono(bloqueo ? CANDADO : a.d) + '</span><b>' + a.nombre + '</b>' +
        (bloqueo ? a.cuando : (a.id === 'surtidor' && !Opciones.surtidorPulsa ? 'Mantén ' : '') +
          Controles.ficha(a.id) + '<span>' + a.frase + '</span>') +
        '<span class="atajo">Habilidades ' + Controles.ficha('habilidades') + '</span>';
    }
    return true;
  },
  paso(dt) {
    this.partida();
    const p = this.p, E = CFG.experiencia;
    if (this.xp !== p.xp || this.nodos !== p.nodos.length || this.nuevas !== p.novedades.length) {
      this.nuevas = p.novedades.length; $('nivel-nuevo').hidden = !this.nuevas;
      this.xp = p.xp; this.nodos = p.nodos.length;
      const puntos = Habilidades.puntos(), desde = Experiencia.umbral(p.nivel);
      this.arco = p.nivel === E.maximo ? 100 : 100 * (p.xp - desde) / (Experiencia.umbral(p.nivel + 1) - desde);
      $('nivel-n').textContent = p.nivel;
      $('nivel-puntos').hidden = !puntos; $('nivel-puntos').textContent = puntos;
      $('hud-nivel').setAttribute('aria-label', 'Habilidades · Nuevas ' + this.nuevas + ' · Nivel ' + p.nivel + ' · ' + p.xp + ' XP · Puntos libres ' + puntos);
      this.actualiza(); Interfaz.cambia();
    }
    if (this.subida > 0) {
      const antes = this.subida; this.subida -= dt;
      if (antes > E.aviso - 0.4 && this.subida <= E.aviso - 0.4) this.actualiza();
      if (this.subida <= 0) $('nivel-aviso').hidden = true;
    }
    if (this.espera > 0) this.espera -= dt;
    if (this.tNumero > 0 && (this.tNumero -= dt) <= 0) $('nivel-xp').hidden = true;
    if (this.suma && this.espera <= 1e-8) {
      const q = $('nivel-xp'); q.textContent = '+' + this.suma; q.hidden = true; void q.offsetWidth; q.hidden = false;
      this.suma = 0; this.espera = E.agrupa; this.tNumero = 0.9;
    }
  },
  actualiza() {
    const valor = this.subida > CFG.experiencia.aviso - 0.4 ? 100 : this.arco;
    $('arco-xp').setAttribute('stroke-dasharray', valor + ' 100');
  },
};
