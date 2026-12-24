import { buildSnapshotJson, finishEditAndResumeDetect, notify, useStore } from '../store';

export function JsonPage() {
  const s = useStore();
  const snap = buildSnapshotJson();
  const text = JSON.stringify(snap, null, 2);

  return (
    <div className="page-pad page-fill">
      {s.frozenDuringEdit && (
        <div className="freeze-bar" style={{ borderRadius: 8 }}>
          <span>
            ❄ <b>FROZEN SNAPSHOT ({s.frozenAt})</b> — prior <code>snapshot.json</code> values are preserved intact while you edit in Scene Editor.
          </span>
          <button className="btn sm ok-btn" onClick={() => finishEditAndResumeDetect()}>
            ▶ Finish &amp; Resume Live JSON
          </button>
        </div>
      )}
      <div className="box fill-box">
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 10 }}>
          <div>
            <h3 style={{ margin: 0 }}>
              {s.frozenDuringEdit ? 'Snapshot Output (Frozen Preset Kept)' : 'Live Snapshot Output'}
            </h3>
            <span className="sub">
              Written atomically to <code>%LOCALAPPDATA%\ROVAnalyzer\Live\snapshot.json</code>
            </span>
          </div>
          <button
            className="btn pri sm"
            onClick={() => {
              navigator.clipboard?.writeText(text).then(
                () => notify('Copied JSON snapshot'),
                () => notify('Copy unavailable'),
              );
            }}
          >
            Copy JSON
          </button>
        </div>
        <pre className="json-pre">{text}</pre>
      </div>
    </div>
  );
}
