// The household's live state: income, plan, expenses and goals.
// Loads the seed figures from data.js, keeps every change in localStorage
// (falling back to memory when storage is unavailable), and answers every
// "how much?" question the pages ask with one set of totals.

import { CATEGORIES, EXPENSES, GOALS, INCOMES, PLAN } from './data.js';

const KEY = 'hearthledger-v1';

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function freshState() {
  return {
    incomes: clone(INCOMES),
    plan: clone(PLAN),
    expenses: clone(EXPENSES),
    goals: clone(GOALS),
    savedThisMonth: 2100000,
  };
}

let memory = null;

export function loadState() {
  if (memory) return memory;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.expenses) && parsed.plan) {
        memory = parsed;
        return memory;
      }
    }
  } catch (err) {
    // Storage unavailable (private mode, blocked cookies): keep going in memory.
  }
  memory = freshState();
  return memory;
}

export function saveState(state) {
  memory = state;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch (err) {
    // Memory-only mode; the page still works for this visit.
  }
}

export function resetState() {
  memory = freshState();
  try {
    window.localStorage.removeItem(KEY);
  } catch (err) {
    // Nothing to clear.
  }
  return memory;
}

export function totalIncome(state) {
  return state.incomes.reduce((sum, row) => sum + (Number(row.amount) || 0), 0);
}

export function totalPlanned(state) {
  return Object.values(state.plan).reduce((sum, v) => sum + (Number(v) || 0), 0);
}

export function spentByCategory(state) {
  const out = {};
  for (const c of CATEGORIES) out[c.id] = 0;
  for (const e of state.expenses) {
    if (out[e.category] !== undefined) out[e.category] += Number(e.amount) || 0;
  }
  return out;
}

export function totalSpent(state) {
  return state.expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
}

export function cashLeft(state) {
  return totalIncome(state) - totalSpent(state) - (Number(state.savedThisMonth) || 0);
}

export function categoryOf(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
}

export function addExpense(state, expense) {
  const id = 'e' + Date.now().toString(36);
  state.expenses.push({ id, ...expense });
  state.expenses.sort((a, b) => (a.date < b.date ? 1 : -1));
  saveState(state);
  return id;
}

export function updateExpense(state, id, patch) {
  const row = state.expenses.find((e) => e.id === id);
  if (!row) return false;
  Object.assign(row, patch);
  saveState(state);
  return true;
}

export function removeExpense(state, id) {
  const before = state.expenses.length;
  state.expenses = state.expenses.filter((e) => e.id !== id);
  if (state.expenses.length !== before) saveState(state);
  return state.expenses.length !== before;
}

export function setPlan(state, categoryId, amount) {
  state.plan[categoryId] = Math.max(0, Math.round(Number(amount) || 0));
  saveState(state);
}

export function addToGoal(state, goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return false;
  goal.saved = Math.min(goal.target, goal.saved + Math.max(0, Math.round(Number(amount) || 0)));
  saveState(state);
  return true;
}

export function addGoal(state, goal) {
  const id = 'g' + Date.now().toString(36);
  state.goals.push({ id, ...goal });
  saveState(state);
  return id;
}

export function monthsToGoal(goal) {
  const left = Math.max(0, goal.target - goal.saved);
  if (left === 0) return 0;
  if (!goal.monthly || goal.monthly <= 0) return null;
  return Math.ceil(left / goal.monthly);
}
