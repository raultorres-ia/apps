// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · las tiendas: qué se vende, quién puede comprar, la bebida y la pantalla del escaparate. No se entra en ninguna.
// Todo lo gastado va en partida.tiendas.gastado; las perlas ganadas salen de lo hecho (Guardado.ingresos), como siempre.
'use strict';
// Lo que se compra una vez y se cambia gratis. El primero de cada lista viene puesto. Los colores van por papel, no por pieza del modelo:
// así los lee cualquier modelo de Vega. En la partida queda { id, nombre, colores } (Tiendas.puesto).
const CATALOGO = {
  ropa: [
    { id: 'sal', nombre: 'Sal', precio: 0, colores: { chaqueta: '#EEECE6', capucha: '#F0EEE9', pantalon: '#D6D0C4', botas: '#F2EFE8', ribete: '#B9AE9C', forro: '#D6D2CA', interior: '#DCD5C8' } },
    { id: 'coral', nombre: 'Coral', precio: 15, colores: { chaqueta: '#D9583F', capucha: '#F2D8C2', pantalon: '#4A3440', botas: '#E9D9C8', ribete: '#7E2A2C', forro: '#E8A488', interior: '#F0C9B0' } },
    { id: 'naranjo', nombre: 'Naranjo', precio: 20, colores: { chaqueta: '#4F7F5A', capucha: '#EDE3C4', pantalon: '#35493C', botas: '#7A5234', ribete: '#DE9A32', forro: '#C9BC92', interior: '#E3C47A' } },
    { id: 'farola', nombre: 'Farola', precio: 25, colores: { chaqueta: '#E3AE3C', capucha: '#2C3440', pantalon: '#2C3440', botas: '#E3AE3C', ribete: '#F2EDE0', forro: '#4A5563', interior: '#4A5563' } },
    { id: 'noche', nombre: 'Marea de noche', precio: 25, colores: { chaqueta: '#33508C', capucha: '#4A6CA6', pantalon: '#1B2438', botas: '#AFC3D2', ribete: '#2FB9A4', forro: '#1C5A5C', interior: '#2FB9A4' } },
  ],
  pintura: [
    { id: 'marfil', nombre: 'Marfil', precio: 0, colores: { carroceria: '#efe6d6', borda: '#09bba9', asiento: '#9a423e' } },
    { id: 'puerto', nombre: 'Rojo puerto', precio: 15, colores: { carroceria: '#C23B2E', borda: '#F2E3C6', asiento: '#2C2F36' } },
    { id: 'limonero', nombre: 'Limonero', precio: 20, colores: { carroceria: '#E2C22F', borda: '#2F6B45', asiento: '#4A3526' } },
    { id: 'abisal', nombre: 'Abisal', precio: 20, colores: { carroceria: '#2A4C8F', borda: '#FF8A4C', asiento: '#D9D2C3' } },
  ],
  estela: [
    { id: 'espuma', nombre: 'Espuma', precio: 0, colores: { estela: '#EAFBF6' } },
    { id: 'brasa', nombre: 'Brasa', precio: 10, colores: { estela: '#FF6A2B' } },
    { id: 'dorada', nombre: 'Dorada', precio: 15, colores: { estela: '#FFC03A' } },
    { id: 'violeta', nombre: 'Violeta', precio: 15, colores: { estela: '#A45CFF' } },
  ],
};
// Los gatos de la ciudad se dejan acariciar (la sorpresa de la v20261223z6). Son las piezas «gato» de Kit: no chocan ni se mueven.
// Cerca de uno, a pie, despacio y fuera de la calzada (ahí el botón llama a la Galerna), el botón de la moto lo acaricia. Cada gato
// nuevo da 5 de experiencia y queda en partida.gatos
const Gatos = {
  cerca: -1, t: 0,
  busca(j) {
    const G = typeof Kit !== 'undefined' && Kit.gatos; if (!G || !G.length || !Neon.activo || j.modo !== 'suelo' || j.velH() > 3 || Moto.enCalzada()) return -1;
    const p = j.p; let m = -1, n = 4;
    for (let i = 0; i < G.length; i += 10) { const dx = G[i] - p.x, dz = G[i + 2] - p.z; if (dx > 2 || dx < -2 || dz > 2 || dz < -2 || Math.abs(G[i + 1] - p.y) > 1.2) continue; const d = dx * dx + dz * dz; if (d < n) { n = d; m = i / 10; } }
    return m;
  },
  paso(dt) {
    const j = Jugador; this.t = Math.max(0, this.t - dt);
    if (Combate.enCombate() || Juego.escena || Guion.fase || Interiores.fijo || Libre.carrera) { this.cerca = -1; return false; }
    if (j.nPaso % 6 === 0) this.cerca = this.busca(j);
    if (this.cerca >= 0 && !this.t && Entrada.pulsos.moto && Entrada.usa('moto')) { this.acaricia(this.cerca); return true; }
    return false;
  },
  acaricia(i) {
    const q = Guardado.partida, l = q.gatos || (q.gatos = []), G = Kit.gatos, nuevo = !l.includes(i); this.t = 2.2;
    if (nuevo && l.length < 999) { l.push(i); Experiencia.gana(5, 'gato'); Guardado.guarda(); }
    Eventos.emite('gato', G[i * 10], G[i * 10 + 1], G[i * 10 + 2], nuevo, l.length);
    if (nuevo) Eventos.emite('avisa', l.length === 1 ? 'Primer gato' : 'Gato n.º ' + l.length, 'Ronronea');
  },
  ayuda() { return this.cerca >= 0 && !this.t ? '[moto]|Acariciar al gato' : ''; },
  reinicia() { this.cerca = -1; this.t = 0; },
};
const Tiendas = {
  CATALOGO,
  FICHAS: [
    { id: 'vergel', sitio: Destinos.tiendas[0], consejo: 'Tienda del Vergel. Acércate al escaparate para comprar agua de azahar' },
    { id: 'agujas', sitio: Destinos.tiendas[1], que: 'Se compran una vez y se cambian gratis.', listas: ['ropa'], muestra: ['chaqueta', 'capucha', 'ribete', 'botas'], consejo: 'Tienda de Las Agujas. Acércate al escaparate para cambiar la ropa de Vega' },
    { id: 'lonja', sitio: Destinos.tiendas[2], que: 'Se compran una vez y se cambian gratis. La estela sale en el agua y con el turbo.', listas: ['pintura', 'estela'],
      titulos: { pintura: 'Pintura', estela: 'Estela' }, muestra: ['carroceria', 'borda', 'asiento', 'estela'], consejo: 'Tienda de La Lonja. Acércate al escaparate para pintar la Galerna' },
  ],
  t: 0, pide: 0, aqui: null, vista: 0,

  nueva() {
    const t = { bebidas: 0, gastado: 0, visto: [], compras: [] };
    for (const l in CATALOGO) t[l] = this._dato(CATALOGO[l][0]);
    return t;
  },
  _dato(a) { return { id: a.id, nombre: a.nombre, colores: a.colores }; },
  // lo que se ve puesto: en el probador de la tienda (v20261223z), lo que se está mirando; si no, lo de la partida
  prueba: null,
  puesto(lista) { const p = this.prueba; return p && p.lista === lista ? p.dato : Guardado.partida.tiendas[lista]; },
  _prueba(l, id) { const a = CATALOGO[l] && CATALOGO[l].find(q => q.id === id); this.prueba = a ? { lista: l, dato: this._dato(a) } : null; },
  tiene(a) { return !a.precio || Guardado.partida.tiendas.compras.includes(a.id); },
  // Lo último de Guardado.carga, con las perlas ya contadas: si lo gastado no cuadra con lo ganado, se perdona la diferencia
  carga(q, p) {
    const o = p.tiendas && typeof p.tiendas === 'object' ? p.tiendas : {}, ent = (v, b) => Number.isInteger(v) ? limita(v, 0, b) : 0, t = q.tiendas;
    q.rondas = ent(p.rondas, 1e6);
    t.bebidas = ent(o.bebidas, CFG.tiendas.bebida.max); t.visto = this.FICHAS.map(f => f.id).filter(id => Array.isArray(o.visto) ? o.visto.includes(id) : o.visto === true && id === 'vergel');
    const si = Array.isArray(o.compras) ? o.compras : [];
    for (const l in CATALOGO) {
      for (const a of CATALOGO[l]) if (a.precio && si.includes(a.id)) t.compras.push(a.id);
      const a = CATALOGO[l].find(q => q.id === o[l]?.id && (!q.precio || t.compras.includes(q.id))); if (a) t[l] = this._dato(a);
    }
    t.gastado = Math.min(ent(o.gastado, 1e7), Math.max(0, Guardado.saldo()));
  },
  reinicia() { this.t = this.pide = this.vista = 0; this.aqui = null; this.prueba = null; Gatos.reinicia(); },

  // ---- el escaparate
  // con máquinas atacando no atiende; en misión, sí
  abierta() { return !Combate.enCombate() && !Combate.hayEnemigos(); },
  cerca(alcance = CFG.tiendas.alcance) {
    const j = Jugador, p = j.p;
    if (Juego.estado !== 'jugando' || Juego.escena || Guion.fase || Interiores.fijo || Libre.carrera || j.modo !== 'suelo' || j.sobre) return null;
    for (const f of this.FICHAS) if (Math.abs(p.y - Mundo.alturaBajo(f.sitio.x, f.sitio.z, 3)) < 1.5 && Math.hypot(p.x - f.sitio.x, p.z - f.sitio.z) < alcance) return f;
    return null;
  },
  paga(precio) {
    if (Guardado.saldo() < precio) return false;
    Guardado.partida.tiendas.gastado += precio; return true;
  },
  // lo que cuesta todo lo que se compra una sola vez
  todo() { let s = 0; for (const l in CATALOGO) for (const a of CATALOGO[l]) s += a.precio; return s; },
  // compra (si hace falta) y se lo pone
  elige(lista, id) {
    const t = Guardado.partida.tiendas, a = CATALOGO[lista].find(q => q.id === id), nuevo = !this.tiene(a);
    if (nuevo) { if (!this.paga(a.precio)) return 'perlas'; t.compras.push(id); }
    else if (t[lista].id === id) return 'puesto';
    t[lista] = this._dato(a); Guardado.guarda(); Eventos.emite('compra', lista, nuevo); return nuevo ? '' : 'cambia';
  },
  // compra una bebida: '' si ha ido bien; si no, por qué no
  compraBebida() {
    const t = Guardado.partida.tiendas, B = CFG.tiendas.bebida;
    if (t.bebidas >= B.max) return 'llena';
    if (!this.paga(B.precio)) return 'perlas';
    t.bebidas++; Guardado.guarda(); Eventos.emite('compra', 'bebida'); return '';
  },

  // ---- la bebida. Se gasta al acabar el gesto: si un golpe o Vega misma lo cortan, se queda en la mano
  // por qué no puede beber ahora: '' si puede; 'espera' si está con otra cosa
  falta(j) {
    if (!Combate.enPie() || Juego.escena || Guion.fase || Combos.remate || Combos.silencioso) return 'espera';
    if (Guardado.partida.tiendas.bebidas < 1) return 'nada';
    if (Nado.buceando(j)) return 'agua';
    if (j.vida >= j.vidaMax) return 'vida';
    return j.modo === 'rompiente' || j.modo === 'lanza' || j.modo === 'esquiva' || j.modo === 'aupa' || Combos.golpe || Combos.surtidor || Defensa.ventana ? 'espera' : '';
  },
  // antes que Jugador.paso y Moto.paso, que se quedan con las pulsaciones
  paso(dt) {
    const j = Jugador, E = Entrada, B = CFG.tiendas.bebida;
    this.aqui = this.cerca();
    if (!this.aqui && Gatos.paso(dt)) return;
    if (this.aqui && E.pulsos.moto && !Estaciones.banco && this.abierta() && E.usa('moto')) { Eventos.emite('abreTienda', this.aqui); return; }
    if (E.usa('beber') && !this.t) this.pide = B.espera;
    if (this.t > 0) {
      if (this._corta(j)) { this.t = 0; Eventos.emite('bebeCorta'); return; }
      if ((this.t -= dt) > 1e-9) return;
      this.t = 0; Guardado.partida.tiendas.bebidas--;
      j.vida = Math.min(j.vidaMax, j.vida + B.vida);
      Guardado.guarda(); Eventos.emite('bebida', j); return;
    }
    if (!(this.pide > 0)) return;
    const no = this.falta(j);
    if (no === 'espera' && (this.pide -= dt) > 0) return;
    this.pide = 0;
    if (no) { if (no !== 'espera') Eventos.emite('sinBeber', no); return; }
    this.t = B.dura; Eventos.emite('bebe', j);
  },
  _corta(j) {
    const P = Entrada.pulsos;       // en la moto, esos botones conducen
    if (Combate.tDanio < CFG.tiendas.bebida.dura - this.t) return true;      // la han herido después de empezar
    return j.modo !== 'moto' && !!(P.golpe || P.fuerte || P.esquiva || P.desvio || P.geiser || P.remolino || P.rompiente || P.surtidor) || this.falta(j) === 'espera' || Nado.buceando(j);
  },

  // ---- pantalla
  empieza() {
    Eventos.cuando('abreTienda', f => { if (Juego.estado === 'jugando') { Juego.pausa(true); this._abre(f); } });
    const dice = { nada: 'Sin bebidas', vida: 'Vida completa', agua: 'Sal a la superficie' };
    Eventos.cuando('sinBeber', no => { $('hud-bebida-texto').textContent = dice[no]; this.tTexto = 1.8; Interfaz.cambia(); });
    Eventos.cuando('bebeCorta', () => { $('hud-bebida-texto').textContent = 'Interrumpida'; this.tTexto = 1.2; });
    Eventos.cuando('bebe', () => { this.tTexto = 0; Interfaz.cambia(); });
    $('btn-tienda-seguir').addEventListener('click', () => this._cierra());
    for (const ev of ['focusin', 'mouseover']) $('tienda-lista').addEventListener(ev, e => { const b = e.target.closest('.articulo[data-lista]'); if (b) { this._prueba(b.dataset.lista, b.dataset.id); if (ev === 'focusin' && b.scrollIntoView) b.scrollIntoView({ block: 'nearest' }); } });
    $('tienda-lista').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !Interfaz._pronto()) this._elige(b); });
  },
  _abre(f) {
    this.ficha = f; $('tienda-aviso').textContent = '';
    $('tienda-titulo').textContent = f.sitio.nombre; this._pinta();
    this._visto(f);
    if (f.listas) Equipo.presta(f.listas.includes('pintura'));      // el probador: la cámara delante de Vega o de la Galerna
    Interfaz._protege(); Interfaz.abre('tienda'); $('tienda-lista').scrollTop = 0;
    ($('tienda-lista').querySelector('[aria-pressed="true"]') || $('tienda-lista').querySelector('button')).focus();
  },
  _cierra() { if (Interfaz._pronto() || Interfaz.pila.at(-1)?.id !== 'tienda') return; this.prueba = null; Equipo.devuelve(); Interfaz.vuelve(); Interfaz.sigue(); },
  _pinta() {
    const p = Guardado.partida, B = CFG.tiendas.bebida, n = p.tiendas.bebidas, f = this.ficha;
    $('tienda-saldo').textContent = Guardado.saldo(); $('tienda').classList.toggle('de-colores', !!f.listas);
    if (f.listas) { this._colores(f); return; }
    $('tienda-que').textContent = 'Agua de azahar. Devuelve ' + B.vida + ' de vida, también en plena pelea.';
    $('tienda-lista').innerHTML = '<button type="button" class="articulo" data-id="bebida"><svg viewBox="0 0 20 26" aria-hidden="true"><use href="#i-frasco"/></svg>' +
      '<span><b>Comprar una</b><small>Llevas ' + n + ' de ' + B.max + '</small></span><span class="precio"><span class="perla"></span>' + B.precio + '<span class="solo-lector"> perlas de sal</span></span></button>';
    Controles.pinta($('tienda-pie'), 'Beber|[beber]');
  },
  _elige(b) {
    const id = b.dataset.id, l = b.dataset.lista;
    if (l) {
      const a = CATALOGO[l].find(q => q.id === id), r = this.elige(l, id);
      $('tienda-aviso').textContent = r === 'perlas' ? this._faltan(a.precio) : r === 'puesto' ? '' : '«' + a.nombre + '»' + (r ? ' en uso.' : ': compra hecha.');
      this._pinta(); $('tienda-lista').querySelector('[data-id="' + id + '"]').focus(); return;
    }
    const no = this.compraBebida();
    $('tienda-aviso').textContent = !no ? 'Comprada.' : no === 'llena' ? 'No puedes llevar más de ' + CFG.tiendas.bebida.max + '.' : this._faltan(CFG.tiendas.bebida.precio);
    this._pinta(); $('tienda-lista').querySelector('[data-id="' + id + '"]').focus();
  },
  _visto(f) { const v = Guardado.partida.tiendas.visto; if (!v.includes(f.id)) { v.push(f.id); Guardado.guarda(); } },
  _colores(f) {
    const muestra = a => '<span class="muestra" aria-hidden="true">' + f.muestra.map(k => a.colores[k]).filter(Boolean).map(c => '<i style="background:' + c + '"></i>').join('') + '</span>';
    $('tienda-que').textContent = f.que + ' Al pasar por cada opción, la ves puesta.'; $('tienda-pie').textContent = '';
    $('tienda-lista').innerHTML = f.listas.map(l => (f.titulos ? '<h3>' + f.titulos[l] + '</h3>' : '') + CATALOGO[l].map(a => {
      const mio = this.tiene(a), va = Guardado.partida.tiendas[l].id === a.id;
      return '<button type="button" class="articulo" data-lista="' + l + '" data-id="' + a.id + '" aria-pressed="' + va + '">' + muestra(a) + '<span><b>' + a.nombre + '</b></span>' +
        (mio ? '<span class="precio">' + (va ? 'En uso' : 'Tuyo') + '</span>' : '<span class="precio"><span class="perla"></span>' + a.precio + '<span class="solo-lector"> perlas de sal</span></span>') + '</button>';
    }).join('')).join('');
  },
  _faltan(precio) {
    const n = precio - Guardado.saldo();
    return (n === 1 ? 'Te falta 1 perla.' : 'Te faltan ' + n + ' perlas.') + ' Despeja otra vez las calles con máquinas y ganarás ' + CFG.tiendas.ronda + ' cada vez.';
  },

  // ---- en el HUD: lo que lleva, junto a la vida, y la ayuda del escaparate
  hud(dt) {
    const n = Guardado.partida.tiendas.bebidas, e = $('hud-bebida');
    if (this.tTexto > 0) this.tTexto -= dt;
    const texto = this.tTexto > 0, clave = n + (texto ? 't' : '') + (this.t > 0 ? 'b' : '');
    if (this._hud === clave) return;
    this._hud = clave;
    e.hidden = !n && !texto; $('hud-bebida-texto').hidden = !texto;
    e.classList.toggle('bebiendo', this.t > 0);
    e.setAttribute('aria-label', 'Agua de azahar, ' + n + ' de ' + CFG.tiendas.bebida.max);
    Array.from($('hud-frascos').children).forEach((q, i) => q.classList.toggle('lleno', i < n));
  },
  // la ayuda que toca, o ''. La de «hay una tienda» sale hasta que se ha leído entera una vez
  ayuda(dt) {
    { const g = !this.aqui && Gatos.ayuda(); if (g) return g; }
    if (this.aqui) return this.abierta() ? '[moto]|Mirar el escaparate' : 'La tienda no atiende con máquinas atacando';
    const v = Guardado.partida.tiendas.visto; if (v.length === this.FICHAS.length) return '';
    const f = this.cerca(CFG.tiendas.avisa); if (!f || v.includes(f.id) || !this.abierta()) return '';
    if (this.lee !== f) { this.lee = f; this.vista = 0; }
    if ((this.vista += dt) >= CFG.tiendas.lee) this._visto(f);
    return f.consejo;
  },
};
