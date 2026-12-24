// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · dibujo de las máquinas de Calma, sus disparos, las chapas al romperse, los mareógrafos, el latido, el remolino
// y las siluetas de la contracorriente. Medidas y colores: GDD §6. Mirando a −z; +x, su derecha; origen en el centro del cuerpo.
'use strict';
const Maquinas = {
  MAX: 14, chapas: [], MC: 120, sil: [], giroEspiral: 0,

  empieza() {
    const E = Dibujo.escena;
    // aModo: 0 fijo · 1 gira en el eje y · 2 brazos (giran en el hombro) · 3 cola que ondea · 4 ojo · 5 se apaga/enciende (turbina, bombilla)
    // iCol: aviso 0-1 · destello del golpe · brazos (radianes) · fase
    this.material = new THREE.ShaderMaterial({ uniforms: U, side: THREE.DoubleSide, vertexShader: `
attribute vec4 aCol; attribute vec4 iCol; attribute float aModo,aSucio; varying vec4 vSu; varying vec3 vP,vN,vC; varying vec2 vE; varying vec2 vK; uniform float uT;
void main(){
  vec3 p=position,n=normal; float f=iCol.a;
  if(aModo>.5&&aModo<1.5){ float a=f*2.4,c=cos(a),s=sin(a); p.xz=mat2(c,s,-s,c)*p.xz; n.xz=mat2(c,s,-s,c)*n.xz; }
  else if(aModo>1.5&&aModo<2.5){ float a=iCol.b,c=cos(a),s=sin(a); p.y-=1.25; p.yz=mat2(c,s,-s,c)*p.yz; p.y+=1.25; n.yz=mat2(c,s,-s,c)*n.yz; }
  else if(aModo>2.5&&aModo<3.5){ float k=max(0.,p.z-.5); p.y+=sin(f*6.-k*2.6)*k*.2; }
  vec3 col=aCol.rgb*aCol.rgb; vE=vec2(aCol.a<.5?aCol.a*20.:0.,iCol.g);
  if(aModo>3.5&&aModo<4.5) col=mix(col,vec3(1.),iCol.r), vE.x*=1.+iCol.r*1.8, p*=1.; vK=vec2(aModo,iCol.b);
  if(aModo>4.5&&aModo<5.5) vE.x*=iCol.b;
  if(aModo>5.5&&f>-.5) p*=0.;   // cresta y aro de las veteranas: solo si la fase llega en negativo
  vec4 m=instanceMatrix*vec4(p,1.); vP=m.xyz; vN=mat3(instanceMatrix)*n; vC=col*(1.-aSucio); vSu=vec4(position,aSucio); gl_Position=projectionMatrix*viewMatrix*m; }`,
      fragmentShader: GLSL_COMUN + GLSL_SOMBRA + `
varying vec3 vP,vN,vC; varying vec2 vE,vK; varying vec4 vSu; uniform vec3 uVera;
float trama(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }
void main(){ vec3 v=vP-uCam; float D=length(v); vec3 V=v/D,n=normalize(vN); if(dot(n,V)>0.) n=-n;
  vec3 s=uVera-uCam; float h=dot(v,s)/dot(s,s); if(h<.9&&trama()>smoothstep(.5,1.1,length(v-s*max(h,0.)))) discard;   // lo que tapa a Vera se trama
  float borde=pow(1.-abs(dot(V,n)),2.), cerca=smoothstep(1.2,4.,D); if(trama()>max(cerca,borde*.8)) discard;          // pegado a la cámara, solo el contorno
  vec3 vCo=vC;
  // las piezas de Blender (aSucio > 0) llevan cercos de agua y roce, con dos lecturas del ruido
  float lustre=0.; if(vSu.w>.001){ vec3 q=vSu.xyz; float w=texture2D(uRuido,vec2(q.x+q.z*1.3,q.y*.35)*.55).g, g=texture2D(uRuido,(q.xy+q.zz*vec2(.7,1.1))*.55*.45).r; vCo*=mix(1.,.62+.62*g,.55)*(1.-.16*smoothstep(.40,.85,w)); lustre=smoothstep(.35,.65,g); }
  float sh=sombra(vP,n); vec3 r=reflect(V,n); r.y=abs(r.y); float f=pow(1.-abs(dot(V,n)),3.);
  vec3 c=mix(vCo,vC,step(.001,vE.x))*(luzDe(n,1.1,sh)+uHalo*.16)+cielo(normalize(r))*(.05+.4*f)*(1.+.8*lustre)+vC*vE.x+vCo*(luzNeon(vP,n)*1.3+(uAmbC*.5+vec3(.05))*uNeon*step(.001,vSu.w)); c+=uHalo*f*.3*(.35+.65*max(0.,dot(V,uSol)));
  c+=vec3(1.,1.5,1.4)*vE.y*(.12+f); gl_FragColor=vec4(conNiebla(min(c,vec3(20.)),vP),1.); }` });
    const bl = '#d8dee0', gr = '#aeb8bd', ju = '#4a555b', ro = '#e23d4b', T = (p, l) => this._tubo(p, l);

    // ---- Boya: esfera, ecuador gris, aro inclinado, ojo y tres patas
    const b = new Moldes(); b.color(bl, 0.7); b.bola(0, 0, 0, 0.7, 0.7, 0.7, 18, 12); b.color(gr, 0.7); b.bola(0, 0, 0, 0.735, 0.13, 0.735, 18, 5);
    b.color(ju, 0.7); b.bola(0, 0.06, -0.55, 0.33, 0.33, 0.2, 14, 8); b.color(ro, 0.13); b.bola(0, 0.06, -0.69, 0.21, 0.21, 0.1, 12, 7, 4); b.color(ju, 0.7); b.bola(0, 0.74, 0, 0.16, 0.1, 0.16, 10, 5); b.color(gr, 0.7); T(b, { de: [0, 0.75, 0], a: [0.05, 1.15, 0.1], r: 0.02, N: 6 });
    this._aro(b, 1.1, 0.055, 20 * RAD, gr, ju); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + 0.5; b.color(gr, 0.7); T(b, { de: [Math.sin(a) * 0.42, -0.5, Math.cos(a) * 0.42], a: [Math.sin(a) * 0.6, -1.05, Math.cos(a) * 0.6], r: 0.05, N: 6 }); b.color(ju, 0.7); b.bola(Math.sin(a) * 0.61, -1.08, Math.cos(a) * 0.61, 0.085, 0.085, 0.085, 7, 5); }
    this._vet(b, 0.86, -0.75, 0.95);
    // ---- Raya: ala triangular, toberas, cola y ojo alargado
    const r = new Moldes(); this._ala(r, bl, gr, ju); r.color(ju, 0.7); for (const s of [-1, 1]) { T(r, { de: [0.55 * s, 0.02, 0.35], a: [0.55 * s, 0.02, 0.95], r: 0.15, N: 10 }); r.color('#8fe8ff', 0.1); r.bola(0.55 * s, 0.02, 0.95, 0.11, 0.11, 0.05, 8, 5); r.color(ju, 0.7); }
    for (let i = 0; i < 4; i++) { r.color(i % 2 ? ju : gr, 0.7); T(r, { de: [0, 0.03, 0.8 + i * 0.38], a: [0, 0.03, 1.14 + i * 0.38], r: 0.085 - i * 0.015, N: 7, m: 3 }); } r.color(ro, 0.14); r.bola(0, 0.03, 2.38, 0.07, 0.07, 0.07, 7, 5, 3);
    r.color(ju, 0.7); r.bola(0, 0.02, -0.98, 0.44, 0.15, 0.2, 14, 7); r.color(ro, 0.14); r.bola(0, 0.02, -1.13, 0.32, 0.07, 0.07, 14, 6, 4);
    this._vet(r, 0.16, -0.3, 1.3);
    // ---- Ancla: bloque, brazos con uña, escudo curvo y turbina a la espalda (origen en los pies)
    const a = new Moldes(); this._bisel(a, 0, 0.35, 0, 1.8, 1.6, 1.15, 0.16, bl); a.color(gr, 0.7); a.caja(0, 0.2, 0, 1.5, 0.2, 1.0); a.caja(0, 1.95, 0, 1.1, 0.14, 0.8); a.color(ju, 0.7); a.caja(0, 1.12, 0, 1.83, 0.07, 1.18);
    for (const s of [-1, 1]) {
      a.color(ju, 0.7); for (const z of [-0.36, 0.36]) a.bola(0.62 * s, 0.22, z, 0.22, 0.24, 0.26, 10, 6);
      a.bola(1.04 * s, 1.5, 0, 0.27, 0.27, 0.27, 12, 8, 2); a.color(bl, 0.7); T(a, { de: [1.1 * s, 1.5, 0], a: [1.28 * s, 0.75, -0.5], r: 0.17, N: 10, m: 2 }); a.color(gr, 0.7); T(a, { de: [1.28 * s, 0.75, -0.5], a: [1.2 * s, 0.42, -1.05], r: 0.14, N: 10, m: 2 });
      a.color(ju, 0.7); a.bola(1.28 * s, 0.75, -0.5, 0.18, 0.18, 0.18, 10, 6, 2); a.color(bl, 0.7); for (const q of [-1, 1]) T(a, { de: [1.2 * s, 0.42, -1.05], a: [(1.2 + 0.2 * q) * s, 0.14, -1.42], r: 0.1, r2: 0.02, N: 7, m: 2 });
    }
    this._escudo(a, bl, gr, ro); a.color(ju, 0.7); a.bola(0, 1.98, -0.38, 0.4, 0.17, 0.2, 14, 7); a.color(ro, 0.14); a.bola(0, 2.0, -0.53, 0.28, 0.08, 0.08, 14, 6, 4);
    a.color(ju, 0.7); T(a, { de: [0, 1.2, 0.5], a: [0, 1.2, 0.86], r: 0.5, N: 18 }); a.color(ro, 0.11); T(a, { de: [0, 1.2, 0.86], a: [0, 1.2, 0.9], r: 0.39, N: 18 }); a.color('#2a3238', 0.7); for (let i = 0; i < 4; i++) { const t = i / 4 * PI; a.caja(0, 1.2, 0.92, 0.05, 0.001, 0.02); T(a, { de: [Math.cos(t) * 0.42, 1.2 + Math.sin(t) * 0.42, 0.92], a: [-Math.cos(t) * 0.42, 1.2 - Math.sin(t) * 0.42, 0.92], r: 0.035, N: 5 }); }
    this._vet(a, 2.12, 0.12, 1.45);
    // ---- Cizalla: cuerpo de Boya sobre dos patas y dos brazos de tijera (giran en el hombro, aModo 2; origen en los pies)
    const ci = new Moldes(); ci.color(bl, 0.7); ci.bola(0, 1.55, 0, 0.62, 0.6, 0.62, 16, 10); ci.color(gr, 0.7); ci.bola(0, 1.55, 0, 0.65, 0.11, 0.65, 16, 4);
    ci.color(ju, 0.7); ci.bola(0, 1.6, -0.48, 0.3, 0.3, 0.18, 12, 7); ci.color(ro, 0.13); ci.bola(0, 1.6, -0.61, 0.19, 0.19, 0.09, 10, 6, 4);
    for (const s of [-1, 1]) {
      ci.color(gr, 0.7); T(ci, { de: [0.28 * s, 1.1, 0], a: [0.42 * s, 0.55, 0.12], r: 0.09, N: 8 }); ci.color(ju, 0.7); ci.bola(0.42 * s, 0.55, 0.12, 0.12, 0.12, 0.12, 8, 5);
      ci.color(gr, 0.7); T(ci, { de: [0.42 * s, 0.55, 0.12], a: [0.36 * s, 0.06, -0.08], r: 0.07, N: 8 }); ci.color(ju, 0.7); ci.bola(0.36 * s, 0.04, -0.14, 0.14, 0.05, 0.22, 8, 4);
      ci.color(ju, 0.7); ci.bola(0.66 * s, 1.25, 0, 0.16, 0.16, 0.16, 10, 6, 2); ci.color(gr, 0.7); T(ci, { de: [0.68 * s, 1.25, 0], a: [0.74 * s, 1.25, -0.6], r: 0.08, N: 8, m: 2 });
      ci.color(bl, 0.7); for (const q of [-1, 1]) T(ci, { de: [0.74 * s, 1.25, -0.6], a: [(0.74 + 0.16 * q) * s, 1.25 + 0.05 * q, -1.45], r: 0.07, r2: 0.012, N: 6, m: 2 });
    }
    this._vet(ci, 2.15, 0.1, 0.85);
    // ---- freno del tren
    const f = new Moldes(); this._bisel(f, 0, 0, 0, 1.3, 1.1, 1.2, 0.12, '#b8323e'); f.color('#2a3238', 0.7); f.caja(0, 1.1, 0, 0.9, 0.1, 0.8); f.caja(0, 0.02, 0, 1.6, 0.1, 1.5); f.color(ro, 0.2); for (const s of [-1, 1]) { f.caja(0.67 * s, 0.35, 0, 0.04, 0.4, 0.7, 4); f.caja(0, 0.35, 0.62 * s, 0.7, 0.4, 0.04, 4); } f.color('#e9dcc3', 0.7); T(f, { de: [0, 1.15, 0], a: [0.35, 1.75, 0], r: 0.05, N: 7 }); f.color('#ffc069', 0.25); f.bola(0.38, 1.8, 0, 0.13, 0.13, 0.13, 10, 7, 4);
    // ---- Sirena: trípode de 3,2 m y bocina cónica con el ojo dentro
    const si = new Moldes(); for (let i = 0; i < 3; i++) { const t = i / 3 * TAU + 0.4, X = Math.sin(t), Z = Math.cos(t); si.color(gr, 0.7); T(si, { de: [X * 1.25, 0.05, Z * 1.25], a: [X * 0.3, 1.9, Z * 0.3], r: 0.09, r2: 0.13, N: 9 }); si.color(ju, 0.7); si.bola(X * 1.27, 0.07, Z * 1.27, 0.2, 0.09, 0.2, 10, 6); T(si, { de: [X * 0.82, 0.92, Z * 0.82], a: [X * 0.66, 1.2, Z * 0.66], r: 0.17, N: 9 }); }
    si.color(bl, 0.7); T(si, { de: [0, 1.75, 0], a: [0, 2.25, 0], r: 0.42, r2: 0.3, N: 18 }); si.color(ju, 0.7); T(si, { de: [0, 1.95, 0], a: [0, 2.05, 0], r: 0.44, N: 18 }); si.color(bl, 0.7); si.bola(0, 2.6, 0.25, 0.46, 0.46, 0.5, 18, 12); si.color(gr, 0.7); T(si, { de: [0, 2.6, 0.5], a: [0, 2.6, 0.95], r: 0.22, N: 12 });
    { const n = 24, R0 = 0.3, R1 = 0.86, z0 = -0.1, z1 = -1.3; for (const [e, c] of [[0, bl], [0.07, ju]]) { si.color(c, 0.7); for (let i = 0; i < n; i++) { const a0 = i / n * TAU, a1 = (i + 1) / n * TAU, m0 = (a0 + a1) / 2, P = (a, R, z) => [Math.cos(a) * (R - e), 2.6 + Math.sin(a) * (R - e), z], s = e ? -1 : 1; si.cara(P(a0, R0, z0), P(a1, R0, z0), P(a1, R1, z1), P(a0, R1, z1), [Math.cos(m0) * 0.9 * s, Math.sin(m0) * 0.9 * s, 0.42 * s], 0); if (!e) { si.color(ro, 0.1); const Q = (a, R) => [Math.cos(a) * R, 2.6 + Math.sin(a) * R, z1 - 0.01]; si.cara(Q(a0, R1 - 0.08), Q(a1, R1 - 0.08), Q(a1, R1 + 0.04), Q(a0, R1 + 0.04), [0, 0, -1], 4); si.color(c, 0.7); } } } }
    si.color(ro, 0.14); si.bola(0, 2.6, -0.42, 0.27, 0.27, 0.16, 14, 8, 4); this._vet(si, 3.06, 0.12, 1.55);
    // ---- Erizo: bola acorazada con una corona de púas y el ojo delante (v20261223u). Las púas llevan el modo 2 con el eje en el centro:
    // al avisar se erizan. Percebe: barril de placas con una tapa que se abre hacia atrás y deja ver el ojo
    const er = new Moldes(); er.color(ju, 0.7); er.bola(0, 0, 0, 0.46, 0.46, 0.46, 14, 9); er.color(gr, 0.7); T(er, { de: [-0.47, 0, 0], a: [0.47, 0, 0], r: 0.3, N: 12 });      // centrado en el eje: rueda sobre sí mismo
    er.color(bl, 0.7); for (let i = 0; i < 16; i++) { const t = i / 16 * TAU, u = i % 2 ? 0.34 : -0.34, Y = Math.cos(t), Z = Math.sin(t), k = Math.sqrt(1 - u * u * 0.6); T(er, { de: [u * 0.4, Y * 0.4 * k, Z * 0.4 * k], a: [u * 0.78, Y * 0.78 * k, Z * 0.78 * k], r: 0.07, r2: 0.008, N: 5 }); }
    er.color(ro, 0.14); er.bola(0, 0.06, -0.4, 0.15, 0.15, 0.1, 10, 6, 4); er.bola(0.5, 0, 0, 0.05, 0.13, 0.13, 8, 5, 5); er.bola(-0.5, 0, 0, 0.05, 0.13, 0.13, 8, 5, 5); this._vet(er, 0.5, -0.46, 0.72);
    const pe = new Moldes(); pe.color(ju, 0.7); T(pe, { de: [0, 0, 0], a: [0, 0.3, 0], r: 1.05, r2: 0.9, N: 14 }); pe.color(gr, 0.7);
    for (let i = 0; i < 7; i++) { const t = i / 7 * TAU, X = Math.sin(t), Z = Math.cos(t); T(pe, { de: [X * 0.74, 0.2, Z * 0.74], a: [X * 0.5, 1.22, Z * 0.5], r: 0.36, r2: 0.2, N: 6 }); }
    pe.color('#20282d', 0.7); T(pe, { de: [0, 0.3, 0], a: [0, 1.15, 0], r: 0.6, N: 12 }); pe.color(ro, 0.14); pe.bola(0, 1.36, -0.06, 0.25, 0.2, 0.25, 12, 7, 4);
    pe.color(bl, 0.7); pe.bola(0, 1.3, 0, 0.62, 0.3, 0.62, 14, 7, 2); pe.color(ju, 0.7); T(pe, { de: [0, 1.5, 0], a: [0, 1.72, 0], r: 0.16, r2: 0.03, N: 7, m: 2 }); this._vet(pe, 1.75, 0.34, 1.12);
    // ---- mareógrafo de Ilda: pie, columna con escala, tambor y bombilla de agua
    const m = new Moldes(); m.color('#5e4632', 0.7); T(m, { de: [0, 0, 0], a: [0, 0.22, 0], r: 0.8, N: 20 }); m.color('#b88a4a', 0.7); T(m, { de: [0, 0.22, 0], a: [0, 0.34, 0], r: 0.62, N: 20 }); T(m, { de: [0, 0.3, 0], a: [0, 2.3, 0], r: 0.11, N: 10 }); m.color('#e7e2d7', 0.7); m.caja(0, 0.6, -0.13, 0.16, 1.5, 0.03); m.color('#12313b', 0.7); for (let i = 0; i < 9; i++) m.caja(-0.02, 0.68 + i * 0.16, -0.15, i % 2 ? 0.07 : 0.12, 0.02, 0.02);
    m.color('#b88a4a', 0.7); T(m, { de: [-0.55, 1.45, 0], a: [-0.15, 1.45, 0], r: 0.26, N: 16 }); m.color('#e7e2d7', 0.7); T(m, { de: [-0.52, 1.45, 0], a: [-0.2, 1.45, 0], r: 0.275, N: 16 }); m.color('#b88a4a', 0.7); T(m, { de: [0, 2.3, 0], a: [0, 2.42, 0], r: 0.3, r2: 0.2, N: 16 }); for (let i = 0; i < 4; i++) { const t = i / 4 * TAU; T(m, { de: [Math.cos(t) * 0.3, 2.4, Math.sin(t) * 0.3], a: [Math.cos(t) * 0.1, 3.12, Math.sin(t) * 0.1], r: 0.022, N: 5 }); }
    m.color('#20483f', 0.7); m.bola(0, 2.72, 0, 0.23, 0.27, 0.23, 16, 10); m.color('#35e0c2', 0.16); m.bola(0, 2.72, 0, 0.245, 0.285, 0.245, 16, 10, 5);
    // ---- disparo, latido y chapa
    const d = new Moldes(); d.color('#ff5a4d', 0.28); d.bola(0, 0, 0, 0.22, 0.22, 0.22, 12, 8, 4); const l = new Moldes(); l.color('#35e0c2', 0.14); l.bola(0, 0, 0, 0.62, 0.78, 0.62, 20, 14); l.color('#dffcf4', 0.2); l.bola(0, 0.05, 0, 0.3, 0.4, 0.3, 12, 8);
    const c = new Moldes(); this._bisel(c, 0, -0.04, 0, 0.5, 0.08, 0.36, 0.05, bl);
    const N = (g, n, s = true) => { const q = g.geometria(), M = new THREE.InstancedMesh(q, this.material, n); M.frustumCulled = false; M.count = 0; M.visible = false; const at = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); at.setUsage(THREE.DynamicDrawUsage); q.setAttribute('iCol', at); M.instanceMatrix.setUsage(THREE.DynamicDrawUsage); if (s) M.layers.enable(4); E.add(M); return M; };
    this.m = { boya: N(b, this.MAX), raya: N(r, this.MAX), ancla: N(a, 6), freno: N(f, 6), sirena: N(si, 4), cizalla: N(ci, 6), erizo: N(er, 8), percebe: N(pe, 6), mareo: N(m, 3), bala: N(d, 24, false), latido: N(l, 1), chapa: N(c, this.MC, false) };
    this.r = azar(1207);

    // remolino: disco con tres brazos en espiral, en el suelo del giro
    const es = new THREE.RingGeometry(0.06, 1, 96, 16); es.rotateX(-PI / 2); this.uE = Object.assign({ uC: { value: new THREE.Vector3() }, uRad: { value: 12 }, uK: { value: 0 }, uGiro: { value: 0 } }, U);
    // el centro se hunde, el borde sube y los tres brazos son crestas: con relieve, la luz le da volumen
    this.espiral = new THREE.Mesh(es, new THREE.ShaderMaterial({ uniforms: this.uE, side: THREE.DoubleSide, transparent: true, depthWrite: false, extensions: { derivatives: true }, vertexShader: 'uniform vec3 uC; uniform float uRad,uK,uGiro; varying vec3 vP,vN; varying vec2 vQ; float alto(vec2 p){ float r=length(p), q=fract((atan(p.y,p.x)+uGiro+log(r+.04)*2.3)/2.0944), b=smoothstep(.0,.34,q)*smoothstep(1.,.42,q); return (-1.6*(1.-r)+1.2*r*r+.5*b)*uK; } void main(){ vec2 p=position.xz; float h=alto(p), e=.015; vQ=p; vN=normalize(cross(vec3(0.,alto(p+vec2(0.,e))-h,e*uRad),vec3(e*uRad,alto(p+vec2(e,0.))-h,0.))); vP=uC+vec3(p.x*uRad,-1.1+h,p.y*uRad); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }',
      fragmentShader: GLSL_COMUN + GLSL_SOMBRA + `varying vec3 vP,vN; varying vec2 vQ; uniform float uK,uGiro; uniform vec3 uVera;
float trama(){ return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))); }
void main(){ vec3 v=vP-uCam, s=uVera-uCam; float h=dot(v,s)/dot(s,s); if(h<.9&&trama()>smoothstep(.5,1.1,length(v-s*max(h,0.)))) discard;      // lo que tapa a Vera se trama
 float r=length(vQ), a=atan(vQ.y,vQ.x); vec3 t=texture2D(uRuido,vec2(a*.48+r*.9-uGiro*.1,r*.8+uGiro*.22)).rgb; float q=fract((a+uGiro+log(r+.04)*2.3)/2.0944); float b=smoothstep(.0,.34,q)*smoothstep(1.,.42,q);
 vec3 n=normalize(vN); vec3 V=normalize(v); if(dot(n,V)>0.) n=-n; vec3 L=luzDe(n,1.,1.)*.75+.25*uAmbC+.1;
 // brazos turquesa sobre un cuerpo casi transparente (se ve el suelo entre ellos), espuma blanca solo en la cresta
 float fo=smoothstep(.8,.97,b)*smoothstep(.3,.6,t.r); vec3 c=mix(vec3(.02,.40,.40)*L,vec3(.04,.66,.58)*L+uHalo*.15*pow(max(0.,dot(V,uSol)),3.),smoothstep(.15,.5,b)); c=mix(c,vec3(.62,.98,.88)*L,fo);
 float al=mix(.1,.78,smoothstep(.1,.45,b))+fo*.15; al*=smoothstep(1.,.72,r)*smoothstep(.06,.18,r)*uK; gl_FragColor=vec4(conNiebla(c,vP),al*smoothstep(3.,9.,length(v))); }` })); this.espiral.frustumCulled = false; this.espiral.renderOrder = 4; this.espiral.visible = false; E.add(this.espiral);

    // dos siluetas de agua con la postura del momento
    const base = Vera.malla.geometry; this.sil = [0, 1].map(() => {
      const g = new THREE.InstancedBufferGeometry(); g.setIndex(base.index); g.setAttribute('position', base.attributes.position); g.setAttribute('aExt', base.attributes.aExt); for (const k of ['iA', 'iB']) { const at = new THREE.InstancedBufferAttribute(new Float32Array(Vera.MAX * 4), 4); at.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, at); } g.instanceCount = 0;
      const u = Object.assign({ uK: { value: 0 } }, U), M = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: `attribute float aExt; attribute vec4 iA,iB; varying vec3 vP,vN; void main(){ vec3 d=iB.xyz-iA.xyz; float l=length(d); vec3 w=l>1e-5?d/l:vec3(0.,1.,0.),u=normalize(abs(w.y)<.9?cross(vec3(0.,1.,0.),w):cross(vec3(1.,0.,0.),w)),v=cross(w,u),n=u*position.x+v*position.y+w*position.z; vP=mix(iA.xyz,iB.xyz,aExt)+n*mix(iA.w,iB.w,aExt)*1.25; vN=n; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`,
        fragmentShader: GLSL_COMUN + 'uniform float uK; varying vec3 vP,vN; void main(){ vec3 V=normalize(vP-uCam); float f=pow(1.-abs(dot(V,normalize(vN))),1.5), n=texture2D(uRuido,vP.xy*.6+vP.zz*.3).r; gl_FragColor=vec4(vec3(.05,1.1,.86)*(.6+f*1.6),(.25+.75*f)*uK*smoothstep(1.-uK-.2,1.-uK+.15,n+.15)); }' })); M.frustumCulled = false; M.visible = false; M.renderOrder = 3; E.add(M); return { M, u, t: 9 };
    });
    Dibujo.extras.push(...Object.values(this.m), this.espiral, this.sil[0].M, this.sil[1].M);
    const cu = Eventos.cuando.bind(Eventos); cu('rompe', (e, op) => this.revienta(e, op)); cu('esquiva', () => { this.calca(0); this.calcaEn = 0.1; });
    cu('impacto', (e, f, x, y, z) => { if (f > 0.5) for (let i = 0; i < 2 + f * 2; i++) this.chapa(x, y, z, e.gx * 0.5, 4, e.gz * 0.5, 0.45); });
  },

  // ---- piezas de molde
  _tubo(M, { de, a, r, r2, N, m = 0 }) {
    const d = [a[0] - de[0], a[1] - de[1], a[2] - de[2]], L = Math.hypot(...d), w = d.map(v => v / L), q = Math.abs(w[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], x = (p, o) => [p[1] * o[2] - p[2] * o[1], p[2] * o[0] - p[0] * o[2], p[0] * o[1] - p[1] * o[0]], u0 = x(q, w), l = Math.hypot(...u0), u = u0.map(v => v / l), v = x(w, u), R = [r, r2 === undefined ? r : r2];
    const k = M.p.length / 3; for (let i = 0; i <= N; i++) { const t = i / N * TAU, c = Math.cos(t), s = Math.sin(t), n = [0, 1, 2].map(j => u[j] * c + v[j] * s); for (const e of [0, 1]) M.v(de[0] + d[0] * e + n[0] * R[e], de[1] + d[1] * e + n[1] * R[e], de[2] + d[2] * e + n[2] * R[e], n[0], n[1], n[2], m); }
    for (let i = 0; i < N; i++) { const p = k + i * 2; M.ix.push(p, p + 2, p + 3, p, p + 3, p + 1); }
    for (const e of [0, 1]) { const s = e ? 1 : -1, o = M.v(de[0] + d[0] * e, de[1] + d[1] * e, de[2] + d[2] * e, w[0] * s, w[1] * s, w[2] * s, m), b = M.p.length / 3; for (let i = 0; i <= N; i++) { const t = i / N * TAU, c = Math.cos(t), z = Math.sin(t); M.v(...[0, 1, 2].map(j => de[j] + d[j] * e + (u[j] * c + v[j] * z) * R[e]), w[0] * s, w[1] * s, w[2] * s, m); } for (let i = 0; i < N; i++) M.ix.push(o, b + i, b + i + 1); }
  },
  // cresta roja y aro de las veteranas (aModo 6: se ven solo si la instancia lleva la fase en negativo)
  _vet(M, arriba, abajo, R) {
    M.color('#e23d4b', 0.2); for (let i = -2; i <= 2; i++) this._tubo(M, { de: [0, arriba, i * 0.13], a: [0, arriba + 0.3 - Math.abs(i) * 0.07, i * 0.13 + 0.06], r: 0.06, r2: 0.012, N: 5, m: 6 });
    const N = 16; for (let i = 0; i < N; i++) { const a0 = i / N * TAU, a1 = (i + 1) / N * TAU; this._tubo(M, { de: [Math.sin(a0) * R, abajo, Math.cos(a0) * R], a: [Math.sin(a1) * R, abajo, Math.cos(a1) * R], r: 0.045, N: 5, m: 6 }); }
  },
  _aro(M, R, g, inc, c1, c2) {
    const N = 40, K = 6, k = M.p.length / 3, ci = Math.cos(inc), si = Math.sin(inc);
    for (let i = 0; i <= N; i++) { const t = i / N * TAU; M.color(Math.floor(i / 5) % 4 ? c1 : c2, 0.7); for (let j = 0; j <= K; j++) { const a = j / K * TAU, nr = Math.cos(a), ny = Math.sin(a), X = Math.cos(t), Z = Math.sin(t), x = X * (R + nr * g), y = ny * g * 1.8, z = Z * (R + nr * g); M.v(x * ci - y * si, x * si + y * ci, z, X * nr * ci - ny * si, X * nr * si + ny * ci, Z * nr, 1); } }
    for (let i = 0; i < N; i++) for (let j = 0; j < K; j++) { const q = k + i * (K + 1) + j; M.ix.push(q, q + 1, q + K + 2, q, q + K + 2, q + K + 1); }
  },
  _ala(M, c1, c2, c3) {
    // media ala por filas, del morro a la cola: ancho, grosor y caída de la punta
    const F = [[-1.25, 0.06, 0.05], [-1.0, 0.5, 0.11], [-0.5, 0.95, 0.125], [0, 1.35, 0.12], [0.45, 1.6, 0.09], [0.75, 1.5, 0.05], [0.9, 0.55, 0.06]], K = 7;
    for (const s of [1, -1]) for (const l of [1, -1]) {
      M.color(s > 0 ? c1 : c2, 0.7); const k = M.p.length / 3;
      for (const [z, w, g] of F) for (let j = 0; j <= K; j++) { const u = j / K, x = u * w, y = s * g * Math.sqrt(1 - u * u * 0.98) - Math.pow(x / 1.6, 2.5) * 0.35; M.v(x * l, y, z + u * u * w * 0.28, l * (0.25 * u + Math.pow(x / 1.6, 2) * 0.5), s, 0, 0); }
      for (let i = 0; i < F.length - 1; i++) for (let j = 0; j < K; j++) { const q = k + i * (K + 1) + j; M.ix.push(q, q + 1, q + K + 2, q, q + K + 2, q + K + 1); }
    }
    M.color(c3, 0.7); for (const l of [1, -1]) { this._tubo(M, { de: [0.15 * l, 0.1, -0.7], a: [1.0 * l, -0.02, 0.75], r: 0.02, N: 5 }); this._tubo(M, { de: [1.5 * l, -0.3, 0.7], a: [1.62 * l, -0.62, 1.15], r: 0.05, r2: 0.02, N: 6 }); }
  },
  _bisel(M, x, y, z, w, h, d, b, col) {
    M.color(col, 0.7); const X = w / 2, Z = d / 2, p = (sx, sy, sz, e) => [x + sx * (X - (e === 0 ? 0 : b)), y + (sy > 0 ? h - (e === 1 ? 0 : b) : (e === 1 ? 0 : b)), z + sz * (Z - (e === 2 ? 0 : b))];
    for (const s of [-1, 1]) { M.cara(p(s, -1, -1, 0), p(s, -1, 1, 0), p(s, 1, 1, 0), p(s, 1, -1, 0), [s, 0, 0], 0); M.cara(p(-1, s, -1, 1), p(1, s, -1, 1), p(1, s, 1, 1), p(-1, s, 1, 1), [0, s, 0], 0); M.cara(p(-1, -1, s, 2), p(1, -1, s, 2), p(1, 1, s, 2), p(-1, 1, s, 2), [0, 0, s], 0); }
    const q = 0.7071; for (const s of [-1, 1]) for (const t of [-1, 1]) { M.cara(p(-1, s, t, 1), p(1, s, t, 1), p(1, s, t, 2), p(-1, s, t, 2), [0, s * q, t * q], 0); M.cara(p(s, -1, t, 0), p(s, 1, t, 0), p(s, 1, t, 2), p(s, -1, t, 2), [s * q, 0, t * q], 0); M.cara(p(s, t, -1, 0), p(s, t, 1, 0), p(s, t, 1, 1), p(s, t, -1, 1), [s * q, t * q, 0], 0); }
    for (const a of [-1, 1]) for (const c of [-1, 1]) for (const e of [-1, 1]) { const A = p(a, c, e, 0), B = p(a, c, e, 1), C = p(a, c, e, 2); M.cara(A, B, C, C, [a * 0.577, c * 0.577, e * 0.577], 0); }
  },
  _escudo(M, c1, c2, c3) {
    const N = 12, R = 1.75, A = 1.5, z0 = 0.35, y0 = 0.12, y1 = 1.82, P = (t, y, r) => [Math.sin(t) * r, y, z0 - Math.cos(t) * r], ab = u => (u - 0.5) * A;
    for (const [r, s] of [[R, 1], [R - 0.14, -1]]) for (let i = 0; i < N; i++) { const t = ab(i / N), t2 = ab((i + 1) / N), m = (t + t2) / 2, n = [Math.sin(m) * s, 0, -Math.cos(m) * s], ba = i === 0 || i === N - 1 ? 0.25 : 0; M.color(i === 3 || i === 8 ? c2 : c1, 0.7); M.cara(P(t, y0 + ba, r), P(t2, y0 + ba, r), P(t2, y1 - ba, r), P(t, y1 - ba, r), n, 0); if (s > 0) for (const [y, v] of [[y0 + ba, -1], [y1 - ba, 1]]) { M.color(c2, 0.7); M.cara(P(t, y, r), P(t2, y, r), P(t2, y, r - 0.14), P(t, y, r - 0.14), [0, v, 0], 0); } }
    for (const u of [0, 1]) { const t = ab(u); M.color(c2, 0.7); M.cara(P(t, y0 + 0.25, R), P(t, y0 + 0.25, R - 0.14), P(t, y1 - 0.25, R - 0.14), P(t, y1 - 0.25, R), [u ? Math.cos(t) : -Math.cos(t), 0, 0], 0); }
    M.color(c3, 0.1); for (let i = 5; i < 7; i++) { const t = ab(i / N), t2 = ab((i + 1) / N); M.cara(P(t, 0.8, R + 0.012), P(t2, 0.8, R + 0.012), P(t2, 0.9, R + 0.012), P(t, 0.9, R + 0.012), [0, 0, -1], 0); }
  },

  // ---- sucesos
  chapa(x, y, z, vx, vy, vz, tam) { const r = this.r, l = this.chapas; if (l.length >= this.MC) l.shift(); l.push({ x, y, z, vx: vx + (r() - 0.5) * 9, vy: vy + r() * 6, vz: vz + (r() - 0.5) * 9, a: r() * 6, b: r() * 6, va: (r() - 0.5) * 22, vb: (r() - 0.5) * 22, t: 0, vida: 1.6 + r() * 1.6, tam: tam * (0.7 + r() * 0.7), suelo: Mundo.alturaBajo(x, z, y + 1), gris: r() }); },
  revienta(e, op) { if (op?.silencio) { const y = e.p.y + Enemigos.alto(e); for (let i = 0; i < 12; i++) this.chapa(e.p.x + (this.r() - 0.5) * 0.6, y + (this.r() - 0.5) * 0.4, e.p.z + (this.r() - 0.5) * 0.6, 0, -3, 0, 0.8); return; } const n = Dibujo.calidad === 'baja' ? 8 : e.tipo === 'ancla' ? 26 : 14, y = e.p.y + Enemigos.alto(e), m = e.sobre; for (let i = 0; i < n; i++) this.chapa(e.p.x + (this.r() - 0.5), y + (this.r() - 0.5), e.p.z + (this.r() - 0.5), e.gx * 0.55 + (m ? m.vx * 0.7 : 0), 4 + e.gy * 0.4, e.gz * 0.55 + (m ? m.vz * 0.7 : 0), e.tipo === 'ancla' ? 1.5 : 1); },
  calca(i) { const s = this.sil[i], g = s.M.geometry, v = Vera; g.attributes.iA.array.set(v.aA.array); g.attributes.iB.array.set(v.aB.array); g.attributes.iA.needsUpdate = g.attributes.iB.needsUpdate = true; g.instanceCount = v.n; s.t = 0; },
  limpia() { this.chapas.length = 0; for (const s of this.sil) s.t = 9; this.calcaEn = -1; },

  fotograma(dt) {
    if (!this.m) return; this.giroEspiral += dt * 9;
    if (this.calcaEn > 0 && (this.calcaEn -= dt) <= 0) this.calca(1); for (const s of this.sil) s.t += dt;
    const l = this.chapas; let k = 0;
    for (const c of l) {
      c.t += dt; if (c.t > c.vida) continue; c.vy -= 24 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.z += c.vz * dt; c.a += c.va * dt; c.b += c.vb * dt;
      if (c.y < c.suelo + 0.05 && c.vy < 0) { if (Mundo.alturaBajo(c.x, c.z, c.suelo + 0.5) < c.suelo - 0.3) c.suelo = Mundo.alturaBajo(c.x, c.z, c.suelo + 0.5); else { c.y = c.suelo + 0.05; c.vy *= -0.42; c.vx *= 0.6; c.vz *= 0.6; c.va *= 0.5; c.vb *= 0.4; if (c.vy < 1) { c.vy = 0; c.b = Math.round(c.b / PI) * PI; c.vb = 0; } } }
      l[k++] = c;
    }
    l.length = k;
    for (const e of Enemigos.lista) {                        // estela de las toberas y vapor de las turbinas
      // escora (H5.2b): se ladea más cuanto más escorada; al zozobrar, vuelca (las que vuelan, casi de lado)
      if (e.vivo && !e.quieto) { const vu = e.zozobra > 0 || e.tumba > 0, k = vu ? (e.tipo === 'boya' || e.tipo === 'raya' ? 1.35 : 0.82) : (e.escora / (e.escoraMax || 100)) * 0.3; e.alV = tiende(e.alV || 0, k * e.lado, vu ? 0.12 : 0.18, dt); }
      if (!e.vivo || e.dist > 120) continue;
      if (e.tipo === 'raya' && this.r() < dt * (e.estado === 'ataca' ? 90 : 30)) { const s = this.r() < 0.5 ? -1 : 1, c = Math.cos(e.rumbo), z = Math.sin(e.rumbo); Efectos.pon(e.p.x + c * 0.55 * s - z * 1.1, e.p.y, e.p.z + z * 0.55 * s + c * 1.1, e.v.x * 0.3, e.v.y * 0.3, e.v.z * 0.3, 0.14, 0.55, 2, 1, -0.2, 2); }
      if (e.tipo === 'ancla' && this.r() < dt * 14) Efectos.pon(e.p.x - Math.sin(e.rumbo) * 1, e.p.y + 1.3, e.p.z + Math.cos(e.rumbo) * 1, -Math.sin(e.rumbo) * 2, 0.8, Math.cos(e.rumbo) * 2, 0.2, 0.8, 2, 0.9, -0.5, 1.5);
      if (e.levanta > 0 && this.r() < dt * 130) { const a = this.r() * TAU; Efectos.pon(e.p.x + Math.cos(a) * 0.7, e.p.y - 0.4 - this.r() * 2, e.p.z + Math.sin(a) * 0.7, 0, 7, 0, 0.05 + this.r() * 0.06, 0.4, 0, 0.9, 4, 0.5); }
    }
  },
  _mat(M, i, x, y, z, rumbo, cab, al, e, k0, k1, k2, k3) {     // gira al (eje z), cabeceo (eje x) y rumbo (eje y)
    const A = M.instanceMatrix.array, o = i * 16, c = Math.cos(rumbo), s = Math.sin(rumbo), p = Math.cos(cab), q = Math.sin(cab), u = Math.cos(al) * e, v = Math.sin(al) * e;
    const X = [c * u - s * q * v, p * v, s * u + c * q * v], Y = [-c * v - s * q * u, p * u, -s * v + c * q * u], Z = [-s * p * e, -q * e, c * p * e];
    A[o] = X[0]; A[o + 1] = X[1]; A[o + 2] = X[2]; A[o + 3] = 0; A[o + 4] = Y[0]; A[o + 5] = Y[1]; A[o + 6] = Y[2]; A[o + 7] = 0; A[o + 8] = Z[0]; A[o + 9] = Z[1]; A[o + 10] = Z[2]; A[o + 11] = 0; A[o + 12] = x; A[o + 13] = y; A[o + 14] = z; A[o + 15] = 1;
    const C = M.geometry.attributes.iCol.array, b = i * 4; C[b] = k0; C[b + 1] = k1; C[b + 2] = k2; C[b + 3] = k3;
  },
  cuadro() {
    const m = this.m, a = Juego.alfa, n = { boya: 0, raya: 0, ancla: 0, freno: 0, sirena: 0, cizalla: 0, erizo: 0, percebe: 0 }, t = Juego.t; if (!m) return;
    for (const e of Enemigos.lista) {
      if (!e.vivo || !m[e.tipo] || n[e.tipo] >= m[e.tipo].instanceMatrix.count) continue;
      const g = e.golpe < 0.16 ? 1 - e.golpe / 0.16 : 0, te = e.golpe < 0.5 ? Math.exp(-e.golpe * 7) * Math.sin(e.golpe * 38) : 0, pa = e.parado || 0;
      let x = mezcla(e.pa.x, e.p.x, a), y = mezcla(e.pa.y, e.p.y, a), z = mezcla(e.pa.z, e.p.z, a), cab = 0, al = te * 0.3 + (e.alV || 0), es = (e.tipo === 'boya' ? 1.3 : e.tipo === 'raya' ? 1.15 : e.tipo === 'freno' ? 0.8 : 1) * (1 + g * 0.08), r = e.rumbo;
      if (e.tipo === 'boya') { y += Math.sin(t * 2.1 + e.fase) * 0.05; cab = -e.cabeceo * 0 + e.cabeceo * 0.8 + te * 0.35; al += e.aturde > 0 ? Math.sin(t * 21) * 0.16 : Math.sin(t * 1.4 + e.n) * 0.05 || 0; if (e.estado === 'avisa') es *= 1 + 0.1 * e.aviso * (0.6 + 0.4 * Math.sin(t * 50)); }
      else if (e.tipo === 'raya') { cab = e.cabeceo + te * 0.4; const c = Math.cos(r), s = Math.sin(r); al += limita(-(e.v.x * c + e.v.z * s) * 0.035, -0.9, 0.9); if (e.estado === 'avisa') { al += Math.sin(t * 40) * 0.07 * e.aviso; cab += 0.25 * e.aviso; } if (e.estado === 'caida') al += Math.sin(t * 9) * 0.6; }
      else if (e.tipo === 'ancla') { cab = e.estado === 'avisa' ? 0.16 * e.aviso : e.levanta > 0 ? 0.35 * Math.sin(t * 4) : te * 0.12 - pa * 0.1; if (e.anda) al += Math.sin(t * 9) * 0.035; es = 1 + g * 0.03; }
      else if (e.tipo === 'cizalla') { cab = e.estado === 'avisa' ? (e.corta ? -0.08 : 0.14) * e.aviso : te * 0.15 - pa * 0.12; if (e.anda) al += Math.sin(t * 11) * 0.05; if (e.aturde > 0) al += Math.sin(t * 21) * 0.1; es = 1 + g * 0.04; }
      else if (e.tipo === 'freno') { r = e.rumbo; al = te * 0.15; }
      else if (e.tipo === 'erizo') { y += 0.5; cab = e.estado === 'anda' && !(e.zozobra > 0) ? -(e.rueda || 0) : 0; es = (1 + g * 0.06) * (e.estado === 'avisa' ? 1 + 0.18 * e.aviso * (0.7 + 0.3 * Math.sin(t * 46)) : e.estado === 'caida' ? 1.22 - 0.22 * Math.min(1, e.t / 0.5) : 1); al = te * 0.2 + (e.alV || 0); }
      else if (e.tipo === 'percebe') { al = te * 0.12 + (e.alV || 0); es = 1 + g * 0.04; cab = pa * -0.06; }
      else if (e.tipo === 'sirena') { al = te * 0.2 + (e.alV || 0); es = 1 + g * 0.05; if (e.estado === 'carga') y += Math.sin(t * 60) * 0.03 * e.aviso; }
      this._mat(m[e.tipo], n[e.tipo]++, x, y, z, r, cab, al, es, e.estado === 'avisa' || e.estado === 'carga' ? 0.35 + 0.65 * e.aviso : e.tipo === 'percebe' && (e.estado === 'ataca' || e.estado === 'caida') ? 0.45 : 0, g, e.tipo === 'ancla' ? e.brazos * 2.1 : e.tipo === 'cizalla' ? e.brazos * 1.6 : e.tipo === 'percebe' ? e.brazos * -1.15 : 0, e.veterana ? e.fase % (PI * 500 / 3) - PI * 500 / 3 - 1 : e.fase);   // veterana: fase en negativo (un múltiplo de los periodos de aModo 1 y 3)
    }
    for (const k in n) m[k].count = n[k];
    let i = 0; for (const b of Enemigos.balas) if (i < 24) this._mat(m.bala, i++, mezcla(b.xa, b.x, a), mezcla(b.ya, b.y, a), mezcla(b.za, b.z, a), t * 5, t * 3, 0, 1 + Math.sin(t * 30) * 0.12, b.nuestra ? 1 : 0.1, b.nuestra ? 0.8 : 0, 0, 0); m.bala.count = i;
    i = 0; for (const q of Ciudad.mareografos) if (Math.hypot(q.x - Camara.x, q.z - Camara.z) < 320) this._mat(m.mareo, i++, q.x, q.y, q.z, -PI / 2, 0, 0, 1, 0, 0, Math.max(q.luz * (0.85 + 0.15 * Math.sin(t * 2.2)), q.carga), 0); m.mareo.count = i;
    const F = Misiones.id && MISIONES[Misiones.id].fases[Misiones.fase], s = Misiones.sitio; if (F && F.tipo === 'latido' && s) { const p = Math.pow(Math.max(0, Math.sin(t * 4.2)), 6) + 0.6 * Math.pow(Math.max(0, Math.sin(t * 4.2 - 0.9)), 6); this._mat(m.latido, 0, s.x, s.y + Math.sin(t * 1.6) * 0.15, s.z, t * 0.7, 0, 0, 1 + p * 0.22, 0, p * 0.5, 0, 0); m.latido.count = 1; } else m.latido.count = 0;
    i = 0; for (const c of this.chapas) this._mat(m.chapa, i++, c.x, c.y, c.z, c.a, c.b, 0, c.tam * Math.min(1, (c.vida - c.t) * 3), 0, 0, 0, 0); m.chapa.count = i;
    for (const k in m) { const M = m[k]; M.visible = M.count > 0; if (M.visible) { M.instanceMatrix.needsUpdate = true; M.geometry.attributes.iCol.needsUpdate = true; } }
    const q = Combate.rem; this.espiral.visible = !!q; if (q) { const D = CFG.remolino.dura; this.uE.uC.value.set(q.x, q.y, q.z); this.uE.uRad.value = q.r * Math.min(1, 0.35 + q.t * 4) * (1 - 0.35 * suave(q.t, D * 0.6, D)); this.uE.uK.value = suave(q.t, 0, 0.12) * (1 - suave(q.t, D * 0.65, D)); this.uE.uGiro.value = this.giroEspiral; }
    for (const s2 of this.sil) { const k = 1 - s2.t / 0.4; s2.M.visible = k > 0; s2.u.uK.value = Math.max(0, k); }
  },
};
