/* ============================================================
   App Tiet Kiem - ui-settings.js
   Giao dien cau hinh: theme/style/font/lang, sinh trac + PIN,
   doi mat khau, backup/restore, khoa app
   ============================================================ */
const THEME_KEY = 'tk_theme';

function applyTheme(theme, save) {
  const t = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = t;
  try {
    if (save) localStorage.setItem(THEME_KEY, t);
    else localStorage.removeItem(THEME_KEY);
  } catch (e) {}
  updateModeNow();
  if (typeof renderCharts === 'function' && state.user && $id('tab-phantich') && $id('tab-phantich').classList.contains('active')) renderCharts();
  if (typeof renderReportCharts === 'function' && state.user && $id('tab-phantich').classList.contains('active')) renderReportCharts();
  if (typeof renderAnalysis === 'function' && state.user && $id('tab-phantich').classList.contains('active')) renderAnalysis();
}

function updateModeNow() {
  const mn = $id('mode-now');
  if (mn) mn.textContent = t('settings.modeNow', { mode: isDarkTheme() ? t('mode.dark') : t('mode.light') });
}

function initTheme() {
  let t = null;
  try { t = localStorage.getItem(THEME_KEY); } catch (e) {}
  applyTheme(t || state.settings.theme || 'light', !!t);
}

function initUiPrefs() {
  try {
    const s = localStorage.getItem('tk_uistyle');
    if (s) applyUiStyle(s, false);
    const f = localStorage.getItem('tk_fontscale');
    if (f) applyFontScale(parseFloat(f), false);
    const savedLang = localStorage.getItem('tk_lang');
    if (savedLang) state.settings.lang = savedLang;
  } catch (e) {}
  applyI18n();
}

async function persistSettings(patch) {
  Object.assign(state.settings, patch);
  bumpDataVer();
  try { await store.saveSettings(state.settings); } catch (e) {}
}

/* ================= BIOMETRIC + PIN ================= */

const BIO_KEY = 'tk_biocreds';
let pinResolver = null;
let pinMode = 'setup';

function bioGetAll() {
  try { return JSON.parse(localStorage.getItem(BIO_KEY)) || {}; } catch (e) { return {}; }
}

function bioSet(email, data) {
  const all = bioGetAll();
  all[email] = data;
  localStorage.setItem(BIO_KEY, JSON.stringify(all));
}

function bioRemove(email) {
  const all = bioGetAll();
  delete all[email];
  localStorage.setItem(BIO_KEY, JSON.stringify(all));
}

function obfuscate(s) {
  const k = 'tk2026';
  let out = '';
  for (let i = 0; i < s.length; i++) out += String.fromCharCode(s.charCodeAt(i) ^ k.charCodeAt(i % k.length));
  return btoa(unescape(encodeURIComponent(out)));
}

function deobfuscate(b) {
  const k = 'tk2026';
  const s = decodeURIComponent(escape(atob(b)));
  let out = '';
  for (let i = 0; i < s.length; i++) out += String.fromCharCode(s.charCodeAt(i) ^ k.charCodeAt(i % k.length));
  return out;
}

