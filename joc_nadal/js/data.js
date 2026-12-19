/* ============================================================
   data.js — Continguts educatius dels PDFs de Nadal (Català)
   Nivell 1 (Adaptat, PDF 26-27) i Nivell 2 (Complet, PDF 25-26)
   ============================================================ */

(function () {
  window.JocNadal = window.JocNadal || {};

  // 1. Les 6 missions ordenades (Capítols 1 a 6) del món RPG 3D
  const MISSIONS = [
    {
      num: 1,
      id: 'sumes_restes',
      zone: 'Taller dels Rellotgers',
      dirLabel: 'nord-oest',
      starName: 'Estrella de l\'Enginy',
      npcName: 'Mestra Bruna',
      npcWith: 'la Mestra Bruna',
      icon: '⚙️',
      color: '#e59a18',
      tileX: 9,
      tileY: 7,
      shortDesc: 'Resol sumes i restes al taller per fer girar els engranatges de Nadal.',
      introLines: [
        'Hola! Quina alegria veure\'t al Taller dels Rellotgers! Una ventada ha aturat tots els engranatges de les joguines.',
        'Per tornar-los a posar en marxa, col·loca i resol les operacions de suma i resta. Tens una pissarra amb colors per ajudar-te!'
      ],
      doneLines: [
        'Els engranatges giren com la seda! Pots tornar a practicar més operacions sempre que vulguis.'
      ]
    },
    {
      num: 2,
      id: 'cinema',
      zone: 'Multicines Vila-neu',
      dirLabel: 'oest',
      starName: 'Estrella del Cinema',
      npcName: 'En Lluc',
      npcWith: 'en Lluc',
      icon: '🎬',
      color: '#c9343c',
      tileX: 8,
      tileY: 16,
      shortDesc: 'Observa el cartell del cinema i calcula els berenars i les entrades amb en Lluc.',
      introLines: [
        'Hola! Soc en Lluc. Pel meu aniversari he convidat en Joan, en Jordi i l\'Anna a veure una pel·lícula al cinema!',
        'Ens ajudes a llegir el cartell, calcular el preu del berenar de cadascú i mirar quin canvi ens tornen a taquilla?'
      ],
      doneLines: [
        'Gràcies per ajudar-nos amb les entrades i les crispetes! Vols tornar a revisar el cartell?'
      ]
    },
    {
      num: 3,
      id: 'multiplicacions',
      zone: 'Cova de Gel',
      dirLabel: 'nord-est',
      starName: 'Estrella de la Força',
      npcName: 'Capità Gelat',
      npcWith: 'el Capità Gelat',
      icon: '❄️',
      color: '#48a9e6',
      tileX: 35,
      tileY: 7,
      shortDesc: 'Encén els cristalls de la cova resolent multiplicacions.',
      introLines: [
        'Hola! Soc el Capità Gelat. Els cristalls de la cova s\'han apagat i el pont de llum no brilla.',
        'Resol els reptes de multiplicació per encendre\'ls. Si necessites suport, obre la taula de multiplicar o la pista!'
      ],
      doneLines: [
        'Quina força de càlcul! Els cristalls brillen més que mai. Vols repassar més multiplicacions?'
      ]
    },
    {
      num: 4,
      id: 'sopa_lletres',
      zone: 'Bosc de les Paraules',
      dirLabel: 'est',
      starName: 'Estrella de la Llengua',
      npcName: 'Fada Síl·laba',
      npcWith: 'la Fada Síl·laba',
      icon: '🔤',
      color: '#23865f',
      tileX: 35,
      tileY: 17,
      shortDesc: 'Troba paraules agudes, planes i esdrúixoles a la sopa de lletres.',
      introLines: [
        'Ai, quina sort que hagis arribat! El vent m\'ha barrejat 12 paraules màgiques en aquesta sopa de lletres.',
        'Busca les paraules agudes (groc), les planes (vermell) i les esdrúixoles (blau). En trobar cada paraula, tria de quin grup és!'
      ],
      doneLines: [
        'Has ordenat les paraules amb molta cura! Pots continuar fins a trobar-les totes dotze.'
      ]
    },
    {
      num: 5,
      id: 'timi',
      zone: 'Cabana de Sant Esteve',
      dirLabel: 'sud-oest',
      starName: 'Estrella de la Lectura',
      npcName: 'La Marta',
      npcWith: 'la Marta',
      icon: '🐶',
      color: '#9b59b6',
      tileX: 10,
      tileY: 25,
      shortDesc: 'Llegeix «El dia que va arribar en Timi» i descobreix tots els secrets del conte.',
      introLines: [
        'Passa, passa! A fora fa fred i aquí dins tinc una història molt especial d\'un dia de Sant Esteve.',
        'Si llegeixes el conte d\'en Timi i respons les preguntes, podràs conèixer el nostre cadell i vindrà amb tu a passejar!'
      ],
      doneLines: [
        'En Timi està feliç d\'acompanyar-te pel poble! Vols tornar a llegir el conte o dibuixar el pijama?'
      ]
    },
    {
      num: 6,
      id: 'postal',
      zone: 'Escriptori Reial',
      dirLabel: 'sud-est',
      starName: 'Estrella dels Records',
      npcName: 'Carter Reial',
      npcWith: 'el Carter Reial',
      icon: '✉️',
      color: '#d95b26',
      tileX: 34,
      tileY: 25,
      shortDesc: 'Prepara l\'esborrany i escriu una postal del teu moment preferit del Nadal.',
      introLines: [
        'Salutacions! Soc el Carter Reial de Vila-neu. Recullo els millors records de Nadal per guardar-los a la biblioteca màgica.',
        'Omple l\'esborrany pas a pas i crea la teva postal del moment preferit del Nadal. Podràs escoltar-la i imprimir-la!'
      ],
      doneLines: [
        'La teva postal ha quedat preciosa! Pots rellegir-la, editar-la o imprimir-la quan vulguis.'
      ]
    }
  ];

  // 2. Operacions de SUMES I RESTES (PDF 26-27 Nivell 1 / PDF 25-26 Nivell 2)
  const MATH_ADD_SUB = {
    1: [
      { expr: '45 + 38', op: '+', nums: [45, 38], answer: 83, hint: 'Suma primer les unitats: 5 + 8 = 13 (en portes 1). Després 4 + 3 + 1 = 8.' },
      { expr: '67 + 26', op: '+', nums: [67, 26], answer: 93, hint: 'Unitats: 7 + 6 = 13 (en portes 1). Desenes: 6 + 2 + 1 = 9.' },
      { expr: '29 + 54', op: '+', nums: [29, 54], answer: 83, hint: 'Unitats: 9 + 4 = 13 (en portes 1). Desenes: 2 + 5 + 1 = 8.' },
      { expr: '86 - 34', op: '-', nums: [86, 34], answer: 52, hint: 'Unitats: 6 - 4 = 2. Desenes: 8 - 3 = 5.' },
      { expr: '72 - 45', op: '-', nums: [72, 45], answer: 27, hint: 'De 5 fins a 12 van 7 (en portes 1). De 5 (4+1) fins a 7 van 2.' },
      { expr: '93 - 58', op: '-', nums: [93, 58], answer: 35, hint: 'De 8 fins a 13 van 5 (en portes 1). De 6 (5+1) fins a 9 van 3.' },
      { expr: '235 + 142', op: '+', nums: [235, 142], answer: 377, hint: 'Suma columna a columna: 5+2=7, 3+4=7, 2+1=3.' },
      { expr: '318 + 256', op: '+', nums: [318, 256], answer: 574, hint: 'Unitats: 8+6=14 (en portes 1). Desenes: 1+5+1=7. Centenes: 3+2=5.' },
      { expr: '427 + 165', op: '+', nums: [427, 165], answer: 592, hint: 'Unitats: 7+5=12 (en portes 1). Desenes: 2+6+1=9. Centenes: 4+1=5.' },
      { expr: '568 - 235', op: '-', nums: [568, 235], answer: 333, hint: 'Resta columna a columna: 8-5=3, 6-3=3, 5-2=3.' },
      { expr: '749 - 326', op: '-', nums: [749, 326], answer: 423, hint: 'Resta columna a columna: 9-6=3, 4-2=2, 7-3=4.' },
      { expr: '685 - 243', op: '-', nums: [685, 243], answer: 442, hint: 'Resta columna a columna: 5-3=2, 8-4=4, 6-2=4.' },
      { expr: '23 + 15 + 31', op: '+', nums: [23, 15, 31], answer: 69, hint: 'Unitats: 3+5+1=9. Desenes: 2+1+3=6.' },
      { expr: '34 + 12 + 27', op: '+', nums: [34, 12, 27], answer: 73, hint: 'Unitats: 4+2+7=13 (en portes 1). Desenes: 3+1+2+1=7.' },
      { expr: '18 + 25 + 36', op: '+', nums: [18, 25, 36], answer: 79, hint: 'Unitats: 8+5+6=19 (en portes 1). Desenes: 1+2+3+1=7.' }
    ],
    2: [
      { expr: '4252 + 389', op: '+', nums: [4252, 389], answer: 4641, hint: 'Col·loca el 389 alineat per les unitats: 2+9=11, 5+8+1=14, 2+3+1=6, 4.' },
      { expr: '2178 + 872', op: '+', nums: [2178, 872], answer: 3050, hint: 'Unitats: 8+2=10. Desenes: 7+7+1=15. Centenes: 1+8+1=10. Milers: 2+1=3.' },
      { expr: '2388 + 475', op: '+', nums: [2388, 475], answer: 2863, hint: '8+5=13 (en portes 1), 8+7+1=16 (en portes 1), 3+4+1=8, milers 2.' },
      { expr: '3867 - 745', op: '-', nums: [3867, 745], answer: 3122, hint: 'Sense portar-ne: 7-5=2, 6-4=2, 8-7=1, 3-0=3.' },
      { expr: '4986 - 3762', op: '-', nums: [4986, 3762], answer: 1224, hint: 'Columna a columna: 6-2=4, 8-6=2, 9-7=2, 4-3=1.' },
      { expr: '2679 - 1024', op: '-', nums: [2679, 1024], answer: 1655, hint: '9-4=5, 7-2=5, 6-0=6, 2-1=1.' },
      { expr: '37,50 + 2,80 + 5', op: '+', nums: [37.50, 2.80, 5.00], decimals: true, answer: 45.30, answerDisplay: '45,30', hint: 'Alinea les comes! El 5 és 5,00. Centèsimes 0, dècimes 5+8=13 (en portes 1), unitats 7+2+5+1=15, desenes 3+1=4.' },
      { expr: '58,95 + 3,67 + 8', op: '+', nums: [58.95, 3.67, 8.00], decimals: true, answer: 70.62, answerDisplay: '70,62', hint: 'Alinea les comes (8 = 8,00). 5+7=12, 9+6+1=16, 8+3+8+1=20, 5+2=7.' },
      { expr: '78,95 + 5,13 + 4', op: '+', nums: [78.95, 5.13, 4.00], decimals: true, answer: 88.08, answerDisplay: '88,08', hint: 'Alinea les comes (4 = 4,00). 5+3=8, 9+1=10 (en portes 1), 8+5+4+1=18, 7+1=8.' }
    ]
  };

  // 3. Operacions de MULTIPLICACIÓ (Nivell 1 adaptat / Nivell 2 PDF 25-26 exacte)
  const MATH_MULT = {
    1: [
      { a: 4, b: 3, answer: 12, hint: '4 grups de 3: 3 + 3 + 3 + 3 = 12.' },
      { a: 6, b: 5, answer: 30, hint: 'Compta de 5 en 5 sis vegades: 5, 10, 15, 20, 25, 30.' },
      { a: 7, b: 4, answer: 28, hint: '7 × 4 és el doble de 7 × 2 (14 + 14 = 28).' },
      { a: 8, b: 3, answer: 24, hint: '8 + 8 + 8 = 24.' },
      { a: 9, b: 4, answer: 36, hint: 'Pensa 10 × 4 = 40 i resta 4: 40 - 4 = 36.' },
      { a: 7, b: 6, answer: 42, hint: '7 × 5 = 35, i si hi sumes 7 més fa 42.' },
      { a: 8, b: 7, answer: 56, hint: '5, 6, 7, 8 -> 56 = 7 × 8!' },
      { a: 12, b: 3, answer: 36, hint: '10 × 3 = 30 i 2 × 3 = 6. Junts fan 36.' },
      { a: 14, b: 2, answer: 28, hint: 'El doble de 14: 10×2=20 i 4×2=8 -> 28.' },
      { a: 23, b: 3, answer: 69, hint: 'Unitats: 3×3=9. Desenes: 2×3=6 -> 69.' },
      { a: 15, b: 4, answer: 60, hint: '15 + 15 = 30, i el doble de 30 és 60.' },
      { a: 21, b: 4, answer: 84, hint: 'Unitats: 1×4=4. Desenes: 2×4=8 -> 84.' }
    ],
    2: [
      { a: 358, b: 29, answer: 10382, p1: 3222, p2: 7160, hint: 'Primer 358 × 9 = 3222. Després 358 × 20 = 7160. Suma-ho: 10382.' },
      { a: 1788, b: 45, answer: 80460, p1: 8940, p2: 71520, hint: '1788 × 5 = 8940 i 1788 × 40 = 71520. Suma: 80460.' },
      { a: 4665, b: 37, answer: 172605, p1: 32655, p2: 139950, hint: '4665 × 7 = 32655 i 4665 × 30 = 139950. Suma: 172605.' },
      { a: 4265, b: 57, answer: 243105, p1: 29855, p2: 213250, hint: '4265 × 7 = 29855 i 4265 × 50 = 213250. Suma: 243105.' },
      { a: 6372, b: 64, answer: 407808, p1: 25488, p2: 382320, hint: '6372 × 4 = 25488 i 6372 × 60 = 382320. Suma: 407808.' },
      { a: 8693, b: 28, answer: 243404, p1: 69544, p2: 173860, hint: '8693 × 8 = 69544 i 8693 × 20 = 173860. Suma: 243404.' }
    ]
  };

  // 4. Anem al cinema! (PDF pàgina 3 — Multicines Girona)
  const CINEMA_DATA = {
    venue: 'MULTICINES GIRONA',
    movie: 'REYES CONTRA SANTA',
    sala: '01',
    sessio: '17:30',
    data: '4-01-2023',
    preuEntrada: 5.50,
    questions: [
      {
        id: 'c1',
        type: 'choice',
        prompt: 'Observa l\'entrada del cartell. Quin dia van al cinema en Lluc i els seus amics?',
        options: ['4 de gener de 2023 (4-01-2023)', '25 de desembre de 2023', '6 de gener de 2023', '14 de gener de 2023'],
        correctIndex: 0,
        hint: 'Mira a la dreta de l\'entrada, on diu «Data».'
      },
      {
        id: 'c2',
        type: 'choice',
        prompt: 'A quina hora comença la sessió de la pel·lícula?',
        options: ['A les 16:00', 'A les 17:30', 'A les 18:30', 'A les 20:15'],
        correctIndex: 1,
        hint: 'Busca l\'apartat «Sessió» al mig de l\'entrada.'
      },
      {
        id: 'c3',
        type: 'choice',
        prompt: 'Quina pel·lícula aniran a veure?',
        options: ['El Tió perdut', 'Els Pastorets', 'Reyes contra Santa', 'Neu a Girona'],
        correctIndex: 2,
        hint: 'És el títol escrit en negreta sota de MULTICINES GIRONA.'
      },
      {
        id: 'c4',
        type: 'price',
        prompt: 'Berenar d\'en LLUC: Crispetes grans (3 €) + refresc mitjà (2 €). Quant costa?',
        coins: ['1 €', '1 €', '1 €', '+', '1 €', '1 €'],
        answer: 5,
        choices: ['4 €', '5 €', '5,50 €', '6 €'],
        hint: 'Suma 3 € de les crispetes grans + 2 € del refresc mitjà.'
      },
      {
        id: 'c5',
        type: 'price',
        prompt: 'Berenar d\'en JOAN: Crispetes petites (2 €) + refresc gran (2,50 €). Quant costa?',
        coins: ['2 €', '+', '2 €', '0,50 €'],
        answer: 4.5,
        choices: ['3,50 €', '4 €', '4,50 €', '5 €'],
        hint: '2 € + 2,50 € = 4,50 €.'
      },
      {
        id: 'c6',
        type: 'price',
        prompt: 'Berenar d\'en JORDI: Crispetes mitjanes (2,50 €) + aigua (1 €). Quant costa?',
        coins: ['2 €', '0,50 €', '+', '1 €'],
        answer: 3.5,
        choices: ['3 €', '3,50 €', '4 €', '4,50 €'],
        hint: '2,50 € + 1 € = 3,50 €.'
      },
      {
        id: 'c7',
        type: 'price',
        prompt: 'Berenar de l\'ANNA: Crispetes mitjanes (2,50 €) + refresc petit (1,50 €). Quant costa?',
        coins: ['2 €', '0,50 €', '+', '1 €', '0,50 €'],
        answer: 4,
        choices: ['3,50 €', '4 €', '4,50 €', '5 €'],
        hint: '2 € + 1 € = 3 €, i 0,50 € + 0,50 € = 1 € més. Total: 4 €.'
      },
      {
        id: 'c8',
        type: 'price',
        prompt: 'En Lluc ha convidat 3 amics, així que són 4 persones. Cada entrada val 5,50 €. Quant paguen per les 4 entrades?',
        coins: ['5,50 €', '5,50 €', '5,50 €', '5,50 €'],
        answer: 22,
        choices: ['16,50 €', '20 €', '22 €', '24 €'],
        hint: 'Dues entrades són 5,50 + 5,50 = 11 €. Quatre entrades són el doble: 11 + 11 = 22 €.'
      },
      {
        id: 'c9',
        type: 'price',
        prompt: 'Si paguen les 4 entrades (22 €) amb un bitllet de 50 €, quin canvi els tornen?',
        coins: ['50 €', '-', '22 €'],
        answer: 28,
        choices: ['18 €', '26 €', '28 €', '32 €'],
        hint: 'Resta 50 - 22. De 22 fins a 30 van 8, i de 30 fins a 50 van 20. Total: 28 €.'
      }
    ]
  };

  // 5. Sopa de lletres (PDF pàgina 4 — 12×12 amb FÀBRICA corregida)
  const SOPA_GRID = [
    'YATWIRIBXOFC',
    'RMGRZEDLYVÀA',
    'JBHONPEHKDBM',
    'KUXRCAROSARI',
    'FLWDORMKCCIS',
    'YÀFINTAAXOCA',
    'KNLNTIDMMLAM',
    'DCLAEDPPLÒAÚ',
    'DIIDNOAOGNCS',
    'FAVOTRPLWIRI',
    'BDORWNELKANC',
    'PINYAWRAZMLA'
  ];

  const SOPA_WORDS = [
    // 4 Agudes (groc)
    { word: 'ORDINADOR', type: 'aguda', syll: 'or-di-na-DOR', start: [2, 3], end: [10, 3], rule: 'La síl·laba tònica és l\'última (DOR). No porta accent perquè acaba en -r.' },
    { word: 'CONTENT', type: 'aguda', syll: 'con-TENT', start: [3, 4], end: [9, 4], rule: 'La síl·laba tònica és l\'última (TENT).' },
    { word: 'REPARTIDOR', type: 'aguda', syll: 're-par-ti-DOR', start: [0, 5], end: [9, 5], rule: 'La síl·laba tònica és l\'última (DOR).' },
    { word: 'PAPER', type: 'aguda', syll: 'pa-PER', start: [7, 6], end: [11, 6], rule: 'La síl·laba tònica és l\'última (PER).' },
    // 4 Planes (vermell)
    { word: 'AMPOLLA', type: 'plana', syll: 'am-PO-lla', start: [5, 7], end: [11, 7], rule: 'La síl·laba tònica és la penúltima (PO).' },
    { word: 'CAMISA', type: 'plana', syll: 'ca-MI-sa', start: [0, 11], end: [5, 11], rule: 'La síl·laba tònica és la penúltima (MI).' },
    { word: 'PINYA', type: 'plana', syll: 'PI-nya', start: [11, 0], end: [11, 4], rule: 'La síl·laba tònica és la penúltima (PI).' },
    { word: 'ROSA', type: 'plana', syll: 'RO-sa', start: [3, 6], end: [3, 9], rule: 'La síl·laba tònica és la penúltima (RO).' },
    // 4 Esdrúixoles (blau)
    { word: 'AMBULÀNCIA', type: 'esdruixola', syll: 'am-bu-LÀN-ci-a', start: [0, 1], end: [9, 1], rule: 'La síl·laba tònica és l\'antepenúltima (LÀN). Les esdrúixoles sempre porten accent!' },
    { word: 'COLÒNIA', type: 'esdruixola', syll: 'co-LÒ-ni-a', start: [4, 9], end: [10, 9], rule: 'La síl·laba tònica és l\'antepenúltima (LÒ). Sempre s\'accentua!' },
    { word: 'MÚSICA', type: 'esdruixola', syll: 'MÚ-si-ca', start: [6, 11], end: [11, 11], rule: 'La síl·laba tònica és l\'antepenúltima (MÚ). Sempre s\'accentua!' },
    { word: 'FÀBRICA', type: 'esdruixola', syll: 'FÀ-bri-ca', start: [0, 10], end: [6, 10], rule: 'La síl·laba tònica és l\'antepenúltima (FÀ). Sempre s\'accentua!' }
  ];

  // 6. Comprensió lectora — «El dia que va arribar en Timi» (PDF pàgines 5 i 6)
  const TIMI_STORY = {
    title: 'El dia que va arribar en Timi',
    paragraphs: [
      'Va ser un dia de Sant Esteve, ara ja fa sis anys. Jo no em trobava gaire bé, estava al llit. Encara ho recordo, duia el pijama d\'ossets que m\'havia regalat la iaia Encarna, era molt maco: el fons era de color cru, els ossets eren de color marró, eren molt divertits, alguns hi tenien llaços de coloraines, d\'altres saltaven i d\'altres estaven estirats de boca terrosa i feien veure que movien les potetes. És una llàstima, però ja no em va bé!',
      'Com us deia, jo tenia mal de panxa, estava estirada al llit i la meva mare asseguda al meu costat fent-me massatges a la panxa (la mare els fa molt bé i ajuden a calmar el dolor) i ens explicava històries a mi i a la meva germana, que estava jugant a terra fent un trencaclosques. El meu pare va marxar sense dir-nos res, em va semblar estrany, però jo tenia altres problemes!',
      'De cop, vam sentir que la porta de casa s\'obria i ningú deia res, no se sentien ni les petjades del pare... totes tres ens vam quedar parades i dèiem: «Qui hi ha?», però ningú ens contestava. A mi em va agafar com una sensació estranya, el mal de panxa va començar a ser més viu, em vaig quedar blanca, mirava la meva mare i ella no deia res, la meva germana va deixar de jugar de cop, es va aixecar i es va agafar a la mare. Teníem tanta por que ens vam quedar immòbils.',
      'Tot d\'una vam començar a sentir com uns gemecs molt fluixets, semblava una criatura; totes tres ens vam mirar i vam tornar a preguntar: «Qui hi ha?»',
      'No us ho podeu imaginar; el cor se\'m va omplir d\'alegria i de tendresa, els ulls de llàgrimes, la panxa se\'m va curar de cop, la meva germana va començar a saltar, les peces del trencaclosques volaven amb els seus salts. Jo no recordo com va ser que vaig sortir del llit. Totes tres ens barallàvem per agafar-lo: era una boleta de pèl preciosa. Tenia les potes tan curtes que quasi no podia caminar. Era el nostre gos, en Timi, un floquet de neu blanc i negre. Les orelles li arribaven a terra i les anava arrossegant al mateix ritme que el cul, que li anava d\'un costat a l\'altre. Tenia la cara blanca, i una taca negra al voltant de la boca; semblava que li haguessin pintat uns llavis de pallasso.',
      'Aquell dia, en Timi va ser la millor medicina! Ara ja us podeu imaginar on era el meu pare i per què va marxar sense dir res.'
    ],
    glossary: [
      { word: 'Sant Esteve', def: 'El 26 de desembre, el dia després de Nadal.' },
      { word: 'Color cru', def: 'Un color blanc trencat o crema molt suau, com la llana sense tenyir.' },
      { word: 'De boca terrosa', def: 'Estirat de panxa a terra.' },
      { word: 'Immòbils', def: 'Quietes del tot, sense moure\'s gens.' },
      { word: 'Gemecs', def: 'Sorolls fluixets que fa algú o un cadell petit.' }
    ],
    questions: [
      {
        id: 't1',
        paraIndex: 0,
        prompt: 'Quants anys té, més o menys, en Timi ara? Com ho has esbrinat?',
        options: [
          'Uns 6 anys, perquè va arribar de cadell un Sant Esteve «ara ja fa sis anys».',
          'Uns 2 anys, perquè encara té les potes molt curtes.',
          'Uns 10 anys, perquè el pijama ja no li va bé.',
          'Només uns mesos, perquè va arribar ahir.'
        ],
        correctIndex: 0,
        hint: 'Llegeix la primera frase del conte (paràgraf 1) i pensa que en Timi era un cadell molt petit.'
      },
      {
        id: 't2',
        paraIndex: 0,
        type: 'pijama',
        prompt: 'Taller del pijama! Tria el fons, l\'estampat i qui va regalar el pijama a la protagonista:',
        hint: 'Mira el primer paràgraf: el fons, els ossets i el nom de la iaia.'
      },
      {
        id: 't3',
        paraIndex: 1,
        prompt: 'Mentre la protagonista era al llit amb mal de panxa, què feien la mare i la germana?',
        options: [
          'La mare cuinava galetes i la germana mirava la tele.',
          'La mare li feia massatges i explicava històries, i la germana feia un trencaclosques a terra.',
          'Totes dues havien sortit amb el pare a passejar.',
          'La mare dormia i la germana pintava el pijama.'
        ],
        correctIndex: 1,
        hint: 'Rellegeix el paràgraf 2.'
      },
      {
        id: 't4',
        paraIndex: 2,
        prompt: 'Qui havia obert la porta i per què no deia res?',
        options: [
          'El vent d\'hivern, que havia empès la porta del carrer.',
          'La iaia Encarna, que portava un altre pijama.',
          'El pare, que havia marxat en secret per portar en Timi de sorpresa!',
          'Un veí que s\'havia equivocat de pis.'
        ],
        correctIndex: 2,
        hint: 'Uneix la pista del paràgraf 2 (el pare marxa sense dir res) amb l\'última frase del conte.'
      },
      {
        id: 't5',
        paraIndex: 4,
        prompt: 'Com era en Timi quan va arribar a casa?',
        options: [
          'Gran i marró, amb orelles punxegudes.',
          'Un cadell blanc i negre, de potes curtes, orelles llargues i una taca negra a la boca com llavis de pallasso.',
          'Tot negre, amb un llaç de coloraines al coll.',
          'Un gatet blanc que saltava molt alt.'
        ],
        correctIndex: 1,
        hint: 'Busca la descripció d\'en Timi al paràgraf 5.'
      },
      {
        id: 't6',
        paraIndex: 5,
        prompt: 'Per què diu la protagonista que «en Timi va ser la millor medicina»?',
        options: [
          'Perquè portava un xarop a la boca.',
          'Perquè l\'alegria i la tendresa de veure\'l li van fer passar el mal de panxa de cop.',
          'Perquè la va acompanyar al metge.',
          'Perquè li va fer massatges a la panxa.'
        ],
        correctIndex: 1,
        hint: 'Mira què passa al principi del paràgraf 5 i a l\'última frase.'
      }
    ]
  };

  // 7. Expressió escrita — Esborrany i banc de paraules (PDF pàgina 7)
  const WRITING_PROMPTS = [
    { id: 'w_intro', label: '1. Presenta\'t', placeholder: 'Ex.: Hola, em dic... i tinc... anys.', chips: ['Hola, em dic...', 'Aquest Nadal...', 'M\'agrada molt el Nadal perquè...'] },
    { id: 'w_moment', label: '2. Quin és el teu moment preferit del Nadal?', placeholder: 'Ex.: El meu moment preferit és fer cagar el tió...', chips: ['Fer cagar el tió', 'Obrir els regals de Reis', 'Sopar amb tota la família', 'Decorar l\'arbre de Nadal', 'Anar a veure les llums'] },
    { id: 'w_when', label: '3. Quan va passar?', placeholder: 'Ex.: Va passar la nit de Nadal / el dia de Sant Esteve...', chips: ['La nit de Nadal', 'El dia de Nadal', 'El dia de Sant Esteve', 'La nit de Reis', 'Per Cap d\'Any'] },
    { id: 'w_where', label: '4. On eres?', placeholder: 'Ex.: Érem a casa dels avis, al menjador...', chips: ['A casa meva', 'A casa dels avis', 'A la plaça del poble', 'A la muntanya amb neu'] },
    { id: 'w_who', label: '5. Amb qui eres?', placeholder: 'Ex.: Hi havia els meus pares, cosins i tiets...', chips: ['Amb la meva família', 'Amb els avis i cosins', 'Amb els meus amics', 'Amb la meva mascota'] },
    { id: 'w_end', label: '6. Com va acabar tot?', placeholder: 'Ex.: Vam menjar torrons, vam cantar nadales i vaig anar a dormir molt feliç.', chips: ['Vam riure molt i vam menjar torrons.', 'Vam cantar nadales junts.', 'Va ser un dia que no oblidaré mai.', 'M\'ho vaig passar d\'allò més bé!'] }
  ];

  // 8. 25 coses a fer aquest Nadal (PDF pàgina 1)
  const REPTES_25 = [
    'Recitar un poema de Nadal a la família',
    'Veure Els Pastorets',
    'Anar a la fira de Santa Llúcia',
    'Aprendre un poema de Nadal',
    'Beure xocolata calenta',
    'Posar menjar al tió',
    'Escriure targetes de Nadal',
    'Decorar l\'arbre de Nadal',
    'Mirar una pel·lícula de Nadal',
    'Anar a una activitat nadalenca del barri',
    'Posar el pessebre',
    'Fer un treball manual nadalenc',
    'Trucar als amics i familiars que viuen lluny',
    'Llegir un llibre nadalenc',
    'Fer-se una foto amb el Patge Reial',
    'Preparar jocs divertits per a la nit de Cap d\'Any',
    'Cuinar galetes',
    'Construir una fortalesa de coixins',
    'Arraulir-se al sofà',
    'Veure les llums de Nadal',
    'Escriure la carta als Reis',
    'Menjar sopa de galets',
    'Preparar el raïm de la nit de Cap d\'Any',
    'Cantar nadales',
    'Començar una nova tradició nadalenca'
  ];

  // 9. Cofres del tresor escampats per Vila-neu
  const CHESTS = [
    { id: 'ch1', x: 18, y: 11, galets: 15, item: 'Tassa de xocolata calenta', msg: 'Has trobat una tassa de xocolata calenta i 15 galets daurats! Recuperes tots els cors!' },
    { id: 'ch2', x: 5, y: 10, galets: 10, item: 'Galetes de gingebre', msg: 'Has obert un cofre amb galetes acabades de coure i 10 galets daurats!' },
    { id: 'ch3', x: 39, y: 10, galets: 15, item: 'Bola brillant de l\'arbre', msg: 'Has trobat una bola daurada per a l\'arbre i 15 galets!' },
    { id: 'ch4', x: 25, y: 5, galets: 20, item: 'Barretina del Tió', msg: 'Quin tresor! Has trobat una barretina màgica i 20 galets daurats!' },
    { id: 'ch5', x: 6, y: 27, galets: 15, item: 'Plat de sopa de galets', msg: 'Mmm! Sopa de galets calenteta i 15 galets daurats. Cors al màxim!' },
    { id: 'ch6', x: 38, y: 28, galets: 20, item: 'Raïm de Cap d\'Any', msg: 'Has trobat dotze grans de raïm de la sort i 20 galets daurats!' },
    { id: 'ch7', x: 22, y: 28, galets: 15, item: 'Figura del pessebre', msg: 'Has trobat una figureta del pessebre i 15 galets daurats!' },
    { id: 'ch8', x: 28, y: 18, galets: 10, item: 'Cançoner de nadales', msg: 'Has trobat un cançoner de nadales i 10 galets daurats!' }
  ];

  // 10. Cartells indicadors pel poble
  const SIGNS = [
    { id: 's1', x: 19, y: 15, text: 'Plaça del Gran Arbre · Nord-oest: Taller · Nord-est: Cova de Gel · Oest: Cinema · Est: Bosc de les Paraules.' },
    { id: 's2', x: 14, y: 9, text: 'Taller dels Rellotgers: posa a prova les teves sumes i restes!' },
    { id: 's3', x: 31, y: 9, text: 'Cova de Gel: compte amb els follets bromistes! Usa la Vareta de Neu (tecla X o E).' },
    { id: 's4', x: 12, y: 18, text: 'Multicines Vila-neu: avui s\'hi projecta «Reyes contra Santa» a les 17:30!' },
    { id: 's5', x: 31, y: 19, text: 'Bosc de les Paraules: agudes en groc, planes en vermell, esdrúixoles en blau.' },
    { id: 's6', x: 15, y: 24, text: 'Cabana de Sant Esteve: pregunta a la Marta per la història d\'en Timi.' },
    { id: 's7', x: 29, y: 24, text: 'Escriptori Reial: escriu la postal del teu moment preferit del Nadal!' }
  ];

  window.JocNadal.Data = {
    MISSIONS,
    MATH_ADD_SUB,
    MATH_MULT,
    CINEMA_DATA,
    SOPA_GRID,
    SOPA_WORDS,
    TIMI_STORY,
    WRITING_PROMPTS,
    REPTES_25,
    CHESTS,
    SIGNS
  };
})();
