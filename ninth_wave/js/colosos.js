// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · lo enorme: El Dique (45 m), la Ola Cero (70 × 900 m), la lluvia de luz del final e Ilda.
// Las piezas del Dique miran a −z, como las máquinas; el origen del cuerpo está en el suelo, entre las orugas.
'use strict';
const Colosos = {
  empieza() {
    const E = Dibujo.escena; this.r = azar(3301);
    this.uD = Object.assign({ uFuga: { value: 0 } }, U);
    // aModo: 0 fijo · 4 piloto (brilla con el aviso) · 5 luz que se enciende · 6 banda de la oruga
    this.material = new THREE.ShaderMaterial({ uniforms: this.uD, side: THREE.DoubleSide, extensions: { derivatives: true }, vertexShader: `
attribute vec4 aCol; attribute vec4 iCol; attribute float aModo,aSucio; varying vec3 vP,vN,vC,vL,vM; varying vec3 vE;
void main(){ vec3 p=position; vL=p; vM=normal; vC=aCol.rgb*aCol.rgb*(1.-aSucio); vE=vec3(aCol.a<.5?aCol.a*20.:0.,iCol.g,aModo); if(aModo>3.5&&aModo<4.5) vE.x*=.4+iCol.r*2.6; if(aModo>4.5&&aModo<5.5) vE.x*=iCol.b;
  vec4 m=instanceMatrix*vec4(p,1.); vP=m.xyz; vN=mat3(instanceMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*m; }`,
      fragmentShader: GLSL_COMUN + GLSL_SOMBRA + `
varying vec3 vP,vN,vC,vL,vM; varying vec3 vE; uniform vec3 uVera; uniform float uFuga;
float trama(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }
void main(){ vec3 v=vP-uCam; float D=length(v); vec3 V=v/D,n=normalize(vN); if(dot(n,V)>0.) n=-n;
  vec3 s=uVera-uCam; float h=dot(v,s)/dot(s,s); if(h>.02&&h<.93&&trama()>smoothstep(.5,1.2,length(v-s*h))) discard;
  vec3 a=abs(vM); vec2 q=a.y>.7?vL.xz:a.x>a.z?vL.zy:vL.xy; float W=max(fwidth(q.x),fwidth(q.y));
  // chapas remachadas de 2,6 × 1,9 m, con tono propio, y regueros de óxido que bajan de las juntas
  vec2 g=q/vec2(5.4,3.1), id=floor(g), f=fract(g), b; float pa=azar1(id+vec2(vN.x>.5?3.:0.,11.)), mi=pa<.35?.5:pa<.6?.34:1.; if(mi<1.){ id.x+=.37*step(mi,f.x); f.x=f.x<mi?f.x/mi:(f.x-mi)/(1.-mi); b=min(f,1.-f)*vec2(5.4*mi,3.1); } else b=min(f,1.-f)*vec2(5.4,3.1); float lejos=smoothstep(.12,.5,W), ju=(1.-smoothstep(.025,.05+W,min(b.x,b.y)))*(1.-lejos);
  vec2 re=abs(fract(q/.38)-.5); float rem=(1.-smoothstep(.10,.16,length(re)))*step(min(b.x,b.y),.2)*step(.07,min(b.x,b.y))*smoothstep(.06,.02,W);
  vec4 r1=texture2D(uRuido,q*.041+vL.z*.013), r2=texture2D(uRuido,vec2(q.x*.23,q.y*.017)+.3); float tono=azar1(id+7.);
  vec3 c=vC; if(vE.x<=0.){ c*=.80+.22*tono*(1.-lejos)+.14*r1.r; float ox=smoothstep(.50,.72,r2.g*.62+r1.r*.42+.10*(1.-f.y)); c=mix(c,vec3(.30,.085,.028)*(.6+.8*r1.g),ox*.78*step(.02,a.x+a.z)); c=mix(c,c*.42,smoothstep(7.,0.,vL.y+3.*r1.r)*.75*step(vP.y,14.)); c*=1.-.55*ju; c+=rem*.05; }
  float sh=sombra(vP,n); vec3 r=reflect(V,n); r.y=abs(r.y); float fr=pow(1.-abs(dot(V,n)),3.);
  vec3 o=c*(luzDe(n,.95,sh)+uHalo*.10)+cielo(normalize(r))*(.03+.30*fr)+c*vE.x; o+=uHalo*fr*.28*(.35+.65*max(0.,dot(V,uSol)));
  // pocos chorros grandes: cada uno nace en una junta, se abre al caer y llega hasta abajo. Cuanto más roto, más y más anchos
  float cx=q.x/6.2+.35, ci=floor(cx), cu=(fract(cx)-.5)*6.2, ca=azar1(vec2(ci+31.,vN.x>.5?3.:vN.z>.5?5.:1.)), cy=9.+floor(azar1(vec2(ci,17.))*8.)*3.1, cae=max(0.,cy-vL.y);
  float an=(.6+.05*cae)*(.7+.6*min(uFuga,1.5)), ve=texture2D(uRuido,vec2(q.x*.16,vL.y*.018+uT*.55)).g, vf=texture2D(uRuido,vec2(q.x*.5,vL.y*.05+uT*1.1)).r;
  float fu=min(1.,uFuga*2.)*step(1.-.52*min(1.,uFuga)-.25*max(0.,uFuga-1.),ca)*step(.02,a.x+a.z)*step(a.y,.7)*step(.01,cae)*smoothstep(an,an*.55,abs(cu)+(vf-.5)*.9);
  o=mix(o,(mix(vec3(.02,.55,.46),vec3(.55,1.25,1.05),smoothstep(.4,.66,ve*.6+vf*.45))*(uAmbC*1.1+uSolColor*.3+.14)*1.5),fu*.92*step(vE.x,0.));
  o+=vec3(1.4,1.3,1.1)*vE.y*(.15+fr); gl_FragColor=vec4(conNiebla(min(o,vec3(20.)),vP),1.); }` });
    const N = (M, n, s = true) => { const q = M.geometria(), m = new THREE.InstancedMesh(q, this.material, n); m.frustumCulled = false; m.count = 0; m.visible = false; const at = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); at.setUsage(THREE.DynamicDrawUsage); q.setAttribute('iCol', at); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (s) m.layers.enable(4); E.add(m); return m; };
    this.m = { cuerpo: N(this._cuerpo(), 1), cabeza: N(this._cabeza(), 1), persiana: N(this._persiana(), 5), turbina: N(this._turbina(), 1), tramo: N(this._tramo(), 6), codo: N(this._codo(), 6), puño: N(this._puño(), 2), cerrojo: N(this._cerrojo(), 3), tapa: N(this._tapa(), 3), muro: N(this._muro(), 2) };
    this._aguaBrazo(); this._ola(); this._lluvia();
    Dibujo.extras.push(...Object.values(this.m), this.ola, this.gotas);   // Ilda (en persona y de luz) la dibuja gente.js
    this._oye();
  },
  BL: '#cfc8b9', GR: '#8d949a', OS: '#333e46', NE: '#20282e', OX: '#8f4a2c', OR: '#e0a53a', RO: '#e23d4b',
  _b(M, x, y, z, w, h, d, b, c) { Maquinas._bisel(M, x, y, z, w, h, d, b, c); },
  _t(M, de, a, r, N = 10, r2) { Maquinas._tubo(M, { de, a, r, r2, N }); },
  // franja de peligro: rayas inclinadas doradas y oscuras en una cara frontal
  _franja(M, x0, x1, y0, y1, z, paso = 1.1) { const h = y1 - y0; let i = 0; for (let x = x0; x < x1 - 0.01; x += paso, i++) { const a = x, b = Math.min(x1, x + paso), q = Math.min(h * 0.6, x1 - b); M.color(i % 2 ? this.NE : this.OR, 0.7); M.cara([a, y0, z], [b, y0, z], [b + q, y1, z], [a + Math.min(h * 0.6, x1 - a), y1, z], [0, 0, -1], 0); } },
  _baranda(M, x0, z0, x1, z1, y) { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.6)); M.color(this.OR, 0.7); for (let i = 0; i <= n; i++) { const t = i / n, x = mezcla(x0, x1, t), z = mezcla(z0, z1, t); this._t(M, [x, y, z], [x, y + 1.1, z], 0.045, 4); } for (const h of [0.55, 1.1]) this._t(M, [x0, y + h, z0], [x1, y + h, z1], 0.045, 4); },
  // oruga: cinta cerrada con tacos, ruedas y guardabarros
  _oruga(M, cx, w) {
    const L = 6.6, R = 2.5, n = 44, P = [], per = 4 * L + TAU * R;
    for (let i = 0; i < n; i++) { let s = i / n * per; if (s < 2 * L) P.push([-L + s, 2 * R, 0, 1]); else if ((s -= 2 * L) < PI * R) { const a = s / R; P.push([L + Math.sin(a) * R, R + Math.cos(a) * R, Math.sin(a), Math.cos(a)]); } else if ((s -= PI * R) < 2 * L) P.push([L - s, 0, 0, -1]); else { const a = (s - 2 * L) / R; P.push([-L - Math.sin(a) * R, R - Math.cos(a) * R, -Math.sin(a), -Math.cos(a)]); } }
    for (let i = 0; i < n; i++) {
      const A = P[i], B = P[(i + 1) % n], e = i % 2 ? 0.28 : 0, W = w / 2; M.color(i % 2 ? this.NE : this.OS, 0.7); const q = (p, x) => [x, p[1] + p[3] * e, p[0] + p[2] * e];
      M.cara(q(A, cx - W), q(A, cx + W), q(B, cx + W), q(B, cx - W), [0, (A[3] + B[3]) / 2, (A[2] + B[2]) / 2], 0); for (const s of [-1, 1]) M.cara(q(A, cx + s * W), q(B, cx + s * W), [cx + s * W, R, limita(B[0], -L, L)], [cx + s * W, R, limita(A[0], -L, L)], [s, 0, 0], 0);
    }
    for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = -L + i * L / 2; M.color(this.GR, 0.7); this._t(M, [cx + s * (w / 2 - 0.1), R, z], [cx + s * (w / 2 + 0.28), R, z], i % 4 ? 1.35 : 1.95, 18); M.color(this.OX, 0.7); this._t(M, [cx + s * (w / 2 + 0.2), R, z], [cx + s * (w / 2 + 0.5), R, z], 0.5, 10); }
  },
  _cuerpo() {
    const M = new Moldes(), { BL, GR, OS, NE, OX, OR } = this;
    for (const s of [-1, 1]) {
      const x = 10 * s; this._oruga(M, x - 2.9, 4.2); this._oruga(M, x + 2.9, 4.2);
      this._b(M, x, 3.6, 0, 8.6, 3.2, 10.5, 0.5, OS); this._b(M, x, 6.4, 0, 7.4, 8.2, 8, 0.6, BL); this._b(M, x, 13.6, 0, 9, 3.6, 9.4, 0.6, GR); this._b(M, x, 7.4, -4.1, 5.6, 5.4, 1, 0.3, GR); this._franja(M, x - 2.6, x + 2.6, 7.7, 8.8, -4.63, 0.9);
      for (const z of [-3.4, 3.4]) for (const q of [-1, 1]) { M.color(GR, 0.7); this._t(M, [x + q * 4.4, 5.6, z], [x + q * 4.4, 13.8, z], 0.42, 10); M.color(OS, 0.7); this._t(M, [x + q * 4.4, 5.4, z], [x + q * 4.4, 9.6, z], 0.66, 10); }
      M.color('#ffc069', 0.22); for (let i = 0; i < 3; i++) M.caja(x - 1.8 + i * 1.8, 11.2, -4.06, 0.9, 0.7, 0.16, 0);
    }
    // cadera, torso con el hueco de la turbina, viga de hombros
    this._b(M, 0, 16.4, 0.4, 27, 4, 13.4, 0.7, BL); this._franja(M, -12.6, 12.6, 16.9, 18.1, -6.35, 1.4); this._b(M, 0, 14.2, 0.5, 9, 2.6, 8, 0.5, OS);
    this._b(M, 0, 20, 5, 26, 13, 5.6, 0.7, BL); for (const s of [-1, 1]) { this._b(M, 11.6 * s, 20, -0.2, 4.2, 13, 13, 0.6, BL); this._b(M, 13.9 * s, 21.4, 0, 1.3, 10, 8.4, 0.35, GR); M.color('#ffc069', 0.2); for (let i = 0; i < 4; i++) M.caja(14.58 * s, 22.6 + i * 2.1, -2.2, 0.08, 0.8, 1.7, 0); M.color(OX, 0.7); for (const z of [-4.6, -5.6]) this._t(M, [9.2 * s, 20.4, z], [9.2 * s, 32.6, z], 0.26, 8); }
    this._b(M, 0, 32.4, 0.4, 27.4, 4.3, 13.6, 0.7, BL); this._franja(M, -12.8, 12.8, 33.0, 34.0, -6.45, 1.4); M.color(NE, 0.7); M.caja(0, 20, 2, 19, 12.6, 0.4, 0);
    // embocadura de la turbina: tres aros y el fondo rojo
    const aro = (R, g, z, d, c) => { const n = 32; M.color(c, 0.7); for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, p = (t, r, w) => [Math.cos(t) * r, 26.6 + Math.sin(t) * r, w], m = (a + b) / 2; M.cara(p(a, R, z), p(b, R, z), p(b, R + g, z), p(a, R + g, z), [0, 0, -1], 0); M.cara(p(a, R, z), p(b, R, z), p(b, R, z + d), p(a, R, z + d), [-Math.cos(m), -Math.sin(m), 0], 0); M.cara(p(a, R + g, z), p(b, R + g, z), p(b, R + g, z + d), p(a, R + g, z + d), [Math.cos(m), Math.sin(m), 0], 0); } };
    aro(4.8, 1.1, -5.6, 4, GR); aro(5.7, 0.5, -6.1, 1, OX); M.color(this.RO, 0.24); { const n = 32, o = M.v(0, 26.6, -0.6, 0, 0, -1, 5), k = M.p.length / 3; for (let i = 0; i <= n; i++) { const a = i / n * TAU; M.v(Math.cos(a) * 4.9, 26.6 + Math.sin(a) * 4.9, -0.6, 0, 0, -1, 5); } for (let i = 0; i < n; i++) M.ix.push(o, k + i, k + i + 1); }
    // hombros: pórticos con celosía, focos y barandillas para dar escala
    for (const s of [-1, 1]) {
      const x = 16.6 * s; this._b(M, x, 31.6, 0, 6.4, 7.4, 9.4, 0.6, BL); M.color(OS, 0.7); this._t(M, [x - 3.6, 35.5, -2], [x + 3.6, 35.5, -2], 2.3, 20); M.color(OX, 0.7); this._t(M, [x - 3.8, 35.5, -2], [x + 3.8, 35.5, -2], 1.1, 14);
      M.color(OR, 0.7); for (const z of [-3.6, 3.6]) { this._t(M, [x - 2.4, 39, z], [x - 1.5, 45.4, z * 0.5], 0.24, 6); this._t(M, [x + 2.4, 39, z], [x + 1.5, 45.4, z * 0.5], 0.24, 6); this._t(M, [x - 2.1, 41, z * 0.86], [x + 1.8, 43.4, z * 0.66], 0.15, 5); this._t(M, [x + 2.1, 41, z * 0.86], [x - 1.8, 43.4, z * 0.66], 0.15, 5); } this._b(M, x, 45, 0, 4.4, 1.2, 5, 0.25, GR); M.color(NE, 0.7); this._t(M, [x, 45.2, -1.6], [x, 37.8, -3.2], 0.09, 5);
      for (const q of [-1, 1]) { M.color(OS, 0.7); this._t(M, [x + q * 1.4, 45.4, -2.3], [x + q * 1.4, 45.4, -3.1], 0.62, 12); M.color('#ffe6b8', 0.42); this._t(M, [x + q * 1.4, 45.4, -3.1], [x + q * 1.4, 45.4, -3.16], 0.5, 12); }
      this._baranda(M, x - 3, -4.5, x + 3, -4.5, 39); this._baranda(M, 8 * s, -6.2, 13 * s, -6.2, 36.7);
      M.color(this.RO, 0.3); M.bola(x, 46.5, 0, 0.36, 0.36, 0.36, 10, 6, 4);
    }
    // espalda: depósitos, chimeneas y tubos; delante, escalerilla
    for (const x of [-7, 0, 7]) { M.color(x ? GR : OX, 0.7); this._t(M, [x, 21.5, 9.6], [x, 31.5, 9.6], 2.6, 18); M.bola(x, 31.5, 9.6, 2.6, 1.3, 2.6, 18, 6); } for (const x of [-4.4, 4.4]) { M.color(OS, 0.7); this._t(M, [x, 30, 6.4], [x, 47.5, 7.2], 1.1, 14, 0.85); M.color(this.RO, 0.1); this._t(M, [x, 46.6, 7.16], [x, 46.9, 7.17], 0.96, 14); }
    M.color(GR, 0.7); for (const x of [-9.6, -8.9]) this._t(M, [x, 6, -4.75], [x, 16.8, -6.6], 0.07, 4); for (let i = 0; i < 14; i++) { const t = i / 13; this._t(M, [-9.6, 6 + t * 10.8, -4.75 - t * 1.85], [-8.9, 6 + t * 10.8, -4.75 - t * 1.85], 0.05, 4); }
    M.color(OS, 0.7); this._t(M, [0, 36, 1], [0, 37.4, 1], 2.1, 18, 1.7); this._baranda(M, -7, -6.2, -3, -6.2, 36.7); this._baranda(M, 3, -6.2, 7, -6.2, 36.7);
    return M;
  },
  _cabeza() {                                              // origen en el cuello
    const M = new Moldes(), { BL, GR, OS, NE } = this; this._b(M, 0, 0, 0, 7.4, 1.5, 5.6, 0.35, OS); this._b(M, 0, 3.2, 0, 7.4, 1.2, 5.8, 0.4, BL); for (const s of [-1, 1]) this._b(M, 3.3 * s, 1.3, 0.2, 0.8, 2.1, 5, 0.2, BL); this._b(M, 0, 1.3, 2.2, 6.6, 2.1, 1.2, 0.2, BL);
    M.color('#ffb35c', 0.34); M.caja(0, 1.45, -2.5, 5.9, 1.8, 0.06, 0); M.color('#ffd9a0', 0.12); M.caja(0, 1.45, 1.55, 5.9, 1.8, 0.06, 0); M.color(NE, 0.7); for (const x of [-1.7, 0, 1.7]) M.caja(x, 1.4, -2.58, 0.14, 1.9, 0.14, 0);
    M.color('#241612', 0.7); M.bola(0.75, 2.0, -2.56, 0.34, 0.75, 0.06, 12, 8); M.bola(0.62, 2.85, -2.56, 0.2, 0.22, 0.06, 10, 8); M.bola(0.84, 2.93, -2.56, 0.1, 0.1, 0.05, 8, 6);   // Ilda de perfil, con el moño
    for (const b of [0, 0.06]) this._t(M, [0.62, 2.45 - b, -2.57], [-0.2, 2.2 - b, -2.57], 0.07, 5); M.color('#4a555b', 0.7); this._t(M, [-0.28, 1.0, -2.57], [-0.2, 2.45, -2.57], 0.06, 5);   // los brazos en la palanca
    this._b(M, 0, 3.5, -3.1, 7, 0.28, 1.5, 0.08, GR); M.color(GR, 0.7); this._t(M, [-2.6, 4.3, 1.4], [-2.9, 7.6, 1.8], 0.09, 5); this._t(M, [-2.2, 4.3, 1.4], [-2.1, 6.4, 1.7], 0.06, 5); M.color(this.RO, 0.3); M.bola(2.4, 4.6, 0.6, 0.45, 0.5, 0.45, 12, 8, 4); for (const s of [-1, 1]) { M.color(OS, 0.7); this._t(M, [2.9 * s, 0.75, -2.7], [2.9 * s, 0.75, -3.2], 0.5, 12); M.color('#ffe6b8', 0.4); this._t(M, [2.9 * s, 0.75, -3.2], [2.9 * s, 0.75, -3.25], 0.4, 12); }
    return M;
  },
  _persiana() { const M = new Moldes(); this._b(M, 0, 0, 0, 3.74, 12.2, 0.5, 0.14, this.BL); for (const s of [-1, 1]) { this._b(M, 0, 0.5, 0.3 * s, 2.7, 11.2, 0.16, 0.05, this.GR); this._franja(M, -1.5, 1.5, 5.4, 6.5, -0.4, 0.6); } M.color(this.RO, 0.12); M.caja(0, 10.6, -0.42, 2.2, 0.16, 0.05, 4); return M; },
  _turbina() {
    const M = new Moldes(); M.color(this.OS, 0.7); M.bola(0, 0, -0.5, 1.25, 1.25, 1.7, 20, 12); M.color(this.OR, 0.7); M.bola(0, 0, -2.05, 0.34, 0.34, 0.34, 12, 8);
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, c = Math.cos(a), s = Math.sin(a), P = (r, w, z) => [c * r - s * w, s * r + c * w, z], F = [[1, 0.5, 0.7], [2.6, 0.95, 0.6], [4.5, 1.25, 0.35]]; for (let k = 0; k < 2; k++) { const [r, w, z] = F[k], [R, W, Z] = F[k + 1]; M.color(k ? this.GR : '#b4b9ba', 0.7); M.cara(P(r, -w, z), P(r, w, -z), P(R, W, -Z), P(R, -W, Z), [-s * 0.5, c * 0.5, -0.7], 0); } M.color(this.OR, 0.7); M.cara(P(4.1, -1.2, 0.38), P(4.1, 1.2, -0.42), P(4.5, 1.25, -0.37), P(4.5, -1.25, 0.33), [0, 0, -1], 0); }
    return M;
  },
  // tramo de grúa: 19 m hacia −z, celosía debajo y lomo plano encima; el agua del lomo va aparte (agua)
  _tramo() {
    const M = new Moldes(), L = 19, W = 2.3, H = 3.4, { OS, GR, NE } = this; M.color('#5f6c72', 0.7); M.caja(0, 0.25, -L / 2, 5.2, 0.3, L, 0); M.color(NE, 0.7); for (const s of [-1, 1]) M.caja(2.45 * s, 0.5, -L / 2, 0.3, 0.22, L, 0); for (let i = 0; i < 8; i++) M.caja(0, 0.555, -1.2 - i * 2.4, 3.6, 0.03, 0.34, 0);
    M.color(GR, 0.7); for (const s of [-1, 1]) { this._t(M, [W * s, 0.05, 0], [W * s, 0.05, -L], 0.3, 8); this._t(M, [W * 0.62 * s, -H, -1.2], [W * 0.62 * s, -H, -L + 1.2], 0.34, 8); } const n = 7; for (let i = 0; i < n; i++) { const a = -1.2 - (L - 2.4) * i / n, b = -1.2 - (L - 2.4) * (i + 1) / n; M.color(i % 2 ? GR : this.OX, 0.7); for (const s of [-1, 1]) { this._t(M, [W * s, 0, a], [W * 0.62 * s, -H, b], 0.16, 6); this._t(M, [W * 0.62 * s, -H, a], [W * s, 0, b], 0.16, 6); } this._t(M, [-W * 0.62, -H, a], [W * 0.62, -H, b], 0.13, 5); }
    M.color(OS, 0.7); this._t(M, [0, -1.3, -2], [0, -1.6, -L * 0.6], 0.72, 12); M.color(GR, 0.7); this._t(M, [0, -1.6, -L * 0.6], [0, -1.3, -L + 1.5], 0.42, 10); return M;
  },
  _codo() { const M = new Moldes(); M.color(this.OS, 0.7); this._t(M, [-2.9, -1, 0], [2.9, -1, 0], 2.1, 22); for (const s of [-1, 1]) { M.color(this.OX, 0.7); this._t(M, [2.8 * s, -1, 0], [3.15 * s, -1, 0], 1.5, 18); M.color(this.OR, 0.7); this._t(M, [3.1 * s, -1, 0], [3.3 * s, -1, 0], 0.6, 12); } return M; },
  _puño() {
    const M = new Moldes(), { OS, GR, OR, NE } = this; this._b(M, 0, -4.4, 0, 8.4, 4.9, 8.4, 0.7, GR); this._b(M, 0, -5.3, 0, 6.8, 1.2, 6.8, 0.4, OS); this._b(M, 0, 0.2, 0, 5.6, 0.5, 6.4, 0.15, OR);
    for (let k = 0; k < 4; k++) { const a = k * PI / 2, c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < 6; i++) { const x = -3.3 + i * 1.1; M.color(i % 2 ? NE : OR, 0.7); const P = (u, y) => [c * u - s * 4.24, y, s * u + c * 4.24]; M.cara(P(x, -3.4), P(x + 1.1, -3.4), P(x + 1.1, -1.2), P(x, -1.2), [-s, 0, c], 0); } }
    M.color(this.RO, 0.2); for (const x of [-3.4, 3.4]) for (const z of [-3.4, 3.4]) M.bola(x, 0.5, z, 0.3, 0.3, 0.3, 8, 6, 4); return M;
  },
  _cerrojo() { const M = new Moldes(); M.color('#a82433', 0.7); this._t(M, [0, 0, 1.8], [0, 0, -0.9], 1.75, 26); M.color(this.RO, 0.14); this._t(M, [0, 0, -0.9], [0, 0, -1.0], 1.35, 24); M.color(this.OS, 0.7); this._t(M, [0, 0, 1.9], [0, 0, 0.5], 2.25, 26); this._t(M, [-1.2, 0, -1.2], [1.2, 0, -1.2], 0.22, 8); this._t(M, [0, -1.2, -1.2], [0, 1.2, -1.2], 0.22, 8); M.color('#35e0c2', 0.22); const n = 30; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; this._t(M, [Math.cos(a) * 2.05, Math.sin(a) * 2.05, -0.2], [Math.cos(b) * 2.05, Math.sin(b) * 2.05, -0.2], 0.17, 5); } return M; },
  _tapa() { const M = new Moldes(); this._b(M, 0, 0, 0, 6.2, 6.4, 0.9, 0.2, this.GR); this._b(M, 0, 1.6, -0.45, 4.6, 3.2, 0.3, 0.1, this.BL); this._franja(M, -2.9, 2.9, 0.25, 1.25, -0.47, 0.75); this._franja(M, -2.9, 2.9, 5.15, 6.15, -0.47, 0.75); M.color(this.OS, 0.7); for (const y of [0.4, 6]) this._t(M, [-3.4, y, 0.5], [3.4, y, 0.5], 0.25, 8); return M; },
  _muro() { const M = new Moldes(); this._b(M, 0, 0, 0, 22, 14, 3.2, 0.5, this.BL); for (let i = 0; i < 5; i++) this._b(M, -8.8 + i * 4.4, 0, 0, 0.9, 14.6, 4, 0.2, this.GR); M.color(this.RO, 0.7); for (const s of [-1, 1]) M.caja(0, 9.6, 1.72 * s, 21, 0.7, 0.1, 0); this._franja(M, -10.6, 10.6, 12.6, 13.6, -1.64, 1.2); M.color('#ffc069', 0.25); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) M.caja(-6.6 + i * 4.4, 11, 1.66 * s, 1.6, 0.4, 0.08, 0); return M; },
  // ---- la Ola Cero
  _ola() {
    const PF = [[-3.2, 0], [-2.4, 0.14], [-1.6, 0.42], [-0.95, 0.72], [-0.45, 0.93], [-0.12, 1], [0.12, 0.985], [0.28, 0.93], [0.37, 0.845], [0.335, 0.80], [0.2, 0.80], [0.06, 0.74], [-0.05, 0.62], [-0.1, 0.48], [-0.07, 0.33], [0.03, 0.19], [0.2, 0.08], [0.46, 0.02], [0.8, 0]], K = 4, A = 220, p = [], ix = [];
    const filas = []; for (let i = 0; i < PF.length - 1; i++) for (let k = 0; k < K; k++) { const t = k / K, P = j => PF[limita(j, 0, PF.length - 1)], c = j => { const a = P(i - 1)[j], b = P(i)[j], d = P(i + 1)[j], e = P(i + 2)[j]; return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); }; filas.push([c(0), c(1), (i + t) / (PF.length - 1)]); } filas.push([...PF[PF.length - 1], 1]);
    const V = filas.length, w = []; for (let i = 0; i <= A; i++) { const s = i / A * 2 - 1, z = Math.sign(s) * Math.pow(Math.abs(s), 1.35); for (const f of filas) { p.push(f[0], f[1], z); w.push(f[2]); } } for (let i = 0; i < A; i++) for (let k = 0; k < V - 1; k++) { const q = i * V + k; ix.push(q, q + 1, q + V + 1, q, q + V + 1, q + V); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('aV', new THREE.Float32BufferAttribute(w, 1)); g.setIndex(ix);
    this.uW = Object.assign({ uX: { value: 0 }, uAlto: { value: 70 }, uRompe: { value: 0 }, uMedio: { value: 0 } }, U);
    this.ola = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.uW, side: THREE.DoubleSide, extensions: { derivatives: true }, vertexShader: `
attribute float aV; varying vec3 vP; varying vec4 vD; uniform float uX,uAlto,uRompe,uT,uMedio; uniform sampler2D uRuido;
void main(){ float z=uMedio+position.z*460., e=abs(position.z); vec4 r=texture2D(uRuido,vec2(z*.0021+uT*.006,.37)); vec4 r2=texture2D(uRuido,vec2(z*.011-uT*.02,aV*.7+uT*.03));
  float H=uAlto*(1.-.5*pow(e,2.6))*(.84+.34*r.r)*(1.-.75*uRompe*uRompe), f=(r.g-.5)*26.*(1.-e*.5); float cara=smoothstep(.25,.4,aV)*(1.-smoothstep(.9,1.,aV));
  vec3 p=vec3(uX+f+position.x*H*(1.+.1*sin(z*.02+uT*.3)),-2.2+position.y*H,z); p.x+=(r2.g-.5)*7.*cara; p.y+=(r2.r-.5)*5.*cara*smoothstep(.1,.5,position.y); vP=p; vD=vec4(aV,position.y,H,e); gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: GLSL_COMUN + `
varying vec3 vP; varying vec4 vD; uniform float uRompe,uX,uMedio;
void main(){ vec3 v=vP-uCam; float D=length(v); vec3 V=v/D, n=normalize(cross(dFdx(vP),dFdy(vP))); if(dot(n,V)>0.) n=-n;
  float h=vD.y, a=vD.x, arco=a*vD.z*3.2;                                   // el agua sube por la cara: las vetas van de la base a la cresta
  vec4 r1=texture2D(uRuido,vec2(vP.z*.018,arco*.0045+uT*.085)), r2=texture2D(uRuido,vec2(vP.z*.062+r1.g*.2,arco*.012+uT*.19)), r3=texture2D(uRuido,vec2(vP.z*.21,arco*.045+uT*.42));
  n=normalize(n+vec3(0.,(r2.g-.5)*.5,(r2.r-.5)*1.1+(r3.g-.5)*.6)*.55);
  vec3 hondo=vec3(.0055,.0305,.0437), claro=vec3(.0284,.2122,.2384), luz=uAmbC*1.25+uSolColor*.5+.05; float fina=smoothstep(.42,.97,h)*smoothstep(.22,.5,a);
  vec3 c=mix(hondo*2.2,claro,smoothstep(.02,.95,h+.12*(r1.r-.5)))*luz; c+=vec3(.03,.42,.37)*fina*fina*(uAmbC+uHorizonte*.9+uSolColor*.4)*(.6+.7*r2.r);
  vec3 r=reflect(V,n); r.y=abs(r.y); c+=cielo(normalize(r))*(.05+.45*pow(1.-abs(dot(V,n)),3.))*.8; c*=.75+.45*r1.r;
  float veta=smoothstep(.56,.70,r2.r*.55+r1.b*.22+r3.r*.28)*smoothstep(.0,.25,h), labio=smoothstep(.40,.46,a+.05*(r3.g-.5)+.03*(r2.r-.5))*(1.-smoothstep(.50,.60,a+.10*(r2.g-.5))), pie=smoothstep(.20,.02,h+.10*(r2.r-.5))*smoothstep(.6,.8,a);
  float lomo=(1.-smoothstep(.22,.32,a))*smoothstep(.62,.75,r1.r*.6+r3.r*.5)*.5; float fo=clamp(max(max(labio*(.55+.8*r3.r),veta*.42),max(pie*(.5+.8*r3.g),lomo)),0.,1.);
  c=mix(c,vec3(.74,.97,.90)*(uAmbC*1.15+uSolColor*.55+uHorizonte*.22+.03)*(.72+.5*r3.b),fo);
  if(uRompe>0.){ float w=r1.r*.5+r2.g*.35+r3.r*.3, k=uRompe*2.1-abs(vP.z-uMedio)/460.*.75-(1.-h)*.12, q=k-w; if(q>.16) discard; float b=smoothstep(-.30,.12,q); vec3 gl=mix(vec3(.12,1.8,1.4),vec3(2.9,1.9,.75),smoothstep(.35,.65,r2.b*.5+r1.g*.5)); c=mix(c,gl*(.8+b*1.1),b*.85); c+=gl*.28*uRompe*smoothstep(.45,.7,r2.r); }
  vec3 lej=conNiebla(c,vP); float base=smoothstep(22.,0.,vP.y)*.55*smoothstep(30.,160.,D); gl_FragColor=vec4(mix(mix(c,lej,.62),colorNiebla(V),base*(1.-uRompe)),1.); }` })); this.ola.frustumCulled = false; this.ola.visible = false; Dibujo.escena.add(this.ola);
  },
  // lluvia de luz sobre toda la ciudad: se mueve sola en la tarjeta gráfica
  _lluvia() {
    const n = 5200, p = new Float32Array(n * 3), s = new Float32Array(n), r = this.r; for (let i = 0; i < n; i++) { p[i * 3] = r(); p[i * 3 + 1] = r(); p[i * 3 + 2] = r(); s[i] = r(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aS', new THREE.BufferAttribute(s, 1));
    this.uL = Object.assign({ uK: { value: 0 }, uAlto: { value: 720 } }, U); this.kLluvia = 0; this.tLluvia = 0;
    this.gotas = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: this.uL, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: `attribute float aS; uniform float uT,uK,uAlto; uniform vec3 uCam; varying vec2 vC; varying vec3 vP;
void main(){ vec3 L=vec3(520.,210.,520.), p=position*L; p.y-=uT*(9.+aS*13.); p.x+=sin(uT*.7+aS*40.)*3.; p=uCam+mod(p-uCam,L)-L*.5; vP=p; vec4 q=viewMatrix*vec4(p,1.); float d=-q.z; gl_Position=projectionMatrix*q; gl_PointSize=clamp((.16+aS*.34)*uAlto*projectionMatrix[1][1]/max(.5,d),1.4,26.); vC=vec2(aS,smoothstep(1.5,9.,d)*smoothstep(255.,170.,d)*uK); }`,
      fragmentShader: 'varying vec2 vC; varying vec3 vP; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=length(q*vec2(1.5,1.)); if(r>1.) discard; vec3 c=fract(vC.x*7.3)<.55?vec3(2.4,1.5,.6):vec3(.15,1.8,1.35); gl_FragColor=vec4(c*pow(1.-r,1.6)*vC.y*1.5,1.); }' })); this.gotas.frustumCulled = false; this.gotas.renderOrder = 6; this.gotas.visible = false; Dibujo.escena.add(this.gotas);
  },

  // ---- sucesos: polvo, chapas, agua
  _nube(x, y, z, n, f, R, color = 4, tam = 2) { const r = this.r; for (let i = 0; i < n; i++) { const a = r() * TAU, d = R * Math.sqrt(r()); Efectos.pon(x + Math.cos(a) * d, y + r() * 1.5, z + Math.sin(a) * d, Math.cos(a) * f * (0.3 + r()), f * 0.25 * r(), Math.sin(a) * f * (0.3 + r()), tam * (0.5 + r()), 1.2 + r() * 1.6, color, 1, -0.25, 1.4); } },
  _agua(x, y, z, n, f, R) { const r = this.r; for (let i = 0; i < n; i++) { const a = r() * TAU, v = f * (0.3 + r() * 0.8); Efectos.pon(x + (r() - 0.5) * R, y + (r() - 0.5) * R, z + (r() - 0.5) * R, Math.cos(a) * v, v * (0.4 + r()), Math.sin(a) * v, 0.04 + r() * 0.16, 0.9 + r() * 1.1, r() < 0.25 ? 3 : 0, 1, 16, 0.5); } },
  _chapas(x, y, z, n, f, tam) { for (let i = 0; i < n; i++) Maquinas.chapa(x + (this.r() - 0.5) * 5, y + (this.r() - 0.5) * 5, z + (this.r() - 0.5) * 5, f * (0.4 + this.r()), 5 + this.r() * 8, (this.r() - 0.5) * f, tam); },
  _aguaBrazo() {
    const t = this.m.tramo, g = new THREE.BufferGeometry(), L = -19; g.setAttribute('position', new THREE.Float32BufferAttribute([-2.3, 0.62, 0, 2.3, 0.62, 0, 2.3, 0.62, L, -2.3, 0.62, L], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.setAttribute('iCol', t.geometry.attributes.iCol);
    const a = this.agua = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: U, transparent: true, side: THREE.DoubleSide, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexShader: 'attribute vec4 iCol; varying vec3 vP; varying vec2 vQ; varying float vA; void main(){ vec4 p=instanceMatrix*vec4(position,1.); vP=p.xyz; vQ=position.xz; vA=iCol.x; gl_Position=projectionMatrix*viewMatrix*p; }',
      fragmentShader: GLSL_COMUN + `varying vec3 vP; varying vec2 vQ; varying float vA;
void main(){ float b=abs(vQ.x)/2.3; vec4 r=texture2D(uRuido,vec2(vQ.x*.09,vQ.y*.022+uT*.42)), q=texture2D(uRuido,vec2(vQ.x*.21+r.g*.1,vQ.y*.05+uT*.75)); float v=smoothstep(.45,.72,r.r*.55+q.g*.5), o=smoothstep(1.,.78,b+.16*(q.r-.5));
 vec3 c=mix(vec3(.02,.55,.46),vec3(.45,1.2,1.),v)*(uAmbC*1.1+uSolColor*.3+.12)*(1.+1.9*vA)+vec3(.04,.9,.7)*pow(b,4.)*.5*(.4+vA); gl_FragColor=vec4(conNiebla(c,vP),o*(.72+.28*vA)); }` }), 6);
    a.instanceMatrix = t.instanceMatrix; a.frustumCulled = false; a.renderOrder = 2; a.visible = false; Dibujo.escena.add(a); Dibujo.extras.push(a);
  },
  _oye() {
    const cu = Eventos.cuando.bind(Eventos), j = Jugador;
    cu('dique', (q, o) => {
      const J = Jefe;
      if (q === 'puño') { const d = Math.hypot(o.m.x - j.p.x, o.m.z - j.p.z); this._nube(o.m.x, 0.2, o.m.z, 70, 15, 4, 4, 2.2); Efectos.anillo(o.m.x, 0.4, o.m.z, 0, 1, 0, 3, 17, 0.6, 2); this._chapas(o.m.x, 1, o.m.z, 10, 8, 1.3); Camara.golpe(2.2 * (1 - tramo(d, 10, 110)) + 0.2); }
      else if (q === 'cerrojo') { Camara.golpe(2); this._agua(J.x + 9, 22, J.z, 160, 14, 8); this._chapas(j.p.x - 2, j.p.y, j.p.z, 24, 10, 2); }
      else if (q === 'planta') { Camara.golpe(3); this._nube(J.x + 6, 0.3, 0, 120, 26, 14, 4, 4); this._nube(J.x + 12, 0.3, 0, 60, 18, 10, 2, 4); }
      else if (q === 'despierta') { Camara.golpe(1.6); this._nube(J.x + 10, 0.3, 0, 60, 12, 16, 4, 3); }
      else if (q === 'sacude') { Camara.golpe(2.4); this._agua(J.x + 2, 39, J.z, 180, 16, 5); this._chapas(J.x + 3, 39, J.z, 22, 12, 2); }
      else if (q === 'revienta') { Camara.golpe(3); if (!Opciones.movimientoReducido) Efectos.destello = 0.35; this._agua(J.x + 6, 22, J.z, 700, 34, 18); this._chapas(J.x + 6, 24, J.z, 60, 22, 3); Efectos.anillo(J.x + 8, 24, J.z, 1, 0, 0, 5, 46, 1, 3); }
      else if (q === 'escupe') { this._agua(J.x + 9, 27, J.z, 120, 20, 4); Camara.golpe(1.5); }
    });
    cu('olaCero', q => { if (q === 'rompe') { if (!Opciones.movimientoReducido) Efectos.destello = 0.55; Camara.golpe(2); } else if (q === 'lluvia') this.tLluvia = 26; });
    cu('rompiente', () => { this.tEstela = 0; });
  },
  limpia() { this.tLluvia = this.kLluvia = 0; },
  fotograma(dt) {
    if (!this.m) return; const r = this.r, J = Jefe, j = Jugador; this.tLluvia = Math.max(0, this.tLluvia - dt); this.kLluvia = tiende(this.kLluvia, this.tLluvia > 0 ? 1 : 0, 1.2, dt);
    if (J.activo) {
      const n = this.nac = (this.nac || 0) + dt; const echa = (f, g) => { let k = f * dt; while (k > 0) { if (r() < k) g(); k--; } };
      echa(26, () => Efectos.pon(J.x - 7.2 - r(), J.y + 47, J.z + (r() < 0.5 ? -4.4 : 4.4) + r() - 0.5, -2 + r() * 2, 5 + r() * 3, r() - 0.5, 1.6 + r() * 1.5, 2.6, 4, 1, -0.6, 0.7));     // humo de las chimeneas
      if (J.y < -2 || J.hunde) echa(130, () => { const a = r() * TAU; Efectos.pon(J.x + Math.cos(a) * 15, 0.4, J.z + Math.sin(a) * 17, Math.cos(a) * 7, 2 + r() * 6, Math.sin(a) * 7, 1.6 + r() * 2.6, 1.8, r() < 0.5 ? 2 : 4, 1, -0.2, 1); });
      if (Math.abs(J.vx) > 0.5) echa(40, () => Efectos.pon(J.x + (r() - 0.5) * 16, 0.3, J.z + (r() < 0.5 ? -10 : 10) + (r() - 0.5) * 9, 2, 1.5, (r() - 0.5) * 4, 1 + r() * 1.6, 1.6, 4, 1, -0.2, 1));
      if (J.roto > 0.05) echa(170 * J.roto, () => Efectos.pon(J.x + 7.2, J.y + 18 + r() * 19, J.z + (r() - 0.5) * 24, 3 + r() * 8, r() * 2, (r() - 0.5) * 4, 0.05 + r() * 0.16, 1.5, r() < 0.4 ? 3 : 0, 1, 14, 0.3));   // el agua se le escapa por las juntas
      if (J.aspira > 0.1) echa(260 * J.aspira, () => { const d = 18 + r() * 70, a = (r() - 0.5) * 1.3, x = J.x + 8 + Math.cos(a) * d, z = J.z + Math.sin(a) * d, y = 1 + r() * 34, v = 46, m = Math.hypot(d, 26 - y); Efectos.pon(x, y, z, -(x - J.x - 7) / m * v, (26.6 - y) / m * v, -(z - J.z) / m * v, 0.05 + r() * 0.13, m / v * 0.9, r() < 0.15 ? 2 : r() < 0.4 ? 3 : 0, 0.95, 0, 0); });
    }
    const O = OlaCero;
    if (O.activa && O.rompe < 0.3) {                        // niebla y rociones por delante
      const g = Math.abs(j.p.x - O.x); if (g < 260) { let k = 46 * dt * (1 - g / 300); while (k > 0) { if (r() < k) { const z = j.p.z + (r() - 0.5) * 170; if (r() < 0.45) Efectos.pon(O.x + 30 + r() * 24, 1 + r() * 10, z, O.v * 0.9 + 4, 3 + r() * 5, 0, 3.5 + r() * 5, 1.7, 2, 1, -0.2, 0.3); else Efectos.pon(O.x + 24, 52 + r() * 14, z, O.v + 12 + r() * 14, 4 + r() * 8, (r() - 0.5) * 8, 0.12 + r() * 0.3, 2.6, 0, 1, 14, 0.2); } k--; } }
      if (O.corre && g < 110 && Camara.sacude <= 0) Camara.golpe(0.25 * (1 - g / 110) + 0.05);
    }
  },
  _dir(M, i, a, b, k0 = 0, k1 = 0) {                      // −z de «a» hacia «b», con el lomo arriba
    let zx = a.x - b.x, zy = a.y - b.y, zz = a.z - b.z; const l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l; let xx = zz, xz = -zx; const m = Math.hypot(xx, xz); if (m < 0.05) { xx = 0; xz = 1; } else { xx /= m; xz /= m; } const yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx, A = M.instanceMatrix.array, o = i * 16;
    A[o] = xx; A[o + 1] = 0; A[o + 2] = xz; A[o + 3] = 0; A[o + 4] = yx; A[o + 5] = yy; A[o + 6] = yz; A[o + 7] = 0; A[o + 8] = zx; A[o + 9] = zy; A[o + 10] = zz; A[o + 11] = 0; A[o + 12] = a.x; A[o + 13] = a.y; A[o + 14] = a.z; A[o + 15] = 1; const C = M.geometry.attributes.iCol.array, c = i * 4; C[c] = k0; C[c + 1] = k1; C[c + 2] = 1; C[c + 3] = 0;
  },
  cuadro() {
    const m = this.m; if (!m) return; this.agua.visible = Jefe.activo; this.agua.count = Jefe.activo ? 6 : 0; const J = Jefe, n = { cuerpo: 0, cabeza: 0, persiana: 0, turbina: 0, tramo: 0, codo: 0, puño: 0, cerrojo: 0, tapa: 0, muro: 0 };
    if (J.activo) {
      const cab = J.hunde * 0.34 + (J.golpe < 1.6 ? Math.exp(-J.golpe * 2.6) * 0.06 * Math.cos(J.golpe * 9) : 0), al = Math.sin(J.t * 0.7) * 0.006 + (J.hunde ? Math.sin(J.t * 5) * 0.02 : 0), p = Math.cos(cab), q = Math.sin(cab), R = PI / 2, fl = J.golpe < 0.2 ? 1 - J.golpe / 0.2 : 0;
      const pon = (k, lx, y, lz, gi = 0, ca = 0, ro = 0, k0 = 0, k1 = 0, k2 = 1) => Maquinas._mat(m[k], n[k]++, J.x - (y * q + lz * p), J.y + y * p - lz * q, J.z + lx, R + gi, cab + ca, al + ro, 1, k0, k1, k2, 0);
      const te = J.hunde ? 1 : 0.5 + 0.5 * Math.sin(J.t * 3); pon('cuerpo', 0, 0, 0, 0, 0, 0, te, fl * 0.25, Math.max(0.12, J.abre));
      const a = Jugador.p, gi = J.fase === 3 || J.fase === 2 || J.fase === 1 ? limita(Math.atan2(a.z - J.z, a.x - J.x), -0.7, 0.7) : 0; this.gi = tiende(this.gi || 0, gi, 0.5, 1 / 60); pon('cabeza', 0, 37.2, 1, this.gi, J.abre * -0.04, 0, J.fase === 3 ? J.abre : te * 0.5, fl, 1);
      for (let i = 0; i < 5; i++) pon('persiana', (i - 2) * 3.8, 20.3, -6.4, (J.fase === 3 || J.hunde ? 0.35 + i * 0.2 : J.abre) * 1.42, 0, 0, J.abre, 0); pon('turbina', 0, 26.6, -3.2, 0, 0, J.giroT, 0, J.turbina && J.turbina.golpe < 0.2 ? 1 : 0);
      for (const b of J.brazos) { const av = b.estado === 'apunta' ? b.aviso : b.estado === 'clavado' ? 0.8 : 0; for (let i = 0; i < 3; i++) { this._dir(m.tramo, n.tramo++, b.p[i], b.p[i + 1], av); if (i) this._dir(m.codo, n.codo++, b.p[i], b.p[i + 1], av); } const g = b.p[3]; Maquinas._mat(m.puño, n.puño++, g.x, g.y, g.z, R, 0, 0, 1, av, 0, 1, 0); }
      for (const c of J.cerrojos) if (c.vivo) { const g = c.golpe < 0.16 ? 1 - c.golpe / 0.16 : 0; pon('cerrojo', c.lx, c.ly, c.lz + 1, 0, 0, 0, 0, g, 0.75 + 0.25 * Math.sin(J.t * 6)); } for (const t of J.tapas) if (t.ly > -20) pon('tapa', t.lx, t.ly, t.lz); if (J.sube > 0.02) for (const w of J.muros) Maquinas._mat(m.muro, n.muro++, w.x, w.y, w.z, R, 0, 0, 1, 0, 0, 1, 0);
      this.uD.uFuga.value = J.roto + (J.hunde ? 1 : 0);
    }
    for (const k in m) { const M = m[k]; M.count = n[k]; M.visible = n[k] > 0; if (M.visible) { M.instanceMatrix.needsUpdate = true; M.geometry.attributes.iCol.needsUpdate = true; } }
    const O = OlaCero; this.ola.visible = O.activa && O.rompe < 1; this.uW.uX.value = O.x - 22; this.uW.uRompe.value = O.rompe; this.uW.uAlto.value = O.alto; this.gotas.visible = this.kLluvia > 0.01; this.uL.uK.value = this.kLluvia; this.uL.uAlto.value = Dibujo.H * 0.5;
  },
};
