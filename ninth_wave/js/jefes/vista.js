// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · dos lotes para las piezas de ambos encargos, con el mismo material
// de los vehículos. Coordenadas locales al jefe, los modelos miran hacia −z.
'use strict';
const VistaJefes = {
  blanco: 0xf3f4ea, oscuro: 0x233440, gris: 0x81949c, laton: 0xf7ba54, rojo: 0xe23d4b, luz: 0x56f3df,
  matriz: new THREE.Object3D(), color: new THREE.Color(),
  origen(x, y, z, giro = 0) { this.x = x; this.y = y; this.z = z; this.c = Math.cos(giro); this.s = Math.sin(giro); this.r = giro; },
  pieza(x, y, z, w, h, l, color, bola = false, rx = 0, rz = 0, ry = 0, brillo = 1) {
    const m = this.metal ? (bola ? this.bolasM : this.cubosM) : bola ? this.bolas : this.cubos, o = this.matriz, i = m.count++;
    o.position.set(this.x + this.c * x - this.s * z, this.y + y, this.z + this.s * x + this.c * z);
    o.rotation.set(rx, ry - this.r, rz, 'YXZ'); o.scale.set(w, h, l); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    const c = this.color.setHex(color).multiplyScalar(brillo);
    m.geometry.attributes.iCol.setXYZW(i, c.r, c.g, c.b, 0);
  },
  // una pieza de Blender, colocada y estirada como pieza(): el cubo de lado 1 en que está hecha pasa a medir w × h × l
  parte(n, x, y, z, w, h, l, color, rx = 0, rz = 0, ry = 0) {
    const m = this.partes[n], o = this.matriz, i = m.count++;
    o.position.set(this.x + this.c * x - this.s * z, this.y + y, this.z + this.s * x + this.c * z);
    o.rotation.set(rx, ry - this.r, rz, 'YXZ'); o.scale.set(w, h, l); o.updateMatrix(); m.setMatrixAt(i, o.matrix);
    const c = this.color.setHex(color); m.geometry.attributes.iCol.setXYZW(i, c.r, c.g, c.b, 0);
  },
  tramo(x, y, z, X, Y, Z, ancho, color, brillo = 1) {
    const dx = X - x, dy = Y - y, dz = Z - z, h = Math.hypot(dx, dz);
    this.pieza((x + X) / 2, (y + Y) / 2, (z + Z) / 2, ancho, ancho, Math.hypot(h, dy) + 0.04,
      color, false, -Math.atan2(dy, h), 0, Math.atan2(dx, dz), brillo);
  },
  inicia() {
    const c = new Moldes(), b = new Moldes();
    c.color('#ffffff').caja(0, -0.5, 0, 1, 1, 1, 0);
    c.cara([-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5],[0,-1,0],0);
    // esfera más fina (v20261223z7). Probados y descartados: el lacado de los móviles (aSucio) dejaba la sala lila, porque el suelo y las
    // paredes son estas mismas cajas, y el bisel abría los encuentros de las cajas grandes
    b.color('#ffffff').bola(0, 0, 0, 0.5, 0.5, 0.5, 18, 12);
    this.cubos = Dibujo._copias(c.geometria(), 512); this.bolas = Dibujo._copias(b.geometria(), 128);
    { const M = this.cubos.material; if (M && M.clone) { const g = M.clone(); g.uniforms = M.uniforms; g.defines = Object.assign({}, M.defines, { SALA: 1 }); this.cubos.material = g; } }      // paneles y grano en las cajas lisas (materiales.js, SALA)
    // las piezas de los jefes van en dos lotes aparte (v20261223z9): cantos biselados y aSucio > 0, que en el material de los móviles es
    // metal lacado con reflejos y cercos de agua. La sala sigue en los lotes lisos: lacada, reflejaba el cielo y se quedaba lila
    const cm = new Moldes(), bm = new Moldes(); Maquinas._bisel(cm, 0, -0.5, 0, 1, 1, 1, 0.07, '#ffffff'); bm.color('#ffffff').bola(0, 0, 0, 0.5, 0.5, 0.5, 18, 12);
    const lacado = M => { const g = M.geometria(); g.setAttribute('aSucio', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(0.2), 1)); return g; };
    this.cubosM = Dibujo._copias(lacado(cm), 512); this.bolasM = Dibujo._copias(lacado(bm), 128);
    this.lotes = [this.cubos, this.bolas, this.cubosM, this.bolasM];
    // piezas de Blender de Bonanza (v20261223z12), una malla por pieza; si no están, duelista() usa las esferas y cajas de antes
    this.partes = {}; const S = typeof Modelos !== 'undefined' && Modelos.sueltas;
    if (S) for (const k in S) { const m = Dibujo._copias(S[k], 8); this.partes[k] = m; this.lotes.push(m); }
  },
  aro(x, y, z, r, color, dientes = false, vertical = false) {
    const N = 32;
    for (let k = 0; k < N; k++) {
      const t = TAU * k / N, a = Math.cos(t), b = Math.sin(t), giro = t + (dientes ? (k % 2 ? 0.62 : -0.62) : 0);
      this.pieza(x + a * r, y + (vertical ? b * r : 0), z + (vertical ? 0 : b * r),
        0.092, vertical ? 0.27 * r : 0.08, vertical ? 0.08 : 0.27 * r, color, false, 0, vertical ? giro : 0, vertical ? 0 : -giro, 2.8);
    }
  },
  cuadro() {
    const a = EncargosJefe, d = Misiones.d, j = a.actual;
    const algas = Armas.tiene('sargazo');
    if (!Interiores.fijo && !j && !this.lotes && !Libre.activo() && !algas) return;
    if (!this.lotes) this.inicia();
    for (const m of this.lotes) m.count = 0;
    this.origen(0, 0, 0);
    Interiores.actual?.dibuja?.(this);
    if (!Interiores.fijo && !j && Libre.activo() && !Libre.patrulla && !Libre.carrera) {
      Interiores.dibujaPuertas?.(this);
      for (const id of a.lista) if (a.disponible(id)) {
        const s = MISIONES[id].entrada;
        if (Math.hypot(Camara.x - s.x, Camara.z - s.z) < 220) this.aro(s.x, s.y + 0.1, s.z, 3, this.laton);
      }
    }
    for (const q of a.cajas) this.pieza(q.x, q.y + q.alto / 2, q.z, q.ancho, q.alto, q.fondo, q.color);
    if (j === Bonanza) this.nave(d);
    else if (j) { this.metal = false; j.dibuja(this, d); }      // El Calado es un barco al aire libre: todo él, metal lacado
    for (const e of Enemigos.lista) {
      if (!e.vivo) continue;
      if (e.ataque && e.estado === 'avisa') {
        this.origen(e.p.x, e.p.y, e.p.z, Camara.giro);
        this.aro(0, 0.25, 0, 0.65 + 1.4 * (1 - e.aviso), e.rojo ? this.rojo : this.blanco, e.rojo, true);
        if (j === Bonanza && d.e === e) for (let i = 1; i < d.copia.length; i++) {
          const q = d.copia[i];
          if (!q.avisada) break;
          this.aro(0, 0.25, 0, 0.65 + 1.4 * (1 + q.espera / e.duracion), q.rojo ? this.rojo : this.blanco, q.rojo, true);
        }
      }
    }
    if (algas) Sargazo.dibuja(this);
    for (const m of this.lotes) {
      m.visible = !!m.count;
      if (m.visible) m.instanceMatrix.needsUpdate = m.geometry.attributes.iCol.needsUpdate = true;
    }
  },
  nave(d) {
    this.origen(Bonanza.x, 0, Bonanza.z);
    const alta = Misiones.fase === 2;
    for (let k = -2; k <= 2; k++) {
      const x = k * 8;
      this.pieza(x, 11.6, 0, 0.42, 0.6, 40, this.oscuro);
      this.pieza(x, 11.28, 0, 0.19, 0.04, 31, this.blanco, false, 0, 0, 0, 3);
      for (let s = -1; s <= 1; s += 2) {
        this.pieza(x, 4, s * 19.8, 0.55, 16, 0.45, this.gris);
        this.pieza(s * 19.8, 4, x, 0.45, 16, 0.55, this.gris);
        this.pieza(x, 1, s * 19.5, 0.24, 2.4, 0.12, this.laton, false, 0, 0, 0, 2);
      }
      if (!alta) { this.pieza(x, 0.012, 0, 0.06, 0.02, 40, this.gris); this.pieza(0, 0.012, x, 40, 0.02, 0.06, this.gris); }
    }
    if (alta) for (const [x, z] of Bonanza.islas) {
      this.pieza(x, 10.96, z, 0.09, 2.14, 0.09, this.laton);
      this.pieza(x, -1.6, z, 7.08, 0.16, 7.08, this.laton);
    }
    else this.aro(0, 0.025, 0, 8, this.laton);
    this.duelista(d.e);
    if (alta && d.golpes && d.e.t < 0.34 && !d.e.zozobra) {
      const e = d.e, r = 2 + e.t * 72;
      this.origen(e.p.x, -0.45, e.p.z, e.rumbo);
      for (let k = -8; k <= 8; k++) {
        const u = k * 0.14;
        this.pieza(r * Math.sin(u), 0, -r * Math.cos(u), r * 0.15, 0.16, 0.22, this.luz, false, 0, 0, -u, 3);
      }
    }
  },
  duelista(e) {
    const p = e.p, blanco = this.blanco, negro = this.oscuro;
    const cae = e.vivo ? 0 : 1 - Misiones.d.fin / 0.85;
    const ang = e.zozobra ? 0.83 : (e.escora || 0) * 0.002, golpe = e.estado === 'avisa' ? e.aviso : 0;
    const barrido = e.replica === 'giro' || e.replica === 'propio' ? TAU : e.replica === 'barrido' ? PI : 0;
    const giro = Opciones.movimientoReducido ? 0 : barrido * suave(golpe, 0.42, 1);
    this.origen(p.x + cae * 4.5, p.y - cae * 2 - (e.zozobra ? 0.58 : 0), p.z, e.rumbo + giro);
    if (this.partes.torso) {
      // con las piezas de Blender: mismas posiciones, giros y medidas que las esferas y cajas de antes
      const T = (n, ...a) => this.parte(n, ...a), luzV = e.rojo && golpe ? this.rojo : this.luz;
      T('cadera', 0, 0, 0, 0.6, 0.64, 0.46, negro); T('torso', -ang * 0.45, 0.45, 0, 0.9, 0.95, 0.62, blanco, 0, ang); T('cabeza', -ang * 0.9, 1.08, 0, 0.46, 0.56, 0.48, blanco, 0, ang);
      T('mochila', -ang * 0.45, 0.52, 0.33, 0.5, 0.56, 0.22, this.gris, 0, ang);
      this.pieza(-ang * 0.45, 0.45, -0.3, 0.12, 0.35, 0.04, luzV === this.rojo ? this.rojo : this.laton, false, 0, ang, 0, 2);
      for (let s = -1; s <= 1; s += 2) {
        const paso = Opciones.movimientoReducido || e.estado === 'avisa' ? 0 : Math.sin(e.fase * 7) * s * 0.12;
        T('miembro', s * 0.21, -0.36, paso, 0.31, 0.72, 0.33, blanco, paso); T('nudo', s * 0.24, -0.74, paso, 0.25, 0.25, 0.25, negro); T('miembro', s * 0.25, -0.98, paso, 0.24, 0.52, 0.27, this.gris);
        this.metal = true; this.pieza(s * 0.25, -1.24, paso - 0.06, 0.25, 0.10, 0.36, negro, true); this.metal = false;
        T('hombrera', s * 0.47 - ang * 0.6, 0.78, 0, 0.42, 0.34, 0.46, this.gris, 0, ang + s * 0.28);
        if (s < 0) continue;
        const alza = e.replica === 'lanzador' ? 1 - golpe : barrido ? 0.08 : golpe;
        const r = 0.16 + 1.7 * alza - (e.t < 0.23 && e.estado === 'anda' ? 0.65 * (1 - e.t / 0.23) : 0);
        T('nudo', s * 0.44, 0.62, 0, 0.35, 0.35, 0.35, negro);
        T('guante', s * 0.51, 0.62 + 0.48 * Math.sin(r), -0.48 * Math.cos(r), 0.27, 0.3, 1.12, blanco, r);
        this.pieza(s * 0.51, 0.62 + 1.65 * Math.sin(r), -1.65 * Math.cos(r), 0.11, 0.24, 1.42, golpe && e.rojo ? this.rojo : this.luz, false, r, 0, 0, 2);
      }
      return;
    }
    this.metal = true;
    this.pieza(0, 0, 0, 0.55, 0.64, 0.41, negro, true);
    this.pieza(-ang * 0.45, 0.43, 0, 0.87, 0.92, 0.57, blanco, true, 0, ang);
    this.pieza(-ang * 0.9, 1.06, 0, 0.43, 0.57, 0.45, blanco, true, 0, ang);
    this.pieza(-ang * 0.45, 0.45, -0.28, 0.12, 0.35, 0.04, e.rojo && golpe ? this.rojo : this.laton, false, 0, ang, 0, 2);
    // armadura (v20261223z9): visera con luz, collar, hombreras, cinturón, mochila con dos toberas y cresta
    const luzV = e.rojo && golpe ? this.rojo : this.luz, gr = this.gris, la = this.laton;
    this.metal = false; this.pieza(-ang * 0.92, 1.10, -0.21, 0.30, 0.065, 0.05, luzV, false, 0, ang, 0, 2.4); this.metal = true;
    this.pieza(-ang * 0.72, 0.87, 0, 0.52, 0.11, 0.48, negro, true, 0, ang);
    this.pieza(-ang * 1.02, 1.37, 0.02, 0.05, 0.20, 0.36, la, false, 0, ang);
    this.pieza(-ang * 0.2, 0.02, 0, 0.64, 0.13, 0.48, la, true, 0, ang * 0.5);
    this.pieza(-ang * 0.45, 0.50, 0.31, 0.48, 0.56, 0.20, gr, false, 0, ang);
    for (let s = -1; s <= 1; s += 2) {
      this.pieza(s * 0.47 - ang * 0.6, 0.80, 0, 0.36, 0.20, 0.42, gr, true, 0, ang + s * 0.28);
      this.pieza(s * 0.13 - ang * 0.45, 0.44, 0.43, 0.13, 0.13, 0.12, negro, true, 0, ang);
      this.metal = false; this.pieza(s * 0.13 - ang * 0.45, 0.44, 0.49, 0.08, 0.08, 0.03, this.luz, true, 0, ang, 0, 1.6); this.metal = true;
    }
    for (let s = -1; s <= 1; s += 2) {
      const paso = Opciones.movimientoReducido || e.estado === 'avisa' ? 0 : Math.sin(e.fase * 7) * s * 0.12;
      this.pieza(s * 0.21, -0.36, paso, 0.29, 0.72, 0.31, blanco, true, paso);
      this.pieza(s * 0.24, -0.74, paso, 0.23, 0.24, 0.24, negro, true);
      this.pieza(s * 0.25, -0.96, paso, 0.22, 0.56, 0.26, this.gris, true);
      this.pieza(s * 0.24, -0.74, paso - 0.12, 0.17, 0.17, 0.10, la, true); this.pieza(s * 0.25, -1.22, paso - 0.06, 0.25, 0.10, 0.36, negro, true);      // rodillera y pie
      if (s < 0) continue;
      const alza = e.replica === 'lanzador' ? 1 - golpe : barrido ? 0.08 : golpe;
      const r = 0.16 + 1.7 * alza - (e.t < 0.23 && e.estado === 'anda' ? 0.65 * (1 - e.t / 0.23) : 0);
      this.pieza(s * 0.44, 0.62, 0, 0.35, 0.35, 0.35, negro, true);
      this.pieza(s * 0.51, 0.62 + 0.48 * Math.sin(r), -0.48 * Math.cos(r), 0.23, 0.26, 1.12, blanco, false, r);
      this.metal = false; this.pieza(s * 0.51, 0.62 + 1.65 * Math.sin(r), -1.65 * Math.cos(r), 0.11, 0.24, 1.42, golpe && e.rojo ? this.rojo : this.luz, false, r, 0, 0, 2); this.metal = true;      // la hoja de luz, lisa
    }
    this.metal = false;
  },
  hud(j) {
    if (!j && !this.antes) return;
    const b = $('hud-jefe');
    if (j !== this.antes) {
      b.classList.toggle('duelo', !!j); this.antes = j;
      $('hud-jefe-nombre').textContent = j ? j.nombre : 'El Dique';
    }
    let aviso = '';
    if (j) {
      let q = null;
      for (const e of Enemigos.lista) if (e.vivo && e.estado === 'avisa' && e.ataque && (!q || e.aviso > q.aviso)) q = e;
      if (q) aviso = (q.rojo ? '▲ Esquiva' : '○ Corta') + ' · ' + q.ataque;
      else if (Misiones.d.e?.zozobra) aviso = '¡Aturdida!';
      else if (Misiones.d.bloqueo) aviso = 'Bloqueo';
    }
    if (this.ultimo !== aviso) { this.ultimo = aviso; $('duelo-aviso').textContent = aviso; }
  },
  aviso(e) {
    if (Sonido.archivo(e.rojo ? 'jefe-aviso-rojo' : 'jefe-aviso-blanco')) return;
    if (e.rojo) { Sonido.nota(0, 0.28, 0, 0.24); Sonido.nota(1, 0.28, 0.22, 0.24); }
    else Sonido.tono(1050, 1580, 0.36, 0.3);
  },
};
Eventos.cuando('mision', m => {
  if (!m.encargo || !m.jefe || !Sonido.listo) return;
  for (const id of Object.keys(SONIDOS.efectos)) {
    if (/^(jefe-|bonanza-|calado-)|sargazo/.test(id)) Sonido._carga('efectos', id);
  }
});
Eventos.cuando('efectoJefe', (id, volumen = 1, frecuencia = 0) => {
  if (!Sonido.listo || Sonido.archivo(id, volumen)) return;
  if (frecuencia) Sonido.tono(frecuencia, frecuencia, 0.44, volumen * 0.34);
  else if (id === 'bonanza-filo') Sonido.metal(720, 0.18, 0.34);
  else if (id === 'bonanza-abanico') Sonido.golpe(0.55, 5400, 470, 0.4, 'bandpass');
  else Sonido.tono(220, 42, 0.8, 0.5);
});
