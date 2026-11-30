import { rp, fd, iso, today } from '../utils/format';
import { cycle, balance, mandatory, calc, tips, inCyc, LEVEL } from '../utils/finance';
import BudgetBars from './BudgetBars';

export default function Home({ S, go }) {
  const t0 = today(), c = cycle(S, t0), b = balance(S);
  const days = Math.round((c.next - t0) / 864e5), m = mandatory(S, t0, t0), r = calc(S, b, days, m);
  const ct = S.tx.filter(t => inCyc(t, c));
  const sum = type => ct.filter(t => t.type === type).reduce((a, t) => a + t.amt, 0);
  const spentToday = S.tx.filter(t => t.type === 'out' && t.date === iso(t0)).reduce((a, t) => a + t.amt, 0);
  return (
    <>
      <div className="card hero">
        <span className={'pill ' + r.lvl}>{LEVEL[r.lvl][0]}</span> <span className="sub">{LEVEL[r.lvl][1]}</span>
        <p className="sub" style={{ margin: '10px 0 0' }}>Jatah belanja per hari sampai gajian</p>
        <div className="big">{rp(Math.max(0, r.daily))}</div>
        <p className="sub" style={{ margin: '4px 0 0' }}>{days} hari lagi sampai gajian ({fd(c.next)}). Saldo {rp(b)}, dikurangi tagihan wajib {rp(m)}.</p>
        {r.daily > 0 && spentToday > r.daily && <p className="exp">Pengeluaran hari ini {rp(spentToday)} sudah melewati jatah. Kurangi jatah besok sebesar {rp(spentToday - r.daily)}.</p>}
      </div>
      <div className="grid" style={{ marginBottom: 12 }}>
        <div className="stat"><small>Saldo sekarang</small><b>{rp(b)}</b></div>
        <div className="stat"><small>Masuk (siklus ini)</small><b className="inc">{rp(sum('in'))}</b></div>
        <div className="stat"><small>Keluar (siklus ini)</small><b className="exp">{rp(sum('out'))}</b></div>
        <div className="stat"><small>Tagihan belum dibayar</small><b>{rp(m)}</b></div>
      </div>
      {r.lvl !== 'ok' && <div className="card"><h2>Uang mulai menipis?</h2><p className="sub">Dapatkan rencana hemat 7 hari ke depan dari saldo yang ada.</p><button className="b" onClick={() => go('surv')}>Aktifkan mode bertahan 7 hari</button></div>}
      <div className="card"><h2>Saran untuk Anda</h2><ul className="t">{tips(S, r).map((x, i) => <li key={i}>{x}</li>)}</ul></div>
      <div className="card"><h2>Pengeluaran per kategori (siklus ini)</h2><BudgetBars S={S} c={c} /></div>
    </>
  );
}
