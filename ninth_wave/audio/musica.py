# SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
"""Música de Ninth Wave, compuesta y sintetizada aquí, sin samples ni servicios. Autoría: Raül Torres.
Uso: python musica.py [ciudad combate jefe]. Deja audio/musica/<nombre>.ogg (hace falta ffmpeg y numpy).
Cada pieza son 16 compases que cierran en bucle exacto: todo se suma en un búfer circular, también la reverberación y el eco.
- ciudad: la del título. La menor, 84 pulsos: colchón, arpegio con eco y una melodía en la segunda vuelta.
- combate: re menor, 140 pulsos: bajo en semicorcheas, bombo a negras y un tema en la segunda mitad.
- jefe: do menor con tritono, 150 pulsos a medio tiempo: bajo que gruñe, metales y timbales."""
import sys, os, subprocess, wave
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); SR = 44100; rng = np.random.default_rng(1907)
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
T = lambda d: np.arange(max(1, int(d * SR))) / SR
def pasa(x, fc, alto=False, q=4):
    F = np.fft.rfftfreq(len(x), 1 / SR); H = 1 / (1 + (F / fc) ** q); return np.fft.irfft(np.fft.rfft(x) * ((1 - H) if alto else H), len(x))
def banda(x, f0, f1): return pasa(pasa(x, f1), f0, True)
def sierra(f, d, des=0.): return 2 * np.mod(f * (1 + des) * T(d) + rng.random(), 1) - 1
def cuad(f, d, an=.5): return np.where(np.mod(f * T(d) + rng.random(), 1) < an, 1., -1.)
def env(n, a, cae, sos, r):       # ataque, caída hasta «sos» y cierre
    t = np.arange(n) / SR; d = n / SR; return np.minimum(t / a, 1) * (sos + (1 - sos) * np.exp(-np.maximum(t - a, 0) / cae)) * np.clip((d - t) / r, 0, 1)

# ---- voces
def colchon(m, d, fc=900):
    x = sum(sierra(hz(m), d, e) for e in (-.006, 0, .007)) / 3; return pasa(x, fc) * env(len(x), min(.5, d * .3), 9, 1, min(.7, d * .3))
def bajo(m, d, fc=420, pega=.006):
    f = hz(m); x = sierra(f, d) * .7 + np.sin(2 * np.pi * f * T(d)) * .9 + cuad(f / 2, d) * .12; return pasa(x, fc) * env(len(x), pega, .25, .55, .03)
def pulsada(m, d, fc=2600):
    f = hz(m); x = sierra(f, d) * .6 + cuad(f, d, .3) * .4; return pasa(x, fc) * env(len(x), .004, .16, 0, .02)
def canto(m, d, vib=5.2, hondo=.006):
    t = T(d); f = hz(m) * (1 + hondo * np.sin(2 * np.pi * vib * t) * np.clip(t / .25, 0, 1)); w = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(w) + np.sin(3 * w) / 9 + np.sin(2 * w) * .18) * env(len(t), .03, 1.2, .7, min(.12, d * .3))
def filo(m, d, fc=3200):
    x = sum(sierra(hz(m), d, e) for e in (-.004, .004)) / 2 + cuad(hz(m), d, .4) * .3; return pasa(x, fc) * env(len(x), .008, .5, .6, .04)
def metal(m, d, fc=1500):
    x = sum(sierra(hz(m), d, e) for e in (-.005, 0, .005)) / 3; t = T(d); return pasa(x, fc) * np.minimum(t / .05, 1) ** .7 * (.55 + .45 * np.exp(-t * 3)) * np.clip((len(t) / SR - t) / .08, 0, 1)

# ---- batería
def bombo(fuerza=1.):
    t = T(.38); f = 44 + 120 * np.exp(-t * 36); return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 8.5) + banda(rng.normal(size=len(t)), 1500, 6000) * np.exp(-t * 260) * .35) * fuerza
