import { useState } from 'react';
import { rp, fd, iso, parse, today } from '../utils/format';
import { cycle, balance, mandatory, calc, tips, LEVEL } from '../utils/finance';

export default function Simulator({ S }) {
  const [bal, setBal] = useState(300000);
  const [from, setFrom] = useState(iso(today()));
  const [pay, setPay] = useState(iso(cycle(S, today()).next));
  const [mStr, setMStr] = useState(''); // kosong = otomatis dari daftar tagihan

  const f = parse(from), p = parse(pay), days = Math.round((p - f) / 864e5);
  const m = mStr === '' ? mandatory(S, f, today()) : +mStr;
  const r = days > 0 ? calc(S, +bal, days, m) : null;
  const dd = r ? Math.max(0, r.daily) : 0;

  const rows = [];
  if (r) { let left = Math.max(0, bal - m); for (let i = 0; i < Math.min(days, 62); i++) { left -= dd; rows.push([fd(new Date(f.getFullYear(), f.getMonth(), f.getDate() + i)), dd, left]); } }

  return (
    <>
      <div className="card">
        <h2>Uang tinggal sedikit? Hitung strategi bertahan</h2>
        <p className="sub">Masukkan sisa uang, tanggal hari ini, dan tanggal gajian berikutnya.</p>
        <div className="row">
          <label>Sisa uang (Rp)<input type="number" inputMode="numeric" value={bal} onChange={e => setBal(e.target.value)} /></label>
          <label>Tanggal hari ini<input type="date" value={from} onChange={e => setFrom(e.target.value)} /></label>
          <label>Gajian berikutnya<input type="date" value={pay} onChange={e => setPay(e.target.value)} /></label>
          <label>Tagihan wajib tersisa (Rp)<input type="number" inputMode="numeric" placeholder={String(m)} value={mStr} onChange={e => setMStr(e.target.value)} /></label>
        </div>
        <div className="row">
          <button className="g" onClick={() => setBal(300000)}>Contoh: sisa Rp300.000</button>
          <button className="g" onClick={() => { setBal(Math.max(0, Math.round(balance(S)))); setMStr(''); }}>Pakai saldo saat ini</button>
        </div>
      </div>
      {!r ? <div className="card"><p className="exp">Tanggal gajian harus setelah tanggal hari ini.</p></div> : (
        <>
          <div className="card hero">
            <span className={'pill ' + r.lvl}>{LEVEL[r.lvl][0]}</span>
            <p className="sub" style={{ margin: '10px 0 0' }}>Jatah maksimal per hari selama {days} hari</p>
            <div className="big">{rp(dd)}</div>
            <p className="sub" style={{ margin: '4px 0 0' }}>{rp(+bal)} dikurangi tagihan wajib {rp(m)} = {rp(r.use)} yang bisa dipakai.</p>
          </div>
          <div className="grid" style={{ marginBottom: 12 }}>
            <div className="stat"><small>Makan (65%)</small><b>{rp(dd * .65)}</b></div>
            <div className="stat"><small>Transport (25%)</small><b>{rp(dd * .25)}</b></div>
            <div className="stat"><small>Cadangan darurat (10%)</small><b>{rp(dd * .1)}</b></div>
          </div>
          <div className="card"><h2>Strategi</h2><ul className="t">{tips(S, r).map((x, i) => <li key={i}>{x}</li>)}</ul></div>
          <div className="card"><h2>Rencana harian</h2>
            <div className="scroll"><table><thead><tr><th>Tanggal</th><th>Jatah</th><th>Sisa setelah jatah</th></tr></thead>
              <tbody>{rows.map((x, i) => <tr key={i}><td>{x[0]}</td><td>{rp(x[1])}</td><td>{rp(x[2])}</td></tr>)}</tbody></table></div>
          </div>
        </>
      )}
    </>
  );
}
