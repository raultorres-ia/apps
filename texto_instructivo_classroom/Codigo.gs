/**
 * Escribimos un texto instructivo — receptor de envíos (Google Apps Script)
 * © 2026 Raül Torres · Código AGPL v3
 *
 * Pega este archivo en Extensiones > Apps Script de una hoja de cálculo de Google.
 * No hace falta poner ningún ID: trabaja con la hoja a la que está vinculado.
 * Cada envío se guarda en la pestaña de su grupo («4t A» o «4t B»).
 * La pestaña «Resumen» cuenta los envíos de cada alumno (por nombre) y muestra el último.
 * La pestaña «Panel» (la primera) resume los resultados con tarjetas, tablas y gráficos; se actualiza sola
 * después de cada envío y desde el menú «📊 Texto instructivo», que también genera el PDF de cada grupo.
 *
 * Identificación del alumnado (decisión de Raül, 2026-12-04): la app pide el grupo y el NOMBRE, y la columna
 * «Nombre» de esta hoja privada lo guarda. La app publicada no muestra nunca nombres de nadie.
 * Los envíos de la versión anterior de la app (parámetro «numero», 1-30) se siguen aceptando y se guardan
 * como «nº N» en la columna «Nombre», para que no se pierda nada mientras se cambia el script.
 * Los nombres se comparan sin distinguir mayúsculas, acentos ni espacios sobrantes («Ana  López» = «ana lopez»).
 */

var GRUPOS = ['4t A', '4t B'];
var PESTANA_RESUMEN = 'Resumen';
var MAX_NOMBRE = 40;
var COL_NOMBRE = 4; // columna D de «4t A» y «4t B» (antes «Número»)
var CABECERAS = [
  'Recibido', 'Fecha del alumno', 'Grupo', 'Nombre', 'Tema', 'Título',
  'Materiales', 'Pasos', 'Consejo', 'Nº de pasos', 'Autoevaluación',
  'Ordenar (1.er intento, /5)', 'Verbos (1.er intento, /5)', 'Total actividades (/10)', 'Id de envío'
];

// Longitud máxima de cada campo (los textos más largos se recortan).
var LIMITES = {
  fecha: 40, tema: 80, titulo: 120, materiales: 1500,
  pasos: 4000, consejo: 400, autoevaluacion: 600, id_envio: 40
};

