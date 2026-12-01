/* Detectiu de la IA — lògica del joc
   © 2026 Raül Torres Cobos · Codi: AGPL v3 · Continguts: CC BY-SA 4.0 */
"use strict";

/* =========================================================
   1. DIBUIXOS (SVG fets a mà, sense imatges d'internet)
   ========================================================= */

function detectiuSVG(estat) {
  // estat: "content" | "pensa" | "normal"
  var boca = estat === "pensa"
    ? '<path d="M98 146 Q106 140 114 145 Q120 149 124 144" fill="none" stroke="#1e2742" stroke-width="4" stroke-linecap="round"/>'
    : estat === "content"
      ? '<path d="M94 138 Q110 158 126 138 Z" fill="#c8463a" stroke="#1e2742" stroke-width="3.5" stroke-linejoin="round"/>'
      : '<path d="M96 140 Q110 152 124 140" fill="none" stroke="#1e2742" stroke-width="4" stroke-linecap="round"/>';
  var cella = estat === "pensa"
    ? '<path d="M82 100 Q92 92 101 99" fill="none" stroke="#5a3a22" stroke-width="4" stroke-linecap="round"/><path d="M119 103 Q128 101 137 104" fill="none" stroke="#5a3a22" stroke-width="4" stroke-linecap="round"/>'
    : '<path d="M83 102 Q92 96 101 101" fill="none" stroke="#5a3a22" stroke-width="4" stroke-linecap="round"/><path d="M119 101 Q128 96 137 102" fill="none" stroke="#5a3a22" stroke-width="4" stroke-linecap="round"/>';
  return '' +
    '<svg class="detectiu" viewBox="0 0 220 260" aria-hidden="true" focusable="false">' +
    // gavardina
    '<path d="M42 258 Q46 178 110 170 Q174 178 178 258 Z" fill="#c98a4b" stroke="#1e2742" stroke-width="4"/>' +
    '<path d="M110 172 L86 212 L110 258 L134 212 Z" fill="#fff5e0" stroke="#1e2742" stroke-width="3"/>' +
    '<path d="M110 172 L80 180 L92 222 Z" fill="#a86d34" stroke="#1e2742" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M110 172 L140 180 L128 222 Z" fill="#a86d34" stroke="#1e2742" stroke-width="3" stroke-linejoin="round"/>' +
    '<path d="M110 178 L100 190 L110 196 L120 190 Z" fill="#f2b134" stroke="#1e2742" stroke-width="2.5"/>' +
    '<circle cx="74" cy="226" r="4" fill="#1e2742"/><circle cx="74" cy="244" r="4" fill="#1e2742"/>' +
    // cap
    '<circle cx="110" cy="118" r="48" fill="#f5c9a0" stroke="#1e2742" stroke-width="4"/>' +
    '<ellipse cx="64" cy="122" rx="8" ry="12" fill="#f5c9a0" stroke="#1e2742" stroke-width="3.5"/>' +
    '<ellipse cx="86" cy="134" rx="9" ry="6" fill="#f59a8c" opacity=".55"/>' +
    '<ellipse cx="134" cy="134" rx="9" ry="6" fill="#f59a8c" opacity=".55"/>' +
    cella +
    '<g class="ulls"><ellipse cx="92" cy="118" rx="6.5" ry="8.5" fill="#1e2742"/><ellipse cx="128" cy="118" rx="6.5" ry="8.5" fill="#1e2742"/>' +
    '<circle cx="94.5" cy="114.5" r="2.3" fill="#fff"/><circle cx="130.5" cy="114.5" r="2.3" fill="#fff"/></g>' +
    boca +
    // barret de detectiu
    '<path d="M58 92 Q62 44 110 40 Q158 44 162 92 Z" fill="#8a5a3b" stroke="#1e2742" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M74 52 L148 86 M70 70 L130 46 M92 42 L156 72 M66 86 L112 40" stroke="#6e4329" stroke-width="3" opacity=".7"/>' +
    '<path d="M60 84 Q110 74 160 84 L160 94 Q110 84 60 94 Z" fill="#24335e" stroke="#1e2742" stroke-width="3"/>' +
    '<path d="M44 96 Q110 80 176 96 Q110 108 44 96 Z" fill="#a86d34" stroke="#1e2742" stroke-width="4" stroke-linejoin="round"/>' +
    '<path d="M110 40 L104 30 L116 30 Z" fill="#8a5a3b" stroke="#1e2742" stroke-width="3" stroke-linejoin="round"/>' +
    // lupa
    '<g class="lupa-grup">' +
    '<line x1="186" y1="196" x2="210" y2="232" stroke="#6e4329" stroke-width="13" stroke-linecap="round"/>' +
    '<line x1="186" y1="196" x2="210" y2="232" stroke="#1e2742" stroke-width="2" stroke-linecap="round" opacity=".4"/>' +
    '<circle cx="168" cy="168" r="30" fill="#d9eeff" fill-opacity=".75" stroke="#24335e" stroke-width="8"/>' +
    '<path d="M152 156 Q158 146 170 146" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' +
    '<circle cx="190" cy="206" r="11" fill="#f5c9a0" stroke="#1e2742" stroke-width="3.5"/>' +
    '</g>' +
    '</svg>';
}

function marca(n, x, y, r, costat) {
  r = r || 28;
  var nx = x + (costat || 1) * r * 0.72, ny = y - r * 0.72;
  return '<g class="marca"><circle cx="' + x + '" cy="' + y + '" r="' + r + '"/>' +
    '<circle class="num-fons" cx="' + nx + '" cy="' + ny + '" r="13"/>' +
    '<text x="' + nx + '" y="' + ny + '">' + n + '</text></g>';
}

function obreSVG(etiqueta) {
  return '<svg viewBox="0 0 400 300" role="img" aria-label="' + etiqueta + '" focusable="false" font-family="Trebuchet MS, Segoe UI, sans-serif">';
}

function ma6dits(cx, cy) {
  var s = "", angles = [-165, -135, -108, -82, -56, -28];
  angles.forEach(function (a) {
    var rad = a * Math.PI / 180;
    var x2 = (cx + Math.cos(rad) * 23).toFixed(1), y2 = (cy + Math.sin(rad) * 23).toFixed(1);
    s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + x2 + '" y2="' + y2 + '" stroke="#f2c29b" stroke-width="7" stroke-linecap="round"/>';
  });
  return s + '<circle cx="' + cx + '" cy="' + cy + '" r="12" fill="#f2c29b"/>';
}

function arbreIgual(x) {
  return '<polygon points="' + (x - 8) + ',230 ' + (x + 8) + ',230 ' + (x + 86) + ',258 ' + (x + 64) + ',263" fill="#000" opacity=".2"/>' +
    '<rect x="' + (x - 8) + '" y="130" width="16" height="100" fill="#8a5a3b"/>' +
    '<circle cx="' + x + '" cy="108" r="40" fill="#3f9c4c"/>' +
    '<circle cx="' + (x - 26) + '" cy="130" r="24" fill="#4fae5b"/>' +
    '<circle cx="' + (x + 26) + '" cy="128" r="24" fill="#4fae5b"/>' +
    '<circle cx="' + (x - 10) + '" cy="96" r="9" fill="#62c06d"/>';
}

