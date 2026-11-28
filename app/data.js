// Seed figures for the Hartono household, November 2026.
// Everything here is a starting point: the tracker, planner and savings pages
// let the household change every number, and the dashboard recomputes from them.
// Amounts are Indonesian rupiah.

export const HOUSEHOLD = {
  name: 'The Hartono Family',
  members: 'Dedi & Sari, with two children (9 and 6)',
  city: 'Bekasi, Indonesia',
  month: 'November 2026',
};

export const INCOMES = [
  { label: 'Dedi — salary', amount: 8500000 },
  { label: 'Sari — online shop', amount: 4000000 },
];

export const CATEGORIES = [
  { id: 'home', label: 'Rent & utilities', color: '#1d4d3b', need: true },
  { id: 'groceries', label: 'Groceries & market', color: '#2e7d5b', need: true },
  { id: 'transport', label: 'Transport & fuel', color: '#c98a2e', need: true },
  { id: 'school', label: 'School & children', color: '#7a5fb0', need: true },
  { id: 'food', label: 'Eating out & snacks', color: '#c96f3f', need: false },
  { id: 'health', label: 'Health & pharmacy', color: '#3f7d96', need: true },
  { id: 'fun', label: 'Fun & leisure', color: '#b0486e', need: false },
  { id: 'savings', label: 'Savings first', color: '#4a7c2f', need: true },
  { id: 'misc', label: 'Everything else', color: '#8a8a7a', need: false },
];

// Monthly plan: what the family means to spend in each bucket.
export const PLAN = {
  home: 3500000,
  groceries: 2400000,
  transport: 900000,
  school: 1200000,
  food: 800000,
  health: 500000,
  fun: 600000,
  savings: 2100000,
  misc: 500000,
};

// What the family actually spent so far this month (1–27 Nov 2026).
// Total: Rp 6.727.000.
export const EXPENSES = [
  { id: 'e01', date: '2026-11-01', label: 'House rent — November', category: 'home', amount: 2800000 },
  { id: 'e02', date: '2026-11-01', label: 'Electricity token (PLN)', category: 'home', amount: 200000 },
  { id: 'e03', date: '2026-11-02', label: 'Weekly market — rice, vegetables, eggs', category: 'groceries', amount: 385000 },
  { id: 'e04', date: '2026-11-02', label: 'Pertalite fuel — motorbike', category: 'transport', amount: 50000 },
  { id: 'e05', date: '2026-11-03', label: 'School lunch money — week 1', category: 'school', amount: 150000 },
  { id: 'e06', date: '2026-11-04', label: 'Chicken, tofu & tempeh', category: 'groceries', amount: 142000 },
  { id: 'e07', date: '2026-11-05', label: 'Water bill (PDAM)', category: 'home', amount: 118000 },
  { id: 'e08', date: '2026-11-06', label: 'Dinner out — warteg with the kids', category: 'food', amount: 86000 },
  { id: 'e09', date: '2026-11-08', label: 'Weekly market — fruit & cooking oil', category: 'groceries', amount: 296000 },
  { id: 'e10', date: '2026-11-09', label: 'School books & stationery', category: 'school', amount: 212000 },
  { id: 'e11', date: '2026-11-10', label: 'Paracetamol & vitamins', category: 'health', amount: 64000 },
  { id: 'e12', date: '2026-11-11', label: 'Pertalite fuel — motorbike', category: 'transport', amount: 50000 },
  { id: 'e13', date: '2026-11-12', label: 'Internet (home Wi-Fi)', category: 'home', amount: 275000 },
  { id: 'e14', date: '2026-11-14', label: 'Weekly market — rice & fish', category: 'groceries', amount: 341000 },
  { id: 'e15', date: '2026-11-15', label: 'Cinema tickets — family Sunday', category: 'fun', amount: 180000 },
  { id: 'e16', date: '2026-11-16', label: 'School lunch money — week 2', category: 'school', amount: 150000 },
  { id: 'e17', date: '2026-11-17', label: 'Gas cylinder refill (LPG 3 kg)', category: 'home', amount: 21000 },
  { id: 'e18', date: '2026-11-18', label: 'Pertalite fuel — motorbike', category: 'transport', amount: 50000 },
  { id: 'e19', date: '2026-11-19', label: 'Groceries — milk & bread', category: 'groceries', amount: 128000 },
  { id: 'e20', date: '2026-11-20', label: 'Dentist check-up — Sari', category: 'health', amount: 175000 },
  { id: 'e21', date: '2026-11-21', label: 'Weekly market — vegetables & eggs', category: 'groceries', amount: 274000 },
  { id: 'e22', date: '2026-11-22', label: 'Birthday gift — nephew', category: 'misc', amount: 100000 },
  { id: 'e23', date: '2026-11-23', label: 'School lunch money — week 3', category: 'school', amount: 150000 },
  { id: 'e24', date: '2026-11-24', label: 'Mobile data top-up — both phones', category: 'misc', amount: 110000 },
  { id: 'e25', date: '2026-11-25', label: 'Bakso night — family treat', category: 'food', amount: 74000 },
  { id: 'e26', date: '2026-11-26', label: 'Pertalite fuel — motorbike', category: 'transport', amount: 50000 },
  { id: 'e27', date: '2026-11-27', label: 'Groceries — cooking oil & spices', category: 'groceries', amount: 96000 },
];

