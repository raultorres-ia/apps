// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · H5.5. Las ocho compras antiguas conservan su identificador, dibujo y precio histórico.
'use strict';
const RAMAS = [
  { nombre: 'Corriente', color: 'var(--marea)', d: 'M3 30c14 0 8-20 23-20 6 0 10 5 10 10-6-5-13 3-6 10H3Z' },
  { nombre: 'Filo', color: 'var(--coral-claro)', d: 'M11 24 33 4l-3 10-14 15M6 20l14 14M13 27l-8 8' },
  { nombre: 'Faro', color: 'var(--oro)', d: 'M12 35h16l-4-17h-8ZM14 18V10l6-5 6 5v8M4 10l6 3-6 3M36 10l-6 3 6 3' },
];
const NODOS = [
  ['ola4', 1], ['roce', 1],
  ['aleta', 1, 'Aleta', 'Buceas un 30 % más rápido y sales del agua en delfín con 3 m/s más.', 'M7 30Q17 16 15 6l18 10Q19 20 15 34ZM13 26l11-10'],
  ['bruma', 1, 'Bruma larga', 'Al planear, caes a 3,5 m/s en vez de 4 (peleando, a 1,8 en vez de 2,5).', 'M4 12h24a4 4 0 1 0-4-4M7 20h24a4 4 0 1 1-4 4M4 29h14'],
  ['doble', 2],
  ['delfin', 1, 'Delfín encadenado', 'Cada salto de delfín recarga 1 de Espuma, incluso si abres una ola al salir.', 'M4 26Q8 10 17 11l-2-5 9 5Q33 12 36 24l-8-4Q19 13 9 29l-5 4 1-6-3-3'],
  ['ola5', 2, 'Quinta ola', 'Ganas otra carga de Espuma, hasta un total de 5.', 'M4 20q8-10 16 0t16 0M4 30q8-10 16 0t16 0M20 3v10M15 8h10', 'ola4'],
  ['estela', 1, 'Estela viva', 'Conservas la racha de Oleaje durante 4 s en el suelo en vez de 2.', 'M5 31 16 8m-1 24 5-12m4 10 4-24m3 25 4-12'],

  ['pies', 1, 'Pies de espuma', 'Puedes encadenar 4 esquivas en vez de 3.', 'M4 11h13M3 18h10M7 25h8M19 8l12 12-12 12M26 8l12 12-12 12'],
  ['cuarto', 1, 'Cuarto toque', 'La cadena de patadas termina con un cuarto golpe de 22 de daño.', 'M6 28 12 12m2 16 6-16m2 16 6-16m2 16 6-16'],
  ['contra', 1, 'Contra de resaca', 'El contraataque tras una esquiva perfecta hace el doble de daño.', 'M4 17h17q12 0 12 14M14 7 4 17l10 10M23 7 13 17l10 10'],
  ['escora', 1, 'Escora rápida', 'Tus golpes aumentan la escora un 30 % más.', 'M5 28 32 14l-2 12-12 6ZM19 20 12 6l12 6-8 4'],
  ['martillo', 2],
  ['lanzador', 1, 'Lanzador rápido', 'Basta con mantener el golpe fuerte 0,2 s en vez de 0,35 para lanzar a la máquina.', 'M11 29 20 5l9 24-9-6ZM16 31v4m8-4v4'],
  ['remate', 2, 'Remate en cadena', 'Tras hundir una máquina, haces un 50 % más de daño durante 2 s.', 'M12 22a8 8 0 1 1 8 8l-5 5M28 18a8 8 0 1 1-8-8l5-5M13 27l14-14'],
  ['relevo', 2, 'Golpe de relevo', 'Al intercambiar las armas durante un combo, das un golpe extra de 25 de daño.', 'M4 12h30l-7-7m7 7-7 7M36 28H6l7-7m-7 7 7 7'],

  ['sal', 1], ['resaca', 1], ['ojo', 1],
  ['surtidor', 1, 'Surtidor hondo', 'El depósito del Surtidor pasa de 24 a 36 chorros.', 'M8 32V16h24v16ZM20 16V4M10 12 5 7m25 5 5-5M9 24h22'],
  ['piel', 2, 'Segunda piel', 'Ganas otros 25 puntos de vida, hasta un total de 150.', 'M20 4 34 9v9q0 11-14 18Q6 29 6 18V9ZM20 12v13m-6-7h12', 'sal'],
  ['tiempo', 1, 'Tiempo de bajamar', 'La cámara lenta de la esquiva perfecta dura 1,2 s.', 'M20 7a14 14 0 1 0 .1 0M20 12v10l7 4M15 3h10'],
  ['septima', 2],
  ['faro', 2, 'Faro encendido', 'Con menos de 20 de vida, recuperas 15 por segundo durante 4 s, una vez por combate.', 'M20 3v6m0 22v6M3 20h6m22 0h6M8 8l4 4m16 16 4 4M8 32l4-4m16-16 4-4M20 13v14m-7-7h14'],
].map(([id, coste, nombre, que, d, pide], i) => ({
  ...(MEJORAS.find(m => m.id === id) || { id, nombre, que, d }), coste, pide,
  rama: Math.floor(i / 8), fila: Math.floor(i % 8 / 2), columna: i % 2,
}));
const POR_NODO = new Map(NODOS.map(n => [n.id, n]));

