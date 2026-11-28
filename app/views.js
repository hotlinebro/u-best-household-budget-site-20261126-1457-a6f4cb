// HTML for every page, built from the live state. Views only render;
// main.js wires the buttons and forms after each render.

import { CATEGORIES, GUIDES, HOUSEHOLD, SPLIT_RULE } from './data.js';
import { formatDate, formatIDR, formatPercent, formatShort } from './format.js';
import { budgetBars, donut } from './charts.js';
import {
  cashLeft, categoryOf, monthsToGoal, spentByCategory,
  totalIncome, totalPlanned, totalSpent,
} from './state.js';

export function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

function statCard(label, value, note) {
  return `<div class="stat"><p class="stat-label">${label}</p>
    <p class="stat-value">${value}</p><p class="stat-note">${note}</p></div>`;
}

export function dashboard(state) {
  const income = totalIncome(state);
  const spent = totalSpent(state);
  const left = cashLeft(state);
  const byCat = spentByCategory(state);
  const slices = CATEGORIES.filter((c) => byCat[c.id] > 0)
    .map((c) => ({ label: c.label, value: byCat[c.id], color: c.color }));
  const bars = CATEGORIES.filter((c) => c.id !== 'savings').map((c) => ({
    label: c.label, color: c.color, spent: byCat[c.id], planned: state.plan[c.id] || 0,
  }));
  const recent = state.expenses.slice(0, 5);
  const goalsDone = state.goals.filter((g) => g.saved >= g.target).length;
  const groceryPct = state.plan.groceries > 0
    ? Math.round((byCat.groceries / state.plan.groceries) * 100) : 0;

  return `<section class="hero">
    <p class="eyebrow">${escapeHtml(HOUSEHOLD.month)} · ${escapeHtml(HOUSEHOLD.city)}</p>
    <h1>Where the month’s money stands</h1>
    <p class="lede">One page for the whole household: what came in, what went out,
    what is left, and what is already saved. Every number below comes from the
    family’s own tracker — change an expense and this page moves with it.</p>
  </section>

  <section class="stats" aria-label="This month at a glance">
    ${statCard('Money in', formatIDR(income), '2 incomes: salary + online shop')}
    ${statCard('Spent so far', formatIDR(spent), state.expenses.length + ' expenses written down')}
    ${statCard('Already saved', formatIDR(state.savedThisMonth), 'Moved out on the 1st — pay yourself first')}
    ${statCard('Cash left', formatIDR(left), left >= 0 ? 'Free to spend or save before the 30th' : 'Over the month’s money — check the planner')}
  </section>

  <div class="grid-two">
    <section class="card">
      <h2>Spending by category</h2>
      ${donut(slices)}
      <ul class="legend">${slices.map((s) => `<li><span class="bar-dot" style="background:${s.color}"></span>
        ${escapeHtml(s.label)} — <strong>${formatIDR(s.value)}</strong></li>`).join('')}</ul>
    </section>
    <section class="card">
      <h2>Against the plan</h2>
      ${budgetBars(bars)}
      <p class="card-note">Groceries are at ${groceryPct}% of plan with three days left —
      the one bucket to watch this week. Everything else is inside its plan.</p>
    </section>
  </div>

  <div class="grid-two">
    <section class="card">
      <h2>Latest expenses</h2>
      <ul class="recent">${recent.map((e) => `<li><span>${escapeHtml(e.label)}</span>
        <span class="muted">${formatDate(e.date)}</span>
        <strong>${formatIDR(e.amount)}</strong></li>`).join('')}</ul>
      <p><a class="button" href="#/tracker">Open the full tracker →</a></p>
    </section>
    <section class="card">
      <h2>Savings snapshot</h2>
      <p class="big">${formatIDR(state.goals.reduce((s, g) => s + g.saved, 0))} <span class="muted">saved across ${state.goals.length} goals</span></p>
      <ul class="recent">${state.goals.map((g) => `<li><span>${escapeHtml(g.name)}</span>
        <strong>${formatPercent((g.saved / g.target) * 100)}</strong></li>`).join('')}</ul>
      <p>${goalsDone} of ${state.goals.length} goals finished.
      <a class="button" href="#/savings">Plan savings →</a></p>
    </section>
  </div>`;
}

