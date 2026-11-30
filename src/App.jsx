import { useState } from 'react';
import { useStore } from './hooks/useStore';
import Nav from './components/Nav';
import Home from './components/Home';
import Transactions from './components/Transactions';
import Bills from './components/Bills';
import Budget from './components/Budget';
import Simulator from './components/Simulator';
import Settings from './components/Settings';
import Survival from './components/Survival';

const TABS = [['home', 'Ringkasan'], ['tx', 'Transaksi'], ['bill', 'Tagihan'], ['bud', 'Anggaran'], ['surv', 'Bertahan 7 hari'], ['sim', 'Simulasi sisa uang'], ['set', 'Pengaturan']];

export default function App() {
  const { S, update, reset } = useStore();
  const [tab, setTab] = useState(!S.income && !S.tx.length ? 'set' : 'home');
  const P = { S, update };
  return (
    <div className="wrap">
      <h1>Dompetku</h1>
      <p className="sub">Atur uang dari gajian ke gajian, supaya cukup sampai akhir.</p>
      <Nav tabs={TABS} tab={tab} setTab={setTab} />
      <main>
        {tab === 'home' && <Home {...P} go={setTab} />}
        {tab === 'tx' && <Transactions {...P} />}
        {tab === 'bill' && <Bills {...P} />}
        {tab === 'bud' && <Budget {...P} />}
        {tab === 'surv' && <Survival {...P} />}
        {tab === 'sim' && <Simulator {...P} />}
        {tab === 'set' && <Settings {...P} reset={reset} done={() => setTab('home')} />}
      </main>
    </div>
  );
}
