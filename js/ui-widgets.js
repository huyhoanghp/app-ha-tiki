/* ============================================================
   App Tiet Kiem - ui-widgets.js
   Widget dashboard: hero heo dat + count-up, stat cards, xu huong,
   muc tieu tiet kiem (confetti), lich nhiet (heatmap)
   ============================================================ */
let heroPrev = 0;
let heroAnimToken = 0;

function animateHeroTotal(from, to) {
  const el = $id('hero-total');
  if (!el) return;
  const token = ++heroAnimToken;
  if (from === to) { el.textContent = fmtVND(to); return; }
  const start = performance.now();
  const dur = 650;
  const step = (now) => {
    if (token !== heroAnimToken) return;
    const p = Math.min(1, (now - start) / dur);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = fmtVND(from + (to - from) * eased);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function pigSizeFor(total) {
  if (total >= 20000000) return '2.8rem';
  if (total >= 10000000) return '2.4rem';
  if (total >= 5000000) return '2rem';
  if (total >= 1000000) return '1.8rem';
  return '1.6rem';
}

function renderHero() {
  const s = computeStats();
  animateHeroTotal(heroPrev, s.total);
  heroPrev = s.total;
  const pig = $id('hero-pig');
  if (pig) {
    const prevExpr = pig.dataset.expr || '';
    const expr = pigExpression();
    if (pig.dataset.expr !== expr || !pig.querySelector('svg')) {
      renderPigInto(pig, expr, (typeof levelInfoFromXp === 'function' ? levelInfoFromXp(computeXp()).level : 1) >= 10);
      pig.dataset.expr = expr;
      pig.classList.remove('pig-happy');
      void pig.offsetWidth;
      pig.classList.add('pig-happy');
    } else if (pig.style.fontSize !== pigSizeFor(s.total)) {
      pig.classList.remove('pig-happy');
      void pig.offsetWidth;
      pig.classList.add('pig-happy');
    }
    if (pig.style.fontSize !== pigSizeFor(s.total)) pig.style.fontSize = pigSizeFor(s.total);
  }
  const hw = $id('hero-week');
  if (hw) hw.textContent = t('hero.week', { w: s.weekInCycle, c: s.cycleWeeks, d: fmtDateVN(state.settings.startDate) });
  renderHeroProgress(s);
}

function renderHeroProgress(s) {
  const el = $id('hero-progress');
  if (!el) return;
  const goals = state.settings.goals || [];
  if (!goals.length) {
    el.innerHTML = '<button type="button" class="hero-nogoal" id="btn-hero-nogoal">' + escHtml(t('hero.noGoal')) + '</button>';
    return;
  }
  const active = goals.filter((g) => s.total < g.target);
  const g = active.length ? active.reduce((m, x) => (s.total / x.target > s.total / m.target ? x : m)) : goals[0];
  const pct = Math.max(0, Math.min(100, (s.total / g.target) * 100));
  const done = s.total >= g.target;
  el.innerHTML = `<div class="hgp-head"><span class="hgp-name">${done ? '🏆' : '🎯'} ${escHtml(t('hero.goalOf', { name: g.name }))}</span><b>${Math.floor(pct)}%</b></div>
    <div class="goal-bar"><div class="goal-fill ${done ? 'goal-fill-done' : ''}" style="width:${pct.toFixed(1)}%"></div></div>`;
}

let _streakCache = null;

function computeStreak() {
  if (_streakCache && _streakCache.ver === dataVer()) return _streakCache.n;
  const days = new Set();
  for (const tx of state.transactions) {
    if (tx.date) days.add(tx.date);
  }
  let streak = 0;
  if (days.size) {
    const d = parseDate(todayStr());
    if (!days.has(dateToStr(d))) d.setDate(d.getDate() - 1);
    for (;;) {
      if (days.has(dateToStr(d))) {
        streak++;
        d.setDate(d.getDate() - 1);
      } else break;
    }
  }
  _streakCache = { ver: dataVer(), n: streak };
  return streak;
}

function renderStatStrip() {
  const el = $id('stat-strip');
  if (!el) return;
  const s = computeStats();
  const thisWeek = sumPeriod('week', dateToStr(weekStartOf(todayStr())));
  const thisMonth = sumPeriod('month', todayStr().slice(0, 7));
  const chips = [
    { icon: '📅', label: t('ana.sumWeek'), value: fmtVND(thisWeek.net), cls: thisWeek.net >= 0 ? 'tx-plus' : 'tx-minus' },
    { icon: '🗓️', label: t('ana.sumMonth'), value: fmtVND(thisMonth.net), cls: thisMonth.net >= 0 ? 'tx-plus' : 'tx-minus' },
    { icon: '🔥', label: t('ana.sumDays'), value: t('ana.dayVal', { n: s.daysElapsed }), cls: 'gold' }
  ];
  el.innerHTML = chips.map((c) => `
    <div class="stat-chip ${c.cls}">
      <span class="chip-ico">${c.icon}</span>
      <span class="chip-txt"><small>${escHtml(c.label)}</small><b>${c.value}</b></span>
    </div>
  `).join('');
}

function renderAnaSum() {
  const el = $id('ana-sum-row');
  if (!el) return;
  const defs = [
    { type: 'week', label: t('ana.sumWeek'), prevLabel: t('trend.prevWeek') },
    { type: 'month', label: t('ana.sumMonth'), prevLabel: t('trend.prevMonth') }
  ];
  el.innerHTML = defs.map((d) => {
    const periods = lastNPeriods(d.type, 2);
    const cur = sumPeriod(d.type, periods[1].key);
    const prev = sumPeriod(d.type, periods[0].key);
    const delta = cur.net - prev.net;
    let trend;
    if (delta > 0) trend = `<span class="trend-up">${escHtml(t('ana.up', { v: fmtCompact(delta) }))}</span>`;
    else if (delta < 0) trend = `<span class="trend-down">${escHtml(t('ana.down', { v: fmtCompact(Math.abs(delta)) }))}</span>`;
    else trend = `<span class="trend-flat">${escHtml(t('ana.flat'))}</span>`;
    return `<div class="ana-sum-item">
      <small>${escHtml(d.label)} <i>(${escHtml(d.prevLabel)})</i></small>
      <div class="ana-sum-net ${cur.net >= 0 ? 'tx-plus' : 'tx-minus'}">${fmtVND(cur.net)}</div>
      <div class="ana-sum-delta">${trend}</div>
    </div>`;
  }).join('');
}

function renderTasks() {
  const list = $id('task-list');
  const count = $id('task-count');
  if (!list) return;
  const today = todayStr();
  const wk = dateToStr(weekStartOf(today));
  const napToday = state.transactions.some((tx) => tx.date === today && tx.type === 'nap');
  const weekCount = state.transactions.filter((tx) => tx.date >= wk && tx.date <= today).length;
  const lastBk = state.settings.lastBackup || '';
  const bkFresh = lastBk && (Date.now() - new Date(lastBk).getTime()) < 30 * 86400000;
  const bkDate = lastBk ? new Date(lastBk).toLocaleDateString(numLocale()) : '';
  const tasks = [
    { done: napToday, ok: t('task.napTodayDone'), todo: t('task.napTodayTodo') },
    { done: weekCount > 0, ok: t('task.weekActiveDone', { n: weekCount }), todo: t('task.weekActiveTodo') },
    { done: bkFresh, ok: t('task.backupDone', { date: bkDate }), todo: t('task.backupTodo') }
  ];
  const nDone = tasks.filter((x) => x.done).length;
  if (count) count.textContent = nDone + '/' + tasks.length;
  list.innerHTML = tasks.map((x) => `
    <div class="task-item ${x.done ? 'task-done' : ''}">
      <span class="task-check">${x.done ? '✅' : '⬜'}</span>
      <span>${escHtml(x.done ? x.ok : x.todo)}</span>
    </div>
  `).join('');
}

let goalEditId = null;
let goalImageTmp = null;
const celebratedGoals = new Set();
const celebratedMilestones = new Set();
const GOAL_ICONS = ['🎯', '✈️', '📱', '💻', '📚', '🚗', '🚨', '🎁', '🏡', '💍', '🎓', '🏖️', '🚲', '🐷'];
let goalView = 'list';

function celebrate() {
  const container = document.createElement('div');
  container.className = 'confetti-wrap';
  const colors = ['#f59e0b', '#16a34a', '#3b82f6', '#e11d48', '#a855f7', '#facc15'];
  for (let i = 0; i < 54; i++) {
    const c = document.createElement('div');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = colors[i % colors.length];
    c.style.animationDelay = (Math.random() * 0.8) + 's';
    c.style.animationDuration = (2 + Math.random() * 1.6) + 's';
    container.appendChild(c);
  }
  document.body.appendChild(container);
  setTimeout(() => container.remove(), 5000);
}

function goalViewModel(g, s) {
  const pct = Math.max(0, Math.min(100, (s.total / g.target) * 100));
  const done = s.total >= g.target;
  const remaining = Math.max(0, g.target - s.total);
  let forecast;
  if (done) {
    forecast = t('goal.reached');
    if (!celebratedGoals.has(g.id)) {
      celebratedGoals.add(g.id);
      toast(t('goal.congrats', { name: g.name }));
      celebrate();
    }
  } else if (s.avgWeek > 0) {
    const weeks = Math.ceil(remaining / s.avgWeek);
    const d = new Date();
    d.setDate(d.getDate() + weeks * 7);
    forecast = t('goal.forecast', { date: fmtDateVN(dateToStr(d)), weeks: weeks });
  } else {
    forecast = t('goal.noForecast');
  }
  for (const m of [25, 50, 75]) {
    if (pct >= m && !celebratedMilestones.has(g.id + ':' + m)) {
      celebratedMilestones.add(g.id + ':' + m);
      if (state.dataLoaded) {
        toast(t('dream.milestone', { name: g.name, m: m }));
        celebrate();
      }
    }
  }
  return { pct: pct, done: done, remaining: remaining, forecast: forecast };
}

function renderGoalCarousel() {
  const el = $id('goal-carousel');
  if (!el) return;
  const goals = state.settings.goals || [];
  const s = computeStats();
  if (!goals.length) {
    el.innerHTML = '<div class="empty-note">' + escHtml(t('goal.none')) + '</div>';
    return;
  }
  const vm = goals.map((g) => Object.assign({ g: g }, goalViewModel(g, s)));
  vm.sort((a, b) => (a.done === b.done ? b.pct - a.pct : (a.done ? 1 : -1)));
  el.innerHTML = vm.slice(0, 8).map((x) => `
    <button type="button" class="gcard ${x.done ? 'goal-done' : ''}" data-goal-jump="${x.g.id}">
      <div class="gcard-top"><span class="gcard-name">${x.done ? '🏆' : '🎯'} ${escHtml(x.g.name)}</span><b>${Math.floor(x.pct)}%</b></div>
      <div class="goal-bar"><div class="goal-fill ${x.done ? 'goal-fill-done' : ''}" style="width:${x.pct.toFixed(1)}%"></div></div>
      <div class="gcard-meta">${fmtVND(x.remaining)} · ${escHtml(x.forecast)}</div>
    </button>
  `).join('');
}

function renderGoals() {
  const list = $id('goal-list');
  if (!list) return;
  const goals = state.settings.goals || [];
  const s = computeStats();
  if (!goals.length) {
    list.innerHTML = '<div class="empty-note">' + escHtml(t('goal.none')) + '</div>';
  } else {
    list.innerHTML = goals.map((g) => {
      const vm = goalViewModel(g, s);
      return `<div class="goal-card ${vm.done ? 'goal-done' : ''}">
        <div class="goal-row">
          <div class="goal-name">${vm.done ? '🏆' : '🎯'} ${escHtml(g.icon || '🎯')} ${escHtml(g.name)}</div>
          <button class="btn-sm del" data-goal-del="${g.id}">🗑️</button>
        </div>
        <div class="goal-bar"><div class="goal-fill ${vm.done ? 'goal-fill-done' : ''}" style="width:${vm.pct.toFixed(1)}%"></div></div>
        <div class="goal-meta">${fmtVND(s.total)} / ${fmtVND(g.target)} · <b>${Math.floor(vm.pct)}%</b> · ${escHtml(vm.forecast)}</div>
      </div>`;
    }).join('');
  }
  renderDreamBoard();
}

function dreamCard(g, s) {
  const vm = goalViewModel(g, s);
  const icon = g.icon || '🎯';
  const media = g.image
    ? `<img class="dream-img" src="${g.image}" alt="${escHtml(g.name)}">`
    : `<div class="dream-icon">${icon}</div>`;
  let deadline = '';
  if (g.deadline) {
    const days = daysBetween(todayStr(), g.deadline);
    deadline = days >= 0
      ? `<span class="dream-ddl">⏳ ${escHtml(t('dream.daysLeft', { n: days }))}</span>`
      : `<span class="dream-ddl overdue">⚠️ ${escHtml(t('dream.overdue', { n: Math.abs(days) }))}</span>`;
  }
  return `<div class="dream-card ${vm.done ? 'goal-done' : ''}" data-goal-edit="${g.id}">
    <div class="dream-media">${media}${vm.done ? '<span class="dream-trophy">🏆</span>' : ''}</div>
    <div class="dream-body">
      <div class="dream-top"><b>${escHtml(g.name)}</b><span>${Math.floor(vm.pct)}%</span></div>
      <div class="goal-bar"><div class="goal-fill ${vm.done ? 'goal-fill-done' : ''}" style="width:${vm.pct.toFixed(1)}%"></div></div>
      <div class="dream-meta">${fmtVND(vm.remaining)} · ${escHtml(vm.forecast)}</div>
      ${deadline}
    </div>
  </div>`;
}

function renderDreamBoard() {
  const grid = $id('dream-grid');
  if (!grid) return;
  const goals = state.settings.goals || [];
  const s = computeStats();
  const active = goals.filter((g) => s.total < g.target);
  const done = goals.filter((g) => s.total >= g.target);
  grid.innerHTML = active.length
    ? active.map((g) => dreamCard(g, s)).join('')
    : '<div class="empty-note">' + escHtml(t('dream.empty')) + '</div>';
  const doneCard = $id('dream-done-card');
  if (done.length) {
    doneCard.classList.remove('hidden');
    $id('dream-done-grid').innerHTML = done.map((g) => dreamCard(g, s)).join('');
  } else {
    doneCard.classList.add('hidden');
  }
}

function switchGoalView(v) {
  goalView = v === 'dream' ? 'dream' : 'list';
  document.querySelectorAll('#goal-view button').forEach((b) => b.classList.toggle('on', b.dataset.v === goalView));
  $id('goal-list-wrap').classList.toggle('hidden', goalView !== 'list');
  $id('dream-wrap').classList.toggle('hidden', goalView !== 'dream');
  if (goalView === 'dream') renderDreamBoard();
}

/* ================= MONEY POCKETS (GĐ 2) ================= */

const POCKET_ICONS = ['🏦', '✈️', '🛍️', '📚', '🚨', '🎁', '🏥', '🏡', '💻', '🚗'];
const POCKET_COLORS = [
  { k: 'green', c: '#16a34a' }, { k: 'blue', c: '#0284c7' }, { k: 'violet', c: '#7c3aed' },
  { k: 'gold', c: '#f59e0b' }, { k: 'rose', c: '#e11d48' }, { k: 'teal', c: '#0d9488' }
];
let pocketEditId = null;
let pocketMoveMode = null;
let pocketMoveId = null;

function pocketTotals() {
  const s = computeStats();
  const pockets = state.pockets || {};
  let alloc = 0;
  for (const id of Object.keys(pockets)) alloc += Number(pockets[id].alloc) || 0;
  return { total: s.total, alloc: alloc, unalloc: s.total - alloc };
}

function renderPockets() {
  const grid = $id('pocket-grid');
  if (!grid) return;
  if (!state.dataLoaded) return;
  const pockets = state.pockets || {};
  const t2 = pocketTotals();
  const unEl = $id('pocket-unalloc');
  if (t2.unalloc < 0) {
    unEl.innerHTML = '<span class="pk-over">⚠️ ' + escHtml(t('pk.over', { amount: fmtVND(Math.abs(t2.unalloc)) })) + '</span>';
  } else {
    unEl.innerHTML = t('pk.unalloc', { amount: fmtVND(t2.unalloc), total: fmtVND(t2.total) });
  }
  const ids = Object.keys(pockets);
  grid.innerHTML = ids.length ? ids.map((id) => {
    const p = pockets[id];
    const color = (POCKET_COLORS.find((c) => c.k === p.color) || POCKET_COLORS[0]).c;
    const pct = p.target > 0 ? Math.min(100, ((p.alloc || 0) / p.target) * 100) : null;
    return `<div class="pocket-card" style="border-top:4px solid ${color}">
      <div class="pk-row1">
        <span class="pk-icon">${escHtml(p.icon || '🏦')}</span>
        <b class="pk-name">${escHtml(p.name)}</b>
        <span class="pk-amt">${fmtVND(p.alloc || 0)}</span>
      </div>
      ${pct != null ? `<div class="goal-bar"><div class="goal-fill" style="width:${pct.toFixed(1)}%;background:${color}"></div></div>
      <div class="pk-pct">${Math.floor(pct)}% · ${escHtml(t('pk.of', { target: fmtVND(p.target) }))}</div>` : ''}
      <div class="pk-actions">
        <button class="btn-sm" data-pk-add="${id}">⬆️ ${escHtml(t('pk.btnAdd'))}</button>
        <button class="btn-sm" data-pk-take="${id}">⬇️ ${escHtml(t('pk.btnTake'))}</button>
        <button class="btn-sm" data-pk-transfer="${id}">⇄ ${escHtml(t('pk.btnTransfer'))}</button>
        <button class="btn-sm del" data-pk-del="${id}">🗑️</button>
      </div>
    </div>`;
  }).join('') : '<div class="empty-note">' + escHtml(t('pk.empty')) + '</div>';
  renderPocketLog();
}

async function renderPocketLog() {
  const el = $id('pocket-log');
  if (!el) return;
  let log = [];
  try { log = (typeof store.listPocketLog === 'function') ? await store.listPocketLog() : []; } catch (e) {}
  if (!log.length) { el.innerHTML = ''; return; }
  el.innerHTML = '<div class="pk-log-title">' + escHtml(t('pk.logTitle')) + '</div>' + log.slice(0, 5).map((l) => {
    const when = l.at ? new Date(l.at).toLocaleString(numLocale(), { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
    let txt = '';
    if (l.type === 'transfer') txt = t('pk.logTransfer', { from: l.fromName || '', to: l.toName || '', amount: fmtVND(l.amount || 0) });
    else if (l.type === 'take') txt = t('pk.logTake', { name: l.toName || l.fromName || '', amount: fmtVND(l.amount || 0) });
    else if (l.type === 'create') txt = t('pk.logCreate', { name: l.toName || '', amount: fmtVND(l.amount || 0) });
    else txt = t('pk.logAdd', { name: l.toName || '', amount: fmtVND(l.amount || 0) });
    return `<div class="pk-log-row"><span>${escHtml(txt)}</span><small>${when}</small></div>`;
  }).join('');
}

function openPocketModal(editId) {
  pocketEditId = editId || null;
  const p = editId ? (state.pockets || {})[editId] : null;
  $id('modal-pocket-title').textContent = p ? t('pk.editTitle') : t('pk.addTitle');
  $id('pocket-name').value = p ? p.name : '';
  $id('pocket-target').value = p && p.target ? p.target : '';
  const icon = p ? (p.icon || '🏦') : '🏦';
  $id('pocket-icons').innerHTML = POCKET_ICONS.map((ic) =>
    `<button type="button" class="goal-icon-btn ${ic === icon ? 'on' : ''}" data-ico="${ic}">${ic}</button>`
  ).join('');
  const color = p ? (p.color || 'green') : 'green';
  $id('pocket-colors').innerHTML = POCKET_COLORS.map((c) =>
    `<button type="button" class="pk-color-btn ${c.k === color ? 'on' : ''}" data-c="${c.k}" style="background:${c.c}"></button>`
  ).join('');
  $id('modal-pocket').classList.remove('hidden');
  setTimeout(() => $id('pocket-name').focus(), 60);
}

async function submitPocketForm(e) {
  e.preventDefault();
  const form = e.target;
  if (form.dataset.busy === '1') return;
  const name = $id('pocket-name').value.trim();
  if (!name) return;
  const iconBtn = $id('pocket-icons').querySelector('.goal-icon-btn.on');
  const icon = (iconBtn && iconBtn.dataset.ico) || '🏦';
  const colorBtn = $id('pocket-colors').querySelector('.pk-color-btn.on');
  const color = (colorBtn && colorBtn.dataset.c) || 'green';
  const target = parseInt($id('pocket-target').value, 10) || 0;
  const id = pocketEditId || 'p' + Date.now();
  const prev = pocketEditId ? (state.pockets || {})[pocketEditId] : null;
  const data = { name: name, icon: icon, color: color, target: target, alloc: prev ? (prev.alloc || 0) : 0, createdAt: prev ? prev.createdAt : new Date().toISOString() };
  form.dataset.busy = '1';
  try {
    await store.upsertPocket(id, data);
    if (!prev) await store.logPocketEvent({ type: 'create', toName: name, amount: 0, at: new Date().toISOString() });
    if (!isFirebase) handleData(MockStore.init ? await MockStore.init() : null);
    $id('modal-pocket').classList.add('hidden');
    toast(t('pk.saved'));
  } catch (err) {
    toast(t('toast.error', { msg: err.message }));
  } finally {
    delete form.dataset.busy;
  }
}

function openPocketMove(mode, pocketId) {
  const p = (state.pockets || {})[pocketId];
  if (!p) return;
  pocketMoveMode = mode;
  pocketMoveId = pocketId;
  const t2 = pocketTotals();
  const titles = { add: 'pk.moveAdd', take: 'pk.moveTake', transfer: 'pk.moveTransfer' };
  $id('modal-pocket-move-title').textContent = t(titles[mode] || 'pk.moveAdd');
  let info = '';
  if (mode === 'add') info = `<b>${escHtml(p.icon + ' ' + p.name)}</b> · ${escHtml(t('pk.unallocShort', { amount: fmtVND(t2.unalloc) }))}`;
  else if (mode === 'take') info = `<b>${escHtml(p.icon + ' ' + p.name)}</b> · ${escHtml(t('pk.hasAmount', { amount: fmtVND(p.alloc || 0) }))}`;
  else info = `<b>${escHtml(p.icon + ' ' + p.name)}</b> · ${escHtml(t('pk.hasAmount', { amount: fmtVND(p.alloc || 0) }))} <span id="pk-to-wrap">→ <select id="pk-to"></select></span>`;
  $id('pocket-move-info').innerHTML = info;
  if (mode === 'transfer') {
    const sel = $id('pk-to');
    sel.innerHTML = Object.keys(state.pockets || {}).filter((id) => id !== pocketId).map((id) =>
      `<option value="${id}">${escHtml(state.pockets[id].icon + ' ' + state.pockets[id].name)}</option>`
    ).join('');
  }
  $id('pocket-move-amount').value = '';
  $id('modal-pocket-move').classList.remove('hidden');
  setTimeout(() => $id('pocket-move-amount').focus(), 60);
}

async function submitPocketMoveForm(e) {
  e.preventDefault();
  const form = e.target;
  if (form.dataset.busy === '1') return;
  const amount = parseInt($id('pocket-move-amount').value, 10);
  if (!amount || amount < 1000) { toast(t('warn.qty')); return; }
  const pockets = state.pockets || {};
  const p = pockets[pocketMoveId];
  if (!p) return;
  const t2 = pocketTotals();
  const now = new Date().toISOString();
  form.dataset.busy = '1';
  try {
    if (pocketMoveMode === 'add') {
      if (amount > t2.unalloc) { toast(t('pk.errOver')); return; }
      await store.updatePocketAlloc(pocketMoveId, (p.alloc || 0) + amount);
      await store.logPocketEvent({ type: 'add', toName: p.name, amount: amount, at: now });
    } else if (pocketMoveMode === 'take') {
      if (amount > (p.alloc || 0)) { toast(t('pk.errInsufficient')); return; }
      await store.updatePocketAlloc(pocketMoveId, (p.alloc || 0) - amount);
      await store.logPocketEvent({ type: 'take', fromName: p.name, toName: p.name, amount: amount, at: now });
    } else {
      const toId = $id('pk-to') ? $id('pk-to').value : '';
      const to = pockets[toId];
      if (!to) { toast(t('pk.errInsufficient')); return; }
      if (amount > (p.alloc || 0)) { toast(t('pk.errInsufficient')); return; }
      if (typeof store.transferPocketAlloc === 'function') {
        await store.transferPocketAlloc(pocketMoveId, toId, (p.alloc || 0) - amount, (to.alloc || 0) + amount);
      } else {
        await store.updatePocketAlloc(pocketMoveId, (p.alloc || 0) - amount);
        await store.updatePocketAlloc(toId, (to.alloc || 0) + amount);
      }
      await store.logPocketEvent({ type: 'transfer', fromName: p.name, toName: to.name, amount: amount, at: now });
    }
    if (!isFirebase) handleData(MockStore.init ? await MockStore.init() : null);
    $id('modal-pocket-move').classList.add('hidden');
    toast(t('pk.moved'));
  } catch (err) {
    toast(t('toast.error', { msg: err.message }));
  } finally {
    delete form.dataset.busy;
  }
}

function deletePocket(id) {
  const p = (state.pockets || {})[id];
  if (!p) return;
  askConfirm(t('pk.delConfirm', { name: p.name }), async () => {
    try {
      await store.deletePocket(id);
      if (!isFirebase) handleData(MockStore.init ? await MockStore.init() : null);
      toast(t('pk.deleted'));
    } catch (err) {
      toast(t('toast.error', { msg: err.message }));
    }
  });
}

function openGoalModal(editId) {
  goalEditId = editId || null;
  const g = editId ? (state.settings.goals || []).find((x) => x.id === editId) : null;
  $id('modal-goal-title').textContent = g ? t('goal.editTitle') : t('goal.addTitle');
  $id('goal-name').value = g ? g.name : '';
  $id('goal-amount').value = g ? g.target : '';
  goalImageTmp = g ? (g.image || null) : null;
  renderGoalIconPicker(g ? (g.icon || '🎯') : '🎯');
  renderGoalImagePreview();
  setDateField($id('goal-deadline'), g ? (g.deadline || '') : '');
  $id('modal-goal').classList.remove('hidden');
  setTimeout(() => $id('goal-name').focus(), 60);
}

function renderGoalIconPicker(sel) {
  const el = $id('goal-icons');
  el.innerHTML = GOAL_ICONS.map((ic) =>
    `<button type="button" class="goal-icon-btn ${ic === sel ? 'on' : ''}" data-ico="${ic}">${ic}</button>`
  ).join('');
}

function renderGoalImagePreview() {
  const prev = $id('goal-img-prev');
  const delBtn = $id('btn-goal-img-del');
  if (goalImageTmp) {
    prev.src = goalImageTmp;
    prev.classList.remove('hidden');
    delBtn.classList.remove('hidden');
  } else {
    prev.classList.add('hidden');
    prev.removeAttribute('src');
    delBtn.classList.add('hidden');
  }
}

function compressGoalImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const max = 240;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const cv = document.createElement('canvas');
        cv.width = w;
        cv.height = h;
        cv.getContext('2d').drawImage(img, 0, 0, w, h);
        resolve(cv.toDataURL('image/jpeg', 0.6));
      };
      img.onerror = () => resolve(null);
      img.src = reader.result;
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

async function submitGoal(e) {
  e.preventDefault();
  const form = e.target;
  if (form.dataset.busy === '1') return;
  const name = $id('goal-name').value.trim();
  const target = parseInt($id('goal-amount').value, 10);
  if (!name || !target || target < 1000) return;
  const iconBtn = $id('goal-icons').querySelector('.goal-icon-btn.on');
  const icon = (iconBtn && iconBtn.dataset.ico) || '🎯';
  const deadline = $id('goal-deadline').dataset.iso || '';
  const goals = (state.settings.goals || []).slice();
  const base = { name: name, target: target, icon: icon, image: goalImageTmp, deadline: deadline };
  if (goalEditId) {
    const idx = goals.findIndex((x) => x.id === goalEditId);
    if (idx > -1) goals[idx] = Object.assign({}, goals[idx], base);
  } else {
    goals.push(Object.assign({ id: 'g' + Date.now(), createdAt: new Date().toISOString() }, base));
  }
  form.dataset.busy = '1';
  try {
    await persistSettings({ goals: goals });
    $id('modal-goal').classList.add('hidden');
    goalImageTmp = null;
    renderGoals();
    renderDreamBoard();
    renderGoalCarousel();
    renderHeroProgress(computeStats());
    toast(t('goal.saved'));
  } finally {
    delete form.dataset.busy;
  }
}

function deleteGoal(id) {
  const g = (state.settings.goals || []).find((x) => x.id === id);
  askConfirm(t('goal.delConfirm', { name: g ? g.name : '' }), async () => {
    const goals = (state.settings.goals || []).filter((x) => x.id !== id);
    await persistSettings({ goals: goals });
    celebratedGoals.delete(id);
    renderGoals();
    toast(t('goal.deleted'));
  });
}

/* ================= HEATMAP ================= */

let hmYear = 0;
let hmMonth = 0;

function renderHeatmap() {
  const grid = $id('hm-grid');
  const title = $id('hm-title');
  if (!grid) return;
  if (!hmYear) {
    const d = new Date();
    hmYear = d.getFullYear();
    hmMonth = d.getMonth() + 1;
  }
  title.textContent = t('cal.title', { m: hmMonth, y: hmYear });
  const byDay = {};
  for (const tx of state.transactions) {
    const d = tx.date || '';
    if (d.slice(0, 7) !== hmYear + '-' + String(hmMonth).padStart(2, '0')) continue;
    if (!byDay[d]) byDay[d] = { nap: 0, rut: 0 };
    if (tx.type === 'nap') byDay[d].nap += tx.amount;
    else byDay[d].rut += tx.amount;
  }
  const first = new Date(hmYear, hmMonth - 1, 1);
  let startDow = first.getDay();
  startDow = startDow === 0 ? 6 : startDow - 1;
  const daysInMonth = new Date(hmYear, hmMonth, 0).getDate();
  const todayIso = todayStr();
  let html = [1, 2, 3, 4, 5, 6, 7].map((i) => `<div class="cal-dow">${escHtml(t('cal.dow' + i))}</div>`).join('');
  for (let i = 0; i < startDow; i++) html += '<div class="hm-day hm-empty"></div>';
  for (let day = 1; day <= daysInMonth; day++) {
    const iso = hmYear + '-' + String(hmMonth).padStart(2, '0') + '-' + String(day).padStart(2, '0');
    const info = byDay[iso];
    let cls = 'hm-day hm-none';
    let tip = fmtDateVN(iso);
    if (info && info.nap > 0 && info.rut > 0) cls = 'hm-day hm-both';
    else if (info && info.nap > 0) cls = 'hm-day hm-nap';
    else if (info && info.rut > 0) cls = 'hm-day hm-rut';
    if (info) {
      const parts = [];
      if (info.nap > 0) parts.push(t('tag.nap') + ' ' + fmtCompact(info.nap));
      if (info.rut > 0) parts.push(t('tag.rut') + ' ' + fmtCompact(info.rut));
      tip += ': ' + parts.join(' · ');
    }
    if (iso === todayIso) cls += ' hm-today';
    html += `<div class="${cls}" title="${escHtml(tip)}">${day}</div>`;
  }
  grid.innerHTML = html;
}

/* ================= BACKUP / RESTORE ================= */
