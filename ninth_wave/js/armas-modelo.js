// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · las armas de Vega hechas en Blender (modelos/armas.js, de blender/scripts/armas.py), en la mano y guardadas.
// Solo dibuja. Envuelve Vera._arma y Vera._guardadas para saber el sitio de cada una; base y punta (estela y alcance dibujado) no cambian.
// Van con la Vega de Blender (Opciones.vegaNueva). Con la de cápsulas, o si falta el modelo, salen las formas de siempre.
'use strict';

const ArmasModelo = {
  m: {}, listo: false, hoja: null, enMano: null, pues: 0,
  _g: [0, 0, 0], _d: [0, 1, 0], _n: [1, 0, 0], _M: null,
  get activo() { return this.listo && VegaModelo.listo && VegaModelo.activa; },
  empieza() {
    const escena = Vera.malla;       // colgadas de Vega: van con ella a los interiores y se ocultan con ella
    this.m = {}; this.listo = false; this._M = new THREE.Matrix4(); if (typeof window === 'undefined' || !window.NW || !NW.armas) return;
    const F = NW.armas, bin = atob(F.b), B = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) B[i] = bin.charCodeAt(i); NW.armas = null;
    const lee = { datos: { d: F.d, b: B.buffer } }, geo = n => Modelos.geo.call(lee, n);
    // el material de los móviles, sin la trama de cerca: en primera persona el arma se ve entera
    const mat = new THREE.ShaderMaterial({ uniforms: Object.assign({}, U, { uGalSolida: { value: 1 } }), side: THREE.DoubleSide, vertexShader: Materiales.vMovil, fragmentShader: '#define GALERNA\n' + GLSL_COMUN + GLSL_SOMBRA + Materiales.fMovil });
    for (const n in F.d) {
      const g = geo(n); if (n === 'hoja') { this._hoja(g, escena); continue; }
      g.setAttribute('iCol', new THREE.InstancedBufferAttribute(new Float32Array([1, 1, 1, 0]), 4));       // el 0 deja quietas las piezas encendidas (modo 4)
      const m = new THREE.InstancedMesh(g, mat, 1); m.frustumCulled = false; m.visible = false; m.layers.enable(4); escena.add(m); this.m[n] = m;
    }
    this._creaLatigo(mat, escena); this.listo = true;
  },
  // la hoja de Bajamar es agua: corre hacia la punta, tiene el canto encendido y se ve algo a través
  _hoja(g, escena) {
    this.uH = Object.assign({ uLargo: { value: 1 }, uGolpe: { value: 0 } }, U);
    const m = this.hoja = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.uH, side: THREE.DoubleSide, transparent: true,
      vertexShader: `uniform float uT,uLargo,uQuieto; varying vec3 vP,vN,vL;
void main(){ vec3 p=position; float q=p.y, t=uT*(1.-uQuieto); vL=vec3(p.x,q,p.z);
  p.x+=-.16*q*(1.-q)*uLargo+sin(q*9.-t*11.)*.007*q; p.z+=sin(q*7.-t*8.)*.004*q; p.y=q*uLargo;
  vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; vN=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*w; }`,
      fragmentShader: GLSL_COMUN + `varying vec3 vP,vN,vL; uniform float uGolpe,uLargo;
void main(){ vec3 V=normalize(vP-uCam), n=normalize(vN+vec3(0.,1e-5,0.)); if(dot(n,V)>0.) n=-n; float t=uT*(1.-uQuieto), f=1.-min(1.,abs(dot(V,n))), q=clamp(vL.y,0.,1.); f*=f;
  float a=texture2D(uRuido,vec2(vL.x*2.2,q*uLargo*.55-t*.5)).r, b=texture2D(uRuido,vec2(vL.x*4.+.3,q*uLargo*1.1-t*.85)).g, veta=smoothstep(.5,.78,a*.6+b*.5);
  float filo=smoothstep(.35,1.,vL.x/(.034*(1.-.25*q)));                              // el lado que corta
  vec3 c=mix(vec3(.010,.115,.125),vec3(.05,.52,.50),veta*.8+f*.4)+vec3(.30,.95,.86)*(filo*.75+f*.35+veta*filo*.5)*(1.+uGolpe*.8)+cielo(reflect(V,n))*(.12+.5*f);
  c+=vec3(.4,1.,.9)*exp(-q*uLargo*16.)*.7; float al=clamp(.62+.3*f+.35*filo+.2*veta,0.,1.)*smoothstep(0.,.02,q+.004);
  gl_FragColor=vec4(conNiebla(c,vP),al); }` }));
    m.frustumCulled = false; m.visible = false; m.matrixAutoUpdate = false; m.renderOrder = 6; escena.add(m);
  },
  nuevoCuadro() { this.enMano = null; this.pues = 0; for (const n in this.m) this.m[n].visible = false; if (this.hoja) this.hoja.visible = false; if (this.lat) this.lat.visible = false; },
  // el látigo del Sargazo: un cabo de algas que se afina, con hojas. Los puntos los da Sargazo.dibuja (jefes/sargazo.js)
  LA: 21, LK: 6, lat: null, nl: 0, _lp: new Float32Array(63),
  _creaLatigo(mat, escena) {
    const A = this.LA, K = this.LK, nv = A * K + A * 4, g = new THREE.BufferGeometry(), c = new Uint8Array(nv * 4), ix = []; this.lg = g;
    for (let i = 0; i < nv; i++) c.set(i >= A * K ? [150, 200, 120, 180] : Math.floor(i / K) % 2 ? [95, 168, 130, 180] : [80, 150, 118, 180], i * 4);
    for (let i = 0; i < A - 1; i++) for (let k = 0; k < K; k++) { const a = i * K + k, b = i * K + (k + 1) % K; ix.push(a, a + K, b, b, a + K, b + K); }
    for (let i = 1; i < A; i++) { const a = A * K + i * 4; ix.push(a, a + 1, a + 2, a, a + 2, a + 3); }
    const B = (n, a, s, u) => { const q = new THREE.BufferAttribute(a, s, u); g.setAttribute(n, q); return q; }; B('position', new Float32Array(nv * 3), 3).setUsage(THREE.DynamicDrawUsage); B('normal', new Float32Array(nv * 3), 3).setUsage(THREE.DynamicDrawUsage); B('aCol', c, 4, true); B('aModo', new Float32Array(nv), 1); B('aSucio', new Uint8Array(nv).fill(3), 1, true);
    g.setAttribute('iCol', new THREE.InstancedBufferAttribute(new Float32Array([1, 1, 1, 0]), 4)); g.setIndex(ix);
    const m = this.lat = new THREE.InstancedMesh(g, mat, 1); m.setMatrixAt(0, new THREE.Matrix4()); m.frustumCulled = false; m.visible = false; escena.add(m);
  },
  latigoEmpieza(m, rumbo) { this.nl = 1; this._lm = m; this._ls = Math.sin(rumbo); this._lc = Math.cos(rumbo); this._lp[0] = m.x; this._lp[1] = m.y; this._lp[2] = m.z; },
  latigoPunto(x, y, z) {
    const q = this._lp, i = this.nl++ * 3, m = this._lm; q[i] = m.x + x * this._lc - z * this._ls; q[i + 1] = m.y + y; q[i + 2] = m.z + x * this._ls + z * this._lc; if (this.nl < this.LA) return;
    const A = this.LA, K = this.LK, P = this.lg.attributes.position.array, N = this.lg.attributes.normal.array;
    for (let i = 0; i < A; i++) {
      const a = Math.max(0, i - 1) * 3, b = Math.min(A - 1, i + 1) * 3; let dx = q[b] - q[a], dy = q[b + 1] - q[a + 1], dz = q[b + 2] - q[a + 2]; const l = Math.hypot(dx, dy, dz) || 1; dx /= l; dy /= l; dz /= l;
      const h = Math.hypot(dx, dz) || 1, sx = -dz / h, sz = dx / h, ux = -dy * sz, uy = dx * sz - dz * sx, uz = dy * sx, r = 0.05 * (1 - 0.82 * i / A) + (i % 5 === 3 ? 0.014 : 0);
      for (let k = 0; k < K; k++) { const w = k / K * TAU, c = Math.cos(w), s = Math.sin(w), o = (i * K + k) * 3; N[o] = sx * c + ux * s; N[o + 1] = uy * s; N[o + 2] = sz * c + uz * s; for (let e = 0; e < 3; e++) P[o + e] = q[i * 3 + e] + N[o + e] * r; }
      const e = i % 2 ? 1 : -1, L = 0.26 * (1 - 0.6 * i / A), o = (A * K + i * 4) * 3, x = q[i * 3], y = q[i * 3 + 1], z = q[i * 3 + 2], w = 0.035;      // una hoja por tramo, a un lado y a otro, tumbada hacia atrás
      const pt = (k, a, b, c) => { P[o + k * 3] = x + sx * a * e - dx * b + ux * c; P[o + k * 3 + 1] = y - dy * b + uy * c; P[o + k * 3 + 2] = z + sz * a * e - dz * b + uz * c; N[o + k * 3] = ux; N[o + k * 3 + 1] = uy; N[o + k * 3 + 2] = uz; };
      pt(0, 0, -w, 0); pt(1, L * 0.55, L * 0.35 - w, 0.03); pt(2, L * 0.8, L, 0.02); pt(3, L * 0.3, L * 0.55 + w, 0);
    }
    this.lg.attributes.position.needsUpdate = this.lg.attributes.normal.needsUpdate = true; this.lat.visible = true;
  },
  // g: el puño; d: a lo largo; n: hacia el lado que corta (los tres en el mundo). Se endereza por si llegan estirados
  _matriz(g, d, n, k, s) {
    let l = Math.hypot(d[0], d[1], d[2]) || 1; const dx = d[0] / l, dy = d[1] / l, dz = d[2] / l, q = n[0] * dx + n[1] * dy + n[2] * dz; let x = n[0] - dx * q, y = n[1] - dy * q, z = n[2] - dz * q; l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l;
    return this._M.set(x * k, dx * k, (y * dz - z * dy) * k, g[0] + (s ? s[0] : 0), y * k, dy * k, (z * dx - x * dz) * k, g[1] + (s ? s[1] : 0), z * k, dz * k, (x * dy - y * dx) * k, g[2] + (s ? s[2] : 0), 0, 0, 0, 1);
  },
  _pon(n, M) { const m = this.m[n]; if (!m) return; m.setMatrixAt(0, M); m.instanceMatrix.needsUpdate = true; m.visible = true; },
  guarda(id, o, a, b) {       // tres puntos del mundo: el puño, uno a lo largo y uno hacia el lado que corta
    if (Camara.primera) return; const d = this._d, n = this._n; for (let i = 0; i < 3; i++) { d[i] = a[i] - o[i]; n[i] = b[i] - o[i]; }
    this._pon(id, this._matriz(o, d, n, 0.92)); if (id === 'sargazo') this._pon('rollo', this._M);
  },
  mano(id, g, d, n) { this.enMano = id; for (let i = 0; i < 3; i++) { this._g[i] = g[i]; this._d[i] = d[i]; this._n[i] = n[i]; } },
  // después de Vera.cuadro: la mano ya está en su sitio y VegaModelo.delta dice cuánto se ha movido
  cuadro() {
    if (!this.listo) return; const id = this.enMano, V = Vera;
    if (!V.malla.visible || !this.activo) { this.nuevoCuadro(); return; }
    if (!id || Camara.primera && (Jugador.modo === 'moto' || Moto.bajando > 0)) return;
    const sale = suave(V.hoja, 0, 1), M = this._matriz(this._g, this._d, this._n, id === 'bajamar' ? 1 : 0.35 + 0.65 * sale, VegaModelo.delta); this._pon(id, M);
    if (id === 'bajamar' && this.hoja) {
      const h = this.hoja, e = M.elements; h.matrix.copy(M); for (let i = 0; i < 3; i++) h.matrix.elements[12 + i] += e[4 + i] * 0.2; h.matrixWorldNeedsUpdate = true; h.visible = sale > 0.02;
      this.uH.uLargo.value = Math.max(0.02, Armas.hoja() * sale); this.uH.uGolpe.value = V.gesto.startsWith('golpe') && V.tGesto < 0.35 ? 1 : 0;
    }
  },
};

