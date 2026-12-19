'use strict';

function periodLabel(type, key) {
  if (type === 'week') {
    return fmtDateVN(key).slice(0, 5);
  }
  if (type === 'month') {
    const [y, m] = key.split('-');
    return m + '/' + y;
  }
  return key;
}

function reportPeriodCards() {
  const s = computeStats();
  const thisWeek = sumPeriod('week', dateToStr(weekStartOf(todayStr())));
  const thisMonth = sumPeriod('month', todayStr().slice(0, 7));
  const thisYear = sumPeriod('year', todayStr().slice(0, 4));
  const items = [
    { icon: '📅', title: t('card.week'), data: thisWeek, cls: '' },
    { icon: '🗓️', title: t('card.month'), data: thisMonth, cls: 'gold' },
    { icon: '📈', title: t('card.year'), data: thisYear, cls: 'red' }
  ];
  return items.map((it) => `
    <div class="stat-card ${it.cls}">
      <div class="stat-icon">${it.icon} <b>${escHtml(it.title)}</b></div>
      <div class="stat-value">${fmtVND(it.data.net)}</div>
      <div class="stat-label">${escHtml(t('rep.cardMeta', { nap: fmtCompact(it.data.nap), rut: fmtCompact(it.data.rut), count: it.data.count }))}</div>
    </div>
  `).join('');
}

function reportTable(type) {
  const map = groupBy(type);
  const keys = sortedKeys(map, true);
  let html = '<thead><tr><th>' + escHtml(t('th.period')) + '</th><th class="num">' + escHtml(t('th.count')) + '</th>'
    + '<th class="num">' + escHtml(t('th.deposit')) + '</th><th class="num">' + escHtml(t('th.withdraw')) + '</th>'
    + '<th class="num">' + escHtml(t('th.net')) + '</th></tr></thead><tbody>';
  if (!keys.length) {
    html += '<tr><td colspan="5" class="empty-note">' + escHtml(t('rep.noData')) + '</td></tr>';
  }
  let tNap = 0, tRut = 0, tCount = 0;
  for (const k of keys) {
    const g = map[k];
    tNap += g.nap; tRut += g.rut; tCount += g.count;
    const net = g.nap - g.rut;
    html += `<tr><td><b>${periodLabel(type, k)}</b></td>
      <td class="num">${g.count}</td>
      <td class="num tx-plus">${fmtVND(g.nap)}</td>
      <td class="num tx-minus">${fmtVND(g.rut)}</td>
      <td class="num ${net >= 0 ? 'tx-plus' : 'tx-minus'}"><b>${fmtVND(net)}</b></td></tr>`;
  }
  html += `</tbody><tfoot><tr>
    <th>${escHtml(t('th.total'))}</th><th class="num">${tCount}</th>
    <th class="num">${fmtVND(tNap)}</th><th class="num">${fmtVND(tRut)}</th>
    <th class="num">${fmtVND(tNap - tRut)}</th></tr></tfoot>`;
  return html;
}

function renderReport() {
  $id('report-period-cards').innerHTML = reportPeriodCards();
  $id('table-week').innerHTML = reportTable('week');
  $id('table-month').innerHTML = reportTable('month');
  $id('table-year').innerHTML = reportTable('year');
  renderAnalysis();
  if ($id('tab-phantich').classList.contains('active') && typeof renderReportCharts === 'function') renderReportCharts();
}

function analysisTop(map, total) {
  const items = Object.keys(map).map((k) => ({ name: k, amount: map[k] }))
    .sort((a, b) => b.amount - a.amount);
  if (!items.length) return '<div class="empty-note">' + escHtml(t('rep.noData')) + '</div>';
  return items.slice(0, 5).map((it) => {
    const pct = total ? Math.round((it.amount / total) * 100) : 0;
    return '<div class="ana-row"><span class="ana-name">' + escHtml(it.name) + '</span>'
      + '<span class="ana-val">' + fmtVND(it.amount) + ' · ' + pct + '%</span></div>';
  }).join('');
}

