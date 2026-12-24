// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · dibujo de la Galerna.
'use strict';
// Cada nivel de detalle agrupa el bastidor y las dos ruedas en una llamada.
// iCol.a gira las ruedas (8 y 9). iCol.r las pliega y despliega los dos patines (10).
const Galerna = {
  matriz: new THREE.Matrix4(), giro: new THREE.Matrix4(),
  // la pintura comprada en La Lonja cambia el color de los vértices que nacieron con el de cada papel. Sin material ni llamada nuevos
  _pinta(p) {
    this.pintura = p.id; const tono = hex => new Moldes().color(hex).col.map(Math.floor), M = new Uint8Array(3);
    for (const m of this.niveles) for (const g of [m.userData.vieja || m.geometry, m.userData.nueva]) {
      if (!g) continue; const a = g.attributes.aCol, c = a.array, cerca = (i, j) => Math.abs(c[i + j] - M[j]) < 2;
      if (!g.papeles) {
        g.papeles = {}; const de = CATALOGO.pintura[0].colores;
        for (const k in de) { M.set(tono(de[k]).slice(0, 3)); const v = g.papeles[k] = []; for (let i = 0; i < c.length; i += 4) if (cerca(i, 0) && cerca(i, 1) && cerca(i, 2)) v.push(i); }
      }
      m.papeles = g.papeles;
      for (const k in g.papeles) { const t = tono(p.colores[k]); for (const i of g.papeles[k]) { c[i] = t[0]; c[i + 1] = t[1]; c[i + 2] = t[2]; } }
      a.needsUpdate = true;
    }
  },
  modelo(n) {
    const m = new Moldes(), fino = n === 0, N = [24,14,8][n], F = [8,5,3][n];
    const grafito = '#2b3036', marfil = '#efe6d6', laton = '#c9a25a', mar = '#09bba9';
    const tubo = (x,y,z,u,v,r,color,modo=0) => {
      const d = Math.hypot(u-x,v-y), c = (u-x)/d, s = (v-y)/d;
      const k = m.p.length; m.color(color,.7).caja(d/2,-r,z,d,2*r,2*r,modo);
      for (let i=k;i<m.p.length;i+=3) {
        const a = m.p[i], b = m.p[i+1], h = m.n[i], w = m.n[i+1];
        m.p[i] = x+c*a-s*b; m.p[i+1] = y+s*a+c*b;
        m.n[i] = c*h-s*w; m.n[i+1] = s*h+c*w;
      }
    };
    for (const lado of [-1,1]) {
      const x = lado*CFG.moto.batalla/2, modo = lado<0 ? 8 : 9;
      const aro = (radio,grosor,col) => {
        m.color(col,.7);
        const k = m.p.length/3;
        for (let i=0;i<=N;i++) for (let j=0;j<=F;j++) {
          const a = TAU*i/N, t = TAU*j/F, c = Math.cos(a), s = Math.sin(a), r = radio+grosor*Math.cos(t);
          m.v(x+c*r,.31+s*r,grosor*1.35*Math.sin(t),c*Math.cos(t),s*Math.cos(t),Math.sin(t),modo);
          if (i && j) { const b = k+i*(F+1)+j; m.ix.push(b-F-2,b-1,b,b-F-2,b,b-F-1); }
        }
      };
      aro(.253,.057,'#1c252c');
      if (n<2) {
        aro(.195,.015,laton);
        for (let i=0;i<N/2;i++) tubo(x,.31,0,x+.2*Math.cos(i*TAU/(N/2)),.31+.2*Math.sin(i*TAU/(N/2)),.009,marfil,modo);
        m.color(grafito,.7).bola(x,.31,0,.065,.065,.1,8,4,modo);
      }
      for (const z of [-.107,.107]) tubo(x,.31,z,lado>0 ? .43 : -.1,lado>0 ? 1.03 : .48,.029,grafito);
    }
    const lomo = (color,secciones) => m.color(color,.7).jabon(secciones.map(([x,y,w,h])=>({x,y,w,h})),0,n===2 ? 5 : 10);
    lomo(grafito,[[-.52,.62,.06,.05],[-.2,.48,.16,.2],[.23,.49,.18,.2],[.45,.78,.07,.07]]);
    lomo(marfil,[[-.84,.85,.07,.025],[-.42,.71,.18,.08],[.06,.65,.16,.1],[.35,.8,.205,.18],[.58,.91,.16,.13],[.78,1.04,.105,.04],[.86,1,.04,.025]]);
    lomo('#9a423e',[[-.5,.8,.13,.04],[-.22,.765,.166,.055],[.13,.77,.1,.036]]);
    m.color('#ff7055',.19).bola(-.796,.82,0,.05,.03,.095,8,4);
    m.color('#ffe3a3',.24).bola(.724,.92,0,.058,.096,.096,8,5);
    m.color(grafito,.7).caja(.41,1.03,0,.055,.05,.68);
    for (const s of [-1,1]) {
      // Dos cascos con la proa levantada, cubierta de marfil y borda turquesa.
      const k = m.p.length;
      m.color(grafito,.7).jabon([[-.99,.09,.08,.08],[-.83,.08,.134,.14],[.49,.08,.14,.14],
        [.88,.14,.11,.13],[1.07,.28,.028,.05]].map(([x,y,w,h])=>({x,y,w,h})),10,fino ? 8 : 5);
      tubo(-.9,.215,0,.54,.215,.035,marfil,10);
      tubo(.54,.215,0,1.04,.305,.032,marfil,10);
      tubo(-.91,.145,s*.12,.63,.145,.022,mar,10);
      for (let i=k+2;i<m.p.length;i+=3) m.p[i]+=s*.32;
      tubo(-.69,.815,s*.155,.04,.615,.023,mar);
      tubo(.04,.615,s*.184,.5,.88,.023,mar);
      if (fino) {
        m.color(laton,.7).caja(.045,.375,s*.22,.12,.038,.16);
        m.color('#152931',.7).caja(.41,1.02,s*.3,.075,.075,.14);
        m.color(laton,.7).bola(.22,.51,s*.176,.12,.12,.025,12,6);
        tubo(.39,.64,s*.135,.65,.41,.018,laton);
        tubo(-.62,.49,s*.125,-.24,.39,.033,grafito);
      }
    }
    return Dibujo._copias(m.geometria(),1);
  },
  empieza() {
    this.niveles = [0,1,2].map(n=>this.modelo(n));
    // material propio: el de los móviles sin la trama de cerca cuando se va montada en primera persona (uGalSolida)
    U.uGalSolida = { value: 0 };
    const M = Materiales.movil;
    if (M && M.clone) { const g = M.clone(); g.uniforms = M.uniforms; g.defines = Object.assign({}, M.defines, { GALERNA: 1 }); for (const m of this.niveles) m.material = g; }
    const m = new Moldes();
    for (const a of Ciudad.rampasMoto) {
      const x = a.eje === 'x', v = a.yB>a.yA ? 1 : -1;
      const p = (t,w,b=0) => [a.x0+(x ? t : w),mezcla(a.yA,a.yB,t/6)+b,a.z0+(x ? w : t)];
      const tira = (i,j,k,l,h) => m.cara(p(i,k,h),p(i,l,h),p(j,l,h),p(j,k,h),[x ? -.258*v : 0,.966,x ? 0 : -.258*v],0);
      m.color('#39515c',.7); tira(0,6,0,4,0);
      for (const w of [0,3.8]) {
        m.color('#43e7cf',.12); tira(0,6,w,w+.2,.015);
        const b = w ? 4 : 0;
        m.color('#263a40',.7); m.cara(p(0,b),p(6,b),p(6,b,Math.min(0,a.yA-a.yB)),p(0,b,Math.min(0,a.yB-a.yA)),[x ? 0 : 1,0,x ? 1 : 0],0);
      }
      const t = v>0 ? 6 : 0;
      m.cara(p(t,0),p(t,4),p(t,4,-1.6),p(t,0,-1.6),[x ? v : 0,0,x ? 0 : v],0);
      m.color('#efe6d6',.7);
      for (const u of [1,2.7,4.4]) for (const w of [0,1]) {
        const k = w ? 3.3 : .7;
        m.cara(p(u,k,.02),p(u+.32*v,k,.02),p(u+v,2,.02),p(u+.68*v,2,.02),[0,1,0],0);
      }
    }
    this.rampas = Dibujo._copias(m.geometria(),1,false);
    Dibujo._pon(this.rampas,0,0,0,0,0,1,null,0);
  },
  // La piloto y el bastidor comparten origen, interpolación y los tres ejes.
  marco(a, montada) {
    const b = Moto, A = this.matriz, R = this.giro;
    const rumbo = b.rumboA+anguloCorto(b.rumbo-b.rumboA)*a;
    const incl = montada ? mezcla(b.inclA,b.incl,a)*RAD : 0, cab = montada ? b.cabeceo*RAD : 0;
    A.makeRotationY(PI/2-rumbo).multiply(R.makeRotationX(incl)).multiply(R.makeRotationZ(cab));
    const x = mezcla(b.pa.x,b.p.x,a), z = mezcla(b.pa.z,b.p.z,a);
    const ola = b.acuatica && !b.aire && Dibujo.oleaje ? Ola.alturaMar(x,z,U.uT.value)*Dibujo.oleaje : 0;
    return A.setPosition(x, mezcla(b.pa.y,b.p.y,a)+CFG.moto.batalla/2*Math.sin(cab)+ola, z);
  },
  piloto(W, a) {
    // Galerna usa delante, arriba y derecha. Vega usa derecha, arriba y atrás.
    const e = this.marco(a,true).elements;
    for (let i=0;i<3;i++) { W.M[i]=e[8+i]; W.M[3+i]=e[4+i]; W.M[6+i]=-e[i]; }
    W.x=e[12]; W.y=e[13]; W.z=e[14]; W.piv=0;
  },
  cuadro() {
    this.rampas.count = Mundo.hasta < Mundo.finHasta ? 0 : 1;
    const a = Juego.alfa, b = Moto, montada = Jugador.modo === 'moto';
    for (const m of this.niveles) m.count = 0;
    if (!Guardado.partida.moto) return;
    if (this.pintura !== Tiendas.puesto('pintura').id) this._pinta(Tiendas.puesto('pintura'));
    const x = mezcla(b.pa.x,b.p.x,a), y = mezcla(b.pa.y,b.p.y,a), z = mezcla(b.pa.z,b.p.z,a);
    const d = Math.hypot(Camara.x-x,Camara.y-y,Camara.z-z);
    if (d>CFG.dibujo.vida) return;
    if (U.uGalSolida) U.uGalSolida.value = Camara.primera && (montada || b.bajando > 0) ? 1 : 0;
    const m = this.niveles[d<40 ? 0 : d<120 ? 1 : 2], A = this.marco(a,montada);
    m.setMatrixAt(0,A); m.count = 1; m.instanceMatrix.needsUpdate = true;
    const c = m.geometry.attributes.iCol; c.array[0] = suave(b.pliegue,0,1); c.array[3] = -b.rueda/.31; c.needsUpdate = true;
  },
};
