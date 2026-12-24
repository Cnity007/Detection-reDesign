import { addLog, emit, notify, resetAllDemo, useStore } from '../store';

export function SettingsPage() {
  const s = useStore();
  const st = s.settings;
  const upd = (fn: () => void) => {
    fn();
    emit();
  };

  return (
    <div className="page-pad">
      <div className="settings-cols">
        <div className="box">
        <h3>Capture Source</h3>
        <div className="set-grid">
          <label>Source Mode</label>
          <select
            className="field"
            value={st.sourceMode}
            onChange={e => upd(() => (st.sourceMode = e.target.value as 'window' | 'video'))}
          >
            <option value="window">Live Window (LDPlayer / Capture)</option>
            <option value="video">Video File (Testing)</option>
          </select>

          <label>Window Title</label>
          <input
            className="field"
            value={st.windowTitle}
            onChange={e => upd(() => (st.windowTitle = e.target.value))}
          />

          <label>Capture Method</label>
          <select
            className="field"
            value={st.captureMethod}
            onChange={e => upd(() => (st.captureMethod = e.target.value as typeof st.captureMethod))}
          >
            <option value="ScreenRegion">ScreenRegion (safest)</option>
            <option value="BitBlt">BitBlt</option>
            <option value="PrintWindow">PrintWindow</option>
          </select>

          <label>Game Picture Area</label>
          <label className="switch">
            <input
              type="checkbox"
              checked={st.gameAreaAuto}
              onChange={e => upd(() => (st.gameAreaAuto = e.target.checked))}
            />
            <span>Find inner game area automatically (crop titlebar/toolbars)</span>
          </label>

          <label>Manual Crop (px)</label>
          <div className="row" style={{ gap: 8 }}>
            <input type="number" className="field sm" style={{ width: 65 }} value={st.cropLeft} onChange={e => upd(() => (st.cropLeft = +e.target.value || 0))} title="Left" />
            <input type="number" className="field sm" style={{ width: 65 }} value={st.cropTop} onChange={e => upd(() => (st.cropTop = +e.target.value || 0))} title="Top" />
            <input type="number" className="field sm" style={{ width: 65 }} value={st.cropRight} onChange={e => upd(() => (st.cropRight = +e.target.value || 0))} title="Right" />
            <input type="number" className="field sm" style={{ width: 65 }} value={st.cropBottom} onChange={e => upd(() => (st.cropBottom = +e.target.value || 0))} title="Bottom" />
          </div>
        </div>
      </div>

      <div className="box">
        <h3>Detection Matching Thresholds</h3>
        <p className="sub" style={{ margin: '0 0 12px' }}>
          Changes apply live to <b>Monitor</b>, <b>Scene Editor</b>, and <b>Detected</b> (try changing Margin to <code>0.02</code> to see <code>Helen 0.49</code> pass!).
        </p>
        <div className="set-grid">
          <label>Icon: minimum score (0–1)</label>
          <input type="number" step="0.01" min="0.3" max="0.99" className="field" value={st.acceptScore} onChange={e => upd(() => (st.acceptScore = parseFloat(e.target.value) || 0.45))} />

          <label>Icon: margin over runner-up</label>
          <input type="number" step="0.005" min="0" max="0.5" className="field" value={st.acceptMargin} onChange={e => upd(() => (st.acceptMargin = parseFloat(e.target.value) || 0))} />

          <label>Icon: empty when detail below</label>
          <input type="number" step="0.5" className="field" value={st.emptyDetail} onChange={e => upd(() => (st.emptyDetail = parseFloat(e.target.value) || 6))} />

          <label>Digit: minimum score</label>
          <input type="number" step="0.01" className="field" value={st.glyphScore} onChange={e => upd(() => (st.glyphScore = parseFloat(e.target.value) || 0.6))} />

          <label>Samples to confirm a change</label>
          <input type="number" min="1" max="20" className="field" value={st.confirmSamples} onChange={e => upd(() => (st.confirmSamples = parseInt(e.target.value, 10) || 2))} />

          <label>Samples before value becomes unknown</label>
          <input type="number" min="1" max="60" className="field" value={st.unknownConfirmSamples} onChange={e => upd(() => (st.unknownConfirmSamples = parseInt(e.target.value, 10) || 6))} />

          <label>Worker Threads</label>
          <input type="number" min="1" max="16" className="field" value={st.threads} onChange={e => upd(() => (st.threads = parseInt(e.target.value, 10) || 4))} />
        </div>

        <div className="row" style={{ marginTop: 14, justifyContent: 'space-between' }}>
          <button className="btn dng sm" onClick={resetAllDemo}>
            Reset Prototype Demo Data
          </button>
          <button
            className="btn pri"
            onClick={() => {
              addLog('info', `Settings updated (score=${st.acceptScore.toFixed(2)}, margin=${st.acceptMargin.toFixed(3)})`);
              notify('Settings saved');
            }}
          >
            Save Settings
          </button>
        </div>
      </div>
      </div>
    </div>
  );
}