function b64urlEncode(buf) {
  return btoa(String.fromCharCode.apply(null, new Uint8Array(buf)))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(s) {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
}

async function bioAvailable() {
  try {
    return !!(window.PublicKeyCredential
      && PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable
      && await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable());
  } catch (e) { return false; }
}

function bioErrText(err) {
  const m = (err && err.message) || '';
  if (m.indexOf('credential manager') > -1) return t('bio.err.credman');
  if (err && err.name === 'NotAllowedError') return t('bio.err.cancelled');
  if (err && err.name === 'NotSupportedError') return t('bio.err.unsupported');
  if (err && err.name === 'SecurityError') return t('bio.err.security');
  return m || t('bio.err.unknown');
}

function openPinModal(mode) {
  pinMode = mode;
  return new Promise((resolve) => {
    pinResolver = resolve;
    $id('pin-title').textContent = mode === 'setup' ? t('pin.setupTitle') : t('pin.enterTitle');
    $id('pin-sub').textContent = mode === 'setup' ? t('pin.setupSub') : t('pin.enterSub');
    $id('pin-input').value = '';
    $id('pin-input2').value = '';
    $id('pin-input2').classList.toggle('hidden', mode !== 'setup');
    $id('modal-pin').classList.remove('hidden');
    setTimeout(() => $id('pin-input').focus(), 60);
  });
}

function closePinModal(result) {
  $id('modal-pin').classList.add('hidden');
  if (pinResolver) {
    const r = pinResolver;
    pinResolver = null;
    r(result);
  }
}

function confirmPin() {
  const p1 = $id('pin-input').value.trim();
  const p2 = $id('pin-input2').value.trim();
  if (!/^\d{4,6}$/.test(p1)) { toast(t('pin.warn')); return; }
  if (pinMode === 'setup') {
    if (p1 !== p2) { toast(t('pin.mismatch')); return; }
    closePinModal(p1);
  } else {
    closePinModal(p1);
  }
}

function updateBioLoginVisibility() {
  const wrap = $id('bio-login-wrap');
  if (!wrap) return;
  const entries = Object.entries(bioGetAll()).filter(([, d]) => d && d.pwd);
  if (entries.length) {
    const [email] = entries[0];
    wrap.classList.remove('hidden');
    $id('bio-login-email').textContent = '🔐 ' + email;
  } else {
    wrap.classList.add('hidden');
  }
}

function doBioLogin(email, data) {
  $id('login-email').value = email;
  $id('login-pass').value = deobfuscate(data.pwd);
  $id('login-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true }));
}

async function bioLogin() {
  const entries = Object.entries(bioGetAll()).filter(([, d]) => d && d.pwd);
  if (!entries.length) return;
  const [email, data] = entries[0];
  const btn = $id('btn-bio-login');
  const restore = () => {
    btn.disabled = false;
    btn.textContent = t('btn.bioLogin');
  };
  btn.disabled = true;
  btn.textContent = t('bio.verifying');
  try {
    if (data.credId) {
      try {
        const challenge = crypto.getRandomValues(new Uint8Array(32));
        const assertion = await navigator.credentials.get({
          publicKey: {
            challenge: challenge,
            rpId: location.hostname,
            allowCredentials: [{ id: b64urlDecode(data.credId), type: 'public-key' }],
            userVerification: 'required',
            timeout: 60000
          }
        });
        if (assertion) {
          doBioLogin(email, data);
          restore();
          return;
        }
      } catch (err) {
        toast(t('bio.toastBioFail', { err: bioErrText(err) }));
      }
    }
    if (data.pin) {
      const pin = await openPinModal('login');
      if (pin && pin === data.pin) {
        doBioLogin(email, data);
      } else if (pin) {
        toast(t('pin.wrong'));
      }
      restore();
      return;
    }
    toast(t('bio.toastNoPin'));
    restore();
  } catch (err) {
    restore();
  }
}

async function toggleBioSetting(enabled) {
  if (!isFirebase) { $id('st-bio').checked = false; toast(t('bio.toastNoFirebase')); return; }
  const email = state.user && state.user.email;
  if (!email) return;
  if (!enabled) {
    bioRemove(email);
    toast(t('bio.toastDisabled'));
    updateBioNote();
    return;
  }
  const pwd = $id('st-curpass').value;
  if (!pwd) {
    $id('st-bio').checked = false;
    toast(t('bio.toastNeedPwd'));
    return;
  }
  let credId = '';
  if (await bioAvailable()) {
    const challenge = crypto.getRandomValues(new Uint8Array(32));
    const user = {
      id: crypto.getRandomValues(new Uint8Array(16)),
      name: email,
      displayName: state.settings.owner || email
    };
    const variants = [
      {
        challenge: challenge,
        rp: { name: 'App Tiet Kiem', id: location.hostname },
        user: user,
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { userVerification: 'required', residentKey: 'preferred' },
        timeout: 60000,
        attestation: 'none'
      },
      {
        challenge: challenge,
        rp: { name: 'App Tiet Kiem' },
        user: user,
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
        authenticatorSelection: { userVerification: 'required' },
        timeout: 60000,
        attestation: 'none'
      },
      {
        challenge: challenge,
        rp: { name: 'App Tiet Kiem' },
        user: user,
        pubKeyCredParams: [{ type: 'public-key', alg: -7 }],
        authenticatorSelection: { userVerification: 'preferred' },
        timeout: 60000,
        attestation: 'none'
      }
    ];
    for (const opt of variants) {
      try {
        const cred = await navigator.credentials.create({ publicKey: opt });
        credId = b64urlEncode(cred.rawId);
        break;
      } catch (err) {
        credId = '';
      }
    }
  }
  if (credId) {
    bioSet(email, { credId: credId, pwd: obfuscate(pwd), pin: '' });
    toast(t('bio.toastBioOn'));
  } else {
    const pin = await openPinModal('setup');
    if (!pin) {
      $id('st-bio').checked = false;
      updateBioNote();
      return;
    }
    bioSet(email, { credId: '', pwd: obfuscate(pwd), pin: pin });
    toast(t('bio.toastPinOn'));
  }
  updateBioNote();
  updateBioLoginVisibility();
}

function updateBioNote() {
  const note = $id('bio-note');
  if (!note) return;
  bioAvailable().then((ok) => {
    const email = state.user && state.user.email;
    const d = email ? bioGetAll()[email] : null;
    if (d && d.credId) note.textContent = t('bio.noteOnBio', { email: email });
    else if (d && d.pin) note.textContent = t('bio.noteOnPin', { email: email });
    else if (!ok) note.textContent = t('bio.noteUnsupported');
    else note.textContent = t('bio.noteOff');
  });
}

/* ================= PASSWORD CHANGE ================= */

async function changePassword() {
  if (!isFirebase) { toast(t('bio.toastNoFirebase')); return; }
  const cur = $id('st-curpass').value;
  const nw = $id('st-newpass').value;
  const nw2 = $id('st-newpass2').value;
  if (!cur || !nw) { toast(t('pw.toastNeedBoth')); return; }
  if (nw.length < 6) { toast(t('pw.toastShort')); return; }
  if (nw !== nw2) { toast(t('pw.toastMatch')); return; }
  const btn = $id('btn-changepass');
  btn.disabled = true;
  btn.textContent = t('pw.processing');
  try {
    const cred = firebase.auth.EmailAuthProvider.credential(state.user.email, cur);
    await firebase.auth().currentUser.reauthenticateWithCredential(cred);
    await firebase.auth().currentUser.updatePassword(nw);
    $id('st-curpass').value = '';
    $id('st-newpass').value = '';
    $id('st-newpass2').value = '';
    const all = bioGetAll();
    if (all[state.user.email]) {
      all[state.user.email].pwd = obfuscate(nw);
      localStorage.setItem(BIO_KEY, JSON.stringify(all));
    }
    toast(t('pw.toastOk'));
  } catch (err) {
    const code = (err && err.code) || '';
    if (code.indexOf('wrong-password') > -1 || code.indexOf('invalid-credential') > -1) toast(t('pw.toastWrongCur'));
    else if (code.indexOf('weak-password') > -1) toast(t('pw.toastWeak'));
    else if (code.indexOf('requires-recent-login') > -1) toast(t('pw.toastOldSession'));
    else if (code.indexOf('too-many-requests') > -1) toast(t('pw.toastTooMany'));
    else toast(t('pw.toastErr', { msg: err.message || t('bio.err.unknown') }));
  } finally {
    btn.disabled = false;
    btn.textContent = t('pw.btn');
  }
}


async function doBackup() {
  try {
    const txMap = {};
    for (const tx of state.transactions) {
      const copy = Object.assign({}, tx);
      delete copy.id;
      txMap[tx.id] = copy;
    }
    const payload = {
      app: 'tietkiem',
      version: APP_VERSION,
      exportedAt: new Date().toISOString(),
      account: state.user ? state.user.email : '',
      settings: state.settings,
      transactions: txMap,
      pockets: state.pockets || {}
    };
    if (typeof store.listPocketLog === 'function') {
      try { payload.pocketLog = await store.listPocketLog(); } catch (e) {}
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'tietkiem-backup_' + todayStr() + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    try {
      await persistSettings({ lastBackup: new Date().toISOString() });
    } catch (e) {}
    toast(t('backup.done'));
  } catch (err) {
    toast(t('toast.error', { msg: err.message }));
  }
}

function restoreFileSelected(e) {
  const file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    let data;
    try {
      data = JSON.parse(reader.result);
    } catch (err) {
      toast(t('backup.badFile'));
      return;
    }
    if (!data || data.app !== 'tietkiem' || typeof data.transactions !== 'object' || data.transactions === null) {
      toast(t('backup.badFile'));
      return;
    }
    const n = Object.keys(data.transactions).length;
    askConfirm(t('backup.confirmReplace', { n: n }), async () => {
      try {
        await store.restoreAll(data);
        if (!isFirebase) handleData(await MockStore.init());
        toast(t('backup.restored'));
      } catch (err) {
        toast(t('toast.error', { msg: err.message }));
      }
    });
  };
  reader.readAsText(file);
}

/* ================= APP LOCK ================= */

const LOCK_KEY = 'tk_lock_enabled';
const LOCK_PIN_KEY = 'tk_lock_pin';
const LOCK_FAILS_KEY = 'tk_lock_fails';
const LOCK_UNTIL_KEY = 'tk_lock_until';
let lockHiddenAt = 0;

async function hashPinV2(pin, saltB64) {
  const enc = new TextEncoder();
  const keyMat = await crypto.subtle.importKey('raw', enc.encode(String(pin)), 'PBKDF2', false, ['deriveBits']);
  const salt = Uint8Array.from(atob(saltB64), (c) => c.charCodeAt(0));
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: salt, iterations: 100000 }, keyMat, 256);
  let bin = '';
  new Uint8Array(bits).forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin);
}