function personeta(x, base, color) {
  return '<rect x="' + (x - 10) + '" y="' + (base - 40) + '" width="8" height="40" fill="#2f4a7a"/>' +
    '<rect x="' + (x + 2) + '" y="' + (base - 40) + '" width="8" height="40" fill="#2f4a7a"/>' +
    '<rect x="' + (x - 17) + '" y="' + (base - 92) + '" width="34" height="56" rx="14" fill="' + color + '"/>' +
    '<circle cx="' + x + '" cy="' + (base - 106) + '" r="17" fill="#e8b48c"/>' +
    '<path d="M' + (x - 17) + ' ' + (base - 108) + ' Q' + x + ' ' + (base - 132) + ' ' + (x + 17) + ' ' + (base - 108) + ' Z" fill="#3b2a1e"/>';
}

var DIBUIXOS = {
  parcSaluda: function () {
    return obreSVG("Il·lustració: una persona saluda en un parc, al costat d'un cartell de benvinguda i d'un banc.") +
      '<rect width="400" height="300" fill="#bfe3ff"/>' +
      '<circle cx="345" cy="48" r="24" fill="#ffd45c"/>' +
      '<ellipse cx="90" cy="55" rx="42" ry="14" fill="#fff" opacity=".9"/><ellipse cx="120" cy="45" rx="26" ry="12" fill="#fff" opacity=".9"/>' +
      '<rect y="205" width="400" height="95" fill="#8fd37a"/>' +
      '<rect x="352" y="120" width="16" height="95" fill="#8a5a3b"/>' +
      '<circle cx="360" cy="108" r="38" fill="#4fae5b"/><circle cx="334" cy="126" r="24" fill="#5cbf68"/>' +
      // banc que sura
      '<ellipse cx="290" cy="242" rx="58" ry="7" fill="#000" opacity=".18"/>' +
      '<rect x="248" y="166" width="6" height="22" fill="#7a4a2a"/><rect x="326" y="166" width="6" height="22" fill="#7a4a2a"/>' +
      '<rect x="240" y="164" width="100" height="10" rx="3" fill="#a0673f"/>' +
      '<rect x="234" y="185" width="112" height="10" rx="3" fill="#a0673f"/>' +
      '<rect x="244" y="195" width="7" height="14" fill="#7a4a2a"/><rect x="329" y="195" width="7" height="14" fill="#7a4a2a"/>' +
      // cartell
      '<rect x="82" y="150" width="7" height="112" fill="#7a4a2a"/>' +
      '<rect x="28" y="116" width="114" height="42" rx="6" fill="#fffdf2" stroke="#7a4a2a" stroke-width="4"/>' +
      '<text x="85" y="144" font-size="14" font-weight="800" text-anchor="middle" fill="#24335e" font-family="Courier New, monospace">BEИVИGVTƧ</text>' +
      // persona
      '<ellipse cx="176" cy="266" rx="36" ry="6" fill="#000" opacity=".18"/>' +
      '<rect x="160" y="215" width="12" height="46" fill="#2f4a7a"/><rect x="180" y="215" width="12" height="46" fill="#2f4a7a"/>' +
      '<ellipse cx="166" cy="263" rx="10" ry="5" fill="#333"/><ellipse cx="188" cy="263" rx="10" ry="5" fill="#333"/>' +
      '<line x1="154" y1="168" x2="92" y2="198" stroke="#f2c29b" stroke-width="12" stroke-linecap="round"/>' +
      '<circle cx="90" cy="199" r="9" fill="#f2c29b"/>' +
      '<rect x="148" y="150" width="56" height="72" rx="20" fill="#ff8a5b"/>' +
      '<line x1="198" y1="162" x2="230" y2="118" stroke="#f2c29b" stroke-width="12" stroke-linecap="round"/>' +
      '<line x1="196" y1="164" x2="208" y2="146" stroke="#ff8a5b" stroke-width="16" stroke-linecap="round"/>' +
      ma6dits(234, 108) +
      '<circle cx="176" cy="122" r="27" fill="#f2c29b"/>' +
      '<path d="M149 120 Q148 90 176 92 Q205 92 203 120 Q190 104 176 106 Q160 104 149 120Z" fill="#5a3a22"/>' +
      '<circle cx="167" cy="125" r="3.2" fill="#1e2742"/><circle cx="185" cy="125" r="3.2" fill="#1e2742"/>' +
      '<path d="M166 134 Q176 143 186 134" fill="none" stroke="#1e2742" stroke-width="3" stroke-linecap="round"/>' +
      marca(1, 234, 104, 34) + marca(2, 85, 137, 44) + marca(3, 290, 214, 36) +
      '</svg>';
  },

  dibuixInfant: function () {
    return obreSVG("Dibuix fet amb ceres: una casa, un sol amb cara, dues persones i un gos, amb el text «La meva casa».") +
      '<rect width="400" height="300" fill="#fffdf4"/>' +
      '<rect x="6" y="6" width="388" height="288" fill="none" stroke="#e9dfc6" stroke-width="3"/>' +
      // text a mà
      '<text x="26" y="50" fill="#2b59c3" font-family="Comic Sans MS, Chalkboard SE, cursive" font-weight="700" transform="rotate(-4 26 50)">' +
      '<tspan font-size="30">L</tspan><tspan font-size="24">A</tspan><tspan font-size="24" dx="10">M</tspan><tspan font-size="30" dy="3">E</tspan><tspan font-size="22" dy="-4">V</tspan><tspan font-size="27">A</tspan>' +
      '<tspan font-size="26" dx="10" dy="2">C</tspan><tspan font-size="31">A</tspan><tspan font-size="23" dy="-3">S</tspan><tspan font-size="28">A</tspan></text>' +
      // sol amb cara
      '<g stroke="#f5a300" stroke-width="5" stroke-linecap="round"><line x1="320" y1="22" x2="322" y2="36"/><line x1="356" y1="40" x2="346" y2="50"/><line x1="368" y1="74" x2="352" y2="73"/><line x1="352" y1="106" x2="342" y2="96"/><line x1="284" y1="42" x2="295" y2="52"/><line x1="276" y1="78" x2="290" y2="76"/></g>' +
      '<circle cx="320" cy="72" r="28" fill="#ffd23f" stroke="#f5a300" stroke-width="4"/>' +
      '<circle cx="311" cy="66" r="3" fill="#7a4a00"/><circle cx="329" cy="65" r="3" fill="#7a4a00"/>' +
      '<path d="M308 80 Q320 90 333 79" fill="none" stroke="#7a4a00" stroke-width="3" stroke-linecap="round"/>' +
      // casa (el color surt de la ratlla)
      '<path d="M130 212 L126 146 L210 140 L214 214 Z" fill="#ffb3a7" opacity=".85"/>' +
      '<path d="M120 208 Q117 172 122 134 L200 131 Q204 170 199 207 Q160 211 120 208 Z" fill="none" stroke="#d63c2f" stroke-width="5" stroke-linejoin="round"/>' +
      '<path d="M110 137 L160 86 L211 133" fill="none" stroke="#8a3b1f" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="M126 128 L148 102 L156 126 L166 98 L178 126 L192 112 L196 126" fill="none" stroke="#c0632f" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M146 207 L147 168 L170 167 L171 207" fill="#e9a46a" stroke="#6b3b1f" stroke-width="4" stroke-linejoin="round"/>' +
      '<circle cx="165" cy="189" r="2.5" fill="#6b3b1f"/>' +
      '<path d="M178 148 L196 147 L197 163 L179 164 Z M187 147 L188 164 M178 156 L197 155" fill="#9fd3ff" stroke="#2b59c3" stroke-width="3" stroke-linejoin="round"/>' +
      // persona ratllada (esborrall)
      '<circle cx="72" cy="168" r="11" fill="none" stroke="#7a3fc4" stroke-width="4"/>' +
      '<path d="M72 179 L72 214 M58 192 L86 190 M72 214 L62 236 M72 214 L83 236" stroke="#7a3fc4" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M50 160 L95 168 L48 176 L97 184 L50 193 L96 200 L52 209 L97 217 L54 226 L95 233 L56 240" fill="none" stroke="#4a4a4a" stroke-width="4" stroke-linejoin="round" opacity=".85"/>' +
      // dues persones
      '<circle cx="240" cy="168" r="12" fill="#ffe0c2" stroke="#2b59c3" stroke-width="4"/>' +
      '<path d="M240 180 L239 215 M224 192 L256 189 M239 215 L229 240 M239 215 L250 240" stroke="#2b59c3" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<circle cx="276" cy="176" r="10" fill="#ffe0c2" stroke="#d6339a" stroke-width="4"/>' +
      '<path d="M276 186 L265 218 L288 218 Z" fill="#ff9fd2" stroke="#d6339a" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M270 218 L268 240 M282 218 L284 240 M266 196 L256 190 M286 196 L298 192" stroke="#d6339a" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      // gos
      '<ellipse cx="335" cy="226" rx="24" ry="12" fill="#c58a4f" stroke="#6b3b1f" stroke-width="3"/>' +
      '<circle cx="360" cy="212" r="10" fill="#c58a4f" stroke="#6b3b1f" stroke-width="3"/>' +
      '<path d="M318 234 L316 248 M328 236 L328 249 M343 236 L344 249 M352 233 L355 247 M311 222 L298 210" stroke="#6b3b1f" stroke-width="4" stroke-linecap="round"/>' +
      '<circle cx="363" cy="210" r="2" fill="#1e2742"/>' +
      // herba
      '<path d="M14 262 L24 248 L32 262 L42 247 L52 262 L62 249 L72 262 L84 246 L94 262 L106 249 L116 262 L128 248 L138 262 L150 246 L160 262 L172 249 L182 262 L194 247 L204 262 L216 249 L228 262 L240 247 L250 262 L262 248 L272 262 L284 246 L296 262 L306 249 L318 262 L330 247 L340 262 L352 249 L362 262 L374 248 L386 262" fill="none" stroke="#3fa34d" stroke-width="5" stroke-linejoin="round"/>' +
      marca(1, 210, 214, 26) + marca(2, 72, 200, 40) + marca(3, 130, 48, 40) +
      '</svg>';
  },

  ombresIA: function () {
    return obreSVG("Il·lustració: un passeig en un dia de sol, amb dos arbres, una persona i un fanal.") +
      '<rect width="400" height="300" fill="#cfe9ff"/>' +
      '<g stroke="#ffc83d" stroke-width="5" stroke-linecap="round"><line x1="60" y1="12" x2="60" y2="22"/><line x1="98" y1="55" x2="108" y2="55"/><line x1="12" y1="55" x2="22" y2="55"/><line x1="88" y1="26" x2="95" y2="19"/><line x1="32" y1="26" x2="25" y2="19"/><line x1="88" y1="84" x2="95" y2="91"/></g>' +
      '<circle cx="60" cy="55" r="27" fill="#ffd45c"/>' +
      '<rect y="200" width="400" height="100" fill="#b7dd8a"/>' +
      '<path d="M0 285 Q200 245 400 262 L400 300 L0 300 Z" fill="#e8d2a6"/>' +
      arbreIgual(200) + arbreIgual(290) +
      // fanal sense ombra
      '<rect x="362" y="122" width="7" height="125" fill="#444c5e"/>' +
      '<path d="M352 122 L379 122 L373 106 L358 106 Z" fill="#444c5e"/><circle cx="365.5" cy="126" r="5" fill="#ffe9a3"/>' +
      // persona amb l'ombra cap al sol
      '<polygon points="122,256 140,256 84,276 66,272" fill="#000" opacity=".22"/>' +
      personeta(131, 256, "#e0472b") +
      marca(1, 96, 266, 32) + marca(2, 365, 238, 26, -1) + marca(3, 245, 112, 70) +
      '</svg>';
  },

  parcCoherent: function () {
    function ombraEsq(x, base, llarg) {
      return '<polygon points="' + (x + 8) + ',' + base + ' ' + (x - 8) + ',' + base + ' ' + (x - llarg) + ',' + (base + 24) + ' ' + (x - llarg + 20) + ',' + (base + 29) + '" fill="#000" opacity=".2"/>';
    }
    return obreSVG("Il·lustració: un parc al matí amb dos arbres diferents, una persona, un banc i un cartell que diu «PARC».") +
      '<rect width="400" height="300" fill="#d6ecff"/>' +
      '<g stroke="#ffc83d" stroke-width="5" stroke-linecap="round"><line x1="345" y1="10" x2="345" y2="20"/><line x1="303" y1="50" x2="293" y2="50"/><line x1="318" y1="22" x2="311" y2="15"/><line x1="372" y1="22" x2="379" y2="15"/></g>' +
      '<circle cx="345" cy="50" r="25" fill="#ffd45c"/>' +
      '<rect y="200" width="400" height="100" fill="#a9d681"/>' +
      // arbre gran
      ombraEsq(70, 232, 78) +
      '<rect x="62" y="128" width="17" height="104" fill="#7d4f33"/>' +
      '<circle cx="70" cy="104" r="44" fill="#2f8a43"/><circle cx="44" cy="128" r="22" fill="#3f9c4c"/><circle cx="98" cy="122" r="26" fill="#3f9c4c"/>' +
      // arbre petit i diferent
      ombraEsq(150, 226, 52) +
      '<rect x="145" y="160" width="10" height="66" fill="#8a5a3b"/>' +
      '<ellipse cx="150" cy="140" rx="26" ry="38" fill="#6cbf5c"/><ellipse cx="156" cy="130" rx="10" ry="14" fill="#86d173"/>' +
      // persona
      '<polygon points="230,256 214,256 168,272 184,277" fill="#000" opacity=".22"/>' +
      personeta(222, 256, "#1f6fd1") +
      // banc
      '<polygon points="330,240 268,240 238,252 300,254" fill="#000" opacity=".18"/>' +
      '<rect x="268" y="196" width="66" height="8" rx="3" fill="#a0673f"/><rect x="264" y="212" width="74" height="9" rx="3" fill="#a0673f"/>' +
      '<rect x="270" y="221" width="6" height="19" fill="#7a4a2a"/><rect x="326" y="221" width="6" height="19" fill="#7a4a2a"/>' +
      '<rect x="272" y="196" width="5" height="18" fill="#7a4a2a"/><rect x="325" y="196" width="5" height="18" fill="#7a4a2a"/>' +
      // cartell llegible
      '<polygon points="374,246 368,246 340,258 346,260" fill="#000" opacity=".2"/>' +
      '<rect x="368" y="168" width="6" height="78" fill="#7a4a2a"/>' +
      '<rect x="338" y="146" width="58" height="30" rx="5" fill="#2f7a3c" stroke="#fff" stroke-width="2.5"/>' +
      '<text x="367" y="167" font-size="16" font-weight="800" text-anchor="middle" fill="#fff">PARC</text>' +
      // fulla a terra
      '<ellipse cx="118" cy="276" rx="7" ry="3.5" fill="#e08a2c" transform="rotate(-25 118 276)"/>' +
      '<ellipse cx="255" cy="286" rx="6" ry="3" fill="#c9a227" transform="rotate(20 255 286)"/>' +
      marca(1, 190, 266, 32) + marca(2, 367, 161, 34, -1) + marca(3, 110, 120, 66) +
      '</svg>';
  },

  flecaIA: function () {
    var ratlles = "";
    for (var i = 0; i < 10; i++) {
      var x = 40 + i * 32;
      ratlles += '<path d="M' + x + ' 110 L' + (x + 32) + ' 110 L' + (x + 32) + ' 130 Q' + (x + 16) + ' 143 ' + x + ' 130 Z" fill="' + (i % 2 ? "#fff" : "#d8433a") + '"/>';
    }
    var etiquetes = ["12", "1", "2", "3", "3", "5", "6", "13", "8", "9", "17", "11"];
    var nums = "";
    etiquetes.forEach(function (t, k) {
      var a = (k * 30 - 90) * Math.PI / 180;
      nums += '<text x="' + (310 + Math.cos(a) * 25).toFixed(1) + '" y="' + (70 + Math.sin(a) * 25).toFixed(1) + '" font-size="9.5" font-weight="700" text-anchor="middle" dominant-baseline="central" fill="#1e2742">' + t + '</text>';
    });
    return obreSVG("Il·lustració: la façana d'una fleca amb un rètol, un rellotge i un aparador amb pa.") +
      '<rect width="400" height="300" fill="#e6f2ff"/>' +
      '<rect x="40" y="30" width="320" height="262" fill="#f6d7a7"/>' +
      '<rect x="40" y="30" width="320" height="8" fill="#d9b27a"/>' +
      '<rect x="0" y="288" width="400" height="12" fill="#c9c9c9"/>' +
      // rètol amb lletres impossibles
      '<rect x="56" y="46" width="206" height="44" rx="8" fill="#6b3b1f" stroke="#3e2210" stroke-width="3"/>' +
      '<text x="159" y="76" font-size="18" font-weight="800" text-anchor="middle" fill="#ffe7b0" font-family="Georgia, serif" letter-spacing="1">FLEQRA DE PAAN</text>' +
      // rellotge impossible
      '<circle cx="310" cy="70" r="35" fill="#fff" stroke="#3e2210" stroke-width="5"/>' + nums +
      '<line x1="310" y1="70" x2="310" y2="50" stroke="#1e2742" stroke-width="3.5" stroke-linecap="round"/>' +
      '<line x1="310" y1="70" x2="326" y2="80" stroke="#1e2742" stroke-width="3.5" stroke-linecap="round"/>' +
      '<line x1="310" y1="70" x2="294" y2="84" stroke="#1e2742" stroke-width="3.5" stroke-linecap="round"/>' +
      '<circle cx="310" cy="70" r="3.5" fill="#d8433a"/>' +
      // tendal
      ratlles +
      // aparador
      '<rect x="60" y="150" width="166" height="118" rx="4" fill="#cde8f5" stroke="#6b3b1f" stroke-width="6"/>' +
      '<line x1="63" y1="228" x2="223" y2="228" stroke="#a0673f" stroke-width="5"/>' +
      '<path d="M72 196 L94 160 M84 200 L104 168" stroke="#fff" stroke-width="5" opacity=".7" fill="none" stroke-linecap="round"/>' +
      // croissant que es fon amb la barra de pa
      '<path d="M98 216 Q118 182 152 206" fill="none" stroke="#d9933d" stroke-width="20" stroke-linecap="round"/>' +
      '<path d="M112 196 L118 212 M126 190 L128 208 M140 194 L136 210" stroke="#a8641f" stroke-width="3"/>' +
      '<ellipse cx="183" cy="208" rx="34" ry="10" fill="#d9933d" transform="rotate(-8 183 208)"/>' +
      '<path d="M166 206 L172 200 M182 205 L188 199 M198 203 L204 197" stroke="#a8641f" stroke-width="3"/>' +
      // pans rodons
      '<circle cx="90" cy="250" r="14" fill="#c97f32"/><circle cx="124" cy="252" r="12" fill="#e0a85a"/>' +
      '<ellipse cx="180" cy="252" rx="30" ry="9" fill="#d9933d"/>' +
      // porta
      '<rect x="252" y="150" width="84" height="138" rx="4" fill="#8a4b2a" stroke="#3e2210" stroke-width="4"/>' +
      '<rect x="264" y="164" width="60" height="70" rx="3" fill="#cde8f5"/>' +
      '<circle cx="322" cy="250" r="4.5" fill="#f2b134"/>' +
      marca(1, 159, 68, 50) + marca(2, 310, 70, 44, -1) + marca(3, 150, 206, 34) +
      '</svg>';
  }
};

