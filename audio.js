const SFX_KEY = 'agentLeagueSfx';
const BGM_KEY = 'agentLeagueBgm';

const midiToFreq = (n) => 440 * 2 ** ((n - 69) / 12);

const readBool = (key, fallback) => {
  try {
    if (typeof localStorage === 'undefined') return fallback;
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return raw !== '0' && raw !== 'false';
  } catch {
    return fallback;
  }
};

const writeBool = (key, value) => {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value ? 'true' : 'false');
    }
  } catch {
    // Ignore storage errors (private browsing / restricted storage).
  }
};

// 64-step (4-bar) chiptune patterns (MIDI note numbers, 0 = rest)
const LOBBY_SONG = {
  bpm: 118,
  lead: [
    76, 0, 79, 0, 84, 0, 79, 76, 74, 0, 76, 0, 72, 0, 0, 0,
    81, 0, 79, 0, 76, 0, 72, 74, 76, 0, 74, 0, 72, 0, 0, 0,
    77, 0, 81, 0, 84, 0, 81, 79, 77, 0, 76, 0, 74, 0, 72, 0,
    74, 0, 79, 0, 83, 0, 79, 74, 76, 0, 74, 72, 74, 0, 79, 0,
  ],
  bass: [
    48, 0, 0, 48, 55, 0, 48, 0, 52, 0, 0, 52, 55, 0, 52, 0,
    45, 0, 0, 45, 52, 0, 45, 0, 48, 0, 0, 48, 52, 0, 48, 0,
    53, 0, 0, 53, 57, 0, 53, 0, 53, 0, 0, 53, 57, 0, 55, 0,
    43, 0, 0, 43, 50, 0, 43, 0, 43, 0, 47, 0, 50, 0, 55, 0,
  ],
  hat: [0, 0, 1, 0, 2, 0, 1, 0, 0, 0, 1, 0, 2, 0, 1, 0],
};

const BATTLE_SONG = {
  bpm: 148,
  lead: [
    74, 0, 77, 81, 0, 77, 74, 0, 77, 0, 81, 0, 86, 0, 81, 0,
    82, 0, 81, 77, 0, 74, 77, 0, 82, 0, 81, 79, 77, 0, 74, 0,
    79, 0, 76, 72, 0, 76, 79, 0, 84, 0, 83, 81, 79, 0, 76, 0,
    81, 0, 79, 76, 73, 0, 76, 79, 81, 0, 85, 0, 81, 79, 76, 73,
  ],
  bass: [
    50, 50, 62, 50, 50, 50, 62, 50, 50, 50, 62, 50, 53, 0, 57, 0,
    46, 46, 58, 46, 46, 46, 58, 46, 46, 46, 58, 46, 50, 0, 53, 0,
    48, 48, 60, 48, 48, 48, 60, 48, 48, 48, 60, 48, 52, 0, 55, 0,
    45, 45, 57, 45, 45, 45, 57, 45, 45, 0, 49, 0, 52, 0, 57, 0,
  ],
  hat: [1, 0, 1, 0, 2, 0, 1, 0, 1, 0, 1, 0, 2, 0, 1, 1],
};

