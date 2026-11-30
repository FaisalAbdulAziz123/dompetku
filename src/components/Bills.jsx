import { useState } from 'react';
import { rp, fd, iso, today } from '../utils/format';
import { cycle, dueOf, billKey } from '../utils/finance';

export default function Bills({ S, update }) {
  const [f, setF] = useState({ name: '', amt: '', day: 1 });
  const c = cycle(S, today());
  const add = () => {
    const a = +f.amt, n = f.name.trim(), d = Math.min(31, Math.max(1, +f.day || 1));
    if (!n || !(a > 0)) return alert('Isi nama dan jumlah tagihan.');
    update(s => s.bills.push({ id: Date.now(), name: n, amt: a, day: d }));
    setF({ name: '', amt: '', day: 1 });
  };
  const pay = b => update(s => {
    s.paid[billKey(b, c)] = 1;
    s.tx.push({ id: Date.now(), type: 'out', amt: b.amt, cat: 'Tagihan', date: iso(today()), note: b.name });
  });
  return (
    <div className="card">
      <h2>Tagihan tetap bulanan</h2>
      <p className="sub">Kos, listrik, cicilan, internet, dan sejenisnya. Tagihan yang belum dibayar otomatis dicadangkan dari saldo.</p>
      <div className="row">
        <label>Nama<input placeholder="mis. Listrik" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></label>
        <label>Jumlah (Rp)<input type="number" inputMode="numeric" value={f.amt} onChange={e => setF({ ...f, amt: e.target.value })} /></label>
        <label>Jatuh tempo (tanggal)<input type="number" min="1" max="31" value={f.day} onChange={e => setF({ ...f, day: e.target.value })} /></label>
        <button className="b" onClick={add}>Tambah tagihan</button>
      </div>
      {S.bills.length ? S.bills.map(b => (
        <div className="li" key={b.id}>
          <span>{b.name}<small>Jatuh tempo {fd(dueOf(b, c))} · {rp(b.amt)}</small></span>
          <span>
            {S.paid[billKey(b, c)] ? <span className="pill ok">Lunas</span> : <button className="b" onClick={() => pay(b)}>Bayar</button>}{' '}
            <button className="g" onClick={() => update(s => { s.bills = s.bills.filter(x => x.id !== b.id); })}>Hapus</button>
          </span>
        </div>
      )) : <p className="empty">Belum ada tagihan. Tambahkan tagihan rutin Anda.</p>}
    </div>
  );
}
