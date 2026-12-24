// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · lo que se ve de la Galerna solo desde los ojos de quien conduce: la pantalla con la velocidad y el turbo, la cúpula de
// cristal y los espejos. Solo dibuja, en una llamada, y solo en primera persona. Los datos salen de Moto; nada vuelve a la simulación.
'use strict';

const CuadroMoto = {
  malla: null, clave: '', espera: 0,
  empieza(escena) {
    if (typeof document === 'undefined' || !document.createElement) return;
    const L = this.lienzo = document.createElement('canvas'); L.width = 512; L.height = 224; this.c = L.getContext && L.getContext('2d'); if (!this.c || !this.c.fillRect) return;
    this.tex = new THREE.CanvasTexture(L); this.tex.anisotropy = 4;
    const P = [], N = [], Q = [], T = [], I = [];
    // marco de la moto: x adelante, y arriba, z a la derecha
    const cara = (p, n, t, uv = [[0, 0], [1, 0], [1, 1], [0, 1]]) => { const b = P.length / 3; p.forEach((q, i) => { P.push(...q); N.push(...n); Q.push(...uv[i]); T.push(t); }); I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    const x0 = .425, y0 = 1.092, x1 = .492, y1 = 1.176, w = .118;                         // pantalla, inclinada hacia los ojos
    cara([[x0, y0, -w], [x0, y0, w], [x1, y1, w], [x1, y1, -w]], [-.78, .62, 0], 0);
    cara([[x0 + .02, y0 - .02, -w - .008], [x0 + .02, y0 - .02, w + .008], [x1 + .02, y1 + .004, w + .008], [x1 + .02, y1 + .004, -w - .008]], [-.78, .62, 0], 3);
    const n = 8, cu = (i, v) => { const a = (i / n - .5) * 2; return [.60 - .10 * a * a + .055 * v, 1.09 + .175 * v - .035 * a * a * v, .165 * a * (1 - .16 * v)]; };
    for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 - 1; cara([cu(i, 0), cu(i + 1, 0), cu(i + 1, 1), cu(i, 1)], [-.9, .2, a * .4], 1, [[i / n, 0], [(i + 1) / n, 0], [(i + 1) / n, 1], [i / n, 1]]); }
    for (const s of [-1, 1]) { const a = s * .262; cara([[.490, 1.130, a - .046], [.490, 1.130, a + .046], [.497, 1.187, a + .046], [.497, 1.187, a - .046]], [-.98, .12, -s * .16], 2); }
    const g = new THREE.BufferGeometry(), F = (k, a, m) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, m)); F('position', P, 3); F('normal', N, 3); F('uv', Q, 2); F('aT', T, 1); g.setIndex(I);
    const m = this.malla = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: Object.assign({ tP: { value: this.tex } }, U), transparent: true, side: THREE.DoubleSide,
      vertexShader: 'attribute float aT; varying vec3 vP,vN; varying vec2 vQ; varying float vT; void main(){ vec4 p=modelMatrix*vec4(position,1.); vP=p.xyz; vN=mat3(modelMatrix)*normal; vQ=uv; vT=aT; gl_Position=projectionMatrix*viewMatrix*p; }',
      fragmentShader: GLSL_COMUN + `uniform sampler2D tP; varying vec3 vP,vN; varying vec2 vQ; varying float vT;
void main(){ vec3 V=normalize(vP-uCam), n=normalize(vN); if(dot(n,V)>0.) n=-n; vec3 r=reflect(V,n); r.y=abs(r.y)*.8+.03; vec3 ci=min(cielo(normalize(r)),vec3(1.2)); float f=.04+.96*pow(1.-clamp(-dot(V,n),0.,1.),5.); vec3 c; float a=1.;
  if(vT<.5){ vec3 t=texture2D(tP,vQ).rgb; c=t*t*1.25+ci*f*.25; }
  else if(vT<1.5){ float b=max(smoothstep(.95,.985,vQ.y),1.-smoothstep(.015,.04,min(vQ.x,1.-vQ.x))); vec3 g=texture2D(tNeon,(vP.xz-uCalleM.xy)*uCalleM.zw).rgb; c=mix(ci*.8+g*g*.5,vec3(.05,.06,.07)+ci*.3,b); a=mix(.10+f*.5,.92,b); }
  else if(vT<2.5){ vec2 q=abs(vQ-.5)*2.; float b=smoothstep(.86,.90,max(q.x,q.y)); vec3 s=normalize(vec3(-V.x,.10+vQ.y*.5-.2,-V.z)); vec3 g=texture2D(tNeon,(vP.xz-V.xz*(14.+30.*vQ.y)-uCalleM.xy)*uCalleM.zw).rgb; c=mix(mix(vec3(.02,.022,.03)+g*g*.7,min(cielo(s),vec3(1.)),smoothstep(.38,.46,vQ.y))*.85,vec3(.012),b); }
  else c=vec3(.012,.014,.018)+ci*f*.4;
  gl_FragColor=vec4(c,a); }` }));
    m.frustumCulled = false; m.matrixAutoUpdate = false; m.visible = false; m.renderOrder = 50; escena.add(m); (Dibujo.extras || (Dibujo.extras = [])).push(m);
  },
  _pinta(v, k, t, agua) {
    const c = this.c; c.fillStyle = '#070a12'; c.fillRect(0, 0, 512, 224); c.textBaseline = 'alphabetic'; c.fillStyle = '#eef2ff'; c.textAlign = 'right'; c.font = '700 132px "Segoe UI",Arial,sans-serif'; c.fillText(v, 318, 138);
    c.textAlign = 'left'; c.fillStyle = '#9fb0d8'; c.font = '600 40px "Segoe UI",Arial,sans-serif'; c.fillText('km/h', 336, 138);
    c.strokeStyle = agua ? '#7fb6ff' : '#ffb676'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath();                  // el medio: agua u asfalto
    if (agua) for (let i = 0; i < 2; i++) { const y = 52 + i * 24; c.moveTo(342, y); c.quadraticCurveTo(358, y - 18, 374, y); c.quadraticCurveTo(390, y + 18, 406, y); c.quadraticCurveTo(422, y - 18, 438, y); }
    else { c.moveTo(352, 84); c.lineTo(374, 36); c.moveTo(430, 84); c.lineTo(408, 36); c.moveTo(391, 84); c.lineTo(391, 72); c.moveTo(391, 56); c.lineTo(391, 46); } c.stroke();
    for (let i = 0; i < 20; i++) { c.fillStyle = i < Math.round(k * 20) ? (t ? '#ff9d5c' : '#b79bff') : '#1c2338'; c.fillRect(24 + i * 23.4, 170, 18, 30); }      // turbo que queda
  },
  cuadro(dt) {
    const m = this.malla; if (!m) return; const ve = Camara.primera && Jugador.modo === 'moto' && Moto.t > CFG.moto.sube * .5; if (m.visible !== ve) m.visible = ve; if (!ve) return;
    m.matrix.copy(Galerna.marco(Juego.alfa, true)); m.matrixWorld.copy(m.matrix); m.matrixWorldNeedsUpdate = false;
    this.espera -= dt; if (this.espera > 0) return; this.espera = .08;
    const v = Math.round(Math.abs(Moto.vel) * 3.6), k = limita(Moto.reserva / CFG.moto.tTurbo, 0, 1), t = !!Moto.turbo, clave = v + '|' + Math.round(k * 20) + '|' + t + '|' + Moto.acuatica; if (clave === this.clave) return;
    this.clave = clave; this._pinta(v, k, t, Moto.acuatica); this.tex.needsUpdate = true;
  },
};
