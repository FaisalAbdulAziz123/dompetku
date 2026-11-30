import { rp, today } from '../utils/format';
import { CATS, SUGGEST, cycle } from '../utils/finance';
import BudgetBars from './BudgetBars';

export default function Budget({ S, update }) {
  const apply = () => {
    if (!(S.income > 0)) return alert('Isi gaji bulanan di tab Pengaturan dulu.');
    update(n => { CATS.out.forEach(k => { n.budget[k] = Math.round(S.income * SUGGEST[k] / 1000) * 1000; }); });
  };
  return (
    <>
      <div className="card">
        <h2>Batas anggaran per kategori</h2>
        <p className="sub">Batas untuk satu siklus gajian. Pendapatan {rp(S.income)}.</p>
        <button className="g" onClick={apply} style={{ marginBottom: 10 }}>Isi otomatis dengan saran 50/30/20</button>
        {CATS.out.map(k => (
          <div className="row" key={k}>
            <label>{k}<input type="number" inputMode="numeric" value={S.budget[k] || ''} onChange={e => update(n => { n.budget[k] = +e.target.value; })} /></label>
          </div>
        ))}
      </div>
      <div className="card"><h2>Progres siklus ini</h2><BudgetBars S={S} c={cycle(S, today())} /></div>
    </>
  );
}