export function tracker(state, filter) {
  const byCat = spentByCategory(state);
  const shown = state.expenses.filter((e) => !filter || e.category === filter);
  const shownTotal = shown.reduce((s, e) => s + e.amount, 0);
  const options = CATEGORIES.map((c) => `<option value="${c.id}"${filter === c.id ? ' selected' : ''}>${escapeHtml(c.label)}</option>`).join('');

  return `<section class="hero">
    <p class="eyebrow">Expense tracker</p>
    <h1>Every rupiah, written down</h1>
    <p class="lede">Add an expense the moment it happens and the totals, the bars and
    the dashboard all update. Edit a mistake, delete a duplicate — the maths
    is always the sum of the rows below, nothing hidden.</p>
  </section>

  <section class="card">
    <h2>Add an expense</h2>
    <form id="expense-form" class="form-grid">
      <label>Date <input type="date" name="date" value="2026-11-28" required></label>
      <label>What was it? <input type="text" name="label" maxlength="80" placeholder="e.g. Weekly market — rice &amp; eggs" required></label>
      <label>Category <select name="category">${options}</select></label>
      <label>Amount (Rp) <input type="text" name="amount" inputmode="numeric" placeholder="e.g. 125000" required></label>
      <p class="form-actions"><button type="submit" class="button primary">Add expense</button>
      <span class="form-hint" id="expense-form-note">Totals update as soon as you add it.</span></p>
    </form>
  </section>

  <section class="card">
    <h2>November expenses — ${shown.length} rows, ${formatIDR(shownTotal)}</h2>
    <p><label class="filter">Show only
      <select id="tracker-filter"><option value="">All categories</option>${options}</select></label>
      <button class="button small" id="tracker-reset" type="button">Reset demo data</button></p>
    <div class="table-wrap"><table>
      <thead><tr><th>Date</th><th>What</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${shown.map((e) => `<tr>
        <td>${formatDate(e.date)}</td><td>${escapeHtml(e.label)}</td>
        <td><span class="bar-dot" style="background:${categoryOf(e.category).color}"></span> ${escapeHtml(categoryOf(e.category).label)}</td>
        <td class="num">${formatIDR(e.amount)}</td>
        <td class="num"><button type="button" class="link-button" data-action="edit-expense" data-id="${e.id}">Edit</button>
        <button type="button" class="link-button danger" data-action="delete-expense" data-id="${e.id}">Delete</button></td>
      </tr>`).join('')}</tbody>
      <tfoot><tr><td colspan="3">Total shown</td><td class="num"><strong>${formatIDR(shownTotal)}</strong></td><td></td></tr></tfoot>
    </table></div>
    <p class="card-note">Plan for the month: ${formatIDR(totalPlanned(state))} across all buckets.
    Spent so far: ${formatIDR(totalSpent(state))}.</p>
  </section>`;
}

