// Rupiah formatting and safe number parsing. One job: turn numbers into
// readable Indonesian rupiah and turn user input back into numbers.

export function formatIDR(amount) {
  const n = Math.round(Number(amount) || 0);
  return 'Rp ' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export function formatShort(amount) {
  const n = Number(amount) || 0;
  if (Math.abs(n) >= 1000000) {
    const v = n / 1000000;
    return 'Rp ' + (Number.isInteger(v) ? v : v.toFixed(1).replace('.', ',')) + ' jt';
  }
  if (Math.abs(n) >= 1000) return 'Rp ' + Math.round(n / 1000) + ' rb';
  return formatIDR(n);
}

export function formatPercent(value) {
  return (Math.round(value * 10) / 10).toString().replace('.', ',') + '%';
}

export function parseAmount(text) {
  if (typeof text !== 'string') return Number(text) || 0;
  const cleaned = text.replace(/[^0-9]/g, '');
  return cleaned === '' ? 0 : Number(cleaned);
}

export function formatDate(iso) {
  const d = new Date(iso + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function todayISO() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return d.getFullYear() + '-' + m + '-' + day;
}
