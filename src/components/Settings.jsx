import { useState } from 'react';

export default function Settings({ S, update, reset, done }) {
  const [f, setF] = useState({ income: S.income || '', payday: S.payday, start: S.start || '' });
  const save = () => {
    update(n => { n.income = +f.income || 0; n.payday = Math.min(31, Math.max(1, +f.payday || 25)); n.start = +f.start || 0; });
    done();
  };
  const exportCSV = () => {
    const rows = [['tanggal', 'jenis', 'kategori', 'jumlah', 'catatan'], ...S.tx.map(t => [t.date, t.type === 'in' ? 'masuk' : 'keluar', t.cat, t.amt, '"' + (t.note || '').replace(/"/g, '""') + '"'])];
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([rows.map(r => r.join(',')).join('\n')], { type: 'text/csv' }));
    a.download = 'transaksi.csv'; a.click();
  };
  return (
    <>
      <div className="card">
        <h2>Pengaturan dasar</h2>
        <div className="row">
          <label>Gaji bulanan (Rp)<input type="number" inputMode="numeric" value={f.income} onChange={e => setF({ ...f, income: e.target.value })} /></label>
          <label>Tanggal gajian<input type="number" min="1" max="31" value={f.payday} onChange={e => setF({ ...f, payday: e.target.value })} /></label>
          <label>Saldo awal sebelum transaksi tercatat (Rp)<input type="number" inputMode="numeric" value={f.start} onChange={e => setF({ ...f, start: e.target.value })} /></label>
        </div>
        <button className="b" onClick={save}>Simpan pengaturan</button>
      </div>
      <div className="card">
        <h2>Data</h2>
        <p className="sub">Data tersimpan di browser perangkat ini saja.</p>
        <div className="row">
          <button className="g" onClick={exportCSV}>Unduh transaksi (CSV)</button>
          <button className="g" onClick={() => { if (confirm('Hapus semua data? Tindakan ini tidak bisa dibatalkan.')) reset(); }}>Hapus semua data</button>
        </div>
      </div>
    </>
  );
}
