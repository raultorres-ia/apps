/* ============================================================
   audio.js — Efectes sonors 16-bit + Música nadalenca enganxosa + Veu TTS
   ============================================================ */

(function () {
  window.JocNadal = window.JocNadal || {};

  let ctx = null;
  let muted = false;
  let musicEnabled = true;
  let musicRunning = false;
  let musicInterval = null;
  let musicStep = 0;
  let musicMaster = null;
  let speechActive = false;

  function ensureCtx() {
    if (muted) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
        musicMaster = ctx.createGain();
        musicMaster.gain.value = 0.22;
        musicMaster.connect(ctx.destination);
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration, type, volume, delay, targetNode) {
    const c = ensureCtx();
    if (!c) return;
    const now = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0008, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume || 0.12), now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
    osc.connect(gain);
    gain.connect(targetNode || c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  // Pic de cascavells suau (sleigh bell) per a la música nadalenca
  function playBellShimmer(delay) {
    const c = ensureCtx();
    if (!c || !musicMaster) return;
    const freqs = [2637, 3136, 3520];
    freqs.forEach((f, idx) => {
      playTone(f, 0.075, 'sine', 0.032 - idx * 0.006, delay || 0, musicMaster);
    });
  }

  /* ============================================================
     MÚSICA DE FONS NADALENCA ENGANXOSA (Domini públic + estil 16-bit)
     Bucle alegre de 64 corxeres (~138 BPM) amb melodia festiva,
     acompanyament de baix i pic de cascavells.
     ============================================================ */
  const NOTE = {
    C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
    C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
    C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00
  };

  // Part A: Jingle Bells alegre + Part B: Melodia nadalenca de poble nevat
  const MELODY = [
    // Compassos 1-4 (Jingle Bells cor)
    NOTE.E5, 0, NOTE.E5, 0, NOTE.E5, 0, 0, 0,
    NOTE.E5, 0, NOTE.E5, 0, NOTE.E5, 0, 0, 0,
    NOTE.E5, 0, NOTE.G5, 0, NOTE.C5, 0, NOTE.D5, 0,
    NOTE.E5, 0, 0, 0, 0, 0, 0, 0,
    // Compassos 5-8
    NOTE.F5, 0, NOTE.F5, 0, NOTE.F5, 0, NOTE.F5, 0,
    NOTE.F5, 0, NOTE.E5, 0, NOTE.E5, 0, NOTE.E5, NOTE.E5,
    NOTE.E5, 0, NOTE.D5, 0, NOTE.D5, 0, NOTE.E5, 0,
    NOTE.D5, 0, 0, 0, NOTE.G5, 0, 0, 0,
    // Compassos 9-12 (tornada alegre)
    NOTE.E5, 0, NOTE.E5, 0, NOTE.E5, 0, 0, 0,
    NOTE.E5, 0, NOTE.E5, 0, NOTE.E5, 0, 0, 0,
    NOTE.E5, 0, NOTE.G5, 0, NOTE.C5, 0, NOTE.D5, 0,
    NOTE.E5, 0, 0, 0, 0, 0, 0, 0,
    // Compassos 13-16 (final brillant)
    NOTE.F5, 0, NOTE.F5, 0, NOTE.F5, 0, NOTE.F5, 0,
    NOTE.F5, 0, NOTE.E5, 0, NOTE.E5, 0, NOTE.E5, NOTE.E5,
    NOTE.G5, 0, NOTE.G5, 0, NOTE.F5, 0, NOTE.D5, 0,
    NOTE.C5, 0, 0, 0, 0, 0, 0, 0
  ];

  const BASS = [
    NOTE.C3, 0, NOTE.G3, 0, NOTE.C3, 0, NOTE.G3, 0,
    NOTE.C3, 0, NOTE.G3, 0, NOTE.C3, 0, NOTE.G3, 0,
    NOTE.C3, 0, NOTE.G3, 0, NOTE.C3, 0, NOTE.G3, 0,
    NOTE.C3, 0, NOTE.E3, 0, NOTE.G3, 0, NOTE.E3, 0,
    NOTE.F3, 0, NOTE.C4, 0, NOTE.F3, 0, NOTE.C4, 0,
    NOTE.C3, 0, NOTE.G3, 0, NOTE.C3, 0, NOTE.G3, 0,
    NOTE.D3, 0, NOTE.A3, 0, NOTE.D3, 0, NOTE.A3, 0,
    NOTE.G3, 0, NOTE.D3, 0, NOTE.G3, 0, NOTE.B3, 0,
    NOTE.C3, 0, NOTE.G3, 0, NOTE.C3, 0, NOTE.G3, 0,
    NOTE.C3, 0, NOTE.G3, 0, NOTE.C3, 0, NOTE.G3, 0,
    NOTE.C3, 0, NOTE.G3, 0, NOTE.C3, 0, NOTE.G3, 0,
    NOTE.C3, 0, NOTE.E3, 0, NOTE.G3, 0, NOTE.E3, 0,
    NOTE.F3, 0, NOTE.C4, 0, NOTE.F3, 0, NOTE.C4, 0,
    NOTE.C3, 0, NOTE.G3, 0, NOTE.C3, 0, NOTE.G3, 0,
    NOTE.G3, 0, NOTE.D3, 0, NOTE.G3, 0, NOTE.B3, 0,
    NOTE.C3, 0, NOTE.G3, 0, NOTE.C3, 0, 0, 0
  ];

  function updateMusicGain() {
    if (!musicMaster || !ctx) return;
    const target = (muted || !musicEnabled) ? 0.0001 : (speechActive ? 0.05 : 0.24);
    musicMaster.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
  }

  function stepMusic() {
    if (muted || !musicEnabled || !musicRunning) return;
    const c = ensureCtx();
    if (!c || c.state !== 'running') return;

    const idx = musicStep % MELODY.length;
    const lead = MELODY[idx];
    const bass = BASS[idx];

    if (lead) {
      // Melodia càlida estil caixeta de música / flauta de poble 16-bit
      playTone(lead, 0.24, 'triangle', 0.28, 0, musicMaster);
      playTone(lead * 2, 0.14, 'sine', 0.075, 0, musicMaster); // brillantor de campaneta
    }
    if (bass) {
      playTone(bass, 0.22, 'sine', 0.22, 0, musicMaster);
    }
    if (idx % 4 === 2) {
      playBellShimmer(0);
    }

    musicStep = (musicStep + 1) % MELODY.length;
  }

  function startMusic() {
    ensureCtx();
    if (musicRunning) {
      updateMusicGain();
      return;
    }
    musicRunning = true;
    updateMusicGain();
    musicInterval = setInterval(stepMusic, 185);
    refreshMusicIcon();
  }

  function stopMusic() {
    musicRunning = false;
    if (musicInterval) {
      clearInterval(musicInterval);
      musicInterval = null;
    }
    refreshMusicIcon();
  }

  function refreshMusicIcon() {
    const icon = document.getElementById('music-icon');
    if (icon) {
      icon.textContent = (musicEnabled && !muted) ? '🎵' : '🔇';
      icon.parentElement.style.opacity = (musicEnabled && !muted) ? '1' : '0.6';
    }
  }

  function toggleMusic() {
    musicEnabled = !musicEnabled;
    if (musicEnabled && !muted) {
      startMusic();
    } else {
      updateMusicGain();
    }
    refreshMusicIcon();
    return musicEnabled;
  }

  const SFX = {
    step() {
      playTone(170 + Math.random() * 45, 0.045, 'triangle', 0.035, 0);
    },
    blip() {
      playTone(540 + Math.random() * 60, 0.05, 'square', 0.04, 0);
    },
    wand() {
      playTone(659, 0.08, 'triangle', 0.1, 0);
      playTone(988, 0.1, 'sine', 0.1, 0.045);
      playTone(1318, 0.14, 'sine', 0.09, 0.09);
      playTone(1760, 0.16, 'sine', 0.06, 0.13);
    },
    coin() {
      playTone(1046, 0.07, 'triangle', 0.1, 0);
      playTone(1568, 0.18, 'sine', 0.1, 0.065);
    },
    chest() {
      const notes = [523, 659, 784, 1046, 1318];
      notes.forEach((n, i) => {
        playTone(n, 0.18, 'triangle', 0.11, i * 0.075);
        playTone(n * 2, 0.12, 'sine', 0.04, i * 0.075);
      });
    },
    correct() {
      playTone(523, 0.1, 'triangle', 0.12, 0);
      playTone(659, 0.1, 'triangle', 0.12, 0.09);
      playTone(784, 0.2, 'triangle', 0.13, 0.18);
    },
    wrong() {
      playTone(260, 0.12, 'sawtooth', 0.07, 0);
      playTone(215, 0.18, 'sawtooth', 0.07, 0.11);
    },
    star() {
      const notes = [523, 659, 784, 1046, 987, 1046, 1318];
      const times = [0, 0.1, 0.2, 0.32, 0.46, 0.56, 0.68];
      notes.forEach((n, i) => playTone(n, i === notes.length - 1 ? 0.45 : 0.13, 'triangle', 0.14, times[i]));
    },
    boop() {
      playTone(420, 0.06, 'sine', 0.1, 0);
      playTone(620, 0.09, 'sine', 0.09, 0.05);
    },
    hurt() {
      playTone(220, 0.09, 'sawtooth', 0.09, 0);
      playTone(165, 0.14, 'sawtooth', 0.09, 0.08);
    },
    victory() {
      const melody = [523, 659, 784, 1046, 784, 1046, 1174, 1318, 1568];
      melody.forEach((n, i) => playTone(n, i === melody.length - 1 ? 0.6 : 0.14, 'triangle', 0.13, i * 0.11));
    }
  };

  // Sintetitzador de veu en català (DUA)
  let currentBtn = null;

  function pickCatalanVoice() {
    if (!('speechSynthesis' in window)) return null;
    const voices = window.speechSynthesis.getVoices() || [];
    return (
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ca')) ||
      voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('es')) ||
      voices[0] ||
      null
    );
  }

  function stopSpeech() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    speechActive = false;
    updateMusicGain();
    if (currentBtn) {
      currentBtn.classList.remove('speaking');
      currentBtn = null;
    }
  }

  function speak(text, triggerBtn) {
    if (!('speechSynthesis' in window) || !text) return;
    if (currentBtn && currentBtn === triggerBtn && window.speechSynthesis.speaking) {
      stopSpeech();
      return;
    }
    stopSpeech();
    const utter = new SpeechSynthesisUtterance(text);
    const voice = pickCatalanVoice();
    if (voice) utter.voice = voice;
    utter.lang = (voice && voice.lang) ? voice.lang : 'ca-ES';
    const settings = window.JocNadal.DUA ? window.JocNadal.DUA.getSettings() : { slowSpeech: false };
    utter.rate = settings.slowSpeech ? 0.8 : 0.98;
    utter.pitch = 1.02;

    speechActive = true;
    updateMusicGain();
    if (triggerBtn) {
      currentBtn = triggerBtn;
      triggerBtn.classList.add('speaking');
    }
    const done = () => {
      speechActive = false;
      updateMusicGain();
      if (currentBtn) currentBtn.classList.remove('speaking');
      currentBtn = null;
    };
    utter.onend = done;
    utter.onerror = done;
    window.speechSynthesis.speak(utter);
  }

  if ('speechSynthesis' in window && window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = pickCatalanVoice;
  }

  function setMuted(val) {
    muted = !!val;
    if (muted) stopSpeech();
    updateMusicGain();
    const icon = document.getElementById('audio-icon');
    if (icon) icon.textContent = muted ? '🔇' : '🔊';
    refreshMusicIcon();
  }

  function toggleMute() {
    setMuted(!muted);
    return muted;
  }

  function isMuted() {
    return muted;
  }

  window.JocNadal.Audio = {
    SFX,
    speak,
    stopSpeech,
    startMusic,
    stopMusic,
    toggleMusic,
    setMuted,
    toggleMute,
    isMuted
  };
})();
