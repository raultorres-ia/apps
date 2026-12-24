// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · física de la ola. Una curva que sube siempre: ángulo += giro, velocidad += empuje − gravedad·sen − roce.
'use strict';
const Ola = {
  abierta: false, a: 0, v: 0, t: 0, sola: false, deSuelo: false, limite: 0, giroLado: 0, ultimaLimpia: false, fuerza: 1,

  puede(j) { return !Interiores.actual?.sinOla && (j.espuma >= 1 || j.gratis); },
  // Crestas del mar abierto tras M7. Las tres ondas de olas() junto a Vega, con el reloj de simulación.
  alturaMar(x,z,t) {
    const gr = .5+.5*Math.sin(z*.019+1.7*Math.sin(x*.011+t*.07)+x*.013)*Math.sin(z*.0083-x*.021+t*.11);
    const u = x+9*Math.sin(z*.027+t*.05)+5*Math.sin(z*.061+x*.017), w = z+7*Math.sin(x*.033-t*.04);
    const a = (-u+.22*w)*.1532/Math.hypot(1,.22)-t*1.226;
    const b = (-.8*u-.6*w)*.2732-t*1.637+1.3, c = (-.5*u+.86*w)*.5236/Math.hypot(.5,.86)-t*2.266+4;
    return .12*(1.45*(.18+.82*gr)*(Math.sin(a)+.22*Math.cos(2*a)-.1)+.6*Math.sin(b)+.3*Math.sin(c));
  },
  impulsaMoto(j, moto) {
    if (!this.puede(j)) return;
    if (!j.gratis) j.espuma--;
    moto.vel = Math.min(CFG.moto.turbo, Math.max(0,moto.vel)+CFG.moto.agua.impulso);
    j.v.y = Math.max(j.v.y, CFG.moto.agua.saltoOla);
    moto.aire = true;
    Eventos.emite('moto-ola', j);
  },
  abre(j, deSuelo = false) {
    const O = CFG.ola, vel = Math.hypot(j.v.x, j.v.y, j.v.z), h = Math.hypot(j.v.x, j.v.z);
    if (!j.gratis) j.espuma -= 1;
    this.abierta = true; this.t = 0; this.sola = false; this.deSuelo = deSuelo; this.giroLado = 0;
    this.v = deSuelo ? Math.max(O.sueloVel, h) : limita(vel, O.velMin, O.velMax);
    this.a = deSuelo ? 0.12 : Math.min(Math.atan2(j.v.y, Math.max(h, 0.01)), O.anguloEntradaMax * RAD);
    this.limite = (deSuelo ? O.sueloAngulo : O.anguloSuelta) * RAD;
    if (h > 3) j.rumbo = Math.atan2(j.v.x, -j.v.z); else j.rumbo = Camara.giro;
    j.modo = 'ola'; j.dobleSalto = false; j.margen = 0; j.tPulsado = 9;
    Eventos.emite('ola', j);
  },
  // un paso con la ola abierta. Mueve a Vera y decide si se suelta.
  paso(j, dt) {
    const O = CFG.ola;
    this.t += dt;
    if (Entrada.usa('salto') && (this.sola || Opciones.pulsacion) && this.t > 0.05) { this.suelta(j); return; }
    if (!Entrada.tiene('salto') && !this.sola && !Opciones.pulsacion && !j.ayudaGuion) {
      if (this.t < 0.2 && !this.deSuelo) this.sola = true;        // toque corto: la ola se completa sola
      else { this.suelta(j); return; }
    }
    // rumbo: hacia donde mira la cámara; A y D la abren hacia un lado
    const lado = Entrada.lado();
    const antes = j.rumbo;
    j.rumbo = haciaAngulo(j.rumbo, (j.guia === null ? Camara.giro : j.guia) + lado * 0.95, O.rumbo * RAD * dt);
    this.giroLado = tiende(this.giroLado, anguloCorto(j.rumbo - antes) / dt, 0.1, dt);

    let giro = this.deSuelo ? O.sueloGiro : O.giroVertical + O.giroExtra * Math.max(0, -this.a - 0.25);
    // el suelo de delante aplana la curva
    const ca = Math.cos(this.a), dxh = Math.sin(j.rumbo) * ca, dzh = -Math.cos(j.rumbo) * ca;
    const m = Math.min(0.12, O.mira) * this.v;
    const bajo = Math.max(Mundo.alturaBajo(j.p.x, j.p.z, j.p.y), Mundo.alturaBajo(j.p.x + dxh * m, j.p.z + dzh * m, j.p.y));
    const hueco = j.p.y - bajo - O.despejeSuelo;
    if (this.a < 0) {
      const baja = this.v / giro * (1 - ca);
      if (baja > hueco) giro = Math.min(24, this.v * (1 - ca) / Math.max(hueco, 0.15));
    }
    this.a += giro * dt;
    if (hueco < 0) { this.a = Math.max(this.a, Math.min(0.5, -hueco * 0.6)); }
    const s = Math.sin(this.a);
    if (j.nPaso % 12 === 0 || this.t <= dt) this.fuerza = 1 - suave(j.p.y - Mundo.alturaBajo(j.p.x, j.p.z, j.p.y), O.alturaPlena, O.alturaNada);
    this.v += ((this.deSuelo ? 26 : O.empuje * (0.15 + 0.85 * this.fuerza)) - O.gravedad * s - O.rozamiento * this.v * this.v) * dt;
    if (this.v < O.velEntrada && this.t < O.tEntrada * 2) this.v += (O.velEntrada - this.v) * Math.min(1, dt / O.tEntrada * 2);
    this.v = limita(this.v, O.velMin, O.velMax);
    const c = Math.cos(this.a);
    j.v.x = Math.sin(j.rumbo) * c * this.v; j.v.z = -Math.cos(j.rumbo) * c * this.v; j.v.y = s * this.v;
    const q = j.mueve(dt);
    if (q.pared && j.entraPared(q.nx, q.nz, q.vx, q.vy, q.vz)) { this.cierra(j); return; }
    if (q.techo) { this.cierra(j); j.modo = 'aire'; j.v.y = Math.min(j.v.y, -2); return; }
    if (q.suelo) this.a = Math.max(this.a, 0.06);
    if (this.a >= this.limite || (this.sola && this.a > 40 * RAD)) this.suelta(j);
  },
  cierra(j) { this.abierta = false; j.tOla = 0; Eventos.emite('olaCierra', j); },
  limpia() { const g = this.a * GRA, O = CFG.ola, ay = Opciones.ayudaOla; return !this.deSuelo && !this.sola && g >= (ay ? O.ayudaMin : O.limpiaMin) && g <= (ay ? O.ayudaMax : O.limpiaMax); },
  suelta(j) {
    const O = CFG.ola, limpia = this.limpia() && this.a < this.limite;
    this.ultimaLimpia = limpia;
    if (limpia) {
      const k = Math.min(O.velMax, this.v + O.premio) / Math.max(this.v, 1);
      j.v.x *= k; j.v.y *= k; j.v.z *= k;
      j.espuma = Math.min(j.espumaMax, j.espuma + (this.fuerza > 0.4 ? O.devuelveEspuma : 0));
      j.daMarea(O.premioMarea); j.sumaRacha('limpia');
      Eventos.emite('limpia', j);
    }
    j.modo = 'aire'; j.tAire = 0;
    if (this.a > 0.2 && !Guion.fase) Combate.salidaOla(j);
    Eventos.emite('olaSuelta', j, limpia);
    this.cierra(j);
  },
};
