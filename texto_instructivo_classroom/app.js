/* Escribimos un texto instructivo — lógica de la app
   © 2026 Raül Torres · Código AGPL v3 · Contenidos CC BY-SA 4.0 */
(function () {
  'use strict';

  // ⚙️ Pega aquí la URL /exec de tu aplicación web de Apps Script (mira INSTRUCCIONES-RAUL.md).
  // Si se queda vacía, la app funciona igual y el alumnado puede descargar su texto en .txt.
  const URL_API = 'https://script.google.com/macros/s/AKfycbyLxKCRRLa81bFrJfGdp_EzLXJ3x8sBWR-mxxfWqGouEpEdUmX9DeqfoWaBbdf5pcys/exec';

  const CLAVE = 'texto-instructivo-4t-v1';
  const MAX_NOMBRE = 40;
  const PANTALLAS = ['inicio', 'aprende', 'practica', 'escribe', 'revisa', 'fin'];

  // ---------- Contenidos ----------
  const PASOS_MANOS = [
    'Primero, abre el grifo y mójate las manos.',
    'Después, ponte un poco de jabón.',
    'A continuación, frota bien las manos durante veinte segundos.',
    'Luego, aclara el jabón con mucha agua.',
    'Finalmente, sécate las manos con una toalla limpia.'
  ];

  const PALABRAS = [
    { t: 'Corta', ok: true }, { t: 'plato', ok: false }, { t: 'Mezcla', ok: true },
    { t: 'rojo', ok: false }, { t: 'Añade', ok: true }, { t: 'despacio', ok: false },
    { t: 'Pon', ok: true }, { t: 'cuchara', ok: false }, { t: 'Sirve', ok: true }, { t: 'feliz', ok: false }
  ];

  const IDEAS = {
    'Una receta': '🥪 Idea: «Cómo preparar un sándwich de queso». En materiales pon los ingredientes y los utensilios.',
    'Un juego del patio': '🧣 Idea: «Cómo jugar al pañuelo». En materiales pon lo que hace falta: un pañuelo, jugadores, un espacio…',
    'Una manualidad': '✈️ Idea: «Cómo hacer un avión de papel». No te olvides de las tijeras o el pegamento si los usas.',
    'Cómo plantar una semilla': '🫘 Idea: «Cómo plantar una judía en un vaso». Piensa en la tierra, el agua y la luz.',
    'Tema libre': '💡 Elige algo que sepas hacer muy bien: cuidar a una mascota, preparar la mochila, hacer la cama…'
  };

  const CONECTORES_AYUDA = ['Primero', 'Después', 'A continuación', 'Luego', 'Mientras tanto', 'Por último', 'Finalmente'];
  const VERBOS_AYUDA = ['Coge', 'Pon', 'Corta', 'Añade', 'Mezcla', 'Dobla', 'Pega', 'Espera'];

  const CONECTORES = ['primero', 'primeramente', 'en primer lugar', 'en segundo lugar', 'despues', 'luego',
    'a continuacion', 'seguidamente', 'mientras', 'entonces', 'mas tarde', 'por ultimo', 'finalmente',
    'al final', 'para terminar', 'para acabar', 'antes', 'cuando', 'por fin', 'al acabar', 'al terminar'];

  const VERBOS_IMP = new Set(('pon ponte pela corta anade mezcla echa coge toma lava seca sirve bate remueve dobla pega ' +
    'pinta recorta abre cierra haz ve ven sal di ten corre salta lanza busca cuenta tira riega planta llena espera ' +
    'deja saca mete gira coloca dibuja elige escribe une calienta hierve unta decora colorea sujeta aprieta quita ' +
    'guarda prepara limpia enciende apaga vierte ata enrolla mueve toca atrapa esconde repite empieza comienza ' +
    'termina acaba juega pasa da dale cubre tapa hunde entierra pon mira observa lee mide marca traza usa ' +
    'agrega aliña sala frie hornea amasa estira extiende reparte divide forma haced poned id venid ' +
    'cuida alimenta acaricia limpia ordena dobla recoge sube baja camina gana pierde vuelve elige agarra pide').split(/\s+/));

  const CHECKS = [
    { k: 'titulo', t: '¿He puesto un título?' },
    { k: 'materiales', t: '¿He escrito los materiales?' },
    { k: 'pasos', t: '¿Los pasos están numerados y en orden?' },
    { k: 'verbos', t: '¿He usado verbos que mandan (imperativo o infinitivo)?' },
    { k: 'conectores', t: '¿He usado conectores de orden?' },
    { k: 'ortografia', t: '¿He empezado con mayúscula y acabado con punto?' }
  ];

  // ---------- Estado ----------
  function barajar(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function ordenInicial() {
    let o;
    do { o = barajar([0, 1, 2, 3, 4]); } while (o.every((v, i) => v === i));
    return o;
  }
  function estadoNuevo() {
    return {
      v: 1, pantalla: 'inicio', grupo: '', nombre: '',
      orden: ordenInicial(), ordenPrimer: null, ordenComprobado: false,
      verbosSel: [], verbosPrimer: null, verbosComprobado: false,
      tema: '', temaLibre: '', titulo: '', materiales: [''], pasos: ['', '', ''], consejo: '',
      confirmado: {}, enviado: false, sinConfirmar: false
    };
  }

  let E = cargar();
  // Los borradores de la versión anterior guardaban el número de lista: ya no se usa.
  // Si no traen nombre, la app vuelve al inicio y lo pide sin perder el resto del trabajo.
  delete E.numero;
  E.nombre = limpiaNombre(E.nombre);

  function cargar() {
    try {
      const raw = localStorage.getItem(CLAVE);
      if (raw) {
        const d = JSON.parse(raw);
        if (d && d.v === 1) return Object.assign(estadoNuevo(), d);
      }
    } catch (e) { /* sin almacenamiento: seguimos sin guardar */ }
    return estadoNuevo();
  }

  let temporizador = null;
  function guardar() {
    clearTimeout(temporizador);
    temporizador = setTimeout(() => {
      try {
        localStorage.setItem(CLAVE, JSON.stringify(E));
        const h = new Date();
        $('#estadoGuardado').textContent = '💾 Guardado en este dispositivo a las ' +
          String(h.getHours()).padStart(2, '0') + ':' + String(h.getMinutes()).padStart(2, '0');
      } catch (e) {
        $('#estadoGuardado').textContent = '⚠️ Este navegador no deja guardar el borrador.';
      }
    }, 300);
  }

  // ---------- Utilidades ----------
  function $(s, ctx) { return (ctx || document).querySelector(s); }
  function $$(s, ctx) { return Array.from((ctx || document).querySelectorAll(s)); }
  function el(tag, attrs, ...hijos) {
    const n = document.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'class') n.className = v;
        else if (k === 'text') n.textContent = v;
        else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
        else if (v !== false && v != null) n.setAttribute(k, v === true ? '' : v);
      }
    }
    hijos.flat().forEach(h => { if (h != null) n.append(h); });
    return n;
  }
  function normaliza(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  }
  const limpio = s => String(s || '').trim();
  // Nombre: espacios de más fuera, sin cifras ni símbolos raros, como máximo 40 caracteres.
  function limpiaNombre(s) {
    return String(s || '').replace(/[^\p{L}\p{M}\s'’·.-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, MAX_NOMBRE);
  }
  // Para el nombre del archivo: sin acentos, sin espacios y solo letras.
  function nombreParaArchivo(s) {
    return normaliza(s).replace(/[^a-z]+/g, '-').replace(/^-+|-+$/g, '') || 'alumno';
  }
  const etiquetaAlumno = () => E.grupo + ' · ' + E.nombre;
  const pasosLlenos = () => E.pasos.map(limpio).filter(Boolean);
  const materialesLlenos = () => E.materiales.map(limpio).filter(Boolean);
  const temaTexto = () => E.tema === 'Tema libre' ? ('Tema libre' + (limpio(E.temaLibre) ? ': ' + limpio(E.temaLibre) : '')) : E.tema;
  const reducirMovimiento = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Navegación ----------
  function irA(p, sinFoco) {
    if (p !== 'inicio' && !datosInicioValidos()) p = 'inicio';
    if (p === 'fin' && !E.enviado) p = 'revisa';
    E.pantalla = p;
    PANTALLAS.forEach(n => { $('#p-' + n).hidden = n !== p; });
    const idx = PANTALLAS.indexOf(p);
    $$('#progreso li').forEach((li, i) => {
      li.classList.toggle('hecho', i < idx);
      li.classList.toggle('actual', i === idx);
      if (i === idx) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    if (p === 'revisa') pintarRevisa();
    if (p === 'fin') pintarFin();
    if (p === 'escribe') pintarEscribe();
    pintarEtiqueta();
    guardar();
    window.scrollTo(0, 0);
    if (!sinFoco) {
      const h = $('#p-' + p + ' h2');
      if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    }
  }

  function datosInicioValidos() {
    return (E.grupo === '4t A' || E.grupo === '4t B') && limpiaNombre(E.nombre).length >= 1;
  }

  function pintarEtiqueta() {
    const et = $('#etiquetaAlumno');
    if (datosInicioValidos()) {
      et.hidden = false;
      et.textContent = (E.grupo === '4t A' ? '🦊 ' : '🐼 ') + etiquetaAlumno();
    } else et.hidden = true;
  }

  // ---------- Inicio ----------
  function prepararInicio() {
    const f = $('#formInicio');
    $$('input[name="grupo"]', f).forEach(r => {
      r.checked = r.value === E.grupo;
      r.addEventListener('change', () => { E.grupo = r.value; guardar(); });
    });
    const nom = $('#nombre');
    nom.value = E.nombre;
    nom.addEventListener('input', () => { E.nombre = nom.value.slice(0, MAX_NOMBRE); guardar(); });
    f.addEventListener('submit', ev => {
      ev.preventDefault();
      const err = $('#errorInicio');
      const n = limpiaNombre(nom.value);
      let msg = '', foco = null;
      if (!E.grupo) { msg = '👆 Elige tu grupo: 4t A o 4t B.'; foco = $('input[name="grupo"]', f); }
      else if (!n) { msg = '✍️ Escribe tu nombre (con letras).'; foco = nom; }
      if (msg) { err.textContent = msg; err.hidden = false; if (foco) foco.focus(); return; }
      err.hidden = true;
      E.nombre = n; nom.value = E.nombre;
      guardar();
      irA('aprende');
    });
  }

  // ---------- Aprende ----------
  function prepararAprende() {
    const receta = $('#receta');
    $$('.leyenda .chip').forEach(ch => {
      ch.setAttribute('aria-pressed', 'false');
      ch.addEventListener('click', () => {
        const on = ch.getAttribute('aria-pressed') !== 'true';
        ch.setAttribute('aria-pressed', String(on));
        receta.classList.toggle('ver-' + ch.dataset.resalta, on);
      });
    });
    let animando = false;
    $('#btnAnimar').addEventListener('click', () => {
      if (animando) return;
      const items = $$('#pasosReceta li');
      if (reducirMovimiento()) { items.forEach(li => li.classList.add('visible')); return; }
      animando = true;
      receta.classList.add('receta--animando');
      items.forEach(li => li.classList.remove('visible'));
      items.forEach((li, i) => setTimeout(() => {
        li.classList.add('visible');
        if (i === items.length - 1) setTimeout(() => {
          receta.classList.remove('receta--animando');
          items.forEach(x => x.classList.remove('visible'));
          animando = false;
        }, 1500);
      }, 500 + i * 1100));
    });
  }

  // ---------- Practica: ordenar ----------
  let arrastrado = null;
  function pintarOrden(focoId, focoDir) {
    const ol = $('#listaOrdenar');
    ol.textContent = '';
    E.orden.forEach((id, pos) => {
      const arriba = el('button', { type: 'button', class: 'boton-icono', 'aria-label': 'Subir este paso', disabled: pos === 0, 'data-dir': 'arriba', onclick: () => mover(pos, -1, id, 'arriba') }, '⬆️');
      const abajo = el('button', { type: 'button', class: 'boton-icono', 'aria-label': 'Bajar este paso', disabled: pos === E.orden.length - 1, 'data-dir': 'abajo', onclick: () => mover(pos, 1, id, 'abajo') }, '⬇️');
      const li = el('li', { draggable: 'true', 'data-id': id },
        el('span', { class: 'pos', 'aria-hidden': 'true', text: String(pos + 1) }),
        el('span', { class: 'txt', text: PASOS_MANOS[id] }),
        el('span', { class: 'flechas' }, arriba, abajo));
      li.addEventListener('dragstart', e => { arrastrado = pos; li.classList.add('arrastrando'); e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', String(pos)); } catch (x) { /* nada */ } });
      li.addEventListener('dragend', () => { li.classList.remove('arrastrando'); $$('.encima', ol).forEach(x => x.classList.remove('encima')); });
      li.addEventListener('dragover', e => { e.preventDefault(); li.classList.add('encima'); });
      li.addEventListener('dragleave', () => li.classList.remove('encima'));
      li.addEventListener('drop', e => {
        e.preventDefault();
        if (arrastrado === null || arrastrado === pos) return;
        const [x] = E.orden.splice(arrastrado, 1);
        E.orden.splice(pos, 0, x);
        arrastrado = null;
        cambioOrden();
      });
      ol.append(li);
    });
    if (focoId != null) {
      const b = $('li[data-id="' + focoId + '"] [data-dir="' + focoDir + '"]', ol);
      const alt = $('li[data-id="' + focoId + '"] button:not([disabled])', ol);
      (b && !b.disabled ? b : alt || ol).focus();
    }
  }
  function mover(pos, d, id, dir) {
    const dest = pos + d;
    if (dest < 0 || dest >= E.orden.length) return;
    [E.orden[pos], E.orden[dest]] = [E.orden[dest], E.orden[pos]];
    cambioOrden(id, dir);
  }
  function cambioOrden(focoId, dir) {
    E.ordenComprobado = false;
    $('#fbOrden').textContent = '';
    $('#fbOrden').className = 'feedback';
    pintarOrden(focoId, dir);
    guardar();
  }
  function comprobarOrden() {
    const bien = E.orden.filter((id, pos) => id === pos).length;
    if (E.ordenPrimer === null) E.ordenPrimer = bien;
    E.ordenComprobado = true;
    marcarOrden();
    const fb = $('#fbOrden');
    if (bien === 5) { fb.textContent = '🎉 ¡Perfecto! Todos los pasos están en orden.'; fb.className = 'feedback ok'; }
    else { fb.textContent = '🤔 Tienes ' + bien + ' de 5 en su sitio. ¡Mueve los rojos y vuelve a probar!'; fb.className = 'feedback casi'; }
    guardar();
  }
  function marcarOrden() {
    $$('#listaOrdenar li').forEach((li, pos) => {
      const ok = Number(li.dataset.id) === pos;
      li.classList.toggle('bien', ok);
      li.classList.toggle('mal', !ok);
    });
  }

  // ---------- Practica: verbos ----------
  function pintarVerbos() {
    const cont = $('#palabras');
    cont.textContent = '';
    PALABRAS.forEach((p, i) => {
      const b = el('button', { type: 'button', class: 'palabra', 'aria-pressed': String(E.verbosSel.includes(i)), text: p.t });
      b.addEventListener('click', () => {
        const ya = E.verbosSel.includes(i);
        E.verbosSel = ya ? E.verbosSel.filter(x => x !== i) : E.verbosSel.concat(i);
        b.setAttribute('aria-pressed', String(!ya));
        if (E.verbosComprobado) {
          E.verbosComprobado = false;
          $$('.palabra', cont).forEach(x => x.classList.remove('bien', 'mal', 'olvidada'));
          $('#fbVerbos').textContent = ''; $('#fbVerbos').className = 'feedback';
        }
        guardar();
      });
      cont.append(b);
    });
  }
  function comprobarVerbos() {
    const aciertos = E.verbosSel.filter(i => PALABRAS[i].ok).length;
    const errores = E.verbosSel.filter(i => !PALABRAS[i].ok).length;
    const nota = Math.max(0, aciertos - errores);
    if (E.verbosPrimer === null) E.verbosPrimer = nota;
    E.verbosComprobado = true;
    marcarVerbos();
    const fb = $('#fbVerbos');
    if (aciertos === 5 && errores === 0) { fb.textContent = '🎉 ¡Genial! Has cazado los 5 verbos.'; fb.className = 'feedback ok'; }
    else {
      fb.textContent = '🤔 Has encontrado ' + aciertos + ' de 5' + (errores ? ' y has tocado ' + errores + ' que no son verbos' : '') + '. ¡Prueba otra vez!';
      fb.className = 'feedback casi';
    }
    guardar();
  }
  function marcarVerbos() {
    $$('#palabras .palabra').forEach((b, i) => {
      const sel = E.verbosSel.includes(i);
      b.classList.toggle('bien', sel && PALABRAS[i].ok);
      b.classList.toggle('mal', sel && !PALABRAS[i].ok);
    });
  }

  // ---------- Escribe ----------
  let ultimoPaso = null;
  function prepararEscribe() {
    $$('input[name="tema"]').forEach(r => r.addEventListener('change', () => { E.tema = r.value; pintarTema(); guardar(); }));
    const tl = $('#temaLibre');
    tl.addEventListener('input', () => { E.temaLibre = tl.value; guardar(); });
    const ti = $('#titulo');
    ti.addEventListener('input', () => { E.titulo = ti.value; guardar(); });
    const co = $('#consejo');
    co.addEventListener('input', () => { E.consejo = co.value; guardar(); });
    $('#btnAddMaterial').addEventListener('click', () => {
      if (E.materiales.length >= 15) return;
      E.materiales.push(''); pintarMateriales(E.materiales.length - 1); guardar();
    });
    $('#btnAddPaso').addEventListener('click', () => {
      if (E.pasos.length >= 15) return;
      E.pasos.push(''); pintarPasos(E.pasos.length - 1); guardar();
    });
    CONECTORES_AYUDA.forEach(c => $('#ayudaConectores').append(el('button', { type: 'button', class: 'ayuda ayuda--con', text: '🔗 ' + c, onclick: () => insertar(c, true) })));
    VERBOS_AYUDA.forEach(v => $('#ayudaVerbos').append(el('button', { type: 'button', class: 'ayuda ayuda--vb', text: '🗣️ ' + v, onclick: () => insertar(v, false) })));
  }
  function pintarEscribe() {
    $$('input[name="tema"]').forEach(r => { r.checked = r.value === E.tema; });
    $('#temaLibre').value = E.temaLibre;
    $('#titulo').value = E.titulo;
    $('#consejo').value = E.consejo;
    pintarTema();
    pintarMateriales();
    pintarPasos();
  }
  function pintarTema() {
    $('#campoTemaLibre').hidden = E.tema !== 'Tema libre';
    $('#ideaTema').textContent = IDEAS[E.tema] || '';
  }
  function pintarMateriales(foco) {
    const ul = $('#listaMateriales');
    ul.textContent = '';
    E.materiales.forEach((m, i) => {
      const inp = el('input', { type: 'text', class: 'input', maxlength: '80', 'aria-label': 'Material ' + (i + 1), placeholder: i === 0 ? 'Por ejemplo: 2 rebanadas de pan' : 'Otro material…' });
      inp.value = m;
      inp.addEventListener('input', () => { E.materiales[i] = inp.value; guardar(); });
      inp.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); if (E.materiales.length < 15) { E.materiales.splice(i + 1, 0, ''); pintarMateriales(i + 1); guardar(); } }
      });
      const quitar = el('button', { type: 'button', class: 'boton-icono boton-icono--quitar', 'aria-label': 'Quitar material ' + (i + 1), disabled: E.materiales.length <= 1, onclick: () => { E.materiales.splice(i, 1); pintarMateriales(Math.min(i, E.materiales.length - 1)); guardar(); } }, '✖');
      ul.append(el('li', { class: 'fila-editable' }, el('span', { class: 'marca', 'aria-hidden': 'true' }, '•'), inp, quitar));
    });
    if (foco != null) { const f = $$('input', ul)[foco]; if (f) f.focus(); }
  }
  function pintarPasos(foco, focoBoton) {
    const ol = $('#listaPasos');
    ol.textContent = '';
    E.pasos.forEach((p, i) => {
      const ta = el('textarea', { class: 'input', rows: '2', maxlength: '300', 'aria-label': 'Paso ' + (i + 1), 'data-i': String(i), placeholder: i === 0 ? 'Primero, coge…' : (i === E.pasos.length - 1 && i > 0 ? 'Finalmente, …' : 'Después, …') });
      ta.value = p;
      ta.addEventListener('input', () => { E.pasos[i] = ta.value; actualizarContador(); guardar(); });
      ta.addEventListener('focus', () => { ultimoPaso = i; });
      const sube = el('button', { type: 'button', class: 'boton-icono', 'aria-label': 'Subir paso ' + (i + 1), 'data-b': 'sube', disabled: i === 0, onclick: () => moverPaso(i, -1, 'sube') }, '⬆️');
      const baja = el('button', { type: 'button', class: 'boton-icono', 'aria-label': 'Bajar paso ' + (i + 1), 'data-b': 'baja', disabled: i === E.pasos.length - 1, onclick: () => moverPaso(i, 1, 'baja') }, '⬇️');
      const quita = el('button', { type: 'button', class: 'boton-icono boton-icono--quitar', 'aria-label': 'Quitar paso ' + (i + 1), disabled: E.pasos.length <= 1, onclick: () => { E.pasos.splice(i, 1); ultimoPaso = null; pintarPasos(Math.min(i, E.pasos.length - 1)); guardar(); } }, '✖');
      ol.append(el('li', { class: 'fila-editable' },
        el('span', { class: 'marca', 'aria-hidden': 'true', text: String(i + 1) }), ta,
        el('span', { class: 'botonera' }, sube, baja, quita)));
    });
    actualizarContador();
    if (foco != null) {
      const li = $$('li', ol)[foco];
      if (li) {
        const b = focoBoton && $('[data-b="' + focoBoton + '"]', li);
        (b && !b.disabled ? b : $('textarea', li)).focus();
      }
    }
  }
  function moverPaso(i, d, boton) {
    const j = i + d;
    if (j < 0 || j >= E.pasos.length) return;
    [E.pasos[i], E.pasos[j]] = [E.pasos[j], E.pasos[i]];
    ultimoPaso = null;
    pintarPasos(j, boton);
    guardar();
  }
  function actualizarContador() {
    const n = pasosLlenos().length;
    const c = $('#contadorPasos');
    const t = n === 1 ? '1 paso' : n + ' pasos';
    if (c.textContent !== t) {
      c.textContent = t;
      c.classList.remove('salta'); void c.offsetWidth; c.classList.add('salta');
    }
  }
  function insertar(palabra, esConector) {
    let i = ultimoPaso;
    if (i == null || i >= E.pasos.length) {
      i = E.pasos.findIndex(p => !limpio(p));
      if (i === -1) { if (E.pasos.length >= 15) return; E.pasos.push(''); i = E.pasos.length - 1; }
    }
    pintarPasos();
    const ta = $$('#listaPasos textarea')[i];
    const ini = typeof ta.selectionStart === 'number' && document.activeElement === ta ? ta.selectionStart : ta.value.length;
    const antes = ta.value.slice(0, ini), despues = ta.value.slice(ini);
    const alPrincipio = !limpio(antes) || /[.!?]\s*$/.test(antes);
    let trozo = alPrincipio ? palabra : palabra.toLowerCase();
    if (esConector) trozo += ',';
    const sepAntes = antes && !/\s$/.test(antes) ? ' ' : '';
    const sepDespues = /^\s/.test(despues) ? '' : ' ';
    ta.value = antes + sepAntes + trozo + sepDespues + despues;
    E.pasos[i] = ta.value;
    ultimoPaso = i;
    const pos = (antes + sepAntes + trozo + sepDespues).length;
    ta.focus();
    try { ta.setSelectionRange(pos, pos); } catch (e) { /* nada */ }
    actualizarContador();
    guardar();
  }

  // ---------- Autoevaluación orientativa ----------
  function sinConector(texto) {
    let t = normaliza(texto).replace(/^[¡¿"«\s]+/, '');
    for (const c of CONECTORES) {
      if (t.startsWith(c)) { t = t.slice(c.length).replace(/^[\s,]+/, ''); break; }
    }
    return t;
  }
  function esVerbo(palabra) {
    const w = palabra.replace(/[^a-zñ]/g, '');
    if (!w || w.length < 2) return false;
    if (VERBOS_IMP.has(w)) return true;
    if (/(ar|er|ir)(lo|la|los|las|le|les|se|te|me)?$/.test(w) && w.length > 3) return true; // infinitivo
    const m = w.match(/^(.+?)(melo|mela|telo|tela|selo|sela|lo|la|los|las|le|les|te|se|me|nos)$/);
    if (m && VERBOS_IMP.has(m[1])) return true; // córtalo, ponte…
    return false;
  }
  function pasoConVerbo(p) {
    const palabras = sinConector(p).split(/[\s,;:]+/).slice(0, 4);
    return palabras.some(esVerbo);
  }
  function autoChecks() {
    const pasos = pasosLlenos();
    const conVerbo = pasos.filter(pasoConVerbo).length;
    const conConector = pasos.filter(p => { const t = normaliza(p); return CONECTORES.some(c => new RegExp('(^|[^a-z])' + c + '([^a-z]|$)').test(t)); }).length;
    const may = s => /^[¡¿"«(\s]*[A-ZÁÉÍÓÚÑÜ]/.test(s);
    const punto = s => /[.!?…]["»)]*$/.test(limpio(s));
    return {
      titulo: limpio(E.titulo).length >= 3,
      materiales: materialesLlenos().length >= 2,
      pasos: pasos.length >= 3,
      verbos: pasos.length > 0 && conVerbo >= Math.ceil(pasos.length / 2),
      conectores: conConector >= Math.min(2, Math.max(1, pasos.length)) && pasos.length > 0,
      ortografia: pasos.length > 0 && may(limpio(E.titulo)) && pasos.every(p => may(p) && punto(p))
    };
  }

  // ---------- Revisa ----------
  function pintarRevisa() {
    const vp = $('#vistaPrevia');
    vp.textContent = '';
    const vacio = t => el('p', { class: 'vacio', text: t });
    vp.append(limpio(E.titulo) ? el('h4', { text: '🎯 ' + limpio(E.titulo) }) : vacio('(Falta el título)'));
    vp.append(el('h5', { text: '🧺 Materiales' }));
    const mats = materialesLlenos();
    vp.append(mats.length ? el('ul', null, mats.map(m => el('li', { text: m }))) : vacio('(Faltan los materiales)'));
    vp.append(el('h5', { text: '🔢 Pasos' }));
    const pasos = pasosLlenos();
    vp.append(pasos.length ? el('ol', null, pasos.map(p => el('li', { text: p }))) : vacio('(Faltan los pasos)'));
    if (limpio(E.consejo)) vp.append(el('h5', { text: '💬 Consejo' }), el('p', { text: limpio(E.consejo) }));
    vp.append(el('p', { class: 'meta', text: etiquetaAlumno() + (E.tema ? ' · ' + temaTexto() : '') }));

    const auto = autoChecks();
    const ul = $('#checklist');
    ul.textContent = '';
    CHECKS.forEach(c => {
      const cb = el('input', { type: 'checkbox' });
      cb.checked = !!E.confirmado[c.k];
      const lab = el('label', { class: cb.checked ? 'marcada' : '' }, cb,
        el('span', { class: 'texto', text: c.t }),
        el('span', { class: 'pista-auto', title: auto[c.k] ? 'La app cree que sí' : 'La app cree que falta algo', 'aria-label': auto[c.k] ? 'Pista de la app: parece que sí' : 'Pista de la app: revísalo' }, auto[c.k] ? '👍' : '🤔'));
      cb.addEventListener('change', () => { E.confirmado[c.k] = cb.checked; lab.classList.toggle('marcada', cb.checked); guardar(); });
      ul.append(el('li', null, lab));
    });
    $('#errorEnvio').hidden = true;
    $('#avisoNoConectada').hidden = true;
  }

  // ---------- Texto y envío ----------
  function textoPlano() {
    const L = [];
    L.push(limpio(E.titulo) || '(Sin título)', '');
    L.push('Materiales:');
    materialesLlenos().forEach(m => L.push('- ' + m));
    L.push('', 'Pasos:');
    pasosLlenos().forEach((p, i) => L.push((i + 1) + '. ' + p));
    if (limpio(E.consejo)) L.push('', 'Consejo: ' + limpio(E.consejo));
    L.push('', '—', etiquetaAlumno() + (E.tema ? ' · ' + temaTexto() : ''),
      new Date().toLocaleString('es-ES'));
    return L.join('\r\n');
  }
  function descargar() {
    const nombreArchivo = ('texto-instructivo-' + E.grupo.replace(/\s/g, '') + '-' + nombreParaArchivo(E.nombre) + '.txt');
    const blob = new Blob(['﻿' + textoPlano()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = el('a', { href: url, download: nombreArchivo });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  function textoAutoevaluacion() {
    const auto = autoChecks();
    const nombres = { titulo: 'Título', materiales: 'Materiales', pasos: 'Pasos numerados', verbos: 'Verbos', conectores: 'Conectores', ortografia: 'Mayúsculas y puntos' };
    const n = CHECKS.filter(c => E.confirmado[c.k]).length;
    return n + '/6 · ' + CHECKS.map(c => nombres[c.k] + ': ' + (E.confirmado[c.k] ? 'sí' : 'no') + ' (app: ' + (auto[c.k] ? 'sí' : 'no') + ')').join('; ');
  }
  function datosEnvio() {
    const o = E.ordenPrimer, v = E.verbosPrimer;
    return {
      fecha: new Date().toLocaleString('es-ES'),
      grupo: E.grupo, nombre: limpiaNombre(E.nombre),
      tema: temaTexto() || '(sin elegir)', titulo: limpio(E.titulo),
      materiales: materialesLlenos().map(m => '- ' + m).join('\n'),
      pasos: pasosLlenos().map((p, i) => (i + 1) + '. ' + p).join('\n'),
      consejo: limpio(E.consejo), num_pasos: String(pasosLlenos().length),
      autoevaluacion: textoAutoevaluacion(),
      punt_ordenar: o === null ? '' : String(o), punt_verbos: v === null ? '' : String(v),
      punt_total: (o === null && v === null) ? '' : String((o || 0) + (v || 0)),
      id_envio: E.idEnvio || (E.idEnvio = Date.now().toString(36) + Math.random().toString(36).slice(2, 8))
    };
  }
  async function enviar() {
    const err = $('#errorEnvio');
    err.hidden = true;
    if (!limpio(E.titulo) || pasosLlenos().length === 0) {
      err.textContent = '✏️ Antes de enviar, escribe por lo menos el título y un paso.';
      err.hidden = false; err.setAttribute('tabindex', '-1'); err.focus();
      return;
    }
    if (!URL_API) {
      const av = $('#avisoNoConectada');
      av.hidden = false;
      $('button', av).focus();
      return;
    }
    const btn = $('#btnEnviar');
    btn.disabled = true;
    const original = btn.innerHTML;
    btn.textContent = '⏳ Enviando…';
    const cuerpo = new URLSearchParams(datosEnvio());
    try {
      let respuesta = null;
      try {
        const r = await fetch(URL_API, { method: 'POST', body: cuerpo });
        respuesta = await r.json();
      } catch (e) {
        // Si el navegador no deja leer la respuesta, lo mandamos sin poder confirmarlo.
        // El servidor ignora los envíos repetidos gracias a id_envio.
        await fetch(URL_API, { method: 'POST', mode: 'no-cors', body: cuerpo });
        respuesta = { ok: true, sinConfirmar: true };
      }
      if (!respuesta || !respuesta.ok) throw new Error((respuesta && respuesta.error) || 'respuesta extraña');
      E.enviado = true;
      E.sinConfirmar = !!respuesta.sinConfirmar;
      irA('fin');
    } catch (e) {
      err.textContent = '😕 No se ha podido enviar (' + e.message + '). Comprueba la conexión y vuelve a probar. Si sigue sin funcionar, descarga tu texto y entrégalo en Classroom. ';
      err.append(el('button', { type: 'button', class: 'boton boton--secundario boton--peque', text: '💾 Descargar mi texto', onclick: descargar }));
      err.hidden = false;
    } finally {
      btn.disabled = false;
      btn.innerHTML = original;
    }
  }

  // ---------- Fin ----------
  function pintarFin() {
    $('#t-fin').textContent = '¡Enhorabuena!';
    $('#finMensaje').textContent = E.sinConfirmar
      ? '📬 Tu texto se ha enviado. Si tu maestra o tu maestro te dice que no le ha llegado, descárgalo y entrégalo en Classroom.'
      : '📬 Tu texto instructivo ha llegado a tu maestra o tu maestro. ¡Buen trabajo!';
    const ul = $('#finMedallas');
    ul.textContent = '';
    const m = [];
    m.push('🔢 ' + pasosLlenos().length + ' pasos');
    if (E.ordenPrimer !== null) m.push('🧩 Ordenar: ' + E.ordenPrimer + '/5');
    if (E.verbosPrimer !== null) m.push('🗣️ Verbos: ' + E.verbosPrimer + '/5');
    m.push('✅ ' + CHECKS.filter(c => E.confirmado[c.k]).length + '/6 comprobaciones');
    m.forEach(t => ul.append(el('li', { text: t })));
    confeti();
  }
  function confeti() {
    if (reducirMovimiento()) return;
    const c = $('#confeti');
    c.textContent = '';
    const cosas = ['🎉', '⭐', '🎊', '✨', '🌟', '📝', '🏅'];
    for (let i = 0; i < 36; i++) {
      const s = el('span', { text: cosas[i % cosas.length] });
      s.style.left = Math.random() * 100 + 'vw';
      s.style.animationDuration = (2.5 + Math.random() * 2.5) + 's';
      s.style.animationDelay = (Math.random() * 1.2) + 's';
      c.append(s);
    }
    setTimeout(() => { c.textContent = ''; }, 7000);
  }

  // ---------- Diálogo de reinicio ----------
  function abrirDialogo() {
    const d = $('#dialogo');
    const antes = document.activeElement;
    d.hidden = false;
    $('#dialogoNo').focus();
    const cerrar = () => { d.hidden = true; d.removeEventListener('keydown', tecla); if (antes) antes.focus(); };
    function tecla(e) {
      if (e.key === 'Escape') cerrar();
      if (e.key === 'Tab') {
        const bs = [$('#dialogoNo'), $('#dialogoSi')];
        const i = bs.indexOf(document.activeElement);
        e.preventDefault();
        bs[(i + (e.shiftKey ? -1 : 1) + bs.length) % bs.length].focus();
      }
    }
    d.addEventListener('keydown', tecla);
    $('#dialogoNo').onclick = cerrar;
    $('#dialogoSi').onclick = () => {
      try { localStorage.removeItem(CLAVE); } catch (e) { /* nada */ }
      d.hidden = true; d.removeEventListener('keydown', tecla);
      E = estadoNuevo();
      reiniciarVista();
      $('#estadoGuardado').textContent = '🗑️ Borrado. ¡Empezamos de nuevo!';
    };
  }
  function reiniciarVista() {
    $$('input[name="grupo"]').forEach(r => { r.checked = r.value === E.grupo; });
    $('#nombre').value = E.nombre;
    $('#errorInicio').hidden = true;
    $$('.leyenda .chip').forEach(ch => ch.setAttribute('aria-pressed', 'false'));
    $('#receta').className = 'receta';
    $('#fbOrden').textContent = ''; $('#fbVerbos').textContent = '';
    pintarOrden(); pintarVerbos();
    if (E.ordenComprobado) marcarOrden();
    if (E.verbosComprobado) marcarVerbos();
    pintarEscribe();
    irA(E.pantalla, true);
  }

  // ---------- Arranque ----------
  function iniciar() {
    prepararInicio();
    prepararAprende();
    prepararEscribe();
    $('#btnComprobarOrden').addEventListener('click', comprobarOrden);
    $('#btnComprobarVerbos').addEventListener('click', comprobarVerbos);
    $$('[data-ir]').forEach(b => b.addEventListener('click', () => irA(b.dataset.ir)));
    $$('[data-accion="descargar"]').forEach(b => b.addEventListener('click', descargar));
    $('#btnEnviar').addEventListener('click', enviar);
    $('#btnReiniciar').addEventListener('click', abrirDialogo);
    $('#btnOtroTexto').addEventListener('click', () => {
      Object.assign(E, { tema: '', temaLibre: '', titulo: '', materiales: [''], pasos: ['', '', ''], consejo: '', confirmado: {}, enviado: false, sinConfirmar: false, idEnvio: null });
      irA('escribe');
    });
    reiniciarVista();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
