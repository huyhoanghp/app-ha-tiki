/* ============================================================
   App Tiet Kiem - coach.js (GĐ 3)
   1) Money Coach: phan tich rule-based tu data, khong AI API,
      khong phan xét, khong loi khuyen chac chan.
   2) Future Simulator: mo phong tuyen tinh, tach khoi giao
      dich that (localStorage), hien gia dinh + gioi han.
   3) Money Wrapped: story 6 trang + anh chia sẻ on-device
      (canvas) voi 3 muc quyen rieng tu.
   ============================================================ */
'use strict';

/* ================= MONEY COACH ================= */

function monthKeyOf(dateStr) {
  return (dateStr || '').slice(0, 7);
}

function computeCoachInsights() {
  const out = [];
  if (!state.dataLoaded || !state.transactions.length) {
    out.push({ icon: '🌱', kind: 'info', key: 'coach.empty' });
    return out;
  }
  const thisMonth = todayStr().slice(0, 7);
  const prev = lastNPeriods('month', 2);
  const curM = sumPeriod('month', prev[1].key);
  const prevM = sumPeriod('month', prev[0].key);
  if (prevM.rut > 0 && curM.rut > 0) {
    const diff = (curM.rut - prevM.rut) / prevM.rut * 100;
    if (diff >= 10) out.push({ icon: '👀', kind: 'warn', key: 'coach.spendUp', v: { pct: Math.round(diff) } });
    else if (diff <= -10) out.push({ icon: '🙌', kind: 'good', key: 'coach.spendDown', v: { pct: Math.abs(Math.round(diff)) } });
  }
  const wk = isoWeekKey(todayStr());
  const weekTxs = state.transactions.filter((t) => isoWeekKey(t.date) === wk);
  if (!weekTxs.length) out.push({ icon: '⏰', kind: 'info', key: 'coach.noWeekTx' });
  const streak = computeStreak();
  if (streak >= 3) out.push({ icon: '🔥', kind: 'good', key: 'coach.goodStreak', v: { n: streak } });
  const napBy = {}, rutBy = {};
  let napTotal = 0, rutTotal = 0;
  for (const tx of state.transactions) {
    if (tx.type === 'nap') {
      const k = tx.source || t('catOther');
      napBy[k] = (napBy[k] || 0) + tx.amount;
      napTotal += tx.amount;
    } else {
      const k = tx.purpose || t('catOther');
      rutBy[k] = (rutBy[k] || 0) + tx.amount;
      rutTotal += tx.amount;
    }
  }
  if (napTotal > 0) {
    const top = Object.keys(napBy).sort((a, b) => napBy[b] - napBy[a])[0];
    out.push({ icon: '💰', kind: 'info', key: 'coach.topSource', v: { name: top, pct: Math.round(napBy[top] / napTotal * 100) } });
  }
  if (rutTotal > 0) {
    const top = Object.keys(rutBy).sort((a, b) => rutBy[b] - rutBy[a])[0];
    out.push({ icon: '💸', kind: 'info', key: 'coach.topPurpose', v: { name: top, pct: Math.round(rutBy[top] / rutTotal * 100) } });
  }
  const monthlyRut = {};
  for (const tx of state.transactions) {
    if (tx.type !== 'rut') continue;
    const m = monthKeyOf(tx.date);
    monthlyRut[m] = (monthlyRut[m] || 0) + tx.amount;
  }
  const mKeys = Object.keys(monthlyRut).sort();
  if (mKeys.length >= 2) {
    const history = mKeys.slice(0, -1);
    const avgPrev = history.reduce((a, m) => a + monthlyRut[m], 0) / history.length;
    const lastM = mKeys[mKeys.length - 1];
    if (avgPrev > 0 && monthlyRut[lastM] > avgPrev * 2) {
      out.push({ icon: '⚠️', kind: 'warn', key: 'coach.unusual', v: { amount: fmtVND(monthlyRut[lastM]) } });
    }
  }
  const s = computeStats();
  const goals = state.settings.goals || [];
  const active = goals.filter((g) => s.total < g.target);
  if (active.length && s.avgWeek > 0) {
    const g = active[0];
    const remaining = g.target - s.total;
    const wNow = Math.ceil(remaining / s.avgWeek);
    const boosted = s.avgWeek + 50000;
    const wNew = Math.ceil(remaining / boosted);
    if (wNow - wNew >= 1) {
      out.push({ icon: '🚀', kind: 'tip', key: 'coach.goalBoost', v: { name: g.name, w: wNow - wNew } });
    }
  }
  const weekDays = new Set(weekTxs.map((t) => t.date));
  if (streak < 3) out.push({ icon: '🎯', kind: 'tip', key: 'coach.challengeStreak' });
  else if (weekDays.size < 3) out.push({ icon: '🎯', kind: 'tip', key: 'coach.challengeWeek' });
  else out.push({ icon: '🏆', kind: 'tip', key: 'coach.challengeNext', v: { n: streak < 7 ? 7 : (streak < 14 ? 14 : 30) } });
  return out;
}

