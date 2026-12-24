// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · la marca personal usa las mismas coordenadas en metros que el plano de Marabrava.
'use strict';
const Destinos = {
  TREN: 'M-12 -14H12V9H-12Z M-12 0H12 M-7 9L-12 16 M7 9L12 16',   // símbolo de estación, aquí y en el minimapa
  TIENDA: 'M-15 -4L-10 -13H10L15 -4Z M-11 -4V12H11V-4 M0 12V3H6V12',
  // Acera delante de escaparates iluminados en la ciudad de fábrica.
  tiendas: [
    { x: -238.7, z: 413.6, nombre: 'Tienda del Vergel' },
    { x: 209.5, z: -70.8, nombre: 'Tienda de Las Agujas' },
    { x: 506.8, z: 209.8, nombre: 'Tienda de La Lonja' },
  ],
  x: 0, z: 0, proyeccion: {},
  valida(d) {
    if (!d || !Number.isFinite(d.x) || !Number.isFinite(d.z) || d.x < -690 || d.x > 710 || Math.abs(d.z)>640) return null;
    return { x: d.x, z: d.z };
  },
  cerca(x,z) {
    for (const e of Ciudad.ESTACIONES) if (Math.hypot(x-e.x,z-e.z)<=CFG.mapa.radio) return e;
    for (const t of this.tiendas) if (Math.hypot(x-t.x,z-t.z)<=CFG.mapa.radio) return t;
    return null;
  },
  estacion(d) { return d && Ciudad.ESTACIONES.find(e => e.x===d.x && e.z===d.z); },
  banco(d) { return d && Ciudad.bancos.find(b => b.x===d.x && b.z===d.z); },
  elige(x,z) {
    const p = Guardado.partida, d = p.destino, sitio = this.cerca(x,z);
    if (d && (Math.hypot(x-d.x,z-d.z)<=CFG.mapa.quitar || sitio && sitio.x===d.x && sitio.z===d.z)) p.destino = null;
    else p.destino = this.valida(sitio || {x:Math.round(x),z:Math.round(z)});
    Guardado.guarda();
  },
  siguienteBanco() {
    const p = Guardado.partida, b = this.banco(p.destino), e = b?.e || this.estacion(p.destino);
    if (!e) return;
    const bancos = Ciudad.bancos.filter(q => q.e===e), q = bancos[bancos.indexOf(b)+1] || e;
    p.destino = {x:q.x,z:q.z}; Guardado.guarda();
  },
  puedeViajar(e) {
    return !!e && Guardado.partida.estaciones.includes(e.id) && !Interiores.fijo && !Misiones.id &&
      Estaciones.paradas() && !Combate.enCombate() && !Jugador.ventana &&
      !(Estaciones.dentro && Estaciones.parada(Estaciones.hueco)===e);
  },
  viaja() {
    const e = this.estacion(Guardado.partida.destino);
    if (!this.puedeViajar(e)) return false;
    if (Estaciones.dentro) return Estaciones.viaja(e.id);
    // Lado de la escalera, a la altura de un banco y fuera de los círculos de misión.
    const j = Jugador, b = Ciudad.bancos.find(q => q.e===e && (e.eje==='z' ? q.x-e.x : q.z-e.z)*e.lado>0);
    const x = b.x+Math.sin(b.rumbo), z = b.z-Math.cos(b.rumbo);
    if (Mundo.dentro(x,b.y+.02,z,CFG.cuerpo.radio,CFG.cuerpo.alto)>=0) return false;
    if (j.modo==='moto') Moto.baja('pie');
    if (Ola.abierta) Ola.cierra(j);
    j.acabaPlaneo(); Estaciones.levanta(); Calle.retira();
    const vida=j.vida, marea=j.marea;
    Juego.coloca(x,b.y+.02,z,b.rumbo); j.vida=vida; j.marea=marea;
    Interiores.tFunde=CFG.estaciones.viaje; Juego.apuntaLugar(); Eventos.emite('viajeRapido',e);
    return true;
  },
  empieza() {
    const svg=$('mapa-isla');
    svg.addEventListener('click', ev => {
      const d=Guardado.partida.destino;
      if (d && ev.target?.closest('#mapa-destino')) {
        this.mueve(d.x,d.z); this.marca(); return;
      }
      // La isla puede tener bandas vacías al cambiar la relación de aspecto.
      const q = new DOMPoint(ev.clientX,ev.clientY).matrixTransform(svg.getScreenCTM().inverse());
      if (!this.valida({x:q.x,z:q.y})) return;
      this.mueve(q.x,q.y); this.marca();
    });
    $('btn-marcar').onclick=()=>this.marca();
    $('btn-banco').onclick=()=>{ this.siguienteBanco(); this.pinta(); };
    $('btn-viajar').onclick=()=>{
      if (!this.viaja()) return;
      Interfaz.directo=false; Interfaz.vuelve(); Interfaz.sigue();
    };
  },
  abre(origen) {
    const p=Guardado.partida, d=p.destino || origen;
    const icono = (q,forma,color) => `<g transform="translate(${q.x} ${q.z})"><title>${q.nombre}</title><circle r="26" fill="#0a2029" stroke="${color}" stroke-width="5"/><path d="${forma}" fill="none" stroke="${color}" stroke-width="4" stroke-linejoin="round"/></g>`;
    $('mapa-lugares').innerHTML = Ciudad.ESTACIONES.map(e=>icono(e,this.TREN,p.estaciones.includes(e.id)?'#ffc069':'#dffcf4')).join('') +
      this.tiendas.map(t=>icono(t,this.TIENDA,'#dffcf4')).join('');
    this.mueve(d.x,d.z); this.pinta();
  },
  activa() { return Interfaz.pila.at(-1)?.id==='mapa' && !$('mapa-cuerpo').hidden; },
  mueve(x,z) {
    this.x=limita(x,-690,710); this.z=limita(z,-640,640);
    $('mapa-cursor').setAttribute('transform',`translate(${this.x} ${this.z})`);
    const q=this.cerca(this.x,this.z), d=Guardado.partida.destino;
    const quitar=d && (Math.hypot(this.x-d.x,this.z-d.z)<=CFG.mapa.quitar || q && q.x===d.x && q.z===d.z);
    const texto=(quitar?'Quitar':'Marcar')+(q?' · '+q.nombre:'');
    if ($('btn-marcar').textContent!==texto) $('btn-marcar').textContent=texto;
  },
  palanca(x,z,dt) {
    const b=$('btn-marcar');
    if (document.activeElement!==b) b.focus();
    this.mueve(this.x+x*CFG.mapa.cursor*dt,this.z+z*CFG.mapa.cursor*dt);
  },
  marca() { this.elige(this.x,this.z); this.pinta(); },
  pinta() {
    const p=Guardado.partida, d=p.destino, e=this.estacion(d), b=this.banco(d), g=$('mapa-destino');
    g.style.display=d?'':'none';
    if (d) g.setAttribute('transform',`translate(${d.x} ${d.z})`);
    const indice=b ? Ciudad.bancos.filter(q=>q.e===b.e).indexOf(b)+1 : 0;
    const nombre=e ? 'Estación de '+e.nombre : b ? b.e.nombre+' · Banco '+indice :
      d && this.tiendas.find(q=>q.x===d.x && q.z===d.z)?.nombre || 'Punto marcado';
    const origen=Interiores.actual?.puerta || Jugador.p;
    $('mapa-sitio').textContent=d ? nombre+' · '+Math.round(Math.hypot(origen.x-d.x,origen.z-d.z))+' m'+
      (e && !p.estaciones.includes(e.id)?' · Sin visitar':'') : 'Elige un destino';
    $('btn-viajar').hidden=!this.puedeViajar(e);
    $('btn-banco').hidden=!e && !b;
    $('btn-banco').textContent=indice===4?'Estación':'Banco '+(indice+1);
    this.mueve(this.x,this.z);
  },
  hud(oculta, mx, my) {
    const d=Guardado.partida.destino, marca=$('hud-destino'), brujula=$('hud-brujula');
    if (!d || oculta || Interiores.fijo) {
      if (!brujula.hidden) brujula.hidden=marca.hidden=true;
      return;
    }
    const p=Jugador.p, dx=d.x-p.x, dz=d.z-p.z, metros=Math.round(Math.hypot(dx,dz));
    const q=this.proyeccion;
    if (this.punto!==d) {
      this.punto=d;
      const rampa=Mundo.enRampa;
      this.altura=this.estacion(d) || this.banco(d) ? CFG.tren.alto+.3 : Mundo.alturaBajo(d.x,d.z,500);
      Mundo.enRampa=rampa;
    }
    const visible=Interfaz.proyecta(d.x,this.altura+2,d.z,q) && q.x>42 && q.x<innerWidth-42 && q.y>85 && q.y<innerHeight-30;
    brujula.hidden=false; marca.hidden=!visible;
    if (visible) {
      if (Math.abs(q.x-mx)<68 && Math.abs(q.y-my)<65) q.x+=q.x<innerWidth/2?70:-70;
      marca.style.left=Math.round(q.x)+'px'; marca.style.top=Math.round(q.y)+'px';
    }
    brujula.firstElementChild.style.transform='rotate('+(Math.atan2(dx,-dz)-Math.atan2(Camara.fx,-Camara.fz))+'rad)';
    if (this.metros!==metros) {
      this.metros=metros; brujula.lastElementChild.textContent=marca.lastElementChild.textContent=metros+' m';
    }
  },
};
