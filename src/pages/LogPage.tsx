import { addLog, emit, notify, useStore } from '../store';

export function LogPage() {
  const s = useStore();
  const text = s.logs.map(l => `[${l.time}] ${l.text}`).join('\n');

  return (
    <div className="page-pad page-fill">
      <div className="box fill-box">
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
          <h3 style={{ margin: 0 }}>Event &amp; TM Sync Log</h3>
          <div className="row" style={{ gap: 6 }}>
            <button
              className="btn sm ghost"
              onClick={() => {
                addLog('tm', 'Heartbeat: detect_status.json checked by Tournament Manager');
                emit();
              }}
            >
              Ping TM Heartbeat
            </button>
            <button
              className="btn sm"
              onClick={() => {
                navigator.clipboard?.writeText(text).then(
                  () => notify('Copied log'),
                  () => notify('Copy unavailable'),
                );
              }}
            >
              Copy Log
            </button>
            <button
              className="btn sm dng"
              onClick={() => {
                s.logs = [];
                emit();
              }}
            >
              Clear
            </button>
          </div>
        </div>

        {s.logs.length === 0 ? (
          <div className="empty-msg">Log is empty.</div>
        ) : (
          <div className="log-list">
            {s.logs.map(l => (
              <div key={l.id} className={`log-row log-${l.kind}`}>
                <span className="log-t">[{l.time}]</span>
                <span>{l.text}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