function renderAnalysis() {
  const napBy = {}, rutBy = {};
  for (const tx of state.transactions) {
    if (tx.type === 'nap') {
      const k = tx.source || t('catOther');
      napBy[k] = (napBy[k] || 0) + tx.amount;
    } else {
      const k = tx.purpose || t('catOther');
      rutBy[k] = (rutBy[k] || 0) + tx.amount;
    }
  }
  const napTotal = Object.values(napBy).reduce((a, b) => a + b, 0);
  const rutTotal = Object.values(rutBy).reduce((a, b) => a + b, 0);
  const srcTop = $id('ana-src-top');
  const purTop = $id('ana-pur-top');
  if (srcTop) srcTop.innerHTML = analysisTop(napBy, napTotal);
  if (purTop) purTop.innerHTML = analysisTop(rutBy, rutTotal);
  if (typeof buildDoughnut === 'function' && $id('tab-phantich').classList.contains('active')) {
    buildDoughnut('chart-src', Object.keys(napBy), Object.values(napBy));
    buildDoughnut('chart-pur', Object.keys(rutBy), Object.values(rutBy));
  }
}

function fillPrintMeta() {
  const s = computeStats();
  const now = new Date();
  const gen = now.toLocaleDateString(numLocale()) + ' ' + now.toLocaleTimeString(numLocale(), { hour: '2-digit', minute: '2-digit' });
  $id('print-meta').innerHTML =
    '<div>' + escHtml(t('rep.owner')) + '<b>' + escHtml(state.settings.owner) + '</b></div>' +
    '<div>' + escHtml(t('rep.genDate')) + gen + '</div>' +
    '<div>' + escHtml(t('rep.total', { total: fmtVND(s.total), n: s.totalQty })) + '</div>';
}

function buildReportText() {
  const s = computeStats();
  const now = new Date();
  const gen = now.toLocaleDateString(numLocale()) + ' ' + now.toLocaleTimeString(numLocale(), { hour: '2-digit', minute: '2-digit' });
  const thisWeek = sumPeriod('week', dateToStr(weekStartOf(todayStr())));
  const thisMonth = sumPeriod('month', todayStr().slice(0, 7));
  const recent = state.transactions.slice(0, 5).map((tx) => {
    const sign = tx.type === 'nap' ? '+' : '-';
    const cat = tx.type === 'nap' ? tx.source : tx.purpose;
    return `[${fmtDateVN(tx.date)}] ${sign}${fmtVND(tx.amount)} (${fmtDenom(tx.denom)} x${tx.qty}) - ${cat || ''}`;
  });
  return [
    t('rep.title'),
    t('rep.owner') + state.settings.owner,
    t('rep.genDate') + gen,
    '------------------------------',
    t('rep.total', { total: fmtVND(s.total), n: s.totalQty }),
    t('rep.days', { n: s.activeDays }),
    t('rep.avgW', { v: fmtVND(s.avgWeek) }),
    t('rep.avgM', { v: fmtVND(s.avgMonth) }),
    t('rep.avgY', { v: fmtVND(s.avgYear) }),
    t('rep.curWeek', { w: s.weekInCycle, c: s.cycleWeeks }),
    '------------------------------',
    t('rep.thisWeekRow', { nap: fmtVND(thisWeek.nap), rut: fmtVND(thisWeek.rut), net: fmtVND(thisWeek.net) }),
    t('rep.thisMonthRow', { nap: fmtVND(thisMonth.nap), rut: fmtVND(thisMonth.rut), net: fmtVND(thisMonth.net) }),
    '------------------------------',
    t('rep.recent'),
    ...recent,
    '------------------------------',
    t('rep.sentFrom')
  ].join('\n');
}

function sendEmailReport() {
  const to = (state.user && state.user.email) || ALLOWED_EMAIL;
  const subject = t('rep.subject', { owner: state.settings.owner });
  const body = buildReportText();
  const url = 'mailto:' + encodeURIComponent(to)
    + '?subject=' + encodeURIComponent(subject)
    + '&body=' + encodeURIComponent(body);
  window.location.href = url;
  toast(t('toast.emailOpening'));
}

