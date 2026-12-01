/* Biblioteca de prompts per a docents
 * © 2026 Raül Torres Cobos · Codi AGPL v3 · Continguts CC BY-SA 4.0
 */
"use strict";

(function () {
  const AREES = window.AREES, CICLES = window.CICLES, TIPUS = window.TIPUS, FITXES = window.FITXES;
  const CLAU = "bibliotecaPrompts.v1";
  const RE_CAMP = /\[([^\]\n]+)\]/g;
  const PARAULES_LLARGUES = ["text", "fragment", "resolució", "instruccions", "descripció", "enunciat", "avís", "llista", "preguntes"];

  const $ = (id) => document.getElementById(id);
  const perId = (llista) => Object.fromEntries(llista.map((x) => [x.id, x]));
  const AREA = perId(AREES), CICLE = perId(CICLES), TIP = perId(TIPUS);

  // ── Emmagatzematge (només localStorage, amb botó per esborrar) ──
  function llegeix() {
    try { return JSON.parse(localStorage.getItem(CLAU)) || {}; } catch (e) { return {}; }
  }
  function desa() {
    try {
      localStorage.setItem(CLAU, JSON.stringify({ preferits: [...estat.preferits], tema: estat.tema, pissarra: estat.pissarra }));
    } catch (e) { /* navegador sense emmagatzematge: no passa res */ }
  }
  const guardat = llegeix();

  const estat = {
    cerca: "",
    area: "",
    cicle: "",
    tipus: "",
    nomesPreferits: false,
    preferits: new Set(Array.isArray(guardat.preferits) ? guardat.preferits : []),
    tema: guardat.tema === "fosc" ? "fosc" : "clar",
    pissarra: !!guardat.pissarra,
    valors: {},          // valors dels camps (només en memòria, es comparteixen entre fitxes)
    actual: null
  };

  const normalitza = (s) => (s || "").toString().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const escapa = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const camps = (prompt) => [...new Set([...prompt.matchAll(RE_CAMP)].map((m) => m[1].trim()))];
  const majuscula = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  // Índex de cerca precalculat
  FITXES.forEach((f) => {
    f._cerca = normalitza([f.titol, f.objectiu, f.prompt, f.consell, AREA[f.area].nom, TIP[f.tipus].nom,
      f.cicles.map((c) => CICLE[c].nom).join(" ")].join(" "));
  });

  // ── Construcció dels filtres ──
  function fesXip(contenidor, text, valor, clau) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "xip";
    b.textContent = text;
    b.dataset.valor = valor;
    b.setAttribute("aria-pressed", String(estat[clau] === valor));
    b.addEventListener("click", () => {
      estat[clau] = valor;
      contenidor.querySelectorAll(".xip").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.valor === valor)));
      pinta();
    });
    contenidor.appendChild(b);
  }

  function preparaFiltres() {
    const sel = $("filtreArea");
    AREES.forEach((a) => {
      const o = document.createElement("option");
      o.value = a.id;
      o.textContent = a.icona + " " + a.nom;
      sel.appendChild(o);
    });
    sel.addEventListener("change", () => { estat.area = sel.value; pinta(); });

    fesXip($("filtreCicle"), "Tots", "", "cicle");
    CICLES.forEach((c) => fesXip($("filtreCicle"), c.nom.replace("Cicle ", "").replace(/^./, (l) => l.toUpperCase()), c.id, "cicle"));

    fesXip($("filtreTipus"), "Tots", "", "tipus");
    TIPUS.forEach((t) => fesXip($("filtreTipus"), t.icona + " " + t.nom, t.id, "tipus"));

    let espera;
    $("cerca").addEventListener("input", (e) => {
      clearTimeout(espera);
      espera = setTimeout(() => { estat.cerca = normalitza(e.target.value.trim()); pinta(); }, 120);
    });

    $("filtrePreferits").addEventListener("click", (e) => {
      estat.nomesPreferits = !estat.nomesPreferits;
      e.currentTarget.setAttribute("aria-pressed", String(estat.nomesPreferits));
      pinta();
    });

    [$("netejaFiltres"), $("netejaFiltres2")].forEach((b) => b.addEventListener("click", netejaFiltres));
  }

  function netejaFiltres() {
    Object.assign(estat, { cerca: "", area: "", cicle: "", tipus: "", nomesPreferits: false });
    $("cerca").value = "";
    $("filtreArea").value = "";
    $("filtrePreferits").setAttribute("aria-pressed", "false");
    document.querySelectorAll("#filtreCicle .xip, #filtreTipus .xip").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.valor === "")));
    pinta();
  }

  // ── Graella ──
  function filtra() {
    const paraules = estat.cerca.split(/\s+/).filter(Boolean);
    return FITXES.filter((f) =>
      (!estat.area || f.area === estat.area) &&
      (!estat.cicle || f.cicles.includes(estat.cicle)) &&
      (!estat.tipus || f.tipus === estat.tipus) &&
      (!estat.nomesPreferits || estat.preferits.has(f.id)) &&
      paraules.every((p) => f._cerca.includes(p))
    );
  }

  function etiquetesHTML(f) {
    const a = AREA[f.area];
    const cicles = f.cicles.length === 3 ? "Tots els cicles" : f.cicles.map((c) => CICLE[c].nom.replace("Cicle ", "")).join(" · ");
    return `<span class="etiqueta">${a.icona} ${escapa(a.nom)}</span><span class="etiqueta etiqueta--cicle">🎒 ${escapa(majuscula(cicles))}</span>`;
  }

  function botoEstrella(f) {
    const fav = estat.preferits.has(f.id);
    return `<button type="button" class="estrella" data-accio="preferit" data-id="${f.id}" aria-pressed="${fav}"
      aria-label="${fav ? "Treu dels preferits" : "Afegeix als preferits"}: ${escapa(f.titol)}" title="Preferit">⭐</button>`;
  }

  function pinta() {
    const llista = filtra();
    const g = $("graella");
    g.innerHTML = llista.map((f) => {
      const t = TIP[f.tipus];
      return `<li class="fitxa" data-tipus="${f.tipus}">
        <div class="fitxa__banda" aria-hidden="true"></div>
        <div class="fitxa__cos">
          <div class="fitxa__cap">
            <div>
              <p class="fitxa__tipus">${t.icona} ${escapa(t.nom)}</p>
              <h2>${escapa(f.titol)}</h2>
            </div>
            ${botoEstrella(f)}
          </div>
          <p class="etiquetes">${etiquetesHTML(f)}</p>
          <p class="fitxa__objectiu">${escapa(f.objectiu)}</p>
        </div>
        <div class="fitxa__peu">
          <button type="button" class="boto boto--principal" data-accio="obre" data-id="${f.id}" aria-label="Obre i omple: ${escapa(f.titol)}">✏️ Obre i omple</button>
          <button type="button" class="boto boto--secundari" data-accio="copia" data-id="${f.id}" aria-label="Copia el prompt: ${escapa(f.titol)}">📋 Copia</button>
        </div>
      </li>`;
    }).join("");

    $("buit").hidden = llista.length > 0;
    $("resultats").textContent = llista.length === FITXES.length
      ? `${FITXES.length} fitxes a la biblioteca`
      : `${llista.length} de ${FITXES.length} fitxes`;
    $("comptPreferits").textContent = estat.preferits.size;
  }

  function commutaPreferit(id) {
    if (estat.preferits.has(id)) estat.preferits.delete(id); else estat.preferits.add(id);
    desa();
    const fav = estat.preferits.has(id);
    avisa(fav ? "⭐ Afegida als preferits" : "Treta dels preferits");
    return fav;
  }

  $("graella").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-accio]");
    if (!b) return;
    const f = FITXES.find((x) => x.id === b.dataset.id);
    if (!f) return;
    if (b.dataset.accio === "obre") obreFitxa(f, b);
    else if (b.dataset.accio === "copia") copia(f.prompt, "📋 Prompt copiat (amb els camps per omplir)");
    else if (b.dataset.accio === "preferit") {
      const fav = commutaPreferit(f.id);
      if (estat.nomesPreferits) { pinta(); return; }
      b.setAttribute("aria-pressed", String(fav));
      b.setAttribute("aria-label", (fav ? "Treu dels preferits" : "Afegeix als preferits") + ": " + f.titol);
      $("comptPreferits").textContent = estat.preferits.size;
    }
  });

  // ── Finestra de la fitxa ──
  let origenFocus = null;

  function promptOmplert(f) {
    return f.prompt.replace(RE_CAMP, (tot, nom) => {
      const v = (estat.valors[nom.trim()] || "").trim();
      return v || tot;
    });
  }

  function pintaPrompt(f) {
    const html = escapa(f.prompt).replace(/\[([^\]\n]+)\]/g, (tot, nomEsc) => {
      const nom = nomEsc.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
      const v = (estat.valors[nom] || "").trim();
      return v ? `<span class="ple-camp">${escapa(v)}</span>` : `<span class="buit-camp">${tot}</span>`;
    });
    $("fPrompt").innerHTML = html;
  }

  function obreFitxa(f, origen) {
    estat.actual = f;
    origenFocus = origen || null;
    const t = TIP[f.tipus];
    $("fTipus").textContent = `${t.icona} ${t.nom}`;
    $("fTitol").textContent = f.titol;
    $("fEtiquetes").innerHTML = etiquetesHTML(f);
    $("fObjectiu").textContent = f.objectiu;
    $("fConsell").textContent = f.consell;
    $("fEtic").textContent = f.etic || "";
    $("fEticBloc").hidden = !f.etic;

    const form = $("fCamps");
    form.innerHTML = "";
    camps(f.prompt).forEach((nom, i) => {
      const id = "camp-" + i;
      const div = document.createElement("div");
      const label = document.createElement("label");
      label.htmlFor = id;
      label.textContent = majuscula(nom);
      const llarg = PARAULES_LLARGUES.some((p) => nom.toLowerCase().startsWith(p) || nom.toLowerCase().includes(" " + p));
      const camp = document.createElement(llarg ? "textarea" : "input");
      if (!llarg) camp.type = "text";
      camp.id = id;
      camp.value = estat.valors[nom] || "";
      camp.placeholder = llarg ? "Enganxa-hi el text (sense dades personals)" : "Escriu aquí…";
      camp.addEventListener("input", () => { estat.valors[nom] = camp.value; pintaPrompt(f); });
      div.append(label, camp);
      form.appendChild(div);
    });
    pintaPrompt(f);

    const d = $("finestra");
    if (typeof d.showModal === "function") d.showModal(); else d.setAttribute("open", "");
    const primer = form.querySelector("input, textarea");
    (primer || $("copiaComplet")).focus();
  }

  function tancaFitxa() {
    const d = $("finestra");
    if (typeof d.close === "function") d.close(); else d.removeAttribute("open");
  }
  $("finestra").addEventListener("close", () => { if (origenFocus && document.contains(origenFocus)) origenFocus.focus(); });
  $("tancar").addEventListener("click", tancaFitxa);
  $("finestra").addEventListener("click", (e) => { if (e.target === e.currentTarget) tancaFitxa(); });
  $("fCamps").addEventListener("submit", (e) => e.preventDefault());
  $("copiaComplet").addEventListener("click", () => {
    if (!estat.actual) return;
    const text = promptOmplert(estat.actual);
    const queden = camps(text).length;
    copia(text, queden ? `📋 Copiat. Encara queden ${queden} camps per omplir.` : "✅ Prompt complet copiat!");
  });
  $("buidaCamps").addEventListener("click", () => {
    if (!estat.actual) return;
    camps(estat.actual.prompt).forEach((n) => { delete estat.valors[n]; });
    $("fCamps").querySelectorAll("input, textarea").forEach((c) => { c.value = ""; });
    pintaPrompt(estat.actual);
  });

  // ── Copiar ──
  function copiaAntic(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    (document.querySelector("dialog[open]") || document.body).appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }
  function copia(text, missatge) {
    const fet = () => avisa(missatge);
    const falla = () => avisa(copiaAntic(text) ? missatge : "⚠️ No s'ha pogut copiar. Selecciona el text i copia'l a mà.");
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(fet, falla);
    else falla();
  }

  let temporitzador;
  function avisa(text) {
    const t = $("toast");
    t.textContent = text;
    t.classList.add("visible");
    clearTimeout(temporitzador);
    temporitzador = setTimeout(() => t.classList.remove("visible"), 2600);
  }

  // ── Guia, tema i mode pissarra ──
  $("botoGuia").addEventListener("click", (e) => {
    const g = $("guia");
    g.hidden = !g.hidden;
    e.currentTarget.setAttribute("aria-expanded", String(!g.hidden));
    if (!g.hidden) g.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  function aplicaPreferencies() {
    document.documentElement.dataset.tema = estat.tema;
    document.documentElement.classList.toggle("pissarra", estat.pissarra);
    $("botoTema").setAttribute("aria-pressed", String(estat.tema === "fosc"));
    $("botoTema").querySelector(".text-tema").textContent = estat.tema === "fosc" ? "Tema clar" : "Tema fosc";
    $("botoTema").querySelector("[aria-hidden]").textContent = estat.tema === "fosc" ? "☀️" : "🌙";
    $("botoPissarra").setAttribute("aria-pressed", String(estat.pissarra));
  }
  $("botoTema").addEventListener("click", () => { estat.tema = estat.tema === "fosc" ? "clar" : "fosc"; aplicaPreferencies(); desa(); });
  $("botoPissarra").addEventListener("click", () => { estat.pissarra = !estat.pissarra; aplicaPreferencies(); desa(); });

  $("esborraDades").addEventListener("click", () => {
    if (!confirm("Vols esborrar els preferits i les preferències guardades en aquest navegador?")) return;
    try { localStorage.removeItem(CLAU); } catch (e) { /* res */ }
    estat.preferits.clear();
    estat.valors = {};
    estat.tema = "clar";
    estat.pissarra = false;
    aplicaPreferencies();
    if (estat.nomesPreferits) netejaFiltres(); else pinta();
    avisa("🧹 Dades esborrades");
  });

  // Drecera: «/» per anar al cercador
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) && !$("finestra").open) {
      e.preventDefault();
      $("cerca").focus();
    }
  });

  aplicaPreferencies();
  preparaFiltres();
  pinta();
})();