// El control de la historia es la única fuente de los poderes. El aviso se guarda con él.
const PODERES = new Map([
  ['geiser', 'Géiser', 'm1', 1, 'Sube al mareógrafo alto por 25 de Marea.', 'M20 36V5m-8 9 8-9 8 9M6 32q8-1 8-10m20 10q-8-1-8-10'],
  ['surtidor', 'Surtidor', 'm1', 3, 'Dispara espuma a las Boyas desde lejos.', 'M4 29l12-12 7 7-12 12ZM21 13l6-6m0 11 8-5m-4 12 6-1'],
  ['desvio', 'Desvío', 'm2', 1, 'Desvía el ataque de la Raya justo al impacto.', 'M20 4 34 9v9q0 11-14 18Q6 29 6 18V9ZM11 21h16l-7-7m7 7-7 7'],
  ['rompiente', 'Rompiente', 'm3', 2, 'Arrasa el grupo con una ola gigante gratis.', RAMAS[0].d],
  ['remolino', 'Remolino', 'm4', 1, 'Apunta al jardín e impúlsate por 30 de Marea.', POR_NODO.get('ojo').d],
  ['tiempoBala', 'Tiempo bala', 'm5', 0, 'Frena el tiempo 4 s para esquivar los haces.', POR_NODO.get('tiempo').d],
].map(([id, nombre, mision, fase, frase, d]) => [id, { id, nombre, mision, fase, frase, d, cuando: 'Se consigue en la misión ' + mision.slice(1) }]));
const Poderes = {
  tiene(id, p = Guardado.partida) {
    const a = PODERES.get(id);
    if (!a || !p || !p.progresiva && id !== 'rompiente') return true;
    return p.hechas.includes(a.mision) || p.mision === a.mision && p.fase >= a.fase ||
      id === 'rompiente' && p.hechas.includes('m6');
  },
  control(p, mision, fase) {
    for (const a of PODERES.values()) {
      if (a.mision !== mision || a.fase !== fase) continue;
      if (!this.tiene(a.id, p)) {
        p.novedades.push(a.id); p.entrega = a.id;
        // Que la primera ocasión no dependa de la reserva con la que se llegó.
        if (a.id === 'geiser' || a.id === 'remolino') Jugador.marea = Math.max(Jugador.marea, CFG[a.id].coste);
      }
      if (a.id === 'tiempoBala' && p.progresiva) Defensa.carga = 100;
    }
    p.mision = mision; p.fase = fase;
  },
};

