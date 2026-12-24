// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · interiores (H5.4, docs/DISENO-H5-4.md §0-§2): núcleo común de la H5.4 y la H5.6. Registro, kit de montaje,
// puertas, entrar y salir, la ciudad congelada (capa aparte en Mundo, máquinas aparte), cámara, luz y guardado.
// Las fichas (interiores/*.js) llaman a Interiores.registra y montan sus piezas con el kit K que reciben en monta(K).
'use strict';
const Interiores = {
  registro: {}, actual: null, fijo: false, vagon: null, espera: 0, bloqueo: null, escena: null, tFunde: 0, msMontaje: 0, entradas: 0,
  piezas: [], luces: [], perlas: [], circulos: [], aguas: [], tramos: {}, comunes: [], malla: null,
  _enem: null, _ciudadEnem: null, _u: null, _lim: { x: 0, y: 0, z: 0 },

  registra(d) {
    for (const k of ['id', 'nombre', 'tipo', 'puerta', 'entrada', 'salida', 'libre', 'monta'])
      if (d[k] === undefined) throw new Error('Interior sin «' + k + '»: ' + d.id);
    if (!d.abre) d.abre = () => true;
    if (!d.luz) d.luz = () => 0.6;
    if (!d.luzPrincipal) d.luzPrincipal = { dir: [0.3, 1, 0.2], color: '#ffe0b0', ambiente: '#605048', niebla: ['#18120f', 60] };
    this.registro[d.id] = d;
    return d;
  },

  // ---- guardado: partida.interiores = { perlas: ['campanario-0', …], vistas: ['campanario', …] } (H5.4 §1.7, sin subir la versión)
  _ids() { return Object.keys(this.registro).concat(['vagon']); },
  carga(q, p) {
    const ids = this._ids(), o = p.interiores || {};
    const perla = id => typeof id === 'string' && ids.includes(id.replace(/-\d{1,2}$/, '')) && /-\d{1,2}$/.test(id);
    q.interiores = {
      perlas: Array.isArray(o.perlas) ? [...new Set(o.perlas.filter(perla))] : [],
      vistas: Array.isArray(o.vistas) ? [...new Set(o.vistas.filter(id => ids.includes(id)))] : [],
    };
  },
  perla(id) { return Guardado.partida.interiores.perlas.includes(id); },

  // ---- puertas (§1.6 y §1.8). La condición común vive aquí; la de cada interior, en abre()
  despiertas(a) {
    const R = CFG.interiores.sinCombate;
    for (const e of Enemigos.lista) {
      if (!e.vivo || e.quieto || e.practica || e.calle || e.percibe && e.alerta !== 'combate') continue;
      if (Math.hypot(e.p.x - a.x, e.p.z - a.z) < R) return true;
    }
    return false;
  },
  puedeEntrar(d) {
    if (!d || this.actual || Juego.estado !== 'jugando' || Juego.escena || Guion.fase) return false;
    const F = Misiones.id && MISIONES[Misiones.id].fases[Misiones.fase];
    if (F && F.puerta === d.id) return !!d.abre(Guardado.partida);
    if (Misiones.id || Libre.carrera || Libre.patrulla || EncargosJefe.actual) return false;
    if (Combate.enCombate() || this.despiertas(d.puerta)) return false;
    return !!d.abre(Guardado.partida);
  },
  lugarFuera(id) {
    const a = this.registro[id].puerta, F = CFG.interiores.fuera;
    return { x: a.x - Math.sin(a.rumbo) * F, y: a.y + 0.05, z: a.z + Math.cos(a.rumbo) * F, rumbo: a.rumbo + PI };
  },
  // ¿está p en el marco a (rumbo, ancho y 1,3 m de fondo)?
  _enMarco(p, a) {
    const dx = p.x - a.x, dz = p.z - a.z, c = Math.cos(a.rumbo || 0), s = Math.sin(a.rumbo || 0);
    const u = dx * c + dz * s, w = -dx * s + dz * c, alto = a.modo === 'buceo' ? a.alto || 2 : 0.5;
    return Math.abs(u) <= a.ancho / 2 && Math.abs(w) <= 1.3 && (a.modo === 'buceo' ? Math.abs(p.y - a.y) <= alto : Math.abs(p.y - a.y) <= alto);
  },
  _puedePasar(j, a) {
    return a.modo === 'buceo' ? Nado.buceando(j) : j.modo === 'suelo' && j.velH() < CFG.interiores.velPuerta;
  },

  // ---- entrar y salir
  entra(id, op = {}) {
    const d = this.registro[id];
    if (!d || this.actual || !op.fuerza && !this.puedeEntrar(d)) return false;
    Libre.carta = null; Libre._toma(); Misiones.sitio = null;
    Combos.cancela(); Combos.fijada = null; Efectos.limpia();
    // las máquinas de la ciudad se quedan como estaban; dentro, lista propia (se crea una vez)
    const E = Enemigos, z = this._enem || (this._enem = { lista: [], balas: [] });
    this._ciudadEnem = { lista: E.lista, balas: E.balas, n: E.n, rotos: E.rotos };
    z.lista.length = z.balas.length = 0; E.lista = z.lista; E.balas = z.balas; E.n = E.rotos = 0;
    Mundo.capa('interior'); Mundo.limpiaCapa();
    const b = d.libre, I = CFG.interiores.isla; Mundo.rects.push([b.x0 - I, b.z0 - I, b.x1 + I, b.z1 + I]);
    this.actual = d; this.fijo = d.tipo === 'fijo'; this.espera = 0; this.bloqueo = d.salida; this.entradas++;
    this.piezas.length = this.luces.length = this.perlas.length = this.circulos.length = this.aguas.length = 0; this.tramos = {};
    const t0 = performance.now();
    d.monta(this.K);
    this._dibuja();
    this.msMontaje = performance.now() - t0;
    this._luz(true); Sigilo.luzInterior = p => d.luz(p);
    const a = op.desde || d.entrada;
    Juego.coloca(a.x, a.y, a.z, a.rumbo); Camara.corteSig = 'interior';
    this.tFunde = op.sinFundido ? 0 : CFG.interiores.funde;
    if (!op.fuerza) Juego.apuntaLugar();
    Eventos.emite('interior', d.id, true);
    return true;
  },
  sal(op = {}) {
    const d = this.actual;
    if (!d) return false;
    d.sal?.();
    Efectos.limpia(); Combos.cancela(); Combos.fijada = null;
    this._tira();
    Mundo.capa('ciudad');
    const E = Enemigos, c = this._ciudadEnem;
    if (c) { E.lista = c.lista; E.balas = c.balas; E.n = c.n; E.rotos = c.rotos; this._ciudadEnem = null; }
    this._luz(false); Sigilo.luzInterior = null; Dibujo.sombraVieja = true;
    this.actual = null; this.fijo = false; this.bloqueo = d.puerta; this.espera = 0;
    if (!op.sinColocar) {
      const a = this.lugarFuera(d.id);
      Juego.coloca(a.x, a.y, a.z, a.rumbo); Camara.corteSig = 'interior'; Vida._reparte(true);
    }
    Libre._devuelve();
    this.tFunde = op.sinFundido ? 0 : CFG.interiores.funde;
    Eventos.emite('interior', d.id, false);
    return true;
  },
  // salir al menú, nueva(), continuar y las pruebas: fuera sin fundido y con la capa de la ciudad pase lo que pase
  reinicia() {
    if (this.actual) this.sal({ sinFundido: true, sinColocar: true });
    Mundo.capa('ciudad');
    this.bloqueo = null; this.espera = 0; this.tFunde = 0;
  },

  // ---- cada paso de simulación (dentro y fuera)
  paso(dt) {
    if (Juego.estado !== 'jugando') return;
    const j = Jugador, p = j.p, d = this.actual;
    if (d) {
      for (const q of this.perlas) if (!q.cogida && Math.hypot(p.x - q.x, p.y + 0.9 - q.y, p.z - q.z) < CFG.perlas.recoge) {
        q.cogida = true; Guardado.partida.interiores.perlas.push(q.id); if (q.malla) q.malla.visible = false;
        Experiencia.gana(CFG.experiencia.perla, 'perla'); Eventos.emite('perla', q, Guardado.partida.interiores.perlas.length);
      }
      for (const c of this.circulos) {
        if (Math.hypot(p.x - c.x, p.y - c.y, p.z - c.z) > c.r) c.t = 0;
        else if (c.t < CFG.interiores.circulo && (c.t += dt) >= CFG.interiores.circulo) c.alEntrar();
      }
      for (const k in this.tramos) { const t = this.tramos[k]; if (t.malla && t.malla.position.y > t.y) t.malla.position.y = Math.max(t.y, t.malla.position.y - 5 / 1.2 * dt); }
      d.paso?.(dt);
      if (this.actual !== d) return;
    } else this._vistas(p);
    if (this.bloqueo && Math.hypot(p.x - this.bloqueo.x, p.z - this.bloqueo.z) >= CFG.interiores.alejarse) this.bloqueo = null;
    if (!this.bloqueo) {
      if (d) {
        if (this._puedePasar(j, d.salida) && this._enMarco(p, d.salida)) { if ((this.espera += dt) >= CFG.interiores.tPuerta - 1e-9) this.sal(); return; }
      } else for (const id in this.registro) {
        const f = this.registro[id], a = f.puerta;
        if (!this._enMarco(p, a) || !this._puedePasar(j, a) || !this.puedeEntrar(f)) continue;
        if ((this.espera += dt) >= CFG.interiores.tPuerta - 1e-9) this.entra(id);
        return;
      }
    }
    this.espera = 0;
  },
  _vistas(p) {
    if ((Juego.t * 4 | 0) === this._tv) return;          // cuatro veces por segundo basta
    this._tv = Juego.t * 4 | 0;
    const l = Guardado.partida.interiores.vistas, R = CFG.interiores.verPuerta;
    for (const id in this.registro) {
      const a = this.registro[id].puerta;
      if (!l.includes(id) && Math.hypot(p.x - a.x, p.z - a.z) < R && this.registro[id].abre(Guardado.partida)) l.push(id);
    }
  },

  // ---- el kit de montaje (§2.2). Medidas en metros; centro en planta y base abajo, como Ciudad.caja
  K: {
    caja(x, y, z, w, h, d, o = {}) {
      const I = Interiores, giro = o.giro || 0, gira = Math.abs(Math.sin(giro)) > 0.7, cw = gira ? d : w, cd = gira ? w : d;
      const choca = o.choca === undefined ? 0 : o.choca;
      if (choca >= 0) Mundo.caja(x - cw / 2, y, z - cd / 2, x + cw / 2, y + h, z + cd / 2, choca);
      I.piezas.push({ cl: 'caja', x, y, z, w, h, d, giro, estilo: o.est === undefined ? EST.LISO : o.est, color: o.color || '#7a7470', brillo: o.brillo || 0, semilla: 0 });
    },
    adorno(x, y, z, w, h, d, o = {}) { Interiores.K.caja(x, y, z, w, h, d, Object.assign({}, o, { choca: -1 })); },
    cilindro(x, y, z, r, h, o = {}) {
      const choca = o.choca === undefined ? 0 : o.choca;
      if (choca >= 0) Mundo.cilindro(x, y, z, r, y + h, choca);
      Interiores.piezas.push({ cl: 'cilindro', x, y, z, w: 2 * r, h, d: 2 * r, giro: 0, estilo: o.est === undefined ? EST.LISO : o.est, color: o.color || '#7a7470', brillo: o.brillo || 0, semilla: 0 });
    },
    prisma(x, y, z, w, h, d, o = {}) {
      Interiores.piezas.push({ cl: 'prisma', x, y, z, w, h, d, giro: o.giro || 0, estilo: o.est === undefined ? EST.LISO : o.est, color: o.color || '#7a7470', brillo: o.brillo || 0, semilla: 0 });
    },
    losa(x0, z0, x1, z1, h) { Mundo.losa(x0, z0, x1, z1, h); },
    // rampa en el rectángulo, de yA a yB a lo largo del eje ('x' o 'z')
    rampa(x0, z0, x1, z1, yA, yB, eje = 'x') {
      const cz = (z0 + z1) / 2, cx = (x0 + x1) / 2;
      Mundo.rampas.push(eje === 'x' ? { x0, y0: yA, z0: cz, x1, y1: yB, z1: cz, a: (z1 - z0) / 2, activa: true } : { x0: cx, y0: yA, z0, x1: cx, y1: yB, z1, a: (x1 - x0) / 2, activa: true });
    },
    // agua a −2 con su lámina (§1.4); «tramo» para vaciarla luego con K.vacia(tramo)
    agua(x0, z0, x1, z1, fondo, o = {}) {
      const r = { x0, z0, x1, z1, fondo };
      Mundo.aguas.push(r); Interiores.aguas.push(r);
      if (o.tramo !== undefined) Interiores.tramos[o.tramo] = { r, y: CFG.mar.nivel, malla: null };
    },
    vacia(tramo) {
      const t = Interiores.tramos[tramo]; if (!t || t.vacio) return;
      t.vacio = true; const i = Mundo.aguas.indexOf(t.r); if (i >= 0) Mundo.aguas.splice(i, 1);
      Mundo.losa(t.r.x0, t.r.z0, t.r.x1, t.r.z1, t.r.fondo); t.y = t.r.fondo;
    },
    tapa(x, y, z, w, h, d) { Mundo.tapa(x, y, z, w, h, d); },
    luz(x, y, z, color, radio, fuerza = 1) { Interiores.luces.push({ x, y, z, c: lineal(color), r: radio, f: fuerza }); },
    perla(n, x, y, z) {
      const id = Interiores.actual.id + '-' + n;
      if (!Interiores.perla(id)) Interiores.perlas.push({ id, x, y, z, cogida: false, malla: null });
    },
    circulo(clave, x, y, z, r, alEntrar) { Interiores.circulos.push({ clave, x, y, z, r, alEntrar, t: 0 }); },
    maquina(tipo, x, y, z, op) { return Enemigos.nuevo(tipo, x, y, z, op); },
    persona(id, x, y, z, rumbo, pose) { return Gente.extra ? Gente.extra(id, x, y, z, rumbo, pose) : null; },
  },

  // ---- dibujo: escena propia con las piezas horneadas en una malla (material de los edificios), la lámina del agua, las perlas
  // y lo común (Vega, máquinas, efectos y los lotes de VistaJefes), que vuelve a la escena de la ciudad al salir
  _dibuja() {
    if (typeof THREE === 'undefined' || !Dibujo.escena) return;
    const e = this.escena || (this.escena = new THREE.Scene());
    let nv = 0, ni = 0;
    for (const q of this.piezas) { const m = _hornea.medida[q.cl]; nv += m[0]; ni += m[1]; }
    const h = new Horno(Math.max(nv, 4), Math.max(ni, 6));
    for (const q of this.piezas) { const k = h.v; h.color(q.color, q.brillo); _hornea[q.cl](h, q); if (q.estilo !== EST.LUZ) this._hornea(h, k); }
    this.malla = h.malla(Dibujo.cal && !Dibujo.cal.interior ? Materiales.edificioSimple : Materiales.edificio);
    e.add(this.malla);
    if (!this._mAgua) {
      this._mAgua = new THREE.MeshBasicMaterial({ color: 0x1d7f86, transparent: true, opacity: 0.55, depthWrite: false });
      this._gPerla = new THREE.OctahedronGeometry(0.38); this._mPerla = new THREE.MeshBasicMaterial({ color: 0xacfff2 });
    }
    for (const r of this.aguas) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(r.x1 - r.x0, r.z1 - r.z0), this._mAgua);
      m.rotation.x = -PI / 2; m.position.set((r.x0 + r.x1) / 2, CFG.mar.nivel, (r.z0 + r.z1) / 2); m.agua = true; e.add(m);
      for (const k in this.tramos) if (this.tramos[k].r === r) this.tramos[k].malla = m;
    }
    for (const q of this.perlas) { const o = q.malla = new THREE.Mesh(this._gPerla, this._mPerla); o.position.set(q.x, q.y, q.z); e.add(o); }
    if (!VistaJefes.lotes) VistaJefes.inicia();
    const lista = [...VistaJefes.lotes, ...Object.values(Vera), Maquinas.espiral, ...Maquinas.sil.map(s => s.M),
      ...Object.entries(Maquinas.m).filter(([id]) => id !== 'mareo' && id !== 'latido').map(([, o]) => o), Estela.malla,
      Efectos.mAn, Efectos.gotas, Efectos.contacto, Efectos.columna];
    this.comunes = Dibujo.escena.children.filter(o => lista.includes(o));
    for (const o of this.comunes) e.add(o);
  },
  // luz horneada (§1.15): cada luz suma a los vértices de la pieza según la distancia y la cara
  _hornea(h, k0) {
    if (!this.luces.length) return;
    for (let k = k0; k < h.v; k++) {
      const x = h.p[k * 3], y = h.p[k * 3 + 1], z = h.p[k * 3 + 2], nx = h.n[k * 4] / 127, ny = h.n[k * 4 + 1] / 127, nz = h.n[k * 4 + 2] / 127;
      let r = 0, g = 0, b = 0;
      for (const L of this.luces) {
        const dx = L.x - x, dy = L.y - y, dz = L.z - z, D = Math.hypot(dx, dy, dz) || 1e-3;
        if (D >= L.r) continue;
        const a = (1 - D / L.r) ** 2 * L.f * Math.max(0.25, (dx * nx + dy * ny + dz * nz) / D);
        r += L.c.r * a; g += L.c.g * a; b += L.c.b * a;
      }
      const c = h.c, i = k * 4, f = v => v / 255 * (v / 255);
      c[i] = Math.round(Math.sqrt(Math.min(1, f(c[i]) * (0.6 + r))) * 255);
      c[i + 1] = Math.round(Math.sqrt(Math.min(1, f(c[i + 1]) * (0.6 + g))) * 255);
      c[i + 2] = Math.round(Math.sqrt(Math.min(1, f(c[i + 2]) * (0.6 + b))) * 255);
    }
  },
  _tira() {
    const e = this.escena;
    if (!e) return;
    for (const o of this.comunes) Dibujo.escena.add(o);
    this.comunes = [];
    for (const o of e.children.slice()) { e.remove(o); if (o === this.malla || o.agua) o.geometry.dispose(); }
    this.malla = null;
    for (const q of this.perlas) q.malla = null;
    for (const k in this.tramos) this.tramos[k].malla = null;
  },
  // luz principal del interior en los uniformes del cielo (§1.15); al salir vuelve la de la hora
  _luz(dentro) {
    if (typeof U === 'undefined' || !U.uSol.value) return;
    const K = ['uSolColor', 'uAmbC', 'uAmbS', 'uNiebla', 'uHorizonte', 'uCenit', 'uHalo', 'uDens', 'uVent', 'uCercaT'];
    if (dentro) {
      const s = this._u = { sol: U.uSol.value.clone(), luz: U.uLuz.value.clone(), m: U.uSombraM.value.clone() };
      for (const k of K) s[k] = U[k].value;
      const L = this.actual.luzPrincipal, C = CFG.interiores, n = lineal(L.niebla[0]);
      U.uSol.value.set(L.dir[0], L.dir[1], L.dir[2]).normalize(); U.uLuz.value.copy(U.uSol.value);
      U.uSolColor.value = lineal(L.color).multiplyScalar(C.luzSol);
      U.uAmbC.value = lineal(L.ambiente).multiplyScalar(C.luzAmb); U.uAmbS.value = lineal(L.ambiente).multiplyScalar(C.luzAmb * 0.7);
      U.uNiebla.value = n; U.uHorizonte.value = n.clone(); U.uCenit.value = n.clone(); U.uHalo.value = lineal('#000000');
      U.uDens.value = 1.3 / L.niebla[1]; U.uVent.value = 0; U.uCercaT.value = 0;
      U.uSombraM.value.set(0, 0, 0, -5, 0, 0, 0, -5, 0, 0, 0, 0, 0, 0, 0, 1);      // la sombra grande es de la ciudad: fuera del mapa, sin sombra
    } else if (this._u) {
      const s = this._u; this._u = null;
      U.uSol.value.copy(s.sol); U.uLuz.value.copy(s.luz); U.uSombraM.value.copy(s.m);
      for (const k of K) U[k].value = s[k];
    }
  },

  // ---- cámara (§1.1): como mucho a 3,8 m del pivote y dentro de la caja libre del interior
  limitaCamara(c, x, y, z) {
    const b = this.actual.libre, C = CFG.interiores, M = C.margen, D = Math.hypot(c.x - x, c.y - y, c.z - z);
    if (D > C.camara) { const k = C.camara / D; c.x = x + (c.x - x) * k; c.y = y + (c.y - y) * k; c.z = z + (c.z - z) * k; }
    c.x = limita(c.x, b.x0 + M, b.x1 - M); c.y = limita(c.y, b.y0 + M, b.y1 - M); c.z = limita(c.z, b.z0 + M, b.z1 - M);
    return c;
  },
  // distancia libre desde p hacia (dx, dz) hasta max: para los planos fijos (misión superada) dentro
  radioLibre(p, dx, dz, max) {
    const b = this.actual.libre, M = CFG.interiores.margen, y = p.y + 2.4;
    let d = 0;
    while (d < max) {
      const n = d + 0.25, x = p.x + dx * n, z = p.z + dz * n;
      if (x < b.x0 + M || x > b.x1 - M || z < b.z0 + M || z > b.z1 - M || y > b.y1 - M || Mundo.dentro(x, y - 0.15, z, 0.15, 0.3, 0) >= 0) break;
      d = n;
    }
    return Math.max(1.5, d);
  },

  // ---- cada fotograma de dibujo (Interfaz.fotograma): fundido y nombre de la puerta cercana
  cuadro(dt) {
    const f = $('funde-interior');
    if (f) { if (this.tFunde > 0) this.tFunde = Math.max(0, this.tFunde - dt); const o = this.tFunde / CFG.interiores.funde; if (f._o !== o) { f._o = o; f.style.opacity = o; } }
    const n = $('hud-puerta'); if (!n) return;
    let t = '';
    if (Estaciones.dentro && Juego.estado === 'jugando') t = Estaciones.rotulo();
    else if (!this.actual && Juego.estado === 'jugando') {
      const p = Jugador.p, R = CFG.interiores.nombre;
      for (const id in this.registro) { const d = this.registro[id], a = d.puerta; if (Math.hypot(p.x - a.x, p.z - a.z) < R && Math.abs(p.y - a.y) < 6 && d.abre(Guardado.partida)) { t = d.nombre; break; } }
    }
    if (n._t !== t) { n._t = t; n.textContent = t; n.hidden = !t; }
  },
  // marcos de las puertas (lotes de VistaJefes): dos jambas, dintel y un aro en el suelo que late
  dibujaPuertas(v) {
    const k = Opciones.movimientoReducido ? 1 : 0.75 + 0.25 * Math.sin(Juego.t * 3);      // con movimiento reducido, quieto (§4.9)
    for (const id in this.registro) {
      const d = this.registro[id], a = d.puerta;
      if (d.tipo !== 'fijo' || !d.abre(Guardado.partida) || Math.hypot(Camara.x - a.x, Camara.z - a.z) > 85) continue;
      v.origen(a.x, a.y, a.z, a.rumbo);
      for (const s of [-1, 1]) v.pieza(s * a.ancho / 2, a.alto / 2, 0, 0.16, a.alto, 0.18, v.luz);
      v.pieza(0, a.alto, 0, a.ancho + 0.16, 0.18, 0.18, v.luz);
      v.aro(0, 0.08, 0, 1.2 + 0.25 * k, v.laton);
    }
    v.origen(0, 0, 0);
  },
  // mapa de la pausa: icono de cada interior abierto (#ico-<icono>) y su nombre en la lista de encargos
  mapa() {
    const p = Guardado.partida, l = $('pm-encargos'), g = $('mapa-encargos');
    for (const d of Object.values(this.registro)) {
      if (d.tipo !== 'fijo' || !d.abre(p)) continue;
      const a = d.puerta, extra = d.progreso ? d.progreso(p) : '';
      l.hidden = false;
      l.textContent += (l.textContent ? '\n' : '') + d.nombre + (extra ? ' (' + extra + ')' : '');
      g.innerHTML += '<g data-x="' + a.x + '" data-z="' + a.z + '" transform="translate(' + a.x + ' ' + a.z + ')"><title>' + d.nombre + '</title><rect x="-26" y="-26" width="52" height="52" rx="10" fill="#102c38" stroke="#46f3de" stroke-width="5"/>' +
        '<use href="#ico-' + d.icono + '" x="-18" y="-18" width="36" height="36" color="#e8fffb"/></g>';
    }
    this._escalaIconos(); if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => this._escalaIconos());
  },
  // el cuadro mide 52 unidades del mapa: en un móvil eran 9 px. Se agranda hasta 16 px en pantalla como mínimo
  _escalaIconos() {
    const g = $('mapa-encargos'), svg = g && g.ownerSVGElement; if (!svg || !svg.getBoundingClientRect) return;
    const w = svg.getBoundingClientRect().width, vb = svg.viewBox && svg.viewBox.baseVal; if (!(w > 0) || !vb || !vb.width) return;
    const k = Math.max(1, CFG.interiores.iconoMapa * vb.width / (52 * w));
    for (const n of g.querySelectorAll('g[data-x]')) n.setAttribute('transform', 'translate(' + n.dataset.x + ' ' + n.dataset.z + ') scale(' + k.toFixed(3) + ')');
  },
};
