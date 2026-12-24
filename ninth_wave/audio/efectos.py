# SPDX-License-Identifier: AGPL-3.0-or-later · © 2026 Raül Torres
"""Efectos de sonido de Ninth Wave, sintetizados aquí, sin samples ni servicios. Autoría: Raül Torres.
Uso: python efectos.py [nombres]. Deja audio/efectos/<nombre>.ogg (hace falta ffmpeg y numpy). Qué efecto suena con cada cosa lo dice sonidos.js.
Cada efecto se arma con cuatro ladrillos: soplo (aire o agua que pasa), golpe (un grave que cae), tañe (parciales de metal o madera)
y chasquido (el ataque). La tabla del final da la duración y el volumen medio de cada uno, para que la mezcla del juego no cambie."""
import sys, os, subprocess, wave
import numpy as np
AQUI = os.path.dirname(os.path.abspath(__file__)); SR = 44100; rng = np.random.default_rng(907)
T = lambda d: np.arange(max(1, int(d * SR))) / SR
def pasa(x, fc, alto=False, q=4):
    F = np.fft.rfftfreq(len(x), 1 / SR); H = 1 / (1 + (F / fc) ** q); return np.fft.irfft(np.fft.rfft(x) * ((1 - H) if alto else H), len(x))
def banda(x, f0, f1): return pasa(pasa(x, f1), f0, True)
def sube(t, a): return np.minimum(t / a, 1)
def soplo(d, f0, f1, cima=.4, ancho=1.6, fin=None):
    """Aire que pasa: ruido cuya banda viaja de f0 a f1 (y a «fin» si se da), con el máximo en «cima» (0-1)."""
    n = int(d * SR); t = np.arange(n) / SR; r = rng.normal(size=n); k = t / d; pasos = 10; x = np.zeros(n)
    for i in range(pasos):       # diez bandas que se cruzan: un filtro que se mueve sin hacer el filtro
        u = (i + .5) / pasos; fc = f0 * (f1 / f0) ** u if fin is None or u < .6 else f1 * (fin / f1) ** ((u - .6) / .4)
        x += banda(r, fc / ancho, fc * ancho) * np.exp(-((k - u) * pasos / 1.3) ** 2)
    e = np.where(k < cima, (k / cima) ** 1.6, ((1 - k) / (1 - cima)) ** 1.8); return x * e
def golpe(d, f0, f1, cae=12, baja=30):
    t = T(d); f = f1 + (f0 - f1) * np.exp(-t * baja); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * cae) * sube(t, .002)
def tane(d, f, parciales, cae=6):
    """Metal o madera: parciales (razón, fuerza, cuánto más deprisa se apaga)."""
    t = T(d); return sum(np.sin(2 * np.pi * f * r * t + rng.random() * 6.28) * v * np.exp(-t * cae * q) for r, v, q in parciales) * sube(t, .0015)
def chasquido(d, f0, f1, cae=120):
    t = T(d); return banda(rng.normal(size=len(t)), f0, f1) * np.exp(-t * cae)
def agua(d, f0=900, f1=6000, cae=5, gotas=10):
    t = T(d); x = banda(rng.normal(size=len(t)), f0, f1) * np.exp(-t * cae) * sube(t, .01) * (1 + .5 * np.sin(2 * np.pi * (13 * t + 30 * t ** 2)))
    for _ in range(gotas):
        g = T(.09); f = rng.uniform(500, 1900); i = rng.integers(0, max(1, len(t) - len(g))); x[i:i + len(g)] += (np.sin(2 * np.pi * (f * g + f * 2.5 * g ** 2)) * np.exp(-g * 55))[:len(x) - i] * .5 * np.exp(-t[i] * cae * .6)
    return x
def junta(d, *capas):
    """capas: (señal, cuándo empieza, volumen)."""
    x = np.zeros(int(d * SR))
    for s, t0, v in capas: i = int(t0 * SR); m = min(len(s), len(x) - i); x[i:i + m] += s[:m] * v
    return x
CAMPANA = ((1, 1, 1), (2.0, .6, 1.3), (2.76, .45, 1.8), (5.4, .25, 2.8), (8.93, .12, 4))
TUBO = ((1, 1, 1), (2.32, .55, 1.4), (3.9, .4, 2), (5.74, .22, 3), (8.1, .12, 4))
MADERA = ((1, 1, 1), (2.71, .5, 1.6), (4.5, .22, 2.4))
HOJA = ((1, 1, 1), (1.62, .7, 1.2), (2.47, .5, 1.5), (3.81, .3, 2.2))

