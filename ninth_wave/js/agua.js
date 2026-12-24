// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · agua (H5.1, docs/DISENO-H5-1.md §0): nadar, bucear, zambullirse, auparse por un muelle y salir de un salto de delfín.
// Modos de Jugador: «nado» (en superficie o buceando) y «aupa» (0,45 s con guion). La caja de choque sigue de pie: solo cambia el dibujo.
// El agua es suelo por defecto (Mundo.terreno da el nivel): solo Jugador mira el fondo, y solo con los pies bajo el agua.
'use strict';
const _ab = { t: 1, nx: 0, ny: 0, nz: 0, id: -1, movil: null }, _ad = { x: 0, z: 0, m: 1 };

const Nado = {
  // Solo los planos dirigidos y el prólogo conservan su trayectoria sobre el agua.
  firme() { return !!(Juego.escena || Vera.forzada); },       // el comienzo ya no: desde la v20261223o se juega, y el mar es agua
  reinicia(j) { j.tBuceo = j.tAupa = 0; j.zamb = j.delfin = j.sale = j.gFondo = j.yaBucea = false; j.aupa = null; },
  sup() { return CFG.mar.nivel + CFG.nado.pies; },                 // pies nadando en superficie
  enAgua(j) { return j.modo === 'nado' || j.modo === 'aupa'; },
  // pies bajo el agua (para Mundo.suelo con «hondo»)
  // (al salir de un salto o un delfín, hasta que los pies pasan del nivel: si no, el agua la «atrapa» a 5 cm de la superficie)
  hondo(j) { const p = j.p; return j.modo === 'nado' || j.modo === 'aupa' || (p.y < CFG.mar.nivel - 0.05 || j.sale && p.y < CFG.mar.nivel + 0.01) && Mundo.agua(p.x, p.z) !== null; },
  buceando(j) { return j.modo === 'nado' && j.p.y < this.sup() - 0.25; },
  profundidad(j) { const p = j.p; return Mundo.agua(p.x, p.z) === null ? 0 : Math.max(0, CFG.mar.nivel - p.y); },
  lugar(j) {
    const p = j.p; if (Mundo.agua(p.x, p.z) === null) return 'tierra';
    if (Math.abs(p.x - 430) < 20 && p.z > 513 && p.z < 575) return 'darsena';
    return p.x > 424 && p.x < 436 && Math.abs(p.z) < 515 ? 'canal' : 'mar';
  },

  entra(j, vy) {
    j.modo = 'nado'; j.dobleSalto = false; j.sobre = null; j.agua = false; j.margen = 0; j.sale = false; j.delfin = false; j.espuma = j.espumaMax; j.v.y = vy; j.tAire = 0;
    if (Ola.abierta) Ola.cierra(j);
    Eventos.emite('nado', j);
  },

  // Un talud bajo sigue siendo tierra. En el agua libre no hay un paso de carrera ni margen de salto.
  superficie(p) { return p.y <= CFG.mar.nivel + .01 && Mundo.agua(p.x, p.z) !== null; },
  vigila(j) {
    const niv = CFG.mar.nivel, p = j.p;
    if (j.sale && p.y > niv) j.sale = false;
    if (j.modo === 'suelo' && !j.sobre && this.superficie(p) && !this.firme()) {
      this.entra(j, Entrada.tiene('picado') ? -2.5 : -1); return;
    }
    // lo que acaba bajo el agua (golpe, esquiva, remolino, una caída que se ha colado) vuelve a nadar; al salir de un salto, solo al volver a caer
    if ((j.modo === 'aire' || j.modo === 'bruma' || j.modo === 'suelo') && p.y < niv - 0.3 && (!j.sale || j.v.y <= 0) && Mundo.agua(p.x, p.z) !== null) { if (j.modo === 'bruma') Eventos.emite('brumaFin', j); this.entra(j, j.v.y); }
  },

  // desde el aire, a punto de tocar el agua: zambullida (rápido o en picado) o entrada tranquila (despacio). Devuelve true si entra
  cae(j, dt, pica) {
    const N = CFG.nado, Z = N.zambullida, niv = CFG.mar.nivel, p = j.p, v = j.v;
    if (v.y >= 0 || p.y < niv - 0.05 || p.y + v.y * dt > niv || this.firme()) return false;
    const x = p.x + v.x * dt, z = p.z + v.z * dt; if (Mundo.agua(x, z) === null || Mundo.alturaBajo(x, z, p.y) > niv + 0.01) return false;
    // Antes del chapuzón todavía puede interponerse la cubierta de una barca o el canto del muelle.
    if (Mundo.barre(p.x,p.y,p.z,v.x*dt,v.y*dt,v.z*dt,CFG.cuerpo.radio,j.alto,_ab)) return false;
    if (v.y < -Z.vMin || pica) {
      const prof = Math.max(0.6, Math.min(Z.max, -v.y * Z.porV, niv - Mundo.fondo(x, z) - Z.margen));
      p.x = x; p.z = z; p.y = niv - 0.02; const g = -v.y; v.x *= Z.h; v.z *= Z.h;
      this.entra(j, -Math.sqrt(2 * Z.freno * prof)); j.zamb = true; j.profZ = prof;
      Eventos.emite('zambullida', j, g); return true;
    }
    p.x = x; p.z = z; p.y = niv - 0.02; const g = -v.y; this.entra(j, Math.max(v.y, -5)); Eventos.emite('chapuzon', j, g); return true;
  },

  // ---- nadar
  paso(j, dt) {
    const N = CFG.nado, niv = CFG.mar.nivel, p = j.p, v = j.v, d = _ad, sup = this.sup();
    j.espuma = j.espumaMax; j.tSuelo = 0; j.tAire = 0; j.sobre = null; j.agua = false; j.giroLado = 0;
    if (Mundo.agua(p.x, p.z) === null) { j.modo = 'aire'; j.tAire = 0.1; j.sale = true; return; }          // empujada a tierra: cae y aterriza
    const bajo = p.y < sup - 0.25; j.tBuceo = bajo ? j.tBuceo + dt : 0;
    if (p.y < sup - 1) { if (!j.yaBucea) { j.yaBucea = true; Eventos.emite('bucea', j); } } else if (p.y > sup - 0.3) j.yaBucea = false;   // (para la ayuda)
    if (bajo) j.daMarea(N.marea * dt);
    const pide = j.deseo(d) || j._guiada(d);
    // salir: aupa por un borde (con Espacio, o sola contra una orilla con cuesta) o salto desde la superficie si hay sitio encima
    if (!j.zamb && p.y > sup - 0.6) {
      if (Entrada.tiene('salto') && this._aupa(j, d, pide)) return;
      if (pide && this._sale(j, d)) return;
      if (j.tPulsado < CFG.suelo.anticipo && p.y > sup - 0.3 && this._cabe(j, 2.9)) { j.salta(N.salto, false); j.sale = true; Eventos.emite('saleAgua', j, 0); return; }
    }
    // hacia dónde: bajo el agua, hacia delante sigue a la cámara pasada la zona muerta (en la superficie, solo hacia abajo)
    const B = bajo || j.delfin ? N.buceo : N.sup;
    const aleta = B === N.buceo && Guardado.tiene('aleta') ? CFG.habilidades.buceo : 1;
    let freno = 1;
    if (Misiones.id === 'e4' && Misiones.fase === 1) for (const e of Enemigos.lista) if (e.vivo && e.local && e.pegada) freno -= 0.15;
    const remo = Armas.de(0) === 'palamar' || Armas.de(1) === 'palamar' ? CFG.armas.palamar.propio.remo : 1;
    const vmax = remo * freno * aleta * (Entrada.tiene('esprint') ? B.esprint : B.vel) * (pide ? d.m : 0);
    let cab = 0;
    if (pide) {
      const c = Camara.cabeceo * GRA, zm = N.buceo.zonaMuerta, f = Math.max(0, d.x * Math.sin(Camara.giro) - d.z * Math.cos(Camara.giro));
      cab = Math.abs(c) > zm ? (c - Math.sign(c) * zm) * 90 / (90 - zm) * RAD * f : 0; if (!bajo && !j.delfin && cab > 0) cab = 0;
    }
    const hv = vmax * Math.cos(cab); let vyD = vmax * Math.sin(cab);
    if (Entrada.tiene('picado') || j.picadoGuion) vyD = Math.min(vyD, -N.buceo.baja * aleta);
    else if (Entrada.tiene('salto') && bajo) vyD = Math.max(vyD, N.buceo.sube * aleta);
    else if (!pide && bajo) vyD = N.buceo.flota;
    // acelera hacia la velocidad pedida; si viene más rápida (zambullida, delfín, esquiva), el agua la frena. Buceando, en 3D (si no,
    // la vertical llegaba tarde y el delfín salía casi plano)
    const h = j.velH(), tx = pide ? d.x * hv : 0, tz = pide ? d.z * hv : 0, en3 = (bajo || j.delfin) && !j.zamb, ax = tx - v.x, ay = en3 ? vyD - v.y : 0, az = tz - v.z, m = Math.hypot(ax, ay, az);
    const ac = (j.vel() > vmax + 0.5 ? 12 : pide ? N.sup.acel * (bajo ? 1.5 : 1) : N.sup.freno) * dt, k = m > ac ? ac / m : 1; v.x += ax * k; v.z += az * k;
    if (en3 && (pide || Math.abs(ay) > 0.01)) v.y += (pide ? ay * k : haciaValor(v.y, vyD, 10 * dt) - v.y);
    // vertical
    if (j.zamb) { v.y = Math.min(0, v.y + N.zambullida.freno * dt); if (v.y >= 0) j.zamb = false; }
    else {
      if (!en3) v.y = haciaValor(v.y, vyD, (v.y > vyD + 4 || v.y < vyD - 4 ? 16 : 10) * dt);
      // delfín: sube deprisa y empinada hacia la superficie
      if (!j.delfin && v.y > 0 && p.y < sup && p.y + v.y * 0.15 > sup - 0.25 && j.vel() >= N.delfin.vMin - 1e-6 && Math.atan2(v.y, j.velH()) > N.delfin.angulo * RAD) j.delfin = true;
      if (j.delfin && (v.y <= 0.5 || Entrada.tiene('picado'))) j.delfin = false;
      if (!j.delfin && p.y > sup - 0.25 && vyD >= 0) v.y = limita((sup - p.y) / 0.15, -4, 4);   // en la superficie, flota
    }
    if (h > 0.5) j.rumbo = haciaAngulo(j.rumbo, Math.atan2(v.x, -v.z), N.sup.giro * RAD * dt * (bajo ? 1.6 : 1));
    // La corriente transporta incluso a quien flota quieta. Se barre con el cuerpo
    // para no atravesar pilares y después se recupera la velocidad de nado.
    const corriente = Math.abs(p.x - 430) < 5.5 && Math.abs(p.z) < 515 && Guardado.partida.encargos.includes('e4') ? 1.6 : 0;
    v.z += corriente;
    this._escalon(j, dt);
    const q = j.mueve(dt);
    if (!q.pared) v.z -= corriente;
    if (q.suelo && v.y < 0) v.y = 0;
    if (j.delfin && p.y + 0.95 >= niv) this._salta(j);
  },
  // el delfín sale del agua si cabe de pie (bajo un puente sigue nadando)
  _salta(j) {
    const D = CFG.nado.delfin, v = j.v; j.delfin = false;
    if (!this._cabe(j, 1.2)) { v.y = 0; return; }
    const s = j.vel(), k = (Math.min(D.tope, s * D.mult) + (Guardado.tiene('aleta') ? CFG.habilidades.delfin : 0)) / Math.max(s, 1e-3); v.x *= k; v.y *= k; v.z *= k;
    j.modo = 'aire'; j.tAire = 0; j.tSalto = 9; j.sale = true; j.tOla = 9; j.sumaRacha('delfin');
    Eventos.emite('delfin', j); Eventos.emite('saleAgua', j, 1);
    if (Entrada.tiene('salto') && Ola.puede(j)) { j.tPulsado = 9; Ola.abre(j); }
    // El nado ya llena la Espuma. Abre primero la ola para que el salto pueda devolver su carga.
    if (Guardado.tiene('delfin') && j.espuma < j.espumaMax) {
      j.espuma = Math.min(j.espumaMax, j.espuma + 1); Eventos.emite('recarga', j);
    }
  },
  // ¿hay un muelle donde auparse a menos de «d» metros? (para la ayuda; cuatro rumbos)
  cercaMuelle(j, d) {
    const p = j.p, n = CFG.mar.nivel, A = CFG.nado.aupa;
    for (let i = 0; i < 4; i++) { const x = p.x + Math.sin(i * PI / 2) * d, z = p.z - Math.cos(i * PI / 2) * d, a = Mundo.alturaBajo(x, z, n + A.max + 0.4) - n; if (a >= A.min && a <= A.max) return true; }
    return false;
  },
  // ¿hay sitio para subir «alto» metros desde donde está?
  _cabe(j, alto) { const p = j.p; return !Mundo.barre(p.x, p.y, p.z, 0, alto, 0, CFG.cuerpo.radio, CFG.cuerpo.alto, _ab, true); },
  // fondo que sube de golpe delante: hace de pared (si no, Mundo.suelo la subiría de un salto). Deja pasar por un eje si el otro choca
  _escalon(j, dt) {
    const p = j.p, v = j.v, P = CFG.nado.pared, alto = (x, z) => Mundo.suelo(x, z, p.y, true) > p.y + P;
    if (!v.x && !v.z || !alto(p.x + v.x * dt, p.z + v.z * dt)) return;
    const bx = alto(p.x + v.x * dt, p.z), bz = alto(p.x, p.z + v.z * dt);
    if (bx) v.x = 0; if (bz) v.z = 0; if (!bx && !bz) { v.x = 0; v.z = 0; }
  },

  // salir andando: delante hay tierra (playa o talud, no un muro) a menos de nivel + 0,6
  _sale(j, d) {
    const p = j.p, x = p.x + d.x * 0.8, z = p.z + d.z * 0.8, niv = CFG.mar.nivel; if (Mundo.agua(x, z) !== null) return false;
    const t = Mundo.terreno(x, z), y = Mundo.alturaBajo(x, z, niv + 1); if (y > t + 0.01 || t > niv + 0.6) return false;
    if (Mundo.dentro(x, t + 0.02, z, CFG.cuerpo.radio, CFG.cuerpo.alto) >= 0) return false;
    j.desfase += p.y - t; p.x = x; p.z = z; p.y = t + 0.001; j.modo = 'suelo'; j.tSuelo = 0; j.agua = false; j.sobre = null; j.v.y = 0; j.delfin = j.zamb = false;
    Eventos.emite('saleAgua', j, 3); return true;
  },
  // ---- auparse: un borde de 0,3 a 2,6 m sobre el agua, delante o en 12 rumbos, con sitio para subir y para pasar encima
  _aupa(j, d, pide) {
    const A = CFG.nado.aupa, niv = CFG.mar.nivel, p = j.p, R = CFG.cuerpo.radio, H = CFG.cuerpo.alto, g0 = pide ? Math.atan2(d.x, -d.z) : j.rumbo;
    for (let i = 0; i <= A.rumbos; i++) {
      const g = g0 + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * TAU / A.rumbos, x = p.x + Math.sin(g) * A.alcance, z = p.z - Math.cos(g) * A.alcance;
      let y = Mundo.alturaBajo(x, z, niv + A.max + 0.4), barca = null;
      for (const m of Vida.barcas) {
        const dx = x - m.x, dz = z - m.z;
        if (Math.abs(dx * m.c + dz * m.s) < m.hx && Math.abs(dz * m.c - dx * m.s) < m.hz &&
            m.y + m.alto > y && Mundo.moviles.includes(m)) { y = m.y + m.alto; barca = m; break; }
      }
      const a = y - niv;
      if (a < A.min || a > A.max) continue;
      const Y = y + 0.02;
      if (Mundo.dentro(x, Y, z, R, H) >= 0 || Mundo.barre(p.x, p.y, p.z, 0, Y - p.y, 0, R, H, _ab, true) || Mundo.barre(p.x, Y, p.z, x - p.x, 0, z - p.z, R, H, _ab, true)) continue;
      j.modo = 'aupa'; j.tAupa = 0; j.aupa = { barca, x0: p.x, y0: p.y, z0: p.z, x1: x, y1: Y, z1: z }; j.v.x = j.v.y = j.v.z = 0; j.rumbo = g; j.delfin = j.zamb = false;
      Eventos.emite('aupa', j); return true;
    }
    return false;
  },
  pasoAupa(j, dt) {
    const a = j.aupa, T = CFG.nado.aupa.t, p = j.p, v = j.v; j.tAupa += dt;
    if (a.barca) {
      const m = a.barca;
      a.x1 += m.x - m.xa; a.z1 += m.z - m.za;
      if (Mundo.dentro(a.x1, a.y1, a.z1, CFG.cuerpo.radio, CFG.cuerpo.alto) >= 0) {
        j.aupa = null; j.modo = 'nado'; v.x = v.y = v.z = 0; return;
      }
    }
    const t = j.tAupa, u1 = suave(t, 0, T * 0.55), u2 = suave(t, T * 0.55, T), x = mezcla(a.x0, a.x1, u2), y = mezcla(a.y0, a.y1, u1), z = mezcla(a.z0, a.z1, u2);
    v.x = (x - p.x) / dt; v.y = (y - p.y) / dt; v.z = (z - p.z) / dt; p.x = x; p.y = y; p.z = z;
    if (t >= T - 1e-9) {
      const g = j.rumbo; v.x = Math.sin(g) * 2; v.z = -Math.cos(g) * 2; v.y = 0; j.modo = 'suelo'; j.tSuelo = 0; j.agua = false; j.sobre = a.barca; j.aupa = null; j.espuma = j.espumaMax;
      Eventos.emite('aupaFin', j);
    }
  },

  // ---- poderes en el agua (GDD-H5 §1.3)
  // Géiser: a 3 m o más de profundidad, géiser de fondo (40 m/s y una onda al salir)
  geiser(j) { if (j.modo !== 'nado') return 0; j.sale = true; j.modo = 'aire'; if (CFG.mar.nivel - j.p.y - 0.95 >= CFG.nado.geiserHondo) { j.gFondo = true; return CFG.nado.geiser; } return 0; },
  // al cruzar la superficie con el géiser de fondo
  onda(j) {
    if (!j.gFondo || j.p.y < CFG.mar.nivel - 0.95) return; j.gFondo = false; const N = CFG.nado;
    const n = Enemigos.onda(j.p.x, CFG.mar.nivel + 0.5, j.p.z, N.geiserRadio, N.geiserDano, 12, { agua: true }); if (n) j.daMarea(4 * n);
    Eventos.emite('ondazo', j, N.geiserRadio, n); Eventos.emite('saleAgua', j, 2);
  },
};

