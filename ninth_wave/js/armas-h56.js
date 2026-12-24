// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Armas encontradas en los interiores y conexión de la Farola de H5.5 al lector de combate.
'use strict';
Object.assign(ARMAS, {
  palamar: { nombre: 'Palamar', que: 'Barre grupos con las dos palas. La Pértiga te impulsa hacia arriba.',
    icono: 'M6 4l8 3 3 7 9 10 7 2 3 10-9-3-3-7-10-10-7-2Z', cifras: [3,4,4,2] },
  tanido: { nombre: 'Tañido', que: 'El badajo del Campanario Mudo. Cada campanada aturde.',
    icono: 'M10 32l12-16a8 8 0 1 1 4 3L14 35ZM5 15Q4 7 12 3M32 29q6-3 6-11', cifras: [3,3,5,5] },
  farola: { nombre: 'Farola', que: 'Estocadas largas. En una carga de doce metros arrastra a las máquinas.',
    icono: 'M8 36l17-23M20 11l7-7 9 7-6 8ZM26 6l7 6M16 20l5 4', cifras: [3,4,5,3] },
});
Object.assign(CFG.armas, {
  palamar: {
    ligero: { dano: [12,12,16], cada: 0.34, contacto: 0.1, alcance: 3.4, arco: 300, escora: 8 },
    fuerte: { dano: [20], cada: 0.5, contacto: 0.2, alcance: 3.4, arco: 360, escora: 12, empuja: 6, pausa: 9 },
    propio: { dano: 0, cada: 0.55, contacto: 0.14, alcance: 0, salto: 18, remo: 2 },
  },
  tanido: {
    ligero: { dano: [16,16,22], cada: 0.42, contacto: 0.16, alcance: 3, escora: 18, pausa: 7 },
    fuerte: { dano: [20], cada: 0.6, contacto: 0.24, alcance: 6, onda: 6, escora: 25, pausa: 9, aturde: 1 },
    propio: { dano: 20, cada: 1.05, contacto: 0.22, alcance: 6, onda: 6, escora: 25, pausa: 7, intervalo: 0.28, veces: 3, zozobra: true },
  },
  farola: {
    ligero: { ...Farola.ligera, contacto: 0.11, alcance: Farola.alcance },
    fuerte: { ...Farola.fuerte, contacto: 0.2, alcance: Farola.alcance, arco: 210, pausa: 9 },
    propio: { dano: 30, cada: 0.7, contacto: 0.08, alcance: Farola.carga, escora: 22, dura: 0.3 },
  },
});
Object.assign(CFG.respuesta.iman, { palamar: 1.15, tanido: 0.9, farola: 2.4 });
Object.assign(POSES, { golpeRemo: POSES.golpeFiloF1, golpeBronce: POSES.golpeMazaF1 });
Object.assign(GESTOS, {
  golpeRemo: { carga: 'golpeFiloF1a', tc: 0.16, aguanta: 0.12, fin: 0.5 },
  golpeBronce: { carga: 'golpeMazaCarga', tc: 0.21, aguanta: 0.12, fin: 0.6 },
});
Object.assign(GESTO_DE, {
  palamar: { ...GESTO_DE.bajamar, fuerte: 'golpeRemo', propio: 'golpeLanza' },
  tanido: { ...GESTO_DE.una, fuerte: 'golpeBronce' },
  farola: { ...GESTO_DE.bajamar, ligero: 'golpeFiloL4', propio: 'golpeFiloPropio' },
});
const ArmasH56 = {
  choque: {},
  // Para poder encadenar la Pértiga y el Fondeo nadando, el agua admite la secuencia X X X Y.
  agua(j) {
    const c = Combos, x = Entrada.pulsos.golpe, y = Entrada.pulsos.fuerte;
    if (!x && !y || Entrada.pulsos.esquiva) return;
    const id = Armas.de(x ? 0 : 1);
    if (id === 'sargazo' || !['una','palamar','tanido','farola'].includes(id) && Armas.de(1) !== 'una' && Armas.de(1) !== 'palamar') return;
    Entrada.usa(x ? 'golpe' : 'fuerte');
    if (c.golpe || c.tUlt < c.cada) return;
    const tipo = x ? 'ligero' : /XXX$/.test(c.seq) ? 'propio' : 'fuerte', a = CFG.armas[id][tipo];
    const n = x ? c.nX % a.dano.length : 0, d = c._datos(a,n);
    d.cada /= Nado.buceando(j) && (id === 'palamar' || id === 'bajamar') ? 0.85 : 0.7;
    c.nX = x ? n+1 : 0; c.seq = (c.seq + (x ? 'X' : 'Y')).slice(-12);
    j.rumbo = Camara.giro;
    c._fin(j, { tipo, hueco: x ? 0 : 1 }, id, n, d, { arma: id, tipo, n, d, t: d.contacto, fx: Math.sin(j.rumbo), fz: -Math.cos(j.rumbo) });
  },
  toca(j,g) {
    const p = j.p, id = g.arma, d = g.d, propio = g.tipo === 'propio';
    if (id === 'palamar' && propio) {
      if (j.modo === 'suelo') {
        j.salta(CFG.armas.palamar.propio.salto, false);   // con el arco de siempre: 7,2 m (con el del salto nuevo subía 4,8)
      }
      return true;
    }
    if (id === 'una' && propio && Nado.buceando(j)) {
      const t = CFG.armas.una.propio.hunde, C = CFG.cuerpo, s = this.choque;
      const k = Mundo.barre(p.x,p.y,p.z,0,-t,0,C.radio,C.alto,s) ? Math.max(0,s.t-0.01) : 1;
      p.y = Math.max(Mundo.fondo(p.x,p.z)+0.05, p.y-t*k); j.v.y = 0;
    }
    if (id === 'tanido') {
      Eventos.emite('campanadaArma', g.tipo);
      if (propio || g.tipo === 'fuerte') {
        d.forma = 'onda';
        if (propio) {
          const a = CFG.armas.tanido.propio;
          g.veces = (g.veces || 0)+1;
          if (g.veces < a.veces) { g.t = a.intervalo; Combos.golpe = g; }
        }
      }
    }
    if (id === 'farola' && propio) {
      const a = CFG.armas.farola.propio;
      Combos.avance = { fx: g.fx, fz: g.fz, t: a.dura, v: a.alcance/a.dura, carga: d, arrastra: new Set(), para: true };
      return true;
    }
    return false;
  },
  desplaza(e, x, z) {
    if (e.quieto || e.sobre || !e.vivo) return;
    const p = e.p, r = e.C.radio, s = this.choque, y = p.y + Enemigos.alto(e);
    const k = Mundo.barre(p.x,Enemigos.andante(e) ? p.y+0.05 : y-r,p.z,x,0,z,r,2*r,s) ? Math.max(0,s.t-0.01) : 1;
    const X = p.x+x*k, Z = p.z+z*k;
    if (Enemigos.andante(e) && Math.abs(Mundo.alturaBajo(X,Z,p.y+0.5)-p.y)>0.5) return;
    p.x = X; p.z = Z; e.v.x = e.v.z = 0;
  },
  impacto(e,g,x,z) {
    if (g.tipo !== 'fuerte' || !e.vivo || e.quieto || e.sobre) return;
    if (g.arma === 'palamar') this.desplaza(e, x*g.d.empuja, z*g.d.empuja);
    if (g.arma === 'tanido' && e.estado !== 'avisa' && e.estado !== 'ataca' && e.estado !== 'carga')
      e.aturde = Math.max(e.aturde,CFG.armas.tanido.fuerte.aturde);
  },
  arrastra(j,a,dt) {
    const d = a.carga;
    for (const e of Enemigos.lista) {
      if (!e.vivo || Math.hypot(e.p.x-j.p.x,e.p.y+Enemigos.alto(e)-j.p.y-0.9,e.p.z-j.p.z) > 1.4+e.C.radio) continue;
      if (!a.arrastra.has(e)) {
        const r = Enemigos.hiere(e,d.dano,0,0,0,{ tipo:'propio', arma:'farola', corta:true, escora:d.escora });
        if (r === 'para' || r === 'nada') continue;
        a.arrastra.add(e); Eventos.emite('impacto',e,1,e.p.x,e.p.y+Enemigos.alto(e),e.p.z);
      }
      this.desplaza(e,a.fx*a.v*dt,a.fz*a.v*dt);
    }
  },
};
// El badajo vuelve a sonar en cada contacto de A rebato, incluso cuando no hay blanco.
Eventos.cuando('campanadaArma', tipo => {
  if (!Sonido.listo || Sonido.archivo('campanada-tanido')) return;
  const f = tipo === 'ligero' ? 660 : 330;
  Sonido.metal(f, 0.32, 0.8); Sonido.tono(f/2, f/2, 0.75, 0.18);
});

