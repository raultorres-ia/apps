/* Los tipos de nombres · © 2026 Raül Torres Cobos · Código: AGPL v3 · Contenidos: CC BY-SA 4.0 */
'use strict';

(function () {
  /* ================================================================
     Utilidades
     ================================================================ */
  const CLAVE = 'tiposNombres.v1';
  const movimientoReducido = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const azar = (n) => Math.floor(Math.random() * n);
  const barajar = (a) => {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) { const j = azar(i + 1); [b[i], b[j]] = [b[j], b[i]]; }
    return b;
  };
  const tomar = (a, n) => barajar(a).slice(0, n);
  const unoDe = (a) => a[azar(a.length)];
  const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const minuscula = (t) => t.charAt(0).toLowerCase() + t.slice(1);
  const ANIMOS = ['¡Muy bien!', '¡Genial!', '¡Correcto!', '¡Así se hace!', '¡Bravo!', '¡Fenomenal!', '¡Perfecto!'];
  const CASI = ['¡Casi!', '¡Uy, casi!', '¡Ánimo!', '¡No pasa nada!'];

  /* ================================================================
     Progreso (solo en este navegador, sin datos personales)
     ================================================================ */
  function progresoVacio() { return { lecciones: {}, juegos: {} }; }
  function cargar() {
    try {
      const p = JSON.parse(localStorage.getItem(CLAVE) || 'null');
      if (p && typeof p === 'object') return { lecciones: p.lecciones || {}, juegos: p.juegos || {} };
    } catch (e) { /* sin almacenamiento: seguimos sin guardar */ }
    return progresoVacio();
  }
  let progreso = cargar();
  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(progreso)); } catch (e) { /* nada */ }
    pintarMarcador();
  }

  /* ================================================================
     Nomi, el personaje guía (dibujo propio en SVG)
     ================================================================ */
  let nomiN = 0;
  function nomi(cara, clase) {
    const id = 'nomi-g' + (++nomiN);
    const tinta = '#2b2350';
    let ojos, boca;
    if (cara === 'celebra') {
      ojos = `<path d="M66 104 q12 -16 24 0" fill="none" stroke="${tinta}" stroke-width="6" stroke-linecap="round"/>
              <path d="M110 104 q12 -16 24 0" fill="none" stroke="${tinta}" stroke-width="6" stroke-linecap="round"/>`;
      boca = `<path d="M80 122 q20 32 40 0 z" fill="#ff6b6b" stroke="${tinta}" stroke-width="5" stroke-linejoin="round"/>
              <path d="M90 132 q10 8 20 0" fill="#ffb3b3"/>`;
    } else if (cara === 'piensa') {
      ojos = `<ellipse cx="78" cy="100" rx="14" ry="16" fill="#fff"/><ellipse cx="122" cy="100" rx="14" ry="16" fill="#fff"/>
              <circle cx="82" cy="94" r="8" fill="${tinta}"/><circle cx="126" cy="94" r="8" fill="${tinta}"/>
              <circle cx="85" cy="91" r="3" fill="#fff"/><circle cx="129" cy="91" r="3" fill="#fff"/>
              <path d="M64 80 q12 -8 24 -2" fill="none" stroke="${tinta}" stroke-width="4" stroke-linecap="round"/>`;
      boca = `<path d="M90 132 q12 -6 22 2" fill="none" stroke="${tinta}" stroke-width="5" stroke-linecap="round"/>`;
    } else {
      ojos = `<ellipse cx="78" cy="100" rx="14" ry="16" fill="#fff"/><ellipse cx="122" cy="100" rx="14" ry="16" fill="#fff"/>
              <circle cx="81" cy="104" r="8" fill="${tinta}"/><circle cx="125" cy="104" r="8" fill="${tinta}"/>
              <circle cx="84" cy="100" r="3" fill="#fff"/><circle cx="128" cy="100" r="3" fill="#fff"/>`;
      boca = `<path d="M86 126 q14 16 28 0" fill="none" stroke="${tinta}" stroke-width="5" stroke-linecap="round"/>`;
    }
    return `<svg class="nomi ${clase || ''}" viewBox="0 0 210 200" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="${id}" cx="38%" cy="32%" r="72%">
          <stop offset="0" stop-color="#ffe08a"/><stop offset=".55" stop-color="#ffb648"/><stop offset="1" stop-color="#ff9330"/>
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="188" rx="54" ry="8" fill="#2b2350" opacity=".1"/>
      <ellipse cx="76" cy="176" rx="17" ry="10" fill="#f07f22"/>
      <ellipse cx="124" cy="176" rx="17" ry="10" fill="#f07f22"/>
      <g class="nomi-brazo">
        <path d="M42 116 q-24 -6 -28 -32" fill="none" stroke="#f07f22" stroke-width="11" stroke-linecap="round"/>
        <circle cx="14" cy="82" r="9" fill="#f07f22"/>
      </g>
      <circle cx="100" cy="112" r="66" fill="url(#${id})"/>
      <path d="M58 70 q20 -26 52 -24" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45"/>
      <path d="M101 47 q-10 -26 12 -38 q6 24 -12 38z" fill="#3fbf7f"/>
      <path d="M101 47 q4 -14 10 -30" fill="none" stroke="#2e9e66" stroke-width="2.5" stroke-linecap="round"/>
      ${ojos}
      <ellipse cx="60" cy="126" rx="10" ry="6" fill="#ff5e8a" opacity=".45"/>
      <ellipse cx="140" cy="126" rx="10" ry="6" fill="#ff5e8a" opacity=".45"/>
      ${boca}
      <path d="M160 128 q18 -2 26 -26" fill="none" stroke="#f07f22" stroke-width="11" stroke-linecap="round"/>
      <g transform="rotate(10 176 84)">
        <rect x="144" y="64" width="64" height="36" rx="9" fill="#fff" stroke="#6c4cf1" stroke-width="4"/>
        <circle cx="153" cy="82" r="3.5" fill="#6c4cf1"/>
        <text x="182" y="88" font-size="15" font-weight="800" text-anchor="middle" fill="#6c4cf1" font-family="system-ui, sans-serif">Nomi</text>
      </g>
      <circle cx="186" cy="102" r="9" fill="#f07f22"/>
    </svg>`;
  }

  function estrellaSVG(encendida) {
    return `<svg class="estrella ${encendida ? 'on' : ''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.6l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8 6.2 20.1l1.4-6.4L2.7 9.3l6.5-.7z"/></svg>`;
  }
  function filaEstrellas(n, clase) {
    return `<span class="fila-estrellas ${clase || ''}" role="img" aria-label="${n} de 3 estrellas">${[1, 2, 3].map((i) => estrellaSVG(i <= n)).join('')}</span>`;
  }

  /* ================================================================
     Bancos de palabras
     ================================================================ */
  const COMUNES = [
    ['perro', '🐶'], ['gato', '🐱'], ['silla', '🪑'], ['libro', '📕'], ['montaña', '⛰️'], ['río', '🏞️'],
    ['ciudad', '🏙️'], ['niña', '👧'], ['maestra', '👩‍🏫'], ['lápiz', '✏️'], ['mochila', '🎒'], ['bicicleta', '🚲'],
    ['árbol', '🌳'], ['pelota', '⚽'], ['playa', '🏖️'], ['ventana', '🪟'], ['galleta', '🍪'], ['casa', '🏠'],
    ['cohete', '🚀'], ['tortuga', '🐢'], ['mariposa', '🦋'], ['planeta', '🪐'], ['escuela', '🏫'], ['manzana', '🍎']
  ].map(([p, e]) => ({ p, e }));

  const PROPIOS = [
    ['Lucía', '👧', 'una niña'], ['Mateo', '👦', 'un niño'], ['Sevilla', '🏙️', 'una ciudad'],
    ['Barcelona', '🏙️', 'una ciudad'], ['España', '🗺️', 'un país'], ['Ebro', '🏞️', 'un río'],
    ['Teide', '🌋', 'una montaña'], ['Toby', '🐶', 'un perro'], ['Canarias', '🏝️', 'unas islas'],
    ['Guadalquivir', '🏞️', 'un río'], ['Europa', '🌍', 'un continente'], ['Marte', '🔴', 'un planeta'],
    ['Misi', '🐱', 'una gata'], ['Pinocho', '📖', 'un personaje de cuento'], ['Bilbao', '🏙️', 'una ciudad'],
    ['Aitana', '👧', 'una niña'], ['Hugo', '👦', 'un niño'], ['Valencia', '🍊', 'una ciudad']
  ].map(([p, e, d]) => ({ p, e, d }));

  // g = grupo: dos parejas del mismo grupo nunca salen juntas en «Empareja» (evita respuestas dudosas).
  const PAREJAS = [
    { i: 'abeja', ie: '🐝', c: 'enjambre', ce: '🐝🐝🐝', pl: 'abejas' },
    { i: 'árbol', ie: '🌳', c: 'bosque', ce: '🌳🌲🌳', pl: 'árboles', g: 'arboles' },
    { i: 'oveja', ie: '🐑', c: 'rebaño', ce: '🐑🐑🐑', pl: 'ovejas' },
    { i: 'soldado', ie: '💂', c: 'ejército', ce: '💂💂💂', pl: 'soldados' },
    { i: 'pez', ie: '🐟', c: 'banco', ce: '🐟🐠🐟', pl: 'peces' },
    { i: 'músico', ie: '🎻', c: 'orquesta', ce: '🎻🎺🥁', pl: 'músicos', g: 'musica' },
    { i: 'estrella', ie: '⭐', c: 'constelación', ce: '✨⭐✨', pl: 'estrellas' },
    { i: 'isla', ie: '🏝️', c: 'archipiélago', ce: '🏝️🏝️🏝️', pl: 'islas' },
    { i: 'pájaro', ie: '🐦', c: 'bandada', ce: '🐦🐦🐦', pl: 'pájaros' },
    { i: 'lobo', ie: '🐺', c: 'manada', ce: '🐺🐺🐺', pl: 'lobos' },
    { i: 'jugador', ie: '⛹️', c: 'equipo', ce: '⛹️⛹️⛹️', pl: 'jugadores' },
    { i: 'alumno', ie: '🧒', c: 'alumnado', ce: '🧒👧🧒', pl: 'alumnos' },
    { i: 'diente', ie: '🦷', c: 'dentadura', ce: '🦷🦷🦷', pl: 'dientes' },
    { i: 'hoja', ie: '🍃', c: 'follaje', ce: '🌿🍃🌿', pl: 'hojas' },
    { i: 'cantante', ie: '🎤', c: 'coro', ce: '🎶🎤🎶', pl: 'cantantes', g: 'musica' },
    { i: 'barco', ie: '🚢', c: 'flota', ce: '🚢🚢🚢', pl: 'barcos' },
    { i: 'pino', ie: '🌲', c: 'pinar', ce: '🌲🌲🌲', pl: 'pinos', g: 'arboles' },
    { i: 'mueble', ie: '🛋️', c: 'mobiliario', ce: '🪑🛋️🛏️', pl: 'muebles' }
  ];

  const CONCRETOS = [
    ['manzana', '🍎', 'ver, tocar y saborear'], ['trueno', '⛈️', 'oír'], ['perfume', '🌸', 'oler'],
    ['chocolate', '🍫', 'saborear'], ['nube', '☁️', 'ver'], ['arena', '🏖️', 'tocar'], ['campana', '🔔', 'oír'],
    ['nieve', '❄️', 'ver y tocar'], ['helado', '🍦', 'saborear'], ['flor', '🌷', 'ver y oler'],
    ['zapato', '👟', 'ver y tocar'], ['tambor', '🥁', 'oír'], ['pan', '🍞', 'oler y saborear'],
    ['lluvia', '🌧️', 'ver, oír y tocar'], ['guitarra', '🎸', 'ver y oír'], ['cama', '🛏️', 'ver y tocar'],
    ['limón', '🍋', 'oler y saborear'], ['silbato', '📣', 'oír']
  ].map(([p, e, s]) => ({ p, e, s }));

  const ABSTRACTOS = [
    ['alegría', '😄'], ['miedo', '😨'], ['amistad', '🤝'], ['tristeza', '😢'], ['paciencia', '⏳'],
    ['bondad', '💗'], ['valentía', '🦸'], ['cariño', '🥰'], ['idea', '💡'], ['libertad', '🕊️'],
    ['vergüenza', '😳'], ['esperanza', '🌈'], ['respeto', '🙏'], ['curiosidad', '🧐'], ['felicidad', '😊'],
    ['enfado', '😠'], ['inteligencia', '🧠'], ['belleza', '✨']
  ].map(([p, e]) => ({ p, e }));

  // Frases para «¿Común o propio?». {palabra} = palabra marcada tal como aparece; ok = forma correcta si falta la mayúscula.
  const FRASES = [
    { f: 'Mi perro se llama {toby}.', t: 'propio', ok: 'Toby' },
    { f: 'Este verano iremos a {Sevilla}.', t: 'propio' },
    { f: 'La {mochila} de Iker es azul.', t: 'comun' },
    { f: 'El río {ebro} pasa por Zaragoza.', t: 'propio', ok: 'Ebro' },
    { f: 'Mi mejor amiga se llama {Aitana}.', t: 'propio' },
    { f: 'En el {bosque} hay muchas setas.', t: 'comun' },
    { f: 'El {Teide} es una montaña muy alta.', t: 'propio' },
    { f: 'Vivo en una {ciudad} pequeña.', t: 'comun' },
    { f: 'Mi tía vive en {barcelona}.', t: 'propio', ok: 'Barcelona' },
    { f: 'El planeta {marte} es de color rojo.', t: 'propio', ok: 'Marte' },
    { f: 'Me encanta la {pizza} de mi abuela.', t: 'comun' },
    { f: 'Nuestro país se llama {España}.', t: 'propio' },
    { f: 'La gata {misi} duerme todo el día.', t: 'propio', ok: 'Misi' },
    { f: 'El {maestro} nos lee un cuento.', t: 'comun' },
    { f: 'Mañana vendrá mi primo {daniel}.', t: 'propio', ok: 'Daniel' },
    { f: 'Hemos visto un {delfín} en el mar.', t: 'comun' },
    { f: 'España está en {Europa}.', t: 'propio' },
    { f: 'El mar {mediterráneo} es muy bonito.', t: 'propio', ok: 'Mediterráneo' },
    { f: 'Mi {abuela} hace galletas riquísimas.', t: 'comun' },
    { f: 'Leímos un cuento sobre {Pinocho}.', t: 'propio' },
    { f: 'El {lunes} tenemos piscina.', t: 'comun', nota: 'Los días de la semana son nombres comunes y se escriben con minúscula.' },
    { f: 'En {enero} hace mucho frío.', t: 'comun', nota: 'Los meses del año son nombres comunes y se escriben con minúscula.' },
    { f: 'Mi hermano {álex} juega al baloncesto.', t: 'propio', ok: 'Álex' },
    { f: 'Las {montañas} están nevadas.', t: 'comun' },
    { f: 'Fuimos de excursión a {toledo}.', t: 'propio', ok: 'Toledo' },
    { f: 'Mi vecino {Omar} tiene un loro.', t: 'propio' },
    { f: 'El {Guadalquivir} pasa por Sevilla.', t: 'propio' },
    { f: 'Mi {gata} tiene los ojos verdes.', t: 'comun' }
  ];

  // Textos para la «Caza de nombres»: los nombres van entre asteriscos.
  const TEXTOS = [
    'El *sábado*, *Nora* y su *abuelo* fueron al *parque*. Vieron una *bandada* de *palomas* junto a la *fuente*. ¡Qué *alegría*!',
    'Mi *gato* *Rayo* duerme en el *sofá*. Cuando oye un *ruido*, abre un *ojo* y mueve la *cola*.',
    'En el *huerto* de la *escuela* plantamos unas *semillas*. Cada *día* las regamos con *paciencia*. ¡Ya ha salido la primera *hoja*!',
    'El *equipo* de *Hugo* ganó el *partido*. Todo el *público* aplaudió con *entusiasmo* y los *jugadores* se abrazaron en el *campo*.',
    'En *verano* fuimos a *Cádiz*. En la *playa* vimos un *banco* de *peces* y un *barco* con *velas* blancas.',
    '*Marta* tiene *miedo* de la *oscuridad*, pero su *hermano* le presta una *linterna* y le cuenta un *cuento*.',
    'Desde la *ventana* veo el *bosque*. Allí vive una *manada* de *lobos* y, por la *noche*, brillan las *estrellas*.',
    'La *orquesta* tocó en la *plaza* de *Toledo*. Los *niños* bailaban con mucha *alegría* bajo la *luna*.'
  ];

  const PLURALES = [
    ['lápiz', 'lápices', ['lápizes', 'lápizs']], ['pez', 'peces', ['pezes', 'pezs']], ['luz', 'luces', ['luzes', 'luzs']],
    ['flor', 'flores', ['flors', 'floress']], ['ratón', 'ratones', ['ratónes', 'ratóns']], ['camión', 'camiones', ['camións', 'camiónes']],
    ['árbol', 'árboles', ['árbols', 'arboles']], ['reloj', 'relojes', ['relojs', 'relojis']], ['nariz', 'narices', ['narizes', 'narizs']],
    ['mano', 'manos', ['manoes', 'manes']], ['sofá', 'sofás', ['sofaes', 'sofases']], ['mar', 'mares', ['mars', 'maris']]
  ];

  const FEMENINOS = [
    ['caballo', 'yegua', ['caballa', 'vaca']], ['gallo', 'gallina', ['galla', 'yegua']], ['toro', 'vaca', ['tora', 'gallina']],
    ['rey', 'reina', ['reya', 'princesa']], ['actor', 'actriz', ['actora', 'reina']], ['príncipe', 'princesa', ['príncipa', 'actriz']],
    ['padre', 'madre', ['padra', 'reina']], ['león', 'leona', ['leones', 'gallina']], ['niño', 'niña', ['niños', 'madre']]
  ];

  const GENERO_NUMERO = [
    ['el lápiz', 0], ['los peces', 1], ['la luz', 2], ['las flores', 3], ['unos zapatos', 1], ['una mariposa', 2],
    ['el árbol', 0], ['las mochilas', 3], ['los ratones', 1], ['la nariz', 2], ['un camión', 0], ['unas tortugas', 3]
  ];
  const GN_OPCIONES = ['masculino singular', 'masculino plural', 'femenino singular', 'femenino plural'];

  const VERBOS = ['correr', 'saltar', 'cantar', 'dormir', 'leer', 'nadar'];
  const ADJETIVOS = ['bonito', 'rápido', 'divertido', 'pequeño', 'feliz', 'blando'];

  /* ================================================================
     Lecciones
     ================================================================ */
  const ej = (emoji, palabra, nota) =>
    `<li class="ej"><span class="ej-dibujo" aria-hidden="true">${emoji}</span><span class="ej-palabra">${palabra}</span>${nota ? `<span class="ej-nota">${nota}</span>` : ''}</li>`;

  const LECCIONES = [
    {
      id: 'que-es', titulo: '¿Qué es un nombre?', corto: 'Las palabras que nombran todo lo que existe.', emoji: '🏷️', tema: 'violeta',
      intro: 'Todo lo que ves, oyes o sientes tiene un nombre. ¡Vamos a descubrirlo!',
      cuerpo: `
        <section class="bloque">
          <h2>Todo tiene un nombre</h2>
          <p>Los <strong>nombres</strong>, también llamados <strong>sustantivos</strong>, son las palabras que usamos para nombrar
          <strong>personas, animales, cosas, lugares, sentimientos e ideas</strong>.</p>
          <ul class="ejemplos" aria-label="Ejemplos de nombres">
            ${ej('👩‍🚒', 'bombera', 'una persona')}${ej('🐘', 'elefante', 'un animal')}${ej('🎒', 'mochila', 'una cosa')}
            ${ej('🏫', 'escuela', 'un lugar')}${ej('😊', 'alegría', 'un sentimiento')}${ej('🕊️', 'libertad', 'una idea')}
          </ul>
        </section>
        <aside class="truco">
          <h2><span aria-hidden="true">💡</span> El truco de Nomi</h2>
          <p>Si delante de una palabra puedes poner <strong>el, la, los, las, un</strong> o <strong>una</strong>, ¡seguramente es un nombre!</p>
          <p class="chapas"><span>el perro</span><span>la alegría</span><span>una idea</span><span>los amigos</span></p>
          <p>Prueba con <em>saltan</em>: «los saltan», «unos saltan»… ¡No suena bien! <em>Saltan</em> no es un nombre: dice lo que hace alguien.</p>
        </aside>
        <section class="bloque">
          <h2>Hay varios tipos de nombres</h2>
          <p>Según lo que nombran y cómo lo nombran, los agrupamos así:</p>
          <ul class="mapa-tipos">
            <li><a href="#leccion/comunes-propios" class="tipo-coral"><span aria-hidden="true">🏷️</span> Comunes y propios</a></li>
            <li><a href="#leccion/individuales-colectivos" class="tipo-azul"><span aria-hidden="true">🐝</span> Individuales y colectivos</a></li>
            <li><a href="#leccion/concretos-abstractos" class="tipo-verde"><span aria-hidden="true">🖐️</span> Concretos y abstractos</a></li>
          </ul>
        </section>`,
      pregunta: { q: '¿Cuál de estas palabras es un nombre?', ops: ['saltar', 'bonito', 'mariposa', 'rápido'], ok: 2,
        bien: '¡Sí! «mariposa» nombra un animal: es un nombre. Puedes decir «la mariposa».',
        mal: 'Prueba a poner «el» o «la» delante. ¿Con cuál suena bien?' }
    },
    {
      id: 'comunes-propios', titulo: 'Comunes y propios', corto: 'Cualquiera de su clase o uno en concreto.', emoji: '⭐', tema: 'coral',
      intro: 'Hay muchos perros en el mundo… ¡pero solo uno se llama Toby!',
      cuerpo: `
        <div class="dos-columnas">
          <section class="columna-tipo tipo-comun">
            <h2><span aria-hidden="true">🏷️</span> Nombres comunes</h2>
            <p>Nombran a <strong>cualquier</strong> persona, animal, cosa o lugar, sin distinguirlo de los demás de su clase.</p>
            <p class="regla">Se escriben con <strong>minúscula</strong>.</p>
            <ul class="ejemplos mini">${ej('👧', 'niña')}${ej('🐶', 'perro')}${ej('🏙️', 'ciudad')}${ej('🏞️', 'río')}</ul>
          </section>
          <section class="columna-tipo tipo-propio">
            <h2><span aria-hidden="true">⭐</span> Nombres propios</h2>
            <p>Nombran a <strong>uno en concreto</strong>, para diferenciarlo de los demás.</p>
            <p class="regla">Siempre llevan <strong>mayúscula inicial</strong>.</p>
            <ul class="ejemplos mini">${ej('👧', 'Lucía')}${ej('🐶', 'Toby')}${ej('🏙️', 'Sevilla')}${ej('🏞️', 'Ebro')}</ul>
          </section>
        </div>
        <section class="bloque">
          <h2>Del común al propio</h2>
          <p>Cada nombre propio tiene detrás un nombre común:</p>
          <ul class="parejas-lista">
            <li><span aria-hidden="true">👧</span> niña <span class="flecha" aria-hidden="true">→</span> <strong>Lucía</strong></li>
            <li><span aria-hidden="true">🐶</span> perro <span class="flecha" aria-hidden="true">→</span> <strong>Toby</strong></li>
            <li><span aria-hidden="true">🏙️</span> ciudad <span class="flecha" aria-hidden="true">→</span> <strong>Sevilla</strong></li>
            <li><span aria-hidden="true">🌋</span> montaña <span class="flecha" aria-hidden="true">→</span> <strong>Teide</strong></li>
            <li><span aria-hidden="true">🗺️</span> país <span class="flecha" aria-hidden="true">→</span> <strong>España</strong></li>
            <li><span aria-hidden="true">🔴</span> planeta <span class="flecha" aria-hidden="true">→</span> <strong>Marte</strong></li>
          </ul>
        </section>
        <aside class="truco">
          <h2><span aria-hidden="true">💡</span> El truco de Nomi</h2>
          <p>Llevan mayúscula los nombres de <strong>personas y mascotas</strong>, <strong>ciudades, pueblos y países</strong>,
          <strong>ríos, mares y montañas</strong>, <strong>planetas</strong> y <strong>personajes</strong>.</p>
        </aside>
        <aside class="ojo">
          <h2><span aria-hidden="true">👀</span> ¡Ojo!</h2>
          <p>Los <strong>días de la semana</strong> y los <strong>meses</strong> son nombres comunes: se escriben con minúscula.</p>
          <p class="chapas"><span>lunes</span><span>viernes</span><span>enero</span><span>agosto</span></p>
        </aside>`,
      pregunta: { q: '¿Cuál es un nombre propio bien escrito?', ops: ['ciudad', 'madrid', 'Madrid'], ok: 2,
        bien: '¡Genial! «Madrid» es el nombre de una ciudad concreta y lleva mayúscula inicial.',
        mal: 'Busca el nombre de una ciudad concreta que empiece con mayúscula.' }
    },
    {
      id: 'individuales-colectivos', titulo: 'Individuales y colectivos', corto: 'Uno solo o un grupo entero.', emoji: '🐝', tema: 'azul',
      intro: 'Una abeja sola es pequeñita… pero muchas abejas juntas forman un enjambre.',
      cuerpo: `
        <div class="dos-columnas">
          <section class="columna-tipo tipo-individual">
            <h2><span aria-hidden="true">🐝</span> Nombres individuales</h2>
            <p>En singular, nombran a <strong>un solo</strong> ser o cosa.</p>
            <ul class="ejemplos mini">${ej('🐝', 'abeja')}${ej('🌳', 'árbol')}${ej('🐑', 'oveja')}${ej('🐟', 'pez')}</ul>
          </section>
          <section class="columna-tipo tipo-colectivo">
            <h2><span aria-hidden="true">🐝🐝🐝</span> Nombres colectivos</h2>
            <p>En singular, nombran a <strong>un grupo</strong> de seres o cosas de la misma clase.</p>
            <ul class="ejemplos mini">${ej('🐝🐝🐝', 'enjambre')}${ej('🌳🌲🌳', 'bosque')}${ej('🐑🐑🐑', 'rebaño')}${ej('🐟🐠🐟', 'banco')}</ul>
          </section>
        </div>
        <section class="bloque">
          <h2>Parejas famosas</h2>
          <ul class="parejas-lista">
            <li><span aria-hidden="true">💂</span> soldado <span class="flecha" aria-hidden="true">→</span> <strong>ejército</strong></li>
            <li><span aria-hidden="true">🎻</span> músico <span class="flecha" aria-hidden="true">→</span> <strong>orquesta</strong></li>
            <li><span aria-hidden="true">🐦</span> pájaro <span class="flecha" aria-hidden="true">→</span> <strong>bandada</strong></li>
            <li><span aria-hidden="true">🐺</span> lobo <span class="flecha" aria-hidden="true">→</span> <strong>manada</strong></li>
            <li><span aria-hidden="true">⭐</span> estrella <span class="flecha" aria-hidden="true">→</span> <strong>constelación</strong></li>
            <li><span aria-hidden="true">🏝️</span> isla <span class="flecha" aria-hidden="true">→</span> <strong>archipiélago</strong></li>
            <li><span aria-hidden="true">🚢</span> barco <span class="flecha" aria-hidden="true">→</span> <strong>flota</strong></li>
            <li><span aria-hidden="true">🧒</span> alumno <span class="flecha" aria-hidden="true">→</span> <strong>alumnado</strong></li>
          </ul>
        </section>
        <aside class="ojo">
          <h2><span aria-hidden="true">👀</span> ¡Ojo! Colectivo no es lo mismo que plural</h2>
          <p><strong>ovejas</strong> es el plural de <em>oveja</em>: hay muchas, y lo dice la <strong>-s</strong> del final.</p>
          <p><strong>rebaño</strong> está en singular… ¡pero dentro hay muchas ovejas! Por eso es un nombre colectivo.</p>
        </aside>`,
      pregunta: { q: '¿Cómo se llama un grupo de lobos?', ops: ['enjambre', 'manada', 'flota'], ok: 1,
        bien: '¡Exacto! Una manada es un grupo de lobos. «manada» es un nombre colectivo.',
        mal: 'Piensa: el enjambre es de abejas y la flota, de barcos. ¿Y los lobos?' }
    },
    {
      id: 'concretos-abstractos', titulo: 'Concretos y abstractos', corto: 'Lo que captan los sentidos y lo que no.', emoji: '🖐️', tema: 'verde',
      intro: 'Puedes tocar una pelota, pero… ¿puedes tocar la alegría?',
      cuerpo: `
        <div class="dos-columnas">
          <section class="columna-tipo tipo-concreto">
            <h2><span aria-hidden="true">🖐️</span> Nombres concretos</h2>
            <p>Nombran lo que podemos percibir con los <strong>sentidos</strong>: ver, oír, tocar, oler o saborear.</p>
            <ul class="ejemplos mini">${ej('☁️', 'nube')}${ej('⛈️', 'trueno')}${ej('🍫', 'chocolate')}${ej('🏖️', 'arena')}</ul>
          </section>
          <section class="columna-tipo tipo-abstracto">
            <h2><span aria-hidden="true">💭</span> Nombres abstractos</h2>
            <p>Nombran lo que <strong>no</strong> podemos percibir con los sentidos: sentimientos, cualidades e ideas. Existen en nuestra mente.</p>
            <ul class="ejemplos mini">${ej('😄', 'alegría')}${ej('😨', 'miedo')}${ej('🤝', 'amistad')}${ej('🦸', 'valentía')}</ul>
          </section>
        </div>
        <section class="bloque">
          <h2>Los cinco sentidos</h2>
          <ul class="sentidos">
            <li><span class="s-icono" aria-hidden="true">👀</span><span class="s-verbo">ver</span><span class="s-ej">la nube</span></li>
            <li><span class="s-icono" aria-hidden="true">👂</span><span class="s-verbo">oír</span><span class="s-ej">el trueno</span></li>
            <li><span class="s-icono" aria-hidden="true">✋</span><span class="s-verbo">tocar</span><span class="s-ej">la arena</span></li>
            <li><span class="s-icono" aria-hidden="true">👃</span><span class="s-verbo">oler</span><span class="s-ej">el perfume</span></li>
            <li><span class="s-icono" aria-hidden="true">👅</span><span class="s-verbo">saborear</span><span class="s-ej">el chocolate</span></li>
          </ul>
        </section>
        <aside class="truco">
          <h2><span aria-hidden="true">💡</span> El truco de Nomi</h2>
          <p>Pregúntate: <strong>¿lo puedo ver, oír, tocar, oler o saborear?</strong></p>
          <p>Si la respuesta es <strong>sí</strong>, es <strong>concreto</strong>. Si es <strong>no</strong>, es <strong>abstracto</strong>.</p>
        </aside>`,
      pregunta: { q: '¿Qué nombre es abstracto?', ops: ['pelota', 'amistad', 'galleta'], ok: 1,
        bien: '¡Muy bien! La amistad no se puede tocar ni ver: la sentimos. Es un nombre abstracto.',
        mal: 'Esa sí se puede tocar. Busca algo que solo se pueda sentir.' }
    },
    {
      id: 'genero-numero', titulo: 'Género y número', corto: 'Repaso: masculino o femenino, uno o muchos.', emoji: '🔢', tema: 'ambar',
      intro: 'Los nombres también nos dicen si son masculinos o femeninos, y si hay uno o muchos.',
      cuerpo: `
        <div class="dos-columnas">
          <section class="columna-tipo tipo-genero">
            <h2><span aria-hidden="true">👫</span> Género</h2>
            <p><strong>Masculino:</strong> podemos poner <em>el, los, un, unos</em> delante.</p>
            <p class="chapas"><span>el gato</span><span>un niño</span></p>
            <p><strong>Femenino:</strong> podemos poner <em>la, las, una, unas</em> delante.</p>
            <p class="chapas"><span>la gata</span><span>una niña</span></p>
          </section>
          <section class="columna-tipo tipo-numero">
            <h2><span aria-hidden="true">🔢</span> Número</h2>
            <p><strong>Singular:</strong> nombra uno solo.</p>
            <p class="chapas"><span>flor</span><span>lápiz</span></p>
            <p><strong>Plural:</strong> nombra más de uno.</p>
            <p class="chapas"><span>flores</span><span>lápices</span></p>
          </section>
        </div>
        <section class="bloque">
          <h2>Cuatro gatos, cuatro formas</h2>
          <table class="tabla-gn">
            <caption class="solo-lector">Género y número del nombre gato</caption>
            <thead><tr><td></td><th scope="col">Singular</th><th scope="col">Plural</th></tr></thead>
            <tbody>
              <tr><th scope="row">Masculino</th><td><span aria-hidden="true">🐈</span> el gato</td><td><span aria-hidden="true">🐈🐈</span> los gatos</td></tr>
              <tr><th scope="row">Femenino</th><td><span aria-hidden="true">🐈</span> la gata</td><td><span aria-hidden="true">🐈🐈</span> las gatas</td></tr>
            </tbody>
          </table>
        </section>
        <aside class="truco">
          <h2><span aria-hidden="true">💡</span> El truco de Nomi para el plural</h2>
          <ul class="lista-truco">
            <li>Si acaba en vocal, añadimos <strong>-s</strong>: casa → casas.</li>
            <li>Si acaba en consonante, añadimos <strong>-es</strong>: flor → flores.</li>
            <li>Si acaba en <strong>-z</strong>, la cambiamos por <strong>-ces</strong>: lápiz → lápices, pez → peces.</li>
          </ul>
        </aside>
        <aside class="ojo">
          <h2><span aria-hidden="true">👀</span> ¡Ojo!</h2>
          <p>Algunos femeninos son palabras diferentes: caballo → <strong>yegua</strong>, toro → <strong>vaca</strong>, padre → <strong>madre</strong>.</p>
        </aside>`,
      pregunta: { q: '¿Cuál es el plural de «pez»?', ops: ['pezes', 'peces', 'pez'], ok: 1,
        bien: '¡Perfecto! Pez acaba en -z, así que su plural es «peces».',
        mal: 'Recuerda: si acaba en -z, la cambiamos por -ces.' }
    }
  ];

  /* ================================================================
     Juegos
     ================================================================ */
  const JUEGOS = [
    { id: 'clasifica', titulo: 'Clasifica', emoji: '🧺', tema: 'turquesa', desc: 'Lleva cada nombre a su cesta.',
      instr: 'Arrastra cada nombre a su cesta. También puedes tocar el nombre y después la cesta.' },
    { id: 'mayuscula', titulo: '¿Común o propio?', emoji: '🔠', tema: 'coral', desc: 'Descubre el tipo y caza las mayúsculas que faltan.',
      instr: 'Lee la frase y decide si la palabra marcada es un nombre común o propio. Si es propio, ¡revisa la mayúscula!' },
    { id: 'empareja', titulo: 'Empareja', emoji: '🐝', tema: 'azul', desc: 'Une cada nombre individual con su colectivo.',
      instr: 'Toca un nombre individual y después el colectivo que le corresponde.' },
    { id: 'caza', titulo: 'Caza de nombres', emoji: '🔍', tema: 'verde', desc: 'Encuentra los nombres escondidos en el texto.',
      instr: 'Toca todas las palabras del texto que sean nombres.' },
    { id: 'reto', titulo: 'Reto final', emoji: '🏆', tema: 'violeta', desc: 'Diez preguntas de todo. ¿Conseguirás tres estrellas?',
      instr: 'Responde a diez preguntas sobre todo lo que has aprendido.' }
  ];

  /* ================================================================
     Elementos fijos, marcador y anuncios
     ================================================================ */
  const main = $('#principal');
  const anuncio = $('#anuncio');
  function anunciar(t) { anuncio.textContent = ''; setTimeout(() => { anuncio.textContent = t; }, 40); }

  function totalEstrellas() { return JUEGOS.reduce((s, j) => s + (progreso.juegos[j.id] || 0), 0); }
  function leccionesHechas() { return LECCIONES.filter((l) => progreso.lecciones[l.id]).length; }
  function pintarMarcador() {
    const n = totalEstrellas();
    $('#marcador-num').textContent = n;
    $('#marcador').setAttribute('aria-label', `Tienes ${n} de 15 estrellas. Ir a los juegos`);
  }
  $('#marca-nomi').innerHTML = nomi('feliz', 'nomi-marca');

  /* ================================================================
     Confeti de estrellas (solo si no se pide movimiento reducido)
     ================================================================ */
  function celebrar() {
    if (movimientoReducido) return;
    const capa = document.createElement('div');
    capa.className = 'confeti';
    capa.setAttribute('aria-hidden', 'true');
    const piezas = ['★', '●', '▲', '■', '★', '♥'];
    const colores = ['#ffb648', '#6c4cf1', '#ff6b6b', '#1fb5a5', '#3d8bfd', '#ff5e9e', '#45c46e'];
    for (let i = 0; i < 46; i++) {
      const s = document.createElement('span');
      s.textContent = unoDe(piezas);
      s.style.left = Math.random() * 100 + 'vw';
      s.style.color = unoDe(colores);
      s.style.fontSize = 14 + Math.random() * 18 + 'px';
      s.style.animationDuration = 1.8 + Math.random() * 1.6 + 's';
      s.style.animationDelay = Math.random() * 0.5 + 's';
      s.style.setProperty('--giro', (Math.random() * 720 - 360) + 'deg');
      capa.appendChild(s);
    }
    document.body.appendChild(capa);
    setTimeout(() => capa.remove(), 4200);
  }

  /* ================================================================
     Piezas comunes de la interfaz
     ================================================================ */
  function nomiDice(texto, clase) {
    return `<div class="nomi-dice ${clase || ''}">
      <div class="nomi-dice-dibujo">${nomi('feliz')}</div>
      <p class="burbuja" aria-live="polite">${texto}</p>
    </div>`;
  }
  // Cambia el mensaje de Nomi: tipo = 'bien' | 'mal' | '' (neutro)
  function decir(raiz, html, tipo) {
    const caja = $('.nomi-dice', raiz);
    if (!caja) return;
    const burbuja = $('.burbuja', caja);
    caja.classList.remove('bien', 'mal');
    if (tipo) caja.classList.add(tipo);
    $('.nomi-dice-dibujo', caja).innerHTML = nomi(tipo === 'bien' ? 'celebra' : tipo === 'mal' ? 'piensa' : 'feliz');
    burbuja.innerHTML = html;
    if (!movimientoReducido) {
      burbuja.classList.remove('salto');
      void burbuja.offsetWidth;
      burbuja.classList.add('salto');
    }
  }
  function sacudir(el) {
    if (!el || movimientoReducido) return;
    el.classList.remove('sacude');
    void el.offsetWidth;
    el.classList.add('sacude');
  }
  function barraProgreso(actual, total, etiqueta) {
    const pc = Math.round((actual / total) * 100);
    return `<div class="progreso-juego">
      <span class="progreso-texto">${etiqueta}</span>
      <span class="barra" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${actual}" aria-label="${esc(etiqueta)}"><span style="width:${pc}%"></span></span>
    </div>`;
  }
  function cabeceraJuego(j) {
    return `<nav class="migas" aria-label="Volver"><a href="#juegos">← Todos los juegos</a></nav>
      <header class="juego-cab tema-${j.tema}">
        <div class="juego-icono" aria-hidden="true">${j.emoji}</div>
        <div class="juego-cab-texto">
          <h1 tabindex="-1">${j.titulo}</h1>
          <p class="instrucciones">${j.instr}</p>
        </div>
        ${progreso.juegos[j.id] ? `<div class="record-cab"><span>Tu récord</span>${filaEstrellas(progreso.juegos[j.id], 'peq')}</div>` : ''}
      </header>`;
  }

  function finJuego(cont, j, est, resumen) {
    const antes = progreso.juegos[j.id] || 0;
    if (est > antes) { progreso.juegos[j.id] = est; guardar(); }
    const titulos = ['', '¡Buen trabajo!', '¡Muy bien!', '¡Fantástico!'];
    cont.innerHTML = `<section class="final" aria-labelledby="fin-titulo">
      <div class="final-nomi">${nomi('celebra')}</div>
      <div class="final-texto">
        <h2 id="fin-titulo" tabindex="-1">${titulos[est]}</h2>
        ${filaEstrellas(est, 'grandes')}
        <p class="final-resumen">${resumen}</p>
        ${est > antes && antes > 0 ? '<p class="record">🎉 ¡Nuevo récord!</p>' : ''}
        ${est < 3 ? '<p class="final-pista">Vuelve a jugar para conseguir las tres estrellas.</p>' : ''}
        <div class="botones">
          <button type="button" class="btn primario grande" data-otra>↻ Jugar otra vez</button>
          <a class="btn suave grande" href="#juegos">🎮 Otros juegos</a>
        </div>
      </div>
    </section>`;
    $('[data-otra]', cont).addEventListener('click', () => { render(true); });
    $('#fin-titulo', cont).focus();
    if (est >= 2) celebrar();
    anunciar(`${titulos[est]} Has conseguido ${est} de 3 estrellas.`);
  }

  function tarjetaLeccion(l, i) {
    const hecha = !!progreso.lecciones[l.id];
    return `<li><a class="tarjeta tema-${l.tema}" href="#leccion/${l.id}">
      <span class="tarjeta-num">Lección ${i + 1}</span>
      <span class="tarjeta-icono" aria-hidden="true">${l.emoji}</span>
      <span class="tarjeta-titulo">${l.titulo}</span>
      <span class="tarjeta-desc">${l.corto}</span>
      <span class="tarjeta-estado ${hecha ? 'hecha' : ''}">${hecha ? '✔ Completada' : 'Empezar →'}</span>
    </a></li>`;
  }
  function tarjetaJuego(j) {
    const e = progreso.juegos[j.id] || 0;
    return `<li><a class="tarjeta tema-${j.tema} ${j.id === 'reto' ? 'destacada' : ''}" href="#juego/${j.id}">
      <span class="tarjeta-icono" aria-hidden="true">${j.emoji}</span>
      <span class="tarjeta-titulo">${j.titulo}</span>
      <span class="tarjeta-desc">${j.desc}</span>
      ${filaEstrellas(e, 'peq')}
    </a></li>`;
  }

  /* ================================================================
     Vistas: inicio, aprende, juegos, lección
     ================================================================ */
  function vistaInicio() {
    const est = totalEstrellas();
    const lec = leccionesHechas();
    main.innerHTML = `
      <section class="portada">
        <div class="portada-texto">
          <p class="etiqueta">Lengua castellana · 4.º de primaria</p>
          <h1 tabindex="-1">Los tipos de <span class="subrayado">nombres</span></h1>
          <p class="entradilla">¡Hola! Soy <strong>Nomi</strong>. Todo lo que ves tiene un nombre: tu mochila, tu ciudad, tu mascota…
          ¡y hasta lo que sientes! ¿Me acompañas a descubrirlos?</p>
          <div class="botones">
            <a class="btn primario grande" href="#leccion/que-es"><span aria-hidden="true">📚</span> Empezar a aprender</a>
            <a class="btn secundario grande" href="#juegos"><span aria-hidden="true">🎮</span> Ir a jugar</a>
          </div>
        </div>
        <div class="portada-dibujo">
          <span class="globo g1">perro</span><span class="globo g2">Lucía</span>
          <span class="globo g3">bosque</span><span class="globo g4">alegría</span>
          ${nomi('feliz', 'nomi-grande')}
        </div>
      </section>

      <section class="progreso-general" aria-labelledby="prog-titulo">
        <h2 id="prog-titulo">Tu progreso</h2>
        <div class="prog-fila">
          <div class="prog-item"><span class="prog-num">${lec}<small>/${LECCIONES.length}</small></span><span>lecciones completadas</span>
            <span class="barra"><span style="width:${(lec / LECCIONES.length) * 100}%"></span></span></div>
          <div class="prog-item"><span class="prog-num">${est}<small>/15</small></span><span>estrellas conseguidas</span>
            <span class="barra ambar"><span style="width:${(est / 15) * 100}%"></span></span></div>
        </div>
      </section>

      <section aria-labelledby="t-aprende">
        <h2 class="titulo-seccion" id="t-aprende"><span aria-hidden="true">📚</span> Aprende</h2>
        <ul class="rejilla">${LECCIONES.map(tarjetaLeccion).join('')}</ul>
      </section>
      <section aria-labelledby="t-juega">
        <h2 class="titulo-seccion" id="t-juega"><span aria-hidden="true">🎮</span> Juega</h2>
        <ul class="rejilla">${JUEGOS.map(tarjetaJuego).join('')}</ul>
      </section>`;
  }

  function vistaAprende() {
    main.innerHTML = `
      <header class="cab-seccion tema-violeta">
        <div><h1 tabindex="-1"><span aria-hidden="true">📚</span> Aprende</h1>
        <p class="entradilla">Cinco lecciones cortas. Al final de cada una, responde a la pregunta de Nomi para completarla.</p></div>
        ${nomi('feliz', 'nomi-cab')}
      </header>
      <ul class="rejilla">${LECCIONES.map(tarjetaLeccion).join('')}</ul>`;
  }

  function vistaJuegos() {
    main.innerHTML = `
      <header class="cab-seccion tema-turquesa">
        <div><h1 tabindex="-1"><span aria-hidden="true">🎮</span> Juega</h1>
        <p class="entradilla">Cada juego da hasta tres estrellas. ¡Intenta conseguir las quince!</p></div>
        ${nomi('celebra', 'nomi-cab')}
      </header>
      <ul class="rejilla">${JUEGOS.map(tarjetaJuego).join('')}</ul>`;
  }

  function vistaLeccion(id) {
    const i = LECCIONES.findIndex((l) => l.id === id);
    if (i < 0) { vistaAprende(); return; }
    const l = LECCIONES[i];
    const ant = LECCIONES[i - 1];
    const sig = LECCIONES[i + 1];
    const p = l.pregunta;
    const hecha = !!progreso.lecciones[l.id];
    main.innerHTML = `
      <article class="leccion tema-${l.tema}">
        <nav class="migas" aria-label="Volver"><a href="#aprende">← Todas las lecciones</a><span>Lección ${i + 1} de ${LECCIONES.length}</span></nav>
        <header class="leccion-cab">
          <div class="leccion-cab-texto">
            <p class="etiqueta"><span aria-hidden="true">${l.emoji}</span> Lección ${i + 1}</p>
            <h1 tabindex="-1">${l.titulo}</h1>
            <p class="entradilla">${l.intro}</p>
          </div>
          ${nomi('feliz', 'nomi-cab')}
        </header>
        ${l.cuerpo}
        <section class="mini-pregunta" aria-labelledby="mp-t">
          <h2 id="mp-t"><span aria-hidden="true">🧠</span> ¿Lo has entendido?</h2>
          <p class="mp-q">${p.q}</p>
          <div class="opciones" role="group" aria-label="Respuestas">
            ${p.ops.map((o, k) => `<button type="button" class="opcion" data-k="${k}">${o}</button>`).join('')}
          </div>
          ${nomiDice(hecha ? '✔ Ya completaste esta lección. ¡Puedes repasarla cuando quieras!' : 'Elige una respuesta.', hecha ? 'bien' : '')}
        </section>
        <nav class="pasos" aria-label="Lecciones">
          ${ant ? `<a class="btn suave" href="#leccion/${ant.id}">← ${ant.titulo}</a>` : '<span></span>'}
          ${sig ? `<a class="btn primario" href="#leccion/${sig.id}">${sig.titulo} →</a>` : '<a class="btn primario" href="#juegos">¡A jugar! 🎮</a>'}
        </nav>
      </article>`;
    const zona = $('.mini-pregunta', main);
    $$('.opcion', zona).forEach((b) => b.addEventListener('click', () => {
      const k = Number(b.dataset.k);
      if (k === p.ok) {
        $$('.opcion', zona).forEach((o) => { o.disabled = true; });
        b.classList.add('correcta');
        decir(zona, `${unoDe(ANIMOS)} ${p.bien} <strong>¡Lección completada!</strong>`, 'bien');
        if (!progreso.lecciones[l.id]) { progreso.lecciones[l.id] = true; guardar(); celebrar(); }
      } else {
        b.classList.add('incorrecta');
        b.disabled = true;
        sacudir(b);
        decir(zona, `${unoDe(CASI)} ${p.mal}`, 'mal');
      }
    }));
  }

  /* ================================================================
     Juego 1: Clasifica (arrastrar, tocar o teclado)
     ================================================================ */
  const MODOS = {
    'comun-propio': {
      nombre: 'Comunes y propios',
      a: { id: 'comun', titulo: 'Comunes', emoji: '🏷️' }, b: { id: 'propio', titulo: 'Propios', emoji: '⭐' },
      palabras: () => [
        ...tomar(COMUNES, 4).map((w) => ({ p: w.p, e: w.e, t: 'comun' })),
        ...tomar(PROPIOS, 4).map((w) => ({ p: w.p, e: w.e, t: 'propio', d: w.d }))
      ]
    },
    'individual-colectivo': {
      nombre: 'Individuales y colectivos',
      a: { id: 'individual', titulo: 'Individuales', emoji: '🐝' }, b: { id: 'colectivo', titulo: 'Colectivos', emoji: '🐝🐝🐝' },
      palabras: () => {
        const ps = tomar(PAREJAS, 8);
        return [
          ...ps.slice(0, 4).map((x) => ({ p: x.i, e: x.ie, t: 'individual', par: x })),
          ...ps.slice(4).map((x) => ({ p: x.c, e: x.ce, t: 'colectivo', par: x }))
        ];
      }
    },
    'concreto-abstracto': {
      nombre: 'Concretos y abstractos',
      a: { id: 'concreto', titulo: 'Concretos', emoji: '🖐️' }, b: { id: 'abstracto', titulo: 'Abstractos', emoji: '💭' },
      palabras: () => [
        ...tomar(CONCRETOS, 4).map((w) => ({ p: w.p, e: w.e, t: 'concreto', s: w.s })),
        ...tomar(ABSTRACTOS, 4).map((w) => ({ p: w.p, e: w.e, t: 'abstracto' }))
      ]
    }
  };
  function explica(w) {
    switch (w.t) {
      case 'comun': return `«${w.p}» es un nombre común: no nombra a uno en concreto y se escribe con minúscula.`;
      case 'propio': return `«${w.p}» es un nombre propio: es el nombre de ${w.d} y lleva mayúscula.`;
      case 'individual': return `«${w.p}» es individual: nombra un solo ser o cosa. Un grupo de ${w.par.pl} es ${articuloIndef(w.par.c)} ${w.par.c}.`;
      case 'colectivo': return `«${w.p}» es colectivo: en singular nombra un grupo de ${w.par.pl}.`;
      case 'concreto': return `«${w.p}» es concreto: se puede ${w.s}.`;
      case 'abstracto': return `«${w.p}» es abstracto: no se puede ver, oír, tocar, oler ni saborear.`;
      default: return '';
    }
  }
  const FEMENINOS_COLECTIVOS = ['orquesta', 'constelación', 'bandada', 'manada', 'dentadura', 'flota'];
  function articuloIndef(c) { return FEMENINOS_COLECTIVOS.includes(c) ? 'una' : 'un'; }

  let ultimoModo = null;
  function juegoClasifica(j) {
    main.innerHTML = `${cabeceraJuego(j)}<div class="juego" id="juego"></div>`;
    const cont = $('#juego', main);
    const claves = Object.keys(MODOS);
    let modo = ultimoModo || unoDe(claves);

    function empezar() {
      ultimoModo = modo;
      const M = MODOS[modo];
      const pal = barajar(M.palabras());
      let sel = null;
      let errores = 0;
      let colocadas = 0;
      let arrastre = null;
      let suprimirHasta = 0;

      cont.innerHTML = `
        <div class="modos" role="group" aria-label="¿Qué quieres clasificar?">
          ${claves.map((k) => `<button type="button" class="modo" data-modo="${k}" aria-pressed="${k === modo}">${MODOS[k].nombre}</button>`).join('')}
        </div>
        ${barraProgreso(0, pal.length, `0 de ${pal.length} colocados`)}
        ${nomiDice('Arrastra cada nombre a su cesta, o tócalo y después toca la cesta.')}
        <div class="bandeja" aria-label="Nombres para clasificar">
          ${pal.map((w, i) => `<button type="button" class="ficha" data-i="${i}" aria-pressed="false"><span class="ficha-e" aria-hidden="true">${w.e}</span><span class="ficha-p">${w.p}</span></button>`).join('')}
        </div>
        <div class="cestas">
          ${[M.a, M.b].map((c, k) => `<button type="button" class="cesta cesta-${c.id} ${k ? 'cesta-b' : 'cesta-a'}" data-cesta="${c.id}" aria-label="Cesta de nombres ${c.titulo.toLowerCase()}">
            <span class="cesta-tit"><span aria-hidden="true">${c.emoji}</span> ${c.titulo}</span>
            <span class="cesta-dentro"></span>
          </button>`).join('')}
        </div>`;

      $$('.modo', cont).forEach((b) => b.addEventListener('click', () => {
        if (b.dataset.modo === modo) return;
        modo = b.dataset.modo;
        empezar();
        $(`.modo[data-modo="${modo}"]`, cont).focus();
      }));

      const bandeja = $('.bandeja', cont);
      const actualizarProgreso = () => {
        const pj = $('.progreso-juego', cont);
        pj.outerHTML = barraProgreso(colocadas, pal.length, `${colocadas} de ${pal.length} colocados`);
      };
      function marcarSel(i) {
        sel = i;
        $$('.ficha', cont).forEach((f) => {
          const on = Number(f.dataset.i) === i;
          f.setAttribute('aria-pressed', on);
          f.classList.toggle('elegida', on);
        });
        $$('.cesta', cont).forEach((c) => c.classList.toggle('esperando', i !== null));
      }
      function soltar(i, cestaId) {
        const w = pal[i];
        const ficha = $(`.ficha[data-i="${i}"]`, cont);
        const cesta = $(`.cesta[data-cesta="${cestaId}"]`, cont);
        if (!ficha) return;
        if (w.t === cestaId) {
          const dentro = document.createElement('span');
          dentro.className = 'colocada';
          dentro.innerHTML = `<span aria-hidden="true">${w.e}</span> ${w.p}`;
          $('.cesta-dentro', cesta).appendChild(dentro);
          ficha.remove();
          colocadas++;
          marcarSel(null);
          actualizarProgreso();
          if (!movimientoReducido) { cesta.classList.remove('feliz'); void cesta.offsetWidth; cesta.classList.add('feliz'); }
          if (colocadas === pal.length) {
            const est = errores === 0 ? 3 : errores <= 2 ? 2 : 1;
            setTimeout(() => finJuego(cont, j, est,
              `Has clasificado ${pal.length} nombres ${errores === 0 ? 'sin ningún fallo' : `con ${errores} ${errores === 1 ? 'fallo' : 'fallos'}`}.`), 700);
            decir(cont, `${unoDe(ANIMOS)} ¡Has terminado!`, 'bien');
          } else {
            decir(cont, `${unoDe(ANIMOS)} ${explica(w)}`, 'bien');
            const siguiente = $('.ficha', cont);
            if (siguiente && document.activeElement === document.body) siguiente.focus();
          }
        } else {
          errores++;
          sacudir(ficha);
          sacudir(cesta);
          decir(cont, `${unoDe(CASI)} ${explica(w)} Prueba con la otra cesta.`, 'mal');
          marcarSel(null);
        }
      }

      bandeja.addEventListener('click', (e) => {
        const f = e.target.closest('.ficha');
        if (!f) return;
        if (performance.now() < suprimirHasta) return;
        const i = Number(f.dataset.i);
        if (sel === i) { marcarSel(null); decir(cont, 'Vale, elige otro nombre.'); return; }
        marcarSel(i);
        decir(cont, `Has elegido «${pal[i].p}». Ahora toca su cesta.`);
      });
      $$('.cesta', cont).forEach((c) => c.addEventListener('click', () => {
        if (sel === null) { decir(cont, 'Primero elige un nombre de arriba y después toca su cesta.'); sacudir(bandeja); return; }
        const i = sel;
        soltar(i, c.dataset.cesta);
        const otra = $('.ficha', cont);
        if (otra) otra.focus();
      }));

      // Arrastrar con ratón, dedo o lápiz
      const limpiarArrastre = () => {
        if (!arrastre) return;
        if (arrastre.fantasma) arrastre.fantasma.remove();
        arrastre.ficha.classList.remove('arrastrando');
        $$('.cesta', cont).forEach((c) => c.classList.remove('encima'));
        arrastre = null;
      };
      bandeja.addEventListener('pointerdown', (e) => {
        const f = e.target.closest('.ficha');
        if (!f || e.button > 0) return;
        arrastre = { ficha: f, x: e.clientX, y: e.clientY, fantasma: null };
        try { f.setPointerCapture(e.pointerId); } catch (err) { /* nada */ }
      });
      bandeja.addEventListener('pointermove', (e) => {
        if (!arrastre) return;
        if (!arrastre.fantasma) {
          if (Math.hypot(e.clientX - arrastre.x, e.clientY - arrastre.y) < 8) return;
          const g = arrastre.ficha.cloneNode(true);
          g.classList.add('fantasma');
          g.removeAttribute('data-i');
          g.setAttribute('aria-hidden', 'true');
          document.body.appendChild(g);
          arrastre.fantasma = g;
          arrastre.ficha.classList.add('arrastrando');
        }
        arrastre.fantasma.style.left = e.clientX + 'px';
        arrastre.fantasma.style.top = e.clientY + 'px';
        const debajo = document.elementFromPoint(e.clientX, e.clientY);
        const cesta = debajo && debajo.closest('.cesta');
        $$('.cesta', cont).forEach((c) => c.classList.toggle('encima', c === cesta));
      });
      bandeja.addEventListener('pointerup', (e) => {
        if (!arrastre) return;
        if (arrastre.fantasma) {
          suprimirHasta = performance.now() + 350;
          const debajo = document.elementFromPoint(e.clientX, e.clientY);
          const cesta = debajo && debajo.closest('.cesta');
          const i = Number(arrastre.ficha.dataset.i);
          limpiarArrastre();
          if (cesta && cont.contains(cesta)) soltar(i, cesta.dataset.cesta);
          else decir(cont, 'Suelta el nombre encima de una cesta.');
        } else {
          limpiarArrastre();
        }
      });
      bandeja.addEventListener('pointercancel', limpiarArrastre);
    }
    empezar();
  }

  /* ================================================================
     Juego 2: ¿Común o propio? (con fallo de mayúscula)
     ================================================================ */
  function partirFrase(f) {
    const m = f.match(/^(.*)\{(.+?)\}(.*)$/);
    return { antes: m[1], palabra: m[2], despues: m[3] };
  }
  function juegoMayuscula(j) {
    main.innerHTML = `${cabeceraJuego(j)}<div class="juego" id="juego"></div>`;
    const cont = $('#juego', main);
    const propiosMal = FRASES.filter((f) => f.t === 'propio' && f.ok);
    const propiosBien = FRASES.filter((f) => f.t === 'propio' && !f.ok);
    const comunes = FRASES.filter((f) => f.t === 'comun');
    const items = barajar([...tomar(propiosMal, 3), ...tomar(propiosBien, 2), ...tomar(comunes, 3)]);
    const TOTAL = items.length;
    let n = 0;
    let aciertos = 0;

    function pintar() {
      const it = items[n];
      const fr = partirFrase(it.f);
      cont.innerHTML = `
        ${barraProgreso(n, TOTAL, `Frase ${n + 1} de ${TOTAL}`)}
        <div class="tarjeta-frase">
          <p class="frase">${esc(fr.antes)}<mark class="marcada" id="marcada">${esc(fr.palabra)}</mark>${esc(fr.despues)}</p>
        </div>
        <p class="pregunta" id="pregunta">¿Qué tipo de nombre es la palabra marcada, «${esc(fr.palabra)}»?</p>
        <div class="opciones grandes" id="ops" role="group" aria-labelledby="pregunta">
          <button type="button" class="opcion op-comun" data-r="comun"><span aria-hidden="true">🏷️</span> Común</button>
          <button type="button" class="opcion op-propio" data-r="propio"><span aria-hidden="true">⭐</span> Propio</button>
        </div>
        ${nomiDice('Piensa: ¿nombra a cualquiera o a uno en concreto?')}
        <div class="zona-siguiente" id="zona-sig"></div>`;
      paso1(it, fr);
    }
    function botonSiguiente() {
      const z = $('#zona-sig', cont);
      const ultimo = n === TOTAL - 1;
      z.innerHTML = `<button type="button" class="btn primario grande" id="btn-sig">${ultimo ? 'Ver resultado 🏁' : 'Siguiente →'}</button>`;
      const b = $('#btn-sig', cont);
      b.addEventListener('click', () => {
        n++;
        if (n >= TOTAL) {
          const est = aciertos >= 7 ? 3 : aciertos >= 5 ? 2 : 1;
          finJuego(cont, j, est, `Has acertado ${aciertos} de ${TOTAL} frases.`);
        } else { pintar(); $('.frase', cont).setAttribute('tabindex', '-1'); $('.frase', cont).focus(); }
      });
      b.focus();
    }
    function paso1(it, fr) {
      $$('#ops .opcion', cont).forEach((b) => b.addEventListener('click', () => {
        $$('#ops .opcion', cont).forEach((o) => { o.disabled = true; });
        const r = b.dataset.r;
        if (r !== it.t) {
          b.classList.add('incorrecta');
          sacudir(b);
          $(`#ops .opcion[data-r="${it.t}"]`, cont).classList.add('correcta');
          if (it.t === 'propio') {
            const bien = it.ok || fr.palabra;
            decir(cont, `${unoDe(CASI)} «${esc(bien)}» es un nombre propio: nombra a uno en concreto.${it.ok ? ` Además, le falta la mayúscula: se escribe <strong>${esc(bien)}</strong>.` : ''}`, 'mal');
            if (it.ok) corregir(it.ok);
          } else {
            decir(cont, `${unoDe(CASI)} «${esc(fr.palabra)}» es un nombre común: no es el nombre de uno en concreto.${it.nota ? ' ' + it.nota : ''}`, 'mal');
          }
          botonSiguiente();
          return;
        }
        b.classList.add('correcta');
        if (it.t === 'comun') {
          aciertos++;
          decir(cont, `${unoDe(ANIMOS)} «${esc(fr.palabra)}» es un nombre común.${it.nota ? ' ' + it.nota : ''}`, 'bien');
          botonSiguiente();
          return;
        }
        // Paso 2: ¿está bien escrito?
        const ops = $('#ops', cont);
        $('#pregunta', cont).textContent = `¡Bien, es propio! Y ahora: ¿«${fr.palabra}» está bien escrito?`;
        ops.innerHTML = `
          <button type="button" class="opcion" data-r="bien"><span aria-hidden="true">✔️</span> Sí, lleva mayúscula</button>
          <button type="button" class="opcion" data-r="mal"><span aria-hidden="true">✏️</span> No, le falta la mayúscula</button>`;
        decir(cont, '¡Es propio! Fíjate bien en la primera letra.', 'bien');
        $('.opcion', ops).focus();
        $$('.opcion', ops).forEach((b2) => b2.addEventListener('click', () => {
          $$('.opcion', ops).forEach((o) => { o.disabled = true; });
          const dijoMal = b2.dataset.r === 'mal';
          const estaMal = !!it.ok;
          if (dijoMal === estaMal) {
            aciertos++;
            b2.classList.add('correcta');
            if (estaMal) {
              decir(cont, `${unoDe(ANIMOS)} Los nombres propios llevan mayúscula inicial: se escribe <strong>${esc(it.ok)}</strong>.`, 'bien');
              corregir(it.ok);
            } else {
              decir(cont, `${unoDe(ANIMOS)} «${esc(fr.palabra)}» ya empieza con mayúscula. ¡Está bien escrito!`, 'bien');
            }
          } else {
            b2.classList.add('incorrecta');
            sacudir(b2);
            $(`.opcion[data-r="${estaMal ? 'mal' : 'bien'}"]`, ops).classList.add('correcta');
            if (estaMal) {
              decir(cont, `${unoDe(CASI)} Mira la primera letra: es minúscula. Los nombres propios se escriben con mayúscula: <strong>${esc(it.ok)}</strong>.`, 'mal');
              corregir(it.ok);
            } else {
              decir(cont, `${unoDe(CASI)} «${esc(fr.palabra)}» ya empieza con mayúscula, así que está bien escrito.`, 'mal');
            }
          }
          botonSiguiente();
        }));
      }));
    }
    function corregir(bien) {
      const m = $('#marcada', cont);
      m.innerHTML = `<span class="letra-nueva">${esc(bien.charAt(0))}</span>${esc(bien.slice(1))}`;
      m.classList.add('corregida');
    }
    pintar();
  }

  /* ================================================================
     Juego 3: Empareja individual ↔ colectivo
     ================================================================ */
  function elegirParejas(n) {
    const out = [];
    const grupos = new Set();
    for (const p of barajar(PAREJAS)) {
      if (p.g && grupos.has(p.g)) continue;
      out.push(p);
      if (p.g) grupos.add(p.g);
      if (out.length === n) break;
    }
    return out;
  }
  function juegoEmpareja(j) {
    main.innerHTML = `${cabeceraJuego(j)}<div class="juego" id="juego"></div>`;
    const cont = $('#juego', main);
    const N = 6;
    const pares = elegirParejas(N);
    const izq = barajar(pares.map((p, k) => ({ k, p: p.i, e: p.ie })));
    const der = barajar(pares.map((p, k) => ({ k, p: p.c, e: p.ce })));
    let selI = null;
    let selD = null;
    let hechos = 0;
    let errores = 0;

    cont.innerHTML = `
      ${barraProgreso(0, N, `0 de ${N} parejas`)}
      ${nomiDice('Toca un nombre de la izquierda y después su grupo de la derecha.')}
      <div class="emparejar">
        <section class="col-emp" aria-labelledby="t-izq">
          <h2 id="t-izq" class="col-tit tipo-individual">Uno solo <small>(individual)</small></h2>
          <ul>${izq.map((x) => `<li><button type="button" class="carta-emp" data-lado="i" data-k="${x.k}" aria-pressed="false"><span class="carta-e" aria-hidden="true">${x.e}</span><span>${x.p}</span></button></li>`).join('')}</ul>
        </section>
        <section class="col-emp" aria-labelledby="t-der">
          <h2 id="t-der" class="col-tit tipo-colectivo">Un grupo <small>(colectivo)</small></h2>
          <ul>${der.map((x) => `<li><button type="button" class="carta-emp" data-lado="d" data-k="${x.k}" aria-pressed="false"><span class="carta-e" aria-hidden="true">${x.e}</span><span>${x.p}</span></button></li>`).join('')}</ul>
        </section>
      </div>`;

    const actualizar = () => {
      $$('.carta-emp', cont).forEach((b) => {
        const on = (b.dataset.lado === 'i' && Number(b.dataset.k) === selI) || (b.dataset.lado === 'd' && Number(b.dataset.k) === selD);
        b.setAttribute('aria-pressed', on);
        b.classList.toggle('elegida', on);
      });
    };
    function comprobar() {
      if (selI === null || selD === null) return;
      const bi = $(`.carta-emp[data-lado="i"][data-k="${selI}"]`, cont);
      const bd = $(`.carta-emp[data-lado="d"][data-k="${selD}"]`, cont);
      if (selI === selD) {
        const p = pares[selI];
        hechos++;
        [bi, bd].forEach((b) => {
          b.classList.add('hecha', 'color-' + hechos);
          b.disabled = true;
          b.setAttribute('aria-pressed', 'false');
          b.insertAdjacentHTML('beforeend', `<span class="sello" aria-hidden="true">${hechos}</span>`);
        });
        decir(cont, `${unoDe(ANIMOS)} Un grupo de ${p.pl} es ${articuloIndef(p.c)} <strong>${p.c}</strong>.`, 'bien');
        $('.progreso-juego', cont).outerHTML = barraProgreso(hechos, N, `${hechos} de ${N} parejas`);
        selI = null; selD = null;
        actualizar();
        if (hechos === N) {
          const est = errores <= 1 ? 3 : errores <= 3 ? 2 : 1;
          setTimeout(() => finJuego(cont, j, est,
            `Has unido las ${N} parejas ${errores === 0 ? 'sin ningún fallo' : `con ${errores} ${errores === 1 ? 'fallo' : 'fallos'}`}.`), 900);
        } else {
          const libre = $('.carta-emp[data-lado="i"]:not(:disabled)', cont);
          if (libre) libre.focus();
        }
      } else {
        errores++;
        sacudir(bi); sacudir(bd);
        const pi = pares[selI];
        const pd = pares[selD];
        decir(cont, `${unoDe(CASI)} ${mayuscula(articuloIndef(pd.c))} <strong>${pd.c}</strong> es un grupo de ${pd.pl}, no de ${pi.pl}. ¡Prueba otra vez!`, 'mal');
        selI = null; selD = null;
        actualizar();
      }
    }
    $$('.carta-emp', cont).forEach((b) => b.addEventListener('click', () => {
      const k = Number(b.dataset.k);
      if (b.dataset.lado === 'i') selI = selI === k ? null : k;
      else selD = selD === k ? null : k;
      actualizar();
      if (selI !== null && selD !== null) comprobar();
      else if (selI !== null) decir(cont, `Has elegido «${pares[selI].i}». ¿Cómo se llama un grupo de ${pares[selI].pl}?`);
      else if (selD !== null) decir(cont, `Has elegido «${pares[selD].c}». ¿De qué es este grupo?`);
    }));
  }

  /* ================================================================
     Juego 4: Caza de nombres
     ================================================================ */
  let ultimoTexto = -1;
  function juegoCaza(j) {
    main.innerHTML = `${cabeceraJuego(j)}<div class="juego" id="juego"></div>`;
    const cont = $('#juego', main);
    let t;
    do { t = azar(TEXTOS.length); } while (TEXTOS.length > 1 && t === ultimoTexto);
    ultimoTexto = t;
    const piezas = TEXTOS[t].match(/\*[^*]+\*|[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+|[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ*]+/g);
    let total = 0;
    let apertura = '';  // «¡» o «¿» que debe ir pegado a la palabra siguiente
    const html = piezas.map((p) => {
      let boton;
      if (p.startsWith('*')) { total++; boton = `<button type="button" class="pal" data-n="1" aria-pressed="false">${esc(p.slice(1, -1))}</button>`; }
      else if (/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+$/.test(p)) boton = `<button type="button" class="pal" data-n="0" aria-pressed="false">${esc(p)}</button>`;
      if (boton) {
        const r = apertura ? `<span class="junto">${esc(apertura)}${boton}</span>` : boton;
        apertura = '';
        return r;
      }
      const m = p.match(/^(.*?)([¡¿]+)$/s);
      if (m) { apertura = m[2]; return m[1] ? `<span class="sig">${esc(m[1])}</span>` : ''; }
      return `<span class="sig">${esc(p)}</span>`;
    }).join('');
    let encontrados = 0;
    let errores = 0;
    let pistas = 0;

    cont.innerHTML = `
      ${barraProgreso(0, total, `0 de ${total} nombres encontrados`)}
      ${nomiDice(`En este texto se esconden <strong>${total} nombres</strong>. ¡A cazarlos!`)}
      <div class="texto-caza" role="group" aria-label="Texto: toca los nombres">${html}</div>
      <div class="botones centrados"><button type="button" class="btn suave" id="btn-pista"><span aria-hidden="true">💡</span> Pista</button></div>`;

    $$('.pal', cont).forEach((b) => b.addEventListener('click', () => {
      if (b.classList.contains('cazada')) return;
      if (b.dataset.n === '1') {
        b.classList.add('cazada');
        b.classList.remove('pista');
        b.setAttribute('aria-pressed', 'true');
        encontrados++;
        $('.progreso-juego', cont).outerHTML = barraProgreso(encontrados, total, `${encontrados} de ${total} nombres encontrados`);
        if (encontrados === total) {
          $$('.pal', cont).forEach((x) => { x.disabled = true; });
          const fallos = errores + pistas;
          const est = fallos <= 1 ? 3 : fallos <= 3 ? 2 : 1;
          decir(cont, `${unoDe(ANIMOS)} ¡Has cazado todos los nombres!`, 'bien');
          setTimeout(() => finJuego(cont, j, est,
            `Has encontrado los ${total} nombres con ${errores} ${errores === 1 ? 'fallo' : 'fallos'}${pistas ? ` y ${pistas} ${pistas === 1 ? 'pista' : 'pistas'}` : ''}.`), 1000);
        } else {
          decir(cont, `${unoDe(ANIMOS)} «${esc(b.textContent)}» es un nombre. ¡Te quedan ${total - encontrados}!`, 'bien');
        }
      } else {
        errores++;
        sacudir(b);
        b.classList.add('fallo');
        setTimeout(() => b.classList.remove('fallo'), 900);
        decir(cont, `${unoDe(CASI)} «${esc(b.textContent)}» no es un nombre. Busca palabras que nombren personas, animales, cosas, lugares, sentimientos o ideas.`, 'mal');
      }
    }));
    $('#btn-pista', cont).addEventListener('click', () => {
      const faltan = $$('.pal[data-n="1"]:not(.cazada)', cont);
      if (!faltan.length) return;
      const p = unoDe(faltan);
      pistas++;
      p.classList.add('pista');
      decir(cont, 'Mira la palabra que brilla. ¿Es un nombre? ¡Tócala!');
      p.focus();
    });
  }

  /* ================================================================
     Juego 5: Reto final (preguntas mezcladas)
     ================================================================ */
  const GENERADORES = [
    function tipoComunPropio() {
      const esPropio = Math.random() < 0.5;
      const w = esPropio ? unoDe(PROPIOS) : unoDe(COMUNES);
      return { q: `¿Qué tipo de nombre es <strong>«${w.p}»</strong>?`, dibujo: w.e, ops: ['Común', 'Propio'], ok: esPropio ? 1 : 0,
        exp: esPropio ? `«${w.p}» es propio: es el nombre de ${w.d}.` : `«${w.p}» es común: no nombra a uno en concreto.` };
    },
    function tipoIndividualColectivo() {
      const p = unoDe(PAREJAS);
      const col = Math.random() < 0.5;
      return { q: `¿Qué tipo de nombre es <strong>«${col ? p.c : p.i}»</strong>?`, dibujo: col ? p.ce : p.ie, ops: ['Individual', 'Colectivo'], ok: col ? 1 : 0,
        exp: col ? `«${p.c}» es colectivo: nombra un grupo de ${p.pl}.` : `«${p.i}» es individual: nombra un solo ser o cosa.` };
    },
    function tipoConcretoAbstracto() {
      const abs = Math.random() < 0.5;
      const w = abs ? unoDe(ABSTRACTOS) : unoDe(CONCRETOS);
      return { q: `¿Qué tipo de nombre es <strong>«${w.p}»</strong>?`, dibujo: w.e, ops: ['Concreto', 'Abstracto'], ok: abs ? 1 : 0,
        exp: abs ? `«${w.p}» es abstracto: no se puede percibir con los sentidos.` : `«${w.p}» es concreto: se puede ${w.s}.` };
    },
    function colectivoDe() {
      const tres = elegirParejas(3);
      const p = tres[0];
      const ops = barajar(tres.map((x) => x.c));
      return { q: `¿Cómo se llama un grupo de <strong>${p.pl}</strong>?`, dibujo: p.ce, ops, ok: ops.indexOf(p.c),
        exp: `Un grupo de ${p.pl} es ${articuloIndef(p.c)} ${p.c}.` };
    },
    function cualEsColectivo() {
      const tres = elegirParejas(3);
      const ops = barajar([tres[0].c, tres[1].i, tres[2].i]);
      return { q: '¿Cuál de estos nombres es <strong>colectivo</strong>?', dibujo: '👥', ops, ok: ops.indexOf(tres[0].c),
        exp: `«${tres[0].c}» es colectivo: nombra un grupo de ${tres[0].pl}.` };
    },
    function cualEsAbstracto() {
      const a = unoDe(ABSTRACTOS);
      const ops = barajar([a.p, ...tomar(CONCRETOS, 2).map((c) => c.p)]);
      return { q: '¿Cuál de estos nombres es <strong>abstracto</strong>?', dibujo: '💭', ops, ok: ops.indexOf(a.p),
        exp: `«${a.p}» es abstracto: no se puede ver, oír, tocar, oler ni saborear.` };
    },
    function mayusculaBien() {
      const w = unoDe(PROPIOS);
      const ops = barajar([w.p, minuscula(w.p)]);
      return { q: `Es el nombre de ${w.d}. ¿Cómo se escribe?`, dibujo: w.e, ops, ok: ops.indexOf(w.p),
        exp: `Los nombres propios llevan mayúscula inicial: «${w.p}».` };
    },
    function diasMeses() {
      const w = unoDe(['lunes', 'jueves', 'domingo', 'enero', 'marzo', 'octubre']);
      const esMes = ['enero', 'marzo', 'octubre'].includes(w);
      const ops = barajar([w, mayuscula(w)]);
      return { q: `En medio de una frase, ¿cómo se escribe este ${esMes ? 'mes' : 'día de la semana'}?`, dibujo: '📅', ops, ok: ops.indexOf(w),
        exp: `Los ${esMes ? 'meses' : 'días de la semana'} son nombres comunes y van con minúscula: «${w}».` };
    },
    function plural() {
      const [s, pl, malos] = unoDe(PLURALES);
      const ops = barajar([pl, ...malos]);
      return { q: `¿Cuál es el plural de <strong>«${s}»</strong>?`, dibujo: '🔢', ops, ok: ops.indexOf(pl), exp: `El plural de «${s}» es «${pl}».` };
    },
    function femenino() {
      const [m, f, otros] = unoDe(FEMENINOS);
      const ops = barajar([f, ...otros]);
      return { q: `¿Cuál es el femenino de <strong>«${m}»</strong>?`, dibujo: '👫', ops, ok: ops.indexOf(f), exp: `El femenino de «${m}» es «${f}».` };
    },
    function generoNumero() {
      const [frase, k] = unoDe(GENERO_NUMERO);
      return { q: `¿Cuál es el género y el número de <strong>«${frase}»</strong>?`, dibujo: '⚖️', ops: GN_OPCIONES.slice(), ok: k,
        exp: `«${frase}» es ${GN_OPCIONES[k]}.` };
    },
    function noEsNombre() {
      const esVerbo = Math.random() < 0.5;
      const intruso = unoDe(esVerbo ? VERBOS : ADJETIVOS);
      const ops = barajar([intruso, ...tomar(COMUNES, 3).map((c) => c.p)]);
      return { q: '¿Qué palabra <strong>no</strong> es un nombre?', dibujo: '🕵️', ops, ok: ops.indexOf(intruso),
        exp: `«${intruso}» no es un nombre: ${esVerbo ? 'es una acción' : 'dice cómo es algo o alguien'}. Las otras palabras sí nombran algo.` };
    }
  ];

  function juegoReto(j) {
    main.innerHTML = `${cabeceraJuego(j)}<div class="juego" id="juego"></div>`;
    const cont = $('#juego', main);
    const TOTAL = 10;
    const orden = barajar(GENERADORES).slice(0, TOTAL);
    const preguntas = orden.map((g) => g());
    let n = 0;
    let aciertos = 0;

    function pintar() {
      const q = preguntas[n];
      cont.innerHTML = `
        ${barraProgreso(n, TOTAL, `Pregunta ${n + 1} de ${TOTAL} · ${aciertos} ${aciertos === 1 ? 'acierto' : 'aciertos'}`)}
        <div class="tarjeta-reto">
          <span class="reto-dibujo" aria-hidden="true">${q.dibujo}</span>
          <p class="pregunta reto-q" id="reto-q" tabindex="-1">${q.q}</p>
          <div class="opciones ${q.ops.length > 3 ? 'cuatro' : ''}" role="group" aria-labelledby="reto-q">
            ${q.ops.map((o, k) => `<button type="button" class="opcion" data-k="${k}">${esc(o)}</button>`).join('')}
          </div>
        </div>
        ${nomiDice('¡Tú puedes! Lee con calma y elige.')}
        <div class="zona-siguiente" id="zona-sig"></div>`;
      $$('.opcion', cont).forEach((b) => b.addEventListener('click', () => {
        $$('.opcion', cont).forEach((o) => { o.disabled = true; });
        const k = Number(b.dataset.k);
        if (k === q.ok) {
          aciertos++;
          b.classList.add('correcta');
          decir(cont, `${unoDe(ANIMOS)} ${q.exp}`, 'bien');
        } else {
          b.classList.add('incorrecta');
          sacudir(b);
          $(`.opcion[data-k="${q.ok}"]`, cont).classList.add('correcta');
          decir(cont, `${unoDe(CASI)} ${q.exp}`, 'mal');
        }
        const ultimo = n === TOTAL - 1;
        $('#zona-sig', cont).innerHTML = `<button type="button" class="btn primario grande" id="btn-sig">${ultimo ? 'Ver resultado 🏁' : 'Siguiente →'}</button>`;
        const bs = $('#btn-sig', cont);
        bs.addEventListener('click', () => {
          n++;
          if (n >= TOTAL) {
            const est = aciertos >= 9 ? 3 : aciertos >= 7 ? 2 : 1;
            finJuego(cont, j, est, `Has acertado <strong>${aciertos} de ${TOTAL}</strong> preguntas.`);
          } else { pintar(); $('#reto-q', cont).focus(); }
        });
        bs.focus();
      }));
    }
    pintar();
  }

  /* ================================================================
     Rutas (#inicio, #aprende, #leccion/…, #juegos, #juego/…)
     ================================================================ */
  const JUEGO_VISTA = { clasifica: juegoClasifica, mayuscula: juegoMayuscula, empareja: juegoEmpareja, caza: juegoCaza, reto: juegoReto };

  function render(enfocar) {
    const h = decodeURIComponent(location.hash.replace(/^#/, '')) || 'inicio';
    const [vista, arg] = h.split('/');
    let seccion = 'inicio';
    let titulo = 'Los tipos de nombres';
    if (vista === 'aprende') { vistaAprende(); seccion = 'aprende'; titulo = 'Aprende'; }
    else if (vista === 'leccion') {
      vistaLeccion(arg); seccion = 'aprende';
      const l = LECCIONES.find((x) => x.id === arg); if (l) titulo = l.titulo;
    } else if (vista === 'juegos') { vistaJuegos(); seccion = 'juegos'; titulo = 'Juega'; }
    else if (vista === 'juego' && JUEGO_VISTA[arg]) {
      const j = JUEGOS.find((x) => x.id === arg);
      JUEGO_VISTA[arg](j);
      seccion = arg === 'reto' ? 'reto' : 'juegos';
      titulo = j.titulo;
    } else { vistaInicio(); }
    document.title = titulo === 'Los tipos de nombres' ? 'Los tipos de nombres · Aprende y juega con Nomi' : `${titulo} · Los tipos de nombres`;
    $$('.menu a').forEach((a) => {
      if (a.dataset.seccion === seccion) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    pintarMarcador();
    if (enfocar) {
      window.scrollTo(0, 0);
      const h1 = $('h1', main);
      if (h1) h1.focus({ preventScroll: true });
    }
  }

  window.addEventListener('hashchange', () => render(true));
  $('#salta').addEventListener('click', (e) => {
    e.preventDefault();
    const h1 = $('h1', main);
    (h1 || main).focus();
  });

  /* Empezar de cero */
  const dlg = $('#dlg-reinicio');
  function reiniciar() {
    progreso = progresoVacio();
    try { localStorage.removeItem(CLAVE); } catch (e) { /* nada */ }
    pintarMarcador();
    render(false);
    anunciar('Progreso borrado. ¡A empezar de nuevo!');
  }
  $('#btn-reinicio').addEventListener('click', () => {
    if (dlg && typeof dlg.showModal === 'function') {
      dlg.returnValue = '';
      dlg.showModal();
    } else if (window.confirm('¿Seguro que quieres borrar las estrellas y las lecciones completadas?')) {
      reiniciar();
    }
  });
  if (dlg) dlg.addEventListener('close', () => { if (dlg.returnValue === 'si') reiniciar(); });

  render(false);
})();