async function setLockPin(pin) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  let sb = '';
  salt.forEach((b) => { sb += String.fromCharCode(b); });
  const saltB64 = btoa(sb);
  const hash = await hashPinV2(pin, saltB64);
  localStorage.setItem(LOCK_KEY, '1');
  localStorage.setItem(LOCK_PIN_KEY, 'v2:' + saltB64 + ':' + hash);
  localStorage.removeItem(LOCK_FAILS_KEY);
  localStorage.removeItem(LOCK_UNTIL_KEY);
}

async function verifyLockPin(pin) {
  const stored = localStorage.getItem(LOCK_PIN_KEY) || '';
  if (stored.startsWith('v2:')) {
    const parts = stored.split(':');
    return (await hashPinV2(pin, parts[1])) === parts[2];
  }
  if (stored && pin === stored) {
    try { await setLockPin(pin); } catch (e) {}
    return true;
  }
  return false;
}

function lockFailsGet() {
  return parseInt(localStorage.getItem(LOCK_FAILS_KEY) || '0', 10) || 0;
}

function lockUntilGet() {
  return parseInt(localStorage.getItem(LOCK_UNTIL_KEY) || '0', 10) || 0;
}

function lockRegisterFail() {
  const n = lockFailsGet() + 1;
  try {
    localStorage.setItem(LOCK_FAILS_KEY, String(n));
    if (n >= 5) {
      localStorage.setItem(LOCK_UNTIL_KEY, String(Date.now() + 10 * 60 * 1000));
      localStorage.removeItem(LOCK_FAILS_KEY);
    }
  } catch (e) {}
  return n;
}

