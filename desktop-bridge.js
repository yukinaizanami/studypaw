/* StudyPaws: Cross-platform Desktop Bridge (Windows .exe Go Backend & Arch Linux GTK4/WebKit6) */
(function () {
  // If Android Java bridge is already injected, keep it as-is.
  if (window.StudyPawsNative && typeof window.StudyPawsNative.isNativeApp === 'function') {
    window.SP_PLATFORM = 'android';
    return;
  }

  // Detect Linux GTK4/WebKit6 native bridge
  const isGtkWebKit = !!(
    window.webkit &&
    window.webkit.messageHandlers &&
    window.webkit.messageHandlers.studypaws
  );

  // Detect Go Windows/Desktop backend ONLY when explicitly injected by Go host
  const isLocalHostApp = !!window.__SP_DESKTOP_MODE__;

  window.SP_PLATFORM = isGtkWebKit ? 'arch' : (isLocalHostApp ? 'windows' : 'web');

  let focusLocked = false;
  let backupCache = typeof window.__spInitBackup === 'string' ? window.__spInitBackup : '';
  let backendAvailable = isLocalHostApp;
  let wakeLockWanted = false;
  let wakeLockSentinel = null;
  let deferredInstallPrompt = null;

  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (typeof window.__spOnInstallable === 'function') window.__spOnInstallable(true);
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (typeof window.__spOnInstallable === 'function') window.__spOnInstallable(false);
  });

  function syncWebWakeLock() {
    if (window.SP_PLATFORM !== 'web') return;
    try {
      if (wakeLockWanted && !document.hidden && 'wakeLock' in navigator && navigator.wakeLock.request) {
        if (!wakeLockSentinel) {
          navigator.wakeLock.request('screen')
            .then(sentinel => {
              wakeLockSentinel = sentinel;
              sentinel.addEventListener('release', () => { wakeLockSentinel = null; });
            })
            .catch(() => {});
        }
      } else if (!wakeLockWanted && wakeLockSentinel) {
        wakeLockSentinel.release().catch(() => {});
        wakeLockSentinel = null;
      }
    } catch (e) {}
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && wakeLockWanted) syncWebWakeLock();
  });

  // Send JSON payload to GTK4/WebKit6 Python host
  function postGtk(type, payload) {
    if (!isGtkWebKit) return;
    try {
      window.webkit.messageHandlers.studypaws.postMessage(JSON.stringify({ type, ...(payload || {}) }));
    } catch (e) {}
  }

  // Send JSON payload to Go desktop HTTP backend
  function postApi(path, body, keepalive) {
    if (!backendAvailable) return;
    try {
      fetch(path, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body || {}),
        keepalive: !!keepalive
      }).catch(() => {});
    } catch (e) {}
  }

  // Preload backup state synchronously-ish from desktop host
  window.__spSetDesktopBackup = function (json) {
    backupCache = typeof json === 'string' ? json : '';
  };

  if (isLocalHostApp) {
    try {
      fetch('/api/state', { cache: 'no-store' })
        .then(r => (r.ok ? r.json() : null))
        .then(data => {
          if (data && typeof data.json === 'string' && data.json) {
            backupCache = data.json;
            try {
              if (!localStorage.getItem('studypaws_v1')) {
                localStorage.setItem('studypaws_v1', data.json);
                if (typeof window.__spReloadState === 'function') window.__spReloadState();
              }
            } catch (e) {}
          }
        })
        .catch(() => { backendAvailable = false; });

      // Heartbeat so Go backend exits cleanly when the window is closed
      const beat = () => postApi('/api/heartbeat', { locked: focusLocked });
      beat();
      setInterval(beat, 3000);
      window.addEventListener('beforeunload', () => {
        if (navigator.sendBeacon) {
          try {
            navigator.sendBeacon('/api/window-close', JSON.stringify({ locked: focusLocked }));
          } catch (e) {}
        }
      });
    } catch (e) {}
  }

  // Request browser/desktop fullscreen cleanly for Focus Mode
  function enterFullscreen() {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } catch (e) {}
  }
  function exitFullscreen() {
    try {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }
    } catch (e) {}
  }

  // Browser notification helper (for web fallback)
  function webNotify(title, body) {
    try {
      if (!('Notification' in window)) return;
      const show = () => {
        const n = new Notification(title, {
          body,
          icon: './icons/icon-192.png',
          badge: './icons/icon-192.png',
          tag: 'studypaws-phase'
        });
        n.onclick = () => {
          try { window.focus(); } catch (e) {}
          n.close();
        };
      };
      if (Notification.permission === 'granted') {
        show();
      } else if (Notification.permission !== 'denied') {
        Notification.requestPermission().then(p => {
          if (p === 'granted') show();
        }).catch(() => {});
      }
    } catch (e) {}
  }

  function copyFallback(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    } catch (e) {}
  }

  window.StudyPawsNative = {
    isNativeApp() { return isGtkWebKit || isLocalHostApp; },
    getPlatform() { return window.SP_PLATFORM; },

    updateTimerNotification(title, text, running) {
      this.updateTimerNotificationLocked(title, text, running, focusLocked);
    },

    updateTimerNotificationLocked(title, text, running, locked) {
      if (running && title) {
        const clean = String(title).replace(/^StudyPaws\s*—\s*/, '');
        document.title = `${clean} • StudyPaws`;
      } else {
        document.title = 'StudyPaws';
      }
      if (isGtkWebKit) {
        postGtk('timerUpdate', { title, text, running: !!running, locked: !!locked });
      } else if (isLocalHostApp) {
        postApi('/api/timer', { title, text, running: !!running, locked: !!locked });
      }
    },

    setFocusLock(locked) {
      focusLocked = !!locked;
      if (isGtkWebKit) {
        postGtk('focusLock', { locked: focusLocked });
      } else if (isLocalHostApp) {
        postApi('/api/focus-lock', { locked: focusLocked });
      }
      if (focusLocked) enterFullscreen();
      else exitFullscreen();
    },

    isFocusLocked() { return focusLocked; },
    isFullscreen() { return !!document.fullscreenElement; },
    requestFullscreen() { enterFullscreen(); },

    emergencyExit(minimizeApp) {
      focusLocked = false;
      wakeLockWanted = false;
      syncWebWakeLock();
      exitFullscreen();
      if (isGtkWebKit) {
        postGtk('emergencyExit', { minimize: !!minimizeApp });
      } else if (isLocalHostApp) {
        postApi('/api/emergency-exit', { minimize: !!minimizeApp }, true);
      }
    },

    consumePendingEmergencyExit() { return false; },

    stopTimerNotification() {
      document.title = 'StudyPaws';
      if (isGtkWebKit) {
        postGtk('timerStop', {});
      } else if (isLocalHostApp) {
        postApi('/api/timer-stop', {});
      }
    },

    requestNotificationPermission() {
      try {
        if (window.SP_PLATFORM !== 'web' || !('Notification' in window)) {
          return Promise.resolve('unsupported');
        }
        if (Notification.permission === 'granted' || Notification.permission === 'denied') {
          return Promise.resolve(Notification.permission);
        }
        return Notification.requestPermission().catch(() => Notification.permission);
      } catch (e) {
        return Promise.resolve('unsupported');
      }
    },

    notifyPhaseComplete(title, text) {
      if (isGtkWebKit) {
        postGtk('notify', { title, text });
      } else if (isLocalHostApp) {
        postApi('/api/notify', { title, text });
      } else {
        webNotify(title, text);
      }
    },

    vibrate() {},
    vibratePattern() {},
    setKeepScreenOn(keepOn) {
      if (isGtkWebKit) {
        postGtk('keepAwake', { keepOn: !!keepOn });
      } else if (isLocalHostApp) {
        postApi('/api/keep-awake', { keepOn: !!keepOn });
      } else {
        wakeLockWanted = !!keepOn;
        syncWebWakeLock();
      }
    },
    scheduleBreakReturn(endTimeMs) {
      const endMs = Math.max(0, Math.round(Number(endTimeMs) || 0));
      if (isGtkWebKit) {
        postGtk('scheduleBreakReturn', { endTimeMs: endMs });
      } else if (isLocalHostApp) {
        postApi('/api/break-schedule', { endTimeMs: endMs });
      }
    },
    cancelBreakReturn() {
      this.scheduleBreakReturn(0);
    },
    returnToApp() {
      if (isGtkWebKit) {
        postGtk('returnToApp', {});
      } else if (isLocalHostApp) {
        postApi('/api/return-to-app', {});
      } else {
        try { window.focus(); } catch (e) {}
      }
    },
    startLanRelay() {
      if (isLocalHostApp) {
        return fetch('/api/relay/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ port: 8787 })
        }).then(r => r.json()).catch(() => ({ ok: false }));
      }
      if (isGtkWebKit) {
        postGtk('relayStart', {});
        return Promise.resolve({ ok: true, pending: true });
      }
      return Promise.resolve({ ok: false, error: 'LAN host requires Desktop app (.exe or Linux)' });
    },
    stopLanRelay() {
      if (isLocalHostApp) {
        return fetch('/api/relay/stop', { method: 'POST' }).then(r => r.json()).catch(() => ({ ok: false }));
      }
      if (isGtkWebKit) {
        postGtk('relayStop', {});
      }
      return Promise.resolve({ ok: true });
    },
    startGoogleOAuth(clientId) {
      if (isLocalHostApp) {
        return fetch('/api/oauth/start', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ clientId })
        }).then(r => r.json()).catch(() => ({ ok: false, error: 'OAuth unavailable' }));
      }
      return Promise.resolve({ ok: false, error: 'Use Quick Gmail Sign-In on this platform, or configure Google OAuth on desktop (.exe).' });
    },
    pollGoogleOAuth() {
      if (isLocalHostApp) {
        return fetch('/api/oauth/status', { cache: 'no-store' }).then(r => r.json()).catch(() => ({ active: false }));
      }
      return Promise.resolve({ active: false });
    },
    setStatusBarColor() {},

    openYtMusic(url) {
      const target = (url && url.trim()) ? url.trim() : 'https://music.youtube.com/';
      if (isGtkWebKit) {
        postGtk('openUrl', { url: target });
      } else if (isLocalHostApp) {
        postApi('/api/open-url', { url: target });
      } else {
        window.open(target, '_blank', 'noopener,noreferrer');
      }
    },

    openExternal(url) {
      this.openYtMusic(url);
    },

    shareText(text) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).catch(() => copyFallback(text));
      } else {
        copyFallback(text);
      }
      if (isGtkWebKit) {
        postGtk('copyText', { text });
      }
    },

    nativeShare(payload) {
      if (window.SP_PLATFORM === 'web' && navigator.share) {
        return navigator.share(payload).then(() => true).catch(() => false);
      }
      return Promise.resolve(false);
    },

    canInstallPWA() { return !!deferredInstallPrompt; },
    isStandalonePWA() {
      return !!(
        (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
        window.navigator.standalone === true
      );
    },
    promptInstallPWA() {
      if (!deferredInstallPrompt) return Promise.resolve('unavailable');
      const p = deferredInstallPrompt;
      deferredInstallPrompt = null;
      return p.prompt()
        .then(() => p.userChoice)
        .then(choice => (choice && choice.outcome) || 'dismissed')
        .catch(() => 'error');
    },

    saveBackup(json) {
      backupCache = json || '';
      if (isGtkWebKit) {
        postGtk('saveBackup', { json: backupCache });
      } else if (isLocalHostApp) {
        postApi('/api/state', { json: backupCache });
      }
    },

    loadBackup() {
      return backupCache || '';
    }
  };

  // Register offline-first Service Worker when served as a website/PWA
  if (
    window.SP_PLATFORM === 'web' &&
    'serviceWorker' in navigator &&
    (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
  ) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
