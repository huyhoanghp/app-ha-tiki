/* ============================================================
   App Tiet Kiem - ui.js (core)
   Render chinh, tabs, modal giao dich, lich, combo, auth UI,
   users panel, bindUI
   ============================================================ */
'use strict';

let toastTimer = null;
let confirmAction = null;
let dateTarget = null;
let calYear = 0;
let calMonth = 0;

/* ================= COMBO (droplist tự xây) ================= */

function setCombo(id, value, label) {
  const input = $id(id);
  input.dataset.value = value == null ? '' : String(value);
  input.value = label == null ? '' : label;
}

function comboItemsFor(id) {
  if (id === 'tx-denom') return DENOMS.map((d) => ({ value: String(d), label: fmtDenom(d) }));
  if (id === 'tx-source') return (state.settings.sources || []).map((s) => ({ value: s, label: s }));
  if (id === 'tx-purpose') return (state.settings.purposes || []).map((s) => ({ value: s, label: s }));
  if (id === 'f-type') return [
    { value: '', label: t('combo.allTypes') },
    { value: 'nap', label: t('combo.nap') },
    { value: 'rut', label: t('combo.rut') }
  ];
  return [];
}

function closeCombos() {
  document.querySelectorAll('.combo-menu').forEach((m) => m.classList.add('hidden'));
}

function openCombo(combo) {
  closeCombos();
  const input = combo.querySelector('.combo-input');
  const menu = combo.querySelector('.combo-menu');
  if (input.dataset.value) {
    const cur = comboItemsFor(input.id).find((it) => it.value === input.dataset.value);
    if (cur) input.value = cur.label;
  }
  const items = comboItemsFor(input.id);
  const allowCustom = input.id === 'tx-source' || input.id === 'tx-purpose';
  let html = items.map((it) =>
    `<div class="combo-item" data-v="${escHtml(it.value)}" data-l="${escHtml(it.label)}">${escHtml(it.label)}</div>`
  ).join('');
  if (allowCustom) html += '<div class="combo-item combo-custom">' + escHtml(t('combo.custom')) + '</div>';
  menu.innerHTML = html;
  menu.querySelectorAll('.combo-item').forEach((el) => {
    el.addEventListener('click', (ev) => {
      ev.preventDefault();
      ev.stopPropagation();
      if (el.classList.contains('combo-custom')) {
        menu.classList.add('hidden');
        input.readOnly = false;
        input.value = '';
        input.focus();
        const finish = () => {
          input.removeEventListener('blur', finish);
          const v = input.value.trim();
          input.readOnly = true;
          setCombo(input.id, v, v);
          input.dispatchEvent(new Event('combochange', { bubbles: true }));
        };
        input.addEventListener('blur', finish);
        input.addEventListener('keydown', function keyH(ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            input.removeEventListener('keydown', keyH);
            input.blur();
          }
        });
        return;
      }
      setCombo(input.id, el.dataset.v, el.dataset.l);
      input.dispatchEvent(new Event('combochange', { bubbles: true }));
      closeCombos();
    });
  });
  menu.classList.remove('hidden');
}

/* ================= DATE PICKER (lịch tự xây) ================= */

function setDateField(el, iso) {
  el.dataset.iso = iso || '';
  el.value = iso ? fmtDateVN(iso) : '';
}

function openDatePicker(el) {
  closeCombos();
  dateTarget = el;
  const iso = el.dataset.iso || todayStr();
  const parts = iso.split('-').map(Number);
  calYear = parts[0];
  calMonth = parts[1];
  renderCalendar();
  $id('modal-date').classList.remove('hidden');
}

function renderCalendar() {
  $id('cal-title').textContent = t('cal.title', { m: calMonth, y: calYear });
  const grid = $id('cal-grid');
  const first = new Date(calYear, calMonth - 1, 1);
  let startDow = first.getDay();
  startDow = startDow === 0 ? 6 : startDow - 1;
  const daysInMonth = new Date(calYear, calMonth, 0).getDate();
  const todayIso = todayStr();
  const sel = dateTarget ? (dateTarget.dataset.iso || '') : '';
  let html = [1, 2, 3, 4, 5, 6, 7].map((i) => `<div class="cal-dow">${escHtml(t('cal.dow' + i))}</div>`).join('');
  for (let i = 0; i < startDow; i++) html += '<div class="cal-day cal-empty"></div>';
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = calYear + '-' + String(calMonth).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    const cls = 'cal-day' + (iso === todayIso ? ' cal-today' : '') + (iso === sel ? ' cal-selected' : '');
    html += `<div class="${cls}" data-iso="${iso}">${d}</div>`;
  }
  grid.innerHTML = html;
  grid.querySelectorAll('.cal-day').forEach((c) => {
    c.addEventListener('click', () => pickDate(c.dataset.iso));
  });
}

