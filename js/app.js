'use strict';

const DENOMS = [500000, 200000, 100000, 50000, 20000, 10000, 5000, 2000, 1000];

const DEFAULT_SETTINGS = {
  owner: 'NGUYỄN HOÀNG HẢI ANH',
  cycleWeeks: 9,
  startDate: '2026-11-01',
  theme: 'light',
  lang: 'vi',
  fontScale: 1,
  uiStyle: 'classic',
  goals: [],
  sources: ['Kiểm kê đầu kỳ', 'Tiền lương', 'Thưởng', 'Tiết kiệm hàng tuần', 'Khác'],
  purposes: ['Mua sắm', 'Chi tiêu cá nhân', 'Quà tặng', 'Khác'],
  onboarded: false,
  lastBackup: ''
};

const APP_VERSION = '6.2';
const APP_UPDATED = '17/12/2026';

const INVENTORY = [
  [500000, 4], [200000, 10], [100000, 12], [50000, 18], [20000, 12],
  [10000, 5], [5000, 6], [2000, 6], [1000, 10]
];
const SEED_DATE = '2026-11-01';

const state = {
  user: null,
  settings: JSON.parse(JSON.stringify(DEFAULT_SETTINGS)),
  transactions: [],
  pockets: {},
  txMode: 'nap',
  editId: null,
  dataReady: false,
  dataLoaded: false,
  accessGranted: false
};

let store = null;
const isFirebase = !!(firebaseConfig.apiKey && String(firebaseConfig.apiKey).indexOf('YOUR_') === -1);

/* ================= UTILS ================= */

const $id = (id) => document.getElementById(id);

function fmtVND(n) {
  return Math.round(n).toLocaleString(numLocale()) + ' ₫';
}

function fmtCompact(n) {
  const v = Math.round(n);
  if (Math.abs(v) >= 1000000) return (v / 1000000).toLocaleString(numLocale(), { maximumFractionDigits: 1 }) + 'tr';
  if (Math.abs(v) >= 1000) return Math.round(v / 1000) + 'k';
  return String(v);
}

function fmtDenom(d) {
  return d.toLocaleString(numLocale()) + ' ₫';
}

