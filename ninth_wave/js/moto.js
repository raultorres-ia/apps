// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · Galerna. Al conducir, los pies y la velocidad son los de Jugador.
// Al bajar, la moto conserva su propia posición hasta que acaba de rodar.
'use strict';
const Moto = {
  aparcamientos: [[438, 51, -PI], [-308, 51, -PI], [-69, -276, -PI/2], [201, -276, -PI/2], [-9, 276, -PI/2]],
  p: {}, pa: {}, golpe: {}, sondeo: {}, rueda: 0, bajando: 0,
  AVISO: 'Llámala desde la carretera',
  tocada: 0,                    // s que le quedan sin fuerza tras chocar con un coche en la Estampida
  tPide: 0,                     // s que se guarda una llamada hecha en el aire, por si aterriza
  acuatica: false, pliegue: 0, timon: 0, tSaltoAgua: -1, alturaOla: 0,
  medalla(ms) {
    const m = CFG.moto.marcas;
    return ms<=m[2]*1000 ? 'Oro' : ms<=m[1]*1000 ? 'Plata' : 'Bronce';
  },
  // Vega la tiene desde el principio (Raül, 2026-12-22), también en las partidas guardadas que no han acabado la M1
  carga(q, p) {
    const a = p.moto;
    q.moto = a?.tiene && ['x','y','z','rumbo'].every(k => Number.isFinite(a[k])) &&
      Math.abs(a.y) < 250 && (Math.abs(a.x) < 700 && Math.abs(a.z) < 620 ||
        a.y === CFG.mar.nivel && Math.abs(a.x)<700+CFG.mar.fondo && Math.abs(a.z)<620+CFG.mar.fondo) ?
      { tiene: true, x: a.x, y: a.y, z: a.z, rumbo: this.normaliza(a.rumbo) } : this.plaza(0);
    if (a?.aBordo === true && q.moto.y === CFG.mar.nivel) q.moto.aBordo = true;
    if (q.hechas.includes('m1') && Number.isSafeInteger(p.vueltaMs) && p.vueltaMs > 0 && p.vueltaMs <= CFG.moto.marcas[0]*1000) q.vueltaMs = p.vueltaMs;
  },
  // Evita cambiar la última cifra o el signo de media vuelta al recargar la misma partida.
  normaliza(a) { return a>=-PI && a<PI ? a : anguloCorto(a); },
  plaza(i) {
    const [x,z,rumbo] = this.aparcamientos[i];
    return { tiene: true, x, y: 0, z, rumbo };
  },
  reinicia() {
    this.tPide = this.rodando = this.caida = this.bajando = this.rueda = 0;
    this.incl = this.inclA = this.cabeceo = this.t = this.vel = 0;
    this.reserva = CFG.moto.tTurbo; this.turbo = this.derrapa = this.aire = this.caballito = false;
    this.rampa = null; this.cuesta = 0;
    this.acuatica = false; this.pliegue = this.timon = this.alturaOla = 0; this.tSaltoAgua = -1;
    const a = Guardado.partida.moto || this.plaza(0);
    if (Mundo.orilla(a.x,a.z)>=-CFG.mar.fondo) {
      if (this.libre(a.x,a.z,a.y,a.rumbo,true)) return this.aparca(a);
      // Al cargar, una barca puede ocupar el lugar guardado. Busca primero a su alrededor.
      if (Nado.superficie(a)) for (let d=1;d<=8;d++) for (let k=0;k<8;k++) {
        const x=a.x+d*Math.cos(k*PI/4), z=a.z+d*Math.sin(k*PI/4);
        if (Mundo.agua(x,z)!==null && this.libre(x,z,a.y,a.rumbo,true)) return this.aparca({...a,x,z});
      }
    }
    this.aparca(this.plaza(0));
  },
  aparca(a) {
    this.vel = this.rodando = this.caida = 0; this.aire = this.caballito = this.derrapa = this.turbo = false;
    this.p.x = a.x; this.p.y = Mundo.alturaBajo(a.x, a.z, a.y); this.p.z = a.z;
    this.acuatica = Nado.superficie(this.p); this.pliegue = Number(this.acuatica);
    this.rumbo = this.rumboA = a.rumbo; Object.assign(this.pa, this.p);
    this.anota(a.aBordo === true);
  },
  anota(aBordo = Jugador.modo === 'moto') {
    const a = Guardado.partida.moto ||= { tiene: true };
    Object.assign(a, this.p); a.rumbo = this.normaliza(this.rumbo);
    if (this.acuatica && aBordo) a.aBordo = true;
    else delete a.aBordo;
  },
  disponible() { return !!Guardado.partida.moto && !Interiores.fijo && !Guion.fase && !Juego.escena && !Libre.carrera; },
  distancia() { const p = Jugador.p; return Math.hypot(p.x-this.p.x, p.y-this.p.y, p.z-this.p.z); },
  // Altura a la que se comprueba una rueda. En las escaleras de las estaciones, la de delante (o la de detrás al bajar) pisa más arriba que
  // el centro: medida a la altura del centro, chocaba con el canto del andén. Fuera de las escaleras es siempre la del centro
  _pisa(x,z,y,cx,cz) {
    if (!this._peldano(x,z,y) && !this._peldano(cx,cz,y)) return y;
    return limita(Mundo.alturaBajo(x,z,y),y,y+.6);
  },
  _peldano(x,z,y) {
    const r = Mundo.hasta >= Mundo.finHasta && Mundo.rejTejados[Mundo.celdaDe(x,z)];
    if (r) for (const t of r)
      if (t.rampa && !t.moto && x>=t.x0 && x<=t.x1 && z>=t.z0 && z<=t.z1 && Math.abs(Mundo.alturaRampa(t,x,z)-y)<.7) return true;
    return false;
  },
  libre(x,z,y,a,agua = false) {
    const h = Mundo.alturaBajo(x,z,y);
    if (!agua && h <= CFG.mar.nivel || Math.abs(h-y) > .5 || Mundo.dentro(x,h,z,CFG.cuerpo.radio,CFG.cuerpo.alto,0) >= 0) return false;
    if (agua && h <= CFG.mar.nivel) for (const m of Mundo.moviles)
      if (m.barca && this.cortaBarca(m,m.x,m.z,m.a,{x,y:h,z},a)) return false;
    const C = CFG.moto.caja;
    for (let s = -1; s <= 1; s += 2) {
      const u = x + s*C.delante*Math.sin(a), w = z - s*C.delante*Math.cos(a);
      if (Mundo.dentro(u,this._pisa(u,w,h,x,z),w,C.r,C.alto,0) >= 0 || !agua && Mundo.alturaBajo(u,w,h) <= CFG.mar.nivel) return false;
    }
    return true;
  },
  // Un hueco para la Galerna en (x, z): cabe, las dos ruedas pisan a la misma altura y no hay un coche, una barca ni una máquina
  _cabe(q, x, z, y, rumbo) {
    const h = Mundo.alturaBajo(x,z,y), u = CFG.moto.caja.delante*Math.sin(rumbo), w = -CFG.moto.caja.delante*Math.cos(rumbo);
    if (!this.libre(x,z,h,rumbo) || Math.abs(Mundo.alturaBajo(x+u,z+w,h)-h) > .35 || Math.abs(Mundo.alturaBajo(x-u,z-w,h)-h) > .35) return false;
    q.x = x; q.y = h; q.z = z; q.rumbo = rumbo;
    for (const m of Mundo.moviles)
      if (m.y < h+CFG.moto.caja.alto && this.cortaBarca(m,m.x,m.z,m.a,q,rumbo)) return false;
    for (const e of Enemigos.lista)
      if (e.vivo && Math.abs(e.p.y-h) < 2 && Math.hypot(e.p.x-x,e.p.z-z) < 1+e.C.radio) return false;
    return true;
  },
  // ¿Están los pies en la calzada? Con un margen para que el bordillo no moleste
  enCalzada() {
    const j = Jugador, p = j.p, m = CFG.moto.llamada.margen;
    if (Interiores.fijo || j.modo !== 'suelo' || j.sobre || Math.abs(p.y) > .7) return false;
    if (Ciudad.calzada(p.x,p.z)) return true;
    for (let i=0;i<8;i++) if (Ciudad.calzada(p.x+m*Math.sin(i*PI/4),p.z+m*Math.cos(i*PI/4))) return true;
    return false;
  },
  // Dónde aparece al llamarla: en la calzada y en el sentido de la calle. Primero, al lado de Vega y con el paso libre para subir
  // (nunca al otro lado de una pared), a la derecha de la cámara si se puede. Si no cabe, el hueco de calzada más cercano
  hueco() {
    const p = Jugador.p, C = CFG.moto.llamada, q = {}, g = Camara.giro;
    const prueba = (x,z) => {
      if (!Ciudad.calzada(x,z)) return false;
      const a = Ciudad.sentidoCalle(x,z,g), u = CFG.moto.caja.delante*Math.sin(a), w = -CFG.moto.caja.delante*Math.cos(a);
      return Ciudad.calzada(x+u,z+w) && Ciudad.calzada(x-u,z-w) && this._cabe(q,x,z,p.y,a) && Math.abs(q.y) < .5;
    };
    for (const r of C.junto) for (let i=0;i<16;i++) {
      const a = g+PI/2+(i%2 ? -1 : 1)*Math.ceil(i/2)*PI/8, x = p.x+r*Math.sin(a), z = p.z-r*Math.cos(a);
      if (prueba(x,z) && !Mundo.barre(p.x,p.y+.02,p.z,x-p.x,q.y-p.y,z-p.z,CFG.cuerpo.radio,CFG.cuerpo.alto-.02,this.sondeo)) return q;
    }
    for (let r=2; r<=C.lejos; r+=2) for (let i=0;i<24;i++) {
      const a = g+i*PI/12;
      if (prueba(p.x+r*Math.sin(a),p.z-r*Math.cos(a))) return q;
    }
    return null;
  },
  // Aparece al momento, también en las misiones y en combate, pero solo desde la calzada (Raül, 2026-12-22: «haz que la moto solo
  // se pueda llamar en la carretera»). Si no puede salir, dice por qué
  llama() {
    const avisa = (t,s='') => { Eventos.emite('avisa',t,s); return false; };
    if (Libre.carrera) return avisa('En las carreras se va a pie');
    // en una misión en moto, tras caerse, también desde la mediana o la acera: con un coche en medio no podía ni subir ni llamarla
    if (!this.enCalzada() && !(Misiones.id && Misiones.d.aPie && Math.abs(Jugador.p.y)<=.7)) return avisa(this.AVISO);
    const q = this.hueco();
    if (!q) return avisa('Aquí no cabe la Galerna','Busca un sitio más ancho');
    q.rumbo = this.normaliza(anguloCorto(q.rumbo));
    this.aparca(q); Guardado.guarda();
    Eventos.emite('llamaMoto',this.p);
    const d = this.distancia();
    if (d > 9) avisa('La Galerna está a '+Math.round(d)+' m','No cabía más cerca');
    return true;
  },
  sube() {
    const j = Jugador, p = this.p;
    if (this.rodando || this.caida || !this.libre(p.x,p.z,p.y,this.rumbo,true) ||
        Mundo.barre(j.p.x,j.p.y+.02,j.p.z,p.x-j.p.x,p.y-j.p.y,p.z-j.p.z,CFG.cuerpo.radio,j.alto-.02,this.sondeo)) return false;
    this.dx = j.p.x-p.x; this.dz = j.p.z-p.z;
    Object.assign(j.p,p); Object.assign(j.pa,p); j.rumbo = this.rumbo; j.sobre = j.marco = j.pul = null;
    j.modo = 'moto'; j.tPulsado = 9; j.dobleSalto = false; j.v.x = j.v.y = j.v.z = 0;
    Nado.reinicia(j); j.agua = false; j.desfase = 0;
    this.timon = this.alturaOla = 0; this.tSaltoAgua = -1;
    this.tAgua = 0;
    this.t = this.vel = this.incl = this.inclA = this.cabeceo = this.desvio = this.caballo = this.atasco = this.tDerr = 0; this.frenoMano = false;
    this.tRuido = this.tGente = this.tSegura = this.tRoce = this.bajando = 0;
    this.subeMuelle = this.aire = this.derrapa = this.turbo = this.caballito = this.agotado = false; this.rampa = null; this.rumboA = this.rumbo;
    if (Combos.surtidor) Eventos.emite('surtidor',false);
    Combos.surtidor = Combos._pulsado = false; Combate.pulsado = 9;
    Combos.cancela(); Combos.fijada = null; Combate.rem = null; Defensa.corta(); Combate.pasosLenta = Combate.tLenta = 0; Juego.kMundo = 1;
    if (Mando.b[4]) { Mando.viejo[4] = 1; Entrada.tecla('Mando4',false); }
    Entrada.tLB = -1;
    Entrada.consume('planeo','desvio','tiempoBala','salto','esquiva','surtidor','geiser','remolino','rompiente'); Eventos.emite('subeMoto'); return true;
  },
  baja(causa = '') {
    const j = Jugador, p = j.p, C = CFG.moto, choque = causa === 'choque', pie = causa === 'pie';
    const marcha = !pie && (choque || Math.abs(this.vel)>1 || this.aire);
    this.turbo = this.derrapa = false;
    this.rodando = marcha ? this.vel * (choque ? -.15 : 1) : 0;
    this.caida = this.aire ? (j.v.y || -1e-6) : 0; Object.assign(this.p,p);
    j.modo = 'aire'; j.tAire = .1; j.tSalto = 9; j.tPulsado = 9; j.pul = null; j.gk = 1;
    if (marcha) {
      if (choque) { j.v.x *= .6; j.v.z *= .6; }
      j.v.y = choque ? 4 : C.bajaMarcha.vy;
    } else {
      j.v.x = j.v.y = j.v.z = 0;
      for (let lado=-1; lado<=1; lado+=2) {
        const dx = lado*Math.cos(j.rumbo), dz = lado*Math.sin(j.rumbo);
        if (!Mundo.barre(p.x,p.y,p.z,dx,0,dz,CFG.cuerpo.radio,j.alto,this.sondeo) &&
            Math.abs(Mundo.alturaBajo(p.x+dx,p.z+dz,p.y)-p.y)<.3) {
          p.x += dx; p.z += dz; break;
        }
      }
      this.bajando = C.baja; this.dx = this.p.x-p.x; this.dz = this.p.z-p.z;
    }
    if (this.aire) delete Guardado.partida.moto.aBordo;
    else {
      this.anota();
      if (this.acuatica && !marcha) { this.bajando = 0; Nado.entra(j,-1); }
      if (!marcha && !this.acuatica) Object.assign(j.segura,p,{rumbo:j.rumbo});
    }
    Entrada.consume('planeo','desvio','tiempoBala','salto','esquiva','golpe','fuerte','picado','surtidor','esprint','haz','intercambia','rompiente','geiser','remolino');
    Eventos.emite('bajaMoto', causa || (marcha ? 'marcha' : 'parada')); Guardado.guarda();
  },
  aPie(carrera = false) {
    if (Jugador.modo !== 'moto') return;
    this.baja('pie');
    if (carrera) Eventos.emite('avisa','En las carreras se va a pie','La Galerna te espera aquí');
    else Eventos.emite('avisa','Se empieza a pie','Llama a la Galerna desde la carretera');
  },
  // Vega deja la moto porque el juego la cambia de sitio (reintento, escena): si iba por el aire, vuelve al último punto firme
  deja() { if (Jugador.modo === 'moto') this.aparca(Guardado.partida.moto); },
  _aparcada(dt) {
    const p = this.p;
    this.bajando = Math.max(0,this.bajando-dt);
    this.reserva = Math.min(CFG.moto.tTurbo,this.reserva+CFG.moto.recarga*dt);
    if (!this.rodando && !this.caida) return;
    const dx = this.rodando*Math.sin(this.rumbo)*dt, dz = -this.rodando*Math.cos(this.rumbo)*dt;
    // El barrido debe arrancar con las mismas dimensiones que al conducir.
    // Una caja más ancha puede empezar dentro de la pared y no detectar la entrada.
    const B = CFG.moto.caja, ax = Math.sin(this.rumbo), az = -Math.cos(this.rumbo);
    let avance = 1;
    for (let s=-1;s<=1;s++) {
      const x = p.x+s*B.delante*ax, z = p.z+s*B.delante*az;
      const radio = s ? B.r : CFG.cuerpo.radio, alto = s ? B.alto : CFG.cuerpo.alto;
      const y = s ? Math.max(this._pisa(x,z,p.y,p.x,p.z),this._pisa(x+dx,z+dz,p.y,p.x+dx,p.z+dz)) : p.y;
      if (Mundo.barre(x,y,z,dx,0,dz,radio,alto,this.sondeo)) avance = Math.min(avance, this.sondeo.t);
      else if (Mundo.dentro(x+dx,y,z+dz,radio,alto,0)>=0) avance = 0;
    }
    if (avance < 1) avance = Math.max(0,avance-.001);
    p.x += dx*avance; p.z += dz*avance; this.rueda += this.rodando*dt*avance;
    this.rodando = avance < 1 ? 0 : haciaValor(this.rodando,0,CFG.moto.frena*dt);
    this.caida -= CFG.moto.gravedad*dt;
    const tramo = this._vertical(p,this.caida*dt);
    p.y += this.caida*dt*tramo;
    if (tramo<1) this.caida = 0;
    const h = Mundo.alturaBajo(p.x,p.z,p.y);
    if (p.y<=h) { p.y = h; this.caida = 0; }
    if (!this.caida) this._transforma(p);
    if (!this.rodando && !this.caida) {
      if (!this.libre(p.x,p.z,p.y,this.rumbo,true)) this.aparca(Guardado.partida.moto);
      else this.anota();
      Guardado.guarda();
    }
  },
  paso(dt) {
    const j = Jugador, C = CFG.moto, E = Entrada, pulsa = E.usa('moto');
    if (!Guardado.partida.moto) return false;
    if (Interiores.fijo) { this.tPide = 0; if (pulsa) Eventos.emite('avisa',this.AVISO,''); return false; }
    this.pliegue = haciaValor(this.pliegue,Number(this.acuatica),dt/C.agua.cambio);
    Object.assign(this.pa,this.p); this.rumboA = this.rumbo; this.inclA = this.incl;
    if (j.modo !== 'moto') {
      this._aparcada(dt);
      if (pulsa) this.tPide = C.llamada.guarda;
      if (!(this.tPide > 0)) return false;
      // a flote, junto a la moto, también se sube
      const flota = this.acuatica && j.modo === 'nado' && !Nado.buceando(j) && this.distancia() < C.cerca;
      if (!flota && (j.modo !== 'suelo' || j.agua)) {
        // pedida en pleno salto: se guarda un momento y sale al pisar
        if (!Nado.enAgua(j) && !j.agua && (this.tPide -= dt) > 0) return false;
        this.tPide = 0;
        Eventos.emite('avisa',Libre.carrera ? 'En las carreras se va a pie' : this.AVISO,''); return false;
      }
      this.tPide = 0;
      if (Combos.silencioso || Combos.remate) return false;
      if (this.disponible() && this.distancia() < C.cerca && !j.sobre) {
        if (j.agacha) { j.agachaFija = false; j.levanta(); }
        if (!j.agacha && this.sube()) return true;
      }
      if (!flota) this.llama();
      return false;
    }
    if (pulsa) { this.baja(); return true; }
    this.t += dt; Combate.relojes(j,dt);
    j.tGeiser += dt; j.tSinPared += dt; j.tOla += dt;
    for (const a in E.pulsos) if (a !== 'salto' && a !== 'vista' && a !== 'mapa' && a !== 'pausa') E.pulsos[a] = false;
    E.acorde = 0; E.surtidorMando = false;
    const salto = E.usa('salto');
    if (this.t < C.sube) return true;
    const gas = E.tiene('alante') ? 1 : E.gatillo.rt, atras = E.tiene('atras');
    let freno = atras && !gas ? 1 : E.gatillo.lt;
    const giro = E.lado(), v = Math.abs(this.vel), p = j.p;
    if (Opciones.motoFacil && this.vel > 1) {
      const d = 1.2+v*v/(2*C.frena);
      if (Mundo.barre(p.x,p.y+.05,p.z,d*Math.sin(j.rumbo),0,-d*Math.cos(j.rumbo),C.caja.r,C.caja.alto,this.sondeo) &&
          Math.abs(this.sondeo.nx*Math.sin(j.rumbo)-this.sondeo.nz*Math.cos(j.rumbo)) > .58) freno = 1;
    }
    const K = this.tocada > 0 && MISIONES[Misiones.id]?.choque;
    this.tocada = K ? Math.max(0,this.tocada-dt) : 0;
    const pideTurbo = E.pulsada.esprint > 0 && gas > 0 && !freno && !K;
    if (!pideTurbo) this.agotado = false;
    this.turbo = pideTurbo && !this.agotado && this.reserva > 0;
    this.reserva = K ? 0 : limita(this.reserva+dt*(this.turbo ? -1 : C.recarga),0,C.tTurbo);
    if (!this.reserva) this.agotado = true;
    const A = C.agua;
    if (this.acuatica) {
      this.tAgua += dt;
      if (salto && !this.aire) this.tSaltoAgua = 0;
      if (!E.tiene('salto')) this.tSaltoAgua = -1;
      if (this.tSaltoAgua >= 0 && (this.tSaltoAgua+=dt) >= Opciones.mantenerSalto-1e-9) {
        this.tSaltoAgua = -1; Ola.impulsaMoto(j,this);
      }
    }
    const cab = !this.acuatica && !this.aire && (gas || salto) && (atras || E.eje.y < -.5) && this.vel >= C.caballito.desde;
    this.caballo = cab ? this.caballo+dt : 0;
    this.caballito = cab && this.caballo<=C.caballito.max;
    // Derrape (Raül, 2026-12-23: «haz que la moto derrape»): con B/R girando, como antes, o frenando con el manillar a fondo a más de
    // D.desde m/s (el freno que pulsa quien juega, no el que se pone solo delante de un muro). Mientras dura, humo y chirrido cada D.cada s
    const D = C.derrape, mano = (E.gatillo.lt > .5 || atras && !gas) && v > D.desde && Math.abs(giro) > D.manillar;
    const derrapa = !this.aire && v>3 && (E.tiene('esquiva') && Math.abs(giro)>.05 || mano || this.derrapa && this.frenoMano && v > D.desde*.6 && Math.abs(giro) > .3 && (E.gatillo.lt > .5 || atras && !gas));
    this.frenoMano = derrapa && !E.tiene('esquiva'); if (this.frenoMano) freno *= D.freno;      // derrapando con el freno, casi no frena: la moto sigue viva
    this.tDerr = derrapa ? (this.tDerr || 0)+dt : 0;
    if (derrapa && (!this.derrapa || this.tDerr >= D.cada)) { Eventos.emite('moto-derrape'); if (this.derrapa) this.tDerr = 0; }
    this.derrapa = derrapa;
    if (!this.aire) {
      const motor = this.acuatica ? A : C;
      // tras el choque, el tope vuelve poco a poco de K.vel a vMax
      const max = this.turbo ? C.turbo : K ? mezcla(C.vMax,K.vel,this.tocada/K.s) : C.vMax;
      if (freno) this.vel = haciaValor(this.vel, E.gatillo.lt || atras && !gas ? -C.atras : 0, motor.frena*freno*dt);
      else if (gas) this.vel = haciaValor(this.vel,max,gas*motor.acel*dt*(this.caballito ? C.caballito.acel : 1));
      else this.vel = haciaValor(this.vel,0,motor.roce*dt);
      if (derrapa) this.vel = haciaValor(this.vel,0,C.derrape.pierde*dt);
      if (this.acuatica) {
        const objetivo = giro*A.giro*(this.vel<0 ? -1 : 1)*mezcla(.45,1,Math.min(1,v/4))*(derrapa ? 1.3 : 1);
        this.timon = tiende(this.timon,objetivo,A.timon,dt);
        j.rumbo = anguloCorto(j.rumbo+this.timon*dt);
        this.desvio = tiende(this.desvio,this.timon*(derrapa ? .32 : .15),A.deriva,dt);
        j.espuma = j.espumaMax;
        const ola = Guardado.partida.hechas.includes('m7') ? Ola.alturaMar(p.x,p.z,Juego.t) : 0;
        if (ola >= A.cresta && this.alturaOla < A.cresta && v >= A.desde) {
          this.aire = true; j.v.y = A.saltoOla*v/C.vMax;
        }
        this.alturaOla = ola;
      } else {
        const ang = mezcla(C.giroBajo,C.giroAlto,limita(v/C.vMax,0,1))*RAD;
        const da = dt*limita(this.vel*Math.tan(ang*giro)/C.batalla,-2.6,2.6)*(derrapa ? C.derrape.giro : this.caballito ? C.caballito.giro : 1);
        j.rumbo = anguloCorto(j.rumbo+da);
        this.desvio = tiende(this.desvio,derrapa ? giro*(.55+D.cola*Math.min(1,v/22)) : 0,C.derrape.sale/3,dt);      // la rueda de atrás se va más cuanto más deprisa
      }
      if (salto) { this.aire = true; j.v.y = C.salto + (this.rampa ? C.rampaSuma : 0); }
    }
    if (this.acuatica && Mundo.orilla(p.x,p.z) < -CFG.mar.bruma) {
      const vuelta = Math.atan2(-p.x,p.z)+(this.vel<0 ? PI : 0);
      j.rumbo = haciaAngulo(j.rumbo,vuelta,3*dt);
    }
    const meta = giro*(this.acuatica ? A.inclinacion : C.inclina.max)*Math.min(1,v/14);
    this.incl = haciaValor(this.incl,tiende(this.incl,meta,C.inclina.tau,dt),C.inclina.topeF*dt*60);
    this.cabeceo = tiende(this.cabeceo,this.caballito ? 18 : this.rampa ? 15 : this.acuatica ? 4*Math.min(1,v/15) : this.cuesta || 0,.1,dt);
    this._muelle(j,gas);
    if (this.subeMuelle && p.y>=0) { this.vel = A.avanceMuelle; this.subeMuelle = false; }
    const a = j.rumbo-this.desvio;
    j.v.x = this.vel*Math.sin(a); j.v.z = -this.vel*Math.cos(a);
    this.rumbo = j.rumbo;
    this._mueve(j,dt,gas || freno);
    if (j.modo === 'moto') {
      Object.assign(this.p,p); this.rueda += this.vel*dt;
      if (!this.aire && (this.tSegura-=dt)<=0 && this.libre(p.x,p.z,p.y,j.rumbo,this.acuatica)) {
        this.tSegura = C.segura; this.anota();
        if (!this.acuatica) { Object.assign(j.segura,p); j.segura.rumbo = j.rumbo; }
      }
      this.ciudad(j,dt);
    }
    return true;
  },
  // Las barcas se mueven antes que Vega. Comprueba los tres apoyos en el marco futuro de la barca.
  cortaBarca(m,x,z,a,p=this.p,rumbo=this.rumbo) {
    const B = CFG.moto.caja;
    if (!Guardado.partida?.moto || p.y>=m.y+m.alto || Math.abs(p.x-x)>5 || Math.abs(p.z-z)>5) return false;
    const c = Math.cos(a), s = Math.sin(a);
    for (let i=-1;i<=1;i++) {
      const dx = p.x-x+i*B.delante*Math.sin(rumbo), dz = p.z-z-i*B.delante*Math.cos(rumbo);
      if (Math.abs(dx*c+dz*s)<m.hx+B.r && Math.abs(dz*c-dx*s)<m.hz+B.r) return true;
    }
    return false;
  },
  _transforma(p) {
    const agua = Nado.superficie(p);
    if (agua === this.acuatica) return;
    this.acuatica = agua; this.tAgua = this.timon = this.alturaOla = this.tSegura = 0; this.tSaltoAgua = -1;
    Eventos.emite('moto-agua',p,agua);
  },
  // Frente a una escalerilla, el patín se levanta antes de avanzar sobre el canto del muelle.
  _muelle(j,gas) {
    const p = j.p, A = CFG.moto.agua;
    if (!this.acuatica || this.aire || !gas || p.x<424 || p.x>436) return;
    for (const [z,este] of Ciudad.ESCALERILLAS) {
      const lado = este ? 1 : -1;
      if (Math.abs(z-p.z)>A.salida || Math.abs(p.x-(este ? 436 : 424))>A.salida ||
          lado*Math.sin(j.rumbo)<.65 || this.vel<=0) continue;
      this.vel = 0; this.aire = this.subeMuelle = true; j.v.y = A.saltoMuelle;
      Eventos.emite('moto-ola',j); return;
    }
  },
  _vertical(p,dy) {
    const B = CFG.moto.caja, q = this.sondeo, fx = Math.sin(this.rumbo), fz = -Math.cos(this.rumbo);
    let tramo = 1;
    for (let s=-1;s<=1;s++) {
      const l = s*B.delante;
      if (Mundo.barre(p.x+l*fx,p.y,p.z+l*fz,0,dy,0,s ? B.r : CFG.cuerpo.radio,s ? B.alto : CFG.cuerpo.alto,q))
        tramo = Math.min(tramo,q.t);
    }
    return tramo;
  },
  // Barre ambas ruedas desde su posición anterior, también durante el giro.
  _mueve(j,dt,acelera) {
    const C = CFG.moto, B = C.caja, p = j.p, v = j.v;
    const ax = Math.sin(this.rumboA), az = -Math.cos(this.rumboA), fx = Math.sin(j.rumbo), fz = -Math.cos(j.rumbo);
    let dx = v.x*dt, dz = v.z*dt, t = 1;
    const q = this.sondeo, g = this.golpe;
    this.tRoce -= dt;
    for (let s=-1;s<=1;s++) {
      const l = s*B.delante;
      const y = s ? Math.max(this._pisa(p.x+l*ax,p.z+l*az,p.y,p.x,p.z),this._pisa(p.x+dx+l*fx,p.z+dz+l*fz,p.y,p.x+dx,p.z+dz)) : p.y;
      if (Mundo.barre(p.x+l*ax,y,p.z+l*az,dx+l*(fx-ax),0,dz+l*(fz-az),s ? B.r : CFG.cuerpo.radio,s ? B.alto : CFG.cuerpo.alto,q) && q.t<t) {
        t = q.t; Object.assign(g,q);
      }
    }
    if (t < 1) {
      const frontal = Math.abs(fx*g.nx+fz*g.nz) > Math.sin(C.choque.roza*RAD);
      if (g.movil) for (const coche of Vida.coches) if (coche.m === g.movil) { coche.alarma = 2; coche.v = 0; break; }
      // En la escalera y el andén no la tira: del último peldaño al banco hay 10 m, y a tope no da tiempo a frenar
      // en la Estampida, dar de frente contra un coche deja a la Galerna sin fuerza unos segundos (MISIONES.estampida.choque)
      const K = g.movil && frontal && Math.abs(this.vel)>C.choque.despide && MISIONES[Misiones.id]?.choque;
      if (K) { this.tocada = K.s; this.reserva = 0; Eventos.emite('moto-tocada'); }
      if (!this.acuatica && frontal && Math.abs(this.vel)>C.choque.despide && !Opciones.motoFacil && !Estaciones.enTrayecto(p)) {
        Eventos.emite('moto-choque'); this.baja('choque'); return;
      }
      if (this.tRoce<=0) { this.tRoce = .45; Eventos.emite('moto-roza'); }
      const d = dx*g.nx+dz*g.nz;
      dx -= g.nx*d; dz -= g.nz*d;
      this.vel *= frontal ? C.choque.pierde : .97;
      // Con el morro contra el muelle todavía se puede virar si los patines tienen sitio.
      if (!this.acuatica || !this.libre(p.x+dx,p.z+dz,p.y,j.rumbo,true)) j.rumbo = this.rumbo = this.rumboA;
    }
    const x = p.x+dx, z = p.z+dz, h = Mundo.alturaBajo(x,z,p.y);
    const r = Mundo.rejTejados[Mundo.celdaDe(x,z)];
    let rampa = null;
    if (r && Mundo.hasta >= Mundo.finHasta) for (const a of r) if (a.rampa && x>=a.x0 && x<=a.x1 && z>=a.z0 && z<=a.z1) { rampa = a; break; }
    const choca = rampa?.soloPie || Mundo.dentro(x,p.y,z,CFG.cuerpo.radio,CFG.cuerpo.alto,0)>=0 ||
      Mundo.dentro(x+B.delante*fx,this._pisa(x+B.delante*fx,z+B.delante*fz,p.y,x,z),z+B.delante*fz,B.r,B.alto,0)>=0 ||
      Mundo.dentro(x-B.delante*fx,this._pisa(x-B.delante*fx,z-B.delante*fz,p.y,x,z),z-B.delante*fz,B.r,B.alto,0)>=0;
    if (choca) { j.rumbo = this.rumbo = this.rumboA; this.vel = v.x = v.z = 0; }
    else { p.x = x; p.z = z; v.x = dx/dt; v.z = dz/dt; }
    const suelo = choca ? Mundo.alturaBajo(p.x,p.z,p.y) : h;
    if (!this.aire && p.y-suelo>.35) {
      const a = this.rampa, sube = a && (a.eje === 'x' ? v.x : v.z)*Math.sign(a.yB-a.yA);
      this.aire = true; v.y = sube > 0 && p.y >= Math.max(a.yA,a.yB)-.1 ? sube*.26+C.rampaSuma : 0;
    }
    this.rampa = !this.aire && !choca && rampa?.moto &&
      Math.abs(suelo-Mundo.alturaRampa(rampa,x,z))<.01 ? rampa : null;
    if (this.aire) {
      v.y -= C.gravedad*dt;
      // Al salir despacio del muelle, la rueda trasera aún puede estar sobre el canto.
      // Se barre también en vertical para que no quede encajada al primer paso de caída.
      const tramo = this._vertical(p,v.y*dt);
      p.y += v.y*dt*tramo;
      if (tramo<1) {
        if (v.y<0) this.aire = false;
        v.y = 0;
      }
      if (p.y<=suelo) {
        this.subeMuelle = this.aire = false; p.y = suelo; Eventos.emite('moto-aterriza');
      }
    } else {
      // en una cuesta (las escaleras de las estaciones), el morro sigue la pendiente y los peldaños se notan en el manillar
      const l = Math.hypot(dx,dz); this.cuesta = l > 1e-4 ? limita(Math.atan2(suelo-p.y,l)/RAD,-28,28) : 0;
      p.y = suelo;
    }
    if (this.aire) this.cuesta = 0;
    if (!this.aire) { v.y = 0; this._transforma(p); }
    Mundo.saca(p,CFG.cuerpo.radio,CFG.cuerpo.alto);
    this.atasco = acelera && !this.aire && !this.acuatica && Math.hypot(p.x-j.pa.x,p.z-j.pa.z)<.001 ? this.atasco+dt : 0;
    if (this.atasco>=.49) {
      this.atasco = 0;
      for (let k=0;k<8;k++) {
        const a = j.rumbo+PI+k*PI/4, u = 1.4*Math.sin(a), w = -1.4*Math.cos(a);
        if (!this.libre(p.x+u,p.z+w,p.y,a) || Mundo.barre(p.x,p.y,p.z,u,0,w,B.r,j.alto,q)) continue;
        p.x += u; p.z += w; this.vel = 0; break;
      }
    }
  },
  ciudad(j,dt) {
    const C = CFG.moto, p = j.p, v = Math.abs(this.vel), G = C.gente;
    if (v>3 && (this.tRuido-=dt)<=0) {
      this.tRuido = C.ruido.cada;
      Sigilo.ruido(p.x,p.y+.8,p.z,this.turbo ? C.ruido.turbo : C.ruido.radio,this.turbo ? .9 : C.ruido.nivel);
    }
    if (v<=6) return;
    const fx = j.v.x/v, fz = j.v.z/v;
    if ((this.tGente-=dt)<=0) {
      this.tGente = G.cada;
      for (const q of Vida.peatones) {
        const x = q.x-p.x, z = q.z-p.z, d = x*fx+z*fz;
        if (q.vivo && d>=0 && d<G.cono && Math.abs(x*fz-z*fx)<G.ancho/2 && Math.abs(q.y-p.y)<2) q.aparta = 1;
      }
    }
    if (v<C.embiste.desde) return;
    for (const e of Enemigos.lista) {
      if (!e.vivo || e.quieto || e.percibe && e.alerta !== 'combate' || e.tMoto>Juego.t ||
          Math.abs(e.p.y-p.y) > 2 || Math.hypot(e.p.x-p.x,e.p.z-p.z)>1.1+e.C.radio) continue;
      e.tMoto = Juego.t+.6;
      const r = Enemigos.hiere(e,v*C.embiste.dano,fx*v,Enemigos.lanzable(e) ? 7 : 0,fz*v,{tipo:'embiste',arma:'moto',escora:C.embiste.escora});
      Juego.pausaImpacto(C.embiste.pausa); Eventos.emite('impacto',e,.8);
      if (r === 'para') {
        if (v>C.choque.despide && !Opciones.motoFacil) this.baja('choque');
        else this.vel = j.v.x = j.v.z = 0;
        return;
      }
    }
  },
};
