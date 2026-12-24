// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · la estela de la Galerna: en el agua, dos bandas de espuma que salen de los patines y se abren en V; en tierra, con el
// turbo y una estela comprada, una cinta baja que sale de la rueda de atrás.
'use strict';
// La popa deja muestras (posición, lateral, instante…) y en cada fotograma se rehacen los bordes según la edad. La última fila va siempre
// pegada a la moto. Los tramos van numerados y las filas de tramos distintos no se unen: así un corte es un corte.
// Todo se reserva en «empieza» y se dibuja en una sola llamada.
const EstelaMoto = {
  MAX: 220, CAMPOS: 10,                  // campos: x, y, z, lateral x, lateral z, instante, metros, fuerza, velocidad, tramo (< 0 en tierra)
  malla: null, n: 0, tramo: 0, abierta: false, s: 0,

  empieza(E, uEstela) {
    const F = this.MAX + 1, nv = F * 6, g = new THREE.BufferGeometry();
    this.h = new Float32Array(F * this.CAMPOS); this.desde = new Float32Array(F); this.hasta = new Uint16Array(F);
    const at = (l, n) => { const a = new THREE.BufferAttribute(new Float32Array(n * l), l); a.setUsage(THREE.DynamicDrawUsage); return a; };
    this.pos = at(3, nv); this.dat = at(4, nv);                                 // dat: de lado a lado (−1 a 1), metros, edad (0-1), fuerza (< 0 en tierra)
    this.ix = new THREE.BufferAttribute(new Uint16Array(this.MAX * 24), 1); this.ix.setUsage(THREE.DynamicDrawUsage);
    g.setAttribute('position', this.pos); g.setAttribute('aD', this.dat); g.setIndex(this.ix); g.setDrawRange(0, 0);
    this.u = Object.assign({ uEstela, uTinta: { value: 0 }, uOlaV: Vera.u.uOlaV }, U);
    this.malla = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: this.u, side: THREE.DoubleSide, transparent: true, depthWrite: false,
      // la misma altura de ola que el mar (Materiales.mar) y un pelo hacia la cámara, para que el relieve del agua no la muerda
      vertexShader: `attribute vec4 aD; varying vec4 vD; varying vec3 vP; uniform vec3 uCam,uVera; uniform float uOlaV,uT;` + GLSL_OLEAJE + `
void main(){ vP=position; vD=aD; float d=length(vP.xz-uCam.xz);
  if(aD.w>0.&&uOlaV>0.) vP.y+=olas(vP.xz,d).x*uOlaV*smoothstep(300.,235.,d)*(.12+.88*smoothstep(5.,26.,length(vP.xz-uVera.xz)));
  vec4 q=viewMatrix*vec4(vP,1.); q.xyz*=.996; gl_Position=projectionMatrix*q; }`,
      fragmentShader: GLSL_COMUN + `varying vec4 vD; varying vec3 vP; uniform vec3 uEstela; uniform float uTinta;
void main(){
  float e=vD.z, p=1.-abs(vD.x), k=abs(vD.w), D=length(vP-uCam), a; vec3 c;
  if(vD.w<0.){   // tierra: hilo claro en el centro, halo de color y vetas que se deshilachan hacia atrás
    float h=texture2D(uRuido,vec2(vD.y*.045,vD.x*.21)).r, nucleo=smoothstep(.62,.95,p)*(1.-e);
    c=uEstela*(1.+.6*p)+vec3(.55)*nucleo; a=(p*p*.75+nucleo*.5)*mix(1.,smoothstep(.40,.58,h),smoothstep(.1,.7,e))*pow(1.-e,1.4);
  } else {       // agua: el ruido va fijo en el mundo, la espuma se queda donde cayó. Nace densa, se abre en encaje y se rompe por los bordes
    float n1=texture2D(uRuido,vP.xz*.17).r, n2=texture2D(uRuido,vP.xz*.47+.3).g, n3=texture2D(uRuido,vP.xz*1.31+.7).b, n=n1*.3+n2*.35+n3*.35;
    float q=1.-p, lim=mix(.34,.64,pow(e,.55))+q*q*.24, dentro=smoothstep(0.,.45,p+(n2-.5)*.7);
    float densa=smoothstep(lim-.06,lim+.08,n), encaje=(1.-smoothstep(.012,.075,abs(n2*.6+n3*.4-.5)))*dentro*(1.-e*.6), es=max(densa,encaje*.62);
    a=max(es*.9,dentro*.30*(1.-e))*(1.-smoothstep(.5,1.,e));
    vec3 luz=uAmbC*1.1+uSolColor*.5+uHalo*.06, espuma=vec3(.80,.97,.93)*(luz+.05)*(.72+.56*n3);
    float borde=smoothstep(.38,.85,q+(n2-.5)*.9);
    c=mix(mix(vec3(.10,.52,.50)*(luz+.04),espuma,es),mix(uEstela*(luz*.6+.5)*(.45+.35*es+.5*n3),espuma+uEstela*.15,borde*es*.8),uTinta);
  }
  gl_FragColor=vec4(conNiebla(c,vP),a*k*smoothstep(.6,2.6,D));
}` }));
    this.malla.frustumCulled = false; this.malla.visible = false; this.malla.renderOrder = 4; E.add(this.malla);
  },
  limpia() { this.n = 0; this.abierta = false; if (this.malla) this.malla.visible = false; },
  corta() { if (this.abierta) { this.abierta = false; this.n++; } },            // la fila pegada a la moto se queda como final del tramo

  // t: reloj de los efectos. tinta: ¿hay una estela comprada?
  fotograma(t, dt, tinta) {
    const m = Moto, h = this.h, C = this.CAMPOS, poca = Dibujo.calidad === 'baja', quieto = Opciones.movimientoReducido;
    this.u.uTinta.value = tinta ? 1 : 0;
    this.vidaAgua = quieto ? 1.3 : 2.6; this.vidaTierra = quieto ? 0.35 : 0.7;
    // fuera lo que ya se ha apagado
    let k = 0; while (k < this.n && t - h[k * C + 5] > this._vida(h[k * C + 9])) k++;
    if (k) { h.copyWithin(0, k * C, (this.n + 1) * C); this.n -= k; }

    const v = Math.abs(m.vel), agua = m.acuatica, sale = Jugador.modo === 'moto' && !m.aire && v > 1 && (agua || tinta && m.turbo && m.vel > 1);
    if (!sale) this.corta();
    else {
      const a = Juego.alfa, r = m.rumboA + anguloCorto(m.rumbo - m.rumboA) * a, fx = Math.sin(r), fz = -Math.cos(r), d = m.vel < 0 ? 0.85 : agua ? -0.85 : -CFG.moto.batalla / 2;
      const x = mezcla(m.pa.x, m.p.x, a) + fx * d, z = mezcla(m.pa.z, m.p.z, a) + fz * d, y0 = mezcla(m.pa.y, m.p.y, a), signo = agua ? 1 : -1;
      // otro medio, marcha atrás o un cambio de sitio de golpe: tramo nuevo
      if (this.abierta && (signo * this.tramo < 0 || m.vel * this.sentido < 0 || Math.hypot(x - this.x, z - this.z) > 1.5 + v * dt * 1.6)) this.corta();
      if (!this.abierta) {
        this.abierta = true; this.tramo = signo * (Math.abs(this.tramo) % 9999 + 1); this.sentido = m.vel; this.s = 0; this.rumbo = r;
        if (this.n >= this.MAX) this._quita();
      } else {
        // la fila anterior pasa a ser muestra si ya hay bastante recorrido o giro desde la última guardada
        this.s += Math.hypot(x - this.x, z - this.z);
        const paso = Math.max(0.25, v * 0.024) * (poca ? 2 : 1), giro = (poca ? 8 : 4) * RAD, o = (this.n - 1) * C;
        if (!this.n || h[o + 9] !== this.tramo || this.s - h[o + 6] > paso || Math.abs(anguloCorto(r - this.rumbo)) > giro) {
          this.n++; this.rumbo = r; if (this.n >= this.MAX) this._quita();
        }
      }
      this.x = x; this.z = z;
      const o = this.n * C; h[o] = x; h[o + 1] = agua ? CFG.mar.nivel : Mundo.alturaBajo(x, z, y0 + 0.4); h[o + 2] = z; h[o + 3] = -fz; h[o + 4] = fx;
      h[o + 5] = t; h[o + 6] = this.s; h[o + 7] = agua ? suave(v, 1, 7) : 1; h[o + 8] = v; h[o + 9] = this.tramo;
    }
    this._cose(t, quieto);
  },
  _vida(tramo) { return tramo < 0 ? this.vidaTierra : this.vidaAgua; },
  // la muestra más vieja. No debería hacer falta: en MAX cabe todo lo que está vivo (lo comprueba pruebas/estela.js)
  _quita() { this.h.copyWithin(0, this.CAMPOS, (this.n + 1) * this.CAMPOS); this.n--; },

  _cose(t, quieto) {
    const h = this.h, C = this.CAMPOS, F = this.n + (this.abierta ? 1 : 0), P = this.pos.array, D = this.dat.array, I = this.ix.array, desde = this.desde, hasta = this.hasta;
    this.malla.visible = F > 1; if (F < 2) return;
    // principio y final de cada tramo, para afinar las puntas
    for (let i = 0; i < F; i++) desde[i] = i && h[i * C + 9] === h[i * C - C + 9] ? desde[i - 1] : h[i * C + 6];
    for (let i = F - 1; i >= 0; i--) hasta[i] = i < F - 1 && h[i * C + 9] === h[i * C + C + 9] ? hasta[i + 1] : i;
    let q = 0;
    for (let i = 0; i < F; i++) {
      const o = i * C, x = h[o], y = h[o + 1], z = h[o + 2], lx = h[o + 3], lz = h[o + 4], s = h[o + 6], v = h[o + 8], tr = h[o + 9], agua = tr > 0, vida = this._vida(tr);
      const edad = Math.min(t - h[o + 5], vida), e = edad / vida, u = hasta[i] * C, vivo = this.abierta && tr === this.tramo;
      let f = h[o + 7] * suave(s - desde[i], -0.1, 1.2);
      if (!vivo) f *= mezcla(1, suave(h[u + 6] - s, -0.05, 1.8), Math.min(1, (t - h[u + 5]) / 0.25));   // al cortarse, la punta se deshace en un cuarto de segundo
      const abre = agua ? 0.32 + (0.45 + v * 0.075) * (1 - Math.exp(-edad / 1.3)) : 0;
      const ancho = agua ? 0.17 + (0.3 + v * 0.013) * (1 - Math.exp(-edad / 0.8)) : 0.21 * Math.pow(1 - e, 1.3) + 0.01;
      const onda = agua && !quieto ? 0.16 * Math.min(1, edad / 1.2) : 0;
      for (let b = 0; b < 2; b++) for (let k = 0; k < 3; k++) {
        const w = b ? 1 : -1, lado = w * (abre + (k - 1) * ancho + onda * Math.sin(s * 0.62 + t * 1.5 + b * 2.1)), c = i * 6 + b * 3 + k, p = c * 3, d = c * 4;
        P[p] = x + lx * lado; P[p + 1] = y + (agua ? 0.035 : k === 1 ? 0.06 + 0.15 * (1 - e) : 0.04); P[p + 2] = z + lz * lado;
        D[d] = k - 1; D[d + 1] = s; D[d + 2] = e; D[d + 3] = agua ? f + 1e-4 : -f - 1e-4;
      }
      if (i && tr === h[o - C + 9] && e < 1) for (let b = 0; b < (agua ? 2 : 1); b++) for (let k = 0; k < 2; k++) {
        const c = i * 6 + b * 3 + k, a = c - 6; I[q++] = a; I[q++] = c; I[q++] = a + 1; I[q++] = a + 1; I[q++] = c; I[q++] = c + 1;
      }
    }
    this.malla.geometry.setDrawRange(0, q); this.pos.updateRange.count = F * 18; this.dat.updateRange.count = F * 24; this.ix.updateRange.count = q;
    this.pos.needsUpdate = this.dat.needsUpdate = this.ix.needsUpdate = true;
  },
};
