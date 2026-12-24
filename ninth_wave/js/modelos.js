// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · máquinas, jefe, Galerna, tren, coches y barcas hechos en Blender (modelos/maquinas.js, de blender/scripts/maquinas.py).
// Cada malla guarda dos geometrías, la de código y la de Blender, con las mismas medidas, pivotes y modos (aModo) y el mismo iCol: se
// cambia una por otra con el aspecto de la ciudad (Neon.activo). La simulación no se entera. aSucio lleva la sombra propia: 0 en las de código.
'use strict';

const Modelos = {
  lista: [], puesto: null,
  _lee() {
    const F = NW.maquinas, bin = atob(F.b), B = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) B[i] = bin.charCodeAt(i);
    this.datos = { d: F.d, b: B.buffer }; NW.maquinas = null;
  },
  geo(n) {
    const d = this.datos.d[n]; if (!d) return null;
    const [o, nv, ni, e] = d, b = this.datos.b, P = new Int16Array(b, o, nv * 4), Q = new Int8Array(b, o + nv * 8, nv * 4), p = new Float32Array(nv * 3), N = new Int8Array(nv * 4), m = new Float32Array(nv), s = new Uint8Array(nv);
    for (let i = 0; i < nv; i++) { for (let j = 0; j < 3; j++) { p[i * 3 + j] = P[i * 4 + j] * e; N[i * 4 + j] = Q[i * 4 + j]; } m[i] = P[i * 4 + 3]; s[i] = Math.max(2, 255 - Q[i * 4 + 3] * 2); }
    const g = new THREE.BufferGeometry(), A = (k, a, n, u) => g.setAttribute(k, new THREE.BufferAttribute(a, n, u));
    A('position', p, 3); A('normal', N, 4, true); A('aCol', new Uint8Array(b.slice(o + nv * 12, o + nv * 16)), 4, true); A('aModo', m, 1); A('aSucio', s, 1, true);
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(o + nv * 16, o + nv * 16 + ni * 2)), 1)); return g;
  },
  _pon(malla, n) {
    const nueva = malla && this.geo(n); if (!nueva) return;
    nueva.setAttribute('iCol', malla.geometry.attributes.iCol); malla.userData.vieja = malla.geometry; malla.userData.nueva = nueva; this.lista.push(malla);
  },
  empieza() {
    this.lista = []; this.puesto = null; if (typeof window === 'undefined' || !window.NW || !NW.maquinas) return;
    this._lee();
    for (const k of ['boya', 'raya', 'ancla', 'cizalla', 'sirena', 'erizo', 'percebe', 'freno', 'mareo', 'chapa']) this._pon(Maquinas.m[k], k);
    for (const k in Colosos.m) this._pon(Colosos.m[k], 'dique_' + k.replace('ñ', 'n'));
    Galerna.niveles.forEach((m, i) => this._pon(m, 'galerna' + i));
    this._pon(Dibujo.mVagon, 'vagon'); this._pon(Dibujo.mCoche, 'coche'); this._pon(Dibujo.mCocheL, 'cochel'); this._pon(Dibujo.mBus, 'bus'); this._pon(Dibujo.mBarca, 'barca'); this._pon(Dibujo.mCofre, 'cofre');
    this._pon(Estaciones.mHueco, 'hueco'); this._pon(Estaciones.mHojas, 'hoja');
    // la cabeza del tren: delante del primer vagón y, girada, detrás del último. Solo dibujo; el choque sigue siendo el del vagón
    if (this.datos.d.morro) { const m = this.mMorro = Dibujo._copias(this.geo('morro'), 4, false); m.material = Dibujo.mVagon.material; m.count = 0; m.visible = false; if (!m.parent) Dibujo.escena.add(m); Dibujo.extras.push(m); }
    this.sueltas = {}; for (const k in this.datos.d) if (/^(bz|cl|iv)_/.test(k)) this.sueltas[k.slice(3)] = this.geo(k);      // piezas de Bonanza y de El Calado: las coloca VistaJefes
    this.datos = null;
  },
  cuadro() {
    const M = this.mMorro;
    if (M) {
      let n = 0; if (Neon.activo && !Interiores.fijo && Dibujo.mVagon.visible) { const a = Juego.alfa; for (const t of Vida.trenes) { const v = t.vagones, f = v[0], u = v[v.length - 1];
        Dibujo._pon(M, n++, mezcla(f.xa, f.x, a), f.y, mezcla(f.za, f.z, a), f.a, 1, null, 0); Dibujo._pon(M, n++, mezcla(u.xa, u.x, a), u.y, mezcla(u.za, u.z, a), u.a + PI, 1, null, 0); } }
      M.count = n; M.visible = n > 0; if (n) { M.instanceMatrix.needsUpdate = true; M.geometry.attributes.iCol.needsUpdate = true; }
    }
    if (this.puesto === Neon.activo) return; this.puesto = Neon.activo;
    for (const m of this.lista) m.geometry = this.puesto ? m.userData.nueva : m.userData.vieja;
  },
};
