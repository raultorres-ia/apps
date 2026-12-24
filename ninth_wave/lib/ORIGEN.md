# De dónde sale cada biblioteca

| Archivo | Biblioteca | Versión | Licencia | Origen | sha256 |
|---|---|---|---|---|---|
| `three.min.js` | Three.js | 0.147.0 | MIT | https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js | `f34446bf875b5fb0dcd93819ffe1d9e182d46634ee855f5d904c6c4ac7cdbc95` |
| `LICENSE-three.txt` | Three.js | 0.147.0 | MIT | https://cdn.jsdelivr.net/npm/three@0.147.0/LICENSE | `fbf3943930dacbf56aabb8dc5d816440bd16aa6f4cc78ddbdf12106ee1807832` |
| `GLTFLoader.js` | Three.js, lector de modelos `.glb` | 0.147.0 | MIT | https://cdn.jsdelivr.net/npm/three@0.147.0/examples/js/loaders/GLTFLoader.js | `b2edda923572c73e6b30b139756d182c87e2c34d022845c6e067a9a0a9544e01` |

`modelos/piel.js` lleva las texturas CC0 de ambientCG, reducidas. `modelos/kit.js` y `modelos/maquinas.js` salen de `blender/scripts/`, sin modelos de otros.

`modelos/vega.js` es la Vega hecha en Blender con los scripts de `blender/scripts/`, sobre la malla base de MakeHuman (CC0). Los créditos están en `blender/CREDITOS.md`.

Descargadas una sola vez el 2026-12-15 (`GLTFLoader.js`, el 2026-12-23). El juego no pide nada a internet: se abre con doble clic, sin conexión.
Se usa la 0.147 porque es de las últimas que traen un archivo clásico (`three.min.js`), y los módulos no cargan en `file://`.
Comprobación: `sha256sum lib/*`.
