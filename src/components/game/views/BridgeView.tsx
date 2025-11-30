export function BridgeView() {
  return (
    <div className="bridge-view">
      <h1>Hello Bridge</h1>
      <p className="muted small">Command deck online. Awaiting directives.</p>
      <div className="bridge-panels">
        <div className="panel">
          <p className="eyebrow">Ship Status</p>
          <p className="muted">Fuel: 5%</p>
          <p className="muted">Entropy levels stable</p>
        </div>
        <div className="panel">
          <p className="eyebrow">Mission</p>
          <p className="muted">Awaiting Markov projections from Lab</p>
        </div>
        <div className="panel">
          <p className="eyebrow">Sensors</p>
          <p className="muted">Surface packets: pending</p>
          <p className="muted">Graph input queue: idle</p>
        </div>
        <div className="panel">
          <p className="eyebrow">Alerts</p>
          <p className="muted">Priority: RED — check notifications</p>
        </div>
        <div className="panel">
          <p className="eyebrow">Crew</p>
          <p className="muted">Bridge crew standing by</p>
          <p className="muted">Lab crew waiting tasks</p>
        </div>
      </div>
    </div>
  );
}