/* =========================================================
   2. TARGETES I RONDES (contingut del joc)
   ========================================================= */

var TARGETES = {
  platjaPersona: {
    tipus: "text", estil: "ma", resposta: "persona",
    titol: "Un dia a la platja",
    context: "Redacció per explicar un dia especial.",
    contingut: "Ahir vaig anar a la platja amb el meu avi. Vam trobar un cranc petitet i el vaig voler agafar, però em va pessigar el dit!!! Vaig plorar una mica, però després vam riure molt. L'avi diu que el cranc també estava espantat. Al final el vam tornar a l'aigua.",
    pistes: [
      "Explica una anècdota concreta i única: el cranc, el pessic, l'avi.",
      "Hi ha emocions de veritat, fins i tot les que fan una mica de vergonya («vaig plorar una mica»).",
      "Té petites imperfeccions, com les tres exclamacions, molt típiques quan escrivim nosaltres."
    ]
  },
  platjaIA: {
    tipus: "text", estil: "ma", resposta: "ia",
    titol: "Un dia a la platja",
    context: "Redacció per explicar un dia especial.",
    contingut: "La platja és un espai natural fascinant que ofereix nombrosos beneficis per a la salut i el benestar. A més, ens permet connectar amb la natura i gaudir de moments inoblidables en família. En definitiva, visitar la platja és una experiència enriquidora per a totes les edats.",
    pistes: [
      "No explica res que hagi passat de veritat: podria parlar de qualsevol platja i de qualsevol persona.",
      "Fa servir paraules grandioses i generals: «fascinant», «inoblidables», «enriquidora».",
      "Té una estructura massa perfecta i acaba amb una conclusió de manual: «En definitiva…»."
    ]
  },
  missatgeIA: {
    tipus: "text", estil: "xat", resposta: "ia",
    titol: "Missatge a un amic",
    context: "Missatge enviat per una aplicació de xat.",
    contingut: "Hola! Espero que estiguis gaudint d'un dia fantàstic. 😊 Volia agrair-te sincerament la teva amistat: ets una persona increïblement especial i valuosa. Recorda que sempre pots comptar amb mi per a qualsevol cosa que necessitis!",
    pistes: [
      "És massa formal per a un missatge entre amics: sembla una targeta de felicitació.",
      "Els elogis són genèrics: no diu res concret que hagin fet junts.",
      "Les frases són llargues i perfectes, sense cap abreviatura ni cap broma pròpia."
    ],
    nota: "Ara bé: hi ha persones que escriuen així de formal. Per això una sola pista no és mai una prova."
  },
  missatgePersona: {
    tipus: "text", estil: "xat", resposta: "persona",
    titol: "Missatge a un amic",
    context: "Missatge enviat per una aplicació de xat.",
    contingut: "ei!! demà portes la pilota? jo porto les cartes de monstres 🐉 ah i no diguis res del pastís a la profe q és sorpresa 🤫",
    pistes: [
      "Escriu ràpid, en minúscules i amb abreviatures («q»), com fem quan xategem.",
      "Parla de coses que només coneixen els dos amics: la pilota, les cartes, el pastís sorpresa.",
      "Té un objectiu molt concret i pràctic: organitzar l'endemà."
    ]
  },
  parcSaluda: {
    tipus: "imatge", dibuix: "parcSaluda", resposta: "ia",
    titol: "Foto al parc",
    context: "Imagina que és una foto que algú ha compartit a internet.",
    peu: "Una persona saluda al parc, al costat d'un cartell de benvinguda.",
    pistes: [
      "La mà té sis dits! Les IA sovint s'equivoquen amb les mans i els dits.",
      "El cartell té lletres impossibles o girades: a les IA els costa escriure text dins les imatges.",
      "El banc sura: les potes no toquen a terra i l'ombra queda lluny."
    ],
    nota: "Compte: les IA milloren molt de pressa i cada cop fan menys errors com aquests."
  },
  dibuixInfant: {
    tipus: "imatge", dibuix: "dibuixInfant", resposta: "persona",
    titol: "Dibuix de casa meva",
    context: "Un dibuix fet amb ceres i fotografiat amb el mòbil.",
    peu: "Una casa, un sol amb cara, dues persones i un gos.",
    pistes: [
      "Els traços tremolen i el color surt de la ratlla, com quan pintem amb ceres.",
      "Hi ha una part ratllada: algú s'ha equivocat i ho ha tapat.",
      "Les lletres són irregulars però formen paraules amb sentit: «LA MEVA CASA»."
    ],
    nota: "Una IA també pot imitar un dibuix infantil. La pista més forta seria saber d'on surt: qui l'ha fet i on s'ha publicat."
  },
  ombresIA: {
    tipus: "imatge", dibuix: "ombresIA", resposta: "ia",
    titol: "Tarda de sol",
    context: "Una foto d'un passeig, compartida en una xarxa social.",
    peu: "Un passeig amb dos arbres, una persona i un fanal en un dia de sol.",
    pistes: [
      "El sol és a l'esquerra, però l'ombra de la persona va cap al sol. Les ombres sempre van al costat contrari de la llum!",
      "El fanal no té ombra, i els arbres sí.",
      "Els dos arbres són exactament iguals, com si estiguessin copiats i enganxats."
    ]
  },
  parcCoherent: {
    tipus: "imatge", dibuix: "parcCoherent", resposta: "persona",
    titol: "Matí al parc",
    context: "Una foto d'un parc publicada al web d'un ajuntament.",
    peu: "Un parc amb dos arbres, una persona, un banc i un cartell.",
    pistes: [
      "Totes les ombres van cap al mateix costat, el contrari del sol. És coherent!",
      "El cartell es llegeix bé: «PARC».",
      "Els arbres són diferents entre ells i hi ha petits detalls a l'atzar, com les fulles a terra."
    ],
    nota: "Que una imatge no tingui errors no demostra que sigui real. Aquí ens ajuda saber d'on surt: un web oficial que podem consultar."
  },
  flecaIA: {
    tipus: "imatge", dibuix: "flecaIA", resposta: "ia",
    titol: "La fleca del barri",
    context: "Una imatge d'una botiga que circula per missatges.",
    peu: "La façana d'una fleca amb rètol, rellotge i aparador amb pa.",
    pistes: [
      "El rètol té lletres barrejades que no formen cap paraula: «FLEQRA DE PAAN».",
      "El rellotge té números impossibles (13, 17, dos 3…) i tres agulles.",
      "A l'aparador, un croissant i una barra de pa es fonen en una sola peça."
    ]
  },
  tardorIA: {
    tipus: "text", estil: "ma", resposta: "ia",
    titol: "Per què m'agrada la tardor",
    context: "Redacció sobre l'estació preferida.",
    contingut: "La tardor és una estació màgica plena de colors vibrants. Les fulles cauen suaument i creen una catifa daurada sota els nostres peus. És el moment perfecte per gaudir d'una tassa de xocolata calenta i reflexionar sobre la bellesa de la natura. Sens dubte, la tardor ens recorda que els canvis poden ser meravellosos.",
    pistes: [
      "Fa servir moltes expressions boniques però molt repetides: «estació màgica», «colors vibrants», «catifa daurada».",
      "No hi ha cap experiència personal: no sabem què fa ni què sent qui ho escriu.",
      "Acaba amb una lliçó («els canvis poden ser meravellosos»), un final molt típic dels textos generats."
    ]
  },
  tardorPersona: {
    tipus: "text", estil: "ma", resposta: "persona",
    titol: "Per què m'agrada la tardor",
    context: "Redacció sobre l'estació preferida.",
    contingut: "La tardor m'agrada perquè puc saltar sobre les fulles seques i fan crec, crec. El que no m'agrada és que es fa fosc aviat i no puc jugar a futbol després de l'escola. La meva mare fa castanyes al forn i a vegades se li cremen una mica, però jo me les menjo igual.",
    pistes: [
      "Té sons inventats («crec, crec») i detalls de casa seva, com les castanyes que es cremen.",
      "Diu el que li agrada i també el que no: les opinions sinceres solen ser variades.",
      "És senzill i natural, sense paraules grandioses."
    ]
  },
  llibreIA: {
    tipus: "text", estil: "ma", resposta: "ia",
    titol: "Opinió sobre un llibre",
    context: "Ressenya d'un llibre llegit a classe.",
    contingut: "Aquest llibre explora temes universals com l'amistat, la valentia i el creixement personal. A través d'una narrativa captivadora, l'autor ens convida a reflexionar sobre la importància de ser fidels a nosaltres mateixos. Una lectura imprescindible que deixa una empremta duradora.",
    pistes: [
      "Podria servir per a gairebé qualsevol llibre! No diu com es diu el protagonista ni què passa.",
      "Fa servir expressions de contracoberta: «narrativa captivadora», «lectura imprescindible».",
      "Tot és positiu i perfecte: no hi ha cap opinió personal ni cap dubte."
    ]
  },
  llibrePersona: {
    tipus: "text", estil: "ma", resposta: "persona",
    titol: "Opinió sobre un llibre",
    context: "Ressenya d'un llibre llegit a classe.",
    contingut: "El llibre va d'un nen que troba un drac a les golfes de casa seva. Al principi m'avorria una mica, però quan el drac es menja els deures (de veritat!) em vaig morir de riure. El final no m'ha agradat gaire perquè el drac se'n va. Jo hauria fet una segona part on torna.",
    pistes: [
      "Explica escenes concretes del llibre: el drac, les golfes, els deures.",
      "Té opinions sinceres, també negatives («m'avorria una mica», «el final no m'ha agradat»).",
      "Proposa una idea pròpia: fer una segona part."
    ]
  },
  avisFamilies: {
    tipus: "text", estil: "formal", resposta: "persona",
    titol: "Avís per a les famílies",
    context: "Nota breu que un docent envia a les famílies.",
    contingut: "Benvolgudes famílies: us recordem que dijous farem la sortida al bosc. Cal portar esmorzar, aigua, gorra i calçat còmode. Si plou, la sortida s'ajornarà i us n'avisarem. Moltes gràcies per la col·laboració.",
    pistes: [
      "És formal i correcte perquè ha de ser clar per a moltes famílies, no perquè sigui d'IA.",
      "Té informació pràctica i concreta: dijous, esmorzar, gorra, què passa si plou.",
      "Molts textos escrits per persones (avisos, normes, receptes) són ordenats i correctes."
    ],
    nota: "Aquest era un cas trampa: si l'has marcat com a IA, és normal! Un text ben escrit no és cap prova. Mai no hem d'acusar ningú només per com escriu."
  }
};