export function createAudio() {
  let master, volume = 0.2;
  let ctx = null;
  let sfxBus = null;
  let bgmBus = null;
  let noiseBuf = null;

  let sfxEnabled = readBool(SFX_KEY, true);
  let bgmEnabled = readBool(BGM_KEY, false);
  let battleMode = false;

  let seqTimer = null;
  let seqStep = 0;
  let nextNoteTime = 0;
  let unlockBound = false;

  function ensureContext() {
    try {
      if (typeof window === 'undefined') return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();

        master = ctx.createGain();
        master.gain.value = 0.9 * volume;
        master.connect(ctx.destination);

        sfxBus = ctx.createGain();
        sfxBus.gain.value = 1;
        sfxBus.connect(master);

        bgmBus = ctx.createGain();
        bgmBus.gain.value = 0.06;
        bgmBus.connect(master);
      }
      if (ctx.state === 'suspended' && typeof ctx.resume === 'function') {
        ctx.resume().catch(() => {});
      }
      return ctx;
    } catch {
      return null;
    }
  }

  function getNoiseBuffer(ac) {
    if (noiseBuf && noiseBuf.sampleRate === ac.sampleRate) return noiseBuf;
    const length = Math.floor(ac.sampleRate * 1.0);
    const buffer = ac.createBuffer(1, length, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuf = buffer;
    return buffer;
  }

  function bindUnlockOnce() {
    if (unlockBound || typeof window === 'undefined') return;
    unlockBound = true;
    const onGesture = () => {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
      const ac = ensureContext();
      if (ac && bgmEnabled && !seqTimer) {
        beginSequencer();
      }
    };
    window.addEventListener('pointerdown', onGesture, { passive: true });
    window.addEventListener('keydown', onGesture, { passive: true });
  }

  // --- Synthesis primitives ---

  function tone(ac, start, opts, bus = sfxBus) {
    const {
      type = 'square',
      freq = 440,
      endFreq = null,
      dur = 0.1,
      gain = 0.16,
      attack = 0.004,
      detune = 0,
      filterFreq = null,
      filterEnd = null,
      filterType = 'lowpass',
      q = 1,
      lfoRate = 0,
      lfoDepth = 0,
    } = opts;

    const t0 = Math.max(ac.currentTime, start);
    const t1 = t0 + Math.max(0.015, dur);

    const osc = ac.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (detune) osc.detune.setValueAtTime(detune, t0);
    if (endFreq !== null && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t1);
    }

    let lfo = null;
    if (lfoRate > 0 && lfoDepth > 0) {
      lfo = ac.createOscillator();
      const lfoGain = ac.createGain();
      lfo.frequency.setValueAtTime(lfoRate, t0);
      lfoGain.gain.setValueAtTime(lfoDepth, t0);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      lfo.start(t0);
      lfo.stop(t1 + 0.02);
    }

    const env = ac.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + Math.min(attack, dur * 0.4));
    env.gain.exponentialRampToValueAtTime(0.0001, t1);

    let last = osc;
    if (filterFreq !== null) {
      const flt = ac.createBiquadFilter();
      flt.type = filterType;
      flt.Q.setValueAtTime(q, t0);
      flt.frequency.setValueAtTime(Math.max(40, filterFreq), t0);
      if (filterEnd !== null) {
        flt.frequency.exponentialRampToValueAtTime(Math.max(40, filterEnd), t1);
      }
      last.connect(flt);
      last = flt;
    }

    last.connect(env);
    env.connect(bus);

    osc.start(t0);
    osc.stop(t1 + 0.02);
  }

  function noise(ac, start, opts, bus = sfxBus) {
    const {
      dur = 0.1,
      gain = 0.14,
      attack = 0.003,
      filterType = 'bandpass',
      freq = 1200,
      endFreq = null,
      q = 1.2,
    } = opts;

    const t0 = Math.max(ac.currentTime, start);
    const t1 = t0 + Math.max(0.012, dur);

    const src = ac.createBufferSource();
    src.buffer = getNoiseBuffer(ac);
    src.loop = true;

    const flt = ac.createBiquadFilter();
    flt.type = filterType;
    flt.Q.setValueAtTime(q, t0);
    flt.frequency.setValueAtTime(Math.max(40, freq), t0);
    if (endFreq !== null) {
      flt.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t1);
    }

    const env = ac.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(Math.max(0.0002, gain), t0 + Math.min(attack, dur * 0.35));
    env.gain.exponentialRampToValueAtTime(0.0001, t1);

    src.connect(flt);
    flt.connect(env);
    env.connect(bus);

    src.start(t0, Math.random() * 0.5);
    src.stop(t1 + 0.02);
  }

  function arp(ac, start, freqs, opts = {}) {
    const { step = 0.055, dur = 0.09, type = 'square', gain = 0.14, filterFreq = null } = opts;
    freqs.forEach((f, i) => {
      if (!f) return;
      tone(ac, start + i * step, { type, freq: f, dur, gain, filterFreq });
    });
  }

  function runSfx(fn) {
    if (!sfxEnabled) return;
    try {
      const ac = ensureContext();
      if (!ac) return;
      fn(ac, ac.currentTime);
    } catch {
      // Never throw on audio errors.
    }
  }

  // --- BGM Sequencer ---

  function scheduleBgmStep(ac, step, t, song) {
    const stepDur = 60 / song.bpm / 4;
    const idx = step % song.lead.length;
    const leadNote = song.lead[idx];
    const bassNote = song.bass[idx];
    const perc = song.hat[step % song.hat.length];

    if (leadNote) {
      tone(
        ac,
        t,
        {
          type: 'square',
          freq: midiToFreq(leadNote),
          dur: stepDur * (battleMode ? 1.35 : 1.7),
          gain: battleMode ? 0.55 : 0.45,
          attack: 0.006,
          filterFreq: battleMode ? 3200 : 2200,
        },
        bgmBus
      );
    }

    if (bassNote) {
      tone(
        ac,
        t,
        {
          type: 'triangle',
          freq: midiToFreq(bassNote),
          dur: stepDur * (battleMode ? 1.15 : 1.85),
          gain: battleMode ? 0.85 : 0.75,
          attack: 0.005,
        },
        bgmBus
      );
    }

    if (perc === 1) {
      noise(
        ac,
        t,
        {
          dur: battleMode ? 0.028 : 0.024,
          gain: battleMode ? 0.28 : 0.18,
          filterType: 'highpass',
          freq: battleMode ? 6500 : 7200,
          q: 0.8,
        },
        bgmBus
      );
    } else if (perc === 2) {
      noise(
        ac,
        t,
        {
          dur: battleMode ? 0.065 : 0.045,
          gain: battleMode ? 0.42 : 0.22,
          filterType: 'bandpass',
          freq: battleMode ? 2400 : 3200,
          endFreq: 900,
          q: 1.1,
        },
        bgmBus
      );
    }
  }

  function sequencerTick() {
    if (!bgmEnabled || !ctx || ctx.state !== 'running') return;
    try {
      const song = battleMode ? BATTLE_SONG : LOBBY_SONG;
      const stepDur = 60 / song.bpm / 4;
      const now = ctx.currentTime;

      // Guard against browser tab backgrounding catch-up bursts.
      if (nextNoteTime < now - 0.15) {
        nextNoteTime = now + 0.04;
      }

      while (nextNoteTime < now + 0.12) {
        scheduleBgmStep(ctx, seqStep, nextNoteTime, song);
        nextNoteTime += stepDur;
        seqStep = (seqStep + 1) % song.lead.length;
      }
    } catch {
      // Keep scheduler resilient.
    }
  }

  function beginSequencer() {
    if (seqTimer) return;
    const ac = ensureContext();
    if (!ac) return;
    if (bgmBus) {
      try {
        bgmBus.gain.cancelScheduledValues(ac.currentTime);
        bgmBus.gain.setValueAtTime(0.06, ac.currentTime);
      } catch {
        // ignore
      }
    }
    seqStep = 0;
    nextNoteTime = ac.currentTime + 0.05;
    seqTimer = setInterval(sequencerTick, 25);
  }

  function haltSequencer() {
    if (seqTimer) {
      clearInterval(seqTimer);
      seqTimer = null;
    }
    if (ctx && bgmBus) {
      try {
        const now = ctx.currentTime;
        bgmBus.gain.cancelScheduledValues(now);
        bgmBus.gain.setTargetAtTime(0.0001, now, 0.03);
      } catch {
        // ignore
      }
    }
  }

  if (bgmEnabled) {
    bindUnlockOnce();
  }

  // --- Elemental Attacks ---

  function playAttack(ac, t, type, moveIndex) {
    const heavy = moveIndex === 1;
    const boost = heavy ? 1.25 : 1;
    const k = String(type || '').trim().toLowerCase();

    switch (k) {
      case 'fire': {
        // Crackle + fiery sweep
        noise(ac, t, {
          dur: heavy ? 0.34 : 0.22,
          gain: 0.18 * boost,
          filterType: 'bandpass',
          freq: heavy ? 900 : 1200,
          endFreq: 2800,
          q: 1.4,
        });
        tone(ac, t, {
          type: 'sawtooth',
          freq: heavy ? 190 : 240,
          endFreq: heavy ? 460 : 520,
          dur: heavy ? 0.16 : 0.11,
          gain: 0.14 * boost,
          filterFreq: 1600,
          filterEnd: 420,
        });
        tone(ac, t + (heavy ? 0.1 : 0.07), {
          type: 'sawtooth',
          freq: heavy ? 340 : 420,
          endFreq: 110,
          dur: heavy ? 0.24 : 0.15,
          gain: 0.13 * boost,
          filterFreq: 1400,
          filterEnd: 300,
        });
        // Ember crackles
        const sparks = heavy ? 4 : 2;
        for (let i = 0; i < sparks; i++) {
          noise(ac, t + 0.04 + i * 0.055, {
            dur: 0.03,
            gain: 0.14,
            filterType: 'highpass',
            freq: 2600 + i * 450,
            q: 2,
          });
        }
        if (heavy) {
          tone(ac, t + 0.02, { type: 'triangle', freq: 110, endFreq: 52, dur: 0.26, gain: 0.22 });
        }
        break;
      }

      case 'water': {
        // Bubbly filter sweep + splash swoosh
        const bubbles = heavy ? [320, 440, 560, 700] : [380, 520, 680];
        bubbles.forEach((f, i) => {
          tone(ac, t + i * 0.045, {
            type: 'sine',
            freq: f,
            endFreq: f * 1.95,
            dur: 0.075,
            gain: 0.16 * boost,
          });
        });
        noise(ac, t + 0.02, {
          dur: heavy ? 0.34 : 0.22,
          gain: 0.14 * boost,
          filterType: 'bandpass',
          freq: 450,
          endFreq: heavy ? 1900 : 1400,
          q: 3.2,
        });
        if (heavy) {
          tone(ac, t + 0.08, {
            type: 'triangle',
            freq: 180,
            endFreq: 72,
            dur: 0.24,
            gain: 0.2,
          });
        }
        break;
      }

      case 'leaf': {
        // Swish + crisp whip snap
        noise(ac, t, {
          dur: heavy ? 0.22 : 0.16,
          gain: 0.16 * boost,
          filterType: 'bandpass',
          freq: 1000,
          endFreq: 3400,
          q: 2.2,
        });
        tone(ac, t + 0.09, {
          type: 'square',
          freq: heavy ? 860 : 740,
          endFreq: 190,
          dur: 0.07,
          gain: 0.16 * boost,
          filterFreq: 2600,
        });
        arp(ac, t + 0.05, heavy ? [587, 740, 880, 1175] : [587, 740, 880], {
          step: 0.032,
          dur: 0.07,
          type: 'triangle',
          gain: 0.12 * boost,
        });
        if (heavy) {
          tone(ac, t + 0.17, {
            type: 'square',
            freq: 980,
            endFreq: 210,
            dur: 0.08,
            gain: 0.18,
            filterFreq: 2800,
          });
        }
        break;
      }

      case 'volt': {
        // Rapid arpeggiated square zap + static crackle
        const zaps = heavy
          ? [1318, 988, 1760, 1175, 2093, 1397, 2349, 1568]
          : [1318, 988, 1760, 1175, 2093];
        arp(ac, t, zaps, {
          step: 0.026,
          dur: 0.045,
          type: 'square',
          gain: 0.14 * boost,
        });
        noise(ac, t, {
          dur: heavy ? 0.24 : 0.15,
          gain: 0.13 * boost,
          filterType: 'highpass',
          freq: 3800,
          q: 1.5,
        });
        if (heavy) {
          tone(ac, t + 0.03, {
            type: 'sawtooth',
            freq: 165,
            endFreq: 75,
            dur: 0.22,
            gain: 0.16,
            filterFreq: 900,
          });
        }
        break;
      }

      case 'spirit': {
        // Eerie vibrato sine/triangle wobble
        const dur = heavy ? 0.42 : 0.28;
        tone(ac, t, {
          type: 'sine',
          freq: 622,
          endFreq: 415,
          dur,
          gain: 0.18 * boost,
          attack: 0.02,
          lfoRate: 15,
          lfoDepth: heavy ? 46 : 32,
        });
        tone(ac, t + 0.03, {
          type: 'triangle',
          freq: 466,
          endFreq: 554,
          dur: dur * 0.9,
          gain: 0.13 * boost,
          attack: 0.025,
          lfoRate: 13,
          lfoDepth: 28,
        });
        if (heavy) {
          tone(ac, t + 0.06, {
            type: 'sine',
            freq: 932,
            endFreq: 622,
            dur: 0.34,
            gain: 0.11,
            attack: 0.03,
            lfoRate: 18,
            lfoDepth: 55,
          });
        }
        break;
      }

      case 'earth': {
        // Low sub-bass rumble + gritty noise crunch
        tone(ac, t, {
          type: 'triangle',
          freq: heavy ? 125 : 145,
          endFreq: heavy ? 34 : 46,
          dur: heavy ? 0.36 : 0.24,
          gain: 0.26 * boost,
        });
        tone(ac, t, {
          type: 'sawtooth',
          freq: heavy ? 92 : 110,
          endFreq: 38,
          dur: heavy ? 0.3 : 0.19,
          gain: 0.14 * boost,
          filterFreq: 380,
          filterEnd: 110,
        });
        noise(ac, t + 0.02, {
          dur: heavy ? 0.32 : 0.2,
          gain: 0.2 * boost,
          filterType: 'lowpass',
          freq: heavy ? 750 : 620,
          endFreq: 140,
          q: 1.8,
        });
        if (heavy) {
          tone(ac, t + 0.14, { type: 'triangle', freq: 98, endFreq: 32, dur: 0.24, gain: 0.25 });
        }
        break;
      }

      case 'ice': {
        // High crystalline bell shimmer
        const notes = heavy ? [1568, 2093, 2637, 3136, 3520] : [1760, 2349, 3136];
        notes.forEach((f, i) => {
          const st = t + i * 0.038;
          tone(ac, st, {
            type: 'triangle',
            freq: f,
            dur: heavy ? 0.26 : 0.19,
            gain: 0.13 * boost,
            attack: 0.003,
          });
          tone(ac, st, {
            type: 'sine',
            freq: f * 1.498,
            dur: heavy ? 0.2 : 0.14,
            gain: 0.07 * boost,
            detune: 7,
          });
        });
        noise(ac, t, {
          dur: heavy ? 0.28 : 0.18,
          gain: 0.09 * boost,
          filterType: 'highpass',
          freq: 4800,
          q: 1.2,
        });
        break;
      }

      case 'rose': {
        // Bright harp arpeggio + crisp thorn slash
        const harp = heavy
          ? [659, 831, 988, 1245, 1318, 1661, 1976]
          : [659, 831, 988, 1318];
        arp(ac, t, harp, {
          step: 0.03,
          dur: 0.16,
          type: 'triangle',
          gain: 0.15 * boost,
        });
        arp(ac, t + 0.01, harp.slice(0, 4), {
          step: 0.03,
          dur: 0.08,
          type: 'square',
          gain: 0.06 * boost,
          filterFreq: 2800,
        });
        const slashAt = t + (heavy ? 0.16 : 0.1);
        noise(ac, slashAt, {
          dur: 0.1,
          gain: 0.16 * boost,
          filterType: 'bandpass',
          freq: 3600,
          endFreq: 1100,
          q: 2.5,
        });
        tone(ac, slashAt, {
          type: 'square',
          freq: 1480,
          endFreq: 420,
          dur: 0.07,
          gain: 0.12 * boost,
        });
        break;
      }

      default: {
        tone(ac, t, {
          type: 'square',
          freq: heavy ? 520 : 640,
          endFreq: 180,
          dur: heavy ? 0.22 : 0.14,
          gain: 0.16 * boost,
        });
        noise(ac, t, { dur: 0.1, gain: 0.12 * boost, freq: 1800, endFreq: 600 });
        break;
      }
    }
  }

  // --- Public Controller ---

  const controller = {
    set volume(value) {
      volume = Math.max(0, Math.min(1, value));
      if (master) master.gain.setTargetAtTime(0.9 * volume, ctx.currentTime, 0.009);
    },
    get enabled() {
      return sfxEnabled;
    },
    set enabled(val) {
      sfxEnabled = Boolean(val);
      writeBool(SFX_KEY, sfxEnabled);
    },

    get musicOn() {
      return bgmEnabled;
    },
    set musicOn(val) {
      const next = Boolean(val);
      bgmEnabled = next;
      writeBool(BGM_KEY, next);
      if (next) {
        beginSequencer();
        bindUnlockOnce();
      } else {
        haltSequencer();
      }
    },

    toggleSound() {
      this.enabled = !sfxEnabled;
      if (sfxEnabled) this.click();
      return sfxEnabled;
    },

    toggleMusic() {
      if (bgmEnabled) {
        this.stopMusic();
      } else {
        this.startMusic();
      }
      return bgmEnabled;
    },

    startMusic() {
      bgmEnabled = true;
      writeBool(BGM_KEY, true);
      beginSequencer();
      bindUnlockOnce();
    },

    stopMusic() {
      bgmEnabled = false;
      writeBool(BGM_KEY, false);
      haltSequencer();
    },

    setBattleMode(inBattle) {
      const next = Boolean(inBattle);
      if (next === battleMode) return;
      battleMode = next;
      seqStep = 0;
      if (ctx) {
        nextNoteTime = ctx.currentTime + 0.05;
      }
    },

    // --- SFX ---

    click() {
      runSfx((ac, t) => {
        tone(ac, t, { type: 'square', freq: 880, endFreq: 1320, dur: 0.045, gain: 0.12 });
      });
    },

    select() {
      runSfx((ac, t) => {
        tone(ac, t, { type: 'square', freq: 1046.5, dur: 0.065, gain: 0.13, filterFreq: 3200 });
        tone(ac, t + 0.055, { type: 'square', freq: 1318.5, dur: 0.11, gain: 0.14, filterFreq: 3600 });
        tone(ac, t + 0.055, { type: 'triangle', freq: 2637, dur: 0.09, gain: 0.06 });
      });
    },

    lock() {
      runSfx((ac, t) => {
        tone(ac, t, {
          type: 'triangle',
          freq: 195,
          endFreq: 92,
          dur: 0.11,
          gain: 0.18,
          filterFreq: 600,
        });
        noise(ac, t, { dur: 0.04, gain: 0.08, filterType: 'lowpass', freq: 420 });
      });
    },

    attack(type, moveIndex = 0) {
      runSfx((ac, t) => playAttack(ac, t, type, moveIndex));
    },

    guard() {
      runSfx((ac, t) => {
        // Metallic retro shield chime/clang
        tone(ac, t, { type: 'square', freq: 523.25, endFreq: 783.99, dur: 0.08, gain: 0.13, filterFreq: 2600 });
        tone(ac, t + 0.04, { type: 'triangle', freq: 1174.66, dur: 0.22, gain: 0.15 });
        tone(ac, t + 0.04, { type: 'square', freq: 1567.98, dur: 0.18, gain: 0.09, detune: 9, filterFreq: 3400 });
        noise(ac, t, { dur: 0.055, gain: 0.11, filterType: 'bandpass', freq: 2800, q: 3.5 });
      });
    },

    hit({ eff, crit } = {}) {
      runSfx((ac, t) => {
        if (eff === 'resist') {
          // Duller metallic clank
          tone(ac, t, { type: 'triangle', freq: 140, endFreq: 72, dur: 0.09, gain: 0.16, filterFreq: 550 });
          tone(ac, t, { type: 'square', freq: 310, endFreq: 240, dur: 0.08, gain: 0.11, filterFreq: 850 });
          tone(ac, t + 0.015, { type: 'square', freq: 430, endFreq: 350, dur: 0.07, gain: 0.08, filterFreq: 900 });
          noise(ac, t, { dur: 0.05, gain: 0.09, filterType: 'lowpass', freq: 700 });
        } else {
          // Punchy retro impact thud
          const big = eff === 'super' || crit;
          tone(ac, t, {
            type: 'triangle',
            freq: big ? 210 : 175,
            endFreq: big ? 38 : 48,
            dur: big ? 0.16 : 0.12,
            gain: big ? 0.28 : 0.22,
          });
          noise(ac, t, {
            dur: big ? 0.11 : 0.075,
            gain: big ? 0.2 : 0.15,
            filterType: 'bandpass',
            freq: big ? 1100 : 900,
            endFreq: 280,
            q: 1.1,
          });
        }

        if (eff === 'super') {
          // Rising super-effective sparkle sting
          arp(ac, t + 0.06, [659.25, 880, 1318.5], {
            step: 0.042,
            dur: 0.11,
            type: 'square',
            gain: 0.14,
            filterFreq: 3800,
          });
        }

        if (crit) {
          // High-energy critical sparkle burst
          arp(ac, t + (eff === 'super' ? 0.14 : 0.05), [1568, 1976, 2349, 2637], {
            step: 0.032,
            dur: 0.12,
            type: 'triangle',
            gain: 0.15,
          });
          tone(ac, t + 0.04, { type: 'square', freq: 1046.5, endFreq: 2093, dur: 0.09, gain: 0.11 });
        }
      });
    },

    unlock() {
      runSfx((ac, t) => {
        // Celebratory 4-note level-up arpeggio
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((f, i) => {
          const st = t + i * 0.085;
          const last = i === notes.length - 1;
          tone(ac, st, {
            type: 'square',
            freq: f,
            dur: last ? 0.34 : 0.1,
            gain: 0.15,
            filterFreq: 3400,
          });
          tone(ac, st, {
            type: 'triangle',
            freq: f * 0.5,
            dur: last ? 0.34 : 0.1,
            gain: 0.12,
          });
        });
        tone(ac, t + 0.255, { type: 'triangle', freq: 1318.5, dur: 0.32, gain: 0.09 });
      });
    },

    win() {
      runSfx((ac, t) => {
        // Classic 8-bit victory fanfare
        const melody = [
          [523.25, 0.0, 0.11],
          [659.25, 0.11, 0.11],
          [783.99, 0.22, 0.11],
          [1046.5, 0.33, 0.22],
          [783.99, 0.56, 0.11],
          [987.77, 0.67, 0.12],
          [1046.5, 0.8, 0.42],
        ];
        const bass = [
          [261.63, 0.0, 0.32],
          [261.63, 0.33, 0.22],
          [196.0, 0.56, 0.23],
          [261.63, 0.8, 0.42],
        ];
        melody.forEach(([f, off, dur]) => {
          tone(ac, t + off, { type: 'square', freq: f, dur, gain: 0.15, filterFreq: 3400 });
        });
        bass.forEach(([f, off, dur]) => {
          tone(ac, t + off, { type: 'triangle', freq: f, dur, gain: 0.16 });
        });
        // Final triumphant harmony sparkle
        tone(ac, t + 0.8, { type: 'square', freq: 1318.5, dur: 0.4, gain: 0.09, filterFreq: 3400 });
        noise(ac, t + 0.8, { dur: 0.18, gain: 0.07, filterType: 'highpass', freq: 5200 });
      });
    },

    lose() {
      runSfx((ac, t) => {
        // Short descending retro defeat riff
        const melody = [
          [392.0, 0.0, 0.17],
          [369.99, 0.18, 0.17],
          [349.23, 0.36, 0.17],
          [329.63, 0.54, 0.16],
          [261.63, 0.72, 0.38],
        ];
        melody.forEach(([f, off, dur], i) => {
          const last = i === melody.length - 1;
          tone(ac, t + off, {
            type: 'square',
            freq: f,
            endFreq: last ? f * 0.94 : f,
            dur,
            gain: 0.14,
            filterFreq: 1900,
            lfoRate: last ? 7 : 0,
            lfoDepth: last ? 6 : 0,
          });
          tone(ac, t + off, {
            type: 'triangle',
            freq: f * 0.5,
            dur,
            gain: 0.14,
          });
        });
      });
    },

    draw() {
      runSfx((ac, t) => {
        // Playful neutral retro cadence
        const melody = [
          [523.25, 0.0, 0.1],
          [587.33, 0.11, 0.1],
          [659.25, 0.22, 0.11],
          [587.33, 0.34, 0.1],
          [523.25, 0.46, 0.24],
        ];
        melody.forEach(([f, off, dur]) => {
          tone(ac, t + off, { type: 'square', freq: f, dur, gain: 0.13, filterFreq: 2800 });
        });
        tone(ac, t, { type: 'triangle', freq: 261.63, dur: 0.21, gain: 0.14 });
        tone(ac, t + 0.22, { type: 'triangle', freq: 293.66, dur: 0.22, gain: 0.14 });
        tone(ac, t + 0.46, { type: 'triangle', freq: 261.63, dur: 0.24, gain: 0.14 });
      });
    },
  };

  return controller;
}
