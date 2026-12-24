// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · dibujo de las misiones 3, 4 y 5: haces de los campanarios con su número, jardines colgantes y burbujas, chorros,
// haces que barren y franjas mudas de la torre. Todo instanciado: tres mallas de luz, una de jardines y una de números.
'use strict';
const Lugares = {
  empieza() {
    const E = Dibujo.escena, N = 72;
    // cilindro abierto de radio 1 y alto 1. iA: color y fuerza · iB: clase (0 haz, 1 chorro, 2 barrido, 3 muda, 4 burbuja, 5 humo, 6 cortina de luz), largo, radio, cuánto se abre arriba
    const lado = new THREE.CylinderGeometry(1, 1, 1, 48, 1, true); lado.translate(0, 0.5, 0);
    const mat = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec4 iA,iB; varying vec3 vP,vN; varying vec2 vQ; varying vec4 vA,vB; void main(){ vec4 m=instanceMatrix*vec4(position.x*(1.+iB.w*position.y),position.y,position.z*(1.+iB.w*position.y),1.); vP=m.xyz; vN=mat3(instanceMatrix)*normal; vQ=vec2(atan(position.z,position.x),position.y); vA=iA; vB=iB; gl_Position=projectionMatrix*viewMatrix*m; }',
      fragmentShader: GLSL_COMUN + `varying vec3 vP,vN; varying vec2 vQ; varying vec4 vA,vB;
void main(){ vec3 V=normalize(vP-uCam); float f=abs(dot(V,normalize(vN))), y=vQ.y, k=vA.a, D=length(vP-uCam); vec3 c=vA.rgb; float a=0.;
 if(vB.x>4.5&&vB.x<5.5){                              // humo de patrulla: iA.r, con ruido o liso; iA.g, si sube
  float h=y*vB.y, s=texture2D(uRuido,vec2(vQ.x*.3183+h*.006,h*.016-uT*.045*vA.g)).r*.6+texture2D(uRuido,vec2(vQ.x*.6366-h*.01,h*.037-uT*.08*vA.g)).g*.4;
  k*=smoothstep(.0,.45,f)*smoothstep(0.,.05,y)*smoothstep(1.,.5,y)*mix(1.2,.75+1.5*smoothstep(.32,.62,s),vA.r);
  gl_FragColor=vec4(conNiebla(vec3(.42,.48,.51)*(uAmbC*1.1+uSolColor*.3+.04),vP)*k,k); return; }
 if(vB.x<.5){ k*=pow(f,1.6)*smoothstep(1.,.35,y)*smoothstep(0.,.02,y); c*=k; }
 else if(vB.x<1.5||vB.x>5.5){ float h=y*vB.y; vec2 t=texture2D(uRuido,vec2(vQ.x*.3183+h*.01,h*.025-uT*.7)).rg, t2=texture2D(uRuido,vec2(vQ.x*.6366,h*.04-uT*1.1)).rg; float v=smoothstep(.36,.74,t.r*.6+t2.g*.5), b=smoothstep(0.,.04,y)*smoothstep(1.,.80,y); float e=pow(1.-f,1.5); k*=b*(.16+.62*v+.35*e)*smoothstep(1.,5.,D); a=k*.45; c=vB.x>5.5?vA.rgb*(.3+.7*v+.3*e)*k:mix(vec3(.02,.5,.44)*(uAmbC*1.5+uSolColor*.4+.1),vec3(.75,1.1,1.)*(uAmbC+uSolColor*.5+.14),v)*k*1.2; }   // 6: cortina de agua con el color de la luz
 else if(vB.x<2.5){ k*=(.35+.9*pow(f,2.))*(1.-.35*y); c*=k*2.6; }
 else if(vB.x<3.5){ float h=y*vB.y; float s=texture2D(uRuido,vec2(vQ.x*1.6,h*.06+uT*.05)).r, l=smoothstep(.12,.0,abs(fract(h*.5-uT*.25)-.5)); k*=.10+.16*smoothstep(.45,.7,s)+.16*l+.4*(smoothstep(.05,.0,y)+smoothstep(.95,1.,y)); k*=smoothstep(2.,10.,D); c*=k; a=k*.35; }
 else { float e=pow(1.-f,2.2); float s=texture2D(uRuido,vec2(vQ.x*.5+uT*.03,y*.7-uT*.06)).r; k*=.05+.9*e+.16*smoothstep(.55,.75,s); c*=k; a=k*.15; }
 gl_FragColor=vec4(c,a)*exp(-D*.0012); }` });
    const I = (g, n) => { const q = new THREE.InstancedBufferGeometry(); q.setIndex(g.index); q.setAttribute('position', g.attributes.position); q.setAttribute('normal', g.attributes.normal); for (const k of ['iA', 'iB']) { const at = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); at.setUsage(THREE.DynamicDrawUsage); q.setAttribute(k, at); } const m = new THREE.InstancedMesh(q, mat, n); m.frustumCulled = false; m.renderOrder = 5; m.count = 0; m.visible = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); E.add(m); return m; };
    const bola = new THREE.SphereGeometry(1, 28, 18); this.luz = I(lado, N); this.bola = I(bola, 6);

    // jardín: cuenco blanco, pretil de madera, césped, árboles, banco, pérgola y toberas
    const M = new Moldes(), T = (de, a, r, r2, n = 10) => Maquinas._tubo(M, { de, a, r, r2, N: n }), B = (x, y, z, a, b, c, n = 12) => M.bola(x, y, z, a, b, c, n, 8); M.color('#e8ddc8', 0.7); Maquinas._bisel(M, 0, 0.5, 0, 15, 1.75, 15, 0.5, '#e8ddc8'); Maquinas._bisel(M, 0, -0.5, 0, 12, 1.1, 12, 0.5, '#c9b7a0'); M.color('#6c8a48', 0.7); M.caja(0, 2.3, 0, 13.6, 0.1, 13.6, 0);
    for (const s of [-1, 1]) { M.color('#a57a58', 0.7); M.caja(0, 2.4, s * 7.1, 14.4, 0.45, 0.5, 0); M.caja(s * 7.1, 2.4, 0, 0.5, 0.45, 14.4, 0); for (const z of [-1, 1]) { M.color('#39454c', 0.7); T([5 * s, -0.1, 5 * z], [5 * s, -1.7, 5 * z], 1.1, 0.75, 14); M.color('#ffb35c', 0.3); T([5 * s, -1.7, 5 * z], [5 * s, -1.78, 5 * z], 0.62, 0.62, 14); } }
    for (const [x, z, h, r, c] of [[-4.6, -4.4, 3.6, 2.1, '#5f8446'], [4.9, -3.8, 4.4, 2.3, '#75934a'], [-4.9, 4.6, 3.2, 1.8, '#8c9a48'], [5.2, 4.9, 2.6, 1.5, '#4d7650']]) { M.color('#6d4c36', 0.7); T([x, 2.3, z], [x + 0.2, 2.3 + h * 0.65, z], 0.2, 0.13, 7); M.color(c, 0.7); B(x, 2.3 + h, z, r, r * 0.82, r); B(x + r * 0.6, 2.1 + h * 0.85, z + r * 0.4, r * 0.62, r * 0.5, r * 0.62); B(x - r * 0.5, 2.2 + h * 0.9, z - r * 0.5, r * 0.55, r * 0.48, r * 0.55); }
    for (const [x, z, c] of [[-6.2, 0, '#ff8d6e'], [-6.2, 1.6, '#f3d27a'], [-6.2, -1.6, '#e7e2d7'], [6.2, 0.6, '#ff8d6e'], [6.2, -1, '#e7e2d7'], [0.5, -6.2, '#f3d27a'], [-1.2, -6.2, '#ff8d6e'], [2, -6.2, '#e7e2d7']]) { M.color('#4d7650', 0.7); B(x, 2.55, z, 0.75, 0.4, 0.75, 9); M.color(c, 0.7); B(x, 2.85, z, 0.42, 0.2, 0.42, 8); }
    M.color('#e9dcc3', 0.7); for (const x of [-1.6, 1.6]) for (const z of [4.2, 6.2]) T([x, 2.3, z], [x, 4.9, z], 0.09, 0.09, 6); for (let i = 0; i < 6; i++) M.caja(-1.9 + i * 0.76, 4.9, 5.2, 0.12, 0.12, 2.7, 0); M.color('#a57a58', 0.7); M.caja(0, 2.75, 5.9, 2.4, 0.1, 0.6, 0); M.color('#ffc069', 0.25); for (let i = 0; i < 5; i++) B(-1.5 + i * 0.75, 4.75, 4.1, 0.09, 0.09, 0.09, 7);
    const g = M.geometria(), n = 6, m = this.jardin = new THREE.InstancedMesh(g, Maquinas.material, n); m.frustumCulled = false; m.count = 0; m.visible = false; const at = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); g.setAttribute('iCol', at); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.layers.enable(4); E.add(m);

    // números del 1 al 4, pintados una vez en un lienzo
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 128; const x = cv.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '700 104px system-ui, sans-serif'; for (let i = 0; i < 4; i++) { x.lineWidth = 5; x.strokeStyle = '#fff'; x.beginPath(); x.arc(64 + i * 128, 64, 57, 0, TAU); x.stroke(); x.fillStyle = '#fff'; x.fillText(String(i + 1), 64 + i * 128, 70); }
    const tx = new THREE.CanvasTexture(cv); tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; this.num = [0, 1, 2, 3].map(() => { const u = { t: { value: tx }, uC: { value: new THREE.Vector3() }, uN: { value: 0 }, uK: { value: 0 }, uTam: { value: 12 } }, q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'uniform vec3 uC; uniform float uTam; varying vec2 vU; void main(){ vU=uv; vec4 p=viewMatrix*vec4(uC,1.); float e=max(uTam,-p.z*.045); gl_Position=projectionMatrix*(p+vec4(position.xy*e,0.,0.)); }', fragmentShader: 'uniform sampler2D t; uniform float uN,uK; varying vec2 vU; void main(){ float a=texture2D(t,vec2((vU.x+uN)*.25,vU.y)).a; gl_FragColor=vec4(vec3(1.7,1.5,1.1)*a*uK,1.); }' })); q.frustumCulled = false; q.renderOrder = 8; q.visible = false; E.add(q); return q; });
    // sobre de las cartas: un papel doblado, con la solapa más oscura y un lacre dorado
    const sg = new THREE.BufferGeometry(), sp = [], sc = [], pap = [0.9, 1, 0.96], sol = [0.62, 0.78, 0.74], lac = [1, 0.55, 0.14], tri = (c, ...q) => { for (const [a, b2, d] of q) { sp.push(a, b2, d); sc.push(...c); } };
    tri(pap, [-0.6, -0.38, 0], [0.6, -0.38, 0], [0.6, 0.38, 0]); tri(pap, [-0.6, -0.38, 0], [0.6, 0.38, 0], [-0.6, 0.38, 0]); for (const s of [-1, 1]) { tri(sol, [-0.6, 0.38, 0.015 * s], [0.6, 0.38, 0.015 * s], [0, -0.06, 0.09 * s]); tri(lac, [-0.09, 0.02, 0.1 * s], [0.09, 0.02, 0.1 * s], [0, -0.13, 0.1 * s]); tri(lac, [-0.09, -0.06, 0.1 * s], [0.09, -0.06, 0.1 * s], [0, 0.09, 0.1 * s]); }
    sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3));
    const so = this.sobre = new THREE.Mesh(sg, new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: 'attribute vec3 color; varying vec3 vP,vC; void main(){ vec4 m=modelMatrix*vec4(position,1.); vP=m.xyz; vC=color; gl_Position=projectionMatrix*viewMatrix*m; }', fragmentShader: GLSL_COMUN + 'varying vec3 vP,vC; void main(){ gl_FragColor=vec4(conNiebla(vC*(uAmbC*.9+uSolColor*.22+.35),vP),1.); }' })); so.frustumCulled = false; so.visible = false; Dibujo.escena.add(so);
    Dibujo.extras.push(so, this.luz, this.bola, this.jardin, ...this.num);

    const cu = Eventos.cuando.bind(Eventos), r = this.r = azar(905);
    cu('campana', c => { Efectos.anillo(c.x, 34.5, c.z, 0, 1, 0, 2, 26, 1.1, 1); Efectos.anillo(c.x, 34.5, c.z, 0, 1, 0, 2, 15, 0.8, 3); });
    cu('campanaBien', c => { for (let i = 0; i < 220; i++) { const a = r() * TAU, v = 6 + r() * 14; Efectos.pon(c.x + Math.cos(a) * 4, 33 + r() * 5, c.z + Math.sin(a) * 4, Math.cos(a) * v, 3 + r() * 10, Math.sin(a) * v, 0.06 + r() * 0.14, 1 + r(), r() < 0.5 ? 1 : 3, 1, 10, 0.6); } Camara.golpe(0.7); });
    cu('pulso', e => { for (const [a, b] of [[25, 0.75], [18, 0.6]]) Efectos.anillo(e.p.x, e.p.y + 2.6, e.p.z, 0, 1, 0, 1.5, a, b, 2); });
    cu('jardin', a => { const q = a.m; Efectos.anillo(q.x, q.y + 3, q.z, 0, 1, 0, 2, 16, 0.8, 0); for (let i = 0; i < 260; i++) { const g2 = r() * TAU, v = 5 + r() * 9; Efectos.pon(q.x + Math.cos(g2) * 7, q.y + 2 + r() * 2, q.z + Math.sin(g2) * 7, Math.cos(g2) * v * 0.3, 5 + r() * 9, Math.sin(g2) * v * 0.3, 0.05 + r() * 0.14, 1 + r(), i % 3 ? 0 : 3, 1, 6, 0.7); } });
    cu('haz', p => { Camara.golpe(0.8); Efectos.anillo(p.x, p.y + 1, p.z, 0, 1, 0, 0.5, 4, 0.3, 2); });
  },
  // cilindro de «a» hacia arriba o en una dirección
  _pon(M, i, x, y, z, r, L, dx, dy, dz, c, k, clase, abre = 0) {
    const A = M.instanceMatrix.array, o = i * 16; let ux = dy > 0.9 ? 1 : dz, uz = dy > 0.9 ? 0 : -dx; const vx = dy * uz, vy = dz * ux - dx * uz, vz = -dy * ux;
    A[o] = ux * r; A[o + 1] = 0; A[o + 2] = uz * r; A[o + 3] = 0; A[o + 4] = dx * L; A[o + 5] = dy * L; A[o + 6] = dz * L; A[o + 7] = 0; A[o + 8] = vx * r; A[o + 9] = vy * r; A[o + 10] = vz * r; A[o + 11] = 0; A[o + 12] = x; A[o + 13] = y; A[o + 14] = z; A[o + 15] = 1;
    const a = M.geometry.attributes.iA.array, b = M.geometry.attributes.iB.array, q = i * 4; a[q] = c[0]; a[q + 1] = c[1]; a[q + 2] = c[2]; a[q + 3] = k; b[q] = clase; b[q + 1] = L; b[q + 2] = r; b[q + 3] = abre;
  },
  cuadro() {
    if (!this.luz) return; const L = this.luz, t = Juego.t; let n = 0, b = 0, g = 0; for (const q of this.num) q.visible = false;
    const ORO = [2.2, 1.35, 0.5], MAR = [0.1, 1.5, 1.15], ROJO = [2.4, 0.28, 0.32];
    if (Campanas.activa) for (let i = 0; i < 4; i++) {
      const c = Campanas.sitio(i), l = Campanas.luz[i], hecha = Campanas.orden.indexOf(i) < Campanas.n; this._pon(L, n++, c.x, 40, c.z, 2.2 + l * 1.6, 170, 0, 1, 0, hecha ? MAR : ORO, 0.12 + l * 0.9, 0);
      const q = this.num[i]; if (Campanas.numero[i] && l > 0.02) { q.visible = true; const u = q.material.uniforms; u.uC.value.set(c.x, 56, c.z); u.uN.value = Campanas.numero[i] - 1; u.uK.value = Math.min(1, l * 1.6); u.uTam.value = 5.5 + l * 1.5; }
    }
    if (Aguja.activa) {
      const c = Ciudad.sitios.calma; for (const q of Aguja.chorros) this._pon(L, n++, q.x, q.y0 - 0.5, q.z, q.r, q.y1 - q.y0 + 3, 0, 1, 0, MAR, 1, 1);
      for (const h of Aguja.haces) for (let k = 0; k < h.n; k++) { const a = h.a + k / h.n * TAU, x = Math.cos(a), z = Math.sin(a), s = 0.9 + 0.1 * Math.sin(t * 40 + k); this._pon(L, n++, c.x, h.y, c.z, 0.16 * s, h.r, x, 0, z, ROJO, 1, 2); this._pon(L, n++, c.x, h.y, c.z, 0.55, h.r, x, 0, z, ROJO, 0.16, 2); }
      for (const [a, z] of Aguja.mudas) this._pon(L, n++, c.x, a, c.z, 31, z - a, 0, 1, 0, ROJO, 1, 3);
    }
    if (Jardines.activa) for (const p of Jardines.lista) {
      const m = p.m; Maquinas._mat(this.jardin, g++, m.x, m.y, m.z, p.i * PI / 2, Math.sin(t * 0.6 + p.i) * 0.006, 0, 1, 0, 0, 1, 0);
      if (p.salva) { const e = 11.5 * (1 - Math.exp(-p.salva * 3)) * (1 + 0.1 * Math.exp(-p.salva * 2) * Math.sin(p.salva * 12)); this._pon(this.bola, b++, m.x, m.y + 4, m.z, e, e, 0, 1, 0, MAR, 1.2, 4); } else if (Jardines.baja) this._pon(L, n++, m.x, m.y + 2.4, m.z, 6.5, 60, 0, 1, 0, p.cab ? ROJO : ORO, 0.16, 0);
    }
    // juego libre: humo gris en cada patrulla sin vencer y una columna dorada en cada salida de carrera abierta
    if (!Libre.carrera && Libre.activo()) {
      const R = CFG.patrullas, poca = Dibujo.calidad === 'baja', lejos = poca ? 400 : R.humoLejos, H = this.humo || (this.humo = [0, 0, 0]); H[0] = poca ? 0 : 1; H[1] = Opciones.movimientoReducido ? 0 : 1;
      for (let i = 0; i < PATRULLAS.length; i++) { const q = PATRULLAS[i], v = Libre.humo[i]; if (v <= 0 || !Libre.abierta(q.tras)) continue; const d = Math.hypot(q.x - Camara.x, q.z - Camara.z), k = v * suave(d, R.humoCerca * 0.5, R.humoCerca) * (1 - suave(d, lejos * 0.88, lejos)); if (k > 0.01) this._pon(L, n++, q.x, q.y + R.humoSobre, q.z, 3, R.humoAlto, 0, 1, 0, H, k * (poca ? 0.175 : 0.35), 5, 4 / 3); }
    }
    if (!Libre.carrera && !Libre.patrulla && Libre.activo()) for (const id in CARRERAS) { const C = CARRERAS[id], s = C.sitio; if (Libre.abierta(C.tras)) this._pon(L, n++, s.x, s.y, s.z, 2.2, 40, 0, 1, 0, ORO, 0.6, 0); }
    // Ilda de luz (misión 5): una cortina de agua dorada alrededor y el charco del proyector a sus pies
    const I = Vida.ilda; if (I && I.holo) { const ap = I.aparece === undefined ? 1 : I.aparece; this._pon(L, n++, I.x, I.y, I.z, 1.05, 2.4, 0, 1, 0, ORO, 0.11 * ap, 6); this._pon(L, n++, I.x, I.y, I.z, 1.1, 0.6, 0, 1, 0, ORO, 0.5 * ap, 0); }
    const ca = !Libre.carrera && Libre.carta, so = this.sobre; so.visible = !!ca;
    if (ca) { const q = Opciones.movimientoReducido ? 0 : t; so.position.set(ca.x, ca.y + CFG.cartas.sobre + Math.sin(q * 1.8) * 0.12, ca.z); so.rotation.y = q * 0.8; this._pon(L, n++, ca.x, ca.y + 1.7, ca.z, 0.3, CFG.cartas.columna - 1.7, 0, 1, 0, this.claro || (this.claro = [0.9, 1.15, 1.08]), 0.6, 0); }
    L.count = n; L.visible = n > 0; this.bola.count = b; this.bola.visible = b > 0; this.jardin.count = g; this.jardin.visible = g > 0;
    for (const m of [L, this.bola, this.jardin]) if (m.visible) { m.instanceMatrix.needsUpdate = true; for (const k of ['iA', 'iB', 'iCol']) if (m.geometry.attributes[k]) m.geometry.attributes[k].needsUpdate = true; }
  },
};
