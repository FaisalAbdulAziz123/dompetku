import { useState, useEffect } from 'react';

const KEY = 'dompetku-v1';
const INIT = { income: 0, payday: 25, start: 0, tx: [], bills: [], budget: {}, paid: {}, survDone: {} };

export function useStore() {
  const [S, setS] = useState(() => {
    try { const r = localStorage.getItem(KEY); return r ? { ...INIT, ...JSON.parse(r) } : INIT; } catch { return INIT; }
  });
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* abaikan */ } }, [S]);
  // update(fn): fn memodifikasi salinan state
  const update = fn => setS(p => { const n = structuredClone(p); fn(n); return n; });
  const reset = () => setS(INIT);
  return { S, update, reset };
}
