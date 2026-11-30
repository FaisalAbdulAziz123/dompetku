import { useState } from 'react';
import { rp, fd, iso, today } from '../utils/format';
import { balance, survivalPlan, LEVEL, SURVIVAL_FLOOR } from '../utils/finance';

const MENU = {
  low: ['Nasi + telur dadar + tumis kangkung', 'Nasi + tempe atau tahu goreng + sambal', 'Mie instan + telur + sawi (maksimal 2x seminggu)'],
  mid: ['Nasi + telur balado + sayur bening', 'Nasi + ayam goreng + lalapan', 'Nasi goreng telur + timun'],
  hi: ['Nasi + ayam + sayur sop', 'Soto atau bakso porsi biasa', 'Nasi + ikan + sayur + pisang'],
};
const TIPS = [
  'Belanja bahan di pasar sekali di awal minggu, masak sekaligus untuk 2 hari.',
  'Bawa bekal dan botol minum dari rumah, jangan beli minuman kemasan.',
  'Pilih transport termurah, jalan kaki untuk jarak dekat, gabung berangkat bareng teman.',
  'Tunda semua belanja non-pokok dan hentikan langganan sementara.',
  'Catat setiap pengeluaran di tab Transaksi supaya sisa jatah hari ini selalu akurat.',
];

export default function Survival({ S, update }) {
  const t0 = today(), auto = Math.max(0, Math.round(balance(S)));
  const [custom, setCustom] = useState('');
  const bal = custom === '' ? auto : +custom;
  const p = survivalPlan(S, bal, t0);
  const dd = Math.max(0, p.perDay), makan = dd * .65;
  const tier = makan < 15000 ? 'low' : makan < 25000 ? 'mid' : 'hi';
  const spentToday = S.tx.filter(t => t.type === 'out' && t.date === iso(t0)).reduce((a, t) => a + t.amt, 0);
  const todayLeft = dd - spentToday;
  const doneCount = p.rows.filter(r => S.survDone?.[r.key]).length;

  return (
    <>
      <div className="card">
        <h2>Mode bertahan hidup 7 hari</h2>
        <p className="sub">Rencana pengeluaran seminggu ke depan dari uang yang tersisa, sudah dikurangi tagihan yang jatuh tempo dan dana cadangan 10%.</p>
        <div className="row">
          <label>Uang yang tersedia (Rp)<input type="number" inputMode="numeric" placeholder={String(auto)} value={custom} onChange={e => setCustom(e.target.value)} /></label>
          <button className="g" onClick={() => setCustom('')}>Pakai saldo saat ini</button>
        </div>
      </div>

      <div className="card hero">
        <span className={'pill ' + p.lvl}>{LEVEL[p.lvl][0]}</span>
        <p className="sub" style={{ margin: '10px 0 0' }}>Jatah maksimal per hari selama 7 hari</p>
        <div className="big">{rp(dd)}</div>
        <p className="sub" style={{ margin: '4px 0 0' }}>{rp(bal)} dikurangi tagihan {rp(p.bills)} dan cadangan {rp(p.reserve)} = {rp(p.usable)}.</p>
        {p.usable < 0 && <p className="exp">Uang tidak cukup menutup tagihan minggu ini. Hubungi pemberi tagihan untuk minta keringanan atau tunda, dan cari tambahan pemasukan.</p>}
      </div>

      <div className="grid" style={{ marginBottom: 12 }}>
        <div className="stat"><small>Tagihan jatuh tempo 7 hari</small><b>{rp(p.bills)}</b></div>
        <div className="stat"><small>Dana cadangan darurat</small><b>{rp(p.reserve)}</b></div>
        <div className="stat"><small>Bertahan di batas minimum {rp(SURVIVAL_FLOOR)}/hari</small><b>{p.floorDays} hari</b></div>
        <div className="stat"><small>Sisa hari ke gajian</small><b>{p.daysToPay} hari</b></div>
      </div>

      {p.daysToPay > 7 && (
        <div className="card"><span className="pill warn">Perlu perhatian</span>
          <p style={{ margin: '8px 0 0' }}>Gajian masih {p.daysToPay} hari lagi, jadi ada {p.daysToPay - 7} hari setelah minggu ini. Di batas minimum {rp(SURVIVAL_FLOOR)}/hari uang Anda bertahan {p.floorDays} hari, {p.floorDays >= p.daysToPay ? 'cukup sampai gajian.' : `kurang ${p.daysToPay - p.floorDays} hari. Siapkan tambahan sekitar ${rp((p.daysToPay - p.floorDays) * SURVIVAL_FLOOR)} atau kurangi jatah lagi.`}</p></div>
      )}

      <div className="card">
        <h2>Jatah hari ini</h2>
        <div className="row" style={{ marginBottom: 0 }}>
          <div className="stat" style={{ flex: 1 }}><small>Jatah</small><b>{rp(dd)}</b></div>
          <div className="stat" style={{ flex: 1 }}><small>Sudah terpakai</small><b className="exp">{rp(spentToday)}</b></div>
          <div className="stat" style={{ flex: 1 }}><small>Sisa hari ini</small><b className={todayLeft < 0 ? 'exp' : 'inc'}>{rp(todayLeft)}</b></div>
        </div>
        <p className="sub" style={{ margin: '8px 0 0' }}>Pembagian: makan {rp(dd * .65)}, transport {rp(dd * .25)}, cadangan {rp(dd * .1)}.{todayLeft < 0 ? ' Jatah hari ini terlewati, kurangi jatah besok.' : ''}</p>
      </div>

      <div className="card"><h2>Ide menu hemat</h2><ul className="t">{MENU[tier].map(x => <li key={x}>{x}</li>)}</ul>
        <h2 style={{ marginTop: 12 }}>Tips seminggu</h2><ul className="t">{TIPS.map(x => <li key={x}>{x}</li>)}</ul></div>

      <div className="card">
        <h2>Rencana harian ({doneCount}/7 hari terlewati)</h2>
        <div className="scroll"><table>
          <thead><tr><th>Tanggal</th><th>Jatah</th><th>Sisa dana</th><th>Lolos</th></tr></thead>
          <tbody>{p.rows.map(r => (
            <tr key={r.key}><td>{fd(r.date)}</td><td>{rp(r.quota)}</td><td>{rp(r.left)}</td>
              <td><input type="checkbox" style={{ width: 'auto' }} checked={!!S.survDone?.[r.key]} onChange={e => update(n => { n.survDone = n.survDone || {}; n.survDone[r.key] = e.target.checked; })} /></td></tr>
          ))}</tbody></table></div>
      </div>
    </>
  );
}
