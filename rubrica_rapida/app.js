/* Rúbrica ràpida — lògica de l'aplicació (UTF-8)
 * © 2026 Raül Torres Cobos · Codi AGPL v3 · Continguts CC BY-SA 4.0
 * Tot es desa només a localStorage (clau rubricaRapida.v1). Els noms d'alumnes no es desen mai.
 */
'use strict';
(function () {
  var CLAU = 'rubricaRapida.v1';
  var CLAU_PREF = 'rubricaRapida.pref';
  var MAX_NIVELLS = 6;
  var MIN_NIVELLS = 2;

  function nivellsPerDefecte() {
    return [
      { nom: 'Excel·lent', valor: 10 },
      { nom: 'Notable', valor: 8 },
      { nom: 'Assolit', valor: 6 },
      { nom: 'En procés', valor: 3 }
    ];
  }

  /* ---------- Plantilles inicials ---------- */
  var PLANTILLES = [
    {
      clau: 'escrita', icona: '✍️', color: '#2463b0',
      titol: 'Expressió escrita',
      descripcio: 'Textos escrits (narratius, descriptius, explicatius…).',
      criteris: [
        ['Adequació i propòsit', 1, [
          'El text s\'ajusta perfectament a la tasca, al destinatari i al tipus de text.',
          'El text s\'ajusta a la tasca i al tipus de text, amb algun petit desajust.',
          'El text respon a la tasca, però de vegades s\'allunya del propòsit o del tipus de text.',
          'El text no respon a la tasca o no segueix el tipus de text demanat.']],
        ['Coherència i organització', 1, [
          'Les idees estan ben ordenades en paràgrafs, amb introducció, desenvolupament i final clars.',
          'Les idees segueixen un ordre lògic i hi ha paràgrafs, tot i que alguna part és poc clara.',
          'Hi ha un cert ordre, però costa seguir el fil o falten parts del text.',
          'Les idees apareixen desordenades i no s\'entén l\'estructura del text.']],
        ['Cohesió i connectors', 1, [
          'Fa servir connectors variats i adequats, i evita repeticions amb sinònims i pronoms.',
          'Fa servir connectors adequats, encara que poc variats.',
          'Fa servir pocs connectors (i, després…) i hi ha repeticions.',
          'Gairebé no hi ha connectors i les frases queden desconnectades.']],
        ['Correcció ortogràfica i gramatical', 1, [
          'Gairebé no hi ha errors d\'ortografia, de puntuació ni de concordança.',
          'Hi ha pocs errors i no dificulten la lectura.',
          'Hi ha bastants errors, però el text s\'entén.',
          'Hi ha molts errors que dificulten entendre el text.']],
        ['Riquesa de vocabulari', 1, [
          'Fa servir un vocabulari ric, precís i variat.',
          'Fa servir un vocabulari adequat i bastant variat.',
          'Fa servir un vocabulari senzill i amb algunes repeticions.',
          'Fa servir un vocabulari molt pobre o poc adequat.']],
        ['Presentació', 1, [
          'Lletra clara, marges i títol; el text és net i molt agradable de llegir.',
          'El text és net i llegible, amb algun detall de presentació per millorar.',
          'El text es pot llegir, però la presentació és descuidada en alguns punts.',
          'El text és difícil de llegir per la lletra o la presentació.']]
      ]
    },
    {
      clau: 'oral', icona: '🎤', color: '#7a4cc2',
      titol: 'Exposició oral',
      descripcio: 'Presentacions orals individuals o en grup.',
      criteris: [
        ['Contingut i domini del tema', 1, [
          'Explica el tema amb seguretat, amb informació rellevant i ben triada, i respon dubtes.',
          'Explica el tema amb informació correcta i respon la majoria de preguntes.',
          'Explica el tema de manera bàsica i depèn molt de llegir.',
          'La informació és escassa o confusa i no domina el tema.']],
        ['Organització de l\'exposició', 1, [
          'Té una introducció, un desenvolupament i una conclusió molt clars.',
          'Segueix un ordre clar, encara que alguna part és fluixa.',
          'Hi ha cert ordre, però salta d\'una idea a una altra.',
          'L\'exposició és desordenada i difícil de seguir.']],
        ['Veu i expressió', 1, [
          'Parla amb volum, ritme i entonació adequats, i amb un vocabulari precís.',
          'Parla amb claredat, amb petits problemes de volum o de ritme.',
          'De vegades parla massa baix o massa de pressa, o repeteix paraules.',
          'Costa molt sentir-lo o entendre\'l.']],
        ['Comunicació no verbal', 1, [
          'Mira el públic, té una postura oberta i acompanya el discurs amb gestos.',
          'Mira el públic sovint i té una postura adequada.',
          'Mira poc el públic o es mou amb nerviosisme.',
          'No mira el públic i la postura dificulta la comunicació.']],
        ['Suport visual i temps', 1, [
          'El suport és clar, atractiu i ajuda a entendre; s\'ajusta al temps previst.',
          'El suport és adequat i s\'ajusta gairebé al temps previst.',
          'El suport té massa text o poca relació amb el que diu; el temps es descontrola una mica.',
          'No hi ha suport o no ajuda; el temps no s\'ajusta gens.']]
      ]
    },
    {
      clau: 'equip', icona: '🤝', color: '#0f8a63',
      titol: 'Treball en equip',
      descripcio: 'Observació del treball cooperatiu dins d\'un grup.',
      criteris: [
        ['Responsabilitat amb la tasca', 1, [
          'Fa sempre la seva part a temps i amb qualitat, i ajuda els altres quan acaba.',
          'Fa la seva part a temps i amb cura.',
          'Fa la seva part, però de vegades tard o amb poca cura.',
          'Sovint no fa la seva part i el grup ho ha de suplir.']],
        ['Participació i aportació d\'idees', 1, [
          'Proposa idees valuoses i anima la resta a participar.',
          'Participa activament i aporta idees.',
          'Participa poc i només quan li ho demanen.',
          'Gairebé no participa ni aporta idees.']],
        ['Escolta i respecte', 1, [
          'Escolta amb atenció, respecta el torn i valora les idees dels altres.',
          'Escolta i respecta les opinions dels altres.',
          'De vegades interromp o no té en compte altres opinions.',
          'Sovint interromp o no respecta les opinions dels altres.']],
        ['Cooperació i resolució de conflictes', 1, [
          'Busca acords, proposa solucions i ajuda a resoldre els conflictes amb calma.',
          'Accepta els acords i col·labora per resoldre els conflictes.',
          'Necessita ajuda per arribar a acords.',
          'Genera conflictes o no accepta els acords del grup.']],
        ['Organització del temps i del material', 1, [
          'Ajuda a planificar i a fer servir bé el temps i el material de tot l\'equip.',
          'Fa servir bé el temps i té cura del material.',
          'De vegades es distreu o no té a punt el material.',
          'Perd sovint el temps o no té cura del material.']]
      ]
    },
    {
      clau: 'projecte', icona: '🚀', color: '#c2410c', pesos: true,
      titol: 'Projecte',
      descripcio: 'Projecte o repte d\'aula, del procés al producte final.',
      criteris: [
        ['Recerca d\'informació', 2, [
          'Busca informació en fonts diverses i fiables, la contrasta i en cita l\'origen.',
          'Busca informació en fonts fiables i en cita la majoria.',
          'Busca informació en poques fonts i no sempre en cita l\'origen.',
          'Copia informació sense seleccionar-la ni citar-ne l\'origen.']],
        ['Planificació i procés', 2, [
          'Planifica les tasques, compleix els terminis i revisa i millora la feina.',
          'Planifica les tasques i compleix gairebé tots els terminis.',
          'Necessita ajuda per planificar-se i va endarrerit.',
          'No es planifica i no arriba als terminis.']],
        ['Producte final', 3, [
          'El producte és complet, rigorós i original, i respon de sobres al repte.',
          'El producte és complet i respon al repte.',
          'El producte respon al repte, però és incomplet o poc treballat.',
          'El producte no respon al repte o no està acabat.']],
        ['Comunicació del projecte', 2, [
          'Explica el projecte de manera clara, ordenada i engrescadora.',
          'Explica el projecte de manera clara i ordenada.',
          'Explica el projecte, però amb poca claredat.',
          'No aconsegueix explicar el projecte.']],
        ['Reflexió i autoavaluació', 1, [
          'Valora què ha après, què ha funcionat i què milloraria, amb exemples concrets.',
          'Valora què ha après i proposa alguna millora.',
          'Fa una valoració molt general del que ha après.',
          'No reflexiona sobre el que ha après.']]
      ]
    },
    {
      clau: 'tecnologia', icona: '💻', color: '#2b7a8c',
      titol: 'Ús responsable de la tecnologia',
      descripcio: 'Competència digital: seguretat, convivència, ús crític i autoria.',
      criteris: [
        ['Seguretat i privadesa', 1, [
          'Protegeix sempre les seves dades i les dels altres, i sap per què ho fa.',
          'Protegeix les seves dades i les dels altres en la majoria de situacions.',
          'Necessita recordatoris per protegir les dades personals.',
          'Comparteix dades personals sense tenir-ne cura.']],
        ['Convivència digital', 1, [
          'Es comunica amb respecte i ajuda a crear un bon ambient a la xarxa.',
          'Es comunica amb respecte a la xarxa.',
          'De vegades es comunica de manera poc respectuosa.',
          'Es comunica de manera irrespectuosa o fa un mal ús de la xarxa.']],
        ['Ús crític de la informació i de la IA', 1, [
          'Contrasta la informació, detecta errors i fa servir la IA com a ajuda, no com a substitut.',
          'Contrasta la informació en la majoria de casos i fa servir la IA amb criteri.',
          'Accepta la informació sense contrastar-la gaire.',
          'Es creu tota la informació i copia respostes de la IA sense revisar-les.']],
        ['Autoria i drets', 1, [
          'Cita sempre les fonts i fa servir recursos amb llicències lliures.',
          'Cita les fonts gairebé sempre.',
          'Cita les fonts només de vegades.',
          'Presenta com a propi el treball d\'altres.']],
        ['Cura dels dispositius i del temps d\'ús', 1, [
          'Té cura dels dispositius i fa servir la tecnologia només quan aporta alguna cosa.',
          'Té cura dels dispositius i respecta els temps acordats.',
          'Necessita recordatoris per tenir cura dels dispositius o del temps.',
          'No té cura dels dispositius ni respecta els temps acordats.']]
      ]
    }
  ];

  /* ---------- Estat ---------- */
  var estat = { rubriques: [] };
  var vista = 'inici';
  var actualId = null;
  // L'avaluació viu només a la memòria: no es desa mai.
  var avaluacio = { id: null, seleccio: {}, alumne: '' };

  var $ = function (sel) { return document.querySelector(sel); };

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }

  function esc(t) {
    return String(t == null ? '' : t)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function num(n, dec) {
    var f = Math.pow(10, dec == null ? 1 : dec);
    return String(Math.round(n * f) / f).replace('.', ',');
  }

  function avui() {
    var d = new Date();
    return d.toLocaleDateString('ca', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  /* ---------- Desar i carregar ---------- */
  var tempsDesar = null;
  function desa(immediat) {
    clearTimeout(tempsDesar);
    var fer = function () {
      try { localStorage.setItem(CLAU, JSON.stringify(estat)); }
      catch (e) { avis('⚠️ No s\'ha pogut desar al navegador. Exporta la rúbrica per no perdre-la.'); }
    };
    if (immediat) fer(); else tempsDesar = setTimeout(fer, 300);
  }

  function carrega() {
    try {
      var t = localStorage.getItem(CLAU);
      if (t) {
        var d = JSON.parse(t);
        if (d && Array.isArray(d.rubriques)) estat.rubriques = d.rubriques.map(neteja).filter(Boolean);
      }
      if (localStorage.getItem(CLAU_PREF) === 'gran') posaGran(true);
    } catch (e) { /* sense emmagatzematge: l'app funciona igualment */ }
  }

  function actual() {
    for (var i = 0; i < estat.rubriques.length; i++) if (estat.rubriques[i].id === actualId) return estat.rubriques[i];
    return null;
  }

  function tocat(r) { r.actualitzat = new Date().toISOString(); desa(); }

  /* Valida i normalitza una rúbrica que arriba d'un fitxer o del navegador */
  function neteja(r) {
    if (!r || typeof r !== 'object') return null;
    var text = function (v, max) { return typeof v === 'string' ? v.slice(0, max) : ''; };
    var nivells = Array.isArray(r.nivells) ? r.nivells.slice(0, MAX_NIVELLS).map(function (n) {
      var v = Number(n && n.valor);
      return { nom: text(n && n.nom, 60) || 'Nivell', valor: isFinite(v) ? Math.min(10, Math.max(0, v)) : 0 };
    }) : [];
    if (nivells.length < MIN_NIVELLS) nivells = nivellsPerDefecte();
    var criteris = Array.isArray(r.criteris) ? r.criteris.slice(0, 40).map(function (c) {
      var p = Number(c && c.pes);
      var desc = Array.isArray(c && c.descriptors) ? c.descriptors : [];
      return {
        id: text(c && c.id, 40) || uid(),
        nom: text(c && c.nom, 200),
        pes: isFinite(p) && p >= 0 ? Math.min(100, p) : 1,
        descriptors: nivells.map(function (_, i) { return text(desc[i], 1500); })
      };
    }) : [];
    return {
      id: text(r.id, 40) || uid(),
      titol: text(r.titol, 160) || 'Rúbrica sense títol',
      descripcio: text(r.descripcio, 600),
      usaPesos: !!r.usaPesos,
      nivells: nivells,
      criteris: criteris,
      actualitzat: text(r.actualitzat, 40) || new Date().toISOString()
    };
  }

  function rubricaDePlantilla(p) {
    return {
      id: uid(), titol: p.titol, descripcio: p.descripcio, usaPesos: !!p.pesos,
      nivells: nivellsPerDefecte(),
      criteris: p.criteris.map(function (c) { return { id: uid(), nom: c[0], pes: c[1], descriptors: c[2].slice() }; }),
      actualitzat: new Date().toISOString()
    };
  }

  function rubricaBuida() {
    return {
      id: uid(), titol: 'Nova rúbrica', descripcio: '', usaPesos: false, nivells: nivellsPerDefecte(),
      criteris: [
        { id: uid(), nom: 'Criteri 1', pes: 1, descriptors: ['', '', '', ''] },
        { id: uid(), nom: 'Criteri 2', pes: 1, descriptors: ['', '', '', ''] },
        { id: uid(), nom: 'Criteri 3', pes: 1, descriptors: ['', '', '', ''] }
      ],
      actualitzat: new Date().toISOString()
    };
  }

  /* ---------- Càlcul de la nota ---------- */
  function pesDe(r, c) { return r.usaPesos ? Math.max(0, Number(c.pes) || 0) : 1; }

  function calcula(r, sel) {
    var suma = 0, sumaPes = 0, fets = 0;
    r.criteris.forEach(function (c) {
      var i = sel[c.id];
      if (i == null || !r.nivells[i]) return;
      fets++;
      var w = pesDe(r, c);
      sumaPes += w;
      suma += w * r.nivells[i].valor;
    });
    var nota = sumaPes > 0 ? suma / sumaPes : (fets > 0 ? 0 : null);
    var qual = null;
    if (nota != null) {
      var millor = -1, dist = Infinity;
      r.nivells.forEach(function (n, i) {
        var d = Math.abs(n.valor - nota);
        if (d < dist - 1e-9 || (Math.abs(d - dist) < 1e-9 && n.valor > r.nivells[millor].valor)) { dist = d; millor = i; }
      });
      qual = millor;
    }
    return { nota: nota, qualIndex: qual, fets: fets, total: r.criteris.length };
  }

  /* ---------- Colors dels nivells ---------- */
  function colorNivell(i, total) {
    // Repartim els colors perquè el primer sigui verd i l'últim càlid encara que hi hagi menys de 6 nivells
    var mapa = { 2: [0, 3], 3: [0, 1, 3], 4: [0, 1, 2, 3], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] };
    var k = (mapa[total] || mapa[6])[i];
    if (k == null) k = 5;
    return { c: 'var(--n' + k + ')', cf: 'var(--n' + k + '-fons)', k: k };
  }
  var HEX = ['#11845b', '#2463b0', '#9a6200', '#c2410c', '#b42343', '#5b6478'];
  var HEX_FONS = ['#dcf3e9', '#e0ecfb', '#fcefd4', '#fde4d6', '#fbe0e6', '#e6e9ef'];

  function estilNivell(i, total) {
    var col = colorNivell(i, total);
    return '--c:' + col.c + ';--cf:' + col.cf;
  }

  function percentatges(r) {
    var total = 0;
    r.criteris.forEach(function (c) { total += pesDe(r, c); });
    return r.criteris.map(function (c) { return total > 0 ? pesDe(r, c) / total * 100 : 0; });
  }

  /* ---------- Vistes ---------- */
  function mostra(v) {
    vista = v;
    ['inici', 'editor', 'avaluar'].forEach(function (n) { $('#vista-' + n).hidden = n !== v; });
    if (v === 'inici') pintaInici();
    if (v === 'editor') pintaEditor();
    if (v === 'avaluar') pintaAvaluar();
    window.scrollTo(0, 0);
  }

  function pintaInici() {
    $('#llista-plantilles').innerHTML = PLANTILLES.map(function (p, i) {
      return '<button type="button" class="targeta plantilla" style="--color:' + p.color + '" data-accio="plantilla" data-i="' + i + '">' +
        '<span class="icona" aria-hidden="true">' + p.icona + '</span>' +
        '<strong>' + esc(p.titol) + '</strong>' +
        '<span class="suau">' + esc(p.descripcio) + '</span>' +
        '<span class="suau">' + p.criteris.length + ' criteris · 4 nivells' + (p.pesos ? ' · amb pesos' : '') + '</span>' +
        '</button>';
    }).join('');

    var ll = estat.rubriques.slice().sort(function (a, b) { return (b.actualitzat || '').localeCompare(a.actualitzat || ''); });
    $('#llista-rubriques').innerHTML = ll.length ? ll.map(function (r) {
      var data = '';
      try { data = new Date(r.actualitzat).toLocaleDateString('ca', { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { }
      return '<article class="targeta rubrica-targeta">' +
        '<h3>' + esc(r.titol) + '</h3>' +
        '<p class="meta">' + r.criteris.length + ' criteris · ' + r.nivells.length + ' nivells' + (r.usaPesos ? ' · amb pesos' : '') + (data ? ' · ' + esc(data) : '') + '</p>' +
        '<div class="accions">' +
        '<button type="button" class="boto boto-primari" data-accio="avaluar" data-id="' + esc(r.id) + '">✅ Avaluar</button>' +
        '<button type="button" class="boto" data-accio="editar" data-id="' + esc(r.id) + '">✏️ Editar</button>' +
        '<button type="button" class="boto boto-icona" data-accio="duplicar" data-id="' + esc(r.id) + '" aria-label="Duplicar ' + esc(r.titol) + '" title="Duplicar">📑</button>' +
        '<button type="button" class="boto boto-icona boto-perill" data-accio="eliminar" data-id="' + esc(r.id) + '" aria-label="Eliminar ' + esc(r.titol) + '" title="Eliminar">🗑️</button>' +
        '</div></article>';
    }).join('') : '<p class="buit">Encara no tens cap rúbrica. Tria una plantilla o crea\'n una de nova! ✨</p>';
  }

  function pintaEditor() {
    var r = actual();
    if (!r) return mostra('inici');
    $('#camp-titol').value = r.titol;
    $('#camp-descripcio').value = r.descripcio;
    $('#camp-pesos').checked = r.usaPesos;
    $('#vista-editor').classList.toggle('amb-pesos', r.usaPesos);
    var n = r.nivells.length;
    var g = $('#graella-editor');
    g.style.setProperty('--n', n);

    var h = '<div class="fila fila-cap"><div class="cel cap-criteri">Criteri</div>';
    r.nivells.forEach(function (nv, i) {
      h += '<div class="cel cap-nivell" style="' + estilNivell(i, n) + '">' +
        '<label class="vh" for="nivell-' + i + '">Nom del nivell ' + (i + 1) + '</label>' +
        '<input id="nivell-' + i + '" class="camp" type="text" maxlength="60" data-camp="nivell-nom" data-i="' + i + '" value="' + esc(nv.nom) + '">' +
        '<div class="nivell-valor"><label for="valor-' + i + '">Valor</label>' +
        '<input id="valor-' + i + '" class="camp" type="number" min="0" max="10" step="0.5" inputmode="decimal" data-camp="nivell-valor" data-i="' + i + '" value="' + nv.valor + '"><span>/10</span>' +
        (n > MIN_NIVELLS ? '<button type="button" class="boto boto-icona boto-fantasma" data-accio="treure-nivell" data-i="' + i + '" aria-label="Treure el nivell ' + esc(nv.nom) + '" title="Treure nivell">✕</button>' : '') +
        '</div>' +
        (i === n - 1 && n < MAX_NIVELLS ? '<button type="button" class="boto boto-icona afegir-nivell" data-accio="afegir-nivell" aria-label="Afegir un nivell" title="Afegir nivell">＋ nivell</button>' : '') +
        '</div>';
    });
    h += '</div>';

    var pcts = percentatges(r);
    r.criteris.forEach(function (c, ci) {
      h += '<div class="fila" data-criteri="' + esc(c.id) + '">' +
        '<div class="cel cel-criteri">' +
        '<label class="etiqueta-mobil" style="--c:var(--primari)" for="crit-' + esc(c.id) + '">Criteri ' + (ci + 1) + '</label>' +
        '<textarea id="crit-' + esc(c.id) + '" class="camp" rows="2" maxlength="200" data-camp="criteri-nom" data-c="' + esc(c.id) + '" aria-label="Nom del criteri ' + (ci + 1) + '">' + esc(c.nom) + '</textarea>' +
        '<div class="criteri-eines">' +
        (r.usaPesos ? '<span class="pes"><label for="pes-' + esc(c.id) + '">Pes</label><input id="pes-' + esc(c.id) + '" class="camp" type="number" min="0" max="100" step="0.5" inputmode="decimal" data-camp="criteri-pes" data-c="' + esc(c.id) + '" value="' + c.pes + '"><span class="pct" data-pct="' + ci + '">' + num(pcts[ci], 0) + '%</span></span>' : '<span class="pes"></span>') +
        '<button type="button" class="boto boto-icona boto-fantasma" data-accio="pujar" data-c="' + esc(c.id) + '" aria-label="Pujar el criteri ' + (ci + 1) + '" title="Pujar"' + (ci === 0 ? ' disabled' : '') + '>↑</button>' +
        '<button type="button" class="boto boto-icona boto-fantasma" data-accio="baixar" data-c="' + esc(c.id) + '" aria-label="Baixar el criteri ' + (ci + 1) + '" title="Baixar"' + (ci === r.criteris.length - 1 ? ' disabled' : '') + '>↓</button>' +
        '<button type="button" class="boto boto-icona boto-fantasma perill-text" data-accio="treure-criteri" data-c="' + esc(c.id) + '" aria-label="Treure el criteri ' + (ci + 1) + '" title="Treure criteri">🗑️</button>' +
        '</div></div>';
      r.nivells.forEach(function (nv, i) {
        var idd = 'desc-' + esc(c.id) + '-' + i;
        h += '<div class="cel cel-desc" style="' + estilNivell(i, n) + '">' +
          '<label class="etiqueta-mobil" for="' + idd + '" data-etiqueta-nivell="' + i + '">' + esc(nv.nom) + '</label>' +
          '<textarea id="' + idd + '" class="camp" rows="4" maxlength="1500" data-camp="descriptor" data-c="' + esc(c.id) + '" data-i="' + i + '" aria-label="Descriptor: criteri ' + (ci + 1) + ', nivell ' + esc(nv.nom) + '" placeholder="Què s\'observa en aquest nivell?">' + esc(c.descriptors[i]) + '</textarea>' +
          '</div>';
      });
      h += '</div>';
    });
    if (!r.criteris.length) h += '<div class="fila"><p class="buit" style="margin:1rem">Aquesta rúbrica encara no té criteris.</p></div>';
    g.innerHTML = h;
  }

  function actualitzaPercentatges() {
    var r = actual(); if (!r) return;
    var p = percentatges(r);
    document.querySelectorAll('[data-pct]').forEach(function (s) { s.textContent = num(p[+s.getAttribute('data-pct')], 0) + '%'; });
  }

  function pintaAvaluar() {
    var r = actual();
    if (!r) return mostra('inici');
    if (avaluacio.id !== r.id) avaluacio = { id: r.id, seleccio: {}, alumne: '' };
    $('#titol-avaluar').textContent = r.titol;
    $('#descripcio-avaluar').textContent = r.descripcio;
    $('#camp-alumne').value = avaluacio.alumne;
    var n = r.nivells.length;
    var g = $('#graella-avaluar');
    g.style.setProperty('--n', n);
    var pcts = percentatges(r);
    var h = '<div class="fila fila-cap"><div class="cel cap-criteri">Criteri</div>';
    r.nivells.forEach(function (nv, i) {
      h += '<div class="cel cap-nivell-av" style="' + estilNivell(i, n) + '">' + esc(nv.nom) + '<small>' + num(nv.valor) + ' / 10</small></div>';
    });
    h += '</div>';
    r.criteris.forEach(function (c, ci) {
      var sel = avaluacio.seleccio[c.id];
      var estilFila = sel != null ? ' style="' + estilNivell(sel, n) + '"' : '';
      h += '<div class="fila' + (sel != null ? ' fila-marcada' : '') + '"' + estilFila + ' role="group" aria-labelledby="nomc-' + esc(c.id) + '">' +
        '<div class="cel cel-nom-criteri"><strong id="nomc-' + esc(c.id) + '">' + esc(c.nom || ('Criteri ' + (ci + 1))) + '</strong>' +
        (r.usaPesos ? '<span class="suau">Pes: ' + num(pcts[ci], 0) + '%</span>' : '') + '</div>';
      r.nivells.forEach(function (nv, i) {
        var d = c.descriptors[i];
        h += '<div class="cel cel-opcio" style="' + estilNivell(i, n) + '">' +
          '<button type="button" class="opcio" data-accio="marca" data-c="' + esc(c.id) + '" data-i="' + i + '" aria-pressed="' + (sel === i) + '">' +
          '<span class="etiqueta-mobil">' + esc(nv.nom) + '</span>' +
          (d ? esc(d) : '<span class="buida">' + esc(nv.nom) + '</span>') +
          '</button></div>';
      });
      h += '</div>';
    });
    if (!r.criteris.length) h += '<p class="buit" style="margin:1rem">Afegeix criteris a l\'editor per poder avaluar.</p>';
    g.innerHTML = h;
    pintaResultat();
  }

  function pintaResultat() {
    var r = actual(); if (!r) return;
    var res = calcula(r, avaluacio.seleccio);
    var n = r.nivells.length;
    var pct = res.total ? Math.round(res.fets / res.total * 100) : 0;
    var h = '<div class="res-nota"><p class="etiqueta-res">Nota</p>';
    h += '<p class="nota">' + (res.nota == null ? '–' : num(res.nota)) + '<small> /10</small></p></div><div class="res-info">';
    if (res.qualIndex != null) {
      h += '<span class="qualitativa" style="' + estilNivell(res.qualIndex, n) + '">' + esc(r.nivells[res.qualIndex].nom) + '</span>';
    } else {
      h += '<span class="qualitativa">Sense valorar</span>';
    }
    h += '<div class="progres" aria-hidden="true"><span style="width:' + pct + '%"></span></div>';
    h += '<p class="estat">' + res.fets + ' de ' + res.total + ' criteris valorats' + (res.fets && res.fets < res.total ? ' · nota provisional' : '') + '</p>';
    if (avaluacio.alumne.trim()) h += '<p class="alumne-res">' + esc(avaluacio.alumne) + '</p>';
    $('#resultat').innerHTML = h + '</div>';
  }

  /* ---------- Taula per imprimir i copiar ---------- */
  function taulaHTML(r, ambAvaluacio, inline) {
    var n = r.nivells.length;
    var sel = ambAvaluacio ? avaluacio.seleccio : {};
    var pcts = percentatges(r);
    var b = inline ? 'border:1px solid #888;padding:6px;vertical-align:top;font-family:Arial,sans-serif;font-size:10pt;' : '';
    var ampleCrit = Math.round(100 / (n + 1.3) * 1.3);
    var ampleNiv = Math.round((100 - ampleCrit) / n);
    var h = '<table style="border-collapse:collapse;width:100%;' + (inline ? 'font-family:Arial,sans-serif;' : '') + '">';
    h += '<thead><tr><th style="' + b + 'width:' + ampleCrit + '%;background:#eef2fa;text-align:left;">Criteri</th>';
    r.nivells.forEach(function (nv, i) {
      var k = colorNivell(i, n).k;
      h += '<th style="' + b + 'width:' + ampleNiv + '%;background:' + HEX_FONS[k] + ';color:' + HEX[k] + ';border-top:4px solid ' + HEX[k] + ';text-align:left;">' +
        esc(nv.nom) + ' (' + num(nv.valor) + ')</th>';
    });
    h += '</tr></thead><tbody>';
    r.criteris.forEach(function (c, ci) {
      h += '<tr><td style="' + b + 'font-weight:bold;background:#f7f9fd;">' + esc(c.nom || ('Criteri ' + (ci + 1))) +
        (r.usaPesos ? '<br><span style="font-weight:normal;color:#555;">Pes: ' + num(pcts[ci], 0) + '%</span>' : '') + '</td>';
      r.nivells.forEach(function (nv, i) {
        var k = colorNivell(i, n).k;
        var marcat = sel[c.id] === i;
        var text = esc(c.descriptors[i] || '').replace(/\n/g, '<br>');
        h += '<td style="' + b + (marcat ? 'background:' + HEX_FONS[k] + ';border:2px solid ' + HEX[k] + ';font-weight:bold;' : '') + '">' +
          (marcat ? '✔ ' : '') + text + '</td>';
      });
      h += '</tr>';
    });
    h += '</tbody></table>';
    return h;
  }

  function capcaleraHTML(r, ambAvaluacio) {
    var h = '<h1 style="font-family:Arial,sans-serif;">' + esc(r.titol) + '</h1>';
    if (r.descripcio) h += '<p style="font-family:Arial,sans-serif;">' + esc(r.descripcio) + '</p>';
    if (ambAvaluacio) {
      var res = calcula(r, avaluacio.seleccio);
      var parts = [];
      if (avaluacio.alumne.trim()) parts.push('<strong>Alumne/a o grup:</strong> ' + esc(avaluacio.alumne.trim()));
      parts.push('<strong>Data:</strong> ' + esc(avui()));
      parts.push('<strong>Nota:</strong> ' + (res.nota == null ? '–' : num(res.nota) + ' / 10') +
        (res.qualIndex != null ? ' (' + esc(r.nivells[res.qualIndex].nom) + ')' : '') +
        (res.fets < res.total ? ' · ' + res.fets + ' de ' + res.total + ' criteris valorats' : ''));
      h += '<p style="font-family:Arial,sans-serif;">' + parts.join(' &nbsp;·&nbsp; ') + '</p>';
    }
    return h;
  }

  function taulaText(r, ambAvaluacio) {
    var sel = ambAvaluacio ? avaluacio.seleccio : {};
    var neteja = function (t) { return String(t || '').replace(/[\t\n\r]+/g, ' '); };
    var linies = [r.titol];
    linies.push(['Criteri'].concat(r.nivells.map(function (nv) { return nv.nom + ' (' + num(nv.valor) + ')'; })).join('\t'));
    r.criteris.forEach(function (c) {
      linies.push([neteja(c.nom)].concat(c.descriptors.map(function (d, i) { return (sel[c.id] === i ? '✔ ' : '') + neteja(d); })).join('\t'));
    });
    if (ambAvaluacio) {
      var res = calcula(r, sel);
      linies.push('Nota\t' + (res.nota == null ? '–' : num(res.nota)) + (res.qualIndex != null ? '\t' + r.nivells[res.qualIndex].nom : ''));
    }
    return linies.join('\n');
  }

  function imprimeix() {
    var r = actual(); if (!r) return;
    var amb = vista === 'avaluar';
    $('#area-impressio').innerHTML = capcaleraHTML(r, amb) + taulaHTML(r, amb, true) +
      '<p class="peu-imp">Rúbrica ràpida · © 2026 Raül Torres Cobos · Codi AGPL v3 · Continguts CC BY-SA 4.0</p>';
    window.print();
  }

  function copia() {
    var r = actual(); if (!r) return;
    var amb = vista === 'avaluar';
    var html = '<meta charset="utf-8">' + capcaleraHTML(r, amb) + taulaHTML(r, amb, true);
    var text = taulaText(r, amb);
    var fet = function () { avis('📋 Taula copiada. Enganxa-la a Google Docs amb Ctrl+V.'); };
    var alternativa = function () {
      var div = document.createElement('div');
      div.contentEditable = 'true';
      div.style.cssText = 'position:fixed;left:-9999px;top:0;background:#fff;';
      div.innerHTML = html;
      document.body.appendChild(div);
      var rang = document.createRange(); rang.selectNodeContents(div);
      var s = window.getSelection(); s.removeAllRanges(); s.addRange(rang);
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      s.removeAllRanges(); document.body.removeChild(div);
      if (ok) fet(); else avis('⚠️ No s\'ha pogut copiar. Prova d\'imprimir-la o d\'exportar-la.');
    };
    try {
      if (navigator.clipboard && window.ClipboardItem && window.isSecureContext) {
        navigator.clipboard.write([new ClipboardItem({
          'text/html': new Blob([html], { type: 'text/html' }),
          'text/plain': new Blob([text], { type: 'text/plain' })
        })]).then(fet, alternativa);
        return;
      }
    } catch (e) { /* fem servir l'alternativa */ }
    alternativa();
  }

  /* ---------- Exportar i importar ---------- */
  function nomFitxer(t) {
    return (t || 'rubrica').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || 'rubrica';
  }

  function descarrega(nom, dades) {
    var blob = new Blob([JSON.stringify(dades, null, 2)], { type: 'application/json;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = nom;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  function paquet(rubriques) {
    return { app: 'rubrica-rapida', versio: 1, exportat: new Date().toISOString(), rubriques: rubriques };
  }

  function importa(fitxer) {
    var lector = new FileReader();
    lector.onload = function () {
      try {
        var d = JSON.parse(lector.result);
        var llista = Array.isArray(d) ? d : (d && Array.isArray(d.rubriques) ? d.rubriques : [d]);
        var noves = llista.map(neteja).filter(function (r) { return r && Array.isArray(r.criteris); });
        if (!noves.length) throw new Error('buit');
        var ids = {};
        estat.rubriques.forEach(function (r) { ids[r.id] = true; });
        noves.forEach(function (r) {
          if (ids[r.id]) r.id = uid();
          ids[r.id] = true;
          estat.rubriques.push(r);
        });
        desa(true);
        pintaInici();
        avis('📥 S\'han importat ' + noves.length + (noves.length === 1 ? ' rúbrica.' : ' rúbriques.'));
      } catch (e) {
        avis('⚠️ Aquest fitxer no és una rúbrica vàlida.');
      }
    };
    lector.onerror = function () { avis('⚠️ No s\'ha pogut llegir el fitxer.'); };
    lector.readAsText(fitxer, 'utf-8');
  }

  /* ---------- Avís ---------- */
  var tempsAvis = null;
  function avis(t) {
    var a = $('#avis');
    a.textContent = t;
    a.classList.add('visible');
    clearTimeout(tempsAvis);
    tempsAvis = setTimeout(function () { a.classList.remove('visible'); }, 3200);
  }

  function posaGran(on) {
    document.documentElement.classList.toggle('gran', on);
    $('#boto-gran').setAttribute('aria-pressed', String(on));
  }

  /* ---------- Accions (clics) ---------- */
  function obre(id, v) { actualId = id; mostra(v); }

  function enfoca(sel) { var e = document.querySelector(sel); if (e) e.focus(); }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-accio]');
    if (!b || b.disabled) return;
    var acc = b.getAttribute('data-accio');
    var id = b.getAttribute('data-id');
    var cid = b.getAttribute('data-c');
    var i = Number(b.getAttribute('data-i'));
    var r = actual();
    var idx = r && cid ? r.criteris.findIndex(function (c) { return c.id === cid; }) : -1;

    switch (acc) {
      case 'inici': mostra('inici'); break;
      case 'pantalla-gran': {
        var on = !document.documentElement.classList.contains('gran');
        posaGran(on);
        try { if (on) localStorage.setItem(CLAU_PREF, 'gran'); else localStorage.removeItem(CLAU_PREF); } catch (e) { }
        break;
      }
      case 'nova': {
        var nova = rubricaBuida();
        estat.rubriques.push(nova); desa(true);
        obre(nova.id, 'editor'); enfoca('#camp-titol');
        break;
      }
      case 'plantilla': {
        var p = rubricaDePlantilla(PLANTILLES[i]);
        estat.rubriques.push(p); desa(true);
        obre(p.id, 'editor');
        avis('✨ Plantilla copiada a «Les meves rúbriques». Ja la pots adaptar.');
        break;
      }
      case 'editar': obre(id || actualId, 'editor'); break;
      case 'avaluar': desa(true); obre(id || actualId, 'avaluar'); break;
      case 'duplicar':
      case 'duplicar-actual': {
        var orig = null;
        estat.rubriques.forEach(function (x) { if (x.id === (id || actualId)) orig = x; });
        if (!orig) break;
        var copiaR = neteja(JSON.parse(JSON.stringify(orig)));
        copiaR.id = uid(); copiaR.titol = (orig.titol + ' (còpia)').slice(0, 160);
        copiaR.criteris.forEach(function (c) { c.id = uid(); });
        copiaR.actualitzat = new Date().toISOString();
        estat.rubriques.push(copiaR); desa(true);
        if (acc === 'duplicar-actual') obre(copiaR.id, 'editor'); else pintaInici();
        avis('📑 Rúbrica duplicada.');
        break;
      }
      case 'eliminar':
      case 'eliminar-actual': {
        var qui = id || actualId;
        var rr = null;
        estat.rubriques.forEach(function (x) { if (x.id === qui) rr = x; });
        if (!rr || !window.confirm('Vols eliminar la rúbrica «' + rr.titol + '»? No es pot desfer.')) break;
        estat.rubriques = estat.rubriques.filter(function (x) { return x.id !== qui; });
        desa(true);
        mostra('inici');
        avis('🗑️ Rúbrica eliminada.');
        break;
      }
      case 'esborra-tot':
        if (!window.confirm('Segur que vols esborrar totes les rúbriques i preferències d\'aquest navegador? Si no les has exportades, es perdran.')) break;
        try { localStorage.removeItem(CLAU); localStorage.removeItem(CLAU_PREF); } catch (e) { }
        estat.rubriques = []; avaluacio = { id: null, seleccio: {}, alumne: '' };
        posaGran(false); pintaInici();
        avis('🧹 Dades esborrades d\'aquest navegador.');
        break;
      case 'importar': $('#fitxer-importar').click(); break;
      case 'exportar-tot':
        if (!estat.rubriques.length) { avis('No hi ha cap rúbrica per exportar.'); break; }
        descarrega('rubriques-' + new Date().toISOString().slice(0, 10) + '.json', paquet(estat.rubriques));
        break;
      case 'exportar-una': if (r) descarrega(nomFitxer(r.titol) + '.json', paquet([r])); break;
      case 'imprimir': imprimeix(); break;
      case 'copiar': copia(); break;
      case 'afegir-criteri':
        if (!r) break;
        var nouC = { id: uid(), nom: '', pes: 1, descriptors: r.nivells.map(function () { return ''; }) };
        r.criteris.push(nouC); tocat(r); pintaEditor();
        enfoca('#crit-' + nouC.id);
        break;
      case 'treure-criteri':
        if (idx < 0) break;
        var cc = r.criteris[idx];
        var teText = cc.nom || cc.descriptors.some(function (d) { return d; });
        if (teText && !window.confirm('Vols treure el criteri «' + (cc.nom || 'sense nom') + '»?')) break;
        r.criteris.splice(idx, 1); tocat(r); pintaEditor();
        break;
      case 'pujar':
      case 'baixar': {
        var j = acc === 'pujar' ? idx - 1 : idx + 1;
        if (idx < 0 || j < 0 || j >= r.criteris.length) break;
        var t = r.criteris[idx]; r.criteris[idx] = r.criteris[j]; r.criteris[j] = t;
        tocat(r); pintaEditor();
        enfoca('[data-accio="' + acc + '"][data-c="' + cid + '"]:not([disabled])');
        if (document.activeElement === document.body) enfoca('#crit-' + cid);
        break;
      }
      case 'afegir-nivell':
        if (!r || r.nivells.length >= MAX_NIVELLS) break;
        var ult = r.nivells[r.nivells.length - 1];
        r.nivells.push({ nom: 'Nou nivell', valor: Math.max(0, (ult ? ult.valor : 2) - 2) });
        r.criteris.forEach(function (c) { c.descriptors.push(''); });
        tocat(r); pintaEditor();
        enfoca('#nivell-' + (r.nivells.length - 1));
        break;
      case 'treure-nivell':
        if (!r || r.nivells.length <= MIN_NIVELLS) break;
        if (!window.confirm('Vols treure el nivell «' + r.nivells[i].nom + '» i els seus descriptors?')) break;
        r.nivells.splice(i, 1);
        r.criteris.forEach(function (c) { c.descriptors.splice(i, 1); });
        tocat(r); pintaEditor();
        break;
      case 'marca':
        if (!r) break;
        if (avaluacio.seleccio[cid] === i) delete avaluacio.seleccio[cid];
        else avaluacio.seleccio[cid] = i;
        // Repintem només la fila per no perdre el focus
        var fila = b.closest('.fila');
        var sel = avaluacio.seleccio[cid];
        fila.querySelectorAll('.opcio').forEach(function (o) { o.setAttribute('aria-pressed', String(Number(o.getAttribute('data-i')) === sel)); });
        fila.classList.toggle('fila-marcada', sel != null);
        if (sel != null) fila.setAttribute('style', estilNivell(sel, r.nivells.length)); else fila.removeAttribute('style');
        pintaResultat();
        break;
      case 'reinicia':
        avaluacio.seleccio = {}; avaluacio.alumne = '';
        pintaAvaluar();
        avis('↺ Avaluació en blanc.');
        break;
    }
  });

  /* ---------- Camps de text ---------- */
  document.addEventListener('input', function (ev) {
    var e = ev.target;
    var camp = e.getAttribute && e.getAttribute('data-camp');
    if (!camp) return;
    if (camp === 'alumne') { avaluacio.alumne = e.value; pintaResultat(); return; }
    var r = actual(); if (!r) return;
    var cid = e.getAttribute('data-c');
    var i = Number(e.getAttribute('data-i'));
    var c = null;
    if (cid) r.criteris.forEach(function (x) { if (x.id === cid) c = x; });
    switch (camp) {
      case 'titol': r.titol = e.value; break;
      case 'descripcio': r.descripcio = e.value; break;
      case 'usaPesos': return; // es gestiona amb «change»
      case 'nivell-nom':
        r.nivells[i].nom = e.value;
        document.querySelectorAll('[data-etiqueta-nivell="' + i + '"]').forEach(function (s) { s.textContent = e.value; });
        break;
      case 'nivell-valor': {
        var v = Number(String(e.value).replace(',', '.'));
        if (e.value !== '' && isFinite(v)) r.nivells[i].valor = Math.min(10, Math.max(0, v));
        break;
      }
      case 'criteri-nom': if (c) c.nom = e.value; break;
      case 'criteri-pes': {
        var p = Number(String(e.value).replace(',', '.'));
        if (c && e.value !== '' && isFinite(p)) { c.pes = Math.min(100, Math.max(0, p)); actualitzaPercentatges(); }
        break;
      }
      case 'descriptor': if (c) c.descriptors[i] = e.value; break;
    }
    tocat(r);
  });

  document.addEventListener('change', function (ev) {
    var e = ev.target;
    if (e.getAttribute && e.getAttribute('data-camp') === 'usaPesos') {
      var r = actual(); if (!r) return;
      r.usaPesos = e.checked; tocat(r); pintaEditor();
      enfoca('#camp-pesos');
    }
    if (e.id === 'fitxer-importar' && e.files && e.files[0]) {
      importa(e.files[0]);
      e.value = '';
    }
  });

  window.addEventListener('beforeunload', function () { desa(true); });

  /* ---------- Inici ---------- */
  carrega();
  mostra('inici');
})();