async function copyReport() {
  const text = buildReportText();
  try {
    await navigator.clipboard.writeText(text);
    toast(t('toast.copied'));
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    toast(t('toast.copied2'));
  }
}

function exportCSV() {
  const rows = [[t('th.date'), t('th.type'), t('th.denom'), t('th.qty'), t('th.amount'), t('th.source'), t('th.note')]];
  const sorted = state.transactions.slice().sort((a, b) => (a.date || '').localeCompare(b.date || ''));
  for (const tx of sorted) {
    rows.push([
      tx.date,
      tx.type === 'nap' ? t('tag.nap') : t('tag.rut'),
      tx.denom,
      tx.qty,
      tx.amount,
      tx.type === 'nap' ? (tx.source || '') : (tx.purpose || ''),
      tx.note || ''
    ]);
  }
  const csv = '\uFEFF' + rows.map((r) => r.map((c) => '"' + String(c).replace(/"/g, '""') + '"').join(';')).join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'tietkiem_' + todayStr() + '.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  toast(t('toast.csv'));
}

/* ================= XLSX ================= */

let exceljsLoading = null;

function loadExcelJS() {
  if (window.ExcelJS) return Promise.resolve();
  if (exceljsLoading) return exceljsLoading;
  exceljsLoading = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';
    s.onload = () => resolve();
    s.onerror = () => {
      exceljsLoading = null;
      reject(new Error(t('xlsx.errLib')));
    };
    document.head.appendChild(s);
  });
  return exceljsLoading;
}

function thinBorder() {
  return {
    top: { style: 'thin', color: { argb: 'FFD1D5DB' } },
    left: { style: 'thin', color: { argb: 'FFD1D5DB' } },
    bottom: { style: 'thin', color: { argb: 'FFD1D5DB' } },
    right: { style: 'thin', color: { argb: 'FFD1D5DB' } }
  };
}

function xlsxPeriods(type, n) {
  return lastNPeriods(type, n).map((p) => {
    const s = sumPeriod(type, p.key);
    return {
      label: periodLabel(type, p.key),
      nap: s.nap,
      rut: s.rut,
      net: s.net,
      count: s.count
    };
  });
}

function xlsxSection(ws, row, title, periods) {
  ws.mergeCells('A' + row + ':E' + row);
  const t = ws.getCell('A' + row);
  t.value = title;
  t.font = { bold: true, size: 12, color: { argb: 'FF15803D' } };
  row++;
  const header = [t('th.period'), t('th.count'), t('th.deposit'), t('th.withdraw'), t('th.net')];
  header.forEach((h, i) => {
    const c = ws.getCell(row, i + 1);
    c.value = h;
    c.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF15803D' } };
    c.alignment = { horizontal: 'center' };
    c.border = thinBorder();
  });
  row++;
  let tN = 0, tR = 0, tC = 0;
  periods.forEach((p, idx) => {
    tN += p.nap; tR += p.rut; tC += p.count;
    const vals = [p.label, p.count, p.nap, p.rut, p.net];
    vals.forEach((v, i) => {
      const c = ws.getCell(row, i + 1);
      c.value = v;
      c.border = thinBorder();
      if (i >= 1) c.alignment = { horizontal: 'right' };
      if (i >= 2) c.numFmt = '#,##0 "₫"';
      if (i === 4) c.font = { bold: true, color: { argb: v >= 0 ? 'FF166534' : 'FFB91C1C' } };
      else if (idx % 2 === 1) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF0FDF4' } };
    });
    row++;
  });
  const tot = [t('th.total'), tC, tN, tR, tN - tR];
  tot.forEach((v, i) => {
    const c = ws.getCell(row, i + 1);
    c.value = v;
    c.font = { bold: true };
    c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCFCE7' } };
    c.border = thinBorder();
    if (i >= 1) c.alignment = { horizontal: 'right' };
    if (i >= 2) c.numFmt = '#,##0 "₫"';
  });
  return row + 1;
}

function xlsxAddChart(wb, ws, row, chart) {
  if (!chart || !chart.canvas) return row;
  try {
    const canvas = chart.canvas;
    if (!canvas.width || !canvas.height) return row;
    const ratio = canvas.height / canvas.width;
    const imgId = wb.addImage({ base64: chart.toBase64Image('image/png', 1), extension: 'png' });
    const width = 620;
    const height = Math.round(width * ratio);
    ws.addImage(imgId, { tl: { col: 0, row: row }, ext: { width: width, height: height } });
    return row + Math.ceil(height / 19) + 2;
  } catch (e) {
    return row;
  }
}

async function exportXLSX() {
  if (!$id('tab-phantich').classList.contains('active')) switchTab('phantich');
  const btn = $id('btn-xlsx');
  btn.disabled = true;
  btn.textContent = t('xlsx.loading');
  try {
    await loadExcelJS();
    await new Promise((r) => setTimeout(r, 400));
    const wb = new ExcelJS.Workbook();
    wb.creator = 'App Tiet Kiem';
    const ws = wb.addWorksheet('Bao cao', {
      pageSetup: { orientation: 'portrait', fitToPage: true, fitToWidth: 1 },
      views: [{ showGridLines: false }]
    });
    ws.columns = [{ width: 16 }, { width: 10 }, { width: 17 }, { width: 17 }, { width: 17 }];
    const s = computeStats();
    const now = new Date();
    const gen = now.toLocaleDateString(numLocale()) + ' ' + now.toLocaleTimeString(numLocale(), { hour: '2-digit', minute: '2-digit' });

    ws.mergeCells('A1:E1');
    const title = ws.getCell('A1');
    title.value = t('rep.title');
    title.font = { bold: true, size: 18, color: { argb: 'FFFFFFFF' } };
    title.alignment = { horizontal: 'center', vertical: 'middle' };
    title.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF15803D' } };
    ws.getRow(1).height = 34;

    ws.mergeCells('A2:E2');
    ws.getCell('A2').value = t('xlsx.owner') + state.settings.owner;
    ws.mergeCells('A3:E3');
    ws.getCell('A3').value = t('xlsx.gen') + gen;
    ws.mergeCells('A4:E4');
    const totCell = ws.getCell('A4');
    totCell.value = t('xlsx.total', { total: fmtVND(s.total), n: s.totalQty });
    totCell.font = { bold: true, size: 13, color: { argb: 'FF166534' } };

    let row = 6;
    ws.mergeCells('A' + row + ':E' + row);
    const trendTitle = ws.getCell('A' + row);
    trendTitle.value = t('xlsx.trend');
    trendTitle.font = { bold: true, size: 12 };
    trendTitle.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDCFCE7' } };
    row++;
    const trend = [];
    const curKeys = { week: 'card.week', month: 'card.month', year: 'card.year' };
    const prevKeys = { week: 'rep.prevWeek', month: 'rep.prevMonth', year: 'rep.prevYear' };
    for (const type of ['week', 'month', 'year']) {
      const ps = xlsxPeriods(type, 2);
      trend.push(Object.assign({}, ps[1], { label: t(curKeys[type]) + ' (' + ps[1].label + ')' }));
      trend.push(Object.assign({}, ps[0], { label: t(prevKeys[type]) + ' (' + ps[0].label + ')' }));
    }
    row = xlsxSection(ws, row, '', trend);

    row = xlsxSection(ws, row, t('xlsx.byWeek'), xlsxPeriods('week', 12));
    row = xlsxAddChart(wb, ws, row, chartWeekR);
    row = xlsxSection(ws, row, t('xlsx.byMonth'), xlsxPeriods('month', 12));
    row = xlsxAddChart(wb, ws, row, chartMonthR);
    row = xlsxSection(ws, row, t('xlsx.byYear'), xlsxPeriods('year', 6));
    row = xlsxAddChart(wb, ws, row, chartYearR);

    const buf = await wb.xlsx.writeBuffer();
    const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'bao-cao-tiet-kiem_' + todayStr() + '.xlsx';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
    toast(t('toast.xlsx'));
  } catch (err) {
    toast('❌ ' + (err.message || t('xlsx.err')));
  } finally {
    btn.disabled = false;
    btn.textContent = t('btn.xlsx');
  }
}
