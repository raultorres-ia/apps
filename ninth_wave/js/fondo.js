// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · rocas, algas y hierba del fondo (modelos/fondo.js, de blender/scripts/fondo.py). Autoría: Raül Torres.
// Solo dibuja: no choca ni usa el azar de la ciudad. Se reparte alrededor de la cámara, solo bajo el agua y con la ciudad de neón.
'use strict';
const Fondo = {
  LADO: 2.6, R: 40, MAX: 420, mallas: null, cx: 1e9, cz: 1e9,
  // pieza, probabilidad, escala mínima y máxima
  TIPOS: [['roca1', .10, .35, 1.15], ['roca2', .08, .3, .95], ['alga', .22, .55, 1.15], ['hierba', .46, .8, 1.7], ['roja', .14, .7, 1.5]],
  empieza() {
    if (this.mallas || typeof window === 'undefined' || !window.NW || !NW.fondo || typeof atob !== 'function') return !!this.mallas;
    const lee = (s, T) => new T(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), D = NW.fondo; NW.fondo = null;
    const mat = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `
attribute vec3 aC; attribute float aF; varying vec3 vP,vN,vC; varying float vF; uniform float uT,uQuieto; uniform vec3 uVera;
void main(){ vec4 p=instanceMatrix*vec4(position,1.); vec3 o=instanceMatrix[3].xyz; vN=normalize(mat3(instanceMatrix)*normal); vC=aC; vF=aF; float t=uT*(1.-uQuieto);
  if(aF>0.){ float al=p.y-o.y; vec2 v=vec2(sin(t*.8+o.x*.35+al*.9)+.5*sin(t*1.7+o.z*.6+al*1.8),cos(t*.67+o.z*.31+al*.8)+.4*sin(t*1.9+o.x)); p.xz+=v*aF*min(1.,al)*.20;
    vec2 d=p.xz-uVera.xz; float l=length(d), k=smoothstep(1.7,.2,l)*smoothstep(2.4,.6,abs(p.y-uVera.y)); p.xz+=d/max(l,.05)*k*aF*.8; }       // Vega las aparta al pasar
  vP=p.xyz; gl_Position=projectionMatrix*viewMatrix*p; }`,
      fragmentShader: GLSL_COMUN + `varying vec3 vP,vN,vC; varying float vF; uniform mediump sampler2DArray tPielC;
void main(){ vec3 v=vP-uCam; float D=length(v); if(fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))>smoothstep(.7,2.6,D)*smoothstep(${this.R}.,${this.R - 8}.,D)) discard;
  vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 a=vC;
  #ifdef ROCA
  vec3 b=pow(abs(n),vec3(4.)); b/=b.x+b.y+b.z; vec3 q=vP/1.7, w=texture(tPielC,vec3(q.zy,10.)).rgb*b.x+texture(tPielC,vec3(q.xz,10.)).rgb*b.y+texture(tPielC,vec3(q.xy,10.)).rgb*b.z; w*=2.; a=w*w*vec3(.17,.16,.12)*vC; vec3 g=texture(tPielC,vec3(vP.xz/1.9,15.)).rgb*2.; a=mix(a,g*g*vec3(.07,.10,.035),smoothstep(.35,.85,n.y+(w.g-1.)*.6)*.8);
  #endif
  vec3 c=a*(mix(uAmbS,uAmbC,.5+.5*n.y)+uAguaColor*(5.+6.*max(0.,n.y))*exp((vP.y+2.)*.10)); if(vF>0.) c+=a*uAguaColor*7.*vF*max(0.,v.y/D+.4);
  gl_FragColor=vec4(conNiebla(c,vP),1.); }` });
    const roca = mat.clone(); roca.uniforms = U; roca.defines = { ROCA: 1 }; roca.side = THREE.FrontSide;
    this.mallas = this.TIPOS.map(([n]) => { const d = D[n], g = new THREE.BufferGeometry(), p = Float32Array.from(lee(d.p, Int16Array), x => x / 32000 * d.e);
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Float32Array.from(lee(d.n, Int8Array), x => x / 127), 3)); g.setAttribute('aC', new THREE.BufferAttribute(lee(d.c, Uint8Array), 3, true)); g.setAttribute('aF', new THREE.BufferAttribute(lee(d.f, Uint8Array), 1, true)); g.setIndex(new THREE.BufferAttribute(lee(d.i, Uint16Array), 1));
      const m = new THREE.InstancedMesh(g, n.startsWith('roca') ? roca : mat, this.MAX); m.count = 0; m.visible = false; m.frustumCulled = false; m.matrixAutoUpdate = false; Dibujo.escena.add(m); return m; });
    return true;
  },
  _llena(x, z) {
    const L = this.LADO, R = this.R; for (const m of this.mallas) m.count = 0;
    for (let i = Math.floor((x - R) / L); i <= (x + R) / L; i++) for (let j = Math.floor((z - R) / L); j <= (z + R) / L; j++) {
      const px = (i + Neon.azar(i, j, 1)) * L, pz = (j + Neon.azar(i, j, 2)) * L; if ((px - x) ** 2 + (pz - z) ** 2 > R * R || !Mundo.agua(px, pz)) continue;
      let q = Neon.azar(i, j, 3), t = 0; while (t < this.TIPOS.length && (q -= this.TIPOS[t][1]) > 0) t++; if (t >= this.TIPOS.length) continue;
      const m = this.mallas[t], y = Mundo.fondo(px, pz); if (m.count >= this.MAX || y > -3.2 || Mundo.dentro(px, y + .3, pz, .35, .5) >= 0) continue;
      let cerca = false; for (const p of Ciudad.perlas) if (p.fondo && Math.abs(p.x - px) < 2 && Math.abs(p.z - pz) < 2) cerca = true; if (cerca) continue;
      const T = this.TIPOS[t], s = Math.min(mezcla(T[2], T[3], Neon.azar(i, j, 4)), t === 2 ? (-2.6 - y) / 2.6 : 9), a = Neon.azar(i, j, 5) * TAU, c = Math.cos(a) * s, n = Math.sin(a) * s, M = m.instanceMatrix.array, o = m.count++ * 16;
      M[o] = c; M[o + 1] = 0; M[o + 2] = -n; M[o + 3] = 0; M[o + 4] = 0; M[o + 5] = s; M[o + 6] = 0; M[o + 7] = 0; M[o + 8] = n; M[o + 9] = 0; M[o + 10] = c; M[o + 11] = 0; M[o + 12] = px; M[o + 13] = y - .03; M[o + 14] = pz; M[o + 15] = 1;
    }
    for (const m of this.mallas) m.instanceMatrix.needsUpdate = true;
  },
  cuadro() {
    const si = AguaVista.k > 0 && Neon.activo && Dibujo.calidad !== 'baja' && !Interiores.fijo; if (!si && !this.mallas) return; if (!this.empieza()) return;
    if (si && Math.hypot(Camara.x - this.cx, Camara.z - this.cz) > 5) { this.cx = Camara.x; this.cz = Camara.z; this._llena(this.cx, this.cz); }
    for (const m of this.mallas) m.visible = si && m.count > 0;
  },
};
