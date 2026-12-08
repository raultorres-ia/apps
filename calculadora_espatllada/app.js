"use strict";

const nivells = [
  { maxim: 100, ops: "+-", xifres: [1], avaries: [0] },
  { maxim: 1000, ops: "+-*", xifres: [2], avaries: [0] },
  { maxim: 1000, ops: "+-*/", xifres: [2, 3], avaries: [1] },
  { maxim: 10000, ops: "+-*/", xifres: [2, 3], avaries: [1] }
];
const operacions = {
  "+": { signe: "+" },
  "-": { signe: "−" },
  "*": { signe: "×" },
  "/": { signe: "÷" }
};
const xifres = "0123456789";
const totalReptes = 10;
const limitEntrada = 7;
const idiomes = { ca: "ca-ES", es: "es-ES" };
let idioma = "ca";
let nombre = new Intl.NumberFormat("ca-ES");
const t = (clau, ...dades) => {
  const text = textos[idioma][clau];
  return typeof text === "function" ? text(...dades) : text;
};
const tria = llista => llista[Math.floor(Math.random() * llista.length)];
const mostraNombre = valor => nombre.format(valor);

function barreja(llista) {
  const copia = [...llista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function calcula(a, op, b) {
  let valor;
  switch (op) {
    case "+": valor = a + b; break;
    case "-": valor = a - b; break;
    case "*": valor = a * b; break;
    case "/":
      if (b === 0) return { error: "divZero" };
      if (a % b !== 0) return { error: "noExacta" };
      valor = a / b;
      break;
    default: return { error: "triaOp" };
  }
  if (!Number.isSafeInteger(valor) || Math.abs(valor) >= 10 ** limitEntrada) {
    return { error: "massaGran" };
  }
  return { valor };
}

function teXifresDisponibles(valor, rotas) {
  return [...String(valor)].every(xifra => !rotas.includes(xifra));
}

function validaRepte(repte, nivell) {
  const { objectiu, rotas, solucio: { a, op, b } } = repte;
  return objectiu > 0 && objectiu <= nivell.maxim
    && !teXifresDisponibles(objectiu, rotas)
    && teXifresDisponibles(a, rotas) && teXifresDisponibles(b, rotas)
    && nivell.ops.includes(op) && !rotas.includes(op)
    && calcula(a, op, b).valor === objectiu;
}

function generaRepte(nivell, usats = new Set()) {
  const preferit = Math.floor(nivell.maxim / 5);
  for (let intent = 0; intent < 1500; intent++) {
    const rotas = barreja(xifres).slice(0, tria(nivell.xifres))
      .concat(barreja(nivell.ops).slice(0, tria(nivell.avaries)));
    const ops = [...nivell.ops].filter(op => !rotas.includes(op));
    const op = tria(ops);
    const enter = maxim => 1 + Math.floor(Math.random() * Math.max(1, maxim));
    let a = enter(nivell.maxim);
    let b = enter(nivell.maxim);
    if (op === "*") {
      b = enter(18);
      a = enter(Math.floor(nivell.maxim / b));
    }
    if (op === "/") {
      b = 2 + enter(10);
      a = enter(nivell.maxim) * b;
    }
    if (b < 2 && (op === "*" || op === "/")) continue;
    const objectiu = calcula(a, op, b).valor;
    const repte = { objectiu, rotas, solucio: { a, op, b } };
    if ((objectiu >= preferit || intent >= 700) && !usats.has(objectiu) && validaRepte(repte, nivell)) return repte;
  }
  // La reserva propone sumas distintas y comprueba cada una con las mismas reglas.
  for (let a = 1; a < nivell.maxim; a++) {
    for (let b = 2; b <= 19 && a + b <= nivell.maxim; b++) {
      const objectiu = a + b;
      if (usats.has(objectiu)) continue;
      const candidates = [...xifres].filter(xifra => !String(a).includes(xifra) && !String(b).includes(xifra));
      const necessaria = candidates.find(xifra => String(objectiu).includes(xifra));
      if (!necessaria) continue;
      const quantitat = tria(nivell.xifres);
      const rotas = [necessaria, ...barreja(candidates.filter(xifra => xifra !== necessaria)).slice(0, quantitat - 1)]
        .concat(barreja([...nivell.ops].filter(op => op !== "+")).slice(0, tria(nivell.avaries)));
      const repte = { objectiu, rotas, solucio: { a, op: "+", b } };
      if (validaRepte(repte, nivell)) return repte;
    }
  }
  throw new Error(t("senseRepte"));
}

function generaRonda(nivell) {
  const usats = new Set();
  return Array.from({ length: totalReptes }, () => {
    const repte = generaRepte(nivell, usats);
    usats.add(repte.objectiu);
    return repte;
  });
}

function novaEntrada() {
  return { escrit: "", esquerra: null, op: null, valor: 0, complet: false };
}

const ui = Object.fromEntries([...document.querySelectorAll("[id]")].map(element => [element.id, element]));
const tecles = new Map();
const nomTecla = clau => operacions[clau] ? t("ops")[clau][0] : t("tecla")[clau] || clau;
let partida;
let entrada;
let repte;
let tancat = true;
let pistes;
let passos;
let interval;
let termini;
let contextSo;
let veu;
let missatge = ["pregunta"];
let ajuda = null;
let historial = [];

function guardaOpcio(id, classe) {
  const aplica = () => {
    if (classe) document.documentElement.classList.toggle(classe, ui[id].checked);
  };
  try { ui[id].checked = localStorage.getItem("calculadora-" + id) === "1"; } catch {}
  aplica();
  ui[id].addEventListener("change", () => {
    aplica();
    try { localStorage.setItem("calculadora-" + id, ui[id].checked ? "1" : "0"); } catch {}
  });
}

function sona(tipus) {
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (ui.silenci.checked || !Audio) return;
  try {
    contextSo ||= new Audio();
    if (contextSo.state === "suspended") contextSo.resume().catch(() => {});
    const frequencia = tipus === "be" ? [523, 659, 784] : tipus === "error" ? [220] : [390];
    frequencia.forEach((hz, index) => {
      const oscilador = contextSo.createOscillator();
      const volum = contextSo.createGain();
      const ara = contextSo.currentTime + index * .085;
      oscilador.frequency.value = hz;
      volum.gain.setValueAtTime(.055, ara);
      volum.gain.exponentialRampToValueAtTime(.001, ara + .11);
      oscilador.connect(volum).connect(contextSo.destination);
      oscilador.start(ara);
      oscilador.stop(ara + .12);
    });
  } catch {}
}

function actualitzaVeu() {
  const veus = window.speechSynthesis?.getVoices() || [];
  const locals = veus.filter(item => item.localService && new RegExp("^" + idioma + "(?:[-_]|$)", "i").test(item.lang));
  veu = locals.find(item => new RegExp("^" + idioma + "[-_]es$", "i").test(item.lang)) || locals[0];
  ui.escolta.hidden = !veu;
}

function textAvaria() {
  return t("avaria", repte.rotas.map(clau => operacions[clau]?.signe || clau).join(", "));
}

function pintaTecles() {
  for (const [clau, boto] of tecles) {
    const trencada = repte.rotas.includes(clau);
    const desactivada = operacions[clau] && !nivells[partida.nivell].ops.includes(clau);
    boto.hidden = Boolean(desactivada);
    boto.classList.toggle("trencada", trencada);
    boto.querySelector(".icona").hidden = !trencada;
    boto.setAttribute("aria-label", nomTecla(clau) + (trencada ? t("teclaEspatllada") : ""));
    boto.setAttribute("aria-disabled", String(trencada || tancat));
  }
  const ops = [...nivells[partida.nivell].ops];
  for (const [index, fila] of [["7", "8", "9", 0], ["4", "5", "6", 1], ["1", "2", "3", 2], ["C", "0", "⌫", 3], ["="]].entries()) {
    fila.forEach((clau, columna) => {
      const boto = tecles.get(typeof clau === "number" ? ops[clau] : clau);
      if (boto) boto.style.gridArea = clau === "=" ? "5 / 1 / 6 / 5" : (index + 1) + " / " + (columna + 1);
    });
  }
}

function pintaPantalla() {
  ui.expressio.textContent = entrada.op === null ? "" : mostraNombre(entrada.esquerra) + " " + operacions[entrada.op].signe;
  ui.resultat.textContent = entrada.escrit || mostraNombre(entrada.op === null ? entrada.valor : entrada.esquerra);
  ui.resultat.setAttribute("aria-label", entrada.op === null ? t("pantalla")
    : t("pantalla") + ". " + mostraNombre(entrada.esquerra) + ", " + nomTecla(entrada.op));
}

// Els missatges es desen com a [clau, ...dades] per poder-los tornar a escriure en l’altre idioma.
function avisa(text, tipus) {
  missatge = text;
  pintaMissatges();
  if (tipus) sona(tipus);
}

function posaAjuda(text) {
  ajuda = text;
  pintaMissatges();
}

function pintaMissatges() {
  const escriu = ([clau, ...dades]) => clau === "anima"
    ? t("anima")[dades[0] % t("anima").length] + (dades[1] ? t("extra") : "")
    : t(clau, ...dades.map(dada => typeof dada === "number" ? mostraNombre(dada) : dada));
  ui.missatge.textContent = escriu(missatge);
  ui.ajuda.textContent = !ajuda ? ""
    : ajuda[0] === "solucio" ? t("solucio", textCalcul(...ajuda.slice(1)))
    : ajuda[0] === "idea" ? t("ops")[ajuda[1]][1]
    : t("pistaPas", mostraNombre(ajuda[1]), operacions[ajuda[2]].signe);
}

function tancaRepte(estat) {
  tancat = true;
  clearInterval(interval);
  pintaTecles();
  ui.pista1.disabled = true;
  ui.pista2.disabled = true;
  ui.solucio.disabled = true;
  ui.continua.hidden = false;
  ui.continua.textContent = t(partida.index === totalReptes - 1 ? "resum" : "seguent");
  if (estat === "be") {
    partida.encerts++;
    const extra = partida.nivell === 3 && passos === 1 && pistes === 0;
    partida.estrelles += 1 + Number(extra);
    avisa(["anima", partida.index, extra], "be");
  } else {
    avisa([estat === "temps" ? "acabaTemps" : "acabaSolucio"]);
    posaAjuda(["solucio", repte.solucio.a, repte.solucio.op, repte.solucio.b, repte.objectiu]);
  }
  ui.continua.focus();
}

function textCalcul(a, op, b, valor) {
  return mostraNombre(a) + " " + operacions[op].signe + " " + mostraNombre(b) + " = " + mostraNombre(valor);
}

function pintaHistorial() {
  ui.historial.replaceChildren(...historial.map(pas => {
    const element = document.createElement("li");
    element.textContent = textCalcul(...pas);
    return element;
  }));
  ui.historial.scrollTop = ui.historial.scrollHeight;
  ui.buit.hidden = historial.length > 0;
}

function resol() {
  const { esquerra, op, escrit } = entrada;
  const valor = escrit === "" ? entrada.valor : Number(escrit);
  if (!op) {
    avisa(["faltenNombres"]);
    return false;
  }
  if (escrit === "") {
    avisa(["segonNombre"]);
    return false;
  }
  const resultat = calcula(esquerra, op, valor);
  if (resultat.error) {
    avisa([resultat.error], "error");
    return false;
  }
  historial.push([esquerra, op, valor, resultat.valor]);
  pintaHistorial();
  passos++;
  entrada = { ...novaEntrada(), valor: resultat.valor, complet: true };
  pintaPantalla();
  if (resultat.valor === repte.objectiu) tancaRepte("be");
  else avisa(["resultatParcial", resultat.valor], "tecla");
  return true;
}

function prem(clau) {
  if (tancat) return;
  if (operacions[clau] && !nivells[partida.nivell].ops.includes(clau)) {
    avisa(["opNoNivell"]);
    return;
  }
  if (repte.rotas.includes(clau)) {
    avisa(["teclaTrencada"], "error");
    return;
  }
  if (clau === "=") {
    resol();
    return;
  }
  if (clau === "C") entrada = novaEntrada();
  else if (clau === "⌫") {
    if (entrada.escrit !== "") entrada.escrit = entrada.escrit.slice(0, -1);
    else if (entrada.op) entrada = { ...novaEntrada(), valor: entrada.esquerra, complet: true };
  } else if (operacions[clau]) {
    if (entrada.op && entrada.escrit !== "" && (!resol() || tancat)) return;
    if (entrada.escrit === "" && entrada.esquerra === null && !entrada.complet) {
      avisa(["primerNombre"]);
      return;
    }
    entrada.esquerra = entrada.escrit !== "" ? Number(entrada.escrit) : (entrada.esquerra ?? entrada.valor);
    entrada.op = clau;
    entrada.escrit = "";
  } else {
    if (entrada.complet && !entrada.op) entrada = novaEntrada();
    if (entrada.escrit.length >= limitEntrada) {
      avisa(["massaXifres", limitEntrada]);
      return;
    }
    entrada.escrit = (entrada.escrit === "0" ? "" : entrada.escrit) + clau;
  }
  pintaPantalla();
  sona("tecla");
}

function donaPista(numero) {
  if (tancat || numero > pistes + 1) return;
  if (numero > pistes) {
    pistes = numero;
    partida.pistes++;
  }
  const { a, op } = repte.solucio;
  posaAjuda(numero === 1 ? ["idea", op] : ["pas", a, op]);
  ui.pista2.disabled = pistes < 1;
  ui.solucio.disabled = pistes < 2;
}

function actualitzaTemps() {
  const segons = Math.max(0, Math.ceil((termini - Date.now()) / 1000));
  ui.rellotge.textContent = t("temps", segons);
  if (segons === 0) tancaRepte("temps");
}

function obreRepte() {
  repte = partida.reptes[partida.index];
  pistes = 0;
  passos = 0;
  tancat = false;
  entrada = novaEntrada();
  ui.progres.textContent = t("progres", partida.index + 1, totalReptes);
  ui.objectiu.textContent = mostraNombre(repte.objectiu);
  ui.avaria.textContent = textAvaria();
  historial = [];
  pintaHistorial();
  ui.continua.hidden = true;
  ui.pista1.disabled = false;
  ui.pista2.disabled = true;
  ui.solucio.disabled = true;
  ui.rellotge.hidden = !partida.temps;
  ajuda = null;
  avisa(["pregunta"]);
  pintaTecles();
  pintaPantalla();
  if (partida.temps) {
    termini = Date.now() + 60000;
    actualitzaTemps();
    interval = setInterval(actualitzaTemps, 250);
  }
  ui.enunciat.focus();
}

function comenca(nivell, temps) {
  partida = { nivell, temps, reptes: generaRonda(nivells[nivell]), index: 0, encerts: 0, pistes: 0, estrelles: 0 };
  ui.inici.hidden = true;
  ui.final.hidden = true;
  ui.joc.hidden = false;
  obreRepte();
}

function tornaInici() {
  clearInterval(interval);
  window.speechSynthesis?.cancel();
  tancat = true;
  ui.joc.hidden = true;
  ui.final.hidden = true;
  ui.inici.hidden = false;
  ui.nivells.querySelector(":checked").focus();
}

function continua() {
  window.speechSynthesis?.cancel();
  partida.index++;
  if (partida.index < totalReptes) {
    obreRepte();
    return;
  }
  ui.joc.hidden = true;
  ui.final.hidden = false;
  pintaResum();
  ui.pujar.hidden = partida.nivell + 1 >= nivells.length;
  ui.fi.focus();
}

function pintaResum() {
  ui.resum.replaceChildren();
  for (const [etiqueta, resultat] of [
    [t("encerts"), t("deTotal", partida.encerts, totalReptes)],
    [t("pistesUsades"), partida.pistes],
    [t("estrelles"), partida.estrelles]
  ]) {
    const terme = document.createElement("dt");
    const dada = document.createElement("dd");
    terme.textContent = etiqueta;
    dada.textContent = resultat;
    ui.resum.append(terme, dada);
  }
}

// Canvia l’idioma sense recarregar: textos fixos, nivells i l’estat de la partida en curs.
function posaIdioma(nou, desa) {
  idioma = textos[nou] ? nou : "ca";
  nombre = new Intl.NumberFormat(idiomes[idioma]);
  document.documentElement.lang = idioma;
  document.title = t("titol");
  for (const element of document.querySelectorAll("[data-t]")) element.textContent = t(element.dataset.t);
  for (const element of document.querySelectorAll("[data-th]")) element.innerHTML = t(element.dataset.th);
  for (const element of document.querySelectorAll("[data-ta]")) element.setAttribute("aria-label", t(element.dataset.ta));
  ui.nivells.querySelectorAll(".nivell").forEach((label, index) => {
    label.querySelector("strong").textContent = t("nivells")[index][0];
    label.querySelector("small").textContent = t("nivells")[index][1];
  });
  for (const boto of document.querySelectorAll("[data-idioma]")) boto.setAttribute("aria-pressed", String(boto.dataset.idioma === idioma));
  if (desa) try { localStorage.setItem("calculadora-idioma", idioma); } catch {}
  window.speechSynthesis?.cancel();
  actualitzaVeu();
  if (!partida) return;
  pintaTecles();
  if (!ui.joc.hidden) {
    ui.progres.textContent = t("progres", partida.index + 1, totalReptes);
    ui.objectiu.textContent = mostraNombre(repte.objectiu);
    ui.avaria.textContent = textAvaria();
    if (partida.temps && !tancat) ui.rellotge.textContent = t("temps", Math.max(0, Math.ceil((termini - Date.now()) / 1000)));
    else if (partida.temps) ui.rellotge.textContent = t("temps", ui.rellotge.textContent.match(/\d+/)?.[0] ?? 0);
    ui.continua.textContent = t(partida.index === totalReptes - 1 ? "resum" : "seguent");
    pintaPantalla();
    pintaHistorial();
    pintaMissatges();
  }
  if (!ui.final.hidden) pintaResum();
}

function idiomaInicial() {
  try {
    const desat = localStorage.getItem("calculadora-idioma");
    if (textos[desat]) return desat;
  } catch {}
  return /^es(?:-|$)/i.test(navigator.language || "") ? "es" : "ca";
}

nivells.forEach((_, index) => {
  const label = document.createElement("label");
  label.className = "nivell";
  label.innerHTML = '<input name="nivell" type="radio"><span><strong></strong><small></small></span>';
  const radio = label.querySelector("input");
  radio.value = index;
  radio.checked = index === 0;
  ui.nivells.append(label);
});
for (const clau of ["7", "8", "9", "+", "4", "5", "6", "-", "1", "2", "3", "*", "C", "0", "⌫", "/", "="]) {
  const boto = document.createElement("button");
  boto.type = "button";
  if (operacions[clau]) boto.classList.add("operacio");
  if (clau === "=") boto.classList.add("igual");
  const signe = document.createElement("span");
  signe.className = "signe";
  signe.textContent = operacions[clau]?.signe || clau;
  const icona = document.createElement("span");
  icona.textContent = "⚠";
  icona.className = "icona";
  icona.setAttribute("aria-hidden", "true");
  boto.append(signe, icona);
  boto.addEventListener("click", () => {
    if (boto.getAttribute("aria-disabled") !== "true") prem(clau);
  });
  tecles.set(clau, boto);
  ui.tecles.append(boto);
}
posaIdioma(idiomaInicial(), false);
document.querySelector(".idioma").addEventListener("click", event => {
  const boto = event.target.closest("[data-idioma]");
  if (boto && boto.dataset.idioma !== idioma) posaIdioma(boto.dataset.idioma, true);
});
guardaOpcio("gran", "gran");
guardaOpcio("contrast", "contrast");
guardaOpcio("silenci");
actualitzaVeu();
window.speechSynthesis?.addEventListener("voiceschanged", actualitzaVeu);
ui.escolta.addEventListener("click", () => {
  if (!veu) return;
  const text = new SpeechSynthesisUtterance(t("veu", repte.objectiu));
  text.voice = veu;
  text.lang = veu.lang;
  text.rate = .9;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(text);
});
ui.prepara.addEventListener("submit", event => {
  event.preventDefault();
  const dades = new FormData(ui.prepara);
  comenca(Number(dades.get("nivell")), dades.get("mode") === "temps");
});
ui.pista1.addEventListener("click", () => donaPista(1));
ui.pista2.addEventListener("click", () => donaPista(2));
ui.solucio.addEventListener("click", () => tancaRepte("solucio"));
ui.continua.addEventListener("click", continua);
ui.abandona.addEventListener("click", tornaInici);
ui["inici-final"].addEventListener("click", tornaInici);
ui.repetir.addEventListener("click", () => comenca(partida.nivell, partida.temps));
ui.pujar.addEventListener("click", () => {
  const seguent = partida.nivell + 1;
  ui.nivells.querySelectorAll("input")[seguent].checked = true;
  comenca(seguent, partida.temps);
});
document.addEventListener("keydown", event => {
  if (tancat || ui.joc.hidden || event.ctrlKey || event.altKey || event.metaKey || event.isComposing) return;
  if (event.target.closest("input, textarea, select, [contenteditable]")) return;
  // Intro conserva la activación del botón que tiene el foco al navegar con Tab.
  if (event.key === "Enter" && event.target.closest("button:not(.tecles button)")) return;
  if (event.key === "Enter" && event.target.closest(".tecles button") && event.target.matches(":focus-visible")) return;
  const clau = { Enter: "=", Backspace: "⌫", Escape: "C", "−": "-", "×": "*", "÷": "/" }[event.key] || event.key;
  if (!tecles.has(clau)) return;
  event.preventDefault();
  prem(clau);
});