function fmtDateVN(dateStr) {
  if (!dateStr) return '';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

function todayStr() {
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function parseDate(s) {
  return new Date(s + 'T00:00:00');
}

function dateToStr(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function daysBetween(fromStr, toStr) {
  return Math.round((parseDate(toStr) - parseDate(fromStr)) / 86400000);
}

function weekStartOf(dateStr) {
  const d = parseDate(dateStr);
  const day = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - day);
  return d;
}

/* ================= SEED ================= */

function seedTransactions() {
  return INVENTORY.map(([denom, qty]) => ({
    type: 'nap',
    date: SEED_DATE,
    denom: denom,
    qty: qty,
    amount: denom * qty,
    source: 'Kiểm kê đầu kỳ',
    note: 'Kiểm kê tiền mặt 1-11-26 (Tuần 8)',
    createdAt: '2026-11-01T00:00:00.000Z'
  }));
}

/* ================= DATA LAYER ================= */

const MockStore = {
  _key: 'tietkiem_data_v1',
  _read() {
    const raw = localStorage.getItem(this._key);
    return raw ? JSON.parse(raw) : null;
  },
  _write(data) {
    localStorage.setItem(this._key, JSON.stringify(data));
  },
  async init() {
    let data = this._read();
    if (!data) {
      const txs = seedTransactions();
      data = {
        settings: JSON.parse(JSON.stringify(DEFAULT_SETTINGS)),
        transactions: {}
      };
      txs.forEach((t, i) => { data.transactions['seed' + i] = t; });
      this._write(data);
    }
    return data;
  },
  async addTransaction(tx) {
    const data = this._read();
    const id = 'tx' + Date.now() + Math.floor(Math.random() * 1000);
    data.transactions[id] = tx;
    this._write(data);
    return id;
  },
  async updateTransaction(id, tx) {
    const data = this._read();
    data.transactions[id] = Object.assign({}, data.transactions[id], tx);
    this._write(data);
  },
  async deleteTransaction(id) {
    const data = this._read();
    delete data.transactions[id];
    this._write(data);
  },
  async moveToTrash(id, tx) {
    const data = this._read();
    const entry = Object.assign({}, tx, { deletedAt: new Date().toISOString() });
    delete entry.id;
    if (!data.trash) data.trash = {};
    data.trash[id] = entry;
    delete data.transactions[id];
    this._write(data);
  },
  async listTrash() {
    const data = this._read();
    return (data && data.trash) || {};
  },
  async restoreFromTrash(id) {
    const data = this._read();
    if (!data.trash || !data.trash[id]) return;
    const copy = Object.assign({}, data.trash[id]);
    delete copy.deletedAt;
    data.transactions[id] = copy;
    delete data.trash[id];
    this._write(data);
  },
  async purgeTrash(id) {
    const data = this._read();
    if (data.trash) { delete data.trash[id]; this._write(data); }
  },
  async purgeOldTrash() {
    const data = this._read();
    if (!data.trash) return;
    const cutoff = Date.now() - 30 * 86400000;
    let changed = false;
    for (const k of Object.keys(data.trash)) {
      const t = data.trash[k];
      if (t && t.deletedAt && new Date(t.deletedAt).getTime() < cutoff) {
        delete data.trash[k];
        changed = true;
      }
    }
    if (changed) this._write(data);
  },
  async upsertPocket(id, data) {
    const d = this._read();
    if (!d.pockets) d.pockets = {};
    d.pockets[id] = data;
    this._write(d);
  },
  async deletePocket(id) {
    const d = this._read();
    if (d.pockets) { delete d.pockets[id]; this._write(d); }
  },
  async updatePocketAlloc(id, alloc) {
    const d = this._read();
    if (d.pockets && d.pockets[id]) { d.pockets[id].alloc = alloc; this._write(d); }
  },
  async transferPocketAlloc(fromId, toId, fromAlloc, toAlloc) {
    const d = this._read();
    if (d.pockets && d.pockets[fromId] && d.pockets[toId]) {
      d.pockets[fromId].alloc = fromAlloc;
      d.pockets[toId].alloc = toAlloc;
      this._write(d);
    }
  },
  async logPocketEvent(entry) {
    const d = this._read();
    if (!d.pocketLog) d.pocketLog = {};
    d.pocketLog['pl' + Date.now() + Math.floor(Math.random() * 1000)] = entry;
    this._write(d);
  },
  async listPocketLog() {
    const d = this._read();
    const log = (d && d.pocketLog) || {};
    return Object.keys(log).map((k) => Object.assign({ id: k }, log[k]))
      .sort((a, b) => String(b.at || '').localeCompare(String(a.at || ''))).slice(0, 8);
  },
  async saveSettings(settings) {
    const data = this._read() || { transactions: {} };
    data.settings = settings;
    this._write(data);
  },
  async restoreAll(data) {
    const payload = {
      settings: data.settings || JSON.parse(JSON.stringify(DEFAULT_SETTINGS)),
      transactions: data.transactions || {}
    };
    if (data.pockets) payload.pockets = data.pockets;
    if (data.pocketLog) payload.pocketLog = data.pocketLog;
    this._write(payload);
  },
  async seedInventory() {
    const data = this._read() || { settings: state.settings, transactions: {} };
    if (Object.keys(data.transactions).length > 0) return;
    const txs = seedTransactions();
    txs.forEach((t, i) => { data.transactions['seed' + i] = t; });
    this._write(data);
  }
};

const FirebaseStore = {
  _db: null,
  _uid: null,
  async signIn(email, pass) {
    return firebase.auth().signInWithEmailAndPassword(email, pass);
  },
  async signUp(email, pass, name) {
    const cred = await firebase.auth().createUserWithEmailAndPassword(email, pass);
    const uid = cred.user.uid;
    const profile = {
      email: email,
      name: name || email,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    await this._db.ref('approvals/' + uid).set(profile);
    await firebase.auth().signOut();
    return uid;
  },
  async getApproval(uid) {
    if (!this._db || !uid) return null;
    const snap = await this._db.ref('approvals/' + uid).once('value');
    return snap.val();
  },
  async listApprovals() {
    const snap = await this._db.ref('approvals').once('value');
    return snap.val() || {};
  },
  async setApprovalStatus(uid, status) {
    await this._db.ref('approvals/' + uid).update({ status: status, decidedAt: new Date().toISOString() });
  },
  async signOut() {
    return firebase.auth().signOut();
  },
  watch(onData, onErr) {
    firebase.initializeApp(firebaseConfig);
    this._db = firebase.database();
    this._onData = onData;
    firebase.auth().onAuthStateChanged((user) => {
      state.user = user ? { email: user.email, uid: user.uid } : null;
      state.dataReady = false;
      if (this._watching) {
        this._db.ref('users/' + this._watching).off();
        this._watching = null;
      }
      this._mirror = null;
      this._uid = user ? user.uid : null;
      onAuthChanged();
      if (user) {
        this._watching = user.uid;
        this._watchUser(user.uid, onErr);
      } else {
        onData(null);
      }
    });
  },
  _watchUser(uid, onErr) {
    const base = 'users/' + uid;
    this._db.ref(base).once('value').then((snap) => {
      this._mirror = snap.val() || {};
      if (!this._mirror.transactions || typeof this._mirror.transactions !== 'object') this._mirror.transactions = {};
      if (!this._mirror.settings || typeof this._mirror.settings !== 'object') this._mirror.settings = {};
      state.dataReady = true;
      this._onData(JSON.parse(JSON.stringify(this._mirror)));
      const txRef = this._db.ref(base + '/transactions');
      txRef.on('child_added', (s) => { this._mirror.transactions[s.key] = s.val(); this._scheduleEmit(); });
      txRef.on('child_changed', (s) => { this._mirror.transactions[s.key] = s.val(); this._scheduleEmit(); });
      txRef.on('child_removed', (s) => { delete this._mirror.transactions[s.key]; this._scheduleEmit(); });
      this._db.ref(base + '/settings').on('value', (s) => { this._mirror.settings = s.val() || {}; this._scheduleEmit(); });
      this._db.ref(base + '/pockets').on('value', (s) => { this._mirror.pockets = s.val() || {}; this._scheduleEmit(); });
    }).catch((err) => onErr(err));
  },
  _scheduleEmit() {
    this._dirty = true;
    if (this._emitTimer) return;
    this._emitTimer = setTimeout(() => {
      this._emitTimer = null;
      if (!this._mirror || !this._dirty) return;
      this._dirty = false;
      state.dataReady = true;
      this._onData(JSON.parse(JSON.stringify(this._mirror)));
    }, 250);
  },
  async addTransaction(tx) {
    return this._db.ref('users/' + this._uid + '/transactions').push(tx);
  },
  async updateTransaction(id, tx) {
    return this._db.ref('users/' + this._uid + '/transactions/' + id).update(tx);
  },
  async deleteTransaction(id) {
    return this._db.ref('users/' + this._uid + '/transactions/' + id).remove();
  },
  async moveToTrash(id, tx) {
    const entry = Object.assign({}, tx, { deletedAt: new Date().toISOString() });
    delete entry.id;
    const base = 'users/' + this._uid;
    const upd = {};
    upd['trash/' + id] = entry;
    upd['transactions/' + id] = null;
    await this._db.ref(base).update(upd);
  },
  async listTrash() {
    const snap = await this._db.ref('users/' + this._uid + '/trash').once('value');
    return snap.val() || {};
  },
  async restoreFromTrash(id) {
    const snap = await this._db.ref('users/' + this._uid + '/trash/' + id).once('value');
    const entry = snap.val();
    if (!entry) return;
    const copy = Object.assign({}, entry);
    delete copy.deletedAt;
    const base = 'users/' + this._uid;
    const upd = {};
    upd['transactions/' + id] = copy;
    upd['trash/' + id] = null;
    await this._db.ref(base).update(upd);
  },
  async purgeTrash(id) {
    await this._db.ref('users/' + this._uid + '/trash/' + id).remove();
  },
  async purgeOldTrash() {
    try {
      const snap = await this._db.ref('users/' + this._uid + '/trash').once('value');
      const all = snap.val() || {};
      const cutoff = Date.now() - 30 * 86400000;
      const upd = {};
      for (const k of Object.keys(all)) {
        const t = all[k];
        if (t && t.deletedAt && new Date(t.deletedAt).getTime() < cutoff) {
          upd['trash/' + k] = null;
        }
      }
      if (Object.keys(upd).length) await this._db.ref('users/' + this._uid).update(upd);
    } catch (e) {}
  },
  async upsertPocket(id, data) {
    return this._db.ref('users/' + this._uid + '/pockets/' + id).set(data);
  },
  async deletePocket(id) {
    return this._db.ref('users/' + this._uid + '/pockets/' + id).remove();
  },
  async updatePocketAlloc(id, alloc) {
    return this._db.ref('users/' + this._uid + '/pockets/' + id + '/alloc').set(alloc);
  },
  async transferPocketAlloc(fromId, toId, fromAlloc, toAlloc) {
    const upd = {};
    upd['users/' + this._uid + '/pockets/' + fromId + '/alloc'] = fromAlloc;
    upd['users/' + this._uid + '/pockets/' + toId + '/alloc'] = toAlloc;
    await this._db.ref().update(upd);
  },
  async logPocketEvent(entry) {
    return this._db.ref('users/' + this._uid + '/pocketLog').push(entry);
  },
  async listPocketLog() {
    const snap = await this._db.ref('users/' + this._uid + '/pocketLog').limitToLast(8).once('value');
    const val = snap.val() || {};
    return Object.keys(val).map((k) => Object.assign({ id: k }, val[k]))
      .sort((a, b) => String(b.at || '').localeCompare(String(a.at || '')));
  },
  async saveSettings(settings) {
    return this._db.ref('users/' + this._uid + '/settings').set(settings);
  },
  async restoreAll(data) {
    const base = 'users/' + this._uid;
    const upd = {};
    upd['transactions'] = data.transactions || {};
    upd['settings'] = data.settings || {};
    if (data.pockets) upd['pockets'] = data.pockets;
    if (data.pocketLog) upd['pocketLog'] = data.pocketLog;
    await this._db.ref(base).update(upd);
  },
  async seedInventory() {
    const snap = await this._db.ref('users/' + this._uid + '/transactions').once('value');
    if (snap.exists()) return;
    const txRef = this._db.ref('users/' + this._uid + '/transactions');
    const upd = {};
    for (const t of seedTransactions()) {
      upd[txRef.push().key] = t;
    }
    await txRef.update(upd);
  }
};

function normalizeData(data) {
  const d = data || {};
  const settings = Object.assign({}, JSON.parse(JSON.stringify(DEFAULT_SETTINGS)), d.settings || {});
  try {
    if (!d.settings || d.settings.lang == null) {
      const savedLang = localStorage.getItem('tk_lang');
      if (savedLang) settings.lang = savedLang;
    }
    if (!d.settings || d.settings.fontScale == null) {
      const savedFs = parseFloat(localStorage.getItem('tk_fontscale'));
      if (savedFs) settings.fontScale = savedFs;
    }
    if (!d.settings || d.settings.uiStyle == null) {
      const savedStyle = localStorage.getItem('tk_uistyle');
      if (savedStyle) settings.uiStyle = savedStyle;
    }
  } catch (e) {}
  if (!Array.isArray(settings.sources)) settings.sources = DEFAULT_SETTINGS.sources.slice();
  if (!Array.isArray(settings.purposes)) settings.purposes = DEFAULT_SETTINGS.purposes.slice();
  if (!Array.isArray(settings.goals)) settings.goals = [];
  const pkObj = d.pockets && typeof d.pockets === 'object' ? d.pockets : {};
  const pockets = {};
  for (const id of Object.keys(pkObj)) {
    const p = pkObj[id];
    if (p && typeof p === 'object') {
      pockets[id] = {
        name: String(p.name || ''),
        icon: String(p.icon || '🏦'),
        color: String(p.color || 'green'),
        target: Number(p.target) || 0,
        alloc: Number(p.alloc) || 0,
        createdAt: p.createdAt || ''
      };
    }
  }
  const txsObj = d.transactions || {};
  const txs = Object.keys(txsObj).map((id) => Object.assign({ id: id }, txsObj[id]));
  for (const tx of txs) {
    tx.amount = Number(tx.amount) || 0;
    tx.qty = Number(tx.qty) || 0;
    tx.denom = Number(tx.denom) || 0;
    tx.date = String(tx.date || '');
    if (tx.type !== 'nap' && tx.type !== 'rut') tx.type = 'nap';
  }
  txs.sort((a, b) => {
    if ((a.date || '') !== (b.date || '')) return (b.date || '').localeCompare(a.date || '');
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  });
  return { settings: settings, transactions: txs, pockets: pockets };
}

function handleData(data) {
  if (!data) {
    state.dataLoaded = false;
    state.transactions = [];
    state.pockets = {};
    state.settings = JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
    return;
  }
  const n = normalizeData(data);
  const firstLoad = !state.dataLoaded;
  state.settings = n.settings;
  state.transactions = n.transactions;
  state.pockets = n.pockets || {};
  state.dataLoaded = true;
  bumpDataVer();
  if (firstLoad && typeof applyTheme === 'function') {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    applyTheme(saved || n.settings.theme || 'light', !!saved);
  }
  if (typeof applyI18n === 'function') applyI18n();
  renderAll();
}

/* ================= CRUD WRAPPERS ================= */

async function addTransaction(data) {
  await store.addTransaction(data);
  await rememberOption(data.type === 'nap' ? 'sources' : 'purposes', data.type === 'nap' ? data.source : data.purpose);
}

async function rememberOption(listKey, value) {
  if (!value) return;
  const list = state.settings[listKey] || [];
  if (list.indexOf(value) === -1) {
    state.settings[listKey] = list.concat([value]);
    await store.saveSettings(state.settings);
  }
}

/* ================= STATS ================= */

let __dataVer = 1;
function bumpDataVer() { __dataVer++; }
function dataVer() { return __dataVer; }

let _statsCache = null;

function computeStats() {
  const key = __dataVer + '|' + (state.settings.startDate || '') + '|' + (state.settings.cycleWeeks || '');
  if (_statsCache && _statsCache.key === key) return _statsCache.s;
  let total = 0, totalQty = 0, napSum = 0, rutSum = 0;
  const activeDays = new Set();
  for (const t of state.transactions) {
    const amount = Number(t.amount) || 0;
    if (t.type === 'nap') {
      total += amount;
      totalQty += Number(t.qty) || 0;
      napSum += amount;
      if (t.date) activeDays.add(t.date);
    } else {
      total -= amount;
      totalQty -= Number(t.qty) || 0;
      rutSum += amount;
    }
  }
  const start = state.settings.startDate || SEED_DATE;
  const today = todayStr();
  const lastTx = state.transactions.length ? state.transactions.reduce((m, t) => (t.date || '') > m ? t.date : m, start) : start;
  const end = today > lastTx ? today : lastTx;
  const daysElapsed = Math.max(1, daysBetween(start, end) + 1);
  const weeksElapsed = Math.max(1, Math.ceil(daysElapsed / 7));
  const ds = parseDate(start), de = parseDate(end);
  const monthsElapsed = Math.max(1, (de.getFullYear() - ds.getFullYear()) * 12 + (de.getMonth() - ds.getMonth()) + 1);
  const yearsElapsed = Math.max(1, de.getFullYear() - ds.getFullYear() + 1);
  const daysSinceStart = Math.max(0, daysBetween(start, today));
  const cycleWeeks = Math.max(1, parseInt(state.settings.cycleWeeks, 10) || 9);
  const weekInCycle = (Math.floor(daysSinceStart / 7) % cycleWeeks) + 1;
  const s = {
    total: total,
    totalQty: totalQty,
    napSum: napSum,
    rutSum: rutSum,
    activeDays: activeDays.size,
    daysElapsed: daysElapsed,
    weeksElapsed: weeksElapsed,
    monthsElapsed: monthsElapsed,
    yearsElapsed: yearsElapsed,
    avgWeek: total / weeksElapsed,
    avgMonth: total / monthsElapsed,
    avgYear: total / yearsElapsed,
    weekInCycle: weekInCycle,
    cycleWeeks: cycleWeeks
  };
  _statsCache = { key: key, s: s };
  return s;
}

/* Group-by ho memory: cache ket qua theo dataVer */
const _groupCache = {};

function groupBy(type) {
  const key = __dataVer + '|' + type;
  if (_groupCache[key]) return _groupCache[key];
  const map = {};
  for (const t of state.transactions) {
    const date = t.date || '';
    let key2;
    if (type === 'week') key2 = dateToStr(weekStartOf(date));
    else if (type === 'month') key2 = date.slice(0, 7);
    else key2 = date.slice(0, 4);
    if (!map[key2]) map[key2] = { nap: 0, rut: 0, count: 0 };
    map[key2].count++;
    const amount = Number(t.amount) || 0;
    if (t.type === 'nap') map[key2].nap += amount;
    else map[key2].rut += amount;
  }
  _groupCache[key] = map;
  return map;
}

function sortedKeys(map, desc) {
  const keys = Object.keys(map).sort();
  return desc ? keys.reverse() : keys;
}

function lastNPeriods(type, n) {
  const result = [];
  const now = parseDate(todayStr());
  if (type === 'week') {
    let ws = weekStartOf(todayStr());
    for (let i = 0; i < n; i++) {
      result.unshift({ key: dateToStr(ws), from: dateToStr(ws), to: dateToStr(new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() + 6)) });
      ws = new Date(ws.getFullYear(), ws.getMonth(), ws.getDate() - 7);
    }
  } else if (type === 'month') {
    let d = new Date(now.getFullYear(), now.getMonth(), 1);
    for (let i = 0; i < n; i++) {
      result.unshift({ key: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') });
      d = new Date(d.getFullYear(), d.getMonth() - 1, 1);
    }
  } else {
    for (let i = n - 1; i >= 0; i--) {
      result.push({ key: String(now.getFullYear() - i) });
    }
  }
  return result;
}

const _sumPeriodCache = {};

function sumPeriod(type, key) {
  const cacheKey = __dataVer + '|' + type + '|' + key;
  if (_sumPeriodCache[cacheKey]) return _sumPeriodCache[cacheKey];
  let nap = 0, rut = 0, count = 0;
  for (const t of state.transactions) {
    const date = t.date || '';
    let k;
    if (type === 'week') k = dateToStr(weekStartOf(date));
    else if (type === 'month') k = date.slice(0, 7);
    else k = date.slice(0, 4);
    if (k !== key) continue;
    count++;
    const amount = Number(t.amount) || 0;
    if (t.type === 'nap') nap += amount;
    else rut += amount;
  }
  const out = { nap: nap, rut: rut, net: nap - rut, count: count };
  _sumPeriodCache[cacheKey] = out;
  return out;
}
