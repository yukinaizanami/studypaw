/* StudyPaws: 100% Free, Ad-Free, Offline Web Audio Lo-Fi Studio & Ambient Mixer (High-Volume Boosted) */

window.AudioEngine = (function () {
  let ctx = null;
  let masterGain = null;
  let limiter = null;
  let musicGain = null;
  let echoSend = null;
  let chimeGain = null;
  let isPlaying = false;
  let currentTrackIndex = 0;
  let stepTimer = null;
  let stepIdx = 0;
  let masterVolPct = 90; // 0..200% (100% = full, up to 200% = boosted)

  const ambientNodes = {};
  const ambientLevels = { rain: 0, vinyl: 0, fire: 0, cafe: 0, brown: 0 };

  const TRACKS = [
    {
      id: 'mc_sunrise',
      name: 'Blocky Sunrise',
      desc: 'Minecraft-inspired felt piano • Warm morning pad',
      emoji: '🧱',
      category: 'minecraft',
      bpm: 64,
      chords: [
        [261.63, 329.63, 392.00, 493.88], // Cmaj7
        [293.66, 349.23, 440.00, 523.25], // Dm7
        [220.00, 261.63, 329.63, 392.00], // Am7
        [174.61, 220.00, 261.63, 329.63], // Fmaj7
      ],
      melody: [659.25, 0, 523.25, 0, 587.33, 0, 493.88, 0],
      bass: [130.81, 146.83, 110.00, 87.31],
      drums: false,
      echo: 0.34,
      style: 'mc_piano'
    },
    {
      id: 'mc_overworld',
      name: 'Overworld Rain Keys',
      desc: 'Soft blocky keys • Gentle nostalgic melody',
      emoji: '🌧️',
      category: 'minecraft',
      bpm: 68,
      chords: [
        [220.00, 261.63, 329.63, 392.00], // Am7
        [174.61, 220.00, 261.63, 329.63], // Fmaj7
        [261.63, 329.63, 392.00, 493.88], // Cmaj7
        [196.00, 246.94, 293.66, 392.00], // Gadd9
      ],
      melody: [0, 523.25, 659.25, 0, 587.33, 0, 493.88, 392.00],
      bass: [110.00, 87.31, 130.81, 98.00],
      drums: false,
      echo: 0.38,
      style: 'mc_piano'
    },
    {
      id: 'mc_lantern',
      name: 'Lantern Cabin Lo-Fi',
      desc: 'Cozy craft-house boom-bap • Warm Rhodes chords',
      emoji: '🏮',
      category: 'minecraft',
      bpm: 72,
      chords: [
        [293.66, 349.23, 440.00, 523.25], // Dm7
        [220.00, 261.63, 329.63, 392.00], // Am7
        [174.61, 220.00, 261.63, 329.63], // Fmaj7
        [261.63, 329.63, 392.00, 493.88], // Cmaj7
      ],
      melody: [523.25, 0, 440.00, 587.33, 0, 659.25, 0, 523.25],
      bass: [146.83, 110.00, 87.31, 130.81],
      drums: true,
      echo: 0.28,
      style: 'mc_lofi'
    },
    {
      id: 'mc_biomes',
      name: 'Starlit Biomes',
      desc: 'Dreamy celesta arps • Night meadow ambience',
      emoji: '✨',
      category: 'minecraft',
      bpm: 58,
      chords: [
        [246.94, 293.66, 369.99, 440.00], // Bm7
        [196.00, 246.94, 293.66, 369.99], // Gmaj7
        [293.66, 369.99, 440.00, 554.37], // Dmaj7
        [220.00, 277.18, 329.63, 440.00], // Aadd9
      ],
      melody: [739.99, 0, 587.33, 0, 659.25, 0, 493.88, 0],
      bass: [123.47, 98.00, 146.83, 110.00],
      drums: false,
      echo: 0.44,
      style: 'bell'
    },
    {
      id: 'mc_caves',
      name: 'Deep Caves Drift',
      desc: 'Echoing cavern piano • Calm atmospheric pad',
      emoji: '🪨',
      category: 'minecraft',
      bpm: 52,
      chords: [
        [164.81, 246.94, 329.63, 392.00], // Em7
        [174.61, 220.00, 261.63, 329.63], // Fmaj7
        [196.00, 246.94, 293.66, 349.23], // G7
        [130.81, 196.00, 261.63, 329.63], // Cmaj
      ],
      melody: [493.88, 0, 0, 523.25, 0, 392.00, 0, 0],
      bass: [82.41, 87.31, 98.00, 65.41],
      drums: false,
      echo: 0.52,
      style: 'mc_cave'
    },
    {
      id: 'midnight',
      name: 'Midnight Lo-Fi Beat',
      desc: 'Warm Rhodes 7th chords • Soft boom-bap',
      emoji: '🌙',
      bpm: 74,
      chords: [
        [261.63, 329.63, 392.00, 493.88], // Cmaj7
        [220.00, 261.63, 329.63, 392.00], // Am7
        [174.61, 220.00, 261.63, 329.63], // Fmaj7
        [196.00, 246.94, 293.66, 349.23], // G7
      ],
      bass: [130.81, 110.00, 87.31, 98.00],
      drums: true,
      echo: 0.18,
      style: 'rhodes'
    },
    {
      id: 'rainy',
      name: 'Rainy Cafe Keys',
      desc: 'Mellow electric piano arpeggios',
      emoji: '☕',
      bpm: 66,
      chords: [
        [293.66, 349.23, 440.00, 523.25], // Dm7
        [196.00, 246.94, 293.66, 349.23], // G7
        [261.63, 329.63, 392.00, 493.88], // Cmaj7
        [220.00, 261.63, 329.63, 392.00], // Am7
      ],
      bass: [146.83, 98.00, 130.81, 110.00],
      drums: false,
      style: 'arp'
    },
    {
      id: 'sakura',
      name: 'Sakura Drift',
      desc: 'Dreamy pentatonic bells & warm pad',
      emoji: '🌸',
      bpm: 62,
      chords: [
        [246.94, 293.66, 369.99, 440.00], // Bm7
        [196.00, 246.94, 293.66, 369.99], // Gmaj7
        [220.00, 277.18, 329.63, 392.00], // A7
        [293.66, 369.99, 440.00, 554.37], // Dmaj7
      ],
      bass: [123.47, 98.00, 110.00, 146.83],
      drums: false,
      style: 'bell'
    },
    {
      id: 'drone',
      name: 'Deep Focus Ambient',
      desc: 'Ultra-calm harmonic pad for reading',
      emoji: '🎧',
      bpm: 48,
      chords: [
        [196.00, 293.66, 392.00, 440.00],
        [174.61, 261.63, 349.23, 392.00],
        [220.00, 329.63, 392.00, 493.88],
        [164.81, 246.94, 329.63, 392.00],
      ],
      bass: [98.00, 87.31, 110.00, 82.41],
      drums: false,
      style: 'pad'
    }
  ];

  const AMBIENT_DEFS = [
    { id: 'rain', name: 'Soft Rain', emoji: '🌧️' },
    { id: 'vinyl', name: 'Vinyl Crackle', emoji: '📀' },
    { id: 'fire', name: 'Cozy Fire', emoji: '🔥' },
    { id: 'cafe', name: 'Breeze / Cafe', emoji: '🍃' },
    { id: 'brown', name: 'Brown Noise', emoji: '🌊' },
  ];

  // Convert 0..200% slider into boosted gain with smooth curve
  function calcMasterGain(pct) {
    const clamped = Math.max(0, Math.min(200, Number(pct) || 0));
    return (clamped / 100) * 1.85;
  }

  function applyAmbientLevel(id, pct) {
    if (!ctx || !masterGain) return;
    if (pct > 0 || ambientNodes[id]) {
      const node = setupAmbientNode(id);
      const mult = id === 'brown' ? 0.58 : id === 'vinyl' ? 0.65 : id === 'rain' ? 0.56 : 0.50;
      node.gain.gain.setTargetAtTime((pct / 100) * mult, ctx.currentTime, 0.06);
    }
  }

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();

      // Soft limiter / compressor so boosted volume stays loud, warm & distortion-free
      limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -8;
      limiter.knee.value = 14;
      limiter.ratio.value = 8;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.14;
      limiter.connect(ctx.destination);

      masterGain = ctx.createGain();
      masterGain.gain.value = calcMasterGain(masterVolPct);
      masterGain.connect(limiter);

      musicGain = ctx.createGain();
      musicGain.gain.value = 1.05;
      musicGain.connect(masterGain);

      // Gentle dreamy delay echo bus for nostalgic Minecraft piano/bell atmosphere
      const delayNode = ctx.createDelay(1.0);
      delayNode.delayTime.value = 0.34;
      const delayFlt = ctx.createBiquadFilter();
      delayFlt.type = 'lowpass';
      delayFlt.frequency.value = 1650;
      const feedback = ctx.createGain();
      feedback.gain.value = 0.36;
      echoSend = ctx.createGain();
      echoSend.gain.value = 0.32;
      echoSend.connect(delayNode);
      delayNode.connect(delayFlt);
      delayFlt.connect(feedback);
      feedback.connect(delayNode);
      delayFlt.connect(musicGain);

      chimeGain = ctx.createGain();
      chimeGain.gain.value = Math.max(0.8, calcMasterGain(masterVolPct) * 0.85);
      chimeGain.connect(limiter);

      // Restore any persisted ambient levels immediately when context initializes
      Object.keys(ambientLevels).forEach(id => {
        if (ambientLevels[id] > 0) applyAmbientLevel(id, ambientLevels[id]);
      });
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  // Unlock / resume Web Audio cleanly on iOS Safari & mobile touch gestures
  const unlockAudioOnGesture = () => {
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('touchstart', unlockAudioOnGesture, { passive: true });
    document.addEventListener('pointerdown', unlockAudioOnGesture, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) unlockAudioOnGesture();
    });
  }

  function createNoiseBuffer(type) {
    const sampleRate = ctx.sampleRate;
    const len = sampleRate * 3;
    const buf = ctx.createBuffer(1, len, sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      if (type === 'brown') {
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 4.2;
      } else if (type === 'vinyl') {
        const crackle = Math.random() > 0.9978 ? (Math.random() * 1.6 - 0.8) : 0;
        data[i] = white * 0.045 + crackle;
      } else {
        data[i] = white * 0.72;
      }
    }
    return buf;
  }

  function setupAmbientNode(id) {
    if (ambientNodes[id]) return ambientNodes[id];
    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(id === 'brown' ? 'brown' : id === 'vinyl' ? 'vinyl' : 'white');
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    if (id === 'rain') { filter.type = 'bandpass'; filter.frequency.value = 1150; filter.Q.value = 0.45; }
    else if (id === 'vinyl') { filter.type = 'highpass'; filter.frequency.value = 650; }
    else if (id === 'fire') { filter.type = 'lowpass'; filter.frequency.value = 500; }
    else if (id === 'cafe') { filter.type = 'bandpass'; filter.frequency.value = 540; filter.Q.value = 0.6; }
    else { filter.type = 'lowpass'; filter.frequency.value = 340; }

    const gain = ctx.createGain();
    gain.gain.value = 0;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(masterGain);
    src.start();
    ambientNodes[id] = { src, filter, gain };
    return ambientNodes[id];
  }

  function playNote(freq, dur, gainPeak, type, cutoff, detune, useEcho) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = type || 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    if (detune) osc.detune.setValueAtTime(detune, now);
    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(cutoff || 1150, now);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainPeak, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(musicGain);
    if (useEcho && echoSend) g.connect(echoSend);
    osc.start(now);
    osc.stop(now + dur + 0.06);
  }

  function playKick() {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(128, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    g.gain.setValueAtTime(0.55, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.23);
    osc.connect(g);
    g.connect(musicGain);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  function playSoftHat(vol) {
    const now = ctx.currentTime;
    const len = Math.floor(ctx.sampleRate * 0.045);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'highpass';
    flt.frequency.value = 5000;
    const g = ctx.createGain();
    g.gain.value = vol;
    src.connect(flt); flt.connect(g); g.connect(musicGain);
    src.start(now);
  }

  function tickMusic() {
    if (!isPlaying) return;
    const tr = TRACKS[currentTrackIndex];
    const barIdx = Math.floor(stepIdx / 8) % tr.chords.length;
    const beatInBar = stepIdx % 8;
    const chord = tr.chords[barIdx];
    const bassFreq = tr.bass[barIdx];
    const stepMs = (60 / tr.bpm) * 500;
    const stepSec = stepMs / 1000;

    if (echoSend && ctx) {
      echoSend.gain.setTargetAtTime(typeof tr.echo === 'number' ? tr.echo : 0.2, ctx.currentTime, 0.12);
    }

    if (beatInBar === 0) {
      // Punchier warm chord stab / pad
      chord.forEach((f, i) => {
        const isSoft = tr.style === 'pad' || tr.style === 'mc_cave';
        const wave = isSoft ? 'sine' : 'triangle';
        const dur = isSoft ? stepSec * 9.2 : stepSec * 7.6;
        const cut = tr.style === 'rhodes' || tr.style === 'mc_lofi' ? 1150 : tr.style === 'mc_cave' ? 760 : 980;
        playNote(f, dur, isSoft ? 0.105 : 0.115, wave, cut, (i - 1.5) * 4.5, tr.style === 'mc_piano' || tr.style === 'mc_cave');
      });
      // Fuller sub bass
      playNote(bassFreq, stepSec * 6.8, 0.28, 'sine', 280, 0, false);
    }

    // Minecraft-inspired sparse nostalgic melody notes
    if (tr.melody && tr.melody[beatInBar]) {
      const mf = tr.melody[beatInBar];
      const isCave = tr.style === 'mc_cave';
      playNote(
        mf,
        stepSec * (isCave ? 4.8 : 3.4),
        isCave ? 0.095 : 0.11,
        tr.style === 'bell' ? 'sine' : 'triangle',
        isCave ? 1350 : 1950,
        (barIdx % 2 === 0 ? 1.5 : -1.5),
        true
      );
    }

    if (tr.style === 'arp' && (beatInBar === 2 || beatInBar === 4 || beatInBar === 6)) {
      const n = chord[beatInBar % chord.length] * (beatInBar === 6 ? 2 : 1);
      playNote(n, stepSec * 2.5, 0.095, 'sine', 1500, 0, true);
    }
    if (tr.style === 'bell' && (beatInBar === 2 || beatInBar === 5)) {
      const n = chord[(beatInBar + barIdx) % chord.length] * 2;
      playNote(n, stepSec * 3.8, 0.08, 'sine', 1850, 2, true);
    }
    if (tr.style === 'mc_piano' && beatInBar === 4) {
      playNote(chord[2] * 2, stepSec * 3.6, 0.068, 'sine', 1650, -2, true);
    }

    if (tr.drums) {
      if (beatInBar === 0 || beatInBar === 5) playKick();
      if (beatInBar === 4) playSoftHat(0.24);
      else if (beatInBar % 2 === 0) playSoftHat(0.085);
    }

    stepIdx++;
    stepTimer = setTimeout(tickMusic, stepMs);
  }

  return {
    TRACKS,
    AMBIENT_DEFS,
    getTrack() { return TRACKS[currentTrackIndex]; },
    getTrackIndex() { return currentTrackIndex; },
    isPlaying() { return isPlaying; },
    unlock() {
      try { ensureContext(); } catch (e) {}
    },
    play() {
      ensureContext();
      if (isPlaying) return;
      isPlaying = true;
      tickMusic();
    },
    pause() {
      isPlaying = false;
      if (stepTimer) { clearTimeout(stepTimer); stepTimer = null; }
    },
    toggle() {
      if (isPlaying) { this.pause(); return false; }
      this.play();
      return true;
    },
    setTrack(idx, autoPlay) {
      currentTrackIndex = (idx + TRACKS.length) % TRACKS.length;
      stepIdx = 0;
      if (autoPlay && !isPlaying) this.play();
    },
    setMasterVolume(pct) {
      masterVolPct = Math.max(0, Math.min(200, Number(pct) || 0));
      const g = calcMasterGain(masterVolPct);
      if (masterGain && ctx) masterGain.gain.setTargetAtTime(g, ctx.currentTime, 0.04);
      if (chimeGain && ctx) chimeGain.gain.setTargetAtTime(Math.max(0.8, g * 0.85), ctx.currentTime, 0.04);
    },
    getMasterVolume() { return masterVolPct; },
    hydrateAmbient(map) {
      if (!map || typeof map !== 'object') return;
      Object.keys(ambientLevels).forEach(k => {
        if (typeof map[k] === 'number') {
          ambientLevels[k] = Math.max(0, Math.min(100, map[k]));
        }
      });
    },
    setAmbient(id, pct) {
      const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
      ambientLevels[id] = clamped;
      if (clamped > 0 || ambientNodes[id]) {
        ensureContext();
        applyAmbientLevel(id, clamped);
      }
    },
    getAmbient(id) { return ambientLevels[id] || 0; },
    muteAllAmbient() {
      Object.keys(ambientLevels).forEach(k => this.setAmbient(k, 0));
    },
    playChime(kind) {
      try {
        ensureContext();
        const now = ctx.currentTime;
        const notes = kind === 'break'
          ? [523.25, 659.25, 783.99, 1046.5]
          : kind === 'pet'
          ? [587.33, 783.99]
          : kind === 'warn'
          ? [392.00, 329.63]
          : [440, 554.37, 659.25];
        const peak = kind === 'pet' ? 0.16 : kind === 'warn' ? 0.24 : 0.30;
        notes.forEach((f, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now + i * 0.11);
          g.gain.setValueAtTime(0.0001, now + i * 0.11);
          g.gain.linearRampToValueAtTime(peak, now + i * 0.11 + 0.02);
          g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.11 + 0.7);
          osc.connect(g);
          g.connect(chimeGain || limiter || ctx.destination);
          osc.start(now + i * 0.11);
          osc.stop(now + i * 0.11 + 0.75);
        });
      } catch (e) {}
    }
  };
})();