function renderCoach() {
  const el = $id('coach-list');
  if (!el) return;
  const items = computeCoachInsights();
  el.innerHTML = items.map((it) => `
    <div class="coach-item coach-${it.kind}">
      <span class="coach-ico">${it.icon}</span>
      <span>${escHtml(t(it.key, it.v || {}))}</span>
    </div>
  `).join('');
}

/* ================= FUTURE SIMULATOR ================= */

const FS_KEY = 'tk_scenarios';

function fsReadScenarios() {
  try { return JSON.parse(localStorage.getItem(FS_KEY) || '[]'); } catch (e) { return []; }
}

function fsSaveScenarios(list) {
  try { localStorage.setItem(FS_KEY, JSON.stringify(list.slice(0, 5))); } catch (e) {}
}

function fsSimulate(amount, freq, periods, withdraw, withdrawAfter) {
  let total = computeStats().total;
  const points = [];
  const step = freq === 'month' ? 1 : 7;
  let d = new Date();
  for (let i = 1; i <= periods; i++) {
    d = new Date(d.getFullYear(), d.getMonth() + (freq === 'month' ? 1 : 0), d.getDate() + step);
    total += amount;
    if (withdrawAfter > 0 && i === withdrawAfter) total -= withdraw;
    points.push({ i: i, total: total });
  }
  return { points: points, final: total, end: d };
}

function renderSim() {
  const amount = parseInt($id('fs-amount').value, 10) || 0;
  const freq = $id('fs-freq').dataset.value || 'week';
  const periods = parseInt($id('fs-periods').value, 10) || 0;
  const withdraw = parseInt($id('fs-withdraw').value, 10) || 0;
  const withdrawAfter = parseInt($id('fs-withdraw-after').value, 10) || 0;
  const out = $id('fs-result');
  const goalId = ($id('fs-goal').dataset.value || '');
  const goal = (state.settings.goals || []).find((g) => g.id === goalId) || null;
  if (amount < 1000 || periods < 1) {
    out.innerHTML = '<div class="empty-note">' + escHtml(t('fs.needInput')) + '</div>';
    $id('fs-chart-wrap').classList.add('hidden');
    return;
  }
  const res = fsSimulate(amount, freq, periods, withdraw, withdrawAfter);
  let goalLine = '';
  if (goal) {
    const hit = res.points.find((p) => p.total >= goal.target);
    if (hit) goalLine = '<div class="fs-goal-line good">🎯 ' + escHtml(t('fs.goalHit', { name: goal.name, i: hit.i })) + '</div>';
    else goalLine = '<div class="fs-goal-line warn">🎯 ' + escHtml(t('fs.goalMiss', { name: goal.name, n: periods })) + '</div>';
  }
  const freqLabel = freq === 'month' ? t('fs.perMonth') : t('fs.perWeek');
  out.innerHTML = goalLine + `<div class="fs-final">${escHtml(t('fs.final', { n: periods, freq: freqLabel, total: fmtVND(res.final) }))}</div>`
    + (withdraw > 0 ? `<div class="fs-withdraw-note">${escHtml(t('fs.withdrawNote', { amount: fmtVND(withdraw), at: withdrawAfter }))}</div>` : '')
    + `<div class="fs-assume">${escHtml(t('fs.assumption'))}</div>`;
  const wrap = $id('fs-chart-wrap');
  wrap.classList.remove('hidden');
  const entries = res.points.map((p) => ({ label: String(p.i), value: p.total }));
  buildSimChart(entries);
}

