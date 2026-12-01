# 📝 Escribimos un texto instructivo

App web para alumnado de 4.º de primaria (grupos **4t A** y **4t B**) pensada para Google Classroom.

## Qué hace
1. **Inicio:** el alumno elige su grupo, escribe su número de lista (1-30) y solo su nombre (sin apellidos).
2. **Aprende:** qué es un texto instructivo (objetivo, materiales, pasos numerados, verbos en imperativo o infinitivo y conectores de orden), con una receta animada y etiquetas que resaltan cada parte.
3. **Practica:** ordenar los pasos de «Cómo lavarse las manos» (con flechas o arrastrando) y cazar verbos en imperativo, con corrección inmediata. Se guarda la nota del primer intento.
4. **Escribe:** elige tema (receta, juego del patio, manualidad, plantar una semilla o tema libre) y rellena título, materiales, pasos (añadir, quitar y mover) y consejo final. Botones de ayuda para insertar conectores y verbos.
5. **Revisa:** vista previa y lista de autoevaluación con pista automática (👍/🤔) que el alumno confirma.
6. **Enviar al maestro:** manda el texto a una hoja de cálculo privada de Google mediante Apps Script. Si la app aún no está conectada, ofrece descargar el texto en .txt.

El borrador se guarda en el navegador (localStorage) para no perder el trabajo. El enlace «Empezar de nuevo» lo borra.

## Cómo se usa
- Abre `index.html` (doble clic) o publícalo en GitHub Pages y comparte el enlace en Classroom.
- Para recibir los textos, sigue `INSTRUCCIONES-RAUL.md` y pega la URL `/exec` en `URL_API` (al principio de `app.js`).

## Archivos
- `index.html`, `estilo.css`, `app.js` — la app (sin dependencias externas).
- `Codigo.gs` — receptor en Google Apps Script.
- `INSTRUCCIONES-RAUL.md` — cómo conectar la hoja y ponerlo en Classroom.

## Licencia
© 2026 Raül Torres Cobos · Código: AGPL v3 · Contenidos: CC BY-SA 4.0 (ver `LICENSE`).
