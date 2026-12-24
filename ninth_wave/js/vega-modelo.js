// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · Vega con el modelo de Blender dentro del juego. Autoría: Raül Torres.
// No cambia nada de la simulación ni de Vera: lee la postura que Vera ya ha calculado (q, giros, pies, tela) y coloca con ella los
// huesos del modelo. Así valen todos los gestos y sus tiempos. Las cápsulas de siempre se siguen calculando y solo se dibujan las del arma.
// Espacio de trabajo: el «local» de Vera (x derecha, y arriba, z atrás). El modelo mira a +z, así que entra girado media vuelta.
'use strict';
const VegaModelo = (() => {
  const M3 = () => new Float64Array(9), V3 = () => new Float64Array(3);   // matrices 3×3 por filas
  const mul = (a, b, o) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) _t[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; o.set(_t); return o; }, _t = M3();
  const por = (m, x, y, z, o) => { o[0] = m[0] * x + m[1] * y + m[2] * z; o[1] = m[3] * x + m[4] * y + m[5] * z; o[2] = m[6] * x + m[7] * y + m[8] * z; return o; };
  const rx = (g, o) => { const c = Math.cos(g * RAD), s = Math.sin(g * RAD); o[0] = 1; o[1] = o[2] = o[3] = o[6] = 0; o[4] = o[8] = c; o[5] = -s; o[7] = s; return o; };
  const ry = (g, o) => { const c = Math.cos(g * RAD), s = Math.sin(g * RAD); o[4] = 1; o[1] = o[3] = o[5] = o[7] = 0; o[0] = o[8] = c; o[2] = s; o[6] = -s; return o; };   // el «_gira» de Vera es ry(−g)
  const eje = (x, y, z, g, o) => { const c = Math.cos(g), s = Math.sin(g), C = 1 - c; o[0] = x * x * C + c; o[1] = x * y * C - z * s; o[2] = x * z * C + y * s; o[3] = y * x * C + z * s; o[4] = y * y * C + c; o[5] = y * z * C - x * s; o[6] = z * x * C - y * s; o[7] = z * y * C + x * s; o[8] = z * z * C + c; return o; };
  const nor = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; a[0] /= l; a[1] /= l; a[2] /= l; return a; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cruz = (a, b, o) => { const x = a[1] * b[2] - a[2] * b[1], y = a[2] * b[0] - a[0] * b[2], z = a[0] * b[1] - a[1] * b[0]; o[0] = x; o[1] = y; o[2] = z; return o; };
  // giro más corto que lleva a hasta b (unitarios), con tope en grados
  const _v = V3(), alinea = (a, b, o, tope = 180) => { cruz(a, b, _v); const s = Math.hypot(_v[0], _v[1], _v[2]); if (s < 1e-6) return eje(1, 0, 0, 0, o); return eje(_v[0] / s, _v[1] / s, _v[2] / s, Math.min(Math.atan2(s, dot(a, b)), tope * RAD), o); };
  // base ortonormal por columnas: d, n (perpendicular a d) y d × n
  const _c = V3(), _nn = V3(), marco = (d, n, o) => { const k = dot(n, d); for (let i = 0; i < 3; i++) _nn[i] = n[i] - d[i] * k; nor(_nn); cruz(d, _nn, _c); for (let i = 0; i < 3; i++) { o[i * 3] = d[i]; o[i * 3 + 1] = _nn[i]; o[i * 3 + 2] = _c[i]; } return o; };
  const tras = (a, o) => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) _t[j * 3 + i] = a[i * 3 + j]; o.set(_t); return o; };
  const _mz = M3(), _r3 = M3(), mezclaM = (a, b, k, o) => {   // gira de a hacia b una fracción k
    tras(a, _mz); mul(b, _mz, _r3); const an = Math.acos(limita((_r3[0] + _r3[4] + _r3[8] - 1) / 2, -1, 1)), x = _r3[7] - _r3[5], y = _r3[2] - _r3[6], z = _r3[3] - _r3[1], l = Math.hypot(x, y, z); if (l < 1e-7) { o.set(a); return o; }
    eje(x / l, y / l, z / l, an * k, _r3); return mul(_r3, a, o); };
  const Y180 = Float64Array.of(-1, 0, 0, 0, 1, 0, 0, 0, -1);

  const PARTES = ['chaqueta', 'pantalon', 'botas', 'chaqueta', 'chaqueta', 'chaqueta', 'capucha', 'capucha', 'capucha', 'ribete', 'chaqueta', 'chaqueta', 'ribete', 'ribete', 'chaqueta'], BASE = { chaqueta: '#EEECE6', capucha: '#F0EEE9', pantalon: '#D6D0C4', botas: '#F2EFE8', ribete: '#B9AE9C', forro: '#D6D2CA', interior: '#DCD5C8' };
  const O = {
    listo: false, activa: true, mallas: [], H: null, C: null, D: null, P: null, padre: null, puntos: 0,
    n1: [V3(), V3()], ropa: null, delta: V3(),

    // ---- carga: el .glb viene en base64 (NW.vega) para que valga abriendo con doble clic
    // sin navegador (logica_jsc.py) o si algo falla, se queda la Vega de cápsulas
    carga() {
      if (!window.NW?.vega || !THREE.GLTFLoader || typeof atob !== 'function' || typeof Blob !== 'function') return;
      const b = Uint8Array.from(atob(NW.vega), c => c.charCodeAt(0)).buffer; NW.vega = null;
      new THREE.GLTFLoader().parse(b, '', g => this._monta(g), e => console.error('Vega: no se ha podido leer el modelo', e));
    },
    _monta(g) {
      g.scene.updateMatrixWorld(true); const ms = []; g.scene.traverse(o => { if (o.isSkinnedMesh) ms.push(o); });
      const sk = ms[0].skeleton, N = sk.bones.length, v = new THREE.Vector3(), H = this.H = {}, C = this.C = []; this.N = N;
      sk.bones.forEach((b, i) => { H[b.name] = i; b.getWorldPosition(v); C.push(Float64Array.of(v.x, v.y, v.z)); });
      this.padre = sk.bones.map(b => H[b.parent.name] ?? -1); this.D = C.map(() => { const m = M3(); m.set(Y180); return m; }); this.P = C.map(() => V3());
      // orden de padres a hijos y los que no mueve nadie en particular (siguen al padre)
      this.orden = []; const mete = i => { this.orden.push(i); this.padre.forEach((p, j) => { if (p === i) mete(j); }); }; this.padre.forEach((p, i) => { if (p < 0) mete(i); });
      this.esq = new THREE.Skeleton(sk.bones, sk.boneInverses); this.esq.computeBoneTexture(); this.esq.update = () => {};
      this._mide();
      const Vm = Vera.malla.material, corte = Vm.fragmentShader.indexOf('varying vec4 vC;'); this.comun = Vm.fragmentShader.slice(0, corte);
      this.uT = { value: new Float32Array(21) }; this.u1 = { value: 0 }; this.u2 = { value: 1 }; this.u3 = { value: new THREE.Vector3() }; this.u4 = { value: 1 }; this.uC1 = { value: new THREE.Vector4() }; this.uC2 = { value: new THREE.Vector4() };
      for (const m of ms) {
        const a = m.material, tipo = { ropa: 0, piel: 1, pelo: 2, pestanas: 3, ojo: 4 }[a.name] ?? 2, geo = m.geometry, n = geo.attributes.position.count;
        if (!geo.attributes._parte) geo.setAttribute('_parte', new THREE.BufferAttribute(new Float32Array(n), 1));
        // en primera persona: brazos y manos (1 y 0,5) se ven siempre; el cuerpo (0), si está de pie; la cabeza y la capucha (−1), nunca
        const br = new Float32Array(n), si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight, es = sk.bones.map(b => /^(lowerarm|hand|index|middle|ring|pinky|thumb)_/.test(b.name) ? 1 : /^upperarm_/.test(b.name) ? .5 : 0), ca = sk.bones.map(b => /^(head|velo_)/.test(b.name) ? 1 : b.name === 'neck_01' ? .7 : 0), pa = geo.attributes._parte; for (let i = 0; i < n; i++) br[i] = es[si.getX(i)] * sw.getX(i) + es[si.getY(i)] * sw.getY(i) + es[si.getZ(i)] * sw.getZ(i) + es[si.getW(i)] * sw.getW(i);
        for (let i = 0; i < n; i++) { const c = ca[si.getX(i)] * sw.getX(i) + ca[si.getY(i)] * sw.getY(i) + ca[si.getZ(i)] * sw.getZ(i) + ca[si.getW(i)] * sw.getW(i); if (tipo > 1 || c > .4 || tipo === 0 && PARTES[Math.round(pa.getX(i))] === 'capucha') br[i] = -1; }
        geo.setAttribute('aBr', new THREE.BufferAttribute(br, 1));
        for (const t of [a.map, a.normalMap, a.roughnessMap, a.emissiveMap]) if (t) t.anisotropy = 8;
        const mat = this._material(tipo, a), s = new THREE.SkinnedMesh(geo, mat); s.bindMode = 'detached'; s.bind(this.esq, new THREE.Matrix4()); s.frustumCulled = false; if (tipo === 0) s.layers.enable(4); s.matrixAutoUpdate = false;
        const q = mat.clone(); q.uniforms = mat.uniforms; q.defines = Object.assign({}, mat.defines, { BAJO_SUP: 1 }); const h = new THREE.SkinnedMesh(geo, q); h.bindMode = 'detached'; h.bind(this.esq, new THREE.Matrix4()); h.frustumCulled = false; h.renderOrder = 11; h.matrixAutoUpdate = false; s.add(h); s.bajoSup = h;
        // en la sombra, la ropa entera y de la piel solo las manos: la cara y el pelo van bajo la capucha
        if (tipo === 1) { const ix = geo.index, r = []; for (let i = 0; i < ix.count; i += 3) if (br[ix.getX(i)] > .9) r.push(ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)); const gs = new THREE.BufferGeometry(); for (const k in geo.attributes) gs.setAttribute(k, geo.attributes[k]); gs.setIndex(r); const o = new THREE.SkinnedMesh(gs, mat); o.bindMode = 'detached'; o.bind(this.esq, new THREE.Matrix4()); o.frustumCulled = false; o.matrixAutoUpdate = false; o.layers.set(4); s.add(o); }
        this.mallas.push(s); Vera.malla.add(s);
      }
      // las cápsulas que se dibujan van en memoria aparte: Vera.aA… siguen enteras para las siluetas de la esquiva
      const ge = Vera.malla.geometry; this.cap = ['iA', 'iB', 'iC'].map(k => { const a = new THREE.InstancedBufferAttribute(new Float32Array(Vera.MAX * 4), 4); a.setUsage(THREE.DynamicDrawUsage); return a; }); this.capV = ['iA', 'iB', 'iC'].map(k => ge.attributes[k]);
      this.listo = true; this.pon(Opciones.vegaNueva); this.coloca(0);
    },
    // cambia entre el modelo de Blender y la Vega de siempre
    pon(si) {
      this.activa = si; if (!this.listo) return; const ge = Vera.malla.geometry; ['iA', 'iB', 'iC'].forEach((k, i) => ge.setAttribute(k, si ? this.cap[i] : this.capV[i]));
      for (const m of this.mallas) m.visible = si; Vera.tela.geometry.setDrawRange(0, si ? 0 : Infinity); Dibujo._veVera = undefined;   // que Dibujo decida otra vez qué se ve en primera persona
    },

    // ---- medidas del modelo en reposo que hacen falta para llevarlo a la postura
    _mide() {
      const c = n => this.C[this.H[n]], r = (a, b) => { const p = c(a), q = c(b); return nor(Float64Array.of(q[0] - p[0], q[1] - p[1], q[2] - p[2])); }, l = (a, b) => { const p = c(a), q = c(b); return Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); };
      this.E = ['r', 'l'].map((x, i) => {   // 0 = derecha, como en Vera
        const h = n => this.H[n + '_' + x], e = { h: Object.fromEntries(['thigh', 'calf', 'foot', 'ball', 'clavicle', 'upperarm', 'lowerarm', 'hand'].map(n => [n, h(n)])), L1: l('thigh_' + x, 'calf_' + x), L2: l('calf_' + x, 'foot_' + x), A1: l('upperarm_' + x, 'lowerarm_' + x), A2: l('lowerarm_' + x, 'hand_' + x) };
        const d1 = r('thigh_' + x, 'calf_' + x), d2 = r('calf_' + x, 'foot_' + x), lat = Float64Array.of(-1, 0, 0);   // eje de la rodilla: la derecha del cuerpo, en el modelo (−x)
        e.Rm = tras(marco(d1, lat, M3()), M3()); e.Rp = tras(marco(d2, lat, M3()), M3());
        const u1 = r('upperarm_' + x, 'lowerarm_' + x), u2 = r('lowerarm_' + x, 'hand_' + x), nb = nor(cruz(u1, u2, V3())); e.u1 = u1; e.nb = nb; e.Rb = tras(marco(u1, nb, M3()), M3()); e.Ra = tras(marco(u2, nb, M3()), M3());
        const lar = r('hand_' + x, 'middle_01_' + x), an = r('index_01_' + x, 'pinky_01_' + x), pal = nor(cruz(lar, an, V3())); const q0 = c('middle_01_' + x), q1 = c('middle_03_' + x), ca = Float64Array.of(q1[0] - q0[0], q1[1] - q0[1], q1[2] - q0[2]); if (dot(pal, ca) < 0) for (let k = 0; k < 3; k++) pal[k] = -pal[k];
        e.Rh = tras(marco(lar, pal, M3()), M3()); e.pal = pal;
        // el puño: cada falange gira alrededor del ancho de la mano, hacia la palma
        const ej = cruz(lar, pal, V3()); nor(ej); e.dedos = []; for (const n of ['index', 'middle', 'ring', 'pinky']) [[1, 0.85], [2, 1], [3, 0.7]].forEach(([k, m]) => e.dedos.push([this.H[`${n}_0${k}_${x}`], ej, m])); const t1 = c('thumb_01_' + x), t2 = c('thumb_02_' + x), t3 = c('thumb_03_' + x), a = Float64Array.of(t2[0] - t1[0], t2[1] - t1[1], t2[2] - t1[2]), b = Float64Array.of(t3[0] - t2[0], t3[1] - t2[1], t3[2] - t2[2]), et = nor(cruz(a, b, V3())); 
        // el pulgar se cierra por encima de los dedos doblados: el primer hueso gira hacia la palma y los otros dos se doblan
        { const u = nor(Float64Array.from(a)), q = Float64Array.from([0, 1, 2], k => lar[k] * .62 + pal[k] * .62 + an[k] * .42); nor(q); const w = cruz(u, q, V3()), sn = Math.hypot(w[0], w[1], w[2]); nor(w); e.dedos.unshift([this.H['thumb_01_' + x], w, Math.atan2(sn, dot(u, q)) / (74 * RAD) * .9]); }
        for (const k of [2, 3]) e.dedos.push([this.H[`thumb_0${k}_${x}`], et, 0.5]);
        e.codoV = 0; e.nS = V3(); e.nOk = false; return e;
      });
      this.TOB = c('foot_l')[1]; this.CADERA = (c('thigh_l')[1] + c('thigh_r')[1]) / 2; this.zCad = (c('thigh_l')[2] + c('thigh_r')[2]) / 2;
      // cadenas de tela: [huesos, cadena de Vera, primer tramo]
      const hu = n => { const o = []; for (let i = 0; this.H[`${n}_${i}`] !== undefined; i++) o.push(this.H[`${n}_${i}`]); return o; };
      this.telas = [['faldon_l', 0, 0, 'pelvis'], ['faldon_r', 1, 0, 'pelvis'], ['velo', 2, 1, 'spine_03']].map(([n, k, de, base]) => { const h = hu(n), dir = h.map((i, j) => { const p = this.C[i], q = j < h.length - 1 ? this.C[h[j + 1]] : null; return q ? nor(Float64Array.of(q[0] - p[0], q[1] - p[1], q[2] - p[2])) : null; }); dir[dir.length - 1] = dir[dir.length - 2]; 
        const pun = h.map((i, j) => { const q = this.C[i]; if (j < h.length - 1) return this.C[h[j + 1]]; const a = this.C[h[j - 1]]; return Float64Array.of(2 * q[0] - a[0], 2 * q[1] - a[1], 2 * q[2] - a[2]); }), velo = n === 'velo';
        return { h, k, de, d: V3(), w: h.map(() => V3()), wOk: false, base: this.H[base], dir, velo, hol: velo ? .012 : .03, sig: pun, largo: h.map((i, j) => Math.hypot(pun[j][0] - this.C[i][0], pun[j][1] - this.C[i][1], pun[j][2] - this.C[i][2])), apoyo: h.map((i, j) => velo ? this.H[pun[j][1] > 1.22 ? 'spine_03' : pun[j][1] > 1.1 ? 'spine_02' : 'spine_01'] : this.H.pelvis) }; });
    },

    // ---- postura
    _hijo(i) { const p = this.padre[i], a = this.C[i], b = this.C[p], o = por(this.D[p], a[0] - b[0], a[1] - b[1], a[2] - b[2], this.P[i]), q = this.P[p]; o[0] += q[0]; o[1] += q[1]; o[2] += q[2]; return o; },
    kM: 0, M_: Array.from({ length: 5 }, V3), _a: M3(), _b: M3(), _m: M3(), _v1: V3(), _v2: V3(), _v3: V3(), _v4: V3(), _v5: V3(),
    coloca(dt) {
      const q = Vera.q, H = this.H, D = this.D, P = this.P, C = this.C, a = this._a, b = this._b, tr = q[K_.tronco], tP = Vera.torP, tC = Vera.torC; this.hecho = this.hecho || new Uint8Array(this.N); this.hecho.fill(0); const hecho = this.hecho, K = i => { hecho[i] = 1; };
      { const q = Jugador.modo === 'moto' ? suave(Moto.t, CFG.moto.sube * .35, CFG.moto.sube) : 0; this.kM = dt > 0 ? tiende(this.kM, q, .05, dt) : q; if (this.kM < .002) this.kM = 0; }
      // pelvis: las caderas del modelo, en las de Vera; lo que sobra o falta de pierna, hacia arriba
      const Gc = typeof GestosVega !== 'undefined' ? GestosVega : null, gc = Gc && Gc.c; if (Gc) { Gc.cara(dt); this.uC1.value.set(Math.max(gc.cierra, gc.entorna), gc.abre, gc.rie, gc.ceja); this.uC2.value.set(gc.cenio, gc.ox * RAD, gc.oy * RAD, 0); }
      const pe = H.pelvis; mul(ry(-tP, a), Y180, D[pe]); { const c = C[pe], o = por(D[pe], c[0], c[1] - this.CADERA, c[2] - this.zCad, P[pe]); o[1] += 0.91 + (this.CADERA - this.TOB) - 0.8175; } K(pe);
      if (H.Root !== undefined) { D[H.Root].set(D[pe]); P[H.Root].set(P[pe]); K(H.Root); }
      ['spine_01', 'spine_02', 'spine_03'].forEach((n, i) => { const h = H[n], k = (i + 1) / 3; this._hijo(h); mul(ry(-mezcla(tP, tC, k), a), rx(-tr * k, b), D[h]); mul(D[h], Y180, D[h]); K(h); });
      // cabeza: el mismo ángulo que Vera (compensa el tronco); el cuello, a medio camino
      const ch = D[H.spine_03], hc = H.head, nk = H.neck_01, ang = -tr + tr * 0.62 - q[K_.cabeza] - (gc ? gc.gy : 0); mul(ry(-Vera.torH - (gc ? gc.gx : 0), a), rx(-ang * -1, b), D[hc]); mul(D[hc], Y180, D[hc]); this._hijo(nk); mezclaM(ch, D[hc], 0.45, D[nk]); this._hijo(hc); K(hc); K(nk);
      for (let i = 0; i < 2; i++) { this._pierna(i, q, K); this._brazo(i, q, K, dt, ch); }
      this._telas(K, dt);
      // los demás huesos van con su padre
      for (const i of this.orden) if (!hecho[i]) { D[i].set(D[this.padre[i]]); this._hijo(i); }
      this._aHuesos(); this._arma();
    },
    _pierna(i, q, K) {
      const e = this.E[i], h = e.h, s = i ? -1 : 1, d = i ? 2 : 0, D = this.D, P = this.P, c0 = q[8 + d], c1 = q[9 + d], ro = q[12 + i], cP = 0.095 * Math.cos(Vera.torP * RAD), sP = 0.095 * Math.sin(Vera.torP * RAD);
      const d1 = Vera._dir(this._v1, c0, c1, s), d2 = Vera._dir(this._v2, c0 - ro, c1 * 0.6, s), A = this._v3; for (let k = 0; k < 3; k++) A[k] = d1[k] * 0.42 + d2[k] * 0.4; A[0] += cP * s; A[1] += 0.91; A[2] += sP * s;
      const fi = mezcla(c0 - ro + 84 - q[K_.punta], Vera.pieA[i], Vera.wP[i]) - 84, m = this._m, a = this._a, b = this._b;
      // el tobillo del modelo queda a otra altura que el de Vera: se corrige en el eje del pie, así la suela pisa donde pisaba
      mul(rx(fi, a), ry(-s * (c1 * 0.4 + 4), b), m); const o = por(m, 0, this.TOB - 0.0925, 0, this._v4); A[0] += o[0]; A[1] += o[1]; A[2] += o[2];
      const c = this._hijo(h.thigh), v = this._v5; for (let k = 0; k < 3; k++) v[k] = A[k] - c[k]; const di = limita(Math.hypot(v[0], v[1], v[2]), 0.2, (e.L1 + e.L2) * 0.9995); nor(v);
      // la rodilla, hacia donde la lleva Vera
      const p = this._v4; for (let k = 0; k < 3; k++) p[k] = d1[k] - d2[k]; const re = ro < 12 ? 1 - ro / 12 : 0; p[2] -= re * 0.2; const pv = dot(p, v); for (let k = 0; k < 3; k++) p[k] -= v[k] * pv; nor(p);
      const co = limita((e.L1 * e.L1 + di * di - e.L2 * e.L2) / (2 * e.L1 * di), -1, 1), si = Math.sqrt(1 - co * co), m1 = this._v1, m2 = this._v2; for (let k = 0; k < 3; k++) m1[k] = v[k] * co + p[k] * si; for (let k = 0; k < 3; k++) m2[k] = v[k] * di - m1[k] * e.L1; nor(m2);
      const lat = cruz(v, p, p); if (lat[0] < 0) { lat[0] = -lat[0]; lat[1] = -lat[1]; lat[2] = -lat[2]; }   // derecha del cuerpo
      mul(marco(m1, lat, a), e.Rm, D[h.thigh]); mul(marco(m2, lat, a), e.Rp, D[h.calf]); this._hijo(h.calf); this._hijo(h.foot); mul(m, Y180, D[h.foot]); this._hijo(h.ball);
      const pi = limita(-fi, 0, 50) * 0.6 * Vera.wP[i]; mul(m, rx(pi, b), D[h.ball]); mul(D[h.ball], Y180, D[h.ball]); K(h.thigh); K(h.calf); K(h.foot); K(h.ball);
    },
    _brazo(i, q, K, dt, ch) {
      const e = this.E[i], h = e.h, s = i ? -1 : 1, d = i ? 2 : 0, D = this.D, P = this.P, tr = q[K_.tronco], a0 = q[2 + d], a1 = q[3 + d], co = q[6 + i], a = this._a, b = this._b, m = this._m, g = ry(-Vera.torC, M3_[0]);
      const l1 = Vera._dir(this._v3, a0 - tr, a1, s), l2 = Vera._dir(this._v4, a0 - tr + co, a1 * 0.92 - Vera.co.brIn[i] * Vera.wa - (typeof GestosVega !== 'undefined' ? GestosVega.br[i] : 0), s), e1 = por(g, l1[0], l1[1], l1[2], this._v1), e2 = por(g, l2[0], l2[1], l2[2], this._v2);
      // en la moto, las manos van a los puños del manillar (en la malla de la Galerna: 41 cm delante, 1,06 m de alto y 30 cm a cada lado)
      const km = this.kM;
      if (km > .001) {
        const S = this._hijo(h.upperarm), T = this.M_[0]; T[0] = s * .30; T[1] = 1.062 - Vera.W.dy; T[2] = -.41; const la = this.M_[1], pa = this.M_[2]; la[0] = -s * .10; la[1] = -.30; la[2] = -.95; nor(la); pa[0] = 0; pa[1] = -.95; pa[2] = .30; { const x = dot(pa, la); for (let k = 0; k < 3; k++) pa[k] -= la[k] * x; nor(pa); }
        const v = this.M_[3], w = this.M_[4]; let di = 0; for (let k = 0; k < 3; k++) { const ya = S[k] + e1[k] * e.A1 + e2[k] * e.A2, q = T[k] - la[k] * .066 - pa[k] * .052; v[k] = ya + (q - ya) * km - S[k]; } di = limita(Math.hypot(v[0], v[1], v[2]), .15, (e.A1 + e.A2) * .998); nor(v);
        w[0] = e1[0] + s * .35 * km; w[1] = e1[1] - .25 * km; w[2] = e1[2]; const x = dot(w, v); for (let k = 0; k < 3; k++) w[k] -= v[k] * x; nor(w); const co = limita((e.A1 * e.A1 + di * di - e.A2 * e.A2) / (2 * e.A1 * di), -1, 1), si = Math.sqrt(1 - co * co);
        for (let k = 0; k < 3; k++) e1[k] = v[k] * co + w[k] * si; for (let k = 0; k < 3; k++) e2[k] = v[k] * di - e1[k] * e.A1; nor(e2);
      }
      // la clavícula acompaña al brazo cuando sube por encima del hombro
      const abajo = por(ch, 0, -1, 0, this._v5), alto = Math.acos(limita(dot(e1, abajo), -1, 1)) * GRA, cl = h.clavicle; this._hijo(cl); const uc = this._hijo(h.upperarm); // dirección de reposo: abajo
      { const r = por(ch, e.u1[0], e.u1[1], e.u1[2], this._v5), sub = limita((alto - 55) * 0.28, 0, 30); alinea(r, e1, m, sub); mul(m, ch, D[cl]); this._hijo(h.upperarm); }
      // giro del brazo sobre sí mismo: el plano del codo cuando está doblado; casi recto, el del giro más corto desde el reposo
      const r = por(D[cl], e.u1[0], e.u1[1], e.u1[2], this._v5); alinea(r, e1, m); mul(m, D[cl], m); const n0 = por(m, e.nb[0], e.nb[1], e.nb[2], this._v5), nc = cruz(e1, e2, M3_[1]), sc = Math.hypot(nc[0], nc[1], nc[2]), w = suave(sc, 0.12, 0.45);
      for (let k = 0; k < 3; k++) nc[k] = nc[k] / (sc || 1) * w + n0[k] * (1 - w); nor(nc);
      { const t = tras(ch, a), nl = por(t, nc[0], nc[1], nc[2], M3_[2]), S = e.nS; if (!e.nOk || !(dt >= 0)) { S.set(nl.subarray(0, 3)); e.nOk = true; } else { const k = dt > 0 ? 1 - Math.exp(-dt / 0.035) : 0; for (let j = 0; j < 3; j++) S[j] += (nl[j] - S[j]) * k; nor(S); } por(ch, S[0], S[1], S[2], nc); }
      mul(marco(e1, nc, a), e.Rb, D[h.upperarm]); this._hijo(h.lowerarm); mul(marco(e2, nc, a), e.Ra, D[h.lowerarm]); 
      // la mano: palma hacia el cuerpo, como la de Vera, para que el arma caiga en el puño; el antebrazo reparte el giro
      const pd = -s * l2[0], Pm = this._v5; Pm[0] = -s - pd * l2[0]; Pm[1] = -pd * l2[1]; Pm[2] = -pd * l2[2]; nor(Pm); const Pw = por(g, Pm[0], Pm[1], Pm[2], M3_[2]); this._hijo(h.hand); mul(marco(e2, Pw, a), e.Rh, D[h.hand]); if (km > .001) { mul(marco(this.M_[1], this.M_[2], a), e.Rh, m); mezclaM(D[h.hand], m, km, D[h.hand]); } mezclaM(D[h.lowerarm], D[h.hand], 0.45, D[h.lowerarm]);
      { const f = D[h.lowerarm], c = this.C[h.lowerarm], c2 = this.C[h.hand], r2 = por(f, c2[0] - c[0], c2[1] - c[1], c2[2] - c[2], this._v5); nor(r2); alinea(r2, e2, m); mul(m, f, f); this._hijo(h.hand); }
      const arma = !i && Vera.armaMano && Vera.hoja > 0, pu = Math.max(Vera.ciclo.rs * Vera.wl, Vera.kG, arma ? 1 : 0, km * .62), cierra = (16 + 58 * pu) * RAD;
      for (const [j, ej, k] of e.dedos) { mul(D[this.padre[j]], eje(ej[0], ej[1], ej[2], cierra * k, b), D[j]); this._hijo(j); K(j); if (k === 0.85) { /* primera falange */ } }
      K(cl); K(h.upperarm); K(h.lowerarm); K(h.hand);
    },
    _telas(K, dt) {
      const M = Vera.W.M, D = this.D, m = this._m, r = this._v1, d = this._v2;
      for (const t of this.telas) {
        const p = Vera.fal[t.k].p, n = Vera.fal[t.k].n, F = D[t.base];
        // cadena arrugada (agachada, los puntos de Vera se pliegan en zigzag): el velo se tiende sobre la espalda, como en reposo
        const arr = t.velo ? suave(Math.hypot(p[n * 3] - p[0], p[n * 3 + 1] - p[1], p[n * 3 + 2] - p[2]) / (n * Vera.fal[t.k].largo), .88, .62) : 0;
        t.h.forEach((h, j) => {
          const x = Math.min(n - 1, j + t.de) * 3, dx = p[x + 3] - p[x], dy = p[x + 4] - p[x + 1], dz = p[x + 5] - p[x + 2]; d[0] = M[0] * dx + M[1] * dy + M[2] * dz; d[1] = M[3] * dx + M[4] * dy + M[5] * dz; d[2] = M[6] * dx + M[7] * dy + M[8] * dz; nor(d); this._hijo(h);
          if (arr) { const u = t.dir[j]; por(F, u[0], u[1], u[2], r); for (let i = 0; i < 3; i++) d[i] = d[i] * (1 - arr) + r[i] * (arr + .001); nor(d); }
          // entre tramo y tramo, como mucho un doblez suave: con la tela ancha del modelo, el rizo de la cadena parecía una cola
          if (j) { alinea(t.d, d, m, t.velo ? 38 : 48); por(m, t.d[0], t.d[1], t.d[2], d); } 
          // y como mucho unos grados por fotograma en el mundo: sin tope, un tramo que se daba la vuelta movía la punta 40 cm de golpe
          { const w = t.w[j], v4 = this._v4; if (dt >= 0 && t.wOk) { v4[0] = M[0] * w[0] + M[1] * w[1] + M[2] * w[2]; v4[1] = M[3] * w[0] + M[4] * w[1] + M[5] * w[2]; v4[2] = M[6] * w[0] + M[7] * w[1] + M[8] * w[2]; alinea(v4, d, m, (t.velo ? 700 : 1000) * Math.min(dt, .05)); por(m, v4[0], v4[1], v4[2], d); }
            w[0] = M[0] * d[0] + M[3] * d[1] + M[6] * d[2]; w[1] = M[1] * d[0] + M[4] * d[1] + M[7] * d[2]; w[2] = M[2] * d[0] + M[5] * d[1] + M[8] * d[2]; }
          this._fuera(t, j, h, d); t.d.set(d);
          const u = t.dir[j]; por(F, u[0], u[1], u[2], r); alinea(r, d, m); mul(m, F, D[h]); K(h);
        }); t.wOk = true;
      }
    },
    // la punta del tramo j no puede quedar más cerca del cuerpo que en reposo (en el marco de su hueso de apoyo): al agacharse o girar
    // el tronco, la tela de Vera, que mide su cuerpo más fino, se metía en la chaqueta del modelo
    _fuera(t, j, h, d) {
      const F = this.D[t.apoyo[j]], o = this.P[t.apoyo[j]], c = this.C[t.apoyo[j]], p = this.P[h], L = t.largo[j], z = this._v3; por(F, 0, 0, -1, z);   // «atrás» del apoyo
      let falta; const hay = (p[0] + d[0] * L - o[0]) * z[0] + (p[1] + d[1] * L - o[1]) * z[1] + (p[2] + d[2] * L - o[2]) * z[2]; falta = c[2] - t.sig[j][2] - t.hol - hay;
      if (falta <= 0) return; falta = Math.min(falta, L * .6); const y = por(F, 0, 1, 0, this._v4), al = (p[0] + d[0] * L - o[0]) * y[0] + (p[1] + d[1] * L - o[1]) * y[1] + (p[2] + d[2] * L - o[2]) * y[2], k = falta * suave(0.34, 0.24, Math.abs(al - (t.sig[j][1] - c[1])));   // solo a la altura de lo que tapa
      for (let i = 0; i < 3; i++) d[i] += z[i] * k / L; nor(d);
    },
    // del local de Vera al mundo (su _T) y a la textura de huesos: S = T(p)·D·T(−c)
    _aHuesos() {
      const W = Vera.W, M = W.M, B = this.esq.boneMatrices, y0 = W.dy - W.piv;
      for (let i = 0; i < this.N; i++) {
        const d = this.D[i], c = this.C[i], p = this.P[i], k = i * 16; let s = 0;
        const x = p[0] - (d[0] * c[0] + d[1] * c[1] + d[2] * c[2]), y = p[1] - (d[3] * c[0] + d[4] * c[1] + d[5] * c[2]) + y0, z = p[2] - (d[6] * c[0] + d[7] * c[1] + d[8] * c[2]);
        for (let j = 0; j < 3; j++) { B[k + j * 4] = M[0] * d[j] + M[3] * d[3 + j] + M[6] * d[6 + j]; B[k + j * 4 + 1] = M[1] * d[j] + M[4] * d[3 + j] + M[7] * d[6 + j]; B[k + j * 4 + 2] = M[2] * d[j] + M[5] * d[3 + j] + M[8] * d[6 + j]; B[k + j * 4 + 3] = 0; }
        B[k + 12] = W.x + M[0] * x + M[3] * y + M[6] * z; B[k + 13] = W.y + W.piv + M[1] * x + M[4] * y + M[7] * z; B[k + 14] = W.z + M[2] * x + M[5] * y + M[8] * z; B[k + 15] = 1;
      }
      this.esq.boneTexture.needsUpdate = true;
    },
    // punto del modelo en reposo → mundo, con el hueso i
    aMundo(i, x, y, z, o) { const B = this.esq.boneMatrices, k = i * 16; o[0] = B[k] * x + B[k + 4] * y + B[k + 8] * z + B[k + 12]; o[1] = B[k + 1] * x + B[k + 5] * y + B[k + 9] * z + B[k + 13]; o[2] = B[k + 2] * x + B[k + 6] * y + B[k + 10] * z + B[k + 14]; return o; },
    mundo(n, o = V3()) { const i = this.H[n], c = this.C[i]; return this.aMundo(i, c[0], c[1], c[2], o); },
    // el arma de la mano se lleva a la mano del modelo
    _arma() {
      const e = this.E[0], a = this.mundo('hand_r', this._v1), b = this.mundo('middle_01_r', this._v2), m = Vera.mano, d = this.delta, B = this.esq.boneMatrices, k = e.h.hand * 16, l = e.pal, g = .024;   // el hueco del puño: antes de los nudillos y 2,4 cm hacia la palma
      d[0] = mezcla(a[0], b[0], .74) + g * (B[k] * l[0] + B[k + 4] * l[1] + B[k + 8] * l[2]) - m.x; d[1] = mezcla(a[1], b[1], .74) + g * (B[k + 1] * l[0] + B[k + 5] * l[1] + B[k + 9] * l[2]) - m.y; d[2] = mezcla(a[2], b[2], .74) + g * (B[k + 2] * l[0] + B[k + 6] * l[1] + B[k + 10] * l[2]) - m.z;
      if (!this.activa) return; for (const v of [Vera.mano, Vera.carrete, Vera.base, Vera.punta]) { v.x += d[0]; v.y += d[1]; v.z += d[2]; }
    },
    // lo que se sube a la gráfica de las cápsulas de Vera: solo las armas (guardadas: tras las piernas; en la mano: tras el brazo derecho)
    cuadro() {
      const [A, B, C] = this.cap, a = Vera.aA.array, b = Vera.aB.array, c = Vera.aC.array, d = this.delta; let n = 0;
      const pon = (de, a_, mano) => { for (let i = de; i < a_; i++, n++) for (let k = 0; k < 4; k++) { const s = mano && k < 3 ? d[k] : 0; A.array[n * 4 + k] = a[i * 4 + k] + s; B.array[n * 4 + k] = b[i * 4 + k] + s; C.array[n * 4 + k] = c[i * 4 + k]; } };
      const p1 = Camara.primera, moto = Jugador.modo === 'moto' || Moto.bajando > 0; if (!p1) pon(17, Vera.nBr0, false); if (!p1 || !moto) pon(Vera.brSup[0] + 6, Vera.nBr1, true);
      if (p1) Vera.malla.visible = true;   // en primera persona a pie se ven también los antebrazos, las manos y el arma
      { const cerca = Vera.W.y < CFG.mar.nivel + 1.9; for (const m of this.mallas) m.bajoSup.visible = cerca; }   // la pasada bajo el agua, solo junto al agua: en la calle (2 m por encima) eran 30.000 triángulos de más
      this.u1.value = p1 ? 1 : 0; { const M = Vera.W.M, k = p1 ? this.kM * CFG.moto.ojos.atras : 0; this.u3.value.set(M[6] * k, M[7] * k, M[8] * k); } { const c = p1 ? Vera.recta() : 1, b = p1 ? Vera.brazos1p() : 1, ya = p1 && Jugador.agacha && Jugador.modo === 'suelo';      // al agacharse en primera persona se quitan de golpe: desvaneciéndose, el cuerpo cruzaba la pantalla tramado
        this.u2.value = ya ? 0 : this.u2.value + (c - this.u2.value) * .25; this.u4.value = ya && b < .5 ? 0 : this.u4.value + (b - this.u4.value) * .4; } Vera.malla.geometry.instanceCount = n; A.needsUpdate = B.needsUpdate = C.needsUpdate = true;
      const r = Tiendas.puesto('ropa'); if (this.ropa !== r.id) { this.ropa = r.id; ['chaqueta', 'capucha', 'pantalon', 'botas', 'ribete', 'forro', 'interior'].forEach((k, i) => { const x = lineal(r.colores[k]), y = lineal(BASE[k]); this.uT.value.set([x.r / y.r, x.g / y.g, x.b / y.b], i * 3); }); }
    },

    // ---- la luz del juego (la de Vera: cielo, sol, sombra, niebla y agua) sobre las texturas del modelo
    _material(tipo, a) {
      const u = Object.assign({ tCol: { value: a.map }, tNor: { value: a.normalMap }, tOrm: { value: a.roughnessMap }, tBri: { value: a.emissiveMap }, uCol: { value: a.color }, uTinte: this.uT, uPri: this.u1, uCuerpo: this.u2, uAtras: this.u3, uBrazos: this.u4, uCara1: this.uC1, uCara2: this.uC2 }, Vera.u), def = { TIPO: tipo }; if (a.map) def.CON_COL = 1; if (a.normalMap) def.CON_NOR = 1; if (a.roughnessMap) def.CON_ORM = 1; if (a.emissiveMap) def.CON_BRI = 1;
      const pap = PARTES.map(p => ['chaqueta', 'capucha', 'pantalon', 'botas', 'ribete'].indexOf(p));
      return new THREE.ShaderMaterial({ uniforms: u, defines: def, side: tipo === 0 || tipo === 3 ? THREE.DoubleSide : THREE.FrontSide, extensions: { derivatives: true }, vertexShader: `
attribute float _parte,aBr; varying vec3 vP,vN; varying vec2 vUv2; varying float vPar,vBr;
#include <common>
#include <skinning_pars_vertex>
uniform vec3 uAtras; uniform float uPri;      // montada en primera persona: el tronco va algo por detrás de los ojos y las mangas se alargan
uniform vec4 uCara1,uCara2;      // ojos cerrados, boca, sonrisa y cejas; ceño y mirada
void gx(float a,inout vec3 d){ float c=cos(a),s=sin(a); d.yz=vec2(d.y*c-d.z*s,d.y*s+d.z*c); }
// la cara, en la postura de reposo del modelo (metros; mira a +z). Las medidas salen de la malla: ojos en (±0,031, 1,6397, 0,120)
void cara(inout vec3 p,inout vec3 n){
  #if TIPO==4
  vec3 c=vec3(sign(p.x)*.031,1.6397,.120), d=p-c; float a=-uCara2.y,co=cos(a),si=sin(a); d.xz=vec2(d.x*co+d.z*si,-d.x*si+d.z*co); n.xz=vec2(n.x*co+n.z*si,-n.x*si+n.z*co); gx(uCara2.z,d); gx(uCara2.z,n); p=c+d;
  #elif TIPO==1||TIPO==3
  if(p.y<1.53||p.z<.06||abs(p.x)>.09) return; float s=p.x<0.?-1.:1., x=abs(p.x);
  { vec3 c=vec3(s*.031,1.6397,.120), d=p-c; float l=length(d), an=atan(d.y,d.z), f=uCara1.x*(1.-smoothstep(.0185,.0275,l))*step(0.,d.z), ab=max(0.,1.-pow(abs(d.x)/.0150,2.));      // párpados: giran alrededor del ojo
    float ar=1.-smoothstep(.62,1.35,an), gi=0.; if(an>-.12) gi=ab*(.86*ar)*f; else gi=-ab*.10*f*(1.-smoothstep(-.5,-1.1,an));
    #if TIPO==3
    gi=ab*.80*uCara1.x;
    #endif
    gx(gi,d); gx(gi,n); float l2=length(d); if(l2>0.&&l2<.0164) d*=mix(1.,.0164/l2,min(1.,f*1.6)); p=c+d; }
  { float w=smoothstep(1.650,1.659,p.y)*(1.-smoothstep(1.672,1.694,p.y))*(1.-smoothstep(.045,.066,x)); p.y+=w*(uCara1.w*.0045-uCara2.x*mix(.0045,.0006,smoothstep(.010,.040,x))); p.x-=s*w*uCara2.x*.0022*smoothstep(.004,.016,x); }     // cejas
  { float bo=1.-smoothstep(.0,.0285,x), ba=1.-smoothstep(1.5905,1.5922,p.y), la=mix(1.-smoothstep(.030,.070,x),bo,smoothstep(1.574,1.589,p.y)), y0=p.y; p.y-=uCara1.y*.0125*ba*la; p.z-=uCara1.y*.0030*ba*la; p.y+=uCara1.y*.0014*(1.-ba)*bo*(1.-smoothstep(1.600,1.612,y0));      // boca
    vec2 q=vec2(x-.0265,y0-1.5905); float e=exp(-dot(q,q)/.00020), ce=uCara1.z; p.x+=s*e*ce*.0056; p.y+=e*ce*.0062; p.z-=e*abs(ce)*.0022; q=vec2(x-.040,y0-1.612); p.yz+=exp(-dot(q,q)/.00030)*max(0.,ce)*vec2(.0022,.0016); }
  #endif
}
void main(){
  #include <skinbase_vertex>
  vec3 pCara=position, nCara=normal; cara(pCara,nCara); vec3 objectNormal=nCara;
  #include <skinnormal_vertex>
  vec3 transformed=pCara;
  #include <skinning_vertex>
  if(uPri>.5) transformed+=uAtras*smoothstep(.95,1.25,position.y)*(1.-clamp(aBr,0.,1.)); vP=transformed; vN=objectNormal; vUv2=uv; vPar=_parte; vBr=aBr; gl_Position=projectionMatrix*viewMatrix*vec4(transformed,1.); }`,
        fragmentShader: this.comun.replace('void transparenta(){', 'varying float vBr; uniform float uPri,uCuerpo,uBrazos;\nvoid transparenta(){ if(uPri>.5&&(vBr<-.25||length(vP-uCam)<.17||fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>=(vBr<.3?uCuerpo:uBrazos)*1.01)) discard;') + `
varying vec2 vUv2; varying float vPar; uniform sampler2D tCol,tNor,tOrm,tBri; uniform vec3 uCol,uTinte[7];
int papel(int p){ ${pap.map((k, i) => `if(p==${i}) return ${k};`).join(' ')} return 0; }
void main(){
  transparenta(); vec3 v=vP-uCam, V=normalize(v), n=normalize(vN); bool dentro=!gl_FrontFacing; if(dentro) n=-n; vec3 a=uCol; float ru=.55, ao=1.; vec3 ng=n;
  #ifdef CON_COL
  a*=texture2D(tCol,vUv2).rgb;
  #endif
  #ifdef CON_ORM
  { vec3 o=texture2D(tOrm,vUv2).rgb; ru=o.g; ao=o.r; }
  #endif
  #ifdef CON_NOR
  { vec3 q=texture2D(tNor,vUv2).xyz*2.-1.; q.xy*=.7; vec3 e1=dFdx(vP), e2=dFdy(vP); vec2 t1=dFdx(vUv2), t2=dFdy(vUv2); vec3 p1=cross(e2,n), p2=cross(n,e1), T=p1*t1.x+p2*t2.x, Bt=p1*t1.y+p2*t2.y; float k=max(dot(T,T),dot(Bt,Bt)); if(k>0.){ k=inversesqrt(k); if(dentro) q.xy=-q.xy; n=normalize(T*k*q.x+Bt*k*q.y+n*q.z); } }
  #endif
  #if TIPO==0
  { vec2 q=vUv2*1150., w=fwidth(q); float ce=1.-smoothstep(.35,.9,max(w.x,w.y)); if(ce>0.){ float h=sin(q.x*3.1416)*sin(q.y*3.1416), u=texture2D(uRuido,vUv2*14.).g; a*=1.+ce*(.035*h+(u-.5)*.10); n=normalize(n+ng.yzx*h*ce*.018); } a*=.94+.12*texture2D(uRuido,vUv2*2.3).r; }      // trama de la tela
  int p=int(vPar+.5), pp=papel(p); if(dentro&&uPri<1.5){ if(p==6) pp=5; else if(p==4||p==5) pp=6; } a*=uTinte[pp]; ao=mix(1.,ao,.8);
  #endif
  #if TIPO==1
  // piel: poros y manchas suaves; el brillo es ancho y flojo (si no, al sol parecía de plástico)
  { float ce=1.-smoothstep(1.2,4.,length(v)); vec3 r1=texture2D(uRuido,vUv2*9.).rgb, r2=texture2D(uRuido,vUv2*37.).rgb; a*=1.+ce*((r1.g-.5)*.16+(r2.b-.5)*.14); a.r*=1.+ce*(r1.r-.5)*.12; vec2 q=(r2.gb-.5)*ce*.22; n=normalize(n+vec3(q.x,q.y,-q.x)); ru=clamp(ru+.25+(r2.b-.5)*.3*ce,.6,.95); }
  #endif
  float sh=sombra(vP,ng), nl=dot(n,uLuz), nv=clamp(-dot(V,normalize(n+ng)),0.,1.), fr=pow(1.-nv,4.), k=max(0.,dot(V,uSol));
  // tela y piel: la luz da un poco la vuelta (en la piel, rojiza); de noche, farolas y escaparates
  vec3 vuelta=vec3(.30); 
  #if TIPO==1
  vuelta=vec3(.42,.26,.20);
  #endif
  vec3 dir=max(vec3(0.),(vec3(nl)+vuelta)/(1.+vuelta)); vec3 l=mix(uAmbS,uAmbC,.5+.5*n.y)*1.10*ao+uSolColor*dir*.62*mix(sh,1.,.10)+luzCalle(vP,n)*.55*ao+luzNeon(vP,n)*.34*ao+vec3(.105,.112,.125)*uNeon*smoothstep(.5,1.,uNeon)*(.7+.3*n.y);
  vec3 c=a*l;
  // brillo del sol y reflejo del cielo según lo liso que sea
  vec3 h=normalize(uLuz-V); float g=mix(420.,10.,sqrt(clamp(ru,0.,1.))), es=pow(max(0.,dot(n,h)),g)*(g+8.)*.012*max(0.,nl);
  #if TIPO==1
  es=pow(max(0.,dot(n,h)),14.)*.10*max(0.,nl)*(1.4-ru);
  #endif
  c+=uSolColor*es*sh*(1.-ru*.75); c+=cielo(normalize(reflect(V,n)*vec3(1.,.8,1.)+vec3(0.,.2,0.)))*(.035+.6*fr)*pow(1.-ru,1.5)*ao;
  c+=uHalo*fr*.75*(.35+.65*k)*(.35+.65*sh)*ao+a*uHalo*.10+luzVega(a,n,V,.17,.32);
  #if TIPO==4
  c=a*(l*.55+.40)+uSolColor*es*sh*.6;
  #endif
  #ifdef CON_BRI
  { vec3 b=texture2D(tBri,vUv2).rgb;
    #if TIPO==0
    c+=b*(.10+1.75*uMarea)*(1.+.25*sin(uT*6.283)*step(.99,uMarea));
    #else
    c+=b*.42;
    #endif
  }
  #endif
  float mo=uNadaSup.y*(1.-smoothstep(0.,.1,vP.y-uNadaSup.x))*step(-.05,vP.y-uNadaSup.x); c=mix(c,vec3(.012,.02,.035),mo*.85); c=mix(c,vec3(.01,.06,.08),uNadaSup.y*(1.-smoothstep(0.,.45,nv))*.8);
  gl_FragColor=vec4(sumerge(conNiebla(c,vP)),1.); }` });
    },
  };
  const M3_ = [M3(), M3(), M3()];

  // ---- se engancha a Vera sin tocar su código
  const emp = Vera.empieza, cue = Vera._cuerpo, cua = Vera.cuadro;
  Vera.empieza = function (e) { emp.call(this, e); try { O.carga(); } catch (x) { console.error('Vega: no se ha podido cargar el modelo', x); } };
  Vera._cuerpo = function (dt) { cue.call(this, dt); if (O.listo) O.coloca(dt); };
  Vera.cuadro = function (dt) { cua.call(this, dt); if (O.listo && O.activa) O.cuadro(); };
  return O;
})();