var RONDES = [
  {
    id: "r1", emoji: "📝", nom: "Primeres pistes",
    descripcio: "Textos curts: redaccions i missatges.",
    cartes: ["platjaPersona", "platjaIA", "missatgeIA", "missatgePersona"],
    preguntes: [
      "Quines paraules o frases us han fet sospitar?",
      "Un text ben escrit vol dir que l'ha fet una IA? Per què?",
      "Com escriuríeu vosaltres un missatge a un amic o una amiga?"
    ]
  },
  {
    id: "r2", emoji: "🖼️", nom: "Ulls de detectiu",
    descripcio: "Imatges amb mans, lletres i ombres.",
    cartes: ["parcSaluda", "dibuixInfant", "ombresIA", "parcCoherent", "flecaIA"],
    preguntes: [
      "Quina pista ha estat la més fàcil de veure? I la més difícil?",
      "Si una imatge no té cap error, vol dir que és real?",
      "On podríem comprovar si una foto és certa? (Qui l'ha publicat, on, quan…)"
    ]
  },
  {
    id: "r3", emoji: "🧩", nom: "Casos difícils",
    descripcio: "Textos més llargs i algun parany.",
    cartes: ["tardorIA", "tardorPersona", "llibreIA", "llibrePersona", "avisFamilies"],
    preguntes: [
      "Hi ha hagut alguna targeta en què no estàvem d'acord? Quins arguments hem donat?",
      "Per què és injust acusar algú d'haver fet servir IA només per com escriu?",
      "Si una IA t'ajuda a fer una feina, com ho pots explicar de manera honesta?"
    ]
  }
];

