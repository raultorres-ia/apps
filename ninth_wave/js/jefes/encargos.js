// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · E3 y E4. Fases normales de Misiones fuera de ORDEN. Las piezas quietas
// reciben todos los golpes por Enemigos.hiere y el reloj del jefe sigue la cámara lenta.
'use strict';
const EncargosJefe = {
  // Los encargos de ciudad comparten mapa, guardado y premio. Solo los duelos activan el HUD de jefe.
  lista: ['polizones','vuelta','huidas','estampida','sombras','oleadas'], actual: null, espera: 0, cajas: [], vida: [100, 100, 100],
  registra(id, jefe, datos) {
    this.lista.push(id);
    MISIONES[id] = Object.assign(datos, { encargo: true, jefe });
    datos.fases.forEach((f, i) => {
      f.tipo = 'duelo'; f.control = true; f.desde = () => jefe.desde(i);
    });
  },
  disponible(id, p = Guardado.partida) {
    const m = MISIONES[id];
    return p.hechas.includes(m.tras) && (m.repetible || !p.encargos.includes(id)) && (!m.requisito || m.requisito(p));
  },
  carga(q, p) {
    if (Number.isInteger(p.ensayos)) q.ensayos = limita(p.ensayos, 0, 5);
    else if (p.ensayos === undefined && (p.mision === 'e3' || Array.isArray(p.encargos) && p.encargos.includes('e3'))) q.ensayos = 5;
    if (Array.isArray(p.encargos)) q.encargos = this.lista.filter(id => p.encargos.includes(id) && q.hechas.includes(MISIONES[id].tras));
    if (this.lista.includes(p.mision) && this.disponible(p.mision, q)) q.mision = p.mision;
  },
  cerca(dt) {
    if (Libre.patrulla || Libre.carta) { this.espera = 0; return false; }
    const p = Jugador.p;
    for (const id of this.lista) {
      const s = MISIONES[id].entrada;
      if (MISIONES[id].moto && Jugador.modo !== 'moto') continue;
      if (Math.hypot(p.x - s.x, p.y - s.y, p.z - s.z) < 3.2 && this.disponible(id)) {
        if ((this.espera += dt) >= 0.6) Misiones.empieza(id);
        return true;
      }
    }
    this.espera = 0; return false;
  },
  mapa() {
    const p = Guardado.partida, l = $('pm-encargos');
    l.hidden = !this.lista.some(id => p.hechas.includes(MISIONES[id].tras));
    l.textContent = this.lista.filter(id => p.hechas.includes(MISIONES[id].tras)).map(id => {
      const m = MISIONES[id];
      if (m.moto) {
        const marca = id === 'vuelta' && p.vueltaMs ? ' · '+Moto.medalla(p.vueltaMs)+' '+(p.vueltaMs/1000).toFixed(2).replace('.',',')+' s' : '';
        return m.marca+' · '+m.titulo+' ('+(m.donde || (id === 'vuelta' ? 'Paseo' : 'Gradas'))+', en moto)'+marca+(p.encargos.includes(id) ? ' ✓' : '');
      }
      return (m.marca || id.toUpperCase()) + ' · ' + m.titulo + (p.encargos.includes(id) ? ' ✓' : m.donde ? ' (' + m.donde + ')' : id === 'polizones' ? ' (andén norte de Tejares)' : id === 'e3' ? (p.ensayos < 5 ? ' (faltan ensayos)' : ' (Astillero)') : ' (dársena sur)');
    }).join(' · ');
    if (p.encargos.includes('e4')) l.textContent += ' · Después: carrera A favor de la corriente.';
    $('mapa-encargos').innerHTML = this.lista.filter(id => Libre.activo() && this.disponible(id)).map(id => {
      const m = MISIONES[id], s = m.entrada;
      return '<g transform="translate(' + s.x + ' ' + s.z + ')"><title>' + m.titulo +
        '</title><circle r="29" fill="#102c38" stroke="#ffd679" stroke-width="5"/><text y="9" text-anchor="middle" fill="#fff" font-size="26">' + (m.marca || id.toUpperCase()) + '</text></g>';
    }).join('');
  },
  // Solo se añaden al final de las rejillas durante la pelea. Al salir se recuperan los índices originales.
  caja(x, y, z, ancho, alto, fondo, color) {
    const i = Mundo.caja(x - ancho / 2, y, z - fondo / 2, x + ancho / 2, y + alto, z + fondo / 2);
    this.cajas.push({ rejilla: Mundo.rejilla, i, x, y, z, ancho, alto, fondo, color });
  },
  limpia() {
    this.espera = 0;
    if (!this.actual) return;
    this.retiraCajas(); this.actual = null;
  },
  retiraCajas() {
    while (this.cajas.length) {
      const { i, rejilla } = this.cajas.pop();
      if (rejilla !== Mundo.rejilla || Mundo.n !== i + 1) continue;  // ciudad ya regenerada con otra semilla
      Mundo.celdas(Mundo.x0[i] - 1, Mundo.z0[i] - 1, Mundo.x1[i] + 1, Mundo.z1[i] + 1, c => Mundo.rejilla[c].pop());
      Mundo.n--;
    }
  },
  coloca(s) { Juego.coloca(s.x, s.y + 0.05, s.z, s.rumbo); },
  fin(m, ganado) {
    const p = Guardado.partida, id = Misiones.id;
    p.mision = null; p.fase = 0;
    const premio = ganado && !p.encargos.includes(id);
    if (premio) {
      p.encargos.push(id); p.premio += m.premio;
      if (m.arma) Armas.da(m.arma, 1);
    }
    const salida = m.moto && !ganado ? m.entrada : m.salida;
    if (m.moto) {
      Moto.aparca(salida);
      Entrada.consume('salto','esquiva','picado','esprint','surtidor','golpe','fuerte');
    }
    Misiones.para();
    this.coloca(m.moto ? { ...salida, z: salida.z + 1.2 } : salida);
    p.lugar = Object.assign({}, Jugador.segura);
    if (premio) {
      Experiencia.gana(m.xp, id);
      Eventos.emite('avisa', m.titulo, (m.arma ? ARMAS[m.arma].nombre + ' · ' : '') + m.xp + ' XP · ' + m.premio + ' perlas');
      for (const [q, texto] of m.cierre) Eventos.emite('radio', q, texto);
    } else Guardado.guarda();
    Misiones.sigue();
  },
  avisa(e, rojo, nombre, duracion = Enemigos.avisoT()) {
    e.estado = 'avisa'; e.t = e.aviso = 0; e.rojo = rojo; e.ataque = nombre; e.duracion = duracion;
    Eventos.emite('amenaza', e);
  },
  corta(e) { e.estado = 'anda'; e.t = e.aviso = 0; e.sig = 0.8; },
  objetivo(texto, sitio) {
    if (sitio) {
      if (!Misiones.sitio) Misiones.pon(0, 0, 0);
      Object.assign(Misiones.sitio, sitio);
    } else Misiones.sitio = null;
    if (texto !== Misiones.texto) Misiones._pinta(texto);
  },
  amenaza(T = Math.max(Enemigos.dif().ventana, Opciones.esquivaFacil ? CFG.esquiva.perfecta + 0.15 : 0)) {
    for (const e of Enemigos.lista) if (e.vivo && e.estado === 'avisa' && e.alcanza && e.duracion - e.t < T && e.alcanza()) return e;
    return null;
  },
};
TIPOS.duelo = {
  empieza(f, d, m) {
    const a = EncargosJefe, jefe = MISIONES[m.id].jefe;
    a.limpia(); Enemigos.limpia(); a.actual = jefe;
    for (let i = 0; i < 3; i++) a.vida[i] = i < m.fase ? 0 : 100;
    a.coloca(f.desde()); jefe.empieza(d, m.fase); d.lejos = 0;
  },
  paso(f, d, m, dt) {
    if (Juego.estado !== 'jugando') return false;
    const a = EncargosJefe, j = a.actual, p = Jugador.p;
    if (Math.hypot(p.x - j.x, p.z - j.z) > j.limite || p.y > j.techo || j.fuera(p, m.fase)) {
      d.lejos += dt; a.objetivo('Vuelve a la pelea', f.desde());
      if (d.lejos > 2) { const vida = Jugador.vida; a.coloca(f.desde()); Jugador.vida = vida; d.lejos = 0; }
      return false;
    }
    d.lejos = 0;
    const fin = j.paso(d, m.fase, dt * Juego.kMundo);
    a.vida[m.fase] = limita(d.vida, 0, 100);
    return fin && Juego.estado === 'jugando';
  },
};
