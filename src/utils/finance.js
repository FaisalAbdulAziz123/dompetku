import { rp, clampDay, iso } from './format';

export const CATS = {
  out: ['Makan', 'Transport', 'Tagihan', 'Belanja', 'Hiburan', 'Kesehatan', 'Tabungan', 'Lainnya'],
  inn: ['Gaji', 'Bonus', 'Pemasukan lain'],
};
export const SUGGEST = { Makan: .25, Transport: .1, Tagihan: .15, Kesehatan: .05, Belanja: .08, Hiburan: .07, Lainnya: .1, Tabungan: .2 };
export const LEVEL = {
  ok: ['Aman', 'Uang cukup, tetap disiplin.'],
  warn: ['Waspada', 'Perlu mengencangkan ikat pinggang.'],
  bad: ['Kritis', 'Aktifkan mode bertahan.'],
};

// Siklus gajian: dari gajian terakhir (prev) sampai gajian berikutnya (next)
export function cycle(S, ref) {
  const p = S.payday;
  let next = clampDay(ref.getFullYear(), ref.getMonth(), p);
  if (next <= ref) next = clampDay(ref.getFullYear(), ref.getMonth() + 1, p);
  return { prev: clampDay(next.getFullYear(), next.getMonth() - 1, p), next };
}
export const balance = S => S.start + S.tx.reduce((a, t) => a + (t.type === 'in' ? t.amt : -t.amt), 0);
export const inCyc = (t, c) => { const [y, m, d] = t.date.split('-'); const x = new Date(+y, +m - 1, +d); return x >= c.prev && x < c.next; };
export function dueOf(b, c) {
  let d = clampDay(c.prev.getFullYear(), c.prev.getMonth(), b.day);
  if (d < c.prev || d >= c.next) d = clampDay(c.prev.getFullYear(), c.prev.getMonth() + 1, b.day);
  return d;
}
export const billKey = (b, c) => b.id + '@' + iso(c.prev);

// Total tagihan wajib yang belum dibayar sampai gajian berikutnya
export function mandatory(S, from, todayDate) {
  const c = cycle(S, from), real = iso(from) === iso(todayDate);
  return S.bills.reduce((a, b) => a + (!S.paid[billKey(b, c)] && (dueOf(b, c) >= from || real) ? b.amt : 0), 0);
}

// Jatah harian = (saldo - tagihan wajib) / sisa hari
export function calc(S, bal, days, m) {
  days = Math.max(1, days);
  const use = bal - m, daily = use / days, base = S.income > 0 ? S.income / 30 : 50000, r = daily / base;
  return { days, use, daily, m, lvl: use < 0 ? 'bad' : r >= .8 ? 'ok' : r >= .4 ? 'warn' : 'bad' };
}

export function tips(S, r) {
  const dd = Math.max(0, r.daily), d = rp(dd), t = [];
  if (r.use < 0) t.push(`Saldo kurang ${rp(-r.use)} untuk menutup tagihan wajib. Dahulukan tagihan yang kena denda atau putus layanan, minta keringanan atau tunda tagihan lain, dan cari tambahan penghasilan atau bantuan keluarga (hindari pinjol).`);
  if (r.lvl === 'bad') {
    t.push(`Mode bertahan, jatah ${d}/hari: makan ${rp(dd * .65)}, transport ${rp(dd * .25)}, cadangan ${rp(dd * .1)}.`);
    t.push('Masak sendiri dan bawa bekal, stop jajan dan kopi harian, tunda belanja non-esensial, hentikan langganan sementara.');
    t.push('Jual barang yang tidak terpakai atau ambil kerja sampingan kecil untuk menambah napas.');
  } else if (r.lvl === 'warn') {
    t.push(`Jatah ${d}/hari. Batasi hiburan dan jajan, pilih transport paling murah, dan catat setiap pengeluaran hari ini juga.`);
    t.push('Kalau hari ini belanja lebih dari jatah, potong jatah besok. Jangan dibiarkan menumpuk.');
  } else t.push(`Jatah ${d}/hari. Sisa yang tidak terpakai di akhir hari boleh dipindah ke tabungan.`);
  if (S.income > 0) t.push(`Begitu gajian, langsung sisihkan ${rp(S.income * .2)} (20%) ke tabungan dan bayar tagihan dulu, baru belanja.`);
  t.push('Simpan dana darurat minimal 3x pengeluaran bulanan agar tidak kehabisan di tengah bulan.');
  return t;
}

// ===== Mode bertahan hidup 7 hari =====
export const SURVIVAL_FLOOR = 25000; // batas minimum per hari (makan + transport)

export function survivalPlan(S, bal, from, days = 7) {
  const end = new Date(from.getFullYear(), from.getMonth(), from.getDate() + days);
  const c = cycle(S, from);
  // tagihan belum lunas yang jatuh tempo dalam 7 hari (termasuk yang sudah lewat)
  let bills = 0; const billList = [];
  [c, cycle(S, c.next)].forEach(cc => S.bills.forEach(b => {
    const d = dueOf(b, cc);
    if (!S.paid[billKey(b, cc)] && d < end) { bills += b.amt; billList.push({ name: b.name, amt: b.amt, date: d }); }
  }));
  const free = bal - bills;
  const reserve = Math.max(0, Math.round(free * .1)); // 10% dana cadangan darurat
  const usable = free - reserve;
  const perDay = usable / days;
  const daysToPay = Math.round((c.next - from) / 864e5);
  const floorDays = Math.floor(Math.max(0, free) / SURVIVAL_FLOOR);
  const lvl = usable < 0 ? 'bad' : perDay >= 40000 ? 'ok' : perDay >= SURVIVAL_FLOOR ? 'warn' : 'bad';
  const rows = []; let left = Math.max(0, usable);
  for (let i = 0; i < days; i++) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i);
    left -= Math.max(0, perDay);
    rows.push({ key: iso(d), date: d, quota: Math.max(0, perDay), left: Math.max(0, left) });
  }
  return { days, bills, billList, reserve, usable, perDay, daysToPay, floorDays, lvl, rows };
}
