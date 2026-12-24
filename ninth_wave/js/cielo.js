// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · la hora del día: luz, niebla y cielo. Todo el mundo comparte estos uniformes y estas funciones GLSL.
'use strict';
const lineal = hex => { const c = new THREE.Color(); const n = parseInt(hex.slice(1), 16), f = v => { v /= 255; return v < 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; c.r = f(n >> 16); c.g = f(n >> 8 & 255); c.b = f(n & 255); return c; };

const U = {
  uCenit: { value: null }, uHorizonte: { value: null }, uHalo: { value: null }, uNiebla: { value: null }, uSolColor: { value: null }, uAmbC: { value: null }, uAmbS: { value: null },
  uSol: { value: new THREE.Vector3() }, uLuz: { value: new THREE.Vector3() }, uCam: { value: new THREE.Vector3() }, uVera: { value: new THREE.Vector3() }, uLuzFarola: { value: 0 }, uGalerna: { value: new THREE.Vector4() }, uVagon: { value: new THREE.Vector4() },
  uRelojVent: { value: new THREE.Vector2() },
  uDens: { value: 0 }, uVent: { value: 0 }, uT: { value: 0 }, uEstrellas: { value: 0 }, uExpo: { value: 1 },
  uRuido: { value: null },
  tSombra: { value: null }, uSombraM: { value: new THREE.Matrix4() }, uSombraT: { value: new THREE.Vector2(1, 1) },
  tCerca: { value: null }, uCercaM: { value: new THREE.Matrix4() }, uCercaT: { value: 0 },
  uDetalle: { value: 420 },
  uFrente: { value: new THREE.Vector2(0, 0) },      // la luz que cruza la ciudad al final: x del frente, fuerza
  tCalle: { value: null }, uCalleM: { value: new THREE.Vector4(0, 0, 1, 1) },   // luz de calle de noche (dibujo.js, _luzCalle)
  // bajo el agua (H5.1, AguaVista en agua.js): cuánto (0-1, entra y sale en 0,15 s), densidad de la niebla (3 / visibilidad), color y brillo de las cáusticas
  // aspecto ciberpunk (neon.js): fuerza de los neones (0 = la ciudad de siempre), suelo mojado, bruma baja, luz de color del suelo y color de cada barrio
  uNeon: { value: 0 }, uMojado: { value: 0 }, uBruma: { value: 0 }, tNeon: { value: null }, tBarrio: { value: null }, tPiel: { value: null }, tPielC: { value: null }, tSalas: { value: null }, uSalas: { value: 0 }, uPiel: { value: 0 }, uKitR: { value: 0 }, uPega: { value: 0 }, uKitF: { value: 1 }, uVerdeR: { value: 90 },
  uAgua: { value: 0 }, uQuieto: { value: 0 }, uAguaD: { value: 0.1 }, uAguaColor: { value: new THREE.Color(0.01, 0.07, 0.08) }, uCaust: { value: 1 },
};

const GLSL_COMUN = `
uniform vec3 uCenit,uHorizonte,uHalo,uNiebla,uSolColor,uAmbC,uAmbS,uSol,uLuz,uCam;
uniform vec2 uRelojVent;
uniform float uDens,uVent,uT,uEstrellas,uDetalle;
uniform sampler2D uRuido; uniform vec2 uFrente;
uniform sampler2D tCalle; uniform vec4 uCalleM;
uniform float uAgua,uQuieto,uAguaD,uCaust; uniform vec3 uAguaColor;
uniform float uNeon,uMojado,uBruma; uniform sampler2D tNeon,tBarrio;
vec3 cielo(vec3 d){
  float t=pow(clamp(d.y/.62,0.,1.),.62), a=max(0.,dot(d,uSol));
  return mix(uHorizonte,uCenit,t)+uHalo*(.2*pow(a,10.)+.8*pow(a,110.));
}
vec3 colorNiebla(vec3 d){ float a=max(0.,dot(d,uSol)); return mix(uNiebla,uHalo,.55*pow(a,8.)); }
// luz que la superficie concentra en una red de líneas finas (cáusticas): cinco ondas que se pliegan unas sobre otras
float red(vec2 q,float t){ vec2 p=mod(q*6.28318,6.28318)-250., i=p; float c=1.; for(int n=0;n<4;n++){ float s=t*(1.-3.5/float(n+1)); i=p+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x)); c+=1./length(vec2(p.x/(sin(i.x+s)/.005),p.y/(cos(i.y+s)/.005))); } c=1.17-pow(c/4.7,1.4); return min(1.6,pow(abs(c),8.)); }
vec3 conNiebla(vec3 c,vec3 p){
  vec3 v=p-uCam; float D=length(v);
  float f=(1.-exp(-uDens*D*uDens*D))*exp(-max(0.,p.y-20.)/260.);
  if(uFrente.y>0.){ float q=p.x-uFrente.x+22.*texture2D(uRuido,p.zy*.004).r*sin(p.z*.013); c+=uFrente.y*(q<0.?vec3(1.6,1.5,1.2)*exp(q*.35)*1.6:vec3(.10,.95,.74)*exp(-q*.011)*(.35+.65*smoothstep(.45,.7,texture2D(uRuido,vec2(p.x*.02-uT*.5,(p.y+p.z)*.03)).r))+vec3(1.1,.75,.3)*exp(-q*.06)*.9); }
  if(uBruma>0.&&uAgua<=0.){   // niebla baja que entra del mar: llena las calles y desde arriba es un manto. Se suma por altura a lo largo de la mirada
    float H=13., a=max(-2.,uCam.y)+2., b=max(-2.,p.y)+2., dy=b-a, me=abs(dy)<.05?exp(-a/H):(exp(-a/H)-exp(-b/H))*H/dy;
    float tb=uT*(1.-uQuieto); vec2 vi=vec2(tb*.0042,tb*.0016), q=mix(uCam.xz,p.xz,min(1.,26./D)), q2=mix(uCam.xz,p.xz,min(1.,80./D));       // dos lecturas en la mirada: los bancos tienen fondo
    float ba=texture2D(uRuido,q*.0105+vi*2.).r*.45+texture2D(uRuido,q2*.0043+vi).r*.9+texture2D(uRuido,p.xz*.0024-vi*.6).g*.5; ba=smoothstep(.72,1.12,ba);
    float alto=smoothstep(30.,130.,uCam.y), g=1.-exp(-uBruma*me*max(0.,D-6.)*(.007+.040*ba)*(1.+2.6*alto));       // desde arriba se atraviesa poca niebla: se carga para que las calles queden bajo un manto
    vec3 ne=texture2D(tNeon,(p.xz-uCalleM.xy)*uCalleM.zw,1.5).rgb; vec3 nl=texture2D(tNeon,(p.xz-uCalleM.xy)*uCalleM.zw,4.).rgb;
    vec3 cn=colorNiebla(v/D); cn=cn*1.25+(cn*.6+uHalo*.045)*(.6+.7*ba)*uNeon+(ne*ne*.55+nl*nl*.9)*uNeon*exp(-b/18.);       // la ciudad ilumina su niebla por dentro
    c=mix(c,cn,min(.88,g)); }
  c=mix(c,colorNiebla(v/D),f*(1.-.55*uFrente.y));
  if(uAgua>0.){   // bajo el agua: luz de la superficie en franjas (cáusticas) en lo sumergido y niebla densa del color del agua
    if(p.y<-2.05&&uCaust>0.&&uNeon>0.){ float tq=uT*(1.-uQuieto)*.55; vec2 q=(p.xz+vec2(.7,-.5)*p.y)*.17; float k=red(q,tq+23.); k=k*.75+.35*red(q*.53+.3,tq*.8+7.); c+=(c*9.+uAguaColor*3.)*uCaust*k*exp((p.y+2.)*.16)*(1.-smoothstep(25.,60.,D)); }
    else if(p.y<-2.05&&uCaust>0.){ float tq=uT*(1.-uQuieto); vec2 q=(p.xz+vec2(.7,-.5)*p.y)*.11+vec2(tq*.045,tq*.03); float k=texture2D(uRuido,q).r+texture2D(uRuido,q*1.9-vec2(tq*.05,0.)).g; c+=uAguaColor*3.2*uCaust*smoothstep(1.05,1.35,k)*exp((p.y+2.)*.12); }
    if(uNeon>0.){   // con el aspecto nuevo, el agua se come primero los rojos y abajo hay menos luz
      c*=mix(vec3(1.),exp(-vec3(.085,.022,.012)*(D+max(0.,-2.-p.y)*1.5)),uAgua); vec2 h=normalize(v.xz+1e-4); float lu=max(0.,v.y/D); vec3 ac=uAguaColor*(.75+1.1*lu*lu+.35*smoothstep(-.6,.3,v.y/D));
      c=mix(c,ac,uAgua*(1.-exp(-uAguaD*D*.8))); }
    else c=mix(c,uAguaColor,uAgua*(1.-exp(-uAguaD*D)));
  }
  return c;
}
// de noche: charcos de las farolas y luz de los escaparates en el suelo y en lo bajo de las fachadas
vec3 luzNeon(vec3 p,vec3 n){ if(uNeon<=0.) return vec3(0.); vec3 g=texture2D(tNeon,(p.xz+n.xz*1.6-uCalleM.xy)*uCalleM.zw).rgb; return g*g*uNeon*exp(-max(0.,p.y-6.)/5.)*(.55+.45*smoothstep(0.,4.,p.y)); }
vec3 luzCalle(vec3 p,vec3 n){
  float k=smoothstep(.35,.62,uVent); if(k<=0.) return vec3(0.);
  vec2 t=texture2D(tCalle,(p.xz+n.xz*1.2-uCalleM.xy)*uCalleM.zw).rg;
  return k*exp(-max(0.,p.y-.1)/2.6)*(t.r*vec3(1.,.584,.254)*2.4+t.g*vec3(1.,.768,.479)*1.6);
}
float azar1(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec3 azar3(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yxz+33.33); return fract((q.xxy+q.yzz)*q.zyx); }
`;
const GLSL_SOMBRA = `
uniform highp sampler2D tSombra,tCerca; uniform mat4 uSombraM,uCercaM; uniform vec2 uSombraT; uniform float uCercaT;
float _pcf(highp sampler2D t,vec2 T,vec3 q){
  vec2 c=q.xy*T-.5, f=fract(c); ivec2 i=ivec2(floor(c));
  vec4 s=vec4(texelFetch(t,i,0).r,texelFetch(t,i+ivec2(1,0),0).r,texelFetch(t,i+ivec2(0,1),0).r,texelFetch(t,i+ivec2(1,1),0).r);
  s=step(vec4(q.z),s); return mix(mix(s.x,s.y,f.x),mix(s.z,s.w,f.x),f.y);
}
float sombra(vec3 p,vec3 n){
  float s=1.;
  vec4 q=uSombraM*vec4(p+n*.45,1.);
  if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.) s=_pcf(tSombra,uSombraT,q.xyz-vec3(0.,0.,.0006));
  if(uCercaT>0.){ q=uCercaM*vec4(p+n*.07,1.); if(q.x>.001&&q.x<.999&&q.y>.001&&q.y<.999&&q.z<1.) { vec3 z=q.xyz-vec3(0.,0.,.0011); vec2 T=vec2(uCercaT), e=vec2(1.3)/uCercaT; float m=_pcf(tCerca,T,z); if(uNeon>0.) m=(m*2.+_pcf(tCerca,T,z+vec3(e.x,e.y*.4,0.))+_pcf(tCerca,T,z-vec3(e.x,e.y*.4,0.))+_pcf(tCerca,T,z+vec3(-e.x*.4,e.y,0.))+_pcf(tCerca,T,z-vec3(-e.x*.4,e.y,0.)))/6.; s=min(s,m); } }
  return s;
}
vec3 luzDe(vec3 n,float ao,float sh){ return mix(uAmbS,uAmbC,.5+.5*n.y)*ao+uSolColor*max(0.,dot(n,uLuz))*sh; }
`;

const Cielo = {
  id: 0, malla: null, desde: null, hasta: null, k: 1, dura: 0, ahora: null,

  empieza() {
    U.uRuido.value = this._ruido();
    const g = new THREE.SphereGeometry(3000, 32, 24);
    this.malla = new THREE.Mesh(g, new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, uniforms: Object.assign({ uCubierta: { value: 0 } }, U),
      vertexShader: `varying vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); gl_Position=p.xyww; }`,
      fragmentShader: GLSL_COMUN + `
varying vec3 vD;
float f(vec2 p){ return texture2D(uRuido,p).r*.6+texture2D(uRuido,p*2.3+.31).r*.28+texture2D(uRuido,p*5.1+.7).r*.12; }
void main(){
  vec3 d=normalize(vD); float a=max(0.,dot(d,uSol)); vec3 c=cielo(d);
  float el=asin(clamp(d.y,-1.,1.))*57.2958, az=atan(d.x,-d.z);                // los factores de az son enteros/2pi: el ruido empalma por detrás
  // disco con un borde suave
  float s=acos(clamp(dot(d,uSol),-1.,1.))*57.2958;
  c+=mix(uHalo,vec3(1.),.35)*(3.2*smoothstep(1.62,1.42,s)+.5*exp(-s*.55));
  if(el>0.){
    // velos altos, muy estirados
    vec2 q=d.xz/(d.y+.16);
    float v=f(q*vec2(.035,.12)+vec2(.2,.1)); v=smoothstep(.5,.78,v)*smoothstep(3.,16.,el);
    vec3 cl=mix(uHorizonte*.75+uCenit*.35,uHalo*1.15,.18+.82*pow(a,3.));
    c=mix(c,cl,v*.42);
    // bancos finos entre 2 y 24 grados: panza encendida y lomo violeta
    float b=0.;
    for(int i=0;i<6;i++){
      float fi=float(i), h=3.2+fi*3.6+sin(fi*2.4)*1.2, g=.5+fi*.16;
      float n=f(vec2(az*.3183099+fi*.37,fi*.173+.05)), n2=f(vec2(az*1.1140846+fi*.71,el*.035+fi*.2));
      float w=(n-.46)*9.*g; float e=(el-h)-(n2-.5)*2.6;
      float m=smoothstep(0.,.5+g*.3,w-abs(e)*1.1)*smoothstep(0.,.12,n-.46);
      vec3 cb=mix(uNiebla*.8+uCenit*.25,uHalo*1.25,clamp(.5-e*.55/g,0.,1.)*(.3+.7*pow(a,1.6)));
      c=mix(c,cb,m*(.62-fi*.05));
    }
    if(uNeon>0.){   // la ciudad se refleja en las nubes: panza de color y resplandor bajo
      float n=f(d.xz/(d.y+.22)*.11+vec2(uT*.0006,0.)); float de=smoothstep(.6,1.,uNeon)*.8+.2; vec3 lu=de*mix(vec3(.55,.10,.42),vec3(.06,.34,.52),smoothstep(-.6,.6,sin(az+.8)));
      c=mix(c,uNiebla*.55+lu*.16,smoothstep(.42,.75,n)*smoothstep(1.,14.,el)*.62*uNeon); c+=lu*uNeon*.30*exp(-max(0.,el)*.085); }
    if(uEstrellas>0.){ vec2 e=floor(vec2(az*70.028175,el*1.6)); vec3 h=azar3(e); vec2 u=fract(vec2(az*70.028175,el*1.6))-.5-(h.xy-.5)*.7; c+=vec3(.9,.95,1.)*uEstrellas*step(.93,h.z)*smoothstep(.12,.0,length(u*vec2(.75,1.)))*smoothstep(4.,25.,el)*(1.+.4*sin(uT*2.+h.x*40.)); }
  }
  // costas lejanas: dos planos de lomas bajas sobre el horizonte, abiertas hacia el sol
  float ab=smoothstep(.22,.75,abs(sin((az-atan(uSol.x,-uSol.z))*.5)));
  float l1=(f(vec2(az*.6366198,.11))-.36)*9.*ab, l2=(f(vec2(az*.9549297+.4,.53))-.4)*5.4*ab;
  vec3 nb=colorNiebla(normalize(vec3(d.x,.02,d.z)));
  if(el<l1) c=mix(c,mix(nb,uCenit,.34),.75);
  if(el<l2) c=mix(nb,uCenit*.9,.2);
  if(uNeon>0.&&el<max(l1,l2)&&el>.05){ vec2 g=vec2(az*300.,el*9.); vec3 h=azar3(floor(g)); vec2 u=fract(g)-.5; c+=mix(vec3(1.,.55,.25),mix(vec3(.3,.7,1.),vec3(1.,.25,.7),step(.7,h.z)),step(.5,h.z))*step(.93,h.x)*smoothstep(.45,.1,length(u))*uNeon*smoothstep(2.2,.2,el)*(.2+.5*h.y); }   // luces de la otra orilla
  c=mix(nb,c,smoothstep(-.35,1.6,el+.0));
  gl_FragColor=vec4(mix(c,uAguaColor,uAgua),1.);
}` }));
    this.malla.frustumCulled = false; this.malla.renderOrder = 50;
    this.hora(0, 0);
    return this.malla;
  },
  // ruido de valor repetible, 4 canales
  _ruido() {
    const N = 256, r = azar(4242), capas = [8, 16, 32, 64].map(n => ({ n, v: Float32Array.from({ length: n * n }, () => r()) })), d = new Uint8Array(N * N * 4);
    const m = (c, x, y) => { const X = x * c.n, Y = y * c.n, i = Math.floor(X), j = Math.floor(Y), s = t => t * t * (3 - 2 * t), u = s(X - i), w = s(Y - j), g = (a, b) => c.v[(b % c.n) * c.n + a % c.n]; return mezcla(mezcla(g(i, j), g(i + 1, j), u), mezcla(g(i, j + 1), g(i + 1, j + 1), u), w); };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const a = capas.map(c => m(c, x / N, y / N)), k = (y * N + x) * 4; d[k] = 255 * (a[0] * 0.5 + a[1] * 0.28 + a[2] * 0.14 + a[3] * 0.08); d[k + 1] = 255 * a[2]; d[k + 2] = 255 * a[3]; d[k + 3] = 255 * r(); }
    const t = new THREE.DataTexture(d, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  },
  _dir(al, az, v) { const a = al * RAD, b = az * RAD; return v.set(Math.cos(a) * Math.sin(b), Math.sin(a), -Math.cos(a) * Math.cos(b)); },
  _lee(h) {
    return { cenit: lineal(h.cenit), horizonte: lineal(h.horizonte), halo: lineal(h.halo), niebla: lineal(h.niebla), sol: lineal(h.sol).multiplyScalar(h.intensidad), ac: lineal(h.ambCielo).multiplyScalar(h.ambiente*1.3), as: lineal(h.ambSuelo).multiplyScalar(h.ambiente*1.3), n: [h.densidad, h.altura, h.alturaLuz, h.rumbo, h.exposicion, h.ventanas, h.estrellas] };
  },
  // con el aspecto ciberpunk cambian los colores; la altura y el rumbo de la luz son los de siempre (los usa el sigilo)
  tabla(id) { return typeof Neon !== 'undefined' && Neon.activo ? HORAS_NEON[id] : HORAS[id]; },
  // pasa a otra hora en «dura» segundos
  hora(id, dura = 6) {
    this.inicioVent = U.uT.value;
    this.antesVent = U.uRelojVent.value.y;
    this.hasta = this._lee(this.tabla(id)); this.desde = dura > 0 && this.ahora ? this.ahora : this.hasta; this.k = dura > 0 ? 0 : 1; this.dura = dura; this.id = id;
    if (U.uRuido.value) this._aplica(); this._ventanas();
  },
  fotograma(dt) { U.uT.value += dt; if (this.k < 1) { this.k = Math.min(1, this.k + dt / this.dura); this._aplica(); } this._ventanas(); },
  _ventanas() {
    const t = U.uT.value, fija = Opciones.movimientoReducido, v = this.tabla(this.id).ventanas;
    const tarde = this.dura && (this.id === 3 || this.id === 4) && this.antesVent < v;
    const luz = tarde ? mezcla(this.antesVent, v, suave(t - this.inicioVent, 0, 20)) : U.uVent.value;
    U.uRelojVent.value.set(fija ? this.inicioVent : t, fija ? v : luz);
  },
  _aplica() {
    const a = this.desde, b = this.hasta, t = this.k * this.k * (3 - 2 * this.k), c = k => a[k].clone().lerp(b[k], t);
    const n = a.n.map((v, i) => i === 3 ? v + anguloCorto((b.n[3] - v) * RAD) * GRA * t : mezcla(v, b.n[i], t));
    const q = this.ahora = { cenit: c('cenit'), horizonte: c('horizonte'), halo: c('halo'), niebla: c('niebla'), sol: c('sol'), ac: c('ac'), as: c('as'), n };
    U.uCenit.value = q.cenit; U.uHorizonte.value = q.horizonte; U.uHalo.value = q.halo; U.uNiebla.value = q.niebla; U.uSolColor.value = q.sol; U.uAmbC.value = q.ac; U.uAmbS.value = q.as;
    U.uDens.value = n[0]; this._dir(n[1], n[3], U.uSol.value); this._dir(n[2], n[3], U.uLuz.value); U.uExpo.value = n[4]; U.uVent.value = n[5]; U.uEstrellas.value = n[6];
    if (Dibujo.r) Dibujo.sombraVieja = true;
  },
};