export const GOALS = [
  { id: 'g1', name: 'Emergency fund — 3 months of needs', target: 30000000, saved: 18750000, monthly: 1200000, note: 'Kept in a separate savings account, never touched for treats.' },
  { id: 'g2', name: 'Children’s education fund', target: 12000000, saved: 4800000, monthly: 600000, note: 'For next school year’s entrance and books.' },
  { id: 'g3', name: 'Family holiday — Bali, 4 days', target: 8000000, saved: 3200000, monthly: 500000, note: 'Train tickets, a family room and meals, no flights.' },
  { id: 'g4', name: 'New motorbike — down payment', target: 6000000, saved: 1500000, monthly: 300000, note: 'The old bike is 11 years old and drinks oil.' },
];

// The 50 / 30 / 20 rule, explained with this family’s own numbers.
export const SPLIT_RULE = { needs: 50, wants: 30, savings: 20 };

export const GUIDES = [
  {
    id: 'pay-yourself',
    title: 'Pay yourself first, on payday',
    body: 'Move the savings amount the morning the salary lands — Rp 2.100.000 for this family — before any spending starts. Money that stays in the spending account gets spent; money that left the account is already saved. Set the transfer to repeat every 1st of the month so willpower is never involved.',
    figure: 'Rp 2.100.000 moved on the 1st = Rp 25.200.000 saved in a year.',
  },
  {
    id: 'market-list',
    title: 'Shop the market with a list, once a week',
    body: 'One weekly market trip with a written list costs this family about Rp 300.000. Daily unplanned trips to the minimarket add up to Rp 60.000–90.000 a day in snacks and extras nobody planned. Four planned trips a month beat twenty unplanned ones by roughly Rp 500.000.',
    figure: '4 planned trips ≈ Rp 1.200.000 / month. 20 unplanned trips ≈ Rp 1.700.000.',
  },
  {
    id: 'envelope',
    title: 'Give fun money its own envelope',
    body: 'Fun is not the enemy of a budget — surprise spending is. Rp 600.000 a month in a separate envelope (or e-wallet) for cinema, bakso nights and treats means the family enjoys itself without ever raiding the grocery money. When the envelope is empty, fun waits until next month.',
    figure: 'Rp 600.000 / month = Rp 150.000 a week of guilt-free fun.',
  },
  {
    id: 'three-months',
    title: 'Three months of needs is enough to start',
    body: 'An emergency fund does not need to be a year of salary. Three months of needs — rent, food, transport, health — is about Rp 21.900.000 for this family, and they are already at Rp 18.750.000. Once it is full, that Rp 1.200.000 a month can roll into the education fund instead.',
    figure: 'Needs ≈ Rp 7.300.000 / month → 3 months ≈ Rp 21.900.000.',
  },
  {
    id: 'track-small',
    title: 'Track the small leaks, not just the big bills',
    body: 'Rent is fixed and obvious. The leaks are Rp 21.000 for gas, Rp 50.000 for fuel, Rp 64.000 for medicine, Rp 110.000 for data — each too small to notice, together Rp 395.000 this month alone. Writing down every expense for 30 days, even the tiny ones, is how this family found money they did not know they were losing.',
    figure: 'Small leaks found in November: Rp 395.000 and counting.',
  },
  {
    id: 'one-change',
    title: 'Change one thing a month, not ten',
    body: 'Budgets fail when everything changes at once. Pick the single biggest gap — this month it is groceries at 69% of plan with a week to go — fix only that, and let the win carry into next month. A budget that survives is worth more than a perfect one that lasts a week.',
    figure: 'Groceries: Rp 1.662.000 spent of Rp 2.400.000 planned.',
  },
];
