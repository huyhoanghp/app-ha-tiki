'use strict';

(function () {
  try {
    const th = localStorage.getItem('tk_theme');
    if (th) document.documentElement.dataset.theme = th;
    const st = localStorage.getItem('tk_uistyle');
    if (st && st !== 'classic') document.documentElement.dataset.style = st;
    const fs = parseFloat(localStorage.getItem('tk_fontscale'));
    if (fs) document.documentElement.style.setProperty('--font-scale', String(fs));
  } catch (e) {}
})();

if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  let updateClicked = false;

  function showUpdateBanner() {
    const b = document.getElementById('update-banner');
    if (b) b.classList.remove('hidden');
  }

  function initUpdateCheck() {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (updateClicked) location.reload();
    });

    const handleReg = (reg) => {
      if (!reg) return;
      if (reg.waiting && navigator.serviceWorker.controller) showUpdateBanner();
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) showUpdateBanner();
        });
      });
    };

    navigator.serviceWorker.register('sw.js').then(handleReg).catch(() => {});

    const checkUpdate = () => {
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (reg) reg.update().catch(() => {});
      }).catch(() => {});
    };
    setInterval(checkUpdate, 60000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) checkUpdate();
    });
  }

  window.addEventListener('load', () => {
    initUpdateCheck();
  });

  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('btn-update');
    const btnClose = document.getElementById('btn-update-close');
    if (btn) {
      btn.addEventListener('click', () => {
        updateClicked = true;
        navigator.serviceWorker.getRegistration().then((reg) => {
          if (reg && reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
          else location.reload();
        }).catch(() => location.reload());
      });
    }
    if (btnClose) {
      btnClose.addEventListener('click', () => {
        const b = document.getElementById('update-banner');
        if (b) b.classList.add('hidden');
      });
    }
  });
}

const SESSION_KEY = 'tk_last_active';
const SESSION_TIMEOUT = 5 * 60 * 1000;

let offlineTimer = null;
let offlineShown = false;

function setOfflineBanner(offline) {
  const b = document.getElementById('offline-banner');
  if (!b) return;
  if (offline) {
    clearTimeout(offlineTimer);
    offlineShown = true;
    b.textContent = t('offline.text');
    b.classList.remove('hidden', 'ok');
  } else if (offlineShown) {
    clearTimeout(offlineTimer);
    offlineShown = false;
    b.textContent = t('offline.reconnect');
    b.classList.add('ok');
    b.classList.remove('hidden');
    offlineTimer = setTimeout(() => b.classList.add('hidden'), 2500);
  }
}

window.addEventListener('offline', () => setOfflineBanner(true));
window.addEventListener('online', () => setOfflineBanner(false));

function touchSession() {
  try { localStorage.setItem(SESSION_KEY, String(Date.now())); } catch (e) {}
}

function sessionExpired() {
  let last = 0;
  try { last = parseInt(localStorage.getItem(SESSION_KEY), 10) || 0; } catch (e) {}
  return last > 0 && (Date.now() - last) > SESSION_TIMEOUT;
}

async function enforceSession() {
  if (!state.user) return;
  document.querySelectorAll('.modal-backdrop').forEach((m) => m.classList.add('hidden'));
  try {
    await store.signOut();
    toast(t('session.expired'));
  } catch (e) {}
}

function initSessionGuard() {
  if (!isFirebase) return;
  [800, 2500, 5000].forEach((d) => setTimeout(() => {
    if (state.user && sessionExpired()) enforceSession();
  }, d));
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      touchSession();
    } else if (state.user) {
      if (sessionExpired()) enforceSession();
      else touchSession();
    }
  });
  setInterval(() => { if (!document.hidden && state.user) touchSession(); }, 30000);
  window.addEventListener('pagehide', touchSession);
  window.addEventListener('beforeunload', touchSession);
}

document.addEventListener('DOMContentLoaded', () => {
  initApp();
  initSessionGuard();
  if (isFirebase) {
    try {
      let hadConn = false;
      firebase.database().ref('.info/connected').on('value', (snap) => {
        if (snap.val()) {
          hadConn = true;
          setOfflineBanner(false);
        } else if (hadConn) {
          setOfflineBanner(true);
        }
      });
    } catch (e) {}
  }
});
