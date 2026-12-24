// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
// Ninth Wave · misiones por datos. Cada misión es una lista de fases; cada fase tiene un «tipo» (abajo, en TIPOS) que sabe
// empezar, avanzar y decir cuándo ha acabado. Para añadir una misión basta con describirla; para una mecánica nueva, un tipo.
// Campos de una fase: tipo, texto, sitio(), radio, control (guarda y reintenta desde aquí), desde() (dónde se reintenta), voz, leccion.
'use strict';
const ORDEN = ['m1', 'm2', 'm3', 'm4', 'm5', 'm6', 'm7'];
const MISIONES = {
  vuelta: {
    titulo: 'Vuelta a Marabrava', sobre: 'Contrarreloj', marca: 'V', encargo: true, tras: 'm1', moto: true, repetible: true, premio: 5, xp: 150,
    entrada: { x: 440, y: .15, z: 2, rumbo: -PI/2 }, salida: { x: -310, y: .15, z: 0, rumbo: -PI/2 },
    fases: [{ tipo: 'galerna', moto: true, control: true, desde: () => MISIONES.vuelta.entrada,
      texto: 'Del Paseo a Gradas sin dejarte ningún aro', voz: [['tano','Ocho aros hasta Gradas. A ver qué tal se te dan las curvas. Si te bajas, llama a la moto desde la carretera.']] }],
    aros: [[390,2],[310,-4],[218,5],[121,-4],[24,3],[-82,-5],[-184,4],[-300,0]],
    cierre: [['tano','¡Ocho de ocho! Y la Galerna sigue de una pieza.']],
  },
  huidas: {
    titulo: 'Boyas sueltas', sobre: 'Persecución', marca: 'B', encargo: true, tras: 'm1', moto: true, premio: 10, xp: 200,
    entrada: { x: -320, y: .15, z: 2, rumbo: PI/2 }, salida: { x: -310, y: .15, z: 2, rumbo: PI/2 },
    fases: [{ tipo: 'galerna', moto: true, control: true, desde: () => MISIONES.huidas.entrada,
      texto: 'Embiste a las tres Boyas antes de que se escapen', voz: [['tano','Llevan tu cara grabada. Coge velocidad y embístelas; si te bajas, llama a la Galerna desde la carretera.']] }],
    cierre: [['tano','Paseo despejado. Para Calma vuelves a no ser nadie. Tómatelo como un cumplido.']],
  },
  // v20261223s (Raül: «más misiones, misiones de sigilo, misiones de persecución»). Las dos van por datos: `huyen`, `vel`, `zig` y `tiempo`
  // para la persecución; `vigias` [x, z, rumbo, grados que barre] para el sigilo
  estampida: {
    titulo: 'Estampida', sobre: 'Persecución', marca: 'D', encargo: true, tras: 'm3', moto: true, premio: 12, xp: 250, donde: 'Paseo, lado de La Lonja',
    entrada: { x: 420, y: .15, z: -3, rumbo: -PI/2 }, salida: { x: 410, y: .15, z: -3, rumbo: -PI/2 },
    huyen: [[350,-3],[290,3],[230,-3],[170,3],[110,-2]], rumbo: -PI/2, vel: 17, zig: 2.2, tiempo: 110,
    choque: { s: 12, vel: 8 },      // de frente contra un coche: sin turbo y con el tope a 8 m/s, que vuelve poco a poco al normal en 12 s al manillar
    fases: [{ tipo: 'galerna', moto: true, control: true, desde: () => MISIONES.estampida.entrada,
      texto: 'Embiste a las cinco Boyas. Son muy rápidas y van haciendo eses', voz: [['tano','Cinco de golpe y con prisa. Usa el turbo en las rectas y no las sigas en sus eses: córtales el paso.']] }],
    cierre: [['tano','Cinco de cinco. El Paseo es tuyo otra vez; a ver cuánto les dura el susto.']],
  },
  // Oleadas: una fase por oleada, todas con control; al caer se repite esa y no se vuelve al principio. `olas[k]` son grupos de
  // [tipo, dx, dz] desde `centro`: el siguiente entra cuando quedan `deja` máquinas. `rango` sube vida y daño (+6 % por rango)
  oleadas: {
    titulo: 'Marea de púas', sobre: 'Oleadas', marca: 'O', encargo: true, tras: 'm3', premio: 15, xp: 300, donde: 'centro del Paseo',
    entrada: { x: -100, y: .15, z: 5, rumbo: 0 }, salida: { x: -100, y: .15, z: -5, rumbo: 0 }, centro: [-100, 0], respiro: 25, rango: 6, deja: 2,
    olas: [
      [[['erizo',-8,2],['erizo',8,3],['boya',0,-6]], [['erizo',9,-4],['boya',-6,-6],['erizo',-9,-3]]],
      [[['percebe',10,0],['raya',-10,5],['boya',4,-6]], [['erizo',-9,-3],['boya',-4,6],['erizo',8,5]], [['erizo',-8,3],['raya',9,-6]]],
      [[['ancla',-9,0],['erizo',6,4],['boya',0,-8]], [['erizo',8,-4],['erizo',-8,5],['raya',10,6]], [['percebe',9,0],['erizo',-8,-4],['boya',0,7]]],
    ],
    fases: [0, 1, 2].map(k => ({ tipo: 'oleadas', ola: k, control: true, desde: () => MISIONES.oleadas.entrada,
      texto: ['Aguanta tres oleadas en el Paseo', 'Segunda oleada', 'Última oleada'][k],
      leccion: ['Cuando el Erizo se plante, apártate con|[esquiva]|y después golpéalo con|[golpe]', 'Cuando el Percebe se abra, golpéalo con|[golpe]',
        'El Ancla lleva el escudo delante. Rodéala o levántala con|[geiser]'][k],
      voz: [[['tano','Vienen por oleadas. Al Erizo puedes pegarle mientras rueda, pero cuando se planta estalla: apártate y remátalo después.']],
        [['tano','Eso de la concha es un Percebe. Se abre para disparar y es entonces cuando le duele.']], null][k] })),
    cierre: [['tano','Tres oleadas y sigues en pie. El Paseo ya tiene quien lo guarde.']],
  },
  sombras: {
    titulo: 'Sin hacer ruido', sobre: 'Sigilo', marca: 'S', encargo: true, tras: 'm2', premio: 10, xp: 220, donde: 'muelle de levante',
    entrada: { x: 578, y: .05, z: 296, rumbo: PI }, salida: { x: 568, y: .05, z: 296, rumbo: PI },
    // la segunda y la cuarta miran al mar: se llega por el lado de las fachadas, agachada y por detrás
    vigias: [[610,340,PI,60],[612,372,PI/2,55],[616,404,PI,60],[606,442,PI/2,55]],
    fases: [{ tipo: 'sigilo', control: true, desde: () => MISIONES.sombras.entrada,
      texto: 'Hunde a las cuatro vigías del muelle sin que ninguna te vea', voz: [['tano','Cuatro vigías en el muelle. Agáchate, pégate a las fachadas y llega por la espalda. Las que hundas ya no vuelven.']] }],
    cierre: [['tano','Ni una alarma. En Calma creerán que se han apagado solas.']],
  },
  polizones: {
    titulo: 'Polizones', sobre: 'Encargo de Tejares', marca: 'P', encargo: true, tras: 'm2', premio: 5, xp: 100,
    entrada: { x: -124.5, y: 18.3, z: -275.8, rumbo: PI },
    salida: { x: -114, y: 18.3, z: -274, rumbo: PI },
    fases: [
      { tipo: 'polizones', control: true, desde: () => MISIONES.polizones.entrada,
        texto: 'Sube al vagón central en Tejares',
        voz: [['tano', 'El tren está parado en Tejares y las Boyas cobran por abrir las puertas. ¿Te pilla de paso?']] },
      { tipo: 'polizones', texto: 'Echa a las máquinas del vagón sin asustar más a la gente' },
    ],
    cierre: [['tano', 'Ya se oye el motor. Gracias, Vega.']],
  },
  m1: {
    titulo: 'La noche que no acaba', sobre: 'Misión 1', latido: 'Latido 1 de 5 recuperado', horas: 'La noche avanza: la luna empieza a bajar', despues: 1, premio: 10,
    fases: [
      { tipo: 'mareografo', cual: 0, control: true, texto: 'Enciende el mareógrafo de Las Agujas', leccion: 'Corre hacia la fachada y pulsa|[salto]',
        voz: [['tano', 'Vega, enciende los tres mareógrafos de Ilda. Empieza por Las Agujas.']] },
      { tipo: 'mareografo', cual: 1, control: true, texto: 'Enciende el mareógrafo alto', leccion: 'Pulsa|[geiser]|y el Géiser te lanza hacia arriba',
        voz: [['vera', 'Marca cero. Nueve días sin olas y sin que amanezca.'], ['tano', 'El segundo está detrás de la torre de Calma.']] },
      { tipo: 'mareografo', cual: 2, control: true, texto: 'Baja al mareógrafo de la Lonja', leccion: 'En el aire, pulsa|[planeo]|para planear y otra vez para dejarlo',
        voz: [['ilda', 'Registro uno, fuera de la red. Mira hacia el Dique: todo empieza allí.'], ['tano', 'Vega, esa voz es la de Ilda. Corre al de la Lonja.']] },
      { tipo: 'limpia', control: true, texto: 'Rompe las máquinas de Calma', centro: () => Ciudad.mareografos[2], leccion: 'Golpe ligero|[golpe]|· golpe fuerte|[fuerte]',
        oleadas: [[['boya', -9, -3, 6], ['boya', 9, -4, 7], ['boya', 0, 6, 8]]],
        voz: [['nereo', 'Ese aparato no está en nuestra red, señorita. Enviamos un equipo para ayudarla.'], ['vera', 'Qué amables.']] },
      { tipo: 'limpia', control: true, texto: 'Rompe el Ancla', centro: () => Ciudad.mareografos[2], leccion: 'Escudo delante, turbina detrás: levántala con|[geiser]',
        oleadas: [[['ancla', -11, 0, 0], ['boya', 8, 5, 7]]],
        voz: [['tano', '¡El escudo! Ataca por detrás o usa el Géiser.']] },
      { tipo: 'latido', control: true, texto: 'Recupera el latido', desde: () => Misiones.lugar({ centro: () => Ciudad.mareografos[2], lejos: 6 }), sitio: () => ({ x: Ciudad.mareografos[2].x, y: Ciudad.mareografos[2].y + 3.4, z: Ciudad.mareografos[2].z }), voz: [['vera', 'Eso que late es el mar.']] },
    ],
    cierre: [['tano', '¿Has visto la luna? Nueve días clavada, y se acaba de mover.']],
  },
  m2: {
    titulo: 'Tren sin paradas', sobre: 'Misión 2', latido: 'Latido 2 de 5 recuperado', horas: 'La noche avanza: la luna toca el mar', despues: 2, premio: 10,
    inicio: { texto: 'Ve a la estación del paseo', sitio: () => ({ x: 424, y: 18.4, z: 0 }), voz: [['tano', 'Calma mueve otro latido en un tren que no para en ninguna estación. Espéralo en la del paseo.']] },
    fases: [
      { tipo: 'subir', control: true, texto: 'Sube al techo del tren', desde: () => Trenes.saleDe(150), leccion: 'Alcánzalo surfeando y aterriza encima',
        voz: [['tano', 'Viene por el norte. No frena, así que no lo esperes parada.']] },
      { tipo: 'frenos', control: true, texto: 'Rompe los frenos del tren', desde: () => Trenes.sobreElTren(), leccion: 'Rompe las cajas rojas con|[golpe]|y esquiva con|[esquiva]',
        rayas: [[1.2, 2], [24, 1], [48, 1]],
        voz: [['tano', 'Cuatro frenos, uno por vagón: rómpelos y parará solo. Hay vía cortada más adelante y ellos no lo saben.'], ['nereo', 'Ese tren lleva luz y sueño a cuarenta mil hogares. Bájese, por favor.']] },
      { tipo: 'parada', texto: 'Agárrate: el tren está frenando', voz: [['vera', 'Final de trayecto. Bájense todos.']] },
      { tipo: 'latido', control: true, texto: 'Recupera el latido', desde: () => Trenes.parado(), sitio: () => Trenes.encima(0), voz: [['ilda', 'Registro dos. Si te dicen que el mar está roto, no les creas: lo están sujetando.']] },
    ],
    cierre: [['tano', 'Sujetándolo. ¿Quién sujeta un mar, Vega, y para qué?']],
  },
  m3: {
    titulo: 'Cuatro campanas', sobre: 'Misión 3', latido: 'Latido 3 de 5 recuperado. Con la Marea llena puedes volver a usar la Rompiente', horas: 'La noche avanza: la luna se ha puesto', despues: 3, premio: 20,
    inicio: { texto: 'Ve a los tejados de Tejares', sitio: () => tejado('tejares', -60, -330), voz: [['tano', 'Calma pone un arrullo por los altavoces y nadie protesta. En Tejares hay cuatro campanas que no controla.']] },
    fases: [
      Object.assign({ tipo: 'escena', control: true, texto: '', desde: () => { const s = tejado('tejares', -60, -330); return { x: s.x, y: s.y, z: s.z, rumbo: 0 }; }, voz: [['ilda', 'Registro tres. La ola grande se llama tocando las cuatro en orden, así que escucha.']] }, TOMAS.escucha),
      { tipo: 'campanas', control: true, texto: 'Toca las campanas en orden', desde: () => { const s = tejado('tejares', -60, -330); return { x: s.x, y: s.y, z: s.z, rumbo: 0 }; }, leccion: 'Cruza la luz de la campana que suena',
        voz: [['tano', 'La que toca te va llamando. Cuidado con las Sirenas: su pulso te deja sin Espuma.']] },
      { tipo: 'limpia', control: true, regalo: true, texto: 'Rompe el grupo con la Rompiente', centro: () => tejado('tejares', 60, -420), leccion: 'Pulsa|[rompiente]|y pasa por encima de todas', fija: true,
        oleadas: [[['boya', -10, -6, 5], ['boya', -4, 5, 6], ['boya', 3, -5, 5], ['boya', 9, 4, 6], ['boya', 15, -3, 5], ['boya', 21, 5, 6]]],
        voz: [['nereo', 'Ese repique despierta a los clientes. Va para allá un equipo completo.'], ['ilda', 'Registro tres, al final: cuando la Marea esté llena, llama a la Rompiente y no te apartes.']] },
      { tipo: 'latido', control: true, texto: 'Recupera el latido', desde: () => Misiones.lugar({ centro: () => tejado('tejares', 60, -420), lejos: 6 }), sitio: () => { const a = tejado('tejares', 60, -420); return { x: a.x, y: a.y + 1.8, z: a.z }; }, voz: [['vera', 'Esto no es una ola. Esto es un barrio entero despierto.']] },
    ],
    cierre: [['tano', 'He oído las campanas desde aquí. Hacía nueve días que no me emocionaba, y hoy ya van tres veces.']],
  },
  m4: {
    titulo: 'Jardín en el aire', sobre: 'Misión 4', latido: 'Latido 4 de 5 recuperado', horas: 'La noche avanza: entra niebla del mar', despues: 4, premio: 20,
    inicio: { texto: 'Ve al Vergel', sitio: () => ({ x: -306, y: 0.1, z: 300 }), voz: [['tano', 'Calma baja los jardines del Vergel: quiere el agua para enfriar sus máquinas. Hay gente regando ahí arriba.']] },
    fases: [
      Object.assign({ tipo: 'escena', control: true, texto: '', desde: () => ({ x: -306, y: 0.1, z: 300, rumbo: PI }), voz: [['nereo', 'Los jardines bajan por mantenimiento. Nadie les ha pedido que floten.']] }, TOMAS.bajan),
      { tipo: 'jardines', control: true, segundos: 180, texto: 'Suelta los jardines: quedan 6', desde: () => ({ x: -306, y: 0.1, z: 312, rumbo: PI }), leccion: 'Cruza la luz de cada jardín; para subir, pulsa|[geiser]',
        voz: [['tano', 'Son seis y bajan todos a la vez. Si la luz es roja, hay un cabrestante: rómpelo primero.']] },
      { tipo: 'latido', control: true, texto: 'Recupera el latido', desde: () => ({ x: 150, y: 0.1, z: 470, rumbo: 0 }), sitio: () => { const p = Jardines.ultimo; return p ? { x: p.m.x, y: p.m.y + 6, z: p.m.z } : { x: 150, y: 2, z: 516 }; }, voz: [['ilda', 'Registro cuatro. Si flotan solos, es que el mar todavía empuja desde abajo.']] },
    ],
    cierre: [['tano', 'Una señora del tercer jardín pregunta si puedes volver el jueves a regar.']],
  },
  m5: {
    titulo: 'La aguja de cristal', sobre: 'Misión 5', latido: 'Latido 5 de 5 recuperado', horas: 'La noche avanza: llega lo más oscuro', despues: 5, premio: 20,
    inicio: { texto: 'Ve al pie de la torre de Calma', sitio: () => ({ x: Ciudad.sitios.calma.x + 3, y: 0.15, z: Ciudad.sitios.calma.z + 40 }), voz: [['ilda', 'Registro cinco. Lo que falta por contar lo borraron de la red. Queda una copia arriba, en la torre.'], ['tano', 'Doscientos metros de torre. Te espero con los pies en el suelo, si no te importa.']] },
    fases: [
      { tipo: 'trepa', nivel: 0, control: true, texto: 'Sube a la primera repisa', desde: () => repisa(-1), leccion: 'Los chorros te suben. Esquiva los haces rojos',
        voz: [['tano', 'La torre escupe el agua que roba. Métete en los chorros y déjate llevar.'], ['nereo', 'El acceso a la azotea es solo para personal autorizado, señorita.']] },
      { tipo: 'trepa', nivel: 1, control: true, texto: 'Sube a la segunda repisa', desde: () => repisa(0), leccion: 'En las franjas rojas no hay Espuma', voz: [['vera', 'Personal autorizado. Llevo el uniforme puesto.']] },
      { tipo: 'trepa', nivel: 2, control: true, texto: 'Sube a la tercera repisa', desde: () => repisa(1), voz: [['tano', 'Desde aquí abajo ya no distingo si eres tú o una gaviota.']] },
      { tipo: 'trepa', nivel: 3, control: true, texto: 'Llega arriba del todo', desde: () => repisa(2), voz: [['nereo', 'Si me permite, hablemos. Lo que hay arriba no le va a gustar, me temo.']] },
      Object.assign({ tipo: 'escena', control: true, texto: '', desde: () => repisa(3), voz: [['ilda', 'Fui yo, Vega. Yo les pedí que pararan el mar, porque venía una ola que no cabía en la bahía.'], ['nereo', 'Y lo paramos. No la soltamos: salía muy caro, y la calma se vende sola.'], ['ilda', 'Sigo dentro del Dique, frenándola a mano. No me queda mucho brazo.']] }, TOMAS.verdad),
      { tipo: 'latido', control: true, texto: 'Recupera el latido', desde: () => repisa(3), sitio: () => ({ x: Ciudad.sitios.calma.x, y: 206, z: Ciudad.sitios.calma.z - 5.5 }), voz: [['vera', 'Aguanta, Ilda. Voy por el paseo.']] },
    ],
    cierre: [['tano', 'Nueve días buscándola y estaba sujetando el mar. Ve al Dique, Vega.']],
  },
  m6: {
    titulo: 'El Dique', sobre: 'Misión 6', latido: 'El Dique ha caído. Ilda está a salvo', horas: 'La noche avanza: llega la tormenta', despues: 6, premio: 20,
    inicio: { texto: 'Ve al patio del Astillero, frente al Dique', sitio: () => ({ x: -400, y: 0.1, z: 0 }), voz: [['tano', 'Todo lo que le han quitado al mar está en el Astillero. Ve por el paseo hasta el final y no te pares a saludar.']] },
    fases: [
      Object.assign({ tipo: 'escena', control: true, texto: '', desde: () => ({ x: -486, y: 0.05, z: 3, rumbo: -PI / 2 }), voz: [['nereo', 'Señorita Vega, está usted en una zona de obras. Le presento la obra.']] }, TOMAS.dique),
      { tipo: 'cerrojos', control: true, texto: 'Rompe los cerrojos rojos: quedan 3', desde: () => ({ x: -468, y: 0.05, z: 3, rumbo: -PI / 2 }), leccion: 'Golpea el cerrojo rojo con|[golpe]|cuando se aparte el panel',
        voz: [['tano', 'Tres cerrojos, uno encima de otro. Los paneles van y vienen; espera a que se aparten.'], ['ilda', 'Vega, soy yo, estoy dentro. Golpea sin miedo, que esto aguanta más que yo.']] },
      { tipo: 'succion', control: true, texto: 'Aguanta hasta que abra el pecho', desde: () => ({ x: -462, y: 0.05, z: 3, rumbo: -PI / 2 }),
        voz: [['ilda', 'Ahora intentará tragarte. Déjate: con una ola debajo, la corriente trabaja para ti.'], ['nereo', 'Protocolo de succión. Es por su seguridad.']] },
      { tipo: 'deriva', control: true, texto: 'Esquiva el brazo hasta que se clave', desde: () => ({ x: -470, y: 0.05, z: 3, rumbo: -PI / 2 }), leccion: 'Esquiva con|[esquiva]|y corre por el brazo hasta la cabina',
        voz: [['tano', 'Se ha soltado del muro, y mira lo que había detrás. Eso es una sola ola, Vega.'], ['ilda', 'Es la Ola Cero: por eso lo pedí. Cuando clave el brazo, sube por él y ábreme.']] },
      { tipo: 'remate', control: true, texto: 'Derríbalo con la Rompiente', desde: () => ({ x: -372, y: 0.05, z: 0, rumbo: -PI / 2 }), leccion: 'Pulsa|[rompiente]|y llévate la ola por delante',
        voz: [['ilda', 'Ya estoy fuera de los mandos. Todo lo que te ha prestado el mar, úsalo ahora.']] },
      Object.assign({ tipo: 'escena', control: true, texto: '', desde: () => ({ x: -360, y: 0.05, z: 0, rumbo: -PI / 2 }) }, TOMAS.cae),
    ],
    cierre: [['tano', 'Se acabó el Dique. Y ahora, ¿quién sujeta lo que viene detrás?']],
  },
  m7: {
    titulo: 'Ola Cero', sobre: 'Misión 7', final: true, latido: '', horas: 'La noche se acaba: amanece', despues: 7, premio: 0,
    inicio: { texto: 'Sube al muro del Dique', sitio: () => ({ x: -649, y: 30.1, z: 0 }), voz: [['ilda', 'No se puede parar, pero sí romper. Las olas rompen donde sube el fondo: en el faro.'], ['tano', 'Mírala de cerca antes de correr. Desde lo alto del muro se ve bien.']] },
    fases: [
      Object.assign({ tipo: 'escena', control: true, texto: '', desde: () => ({ x: -649, y: 30.1, z: 0, rumbo: PI / 2 }) }, TOMAS.asoma),
      { tipo: 'carrera', control: true, texto: 'Cruza los aros', desde: () => ({ x: -649, y: 30.1, z: 0, rumbo: PI / 2 }), leccion: 'Mantén|[salto]|al caer y suelta al subir: no te pares',
        aros: [[-520, 22], [-385, 15], [-245, 30], [-100, 15], [50, 32], [195, 15], [335, 32], [490, 18]],
        voz: [['tano', 'Corre al faro, todo recto por el paseo. No mires atrás.'], ['vera', 'He mirado.'], ['ilda', 'Que te siga. Cuanto más cerca del faro, menos fondo tiene.']] },
      { tipo: 'romper', control: true, texto: 'Llega al faro', desde: () => ({ x: 440, y: 0.2, z: 0, rumbo: PI / 2 }), voz: [['ilda', 'Ahora, Vega. Media vuelta.']] },
      Object.assign({ tipo: 'escena', control: true, texto: '', desde: () => ({ x: 585, y: 12, z: 0, rumbo: -PI / 2 }) }, TOMAS.final),
    ],
    cierre: null,
  },
};

