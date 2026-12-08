# La calculadora espatllada

Joc de càlcul mental i estratègia per a 4t de primària. Cada repte proposa
un nombre que té almenys una xifra espatllada. Es pot arribar al resultat
amb una operació, i també es poden encadenar càlculs per explorar altres camins.

L’aplicació està en català i en castellà: l’idioma es canvia amb els botons
**CA** i **ES** de la capçalera, sense tornar a carregar la pàgina.

## Com es juga?

1. Obre `index.html` al navegador i tria un dels quatre nivells.
2. Mira el nombre del repte i les tecles espatllades. Prova un càlcul amb
   les tecles que funcionen. Si falla el 7 i busques el 72, pots fer 80 − 8.
3. Prem **=** per comprovar el càlcul. Pots aprofitar el resultat per continuar
   calculant. El quadern recull les operacions perquè puguis explicar com ho has fet.

Cada partida té deu reptes. L’opció **Sense temps** està seleccionada d’entrada.
Amb **Contrarellotge** tens 60 segons per repte. Quan s’acaba el temps, es mostra
una solució i pots continuar. Cada repte aconseguit dona una estrella.

## Nivells

| Nivell | Nombre del repte | Operacions i tecles |
| --- | ---: | --- |
| Primers passos | Fins a 100 | Suma i resta. Una xifra espatllada. |
| Més camins | Fins a 1.000 | Suma, resta i multiplicació. Dues xifres espatllades. |
| Canvi de plans | Fins a 1.000 | Suma, resta, multiplicació i divisió exacta. Fallen dues o tres xifres i una operació. |
| Gran repte | Fins a 10.000 | Suma, resta, multiplicació i divisió exacta. Fallen tres o quatre tecles. Si resols el repte en un sol càlcul i sense pistes, guanyes una estrella extra. |

Abans de mostrar un repte, el joc comprova que pot obtenir el resultat amb
les tecles disponibles.

## Disseny universal per a l’aprenentatge

- **Representació.** El nombre del repte destaca i s’ofereixen opcions de lletra
  gran i alt contrast. Les tecles espatllades estan ratllades, tenen un símbol
  d’avís i s’identifiquen també amb text. Si el navegador té una veu local de
  l’idioma triat (català o castellà), apareix el botó **Escolta**.
- **Acció i expressió.** Es pot jugar amb el ratolí, amb el dit i amb el teclat
  físic. Es poden escriure xifres i fer servir `+`, `-`, `*` i `/`. Intro o
  `=` calcula, Retrocés esborra i Esc neteja la pantalla. Amb Tab i les fletxes
  es pot navegar pels controls. El quadern ajuda a explicar el procés.
- **Implicació.** Es pot jugar sense límit de temps i demanar ajuda de manera
  gradual. La primera pista suggereix una estratègia. La segona dona el primer
  pas. Després es pot veure una solució i passar al repte següent. Les pistes
  permeten obtenir l’estrella del repte. Al final es pot repetir o pujar de nivell.

El joc funciona sense connexió i no demana dades personals. Les preferències
d’idioma, lletra gran, contrast i so es recorden al navegador si permet l’emmagatzematge
local. El so es pot silenciar i la interfície respecta la preferència de moviment
reduït del dispositiu.

## Llicència

© 2026 Raül Torres · Codi: AGPL v3 · Continguts: CC BY-SA 4.0 (vegeu `LICENSE`).
