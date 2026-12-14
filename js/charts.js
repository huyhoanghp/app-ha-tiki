'use strict';

let chartWeek = null;
let chartMonth = null;
let chartYear = null;
let chartWeekR = null;
let chartMonthR = null;
let chartYearR = null;

function isDarkTheme() {
  return document.documentElement.dataset.theme === 'dark';
}

function cssVar(name, fallback) {
  try {
    const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
    return v || fallback;
  } catch (e) { return fallback; }
}

function hexToRgba(hex, alpha) {
  let h = String(hex).trim();
  if (h[0] === '#') h = h.slice(1);
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  if (isNaN(n)) return hex;
  return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + alpha + ')';
}

function chartFontSize() {
  return Math.round(11 * ((state.settings && state.settings.fontScale) || 1));
}

function barDatasetFor(entries) {
  const posLight = hexToRgba(cssVar('--green', '#16a34a'), 0.75);
  const posDark = hexToRgba(cssVar('--green-dark', '#4ade80'), 0.72);
  const negLight = hexToRgba(cssVar('--red', '#ef4444'), 0.8);
  const negDark = hexToRgba(cssVar('--red-dark', '#f87171'), 0.75);
  return {
    labels: entries.map((e) => e.label),
    datasets: [{
      data: entries.map((e) => e.value),
      backgroundColor: (ctx) => (ctx.raw == null || ctx.raw >= 0
        ? (isDarkTheme() ? posDark : posLight)
        : (isDarkTheme() ? negDark : negLight)),
      borderColor: (ctx) => (ctx.raw == null || ctx.raw >= 0
        ? cssVar('--green-dark', isDarkTheme() ? '#4ade80' : '#15803d')
        : cssVar('--red-dark', '#dc2626')),
      borderWidth: 1,
      borderRadius: 6,
      maxBarThickness: 46
    }]
  };
}

function yStepFor(vals) {
  const max = Math.max(...vals, 0);
  const min = Math.min(...vals, 0);
  const span = Math.max(max - min, 1);
  const steps = [50000, 100000, 200000, 250000, 500000, 1000000, 2000000, 2500000, 5000000, 10000000, 20000000, 50000000, 100000000];
  return steps.find((s) => span / s <= 5.5) || 200000000;
}

function barOptions(entries) {
  const vals = (entries || []).map((e) => e.value);
  const hasNeg = vals.some((v) => v < 0);
  const yStep = yStepFor(vals);
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: { duration: 300 },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: isDarkTheme() ? '#223045' : '#111827',
        titleColor: isDarkTheme() ? '#e6eef7' : '#ffffff',
        bodyColor: isDarkTheme() ? '#cdd9e5' : '#ffffff',
        callbacks: {
          label: (ctx) => ' ' + (ctx.raw >= 0 ? t('chart.tipSave') : t('chart.tipOver')) + fmtVND(Math.abs(ctx.raw))
        }
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { autoSkip: true, maxRotation: 0, font: { size: chartFontSize() }, color: isDarkTheme() ? '#93a5b8' : '#4b5563' }
      },
      y: {
        beginAtZero: true,
        bounds: hasNeg ? 'data' : 'ticks',
        grace: hasNeg ? 0 : '8%',
        grid: { color: isDarkTheme() ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.05)' },
        ticks: { stepSize: yStep, callback: (v) => fmtCompact(v), font: { size: chartFontSize() }, color: isDarkTheme() ? '#93a5b8' : '#4b5563' }
      }
    }
  };
}

function weekEntries(n) {
  return lastNPeriods('week', n).map((p) => ({
    label: fmtDateVN(p.from).slice(0, 5),
    value: sumPeriod('week', p.key).net
  }));
}

function monthEntries(n) {
  return lastNPeriods('month', n).map((p) => {
    const [y, m] = p.key.split('-');
    return { label: m + '/' + y, value: sumPeriod('month', p.key).net };
  });
}

function yearEntries() {
  const map = groupBy('year');
  if (!Object.keys(map).length) map[String(new Date().getFullYear())] = { nap: 0, rut: 0, count: 0 };
  return sortedKeys(map, false).map((k) => ({ label: k, value: map[k].nap - map[k].rut }));
}

const chartRegistry = {};

function buildBar(canvasId, entries) {
  const el = $id(canvasId);
  if (!el) return null;
  if (chartRegistry[canvasId]) {
    const existing = chartRegistry[canvasId];
    existing.data = barDatasetFor(entries);
    existing.options = barOptions(entries);
    existing.update();
    return existing;
  }
  const c = new Chart(el, {
    type: 'bar',
    data: barDatasetFor(entries),
    options: barOptions(entries)
  });
  chartRegistry[canvasId] = c;
  return c;
}

function doughnutPalette(n) {
  const pool = [
    cssVar('--green', '#16a34a'),
    cssVar('--gold', '#f59e0b'),
    '#3b82f6', '#e11d48', '#a855f7', '#14b8a6',
    '#f97316', '#64748b', '#84cc16', '#06b6d4'
  ];
  const out = [];
  for (let i = 0; i < n; i++) out.push(pool[i % pool.length]);
  return out;
}

function buildDoughnut(canvasId, labels, values) {
  const el = $id(canvasId);
  if (!el) return null;
  const ds = {
    data: values,
    backgroundColor: doughnutPalette(labels.length),
    borderWidth: 2,
    borderColor: isDarkTheme() ? '#0d1723' : '#ffffff'
  };
  if (chartRegistry[canvasId]) {
    const existing = chartRegistry[canvasId];
    existing.data.labels = labels;
    existing.data.datasets[0] = ds;
    existing.update();
    return existing;
  }
  const c = new Chart(el, {
    type: 'doughnut',
    data: { labels: labels, datasets: [ds] },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '58%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: { boxWidth: 12, padding: 8, font: { size: chartFontSize() }, color: isDarkTheme() ? '#96a7ba' : '#4b5563' }
        },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const total = ctx.dataset.data.reduce((a, b) => a + b, 0) || 1;
              const pct = Math.round((ctx.raw / total) * 100);
              return ' ' + ctx.label + ': ' + fmtVND(ctx.raw) + ' (' + pct + '%)';
            }
          }
        }
      }
    }
  });
  chartRegistry[canvasId] = c;
  return c;
}

function renderCharts() {
  if (typeof Chart === 'undefined') return;
  chartWeek = buildBar('chart-week', weekEntries(12)) || chartWeek;
  chartMonth = buildBar('chart-month', monthEntries(12)) || chartMonth;
  chartYear = buildBar('chart-year', yearEntries()) || chartYear;
}

function renderReportCharts() {
  if (typeof Chart === 'undefined') return;
  chartWeekR = buildBar('chart-week-r', weekEntries(12)) || chartWeekR;
  chartMonthR = buildBar('chart-month-r', monthEntries(12)) || chartMonthR;
  chartYearR = buildBar('chart-year-r', yearEntries()) || chartYearR;
  if (typeof renderAnalysis === 'function') renderAnalysis();
}
