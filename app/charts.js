// Small SVG charts, drawn by hand from the numbers — no chart library.
// One job: turn category totals into a donut and a set of budget bars.

import { formatShort } from './format.js';

export function donut(slices, size) {
  const total = slices.reduce((sum, s) => sum + s.value, 0);
  const r = 70;
  const cx = 100;
  const cy = 100;
  if (total <= 0) {
    return `<svg viewBox="0 0 200 200" class="donut" role="img" aria-label="No spending yet">
      <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#e8e2d4" stroke-width="34"/>
      <text x="${cx}" y="${cy}" text-anchor="middle" class="donut-centre">No data</text>
    </svg>`;
  }
  let angle = -90;
  const paths = slices.map((s) => {
    const share = s.value / total;
    const sweep = share * 360;
    const large = sweep > 180 ? 1 : 0;
    const a0 = (angle * Math.PI) / 180;
    const a1 = ((angle + sweep) * Math.PI) / 180;
    const x0 = cx + r * Math.cos(a0);
    const y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1);
    const y1 = cy + r * Math.sin(a1);
    angle += sweep;
    if (share >= 0.999) {
      return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${s.color}" stroke-width="34"/>`;
    }
    return `<path d="M ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r} ${r} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}"
      fill="none" stroke="${s.color}" stroke-width="34"/>`;
  });
  return `<svg viewBox="0 0 200 200" class="donut" role="img" aria-label="Spending by category">
    ${paths.join('')}
    <text x="${cx}" y="${cy - 4}" text-anchor="middle" class="donut-centre">${formatShort(total)}</text>
    <text x="${cx}" y="${cy + 18}" text-anchor="middle" class="donut-sub">spent in Nov</text>
  </svg>`;
}

export function budgetBars(rows) {
  return rows
    .map((row) => {
      const pct = row.planned > 0 ? Math.min(100, (row.spent / row.planned) * 100) : 0;
      const over = row.spent > row.planned;
      return `<div class="bar-row">
      <div class="bar-head"><span class="bar-dot" style="background:${row.color}"></span>
      <span class="bar-label">${row.label}</span>
      <span class="bar-numbers">${formatShort(row.spent)} of ${formatShort(row.planned)}</span></div>
      <div class="bar-track"><div class="bar-fill${over ? ' over' : ''}" style="width:${pct.toFixed(1)}%;background:${row.color}"></div></div>
      <div class="bar-note">${over ? 'Over plan by ' + formatShort(row.spent - row.planned) : Math.round(pct) + '% of plan used'}</div>
    </div>`;
    })
    .join('');
}
