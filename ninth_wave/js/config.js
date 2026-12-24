// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · todos los números que se ajustan jugando. Unidades: metros, segundos y grados (salvo donde dice rad).
// Ejes: x al este, y hacia arriba, z al sur. Rumbo 0 = norte (−z); crece hacia el este.
'use strict';
const CFG = {
  semilla: 1907,
  mapa: { cursor: 610, radio: 30, quitar: 20 },
  // minimapa: m del centro al borde a pie y a toda velocidad; m hasta los que enseña una máquina; px por m del lienzo
  minimapa: { radio: 90, lejos: 190, maquinas: 80, escala: 1.5 },
  paso: 1 / 120,          // simulación a paso fijo
  subpasosMax: 8,         // por fotograma; lo que sobre se olvida

  experiencia: {
    maximo: 20, base: 100, incremento: 30, filas: [1, 5, 10, 15],
    misiones: { m1: 150, m2: 200, m3: 250, m4: 250, m5: 300, m6: 500, m7: 400 },
    maquinas: { boya: 10, remora: 8, raya: 15, sirena: 25, cizalla: 40, ancla: 30, erizo: 12, percebe: 30 },
    marcas: [100, 70, 40], patrulla: 80, carta: 30, perla: 2, cofre: 60,
    limpias: 60, ventana: 600, aviso: 2, agrupa: 0.3,
  },
  habilidades: {
    buceo: 1.3, delfin: 3, bruma: 3.5, estela: 4, vida: 25, cuarto: 22, lenta: 1.2,
    umbral: 20, cura: 15, dura: 4, remate: 2, extra: 1.5, relevo: 25,
    esquivas: 4, contra: 2, escora: 1.3, lanzador: 0.2, surtidor: 36,
  },
  farola: {
    alcance: 4.5, carga: 12, luz: 15,
    ligera: { dano: [14, 14, 20], cada: 0.32, escora: 10 },
    fuerte: { dano: [24], cada: 0.5, escora: 16 },
  },

  sigilo: {
    llena: 1, cerca: 4, mira: 12, espera: 1.5, vacia: .25, recelo: 30, grupo: 12, grupoVe: 25,
    luz: 30, lejos: 120, dibuja: 60, aviso: 1.5, testigo: 15, premio: 50, giro: 120, paso: .25,
    tipos: {
      boya: { cono: 110, alcance: 26, arriba: 60, abajo: 60, oye: 1, pierde: 3, busca: 10 },
      raya: { cono: 70, alcance: 34, arriba: 10, abajo: 50, oye: .7, pierde: 2, busca: 8 },
      ancla: { cono: 120, alcance: 16, arriba: 30, abajo: 40, oye: 1.2, pierde: 4, busca: 12 },
      sirena: { cono: 50, alcance: 32, arriba: 20, abajo: 45, oye: .5, pierde: 2, busca: 6 },
      cizalla: { cono: 90, alcance: 22, arriba: 30, abajo: 40, oye: 1.4, pierde: 4, busca: 14 },
      erizo: { cono: 100, alcance: 20, arriba: 40, abajo: 30, oye: 1.2, pierde: 3, busca: 10 },
      percebe: { cono: 60, alcance: 30, arriba: 40, abajo: 40, oye: .6, pierde: 3, busca: 8 },
      rompeolas: { cono: 90, alcance: 12, arriba: 30, abajo: 30, oye: 1, pierde: 1.5, busca: 0 },
    },
  },
  espalda: { angulo: 120, agachada: 210, dist: 3, alto: 1.8, altoAgachada: 3.2, arribaMin: .5, arribaMax: 7, arribaDist: 2.2, acerca: 1,
    entra: .12, contacto: .24, fin: .62, grandes: .6, marea: 10, xp: 1.5, pausa: 8, testigo: .5 },
  agacha: { alto: 1.1, vel: 2.4, acel: 30, frena: 40, tras: 0.25, remonta: 0.6, k: 0.12, camara: 1.2, acercaCam: 10,
    // deslizarse (v20261223v): agacharse corriendo a más de «desde» m/s. Vega resbala «dura» s sin perder casi velocidad y pasa por debajo de lo bajo
    desliza: { desde: 12, dura: 0.8, frena: 9, giro: 70, fin: 5, radio: 3.2, dano: 12, escora: 70, marea: 5 } },      // radio, daño y escora: la barrida al pulsar golpe resbalando
  cuerpo: { radio: 0.45, alto: 1.8 },

  suelo: {
    carrera: 10, esprint: 17, arranque: 40, primerApoyo: 3.5, aceleracion: 125, frenada: 110, frenaGolpe: 60, giro: 900, vuelta: 120, conservaVuelta: 0.72,
    sobrevelocidad: 9,    // frenada suave si llega más deprisa de lo que corre y sigue empujando
    sobrevelocidadSuelta: 32,
    anticipo: 0.18,   // el salto, en saltoOla; «anticipo»: pulsación guardada en el agua y en la pared
    pegado: 0.55,         // escalón o cuesta abajo que sigue sin despegar
  },

  aire: {
    gravedadSube: 22, gravedadBaja: 28, picado: 1.5,
    rozamiento: 0.002,
    giro: 150,            // °/s
    aceleracion: 14, acelHasta: 16, frenada: 18,
    velMax: 62, velMaxPicado: 70,
  },

  ola: {
    giroVertical: 1.2,    // rad/s con el ángulo ya plano
    giroExtra: 1.5,       // se suma (por rad) cuando se entra muy en picado, para no hundirse
    empuje: 22, gravedad: 22, rozamiento: 0.0035,
    velMin: 10, velEntrada: 16, velMax: 62, tEntrada: 0.2,
    rumbo: 120,           // °/s hacia donde mira la cámara
    anguloEntradaMax: 24, // si se abre subiendo, se aplana hasta aquí
    anguloSuelta: 62,     // se suelta sola
    limpiaMin: 27, limpiaMax: 58,
    ayudaMin: 20, ayudaMax: 61.9,
    premio: 7, premioMarea: 5,
    devuelveEspuma: 1,    // una salida limpia devuelve la carga gastada
    alturaPlena: 45, alturaNada: 110,   // la marea sale de la ciudad: muy por encima de los tejados empuja poco y no devuelve carga
    reabre: -45,          // con Espacio aún pulsado, la siguiente se abre sola al caer así (grados)
    despejeSuelo: 1.2, mira: 0.25,
    haciaPared: 0.8,
    sueloVel: 26, sueloAngulo: 58, sueloGiro: 3.2,
  },

  espuma: { cargas: 3, roce: 12, cada: 0.35 },

  pared: {
    lateral: 18, arriba: 15, dura: 2.6, resbala: 4, decae: 0.6, aguanta: 0.8, empujon: 7, empujonY: 7,   // tras «aguanta» segundos resbalando, se suelta sola con un saltito
    saltoFuera: 14, saltoArriba: 13, conserva: 0.85,
    impulso: 25,          // Espacio empujando hacia la pared: ola vertical (gasta Espuma)
    velMinEntrar: 3, remate: 8.5, remateFuera: 7, descanso: 0.25,
  },

  bruma: { cae: 5, min: 18, max: 30, pierde: 6, acelera: 14, empuja: 0.5 },   // empuja: lo que dura un toque (s)

  geiser: { coste: 25, vel: 34, conserva: 0.7, desdePlaneo: .05, descanso: 0.35 },

  // ---- combate (GDD §5 y §6)
  golpe: {
    suelo: [10, 10, 18], cada: 0.28, encadena: 0.75, alcance: 2.9, avanza: 13,   // tres toques; cada uno da un paso largo
    busca: 4.6, engancha: 15,                                                    // en el suelo, más lejos que «busca» salta hacia él
    aire: 22, aireDist: 22, aireAngulo: 35, velMin: 40, velMax: 60, dura: 0.75,  // en el aire se lanza al más centrado
    rebote: 14.5, conserva: 0.62, descanso: 0.12, vacio: 0.35,
    ola: 30, olaRadio: 7, embate: 18, embateRadio: 3.4,                          // soltar la ola en un grupo; y pasarles por encima con ella
    pausa: 0.05, marea: 6,
  },
  vida: { total: 100, espera: 5, recupera: 12, gracia: 0.55 },
  // coste: Marea de cada empujón en el aire a partir del tercero del mismo salto (Raül, 2026-12-20, §9.36 opción A)
  contracorriente: { coste: 10, dist: 12, dura: 0.25, descanso: 0.42, vuelve: 46 },
  // esquiva (H5.2, paso 6): sin coste; 3 seguidas en 1,5 s y luego 0,6 s de bloqueo; 2 por salto en el aire. Perfecta si el golpe
  // iba a tocar en 0,3 s: las máquinas al 35 % durante 0,8 s (Vega no se frena). Contraataques: tajo de resaca (30), golpe al salir
  // (0,25 s: estocada de 6 m) y golpe en carrera (más de 15 m/s: giro de 3 m)
  esquiva: { seguidas: 3, ventana: 1.5, bloqueo: 0.6, aire: 2, perfecta: 0.3, lenta: 0.35, lentaDura: 0.8, tajo: 30, tajoEscora: 25, salida: 0.25, estocada: 6, giro: 3, carrera: 15 },
  remolino: { coste: 30, suma: 6, min: 24, radio: 12, dura: 1.2, dano: 10, descanso: 0.5 },
  geiserCombate: { radio: 5.5, dura: 1.5, dano: 15 },
  rompiente: { coste: 100, dura: 4, vel: 60, gira: 110, sobre: 2.4, ancho: 10, dano: 120, descanso: 0.6 },
  martillo: { radio: 10, dano: 34 },
  // armas (H5.2, DISENO-H5-2 §3.1): daño por golpe de la cadena, «cada» = tiempo mínimo hasta el siguiente, «contacto» = segundos
  // desde la pulsación hasta que toca (el golpe programado), alcance, escora, pausa de impacto en pasos de 1/120 s
  // lector de combos (H5.2, DISENO-H5-2 paso 3): pulsación guardada, pausa que cuenta, lo que rompe la cadena y la Y mantenida
  // respuesta (Raül, 2026-12-20: «la lucha se siente tosca»; docs/medidas-respuesta-combate.md): la pulsación hecha durante un golpe se
  // guarda hasta que puede salir y 0,2 s más; el último golpe de cada cadena deja de bloquear a los «finRecupera» s del contacto; la
  // esquiva o el salto cortan la pausa de impacto a «cancelaPausa» s; imán: hueco ideal entre cuerpos al tocar (m) por arma, a
  // «imanVel» m/s como mucho, durante «imanT» s como mucho y «imanMax» m como mucho
  respuesta: { finRecupera: 0.25, cancelaPausa: 0, iman: { patadas: 0.45, bajamar: 0.8, una: 0.55 }, imanVel: 18, imanT: 0.15, imanMax: 3.2, giroVisto: 2400 },
  // control en el aire cerca de las máquinas (Raül, 2026-12-20): si al despegar hay una máquina a menos de «radio» m (o una fijada, o
  // en combate), control directo en el aire (9 m/s) y planeo sin Bruma. El salto es el mismo en todas partes (saltoOla)
  saltoCombate: { radio: 25, control: 9, acel: 60, frena: 25 },
  // salto, doble salto y agua al mantener (Raül, 2026-12-21; docs/DISENO-SALTO-OLA.md)
  saltoOla: {
    vy: 11, gSube: 34, gBaja: 42, caidaRapida: 12,   // 1,78 m; sube 0,32 s, cae 0,29 s; la caída rápida, hasta 12 m/s de bajada
    dobleVy: 10.5,                                     // +1,62 m
    coyote: 0.12, guarda: 0.15,                        // margen del borde y pulsación guardada antes de tocar el suelo (s)
    mantener: 0.20, cargaVe: 0.06,  // mantener para el agua; la señal (sonido) a los 0,06 s
    trepaVy: 18, trepas: 2,                            // en la fachada, empujando hacia ella: subida sin agua, dos por pared
    golpeMar: { marea: 20, radio: 7, arco: 120, delante: 1.5, dano: 20, escora: 30, empuja: 12, levanta: 5, aturde: 0.9,
                grandes: 0.4, pausa: 6, sacude: 0.4, descanso: 0.8, golpeTras: 0.15 },
    desplome: { marea: 15, vy: -34, conserva: 0.3, radio: 5, porMetro: 0.25, radioMax: 9, dano: 22, escora: 25, empuja: 10,
                tumba: 3, aturde: 0.9, pausa: 8, sacude: 0.6, recupera: 0.12, descanso: 0.8 },
    pausaGrupo: 2, pausaMax: 10,                       // +2 pasos de pausa de impacto si da a 3 o más; nunca más de 10 (83 ms)
  },
  // en el aire: doble salto, planeo, combate aéreo y fijar (Raül, 2026-12-21; docs/DISENO-AIRE.md)
  aereo: {
    doble: { gira: 45, conservaMin: 0.7, giraMin: 8, tronco: 25, guardaAire: 0.15 },
    planeo: { vel: 8, acel: 40, frena: 0.3, cae: 2.5, caeBruma: 1.8, tau: 0.15,
              // fuera del combate: cae a 4 m/s (3,5 con la habilidad), conserva la velocidad que traiga (como mucho la de
              // la Bruma) y con la palanca sube hasta 17 m/s
              libre: { vel: 17, acel: 24, tau: 0.18, cae: 4, giro: 330 } },
    cadena: { sostiene: 4 },                                   // = CFG.combo.aireGolpes
    remate: { vy: -25, vega: -18, onda: 4, ondaDano: 0.5 },
    relanza: { mantener: 0.35, sube: 10, veces: 1 },
    fijar: { alcance: 30, cerca: 8, cono: 35, suelta: 40, sinVista: 2, siguiente: 0.3, siguienteR: 25,
             giro: 360, giroReducido: 120, muelle: 0.15, centro: 20, flick: 0.8, rearma: 0.3, ratonPx: 120, ratonT: 0.2,
             golpe: 4.6, salta: 15, aire: 22, golpeMar: 12, aparta: 90 },
    impulso: { l3Sigue: 8, esquivaEsprint: true },
  },
  combo: { guarda: 0.2, pausaMin: 0.3, pausaMax: 0.6, rompe: 0.75, lanzador: 0.35, sube: 0.7, intercambio: 0.15,
    // lanzador y combo aéreo (paso 5): velocidad de subida, ventana para saltar detrás, suspensión tras cada golpe, gravedad de
    // las dos en el combo, golpes antes del remate, tiempo máximo y distancia a la que el golpe del aire busca a la lanzada
    lanzaVel: 16, lanzaAlto: 5, subeTras: 0.4, suspende: 0.35, gAire: 0.15, aireGolpes: 4, aireT: 3, aireCerca: 3.5 },
  // Surtidor (paso 7): un chorro cada 0,12 s a 60 m/s y hasta 30 m, 3 de daño; depósito de 24 (el árbol lo cambia) que se llena
  // 6 por segundo tras 0,5 s sin disparar, y entero al tocar el agua; andar al 70 %, caer a 3 m/s como mucho y flotar 1,5 s por
  // salto; a una lanzada la sostiene 0,1 s más por chorro (2 s como mucho); busca en un cono de 20°
  surtidor: { cada: 0.12, vel: 60, alcance: 30, dano: 3, escora: 1, deposito: 24, llena: 6, espera: 0.5, anda: 0.7, cae: 3, flota: 1.5, sostiene: 0.1, sostieneMax: 2, cono: 20, agua: 15 },
  // cámara de combate (paso 8): entra con una máquina a menos de 25 m que ataca o ha recibido un golpe y sale 2 s después; 6,5 m,
  // 0,6 m más alta y 5° más de campo en 0,5 s; encuadra entre Vega y la fijada (30 % hacia la máquina); no gira sola (con la ayuda
  // camaraCombateAuto, 90°/s hacia quien avisa); la fijada se suelta a más de 40 m
  camaraCombate: { entra: 25, sale: 2, dist: 6.5, sube: 0.6, fov: 5, t: 0.5, peso: 0.3, aire: 1, lenta: 0.05, suelta: 40, auto: 90 },
  // pausa de impacto, en pasos de 1/120 s (se queda la mayor, no se suman)
  pausaImpacto: { ligero: 5, fuerte: 10, propio: 12, lanzador: 12, remate: 15, perfecta: 4 },
  armas: {
    patadas: {
      ligero: { dano: [10, 10, 18], cada: 0.28, contacto: [0, 0, 0.04], alcance: 2.9, escora: 12, pausa: 5 },
      fuerte: { dano: [22, 30], cada: 0.45, contacto: [0.14, 0.14], alcance: 3.0, escora: 20, pausa: 10, empuja: 4 },
      propio: { dano: 30, cada: 0.6, contacto: 0.18, alcance: 3.2, escora: 25, pausa: 12, lanza: 8 },
    },
    bajamar: {
      ligero: { dano: [12, 12, 14, 24], cada: 0.26, contacto: [0.06, 0.06, 0.06, 0.06], alcance: 3.2, escora: 10, pausa: 5 },
      fuerte: { dano: [26, 34], cada: 0.46, contacto: [0.16, 0.16], alcance: 3.2, arco: 200, escora: 18, pausa: 10 },
      propio: { dano: 40, cada: 0.7, contacto: 0.1, alcance: 8, linea: 8, escora: 25, pausa: 12 },
    },
    una: {
      ligero: { dano: [24, 32], cada: 0.55, contacto: [0.22, 0.22], alcance: 2.6, onda: 2, escora: 25, pausa: 10 },
      fuerte: { dano: [45, 60], cada: 0.8, contacto: [0.34, 0.34], alcance: 2.8, onda: 4, escora: 40, pausa: 12, rompe: true },
      propio: { dano: 50, cada: 1.0, contacto: 0.42, alcance: 3, onda: 8, pausa: 15, zozobra: true, hunde: 6 },
    },
    // hoja de Bajamar: alcance de 3,2 m (Marea ≤ 30) a 4,0 (100); visible, de 1,0 a 1,25 m (§9, punto 1: el filo de marea pone el resto)
    hoja: { corta: 3.2, larga: 4.0, desde: 30, hasta: 100, visible: [1.0, 1.25] },
    aire: { onda: 6 },
  },
  // escora y zozobra (H5.2b, GDD-H5 §4.7): tras 1,5 s sin recibir baja 10 por segundo; al máximo, zozobra 2,5 s sin atacar y se
  // remata sin daño para Vega. El tramo lento cuenta en segundos de simulación. Los jefes conservan sus fases.
  remate: { contacto: .32, fin: .72, ultimo: 1.02, breve: .4, lenta: .4, tramo: .14, pared: 1.25,
    // v20261223s: con la casilla fuerte, la máquina revienta y sacude a las de alrededor; pulsando otra vez tras el contacto, Vega salta a rematar a la siguiente volcada
    onda: { radio: 5.5, dano: 18, escora: 70, marea: 4 }, cadena: { alcance: 9, espera: .1, iman: 34, marea: 6 } },
  escora: { fuerte: 100, pesado: 130, lanzador: 50, perfecta: 100, caida: 105, jefe: .45, baja: 10, espera: 1.5, zozobra: 2.5, remate: 60, aire: 12, corte: 20, tambalea: 0.8 },
  // Desvío y tiempo bala (GDD-H5 §4). Ventanas blanca y roja, recuperación, ventaja, pausa y cierre en pasos a 120 Hz.
  // Apertura, turno entre avisos, enlace y olvido en segundos. La esquiva perfecta conserva su propia ventana.
  defensa: { recupera: 30, abierta: 1.05, escora: 120, ventaja: 240, dano: 1.6, pausa: 9 },
  // pasos: de simulación; con todo a 0,25, 120 pasos son 4 s de reloj (Raül, 2026-12-22: Vega también va a cámara lenta)
  tiempoBala: { pasos: 120, escala: 0.25, apunta: 0.45, desvio: 35, perfecta: 25, combo: 10 },
  estilo: { grados: [0, 4, 7, 10], premio: [0, 5, 10, 15], enlace: 1.15, olvido: 6, cierre: 48 },
  dificultad: {
    llana: { blanca: 30, roja: 16, turno: 0.38, dano: 0.6, aviso: 0.75, ventana: 0.4, atacan: 2, escora: 0.8 },
    marejada: { blanca: 18, roja: 9, turno: 0.29, dano: 1.25, aviso: 0.6, ventana: 0.26, atacan: 3, escora: 1 },      // más exigente desde v20261223q (Raül). El aviso sigue en 0,6: con 0,52 el bot no sube al tren en M2 (historia_moto)
    temporal: { blanca: 13, roja: 6, turno: 0.17, dano: 1.7, aviso: 0.44, ventana: 0.2, atacan: 4, escora: 1.2 },
  },
  avisoMin: 0.4,
  enemigos: {
    aviso: 0.6, atacan: 2, despierta: 75,
    // escora: la máxima de cada una (las grandes, más)
    boya:  { vida: 30, radio: 0.85, vel: 9, cerca: 11, sube: 2.4, dist: 38, cada: 2.6, bala: 14, balaVida: 4, dano: 8, escora: 100 },
    raya:  { vida: 40, radio: 1.15, vel: 30, embiste: 42, embisteT: 0.85, separa: 13, dist: 24, cada: 2.4, dano: 12, escora: 100 },
    ancla: { vida: 110, radio: 1.35, vel: 3.6, giro: 95, dist: 6.2, golpe: 6, altura: 2.6, cada: 1.3, dano: 20, escora: 160, barrido: 4.5, danoBarrido: 18 },
    freno: { vida: 56, radio: 1.0 },
    // v20261223u (Raül: «más enemigos»). Erizo: rueda hasta Vega, se planta y estalla en púas (área: se esquiva, no se desvía); después
    // queda 0,9 s abierto. Percebe: torreta que no se mueve; cerrada recibe el 30 % del daño; se abre para una ráfaga de tres bolas
    // (aviso blanco: un golpe fuerte la corta) y sigue abierta «abierto» s
    erizo: { vida: 26, radio: 0.7, vel: 10, giro: 260, dist: 26, cerca: 2.3, estalla: 3.5, altura: 2.4, cada: 2.8, abierto: 1.3, dano: 14, escora: 80 },
    percebe: { vida: 90, radio: 1.0, dist: 34, cada: 3.2, bala: 16, balaVida: 4, dano: 7, rafaga: 3, entre: 0.24, abierto: 1.7, cerrado: 0.3, giro: 150, escora: 130 },
    sirena: { vida: 80, radio: 1.2, cada: 4, alcance: 25, escora: 150 },
    // Cizalla (H5.2b, paso 14): duelista. Combos de 2 a 4 golpes cada «cada» s; cada tercero, estocada roja (llega a «estocada» m y se
    // adelanta 1 m), los demás tijeretazos blancos (llegan a «alcance» m); «entre» s entre golpe y golpe. Bloquea de frente cada tercer
    // golpe ligero; la Uña, el golpe pesado y el tajo de resaca le rompen la guardia 1,5 s
    cizalla: { vida: 140, radio: 1.1, vel: 5, giro: 160, dist: 3.2, cada: 1.6, dano: 14, alcance: 2.6, estocada: 3.4, entre: 0.3, altura: 2.2, escora: 120, abre: 1.5 },
    cerrojo: { vida: 88, radio: 1.9 }, turbina: { vida: 300, radio: 4.4 }, cabina: { vida: 180, radio: 3.2 },   // piezas de El Dique
  },
  derrota: { funde: 1.4 },

  marea: { max: 100, inicial: 60, reposo: 2, veloz: 6, velocidad: 30 },

  racha: { roceVel: 30, roceCada: 1.2, pierdeEnSuelo: 2 },

  mar: { nivel: -2, bruma: 250, fondo: 420 },

  // nadar y bucear (docs/GDD-H5.md §1.2 y docs/DISENO-H5-1.md §0 y §6)
  nado: {
    // (las pruebas de h5.py leen estos números: si cambian, la prueba los sigue)
    pies: -1.1,                           // pies respecto al nivel nadando en superficie (la cadera queda a −0,15)
    sup: { vel: 4.5, esprint: 7.5, acel: 8, freno: 6, giro: 180 },
    buceo: { vel: 6, esprint: 9, baja: 3.5, sube: 3.5, flota: 0.8, zonaMuerta: 15 },
    zambullida: { vMin: 14, porV: 0.25, max: 10, margen: 1.0, freno: 30, h: 0.5 },
    aupa: { min: 0.3, max: 2.6, t: 0.45, alcance: 1.2, rumbos: 12 },
    delfin: { vMin: 6, angulo: 20, mult: 1.3, tope: 16 },
    salto: 11, pared: 0.6,                // salto desde la superficie; escalón de fondo que frena el avance
    marea: 4, visMar: 35, visCanal: 25, tinte: '#194C52',
    lanza: 0.7, esquiva: 10, geiser: 40, geiserHondo: 3, geiserRadio: 5, geiserDano: 20, rompSube: 0.3,
  },

  camara: {
    ojos: 0.16, radioOjos: 0.1, asiento: 0.46, fovOjos: 74, cercaOjos: 0.06, asoma: [0.04, 0.09], sigueCabeza: 0.34,   // al mirar abajo, los ojos se adelantan (m) y se ve el cuerpo; cuánto siguen a la cabeza dibujada
    vistas: [0.65, 1, 1.6],   // cerca, media y lejos (Opciones.distanciaCamara): veces la distancia, también en moto y en combate
    distancia: 5.4, distanciaVel: 6.2, altura: 1.7, lado: 0.5,
    fov: 62, fovVel: 86, fovDe: 10, fovA: 55, fovSuave: 0.25, fovQuieta: 68,
    retardo: 0.08, adelanta: 0.15,
    balanceo: 6,
    espera: 1.2, autoVel: 15, auto: 75,
    radio: 0.3, acerca: 0.06, aleja: 0.4, translucida: 1.5, salto: 1.8,
    picadoMin: -80, picadoMax: 75, sacudida: 0.15, sacudidaT: 0.2,
    sensibilidad: 0.0022,
    vientoDesde: 35,
  },

  tren: { velocidad: 24, alto: 18, x0: -300, x1: 430, z0: -268, z1: 268, radio: 34, vagones: 5, largo: 15, ancho: 3.2, altoVagon: 3.4 },
  calle: { cada: 0.25, minimo: 55, aparece: 110, lejos: 160, retira: 3, vuelve: 300, zona: 35, velocidad: 3, ronda: 8, esperaRonda: 2.5, altura: 20, arco: 3,
    // el Mercado, hasta despejarlo una vez: van más despacio (m/s) y la ven desde menos lejos y más tarde (veces lo normal)
    primera: { id: 'lonja-mercado', velocidad: 1.6, alcance: .6, llena: 2 },
    toca: 2.2, perlas: 5, veCofre: 120, alarma: 25, explosion: 40, freno: 2 },
  barcas: { alta: 3, media: 2, baja: 1, velocidad: 2.5, espera: 8, norte: -510, sur: 556, altura: 130 },
  gaviotas: { alta: 96, media: 72, baja: 48, posadas: 24, lejos: 420, muelles: 160, asusta: 8, alarma: 30 },
  trafico: { coches: 80, velocidad: 11 },
  // gente (docs/DISENO-NPC.md §3.7): por calidad, [cuántos, hasta dónde (m)] en cada nivel de detalle. El reparto llega hasta el
  // radio del nivel lejos; «total» es cuántos peatones hay en la lista (el máximo de las tres)
  peatones: {
    total: 292,
    alta:  { cerca: [12, 22], medio: [80, 70], lejos: [200, 160] },
    media: { cerca: [6, 15],  medio: [50, 55], lejos: [120, 120] },
    baja:  { cerca: [0, 0],   medio: [30, 40], lejos: [70, 90] },
    margen: 1, centro: 15,        // paso entre niveles: 1 m de margen y solo a más de 15° del centro de la pantalla (o 3 m pasado)
    mira: 8, deja: 10, olvida: 1.5, // mirar a Vega: desde 8 m, deja de mirarla 1,5 s después de que salga de 10 m
    parados: 0.2, ninos: 0.08,      // uno de cada cinco, parado (en pareja, con el móvil o mirando); uno de cada doce, niña o niño
  },
  perlas: { recoge: 3.2, suena: 25 },
  // tiendas: a cuántos metros del escaparate se abre, desde dónde se avisa la primera vez y cuánto se lee (s). «ronda»: perlas por
  // despejar una calle que ya las había dado todas (lo único que se renueva)
  tiendas: { alcance: 3, avisa: 25, lee: 6, ronda: 1, bebida: { max: 3, precio: 2, vida: 50, dura: 0.8, espera: 0.4 } },

  // ---- juego libre (docs/DISENO-H4-1.md)
  carreras: {
    cuenta: 1.5, pena: 4, marea: 12, tope: 180, avisa: 25,      // segundos de salida, por aro saltado, Marea por aro y final sin marca
    // ÚNICA tabla de tiempos: segundos para ganar 10, 7 y 4 perlas. Cambiarlos no quita perlas a quien ya las tiene
    marcas: { ola: [62, 72, 95], fachada: [52, 60, 85], bruma: [56, 66, 90], remolino: [48, 54, 75] },
    perlas: [10, 7, 4],
  },
  // rango y veteranas (H5.2b, paso 15; GDD-H5 §4.8): franja de rango por barrio; cada rango por encima del 1.º, +6 % de vida y de
  // daño; veterana +50 % de vida, +30 % de escora y aviso ×0,75; % de grupos de patrulla con veteranas tras M2, M4 y M7
  rango: { lonja: [1, 4], tejares: [3, 8], vergel: [6, 12], agujas: [9, 15], astillero: [12, 20], paso: 0.06, vidaVeterana: 1.5,
    veteranas: [['m7', 0.6], ['m4', 0.4], ['m2', 0.2]], cizallas: 'm4', barriosCizalla: ['agujas', 'astillero'] },
  patrullas: { empieza: 70, zona: 35, sobre: 5, lejos: 140, tLejos: 3, mision: 90, perlas: 5, humoAlto: 70, humoSobre: 4, humoLejos: 700, humoCerca: 40, humoLimpia: 2 },
  cartas: { recoge: 3.2, sobre: 1, columna: 14, ve: 120, suena: 25, cada: 1.6 },

  // aspecto ciberpunk (neon.js), por hora del día: fuerza de los rótulos, suelo mojado y bruma del mar
  // piezas de Blender (kit.js): `cerca`, metros a los que sustituyen a su caja; `lejos`, hasta dónde se ven los adornos de fachada
  kit: { cerca: 110, tope: 3600, calidad: { alta: 1, media: 0.75, baja: 0.45 }, lejos: { ventana: 80, ventana_visera: 80, postigos: 60, balcon: 70, aire: 80, bajante: 80, tubos: 82, cuadro: 60, parabolica: 80, porton: 100, extractor: 100, luz_pared: 90, imposta: 95, panel: 130, mata: 75,
    solar: 95, tendedero: 80, huerto: 60, pergola: 70, conducto: 80, pez: 130, gato: 26, vende: 58, macetas: 34, bici: 36, farolillo: 95, ropa: 60 } },      // tubos y portón, más cerca: recorte de triángulos de la z14. El cajón no: sustituye a una caja y dejaría un hueco
  neon: {
    horas: [0.92, 0.92, 0.94, 1, 1, 1, 0.95, 0.4], mojado: [0.6, 0.6, 0.65, 0.75, 1, 0.9, 1, 0.3], bruma: [0.85, 0.8, 0.75, 0.9, 1.3, 0.95, 0.9, 0.6],
    brumaAzar: { ritmo: 0.013, rato: [-0.15, 0.55], escala: 0.0052, zona: [0, 0.7], tau: 4 },      // cuándo y dónde hay niebla: ver Neon.cuadro
    gotas: 900, brillo: 0.21,
  },
  dibujo: {
    sector: 260, detalle: 380, vida: 260,
    particulas: 4000,
    // [resolución, muestras MSAA, reflejo, sombra dinámica, bloom, rayos de sol, sombreado de ventanas]
    calidades: {
      alta:  { escala: 1,    msaa: 4, reflejo: 0.5,  sombra: 1024, bloom: true,  rayos: true,  interior: 1, detalle: 420, verde: 1100 },
      media: { escala: 0.9,  msaa: 2, reflejo: 0.33, sombra: 1024, bloom: true,  rayos: true,  interior: 1, detalle: 320, verde: 700 },
      baja:  { escala: 0.7,  msaa: 0, reflejo: 0,    sombra: 512,  bloom: true,  rayos: false, interior: 0, detalle: 200, verde: 380 },
    },
    verdeLejos: 60,      // desde aquí, los árboles y las palmeras con menos caras
    msBaja: 19,          // media de 2 s por encima: baja un paso
  },

  // mando estándar (docs/DISENO-H4-3.md §3-5 y §11): números de partida, se ajustan con el mando de verdad
  mando: {
    toqueCruceta: 0.25,
    borde: 0.92,          // desde aquí la palanca cuenta como 1 (la zona muerta es una opción: Opciones.zonaMuerta)
    giroH: 200, giroV: 130, // °/s de la palanca derecha al fondo, con sensibilidad 1 (curva m²)
    topeEspera: 0.25, topeSube: 0.3, topeK: 1.6, // al tope, el giro horizontal sube hasta ×1,6
    gatilloSi: 0.5, gatilloNo: 0.35, // gatillos y palanca en los menús: pulsado desde, suelto por debajo de
    acorde: 0.10,         // Margen para pulsar LB y lanzar la Rompiente antes del primer chorro
    rombo: 0.2,           // LB mantenido tanto enseña el rombo de poderes
    rueda: 0.12,          // la rueda del ratón cuenta como mucho un giro cada tanto (intercambio de armas)
    escena: 1.2,          // X salta una escena solo si la pulsación empieza a partir de aquí
    repite: 0.40, repiteCada: 0.11, // mantener una dirección en los menús
    desplaza: 900,        // px/s con la palanca derecha al fondo, en listas y cartas
    vibraHueco: 0.1,      // como mucho una vibración cada tanto (gana la más fuerte)
  },
  // H5.6 · salas y rueda de armas
  h56: { respiro: 2, corte: 1.5, maxCortes: 5, xpGrado: 150, escala: 0.25 },
  // interiores (H5.4, docs/DISENO-H5-4.md §8; núcleo común con la H5.6). funde: s del fundido; velPuerta: m/s como mucho para
  // entrar; tPuerta: s en el marco; alejarse: m antes de volver a entrar; verPuerta: m para «vista»; nombre: m a los que sale el
  // nombre; camara: m como mucho del pivote; margen: m a paredes y techo; sinCombate: m sin máquinas despiertas; circulo: s dentro;
  // capacidad: cajas de la capa; isla: m de isla alrededor; montaje: ms como mucho; luzSol y luzAmb: fuerza de la luz principal
  interiores: { iconoMapa: 16, funde: 0.25, velPuerta: 12, tPuerta: 0.3, alejarse: 3, verPuerta: 60, nombre: 15, camara: 3.8, margen: 0.3,
    sinCombate: 40, circulo: 0.6, capacidad: 4096, isla: 50, montaje: 80, fuera: 1.5, luzSol: 1.6, luzAmb: 1.0 },
  moto: {
    agua: { cambio: .4, acel: 7, roce: 3.2, frena: 13, giro: 1.65, timon: .16, deriva: .22,
      inclinacion: 22, salida: 1.65, saltoMuelle: 10.5, avanceMuelle: 7, impulso: 10, cresta: .065, saltoOla: 3.4, desde: 14 },
    gravedad: 21, vMax: 30, turbo: 38, tTurbo: 2.5, recarga: 0.5,     // m/s; el turbo dura 2,5 s y se recarga a 0,5 s por segundo
    acel: 9, frena: 20, atras: 5, roce: 1.2,             // m/s²; marcha atrás hasta 5 m/s; sin acelerar pierde 1,2 m/s por segundo
    giroBajo: 34, giroAlto: 9, batalla: 1.45,            // ángulo del manillar (°) parada y a vMax; distancia entre ejes (m)
    inclina: { max: 45, tau: 0.12, topeF: 6 },           // inclinación (°): la de la curva, con muelle y ≤ 6° por fotograma
    // primera persona montada (Raül, 2026-12-22): ojos en el marco de la moto (x adelante, y arriba; por detrás y algo por debajo de la
    // cabeza para que entren el manillar y las manos aunque se mire al frente), campo de 80° a 90° con el turbo y la cabeza con el 20 % de la inclinación
    ojos: { x: -0.12, y: 1.42, fov: 80, fovVel: 90, inclina: 0.4, cabeceo: -0.12, tronco: 6, asoma: 0.14, atras: 0.3 },
    derrape: { giro: 1.8, pierde: 4, sale: 0.3, desde: 10, manillar: 0.7, cola: 0.2, cada: 0.2, freno: 0.3 },        // con B/R, o frenando a más de 10 m/s con el manillar a fondo: gira 1,8 veces más, pierde 4 m/s², vuelve a agarrar en 0,3 s; la cola se va hasta 0,2 rad más; humo cada 0,2 s
    salto: 6.5, rampaSuma: 0.9,                          // salto en llano (m/s hacia arriba) y cuánto suma la rampa
    caballito: { desde: 6, max: 3, giro: 0.5, acel: 1.1 },
    choque: { despide: 14, roza: 35, pierde: 0.3 },      // de frente a más de 14 m/s, Vega sale despedida; a menos de 35°, resbala
    caja: { r: 0.42, alto: 1.3, delante: 0.62 },         // dos cajas barridas, delante y detrás, a ±0,62 m del centro
    sube: 0.4, baja: 0.35, cerca: 2.5,                   // s para subir y bajar; distancia para subir (m)
    bajaMarcha: { vy: 5 },                               // al bajarse en marcha: la velocidad de la moto y 5 m/s hacia arriba
    llamada: { junto: [2, 2.4, 3, 4, 5.5, 7], lejos: 80, guarda: 0.8, margen: 1.5 },   // m de Vega que se prueban con el paso libre; m como mucho; s que espera a que aterrice; m de acera que valen como calzada
    embiste: { desde: 8, dano: 1.2, escora: 25, pausa: 4 },
    ruido: { radio: 40, nivel: 0.6, turbo: 60, cada: 0.5 },
    gente: { cono: 25, ancho: 4, trama: 1.2, cada: 0.25 },
    marcas: [48, 36, 29], persecucion: 90, huida: 18, segura: 0.5,                                         // cada cuánto apunta Jugador.segura en suelo firme
  },
  // estaciones y tren por dentro (H5.4b, docs/DISENO-H5-4.md §1.9): espera s en la parada; abre y cierra: s desde que llega; frena: m/s²;
  // umbral: m del sitio de la parada; reintenta: s más si hay alguien en la puerta; empuja: s hasta cerrar empujando; hueco y macizo: m
  // del andén para pasar el tren a hueco y para volver a macizo; puertas: m del centro del vagón; anden: m como mucho del centro del andén
  // para abrir una puerta; estribo: m; viaje: s del fundido del viaje rápido; abrePuerta: s que tardan las hojas
  estaciones: { espera: 8, abre: 0.8, cierra: 7, frena: 4, umbral: 1, reintenta: 1, empuja: 3, hueco: 30, macizo: 60,
    banco: { alcance: 1.65, antes: 3.4 },   // metros al asiento y metros que quedan de frenada al adelantar el horario
    puertas: [-4.5, 4.5], anden: 19, estribo: 1.2, viaje: 0.6, abrePuerta: 0.6,
    pasajeros: { alta: [6, 2], media: [4, 1], baja: [3, 0] }, lejos: { detalles: 60, verdes: 150, sectores: 300 },
    camara: { u: 7.2, w: 1.17, suelo: 0.68, techo: 0.28, max: 3.8, margen: .16 }, escotilla: { sube: 17, lado: 5 },
    ventana: { sube: 7, lado: 10, altura: 0.55, margen: 0.04 },
    // paso 43: asientos de Vega (radio para sentarse, segundos quieta, w de los pies), barra (s quieta), vaivén (grados), viaje
    // rápido (el tren aparece a «antes» m de la parada, frenando)
    sienta: { r: 0.53, t: 0.5, w: 0.88, mezcla: 0.5 }, barra: 1, alcanceBarra: 0.6, vaiven: 4, antes: 30 },
};

