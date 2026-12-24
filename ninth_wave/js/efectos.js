// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · agua y luz: la cinta de la ola, gotas, anillos, géiser, perlas, haz del objetivo y sombra de contacto.
'use strict';
const PERFIL_OLA = [[-1, 0.5], [-0.8, 0.16], [-0.5, 0], [-0.15, -0.04], [0.2, 0.04], [0.5, 0.28], [0.75, 0.72], [0.92, 1.12], [1, 1.2]];
const GLSL_AGUA = GLSL_COMUN + `
vec3 agua(vec3 n,vec3 V,float alto,float k){
  vec3 base=mix(vec3(.008,.30,.32),vec3(.036,.640,.52),alto);
  vec3 r=reflect(V,n); r.y=abs(r.y); float f=pow(1.-abs(dot(V,n)),3.), c=max(0.,dot(V,uSol));
  return base*(uAmbC*1.1+uSolColor*(.28+.3*max(0.,dot(n,uLuz))))+cielo(normalize(r))*(.1+.5*f)+uHalo*(.35*pow(c,3.)+.12)*k+base*.62;
}`;

// Estela del arma (H5.2, DISENO-H5-2 §3.4): cinta de 24 tramos entre la base y la punta (el filo de marea de Bajamar llega hasta el
// alcance) durante 0,12 s; turquesa en Bajamar y gris con chispa roja en la Uña. Con movimiento reducido, 0,06 s. Una llamada.
const Estela = {
  N: 24, S: 4, n: 0, malla: null, h: null,       // S: tramos entre dos fotogramas, para que el arco salga curvo
  COLOR: { bajamar: 0x2ad8c8, una: 0x9aa6ad, palamar: 0x3fc9b4, tanido: 0xc8a060, farola: 0xd89a4a, sargazo: 0x5fae5c },
  empieza(E) {
    const N = (this.N - 1) * this.S + 1, g = new THREE.BufferGeometry(), ix = []; this.pos = new THREE.BufferAttribute(new Float32Array(N * 2 * 3), 3); this.al = new THREE.BufferAttribute(new Float32Array(N * 6), 3);      // cuánto queda, lado × ancho y ancho: sin el ancho, los tramos en cuña salían a rayas
    this.pos.setUsage(THREE.DynamicDrawUsage); this.al.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < N - 1; i++) { const q = i * 2; ix.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    g.setAttribute('position', this.pos); g.setAttribute('aA', this.al); g.setIndex(ix); this.h = new Float32Array(this.N * 7);
    this.u = { uC: { value: new THREE.Color() } };
    this.malla = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'attribute vec3 aA; varying vec3 vA; void main(){ vA=aA; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
      fragmentShader: 'uniform vec3 uC; varying vec3 vA; void main(){ float l=clamp(vA.y/max(vA.z,1e-4),0.,1.), e=clamp(vA.x,0.,1.), a=l*e; gl_FragColor=vec4(uC*(a*a*.8+pow(l+1e-4,14.)*e*1.6),1.); }' }));
    this.malla.frustumCulled = false; this.malla.visible = false; this.malla.renderOrder = 5; E.add(this.malla);
  },
  limpia() { this.n = 0; if (this.malla) this.malla.visible = false; },
  cuadro(t) {
    if (!this.malla) return; const V = Vera, a = V.armaMano, vive = Opciones.movimientoReducido ? 0.06 : 0.17, h = this.h, N = this.N;
    const golpea = a && a !== 'sargazo' && V.gesto.startsWith('golpe') && V.tGesto < 0.45;
    // el primer fotograma del golpe el arma aún no está en la mano, y tras un salto de sitio la cinta empieza de nuevo
    if (this.n) { const o = (this.n - 1) * 7; if (Math.hypot(V.base.x - h[o], V.base.y - h[o + 1], V.base.z - h[o + 2]) > 6) this.n = 0; }
    if (golpea && V.hoja > 0.05) { if (this.n === N) { h.copyWithin(0, 7); this.n--; } const o = this.n++ * 7; h[o] = V.base.x; h[o + 1] = V.base.y; h[o + 2] = V.base.z; h[o + 3] = V.punta.x; h[o + 4] = V.punta.y; h[o + 5] = V.punta.z; h[o + 6] = t; }
    let k = 0; while (k < this.n && t - h[k * 7 + 6] > vive) k++; if (k) { h.copyWithin(0, k * 7, this.n * 7); this.n -= k; }
    if (this.n < 2) { this.malla.visible = false; return; }
    const P = this.pos.array, A = this.al.array; this.u.uC.value.set(this.COLOR[a] || 0x2ad8c8);
    const S = this.S, T = (this.n - 1) * S;
    for (let i = 0; i <= T; i++) {
      const k1 = Math.min(this.n - 2, Math.floor(i / S)), u = i / S - k1, o1 = k1 * 7, o0 = Math.max(0, k1 - 1) * 7, o2 = o1 + 7, o3 = Math.min(this.n - 1, k1 + 2) * 7, u2 = u * u, u3 = u2 * u;
      const a0 = (-u3 + 2 * u2 - u) / 2, a1 = (3 * u3 - 5 * u2 + 2) / 2, a2 = (-3 * u3 + 4 * u2 + u) / 2, a3 = (u3 - u2) / 2, e = limita(1 - (t - mezcla(h[o1 + 6], h[o2 + 6], u)) / vive, 0, 1);
      for (let c = 0; c < 6; c++) P[i * 6 + c] = h[o0 + c] * a0 + h[o1 + c] * a1 + h[o2 + c] * a2 + h[o3 + c] * a3;
      A[i * 6] = A[i * 6 + 3] = e;
    }
    for (let i = 0; i <= T; i++) { const a = Math.max(0, i - 1) * 6, b = Math.min(T, i + 1) * 6, L = k => Math.max(1e-3, Math.hypot(P[b + k] - P[a + k], P[b + k + 1] - P[a + k + 1], P[b + k + 2] - P[a + k + 2])), w0 = L(0), w1 = L(3); A[i * 6 + 1] = 0; A[i * 6 + 2] = w0; A[i * 6 + 4] = A[i * 6 + 5] = w1; }
    this.malla.geometry.setDrawRange(0, T * 6); this.pos.needsUpdate = this.al.needsUpdate = true; this.malla.visible = true;
  },
};

