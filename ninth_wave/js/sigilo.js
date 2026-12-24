// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · percepción a paso fijo. Cada ruido dura una ronda de miradas.
'use strict';
const Sigilo = {
  n: 0, indice: 0, luz: 1, brillo: 0, proxima: 0, pasos: 0, exposicion: 1, luzInterior: null,
  ruidos: Array.from({ length: 8 }, () => ({ hasta: -1 })), choque: {}, origen: {}, destino: {},
  reinicia() {
    this.n = this.indice = this.brillo = this.proxima = this.pasos = 0;
    this.luz = this.exposicion = 1; this.luzInterior = null;
    for (const r of this.ruidos) r.hasta = r.orden = -1;
  },
  empieza() {
    const ruido = (radio, nivel) => {
      const p = Jugador.p; this.ruido(p.x, p.y + .8, p.z, radio, nivel);
    };
    for (const nombre of ['salta','dobleSalto','trepa','esquiva','saltaPared']) Eventos.cuando(nombre, () => ruido(10,.3));
    Eventos.cuando('aterriza', (j, v) => { if (v > 12) ruido(18,.5); });
    Eventos.cuando('nado', j => { if (j.v.y < -3) ruido(12,.3); });
    Eventos.cuando('ola', () => Ola.deSuelo ? ruido(10,.3) : ruido(30,.7));
    for (const nombre of ['geiser','remolino']) Eventos.cuando(nombre, () => ruido(30,.7));
    Eventos.cuando('chorro', j => { if (j === Jugador) ruido(25,.7); });
    Eventos.cuando('rompiente', () => ruido(60,1));
    for (const nombre of ['golpeMar','desplomeOnda']) Eventos.cuando(nombre, () => ruido(25,.9));   // agua al mantener: ruido grande
    Eventos.cuando('golpe', (j, n, g) => { if (g?.arma === 'bajamar' && !Combos.silencioso) this.brillo = this.n + Math.round(.8 / CFG.paso); });
    for (const nombre of ['impacto','rompe']) Eventos.cuando(nombre, (e, op) => {
      if (!e?.p || e.practica || op?.silencio) return;
      this.ruido(e.p.x, e.p.y + Enemigos.alto(e), e.p.z, 25, .8);
    });
  },
  prepara(e) {
    e.sentidos = CFG.sigilo.tipos[e.rompeolas ? 'rompeolas' : e.tipo];
    e.alerta = 'calma'; e.ve = false; e.ojo = e.recelo = e.sinVer = e.busca = e.rojo = 0;
    e.punto = {...e.p}; e.ultimo = {...e.p}; e.destino = {...e.p};
    e.tramo = e.esperaRuta = 0; e.escucha = this.indice;
  },
  ruido(x, y, z, radio, nivel) {
    const r = this.ruidos[this.indice++ % this.ruidos.length];
    r.orden = this.indice; r.x = x; r.y = y; r.z = z; r.radio = radio * (Cielo.id === 6 ? .7 : 1);
    r.nivel = nivel; r.hasta = this.n + CFG.sigilo.mira;
  },
  linea(a, b) { return this.rayo(a.x, a.y, a.z, b.x, b.y, b.z); },
  rayo(x, y, z, X, Y, Z, hondo = false) {
    const dx = X-x, dy = Y-y, dz = Z-z, r = .05, s = this.choque;
    if (Mundo.barre(x,y-r,z,dx,dy,dz,r,2*r,s,false) || Mundo.tapado(x,y,z,dx,dy,dz,r,s)) return false;
    const n = Math.ceil(Math.hypot(dx,dy,dz) / 1.5);
    for (let i = 1; i < n; i++) {
      const k = i/n, h = y + dy*k;
      if (Mundo.suelo(x+dx*k,z+dz*k,h,hondo) > h) return false;
    }
    return true;
  },
  iluminacion(j) {
    const p = j.p, id = Cielo.id;
    if (this.luzInterior) return this.luzInterior(p);
    if (id === 6) return .75;
    if (id >= 3 && id <= 5) {
      if (!Ciudad.luz) Ciudad.luzCalle();
      const m = Ciudad.luz, x = Math.floor((p.x-m.X0)/m.Q), z = Math.floor((p.z-m.Z0)/m.Q);
      const luz = x >= 0 && x < m.W && z >= 0 && z < m.H ? m.mapa[z*m.W+x]/255 : 0;
      return mezcla(id === 5 ? .35 : id === 4 ? .5 : .6, .8, suave(luz,.1,.5));
    }
    const h = HORAS[id], a = h.alturaLuz*RAD, b = h.rumbo*RAD, d = 120*Math.cos(a), y = p.y+j.alto-.08;
    return this.rayo(p.x,y,p.z,p.x+d*Math.sin(b),y+120*Math.sin(a),p.z-d*Math.cos(b)) ? 1 : .6;
  },
  visible(j) {
    const v = j.velH(), nada = Nado.enAgua(j);
    if (Nado.buceando(j) && Nado.sup() - j.p.y > 1) return 0;
    const postura = nada ? .5 : j.agacha ? (v < .1 ? .4 : .55) : 1;
    const mov = !nada && j.modo !== 'suelo' ? 1.5 : v < .1 ? .8 : v <= 12 ? 1 : 1.3;
    return this.luz * postura * mov;
  },
  paso(dt) {
    this.n++;
    const j = Jugador, p = j.p, c = CFG.sigilo;
    let cerca = false;
    for (const e of Enemigos.lista) if (e.vivo && e.percibe && Math.hypot(p.x-e.p.x,p.y-e.p.y,p.z-e.p.z) < c.lejos) { cerca = true; break; }
    if (!cerca) return;
    if (this.n >= this.proxima || this.hora !== Cielo.id) {
      this.hora = Cielo.id; this.base = this.iluminacion(j); this.proxima = this.n+c.luz;
    }
    this.luz = this.brillo > this.n ? Math.max(.65,this.base) : this.base;
    this.exposicion = this.visible(j);
    if ((this.pasos -= dt) <= 0) {
      this.pasos += c.paso;
      const v = j.velH(), m = j.modo;
      if (v < .1 || Nado.buceando(j)) return;
      if (m === 'nado') this.ruido(p.x,p.y+1,p.z,5,.15);
      else if (m === 'pared' || m === 'suelo' && v > 12) this.ruido(p.x,p.y+.5,p.z,20,.5);
      else if (m === 'suelo') this.ruido(p.x,p.y+.5,p.z,j.agacha ? 2 : v < 6 ? 6 : 14,j.agacha ? .1 : v < 6 ? .25 : .4);
      else if (m === 'ola') this.ruido(p.x,p.y,p.z,30,.7);
    }
  },
  // Devuelve segundos hasta el aviso completo, o infinito si no tiene línea de vista.
  tiempo(e) {
    const j = Jugador, p = j.p, t = e.sentidos, x = e.p.x, y = e.p.y+Enemigos.alto(e), z = e.p.z;
    const dx = p.x-x, dz = p.z-z, d = Math.hypot(dx,dz), ang = Math.abs(anguloCorto(Math.atan2(dx,-dz)-e.rumbo));
    const mitad = t.cono * RAD / 2, alcance = t.alcance * (.45+.55*this.luz) * (e.recelo > 0 ? 1.2 : 1) * (Opciones.sigiloFacil ? .8 : 1) * (e.novata ? CFG.calle.primera.alcance : 1);
    if (d > alcance || ang > mitad || this.exposicion <= 0) return Infinity;
    for (let k = 0; k < 2; k++) {
      const h = p.y + (k ? j.alto*.5 : j.alto-.08), a = Math.atan2(h-y,d) - e.cabeceo;
      if (a > t.arriba*RAD || a < -t.abajo*RAD || !this.rayo(x,y,z,p.x,h,p.z)) continue;
      const s = CFG.sigilo.llena * (.35+d/alcance) / (this.exposicion*(1-.5*ang/mitad)) *
        (e.recelo > 0 ? .75 : 1) * (Opciones.sigiloFacil ? 1.6 : 1) * (e.novata ? CFG.calle.primera.llena : 1);
      return d <= CFG.sigilo.cerca ? Math.min(.3,s) : s;
    }
    return Infinity;
  },
  sospecha(e, p, nivel) {
    if (e.alerta === 'combate' || e.retenida) return;
    const antes = e.ojo;
    e.punto.x = p.x; e.punto.y = p.y; e.punto.z = p.z; e.sinVer = 0;
    e.ojo = Math.max(antes, Math.min(.95,nivel));
    if (e.alerta === 'calma') { e.alerta = 'sospecha'; Eventos.emite('sospecha',e); }
    if (Math.floor(e.ojo*4) > Math.floor(antes*4)) Eventos.emite('ticSigilo',e,Math.floor(e.ojo*4));
  },
  visto(e, propaga = true, golpe = false) {
    if (e.retenida || !e.vivo) return;
    e.sinVer = 0; Object.assign(e.ultimo,Jugador.p);
    if (e.alerta === 'combate' && !golpe) return;
    if (e.alerta !== 'combate') {
      e.alerta = 'combate'; e.ojo = 1; e.rojo = CFG.sigilo.aviso; e.sig = .4 + e.id%3*.3;
      if (e.calle) Calle.visto = true;
      Eventos.emite('visto',e);
    }
    if (!propaga || e.grupo == null) return;
    for (const b of Enemigos.lista) {
      if (e === b || !b.vivo || !b.percibe || b.grupo !== e.grupo || b.alerta === 'combate') continue;
      const d = Math.hypot(e.p.x-b.p.x,e.p.y-b.p.y,e.p.z-b.p.z);
      if (golpe || d < CFG.sigilo.grupo || d < CFG.sigilo.grupoVe && this.entre(e,b)) this.visto(b,false);
      else this.sospecha(b,Jugador.p,.6);
    }
  },
  testigo(b, e) {
    const t = b.sentidos, x = e.p.x-b.p.x, z = e.p.z-b.p.z;
    const ang = Math.abs(anguloCorto(Math.atan2(x,-z)-b.rumbo));
    const alto = Math.atan2(e.p.y+Enemigos.alto(e)-b.p.y-Enemigos.alto(b),Math.hypot(x,z))-b.cabeceo;
    return ang <= t.cono*RAD/2 && alto >= -t.abajo*RAD && alto <= t.arriba*RAD && this.entre(b,e);
  },
  entre(a,b) { return this.rayo(a.p.x,a.p.y+Enemigos.alto(a),a.p.z,b.p.x,b.p.y+Enemigos.alto(b),b.p.z); },
  mira(e,dt) {
    const t = e.sentidos, c = CFG.sigilo;
    e.rojo = Math.max(0,e.rojo-dt); e.recelo = Math.max(0,e.recelo-dt);
    if (e.retenida || e.entrada > 0) return;
    if (e.dist >= c.lejos) e.ve = false;
    e.sinVer += dt;
    if ((this.n+e.id)%c.mira === 0 && e.dist < c.lejos) {
      const s = this.tiempo(e); e.ve = Number.isFinite(s);
      if (e.alerta !== 'combate') for (const r of this.ruidos) {
        if (r.orden <= e.escucha || r.hasta < this.n) continue;
        const p = e.p, y = p.y + Enemigos.alto(e), d = Math.hypot(p.x-r.x,y-r.y,p.z-r.z);
        if (d > r.radio*t.oye || d > r.radio*t.oye*.6 && !this.rayo(p.x,y,p.z,r.x,r.y,r.z)) continue;
        if (r.nivel >= 1) this.visto(e); else this.sospecha(e,r,r.nivel);
      }
      e.escucha = this.indice;
      if (e.ve) {
        e.sinVer = 0;
        if (e.alerta === 'combate') Object.assign(e.ultimo,Jugador.p);
        else {
          const ojo = e.ojo + dt*c.mira/s * (e.alerta === 'busca' ? 2 : 1);
          if (ojo >= 1-1e-8) this.visto(e);
          else { this.sospecha(e,Jugador.p,ojo); e.ojo = ojo; }
        }
      }
    }
    if (e.alerta === 'combate' && e.sinVer >= t.pierde) {
      e.alerta = 'busca'; e.busca = t.busca; e.ojo = 0; e.estado = 'anda'; e.tImp = e.aviso = e.combo = 0;
      if (Combos.fijada === e) Combos.fijada = null;
      Eventos.emite('pierde',e);
    }
    if (e.alerta === 'busca' && (e.busca -= dt) <= 0) {
      e.alerta = 'calma'; e.recelo = c.recelo; e.ojo = 0;
    } else if (e.alerta === 'sospecha' && e.sinVer > c.espera) {
      e.ojo = Math.max(0,e.ojo-c.vacia*dt); if (!e.ojo) e.alerta = 'calma';
    }
  },
};
