# SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
"""Sonido ambiente de Ninth Wave, sintetizado aquí, sin samples ni servicios. Autoría: Raül Torres.
Uso: python ambiente.py [ciudad mar altura fondo]. Deja audio/ambiente/<nombre>.ogg (hace falta ffmpeg). Cada uno cierra en bucle exacto,
porque todo se suma en un búfer circular. No lleva notas ni ritmo: la única música del juego es la de pelea."""
import sys, os, subprocess, wave
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); SR = 44100; rng = np.random.default_rng(23)
class Sitio:
    def __init__(s, dura): s.n = int(dura * SR); s.t = np.arange(s.n) / SR; s.d = dura; s.F = np.fft.rfftfreq(s.n, 1 / SR); s.seco = np.zeros((s.n, 2)); s.humedo = np.zeros((s.n, 2))
    def ruido(s, f0, f1, cae=0.):       # ruido entre dos frecuencias, continuo en el bucle
        X = np.exp(1j * rng.uniform(0, 6.283, len(s.F))) * (np.log(np.maximum(s.F, 1) / f0) > 0) * 1.; m = np.log2(np.maximum(s.F, 1)); a, b = np.log2(f0), np.log2(f1)
        X = np.exp(1j * rng.uniform(0, 6.283, len(s.F))) / (1 + np.exp((a - m) * 9)) / (1 + np.exp((m - b) * 7)) * np.maximum(s.F, 20) ** -cae; x = np.fft.irfft(X, s.n); return x / x.std()
    def va(s, *w):       # vaivén lento que también cierra: (vueltas por bucle, fuerza)
        return 1 + sum(a * np.sin(2 * np.pi * k * s.t / s.d + rng.uniform(0, 6.283)) for k, a in w)
    def capa(s, x, vol, pan=0., eco=0.):
        e = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * vol; s.seco += e; s.humedo += e * eco
    def ancho(s, f, vol, eco=0.):       # la misma capa, distinta en cada oído
        for p in (-.9, .9): s.capa(f(), vol, p, eco)
    def pon(s, x, t, vol, pan=0., eco=.5):
        i = (int(t * SR) + np.arange(len(x))) % s.n; e = np.stack([x * np.cos((pan + 1) * np.pi / 4), x * np.sin((pan + 1) * np.pi / 4)], 1) * vol; np.add.at(s.seco, i, e); np.add.at(s.humedo, i, e * eco)
    def cierra(s, nombre, sala, brillo, nivel):
        n = int(sala * SR); t = np.arange(n) / SR; ir = rng.normal(size=(n, 2)) * np.exp(-t * 6.9 / sala)[:, None]; R = np.zeros((s.n, 2)); np.add.at(R, np.arange(n) % s.n, ir)
        W = np.fft.rfft(s.humedo, axis=0) * np.fft.rfft(R, axis=0) / np.sqrt(n) * 1.6 / (1 + (s.F / brillo) ** 2)[:, None]; X = np.fft.rfft(s.seco, axis=0) + W; X *= ((s.F / 30) ** 2 / (1 + (s.F / 30) ** 2))[:, None]; x = np.fft.irfft(X, s.n, axis=0)
        x = np.tanh(x / np.sqrt(np.mean(x ** 2)) * .16) * .9; w = os.path.join(AQUI, nombre + '.tmp.wav'); f = wave.open(w, 'wb'); f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); f.close()
        os.makedirs(os.path.join(AQUI, 'ambiente'), exist_ok=True); subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', w, '-af', f'volume={nivel + 17:.1f}dB', '-c:a', 'libvorbis', '-q:a', '2', '-map_metadata', '-1', os.path.join(AQUI, 'ambiente', nombre + '.ogg')], check=True); os.remove(w)
        print(nombre, round(s.d), 's, pico', round(float(np.abs(x).max()), 2), ', salto del bucle', round(float(np.abs(x[0] - x[-1]).max()), 3))
T = lambda d: np.arange(int(d * SR)) / SR
def env(n, a, r): t = np.arange(n) / SR; d = n / SR; return np.clip(t / a, 0, 1) ** 1.5 * np.clip((d - t) / r, 0, 1) ** 1.5
def soplo(d, f0, f1, a, r): n = int(d * SR); F = np.fft.rfftfreq(n, 1 / SR); X = np.fft.rfft(rng.normal(size=n)) * np.exp(-(np.log2(np.maximum(F, 1) / np.sqrt(f0 * f1)) / np.log2(f1 / f0) * 2) ** 2); x = np.fft.irfft(X, n); return x / x.std() * env(n, a, r)
def gota(f): t = T(.16); return np.sin(2 * np.pi * (f * t + f * 1.4 * t ** 2)) * np.exp(-t * 42) * np.clip(t / .001, 0, 1)
def sirena(d=6.):       # la sirena de niebla del puerto, lejos: grave, con aire y sin melodía
    t = T(d); f = 92 * (1 - .05 * np.exp(-t * 3) - .10 * np.clip((t - d + 1.6) / 1.6, 0, 1)); w = 2 * np.pi * np.cumsum(f) / SR; return (sum(np.sin(w * k + k) / k ** 1.25 for k in range(1, 9)) + soplo(d, 80, 400, .5, 1.5) * .10) * env(len(t), .7, 1.9)