def caja(dura=.22):
    t = T(dura); return banda(rng.normal(size=len(t)), 170, 7000) * np.exp(-t * 20) * .8 + np.sin(2 * np.pi * (185 + 60 * np.exp(-t * 40)) * t) * np.exp(-t * 28) * .7
def aro():
    t = T(.12); return banda(rng.normal(size=len(t)), 900, 5000) * np.exp(-t * 70) * .6 + np.sin(2 * np.pi * 830 * t) * np.exp(-t * 55) * .5
def plato(abierto=False):
    t = T(.34 if abierto else .07); return pasa(rng.normal(size=len(t)), 6500, True) * np.exp(-t * (11 if abierto else 75))
def timbal(m):
    t = T(.5); f = hz(m) * (1 + .5 * np.exp(-t * 30)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) + banda(rng.normal(size=len(t)), 300, 2500) * np.exp(-t * 90) * .3
def choque(d=2.6):
    t = T(d); return pasa(rng.normal(size=len(t)), 3500, True) * np.exp(-t * 2.2) * np.minimum(t / .004, 1)
def subida(d):
    t = T(d); x = rng.normal(size=len(t)); k = t / d; return (banda(x, 400, 2500) * (1 - k) + pasa(x, 2500, True) * k) * k ** 2.2

class Pieza:
    def __init__(s, pulsos, compases=16): s.neg = 60 / pulsos; s.semi = s.neg / 4; s.comp = s.neg * 4; s.d = compases * s.comp; s.n = int(round(s.d * SR)); s.b = {}
    def pon(s, bus, x, t0, v=1., pan=0.):
        pan = max(-1., min(1., pan)); b = s.b.setdefault(bus, np.zeros((s.n, 2))); i = (int(round(t0 * SR)) + np.arange(len(x))) % s.n
        np.add.at(b[:, 0], i, x * v * np.sqrt(.5 - pan / 2)); np.add.at(b[:, 1], i, x * v * np.sqrt(.5 + pan / 2))
    def eco(s, bus, t, vuelve=.42, veces=4):       # eco que cruza de lado a lado
        b = s.b[bus]; r = b.copy(); k = int(round(t * SR))
        for j in range(1, veces + 1): r += np.roll(b[:, ::-1] if j % 2 else b, j * k, axis=0) * vuelve ** j
        s.b[bus] = r
    def sala(s, x, dura=2.2, brillo=5000):       # reverberación: convolución circular con ruido que se apaga
        t = np.arange(s.n) / SR; r = np.zeros_like(x)
        for c in range(2):
            ir = pasa(rng.normal(size=s.n) * np.exp(-t * 6.9 / dura) * (t < dura * 1.6), brillo); ir /= np.sqrt(np.sum(ir ** 2))
            r[:, c] = np.fft.irfft(np.fft.rfft(x[:, c]) * np.fft.rfft(ir), s.n)
        return r
    def bombea(s, tiempos, hondo=.5, suelta=.2):       # los buses que «respiran» con el bombo
        t = np.arange(s.n) / SR; g = np.ones(s.n)
        for t0 in tiempos:
            for q in (t0, t0 - s.d): u = t - q; g = np.minimum(g, np.where(u >= 0, 1 - hondo * np.exp(-u / suelta), 1))
        return g[:, None]
    def cierra(s, nombre, mezcla, nivel=-19.5):
        x = sum(mezcla); F = np.fft.rfftfreq(s.n, 1 / SR); X = np.fft.rfft(x, axis=0) * ((F / 28) ** 2 / (1 + (F / 28) ** 2))[:, None]; x = np.fft.irfft(X, s.n, axis=0)
        x = np.tanh(x / np.sqrt(np.mean(x ** 2)) * 10 ** (nivel / 20) * 1.25) / 1.25; x *= min(1, .84 / np.abs(x).max())
        w = os.path.join(AQUI, nombre + '.tmp.wav'); f = wave.open(w, 'wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); f.close()
        os.makedirs(os.path.join(AQUI, 'musica'), exist_ok=True); sal = os.path.join(AQUI, 'musica', nombre + '.ogg')
        subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', w, '-c:a', 'libvorbis', '-q:a', '5', '-map_metadata', '-1', sal], check=True); os.remove(w)
        print(nombre, round(s.d, 2), 's, pico', round(float(np.abs(x).max()), 2), ', media', round(float(20 * np.log10(np.sqrt(np.mean(x ** 2)))), 1), 'dB, salto del bucle', round(float(np.abs(x[0] - x[-1]).max()), 3))

def ciudad():
    P = Pieza(84); N, S, C = P.neg, P.semi, P.comp
    ACORDES = [(33, (57, 60, 64, 67, 71)), (29, (53, 57, 60, 64)), (36, (55, 60, 64, 67)), (28, (55, 59, 62, 64))]       # Am9, Fmaj7, Do, Mim7: dos compases cada uno
    bombos = []
    for c in range(16):
        raiz, notas = ACORDES[(c // 2) % 4]; t0 = c * C
        if c % 2 == 0:
            for i, m in enumerate(notas): P.pon('colchon', colchon(m, 2 * C + .4, 800 + 60 * i), t0, .13, (i / (len(notas) - 1) - .5) * 1.3)
        P.pon('bajo', bajo(raiz, N * 2.2, 300), t0, .72)
        for k in (4, 5, 6, 7): P.pon('bajo', bajo(raiz + (12 if k in (5, 7) else 0), N * .45, 380), t0 + k * N / 2, .34)
        for k, i in enumerate((0, 2, 1, 3, 2, 3, 1, 2)):       # arpegio en corcheas, una octava arriba
            m = notas[i % len(notas)] + 12; P.pon('arpegio', pulsada(m, N * .5, 2200 + 500 * (k % 2)), t0 + k * N / 2, .15 + .05 * (k % 4 == 0), (-.5, .5)[k % 2])
        for k in (0, 2): bombos.append(t0 + k * N); P.pon('bombo', bombo(.85), t0 + k * N, .62)
        if c % 4 == 3: bombos.append(t0 + 2.75 * N); P.pon('bombo', bombo(.6), t0 + 2.75 * N, .5)
        for k in (1, 3): P.pon('aro', aro(), t0 + k * N, .28, .15)
        for k in range(8): P.pon('plato', plato(k == 7 and c % 2 == 1), t0 + k * N / 2 + (.018 if k % 2 else 0), .045 + .03 * (k % 2 == 0), .35)
    # la melodía entra en la segunda vuelta: (compás, negra, nota, negras)
    TEMA = [(8, 0, 76, 3), (8, 3, 74, 1), (9, 0, 72, 2), (9, 2, 69, 2), (10, 0, 72, 3), (10, 3, 74, 1), (11, 0, 76, 4), (12, 0, 79, 3), (12, 3, 76, 1), (13, 0, 74, 2), (13, 2, 72, 2), (14, 0, 71, 3), (14, 3, 74, 1), (15, 0, 71, 3)]
    for c, k, m, d in TEMA: P.pon('tema', canto(m, d * N * .96), c * C + k * N, .19, .1)
    for c, k, m, d in ((1, 2, 88, 2), (3, 2, 84, 2), (5, 2, 91, 2), (7, 0, 86, 3)): P.pon('tema', canto(m, d * N, 4.2, .004) * .5, c * C + k * N, .11, -.4)       # en la primera vuelta, solo unas notas altas sueltas
    P.eco('arpegio', N * .75, .45, 4); P.eco('tema', N * .75, .3, 3)
    g = P.bombea(bombos, .28, .22); b = P.b; seco = b['colchon'] * g + b['arpegio'] + b['tema'] + b['aro'] * 1.
    P.cierra('ciudad', [b['bajo'] * g, b['bombo'], b['plato'], seco, P.sala(seco + b['plato'] * .5, 3.0, 4200) * .55])

def combate():
    P = Pieza(140); N, S, C = P.neg, P.semi, P.comp
    ACORDES = [(38, (62, 65, 69)), (38, (62, 65, 69)), (34, (58, 62, 65)), (36, (60, 64, 67))] * 3 + [(38, (62, 65, 69)), (38, (62, 65, 69)), (34, (58, 62, 65)), (33, (57, 61, 64, 67))]       # Rem, Rem, Sib, Do… y La7 para volver
    SALTOS = (0, 0, 12, 0, 0, 12, 0, 7, 0, 0, 12, 0, 0, 10, 12, 7); bombos = []
    for c in range(16):
        raiz, notas = ACORDES[c]; t0 = c * C
        for k, d in enumerate(SALTOS): P.pon('bajo', bajo(raiz + d, S * .92, 720 + 320 * (k % 4 == 2), .003), t0 + k * S, .36 + .08 * (k % 4 == 0))
        for k in range(4): bombos.append(t0 + k * N); P.pon('bombo', bombo(), t0 + k * N, .6)
        for k in (1, 3): P.pon('caja', caja(), t0 + k * N, .5)
        if c % 4 == 3:
            for k in (13, 14, 15): P.pon('caja', caja(.14), t0 + k * S, .2 + .07 * (k - 13))
        for k in range(16): P.pon('plato', plato(k % 4 == 2), t0 + k * S, (.12 if k % 4 == 2 else .07 if k % 2 == 0 else .045), .3 if k % 2 else -.3)
        for k in (3, 6, 11, 14):
            for i, m in enumerate(notas): P.pon('golpes', filo(m + 12, S * 1.6, 2700), t0 + k * S, .16, (i - 1) * .5)
        if c % 4 == 0: P.pon('plato', choque(), t0, .16)
        for i, m in enumerate(notas): P.pon('colchon', colchon(m, C + .2, 1100), t0, .11, (i - 1) * .7)
    FRASES = {8: [(0, 81, 3), (3, 77, 3), (6, 74, 2), (8, 77, 2), (10, 81, 2), (12, 84, 4)], 9: [(0, 82, 3), (3, 81, 3), (6, 77, 2), (8, 74, 8)],
              10: [(0, 77, 3), (3, 82, 3), (6, 86, 2), (8, 84, 2), (10, 82, 2), (12, 77, 4)], 11: [(0, 79, 3), (3, 76, 3), (6, 79, 2), (8, 84, 4), (12, 88, 4)],
              15: [(0, 81, 2), (2, 79, 2), (4, 76, 2), (6, 73, 2), (8, 76, 4), (12, 81, 4)]}
    for c in range(8, 16):
        for k, m, d in FRASES.get(c, FRASES.get(c - 4, [])): P.pon('tema', filo(m, d * S * .95, 4600), c * C + k * S, .27)
    for c in range(0, 8, 2):       # en la primera mitad, una llamada corta que anuncia el tema
        for k, m in ((0, 74), (3, 77), (6, 81)): P.pon('tema', filo(m, S * 2.4, 2400), c * C + k * S, .10, .4)
    P.pon('efecto', subida(C * 2), 14 * C, .22); P.pon('efecto', subida(C), 7 * C, .12)
    P.eco('tema', S * 3, .33, 3); P.eco('golpes', S * 3, .25, 2)
    g = P.bombea(bombos, .5, .14); b = P.b; seco = b['golpes'] * g + b['tema'] + b['caja'] + b['efecto']
    P.cierra('combate', [b['bajo'] * g, b['bombo'], b['plato'] * g ** .5, b['colchon'] * g, seco, P.sala(seco, 1.5, 5000) * .32], -18.5)

def jefe():
    P = Pieza(150); N, S, C = P.neg, P.semi, P.comp
    ACORDES = [(36, (48, 51, 55, 60)), (32, (48, 51, 56, 60)), (30, (48, 54, 57, 60)), (31, (47, 50, 55, 59))]       # Dom, Lab, Fa# disminuido, Sol: dos compases cada uno
    bombos = []
    for c in range(16):
        raiz, notas = ACORDES[(c // 2) % 4]; t0 = c * C
        for k in (0, 2, 3, 5, 6):       # bajo que gruñe, en corcheas con huecos
            x = pasa(sum(cuad(hz(raiz), N * .46, an) for an in (.5, .32)) * .5 + sierra(hz(raiz), N * .46) * .6 + np.sin(2 * np.pi * hz(raiz) * T(N * .46)), 480 + 240 * (k == 0)) * env(int(N * .46 * SR), .005, .3, .7, .03)
            P.pon('bajo', x, t0 + k * N / 2, .5)
        for k in (0, 3, 10) + ((14,) if c % 2 else ()): bombos.append(t0 + k * S); P.pon('bombo', bombo(1.1), t0 + k * S, .68)
        P.pon('caja', caja(.3), t0 + 2 * N, .5); P.pon('caja', pasa(caja(.3), 1200), t0 + 2 * N, .3)
        for k in range(8): P.pon('plato', plato(k == 6), t0 + k * N / 2, .07 + .04 * (k % 2 == 0), -.3)
        if c % 2 == 0:
            for i, m in enumerate(notas): P.pon('metales', metal(m, N * 2.6, 1400), t0, .2, (i - 1.5) * .45); P.pon('metales', metal(m + 12, N * 2.6, 1100), t0, .06, (1.5 - i) * .45)
            for i, m in enumerate((notas[0] + 24, notas[1] + 24, notas[2] + 24)): P.pon('coro', canto(m, 2 * C, 4.6, .005) * .6, t0, .07, (i - 1) * .8)
        else:
            for i, m in enumerate(notas): P.pon('metales', metal(m, N * .8, 1700), t0 + 3 * N, .15, (i - 1.5) * .45)
        for k in range(16):       # ostinato agudo
            m = notas[(0, 2, 1, 3, 2, 1, 3, 2)[k % 8]] + 24 + (12 if k % 8 == 4 else 0); P.pon('ostinato', pulsada(m, S * .9, 4200), t0 + k * S, .09 + .03 * (k % 4 == 0), (-.6, .6)[k % 2])
        if c % 8 == 7:
            for k, m in ((8, 55), (9, 55), (10, 50), (11, 50), (12, 45), (13, 45), (14, 41), (15, 38)): P.pon('timbal', timbal(m), t0 + k * S, .42 + .03 * (k - 8), (k - 11.5) * .12)
        if c % 8 == 0: P.pon('plato', choque(3.2), t0, .2)
    TEMA = [(8, 0, 79, 6), (9, 2, 75, 2), (10, 0, 80, 5), (11, 1, 79, 1.5), (11, 2.5, 77, 1.5), (12, 0, 81, 6), (13, 2, 78, 2), (14, 0, 79, 3), (14, 3, 83, 1), (15, 0, 86, 3.5)]
    for c, k, m, d in TEMA: P.pon('tema', filo(m, d * N * .97, 3600), c * C + k * N, .23, .05); P.pon('tema', canto(m - 12, d * N * .97), c * C + k * N, .13, -.2)
    P.pon('efecto', subida(C * 2), 14 * C, .2)
    P.eco('ostinato', S * 3, .4, 3); P.eco('tema', N * .75, .3, 3)
    g = P.bombea(bombos, .42, .16); b = P.b; seco = b['metales'] * g + b['tema'] + b['ostinato'] + b['coro'] + b['caja'] + b['timbal'] + b['efecto']
    P.cierra('jefe', [b['bajo'] * g, b['bombo'], b['plato'], seco, P.sala(seco, 2.4, 3800) * .42], -19)

if __name__ == '__main__':
    PIEZAS = {'ciudad': ciudad, 'combate': combate, 'jefe': jefe}
    for k in (sys.argv[1:] or list(PIEZAS)): PIEZAS[k]()
