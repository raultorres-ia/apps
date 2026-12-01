/* Biblioteca de prompts per a docents — fitxes d'exemple
 * © 2026 Raül Torres Cobos · Codi AGPL v3 · Continguts CC BY-SA 4.0
 * Cada fitxa: id, titol, area, cicles (inicial | mitja | superior), tipus,
 * objectiu, prompt (amb [camps] per omplir), consell i, si cal, etic.
 */
"use strict";

window.AREES = [
  { id: "llengua", nom: "Llengua", icona: "📖" },
  { id: "mates", nom: "Matemàtiques", icona: "🔢" },
  { id: "medi", nom: "Coneixement del medi", icona: "🌍" },
  { id: "angles", nom: "Llengua estrangera", icona: "🗣️" },
  { id: "arts", nom: "Educació artística", icona: "🎨" },
  { id: "ef", nom: "Educació física", icona: "⚽" },
  { id: "tutoria", nom: "Tutoria i convivència", icona: "🤝" },
  { id: "totes", nom: "Totes les àrees", icona: "✨" }
];

window.CICLES = [
  { id: "inicial", nom: "Cicle inicial" },
  { id: "mitja", nom: "Cicle mitjà" },
  { id: "superior", nom: "Cicle superior" }
];

window.TIPUS = [
  { id: "planificacio", nom: "Planificació", icona: "🗓️" },
  { id: "dua", nom: "Adaptació (DUA)", icona: "🧩" },
  { id: "avaluacio", nom: "Avaluació", icona: "✅" },
  { id: "comprensio", nom: "Comprensió", icona: "🔍" },
  { id: "projectes", nom: "Projectes", icona: "🚀" },
  { id: "retroaccio", nom: "Retroacció", icona: "💬" },
  { id: "families", nom: "Famílies", icona: "🏠" },
  { id: "nee", nom: "NEE i inclusió", icona: "🌈" },
  { id: "jocs", nom: "Jocs i reptes", icona: "🎲" },
  { id: "creativitat", nom: "Creativitat", icona: "💡" }
];

const ETIC_DADES = "No escriguis noms, fotos, diagnòstics ni cap dada que permeti identificar cap alumne o alumna, ni la seva família. Descriu només el que calgui en termes generals.";
const ETIC_REVISA = "La IA pot equivocar-se o inventar dades. Revisa sempre el resultat amb criteri docent abans de fer-lo servir a l'aula.";