// Las 8 horas (docs/DISENO.md §1). Colores sRGB de entrada; alturas y rumbos en grados.
const leeHora = h => ({ nombre: h[0], cenit: h[1], horizonte: h[2], halo: h[3], niebla: h[4], densidad: h[5], sol: h[6], intensidad: h[7], altura: h[8], alturaLuz: h[9], rumbo: h[10], ambCielo: h[11], ambSuelo: h[12], ambiente: h[13], exposicion: h[14], ventanas: h[15], estrellas: h[16] });
const HORAS = [
  ['Noche detenida', '#101a44', '#383a70', '#8890bc', '#242b54', 0.00095, '#B4C0F0', 0.75, 8, 14, 270, '#6474c0', '#3c3c5c', 0.72, 1.06, 0.56, 0.5],
  ['Luna baja', '#121a46', '#4a3a60', '#b08a64', '#302a48', 0.00095, '#D8BCA8', 0.7, 4.5, 11, 268, '#6670b8', '#443c54', 0.72, 1.05, 0.57, 0.4],
  ['Luna en el mar', '#161a44', '#5c3a4a', '#c07444', '#38293e', 0.001, '#E8A884', 0.65, 1, 9, 266, '#6a68b0', '#4c3e4c', 0.72, 1.04, 0.58, 0.3],
  ['Sin luna', '#14143c', '#54306a', '#885084', '#30264c', 0.001, '#C8A0DC', 0.75, -4, 12, 264, '#6068c0', '#3c3858', 0.74, 1.06, 0.62, 0.6],
  ['Niebla azul', '#123048', '#3a7c90', '#68a8b8', '#305c6c', 0.0014, '#94CCDC', 0.7, -9, 24, 262, '#5490b0', '#2c4650', 0.74, 1.04, 0.62, 0],
  ['Noche cerrada', '#050a1c', '#18284c', '#34507c', '#101c38', 0.0011, '#A8CCF0', 0.6, -14, 38, 200, '#3C6894', '#1C2C40', 0.68, 1.16, 0.66, 1],
  ['Tormenta', '#1B2A33', '#54686A', '#7C8C84', '#3C5054', 0.0019, '#B4CCC8', 0.65, -14, 50, 250, '#708C94', '#30403E', 0.85, 1.0, 0.55, 0],
  ['Amanecer', '#2F74C8', '#FFA878', '#FFCF80', '#E0A090', 0.0007, '#FFCC90', 2.5, 7, 16, 90, '#94B4DC', '#A07C68', 0.72, 0.8, 0.06, 0],
].map(leeHora);
// Con el aspecto ciberpunk (neon.js): más noche, más color y más ventanas. La altura y el rumbo de la luz son los de HORAS: los usa el sigilo.
const HORAS_NEON = [
  ['Noche detenida', '#0b0d30', '#38246a', '#8f8ac0', '#221c4a', 0.00125, '#B9B4F0', 0.7, 8, 14, 270, '#5a5cc0', '#3a2f58', 0.62, 1.10, 0.50, 0.15],
  ['Luna baja', '#0d1038', '#482858', '#b08458', '#2c2042', 0.0013, '#D8B8A0', 0.65, 4.5, 11, 268, '#5c5cb8', '#43304f', 0.61, 1.08, 0.51, 0.12],
  ['Luna en el mar', '#120f38', '#582c40', '#c06c38', '#342036', 0.0013, '#E8A078', 0.6, 1, 9, 266, '#6054ac', '#4c3448', 0.60, 1.06, 0.52, 0.12],
  ['Sin luna', '#0c0a2c', '#5c2468', '#a04084', '#2c1a4c', 0.0013, '#C890D8', 0.62, -4, 12, 264, '#5650bc', '#3a2c5a', 0.62, 1.10, 0.55, 0.25],
  ['Niebla azul', '#0c2038', '#2f7488', '#5ca4b8', '#285868', 0.0016, '#8CC8D8', 0.58, -9, 24, 262, '#4a80a8', '#26404e', 0.64, 1.08, 0.56, 0],
  ['Noche cerrada', '#03050f', '#141a44', '#2c3c78', '#0c1230', 0.0014, '#90ACE8', 0.52, -14, 38, 200, '#34489a', '#1c1a38', 0.60, 1.20, 0.58, 0.6],
  ['Tormenta', '#141c20', '#4a5a54', '#728478', '#2e3c3a', 0.0021, '#B0C8C0', 0.55, -14, 50, 250, '#5c7480', '#2a3230', 0.70, 1.06, 0.55, 0],
  ['Amanecer', '#2c62c0', '#ff9c84', '#ffc884', '#cc88a0', 0.0009, '#FFC490', 2.3, 7, 16, 90, '#8caae0', '#92707a', 0.70, 0.80, 0.30, 0],
].map(leeHora);
