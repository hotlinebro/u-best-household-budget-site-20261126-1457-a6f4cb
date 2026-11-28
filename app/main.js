// Router and wiring: hash routes, then the buttons and forms of each page.
// Views render HTML; this file makes every control do what it says.
//   #/            dashboard
//   #/tracker     expense tracker (add / edit / delete)
//   #/planner     monthly budget planner
//   #/savings     savings goals
//   #/calculator  50/30/20 calculator + goal timeline
//   #/guide       six habits that work
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CATEGORIES, SPLIT_RULE } from './data.js';
import { formatIDR, parseAmount, todayISO } from './format.js';
import { loadState, saveState, resetState, addExpense, updateExpense, removeExpense, setPlan, addToGoal, addGoal, totalIncome } from './state.js';
import { dashboard, tracker, planner, savings, calculator, guide, missing } from './views.js';

const app = document.getElementById('app');
const state = loadState();
let editingExpenseId = null;
let trackerFilter = '';

function render() {
  window.__shotReady = false;
  const hash = location.hash || '#/';
  const route = hash.replace(/^#\//, '').split('/')[0];
  let html;
  if (route === '' || route === '#') html = dashboard(state);
  else if (route === 'tracker') html = tracker(state, trackerFilter);
  else if (route === 'planner') html = planner(state);
  else if (route === 'savings') html = savings(state);
  else if (route === 'calculator') html = calculator(state);
  else if (route === 'guide') html = guide();
  else html = missing();
  app.innerHTML = html;
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('active', a.getAttribute('href') === '#/' + route || (route === '' && a.getAttribute('href') === '#/'));
  });
  document.title = {
    '': 'HearthLedger — Household Budget',
    tracker: 'Expense Tracker | HearthLedger',
    planner: 'Budget Planner | HearthLedger',
    savings: 'Savings Planner | HearthLedger',
    calculator: 'Budget Calculator | HearthLedger',
    guide: 'Budget Guides | HearthLedger',
  }[route] || 'HearthLedger — Household Budget';
  window.scrollTo(0, 0);
  wire(route);
  window.__shotReady = true;
}

function wire(route) {
  if (route === 'tracker') wireTracker();
  else if (route === 'planner') wirePlanner();
  else if (route === 'savings') wireSavings();
  else if (route === 'calculator') wireCalculator();
}

function wireTracker() {
  const form = document.getElementById('expense-form');
  const note = document.getElementById('expense-form-note');
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = new FormData(form);
    const expense = {
      date: String(data.get('date') || todayISO()),
      label: String(data.get('label') || '').trim(),
      category: String(data.get('category') || 'misc'),
      amount: parseAmount(String(data.get('amount') || '0')),
    };
    if (!expense.label || expense.amount <= 0) {
      note.textContent = 'Give the expense a name and an amount above Rp 0.';
      return;
    }
    if (editingExpenseId) {
      updateExpense(state, editingExpenseId, expense);
      note.textContent = 'Expense updated — totals already reflect the change.';
      editingExpenseId = null;
      form.querySelector('button[type="submit"]').textContent = 'Add expense';
    } else {
      addExpense(state, expense);
      note.textContent = 'Added ' + formatIDR(expense.amount) + ' — totals already reflect it.';
    }
    form.reset();
    form.querySelector('[name="date"]').value = '2026-11-28';
    render();
  });

  document.getElementById('tracker-filter').addEventListener('change', (ev) => {
    trackerFilter = ev.target.value;
    render();
  });
  document.getElementById('tracker-reset').addEventListener('click', () => {
    resetState();
    editingExpenseId = null;
    trackerFilter = '';
    render();
  });
  app.querySelectorAll('[data-action="delete-expense"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (window.confirm('Delete this expense? The totals will update.')) {
        removeExpense(state, btn.dataset.id);
        render();
      }
    });
  });
  app.querySelectorAll('[data-action="edit-expense"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const row = state.expenses.find((e) => e.id === btn.dataset.id);
      if (!row) return;
      editingExpenseId = row.id;
      form.querySelector('[name="date"]').value = row.date;
      form.querySelector('[name="label"]').value = row.label;
      form.querySelector('[name="category"]').value = row.category;
      form.querySelector('[name="amount"]').value = String(row.amount);
      form.querySelector('button[type="submit"]').textContent = 'Save changes';
      note.textContent = 'Editing “' + row.label + '” — save to apply, or add a new expense instead.';
      form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

function wirePlanner() {
  app.querySelectorAll('[data-plan]').forEach((slider) => {
    const id = slider.dataset.plan;
    slider.addEventListener('input', () => {
      const label = document.getElementById('plan-amount-' + id);
      if (label) label.textContent = formatIDR(Number(slider.value));
    });
    slider.addEventListener('change', () => {
      setPlan(state, id, Number(slider.value));
      render();
    });
  });
  app.querySelectorAll('[data-income-amount]').forEach((input) => {
    input.addEventListener('change', () => {
      const i = Number(input.dataset.incomeAmount);
      state.incomes[i].amount = Math.max(0, parseAmount(input.value));
      saveState(state);
      render();
    });
  });
  app.querySelectorAll('[data-income-label]').forEach((input) => {
    input.addEventListener('change', () => {
      const i = Number(input.dataset.incomeLabel);
      state.incomes[i].label = input.value.trim() || state.incomes[i].label;
      saveState(state);
    });
  });
  document.getElementById('apply-split').addEventListener('click', () => {
    const income = totalIncome(state);
    const needs = CATEGORIES.filter((c) => c.need && c.id !== 'savings');
    const wants = CATEGORIES.filter((c) => !c.need);
    const shareOut = (cats, total) => {
      const current = cats.reduce((s, c) => s + (state.plan[c.id] || 0), 0);
      for (const c of cats) {
        const weight = current > 0 ? (state.plan[c.id] || 0) / current : 1 / cats.length;
        setPlan(state, c.id, Math.round((total * weight) / 50000) * 50000);
      }
    };
    shareOut(needs, (income * SPLIT_RULE.needs) / 100);
    shareOut(wants, (income * SPLIT_RULE.wants) / 100);
    setPlan(state, 'savings', Math.round((income * SPLIT_RULE.savings) / 100 / 50000) * 50000);
    render();
  });
  document.getElementById('planner-reset').addEventListener('click', () => {
    resetState();
    render();
  });
}

function wireSavings() {
  app.querySelectorAll('[data-goal-form]').forEach((form) => {
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const amount = parseAmount(new FormData(form).get('amount'));
      if (amount <= 0) return;
      addToGoal(state, form.dataset.goalForm, amount);
      render();
    });
  });
  const goalForm = document.getElementById('goal-form');
  goalForm.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = new FormData(goalForm);
    const target = parseAmount(String(data.get('target') || '0'));
    const monthly = parseAmount(String(data.get('monthly') || '0'));
    const name = String(data.get('name') || '').trim();
    if (!name || target <= 0 || monthly <= 0) return;
    addGoal(state, {
      name,
      target,
      saved: parseAmount(String(data.get('saved') || '0')),
      monthly,
      note: 'Added by the family.',
    });
    render();
  });
}