// el tren de la misión es siempre el primero. «cortado»: recorrido en el que se acaba la vía
const Trenes = {
  cortado: 0,
  anden() { return Ciudad.via.norteAPaseo - 40; },
  // lo coloca «antes» metros antes de la estación y deja a Vera en el andén
  saleDe(antes) { const s = this.anden(), t = Vida.trenes[0]; this.pon(s - antes); t.quiere = t.vel = CFG.tren.velocidad; this.cortado = s + Ciudad.via.largo * 2.2; return { x: 424, y: 18.4, z: 4, rumbo: 0 }; },
  pon(s) { const [a, b] = Vida.trenes; a.s = s; b.s = s - Ciudad.via.largo * 0.5; Vida.colocaTrenes(); },
  // reintento de los frenos: otra vez sobre el tren, con vía de sobra por delante
  sobreElTren() {
    const t = Vida.trenes[0], L = Ciudad.via.largo; if (this.cortado - t.s < L || this.cortado - t.s > L * 2.5) this.cortado = t.s + L * 1.8; t.vel = Math.max(t.vel, 15); Vida.colocaTrenes();
    const m = t.vagones[4]; return { x: m.x - m.c * 5.5, y: m.y + m.alto, z: m.z - m.s * 5.5, rumbo: m.a + PI / 2, sobre: m };
  },
  // recargar con el tren ya parado: se queda donde lo dejaron los frenos, en el paseo
  parado() { const t = Vida.trenes[0]; if (t.vel > 0.1) { this.pon(this.anden() - 60); t.quiere = t.vel = 0; Vida.colocaTrenes(); } const m = t.vagones[2]; return { x: m.x, y: m.y + m.alto, z: m.z, rumbo: m.a + PI / 2, sobre: m }; },
  encima(i) { const m = Vida.trenes[0].vagones[i]; return { x: m.x, y: m.y + m.alto + 1.6, z: m.z }; },
  // si Vera se queda atrás, el tren afloja hasta que lo alcanza; «normal» es la velocidad que llevaría
  afloja(d, dt, normal) {
    const t = Vida.trenes[0], p = Jugador.p; let n = 1e9; for (const m of t.vagones) n = Math.min(n, Math.hypot(m.x - p.x, m.z - p.z));
    d.lejos = this.arriba(Jugador) ? 0 : (d.lejos || 0) + dt; t.quiere = d.lejos > 3 ? Math.min(normal, d.lejos > 40 ? 1.5 : d.lejos > 22 ? 5 : n > 60 ? 7 : 12) : normal;
  },
  arriba(j) { return !!j.sobre && Vida.trenes[0].vagones.includes(j.sobre); },
};

