// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · la gente de Marabrava (docs/DISENO-NPC.md): peatones, Ilda y Tano hechos de cápsulas, con la luz de tres tonos,
// el contorno de 2 px y la niebla de Vega. Aquí el aspecto, las posturas (andar, respirar, mirar a Vega, gestos al hablar, huir y
// agacharse) y el dibujo por niveles; dónde está y qué hace cada peatón, en vida.js. Solo dibujo: la simulación no lo lee.
// Ejes de cada figura como Vega: mira a −z, su derecha es +x, y arriba; medidas para 1,70 m (se escalan con la altura).
// El rumbo «a» es el de Dibujo._pon: la figura mira a (cos a, sin a).
// Cuatro mallas instanciadas de cápsulas (una llamada cada una): «cerca» (80 triángulos por cápsula, con sombra), «fina» (36: los
// detalles de la cara y las manos de los de cerca y los cuerpos del nivel medio), «lejos» (24) y «nombre» (la cápsula de Vega,
// 196, para Ilda y Tano); «holo» es la de Ilda de luz. Una cápsula puede ser elíptica (iD: hacia dónde se aplana y cuánto): así
// el tronco es liso y ancho, sin bultos.
'use strict';
const GENTE_V = {
  piel: ['#F1C9A8', '#D99B78', '#C98A64', '#B97A56', '#8A5538', '#6A4330'],
  pelo: ['#2A1F1B', '#3A2A22', '#6B4A2E', '#8C8076', '#D8C9A8', '#E9E6DE'],
  barrio: {
    lonja: ['#D9694A', '#2F7F86', '#E3B04F', '#E9DCC3', '#A8483F'], agujas: ['#6F7FA6', '#8C86A8', '#B9A7A0', '#4F6A86'],
    tejares: ['#E8D3B4', '#D9A47E', '#F0E2CC', '#C98670'], vergel: ['#CFC7AE', '#A9B79B', '#E0D2B8'],
  },
  bajos: ['#2C3540', '#3A4452', '#4F6A86', '#E9DCC3', '#C98670'], zapatos: ['#3A2A26', '#2C2622', '#4A3A30', '#1E2226', '#5A4636'],
  ropas: ['chaqueta', 'abrigo', 'falda', 'sudadera', 'mono', 'remangada'],
  peinados: ['corto', 'moño', 'coleta', 'melena', 'rizado', 'calvo', 'gorro', 'boina'],
  ojos: '#22303A', blanco: '#EEE7DC', coral: '#FF6B4A', labio: '#7A2E2A',
  // ciclo de andar (§3.5, de docs/npc/gente.js): u de 0 a 1 desde que pisa el pie derecho; el izquierdo, medio ciclo después
  AND: {
    u: [0, 0.1, 0.3, 0.5, 0.6, 0.75, 0.87, 1], cad: [24, 22, 6, -12, -9, 12, 24, 24],
    ur: [0, 0.15, 0.4, 0.55, 0.62, 0.72, 0.85, 0.95, 1], rod: [4, 16, 5, 20, 38, 58, 30, 6, 4],
    up: [0, 0.1, 0.45, 0.6, 0.75, 1], pie: [10, 0, -12, -28, 0, 10],
  },
  paso: 0.78, cadencia: 1.8,       // a 1,4 m/s, 1,8 pasos por segundo de 0,78 m (en una persona de 1,70)
  resp: 0.25,                      // respiraciones por segundo
};

const CUELLO = 0.035;   // cuánto más abajo va la cabeza que en el estudio (docs/npc/gente.js): de la barbilla a los hombros, como Vega