function wireCalculator() {
  const incomeInput = document.getElementById('calc-income');
  const needsSlider = document.getElementById('calc-needs');
  const wantsSlider = document.getElementById('calc-wants');
  const savingsSlider = document.getElementById('calc-savings');
  const result = document.getElementById('calc-result');
  const note = document.getElementById('calc-note');

  function rebalance(changed) {
    let needs = Number(needsSlider.value);
    let wants = Number(wantsSlider.value);
    let save = Number(savingsSlider.value);
    if (changed === 'needs') save = Math.max(0, 100 - needs - wants);
    else if (changed === 'wants') save = Math.max(0, 100 - needs - wants);
    else if (changed === 'savings') wants = Math.max(0, 100 - needs - save);
    needsSlider.value = String(needs);
    wantsSlider.value = String(wants);
    savingsSlider.value = String(save);
    const income = parseAmount(incomeInput.value);
    const needsRp = Math.round((income * needs) / 100);
    const wantsRp = Math.round((income * wants) / 100);
    const saveRp = income - needsRp - wantsRp;
    result.innerHTML =
      `<div class="stat"><p class="stat-label">Needs — ${needs}%</p><p class="stat-value">${formatIDR(needsRp)}</p><p class="stat-note">Rent, food, transport, school, health</p></div>` +
      `<div class="stat"><p class="stat-label">Wants — ${wants}%</p><p class="stat-value">${formatIDR(wantsRp)}</p><p class="stat-note">Eating out, fun, treats, gifts</p></div>` +
      `<div class="stat"><p class="stat-label">Savings — ${save}%</p><p class="stat-value">${formatIDR(saveRp)}</p><p class="stat-note">Moved out first, on payday</p></div>`;
    note.textContent = 'The three sliders always add to 100% — move one and the calculator rebalances the savings share for you. On ' +
      formatIDR(income) + ', the rule gives ' + formatIDR(needsRp) + ' for needs, ' + formatIDR(wantsRp) +
      ' for wants and ' + formatIDR(saveRp) + ' for savings.';
  }

  incomeInput.addEventListener('input', () => rebalance('income'));
  needsSlider.addEventListener('input', () => rebalance('needs'));
  wantsSlider.addEventListener('input', () => rebalance('wants'));
  savingsSlider.addEventListener('input', () => rebalance('savings'));

  document.getElementById('timeline-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const data = new FormData(ev.target);
    const target = parseAmount(String(data.get('target') || '0'));
    const saved = parseAmount(String(data.get('saved') || '0'));
    const monthly = parseAmount(String(data.get('monthly') || '0'));
    const out = document.getElementById('timeline-result');
    const left = Math.max(0, target - saved);
    if (target <= 0 || monthly <= 0) {
      out.textContent = 'Give the goal a target above Rp 0 and a monthly amount above Rp 0.';
      return;
    }
    if (left === 0) {
      out.textContent = 'Already there — ' + formatIDR(saved) + ' saved against a ' + formatIDR(target) + ' goal.';
      return;
    }
    const months = Math.ceil(left / monthly);
    const finish = new Date();
    finish.setMonth(finish.getMonth() + months);
    const monthName = finish.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    out.textContent = formatIDR(left) + ' left · ' + formatIDR(monthly) + ' / month → about ' + months +
      ' month' + (months === 1 ? '' : 's') + '. Saving from next month, the goal is reached around ' + monthName + '.';
  });
}

window.addEventListener('hashchange', render);
render();
