// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · tabla de sonidos (docs/FUTURO-SONIDO.md). Es el único sitio donde se dice qué archivo suena para cada cosa.
// Vacío ('') = el sonido fabricado de siempre. Para usar un archivo, déjalo en audio/efectos/ o audio/musica/ y escribe aquí
// su nombre (por ejemplo 'golpe-bajamar.ogg'). No hace falta tocar nada más: si el archivo no carga, vuelve el fabricado.
'use strict';
const SONIDOS = {
  efectos: {
    // golpes de cada arma (ligero, fuerte y el golpe propio) y al tocar a una máquina
    'golpe-patadas': 'golpe-patadas.ogg', 'golpe-patadas-fuerte': 'golpe-patadas.ogg', 'golpe-patadas-propio': 'golpe-patadas.ogg',
    'golpe-bajamar': 'golpe-bajamar.ogg', 'golpe-bajamar-fuerte': 'golpe-bajamar-fuerte.ogg', 'golpe-bajamar-propio': 'golpe-bajamar-fuerte.ogg',
    'golpe-una': 'golpe-una.ogg', 'golpe-una-fuerte': 'golpe-una.ogg', 'golpe-una-propio': 'golpe-una.ogg',
    'impacto-patadas': 'impacto-patadas.ogg', 'impacto-bajamar': 'impacto-bajamar.ogg', 'impacto-una': 'impacto-una.ogg', 'onda-una': '',
    'golpe-palamar': 'golpe-palamar.ogg', 'golpe-palamar-fuerte': 'golpe-palamar.ogg', 'golpe-palamar-propio': 'golpe-palamar.ogg', 'impacto-palamar': 'impacto-palamar.ogg',
    'golpe-tanido': 'golpe-tanido.ogg', 'golpe-tanido-fuerte': 'golpe-tanido.ogg', 'golpe-tanido-propio': 'golpe-tanido.ogg', 'impacto-tanido': 'impacto-tanido.ogg', 'campanada-tanido': 'impacto-tanido.ogg',
    'golpe-farola': 'golpe-farola.ogg', 'golpe-farola-fuerte': 'golpe-farola.ogg', 'golpe-farola-propio': 'golpe-farola.ogg', 'impacto-farola': 'impacto-farola.ogg',
    // combos y movimientos del combate
    'barrido': 'golpe-palamar.ogg', 'giro': 'golpe-bajamar-fuerte.ogg', 'estocada': 'golpe-bajamar.ogg', 'golpe-pesado': 'golpe-una.ogg', 'lanzador': 'golpe-bajamar-fuerte.ogg', 'remate-aereo': '',
    // salto y agua al mantener (DISENO-SALTO-OLA §4.3)
    'doble-salto': 'doble-salto.ogg', 'carga-agua': '', 'golpe-de-mar': 'golpe-de-mar.ogg', 'desplome': '', 'desplome-onda': 'desplome-onda.ogg',
    'intercambia': '', 'esquiva': 'esquiva.ogg', 'esquiva-perfecta': '', 'contraataque': '', 'surtidor': 'surtidor.ogg', 'surtidor-golpe': '',
    // Jefes opcionales. Por ejemplo, 'bonanza-filo.ogg' en audio/efectos/.
    'jefe-aviso-blanco': '', 'jefe-aviso-rojo': '', 'bonanza-filo': '', 'bonanza-abanico': '',
    'bonanza-caida': '', 'bonanza-zozobra': '',
    'calado-cable-1': '', 'calado-cable-2': '', 'calado-cable-3': '', 'calado-cadena': '',
    'calado-grua': '', 'calado-barrido': '', 'calado-vuelco': '',
    'golpe-sargazo': 'golpe-sargazo.ogg', 'golpe-sargazo-fuerte': 'golpe-sargazo.ogg', 'golpe-sargazo-propio': 'golpe-sargazo.ogg', 'impacto-sargazo': 'impacto-sargazo.ogg',
    'cofre-laton': '',
    'sospecha-1': '', 'sospecha-2': '', 'sospecha-3': '', 'visto': '', 'pierde': '', 'golpe-silencioso': 'golpe-silencioso.ogg',
    'desvio': 'desvio.ogg',
    // máquinas
    'rompe': 'rompe.ogg', 'escudo': '', 'herida': '',
    // escora y avisos (H5.2b): vuelco, remate, aviso blanco (una nota aguda), aviso rojo (dos graves) y corte de un blanco
    'zozobra': 'zozobra.ogg', 'remate': 'remate.ogg', 'aviso-blanco': '', 'aviso-rojo': '', 'corte': '',
  },
  // música: en la pantalla del título (la primera que hubo, que Raül pidió recuperar ahí el 2026-12-23), en las peleas y con los jefes.
  // Jugando fuera de las peleas suena el ambiente
  musica: { menu: 'ciudad.ogg', combate: 'combate.ogg', jefe: 'jefe.ogg' },
  // sonido ambiente, en bucle y mezclado según dónde está Vega (Sonido._mezclaAmbiente). Lo hace audio/ambiente.py
  ambiente: { ciudad: 'ciudad.ogg', mar: 'mar.ogg', altura: 'altura.ogg', fondo: 'fondo.ogg' },
  // voces de la radio, en audio/voces/: clave de Sonido.claveVoz → [archivo, segundos]. La escribe audio/generar.py; no se edita a mano
  voces: {},
};