window.FITXES = [
  // ───────────── PLANIFICACIÓ ─────────────
  {
    id: "p01",
    titol: "Programar una sessió completa",
    area: "totes", cicles: ["inicial", "mitja", "superior"], tipus: "planificacio",
    objectiu: "Obtenir una proposta de sessió estructurada (inici, desenvolupament i tancament) a partir d'un objectiu d'aprenentatge.",
    prompt: `Actua com a mestre o mestra de primària amb experiència en metodologies actives.
Context: tinc un grup de [curs] de [nombre d'alumnes] alumnes i una sessió de [durada] minuts de l'àrea de [àrea].
Tasca: dissenya una sessió sobre [tema] amb aquest objectiu d'aprenentatge: [objectiu].
Format:
1. Activitat d'inici per activar coneixements previs (temps aproximat).
2. Desenvolupament amb una activitat principal en grups petits.
3. Tancament amb una reflexió o metacognició.
4. Materials necessaris.
5. Una idea per a l'alumnat que acaba abans i una altra per a qui necessita més suport.
Fes servir un llenguatge clar i frases curtes.`,
    consell: "Com més concret sigui l'objectiu (amb un verb observable: identificar, comparar, explicar…), més útil serà la sessió que et proposarà.",
    etic: ETIC_REVISA
  },
  {
    id: "p02",
    titol: "Seqüència didàctica de diverses sessions",
    area: "totes", cicles: ["mitja", "superior"], tipus: "planificacio",
    objectiu: "Planificar una unitat de 4 a 8 sessions amb progressió i producte final.",
    prompt: `Actua com a especialista en disseny curricular de primària a Catalunya.
Vull una seqüència didàctica de [nombre de sessions] sessions per a [curs] sobre [tema].
Competències o sabers que vull treballar: [sabers].
Producte final: [producte final].
Organitza-la en una taula amb aquestes columnes: sessió, objectiu, activitat principal, agrupament, evidència d'aprenentatge.
Afegeix al final una proposta d'avaluació formativa i com es pot connectar amb altres àrees.`,
    consell: "Demana-la primer en taula i després, en un segon missatge, demana que desenvolupi només la sessió que t'interessi.",
    etic: ETIC_REVISA
  },
  {
    id: "p03",
    titol: "Situació d'aprenentatge contextualitzada",
    area: "totes", cicles: ["inicial", "mitja", "superior"], tipus: "planificacio",
    objectiu: "Generar un repte o situació d'aprenentatge propera a la vida de l'alumnat.",
    prompt: `Ets un o una docent expert en situacions d'aprenentatge competencials.
Proposa tres situacions d'aprenentatge per a [curs] relacionades amb [tema] que partiran d'un problema real de l'entorn proper (barri, escola o poble).
Per a cada una, indica:
- Títol atractiu per a l'alumnat.
- Pregunta motriu o repte inicial.
- Vinculació amb els Objectius de Desenvolupament Sostenible.
- Sabers de [àrees] que es treballen.
- Producte final i a qui es pot adreçar (públic real).`,
    consell: "Tria'n una i demana-li que la desenvolupi en fases. Pots afegir les característiques generals del teu entorn sense donar el nom del centre.",
    etic: "No cal escriure el nom de l'escola ni del barri: n'hi ha prou amb «entorn urbà», «poble petit», «a prop del mar», etc."
  },
  {
    id: "p04",
    titol: "Rutina de pensament per començar un tema",
    area: "totes", cicles: ["inicial", "mitja", "superior"], tipus: "planificacio",
    objectiu: "Adaptar una rutina de pensament visible (Veig-Penso-Em pregunto, Abans pensava-Ara penso…) a un tema concret.",
    prompt: `Actua com a formador o formadora en cultura del pensament.
Adapta la rutina de pensament «[rutina]» per presentar el tema [tema] a un grup de [curs].
Inclou:
- Una imatge, objecte o situació provocadora que pugui servir d'estímul (descriu-la; no la busquis a internet).
- Les preguntes de la rutina reformulades per a aquesta edat.
- Com recollir les idees del grup en un mural o a la pissarra.
- Tres possibles respostes de l'alumnat i com aprofitar-les.`,
    consell: "Si no recordes cap rutina, deixa el camp en blanc i demana-li que te'n proposi tres amb els avantatges de cada una.",
    etic: ETIC_REVISA
  },
  {
    id: "p05",
    titol: "Calendari i temporització d'un trimestre",
    area: "totes", cicles: ["inicial", "mitja", "superior"], tipus: "planificacio",
    objectiu: "Distribuir continguts i activitats en les setmanes disponibles d'un trimestre.",
    prompt: `Ajuda'm a temporitzar el trimestre de l'àrea de [àrea] a [curs].
Tinc [nombre de setmanes] setmanes i [hores setmanals] hores setmanals.
Continguts o unitats que he de treballar: [llista de continguts].
Dates especials o festius que cal tenir en compte: [dates especials].
Presenta-ho en una taula setmana a setmana i deixa una setmana de marge per a repàs o imprevistos.`,
    consell: "Copia la taula resultant en un full de càlcul i ajusta-la: la IA no coneix el ritme real del teu grup.",
    etic: ETIC_REVISA
  },

  // ───────────── ADAPTACIÓ (DUA) ─────────────
  {
    id: "d01",
    titol: "Adaptar un text a tres nivells de lectura",
    area: "llengua", cicles: ["inicial", "mitja", "superior"], tipus: "dua",
    objectiu: "Tenir el mateix contingut en tres versions de dificultat per a un aula diversa.",
    prompt: `Actua com a especialista en lectura fàcil i Disseny Universal per a l'Aprenentatge.
Aquí tens un text per a [curs]:
"""
[text original]
"""
Fes-ne tres versions:
1. Nivell accessible: frases curtes, vocabulari freqüent, un paràgraf per idea i paraules clau en negreta.
2. Nivell estàndard: adequat a l'edat.
3. Nivell ampliat: amb vocabulari més ric i una pregunta de reflexió final.
Mantén les mateixes idees principals a les tres versions perquè tot el grup pugui parlar del mateix.`,
    consell: "Projecta les tres versions sense etiquetar-les com a «fàcil» o «difícil»: fes servir colors o símbols perquè ningú se senti assenyalat.",
    etic: ETIC_REVISA
  },
  {
    id: "d02",
    titol: "Text en lectura fàcil",
    area: "totes", cicles: ["inicial", "mitja", "superior"], tipus: "dua",
    objectiu: "Convertir un text a lectura fàcil seguint pautes reconegudes.",
    prompt: `Reescriu aquest text seguint les pautes de lectura fàcil:
- Una idea per frase i frases de menys de 15 paraules.
- Vocabulari habitual; si cal una paraula difícil, explica-la entre parèntesis.
- Ordre lògic: subjecte, verb i complement.
- Sense metàfores ni dobles negacions.
- Títols curts i llistes amb pics quan sigui possible.
Text:
"""
[text original]
"""
Al final, fes un petit glossari amb [nombre de paraules] paraules clau i una definició senzilla de cada una.`,
    consell: "La lectura fàcil és útil per a tot el grup, no només per a qui té dificultats. Comprova que no s'hagi perdut cap idea important.",
    etic: ETIC_REVISA
  },
  {
    id: "d03",
    titol: "Múltiples formes de representació",
    area: "totes", cicles: ["inicial", "mitja", "superior"], tipus: "dua",
    objectiu: "Presentar un mateix contingut de diverses maneres (visual, manipulativa, oral, corporal).",
    prompt: `Actua com a assessor o assessora en DUA.
Vull explicar [concepte] a [curs].
Proposa'm cinc maneres diferents de presentar-lo:
1. Visual (esquema, dibuix o mapa que pugui fer a la pissarra).
2. Manipulativa (amb materials senzills de l'aula).
3. Oral o narrativa (una petita història o analogia).
4. Corporal o de moviment.
5. Digital (sense necessitat de registrar-se en cap plataforma).
Per a cada una, indica el temps aproximat i què ha de fer l'alumnat.`,
    consell: "No cal fer-les totes: tria'n dues o tres i alterna-les durant la setmana.",
    etic: ETIC_REVISA
  },
  {
    id: "d04",
    titol: "Menú d'activitats a triar",
    area: "totes", cicles: ["mitja", "superior"], tipus: "dua",
    objectiu: "Oferir opcions d'expressió perquè l'alumnat demostri el que ha après de maneres diferents.",
    prompt: `Crea un «menú d'aprenentatge» sobre [tema] per a [curs].
Estructura'l com la carta d'un restaurant:
- Primers plats (obligatori triar-ne 1): activitats bàsiques de repàs.
- Segons plats (triar-ne 1): activitats de producció (escrita, oral, visual o digital).
- Postres (opcional): reptes d'ampliació.
Cada plat ha de tenir un nom divertit, una descripció breu i el temps aproximat.
Afegeix una petita graella d'autoavaluació perquè cada alumne marqui el que ha fet.`,
    consell: "Imprimeix-lo en format carta o projecta'l a la pantalla digital. Funciona molt bé en sessions de treball autònom.",
    etic: ETIC_REVISA
  },
  {
    id: "d05",
    titol: "Instruccions pas a pas amb suport visual",
    area: "totes", cicles: ["inicial", "mitja"], tipus: "dua",
    objectiu: "Transformar unes instruccions llargues en passos curts amb icones.",
    prompt: `Tinc aquestes instruccions per a una activitat de [curs]:
"""
[instruccions]
"""
Reescriu-les en un màxim de [nombre de passos] passos numerats.
Cada pas ha de començar amb un verb en imperatiu, tenir com a màxim 10 paraules i anar acompanyat d'un emoji que l'il·lustri.
Afegeix al final una casella «He acabat? Comprova que…» amb tres punts de revisió.`,
    consell: "Deixa les instruccions visibles durant tota l'activitat: redueix moltes preguntes repetides i afavoreix l'autonomia.",
    etic: ETIC_REVISA
  },

  // ───────────── AVALUACIÓ ─────────────
  {
    id: "a01",
    titol: "Rúbrica analítica",
    area: "totes", cicles: ["mitja", "superior"], tipus: "avaluacio",
    objectiu: "Crear una rúbrica clara amb criteris i nivells d'assoliment.",
    prompt: `Actua com a expert o experta en avaluació formativa.
Crea una rúbrica per avaluar [tasca] a [curs].
Criteris que vull avaluar: [criteris].
Nivells: Assoliment excel·lent, Assoliment notable, Assoliment satisfactori i No assoliment.
Presenta-la en una taula. Cada descriptor ha de ser observable i escrit en positiu (què fa l'alumne), evitant paraules vagues com «bé» o «correctament».
Després, fes-ne una versió simplificada en primera persona («Jo sé…», «Jo puc…») perquè l'alumnat la pugui fer servir per autoavaluar-se.`,
    consell: "Comparteix la rúbrica amb el grup abans de començar la tasca: així saben què s'espera i l'avaluació esdevé formativa.",
    etic: ETIC_REVISA
  },
  {
    id: "a02",
    titol: "Diana o rúbrica visual per als més petits",
    area: "totes", cicles: ["inicial"], tipus: "avaluacio",
    objectiu: "Fer una eina d'autoavaluació molt visual per a infants que comencen a llegir.",
    prompt: `Crea una eina d'autoavaluació per a infants de [curs] sobre [tasca].
Vull 4 o 5 frases curtes en primera persona («He escoltat els companys», «He acabat la feina»…).
Per a cada frase, proposa tres nivells amb emojis (per exemple 🌱 🌿 🌳) i una explicació oral que la mestra o el mestre pugui llegir en veu alta.
Suggereix també com convertir-ho en una diana per penjar a la paret.`,
    consell: "Llegeix les frases en veu alta i modela com t'autoavaluaries tu mateix o tu mateixa abans que ho facin ells.",
    etic: ETIC_REVISA
  },
  {
    id: "a03",
    titol: "Preguntes tipus test amb distractors útils",
    area: "totes", cicles: ["mitja", "superior"], tipus: "avaluacio",
    objectiu: "Generar preguntes d'opció múltiple on els errors donen informació sobre les idees de l'alumnat.",
    prompt: `Crea [nombre de preguntes] preguntes d'opció múltiple sobre [tema] per a [curs].
Cada pregunta ha de tenir 4 opcions: una de correcta i tres distractors basats en errors o idees prèvies habituals a aquesta edat.
Després de cada pregunta, explica en una línia quin error revela cada distractor.
Indica la resposta correcta al final, en una secció separada, perquè pugui projectar les preguntes sense les solucions.`,
    consell: "Els distractors ben pensats et diuen què cal tornar a explicar. Pots passar les preguntes a una eina de qüestionaris que ja facis servir.",
    etic: ETIC_REVISA
  },
  {
    id: "a04",
    titol: "Bitllet de sortida",
    area: "totes", cicles: ["inicial", "mitja", "superior"], tipus: "avaluacio",
    objectiu: "Comprovar en dos minuts què ha après el grup al final d'una sessió.",
    prompt: `Proposa'm cinc models de «bitllet de sortida» per tancar una sessió sobre [tema] a [curs].
Cada model ha de poder-se respondre en menys de dos minuts i ha de combinar:
- Una pregunta de contingut.
- Una pregunta de metacognició (què m'ha costat, què vull saber més…).
Indica com puc classificar ràpidament les respostes en tres piles per decidir la sessió següent.`,
    consell: "No cal posar nota als bitllets: serveixen per ajustar la teva planificació l'endemà.",
    etic: ETIC_REVISA
  },
  {
    id: "a05",
    titol: "Llista de control per a l'observació",
    area: "totes", cicles: ["inicial", "mitja", "superior"], tipus: "avaluacio",
    objectiu: "Tenir una graella senzilla per observar el treball cooperatiu o una competència concreta.",
    prompt: `Crea una llista de control per observar [competència o habilitat] mentre l'alumnat de [curs] fa [activitat].
Vull entre 6 i 8 indicadors observables, escrits de manera breu.
Proposa una columna per a cada indicador amb tres opcions: Sí / A vegades / Encara no.
Afegeix una fila de «Comentaris» i tres consells per observar sense interrompre l'activitat.`,
    consell: "Fes servir codis o números en lloc de noms quan treballis amb la graella en format digital.",
    etic: ETIC_DADES
  },
  {
    id: "a06",
    titol: "Coavaluació entre iguals",
    area: "totes", cicles: ["mitja", "superior"], tipus: "avaluacio",
    objectiu: "Guiar l'alumnat perquè doni retroacció respectuosa i útil a un company o companya.",
    prompt: `Dissenya una plantilla de coavaluació per a [curs] sobre [tasca].
Fes servir l'estructura «Dues estrelles i un desig»: dues coses que han sortit bé i una proposta de millora.
Inclou:
- Frases d'inici per ajudar a escriure comentaris amables i concrets.
- Exemples de comentaris útils i de comentaris poc útils.
- Una norma breu de respecte per llegir abans de començar.`,
    consell: "Practica primer la coavaluació amb un treball inventat o teu, abans de fer-ho amb treballs de l'alumnat.",
    etic: ETIC_REVISA
  },

  // ───────────── COMPRENSIÓ ─────────────
  {
    id: "c01",
    titol: "Preguntes de comprensió lectora en tres nivells",
    area: "llengua", cicles: ["inicial", "mitja", "superior"], tipus: "comprensio",
    objectiu: "Elaborar preguntes literals, inferencials i crítiques sobre un text.",
    prompt: `Actua com a mestre o mestra especialista en comprensió lectora.
Llegeix aquest text adreçat a [curs]:
"""
[text]
"""
Crea [nombre de preguntes] preguntes repartides en tres nivells:
- Literals (la resposta és al text).
- Inferencials (cal deduir-la).
- Crítiques o valoratives (opinió argumentada).
Indica el nivell de cada pregunta i proposa una resposta model breu.`,
    consell: "Treballa les preguntes inferencials en veu alta i en parelles: és on l'alumnat aprèn més.",
    etic: ETIC_REVISA
  },
  {
    id: "c02",
    titol: "Text original sobre un tema",
    area: "llengua", cicles: ["inicial", "mitja", "superior"], tipus: "comprensio",
    objectiu: "Generar un text nou, adequat a l'edat, per treballar la lectura.",
    prompt: `Escriu un text [tipus de text] d'unes [nombre de paraules] paraules sobre [tema] per a infants de [curs].
Requisits:
- Vocabulari adequat a l'edat, amb [nombre] paraules noves que es puguin deduir pel context.
- Personatges diversos i sense estereotips de gènere ni culturals.
- Un final que convidi a conversar.
Després del text, afegeix una llista de les paraules noves i una activitat breu de vocabulari.`,
    consell: "Llegeix sempre el text abans de donar-lo: revisa que les dades siguin certes si és un text expositiu.",
    etic: ETIC_REVISA
  },
  {
    id: "c03",
    titol: "Vocabulari en context",
    area: "totes", cicles: ["mitja", "superior"], tipus: "comprensio",
    objectiu: "Treballar el vocabulari específic d'una unitat de manera significativa.",
    prompt: `Tinc aquesta llista de paraules de la unitat de [tema] per a [curs]: [llista de paraules].
Per a cada paraula, crea:
- Una definició amb paraules senzilles.
- Una frase d'exemple propera a la vida de l'alumnat.
- Una paraula de la mateixa família o un sinònim.
Al final, proposa dues activitats breus per practicar-les (un joc oral i una activitat escrita).`,
    consell: "Demana també que t'ho torni en format de targetes per retallar o per a un mural de paraules.",
    etic: ETIC_REVISA
  },
  {
    id: "c04",
    titol: "Comprensió de problemes matemàtics",
    area: "mates", cicles: ["mitja", "superior"], tipus: "comprensio",
    objectiu: "Ajudar a entendre l'enunciat d'un problema abans de calcular.",
    prompt: `Actua com a mestre o mestra de matemàtiques que prioritza la comprensió.
Aquest és un problema per a [curs]:
"""
[enunciat del problema]
"""
Proposa'm una guia de preguntes per ajudar l'alumnat a entendre'l abans de fer cap operació:
1. Què explica la situació?
2. Quines dades hi ha i quines són necessàries?
3. Què ens pregunten?
4. Com ho podríem representar (dibuix, esquema, material)?
5. Quina resposta aproximada esperem?
Afegeix dues variants del problema: una amb nombres més senzills i una altra amb una dada sobrera.`,
    consell: "Projecta només l'enunciat i fes les preguntes oralment. Deixa que l'alumnat expliqui el problema amb les seves paraules.",
    etic: ETIC_REVISA
  },

  // ───────────── PROJECTES ─────────────
  {
    id: "pr01",
    titol: "Pluja d'idees de projectes",
    area: "totes", cicles: ["inicial", "mitja", "superior"], tipus: "projectes",
    objectiu: "Obtenir idees de projectes interdisciplinaris a partir d'un interès del grup.",
    prompt: `Actua com a coordinador o coordinadora pedagògica experta en aprenentatge basat en projectes.
El grup de [curs] està interessat en [interès del grup].
Proposa [nombre d'idees] idees de projecte. Per a cada una:
- Títol i pregunta generadora.
- Àrees implicades.
- Producte final i públic real.
- Una sortida, visita o persona experta que hi podria col·laborar (genèrica).
- Dificultat d'organització: baixa, mitjana o alta.`,
    consell: "Presenta tres de les idees a l'alumnat i deixa que votin: la implicació augmenta molt.",
    etic: ETIC_REVISA
  },
  {
    id: "pr02",
    titol: "Planificació d'un projecte en fases",
    area: "totes", cicles: ["mitja", "superior"], tipus: "projectes",
    objectiu: "Organitzar un projecte en fases amb tasques, rols i temps.",
    prompt: `Vull fer el projecte «[títol del projecte]» amb [curs] durant [nombre de setmanes] setmanes.
Organitza'l en aquestes fases: descobrim, investiguem, creem, compartim i reflexionem.
Per a cada fase: objectius, tasques de l'alumnat, rols dins dels grups cooperatius, recursos i evidències per a l'avaluació.
Afegeix un diari de projecte senzill perquè cada grup apunti què ha fet cada dia.`,
    consell: "Revisa que la càrrega de cada setmana sigui realista i guarda espai per als imprevistos.",
    etic: ETIC_REVISA
  },
  {
    id: "pr03",
    titol: "Preguntes per investigar",
    area: "medi", cicles: ["mitja", "superior"], tipus: "projectes",
    objectiu: "Ajudar l'alumnat a formular preguntes d'investigació bones.",
    prompt: `Estem investigant sobre [tema] a [curs].
Les preguntes que ha fet el grup són: [preguntes de l'alumnat].
1. Classifica-les en preguntes tancades (resposta curta) i obertes (cal investigar).
2. Proposa com transformar les tancades en obertes.
3. Suggereix quines fonts adequades a l'edat podríem consultar per a cada pregunta (tipus de font, sense inventar títols concrets).
4. Proposa un experiment o observació senzilla per a almenys una pregunta.`,
    consell: "Les preguntes de l'alumnat són molt valuoses: copia-les tal com les han dit, però sense escriure qui les ha fet.",
    etic: ETIC_DADES
  },
  {
    id: "pr04",
    titol: "Experiment científic segur",
    area: "medi", cicles: ["inicial", "mitja", "superior"], tipus: "projectes",
    objectiu: "Dissenyar un experiment senzill, segur i amb materials quotidians.",
    prompt: `Proposa un experiment per a [curs] que ajudi a comprendre [fenomen o concepte].
Condicions:
- Materials barats i fàcils de trobar a l'escola o a casa.
- Cap risc: res de foc, productes tòxics ni objectes tallants.
- Durada màxima de [durada] minuts.
Inclou: hipòtesi que pot fer l'alumnat, passos, què observarem, explicació científica adaptada a l'edat i una fitxa de registre.`,
    consell: "Prova l'experiment tu abans de fer-lo a classe: les IA de vegades proposen resultats que no passen a la realitat.",
    etic: "Comprova sempre la seguretat de l'experiment. " + ETIC_REVISA
  },

  // ───────────── RETROACCIÓ ─────────────
  {
    id: "r01",
    titol: "Retroacció a un text de l'alumnat",
    area: "llengua", cicles: ["mitja", "superior"], tipus: "retroaccio",
    objectiu: "Rebre propostes de comentaris constructius sobre una redacció, sense dades personals.",
    prompt: `Actua com a mestre o mestra de llengua que dona retroacció formativa i amable.
Aquest és un text escrit per un alumne o alumna de [curs]. L'objectiu de la tasca era: [objectiu de la tasca].
"""
[text de l'alumne, sense nom ni dades personals]
"""
Fes:
1. Dos punts forts concrets, amb una cita del text.
2. Dues propostes de millora prioritàries (no més), explicades de manera que les pugui entendre un infant de [curs].
3. Una pregunta que l'ajudi a reescriure una part del text.
No corregeixis tot el text; centra't en l'objectiu de la tasca.`,
    consell: "Fes servir la resposta com a esborrany: la teva retroacció final ha de tenir la teva veu i el coneixement que tens de l'infant.",
    etic: "Esborra el nom, la data, el nom de l'escola i qualsevol detall personal del text abans d'enganxar-lo (familiars, adreces, llocs concrets). " + ETIC_REVISA
  },
  {
    id: "r02",
    titol: "Comentaris per a l'informe trimestral",
    area: "totes", cicles: ["inicial", "mitja", "superior"], tipus: "retroaccio",
    objectiu: "Redactar comentaris d'informe clars, positius i orientats a la millora.",
    prompt: `Ajuda'm a redactar un comentari d'informe d'unes [nombre de paraules] paraules per a un alumne o alumna de [curs] a l'àrea de [àrea].
Aspectes que ha assolit: [aspectes assolits].
Aspectes que ha de millorar: [aspectes a millorar].
To: proper, respectuós i en positiu, adreçat a la família.
Acaba amb una proposta concreta que la família pugui fer a casa.
No facis servir etiquetes ni diagnòstics.`,
    consell: "Escriu els aspectes amb les teves paraules i demana tres versions: tria la que s'assembli més a com escrius tu.",
    etic: ETIC_DADES
  },
  {
    id: "r03",
    titol: "Correcció d'errors amb pistes",
    area: "llengua", cicles: ["mitja", "superior"], tipus: "retroaccio",
    objectiu: "Donar pistes perquè l'alumnat trobi i corregeixi els propis errors ortogràfics.",
    prompt: `Aquest és un fragment escrit per algú de [curs]:
"""
[fragment, sense dades personals]
"""
No el corregeixis directament. Fes:
1. Una llista dels errors agrupats per tipus (accentuació, majúscules, b/v, puntuació…).
2. Per a cada tipus, una pista o pregunta que ajudi a trobar l'error sense donar la solució.
3. Una mini-regla fàcil de recordar per al tipus d'error més freqüent.`,
    consell: "Centra't en un sol tipus d'error per sessió: així la millora és visible.",
    etic: ETIC_DADES
  },
  {
    id: "r04",
    titol: "Retroacció a una resolució de problemes",
    area: "mates", cicles: ["mitja", "superior"], tipus: "retroaccio",
    objectiu: "Analitzar el raonament d'una resolució matemàtica i proposar preguntes de millora.",
    prompt: `Actua com a mestre o mestra de matemàtiques que valora el procés, no només el resultat.
Problema: [enunciat].
Resolució d'un alumne o alumna de [curs] (sense dades personals):
"""
[resolució]
"""
Analitza:
- Quina estratègia ha fet servir.
- On hi ha l'error, si n'hi ha, i quina idea prèvia el pot explicar.
- Dues preguntes per fer-li que l'ajudin a adonar-se'n per si mateix o mateixa.
- Una activitat breu per reforçar aquest punt.`,
    consell: "Les preguntes funcionen millor que les correccions: deixa que l'infant expliqui el seu raonament en veu alta.",
    etic: ETIC_DADES
  },

  // ───────────── FAMÍLIES ─────────────
  {
    id: "f01",
    titol: "Correu a les famílies sobre una sortida",
    area: "tutoria", cicles: ["inicial", "mitja", "superior"], tipus: "families",
    objectiu: "Redactar una comunicació clara i amable amb tota la informació pràctica.",
    prompt: `Redacta un missatge per a les famílies de [curs] per informar d'una sortida.
Dades:
- Destinació: [destinació].
- Data i horari: [data i horari].
- Què cal portar: [material].
- Cost i forma de pagament: [cost].
- Data límit per retornar l'autorització: [data límit].
To proper i formal. Estructura amb títols curts i llista de punts perquè es llegeixi fàcilment al mòbil.
Acaba amb una salutació cordial i deixa un espai per a la signatura de la tutoria.`,
    consell: "Demana també una versió resumida de tres línies per a missatgeria i, si cal, una traducció a les llengües de les famílies.",
    etic: "No incloguis noms de famílies ni d'alumnes al missatge. Revisa les dades pràctiques (hores, imports) abans d'enviar-lo."
  },
  {
    id: "f02",
    titol: "Preparar una entrevista amb una família",
    area: "tutoria", cicles: ["inicial", "mitja", "superior"], tipus: "families",
    objectiu: "Estructurar una entrevista de tutoria amb un to respectuós i constructiu.",
    prompt: `Actua com a tutor o tutora amb experiència en comunicació amb famílies.
Vull preparar una entrevista amb la família d'un alumne o alumna de [curs].
Temes que vull tractar (en termes generals): [temes].
Proposa:
1. Una estructura de l'entrevista en 5 parts (benvinguda, punts forts, aspectes a millorar, acords, tancament).
2. Frases d'inici per a cada part.
3. Com reaccionar si la família es mostra preocupada o en desacord.
4. Una graella senzilla per anotar els acords.`,
    consell: "Comença sempre pels punts forts i acaba amb acords concrets i revisables.",
    etic: ETIC_DADES
  },
  {
    id: "f03",
    titol: "Explicar una metodologia a les famílies",
    area: "tutoria", cicles: ["inicial", "mitja", "superior"], tipus: "families",
    objectiu: "Fer entenedora a les famílies una metodologia o un canvi a l'aula.",
    prompt: `Explica a les famílies de [curs], en un text de menys de [nombre de paraules] paraules, què és [metodologia o projecte] i per què el fem.
Inclou:
- Què faran els infants a l'aula.
- Quins beneficis té per al seu aprenentatge.
- Com poden col·laborar des de casa.
- Una pregunta freqüent amb la resposta.
Evita els tecnicismes pedagògics o explica'ls amb un exemple.`,
    consell: "Es pot fer servir per a la reunió d'inici de curs o per al blog de l'escola.",
    etic: ETIC_REVISA
  },
  {
    id: "f04",
    titol: "Missatge en diverses llengües",
    area: "tutoria", cicles: ["inicial", "mitja", "superior"], tipus: "families",
    objectiu: "Traduir avisos breus mantenint un to proper i comprensible.",
    prompt: `Tradueix aquest avís per a les famílies a [llengües].
"""
[avís en català]
"""
Mantén un to proper i senzill. Si hi ha alguna expressió pròpia del sistema educatiu (per exemple «colònies» o «menjador»), explica-la breument entre parèntesis.
Presenta cada traducció amb el nom de la llengua com a títol, i el text original en català al principi.`,
    consell: "Si pots, demana a una persona que parli la llengua que en revisi la traducció, sobretot en avisos importants.",
    etic: "No hi posis dades personals. Les traduccions automàtiques poden tenir errors: revisa-les en comunicacions delicades."
  },

  // ───────────── NEE I INCLUSIÓ ─────────────
  {
    id: "n01",
    titol: "Adaptar una activitat per a NEE",
    area: "totes", cicles: ["inicial", "mitja", "superior"], tipus: "nee",
    objectiu: "Obtenir idees d'adaptació d'una activitat segons unes necessitats descrites en termes generals.",
    prompt: `Actua com a mestre o mestra d'educació especial.
Tinc aquesta activitat per a [curs]:
"""
[descripció de l'activitat]
"""
Proposa adaptacions perquè hi pugui participar alumnat amb [tipus de necessitat, en termes generals: dificultats d'atenció, de lectura, motrius…].
Organitza les propostes en: accés (materials i espai), presentació de la informació, resposta de l'alumne i temps.
Prioritza adaptacions que també beneficiïn la resta del grup.`,
    consell: "Contrasta les idees amb l'equip d'atenció a la diversitat o amb el servei educatiu de la zona.",
    etic: "Descriu la necessitat de manera genèrica. No escriguis mai diagnòstics concrets lligats a un infant identificable ni informes mèdics."
  },
  {
    id: "n02",
    titol: "Agenda visual i anticipació",
    area: "tutoria", cicles: ["inicial", "mitja"], tipus: "nee",
    objectiu: "Crear una agenda visual del dia o d'una activitat per afavorir l'anticipació.",
    prompt: `Crea una agenda visual per a [moment o activitat] a [curs].
Vull entre [nombre de passos] passos.
Per a cada pas: un emoji, una paraula clau en majúscules i una frase molt curta.
Afegeix suggeriments per indicar els canvis imprevistos (per exemple un símbol de «canvi») i com treballar-la amb tot el grup.`,
    consell: "Les agendes visuals ajuden tot el grup, no només l'alumnat amb necessitats específiques. Fes-la servir cada dia.",
    etic: ETIC_REVISA
  },
  {
    id: "n03",
    titol: "Història social",
    area: "tutoria", cicles: ["inicial", "mitja", "superior"], tipus: "nee",
    objectiu: "Escriure una història social per anticipar una situació nova (sortida, simulacre, canvi d'aula…).",
    prompt: `Escriu una història social breu per ajudar infants de [curs] a anticipar aquesta situació: [situació].
Pautes:
- En primera persona i en present.
- Frases descriptives (què passarà), de perspectiva (com se senten els altres) i de guia (què puc fer jo).
- Màxim [nombre de frases] frases i to tranquil·litzador.
- Indica una il·lustració senzilla per a cada frase (descrita, no cal generar-la).`,
    consell: "Llegeix-la uns quants dies abans de la situació i torna-hi just abans.",
    etic: ETIC_DADES
  },
  {
    id: "n04",
    titol: "Altes capacitats: ampliar sense «més del mateix»",
    area: "totes", cicles: ["mitja", "superior"], tipus: "nee",
    objectiu: "Proposar reptes d'enriquiment en profunditat, no més exercicis repetitius.",
    prompt: `Actua com a especialista en altes capacitats.
Al grup de [curs] estem treballant [tema].
Proposa tres activitats d'enriquiment per a l'alumnat que necessita més repte:
- Una que aprofundeixi (anar més enllà en el mateix contingut).
- Una que connecti amb una altra àrea o amb un problema real.
- Una de creativa o d'investigació oberta.
Indica com es pot fer de manera autònoma i com compartir-la amb el grup perquè aporti valor a tothom.`,
    consell: "Evita donar «més fitxes»: el repte ha de ser qualitativament diferent.",
    etic: ETIC_DADES
  },

  // ───────────── JOCS I REPTES ─────────────
  {
    id: "j01",
    titol: "Escape room a l'aula",
    area: "totes", cicles: ["mitja", "superior"], tipus: "jocs",
    objectiu: "Dissenyar un joc d'escapada amb proves vinculades als continguts.",
    prompt: `Dissenya un escape room per a [curs] sobre [tema], per jugar en grups de [nombre] durant [durada] minuts.
Inclou:
- Una història inicial breu i motivadora.
- [nombre de proves] proves encadenades: cada una dona un codi o pista per a la següent.
- Les solucions de cada prova.
- Materials senzills (paper, sobres, cadenats de números opcionals).
- Pistes d'ajuda per si un grup es bloqueja.`,
    consell: "Prova-ho amb un company o companya abans: sovint les proves són més difícils del que sembla.",
    etic: ETIC_REVISA
  },
  {
    id: "j02",
    titol: "Joc de preguntes tipus concurs",
    area: "totes", cicles: ["inicial", "mitja", "superior"], tipus: "jocs",
    objectiu: "Crear un concurs de repàs per jugar en equips.",
    prompt: `Crea un concurs de repàs sobre [tema] per a [curs].
Organitza'l en 4 categories ([categories]) i 3 nivells de dificultat (100, 200 i 300 punts).
Per a cada casella: pregunta i resposta.
Afegeix una prova final per a tots els equips i unes normes de joc que fomentin la col·laboració (per exemple, l'equip pot consultar-se 20 segons).`,
    consell: "Projecta el tauler a la pantalla digital i deixa que els equips triïn la casella per torns.",
    etic: ETIC_REVISA
  },
  {
    id: "j03",
    titol: "Reptes matemàtics diaris",
    area: "mates", cicles: ["inicial", "mitja", "superior"], tipus: "jocs",
    objectiu: "Tenir una col·lecció de reptes curts per començar el dia.",
    prompt: `Crea [nombre de reptes] reptes matemàtics curts per a [curs], un per a cada dia.
Barreja tipus: càlcul mental, lògica, geometria, estimació, patrons i problemes oberts amb més d'una solució.
Cada repte s'ha de poder resoldre en 5 minuts. Indica la solució i una pregunta de «Com ho has pensat?» per compartir estratègies.`,
    consell: "Feu una posada en comú breu: compartir estratègies diferents és el que més fa aprendre.",
    etic: ETIC_REVISA
  },
  {
    id: "j04",
    titol: "Gimcana o joc motriu amb contingut",
    area: "ef", cicles: ["inicial", "mitja", "superior"], tipus: "jocs",
    objectiu: "Combinar el moviment amb el repàs d'un contingut d'una altra àrea.",
    prompt: `Actua com a mestre o mestra d'educació física.
Dissenya una gimcana per a [curs] al pati o al gimnàs que combini activitat física amb el repàs de [contingut d'una altra àrea].
Inclou: [nombre d'estacions] estacions, què es fa a cada una (moviment i repte), material, mesures de seguretat i adaptacions per a alumnat amb mobilitat reduïda.
Que sigui cooperativa: guanya el grup si tots els equips arriben al final.`,
    consell: "Pensa en la inclusió des del principi: cada estació ha de tenir una versió accessible.",
    etic: ETIC_REVISA
  },
  {
    id: "j05",
    titol: "Joc de rol o dramatització",
    area: "medi", cicles: ["mitja", "superior"], tipus: "jocs",
    objectiu: "Fer viure un fet històric o social a través de personatges.",
    prompt: `Crea una dramatització per a [curs] sobre [fet o situació].
Escriu [nombre de personatges] targetes de personatge (inventats, amb rol, objectiu i una informació secreta).
Inclou una situació inicial, un conflicte que s'ha de resoldre parlant i preguntes per a la reflexió final sobre els punts de vista.`,
    consell: "Fes que l'alumnat canviï de rol en una segona ronda: ajuda a entendre altres perspectives.",
    etic: ETIC_REVISA
  },

  // ───────────── CREATIVITAT I ALTRES ÀREES ─────────────
  {
    id: "cr01",
    titol: "Inici d'històries per escriure",
    area: "llengua", cicles: ["inicial", "mitja", "superior"], tipus: "creativitat",
    objectiu: "Generar inicis i propostes d'escriptura creativa motivadores.",
    prompt: `Proposa [nombre] inicis d'història per a infants de [curs] que estan treballant [tipus de text].
Cada inici ha de tenir com a màxim tres frases i acabar amb un moment d'intriga.
Varia els escenaris i els personatges (diversitat de cultures, capacitats i famílies, sense estereotips).
Afegeix per a cada un tres «cartes sorpresa» (un objecte, un personatge, un problema) que l'alumnat pugui incorporar.`,
    consell: "Fes-ho en forma de dau o de cartes: l'atzar motiva a escriure.",
    etic: ETIC_REVISA
  },
  {
    id: "cr02",
    titol: "Activitat d'educació artística a partir d'una obra",
    area: "arts", cicles: ["inicial", "mitja", "superior"], tipus: "creativitat",
    objectiu: "Dissenyar una activitat plàstica inspirada en un artista o un moviment.",
    prompt: `Actua com a mestre o mestra d'educació visual i plàstica.
Proposa una activitat per a [curs] inspirada en [artista o moviment artístic].
Inclou:
- Una breu explicació de l'artista o moviment adaptada a l'edat (comprova que les dades siguin certes).
- Tres preguntes per mirar una obra de manera activa.
- Una proposta de creació amb materials senzills de l'aula.
- Una manera d'exposar i comentar els treballs.`,
    consell: "Mostra les obres originals des de fonts oficials (webs de museus) en lloc d'imatges generades.",
    etic: "No demanis a la IA que imiti l'estil d'un artista viu per publicar-ho. " + ETIC_REVISA
  },
  {
    id: "cr03",
    titol: "Cançó o rima per memoritzar",
    area: "arts", cicles: ["inicial", "mitja"], tipus: "creativitat",
    objectiu: "Crear una cançó o rodolí que ajudi a recordar un contingut.",
    prompt: `Escriu una cançó curta o un rodolí per ajudar infants de [curs] a recordar [contingut].
Pautes: [nombre d'estrofes] estrofes de 4 versos, rima fàcil, ritme regular i una tornada que es repeteixi.
Proposa també uns gestos o moviments per acompanyar cada estrofa.
Comprova que la informació científica o gramatical que hi aparegui sigui correcta.`,
    consell: "Pots posar-hi la melodia d'una cançó popular tradicional que ja coneguin.",
    etic: ETIC_REVISA
  },
  {
    id: "cr04",
    titol: "Conversa en anglès per a l'aula",
    area: "angles", cicles: ["inicial", "mitja", "superior"], tipus: "creativitat",
    objectiu: "Crear diàlegs i situacions comunicatives senzilles en llengua estrangera.",
    prompt: `Act as a primary school English teacher.
Create a short dialogue for [curs] students (level [nivell]) about [tema].
Requirements:
- [nombre de línies] lines, two or three characters with neutral names.
- Use these target words and structures: [vocabulari i estructures].
- Add a picture-based vocabulary list (with emojis) and a role-play card for each character.
Write the teacher's instructions in Catalan.`,
    consell: "Barrejar instruccions en català i el resultat en anglès funciona bé: la IA entén les dues llengües.",
    etic: ETIC_REVISA
  },
  {
    id: "cr05",
    titol: "Dinàmica de cohesió de grup",
    area: "tutoria", cicles: ["inicial", "mitja", "superior"], tipus: "creativitat",
    objectiu: "Proposar dinàmiques per millorar el clima i la convivència a l'aula.",
    prompt: `Actua com a tutor o tutora amb experiència en educació emocional.
El grup de [curs] necessita treballar [aspecte de convivència, en termes generals: escolta, cooperació, gestió de conflictes…].
Proposa tres dinàmiques de [durada] minuts:
- Objectiu de cada dinàmica.
- Desenvolupament pas a pas.
- Preguntes per a la reflexió final.
- Com adaptar-la si hi ha infants que no volen participar.`,
    consell: "Fes que la participació sigui sempre voluntària i respectuosa; no cal exposar ningú davant del grup.",
    etic: ETIC_DADES
  },
  {
    id: "cr06",
    titol: "Pensament crític davant la IA",
    area: "totes", cicles: ["mitja", "superior"], tipus: "creativitat",
    objectiu: "Treballar amb l'alumnat què és la IA, com s'equivoca i com fer-ne un ús responsable.",
    prompt: `Actua com a formador o formadora en alfabetització mediàtica i IA per a primària.
Dissenya una sessió de [durada] minuts per a [curs] perquè l'alumnat entengui que:
- La intel·ligència artificial pot cometre errors i inventar informació.
- Cal contrastar la informació en altres fonts.
- No s'han de compartir dades personals amb cap aplicació.
Inclou una activitat on el grup detecti errors en un text que conté [nombre] dades falses sobre [tema], i el text en qüestió amb les solucions a part.`,
    consell: "Revisa la normativa d'edat de les eines: moltes no permeten l'ús directe per part d'infants. La sessió es pot fer sense que l'alumnat faci servir cap eina.",
    etic: "L'alumnat de primària no ha de fer servir directament eines d'IA que exigeixin edat mínima o registre. " + ETIC_REVISA
  }
];