var EQUIPS_BASE = [
  { nom: "Equip Lupa", emoji: "🔍", color: "#c73a1f" },
  { nom: "Equip Petjada", emoji: "👣", color: "#0f7b66" },
  { nom: "Equip Brúixola", emoji: "🧭", color: "#5b3fc4" },
  { nom: "Equip Llanterna", emoji: "🔦", color: "#9a5a00" },
  { nom: "Equip Barret", emoji: "🎩", color: "#1f5fb8" },
  { nom: "Equip Pista", emoji: "🧩", color: "#b0306e" }
];

/* =========================================================
   3. PREFERÈNCIES (només localStorage, amb botó per esborrar)
   ========================================================= */

var CLAU = "detectiuIA.v1";

function llegeixPrefs() {
  try {
    var t = window.localStorage.getItem(CLAU);
    return t ? JSON.parse(t) : {};
  } catch (e) { return {}; }
}
function desaPrefs(p) {
  try { window.localStorage.setItem(CLAU, JSON.stringify(p)); } catch (e) { /* sense emmagatzematge */ }
}
function esborraPrefs() {
  try { window.localStorage.removeItem(CLAU); } catch (e) { /* res */ }
}

/* =========================================================
   4. ESTAT I UTILITATS
   ========================================================= */

var $ = function (id) { return document.getElementById(id); };
var prefs = llegeixPrefs();

