# Generador de fitxes de càlcul

Aplicació web per a mestres de primària que crea fitxes d'operacions a punt per imprimir, amb el solucionari a la segona pàgina.

## Què fa
- **Operacions:** sumes, restes, multiplicacions, divisions o barrejades.
- **Portant o sense portar** (o indiferent). A les divisions es pot triar si són exactes, amb residu o indiferent.
- **Xifres** de cada nombre (del dividend i del divisor a les divisions).
- **De 2 a 40 exercicis**, en **columna** (les divisions, amb la galera) o en **horitzontal**.
- **Títol** de la fitxa i, si es vol, **espai per al nom i la data**.
- **Problemes curts** (fins a 8) amb objectes quotidians, sense noms de persones.
- **Llavor:** amb les mateixes opcions i la mateixa llavor surt sempre la mateixa fitxa. El botó «Nova fitxa» en fa una de nova.
- **Solucionari** a la pestanya del costat i, en imprimir, a la segona pàgina.
- **Mode pantalla** per projectar la fitxa a la pissarra digital (tecla Esc per sortir).

## Com es fa servir
1. Obre `index.html` amb doble clic (o des de la seva adreça web). No cal internet ni instal·lar res.
2. Tria les opcions al tauler de l'esquerra: la vista prèvia es posa al dia sola.
3. Prem **🖨️ Imprimir** (o Ctrl+P) i tria paper A4. Si no vols el solucionari, desmarca «Imprimir el solucionari».
4. Per tornar a tenir la mateixa fitxa, apunta la llavor (surt al peu del full) o desa l'enllaç de la pàgina als preferits: hi van totes les opcions.

## Privadesa
L'aplicació no envia res enlloc. Només si marques «Recorda les opcions en aquest navegador» es desen les opcions al navegador (`localStorage`); el botó «Esborra les dades desades» les elimina.

## Llicència
© 2026 Raül Torres Cobos. Codi: [AGPL v3](https://www.gnu.org/licenses/agpl-3.0.html) · Continguts: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.ca). Vegeu `LICENSE`.
