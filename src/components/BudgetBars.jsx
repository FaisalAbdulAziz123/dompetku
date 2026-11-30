import { rp } from '../utils/format';
import { CATS, inCyc } from '../utils/finance';

export default function BudgetBars({ S, c }) {
  const sp = {};
  S.tx.filter(t => t.type === 'out' && inCyc(t, c)).forEach(t => { sp[t.cat] = (sp[t.cat] || 0) + t.amt; });
  const rows = CATS.out.filter(k => sp[k] || S.budget[k]);
  if (!rows.length) return <p className="empty">Belum ada pengeluaran. Catat di tab Transaksi.</p>;
  return rows.map(k => {
    const s = sp[k] || 0, l = S.budget[k] || 0, p = l ? Math.min(100, s / l * 100) : 100;
    const cl = l && s > l ? 'x' : l && s > l * .8 ? 'w' : '';
    return (
      <div key={k} style={{ marginBottom: 10 }}>
        <div className="li" style={{ border: 0, padding: 0 }}><span>{k}</span><span>{rp(s)}{l ? ' / ' + rp(l) : ''}</span></div>
        <div className={'bar ' + cl}><i style={{ width: p + '%' }} /></div>
      </div>
    );
  });
}
