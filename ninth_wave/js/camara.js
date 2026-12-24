// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · cámara. Solo números (sirve también para probar sin dibujar); dibujo.js los copia a la cámara de Three.js.
'use strict';
const _cc = { t: 1, nx: 0, ny: 0, nz: 0, id: -1, movil: null };
const Camara = {
  sigueAgachada: 0.5,           // m que se adelantan los ojos hasta la cabeza, agachada en primera persona
  primera: false, asiento: 0, cabX: 0, cabZ: 0, cabR: 1,
  giro: -PI / 2, cabeceo: -0.12,        // hacia donde mira la persona
  x: 0, y: 0, z: 0, fx: -1, fy: 0, fz: 0, fov: 62, balanceo: 0, aspecto: 16 / 9,
  px: 0, py: 0, pz: 0,                  // pivote (con un poco de retardo)
  dist: 5.4, libre: 1, sacude: 0, fuerza: 0, baja: 0, asiste: 0, cerca: false,
  plano: null, t: 0, dura: 1,           // encuadre fijo (menú, título) y mezcla con el de juego
  mezclaPlano: 0,
  roza: 0, tAnt: 1, sueloAnt: null, tBajo: 0, lAnt: null, alzaMoto: 0,   // contra los saltos en esquinas y pretiles (solo cámara, no simulación)
  bajo: false, corte: null,             // bajo el agua (H5.1) y, el fotograma en que cruza la superficie, corte = 'agua' (salto de cámara a propósito)
  toma: null, kToma: 0, malas: 0, kCombate: 0, tCombate: 9, kVagon: 0, vagAnt: null, vX: 0, vZ: 0, vA: 0,                 // retoque de la secuencia inicial: {dist, fov, cab, lado, alto}, sobre la cámara de juego

  coloca(j, giro) { this.vagAnt = null; this.alzaMoto = 0; this.asiento = this.kVagon = 0; this.rAnt = null; this.giro = giro; this.cabeceo = -0.12; this.px = j.p.x; this.py = j.p.y + CFG.camara.altura; this.pz = j.p.z; this.dist = CFG.camara.distancia; this.libre = 1; this.asiste = 0; this.balanceo = 0; this.roza = 0; this.tAnt = 1; this.sueloAnt = null; this.tBajo = 0; this.lAnt = null; this.bajo = false; this.corte = null; },
  // encuadre fijo: {x,y,z, mx,my,mz, fov}. Se entra o se sale en «dura» segundos.
  fija(plano, dura) { this.plano = plano; this.destino = 1; this.dura = Math.max(dura, 1e-3); if (dura <= 0) this.mezclaPlano = 1; },
  suelta(dura) { this.destino = 0; this.dura = Math.max(dura, 1e-3); if (dura <= 0) this.mezclaPlano = 0; },
  golpe(f) { if (!Opciones.movimientoReducido) { this.sacude = CFG.camara.sacudidaT; this.fuerza = f * CFG.camara.sacudida; } },

  actualiza(dt, j, a) {
    const C = CFG.camara, v = j.v, red = Opciones.movimientoReducido;
    const x = mezcla(j.pa.x, j.p.x, a), y = mezcla(j.pa.y, j.p.y, a) - j.desfase, z = mezcla(j.pa.z, j.p.z, a);
    const vel = j.vel(), h = j.velH(); this.corte = this.corteSig || null; this.corteSig = null;
    // dentro del vagón (H5.4b): el pivote y el giro van con el vagón (si no, en marcha se quedaría atrás 24 m/s)
    const V = Interiores.vagon; this.kVagon = V ? haciaValor(this.kVagon, 1, dt / 0.25) : 0;
    if (V) {
      const vx = mezcla(V.xa, V.x, a), vz = mezcla(V.za, V.z, a), va = Math.atan2(mezcla(V.sa, V.s, a), mezcla(V.ca, V.c, a));
      if (this.vagAnt === V) {
        const dA = anguloCorto(va - this.vA), c = Math.cos(dA), s = Math.sin(dA), ox = this.px - this.vX, oz = this.pz - this.vZ;
        this.px = vx + ox * c - oz * s; this.pz = vz + ox * s + oz * c; this.giro += dA;
      }
      this.vagAnt = V; this.vX = vx; this.vZ = vz; this.vA = va;
    } else this.vagAnt = null;     // corteSig: lo pide quien salta la cámara a propósito (interiores)
    // ratón
    const fj = Combos.fijada && Combos.fijada.vivo && Juego.estado === 'jugando' && !Juego.escena && !this.toma ? Combos.fijada : null, F = CFG.aereo.fijar;
    if (fj) { this.tRaton = (this.tRaton || 0) + dt; if (this.tRaton > F.ratonT) this.ratonX = 0; if (Entrada.dx) { if (!this.ratonX) this.tRaton = 0; this.ratonX = (this.ratonX || 0) + Entrada.dx; } if (Math.abs(this.ratonX) > F.ratonPx) { Combos.cambia(j, Math.sign(this.ratonX)); this.ratonX = 0; this.tRaton = 0; } Entrada.dx = 0; }
    if (Entrada.dx || Entrada.dy) {
      const s = C.sensibilidad * Opciones.sensibilidad;
      this.giro += Entrada.dx * s; this.cabeceo = limita(this.cabeceo - Entrada.dy * s * (Opciones.invertir ? -1 : 1), C.picadoMin * RAD, C.picadoMax * RAD);
      Entrada.dx = Entrada.dy = 0;
    }
    if (Entrada.cx || Entrada.cy) {                // mando: ya viene en radianes, con su sensibilidad y su inversión
      this.giro += Entrada.cx; this.cabeceo = limita(this.cabeceo - Entrada.cy, C.picadoMin * RAD, C.picadoMax * RAD);
      Entrada.cx = Entrada.cy = 0;
    }
    Entrada.sinRaton += dt;
    const rem = !red && !this.plano && !this.toma && !V && !Combos.remate?.breve ? Combos.remate : null;
    const primera = !rem && Opciones.primeraPersona && Juego.estado === 'jugando' && !Guion.fase && !Juego.escena && !this.plano && !this.toma;
    if (primera !== this.primera) {
      this.corte = 'vista'; this.primera = primera;
      this.rAnt = this.lAnt = this.sueloAnt = null; this.roza = this.tBajo = 0; this.libre = this.tAnt = 1;
    }
    // El cruce del agua y sus efectos son comunes a las dos vistas.
    const aguaV = Nado.enAgua(j) && Mundo.agua(x, z) !== null, antes = this.bajo, sup = Nado.sup();
    if (this.bajo) { if (!aguaV && j.modo !== 'lanza' && j.modo !== 'esquiva' || y > sup - 0.12) this.bajo = false; }
    else if (aguaV && y < sup - 0.25 && !this.plano) this.bajo = true;
    if (antes !== this.bajo) this.corte = 'agua';
    const sube = Math.atan2(v.y, Math.max(h, 4));
    // cámara de combate: capa encima de la de juego; la toma y las escenas mandan sobre ella; no gira sola
    const moto = j.modo === 'moto', CC = CFG.camaraCombate, ob = !moto && Juego.estado === 'jugando' && !Juego.escena && !this.toma ? Combate.enCombate() : null; if (ob) { this.tCombate = 0; this.ob = ob; } else this.tCombate += dt;
    this.kCombate = haciaValor(this.kCombate, this.tCombate < CC.sale && !this.toma && Juego.estado === 'jugando' ? 1 : 0, dt / CC.t); const kc = this.kCombate * this.kCombate * (3 - 2 * this.kCombate);
    if (kc > 0.5 && Opciones.camaraCombateAuto && Entrada.sinRaton > C.espera) for (const e of Enemigos.lista) if (e.vivo && e.estado === 'avisa' && Math.hypot(e.p.x - x, e.p.z - z) < CC.entra) { this.giro = haciaAngulo(this.giro, Math.atan2(e.p.x - x, -(e.p.z - z)), CC.auto * RAD * dt); break; }
    if (moto && Opciones.camaraAuto && Entrada.sinRaton > .35) {
      this.giro = haciaAngulo(this.giro,j.rumbo,dt*Math.min(5,Math.abs(anguloCorto(j.rumbo-this.giro))*9));
      this.cabeceo = tiende(this.cabeceo,primera ? CFG.moto.ojos.cabeceo : -.14,.3,dt);
    } else if (!primera && Opciones.camaraAuto && kc < 0.5 && Entrada.sinRaton > C.espera && !j.ataCamara) {
      const k = Math.min(1, (Entrada.sinRaton - C.espera) * 1.5);
      if (h > C.autoVel * 0.6 && j.modo !== 'pared') {
        const q = Math.atan2(v.x, -v.z), d = Math.abs(anguloCorto(q - this.giro));
        if (d < 2.6) this.giro = haciaAngulo(this.giro, q, Math.min(C.auto * RAD, d * 3) * k * dt);
      }
      this.cabeceo = tiende(this.cabeceo, j.modo === 'suelo' ? -0.13 : j.modo === 'pared' ? 0.12 : limita(sube * 0.42 - 0.16, -0.8, 0.22), 0.55 / k, dt);
    }
    // Altura dentro del cuerpo de choque, independiente del balanceo de la cabeza y del giro de las patadas.
    let ojos = y + mezcla(CFG.cuerpo.alto, CFG.agacha.alto, j.agachaK || 0) - C.ojos;
    this.asiento = haciaValor(this.asiento, Estaciones.sentada || Estaciones.banco ? 1 : 0, dt / CFG.estaciones.sienta.mezcla);
    // en la moto, los ojos van en el marco de la Galerna (con su inclinación y la ola); al subir y al bajar se mezclan con los de a
    // pie, que salen de donde se dibuja a Vega (Moto.dx, como en Vera.anima)
    let ojX = x, ojZ = z;
    if (primera) {
      ojos -= C.asiento * this.asiento;
      const sub = moto, kM = sub ? 1 - suave(Moto.t, 0, CFG.moto.sube) : Moto.bajando > 0 ? suave(Moto.bajando, 0, CFG.moto.baja) : 0, wM = sub ? 1 - kM : kM;
      // los ojos van donde está la cabeza que se dibuja (con lo que se inclina al correr) y, al mirar abajo, algo por delante: así se ve el
      // cuerpo desde arriba y no por dentro
      const baja = suave(-this.cabeceo, 0.25, 1), W = Vera.W, E = Vera.ojosW, kAg = Vera.agachada1p(), rec = Math.max(Vera.recta(), kAg), sig = mezcla(C.sigueCabeza, this.sigueAgachada, kAg), sg = Math.sin(this.giro), cg = -Math.cos(this.giro);
      let hx = E[0] - W.x, hz = E[2] - W.z; const hl = Math.hypot(hx, hz); const pie = !sub && !(Moto.bajando > 0); if (!(hl < 1.5) || !rec || !pie) hx = hz = 0; else if (hl > sig) { hx *= sig / hl; hz *= sig / hl; }
      this.cabX = tiende(this.cabX, hx * rec, 0.18, dt); this.cabZ = tiende(this.cabZ, hz * rec, 0.18, dt); this.cabR = tiende(this.cabR, pie ? rec : 0, 0.18, dt); const as = mezcla(C.asoma[0], C.asoma[1], baja) * this.cabR;
      ojX += this.cabX + sg * as; ojZ += this.cabZ + cg * as;
      if (kM > 0) { ojX += (Moto.dx || 0) * kM; ojZ += (Moto.dz || 0) * kM; }
      if (wM > 0) {
        const e = Galerna.marco(a, sub).elements, L = CFG.moto.ojos, lx = L.x + L.asoma * baja;
        ojX = mezcla(ojX, e[0] * lx + e[4] * L.y + e[12], wM);
        ojos = mezcla(ojos, e[1] * lx + e[5] * L.y + e[13], wM);
        ojZ = mezcla(ojZ, e[2] * lx + e[6] * L.y + e[14], wM);
        // la cabeza se inclina un poco con la moto (nada con movimiento reducido): ángulo de su «arriba» a la derecha de la cámara
        const cg = Math.cos(this.giro), sg = Math.sin(this.giro), lado = Math.atan2(e[4] * cg + e[6] * sg, e[5]);
        this.rolMoto = tiende(this.rolMoto || 0, red ? 0 : lado * L.inclina * wM, 0.12, dt);
      } else this.rolMoto = 0;
      if (this.bajo) ojos = Math.min(ojos, CFG.mar.nivel - 0.35);
      else if (aguaV && !moto) ojos = Math.max(ojos, CFG.mar.nivel + 0.35);
    }
    // con fijada (DISENO-AIRE §6.4): el giro va hacia la máquina, hasta 360°/s con un muelle de 0,15 s (120°/s y sin muelle con
    // movimiento reducido), y la inclinación encuadra a las dos. Al soltar, la cámara se queda donde está
    if (fj && Opciones.camaraFijada !== false) {
      const q = Math.atan2(fj.p.x - x, -(fj.p.z - z)), d = Math.abs(anguloCorto(q - this.giro));
      this.giro = haciaAngulo(this.giro, q, red ? F.giroReducido * RAD * dt : Math.min(F.giro * RAD * dt, d * (1 - Math.exp(-dt / F.muelle))));
      const hd = Math.hypot(fj.p.x - x, fj.p.z - z);
      const cq = primera ? limita(Math.atan2(fj.p.y + Enemigos.alto(fj) - ojos, hd), C.picadoMin * RAD, C.picadoMax * RAD) : limita(Math.atan2(fj.p.y + Enemigos.alto(fj) - y - C.altura, Math.max(hd, 1)) * 0.5 - 0.12, -0.35, 0.15);
      this.cabeceo = tiende(this.cabeceo, cq, 0.3, dt);
    }
    const T = this.toma; this.kToma = haciaValor(this.kToma, T ? 1 : 0, dt / 0.7); if (T) this.ultima = T; const tm = this.ultima, kt = this.kToma * this.kToma * (3 - 2 * this.kToma);
    if (tm && kt) { if (!this.vt) this.vt = Object.assign({}, tm); for (const k in tm) this.vt[k] = tiende(this.vt[k], tm[k], 0.35, dt); } else this.vt = null;
    if (primera) {
      // Al pasar un escalón, el desfase del dibujo o la interpolación pueden meter la cabeza en la losa.
      // Se barre desde el centro libre del cuerpo actual hasta los ojos interpolados.
      const p = j.p, centro = p.y + j.alto * 0.5, r = C.radioOjos;
      const q = this._lim || (this._lim = { x: 0, y: 0, z: 0 });
      q.x = ojX; q.y = ojos; q.z = ojZ;
      if (Interiores.fijo) Interiores.limitaCamara(q, p.x, centro, p.z);
      Mundo.barre(p.x, centro - r, p.z, q.x - p.x, q.y - centro, q.z - p.z, r, 2 * r, _cc);
      const k = Math.max(0, _cc.t - (_cc.t < 1 ? 0.01 : 0));
      this.px = x; this.py = y + C.altura; this.pz = z;
      this.asiste = this.sacude = 0; this.cerca = false; this.balanceo = this.rolMoto;
      const c = Math.cos(this.cabeceo), L = CFG.moto.ojos;
      const fovO = moto ? (red ? L.fov : mezcla(L.fov, L.fovVel, suave(Math.abs(Moto.vel), 8, CFG.moto.turbo))) : C.fovOjos;
      this.fovPrimera = dt > 0 && this.fovPrimera ? tiende(this.fovPrimera, fovO, C.fovSuave, dt) : fovO;
      q.x = mezcla(p.x, q.x, k); q.y = mezcla(centro, q.y, k); q.z = mezcla(p.z, q.z, k);
      if (V) Estaciones.limitaVista(this, q, x, centro, z);
      this._guarda(j, q.x, q.y, q.z,
        Math.sin(this.giro) * c, Math.sin(this.cabeceo), -Math.cos(this.giro) * c, this.fovPrimera);
      return;
    }
    this.asiste = tiende(this.asiste, red || j.modo === 'suelo' ? 0 : limita(sube * 0.12, -0.14, 0.1), 0.3, dt);
    const cab = limita(mezcla(this.cabeceo + this.asiste, kt ? this.vt.cab : 0, kt), -1.45, 1.35);
    // pivote
    let ex = 0, ez = 0; const o = this.ob; if (kc > 0 && o && o.vivo) { ex = (o.p.x - x) * CC.peso * kc; ez = (o.p.z - z) * CC.peso * kc; const m = Math.hypot(ex, ez); if (m > 3) { ex *= 3 / m; ez *= 3 / m; } }
    const ty = y + mezcla(moto ? C.altura-.24 : C.altura, CFG.agacha.camara, j.agachaK || 0) + CC.sube * kc, tau = C.retardo;
    this.px = tiende(this.px, x + ex, tau, dt); this.py = tiende(this.py, ty, tau * 1.2, dt); this.pz = tiende(this.pz, z + ez, tau, dt);
    let lx = this.px - x - ex, ly = this.py - ty, lz = this.pz - z - ez; const l = Math.hypot(lx, ly, lz), tope = 1.3;
    if (l > tope) { lx *= tope / l; ly *= tope / l; lz *= tope / l; this.px = x + ex + lx; this.py = ty + ly; this.pz = z + ez + lz; }
    const cg = Math.cos(cab), dx = Math.sin(this.giro) * cg, dy = Math.sin(cab), dz = -Math.cos(this.giro) * cg;
    // de la cabeza (siempre libre) al pivote y del pivote atrás, con una esfera de 0,3 m
    const r = C.radio, cabeza = y + mezcla(1.45, .8, j.agachaK || 0);
    let ox = x, oy = cabeza, oz = z;
    const tramo1 = (tx, t2, tz) => { const ex = tx - ox, ey = t2 - oy, ez = tz - oz; Mundo.barre(ox, oy - r, oz, ex, ey, ez, r, 2 * r, _cc); const q = Math.max(0, _cc.t - 0.001); ox += ex * q; oy += ey * q; oz += ez * q; return _cc.t; };
    tramo1(this.px, this.py, this.pz);
    const distancia = (moto ? 6 : mezcla(mezcla(C.distancia, C.distanciaVel, suave(vel, 12, 58)), CC.dist, kc)) * C.vistas[Opciones.distanciaCamara];
    const quiere = mezcla(distancia, kt ? this.vt.dist : 0, kt), lado = mezcla(C.lado, kt ? this.vt.lado : 0, kt);
    this.dist = tiende(this.dist, quiere, 0.35, dt);
    tramo1(ox + Math.cos(this.giro) * lado, oy - this.baja - (kt ? this.vt.baja * kt : 0), oz + Math.sin(this.giro) * lado);
    // Dentro del vagón (V), la ciudad de fuera no recorta: la caja del vagón (Estaciones.limitaVista) ya deja la cámara dentro, y el
    // andén o las fachadas la encogían a saltos al girar (0,3-0,7 m por fotograma junto a la pared; probador 22-12, v20261222f)
    const D = this.dist, t = !V && Mundo.barre(ox, oy - r, oz, -dx * D, -dy * D, -dz * D, r, 2 * r, _cc) ? Math.max(0, _cc.t - 0.01) : 1;
    // roce de esquina: si el barrido empieza a tocar por muy poco, se aguanta la distancia de antes hasta 0,12 s
    const roce = t < 1 && 1 - t < 0.08 && (this.tAnt >= 1 || this.roza > 0) && this.roza < 0.12 && Mundo.dentro(ox - dx * D * this.libre, oy - dy * D * this.libre - 0.05, oz - dz * D * this.libre, 0.05, 0.1, 0) < 0; this.roza = roce ? this.roza + dt : t < 1 ? 0.12 : 0; this.tAnt = t;
    // se aleja despacio y se acerca deprisa, pero sin saltos: en un fotograma no se acerca más de «salto» metros, salvo que ese
    // punto caiga dentro de un edificio (dentro nunca: h1.py). Entonces, si el techo está a menos de «salto», sube encima;
    // si no, sigue acercándose hasta salir
    // agachada (huecos), sin saltos: como mucho «acercaCam» m/s (H5.2d, 2.ª vuelta: entrando en un hueco se acercaba 1,7 m de golpe)
    let alza = 0; const saltoF = (j.agachaK || 0) > 0.5 ? Math.min(C.salto, CFG.agacha.acercaCam * dt) : C.salto;
    if (!roce && t < this.libre) {
      const tope = Math.max(0, this.libre - saltoF / Math.max(D, 0.1));
      let l = Math.max(t, tope, this.libre - Math.max(0.12, this.libre - t) * dt / C.acerca);
      for (let i = 0; i < 8 && l > t; i++) {
        const x = ox - dx * D * l, y = oy - dy * D * l, z = oz - dz * D * l, an = l > tope;      // hasta el tope, con holgura; pasado el tope, solo si está dentro de verdad
        if ((an ? Mundo.dentro(x, y - 0.15, z, 0.15, 0.3, 0) : Mundo.dentro(x, y - 0.05, z, 0.05, 0.1, 0)) < 0) break;
        if (!an && !antes) { const s = Mundo.suelo(x, z, y + C.salto); if (s > y - 0.1 && s - y < C.salto && Mundo.dentro(x, s + 0.05, z, 0.05, 0.1, 0) < 0) { alza = s + 0.1 - y; break; } }
        l = Math.max(t, an ? tope : 0, l - 0.12);
      }
      this.libre = Math.max(0, l);
    } else if (!roce) this.libre = Math.min(t, this.libre + dt / C.aleja * 0.6);
    const q = D * this.libre;
    let cx = ox - dx * q, cy = oy - dy * q + alza, cz = oz - dz * q;
    // y lo mismo con todo junto: si el tramo de la cabeza al pivote también choca, la cámara tampoco se acerca más de «salto»
    const lp = Math.hypot(cx - this.px, cy - this.py, cz - this.pz);
    if (this.lAnt !== null && lp < this.lAnt - saltoF) {
      const k = (this.lAnt - saltoF) / Math.max(lp, 1e-3), qx = this.px + (cx - this.px) * k, qy = this.py + (cy - this.py) * k, qz = this.pz + (cz - this.pz) * k;
      if (Mundo.dentro(qx, qy - 0.15, qz, 0.15, 0.3, 0) < 0) { cx = qx; cy = qy; cz = qz; }
    }
    this.lAnt = Math.hypot(cx - this.px, cy - this.py, cz - this.pz);
    // agachada, tampoco salta el conjunto (el pivote que choca con el techo del hueco bajaba la cámara 0,3 m de golpe): respecto a
    // Vega, como mucho «acercaCam» m/s, salvo que eso la deje dentro de algo
    // (lo que gira la mirada no cuenta: la posición de antes se gira lo mismo; si se cabecea, no se limita)
    if ((j.agachaK || 0) > 0.5 && this.rAnt && Math.abs(cab - this.cabAnt) < 0.01) {
      const R = this.rAnt, dg = this.giro - this.giroAnt, cs = Math.cos(dg), sn = Math.sin(dg), r0 = R[0]; R[0] = r0 * cs - R[2] * sn; R[2] = r0 * sn + R[2] * cs;
      const mx = cx - x - R[0], my = cy - y - R[1], mz = cz - z - R[2], m = Math.hypot(mx, my, mz), tope = CFG.agacha.acercaCam * dt;
      if (m > tope) { const k = tope / m, qx = x + R[0] + mx * k, qy = y + R[1] + my * k, qz = z + R[2] + mz * k; if (Mundo.dentro(qx, qy - 0.15, qz, 0.15, 0.3, 0) < 0) { cx = qx; cy = qy; cz = qz; } }
    }
    // suelo: si sube de golpe (un pretil, un toldo), la cámara sube en 0,08 s; si se queda debajo más de 0,15 s, se pone encima
    // agua (H5.1): en cuanto Vera bucea (Nado.buceando: ya no asoma), la cámara va con ella, entre el fondo + 0,35 y el nivel − 0,35;
    // vuelve arriba cuando sube casi a la superficie (12 cm). Con la cámara fuera y Vera buceando, la superficie, opaca, la tapaba entera
    // (antes bajaba con la cabeza a nivel − 0,4: entre 25 y 75 cm de hondo no se veía). Cruza la superficie de un corte: nunca se queda
    // en la lámina (ni a ±0,35 de ella). Si el agua la aprieta (por arriba, la superficie; por abajo, el fondo), mira al mismo punto que
    // miraba, como contra el suelo: si no, al cruzar mirando abajo con el mando, la cámara bajaba 4 m sin cambiar de dirección y Vega se
    // quedaba fuera del cuadro, por encima (2026-12-20)
    const niv = CFG.mar.nivel;
    let suelo, aprieta = false;
    if (V) suelo = -1e9;
    else if (this.bajo) {
      suelo = Math.max(Mundo.fondo(cx, cz), Mundo.suelo(cx, cz, cy - 0.2, true)) + 0.35; this.sueloAnt = null; this.tBajo = 0;
      if (cy > niv - 0.35) { cy = niv - 0.35; aprieta = true; } if (cy < suelo) { cy = suelo; aprieta = true; }
    } else {
      // dentro de un interior fijo (H5.4 §1.1) el suelo no es el mar, salvo encima del agua de la capa
      const sueloR = Math.max(Mundo.suelo(cx, cz, cy - 0.2), Interiores.fijo && Mundo.agua(cx, cz) === null ? -1e9 : niv) + 0.35; suelo = sueloR;
      if (this.sueloAnt !== null && sueloR - this.sueloAnt > 1) suelo = tiende(this.sueloAnt, sueloR, 0.08, dt);
      if (cy < sueloR) { this.tBajo += dt; if (this.tBajo > 0.15 || antes) suelo = sueloR; } else this.tBajo = 0;
      this.sueloAnt = suelo; if (cy < suelo) cy = suelo;
    }
    // En la moto, al bajar de la orilla al mar, el canto tapaba a Vega. Mientras la cámara sigue sobre tierra y Vega va más abajo, se
    // queda a 3,4 m del suelo y mira al mismo punto
    let ve = 0;
    if (moto && !V && !this.bajo && !Interiores.fijo) { const h = Mundo.terreno(cx, cz), k = limita((h - y) / 1.2, 0, 1); if (k > 0) ve = Math.max(0, h + 3.4 - cy) * k; }
    this.alzaMoto = tiende(this.alzaMoto, ve, ve > this.alzaMoto ? .1 : .4, dt);
    if (this.alzaMoto > .01 && Mundo.dentro(cx, cy + this.alzaMoto - .15, cz, .15, .3, 0) < 0) { cy += this.alzaMoto; aprieta = true; }
    // y si con todo eso queda dentro de algo bajo (un pretil, un toldo), encima: dentro nunca (h1.py)
    const dentro = V ? -1 : Mundo.dentro(cx, cy - 0.05, cz, 0.05, 0.1, 0);
    if (dentro >= 0 && !Interiores.fijo && Mundo.y1[dentro] - cy < 3) { cy = Mundo.y1[dentro] + 0.1; this.sueloAnt = Math.max(this.sueloAnt, cy); }
    this.cerca = Math.hypot(cx - x, cy - cabeza, cz - z) < C.translucida;
    this.balanceo = tiende(this.balanceo, red ? 0 : limita((moto ? Moto.incl*.12 : j.modo === 'ola' ? Ola.giroLado : j.modo === 'aire' || j.modo === 'bruma' ? j.giroLado : 0) * 0.07, -1, 1) * C.balanceo * RAD, 0.18, dt);
    const fovQ = red ? C.fovQuieta : moto ? mezcla(C.fov,C.fovVel,limita(vel/CFG.moto.turbo,0,1)) : mezcla(C.fov, C.fovVel, tramo(vel, C.fovDe, C.fovA));
    this.fovJuego = tiende(this.fovJuego || fovQ, fovQ, C.fovSuave, dt);
    let fx = dx, fy = dy, fz = dz, fov = (kt && !red ? mezcla(this.fovJuego, this.vt.fov, kt) : this.fovJuego) + (red ? 0 : CC.fov * kc);
    // El remate estrecha el campo un instante sin mover la mirada ni tomar el control.
    if (!red && Defensa.cierre && !this.plano && !kt) fov -= 6 * Math.sin(PI * Defensa.cierre / CFG.estilo.cierre);
    if (cy === suelo && !this.bajo || aprieta) { const ax = ox + dx * 6 - cx, ay = oy + dy * 6 - cy, az = oz + dz * 6 - cz, m = Math.hypot(ax, ay, az); fx = ax / m; fy = ay / m; fz = az / m; }
    this.giroAnt = this.giro; this.cabAnt = cab;
    if (this.rAnt) { this.rAnt[0] = cx - x; this.rAnt[1] = cy - y; this.rAnt[2] = cz - z; } else this.rAnt = [cx - x, cy - y, cz - z];
    if (this.sacude > 0) { this.sacude -= dt; const k = this.fuerza * Math.max(0, this.sacude / C.sacudidaT), w = j.nPaso * 0.9; cy += Math.sin(w) * k; cx += Math.sin(w * 1.3) * k * 0.5; }
    // encuadres fijos, con mezcla suave
    if (this.plano) {
      this.mezclaPlano = haciaValor(this.mezclaPlano, this.destino, dt / this.dura);
      const P = this.plano, k = this.mezclaPlano * this.mezclaPlano * (3 - 2 * this.mezclaPlano);
      let gx = P.mx - P.x, gy = P.my - P.y, gz = P.mz - P.z; const m = Math.hypot(gx, gy, gz); gx /= m; gy /= m; gz /= m;
      cx = mezcla(cx, P.x, k); cy = mezcla(cy, P.y, k) + (P.arco || 0) * 4 * k * (1 - k); cz = mezcla(cz, P.z, k); fx = mezcla(fx, gx, k); fy = mezcla(fy, gy, k); fz = mezcla(fz, gz, k);
      const n = Math.hypot(fx, fy, fz) || 1; fx /= n; fy /= n; fz /= n; fov = mezcla(fov, P.fov, k);
      if (this.mezclaPlano === 0 && this.destino === 0) this.plano = null;
    }
    // Travelling lateral alrededor de la pareja. Prueba los dos lados de una esquina
    // y barre también el punto mezclado. La cámara habitual conserva su orientación.
    if (rem) {
      const t = rem.t, u = t / rem.fin, e = rem.e, aire = rem.posicion === 'aire';
      const k = suave(t,0,.19) * (1-suave(u,.64,1)), altura = aire ? 2.3 : rem.posicion === 'pared' ? 1.15 : .2;
      const d = (rem.arma === 'sargazo' || rem.arma === 'palamar' ? 4.3 : 3.65) + .4*e.C.radio;
      const ang = (rem.posicion === 'espalda' ? .68 : 1.1) + u*.52;
      const tx = mezcla(x,e.p.x,.48), ty = mezcla(y+.94,e.p.y+Enemigos.alto(e),.5), tz = mezcla(z,e.p.z,.48);
      let mejor = -1, ax = x, az = z, ay = ty+altura+.4*(1-u);
      ay = this.bajo ? Math.min(ay,niv-.4) : Math.max(ay,niv+.4);
      for (let i=0; i<2; i++) {
        const a = ang * rem.lado * (i ? -1 : 1);
        const xx = tx + d*(rem.fz*Math.sin(a)-rem.fx*Math.cos(a));
        const zz = tz - d*(rem.fx*Math.sin(a)+rem.fz*Math.cos(a));
        Mundo.barre(x,cabeza-r,z,xx-x,ay-cabeza,zz-z,r,r*2,_cc);
        if (_cc.t > mejor) { mejor = _cc.t; ax = xx; az = zz; }
        if (mejor > .8) break;
      }
      cx = mezcla(cx,ax,k); cy = mezcla(cy,ay,k); cz = mezcla(cz,az,k);
      Mundo.barre(x,cabeza-r,z,cx-x,cy-cabeza,cz-z,r,r*2,_cc);
      const libre = Math.max(0,_cc.t-.005);
      cx = mezcla(x,cx,libre); cy = mezcla(cabeza,cy,libre); cz = mezcla(z,cz,libre);
      const m = Math.hypot(tx-cx,ty-cy,tz-cz) || 1;
      fx = mezcla(fx,(tx-cx)/m,k); fy = mezcla(fy,(ty-cy)/m,k); fz = mezcla(fz,(tz-cz)/m,k);
      const norma = Math.hypot(fx,fy,fz) || 1;
      fx /= norma; fy /= norma; fz /= norma;
      fov = mezcla(fov, 56 - 6*suave(t,0,rem.contacto),k);
      this.cerca = Math.hypot(cx-x,cy-cabeza,cz-z) < C.translucida;
    }
    // interior fijo (H5.4 §1.1): como mucho a 3,8 m de la cabeza y dentro de la caja libre. La mirada no se rehace: rehecha hacia un
    // punto a 6 m de la cámara de antes, con la cámara acercada ese punto caía casi encima y la cámara se daba la vuelta (prueba del
    // 2026-12-21: en el Invernadero y la Nave, Vega fuera del cuadro en el 30-59 % de los fotogramas)
    if (Interiores.fijo) {
      const q = this._lim || (this._lim = { x: 0, y: 0, z: 0 }); q.x = cx; q.y = cy; q.z = cz; Interiores.limitaCamara(q, x, cabeza, z);
      cx = q.x; cy = q.y; cz = q.z;
    }
    // Al subir desde debajo de la calle o sacudirse puede entrar en una fachada alta.
    // Recorta desde la cabeza libre, también bajo un techo donde subir la sacaría de la sala.
    if ((!this.plano || Interiores.fijo) && Mundo.dentro(cx, cy - 0.05, cz, 0.05, 0.1, 0) >= 0) {
      Mundo.barre(x, cabeza - 0.05, z, cx - x, cy - cabeza, cz - z, 0.05, 0.1, _cc);
      const k = Math.max(0, _cc.t - 0.01);
      cx = mezcla(x, cx, k); cy = mezcla(cabeza, cy, k); cz = mezcla(z, cz, k);
      this.cerca = Math.hypot(cx - x, cy - cabeza, cz - z) < C.translucida;
    }
    // La caja se aplica ya en el primer fotograma. Solo la corrección de la mirada entra poco a poco.
    if (V) {
      const alto = cabeza - C.asiento * this.asiento, q = this._lim || (this._lim = {});
      q.x = cx; q.y = cy; q.z = cz;
      Estaciones.limitaVista(this, q, x, alto, z);
      cx = q.x; cy = q.y; cz = q.z;
      const k = this.kVagon * this.kVagon * (3 - 2 * this.kVagon);
      const d = Math.hypot(x - cx, alto - cy, z - cz);
      this.cerca = d < C.translucida;
      if (d > 0.01 && !this.plano && !fj) {
        const peso = 0.75 * k;
        fx = mezcla(fx, (x - cx) / d, peso); fy = mezcla(fy, (alto - cy) / d, peso); fz = mezcla(fz, (z - cz) / d, peso);
        const norma = Math.hypot(fx, fy, fz);
        if (norma > 0.001) { fx /= norma; fy /= norma; fz /= norma; }
        else { fx = dx; fy = dy; fz = dz; }
      }
    }
    this._guarda(j, cx, cy, cz, fx, fy, fz, fov);
  },
  _guarda(j, cx, cy, cz, fx, fy, fz, fov) {
    const C = CFG.camara, x = j.p.x, y = j.p.y, z = j.p.z;
    // red de seguridad, como Vera._sana: si algo deja de ser finito, la cámara vuelve detrás de Vera y se avisa una vez (malas)
    if (!Number.isFinite(cx + cy + cz + fx + fy + fz + fov + this.libre + this.dist + this.giro + this.cabeceo)) {
      if (!this.malas++) console.warn('Cámara: posición no finita; se recoloca');
      if (!Number.isFinite(this.giro)) this.giro = j.rumbo; this.fovJuego = 0; this.coloca(j, this.giro);
      cx = x - Math.sin(this.giro) * C.distancia; cy = y + C.altura + 1; cz = z + Math.cos(this.giro) * C.distancia; fx = Math.sin(this.giro); fy = 0; fz = -Math.cos(this.giro); fov = C.fov;
    }
    this.x = cx; this.y = cy; this.z = cz; this.fx = fx; this.fy = fy; this.fz = fz; this.fov = fov;
  },
};
