# Rúbrica ràpida

Aplicació web per a mestres per **crear rúbriques i avaluar amb un clic**. La nota numèrica i la qualitativa es calculen soles. Funciona al mòbil, a l'ordinador i a la pantalla digital de l'aula.

## Com s'obre
- Fes doble clic a `index.html` (no cal internet ni instal·lar res), o obre-la des de GitHub Pages.

## Què pots fer
- **Començar amb una plantilla:** expressió escrita, exposició oral, treball en equip, projecte i ús responsable de la tecnologia. En triar-ne una se'n fa una còpia que pots adaptar.
- **Crear i editar rúbriques:** títol, descripció, criteris (afegir, treure, pujar i baixar) i nivells (per defecte 4: Excel·lent, Notable, Assolit i En procés). Pots canviar el nom i el valor sobre 10 de cada nivell, afegir-ne fins a 6 i escriure un descriptor per a cada cel·la.
- **Pesos opcionals:** activa «Fer servir pesos per criteri» i posa un pes a cada criteri; l'app mostra el percentatge que representa.
- **Mode avaluació:** toca el nivell de cada criteri. Veuràs la nota sobre 10 i la qualificació (el nivell amb el valor més proper a la nota). Pots escriure el nom d'un alumne o grup, però **no es desa mai**: només es veu a la pantalla (i a la impressió o la còpia, si la fas).
- **Imprimir** en A4 apaïsat: la rúbrica en blanc des de l'editor, o amb les caselles marcades i la nota des del mode avaluació.
- **Copiar taula** per enganxar-la a Google Docs amb colors i vores (Ctrl+V).
- **Exportar i importar** en JSON per fer còpies de seguretat o compartir rúbriques amb altres docents.
- **Pantalla gran:** augmenta la mida de la lletra per a la pissarra digital.

## Com es calcula la nota
Cada nivell té un valor sobre 10 (per defecte 10, 8, 6 i 3). La nota és la mitjana dels valors dels nivells marcats; si hi ha pesos, és una mitjana ponderada. Si encara falten criteris per valorar, la nota es marca com a provisional.

## Privadesa
Les rúbriques es desen només en aquest navegador (`localStorage`). No s'envia res a cap servidor. El botó «Esborra totes les dades d'aquest navegador» ho elimina tot.

## Llicència
© 2026 Raül Torres Cobos · Codi: [AGPL v3](https://www.gnu.org/licenses/agpl-3.0.html) · Continguts: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.ca). Vegeu `LICENSE`.