const Habilidades = {
  puntos(p = Guardado.partida) {
    let libres = p.nivel - 1;
    for (const id of p.nodos) if (!p.mejoras.includes(id)) libres -= POR_NODO.get(id).coste;
    return libres;
  },
  requiere: { doble: 'geiser', surtidor: 'surtidor', ojo: 'remolino', septima: 'rompiente' },
  falta(n, p = Guardado.partida) {
    const poder = PODERES.get(this.requiere[n.id]);
    if (p.progresiva && poder && !Poderes.tiene(poder.id, p)) return 'Consigue ' + poder.nombre + ' en la misión ' + poder.mision.slice(1) + '.';
    const nivel = CFG.experiencia.filas[n.fila];
    if (p.nivel < nivel) return 'Necesitas el nivel ' + nivel + '.';
    if (n.pide && !p.nodos.includes(n.pide)) return 'Aprende primero «' + POR_NODO.get(n.pide).nombre + '».';
    if (n.fila && !NODOS.some(m => m.rama === n.rama && m.fila === n.fila - 1 && p.nodos.includes(m.id)))
      return 'Aprende una habilidad de la fila anterior de ' + RAMAS[n.rama].nombre + '.';
    const faltan = n.coste - this.puntos(p);
    return faltan > 0 ? (faltan === 1 ? 'Te falta 1 punto.' : 'Te faltan 2 puntos.') : '';
  },
  aprende(id) {
    const n = POR_NODO.get(id);
    if (!n || Guardado.tiene(id) || this.falta(n)) return false;
    Guardado.partida.nodos.push(id);
    Guardado.aplica(); Guardado.guarda(); Eventos.emite('mejora', n);
    return true;
  },
  // Solo devuelve lo aprendido con puntos.
  reparte() {
    const p = Guardado.partida;
    p.nodos = p.mejoras.slice(); this.tRemate = this.tCura = 0; Guardado.aplica(); Guardado.guarda();
  },
  // H5.2 puede consultar estos valores aunque no haya ningún nodo aprendido.
  get esquivasSeguidas() { return Guardado.tiene('pies') ? CFG.habilidades.esquivas : 3; },
  get danoCuarto() { return Guardado.tiene('cuarto') ? CFG.habilidades.cuarto : 0; },
  get factorContra() { return Guardado.tiene('contra') ? CFG.habilidades.contra : 1; },
  get factorEscora() { return Guardado.tiene('escora') ? CFG.habilidades.escora : 1; },
  get radioMartillo() { return Guardado.tiene('martillo') ? CFG.martillo.radio : 6; },
  get pulsaLanzador() { return Guardado.tiene('lanzador') ? CFG.habilidades.lanzador : 0.35; },
  get danoRelevo() { return Guardado.tiene('relevo') ? CFG.habilidades.relevo : 0; },
  get depositoSurtidor() { return Guardado.tiene('surtidor') ? CFG.habilidades.surtidor : 24; },
  get factorRemate() { return this.tRemate > 0 && Guardado.tiene('remate') ? CFG.habilidades.extra : 1; },
  hunde() { if (Guardado.tiene('remate')) this.tRemate = CFG.habilidades.remate; },
  reinicia() { this.tRemate = this.tCura = this.racha = this.ultimaSeptima = 0; this.curado = false; },
  paso(j, dt) {
    if (this.tRemate > 0) this.tRemate = Math.max(0, this.tRemate - dt);
    if (!Guardado.tiene('faro')) return;
    const H = CFG.habilidades;
    if (!Combate.hayEnemigos()) this.curado = false;
    else if (!this.curado && j.vida > 0 && j.vida < H.umbral) { this.curado = true; this.tCura = H.dura; }
    if (this.tCura > 0 && j.vida > 0) {
      j.vida = Math.min(j.vidaMax, j.vida + H.cura * Math.min(this.tCura, dt));
      this.tCura = Math.max(0, this.tCura - dt);
    }
  },
};

// Premio de carrera. La H5.2 equipa por identificador y resuelve las cadenas de las armas.
const Farola = {
  id: 'farola', nombre: 'Farola', familia: 'lanza', ...CFG.farola,
  platas(p) {
    let n = 0;
    for (const id in CARRERAS) if (p.carreras[id]?.perlas >= CFG.carreras.perlas[1]) n++;
    return n;
  },
  entrega(p) {
    if (p.armas.includes(this.id) || this.platas(p) < Object.keys(CARRERAS).length) return false;
    p.armas.push(this.id); return true;
  },
};

