# 🎮 Taules en joc

Aplicació web per practicar les **taules de multiplicar** com si fos un videojoc retro, pensada per a l'alumnat de **4t de primària**.

## Què hi ha
- **Mapa d'illes:** una illa per a cada taula (de l'1 al 10) i una illa final de **taules barrejades**, que s'obre quan tens medalla a 5 illes.
- **Nivells de 10 preguntes** amb quatre tipus de pregunta: calcular el resultat, trobar el factor que falta, triar entre quatre opcions i veritat o mentida.
- **Medalles i estrelles:** bronze (6 encerts), plata (8 encerts, o 7 si respons ràpid) i or (10 encerts, o 9 si respons ràpid). «Ràpid» vol dir 5 segons o menys de mitjana. Cada medalla val d'1 a 3 estrelles.
- **En Píxel**, un personatge de píxels que celebra els encerts i t'anima quan t'equivoques.
- **Temps opcional** per pregunta (sense temps, 20 s, 12 s o 8 s) i **so retro** que es pot apagar.
- **Repàs dels errors:** torna a preguntar les multiplicacions que has fallat fins que les encertes.
- **Mode mestre:** repte per a tota la classe a la pantalla digital, amb una pregunta gegant, compte enrere, botó per mostrar la resposta i pantalla completa.

## Com s'utilitza
1. Obre `index.html` amb doble clic (o publica la carpeta a GitHub Pages). No cal internet.
2. Prem **▶ Juga**, tria una illa i respon les 10 preguntes amb el teclat de la pantalla o amb el de l'ordinador (números, Retrocés i Intro; 1-4 per a les opcions; V/M per a veritat o mentida).
3. Al **Mode mestre**, tria les taules, els segons i el nombre de preguntes. Tecles: **Espai** mostra la resposta o passa a la següent, **P** fa pausa i **Esc** surt.

Enllaços directes: `index.html#mapa`, `index.html#mestre`, `index.html#opcions` o `index.html#nivell-7` (`#nivell-mix` per a les barrejades).

## Privadesa
El progrés (medalles, estrelles i errors) es desa només al navegador (`localStorage`) i no inclou cap nom. A **⚙️ Opcions → Esborra el progrés** es pot esborrar tot.

## Fitxers
- `index.html` — estructura de les pantalles.
- `estil.css` — estil retro (píxels, colors vius, adaptat a mòbil i a pantalla digital).
- `app.js` — lògica del joc, so (WebAudio), personatge i mode mestre.

## Llicència
© 2026 Raül Torres Cobos · Codi: [AGPL v3](https://www.gnu.org/licenses/agpl-3.0.html) · Continguts: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.ca)
