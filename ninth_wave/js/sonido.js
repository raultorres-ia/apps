// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · sonido de reserva fabricado aquí con WebAudio: viento, agua, notas de las salidas limpias y una música que sube con la velocidad.
// Los efectos y la música pueden venir de archivos: la tabla está en audio/sonidos.js (si un nombre está vacío o no carga, suena el fabricado).
'use strict';
const Sonido = {
  c: null, listo: false,
  escala: [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24],         // pentatónica: cualquier salida limpia suena bien con la música
  empieza() {
    const cu = Eventos.cuando.bind(Eventos);
    cu('habla', (q, t) => this._dice(q, t || ''));
    cu('moto-derrape', () => !Moto.acuatica && this.golpe(.42,2500,950,.2,'bandpass'));
    cu('moto-aterriza', () => this.golpe(.15,560,125,.28,'lowpass'));
    cu('moto-roza', () => this.golpe(.18,1100,3800,.14,'bandpass'));
    cu('moto-choque', () => { this.metal(190,.32,.4); this.golpe(.25,800,110,.42,'lowpass'); });
    cu('abreCofre', () => { if (!this.archivo('cofre-laton')) { this.metal(690, 0.22, 0.24); this.nota(5, 0.18); this.nota(9, 0.24, 0.12); } });
    cu('ola', () => this.golpe(0.5, 500, 2400, 0.35, 'bandpass')); cu('olaCierra', () => this.golpe(0.35, 1800, 400, 0.22, 'lowpass'));
    cu('limpia', () => this.nota(Math.min(this.escala.length - 1, Math.max(0, Jugador.racha - 1) % 11), 0.22)); cu('roce', () => this.golpe(0.14, 5200, 2600, 0.2, 'bandpass'));
    cu('salta', () => this.golpe(0.12, 900, 1800, 0.1, 'bandpass')); cu('dobleSalto', () => { if (!this.archivo('doble-salto')) this.golpe(0.1, 2200, 4200, 0.09, 'bandpass'); }); cu('trepa', () => this.golpe(0.1, 700, 1400, 0.09, 'bandpass'));
    cu('desplome', () => { if (!this.archivo('desplome')) this.tono(1400, 300, 0.3, 0.25); });
    cu('desplomeOnda', () => { if (!this.archivo('desplome-onda')) { this.golpe(0.9, 160, 1400, 0.7, 'lowpass'); this.tono(52, 24, 0.55, 0.65); } });
    cu('golpeMar', () => { if (!this.archivo('golpe-de-mar')) { this.golpe(0.7, 180, 1500, 0.6, 'lowpass'); this.golpe(0.08, 3000, 6000, 0.3, 'highpass'); } });
    cu('cargaAgua', (j, u) => { if (!this.archivo('carga-agua')) this.tono(300, 600, 0.14, u.tipo === 'sin' ? 0.08 : 0.16); }); cu('geiser', () => { this.golpe(1.1, 160, 1600, 0.6, 'lowpass'); this.tono(58, 120, 0.7, 0.35); });
    cu('aterriza', (j, g) => { const k = Math.min(1, g / 30); this.golpe(0.12 + k * 0.1, 900, 200, 0.12 + k * 0.3, 'lowpass'); if (g > 12) this.tono(90, 45, 0.18, 0.3 * k); });
    cu('pared', () => this.golpe(0.12, 1200, 500, 0.2, 'lowpass')); cu('olaPared', () => this.golpe(0.45, 600, 2600, 0.3, 'bandpass')); cu('bruma', () => this.golpe(0.5, 900, 3000, 0.1, 'bandpass')); cu('fija', e => { if (e) this.golpe(0.05, 2600, 1900, 0.07, 'bandpass'); }); cu('planeo', () => this.golpe(0.35, 500, 1600, 0.08, 'bandpass'));
    cu('perla', () => { this.nota(5, 0.2); this.nota(7, 0.2, 0.08); this.nota(9, 0.22, 0.16); }); cu('logro', () => [0, 2, 4, 5, 7].forEach((n, i) => this.nota(n, 0.2, i * 0.1)));
    // ---- combate: golpe de agua + metal; cada máquina avisa con su voz
    cu('desvio', () => this._efecto('desvio', () => { this.golpe(0.065, 5200, 820, 0.52, 'bandpass'); this.metal(1150, 0.24, 0.11); this.tono(185, 68, 0.09, 0.36); }));
    cu('tiempoBala', manual => { this.tono(142, 43, manual ? 1.1 : 0.45, manual ? 0.34 : 0.19); if (manual) this._bala(true); });
    cu('tiempoBalaFin', () => { this._bala(false); this.tono(48, 150, 0.35, 0.16); });
    cu('ultimoGolpe', (e, grado) => { this.tono(110, 39, 0.42, 0.32); this.nota(5 + grado, 0.18, 0.08); });
    cu('impacto', (e, f) => { if (f >= 1) this.tono(105, 46, 0.11, 0.22); const u = Combos.ultimo; if (u && Juego.t - u.t < 0.6 && this.archivo('impacto-' + u.arma)) return; this.golpe(0.16, 2600, 220, 0.35 + 0.3 * f, 'lowpass'); this.tono(150, 48, 0.16, 0.4 * f + 0.1); this.metal(e.tipo === 'ancla' ? 210 : e.tipo === 'raya' ? 620 : 430, 0.16 + 0.14 * f, 0.3); });
    cu('ticSigilo', (e, k) => { if (!this.archivo('sospecha-' + k)) this.tono(520 + 150*k, 480 + 150*k, .07, .12); });
    cu('visto', e => { if (e.dist <= CFG.sigilo.dibuja && !this.archivo('visto')) this.toques([[0,147],[.16,110]], 'sawtooth', .27); });
    cu('pierde', e => { if (e.dist <= CFG.sigilo.dibuja && !this.archivo('pierde')) this.tono(660,220,.36,.19); });
    cu('espalda', () => this._efecto('golpe-silencioso', () => { this.metal(210,.12,.19); this.golpe(.28,2400,600,.12,'bandpass'); }));
    cu('remateImpacto', () => this._efecto('remate', () => { this.golpe(.35, 1850, 110, .55, 'lowpass'); this.metal(240, .32, .48); }));
    cu('rompe', (e, op) => {
      if (!op?.silencio) this._efecto('rompe', () => {
        this.golpe(0.55, 3200, 160, 0.6, 'lowpass'); this.metal(e.tipo === 'ancla' ? 130 : 300, 0.34, 0.8);
        this.metal(740, 0.14, 0.5); this.tono(90, 34, 0.35, 0.5);
      });
    });
    cu('escudo', () => { this.metal(880, 0.3, 0.7); this.metal(1320, 0.14, 0.5); }); cu('golpe', (j, i, u) => { if (u?.tipo !== 'hunde' && !u?.tipo?.startsWith('espalda')) this._efecto(this._nombreGolpe(u), () => this.golpe(0.14, 700 + (i || 0) * 250, 2600, 0.2, 'bandpass')); }); cu('lanza', () => this.golpe(0.3, 500, 3800, 0.32, 'bandpass'));
    // avisos (GDD-H5 §4.6): blanco, una nota aguda (se puede cortar); rojo, dos notas graves. El corte, un chasquido
    cu('amenaza', e => { if (e.ataque) return VistaJefes.aviso(e); const v = 0.22 * (1 - tramo(e.dist || 0, 20, 90)) + 0.05; if (e.corta) { if (!this.archivo('aviso-blanco')) this.toques([[0, 1568]], 'sine', v); } else if (!this.archivo('aviso-rojo')) this.toques([[0, 147], [0.16, 110]], 'sawtooth', v * 1.2); });
    cu('carga', e => { if (e.dist < 60 && !this.archivo('aviso-rojo')) this.toques([[0, 147], [0.16, 110]], 'sawtooth', 0.2); });
    cu('corta', e => { if (!this.archivo('corte')) { this.metal(e.tipo === 'ancla' ? 330 : 700, 0.26, 0.5); this.golpe(0.2, 3600, 900, 0.3, 'bandpass'); } });
    cu('barre', () => this.golpe(0.5, 500, 2600, 0.4, 'bandpass'));
    cu('rompeGuardia', () => { this.metal(520, 0.35, 0.9); this.golpe(0.5, 1800, 200, 0.5, 'lowpass'); });   // la Cizalla pierde la guardia
    // escora (H5.2b): la máquina vuelca con un crujido de chapa y un golpe hueco
    cu('zozobra', e => { if (!this.archivo('zozobra')) { this.metal(e.tipo === 'ancla' || e.tipo === 'sirena' ? 120 : 260, 0.3, 1.1); this.golpe(0.6, 700, 120, 0.4, 'lowpass'); } });
    cu('dispara', () => { this.tono(700, 180, 0.22, 0.2); }); cu('embiste', () => this.golpe(0.6, 900, 300, 0.4, 'bandpass')); cu('temblor', (e, f) => { this.tono(80, 28, 0.5, 0.7 * f); this.golpe(0.4, 900, 90, 0.5 * f, 'lowpass'); }); cu('choca', () => this.metal(240, 0.3, 0.6));
    cu('gato', (x, y, z, nuevo) => { for (let i = 0; i < 7; i++) setTimeout(() => this.tono(31 + (i % 2) * 5, 26, 0.16, 0.28), i * 150); if (nuevo) this.nota(9, 0.14, 0.25); });      // ronroneo
    cu('desliza', () => this.golpe(0.5, 2200, 500, 0.22, 'bandpass'));
    cu('esquiva', () => this._efecto('esquiva', () => this.golpe(0.22, 3000, 700, 0.3, 'bandpass'))); cu('justa', () => { this.tono(420, 90, 0.7, 0.28); this.nota(9, 0.2); this.nota(10, 0.16, 0.06); }); cu('remolino', () => { this.golpe(1.2, 240, 1500, 0.5, 'bandpass'); this.tono(70, 140, 1, 0.25); });
    cu('intercambia', () => { if (!this.archivo('intercambia')) this.golpe(0.1, 2400, 1200, 0.14, 'bandpass'); }); cu('ondaArma', id => { if (id === 'una' && !this.archivo('onda-una')) { this.tono(70, 30, 0.4, 0.5); this.golpe(0.5, 600, 90, 0.4, 'lowpass'); } });
    cu('herida', () => { this.golpe(0.2, 900, 120, 0.55, 'lowpass'); this.tono(120, 46, 0.22, 0.5); }); cu('ondazo', () => { this.golpe(0.9, 200, 1800, 0.65, 'lowpass'); this.tono(64, 30, 0.5, 0.6); }); cu('sinMarea', () => this.tono(160, 120, 0.1, 0.12));
    cu('enciende', () => { [0, 3, 5, 8].forEach((n, i) => this.nota(n, 0.22, i * 0.12, 2.4)); this.golpe(1.4, 200, 1400, 0.4, 'lowpass'); }); cu('freno', () => { this.metal(170, 0.4, 1.1); this.golpe(0.9, 3600, 1800, 0.18, 'bandpass'); }); cu('frenazo', () => { this.golpe(3.2, 4200, 1300, 0.3, 'bandpass'); this.metal(240, 0.25, 2.2); });
    cu('rompiente', () => { this.golpe(2.6, 120, 2600, 0.9, 'lowpass'); this.golpe(4, 500, 1500, 0.5, 'bandpass'); this.tono(38, 92, 1.4, 0.8); [0, 4, 7, 9].forEach((n, i) => this.nota(n, 0.2, i * 0.05, 2.4)); }); cu('rompienteFin', () => this.golpe(1.2, 1800, 160, 0.6, 'lowpass'));
    cu('dique', (q, o) => {
      const g = (f, v, d) => this.metal(f, v, d);
      if (q === 'despierta') { this.tono(26, 44, 3.4, 0.8); this.golpe(4.5, 80, 420, 0.8, 'lowpass'); g(62, 0.5, 3.4); } else if (q === 'planta') { this.tono(60, 22, 1.4, 1); g(88, 0.7, 2.6); g(131, 0.4, 2.2); this.golpe(1.6, 900, 60, 0.9, 'lowpass'); this.sirena(); }
      else if (q === 'apunta') { this.aviso(110, 220, 'sawtooth', 0.22); g(74, 0.18, 0.9); } else if (q === 'puño') { this.tono(90, 24, 0.9, 1); this.golpe(0.8, 1400, 60, 0.9, 'lowpass'); g(96, 0.5, 1.4); } else if (q === 'suelta') g(150, 0.2, 0.7);
      else if (q === 'cerrojo') { g(180, 0.5, 1.6); g(410, 0.3, 1.2); this.golpe(1, 2600, 200, 0.7, 'lowpass'); } else if (q === 'abre') { g(120, 0.3, 1.1); this.aviso(160, 320, 'sawtooth', 0.2); } else if (q === 'aspira') { this.golpe(6, 160, 1300, 0.75, 'bandpass'); this.tono(48, 130, 5.5, 0.35); } else if (q === 'cierra') { g(140, 0.35, 1); this.golpe(0.8, 1200, 120, 0.4, 'lowpass'); }
      else if (q === 'sacude') { g(110, 0.6, 2); this.sirena(); } else if (q === 'revienta') { this.tono(70, 18, 2.6, 1); this.golpe(5, 2400, 60, 1, 'lowpass'); g(58, 0.8, 4); g(97, 0.5, 3.4); } else if (q === 'escupe') this.golpe(0.5, 400, 2600, 0.5, 'bandpass');
    });
    // campanas: cuatro notas del motivo del faro, cada una con su cuerpo de bronce
    cu('campana', (c, i) => { const n = [0, 4, 7, 9][i]; this.nota(n, 0.5, 0, 3.6); this.nota(Math.max(0, n - 3), 0.16, 0.03, 2.6); this.metal([220, 293, 392, 440][i], 0.22, 2.6); }); cu('campanaBien', (c, i) => { this.metal(330, 0.3, 3); for (let k = 0; k <= i; k++) this.nota([0, 4, 7, 9, 10][k], 0.28, k * 0.09, 3); }); cu('campanaMal', () => { this.metal(146, 0.4, 1.6); this.metal(155, 0.3, 1.6); });
cu('pulso', e => { const v = 0.6 * (1 - Math.min(1, e.dist / 90)); if (v > 0.02) { this.tono(300, 70, 0.7, v); this.golpe(0.5, 900, 120, v, 'lowpass'); } });
    cu('jardin', () => { [0, 4, 7, 10].forEach((n, i) => this.nota(n, 0.3, i * 0.07, 3)); this.golpe(1.2, 300, 1800, 0.25, 'bandpass'); }); cu('chorro', q => q === Jugador ? this._efecto('surtidor', () => this.golpe(.16, 3200, 850, .24, 'bandpass')) : this.golpe(1.4, 300, 2000, 0.45, 'bandpass')); cu('haz', () => { this.metal(1200, 0.3, 0.3); this.tono(200, 60, 0.25, 0.5); });
    cu('cara', () => { this.tono(34, 25, 2.2, 0.9); this.golpe(2.4, 300, 90, 0.7, 'lowpass'); });
    // el motivo del faro, entero, solo suena al romper la Ola Cero
    cu('olaCero', q => { if (q === 'rompe') { this.tono(80, 20, 3, 1); this.golpe(7, 3600, 120, 1, 'lowpass'); } else { [0, 4, 7, 9, 10].forEach((n, i) => { this.nota(n, 0.34, i * 0.42, 4.5); this.nota(Math.max(0, n - 3), 0.16, i * 0.42 + 0.06, 4); }); for (let i = 0; i < 26; i++) this.nota(4 + i * 7 % 7, 0.07, 2.4 + i * 0.21, 2.6); } });
    cu('pantalla', n => { if (n === 'creditos') [0, 4, 7, 9, 10].forEach((q, i) => this.nota(q, 0.24, 0.6 + i * 0.5, 4)); });
    cu('compra', () => { this.nota(4, 0.16); this.nota(7, 0.18, 0.08); });
    cu('bebe', () => this._efecto('bebe', () => { this.golpe(0.1, 900, 1600, 0.12, 'bandpass'); this.tono(260, 420, 0.16, 0.1); })); cu('bebida', () => this._efecto('bebida', () => { this.nota(2, 0.2); this.nota(5, 0.22, 0.09); }));
    cu('nivel', () => [0, 4, 7].forEach((n, i) => this.nota(n, 0.26, i * 0.18, 2)));
    cu('mejora', () => [2, 5, 7, 9].forEach((n, i) => this.nota(n, 0.2, i * 0.07))); cu('superada', () => [0, 2, 4, 5, 7, 9, 10].forEach((n, i) => this.nota(n, 0.2, i * 0.13, 3)));
    cu('aro', (a, si) => { if (si) this.nota(3, 0.12); }); cu('cartaCerca', k => this.tono(294, 290, 0.9, 0.03 + 0.07 * k)); cu('carta', () => { this.nota(0, 0.16); this.nota(2, 0.14, 0.14); }); cu('aroFalta', () => this.golpe(0.4, 1800, 300, 0.4, 'lowpass')); cu('cuenta', n => this.nota(n < 3 ? 2 : 7, 0.22, 0, n < 3 ? 0.5 : 1.3)); cu('habla', () => { this.golpe(0.07, 2400, 1800, 0.1, 'bandpass'); });
    cu('pantalla', n => { if (this.c) { if (n === 'pausa' || n === 'derrota') this.maestro.gain.setTargetAtTime(this.nivel() * 0.25, this.c.currentTime, 0.1); else this.volumen(); } });
    this.paso = 0; this.reloj = 0;
  },
  // Los alias comparten voces. Una pista por archivo conserva el compás al volver de una pelea.
  _arch: new Map(), _pistas: [], _voces: [], _ambientes: [], _sintesis: 0, _pelea: 0,
  _nombreGolpe(u) { if (!u) return ''; const t = u.tipo; return t === 'ligero' ? 'golpe-' + u.arma : t === 'fuerte' ? 'golpe-' + u.arma + '-fuerte' : t === 'propio' ? 'golpe-' + u.arma + '-propio' : t === 'pesado' ? 'golpe-pesado' : t === 'hunde' ? 'remate' : t; },
  _precarga() {
    if (typeof SONIDOS === 'undefined' || Juego.pruebas) return;
    for (const dir of ['efectos', 'musica', 'ambiente']) for (const id of Object.keys(SONIDOS[dir])) this._carga(dir, id);
  },
  _carga(dir, id) {
    const f = typeof SONIDOS !== 'undefined' && SONIDOS[dir]?.[id];
    if (!f || Juego.pruebas || !this.listo) return null;
    const ruta = 'audio/' + dir + '/' + f;
    if (!this._arch.has(ruta)) {
      const grupo = { ruta, musica: dir === 'musica', ambiente: dir === 'ambiente', voces: [] };
      this._arch.set(ruta, grupo); this._voz(grupo);
    }
    return this._arch.get(ruta);
  },
  _voz(g) {
    try {
      const a = new Audio(g.ruta), v = { a, k: 0, turno: 0 };
      a.preload = 'auto'; a.loop = g.musica || g.ambiente;
      // Con file:// el navegador puede silenciar por completo una fuente WebAudio de origen opaco.
      if (location.protocol !== 'file:' && this.c.createMediaElementSource) {
        this.c.createMediaElementSource(a).connect(g.musica ? this.musAgua : this.efe);
        v.filtrada = true;
      } else a.preservesPitch = false;
      g.voces.push(v); (g.musica ? this._pistas : g.ambiente ? this._ambientes : this._voces).push(v);
      return v;
    } catch { g.fallo = true; return null; }
  },
  _mezcla(v, musica) {
    const a = v.a, bajo = AguaVista.bajo, bala = Defensa.bala > 0;
    let nivel = v.k;
    if (musica) nivel *= Math.pow(Opciones.musica / 100, 1.5) * (1 - .55 * this.baja);
    if (!v.filtrada) {
      if (!musica) nivel *= Math.pow(Opciones.efectos / 100, 1.5);
      nivel *= this.nivel() * (bajo ? .6 : bala ? .7 : 1);
      if (Juego.estado === 'pausa' || Juego.estado === 'derrota') nivel *= .25;
      const r = bajo ? .72 : bala ? .84 : 1;
      if (a.playbackRate !== r) a.playbackRate = r;
    }
    nivel = limita(nivel, 0, 1);
    if (a.volume !== nivel) a.volume = nivel;
  },
  _tocaArchivo(v, reserva) {
    const turno = ++v.turno, falla = () => {
      if (turno !== v.turno) return;
      v.turno++; v.fallo = true; v.a.pause(); reserva?.();
    };
    v.a.onerror = falla;
    try { v.a.play()?.catch(falla); } catch { falla(); }
  },
  // Voces grabadas de la radio (audio/voces/). La clave sale de quien habla y del texto exacto: si alguien cambia la frase, esa voz deja de
  // sonar y queda el texto, nunca una voz que diga otra cosa. Mientras habla, la música baja (this.baja). «Voces» en Opciones › Sonido
  claveVoz(q, t) { let h = 2166136261; for (const c of q.toLowerCase() + '|' + t) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return h.toString(36); },
  baja: 0, _habla: null,
  _dice(q, t) {
    this._calla(); const d = typeof SONIDOS !== 'undefined' && SONIDOS.voces?.[this.claveVoz(q, t)]; if (!d || !this.listo || Juego.pruebas || !Opciones.voces) return;
    const [f, dura] = d; Interfaz.tRadio = Math.max(Interfaz.tRadio, dura + 0.6);      // el rótulo no se va antes que la voz
    try {
      const a = new Audio('audio/voces/' + f), v = this._habla = { a, q, queda: dura + 3, filtrada: false };
      if (location.protocol !== 'file:' && this.c.createMediaElementSource) {      // por la radio: sin graves ni agudos; Vega, limpia
        const s = this.c.createMediaElementSource(a), g = this.vozG; if (q.toLowerCase() === 'vera') s.connect(g); else { const p = this.c.createBiquadFilter(), b = this.c.createBiquadFilter(); p.type = 'highpass'; p.frequency.value = 240; b.type = 'lowpass'; b.frequency.value = 5200; s.connect(p); p.connect(b); b.connect(g); } v.filtrada = true;
      }
      a.onended = a.onerror = () => { if (this._habla === v) this._habla = null; }; this._nivelVoz(); a.play()?.catch(a.onerror);
    } catch { this._habla = null; }
  },
  _calla() { if (this._habla) { this._habla.a.pause(); this._habla = null; } },
  _nivelVoz() { const v = this._habla; if (!v) return; const n = Math.pow(Opciones.voces / 100, 1.5); v.a.volume = v.filtrada ? 1 : limita(n * this.nivel(), 0, 1); if (v.filtrada) this.vozG.gain.value = n * 1.3; },
  _voces2(dt) {
    const v = this._habla; if (v) { if (Juego.estado === 'jugando') { if (v.para) { v.para = false; v.a.play()?.catch(() => {}); } if ((v.queda -= dt) <= 0 || Interfaz.tRadio <= 0) this._calla(); else Interfaz.tRadio = Math.max(Interfaz.tRadio, 0.4); } else if (Juego.estado === 'menu') this._calla(); else if (!v.para) { v.para = true; v.a.pause(); } this._nivelVoz(); }
    this.baja = limita(this.baja + (this._habla && !this._habla.para ? dt / .25 : -dt / .8), 0, 1);
  },
  _efecto(id, reserva) { if (!this.archivo(id, 1, reserva)) reserva(); },
  archivo(id, volumen = 1, reserva) {
    const g = this._carga('efectos', id);
    if (!g || g.fallo || g.voces[0].a.error || g.voces[0].fallo) return false;
    const libres = v => !v.fallo && !v.a.error && (v.a.paused || v.a.ended);
    let v = g.voces.find(libres);
    if (!v && g.voces.length < 4) v = this._voz(g);
    if (!v || v.a.readyState < 2) return false; // nunca encolar un impacto atrasado
    v.k = volumen; this._mezcla(v, false); v.a.currentTime = 0;
    this._tocaArchivo(v, reserva);
    return true;
  },
  _musica(dt) {
    const j = Jugador, sigue = Juego.estado !== 'menu' && Juego.estado !== 'creditos';
    // solo hay música en las peleas y con los jefes. Aguanta 3 s al acabar, para no cortarse entre dos máquinas, y se va en 2,5
    if (Combate.enCombate()) this._pelea = 3; else if (Juego.estado === 'jugando') this._pelea = Math.max(0, this._pelea - dt);
    // en el título (IX, Continuar, Nueva partida…) suena la música de la ciudad; entra en 1,5 s y se va en 2,5 al empezar a jugar
    const id = Juego.estado === 'menu' ? 'menu' : !sigue ? null : EncargosJefe.actual || Jefe.activo && Jefe.fase > 0 ? 'jefe' : this._pelea > 0 ? 'combate' : null; if (!sigue) this._pelea = 0;
    const pista = id && this._carga('musica', id)?.voces[0], paso = dt / (id === 'menu' ? 1.5 : id ? .4 : 2.5);
    const destino = pista && !pista.fallo && !pista.a.error && pista.a.readyState >= 2 ? pista : null;
    for (const v of this._pistas) {
      if (v !== destino && !v.k) continue;
      v.k = limita(v.k + (v === destino ? paso : -paso), 0, 1);
      this._mezcla(v, true);
      if (v === destino && v.a.paused) this._tocaArchivo(v);
      if (!v.k && v !== destino) { v.turno++; v.a.pause(); }
    }
    const k = limita(this._sintesis + (destino || !id || id === 'menu' ? -paso : paso), 0, 1);       // el acompañamiento fabricado, solo si falta el archivo
    if (k !== this._sintesis) {
      this._sintesis = k;
      this.mus.gain.setTargetAtTime(k * Math.pow(Opciones.musica / 100, 1.5) * .5, this.c.currentTime, .01);
    }
    for (const v of this._voces) if (!v.a.paused && !v.a.ended) this._mezcla(v, false);
  },
  // cuánto suena cada ambiente (0-1), sin tocar nada del juego
  _am: { ciudad: 0, mar: 0, altura: 0, fondo: 0 }, _quiere: { ciudad: 0, mar: 0, altura: 0, fondo: 0 }, _tCosta: 0, _costa: 0,
  _mezclaAmbiente(dt) {
    const A = this._am, j = Jugador, y = j.p.y, menu = Juego.estado === 'menu', bajo = !menu && AguaVista.bajo, dentro = !menu && Interiores.fijo, calla = this._pelea > 0 ? .6 : 1;
    if ((this._tCosta -= dt) <= 0) {       // cuánta agua hay alrededor, dos veces por segundo
      this._tCosta = .5; let n = 0; for (let i = 0; i < 8; i++) { const a = i * PI / 4, s = Math.sin(a), c = Math.cos(a); if (!dentro && Mundo.agua(j.p.x + s * 18, j.p.z + c * 18) !== null) n += 1.4; if (!dentro && Mundo.agua(j.p.x + s * 60, j.p.z + c * 60) !== null) n += .6; } this._costa = Math.min(1, n / 7);
    }
    const alto = tramo(y, 25, 130), U_ = this._quiere;
    U_.fondo = bajo ? .9 : 0; U_.altura = bajo ? 0 : dentro ? .12 : menu ? .55 : .12 + .8 * alto; U_.mar = bajo ? 0 : dentro ? 0 : menu ? .7 : this._costa * (1 - .7 * alto); U_.ciudad = bajo ? 0 : dentro ? .25 : menu ? .3 : (1 - .75 * alto) * (1 - .45 * this._costa);
    for (const id in A) {
      const v = this._carga('ambiente', id)?.voces[0]; A[id] = tiende(A[id], U_[id] * calla, bajo || id === 'fondo' ? .25 : .9, dt); if (!v || v.fallo || v.a.error) continue;
      v.k = A[id] < .004 ? 0 : A[id]; if (v.k && v.a.paused && v.a.readyState >= 2) this._tocaArchivo(v); else if (!v.k && !v.a.paused) { v.turno++; v.a.pause(); } this._mezcla(v, false);
    }
  },
  nivel() { return Math.pow(Opciones.volumen / 100, 1.6) * 1.25; },
  // en el tiempo bala todo suena apagado y grave, como bajo una campana; al acabar vuelve (o al filtro del agua si bucea)
  _bala(si) { if (!this.listo) return; const t = this.c.currentTime; this.filtroAgua.frequency.setTargetAtTime(si ? 1100 : AguaVista.bajo ? 600 : 20000, t, si ? 0.08 : 0.15); this.musAgua.gain.setTargetAtTime(si ? 0.7 : AguaVista.bajo ? 0.6 : 1, t, 0.1); },
  volumen() { if (!this.c) return; const t = this.c.currentTime; this.maestro.gain.setTargetAtTime(this.nivel(), t, 0.05); this.mus.gain.setTargetAtTime(this._sintesis * Math.pow(Opciones.musica / 100, 1.5) * 0.5, t, 0.05); this.efe.gain.setTargetAtTime(Math.pow(Opciones.efectos / 100, 1.5), t, 0.05); },
  // el navegador solo deja sonar tras un clic o una tecla
  despierta() {
    if (Juego.pruebas) return; if (this.c) { if (this.c.state === 'suspended') this.c.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; let c; try { c = this.c = new A(); } catch (e) { return; }
    const G = (v, a) => { const g = c.createGain(); g.gain.value = v; g.connect(a); return g; };
    const com = c.createDynamicsCompressor(); com.threshold.value = -16; com.ratio.value = 4; com.connect(c.destination);
    // bajo el agua (AguaVista): paso bajo de 20 kHz a 600 Hz y la música al 60 %
    const fa = this.filtroAgua = c.createBiquadFilter(); fa.type = 'lowpass'; fa.frequency.value = 20000; fa.Q.value = 0.7; fa.connect(com);
    this.maestro = G(0, fa); this.musAgua = G(1, this.maestro); this.mus = G(0, this.musAgua); this.efe = G(0, this.maestro); this.vozG = G(1, this.maestro);
    // eco de plaza, hecho con ruido que se apaga
    const n = Math.floor(c.sampleRate * 2.2), ir = c.createBuffer(2, n, c.sampleRate), r = azar(9); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (r() * 2 - 1) * Math.pow(1 - i / n, 3); }
    const eco = c.createConvolver(); eco.buffer = ir; const ve = G(0.28, this.maestro); eco.connect(ve); this.eco = eco; const me = G(0.6, eco); this.mus.connect(me);
    const m = c.sampleRate * 3, b = this.ruido = c.createBuffer(1, m, c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < m; i++) { const w = r() * 2 - 1; l = l * 0.97 + w * 0.03; d[i] = w * 0.5 + l * 2.2; }
    const bucle = (tipo, f, q) => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; const fi = c.createBiquadFilter(); fi.type = tipo; fi.frequency.value = f; fi.Q.value = q; const g = G(0, this.efe); s.connect(fi); fi.connect(g); s.start(0, r() * 2); return { f: fi.frequency, g: g.gain }; };
    this.viento = bucle('bandpass', 400, 0.7); this.silba = bucle('bandpass', 1400, 5); this.agua = bucle('bandpass', 900, 0.8); this.fondo = bucle('lowpass', 260, 0.5); this.tela = bucle('bandpass', 190, 1.6); this.lluvia = bucle('highpass', 2600, 0.4); this.goteo = bucle('bandpass', 5200, 1.2); this.hondo = bucle('lowpass', 150, 1.1);
    const motor = c.createOscillator(), filtro = c.createBiquadFilter(), nivel = G(0,this.efe);
    motor.type = 'sawtooth'; motor.frequency.value = 60; filtro.type = 'lowpass'; filtro.frequency.value = 410;
    motor.connect(filtro); filtro.connect(nivel); motor.start();
    this.motor = { f: motor.frequency, g: nivel.gain, turbo: bucle('bandpass',2700,8), fondo: bucle('lowpass',390,1) };
    // colchón de la música: cuatro voces desafinadas
    this.colchon = [0, 1, 2, 3].map(i => { const o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = G(0, this.mus); o.type = 'triangle'; o2.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 500; const g2 = c.createGain(); g2.gain.value = 0.22; o.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); o.detune.value = -5 + i; o2.detune.value = 6 - i; o.start(); o2.start(); return { o, o2, f: f.frequency, g: g.gain }; });
    this.listo = true; this.volumen(); this.acorde(0); this._precarga();
  },
  hz(n) { return 220 * Math.pow(2, (n - 5) / 12); },                                        // mi mayor
  golpe(dura, f0, f1, vol, tipo) {
    if (!this.listo) return; const c = this.c, t = c.currentTime, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.ruido; f.type = tipo; f.Q.value = 0.9; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dura); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(0.04, dura * 0.2)); g.gain.exponentialRampToValueAtTime(0.0006, t + dura); s.connect(f); f.connect(g); g.connect(this.efe); s.start(t, Math.abs(Math.sin(t * 91)) * 2); s.stop(t + dura + 0.05);
  },
  tono(f0, f1, dura, vol) { if (!this.listo) return; const c = this.c, t = c.currentTime, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dura); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dura); o.connect(g); g.connect(this.efe); o.start(t); o.stop(t + dura); },
  clic() { this.tono(2100, 1300, 0.035, 0.07); },      // el paso de un botón a otro en los menús
  // chapa: parciales que no casan entre sí
  metal(f, vol, dura) { if (!this.listo) return; const c = this.c, t = c.currentTime; for (const [k, v] of [[1, 1], [1.53, 0.7], [2.41, 0.45], [3.87, 0.25]]) { const o = c.createOscillator(), g = c.createGain(); o.type = 'square'; o.frequency.value = f * k; g.gain.setValueAtTime(vol * v * 0.3, t); g.gain.exponentialRampToValueAtTime(0.0005, t + dura * (1.1 - v * 0.3)); o.connect(g); g.connect(this.efe); g.connect(this.eco); o.start(t); o.stop(t + dura * 1.1); } },
  // dos toques que suben durante el aviso
  aviso(a, b, tipo, vol) { this.toques([[0, a], [0.28, (a + b) / 2], [0.48, b]], tipo, vol); },
  // toques sueltos: [[espera en s, frecuencia], ...]
  toques(lista, tipo, vol) { if (!this.listo) return; const c = this.c, t = c.currentTime; for (const [d, f] of lista) { const o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t + d); g.gain.linearRampToValueAtTime(vol, t + d + 0.01); g.gain.exponentialRampToValueAtTime(0.0005, t + d + 0.13); o.connect(g); g.connect(this.efe); o.start(t + d); o.stop(t + d + 0.15); } },
  // bocina de barco, grave y con dos notas
  sirena() { if (!this.listo) return; const c = this.c, t = c.currentTime; for (const [f, v] of [[55, 0.5], [82.6, 0.32], [110.6, 0.16]]) { const o = c.createOscillator(), g = c.createGain(), q = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.94, t); o.frequency.linearRampToValueAtTime(f, t + 0.3); q.type = 'lowpass'; q.frequency.value = 520; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 0.6, t + 0.25); g.gain.setValueAtTime(v * 0.6, t + 1.3); g.gain.exponentialRampToValueAtTime(0.0006, t + 2.3); o.connect(q); q.connect(g); g.connect(this.efe); g.connect(this.eco); o.start(t); o.stop(t + 2.4); } },
  // campana de vidrio
  nota(i, vol, espera = 0, dura = 1.3) {
    if (!this.listo) return; const c = this.c, t = c.currentTime + espera, f = this.hz(12 + this.escala[i]);
    for (const [k, v, d] of [[1, 1, 1], [2.01, 0.35, 0.6], [3.98, 0.12, 0.3]]) { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f * k; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol * v, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0005, t + dura * d); o.connect(g); g.connect(this.efe); g.connect(this.eco); o.start(t); o.stop(t + dura * d + 0.05); }
  },
  acordes: [[-12, 0, 7, 16], [-15, -3, 4, 12], [-8, 4, 7, 14], [-17, -5, 7, 11]],
  acorde(i) { const a = this.acordes[i], t = this.c.currentTime; this.colchon.forEach((v, k) => { v.o.frequency.setTargetAtTime(this.hz(a[k]), t, 0.35); v.o2.frequency.setTargetAtTime(this.hz(a[k]), t, 0.35); }); this.ac = a; },
  // arpegio por delante del reloj: entra con la velocidad y la racha
  _pulso(t, n, fuerza) {
    const c = this.c, a = this.ac, o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter(), orden = [0, 2, 3, 1, 2, 3, 2, 1]; o.type = 'triangle'; o.frequency.value = this.hz(a[orden[n % 8]] + 12); f.type = 'lowpass'; f.frequency.value = 700 + fuerza * 2600; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.16 * fuerza, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0008, t + 0.3); o.connect(f); f.connect(g); g.connect(this.mus); o.start(t); o.stop(t + 0.33);
    if (fuerza > 0.45 && n % 4 === 0) { const b = c.createOscillator(), h = c.createGain(); b.frequency.setValueAtTime(110, t); b.frequency.exponentialRampToValueAtTime(44, t + 0.13); h.gain.setValueAtTime(0.34 * fuerza, t); h.gain.exponentialRampToValueAtTime(0.001, t + 0.22); b.connect(h); h.connect(this.mus); b.start(t); b.stop(t + 0.25); }
    if (fuerza > 0.6 && n % 2 === 1) { const s = c.createBufferSource(), q = c.createBiquadFilter(), h = c.createGain(); s.buffer = this.ruido; q.type = 'highpass'; q.frequency.value = 7000; h.gain.setValueAtTime(0.05 * fuerza, t); h.gain.exponentialRampToValueAtTime(0.0005, t + 0.05); s.connect(q); q.connect(h); h.connect(this.mus); s.start(t, 0.3); s.stop(t + 0.06); }
  },
  // cada capa entra y sale al empezar un compás, según lo que pasa
  _capas() {
    const j = Jugador, F = this.fuerza, com = (Combate.enCombate() || OlaCero.corre || j.modo === 'rompiente') && Juego.estado === 'jugando', tren = Trenes.arriba(j), o = Guion.fase === 'olas';
    this.capa = { bajo: com || tren || F > 0.3, pulso: F > 0.12, caja: com || tren, melodia: com || tren || F > 0.62 || o, comb: com };
  },
  _toca(t, n) {
    const K = this.capa, c = this.c, a = this.ac, p = n % 16, son = (tipo, f, v, d, corte) => { const o = c.createOscillator(), g = c.createGain(), q = c.createBiquadFilter(); o.type = tipo; o.frequency.value = f; q.type = 'lowpass'; q.frequency.setValueAtTime(corte, t); q.frequency.exponentialRampToValueAtTime(Math.max(120, corte * 0.3), t + d); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0007, t + d); o.connect(q); q.connect(g); g.connect(this.mus); o.start(t); o.stop(t + d + 0.02); };
    if (K.bajo && (K.comb ? [0, 3, 6, 8, 11, 14] : [0, 6, 8, 14]).includes(p)) son('sawtooth', this.hz(a[0] + (p === 14 ? 12 : 0)), K.comb ? 0.24 : 0.17, 0.3, K.comb ? 900 : 520);
    if (K.caja) { const ru = (v, d, f, ty) => { const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.ruido; q.type = ty; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0006, t + d); s.connect(q); q.connect(g); g.connect(this.mus); s.start(t, (n % 7) * 0.3); s.stop(t + d + 0.02); }; if (p % 8 === 4) ru(0.26, 0.16, 1700, 'bandpass'); if (p % 2) ru(0.07, 0.05, 6500, 'highpass'); if (p === 15) ru(0.14, 0.09, 1200, 'bandpass'); if (p % 8 === 0 || p === 10) { const b = c.createOscillator(), h = c.createGain(); b.frequency.setValueAtTime(130, t); b.frequency.exponentialRampToValueAtTime(42, t + 0.14); h.gain.setValueAtTime(0.42, t); h.gain.exponentialRampToValueAtTime(0.001, t + 0.24); b.connect(h); h.connect(this.mus); b.start(t); b.stop(t + 0.26); } }
    if (K.melodia) { const M = [[9, 0, 0, 7, 0, 0, 5, 0, 4, 0, 0, 5, 0, 0, 0, 0], [7, 0, 0, 5, 0, 0, 4, 0, 2, 0, 4, 0, 0, 0, 0, 0], [9, 0, 0, 7, 0, 0, 10, 0, 9, 0, 0, 7, 0, 5, 0, 0], [8, 0, 0, 7, 0, 0, 5, 0, 7, 0, 0, 0, 0, 0, 0, 0]][Math.floor(n / 16) % 4][p]; if (M) son('triangle', this.hz(this.escala[M] + 12), 0.15, 0.55, 2800); }
  },
  // lluvia, fondo del mar con burbujas y el agua que mueve cada patada al bucear. La señal cambia despacio: nada de esto avisa de nada
  tBurb: 0, pata: 0,
  _ambiente(dt, pon, juega) {
    const j = Jugador, bajo = juega && AguaVista.bajo, ll = juega && Neon.activo && !Interiores.actual ? Neon.lluvia || 0 : 0;
    pon(this.lluvia.g, bajo ? 0 : ll * 0.05, 0.6); pon(this.goteo.g, bajo ? 0 : ll * 0.03, 0.6); pon(this.hondo.g, bajo ? 0.2 : 0, 0.3); pon(this.hondo.f, 130 + 40 * Math.sin(this.c.currentTime * 0.37), 0.4);
    if (ll > .8 && (this.tTrueno = (this.tTrueno ?? 9) - dt) <= 0) { this.tTrueno = 14 + Math.abs(Math.sin(this.c.currentTime * 3.1)) * 22; this.golpe(0.22, 130, 45, 2.6, 'lowpass'); }       // truenos lejanos, sin relámpago
    if (!bajo) { this.pata = 0; return; }
    const m = Math.floor(Vera.fPata / Math.PI); if (m !== this.pata) { this.pata = m; const v = Math.min(1, j.vel() / 6); this.golpe(0.32, 260, 900 + 500 * v, 0.05 + 0.13 * v, 'bandpass'); }
    if ((this.tBurb -= dt) <= 0) { this.tBurb = 0.5 + Math.abs(Math.sin(this.c.currentTime * 7.3)) * 1.6; const f = 380 + Math.abs(Math.sin(this.c.currentTime * 31)) * 500; this.tono(f, f * 2.1, 0.09, 0.05); if (f > 600) this.tono(f * 1.3, f * 2.6, 0.07, 0.035); }
  },
  fotograma(dt) {
    if (!this.listo || this.c.state !== 'running') return;
    this._voces2(dt); this._musica(dt); this._mezclaAmbiente(dt);
    const j = Jugador, t = this.c.currentTime, juega = Juego.estado === 'jugando', v = juega ? j.vel() : 0, k = tramo(v, 6, 60), pon = (p, x, s = 0.08) => p.setTargetAtTime(x, t, s);
    const conduce = juega && j.modo === 'moto', motor = this.motor;
    pon(motor.f,60+160*Math.min(1,v/CFG.moto.turbo)); pon(motor.g,conduce ? .105 : 0);
    pon(motor.turbo.g,conduce && Moto.turbo ? .16 : 0); pon(motor.fondo.g,conduce ? .12 : 0);
    pon(this.viento.g, 0.01 + k * k * 0.6); pon(this.viento.f, 280 + k * 900); pon(this.silba.g, k * k * 0.05); pon(this.silba.f, 900 + k * 1500 + Math.sin(t * 1.7) * 120);
    pon(this.agua.g, juega && j.modo === 'ola' ? 0.34 : conduce && Moto.acuatica && !Moto.aire ? .22*Math.min(1,v/22) : 0, 0.05); pon(this.agua.f, 600 + (j.modo === 'ola' ? Ola.a * 500 + Ola.v * 12 : 0)); const ola0 = OlaCero.activa && OlaCero.rompe < 0.5 ? 0.25 + 0.95 * (1 - tramo(OlaCero.hueco(), 40, 260)) : 0; pon(this.fondo.g, 0.03 + ola0 + (Dibujo.oleaje ? 0.22 + 0.14 * Math.sin(t * 0.8) : 0), 0.4); pon(this.fondo.f, 260 + ola0 * 260, 0.4); pon(this.tela.g, (j.modo === 'aire' || j.modo === 'bruma') && juega ? k * 0.3 * (0.6 + 0.4 * Math.sin(t * 34)) : 0, 0.02);
    if (juega && j.modo === 'suelo' && v > 1.5) { this.paso += dt * (v > 12 ? 5.4 : 3.6); if (this.paso > 1) { this.paso = 0; this.golpe(0.06, j.agua ? 2200 : 700, 260, 0.11, 'bandpass'); } }
    this.fuerza = tiende(this.fuerza || 0, juega ? limita(k * 0.7 + Math.min(j.racha, 10) * 0.05 + (Combate.enCombate() ? 0.35 : 0), 0, 1) : 0, 1.2, dt);
    this.colchon.forEach((q, i) => { pon(q.g, [0.16, 0.12, 0.09, 0.07][i], 0.5); pon(q.f, 320 + this.fuerza * 1500 + Math.sin(t * 0.2 + i) * 90, 0.3); });
    this._ambiente(dt, pon, juega);
    const neg = 60 / 104 / 2; if (this.reloj < t) { this.reloj = t + 0.05; this.n = this.n || 0; }
    while (this.reloj < t + 0.12) { if (this.n % 16 === 0) { this.acorde(Math.floor(this.n / 16) % 4); } if (this.n % 8 === 0 || !this.capa) this._capas(); if (juega && this._sintesis) this._toca(this.reloj, this.n); if (this._sintesis && this.fuerza > 0.12) this._pulso(this.reloj, this.n, this.fuerza); this.n++; this.reloj += neg; }
  },
};