let chartSim = null;

function buildSimChart(entries) {
  if (typeof Chart === 'undefined') return;
  const el = $id('chart-sim');
  if (!el) return;
  if (chartSim) {
    chartSim.data.labels = entries.map((e) => e.label);
    chartSim.data.datasets[0].data = entries.map((e) => e.value);
    chartSim.update();
    return;
  }
  chartSim = new Chart(el, {
    type: 'line',
    data: {
      labels: entries.map((e) => e.label),
      datasets: [{
        data: entries.map((e) => e.value),
        borderColor: cssVar('--green', '#16a34a'),
        backgroundColor: hexToRgba(cssVar('--green', '#16a34a'), 0.12),
        fill: true,
        tension: 0.25,
        pointRadius: 2,
        borderWidth: 2
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 300 },
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (ctx) => ' ' + fmtVND(ctx.raw) } }
      },
      scales: {
        x: { grid: { display: false }, ticks: { font: { size: chartFontSize() }, color: isDarkTheme() ? '#93a5b8' : '#4b5563' } },
        y: { beginAtZero: true, grace: '8%', ticks: { callback: (v) => fmtCompact(v), font: { size: chartFontSize() }, color: isDarkTheme() ? '#93a5b8' : '#4b5563' } }
      }
    }
  });
}

function fsSaveScenario() {
  const amount = parseInt($id('fs-amount').value, 10) || 0;
  const freq = $id('fs-freq').dataset.value || 'week';
  const periods = parseInt($id('fs-periods').value, 10) || 0;
  if (amount < 1000 || periods < 1) return;
  const withdraw = parseInt($id('fs-withdraw').value, 10) || 0;
  const withdrawAfter = parseInt($id('fs-withdraw-after').value, 10) || 0;
  const res = fsSimulate(amount, freq, periods, withdraw, withdrawAfter);
  const list = fsReadScenarios();
  list.unshift({ amount: amount, freq: freq, periods: periods, withdraw: withdraw, withdrawAfter: withdrawAfter, final: res.final, at: new Date().toISOString() });
  fsSaveScenarios(list);
  renderFsScenarios();
  toast(t('fs.saved'));
}

function renderFsScenarios() {
  const el = $id('fs-scenarios');
  if (!el) return;
  const list = fsReadScenarios();
  if (!list.length) { el.innerHTML = ''; return; }
  el.innerHTML = '<div class="fs-sc-title">' + escHtml(t('fs.scenarios')) + '</div>' + list.map((sc, idx) => {
    const freqLabel = sc.freq === 'month' ? t('fs.perMonth') : t('fs.perWeek');
    return `<div class="fs-sc-row"><span>${fmtVND(sc.amount)}/${freqLabel} × ${sc.periods} → <b>${fmtVND(sc.final)}</b></span><button type="button" class="btn-sm del" data-fs-del="${idx}">🗑️</button></div>`;
  }).join('');
}

/* ================= MONEY WRAPPED ================= */

let wrRange = 'month';
let wrPage = 1;