// Cinta de agua que sigue el recorrido de Vera
class Cinta {
  constructor() {
    const M = this.M = 84, C = this.C = PERFIL_OLA.length, nv = M * C, ix = [];
    this.pos = new THREE.BufferAttribute(new Float32Array(nv * 3), 3); this.nor = new THREE.BufferAttribute(new Float32Array(nv * 3), 3); this.dat = new THREE.BufferAttribute(new Float32Array(nv * 4), 4);
    for (const a of [this.pos, this.nor, this.dat]) a.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < M - 1; i++) for (let k = 0; k < C - 1; k++) { const q = i * C + k; ix.push(q, q + C, q + 1, q + 1, q + C, q + C + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', this.pos); g.setAttribute('normal', this.nor); g.setAttribute('aD', this.dat); g.setIndex(ix);
    this.malla = new THREE.Mesh(g, Efectos.mCinta); this.malla.frustumCulled = false; this.malla.visible = false; this.malla.renderOrder = 4;
    // historial: posición, dirección, lateral, instante
    this.H = 160; this.h = new Float32Array(this.H * 11); this.n = 0; this.s = 0; this.abierta = false; this.delante = 0; this.cresta = 1; this.vida = 1.2; this.oro = 0; this.brillo = 0; this.esc = 1;
  }
  empieza(esc = 1, moto = false) { this.moto = moto; this.tMoto = 0; this.esc = esc; this.n = 0; this.s = 0; this.abierta = true; this.delante = 0; this.cresta = this.cr = 1; this.brillo = 0; this.malla.visible = true; }
  apunta(t) {
    const W = Vera.W, h = this.h, a = this.moto ? Math.atan2(Jugador.v.y,Math.max(1,Math.abs(Moto.vel))) : Ola.a, r = Jugador.rumbo, c = Math.cos(a), dx = Math.sin(r) * c, dy = Math.sin(a), dz = -Math.cos(r) * c, lx = Math.cos(r), lz = Math.sin(r);
    if (this.n) { const o = (this.n - 1) * 11, d = Math.hypot(W.x - h[o], W.y - h[o + 1], W.z - h[o + 2]); if (d < 0.45) return; this.s += d; }
    if (this.n === this.H) { h.copyWithin(0, 11); this.n--; }
    const o = this.n++ * 11, al = this.moto ? 0 : limita(Ola.giroLado * 0.22, -0.5, 0.5); h[o] = W.x; h[o + 1] = W.y; h[o + 2] = W.z; h[o + 3] = dx; h[o + 4] = dy; h[o + 5] = dz; h[o + 6] = lx * Math.cos(al); h[o + 7] = -Math.sin(al); h[o + 8] = lz * Math.cos(al); h[o + 9] = t; h[o + 10] = this.s;
  }
  cuadro(t, dt) {
    if (!this.malla.visible) return;
    const j = Jugador, P = this.pos.array, D = this.dat.array, N = this.nor.array, C = this.C, h = this.h, G = this.esc, DEL = 3.4 * (1 + (G - 1) * 0.55);
    if (this.moto && (j.modo !== 'moto' || (this.tMoto+=dt)>.35)) this.abierta = false;
    if (this.abierta) { this.apunta(t); this.delante = Math.min(1, this.delante + dt * 5); const q = Ola.giroLado < -0.25 ? -1 : Ola.giroLado > 0.25 ? 1 : this.cresta; this.cresta = q; }
    else this.delante = Math.max(0, this.delante - dt * 4);
    this.cr = haciaValor(this.cr === undefined ? 1 : this.cr, this.cresta, dt * 5); this.brillo = Math.max(0, this.brillo - dt * 3.2);
    if (!this.n) return;
    const W = Vera.W, u = (this.n - 1) * 11, vive = this.vida * (j.racha >= 4 ? 1.33 : 1);
    if (!this.abierta && t - h[u + 9] > vive) { this.malla.visible = false; return; }
    let fila = 0;
    const pon = (x, y, z, dx, dy, dz, lx, ly, lz, ancho, alfa, s, muere) => {
      // normal de la cinta
      const ux = ly * dz - lz * dy, uy = lz * dx - lx * dz, uz = lx * dy - ly * dx;
      for (let k = 0; k < C; k++) {
        const p = PERFIL_OLA[k], q = (fila * C + k), v = p[0] * this.cr * G, al = G > 1 ? (Math.pow(Math.abs(p[0]), 2.2) * 1.5 + p[1] * 0.25) * G * 0.95 * Math.min(1.25, ancho) : p[1] * Math.min(1.25, ancho) * (Math.abs(this.cr) * 0.8 + 0.2);
        P[q * 3] = x + lx * v * 2.15 * ancho + ux * al; P[q * 3 + 1] = y + ly * v * 2.15 * ancho + uy * al - 0.06 - muere * 1; P[q * 3 + 2] = z + lz * v * 2.15 * ancho + uz * al;
        D[q * 4] = p[0]; D[q * 4 + 1] = s; D[q * 4 + 2] = alfa; D[q * 4 + 3] = muere;
      }
      fila++;
    };
    // delante: prolonga la curva
    const A = this.abierta && !this.moto ? Ola.a : Math.asin(limita(h[u + 4], -1, 1)), r = Math.atan2(h[u + 3], -h[u + 5]), x0 = this.abierta ? W.x : h[u], y0 = this.abierta ? W.y : h[u + 1], z0 = this.abierta ? W.z : h[u + 2], lx = h[u + 6], ly = h[u + 7], lz = h[u + 8], R = 1 / 26, n = 14;
    const s0 = this.s + Math.hypot(x0 - h[u], y0 - h[u + 1], z0 - h[u + 2]);
    if (this.delante > 0.02) for (let i = 0; i < n; i++) {
      const s = DEL * this.delante * Math.sin((1 - i / n) * PI / 2), a1 = A + s * R, d = (Math.sin(a1) - Math.sin(A)) / R, e = (Math.cos(A) - Math.cos(a1)) / R;
      const c = Math.cos(a1); pon(x0 + Math.sin(r) * d, y0 + e, z0 - Math.cos(r) * d, Math.sin(r) * c, Math.sin(a1), -Math.cos(r) * c, lx, ly, lz, Math.sqrt(Math.max(0.0, 1 - Math.pow(s / (DEL * this.delante), 2) * 0.995)), 1 - 0.35 * s / DEL, s0 + s, 0);
    }
    for (let i = this.n - 1; i >= 0 && fila < this.M; i--) { const o = i * 11, e = (t - h[o + 9]) / vive, at = s0 - h[o + 10]; if (e > 1) break; pon(h[o], h[o + 1], h[o + 2], h[o + 3], h[o + 4], h[o + 5], h[o + 6], h[o + 7], h[o + 8], 1 + at * 0.008, 1 - e * e, h[o + 10], Math.max(0, e - 0.3) / 0.7); }
    const filas = fila; if (filas < 2) { this.malla.geometry.setDrawRange(0, 0); return; }
    // normales suaves por diferencias
    for (let i = 0; i < filas; i++) for (let k = 0; k < C; k++) {
      const a = (Math.max(0, i - 1) * C + k) * 3, b = (Math.min(filas - 1, i + 1) * C + k) * 3, c = (i * C + Math.max(0, k - 1)) * 3, d = (i * C + Math.min(C - 1, k + 1)) * 3, q = (i * C + k) * 3;
      const ax = P[b] - P[a], ay = P[b + 1] - P[a + 1], az = P[b + 2] - P[a + 2], bx = P[d] - P[c], by = P[d + 1] - P[c + 1], bz = P[d + 2] - P[c + 2]; let x = ay * bz - az * by, y = az * bx - ax * bz, z = ax * by - ay * bx; const m = Math.hypot(x, y, z) || 1; N[q] = x / m; N[q + 1] = y / m; N[q + 2] = z / m;
    }
    this.malla.geometry.setDrawRange(0, (filas - 1) * (C - 1) * 6); this.pos.needsUpdate = this.nor.needsUpdate = this.dat.needsUpdate = true;
  }
}

const Efectos = {
  vivas: 0, destello: 0, t: 0, MAX: 4000, haz: 0,
  empieza() {
    const E = Dibujo.escena, ext = { derivatives: true }; this.r = azar(77); Estela.empieza(E);
    this.uO = Object.assign({ uOro: { value: 0 }, uBri: { value: 0 } }, U);
    this.mCinta = new THREE.ShaderMaterial({ uniforms: this.uO, side: THREE.DoubleSide, transparent: true, depthWrite: false, extensions: ext,
      vertexShader: 'attribute vec4 aD; varying vec4 vD; varying vec3 vP,vN; void main(){ vP=position; vN=normal; vD=aD; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
      fragmentShader: GLSL_AGUA + `
varying vec4 vD; varying vec3 vP,vN; uniform float uOro,uBri;
void main(){
  vec3 v=vP-uCam; float D=length(v); vec3 V=v/D, n=normalize(vN); if(dot(n,V)>0.) n=-n;
  float u=vD.x, s=vD.y, m=vD.w;
  vec3 r1=texture2D(uRuido,vec2(s*.035+uT*.55,u*.22)).rgb, r2=texture2D(uRuido,vec2(s*.11+uT*1.5,u*.5+.3)).rgb;
  n=normalize(n+vec3(r1.g-.5,r2.g-.5,r1.b-.5)*.55);
  float alto=smoothstep(-.3,1.,u);
  vec3 c=agua(n,V,alto,1.); float a=mix(.46,.78,alto*alto);
  // hilos que corren hacia atrás
  float q=u*3.4+(r1.r-.5)*1.5, w=fwidth(q)+.02, h=1.-smoothstep(.045,.045+w,abs(fract(q)-.5)); h*=smoothstep(.35,.6,r2.r+.12); c=mix(c,vec3(.39,.91,.77)*(.55+uAmbC*.8+uSolColor*.28),h*.75); a=max(a,h*.62);
  // espuma: borde roto por ruido
  vec3 r3=texture2D(uRuido,vec2(s*.23+uT*1.9,u*.9+.1)).rgb; float bo=(r2.r-.5)*.75+(r3.g-.5)*.6;
  float fo=max(smoothstep(.70,.80,u+bo*.9),smoothstep(-.86,-.95,u-bo*.45)); fo=max(fo,smoothstep(.70,.78,r1.r*.45+r2.b*.35+r3.r*.3+m*.3)*.6);
  float sc=.85+.5*r3.b; vec3 ce=vec3(.66,1.,.92)*(uAmbC*1.05+uSolColor*(.42+.5*max(0.,dot(n,uLuz)))+uHalo*.16+vec3(.10,.17,.16))*sc; ce=mix(ce,uHalo*vec3(2.2,1.9,1.5),uOro*smoothstep(.7,1.,u)); c=mix(c,ce,fo); a=mix(a,.93,fo);
  // la Marea es turquesa a cualquier hora: se lleva el tono hacia el turquesa conservando la luz (con cielo violeta salía lavanda)
  float lu=dot(c,vec3(.2126,.7152,.0722)); c=mix(c,vec3(.06,.80,.70)*min(lu,1.1)*1.3,.9*(1.-fo*.4));
  c+=uHalo*uBri*smoothstep(.3,1.,u)*2.2;
  float roto=smoothstep(m*1.15-.12,m*1.15+.14,r1.r*.55+r2.r*.5); a*=vD.z*mix(1.,roto,step(.001,m))*smoothstep(2.2,7.,D);
  gl_FragColor=vec4(conNiebla(c,vP),a);
}` });
    this.cintas = [new Cinta(), new Cinta(), new Cinta()]; this.ci = 0; for (const c of this.cintas) E.add(c.malla);

    // gotas
    const g = new THREE.BufferGeometry(), n = this.MAX; this.P = new Float32Array(n * 3); this.V = new Float32Array(n * 3); this.D = new Float32Array(n * 4); this.X = new Float32Array(n * 3);   // X: vida total, gravedad, roce
    this.aP = new THREE.BufferAttribute(this.P, 3); this.aD = new THREE.BufferAttribute(this.D, 4); this.aP.setUsage(THREE.DynamicDrawUsage); this.aD.setUsage(THREE.DynamicDrawUsage); g.setAttribute('position', this.aP); g.setAttribute('aD', this.aD);   // D: tamaño, vida 0-1, color, opacidad
    this.uG = Object.assign({ uAlto: { value: 720 }, uEstela: { value: new THREE.Color() } }, U);
    this.gotas = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.uG, transparent: true, depthWrite: false,
      vertexShader: 'attribute vec4 aD; varying vec4 vD; varying vec3 vP; uniform float uAlto; void main(){ vP=position; vD=aD; vec4 p=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_PointSize=max(1.2,aD.x*uAlto*projectionMatrix[1][1]/max(.2,-p.z)); float m=aD.x*uAlto*projectionMatrix[1][1]/max(.2,-p.z); vD.w*=min(1.,m/1.2)*smoothstep(.5,1.6,-p.z); }',
      fragmentShader: GLSL_COMUN + `varying vec4 vD; varying vec3 vP; uniform vec3 uEstela;
void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; vec3 V=normalize(vP-uCam); float k=max(0.,dot(V,uSol)), a=vD.w*vD.y; vec3 c;
  if(vD.z<.5){ c=vec3(.9,1.,.96)*(uAmbC*.9+uSolColor*.34)+uHalo*(.15+1.3*pow(k,6.)); a*=1.-r*r; }        // agua
  else if(vD.z<1.5){ c=uHalo*vec3(2.6,2.2,1.7); a*=1.-r; }                                                // gota dorada
  else if(vD.z<2.5){ c=vec3(.75,.95,.92)*(uAmbC+uSolColor*.3)+uHalo*.5*pow(k,4.); a*=(1.-r)*.22; }         // vapor
  else if(vD.z<3.5){ c=vec3(.10,1.9,1.45); a*=1.-r; }                                                     // marea
  else if(vD.z>4.5){ c=uEstela*1.35; a*=1.-r; }                                                          // estela comprada de la Galerna
  else { c=mix(uAmbS,uAmbC,.6)+uSolColor*.2; c*=vec3(.8,.68,.58); a*=(1.-r)*.2; }                          // polvo
  gl_FragColor=vec4(conNiebla(c,vP),a); }` })); this.gotas.frustumCulled = false; this.gotas.renderOrder = 6; E.add(this.gotas);
    EstelaMoto.empieza(E, this.uG.uEstela); CuadroMoto.empieza(E);

    // motas de luz alrededor de la cámara: dan profundidad y velocidad
    const mo = new THREE.BufferGeometry(), mp = new Float32Array(420 * 3), r = this.r; for (let i = 0; i < mp.length; i++) mp[i] = r(); mo.setAttribute('position', new THREE.BufferAttribute(mp, 3));
    this.motas = new THREE.Points(mo, new THREE.ShaderMaterial({ uniforms: this.uG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: 'uniform vec3 uCam; uniform float uT,uAlto; varying float vA; varying vec3 vP; void main(){ vec3 L=vec3(46.,30.,46.); vec3 p=position*L+vec3(sin(uT*.3+position.y*20.),uT*.25,cos(uT*.23+position.x*20.)); p=uCam+mod(p-uCam,L)-L*.5; vP=p; vec4 q=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*q; float d=-q.z; gl_PointSize=clamp(.035*uAlto*projectionMatrix[1][1]/max(.4,d),1.2,7.); vA=smoothstep(1.,4.,d)*smoothstep(23.,12.,d); }',
      fragmentShader: GLSL_COMUN + 'varying float vA; varying vec3 vP; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); if(r>1.) discard; float k=max(0.,dot(normalize(vP-uCam),uSol)); gl_FragColor=vec4(uHalo*(.12+.9*pow(k,5.))*(1.-r)*vA,1.); }' })); this.motas.frustumCulled = false; this.motas.renderOrder = 5; E.add(this.motas);

    // anillos: una malla plana por aro, en reserva
    const an = (n) => { const q = new THREE.InstancedBufferGeometry(), p = [], ix = []; for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU; for (const k of [0, 1]) p.push(Math.cos(a), Math.sin(a), k); } for (let i = 0; i < 64; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } q.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); q.setIndex(ix); for (const [k, l] of [['iP', 4], ['iN', 4], ['iC', 4], ['iF', 4]]) q.setAttribute(k, new THREE.InstancedBufferAttribute(new Float32Array(n * l), l)); q.instanceCount = 0; return q; };
    // iF: forma (0 aro de siempre · 1 dientes de sierra, el aviso rojo · 2 arco con marcas, la escora · 3 liso sin ruido, el aviso blanco), llenado 0-1 y alto de los dientes
    this.gA = an(48); this.anillos = Array.from({ length: 12 }, () => ({ t: 9, dura: 0.3 })); this.iA = 0;
    const mA = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, transparent: true, depthWrite: false, vertexShader: `attribute vec4 iP,iN,iC,iF; varying vec4 vC,vF; varying float vK; varying vec3 vP; varying vec2 vQ;
void main(){ vec3 w=iN.xyz, u=normalize(abs(w.y)<.9?cross(vec3(0.,1.,0.),w):cross(vec3(1.,0.,0.),w)), v=cross(w,u); float g=iN.w*(position.z-.5);
  if(iF.x>.5&&iF.x<1.5) g+=position.z*iF.z*fract(atan(position.y,position.x)*2.546479);   // 16 dientes de sierra en el borde de fuera
  if(iF.x>3.5){ float an=atan(position.y,position.x); g+=1./(abs(cos(an))+abs(sin(an)))-1.; }   // 4: rombo (la fijada)
  float r=iP.w*(1.+g); vP=iP.xyz+(u*position.x+v*position.y)*r; vK=position.z; vC=iC; vF=iF; vQ=position.xy; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
      fragmentShader: GLSL_COMUN + `varying vec4 vC,vF; varying float vK; varying vec3 vP; varying vec2 vQ; void main(){ float k=1.-abs(vK*2.-1.), a=vC.a;
  if(vF.x<.5){ float n=texture2D(uRuido,vQ*.35+uT*.12).r; a*=k*smoothstep(.3,.55,n+k*.25); }
  else if(vF.x<1.5||vF.x>2.5) a*=smoothstep(0.,.35,k);
  else { float q=fract(atan(vQ.x,vQ.y)*.159155+1.); if(fract(q*10.)<.07) discard; a*=smoothstep(0.,.3,k)*(q<vF.y?1.:.3); }   // arco de escora: diez marcas, lleno hasta vF.y
  gl_FragColor=vec4(conNiebla(vC.rgb,vP),a*smoothstep(1.,5.,length(vP-uCam))); }` });
    this.mAn = new THREE.Mesh(this.gA, mA); this.mAn.frustumCulled = false; this.mAn.renderOrder = 5; E.add(this.mAn);

    // géiser: columna de agua
    const co = new THREE.CylinderGeometry(1, 1, 1, 28, 14, true); co.translate(0, 0.5, 0);
    this.uC = Object.assign({ uPie: { value: new THREE.Vector3() }, uAltoC: { value: 1 }, uK: { value: 0 } }, U);
    this.columna = new THREE.Mesh(co, new THREE.ShaderMaterial({ uniforms: this.uC, side: THREE.DoubleSide, transparent: true, depthWrite: false, vertexShader: `uniform vec3 uPie; uniform float uAltoC,uK,uT; varying vec3 vP,vN; varying vec2 vQ;