function doPost(e) {
  var p = (e && e.parameter) || {};

  // --- Validación ---
  var grupo = String(p.grupo || '').trim();
  if (GRUPOS.indexOf(grupo) === -1) return respuesta_({ ok: false, error: 'grupo no válido' });

  // Nombre (app nueva) o, si no viene, número de lista (app antigua) guardado como «nº N».
  var nombre = nombreLimpio_(p.nombre);
  if (!nombre && p.nombre == null && p.numero != null) {
    var numero = parseInt(p.numero, 10);
    if (numero >= 1 && numero <= 30) nombre = 'nº ' + numero;
  }
  if (!nombre) return respuesta_({ ok: false, error: 'falta el nombre' });

  var titulo = texto_(p.titulo, LIMITES.titulo);
  var pasos = texto_(p.pasos, LIMITES.pasos);
  if (!titulo || !pasos) return respuesta_({ ok: false, error: 'faltan el título o los pasos' });

  var idEnvio = texto_(p.id_envio, LIMITES.id_envio).replace(/[^a-z0-9]/gi, '');

  var fila = [
    new Date(),
    texto_(p.fecha, LIMITES.fecha),
    grupo,
    nombre,
    texto_(p.tema, LIMITES.tema),
    titulo,
    texto_(p.materiales, LIMITES.materiales),
    pasos,
    texto_(p.consejo, LIMITES.consejo),
    entero_(p.num_pasos, 0, 50),
    texto_(p.autoevaluacion, LIMITES.autoevaluacion),
    entero_(p.punt_ordenar, 0, 5),
    entero_(p.punt_verbos, 0, 5),
    entero_(p.punt_total, 0, 10),
    idEnvio
  ];

  // --- Escritura con bloqueo (varios envíos a la vez) ---
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (err) {
    return respuesta_({ ok: false, error: 'hay muchos envíos a la vez, vuelve a probar en un momento' });
  }
  try {
    var cache = CacheService.getScriptCache();
    if (idEnvio && cache.get('envio_' + idEnvio)) {
      return respuesta_({ ok: true, repetido: true }); // el mismo envío ya se guardó
    }
    var hoja = pestanaGrupo_(grupo);
    hoja.appendRow(fila);
    // El resumen y el panel se actualizan aquí, pero si fallan el envío ya está guardado y no se pierde.
    try {
      actualizarPanel_(false);
    } catch (errPanel) {
      console.error('No se ha podido actualizar el resumen o el panel: ' + errPanel);
    }
    SpreadsheetApp.flush();
    if (idEnvio) cache.put('envio_' + idEnvio, '1', 21600); // 6 horas
    return respuesta_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// Al abrir la URL en el navegador: comprobación rápida de que la implementación funciona.
function doGet() {
  return respuesta_({ ok: true, mensaje: 'La aplicación web de «Escribimos un texto instructivo» está funcionando.' });
}

// Ejecuta esta función desde el editor: crea las pestañas que falten, cambia la cabecera «Número» por «Nombre»
// en las pestañas que ya existen (sin borrar ni mover ninguna fila de datos), rehace «Resumen» y «Panel»
// y pone el panel el primero.
function prepararHoja() {
  GRUPOS.forEach(function (g) { pestanaGrupo_(g); });
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  actualizarPanel_(true);
  var panel = libro.getSheetByName(PESTANA_PANEL);
  libro.setActiveSheet(panel);
  libro.moveActiveSheet(1);
  Logger.log('Hoja preparada: pestañas «4t A», «4t B» (columna «Nombre»), «Resumen» y «Panel».');
}

// ---------- Auxiliares ----------

function respuesta_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Limpia un texto: quita caracteres de control, recorta la longitud y evita que empiece como fórmula.
function texto_(valor, max) {
  var s = String(valor == null ? '' : valor)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n?/g, '\n')
    .trim();
  if (s.length > max) s = s.slice(0, max - 1) + '…';
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

// Nombre del alumno: sin caracteres de control, cifras ni símbolos; espacios de más fuera; 1-40 caracteres.
// Solo letras (con acentos), espacios, apóstrofo, guion, punto y punto volado (l·l). Nunca empieza como fórmula.
function nombreLimpio_(valor) {
  var s = String(valor == null ? '' : valor)
    .replace(/[^A-Za-zÀ-ÖØ-öø-ɏ\u0300-\u036f '’·.\-]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^[\-.'’·]+/, '')
    .slice(0, MAX_NOMBRE)
    .trim();
  return /[A-Za-zÀ-ÖØ-öø-ɏ]/.test(s) ? s : '';
}

// Clave para comparar nombres: minúsculas, sin acentos y con un solo espacio («  Ána López » → «ana lopez»).
function claveNombre_(nombre) {
  return String(nombre == null ? '' : nombre).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .toLowerCase().replace(/\s+/g, ' ').trim();
}

function entero_(valor, min, max) {
  var n = parseInt(valor, 10);
  if (isNaN(n)) return '';
  return Math.max(min, Math.min(max, n));
}

function pestanaGrupo_(grupo) {
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var hoja = libro.getSheetByName(grupo);
  if (!hoja) {
    hoja = libro.insertSheet(grupo);
    hoja.getRange(1, 1, 1, CABECERAS.length).setValues([CABECERAS])
      .setFontWeight('bold').setBackground(grupo === '4t A' ? '#ffe5e1' : '#d9f5f2');
    hoja.setFrozenRows(1);
    hoja.getRange('A:A').setNumberFormat('dd/mm/yyyy hh:mm');
    hoja.getRange('E:K').setWrap(true).setVerticalAlignment('top');
    hoja.setColumnWidth(COL_NOMBRE, 170);
    hoja.setColumnWidths(5, 5, 260);
    hoja.setColumnWidth(11, 320);
  } else {
    // Pestañas creadas con la versión anterior: solo cambia el texto de la cabecera; los datos no se tocan.
    var cab = hoja.getRange(1, COL_NOMBRE);
    if (String(cab.getValue()).trim() === 'Número') {
      cab.setValue('Nombre');
      hoja.setColumnWidth(COL_NOMBRE, 170);
    }
  }
  return hoja;
}

// Pestaña «Resumen»: una fila por alumno y grupo (envíos, último envío y el título de ese envío), escrita como
// VALORES. Se rehace entera cada vez (es una pestaña calculada: no guarda datos propios). Sustituye a las
// fórmulas por número de lista de la versión anterior.
function escribirResumen_(libro, datos) {
  var r = libro.getSheetByName(PESTANA_RESUMEN);
  if (!r) r = libro.insertSheet(PESTANA_RESUMEN, libro.getSheetByName(PESTANA_PANEL) ? 1 : 0);
  var filas = [['Grupo', 'Nombre', 'Envíos', 'Último envío', 'Título del último envío']];
  GRUPOS.forEach(function (g) {
    datos[g].lista.forEach(function (e) {
      filas.push([g, celda_(e.nombre), datos[g].cuantos[e.clave],
        esFecha_(e.recibido) ? e.recibido : celda_(cadena_(e.recibido)), celda_(e.titulo)]);
    });
  });
  var alto = Math.max(r.getMaxRows(), filas.length, 2);
  if (r.getMaxRows() < alto) r.insertRowsAfter(r.getMaxRows(), alto - r.getMaxRows());
  r.getRange(1, 1, alto, 5).clearContent();
  r.getRange(1, 1, filas.length, 5).setValues(filas);
  r.getRange(1, 1, 1, 5).setFontWeight('bold').setBackground('#ece6ff');
  r.setFrozenRows(1);
  r.getRange(2, 4, alto - 1, 1).setNumberFormat('dd/mm/yyyy hh:mm');
  r.setColumnWidth(2, 180);
  r.setColumnWidth(4, 150);
  r.setColumnWidth(5, 300);
}

// =====================================================================================================
// PANEL: pestaña «Panel» con tarjetas, tablas y gráficos
// Las cifras se calculan aquí y se escriben como VALORES (sin fórmulas), así no dependen del idioma de la hoja.
// La pestaña «Panel» es solo del panel: al regenerarse borra sus gráficos y su contenido, nunca «4t A» ni «4t B».
// =====================================================================================================

var PESTANA_PANEL = 'Panel';
var VERSION_PANEL = '2'; // si cambia el diseño del panel, sube este número y se reconstruye solo
var CRITERIOS = ['Título', 'Materiales', 'Pasos numerados', 'Verbos', 'Conectores', 'Mayúsculas y puntos'];
var TEMAS = ['Una receta', 'Un juego del patio', 'Una manualidad', 'Cómo plantar una semilla', 'Tema libre', 'Sin elegir'];
var COLOR = {
  '4t A': { emoji: '🦊', fuerte: '#e8705f', suave: '#ffe9e5' },
  '4t B': { emoji: '🐼', fuerte: '#2fa596', suave: '#dcf5f1' }
};
var LILA = '#3d2f8f', LILA_SUAVE = '#ece6ff', BORDE = '#c9c3e6';

// Posición de cada parte del panel (filas y columnas fijas: así los gráficos no se rehacen en cada envío).
var PANEL = {
  columnas: 13, filas: 96,
  titulo: 1, sub: 2,
  secGrupos: 4, tarjetas: { '4t A': 5, '4t B': 8 },
  secQuien: 11, quien: { '4t A': 12, '4t B': 13 },
  secUltimos: 15, ultimosCab: 16, ultimos: 17, nUltimos: 10,
  secGraficos: 28, bloques: [29, 46, 63, 80]
};
var TARJETAS = [
  { titulo: 'Alumnos que han enviado', clave: 'alumnos', formato: '0' },
  { titulo: 'Envíos recibidos', clave: 'envios', formato: '0' },
  { titulo: 'Nota media de las actividades', clave: 'notaMedia', formato: '0.0" / 10"' },
  { titulo: 'Pasos por texto (media)', clave: 'pasosMedia', formato: '0.0' },
  { titulo: 'Autoevaluación (media)', clave: 'autoMedia', formato: '0.0" / 6"' }
];

// ---------- Menú ----------

function onOpen() {
  SpreadsheetApp.getUi().createMenu('📊 Texto instructivo')
    .addItem('🔄 Actualizar panel', 'actualizarPanel')
    .addSeparator()
    .addItem('📄 PDF de 4t A', 'pdf4tA')
    .addItem('📄 PDF de 4t B', 'pdf4tB')
    .addSeparator()
    .addItem('ℹ️ Ayuda', 'mostrarAyuda')
    .addToUi();
}

function actualizarPanel() {
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(30000)) {
    SpreadsheetApp.getUi().alert('Ahora mismo se están guardando envíos. Vuelve a probar en unos segundos.');
    return;
  }
  try {
    GRUPOS.forEach(function (g) { pestanaGrupo_(g); });
    actualizarPanel_(true);
  } finally {
    lock.releaseLock();
  }
  libro.setActiveSheet(libro.getSheetByName(PESTANA_PANEL));
  libro.toast('Panel actualizado.', '📊 Texto instructivo', 5);
}

function pdf4tA() { pdfGrupo_('4t A'); }
function pdf4tB() { pdfGrupo_('4t B'); }

function mostrarAyuda() {
  var ui = SpreadsheetApp.getUi();
  ui.alert('Ayuda del panel',
    '• «Panel» se actualiza solo con cada envío. Si has cambiado algo a mano en «4t A» o «4t B», usa ' +
    '«📊 Texto instructivo › 🔄 Actualizar panel».\n\n' +
    '• Las medias, los gráficos y los temas cuentan el ÚLTIMO envío de cada alumno ' +
    '(si un alumno envía dos veces, cuenta el más reciente). «Envíos recibidos» los cuenta todos.\n\n' +
    '• Los nombres se comparan sin distinguir mayúsculas, acentos ni espacios de más: «Ana López» y ' +
    '«ana lopez» son la misma persona. Si alguien escribe el nombre de otra forma (p. ej. con un apellido), ' +
    'cuenta como otra persona: puedes corregirlo a mano en «4t A» o «4t B» y usar «🔄 Actualizar panel».\n\n' +
    '• «nº N» en la columna «Nombre» son envíos de la versión anterior de la app (con número de lista).\n\n' +
    '• «📄 PDF de 4t A / 4t B» crea un informe del grupo: una página de resumen y una ficha por alumno ' +
    '(con el último envío de cada uno). Se guarda en la misma carpeta de Drive que esta hoja.\n\n' +
    '• No escribas en la pestaña «Panel»: se borra y se vuelve a llenar cada vez.',
    ui.ButtonSet.OK);
}

// ---------- Lectura y cálculo ----------

// Lee los envíos de un grupo (una fila por envío). No crea ni cambia nada.
function leerEnvios_(libro, grupo) {
  var hoja = libro.getSheetByName(grupo);
  if (!hoja) return [];
  var ultima = hoja.getLastRow();
  if (ultima < 2) return [];
  var filas = hoja.getRange(2, 1, ultima - 1, CABECERAS.length).getValues();
  return convertirFilas_(filas, grupo);
}

// Convierte las filas de la pestaña en objetos (separado de leerEnvios_ para poder probarlo sin Google).
function convertirFilas_(filas, grupo) {
  var envios = [];
  filas.forEach(function (r, i) {
    var nombre = nombreFila_(r[COL_NOMBRE - 1]);
    if (!nombre) return; // filas vacías o tocadas a mano
    var autoTexto = cadena_(r[10]);
    envios.push({
      fila: i + 2,
      grupo: grupo,
      recibido: r[0],
      tiempo: esFecha_(r[0]) ? r[0].getTime() : 0,
      nombre: nombre,
      clave: claveNombre_(nombre),
      tema: textoCelda_(r[4]),
      titulo: textoCelda_(r[5]),
      materiales: textoCelda_(r[6]),
      pasos: textoCelda_(r[7]),
      consejo: textoCelda_(r[8]),
      nPasos: num_(r[9]),
      autoTexto: autoTexto,
      auto: parsearAuto_(autoTexto),
      ordenar: num_(r[11]),
      verbos: num_(r[12]),
      total: num_(r[13])
    });
  });
  return envios;
}

function cadena_(v) { return v == null ? '' : String(v).trim(); }

function esFecha_(v) { return Object.prototype.toString.call(v) === '[object Date]' && !isNaN(v.getTime()); }

// Columna «Nombre»: un nombre, o un número de lista de la versión anterior (número 1-30 → «nº N»).
function nombreFila_(v) {
  if (typeof v === 'number') return (v >= 1 && v <= 30 && v === Math.floor(v)) ? 'nº ' + v : '';
  var s = textoCelda_(v).replace(/\s+/g, ' ');
  if (/^\d+$/.test(s)) { var n = parseInt(s, 10); return n >= 1 && n <= 30 ? 'nº ' + n : ''; }
  return s;
}

// Orden alfabético de nombres (sin distinguir mayúsculas ni acentos); los «nº N» antiguos, al final y por número.
function compararNombres_(a, b) {
  var na = /^nº (\d+)$/.exec(a.nombre), nb = /^nº (\d+)$/.exec(b.nombre);
  if (na || nb) {
    if (na && nb) return parseInt(na[1], 10) - parseInt(nb[1], 10);
    return na ? 1 : -1;
  }
  return a.clave < b.clave ? -1 : a.clave > b.clave ? 1 : 0;
}

// Los textos que empiezan por = + - @ se guardan con «'» delante; si la hoja lo devuelve, se quita.
function textoCelda_(v) { return cadena_(v).replace(/^'/, ''); }

function num_(v) {
  if (typeof v === 'number') return isFinite(v) ? v : null;
  var s = cadena_(v).replace(',', '.');
  if (s === '' || isNaN(Number(s))) return null;
  return Number(s);
}

// «4/6 · Título: sí (app: sí); Materiales: no (app: sí); …» → { total: 4, items: [{ alumno: true, app: true }, …] }
function parsearAuto_(texto) {
  var m = /^(\d+)\s*\/\s*6/.exec(texto || '');
  var items = CRITERIOS.map(function (nombre) {
    var r = new RegExp(nombre + ':\\s*(sí|no)\\s*\\(app:\\s*(sí|no)\\)').exec(texto || '');
    return r ? { alumno: r[1] === 'sí', app: r[2] === 'sí' } : { alumno: null, app: null };
  });
  return { total: m ? Math.min(6, parseInt(m[1], 10)) : null, items: items };
}

function categoriaTema_(tema) {
  if (/^Tema libre/.test(tema)) return 'Tema libre';
  return TEMAS.indexOf(tema) >= 0 ? tema : 'Sin elegir';
}

function media_(lista) {
  if (!lista.length) return null;
  var suma = lista.reduce(function (a, b) { return a + b; }, 0);
  return Math.round(suma / lista.length * 10) / 10;
}

function porcentaje_(si, total) {
  return total ? Math.round(si / total * 100) : null;
}

// Cifras de un grupo. Las medias, la distribución, la autoevaluación y los temas usan el último envío de cada alumno
// (se agrupa por nombre sin distinguir mayúsculas, acentos ni espacios sobrantes).
function analizarGrupo_(envios) {
  var ultimos = {}, cuantos = {};
  envios.forEach(function (e) {
    cuantos[e.clave] = (cuantos[e.clave] || 0) + 1;
    var u = ultimos[e.clave];
    if (!u || e.tiempo > u.tiempo || (e.tiempo === u.tiempo && e.fila > u.fila)) ultimos[e.clave] = e;
  });
  // Nombre que se muestra: la primera forma que se escribió con mayúscula inicial («Ana López» mejor que
  // «ana lopez»); si no hay ninguna, la del último envío.
  var visible = {};
  envios.slice().sort(function (a, b) { return (a.tiempo - b.tiempo) || (a.fila - b.fila); }).forEach(function (e) {
    if (!visible[e.clave] && /^[A-ZÀ-ÖØ-Þ]/.test(e.nombre)) visible[e.clave] = e.nombre;
  });
  Object.keys(ultimos).forEach(function (k) {
    if (visible[k] && visible[k] !== ultimos[k].nombre) {
      ultimos[k] = Object.assign({}, ultimos[k], { nombre: visible[k] });
    }
  });
  var lista = Object.keys(ultimos).map(function (k) { return ultimos[k]; }).sort(compararNombres_);
  var notas = lista.map(function (e) { return e.total; }).filter(function (x) { return x !== null; });
  var pasos = lista.map(function (e) { return e.nPasos; }).filter(function (x) { return x !== null; });
  var autos = lista.map(function (e) { return e.auto; }).filter(function (a) { return a.total !== null; });

  var distribucion = [];
  for (var k = 0; k <= 10; k++) distribucion.push(0);
  notas.forEach(function (x) { distribucion[Math.max(0, Math.min(10, Math.round(x)))]++; });

  var criterios = CRITERIOS.map(function (nombre, i) {
    var conDato = autos.filter(function (a) { return a.items[i].alumno !== null; });
    return {
      nombre: nombre,
      alumno: porcentaje_(conDato.filter(function (a) { return a.items[i].alumno; }).length, conDato.length),
      app: porcentaje_(conDato.filter(function (a) { return a.items[i].app; }).length, conDato.length)
    };
  });

  var temas = {};
  TEMAS.forEach(function (t) { temas[t] = 0; });
  lista.forEach(function (e) { temas[categoriaTema_(e.tema)]++; });

  return {
    todos: envios,
    envios: envios.length,
    alumnos: lista.length,
    ultimos: ultimos,
    cuantos: cuantos,
    lista: lista,
    repetidos: lista.filter(function (e) { return cuantos[e.clave] > 1; }).length,
    notaMedia: media_(notas),
    pasosMedia: media_(pasos),
    autoMedia: media_(autos.map(function (a) { return a.total; })),
    distribucion: distribucion,
    sinNota: lista.length - notas.length,
    criterios: criterios,
    temas: temas
  };
}

// Los temas ordenados del más elegido al menos (empate: orden de la app).
function temasOrdenados_(datos) {
  return TEMAS.slice().sort(function (a, b) {
    var ta = GRUPOS.reduce(function (s, g) { return s + datos[g].temas[a]; }, 0);
    var tb = GRUPOS.reduce(function (s, g) { return s + datos[g].temas[b]; }, 0);
    return (tb - ta) || (TEMAS.indexOf(a) - TEMAS.indexOf(b));
  });
}

// Lista de quién ha enviado (por orden alfabético), con «(×2)» si ha enviado más de una vez.
function textoQuien_(d) {
  if (d.alumnos === 0) return 'Todavía no ha enviado nadie.';
  return d.alumnos + ': ' + d.lista.map(function (e) {
    var veces = d.cuantos[e.clave];
    return e.nombre + (veces > 1 ? ' (×' + veces + ')' : '');
  }).join(', ');
}

function fechaCorta_(v, zona) {
  return esFecha_(v) ? Utilities.formatDate(v, zona, 'dd/MM/yyyy HH:mm') : cadena_(v);
}

function colorNota_(n) {
  if (n === null || n === '' || n === undefined) return null;
  if (n < 5) return '#fde0dc';
  if (n < 8) return '#fff2cc';
  return '#d9f2e3';
}

// ---------- Construcción y escritura del panel ----------

// completo = true: borra y rehace formato y gráficos. false: solo escribe las cifras (rápido, para doPost).
function actualizarPanel_(completo) {
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var props = PropertiesService.getScriptProperties();
  var hoja = libro.getSheetByName(PESTANA_PANEL);
  if (!hoja) {
    hoja = libro.insertSheet(PESTANA_PANEL, 0);
    completo = true;
  }
  if (props.getProperty('versionPanel') !== VERSION_PANEL || hoja.getCharts().length !== 4 ||
      hoja.getMaxRows() < PANEL.filas) {
    completo = true;
  }
  var datos = {};
  GRUPOS.forEach(function (g) { datos[g] = analizarGrupo_(leerEnvios_(libro, g)); });
  escribirResumen_(libro, datos);
  if (completo) construirPanel_(hoja);
  escribirPanel_(hoja, datos, libro.getSpreadsheetTimeZone());
  if (completo) props.setProperty('versionPanel', VERSION_PANEL);
  return datos;
}

function seccion_(hoja, fila) {
  hoja.getRange(fila, 2, 1, PANEL.columnas - 1).merge()
    .setFontSize(14).setFontWeight('bold').setFontColor(LILA)
    .setBorder(null, null, true, null, null, null, '#8e7cc3', SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
  hoja.setRowHeight(fila, 34);
}

function tablaFormato_(hoja, fila, col, filas, cols) {
  hoja.getRange(fila, col, filas, cols)
    .setBorder(true, true, true, true, true, true, BORDE, SpreadsheetApp.BorderStyle.SOLID);
  hoja.getRange(fila, col, 1, cols).setFontWeight('bold').setBackground(LILA_SUAVE).setWrap(true);
  if (cols > 1) hoja.getRange(fila, col + 1, filas, cols - 1).setHorizontalAlignment('center');
}

function nota_(hoja, fila) {
  hoja.getRange(fila, 2, 3, 3).merge().setWrap(true).setFontStyle('italic').setFontColor('#666666')
    .setFontSize(9).setVerticalAlignment('top');
}

// Formato, tamaños y gráficos. Solo toca la pestaña «Panel».
function construirPanel_(hoja) {
  hoja.getCharts().forEach(function (g) { hoja.removeChart(g); });
  if (hoja.getMaxRows() < PANEL.filas) hoja.insertRowsAfter(hoja.getMaxRows(), PANEL.filas - hoja.getMaxRows());
  if (hoja.getMaxColumns() < PANEL.columnas) {
    hoja.insertColumnsAfter(hoja.getMaxColumns(), PANEL.columnas - hoja.getMaxColumns());
  }
  var todo = hoja.getRange(1, 1, hoja.getMaxRows(), hoja.getMaxColumns());
  todo.breakApart();
  todo.clear();
  hoja.clearConditionalFormatRules();
  hoja.setFrozenRows(0);
  hoja.setHiddenGridlines(true);
  hoja.setTabColor('#8e7cc3');
  todo.setFontFamily('Arial').setFontSize(11).setFontColor('#333333').setVerticalAlignment('middle');
  hoja.setColumnWidth(1, 20);
  hoja.setColumnWidth(2, 170);
  hoja.setColumnWidths(3, PANEL.columnas - 2, 95);
  hoja.setRowHeights(1, PANEL.filas, 22);

  // Título y fecha
  hoja.getRange(PANEL.titulo, 2, 1, PANEL.columnas - 1).merge()
    .setFontSize(20).setFontWeight('bold').setFontColor(LILA).setBackground(LILA_SUAVE);
  hoja.setRowHeight(PANEL.titulo, 50);
  hoja.getRange(PANEL.sub, 2, 1, PANEL.columnas - 1).merge().setFontStyle('italic').setFontColor('#666666');
  [3, 7, 10].forEach(function (f) { hoja.setRowHeight(f, 10); });

  [PANEL.secGrupos, PANEL.secQuien, PANEL.secUltimos, PANEL.secGraficos].forEach(function (f) { seccion_(hoja, f); });

  // Tarjetas: el grupo en la columna B y cinco tarjetas de dos columnas (C a L)
  GRUPOS.forEach(function (g) {
    var f = PANEL.tarjetas[g], c = COLOR[g];
    hoja.getRange(f, 2, 2, 1).merge().setFontSize(18).setFontWeight('bold').setFontColor('#ffffff')
      .setBackground(c.fuerte).setHorizontalAlignment('center');
    TARJETAS.forEach(function (t, i) {
      var col = 3 + 2 * i;
      hoja.getRange(f, col, 1, 2).merge().setFontSize(9).setFontColor('#555555').setBackground(c.suave)
        .setHorizontalAlignment('center').setVerticalAlignment('bottom');
      hoja.getRange(f + 1, col, 1, 2).merge().setFontSize(20).setFontWeight('bold').setFontColor(LILA)
        .setBackground(c.suave).setHorizontalAlignment('center').setVerticalAlignment('top')
        .setNumberFormat(t.formato);
      hoja.getRange(f, col, 2, 2).setBorder(true, true, true, true, false, false, '#ffffff',
        SpreadsheetApp.BorderStyle.SOLID_THICK);
    });
    hoja.setRowHeight(f, 26);
    hoja.setRowHeight(f + 1, 42);
  });

  // Quién ha enviado
  GRUPOS.forEach(function (g) {
    var f = PANEL.quien[g];
    hoja.getRange(f, 2).setFontWeight('bold').setFontColor('#ffffff').setBackground(COLOR[g].fuerte)
      .setHorizontalAlignment('center');
    hoja.getRange(f, 3, 1, PANEL.columnas - 2).merge().setWrap(true).setBackground(COLOR[g].suave)
      .setFontSize(10);
    hoja.getRange(f, 2, 1, PANEL.columnas - 1).setBorder(true, true, true, true, null, null, '#ffffff',
      SpreadsheetApp.BorderStyle.SOLID_THICK);
    hoja.setRowHeight(f, 78);
  });

  // Últimos envíos: Recibido (B) | Grupo (C) | Nombre (D:E) | Título (F:J) | Nota (K) | Autoevaluación (L:M)
  for (var i = 0; i <= PANEL.nUltimos; i++) {
    var f = PANEL.ultimosCab + i;
    hoja.getRange(f, 4, 1, 2).merge();
    hoja.getRange(f, 6, 1, 5).merge();
    hoja.getRange(f, 12, 1, 2).merge();
    if (i > 0) hoja.getRange(f, 2, 1, PANEL.columnas - 1).setBackground(i % 2 ? '#ffffff' : '#faf9ff');
  }
  tablaFormato_(hoja, PANEL.ultimosCab, 2, PANEL.nUltimos + 1, PANEL.columnas - 1);
  hoja.getRange(PANEL.ultimosCab, 4, PANEL.nUltimos + 1, 3).setHorizontalAlignment('left');
  hoja.getRange(PANEL.ultimos, 11, PANEL.nUltimos, 1).setFontWeight('bold').setNumberFormat('0');

  // Tablas de los gráficos (columnas B a D) y gráficos (desde la columna F)
  var b = PANEL.bloques;
  tablaFormato_(hoja, b[0], 2, 3, 3);
  nota_(hoja, b[0] + 4);
  tablaFormato_(hoja, b[1], 2, 12, 3);
  hoja.getRange(b[1] + 13, 2, 1, 3).setFontStyle('italic').setFontColor('#666666').setFontSize(9);
  hoja.getRange(b[1] + 13, 3, 1, 2).setHorizontalAlignment('center');
  tablaFormato_(hoja, b[2], 2, 7, 3);
  hoja.getRange(b[2] + 1, 3, 6, 2).setNumberFormat('0"%"');
  nota_(hoja, b[2] + 8);
  tablaFormato_(hoja, b[3], 2, 7, 3);

  var colores = [COLOR['4t A'].fuerte, COLOR['4t B'].fuerte];
  var defs = [
    { fila: b[0], filas: 3, tipo: Charts.ChartType.COLUMN, titulo: 'Envíos por grupo', colores: ['#8e7cc3', '#f6b26b'] },
    { fila: b[1], filas: 12, tipo: Charts.ChartType.COLUMN,
      titulo: 'Notas de las actividades (/10): nº de alumnos', colores: colores },
    { fila: b[2], filas: 7, tipo: Charts.ChartType.BAR, max: 100,
      titulo: 'Autoevaluación: % de alumnos que dicen que lo cumplen', colores: colores },
    { fila: b[3], filas: 7, tipo: Charts.ChartType.BAR, apilado: true,
      titulo: 'Temas más elegidos (nº de alumnos)', colores: colores }
  ];
  defs.forEach(function (d) {
    var eje = d.tipo === Charts.ChartType.BAR ? 'hAxis' : 'vAxis';
    var g = hoja.newChart()
      .setChartType(d.tipo)
      .addRange(hoja.getRange(d.fila, 2, d.filas, 3))
      .setNumHeaders(1)
      .setPosition(d.fila, 6, 0, 0)
      .setOption('title', d.titulo)
      .setOption('titleTextStyle', { fontSize: 14, bold: true, color: LILA })
      .setOption('legend', { position: 'top' })
      .setOption('colors', d.colores)
      .setOption('backgroundColor', '#ffffff')
      .setOption('width', 740)
      .setOption('height', 330)
      .setOption(eje + '.viewWindow.min', 0);
    if (d.max) g.setOption(eje + '.viewWindow.max', d.max);
    if (d.apilado) g.setOption('isStacked', true);
    hoja.insertChart(g.build());
  });
}

// Celda de texto: con «'» delante para que la hoja no la convierta en fecha, número ni fórmula.
function celda_(x) {
  if (x === null || x === undefined) return '';
  if (typeof x === 'number' || esFecha_(x)) return x;
  var s = String(x);
  return s === '' ? '' : "'" + s;
}

// Escribe todas las cifras de una vez (un solo setValues) y colorea las notas.
function escribirPanel_(hoja, datos, zona) {
  var m = matrizPanel_(datos, zona, new Date());
  hoja.getRange(1, 1, PANEL.filas, PANEL.columnas).setValues(m.valores);
  hoja.getRange(PANEL.ultimos, 11, PANEL.nUltimos, 1).setBackgrounds(m.fondosNota);
}

// Calcula la matriz de valores del panel (sin tocar la hoja: se puede probar fuera de Google).
function matrizPanel_(datos, zona, ahora) {
  var v = [];
  for (var r = 0; r < PANEL.filas; r++) {
    var fila = [];
    for (var c = 0; c < PANEL.columnas; c++) fila.push('');
    v.push(fila);
  }
  function pon(f, c, x) { v[f - 1][c - 1] = celda_(x); }
  function o_(x) { return x === null ? '—' : x; }

  pon(PANEL.titulo, 2, '📊 Panel del texto instructivo · 4t A y 4t B');
  pon(PANEL.sub, 2, 'Actualizado: ' + fechaCorta_(ahora, zona) +
    ' · Las medias, los gráficos y los temas cuentan el último envío de cada alumno.');
  pon(PANEL.secGrupos, 2, '👥 Resumen por grupo');
  pon(PANEL.secQuien, 2, '🙋 Quién ha enviado (por orden alfabético; ×2 = ha enviado dos veces)');
  pon(PANEL.secUltimos, 2, '🕒 Últimos envíos (los ' + PANEL.nUltimos + ' más recientes)');
  pon(PANEL.secGraficos, 2, '📈 Gráficos');

  GRUPOS.forEach(function (g) {
    var d = datos[g], f = PANEL.tarjetas[g];
    pon(f, 2, COLOR[g].emoji + ' ' + g);
    TARJETAS.forEach(function (t, i) {
      pon(f, 3 + 2 * i, t.titulo);
      pon(f + 1, 3 + 2 * i, o_(d[t.clave]));
    });
    pon(PANEL.quien[g], 2, COLOR[g].emoji + ' ' + g);
    pon(PANEL.quien[g], 3, textoQuien_(d));
  });

  // Últimos envíos de los dos grupos juntos
  var cab = PANEL.ultimosCab;
  pon(cab, 2, 'Recibido'); pon(cab, 3, 'Grupo'); pon(cab, 4, 'Nombre'); pon(cab, 6, 'Título');
  pon(cab, 11, 'Nota /10'); pon(cab, 12, 'Autoevaluación');
  var todos = [];
  GRUPOS.forEach(function (g) { todos = todos.concat(datos[g].todos); });
  todos.sort(function (a, b) { return (b.tiempo - a.tiempo) || (b.fila - a.fila); });
  var fondosNota = [];
  for (var i = 0; i < PANEL.nUltimos; i++) {
    var e = todos[i], f2 = PANEL.ultimos + i;
    var base = (i + 1) % 2 ? '#ffffff' : '#faf9ff';
    if (!e) {
      if (i === 0) pon(f2, 6, 'Todavía no hay envíos.');
      fondosNota.push([base]);
      continue;
    }
    pon(f2, 2, fechaCorta_(e.recibido, zona));
    pon(f2, 3, e.grupo);
    pon(f2, 4, e.nombre);
    pon(f2, 6, e.titulo || '(sin título)');
    pon(f2, 11, e.total);
    pon(f2, 12, e.auto.total === null ? '' : e.auto.total + '/6');
    fondosNota.push([colorNota_(e.total) || base]);
  }

  // Bloque 1: envíos por grupo
  var b = PANEL.bloques;
  pon(b[0], 2, 'Grupo'); pon(b[0], 3, 'Han enviado'); pon(b[0], 4, 'Envíos');
  GRUPOS.forEach(function (g, k) {
    pon(b[0] + 1 + k, 2, g); pon(b[0] + 1 + k, 3, datos[g].alumnos); pon(b[0] + 1 + k, 4, datos[g].envios);
  });
  pon(b[0] + 4, 2, '«Han enviado»: alumnos distintos. «Envíos»: todos los textos recibidos ' +
    '(un alumno puede enviar más de uno).');

  // Bloque 2: distribución de notas
  pon(b[1], 2, 'Nota (/10)'); pon(b[1], 3, '4t A'); pon(b[1], 4, '4t B');
  for (var n = 0; n <= 10; n++) {
    pon(b[1] + 1 + n, 2, String(n));
    GRUPOS.forEach(function (g, k) { pon(b[1] + 1 + n, 3 + k, datos[g].distribucion[n]); });
  }
  pon(b[1] + 13, 2, 'Sin nota (no hicieron las actividades)');
  GRUPOS.forEach(function (g, k) { pon(b[1] + 13, 3 + k, datos[g].sinNota); });

  // Bloque 3: autoevaluación (lo que marca el alumno)
  pon(b[2], 2, 'Punto de la autoevaluación'); pon(b[2], 3, '4t A'); pon(b[2], 4, '4t B');
  CRITERIOS.forEach(function (nombre, j) {
    pon(b[2] + 1 + j, 2, nombre);
    GRUPOS.forEach(function (g, k) { pon(b[2] + 1 + j, 3 + k, datos[g].criterios[j].alumno); });
  });
  pon(b[2] + 8, 2, 'Lo que marca cada alumno en el último envío. En el PDF del grupo verás también ' +
    'lo que detecta la app.');

  // Bloque 4: temas
  pon(b[3], 2, 'Tema'); pon(b[3], 3, '4t A'); pon(b[3], 4, '4t B');
  temasOrdenados_(datos).forEach(function (t, j) {
    pon(b[3] + 1 + j, 2, t);
    GRUPOS.forEach(function (g, k) { pon(b[3] + 1 + j, 3 + k, datos[g].temas[t]); });
  });

  return { valores: v, fondosNota: fondosNota };
}

// =====================================================================================================
// PDF POR GRUPO: un documento temporal de Google (A4 vertical) que se exporta a PDF y luego se tira a la papelera.
// Se usa un documento (y no una pestaña) porque permite saltos de página reales entre fichas.
// =====================================================================================================

function pdfGrupo_(grupo) {
  var ui = SpreadsheetApp.getUi();
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  libro.toast('Preparando el PDF de ' + grupo + '… (unos segundos)', '📄 Texto instructivo', 30);
  var zona = libro.getSpreadsheetTimeZone();
  var d = analizarGrupo_(leerEnvios_(libro, grupo));
  var nombre = 'Informe ' + grupo + ' — ' + Utilities.formatDate(new Date(), zona, 'yyyy-MM-dd');
  var carpeta = carpetaDeLaHoja_(libro);

  var doc = DocumentApp.create(nombre + ' (temporal)');
  var idDoc = doc.getId();
  var archivo;
  try {
    rellenarInforme_(doc, grupo, d, zona);
    doc.saveAndClose();
    var pdf = DriveApp.getFileById(idDoc).getAs('application/pdf');
    pdf.setName(nombreLibre_(carpeta, nombre, '.pdf'));
    archivo = carpeta.createFile(pdf);
  } finally {
    try { DriveApp.getFileById(idDoc).setTrashed(true); } catch (e) { console.error('Temporal: ' + e); }
  }

  var id = archivo.getId();
  var html = HtmlService.createHtmlOutput(
    '<div style="font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:#333">' +
    '<p>✅ PDF guardado en la misma carpeta de Drive que la hoja:<br><b>' + escaparHtml_(archivo.getName()) + '</b></p>' +
    '<p><a href="https://drive.google.com/file/d/' + id + '/view" target="_blank" rel="noopener">📄 Abrir el PDF</a>' +
    ' &nbsp;·&nbsp; <a href="https://drive.google.com/uc?export=download&id=' + id + '" target="_blank" ' +
    'rel="noopener">⬇️ Descargarlo</a></p></div>').setWidth(460).setHeight(170);
  ui.showModalDialog(html, 'PDF de ' + grupo);
}

function carpetaDeLaHoja_(libro) {
  var padres = DriveApp.getFileById(libro.getId()).getParents();
  return padres.hasNext() ? padres.next() : DriveApp.getRootFolder();
}

// Si ya hay un PDF con el mismo nombre (otro informe del mismo día), añade (2), (3)…
function nombreLibre_(carpeta, base, ext) {
  var nombre = base + ext, k = 2;
  while (carpeta.getFilesByName(nombre).hasNext() && k < 50) nombre = base + ' (' + (k++) + ')' + ext;
  return nombre;
}

function escaparHtml_(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function valorOGuion_(x, sufijo) {
  return x === null ? '—' : String(x).replace('.', ',') + (sufijo || '');
}

// Tabla del documento con la primera fila (o la primera columna) destacada.
function tablaDoc_(body, filas, opciones) {
  opciones = opciones || {};
  var t = body.appendTable(filas);
  t.setBorderColor(BORDE);
  var estilo = {};
  estilo[DocumentApp.Attribute.FONT_SIZE] = opciones.letra || 10;
  estilo[DocumentApp.Attribute.FONT_FAMILY] = 'Arial';
  t.setAttributes(estilo);
  for (var r = 0; r < t.getNumRows(); r++) {
    var fila = t.getRow(r);
    for (var c = 0; c < fila.getNumCells(); c++) {
      var celda = fila.getCell(c);
      celda.setPaddingTop(3).setPaddingBottom(3);
      if ((opciones.cabecera !== false && r === 0) || (opciones.primeraColumna && c === 0)) {
        celda.setBackgroundColor(LILA_SUAVE);
        celda.editAsText().setBold(true);
      }
    }
  }
  if (opciones.anchoPrimera) t.setColumnWidth(0, opciones.anchoPrimera);
  return t;
}

function titulo_(body, texto, nivel) {
  return body.appendParagraph(texto).setHeading(nivel || DocumentApp.ParagraphHeading.HEADING2);
}

function rellenarInforme_(doc, grupo, d, zona) {
  var H = DocumentApp.ParagraphHeading;
  var body = doc.getBody();
  body.setPageWidth(595.28).setPageHeight(841.89) // A4 vertical, en puntos
    .setMarginTop(48).setMarginBottom(48).setMarginLeft(54).setMarginRight(54);
  var base = {};
  base[DocumentApp.Attribute.FONT_FAMILY] = 'Arial';
  base[DocumentApp.Attribute.FONT_SIZE] = 11;
  body.setAttributes(base);

  // --- Página de resumen ---
  // Paragraph.setText() no devuelve el párrafo: no se puede encadenar (por eso daba «null … setHeading»).
  var portada = body.getParagraphs()[0];
  portada.setText('Texto instructivo · Informe de ' + grupo);
  portada.setHeading(H.TITLE);
  body.appendParagraph('Generado el ' + Utilities.formatDate(new Date(), zona, 'dd/MM/yyyy HH:mm') +
    '. Documento privado: contiene los nombres del alumnado. Las medias cuentan el último envío de cada alumno.')
    .editAsText().setItalic(true).setFontSize(9);

  titulo_(body, 'Resumen del grupo');
  tablaDoc_(body, [
    ['Alumnos que han enviado', String(d.alumnos)],
    ['Envíos recibidos', String(d.envios)],
    ['Nota media de las actividades', valorOGuion_(d.notaMedia, ' / 10')],
    ['Pasos por texto (media)', valorOGuion_(d.pasosMedia)],
    ['Autoevaluación (media)', valorOGuion_(d.autoMedia, ' / 6')],
    ['Han enviado más de una vez', String(d.repetidos)]
  ], { cabecera: false, primeraColumna: true, anchoPrimera: 190 });

  if (!d.alumnos) {
    body.appendParagraph('Todavía no hay envíos de este grupo.');
    return;
  }

  titulo_(body, 'Quién ha enviado');
  body.appendParagraph(textoQuien_(d));

  titulo_(body, 'Autoevaluación (% de alumnos)');
  var filasAuto = [['Punto', 'Lo marca el alumno', 'Lo detecta la app']];
  d.criterios.forEach(function (c) {
    filasAuto.push([c.nombre, valorOGuion_(c.alumno, ' %'), valorOGuion_(c.app, ' %')]);
  });
  tablaDoc_(body, filasAuto, { anchoPrimera: 190 });

  titulo_(body, 'Notas de las actividades (/10): nº de alumnos');
  var cabNotas = ['Nota'], filaNotas = ['Alumnos'];
  for (var n = 0; n <= 10; n++) { cabNotas.push(String(n)); filaNotas.push(String(d.distribucion[n])); }
  cabNotas.push('Sin nota'); filaNotas.push(String(d.sinNota));
  tablaDoc_(body, [cabNotas, filaNotas], { letra: 9 });

  titulo_(body, 'Temas elegidos');
  var filasTemas = [['Tema', 'Alumnos']];
  TEMAS.forEach(function (t) { if (d.temas[t]) filasTemas.push([t, String(d.temas[t])]); });
  tablaDoc_(body, filasTemas, { anchoPrimera: 260 });

  // --- Una ficha por alumno, cada una en una página ---
  d.lista.forEach(function (e) {
    body.appendPageBreak();
    titulo_(body, grupo + ' · ' + e.nombre, H.HEADING1);
    var veces = d.cuantos[e.clave];
    body.appendParagraph('Último envío: ' + fechaCorta_(e.recibido, zona) +
      (veces > 1 ? ' · Ha enviado ' + veces + ' veces; se muestra el último.' : ''))
      .editAsText().setItalic(true).setFontSize(9);

    var auto = e.auto.total === null ? (e.autoTexto || '—') :
      e.auto.total + ' de 6\n' + CRITERIOS.map(function (nombre, i) {
        var it = e.auto.items[i];
        if (it.alumno === null) return nombre + ': —';
        return nombre + ': ' + (it.alumno ? 'sí' : 'no') + ' (la app: ' + (it.app ? 'sí' : 'no') + ')';
      }).join('\n');
    var notas = 'Ordenar los pasos: ' + valorOGuion_(e.ordenar, ' / 5') +
      '\nCazar verbos: ' + valorOGuion_(e.verbos, ' / 5') +
      '\nTotal: ' + valorOGuion_(e.total, ' / 10');

    tablaDoc_(body, [
      ['Tema', e.tema || '—'],
      ['Título', e.titulo || '—'],
      ['Materiales', e.materiales || '—'],
      ['Pasos', e.pasos || '—'],
      ['Consejo final', e.consejo || '—'],
      ['Nº de pasos', valorOGuion_(e.nPasos)],
      ['Autoevaluación', auto],
      ['Actividades (1.er intento)', notas]
    ], { cabecera: false, primeraColumna: true, anchoPrimera: 130 });
  });
}
