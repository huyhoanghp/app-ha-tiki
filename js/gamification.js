/* ============================================================
   App Tiet Kiem - gamification.js (GĐ 2 - Saving Game)
   XP tinh THUAN tu data (idempotent): sua/xoa/khoi phuc/sync
   khong bao gio cong XP trung. XP_RULE_VERSION de phien ban hoa
   quy tac. Khong luu ledger - XP la ham cua du lieu.
   ============================================================ */
'use strict';

const XP_RULE_VERSION = 1;
const MAX_LEVEL = 50;

/* XP can de len cap k -> k+1 */
function xpNeedForLevel(level) {
  return 100 + (Math.max(1, level) - 1) * 50;
}

function levelInfoFromXp(xp) {
  let level = 1;
  let remain = Math.max(0, xp);
  while (level < MAX_LEVEL && remain >= xpNeedForLevel(level)) {
    remain -= xpNeedForLevel(level);
    level++;
  }
  return { level: level, inLevel: remain, need: level >= MAX_LEVEL ? 0 : xpNeedForLevel(level) };
}

function levelTier(level) {
  if (level >= 50) return 'sg.tier50';
  if (level >= 30) return 'sg.tier30';
  if (level >= 20) return 'sg.tier20';
  if (level >= 10) return 'sg.tier10';
  if (level >= 5) return 'sg.tier5';
  return 'sg.tier1';
}

const STREAK_MILESTONES = [3, 7, 14, 30];
const STREAK_XP = { 3: 20, 7: 50, 14: 100, 30: 200 };
const GOAL_MILESTONES = [25, 50, 75];
const GOAL_MILESTONE_XP = 30;
const GOAL_DONE_XP = 100;

function isoWeekKey(dateStr) {
  const d = weekStartOf(dateStr);
  return dateToStr(d);
}

/* Danh sach XP events tinh tu du lieu hien tai. Tra ve {key: xp} */
function computeXpEvents() {
  const ev = {};
  const add = (key, xp) => { ev[key] = (ev[key] || 0) + xp; };
  const dayTxs = {}, dayNaps = {}, weekDays = {};
  for (const tx of state.transactions) {
    const d = tx.date || '';
    if (!d) continue;
    dayTxs[d] = (dayTxs[d] || 0) + 1;
    if (tx.type === 'nap') dayNaps[d] = (dayNaps[d] || 0) + 1;
    const wk = isoWeekKey(d);
    if (!weekDays[wk]) weekDays[wk] = new Set();
    weekDays[wk].add(d);
  }
  for (const d of Object.keys(dayTxs)) add('d:' + d, 10);
  for (const d of Object.keys(dayNaps)) add('n:' + d, 15);
  for (const wk of Object.keys(weekDays)) {
    if (weekDays[wk].size >= 3) add('w:' + wk, 20);
  }
  const streak = computeStreak();
  for (const m of STREAK_MILESTONES) {
    if (streak >= m) add('s:' + m, STREAK_XP[m]);
  }
  const s = computeStats();
  const goals = state.settings.goals || [];
  for (const g of goals) {
    const pct = s.total >= g.target ? 100 : Math.floor((s.total / g.target) * 100);
    for (const m of GOAL_MILESTONES) {
      if (pct >= m) add('gm:' + g.id + ':' + m, GOAL_MILESTONE_XP);
    }
    if (s.total >= g.target) add('gd:' + g.id, GOAL_DONE_XP);
  }
  const lb = state.settings.lastBackup || '';
  if (lb) add('bk:' + lb.slice(0, 7), 10);
  return ev;
}

let _xpCache = null;

function computeXp() {
  if (_xpCache && _xpCache.ver === dataVer()) return _xpCache.xp;
  const ev = computeXpEvents();
  let total = 0;
  for (const k of Object.keys(ev)) total += ev[k];
  _xpCache = { ver: dataVer(), xp: total };
  return total;
}

/* ================= BADGES ================= */

