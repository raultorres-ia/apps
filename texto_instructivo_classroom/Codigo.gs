/**
 * Escribimos un texto instructivo — receptor de envíos (Google Apps Script)
 * © 2026 Raül Torres Cobos · Código AGPL v3
 *
 * Pega este archivo en Extensiones > Apps Script de una hoja de cálculo de Google.
 * No hace falta poner ningún ID: trabaja con la hoja a la que está vinculado.
 * Cada envío se guarda en la pestaña de su grupo («4t A» o «4t B»).
 * La pestaña «Resumen» cuenta los envíos de cada número de lista y muestra el último.
 * No se recoge ningún nombre: el alumnado se identifica solo con el grupo y el número de lista.
 */

var GRUPOS = ['4t A', '4t B'];
var PESTANA_RESUMEN = 'Resumen';
var CABECERAS = [
  'Recibido', 'Fecha del alumno', 'Grupo', 'Número', 'Tema', 'Título',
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

  var numero = parseInt(p.numero, 10);
  if (!(numero >= 1 && numero <= 30)) return respuesta_({ ok: false, error: 'número de lista no válido' });

  var titulo = texto_(p.titulo, LIMITES.titulo);
  var pasos = texto_(p.pasos, LIMITES.pasos);
  if (!titulo || !pasos) return respuesta_({ ok: false, error: 'faltan el título o los pasos' });

  var idEnvio = texto_(p.id_envio, LIMITES.id_envio).replace(/[^a-z0-9]/gi, '');

  var fila = [
    new Date(),
    texto_(p.fecha, LIMITES.fecha),
    grupo,
    numero,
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
    asegurarResumen_();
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

// Puedes ejecutar esta función una vez desde el editor para crear las pestañas antes del primer envío.
function prepararHoja() {
  GRUPOS.forEach(function (g) { pestanaGrupo_(g); });
  asegurarResumen_();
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
    hoja.setColumnWidths(5, 5, 260);
    hoja.setColumnWidth(11, 320);
  }
  return hoja;
}

// Crea la pestaña «Resumen» (si no existe) con fórmulas: envíos por número de lista y último envío.
function asegurarResumen_() {
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  if (libro.getSheetByName(PESTANA_RESUMEN)) return;
  GRUPOS.forEach(function (g) { pestanaGrupo_(g); });
  var r = libro.insertSheet(PESTANA_RESUMEN, 0);
  r.getRange(1, 1, 1, 5).setValues([['Grupo', 'Número', 'Envíos', 'Último envío', 'Título del último envío']])
    .setFontWeight('bold').setBackground('#ece6ff');
  r.setFrozenRows(1);

  // Las fórmulas se escriben con los separadores del idioma de la hoja: en español (y en los idiomas con coma
  // decimal) los argumentos van con «;» y las columnas de una matriz con «\». Con «,» darían «#ERROR!».
  var coma = /^(en|ja|zh|ko|th|he|iw|hi|ms|fil|tl|ga|cy|sw)/.test(libro.getSpreadsheetLocale() || 'es');
  var s = coma ? ',' : ';', col = coma ? ',' : '\\';
  var filas = [];
  GRUPOS.forEach(function (g) {
    var q = "'" + g + "'!";
    for (var n = 1; n <= 30; n++) {
      var fila = filas.length + 2;
      filas.push([
        g,
        n,
        '=COUNTIF(' + q + 'D2:D' + s + 'B' + fila + ')',
        '=IF(C' + fila + '=0' + s + '""' + s + 'MAXIFS(' + q + 'A2:A' + s + q + 'D2:D' + s + 'B' + fila + '))',
        '=IFERROR(INDEX(SORT(FILTER({' + q + 'A2:A' + col + q + 'F2:F}' + s + q + 'D2:D=B' + fila + ')' + s + '1' + s + '0)' +
          s + '1' + s + '2)' + s + '"")'
      ]);
    }
  });
  r.getRange(2, 1, filas.length, 5).setValues(filas);
  r.getRange(2, 4, filas.length, 1).setNumberFormat('dd/mm/yyyy hh:mm');
  r.setColumnWidth(4, 150);
  r.setColumnWidth(5, 300);
}