E = {
    # ---- el arma que pasa
    'golpe-patadas':        lambda d: junta(d, (soplo(d, 380, 1900, .35), 0, 1), (golpe(.1, 160, 90, 40), .02, .25)),
    'golpe-bajamar':        lambda d: junta(d, (soplo(d, 900, 5200, .4, 1.5), 0, 1), (tane(d, 3100, HOJA, 14), .05, .05)),
    'golpe-bajamar-fuerte': lambda d: junta(d, (soplo(d * .8, 700, 6000, .45, 1.5), 0, 1), (soplo(d * .6, 250, 1200, .4), .03, .5), (tane(d * .9, 2700, HOJA, 7), .1, .09)),
    'golpe-una':            lambda d: junta(d, (soplo(d, 110, 720, .5, 1.9), 0, 1), (soplo(d * .7, 600, 2200, .5), .1, .25), (golpe(d * .6, 85, 48, 9), .12, .5)),
    'golpe-palamar':        lambda d: junta(d, (soplo(d, 300, 1500, .4, 1.7), 0, 1), (soplo(d * .7, 1500, 3800, .4), .02, .2)),
    'golpe-tanido':         lambda d: junta(d, (soplo(d * .7, 350, 2100, .4), 0, 1), (tane(d, 520, CAMPANA, 5), .08, .14)),
    'golpe-farola':         lambda d: junta(d, (soplo(d, 170, 950, .45, 1.9), 0, 1), (tane(d, 740, TUBO, 9), .06, .07), (soplo(d * .6, 2200, 5000, .5), .05, .12)),
    'golpe-sargazo':        lambda d: junta(d, (soplo(d * .8, 500, 7000, .8, 1.4), 0, .8), (chasquido(.07, 2500, 9000, 90), d * .62, 1.3), (golpe(.05, 900, 300, 80, 90), d * .62, .4)),
    'golpe-silencioso':     lambda d: junta(d, (soplo(d * .6, 160, 800, .5, 1.8), 0, .7), (golpe(d * .5, 120, 55, 16), d * .3, 1), (chasquido(.05, 300, 1500, 70), d * .3, .35)),
    # ---- el arma que da
    'impacto-patadas':      lambda d: junta(d, (golpe(d, 170, 62, 15), 0, 1), (chasquido(.07, 800, 3500, 60), 0, .6), (chasquido(.2, 150, 700, 22), .01, .35)),
    'impacto-bajamar':      lambda d: junta(d, (chasquido(.12, 2000, 9000, 40), 0, .9), (tane(d, 2400, HOJA, 12), 0, .32), (golpe(d * .6, 140, 60, 18), 0, .7), (soplo(d * .5, 3000, 900, .1), 0, .4)),
    'impacto-una':          lambda d: junta(d, (golpe(d, 95, 36, 6.5, 22), 0, 1), (chasquido(.3, 60, 420, 12), 0, .7), (tane(d, 196, TUBO, 8), 0, .28), (chasquido(.06, 900, 4000, 70), 0, .45)),
    'impacto-palamar':      lambda d: junta(d, (tane(d, 320, MADERA, 22), 0, 1), (golpe(d * .7, 150, 70, 20), 0, .8), (chasquido(.04, 1200, 5000, 100), 0, .5)),
    'impacto-tanido':       lambda d: junta(d, (tane(d, 620, CAMPANA, 3.4), 0, 1), (tane(d, 623.5, CAMPANA, 3.8), 0, .5), (golpe(.25, 180, 80, 20), 0, .5), (chasquido(.03, 2000, 8000, 140), 0, .4)),
    'impacto-farola':       lambda d: junta(d, (tane(d, 410, TUBO, 7), 0, 1), (golpe(d * .6, 130, 55, 14), 0, .8), (chasquido(.05, 1500, 7000, 80), 0, .5)),
    'impacto-sargazo':      lambda d: junta(d, (chasquido(.05, 2200, 9000, 80), 0, 1.2), (agua(d, 1200, 7000, 9, 8), .01, .7), (golpe(.12, 300, 110, 35), 0, .5)),
    # ---- Vega y el agua
    'doble-salto':          lambda d: junta(d, (soplo(d, 500, 3200, .25, 1.6), 0, 1), (agua(d * .8, 1500, 6000, 9, 6), .03, .45), (np.sin(2 * np.pi * (300 * T(d * .5) + 520 * T(d * .5) ** 2)) * np.exp(-T(d * .5) * 9) * sube(T(d * .5), .02), 0, .22)),
    'esquiva':              lambda d: junta(d, (soplo(d, 700, 3400, .3, 1.5, 1400), 0, 1), (agua(d * .7, 2000, 7000, 12, 4), .04, .25)),
    'golpe-de-mar':         lambda d: junta(d, (golpe(d * .7, 110, 38, 4.5, 14), .05, 1), (soplo(d, 200, 5000, .12, 2.2, 600), 0, .9), (agua(d, 900, 6500, 3.2, 16), .08, .6)),
    'desplome-onda':        lambda d: junta(d, (golpe(d, 82, 27, 3.6, 10), 0, 1.2), (chasquido(.5, 40, 300, 7), 0, .8), (soplo(d * .9, 2400, 220, .08, 2.2), .02, .55), (chasquido(.05, 1000, 5000, 80), 0, .5)),
    'surtidor':             lambda d: junta(d, (agua(d, 1500, 7500, 3.5, 9) * sube(T(d), .06), 0, 1), (soplo(d, 500, 2600, .3, 1.7), 0, .4)),
    'desvio':               lambda d: junta(d, (tane(d, 1900, HOJA, 9), 0, 1), (tane(d, 2830, HOJA, 12), .004, .5), (chasquido(.03, 3000, 10000, 150), 0, .7), (soplo(d * .5, 1200, 4000, .2), 0, .2)),
    # ---- las máquinas
    'rompe':                lambda d: junta(d, (golpe(.5, 150, 42, 7), 0, 1), (chasquido(.25, 300, 5000, 16), 0, .9),
                                      *[(tane(.35, f, TUBO, 14), t0, v) for f, t0, v in ((880, .05, .3), (530, .16, .34), (1240, .27, .24), (390, .4, .3), (700, .56, .2), (1010, .74, .14))],
                                      *[(chasquido(.06, 1500, 8000, 60), t0, v) for t0, v in ((.12, .5), (.22, .4), (.37, .35), (.5, .3), (.68, .22), (.9, .15))],
                                      (banda(np.sign(np.sin(2 * np.pi * np.cumsum(2400 * np.exp(-T(d * .8) * 2.8)) / SR)), 500, 6000) * np.exp(-T(d * .8) * 4) * (rng.random(len(T(d * .8))) > .35), .1, .16)),
    'zozobra':              lambda d: junta(d, (banda(np.sin(2 * np.pi * np.cumsum(430 * np.exp(-T(d * .8) * 1.9) + 90) / SR) * (1 + .6 * np.sin(2 * np.pi * 17 * T(d * .8))) + np.sign(np.sin(2 * np.pi * np.cumsum(215 * np.exp(-T(d * .8) * 1.9) + 45) / SR)) * .4, 80, 2600) * np.exp(-T(d * .8) * 1.3) * sube(T(d * .8), .03), 0, .8),
                                      (soplo(d * .7, 400, 120, .5, 2.2), .05, .5), (golpe(.45, 120, 40, 8), d * .66, 1.1), (tane(.4, 300, TUBO, 9), d * .66, .35), (chasquido(.08, 800, 5000, 50), d * .66, .5)),
    'remate':               lambda d: junta(d, (soplo(.32, 300, 4500, .9, 1.5), 0, .6), (golpe(d - .3, 105, 30, 3.8, 12), .3, 1.3), (chasquido(.5, 40, 350, 7), .3, .8), (chasquido(.08, 1500, 9000, 50), .3, .9),
                                      (tane(d - .3, 1568, CAMPANA, 2.6), .31, .16), (tane(d - .3, 2349, CAMPANA, 3), .33, .11), (agua(d - .35, 1500, 8000, 3, 14), .34, .4)),
}
# duración en segundos y volumen medio en dB de cada efecto (los que tenía la mezcla del juego)
TABLA = {'golpe-patadas': (0.29, -25.3), 'golpe-bajamar': (0.51, -27.9), 'golpe-bajamar-fuerte': (0.8, -25.0), 'golpe-una': (0.6, -26.2), 'golpe-palamar': (0.41, -23.6), 'golpe-tanido': (0.8, -30.2), 'golpe-farola': (0.5, -32.8), 'golpe-sargazo': (0.46, -28.0), 'golpe-silencioso': (0.61, -31.6), 'impacto-patadas': (0.48, -27.1), 'impacto-bajamar': (0.48, -22.4), 'impacto-una': (0.8, -21.1), 'impacto-palamar': (0.45, -17.2), 'impacto-tanido': (1.0, -27.7), 'impacto-farola': (0.6, -19.6), 'impacto-sargazo': (0.6, -30.0), 'doble-salto': (0.6, -30.2), 'esquiva': (0.48, -26.7), 'golpe-de-mar': (1.36, -24.0), 'desplome-onda': (1.48, -17.2), 'surtidor': (0.6, -33.0), 'desvio': (0.68, -25.1), 'rompe': (1.28, -23.8), 'zozobra': (1.28, -20.9), 'remate': (1.6, -18.6)}

def hace(nombre):
    d, media = TABLA[nombre]; x = E[nombre](d); x = pasa(x, 35, True, 2); t = np.arange(len(x)) / SR
    x *= np.clip((d - t) / min(.06, d * .25), 0, 1) ** 1.5; x = np.tanh(x / np.abs(x).max() * 1.6); x *= 10 ** (media / 20) / np.sqrt(np.mean(x ** 2)); x = np.tanh(x / .9) * .9       # cierra sin clic, aprieta un poco los picos y deja el volumen medio de la tabla
    w = os.path.join(AQUI, nombre + '.tmp.wav'); f = wave.open(w, 'wb'); f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes()); f.close()
    os.makedirs(os.path.join(AQUI, 'efectos'), exist_ok=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', w, '-c:a', 'libvorbis', '-q:a', '5', '-map_metadata', '-1', os.path.join(AQUI, 'efectos', nombre + '.ogg')], check=True); os.remove(w)
    print(nombre, d, 's, pico', round(float(20 * np.log10(np.abs(x).max())), 1), 'dB, media', round(float(20 * np.log10(np.sqrt(np.mean(x ** 2)))), 1), 'dB')

if __name__ == '__main__':
    for k in (sys.argv[1:] or list(TABLA)): hace(k)
