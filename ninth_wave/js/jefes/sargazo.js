// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · látigo de algas. En tierra el lector común programa el contacto.
// En el agua se usan los mismos datos, sin lanzar a Vega hacia el blanco.
'use strict';
ARMAS.sargazo = { nombre: 'Sargazo', que: 'El látigo de la draga. Enreda a las máquinas y llega el doble bajo el agua.',
  icono: 'M6 35l8-10 3 2-8 10M15 26C35 4 2 14 16 6c15-8 27 13 14 19-9 4-12-5-3-7M21 13l6-3-1 5', cifras: [2, 5, 4, 3] };
CFG.armas.sargazo = {
  ligero: { dano: [8, 8, 10, 10], cada: 0.24, contacto: 0.08, alcance: 5.5, arco: 160, escora: 7, pausa: 4 },
  fuerte: { dano: [12], cada: 0.45, contacto: 0.16, alcance: 5.5, escora: 12, pausa: 7, ata: 1.5, arrastra: 3 },
  propio: { dano: 18, cada: 0.65, contacto: 0.19, alcance: 6, escora: 12, pausa: 9, ata: 1 },
};
GESTO_DE.sargazo = Object.assign({}, GESTO_DE.bajamar, { ligero: ['golpeFiloL1', 'golpeFiloL2', 'golpeFiloL3', 'golpeFiloL1'] });
const Sargazo = {
  choque: {},
  paso(dt) {
    const j = Jugador, c = Combos;
    // Entre la búsqueda normal (4,6 m) y la punta del látigo, el golpe ligero
    // debe alcanzar al blanco desde el suelo en vez de iniciar un salto automático.
    const lejos = j.modo === 'suelo' && Entrada.pulsos.golpe && Armas.de(0) === 'sargazo' &&
      !c.golpe && c.tUlt >= c.cada && !Combate.pasosLenta && j.velH() < CFG.esquiva.carrera &&
      Enemigos.objetivo(j.p.x, j.p.y + 0.9, j.p.z, Math.sin(Camara.giro), 0, -Math.cos(Camara.giro),
        CFG.armas.sargazo.ligero.alcance, 80);
    const punta = lejos && Math.hypot(lejos.p.x - j.p.x, lejos.p.y + Enemigos.alto(lejos) - j.p.y - 0.9,
      lejos.p.z - j.p.z) > CFG.golpe.busca;
    if ((j.modo === 'nado' || punta) && !Entrada.pulsos.esquiva) {
      const x = Armas.de(0) === 'sargazo' && Entrada.usa('golpe'), y = !lejos && Armas.de(1) === 'sargazo' && Entrada.usa('fuerte');
      if ((x || y) && !c.golpe && c.tUlt >= c.cada) {
        const tipo = x ? 'ligero' : /XXX$/.test(c.seq) ? 'propio' : 'fuerte', n = x ? c.nX % 4 : 0;
        const d = c._datos(CFG.armas.sargazo[tipo], n), w = { tipo, hueco: x ? 0 : 1 };
        c.seq = (c.seq + (x ? 'X' : 'Y')).slice(-12); c.nX = x ? n + 1 : 0;
        j.rumbo = lejos ? Math.atan2(lejos.p.x - j.p.x, j.p.z - lejos.p.z) : Camara.giro;
        c._fin(j, w, 'sargazo', n, d, { arma: 'sargazo', tipo, n, d, t: d.contacto, fx: Math.sin(j.rumbo), fz: -Math.cos(j.rumbo) });
      }
    }
    const g = c.golpe;
    if (!g || g.arma !== 'sargazo' || g.t > dt + 1e-9 || Entrada.pulsos.esquiva || !CFG.armas.sargazo[g.tipo]) return;
    c.golpe = null;
    const p = j.p, d = g.d, T = CFG.armas.sargazo[g.tipo], alcance = d.alcance * (Nado.buceando(j) ? 2 : 1);
    let elegido = null, menor = Infinity, toca = false;
    for (const e of Enemigos.lista) {
      if (!e.vivo) continue;
      const x = e.p.x - p.x, y = e.p.y + Enemigos.alto(e) - p.y - 0.9, z = e.p.z - p.z, r = Math.hypot(x, y, z);
      if (r > alcance + e.C.radio || !Enemigos.ve(p.x, p.y + 0.9, p.z, e)) continue;
      if (g.tipo !== 'propio' && r > 1.5 && (x * g.fx + z * g.fz) < Math.hypot(x, z) * Math.cos((d.arco || 100) * RAD / 2)) continue;
      if (g.tipo === 'fuerte') { if (r < menor) { elegido = e; menor = r; } }
      else { this.da(e, d, T, g.tipo); toca = true; }
    }
    if (elegido) { this.da(elegido, d, T, g.tipo); toca = true; }
    if (toca) { j.daMarea(CFG.golpe.marea); j.sumaRacha('golpe'); Juego.pausaImpacto(d.pausa); }
  },
  da(e, d, T, tipo) {
    const p = Jugador.p, q = e.p;
    const r = Enemigos.hiere(e, d.dano, 0, 0, 0, { remate: d.ultimo, escora: d.escora, tipo, arma: 'sargazo', corta: tipo !== 'ligero' });
    Eventos.emite('impacto', e, r === 'para' ? 0.4 : 1, q.x, q.y + Enemigos.alto(e), q.z);
    if (!T.ata || e.estado === 'avisa' || e.estado === 'carga' || e.estado === 'ataca' || !e.vivo || e.quieto || e.sobre || r === 'para') return;
    const t = T.ata;
    e.estado = 'anda'; e.t = e.aviso = 0; e.aturde = Math.max(e.aturde, t); e.sig = Math.max(e.sig, t);
    e.enredo = Juego.t + t;
    if (T.arrastra) {
      const x = p.x - q.x, z = p.z - q.z, h = Math.hypot(x, z) || 1, radio = e.C.radio;
      const k = limita(h - radio - CFG.cuerpo.radio, 0, T.arrastra) / h;
      const y = q.y + Enemigos.alto(e) - radio * 0.5;
      const tope = Mundo.barre(q.x, y, q.z, x * k, 0, z * k, radio, radio, this.choque, true) ? Math.max(0, this.choque.t - 0.01) : 1;
      q.x += x * k * tope; q.z += z * k * tope; e.v.x = e.v.z = 0;
    }
  },
  dibuja(v) {
    for (const e of Enemigos.lista) if (e.vivo && e.enredo > Juego.t) {
      v.origen(e.p.x, e.p.y + Enemigos.alto(e), e.p.z);
      for (let k = 0; k < 12; k++) {
        const a = k * TAU / 12;
        v.pieza(Math.cos(a) * e.C.radio, 0.16 * Math.sin(a * 2), Math.sin(a) * e.C.radio, 0.11, 0.17, 0.6 * e.C.radio, 0x9bdc66, false, 0, 0, -a);
      }
    }
    const u = Combos.ultimo;
    if (!u || u.arma !== 'sargazo' || Juego.t - u.t > 0.46) return;
    const t = (Juego.t - u.t) / 0.46, T = CFG.armas.sargazo[u.tipo] || CFG.armas.sargazo.ligero;
    const m = Vera.mano, l = T.alcance * (Nado.buceando(Jugador) ? 2 : 1) * Math.sin(PI * Math.sqrt(t));
    v.origen(m.x, m.y, m.z, Jugador.rumbo);
    const M = typeof ArmasModelo !== 'undefined' && ArmasModelo.activo ? ArmasModelo : null; M?.latigoEmpieza(m, Jugador.rumbo);
    let x = 0, y = 0, z = 0;
    for (let i = 1; i <= 20; i++) {
      const f = i / 20, a = (u.tipo === 'propio' ? TAU : 1.6) * (t - f * 0.36 - 0.12);
      const X = f * l * Math.sin(a), Y = Math.sin(f * 6 - t * 7) * f * 0.45, Z = -f * l * Math.cos(a);
      if (M) M.latigoPunto(X, Y, Z); else v.tramo(x, y, z, X, Y, Z, i % 4 ? 0.067 : 0.16, i % 4 ? 0x44b684 : 0xb9ea68, 1.6);
      x = X; y = Y; z = Z;
    }
  },
};
