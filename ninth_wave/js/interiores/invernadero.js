// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// E2. Las Cizallas se turnan para ir al bancal. Las demás combaten como en la calle.
'use strict';
const Invernadero = {
  id: 'invernadero', nombre: 'Invernadero de las Mareas', tipo: 'fijo', icono: 'hoja',
  puerta: { x: 36.26, y: 30.054, z: 569.2, rumbo: 0, ancho: 3.2, alto: 4.2, modo: 'anda' },
  entrada: { x: 0, y: 0.05, z: 10, rumbo: 0 }, salida: { x: 0, y: 0, z: 14.8, ancho: 3.2, alto: 4.2 },
  libre: { x0: -20, y0: -6, z0: -15, x1: 20, y1: 16, z1: 15 },
  sinOla: true, sinBruma: true, abre: p => p.hechas.includes('m3'), progreso: p => p.encargos.includes('e2') ? '✓' : '',
  luz: p => Math.abs(p.x) < 12 ? 0.85 : 0.5,
  luzPrincipal: { dir: [-0.5, 1, 0.3], color: '#fff5c3', ambiente: '#7fa899', niebla: ['#185458', 56] },
  monta(K) {
    const c = SalasH56.caja;
    for (const x of [-10, 10]) K.luz(x, 10, 0, '#faffc4', 22, 1.4);
    SalasH56.recinto(K, 20, 15, 16, '#6daba8', '#245e60', -6);
    // banco de trabajo del jardinero contra la pared del fondo (v20261223z10), sin choque
    { const M = SalasH56.M, c = SalasH56.caja;
      for (const x of [-12, -4, 4, 12]) { M.mesa(K, x, 0, -14.1, 2.6, 0.9); for (let i = 0; i < 4; i++) M.maceta(K, x - 0.9 + i * 0.6, 0.89, -14.1, 0.2 + (i % 2) * 0.05, ['#4f9a54', '#6fb35a', '#3f8a62', '#8cc46a'][(i + Math.round(x)) & 3]); }
      for (const x of [-8, 0, 8]) M.estante(K, x, 0, -14.6, 2.2, 0, ['#b8643c', '#4f9a54', '#e3c08a', '#6fb35a']);
      for (const x of [-16, 16]) { M.barril(K, x, 0, -13.6, 0.4, 1); M.saco(K, x * 0.93, 0, -13.2, '#8b7355'); M.cajon(K, x * 0.86, 0, -14.2, 0.7); }
      for (const x of [-12, -4, 4, 12]) { c(K, x, 5.2, -13.9, 0.03, 3.2, 0.03, '#2b3a3a', -1); c(K, x, 5.0, -13.9, 0.7, 0.14, 0.3, '#ffe6b0', -1, EST.LUZ, 1.5); }
    }
    c(K, 0, -6, 0, 24, 6, 30, '#c2b899', 0, EST.ACERA);
    for (const s of [-1, 1]) {
      K.agua(s*16-3, -12, s*16+3, 12, -6, {});
      c(K, s*12.5, -6, 0, 1, 6, 30, '#477965', 0);
      c(K, s*19.5, -6, 0, 1, 6, 30, '#477965', 0);
      for (const z of [-13.5, 13.5]) c(K, s*16, -6, z, 6, 6, 3, '#477965', 0);
      for (let z = -12; z <= 12; z += 4) {
        c(K, s*19.75, 0, z, 0.4, 16, 0.4, '#24473d', 1);
        c(K, s*10, 15.4, z, 20, 0.6, 0.4, '#294b4a', 1);
        for (let k = 0; k < 5; k++) c(K, s*(18.8-k*0.52), 12-k*0.7, z, 2.4, 2+k%3, 1.1,
          ['#3e7950','#699e52','#9cba50'][k%3], -1, EST.PLANTA, 0, k);
      }
    }
    K.perla(0, -16, -4.7, -7);
    this.cortes = 0; this.activa = !Guardado.partida.encargos.includes('e2');
    if (this.activa) {
      this.arranca(K);
      Eventos.emite('radio', 'tano', 'Para Calma, un tomate sin etiqueta es contrabando. Hay tres Cizallas: si cortan seis plantas, adiós cosecha.');
    } else SalasH56.objetivo('Invernadero de las Mareas · Explora las acequias');
  },
  arranca(K) {
    this.cortes = 0; this.espera = CFG.h56.respiro; this.tijera = null;
    for (const x of [-7, 0, 7]) {
      const z = x ? -3 : -9, op = { zona: 40, jardin: true };
      if (K) K.maquina('cizalla', x, 0, z, op); else Enemigos.nuevo('cizalla', x, 0, z, op);
    }
    this.indica();
  },
  indica() {
    SalasH56.objetivo('E2 · Cizallas ' + Enemigos.vivos() + ' · Plantas cortadas ' + this.cortes + '/5');
  },
  reintenta() {
    Enemigos.limpia(); const a = this.entrada; Juego.coloca(a.x, a.y, a.z, a.rumbo);
    if (this.activa) this.arranca();
  },
  // Solo se desvía una máquina libre. Aturdirla interrumpe el corte, también en el último instante.
  poda(e, dt) {
    if (!this.activa || e.estado !== 'anda' || e.aturde > 0) { e.poda = 0; return false; }
    if (!this.tijera && this.espera <= 0) {
      this.tijera = e; e.poda = 0;
      const a = this.cortes*PI/3;
      this.x = 8*Math.sin(a); this.z = 8*Math.cos(a);
    }
    if (this.tijera !== e) return false;
    const dx = this.x-e.p.x, dz = this.z-e.p.z, d = Math.hypot(dx,dz);
    e.rumbo = Math.atan2(dx,-dz); e.anda = d > 1.55;
    if (e.anda) {
      const k = Math.min(e.C.vel*dt/d, 1);
      e.p.x += dx*k; e.p.z += dz*k; e.poda = 0;
    } else {
      e.brazos = -0.75; e.poda += dt;
      if (e.poda >= CFG.h56.corte) {
        e.brazos = 0.7; this.cortes++; this.indica(); Eventos.emite('barre', e);
        this.tijera = null; this.espera = CFG.h56.respiro;
        if (this.cortes > CFG.h56.maxCortes) { Eventos.emite('avisa', 'Cosecha perdida', 'Inténtalo de nuevo'); Juego.derrota(); }
      }
    }
    return true;
  },
  paso(dt) {
    if (!this.activa || Juego.estado !== 'jugando') return;
    const e = this.tijera;
    if (e && (!e.vivo || e.aturde > 0 || e.zozobra > 0 || e.levanta > 0 || e.lanzada > 0)) {
      this.tijera = null; this.espera = CFG.h56.respiro;
    }
    this.espera -= dt*Juego.kMundo;
    const n = Enemigos.vivos();
    if (n !== this.quedan) { this.quedan = n; this.indica(); }
    if (n) return;
    const q = Guardado.partida, m = MISIONES.e2;
    this.activa = false;
    if (q.encargos.includes('e2')) return;
    q.encargos.push('e2'); q.premio += m.premio;
    if (!Armas.tiene('palamar')) { Armas.da('palamar'); Eventos.emite('avisa', 'Palamar', 'Un remo de dos palas para barrer grupos enteros'); }
    Experiencia.gana(m.xp, 'e2'); SalasH56.objetivo('Cosecha a salvo · Explora las acequias');
    Eventos.emite('radio', 'jardinera', 'He dejado el remo junto a la acequia. Es tuyo. Y si vuelves en junio, te guardo los primeros tomates.');
    Eventos.emite('avisa', 'Cizallas en el invernadero', '+300 XP · 10 perlas de sal');
  },
  dibuja(v) {
    v.origen(0, 0, 0);
    for (let i = 0; i < 6; i++) {
      const a = i*PI/3, x = 8*Math.sin(a), z = 8*Math.cos(a);
      // con las piezas de Blender (v20261223z20): el bancal y la tomatera, en el mismo sitio; cortada, queda el bancal con el tocón
      if (v.partes && v.partes.tomatera) { v.parte('bancal', x, 0, z, 1, 1, 1, 0x984f3e, 0, 0, a); if (i >= this.cortes) v.parte('tomatera', x, 0, z, 1.35, 1.35, 1.35, 0xffffff, 0, 0, a * 1.7);
        if (i === this.cortes && this.tijera) v.aro(x, 0.25, z, 1.45-0.7*this.tijera.poda/CFG.h56.corte, v.rojo, true); continue; }
      v.pieza(x, 0.08, z, 1.7, 0.16, 1.7, 0x984f3e);
      if (i < this.cortes) continue;
      v.pieza(x, 0.65, z, 0.12, 1.2, 0.12, 0x386444);
      for (const s of [-1,1]) v.pieza(x+s*0.32, 0.8, z, 1, 0.36, 0.55, 0x84b943, true, 0, s*0.65);
      v.pieza(x, 1.32, z, 0.52, 0.5, 0.52, 0xff9164, true);
      if (i === this.cortes && this.tijera) v.aro(x, 0.25, z, 1.45-0.7*this.tijera.poda/CFG.h56.corte, v.rojo, true);
    }
  },
  sal() { this.activa = false; this.tijera = null; },
};
MISIONES.e2 = { id: 'e2', encargo: true, titulo: 'Cizallas en el invernadero', tras: 'm3', interior: Invernadero.id, iniciaEnSala: true,
  entrada: Invernadero.puerta, premio: 10, xp: 300, fases: [{ tipo: 'limpia', texto: 'Protege las plantas' }] };
Interiores.registra(Invernadero);
