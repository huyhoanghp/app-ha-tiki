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
  if (pig && pig.style.fontSize !== pigSizeFor(s.total)) {
    pig.style.fontSize = pigSizeFor(s.total);
    pig.classList.remove('pig-happy');
    void pig.offsetWidth;
    pig.classList.add('pig-happy');
  }
  $id('hero-week').textContent = t('hero.week', { w: s.weekInCycle, c: s.cycleWeeks, d: fmtDateVN(state.settings.startDate) });
}

function renderStatCards() {
  const s = computeStats();
  const cards = [
    { icon: '💰', value: fmtVND(s.total), label: t('st.total'), cls: '' },
    { icon: '🧾', value: t('st.notesVal', { n: s.totalQty }), label: t('st.notes'), cls: 'gold' },
    { icon: '📆', value: t('st.daysVal', { n: s.activeDays }), label: t('st.days'), cls: '' },
    { icon: '📊', value: fmtVND(s.avgWeek), label: t('st.avgWeek', { n: s.weeksElapsed }), cls: 'gold' },
    { icon: '📈', value: fmtVND(s.avgMonth), label: t('st.avgMonth', { n: s.monthsElapsed }), cls: '' },
    { icon: '🗓️', value: fmtVND(s.avgYear), label: t('st.avgYear', { n: s.yearsElapsed }), cls: 'gold' }
  ];
  $id('stat-cards').innerHTML = cards.map((c) => `
    <div class="stat-card ${c.cls}">
      <div class="stat-icon">${c.icon}</div>
      <div class="stat-value">${c.value}</div>
      <div class="stat-label">${c.label}</div>
    </div>
  `).join('');
}

function renderTrends() {
  const el = $id('trend-cards');
  if (!el) return;
  const defs = [
    { type: 'week', icon: '📅', label: t('card.week'), prevLabel: t('trend.prevWeek') },
    { type: 'month', icon: '🗓️', label: t('card.month'), prevLabel: t('trend.prevMonth') },
    { type: 'year', icon: '📈', label: t('card.year'), prevLabel: t('trend.prevYear') }
  ];
  el.innerHTML = defs.map((d) => {
    const periods = lastNPeriods(d.type, 2);
    const cur = sumPeriod(d.type, periods[1].key);
    const prev = sumPeriod(d.type, periods[0].key);
    const delta = cur.net - prev.net;
    let arrow = '⏱️';
    let cls = 'trend-flat';
    let txt = t('trend.flat', { p: d.prevLabel });
    if (delta > 0) {
      arrow = '▲';
      cls = 'trend-up';
      txt = '+' + fmtCompact(delta) + ' vs ' + d.prevLabel;
    } else if (delta < 0) {
      arrow = '▼';
      cls = 'trend-down';
      txt = '−' + fmtCompact(Math.abs(delta)) + ' vs ' + d.prevLabel;
    }
    return `<div class="trend-card ${cls}">
      <div class="trend-head">${d.icon} ${d.label}</div>
      <div class="trend-net ${cur.net >= 0 ? 'tx-plus' : 'tx-minus'}">${fmtVND(cur.net)}</div>
      <div class="trend-delta">${arrow} ${escHtml(txt)}</div>
      <div class="trend-meta">${escHtml(t('trend.meta', { c: cur.count, nap: fmtCompact(cur.nap), rut: fmtCompact(cur.rut) }))}</div>
    </div>`;
  }).join('');
}

let goalEditId = null;
const celebratedGoals = new Set();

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

function renderGoals() {
  const list = $id('goal-list');
  if (!list) return;
  const goals = state.settings.goals || [];
  const s = computeStats();
  if (!goals.length) {
    list.innerHTML = '<div class="empty-note">' + escHtml(t('goal.none')) + '</div>';
    return;
  }
  list.innerHTML = goals.map((g) => {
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
    return `<div class="goal-card ${done ? 'goal-done' : ''}">
      <div class="goal-row">
        <div class="goal-name">${done ? '🏆' : '🎯'} ${escHtml(g.name)}</div>
        <button class="btn-sm del" data-goal-del="${g.id}">🗑️</button>
      </div>
      <div class="goal-bar"><div class="goal-fill" style="width:${pct.toFixed(1)}%"></div></div>
      <div class="goal-meta">${fmtVND(s.total)} / ${fmtVND(g.target)} · <b>${Math.floor(pct)}%</b> · ${escHtml(forecast)}</div>
    </div>`;
  }).join('');
}

function openGoalModal(editId) {
  goalEditId = editId || null;
  const g = editId ? (state.settings.goals || []).find((x) => x.id === editId) : null;
  $id('modal-goal-title').textContent = g ? t('goal.editTitle') : t('goal.addTitle');
  $id('goal-name').value = g ? g.name : '';
  $id('goal-amount').value = g ? g.target : '';
  $id('modal-goal').classList.remove('hidden');
  setTimeout(() => $id('goal-name').focus(), 60);
}

async function submitGoal(e) {
  e.preventDefault();
  const name = $id('goal-name').value.trim();
  const target = parseInt($id('goal-amount').value, 10);
  if (!name || !target || target < 1000) return;
  const goals = (state.settings.goals || []).slice();
  if (goalEditId) {
    const idx = goals.findIndex((x) => x.id === goalEditId);
    if (idx > -1) goals[idx] = Object.assign({}, goals[idx], { name: name, target: target });
  } else {
    goals.push({ id: 'g' + Date.now(), name: name, target: target, createdAt: new Date().toISOString() });
  }
  await persistSettings({ goals: goals });
  $id('modal-goal').classList.add('hidden');
  renderGoals();
  toast(t('goal.saved'));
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