const VUELVE_MOTO = 6;                                      // s a pie, en las misiones en moto, antes de perder
Object.assign(TIPOS, {
  // sigilo: vigías que barren con la mirada. Si una entra en combate, se pierde (con ayuda por derrotas, un margen para callarla)
  // oleadas: grupos de máquinas alrededor de un punto. La fase acaba cuando cae la última del último grupo
  oleadas: {
    empieza(f,d,m) {
      const M = MISIONES[m.id], s = M.entrada, p = Jugador.p; Calle.retira();
      if (!f.ola || Math.hypot(p.x - M.centro[0], p.z - M.centro[1]) > 45) Juego.coloca(s.x,s.y,s.z,s.rumbo);
      if (f.ola) m.motivo = 'Vuelves a la oleada '+(f.ola+1);
      d.t = f.ola ? 1.6 : 1.2; d.sale = false; m.pon(M.centro[0],1,M.centro[1]);
    },
    paso(f,d,m,dt) {
      if (Juego.estado !== 'jugando') return false;
      const M = MISIONES[m.id];
      m.fija = m.t < 14;                                   // la pista, también con el rótulo del encargo o un aviso en pantalla
      if (!d.sale) {
        if ((d.t -= dt) > 0) return false;
        d.sale = true;
        d.g = 0; this.sale(M,f,d); return false;
      }
      const G = M.olas[f.ola]; let cerca = null, n = 0;
      for (const e of Enemigos.lista) if (e.vivo && e.ola) { n++; if (!cerca || e.dist < cerca.dist) cerca = e; }
      if (n <= M.deja && d.g < G.length) { this.sale(M,f,d); return false; }   // el refuerzo entra antes de acabar con las que quedan
      for (let i = d.g; i < G.length; i++) n += G[i].length;
      if (n && n !== d.n) { d.n = n; m._pinta('Oleada '+(f.ola+1)+' de '+M.olas.length+' · '+(n > 1 ? 'Quedan ' : 'Queda ')+n); }
      if (cerca) { Object.assign(m.sitio,cerca.p); return false; }
      const j = Jugador; j.vida = Math.min(j.vidaMax, j.vida + M.respiro);      // un respiro entre tandas
      return true;
    },
    sale(M,f,d) {
      M.olas[f.ola][d.g++].forEach(([t,dx,dz],i) => { const x = M.centro[0] + dx, z = M.centro[1] + dz, y = Mundo.alturaBajo(x,z,3);
        Enemigos.nuevo(t,x,t === 'boya' || t === 'raya' ? y + 2.4 : y,z,{ ola: true, zona: 30, rango: M.rango, sig: 0.9 + i * 0.35 }); });
    },
  },
  sigilo: {
    empieza(f,d,m) {
      const M = MISIONES[m.id], s = M.entrada; Calle.retira(); Juego.coloca(s.x,s.y,s.z,s.rumbo); d.t = 0; d.n = -1; d.total = M.vigias.length;
      m.hundidas ||= [];                                   // las que ya se han hundido no vuelven al repetir (se vacía en para)
      d.vigias = M.vigias.map(([x,z,r,amp],i) => m.hundidas.includes(i) ? null :
        Enemigos.nuevo('boya',x,1.6,z,{percibe:true,rumbo:r,zona:CFG.calle.zona,vigia:[r,amp*RAD,.45]}));
      m.pon(M.vigias[0][0],1.6,M.vigias[0][1]);
    },
    paso(f,d,m,dt) {
      if (Juego.estado !== 'jugando') return false;
      let n = 0, vista = false, cerca = null;
      for (const e of Enemigos.lista) { if (!e.vivo || !e.vigia) continue; n++; if (e.alerta === 'combate') vista = true; if (!cerca || e.dist < cerca.dist) cerca = e; }
      d.vigias.forEach((e,i) => { if (e && !e.vivo && !m.hundidas.includes(i)) m.hundidas.push(i); });
      if (vista) {
        if ((d.t += dt) > [0,.8,1.8][Misiones.ayuda]) { m.motivo = 'Te han visto'; return 'mal'; }
        if (d.n !== 'vista') { d.n = 'vista'; m._pinta('Una vigía te ha visto. ¡Húndela antes de que dé la alarma!'); }
        return false;
      }
      d.t = 0;
      if (!n) return true;
      Object.assign(m.sitio,cerca.p);
      if (n !== d.n) { d.n = n; m._pinta('Vigías hundidas · '+(d.total-n)+' de '+d.total); }
      return false;
    },
  },
  galerna: {
    empieza(f,d,m) {
      const M = MISIONES[m.id], s = M.entrada;
      Juego.coloca(s.x,s.y,s.z,s.rumbo); Moto.aparca(s); Moto.sube(); Moto.reserva = CFG.moto.tTurbo; Moto.tocada = 0;
      d.n = 0; m.reloj = M.aros ? CFG.moto.marcas[0] : M.tiempo || CFG.moto.persecucion;
      if (M.aros) {
        m.aros = M.aros.map(([x,z]) => ({x,y:2,z,R:4,hecho:false}));
        m.sitio = m.aros[0];
      } else {
        const H = M.huyen || [[-257,2],[-194,-3],[-131,3]], r = M.rumbo ?? PI/2;
        for (const [x,z] of H) {
          const e = Enemigos.nuevo('boya',x,.9,z,{huida:true,filtro:(n,o)=>o.tipo === 'embiste' ? n : 0});
          e.rumbo = r; e.v.x = Math.sign(r)*(M.vel || CFG.moto.huida);
          if (M.vel) e.huidaV = M.vel; if (M.zig) { e.zig = M.zig; e.z0 = z; }
        }
        d.total = H.length; m.pon(H[0][0],.9,H[0][1]);
      }
    },
    paso(f,d,m,dt) {
      if (Juego.estado !== 'jugando') return false;
      const presas = !m.aros && Enemigos.lista.some(b=>b.vivo && b.huida);
      if (!m.aros && !presas) return true;                  // también si la última la tira de la moto
      if ((m.reloj-=dt)<=0) { m.motivo = 'Se ha acabado el tiempo'; return 'mal'; }
      if (Jugador.modo !== 'moto') {
        // a pie: aviso, cuenta atrás y la marca del objetivo encima de la moto
        if (!d.aPie) { d.aPie = 0; d.antes = [m.texto,m.sitio,m.leccion,m.fija]; m.sitio = Moto.p; m.leccion = 'Pulsa|[moto]|para volver a la Galerna'; m.fija = true; }
        if ((d.aPie += dt) > VUELVE_MOTO) { m.motivo = 'Has tardado demasiado en volver a la Galerna'; return 'mal'; }
        const s = Math.ceil(VUELVE_MOTO-d.aPie);
        if (s !== d.s) { d.s = s; m._pinta('Vuelve a la Galerna · '+s+' s'); }
        return false;
      }
      if (d.aPie) { const [t,sitio,l,f] = d.antes; d.aPie = d.s = 0; m.sitio = sitio; m.leccion = l; m.fija = f; m._pinta(t); }
      if (m.aros) {
        const a = m.aros[d.n], p = Jugador.p;
        if (Math.abs(p.x-a.x)>.6 || Math.hypot(p.y+.9-a.y,p.z-a.z)>a.R) return false;
        a.hecho = true; Eventos.emite('aro',a,true);
        if (++d.n === m.aros.length) {
          const q = Guardado.partida, ms = Math.round(m.t*1000);
          q.vueltaMs = Math.min(q.vueltaMs || ms,ms);
          Eventos.emite('avisa',Moto.medalla(ms),(ms/1000).toFixed(2).replace('.',',')+' s');
          return true;
        }
        m.sitio = m.aros[d.n]; m._pinta('Vuelta a Marabrava · '+d.n+' de 8 aros');
      } else {
        const e = Enemigos.lista.find(b=>b.vivo && b.huida);
        Object.assign(m.sitio,e.p);
        const n = Enemigos.vivos();
        const T = d.total || 3; if (n !== d.n) { d.n = n; m._pinta('Embiste a las Boyas · '+(T-n)+' de '+T); }
      }
      return false;
    },
  },
  polizones: {
    empieza(f, d, m) {
      if (!m.fase) {
        Estaciones.averia();
        m.pon(MISIONES.polizones.entrada.x, CFG.tren.alto + .35, Estaciones.porId('tejares').z);
        return;
      }
      m.sitio = null;
      const v = Vida.trenes[0].vagones[2];
      for (const u of [-2, 1, 4]) Enemigos.nuevo('boya', v.x + v.c * u, v.y + 1.65, v.z + v.s * u, { zona: 2, vagon: v });
    },
    paso(f, d, m) {
      if (Juego.estado !== 'jugando') return false;
      const v = Vida.trenes[0].vagones[2], p = Jugador.p;
      if (Math.hypot(p.x - v.x, p.y - v.y, p.z - v.z) > CFG.estaciones.hueco) {
        EncargosJefe.fin(MISIONES.polizones, false); return false;
      }
      if (!m.fase) return Estaciones.dentro?.v === v;
      // También después de un Géiser o un lanzador, que mueven por su cuenta.
      for (const e of Enemigos.lista) if (e.vagon === v) Estaciones.contieneBoya(e);
      return !Enemigos.vivos();
    },
  },
  ir: { paso(F, d, M) { return M.dist < F.radio; } },
  // quedarse junto al aparato un momento, o darle un golpe
  mareografo: {
    empieza(F, d, M) { const a = d.a = Ciudad.mareografos[F.cual]; a.carga = 0; M.pon(a.x, a.y, a.z); },
    paso(F, d, M, dt) {
      const a = d.a, p = Jugador.p, cerca = Math.hypot(a.x - p.x, a.z - p.z) < 4.2 && Math.abs(a.y - p.y) < 3.5; a.carga = limita(a.carga + (cerca ? dt / 0.6 : -dt), 0, 1);
      if (cerca && Combate.tGolpe < 0.1) a.carga = 1; if (a.carga < 1) return false; a.luz = 1; Eventos.emite('enciende', a); return true;
    },
  },
  limpia: {
    empieza(F, d, M) { d.o = -1; d.c = F.centro(); d.espera = 0.9; M.sitio = null; },
    paso(F, d, M, dt) {
      const n = Enemigos.vivos();
      if (n === 0 && (d.espera -= dt) <= 0) { if (++d.o >= F.oleadas.length) return true; d.espera = 0.7; for (const [t, x, z, y] of F.oleadas[d.o]) { const q = Ciudad.hueco(d.c, x, z, 1.5); Enemigos.nuevo(t, q.x, q.y + y, q.z, t === 'ancla' ? { zona: 26 } : null); } }
      M.cuenta = n; M.alMasCercano(28); return false;
    },
  },
  latido: {
    empieza(F, d, M) { Eventos.emite('latido', M.sitio); },
    paso(F, d, M) { const s = F.sitio(), p = Jugador.p; M.sitio.x = s.x; M.sitio.y = s.y; M.sitio.z = s.z; return Math.hypot(s.x - p.x, s.y - p.y - 0.9, s.z - p.z) < 4.5; },
  },
  subir: {
    empieza(F, d, M) { if (!Trenes.cortado) Trenes.saleDe(150); M.pon(0, 0, 0); this._sigue(M); },
    _sigue(M) { let m = null, n = 1e9; for (const v of Vida.trenes[0].vagones) { const q = Math.hypot(v.x - Jugador.p.x, v.z - Jugador.p.z); if (q < n) { n = q; m = v; } } M.sitio.x = m.x; M.sitio.y = m.y + m.alto; M.sitio.z = m.z; },
    paso(F, d, M, dt) { this._sigue(M); if (M.t > 9) Trenes.afloja(d, dt, 24); if (Trenes.cortado - Vida.trenes[0].s < Ciudad.via.largo) Trenes.cortado += Ciudad.via.largo; return Trenes.arriba(Jugador); },   // si se escapa, da otra vuelta
  },
  frenos: {
    empieza(F, d, M) {
      d.i = 0; const l = Vida.trenes[0].vagones; M.rotosFreno = M.rotosFreno || [];
      for (let k = 1; k <= 4; k++) if (!M.rotosFreno.includes(k)) { const m = l[k]; Enemigos.nuevo('freno', m.x, m.y + m.alto, m.z, { sobre: m, sx: 3, k }); }
      M.pon(0, 0, 0); this._vel(M);
    },
    _vel(M) { Vida.trenes[0].quiere = [24, 22, 20, 17, 0][M.rotosFreno.length]; },
    paso(F, d, M, dt) {
      Trenes.afloja(d, dt, [24, 22, 20, 17, 0][M.rotosFreno.length]);
      // se ha caído: primero una pista y, si no lo alcanza, vuelve sola al techo
      const cae = d.lejos > 7; if (cae !== !!d.cae) { d.cae = cae; M.leccion = cae ? 'Vuelve al tren: pulsa|[geiser]|y sube al techo' : F.leccion; M.fija = cae; }
      if (d.lejos > 28) { const s = Trenes.sobreElTren(), h = Jugador.vida; Juego.coloca(s.x, s.y + 0.05, s.z, s.rumbo); Jugador.vida = h; if (s.sobre) { Jugador.v.x = s.sobre.vx; Jugador.v.z = s.sobre.vz; } d.lejos = 0; return false; }
      const t = Vida.trenes[0], j = Jugador.p; let quedan = 0, mejor = 1e9, bits = 0;
      for (const e of Enemigos.lista) if (e.tipo === 'freno' && e.vivo) { quedan++; bits |= 1 << e.k; const q = Math.hypot(e.p.x - j.x, e.p.z - j.z); if (q < mejor) { mejor = q; M.sitio.x = e.p.x; M.sitio.y = e.p.y + 1; M.sitio.z = e.p.z; } }
      if (quedan < 4 - M.rotosFreno.length) for (let k = 1; k <= 4; k++) if (!(bits & 1 << k) && !M.rotosFreno.includes(k)) { M.rotosFreno.push(k); this._vel(M); Eventos.emite('freno', M.rotosFreno.length); }
      while (d.i < F.rayas.length && M.t > F.rayas[d.i][0]) { if (Enemigos.vivos() < 3) for (let k = 0; k < F.rayas[d.i][1]; k++) Enemigos.nuevo('raya', j.x + (k ? 26 : -26), j.y + 22, j.z - 34); d.i++; }
      M.cuenta = quedan; M.restante = Trenes.cortado - t.s; if (M.restante < 0) return 'mal';
      return quedan === 0;
    },
  },
  parada: {
    empieza(F, d, M) { Vida.trenes[0].quiere = 0; M.sitio = null; for (const e of Enemigos.lista) if (e.vivo && e.tipo === 'raya') Enemigos.rompe(e); Eventos.emite('frenazo'); },
    paso(F, d, M) { return Vida.trenes[0].vel < 0.1 && M.t > 1.5; },
  },
});

