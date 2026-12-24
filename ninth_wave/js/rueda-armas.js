// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// La cruceta se mide en tiempo real antes de aplicar la escala. El eje izquierdo sigue en Entrada.
'use strict';
const RuedaArmas = {
  abierta: false, hueco: 0, indice: -1, lista: [],
  disponible() { return Juego.estado === 'jugando' && !Entrada.bloqueada && !Guion.fase && !Juego.escena && Jugador.modo !== 'moto'; },
  abre() {
    if (!this.disponible()) return;
    this.lista = Object.keys(ARMAS).filter(id => Armas.tiene(id));
    if (this.lista.length < 5) return;   // todavía no hay rueda: al soltar, la cruceta pide la moto (Entrada.sinRueda)
    this.abierta = true; this.hueco = 0; this.indice = -1;
    Entrada.cx = Entrada.cy = 0;
    this.pinta();
  },
  apunta(x,y,m) {
    if (!this.abierta) return;
    if (!this.disponible()) { this.cierra(false); return; }
    if (m < 0.4) return;
    const n = this.lista.length, i = (Math.round(Math.atan2(x,-y)*n/TAU)+n)%n;
    if (i !== this.indice) { this.indice = i; this.pinta(); }
  },
  boton(i) {
    if (!this.abierta) return false;
    if (i === 2 || i === 3) { this.hueco = i-2; this.pinta(); return true; }
    if (i === 1) { this.cierra(false); return true; }
    return i === 0 || i === 14 || i === 15;   // A no salta con la rueda abierta
  },
  cierra(confirma) {
    if (!this.abierta) return;
    this.abierta = false; $('rueda-armas').hidden = true;
    if (confirma && this.disponible() && this.indice >= 0 && Armas.pon(this.lista[this.indice],this.hueco)) {
      Combos.cambio = true; Guardado.guarda();
    }
    this.indice = -1;
  },
  pinta() {
    const e = $('rueda-armas'), n = this.lista.length;
    const iconos = this.lista.map((id,i) => {
      const t = TAU*i/n, x = 50+39*Math.sin(t), y = 50-39*Math.cos(t);
      return '<span class="rueda-opcion' + (i === this.indice ? ' elegida' : '') + '" style="left:' + x + '%;top:' + y +
        '%"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="' + ARMAS[id].icono + '"/></svg></span>';
    }).join('');
    const arma = this.lista[this.indice], huecos = ['Ligero','Fuerte'].map((t,i) =>
      '<span class="' + (i === this.hueco ? 'destino' : '') + '">' + Controles.glifo(i+2) + ' ' + t + '</span>').join('');
    e.innerHTML = '<div class="rueda-disco">' + iconos + '<div class="rueda-centro"><b>' +
      (arma ? ARMAS[arma].nombre : 'Armas') + '</b>' + huecos + '</div></div><div class="rueda-pie">' +
      (arma ? 'Suelta para equipar · ' + Controles.glifo(1) + ' Cancelar' : 'Elige con la palanca derecha') + '</div>';
    e.hidden = false;
  },
};