function lockClearFails() {
  try { localStorage.removeItem(LOCK_FAILS_KEY); } catch (e) {}
}

function lockEnabled() {
  try { return localStorage.getItem(LOCK_KEY) === '1' && localStorage.getItem(LOCK_PIN_KEY); } catch (e) { return false; }
}

function showLockScreen() {
  const el = $id('lock-screen');
  if (el) el.classList.remove('hidden');
}

async function unlockFlow() {
  const remainMs = lockUntilGet() - Date.now();
  if (remainMs > 0) {
    const mins = Math.ceil(remainMs / 60000);
    toast(t('lock.lockedOut', { n: mins }));
    return;
  }
  const bio = bioGetAll()[state.user && state.user.email];
  if (bio && bio.credId) {
    try {
      const challenge = crypto.getRandomValues(new Uint8Array(32));
      await navigator.credentials.get({
        publicKey: {
          challenge: challenge,
          rpId: location.hostname,
          allowCredentials: [{ id: b64urlDecode(bio.credId), type: 'public-key' }],
          userVerification: 'required',
          timeout: 60000
        }
      });
      $id('lock-screen').classList.add('hidden');
      window.__unlocked = true;
      lockClearFails();
      touchSession();
      return;
    } catch (err) {
      toast(t('bio.toastBioFail', { err: bioErrText(err) }));
    }
  }
  const pin = await openPinModal('login');
  if (pin && await verifyLockPin(pin)) {
    $id('lock-screen').classList.add('hidden');
    window.__unlocked = true;
    lockClearFails();
    touchSession();
  } else if (pin) {
    const fails = lockRegisterFail();
    const remainMs2 = lockUntilGet() - Date.now();
    if (remainMs2 > 0) {
      toast(t('lock.lockedOut', { n: Math.ceil(remainMs2 / 60000) }));
    } else {
      toast(t('lock.attemptsLeft', { n: 5 - fails }));
    }
  }
}

function initAppLock() {
  const btn = $id('btn-unlock');
  if (btn) btn.addEventListener('click', unlockFlow);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      lockHiddenAt = Date.now();
    } else if (lockEnabled() && lockHiddenAt && (Date.now() - lockHiddenAt > 2000) && state.user && state.accessGranted) {
      if ($id('lock-screen').classList.contains('hidden')) showLockScreen();
    }
  });
  window.addEventListener('pageshow', () => {
    if (lockEnabled() && state.user && state.accessGranted) showLockScreen();
  });
}