const BADGE_DEFS = [
  { key: 'first_tx', icon: '💼', tier: 'badge.firstTx' },
  { key: 'streak3', icon: '🔥', tier: 'badge.streak3' },
  { key: 'streak7', icon: '⚡', tier: 'badge.streak7' },
  { key: 'streak14', icon: '🌋', tier: 'badge.streak14' },
  { key: 'streak30', icon: '☄️', tier: 'badge.streak30' },
  { key: 'goal_first', icon: '🎯', tier: 'badge.goalFirst' },
  { key: 'goal_done', icon: '🏆', tier: 'badge.goalDone' },
  { key: 'week3', icon: '📅', tier: 'badge.week3' },
  { key: 'tot_100k', icon: '💵', tier: 'badge.tot100k' },
  { key: 'tot_1m', icon: '💰', tier: 'badge.tot1m' },
  { key: 'tot_5m', icon: '🪙', tier: 'badge.tot5m' },
  { key: 'tot_10m', icon: '💎', tier: 'badge.tot10m' },
  { key: 'qty_50', icon: '🧾', tier: 'badge.qty50' },
  { key: 'backup', icon: '💾', tier: 'badge.backup' }
];

let _badgeCache = null;

function computeBadges() {
  if (_badgeCache && _badgeCache.ver === dataVer()) return _badgeCache.list;
  const list = computeBadgesInner();
  _badgeCache = { ver: dataVer(), list: list };
  return list;
}

function computeBadgesInner() {
  const s = computeStats();
  const streak = computeStreak();
  const goals = state.settings.goals || [];
  const doneGoals = goals.filter((g) => s.total >= g.target);
  const weekDays = {};
  for (const tx of state.transactions) {
    const wk = isoWeekKey(tx.date || '');
    if (!weekDays[wk]) weekDays[wk] = new Set();
    weekDays[wk].add(tx.date);
  }
  const anyWeek3 = Object.keys(weekDays).some((w) => weekDays[w].size >= 3);
  const reached = {};
  reached.first_tx = state.transactions.length >= 1;
  reached.streak3 = streak >= 3;
  reached.streak7 = streak >= 7;
  reached.streak14 = streak >= 14;
  reached.streak30 = streak >= 30;
  reached.goal_first = goals.length >= 1;
  reached.goal_done = doneGoals.length >= 1;
  reached.week3 = anyWeek3;
  reached.tot_100k = s.total >= 100000;
  reached.tot_1m = s.total >= 1000000;
  reached.tot_5m = s.total >= 5000000;
  reached.tot_10m = s.total >= 10000000;
  reached.qty_50 = s.totalQty >= 50;
  reached.backup = !!state.settings.lastBackup;
  return BADGE_DEFS.map((b) => Object.assign({ done: !!reached[b.key] }, b));
}

/* ================= PIG SVG ================= */

function pigExpression() {
  const wk = isoWeekKey(todayStr());
  const net = sumPeriod('week', wk).net;
  if (net > 0) return 'happy';
  if (net < 0) return 'sad';
  return 'neutral';
}