var estat = {
  mode: "individual",
  rondes: [],        // rondes triades (objectes)
  ronda: 0,          // índex dins estat.rondes
  carta: 0,          // índex dins la ronda
  ordre: [],         // claus de targetes barrejades de la ronda actual
  revelat: false,
  encerts: 0, respostes: 0,
  encertsRonda: 0, respostesRonda: 0,
  equips: []         // {nom, emoji, color, punts, encertat}
};

function barreja(llista) {
  var a = llista.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var t = a[i]; a[i] = a[j]; a[j] = t;
  }
  return a;
}

function escapa(t) {
  return String(t).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}

var VISTES = ["inici", "joc", "debat", "final", "guia"];
function mostra(nom) {
  VISTES.forEach(function (v) { $("vista-" + v).hidden = (v !== nom); });
  window.scrollTo(0, 0);
  var h = document.querySelector("#vista-" + nom + " h1, #vista-" + nom + " h2");
  if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
}

/* =========================================================
   5. PANTALLA D'INICI
   ========================================================= */

function pintaInici() {
  $("detectiu-inici").innerHTML = detectiuSVG("content");

  var triades = Array.isArray(prefs.rondes) && prefs.rondes.length ? prefs.rondes : RONDES.map(function (r) { return r.id; });
  $("rondes-tria").innerHTML = RONDES.map(function (r, i) {
    var marcat = triades.indexOf(r.id) >= 0 ? " checked" : "";
    return '<label class="opcio-ronda"><input type="checkbox" name="ronda" value="' + r.id + '"' + marcat + '>' +
      '<span class="opcio-caixa"><span class="opcio-emoji" aria-hidden="true">' + r.emoji + '</span>' +
      '<strong>Ronda ' + (i + 1) + ': ' + escapa(r.nom) + '</strong><small>' + escapa(r.descripcio) + ' (' + r.cartes.length + ' targetes)</small></span></label>';
  }).join("");

  if (prefs.mode === "equips") {
    document.querySelector('input[name="mode"][value="equips"]').checked = true;
  }
  if (prefs.numEquips) { $("num-equips").value = String(prefs.numEquips); }
  actualitzaModeConfig();
}

function actualitzaModeConfig() {
  var equips = document.querySelector('input[name="mode"]:checked').value === "equips";
  $("equips-config").hidden = !equips;
  if (equips) { pintaNomsEquips(); }
}