const Experiencia = {
  umbral(n) { const E = CFG.experiencia; return (n - 1) * (E.base + E.incremento * n / 2); },
  nivel(xp) {
    let n = 1;
    while (n < CFG.experiencia.maximo && xp >= this.umbral(n + 1)) n++;
    return n;
  },
  // API para combate y encargos. Llamar UNA vez, después de anotar el premio en la partida.
  // cantidad es XP positiva, motivo es una clave corta (p. ej. 'e1'). Guarda todo junto,
  // emite «xp» y, si procede, «nivel». Devuelve la XP concedida, redondeada al entero más próximo.
  // El motivo no evita repeticiones: quien entrega un premio único comprueba antes si se ha cobrado.
  gana(cantidad, motivo, calle = false) {
    if (!Number.isFinite(cantidad) || cantidad < 0.5) return 0;
    const p = Guardado.partida, antes = p.nivel, suma = Math.min(10000000 - p.xp, Math.round(cantidad));
    if (calle) p.xpCalle += suma;
    p.xp += suma; p.nivel = this.nivel(p.xp); Guardado.guarda();
    if (suma) Eventos.emite('xp', suma, motivo);
    if (p.nivel > antes) Eventos.emite('nivel', p.nivel, p.nivel - antes);
    return suma;
  },
  // Las escenas entregan las armas. Al continuar o recargar, Armas.valida recupera las que falten.
  mision(id) {
    this.gana(CFG.experiencia.misiones[id], id);
  },
  maquina(tipo, racha, remate = false, rangoCalle = 0) {
    const base = CFG.experiencia.maquinas[tipo];
    if (!base) return 0;
    if (remate) Habilidades.hunde();
    return this.gana(base * (1 + CFG.rango.paso * rangoCalle) * (remate ? 1.5 : 1) * (racha >= 30 ? 1.6 : racha >= 20 ? 1.4 : racha >= 10 ? 1.2 : 1), tipo, rangoCalle > 0);
  },
  // El reloj solo corre jugando. Persistir las últimas 60 salidas evita reiniciar el límite al recargar.
  limpia() {
    if (Juego.estado !== 'jugando' || Guion.fase || Juego.escena) return;
    const p = Guardado.partida, E = CFG.experiencia;
    while (p.limpias.length && p.reloj - p.limpias[0] >= E.ventana / CFG.paso) p.limpias.shift();
    if (p.limpias.length < E.limpias) { p.limpias.push(p.reloj); this.gana(1, 'limpia'); }
  },
  // Se cobran todos los umbrales cruzados. Llegar directamente al oro vale lo mismo que hacerlo en tres intentos.
  marcas(perlas) {
    let xp = 0;
    CFG.carreras.perlas.forEach((v, i) => { if (perlas >= v) xp += CFG.experiencia.marcas[i]; });
    return xp;
  },
  carrera(q, anterior) {
    const p = Guardado.partida;
    q.farola = Farola.entrega(p);
    q.xp = this.marcas(p.carreras[q.c.id].perlas) - this.marcas(anterior);
    if (q.xp) this.gana(q.xp, q.c.id); else Guardado.guarda();
  },
  carga(p, antigua) {
    const E = CFG.experiencia;
    if (antigua.version < 4) {
      p.xp += p.perlas.length * E.perla + p.patrullas.length * E.patrulla + p.cartas.length * E.carta;
      for (const id of p.hechas) p.xp += E.misiones[id];
      for (const id in p.carreras) p.xp += this.marcas(p.carreras[id].perlas);
    }
    p.xp = Math.min(10000000, p.xp);
    p.nivel = this.nivel(p.xp);
    p.nodos = p.mejoras.slice();
    if (antigua.version >= 4) {
      // Revalidar por filas, también si los nodos llegaron desordenados.
      const ids = Array.isArray(antigua.nodos) ? antigua.nodos : [];
      for (const n of NODOS) if (ids.includes(n.id) && !p.nodos.includes(n.id) && !Habilidades.falta(n, p)) p.nodos.push(n.id);
      if (Array.isArray(antigua.limpias)) p.limpias = antigua.limpias.filter(t => Number.isInteger(t) && t >= 0 && t <= p.reloj).sort((a, b) => a - b).slice(-E.limpias);
    }
    Farola.entrega(p);
  },
};
Eventos.cuando('racha', n => { if (!n) Habilidades.ultimaSeptima = 0; });
Eventos.cuando('limpia', () => Experiencia.limpia());
Eventos.cuando('herida', dano => { if (dano > 0) Habilidades.racha = 0; });
