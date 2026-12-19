/* ============================================================
   dua.js — Gestor d'accessibilitat DUA (Disseny Universal)
   ============================================================ */

(function () {
  window.JocNadal = window.JocNadal || {};

  const STORAGE_KEY = 'joc_nadal_dua_v2';

  const defaults = {
    easyFont: false,
    textSize: 'normal', // 'normal' | 'lg' | 'xl'
    highContrast: false,
    // Si el sistema demana menys moviment, el joc comença amb les animacions reduïdes
    reducedMotion: !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches),
    slowSpeech: false,
    autoRead: false,
    calmMode: true, // Per defecte molt fàcil i tranquil (follets opcionals)
    assistedChoices: true, // En Nivell 1 ofereix botons d'ajuda opcionals
    showTouch: false,
    showCompass: true,
    lowPerf: false
  };

  let settings = Object.assign({}, defaults);

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        settings = Object.assign({}, defaults, JSON.parse(raw));
      }
    } catch (e) {
      settings = Object.assign({}, defaults);
    }
    apply();
  }

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch (e) {}
  }

  function apply() {
    const b = document.body;
    b.classList.toggle('dua-easy-font', !!settings.easyFont);
    b.classList.toggle('dua-text-lg', settings.textSize === 'lg');
    b.classList.toggle('dua-text-xl', settings.textSize === 'xl');
    b.classList.toggle('dua-high-contrast', !!settings.highContrast);
    b.classList.toggle('dua-reduced-motion', !!settings.reducedMotion);
    b.classList.toggle('show-touch-controls', !!settings.showTouch);
  }

  function update(patch) {
    settings = Object.assign({}, settings, patch);
    apply();
    save();
  }

  function getSettings() {
    return Object.assign({}, settings);
  }

  function openPanel() {
    const UI = window.JocNadal.UI;
    const State = window.JocNadal.State;
    const s = getSettings();
    const curLevel = State ? State.get().level : 1;

    const html = `
      <p style="margin-top:0">Personalitza el joc al teu gust. Pots canviar el nivell, el text, la veu, el personatge i el rendiment en qualsevol moment sense perdre la partida.</p>

      <div class="dua-grid">
        <div class="dua-card">
          <h3 style="margin:0 0 4px; color:var(--bg-pine);">🎯 Nivell i personatge</h3>
          <div style="display:flex; gap:8px; margin-bottom:10px; flex-wrap:wrap;">
            <button type="button" class="btn btn-sm ${curLevel === 1 ? 'btn-primary' : 'btn-outline'}" data-dua-level="1">Nivell 1 (Adaptat)</button>
            <button type="button" class="btn btn-sm ${curLevel === 2 ? 'btn-primary' : 'btn-outline'}" data-dua-level="2">Nivell 2 (Complet)</button>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="btn-cfg-edit-avatar">🎨 Personalitza el meu avatar</button>
        </div>

        <div class="dua-card">
          <h3 style="margin:0 0 4px; color:var(--bg-pine);">👁️ Lectura i visió</h3>
          <label class="dua-toggle">
            <span>Lletra fàcil i espaiada</span>
            <input type="checkbox" id="dua-easyFont" ${s.easyFont ? 'checked' : ''} />
          </label>
          <label class="dua-toggle">
            <span>Alt contrast</span>
            <input type="checkbox" id="dua-highContrast" ${s.highContrast ? 'checked' : ''} />
          </label>
          <label class="dua-toggle">
            <span>Mida del text</span>
            <select id="dua-textSize" style="padding:4px 8px; border-radius:8px; border:2px solid var(--border-warm);">
              <option value="normal" ${s.textSize === 'normal' ? 'selected' : ''}>Normal</option>
              <option value="lg" ${s.textSize === 'lg' ? 'selected' : ''}>Gran</option>
              <option value="xl" ${s.textSize === 'xl' ? 'selected' : ''}>Molt gran</option>
            </select>
          </label>
        </div>

        <div class="dua-card">
          <h3 style="margin:0 0 4px; color:var(--bg-pine);">🔊 Suport d'àudio (Veu en català)</h3>
          <label class="dua-toggle">
            <span>Llegeix els diàlegs automàticament</span>
            <input type="checkbox" id="dua-autoRead" ${s.autoRead ? 'checked' : ''} />
          </label>
          <label class="dua-toggle">
            <span>Velocitat de lectura lenta</span>
            <input type="checkbox" id="dua-slowSpeech" ${s.slowSpeech ? 'checked' : ''} />
          </label>
          <button type="button" class="tts-btn" id="btn-test-tts">🔊 Prova la veu</button>
        </div>

        <div class="dua-card">
          <h3 style="margin:0 0 4px; color:var(--bg-pine);">🎮 Joc i moviment</h3>
          <label class="dua-toggle">
            <span>Mode tranquil (sense follets bromistes)</span>
            <input type="checkbox" id="dua-calmMode" ${s.calmMode ? 'checked' : ''} />
          </label>
          <label class="dua-toggle">
            <span>Redueix la neu i les animacions</span>
            <input type="checkbox" id="dua-reducedMotion" ${s.reducedMotion ? 'checked' : ''} />
          </label>
          <label class="dua-toggle">
            <span>Mostra la fletxa de la brúixola al mapa</span>
            <input type="checkbox" id="dua-showCompass" ${s.showCompass ? 'checked' : ''} />
          </label>
          <label class="dua-toggle">
            <span>Mostra els botons tàctils a la pantalla</span>
            <input type="checkbox" id="dua-showTouch" ${s.showTouch ? 'checked' : ''} />
          </label>
          <label class="dua-toggle">
            <span>Mode lleuger (ordinadors antics)</span>
            <input type="checkbox" id="dua-lowPerf" ${s.lowPerf ? 'checked' : ''} />
          </label>
        </div>
      </div>

      <div style="margin-top:16px; display:flex; justify-content:space-between; flex-wrap:wrap; gap:10px;">
        <button type="button" class="btn btn-outline btn-sm" id="btn-dua-reset">Restableix la configuració</button>
        <button type="button" class="btn btn-primary" id="btn-dua-done">Fet, torna al joc</button>
      </div>
    `;

    UI.openModal({
      icon: '🎛️',
      title: 'Configuració del joc',
      subtitle: 'Text, veu, nivell, personatge i rendiment',
      html,
      ttsText: 'Configuració del joc. Pots canviar el nivell de dificultat, la mida de la lletra, la lectura en veu alta, l\'alt contrast i el mode tranquil.'
    });

    const content = document.getElementById('modal-content');
    const bindCheck = (id, key) => {
      const el = content.querySelector('#' + id);
      if (el) el.addEventListener('change', () => update({ [key]: el.checked }));
    };
    bindCheck('dua-easyFont', 'easyFont');
    bindCheck('dua-highContrast', 'highContrast');
    bindCheck('dua-autoRead', 'autoRead');
    bindCheck('dua-slowSpeech', 'slowSpeech');
    bindCheck('dua-calmMode', 'calmMode');
    bindCheck('dua-reducedMotion', 'reducedMotion');
    bindCheck('dua-showCompass', 'showCompass');
    bindCheck('dua-showTouch', 'showTouch');
    bindCheck('dua-lowPerf', 'lowPerf');

    const selSize = content.querySelector('#dua-textSize');
    if (selSize) selSize.addEventListener('change', () => update({ textSize: selSize.value }));

    content.querySelectorAll('[data-dua-level]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const lvl = Number(btn.getAttribute('data-dua-level'));
        if (window.JocNadal.Main) {
          window.JocNadal.Main.setLevel(lvl);
        }
        openPanel();
      });
    });

    const btnEditAv = content.querySelector('#btn-cfg-edit-avatar');
    if (btnEditAv) {
      btnEditAv.addEventListener('click', () => {
        UI.closeModal();
        if (window.JocNadal.Main && window.JocNadal.Main.openAvatarScreen) {
          window.JocNadal.Main.openAvatarScreen();
        }
      });
    }

    const btnTest = content.querySelector('#btn-test-tts');
    if (btnTest) {
      btnTest.addEventListener('click', () => {
        window.JocNadal.Audio.speak('Hola! Et donem la benvinguda al Joc de Nadal de Vila-neu. Que tinguis una gran aventura!', btnTest);
      });
    }

    const btnReset = content.querySelector('#btn-dua-reset');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        settings = Object.assign({}, defaults);
        apply();
        save();
        openPanel();
      });
    }

    const btnDone = content.querySelector('#btn-dua-done');
    if (btnDone) btnDone.addEventListener('click', () => UI.closeModal());
  }

  window.JocNadal.DUA = {
    load,
    update,
    getSettings,
    openPanel
  };
})();