def ola(d): return soplo(d, 260, 1500, d * .42, d * .5) + soplo(d, 1600, 6000, d * .5, d * .42) * .35
def ciudad():
    S = Sitio(64); S.ancho(lambda: S.ruido(45, 170, .5) * S.va((3, .25), (7, .15)), .50); S.ancho(lambda: S.ruido(200, 900, .6) * S.va((2, .3), (5, .25), (11, .1)), .15, .3)       # el rumor de la ciudad
    for h, a in ((100, .05), (200, .022), (300, .012)): S.capa(np.sin(2 * np.pi * h * S.t) * S.va((4, .3), (9, .3)), a * .8, .25, .2)       # transformador y rótulos
    for i in range(9):       # coches que pasan sobre mojado
        d = rng.uniform(5, 9); p = rng.uniform(.3, .9) * rng.choice([-1, 1]); x = soplo(d, 500, 3200, d * .5, d * .5); r = np.linspace(-p, p, len(x)); t0 = i * 7.1 + rng.uniform(0, 2.5)
        S.pon(x * np.sqrt(.5 - r / 2), t0, .13, -1, .5); S.pon(x * np.sqrt(.5 + r / 2), t0, .13, 1, .5)
    for i in range(150): S.pon(gota(rng.uniform(700, 2300)), rng.uniform(0, 64), rng.uniform(.03, .16), rng.uniform(-.9, .9), .6)       # goteo de cornisas y toldos
    for t0 in (13, 47): d = 11; S.pon(soplo(d, 60, 420, 4, 5) * (1 + .35 * np.sign(np.sin(2 * np.pi * 2.3 * T(d)))), t0, .20, .5, 1.2)       # tren elevado
    S.pon(sirena(), 31, .16, -.4, 2.6)
    for t0 in (7, 24, 39.5, 55): n = T(.9); S.pon(np.sin(2 * np.pi * 1180 * n) * np.exp(-n * 9) * .7 + soplo(.9, 1500, 5000, .01, .8) * .2, t0, .025, rng.uniform(-.8, .8), 2.5)       # metal suelto
    S.cierra('ciudad', 3.2, 3000, -25)
def mar():
    S = Sitio(56); S.ancho(lambda: S.ruido(60, 420, .4) * S.va((5, .35), (8, .25)), .42); S.ancho(lambda: S.ruido(900, 5000, .5) * S.va((4, .3), (9, .3)), .07)
    t0 = 0
    while t0 < 54: d = rng.uniform(5, 8); S.pon(ola(d), t0, rng.uniform(.20, .34), rng.uniform(-.8, .8), .25); t0 += rng.uniform(2.6, 4.2)
    for i in range(60): S.pon(gota(rng.uniform(260, 760)), rng.uniform(0, 56), rng.uniform(.06, .2), rng.uniform(-.8, .8), .4)       # chapoteo en los muros
    for t0 in (9, 10.7, 13.1, 36, 38.2): n = T(4.5); S.pon(sum(np.sin(2 * np.pi * 415 * k * n) * v * np.exp(-n * q) for k, v, q in ((1, 1, 1.4), (2.76, .4, 2.6), (5.4, .15, 5))), t0, .05, -.6, 1.4)       # campana de una boya
    for t0 in (18, 27.5, 49): d = 1.5; n = T(d); S.pon(soplo(d, 180, 700, .3, .9) * (1 + np.sin(2 * np.pi * (24 * n + 6 * n ** 2))), t0, .07, .6, .8)       # cabos y madera que crujen
    S.pon(sirena(7), 44, .24, .3, 2.2); S.cierra('mar', 4, 2600, -23)
def altura():
    S = Sitio(48)
    for f0, f1, v, k in ((90, 420, .40, ((3, .4), (7, .3))), (420, 1300, .20, ((4, .5), (9, .35))), (1300, 3600, .06, ((5, .6), (11, .35)))): S.ancho(lambda: S.ruido(f0, f1, .3) * np.clip(S.va(*k), .05, 3), v, .1)
    for i in range(5): d = rng.uniform(5, 9); n = T(d); f = rng.uniform(420, 700); x = soplo(d, f * .94, f * 1.06, d * .4, d * .5); S.pon(x, i * 9.6 + rng.uniform(0, 3), .06, rng.uniform(-.7, .7), .8)       # el viento en los cables
    S.pon(sirena(7), 12, .10, -.5, 3); S.cierra('altura', 5, 2200, -25)
def fondo():
    S = Sitio(48); S.ancho(lambda: S.ruido(32, 120, .3) * S.va((2, .3), (5, .25)), .55); S.ancho(lambda: S.ruido(130, 420, .7) * S.va((3, .4), (7, .3)), .16, .5)
    for i in range(26):
        t0 = rng.uniform(0, 48); p = rng.uniform(-.8, .8)
        for k in range(rng.integers(2, 9)): n = T(.09); f = rng.uniform(320, 1100); S.pon(np.sin(2 * np.pi * (f * n + f * 3 * n ** 2)) * np.sin(np.pi * n / .09) ** 2, t0 + k * rng.uniform(.05, .13), rng.uniform(.02, .09), p, .6)
    for t0, a, b in ((8, 150, 96), (29, 118, 74)): d = 6.; n = T(d); f = a + (b - a) * (n / d) ** .7; S.pon(np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(n), 2, 3) * (1 + .3 * np.sin(2 * np.pi * 5 * n)), t0, .10, .5, 3)       # hierro que se queja, lejos
    S.cierra('fondo', 6, 900, -24)
if __name__ == '__main__':
    for n in sys.argv[1:] or ('ciudad', 'mar', 'altura', 'fondo'): globals()[n]()