function pintaNomsEquips() {
  var n = parseInt($("num-equips").value, 10) || 3;
  var noms = Array.isArray(prefs.nomsEquips) ? prefs.nomsEquips : [];
  var actuals = Array.prototype.map.call(document.querySelectorAll(".noms-equips input"), function (i) { return i.value; });
  var html = "";
  for (var i = 0; i < n; i++) {
    var b = EQUIPS_BASE[i];
    var valor = actuals[i] || noms[i] || b.nom;
    html += '<label><span class="punt-color" style="background:' + b.color + '" aria-hidden="true"></span>' +
      '<span aria-hidden="true">' + b.emoji + '</span>' +
      '<input type="text" maxlength="24" value="' + escapa(valor) + '" aria-label="Nom de l\'equip ' + (i + 1) + '"></label>';
  }
  $("noms-equips").innerHTML = html;
}

function comenca(ev) {
  if (ev) { ev.preventDefault(); }
  var ids = Array.prototype.map.call(document.querySelectorAll('input[name="ronda"]:checked'), function (i) { return i.value; });
  if (!ids.length) {
    ids = RONDES.map(function (r) { return r.id; });
  }
  estat.mode = document.querySelector('input[name="mode"]:checked').value;
  estat.rondes = RONDES.filter(function (r) { return ids.indexOf(r.id) >= 0; });
  estat.ronda = 0;
  estat.encerts = 0; estat.respostes = 0;

  prefs.rondes = ids;
  prefs.mode = estat.mode;
  if (estat.mode === "equips") {
    var noms = Array.prototype.map.call(document.querySelectorAll(".noms-equips input"), function (i) { return i.value.trim(); });
    estat.equips = noms.map(function (nom, i) {
      var b = EQUIPS_BASE[i];
      return { nom: nom || b.nom, emoji: b.emoji, color: b.color, punts: 0, encertat: false };
    });
    prefs.numEquips = noms.length;
    prefs.nomsEquips = estat.equips.map(function (e) { return e.nom; });
  } else {
    estat.equips = [];
  }
  desaPrefs(prefs);
  iniciaRonda();
}

/* =========================================================
   6. JOC
   ========================================================= */

function iniciaRonda() {
  var r = estat.rondes[estat.ronda];
  estat.ordre = barreja(r.cartes);
  estat.carta = 0;
  estat.encertsRonda = 0; estat.respostesRonda = 0;
  mostra("joc");
  pintaCarta();
}

function totalCartes() {
  return estat.rondes.reduce(function (s, r) { return s + r.cartes.length; }, 0);
}
function cartesFetes() {
  var s = 0;
  for (var i = 0; i < estat.ronda; i++) { s += estat.rondes[i].cartes.length; }
  return s + estat.carta;
}

function pintaCarta() {
  var r = estat.rondes[estat.ronda];
  var t = TARGETES[estat.ordre[estat.carta]];
  estat.revelat = false;

  $("progres-text").textContent = r.emoji + " Ronda " + (estat.ronda + 1) + " de " + estat.rondes.length + " · " + r.nom +
    " — Targeta " + (estat.carta + 1) + " de " + estat.ordre.length;
  $("barra-plena").style.width = (100 * cartesFetes() / totalCartes()) + "%";

  $("carta-tipus").textContent = t.tipus === "text" ? "📝 Text" : "🖼️ Imatge";
  $("titol-carta").textContent = t.titol;
  $("carta-context").textContent = t.context;

  var c = $("carta-contingut");
  c.classList.remove("revelat");
  if (t.tipus === "text") {
    c.innerHTML = '<blockquote class="text-carta ' + (t.estil || "") + '">' + escapa(t.contingut) + '</blockquote>';
  } else {
    c.innerHTML = '<figure class="imatge-carta">' + DIBUIXOS[t.dibuix]() +
      '<figcaption>' + escapa(t.peu) + '</figcaption></figure>';
  }

  $("decisio").hidden = false;
  $("botons-individual").hidden = estat.mode === "equips";
  $("botons-equips").hidden = estat.mode !== "equips";
  $("resultat").hidden = true;
  $("vista-joc").classList.remove("amb-resultat");
  estat.equips.forEach(function (e) { e.encertat = false; });
  pintaMarcador();

  var h = $("titol-carta");
  h.setAttribute("tabindex", "-1");
  h.focus({ preventScroll: true });
}

function nomResposta(r) { return r === "ia" ? "🤖 IA" : "🧒 Persona"; }

function revela(triada) {
  if (estat.revelat) { return; }
  estat.revelat = true;
  var t = TARGETES[estat.ordre[estat.carta]];
  var res = $("resultat");
  res.classList.remove("encert", "error", "neutre");

  var titol, estatDet;
  if (estat.mode === "equips") {
    res.classList.add("neutre");
    titol = "Solució revelada!";
    estatDet = "content";
  } else {
    var be = triada === t.resposta;
    estat.respostes++; estat.respostesRonda++;
    if (be) { estat.encerts++; estat.encertsRonda++; }
    res.classList.add(be ? "encert" : "error");
    titol = be ? "Molt bé, detectiu! 🎉" : "Ui! Aquesta era difícil. 🤔";
    estatDet = be ? "content" : "pensa";
  }
  $("mini-detectiu").innerHTML = detectiuSVG(estatDet);
  $("resultat-titol").textContent = titol;
  $("resultat-solucio").innerHTML = "Té trets de: <span class=\"xip " + t.resposta + "\">" +
    (t.resposta === "ia" ? "🤖 IA" : "🧒 Persona") + "</span>" +
    (estat.mode !== "equips" ? " · Tu has dit: " + nomResposta(triada) : "");

  $("pistes").innerHTML = t.pistes.map(function (p) { return "<li>" + escapa(p) + "</li>"; }).join("");
  if (t.nota) { $("nota").hidden = false; $("nota").textContent = "💡 " + t.nota; } else { $("nota").hidden = true; }

  $("carta-contingut").classList.add("revelat");
  $("decisio").hidden = true;

  if (estat.mode === "equips") {
    $("punts-equips").hidden = false;
    $("llista-punts").innerHTML = estat.equips.map(function (e, i) {
      return '<button type="button" class="boto-equip" style="--c:' + e.color + '" aria-pressed="false" data-equip="' + i + '">' +
        '<span aria-hidden="true">' + e.emoji + '</span> ' + escapa(e.nom) + '</button>';
    }).join("");
  } else {
    $("punts-equips").hidden = true;
  }

  var ultima = estat.carta === estat.ordre.length - 1;
  $("btn-seguent").innerHTML = ultima
    ? '<span aria-hidden="true">💬</span> Moment de comentar'
    : '<span aria-hidden="true">➜</span> Següent targeta';

  res.hidden = false;
  $("vista-joc").classList.add("amb-resultat");
  pintaMarcador();
  res.setAttribute("tabindex", "-1");
  res.focus({ preventScroll: true });
  var preferMenys = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (window.innerWidth < 1100 || !document.documentElement.classList.contains("pantalla")) {
    res.scrollIntoView({ behavior: preferMenys ? "auto" : "smooth", block: "start" });
  }
}

function canviaPuntEquip(i) {
  var e = estat.equips[i];
  e.encertat = !e.encertat;
  e.punts += e.encertat ? 1 : -1;
  var b = document.querySelector('.boto-equip[data-equip="' + i + '"]');
  if (b) { b.setAttribute("aria-pressed", e.encertat ? "true" : "false"); }
  pintaMarcador();
}

function seguent() {
  if (!estat.revelat) { return; }
  if (estat.carta < estat.ordre.length - 1) {
    estat.carta++;
    pintaCarta();
  } else {
    pintaDebat();
  }
}