// ---- se engancha sin tocar vera.js ni dibujo.js
if (typeof Vera !== 'undefined') {
  const O = ArmasModelo, cue = Vera._cuerpo, arma = Vera._arma, gua = Vera._guardadas, emp = Modelos.empieza, cua = Modelos.cuadro, P = Array.from({ length: 6 }, () => [0, 0, 0]);
  Vera._cuerpo = function (dt) { O.nuevoCuadro(); cue.call(this, dt); };
  Vera._arma = function (g, e2, p, u, T) {
    const n = this.n; arma.call(this, g, e2, p, u, T); if (!O.activo) return; this.n = n;       // las cápsulas del arma no se dibujan; base y punta sí se quedan
    const a = this.ha[0] * RAD, b = this.ha[1] * RAD, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), [o, d, k] = P;
    for (let i = 0; i < 3; i++) { o[i] = g[i]; d[i] = g[i] + ca * e2[i] + sa * (cb * u[i] - sb * p[i]); k[i] = g[i] + cb * p[i] + sb * u[i]; }
    for (const q of [o, d, k]) this._T(q, q[0], q[1], q[2]);
    for (let i = 0; i < 3; i++) { d[i] -= o[i]; k[i] -= o[i]; } O.mano(this.armaMano, o, d, k);
  };
  const pon = (id, x, y, z, ax, ay, az, bx, by, bz) => { const [, , , o, d, k] = P; Vera._T(o, x, y, z); Vera._T(d, x + ax, y + ay, z + az); Vera._T(k, x + bx, y + by, z + bz); O.guarda(id, o, d, k); };
  Vera._guardadas = function () {
    if (!O.activo) return gua.call(this); if (!Guardado.partida) return;
    for (let h = 0; h < 2; h++) {
      const id = Guardado.partida.huecos[h]; if (!id || !O.m[id] || id === this.armaMano) continue; const s = h ? -1 : 1, l = h ? 0.225 : -0.215;
      if (id === 'bajamar') pon(id, -0.205, 0.97, -0.02, 0, -0.58, 0.81, 0, -0.81, -0.58);              // en la cadera izquierda
      else if (id === 'una') pon(id, 0.225, 1.12, 0.17, 0, -0.94, -0.28, 0, -0.28, 0.94);               // en la derecha, cabeza abajo
      else if (id === 'sargazo') pon(id, l, 0.99, 0.04, 0, -1, 0.12, 0, 0.12, 1);
      else { const c = id === 'palamar' ? 0 : 0.5; pon(id, -s * c * 0.46, 1.05 - c * 0.78, 0.28 + 0.08 * h, s * 0.46, 0.78, 0, 1, 0, 0); }   // cruzadas a la espalda
    }
  };
  Modelos.empieza = function () { emp.call(this); try { O.empieza(); } catch (x) { console.error('Armas: no se han podido cargar', x); } };
  // Sargazo.dibuja va antes que esto, dentro del mismo fotograma: nuevoCuadro (en Vera._cuerpo) ya ha pasado
  Modelos.cuadro = function () { cua.call(this); O.cuadro(); };
}
