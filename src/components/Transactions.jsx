import { useState } from 'react';
import { rp, fd, iso, parse, today } from '../utils/format';
import { CATS } from '../utils/finance';

export default function Transactions({ S, update }) {
  const [f, setF] = useState({ type: 'out', amt: '', cat: CATS.out[0], date: iso(today()), note: '' });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));
  const list = [...S.tx].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, 60);
  const add = () => {
    const a = +f.amt;
    if (!(a > 0)) return alert('Isi jumlah lebih dari 0.');
    update(n => n.tx.push({ id: Date.now() + Math.floor(Math.random() * 999), type: f.type, amt: a, cat: f.cat, date: f.date || iso(today()), note: f.note }));
    setF(p => ({ ...p, amt: '', note: '' }));
  };
  return (
    <>
      <div className="card">
        <h2>Catat transaksi</h2>
        <div className="row">
          <label>Jenis<select value={f.type} onChange={e => setF(p => ({ ...p, type: e.target.value, cat: CATS[e.target.value === 'in' ? 'inn' : 'out'][0] }))}><option value="out">Pengeluaran</option><option value="in">Pemasukan</option></select></label>
          <label>Jumlah (Rp)<input type="number" inputMode="numeric" min="0" value={f.amt} onChange={e => set('amt', e.target.value)} /></label>
          <label>Kategori<select value={f.cat} onChange={e => set('cat', e.target.value)}>{CATS[f.type === 'in' ? 'inn' : 'out'].map(x => <option key={x}>{x}</option>)}</select></label>
          <label>Tanggal<input type="date" value={f.date} onChange={e => set('date', e.target.value)} /></label>
          <label>Catatan<input placeholder="mis. makan siang" value={f.note} onChange={e => set('note', e.target.value)} /></label>
          <button className="b" onClick={add}>Simpan transaksi</button>
        </div>
      </div>
      <div className="card">
        <h2>Riwayat terbaru</h2>
        {list.length ? list.map(t => (
          <div className="li" key={t.id}>
            <span>{t.cat}{t.note ? ' · ' + t.note : ''}<small>{fd(parse(t.date))}</small></span>
            <span className={t.type === 'in' ? 'inc' : 'exp'}>{t.type === 'in' ? '+' : '-'}{rp(t.amt)} <button className="g" onClick={() => update(n => { n.tx = n.tx.filter(x => x.id !== t.id); })}>Hapus</button></span>
          </div>
        )) : <p className="empty">Belum ada transaksi. Catat pengeluaran pertama Anda di atas.</p>}
      </div>
    </>
  );
}