function pickDate(iso) {
  if (dateTarget) {
    setDateField(dateTarget, iso);
    dateTarget.dispatchEvent(new Event('datechange', { bubbles: true }));
  }
  closeDatePicker();
}

function closeDatePicker() {
  $id('modal-date').classList.add('hidden');
  dateTarget = null;
}

function calShift(n) {
  calMonth += n;
  if (calMonth < 1) { calMonth = 12; calYear--; }
  if (calMonth > 12) { calMonth = 1; calYear++; }
  renderCalendar();
}

/* ================= RENDER ================= */

function renderAll() {
  const app = $id('app');
  if (!state.user || !state.accessGranted) {
    app.classList.add('hidden');
    return;
  }
  app.classList.remove('hidden');
  $id('header-owner').textContent = state.settings.owner;
  if (lockEnabled() && !window.__freshLogin && !window.__unlocked && !window.__lockShown) {
    window.__lockShown = true;
    showLockScreen();
  }
  if (!state.dataLoaded) {
    renderSkeleton();
    return;
  }
  renderHero();
  renderStatCards();
  renderTrends();
  renderGoals();
  renderHeatmap();
  $id('empty-banner').classList.toggle('hidden', state.transactions.length > 0);
  renderTodayList();
  renderDetailTable();
  renderReport();
  if ($id('tab-dashboard').classList.contains('active')) renderCharts();
}

function renderSkeleton() {
  const cards = $id('stat-cards');
  const trends = $id('trend-cards');
  if (cards) {
    cards.innerHTML = Array(6).fill(0).map(() =>
      '<div class="skel-card"><div class="skel-line w40"></div><div class="skel-line big"></div><div class="skel-line w60"></div></div>'
    ).join('');
  }
  if (trends) {
    trends.innerHTML = Array(3).fill(0).map(() =>
      '<div class="skel-card"><div class="skel-line w60"></div><div class="skel-line big"></div><div class="skel-line w40"></div></div>'
    ).join('');
  }
  $id('empty-banner').classList.add('hidden');
  $id('hero-total').textContent = '•••';
}


