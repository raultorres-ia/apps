// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · la gente de Blender (modelos/gente.js): peatones, pasajeros, Ilda y Tano con cuerpo, ropa y pelo modelados. Solo dibuja:
// el aspecto (Gente.viste), las posturas y los niveles son los de gente.js, y con «La de siempre» se ven las cápsulas de antes.
// Todas las personas van en UNA llamada. Las prendas están partidas en trozos de 16 triángulos guardados en una textura (tV); cada
// instancia es «el trozo c de la persona q», y las matrices de los 15 huesos y los colores de cada persona van en otra textura (tQ).
'use strict';
const GenteModelo = (() => {
  const TRI = 16, ESQ = TRI * 3, AN = 1536, ANQ = 64, MAXQ = 352, MAX = 15000, HU = 15, COL = 45, ESP = 61;   // texel 61: labios y si es «con nombre»
  const M9 = () => new Float64Array(9), V3 = () => new Float64Array(3);
  const O = {
    listo: false, malla: null, sombra: null, holo: null, n: 0, nq: 0, nh: 0, ns: 0, tri: 0, puesto: false,
    get activo() { return this.listo && Neon.activo; },
    carga() {
      if (this.malla || typeof MODELO_GENTE === 'undefined' || typeof Image === 'undefined' || typeof atob === 'undefined') return;
      const D = MODELO_GENTE, bin = s => { const t = atob(s), a = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) a[i] = t.charCodeAt(i); return a.buffer; };
      const V = new DataView(bin(D.v)), I = new Uint16Array(bin(D.i)); this.bases = {}; let nc = 0;
      for (const b in D.bases) for (const k in D.bases[b].piezas) for (const l of D.bases[b].piezas[k]) if (l) nc += Math.ceil(l[2] / ESQ);
      const alto = Math.ceil(nc * ESQ * 2 / AN), T = new Float32Array(AN * alto * 4); let c = 0;
      for (const b in D.bases) {
        const B = this.bases[b] = { piezas: {}, art: D.bases[b].art };
        for (const k in D.bases[b].piezas) B.piezas[k] = D.bases[b].piezas[k].map(l => {
          if (!l) return null; const m = Math.ceil(l[2] / ESQ), r = [c, m];
          for (let i = 0; i < m * ESQ; i++) {
            const v = (l[0] + I[l[1] + Math.min(i, l[2] - 1)]) * 20, t = (c * ESQ + i) * 8;
            T[t] = V.getInt16(v, true) / 8192; T[t + 1] = V.getInt16(v + 2, true) / 8192; T[t + 2] = V.getInt16(v + 4, true) / 8192;
            T[t + 3] = V.getUint8(v + 10) + 16 * V.getUint8(v + 11) + 256 * V.getUint8(v + 12) + 4096 * V.getUint8(v + 13);
            T[t + 4] = V.getUint16(v + 6, true) / 65535; T[t + 5] = V.getUint16(v + 8, true) / 65535; T[t + 6] = V.getUint8(v + 14) / 255; T[t + 7] = V.getUint8(v + 15) / 255;
          }
          c += m; return r;
        });
        this._reposo(B);
      }
      const dat = (a, w, h) => { const t = new THREE.DataTexture(a, w, h, THREE.RGBAFormat, THREE.FloatType); t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t; };
      this.q = new Float32Array(ANQ * MAXQ * 4); this.tV = dat(T, AN, alto); this.tQ = dat(this.q, ANQ, MAXQ); this.casilla = {}; D.colores.forEach((k, i) => { this.casilla[k] = i; });
      let falta = 2; const img = src => { const t = new THREE.Texture(), i = new Image(); t.anisotropy = 4; i.onload = () => { t.image = i; t.needsUpdate = true; if (!--falta) this.listo = true; }; i.onerror = () => console.error('Gente: no se ha podido leer un mapa'); i.src = src; return t; };
      const u = Object.assign({ tV: { value: this.tV }, tQ: { value: this.tQ }, tNg: { value: img(D.normal) }, tMg: { value: img(D.mascara) } }, U), uh = Object.assign({}, u, { uHolo: Materiales.holo.uniforms.uHolo });
      this.malla = this._malla(MAX, this._material(u, 0)); this.sombra = this._malla(2600, this._material(u, 1)); this.sombra.layers.set(4); this.holo = this._malla(700, this._material(uh, 2));
    },
    _malla(max, mat) {
      const g = new THREE.InstancedBufferGeometry(), p = new Float32Array(ESQ * 3); for (let i = 0; i < ESQ; i++) p[i * 3] = i;
      g.setAttribute('position', new THREE.BufferAttribute(p, 3)); const a = new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iT', a); g.instanceCount = 0;
      const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.visible = false; m.userData.max = max; m.userData.a = a; Dibujo.escena.add(m); Dibujo.extras.push(m); return m;
    },
    _material(u, tipo) {
      return new THREE.ShaderMaterial({ uniforms: u, defines: { TIPO: tipo }, side: THREE.DoubleSide, vertexShader: `
uniform highp sampler2D tV,tQ; attribute vec2 iT; varying vec3 vP,vA,vB,vC; varying vec2 vU,vQ;
vec4 lee(highp sampler2D t,int i,int w){ return texelFetch(t,ivec2(i%w,i/w),0); }
void main(){
  int i=(int(iT.x+.5)*${ESQ}+int(position.x+.5))*2, q=int(iT.y+.5); vec4 a=lee(tV,i,${AN}), b=lee(tV,i+1,${AN}); int k=int(a.w+.5);
  ivec3 h=ivec3((k>>4)&15,(k>>8)&15,(k>>12)&15)*3; vec3 w=vec3(b.z,min(b.w,1.-b.z),0.); w.z=max(0.,1.-w.x-w.y);   // suman 1 exacto: a 300 m del origen, un 0,4 % de más son 1,2 m
  vec4 x=texelFetch(tQ,ivec2(h.x,q),0)*w.x+texelFetch(tQ,ivec2(h.y,q),0)*w.y+texelFetch(tQ,ivec2(h.z,q),0)*w.z;
  vec4 y=texelFetch(tQ,ivec2(h.x+1,q),0)*w.x+texelFetch(tQ,ivec2(h.y+1,q),0)*w.y+texelFetch(tQ,ivec2(h.z+1,q),0)*w.z;
  vec4 z=texelFetch(tQ,ivec2(h.x+2,q),0)*w.x+texelFetch(tQ,ivec2(h.y+2,q),0)*w.y+texelFetch(tQ,ivec2(h.z+2,q),0)*w.z;
  vec4 p=vec4(a.xyz,1.); vP=vec3(dot(x,p),dot(y,p),dot(z,p)); vA=x.xyz; vB=y.xyz; vC=z.xyz; vU=b.xy; vQ=vec2(float(q),float(k&15));
  gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
}`, fragmentShader: tipo === 1 ? 'void main(){ gl_FragColor=vec4(1.); }' : GLSL_COMUN + GLSL_SOMBRA + `
varying vec3 vP,vA,vB,vC; varying vec2 vU,vQ; uniform highp sampler2D tQ; uniform sampler2D tNg,tMg; uniform vec3 uVera; uniform vec4 uGalerna;
#if TIPO==2
uniform vec4 uHolo;
#endif
float trama(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }
void main(){
  vec3 v=vP-uCam; float D=length(v); vec3 V=v/D; int q=int(vQ.x+.5), s=int(vQ.y+.5); vec4 e=texelFetch(tQ,ivec2(${ESP},q),0);
  if(e.w<.5){                                                          // un peatón entre la cámara y Vega se trama: no la tapa
    vec3 r=uVera-uCam; float h=dot(v,r)/dot(r,r);
    if(uGalerna.w>0.&&trama()>smoothstep(.45,uGalerna.w,length(vP.xz-uVera.xz))) discard;
    if(h>.03&&h<.92&&trama()>smoothstep(.4,.75,length(v-r*h))) discard;
  }
  if(trama()>smoothstep(.12,.4,D)) discard;
  vec3 m=texture2D(tNg,vU).xyz*2.-1., t=texture2D(tMg,vU).rgb; m=vec3(-m.x,m.z,m.y); vec3 n=normalize(vec3(dot(vA,m),dot(vB,m),dot(vC,m)));
  float ao=t.r; if(dot(n,V)>.3){ n=-n; ao*=.55; }                      // el revés de la tela
  vec4 c0=texelFetch(tQ,ivec2(${COL}+s,q),0); bool piel=s==0; vec3 a=c0.rgb*(1.+(t.b-.5)*1.5); if(piel) a=mix(a,e.rgb,t.g); float ru=min(c0.a,1.), led=max(0.,c0.a-1.);
  // de cerca, la tela lleva trama y grano y la piel un punto de poro (v20261223z8): los colores lisos se veían de plástico; la trama es una sarga con el hilo algo torcido (z21), no un damero
  { float cer=1.-smoothstep(3.,14.,D); if(cer>.01){ float gr=texture2D(uRuido,vU*170.).g; if(piel) a*=1.+(gr-.5)*.06*cer; else { vec2 qt=vU*1700.+(texture2D(uRuido,vU*9.).rg-.5)*5., fw=fwidth(vU)*1700.; float tj=(sin(qt.x+qt.y*.5)*.65+sin(qt.y*2.)*.35)*(1.-smoothstep(.7,1.8,max(fw.x,fw.y))); a*=1.+((gr-.5)*.14+tj*.06)*cer; } } }
#if TIPO==2
  // Ilda de luz: luz ámbar sobre agua que cae, con su propio color para que se reconozca
  float nh=clamp(-dot(V,n),0.,1.); if(vP.y-uHolo.z>uHolo.y) discard; float g=texture2D(uRuido,vec2(vP.x*1.7+vP.z*1.3,vP.y*.25+uHolo.w*.9)).r, bo=pow(1.-nh,2.);
  if(trama()>(.72+.3*smoothstep(.4,.7,g)+.3*bo)*uHolo.x) discard; vec3 A=vec3(1.,.571,.227);
  vec3 c=a*ao*(.55+.5*max(0.,n.y))*1.4+A*.08; c=mix(c,dot(a,vec3(.3,.59,.11))*A*1.1,.15)+bo*A*.8;
#else
  float sh=sombra(vP,n), nl=dot(n,uLuz), nv=clamp(-dot(V,n),0.,1.), fr=pow(1.-nv,4.), k=max(0.,dot(V,uSol));
  vec3 vuelta=piel?vec3(.42,.26,.20):vec3(.30), dir=max(vec3(0.),(vec3(nl)+vuelta)/(1.+vuelta));
  vec3 l=mix(uAmbS,uAmbC,.5+.5*n.y)*1.10*ao+uSolColor*dir*.62*mix(sh,1.,.10)+luzCalle(vP,n)*.8*ao+luzNeon(vP,n)*.75*ao+vec3(.045,.05,.06)*uNeon*(.7+.3*n.y);
  vec3 c=a*l, h=normalize(uLuz-V); float g=mix(420.,10.,sqrt(clamp(ru,0.,1.)));
  c+=uSolColor*pow(max(0.,dot(n,h)),g)*(g+8.)*.012*max(0.,nl)*sh*(1.-ru)*1.3; c+=cielo(normalize(reflect(V,n)*vec3(1.,.8,1.)+vec3(0.,.2,0.)))*(.035+.6*fr)*pow(1.-ru,1.5)*ao;
  c+=uHalo*fr*.75*(.35+.65*k)*(.35+.65*sh)*ao+a*uHalo*.10+c0.rgb*led*(.5+1.3*uNeon);
#endif
  gl_FragColor=vec4(conNiebla(c,vP),1.);
}` });
    },

    // ---- huesos: matriz de cada uno = colocación de ahora · colocación en reposo invertida -----------------------------------------
    _base(o, x, y, z) {   // giro que lleva «abajo» a la dirección (x, y, z), con el lado hacia +x: columnas lado, arriba y atrás
      const l = Math.hypot(x, y, z) || 1, Y0 = -x / l, Y1 = -y / l, Y2 = -z / l; let X0 = 1 - Y0 * Y0, X1 = -Y1 * Y0, X2 = -Y2 * Y0; const m = Math.hypot(X0, X1, X2) || 1; X0 /= m; X1 /= m; X2 /= m;
      o[0] = X0; o[3] = X1; o[6] = X2; o[1] = Y0; o[4] = Y1; o[7] = Y2; o[2] = X1 * Y2 - X2 * Y1; o[5] = X2 * Y0 - X0 * Y2; o[8] = X0 * Y1 - X1 * Y0; return o;
    },
    _reposo(B) {
      const A = B.art, lado = (p, s) => [Math.abs(p[0]) * s, p[1], p[2]], b = this._base.bind(this), d = (p, q) => b(M9(), q[0] - p[0], q[1] - p[1], q[2] - p[2]);
      B.l = [1, -1].map(s => { const h = lado(A.hombro, s), c = lado(A.codo, s), m = lado(A.muneca, s), k = lado(A.cadera, s), r = lado(A.rodilla, s), t = lado(A.tobillo, s); return { h, c, m, k, r, t, Rb: d(h, c), Ra: d(c, m), Rm: d(k, r), Re: d(r, t) }; });
      const L = B.l[0], di = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]); B.lb = di(L.h, L.c); B.la = di(L.c, L.m); B.lm = di(L.k, L.r); B.le = di(L.r, L.t); B.cin = [0, L.k[1] + 0.05, L.k[2]]; B.cu = A.cuello;
    },
    _R: M9(), _A: M9(), _g: M9(), _s: M9(), _a: V3(), _b: V3(), _c: V3(), _d: V3(),
    _porT(o, a, b) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j * 3] + a[i * 3 + 1] * b[j * 3 + 1] + a[i * 3 + 2] * b[j * 3 + 2]; return o; },   // a · bᵀ
    _por(o, a, b) { for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) o[i * 3 + j] = a[i * 3] * b[j] + a[i * 3 + 1] * b[3 + j] + a[i * 3 + 2] * b[6 + j]; return o; },
    _ap(o, R, p, q, c) { const x = p[0] - q[0], y = p[1] - q[1], z = p[2] - q[2]; o[0] = R[0] * x + R[1] * y + R[2] * z + c[0]; o[1] = R[3] * x + R[4] * y + R[5] * z + c[1]; o[2] = R[6] * x + R[7] * y + R[8] * z + c[2]; return o; },
    _giro(o, d) { const c = Math.cos(d * RAD), s = Math.sin(d * RAD); o[0] = c; o[1] = 0; o[2] = -s; o[3] = 0; o[4] = 1; o[5] = 0; o[6] = s; o[7] = 0; o[8] = c; return o; },
    // hueso h: gira R alrededor de su articulación en reposo j, que ahora está en p (todo en metros de la figura); de ahí, al mundo
    _hueso(h, R, j, p) {
      const F = Gente.F, Q = this.q, i = this.fila + h * 12, s = F.s * this.kE, an = this.ancho, t0 = p[0] - R[0] * j[0] - R[1] * j[1] - R[2] * j[2], t1 = p[1] - R[3] * j[0] - R[4] * j[1] - R[5] * j[2], t2 = p[2] - R[6] * j[0] - R[7] * j[1] - R[8] * j[2];
      const a = -F.sa * s * an, b = -F.ca * s, c = F.ca * s * an, d = -F.sa * s;
      for (let k = 0; k < 3; k++) { Q[i + k] = a * R[k] + b * R[6 + k]; Q[i + 4 + k] = s * R[3 + k]; Q[i + 8 + k] = c * R[k] + d * R[6 + k]; }
      Q[i + 3] = a * t0 + b * t2 + F.x; Q[i + 7] = s * t1 + F.y; Q[i + 11] = c * t0 + d * t2 + F.z;
    },
    _huesos(B, ap, o) {
      const R = this._R, A = this._A, g = this._g, P = this._s, a = this._a, b = this._b, c = this._c, e = this._d, G = Gente; let baja = o.baja;
      if (baja) { let m = 0; for (let l = 0; l < 2; l++) m = Math.max(m, B.lm * Math.cos(o.cad[l] * RAD) + B.le * Math.cos((o.cad[l] - o.rod[l]) * RAD)); baja = Math.min(0, m - B.lm - B.le); }
      const yb = o.bote + baja;
      // pelvis y piernas
      this._giro(g, o.torP); a[0] = 0; a[1] = B.cin[1] + yb; a[2] = B.cin[2]; this._hueso(0, g, B.cin, a);
      for (let l = 0; l < 2; l++) {
        const L = B.l[l], s = l ? -1 : 1, d = G._dir(this._d1, o.cad[l], 3, s); this._ap(b, g, L.k, B.cin, a);
        this._por(R, g, this._base(A, d[0], d[1], d[2])); this._porT(P, R, L.Rm); this._hueso(6 + l * 6, P, L.k, b); this._ap(c, P, L.r, L.k, b);
        const f = o.cad[l] - o.rod[l]; G._dir(d, f, 2, s); this._por(R, g, this._base(A, d[0], d[1], d[2])); this._porT(P, R, L.Re); this._hueso(7 + l * 6, P, L.r, c); this._ap(e, P, L.t, L.r, c);
        const t = (f - o.pie[l]) * RAD, C = Math.cos(t), S = Math.sin(t); A[0] = 1; A[1] = A[2] = A[3] = A[6] = 0; A[4] = C; A[5] = -S; A[7] = S; A[8] = C; this._por(P, g, A); this._hueso(8 + l * 6, P, L.t, e);
      }
      // tronco, inclinado desde la cintura y girado con el pecho
      this._giro(g, o.torC); { const t = -o.tr * RAD, C = Math.cos(t), S = Math.sin(t); A[0] = 1; A[1] = A[2] = A[3] = A[6] = 0; A[4] = C; A[5] = -S; A[7] = S; A[8] = C; }
      this._por(P, g, A); a[1] += 0.004 * o.resp; this._hueso(1, P, B.cin, a); const T = this._T || (this._T = M9()); T.set(P);
      for (let l = 0; l < 2; l++) {
        const L = B.l[l], s = l ? -1 : 1, d = G._dir(this._d1, o.hom[l] - o.tr, o.abd[l] + 3, s), f = G._dir(this._d2, o.hom[l] - o.tr + o.codo[l], o.abd[l] * 0.8 + 1, s), w = Math.max(o.nuca, o.protege);
        if (w > 0) {   // manos en la nuca o junto a la cabeza: los mismos puntos que en las cápsulas
          const n = o.nuca >= o.protege, h = L.h, p = n ? [0.31 * s, 1.60, -0.06] : [0.24 * s, 1.47, -0.2], r = n ? [0.10 * s, 1.60, 0.07] : [0.12 * s, 1.66, -0.1];
          const k = i => p[i] - h[i], v = i => r[i] - p[i], k0 = Math.hypot(k(0), k(1), k(2)), v0 = Math.hypot(v(0), v(1), v(2)); for (let i = 0; i < 3; i++) { d[i] = mezcla(d[i], k(i) / k0, w); f[i] = mezcla(f[i], v(i) / v0, w); }
        }
        this._ap(b, T, L.h, B.cin, a); this._por(R, g, this._base(A, d[0], d[1], d[2])); this._porT(P, R, L.Rb); this._hueso(3 + l * 6, P, L.h, b); this._ap(c, P, L.c, L.h, b);
        this._por(R, g, this._base(A, f[0], f[1], f[2])); this._porT(P, R, L.Ra); this._hueso(4 + l * 6, P, L.c, c); this._ap(e, P, L.m, L.c, c); this._hueso(5 + l * 6, P, L.m, e);
      }
      // cabeza: cabeceo, ladeo y mirada, con la talla de los niños
      this._ap(b, T, B.cu, B.cin, a); const C = Math.cos(o.hp * RAD), S = Math.sin(o.hp * RAD), c2 = Math.cos(o.ht * RAD), s2 = Math.sin(o.ht * RAD), k = ap.nino ? 1.2 : 1;
      A[0] = c2 * k; A[1] = s2 * C * k; A[2] = -s2 * S * k; A[3] = -s2 * k; A[4] = c2 * C * k; A[5] = -c2 * S * k; A[6] = 0; A[7] = S * k; A[8] = C * k;
      this._por(P, this._giro(g, o.hy + o.torC * 0.4), A); this._hueso(2, P, B.cu, b);
    },
    _d1: [0, 0, 0], _d2: [0, 0, 0],

    // ---- quién es cada cual: cuerpo y prendas según su aspecto, sin gastar azar -------------------------------------------------------
    // ropa de noche: telas oscuras, nada tan claro como Vega y, en algunas personas, la cremallera o la suela con la luz de su barrio
    _noche(ap, s, barrio) {
      const n = (s * 11.7) % 1, luz = (Neon.BARRIOS[barrio] || Neon.BARRIOS.lonja)[(s * 23.1) % 1 < 0.6 ? 0 : 1], baja = (k, c, h, w, tope) => { const o = ap[k] || (ap[k] = new THREE.Color()); o.copy(c); if (w) o.lerp(Gente.col(h), w); const l = o.r * 0.3 + o.g * 0.59 + o.b * 0.11; if (l > tope) o.multiplyScalar(tope / l); };
      baja('cArriba', ap.arriba, '#1a2230', n < 0.6 ? 0.66 : 0, 0.26); baja('cAbajo', ap.abajo, '#10151f', n < 0.75 ? 0.6 : 0.2, 0.2); baja('cAcento', ap.acento, '#1a2230', n < 0.6 ? 0.25 : 0, 0.3);
      ap.led = n < 0.42 && !ap.gafas ? Gente.col(luz) : null; ap.ledSuela = (s * 5.3) % 1 < 0.28 ? Gente.col(luz) : null;
    },
    elige(ap, s, barrio) {
      this._noche(ap, s, barrio);
      const p = ap.peinado, m = ap.nino ? 'N' : ap.ropa === 'falda' ? 'M' : ap.barba || p === 'calvo' && !ap.nino ? 'H' : p === 'moño' || p === 'coleta' || p === 'melena' ? 'M' : (s * 7.31) % 1 < 0.5 ? 'M' : 'H';
      const l = [], pe = p === 'calvo' && m === 'M' || p === 'calvo' && ap.nino ? 'corto' : p, abr = ap.ropa === 'abrigo', rem = ap.remangado, c = (s * 3.77) % 1;
      if (abr) l.push('abrigo', 'pantalonA'); else { l.push(rem || ap.ropa === 'falda' && c < 0.5 ? 'camisa' : ap.ropa === 'sudadera' || ap.ropa === 'falda' ? 'sudadera' : 'chaqueta'); if (l[0] === 'camisa') l.push('antebrazo'); if (ap.ropa === 'falda') l.push('falda', ap.nino ? 'pantalon' : 'piernas'); else l.push('pantalon'); }
      l.push('zapato', 'manos', 'cabeza', pe); if (ap.barba) l.push('barba'); if (ap.gafas) l.push('gafas'); if (ap.mochila) l.push('mochila'); if (ap.bolso) l.push('bolso');
      ap.modelo = m; ap.prendas = l; ap.ancho = ap.nino ? 1 : (m === 'M' ? 0.90 : 0.95) + (ap.hom - 0.165) / 0.035 * 0.09; ap.kE = 1; return ap;
    },
    _color(ap) {     // el cuarto valor es la rugosidad; más de 1, brilla
      const Q = this.q, S = this.casilla, i0 = this.fila + COL * 4, C = h => Gente.col(h), pon = (k, c, r) => { const i = i0 + S[k] * 4; Q[i] = c.r; Q[i + 1] = c.g; Q[i + 2] = c.b; Q[i + 3] = r; }, il = ap === Gente.ilda;
      pon('piel', ap.piel, 0.66); pon('pelo', ap.pelo, 0.5); pon('arriba', ap.cArriba || ap.arriba, il ? 0.38 : 0.82); pon('abajo', ap.cAbajo || ap.abajo, 0.85); pon('zapato', ap.zapato, il ? 0.35 : 0.6); pon('acento', ap.cAcento || ap.acento, 0.8); pon('gorro', ap.gorro || ap.acento, 0.95);
      pon('suela', ap.ledSuela || C(ap.cArriba ? '#8E8A84' : '#C9C2B4'), ap.ledSuela ? 2 : 0.8); pon('blanco', ap.blanco, 0.2); pon('ojos', ap.ojos, 0.1); pon('cejas', ap.cejas, 0.8); pon('oscuro', C('#15181C'), 0.25); pon('metal', ap.led || ap.gafas || C('#A89468'), ap.led ? 2 : 0.3); pon('mochila', ap.mochila || ap.acento, 0.7); pon('bolso', ap.bolso || C('#8A5A34'), 0.55); pon('cinto', ap.cinto || C('#4A2E20'), 0.55);
      const i = this.fila + ESP * 4; Q[i] = ap.labio.r; Q[i + 1] = ap.labio.g; Q[i + 2] = ap.labio.b; Q[i + 3] = il || ap === Gente.tano ? 1 : 0;
    },
    pon(ap, o, nivel, holo) {
      if (this.nq >= MAXQ || !ap.prendas) return; const B = this.bases[ap.modelo]; this.fila = this.nq * ANQ * 4; this.ancho = ap.ancho; this.kE = ap.kE;
      this._huesos(B, ap, o); this._color(ap);
      const T = holo ? this.holo : this.malla; for (const k of ap.prendas) this._trozos(T, B.piezas[k], nivel);
      if (o.walkie && ap.walkie) this._trozos(T, B.piezas.emisora, nivel); if (o.movil) this._trozos(T, B.piezas.movil, nivel);
      if (nivel < 2 && !holo) for (const k of ap.prendas) this._trozos(this.sombra, B.piezas[k], 2);
      this.nq++;
    },
    _trozos(m, p, nivel) { const r = p && p[nivel]; if (!r) return; const g = m.geometry, a = m.userData.a.array; for (let i = 0; i < r[1] && g.instanceCount < m.userData.max; i++) { const j = g.instanceCount++ * 2; a[j] = r[0] + i; a[j + 1] = this.nq; } },
    empiezaCuadro() { this.nq = 0; for (const m of [this.malla, this.sombra, this.holo]) m.geometry.instanceCount = 0; },
    acaba() { for (const m of [this.malla, this.sombra, this.holo]) { const n = m.geometry.instanceCount, a = m.userData.a; m.visible = n > 0; if (n) { a.updateRange.count = n * 2; a.needsUpdate = true; } } if (this.nq) this.tQ.needsUpdate = true; },
  };

  // ---- se engancha a Gente sin tocar sus posturas
  const G = Gente, emp = G.empieza, vis = G.viste, fig = G.figura, lej = G._lejos, cua = G.cuadro, tip = G._tipos, pose = G._posePeaton, tri = G.triangulos;
  G._tipos = function () {
    tip.call(this);
    Object.assign(this.ilda, { modelo: 'I', prendas: ['abrigo', 'pantalonA', 'zapato', 'manos', 'cabeza', 'moño', 'gafas'], ancho: 1, kE: 1 });
    Object.assign(this.tano, { modelo: 'T', prendas: ['camisa', 'antebrazo', 'pantalon', 'zapato', 'manos', 'cabeza', 'gorro', 'barba', 'cinto'], ancho: 1, kE: 1.8 / 1.86 });
  };
  G.empieza = function () { emp.call(this); try { O.carga(); } catch (x) { console.error('Gente: no se han podido cargar los modelos', x); } };
  G.viste = function (ap, s, barrio) { vis.call(this, ap, s, barrio); return O.elige(ap, s, barrio); };
  G._posePeaton = function (q, o, t, red) { const r = pose.call(this, q, o, t, red); o.movil = q.parado === 'movil' && !q.sentado && (q.est === 'parado' || q.v === 0 && q.est !== 'huye' && q.est !== 'agacha' && q.est !== 'levanta'); return r; };
  G.figura = function (ap, o, M, D, nivel) {
    if (!O.activo) return fig.call(this, ap, o, M, D, nivel);
    if (Opciones.movimientoReducido) o.resp = 0; const F = this.F, C = Camara, d = Math.hypot(F.x - C.x, F.y + 1 - C.y, F.z - C.z), alta = Dibujo.calidad === 'alta';
    O.pon(ap, o, nivel === 'm' ? 2 : nivel === 'n' ? (d < 14 ? 0 : 1) : d < (alta ? 6 : 3) ? 0 : 1, M === this.b.holo);
  };
  G._lejos = function (ap, o, M) { if (!O.activo) return lej.call(this, ap, o, M); O.pon(ap, o, 3, false); };
  G.cuadro = function (dt) { const v = O.activo; if (O.malla) O.empiezaCuadro(); cua.call(this, dt); if (O.malla) O.acaba(); O.puesto = v; };
  G.triangulos = function () { return tri.call(this) + (O.malla ? (O.malla.geometry.instanceCount + O.holo.geometry.instanceCount) * TRI : 0); };
  return O;
})();