export function planner(state) {
  const income = totalIncome(state);
  const planned = totalPlanned(state);
  const remaining = income - planned;
  const rows = CATEGORIES.map((c) => {
    const share = income > 0 ? (state.plan[c.id] / income) * 100 : 0;
    return `<div class="plan-row">
      <label for="plan-${c.id}"><span class="bar-dot" style="background:${c.color}"></span>
      ${escapeHtml(c.label)} <span class="muted">${c.need ? '· need' : '· want'}</span></label>
      <input type="range" id="plan-${c.id}" data-plan="${c.id}" min="0" max="${Math.max(100000, income)}" step="50000" value="${state.plan[c.id] || 0}">
      <span class="plan-amount" id="plan-amount-${c.id}">${formatIDR(state.plan[c.id] || 0)}</span>
      <span class="muted">${formatPercent(share)} of income</span>
    </div>`;
  }).join('');

  return `<section class="hero">
    <p class="eyebrow">Monthly budget planner</p>
    <h1>Plan the month before it spends you</h1>
    <p class="lede">Drag a slider or type a number — the plan always adds up to the
    income, and the leftover is shown, not hidden. A plan that spends more
    than the income says so in red, immediately.</p>
  </section>

  <section class="card">
    <h2>The money coming in</h2>
    <ul class="recent">${state.incomes.map((row, i) => `<li>
      <input class="income-label" data-income-label="${i}" value="${escapeHtml(row.label)}" aria-label="Income source">
      <input class="income-amount num" data-income-amount="${i}" inputmode="numeric" value="${row.amount}" aria-label="Amount in rupiah">
    </li>`).join('')}</ul>
    <p class="big">Total income: ${formatIDR(income)} / month</p>
  </section>

  <section class="card">
    <h2>Where it goes</h2>
    ${rows}
    <p class="big">Planned: ${formatIDR(planned)} · <span class="${remaining < 0 ? 'danger-text' : ''}">Left unplanned: ${formatIDR(remaining)}</span></p>
    <p class="form-actions">
      <button class="button primary" id="apply-split" type="button">Apply the 50 / 30 / 20 rule</button>
      <button class="button" id="planner-reset" type="button">Back to the family’s plan</button>
    </p>
    <p class="card-note">50 / 30 / 20 on ${formatIDR(income)} means needs ${formatIDR(income * SPLIT_RULE.needs / 100)},
    wants ${formatIDR(income * SPLIT_RULE.wants / 100)} and savings ${formatIDR(income * SPLIT_RULE.savings / 100)}.
    This family’s real plan keeps savings at ${formatPercent((state.plan.savings / income) * 100)} — above the rule, because the motorbike is old.</p>
  </section>`;
}

export function savings(state) {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  const cards = state.goals.map((g) => {
    const pct = Math.min(100, (g.saved / g.target) * 100);
    const months = monthsToGoal(g);
    return `<article class="goal card">
      <h3>${escapeHtml(g.name)}</h3>
      <p class="big">${formatIDR(g.saved)} <span class="muted">of ${formatIDR(g.target)}</span></p>
      <div class="bar-track"><div class="bar-fill" style="width:${pct.toFixed(1)}%;background:#4a7c2f"></div></div>
      <p>${formatPercent(pct)} saved · ${formatIDR(g.monthly)} / month ·
      ${months === 0 ? 'Finished — well done.' : months === null ? 'Set a monthly amount to see the finish date.' : 'about ' + months + ' month' + (months === 1 ? '' : 's') + ' to go'}</p>
      <p class="muted">${escapeHtml(g.note)}</p>
      <form class="add-money" data-goal-form="${g.id}">
        <label>Add to this goal (Rp) <input type="text" name="amount" inputmode="numeric" placeholder="e.g. 250000" required></label>
        <button class="button small" type="submit">Add money</button>
      </form>
    </article>`;
  }).join('');

  return `<section class="hero">
    <p class="eyebrow">Savings planner</p>
    <h1>Four goals, one habit</h1>
    <p class="lede">Every goal shows what is saved, what is left and — from the monthly
    amount — how many months until it is done. Add money to a goal and the
    bar and the finish date move at once.</p>
  </section>

  <p class="big">Total saved: ${formatIDR(totalSaved)} of ${formatIDR(totalTarget)} (${formatPercent((totalSaved / totalTarget) * 100)})</p>
  <div class="goals">${cards}</div>

  <section class="card">
    <h2>Start a new goal</h2>
    <form id="goal-form" class="form-grid">
      <label>Goal name <input type="text" name="name" maxlength="80" placeholder="e.g. New fridge" required></label>
      <label>Target (Rp) <input type="text" name="target" inputmode="numeric" placeholder="e.g. 4500000" required></label>
      <label>Already saved (Rp) <input type="text" name="saved" inputmode="numeric" value="0"></label>
      <label>Monthly amount (Rp) <input type="text" name="monthly" inputmode="numeric" placeholder="e.g. 300000" required></label>
      <p class="form-actions"><button type="submit" class="button primary">Add goal</button></p>
    </form>
  </section>`;
}