function pigSVG(opts) {
  const o = opts || {};
  const expr = o.expr || 'happy';
  const crown = !!o.crown;
  const body = 'var(--green)';
  const bodyDark = 'var(--green-dark)';
  const eyeL = expr === 'happy'
    ? '<path d="M45 47 q4 -5 8 0" stroke="#263238" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
    : expr === 'sad'
      ? '<path d="M45 45 q4 5 8 0" stroke="#263238" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
      : '<circle cx="49" cy="46" r="2.4" fill="#263238"/>';
  const eyeR = expr === 'happy'
    ? '<path d="M67 47 q4 -5 8 0" stroke="#263238" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
    : expr === 'sad'
      ? '<path d="M67 45 q4 5 8 0" stroke="#263238" stroke-width="2.6" fill="none" stroke-linecap="round"/>'
      : '<circle cx="71" cy="46" r="2.4" fill="#263238"/>';
  const mouth = expr === 'happy'
    ? '<path d="M54 60 q6 5 12 0" stroke="#263238" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
    : expr === 'sad'
      ? '<path d="M54 62 q6 -4 12 0" stroke="#263238" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
      : '<path d="M55 61 q5 2 10 0" stroke="#263238" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
  const tear = expr === 'sad' ? '<ellipse cx="44" cy="55" rx="2" ry="3" fill="#4fc3f7"/>' : '';
  return `<svg viewBox="0 0 120 100" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Heo đất tiết kiệm">
    <g class="pig-bob">
      <ellipse cx="60" cy="94" rx="34" ry="5" fill="rgba(0,0,0,.12)"/>
      <rect x="34" y="74" width="11" height="14" rx="5" fill="${bodyDark}"/>
      <rect x="75" y="74" width="11" height="14" rx="5" fill="${bodyDark}"/>
      <path d="M92 42 q8 -8 12 -4 q-3 6 -8 9 z" fill="${bodyDark}"/>
      <ellipse cx="60" cy="52" rx="40" ry="32" fill="${body}"/>
      <path d="M38 26 q6 -12 16 -8 q-4 8 -10 11 z" fill="${bodyDark}"/>
      <path d="M30 40 q-10 -2 -12 4 q6 4 12 2 z" fill="${bodyDark}"/>
      <rect x="46" y="16" width="28" height="9" rx="4.5" fill="#3e2c1c"/>
      <ellipse cx="60" cy="20" rx="14" ry="4" fill="#5d4037" opacity="0.35"/>
      ${eyeL}${eyeR}
      <ellipse cx="60" cy="57" rx="11" ry="8.5" fill="${bodyDark}"/>
      <circle cx="56.5" cy="57" r="1.8" fill="#263238"/>
      <circle cx="63.5" cy="57" r="1.8" fill="#263238"/>
      ${mouth}
      <ellipse cx="38" cy="56" rx="4.5" ry="3.2" fill="#f8a5c2" opacity="0.75"/>
      <ellipse cx="82" cy="56" rx="4.5" ry="3.2" fill="#f8a5c2" opacity="0.75"/>
      ${tear}
      ${crown ? '<path d="M44 14 l6 -9 l6 6 l6 -9 l6 9 l6 -6 l4 9 z" fill="#fbbf24" stroke="#b45309" stroke-width="1.5"/>' : ''}
    </g>
  </svg>`;
}

function renderPigInto(el, expr, crown) {
  if (!el) return;
  el.innerHTML = pigSVG({ expr: expr, crown: crown });
}

/* ================= RENDER SAVING GAME PANEL ================= */

function renderSavingGame() {
  const card = $id('sg-card');
  if (!card) return;
  if (!state.dataLoaded) { card.classList.add('hidden'); return; }
  card.classList.remove('hidden');
  const xp = computeXp();
  const info = levelInfoFromXp(xp);
  const pct = info.need ? Math.min(100, (info.inLevel / info.need) * 100) : 100;
  $id('sg-level').textContent = 'Lv ' + info.level;
  $id('sg-title').textContent = t(levelTier(info.level));
  $id('sg-xpfill').style.width = pct.toFixed(1) + '%';
  $id('sg-xptext').textContent = info.level >= MAX_LEVEL
    ? t('sg.maxLevel', { xp: xp })
    : t('sg.xpToNext', { cur: info.inLevel, need: info.need, xp: xp });
  $id('sg-streak').textContent = '🔥 ' + t('sg.streak', { n: computeStreak() });
  renderPigInto($id('sg-pig'), pigExpression(), info.level >= 10);
  const badges = computeBadges();
  $id('sg-badges').innerHTML = badges.map((b) =>
    `<span class="sg-badge ${b.done ? 'on' : ''}" title="${escHtml(t(b.tier))}">${b.icon}</span>`
  ).join('');
}