// Las formas reciben la misma transformación en la mano y en el soporte de la espalda.
Object.assign(Vera.formas, {
  palamar(en,Z,C) {
    Z(en(2,-0.83,0,1),en(3,0.83,0,1),0.026,0.026,C.cuero);
    for (const s of [-1,1]) {
      Z(en(2,s*0.68,0,1),en(3,s*1.08,0,1),0.036,0.095,C.laton);
      Z(en(2,s*0.8,0,1),en(3,s*1.09,0,1),0.042,0.065,C.nucleo,-0.2);
    }
  },
  tanido(en,Z,C) {
    Z(en(2,-0.1,0,1),en(3,0.79,0,1),0.034,0.045,C.laton);
    Z(en(2,0.64,0,1),en(3,0.72,0,1),0.065,0.065,C.nucleo);
    Z(en(2,0.79,0,1),en(3,0.88,0,1),0.16,0.15,C.laton);
    Z(en(2,0.91,0,1),en(3,1.04,0,1),0.07,0.034,C.cuero);
  },
  farola(en,Z,C) {
    Z(en(2,-0.47,0,1),en(3,1.15,0,1),0.026,0.024,C.junta);
    Z(en(2,1.12,0,1),en(3,1.18,0,1),0.04,0.11,C.laton);
    Z(en(2,1.2,0,1),en(3,1.34,0,1),0.084,0.064,C.bombilla,-1.2);
    Z(en(2,1.34,0,1),en(3,1.46,0,1),0.1,0.01,C.laton);
  },
});