export function calculator(state) {
  const income = totalIncome(state);
  const needs = Math.round(income * SPLIT_RULE.needs / 100);
  const wants = Math.round(income * SPLIT_RULE.wants / 100);
  const save = income - needs - wants;

  return `<section class="hero">
    <p class="eyebrow">Budget calculator</p>
    <h1>What should this income cover?</h1>
    <p class="lede">Type any monthly income and the calculator splits it by the
    50 / 30 / 20 rule — needs, wants, savings — and shows what each bucket
    means in real rupiah. Then check how fast a monthly amount reaches a goal.</p>
  </section>

  <section class="card">
    <h2>The 50 / 30 / 20 split</h2>
    <form id="calc-form" class="form-grid">
      <label>Monthly household income (Rp)
        <input type="text" name="income" id="calc-income" inputmode="numeric" value="${income}"></label>
      <label>Needs % <input type="range" name="needs" id="calc-needs" min="20" max="80" value="${SPLIT_RULE.needs}"></label>
      <label>Wants % <input type="range" name="wants" id="calc-wants" min="5" max="60" value="${SPLIT_RULE.wants}"></label>
      <label>Savings % <input type="range" name="savings" id="calc-savings" min="0" max="60" value="${SPLIT_RULE.savings}"></label>
    </form>
    <div class="stats" id="calc-result">
      ${statCard('Needs — ' + SPLIT_RULE.needs + '%', formatIDR(needs), 'Rent, food, transport, school, health')}
      ${statCard('Wants — ' + SPLIT_RULE.wants + '%', formatIDR(wants), 'Eating out, fun, treats, gifts')}
      ${statCard('Savings — ' + SPLIT_RULE.savings + '%', formatIDR(save), 'Moved out first, on payday')}
    </div>
    <p class="card-note" id="calc-note">The three sliders always add to 100% — move one and the calculator
    rebalances the savings share for you. On ${formatIDR(income)}, the rule gives
    ${formatIDR(needs)} for needs, ${formatIDR(wants)} for wants and ${formatIDR(save)} for savings.</p>
  </section>

  <section class="card">
    <h2>How fast will a monthly amount reach a goal?</h2>
    <form id="timeline-form" class="form-grid">
      <label>Goal amount (Rp) <input type="text" name="target" inputmode="numeric" value="8000000"></label>
      <label>Already saved (Rp) <input type="text" name="saved" inputmode="numeric" value="3200000"></label>
      <label>Monthly amount (Rp) <input type="text" name="monthly" inputmode="numeric" value="500000"></label>
      <p class="form-actions"><button type="submit" class="button primary">Work it out</button></p>
    </form>
    <p class="big" id="timeline-result">Rp 4.800.000 left · Rp 500.000 / month → about 10 months.
    Saving from December, the goal is reached around September 2027.</p>
    <p class="card-note">The same maths runs the savings page: every goal there shows its own
    finish date from its monthly amount.</p>
  </section>`;
}

export function guide() {
  return `<section class="hero">
    <p class="eyebrow">Guides that work</p>
    <h1>Six habits that keep a household budget alive</h1>
    <p class="lede">No lectures, no jargon — six things this family actually does, with
    the rupiah attached, so you can copy the one that fits your month.</p>
  </section>
  <div class="guides">${GUIDES.map((g) => `<article class="card">
    <h2>${escapeHtml(g.title)}</h2>
    <p>${escapeHtml(g.body)}</p>
    <p class="figure">${escapeHtml(g.figure)}</p>
  </article>`).join('')}</div>`;
}

export function missing() {
  return `<section class="hero">
    <p class="eyebrow">Not found</p>
    <h1>There is no page here</h1>
    <p class="lede">The budget has six pages — dashboard, tracker, planner, savings,
    calculator and guides. <a href="#/">Back to the dashboard</a>.</p>
  </section>`;
}