function wrScope() {
  const now = new Date();
  if (wrRange === 'year') return { key: String(now.getFullYear()), label: String(now.getFullYear()) };
  return { key: now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0'), label: t('wr.monthLabel', { m: now.getMonth() + 1, y: now.getFullYear() }) };
}

function computeWrapped() {
  const scope = wrScope();
  const txs = state.transactions.filter((tx) => (tx.date || '').startsWith(scope.key));
  let nap = 0, rut = 0;
  const days = new Set();
  const byMonth = {}, byWeek = {};
  let bestNap = null;
  for (const tx of txs) {
    if (tx.type === 'nap') {
      nap += tx.amount;
      if (!bestNap || tx.amount > bestNap.amount) bestNap = tx;
    } else rut += tx.amount;
    days.add(tx.date);
    const m = monthKeyOf(tx.date);
    if (!byMonth[m]) byMonth[m] = { nap: 0, rut: 0 };
    if (tx.type === 'nap') byMonth[m].nap += tx.amount; else byMonth[m].rut += tx.amount;
    const w = isoWeekKey(tx.date);
    if (!byWeek[w]) byWeek[w] = { nap: 0, rut: 0 };
    if (tx.type === 'nap') byWeek[w].nap += tx.amount; else byWeek[w].rut += tx.amount;
  }
  let best = null, bestKind = '';
  if (wrRange === 'year' && Object.keys(byMonth).length) {
    const k = Object.keys(byMonth).sort((a, b) => (byMonth[b].nap - byMonth[b].rut) - (byMonth[a].nap - byMonth[a].rut))[0];
    best = { label: t('wr.monthLabel', { m: parseInt(k.slice(5), 10), y: k.slice(0, 4) }), net: byMonth[k].nap - byMonth[k].rut };
    bestKind = 'month';
  } else if (Object.keys(byWeek).length) {
    const k = Object.keys(byWeek).sort((a, b) => (byWeek[b].nap - byWeek[b].rut) - (byWeek[a].nap - byWeek[a].rut))[0];
    best = { label: t('wr.weekLabel', { date: fmtDateVN(k) }), net: byWeek[k].nap - byWeek[k].rut };
    bestKind = 'week';
  }
  const s = computeStats();
  const info = levelInfoFromXp(computeXp());
  const badges = computeBadges();
  const goals = state.settings.goals || [];
  const doneGoals = goals.filter((g) => s.total >= g.target);
  return {
    scope: scope, nap: nap, rut: rut, net: nap - rut, days: days.size,
    best: best, bestKind: bestKind, bestNap: bestNap,
    level: info.level, tier: levelTier(info.level), xp: computeXp(),
    badgeCount: badges.filter((b) => b.done).length, badges: badges.filter((b) => b.done),
    goalsDone: doneGoals, goalsActive: goals.length - doneGoals.length,
    total: s.total
  };
}

function wrPages() {
  const w = computeWrapped();
  const hide = (amountStr) => amountStr;
  return [
    { ico: '', title: 'wr.p1.title', body: `<div class="wr-big">${escHtml(w.scope.label)}</div><div class="wr-pig">${pigSVG({ expr: 'happy', crown: w.level >= 10 })}</div><div class="wr-sub">${escHtml(t('wr.p1.sub', { total: hide(fmtVND(w.total)) }))}</div>` },
    { ico: '🏅', title: 'wr.p2.title', body: `<div class="wr-stats"><div class="wr-stat"><b>Lv ${w.level}</b><small>${escHtml(t(w.tier))}</small></div><div class="wr-stat"><b>${w.xp} XP</b><small>${escHtml(t('wr.xp'))}</small></div><div class="wr-stat"><b>${w.badgeCount}</b><small>${escHtml(t('wr.badges'))}</small></div></div><div class="wr-badge-row">${w.badges.map((b) => b.icon).join(' ') || '—'}</div>` },
    { ico: '🔢', title: 'wr.p3.title', body: `<div class="wr-stats"><div class="wr-stat"><b>${hide(fmtVND(w.nap))}</b><small>${escHtml(t('wr.nap'))}</small></div><div class="wr-stat"><b>${hide(fmtVND(w.rut))}</b><small>${escHtml(t('wr.rut'))}</small></div><div class="wr-stat"><b>${w.days}</b><small>${escHtml(t('wr.days'))}</small></div></div>${w.best ? `<div class="wr-best">⭐ ${escHtml(t('wr.best', { label: w.best.label, net: hide(fmtVND(w.best.net)) }))}</div>` : ''}` },
    { ico: '🎯', title: 'wr.p4.title', body: (w.goalsDone.length ? `<div class="wr-goal-done">${w.goalsDone.map((g) => '🏆 ' + escHtml(g.name)).join('<br>')}</div>` : `<div class="wr-empty">${escHtml(t('wr.noGoalDone'))}</div>`) + `<div class="wr-sub">${escHtml(t('wr.goalProgress', { done: w.goalsDone.length, active: w.goalsActive }))}</div>` },
    { ico: '✨', title: 'wr.p5.title', body: (w.bestNap ? `<div class="wr-moment">💰 ${escHtml(t('wr.bigNap', { amount: hide(fmtVND(w.bestNap.amount)), date: fmtDateVN(w.bestNap.date), src: w.bestNap.source || '' }))}</div>` : `<div class="wr-empty">${escHtml(t('wr.noTx'))}</div>`) + `<div class="wr-sub">${escHtml(t('wr.proud', { days: w.days }))}</div>` },
    { ico: '💚', title: 'wr.p6.title', body: `<div class="wr-pig">${pigSVG({ expr: 'happy', crown: true })}</div><div class="wr-sub">${escHtml(t('wr.p6.sub'))}</div><div class="wr-thanks">${escHtml(t('wr.p6.thanks', { owner: state.settings.owner.split(' ').slice(-2).join(' ') }))}</div>` }
  ];
}

function renderWrapped() {
  const pages = wrPages();
  const total = pages.length;
  if (wrPage > total) wrPage = 1;
  const p = pages[wrPage - 1];
  $id('wr-dots').innerHTML = pages.map((_, i) => '<span class="ob-dot' + (i + 1 <= wrPage ? ' on' : '') + '"></span>').join('');
  $id('wr-stage').innerHTML = `<div class="wr-page"><div class="wr-ico">${p.ico}</div><h2>${escHtml(t(p.title))}</h2>${p.body}</div>`;
  $id('wr-prev').classList.toggle('hidden', wrPage <= 1);
  $id('wr-next').textContent = wrPage >= total ? t('wr.done') : t('ob.next');
  renderWrappedShare();
}

function renderWrappedShare() {
  const el = $id('wr-share-privacy');
  el.innerHTML = [
    { v: 'full', k: 'wr.privFull' },
    { v: 'hide', k: 'wr.privHide' },
    { v: 'badges', k: 'wr.privBadges' }
  ].map((o) => `<button type="button" data-v="${o.v}" class="${wrPrivacy === o.v ? 'on' : ''}">${escHtml(t(o.k))}</button>`).join('');
}

let wrPrivacy = 'full';

function wrPrivacyMask(text) {
  if (wrPrivacy !== 'hide') return text;
  return text.replace(/[0-9][0-9.,]* ₫/g, '•••');
}

function wrShareCanvas() {
  const pages = wrPages();
  const p = pages[wrPage - 1];
  const cv = document.createElement('canvas');
  cv.width = 720;
  cv.height = 1000;
  const ctx = cv.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 720, 1000);
  grad.addColorStop(0, '#14532d');
  grad.addColorStop(0.55, '#16a34a');
  grad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 720, 1000);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px "Be Vietnam Pro", sans-serif';
  ctx.fillText('💰 App Tiet Kiem', 360, 90);
  ctx.font = 'bold 52px "Be Vietnam Pro", sans-serif';
  const title = wrPrivacy === 'badges' ? t('wr.privBadgesTitle') : t(p.title);
  ctx.fillText(title, 360, 190);
  let lines = [];
  if (wrPrivacy === 'badges') {
    const w = computeWrapped();
    lines = ['Lv ' + w.level + ' · ' + t(w.tier), '', 'Badges: ' + w.badges.map((b) => b.icon).join(' ')];
  } else {
    const tmp = document.createElement('div');
    tmp.innerHTML = p.body;
    const text = (tmp.textContent || '').replace(/\s+/g, ' ').trim();
    lines = wrPrivacyMask(text).match(/.{1,34}(\s|$)/g) || [text];
    lines = lines.slice(0, 12).map((x) => x.trim());
  }
  ctx.font = '26px "Be Vietnam Pro", sans-serif';
  lines.forEach((ln, i) => ctx.fillText(ln, 360, 300 + i * 44));
  ctx.font = '20px "Be Vietnam Pro", sans-serif';
  ctx.globalAlpha = 0.85;
  ctx.fillText(t('wr.shareFooter', { v: APP_VERSION }), 360, 950);
  ctx.globalAlpha = 1;
  return cv;
}

async function wrShare() {
  try {
    const cv = wrShareCanvas();
    const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
    const file = new File([blob], 'wrapped.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], title: 'Money Wrapped' });
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'money-wrapped_' + todayStr() + '.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    toast(t('wr.savedImg'));
  } catch (e) {
    toast(t('toast.error', { msg: e.message }));
  }
}

function openWrapped() {
  wrPage = 1;
  renderWrapped();
  $id('modal-wrapped').classList.remove('hidden');
}

function renderSimSection() {
  if ($id('fs-freq') && !$id('fs-freq').dataset.value) setCombo('fs-freq', 'week', t('fs.perWeek'));
  renderFsScenarios();
}