// Escenas.trasSuperar recibe la ficha de la misión cuando Misiones.id ya se ha limpiado.
for (const id of ORDEN) MISIONES[id].id = id;

const Misiones = {
  id: null, fase: 0, texto: '', sitio: null, dist: 0, t: 0, T: 0, d: {}, cuenta: 0, restante: 0, esperando: null, tCirculo: 0, racha: 0, control: 0, rotosFreno: null, dichas: {}, leccion: '', ayuda: 0, caidas: 0, aros: null, regalo: false, fija: false, libre: false, cierre: null, hundidas: null, motivo: '',      // motivo: por qué se pierde, para la pantalla de derrota

  para() {
    if (this.id === 'polizones') Estaciones.reanuda();
    Calle.retira(); EncargosJefe.limpia(); Libre.para(); this.id = this.esperando = null; this.texto = this.leccion = ''; this.sitio = null; this.libre = false; this.t = this.T = this.fase = this.restante = this.cuenta = this.dist = this.tCirculo = 0; this.rotosFreno = this.hundidas = null; this.motivo = ''; this.dichas = {};
    Jugador.guia = null; Jugador.ataCamara = false; this.ayuda = this.caidas = 0; this.aros = null; this.regalo = this.fija = false; this.reloj = undefined; Jefe.para(); OlaCero.para(); Campanas.para(); Jardines.para(); Aguja.para(); Vida.ilda = null; Vera.forzada = null; if (Juego.escena) { Juego.escena = Juego.saltaEscena = false; Juego.lenta(1); }
    Dibujo.oleaje = Guardado.partida.hechas.includes('m7') ? 1 : 0; U.uFrente.value.y = 0;
    Trenes.cortado = 0; Enemigos.limpia(); for (const t of Vida.trenes) t.quiere = CFG.tren.velocidad; Eventos.emite('objetivo', this);
  },
  pon(x, y, z) { this.sitio = { x, y, z }; },
  habla(l, clave) { if (!l || this.dichas[clave]) return; this.dichas[clave] = true; for (const [q, t] of l) Eventos.emite('radio', q, t); },
  _pinta(texto) { this.texto = texto; Eventos.emite('objetivo', this); },

  // lo siguiente que hay que hacer según lo guardado
  sigue() {
    this.para(); const p = Guardado.partida, id = ORDEN.find(i => !p.hechas.includes(i)); for (const a of Ciudad.mareografos) a.luz = p.hechas.includes('m1') ? 1 : 0;
    if (!id) { this.libre = true; this._pinta('Explora Marabrava · Consulta el mapa'); return; }
    const M = MISIONES[id]; if (!M.inicio) { this.empieza(id); return; }
    this.esperando = id; const s = M.inicio.sitio(); this.pon(s.x, s.y, s.z); this.habla(M.inicio.voz, id + 'i'); this._pinta(M.inicio.texto);
  },
  empieza(id, fase = 0) { const M = MISIONES[id]; if (M.iniciaEnSala) return Interiores.entra(M.interior); if (!M.moto) Moto.aPie(); this.para(); this.id = id;
    this.racha = 0; if (id === 'm1') Ciudad.mareografos.forEach((a, i) => { a.luz = i < fase ? 1 : 0; a.carga = 0; }); Eventos.emite('mision', M, fase); this._fase(fase);
  },
  salta(id, fase = 0) { if (MISIONES[id].iniciaEnSala) return this.empieza(id); let c = fase; while (c && !MISIONES[id].fases[c].control) c--; this.empieza(id, c); this.reintenta(); if (c !== fase) this._fase(fase); },                    // solo pruebas
  _fase(n) {
    if (this.d.vuelve) { Jugador.guia = null; Jugador.ataCamara = false; Juego.lenta(1); Camara.suelta(0.4); }
    const M = MISIONES[this.id], F = M.fases[n]; if (F.tipo === 'escena' && Jugador.modo === 'moto') Moto.baja('pie');   // las escenas, a pie
    this.fase = n; this.t = 0; this.d = {}; this.motivo = ''; this.cuenta = 0; this.leccion = F.leccion || '';
    if (F.sitio) { const s = F.sitio(); this.pon(s.x, s.y, s.z); }
    if (F.control && n !== this.control) this.ayuda = this.caidas = 0; this.aros = null; this.regalo = !!F.regalo; this.fija = !!F.fija; this.reloj = undefined; if (Juego.escena) { Juego.escena = Juego.saltaEscena = false; Juego.lenta(1); }
    const T = TIPOS[F.tipo]; if (T.empieza) T.empieza(F, this.d, this);
    if (F.control) { this.control = n; const p = Guardado.partida; Poderes.control(p, this.id, n); if (Juego.apuntaLugar() && n) Eventos.emite('control'); }
    this.habla(F.voz, this.id + n); this._pinta(F.texto);
  },
  // tras dos caídas en el mismo sitio el juego afloja sin decir nada: menos daño y más margen. A la tercera, otro poco
  cae() { this.caidas++; this.ayuda = limita(this.caidas - 1, 0, 2); },
  // vuelve al último punto de control, sin perder nada de lo hecho
  reintenta() {
    if (Interiores.actual?.reintenta) { Interiores.actual.reintenta(); return; }
    if (!this.id) { Calle.retira(); Libre.retira(); const s = Object.assign({}, Jugador.segura); Juego.coloca(s.x, s.y + 0.05, s.z, s.rumbo); return; }
    const F = MISIONES[this.id].fases[this.control]; Enemigos.limpia(); const s = F.desde ? F.desde() : this.lugar(F);
    // morir dentro (H5.4 §1.7): si el punto de control está en un interior (s.lugar), se vuelve a montar; si está fuera, se sale
    if (s.lugar && s.lugar !== Interiores.actual?.id) { Interiores.reinicia(); Interiores.entra(s.lugar, { sinFundido: true, fuerza: true, desde: { x: s.x, y: s.y + 0.05, z: s.z, rumbo: s.rumbo } }); }
    else if (!s.lugar && Interiores.actual) Interiores.reinicia();
    Juego.coloca(s.x, s.y + 0.05, s.z, s.rumbo); if (s.sobre) { Jugador.v.x = s.sobre.vx; Jugador.v.z = s.sobre.vz; }
    this._fase(this.control);
  },
  lugar(F) { if (F.centro) { const a = F.centro(), h = Ciudad.hueco(a, F.lejos || 3, F.lejos || 4, 0.8); return { x: h.x, y: h.y, z: h.z, rumbo: -PI / 2 }; } const l = Guardado.partida.lugar, s = Ciudad.sitios.tano; return l ? Object.assign({}, l) : { x: s.x + 6, y: s.y, z: s.z + 6, rumbo: -PI / 2 }; },
  alMasCercano(lejos) { let m = null, n = 1e9; for (const e of Enemigos.lista) if (e.vivo && !e.quieto && e.dist < n) { n = e.dist; m = e; } if (m && n > lejos) { if (!this.sitio) this.pon(0, 0, 0); this.sitio.x = m.p.x; this.sitio.y = m.p.y; this.sitio.z = m.p.z; } else this.sitio = null; },

  paso(dt) {
    const p = Jugador.p, s = this.sitio; if (s) this.dist = Math.hypot(s.x - p.x, s.y - p.y, s.z - p.z);
    if (this.esperando) {
      // El círculo de M2 alcanza el pasillo del tren parado. Se entra en la misión desde el andén.
      this.tCirculo = s && !Libre.patrulla && !Estaciones.dentro && Math.hypot(s.x - p.x, s.z - p.z) < 6 &&
        p.y > s.y - 4 && p.y < s.y + 9 ? this.tCirculo + dt : 0;
      if (this.tCirculo > 0.6) this.empieza(this.esperando);
      return;
    }
    if (!this.id) return;
    this.t += dt; this.T += dt; this.racha = Math.max(this.racha, Jugador.racha);
    const M = MISIONES[this.id], F = M.fases[this.fase], r = TIPOS[F.tipo].paso(F, this.d, this, dt);
    if (r === 'mal') { Juego.derrota(); return; }
    if (!r) return;
    Eventos.emite('logro', this); if (this.fase + 1 < M.fases.length) this._fase(this.fase + 1); else this._supera(M);
  },
  _supera(M) {
    if (M.encargo && EncargosJefe.lista.includes(this.id)) return EncargosJefe.fin(M, true);
    if (Jugador.modo === 'moto') Moto.baja('pie');            // el plano final y la escena del arma son a pie
    const p = Guardado.partida, id = this.id, T = this.T, racha = this.racha;
    p.mision = null; p.fase = 0; p.hora = Math.max(p.hora, M.despues);
    if (!p.hechas.includes(id)) {
      p.hechas.push(id); p.premio += M.premio; Libre.abre(id);
      Experiencia.mision(id);
    }
    Juego.apuntaLugar(); this.para(); this.cierre = M.cierre; if (M.final) { Juego.creditos(); return; } Cielo.hora(M.despues, 6); Juego.supera(M, T, racha);
  },
};