function escHtml(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function renderTodayList() {
  const today = todayStr();
  const list = state.transactions.filter((t) => t.date === today);
  const el = $id('today-list');
  if (!list.length) {
    el.innerHTML = '<div class="empty-note">' + escHtml(t('today.empty')) + '</div>';
    return;
  }
  el.innerHTML = list.map((t) => {
    const sign = t.type === 'nap' ? '+' : '-';
    const cat = t.type === 'nap' ? t.source : t.purpose;
    return `<div class="tx-row">
      <div><span class="${t.type === 'nap' ? 'tx-plus' : 'tx-minus'}">${sign} ${fmtVND(t.amount)}</span>
      <span class="tx-meta"> · ${fmtDenom(t.denom)} × ${t.qty}${cat ? ' · ' + escHtml(cat) : ''}</span></div>
      <div class="tx-meta">${escHtml(t.note || '')}</div>
    </div>`;
  }).join('');
}

function getFilteredTransactions() {
  const type = ($id('f-type').dataset.value || '').trim();
  const from = $id('f-from').dataset.iso || '';
  const to = $id('f-to').dataset.iso || '';
  const q = $id('f-search').value.trim().toLowerCase();
  return state.transactions.filter((t) => {
    if (type && t.type !== type) return false;
    if (from && t.date < from) return false;
    if (to && t.date > to) return false;
    if (q) {
      const hay = ((t.source || '') + ' ' + (t.purpose || '') + ' ' + (t.note || '')).toLowerCase();
      if (hay.indexOf(q) === -1) return false;
    }
    return true;
  });
}

function renderDetailTable() {
  const list = getFilteredTransactions();
  const body = $id('detail-body');
  if (!list.length) {
    body.innerHTML = '<tr><td colspan="8" class="empty-note">' + escHtml(t('detail.empty')) + '</td></tr>';
    $id('detail-summary').innerHTML = '';
    return;
  }
  let nap = 0, rut = 0;
  body.innerHTML = list.map((tx) => {
    if (tx.type === 'nap') nap += tx.amount; else rut += tx.amount;
    const cat = tx.type === 'nap' ? tx.source : tx.purpose;
    return `<tr>
      <td>${fmtDateVN(tx.date)}</td>
      <td><span class="tag ${tx.type === 'nap' ? 'tag-nap' : 'tag-rut'}">${escHtml(t(tx.type === 'nap' ? 'tag.nap' : 'tag.rut'))}</span></td>
      <td class="num">${fmtDenom(tx.denom)}</td>
      <td class="num">${tx.qty}</td>
      <td class="num ${tx.type === 'nap' ? 'tx-plus' : 'tx-minus'}"><b>${fmtVND(tx.amount)}</b></td>
      <td>${escHtml(cat || '')}</td>
      <td>${escHtml(tx.note || '')}</td>
      <td class="no-print">
        <button class="btn-sm" data-edit="${tx.id}">${escHtml(t('btn.edit'))}</button>
        <button class="btn-sm del" data-del="${tx.id}">🗑️</button>
      </td>
    </tr>`;
  }).join('');
  $id('detail-summary').innerHTML =
    `<span>${escHtml(t('sum.nap'))} <span class="tx-plus">${fmtVND(nap)}</span></span>
     <span>${escHtml(t('sum.rut'))} <span class="tx-minus">${fmtVND(rut)}</span></span>
     <span>${escHtml(t('sum.net'))} ${fmtVND(nap - rut)}</span>
     <span>${escHtml(t('sum.count', { n: list.length }))}</span>`;
}

/* ================= GOALS ================= */
/* ================= TABS ================= */

function switchTab(name) {
  document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b.dataset.tab === name));
  document.querySelectorAll('.tab-panel').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + name));
  if (name === 'dashboard') renderCharts();
  if (name === 'baocao') {
    renderReport();
    if (typeof renderReportCharts === 'function') renderReportCharts();
  }
}

/* ================= TOAST & CONFIRM ================= */

