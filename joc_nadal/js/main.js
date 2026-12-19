/* ============================================================
   main.js — Estat, HUD, Diàlegs Zelda, Missions i Inicialització
   ============================================================ */

(function () {
  window.JocNadal = window.JocNadal || {};

  const STATE_KEY = 'joc_nadal_save_v1';

  const defaultAvatar = {
    name: 'Nora',
    skin: '#ffd8b5',
    hair: '#5c361c',
    tunic: '#23865f',
    scarf: '#d9383a',
    hatStyle: 'aventura',
    expr: 'happy',
    glasses: false,
    elfEars: false
  };

  const defaultState = {
    started: false,
    avatar: Object.assign({}, defaultAvatar),
    level: 1,
    hearts: 5,
    maxHearts: 5,
    galets: 0,
    stars: {
      sumes_restes: false,
      multiplicacions: false,
      cinema: false,
      sopa_lletres: false,
      timi: false,
      postal: false
    },
    chests: {},
    reptes25: {},
    sopaFound: [],
    postal: { draft: {}, finalText: '' },
    finaleShown: false,
    progress: {}, // Progrés de cada repte a mitges: { 'cinema_1': { index, solved: [] } }
    reptes25Paid: {} // Reptes dels 25 que ja han donat galets (només un cop cadascun)
  };

  const freshState = () => JSON.parse(JSON.stringify(defaultState));
  const isObj = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

  let state = freshState();

  function loadState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (!isObj(parsed)) return false;
        // Partim sempre d'una còpia nova (mai de l'objecte per defecte compartit)
        state = Object.assign(freshState(), parsed);
        state.stars = Object.assign(freshState().stars, isObj(parsed.stars) ? parsed.stars : {});
        state.avatar = Object.assign({}, defaultAvatar, isObj(parsed.avatar) ? parsed.avatar : {});
        ['chests', 'reptes25', 'progress', 'reptes25Paid'].forEach((k) => { if (!isObj(state[k])) state[k] = {}; });
        if (!Array.isArray(state.sopaFound)) state.sopaFound = [];
        if (!isObj(state.postal)) state.postal = { draft: {}, finalText: '' };
        state.level = state.level === 2 ? 2 : 1;
        state.galets = Number(state.galets) || 0;
        state.hearts = Math.min(state.maxHearts || 5, Math.max(1, Number(state.hearts) || 5));
        return true;
      }
    } catch (e) {}
    return false;
  }

  function saveState() {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(state));
    } catch (e) {}
  }

  const State = {
    get() { return state; },
    save: saveState,
    saveSopa(list) {
      state.sopaFound = list;
      saveState();
    },
    savePostal(postal) {
      state.postal = postal;
      saveState();
    },
    toggleRepte25(idx) {
      state.reptes25[idx] = !state.reptes25[idx];
      saveState();
      return state.reptes25[idx];
    },
    // Retorna true només la primera vegada que es marca aquest repte (per no repetir galets)
    payRepte25(idx) {
      if (state.reptes25Paid[idx]) return false;
      state.reptes25Paid[idx] = true;
      saveState();
      return true;
    },
    // Progrés d'un repte a mitges (per nivell): es recupera en tornar-lo a obrir
    getProgress(id) {
      const p = state.progress[`${id}_${state.level}`];
      return {
        index: p && Number.isInteger(p.index) && p.index >= 0 ? p.index : 0,
        solved: p && Array.isArray(p.solved) ? p.solved.filter((i) => Number.isInteger(i) && i >= 0) : []
      };
    },
    setProgress(id, index, solvedSet) {
      state.progress[`${id}_${state.level}`] = { index, solved: Array.from(solvedSet) };
      saveState();
    },
    reset() {
      state = freshState();
      saveState();
    }
  };

  /* ============================================================
     UI HELPERS (Modal & Toast)
     ============================================================ */
  let currentModalTTS = '';
  let modalReturnFocus = null;
  // Botons que es fan servir jugant (barra, targeta de missió i controls tàctils): no es queden el focus amb el ratolí
  const GAME_BUTTON_ZONES = '.top-bar, .mission-hud-card, .touch-controls';
  let lastInputPointer = false; // l'última acció ha estat amb ratolí o dit (no amb teclat)
  let lastLiveText = '';

  const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function visibleFocusables(container) {
    return Array.from(container.querySelectorAll(FOCUSABLE)).filter((el) => {
      if (el.closest('.hidden')) return false;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
  }

  // Selector per retrobar «el mateix» element després de redibuixar el contingut del modal
  function focusKey(el) {
    if (!el || el === document.body) return null;
    if (el.id) return `#${CSS.escape(el.id)}`;
    const attrs = Array.from(el.attributes).filter((a) => a.name.startsWith('data-'));
    if (!attrs.length) return null;
    return el.tagName.toLowerCase() + attrs.map((a) => `[${a.name}="${CSS.escape(a.value)}"]`).join('');
  }

  function announce(text) {
    const live = document.getElementById('sr-live');
    if (!live) return;
    live.textContent = '';
    setTimeout(() => { live.textContent = text; }, 40);
  }

  const UI = {
    openModal({ icon, title, subtitle, html, ttsText }) {
      window.JocNadal.Audio.stopSpeech();
      window.JocNadal.World.setPaused(true);

      const backdrop = document.getElementById('modal-backdrop');
      const win = document.getElementById('modal-window');
      const wasOpen = !backdrop.classList.contains('hidden');
      const prevTitle = document.getElementById('modal-title').textContent;
      const active = document.activeElement;
      const keyBefore = wasOpen && win.contains(active) ? focusKey(active) : null;
      if (!wasOpen) {
        modalReturnFocus = active && active !== document.body ? active : null;
      }

      document.getElementById('modal-icon').textContent = icon || '⭐';
      document.getElementById('modal-title').textContent = title || '';
      document.getElementById('modal-subtitle').textContent = subtitle || '';
      const content = document.getElementById('modal-content');
      content.innerHTML = html || '';
      if (!wasOpen || prevTitle !== (title || '')) {
        content.scrollTop = 0;
        lastLiveText = '';
      }

      currentModalTTS = ttsText || '';
      const ttsBtn = document.getElementById('btn-modal-tts');
      if (currentModalTTS) ttsBtn.classList.remove('hidden');
      else ttsBtn.classList.add('hidden');

      backdrop.classList.remove('hidden');
      document.body.classList.add('modal-open');

      // El focus es queda dins de la finestra: al mateix botó si s'ha redibuixat, o al títol si és nova
      const same = keyBefore ? win.querySelector(keyBefore) : null;
      if (same && !same.disabled) same.focus({ preventScroll: true });
      else if (!win.contains(document.activeElement)) document.getElementById('modal-title').focus({ preventScroll: true });

      // Missatge d'encert o d'error: es llegeix en veu (lectors de pantalla) i es fa visible
      const fb = content.querySelector('.feedback-ok, .feedback-err');
      if (fb && fb.textContent.trim() !== lastLiveText) {
        lastLiveText = fb.textContent.trim();
        announce(lastLiveText);
        requestAnimationFrame(() => {
          if (fb.isConnected) fb.scrollIntoView({ block: 'nearest', behavior: 'auto' });
        });
      } else if (!fb) {
        lastLiveText = '';
      }
    },
    closeModal() {
      window.JocNadal.Audio.stopSpeech();
      const backdrop = document.getElementById('modal-backdrop');
      const wasOpen = !backdrop.classList.contains('hidden');
      backdrop.classList.add('hidden');
      document.body.classList.remove('modal-open');
      const worldVisible = !document.getElementById('world-view').classList.contains('hidden');
      const dlgVisible = !document.getElementById('dialogue-box').classList.contains('hidden');
      if (worldVisible && !dlgVisible) {
        window.JocNadal.World.setPaused(false);
      }
      if (wasOpen) {
        const back = modalReturnFocus;
        modalReturnFocus = null;
        // Si es tanca amb el ratolí o el dit, el focus no torna als botons de joc (l'Espai els tornaria a prémer)
        const toGameButton = lastInputPointer && back && back.closest(GAME_BUTTON_ZONES);
        if (back && !toGameButton && back.isConnected && !back.closest('.hidden') && !back.closest('#modal-window')) {
          back.focus({ preventScroll: true });
        } else if (document.activeElement && document.activeElement !== document.body) {
          document.activeElement.blur();
        }
      }
    },
    // Finestra de confirmació amb dos botons (el primer és el segur)
    confirm({ icon, title, text, okLabel, cancelLabel, onOk, onCancel }) {
      const html = `
        <p style="margin-top:0;">${text}</p>
        <div class="confirm-actions">
          <button type="button" class="btn btn-primary btn-lg" id="btn-confirm-cancel">${cancelLabel}</button>
          <button type="button" class="btn btn-outline" id="btn-confirm-ok">${okLabel}</button>
        </div>
      `;
      UI.openModal({ icon: icon || '❓', title, subtitle: '', html, ttsText: `${title}. ${text.replace(/<[^>]+>/g, '')}` });
      const content = document.getElementById('modal-content');
      const bCancel = content.querySelector('#btn-confirm-cancel');
      bCancel.focus();
      bCancel.addEventListener('click', () => { UI.closeModal(); if (onCancel) onCancel(); });
      content.querySelector('#btn-confirm-ok').addEventListener('click', () => { UI.closeModal(); if (onOk) onOk(); });
    },
    announce,
    toast(msg) {
      const container = document.getElementById('toast-container');
      const el = document.createElement('div');
      el.className = 'toast';
      el.textContent = msg;
      container.appendChild(el);
      setTimeout(() => {
        el.remove();
      }, 3200);
    }
  };

  /* ============================================================
     DIÀLEG ESTIL ZELDA
     ============================================================ */
  let dlgQueue = [];
  let dlgIndex = 0;
  let dlgOnFinish = null;
  let dlgActionLabel = null;

  const TIO_PORTRAIT_SVG = `
    <svg viewBox="0 0 80 80" width="76" height="76" aria-hidden="true">
      <defs>
        <linearGradient id="tioBark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#9e6234" />
          <stop offset="100%" stop-color="#6b3e1b" />
        </linearGradient>
      </defs>
      <!-- Potes de fusta -->
      <rect x="20" y="57" width="6" height="12" rx="2" fill="#5c3315" transform="rotate(10 23 63)" />
      <rect x="52" y="57" width="6" height="12" rx="2" fill="#5c3315" transform="rotate(-10 55 63)" />
      <!-- Cos de tronc -->
      <rect x="16" y="30" width="52" height="32" rx="14" fill="url(#tioBark)" stroke="#4a2810" stroke-width="2" />
      <!-- Manta de quadres nadalenca -->
      <path d="M36,29 L62,29 Q69,30 69,44 L69,56 Q68,62 60,62 L36,62 Z" fill="#c9242c" stroke="#6e1015" stroke-width="1.6" />
      <line x1="45" y1="29" x2="45" y2="62" stroke="#1e7552" stroke-width="4" opacity="0.85" />
      <line x1="57" y1="29" x2="57" y2="62" stroke="#ffe066" stroke-width="2.2" opacity="0.9" />
      <line x1="36" y1="42" x2="69" y2="42" stroke="#1e7552" stroke-width="3.5" opacity="0.85" />
      <line x1="36" y1="53" x2="69" y2="53" stroke="#ffe066" stroke-width="2" opacity="0.9" />
      <!-- Cara clara del Tió -->
      <ellipse cx="26" cy="46" rx="15" ry="15.5" fill="#f5dbb0" stroke="#7d4a22" stroke-width="2.2" />
      <ellipse cx="26" cy="46" rx="12" ry="12.5" fill="none" stroke="#e4c28e" stroke-width="1.2" />
      <!-- Ulls brillants -->
      <circle cx="21" cy="43" r="2.7" fill="#1e1612" />
      <circle cx="20.2" cy="42" r="0.9" fill="#ffffff" />
      <circle cx="31" cy="43" r="2.7" fill="#1e1612" />
      <circle cx="30.2" cy="42" r="0.9" fill="#ffffff" />
      <!-- Galtes rosades i somriure -->
      <circle cx="16.5" cy="48.5" r="2.6" fill="#f28482" opacity="0.7" />
      <circle cx="35.5" cy="48.5" r="2.6" fill="#f28482" opacity="0.7" />
      <circle cx="26" cy="47" r="2.1" fill="#d96b43" />
      <path d="M20,51.5 Q26,56.5 32,51.5" stroke="#5e2e16" stroke-width="2.3" fill="none" stroke-linecap="round" />
      <!-- Barretina catalana -->
      <path d="M13,34 C12,16 32,9 44,19 C38,24 35,28 38,34 Z" fill="#d1232a" stroke="#751014" stroke-width="1.8" />
      <rect x="13" y="30.5" width="25.5" height="5.5" rx="2.5" fill="#1c1c1c" />
      <!-- Estrelletes màgiques -->
      <circle cx="66" cy="18" r="2.2" fill="#ffe066" />
      <circle cx="11" cy="16" r="1.6" fill="#fff8d6" />
    </svg>
  `;

  function showDialogue({ speaker, portrait, lines, actionLabel, onFinish }) {
    window.JocNadal.World.setPaused(true);
    dlgQueue = lines || [];
    dlgIndex = 0;
    dlgOnFinish = onFinish || null;

    document.getElementById('dialogue-speaker').textContent = speaker || 'Vila-neu';
    const portraitEl = document.getElementById('dialogue-portrait');
    if (portrait === 'tio_svg') {
      portraitEl.innerHTML = TIO_PORTRAIT_SVG;
    } else {
      portraitEl.textContent = portrait || '🎄';
    }

    const btnCancel = document.getElementById('btn-dialogue-cancel');
    if (onFinish) btnCancel.classList.remove('hidden');
    else btnCancel.classList.add('hidden');

    dlgActionLabel = actionLabel;
    document.getElementById('dialogue-box').classList.remove('hidden');
    renderDialogueLine();
    // Amb el teclat, el focus va al botó principal del diàleg (Espai i Intro el premen)
    document.getElementById('btn-dialogue-next').focus({ preventScroll: true });
  }

  function renderDialogueLine() {
    const actionLabel = dlgActionLabel;
    const line = dlgQueue[dlgIndex] || '';
    document.getElementById('dialogue-text').textContent = line;
    const isLast = dlgIndex >= dlgQueue.length - 1;
    const btnNext = document.getElementById('btn-dialogue-next');
    btnNext.textContent = isLast ? (actionLabel || (dlgOnFinish ? 'Comença el repte ▸' : 'Tanca')) : 'Continua ▸';
    window.JocNadal.Audio.SFX.blip();

    if (window.JocNadal.DUA.getSettings().autoRead) {
      window.JocNadal.Audio.speak(line, document.getElementById('btn-dialogue-tts'));
    }
  }

  function closeDialogue(runAction) {
    window.JocNadal.Audio.stopSpeech();
    const box = document.getElementById('dialogue-box');
    const wasOpen = !box.classList.contains('hidden');
    box.classList.add('hidden');
    if (wasOpen && box.contains(document.activeElement)) document.activeElement.blur();
    const cb = dlgOnFinish;
    dlgOnFinish = null;
    if (runAction && cb) {
      cb();
    } else {
      window.JocNadal.World.setPaused(false);
    }
  }

  /* ============================================================
     HUD I PROGRÉS
     ============================================================ */
  function refreshHUD() {
    // Cors
    const heartsEl = document.getElementById('hud-hearts');
    let hHTML = '';
    for (let i = 0; i < state.maxHearts; i++) {
      hHTML += `<span class="heart-icon ${i < state.hearts ? '' : 'heart-empty'}" aria-hidden="true">❤️</span>`;
    }
    heartsEl.innerHTML = hHTML;
    heartsEl.setAttribute('aria-label', `${state.hearts} de ${state.maxHearts} cors`);

    // Estrelles
    const starCount = Object.values(state.stars).filter(Boolean).length;
    document.getElementById('hud-stars-count').textContent = `${starCount}/6`;
    document.getElementById('hud-galets-count').textContent = String(state.galets);
    const levelLabel = document.getElementById('hud-level-label');
    levelLabel.textContent = `Nivell ${state.level}`;
    const levelExtra = document.createElement('span');
    levelExtra.className = 'level-extra';
    levelExtra.textContent = state.level === 1 ? ' · Adaptat' : ' · Complet';
    levelLabel.appendChild(levelExtra);

    // Targeta de missió activa (sense dreceres: els alumnes caminen fins a cada missió!)
    const missions = window.JocNadal.Data.MISSIONS;
    const active = missions.find((m) => !state.stars[m.id]);
    const stepBadge = document.getElementById('mission-step-badge');
    const starsStrip = document.getElementById('mission-stars-strip');
    const banner = document.getElementById('quest-banner-text');
    const desc = document.getElementById('quest-banner-desc');
    const dirPill = document.getElementById('mission-dir-pill');

    if (starsStrip) {
      starsStrip.textContent = '⭐'.repeat(starCount) + '☆'.repeat(6 - starCount);
    }

    if (!active) {
      if (stepBadge) stepBadge.textContent = 'Festa Final · 6/6';
      if (banner) banner.textContent = '🎄 Totes les missions completades!';
      if (desc) desc.textContent = 'Torna caminant a la Plaça del Gran Arbre i parla amb el Tió Savi!';
      if (dirPill) dirPill.textContent = '🧭 Direcció: Plaça del Gran Arbre (centre)';
    } else {
      if (stepBadge) stepBadge.textContent = `Missió ${active.num} de 6`;
      if (banner) banner.textContent = `${active.icon} ${active.zone} · ${active.npcName}`;
      if (desc) desc.textContent = 'Segueix el camí de llums daurades fins arribar-hi!';
      if (dirPill) dirPill.textContent = `🧭 Direcció: ${active.dirLabel}`;
    }
  }

  function toggleFullscreen() {
    const doc = document;
    const el = document.documentElement;
    const isFS = !!(doc.fullscreenElement || doc.webkitFullscreenElement);
    if (!isFS) {
      const req = el.requestFullscreen || el.webkitRequestFullscreen;
      if (req) {
        Promise.resolve(req.call(el)).catch(() => {
          UI.toast('El navegador no ha permès la pantalla completa.');
        });
      }
    } else {
      const exit = doc.exitFullscreen || doc.webkitExitFullscreen;
      if (exit) Promise.resolve(exit.call(doc)).catch(() => {});
    }
  }

  function updateFullscreenUI() {
    const isFS = !!(document.fullscreenElement || document.webkitFullscreenElement);
    const icon = document.getElementById('fullscreen-icon');
    const lbl = document.getElementById('fullscreen-label');
    if (icon) icon.textContent = isFS ? '🗗' : '⛶';
    if (lbl) lbl.textContent = isFS ? 'Surt de la pantalla completa' : 'Pantalla completa';
    setTimeout(() => {
      if (window.JocNadal.World && window.JocNadal.World.handleResize) {
        window.JocNadal.World.handleResize();
      }
    }, 120);
  }

  function openMissionComplete(completedId) {
    const missions = window.JocNadal.Data.MISSIONS;
    const doneMission = missions.find((m) => m.id === completedId);
    const nextMission = missions.find((m) => !state.stars[m.id]);
    const starCount = Object.values(state.stars).filter(Boolean).length;
    const extraNote = completedId === 'timi'
      ? '<p style="font-weight:800; color:var(--emerald-dark); margin:8px 0;">🐶 En Timi s\'ha unit a la teva aventura i ara caminarà amb tu per tot Vila-neu!</p>'
      : '';

    const nextHint = nextMission
      ? `<p style="margin:6px 0 14px; font-weight:700; color:var(--bg-pine);">Pròxima missió: <strong>Missió ${nextMission.num} — ${nextMission.zone}</strong> (direcció <strong>${nextMission.dirLabel}</strong>). Segueix el camí de llums daurades!</p>`
      : `<p style="margin:6px 0 14px; font-weight:700; color:var(--bg-pine);">Ja tens les 6 Estrelles! Torna caminant a la <strong>Plaça del Gran Arbre</strong> i parla amb el <strong>Tió Savi</strong> per recollir el Diploma!</p>`;

    const html = `
      <div class="postcard-preview" style="text-align:center; border-color:var(--gold-dark);">
        <div style="font-size:2.8rem;">⭐ ${doneMission ? doneMission.icon : '🎄'} ⭐</div>
        <h3 style="margin:6px 0; font-family:var(--font-display); font-size:1.55rem; color:var(--bg-pine);">
          Missió ${doneMission ? doneMission.num : ''} completada!
        </h3>
        <p style="margin:6px 0 8px;">
          Has guanyat l'<strong>${doneMission ? doneMission.starName : 'Estrella de Nadal'}</strong> i <strong>+25 galets daurats</strong>!
        </p>
        ${extraNote}
        <div style="font-size:1.4rem; margin:8px 0 10px; letter-spacing:3px;">
          ${'⭐'.repeat(starCount)}${'☆'.repeat(6 - starCount)}
          <div style="font-size:0.86rem; color:var(--ink-soft); letter-spacing:0; margin-top:4px;">Progrés: ${starCount} de 6 missions</div>
        </div>
        ${nextHint}
        <div style="display:flex; justify-content:center; flex-wrap:wrap; gap:10px;">
          <button type="button" class="btn btn-primary btn-lg" id="btn-mc-explore">
            🚶 ${nextMission ? `Camina cap a la Missió ${nextMission.num}` : 'Torna a la Plaça del Gran Arbre'}
          </button>
          <button type="button" class="btn btn-outline btn-sm" id="btn-mc-replay">🔁 Practica'n més</button>
        </div>
      </div>
    `;

    UI.openModal({
      icon: '🎉',
      title: `Missió ${doneMission ? doneMission.num : ''} aconseguida!`,
      subtitle: `${starCount} de 6 Estrelles de Nadal enceses`,
      html,
      ttsText: nextMission
        ? `Enhorabona! Has completat la missió ${doneMission ? doneMission.num : ''}. Ara camina cap a ${nextMission.zone}, direcció ${nextMission.dirLabel}, seguint les llums daurades.`
        : `Enhorabona! Tens les sis estrelles! Torna caminant a la Plaça del Gran Arbre i parla amb el Tió Savi.`
    });

    const content = document.getElementById('modal-content');
    const btnExp = content.querySelector('#btn-mc-explore');
    if (btnExp) btnExp.addEventListener('click', () => UI.closeModal());
    const btnRep = content.querySelector('#btn-mc-replay');
    if (btnRep && window.JocNadal.Minigames[completedId]) {
      btnRep.addEventListener('click', () => window.JocNadal.Minigames[completedId]());
    }
  }

  function addGalets(amount) {
    state.galets += amount;
    saveState();
    refreshHUD();
  }

  function damagePlayer() {
    state.hearts = Math.max(1, state.hearts - 1);
    saveState();
    refreshHUD();
    UI.toast('❄️ Un follet t\'ha tirat neu! Usa la Vareta (X/E) o activa el Mode tranquil a Configuració.');
  }

  function healFull() {
    state.hearts = state.maxHearts;
    saveState();
    refreshHUD();
  }

  function earnStar(missionId, starName) {
    if (state.stars[missionId]) return;
    state.stars[missionId] = true;
    state.galets += 25;
    healFull();
    saveState();
    refreshHUD();
    window.JocNadal.Audio.SFX.star();
    UI.toast(`⭐ Has guanyat: ${starName}! (+25 galets)`);

    const total = Object.values(state.stars).filter(Boolean).length;
    if (total === 6 && !state.finaleShown) {
      state.finaleShown = true;
      saveState();
      setTimeout(() => {
        window.JocNadal.World.celebrateBurst();
      }, 600);
    }
  }

  function setLevel(lvl) {
    state.level = lvl === 2 ? 2 : 1;
    saveState();
    refreshHUD();
    syncTitleSelection();
    UI.toast(`🎯 Nivell canviat a: Nivell ${state.level} (${state.level === 1 ? 'Adaptat' : 'Complet'})`);
  }

  function openChest(ch) {
    if (state.chests[ch.id]) return;
    state.chests[ch.id] = true;
    state.galets += ch.galets;
    healFull();
    saveState();
    refreshHUD();
    window.JocNadal.Audio.SFX.chest();
    showDialogue({
      speaker: 'Cofre de Nadal',
      portrait: '🎁',
      lines: [ch.msg]
    });
  }

  function interactNPC(npc) {
    const Data = window.JocNadal.Data;
    const Minigames = window.JocNadal.Minigames;

    if (npc.type === 'board') {
      Minigames.open25Reptes();
      return;
    }

    if (npc.type === 'tio') {
      const starCount = Object.values(state.stars).filter(Boolean).length;
      if (starCount >= 6) {
        showDialogue({
          speaker: 'El Tió Savi',
          portrait: 'tio_svg',
          lines: [
            'Ho has aconseguit! Les 6 Estrelles de Nadal brillen al Gran Arbre i tot Vila-neu fa festa!',
            'Vine a recollir el teu Diploma d\'Aventura de Nadal!'
          ],
          actionLabel: 'Obre el Diploma 🏆',
          onFinish: () => Minigames.openFinaleDiploma()
        });
      } else {
        showDialogue({
          speaker: 'El Tió Savi',
          portrait: 'tio_svg',
          lines: [
            `Hola! Ara mateix tenim ${starCount} de les 6 Estrelles de Nadal enceses al Gran Arbre.`,
            'Segueix la fletxa daurada o obre la llibreta de missions (botó «Missions») per visitar el veïnat i completar els reptes!'
          ],
          actionLabel: 'Obre la llibreta 🗺️',
          onFinish: () => openMissionsModal()
        });
      }
      return;
    }

    // NPC d'una de les 6 missions (ordre estricte: només deixa fer la que toca o repassar les ja fetes!)
    const m = Data.MISSIONS.find((x) => x.id === npc.missionId);
    if (!m) return;
    const done = !!state.stars[m.id];
    const active = Data.MISSIONS.find((x) => !state.stars[x.id]);

    if (!done && active && active.id !== m.id) {
      showDialogue({
        speaker: `${m.npcName} · ${m.zone}`,
        portrait: '🔒',
        lines: [
          `Encara no toca la Missió ${m.num}! Anem per ordre perquè tot Vila-neu s'il·lumini pas a pas.`,
          `Primer completa la Missió ${active.num} a «${active.zone}» amb ${active.npcWith} (direcció ${active.dirLabel}). Segueix les llums del camí!`
        ],
        actionLabel: 'Entesos! 🧭'
      });
      return;
    }

    showDialogue({
      speaker: `Missió ${m.num} · ${m.npcName}`,
      portrait: m.icon,
      lines: done ? m.doneLines : m.introLines,
      actionLabel: done ? 'Torna a repassar ▸' : `Comença la Missió ${m.num} ▸`,
      onFinish: () => {
        if (Minigames[m.id]) Minigames[m.id]();
      }
    });
  }

  /* ============================================================
     LLIBRETA DE MISSIONS (AMB VIATGE RÀPID DUA)
     ============================================================ */
  function openMissionsModal() {
    const Data = window.JocNadal.Data;
    const starCount = Object.values(state.stars).filter(Boolean).length;
    const active = Data.MISSIONS.find((m) => !state.stars[m.id]);
    const html = `
      <div class="challenge-bar">
        <div><strong>Missions completades: ${starCount} / 6</strong> · Nivell ${state.level}</div>
        <span style="font-size:0.84rem;">Camina pel poble 3D seguint el camí de llums daurades per arribar a cada lloc!</span>
      </div>
      <div class="missions-list">
        ${Data.MISSIONS.map((m) => {
          const done = !!state.stars[m.id];
          const isCurrent = active && active.id === m.id;
          const isLocked = !done && !isCurrent;
          return `
            <div class="mission-card ${done ? 'done' : ''} ${isCurrent ? 'active-mission' : ''} ${isLocked ? 'locked' : ''}">
              <div class="mission-card-head">
                <strong>Missió ${m.num} · ${isLocked ? '🔒' : m.icon} ${m.zone}</strong>
                <span style="font-weight:900; color:${done ? 'var(--emerald-dark)' : isCurrent ? 'var(--ruby-dark)' : 'var(--ink-soft)'};">
                  ${done ? '✅ Feta' : isCurrent ? '⭐ Ara toca!' : '🔒 Bloquejada'}
                </span>
              </div>
              <div style="font-size:0.88rem; color:var(--ink-soft);">${isLocked ? `Completa primer la Missió ${active ? active.num : m.num - 1} per desbloquejar-la.` : `${m.npcName}: ${m.shortDesc}`}</div>
              <div style="margin-top:auto; font-size:0.84rem; font-weight:800; color:var(--bg-pine);">
                🧭 Ubicació al mapa: ${m.dirLabel}
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <div style="margin-top:14px; text-align:right;">
        <button type="button" class="btn btn-primary" id="btn-missions-close">🚶 Torna al poble a caminar</button>
      </div>
    `;

    UI.openModal({
      icon: '🗺️',
      title: 'Llibreta de missions de Vila-neu',
      subtitle: 'Recupera les 6 Estrelles de Nadal caminant pel poble',
      html,
      ttsText: `Llibreta de missions. Tens ${starCount} de sis estrelles de Nadal.`
    });

    const content = document.getElementById('modal-content');
    const btnClose = content.querySelector('#btn-missions-close');
    if (btnClose) btnClose.addEventListener('click', () => UI.closeModal());
  }

  /* ============================================================
     FLUX DE 3 PANTALLES: PORTADA -> AVATAR -> NIVELL -> MÓN 3D
     ============================================================ */
  function buildAvatarSVG(av) {
    const eyes = av.expr === 'wink'
      ? `<circle cx="27" cy="34" r="2.2" fill="#1a1a1a" /><path d="M35,34 Q37.5,31.5 40,34" stroke="#1a1a1a" stroke-width="2.2" fill="none" stroke-linecap="round" />`
      : av.expr === 'wow'
      ? `<circle cx="27" cy="33.5" r="2.8" fill="#1a1a1a" /><circle cx="26.2" cy="32.5" r="0.9" fill="#fff" /><circle cx="37" cy="33.5" r="2.8" fill="#1a1a1a" /><circle cx="36.2" cy="32.5" r="0.9" fill="#fff" />`
      : `<circle cx="27" cy="34" r="2.2" fill="#1a1a1a" /><circle cx="37" cy="34" r="2.2" fill="#1a1a1a" />`;

    const mouth = av.expr === 'wow'
      ? `<ellipse cx="32" cy="40" rx="3.2" ry="2.6" fill="#8f3829" />`
      : `<path d="M27.5,39.5 Q32,43 36.5,39.5" stroke="#8f4533" stroke-width="2.1" fill="none" stroke-linecap="round" />`;

    const glasses = av.glasses
      ? `<circle cx="26.5" cy="34" r="4.4" fill="rgba(255,255,255,0.22)" stroke="#261f33" stroke-width="1.9" />
         <circle cx="37.5" cy="34" r="4.4" fill="rgba(255,255,255,0.22)" stroke="#261f33" stroke-width="1.9" />
         <line x1="30.9" y1="34" x2="33.1" y2="34" stroke="#261f33" stroke-width="1.9" />`
      : '';

    const ears = av.elfEars
      ? `<polygon points="13,33 21,29 21,37" fill="${av.skin}" /><polygon points="51,33 43,29 43,37" fill="${av.skin}" />`
      : '';

    let hat = '';
    if (av.hatStyle === 'barretina') {
      hat = `<path d="M18,28 Q32,7 48,22 L43,9 Q28,9 18,28 Z" fill="#c92027" />
             <rect x="18" y="23" width="28" height="4.5" rx="2" fill="#1b1b1b" />`;
    } else if (av.hatStyle === 'nadal') {
      hat = `<path d="M17,27 Q32,10 50,24 L42,9 Q28,11 17,27 Z" fill="#c9242c" />
             <rect x="16" y="23" width="32" height="5.5" rx="3" fill="#ffffff" />
             <circle cx="50" cy="24" r="4.5" fill="#ffffff" />`;
    } else {
      hat = `<path d="M17,27 Q32,10 49,23 L42,9 Q28,11 17,27 Z" fill="${av.tunic}" />
             <circle cx="49" cy="23" r="4.2" fill="#ffffff" />`;
    }

    return `
      <svg viewBox="0 0 64 64" aria-hidden="true">
        <circle cx="32" cy="36" r="26" fill="rgba(255,255,255,0.16)" />
        <path d="M14,60 C14,45 50,45 50,60 Z" fill="${av.tunic}" />
        <rect x="19" y="44" width="26" height="6.5" rx="3.2" fill="${av.scarf}" stroke="rgba(0,0,0,0.15)" stroke-width="1" />
        ${ears}
        <circle cx="32" cy="33" r="13.5" fill="${av.skin}" />
        <path d="M18.5,31 C18.5,19 45.5,19 45.5,31 C42,24.5 22,24.5 18.5,31 Z" fill="${av.hair}" />
        ${hat}
        <circle cx="23.5" cy="37" r="2.2" fill="#f4978e" opacity="0.6" />
        <circle cx="40.5" cy="37" r="2.2" fill="#f4978e" opacity="0.6" />
        ${eyes}
        ${glasses}
        ${mouth}
      </svg>
    `;
  }

  function renderAvatarCreator() {
    const av = state.avatar;
    const svg = buildAvatarSVG(av);
    const liveEl = document.getElementById('avatar-live-preview');
    if (liveEl) liveEl.innerHTML = svg;
    const miniEl = document.getElementById('level-mini-avatar');
    if (miniEl) miniEl.innerHTML = svg;

    const cleanName = (av.name || 'Nora').trim() || 'Nora';
    const tagEl = document.getElementById('preview-name-tag');
    if (tagEl) tagEl.textContent = cleanName;
    const lvlName = document.getElementById('level-player-name');
    if (lvlName) lvlName.textContent = cleanName;
    const inp = document.getElementById('input-player-name');
    if (inp && document.activeElement !== inp) inp.value = av.name;

    document.querySelectorAll('[data-skin]').forEach((b) => b.classList.toggle('selected', b.getAttribute('data-skin') === av.skin));
    document.querySelectorAll('[data-hair]').forEach((b) => b.classList.toggle('selected', b.getAttribute('data-hair') === av.hair));
    document.querySelectorAll('[data-tunic]').forEach((b) => b.classList.toggle('selected', b.getAttribute('data-tunic') === av.tunic));
    document.querySelectorAll('[data-scarf]').forEach((b) => b.classList.toggle('selected', b.getAttribute('data-scarf') === av.scarf));
    document.querySelectorAll('[data-hatstyle]').forEach((b) => b.classList.toggle('selected', b.getAttribute('data-hatstyle') === av.hatStyle));
    document.querySelectorAll('[data-expr]').forEach((b) => b.classList.toggle('selected', b.getAttribute('data-expr') === av.expr));

    const glBtn = document.getElementById('toggle-glasses');
    if (glBtn) glBtn.classList.toggle('selected', !!av.glasses);
    const elfBtn = document.getElementById('toggle-elf');
    if (elfBtn) elfBtn.classList.toggle('selected', !!av.elfEars);
  }

  let pendingNewGame = true;

  function hasProgress() {
    return !!state.started && (Object.values(state.stars).some(Boolean) || state.galets > 0 ||
      Object.keys(state.chests).length > 0 || Object.keys(state.progress).length > 0);
  }

  function syncCoverButtons() {
    const cont = document.getElementById('btn-continue-game');
    const start = document.getElementById('btn-go-creator');
    const saved = !!state.started;
    cont.classList.toggle('hidden', !saved);
    // Amb partida guardada, «Continua» és el botó gran; «Partida nova» passa a secundari
    cont.classList.toggle('btn-primary', saved);
    cont.classList.toggle('btn-xl', saved);
    cont.classList.toggle('btn-secondary', !saved);
    start.classList.toggle('btn-primary', !saved);
    start.classList.toggle('btn-xl', !saved);
    start.classList.toggle('btn-glass', saved);
    start.classList.toggle('btn-lg', saved);
    start.innerHTML = saved
      ? '<span aria-hidden="true">✨</span> Partida nova'
      : '<span aria-hidden="true">✨</span> Comença l\'aventura';
    const actions = cont.parentElement;
    if (saved && actions.firstElementChild !== cont) actions.insertBefore(cont, start);
    if (!saved && actions.firstElementChild !== start) actions.insertBefore(start, cont);
  }

  function showScreen(screen) {
    UI.closeModal();
    closeDialogue(false);
    const ids = {
      cover: 'title-screen',
      avatar: 'avatar-screen',
      level: 'level-screen',
      world: 'world-view'
    };
    Object.entries(ids).forEach(([k, id]) => {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('hidden', k !== screen);
    });
    document.body.classList.toggle('in-game', screen === 'world');
    if (screen !== 'world') {
      window.JocNadal.World.setPaused(true);
    }
    if (screen === 'cover') syncCoverButtons();
    if (screen === 'avatar' || screen === 'level') {
      renderAvatarCreator();
      syncTitleSelection();
      const startBtn = document.getElementById('btn-start-game');
      if (startBtn) {
        startBtn.textContent = pendingNewGame ? '🚀 Entra a Vila-neu!' : '✅ Torna a Vila-neu!';
      }
    }
  }

  function syncTitleSelection() {
    document.querySelectorAll('.level-card').forEach((btn) => {
      const sel = Number(btn.getAttribute('data-level')) === state.level;
      btn.classList.toggle('selected', sel);
      btn.setAttribute('aria-pressed', sel ? 'true' : 'false');
    });
  }

  function enterWorld(isNew) {
    const chosenAvatar = Object.assign({}, state.avatar);
    chosenAvatar.name = (chosenAvatar.name || 'Nora').trim() || 'Nora';
    const chosenLevel = state.level;

    if (isNew) {
      State.reset();
      state.avatar = chosenAvatar;
      state.level = chosenLevel;
      if (window.JocNadal.World.resetForNewGame) window.JocNadal.World.resetForNewGame();
    } else {
      state.avatar = chosenAvatar;
    }
    state.started = true;
    saveState();
    refreshHUD();

    showScreen('world');
    window.JocNadal.Audio.startMusic();
    window.JocNadal.World.start();
    if (isNew) {
      window.JocNadal.World.teleportTo(22, 17);
      showDialogue({
        speaker: 'El Tió Savi',
        portrait: 'tio_svg',
        lines: [
          `Hola, ${state.avatar.name}! Et donem la benvinguda a Vila-neu! Tenim 6 missions per recuperar les Estrelles de Nadal i il·luminar el Gran Arbre.`,
          'La Missió 1 és al Taller dels Rellotgers (nord-oest). Camina amb les fletxes o clicant el camí marró seguint les llums suaus!'
        ],
        actionLabel: 'Som-hi! 🚶'
      });
    } else {
      window.JocNadal.World.setPaused(false);
    }
  }

  function init() {
    window.JocNadal.DUA.load();
    const hasSave = loadState();
    window.JocNadal.World.init();
    refreshHUD();
    renderAvatarCreator();
    syncTitleSelection();

    syncCoverButtons();

    // Pantalla 1: Portada
    document.getElementById('btn-go-creator').addEventListener('click', () => {
      window.JocNadal.Audio.SFX.blip();
      if (!hasProgress()) {
        pendingNewGame = true;
        showScreen('avatar');
        return;
      }
      const stars = Object.values(state.stars).filter(Boolean).length;
      UI.confirm({
        icon: '⚠️',
        title: 'Vols començar una partida nova?',
        text: `Ja tens una partida guardada en aquest navegador (<strong>${stars} de 6 estrelles</strong> i <strong>${state.galets} galets</strong>). Si en comences una de nova, <strong>s'esborrarà</strong>.`,
        cancelLabel: '▶️ No, continua la partida',
        okLabel: '🗑️ Sí, comença de nou',
        onCancel: () => enterWorld(false),
        onOk: () => {
          pendingNewGame = true;
          showScreen('avatar');
        }
      });
    });
    document.getElementById('btn-continue-game').addEventListener('click', () => enterWorld(false));
    document.getElementById('btn-title-dua').addEventListener('click', () => window.JocNadal.DUA.openPanel());
    document.getElementById('btn-title-fullscreen').addEventListener('click', () => toggleFullscreen());

    // Pantalla 2: Creador d'avatar
    const nameInput = document.getElementById('input-player-name');
    nameInput.addEventListener('input', () => {
      state.avatar.name = nameInput.value;
      saveState();
      renderAvatarCreator();
    });
    document.querySelectorAll('[data-qname]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.avatar.name = btn.getAttribute('data-qname');
        nameInput.value = state.avatar.name;
        saveState();
        renderAvatarCreator();
        window.JocNadal.Audio.SFX.blip();
      });
    });

    const bindAvatarAttr = (attr, key) => {
      document.querySelectorAll(`[data-${attr}]`).forEach((btn) => {
        btn.addEventListener('click', () => {
          state.avatar[key] = btn.getAttribute(`data-${attr}`);
          saveState();
          renderAvatarCreator();
          window.JocNadal.Audio.SFX.blip();
        });
      });
    };
    bindAvatarAttr('skin', 'skin');
    bindAvatarAttr('hair', 'hair');
    bindAvatarAttr('tunic', 'tunic');
    bindAvatarAttr('scarf', 'scarf');
    bindAvatarAttr('hatstyle', 'hatStyle');
    bindAvatarAttr('expr', 'expr');

    document.getElementById('toggle-glasses').addEventListener('click', () => {
      state.avatar.glasses = !state.avatar.glasses;
      saveState();
      renderAvatarCreator();
      window.JocNadal.Audio.SFX.blip();
    });
    document.getElementById('toggle-elf').addEventListener('click', () => {
      state.avatar.elfEars = !state.avatar.elfEars;
      saveState();
      renderAvatarCreator();
      window.JocNadal.Audio.SFX.blip();
    });

    document.getElementById('btn-random-avatar').addEventListener('click', () => {
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
      state.avatar.skin = pick(['#ffe0bd', '#ffd8b5', '#efc097', '#c88d62', '#8d5836']);
      state.avatar.hair = pick(['#5c361c', '#1f1815', '#d9a13b', '#b84422', '#e6eef5']);
      state.avatar.tunic = pick(['#23865f', '#c9343c', '#2677b8', '#7c4dff', '#d96b1f', '#148f85']);
      state.avatar.scarf = pick(['#d9383a', '#f5b82e', '#ffffff', '#38d9c0', '#23865f', '#f472b6']);
      state.avatar.hatStyle = pick(['aventura', 'barretina', 'nadal']);
      state.avatar.expr = pick(['happy', 'wink', 'wow']);
      state.avatar.glasses = Math.random() < 0.35;
      state.avatar.elfEars = Math.random() < 0.35;
      saveState();
      renderAvatarCreator();
      window.JocNadal.Audio.SFX.coin();
    });

    document.getElementById('btn-back-cover').addEventListener('click', () => showScreen('cover'));
    document.getElementById('btn-go-level').addEventListener('click', () => {
      window.JocNadal.Audio.SFX.blip();
      showScreen('level');
    });

    // Pantalla 3: Nivell
    document.querySelectorAll('.level-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.level = Number(btn.getAttribute('data-level'));
        syncTitleSelection();
        refreshHUD();
        window.JocNadal.Audio.SFX.blip();
      });
    });
    document.getElementById('btn-back-avatar').addEventListener('click', () => showScreen('avatar'));
    document.getElementById('btn-level-config').addEventListener('click', () => window.JocNadal.DUA.openPanel());
    document.getElementById('btn-start-game').addEventListener('click', () => enterWorld(pendingNewGame));

    // Botons HUD superior i targeta de missió activa
    document.getElementById('btn-fullscreen').addEventListener('click', () => toggleFullscreen());
    document.addEventListener('fullscreenchange', updateFullscreenUI);
    document.addEventListener('webkitfullscreenchange', updateFullscreenUI);
    document.getElementById('btn-missions').addEventListener('click', () => openMissionsModal());
    document.getElementById('btn-open-all-missions').addEventListener('click', () => openMissionsModal());
    document.getElementById('btn-25-reptes').addEventListener('click', () => window.JocNadal.Minigames.open25Reptes());
    document.getElementById('btn-dua').addEventListener('click', () => window.JocNadal.DUA.openPanel());
    document.getElementById('btn-quick-level').addEventListener('click', () => {
      const next = state.level === 1 ? 2 : 1;
      UI.confirm({
        icon: '🎯',
        title: `Vols passar al Nivell ${next}?`,
        text: next === 2
          ? 'El <strong>Nivell 2 (Complet)</strong> té operacions més llargues i lectures més difícils. Les estrelles que ja tens no es perden.'
          : 'El <strong>Nivell 1 (Adaptat)</strong> té operacions més curtes i més ajudes. Les estrelles que ja tens no es perden.',
        cancelLabel: `Em quedo al Nivell ${state.level}`,
        okLabel: `Sí, passa al Nivell ${next}`,
        onOk: () => setLevel(next)
      });
    });
    document.getElementById('btn-music').addEventListener('click', () => {
      const on = window.JocNadal.Audio.toggleMusic();
      UI.toast(on ? '🎵 Música de Nadal activada' : '🔇 Música en pausa');
    });
    document.getElementById('btn-audio').addEventListener('click', () => window.JocNadal.Audio.toggleMute());
    document.getElementById('btn-home').addEventListener('click', () => showScreen('cover'));

    // Diàleg
    document.getElementById('btn-dialogue-next').addEventListener('click', () => {
      if (dlgIndex < dlgQueue.length - 1) {
        dlgIndex++;
        renderDialogueLine();
      } else {
        closeDialogue(true);
      }
    });
    document.getElementById('btn-dialogue-cancel').addEventListener('click', () => closeDialogue(false));
    document.getElementById('btn-dialogue-tts').addEventListener('click', (e) => {
      window.JocNadal.Audio.speak(document.getElementById('dialogue-text').textContent, e.currentTarget);
    });

    // Modal
    document.getElementById('btn-modal-close').addEventListener('click', () => UI.closeModal());
    document.getElementById('btn-modal-tts').addEventListener('click', (e) => {
      // Llegeix l'enunciat, les opcions que es veuen i el missatge d'encert o d'error
      const content = document.getElementById('modal-content');
      const clean = (t) => t.replace(/\s+/g, ' ').trim();
      const opts = Array.from(content.querySelectorAll('.choice-btn')).map((b) => clean(b.textContent)).filter(Boolean);
      const fb = Array.from(content.querySelectorAll('.feedback-box')).map((b) => clean(b.textContent)).filter(Boolean);
      let text = currentModalTTS;
      if (opts.length) text += ` Opcions: ${opts.join('; ')}.`;
      if (fb.length) text += ` ${fb.join(' ')}`;
      window.JocNadal.Audio.speak(text, e.currentTarget);
    });
    document.getElementById('modal-backdrop').addEventListener('click', (e) => {
      if (e.target.id === 'modal-backdrop') UI.closeModal();
    });

    // Amb el ratolí o el dit, els botons de joc (barra, targeta de missió i controls tàctils) no es queden el focus:
    // si no, l'Espai i l'Intro els tornarien a prémer en lloc de parlar amb els personatges. Amb teclat no canvia res.
    // Es fa al pointerdown perquè el d-pad cancel·la el pointerdown i llavors no arriba cap mousedown.
    let pressedGameButton = null;
    const keepFocusOff = (e) => {
      const btn = e.button === 0 && e.target.closest('.top-bar button, .mission-hud-card button, .touch-controls button');
      pressedGameButton = btn || null;
      if (!btn) return;
      e.preventDefault();
      const prev = document.activeElement;
      if (prev && prev !== document.body && prev.closest(GAME_BUTTON_ZONES)) prev.blur();
    };
    document.addEventListener('pointerdown', keepFocusOff, true);
    document.addEventListener('mousedown', keepFocusOff, true);
    document.addEventListener('pointerdown', () => { lastInputPointer = true; }, true);
    document.addEventListener('keydown', () => { lastInputPointer = false; pressedGameButton = null; }, true);
    // Per si algun navegador dona igualment el focus al botó que s'acaba de tocar (Chrome, si es cancel·la el pointerdown)
    document.addEventListener('focusin', (e) => {
      if (lastInputPointer && e.target === pressedGameButton) e.target.blur();
    });

    // Teclat: Espai i Intro premen el botó que té el focus; el focus no surt de diàlegs ni finestres
    const isControl = (el) => !!el && (el.tagName === 'BUTTON' || el.tagName === 'A' || el.getAttribute('role') === 'button');
    window.addEventListener('keydown', (e) => {
      const active = document.activeElement;
      const tag = active && active.tagName;
      const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      const modalOpen = !document.getElementById('modal-backdrop').classList.contains('hidden');
      const dlgBox = document.getElementById('dialogue-box');
      const dlgOpen = !dlgBox.classList.contains('hidden');

      if (e.key === 'Tab') {
        const trap = modalOpen ? document.getElementById('modal-window') : dlgOpen ? dlgBox : null;
        if (!trap) return;
        const items = visibleFocusables(trap);
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (!trap.contains(active)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        } else if (e.shiftKey && active === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && active === last) {
          e.preventDefault();
          first.focus();
        }
        return;
      }

      if ((e.code === 'Space' || e.key === ' ') && !isTyping) {
        // Sobre un botó, l'Espai el prem (comportament normal del navegador)
        if (isControl(active)) return;

        if (!modalOpen && dlgOpen) {
          e.preventDefault();
          e.stopPropagation();
          if (!e.repeat) document.getElementById('btn-dialogue-next').click();
          return;
        }
        // Fora d'un botó, evita que l'Espai faci baixar la pàgina
        e.preventDefault();
        return;
      }

      if (e.key === 'Escape') {
        if (modalOpen) {
          UI.closeModal();
        } else if (dlgOpen) {
          closeDialogue(false);
        }
      }
    }, true);
  }

  window.JocNadal.State = State;
  window.JocNadal.UI = UI;
  window.JocNadal.Main = {
    refreshHUD,
    addGalets,
    damagePlayer,
    earnStar,
    setLevel,
    openChest,
    interactNPC,
    showDialogue,
    openMissionsModal,
    openMissionComplete,
    toggleFullscreen,
    openAvatarScreen: () => {
      pendingNewGame = !state.started;
      showScreen('avatar');
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
