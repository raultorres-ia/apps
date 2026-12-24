# SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
"""Monta js/idioma-en.js, el diccionario de inglés de Ninth Wave, a partir de idioma/es-en.json. Autoría: Raül Torres.
Uso: python idioma/construye.py. No hace falta nada más que Python.
es-en.json es una lista de {"es": …, "en": …}. Un texto con huecos se escribe con {0}, {1}… (lo que en el código es ${…}); los
huecos se pueden cambiar de orden en inglés. Las teclas entre corchetes, como |[salto]|, se dejan igual en los dos idiomas.
Si «en» es igual que «es» (nombres propios, teclas), la entrada no se guarda. Con "trozo": true, un texto corto se traduce
también cuando va dentro de otro más largo (por defecto solo lo hacen los de cuatro letras o más). Con "plantilla": true, un texto
con huecos vale aunque tenga menos de seis letras fijas."""
import io, json, os, re
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.dirname(AQUI)
L = json.load(io.open(os.path.join(AQUI, 'es-en.json'), encoding='utf-8'))
exactos, plantillas, avisos, trozos = {}, [], [], []
HUECO = re.compile(r'\{(\d+)\}')
for e in L:
    es, en = e['es'], e['en']
    if es == en or not en.strip(): continue
    if sorted(HUECO.findall(es)) != sorted(HUECO.findall(en)): avisos.append('huecos distintos: ' + es[:70]); continue
    if sorted(re.findall(r'\[!?[a-zA-Z0-9]+\]', es)) != sorted(re.findall(r'\[!?[a-zA-Z0-9]+\]', en)): avisos.append('teclas distintas: ' + es[:70]); continue
    if e.get('trozo'): trozos.append([es, en])      # trozo corto que vale también dentro de un texto más largo («más», «arriba»)
    if not HUECO.search(es): exactos[es] = en; continue
    letras = len(re.findall(r'[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]', HUECO.sub('', es)))
    if letras < 6 and not e.get('plantilla'): continue      # «{0} de {1}» casaría con medio juego: esos textos se arman por trozos
    orden = HUECO.findall(es); f = re.escape(es)
    for k in orden: f = f.replace(re.escape('{' + k + '}'), '(.+?)', 1)
    plantillas.append((letras, f, HUECO.sub(lambda m: '{%d}' % orden.index(m.group(1)), en)))
# Las lecciones llevan teclas entre barras («Esquiva con|[esquiva]|y corre»): el juego las parte y pone cada trozo por separado,
# así que cada trozo entra también por su cuenta
TECLA = re.compile(r'^\s*\[!?[a-zA-Z0-9]+\]\s*$')
for e in L:
    if '|' not in e['es'] or HUECO.search(e['es']): continue
    a, b = e['es'].split('|'), e['en'].split('|')
    if len(a) != len(b) or any(bool(TECLA.match(x)) != bool(TECLA.match(y)) for x, y in zip(a, b)): avisos.append('trozos que no casan: ' + e['es'][:70]); continue
    for x, y in zip(a, b):
        if not TECLA.match(x) and x.strip() and y.strip() and x.strip() != y.strip(): exactos.setdefault(x.strip(), y.strip())
plantillas.sort(key=lambda p: -p[0])
sal = os.path.join(RAIZ, 'js', 'idioma-en.js')
with io.open(sal, 'w', encoding='utf-8', newline='\n') as f:
    f.write('// SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres\n')
    f.write('// Ninth Wave · diccionario de inglés. Lo escribe idioma/construye.py a partir de idioma/es-en.json: no se edita a mano.\n')
    f.write("'use strict';\nconst IDIOMA_EN = {\n  exactos: " + json.dumps(exactos, ensure_ascii=False, sort_keys=True, separators=(',', ':')) + ',\n')
    f.write('  plantillas: ' + json.dumps([[p[1], p[2]] for p in plantillas], ensure_ascii=False, separators=(',', ':')) + ',\n')
    f.write('  trozos: ' + json.dumps(trozos, ensure_ascii=False, separators=(',', ':')) + ',\n};\n')
print(len(exactos), 'textos enteros,', len(plantillas), 'plantillas,', os.path.getsize(sal) // 1024, 'KB')
for a in avisos: print('AVISO', a)