function toast(msg) {
  const el = $id('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.add('hidden'), 3000);
}

function askConfirm(msg, cb) {
  $id('confirm-msg').textContent = msg;
  confirmAction = cb;
  $id('modal-confirm').classList.remove('hidden');
}

/* ================= TX MODAL ================= */

function openTxModal(type, editId) {
  state.txMode = type;
  state.editId = editId || null;
  const editing = editId ? state.transactions.find((t) => t.id === editId) : null;
  $id('modal-tx-title').textContent = editing
    ? (type === 'nap' ? t('tx.titleNapEdit') : t('tx.titleRutEdit'))
    : (type === 'nap' ? t('tx.titleNapNew') : t('tx.titleRutNew'));
  const denom = editing ? editing.denom : DENOMS[0];
  setCombo('tx-denom', String(denom), fmtDenom(denom));
  setDateField($id('tx-date'), editing ? editing.date : todayStr());
  setCombo('tx-source', editing ? (editing.source || '') : '', editing ? (editing.source || '') : '');
  setCombo('tx-purpose', editing ? (editing.purpose || '') : '', editing ? (editing.purpose || '') : '');
  $id('tx-qty').value = editing ? editing.qty : 1;
  $id('tx-note').value = editing ? (editing.note || '') : '';
  $id('tx-source-wrap').classList.toggle('hidden', type !== 'nap');
  $id('tx-purpose-wrap').classList.toggle('hidden', type !== 'rut');
  updateTxAmount();
  $id('modal-tx').classList.remove('hidden');
  $id('tx-qty').focus();
}

function closeTxModal() {
  $id('modal-tx').classList.add('hidden');
}

function updateTxAmount() {
  const amount = (parseInt($id('tx-denom').dataset.value, 10) || 0) * (parseInt($id('tx-qty').value, 10) || 0);
  $id('tx-amount').textContent = t('tx.amountPrefix') + fmtVND(amount);
}

async function submitTxForm(e) {
  e.preventDefault();
  const qty = parseInt($id('tx-qty').value, 10);
  if (!qty || qty < 1) { toast(t('warn.qty')); return; }
  const denom = parseInt($id('tx-denom').dataset.value, 10) || 0;
  if (!denom) { toast(t('warn.denom')); return; }
  const data = {
    type: state.txMode,
    date: $id('tx-date').dataset.iso || todayStr(),
    denom: denom,
    qty: qty,
    amount: denom * qty,
    note: $id('tx-note').value.trim(),
    createdAt: new Date().toISOString()
  };
  if (state.txMode === 'nap') data.source = ($id('tx-source').dataset.value || '').trim() || t('catOther');
  else data.purpose = ($id('tx-purpose').dataset.value || '').trim() || t('catOther');
  try {
    if (state.editId) {
      await store.updateTransaction(state.editId, data);
      toast(t('toast.updated'));
    } else {
      await addTransaction(data);
      toast(state.txMode === 'nap' ? t('toast.deposited', { amount: fmtVND(data.amount) }) : t('toast.withdrawn', { amount: fmtVND(data.amount) }));
    }
    if (!isFirebase) handleData(MockStore.init ? await MockStore.init() : null);
    closeTxModal();
  } catch (err) {
    toast(t('toast.error', { msg: err.message }));
  }
}

/* ================= SETTINGS ================= */

function onAuthChanged() {
  const loginScreen = $id('login-screen');
  const pendingScreen = $id('pending-screen');
  if (state.user) {
    if (window.__signingUp) return;
    loginScreen.classList.add('hidden');
    pendingScreen.classList.add('hidden');
    if (!window.__authChecked) {
      window.__authChecked = true;
      if (!window.__freshLogin && typeof sessionExpired === 'function' && sessionExpired()) {
        if (typeof enforceSession === 'function') { enforceSession(); return; }
      }
    }
    if (typeof touchSession === 'function') touchSession();
    checkApprovalThenEnter();
  } else {
    state.accessGranted = false;
    pendingScreen.classList.add('hidden');
    loginScreen.classList.remove('hidden');
    $id('app').classList.add('hidden');
    updateBioLoginVisibility();
  }
}

async function checkApprovalThenEnter() {
  if (!isFirebase) {
    $id('btn-users').classList.add('hidden');
    state.accessGranted = true;
    renderAll();
    return;
  }
  const admin = state.user.email === ADMIN_EMAIL;
  $id('btn-users').classList.toggle('hidden', !admin);
  try {
    const ap = await store.getApproval(state.user.uid);
    if (ap && ap.status === 'pending') {
      state.accessGranted = false;
      showPendingScreen('pending');
      return;
    }
    if (ap && ap.status === 'denied') {
      state.accessGranted = false;
      showPendingScreen('denied');
      return;
    }
    state.accessGranted = true;
    if (isFirebase) toast(t('toast.welcome', { email: state.user.email || '' }));
    renderAll();
    refreshUsersBadge();
  } catch (e) {
    state.accessGranted = true;
    renderAll();
  }
}

function showPendingScreen(kind) {
  $id('app').classList.add('hidden');
  $id('pending-icon').textContent = kind === 'denied' ? '⛔' : '⏳';
  $id('pending-title').textContent = kind === 'denied' ? t('pending.titleDenied') : t('pending.titleWait');
  $id('pending-msg').textContent = kind === 'denied' ? t('pending.msgDenied') : t('pending.msgWait');
  $id('pending-email').textContent = '🔐 ' + (state.user.email || '');
  $id('pending-screen').classList.remove('hidden');
}

function showSignupView() {
  $id('login-view').classList.add('hidden');
  $id('signup-view').classList.remove('hidden');
  $id('login-notice').classList.add('hidden');
  $id('signup-error').classList.add('hidden');
  $id('signup-name').focus();
}

function showLoginView() {
  $id('signup-view').classList.add('hidden');
  $id('login-view').classList.remove('hidden');
}

function signupErrorText(err) {
  const code = (err && err.code) || '';
  if (code.indexOf('email-already-in-use') > -1) return t('err.dupEmail');
  if (code.indexOf('invalid-email') > -1) return t('err.invalidEmail');
  if (code.indexOf('weak-password') > -1) return t('err.weakPass');
  if (code.indexOf('network') > -1) return t('err.network');
  return t('err.signupGeneric', { msg: err && err.message ? err.message : t('bio.err.unknown') });
}

async function submitSignup(e) {
  e.preventDefault();
  const errEl = $id('signup-error');
  errEl.classList.add('hidden');
  const name = $id('signup-name').value.trim();
  const email = $id('signup-email').value.trim();
  const p1 = $id('signup-pass').value;
  const p2 = $id('signup-pass2').value;
  if (!name) { errEl.textContent = t('signup.errName'); errEl.classList.remove('hidden'); return; }
  if (p1 !== p2) { errEl.textContent = t('signup.errMatch'); errEl.classList.remove('hidden'); return; }
  if (p1.length < 6) { errEl.textContent = t('signup.errShort'); errEl.classList.remove('hidden'); return; }
  const btn = $id('signup-btn');
  btn.disabled = true;
  btn.textContent = t('signup.sending');
  window.__signingUp = true;
  try {
    await store.signUp(email, p1, name);
    showLoginView();
    const notice = $id('login-notice');
    notice.textContent = t('signup.notice', { email: email });
    notice.classList.remove('hidden');
  } catch (err) {
    errEl.textContent = signupErrorText(err);
    errEl.classList.remove('hidden');
  } finally {
    window.__signingUp = false;
    btn.disabled = false;
    btn.textContent = t('btn.signup');
  }
}

async function refreshUsersBadge() {
  const badge = $id('users-badge');
  if (!badge) return;
  if (!isFirebase || !state.user || state.user.email !== ADMIN_EMAIL) {
    badge.classList.add('hidden');
    return;
  }
  try {
    const all = await store.listApprovals();
    const n = Object.values(all).filter((a) => a && a.status === 'pending').length;
    badge.textContent = n > 9 ? '9+' : String(n);
    badge.classList.toggle('hidden', n === 0);
  } catch (e) {}
}

async function renderUsersTable() {
  const el = $id('users-table');
  const head = '<thead><tr><th>' + escHtml(t('users.th.name')) + '</th><th>' + escHtml(t('users.th.status')) + '</th><th>' + escHtml(t('users.th.date')) + '</th><th>' + escHtml(t('th.actions')) + '</th></tr></thead>';
  el.innerHTML = head + '<tbody><tr><td colspan="4" class="empty-note">' + escHtml(t('users.loading')) + '</td></tr></tbody>';
  let all;
  try {
    all = await store.listApprovals();
  } catch (e) {
    el.innerHTML = head + '<tbody><tr><td colspan="4" class="empty-note">' + escHtml(t('users.err')) + '</td></tr></tbody>';
    return;
  }
  const rows = Object.keys(all).map((uid) => Object.assign({ uid: uid }, all[uid]));
  if (!rows.length) {
    el.innerHTML = head + '<tbody><tr><td colspan="4" class="empty-note">' + escHtml(t('users.none')) + '</td></tr></tbody>';
    return;
  }
  const rank = (s) => (s === 'pending' ? 0 : s === 'denied' ? 1 : 2);
  rows.sort((a, b) => {
    if (rank(a.status) !== rank(b.status)) return rank(a.status) - rank(b.status);
    return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
  });
  el.innerHTML = head + '<tbody>' + rows.map((r) => {
    const st = r.status === 'approved'
      ? '<span class="tag tag-nap">' + escHtml(t('users.approved')) + '</span>'
      : r.status === 'denied'
        ? '<span class="tag tag-rut">' + escHtml(t('users.denied')) + '</span>'
        : '<span class="tag tag-wait">' + escHtml(t('users.pending')) + '</span>';
    const actions = r.status === 'approved'
      ? '<button class="btn-sm del" data-deny="' + r.uid + '">' + escHtml(t('users.revoke')) + '</button>'
      : r.status === 'denied'
        ? '<button class="btn-sm" data-approve="' + r.uid + '">' + escHtml(t('users.reapprove')) + '</button>'
        : '<button class="btn-sm" data-approve="' + r.uid + '">' + escHtml(t('users.approve')) + '</button> <button class="btn-sm del" data-deny="' + r.uid + '">' + escHtml(t('users.deny')) + '</button>';
    const date = r.createdAt ? fmtDateVN(String(r.createdAt).slice(0, 10)) : '';
    return '<tr><td><b>' + escHtml(r.name || '') + '</b><div class="tx-meta">' + escHtml(r.email || '') + '</div></td>'
      + '<td>' + st + '</td><td>' + date + '</td><td>' + actions + '</td></tr>';
  }).join('') + '</tbody>';
}

function loginErrorText(err) {
  const code = (err && err.code) || '';
  if (code.indexOf('invalid-credential') > -1 || code.indexOf('wrong-password') > -1 || code.indexOf('user-not-found') > -1) {
    return t('err.loginWrong');
  }
  if (code.indexOf('too-many-requests') > -1) return t('err.tooMany');
  if (code.indexOf('network') > -1) return t('err.network');
  return t('err.loginGeneric', { msg: err && err.message ? err.message : t('bio.err.unknown') });
}

/* ================= INIT UI ================= */

function bindUI() {
  document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => switchTab(b.dataset.tab)));

  ['btn-open-nap', 'btn-open-nap-2'].forEach((id) => $id(id).addEventListener('click', () => openTxModal('nap')));
  ['btn-open-rut', 'btn-open-rut-2'].forEach((id) => $id(id).addEventListener('click', () => openTxModal('rut')));

  $id('tx-denom').addEventListener('combochange', updateTxAmount);
  $id('tx-qty').addEventListener('input', updateTxAmount);
  $id('tx-cancel').addEventListener('click', closeTxModal);
  $id('tx-form').addEventListener('submit', submitTxForm);
  $id('modal-tx').addEventListener('click', (e) => { if (e.target === $id('modal-tx')) closeTxModal(); });

  document.querySelectorAll('.combo').forEach((c) => {
    const input = c.querySelector('.combo-input');
    const btn = c.querySelector('.combo-btn');
    input.addEventListener('click', (e) => {
      e.stopPropagation();
      if (input.readOnly) openCombo(c);
    });
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = c.querySelector('.combo-menu');
      if (menu.classList.contains('hidden')) openCombo(c);
      else closeCombos();
    });
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.combo')) closeCombos();
  });

  document.querySelectorAll('.date-wrap').forEach((w) => {
    w.addEventListener('click', () => {
      const f = w.querySelector('.date-field');
      if (f) openDatePicker(f);
    });
  });
  $id('cal-prev').addEventListener('click', () => calShift(-1));
  $id('cal-next').addEventListener('click', () => calShift(1));
  $id('cal-close').addEventListener('click', closeDatePicker);
  $id('cal-today').addEventListener('click', () => pickDate(todayStr()));
  $id('cal-clear').addEventListener('click', () => {
    if (dateTarget && dateTarget.dataset.optional) {
      setDateField(dateTarget, '');
      dateTarget.dispatchEvent(new Event('datechange', { bubbles: true }));
    }
    closeDatePicker();
  });
  $id('modal-date').addEventListener('click', (e) => { if (e.target === $id('modal-date')) closeDatePicker(); });

  $id('pin-ok').addEventListener('click', confirmPin);
  $id('pin-cancel').addEventListener('click', () => closePinModal(null));
  ['pin-input', 'pin-input2'].forEach((id) => {
    $id(id).addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (id === 'pin-input' && pinMode === 'setup' && !$id('pin-input2').classList.contains('hidden')) {
          $id('pin-input2').focus();
        } else {
          confirmPin();
        }
      }
    });
  });
  $id('modal-pin').addEventListener('click', (e) => { if (e.target === $id('modal-pin')) closePinModal(null); });

  $id('btn-goal-add').addEventListener('click', () => openGoalModal(null));
  $id('goal-cancel').addEventListener('click', () => $id('modal-goal').classList.add('hidden'));
  $id('goal-form').addEventListener('submit', submitGoal);
  $id('modal-goal').addEventListener('click', (e) => { if (e.target === $id('modal-goal')) $id('modal-goal').classList.add('hidden'); });
  $id('goal-list').addEventListener('click', (e) => {
    const del = e.target.closest('[data-goal-del]');
    if (del) deleteGoal(del.dataset.goalDel);
  });

  $id('btn-settings').addEventListener('click', openSettings);
  const bindSeg = (id, fn) => {
    $id(id).addEventListener('click', (e) => {
      const b = e.target.closest('button[data-v]');
      if (b) fn(b.dataset.v);
    });
  };
  bindSeg('seg-theme', async (v) => { applyTheme(v, true); await persistSettings({ theme: v }); });
  bindSeg('seg-style', async (v) => { applyUiStyle(v, true); await persistSettings({ uiStyle: v }); });
  bindSeg('seg-font', async (v) => { applyFontScale(parseFloat(v), true); await persistSettings({ fontScale: parseFloat(v) }); });
  bindSeg('seg-lang', async (v) => { applyLang(v, true); await persistSettings({ lang: v }); });
  $id('btn-check-update').addEventListener('click', () => {
    toast(t('toast.checkingUpdate'));
    if (!('serviceWorker' in navigator)) { toast(t('toast.upToDate')); return; }
    navigator.serviceWorker.getRegistration().then(async (reg) => {
      if (reg) { try { await reg.update(); } catch (e) {} }
      setTimeout(() => {
        const banner = $id('update-banner');
        if (!banner || banner.classList.contains('hidden')) toast(t('toast.upToDate'));
      }, 3500);
    }).catch(() => toast(t('toast.upToDate')));
  });
  $id('btn-changepass').addEventListener('click', changePassword);
  $id('st-bio').addEventListener('change', (e) => toggleBioSetting(e.target.checked));
  $id('st-lock').addEventListener('change', (e) => toggleLockSetting(e.target.checked));
  $id('btn-backup').addEventListener('click', doBackup);
  $id('btn-restore').addEventListener('click', () => $id('restore-file').click());
  $id('restore-file').addEventListener('change', restoreFileSelected);
  $id('hm-prev').addEventListener('click', () => {
    hmMonth--;
    if (hmMonth < 1) { hmMonth = 12; hmYear--; }
    renderHeatmap();
  });
  $id('hm-next').addEventListener('click', () => {
    hmMonth++;
    if (hmMonth > 12) { hmMonth = 1; hmYear++; }
    renderHeatmap();
  });
  initAppLock();
  $id('btn-bio-login').addEventListener('click', bioLogin);
  $id('st-cancel').addEventListener('click', () => $id('modal-settings').classList.add('hidden'));
  $id('settings-form').addEventListener('submit', submitSettings);
  $id('modal-settings').addEventListener('click', (e) => { if (e.target === $id('modal-settings')) $id('modal-settings').classList.add('hidden'); });

  $id('confirm-no').addEventListener('click', () => {
    confirmAction = null;
    $id('modal-confirm').classList.add('hidden');
  });
  $id('confirm-yes').addEventListener('click', () => {
    const cb = confirmAction;
    confirmAction = null;
    $id('modal-confirm').classList.add('hidden');
    if (cb) cb();
  });

  $id('btn-seed').addEventListener('click', () => {
    askConfirm(t('confirm.seed'), async () => {
      try {
        await store.seedInventory();
        if (!isFirebase) handleData(await MockStore.init());
        toast(t('toast.seeded'));
      } catch (err) {
        toast(t('toast.error', { msg: err.message }));
      }
    });
  });

  $id('f-type').addEventListener('combochange', renderDetailTable);
  ['f-from', 'f-to'].forEach((id) => $id(id).addEventListener('datechange', renderDetailTable));
  let searchTimer = null;
  $id('f-search').addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(renderDetailTable, 180);
  });
  $id('f-clear').addEventListener('click', () => {
    setCombo('f-type', '', '');
    setDateField($id('f-from'), '');
    setDateField($id('f-to'), '');
    $id('f-search').value = '';
    renderDetailTable();
  });

  $id('detail-body').addEventListener('click', (e) => {
    const editBtn = e.target.closest('[data-edit]');
    const delBtn = e.target.closest('[data-del]');
    if (editBtn) {
      const tx = state.transactions.find((t) => t.id === editBtn.dataset.edit);
      if (tx) openTxModal(tx.type, tx.id);
    }
    if (delBtn) {
      const id = delBtn.dataset.del;
      const tx = state.transactions.find((x) => x.id === id);
      askConfirm(t('confirm.deleteTx', { amount: tx ? fmtVND(tx.amount) : '', date: tx ? fmtDateVN(tx.date) : '' }), async () => {
        try {
          await store.deleteTransaction(id);
          if (!isFirebase) handleData(await MockStore.init());
          toast(t('toast.deleted'));
        } catch (err) {
          toast(t('toast.error', { msg: err.message }));
        }
      });
    }
  });

  $id('btn-email').addEventListener('click', sendEmailReport);
  $id('btn-copy').addEventListener('click', copyReport);
  $id('btn-csv').addEventListener('click', exportCSV);
  $id('btn-xlsx').addEventListener('click', exportXLSX);
  $id('btn-print').addEventListener('click', () => {
    fillPrintMeta();
    const wasDark = isDarkTheme();
    if (wasDark) applyTheme('light', false);
    const restore = () => {
      if (wasDark) applyTheme('dark', false);
      window.removeEventListener('afterprint', restore);
    };
    window.addEventListener('afterprint', restore);
    setTimeout(() => window.print(), 80);
  });

  $id('btn-show-signup').addEventListener('click', showSignupView);
  $id('btn-back-login').addEventListener('click', showLoginView);
  $id('signup-form').addEventListener('submit', submitSignup);

  $id('btn-recheck').addEventListener('click', async () => {
    if (!state.user) return;
    try {
      const ap = await store.getApproval(state.user.uid);
      if (ap && ap.status === 'approved') {
        toast(t('toast.recheckOk'));
        $id('pending-screen').classList.add('hidden');
        state.accessGranted = true;
        renderAll();
        refreshUsersBadge();
      } else if (ap && ap.status === 'denied') {
        showPendingScreen('denied');
      } else {
        toast(t('toast.recheckWait'));
      }
    } catch (e) {
      toast(t('toast.recheckErr'));
    }
  });
  $id('btn-pending-logout').addEventListener('click', async () => {
    try { await store.signOut(); } catch (e) {}
  });

  $id('btn-users').addEventListener('click', async () => {
    $id('modal-users').classList.remove('hidden');
    await renderUsersTable();
  });
  $id('users-close').addEventListener('click', () => $id('modal-users').classList.add('hidden'));
  $id('users-refresh').addEventListener('click', async () => { await renderUsersTable(); refreshUsersBadge(); });
  $id('modal-users').addEventListener('click', (e) => { if (e.target === $id('modal-users')) $id('modal-users').classList.add('hidden'); });
  $id('users-table').addEventListener('click', async (e) => {
    const ap = e.target.closest('[data-approve]');
    const dn = e.target.closest('[data-deny]');
    try {
      if (ap) {
        await store.setApprovalStatus(ap.dataset.approve, 'approved');
        toast(t('toast.userApproved'));
        renderUsersTable();
        refreshUsersBadge();
      }
      if (dn) {
        await store.setApprovalStatus(dn.dataset.deny, 'denied');
        toast(t('toast.userDenied'));
        renderUsersTable();
        refreshUsersBadge();
      }
    } catch (err) {
      toast(t('toast.error', { msg: err.message }));
    }
  });

  $id('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = $id('login-error');
    errEl.classList.add('hidden');
    $id('login-notice').classList.add('hidden');
    const btn = $id('login-btn');
    btn.disabled = true;
    btn.textContent = t('login.loading');
    window.__freshLogin = true;
    try {
      await store.signIn($id('login-email').value.trim(), $id('login-pass').value);
      window.__freshLogin = false;
      window.__unlocked = true;
    } catch (err) {
      window.__freshLogin = false;
      errEl.textContent = loginErrorText(err);
      errEl.classList.remove('hidden');
    } finally {
      btn.disabled = false;
      btn.textContent = t('btn.login');
    }
  });

  $id('btn-logout').addEventListener('click', async () => {
    if (!isFirebase) {
      toast(t('toast.demo'));
      return;
    }
    try {
      await store.signOut();
      toast(t('toast.loggedOut'));
    } catch (err) {
      toast(t('toast.error', { msg: err.message }));
    }
  });
}

/* ================= APP INIT ================= */

function initApp() {
  initTheme();
  initUiPrefs();
  bindUI();
  if (!isFirebase) {
    store = MockStore;
    state.user = { email: 'demo@local', uid: 'demo' };
    state.accessGranted = true;
    MockStore.init().then(handleData);
    renderAll();
  } else {
    store = FirebaseStore;
    FirebaseStore.watch(handleData, (err) => toast('❌ Lỗi dữ liệu: ' + err.message));
  }
}