async function toggleLockSetting(enabled) {
  if (!enabled) {
    try { localStorage.removeItem(LOCK_KEY); } catch (e) {}
    updateLockNote();
    toast(t('lock.disabled'));
    return;
  }
  const pin = await openPinModal('setup');
  if (!pin) {
    $id('st-lock').checked = false;
    return;
  }
  try {
    await setLockPin(pin);
  } catch (e) {
    $id('st-lock').checked = false;
    toast('❌ ' + e.message);
    return;
  }
  updateLockNote();
  toast(t('lock.enabled'));
}

function updateLockNote() {
  const note = $id('lock-note');
  if (!note) return;
  note.textContent = lockEnabled() ? t('lock.noteOn') : t('lock.noteOff');
}


function syncSettingsUI() {
  const s = state.settings;
  const segSet = (id, v) => {
    const seg = $id(id);
    if (!seg) return;
    seg.querySelectorAll('button[data-v]').forEach((b) => b.classList.toggle('on', b.dataset.v === v));
  };
  segSet('seg-theme', document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  segSet('seg-style', s.uiStyle || 'classic');
  segSet('seg-font', String(s.fontScale || 1));
  segSet('seg-lang', currentLang());
  updateModeNow();
}

function fillAppInfo() {
  const el = $id('app-info');
  if (!el) return;
  const rows = [
    ['info.name', '💰 ' + t('brand.title')],
    ['info.version', APP_VERSION],
    ['info.updated', APP_UPDATED],
    ['info.account', (state.user && state.user.email) || '—'],
    ['info.db', isFirebase ? t('info.dbFb') : t('info.dbLocal')]
  ];
  el.innerHTML = rows.map((r) =>
    '<div class="appinfo-row"><span>' + escHtml(t(r[0])) + '</span><b>' + escHtml(String(r[1])) + '</b></div>'
  ).join('')
  + '<div class="appinfo-row"><span>' + escHtml(t('info.guide')) + '</span><a href="huong-dan.html" target="_blank" rel="noopener">📖</a></div>';
}

function openSettings() {
  const s = state.settings;
  $id('st-owner').value = s.owner;
  setDateField($id('st-start'), s.startDate);
  $id('st-cycle').value = s.cycleWeeks;
  $id('st-sources').value = (s.sources || []).join('\n');
  $id('st-purposes').value = (s.purposes || []).join('\n');
  syncSettingsUI();
  fillAppInfo();
  const securityVisible = isFirebase;
  $id('st-security-divider').classList.toggle('hidden', !securityVisible);
  $id('st-curpass').parentElement.classList.toggle('hidden', !securityVisible);
  $id('st-newpass').parentElement.classList.toggle('hidden', !securityVisible);
  $id('st-newpass2').parentElement.classList.toggle('hidden', !securityVisible);
  $id('btn-changepass').classList.toggle('hidden', !securityVisible);
  $id('st-bio').parentElement.classList.toggle('hidden', !securityVisible);
  $id('bio-note').classList.toggle('hidden', !securityVisible);
  if (securityVisible) {
    const email = state.user && state.user.email;
    $id('st-bio').checked = !!(email && bioGetAll()[email]);
    updateBioNote();
  }
  $id('st-lock').checked = lockEnabled();
  updateLockNote();
  $id('modal-settings').classList.remove('hidden');
}

async function submitSettings(e) {
  e.preventDefault();
  const form = e.target;
  if (form.dataset.busy === '1') return;
  const lines = (v) => v.split('\n').map((x) => x.trim()).filter(Boolean);
  const settings = Object.assign({}, state.settings, {
    owner: $id('st-owner').value.trim() || DEFAULT_SETTINGS.owner,
    startDate: $id('st-start').dataset.iso || SEED_DATE,
    cycleWeeks: parseInt($id('st-cycle').value, 10) || 9,
    theme: state.settings.theme || 'light',
    lang: state.settings.lang || 'vi',
    fontScale: state.settings.fontScale || 1,
    uiStyle: state.settings.uiStyle || 'classic',
    sources: lines($id('st-sources').value),
    purposes: lines($id('st-purposes').value)
  });
  form.dataset.busy = '1';
  try {
    await store.saveSettings(settings);
    bumpDataVer();
    if (!isFirebase) handleData(await MockStore.init());
    $id('modal-settings').classList.add('hidden');
    toast(t('toast.saved'));
  } catch (err) {
    toast(t('toast.error', { msg: err.message }));
  } finally {
    delete form.dataset.busy;
  }
}

/* ================= AUTH ================= */