const Gente = {
  listo: false, b: {}, extra: [], cuenta: { cerca: 0, medio: 0, lejos: 0, nombre: 0 }, habla: '', tHabla: 0,
  _c: {}, _o: null, _rnd: 1,
  // ---- aspecto -------------------------------------------------------------------------------------------------------------
  col(h) { return this._c[h] || (this._c[h] = lineal(h)); },
  _r() { this._rnd = (this._rnd * 16807) % 2147483647; return (this._rnd - 1) / 2147483646; },
  _de(l) { return l[Math.floor(this._r() * l.length)]; },
  // rellena «ap» (sin objetos nuevos si ya existe) con una persona de la semilla s, vestida con la paleta del barrio
  viste(ap, s, barrio) {
    const V = GENTE_V, C = h => this.col(h), pal = V.barrio[barrio] || V.barrio.lonja, P = CFG.peatones;
    this._rnd = (Math.floor(s * 2147483000) % 2147483646) + 1; for (let i = 0; i < 3; i++) this._r();
    const nino = this._r() < P.ninos;
    ap.ropa = this._de(V.ropas); ap.peinado = this._de(V.peinados);
    const ip = Math.floor(this._r() * V.piel.length); ap.piel = C(V.piel[ip]); ap.labio = this._labio(ip); ap.oscura = ip >= 4;
    ap.pelo = C(this._de(nino ? V.pelo.slice(0, 4) : V.pelo)); ap.cejas = ap.pelo; ap.ojos = C(V.ojos); ap.blanco = C(V.blanco);
    ap.arribaH = this._de(pal); ap.arriba = C(ap.arribaH); ap.abajo = C(this._de(V.bajos)); ap.zapato = C(this._de(V.zapatos));
    ap.acento = C(this._r() < 0.1 ? V.coral : this._de(pal)); if (ap.acento === ap.arriba) ap.acento = C(V.blanco);
    ap.gorro = ap.peinado === 'gorro' || ap.peinado === 'boina' ? C(this._de(pal.concat(V.bajos))) : null;
    if (ap.ropa === 'mono') ap.abajo = ap.arriba;
    ap.remangado = ap.ropa === 'remangada' || ap.ropa === 'mono' && this._r() < 0.5;
    ap.barba = !nino && ap.ropa !== 'falda' && this._r() < 0.22; ap.gafas = !nino && this._r() < 0.14 ? C(this._r() < 0.5 ? '#2A2420' : '#B88A4A') : null;
    ap.mochila = ap.ropa === 'sudadera' ? C(this._de(['#A8483F', '#2F7F86', '#3A4452', '#E3B04F'])) : null;
    ap.bolso = !ap.mochila && this._r() < 0.18 ? C(this._de(['#E9DCC3', '#5A3A2A', '#A8483F', '#2C3540'])) : null;
    ap.walkie = false; ap.cinto = null; ap.capucha = false;
    ap.alto = nino ? 1.05 + this._r() * 0.25 : 1.55 + this._r() * 0.33; ap.nino = nino;
    const anc = this._r(); ap.hom = 0.165 + anc * 0.035; ap.cad = 0.088 + this._r() * 0.012; ap.cintura = 0.11 + anc * 0.025; ap.pecho = 0.125 + anc * 0.02;
    ap.cabeza = nino ? 1.15 : 1; ap.grueso = 1; ap.pierna = 1; ap.brazo = 1; ap.fondo = 0.62; ap.cuello = 0.056; return ap;
  },
  _labio(i) { const k = 'labio' + i; if (!this._c[k]) { const a = this.col(GENTE_V.piel[i]).clone(), b = this.col(GENTE_V.labio); this._c[k] = i >= 4 ? a.lerp(this.col('#C9877A'), 0.45) : a.lerp(b, 0.5); } return this._c[k]; },
  // Ilda (62 años, 1,62 m) y Tano (52 años, 1,80 m: «alto» 1,86 porque sus piernas, más cortas, lo bajan), §3.4. Tano es robusto:
  // hombros y cintura anchos, brazos y piernas un 35 % más gruesos y algo más cortos, tronco con más fondo y cuello grueso
  _tipos() {
    const C = h => this.col(h), base = { ojos: C(GENTE_V.ojos), blanco: C(GENTE_V.blanco), remangado: false, barba: false, gafas: null, mochila: null, bolso: null, walkie: false, cinto: null, capucha: false, nino: false, cabeza: 1, grueso: 1, pierna: 1, brazo: 1, fondo: 0.62, cuello: 0.056 };
    this.ilda = Object.assign({}, base, { alto: 1.62, hom: 0.165, cad: 0.088, cintura: 0.125, pecho: 0.132, piel: C('#D8A285'), labio: C('#B0705E'), pelo: C('#E9E6DE'), cejas: C('#BDB6AA'), arriba: C('#E0A53A'), abajo: C('#3A4F5C'), zapato: C('#20363C'), acento: C('#C98D2C'), peinado: 'moño', ropa: 'chubasquero', gafas: C('#B88A4A'), capucha: true, gorro: null });
    this.tano = Object.assign({}, base, { alto: 1.86, hom: 0.235, cad: 0.112, cintura: 0.172, pecho: 0.15, grueso: 1.35, pierna: 0.92, brazo: 0.93, fondo: 0.72, cuello: 0.07, piel: C('#C98A64'), labio: C('#93533F'), pelo: C('#8C8076'), cejas: C('#8C8076'), arriba: C('#2F7F86'), abajo: C('#2F7F86'), zapato: C('#3A2A22'), acento: C('#1C5A5C'), peinado: 'gorro', gorro: C('#D9694A'), ropa: 'mono', barba: true, remangado: true, walkie: true, cinto: C('#5A3A2A') });
    // estado de cada uno (gestos con muelle, mirada)
    this.sIlda = this._estado(); this.sTano = this._estado();
  },
  _estado() { return { hy: 0, hp: 0, g: 0, tg: 0, w: 0, pose: this._pose() }; },

  // ---- posturas -----------------------------------------------------------------------------------------------------------
  _pose() { return { cad: [2, -1], rod: [4, 6], pie: [0, 0], hom: [2, 3], abd: [9, 9], codo: [14, 18], torP: 0, torC: 0, bote: 0, tr: 2, hy: 0, hp: 0, ht: 0, resp: 0, mano: [0, 0], nuca: 0, protege: 0, baja: 0, walkie: 0 }; },
  _quieta(o) { o.cad[0] = 2; o.cad[1] = -1; o.rod[0] = 4; o.rod[1] = 6; o.pie[0] = o.pie[1] = 0; o.hom[0] = 2; o.hom[1] = 3; o.abd[0] = o.abd[1] = 9; o.codo[0] = 14; o.codo[1] = 18; o.torP = o.torC = o.bote = 0; o.tr = 2; o.hy = o.hp = o.ht = o.resp = 0; o.mano[0] = o.mano[1] = 0; o.nuca = o.protege = o.baja = o.walkie = 0; return o; },
  _T(u, xs, ys) { u -= Math.floor(u); for (let i = 1; i < xs.length; i++) if (u <= xs[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * (u - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[ys.length - 1]; },
  // andar (k 1) o correr (k > 1: más amplio, el tronco adelante y braceo con el codo doblado)
  _andar(o, u, k, red) {
    const A = GENTE_V.AND, c = Math.cos(TAU * u), kr = Math.min(k, 1), co = k > 1 ? k - 1 : 0;
    for (let l = 0; l < 2; l++) { const v = u + l * 0.5; o.cad[l] = this._T(v, A.u, A.cad) * k; o.rod[l] = this._T(v, A.ur, A.rod) * (1 + co * 0.9) + 3; o.pie[l] = this._T(v, A.up, A.pie) * k; }
    o.hom[0] = 2 - 15 * c * k; o.hom[1] = 2 + 15 * c * k; o.codo[0] = 18 + 60 * co - 7 * c * kr; o.codo[1] = 18 + 60 * co + 7 * c * kr; o.abd[0] = o.abd[1] = 9;
    o.torP = -4 * c * kr; o.torC = 3 * c * kr; o.bote = red ? 0 : -0.016 * Math.cos(2 * TAU * u) * k; o.tr = 2 + 13 * co; return o;
  },

  // ---- mallas -------------------------------------------------------------------------------------------------------------
  _capsula(N, F) {    // cápsula unidad: (cos θ·cos φ, sen θ·cos φ, sen φ) y el extremo (0 la mitad de A, 1 la de B), como la de Vega
    const p = [], ex = [], ix = [], h = F.length / 2;
    F.forEach((f, j) => { for (let i = 0; i <= N; i++) { const t = i / N * TAU, a = f * RAD; p.push(Math.cos(t) * Math.cos(a), Math.sin(t) * Math.cos(a), Math.sin(a)); ex.push(j < h ? 0 : 1); } });
    for (let j = 0; j < F.length - 1; j++) for (let i = 0; i < N; i++) { const q = j * (N + 1) + i; ix.push(q, q + N + 2, q + N + 1, q, q + 1, q + N + 2); }
    return { p: new THREE.BufferAttribute(new Float32Array(p), 3), ex: new THREE.BufferAttribute(new Float32Array(ex), 1), ix };
  },
  _malla(cap, MAX, mat, sombra) {
    const g = new THREE.InstancedBufferGeometry(); g.setIndex(cap.ix); g.setAttribute('position', cap.p); g.setAttribute('aExt', cap.ex);
    const at = n => { const a = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
    const b = { g, A: at('iA'), B: at('iB'), C: at('iC'), D: at('iD'), n: 0, MAX, tri: cap.ix.length / 3 }; g.instanceCount = 0;
    b.m = new THREE.Mesh(g, mat); b.m.frustumCulled = false; b.m.visible = false; if (sombra) b.m.layers.enable(4);
    Dibujo.escena.add(b.m); Dibujo.extras.push(b.m); return b;
  },
  _sombreador(holo, nombre) {
    const u = Object.assign({}, U); if (holo) u.uHolo = Materiales.holo.uniforms.uHolo;   // el mismo uHolo que el de los móviles
    return new THREE.ShaderMaterial({ uniforms: u, extensions: { derivatives: true }, vertexShader: `
attribute float aExt; attribute vec4 iA,iB,iC,iD; varying vec3 vP,vN,vS; varying vec4 vC; uniform vec3 uLuz;
void main(){
  vec3 d=iB.xyz-iA.xyz; float l=length(d); vec3 w=l>1e-5?d/l:vec3(0.,1.,0.), u; float k=abs(iD.w);
  vec3 r=iD.xyz-w*dot(iD.xyz,w);
  if(k<.999&&dot(r,r)>1e-4) u=normalize(r); else { u=normalize(abs(w.y)<.9?cross(vec3(0.,1.,0.),w):cross(vec3(1.,0.,0.),w)); k=1.; }
  vec3 v=cross(w,u); float R=mix(iA.w,iB.w,aExt);
  vP=mix(iA.xyz,iB.xyz,aExt)+(u*position.x*k+v*position.y+w*position.z)*R; vN=u*position.x/k+v*position.y+w*position.z; vC=iC;
  vS=mix(iA.xyz,iB.xyz,.5)+uLuz*(max(iA.w,iB.w)+.1);   // dónde se mira la sombra: una por cápsula, fuera de ella hacia el sol
  gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);
}`, fragmentShader: (holo ? '#define HOLO\n' : '') + (nombre ? '#define NOMBRE\n' : '') + GLSL_COMUN + GLSL_SOMBRA + `
varying vec3 vP,vN,vS; varying vec4 vC; uniform vec3 uVera; uniform vec4 uGalerna;
#ifdef HOLO
uniform vec4 uHolo;
#endif
float trama(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }
void main(){
  vec3 v=vP-uCam; float D=length(v); vec3 V=v/D, n=normalize(vN);
#ifndef NOMBRE
  vec3 s=uVera-uCam; float h=dot(v,s)/dot(s,s);                       // un peatón entre la cámara y Vega se trama: no la tapa
  if(uGalerna.w>0. && trama()>smoothstep(.45,uGalerna.w,length(vP.xz-uVera.xz))) discard;
  if(h>.03&&h<.92&&trama()>smoothstep(.4,.75,length(v-s*h))) discard;
#endif
  if(trama()>smoothstep(.12,.4,D)) discard;                           // pegado a la cámara, se deshace
  float nv=clamp(-dot(V,n),0.,1.), e=vC.a; vec3 a=vC.rgb;
#ifdef HOLO
  // Ilda de luz: luz ámbar sobre agua que cae, con su propio color (chubasquero, moño, botas) para que se reconozca
  if(vP.y-uHolo.z>uHolo.y) discard; float g=texture2D(uRuido,vec2(vP.x*1.7+vP.z*1.3,vP.y*.25+uHolo.w*.9)).r, bo=pow(1.-nv,2.);
  if(trama()>(.72+.3*smoothstep(.4,.7,g)+.3*bo)*uHolo.x) discard; vec3 A=vec3(1.,.571,.227);
  vec3 c=a*(.55+.5*max(0.,n.y))*1.4+A*.08; c=mix(c,dot(a,vec3(.3,.59,.11))*A*1.1,.15)+bo*A*.8;
  gl_FragColor=vec4(conNiebla(c,vP),1.);
#else
  float sh=sombra(vS,uLuz), nl=dot(n,uLuz);   // una sombra por cápsula: por píxel, el abrigo y la falda salían a manchas (farolas y palmeras)
  vec3 l=mix(uAmbS,uAmbC,.5+.5*n.y)*1.12+uSolColor*(max(0.,nl)*.56+.16*max(0.,nl*.5+.5))*sh+luzNeon(vP,n)*.8;
  float f=pow(1.-nv,3.), k=max(0.,dot(V,uSol));
  vec3 c=a*l+uHalo*f*1.1*(.35+.65*k)*(.35+.65*sh)+a*uHalo*.12;
  float fw=fwidth(nv), bo=(1.-smoothstep(fw*1.3,fw*3.2,nv))*(1.-step(1e-4,abs(e)));   // contorno de unos 2 px donde e = 0, como Vega
  c=mix(c,vec3(.012,.02,.035),bo*.95);
  gl_FragColor=vec4(conNiebla(c,vP),1.);
#endif
}` });
  },
  empieza() {
    const P = CFG.peatones, mx = k => Math.max(P.alta[k][0], P.media[k][0], P.baja[k][0]), mat = this._sombreador(false);
    const c80 = this._capsula(8, [-90, -40, 0, 0, 40, 90]), c36 = this._capsula(6, [-90, 0, 0, 90]), c24 = this._capsula(4, [-90, 0, 0, 90]), c196 = this._capsula(14, [-90, -60, -30, 0, 0, 30, 60, 90]);
    // sitio de sobra: si la cuenta pasa del tamaño del atributo no se dibuja nada y no hay error
    this.b.cerca = this._malla(c80, (mx('cerca') + 8) * 42 + 64, mat, true);           // + los pasajeros del vagón de Vega
    this.b.fina = this._malla(c36, mx('cerca') * 24 + (mx('medio') + 16) * 14 + 64, mat, false);
    this.b.lejos = this._malla(c24, mx('lejos') * 7 + 32, mat, false);
    this.b.nombre = this._malla(c196, 160, this._sombreador(false, true), true);   // Ilda y Tano no se traman junto a Vega
    this.b.holo = this._malla(c196, 80, this._sombreador(true, true), false);
    this._tipos(); this._o = this._pose();
    Eventos.cuando('habla', q => { this.habla = q; this.tHabla = Interfaz.tRadio; });
    this.listo = true;
  },

  // ---- figura ---------------------------------------------------------------------------------------------------------------
  // transformación: base, rumbo, escala y giro de la parte (pelvis, pecho o cabeza) alrededor del eje vertical
  F: { x: 0, y: 0, z: 0, ca: 1, sa: 0, s: 1, yc: 1, ys: 0, k: 1, hp: 0, hc: 1, hs: 0, ox: 0, oy: 0, oz: 0 },
  _gira(d) { this.F.yc = Math.cos(d * RAD); this.F.ys = Math.sin(d * RAD); },
  _W(o, x, y, z) {
    const F = this.F; if (F.ys) { const x0 = x * F.yc - z * F.ys; z = x * F.ys + z * F.yc; x = x0; }
    x *= F.s; y *= F.s; z *= F.s; o[0] = F.x - x * F.sa - z * F.ca; o[1] = F.y + y; o[2] = F.z + x * F.ca - z * F.sa; return o;
  },
  _wa: [0, 0, 0], _wb: [0, 0, 0],
  // una cápsula de a a b (locales), radios r1 y r2, color c, canal e (0: con contorno; −0,001: sin) y aplanado k (>0 de delante
  // atrás; <0, de arriba abajo)
  Z(b, a, q, r1, r2, c, e, k) {
    if (b.n >= b.MAX) return; const F = this.F, A = this._W(this._wa, a[0], a[1], a[2]), B = this._W(this._wb, q[0], q[1], q[2]);
    const i = b.n++ * 4, aa = b.A.array, bb = b.B.array, cc = b.C.array, dd = b.D.array;
    aa[i] = A[0]; aa[i + 1] = A[1]; aa[i + 2] = A[2]; aa[i + 3] = r1 * F.s; bb[i] = B[0]; bb[i + 1] = B[1]; bb[i + 2] = B[2]; bb[i + 3] = r2 * F.s;
    cc[i] = c.r; cc[i + 1] = c.g; cc[i + 2] = c.b; cc[i + 3] = e || 0;
    if (!k || k === 1) { dd[i] = dd[i + 1] = dd[i + 2] = 0; dd[i + 3] = 1; }
    else if (k > 0) { dd[i] = F.yc * F.ca - F.ys * F.sa; dd[i + 1] = 0; dd[i + 2] = F.ys * F.ca + F.yc * F.sa; dd[i + 3] = k; }   // delante de la parte
    else { dd[i] = 0; dd[i + 1] = 1; dd[i + 2] = 0; dd[i + 3] = -k; }
  },
  // puntos de trabajo (sin objetos nuevos por fotograma)
  _p: Array.from({ length: 24 }, () => [0, 0, 0]),
  _dir(o, f, l, s) { const cl = Math.cos(l * RAD); o[0] = Math.sin(l * RAD) * s; o[1] = -cl * Math.cos(f * RAD); o[2] = -cl * Math.sin(f * RAD); return o; },
  _mas(o, p, d, k) { o[0] = p[0] + d[0] * k; o[1] = p[1] + d[1] * k; o[2] = p[2] + d[2] * k; return o; },
  _v(o, x, y, z) { o[0] = x; o[1] = y; o[2] = z; return o; },
  _tr: 0, _yb: 0,
  _tb(o, x, y, z) { const t = -this._tr * RAD, d = y - 0.95; o[0] = x; o[1] = 0.95 + d * Math.cos(t) + this._yb; o[2] = d * Math.sin(t) + z; return o; },   // tronco inclinado
  // cabeza: medidas alrededor del cuello (0, 1,45), escala k, cabeceo hp e inclinación lateral ht
  _K(o, x, y, z) {
    const F = this.F; x *= F.k; y = (y - 1.45) * F.k; z *= F.k;
    let yy = y * F.hc - z * F.hs; z = z * F.hc + y * F.hs; y = yy;
    if (this._ht) { const c = Math.cos(this._ht * RAD), s = Math.sin(this._ht * RAD); yy = y * c - x * s; x = x * c + y * s; y = yy; }
    o[0] = x + F.ox; o[1] = y + 1.45 + F.oy; o[2] = z + F.oz; return o;
  },
  _ht: 0,
  _pierna(ap, o, s, M, nivel) {
    const largo = ap.ropa === 'abrigo' || ap.ropa === 'chubasquero', g = ap.grueso, pl = ap.pierna;
    const p = this._p, l = s > 0 ? 0 : 1, H = this._v(p[0], ap.cad * (largo ? 0.8 : 1) * s, 0.91 + this._yb, 0), d1 = this._dir(p[1], o.cad[l], 4, s), R = this._mas(p[2], H, d1, 0.43 * pl);
    const d2 = this._dir(p[3], o.cad[l] - o.rod[l], 2, s), Ak = this._mas(p[4], R, d2, 0.42 * pl), falda = ap.ropa === 'falda';
    // bajo el abrigo, el muslo va del color del abrigo y sin contorno: si asoma por el costado no deja una mancha oscura
    this.Z(M, H, R, 0.085 * g, 0.062 * g, largo ? ap.arriba : ap.abajo, largo || falda ? -0.001 : 0); this.Z(M, R, Ak, 0.058 * g, 0.045 * g, falda ? ap.piel : ap.abajo);
    if (nivel === 'm') return;
    const pf = this._dir(p[5], o.cad[l] - o.rod[l] + 90 - o.pie[l], 0, s); this.Z(M, this._mas(p[6], Ak, pf, -0.035), this._mas(p[7], Ak, pf, 0.15), 0.05 * (0.5 + 0.5 * g), 0.044 * (0.5 + 0.5 * g), ap.zapato);
  },
  _brazo(ap, o, s, M, D, nivel) {
    const p = this._p, l = s > 0 ? 0 : 1, hy = 0.005 * o.resp, h = this._tb(p[8], (ap.hom - 0.012) * s, 1.375 + hy, 0.004), g = ap.grueso, gm = 0.5 + 0.5 * g, b1 = 0.27 * ap.brazo, b2 = 0.235 * ap.brazo;
    let Bk = p[9], Mu = p[10], e2 = p[11];
    if (o.nuca > 0 || o.protege > 0) {   // manos en la nuca (agachada) o junto a la cabeza (los primeros 0,6 s al huir): posiciones, no ángulos
      const e1 = this._dir(p[12], o.hom[l] - o.tr, o.abd[l], s); this._mas(Bk, h, e1, b1); const e3 = this._dir(p[13], o.hom[l] - o.tr + o.codo[l], o.abd[l] * 0.8, s); this._mas(Mu, Bk, e3, b2);
      const w = Math.max(o.nuca, o.protege), q = p[14], r = p[15];
      if (o.nuca >= o.protege) { this._tb(q, 0.31 * s, 1.56, -0.06); this._tb(r, 0.08 * s, 1.55, 0.07); } else { this._tb(q, 0.24 * s, 1.43, -0.2); this._tb(r, 0.11 * s, 1.62, -0.08); }
      for (let i = 0; i < 3; i++) { Bk[i] = mezcla(Bk[i], q[i], w); Mu[i] = mezcla(Mu[i], r[i], w); }
      e2[0] = Mu[0] - Bk[0]; e2[1] = Mu[1] - Bk[1]; e2[2] = Mu[2] - Bk[2]; const m = Math.hypot(e2[0], e2[1], e2[2]) || 1; e2[0] /= m; e2[1] /= m; e2[2] /= m;
    } else {
      const e1 = this._dir(p[12], o.hom[l] - o.tr, o.abd[l], s); this._mas(Bk, h, e1, b1); this._dir(e2, o.hom[l] - o.tr + o.codo[l], o.abd[l] * 0.8, s); this._mas(Mu, Bk, e2, b2);
    }
    const rem = ap.remangado && nivel !== 'm';
    this.Z(M, h, Bk, 0.052 * g, 0.049 * g, ap.arriba);
    if (nivel === 'm') { this.Z(M, Bk, this._mas(p[16], Mu, e2, 0.04), 0.05 * g, 0.04 * g, ap.arriba); return; }
    if (rem) { this.Z(M, Bk, this._mas(p[16], Bk, e2, 0.06), 0.053 * g, 0.049 * g, ap.arriba); this.Z(M, p[16], Mu, 0.045 * g, 0.037 * g, ap.piel); }
    else this.Z(M, Bk, this._mas(p[16], Bk, e2, b2 - 0.03), 0.052 * g, 0.046 * g, ap.arriba);
    // mano: puño suelto (como Vega en la carrera nueva) o abierta si gesticula
    if (o.mano[l]) { this.Z(D, this._mas(p[17], Mu, e2, 0.005), this._mas(p[18], Mu, e2, 0.06), 0.03 * gm, 0.028 * gm, ap.piel); this.Z(D, p[18], this._mas(p[19], p[18], e2, 0.05), 0.026 * gm, 0.019 * gm, ap.piel); }
    else this.Z(D, this._mas(p[17], Mu, e2, 0.008), this._mas(p[18], Mu, e2, 0.06), 0.033 * gm, 0.03 * gm, ap.piel);
    if (l === 1 && o.walkie && ap.walkie) { const w = this._mas(p[20], Mu, e2, 0.07); this.Z(D, w, this._v(p[21], w[0], w[1] + 0.1, w[2]), 0.026, 0.026, this.col('#1E2226')); }
  },
  // la figura entera. nivel: 'c' (cerca: lo grande en M y lo menudo en D), 'n' (con nombre: todo en M), 'm' (medio, 12 cápsulas)
  figura(ap, o, M, D, nivel) {
    const F = this.F, p = this._p, red = Opciones.movimientoReducido, resp = red ? 0 : o.resp, largo = ap.ropa === 'abrigo' || ap.ropa === 'chubasquero', med = nivel === 'm';
    F.k = ap.cabeza * (nivel === 'c' || med ? 1.06 : 1); this._tr = o.tr; this._yb = o.bote + o.baja - 0.85 * (1 - ap.pierna);
    o.resp = resp;
    // piernas y cadera, con la pelvis girada
    this._gira(o.torP);
    if (!med) this.Z(M, this._v(p[0], -0.06, 0.94 + this._yb, 0.004), this._v(p[1], 0.06, 0.94 + this._yb, 0.004), ap.cad + 0.03, ap.cad + 0.03, largo ? ap.arriba : ap.abajo, 0, 0.7);
    this._pierna(ap, o, 1, M, nivel); this._pierna(ap, o, -1, M, nivel);
    // tronco con el pecho girado al revés que la pelvis: una cápsula ancha y plana de la cintura al pecho y otra en los hombros
    this._gira(o.torC); const rs = 1 + 0.02 * resp, hy = 0.005 * resp;
    this.Z(M, this._tb(p[0], 0, 0.99, 0.005), this._tb(p[1], 0, 1.27, 0.01), ap.cintura + 0.012, (ap.hom - 0.012) * rs, ap.arriba, 0, ap.fondo);
    if (!med) this.Z(M, this._tb(p[0], -ap.hom * 0.45, 1.35 + hy, 0.016), this._tb(p[1], ap.hom * 0.45, 1.35 + hy, 0.016), 0.07 * rs * ap.grueso, 0.07 * rs * ap.grueso, ap.arriba, 0, 0.7);
    if (largo) this.Z(M, this._tb(p[0], 0, 1.04, 0.01), this._tb(p[1], 0, 0.6, 0.025), ap.cintura + 0.035, ap.cintura + 0.105, ap.arriba, 0, 0.64);   // faldón del abrigo: sigue al tronco
    if (ap.ropa === 'falda') this.Z(M, this._tb(p[0], 0, 0.98, 0.005), this._tb(p[1], 0, 0.64, 0.01), ap.cad + 0.04, ap.cad + 0.085, ap.abajo, 0, 0.78);
    if (!med) {
      this.Z(M, this._tb(p[0], -0.048, 1.43 + hy, 0.014), this._tb(p[1], 0.048, 1.43 + hy, 0.014), 0.061, 0.061, ap.acento, 0, 0.8);   // cuello de la ropa o bufanda
      if (ap.mochila) this.Z(M, this._tb(p[0], 0, 1.31, 0.135), this._tb(p[1], 0, 1.1, 0.14), 0.1, 0.095, ap.mochila, 0, 0.6);
      if (ap.bolso) { this.Z(D, this._tb(p[0], 0.13, 1.36, -0.01), this._tb(p[1], -0.14, 1.0, -0.03), 0.011, 0.011, this.col('#5A3A2A'), -0.001); this.Z(M, this._tb(p[0], -0.165, 0.99, -0.02), this._tb(p[1], -0.165, 0.9, -0.02), 0.065, 0.06, ap.bolso, 0, 0.55); }
      if (ap.walkie && !o.walkie) this.Z(D, this._tb(p[0], -0.085, 1.31, -0.118), this._tb(p[1], -0.085, 1.21, -0.118), 0.028, 0.028, this.col('#1E2226'));
      if (ap.cinto) {   // cinturón de herramientas: un aro de seis cápsulas planas a la cintura (se lee igual de espaldas), hebilla, bolsas y martillo
        const W = ap.cintura + 0.018, Wz = (ap.cintura + 0.012) * ap.fondo + 0.012, y = 0.975, c6 = Math.cos(PI / 3), s6 = Math.sin(PI / 3);
        for (let i = 0, ca = 1, sa = 0; i < 6; i++) { const cb = ca * c6 - sa * s6, sb = sa * c6 + ca * s6; this.Z(M, this._tb(p[0], W * ca, y, Wz * sa), this._tb(p[1], W * cb, y, Wz * sb), 0.024, 0.024, ap.cinto, 0, -0.75); ca = cb; sa = sb; }
        this.Z(M, this._tb(p[0], -0.026, y, -Wz - 0.014), this._tb(p[1], 0.026, y, -Wz - 0.014), 0.02, 0.02, this.col('#C9A44A'), 0, -0.8);
        for (let s = -1; s <= 1; s += 2) this.Z(M, this._tb(p[0], (W + 0.012) * s, 0.955, -0.045 * s), this._tb(p[1], (W + 0.016) * s, 0.885, -0.04 * s), 0.042, 0.04, this.col('#4A2E20'));
        this.Z(M, this._tb(p[0], -W - 0.035, 0.99, 0.05), this._tb(p[1], -W - 0.045, 0.79, 0.06), 0.012, 0.012, this.col('#8A5A34'));
        this.Z(M, this._tb(p[0], -W - 0.035, 0.995, 0.0), this._tb(p[1], -W - 0.035, 0.995, 0.1), 0.022, 0.02, this.col('#5C6670'));
      }
      if (ap.capucha) this.Z(M, this._tb(p[0], -0.075, 1.4, 0.115), this._tb(p[1], 0.075, 1.4, 0.115), 0.052, 0.052, ap.acento);   // capucha caída a la espalda
    }
    this._brazo(ap, o, 1, M, D, nivel); this._brazo(ap, o, -1, M, D, nivel);
    this._gira(0);
    // cuello y cabeza (gira con hy y un poco con el pecho; cabecea con hp)
    const top = this._tb(p[0], 0, 1.44 - CUELLO, 0); F.ox = top[0]; F.oy = top[1] - 1.44; F.oz = top[2];
    this.Z(M, this._v(p[1], top[0], top[1] - 0.05, top[2]), this._v(p[2], top[0], top[1] + 0.07, top[2] - 0.004), ap.cuello, ap.cuello - 0.003, ap.piel);
    this._gira(o.hy + o.torC * 0.4); F.hc = Math.cos(o.hp * RAD); F.hs = Math.sin(o.hp * RAD); this._ht = o.ht;
    const K = (i, x, y, z) => this._K(p[i], x, y, z);
    this.Z(M, K(3, 0, 1.598, -0.028), K(4, 0, 1.665, -0.012), 0.085, 0.112, ap.piel);
    if (med) { this._pelo(ap, M, M, true); this._gira(0); this._ht = 0; return; }
    this.Z(M, K(3, 0, 1.567, -0.05), K(4, 0, 1.602, -0.042), 0.045, 0.07, ap.piel, -0.001);   // mandíbula y barbilla, sin contorno
    // cara (sin contorno, e −0,001): ojos con blanco, cejas, nariz y boca
    const E = nivel === 'c' ? M : D, BR = this.col('#FFF6EA');
    for (let s = -1; s <= 1; s += 2) {
      this.Z(E, K(3, 0.033 * s, 1.651, -0.105), K(4, 0.0335 * s, 1.639, -0.105), 0.0142, 0.013, ap.blanco, -0.001);
      this.Z(E, K(3, 0.0335 * s, 1.6495, -0.1105), K(4, 0.0338 * s, 1.6405, -0.1105), 0.0118, 0.011, ap.ojos, -0.001);
      this.Z(E, K(3, 0.0375 * s, 1.6515, -0.1225), K(4, 0.0377 * s, 1.651, -0.1225), 0.0029, 0.0029, BR, -0.001);
      this.Z(D, K(3, 0.017 * s, 1.676, -0.121), K(4, 0.056 * s, 1.68, -0.11), 0.0068, 0.0055, ap.cejas, -0.001);
    }
    this.Z(D, K(3, 0, 1.645, -0.124), K(4, 0, 1.613, -0.131), 0.008, 0.0125, ap.piel, -0.001);
    this.Z(D, K(3, -0.019, 1.589, -0.117), K(4, 0.019, 1.589, -0.117), 0.0058, 0.0058, ap.labio, -0.001);
    if (ap.barba) {   // barba corta por la mandíbula y bigote: deja ver la boca y las mejillas
      for (let s = -1; s <= 1; s += 2) this.Z(M, K(3, 0.074 * s, 1.618, -0.045), K(4, 0.03 * s, 1.552, -0.092), 0.02, 0.023, ap.pelo, -0.001);
      this.Z(M, K(3, -0.03, 1.55, -0.094), K(4, 0.03, 1.55, -0.094), 0.024, 0.024, ap.pelo, -0.001);
      this.Z(D, K(3, -0.027, 1.604, -0.123), K(4, 0.027, 1.604, -0.123), 0.0085, 0.0085, ap.pelo, -0.001);
    }
    if (ap.gafas) for (let s = -1; s <= 1; s += 2) {
      this.Z(D, K(3, 0.017 * s, 1.662, -0.135), K(4, 0.053 * s, 1.661, -0.128), 0.0034, 0.0034, ap.gafas, -0.001);
      this.Z(D, K(3, 0.019 * s, 1.63, -0.134), K(4, 0.052 * s, 1.631, -0.127), 0.0034, 0.0034, ap.gafas, -0.001);
      this.Z(D, K(3, 0.054 * s, 1.661, -0.127), K(4, 0.084 * s, 1.655, -0.045), 0.0032, 0.0032, ap.gafas, -0.001);
      if (s > 0) this.Z(D, K(3, -0.017, 1.652, -0.136), K(4, 0.017, 1.652, -0.136), 0.003, 0.003, ap.gafas, -0.001);
    }
    this._pelo(ap, M, D, false);
    this._gira(0); this._ht = 0;
  },
  _pelo(ap, M, D, med) {
    const p = this._p, K = (i, x, y, z) => this._K(p[i], x, y, z), pe = ap.peinado, PL = ap.pelo;
    if (pe === 'corto' || pe === 'moño' || pe === 'coleta' || pe === 'melena') {
      this.Z(M, K(3, 0, 1.70, 0.012), K(4, 0, 1.655, 0.035), 0.118, 0.112, PL);
      if (!med) this.Z(M, K(3, -0.055, 1.738, -0.088), K(4, 0.062, 1.728, -0.082), 0.036, 0.03, PL);   // flequillo
    }
    if (pe === 'moño') this.Z(M, K(3, 0, 1.695, 0.12), K(4, 0, 1.725, 0.108), 0.052, 0.05, PL);
    if (pe === 'coleta') this.Z(M, K(3, 0, 1.665, 0.12), K(4, 0, 1.47, 0.158), 0.038, 0.022, PL);
    if (pe === 'melena') this.Z(M, K(3, 0, 1.64, 0.055), K(4, 0, 1.47, 0.075), 0.112, 0.092, PL, 0, 0.72);
    if (pe === 'rizado') { this.Z(M, K(3, 0, 1.705, 0.02), K(4, 0, 1.665, 0.04), 0.138, 0.13, PL); if (!med) for (let s = -1; s <= 1; s += 2) this.Z(M, K(5, 0.092 * s, 1.665, 0.025), K(6, 0.1 * s, 1.605, 0.035), 0.058, 0.048, PL); }
    if (pe === 'calvo') this.Z(M, K(3, -0.082, 1.625, 0.045), K(4, 0.082, 1.625, 0.045), 0.048, 0.048, PL);   // corona de pelo por detrás
    if (pe === 'gorro') { this.Z(M, K(3, -0.008, 1.708, 0.006), K(4, 0.008, 1.708, 0.006), 0.127, 0.127, ap.gorro, 0, -0.55); this.Z(M, K(5, 0, 1.738, 0.01), K(6, 0, 1.752, 0.016), 0.108, 0.1, ap.gorro); }   // gorro de lana: de la frente arriba
    if (pe === 'boina') { this.Z(M, K(3, 0, 1.69, 0.03), K(4, 0, 1.655, 0.045), 0.116, 0.11, PL); this.Z(M, K(5, -0.03, 1.772, 0.0), K(6, 0.035, 1.776, 0.012), 0.128, 0.128, ap.gorro, 0, -0.32); }
  },
  // la de lejos: seis piezas (tronco, cabeza, dos piernas rectas y dos brazos) que se balancean
  _lejos(ap, o, M) {
    const p = this._p; this._tr = o.tr; this._yb = o.bote + o.baja; this._gira(0);
    this.Z(M, this._tb(p[0], 0, 0.93, 0), this._tb(p[1], 0, 1.3, 0.01), ap.cintura + 0.03, ap.hom - 0.01, ap.arriba, 0, 0.62);
    const h = this._tb(p[2], 0, 1.62 - CUELLO, -0.02); this.Z(M, h, this._v(p[3], h[0], h[1] + 0.04, h[2]), 0.11 * ap.cabeza, 0.115 * ap.cabeza, ap.gorro || ap.pelo);
    for (let s = -1; s <= 1; s += 2) {
      const l = s > 0 ? 0 : 1, H = this._v(p[4], ap.cad * s, 0.91 + this._yb, 0), d = this._dir(p[5], o.cad[l] - o.rod[l] * 0.35, 3, s);
      this.Z(M, H, this._mas(p[6], H, d, 0.82), 0.075, 0.05, ap.abajo);
      const sh = this._tb(p[7], ap.hom * s, 1.385, 0), e = this._dir(p[8], o.hom[l] - o.tr + o.codo[l] * 0.4, 8 + o.abd[l] * 0.5, s); this.Z(M, sh, this._mas(p[9], sh, e, 0.5), 0.058, 0.045, ap.arriba);
    }
  },
  // Gente sentada en los bancos de la calle (cola de las 19:24, punto 6). Solo dibujo: no está en Vida, no anda, no huye ni choca.
  // Quién se sienta y dónde sale de la posición del banco (Neon.azar), no del azar de la ciudad
  _bancos() {
    const L = typeof Kit !== 'undefined' && Kit.bancos || null, S = this.sentados = []; this._bk = L; if (!L) return S;
    for (let i = 0; i + 10 <= L.length; i += 10) {
      const x = L[i], y = L[i + 1], z = L[i + 2], r = Neon.azar(x, z, 3); if (r > 0.45) continue;
      const n = r < 0.15 ? 2 : 1, lado = Mundo.dentro(x, y + 1, z + 1.3, 0.3, 1) ? -1 : Mundo.dentro(x, y + 1, z - 1.3, 0.3, 1) ? 1 : Neon.azar(x, z, 4) < 0.5 ? 1 : -1;
      for (let k = 0; k < n; k++) {
        const q = { est: 'parado', v: 0, u: 0, va: 0, hy: 0, hc: 0, fase: Neon.azar(x, z, 5 + k) * 6, parado: n === 2 ? 'pareja' : Neon.azar(x, z, 8) < 0.45 ? 'movil' : '', gira: n === 2 ? (k ? 1 : -1) * lado * 32 : 0,
          ap: {}, x: x + (n === 2 ? (k ? 0.42 : -0.42) : (Neon.azar(x, z, 6) - 0.5) * 1.3), y: y + 0.04, z: z + lado * 0.31, a: lado > 0 ? 0 : PI };      // al borde del asiento y algo alta: las pantorrillas caen por delante y no atraviesan las tablas (Raül, z21)
        this.viste(q.ap, Neon.azar(x, z, 9 + k), Neon.barrio(x, z)); S.push(q);
      }
    }
    return S;
  },
  _sentado(o) { o.cad[0] = o.cad[1] = 86; o.rod[0] = o.rod[1] = 84; o.pie[0] = o.pie[1] = 0; o.tr = -4; o.baja = this._baja(o); },
  _coloca(x, y, z, a, alto) { const F = this.F; F.x = x; F.y = y; F.z = z; F.ca = Math.cos(a); F.sa = Math.sin(a); F.s = alto / 1.7; F.yc = 1; F.ys = 0; },
  // la altura de la cadera que deja los pies en el suelo (agachada): cuánto baja respecto a estar de pie
  _baja(o) { let m = 0; for (let l = 0; l < 2; l++) { const h = 0.43 * Math.cos(o.cad[l] * RAD) + 0.42 * Math.cos((o.cad[l] - o.rod[l]) * RAD) + 0.05; m = Math.max(m, h); } return Math.min(0, m - 0.9); },

  // ---- por fotograma -----------------------------------------------------------------------------------------------------------
  // pose de un peatón según su estado (vida.js): anda, parado, huye o agacha; con la mirada y la respiración
  _posePeaton(q, o, t, red) {
    this._quieta(o); const e = q.est;
    if (e === 'huye') { this._andar(o, q.u, 1.55, red); o.protege = suave(0.6 - q.tEst, -0.15, 0.15); if (!red && q.tEst % 1.5 > 1.2) { o.hy = -60; o.torC -= 30; } }
    else if (e === 'agacha' || e === 'levanta') {
      const w = e === 'agacha' ? suave(q.tEst, 0, 0.4) : 1 - suave(q.tEst, 0, 0.8);
      o.cad[0] = o.cad[1] = mezcla(2, 108, w); o.rod[0] = o.rod[1] = mezcla(5, 138, w); o.pie[0] = o.pie[1] = mezcla(0, -28, w); o.tr = mezcla(2, 35, w); o.hp = 25 * w; o.nuca = w;
      o.hom[0] = o.hom[1] = mezcla(2, 150, w); o.codo[0] = o.codo[1] = mezcla(16, 120, w); o.abd[0] = o.abd[1] = mezcla(9, 30, w);
      if (!red && e === 'agacha') { const tb = Math.sin(t * TAU * 1.5 + q.fase) * 1.5 * w; o.tr += tb; o.hp += tb; }
      o.baja = this._baja(o);
    } else if (e === 'parado' || q.v === 0 || e === 'mira' && q.va < 0.4) {
      const w = Math.sin(t * TAU / 5.5 + q.fase * 3);   // cambio de peso cada 4-7 s
      const ww = w > 0.3 ? 1 : w < -0.3 ? -1 : w / 0.3; o.cad[0] = 2 + 3 * ww; o.cad[1] = -1 - 3 * ww; o.rod[0] = 4 + 4 * Math.max(0, -ww); o.rod[1] = 4 + 4 * Math.max(0, ww); o.torP = 3 * ww;
      if (q.parado === 'movil') { o.hom[0] = 42; o.codo[0] = 108; o.abd[0] = 8; o.hom[1] = 34; o.codo[1] = 100; o.hp = 24; }
      else if (q.parado === 'pareja' && Math.sin(t * 0.7 + q.fase * 5) > 0.1) { const g = Math.sin(t * 1.3 + q.fase) > 0 ? 1 : 0; o.hom[g] = 28; o.codo[g] = 92; o.abd[g] = 16; o.mano[g] = 1; o.ht = 8; }
      else if (e === 'mira') { o.hom[0] = o.hom[1] = -16; o.codo[0] = o.codo[1] = 46; o.abd[0] = o.abd[1] = 4; o.tr = 5; o.hp = 9 + 5 * Math.sin(t * 0.9 + q.fase); }      // manos atrás, algo inclinada hacia el cristal
      else if (q.parado === 'suelo') { o.cad[0] = 112; o.cad[1] = 104; o.rod[0] = 128; o.rod[1] = 118; o.pie[0] = o.pie[1] = 12; o.tr = 16; o.torP = 0; o.hom[0] = 46; o.hom[1] = 40; o.codo[0] = 60; o.codo[1] = 52; o.abd[0] = o.abd[1] = 10; o.hp = 8; o.baja = this._baja(o); }      // sentada en el suelo, con las rodillas recogidas y los brazos encima
      else if (q.parado === 'mar') { o.hom[0] = o.hom[1] = -12; o.codo[0] = o.codo[1] = 40; o.abd[0] = o.abd[1] = 5; o.hp = -4; }
    } else this._andar(o, q.u, 1, red);
    if (!red) o.resp = Math.sin(t * TAU * GENTE_V.resp + q.fase);
    o.hy += q.hy; o.torC += q.hc; return o;
  },
  // Ilda y Tano: respiran, miran a Vega si está cerca, gesticulan mientras suena su voz por la radio
  _poseNombre(S, quien, x, z, a, dt, t, red) {
    const o = this._quieta(S.pose), j = Jugador, habla = this.habla === quien && Interfaz.tRadio > 0;
    const dx = j.p.x - x, dz = j.p.z - z, d = Math.hypot(dx, dz), rel = anguloCorto(Math.atan2(dz, dx) - a) * GRA, mira = d < CFG.peatones.mira && Math.abs(rel) < 100 && !Vera.forzada;
    S.hy = tiende(S.hy, mira ? limita(rel, -75, 75) : 0, 0.12, dt);
    S.w = tiende(S.w, habla ? 1 : 0, 0.25, dt);
    if (habla && (S.tg -= dt) <= 0) { S.g = (S.g + 1) % 3; S.tg = 1.2 + 0.8 * ((t * 7.3) % 1); }
    const w = S.w;
    if (!red) o.resp = Math.sin(t * TAU * GENTE_V.resp + (quien === 'tano' ? 2 : 0));
    o.torC = limita(S.hy * 0.2, -15, 15); o.hy = S.hy - o.torC;
    if (quien === 'ilda') {
      if (Vera.forzada === 'juntas') { o.hom[1] = 8; o.abd[1] = 34; o.codo[1] = 46; o.hy = -14; o.ht = -6; }   // el brazo a la espalda de Vega
      const g = S.g, hg = g === 0 ? 28 : g === 1 ? 40 : 22, cg = g === 0 ? 92 : g === 1 ? 78 : 100;
      o.hom[0] = mezcla(o.hom[0], hg, w); o.codo[0] = mezcla(o.codo[0], cg, w); o.abd[0] = mezcla(o.abd[0], 16, w); o.mano[0] = w > 0.5 ? 1 : 0; o.ht = mezcla(o.ht, g === 1 ? -20 : 20, w * 0.9);
    } else {
      o.hom[1] = mezcla(o.hom[1], 62, w); o.codo[1] = mezcla(o.codo[1], 118, w); o.abd[1] = mezcla(o.abd[1], 22, w); o.walkie = w > 0.5 ? 1 : 0;
      const g = S.g, hg = g === 0 ? 52 : g === 1 ? 36 : 60, cg = g === 0 ? 8 : g === 1 ? 70 : 30;
      o.hom[0] = mezcla(o.hom[0], hg, w); o.codo[0] = mezcla(o.codo[0], cg, w); o.abd[0] = mezcla(o.abd[0], 30, w); o.mano[0] = w > 0.5 ? 1 : 0; o.hp = mezcla(o.hp, 4, w);
    }
    return o;
  },
  _empieza(b) { b.n = 0; },
  _acaba(b) { b.g.instanceCount = b.n; b.m.visible = b.n > 0; if (b.n) { for (const k of ['A', 'B', 'C', 'D']) { const a = b[k]; a.updateRange.offset = 0; a.updateRange.count = b.n * 4; a.needsUpdate = true; } } },
  cuadro(dt) {
    if (!this.listo) return;
    const B = this.b, P = CFG.peatones, Q = P[Dibujo.calidad] || P.media, red = Opciones.movimientoReducido, t = Juego.t, C = Camara, o = this._o;
    for (const k in B) this._empieza(B[k]);
    const cu = this.cuenta; cu.cerca = cu.medio = cu.lejos = cu.nombre = 0;
    // peatones: el nivel de cada uno, con 1 m de margen y solo fuera del centro de la pantalla (o ya muy pasado)
    const fx = C.fx, fy = C.fy, fz = C.fz, rc = Q.cerca[1], rm = Q.medio[1], rl = Q.lejos[1], mg = P.margen, cc = Math.cos(P.centro * RAD);
    if (C.y < 130) for (const q of Vida.peatones) {
      if (!q.vivo) { q.nivel = 3; continue; }
      const dx = q.x - C.x, dy = q.y + 1 - C.y, dz = q.z - C.z, d = Math.hypot(dx, dy, dz) || 1, fr = (dx * fx + dy * fy + dz * fz) / d;
      if (d > rl) { q.nivel = 3; continue; }
      if (d > 4 && fr < -0.35) { q.nivel = 3; continue; }     // a la espalda de la cámara
      const quiere = d < rc ? 0 : d < rm ? 1 : 2, fuera = fr < cc;
      let n = q.nivel ?? quiere;
      if (quiere !== n) { const lim = quiere > n ? (n === 0 ? rc : rm) : (quiere === 0 ? rc : rm), pasa = quiere > n ? d - lim : lim - d; if (fuera && pasa > mg || pasa > 3 || n === 3) n = quiere; }
      if (n === 0 && cu.cerca >= Q.cerca[0]) n = 1; if (n === 1 && cu.medio >= Q.medio[0]) n = 2; if (n === 2 && cu.lejos >= Q.lejos[0]) { q.nivel = 3; continue; }
      q.nivel = n; this._posePeaton(q, o, t, red); this._coloca(q.x, q.y, q.z, q.a, q.ap.alto);
      if (n === 0) { this.figura(q.ap, o, B.cerca, B.fina, 'c'); cu.cerca++; } else if (n === 1) { this.figura(q.ap, o, B.fina, B.fina, 'm'); cu.medio++; } else { this._lejos(q.ap, o, B.lejos); cu.lejos++; }
    }
    // sentados en los bancos: solo si queda sitio en el nivel medio, así el peor caso de triángulos no crece
    if (C.y < 60 && typeof Neon !== 'undefined' && Neon.activo && !Interiores.fijo) {
      const S = this.sentados && this._bk === (typeof Kit !== 'undefined' && Kit.bancos || null) ? this.sentados : this._bancos();
      const pelea = typeof Combate !== 'undefined' && Combate.enCombate();
      for (const q of S) {
        const dx = q.x - C.x, dz = q.z - C.z, d = Math.hypot(dx, q.y + 1 - C.y, dz); if (d > 48 || d > 4 && dx * fx + dz * fz < -0.35 * d || cu.medio >= Q.medio[0]) continue;
        // con una máquina peleando a menos de 30 m se encoge y se cubre la cabeza
        let susto = 0; if (pelea) for (const e of Enemigos.lista) if (e.vivo && Math.hypot(e.p.x - q.x, e.p.z - q.z) < 30) { susto = 1; break; }
        q.miedo = (q.miedo || 0) + (susto - (q.miedo || 0)) * Math.min(1, dt * 5); const m = q.miedo;
        this._posePeaton(q, o, t, red); this._sentado(o); o.hy += q.gira * (1 - m);
        if (q.parado === 'movil') { o.hom[0] = 30; o.codo[0] = 96; o.hom[1] = 22; o.codo[1] = 88; }      // sentada, el móvil va más bajo
        if (m > 0.01) { o.tr = mezcla(o.tr, 30, m); o.hp = mezcla(o.hp || 0, 24, m); o.nuca = m; o.hom[0] = mezcla(o.hom[0], 150, m); o.hom[1] = mezcla(o.hom[1], 150, m); o.codo[0] = mezcla(o.codo[0], 120, m); o.codo[1] = mezcla(o.codo[1], 120, m); o.abd[0] = mezcla(o.abd[0], 30, m); o.abd[1] = mezcla(o.abd[1], 30, m); }
        this._coloca(q.x, q.y, q.z, q.a, q.ap.alto);
        if (d < 9 && cu.cerca < Q.cerca[0]) { this.figura(q.ap, o, B.cerca, B.fina, 'c'); cu.cerca++; } else { this.figura(q.ap, o, B.fina, B.fina, 'm'); cu.medio++; }
      }
    }
    // pasajeros del vagón hueco (los pone Estaciones._cuadroVagon): sentados en los bancos o de pie
    for (const q of this.extra) {
      this._posePeaton(q, o, t, red); if (q.sentado) this._sentado(o);
      this._coloca(q.x, q.y, q.z, q.a, q.ap.alto);
      if (q.nivel === 0) { this.figura(q.ap, o, B.cerca, B.fina, 'c'); cu.cerca++; } else { this.figura(q.ap, o, B.fina, B.fina, 'm'); cu.medio++; }
    }
    // Ilda (M5 de luz, M6 y M7) y Tano en su azotea
    const I = Vida.ilda;
    if (I) {
      const h = I.holo || 0, ap = I.aparece === undefined ? 1 : I.aparece, M = h ? B.holo : B.nombre;
      if (h) Materiales.holo.uniforms.uHolo.value.set(h * (red ? ap : 1), red ? 9 : ap * 2.1, I.y, red ? 0 : Juego.t);   // aparece de abajo arriba (con movimiento reducido, fundido)
      const s = this._poseNombre(this.sIlda, 'ilda', I.x, I.z, I.a, dt, t, red); if (I.inclina) s.tr += I.inclina * GRA * 0.5;
      this._coloca(I.x, I.y, I.z, I.a, this.ilda.alto); this.figura(this.ilda, s, M, M, 'n'); cu.nombre++;
    }
    const T = Ciudad.sitios.tano;
    if (T && Math.hypot(T.x - C.x, T.z - C.z) < 90 && Math.abs(T.y - C.y) < 70) {
      const x = T.x + 3.8, z = T.z + 5, a = 0.35, s = this._poseNombre(this.sTano, 'tano', x, z, a, dt, t, red);
      this._coloca(x, T.y + 0.02, z, a, this.tano.alto); this.figura(this.tano, s, B.nombre, B.nombre, 'n'); cu.nombre++;
    }
    for (const k in B) this._acaba(B[k]);
  },
  // triángulos que pone la gente en este fotograma (para las pruebas)
  triangulos() { let s = 0; for (const k in this.b) s += this.b[k].n * this.b[k].tri; return s; },
};