// ---- lo que se ve y se oye bajo el agua (§4 y §5 del diseño). Solo dibujo y sonido: nada de esto toca la simulación
const _tinte = new THREE.Color(), _luz = new THREE.Color();
const AguaVista = {
  k: 0, bajo: false, tAviso: 9, avisoPend: null, tBurbuja: 0, tBrazada: 0,
  empieza() {
    _tinte.set(CFG.nado.tinte).convertSRGBToLinear();
    const j = Jugador, cu = Eventos.cuando.bind(Eventos), E = () => Efectos, S = () => Sonido;
    const espuma = (x, y, z, n, f) => { const r = E().r; for (let i = 0; i < n; i++) { const a = r() * TAU, v = f * (0.3 + r() * 0.7); E().pon(x + Math.cos(a) * 0.4, y + 0.05, z + Math.sin(a) * 0.4, Math.cos(a) * v * 0.6, 2 + r() * f * 0.6, Math.sin(a) * v * 0.6, 0.03 + r() * 0.05, 0.4 + r() * 0.5, 0, 1, 12, 1); } };
    this.burbujas = (x, y, z, n) => { const r = E().r; for (let i = 0; i < n; i++) E().pon(x + (r() - 0.5) * 0.5, y + r() * 0.4, z + (r() - 0.5) * 0.5, (r() - 0.5) * 0.6, 0.8 + r() * 1.2, (r() - 0.5) * 0.6, 0.02 + r() * 0.03, 0.8 + r() * 0.8, 0, 0.6, -3, 1.5); };
    cu('moto-agua', (p,entra) => {
      espuma(p.x,CFG.mar.nivel,p.z,Opciones.movimientoReducido ? 14 : 54,entra ? 6 : 3);
      S().metal(entra ? 460 : 720,.18,.21); S().golpe(.4,1800,360,.32,'lowpass');
    });
    // la Galerna aparece al llamarla: un golpe de espuma en el suelo y el sonido del metal
    cu('llamaMoto', p => { espuma(p.x,p.y,p.z,Opciones.movimientoReducido ? 12 : 48,4); S().golpe(.3,500,2200,.26,'bandpass'); S().metal(560,.14,.18); });
    cu('moto-ola', q => {
      const p = q.p;
      espuma(p.x,CFG.mar.nivel,p.z,Opciones.movimientoReducido ? 18 : 70,7);
      E().anillo(p.x,CFG.mar.nivel+.08,p.z,0,1,0,.6,3,.46,3);
      S().golpe(.38,510,2400,.36,'bandpass');
    });
    cu('zambullida', (q, g) => { const p = j.p, n = CFG.mar.nivel; E().anillo(p.x, n + 0.05, p.z, 0, 1, 0, 0.5, 3 + g * 0.08, 0.5, 0); espuma(p.x, n, p.z, 40 + g, 4 + g * 0.12); this.burbujas(p.x, p.y + 1, p.z, 30); S().golpe(0.7, 900, 140, 0.55, 'lowpass'); S().tono(70, 32, 0.5, 0.45); });
    cu('chapuzon', (q, g) => { const p = j.p; espuma(p.x, CFG.mar.nivel, p.z, 14 + g * 2, 2.5 + g * 0.2); S().golpe(0.35, 1400, 300, 0.25 + Math.min(0.2, g * 0.02), 'lowpass'); });
    cu('nado', () => { if (j.tSuelo === 0 && j.velH() < 9) S().golpe(0.3, 1100, 300, 0.16, 'lowpass'); });
    cu('saleAgua', () => { const p = j.p; espuma(p.x, CFG.mar.nivel, p.z, 24, 3.5); S().golpe(0.3, 600, 2200, 0.2, 'bandpass'); });
    cu('aupa', () => S().golpe(0.25, 500, 1400, 0.18, 'bandpass'));
    cu('aupaFin', () => { const p = j.p; S().golpe(0.1, 900, 300, 0.12, 'lowpass'); espuma(p.x, CFG.mar.nivel, p.z, 8, 1.5); });
    // el delfín suena como una ola limpia (sin emitir «limpia»: esa la cuentan las lecciones, el mando y el giro de Vera)
    cu('delfin', () => { const W = Vera.W; S().nota(Math.min(S().escala.length - 1, Math.max(0, j.racha - 1) % 11), 0.22); E().anillo(W.x, CFG.mar.nivel + 0.1, W.z, j.v.x, j.v.y, j.v.z, 0.8, 4.6, 0.4, 1); espuma(W.x, CFG.mar.nivel, W.z, 40, 5); });
  },
  cuadro(dt) {
    const C = Camara, b = C.bajo, j = Jugador;
    this.k = dt > 0 ? haciaValor(this.k, b ? 1 : 0, dt / 0.15) : b ? 1 : 0;
    U.uAgua.value = this.k;
    // movimiento reducido: el agua no se mueve (sin burbujas ni brillo, y la superficie vista desde abajo quieta). No toca el ajuste guardado
    const quieto = Opciones.movimientoReducido, brillo = this.brillo = Opciones.aguaBrillo && !quieto; U.uQuieto.value = quieto ? 1 : 0;
    const canal = Mundo.aguas.some(r => C.x >= r.x0 && C.x <= r.x1 && C.z >= r.z0 && C.z <= r.z1), vis = Misiones.id === 'e4' && Misiones.fase === 1 ? 8 : canal ? CFG.nado.visCanal : CFG.nado.visMar;
    this.vis = vis; U.uAguaD.value = 3 / vis;
    if (this.k > 0) {
      // color: el tinte, con la luz del cielo (de noche, casi negro) y más oscuro cuanto más hondo; con textos al 150 %, un poco más oscuro (se lee mejor el HUD)
      const a = U.uAmbC.value, s = U.uSolColor.value, l = (x) => 0.2126 * x.r + 0.7152 * x.g + 0.0722 * x.b, dia = limita((l(a) + l(s) * 0.5) * 1.6, 0.08, 1.15);
      if (Neon.activo) { this.luz = Math.max(dia, 0.5); }   // con la ciudad de neón, de noche el agua recibe su luz
      const hondo = Math.exp(-Math.max(0, CFG.mar.nivel - C.y) * 0.06), m = Opciones.texto >= 150 ? 0.8 : 1;
      U.uAguaColor.value.copy(_tinte).multiplyScalar((Neon.activo ? this.luz : dia) * hondo * m); U.uCaust.value = brillo ? limita(Neon.activo ? this.luz : dia, 0, 1) : 0;
    }
    if (b !== this.bajo) {
      this.bajo = b; document.documentElement.classList.toggle('bajo-agua', b); this.avisoPend = b ? 'Bajo el agua' : 'Fuera del agua';
      if (Sonido.listo) { const t = Sonido.c.currentTime; Sonido.filtroAgua.frequency.setTargetAtTime(b ? 600 : Defensa.bala ? 1100 : 20000, t, 0.05); Sonido.musAgua.gain.setTargetAtTime(b ? 0.6 : Defensa.bala ? 0.7 : 1, t, 0.05); }
    }
    // el aviso para el lector de pantalla, como mucho uno cada 3 s (y siempre el último)
    this.tAviso += dt; if (this.avisoPend && this.tAviso >= 3) { const e = document.getElementById('aviso-agua'); if (e) e.textContent = this.avisoPend; this.avisoPend = null; this.tAviso = 0; }
    // burbujas y brazadas
    if (dt > 0 && Juego.estado === 'jugando' && j.modo === 'nado') {
      const ag = Nado.buceando(j), W = Vera.W;
      if (ag && brillo) { this.tBurbuja -= dt; if (this.tBurbuja <= 0) { this.tBurbuja = 0.12 + 0.3 / (1 + j.vel()); this.burbujas(W.x, W.y + 1.2, W.z, 2); } }
      if (!ag && j.velH() > 1) { this.tBrazada -= dt * (1.1 + 0.25 * j.velH()); if (this.tBrazada <= 0) { this.tBrazada = 0.5; Sonido.golpe(0.16, 1600, 700, 0.07, 'bandpass'); } }
      else if (ag && j.vel() > 2) { this.tBrazada -= dt; if (this.tBrazada <= 0) { this.tBrazada = 1.2; Sonido.golpe(0.5, 300, 140, 0.06, 'lowpass'); } }
    }
  },
  reinicia() { this.k = 0; this.bajo = false; this.avisoPend = null; this.tAviso = 9; document.documentElement.classList.remove('bajo-agua'); U.uAgua.value = 0; },
};
