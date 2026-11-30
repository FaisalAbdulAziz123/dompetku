export default function Nav({ tabs, tab, setTab }) {
  return (
    <nav>
      {tabs.map(([k, n]) => <button key={k} className={k === tab ? 'on' : ''} onClick={() => setTab(k)}>{n}</button>)}
    </nav>
  );
}
