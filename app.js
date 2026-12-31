/* StudyPaws: Main Application Controller */
(function () {
  const STORAGE_KEY = 'studypaws_v1';
  const RING_CIRC = 2 * Math.PI * 112; // 703.716
  const Native = window.StudyPawsNative || null;

  const PRESET_ROOMS = [
    {
      code: 'LOFI-305',
      name: 'Midnight Lo-Fi Hall',
      members: [
        { name: 'Aoi', emoji: '🐱', pet: 'Miso', status: 'focus', min: 150 },
        { name: 'Kenji', emoji: '🐶', pet: 'Yuzu', status: 'break', min: 120 },
        { name: 'Maya', emoji: '🦊', pet: 'Kiko', status: 'focus', min: 210 },
        { name: 'Leo', emoji: '🐻', pet: 'Boba', status: 'focus', min: 90 },
      ],
      messages: [
        { sender: 'System', text: 'Group chat, notes & materials unlock strictly during breaks! 🔒', system: true, ts: 'Today' },
        { sender: 'Kenji', avatar: '🐶', text: 'Finished chapter 4! Stretch break feels so good ☕', ts: '10:35' },
        { sender: 'Aoi', avatar: '🐱', text: 'Nice!! Back to 30m sprint now, see you next break~', ts: '10:39' },
      ],
      materials: [
        {
          id: 'mat-demo-1',
          kind: 'note',
          title: 'Pomodoro Recall Checklist',
          body: '• Write 3 bullet takeaways before each break\n• Review missed questions first\n• Drink water & look 20ft away during break',
          sender: 'Aoi',
          avatar: '🐱',
          ts: 'Today',
          me: false
        }
      ]
    },
    {
      code: 'FINALS-HUB',
      name: 'Finals Sprint Club',
      members: [
        { name: 'Priya', emoji: '🦉', pet: 'Tofu', status: 'focus', min: 240 },
        { name: 'Noah', emoji: '🐶', pet: 'Coco', status: 'focus', min: 180 },
        { name: 'Hana', emoji: '🐰', pet: 'Puff', status: 'break', min: 150 },
      ],
      messages: [
        { sender: 'System', text: 'Quiet study hall • Chat & note sharing open on breaks only', system: true, ts: 'Today' },
        { sender: 'Priya', avatar: '🦉', text: 'Hydration check! Drink water during break everyone 💧', ts: '09:32' },
      ],
      materials: []
    },
    {
      code: 'NIGHT-OWLS',
      name: 'Night Owls Desk',
      members: [
        { name: 'Sora', emoji: '🌙', pet: 'Luna', status: 'focus', min: 195 },
        { name: 'Zoe', emoji: '🐱', pet: 'Matcha', status: 'break', min: 135 },
      ],
      messages: [
        { sender: 'System', text: 'Cozy night room • Lo-Fi + rain recommended 🌧️', system: true, ts: 'Today' },
        { sender: 'Zoe', avatar: '🐱', text: 'That rain sound mixer is pure magic ✨', ts: '21:14' },
      ],
      materials: []
    }
  ];

  const BUDDY_REPLIES = [
    "Love that energy! Remember to rest your eyes for 20 seconds 👀",
    "Yesss! Getting those 30/5 cycles in feels awesome 🔥",
    "Grab a quick sip of water before the next sprint 💧",
    "My pet buddy is cheering for you too! 🐾",
    "Solid progress today! See you at the next break ✨",
    "Stretch your shoulders — you've earned this 5-minute break ☕"
  ];

  const YT_QUICK_LINKS = [
    { label: 'Minecraft Lo-Fi', icon: '🧱', url: 'https://music.youtube.com/search?q=minecraft+lofi+study+beats' },
    { label: 'Lo-Fi Study Beats', icon: '🌙', url: 'https://music.youtube.com/search?q=lofi+study+beats' },
    { label: 'Soft Piano Focus', icon: '🎹', url: 'https://music.youtube.com/search?q=soft+piano+study+music' },
    { label: 'Anime OST Chill', icon: '🌸', url: 'https://music.youtube.com/search?q=chill+anime+ost+study' },
    { label: 'Deep Instrumental', icon: '🎧', url: 'https://music.youtube.com/search?q=instrumental+deep+focus' },
    { label: 'C418 Ambient', icon: '🌿', url: 'https://music.youtube.com/search?q=c418+minecraft+ambient+music' },
  ];

  function parseYouTubeTarget(rawInput) {
    const raw = String(rawInput || '').trim();
    if (!raw) return null;

    // Plain search query (no URL dots/scheme)
    if (!/^https?:\/\//i.test(raw) && !/^(www\.|music\.|m\.)?(youtube\.com|youtu\.be)\b/i.test(raw)) {
      const q = encodeURIComponent(raw);
      return {
        url: `https://music.youtube.com/search?q=${q}`,
        embedUrl: '',
        kind: 'search',
        label: raw
      };
    }

    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    let parsed;
    try {
      parsed = new URL(normalized);
    } catch (e) {
      const q = encodeURIComponent(raw);
      return { url: `https://music.youtube.com/search?q=${q}`, embedUrl: '', kind: 'search', label: raw };
    }

    const host = parsed.hostname.toLowerCase();
    let videoId = '';
    let listId = parsed.searchParams.get('list') || '';
    const isYtHost = host.includes('youtube.com') || host.includes('youtu.be') || host.includes('youtube-nocookie.com');

    if (host === 'youtu.be' || host.endsWith('.youtu.be')) {
      videoId = parsed.pathname.replace(/^\/+/, '').split('/')[0] || '';
    } else if (isYtHost) {
      if (parsed.pathname.startsWith('/watch')) {
        videoId = parsed.searchParams.get('v') || '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      } else if (parsed.pathname.startsWith('/shorts/') || parsed.pathname.startsWith('/live/')) {
        videoId = parsed.pathname.split('/')[2] || '';
      }
    }

    // Sanitize IDs
    videoId = videoId.replace(/[^A-Za-z0-9_-]/g, '');
    listId = listId.replace(/[^A-Za-z0-9_-]/g, '');

    let embedUrl = '';
    let kind = 'link';
    if (videoId && listId) {
      embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?list=${listId}&autoplay=1&rel=0`;
      kind = 'video';
    } else if (videoId) {
      embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`;
      kind = 'video';
    } else if (listId) {
      embedUrl = `https://www.youtube-nocookie.com/embed/videoseries?list=${listId}&autoplay=1&rel=0`;
      kind = 'playlist';
    } else if (parsed.pathname.startsWith('/search')) {
      kind = 'search';
    }

    return { url: normalized, embedUrl, kind, label: raw };
  }

  let activeYtExternalUrl = '';

  const BADGE_DEFS = [
    { id: 'first', icon: '🌱', title: 'First Step', desc: 'Complete 1 focus session', goal: 1, key: 'sessions' },
    { id: 'five', icon: '🔥', title: 'Warm Momentum', desc: 'Complete 5 focus sessions', goal: 5, key: 'sessions' },
    { id: 'hour', icon: '⏳', title: 'Hour Hero', desc: 'Focus for 60 minutes total', goal: 60, key: 'totalMinutes' },
    { id: 'four_h', icon: '🚀', title: 'Marathon Scholar', desc: 'Focus for 240 minutes total', goal: 240, key: 'totalMinutes' },
    { id: 'ten_h', icon: '👑', title: 'Grandmaster', desc: 'Focus for 600 minutes total', goal: 600, key: 'totalMinutes' },
    { id: 'streak3', icon: '📅', title: '3-Day Streak', desc: 'Study 3 days in a row', goal: 3, key: 'streak' },
    { id: 'streak7', icon: '💎', title: 'Weekly Flame', desc: 'Study 7 days in a row', goal: 7, key: 'streak' },
    { id: 'pet10', icon: '🐾', title: 'Pet Whisperer', desc: 'Pet your buddy 10 times', goal: 10, key: 'pets' },
    { id: 'pet50', icon: '💖', title: 'Best Friends', desc: 'Pet your buddy 50 times', goal: 50, key: 'pets' },
    { id: 'chat1', icon: '💬', title: 'Break Bestie', desc: 'Send a break room message', goal: 1, key: 'breakMsgs' },
    { id: 'music1', icon: '🎵', title: 'Lo-Fi Lover', desc: 'Play the ad-free Lo-Fi studio', goal: 1, key: 'musicPlays' },
    { id: 'wp1', icon: '🎨', title: 'Aesthetic Soul', desc: 'Switch your aesthetic wallpaper', goal: 1, key: 'wpChanges' },
  ];

  const AVATAR_EMOJIS = ['🎓', '🌸', '🐱', '🐶', '🌙', '☕', '🎧', '✨', '🦊', '🐼', '📚', '🍓'];
  const PROFILE_ACCENTS = ['#f9a8d4', '#c4b5fd', '#7dd3fc', '#86efac', '#fdba74', '#fda4af', '#fde047', '#a5b4fc'];
  const isDesktop = () => window.SP_PLATFORM === 'windows' || window.SP_PLATFORM === 'arch';

  function renderAvatarHtml(prof) {
    if (prof && prof.avatarPhoto) {
      return `<img src="${prof.avatarPhoto}" alt="${escapeHtml(prof.name || 'Avatar')}" />`;
    }
    return escapeHtml((prof && prof.avatar) || '🌙');
  }

  function compressImageFile(file, maxSize, quality, cb) {
    const reader = new FileReader();
    reader.onload = ev => {
      const srcUrl = String(ev.target.result || '');
      const img = new Image();
      img.onload = () => {
        try {
          let w = img.width;
          let h = img.height;
          if (w > maxSize || h > maxSize) {
            if (w >= h) { h = Math.round((h * maxSize) / w); w = maxSize; }
            else { w = Math.round((w * maxSize) / h); h = maxSize; }
          }
          const c = document.createElement('canvas');
          c.width = Math.max(1, w);
          c.height = Math.max(1, h);
          const ctx = c.getContext('2d');
          ctx.drawImage(img, 0, 0, c.width, c.height);
          cb(c.toDataURL('image/jpeg', quality));
        } catch (err) {
          cb(srcUrl);
        }
      };
      img.onerror = () => cb(srcUrl);
      img.src = srcUrl;
    };
    reader.readAsDataURL(file);
  }

  function todayStr() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function defaultState() {
    return {
      profile: {
        name: 'Moonpie',
        handle: '@moonpie',
        status: 'Deep Focus ✨',
        bio: 'Consistent 30/5 sessions every day.',
        avatar: '🌙',
        avatarPhoto: '',
        frame: 'glow',
        accent: '#f9a8d4',
        hasWelcomed: false
      },
      account: {
        provider: '', // '' | 'gmail' | 'google_oauth'
        email: '',
        oauthClientId: '',
        signedInAt: ''
      },
      pet: { species: 'cat', coat: 'mochi', name: 'Mochi', mood: 82, pets: 0 },
      wallpaper: { id: 'sakura', dim: 45, customDataUrl: '' },
      timer: { focusMin: 30, breakMin: 5, longMin: 15, cyclesBeforeLong: 4, dailyGoalHours: 3.0 },
      prefs: { strictLock: true, autoReturnFromBreak: true, autoStart: false, keepAwake: false, chimes: true, pauseOnBreak: false },
      activeLock: { running: false, endTimeMs: 0, phase: 'focus', totalSec: 1800 },
      stats: {
        totalMinutes: 0,
        sessions: 0,
        xp: 0,
        streak: 0,
        lastStudyDay: '',
        dailyLog: {}, // { 'YYYY-MM-DD': minutes }
        recentLogs: [],
        breakMsgs: 0,
        notesShared: 0,
        musicPlays: 0,
        wpChanges: 0,
        unlockedBadges: []
      },
      activeRoomCode: 'LOFI-305',
      rooms: JSON.parse(JSON.stringify(PRESET_ROOMS)),
      relayUrl: '',
      ytSaved: [
        { title: 'My Saved Study Mix', url: 'https://music.youtube.com/' }
      ],
      musicVolume: 90,
      ambient: { rain: 0, vinyl: 0, fire: 0, cafe: 0, brown: 0 }
    };
  }

  function loadState() {
    let raw = null;
    try { raw = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    if (!raw && Native && Native.loadBackup) {
      try {
        const b = Native.loadBackup();
        if (b) raw = b;
      } catch (e) {}
    }
    if (!raw) return defaultState();
    try {
      const parsed = JSON.parse(raw);
      return deepMerge(defaultState(), parsed);
    } catch (e) {
      return defaultState();
    }
  }

  function deepMerge(base, extra) {
    if (!extra || typeof extra !== 'object') return base;
    const out = Array.isArray(base) ? base.slice() : { ...base };
    for (const k of Object.keys(extra)) {
      if (extra[k] && typeof extra[k] === 'object' && !Array.isArray(extra[k]) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) {
        out[k] = deepMerge(base[k], extra[k]);
      } else {
        out[k] = extra[k];
      }
    }
    return out;
  }

  let state = loadState();
  let lastSaveWarnMs = 0;
  function saveState() {
    try {
      const json = JSON.stringify(state);
      localStorage.setItem(STORAGE_KEY, json);
      if (Native && Native.saveBackup) Native.saveBackup(json);
    } catch (e) {
      const now = Date.now();
      if (now - lastSaveWarnMs > 4000) {
        lastSaveWarnMs = now;
        try { showToast('Storage almost full — try a smaller photo', '⚠️'); } catch (_) {}
      }
    }
  }
  window.__spReloadState = function () {
    try {
      const reloaded = loadState();
      state = reloaded;
      if (window.AudioEngine && window.AudioEngine.hydrateAmbient) {
        window.AudioEngine.hydrateAmbient(state.ambient);
      }
      window.AudioEngine.setMasterVolume(state.musicVolume);
      applyWallpaper();
      renderTimerUI();
      renderPet();
      renderRooms();
      renderMusicUI();
      renderAwards();
      renderProfile();
    } catch (e) {}
  };

  /* Live Timer Runtime State */
  let phase = 'focus'; // 'focus' | 'break' | 'long'
  let running = false;
  let endTimeMs = 0;
  let remainingSec = state.timer.focusMin * 60;
  let totalPhaseSec = state.timer.focusMin * 60;
  let cycleCount = 1;
  let tickInterval = null;
  let lastNotifSec = -1;
  let escTapCount = 0;
  let lastEscTapMs = 0;
  let activeLbMode = 'daily';
  let activeRoomMode = 'chat'; // 'chat' | 'notes'
  let materialDraftKind = 'note'; // 'note' | 'link'
  let petDraft = { ...state.pet };
  let avatarDraft = state.profile.avatar;
  let avatarPhotoDraft = state.profile.avatarPhoto || '';
  let frameDraft = state.profile.frame || 'glow';
  let accentDraft = state.profile.accent || '#f9a8d4';
  let relaySocket = null;
  let relayStatus = 'idle'; // 'idle' | 'connecting' | 'connected' | 'error'
  let relayReconnectTimer = null;
  let relayReconnectAttempts = 0;
  let liveMembers = [];
  let pendingOutbox = []; // queued chat/material frames when offline
  let typingUsers = {}; // { name: expiresAtMs }
  let typingClearTimer = null;
  let lastTypingSentMs = 0;
  let replyDraft = null; // { id, sender, text }
  let unreadRoomMsgs = 0;
  let oauthPollTimer = null;
  let roomChannel = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      roomChannel = new BroadcastChannel('studypaws_rooms_v1');
      roomChannel.onmessage = ev => handleIncomingRoomEvent(ev.data, true);
    }
  } catch (e) {}

  /* Helpers */
  const $ = id => document.getElementById(id);
  function isBreakPhase() { return phase === 'break' || phase === 'long'; }
  function isStrictLocked() { return !!(state.prefs.strictLock && phase === 'focus' && running); }
  function syncNativeFocusLock() {
    const locked = isStrictLocked();
    if (Native && Native.setFocusLock) {
      try { Native.setFocusLock(locked); } catch (e) {}
    }
    state.activeLock = locked
      ? { running: true, endTimeMs, phase, totalSec: totalPhaseSec }
      : { running: false, endTimeMs: 0, phase, totalSec: totalPhaseSec };
    saveState();
  }
  function fmtMMSS(sec) {
    const s = Math.max(0, Math.round(sec));
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    if (h > 0) {
      return `${h}:${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    }
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }
  function fmtDuration(totalMin) {
    const mTotal = Math.max(1, Math.round(Number(totalMin) || 0));
    const h = Math.floor(mTotal / 60);
    const m = mTotal % 60;
    if (h > 0 && m > 0) return `${h}h ${m}m`;
    if (h > 0) return `${h}h`;
    return `${m}m`;
  }
  function fmtGoalHours(hrs) {
    const v = Math.max(0.1, Number(hrs) || 3);
    return Number.isInteger(v) ? `${v}h` : `${Number(v.toFixed(2))}h`;
  }
  function syncBreakReturnTimer() {
    if (!Native) return;
    try {
      if (running && isBreakPhase() && state.prefs.autoReturnFromBreak !== false && endTimeMs > Date.now()) {
        if (Native.scheduleBreakReturn) Native.scheduleBreakReturn(endTimeMs);
      } else if (Native.cancelBreakReturn) {
        Native.cancelBreakReturn();
      } else if (Native.scheduleBreakReturn) {
        Native.scheduleBreakReturn(0);
      }
    } catch (e) {}
  }
  function getLevel(xp) { return Math.floor(xp / 100) + 1; }
  function getLevelTitle(lv) {
    if (lv >= 20) return 'Study Legend';
    if (lv >= 12) return 'Zen Master';
    if (lv >= 8) return 'Focus Scholar';
    if (lv >= 5) return 'Lo-Fi Tactician';
    if (lv >= 3) return 'Steady Learner';
    return 'Cozy Beginner';
  }
  function showToast(msg, icon) {
    const stack = $('toastStack');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = `${icon || '✨'} ${msg}`;
    stack.appendChild(el);
    setTimeout(() => { el.style.opacity = '0'; el.style.transform = 'translateY(-8px)'; setTimeout(() => el.remove(), 240); }, 2800);
  }
  function vib(kind) {
    if (!Native) return;
    try {
      if (kind === 'pet') Native.vibratePattern('pet');
      else if (kind === 'complete') Native.vibratePattern('complete');
      else Native.vibrate(25);
    } catch (e) {}
  }

  function performEmergencyExit(minimizeApp, fromNative) {
    running = false;
    clearInterval(tickInterval);
    tickInterval = null;
    endTimeMs = 0;
    phase = 'focus';
    totalPhaseSec = phaseDurationSec('focus');
    remainingSec = totalPhaseSec;
    state.activeLock = { running: false, endTimeMs: 0, phase: 'focus', totalSec: totalPhaseSec };
    saveState();
    closeAllModals();
    if (!fromNative && Native && Native.emergencyExit) {
      try { Native.emergencyExit(!!minimizeApp); } catch (e) {}
    } else if (Native) {
      try { Native.setFocusLock(false); } catch (e) {}
      try { Native.setKeepScreenOn(false); } catch (e) {}
      try { Native.stopTimerNotification(); } catch (e) {}
    }
    try {
      if (Native && Native.cancelBreakReturn) Native.cancelBreakReturn();
    } catch (e) {}
    document.querySelectorAll('.phase-pill').forEach(p => p.classList.toggle('active', p.dataset.phase === 'focus'));
    $('roomsUnlockDot').classList.remove('show');
    renderTimerUI();
    renderPet();
    renderChatLockState();
    updatePetSpeech('idle');
    showToast('Emergency exit complete — Focus Lock released', '🚨');
  }

  /* Native callbacks (notification buttons / app resume) */
  window.spNativeAction = function (action) {
    if (action === 'toggle') toggleTimer();
    else if (action === 'skip') skipPhase(true);
    else if (action === 'sync') syncTimerFromClock();
    else if (action === 'breakOver') {
      if (isBreakPhase() && running) {
        onPhaseComplete(false, false);
      } else if (isBreakPhase()) {
        setPhase('focus', true);
        startTimer();
      }
    }
    else if (action === 'emergencyExit') performEmergencyExit(false, true);
    else if (action === 'backBlocked') {
      showToast(`Locked until break (${fmtMMSS(remainingSec)}) — tap Emergency Exit if urgent`, '🔒');
      updatePetSpeech('focus');
    }
  };
  window.spHandleBack = function () {
    const backdrop = $('modalBackdrop');
    if (!backdrop.classList.contains('hidden')) {
      closeAllModals();
      return true;
    }
    const activeTab = document.querySelector('.tab-view.active');
    if (activeTab && activeTab.id !== 'view-focus') {
      switchTab('focus');
      return true;
    }
    return false;
  };

  /* Navigation */
  function switchTab(name) {
    document.querySelectorAll('.tab-view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    const view = $(`view-${name}`);
    if (view) view.classList.add('active');
    const btn = document.querySelector(`.nav-item[data-tab="${name}"]`);
    if (btn) btn.classList.add('active');
    if (name === 'rooms') {
      unreadRoomMsgs = 0;
      updateUnreadBadge();
      renderRooms();
    }
    if (name === 'awards') renderAwards();
    if (name === 'profile') renderProfile();
    if (name === 'music') renderMusicUI();
  }

  /* Modals */
  function openModal(id) {
    $('modalBackdrop').classList.remove('hidden');
    document.querySelectorAll('.modal-sheet').forEach(m => m.classList.add('hidden'));
    $(id).classList.remove('hidden');
  }
  function closeAllModals() {
    $('modalBackdrop').classList.add('hidden');
    document.querySelectorAll('.modal-sheet').forEach(m => m.classList.add('hidden'));
  }

  /* Wallpapers */
  function applyWallpaper() {
    const wp = window.SP_WALLPAPERS.find(x => x.id === state.wallpaper.id) || window.SP_WALLPAPERS[0];
    document.body.className = `wp-${wp.id}`;
    window.WallpaperEngine.setTheme(wp.id);
    document.documentElement.style.setProperty('--scrim-alpha', (state.wallpaper.dim / 100).toFixed(2));
    const layer = $('customWpLayer');
    const canvas = $('wpCanvas');
    if (state.wallpaper.customDataUrl) {
      layer.style.backgroundImage = `url(${state.wallpaper.customDataUrl})`;
      layer.classList.add('active');
      canvas.style.opacity = '0.28';
    } else {
      layer.classList.remove('active');
      canvas.style.opacity = '1';
    }
    if (Native && Native.setStatusBarColor) {
      try { Native.setStatusBarColor(wp.bg); } catch (e) {}
    }
    const lbl = $('prefWpName');
    if (lbl) lbl.textContent = state.wallpaper.customDataUrl ? 'Custom Photo + Glow' : `${wp.name} (Animated)`;
  }

  function renderWallpaperModal() {
    const grid = $('wallpaperGrid');
    grid.innerHTML = '';
    window.SP_WALLPAPERS.forEach(wp => {
      const btn = document.createElement('div');
      btn.className = `wp-tile ${state.wallpaper.id === wp.id && !state.wallpaper.customDataUrl ? 'active' : ''}`;
      btn.style.background = wp.preview;
      btn.innerHTML = `<div class="wp-tile-name">${wp.name}</div><div class="wp-tile-sub">${wp.sub}</div>`;
      btn.onclick = () => {
        state.wallpaper.id = wp.id;
        state.wallpaper.customDataUrl = '';
        state.stats.wpChanges = (state.stats.wpChanges || 0) + 1;
        applyWallpaper();
        saveState();
        checkBadges();
        renderWallpaperModal();
        showToast(`Wallpaper: ${wp.name}`, '🎨');
      };
      grid.appendChild(btn);
    });
    $('inputWpDim').value = state.wallpaper.dim;
    $('lblWpDim').textContent = `${state.wallpaper.dim}%`;
  }

  /* Pet Buddy */
  function getPetMood() {
    if (isBreakPhase()) return 'break';
    if (running && phase === 'focus') return 'focus';
    return 'idle';
  }
  function updatePetSpeech(forcePool) {
    const mood = forcePool || getPetMood();
    const pool = window.SP_PET_GUIDES[mood] || window.SP_PET_GUIDES.idle;
    $('petSpeechBubble').textContent = `"${pool[Math.floor(Math.random() * pool.length)]}"`;
  }
  function renderPet() {
    const mood = getPetMood();
    const svgBox = $('petSvgContainer');
    svgBox.innerHTML = window.renderPetSvg(state.pet.species, state.pet.coat, mood, true);
    svgBox.className = `pet-svg-box mood-${mood}`;
    $('petNameLabel').textContent = state.pet.name;
    const lv = getLevel(state.stats.xp);
    $('petLevelBadge').textContent = `Lv.${lv} ${state.pet.species === 'dog' ? 'Dog' : 'Cat'}`;
    if (state.profile.avatarPhoto) {
      $('headerPetEmoji').innerHTML = renderAvatarHtml(state.profile);
    } else {
      $('headerPetEmoji').textContent = state.pet.species === 'dog' ? '🐶' : '🐱';
    }
    const m = Math.min(100, Math.max(20, state.pet.mood));
    $('petMoodBar').style.width = `${m}%`;
    $('petMoodText').textContent = `${m >= 80 ? 'Thriving' : m >= 50 ? 'Cozy' : 'Sleepy'} ${m}%`;
  }
  function petTap() {
    state.pet.pets = (state.pet.pets || 0) + 1;
    state.pet.mood = Math.min(100, (state.pet.mood || 75) + 4);
    state.stats.xp += 2;
    vib('pet');
    if (state.prefs.chimes) window.AudioEngine.playChime('pet');
    const box = $('petSvgContainer');
    box.innerHTML = window.renderPetSvg(state.pet.species, state.pet.coat, 'petted', true);
    box.classList.remove('petted');
    void box.offsetWidth;
    box.classList.add('petted');
    updatePetSpeech('petted');

    const layer = $('petHeartsLayer');
    const icons = ['💖', '✨', '🐾', '💗'];
    for (let i = 0; i < 3; i++) {
      const h = document.createElement('span');
      h.className = 'heart-pop';
      h.textContent = icons[Math.floor(Math.random() * icons.length)];
      h.style.left = `${26 + Math.random() * 44}%`;
      h.style.top = `${15 + Math.random() * 25}%`;
      h.style.setProperty('--hx', `${(Math.random() - 0.5) * 44}px`);
      layer.appendChild(h);
      setTimeout(() => h.remove(), 1000);
    }
    saveState();
    checkBadges();
    renderHeaderAndGoal();
    setTimeout(() => renderPet(), 900);
  }

  function renderPetModal() {
    $('speciesCatBtn').classList.toggle('active', petDraft.species === 'cat');
    $('speciesDogBtn').classList.toggle('active', petDraft.species === 'dog');
    $('petModalPreview').innerHTML = window.renderPetSvg(petDraft.species, petDraft.coat, 'break', true);
    $('inputPetName').value = petDraft.name;
    const grid = $('petCoatGrid');
    grid.innerHTML = '';
    const coats = window.SP_COATS[petDraft.species];
    coats.forEach(c => {
      const b = document.createElement('button');
      b.className = `coat-btn ${petDraft.coat === c.id ? 'active' : ''}`;
      b.innerHTML = `<span class="coat-swatch" style="background:${c.body}"></span><span>${c.name}</span>`;
      b.onclick = () => { petDraft.coat = c.id; renderPetModal(); };
      grid.appendChild(b);
    });
  }

  /* Timer Core */
  function phaseDurationSec(p) {
    if (p === 'break') return state.timer.breakMin * 60;
    if (p === 'long') return state.timer.longMin * 60;
    return state.timer.focusMin * 60;
  }

  function setPhase(nextPhase, resetClock) {
    phase = nextPhase;
    if (resetClock) {
      running = false;
      clearInterval(tickInterval);
      tickInterval = null;
      totalPhaseSec = phaseDurationSec(phase);
      remainingSec = totalPhaseSec;
      endTimeMs = 0;
      if (Native && Native.stopTimerNotification) Native.stopTimerNotification();
    }
    document.querySelectorAll('.phase-pill').forEach(p => p.classList.toggle('active', p.dataset.phase === phase));
    renderTimerUI();
    renderPet();
    updatePetSpeech();
    renderChatLockState();
    sendPresence();
    if (phase === 'break' || phase === 'long') {
      if (state.prefs.pauseOnBreak && window.AudioEngine.isPlaying()) {
        window.AudioEngine.pause();
        renderMusicUI();
      }
      $('roomsUnlockDot').classList.add('show');
    } else {
      $('roomsUnlockDot').classList.remove('show');
      const matModal = $('modal-material');
      if (matModal && !matModal.classList.contains('hidden')) {
        closeAllModals();
      }
    }
  }

  function startTimer() {
    if (running) return;
    if (remainingSec <= 0) {
      totalPhaseSec = phaseDurationSec(phase);
      remainingSec = totalPhaseSec;
    }
    running = true;
    lastNotifSec = -1;
    endTimeMs = Date.now() + remainingSec * 1000;
    if ((state.prefs.keepAwake || (state.prefs.strictLock && phase === 'focus')) && Native) Native.setKeepScreenOn(true);
    tickInterval = setInterval(syncTimerFromClock, 350);
    syncNativeFocusLock();
    syncBreakReturnTimer();
    // Save break state too so returning from another app resumes the exact remaining break countdown
    if (isBreakPhase()) {
      state.activeLock = { running: true, endTimeMs, phase, totalSec: totalPhaseSec };
      saveState();
    }
    updateNativeNotification();
    renderTimerUI();
    renderPet();
    updatePetSpeech();
    vib('tap');
    if (isStrictLocked()) {
      showToast(isDesktop() ? 'Strict Focus Lock ON — Press Esc 5× or Emergency Exit' : 'Strict Focus Lock ON — app locked until break!', '🔒');
    } else if (isBreakPhase()) {
      showToast(
        state.prefs.autoReturnFromBreak !== false
          ? `Break started (${fmtDuration(totalPhaseSec / 60)}) — use any app! Returning automatically when done`
          : `Break started (${fmtDuration(totalPhaseSec / 60)}) — free to use other apps!`,
        '☕'
      );
    }
  }

  function pauseTimer(force) {
    if (!running) return;
    if (isStrictLocked() && !force) {
      showToast(`Locked until break (${fmtMMSS(remainingSec)}) or Force Stop`, '🔒');
      vib('tap');
      return;
    }
    syncTimerFromClock();
    running = false;
    clearInterval(tickInterval);
    tickInterval = null;
    endTimeMs = 0;
    if (Native) Native.setKeepScreenOn(false);
    syncNativeFocusLock();
    syncBreakReturnTimer();
    updateNativeNotification();
    renderTimerUI();
    renderPet();
  }

  function toggleTimer() {
    if (running) pauseTimer(false);
    else startTimer();
  }

  function resetTimer() {
    if (isStrictLocked()) {
      showToast(`Cannot reset during Strict Focus Lock (${fmtMMSS(remainingSec)} left)`, '🔒');
      vib('tap');
      return;
    }
    pauseTimer(true);
    totalPhaseSec = phaseDurationSec(phase);
    remainingSec = totalPhaseSec;
    if (Native) Native.stopTimerNotification();
    renderTimerUI();
    renderChatLockState();
  }

  function syncTimerFromClock() {
    if (!running) return;
    remainingSec = Math.max(0, Math.ceil((endTimeMs - Date.now()) / 1000));
    renderTimerUI();
    renderChatLockState();
    const rounded = Math.floor(remainingSec);
    if (rounded !== lastNotifSec && (rounded % 5 === 0 || lastNotifSec === -1)) {
      lastNotifSec = rounded;
      updateNativeNotification();
    }
    if (remainingSec <= 0) onPhaseComplete(false, false);
  }

  function skipPhase(manual) {
    if (isStrictLocked() && manual) {
      showToast(`Locked until break (${fmtMMSS(remainingSec)} left)!`, '🔒');
      vib('tap');
      return;
    }
    onPhaseComplete(true, manual);
  }

  function recordCompletedFocus(mins) {
    const today = todayStr();
    const prevDay = state.stats.lastStudyDay;
    if (prevDay !== today) {
      const y = new Date();
      y.setDate(y.getDate() - 1);
      const yStr = `${y.getFullYear()}-${String(y.getMonth() + 1).padStart(2, '0')}-${String(y.getDate()).padStart(2, '0')}`;
      state.stats.streak = (prevDay === yStr) ? (state.stats.streak + 1) : 1;
      state.stats.lastStudyDay = today;
    }
    const gainedXp = mins + 15; // bonus per completed focus sprint
    state.stats.totalMinutes += mins;
    state.stats.sessions += 1;
    state.stats.xp += gainedXp;
    state.stats.dailyLog[today] = (state.stats.dailyLog[today] || 0) + mins;
    state.stats.recentLogs.unshift({
      ts: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: today,
      minutes: mins,
      xp: gainedXp,
      room: state.activeRoomCode
    });
    if (state.stats.recentLogs.length > 25) state.stats.recentLogs.length = 25;
    state.pet.mood = Math.min(100, (state.pet.mood || 80) + 12);
    saveState();
    checkBadges();
  }

  function onPhaseComplete(skipped, manual) {
    const wasPhase = phase;
    pauseTimer(true);
    if (wasPhase === 'focus') {
      if (!skipped) {
        recordCompletedFocus(state.timer.focusMin);
        addSystemMessage(`🎉 ${state.profile.name} finished ${fmtDuration(state.timer.focusMin)} focus! Break unlocked — free to use other apps.`);
        triggerBuddyBreakMessage();
        showToast(`Focus done! +${state.timer.focusMin + 15} XP • Free to use other apps during break!`, '🎉');
        if (Native) Native.notifyPhaseComplete('Break Time — Other Apps Unlocked! ☕', `Free for ${fmtDuration(cycleCount % state.timer.cyclesBeforeLong === 0 ? state.timer.longMin : state.timer.breakMin)}. Auto-returning when break ends.`);
      }
      if (state.prefs.chimes) window.AudioEngine.playChime('break');
      const isLong = (cycleCount % state.timer.cyclesBeforeLong === 0);
      setPhase(isLong ? 'long' : 'break', true);
      // Automatically start the break countdown so free break time + auto-return works seamlessly!
      if (!skipped && !manual && (state.prefs.autoStart || state.prefs.autoReturnFromBreak !== false)) {
        startTimer();
      }
    } else {
      if (!skipped && state.prefs.chimes) window.AudioEngine.playChime('focus');
      if (!skipped) {
        showToast('Break over! Welcome back to Focus.', '🎯');
        addSystemMessage('Break over — Focus session resumed 🔒');
        if (Native && Native.returnToApp) Native.returnToApp();
        if (Native) Native.notifyPhaseComplete('Break Over — Back to Focus! 🎯', `${fmtDuration(state.timer.focusMin)} study sprint starting now.`);
      }
      cycleCount += 1;
      setPhase('focus', true);
      if (!skipped && !manual && (state.prefs.autoStart || state.prefs.autoReturnFromBreak !== false)) {
        startTimer();
      }
    }
    renderHeaderAndGoal();
    renderRooms();
    renderAwards();
    renderProfile();
  }

  function updateNativeNotification() {
    if (!Native) return;
    const locked = isStrictLocked();
    const label = locked
      ? 'Strict Lock Active • No Exit Until Break'
      : phase === 'focus' ? 'Focusing • Chat Locked' : phase === 'long' ? 'Long Break • Chat Open' : 'Break • Chat Unlocked';
    if (Native.updateTimerNotificationLocked) {
      Native.updateTimerNotificationLocked(`StudyPaws — ${fmtMMSS(remainingSec)}`, `${label} • ${state.pet.name} is with you`, running, locked);
    } else if (Native.updateTimerNotification) {
      Native.updateTimerNotification(`StudyPaws — ${fmtMMSS(remainingSec)}`, `${label} • ${state.pet.name} is with you`, running);
    }
  }

  function renderTimerUI() {
    const digitsText = fmtMMSS(remainingSec);
    const digitsEl = $('timerDigits');
    digitsEl.textContent = digitsText;
    digitsEl.classList.toggle('long-time', digitsText.length >= 6);
    $('pillFocusMin').textContent = fmtDuration(state.timer.focusMin);
    $('pillBreakMin').textContent = fmtDuration(state.timer.breakMin);
    $('pillLongMin').textContent = fmtDuration(state.timer.longMin);

    const pct = totalPhaseSec > 0 ? (remainingSec / totalPhaseSec) : 0;
    const ring = $('ringProgress');
    ring.style.strokeDasharray = `${RING_CIRC}`;
    ring.style.strokeDashoffset = `${RING_CIRC * (1 - pct)}`;

    $('timerPhaseLabel').textContent = phase === 'focus' ? 'FOCUS SESSION' : phase === 'long' ? 'LONG BREAK' : 'BREAK TIME';
    const targetCycles = Math.max(1, Math.ceil((state.timer.dailyGoalHours * 60) / Math.max(1, state.timer.focusMin)));
    $('timerCycleInfo').textContent = `Cycle ${Math.min(cycleCount, targetCycles)} of ${targetCycles} • ${fmtGoalHours(state.timer.dailyGoalHours)} Goal`;

    const pill = $('breakLockStatusPill');
    if (isBreakPhase()) {
      pill.textContent = '☕ Other apps & chat unlocked';
      pill.classList.add('unlocked');
    } else {
      pill.textContent = '🔒 Group chat opens on break';
      pill.classList.remove('unlocked');
    }

    const locked = isStrictLocked();
    $('strictLockBanner').classList.toggle('hidden', !locked);
    const lockTextEl = $('strictLockText');
    if (lockTextEl) {
      lockTextEl.textContent = isDesktop()
        ? '🔒 Strict Focus Lock active — press Esc 5× or Emergency Exit'
        : '🔒 Strict Focus Lock active — app stays locked until break';
    }
    $('strictLockCountdown').textContent = digitsText;

    const bfBanner = $('breakFreeBanner');
    if (bfBanner) {
      const showBf = isBreakPhase() && running;
      bfBanner.classList.toggle('hidden', !showBf);
      if (showBf) {
        $('breakFreeText').textContent = state.prefs.autoReturnFromBreak !== false
          ? '☕ Break active — free to use other apps! Auto-returning in'
          : '☕ Break active — free to use other apps!';
        $('breakFreeCountdown').textContent = digitsText;
      }
    }
    $('btnResetTimer').classList.toggle('ctrl-locked', locked);
    $('btnSkipPhase').classList.toggle('ctrl-locked', locked);
    $('btnStartPause').classList.toggle('ctrl-locked', locked);

    $('startPauseLabel').textContent = locked
      ? 'Locked Until Break'
      : running
      ? 'Pause'
      : phase === 'focus' ? 'Start Focus' : 'Start Break';
    $('playIcon').innerHTML = locked
      ? '<path d="M17 9h-1V7a4 4 0 0 0-8 0v2H7a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2zm-7-2a2 2 0 1 1 4 0v2h-4V7z"/>'
      : running
      ? '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>'
      : '<path d="M8 5v14l11-7z"/>';

    // Update preset button active highlight
    document.querySelectorAll('.preset-btn[data-focus]').forEach(b => {
      const m = Number(b.dataset.focus) === state.timer.focusMin && Number(b.dataset.break) === state.timer.breakMin;
      b.classList.toggle('active', m);
    });
    renderHeaderAndGoal();
  }

  function renderHeaderAndGoal() {
    const todayMin = state.stats.dailyLog[todayStr()] || 0;
    const goalMin = Math.max(6, state.timer.dailyGoalHours * 60);
    const pct = Math.min(100, Math.round((todayMin / goalMin) * 100));
    $('headerGreeting').textContent = `Hi, ${state.profile.name}`;
    $('headerGoalStatus').textContent = `${fmtDuration(todayMin)} / ${fmtGoalHours(state.timer.dailyGoalHours)} goal`;
    $('dailyPctText').textContent = `${pct}%`;
    $('dailyMinutesText').innerHTML = `${fmtDuration(todayMin)} <small>/ ${fmtGoalHours(state.timer.dailyGoalHours)}</small>`;
    $('dailyProgressFill').style.width = `${pct}%`;
  }

  /* ROOMS & STRICT BREAK-ONLY CHAT */
  function getActiveRoom() {
    let r = state.rooms.find(x => x.code === state.activeRoomCode);
    if (!r) { r = state.rooms[0]; state.activeRoomCode = r.code; }
    if (!Array.isArray(r.materials)) r.materials = [];
    if (!Array.isArray(r.messages)) r.messages = [];
    return r;
  }

  function addSystemMessage(text) {
    const room = getActiveRoom();
    room.messages.push({ sender: 'System', text, system: true, ts: nowHHMM() });
    if (room.messages.length > 60) room.messages.shift();
    saveState();
  }

  function nowHHMM() {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  function triggerBuddyBreakMessage() {
    if (!isBreakPhase() || state.relayUrl) return;
    const room = getActiveRoom();
    const buddy = room.members[Math.floor(Math.random() * room.members.length)];
    if (!buddy) return;
    setTimeout(() => {
      if (!isBreakPhase()) return;
      room.messages.push({
        sender: buddy.name,
        avatar: buddy.emoji,
        text: BUDDY_REPLIES[Math.floor(Math.random() * BUDDY_REPLIES.length)],
        ts: nowHHMM()
      });
      saveState();
      renderChatMessages();
    }, 1800);
  }

  function renderRooms() {
    const tabs = $('roomTabsContainer');
    tabs.innerHTML = '';
    state.rooms.forEach(r => {
      const b = document.createElement('button');
      b.className = `room-tab ${r.code === state.activeRoomCode ? 'active' : ''}`;
      b.textContent = r.code;
      b.onclick = () => {
        state.activeRoomCode = r.code;
        replyDraft = null;
        typingUsers = {};
        renderReplyPreview();
        renderTypingIndicator();
        saveState();
        renderRooms();
        if (state.relayUrl) joinOrConnectRelay();
      };
      tabs.appendChild(b);
    });

    const room = getActiveRoom();
    $('activeRoomCode').textContent = room.code;
    $('activeRoomName').textContent = room.name;

    const note = $('roomModeNote');
    if (state.relayUrl && relaySocket && relaySocket.readyState === 1) {
      const onlineCount = Math.max(1, liveMembers.length);
      note.innerHTML = `<span class="status-dot live"></span> Live Room Connected • ${onlineCount} online (Break-only chat &amp; notes)`;
    } else if (state.relayUrl && relayStatus === 'connecting') {
      note.innerHTML = `<span class="status-dot demo"></span> Connecting to ${escapeHtml(state.relayUrl)}...`;
    } else if (state.relayUrl && relayStatus === 'error') {
      note.innerHTML = `<span class="status-dot demo"></span> Relay unreachable — tap Sync to check IP or host a Wi-Fi room`;
    } else {
      note.innerHTML = `<span class="status-dot demo"></span> Local Room • Tap <strong>Sync</strong> to Host on Wi-Fi or join friends across .exe / .apk / Linux`;
    }

    const strip = $('roomMembersStrip');
    strip.innerHTML = '';
    // Add user first
    const meCard = document.createElement('div');
    meCard.className = 'member-pill';
    const meAvatar = state.profile.avatarPhoto
      ? `<span class="member-photo-ava" style="background-image:url(${state.profile.avatarPhoto})"></span>`
      : state.profile.avatar;
    const myMailSub = (state.account && state.account.email) ? ` • ${state.account.email.split('@')[0]}` : '';
    meCard.innerHTML = `<div class="member-avatar">${meAvatar}<span class="member-state-dot ${isBreakPhase() ? 'break' : 'focus'}"></span></div>
      <div class="member-name">${escapeHtml(state.profile.name)} (You)</div>
      <div class="member-min">${state.stats.dailyLog[todayStr()] || 0}m • ${isBreakPhase() ? 'Break' : 'Focus'}${escapeHtml(myMailSub)}</div>`;
    strip.appendChild(meCard);

    const isLiveConnected = !!(state.relayUrl && relaySocket && relaySocket.readyState === 1);
    const displayMembers = isLiveConnected
      ? liveMembers.filter(m => !(m.name === state.profile.name && (m.email || '') === ((state.account && state.account.email) || '')))
      : room.members;

    displayMembers.forEach(m => {
      const card = document.createElement('div');
      card.className = 'member-pill';
      card.innerHTML = `<div class="member-avatar">${escapeHtml(m.emoji || '🎓')}<span class="member-state-dot ${m.status === 'break' ? 'break' : 'focus'}"></span></div>
        <div class="member-name">${escapeHtml(m.name || 'Friend')}</div>
        <div class="member-min">${m.min || 0}m • ${m.status === 'break' ? 'Break' : 'Focus'}</div>`;
      strip.appendChild(card);
    });

    renderChatLockState();
    renderChatMessages();
    renderMaterials();
  }

  function renderChatLockState() {
    const unlocked = isBreakPhase();
    const wrap = $('chatComposerWrap');
    const nWrap = $('notesComposerWrap');
    const icon = $('chatHeaderIcon');
    wrap.classList.toggle('unlocked', unlocked);
    if (nWrap) nWrap.classList.toggle('unlocked', unlocked);
    icon.textContent = unlocked ? '💬' : '🔒';
    icon.classList.toggle('unlocked', unlocked);
    $('chatInput').disabled = !unlocked;
    $('chatSendBtn').disabled = !unlocked;
    if ($('btnChatAttach')) $('btnChatAttach').disabled = !unlocked;
    if ($('btnShareNoteModal')) $('btnShareNoteModal').disabled = !unlocked;
    if ($('btnShareLinkModal')) $('btnShareLinkModal').disabled = !unlocked;
    if ($('btnUploadMaterial')) $('btnUploadMaterial').disabled = !unlocked;
    document.querySelectorAll('.qchat-chip').forEach(c => { c.disabled = !unlocked; });
    if (!unlocked) {
      replyDraft = null;
      renderReplyPreview();
    }
    $('btnJumpToBreak').textContent = unlocked ? 'Back to Focus' : 'Start Break';

    if (unlocked) {
      $('chatLockTitle').textContent = 'Break Time — Chat & Sharing Open ☕';
      $('chatLockSubtitle').textContent = `Open for ${fmtMMSS(remainingSec)} — locks when Focus starts`;
    } else {
      $('chatLockTitle').textContent = 'Chat & Notes Locked for Focus';
      $('chatLockSubtitle').textContent = running
        ? `Unlocks automatically in ${fmtMMSS(remainingSec)}`
        : `Unlocks automatically during your ${fmtDuration(state.timer.breakMin)} break`;
      const lockMsg = running
        ? `Break unlocks in ${fmtMMSS(remainingSec)}`
        : `Start your ${fmtDuration(state.timer.breakMin)} break to chat & share`;
      $('chatUnlockCountdown').textContent = lockMsg;
      if ($('notesUnlockCountdown')) $('notesUnlockCountdown').textContent = lockMsg;
    }
  }

  function fmtBytes(bytes) {
    if (!bytes || bytes < 1024) return `${bytes || 0} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function renderMaterials() {
    const list = $('materialsList');
    const badge = $('notesCountBadge');
    if (!list) return;
    const room = getActiveRoom();
    if (badge) badge.textContent = String(room.materials.length);
    list.innerHTML = '';
    if (!room.materials.length) {
      list.innerHTML = `<div class="sub-text" style="text-align:center;padding:24px 10px;">No notes or study materials yet.<br/>Share notes, links, or files during break time! 📚</div>`;
      return;
    }
    room.materials.forEach((m, idx) => {
      const card = document.createElement('div');
      card.className = 'material-card';
      const badgeCls = m.kind === 'file' ? 'file' : m.kind === 'link' ? 'link' : '';
      const badgeLabel = m.kind === 'file' ? (m.fileSize ? `FILE • ${fmtBytes(m.fileSize)}` : 'FILE') : m.kind === 'link' ? 'LINK' : 'NOTE';
      const imgHtml = (m.kind === 'file' && m.dataUrl && m.mime && m.mime.startsWith('image/'))
        ? `<img class="material-preview-img" src="${m.dataUrl}" alt="${escapeHtml(m.title)}" />`
        : '';
      const bodyText = m.body ? `<div class="material-body">${escapeHtml(m.body)}</div>` : '';
      const urlText = m.url ? `<div class="material-body" style="color:var(--accent);">${escapeHtml(m.url)}</div>` : '';
      card.innerHTML = `
        <div class="material-head">
          <div class="material-title-row"><span>${escapeHtml(m.title)}</span></div>
          <span class="material-badge ${badgeCls}">${escapeHtml(badgeLabel)}</span>
        </div>
        <div class="material-meta">${escapeHtml(m.avatar || '🎓')} ${escapeHtml(m.sender || 'Member')} • ${escapeHtml(m.ts || '')}</div>
        ${imgHtml}${urlText}${bodyText}
        <div class="material-actions"></div>
      `;
      const actions = card.querySelector('.material-actions');
      if (m.kind === 'link' && m.url) {
        const openBtn = document.createElement('button');
        openBtn.type = 'button';
        openBtn.className = 'mini-chip-btn accent';
        openBtn.textContent = 'Open Link ↗';
        openBtn.onclick = () => {
          if (Native && Native.openExternal) Native.openExternal(m.url);
          else window.open(m.url, '_blank', 'noopener,noreferrer');
        };
        actions.appendChild(openBtn);
      }
      if (m.kind === 'file' && m.dataUrl) {
        const dlBtn = document.createElement('button');
        dlBtn.type = 'button';
        dlBtn.className = 'mini-chip-btn accent';
        dlBtn.textContent = 'Download ↓';
        dlBtn.onclick = () => {
          try {
            const a = document.createElement('a');
            a.href = m.dataUrl;
            a.download = m.fileName || m.title || 'study-material';
            document.body.appendChild(a);
            a.click();
            a.remove();
          } catch (e) {
            showToast('Unable to download file on this device', '⚠️');
          }
        };
        actions.appendChild(dlBtn);
      }
      if (m.body || m.url) {
        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'mini-chip-btn';
        copyBtn.textContent = 'Copy';
        copyBtn.onclick = () => {
          const txt = [m.title, m.url, m.body].filter(Boolean).join('\n');
          if (Native && Native.shareText) Native.shareText(txt);
          else if (navigator.clipboard) navigator.clipboard.writeText(txt).catch(() => {});
          showToast('Copied to clipboard!', '📋');
        };
        actions.appendChild(copyBtn);
      }
      if (m.me) {
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'mini-chip-btn';
        delBtn.textContent = 'Delete';
        delBtn.onclick = () => {
          if (!isBreakPhase()) {
            showToast('Changes to study room materials are break-only!', '🔒');
            return;
          }
          room.materials.splice(idx, 1);
          saveState();
          renderMaterials();
        };
        actions.appendChild(delBtn);
      }
      list.appendChild(card);
    });
  }

  function addSharedMaterial(mat) {
    if (!isBreakPhase()) {
      showToast('Sharing notes & materials is strictly allowed during breaks only!', '🔒');
      return false;
    }
    const room = getActiveRoom();
    const payload = {
      id: `mat-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      sender: state.profile.name,
      email: (state.account && state.account.email) || '',
      avatar: state.profile.avatar,
      ts: nowHHMM(),
      me: true,
      room: room.code,
      ...mat
    };
    room.materials.unshift(payload);
    if (room.materials.length > 40) room.materials.length = 40;
    const icon = payload.kind === 'file' ? '📎' : payload.kind === 'link' ? '🔗' : '📝';
    room.messages.push({ sender: 'System', text: `${icon} ${state.profile.name} shared: ${payload.title}`, system: true, ts: nowHHMM() });
    if (room.messages.length > 60) room.messages.shift();
    state.stats.notesShared = (state.stats.notesShared || 0) + 1;
    state.stats.xp += 4;
    saveState();
    renderMaterials();
    renderChatMessages();
    renderHeaderAndGoal();
    const wireMsg = { type: 'material', ...payload, me: false };
    queueOrSendWire(wireMsg);
    if (roomChannel) {
      try { roomChannel.postMessage(wireMsg); } catch (err) {}
    }
    showToast(`Shared ${payload.kind} to ${room.code}! (+4 XP)`, icon);
    return true;
  }

  const QUICK_REACTIONS = ['❤️', '🔥', '👍', '☕'];

  function myActorKey() {
    return (state.account && state.account.email) || state.profile.name;
  }

  function isOwnMessage(m) {
    if (m.me) return true;
    const myEmail = (state.account && state.account.email) || '';
    if (myEmail && m.email) return m.email.toLowerCase() === myEmail.toLowerCase();
    return false;
  }

  function updateUnreadBadge() {
    const badge = $('roomsUnreadBadge');
    if (!badge) return;
    if (unreadRoomMsgs > 0) {
      badge.textContent = unreadRoomMsgs > 99 ? '99+' : String(unreadRoomMsgs);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  function renderReplyPreview() {
    const bar = $('replyPreviewBar');
    if (!bar) return;
    if (!replyDraft) {
      bar.classList.add('hidden');
      return;
    }
    $('replyPreviewText').textContent = `↩ ${replyDraft.sender}: ${replyDraft.text.slice(0, 60)}`;
    bar.classList.remove('hidden');
  }

  function renderTypingIndicator() {
    const el = $('typingIndicatorBar');
    if (!el) return;
    const now = Date.now();
    const names = Object.keys(typingUsers).filter(n => typingUsers[n] > now);
    if (!names.length) {
      el.classList.add('hidden');
      el.textContent = '';
      return;
    }
    el.classList.remove('hidden');
    el.textContent = names.length === 1
      ? `${names[0]} is typing…`
      : `${names.slice(0, 2).join(', ')} are typing…`;
  }

  function sendTypingSignal(active) {
    if (!isBreakPhase() || !relaySocket || relaySocket.readyState !== 1) return;
    const now = Date.now();
    if (active && now - lastTypingSentMs < 1800) return;
    lastTypingSentMs = now;
    try {
      relaySocket.send(JSON.stringify({ type: 'typing', room: state.activeRoomCode, active: !!active }));
    } catch (e) {}
  }

  function toggleReaction(msgId, emoji) {
    if (!isBreakPhase()) {
      showToast('Reactions unlock during break time!', '🔒');
      return;
    }
    if (!msgId) return;
    const room = getActiveRoom();
    const target = room.messages.find(m => m.id === msgId);
    if (target) {
      target.reactions = target.reactions || {};
      const actor = myActorKey();
      const arr = Array.isArray(target.reactions[emoji]) ? target.reactions[emoji].slice() : [];
      const idx = arr.indexOf(actor);
      if (idx >= 0) arr.splice(idx, 1);
      else arr.push(actor);
      if (arr.length) target.reactions[emoji] = arr;
      else delete target.reactions[emoji];
      saveState();
      renderChatMessages();
    }
    if (relaySocket && relaySocket.readyState === 1) {
      try { relaySocket.send(JSON.stringify({ type: 'react', room: state.activeRoomCode, msgId, emoji })); } catch (e) {}
    }
  }

  function deleteChatMessage(msgId) {
    if (!isBreakPhase()) {
      showToast('Message editing unlocks during break time!', '🔒');
      return;
    }
    const room = getActiveRoom();
    const idx = room.messages.findIndex(m => m.id === msgId);
    if (idx < 0) return;
    room.messages.splice(idx, 1);
    saveState();
    renderChatMessages();
    if (relaySocket && relaySocket.readyState === 1) {
      try { relaySocket.send(JSON.stringify({ type: 'delete_msg', room: state.activeRoomCode, msgId })); } catch (e) {}
    }
  }

  function renderChatMessages() {
    const list = $('chatMessagesList');
    const room = getActiveRoom();
    list.innerHTML = '';
    const actor = myActorKey();
    room.messages.forEach(m => {
      const el = document.createElement('div');
      if (m.system) {
        el.className = 'msg-bubble system';
        el.textContent = m.text;
      } else {
        const isMe = isOwnMessage(m);
        el.className = `msg-bubble ${isMe ? 'me' : ''}`;
        const replyHtml = m.replyTo
          ? `<div class="msg-reply-quote">↩ <strong>${escapeHtml(m.replyTo.sender || '')}:</strong> ${escapeHtml(String(m.replyTo.text || '').slice(0, 72))}</div>`
          : '';
        const tickHtml = isMe
          ? `<span class="msg-status-tick ${m.delivered ? 'delivered' : ''}">${m.delivered ? '✓✓' : '✓'}</span>`
          : '';
        el.innerHTML = `
          ${replyHtml}
          <div class="msg-meta"><span>${escapeHtml(m.avatar || '')} ${escapeHtml(m.sender)}</span><span>${escapeHtml(m.ts || '')}${tickHtml}</span></div>
          <div class="msg-text">${escapeHtml(m.text)}</div>
          <div class="msg-footer">
            <div class="msg-reactions"></div>
            <div class="msg-actions"></div>
          </div>
        `;
        const reactWrap = el.querySelector('.msg-reactions');
        const reactions = (m.reactions && typeof m.reactions === 'object') ? m.reactions : {};
        Object.keys(reactions).forEach(emo => {
          const users = Array.isArray(reactions[emo]) ? reactions[emo] : [];
          if (!users.length) return;
          const rp = document.createElement('button');
          rp.type = 'button';
          rp.className = `react-pill ${users.includes(actor) ? 'mine' : ''}`;
          rp.textContent = `${emo} ${users.length}`;
          rp.onclick = () => toggleReaction(m.id, emo);
          reactWrap.appendChild(rp);
        });
        const actWrap = el.querySelector('.msg-actions');
        if (m.id) {
          QUICK_REACTIONS.forEach(emo => {
            const rb = document.createElement('button');
            rb.type = 'button';
            rb.className = 'msg-act-btn';
            rb.textContent = emo;
            rb.title = `React ${emo}`;
            rb.onclick = () => toggleReaction(m.id, emo);
            actWrap.appendChild(rb);
          });
          const repBtn = document.createElement('button');
          repBtn.type = 'button';
          repBtn.className = 'msg-act-btn';
          repBtn.textContent = '↩';
          repBtn.title = 'Reply';
          repBtn.onclick = () => {
            if (!isBreakPhase()) { showToast('Replies unlock on break!', '🔒'); return; }
            replyDraft = { id: m.id, sender: m.sender, text: m.text };
            renderReplyPreview();
            $('chatInput').focus();
          };
          actWrap.appendChild(repBtn);
          if (isMe) {
            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'msg-act-btn';
            delBtn.textContent = '🗑';
            delBtn.title = 'Delete message';
            delBtn.onclick = () => deleteChatMessage(m.id);
            actWrap.appendChild(delBtn);
          }
        }
      }
      list.appendChild(el);
    });
    list.scrollTop = list.scrollHeight;
  }

  function queueOrSendWire(wireMsg) {
    if (relaySocket && relaySocket.readyState === 1) {
      try {
        relaySocket.send(JSON.stringify(wireMsg));
        return true;
      } catch (err) {}
    }
    if (state.relayUrl) {
      pendingOutbox.push(wireMsg);
      if (pendingOutbox.length > 40) pendingOutbox.shift();
    }
    return false;
  }

  function flushOutbox() {
    if (!relaySocket || relaySocket.readyState !== 1 || !pendingOutbox.length) return;
    const copy = pendingOutbox.slice();
    pendingOutbox = [];
    copy.forEach(item => {
      try { relaySocket.send(JSON.stringify(item)); } catch (err) { pendingOutbox.push(item); }
    });
  }

  function sendChatTextDirect(rawText) {
    if (!isBreakPhase()) {
      showToast('Group texting is strictly enabled during breaks only!', '🔒');
      return;
    }
    const text = String(rawText || '').trim();
    if (!text) return;
    sendTypingSignal(false);
    const room = getActiveRoom();
    const payload = {
      id: `msg-${Date.now()}-${Math.floor(Math.random() * 999)}`,
      sender: state.profile.name,
      email: (state.account && state.account.email) || '',
      avatar: state.profile.avatar,
      text,
      ts: nowHHMM(),
      me: true,
      delivered: false,
      reactions: {},
      replyTo: replyDraft ? { id: replyDraft.id, sender: replyDraft.sender, text: replyDraft.text } : null,
      room: room.code
    };
    replyDraft = null;
    renderReplyPreview();
    room.messages.push(payload);
    if (room.messages.length > 100) room.messages.shift();
    state.stats.breakMsgs = (state.stats.breakMsgs || 0) + 1;
    state.stats.xp += 2;
    saveState();
    checkBadges();
    renderChatMessages();

    const wireMsg = { type: 'chat', ...payload, me: false };
    const sentLive = queueOrSendWire(wireMsg);
    if (!sentLive && !state.relayUrl) {
      triggerBuddyBreakMessage();
    }
    if (roomChannel) {
      try { roomChannel.postMessage(wireMsg); } catch (err) {}
    }
  }

  function sendChatMessage(e) {
    e.preventDefault();
    const val = $('chatInput').value;
    $('chatInput').value = '';
    sendChatTextDirect(val);
  }

  function handleIncomingRoomEvent(msg, fromBroadcast) {
    if (!msg || typeof msg !== 'object') return;
    if (msg.room && msg.room.toUpperCase() !== state.activeRoomCode.toUpperCase()) return;
    const room = getActiveRoom();
    if (msg.type === 'room_state') {
      if (Array.isArray(msg.members)) liveMembers = msg.members;
      if (Array.isArray(msg.messages) && msg.messages.length) {
        const knownIds = new Set(room.messages.map(x => x.id).filter(Boolean));
        const knownSys = new Set(room.messages.filter(x => x.system).map(x => `${x.sender}|${x.ts}|${x.text}`));
        msg.messages.forEach(m => {
          if (m.system) {
            const key = `${m.sender}|${m.ts}|${m.text}`;
            if (!knownSys.has(key)) { room.messages.push(m); knownSys.add(key); }
          } else if (!m.id || !knownIds.has(m.id)) {
            room.messages.push({ ...m, me: isOwnMessage(m), delivered: true });
            if (m.id) knownIds.add(m.id);
          }
        });
        if (room.messages.length > 120) room.messages = room.messages.slice(-120);
      }
      if (Array.isArray(msg.materials) && msg.materials.length) {
        const known = new Set(room.materials.map(x => x.id).filter(Boolean));
        msg.materials.forEach(m => {
          if (!m.id || !known.has(m.id)) {
            room.materials.push({ ...m, me: isOwnMessage(m) });
            if (m.id) known.add(m.id);
          }
        });
        if (room.materials.length > 40) room.materials = room.materials.slice(0, 40);
      }
      saveState();
      renderRooms();
    } else if (msg.type === 'presence' && Array.isArray(msg.members)) {
      liveMembers = msg.members;
      renderRooms();
    } else if (msg.type === 'typing' && msg.name) {
      if (msg.active) typingUsers[msg.name] = Date.now() + 3600;
      else delete typingUsers[msg.name];
      renderTypingIndicator();
      if (!typingClearTimer) {
        typingClearTimer = setInterval(() => {
          const now = Date.now();
          let any = false;
          Object.keys(typingUsers).forEach(k => {
            if (typingUsers[k] <= now) delete typingUsers[k];
            else any = true;
          });
          renderTypingIndicator();
          if (!any) { clearInterval(typingClearTimer); typingClearTimer = null; }
        }, 1000);
      }
    } else if (msg.type === 'ack' && msg.id) {
      const target = room.messages.find(x => x.id === msg.id);
      if (target) {
        target.delivered = true;
        saveState();
        renderChatMessages();
      }
    } else if (msg.type === 'react' && msg.msgId && msg.reactions) {
      const target = room.messages.find(x => x.id === msg.msgId);
      if (target) {
        target.reactions = msg.reactions;
        saveState();
        renderChatMessages();
      }
    } else if (msg.type === 'delete_msg' && msg.msgId) {
      const idx = room.messages.findIndex(x => x.id === msg.msgId);
      if (idx >= 0) {
        room.messages.splice(idx, 1);
        saveState();
        renderChatMessages();
      }
    } else if (msg.type === 'chat' && msg.text) {
      if (msg.id && room.messages.some(x => x.id === msg.id)) return;
      delete typingUsers[msg.sender];
      renderTypingIndicator();
      room.messages.push({ ...msg, me: isOwnMessage(msg), delivered: true });
      if (room.messages.length > 120) room.messages.shift();
      saveState();
      renderChatMessages();
      const activeView = document.querySelector('.tab-view.active');
      if (!activeView || activeView.id !== 'view-rooms') {
        unreadRoomMsgs += 1;
        updateUnreadBadge();
      }
    } else if (msg.type === 'material' && msg.title) {
      if (msg.id && room.materials.some(x => x.id === msg.id)) return;
      room.materials.unshift({ ...msg, me: isOwnMessage(msg) });
      if (room.materials.length > 40) room.materials.length = 40;
      saveState();
      renderMaterials();
      if (!fromBroadcast) showToast(`${msg.sender || 'Friend'} shared: ${msg.title}`, '📚');
    }
  }

  function joinOrConnectRelay() {
    if (relaySocket && relaySocket.readyState === 1) {
      try {
        relaySocket.send(JSON.stringify({
          type: 'join',
          room: state.activeRoomCode,
          name: state.profile.name,
          email: (state.account && state.account.email) || '',
          avatar: state.profile.avatar,
          status: isBreakPhase() ? 'break' : 'focus',
          min: state.stats.dailyLog[todayStr()] || 0
        }));
        return;
      } catch (e) {}
    }
    connectRelay();
  }

  function connectRelay() {
    if (relayReconnectTimer) { clearTimeout(relayReconnectTimer); relayReconnectTimer = null; }
    if (relaySocket) { try { relaySocket.onclose = null; relaySocket.close(); } catch (e) {} relaySocket = null; }
    liveMembers = [];
    if (!state.relayUrl) {
      relayStatus = 'idle';
      relayReconnectAttempts = 0;
      renderRooms();
      return;
    }
    state.relayUrl = normalizeRelayUrl(state.relayUrl);
    relayStatus = 'connecting';
    renderRooms();
    try {
      relaySocket = new WebSocket(state.relayUrl);
      relaySocket.onopen = () => {
        relayStatus = 'connected';
        relayReconnectAttempts = 0;
        relaySocket.send(JSON.stringify({
          type: 'join',
          room: state.activeRoomCode,
          name: state.profile.name,
          email: (state.account && state.account.email) || '',
          avatar: state.profile.avatar,
          status: isBreakPhase() ? 'break' : 'focus',
          min: state.stats.dailyLog[todayStr()] || 0
        }));
        flushOutbox();
        renderRooms();
        showToast('Connected to live study room!', '🟢');
      };
      relaySocket.onmessage = ev => {
        try {
          handleIncomingRoomEvent(JSON.parse(ev.data), false);
        } catch (err) {}
      };
      relaySocket.onclose = () => {
        relayStatus = state.relayUrl ? 'error' : 'idle';
        renderRooms();
        if (state.relayUrl) {
          relayReconnectAttempts = Math.min(relayReconnectAttempts + 1, 6);
          const delayMs = Math.min(20000, 2000 * Math.pow(1.6, relayReconnectAttempts - 1));
          relayReconnectTimer = setTimeout(() => {
            if (state.relayUrl && (!relaySocket || relaySocket.readyState > 1)) connectRelay();
          }, delayMs);
        }
      };
      relaySocket.onerror = () => {
        relayStatus = 'error';
        renderRooms();
      };
    } catch (e) {
      relayStatus = 'error';
      renderRooms();
      showToast('Invalid WebSocket URL (use ws://IP:8787/ws or wss://...)', '⚠️');
    }
  }

  window.spRelayHostEvent = function (info) {
    if (!info || !info.ok) return;
    const urls = Array.isArray(info.urls) ? info.urls : [];
    const box = $('relayHostedUrls');
    if (box) {
      box.classList.remove('hidden');
      box.textContent = urls.join('\n');
      box.onclick = () => {
        const first = urls[0] || '';
        if (first && Native && Native.shareText) Native.shareText(first);
        else if (first && navigator.clipboard) navigator.clipboard.writeText(first).catch(() => {});
        showToast('Copied room host URL!', '📋');
      };
    }
    if ($('btnStopLanRelay')) $('btnStopLanRelay').classList.remove('hidden');
    if (urls[0]) {
      state.relayUrl = urls[0];
      if ($('inputRelayUrl')) $('inputRelayUrl').value = urls[0];
      saveState();
      connectRelay();
    }
    showToast('LAN Room Host started! Share the ws:// URL with friends', '📡');
  };

  /* MUSIC STUDIO & YT MUSIC */
  function renderMusicUI() {
    const tr = window.AudioEngine.getTrack();
    const playing = window.AudioEngine.isPlaying();
    $('vinylEmoji').textContent = tr.emoji;
    $('nowPlayingTitle').textContent = tr.name;
    $('nowPlayingDesc').textContent = tr.desc;
    $('miniTrackName').textContent = tr.name;
    $('miniTrackState').textContent = playing ? 'Playing • Ad-Free' : 'Tap to play • Ad-Free';
    $('miniEqBars').classList.toggle('playing', playing);
    $('vinylDisc').classList.toggle('spinning', playing);
    $('musicPlaySvg').innerHTML = playing
      ? '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>'
      : '<path d="M8 5v14l11-7z"/>';

    $('masterVolSlider').value = state.musicVolume;
    $('masterVolVal').textContent = `${state.musicVolume}%`;
    const boostBadge = $('volBoostBadge');
    if (boostBadge) boostBadge.classList.toggle('hidden', state.musicVolume <= 100);
    document.querySelectorAll('.vol-preset-btn').forEach(btn => {
      btn.classList.toggle('active', Number(btn.dataset.vol) === Number(state.musicVolume));
    });

    const list = $('lofiTrackList');
    list.innerHTML = '';
    window.AudioEngine.TRACKS.forEach((t, idx) => {
      const item = document.createElement('div');
      item.className = `track-item ${idx === window.AudioEngine.getTrackIndex() ? 'active' : ''}`;
      const mcTag = t.category === 'minecraft' ? '<span class="track-mc-tag">MINECRAFT</span>' : '';
      item.innerHTML = `<div><div class="track-item-title">${t.emoji} ${t.name}${mcTag}</div><div class="track-item-desc">${t.desc}</div></div>
        <span class="track-item-badge">${idx === window.AudioEngine.getTrackIndex() && playing ? 'PLAYING' : 'PLAY'}</span>`;
      item.onclick = () => {
        window.AudioEngine.setTrack(idx, true);
        state.stats.musicPlays = (state.stats.musicPlays || 0) + 1;
        saveState();
        checkBadges();
        renderMusicUI();
      };
      list.appendChild(item);
    });

    const mixer = $('ambientMixerList');
    mixer.innerHTML = '';
    window.AudioEngine.AMBIENT_DEFS.forEach(a => {
      const val = state.ambient[a.id] || 0;
      const row = document.createElement('div');
      row.className = 'mixer-row';
      row.innerHTML = `<span class="mixer-name">${a.emoji} ${a.name}</span>
        <input type="range" min="0" max="100" value="${val}" data-amb="${a.id}" />
        <span class="slider-val" id="ambVal-${a.id}">${val}%</span>`;
      row.querySelector('input').oninput = e => {
        const v = Number(e.target.value);
        state.ambient[a.id] = v;
        window.AudioEngine.setAmbient(a.id, v);
        $(`ambVal-${a.id}`).textContent = `${v}%`;
        saveState();
      };
      mixer.appendChild(row);
    });

    const qGrid = $('ytQuickLinks');
    qGrid.innerHTML = '';
    YT_QUICK_LINKS.forEach(q => {
      const btn = document.createElement('button');
      btn.className = 'yt-pill-btn';
      btn.innerHTML = `<span>${q.icon}</span><span>${q.label}</span>`;
      btn.onclick = () => openYtMusicUrl(q.url, q.label, true);
      qGrid.appendChild(btn);
    });

    const saved = $('ytSavedLinks');
    saved.innerHTML = '';
    state.ytSaved.forEach((s, idx) => {
      const info = parseYouTubeTarget(s.url);
      const canEmbed = !!(info && info.embedUrl);
      const row = document.createElement('div');
      row.className = 'yt-saved-item';
      row.innerHTML = `<span class="yt-saved-link">${canEmbed ? '🎬' : '▶️'} ${escapeHtml(s.title)}</span>
        <button type="button" class="yt-ext-btn" title="Open in YouTube / YT Music" aria-label="Open externally">↗</button>
        <button type="button" class="yt-del-btn" aria-label="Delete">✕</button>`;
      row.querySelector('.yt-saved-link').onclick = () => playOrOpenYt(s.url, s.title);
      row.querySelector('.yt-ext-btn').onclick = () => openYtMusicUrl(info ? info.url : s.url, s.title, true);
      row.querySelector('.yt-del-btn').onclick = () => {
        state.ytSaved.splice(idx, 1);
        saveState();
        renderMusicUI();
      };
      saved.appendChild(row);
    });
  }

  function closeYtEmbed() {
    const box = $('ytEmbedBox');
    const frame = $('ytEmbedFrame');
    if (frame) frame.src = 'about:blank';
    if (box) box.classList.add('hidden');
    activeYtExternalUrl = '';
  }

  function playOrOpenYt(rawInput, label) {
    const info = parseYouTubeTarget(rawInput);
    if (!info) {
      showToast('Paste a YouTube link or search query', '⚠️');
      return;
    }
    if (info.embedUrl) {
      // Pause built-in Lo-Fi so audio streams never overlap
      if (window.AudioEngine && window.AudioEngine.isPlaying()) {
        window.AudioEngine.pause();
        renderMusicUI();
      }
      activeYtExternalUrl = info.url;
      $('ytEmbedTitle').textContent = label || (info.kind === 'playlist' ? 'YouTube Playlist' : 'YouTube Player');
      $('ytEmbedFrame').src = info.embedUrl;
      $('ytEmbedBox').classList.remove('hidden');
      showToast(isStrictLocked() ? 'Playing in-app (Focus Lock stays ON)' : 'Playing in YouTube player', '🎬');
      return;
    }
    openYtMusicUrl(info.url, label || info.label, true);
  }

  function openYtMusicUrl(url, label, forceExternal) {
    if (!forceExternal) {
      playOrOpenYt(url, label);
      return;
    }
    if (isStrictLocked()) {
      showToast('Strict Focus Lock active — paste a YouTube video/playlist link to play in-app!', '🔒');
      return;
    }
    const info = parseYouTubeTarget(url);
    const target = info ? info.url : url;
    if (Native && Native.openYtMusic) {
      Native.openYtMusic(target);
    } else {
      const win = window.open(target, '_blank', 'noopener,noreferrer');
      if (!win) showToast('Popup blocked — allow popups to open YouTube Music', '⚠️');
    }
    showToast('Opening YouTube Music...', '▶️');
  }

  /* AWARDS, SCOREBOARD & LEADERBOARD */
  function checkBadges() {
    const s = state.stats;
    BADGE_DEFS.forEach(b => {
      if (s.unlockedBadges.includes(b.id)) return;
      const val = s[b.key] || 0;
      if (val >= b.goal) {
        s.unlockedBadges.push(b.id);
        s.xp += 35;
        saveState();
        showToast(`Achievement Unlocked: ${b.title}! (+35 XP)`, b.icon);
      }
    });
  }

  function renderAwards() {
    const s = state.stats;
    const lv = getLevel(s.xp);
    $('awardsXpPill').textContent = `${s.xp} XP`;
    $('statTotalHours').textContent = `${(s.totalMinutes / 60).toFixed(1)}h`;
    $('statSessions').textContent = `${s.sessions}`;
    $('statStreak').textContent = `${s.streak}d`;
    $('statLevel').textContent = `Lv.${lv}`;

    // 7-Day Bar Chart
    const chart = $('weeklyBarChart');
    chart.innerHTML = '';
    const days = [];
    let maxM = 30;
    let weekTotal = 0;
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const mins = s.dailyLog[key] || 0;
      weekTotal += mins;
      if (mins > maxM) maxM = mins;
      days.push({ lbl: d.toLocaleDateString([], { weekday: 'short' }).slice(0, 2), mins });
    }
    $('weekTotalLabel').textContent = `${weekTotal}m this week`;
    days.forEach(d => {
      const hPct = Math.max(6, Math.round((d.mins / maxM) * 86));
      const col = document.createElement('div');
      col.className = 'bar-col';
      col.innerHTML = `<span class="bar-val">${d.mins ? d.mins + 'm' : ''}</span><div class="bar-rect" style="height:${hPct}px"></div><span class="bar-day">${d.lbl}</span>`;
      chart.appendChild(col);
    });

    // Recent Logs
    const logList = $('sessionLogList');
    logList.innerHTML = '';
    if (!s.recentLogs.length) {
      logList.innerHTML = `<div class="sub-text" style="text-align:center;padding:12px;">Complete your first 30m focus sprint to see logs here!</div>`;
    } else {
      s.recentLogs.slice(0, 8).forEach(l => {
        const el = document.createElement('div');
        el.className = 'log-item';
        el.innerHTML = `<div class="log-item-left"><strong>${l.minutes}m Focus Sprint</strong><span>${l.date} • ${l.ts} • ${l.room}</span></div><span class="log-xp">+${l.xp} XP</span>`;
        logList.appendChild(el);
      });
    }

    // Leaderboard (Live Study Room members + Saved Accounts + Practice Buddies fallback)
    const mult = activeLbMode === 'daily' ? 1 : activeLbMode === 'weekly' ? 4.5 : 14;
    const myScore = activeLbMode === 'daily'
      ? (s.dailyLog[todayStr()] || 0)
      : activeLbMode === 'weekly' ? weekTotal : s.totalMinutes;

    const rosterMap = new Map();
    const addEntry = (key, entry) => {
      const existing = rosterMap.get(key);
      if (!existing || entry.mins > existing.mins) rosterMap.set(key, entry);
    };

    addEntry('me', {
      name: `${state.profile.name} (You)`,
      avatar: state.profile.avatar,
      avatarPhoto: state.profile.avatarPhoto || '',
      pet: state.pet.name,
      mins: myScore,
      me: true,
      live: true
    });

    // Include real saved accounts on this device
    try {
      const savedAccts = JSON.parse(localStorage.getItem('studypost_accounts_v1') || '{}');
      Object.values(savedAccts).forEach(acc => {
        if (!acc || !acc.email) return;
        if (state.account && acc.email === state.account.email) return;
        const st = acc.stats || {};
        const accScore = activeLbMode === 'daily'
          ? ((st.dailyLog && st.dailyLog[todayStr()]) || 0)
          : activeLbMode === 'weekly' ? (st.weekMinutes || st.totalMinutes || 0) : (st.totalMinutes || 0);
        addEntry(`acct:${acc.email}`, {
          name: acc.name || acc.email.split('@')[0],
          avatar: acc.avatar || '🎓',
          avatarPhoto: acc.avatarPhoto || '',
          pet: acc.petName || 'Mochi',
          mins: accScore,
          live: true
        });
      });
    } catch (e) {}

    // Include live Study Room participants
    if (Array.isArray(liveMembers)) {
      liveMembers.forEach(m => {
        if (!m || !m.name) return;
        if (m.name === state.profile.name && (m.email || '') === ((state.account && state.account.email) || '')) return;
        addEntry(`live:${m.email || m.name}`, {
          name: `${m.name} (Room)`,
          avatar: m.emoji || '🎓',
          avatarPhoto: '',
          pet: m.pet || 'Buddy',
          mins: Math.round((m.min || 0) * (activeLbMode === 'daily' ? 1 : mult * 0.4)),
          live: true
        });
      });
    }

    // Fill remaining podium slots with study room peers if fewer than 3 real entries
    if (rosterMap.size < 3) {
      [
        { name: 'Priya', avatar: '🦉', pet: 'Tofu', mins: Math.round(145 * mult) },
        { name: 'Maya', avatar: '🦊', pet: 'Kiko', mins: Math.round(120 * mult) },
        { name: 'Aoi', avatar: '🐱', pet: 'Miso', mins: Math.round(95 * mult) },
        { name: 'Kenji', avatar: '🐶', pet: 'Yuzu', mins: Math.round(70 * mult) },
        { name: 'Sora', avatar: '🌙', pet: 'Luna', mins: Math.round(50 * mult) },
      ].forEach(d => addEntry(`demo:${d.name}`, d));
    }

    const roster = Array.from(rosterMap.values()).sort((a, b) => b.mins - a.mins);

    const avaHtml = u => u.avatarPhoto
      ? `<img src="${u.avatarPhoto}" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;" />`
      : escapeHtml(u.avatar);

    const podium = $('leaderboardPodium');
    const order = [roster[1] || roster[0], roster[0], roster[2] || roster[1] || roster[0]];
    const ranks = ['#2', '#1', '#3'];
    podium.innerHTML = order.map((u, idx) => `
      <div class="podium-slot ${idx === 1 ? 'first' : ''}">
        <div class="podium-rank">${ranks[idx]}</div>
        <div class="podium-avatar" style="overflow:hidden">${avaHtml(u)}</div>
        <div class="podium-name">${escapeHtml(u.name)}</div>
        <div class="podium-score">${u.mins}m</div>
      </div>`).join('');

    const lbList = $('leaderboardList');
    lbList.innerHTML = roster.map((u, idx) => `
      <div class="lb-row ${u.me ? 'me' : ''}">
        <span class="lb-pos">${idx + 1}</span>
        <span class="lb-ava" style="width:26px;height:26px;display:inline-grid;place-items:center;flex-shrink:0">${avaHtml(u)}</span>
        <div class="lb-info">
          <div class="lb-name">${escapeHtml(u.name)} ${u.live ? '<span class="soft-chip" style="font-size:9px;padding:1px 5px;margin-left:4px;">Real</span>' : ''}</div>
          <div class="lb-sub">Buddy: ${escapeHtml(u.pet)}</div>
        </div>
        <span class="lb-pts">${u.mins}m</span>
      </div>`).join('');

    // Badges
    $('badgesUnlockedCount').textContent = `${s.unlockedBadges.length} / ${BADGE_DEFS.length} Unlocked`;
    $('badgesProgressFill').style.width = `${Math.round((s.unlockedBadges.length / BADGE_DEFS.length) * 100)}%`;
    const bGrid = $('badgesGrid');
    bGrid.innerHTML = '';
    BADGE_DEFS.forEach(b => {
      const unlocked = s.unlockedBadges.includes(b.id);
      const val = Math.min(b.goal, s[b.key] || 0);
      const pct = Math.round((val / b.goal) * 100);
      const card = document.createElement('div');
      card.className = `badge-card ${unlocked ? 'unlocked' : ''}`;
      card.innerHTML = `<div class="badge-icon">${b.icon}</div>
        <div class="badge-title">${b.title}</div>
        <div class="badge-desc">${b.desc}</div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div class="badge-prog-txt">${unlocked ? 'UNLOCKED ✓' : `${val} / ${b.goal}`}</div>`;
      bGrid.appendChild(card);
    });
  }

  /* Profile */
  function renderProfile() {
    const lv = getLevel(state.stats.xp);
    const xpInLv = state.stats.xp % 100;
    const frameClass = `frame-${state.profile.frame || 'glow'}`;
    const avatarEl = $('profileAvatarCircle');
    avatarEl.className = `profile-avatar-ring ${frameClass}`;
    avatarEl.innerHTML = renderAvatarHtml(state.profile);
    document.documentElement.style.setProperty('--profile-accent', state.profile.accent || 'var(--accent)');
    $('profileDisplayName').textContent = state.profile.name;
    const handleEl = $('profileHandleText');
    if (handleEl) handleEl.textContent = state.profile.handle || `@${state.profile.name.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'moonpie'}`;
    const statusEl = $('profileStatusTag');
    if (statusEl) statusEl.textContent = state.profile.status || 'Deep Focus ✨';
    $('profileBioText').textContent = state.profile.bio;
    $('profileLevelTitle').textContent = `Level ${lv} • ${getLevelTitle(lv)}`;
    $('profileXpProgressText').textContent = `${xpInLv} / 100 XP`;
    $('profileXpBar').style.width = `${xpInLv}%`;

    $('profilePetSvg').innerHTML = window.renderPetSvg(state.pet.species, state.pet.coat, 'idle', true);
    $('profilePetName').textContent = state.pet.name;
    const coatList = window.SP_COATS[state.pet.species];
    const coatObj = coatList.find(x => x.id === state.pet.coat) || coatList[0];
    $('profilePetTypeDesc').textContent = `${coatObj.name} ${state.pet.species === 'dog' ? 'Dog' : 'Cat'} • Lv.${lv}`;
    $('petPetsCount').textContent = `${state.pet.pets || 0} pets`;
    $('petHoursTogether').textContent = `${(state.stats.totalMinutes / 60).toFixed(1)}h together`;

    $('prefStrictLock').checked = state.prefs.strictLock !== false;
    const arEl = $('prefAutoReturn');
    if (arEl) arEl.checked = state.prefs.autoReturnFromBreak !== false;
    $('prefAutoStart').checked = !!state.prefs.autoStart;
    $('prefKeepAwake').checked = !!state.prefs.keepAwake;
    $('prefChimes').checked = state.prefs.chimes !== false;
    $('prefPauseOnBreak').checked = !!state.prefs.pauseOnBreak;

    const email = (state.account && state.account.email) || '';
    if ($('profileGmailBtnLabel')) {
      $('profileGmailBtnLabel').textContent = email ? email : 'Sign in with Gmail';
    }
    if ($('welcomeGmailLabel')) {
      $('welcomeGmailLabel').textContent = email ? `Signed in: ${email}` : 'Sign in with Gmail';
    }
    if ($('btnGmailSignOut')) $('btnGmailSignOut').classList.toggle('hidden', !email);
    if ($('gmailSignedInCard')) $('gmailSignedInCard').classList.toggle('hidden', !email);
    if ($('gmailSignedEmail') && email) $('gmailSignedEmail').textContent = email;
    if ($('gmailSignedType')) {
      $('gmailSignedType').textContent = (state.account && state.account.provider === 'google_oauth')
        ? 'Verified Google OAuth 2.0 • Linked to StudyPaws'
        : 'Gmail account linked locally • Ready for .exe / .apk / Linux';
    }
  }

  function saveAccountRecord() {
    if (!state.account || !state.account.email) return;
    try {
      const map = JSON.parse(localStorage.getItem('studypost_accounts_v1') || '{}');
      map[state.account.email] = {
        email: state.account.email,
        provider: state.account.provider || 'gmail',
        name: state.profile.name,
        handle: state.profile.handle,
        avatar: state.profile.avatar,
        avatarPhoto: state.profile.avatarPhoto || '',
        petName: state.pet.name,
        stats: {
          totalMinutes: state.stats.totalMinutes || 0,
          xp: state.stats.xp || 0,
          dailyLog: state.stats.dailyLog || {}
        }
      };
      localStorage.setItem('studypost_accounts_v1', JSON.stringify(map));
    } catch (e) {}
  }

  function renderSavedAccountsList() {
    const wrap = $('savedAccountsWrap');
    const list = $('savedAccountsList');
    if (!wrap || !list) return;
    let map = {};
    try { map = JSON.parse(localStorage.getItem('studypost_accounts_v1') || '{}'); } catch (e) {}
    const entries = Object.values(map).filter(a => a && a.email);
    if (!entries.length) {
      wrap.classList.add('hidden');
      return;
    }
    wrap.classList.remove('hidden');
    list.innerHTML = '';
    entries.forEach(acc => {
      const isCurrent = state.account && state.account.email === acc.email;
      const row = document.createElement('button');
      row.type = 'button';
      row.className = 'allowlist-config-row';
      row.style.width = '100%';
      row.style.cursor = 'pointer';
      row.innerHTML = `<span style="text-align:left;"><strong>${escapeHtml(acc.name || acc.email)}</strong><br/><span class="micro-sub">${escapeHtml(acc.email)} • ${acc.stats ? (acc.stats.totalMinutes || 0) : 0}m</span></span><span class="soft-chip">${isCurrent ? 'Active' : 'Switch'}</span>`;
      row.onclick = () => {
        saveAccountRecord();
        state.account = {
          provider: acc.provider || 'gmail',
          email: acc.email,
          oauthClientId: (state.account && state.account.oauthClientId) || '',
          signedInAt: new Date().toISOString()
        };
        if (acc.name) state.profile.name = acc.name;
        if (acc.handle) state.profile.handle = acc.handle;
        if (acc.avatarPhoto) state.profile.avatarPhoto = acc.avatarPhoto;
        saveState();
        closeAllModals();
        renderProfile();
        renderHeaderAndGoal();
        renderRooms();
        renderAwards();
        sendPresence();
        showToast(`Switched to ${acc.email}`, '✅');
      };
      list.appendChild(row);
    });
  }

  function openGmailModal() {
    $('inputGmailEmail').value = (state.account && state.account.email) || '';
    $('inputGmailName').value = state.profile.name || 'Moonpie';
    if ($('inputGoogleClientId')) {
      $('inputGoogleClientId').value = (state.account && state.account.oauthClientId) || '';
    }
    renderSavedAccountsList();
    renderProfile();
    openModal('modal-gmail');
  }

  function signOutGmail() {
    state.account = { provider: '', email: '', oauthClientId: (state.account && state.account.oauthClientId) || '', signedInAt: '' };
    saveState();
    renderProfile();
    renderRooms();
    sendPresence();
    showToast('Signed out of Gmail account', '👋');
  }

  /* WELCOME MOONPIE Get Started Screen */
  let welcomeSpeciesDraft = state.pet.species;
  function showWelcomeScreen() {
    const scr = $('welcomeScreen');
    if (!scr) return;
    welcomeSpeciesDraft = state.pet.species || 'cat';
    $('welcomeNameInput').value = state.profile.name || 'Moonpie';
    $('wCatBtn').classList.toggle('active', welcomeSpeciesDraft === 'cat');
    $('wDogBtn').classList.toggle('active', welcomeSpeciesDraft === 'dog');
    $('welcomePetPreview').innerHTML = window.renderPetSvg(
      welcomeSpeciesDraft,
      welcomeSpeciesDraft === state.pet.species ? state.pet.coat : window.SP_COATS[welcomeSpeciesDraft][0].id,
      'break',
      true
    );
    const wpRow = $('welcomeWpRow');
    wpRow.innerHTML = '';
    window.SP_WALLPAPERS.forEach(wp => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `welcome-wp-dot ${state.wallpaper.id === wp.id ? 'active' : ''}`;
      dot.title = wp.name;
      dot.style.background = wp.preview;
      dot.onclick = () => {
        state.wallpaper.id = wp.id;
        state.wallpaper.customDataUrl = '';
        applyWallpaper();
        wpRow.querySelectorAll('.welcome-wp-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        saveState();
      };
      wpRow.appendChild(dot);
    });
    const tagEl = $('welcomePlatformTag');
    if (tagEl) {
      const labels = {
        windows: 'StudyPaws Desktop • Windows Edition',
        arch: 'StudyPaws Desktop • Arch Hyprland Edition',
        android: 'StudyPaws Mobile • Android Edition',
        web: 'StudyPaws Focus Studio'
      };
      tagEl.textContent = labels[window.SP_PLATFORM] || 'StudyPaws Focus Studio';
    }
    scr.classList.remove('hidden', 'leaving');
  }

  function dismissWelcomeScreen() {
    const scr = $('welcomeScreen');
    if (!scr) return;
    const chosenName = ($('welcomeNameInput').value || '').trim() || 'Moonpie';
    state.profile.name = chosenName;
    if (!state.profile.handle || state.profile.handle === '@scholar') {
      state.profile.handle = '@' + (chosenName.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'moonpie');
    }
    if (welcomeSpeciesDraft !== state.pet.species) {
      state.pet.species = welcomeSpeciesDraft;
      state.pet.coat = window.SP_COATS[welcomeSpeciesDraft][0].id;
    }
    state.profile.hasWelcomed = true;
    saveState();
    renderHeaderAndGoal();
    renderPet();
    renderProfile();
    renderRooms();
    renderAwards();
    if (state.prefs.chimes) window.AudioEngine.playChime('pet');
    scr.classList.add('leaving');
    setTimeout(() => { scr.classList.add('hidden'); scr.classList.remove('leaving'); }, 320);
    showToast(`Welcome, ${chosenName}! Ready to focus 🌙`, '✨');
  }

  function escapeHtml(s) {
    return String(s || '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function getModalTotalMin(hId, mId, fallback) {
    const h = Math.max(0, parseInt($(hId).value, 10) || 0);
    const m = Math.max(0, parseInt($(mId).value, 10) || 0);
    const total = h * 60 + m;
    return total > 0 ? total : fallback;
  }

  function updatePlanPreview() {
    const hrs = Math.max(0.1, Number($('inputGoalHoursNum').value) || Number($('inputGoalHours').value) || 3);
    const fm = getModalTotalMin('inputFocusHours', 'inputFocusMin', 30);
    const bm = getModalTotalMin('inputBreakHours', 'inputBreakMin', 5);
    const cycles = Math.max(1, Math.ceil((hrs * 60) / fm));
    $('lblGoalHours').textContent = fmtGoalHours(hrs);
    $('lblCyclesBeforeLong').textContent = $('inputCyclesBeforeLong').value;
    $('studyPlanPreview').textContent = `Plan: ${cycles} × ${fmtDuration(fm)} study + ${fmtDuration(bm)} break = ${fmtGoalHours(hrs)} goal`;
  }

  /* Bind Events */
  function bindEvents() {
    document.querySelectorAll('.nav-item').forEach(b => b.onclick = () => switchTab(b.dataset.tab));
    $('openProfileQuick').onclick = () => switchTab('profile');
    $('openGoalSettings').onclick = openTimerSettings;
    $('btnTimerSettings').onclick = openTimerSettings;
    $('btnCustomHoursPreset').onclick = openTimerSettings;

    function openTimerSettings() {
      if (isStrictLocked()) {
        showToast(`Timer locked until break (${fmtMMSS(remainingSec)} left)!`, '🔒');
        return;
      }
      const gHrs = Math.max(0.1, Number(state.timer.dailyGoalHours) || 3);
      $('inputGoalHoursNum').value = gHrs;
      $('inputGoalHours').value = Math.min(16, Math.max(0.5, gHrs));

      $('inputFocusHours').value = Math.floor(state.timer.focusMin / 60);
      $('inputFocusMin').value = state.timer.focusMin % 60;
      $('inputBreakHours').value = Math.floor(state.timer.breakMin / 60);
      $('inputBreakMin').value = state.timer.breakMin % 60;
      $('inputLongHours').value = Math.floor(state.timer.longMin / 60);
      $('inputLongMin').value = state.timer.longMin % 60;
      $('inputCyclesBeforeLong').value = state.timer.cyclesBeforeLong;
      updatePlanPreview();
      openModal('modal-timer');
    }

    $('inputGoalHours').oninput = () => {
      $('inputGoalHoursNum').value = $('inputGoalHours').value;
      updatePlanPreview();
    };
    $('inputGoalHoursNum').oninput = () => {
      const val = Number($('inputGoalHoursNum').value);
      if (val > 0) $('inputGoalHours').value = Math.min(16, Math.max(0.5, val));
      updatePlanPreview();
    };
    ['inputFocusHours', 'inputFocusMin', 'inputBreakHours', 'inputBreakMin', 'inputLongHours', 'inputLongMin', 'inputCyclesBeforeLong'].forEach(id => {
      $(id).oninput = updatePlanPreview;
    });

    $('btnSaveTimerSettings').onclick = () => {
      const rawGoal = Number($('inputGoalHoursNum').value);
      state.timer.dailyGoalHours = (rawGoal > 0) ? rawGoal : 3;
      state.timer.focusMin = Math.max(1, getModalTotalMin('inputFocusHours', 'inputFocusMin', 30));
      state.timer.breakMin = Math.max(1, getModalTotalMin('inputBreakHours', 'inputBreakMin', 5));
      state.timer.longMin = Math.max(1, getModalTotalMin('inputLongHours', 'inputLongMin', 15));
      state.timer.cyclesBeforeLong = Math.max(1, Math.min(24, Number($('inputCyclesBeforeLong').value) || 4));
      saveState();
      setPhase(phase, true);
      closeAllModals();
      showToast(`Custom schedule: ${fmtDuration(state.timer.focusMin)} study / ${fmtDuration(state.timer.breakMin)} break • ${fmtGoalHours(state.timer.dailyGoalHours)} goal`, '⏰');
    };

    document.querySelectorAll('.phase-pill').forEach(p => {
      p.onclick = () => {
        if (isStrictLocked()) {
          showToast(`Strict Focus Lock active (${fmtMMSS(remainingSec)} left)`, '🔒');
          return;
        }
        if (running) pauseTimer(true);
        setPhase(p.dataset.phase, true);
      };
    });

    document.querySelectorAll('.preset-btn[data-focus]').forEach(btn => {
      btn.onclick = () => {
        if (isStrictLocked()) {
          showToast('Finish your locked session before changing preset!', '🔒');
          return;
        }
        state.timer.focusMin = Number(btn.dataset.focus);
        state.timer.breakMin = Number(btn.dataset.break);
        state.timer.longMin = Number(btn.dataset.long);
        saveState();
        setPhase('focus', true);
        showToast(`Preset: ${state.timer.focusMin}m focus / ${state.timer.breakMin}m break`, '✨');
      };
    });

    $('btnStartPause').onclick = toggleTimer;
    $('btnResetTimer').onclick = resetTimer;
    $('btnSkipPhase').onclick = () => skipPhase(true);
    $('btnEmergencyExit').onclick = () => openModal('modal-emergency');
    $('btnConfirmEmergencyMinimize').onclick = () => performEmergencyExit(true, false);
    $('btnConfirmEmergencyStay').onclick = () => performEmergencyExit(false, false);
    $('petTapArea').onclick = petTap;

    // Pet modal
    const openPetModal = () => { petDraft = { ...state.pet }; renderPetModal(); openModal('modal-pet'); };
    $('btnSwitchPet').onclick = openPetModal;
    $('btnCustomizePet').onclick = openPetModal;
    $('speciesCatBtn').onclick = () => { petDraft.species = 'cat'; petDraft.coat = window.SP_COATS.cat[0].id; renderPetModal(); };
    $('speciesDogBtn').onclick = () => { petDraft.species = 'dog'; petDraft.coat = window.SP_COATS.dog[0].id; renderPetModal(); };
    $('btnSavePet').onclick = () => {
      petDraft.name = ($('inputPetName').value || '').trim() || (petDraft.species === 'dog' ? 'Yuzu' : 'Mochi');
      state.pet = { ...state.pet, ...petDraft };
      saveState();
      renderPet();
      renderProfile();
      closeAllModals();
      showToast(`${state.pet.name} joined your desk!`, state.pet.species === 'dog' ? '🐶' : '🐱');
    };

    // Wallpapers
    const openWp = () => { renderWallpaperModal(); openModal('modal-wallpapers'); };
    $('btnWallpaperModal').onclick = openWp;
    $('btnOpenWallpapersFromProfile').onclick = openWp;
    $('inputWpDim').oninput = e => {
      state.wallpaper.dim = Number(e.target.value);
      $('lblWpDim').textContent = `${state.wallpaper.dim}%`;
      applyWallpaper();
      saveState();
    };
    $('btnPickCustomWp').onclick = () => $('customWpFileInput').click();
    $('customWpFileInput').onchange = e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      compressImageFile(f, 1280, 0.78, dataUrl => {
        state.wallpaper.customDataUrl = dataUrl;
        state.stats.wpChanges = (state.stats.wpChanges || 0) + 1;
        applyWallpaper();
        saveState();
        checkBadges();
        renderWallpaperModal();
        showToast('Custom photo wallpaper applied!', '🖼️');
      });
    };
    $('btnClearCustomWp').onclick = () => {
      state.wallpaper.customDataUrl = '';
      applyWallpaper();
      saveState();
      renderWallpaperModal();
    };

    // Rooms & Chat / Break-Only Notes & Materials
    $('chatForm').onsubmit = sendChatMessage;
    $('chatInput').oninput = () => sendTypingSignal(!!$('chatInput').value.trim());
    if ($('btnCancelReply')) {
      $('btnCancelReply').onclick = () => { replyDraft = null; renderReplyPreview(); };
    }
    document.querySelectorAll('.qchat-chip').forEach(chip => {
      chip.onclick = () => sendChatTextDirect(chip.dataset.qmsg);
    });
    document.querySelectorAll('.room-mode-tab').forEach(tab => {
      tab.onclick = () => {
        activeRoomMode = tab.dataset.rmode;
        document.querySelectorAll('.room-mode-tab').forEach(t => t.classList.toggle('active', t === tab));
        $('roomChatPane').classList.toggle('active', activeRoomMode === 'chat');
        $('roomNotesPane').classList.toggle('active', activeRoomMode === 'notes');
        if (activeRoomMode === 'notes') renderMaterials();
        else renderChatMessages();
      };
    });
    function openMaterialModal(kind) {
      if (!isBreakPhase()) {
        showToast('Notes & material sharing unlocks strictly during breaks!', '🔒');
        return;
      }
      materialDraftKind = kind;
      $('inputMatTitle').value = '';
      $('inputMatUrl').value = '';
      $('inputMatBody').value = '';
      $('modalMaterialHeading').textContent = kind === 'link' ? 'Share Study Link' : 'Share Study Note';
      $('matUrlGroup').style.display = kind === 'link' ? 'flex' : 'none';
      $('lblMatBody').textContent = kind === 'link' ? 'Short Description (optional)' : 'Note / Formulas / Summary';
      openModal('modal-material');
    }
    if ($('btnChatAttach')) $('btnChatAttach').onclick = () => openMaterialModal('note');
    if ($('btnShareNoteModal')) $('btnShareNoteModal').onclick = () => openMaterialModal('note');
    if ($('btnShareLinkModal')) $('btnShareLinkModal').onclick = () => openMaterialModal('link');
    if ($('btnSubmitMaterial')) {
      $('btnSubmitMaterial').onclick = () => {
        if (!isBreakPhase()) {
          closeAllModals();
          showToast('Break ended — sharing is locked during Focus!', '🔒');
          return;
        }
        const title = $('inputMatTitle').value.trim();
        const rawUrl = $('inputMatUrl').value.trim();
        const body = $('inputMatBody').value.trim();
        if (!title) { showToast('Enter a title first', '⚠️'); return; }
        if (materialDraftKind === 'link') {
          if (!rawUrl) { showToast('Paste a study link URL', '⚠️'); return; }
          const url = /^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
          if (addSharedMaterial({ kind: 'link', title, url, body })) {
            closeAllModals();
            activeRoomMode = 'notes';
            document.querySelectorAll('.room-mode-tab').forEach(t => t.classList.toggle('active', t.dataset.rmode === 'notes'));
            $('roomChatPane').classList.remove('active');
            $('roomNotesPane').classList.add('active');
          }
        } else {
          if (!body) { showToast('Write your note or key points', '⚠️'); return; }
          if (addSharedMaterial({ kind: 'note', title, body })) {
            closeAllModals();
            activeRoomMode = 'notes';
            document.querySelectorAll('.room-mode-tab').forEach(t => t.classList.toggle('active', t.dataset.rmode === 'notes'));
            $('roomChatPane').classList.remove('active');
            $('roomNotesPane').classList.add('active');
          }
        }
      };
    }
    if ($('btnUploadMaterial')) {
      $('btnUploadMaterial').onclick = () => {
        if (!isBreakPhase()) {
          showToast('Uploading study materials is strictly allowed during breaks!', '🔒');
          return;
        }
        $('materialFileInput').value = '';
        $('materialFileInput').click();
      };
    }
    if ($('materialFileInput')) {
      $('materialFileInput').onchange = e => {
        if (!isBreakPhase()) {
          showToast('Break ended — file sharing locked!', '🔒');
          return;
        }
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const mime = f.type || '';
        if (mime.startsWith('image/')) {
          compressImageFile(f, 960, 0.78, dataUrl => {
            addSharedMaterial({ kind: 'file', title: f.name, fileName: f.name, fileSize: dataUrl.length, mime: 'image/jpeg', dataUrl });
          });
        } else if (f.size <= 350 * 1024) {
          const reader = new FileReader();
          reader.onload = ev => {
            addSharedMaterial({
              kind: 'file',
              title: f.name,
              fileName: f.name,
              fileSize: f.size,
              mime: mime || 'application/octet-stream',
              dataUrl: String(ev.target.result || '')
            });
          };
          reader.readAsDataURL(f);
        } else {
          // Avoid blowing localStorage quota on multi-MB files
          addSharedMaterial({
            kind: 'file',
            title: f.name,
            fileName: f.name,
            fileSize: f.size,
            mime,
            body: `Large file (${fmtBytes(f.size)}) — share via Google Drive / Notion link for full multi-device access.`
          });
        }
      };
    }
    $('btnJumpToBreak').onclick = () => {
      if (isStrictLocked()) {
        showToast(`Break unlocks in ${fmtMMSS(remainingSec)} — stay focused!`, '🔒');
        return;
      }
      if (isBreakPhase()) {
        setPhase('focus', true);
        showToast('Focus mode • Group chat locked', '🔒');
      } else {
        setPhase('break', true);
        if (state.prefs.chimes) window.AudioEngine.playChime('break');
        showToast('Break started • Group chat unlocked!', '💬');
        triggerBuddyBreakMessage();
      }
      renderRooms();
    };
    $('btnJoinRoom').onclick = () => {
      $('inputRoomCode').value = '';
      $('inputRoomName').value = '';
      openModal('modal-room');
    };
    $('btnConfirmCreateRoom').onclick = () => {
      let code = ($('inputRoomCode').value || '').trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
      if (!code) {
        code = `POST-${Math.floor(100 + Math.random() * 900)}`;
      }
      const name = ($('inputRoomName').value || '').trim() || `Study Room ${code}`;
      if (!state.rooms.some(r => r.code === code)) {
        state.rooms.unshift({
          code,
          name,
          members: [{ name: 'Yuzu', emoji: '🐶', pet: 'Pochi', status: 'focus', min: 60 }],
          messages: [{ sender: 'System', text: `Joined ${code} • Chat, notes & materials unlock strictly on breaks!`, system: true, ts: nowHHMM() }],
          materials: []
        });
      }
      state.activeRoomCode = code;
      saveState();
      closeAllModals();
      renderRooms();
      if (state.relayUrl) joinOrConnectRelay();
      showToast(`Entered room ${code}`, '✨');
    };
    $('btnShareRoom').onclick = () => {
      const relayInfo = state.relayUrl ? `\nLive Room URL: ${state.relayUrl}` : '';
      const msg = `Study with me on Study Post! Room Code: ${state.activeRoomCode}${relayInfo} (Break-only chat & notes!)`;
      if (Native && Native.shareText) Native.shareText(msg);
      else if (navigator.clipboard) navigator.clipboard.writeText(msg).catch(() => {});
      showToast(`Room ${state.activeRoomCode} invite copied!`, '📋');
    };
    $('btnSyncConfig').onclick = () => { $('inputRelayUrl').value = state.relayUrl || ''; openModal('modal-sync'); };
    if ($('btnHostLanRelay')) {
      $('btnHostLanRelay').onclick = () => {
        if (!Native || !Native.startLanRelay) {
          showToast('Start Room Host works on desktop (.exe / Linux)', '⚠️');
          return;
        }
        Native.startLanRelay().then(res => {
          if (res && res.ok && !res.pending) {
            window.spRelayHostEvent(res);
          } else if (res && !res.ok) {
            showToast(res.error || 'Could not start LAN host', '⚠️');
          }
        });
      };
    }
    if ($('btnStopLanRelay')) {
      $('btnStopLanRelay').onclick = () => {
        if (Native && Native.stopLanRelay) Native.stopLanRelay();
        $('btnStopLanRelay').classList.add('hidden');
        if ($('relayHostedUrls')) $('relayHostedUrls').classList.add('hidden');
        showToast('LAN Room Host stopped', '⏹️');
      };
    }
    $('btnConnectRelay').onclick = () => {
      const raw = $('inputRelayUrl').value.trim();
      state.relayUrl = normalizeRelayUrl(raw);
      saveState();
      closeAllModals();
      connectRelay();
    };
    $('btnDisconnectRelay').onclick = () => {
      state.relayUrl = '';
      relayStatus = 'idle';
      liveMembers = [];
      if (relayReconnectTimer) { clearTimeout(relayReconnectTimer); relayReconnectTimer = null; }
      if (relaySocket) { try { relaySocket.onclose = null; relaySocket.close(); } catch (e) {} relaySocket = null; }
      saveState();
      closeAllModals();
      renderRooms();
      showToast('Switched to Local Room Mode', '✨');
    };

    // Music
    const toggleAudio = () => {
      const on = window.AudioEngine.toggle();
      if (on) {
        state.stats.musicPlays = (state.stats.musicPlays || 0) + 1;
        saveState();
        checkBadges();
      }
      renderMusicUI();
    };
    $('quickMusicToggle').onclick = toggleAudio;
    $('btnToggleMusic').onclick = toggleAudio;
    $('btnPrevTrack').onclick = () => { window.AudioEngine.setTrack(window.AudioEngine.getTrackIndex() - 1, true); renderMusicUI(); };
    $('btnNextTrack').onclick = () => { window.AudioEngine.setTrack(window.AudioEngine.getTrackIndex() + 1, true); renderMusicUI(); };
    $('masterVolSlider').oninput = e => {
      const v = Number(e.target.value);
      state.musicVolume = v;
      window.AudioEngine.setMasterVolume(v);
      $('masterVolVal').textContent = `${v}%`;
      const boostBadge = $('volBoostBadge');
      if (boostBadge) boostBadge.classList.toggle('hidden', v <= 100);
      document.querySelectorAll('.vol-preset-btn').forEach(btn => {
        btn.classList.toggle('active', Number(btn.dataset.vol) === v);
      });
      saveState();
    };
    document.querySelectorAll('.vol-preset-btn').forEach(btn => {
      btn.onclick = () => {
        const v = Number(btn.dataset.vol);
        state.musicVolume = v;
        $('masterVolSlider').value = v;
        $('masterVolVal').textContent = `${v}%`;
        window.AudioEngine.setMasterVolume(v);
        const boostBadge = $('volBoostBadge');
        if (boostBadge) boostBadge.classList.toggle('hidden', v <= 100);
        document.querySelectorAll('.vol-preset-btn').forEach(b => b.classList.toggle('active', b === btn));
        saveState();
        showToast(v > 100 ? `Volume Boosted to ${v}%!` : `Volume set to ${v}%`, '🔊');
      };
    });
    $('btnResetMixer').onclick = () => {
      window.AudioEngine.muteAllAmbient();
      Object.keys(state.ambient).forEach(k => state.ambient[k] = 0);
      saveState();
      renderMusicUI();
    };
    $('ytQuickForm').onsubmit = e => {
      e.preventDefault();
      const val = $('ytQuickInput').value.trim();
      if (!val) { showToast('Paste a YouTube link or type a search query', '⚠️'); return; }
      playOrOpenYt(val, val.length > 28 ? val.slice(0, 28) + '…' : val);
      $('ytQuickInput').value = '';
    };
    $('btnYtCloseEmbed').onclick = closeYtEmbed;
    $('btnYtOpenExt').onclick = () => {
      if (activeYtExternalUrl) openYtMusicUrl(activeYtExternalUrl, 'YouTube', true);
    };
    $('btnAddYtLink').onclick = () => { $('inputYtTitle').value = ''; $('inputYtUrl').value = ''; openModal('modal-yt'); };
    $('btnSaveYtLink').onclick = () => {
      const title = $('inputYtTitle').value.trim();
      const rawUrl = $('inputYtUrl').value.trim();
      if (!title || !rawUrl) { showToast('Enter both label and URL/search', '⚠️'); return; }
      const info = parseYouTubeTarget(rawUrl);
      if (!info) { showToast('Invalid YouTube URL or query', '⚠️'); return; }
      state.ytSaved.unshift({ title, url: info.url });
      saveState();
      closeAllModals();
      renderMusicUI();
      showToast(info.embedUrl ? 'Saved! Tap it to play right inside StudyPaws' : 'YouTube Music shortcut saved!', '🎵');
    };

    // Awards subtabs & leaderboard filters
    document.querySelectorAll('.subtab-btn').forEach(b => {
      b.onclick = () => {
        document.querySelectorAll('.subtab-btn').forEach(x => x.classList.remove('active'));
        document.querySelectorAll('.subtab-panel').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        $(`subtab-${b.dataset.subtab}`).classList.add('active');
        renderAwards();
      };
    });
    document.querySelectorAll('[data-lb]').forEach(b => {
      b.onclick = () => {
        document.querySelectorAll('[data-lb]').forEach(x => x.classList.remove('active'));
        b.classList.add('active');
        activeLbMode = b.dataset.lb;
        renderAwards();
      };
    });

    // Welcome Moonpie bindings
    $('btnGetStarted').onclick = dismissWelcomeScreen;
    $('welcomeNameInput').onkeydown = e => { if (e.key === 'Enter') dismissWelcomeScreen(); };
    $('wCatBtn').onclick = () => {
      welcomeSpeciesDraft = 'cat';
      $('wCatBtn').classList.add('active');
      $('wDogBtn').classList.remove('active');
      $('welcomePetPreview').innerHTML = window.renderPetSvg('cat', window.SP_COATS.cat[0].id, 'break', true);
    };
    $('wDogBtn').onclick = () => {
      welcomeSpeciesDraft = 'dog';
      $('wDogBtn').classList.add('active');
      $('wCatBtn').classList.remove('active');
      $('welcomePetPreview').innerHTML = window.renderPetSvg('dog', window.SP_COATS.dog[0].id, 'break', true);
    };
    $('btnReplayWelcome').onclick = showWelcomeScreen;
    if ($('btnWelcomeGmail')) $('btnWelcomeGmail').onclick = openGmailModal;
    if ($('btnOpenGmailLogin')) $('btnOpenGmailLogin').onclick = openGmailModal;
    if ($('btnGmailSignOut')) $('btnGmailSignOut').onclick = signOutGmail;
    if ($('btnModalGmailSignOut')) $('btnModalGmailSignOut').onclick = signOutGmail;
    if ($('btnConfirmQuickGmail')) {
      $('btnConfirmQuickGmail').onclick = () => {
        const email = $('inputGmailEmail').value.trim().toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          showToast('Enter a valid Gmail address (e.g. you@gmail.com)', '⚠️');
          return;
        }
        const optName = $('inputGmailName').value.trim();
        const fallbackName = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase()).slice(0, 20) || 'Moonpie';
        state.account = {
          provider: 'gmail',
          email,
          oauthClientId: (state.account && state.account.oauthClientId) || '',
          signedInAt: new Date().toISOString()
        };
        if (optName) state.profile.name = optName;
        else if (!state.profile.name || state.profile.name === 'Scholar') state.profile.name = fallbackName;
        state.profile.handle = '@' + (email.split('@')[0].replace(/[^a-z0-9_]/g, '').slice(0, 18) || 'moonpie');
        saveAccountRecord();
        saveState();
        closeAllModals();
        renderProfile();
        renderHeaderAndGoal();
        renderRooms();
        renderAwards();
        sendPresence();
        showToast(`Signed in as ${email}!`, '✅');
      };
    }
    if ($('btnStartGoogleOAuth')) {
      $('btnStartGoogleOAuth').onclick = () => {
        const clientId = ($('inputGoogleClientId').value || '').trim();
        if (!clientId || !clientId.includes('.apps.googleusercontent.com')) {
          showToast('Paste a valid Google Cloud OAuth Client ID first', '⚠️');
          return;
        }
        state.account.oauthClientId = clientId;
        saveState();
        if (!Native || !Native.startGoogleOAuth) {
          // Web / PWA Google OAuth 2.0 Implicit Flow via popup
          const redirectUri = `${window.location.origin}${window.location.pathname}`;
          const oauthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${encodeURIComponent(clientId)}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=${encodeURIComponent('openid email profile')}&prompt=select_account`;
          const pop = window.open(oauthUrl, 'studypost_google_oauth', 'width=480,height=640');
          if (!pop) {
            showToast('Allow popups to complete Google Sign-In', '⚠️');
            return;
          }
          const pollPop = setInterval(() => {
            try {
              if (pop.closed) { clearInterval(pollPop); return; }
              if (pop.location.origin === window.location.origin && pop.location.hash.includes('access_token=')) {
                const params = new URLSearchParams(pop.location.hash.slice(1));
                const token = params.get('access_token');
                pop.close();
                clearInterval(pollPop);
                if (token) {
                  fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                    headers: { Authorization: `Bearer ${token}` }
                  }).then(r => r.json()).then(u => {
                    if (!u || !u.email) return;
                    state.account = {
                      provider: 'google_oauth',
                      email: u.email,
                      oauthClientId: clientId,
                      signedInAt: new Date().toISOString()
                    };
                    if (u.name) state.profile.name = u.name.slice(0, 20);
                    if (u.picture) state.profile.avatarPhoto = u.picture;
                    saveAccountRecord();
                    saveState();
                    closeAllModals();
                    renderProfile();
                    renderHeaderAndGoal();
                    renderRooms();
                    renderAwards();
                    sendPresence();
                    showToast(`Verified Google sign-in: ${u.email}!`, '✅');
                  }).catch(() => showToast('Could not fetch Google profile', '⚠️'));
                }
              }
            } catch (e) {}
          }, 500);
          return;
        }
        Native.startGoogleOAuth(clientId).then(res => {
          if (!res || !res.ok) {
            showToast((res && res.error) || 'Could not start Google OAuth', '⚠️');
            return;
          }
          showToast('Finish sign-in in your browser...', '🌐');
          if (oauthPollTimer) clearInterval(oauthPollTimer);
          oauthPollTimer = setInterval(() => {
            Native.pollGoogleOAuth().then(st => {
              if (!st || !st.active || !st.done) return;
              clearInterval(oauthPollTimer);
              oauthPollTimer = null;
              if (st.error) {
                showToast(st.error, '⚠️');
                return;
              }
              state.account = {
                provider: 'google_oauth',
                email: st.email || '',
                oauthClientId: clientId,
                signedInAt: new Date().toISOString()
              };
              if (st.name) state.profile.name = st.name.slice(0, 20);
              if (st.picture) state.profile.avatarPhoto = st.picture;
              saveState();
              closeAllModals();
              renderProfile();
              renderPet();
              renderHeaderAndGoal();
              renderRooms();
              sendPresence();
              showToast(`Verified sign-in: ${st.email}!`, '✅');
            });
          }, 1200);
        });
      };
    }

    // Profile Edit (Full Custom Profile) & Prefs
    function renderProfileModalAvatar() {
      const prev = $('profileModalAvatarPreview');
      prev.className = `profile-avatar-preview frame-${frameDraft}`;
      prev.style.borderColor = frameDraft === 'glow' ? accentDraft : '';
      prev.innerHTML = avatarPhotoDraft
        ? `<img src="${avatarPhotoDraft}" alt="Avatar Preview" />`
        : escapeHtml(avatarDraft);
    }

    $('btnEditProfile').onclick = () => {
      $('inputProfileName').value = state.profile.name;
      $('inputProfileHandle').value = state.profile.handle || `@${(state.profile.name || 'moonpie').toLowerCase().replace(/[^a-z0-9_]/g, '')}`;
      $('inputProfileStatus').value = state.profile.status || 'Deep Focus ✨';
      $('inputProfileBio').value = state.profile.bio;
      avatarDraft = state.profile.avatar || '🌙';
      avatarPhotoDraft = state.profile.avatarPhoto || '';
      frameDraft = state.profile.frame || 'glow';
      accentDraft = state.profile.accent || '#f9a8d4';
      renderProfileModalAvatar();

      document.querySelectorAll('#avatarFrameRow .frame-opt').forEach(b => {
        b.classList.toggle('active', b.dataset.frame === frameDraft);
        b.onclick = () => {
          frameDraft = b.dataset.frame;
          document.querySelectorAll('#avatarFrameRow .frame-opt').forEach(x => x.classList.toggle('active', x === b));
          renderProfileModalAvatar();
        };
      });

      const accentRow = $('profileAccentRow');
      accentRow.innerHTML = '';
      PROFILE_ACCENTS.forEach(hex => {
        const sw = document.createElement('button');
        sw.type = 'button';
        sw.className = `accent-swatch-btn ${hex.toLowerCase() === accentDraft.toLowerCase() ? 'active' : ''}`;
        sw.style.background = hex;
        sw.onclick = () => {
          accentDraft = hex;
          accentRow.querySelectorAll('.accent-swatch-btn').forEach(x => x.classList.toggle('active', x === sw));
          renderProfileModalAvatar();
        };
        accentRow.appendChild(sw);
      });

      const row = $('avatarEmojiRow');
      row.innerHTML = '';
      AVATAR_EMOJIS.forEach(em => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `emoji-opt ${em === avatarDraft && !avatarPhotoDraft ? 'active' : ''}`;
        b.textContent = em;
        b.onclick = () => {
          avatarDraft = em;
          avatarPhotoDraft = '';
          row.querySelectorAll('.emoji-opt').forEach(x => x.classList.toggle('active', x.textContent === em));
          renderProfileModalAvatar();
        };
        row.appendChild(b);
      });
      openModal('modal-profile');
    };
    $('btnUploadProfilePhoto').onclick = () => $('profilePhotoFileInput').click();
    $('profilePhotoFileInput').onchange = e => {
      const f = e.target.files && e.target.files[0];
      if (!f) return;
      compressImageFile(f, 256, 0.84, dataUrl => {
        avatarPhotoDraft = dataUrl;
        renderProfileModalAvatar();
        showToast('Profile photo ready — tap Save!', '📸');
      });
    };
    $('btnClearProfilePhoto').onclick = () => {
      avatarPhotoDraft = '';
      renderProfileModalAvatar();
    };
    $('btnSaveProfile').onclick = () => {
      const name = $('inputProfileName').value.trim() || 'Moonpie';
      let handle = $('inputProfileHandle').value.trim();
      if (!handle) handle = '@' + (name.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'moonpie');
      if (!handle.startsWith('@')) handle = '@' + handle;
      state.profile.name = name;
      state.profile.handle = handle;
      state.profile.status = $('inputProfileStatus').value.trim() || 'Deep Focus ✨';
      state.profile.bio = $('inputProfileBio').value.trim() || 'One calm session at a time.';
      state.profile.avatar = avatarDraft;
      state.profile.avatarPhoto = avatarPhotoDraft;
      state.profile.frame = frameDraft;
      state.profile.accent = accentDraft;
      saveState();
      closeAllModals();
      renderProfile();
      renderPet();
      renderHeaderAndGoal();
      renderRooms();
      renderAwards();
      showToast('Custom profile saved!', '✨');
    };
    $('btnShareProgress').onclick = () => {
      const txt = `StudyPaws Scoreboard 🏆\n${state.profile.name} (${state.profile.handle || '@moonpie'}) • Level ${getLevel(state.stats.xp)} (${state.stats.xp} XP)\nTotal Focus: ${(state.stats.totalMinutes / 60).toFixed(1)}h • Streak: ${state.stats.streak}d • Buddy: ${state.pet.name}`;
      if (Native && Native.shareText) Native.shareText(txt);
      showToast('Stats copied & ready to share!', '🏆');
    };
    $('prefStrictLock').onchange = e => {
      if (isStrictLocked() && !e.target.checked) {
        e.target.checked = true;
        showToast(`Strict Lock stays on until break (${fmtMMSS(remainingSec)})!`, '🔒');
        return;
      }
      state.prefs.strictLock = e.target.checked;
      saveState();
      syncNativeFocusLock();
      updateNativeNotification();
      renderTimerUI();
      renderChatLockState();
      showToast(e.target.checked ? 'Strict Focus Lock enabled 🔒' : 'Strict Focus Lock disabled', '✨');
    };
    const arToggle = $('prefAutoReturn');
    if (arToggle) {
      arToggle.onchange = e => {
        state.prefs.autoReturnFromBreak = e.target.checked;
        saveState();
        syncBreakReturnTimer();
        renderTimerUI();
        showToast(e.target.checked ? 'Auto-return after Break enabled ☕' : 'Auto-return after Break disabled', '✨');
      };
    }
    ['prefAutoStart', 'prefKeepAwake', 'prefChimes', 'prefPauseOnBreak'].forEach(id => {
      $(id).onchange = e => {
        const keyMap = { prefAutoStart: 'autoStart', prefKeepAwake: 'keepAwake', prefChimes: 'chimes', prefPauseOnBreak: 'pauseOnBreak' };
        state.prefs[keyMap[id]] = e.target.checked;
        if (id === 'prefKeepAwake' && Native) Native.setKeepScreenOn(running && e.target.checked);
        saveState();
      };
    });
    $('btnResetDemoData').onclick = () => {
      if (isStrictLocked()) {
        showToast(`Strict Focus Lock active (${fmtMMSS(remainingSec)} left)!`, '🔒');
        return;
      }
      openModal('modal-confirm-reset');
    };
    $('btnConfirmResetData').onclick = () => {
      localStorage.removeItem(STORAGE_KEY);
      if (Native && Native.saveBackup) Native.saveBackup('');
      location.reload();
    };

    // Desktop keyboard shortcuts: Esc 5x for Emergency Exit when locked, Space to toggle timer
    document.addEventListener('keydown', e => {
      const tag = (e.target && e.target.tagName) || '';
      const typing = tag === 'INPUT' || tag === 'TEXTAREA';
      if (e.key === 'Escape') {
        const wel = $('welcomeScreen');
        if (wel && !wel.classList.contains('hidden')) return;
        const backdrop = $('modalBackdrop');
        if (backdrop && !backdrop.classList.contains('hidden')) {
          closeAllModals();
          return;
        }
        if (isStrictLocked()) {
          const now = Date.now();
          escTapCount = (now - lastEscTapMs > 2500) ? 1 : escTapCount + 1;
          lastEscTapMs = now;
          if (escTapCount >= 5) {
            escTapCount = 0;
            performEmergencyExit(false, false);
          } else {
            const left = 5 - escTapCount;
            showToast(`Locked until break • Press Esc ${left} more time${left === 1 ? '' : 's'} for Emergency Exit`, '🔒');
            if (state.prefs.chimes) window.AudioEngine.playChime('warn');
          }
        }
      } else if (e.key === ' ' && !typing) {
        const wel = $('welcomeScreen');
        if (wel && !wel.classList.contains('hidden')) return;
        e.preventDefault();
        toggleTimer();
      }
    });

    // Focus lock blur/visibility warning on desktop/web
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && isStrictLocked()) {
        if (Native && Native.notifyPhaseComplete) {
          Native.notifyPhaseComplete('🔒 Focus Lock Active!', `Stay in StudyPaws (${fmtMMSS(remainingSec)} left) until break.`);
        }
      }
    });

    // Modal closes
    document.querySelectorAll('.modal-close, [data-close]').forEach(b => b.onclick = closeAllModals);
    $('modalBackdrop').onclick = e => { if (e.target === $('modalBackdrop')) closeAllModals(); };
  }

  /* Init */
  function init() {
    window.WallpaperEngine.init($('wpCanvas'), state.wallpaper.id);
    if (window.AudioEngine && window.AudioEngine.hydrateAmbient) {
      window.AudioEngine.hydrateAmbient(state.ambient);
    }
    window.AudioEngine.setMasterVolume(state.musicVolume);
    applyWallpaper();
    bindEvents();
    renderTimerUI();
    renderPet();
    updatePetSpeech();
    renderRooms();
    renderMusicUI();
    renderAwards();
    renderProfile();
    // If an emergency exit was triggered while the app was loading/closed, clear lock instead of resuming
    if (Native && Native.consumePendingEmergencyExit && Native.consumePendingEmergencyExit()) {
      performEmergencyExit(false, true);
    } else if (state.activeLock && state.activeLock.running && state.activeLock.endTimeMs > Date.now()) {
      phase = state.activeLock.phase || 'focus';
      totalPhaseSec = state.activeLock.totalSec || phaseDurationSec(phase);
      endTimeMs = state.activeLock.endTimeMs;
      remainingSec = Math.max(1, Math.ceil((endTimeMs - Date.now()) / 1000));
      running = true;
      tickInterval = setInterval(syncTimerFromClock, 350);
      syncNativeFocusLock();
      syncBreakReturnTimer();
      updateNativeNotification();
      renderTimerUI();
      renderPet();
      renderChatLockState();
      showToast(
        isBreakPhase()
          ? `Break resumed (${fmtMMSS(remainingSec)} left) — free to use other apps!`
          : `Resumed Strict Focus Lock (${fmtMMSS(remainingSec)} left)`,
        isBreakPhase() ? '☕' : '🔒'
      );
    } else {
      const wasRunningBreak = state.activeLock && state.activeLock.running && (state.activeLock.phase === 'break' || state.activeLock.phase === 'long');
      if (state.activeLock && state.activeLock.running) {
        state.activeLock = { running: false, endTimeMs: 0, phase: 'focus', totalSec: state.timer.focusMin * 60 };
        saveState();
        syncNativeFocusLock();
        syncBreakReturnTimer();
      }
      if (wasRunningBreak && state.prefs.autoReturnFromBreak !== false) {
        setPhase('focus', true);
        startTimer();
        showToast('Break finished — welcome back to Focus!', '🎯');
      } else if (isDesktop() || !state.profile.hasWelcomed) {
        // Show WELCOME MOONPIE Get Started screen on every Windows/Arch launch, and first run on mobile
        showWelcomeScreen();
      }
    }
    if (state.relayUrl) connectRelay();
    initStudyPostUpgrades();
  }

  /* ── Study Post v1.6.7 Upgrades: Allowlist, 2m Emergency Unlock, Break Wellness, Notes, Calc, Light Mode, Room Sync ── */
  function initStudyPostUpgrades() {
    const ALLOWLIST_APPS = [
      { id: 'ytmusic', name: 'YouTube Music', icon: '🎵', url: 'https://music.youtube.com', defaultAllowed: true },
      { id: 'spotify', name: 'Spotify', icon: '🎧', url: 'https://open.spotify.com', defaultAllowed: true },
      { id: 'notes', name: 'Notes', icon: '📝', builtin: 'notes', defaultAllowed: true },
      { id: 'calculator', name: 'Calculator', icon: '🧮', builtin: 'calculator', defaultAllowed: true },
      { id: 'instagram', name: 'Instagram', icon: '📸', url: 'https://www.instagram.com', defaultAllowed: false },
      { id: 'tiktok', name: 'TikTok', icon: '🎬', url: 'https://www.tiktok.com', defaultAllowed: false },
      { id: 'games', name: 'Games', icon: '🎮', url: 'https://poki.com', defaultAllowed: false },
      { id: 'reddit', name: 'Reddit', icon: '💬', url: 'https://www.reddit.com', defaultAllowed: false }
    ];

    if (!state.allowlist) {
      state.allowlist = {};
      ALLOWLIST_APPS.forEach(a => { state.allowlist[a.id] = a.defaultAllowed; });
      saveState();
    }

    let emergencyUsedThisSession = false;
    let emergencyUnlockEndMs = 0;
    let emergencyTimer = null;

    function isEmergencyUnlockActive() {
      return emergencyUnlockEndMs > Date.now();
    }

    function syncBreakAndEmergencyUI() {
      const wellness = $('breakWellnessCard');
      if (wellness) wellness.classList.toggle('hidden', !isBreakPhase());

      const banner = $('emergencyUnlockBanner');
      const countdown = $('emergencyUnlockCountdown');
      if (banner && countdown) {
        if (isEmergencyUnlockActive()) {
          const left = Math.max(0, Math.ceil((emergencyUnlockEndMs - Date.now()) / 1000));
          countdown.textContent = fmtMMSS(left);
          banner.classList.remove('hidden');
        } else {
          banner.classList.add('hidden');
        }
      }
    }

    function grantTwoMinuteEmergencyUnlock() {
      if (emergencyUsedThisSession) {
        showToast('2-minute emergency unlock already used this session', '⚠️');
        return;
      }
      emergencyUsedThisSession = true;
      emergencyUnlockEndMs = Date.now() + 120000;
      closeAllModals();
      if (Native && Native.setFocusLock) {
        try { Native.setFocusLock(false); } catch (e) {}
      }
      syncBreakAndEmergencyUI();
      showToast('2-minute Emergency Unlock active — re-locks automatically', '⏳');
      if (emergencyTimer) clearInterval(emergencyTimer);
      emergencyTimer = setInterval(() => {
        if (!isEmergencyUnlockActive()) {
          clearInterval(emergencyTimer);
          emergencyTimer = null;
          emergencyUnlockEndMs = 0;
          syncBreakAndEmergencyUI();
          if (running && !isBreakPhase() && state.prefs.strictLock && Native && Native.setFocusLock) {
            try { Native.setFocusLock(true); } catch (e) {}
          }
          showToast('Emergency unlock ended — back to Focus!', '🔒');
        } else {
          syncBreakAndEmergencyUI();
        }
      }, 500);
    }

    // Reset emergency allowance when starting a fresh focus session
    const origStartTimer = $('btnStartPause');
    if (origStartTimer) {
      origStartTimer.addEventListener('click', () => {
        if (!running && !isBreakPhase() && remainingSec >= phaseDurationSec('focus') - 2) {
          emergencyUsedThisSession = false;
        }
      });
    }

    function openAllowedOrBlock(app) {
      const allowed = !!state.allowlist[app.id];
      const focusBlocking = running && !isBreakPhase() && !isEmergencyUnlockActive();
      if (!allowed && focusBlocking) {
        $('buddyBlockAppName').textContent = `${app.icon} ${app.name} is blocked`;
        const leftText = fmtMMSS(remainingSec);
        $('buddyBlockMessage').textContent = `Focus Buddy says: "Not now, let's finish this session." (${leftText} left)`;
        if ($('btnBlockUseEmergency')) {
          $('btnBlockUseEmergency').disabled = emergencyUsedThisSession;
          $('btnBlockUseEmergency').textContent = emergencyUsedThisSession
            ? 'Emergency Unlock Used This Session'
            : 'Use 2-Min Emergency Unlock (1/session)';
        }
        openModal('modal-buddy-block');
        return;
      }
      if (app.builtin === 'notes') {
        openModal('modal-quick-notes');
      } else if (app.builtin === 'calculator') {
        openModal('modal-calculator');
      } else if (app.url) {
        window.open(app.url, '_blank', 'noopener,noreferrer');
      }
    }

    function renderAllowlist() {
      const grid = $('allowlistLauncherGrid');
      if (grid) {
        grid.innerHTML = '';
        ALLOWLIST_APPS.forEach(app => {
          const allowed = !!state.allowlist[app.id];
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `allowlist-item ${allowed ? '' : 'blocked'}`;
          btn.innerHTML = `<span class="al-ico">${app.icon}</span><span>${escapeHtml(app.name)}</span><span class="al-tag">${allowed ? 'Allowed' : 'Blocked'}</span>`;
          btn.onclick = () => openAllowedOrBlock(app);
          grid.appendChild(btn);
        });
      }
      const cfg = $('allowlistConfigList');
      if (cfg) {
        cfg.innerHTML = '';
        ALLOWLIST_APPS.forEach(app => {
          const row = document.createElement('div');
          row.className = 'allowlist-config-row';
          row.innerHTML = `<span>${app.icon} ${escapeHtml(app.name)}</span><label class="switch"><input type="checkbox" ${state.allowlist[app.id] ? 'checked' : ''} /><span></span></label>`;
          const cb = row.querySelector('input');
          cb.onchange = () => {
            state.allowlist[app.id] = cb.checked;
            saveState();
            renderAllowlist();
          };
          cfg.appendChild(row);
        });
      }
    }

    if ($('btnConfigAllowlist')) $('btnConfigAllowlist').onclick = () => { renderAllowlist(); openModal('modal-allowlist'); };
    if ($('btnEmergencyTwoMin')) $('btnEmergencyTwoMin').onclick = grantTwoMinuteEmergencyUnlock;
    if ($('btnBlockUseEmergency')) $('btnBlockUseEmergency').onclick = grantTwoMinuteEmergencyUnlock;

    // Quick Notes persistence
    const notesArea = $('quickNotesTextarea');
    if (notesArea) {
      notesArea.value = localStorage.getItem('studypost_quick_notes') || '';
      notesArea.addEventListener('input', () => {
        localStorage.setItem('studypost_quick_notes', notesArea.value);
        if ($('quickNotesSavedLabel')) $('quickNotesSavedLabel').textContent = `Saved at ${nowHHMM()}`;
      });
    }

    // Working Study Calculator
    let calcExpr = '';
    const calcDisplay = $('calcDisplay');
    const calcGrid = $('calcGrid');
    if (calcGrid && calcDisplay) {
      calcGrid.addEventListener('click', e => {
        const btn = e.target.closest('[data-calc]');
        if (!btn) return;
        const val = btn.dataset.calc;
        if (val === 'C') { calcExpr = ''; calcDisplay.value = '0'; return; }
        if (val === 'DEL') { calcExpr = calcExpr.slice(0, -1); calcDisplay.value = calcExpr || '0'; return; }
        if (val === '=') {
          if (!calcExpr) return;
          if (!/^[0-9+\-*/().\s]+$/.test(calcExpr)) { calcDisplay.value = 'Error'; calcExpr = ''; return; }
          try {
            const res = Function(`"use strict"; return (${calcExpr})`)();
            calcExpr = Number.isFinite(res) ? String(Math.round(res * 1e8) / 1e8) : 'Error';
            calcDisplay.value = calcExpr;
            if (calcExpr === 'Error') calcExpr = '';
          } catch (err) {
            calcDisplay.value = 'Error';
            calcExpr = '';
          }
          return;
        }
        calcExpr += val;
        calcDisplay.value = calcExpr;
      });
    }

    // Light / Dark Mode toggle
    const lightToggle = $('prefLightMode');
    function applyLightTheme() {
      document.body.classList.toggle('light-theme', !!(state.prefs && state.prefs.lightMode));
      if (lightToggle) lightToggle.checked = !!(state.prefs && state.prefs.lightMode);
    }
    if (lightToggle) {
      lightToggle.onchange = () => {
        state.prefs.lightMode = lightToggle.checked;
        saveState();
        applyLightTheme();
      };
    }
    applyLightTheme();

    // Cross-tab Study Room BroadcastChannel sync (for Web/PWA multi-tab)
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel('studypost-rooms');
      bc.onmessage = ev => {
        if (!ev.data || ev.data.room !== state.activeRoomCode) return;
        const r = getActiveRoom();
        if (ev.data.kind === 'chat' && ev.data.msg) {
          r.messages.push(ev.data.msg);
          saveState();
          renderChatMessages();
        }
      };
      const chatForm = $('chatForm');
      if (chatForm) {
        chatForm.addEventListener('submit', () => {
          const r = getActiveRoom();
          const latest = r.messages[r.messages.length - 1];
          if (latest) bc.postMessage({ room: r.code, kind: 'chat', msg: latest });
        });
      }
    }

    renderAllowlist();
    syncBreakAndEmergencyUI();
    setInterval(syncBreakAndEmergencyUI, 1000);

    // Web App / PWA Install Modal wiring (iPhone Safari, Android, Windows, macOS, Linux)
    const webBtn = $('btnWebAppsModal');
    const installBtn = $('btnInstallPwa');
    const installStatus = $('webAppInstallStatus');
    const installGuide = $('webAppInstallGuide');
    const ua = navigator.userAgent || '';
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);
    const isWindows = /Windows/i.test(ua);

    const syncInstallBtn = (canInstall) => {
      const standalone = !!(Native && Native.isStandalonePWA && Native.isStandalonePWA());
      if (installBtn) {
        installBtn.classList.toggle('hidden', standalone || !canInstall);
      }
      if (standalone && installStatus) {
        installStatus.textContent = 'Running as installed offline StudyPaws App ✓';
      }
      if (installGuide) {
        if (standalone) {
          installGuide.innerHTML = 'Installed on your device! All focus sessions, lo-fi audio &amp; pets work offline.';
        } else if (isIOS) {
          installGuide.innerHTML = '📱 <strong>iPhone / iPad (Safari):</strong> Tap the <strong>Share (⎋)</strong> button in Safari → tap <strong>Add to Home Screen</strong> → tap <strong>Add</strong> for a full-screen offline app!';
        } else if (canInstall) {
          installGuide.innerHTML = 'Click <strong>Install StudyPaws App</strong> above to add StudyPaws to your home screen or desktop!';
        } else if (isAndroid) {
          installGuide.innerHTML = '🤖 <strong>Android:</strong> Open browser menu (⋮) → tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.';
        } else if (isWindows) {
          installGuide.innerHTML = '🪟 <strong>Windows (Edge / Chrome):</strong> Click the <strong>Install (⊕)</strong> icon in the address bar, or download the native <code>.exe</code> below.';
        } else {
          installGuide.innerHTML = '💻 <strong>Desktop / Mobile:</strong> Use your browser’s <strong>Install app</strong> / <strong>Add to Home Screen</strong> option to run StudyPaws offline!';
        }
      }
    };
    if (webBtn && window.SP_PLATFORM === 'web') {
      webBtn.classList.remove('hidden');
      syncInstallBtn(!!(Native && Native.canInstallPWA && Native.canInstallPWA()));
      webBtn.onclick = () => {
        syncInstallBtn(!!(Native && Native.canInstallPWA && Native.canInstallPWA()));
        openModal('modal-webapp');
      };
    }
    window.__spOnInstallable = canInstall => syncInstallBtn(canInstall);
    if (installBtn) {
      installBtn.onclick = () => {
        if (!Native || !Native.promptInstallPWA) return;
        Native.promptInstallPWA().then(outcome => {
          if (outcome === 'accepted') {
            showToast('StudyPaws installed as an app!', '🌸');
            syncInstallBtn(false);
            closeAllModals();
          }
        });
      };
    }
  }

  init();
})();