function pintaMarcador() {
  var m = $("marcador");
  var enJoc = !$("vista-joc").hidden || !$("vista-debat").hidden;
  if (!enJoc) { m.hidden = true; return; }
  m.hidden = false;
  if (estat.mode === "equips") {
    m.innerHTML = estat.equips.map(function (e) {
      return '<span title="' + escapa(e.nom) + '"><span aria-hidden="true">' + e.emoji + '</span> ' + e.punts +
        '<span class="visualment-amagat"> punts de ' + escapa(e.nom) + '</span></span>';
    }).join("");
  } else {
    m.innerHTML = '<span>⭐ ' + estat.encerts + ' / ' + estat.respostes + '<span class="visualment-amagat"> encerts</span></span>';
  }
}

/* =========================================================
   7. DEBAT I FINAL
   ========================================================= */

function pintaDebat() {
  var r = estat.rondes[estat.ronda];
  mostra("debat");
  $("detectiu-debat").innerHTML = detectiuSVG("pensa");
  $("debat-ronda").textContent = "Final de la ronda " + (estat.ronda + 1) + " · " + r.nom;
  $("debat-punts").textContent = estat.mode === "equips"
    ? "Abans de continuar, parlem-ne en gran grup."
    : "Has encertat " + estat.encertsRonda + " de " + estat.respostesRonda + " targetes. Ara, parlem-ne!";
  $("preguntes-debat").innerHTML = r.preguntes.map(function (p) { return "<li>" + escapa(p) + "</li>"; }).join("");
  var ultima = estat.ronda === estat.rondes.length - 1;
  $("btn-continua").innerHTML = ultima
    ? '<span aria-hidden="true">🏁</span> Veure el resultat final'
    : '<span aria-hidden="true">➜</span> Comença la ronda ' + (estat.ronda + 2);
  pintaMarcador();
}

function continua() {
  if (estat.ronda < estat.rondes.length - 1) {
    estat.ronda++;
    iniciaRonda();
  } else {
    pintaFinal();
  }
}

function pintaFinal() {
  mostra("final");
  $("marcador").hidden = true;
  $("detectiu-final").innerHTML = detectiuSVG("content");
  var html;
  if (estat.mode === "equips") {
    var ordenats = estat.equips.slice().sort(function (a, b) { return b.punts - a.punts; });
    html = '<p class="resum-punts">Tots els equips han investigat molt bé. Aquests són els punts:</p><ol class="classificacio">' +
      ordenats.map(function (e) {
        return '<li style="--c:' + e.color + '"><span aria-hidden="true">' + e.emoji + '</span> ' + escapa(e.nom) +
          '<span class="pts">' + e.punts + (e.punts === 1 ? " punt" : " punts") + '</span></li>';
      }).join("") + '</ol>';
  } else {
    var pct = estat.respostes ? estat.encerts / estat.respostes : 0;
    var frase = pct >= 0.8 ? "Tens uns ulls de detectiu increïbles! 🕵️"
      : pct >= 0.5 ? "Bona feina! Cada pista t'ha fet més expert o experta."
        : "Has après moltes pistes noves. Els millors detectius també s'equivoquen!";
    html = '<p class="resum-punts">Has encertat <strong>' + estat.encerts + ' de ' + estat.respostes + '</strong> targetes.</p><p>' + frase + '</p>';
  }
  $("final-punts").innerHTML = html;
}

/* =========================================================
   8. PANTALLA DIGITAL, PANTALLA COMPLETA I ESDEVENIMENTS
   ========================================================= */

function aplicaPantalla(actiu) {
  document.documentElement.classList.toggle("pantalla", actiu);
  $("btn-pantalla").setAttribute("aria-pressed", actiu ? "true" : "false");
}

function canviaPantallaCompleta() {
  var d = document;
  try {
    if (d.fullscreenElement || d.webkitFullscreenElement) {
      (d.exitFullscreen || d.webkitExitFullscreen).call(d);
    } else {
      var el = d.documentElement;
      (el.requestFullscreen || el.webkitRequestFullscreen).call(el);
    }
  } catch (e) { /* el navegador no ho permet */ }
}

function enllaca() {
  $("form-config").addEventListener("submit", comenca);
  document.querySelectorAll('input[name="mode"]').forEach(function (r) {
    r.addEventListener("change", actualitzaModeConfig);
  });
  $("num-equips").addEventListener("change", pintaNomsEquips);

  document.querySelectorAll("[data-anar]").forEach(function (b) {
    b.addEventListener("click", function () { mostra(b.getAttribute("data-anar")); pintaMarcador(); });
  });

  document.querySelectorAll(".boto-decisio").forEach(function (b) {
    b.addEventListener("click", function () { revela(b.getAttribute("data-resposta")); });
  });
  $("btn-revela").addEventListener("click", function () { revela(null); });
  $("btn-seguent").addEventListener("click", seguent);
  $("btn-continua").addEventListener("click", continua);
  $("btn-torna-jugar").addEventListener("click", function () {
    estat.equips.forEach(function (e) { e.punts = 0; });
    estat.ronda = 0; estat.encerts = 0; estat.respostes = 0;
    iniciaRonda();
  });
  $("llista-punts").addEventListener("click", function (ev) {
    var b = ev.target.closest(".boto-equip");
    if (b) { canviaPuntEquip(parseInt(b.getAttribute("data-equip"), 10)); }
  });

  $("btn-pantalla").addEventListener("click", function () {
    var actiu = !document.documentElement.classList.contains("pantalla");
    aplicaPantalla(actiu);
    prefs.pantalla = actiu;
    desaPrefs(prefs);
  });
  $("btn-complet").addEventListener("click", canviaPantallaCompleta);

  $("btn-esborra").addEventListener("click", function () {
    esborraPrefs();
    prefs = {};
    aplicaPantalla(false);
    pintaInici();
    $("avis-esborrat").textContent = "✔ Fet! S'han esborrat les dades guardades en aquest navegador.";
  });

  document.addEventListener("keydown", function (ev) {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) { return; }
    var etiqueta = (ev.target.tagName || "").toLowerCase();
    if (etiqueta === "input" || etiqueta === "select" || etiqueta === "textarea") { return; }
    var esBoto = etiqueta === "button";
    var tecla = ev.key;

    if (!$("vista-joc").hidden) {
      if (!estat.revelat) {
        if (estat.mode !== "equips" && (tecla === "p" || tecla === "P")) { revela("persona"); ev.preventDefault(); }
        else if (estat.mode !== "equips" && (tecla === "i" || tecla === "I")) { revela("ia"); ev.preventDefault(); }
        else if (estat.mode === "equips" && tecla === "Enter" && !esBoto) { revela(null); ev.preventDefault(); }
      } else if ((tecla === "Enter" && !esBoto) || tecla === "ArrowRight") {
        seguent(); ev.preventDefault();
      }
    } else if (!$("vista-debat").hidden && ((tecla === "Enter" && !esBoto) || tecla === "ArrowRight")) {
      continua(); ev.preventDefault();
    }
  });
}

/* =========================================================
   9. INICI
   ========================================================= */

aplicaPantalla(prefs.pantalla === true);
pintaInici();
enllaca();