void main(){ float y=position.y, r=1.35*(.62+.38*smoothstep(0.,.14,y)-.25*y+.9*pow(y,7.))*(.75+.35*uK)*(1.+.07*sin(y*uAltoC*.9-uT*16.+position.x*3.)); vP=uPie+vec3(position.x*r,y*uAltoC,position.z*r); vN=normalize(vec3(position.x,.1,position.z)); vQ=vec2(atan(position.x,position.z)/6.2832,y*uAltoC); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
      fragmentShader: GLSL_AGUA + `varying vec3 vP,vN; varying vec2 vQ; uniform float uK,uAltoC; uniform vec3 uPie,uVera;
void main(){ vec3 v=vP-uCam; float D=length(v); vec3 V=v/D,n=normalize(vN); if(dot(n,V)>0.) n=-n; vec2 q=vec2(vQ.x*3.,vQ.y*.045-uT*1.6); vec3 r=texture2D(uRuido,q).rgb, r2=texture2D(uRuido,q*vec2(2.,2.6)+.4).rgb; n=normalize(n+(r-.5)*.8); float y=vQ.y/uAltoC, e=pow(1.-abs(dot(V,n)),2.);
 float fo=smoothstep(.6,.73,r.r*.7+r2.r*.42+.45*pow(y,5.)+e*.25); vec3 c=mix(agua(n,V,.3+.7*y,1.),vec3(.55,1.,.9)*(uAmbC*1.1+uSolColor*.34+uHalo*.06+.06),fo); float a=mix(.42,.8,fo)*smoothstep(1.,.9,y+.25*(r2.r-.5))*smoothstep(0.,.35,uK)*smoothstep(uK<.5?.2:0.,1.,r.r+uK);
 a*=mix(.3,1.,e); vec3 s=uVera-uCam; float h=dot(v,s)/dot(s,s); if(h>.03&&h<1.05) a*=mix(.12,1.,smoothstep(1.2,2.6,length(v-s*h)));     // tubo: transparente en el centro y con hueco donde está Vera
 gl_FragColor=vec4(conNiebla(c,vP),a*smoothstep(2.,5.,D)*smoothstep(2.5,6.,length(uPie.xz-uCam.xz))); }` })); this.columna.frustumCulled = false; this.columna.visible = false; this.columna.renderOrder = 3; E.add(this.columna); this.tC = 9;

    // perlas y sombra de contacto
    const pe = new THREE.InstancedMesh(new THREE.SphereGeometry(0.42, 16, 10), new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'varying vec3 vP,vN; attribute float iPerla; varying float vPerla; void main(){ vec4 p=instanceMatrix*vec4(position,1.); vP=p.xyz; vN=normal; vPerla=iPerla; gl_Position=projectionMatrix*viewMatrix*p; }',
      fragmentShader: GLSL_COMUN + 'varying vec3 vP,vN; varying float vPerla; void main(){ vec3 V=normalize(vP-uCam),n=normalize(vN),r=reflect(V,n); r.y=abs(r.y); float f=pow(1.-max(0.,-dot(V,n)),2.); vec3 c=vec3(.42,.95,.84)*(uAmbC+uSolColor*.4+.30)+cielo(normalize(r))*(.12+.5*f)+mix(vec3(1.,.6,.5),vec3(.3,1.,.8),.5+.5*sin(n.y*6.+n.x*4.))*f*.5+vPerla*vec3(.3,1.,.85); gl_FragColor=vec4(mix(conNiebla(c,vP),c,.6*uAgua*uNeon),1.); }' }), 96); pe.geometry.setAttribute('iPerla', new THREE.InstancedBufferAttribute(new Float32Array(96), 1)); pe.frustumCulled = false; this.perlas = pe; E.add(pe);
    this.halo = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(96 * 3), 3)), new THREE.ShaderMaterial({ uniforms: this.uG, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'uniform float uAlto; varying vec3 vP; varying float vK,vC; void main(){ vP=position; vec4 q=viewMatrix*vec4(position,1.); gl_Position=projectionMatrix*q; vK=1.-smoothstep(110.,190.,-q.z); vC=1.-smoothstep(14.,40.,-q.z); gl_PointSize=clamp(4.6*uAlto*projectionMatrix[1][1]/-q.z,5.,420.); }', fragmentShader: GLSL_COMUN + 'varying vec3 vP; varying float vK,vC; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=length(q); float s=pow(max(0.,1.-r),3.)*(.30+.25*vC)+vC*(.5*pow(max(0.,1.-abs(q.x)*14.),2.)*pow(max(0.,1.-abs(q.y)),3.)+.5*pow(max(0.,1.-abs(q.y)*14.),2.)*pow(max(0.,1.-abs(q.x)),3.)); gl_FragColor=vec4(mix(vec3(.10,.95,.80),vec3(.5,1.,.88),vC)*s*(.75+.25*sin(uT*3.+vP.x))*vK,1.); }' })); this.halo.frustumCulled = false; this.halo.renderOrder = 6; E.add(this.halo);
    const so = new THREE.PlaneGeometry(1, 1); so.rotateX(-PI / 2);
    this.contacto = new THREE.Mesh(so, new THREE.ShaderMaterial({ uniforms: { uA: { value: 0 } }, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4, vertexShader: 'varying vec2 vQ; void main(){ vQ=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 vQ; uniform float uA; void main(){ gl_FragColor=vec4(.012,.016,.04,uA*smoothstep(1.,.1,length(vQ))); }' })); this.contacto.renderOrder = 1; E.add(this.contacto);

    // haz del objetivo
    const hz = new THREE.CylinderGeometry(1, 1, 1, 20, 1, true); hz.translate(0, 0.5, 0);
    this.uH = Object.assign({ uPie: { value: new THREE.Vector3() }, uA: { value: 0 }, uR: { value: 2 } }, U);
    this.mHaz = new THREE.Mesh(hz, new THREE.ShaderMaterial({ uniforms: this.uH, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'uniform vec3 uPie; uniform float uR; varying vec3 vP,vN; varying float vY; void main(){ vP=uPie+vec3(position.x*uR,position.y*420.,position.z*uR); vN=vec3(position.x,0.,position.z); vY=position.y; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }', fragmentShader: GLSL_COMUN + 'varying vec3 vP,vN; varying float vY; uniform float uA; void main(){ vec3 V=normalize(vP-uCam); float k=abs(dot(normalize(V.xz),normalize(vN.xz))); gl_FragColor=vec4(vec3(.06,.75,.56)*pow(k,2.5)*uA*(1.-vY)*(.7+.3*sin(vY*90.-uT*5.)),1.); }' })); this.mHaz.frustumCulled = false; this.mHaz.renderOrder = 5; E.add(this.mHaz);

    Dibujo.extras = [EstelaMoto.malla, this.gotas, this.motas, this.mAn, this.columna, this.perlas, this.halo, this.contacto, this.mHaz, Vera.malla, Vera.tela].concat(this.cintas.map(c => c.malla));
    Maquinas.empieza(); Colosos.empieza(); Lugares.empieza(); this._oye();
  },
  _oye() {
    const j = Jugador, W = Vera.W, cu = Eventos.cuando.bind(Eventos);
    cu('moto-derrape', () => {
      if (Moto.acuatica) return;
      for (let i=0;i<16;i++) this.pon(j.p.x-.7*Math.sin(j.rumbo),j.p.y+.1,j.p.z+.7*Math.cos(j.rumbo),
        4*this.r()-2,this.r()*2,4*this.r()-2,.35+this.r()*.45,.45,4,.65,-.3,3);
    });
    cu('moto-roza', () => {
      for (let i=0;i<12;i++) this.suelta(j.p.x+.65*Math.sin(j.rumbo),j.p.y+.4,j.p.z-.65*Math.cos(j.rumbo),3,3,.18);
    });
    cu('moto-tocada', () => {
      Camara.golpe(1.2);
      for (let i=0;i<40;i++) this.suelta(j.p.x+.65*Math.sin(j.rumbo),j.p.y+.5,j.p.z-.65*Math.cos(j.rumbo),4,6,.3);
    });
    cu('ola', () => { this.ci = (this.ci + 1) % 3; this.cintas[this.ci].empieza(); for (let i = 0; i < 60; i++) this.suelta(W.x, W.y + 0.2, W.z, 0, 4, 0.35); });
    cu('moto-ola', () => { this.ci = (this.ci + 1) % 3; this.cintas[this.ci].empieza(.75,true); });
    cu('olaCierra', () => { this.cintas[this.ci].abierta = false; });
    // Rompiente: la misma cinta, cinco veces más ancha y con las dos alas levantadas
    cu('rompiente', () => { this.ci = (this.ci + 1) % 3; this.cintas[this.ci].empieza(4.6); this.cintas[this.ci].brillo = 1; if (!Opciones.movimientoReducido) this.destello = 0.16; Camara.golpe(1.6); this.anillo(W.x, W.y + 1, W.z, j.v.x || 1, 0.2, j.v.z, 2, 17, 0.6, 3); this.anillo(W.x, W.y, W.z, 0, 1, 0, 1, 14, 0.6, 0); for (let i = 0; i < 420; i++) this.suelta(W.x, W.y + 0.4, W.z, i % 3 ? 0 : 3, 22, 1, 16); });
    cu('rompienteFin', () => { this.cintas[this.ci].abierta = false; for (let i = 0; i < 160; i++) this.suelta(W.x, W.y + 0.4, W.z, i % 3 ? 0 : 1, 12, 1, 8); });
    cu('limpia', () => { this.cintas[this.ci].brillo = 1; if (!Opciones.movimientoReducido) this.destello = 0.05; this.anillo(W.x, W.y + 0.8, W.z, j.v.x, j.v.y, j.v.z, 0.8, 4.6, 0.4, 1); for (let i = 0; i < 90; i++) this.suelta(W.x, W.y + 0.3, W.z, i % 4 ? 1 : 0, 6, 0.5); });
    cu('geiser', () => { const y = Mundo.alturaBajo(j.p.x, j.p.z, j.p.y); this.tC = 0; this.uC.uPie.value.set(j.p.x, Math.max(y, j.p.y - 26), j.p.z); this.altoC = 8; this.anillo(j.p.x, j.p.y, j.p.z, 0, 1, 0, 0.6, 6.5, 0.5, 0); for (let i = 0; i < 260; i++) this.suelta(j.p.x, j.p.y, j.p.z, i % 5 ? 0 : 1, 7, 1, 30); for (let i = 0; i < 14; i++) this.suelta(j.p.x, j.p.y, j.p.z, 2, 4, 1.8, 6); });
    cu('aterriza', (q, g) => { const n = Math.min(40, g * 1.6); for (let i = 0; i < n; i++) { const a = this.r() * TAU, v = 1.5 + this.r() * g * 0.16; this.pon(j.p.x + Math.cos(a) * 0.3, j.p.y + 0.1, j.p.z + Math.sin(a) * 0.3, Math.cos(a) * v, 0.4 + this.r(), Math.sin(a) * v, 0.35 + this.r() * 0.5, 0.7 + this.r() * 0.6, j.agua ? 0 : 4, 0.8, -0.3, 3); } if (g > 18) Camara.golpe(Math.min(1, g / 45)); });
    cu('roce', (q, x, z) => { for (let i = 0; i < 26; i++) this.pon(x, j.p.y + 0.4 + this.r() * 1.2, z, j.v.x * 0.5 + (this.r() - 0.5) * 6, j.v.y * 0.5 + (this.r() - 0.5) * 6, j.v.z * 0.5 + (this.r() - 0.5) * 6, 0.02 + this.r() * 0.04, 0.5, 0, 0.9, 9, 0.6); });
    // Golpe de mar: lámina de gotas a lo largo del arco
    cu('golpeMar', (j) => { const a = j.rumbo, M = CFG.saltoOla.golpeMar; for (let i = -3; i <= 3; i++) { const b = a + i * 20 * RAD, x = j.p.x + Math.sin(b) * (M.delante + 3), z = j.p.z - Math.cos(b) * (M.delante + 3); gotas(x, j.p.y, z, 10, 9, 0, Math.sin(b) * 6, 4, -Math.cos(b) * 6); } });
    // Desplome: columna de agua de 3 m
    cu('desplomeOnda', j => { gotas(j.p.x, j.p.y, j.p.z, 26, 4, 0, 0, 9, 0); });
    cu('olaPared', () => { this.anillo(j.p.x, j.p.y + 0.5, j.p.z, 0, 1, 0, 0.4, 2.6, 0.3, 0); for (let i = 0; i < 70; i++) this.suelta(j.p.x, j.p.y, j.p.z, 0, 4, 0.5); });
    cu('remonta', () => { for (let i = 0; i < 8; i++) this.suelta(j.p.x, j.p.y, j.p.z, 4, 1.5, 0.5); });
    cu('bruma', () => { for (let i = 0; i < 30; i++) this.suelta(j.p.x, j.p.y + 1, j.p.z, i % 3 ? 2 : 0, 3, 0.9); });
    cu('perla', q => { this.anillo(q.x, q.y, q.z, Camara.fx, Camara.fy, Camara.fz, 0.5, 4, 0.5, 3); for (let i = 0; i < 70; i++) this.pon(q.x, q.y, q.z, (this.r() - 0.5) * 9, (this.r() - 0.3) * 9, (this.r() - 0.5) * 9, 0.03 + this.r() * 0.05, 0.5 + this.r() * 0.5, 3, 1, 3, 1.6); });
    cu('aro', (a, dentro) => { if (dentro) {
      // se abre en el plano del aro. Los del guion y los de la misión 7 no traen dirección: miran al este
      const li = a.nx !== undefined, nx = li ? a.nx : 1, ny = li ? a.ny : 0, nz = li ? a.nz : 0, h = Math.hypot(nx, nz), tumbado = h < 1e-3, ux = tumbado ? 1 : nz / h, uz = tumbado ? 0 : -nx / h, vx = ny * uz, vy = nz * ux - nx * uz, vz = -ny * ux, y = li ? a.yv : a.y;
      this.anillo(a.x, y, a.z, nx, ny, nz, 6, 10, 0.5, 1); for (let i = 0; i < 40; i++) { const t = this.r() * TAU, c = Math.cos(t) * 6, s = Math.sin(t) * 6; this.pon(a.x + ux * c + vx * s, y + vy * s, a.z + uz * c + vz * s, j.v.x * 0.4, j.v.y * 0.4, li ? j.v.z * 0.4 : 0, 0.04 + this.r() * 0.05, 0.7, 1, 1, 3, 1); } } });
    // ---- combate
    const gotas = (x, y, z, n, f, c, vx = 0, vy = 0, vz = 0) => { const r = this.r; for (let i = 0; i < n; i++) { const a = r() * TAU, b = r() * 2 - 1, h = Math.sqrt(1 - b * b), v = f * (0.3 + r() * 0.7); this.pon(x, y, z, vx + Math.cos(a) * h * v, vy + b * v, vz + Math.sin(a) * h * v, 0.015 + r() * r() * 0.07, 0.35 + r() * 0.55, c, 1, 12, 1); } }, vapor = (x, y, z, n, f) => { const r = this.r; for (let i = 0; i < n; i++) this.pon(x, y, z, (r() - 0.5) * f, (r() - 0.2) * f, (r() - 0.5) * f, 0.5 + r() * 0.8, 0.5 + r() * 0.5, 2, 1, -0.6, 2.5); };
    cu('desvio', e => {
      const dx = e.p.x - j.p.x, dz = e.p.z - j.p.z, m = Math.hypot(dx, dz) || 1;
      const x = j.p.x + dx / m, y = j.p.y + 1.24, z = j.p.z + dz / m;
      gotas(x, y, z, Opciones.movimientoReducido ? 14 : 38, 11, 1, 0, 3, 0);
      if (!Opciones.movimientoReducido) {
        gotas(x, y, z, 18, 7, 3, dx / m * 6, 1, dz / m * 6);
        this.destello = 0.055; Camara.golpe(0.48);
      }
    });
    cu('zozobra', e => {
      gotas(e.p.x, e.p.y + Enemigos.alto(e), e.p.z, Opciones.movimientoReducido ? 12 : 46, 9, 1, 0, 5, 0);
    });
    cu('remateImpacto', (e, s) => {
      if (Opciones.movimientoReducido) return;
      const x = e.p.x, y = e.p.y + Enemigos.alto(e), z = e.p.z;
      const k = s.posicion === 'pared' ? -9 : 6, alto = s.posicion === 'aire' ? 10 : 4;
      for (const lado of [-1,1]) {
        gotas(x,y,z,s.ultima ? 64 : 36,10,1,s.fx*k + s.fz*lado*7,alto,s.fz*k - s.fx*lado*7);
        gotas(x,y,z,42,8,0,s.fx*k,alto*.6,s.fz*k);
      }
    });
    cu('ultimoGolpe', e => {
      if (!Opciones.movimientoReducido) gotas(e.p.x, e.p.y + Enemigos.alto(e), e.p.z, 52, 8, 1, 0, 7, 0);
    });
    cu('impacto', (e, f, x, y, z) => {
      gotas(x, y, z, 18 + f * 48, 7 + f * 8, 0, j.v.x * 0.2, 2, j.v.z * 0.2); gotas(x, y, z, 20 * f, 12, 1); vapor(x, y, z, 2 + f * 3, 4);
      Camara.golpe(0.12 + f * 0.46); if (f > 0.7 && !Opciones.movimientoReducido) this.destello = Math.max(this.destello, 0.03);
    });
    cu('chorro', (q, x, y, z, dx, dy, dz) => {
      if (q !== Jugador) return;  // la torre también avisa al entrar en un chorro ascendente
      const S = CFG.surtidor, mano = Vera.mano, nada = q.modo === 'nado';
      // La mano se mueve al nadar. En superficie la espuma tiene que asomar por encima del mar.
      if (Math.hypot(mano.x-x,mano.y-y,mano.z-z)<2) {
        x = mano.x; y = mano.y; z = mano.z;
      }
      if (nada && !Nado.buceando(q)) y = Math.max(y, CFG.mar.nivel+.16);
      const n = Opciones.movimientoReducido ? 22 : 42, alcance = nada ? S.agua : S.alcance;
      // probador 22-12 (d): visto desde detrás, el chorro se iba por la línea de la vista y Vega lo tapaba. Ahora sale de la muñeca un
      // poco hacia fuera (a la derecha de la cámara), con gotas más grandes y unas más lentas que dibujan el arco
      const hx = Math.cos(Camara.giro), hz = Math.sin(Camara.giro), fu = Camara.primera ? 0 : .12;
      for (let i=0;i<n;i++) {
        const k = i/(n-1), v = S.vel*(i%2 ? 1-.46*k : .3+.25*k), r = .55*k;
        this.pon(x+hx*fu*k,y,z+hz*fu*k,dx*v+(this.r()-.5)*r+hx*1.5,dy*v+(this.r()-.5)*r+.8,dz*v+(this.r()-.5)*r+hz*1.5,
          .24-.1*k,alcance/S.vel*(i%2 ? 1 : 1.6),i%3 ? 3 : 0,1,i%2 ? 1.2 : 6,0);
      }
    });
    cu('chorroDa', e => gotas(e.p.x, e.p.y + Enemigos.alto(e), e.p.z, 6, 5, 0));
    cu('escudo', (e, x, y, z) => { gotas(x, y, z, 24, 9, 1); });
    cu('rompe', (e, op) => { if (op?.silencio) { vapor(e.p.x, e.p.y + Enemigos.alto(e), e.p.z, 5, 3); return; } const y = e.p.y + Enemigos.alto(e), k = e.tipo === 'ancla' ? 1.7 : 1; gotas(e.p.x, y, e.p.z, 120 * k, 15, 0, e.gx * 0.4, 3, e.gz * 0.4); gotas(e.p.x, y, e.p.z, 40 * k, 7, 3); vapor(e.p.x, y, e.p.z, 12 * k, 8); });
    cu('ondazo', (q, R2) => { const y = Mundo.alturaBajo(j.p.x, j.p.z, j.p.y + 0.5); for (let i = 0; i < 170; i++) { const a = this.r() * TAU, v = R2 * (1.2 + this.r()); this.pon(j.p.x + Math.cos(a), Math.max(y + 0.1, j.p.y), j.p.z + Math.sin(a), Math.cos(a) * v, 3 + this.r() * 6, Math.sin(a) * v, 0.03 + this.r() * 0.08, 0.6 + this.r() * 0.5, 0, 1, 14, 1); } Camara.golpe(1); });
    cu('temblor', (e, f) => { const y = e.p.y + 0.15; for (let i = 0; i < 46 * f; i++) { const a = this.r() * TAU, v = 6 + this.r() * 9; this.pon(e.p.x + Math.cos(a) * 1.4, y, e.p.z + Math.sin(a) * 1.4, Math.cos(a) * v, 0.6 + this.r() * 1.5, Math.sin(a) * v, 0.5 + this.r() * 0.7, 0.6 + this.r() * 0.5, 4, 1, -0.2, 3); } if (e.dist < 30) Camara.golpe(f); });
    cu('remolino', (q, w) => { for (let i = 0; i < 150; i++) { const a = this.r() * TAU, d = w.r * Math.sqrt(this.r()), v = 8 + this.r() * 7; this.pon(w.x + Math.cos(a) * d, w.y - 1 + this.r() * 2.4, w.z + Math.sin(a) * d, -Math.sin(a) * v - Math.cos(a) * d * 1.1, 1 + this.r() * 4, Math.cos(a) * v - Math.sin(a) * d * 1.1, 0.02 + this.r() * 0.06, 0.6 + this.r() * 0.5, i % 2 ? 0 : 3, 1, 1.5, 0.4); } });
    cu('gato', (x, y, z, nuevo) => { for (let i = 0; i < (nuevo ? 34 : 16); i++) { const a = this.r() * TAU; this.pon(x + Math.cos(a) * 0.25, y + 0.3 + this.r() * 0.3, z + Math.sin(a) * 0.25, Math.cos(a) * 0.5, 0.9 + this.r() * 1.3, Math.sin(a) * 0.5, 0.02 + this.r() * 0.03, 0.7 + this.r() * 0.6, i % 3 ? 0 : 3, 1, 4, 1.5); } });
    cu('barrida', q => { for (let i = 0; i < 60; i++) { const a = this.r() * TAU, v = 5 + this.r() * 6; this.pon(q.p.x + Math.cos(a) * 0.6, q.p.y + 0.1 + this.r() * 0.3, q.p.z + Math.sin(a) * 0.6, Math.cos(a) * v, 1 + this.r() * 2, Math.sin(a) * v, 0.02 + this.r() * 0.05, 0.35 + this.r() * 0.3, i % 3 ? 0 : 3, 1, 4, 1.5); } });
    cu('desliza', q => { const h = Math.hypot(q.v.x, q.v.z) || 1, x = q.v.x / h, z = q.v.z / h; for (let i = 0; i < 46; i++) this.pon(q.p.x + (this.r() - 0.5) * 0.8, q.p.y + 0.05 + this.r() * 0.3, q.p.z + (this.r() - 0.5) * 0.8, x * 6 * this.r() + (this.r() - 0.5) * 5, 1 + this.r() * 2.5, z * 6 * this.r() + (this.r() - 0.5) * 5, 0.02 + this.r() * 0.04, 0.35 + this.r() * 0.3, i % 3 ? 0 : 3, 1, 4, 1.5); });
    cu('esquiva', (q, x, z) => { for (let i = 0; i < 70; i++) this.pon(j.p.x + (this.r() - 0.5), j.p.y + 0.2 + this.r() * 1.4, j.p.z + (this.r() - 0.5), -x * 9 * this.r() + (this.r() - 0.5) * 4, this.r() * 2, -z * 9 * this.r() + (this.r() - 0.5) * 4, 0.02 + this.r() * 0.05, 0.4 + this.r() * 0.3, i % 3 ? 0 : 3, 1, 4, 1.5); });
    cu('justa', () => { gotas(j.p.x, j.p.y + 1, j.p.z, 60, 12, 3); if (!Opciones.movimientoReducido) this.destello = 0.06; });
    cu('golpe', (q, i) => { const a = j.rumbo, x = j.p.x + Math.sin(a) * 1.1, z = j.p.z - Math.cos(a) * 1.1, y = j.p.y + 1.15; for (let k = 0; k < 18; k++) this.suelta(x, y, z, 0, 5, 0.3); });
    cu('lanza', () => { for (let i = 0; i < 50; i++) this.suelta(j.p.x, j.p.y + 0.6, j.p.z, i % 4 ? 0 : 3, 5, 0.4); });
    cu('herida', () => { Camara.golpe(1.2); gotas(j.p.x, j.p.y + 1, j.p.z, 40, 8, 0); });
    cu('dispara', e => gotas(e.p.x, e.p.y, e.p.z, 12, 4, 1));
    cu('balaFin', b => gotas(b.x, b.y, b.z, 14, 6, b.nuestra ? 3 : 1)); cu('choca', e => { gotas(e.p.x, e.p.y, e.p.z, 40, 10, 1); vapor(e.p.x, e.p.y, e.p.z, 6, 5); });
    cu('nace', e => { if (!e.quieto) { vapor(e.p.x, e.p.y + Enemigos.alto(e), e.p.z, 8, 6); } });
    cu('retira', e => vapor(e.p.x, e.p.y + Enemigos.alto(e), e.p.z, 14, 7));
    cu('enciende', a => { this.anillo(a.x, a.y + 0.3, a.z, 0, 1, 0, 1, 26, 1.3, 3); this.anillo(a.x, a.y + 2.7, a.z, 0, 1, 0, 0.4, 9, 0.8, 0); gotas(a.x, a.y + 2.7, a.z, 160, 12, 3, 0, 6, 0); Dibujo.espanta(a.x, a.y + 3, a.z); });
    cu('frenazo', () => Camara.golpe(1.5)); cu('freno', () => Camara.golpe(1));
    cu('bandada', (x, y, z) => Dibujo.espanta(x, y, z));
    cu('logro', () => { for (let i = 0; i < 140; i++) this.suelta(j.p.x, j.p.y + 1, j.p.z, i % 2 ? 1 : 3, 9, 1.1, 8); this.anillo(j.p.x, j.p.y + 0.2, j.p.z, 0, 1, 0, 1, 12, 0.9, 3); });
  },
  limpia() { Estela.limpia(); EstelaMoto.limpia(); if (!this.cintas) return; Maquinas.limpia(); Colosos.limpia(); this.vivas = 0; this.tC = 9; this.haz = 0; for (const c of this.cintas) { c.n = 0; c.abierta = false; c.malla.visible = false; } for (const a of this.anillos) a.t = 9; },
  // una gota. Sustituye a la más vieja si no caben
  pon(x, y, z, vx, vy, vz, tam, vida, color, opaca, grav = 9, roce = 0.6) {
    const tope = this.MAX * (Dibujo.calidad === 'baja' ? 0.4 : 1); let i = this.vivas; if (i >= tope) i = (this._k = ((this._k || 0) + 1) % tope); else this.vivas++;
    const a = i * 3, b = i * 4; this.P[a] = x; this.P[a + 1] = y; this.P[a + 2] = z; this.V[a] = vx; this.V[a + 1] = vy; this.V[a + 2] = vz; this.D[b] = tam; this.D[b + 1] = 1; this.D[b + 2] = color; this.D[b + 3] = opaca; this.X[a] = vida; this.X[a + 1] = grav; this.X[a + 2] = roce;
  },
  suelta(x, y, z, color, f, vida, arriba = 0) {
    const r = this.r, v = Jugador.v, k = 0.55; let a, b, c; do { a = r() * 2 - 1; b = r() * 2 - 1; c = r() * 2 - 1; } while (a * a + b * b + c * c > 1);
    const va = color === 2 || color === 4; this.pon(x + a * 0.5, y + b * 0.4, z + c * 0.5, v.x * k + a * f, v.y * k + b * f + arriba * r(), v.z * k + c * f, va ? 0.5 + r() * 0.9 : 0.012 + r() * r() * 0.055, vida * (0.6 + r() * 0.8), color, va ? 0.8 : 0.95, va ? -0.4 : 9, va ? 2.2 : 0.7);
  },
  // la máquina de los puntos de rango: la fijada o la más cercana a menos de 25 m (con escora, volcada o con rango)
  _escorada() {
    const f = Combos.fijada, p = Jugador.p; if (f && f.vivo && !f.quieto) return f; let m = null, d0 = CFG.camaraCombate.entra;
    for (const e of Enemigos.lista) { if (!e.vivo || e.quieto || !(e.escora > 0.5 || e.zozobra > 0 || e.rango > 1)) continue; const d = Math.hypot(e.p.x - p.x, e.p.y - p.y, e.p.z - p.z); if (d < d0) { d0 = d; m = e; } }
    return m;
  },
  anillo(x, y, z, nx, ny, nz, r0, r1, dura, color) { const m = Math.hypot(nx, ny, nz) || 1; Object.assign(this.anillos[this.iA = (this.iA + 1) % 12], { t: 0, dura, x, y, z, nx: nx / m, ny: ny / m, nz: nz / m, r0, r1, color }); },

  // con la simulación: mueve gotas y las hace nacer
  fotograma(dt, dtReal) {
    Estela.cuadro(Juego.t);
    if (!this.cintas) return;
    Vera.anima(dt, dtReal); this.t += dt; if (dt > 0) { Maquinas.fotograma(dt * Defensa.escala); Colosos.fotograma(dt * Defensa.escala); } this.destello = Math.max(0, this.destello - dtReal * 0.4); if (dt <= 0) return;
    const j = Jugador, P = this.P, V = this.V, D = this.D, X = this.X, r = this.r, W = Vera.W;
    if (Defensa.escala < 1 && !Opciones.movimientoReducido && !Camara.primera && j.vel() > 2) {
      // Dos trazos cortos desde los hombros. Se quedan atrás al avanzar, sin emborronar la vista.
      const x = Math.cos(j.rumbo) * 0.27, z = Math.sin(j.rumbo) * 0.27;
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1;
        this.pon(W.x + x*s, W.y + 1.3, W.z + z*s, 0, 0, 0, 0.11, 0.22, 3, 0.58, 0);
      }
    }
    const es = Tiendas.puesto('estela'), tinta = es.id !== 'espuma';
    if (this.estela !== es.id) { this.estela = es.id; this.uG.uEstela.value.copy(lineal(es.colores.estela)); }
    EstelaMoto.fotograma(this.t, dt, tinta);
    if (j.modo === 'moto' && Moto.acuatica && !Moto.aire && Math.abs(Moto.vel)>4) {
      // salpicaduras finas, solo en los patines. La estela es una cinta (EstelaMoto)
      const fx = Math.sin(j.rumbo), fz = -Math.cos(j.rumbo), vel = Math.abs(Moto.vel);
      this.salpica = (this.salpica || 0)+dt*vel*(Opciones.movimientoReducido ? .6 : 2.4);
      while (this.salpica>=1) {
        this.salpica--;
        for (let s=-1;s<=1;s+=2) {
          const d = .7-r()*1.5, k = .6+r()*1.6;
          this.pon(W.x+d*fx-s*fz*.46,W.y+.06,W.z+d*fz+s*fx*.46,j.v.x*.45-s*fz*k,.5+r()*vel*.07,j.v.z*.45+s*fx*k,.013+r()*r()*.032,.36,tinta && r()<.5 ? 5 : 0,.9,11,1);
        }
      }
    } else if (j.modo === 'rompiente') {                            // dos cortinas de agua a los lados
      const rx = Math.cos(j.rumbo), rz = Math.sin(j.rumbo), fx = Math.sin(j.rumbo), fz = -Math.cos(j.rumbo); this.nac = (this.nac || 0) + dt * 620;
      while (this.nac > 1) { this.nac--; const c = r() < 0.5 ? -1 : 1, s = (r() - 0.3) * 16, o = c * (7.5 + r() * 2.6), h = 3.4 + r() * 3, k = 0.25 + r() * 0.4; this.pon(W.x + rx * o - fx * s, W.y + h, W.z + rz * o - fz * s, j.v.x * k + rx * c * (3 + r() * 8), 3 + r() * 9, j.v.z * k + rz * c * (3 + r() * 8), 0.03 + r() * r() * 0.16, 0.7 + r() * 0.8, r() < 0.14 ? 1 : r() < 0.3 ? 3 : 0, 0.95, 15, 0.5); }
      if (r() < dt * 80) this.pon(W.x - fx * 5 + (r() - 0.5) * 14, W.y + 0.5, W.z - fz * 5 + (r() - 0.5) * 14, j.v.x * 0.2, 2 + r() * 3, j.v.z * 0.2, 1.6 + r() * 2, 1.3, 2, 1, -0.3, 1.4);
    } else if (j.modo === 'ola' || j.modo === 'lanza' && Combate.conOla) {                                  // gotas de la cresta
      const c = this.cintas[this.ci], L = c.cr, rx = Math.cos(j.rumbo), rz = Math.sin(j.rumbo); this.nac = (this.nac || 0) + dt * 150 * Math.min(1.4, Ola.v / 30);
      while (this.nac > 1) { this.nac--; const cr = r() < 0.85 ? 1 : -1, s = (r() - 0.25) * 5, o = 2.45 * L * cr, h = cr > 0 ? 1.15 : 0.4, fx = Math.sin(j.rumbo), fz = -Math.cos(j.rumbo), k = 0.35 + r() * 0.35; this.pon(W.x + rx * o - fx * s, W.y + h + r() * 0.15 - Math.sin(Ola.a) * s, W.z + rz * o - fz * s, j.v.x * k + rx * L * cr * (1 + r() * 3), j.v.y * k + 1 + r() * 4, j.v.z * k + rz * L * cr * (1 + r() * 3), 0.01 + r() * r() * 0.045, 0.5 + r() * 0.6, r() < 0.2 ? 1 : 0, 0.95, 9, 0.6); }
      if (r() < dt * 26) this.pon(W.x, W.y + 0.2, W.z, j.v.x * 0.3 + (r() - 0.5) * 3, j.v.y * 0.3 + 1, j.v.z * 0.3 + (r() - 0.5) * 3, 0.8 + r() * 0.9, 0.9, 2, 0.8, -0.3, 2);
    } else if (j.modo === 'bruma' && r() < dt * 70) { const s = r() < 0.5 ? -1 : 1; this.pon(W.x + Math.cos(j.rumbo) * s * 0.85, W.y + 1, W.z + Math.sin(j.rumbo) * s * 0.85, j.v.x * 0.5, j.v.y * 0.5, j.v.z * 0.5, 0.2 + r() * 0.25, 0.7, 2, 1, -0.2, 2.5); }
    else if (j.modo === 'pared' && r() < dt * 60) this.pon(j.p.x - j.nx * 0.4, j.p.y + 0.1, j.p.z - j.nz * 0.4, j.nx * 2 + (r() - 0.5) * 2, j.vy * 0.2, j.nz * 2 + (r() - 0.5) * 2, 0.015 + r() * 0.04, 0.5, 0, 0.9, 9, 0.8);
    else if (j.modo === 'suelo' && j.agua && j.velH() > 2 && r() < dt * 50) this.pon(j.p.x, j.p.y + 0.05, j.p.z, (r() - 0.5) * 3 + j.v.x * 0.3, 2 + r() * 2, (r() - 0.5) * 3 + j.v.z * 0.3, 0.02 + r() * 0.04, 0.5, 0, 0.9);
    let n = this.vivas;
    for (let i = 0; i < n; i++) {
      const a = i * 3, b = i * 4; D[b + 1] -= dt / X[a];
      if (D[b + 1] <= 0) { n--; const c = n * 3, d = n * 4; for (let k = 0; k < 3; k++) { P[a + k] = P[c + k]; V[a + k] = V[c + k]; X[a + k] = X[c + k]; } for (let k = 0; k < 4; k++) D[b + k] = D[d + k]; i--; continue; }
      const f = Math.max(0, 1 - X[a + 2] * dt); V[a] *= f; V[a + 1] = V[a + 1] * f - X[a + 1] * dt; V[a + 2] *= f; P[a] += V[a] * dt; P[a + 1] += V[a + 1] * dt; P[a + 2] += V[a + 2] * dt; if (D[b + 2] === 2 || D[b + 2] === 4) D[b] += dt * 1.3;
    }
    this.vivas = n;
    for (const c of this.cintas) c.cuadro(this.t, dt);
    for (const a of this.anillos) a.t += dt;
    this.tC += dt;
    if (this.tC < 1.5) { this.altoC = Math.max(this.altoC, Math.min(44, j.p.y - this.uC.uPie.value.y + 0.5) * (j.v.y > 0 ? 1 : 0)); }
    const s = Misiones.sitio, d = s ? Math.hypot(s.x - j.p.x, s.z - j.p.z) : 0; this.vhaz = Entrada.usa('haz') ? 4 : Math.max(0, (this.vhaz || 0) - dt); this.haz = tiende(this.haz, s && Juego.estado === 'jugando' ? (this.vhaz > 0 ? 1.1 : Libre.carrera ? 0 : 0.34 * suave(d, 25, 90)) : 0, 0.3, dt);
  },
  cuadro() {
    Maquinas.cuadro(); Colosos.cuadro(); Lugares.cuadro(); const C = [[0.3, 1.1, 0.9], [2.4, 1.5, 0.7], [0.7, 0.9, 0.9], [0.2, 1.7, 1.3], [2.6, 0.55, 0.45], [3, 3, 2.8]];
    this.aP.needsUpdate = this.aD.needsUpdate = true; this.gotas.geometry.setDrawRange(0, this.vivas); this.gotas.visible = this.vivas > 0; this.uG.uAlto.value = Dibujo.H * 0.5;
    this.uO.uOro.value = tiende(this.uO.uOro.value, Jugador.racha >= 8 ? 1 : 0, 0.3, 1 / 60); this.uO.uBri.value = Math.max(this.cintas[0].brillo, this.cintas[1].brillo, this.cintas[2].brillo);
    // anillos y aros del guion
    const A = this.gA.attributes, P = A.iP.array, N = A.iN.array, K = A.iC.array, Fo = A.iF.array; let n = 0;
    const pon = (x, y, z, r, nx, ny, nz, g, c, a, f = 0, l = 1, dz = 0) => { const o = n++ * 4; P[o] = x; P[o + 1] = y; P[o + 2] = z; P[o + 3] = r; N[o] = nx; N[o + 1] = ny; N[o + 2] = nz; N[o + 3] = g; K[o] = c[0]; K[o + 1] = c[1]; K[o + 2] = c[2]; K[o + 3] = a; Fo[o] = f; Fo[o + 1] = l; Fo[o + 2] = dz; };
    if (Combos.surtidor) {
      const m = Vera.carrete, d = Vera.mano, x=d.x-m.x, y=d.y-m.y, z=d.z-m.z, h=Math.hypot(x,y,z);
      if (h>.001) pon(m.x,m.y,m.z,.125,x/h,y/h,z/h,.32,C[3],1,3);
    }
    for (const a of this.anillos) if (a.t < a.dura) { const k = a.t / a.dura, e = 1 - (1 - k) * (1 - k); pon(a.x, a.y, a.z, mezcla(a.r0, a.r1, e), a.nx, a.ny, a.nz, 0.5 * (1 - k * 0.6), C[a.color], (1 - k) * 0.9); }
    if (Misiones.aros) { let q = 0; for (const a of Misiones.aros) if (!a.hecho && q < 3 && n < 20) { q++; const R = a.R || 12 + Misiones.ayuda * 2; pon(a.x, a.y, a.z, R + (Opciones.movimientoReducido ? 0 : Math.sin(this.t * 3 + a.x) * 0.2), 1, 0, 0, 0.1, C[q === 1 ? 3 : 0], q === 1 ? 1 : 0.5); if (q === 1 && !Opciones.movimientoReducido) pon(a.x, a.y, a.z, R * (0.35 + 0.6 * (1 - this.t % 1)), 1, 0, 0, 0.04, C[1], 0.5 * (this.t % 1)); } }
    if (Libre.carrera) {                                     // los tres siguientes: el próximo, grueso y turquesa; los otros, finos y claros
      const l = Libre.carrera.aros, quieto = Opciones.movimientoReducido; for (let i = Libre.k, q = 0; i < l.length && q < 3 && n < 20; i++, q++) { const a = l[i]; pon(a.x, a.yv, a.z, a.R + (quieto ? 0 : Math.sin(this.t * 3 + a.x) * 0.2), a.nx, a.ny, a.nz, q ? 0.035 : 0.12, C[q ? 5 : 3], q ? 0.5 : 1); if (!q && !quieto) pon(a.x, a.yv, a.z, a.R * (0.35 + 0.6 * (1 - this.t % 1)), a.nx, a.ny, a.nz, 0.04, C[1], 0.5 * (this.t % 1)); }
    } else if (Libre.salida && n < 22) { const s2 = Libre.salida.sitio; pon(s2.x, s2.y + 0.15, s2.z, 5, 0, 1, 0, 0.07, C[1], 1); pon(s2.x, s2.y + 0.2, s2.z, 0.4 + 4.6 * limita(Libre.tCirculo / 0.6, 0, 1), 0, 1, 0, 0.1, C[1], 1); }
    for (const b of Jefe.brazos) if (b.estado === 'apunta' && n < 18) { pon(b.m.x, 0.35, b.m.z, 7.5, 0, 1, 0, 0.05, C[4], 0.95); pon(b.m.x, 0.4, b.m.z, 0.4 + 7.1 * b.aviso, 0, 1, 0, 0.14, C[b.aviso > 0.72 ? 5 : 4], 0.95); }
    let v = 0; for (const a of Guion.aros) if (!a.hecho && v < 4 && Jugador.p.x - a.x < 230) { v++; pon(a.x, a.y, a.z, 8 + Math.sin(this.t * 3 + a.x) * 0.15, 1, 0, 0, 0.09, C[3], 0.85 * suave(Jugador.p.x - a.x, 230, 150)); }
    // avisos (GDD-H5 §4.6): un anillo alrededor del ojo que se cierra justo en el impacto (el momento de la esquiva perfecta).
    // Blanco y liso, se puede cortar; rojo #E23D4B con dientes de sierra, no se puede cortar. Debajo, un aro fijo fino del tamaño final.
    // En el golpe al suelo del Ancla, además, el suelo que va a golpear; en el barrido, el arco de delante
    for (const e of Enemigos.lista) if (e.vivo && !e.ataque && e.tImp > 0 && n < 36) {
      const q = Math.min(1, e.tAn / e.tImp), s2 = Math.sin(e.rumbo), c2 = -Math.cos(e.rumbo), ad = e.tipo === 'boya' ? 0.75 : e.tipo === 'raya' ? 1.2 : 0.6, oy = e.p.y + (e.tipo === 'ancla' ? 2 : e.tipo === 'sirena' ? 1.6 : e.tipo === 'cizalla' ? 1.4 : 0), b = !!e.corta, ox = e.p.x + s2 * ad, oz = e.p.z + c2 * ad;
      pon(ox, oy, oz, 0.42 + (1 - q) * 2.1, Camara.fx, Camara.fy, Camara.fz, b ? 0.16 : 0.2, C[b ? 5 : 4], 1, b ? 3 : 1, 1, b ? 0 : 0.42);
      pon(ox, oy, oz, 0.42, Camara.fx, Camara.fy, Camara.fz, 0.12, C[b ? 5 : 4], 0.55, 3);
      if (e.tipo === 'ancla' && e.estado === 'avisa') { const R = e.barre ? e.C.barrido : e.C.golpe, k = Math.min(1, e.aviso); pon(e.p.x + (e.barre ? s2 * R * 0.5 : 0), e.p.y + 0.12, e.p.z + (e.barre ? c2 * R * 0.5 : 0), e.barre ? R * 0.5 : R, 0, 1, 0, 0.05, C[b ? 5 : 4], 0.9, b ? 3 : 1, 1, b ? 0 : 0.12); pon(e.p.x + (e.barre ? s2 * R * 0.5 : 0), e.p.y + 0.14, e.p.z + (e.barre ? c2 * R * 0.5 : 0), Math.max(0.3, (e.barre ? R * 0.5 : R) * k), 0, 1, 0, 0.16, C[b ? 5 : 4], 0.9, 3); }
    }
    if (Misiones.esperando && Misiones.sitio && !Libre.carrera && !Libre.patrulla && n < 23) { const s2 = Misiones.sitio; pon(s2.x, s2.y + 0.15, s2.z, 5, 0, 1, 0, 0.07, C[3], 1); pon(s2.x, s2.y + 0.2, s2.z, 0.4 + 4.6 * limita(Misiones.tCirculo / 0.6, 0, 1), 0, 1, 0, 0.1, C[3], 1); }
    // La escora se ve en el HUD. Se conservan el rombo y los puntos de rango.
    { const f = Combos.fijada; if (f && f.vivo && n < 42) { const C2 = Camara, y = f.p.y + Enemigos.alto(f) + f.C.radio * 0.6 + 0.9, k = Opciones.movimientoReducido ? 1 : 1 + 0.12 * Math.sin(Juego.t * TAU), t = Math.min(1, (Combos.tFija || 0) / 0.12); let ux = C2.x - f.p.x, uy = C2.y - y, uz = C2.z - f.p.z; const m = Math.hypot(ux, uy, uz) || 1;
      if (m > 4) pon(f.p.x, y, f.p.z, 0.36 * k, ux / m, uy / m, uz / m, 0.3, [0.02, 0.03, 0.05], 0.85 * t, 4); if (m > 4) pon(f.p.x, y, f.p.z, 0.3 * k, ux / m, uy / m, uz / m, 0.16, C[5], t, 4); } }   // rombo de la fijada (DISENO-AIRE §6.7)
    { const e = this._escorada(); if (e && n < 44 && !e.zozobra) {
      const y0 = e.p.y + (e.tipo === 'boya' ? -1.05 : e.tipo === 'raya' ? -.4 : .06);
      const pr = e.rango ? Math.min(5, Math.ceil(e.rango / 4)) : 0; for (let i = 0; i < pr && n < 48; i++) { const t = (i - (pr - 1) / 2) * 0.32; pon(e.p.x + Math.cos(e.rumbo) * t, y0 + 0.02, e.p.z + Math.sin(e.rumbo) * t, 0.09, 0, 1, 0, 1.6, C[5], 0.95, 3); } } }
    this.gA.instanceCount = n; this.mAn.visible = n > 0; A.iP.needsUpdate = A.iN.needsUpdate = A.iC.needsUpdate = A.iF.needsUpdate = true;
    // géiser
    const g = this.tC; this.columna.visible = g < 1.5; this.uC.uK.value = suave(g, 0, 0.12) * (1 - suave(g, 0.7, 1.5)); this.uC.uAltoC.value = Math.max(4, this.altoC || 4);
    // perlas: el halo se apaga entre 110 y 190 m y ya no se ven a más de 200 (z26). De lejos, de noche, parecían faros sueltos en el cielo (Raül)
    // la bola solo se dibuja a menos de 300 m: más lejos mide dos píxeles y basta el halo (recorte de triángulos, v20261223z14)
    let k = 0, nh = 0; const H = this.halo.geometry.attributes.position.array, M = this.perlas.instanceMatrix.array; for (const q of Ciudad.perlas) { if (q.cogida || nh >= 96) continue; const lejos = Math.hypot(q.x - Camara.x, q.y - Camara.y, q.z - Camara.z); if (lejos > 200) continue; const y = q.y + Math.sin(this.t * 1.8 + q.x) * 0.18; H[nh * 3] = q.x; H[nh * 3 + 1] = y; H[nh * 3 + 2] = q.z; nh++; const o = k * 16; M.fill(0, o, o + 16); M[o] = M[o + 5] = M[o + 10] = M[o + 15] = 1; this.perlas.geometry.attributes.iPerla.setX(k, q.fondo && Guardado.partida.encargos.includes('e4') ? 1 : 0); M[o + 12] = q.x; M[o + 13] = y; M[o + 14] = q.z; k++; }
    this.perlas.geometry.attributes.iPerla.needsUpdate = true; this.perlas.count = k; this.perlas.instanceMatrix.needsUpdate = true; this.halo.geometry.setDrawRange(0, nh); this.halo.geometry.attributes.position.needsUpdate = true;
    // sombra de contacto: siempre debajo, para saber dónde se cae
    const W = Vera.W, b = Mundo.alturaBajo(Jugador.p.x, Jugador.p.z, Jugador.p.y + 0.1), h = Math.max(0, W.y - b), t = 1.1 + Math.min(3.2, h * 0.05); this.contacto.position.set(W.x, b + 0.04, W.z); this.contacto.scale.set(t, 1, t); this.contacto.updateMatrixWorld(); this.contacto.material.uniforms.uA.value = 0.62 * (1 - suave(h, 2, 90) * 0.72);
    const s = Misiones.sitio; this.mHaz.visible = this.haz > 0.01 && !!s; if (s) { this.uH.uPie.value.set(s.x, s.y, s.z); this.uH.uA.value = this.haz; this.uH.uR.value = Math.max(1.6, Math.hypot(s.x - Camara.x, s.z - Camara.z) * 0.012); }
  },
};
